import test from "node:test";
import assert from "node:assert/strict";
import { WEAPONS_REGISTRY } from "../js/data/catalog.js";
import {
    applyBleedBuildup, applyEnemyHack, throwChargedLance,
    firePodVolley, fireKatanaSlash, updatePrimaryWeaponInput
} from "../js/gameplay/weapons.js";
import { updateBullets } from "../js/gameplay/projectiles.js";
import { hitDeuxEchoPods } from "../js/gameplay/deux-boss/arena.js";

function makeTestGame(weaponId = "lance", extraRun = {}) {
    const floatTexts = [];
    const rings = [];
    const g = {
        mode: "COMBAT",
        arenaMode: "combat",
        arenaW: 600,
        arenaH: 400,
        save: { equippedWeapon: weaponId, unlockedSkills: [] },
        run: { damageMult: 1, projSpeedMult: 1, fireRateMult: 1, bonusProjectiles: 0, bonusPierce: 0, boons: [], ...extraRun },
        ship: { x: 0, y: 0, angle: Math.PI / 2, fireTimer: 0, scaleX: 1, scaleY: 1, offCd: 0 },
        pod: { x: 24, y: -12, recoil: 0 },
        bullets: [],
        enemies: [],
        roomProps: [],
        roomState: { floor: 1, room: 1 },
        voxelMap: { isSolidWorld: () => false, damageRadius: () => 0, checkBrokenLamps: () => [], findNearestClearSpot: (x, y) => ({ x, y }) },
        handleBrokenLamps: () => {},
        getEquippedSkill: () => null,
        hitStop: 0,
        isFiringPrimary: true,
        r2d: {
            addCameraPunch() {},
            addShake() {},
            addChroma() {},
            spawnParticles() {},
            spawnDirectionalBurst() {},
            spawnSlashArc() {},
            spawnRing(x, y, c, r) { rings.push({ x, y, c, r }); },
            spawnFloatText(x, y, txt, c) { floatTexts.push({ txt, c }); }
        },
        audio: { playSfx() {}, beep() {} },
        events: { emit: (_ev, p) => p || {} },
        _rings: rings,
        _floats: floatTexts
    };
    return g;
}

test("Reworked Lanza del Augurio spawns 1 giant trident, bleeds proportional to HP/dmg, and detonates marked foes", () => {
    assert.equal(WEAPONS_REGISTRY.lance.pellets, 1);
    assert.ok(WEAPONS_REGISTRY.lance.chargeTime >= 0.9);
    assert.ok(WEAPONS_REGISTRY.lance.radius >= 13);
    assert.ok(WEAPONS_REGISTRY.lance.damage >= 48 && WEAPONS_REGISTRY.lance.damage <= 60, `Expected rebalanced lance damage, got ${WEAPONS_REGISTRY.lance.damage}`);

    const g = makeTestGame("lance", { bonusProjectiles: 3 });
    throwChargedLance(g, 1.0);
    assert.equal(g.bullets.length, 1, "Always 1 single colossal trident");
    const lance = g.bullets[0];
    assert.ok(lance.dmg >= 150 && lance.dmg <= 210, `Expected rebalanced charged damage, got ${lance.dmg}`);

    // Already active lance prevents firing a second simultaneous lance
    updatePrimaryWeaponInput(g, 0.5);
    assert.equal(g.bullets.filter((b) => b.isLance).length, 1);

    // Bleed resistance scales with maxHP (tank harder to bleed than fragile enemy)
    const fragile = { x: 40, y: 0, hp: 100, maxHp: 100, radius: 16 };
    const tank = { x: 100, y: 0, hp: 1000, maxHp: 1000, radius: 22 };
    assert.equal(applyBleedBuildup(g, tank, 150, 100), false);
    assert.ok(tank.bleedBuild > 0 && tank.bleedMax > tank.bleedBuild, "Tank stores visible bleed bar progress");
    assert.equal(applyBleedBuildup(g, fragile, 150, 100), true);
    assert.ok(g._floats.some((f) => f.txt.includes("HEMORRAGIA")));

    // Campaign bosses have a capped bleed threshold so Hemorragia is genuinely achievable on huge HP pools!
    const boss = { kind: "deux_boss", x: 150, y: 0, hp: 26000, maxHp: 26000, radius: 28, bossTitle: "DEUX" };
    assert.equal(applyBleedBuildup(g, boss, 300, 120), false);
    assert.ok(boss.bleedMax <= 500, `Boss bleed threshold should be capped fairly, got ${boss.bleedMax}`);
    assert.equal(applyBleedBuildup(g, boss, 220, 120), true);

    // Detonation hits BOTH the impact point and marked pierced enemies
    g.enemies = [
        { x: 60, y: 0, hp: 800, maxHp: 800, radius: 20, marked: false },
        { x: 240, y: 0, hp: 800, maxHp: 800, radius: 20 }
    ];
    lance.x = 40; lance.y = 0; lance.vx = 1800; lance.vy = 0;
    lance.pierceLeft = 1; lance.maxRange = 200; lance.distTraveled = 0;
    updateBullets(g, 0.02); // Hits first enemy, marks it, keeps flying
    assert.equal(lance.markedEnemies.size, 1);
    g.voxelMap.isSolidWorld = () => true;
    updateBullets(g, 0.02); // Hits wall -> detonates impact + marked enemy!
    assert.equal(g.bullets.length, 0);
    assert.ok(g._rings.length >= 2, "Expected impact detonation ring + marked enemy ring");
});

test("Pod 9J uses 150% maxHP hack resistance and converts extra projectiles into rapid single shots", () => {
    const g = makeTestGame("pod", { bonusProjectiles: 2, weaponMod: "pod_swarm" });
    firePodVolley(g);
    assert.equal(g.bullets.length, 1, "Pod fires 1 sleek shot at a time, never shotgun waves");

    // Verify faster fire rate when bonusProjectiles / pod_swarm are active
    const gSlow = makeTestGame("pod", { bonusProjectiles: 0 });
    gSlow.isFiringPrimary = true; gSlow.ship.fireTimer = 0;
    updatePrimaryWeaponInput(gSlow, 0.016);
    g.isFiringPrimary = true; g.ship.fireTimer = 0;
    updatePrimaryWeaponInput(g, 0.016);
    assert.ok(g.ship.fireTimer < gSlow.ship.fireTimer * 0.5, "Extra projectiles speed up Pod cadence");

    // 150% base HP hack resistance check
    const target = { x: 0, y: 0, hp: 200, maxHp: 200, radius: 16, displayName: "BOT" };
    applyEnemyHack(g, target, 150); // 150 / (200 * 1.5 = 300) -> 50%
    assert.equal(target.hackPct, 50);
    assert.ok(!target.isAlly);
    applyEnemyHack(g, target, 150); // 300 / 300 -> 100%!
    assert.equal(target.isAlly, true);
});

test("Deux Echo Pods are reliably hit by bullets, katana slashes and generous radius", () => {
    const g = makeTestGame("katana");
    g.arenaMode = "deux";
    g.deux = {
        echoPods: [
            { x: 55, y: 0, hp: 30, maxHp: 30, radius: 14 },
            { x: 300, y: 300, hp: 40, maxHp: 40, radius: 14 }
        ]
    };
    fireKatanaSlash(g);
    assert.equal(g.deux.echoPods.length, 1, "Katana slash cleaves nearby Echo Pod");

    // Generous hitbox hits slightly bobbing pod
    assert.equal(hitDeuxEchoPods(g, g.deux, 300, 320, 4, 40), true);
    assert.equal(g.deux.echoPods.length, 0);
});
