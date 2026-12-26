import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { createRealityState } from "../js/gameplay/reality-mode.js";
import { getTheaterEnemyBaseHp, getZoneDamageMult } from "../js/data/enemies-config.js";
import { getRealityEnemyBaseHp } from "../js/gameplay/reality-enemies.js";
import {
    CACHE_HOLD_DUR,
    CACHE_HOLD_R,
    checkRealitySecretWallHit,
    interactRealityEventStation,
    onRealityEnemyKilled,
    updateRealityEventsTick,
    appendRealityEventStations
} from "../js/gameplay/reality-events.js";

function makeMockGame(part = 1) {
    const reality = createRealityState(part);
    const stations = [];
    const g = {
        mode: "COMBAT",
        arenaMode: "reality",
        reality,
        stations,
        ship: { x: 0, y: 0 },
        run: { gold: 0, goldGainMult: 1, damageMult: 1, offCdMult: 1, defCdMult: 1, radarRange: 0, boons: [] },
        save: { flores: 0, gifts: [], unlockedSkills: [], skillParts: { shield: 0, flare: 0, greatsword: 0, emp: 0, chrono: 0 } },
        pendingSpawns: [],
        radarPings: [],
        slowMoTimer: 0,
        rebuildRealityStations: () => {
            stations.length = 0;
            appendRealityEventStations(g, stations);
        },
        syncHUD: () => {}
    };
    g.rebuildRealityStations();
    return g;
}

test("reality-events.js is DOM-free, removes anomalies, prefixes IDs with reality_, and spreads 4 secret bays", () => {
    const src = fs.readFileSync(path.resolve("js/gameplay/reality-events.js"), "utf8");
    assert.ok(!/\bdocument\./.test(src), "reality-events.js must stay DOM-free");
    assert.ok(!/\bwindow\./.test(src), "reality-events.js must stay window-free");

    for (const part of [1, 2, 3]) {
        const g = makeMockGame(part);
        const ev = g.reality.events;
        assert.equal(ev.anomalies, undefined, "Temporal Anomalies must be removed from Zona 3 maps");
        assert.equal(ev.blackBoxes.length, 3);
        assert.equal(ev.caches.length, 2);
        assert.ok(ev.caches.some((c) => c.variant === "nodes"));
        assert.ok(ev.caches.some((c) => c.variant === "signal_hold"));
        assert.equal(ev.secretWalls.length, 4, "1 north wall + 2 near broken panels + 1 random map bay");
        assert.equal(ev.secretWalls.filter((w) => w.onWall).length, 1);
        assert.equal(ev.secretWalls.filter((w) => w.nearBrokenPanel).length, 2);
        assert.ok(ev.monolith && ev.monolith.state === "idle");

        // Every station routed through interactions.js must start with "reality_"!
        for (const st of g.stations) {
            assert.ok(st.id.startsWith("reality_"), `station id must start with reality_: ${st.id}`);
            assert.ok(st.propKind.startsWith("reality_"), `propKind must start with reality_: ${st.propKind}`);
        }
        // Sealed secret walls must NOT sit in g.stations (prevents hijacking close-range shots!)
        assert.equal(g.stations.filter((s) => s.propKind === "reality_secret_wall").length, 0);

        for (const bb of ev.blackBoxes) {
            for (const p of g.reality.pillars) {
                assert.ok(Math.hypot(bb.x - p.x, bb.y - p.y) >= 340, "black box clear of pillar core");
            }
        }
    }
});

test("Black Boxes & Secret LED Walls grant rewards (incl. chrono crystals) and become interactable once broken", () => {
    const g = makeMockGame(1);
    const chronoBox = g.reality.events.blackBoxes.find((b) => b.reward.kind === "chrono");
    assert.ok(chronoBox);
    const bbSt = g.stations.find((s) => s.id === chronoBox.id);
    assert.ok(bbSt?.id.startsWith("reality_"));
    interactRealityEventStation(g, bbSt, g.rebuildRealityStations);
    assert.equal(chronoBox.opened, true);
    assert.equal(g.save.skillParts.chrono, 1);

    // Shooting a sealed secret wall breaks it open AND adds it to g.stations to claim!
    const sw = g.reality.events.secretWalls.find((w) => w.reward.kind === "chrono");
    assert.equal(sw.state, "sealed");
    assert.equal(checkRealitySecretWallHit(g, sw.x, sw.y, 4, 30, true), true);
    assert.equal(sw.state, "sealed");
    assert.equal(checkRealitySecretWallHit(g, sw.x, sw.y, 4, 35, true), true);
    assert.equal(sw.state, "broken");

    const swSt = g.stations.find((s) => s.id === sw.id);
    assert.ok(swSt, "broken secret wall must enter g.stations for interaction");
    interactRealityEventStation(g, swSt, g.rebuildRealityStations);
    assert.equal(sw.state, "claimed");
    assert.equal(g.save.skillParts.chrono, 2);
});

