import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { WEAPONS_REGISTRY, GIFT_CATALOG, UNIQUE_GIFT_IDS } from "../js/data/catalog.js";
import { WEAPON_TREES } from "../js/data/builds-core-trees.js";
import { WEAPON_MODULES, getWeaponModuleBonuses } from "../js/data/weapon-modules.js";
import { getWeaponProcCoeff } from "../js/data/status-effects.js";
import { PIXEL_PALETTE, buildPixelSpriteSvg, resolvePixelSpriteId } from "../js/data/pixel-sprites.js";
import { BOON_SPRITES } from "../js/data/sprites/boons.js";
import { GIFT_SPRITES } from "../js/data/sprites/gifts.js";
import { renderRichText, stripRichTokens } from "../js/data/rich-text.js";
import { renderM3RItemSvg } from "../js/ui/m3r-art.js";
import {
    canOfferInterceptorModuleInShop,
    generateBunkerM3RStock,
    purchaseBunkerItem,
    createBunkerShopState
} from "../js/gameplay/m3r-shop.js";
import {
    isInterceptorEquipped,
    getInterceptorSpec,
    ensureInterceptorState,
    resetInterceptorRuntime,
    updateInterceptorTick,
    triggerAphemBurst,
    applyAphemBuildup,
    fireInterceptorShot,
    fireInterceptorM2
} from "../js/gameplay/interceptor.js";
import { updateEnemies } from "../js/gameplay/enemies-ai.js";
import { damageEnemy } from "../js/gameplay/combat/damage-and-loot.js";
import { drawInterceptorShipBarrel, drawInterceptorWorldFx } from "../js/engine/render-layers/entities/interceptor-fx.js";

function makeInterceptorGame(overrides = {}) {
    const sfx = [];
    const bullets = [];
    const particles = [];
    const rings = [];
    const game = {
        mode: "COMBAT",
        arenaMode: "dungeon",
        arenaW: 600,
        arenaH: 500,
        save: {
            equippedWeapon: "interceptor",
            unlockedWeapons: ["pulse", "interceptor"],
            flores: 20,
            settings: {}
        },
        run: {
            hp: 100,
            maxHp: 100,
            gold: 600,
            damageMult: 1,
            fireRateMult: 1,
            projSpeedMult: 1,
            critChance: 0,
            spreadTighten: 1,
            offCdMult: 1,
            bonusPierce: 0,
            weaponMod: null,
            weaponModules: [],
            boonFamilies: [],
            synergies: [],
            chips: {},
            ...overrides.run
        },
        roomState: { floor: overrides.floor ?? 3, room: 1, cleared: false },
        ship: {
            x: 0, y: 0, angle: Math.PI / 2, iFrames: 0,
            fireTimer: 0, offCd: 0, defCd: 0,
            ...overrides.ship
        },
        enemies: overrides.enemies || [],
        bullets,
        activeFlares: [],
        getEquippedSkill: () => null,
        voxelMap: {
            findNearestClearSpot: (x, y) => ({ x: Math.max(-220, Math.min(220, x)), y: Math.max(-220, Math.min(220, y)) }),
            resolveCircleCollision: () => {},
            hasLineOfSight: () => true
        },
        spawnEnemyBullet: (sx, sy, vx, vy, big, dmg) => {
            bullets.push({ friendly: false, x: sx, y: sy, vx, vy, big, dmg, life: 2 });
        },
        audio: { playSfx: (n) => sfx.push(n), beep: () => {} },
        events: { emit: () => ({}) },
        r2d: {
            spawnParticles: (x, y, c) => particles.push({ x, y, c }),
            spawnRing: (x, y, c, r) => rings.push({ x, y, c, r }),
            spawnFloatText: () => {},
            spawnDirectionalBurst: () => {},
            addShake: () => {},
            addChroma: () => {},
            addCameraPunch: () => {}
        },
        _sfx: sfx,
        _rings: rings
    };
    ensureInterceptorState(game.ship);
    return game;
}

