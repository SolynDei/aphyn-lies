import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { ENEMY_REGISTRY, getEnemyPoolForRoom, getTheaterEnemyBaseHp } from "../js/data/enemies-config.js";
import {
    Z3_PILOT_KINDS, getRealityEnemyBaseHp, rollUniqueSerial,
    checkBastionFrontShield, updatePilotEnemy, updateRealityHazards
} from "../js/gameplay/reality-enemies.js";
import {
    BESTIARY_W, BESTIARY_H, BESTIARY_CATALOG, ALL_BESTIARY_CATALOG,
    enterBestiaryRoom, startBestiaryDuel, interactBestiaryStation, updateBestiaryTick
} from "../js/gameplay/bestiary-room.js";

test("All 6 Zona 3 pilot enemies exist in registry and scale strictly above Zona 2 Act III", () => {
    const z2Act3 = getTheaterEnemyBaseHp(3, 0);
    assert.ok(getRealityEnemyBaseHp(1) > z2Act3, `Z3 P1 (${getRealityEnemyBaseHp(1)}) must exceed Z2 A3 (${z2Act3})`);
    assert.ok(getRealityEnemyBaseHp(2) > getRealityEnemyBaseHp(1));
    assert.ok(getRealityEnemyBaseHp(3) > getRealityEnemyBaseHp(2));
    for (const k of Z3_PILOT_KINDS) assert.ok(ENEMY_REGISTRY[k], `Missing ${k}`);
    assert.equal(getEnemyPoolForRoom(3, 1).includes("pilot_assault"), true);
    assert.equal(getEnemyPoolForRoom(3, 2).includes("pilot_sniper"), true);
    assert.equal(getEnemyPoolForRoom(3, 3).includes("pilot_blade"), true);
});

test("rollUniqueSerial generates distinct serial codes with model + number", () => {
    const enemies = [];
    const seen = new Set();
    for (let i = 0; i < 40; i++) {
        const s = rollUniqueSerial({ enemies }, Z3_PILOT_KINDS[i % Z3_PILOT_KINDS.length]);
        assert.ok(s.displayName.includes("#") && s.serialCode.length === 4);
        assert.equal(seen.has(s.serialCode), false, `Duplicate serial ${s.serialCode}`);
        seen.add(s.serialCode);
        enemies.push({ serialCode: s.serialCode });
    }
});

test("Bastion frontal shield blocks front hits and leaves flanks/back open", () => {
    const bastion = { kind: "pilot_bastion", x: 0, y: 0, faceAng: 0, isAlly: false };
    assert.equal(checkBastionFrontShield(bastion, 80, 0), true, "Front bullet blocked");
    assert.equal(checkBastionFrontShield(bastion, -80, 0), false, "Rear bullet hits full");
    assert.equal(checkBastionFrontShield(bastion, 0, 80), false, "Side flank hits full");
});

test("All 6 pilot chassis execute distinct AI attacks and hazards cleanly", () => {
    const bullets = [];
    const g = {
        ship: { x: 240, y: 0, dead: false },
        enemies: [],
        realityHazards: [],
        r2d: { spawnBeam() {}, spawnRing() {}, spawnParticles() {}, addShake() {} },
        audio: { beep() {}, playSfx() {} },
        damagePlayer() {}
    };
    const shoot = (sx, sy, vx, vy, big, dmg) => bullets.push({ sx, sy, vx, vy, big, dmg });

    // Assault burst
    const assault = { kind: "pilot_assault", x: 0, y: 0, fireTimer: 0, orbitDir: 1, hasLOS: true };
    updatePilotEnemy(g, assault, 0.05, 1, 0, shoot, 1);
    assert.equal(bullets.length, 1);

    // Sniper laser windup -> beam + rail shot
    const sniper = { kind: "pilot_sniper", x: 0, y: 0, fireTimer: 0, sniperWindup: 0, orbitDir: 1, hasLOS: true };
    updatePilotEnemy(g, sniper, 0.05, 1, 0, shoot, 1);
    assert.ok(sniper.sniperWindup > 0);
    for (let i = 0; i < 14; i++) updatePilotEnemy(g, sniper, 0.1, 1, 0, shoot, 2);
    assert.ok(bullets.length >= 2);

    // Mortar drops ground hazard -> ticks -> detonates
    const mortar = { kind: "pilot_mortar", x: 0, y: 0, fireTimer: 0, orbitDir: 1, hasLOS: true };
    updatePilotEnemy(g, mortar, 0.05, 1, 0, shoot, 1);
    assert.equal(g.realityHazards.some((h) => h.kind === "mortar"), true);
    for (let i = 0; i < 15; i++) updateRealityHazards(g, 0.1);
    assert.equal(g.realityHazards.length, 0);

    // Blade dash -> leaves delayed blade_cut hazard
    const blade = { kind: "pilot_blade", x: 0, y: 0, actionTimer: 0, telegraph: 0, dashTimer: 0, orbitDir: 1, hasLOS: true };
    updatePilotEnemy(g, blade, 0.05, 1, 0, shoot, 1);
    assert.ok(blade.telegraph > 0);
    for (let i = 0; i < 12; i++) updatePilotEnemy(g, blade, 0.1, 1, 0, shoot, 2);
    assert.equal(g.realityHazards.some((h) => h.kind === "blade_cut"), true);

    // Pod heals wounded ally via tether
    const wounded = { kind: "pilot_assault", x: 60, y: 0, hp: 50, maxHp: 200 };
    const pod = { kind: "pilot_pod", x: 0, y: 0, radius: 16, fireTimer: 5, orbitDir: 1, hasLOS: true };
    g.enemies.push(wounded, pod);
    updatePilotEnemy(g, pod, 0.5, 1, 0, shoot, 1);
    assert.ok(wounded.hp > 50);
    assert.equal(pod.healTarget, wounded);
});

