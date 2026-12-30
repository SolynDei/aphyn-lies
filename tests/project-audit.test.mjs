import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { PATCH_NOTES, LATEST_PATCH } from "../js/data/changelog.js";
import {
    WEAPONS_REGISTRY,
    SKILLS_REGISTRY,
    PERMANENT_UPGRADES,
    createBaseRunStats,
    buildPasilloShopStock,
    GIFT_CATALOG
} from "../js/data/catalog.js";
import { WEAPON_TREES, SKILL_TREES } from "../js/data/builds.js";
import { DESCENT_PACTS, computePactProfile } from "../js/data/pacts.js";
import { ACHIEVEMENTS_REGISTRY } from "../js/data/achievements.js";
import { DEFAULT_SAVE, loadSave, persistSave } from "../js/core/save.js";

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

function collectJsFiles(dir) {
    const out = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) out.push(...collectJsFiles(full));
        else if (entry.isFile() && entry.name.endsWith(".js")) out.push(full);
    }
    return out;
}

test("Every file in js/gameplay/, js/data/, and js/dialogue/ is 100% DOM-free", () => {
    const leaks = [];
    for (const dir of ["js/gameplay", "js/data", "js/dialogue"]) {
        const files = collectJsFiles(path.resolve(dir));
        assert.ok(files.length > 0, `Expected JS files under ${dir}`);
        for (const file of files) {
            const src = fs.readFileSync(file, "utf8");
            if (/\b(document|window)\./.test(src)) {
                leaks.push(path.relative(process.cwd(), file));
            }
        }
    }
    assert.deepEqual(leaks, [], `DOM/window leak detected in: ${leaks.join(", ")}`);
});

test("Changelog latest version matches v0.6.1", () => {
    assert.equal(PATCH_NOTES[0]?.version, "v0.6.1");
    assert.equal(LATEST_PATCH?.version, "v0.6.1");
});

test("SKILLS_REGISTRY <-> SKILL_TREES and WEAPONS_REGISTRY <-> WEAPON_TREES have complete coverage", () => {
    const skillIds = Object.keys(SKILLS_REGISTRY).sort();
    const skillTreeIds = Object.keys(SKILL_TREES).sort();
    assert.deepEqual(skillTreeIds, [...skillIds, "dash"].sort());
    for (const id of skillTreeIds) {
        assert.equal(SKILL_TREES[id].length, 2, `Expected 2 base branches for skill/constellation ${id}`);
    }

    const weaponIds = Object.keys(WEAPONS_REGISTRY).sort();
    const weaponTreeIds = Object.keys(WEAPON_TREES).sort();
    assert.deepEqual(weaponTreeIds, weaponIds);
    for (const id of weaponIds) {
        assert.equal(WEAPON_TREES[id].length, 3, `Expected 3 aspects (A/B/C) for weapon ${id}`);
    }
});

test("PERMANENT_UPGRADES have valid cost tables and createBaseRunStats produces strictly finite stats", () => {
    assert.ok(PERMANENT_UPGRADES.length >= 15);
    for (const up of PERMANENT_UPGRADES) {
        assert.equal(up.costs.length, up.maxLevel, `Upgrade ${up.key} costs.length !== maxLevel`);
        for (const c of up.costs) {
            assert.ok(Number.isFinite(c) && c > 0, `Upgrade ${up.key} has invalid cost ${c}`);
        }
    }

    const zeroedSave = { upgrades: Object.fromEntries(PERMANENT_UPGRADES.map((u) => [u.key, 0])) };
    const partialSave = { upgrades: { damage: 2, fireRate: 3, light: 2 }, unlockedWing: true };
    const maxedSave = { upgrades: Object.fromEntries(PERMANENT_UPGRADES.map((u) => [u.key, u.maxLevel])), unlockedWing: true };

    for (const [label, save] of [["null", null], ["zeroed", zeroedSave], ["partial", partialSave], ["maxed", maxedSave]]) {
        const run = createBaseRunStats(save);
        for (const [k, v] of Object.entries(run)) {
            if (typeof v === "number") {
                assert.ok(Number.isFinite(v), `createBaseRunStats(${label}).${k} is not finite: ${v}`);
            }
        }
        assert.ok(run.hp > 0 && run.maxHp >= run.hp);
        assert.ok(run.damageMult >= 1 && run.fireRateMult > 0 && run.offCdMult > 0);
    }
});

test(".gitignore excludes all spoiler and local save files", () => {
    const gitignore = fs.readFileSync(path.resolve(".gitignore"), "utf8");
    const requiredEntries = [
        "LORE.md",
        "DIALOGOS.md",
        "PENDIENTES.md",
        "GUIA_MEJORAS_Y_BUILDS.md",
        "ZONA3_CONTEXTO_Y_DIALOGOS.md",
        ".local-save.json",
        ".local-save.json.tmp"
    ];
    for (const entry of requiredEntries) {
        assert.ok(gitignore.includes(entry), `.gitignore missing ${entry}`);
    }
});

