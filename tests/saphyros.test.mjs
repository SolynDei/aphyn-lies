import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { makeDefaultSave } from "../js/core/save.js";
import { WEAPONS_REGISTRY, GIFT_CATALOG, RANDOM_GIFT_IDS } from "../js/data/catalog.js";
import { WEAPON_TREES } from "../js/data/builds.js";
import { MEMORY_CG_MAP } from "../js/data/saphy-console.js";
import { LLAVE_ALADA_GOLD_COST } from "../js/data/m3r-shop.js";
import { generateBunkerM3RStock, purchaseBunkerItem, canOfferLlaveAladaInShop } from "../js/gameplay/m3r-shop.js";
import {
    clampSaphyrosVector, distancePointToSegment, projectPointOnSegment, getSaphyrosTipRadius, computeSaphyrosTipCrit,
    beginSaphyrosDrag, updateSaphyrosDrag, releaseSaphyrosDrag, trySaphyrosActiveReload,
    updateSaphyrosTick, executeSaphyrosCut, getSaphyrosSpec
} from "../js/gameplay/saphyros.js";
import { drawStationProp } from "../js/engine/render-layers/props.js";
import { drawSaphyrosWorldFx, drawSaphyrosReloadBar } from "../js/engine/render-layers/entities/saphyros-fx.js";
import { enterRefugio } from "../js/gameplay/hub/refugio.js";
import { SAPHYROS_VOICE_CLIPS, SAPHYROS_VOICE_CATEGORIES } from "../js/data/saphyros-voices.js";
import {
    createSaphyrosDirectorState, getAdaptiveGlobalCooldown, drawFromShuffleBag,
    pickSaphyrosVoiceClip, resolveSaphyrosReferenceContext, resolveSaphyrosLegendaryContext,
    clipMatchesTriggers, RECENT_LRU_SIZE
} from "../js/gameplay/saphyros-director.js";

function makeMockGame(save, enemies = []) {
    return {
        save,
        run: { damageMult: 1, bonusProjectiles: 0, critChance: 0, weaponMod: null, gold: 400, maxHp: 60, hp: 60 },
        mode: "COMBAT",
        arenaMode: "combat",
        cam: { x: 0, y: 0 },
        ship: { x: -120, y: 0, angle: Math.PI / 2, saphyDrag: null, saphyReload: null, saphyOvercharged: false, saphyPerfectFlash: 0 },
        enemies,
        stations: [], pendingSpawns: [], bullets: [], realityHazards: [],
        saphyrosBeams: [], saphyrosWallMarks: [], saphyrosEchoes: [],
        voxelMap: {
            isSolidWorld(wx) { return wx >= -10 && wx <= 10; },
            hasLineOfSight(ax, ay, bx) { return !((ax < 0 && bx > 0) || (ax > 0 && bx < 0)); },
            checkBrokenLamps() { return []; }
        },
        clearActiveRun() {}, clearRoomObjects() { this.enemies = []; this.stations = []; },
        r2d: { spawnRing() {}, spawnParticles() {}, spawnFloatText() {}, spawnDirectionalBurst() {}, addCameraPunch() {}, addShake() {}, addChroma() {}, addFlash() {} },
        audio: { playBgm() {}, playSfx() {}, enabled: false },
        ui: { toast() {} },
        events: { emit() { return {}; } },
        getEquippedSkill() { return "dash"; },
        syncMobileButtons() {}, syncHUD() {}, syncCrtVisibility() {}
    };
}

