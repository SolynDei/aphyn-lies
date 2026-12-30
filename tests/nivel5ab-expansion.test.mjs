import test from "node:test";
import assert from "node:assert/strict";
import { STATUS_EFFECTS, STATUS_EFFECT_IDS } from "../js/data/status-effects.js";
import { FAMILY_BOONS, SYNERGY_BOONS } from "../js/data/builds.js";
import { applyStatusStacks, getStatusDamageTakenMult, getStatusSpeedMult, ensureEnemyStatuses } from "../js/gameplay/combat/status-runtime.js";
import { syncRunProcHooks, notifyDashProc } from "../js/gameplay/combat/run-procs.js";
import { damageEnemy } from "../js/gameplay/combat/damage-and-loot.js";
import { createBaseRunStats } from "../js/data/catalog.js";
import { DEFAULT_SAVE } from "../js/core/save.js";

test("Nivel 5A: Enlace, Estampido, and Bruma states + combat Dúos work cleanly without loops", () => {
    assert.deepEqual(STATUS_EFFECT_IDS, ["tension", "escarcha", "fisura", "eco", "oxido", "marca", "carga", "bruma"]);
    assert.equal(FAMILY_BOONS.length, 32);
    assert.equal(SYNERGY_BOONS.length, 28);

    const save = structuredClone(DEFAULT_SAVE);
    const run = {
        ...createBaseRunStats(save, { hpPerHeart: 20 }),
        maxHp: 100, hp: 100,
        boonRoles: ["enlace_atk", "estamp_atk", "bruma_atk", "bruma_dash"],
        synergies: ["syn_volt_estamp", "syn_cryo_bruma", "syn_oxido_estamp", "syn_estamp_bruma", "syn_enlace_estamp"],
        brumaAmpActive: true
    };
    const f1 = { id: 1, kind: "chess_pawn", x: 60, y: 0, hp: 500, maxHp: 500, radius: 16 };
    const f2 = { id: 2, kind: "chess_pawn", x: 110, y: 0, hp: 500, maxHp: 500, radius: 16 };
    const g = {
        mode: "COMBAT", save, run, roomState: { floor: 2, room: 1 },
        ship: { x: 0, y: 0, angle: 0, iFrames: 0, shieldTimer: 0, offCd: 3, scaleX: 1, scaleY: 1 },
        enemies: [f1, f2], bullets: [],
        getEquippedSkill: () => "railgun",
        events: { emit: (_n, p) => p },
        audio: { playSfx: () => {} },
        r2d: { spawnFloatText: () => {}, spawnDirectionalBurst: () => {}, addShake: () => {}, addChroma: () => {}, spawnParticles: () => {}, spawnRing: () => {} }
    };
    g.damageEnemy = (e, amt, c, dx, dy, o) => damageEnemy(g, e, amt, c, dx, dy, o);
    syncRunProcHooks(g);

    // Enlace shares damage cleanly without ping-pong loops
    ensureEnemyStatuses(f1).marcaTimer = 5;
    ensureEnemyStatuses(f2).marcaTimer = 5;
    damageEnemy(g, f1, 100, false, 1, 0, { procCoeff: 1.0 });
    assert.ok(f2.hp < 500, "Enlace should share damage to linked peer");

    // Bruma slows and applies Ventisca vulnerability under Escarcha
    f1.statuses.brumaTimer = 4;
    f1.statuses.escarcha = 1;
    assert.ok(getStatusSpeedMult(f1) < 0.70);
    assert.ok(getStatusDamageTakenMult(f1, { blizzard: true }) >= 1.34);

    // Estampido detonates radial blast + Metralla Ocre (Óxido) + Granada de Humo (Bruma)
    f2.statuses.oxido = 0;
    f2.statuses.brumaTimer = 0;
    const res = applyStatusStacks(g, f1, "carga", STATUS_EFFECTS.carga.triggerAt, {
        ochreShrapnel: true, smokeGrenade: true, thunder: true,
        onDamage: (t, d, o) => damageEnemy(g, t, d, false, 0, -1, o)
    });
    assert.equal(res.triggered, true);
    assert.ok(f2.statuses.oxido >= 2, "Metralla Ocre should apply Óxido on blast");
    assert.ok(f2.statuses.brumaTimer > 0, "Granada de Humo should apply Bruma on blast");

    // Paso Velado grants extended iFrames and shrouds nearby foes
    g.ship.iFrames = 0;
    notifyDashProc(g);
    assert.ok(g.ship.iFrames >= 0.39);
});
