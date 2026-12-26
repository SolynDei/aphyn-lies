import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import {
    ENEMY_REGISTRY, HP_PER_HEART, getEnemyPoolForRoom,
    getRoomHpScale, getZoneDamageMult, getTheaterEnemyBaseHp
} from "../js/data/enemies-config.js";
import { EventBus } from "../js/core/event-bus.js";
import {
    THEATER_W, THEATER_H, CAMERINO_W, CAMERINO_H,
    THEATER_ACTS, buildTheaterObstacles, damageTheaterObstacle,
    createTheaterState, createPrincessParts, getPrincessDamageMult, breakPrincessArm,
    triggerPrincessPhase2, updateTheaterPrincess, ensureTheaterRun,
    startPrincessDeathCinematic
} from "../js/gameplay/theater-mode.js";
import { updateEnemies } from "../js/gameplay/enemies-ai.js";

test("Theater stage and Camerino dimensions are expanded multiples of 16", () => {
    assert.equal(THEATER_W % 16, 0);
    assert.equal(THEATER_H % 16, 0);
    assert.equal(CAMERINO_W % 16, 0);
    assert.equal(CAMERINO_H % 16, 0);
    assert.ok(THEATER_W >= 640 && THEATER_H >= 360);
});

test("Every Act spawns destructible obstacles with wide lanes and breakable HP", () => {
    for (const act of [1, 2, 3]) {
        const obs = buildTheaterObstacles(act);
        assert.ok(obs.length >= 3);
        for (const o of obs) {
            assert.ok(Math.abs(o.x) < THEATER_W - 110, `Obstacle ${o.id} too close to side edge`);
            assert.ok(Math.hypot(o.x - 0, o.y - 215) > 90, `Obstacle ${o.id} blocks player spawn`);
        }
        const dummy = { r2d: { spawnParticles() {}, addShake() {}, spawnRing() {} }, audio: { beep() {} } };
        const first = obs[0];
        damageTheaterObstacle(dummy, first, first.hp + 10);
        assert.equal(first.broken, true);
    }
});

test("Zona 2 Theater has distinct per-Act casts registered in ENEMY_REGISTRY", () => {
    const act1 = new Set(getEnemyPoolForRoom(2, 1));
    const act2 = new Set(getEnemyPoolForRoom(2, 2));
    const act3 = new Set(getEnemyPoolForRoom(2, 3));
    assert.ok(act1.has("theater_bush") && act1.has("theater_sprite"));
    assert.ok(act2.has("theater_jester") && act2.has("theater_cello"));
    assert.ok(act3.has("theater_swan") && act3.has("theater_chandelier"));
    // No enemy overlaps between Act 1, Act 2, and Act 3 pools
    for (const k of act1) assert.equal(act2.has(k) || act3.has(k), false, `Overlap found for ${k}`);
    for (const k of act2) assert.equal(act3.has(k), false, `Overlap found for ${k}`);
    assert.ok(ENEMY_REGISTRY.theater_princess);
});

test("Zona 2 enemy HP and damage scale strictly ABOVE Zone 1 final floor (1-5)", () => {
    const z1FinalBase = Math.round(2.5 * 1.45 * HP_PER_HEART * getRoomHpScale(1, 5));
    const z2Act1W1 = getTheaterEnemyBaseHp(1, 0);
    const z2Act2W1 = getTheaterEnemyBaseHp(2, 0);
    const z2Act3W1 = getTheaterEnemyBaseHp(3, 0);
    assert.ok(z2Act1W1 > z1FinalBase, `Expected Z2 Act 1 (${z2Act1W1}) > Z1 1-5 (${z1FinalBase})`);
    assert.ok(z2Act2W1 > z2Act1W1);
    assert.ok(z2Act3W1 > z2Act2W1);
    assert.ok(getZoneDamageMult(2, 1) > getZoneDamageMult(1, 5));
});

test("THEATER_ACTS defines 3 rich Acts with initial enemies and mid-wave reinforcements", () => {
    assert.ok(THEATER_ACTS[1].waves.length >= 4);
    assert.ok(THEATER_ACTS[2].waves.length >= 5);
    assert.ok(THEATER_ACTS[3].waves.length >= 2);
    for (const act of [THEATER_ACTS[1], THEATER_ACTS[2], THEATER_ACTS[3]]) {
        for (const wave of act.waves) {
            assert.ok(wave.initial.length >= 6);
            assert.ok(wave.reinforcements.length >= 4);
            for (const kind of [...wave.initial, ...wave.reinforcements]) {
                assert.ok(ENEMY_REGISTRY[kind], `Missing enemy kind: ${kind}`);
            }
            if (wave.miniBoss) {
                assert.ok(ENEMY_REGISTRY[wave.miniBoss.kind], `Missing miniboss kind: ${wave.miniBoss.kind}`);
            }
        }
    }
});

