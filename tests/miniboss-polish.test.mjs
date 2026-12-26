import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { computeBossBarModel } from "../js/ui/boss-bar-state.js";
import { updateEnemies } from "../js/gameplay/enemies-ai.js";

function makeAiHost() {
    const rings = [];
    const sfx = [];
    const spawnedBullets = [];
    const g = {
        arenaMode: "combat",
        chronoTimer: 0,
        activeFlares: [],
        run: { pactEnemyHaste: 1, damageMult: 1, allyDamageMult: 1 },
        ship: { x: 0, y: 0, shieldTimer: 0 },
        enemies: [],
        bullets: [],
        voxelMap: {
            resolveCircleCollision() {},
            hasLineOfSight: () => true,
            findNearestClearSpot: (x, y) => ({ x, y })
        },
        spawnEnemyBullet(x, y, vx, vy, big, dmgUnits) {
            spawnedBullets.push({ x, y, vx, vy, big, dmgUnits });
        },
        damagePlayer() {},
        damageEnemy() {},
        r2d: {
            addShake() {},
            spawnRing(x, y, color, r) { rings.push({ x, y, color, r }); },
            spawnParticles() {}
        },
        audio: {
            playSfx(k) { sfx.push(k); },
            beep() {}
        },
        _rings: rings,
        _sfx: sfx,
        _bullets: spawnedBullets
    };
    return g;
}

test("computeBossBarModel applies miniboss theme and splits subtitles while preserving main bosses", () => {
    const cases = [
        ["chess_miniboss", "TORRE REAL // GUARDIA DE MÁRMOL · 1-2", "TORRE REAL", "GUARDIA DE MÁRMOL · 1-2"],
        ["chess_knight_boss", "CABALLO REAL // SALTO REAL · 1-3", "CABALLO REAL", "SALTO REAL · 1-3"],
        ["chess_bishop_boss", "ALFIL CORONADO // DIAGONAL REAL · 1-4", "ALFIL CORONADO", "DIAGONAL REAL · 1-4"],
        ["miniboss", "CENTINELA ÉLITE // SECTOR 3-1", "CENTINELA ÉLITE", "SECTOR 3-1"],
        ["theater_guard", "CAPITÁN DE HOJALATA // ACTO II · GUARDIA REAL", "CAPITÁN DE HOJALATA", "ACTO II · GUARDIA REAL"]
    ];

    for (const [kind, title, expectedName, expectedSub] of cases) {
        const model = computeBossBarModel({
            kind,
            hp: 250,
            maxHp: 500,
            bossTitle: title
        });
        assert.equal(model.visible, true);
        assert.equal(model.theme, "miniboss", `Expected theme='miniboss' for ${kind}`);
        assert.equal(model.name, expectedName);
        assert.equal(model.sub, expectedSub);
    }

    assert.equal(
        computeBossBarModel({ kind: "chess_boss", phase: 1, hp: 100, maxHp: 100, bossTitle: "EL REY // SOBERANO" }).theme,
        "default"
    );
    assert.equal(
        computeBossBarModel({ kind: "chess_boss", phase: 2, hp: 100, maxHp: 100, bossTitle: "LA REINA // CORONA" }).theme,
        "queen"
    );
    assert.equal(
        computeBossBarModel({ kind: "deux_boss", phase: 1, hp: 100, maxHp: 100, bossTitle: "DEUX // MK-00" }).theme,
        "deux"
    );
    assert.equal(
        computeBossBarModel({ kind: "theater_princess", hp: 100, maxHp: 100, bossTitle: "LA PRINCESA" }).theme,
        "princess"
    );
});

test("chess_bishop_boss and chess_miniboss emit windup ring + heavy SFX once per windup before firing", () => {
    // 1. chess_bishop_boss waits for heavyWindup before firing 8-way burst
    const gBishop = makeAiHost();
    const bishop = {
        kind: "chess_bishop_boss",
        bossTitle: "ALFIL CORONADO // DIAGONAL REAL · 1-4",
        x: 220,
        y: 0,
        radius: 24,
        hp: 400,
        maxHp: 400,
        hitFlash: 0,
        squashX: 1,
        squashY: 1,
        kbX: 0,
        kbY: 0,
        hasLOS: true,
        fireTimer: 0.04,
        actionTimer: 0
    };
    gBishop.enemies.push(bishop);

    // Frame 1: enters windup, emits 1 ring + 1 SFX, fires 0 bullets
    updateEnemies(gBishop, 0.08, 1.0);
    assert.ok((bishop.heavyWindup || 0) > 0, "chess_bishop_boss must enter heavyWindup before firing");
    assert.equal(gBishop._bullets.length, 0, "chess_bishop_boss must wait for heavyWindup before firing");
    assert.equal(gBishop._rings.length, 1);
    assert.equal(gBishop._sfx.filter((s) => s === "enemy_chess_heavy").length, 1);

    // Frame 2: mid-windup must NOT spam ring or SFX again
    updateEnemies(gBishop, 0.10, 1.1);
    assert.equal(gBishop._bullets.length, 0);
    assert.equal(gBishop._rings.length, 1, "Windup ring must not spam per frame");
    assert.equal(gBishop._sfx.filter((s) => s === "enemy_chess_heavy").length, 1, "Windup SFX must not spam per frame");

    // Step until windup completes -> fires 8-way volley
    for (let i = 0; i < 6 && gBishop._bullets.length === 0; i++) {
        updateEnemies(gBishop, 0.12, 1.2 + i * 0.12);
    }
    assert.equal(gBishop._bullets.length, 8, "chess_bishop_boss fires 8-way burst after windup completes");

    // 2. chess_miniboss emits windup ring + SFX once when entering heavyWindup
    const gRook = makeAiHost();
    const rook = {
        kind: "chess_miniboss",
        bossTitle: "TORRE REAL // GUARDIA DE MÁRMOL · 1-2",
        x: 240,
        y: 0,
        radius: 26,
        hp: 500,
        maxHp: 500,
        hitFlash: 0,
        squashX: 1,
        squashY: 1,
        kbX: 0,
        kbY: 0,
        hasLOS: true,
        fireTimer: 0.04,
        actionTimer: 1
    };
    gRook.enemies.push(rook);

    updateEnemies(gRook, 0.08, 1.0);
    assert.ok((rook.heavyWindup || 0) > 0, "chess_miniboss must enter heavyWindup");
    assert.equal(gRook._bullets.length, 0);
    assert.equal(gRook._rings.length, 1);
    assert.equal(gRook._sfx.filter((s) => s === "enemy_chess_heavy").length, 1);

    updateEnemies(gRook, 0.15, 1.15);
    assert.equal(gRook._bullets.length, 0);
    assert.equal(gRook._rings.length, 1, "chess_miniboss windup ring must not spam per frame");
    assert.equal(gRook._sfx.filter((s) => s === "enemy_chess_heavy").length, 1, "chess_miniboss windup SFX must not spam per frame");

    for (let i = 0; i < 6 && gRook._bullets.length === 0; i++) {
        updateEnemies(gRook, 0.15, 1.3 + i * 0.15);
    }
    assert.equal(gRook._bullets.length, 8, "chess_miniboss fires 8-way volley after windup");
});

test("music-scores.js and enemies-ai.js stay 100% DOM-free", () => {
    for (const rel of ["js/data/music-scores.js", "js/gameplay/enemies-ai.js"]) {
        const src = fs.readFileSync(path.resolve(rel), "utf8");
        assert.equal(/\bdocument\./.test(src), false, `${rel} must not reference document.`);
        assert.equal(/\bwindow\./.test(src), false, `${rel} must not reference window.`);
    }
});
