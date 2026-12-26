import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { COMBAT_PERM_TUNING, createBaseRunStats } from "../js/data/catalog.js";
import { ensureTheaterRun } from "../js/gameplay/theater-mode.js";
import { ensureRealityRun } from "../js/gameplay/reality-mode.js";
import { ensureDeuxRun } from "../js/gameplay/deux-boss/constants.js";
import { ensureBestiaryRun } from "../js/gameplay/bestiary-room.js";

const BUILD_ARRAY_FIELDS = ["boons", "boonFamilies", "synergies"];
const BUILD_NULLABLE_FIELDS = ["weaponMod", "skillMod", "empMendUsedRoom"];
const BUILD_NUMERIC_FIELDS = ["critChance", "voltChainRank", "shieldReflectBuff"];
const FINITE_RUN_NUMBERS = [
    "hp",
    "maxHp",
    "gold",
    "goldGainMult",
    "kills",
    "elapsedSec",
    "damageMult",
    "fireRateMult",
    "moveSpeed",
    "offCdMult",
    "defCdMult",
    "railDmgMult",
    "shieldDurBonus",
    "accuracyFactor",
    "spreadTighten",
    "projSpeedMult",
    "bonusPierce",
    "bonusProjectiles",
    "homingRate",
    "allyDamageMult",
    "bonusIFrames",
    "armorReduction",
    "lightRank",
    "lightHaloR",
    "lightOuterHalf",
    "lightDarkAlpha",
    "lightBoostAlpha",
    "radarRank",
    "radarRange",
    "radarInterval",
    ...BUILD_NUMERIC_FIELDS
];

function assertCleanRunSchema(run, label) {
    assert.ok(run && typeof run === "object", `${label}: expected run object`);
    for (const key of FINITE_RUN_NUMBERS) {
        assert.equal(typeof run[key], "number", `${label}: ${key} should be a number`);
        assert.ok(Number.isFinite(run[key]), `${label}: ${key} must be finite (got ${run[key]})`);
    }
    for (const key of BUILD_ARRAY_FIELDS) {
        assert.ok(Array.isArray(run[key]), `${label}: ${key} should be an array`);
    }
    for (const key of BUILD_NULLABLE_FIELDS) {
        assert.notEqual(run[key], undefined, `${label}: ${key} must not be undefined`);
    }
}

function collectJsFiles(dir) {
    const out = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            out.push(...collectJsFiles(full));
        } else if (entry.isFile() && entry.name.endsWith(".js")) {
            out.push(full);
        }
    }
    return out;
}

test("All mode run builders match COMBAT_PERM_TUNING when combat upgrades are maxed", () => {
    const maxedSave = {
        upgrades: {
            damage: 5,
            fireRate: 5,
            skillCd: 5,
            projSpeed: 4,
            homing: 4,
            armor: 3,
            maxHp: 4
        },
        unlockedWing: false,
        bribeActive: false
    };

    const expected = {
        damageMult: 1 + 5 * COMBAT_PERM_TUNING.damagePerLvl,
        fireRateMult: Math.pow(COMBAT_PERM_TUNING.fireRateFactor, 5),
        offCdMult: Math.pow(COMBAT_PERM_TUNING.skillCdFactor, 5),
        projSpeedMult: 1 + 4 * COMBAT_PERM_TUNING.projSpeedPerLvl,
        homingRate: COMBAT_PERM_TUNING.homingLevels[4],
        armorReduction: 3 * COMBAT_PERM_TUNING.armorPerLvl,
        bonusIFrames: 3 * COMBAT_PERM_TUNING.armorIFrames
    };

    const baseRun = createBaseRunStats(structuredClone(maxedSave));

    const theaterGame = { save: structuredClone(maxedSave), run: null };
    ensureTheaterRun(theaterGame, true);

    const realityGame = { save: structuredClone(maxedSave), run: null };
    ensureRealityRun(realityGame, true);

    const deuxGame = { save: structuredClone(maxedSave), run: null };
    ensureDeuxRun(deuxGame, false);

    const bestiaryGame = { save: structuredClone(maxedSave), run: null };
    ensureBestiaryRun(bestiaryGame);

    const builders = [
        ["createBaseRunStats", baseRun],
        ["ensureTheaterRun", theaterGame.run],
        ["ensureRealityRun", realityGame.run],
        ["ensureDeuxRun", deuxGame.run],
        ["ensureBestiaryRun", bestiaryGame.run]
    ];

    const keys = Object.keys(expected);
    for (const [name, run] of builders) {
        assertCleanRunSchema(run, name);
        for (const key of keys) {
            assert.ok(
                Math.abs(run[key] - expected[key]) < 1e-9,
                `${name}.${key} expected ${expected[key]}, got ${run[key]}`
            );
            assert.ok(
                Math.abs(run[key] - baseRun[key]) < 1e-9,
                `${name}.${key} (${run[key]}) diverged from createBaseRunStats (${baseRun[key]})`
            );
        }
    }
});

