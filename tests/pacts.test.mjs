import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import {
    DESCENT_PACTS,
    isPactsUnlocked,
    sanitizeActivePacts,
    computePactProfile
} from "../js/data/pacts.js";
import { createBaseRunStats, buildPasilloShopStock } from "../js/data/catalog.js";
import { DEFAULT_SAVE, loadSave, persistSave } from "../js/core/save.js";
import { rebuildRefugioStations } from "../js/gameplay/hub/refugio.js";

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

test("isPactsUnlocked gates on defeating La Princesa (theaterCleared), Deux clear, or endingsSeen", () => {
    assert.equal(isPactsUnlocked(null), false);
    assert.equal(isPactsUnlocked(structuredClone(DEFAULT_SAVE)), false);
    assert.equal(isPactsUnlocked({ clears: 0, theaterCleared: false, deuxCleared: false, stats: { endingsSeen: [] } }), false);
    assert.equal(isPactsUnlocked({ clears: 1, theaterCleared: false }), false);

    assert.equal(isPactsUnlocked({ clears: 0, theaterCleared: true }), true);
    assert.equal(isPactsUnlocked({ clears: 0, enemiesDefeated: { theater_princess: true } }), true);
    assert.equal(isPactsUnlocked({ clears: 0, deuxCleared: true }), true);
    assert.equal(isPactsUnlocked({ clears: 0, stats: { endingsSeen: ["normal"] } }), true);
});

test("sanitizeActivePacts deduplicates valid DESCENT_PACTS IDs and strips invalid entries", () => {
    assert.equal(DESCENT_PACTS.length, 5);
    assert.deepEqual(
        DESCENT_PACTS.map((p) => p.id).sort(),
        ["pact_armor", "pact_elite", "pact_gloom", "pact_haste", "pact_tax"]
    );

    assert.deepEqual(sanitizeActivePacts(null), []);
    assert.deepEqual(sanitizeActivePacts("pact_armor"), []);
    assert.deepEqual(
        sanitizeActivePacts(["pact_armor", 123, null, "bogus_id", "pact_tax", "pact_armor", { id: "pact_elite" }, "pact_elite"]),
        ["pact_armor", "pact_tax", "pact_elite"]
    );
});

test("computePactProfile returns neutral profile when locked and scaled multipliers when unlocked", () => {
    const lockedWithPacts = {
        clears: 0,
        theaterCleared: false,
        deuxCleared: false,
        stats: { endingsSeen: [] },
        activePacts: ["pact_armor", "pact_elite", "pact_tax"]
    };
    const lockedProf = computePactProfile(lockedWithPacts);
    assert.equal(lockedProf.unlocked, false);
    assert.equal(lockedProf.heat, 0);
    assert.deepEqual(lockedProf.activeIds, []);
    assert.equal(lockedProf.rewardMult, 1);
    assert.equal(lockedProf.hpMult, 1);
    assert.equal(lockedProf.bossHpMult, 1);
    assert.equal(lockedProf.enemyHaste, 1);
    assert.equal(lockedProf.lightHaloMult, 1);
    assert.equal(lockedProf.darkBonus, 0);
    assert.equal(lockedProf.shopMult, 1);
    assert.equal(lockedProf.extraFoe, 0);

    const allActiveSave = {
        theaterCleared: true,
        activePacts: DESCENT_PACTS.map((p) => p.id)
    };
    const fullProf = computePactProfile(allActiveSave);
    assert.equal(fullProf.unlocked, true);
    assert.equal(fullProf.heat, 6);
    assert.equal(fullProf.activeIds.length, 5);
    assert.ok(Math.abs(fullProf.rewardMult - (1 + 6 * 0.15)) < 1e-9);
    assert.ok(Math.abs(fullProf.hpMult - 1.25) < 1e-9);
    assert.ok(Math.abs(fullProf.bossHpMult - 1.15) < 1e-9);
    assert.ok(Math.abs(fullProf.enemyHaste - 1.16) < 1e-9);
    assert.ok(Math.abs(fullProf.lightHaloMult - 0.82) < 1e-9);
    assert.ok(Math.abs(fullProf.darkBonus - 0.04) < 1e-9);
    assert.ok(Math.abs(fullProf.shopMult - 1.35) < 1e-9);
    assert.equal(fullProf.extraFoe, 1);
});

