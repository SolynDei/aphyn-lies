import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import {
    DIFFICULTY_IDS,
    DIFFICULTIES_REGISTRY,
    sanitizeDifficulty,
    getDifficultySpec
} from "../js/data/difficulty.js";
import { createBaseRunStats } from "../js/data/catalog.js";
import {
    SAVE_SLOT_COUNT,
    getSlotStorageKey,
    getActiveSlot,
    setActiveSlot,
    loadSave,
    persistSave,
    resetSaveData,
    deleteSaveSlot,
    duplicateSaveSlot,
    exportSaveSlotJson,
    importSaveSlotJson,
    listSaveSlots,
    hasExistingSave,
    hasCompletedPrologueGlobally
} from "../js/core/save.js";
import { renderDifficultySvg } from "../js/ui/difficulty-icons.js";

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

test("js/data/difficulty.js is DOM-free and defines balanced easy/normal/hard specs", () => {
    const src = fs.readFileSync(path.resolve("js/data/difficulty.js"), "utf8");
    assert.equal(/\b(document|window)\./.test(src), false);
    assert.deepEqual(DIFFICULTY_IDS, ["easy", "normal", "hard"]);

    const easy = DIFFICULTIES_REGISTRY.easy;
    const normal = DIFFICULTIES_REGISTRY.normal;
    const hard = DIFFICULTIES_REGISTRY.hard;

    assert.equal(normal.hpMult, 1);
    assert.equal(normal.bossHpMult, 1);
    assert.equal(normal.playerDmgTakenMult, 1);
    assert.equal(normal.enemyHaste, 1);

    assert.ok(easy.hpMult < normal.hpMult && hard.hpMult > normal.hpMult);
    assert.ok(easy.bossHpMult < normal.bossHpMult && hard.bossHpMult > normal.bossHpMult);
    assert.ok(easy.playerDmgTakenMult < normal.playerDmgTakenMult && hard.playerDmgTakenMult > normal.playerDmgTakenMult);
    assert.ok(easy.lightHaloMult > normal.lightHaloMult && hard.lightHaloMult < normal.lightHaloMult);
    assert.ok(hard.rewardMult > normal.rewardMult);

    assert.equal(sanitizeDifficulty("bogus"), "normal");
    assert.equal(sanitizeDifficulty("hard"), "hard");
    assert.equal(getDifficultySpec("easy").label, "FÁCIL");
});

test("createBaseRunStats composes difficulty cleanly with Descent Pacts", () => {
    const easyRun = createBaseRunStats({ difficulty: "easy", upgrades: { light: 0 }, activePacts: [] });
    const normRun = createBaseRunStats({ difficulty: "normal", upgrades: { light: 0 }, activePacts: [] });
    const hardRun = createBaseRunStats({ difficulty: "hard", upgrades: { light: 0 }, activePacts: [] });
    const hardPactRun = createBaseRunStats({
        difficulty: "hard",
        theaterCleared: true,
        upgrades: { light: 0 },
        activePacts: ["pact_armor", "pact_elite"]
    });

    assert.equal(easyRun.difficulty, "easy");
    assert.ok(easyRun.pactHpMult < normRun.pactHpMult);
    assert.ok(hardRun.pactHpMult > normRun.pactHpMult);
    assert.ok(easyRun.lightHaloR > normRun.lightHaloR);
    assert.ok(hardRun.lightHaloR < normRun.lightHaloR);
    assert.ok(hardRun.playerDmgTakenMult > normRun.playerDmgTakenMult);
    assert.equal(hardRun.pactExtraFoe, 1);

    // Pacts stack cleanly on top of Hard difficulty
    assert.ok(Math.abs(hardPactRun.pactHpMult - 1.30 * 1.25) < 1e-6);
    assert.ok(Math.abs(hardPactRun.pactBossHpMult - 1.25 * 1.15) < 1e-6);
    assert.equal(hardPactRun.pactExtraFoe, 2);
});

