import test from "node:test";
import assert from "node:assert/strict";

import { makeDefaultSave, loadSave } from "../js/core/save.js";
import {
    BESTIARY_CATALOG,
    ARMORY_BESTIARY_DOOR,
    ARMORY_BESTIARY_RETURN,
    getBestiaryEntryState,
    getBestiaryProgress,
    markEnemySeen,
    markEnemyDefeated,
    unlockAllBestiaryEntries,
    resetBestiaryEntries,
    enterBestiaryRoom,
    interactBestiaryStation
} from "../js/gameplay/bestiary-room.js";
import { enterRefugio } from "../js/gameplay/hub/refugio.js";
import { addEnemy } from "../js/gameplay/combat.js";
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
        r2d: { spawnRing() {}, addChroma() {}, addFlash() {} },
        audio: { playBgm() {}, playSfx() {} },
        ui: { toast(msg) { this.lastToast = msg; }, showVN() {} },
        events: { emit() {} },
        syncMobileButtons() {}, syncHUD() {}, syncCrtVisibility() {},
        getEquippedSkill() { return null; },
        enterRefugio(t, r, opts) { return enterRefugio(this, t, r, opts); }
    };
}

test("save.js defaults and sanitizes enemiesSeen / enemiesDefeated consistently", () => {
    const prevLS = globalThis.localStorage;
    const mockLS = makeMockLocalStorage();
    globalThis.localStorage = mockLS;
    try {
        const def = makeDefaultSave();
        assert.deepEqual(def.enemiesSeen, {});
        assert.deepEqual(def.enemiesDefeated, {});

        mockLS.setItem("aphyn_lies_save_v1", JSON.stringify({
            enemiesSeen: { chess_pawn: true, chess_rook: false },
            enemiesDefeated: { pilot_sniper: 1 }
        }));
        const loaded = loadSave();
        assert.equal(loaded.enemiesSeen.chess_pawn, true);
        assert.equal(loaded.enemiesSeen.chess_rook, undefined);
        assert.equal(loaded.enemiesDefeated.pilot_sniper, true);
        assert.equal(loaded.enemiesSeen.pilot_sniper, true, "Defeated implies seen");
    } finally {
        globalThis.localStorage = prevLS;
    }
});

test("Bestiary 3-state transitions lock unseen & seen and unlock defeated for duels", () => {
    const save = makeDefaultSave();
    const g = makeMockGame(save);
    enterBestiaryRoom(g);

    const pawnSt = () => g.stations.find((s) => s.enemyKind === "chess_pawn");
    const pawnDisplay = () => g.enemies.find((e) => e.kind === "chess_pawn" && e.museumDisplay);

    // 1. UNSEEN
    assert.equal(getBestiaryEntryState(save, "chess_pawn"), "unseen");
    assert.equal(pawnSt().shortLabel, "???");
    assert.equal(pawnDisplay().discoveryState, "unseen");
    assert.equal(pawnDisplay().displayName, "???");
    interactBestiaryStation(g, pawnSt());
    assert.equal(g.bestiary.duelEnemy, null);

    // 2. SEEN (not defeated)
    assert.equal(markEnemySeen(save, "chess_pawn"), true);
    assert.equal(markEnemySeen(save, "chess_pawn"), false);
    assert.equal(getBestiaryEntryState(save, "chess_pawn"), "seen");
    enterBestiaryRoom(g);
    assert.equal(pawnDisplay().discoveryState, "seen");
    assert.notEqual(pawnSt().shortLabel, "???");
    interactBestiaryStation(g, pawnSt());
    assert.equal(g.bestiary.duelEnemy, null);

    // 3. DEFEATED (unlocked!)
    assert.equal(markEnemyDefeated(save, "chess_pawn"), true);
    assert.equal(getBestiaryEntryState(save, "chess_pawn"), "defeated");
    enterBestiaryRoom(g);
    assert.equal(pawnDisplay().discoveryState, "defeated");
    interactBestiaryStation(g, pawnSt());
    assert.ok(g.bestiary.duelEnemy && g.bestiary.duelEnemy.kind === "chess_pawn");

    // Progress helper & unlock/reset helpers
    const p1 = getBestiaryProgress(save);
    assert.equal(p1.seen, 1);
    assert.equal(p1.defeated, 1);
    assert.equal(p1.total, BESTIARY_CATALOG.length);

    unlockAllBestiaryEntries(save);
    const pAll = getBestiaryProgress(save);
    assert.equal(pAll.seen, BESTIARY_CATALOG.length);
    assert.equal(pAll.defeated, BESTIARY_CATALOG.length);

    resetBestiaryEntries(save);
    const pZero = getBestiaryProgress(save);
    assert.equal(pZero.seen, 0);
    assert.equal(pZero.defeated, 0);
});

test("Real combat spawns mark seen (ignoring allies & museum); unknown kinds ignored", () => {
    const save = makeDefaultSave();
    const g = makeMockGame(save);

    g.arenaMode = "combat";
    addEnemy(g, "chess_bishop", 0, 0, 30, null, true); // ally
    assert.equal(getBestiaryEntryState(save, "chess_bishop"), "unseen");

    addEnemy(g, "chess_bishop", 0, 0, 30, null, false);
    assert.equal(getBestiaryEntryState(save, "chess_bishop"), "seen");

    spawnTheaterEnemy(g, "theater_swan", 0, 0, 80);
    assert.equal(getBestiaryEntryState(save, "theater_swan"), "seen");

    // Museum mode spawns must NOT pollute discovery
    g.arenaMode = "bestiary";
    addEnemy(g, "chess_rook", 0, 0, 40, null, false);
    assert.equal(getBestiaryEntryState(save, "chess_rook"), "unseen");

    // Boss/non-catalog kinds are ignored cleanly
    assert.equal(markEnemySeen(save, "aphyl"), false);
    assert.equal(markEnemyDefeated(save, "theater_princess"), false);
});

test("Bestiary door sits inside Armería and exiting returns beside it", () => {
    const save = makeDefaultSave();
    save.unlockedWing = true;
    const g = makeMockGame(save);

    // Door exists inside Refugio Armory wing
    enterRefugio(g, false, false);
    const door = g.stations.find((s) => s.id === "bestiary_door");
    assert.ok(door, "bestiary_door must exist in Refugio stations");
    assert.equal(door.x, ARMORY_BESTIARY_DOOR.x);
    assert.equal(door.y, ARMORY_BESTIARY_DOOR.y);
    assert.ok(door.x > 432 && door.x < 1018 && door.y > 42 && door.y < 558, "Door inside Armory bounds");

    // Locked Armory blocks entry
    save.unlockedWing = false;
    interactBestiaryStation(g, door);
    assert.equal(g.arenaMode, "refugio");

    // Unlocked Armory enters Bestiary and exits right back into Armory beside the door!
    save.unlockedWing = true;
    interactBestiaryStation(g, door);
    assert.equal(g.arenaMode, "bestiary");

    const exit = g.stations.find((s) => s.id === "bestiary_exit");
    interactBestiaryStation(g, exit);
    assert.equal(g.mode, "REFUGIO");
    assert.equal(g.refugioZone, "armory");
    assert.equal(g.ship.x, ARMORY_BESTIARY_RETURN.x);
    assert.equal(g.ship.y, ARMORY_BESTIARY_RETURN.y);
});
