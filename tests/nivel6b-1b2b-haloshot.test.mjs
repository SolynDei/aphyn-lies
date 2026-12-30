import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { WEAPONS_REGISTRY, getWeaponControlMode, isWeaponTwoButton } from "../js/data/catalog.js";
import { RARE_CONVERSIONS_BY_ID, SOBREPESO_RELIC, rollRareRelicDrop, grantSobrepeso } from "../js/data/rare-relics.js";
import { fireShotgunBash } from "../js/gameplay/weapons.js";
import { handleScarfPrimaryPress, handleScarfParryPress, ensureScarfState } from "../js/gameplay/royal-scarf.js";
import {
    getHaloshotSpec,
    throwHaloshotCoin,
    fireHaloshot,
    computeHaloshotCritMult,
    orderCoinsForRicochet,
    updateHaloshotTick
} from "../js/gameplay/haloshot.js";
import { beginSaphyrosDrag } from "../js/gameplay/saphyros.js";
import { SAPHYROS_VOICE_CLIPS } from "../js/data/saphyros-voices.js";
import { drawSaphyrosWorldFx } from "../js/engine/render-layers/entities/saphyros-fx.js";

function makeStubGame(weaponId = "pulse", overrides = {}) {
    const sfx = [];
    const ship = {
        x: 0, y: 0, vx: 0, vy: 0, dashVx: 0, dashVy: 0, angle: Math.PI / 2,
        scaleX: 1, scaleY: 1, iFrames: 0, shieldTimer: 0, offCd: 0,
        saphyDrag: null, saphyReload: null, saphyOvercharged: false, saphyCycleTimer: 0
    };
    if (weaponId === "scarf") ensureScarfState(ship);
    return {
        save: { equippedWeapon: weaponId, unlockedWeapons: ["pulse", weaponId], settings: { haptics: false } },
        run: { damageMult: 1, fireRateMult: 1, projSpeedMult: 1, critChance: 0, bonusProjectiles: 0, gold: 100, hp: 60, maxHp: 60, boons: [] },
        ship,
        enemies: [],
        bullets: [],
        saphyrosCoins: [],
        haloshotChains: [],
        saphyrosBeams: [],
        saphyrosWallMarks: [],
        saphyrosImpacts: [],
        saphyrosCasings: [],
        sfx,
        events: { emit() { return {}; } },
        audio: { playSfx: (n, o) => sfx.push({ name: n, opts: o }), beep() {}, enabled: false },
        r2d: {
            addShake() {}, addCameraPunch() {}, addChroma() {}, addFlash() {},
            spawnRing() {}, spawnParticles() {}, spawnDirectionalBurst() {}, spawnFloatText() {}, spawnSlashArc() {}
        },
        voxelMap: { damageRadius() {}, findNearestClearSpot: (x, y) => ({ x, y }), isSolidWorld: () => false, hasLineOfSight: () => true },
        syncHUD() {},
        getEquippedSkill: () => "railgun",
        ...overrides
    };
}

test("6B: exact 4 x 1B vs 4 x 2B weapon controlMode split and aligned rare adapter labels", () => {
    const oneB = Object.keys(WEAPONS_REGISTRY).filter((id) => getWeaponControlMode(id) === "1B").sort();
    const twoB = Object.keys(WEAPONS_REGISTRY).filter((id) => isWeaponTwoButton(id)).sort();
    assert.deepEqual(oneB, ["katana", "lance", "pod", "pulse"]);
    assert.deepEqual(twoB, ["interceptor", "saphyros", "scarf", "shotgun"]);

    assert.equal(RARE_CONVERSIONS_BY_ID.conv_katana_decouple.direction, "1B");
    assert.equal(RARE_CONVERSIONS_BY_ID.conv_shotgun_kick.direction, "2B");
    assert.equal(SOBREPESO_RELIC.archived, true);
    assert.equal(grantSobrepeso({}), false);
    assert.equal(rollRareRelicDrop({}, "shotgun")?.kind, "conversion");
});

