import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { GLOBAL_DASH_TUNING } from "../js/gameplay/squad-prologue/config.js";
import {
    MAX_WEAPON_MODULES, WEAPON_ASPECTS, WEAPON_MODULES,
    equipWeaponAspect, equipWeaponModule, getOwnedWeaponModules, getWeaponModuleBonuses, rollWeaponModuleChoices
} from "../js/data/weapon-modules.js";
import {
    SKILL_CONSTELLATIONS, getSkillUnlockedNodes, getAvailableSkillNodes,
    unlockSkillNode, getSkillConstellationBonuses, getSkillConstellationModel
} from "../js/data/skill-constellations.js";
import { rollBoonChoices, applyBoonChoice, getBuildCodexModel } from "../js/data/builds.js";
import { computeSaphyrosTipCrit } from "../js/gameplay/saphyros.js";
import { fireRoyalRelease, resetScarfRuntime } from "../js/gameplay/royal-scarf.js";
import { DEFAULT_SAVE } from "../js/core/save.js";
import { createBaseRunStats } from "../js/data/catalog.js";

test("Nivel 4: Paso decoupled (720 px/s, 0.24s iFrames, 1.55s CD, Space + mobile button D)", () => {
    assert.equal(GLOBAL_DASH_TUNING.speed, 720);
    assert.equal(GLOBAL_DASH_TUNING.iFrames, 0.24);
    assert.equal(GLOBAL_DASH_TUNING.cooldown, 1.55);

    const html = fs.readFileSync(path.resolve("index.html"), "utf8");
    const inputSrc = fs.readFileSync(path.resolve("js/core/input.js"), "utf8");
    const mainSrc = fs.readFileSync(path.resolve("js/main.js"), "utf8");
    assert.ok(html.includes('id="mob-btn-d"'), "mobile PASO button missing from index.html");
    assert.ok(inputSrc.includes("mob-btn-d") && inputSrc.includes("tryGlobalDash"), "input.js must bind PASO button & Space");
    assert.ok(mainSrc.includes("notifyDashProc(this)"), "tryGlobalDash must emit dash procs");
});

test("Nivel 4: Weapon Modules (8 weapons x 3 Aspects + 6 Modules, max 2 equippable)", () => {
    const weps = ["pulse", "shotgun", "lance", "katana", "pod", "saphyros", "scarf", "interceptor"];
    const run = createBaseRunStats(structuredClone(DEFAULT_SAVE));

    for (const w of weps) {
        assert.equal(WEAPON_ASPECTS[w].length, 3, `${w} must have 3 aspects (A/B/C)`);
        assert.equal(WEAPON_MODULES[w].length, 6, `${w} must have 6 combinable modules`);
    }

    assert.equal(equipWeaponAspect(run, "saphyros_twin"), true);
    assert.equal(run.weaponMod, "saphyros_twin");
    assert.equal(run.weaponAspect, "saphyros_twin");

    assert.equal(equipWeaponModule(run, "spm_mag"), true);
    assert.equal(equipWeaponModule(run, "spm_coil"), true);
    assert.equal(equipWeaponModule(run, "spm_optics"), false, "hard cap at 2 modules per weapon");
    assert.equal(getOwnedWeaponModules(run, "saphyros").length, MAX_WEAPON_MODULES);

    const bon = getWeaponModuleBonuses(run, "saphyros");
    assert.ok(bon.reloadWinMult > 1.1 && bon.dmgMult > 1.1 && bon.wallbangBonus > 0.1);
    assert.equal(rollWeaponModuleChoices(run, "saphyros", 2).length, 0);
});

