import test from "node:test";
import assert from "node:assert/strict";

import {
    GH_PALETTE,
    PLANTER_SPRITES,
    CROP_SPRITES,
    WATERING_CAN_SPRITE,
    TREE_STAGE_SPRITES,
    GREENHOUSE_PLANTER_COORDS,
    GREENHOUSE_TREE_POS
} from "../js/data/greenhouse-sprites.js";
import {
    SEED_VARIETIES,
    GREENHOUSE_TREE_STAGES,
    getTreeStageInfo,
    addTreeXp,
    getPlotHarvestRewards
} from "../js/data/flowers.js";
import { loadSave, persistSave, DEFAULT_SAVE } from "../js/core/save.js";
import {
    offerToFlowerTree,
    claimTreeDew,
    irrigateAllPlots
} from "../js/gameplay/hub/greenhouse-pasillo.js";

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

function assertValidMatrix(name, matrix, expW, expH) {
    assert.equal(matrix.length, expH, `${name} height should be ${expH}`);
    matrix.forEach((row, y) => {
        assert.equal(row.length, expW, `${name} row ${y} width should be ${expW}, got ${row.length}`);
        for (let x = 0; x < row.length; x++) {
            assert.equal(
                Object.prototype.hasOwnProperty.call(GH_PALETTE, row[x]),
                true,
                `${name} (${x},${y}) uses unknown palette char "${row[x]}"`
            );
        }
    });
}

test("All greenhouse pixel-art sprites have exact dimensions and valid palette characters", () => {
    assertValidMatrix("planter.dry", PLANTER_SPRITES.dry, 32, 26);
    assertValidMatrix("planter.wet", PLANTER_SPRITES.wet, 32, 26);
    assertValidMatrix("watering_can", WATERING_CAN_SPRITE, 16, 14);
    for (const v of ["luna", "aurora", "eclipse"]) {
        for (const s of [1, 2, 3]) {
            assertValidMatrix(`crop.${v}.${s}`, CROP_SPRITES[v][s], 20, 24);
        }
    }
    for (let lv = 0; lv <= 4; lv++) {
        assertValidMatrix(`tree.lv${lv}`, TREE_STAGE_SPRITES[lv], 48, 56);
    }
    assert.equal(GREENHOUSE_PLANTER_COORDS.length, 6);
    assert.equal(typeof GREENHOUSE_TREE_POS.x, "number");
    assert.equal(typeof GREENHOUSE_TREE_POS.y, "number");
});

test("Seed varieties grant distinct dry vs watered rewards and blessings", () => {
    const lunaDry = getPlotHarvestRewards({ seedType: "luna", wasWatered: false }, () => 0.99);
    const lunaWet = getPlotHarvestRewards({ seedType: "luna", wasWatered: true }, () => 0.99);
    assert.equal(lunaDry.flores, 1);
    assert.equal(lunaDry.petals, 1);
    assert.equal(lunaDry.treeXp, 1);
    assert.equal(lunaWet.flores, 2);
    assert.equal(lunaWet.treeXp, 2);
    assert.equal(lunaWet.blessingId, null);

    const aurWet = getPlotHarvestRewards({ seedType: "aurora", wasWatered: true }, () => 0.1);
    assert.equal(aurWet.flores, 4);
    assert.equal(aurWet.treeXp, 3);
    assert.equal(aurWet.regrowSeedId, "luna");
    assert.equal(aurWet.blessingId, "aurora");
    assert.equal(aurWet.isRare, true);

    const eclWet = getPlotHarvestRewards({ seedType: "eclipse", wasWatered: true }, () => 0.99);
    assert.equal(eclWet.flores, 5);
    assert.equal(eclWet.petals, 2);
    assert.equal(eclWet.tokens, 1);
    assert.equal(eclWet.treeXp, 5);
    assert.equal(eclWet.blessingId, "eclipse");
    assert.equal(eclWet.isRare, true);
    assert.equal(Object.keys(SEED_VARIETIES).length, 3);
});

test("Flower Tree evolves across 5 stages, unlocks irrigation/dew, and persists safely", () => {
    installMemoryStorage();
    assert.equal(GREENHOUSE_TREE_STAGES.length, 5);
    assert.deepEqual(DEFAULT_SAVE.greenhouseTree, { xp: 0, lastClaimAttempt: -1 });
    assert.equal(DEFAULT_SAVE.greenhouseBlessing, null);

    const save = loadSave();
    save.flores = 10;
    save.garden[0] = { stage: 1, seedType: "luna", watered: false, wasWatered: false };
    save.garden[1] = { stage: 2, seedType: "aurora", watered: false, wasWatered: false };
    const sfx = [];
    const g = {
        save,
        wateringFx: [],
        irrigationPulse: 0,
        audio: { playSfx: (k) => sfx.push(k) },
        r2d: { spawnRing() {}, spawnParticles() {}, addFlash() {} },
        ui: { toast() {} },
        syncHUD() {},
        getEquippedSkill: () => "dash"
    };

    // Locked irrigation before Lv.2
    assert.equal(irrigateAllPlots(g), 0);

    // Offering raises Tree XP cleanly
    assert.equal(offerToFlowerTree(g), true); // 2 XP (Lv.0)
    assert.equal(getTreeStageInfo(save.greenhouseTree.xp).level, 0);
    assert.equal(offerToFlowerTree(g), true); // 4 XP (Lv.1)
    assert.equal(getTreeStageInfo(save.greenhouseTree.xp).level, 1);

    const lvl2 = addTreeXp(save, 5); // 9 XP -> Lv.2
    assert.equal(lvl2.leveledUp, true);
    assert.equal(lvl2.newLevel, 2);
    assert.equal(irrigateAllPlots(g), 2);
    assert.equal(save.garden[0].watered, true);
    assert.equal(save.garden[1].watered, true);
    assert.equal(g.wateringFx.length, 2);
    assert.equal(sfx.includes("tree_irrigate"), true);

    // Claim daily dew only at Lv.3+ once per attempt
    assert.equal(claimTreeDew(g), false);
    addTreeXp(save, 8); // 17 XP -> Lv.3
    const beforePetals = save.petals;
    assert.equal(claimTreeDew(g), true);
    assert.equal(save.petals, beforePetals + 1);
    assert.equal(claimTreeDew(g), false);

    // Lv.4 includes bonus seed on next attempt
    save.attempts += 1;
    addTreeXp(save, 15); // 32 XP -> Lv.4
    const beforeSeeds = save.seeds;
    assert.equal(claimTreeDew(g), true);
    assert.equal(save.seeds, beforeSeeds + 1);

    // Save sanitization round-trip
    save.greenhouseBlessing = "eclipse";
    persistSave(save);
    const reloaded = loadSave();
    assert.equal(reloaded.greenhouseTree.xp, 32);
    assert.equal(reloaded.greenhouseBlessing, "eclipse");
});