test("Null/minimal mocks and preserved legacy runs backfill build fields cleanly without NaN or undefined", () => {
    const nullRun = createBaseRunStats(null);
    assertCleanRunSchema(nullRun, "createBaseRunStats(null)");
    assert.deepEqual(nullRun.boonFamilies, []);
    assert.deepEqual(nullRun.synergies, []);
    assert.equal(nullRun.weaponMod, null);
    assert.equal(nullRun.skillMod, null);
    assert.equal(nullRun.critChance, 0);
    assert.equal(nullRun.voltChainRank, 0);
    assert.equal(nullRun.shieldReflectBuff, 0);
    assert.equal(nullRun.empMendUsedRoom, null);

    const modeChecks = [
        ["ensureTheaterRun", (g) => ensureTheaterRun(g, true)],
        ["ensureRealityRun", (g) => ensureRealityRun(g, true)],
        ["ensureDeuxRun", (g) => ensureDeuxRun(g, false)],
        ["ensureBestiaryRun", (g) => ensureBestiaryRun(g)]
    ];

    for (const [name, fn] of modeChecks) {
        const g = { save: { upgrades: {} } };
        fn(g);
        assertCleanRunSchema(g.run, `${name}({ save: { upgrades: {} } })`);
        assert.deepEqual(g.run.boonFamilies, []);
        assert.deepEqual(g.run.synergies, []);
        assert.equal(g.run.weaponMod, null);
        assert.equal(g.run.skillMod, null);
        assert.equal(g.run.critChance, 0);
        assert.equal(g.run.voltChainRank, 0);
        assert.equal(g.run.shieldReflectBuff, 0);
        assert.equal(g.run.empMendUsedRoom, null);
    }

    const legacyRun = {
        hp: 42,
        maxHp: 80,
        gold: 55,
        kills: 11,
        elapsedSec: 94.5,
        tookDamage: true,
        damageMult: 1.45,
        fireRateMult: 0.85,
        moveSpeed: 360,
        offCdMult: 0.8,
        defCdMult: 0.8,
        boons: ["Voltaje // Sobrecarga"]
    };

    const resumed = createBaseRunStats(
        { upgrades: { damage: 2, armor: 1 } },
        { preserve: legacyRun }
    );
    assertCleanRunSchema(resumed, "createBaseRunStats(save, { preserve: legacyRun })");
    assert.equal(resumed.hp, 42);
    assert.equal(resumed.maxHp, 80);
    assert.equal(resumed.gold, 55);
    assert.equal(resumed.kills, 11);
    assert.equal(resumed.damageMult, 1.45);
    assert.deepEqual(resumed.boons, ["Voltaje // Sobrecarga"]);
    assert.deepEqual(resumed.boonFamilies, []);
    assert.deepEqual(resumed.synergies, []);
    assert.equal(resumed.weaponMod, null);
    assert.equal(resumed.skillMod, null);
    assert.equal(resumed.critChance, 0);
    assert.equal(resumed.voltChainRank, 0);
    assert.equal(resumed.shieldReflectBuff, 0);
    assert.equal(resumed.empMendUsedRoom, null);
});

test("ensureRealityRun preserves Zona 3 light halo and radar range scales across ranks 0-4", () => {
    const expectedHalos = [148, 184, 226, 274, 330];
    const expectedRadarRanges = [0, 340, 490, 660, 880];

    for (let rank = 0; rank <= 4; rank++) {
        const g = {
            save: {
                upgrades: {
                    light: rank,
                    radar: rank,
                    nightVision: 0
                }
            },
            run: null
        };
        ensureRealityRun(g, true);
        assert.equal(
            g.run.lightHaloR,
            expectedHalos[rank],
            `Rank ${rank}: expected lightHaloR=${expectedHalos[rank]}, got ${g.run.lightHaloR}`
        );
        assert.equal(
            g.run.radarRange,
            expectedRadarRanges[rank],
            `Rank ${rank}: expected radarRange=${expectedRadarRanges[rank]}, got ${g.run.radarRange}`
        );
    }
});

test("Logic layers (js/gameplay, js/data, js/dialogue) contain zero document. or window. references", () => {
    const dirs = ["js/gameplay", "js/data", "js/dialogue"];
    const leaks = [];

    for (const dir of dirs) {
        for (const file of collectJsFiles(path.resolve(dir))) {
            const src = fs.readFileSync(file, "utf8");
            if (/\b(document|window)\./.test(src)) {
                leaks.push(path.relative(process.cwd(), file));
            }
        }
    }

    assert.deepEqual(leaks, [], `DOM/window leaks found in: ${leaks.join(", ")}`);
});