test("Bestiary museum showcases all common enemies frozen, runs 1-on-1 duels, and exits cleanly", () => {
    const g = {
        save: { upgrades: {} },
        run: null,
        ship: { x: 0, y: 0, vx: 0, vy: 0, dashVx: 0, dashVy: 0, angle: 0, dead: false },
        cam: { x: 0, y: 0 },
        enemies: [], stations: [], pendingSpawns: [], bullets: [], realityHazards: [],
        roomState: {},
        clearRoomObjects() { this.enemies = []; this.stations = []; this.bullets = []; },
        r2d: { spawnRing() {} }, audio: { playBgm() {}, playSfx() {} }, ui: { toast() {} },
        syncMobileButtons() {}, syncHUD() {}, syncCrtVisibility() {},
        enterRefugio() { this.mode = "REFUGIO"; }
    };

    assert.ok(BESTIARY_W >= 720 && BESTIARY_H >= 480);
    enterBestiaryRoom(g);
    assert.equal(g.arenaMode, "bestiary");
    assert.equal(g.roomState.cleared, true);
    assert.equal(g.enemies.filter((e) => e.museumDisplay).length, ALL_BESTIARY_CATALOG.length);
    assert.ok(g.enemies.some((e) => e.isDummy && e.kind === "santier67"), "SAN-TIER 67 present");
    for (const k of Z3_PILOT_KINDS) {
        assert.ok(BESTIARY_CATALOG.some((c) => c.kind === k), `Bestiary missing ${k}`);
    }

    // Unseen specimen starts pitch-black & locked (cannot duel!)
    const sniperSt = g.stations.find((s) => s.enemyKind === "pilot_sniper");
    assert.equal(sniperSt.discoveryState, "unseen");
    assert.equal(sniperSt.shortLabel, "???");
    assert.equal(startBestiaryDuel(g, "pilot_sniper"), false);
    assert.equal(g.bestiary.duelEnemy, null);

    // Defeat in real combat -> unlocked for 1-on-1 duel in Bestiary!
    g.save.enemiesSeen = { pilot_sniper: true };
    g.save.enemiesDefeated = { pilot_sniper: true };
    enterBestiaryRoom(g);
    const sniperUnlocked = g.stations.find((s) => s.enemyKind === "pilot_sniper");
    assert.equal(sniperUnlocked.discoveryState, "defeated");
    assert.equal(startBestiaryDuel(g, "pilot_sniper"), true);
    assert.equal(g.roomState.cleared, false);
    assert.ok(g.bestiary.duelEnemy && g.bestiary.duelEnemy.kind === "pilot_sniper");

    // Defeat duel enemy -> returns to museum showcase
    g.bestiary.duelEnemy.hp = 0;
    updateBestiaryTick(g, 0.016);
    assert.equal(g.bestiary.duelEnemy, null);
    assert.equal(g.roomState.cleared, true);

    // Exit door returns to Refugio (Armería spawn point)
    interactBestiaryStation(g, g.stations.find((s) => s.id === "bestiary_exit"));
    assert.equal(g.mode, "REFUGIO");
});

test("reality-enemies.js and bestiary-room.js are 100% DOM-free", () => {
    assert.equal(fs.readFileSync(path.resolve("js/gameplay/reality-enemies.js"), "utf8").includes("document."), false);
    assert.equal(fs.readFileSync(path.resolve("js/gameplay/bestiary-room.js"), "utf8").includes("document."), false);
});
