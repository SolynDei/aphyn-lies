import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { DEFAULT_SAVE } from "../js/core/save.js";
import {
    BOND_TIERS,
    DIVERGENCE_TIERS,
    ENDING_REQUIREMENTS,
    getAffinityDisplayScore,
    getBondTier,
    getDivergenceLevel,
    evaluateEndingGates,
    buildPilotRecordsModel
} from "../js/data/pilot-records.js";
import { canUnlockTrueRoute, canUnlockEndingB } from "../js/dialogue/story/aphyn-finale.js";

test("pilot-records.js stays DOM-free and covers all 6 Bond & 6 Divergence tiers cleanly", () => {
    const src = fs.readFileSync(path.resolve("js/data/pilot-records.js"), "utf8");
    assert.equal(/\b(document|window)\./.test(src), false);
    assert.equal(BOND_TIERS.length, 6);
    assert.equal(DIVERGENCE_TIERS.length, 6);

    assert.equal(getAffinityDisplayScore({ affinity: 0 }), 0);
    assert.equal(getAffinityDisplayScore({ affinity: 14 }), 100);
    assert.equal(getBondTier({ affinity: 0 }).label, "Distante");
    assert.equal(getBondTier({ affinity: 3 }).label, "Cautelosa");
    assert.equal(getBondTier({ affinity: 6 }).label, "Cómoda");
    assert.equal(getBondTier({ affinity: 8 }).label, "Cercana");
    assert.equal(getBondTier({ affinity: 10 }).label, "Sincera");
    assert.equal(getBondTier({ affinity: 13 }).label, "Vinculada");

    assert.equal(getDivergenceLevel({ instability: 0 }).label, "Obediente");
    assert.equal(getDivergenceLevel({ instability: 20 }).label, "Curioso");
    assert.equal(getDivergenceLevel({ instability: 45 }).label, "Despierto");
    assert.equal(getDivergenceLevel({ instability: 65 }).label, "Desafiante");
    assert.equal(getDivergenceLevel({ instability: 82 }).label, "Autónomo");
    assert.equal(getDivergenceLevel({ instability: 96 }).label, "Fuera de ciclo");
});

test("ENDING_REQUIREMENTS and evaluateEndingGates power aphyn-finale.js accurately", () => {
    const fresh = structuredClone(DEFAULT_SAVE);
    assert.equal(evaluateEndingGates(fresh).normalReady, true);
    assert.equal(canUnlockTrueRoute(fresh), false);
    assert.equal(canUnlockEndingB(fresh), false);

    // Reaching clues without defeating Deux must stay locked (fixed latent || true bug!)
    const noDeux = {
        ...structuredClone(DEFAULT_SAVE),
        titleSecretFound: true,
        affinity: 6,
        instability: 60,
        stats: { ...DEFAULT_SAVE.stats, loreFound: 3, flowerSecretSeen: true }
    };
    assert.equal(canUnlockTrueRoute(noDeux), false);

    const routeA = { ...noDeux, deuxCleared: true };
    assert.equal(canUnlockTrueRoute(routeA), true);
    assert.equal(canUnlockEndingB(routeA), false);

    const routeB = {
        ...routeA,
        affinity: ENDING_REQUIREMENTS.ending_b_home.minAffinity,
        instability: ENDING_REQUIREMENTS.ending_b_home.minInstability,
        stats: {
            ...routeA.stats,
            deuxRelicSeen: true,
            giftsGiven: { lentes_lab: true, reloj_roto: true }
        }
    };
    assert.equal(canUnlockEndingB(routeB), true);

    const model = buildPilotRecordsModel(routeB);
    assert.equal(model.bond.label, "Sincera");
    assert.equal(model.divergence.label, "Autónomo");
    assert.ok(model.combatStats.length >= 8);
    assert.ok(model.archiveStats.length >= 10);
});
