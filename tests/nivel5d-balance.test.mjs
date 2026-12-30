import test from "node:test";
import assert from "node:assert/strict";

import { WEAPONS_REGISTRY } from "../js/data/catalog.js";
import { createChessBoss } from "../js/gameplay/chess-boss.js";
import { createPrincessParts } from "../js/gameplay/theater/princess.js";
import { DEUX_P1_HP, DEUX_P2_HP } from "../js/gameplay/deux-boss/constants.js";
import { SANTIER_HP_MODES } from "../js/gameplay/bestiary-room.js";
import { getRealityEnemyBaseHp } from "../js/gameplay/reality-enemies.js";
import { spawnFloorBoss } from "../js/gameplay/combat/spawning.js";
import { getBleedThreshold } from "../js/gameplay/weapons.js";

test("Nivel 5D: campaign boss HP curve scales strictly Z1 < Z2 < Z3 with calibrated Aphyn & Deux", () => {
    const z1Boss = createChessBoss(1);
    const z1Total = z1Boss.maxHp + z1Boss.phase2MaxHp;
    assert.equal(z1Boss.maxHp, 2600);
    assert.equal(z1Boss.phase2MaxHp, 3400);
    assert.equal(z1Total, 6000);

    const { core: pCore, armL: pArmL, armR: pArmR } = createPrincessParts({ save: {}, run: {} });
    const z2Total = pCore.maxHp + pArmL.maxHp + pArmR.maxHp;
    assert.equal(z2Total, 9200);

    const z3Total = DEUX_P1_HP + DEUX_P2_HP;
    assert.equal(DEUX_P1_HP, 11500);
    assert.equal(DEUX_P2_HP, 20500);
    assert.equal(z3Total, 32000);

    // SAN-TIER 67 boss mode stays synced with Deux P1
    assert.equal(SANTIER_HP_MODES.boss.hp, DEUX_P1_HP);

    // Strictly monotonic campaign boss progression
    assert.ok(z1Total < z2Total, "Z2 Princess must exceed Z1 King+Queen");
    assert.ok(z2Total < z3Total, "Z3 Deux must exceed Z2 Princess");

    // Aphyn placeholder scales to climax HP for both normal & truth routes
    const gNorm = { save: { stats: {} }, run: {}, arenaH: 400, enemies: [], ui: { toast: () => {} } };
    spawnFloorBoss(gNorm, 3);
    assert.equal(gNorm.enemies[0].maxHp, 18000);

    const gTruth = {
        save: {
            deuxCleared: true,
            titleSecretFound: true,
            affinity: 10,
            instability: 60,
            stats: { loreFound: 3, flowerSecretSeen: true }
        },
        run: {}, arenaH: 400, enemies: [], ui: { toast: () => {} }
    };
    spawnFloorBoss(gTruth, 3);
    assert.equal(gTruth.enemies[0].maxHp, 26000);

    // Bleed threshold remains properly bounded across calibrated bosses
    assert.equal(getBleedThreshold({ kind: "chess_boss", maxHp: z1Boss.maxHp }, 1), 364);
    assert.equal(getBleedThreshold({ kind: "theater_princess", maxHp: pCore.maxHp }, 2), 784);
    assert.equal(getBleedThreshold({ kind: "deux_boss", maxHp: DEUX_P1_HP }, 3), 1200);

    // Zone 3 elite base scaling exceeds Z1 miniboss baseline cleanly
    assert.equal(Math.round(getRealityEnemyBaseHp(3) * 3.4), 2040);
});

test("Nivel 5D: Interceptor MK. 02-B baseline DPS sits in balance with the rest of the arsenal", () => {
    const int = WEAPONS_REGISTRY.interceptor;
    const rawDps = int.damage / int.fireInterval;
    const aphemDps = int.aphemBurstDmg / ((100 / int.aphemPerHit) * int.fireInterval);
    const totalBaseDps = rawDps + aphemDps;
    assert.ok(totalBaseDps >= 95 && totalBaseDps <= 135, `Expected Interceptor base DPS ~116, got ${totalBaseDps.toFixed(1)}`);
});