test("Llave Alada is strictly 1-of-1, sold only by M3R in Zona 3 without discount, excluded from random pools", () => {
    assert.ok(GIFT_CATALOG.llave_alada?.unique);
    assert.equal(RANDOM_GIFT_IDS.includes("llave_alada"), false);
    assert.equal(WEAPON_TREES.saphyros?.length, 3);
    assert.equal(WEAPONS_REGISTRY.saphyros?.isSaphyros, true);
    assert.equal(MEMORY_CG_MAP.llave_alada?.lines?.length, 6);

    const save = makeDefaultSave();
    assert.equal(canOfferLlaveAladaInShop(save, 1), false);
    assert.equal(canOfferLlaveAladaInShop(save, 2), false);
    assert.equal(canOfferLlaveAladaInShop(save, 3), true);

    const z1Stock = generateBunkerM3RStock({ run: { gold: 400 }, save, zone: 1, rng: () => 0.1 });
    assert.equal(z1Stock.some((i) => i.giftId === "llave_alada"), false);

    const z3Stock = generateBunkerM3RStock({ run: { gold: 500 }, save, zone: 3, rng: () => 0.99 });
    const llave = z3Stock.find((i) => i.giftId === "llave_alada");
    assert.ok(llave);
    assert.equal(llave.baseCost, LLAVE_ALADA_GOLD_COST);
    assert.equal(llave.flowerCost, 12);
    assert.equal(llave.isOffer, false);
    assert.equal(llave.icon, "llave_alada");

    // Requires BOTH Gold AND Flowers to purchase!
    const run = { gold: 500, maxHp: 60, hp: 60, boons: [] };
    save.flores = 4;
    assert.equal(purchaseBunkerItem({ items: z3Stock }, llave.slot, run, save).reason, "broke_flowers");
    assert.equal(llave.sold, false);

    // Buying it with Gold + Flowers flips llaveAladaBought and prevents it from ever appearing again!
    save.flores = 20;
    const buy = purchaseBunkerItem({ items: z3Stock }, llave.slot, run, save);
    assert.equal(buy.ok, true);
    assert.equal(save.flores, 8);
    assert.equal(save.llaveAladaBought, true);
    assert.ok(save.gifts.includes("llave_alada"));
    assert.equal(canOfferLlaveAladaInShop(save, 3), false);

    const z3Again = generateBunkerM3RStock({ run, save, zone: 3, rng: () => 0.5 });
    assert.equal(z3Again.some((i) => i.giftId === "llave_alada"), false);
});

