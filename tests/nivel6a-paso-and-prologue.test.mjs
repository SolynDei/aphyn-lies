import test from "node:test";
import assert from "node:assert/strict";

import { SKILLS_REGISTRY } from "../js/data/catalog.js";
import { SKILL_CONSTELLATIONS, hasSkillNode } from "../js/data/skill-constellations.js";
import { loadSave, persistSave, DEFAULT_SAVE } from "../js/core/save.js";
import { INTERACTIVE_TUTORIALS } from "../js/gameplay/squad-prologue/dialogue.js";
import { enterRefugio } from "../js/gameplay/hub/refugio.js";

function installMemoryStorage() {
    const store = new Map();
    globalThis.localStorage = {
        getItem: (k) => store.get(k) ?? null,
        setItem: (k, v) => store.set(k, String(v)),
        removeItem: (k) => store.delete(k),
        clear: () => store.clear()
    };
    return store;
}

test("6A: dash is removed from SKILLS_REGISTRY leaving exactly 6 auxiliary M2 skills", () => {
    assert.equal(SKILLS_REGISTRY.dash, undefined);
    const ids = Object.keys(SKILLS_REGISTRY).sort();
    assert.deepEqual(ids, ["chrono", "emp", "flare", "greatsword", "railgun", "shield"]);
});

test("6A: save migration strips dash from unlockedSkills and reassigns equippedSkill safely", () => {
    const store = installMemoryStorage();

    // Case 1: Only dash owned -> becomes [] / null
    store.set("aphyn_lies_save_v1", JSON.stringify({
        skillProgV2: true,
        unlockedSkills: ["dash"],
        equippedSkill: "dash"
    }));
    const onlyDash = loadSave();
    assert.deepEqual(onlyDash.unlockedSkills, []);
    assert.equal(onlyDash.equippedSkill, null);

    // Case 2: dash + railgun -> keeps railgun and equips it
    store.set("aphyn_lies_save_v1", JSON.stringify({
        skillProgV2: true,
        unlockedSkills: ["dash", "railgun"],
        equippedSkill: "dash"
    }));
    const withRail = loadSave();
    assert.deepEqual(withRail.unlockedSkills, ["railgun"]);
    assert.equal(withRail.equippedSkill, "railgun");

    // Case 3: dash + emp (no railgun) -> falls back to first remaining owned skill
    store.set("aphyn_lies_save_v1", JSON.stringify({
        skillProgV2: true,
        unlockedSkills: ["dash", "emp"],
        equippedSkill: "dash"
    }));
    const withEmp = loadSave();
    assert.deepEqual(withEmp.unlockedSkills, ["emp"]);
    assert.equal(withEmp.equippedSkill, "emp");
});

test("6A: doubleTapDpadDash defaults to false and persists cleanly as boolean", () => {
    installMemoryStorage();
    assert.equal(DEFAULT_SAVE.settings.doubleTapDpadDash, false);

    const s = loadSave();
    assert.equal(s.settings.doubleTapDpadDash, false);

    s.settings.doubleTapDpadDash = true;
    persistSave(s);
    assert.equal(loadSave().settings.doubleTapDpadDash, true);

    s.settings.doubleTapDpadDash = "invalid";
    persistSave(s);
    assert.equal(typeof loadSave().settings.doubleTapDpadDash, "boolean");
});

test("6A: Constelación de Paso remains active in SKILL_CONSTELLATIONS with PASO labels and branches", () => {
    const nodes = SKILL_CONSTELLATIONS.dash;
    assert.ok(Array.isArray(nodes) && nodes.length === 10);
    assert.match(nodes[0].tag, /PASO/);
    assert.ok(nodes.some((n) => n.id === "dash_phase"));
    assert.ok(nodes.some((n) => n.id === "dash_afterimage"));

    const runPhase = { skillNodes: { dash: ["dash_root", "dash_phase"] } };
    assert.equal(hasSkillNode(runPhase, "dash", "dash_phase"), true);
    assert.equal(hasSkillNode(runPhase, "dash", "dash_afterimage"), false);
});

test("6A: squad-prologue tutorial teaches ESPACIO/SHIFT on PC and BOTÓN PASO on touch", () => {
    const t = INTERACTIVE_TUTORIALS.dash;
    assert.ok(t);
    assert.match(t.title, /PASO/i);
    assert.deepEqual(t.pc.keys, ["ESPACIO", "SHIFT"]);
    assert.deepEqual(t.touch.keys, ["BOTÓN PASO"]);
});

test("6A: Refugio Armory mounts exactly 6 auxiliary skill pedestals evenly across 552..1072", () => {
    const save = structuredClone(DEFAULT_SAVE);
    save.unlockedWing = true;
    const g = {
        save,
        mode: "TITLE",
        arenaMode: "title",
        refugioZone: "armory",
        arenaW: 1200,
        arenaH: 720,
        scrollCamera: false,
        cam: { x: 0, y: 0 },
        ship: { x: 0, y: 0, vx: 0, vy: 0, dashVx: 0, dashVy: 0, angle: 0, iFrames: 0, offCd: 0, defCd: 0, fireTimer: 0, dead: false },
        pod: { x: 0, y: 0, orbitAng: 0, recoil: 0 },
        enemies: [],
        pendingSpawns: [],
        bullets: [],
        stations: [],
        roomProps: [],
        realityHazards: [],
        roomState: {},
        nearestStation: null,
        run: null,
        events: { emit() {} },
        audio: { stopSequencer() {}, stopUniqueBgm() {}, playBgm() {}, setMusicStems() {}, beep() {} },
        r2d: { clearFx() {}, addShake() {}, addFlash() {}, spawnParticles() {}, spawnRing() {} },
        ui: { toast() {}, showVN() {} },
        clearActiveRun() {},
        clearRoomObjects() { this.enemies = []; this.pendingSpawns = []; this.bullets = []; this.stations = []; this.roomProps = []; },
        syncHUD() {},
        syncCrtVisibility() {},
        syncMobileButtons() {},
        refreshMenuButtons() {},
        getEquippedSkill() { return this.save.equippedSkill; }
    };

    enterRefugio(g, false, false);
    const skPeds = g.stations.filter((s) => s.propKind === "armory_skill");
    assert.equal(skPeds.length, 6);
    assert.equal(skPeds.some((s) => s.skillId === "dash" || s.id === "ped_sk_dash"), false);
    const xs = skPeds.map((s) => s.x).sort((a, b) => a - b);
    assert.equal(xs[0], 552);
    assert.equal(xs[xs.length - 1], 1072);
});
