import test from "node:test";
import assert from "node:assert/strict";
import { COMBAT_PERM_TUNING } from "../js/data/catalog.js";
import {
    FLOWER_CONTAINERS, SEED_VARIETIES,
    rollFlowerContainer, rollSeedVariety,
    addSeedToSave, consumeSeedFromSave, getPlotHarvestYield
} from "../js/data/flowers.js";
import { ensureTheaterRun } from "../js/gameplay/theater-mode.js";

test("Zona 2 Theater preserves real player light/radar/nightVision optics instead of forcing Omnivisión", () => {
    const gLow = { save: { upgrades: { light: 1, radar: 2, nightVision: 0 }, attempts: 0 } };
    ensureTheaterRun(gLow, true);
    assert.equal(gLow.run.nightVision, false);
    assert.equal(gLow.run.lightRank, 1);
    assert.equal(gLow.run.radarRank, 2);
    assert.ok(gLow.run.lightDarkAlpha > 0.7, "Acts I–III should have real darkness without max optics");

    const gMax = { save: { upgrades: { light: 4, radar: 4, nightVision: 1 }, attempts: 0 } };
    ensureTheaterRun(gMax, true);
    assert.equal(gMax.run.nightVision, true);
});

test("Permanent combat upgrades are moderated so run builds stay impactful", () => {
    assert.ok(COMBAT_PERM_TUNING.damagePerLvl <= 0.08, "max damage bonus from Flowers should be moderated");
    assert.ok(COMBAT_PERM_TUNING.fireRateFactor >= 0.94, "fire rate scaling should be moderated");
    assert.ok(COMBAT_PERM_TUNING.armorPerLvl <= 2, "armor scaling should be moderated");

    const g = { save: { upgrades: { damage: 5, fireRate: 5, armor: 3 }, attempts: 0 } };
    ensureTheaterRun(g, true);
    assert.ok(g.run.damageMult <= 1.35, `expected <= 1.35, got ${g.run.damageMult}`);
    assert.equal(g.run.armorReduction, 6);
});

test("Flower containers (Simple, Ramo, Maceta, Saco) and Seed varieties scale across zones", () => {
    assert.equal(FLOWER_CONTAINERS.simple.amount, 1);
    assert.equal(FLOWER_CONTAINERS.ramo.amount, 3);
    assert.equal(FLOWER_CONTAINERS.maceta.amount, 5);
    assert.equal(FLOWER_CONTAINERS.saco.amount, 8);

    assert.equal(rollFlowerContainer(1, false, () => 0.9).id, "simple");
    assert.equal(rollFlowerContainer(3, true, () => 0.1).id, "saco");
    assert.equal(rollSeedVariety(1, false, () => 0.5).id, "luna");
    assert.equal(rollSeedVariety(2, true, () => 0.2).id, "aurora");
    assert.equal(rollSeedVariety(3, true, () => 0.1).id, "eclipse");

    const save = { seeds: 0, seedBag: { luna: 0, aurora: 0, eclipse: 0 } };
    addSeedToSave(save, "luna", 1);
    addSeedToSave(save, "eclipse", 1);
    assert.equal(save.seeds, 2);

    const planted = consumeSeedFromSave(save);
    assert.equal(planted.id, "eclipse", "Plants best available seed variety first");
    assert.equal(save.seeds, 1);

    const yieldRes = getPlotHarvestYield({ seedType: "eclipse", wasWatered: true });
    assert.equal(yieldRes.amount, SEED_VARIETIES.eclipse.wateredYield);
});