test("Nivel 5F: Interceptor catalog, gift, 16x16 sprites, rich-text, 3 Aspects & 6 Modules", () => {
    const wep = WEAPONS_REGISTRY.interceptor;
    assert.ok(wep?.isInterceptor);
    assert.equal(wep.specialUnlock, "modulo_interceptor");
    assert.equal(getWeaponProcCoeff("interceptor"), 0.24);
    assert.equal(getWeaponProcCoeff("interceptor_aphem"), 0.45);
    assert.equal(getWeaponProcCoeff("interceptor_m2"), 1.50);

    assert.ok(UNIQUE_GIFT_IDS.includes("modulo_interceptor"));
    const gift = GIFT_CATALOG.modulo_interceptor;
    assert.equal(gift.tier, "unique");
    assert.equal(gift.unique, true);
    assert.equal(resolvePixelSpriteId("modulo_interceptor"), "gift_modulo_interceptor");

    for (const [id, sp] of [["mod_interceptor", BOON_SPRITES.mod_interceptor], ["gift_modulo_interceptor", GIFT_SPRITES.gift_modulo_interceptor]]) {
        assert.ok(sp, `${id} must exist`);
        assert.equal(sp.rows.length, 16, `${id} must have 16 rows`);
        sp.rows.forEach((row, y) => {
            assert.equal(row.length, 16, `${id} row ${y} must be 16 chars`);
            for (const ch of row) assert.ok(ch === "." || ch in PIXEL_PALETTE, `${id} invalid palette char '${ch}'`);
        });
        assert.ok(buildPixelSpriteSvg(id, { size: 48 }).includes('shape-rendering="crispEdges"'));
    }

    assert.ok(renderM3RItemSvg("gift_modulo_interceptor", { size: 104 }).includes('viewBox="0 0 24 22"'));
    assert.ok(renderRichText("[modulo_interceptor] Módulo Interceptor MK. 02-B").includes("<svg"));
    assert.equal(stripRichTokens("[modulo_interceptor] Módulo Interceptor MK. 02-B"), "Módulo Interceptor MK. 02-B");

    assert.equal(WEAPON_TREES.interceptor.length, 3);
    assert.deepEqual(WEAPON_TREES.interceptor.map((a) => a.id), ["int_overdrive", "int_phantom", "int_blackout"]);
    assert.equal(WEAPON_MODULES.interceptor.length, 6);

    const modBonus = getWeaponModuleBonuses({ weaponModules: ["im_capacitor", "im_cloak"] }, "interceptor");
    assert.ok(modBonus.aphemMult > 1.2);
    assert.ok(modBonus.stealthDurBonus >= 1.0);
    assert.ok(modBonus.ambushBonus >= 0.20);

    const src = fs.readFileSync(path.resolve("js/gameplay/interceptor.js"), "utf8");
    assert.equal(/\b(document|window)\./.test(src), false, "interceptor.js must stay 100% DOM-free");
});

test("Nivel 5F: M3R Zona 3 gates «Módulo Interceptor MK. 02-B» behind «Llave Alada» with no discount", () => {
    const freshSave = { unlockedWeapons: ["pulse"], gifts: [], stats: { giftsGiven: {} }, flores: 20 };
    assert.equal(canOfferInterceptorModuleInShop(freshSave, 1), false);
    assert.equal(canOfferInterceptorModuleInShop(freshSave, 2), false);
    assert.equal(canOfferInterceptorModuleInShop(freshSave, 3), false, "Must wait until Llave Alada is owned/bought");

    const postKeySave = { unlockedWeapons: ["pulse", "saphyros"], llaveAladaBought: true, gifts: [], stats: { giftsGiven: {} }, flores: 20 };
    assert.equal(canOfferInterceptorModuleInShop(postKeySave, 3), true);

    const stock = generateBunkerM3RStock({ run: { gold: 500, hp: 100, maxHp: 100 }, save: postKeySave, zone: 3, rng: () => 0.99 });
    const modItem = stock.find((it) => it.giftId === "modulo_interceptor");
    assert.ok(modItem, "Slot 4 in Zone 3 post-Llave-Alada must offer Módulo Interceptor MK. 02-B");
    assert.equal(modItem.baseCost, 440);
    assert.equal(modItem.flowerCost, 12);
    assert.equal(modItem.isOffer, false, "Unique 1/1 relic must never be discounted");

    const shopState = createBunkerShopState({ run: { gold: 500, hp: 100, maxHp: 100 }, save: postKeySave, zone: 3, rng: () => 0.99 });
    const run = { gold: 500, hp: 100, maxHp: 100 };
    const buy = purchaseBunkerItem(shopState, 4, run, postKeySave);
    assert.equal(buy.ok, true);
    assert.equal(run.gold, 60);
    assert.equal(postKeySave.flores, 8);
    assert.equal(postKeySave.moduloInterceptorBought, true);
    assert.ok(postKeySave.gifts.includes("modulo_interceptor"));
    assert.equal(canOfferInterceptorModuleInShop(postKeySave, 3), false);
});