test("ensureTheaterRun initializes all finite physics and combat properties (no NaN crashes)", () => {
    const g = { save: { upgrades: { moveSpeed: 2, damage: 1, maxHp: 1 }, attempts: 1, unlockedWing: false } };
    ensureTheaterRun(g, true);
    for (const key of ["hp", "maxHp", "moveSpeed", "damageMult", "fireRateMult", "offCdMult", "defCdMult", "accuracyFactor", "spreadTighten", "allyDamageMult"]) {
        assert.ok(Number.isFinite(g.run[key]) && g.run[key] > 0, `Expected finite positive g.run.${key}, got ${g.run[key]}`);
    }
});

test("3-piece Princess enforces Skeletron shield reduction, Simone intro, Phase 2 zoom, and zero DOM", () => {
    const events = new EventBus();
    const seen = [];
    const smashes = [];
    events.on("boss:phase2", (payload) => seen.push(payload));
    events.on("boss:smash", (payload) => smashes.push(payload));

    const g = {
        events,
        save: { theaterCleared: false },
        theater: createTheaterState(3, false),
        ship: { x: 0, y: 120 },
        enemies: [],
        bullets: [],
        pendingSpawns: [],
        r2d: { addShake() {}, addChroma() {}, addFlash() {}, spawnRing() {}, spawnParticles() {} },
        audio: { playSfx() {}, setMusicStems() {} }
    };

    const { core, armL, armR } = createPrincessParts(g, 1000);
    g.enemies.push(core, armL, armR);
    assert.equal(getPrincessDamageMult(g), 0.45, "2 intact arms reduce core damage to 45%");
    assert.equal(core.phase, 1);
    assert.equal(core.introActive, true);
    assert.equal(core.invuln, true, "Core must be invulnerable during intro cinematic");
    assert.equal(armL.invuln, true, "Left arm must be invulnerable during intro cinematic");
    assert.equal(armR.invuln, true, "Right arm must be invulnerable during intro cinematic");

    // Mid-intro Simone portrait zoom focuses camera close onto her face
    updateTheaterPrincess(g, core, 2.2, 0, 1, () => {}, 2.2);
    assert.equal(core.introActive, true);
    assert.equal(core.invuln, true, "Core must be invulnerable during intro cinematic");
    assert.equal(armL.invuln, true, "Left arm must be invulnerable during intro cinematic");
    assert.equal(armR.invuln, true, "Right arm must be invulnerable during intro cinematic");
    assert.ok(g.bossCam && g.bossCam.zoom > 1.45, "Expected tight portrait zoom during Simone intro");

    // Finish intro cinematic cleanly (pulls wide, emits boss:smash, clears bossCam)
    updateTheaterPrincess(g, core, 2.0, 0, 1, () => {}, 4.2);
    assert.equal(smashes.length, 1, "Expected boss:smash banner during intro pull-back");
    updateTheaterPrincess(g, core, 1.0, 0, 1, () => {}, 5.2);
    assert.equal(core.introActive, false);
    assert.equal(core.invuln, false, "Core becomes vulnerable after intro cinematic");
    assert.equal(armL.invuln, false, "Left arm becomes vulnerable after intro cinematic");
    assert.equal(armR.invuln, false, "Right arm becomes vulnerable after intro cinematic");
    assert.equal(g.bossCam, null);

    // Breaking left arm drops shield to 75% and leaves arm broken on stage floor
    breakPrincessArm(g, armL);
    assert.equal(armL.broken, true);
    assert.equal(getPrincessDamageMult(g), 0.75, "1 intact arm reduces core damage to 75%");

    // Breaking right arm triggers Phase 2, which RECONSTRUCTS both arms with fresh HP & extra attacks!
    breakPrincessArm(g, armR);
    assert.equal(core.phase, 2);
    assert.equal(core.maskCracked, true);
    assert.equal(core.p2CinemaActive, true);
    assert.equal(armL.broken, false, "Phase 2 must reconstruct left arm");
    assert.equal(armR.broken, false, "Phase 2 must reconstruct right arm");
    assert.equal(armL.hp, armL.maxHp);
    assert.equal(armR.hp, armR.maxHp);
    assert.equal(getPrincessDamageMult(g), 0.45, "Reconstructed arms restore shield until broken in Phase 2");
    assert.equal(seen.length, 1);
    assert.ok(g.pendingSpawns.length >= 2, "Phase 2 spawns backup swans");

    // Advance Phase 2 fracture close-up cleanly
    updateTheaterPrincess(g, core, 0.8, 0, 1, () => {}, 6.0);
    assert.ok(g.bossCam && g.bossCam.zoom > 1.5, "Expected face close-up zoom during Phase 2 fracture");
    assert.equal(core.p2CrackFired, true);
    updateTheaterPrincess(g, core, 2.3, 0, 1, () => {}, 8.3);
    assert.equal(core.p2CinemaActive, false);
    assert.equal(g.bossCam, null);

    // Breaking both reconstructed arms in Phase 2 permanently exposes core (100% dmg) without re-triggering Phase 2!
    breakPrincessArm(g, armL);
    breakPrincessArm(g, armR);
    assert.equal(armL.broken, true);
    assert.equal(armR.broken, true);
    assert.equal(getPrincessDamageMult(g), 1.0, "0 intact arms expose core to 100% damage");
    assert.equal(seen.length, 1);

    // Idempotent Phase 2 trigger
    triggerPrincessPhase2(g, core);
    assert.equal(seen.length, 1);
});