test("loadSave handles corrupt or missing save structures gracefully without NaN or throwing", () => {
    const store = installMemoryStorage();

    // 1. Corrupt JSON payload falls back cleanly
    store.set("aphyn_lies_save_v1", "{not-valid-json");
    const fromBadJson = loadSave();
    assert.deepEqual(fromBadJson.unlockedWeapons, ["pulse"]);
    assert.equal(fromBadJson.garden.length, 6);

    // 2. Corrupt/missing sub-objects and non-numeric fields sanitize cleanly
    store.set("aphyn_lies_save_v1", JSON.stringify({
        skillProgV2: true,
        stats: { totalKills: "NaN", synergiesForged: null, rareHarvests: "oops" },
        unlockedWeapons: "corrupt",
        skillParts: { shield: "bad", flare: null },
        seedBag: { luna: "bad", aurora: null, eclipse: -5 },
        garden: [null, { stage: "bad" }],
        upgrades: { damage: "bad", maxHp: null, light: 99 }
    }));

    const sanitized = loadSave();
    assert.ok(Array.isArray(sanitized.unlockedWeapons) && sanitized.unlockedWeapons.length >= 1);
    assert.equal(sanitized.garden.length, 6);

    for (const k of ["totalKills", "lampsBroken", "synergiesForged", "rareHarvests"]) {
        assert.ok(Number.isFinite(sanitized.stats[k]), `stats.${k} must be finite, got ${sanitized.stats[k]}`);
    }
    for (const k of Object.keys(DEFAULT_SAVE.skillParts)) {
        assert.ok(Number.isFinite(sanitized.skillParts[k]), `skillParts.${k} must be finite, got ${sanitized.skillParts[k]}`);
    }
    for (const k of ["luna", "aurora", "eclipse"]) {
        assert.ok(Number.isFinite(sanitized.seedBag[k]) && sanitized.seedBag[k] >= 0, `seedBag.${k} must be finite >= 0, got ${sanitized.seedBag[k]}`);
    }
    for (const k of Object.keys(DEFAULT_SAVE.upgrades)) {
        assert.ok(Number.isFinite(sanitized.upgrades[k]), `upgrades.${k} must be finite, got ${sanitized.upgrades[k]}`);
    }
    for (const plot of sanitized.garden) {
        assert.ok(plot && typeof plot === "object");
        assert.ok(Number.isFinite(plot.stage));
    }
});

test("loadSave and persistSave preserve lastSafeZone.door plain objects and activeRun while sanitizing invalid doors", () => {
    const store = installMemoryStorage();

    // 1. dungeon_level checkpoint round-trip
    const dungeonCheckpoint = {
        ...structuredClone(DEFAULT_SAVE),
        skillProgV2: true,
        activeRun: { zone: 2, level: 3, run: { hp: 70, maxHp: 80, gold: 45 } },
        lastSafeZone: { type: "dungeon_level", door: { zone: 2, level: 3, isBoss: false }, claimed: true }
    };
    persistSave(dungeonCheckpoint);
    const loadedDungeon = loadSave();
    assert.equal(loadedDungeon.lastSafeZone.type, "dungeon_level");
    assert.deepEqual(loadedDungeon.lastSafeZone.door, { zone: 2, level: 3, isBoss: false });
    assert.equal(loadedDungeon.lastSafeZone.claimed, true);
    assert.deepEqual(loadedDungeon.activeRun, dungeonCheckpoint.activeRun);

    // 2. pasillo checkpoint round-trip
    const pasilloCheckpoint = {
        ...structuredClone(DEFAULT_SAVE),
        skillProgV2: true,
        activeRun: { zone: 1, level: 2, run: { hp: 50, maxHp: 60 } },
        lastSafeZone: { type: "pasillo", door: { zone: 1, level: 2, reward: "heal" }, claimed: false }
    };
    persistSave(pasilloCheckpoint);
    const loadedPasillo = loadSave();
    assert.equal(loadedPasillo.lastSafeZone.type, "pasillo");
    assert.deepEqual(loadedPasillo.lastSafeZone.door, { zone: 1, level: 2, reward: "heal" });
    assert.deepEqual(loadedPasillo.activeRun, pasilloCheckpoint.activeRun);

    // 3. Invalid non-object door values sanitize safely to null
    for (const badDoor of ["bad", 123, ["x"]]) {
        store.set("aphyn_lies_save_v1", JSON.stringify({
            skillProgV2: true,
            lastSafeZone: { type: "dungeon_level", door: badDoor, claimed: false }
        }));
        const loadedBad = loadSave();
        assert.equal(loadedBad.lastSafeZone.door, null, `Expected bad door ${JSON.stringify(badDoor)} to sanitize to null`);
    }
});

