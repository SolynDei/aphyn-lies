import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { ENEMY_REGISTRY } from "../js/data/enemies-config.js";
import {
    PANEL_SZ, REALITY_W, REALITY_H, REALITY_HUB_W, REALITY_HUB_H, REALITY_WALL_TOP,
    FLOWER_POND, PILLAR_INNER_R, PILLAR_MID_R, PILLAR_OUTER_R,
    PILLAR_INNER_RATE, PILLAR_MID_RATE, PILLAR_OUTER_RATE, PILLAR_DRAIN_RATE, PILLAR_KILL_CHARGE_BONUS,
    REALITY_AMBIENT_CAPS,
    REALITY_PARTS, REALITY_BROKEN_PANELS,
    ensureRealityRun, enterRealityPart, getNextRealityTarget, buildRealityLamps,
    triggerDynamicPanelShift,
    activateRealityPillar, onRealityRoomCleared, unlockAllRealityPillars,
    interactRealityStation, updateRealityTick, onRealityPillarEnemyKilled, isPointInRealityCover, resolveRealitySolidCollisions
} from "../js/gameplay/reality-mode.js";

function makeMockGame() {
    return {
        mode: "REFUGIO",
        arenaMode: "refugio",
        save: { upgrades: { maxHp: 1, damage: 1, moveSpeed: 1 }, flores: 0, highestFloor: 1 },
        run: null,
        ship: { x: 0, y: 0, vx: 0, vy: 0, dashVx: 0, dashVy: 0, angle: 0, dead: false, iFrames: 0 },
        cam: { x: 0, y: 0 },
        enemies: [],
        pendingSpawns: [],
        bullets: [],
        stations: [],
        roomState: { floor: 1, room: 1, cleared: true, wave: 1, maxWaves: 1 },
        clearRoomObjects() {
            this.enemies = [];
            this.pendingSpawns = [];
            this.bullets = [];
            this.stations = [];
        },
        r2d: { spawnRing() {}, spawnParticles() {}, addShake() {} },
        audio: { playBgm() {}, playSfx() {}, setMusicStems() {}, beep() {} },
        ui: { toast() {}, showVN(lines, meta, cb) { this._lastVN = { lines, meta, cb }; } },
        syncMobileButtons() {},
        syncHUD() {},
        syncCrtVisibility() {}
    };
}

test("Zona 3 Reality halls are ~3x larger than previous 5760x3840 and multiples of 16 and 96", () => {
    assert.equal(REALITY_W % 16, 0);
    assert.equal(REALITY_H % 16, 0);
    assert.equal(REALITY_W % 96, 0);
    assert.equal(REALITY_H % 96, 0);
    assert.equal(REALITY_HUB_W % 16, 0);
    assert.equal(REALITY_HUB_H % 16, 0);
    const prevArea = (2880 * 2) * (1920 * 2);
    const newArea = (REALITY_W * 2) * (REALITY_H * 2);
    const ratio = newArea / prevArea;
    assert.ok(ratio >= 2.95 && ratio <= 3.2, `Expected ~3x larger area, got ${ratio.toFixed(2)}x`);
});