test("createBaseRunStats integrates pact fields and gates lightHaloMult/darkBonus on !forceNightVision", () => {
    const save = {
        theaterCleared: true,
        upgrades: { light: 0, radar: 0, nightVision: 0 },
        activePacts: ["pact_armor", "pact_gloom", "pact_tax", "pact_elite"]
    };

    const baseNoPact = createBaseRunStats({ theaterCleared: true, upgrades: { light: 0 }, activePacts: [] });
    const withPacts = createBaseRunStats(save);

    assert.equal(withPacts.pactHeat, 5);
    assert.deepEqual(withPacts.pactIds, ["pact_armor", "pact_gloom", "pact_tax", "pact_elite"]);
    assert.ok(Math.abs(withPacts.pactRewardMult - 1.75) < 1e-9);
    assert.ok(Math.abs(withPacts.pactShopMult - 1.35) < 1e-9);
    assert.ok(Math.abs(withPacts.pactHpMult - 1.25) < 1e-9);
    assert.ok(Math.abs(withPacts.pactBossHpMult - 1.15) < 1e-9);
    assert.equal(withPacts.pactEnemyHaste, 1);
    assert.equal(withPacts.pactExtraFoe, 1);

    assert.ok(
        Math.abs(withPacts.lightHaloR - baseNoPact.lightHaloR * 0.82) <= 1,
        `Expected lightHaloR scaled by 0.82 (~${baseNoPact.lightHaloR * 0.82}), got ${withPacts.lightHaloR}`
    );
    assert.ok(
        Math.abs(withPacts.lightDarkAlpha - (baseNoPact.lightDarkAlpha + 0.04)) < 1e-6,
        `Expected lightDarkAlpha + 0.04, got ${withPacts.lightDarkAlpha}`
    );

    const nightVisionRun = createBaseRunStats(save, { forceNightVision: true });
    assert.equal(nightVisionRun.nightVision, true);
    assert.equal(nightVisionRun.lightDarkAlpha, 0);
    assert.equal(nightVisionRun.lightHaloR, 420);
});

test("buildPasilloShopStock preserves 0-arg compatibility and scales costs with shopMult", () => {
    const baseStock = buildPasilloShopStock();
    assert.equal(baseStock.length, 3);
    for (const item of baseStock) {
        assert.ok(Number.isFinite(item.cost) && item.cost > 0);
    }

    const taxedStock = buildPasilloShopStock(1.35);
    assert.equal(taxedStock.length, 3);
    for (const item of taxedStock) {
        assert.ok(Number.isFinite(item.cost) && item.cost > 0);
        // Base costs in SHOP_TACTICAL_POOL & gift are 22..46 -> scaled by 1.35 is >= 30
        assert.ok(item.cost >= 30, `Expected taxed cost >= 30, got ${item.cost}`);
    }
});

test("loadSave preserves and sanitizes activePacts while js/data/pacts.js stays DOM-free and dependency-clean", () => {
    const store = installMemoryStorage();
    assert.deepEqual(DEFAULT_SAVE.activePacts, []);

    const save = structuredClone(DEFAULT_SAVE);
    save.skillProgV2 = true;
    save.clears = 1;
    save.activePacts = ["pact_armor", "invalid", "pact_armor", 99, "pact_haste"];
    persistSave(save);

    const loaded = loadSave();
    assert.deepEqual(loaded.activePacts, ["pact_armor", "pact_haste"]);

    store.set("aphyn_lies_save_v1", JSON.stringify({ skillProgV2: true, activePacts: "not-an-array" }));
    assert.deepEqual(loadSave().activePacts, []);

    const pactsSrc = fs.readFileSync(path.resolve("js/data/pacts.js"), "utf8");
    assert.equal(/\bdocument\./.test(pactsSrc), false, "pacts.js must not reference document.");
    assert.equal(/\bwindow\./.test(pactsSrc), false, "pacts.js must not reference window.");
    assert.equal(/\bsave\.js\b/.test(pactsSrc), false, "pacts.js must not import save.js");
    assert.equal(/\bcatalog\.js\b/.test(pactsSrc), false, "pacts.js must not import catalog.js");
});

test("rebuildRefugioStations hides pact_altar on new saves even when debug mode is unlocked", () => {
    const gFresh = { save: structuredClone(DEFAULT_SAVE), debug: { unlocked: true }, stations: [], getEquippedSkill: () => "dash" };
    rebuildRefugioStations(gFresh, false);
    assert.equal(gFresh.stations.some((s) => s.id === "pact_altar"), false);

    const gPostPrincess = { save: { ...structuredClone(DEFAULT_SAVE), theaterCleared: true }, debug: { unlocked: false }, stations: [], getEquippedSkill: () => "dash" };
    rebuildRefugioStations(gPostPrincess, true);
    assert.equal(gPostPrincess.stations.some((s) => s.id === "pact_altar"), true);
});
