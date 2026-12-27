import test from "node:test";
import assert from "node:assert/strict";

import { SKILLS_REGISTRY } from "../js/data/catalog.js";
import { SKILL_TREES } from "../js/data/builds.js";
import { fireEquippedSkill } from "../js/gameplay/skills.js";
import {
    startPlayablePrologue, interactPrologueStation, collectVaultWeapon,
    enterPrologueDescent, updatePrologueTick, damagePrologueShip,
    VAULT_W
} from "../js/gameplay/prologue-mode.js";

function makeStorage() {
    const store = new Map();
    globalThis.localStorage = {
        getItem: (k) => store.get(k) ?? null,
        setItem: (k, v) => store.set(k, String(v)),
        removeItem: (k) => store.delete(k),
        clear: () => store.clear()
    };
}

function makeStubGame() {
    const toasts = [];
    const vnLogs = [];
    return {
        toasts,
        vnLogs,
        mode: "TITLE",
        arenaMode: "title",
        arenaW: 575,
        arenaH: 315,
        scrollCamera: false,
        cam: { x: 0, y: 0 },
        ship: { x: 0, y: 0, vx: 0, vy: 0, dashVx: 0, dashVy: 0, angle: 0, iFrames: 0, offCd: 0, fireTimer: 0, dead: false },
        pod: { x: 0, y: 0, orbitAng: 0, recoil: 0 },
        save: { unlockedWeapons: ["pulse"], unlockedSkills: ["dash"], equippedWeapon: "pulse", equippedSkill: "dash", upgrades: {}, refugioPower: 0 },
        run: null,
        enemies: [],
        pendingSpawns: [],
        bullets: [],
        stations: [],
        roomProps: [],
        nearestStation: null,
        doorGraceTimer: 0,
        isFiringPrimary: false,
        events: { emit() {} },
        audio: { stopSequencer() {}, stopUniqueBgm() {}, beep() {}, playSfx() {}, playBgm() {}, setMusicStems() {} },
        r2d: { addShake() {}, addChroma() {}, addFlash() {}, addCameraPunch() {}, spawnRing() {}, spawnParticles() {}, spawnShipPixelShard() {}, clearFx() {} },
        ui: { toast: (m) => toasts.push(m), showVN: (lines, meta) => vnLogs.push({ meta, lines }) },
        getMoveVector: () => ({ x: 1, y: 0 }),
        getEquippedSkill() { return this.save.equippedSkill; },
        clearRoomObjects() { this.enemies = []; this.pendingSpawns = []; this.bullets = []; this.stations = []; this.roomProps = []; },
        syncMobileButtons() {},
        syncHUD() {},
        syncCrtVisibility() {},
        refreshMenuButtons() {},
        runStageTransition(_card, fn) { fn?.(); },
        enterRefugio() { this.mode = "REFUGIO"; }
    };
}

test("Dash is the primary starter skill with 2 lunar branches and executes via fireEquippedSkill", () => {
    assert.ok(SKILLS_REGISTRY.dash);
    assert.equal(SKILLS_REGISTRY.dash.unlockMode, "starter");
    assert.equal(SKILL_TREES.dash.length, 2);

    const g = makeStubGame();
    g.run = { damageMult: 1, defCdMult: 1, offCdMult: 1, shieldDurBonus: 0, skillMod: "dash_phase" };
    fireEquippedSkill(g);
    assert.ok(g.ship.dashVx > 700, "dash_phase should launch player fast");
    assert.ok(g.ship.dashPhaseTimer > 0.2, "dash_phase should enable bullet-erasing phase window");
    assert.ok(g.ship.iFrames > 0.35);
    assert.ok(g.ship.offCd > 1.0);
});