test("Nivel 5F: rotary minigun, A.PHEM shield-break/silence/bullet-wipe & Aspect scaling", () => {
    const g = makeInterceptorGame({ floor: 2 });
    assert.equal(isInterceptorEquipped(g), true);

    const baseSpec = getInterceptorSpec(g);
    const shot = fireInterceptorShot(g);
    assert.ok(shot?.isInterceptorShot);
    assert.equal(shot.procCoeff, 0.24);
    assert.ok(shot.dmg <= 12);

    g.run.weaponMod = "int_overdrive";
    assert.ok(getInterceptorSpec(g).fireInterval < baseSpec.fireInterval);

    g.run.weaponMod = "int_blackout";
    assert.equal(getInterceptorSpec(g).aphemRadius, 160);

    const shieldedMob = {
        kind: "chess_pawn", x: 60, y: 0, hp: 500, maxHp: 500, radius: 18,
        shielded: true, frontShield: true, shieldTimer: 4, fireTimer: 0
    };
    const boss = {
        kind: "chess_boss", bossTitle: "REY", x: 240, y: 0, hp: 900, maxHp: 900, radius: 30,
        shielded: true
    };
    g.enemies = [shieldedMob, boss];
    g.bullets.push({ friendly: false, x: 110, y: 0, vx: -100, vy: 0, life: 2 }); // inside 160px radius -> wiped
    g.bullets.push({ friendly: false, x: 350, y: 0, vx: -100, vy: 0, life: 2 }); // outside radius -> kept

    const triggered = applyAphemBuildup(g, shieldedMob, 100);
    assert.equal(triggered, true);
    assert.equal(shieldedMob.shielded, false);
    assert.equal(shieldedMob.frontShield, false);
    assert.equal(shieldedMob.shieldTimer, 0);
    assert.equal(shieldedMob.aphemSilenceTimer, 1.5);
    assert.equal(shieldedMob.aphemBuild, 0);
    assert.ok(shieldedMob.hp < 500, "A.PHEM burst must deal electromagnetic damage");
    assert.equal(g.bullets.filter((b) => !b.friendly).length, 1, "Enemy bullet inside A.PHEM radius must be wiped");
    assert.ok(g._sfx.includes("aphem_burst"));

    triggerAphemBurst(g, boss);
    assert.equal(boss.aphemSilenceTimer, 1.0, "Boss silence duration must be capped at 1.0s");
});

