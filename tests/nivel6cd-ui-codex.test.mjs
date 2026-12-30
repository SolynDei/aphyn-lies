import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { DEFAULT_SAVE } from "../js/core/save.js";
import { getBuildCodexModel } from "../js/data/builds.js";
import { enterRefugio } from "../js/gameplay/hub/refugio.js";

function makeArmoryGame(equippedWeapon, unlockedSkills = ["railgun", "emp"]) {
    const save = structuredClone(DEFAULT_SAVE);
    save.unlockedWing = true;
    save.unlockedWeapons = ["pulse", "shotgun", "lance", "katana", "pod", "scarf", "saphyros", "interceptor"];
    save.equippedWeapon = equippedWeapon;
    save.unlockedSkills = unlockedSkills;
    save.equippedSkill = unlockedSkills[0] || null;
    return {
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
        enemies: [], pendingSpawns: [], bullets: [], stations: [], roomProps: [], realityHazards: [], roomState: {},
        nearestStation: null, run: null,
        events: { emit() {} },
        audio: { stopSequencer() {}, stopUniqueBgm() {}, playBgm() {}, setMusicStems() {}, beep() {} },
        r2d: { clearFx() {}, addShake() {}, addFlash() {}, spawnParticles() {}, spawnRing() {} },
        ui: { toast() {}, showVN() {} },
        clearActiveRun() {},
        clearRoomObjects() { this.enemies = []; this.pendingSpawns = []; this.bullets = []; this.stations = []; this.roomProps = []; },
        syncHUD() {}, syncCrtVisibility() {}, syncMobileButtons() {}, refreshMenuButtons() {},
        getEquippedSkill() { return this.save.equippedSkill; }
    };
}

test("6C: Armory skill pedestals show EN RESERVA (2B) on 2B weapons and hide it on 1B weapons", () => {
    const g2B = makeArmoryGame("saphyros", ["railgun"]);
    enterRefugio(g2B, false, false);
    const rail2B = g2B.stations.find((s) => s.id === "ped_sk_railgun");
    assert.equal(rail2B.reserve2B, true);
    assert.match(rail2B.shortLabel, /EN RESERVA \(2B\)/);
    assert.match(rail2B.label, /HALOSHOT/);

    const g1B = makeArmoryGame("katana", ["railgun"]);
    enterRefugio(g1B, false, false);
    const rail1B = g1B.stations.find((s) => s.id === "ped_sk_railgun");
    assert.equal(rail1B.reserve2B, false);
    assert.equal(/RESERVA/.test(rail1B.shortLabel), false);
});

test("6C: hud-sync.js and input.js wire SELLADA 2B and all 4 2B mobile labels without Sobrepeso AUTO 2B clutter", () => {
    const hudSrc = fs.readFileSync(path.resolve("js/ui/hud/hud-sync.js"), "utf8");
    const inputSrc = fs.readFileSync(path.resolve("js/core/input.js"), "utf8");
    assert.ok(hudSrc.includes("is-sealed-2b"));
    assert.ok(hudSrc.includes("SELLADA 2B"));
    assert.equal(/AUTO\s*·\s*2B/.test(hudSrc), false, "Sobrepeso is archived; no AUTO · 2B badge in HUD");
    assert.ok(inputSrc.includes("shotgunBashCd"));
    assert.ok(inputSrc.includes("scarfParryCd"));
    assert.ok(inputSrc.includes("haloshotCost"));
    assert.ok(inputSrc.includes("interceptorM2Cd"));
});

test("6D: Build Codex model exposes 4x1B / 4x2B tags and always-active Constelación de Paso", () => {
    const model = getBuildCodexModel(null, "saphyros", "railgun");
    const oneB = model.weapons.filter((w) => w.controlMode === "1B").map((w) => w.id).sort();
    const twoB = model.weapons.filter((w) => w.controlMode === "2B").map((w) => w.id).sort();
    assert.deepEqual(oneB, ["katana", "lance", "pod", "pulse"]);
    assert.deepEqual(twoB, ["interceptor", "saphyros", "scarf", "shotgun"]);
    assert.equal(model.weapons.find((w) => w.id === "saphyros").m2Label, "HALOSHOT");

    const paso = model.skills.find((s) => s.id === "dash");
    assert.ok(paso);
    assert.equal(paso.isPassivePaso, true);
    assert.equal(paso.isEquipped, true);
    assert.equal(paso.name, "Constelación de Paso");
    assert.match(paso.tag, /SIEMPRE ACTIVA/);
});

test("6D: Weapons.md, COMPLETADO.md, and PENDIENTES.md reflect completed Nivel 6 and archived Sobrepeso", () => {
    const wepDoc = fs.readFileSync(path.resolve("Weapons.md"), "utf8");
    const compDoc = fs.readFileSync(path.resolve("COMPLETADO.md"), "utf8");
    const pendDoc = fs.readFileSync(path.resolve("PENDIENTES.md"), "utf8");
    assert.match(wepDoc, /Haloshot/);
    assert.match(wepDoc, /Constelación de Paso/);
    assert.match(wepDoc, /Sobrepeso.*archivada/i);
    assert.match(compDoc, /\[x\] \*\*Nivel 6C/);
    assert.match(compDoc, /\[x\] \*\*Nivel 6D/);
    assert.equal(/\[x\]/.test(pendDoc), false, "PENDIENTES.md must only contain open [ ] tasks");
});