test("Calibration Caches unlock via 3 stepped nodes OR 8s signal hold defense", () => {
    const g = makeMockGame(1);
    const nodeCache = g.reality.events.caches.find((c) => c.variant === "nodes");
    for (const n of nodeCache.nodes) {
        g.ship.x = n.x;
        g.ship.y = n.y;
        updateRealityEventsTick(g, 0.1, 0.1, g.rebuildRealityStations);
    }
    assert.equal(nodeCache.state, "opened");
    assert.ok(g.run.gold >= 48);
    assert.ok(g.save.flores >= 1);

    const holdCache = g.reality.events.caches.find((c) => c.variant === "signal_hold");
    const holdSt = g.stations.find((s) => s.id === holdCache.id);
    g.ship.x = holdCache.x;
    g.ship.y = holdCache.y;
    interactRealityEventStation(g, holdSt, g.rebuildRealityStations);
    assert.ok(CACHE_HOLD_R >= 220, "signal hold ring must be large enough for smooth dodging");
    assert.equal(holdCache.state, "active");
    assert.equal(g.stations.some((s) => s.id === holdCache.id), false, "active signal hold must leave g.stations so Left-Click fires");

    for (let i = 0; i < Math.ceil((CACHE_HOLD_DUR + 1) / 0.5); i++) {
        updateRealityEventsTick(g, 0.5, 0.5, g.rebuildRealityStations);
    }
    assert.equal(holdCache.state, "opened");
    assert.ok(g.pendingSpawns.some((sp) => sp.cacheId === holdCache.id), "signal hold spawns attackers");
});

test("Elite Monolith spawns optional mini-boss and secondary radar pings nearby secrets in gold", () => {
    const g = makeMockGame(1);

    const m = g.reality.events.monolith;
    const mSt = g.stations.find((s) => s.id === m.id);
    interactRealityEventStation(g, mSt, g.rebuildRealityStations);
    assert.equal(m.state, "active");
    assert.equal(g.stations.some((s) => s.id === m.id), false, "active monolith must leave g.stations so Left-Click fires near it");
    assert.ok(g.pendingSpawns.some((sp) => sp.isRealityElite), "monolith queues elite mini-boss");
    onRealityEnemyKilled(g, { isRealityElite: true, x: m.x, y: m.y });
    assert.equal(m.state, "cleared");
    assert.ok(g.run.damageMult > 1.1);
    assert.ok(g.run.gold >= 65);

    const bb = g.reality.events.blackBoxes.find((b) => !b.opened);
    g.ship.x = bb.x + 260;
    g.ship.y = bb.y;
    g.radarPings = [];
    g.reality.events.radarCompassTimer = 0.01;
    updateRealityEventsTick(g, 0.1, 0.1, g.rebuildRealityStations);
    assert.ok(g.radarPings.some((p) => p.kind === "loot"), "secondary radar emits gold loot blip");
});

test("Zona 3 HP and damage scale strictly above Zona 2 Act III wave 3 and ramp across 3-1, 3-2, 3-3", () => {
    const z2MaxWave = getTheaterEnemyBaseHp(3, 3);
    const hp1 = getRealityEnemyBaseHp(1);
    const hp2 = getRealityEnemyBaseHp(2);
    const hp3 = getRealityEnemyBaseHp(3);
    assert.ok(hp1 > z2MaxWave, `3-1 base HP (${hp1}) must beat Z2 Act III wave 3 (${z2MaxWave})`);
    assert.ok(hp2 > hp1 && hp3 > hp2, "Z3 HP must ramp cleanly 3-1 < 3-2 < 3-3");

    const d2Max = getZoneDamageMult(2, 3);
    const d1 = getZoneDamageMult(3, 1);
    const d2 = getZoneDamageMult(3, 2);
    const d3 = getZoneDamageMult(3, 3);
    assert.ok(d1 > d2Max, `3-1 damage mult (${d1}) must beat Z2 Act III (${d2Max})`);
    assert.ok(d2 > d1 && d3 > d2, "Z3 damage must ramp cleanly 3-1 < 3-2 < 3-3");
});