test("Nivel 5F: M2 «Viraje 02-B» close 180° flip, backstab vuln & far stealth + 1.0s ambush buff", () => {
    const mob = { kind: "chess_pawn", x: 110, y: 0, hp: 500, maxHp: 500, radius: 18, fireTimer: 0, actionTimer: 2, hasLOS: true };
    const boss = { kind: "chess_boss", bossTitle: "REY", x: 140, y: 0, hp: 1000, maxHp: 1000, radius: 28 };
    const gClose = makeInterceptorGame({ enemies: [mob] });
    const resFlip = fireInterceptorM2(gClose);
    assert.equal(resFlip.ok, true);
    assert.equal(resFlip.mode, "flip");
    assert.ok(gClose.ship.x > mob.x, "Flip must place ship behind target");
    assert.ok(gClose.ship.iFrames >= 0.38);
    assert.equal(gClose.ship.interceptorAfterimages.length, 1);
    assert.equal(mob.aphemSlowTimer, 1.4);
    assert.equal(mob.aphemBackstabVuln, 1.4);
    assert.equal(mob.aphemBuild, 45);
    assert.ok(gClose._sfx.includes("interceptor_flip"));

    // Verify backstab vulnerability (+35%) boosts damageEnemy
    const beforeHp = mob.hp;
    damageEnemy(gClose, mob, 100, false, 1, 0);
    assert.equal(beforeHp - mob.hp, 135);

    // Boss gets shorter slow-mo (0.45s) + 2.5s ICD
    const gBoss = makeInterceptorGame({ enemies: [boss] });
    fireInterceptorM2(gBoss);
    assert.equal(boss.aphemSlowTimer, 0.45);
    assert.equal(boss.aphemBackstabIcd, 2.5);
    boss.aphemSlowTimer = 0;
    resetInterceptorRuntime(gBoss.ship);
    fireInterceptorM2(gBoss);
    assert.equal(boss.aphemSlowTimer, 0, "Boss slow-mo must respect 2.5s ICD");

    // Far M2 activates stealth; enemies lose lock; first shot breaks stealth and arms 1.0s ambush buff!
    const farMob = { kind: "chess_pawn", x: 320, y: 0, hp: 300, maxHp: 300, radius: 18, fireTimer: 0, actionTimer: 2 };
    const gFar = makeInterceptorGame({ enemies: [farMob] });
    const resStealth = fireInterceptorM2(gFar);
    assert.equal(resStealth.ok, true);
    assert.equal(resStealth.mode, "stealth");
    assert.ok(gFar.ship.stealthTimer > 3.0);
    assert.equal(gFar.ship.ambushReady, true);

    updateEnemies(gFar, 0.1, 1.0);
    assert.equal(farMob.hasLOS, false, "Stealth must break non-boss targeting");
    assert.equal(gFar.bullets.filter((b) => !b.friendly).length, 0);

    const ambushShot = fireInterceptorShot(gFar);
    assert.equal(gFar.ship.stealthTimer, 0, "First attack breaks stealth immediately");
    assert.equal(gFar.ship.ambushBuffTimer, 1.0, "First attack arms full 1.0s ambush buff");
    const postAmbushShot = fireInterceptorShot(gFar);
    assert.ok(ambushShot.dmg >= 9 && postAmbushShot.dmg >= 9, "Ambush buff boosts shots during the full 1.0s window");

    updateInterceptorTick(gFar, 1.05);
    assert.equal(gFar.ship.ambushBuffTimer, 0);
    const plainShot = fireInterceptorShot(gFar);
    assert.ok(plainShot.dmg < postAmbushShot.dmg, "Damage returns to baseline after 1.0s ambush window expires");
});

test("Nivel 5F: interceptor-fx renderer keeps save/restore balanced", () => {
    let depth = 0;
    const noop = () => {};
    const ctx = {
        save: () => { depth++; },
        restore: () => { depth--; },
        translate: noop, rotate: noop, scale: noop,
        beginPath: noop, closePath: noop, moveTo: noop, lineTo: noop, arc: noop,
        fill: noop, stroke: noop, fillRect: noop, strokeRect: noop, setLineDash: noop,
        fillStyle: "", strokeStyle: "", lineWidth: 1, globalAlpha: 1
    };
    const ship = ensureInterceptorState({
        x: 0, y: 0, angle: 0, interceptorSpin: 0.9, stealthTimer: 1.5,
        interceptorAfterimages: [{ x: -40, y: 0, angle: 0, life: 0.2, maxLife: 0.34 }],
        aphemRings: [{ x: 30, y: 0, r: 110, t: 0.1, dur: 0.42 }]
    });
    const enemies = [{ x: 50, y: 0, radius: 18, hp: 100, aphemBuild: 55, aphemSlowTimer: 0.5, aphemSilenceTimer: 0.8 }];
    drawInterceptorShipBarrel(ctx, ship, 2.0, "interceptor");
    drawInterceptorWorldFx(ctx, ship, enemies, 2.0, "interceptor");
    assert.equal(depth, 0, "Renderer save/restore must be balanced");
});
