import test from "node:test";
import assert from "node:assert/strict";
import { FAMILY_BOONS, SYNERGY_BOONS, BOON_ROLES, applyBoonChoice, getBuildCodexModel } from "../js/data/builds.js";
import {
    PROC_CHIPS, addChipToRun, getChipCount, computeHyperbolicDR, computeHyperbolicCdMult, rollProcChipChoices
} from "../js/data/proc-items.js";
import { COMMON_GIFT_CATALOG } from "../js/data/common-gifts.js";
import { resolvePixelSpriteId } from "../js/data/pixel-sprites.js";
import { syncRunProcHooks, notifyDashProc, checkEnemyWallSlam, tickRunProcTimers } from "../js/gameplay/combat/run-procs.js";
import { applyStatusStacks, getStatusDamageTakenMult, ensureEnemyStatuses } from "../js/gameplay/combat/status-runtime.js";
import { damageEnemy, damagePlayer } from "../js/gameplay/combat/damage-and-loot.js";
import { createBaseRunStats } from "../js/data/catalog.js";
import { DEFAULT_SAVE } from "../js/core/save.js";

function makeGame(extraRun = {}) {
    const save = structuredClone(DEFAULT_SAVE);
    const run = { ...createBaseRunStats(save, { hpPerHeart: 20 }), maxHp: 100, hp: 60, ...extraRun };
    const foe = { id: 1, kind: "chess_pawn", x: 100, y: 0, hp: 200, maxHp: 200, radius: 16, kbX: 0, kbY: 0 };
    const foe2 = { id: 2, kind: "chess_pawn", x: 150, y: 0, hp: 200, maxHp: 200, radius: 16, kbX: 0, kbY: 0 };
    const g = {
        mode: "COMBAT",
        save,
        run,
        roomState: { floor: 2, room: 1 },
        ship: { x: 0, y: 0, angle: 0, iFrames: 0, shieldTimer: 0, offCd: 5, scaleX: 1, scaleY: 1 },
        enemies: [foe, foe2],
        bullets: [],
        getEquippedSkill: () => "railgun",
        events: { emit: (_n, p) => p },
        audio: { playSfx: () => {} },
        syncHUD: () => {},
        triggerDeath: () => {},
        r2d: {
            spawnFloatText: () => {}, spawnDirectionalBurst: () => {},
            addShake: () => {}, addChroma: () => {}, addFlash: () => {},
            spawnParticles: () => {}, spawnRing: () => {}
        }
    };
    g.damageEnemy = (e, amt, crit, dx, dy, opts) => damageEnemy(g, e, amt, crit, dx, dy, opts);
    return { g, foe, foe2 };
}

test("Nivel 3: 8 families x 4 roles = 32 boons, 28 Duos, 8 Chips, 16 common gifts intact, 100% sprites mapped", () => {
    assert.equal(FAMILY_BOONS.length, 32);
    assert.equal(SYNERGY_BOONS.length, 28);
    assert.equal(PROC_CHIPS.length, 8);
    assert.equal(Object.keys(COMMON_GIFT_CATALOG).length, 16);

    const famCounts = {};
    for (const fb of FAMILY_BOONS) {
        famCounts[fb.family] = famCounts[fb.family] || new Set();
        famCounts[fb.family].add(fb.role);
        assert.ok(BOON_ROLES.includes(fb.role), `${fb.id} invalid role`);
        assert.ok(resolvePixelSpriteId(`boon_${fb.id}`), `missing sprite boon_${fb.id}`);
    }
    for (const fid of ["volt", "cryo", "ruptura", "tiempo", "oxido", "enlace", "estampido", "bruma"]) {
        assert.equal(famCounts[fid].size, 4, `${fid} must cover all 4 roles`);
    }

    for (const syn of SYNERGY_BOONS) {
        assert.ok(resolvePixelSpriteId(`boon_${syn.id}`), `missing sprite boon_${syn.id}`);
    }
    for (const chip of PROC_CHIPS) {
        assert.ok(resolvePixelSpriteId(chip.spriteId), `missing sprite ${chip.spriteId}`);
    }

    const codex = getBuildCodexModel({ runChips: { chip_siphon: 2 }, boonRoles: ["oxido_atk"] });
    assert.equal(codex.chips.find((c) => c.id === "chip_siphon").stacks, 2);
    assert.equal(codex.families.find((f) => f.id === "oxido").boons[0].owned, true);
});

