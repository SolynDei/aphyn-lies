import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { makeDefaultSave, loadSave } from "../js/core/save.js";
import { computeBestiaryStats, ALL_BESTIARY_ENTRIES } from "../js/data/bestiary-data.js";
import { getSantierDialogue } from "../js/dialogue/story/santier67.js";
import {
    ALL_BESTIARY_CATALOG,
    ARMORY_BESTIARY_DOOR,
    ARMORY_BESTIARY_RETURN,
    MUSEUM_HOLO_POS,
    MUSEUM_SANTIER_POS,
    getBestiaryEntryState,
    getBestiaryDefeatCount,
    getBestiaryProgress,
    getZoneBestiaryProgress,
    markEnemySeen,
    markEnemyDefeated,
    unlockAllBestiaryEntries,
    resetBestiaryEntries,
    checkVisibleEnemiesSeen,
    enterBestiaryRoom,
    ensureRefugioMuseumActive,
    deactivateRefugioMuseum,
    startBestiaryDuel,
    onDummyDamaged,
    updateBestiaryTick,
    interactBestiaryStation
} from "../js/gameplay/bestiary-room.js";
import { enterRefugio, updateRefugioZoneContext } from "../js/gameplay/hub/refugio.js";
import { drawStationProp } from "../js/engine/render-layers/props.js";
import { addEnemy } from "../js/gameplay/combat.js";
import { applyEnemyHack } from "../js/gameplay/weapons.js";
import { spawnTheaterEnemy } from "../js/gameplay/theater-mode.js";

function makeMockLocalStorage() {
    const store = new Map();
    return {
        getItem(k) { return store.has(k) ? store.get(k) : null; },
        setItem(k, v) { store.set(k, String(v)); },
        removeItem(k) { store.delete(k); }
    };
}

function makeMockGame(save) {
    return {
        save,
        run: null,
        mode: "REFUGIO",
        arenaMode: "refugio",
        ship: { x: 0, y: 0, vx: 0, vy: 0, dashVx: 0, dashVy: 0, angle: 0, dead: false, shieldTimer: 0, offCd: 0, defCd: 0 },
        cam: { x: 0, y: 0 },
        enemies: [], stations: [], pendingSpawns: [], bullets: [], realityHazards: [],
        roomState: {},
        refugioZone: "central",
        clearActiveRun() {},
        clearRoomObjects() { this.enemies = []; this.stations = []; this.bullets = []; },
        r2d: { spawnRing() {}, spawnParticles() {}, spawnFloatText() {}, spawnDirectionalBurst() {}, addShake() {}, addChroma() {}, addFlash() {} },
        audio: { playBgm() {}, playSfx() {} },
        ui: { toast(msg) { this.lastToast = msg; }, showVN(lines) { this.lastVN = lines; } },
        events: { emit() {} },
        syncMobileButtons() {}, syncHUD() {}, syncCrtVisibility() {},
        getEquippedSkill() { return null; },
        enterRefugio(t, r, opts) { return enterRefugio(this, t, r, opts); }
    };
}

test("save.js migrates enemiesDefeated to enemiesDefeatedCount and sanitizes SAN-TIER stats", () => {
    const prevLS = globalThis.localStorage;
    const mockLS = makeMockLocalStorage();
    globalThis.localStorage = mockLS;
    try {
        const def = makeDefaultSave();
        assert.deepEqual(def.enemiesSeen, {});
        assert.deepEqual(def.enemiesDefeated, {});
        assert.deepEqual(def.enemiesDefeatedCount, {});
        assert.equal(def.stats.santierDefeats, 0);

        mockLS.setItem("aphyn_lies_save_v1", JSON.stringify({
            enemiesSeen: { chess_pawn: true, chess_rook: false },
            enemiesDefeated: { pilot_sniper: 1 },
            enemiesDefeatedCount: { chess_bishop: 7 },
            stats: { santierHits: 12, santierDefeats: 2, santierTalks: 3 }
        }));
        const loaded = loadSave();
        assert.equal(loaded.enemiesSeen.chess_pawn, true);
        assert.equal(loaded.enemiesSeen.chess_rook, undefined);
        assert.equal(loaded.enemiesDefeated.pilot_sniper, true);
        assert.equal(loaded.enemiesDefeatedCount.pilot_sniper, 1);
        assert.equal(loaded.enemiesDefeated.chess_bishop, true);
        assert.equal(loaded.enemiesDefeatedCount.chess_bishop, 7);
        assert.equal(loaded.stats.santierDefeats, 2);
    } finally {
        globalThis.localStorage = prevLS;
    }
});