test("princess-boss.js uses zero neon colors and detached upper shoulder origins", () => {
    const src = fs.readFileSync(path.resolve("js/engine/render-layers/entities/princess-boss.js"), "utf8");
    for (const neon of ["#6ee7ff", "#78e8ff", "#ff4455", "#ff00ff", "#00ffff"]) {
        assert.equal(src.toLowerCase().includes(neon), false, `Found forbidden neon color ${neon} in princess-boss.js`);
    }
    assert.ok(src.includes("-355") && src.includes("355"), "Expected detached upper left/right shoulder origins");
});

test("enemies-ai routes princess arms to Skeletron AI and freezes broken arms", () => {
    const events = new EventBus();
    const g = {
        events,
        mode: "COMBAT",
        arenaMode: "theater",
        roomState: { cleared: false },
        save: { theaterCleared: false },
        theater: createTheaterState(3, false),
        ship: { x: 400, y: 260 },
        enemies: [],
        bullets: [],
        pendingSpawns: [],
        voxelMap: { resolveCircleCollision() {}, hasLineOfSight: () => true },
        spawnEnemyBullet(x, y, vx, vy, big, dmg) { g.bullets.push({ friendly: false, x, y, vx, vy, big, dmg }); },
        damagePlayer() { throw new Error("Princess arms must not deal passive contact damage"); },
        r2d: { addShake() {}, addChroma() {}, addFlash() {}, spawnRing() {}, spawnParticles() {} },
        audio: { playSfx() {}, setMusicStems() {}, beep() {} }
    };

    const { core, armL, armR } = createPrincessParts(g, 1000);
    core.introActive = false;
    core.y = core.homeY;
    armL.x = armL.homeX; armL.y = armL.homeY;
    armR.x = armR.homeX; armR.y = armR.homeY;
    g.enemies.push(core, armL, armR);

    // Advance enough for both arms to fire their real theatrical zone patterns instead of chasing ship!
    updateEnemies(g, 1.0, 2.0);
    assert.ok(armL.state !== "idle" || armR.state !== "idle" || g.theater.hazardSpots.length > 0, "Expected arms to run zone attacks via updateTheaterEnemy");

    // Break left arm and confirm it stays frozen where it fell (never chases player!)
    breakPrincessArm(g, armL);
    const bx = armL.x, by = armL.y;
    updateEnemies(g, 1.0, 3.0);
    assert.equal(armL.x, bx, "Broken arm must not move toward player");
    assert.equal(armL.y, by, "Broken arm must not move toward player");

    // Death cinematic clears bullets, zooms bossCam, and finishes cleanly
    g.bullets.push({ friendly: false, x: 0, y: 0, vx: 0, vy: 100 });
    startPrincessDeathCinematic(g, core);
    assert.equal(core.dying, true);
    assert.equal(g.bullets.length, 0);
    updateEnemies(g, 1.5, 4.5);
    assert.ok(g.bossCam && g.bossCam.zoom > 1.4, "Expected dying portrait zoom");
    assert.equal(core.deathSnapped, true);
    updateEnemies(g, 3.2, 7.7);
    assert.equal(g.save.theaterCleared, true);
    assert.equal(g.bossCam, null);
});

test("theater-mode.js contains zero direct document/DOM access", () => {
    const src = fs.readFileSync(path.resolve("js/gameplay/theater-mode.js"), "utf8");
    assert.equal(/\bdocument\./.test(src), false, "theater-mode.js must stay DOM-free");
});