test("Saphyros supports Viktor-E vector drag, wall penetration with cooling scars, and Active Reload perfect/jam", () => {
    const save = makeDefaultSave();
    save.unlockedWeapons = ["pulse", "saphyros"];
    save.equippedWeapon = "saphyros";
    const foe = { kind: "pilot_bastion", x: 100, y: 0, radius: 22, hp: 500, maxHp: 500, visibleInLight: true };
    const g = makeMockGame(save, [foe]);

    // Vector math (longer max trace length: 420 px!)
    const clamped = clampSaphyrosVector(0, 0, 1000, 0, 420, 90);
    assert.equal(Math.round(clamped.len), 420);
    assert.equal(distancePointToSegment(100, 5, 0, 0, 200, 0), 5);

    // Drag & release penetrates wall at x=-10..10, spawns collinear incoming shot & leaves cooling wall marks!
    assert.equal(beginSaphyrosDrag(g, -40, 0), true);
    updateSaphyrosDrag(g, 240, 0);
    assert.equal(releaseSaphyrosDrag(g, 10), true);
    const beam = g.saphyrosBeams[g.saphyrosBeams.length - 1];
    assert.ok(beam && Math.abs(beam.originY - beam.y0) < 0.001 && beam.originX < beam.x0, "Incoming shot must be collinear with traced vector");
    assert.ok(foe.hp < 500, "Saphyros beam must damage enemies behind walls");
    assert.ok(g.saphyrosWallMarks.length > 0, "Saphyros beam must stamp cooling scars on sliced walls");
    assert.ok(g.ship.saphyReload?.active, "Active Reload must start immediately after firing");

    // Verify metallic bolt cue fires RIGHT when needle enters the golden sweet spot!
    const sfxHeard = [];
    g.audio.playSfx = (name) => sfxHeard.push(name);
    g.ship.saphyReload = { active: true, t: 0.45, dur: 1.48, cuePlayed: false, jammed: false, jamFlash: 0, perfectStart: 0.50, perfectEnd: 0.72, penalty: 0.62 };
    updateSaphyrosTick(g, 0.03, 11);
    assert.equal(sfxHeard.includes("saphyros_reload_cue"), false);
    updateSaphyrosTick(g, 0.12, 11.12);
    assert.equal(sfxHeard.includes("saphyros_reload_cue"), true);

    // Early click jams optical cutter and adds penalty duration
    g.ship.saphyReload = { active: true, t: 0.15, dur: 1.48, cuePlayed: false, jammed: false, jamFlash: 0, perfectStart: 0.50, perfectEnd: 0.72, penalty: 0.62 };
    const origDur = g.ship.saphyReload.dur;
    assert.equal(trySaphyrosActiveReload(g), false);
    assert.equal(g.ship.saphyReload.jammed, true);
    assert.ok(g.ship.saphyReload.dur > origDur);

    // Finish reload -> reset cleanly -> fire -> hit Perfect Reload inside golden sweet spot!
    updateSaphyrosTick(g, 5.0, 15);
    assert.equal(g.ship.saphyReload, null);
    executeSaphyrosCut(g, { x0: -40, y0: 0, x1: 180, y1: 0, len: 220, ang: 0 }, { nowSec: 16 });
    g.ship.saphyReload = { active: true, t: 0.60, dur: 1.48, cuePlayed: true, jammed: false, jamFlash: 0, perfectStart: 0.50, perfectEnd: 0.72, penalty: 0.62 };
    assert.equal(trySaphyrosActiveReload(g), true);
    assert.equal(g.ship.saphyReload, null);
    assert.equal(g.ship.saphyOvercharged, true);

    // Next shot consumes overcharge and deals higher damage!
    const hpBefore = foe.hp;
    executeSaphyrosCut(g, { x0: -40, y0: 0, x1: 180, y1: 0, len: 220, ang: 0 }, { nowSec: 17 });
    assert.equal(g.ship.saphyOvercharged, false);
    assert.ok(hpBefore - foe.hp >= Math.round(96 * 1.48));

    // Twin Sapphire evolution spawns X-cross delayed echo
    g.run.weaponMod = "saphyros_twin";
    executeSaphyrosCut(g, { x0: 0, y0: 0, x1: 200, y1: 0, len: 200, ang: 0 }, { nowSec: 18 });
    assert.equal(g.saphyrosEchoes.length, 1);
    updateSaphyrosTick(g, 0.3, 18.3);
    assert.equal(g.saphyrosEchoes.length, 0);

    // Armory pedestal switches cleanly from mystery silhouette to real Saphyros with balanced save/restore
    enterRefugio(g, false, false);
    const saphPed = g.stations.find((s) => s.id === "ped_wep_saphyros");
    assert.ok(saphPed && !saphPed.mysterySlot);
    let depth = 1;
    const mockCtx = {
        save() { depth++; }, restore() { depth--; },
        translate() {}, rotate() {}, scale() {}, beginPath() {}, moveTo() {}, lineTo() {},
        quadraticCurveTo() {}, closePath() {}, fill() {}, stroke() {}, fillRect() {}, strokeRect() {},
        arc() {}, ellipse() {}, setLineDash() {}, fillText() {},
        createRadialGradient() { return { addColorStop() {} }; }
    };
    drawStationProp(mockCtx, saphPed, 1.0, {});
    assert.equal(depth, 1);

    const src = fs.readFileSync(path.resolve("js/gameplay/saphyros.js"), "utf8");
    assert.equal(src.includes("document."), false);
    assert.equal(src.includes("window."), false);
});