test("Bestiary 3-state transitions, defeat counters, and bosses wing rules work cleanly", () => {
    const save = makeDefaultSave();
    const g = makeMockGame(save);
    enterBestiaryRoom(g);

    const pawnSt = () => g.stations.find((s) => s.enemyKind === "chess_pawn");
    const pawnDisplay = () => g.enemies.find((e) => e.kind === "chess_pawn" && e.museumDisplay);

    // 1. UNSEEN
    assert.equal(getBestiaryEntryState(save, "chess_pawn"), "unseen");
    assert.equal(pawnSt().shortLabel, "???");
    assert.equal(pawnDisplay().discoveryState, "unseen");
    assert.equal(startBestiaryDuel(g, "chess_pawn"), false);

    // 2. SEEN (not defeated)
    assert.equal(markEnemySeen(save, "chess_pawn"), true);
    assert.equal(markEnemySeen(save, "chess_pawn"), false);
    assert.equal(getBestiaryEntryState(save, "chess_pawn"), "seen");
    assert.equal(startBestiaryDuel(g, "chess_pawn"), false);

    // 3. DEFEATED (increments counter and unlocks!)
    markEnemyDefeated(save, "chess_pawn");
    markEnemyDefeated(save, "chess_pawn");
    assert.equal(getBestiaryDefeatCount(save, "chess_pawn"), 2);
    assert.equal(getBestiaryEntryState(save, "chess_pawn"), "defeated");
    assert.equal(startBestiaryDuel(g, "chess_pawn", 2), true);
    assert.ok(g.bestiary.duelEnemy && g.bestiary.duelEnemy.kind === "chess_pawn");

    // Campaign boss is viewable in Clasificados once defeated, NOT duelable
    markEnemyDefeated(save, "theater_princess");
    assert.equal(startBestiaryDuel(g, "theater_princess"), false);

    // Stats ranges & unlock/reset helpers
    const pStats = computeBestiaryStats("pilot_sniper", 1);
    assert.ok(pStats.hpMax >= pStats.hpMin && pStats.hpMin > 0);
    assert.equal(pStats.hackResistance, Math.max(40, Math.round(10 + 9.5 * Math.sqrt(pStats.hpAtLevel))));

    const prog = getBestiaryProgress(save);
    assert.equal(prog.total, ALL_BESTIARY_ENTRIES.length);
    assert.equal(prog.total, ALL_BESTIARY_CATALOG.length);

    unlockAllBestiaryEntries(save);
    assert.equal(getBestiaryProgress(save).defeated, ALL_BESTIARY_ENTRIES.length);

    resetBestiaryEntries(save);
    assert.equal(getBestiaryProgress(save).seen, 0);
});

test("checkVisibleEnemiesSeen ignores off-screen/dark spawns and marks seen only when visible", () => {
    const save = makeDefaultSave();
    const g = makeMockGame(save);
    g.arenaMode = "combat";
    g.cam = { x: 0, y: 0 };

    // Spawn does NOT eagerly mark seen anymore!
    const farEnemy = addEnemy(g, "chess_bishop", 1800, 1200, 40, null, false);
    assert.equal(getBestiaryEntryState(save, "chess_bishop"), "unseen");
    assert.equal(checkVisibleEnemiesSeen(g), 0);

    // Spawning in Theater dark also stays unseen until actually lit/visible
    spawnTheaterEnemy(g, "theater_swan", 2000, 0, 80);
    assert.equal(getBestiaryEntryState(save, "theater_swan"), "unseen");

    // Moving enemy onto screen and into light marks seen!
    farEnemy.x = 120; farEnemy.y = 40; farEnemy.visibleInLight = true;
    assert.equal(checkVisibleEnemiesSeen(g), 1);
    assert.equal(getBestiaryEntryState(save, "chess_bishop"), "seen");
});

test("SAN-TIER 67 takes damage, tracks DPS, resists Pod hack in mouse mode, breaks & respawns", () => {
    const save = makeDefaultSave();
    const g = makeMockGame(save);
    enterBestiaryRoom(g);

    const dummy = g.bestiary.dummy;
    assert.ok(dummy && dummy.isDummy);
    assert.ok(getSantierDialogue(save).length >= 3);

    // Hit tracking + DPS
    onDummyDamaged(g, dummy, 120, true, 1, 0);
    assert.equal(dummy.comboDmg, 120);
    assert.equal(save.stats.santierHits, 1);

    // Pod 9J hack triggers harmless mouse squeak mode instead of turning ally!
    applyEnemyHack(g, dummy, 9999);
    assert.equal(Boolean(dummy.isAlly), false);
    assert.equal(dummy.mood, "mouse");
    assert.ok(dummy.mouseTimer > 0);

    // Destroying dummy breaks it without removing it, then respawns after 1.8s!
    onDummyDamaged(g, dummy, 4000, false, 0, 1);
    assert.equal(dummy.dummyBroken, true);
    assert.equal(save.stats.santierDefeats, 1);
    for (let i = 0; i < 20; i++) updateBestiaryTick(g, 0.1);
    assert.equal(dummy.dummyBroken, false);
    assert.equal(dummy.hp, dummy.maxHp);
});