test("Nivel 4: Skill Constellations (7 skills x 10 nodes DAG)", () => {
    const sks = ["dash", "railgun", "shield", "flare", "greatsword", "emp", "chrono"];
    const run = createBaseRunStats(structuredClone(DEFAULT_SAVE));

    for (const s of sks) {
        assert.equal(SKILL_CONSTELLATIONS[s].length, 10, `${s} must have 10 nodes`);
    }

    assert.deepEqual(getAvailableSkillNodes(run, "railgun").map((n) => n.slot), ["root"]);
    assert.equal(unlockSkillNode(run, "railgun", "railgun_root"), true);

    assert.deepEqual(getAvailableSkillNodes(run, "railgun").map((n) => n.slot).sort(), ["branchA", "branchB"]);
    assert.equal(unlockSkillNode(run, "railgun", "rail_wide"), true);
    assert.equal(run.skillMod, "rail_wide");

    assert.deepEqual(getAvailableSkillNodes(run, "railgun").map((n) => n.slot).sort(), ["conduitA", "conduitB"]);
    assert.equal(unlockSkillNode(run, "railgun", "railgun_cond_a"), true);

    assert.deepEqual(getAvailableSkillNodes(run, "railgun").map((n) => n.slot), ["core"]);
    assert.equal(unlockSkillNode(run, "railgun", "railgun_core"), true);

    assert.deepEqual(getAvailableSkillNodes(run, "railgun").map((n) => n.slot).sort(), ["sealA", "sealB"]);
    assert.equal(unlockSkillNode(run, "railgun", "railgun_seal_a"), true);

    assert.deepEqual(getAvailableSkillNodes(run, "railgun").map((n) => n.slot), ["catalyst"]);
    assert.equal(unlockSkillNode(run, "railgun", "railgun_cat"), true);

    assert.deepEqual(getAvailableSkillNodes(run, "railgun").map((n) => n.slot), ["apex"]);
    assert.equal(unlockSkillNode(run, "railgun", "railgun_apex"), true);

    const bon = getSkillConstellationBonuses(run, "railgun");
    assert.equal(bon.nodeCount, 7);
    assert.ok(Math.abs(bon.procBonus - 1.25) < 1e-6);

    const codex = getBuildCodexModel(run, "saphyros", "railgun");
    assert.equal(codex.skills.find((s) => s.id === "railgun").unlockedCount, 7);
    assert.equal(getSkillConstellationModel(run, "railgun").find((n) => n.id === "rail_echo").status, "blocked");
});

test("Nivel 4: safety curves for Saphyros (soft-cap tip crit + 1.60x cap) and Bufanda Real (6+ echo slashes)", () => {
    assert.equal(computeSaphyrosTipCrit(0).critMult, 1.50);
    assert.equal(Math.round(computeSaphyrosTipCrit(0.50).critMult * 100), 200);
    assert.equal(Math.round(computeSaphyrosTipCrit(1.00).critMult * 100), 220);

    const saphySrc = fs.readFileSync(path.resolve("js/gameplay/saphyros.js"), "utf8");
    assert.ok(saphySrc.includes("Math.min(1.60, pierceRamp * wallMult)"));

    // Bufanda Real: 7 charges deals capped 5-charge main + 2 independent 45% echo slashes!
    const hits = [];
    const foe = { id: 1, kind: "chess_pawn", x: 60, y: 0, hp: 5000, maxHp: 5000, radius: 18, kbX: 0, kbY: 0 };
    const g = {
        save: { ...structuredClone(DEFAULT_SAVE), equippedWeapon: "scarf" },
        run: { ...createBaseRunStats(structuredClone(DEFAULT_SAVE)), weaponMod: "scarf_judgment", damageMult: 1 },
        ship: { x: 0, y: 0, angle: Math.PI / 2, scaleX: 1, scaleY: 1 },
        enemies: [foe],
        bullets: [],
        getEquippedSkill: () => null,
        events: { emit: (_n, p) => { hits.push(p); return p; } },
        audio: { playSfx: () => {} },
        r2d: {
            spawnRing: () => {}, spawnParticles: () => {}, spawnFloatText: () => {},
            spawnDirectionalBurst: () => {}, addShake: () => {}, addChroma: () => {},
            addFlash: () => {}, addCameraPunch: () => {}
        }
    };
    resetScarfRuntime(g.ship);
    const foeStartHp = foe.hp;
    g.ship.scarfCharges = 7;
    fireRoyalRelease(g);
    const mainDmg = hits.find((p) => Number.isFinite(p?.dmg))?.dmg;
    const totalDealt = foeStartHp - foe.hp;
    // Main hit + 2 * 45% echo = 1.90x mainDmg (within rounding)
    const expectedTotal = mainDmg + 2 * Math.round(mainDmg * 0.45);
    assert.ok(Number.isFinite(mainDmg) && mainDmg > 0);
    assert.ok(Math.abs(totalDealt - expectedTotal) <= 6, `Expected ~${expectedTotal}, got ${totalDealt}`);
});

test("Nivel 4: separate boon sources (module / lunar / saphy) stay focused", () => {
    const run = createBaseRunStats(structuredClone(DEFAULT_SAVE));
    const modPicks = rollBoonChoices(run, "pulse", 3, () => 0.2, "railgun", "module");
    assert.ok(modPicks.some((p) => p.kind === "hammer") && modPicks.some((p) => p.kind === "module"));

    const lunarPicks = rollBoonChoices(run, "pulse", 3, () => 0.2, "railgun", "lunar");
    assert.ok(lunarPicks.some((p) => p.kind === "lunar"));

    run.boonFamilies = ["volt", "cryo"];
    const saphyPicks = rollBoonChoices(run, "pulse", 3, () => 0.2, "railgun", "saphy");
    assert.ok(saphyPicks.some((p) => p.kind === "synergy"));
    applyBoonChoice(run, {}, modPicks.find((p) => p.kind === "module"));
    assert.equal(getOwnedWeaponModules(run, "pulse").length, 1);
});