test("Saphyros Priority Voice Director handles adaptive cooldown, shuffle bags, LRU anti-repeat & bosses", () => {
    assert.equal(SAPHYROS_VOICE_CLIPS.length, 301);
    assert.equal(SAPHYROS_VOICE_CATEGORIES.length, 35);
    assert.equal(RECENT_LRU_SIZE, 28);
    assert.ok(SAPHYROS_VOICE_CLIPS.some((c) => c.id === "sp_lref_spree"));
    assert.ok(SAPHYROS_VOICE_CLIPS.some((c) => c.id === "sp_lref_baron"));
    assert.ok(SAPHYROS_VOICE_CLIPS.some((c) => c.id === "sp_ref_operator" && c.triggers.includes("tip_crit")));
    assert.ok(SAPHYROS_VOICE_CLIPS.some((c) => c.id === "sp_lref_operator_eco" && c.triggers.includes("wallbang")));
    // Verify multi-trigger references & new categories match cleanly
    const op = SAPHYROS_VOICE_CLIPS.find((c) => c.id === "sp_ref_operator");
    assert.equal(clipMatchesTriggers(op, new Set(["long_shot"])), true);
    assert.equal(clipMatchesTriggers(op, new Set(["miss"])), false);
    assert.equal(resolveSaphyrosReferenceContext("tip_crit"), "tip_crit");
    assert.equal(resolveSaphyrosReferenceContext("clutch_save"), "clutch_save");
    assert.equal(resolveSaphyrosReferenceContext("idle_shot"), "idle_shot");
    assert.equal(resolveSaphyrosReferenceContext("jam_redemption"), "jam_redemption");
    // Reload streaks must NEVER trigger Pentakill / Baron / Ace / Spree!
    assert.deepEqual(resolveSaphyrosLegendaryContext("multi_5", { kills: 5, roomCleared: true }), ["penta", "spree", "ace", "baron", "room_clear"]);
    assert.deepEqual(resolveSaphyrosLegendaryContext("multi_5", { kills: 2, roomCleared: true }), ["ace", "baron", "room_clear"]);
    assert.equal(resolveSaphyrosLegendaryContext("streak_5", { hasLiveHostiles: false }), null);
    assert.equal(resolveSaphyrosLegendaryContext("streak_3", { hasLiveHostiles: true }), null);
    assert.equal(resolveSaphyrosLegendaryContext("miss", { hasLiveHostiles: false }), null);
    assert.deepEqual(resolveSaphyrosLegendaryContext("miss", { hasLiveHostiles: true }), ["miss"]);
    assert.equal(SAPHYROS_VOICE_CLIPS.find((c) => c.id === "sp_lref_pentakill")?.text, "Pe-pe-pe-pentakill.");
    // Verify every single voice clip has its MP3 on disk!
    for (const c of SAPHYROS_VOICE_CLIPS) {
        assert.ok(fs.existsSync(path.resolve(c.src)), `Missing audio file: ${c.src}`);
    }

    // All permanent flower upgrades actively buff Saphyros!
    const upSave = makeDefaultSave();
    upSave.unlockedWeapons = ["pulse", "saphyros"];
    upSave.equippedWeapon = "saphyros";
    const upGame = makeMockGame(upSave);
    upGame.run = {
        ...upGame.run,
        bonusProjectiles: 2,
        accuracyRank: 5,
        projSpeedMult: 1.36,
        bonusPierce: 2,
        homingRank: 4
    };
    const spec = getSaphyrosSpec(upGame);
    assert.equal(spec.magSize, 3);
    assert.ok(spec.maxCutLength > 550);
    assert.ok(spec.beamWidth >= 31);
    assert.ok(spec.accCritBonus >= 0.34);
    assert.ok(spec.wallbangMult >= 1.49);
    assert.ok(spec.chainBonusPerHit >= 0.23);
    assert.ok(spec.perfectEnd - spec.perfectStart > 0.30);

    // 3-shot magazine cycles cleanly before starting reload & refills full mag on completion
    const fxSfx = [];
    upGame.audio.playSfx = (name) => fxSfx.push(name);
    upGame.saphyrosImpacts = [];
    upGame.saphyrosCasings = [];
    assert.equal(beginSaphyrosDrag(upGame, 0, 0), true);
    updateSaphyrosDrag(upGame, 200, 0);
    assert.equal(releaseSaphyrosDrag(upGame, 20), true);
    assert.equal(upGame.ship.saphyAmmo, 2);
    assert.equal(upGame.ship.saphyReload, null);
    assert.ok(upGame.ship.saphyCycleTimer > 0);
    assert.equal(upGame.saphyrosImpacts.length, 1);
    assert.equal(upGame.saphyrosImpacts[0].x, 200);
    assert.equal(upGame.saphyrosCasings.length, 1);
    assert.ok(fxSfx.includes("saphyros_cycle"), "Multi-round cycle SFX must fire");
    assert.equal(beginSaphyrosDrag(upGame, 0, 0), false); // blocked while bolt cycles
    updateSaphyrosTick(upGame, 0.12, 20.12);
    assert.ok(fxSfx.includes("saphyros_impact"), "Delayed floor impact SFX must fire upon bullet arrival");
    assert.ok(upGame.saphyrosImpacts[0].age >= 0);

    // Verify ballistic V-cone, floor crater, wall scar & casing rendering keep save/restore balanced
    let fxDepth = 1;
    const fxCtx = {
        save() { fxDepth++; }, restore() { fxDepth--; },
        translate() {}, rotate() {}, scale() {}, beginPath() {}, moveTo() {}, lineTo() {},
        quadraticCurveTo() {}, closePath() {}, fill() {}, stroke() {}, fillRect() {}, strokeRect() {},
        rect() {}, arc() {}, ellipse() {}, setLineDash() {}, fillText() {},
        createRadialGradient() { return { addColorStop() {} }; }
    };
    upGame.ship.saphyDrag = { active: true, x0: 0, y0: 0, x1: 180, y1: 20, rawDist: 181, holdTime: 0.1 };
    drawSaphyrosWorldFx(fxCtx, upGame, 20.12);
    drawSaphyrosReloadBar(fxCtx, upGame.ship, 20.12);
    upGame.ship.saphyDrag = null;
    assert.equal(fxDepth, 1, "Saphyros FX renderer save/restore must stay balanced");

    updateSaphyrosTick(upGame, 0.35, 20.47);
    assert.equal(beginSaphyrosDrag(upGame, 0, 0), true);
    releaseSaphyrosDrag(upGame, 20.52);
    assert.equal(upGame.ship.saphyAmmo, 1);
    updateSaphyrosTick(upGame, 0.35, 20.87);
    assert.equal(beginSaphyrosDrag(upGame, 0, 0), true);
    releaseSaphyrosDrag(upGame, 20.92);
    assert.equal(upGame.ship.saphyAmmo, 0);
    assert.ok(upGame.ship.saphyReload?.active);
    updateSaphyrosTick(upGame, 4.0, 24.92);
    assert.equal(upGame.ship.saphyAmmo, 3);

    // Adaptive cooldown scales cleanly by clip duration (v2 breathing room!)
    assert.equal(getAdaptiveGlobalCooldown(0.9), 5.5);
    assert.equal(getAdaptiveGlobalCooldown(3.0), 8.5);
    assert.equal(getAdaptiveGlobalCooldown(5.0), 11.5);
    assert.equal(resolveSaphyrosReferenceContext("streak_4"), "four");
    assert.equal(resolveSaphyrosReferenceContext("wallbang"), "wallbang");

    // Shuffle bag exhausts all 18 'fire' clips with zero repeats before refilling
    const dir = createSaphyrosDirectorState();
    const seen = new Set();
    for (let i = 0; i < 18; i++) {
        const picked = drawFromShuffleBag(dir, "fire", { rng: () => 0.3 });
        assert.ok(picked && !seen.has(picked.id), `Duplicate before exhausting shuffle bag: ${picked?.id}`);
        seen.add(picked.id);
    }
    assert.equal(seen.size, 18);

    // Higher-priority event (P5 boss) bypasses P1 cooldown after 1.2s and speaks only once per fight
    const g = makeMockGame(makeDefaultSave());
    const p1 = pickSaphyrosVoiceClip(g, "fire", {}, 10, () => 0.01);
    assert.ok(p1);
    assert.equal(pickSaphyrosVoiceClip(g, "fire", {}, 11.5, () => 0.01), null);
    const boss = pickSaphyrosVoiceClip(g, "boss_deux", {}, 12.0, () => 0.5);
    assert.ok(boss && boss.cat === "boss_deux");
    assert.equal(pickSaphyrosVoiceClip(g, "boss_deux", {}, 99.0, () => 0.5), null);

    // Verify tip-crit math: guaranteed crit on tip + 1:1 critChance -> critMult conversion!
    assert.deepEqual(projectPointOnSegment(180, 0, 0, 0, 200, 0), { dist: 0, t: 0.9 });
    assert.equal(getSaphyrosTipRadius(200), 38);
    assert.equal(getSaphyrosTipRadius(420), 62);
    assert.equal(computeSaphyrosTipCrit(0).critMult, 1.5);
    assert.equal(Math.round(computeSaphyrosTipCrit(0.35).critMult * 100), 185);
    assert.equal(Math.round(computeSaphyrosTipCrit(1.0).critMult * 100), 220); // soft-cap beyond 50%: 1.5 + 0.5 + 0.4*0.5 = 2.20

    // Shaft hit (far from tip) uses normal crit roll; tip hit (at x1,y1) ALWAYS crits and converts critChance!
    const tipFoe = { kind: "pilot_bastion", x: 300, y: 0, radius: 18, hp: 5000, maxHp: 5000, visibleInLight: true };
    const shaftFoe = { kind: "pilot_bastion", x: 100, y: 0, radius: 18, hp: 5000, maxHp: 5000, visibleInLight: true };
    const tipSave = makeDefaultSave();
    tipSave.unlockedWeapons = ["pulse", "saphyros"];
    tipSave.equippedWeapon = "saphyros";
    const tipGame = makeMockGame(tipSave, [shaftFoe, tipFoe]);
    tipGame.run = { ...tipGame.run, critChance: 0.5, bonusPierce: 0, damageMult: 1, weaponMod: null };
    const tipSfx = [];
    tipGame.audio.playSfx = (name) => tipSfx.push(name);
    tipGame.saphyrosImpacts = [];
    const prevRand = Math.random;
    Math.random = () => 0.99; // force shaft hit NOT to crit!
    try {
        executeSaphyrosCut(tipGame, { x0: 0, y0: 0, x1: 300, y1: 0, len: 300, ang: 0 }, { nowSec: 40 });
    } finally {
        Math.random = prevRand;
    }
    const shaftDmg = 5000 - shaftFoe.hp;
    const tipDmg = 5000 - tipFoe.hp;
    assert.equal(shaftDmg, 96, "Shaft hit should not crit when random roll misses");
    assert.equal(tipDmg, 192, "Tip hit must ALWAYS crit and convert +50% critChance -> 2.0x (96 * 2.0 = 192)");
    assert.ok(tipSfx.includes("saphyros_tip_crit"), "Tip hit must trigger saphyros_tip_crit SFX");
    assert.equal(tipGame.saphyrosImpacts[tipGame.saphyrosImpacts.length - 1].tipCrit, true);

    // saphyros-voices.js & saphyros-director.js stay 100% DOM-free
    for (const rel of ["js/data/saphyros-voices.js", "js/gameplay/saphyros-director.js"]) {
        const fsrc = fs.readFileSync(path.resolve(rel), "utf8");
        assert.equal(fsrc.includes("document."), false, rel);
        assert.equal(fsrc.includes("window."), false, rel);
    }
});
