import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import {
    STATUS_EFFECT_IDS, STATUS_EFFECTS, WEAPON_PROC_COEFFS, SKILL_PROC_COEFFS,
    getWeaponProcCoeff, getSkillProcCoeff, getLanceProcCoeff
} from "../js/data/status-effects.js";
import {
    clampProcCoeff, computeEffectiveProcChance, rollProcTrigger, computeProcCount,
    createProcChainMask, canTriggerProc, forkProcChainMask,
    registerProcHook, clearProcHooks, emitProcEvent
} from "../js/gameplay/combat/proc-engine.js";
import {
    ensureEnemyStatuses, getStatusSpeedMult, getStatusDamageTakenMult,
    applyStatusStacks, triggerWallSlam, tickEnemyStatuses
} from "../js/gameplay/combat/status-runtime.js";
import { damageEnemy } from "../js/gameplay/combat/damage-and-loot.js";
import { DEFAULT_SAVE } from "../js/core/save.js";

function makeFoe(overrides = {}) {
    return {
        kind: "chess_pawn",
        x: 0, y: 0, radius: 16, hp: 500, maxHp: 500,
        isAlly: false, museumDisplay: false, broken: false, dying: false, invuln: false, jumpOffset: 0,
        ...overrides
    };
}

function makeGame(enemies = [], floor = 1) {
    return {
        enemies,
        roomState: { floor, room: 1 },
        run: { damageMult: 1, voltChainRank: 0 },
        ship: { offCd: 5 },
        save: structuredClone(DEFAULT_SAVE),
        getEquippedSkill: () => null,
        events: { emit: (_n, p) => p },
        audio: { playSfx: () => {} },
        r2d: {
            spawnRing: () => {}, spawnParticles: () => {}, spawnFloatText: () => {},
            spawnDirectionalBurst: () => {}, addShake: () => {}, addChroma: () => {}
        }
    };
}

test("Nivel 1: status-effects, proc-engine and status-runtime stay 100% DOM-free with valid coeffs", () => {
    for (const rel of [
        "js/data/status-effects.js",
        "js/gameplay/combat/proc-engine.js",
        "js/gameplay/combat/status-runtime.js"
    ]) {
        const src = fs.readFileSync(path.resolve(rel), "utf8");
        assert.equal(/\b(document|window)\./.test(src), false, `${rel} must be DOM-free`);
    }
    assert.deepEqual(STATUS_EFFECT_IDS, ["tension", "escarcha", "fisura", "eco", "oxido", "marca", "carga", "bruma"]);
    for (const id of STATUS_EFFECT_IDS) assert.ok(STATUS_EFFECTS[id]);
    assert.equal(getWeaponProcCoeff("saphyros", "saphyros_tip"), 3.0);
    assert.equal(getWeaponProcCoeff("shotgun"), 0.28);
    assert.equal(getSkillProcCoeff("greatsword", "greatsword_full"), 2.6);
    assert.equal(getLanceProcCoeff(0), WEAPON_PROC_COEFFS.lance_min);
    assert.equal(getLanceProcCoeff(1), WEAPON_PROC_COEFFS.lance_max);
    assert.ok(SKILL_PROC_COEFFS.railgun > 1);
});

test("Nivel 1: procCoeff scaling and multi-hop procChainMask guarantee zero infinite recursion", () => {
    assert.equal(clampProcCoeff(5), 3.0);
    assert.equal(clampProcCoeff(0.05), 0.20);
    assert.equal(clampProcCoeff(0), 0);
    assert.equal(computeEffectiveProcChance(0.35, 3.0), 1.0);
    assert.ok(Math.abs(computeEffectiveProcChance(0.50, 0.28) - 0.14) < 1e-9);
    assert.equal(rollProcTrigger(0.35, 3.0, () => 0.99), true);
    assert.equal(computeProcCount(1.0, 3.0, () => 0.5), 3);

    const m0 = createProcChainMask();
    const m1 = forkProcChainMask(m0, "arc");
    assert.equal(canTriggerProc(m0, "arc"), true);
    assert.equal(canTriggerProc(m1, "arc"), false);
    assert.equal(canTriggerProc(m1, "missile"), true);

    // Real multi-hop chain: hit -> arc -> missile -> oxide, NEVER re-triggers arc!
    const g = makeGame();
    const trace = [];
    registerProcHook(g, "onHit", {
        id: "arc",
        run(game, ctx) {
            trace.push("arc");
            emitProcEvent(game, "onHit", { ...ctx, procCoeff: 0.25 });
            return true;
        }
    });
    registerProcHook(g, "onHit", {
        id: "missile",
        run(game, ctx) {
            trace.push("missile");
            if (!ctx.chainMask.has("arc")) return false;
            return true;
        }
    });
    emitProcEvent(g, "onHit", { procCoeff: 1.0 });
    assert.equal(trace.filter((t) => t === "arc").length, 1, "arc must never re-fire inside its own chain");
    assert.ok(trace.includes("missile"), "missile must still fire from arc's chain");

    clearProcHooks(g);
    assert.equal(emitProcEvent(g, "onHit", { procCoeff: 1.0 }), 0);
});

