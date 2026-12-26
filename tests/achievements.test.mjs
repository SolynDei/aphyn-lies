import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import {
    ACHIEVEMENTS_REGISTRY,
    evaluateAchievements,
    unlockNewAchievements
} from "../js/data/achievements.js";
import { EventBus } from "../js/core/event-bus.js";
import { DEFAULT_SAVE, loadSave } from "../js/core/save.js";

function installMemoryStorage() {
    const store = new Map();
    globalThis.localStorage = {
        getItem: (k) => (store.has(k) ? store.get(k) : null),
        setItem: (k, v) => { store.set(k, String(v)); },
        removeItem: (k) => { store.delete(k); },
        clear: () => { store.clear(); }
    };
    return store;
}

test("All 14 ACHIEVEMENTS_REGISTRY entries lock on fresh save and unlock on their matching conditions", () => {
    assert.equal(ACHIEVEMENTS_REGISTRY.length, 14);
    const freshEval = evaluateAchievements(structuredClone(DEFAULT_SAVE), null);
    assert.equal(freshEval.total, 14);
    assert.equal(freshEval.unlockedCount, 0);
    assert.ok(freshEval.items.every((it) => it.unlocked === false && it.unlockedAt === null));

    const cases = [
        ["feat_first_descent", { attempts: 1 }, null],
        ["feat_zone2", { highestFloor: 2 }, null],
        ["feat_princess", { theaterCleared: true }, null],
        ["feat_zone3", { highestFloor: 3 }, null],
        ["feat_deux", { deuxCleared: true }, null],
        ["feat_clear", { clears: 1 }, null],
        ["feat_synergy", { stats: { synergiesForged: 1 } }, null],
        ["feat_synergy", {}, { synergies: ["syn_storm"] }],
        ["feat_evolution", {}, { weaponMod: "pulse_calib" }],
        ["feat_evolution", {}, { skillMod: "rail_echo" }],
        ["feat_arsenal", { unlockedWeapons: ["pulse", "shotgun", "lance", "katana"] }, null],
        ["feat_pact_heat3", {}, { pactHeat: 3 }],
        ["feat_breach", { stats: { minigamesCleared: 1 } }, null],
        ["feat_rare_botany", { stats: { rareHarvests: 1 } }, null],
        ["feat_slayer_100", { stats: { totalKills: 100 } }, null],
        ["feat_curator", { stats: { giftsGiven: { cinta_blanca: 1, lentes_lab: 1, flor_cristal: 1 } } }, null]
    ];

    const coveredIds = new Set();
    for (const [id, savePatch, runPatch] of cases) {
        coveredIds.add(id);
        const save = { ...structuredClone(DEFAULT_SAVE), ...savePatch, stats: { ...DEFAULT_SAVE.stats, ...(savePatch.stats || {}) } };
        const res = evaluateAchievements(save, runPatch);
        const item = res.items.find((it) => it.id === id);
        assert.ok(item, `Missing evaluated item ${id}`);
        assert.equal(item.unlocked, true, `Expected ${id} to unlock for ${JSON.stringify({ savePatch, runPatch })}`);
    }
    assert.equal(coveredIds.size, 14, "Test must cover all 14 feats");
});

test("evaluateAchievements preserves run-scoped unlocks from save.achievements when run is null", () => {
    const save = {
        ...structuredClone(DEFAULT_SAVE),
        achievements: {
            feat_evolution: 1700000100000,
            feat_pact_heat3: 1700000200000
        }
    };
    const res = evaluateAchievements(save, null);
    const evo = res.items.find((it) => it.id === "feat_evolution");
    const heat = res.items.find((it) => it.id === "feat_pact_heat3");

    assert.equal(evo.unlocked, true);
    assert.equal(evo.unlockedAt, 1700000100000);
    assert.equal(heat.unlocked, true);
    assert.equal(heat.unlockedAt, 1700000200000);
    assert.equal(res.unlockedCount, 2);
});

test("unlockNewAchievements is idempotent and emits achievement:unlock once per newly unlocked feat", () => {
    const events = new EventBus();
    const emitted = [];
    events.on("achievement:unlock", (feat) => emitted.push(feat.id));

    const save = structuredClone(DEFAULT_SAVE);
    save.attempts = 1;
    save.clears = 1;
    const run = { weaponMod: "katana_crescent", pactHeat: 3 };

    let tick = 1000;
    const first = unlockNewAchievements(save, run, events, () => ++tick);
    assert.ok(first.length >= 4);
    assert.ok(first.some((f) => f.id === "feat_first_descent"));
    assert.ok(first.some((f) => f.id === "feat_clear"));
    assert.ok(first.some((f) => f.id === "feat_evolution"));
    assert.ok(first.some((f) => f.id === "feat_pact_heat3"));
    assert.equal(emitted.length, first.length);
    assert.ok(save.achievements.feat_evolution > 1000);

    // Repeating with the same state emits nothing
    const second = unlockNewAchievements(save, run, events, () => ++tick);
    assert.deepEqual(second, []);
    assert.equal(emitted.length, first.length);

    // Unlocking an additional feat later emits ONLY that new feat
    save.theaterCleared = true;
    const third = unlockNewAchievements(save, null, events, () => ++tick);
    assert.ok(third.some((f) => f.id === "feat_princess"));
    assert.ok(!third.some((f) => f.id === "feat_clear"), "Already unlocked feat must not re-emit");
    assert.equal(emitted.filter((id) => id === "feat_princess").length, 1);
    assert.equal(emitted.filter((id) => id === "feat_clear").length, 1);
});

test("loadSave strictly sanitizes achievements map", () => {
    const store = installMemoryStorage();
    assert.deepEqual(DEFAULT_SAVE.achievements, {});

    store.set("aphyn_lies_save_v1", JSON.stringify({
        skillProgV2: true,
        achievements: {
            feat_first_descent: true,
            feat_clear: 1735000000000,
            feat_unknown: 1735000000000,
            feat_zone2: false,
            feat_zone3: 0,
            feat_deux: -5,
            feat_synergy: null,
            feat_evolution: "yes",
            feat_arsenal: ["bad"],
            feat_pact_heat3: { ts: 1 }
        }
    }));

    const loaded = loadSave();
    assert.deepEqual(loaded.achievements, {
        feat_first_descent: true,
        feat_clear: 1735000000000
    });

    store.set("aphyn_lies_save_v1", JSON.stringify({
        skillProgV2: true,
        achievements: ["corrupt"]
    }));
    assert.deepEqual(loadSave().achievements, {});
});

test("js/data/achievements.js is 100% DOM-free and has zero imports from save.js or ui/", () => {
    const src = fs.readFileSync(path.resolve("js/data/achievements.js"), "utf8");
    assert.equal(/\bdocument\./.test(src), false, "achievements.js must not reference document.");
    assert.equal(/\bwindow\./.test(src), false, "achievements.js must not reference window.");
    assert.equal(/\bsave\.js\b/.test(src), false, "achievements.js must not import save.js");
    assert.equal(/["'][^"']*\/ui\//.test(src), false, "achievements.js must not import from ui/");
});
