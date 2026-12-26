import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { HP_PER_HEART } from "../js/data/enemies-config.js";
import { EventBus } from "../js/core/event-bus.js";
import { startMinigameRoom, updateMinigame } from "../js/gameplay/minigame.js";
import { updateBullets } from "../js/gameplay/projectiles.js";
import { onRoomCleared } from "../js/gameplay/combat.js";

function installMemoryStorage() {
    const store = new Map();
    globalThis.localStorage = {
        getItem: (k) => (store.has(k) ? store.get(k) : null),
        setItem: (k, v) => { store.set(k, String(v)); },
        removeItem: (k) => { store.delete(k); },
        clear: () => { store.clear(); }
    };
    return store;
}

function makeMinigameHost({ equippedSkill = null, tookDamage = false } = {}) {
    const sfx = [];
    const bgms = [];
    const toasts = [];
    let clearedCalls = 0;

    const g = {
        mode: "COMBAT",
        arenaMode: "combat",
        save: {
            flores: 2,
            equippedWeapon: "pulse",
            equippedSkill,
            stats: { minigamesCleared: 0 }
        },
        run: {
            hp: 60,
            maxHp: 80,
            gold: 10,
            goldGainMult: 1,
            pactRewardMult: 1,
            offCdMult: 1,
            defCdMult: 1,
            tookDamage,
            minigameDoneThisRun: false
        },
        ship: {
            x: -360,
            y: 0,
            vx: 0,
            vy: 0,
            dashVx: 0,
            dashVy: 0,
            angle: Math.PI / 2,
            iFrames: 0,
            shieldTimer: 0,
            offCd: 0,
            defCd: 0
        },
        cam: { x: 0, y: 0 },
        enemies: [],
        bullets: [],
        roomProps: [],
        stations: [],
        events: new EventBus(),
        getEquippedSkill() {
            return this.save.equippedSkill;
        },
        handleBrokenLamps() {},
        spawnEnemyBullet() {},
        damagePlayer(_src, dmg) {
            this.run.hp = Math.max(0, this.run.hp - dmg * HP_PER_HEART);
            this.run.tookDamage = true;
        },
        onRoomCleared() {
            clearedCalls += 1;
            onRoomCleared(this);
        },
        syncMobileButtons() {},
        syncHUD() {},
        syncCrtVisibility() {},
        r2d: {
            spawnParticles() {},
            spawnRing() {},
            spawnFloatText() {},
            addShake() {}
        },
        audio: {
            playSfx(k) { sfx.push(k); },
            playBgm(k) { bgms.push(k); },
            beep() {}
        },
        ui: {
            toast(msg) { toasts.push(msg); }
        },
        _sfx: sfx,
        _bgms: bgms,
        _toasts: toasts,
        get _clearedCalls() { return clearedCalls; }
    };
    return g;
}

test("startMinigameRoom handles null equippedSkill, preserves perfectRun despite prior tookDamage, and stores continuation", () => {
    installMemoryStorage();
    const g = makeMinigameHost({ equippedSkill: null, tookDamage: true });
    const cont = { mode: "theater", actNum: 2 };

    startMinigameRoom(g, 2, 2, cont);

    assert.equal(g.arenaMode, "minigame");
    assert.equal(g.roomState.isMinigame, true);
    assert.equal(g.run.minigameDoneThisRun, true);
    assert.ok(Number.isFinite(g.ship.offCd), `Expected finite ship.offCd, got ${g.ship.offCd}`);
    assert.ok(Number.isFinite(g.ship.defCd), `Expected finite ship.defCd, got ${g.ship.defCd}`);
    assert.equal(g.minigame.perfectRun, true, "Prior tookDamage must not taint minigame perfectRun");
    assert.deepEqual(g.minigame.continuation, cont);
    assert.ok(Array.isArray(g.minigame.orbs));
});