test("6B: Escopeta M2 «Culatazo» shatters enemy bullets, shoves foes, and plays shotgun_bash SFX", () => {
    const g = makeStubGame("shotgun");
    const foe = { kind: "chess_pawn", x: 70, y: 0, hp: 200, maxHp: 200, radius: 16, kbX: 0, kbY: 0, stunTimer: 0 };
    const bullet = { friendly: false, x: 52, y: 0, radius: 4 };
    g.enemies.push(foe);
    g.bullets.push(bullet);

    assert.equal(fireShotgunBash(g), true);
    assert.ok(g.ship.shotgunBashCd > 1.5);
    assert.equal(g.bullets.length, 0, "Culatazo must shatter close enemy bullets");
    assert.ok(foe.hp < 200 && foe.kbX > 250 && foe.stunTimer > 0);
    assert.ok(g.sfx.some((s) => s.name === "shotgun_bash"));
    assert.equal(fireShotgunBash(g), false, "Culatazo respects cooldown");
});

test("6B: Bufanda Real 2B separates M1 (sweep at 0 charges, release at >0) and M2 (Parry)", () => {
    const g = makeStubGame("scarf");
    const foe = { kind: "chess_pawn", x: 64, y: 0, hp: 150, maxHp: 150, radius: 16, kbX: 0, kbY: 0 };
    g.enemies.push(foe);

    // M1 at 0 charges performs Barrido de Seda (never dead!)
    assert.equal(handleScarfPrimaryPress(g), true);
    assert.ok(foe.hp < 150);
    assert.equal(g.ship.scarfParryTimer, 0, "M1 must NOT trigger parry stance");

    // M2 raises Royal Guard Parry stance
    assert.equal(handleScarfParryPress(g), true);
    assert.ok(g.ship.scarfParryTimer > 0, "M2 must raise Parry stance");
});