test("All 3 Parts keep broken cover panels and obstacles clear of spawn, exit, pillars and lake bridge", () => {
    const ids = new Set();
    for (const part of [1, 2, 3]) {
        const cfg = REALITY_PARTS[part];
        assert.ok(cfg);
        assert.equal(ids.has(cfg.id), false);
        ids.add(cfg.id);

        const broken = REALITY_BROKEN_PANELS[part];
        assert.ok(broken.length >= 30);
        for (const lvl of ["full", "crack", "dead", "glitch"]) {
            assert.ok(broken.some((b) => b.level === lvl), `Part ${part} missing level ${lvl}`);
        }
        for (const bp of broken) {
            const cx = bp.cx * PANEL_SZ + PANEL_SZ / 2;
            const cy = bp.cy * PANEL_SZ + PANEL_SZ / 2;
            assert.ok(Math.hypot(cx - cfg.spawn.x, cy - cfg.spawn.y) > 220, `Panel (${bp.cx},${bp.cy}) too close to spawn`);
            assert.ok(Math.hypot(cx - cfg.exit.x, cy - cfg.exit.y) > 220, `Panel (${bp.cx},${bp.cy}) too close to exit`);
            for (const p of cfg.pillars) {
                assert.ok(Math.hypot(cx - p.x, cy - p.y) > 260, `Panel (${bp.cx},${bp.cy}) overlaps pillar ${p.id}`);
            }
            if (part === 1) {
                const lx = (cx - FLOWER_POND.cx) / (FLOWER_POND.rx + 80);
                const ly = (cy - FLOWER_POND.cy) / (FLOWER_POND.ry + 80);
                assert.ok(lx * lx + ly * ly > 1, `Panel (${bp.cx},${bp.cy}) overlaps Part 1 pond`);
            }
        }
        for (const p of cfg.pillars) {
            for (const wave of p.waves) {
                for (const kind of wave) assert.ok(ENEMY_REGISTRY[kind]);
            }
        }
    }
});

test("Damaged LED panels act as solid cover for entities and bullets", () => {
    const g = makeMockGame();
    enterRealityPart(g, 1, { directEntry: true });
    const bp = g.reality.brokenPanels[0];
    const px = bp.cx * PANEL_SZ;
    const py = bp.cy * PANEL_SZ;

    assert.equal(isPointInRealityCover(g.reality, px + 48, py + 48, 4), true);
    assert.equal(isPointInRealityCover(g.reality, 0, 2900, 4), false);

    const ent = { x: px + 48, y: py + 48 };
    resolveRealitySolidCollisions(g.reality, ent, 12);
    const stillInside = ent.x > px - 11 && ent.x < px + PANEL_SZ + 11 && ent.y > py - 11 && ent.y < py + PANEL_SZ + 11;
    assert.equal(stillInside, false, "Entity must be ejected from broken LED cover panel");
});

test("Part I central lake water blocks walking while wooden footbridge stays walkable", () => {
    const g = makeMockGame();
    enterRealityPart(g, 1, { directEntry: true });

    // Standing directly on the wooden bridge center stays inside the lake bounds
    const onBridge = { x: FLOWER_POND.cx, y: FLOWER_POND.cy };
    resolveRealitySolidCollisions(g.reality, onBridge, 12);
    assert.equal(Math.abs(onBridge.x - FLOWER_POND.cx) < 2, true);
    assert.equal(Math.abs(onBridge.y - FLOWER_POND.cy) < 2, true);

    // Attempting to walk into the water east of the bridge ejects outward
    const inWater = { x: FLOWER_POND.cx + 220, y: FLOWER_POND.cy };
    resolveRealitySolidCollisions(g.reality, inWater, 12);
    const norm = Math.hypot((inWater.x - FLOWER_POND.cx) / (FLOWER_POND.rx + 12), (inWater.y - FLOWER_POND.cy) / (FLOWER_POND.ry + 12));
    assert.ok(norm >= 0.99, `Expected ejection out of lake water, norm=${norm.toFixed(2)}`);
});