test("Multi-slot save system isolates slots, preserves legacy Slot 0 key, and supports duplicate/export/import/delete", () => {
    installMemoryStorage();
    assert.equal(SAVE_SLOT_COUNT, 4);
    assert.equal(getSlotStorageKey(0), "aphyn_lies_save_v1");
    assert.equal(getSlotStorageKey(1), "aphyn_lies_save_slot_1");
    assert.equal(getSlotStorageKey(3), "aphyn_lies_save_slot_3");

    // Slot 0 setup
    setActiveSlot(0);
    assert.equal(getActiveSlot(), 0);
    const s0 = resetSaveData({ volume: 0.35, crtEnabled: false }, 0, "hard");
    s0.attempts = 7;
    s0.flores = 18;
    s0.metIntro = true;
    persistSave(s0, 0);

    // Slot 1 setup with different difficulty & isolated progress
    const s1 = resetSaveData(s0.settings, 1, "easy");
    s1.attempts = 2;
    s1.flores = 4;
    s1.squadPrologueDone = true;
    persistSave(s1, 1);

    assert.equal(loadSave(0).difficulty, "hard");
    assert.equal(loadSave(0).attempts, 7);
    assert.equal(loadSave(1).difficulty, "easy");
    assert.equal(loadSave(1).attempts, 2);
    assert.equal(hasExistingSave(loadSave(2)), false);

    // Duplicate Slot 0 -> Slot 2
    const copied = duplicateSaveSlot(0, 2);
    assert.ok(copied);
    assert.equal(loadSave(2).attempts, 7);
    assert.equal(loadSave(2).difficulty, "hard");

    // Export / Import into Slot 3 (LAB) + global prologue mark sync
    assert.equal(hasCompletedPrologueGlobally(), false);
    const exported = exportSaveSlotJson(2);
    const res = importSaveSlotJson(3, exported);
    assert.equal(res.ok, true);
    assert.equal(loadSave(3).flores, 18);
    assert.equal(hasCompletedPrologueGlobally(), true);
    assert.equal(importSaveSlotJson(3, "{broken").ok, false);

    // Summary listing
    const list = listSaveSlots();
    assert.equal(list.length, 4);
    assert.equal(list[0].isActive, true);
    assert.equal(list[0].difficulty, "hard");
    assert.equal(list[1].location, "ALMACÉN 00-B");
    assert.equal(list[3].isLab, true);

    // Delete Slot 2 leaves others intact
    assert.equal(deleteSaveSlot(2), true);
    assert.equal(listSaveSlots()[2].occupied, false);
    assert.equal(listSaveSlots()[0].occupied, true);
});

test("Animated pixel-art difficulty SVGs reuse canonical lunar flower pixels across Normal and Hard PEM glitch", () => {
    const easySvg = renderDifficultySvg("easy", { size: 120 });
    const normalSvg = renderDifficultySvg("normal", { size: 120 });
    const hardSvg = renderDifficultySvg("hard", { size: 120 });

    for (const svg of [easySvg, normalSvg, hardSvg]) {
        assert.ok(svg.includes('shape-rendering="crispEdges"'));
        assert.ok(svg.includes('viewBox="0 0 32 32"'));
        assert.ok(svg.includes("<rect "));
    }
    assert.ok(easySvg.includes("df-grass-sway-a") && easySvg.includes("df-flower-float-l") && easySvg.includes("df-flower-float-r"));
    assert.ok(hardSvg.includes("df-pem-slice-a") && hardSvg.includes("df-pem-slice-b") && hardSvg.includes("#ff2644") && hardSvg.includes("#b80d2d"));
    // Both Normal and Hard share the exact flower outline pixel row signature
    assert.ok(normalSvg.includes('x="14" y="3" width="4" height="1"'));
    assert.ok(hardSvg.includes('x="14" y="3" width="4" height="1"'));
});