test("updateMinigame scales mg_drone with HP_PER_HEART, spawns & collects orbs, tracks perfectRun, and awards completion loot", () => {
    installMemoryStorage();
    const g = makeMinigameHost({ equippedSkill: "railgun", tookDamage: true });
    const cont = { mode: "reality", partNum: 2 };
    startMinigameRoom(g, 2, 2, cont);

    // Step until obstacle + orb + mg_drone spawn
    for (let i = 0; i < 6; i++) {
        updateMinigame(g, 0.35, i * 0.35);
    }

    assert.ok(g.enemies.length >= 1, "Expected mg_drone spawn");
    const drone = g.enemies.find((e) => e.kind === "mg_drone");
    assert.ok(drone, "Expected mg_drone enemy");
    assert.ok(drone.hp >= HP_PER_HEART, `Expected HP_PER_HEART-scaled mg_drone HP (>= ${HP_PER_HEART}), got ${drone.hp}`);

    assert.ok(g.minigame.obstacles.length >= 1, "Expected obstacle spawn");
    const ob = g.minigame.obstacles[0];
    assert.ok(Number.isFinite(ob.topHp) && ob.topHp > 0);
    assert.ok(Number.isFinite(ob.botHp) && ob.botHp > 0);
    assert.ok(g.minigame.orbs.length >= 1, "Expected collectible orb inside obstacle gap");
    assert.equal(g.minigame.orbs[0].y, ob.gapY);

    // Move orb onto ship to verify pickup
    const orb = g.minigame.orbs[0];
    orb.x = g.ship.x + g.minigame.scrollSpeed * 0.05;
    orb.y = g.ship.y;
    const goldBeforeOrb = g.run.gold;
    updateMinigame(g, 0.05, 3.0);
    assert.equal(g.minigame.orbsCollected, 1);
    assert.ok(g.run.gold > goldBeforeOrb, "Collecting Data Orb must award Gold");
    assert.ok(g._sfx.includes("minigame_orb"));
    assert.equal(g.minigame.perfectRun, true);

    // Taking HP loss during minigame flips perfectRun to false
    g.run.hp -= 20;
    updateMinigame(g, 0.05, 3.1);
    assert.equal(g.minigame.perfectRun, false);

    // Complete minigame -> grants Flower + Gold + minigame_clear + minigamesCleared + onRoomCleared portal
    const floresBefore = g.save.flores;
    const goldBeforeClear = g.run.gold;
    g.minigame.elapsed = g.minigame.duration;
    updateMinigame(g, 0.05, 22.0);
    assert.equal(g.save.stats.minigamesCleared, 1);
    assert.ok(g.save.flores > floresBefore, "Completion should grant Flower loot");
    assert.ok(g.run.gold > goldBeforeClear, "Completion should grant bonus Gold");
    assert.ok(g._sfx.includes("minigame_clear"));
    assert.equal(g._clearedCalls, 1);
    assert.equal(g.roomState.cleared, true);

    const exitPortal = g.stations.find((s) => s.id === "minigame_exit");
    assert.ok(exitPortal, "onRoomCleared must spawn minigame_exit portal");
    assert.equal(exitPortal.propKind, "portal");
    assert.deepEqual(exitPortal.continuation, cont);
});

test("Friendly bullets and Boomerang Lanza damage and break minigame obstacle pillars", () => {
    installMemoryStorage();
    const g = makeMinigameHost({ equippedSkill: null });
    startMinigameRoom(g, 2, 1, { mode: "dungeon", nextFloor: 2, nextRoom: 2, isBoss: false, reward: "boon" });

    const ob = {
        x: 0,
        w: 44,
        gapY: 0,
        gapH: 140,
        topHp: 50,
        maxTopHp: 50,
        botHp: 50,
        maxBotHp: 50,
        brokenTop: false,
        brokenBottom: false
    };
    g.minigame.obstacles.push(ob);

    // 1. Standard bullet hits top pillar (y = -130 < gapTop = -70)
    g.bullets.push({
        friendly: true,
        weaponId: "pulse",
        x: -2,
        y: -130,
        vx: 500,
        vy: 0,
        speed: 500,
        dmg: 30,
        radius: 5,
        pierceLeft: 0,
        life: 1
    });
    updateBullets(g, 0.01);
    assert.equal(ob.topHp, 20);
    assert.equal(ob.brokenTop, false);

    // Second shot shatters top pillar
    g.bullets.push({
        friendly: true,
        weaponId: "pulse",
        x: -2,
        y: -130,
        vx: 500,
        vy: 0,
        speed: 500,
        dmg: 25,
        radius: 5,
        pierceLeft: 0,
        life: 1
    });
    updateBullets(g, 0.01);
    assert.equal(ob.brokenTop, true);
    assert.ok(g._sfx.includes("boom"));

    // 2. Boomerang Lanza hits bottom pillar (y = 130 > gapBot = 70), flips phase="return", and shatters it
    const lance = {
        friendly: true,
        isLance: true,
        weaponId: "lance",
        phase: "out",
        fastReturn: false,
        x: -4,
        y: 130,
        vx: 600,
        vy: 0,
        speed: 600,
        distTraveled: 0,
        maxRange: 500,
        homingRate: 0,
        dmg: 60,
        radius: 7,
        pierceLeft: 99,
        hitIdsOut: new Set(),
        hitIdsBack: new Set(),
        life: 5
    };
    g.bullets.push(lance);
    updateBullets(g, 0.01);
    assert.equal(lance.phase, "return", "Hitting minigame pillar must bounce Boomerang Lanza to return phase");
    assert.equal(ob.brokenBottom, true, "Boomerang Lanza must damage & break bottom pillar");
});

test("js/gameplay/minigame.js stays 100% DOM-free", () => {
    const src = fs.readFileSync(path.resolve("js/gameplay/minigame.js"), "utf8");
    assert.equal(/\bdocument\./.test(src), false, "minigame.js must not reference document.");
    assert.equal(/\bwindow\./.test(src), false, "minigame.js must not reference window.");
});
