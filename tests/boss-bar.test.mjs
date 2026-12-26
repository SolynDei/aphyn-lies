import test from "node:test";
import assert from "node:assert/strict";
import { computeBossBarModel } from "../js/ui/boss-bar-state.js";

test("computeBossBarModel hides bar when no boss is active", () => {
    const res = computeBossBarModel(null, []);
    assert.equal(res.visible, false);
    assert.equal(res.bossKey, null);
    assert.equal(res.hpPct, 0);
});

test("computeBossBarModel splits title/sub, themes and phase ticks", () => {
    const d1 = computeBossBarModel({
        kind: "deux_boss", phase: 1, hp: 6750, maxHp: 13500,
        bossTitle: "DEUX // MODELO MK-00 · SIN NÚMERO VISIBLE"
    });
    assert.equal(d1.name, "DEUX");
    assert.equal(d1.sub, "MODELO MK-00 · SIN NÚMERO VISIBLE");
    assert.equal(d1.theme, "deux");
    assert.deepEqual(d1.ticks, [25, 50]);
    assert.equal(Math.round(d1.hpPct), 50);

    const d2 = computeBossBarModel({
        kind: "deux_boss", phase: 2, hp: 20000, maxHp: 26000,
        bossTitle: "DEUX DEI // ELEGIDO DEL NÚCLEO"
    });
    assert.equal(d2.theme, "deux_dei");
    assert.deepEqual(d2.ticks, [50]);

    const chess = computeBossBarModel({
        kind: "chess_boss", phase: 2, hp: 50, maxHp: 100,
        bossTitle: "LA REINA DEL TABLERO"
    });
    assert.equal(chess.theme, "queen");
    assert.deepEqual(chess.ticks, []);
});

test("computeBossBarModel delayed white ghost bar lags down on hits and snaps on boss/phase change", () => {
    const b1 = { kind: "deux_boss", phase: 1, hp: 100, maxHp: 100, bossTitle: "DEUX // MK-00" };
    const s0 = computeBossBarModel(b1, [], null);
    assert.equal(s0.ghostPct, 100);

    const s1 = computeBossBarModel({ ...b1, hp: 50 }, [], s0);
    assert.equal(s1.hpPct, 50);
    assert.ok(s1.ghostPct > 50 && s1.ghostPct < 100, `expected ghost trailing between 50 and 100, got ${s1.ghostPct}`);

    // Step multiple frames — ghost must monotonically catch up to hpPct
    let cur = s1;
    for (let i = 0; i < 120; i++) {
        cur = computeBossBarModel({ ...b1, hp: 50 }, [], cur);
    }
    assert.equal(cur.ghostPct, 50);

    // Phase change resets ghost immediately to new bar HP
    const p2 = computeBossBarModel({
        kind: "deux_boss", phase: 2, hp: 26000, maxHp: 26000,
        bossTitle: "DEUX DEI // ELEGIDO DEL NÚCLEO"
    }, [], s1);
    assert.equal(p2.ghostPct, 100);
});

test("computeBossBarModel reports combat status pills and Theater Princess shields", () => {
    const stun = computeBossBarModel({ kind: "deux_boss", phase: 1, hp: 80, maxHp: 100, stunTimer: 1.2, bossTitle: "DEUX" });
    assert.equal(stun.status, "VULNERABLE");
    assert.equal(stun.statusTone, "stun");

    const parry = computeBossBarModel({ kind: "deux_boss", phase: 1, hp: 80, maxHp: 100, parryActive: true, bossTitle: "DEUX" });
    assert.equal(parry.status, "GUARDIA");

    const mirage = computeBossBarModel({ kind: "deux_boss", phase: 2, hp: 80, maxHp: 100, mirageWindow: 2, bossTitle: "DEUX DEI" });
    assert.equal(mirage.status, "REAL");
    assert.equal(mirage.statusTone, "gold");

    const inv = computeBossBarModel({ kind: "deux_boss", phase: 2, hp: 80, maxHp: 100, invuln: true, bossTitle: "DEUX DEI" });
    assert.equal(inv.status, "PROTEGIDO");

    const princess = computeBossBarModel(
        { kind: "theater_princess", hp: 500, maxHp: 1000, bossTitle: "LA PRINCESA MUY MUY MUY MALVADA" },
        [
            { kind: "princess_arm_left", hp: 100, broken: false },
            { kind: "princess_arm_right", hp: 0, broken: true }
        ]
    );
    assert.equal(princess.theme, "princess");
    assert.equal(princess.status, "ESCUDO ×1");
});

test("computeBossBarModel handles Theater Princess Phase 1/2 subtitles, ticks, vulnerableStun, and Zona 3 Reality Elite", () => {
    const p1 = computeBossBarModel({
        kind: "theater_princess",
        phase: 1,
        hp: 650,
        maxHp: 1000,
        vulnerableStun: 1.5,
        bossTitle: "LA PRINCESA MUY MUY MUY MALVADA // ANFITRIONA DE LA SALA VACÍA"
    });
    assert.equal(p1.name, "LA PRINCESA MUY MUY MUY MALVADA");
    assert.equal(p1.sub, "ANFITRIONA DE LA SALA VACÍA");
    assert.equal(p1.theme, "princess");
    assert.deepEqual(p1.ticks, [52]);
    assert.equal(p1.status, "VULNERABLE");
    assert.equal(p1.statusTone, "stun");

    for (const suppressedFlag of ["dying", "introActive", "p2CinemaActive"]) {
        const suppressed = computeBossBarModel({
            kind: "theater_princess",
            phase: 1,
            hp: 650,
            maxHp: 1000,
            vulnerableStun: 1.5,
            [suppressedFlag]: true,
            bossTitle: "LA PRINCESA MUY MUY MUY MALVADA // ANFITRIONA DE LA SALA VACÍA"
        });
        assert.equal(suppressed.status, "", `expected vulnerableStun suppressed when ${suppressedFlag}: true`);
        assert.equal(suppressed.statusTone, "");
    }

    const p2 = computeBossBarModel({
        kind: "theater_princess",
        phase: 2,
        hp: 480,
        maxHp: 1000,
        bossTitle: "LA PRINCESA MUY MUY MUY MALVADA // MÁSCARA QUEBRADA"
    });
    assert.equal(p2.name, "LA PRINCESA MUY MUY MUY MALVADA");
    assert.equal(p2.sub, "MÁSCARA QUEBRADA");
    assert.equal(p2.theme, "princess");
    assert.deepEqual(p2.ticks, []);

    const elite = computeBossBarModel({
        kind: "pilot_blade",
        isRealityElite: true,
        hp: 320,
        maxHp: 320,
        bossTitle: "CENTINELA EX-A // DUELO DE ÉLITE · #0142"
    });
    assert.equal(elite.name, "CENTINELA EX-A");
    assert.equal(elite.sub, "DUELO DE ÉLITE · #0142");
    assert.equal(elite.theme, "miniboss");
});