test("6B: Saphyros M2 «Haloshot» spends 10 Gold/coin (max 5, no CD), expires fast, Saphyniel opens off-screen non-lethally, only final leg damages", () => {
    const spec = getHaloshotSpec();
    assert.equal(spec.cost, 10);
    assert.equal(spec.maxCoins, 5);
    assert.ok(spec.coinLife > 1.2 && spec.coinLife <= 2.2, `Expected tight coin life (1.2..2.2s), got ${spec.coinLife}`);

    const g = makeStubGame("saphyros");
    g.run.gold = 55;
    const foe = { kind: "pilot_bastion", x: 18, y: 0, hp: 5000, maxHp: 5000, radius: 20 };
    const bystander = { kind: "chess_pawn", x: -420, y: 0, hp: 200, maxHp: 200, radius: 16 };
    g.enemies.push(foe, bystander);

    // Throw 5 coins with ZERO cooldown (55 -> 5 Gold)
    for (let i = 1; i <= 5; i++) {
        const res = throwHaloshotCoin(g, 80 + i * 24, (i % 2 === 0 ? -18 : 18), 10 + i * 0.05);
        assert.equal(res.ok, true);
        assert.equal(res.count, i);
    }
    assert.equal(g.saphyrosCoins.length, 5);
    assert.equal(g.run.gold, 5);

    // 6th coin rejected cleanly (max 5)
    assert.equal(throwHaloshotCoin(g, 150, 0, 11).reason, "max_coins");
    assert.equal(g.run.gold, 5);

    // Greedy nearest-neighbor coin order covers all 5 coins
    const ordered = orderCoinsForRicochet(g.saphyrosCoins, 100, 0);
    assert.equal(ordered.length, 5);

    // Escalating guaranteed crit math
    const m1 = computeHaloshotCritMult(0, 1, 0.45).totalCritMult;
    const m5 = computeHaloshotCritMult(0, 5, 0.45).totalCritMult;
    assert.ok(m5 > m1 * 2, `Expected 5-coin crit (${m5}) > 2x 1-coin crit (${m1})`);

    // Pressing M1 via beginSaphyrosDrag while coins are active fires Haloshot from Saphyniel off-screen!
    assert.equal(beginSaphyrosDrag(g, 100, 0), true);
    assert.equal(g.ship.saphyDrag, null, "Must NOT enter drag mode when Haloshot coins are active");
    assert.equal(g.saphyrosCoins.length, 0, "All 5 coins consumed in chain");
    assert.equal(g.haloshotChains.length, 1);
    assert.equal(g.haloshotChains[0].coinCount, 5);
    const originPt = g.haloshotChains[0].pts[0];
    assert.equal(originPt.kind, "saphy_origin", "Opening shot must come from Saphyniel off-screen, NOT the player ship");
    assert.ok(Math.hypot(originPt.x - g.ship.x, originPt.y - g.ship.y) > 500, "Saphyniel entry origin must be far off-screen");
    assert.equal(bystander.hp, 200, "Intermediate enemies on entry/coin legs must take ZERO damage");
    assert.equal(5000 - foe.hp, 468, "Base 96 * 1.5 tipCrit * (1 + 5*0.45 = 3.25) = 468 guaranteed crit!");
    assert.ok(g.saphyrosImpacts.length === 1 && g.saphyrosImpacts[0].tipCrit === true);
    assert.ok(g.sfx.some((s) => s.name === "haloshot_ricochet" && s.opts?.count === 5));

    // Pressing M2 with < 10 Gold triggers haloshot_no_gold
    assert.equal(throwHaloshotCoin(g, 120, 0, 15).reason, "no_gold");
    assert.ok(g.sfx.some((s) => s.name === "haloshot_no_gold"));

    // Coin expires cleanly if player waits past coinLife
    g.ship.saphyReload = null;
    g.ship.saphyAmmo = 1;
    g.run.gold = 20;
    throwHaloshotCoin(g, 120, 0, 16);
    assert.equal(g.saphyrosCoins.length, 1);
    for (let k = 0; k < 45; k++) updateHaloshotTick(g, 0.05);
    assert.equal(g.saphyrosCoins.length, 0, "Unshot coins must expire promptly after coinLife");

    // Second shot + renderer save/restore balance & DOM-free check
    throwHaloshotCoin(g, 120, 0, 19);
    updateHaloshotTick(g, 0.04);
    let depth = 1;
    const ctx = {
        save() { depth++; }, restore() { depth--; },
        translate() {}, rotate() {}, scale() {}, beginPath() {}, moveTo() {}, lineTo() {},
        quadraticCurveTo() {}, closePath() {}, fill() {}, stroke() {}, fillRect() {}, strokeRect() {},
        rect() {}, arc() {}, ellipse() {}, setLineDash() {}, fillText() {},
        createRadialGradient() { return { addColorStop() {} }; }
    };
    drawSaphyrosWorldFx(ctx, g, 19.04);
    assert.equal(depth, 1);
    assert.equal(fireHaloshot(g, 0, 0, 19.2), true);
    drawSaphyrosWorldFx(ctx, g, 19.35);
    assert.equal(depth, 1);
    const haloSrc = fs.readFileSync(path.resolve("js/gameplay/haloshot.js"), "utf8");
    assert.equal(/\b(document|window)\./.test(haloSrc), false);
});

test("6B: all 26 Haloshot voice clips are registered and present on disk", () => {
    const haloClips = SAPHYROS_VOICE_CLIPS.filter((c) => c.id.startsWith("sp_halo_"));
    assert.equal(haloClips.length, 26);
    for (const c of haloClips) {
        assert.ok(fs.existsSync(path.resolve(c.src)), `Missing Haloshot MP3: ${c.src}`);
    }
});

test("6B: main.js initializes, clears, and forwards saphyrosCoins and haloshotChains to Renderer2D", () => {
    const mainSrc = fs.readFileSync(path.resolve("js/main.js"), "utf8");
    assert.ok(mainSrc.includes("saphyrosCoins: this.saphyrosCoins"), "main.js must pass saphyrosCoins to renderer");
    assert.ok(mainSrc.includes("haloshotChains: this.haloshotChains"), "main.js must pass haloshotChains to renderer");
    assert.ok((mainSrc.match(/this\.saphyrosCoins = \[\]/g) || []).length >= 2, "main.js must init and clear saphyrosCoins");
    assert.ok((mainSrc.match(/this\.haloshotChains = \[\]/g) || []).length >= 2, "main.js must init and clear haloshotChains");
});