test("Almacén 00-B runs capsule wake-up, locks door until Pulso+Dash pickup, pans camera to open door, and spawns broken Zona 3 wrecks", () => {
    makeStorage();
    const g = makeStubGame();
    startPlayablePrologue(g);

    assert.equal(g.mode, "PROLOGUE");
    assert.equal(g.arenaMode, "vault");
    assert.equal(g.prologue.capsuleDone, false);
    assert.equal(g.prologue.closedSerials.length, 4);
    assert.equal(g.stations.some((s) => s.id === "vault_pod_01"), true);
    assert.equal(g.stations.some((s) => s.id === "vault_pod_03"), true);
    assert.equal(g.stations.some((s) => s.id === "vault_pod_04"), true);
    assert.equal(g.stations.some((s) => s.propKind === "vault_wreck" && s.pilotKind === "pilot_assault"), true);
    assert.equal(g.stations.some((s) => s.propKind === "vault_wreck" && s.pilotKind === "pilot_sniper"), true);

    const lockedDoor = g.stations.find((s) => s.id === "vault_exit");
    assert.equal(lockedDoor.unlocked, false);

    // Run merged 7.5 s optical shutter + echo + steam + descend wake-up animation
    for (let i = 0; i < 170 && !g.prologue.capsuleDone; i++) updatePrologueTick(g, 0.05, 0.05, i * 0.05);
    assert.equal(g.prologue.capsuleDone, true);
    assert.equal(g.prologue.capsuleOpenFrac, 1);
    assert.equal(g.prologue.echoFired, true, "Ethereal capsule echo must fire before clamp opens");
    assert.equal(g.stations.some((s) => s.id === "vault_pod_02"), true, "Player pod U-02 must be inspectable");

    // Clicking locked door before collecting module stays inside vault
    interactPrologueStation(g, lockedDoor);
    assert.equal(g.prologue.stage, "vault");

    // Collect Pulso + Dash module -> triggers camera pan & door opening sequence
    collectVaultWeapon(g);
    assert.equal(g.prologue.weaponPicked, true);
    assert.equal(g.prologue.unarmed, false);
    assert.equal(g.prologue.doorSeqActive, true);
    assert.equal(g.save.unlockedSkills.includes("dash"), true);
    assert.equal(g.save.equippedSkill, "dash");
    assert.equal(g.stations.find((s) => s.id === "vault_exit").unlocked, true);

    let maxCamX = -999;
    for (let i = 0; i < 95 && g.prologue.doorSeqActive; i++) {
        updatePrologueTick(g, 0.05, 0.05, i * 0.05);
        maxCamX = Math.max(maxCamX, g.prologue.cam.x);
    }
    assert.ok(maxCamX > 250 && maxCamX < VAULT_W, `Expected camera pan toward East Blast Door, got ${maxCamX}`);
    assert.equal(g.prologue.doorOpenFrac, 1);
    assert.equal(g.prologue.conduitPowerFrac, 1);
});

test("Prologue 1-1 plays 2 armed waves, activates crushing walls on survival, and rescues at last moment (or on death)", () => {
    makeStorage();
    const g = makeStubGame();
    startPlayablePrologue(g);
    collectVaultWeapon(g);
    g.prologue.doorSeqActive = false;

    enterPrologueDescent(g);
    assert.equal(g.prologue.stage, "descent");
    assert.equal(g.prologue.wave, 1);
    assert.equal(g.prologue.unarmed, false);
    assert.ok(g.pendingSpawns.length >= 4);

    // Clear wave 1 -> spawns wave 2
    g.pendingSpawns = [];
    g.enemies = [];
    updatePrologueTick(g, 0.05, 0.05, 1);
    assert.equal(g.prologue.wave, 2);
    assert.ok(g.pendingSpawns.length >= 5);

    // Clear wave 2 -> triggers Invasion Protocol crushing walls!
    g.pendingSpawns = [];
    g.enemies = [];
    updatePrologueTick(g, 0.05, 0.05, 2);
    assert.equal(g.prologue.stage, "crush");

    // Advance 1.6 s false calm + stepped hydraulic walls and confirm clamp inward & slow-mo rescue
    g.ship.x = 560;
    for (let i = 0; i < 200 && g.prologue.stage === "crush"; i++) {
        updatePrologueTick(g, 0.05, 0.05, 2 + i * 0.05);
    }
    assert.equal(g.prologue.stage, "rescue");
    assert.equal(g.prologue.rescueReason, "crush");
    assert.equal(g.prologue.invasionLit, true);
    assert.ok(g.ship.x < 120, `Player should be clamped inward by crushing walls, got x=${g.ship.x}`);

    // Verify death during combat also triggers silent rescue!
    const g2 = makeStubGame();
    startPlayablePrologue(g2);
    enterPrologueDescent(g2);
    g2.ship.iFrames = 0;
    damagePrologueShip(g2, 999);
    assert.equal(g2.prologue.stage, "rescue");
    assert.equal(g2.prologue.rescueReason, "death");
});