test("Nivel 3: all 8 Chips stack cleanly with hyperbolic DR/CD and fire without infinite loops", () => {
    const { g, foe } = makeGame();

    // Hyperbolic scaling never reaches 100% DR or 0% CD
    assert.ok(computeHyperbolicDR(1) > 0.10 && computeHyperbolicDR(100) < 1.0);
    assert.ok(computeHyperbolicCdMult(1) < 1.0 && computeHyperbolicCdMult(100) > 0.0);

    addChipToRun(g.run, "chip_red_lens", 2);
    assert.ok(Math.abs(g.run.critChance - 0.20) < 1e-6);
    assert.ok(Math.abs(g.run.critDmgBonus - 0.30) < 1e-6);

    addChipToRun(g.run, "chip_short_clock", 2);
    assert.ok(Math.abs(g.run.offCdMult - computeHyperbolicCdMult(2)) < 1e-6);
    const prevCd = g.ship.offCd;
    notifyDashProc(g);
    assert.ok(g.ship.offCd < prevCd, "Reloj Corto should shave cooldown on dash");

    // Hyperbolic DR from Resorte Sordo reduces damage taken
    const baseDmgGame = makeGame();
    baseDmgGame.g.run.hp = 100;
    damagePlayer(baseDmgGame.g, "Test", 40);
    const dmgNoSpring = 100 - baseDmgGame.g.run.hp;

    g.run.hp = 100;
    addChipToRun(g.run, "chip_spring", 3);
    damagePlayer(g, "Test", 40);
    const dmgWithSpring = 100 - g.run.hp;
    assert.ok(dmgWithSpring < dmgNoSpring, `Spring DR expected ${dmgWithSpring} < ${dmgNoSpring}`);

    // Micro-misil spawns homing missile bullet on hit when rng < threshold
    addChipToRun(g.run, "chip_micro_missile", 1);
    syncRunProcHooks(g, { rng: () => 0.01 });
    damageEnemy(g, foe, 20, false, 1, 0, { procCoeff: 1.0 });
    assert.ok(g.bullets.some((b) => b.isMicroMissile), "Micro-misil should spawn homing projectile");

    // Sifon & Estallido Final fire onKill without infinite loops
    const { g: killGame, foe: kFoe, foe2: kFoe2 } = makeGame({ hp: 40, maxHp: 100 });
    addChipToRun(killGame.run, "chip_siphon", 2);
    addChipToRun(killGame.run, "chip_final_burst", 1);
    syncRunProcHooks(killGame, { rng: () => 0.5 });
    kFoe.hp = 5;
    damageEnemy(killGame, kFoe, 20, false, 1, 0, { procCoeff: 1.0 });
    assert.equal(killGame.run.hp, 43, "Sifon x2 heals 1+2 = 3 HP on kill");
    assert.ok(kFoe2.hp < 200, "Estallido Final should damage nearby foe");

    const chipPicks = rollProcChipChoices(g.run, 2, () => 0.4);
    assert.equal(chipPicks.length, 2);
    applyBoonChoice(g.run, g.save, chipPicks[0]);
    assert.ok(getChipCount(g.run, chipPicks[0].id) >= 1);
});

test("Nivel 3: Duo synergies (Corrosión Seca, Chispa Ácida, Cero Reloj, Cortocircuito, Esquirla Ocre, Segunda Caída)", () => {
    const { g, foe, foe2 } = makeGame({
        boonRoles: ["volt_rate", "cryo_atk", "rupt_atk", "time_crit", "oxido_atk"],
        synergies: ["syn_storm", "syn_breaker", "syn_acid_spark", "syn_dry_rust", "syn_overclock", "syn_ochre_shard", "syn_second_fall"]
    });
    const st = ensureEnemyStatuses(foe);
    st.escarcha = 1;
    st.oxido = 5;
    // Corrosión Seca doubles Óxido shred under Escarcha (5 * 0.02 * 2 = +0.20)
    assert.ok(Math.abs(getStatusDamageTakenMult(foe, { dryRust: true }) - 1.20) < 1e-6);

    // Chispa Ácida spreads Óxido during Tensión discharge
    foe2.x = 240; // >170px, <=250px -> verifies Conducto Frío (+80px)!
    ensureEnemyStatuses(foe2);
    applyStatusStacks(g, foe, "tension", 3, {
        jumpRangeBonus: 80, noFirstJumpLoss: true, acidSpark: true,
        onDamage: (t, d, o) => damageEnemy(g, t, d, false, 0, -1, o)
    });
    assert.ok(foe2.statuses.oxido >= 1, "Conducto Frío + Chispa Ácida should reach 240px and apply Óxido");

    // Cero Reloj detonates Eco instantly over Escarcha (+30%)
    const hpBeforeEcho = foe.hp;
    const ecoRes = applyStatusStacks(g, foe, "eco", 1, {
        refDmg: 100, zeroClock: true,
        onDamage: (t, d, o) => damageEnemy(g, t, d, false, 0, -1, o)
    });
    assert.equal(ecoRes.instant, true);
    assert.ok(foe.hp < hpBeforeEcho);

    // Cortocircuito + Esquirla Ocre fire on wall slam
    st.fisura = 2;
    st.oxido = 4;
    foe.kbX = 240;
    const hpFoe2Before = foe2.hp;
    const slam = checkEnemyWallSlam(g, foe, foe.x, foe.y, (t, d, o) => damageEnemy(g, t, d, false, 0, -1, o));
    assert.ok(slam > 0);
    assert.equal(foe.statuses.oxido, 0, "Esquirla Ocre should consume Óxido stacks");
    assert.ok(foe2.hp < hpFoe2Before && foe2.stunTimer >= 0.4, "Cortocircuito should arc & stun nearby enemy");

    // Segunda Caída schedules delayed shockwave on kill with Fisura
    g.run.secondFallEchoes = [];
    foe2.statuses.fisura = 1;
    foe2.hp = 1;
    syncRunProcHooks(g);
    damageEnemy(g, foe2, 20, false, 1, 0, { procCoeff: 1.0 });
    assert.equal(g.run.secondFallEchoes.length, 1);
    tickRunProcTimers(g, 1.05);
    assert.equal(g.run.secondFallEchoes.length, 0);
});