test("Pillar Defense uses 3 concentric slow rings, shatters safe random panels, spawns ambient foes, and fails when abandoned", () => {
    const g = makeMockGame();
    let maxShake = 0;
    g.r2d.addShake = (n) => { maxShake = Math.max(maxShake, n); };
    ensureRealityRun(g, true);
    enterRealityPart(g, 1, { directEntry: true });

    // Real darkness active without max upgrades + ambient beacon lamps built
    assert.ok(g.run.lightDarkAlpha >= 0.68 && g.run.lightDarkAlpha <= 0.88);
    assert.equal(g.run.nightVision, false);
    assert.ok(g.voxelMap.lamps.length >= g.reality.pillars.length + 2);
    assert.ok(buildRealityLamps(REALITY_PARTS[3], REALITY_PARTS[3]).length > g.voxelMap.lamps.length);

    // Ambient roamers spawn even while freely exploring (no pillar active!)
    g.pendingSpawns = [];
    for (let i = 0; i < 40; i++) updateRealityTick(g, 0.3, 0.3);
    assert.ok(g.pendingSpawns.some((sp) => sp.isAmbient), "Ambient enemies should spawn even outside pillar defense");
    assert.ok(g.pendingSpawns.filter((sp) => sp.isAmbient).length <= REALITY_AMBIENT_CAPS[1]);
    assert.ok(REALITY_AMBIENT_CAPS[1] < REALITY_AMBIENT_CAPS[2] && REALITY_AMBIENT_CAPS[2] < REALITY_AMBIENT_CAPS[3]);

    // Activating Pillar I shakes screen and schedules polyomino shutdowns (2-3 tiles) AND rising slabs!
    const p1 = getNextRealityTarget(g.reality);
    g.ship.x = p1.x + 80; g.ship.y = p1.y;
    assert.equal(activateRealityPillar(g, p1), true);
    assert.ok(maxShake >= 15, `Expected strong screen shake on pillar activate, got ${maxShake}`);
    const shutEvs = g.reality.panelEvents.filter((ev) => ev.phase === "shutting_down");
    const riseEvs = g.reality.panelEvents.filter((ev) => ev.phase === "rising");
    assert.ok(shutEvs.length >= 8, `Expected >=8 polyomino tiles shutting down on activation, got ${shutEvs.length}`);
    assert.ok(riseEvs.length >= 1, "Expected nearby broken panels rising back up on activation");
    // Advance animations until shutdowns lock into solid brokenPanels and rising slabs finish flush!
    const beforeSolid = g.reality.brokenPanels.length;
    for (let i = 0; i < 6; i++) updateRealityTick(g, 0.3, 0.3);
    assert.equal(g.reality.panelEvents.length, 0, "Panel animations should finish cleanly");
    assert.ok(g.reality.brokenPanels.length >= beforeSolid + 8, "Shutting panels become solid brokenPanels");
    assert.equal(p1.state, "active");

    // Verify city has dense architecture & rectangular buildings collide properly
    assert.ok(REALITY_PARTS[3].obstacles.length >= 100, `City should feel dense (>=100 props), got ${REALITY_PARTS[3].obstacles.length}`);
    const bldg = REALITY_PARTS[3].obstacles.find((o) => o.kind === "city_building");
    assert.ok(bldg && bldg.hw && bldg.hh);
    const cityState = { part: 3, brokenPanels: [], panelEvents: [], obstacles: [bldg] };
    const walker = { x: bldg.x, y: bldg.y };
    resolveRealitySolidCollisions(cityState, walker, 12);
    assert.ok(Math.abs(walker.x - bldg.x) >= bldg.hw + 11 || Math.abs(walker.y - bldg.y) >= bldg.hh + 11);

    // Periodic mid-defense shift queues new polyomino clusters + rising slabs
    const midShift = triggerDynamicPanelShift(g, p1, { isActivation: false });
    assert.ok(midShift.shutting.length >= 2 || midShift.rising.length >= 1);
    for (let i = 0; i < 6; i++) updateRealityTick(g, 0.3, 0.3);

    // Confirm 3 concentric rings and much slower charge rates (~9x slower)
    assert.ok(PILLAR_INNER_R < PILLAR_MID_R && PILLAR_MID_R < PILLAR_OUTER_R);
    assert.ok(PILLAR_INNER_RATE > PILLAR_MID_RATE && PILLAR_MID_RATE > PILLAR_OUTER_RATE && PILLAR_OUTER_RATE > 0);
    assert.ok(PILLAR_INNER_RATE <= 2.0, `Inner rate should be slow survival pace, got ${PILLAR_INNER_RATE}`);

    // Charge check across Inner, Mid, Outer rings
    const c0 = p1.charge;
    g.ship.x = p1.x + 80; g.ship.y = p1.y; // Inner
    updateRealityTick(g, 1.0, 1.0);
    const dInner = p1.charge - c0;
    assert.equal(p1.zoneStatus, "inner");

    const c1 = p1.charge;
    g.ship.x = p1.x + PILLAR_INNER_R + 60; // Mid
    updateRealityTick(g, 1.0, 1.0);
    const dMid = p1.charge - c1;
    assert.equal(p1.zoneStatus, "mid");

    const c2 = p1.charge;
    g.ship.x = p1.x + PILLAR_MID_R + 60; // Outer
    updateRealityTick(g, 1.0, 1.0);
    const dOuter = p1.charge - c2;
    assert.equal(p1.zoneStatus, "outer");
    assert.ok(dInner > dMid && dMid > dOuter && dOuter > 0);

    // Kill bonus adds +1% charge during active defense (+24% faster ring rates verified)
    assert.equal(PILLAR_KILL_CHARGE_BONUS, 1);
    assert.ok(PILLAR_INNER_RATE >= 1.6 && PILLAR_INNER_RATE <= 2.0);
    const preKill = p1.charge;
    assert.equal(onRealityPillarEnemyKilled(g, { x: p1.x, y: p1.y, isAlly: false }), true);
    assert.equal(p1.charge, preKill + 1);

    // Stay in inner ring until 100% -> cleanup mode, NO pending pillar spawns (ambient still ok!)
    g.ship.x = p1.x + 80;
    g.enemies = [{ kind: "chess_pawn", x: p1.x + 180, y: p1.y, hp: 20, radius: 16, pillarId: p1.id }];
    for (let i = 0; i < 160 && p1.state === "active"; i++) updateRealityTick(g, 0.6, 0.6);
    assert.equal(p1.state, "cleanup");
    assert.equal(p1.charge, 100);
    assert.equal(g.pendingSpawns.some((sp) => sp.pillarId === p1.id), false, "No pillar spawns after 100%");

    // Finish stray pillar enemy -> unlocks even if ambient enemies exist!
    g.enemies = [{ kind: "chess_pawn", x: 0, y: 0, hp: 20, radius: 16, isAmbient: true }];
    onRealityRoomCleared(g);
    assert.equal(p1.state, "cleared");
    assert.equal(g.roomState.cleared, true);

    // Abandon Pillar II far beyond outer ring -> drains to 0 and resets to locked
    const p2 = g.reality.pillars.find((p) => p.state === "locked");
    assert.equal(activateRealityPillar(g, p2), true);
    g.ship.x = p2.x - (PILLAR_OUTER_R + 300);
    g.ship.y = p2.y;
    for (let i = 0; i < 30 && p2.state === "active"; i++) updateRealityTick(g, 0.5, 0.5);
    assert.equal(p2.state, "locked", "Abandoned pillar drains to 0 and resets to locked");
    assert.equal(g.reality.activePillarId, null);

    // Fast unlock -> Intermission I -> Part 2
    assert.equal(unlockAllRealityPillars(g), true);
    interactRealityStation(g, g.stations.find((s) => s.id === "reality_exit"));
    assert.equal(g.arenaMode, "reality_hub");
    interactRealityStation(g, g.stations.find((s) => s.id === "reality_hub_door"));
    assert.equal(g.reality.part, 2);
});

test("reality-mode.js stays 100% DOM-free and debug unlock persists in localStorage/play-server", () => {
    const src = fs.readFileSync(path.resolve("js/gameplay/reality-mode.js"), "utf8");
    assert.equal(src.includes("document."), false);
    const dbg = fs.readFileSync(path.resolve("js/core/debug.js"), "utf8");
    assert.ok(dbg.includes("aphyn_lies_debug_unlocked_v1"));
    const srv = fs.readFileSync(path.resolve("scripts/play-server.mjs"), "utf8");
    assert.ok(srv.includes("aphyn_lies_debug_unlocked_v1"));
});