test("DESCENT_PACTS integrity, computePactProfile finite positive multipliers, and loadSave activePacts sanitization", () => {
    const seenIds = new Set();
    for (const pact of DESCENT_PACTS) {
        assert.ok(typeof pact.id === "string" && pact.id.length > 0);
        assert.equal(seenIds.has(pact.id), false, `Duplicate pact id: ${pact.id}`);
        seenIds.add(pact.id);
        assert.ok(Number.isFinite(pact.heat) && pact.heat > 0, `Pact ${pact.id} must have heat > 0`);
    }

    const prof = computePactProfile({ theaterCleared: true, activePacts: DESCENT_PACTS.map((p) => p.id) });
    for (const key of ["rewardMult", "hpMult", "bossHpMult", "enemyHaste", "lightHaloMult", "shopMult"]) {
        assert.ok(Number.isFinite(prof[key]) && prof[key] > 0, `computePactProfile.${key} must be finite > 0, got ${prof[key]}`);
    }
    assert.ok(Number.isFinite(prof.heat) && prof.heat > 0);
    assert.ok(Number.isFinite(prof.darkBonus) && prof.darkBonus >= 0);
    assert.ok(Number.isFinite(prof.extraFoe) && prof.extraFoe >= 0);

    const store = installMemoryStorage();
    store.set("aphyn_lies_save_v1", JSON.stringify({
        skillProgV2: true,
        activePacts: [123, "bad_pact", "pact_armor", "pact_armor"]
    }));
    const sanitized = loadSave();
    assert.deepEqual(sanitized.activePacts, ["pact_armor"]);
});

test("ACHIEVEMENTS_REGISTRY has unique non-empty IDs and js/data/achievements.js is DOM-free", () => {
    assert.ok(ACHIEVEMENTS_REGISTRY.length >= 14);
    const seenIds = new Set();
    for (const feat of ACHIEVEMENTS_REGISTRY) {
        assert.ok(typeof feat.id === "string" && feat.id.trim().length > 0, `Invalid feat id: ${feat.id}`);
        assert.equal(seenIds.has(feat.id), false, `Duplicate achievement id: ${feat.id}`);
        seenIds.add(feat.id);
    }

    const src = fs.readFileSync(path.resolve("js/data/achievements.js"), "utf8");
    assert.equal(/\b(document|window)\./.test(src), false, "js/data/achievements.js must remain DOM-free");
});

test("DEFAULT_SAVE defines Batch 3 fields and loadSave sanitizes achievements, theaterCleared, and deuxCleared", () => {
    assert.equal(DEFAULT_SAVE.theaterCleared, false);
    assert.equal(DEFAULT_SAVE.deuxCleared, false);
    assert.deepEqual(DEFAULT_SAVE.achievements, {});

    const store = installMemoryStorage();
    store.set("aphyn_lies_save_v1", JSON.stringify({
        skillProgV2: true,
        theaterCleared: 1,
        deuxCleared: "yes",
        achievements: {
            feat_first_descent: true,
            feat_clear: 1735000000000,
            feat_unknown: 1735000000000,
            feat_zone2: false,
            feat_zone3: 0,
            feat_deux: -10,
            feat_synergy: "invalid",
            feat_evolution: null,
            feat_arsenal: ["bad"]
        }
    }));

    const sanitized = loadSave();
    assert.strictEqual(sanitized.theaterCleared, true);
    assert.strictEqual(sanitized.deuxCleared, true);
    assert.deepEqual(sanitized.achievements, {
        feat_first_descent: true,
        feat_clear: 1735000000000
    });

    store.set("aphyn_lies_save_v1", JSON.stringify({
        skillProgV2: true,
        theaterCleared: 0,
        deuxCleared: null,
        achievements: "corrupt"
    }));
    const sanitizedFalse = loadSave();
    assert.strictEqual(sanitizedFalse.theaterCleared, false);
    assert.strictEqual(sanitizedFalse.deuxCleared, false);
    assert.deepEqual(sanitizedFalse.achievements, {});
});

test("buildPasilloShopStock returns 3 items all having sold === false for shopMult 1 and 1.25", () => {
    for (const mult of [1, 1.25]) {
        const stock = buildPasilloShopStock(mult);
        assert.equal(stock.length, 3, `Expected 3 shop items for shopMult=${mult}`);
        for (const item of stock) {
            assert.strictEqual(item.sold, false, `Expected sold === false on ${item.id}`);
            assert.ok(typeof item.id === "string" && item.id.length > 0);
            assert.ok(Number.isFinite(item.cost) && item.cost > 0);
            assert.equal(typeof item.apply, "function");
        }
        const giftItem = stock[2];
        assert.equal(giftItem.isGift, true);
        const giftObj = GIFT_CATALOG[giftItem.giftId];
        const expectedBase = giftObj?.tier === "memory" ? 92 : (giftObj?.costGold || 28);
        assert.equal(giftItem.cost, Math.round(expectedBase * mult));
        if (giftObj?.tier === "memory") assert.equal(giftItem.flowerCost, 4);
    }
});