test("Bestiary door sits inside Armería, integrates seamlessly inside Refugio & Armory fits 7x2 pedestals; core modules stay DOM-free", () => {
    const save = makeDefaultSave();
    save.unlockedWing = true;
    save.unlockedBestiary = false;
    const g = makeMockGame(save);

    enterRefugio(g, false, false);
    const door = g.stations.find((s) => s.id === "bestiary_door");
    assert.ok(door);
    assert.equal(door.x, ARMORY_BESTIARY_DOOR.x);
    assert.equal(door.y, ARMORY_BESTIARY_DOOR.y);
    assert.equal(door.propKind, "sealed_gate");
    assert.equal(door.horizontal, true);

    // Expanded Armory holds all 8 real weapon pedestals (incl. Saphyros, Bufanda Real & Interceptor) & 6 auxiliary skill pedestals inside 472..1152 mat (Dash moved to global Paso)!
    const wepPeds = g.stations.filter((s) => s.propKind === "armory_weapon");
    const skPeds = g.stations.filter((s) => s.propKind === "armory_skill");
    assert.equal(wepPeds.length, 8);
    assert.equal(skPeds.length, 6);
    assert.equal(wepPeds.filter((s) => s.mysterySlot).length, 0);
    assert.ok(wepPeds.some((s) => s.id === "ped_wep_saphyros" && !s.unlocked && !s.mysterySlot));
    assert.ok(wepPeds.some((s) => s.id === "ped_wep_scarf" && !s.unlocked && !s.mysterySlot));
    assert.ok(wepPeds.some((s) => s.id === "ped_wep_interceptor" && !s.unlocked && !s.mysterySlot));
    for (const ped of [...wepPeds, ...skPeds]) {
        assert.ok(ped.x >= 472 && ped.x <= 1152, `Pedestal ${ped.id} out of mat bounds: ${ped.x}`);
    }

    save.unlockedWing = false;
    interactBestiaryStation(g, door);
    assert.equal(g.arenaMode, "refugio");

    // Debug mode must NOT bypass the Flores unlock on the Museum door
    save.unlockedWing = true;
    save.unlockedBestiary = false;
    g.debug = { unlocked: true };
    interactBestiaryStation(g, door);
    assert.equal(g.arenaMode, "refugio");

    // Unlocking Museum carves open doorway directly inside Refugio (NO separate room transition!)
    save.unlockedBestiary = true;
    enterRefugio(g, false, false);
    assert.equal(g.stations.find((s) => s.id === "bestiary_door"), undefined);
    assert.ok(g.stations.find((s) => s.id === "bestiary_terminal"));
    assert.ok(g.stations.find((s) => s.id === "bestiary_santier"));
    assert.ok(g.bestiary && g.bestiary.holoX === MUSEUM_HOLO_POS.x && g.bestiary.dummy.x === MUSEUM_SANTIER_POS.x);
    assert.equal(g.stations.filter((s) => s.id?.startsWith("bestiary_plinth_")).length, ALL_BESTIARY_ENTRIES.length);

    // Walking south into the Museum activates live combat mode; walking back north restores peaceful hub!
    g.ship.x = 812;
    g.ship.y = 700;
    updateRefugioZoneContext(g);
    assert.equal(g.refugioZone, "museum");
    assert.equal(g.inRefugioMuseum, true);
    assert.ok(g.run && g.run.maxHp > 0);
    g.ship.y = 420;
    updateRefugioZoneContext(g);
    assert.equal(g.refugioZone, "armory");
    assert.equal(g.inRefugioMuseum, false);

    // Standalone helper still works cleanly for headless tests / debug jump
    enterBestiaryRoom(g);
    assert.equal(g.arenaMode, "bestiary");
    const exit = g.stations.find((s) => s.id === "bestiary_exit");
    interactBestiaryStation(g, exit);
    assert.equal(g.mode, "REFUGIO");
    assert.equal(g.refugioZone, "armory");
    assert.equal(g.ship.x, 812);
    assert.equal(g.ship.y, 292);
    assert.equal(g.ship.x, ARMORY_BESTIARY_RETURN.x);
    assert.equal(g.ship.y, ARMORY_BESTIARY_RETURN.y);

    // Direct activate/deactivate helpers stay safe
    ensureRefugioMuseumActive(g);
    assert.equal(g.inRefugioMuseum, true);
    deactivateRefugioMuseum(g);
    assert.equal(g.inRefugioMuseum, false);

    // Verify every single Refugio station (including mystery prototype slots) keeps Canvas save/restore balanced!
    enterRefugio(g, false, false);
    let depth = 1;
    const mockCtx = {
        save() { depth++; },
        restore() { depth--; assert.ok(depth >= 0, "Canvas restore underflow detected!"); },
        translate() {}, rotate() {}, scale() {}, beginPath() {}, moveTo() {}, lineTo() {},
        quadraticCurveTo() {}, bezierCurveTo() {}, closePath() {}, fill() {}, stroke() {},
        fillRect() {}, strokeRect() {}, clearRect() {}, arc() {}, ellipse() {}, setLineDash() {},
        fillText() {}, strokeText() {}, drawImage() {}, clip() {}, rect() {},
        createRadialGradient() { return { addColorStop() {} }; },
        createLinearGradient() { return { addColorStop() {} }; }
    };
    for (const st of g.stations) {
        const before = depth;
        drawStationProp(mockCtx, st, 1.0, {});
        assert.equal(depth, before, `drawStationProp leaked save/restore on ${st.id}`);
    }

    // Multi-enemy sparring round (×2 and ×3) spawns symmetrically in central ring and finishes cleanly when ALL fall!
    markEnemyDefeated(save, "chess_pawn");
    enterBestiaryRoom(g);
    assert.equal(startBestiaryDuel(g, "chess_pawn", 1, 3), true);
    assert.equal(g.bestiary.duelEnemies.length, 3);
    assert.equal(g.bestiary.duelWaveCount, 3);
    assert.equal(g.enemies.filter((e) => e.isBestiaryDuel).length, 3);
    // Kill first enemy -> round stays active with 2 left!
    g.bestiary.duelEnemies[0].hp = 0;
    updateBestiaryTick(g, 0.016);
    assert.equal(g.bestiary.duelEnemies.length, 2);
    assert.ok(g.bestiary.duelEnemy && g.bestiary.duelEnemy.hp > 0);
    // Kill remaining 2 -> round completes cleanly!
    for (const e of g.bestiary.duelEnemies) e.hp = 0;
    updateBestiaryTick(g, 0.016);
    assert.equal(g.bestiary.duelEnemy, null);
    assert.equal(g.bestiary.duelEnemies.length, 0);
    assert.match(g.ui.lastToast || "", /Ronda ×3 completada/i);

    // Zone Trophy plaques reflect 100% completion per zone (Zone 3 excludes sealed Aphyn so all 3 are earnable today!)
    resetBestiaryEntries(save);
    assert.equal(getZoneBestiaryProgress(save, 1).complete, false);
    for (const entry of ALL_BESTIARY_ENTRIES.filter((e) => e.zone === 1)) {
        markEnemyDefeated(save, entry.kind);
    }
    assert.equal(getZoneBestiaryProgress(save, 1).complete, true);
    assert.equal(getZoneBestiaryProgress(save, 2).complete, false);
    for (const entry of ALL_BESTIARY_ENTRIES.filter((e) => e.zone === 3 && e.kind !== "aphyl")) {
        markEnemyDefeated(save, entry.kind);
    }
    assert.equal(getZoneBestiaryProgress(save, 3).complete, true);
    enterRefugio(g, false, false);
    const plaques = g.stations.filter((s) => s.propKind === "armory_trophy");
    assert.equal(plaques.length, 3);
    assert.equal(plaques.find((s) => s.id === "trophy_bestiary_z1").complete, true);
    assert.equal(plaques.find((s) => s.id === "trophy_bestiary_z2").complete, false);
    assert.equal(plaques.find((s) => s.id === "trophy_bestiary_z3").complete, true);

    const mainSrc = fs.readFileSync(path.resolve("js/main.js"), "utf8");
    assert.match(mainSrc, /enterRefugio\([^)]*opts\s*=\s*null\)\s*\{\s*enterRefugio\(this,\s*triggerDialogue,\s*withReconstruct,\s*opts\)/);

    for (const rel of ["js/data/bestiary-data.js", "js/dialogue/story/santier67.js", "js/gameplay/bestiary-room.js"]) {
        const src = fs.readFileSync(path.resolve(rel), "utf8");
        assert.equal(src.includes("document."), false, `${rel} must not use document.`);
        assert.equal(src.includes("window."), false, `${rel} must not use window.`);
    }
});
