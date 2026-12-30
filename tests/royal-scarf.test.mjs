import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { WEAPONS_REGISTRY } from "../js/data/catalog.js";
import { WEAPON_TREES } from "../js/data/builds.js";
import {
    isScarfEquipped,
    getScarfMaxCharges,
    getScarfPerfectWindow,
    ensureScarfState,
    updateScarfPhysics,
    startScarfParry,
    tryScarfInterceptHit,
    handleScarfPress,
    handleScarfPrimaryPress,
    handleScarfParryPress,
    handleScarfRelease,
    updateScarfWeapon,
    fireRoyalRelease
} from "../js/gameplay/royal-scarf.js";

function makeMockGame(overrides = {}) {
    const sfx = [];
    const ship = {
        x: 100, y: 100, vx: 0, vy: 0, dashVx: 0, dashVy: 0, angle: 0,
        scaleX: 1, scaleY: 1, iFrames: 0, shieldTimer: 0
    };
    ensureScarfState(ship);
    const events = { emitted: [], emit(name, payload) { this.emitted.push({ name, payload }); return payload || {}; } };
    return {
        save: { equippedWeapon: "scarf", unlockedWeapons: ["pulse", "scarf"], settings: { haptics: false } },
        run: { damageMult: 1, fireRateMult: 1, projSpeedMult: 1, accuracyFactor: 1, bonusProjectiles: 0, weaponMod: null },
        ship,
        enemies: [],
        bullets: [],
        arenaMode: "combat",
        hitStop: 0,
        sfx,
        events,
        audio: { playSfx: (n, o) => sfx.push({ name: n, opts: o }), beep() {} },
        getEquippedSkill: () => "dash",
        r2d: {
            addShake() {}, addCameraPunch() {}, addChroma() {}, addFlash() {},
            spawnRing() {}, spawnParticles() {}, spawnDirectionalBurst() {}, spawnFloatText() {}
        },
        ...overrides
    };
}

test("Bufanda Real registry, build branches, and DOM-free rule", () => {
    assert.ok(WEAPONS_REGISTRY.scarf?.isScarf);
    assert.equal(WEAPON_TREES.scarf?.length, 3);
    const src = fs.readFileSync(path.resolve("js/gameplay/royal-scarf.js"), "utf8");
    assert.equal(src.includes("document."), false);
    assert.equal(src.includes("window."), false);
});

test("Scarf wind physics trail billows smoothly and snaps back on teleport", () => {
    const g = makeMockGame();
    updateScarfPhysics(g.ship, 0.016, 1.0);
    assert.equal(g.ship.scarfNodes.length, 10);
    assert.equal(g.ship.scarfAltNodes.length, 6);
    const x1Before = g.ship.scarfNodes[5].x;
    for (let i = 0; i < 20; i++) updateScarfPhysics(g.ship, 0.032, 1.0 + i * 0.032);
    assert.notEqual(g.ship.scarfNodes[5].x, x1Before, "Scarf should billow in lunar wind over time");

    // Teleport reset
    g.ship.x = 600; g.ship.y = 500;
    updateScarfPhysics(g.ship, 0.016, 2.0);
    assert.ok(Math.hypot(g.ship.scarfNodes[1].x - g.ship.x, g.ship.scarfNodes[1].y - g.ship.y) < 30);
});

test("Parry Perfect resets cooldown, accumulates charges, and reflects bullets", () => {
    const g = makeMockGame();
    assert.equal(isScarfEquipped(g), true);
    assert.equal(startScarfParry(g), true);
    const bullet = { friendly: false, x: 100, y: 80, vx: 0, vy: 200, dmg: 20, life: 1 };
    g.bullets.push(bullet);

    const res = tryScarfInterceptHit(g, { heavy: false, bullet });
    assert.equal(res?.blocked, true);
    assert.equal(res?.perfect, true);
    assert.equal(g.ship.scarfParryCd, 0, "Perfect parry must reset cooldown instantly");
    assert.equal(g.ship.scarfCharges, 1);
    assert.equal(bullet.friendly, true, "Perfect parry should reflect enemy bullet");

    // Anti-mash grace prevents accidental charge dump immediately after perfect parry; M2 re-enters parry cleanly!
    assert.equal(handleScarfPrimaryPress(g), false);
    assert.equal(g.ship.scarfCharges, 1);
    assert.equal(handleScarfParryPress(g), true);
    assert.ok(g.ship.scarfParryTimer > 0);
});

test("Normal block sets cooldown, Bastion grants shield pulse, and whiff triggers cooldown", () => {
    const g = makeMockGame();
    g.run.weaponMod = "scarf_bastion";
    assert.equal(getScarfPerfectWindow(g), 0.22);

    startScarfParry(g);
    g.ship.scarfParryElapsed = 0.24; // Past perfect window -> normal block
    const res = tryScarfInterceptHit(g, { heavy: false });
    assert.equal(res?.perfect, false);
    assert.ok(g.ship.scarfParryCd > 0);
    assert.ok(g.ship.shieldTimer > 0, "Bastion should grant brief shield on normal block");

    // Whiff closes parry with cooldown and resets combo
    g.ship.scarfParryCd = 0;
    g.ship.scarfCombo = 4;
    startScarfParry(g);
    updateScarfWeapon(g, 0.5);
    assert.ok(g.ship.scarfParryCd > 0);
    assert.equal(g.ship.scarfCombo, 0);
    assert.ok(g.sfx.some((s) => s.name === "scarf_whiff"));
});

test("Attacking outside parry (or holding) unleashes Royal Release, shatters bullets & scales damage", () => {
    const g = makeMockGame();
    g.run.weaponMod = "scarf_judgment";
    assert.equal(getScarfMaxCharges(g), 7);

    // Fill to MAX (7)
    g.ship.scarfCharges = 7;
    g.ship.scarfParryTimer = 0;
    g.ship.scarfParryCd = 0.25;
    g.ship.scarfPostParryGrace = 0;
    g.ship.angle = 0; // aiming up (0, -1)

    const enemy = { x: 100, y: 10, hp: 900, maxHp: 900, radius: 18, kbX: 0, kbY: 0, stunTimer: 0 };
    const foeBullet = { friendly: false, x: 100, y: 20, radius: 4 };
    g.enemies.push(enemy);
    g.bullets.push(foeBullet);

    assert.equal(handleScarfPress(g), true);
    assert.equal(g.ship.scarfCharges, 0);
    assert.ok(enemy.hp < 400, `MAX Judgment release should deal huge burst damage, enemy HP left: ${enemy.hp}`);
    assert.equal(g.bullets.length, 0, "Royal Release should shatter enemy bullets inside cone");
    assert.ok(g.ship.scarfReleaseFx.length === 1 && g.ship.scarfReleaseFx[0].isMax);
    assert.ok(g.sfx.some((s) => s.name === "scarf_release" && s.opts?.isMax));

    // Holding past threshold also releases cleanly
    g.ship.scarfCharges = 2;
    g.ship.scarfParryCd = 0;
    g.ship.scarfHolding = true;
    g.ship.scarfHoldTime = 0.35;
    assert.equal(handleScarfRelease(g), true);
    assert.equal(g.ship.scarfCharges, 0);

    // Cannot fire release with 0 charges
    assert.equal(fireRoyalRelease(g), false);
});
