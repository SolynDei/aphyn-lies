import test from "node:test";
import assert from "node:assert/strict";

import { EventBus } from "../js/core/event-bus.js";
import {
    DEFAULT_SAVE, addInstability, getDivergenceTier,
    loadSave, persistSave, resetSaveData, hasExistingSave
} from "../js/core/save.js";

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

test("EventBus subscribes, emits, isolates listener errors and unsubscribes", () => {
    const bus = new EventBus();
    const seen = [];
    const origErr = console.error;
    console.error = () => {};
    try {
        const off = bus.on("ping", (p) => seen.push(p.n));
        bus.on("ping", () => { throw new Error("boom"); });
        bus.on("ping", (p) => seen.push(p.n * 10));

        bus.emit("ping", { n: 2 });
        assert.deepEqual(seen, [2, 20]);

        off();
        bus.emit("ping", { n: 3 });
        assert.deepEqual(seen, [2, 20, 30]);
    } finally {
        console.error = origErr;
    }
});

test("addInstability clamps between 0 and 100 and returns actual delta", () => {
    const save = { instability: 95 };
    assert.equal(addInstability(save, 12), 5);
    assert.equal(save.instability, 100);
    assert.equal(addInstability(save, -200), -100);
    assert.equal(save.instability, 0);
});

test("getDivergenceTier maps instability ranges cleanly", () => {
    assert.equal(getDivergenceTier({ instability: 0 }), "low");
    assert.equal(getDivergenceTier({ instability: 21 }), "low");
    assert.equal(getDivergenceTier({ instability: 22 }), "mid");
    assert.equal(getDivergenceTier({ instability: 54 }), "mid");
    assert.equal(getDivergenceTier({ instability: 55 }), "high");
});

test("loadSave migrates legacy saves safely and preserves settings on reset", () => {
    const store = installMemoryStorage();
    const fresh = loadSave();
    assert.deepEqual(fresh.unlockedSkills, []);
    assert.equal(fresh.equippedSkill, null);
    assert.equal(fresh.settings.doubleTapDpadDash, false);
    assert.equal(fresh.garden.length, 6);
    assert.equal(hasExistingSave(fresh), false);

    // Simulate legacy save before skillProgV2 & upgradeSpentTotal
    store.set("aphyn_lies_save_v1", JSON.stringify({
        attempts: 3,
        flores: 12,
        unlockedSkills: ["railgun"],
        equippedSkill: "railgun",
        upgrades: { maxHp: 2, startGold: 1 },
        settings: { volume: 0.25, crtEnabled: false }
    }));

    const migrated = loadSave();
    assert.equal(migrated.skillProgV2, true);
    assert.deepEqual(migrated.unlockedSkills, []);
    assert.equal(migrated.equippedSkill, null);
    assert.equal(migrated.upgradeSpentTotal, (5 + 8) + 4);
    assert.equal(migrated.settings.volume, 0.25);
    assert.equal(hasExistingSave(migrated), true);

    migrated.unlockedSkills = ["dash", "railgun"];
    migrated.equippedSkill = "dash";
    persistSave(migrated);
    const reloaded = loadSave();
    assert.deepEqual(reloaded.unlockedSkills, ["railgun"]);
    assert.equal(reloaded.equippedSkill, "railgun");

    const reset = resetSaveData(reloaded.settings);
    assert.equal(reset.attempts, DEFAULT_SAVE.attempts);
    assert.equal(reset.settings.volume, 0.25);
    assert.equal(reset.settings.crtEnabled, false);
});