test("Nivel 1: all 5 v1 status effects enforce thresholds, ICDs, boss caps & damage multipliers", () => {
    const f1 = makeFoe({ x: 0, y: 0 });
    const f2 = makeFoe({ x: 80, y: 0 });
    const f3 = makeFoe({ x: 140, y: 0 });
    const boss = makeFoe({ kind: "deux_boss", x: 0, y: 0, hp: 13500, maxHp: 13500, bossTitle: "DEUX" });
    const g = makeGame([f1, f2, f3, boss], 3);
    const dmgLog = [];
    const onDamage = (t, d) => { dmgLog.push({ t, d }); t.hp -= d; };

    // 1. Tensión: 3.0 stacks discharges & chains to nearby foes, then ICD blocks immediate re-trigger
    const tRes1 = applyStatusStacks(g, f1, "tension", 1.0, { procCoeff: 3.0, onDamage });
    assert.equal(tRes1.triggered, true);
    assert.equal(tRes1.jumps, 2);
    assert.equal(f1.statuses.tension, 1.0); // 3.0 - 2.0 consumed
    const tRes2 = applyStatusStacks(g, f1, "tension", 3.0, { onDamage });
    assert.equal(tRes2.triggered, false, "ICD must prevent back-to-back tension discharges");

    // 2. Escarcha: slows, freezes common foe + vuln + thaw immunity; boss resists freeze
    applyStatusStacks(g, f2, "escarcha", 1.0);
    assert.ok(Math.abs(getStatusSpeedMult(f2) - 0.82) < 1e-6);
    const frz = applyStatusStacks(g, f2, "escarcha", 2.0);
    assert.equal(frz.frozen, true);
    assert.equal(getStatusSpeedMult(f2), 0);
    assert.equal(getStatusDamageTakenMult(f2), 1.25);
    tickEnemyStatuses(g, f2, 0.7);
    assert.ok(f2.statuses.freezeImmunity > 0);
    const frzImmune = applyStatusStacks(g, f2, "escarcha", 3.0);
    assert.equal(frzImmune.frozen, false, "Post-thaw immunity prevents permanent stun-lock");

    const bossFrz = applyStatusStacks(g, boss, "escarcha", 3.0);
    assert.equal(bossFrz.frozen, false, "Campaign bosses must never freeze");
    assert.ok(getStatusSpeedMult(boss) >= 0.70);

    // 3. Fisura wall slam: flat zone caps on bosses (Z1:90, Z2:150, Z3:260) vs % on common
    assert.equal(triggerWallSlam(g, boss, { zone: 1 }), 90);
    assert.equal(triggerWallSlam(g, boss, { zone: 2 }), 150);
    assert.equal(triggerWallSlam(g, boss, { zone: 3 }), 260);
    assert.equal(triggerWallSlam(g, f3, { zone: 1 }), Math.round(22 + 500 * 0.12));

    // 4. Eco: queues delayed echo, caps at 2 pending, never echoes an echo
    const ec1 = applyStatusStacks(g, f3, "eco", 1, { refDmg: 100 });
    const ec2 = applyStatusStacks(g, f3, "eco", 1, { refDmg: 100 });
    const ec3 = applyStatusStacks(g, f3, "eco", 1, { refDmg: 100 });
    assert.equal(ec1.triggered, true);
    assert.equal(ec2.triggered, true);
    assert.equal(ec3.triggered, false, "Eco capped at 2 pending marks");
    const hpBeforeEco = f3.hp;
    tickEnemyStatuses(g, f3, 0.1, { onDamage });
    tickEnemyStatuses(g, f3, 0.1, { onDamage });
    tickEnemyStatuses(g, f3, 0.1, { onDamage });
    tickEnemyStatuses(g, f3, 0.1, { onDamage });
    tickEnemyStatuses(g, f3, 0.1, { onDamage });
    assert.equal(f3.hp, hpBeforeEco - 70, "2 echoes of 35% of 100 must detonate cleanly");

    // 5. Óxido: caps at 20 on bosses, adds +2%/stack vuln (cap +30%), ticks DoT every 0.5s
    applyStatusStacks(g, boss, "oxido", 30, { scaleByProcCoeff: false });
    assert.equal(boss.statuses.oxido, 20);
    assert.ok(Math.abs(getStatusDamageTakenMult(boss) - 1.55) < 1e-6); // +25% escarcha vuln + 30% oxido cap
    const bossHpBeforeDot = boss.hp;
    for (let i = 0; i < 6; i++) tickEnemyStatuses(g, boss, 0.1, { onDamage, zone: 3 });
    assert.equal(boss.hp, bossHpBeforeDot - 20 * 15, "Zone 3 oxide tick = 15 dmg/stack every 0.5s");
});

test("Nivel 1: damageEnemy integrates status vuln mult & emits onHit/onKill hooks cleanly", () => {
    const foe = makeFoe({ hp: 40, maxHp: 40 });
    const g = makeGame([foe], 1);
    ensureEnemyStatuses(foe).vulnTimer = 2.0; // +25% dmg
    let hits = 0;
    let kills = 0;
    registerProcHook(g, "onHit", { id: "t_hit", run: () => { hits++; return true; } });
    registerProcHook(g, "onKill", { id: "t_kill", run: () => { kills++; return true; } });

    damageEnemy(g, foe, 40, false, 1, 0, { procCoeff: 1.0 });
    assert.equal(hits, 1);
    assert.equal(kills, 1);
    assert.equal(foe.hp, -10, "40 * 1.25 = 50 damage applied cleanly");
});
