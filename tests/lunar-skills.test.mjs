import test from "node:test";
import assert from "node:assert/strict";

import { SKILLS_REGISTRY, SKILL_COOLDOWNS } from "../js/data/catalog.js";
import { RARITIES, SKILL_TREES, rollBoonChoices, applyBoonChoice } from "../js/data/builds.js";
import { EventBus } from "../js/core/event-bus.js";
import {
    fireEquippedSkill,
    beginGreatswordCharge,
    unleashGreatswordSlash,
    updateGreatswordSkill
} from "../js/gameplay/skills.js";
import { getEffectiveFireRateMult } from "../js/gameplay/weapons.js";
import { updateBullets } from "../js/gameplay/projectiles.js";
import { damageEnemy, updateCombatTick } from "../js/gameplay/combat.js";

function makeCombatGame(skillId = "railgun", skillMod = null, extraRun = {}) {
    const events = new EventBus();
    const beams = [];
    const sfx = [];
    const g = {
        mode: "COMBAT",
        arenaMode: "combat",
        arenaW: 640,
        arenaH: 400,
        save: {
            equippedWeapon: "pulse",
            equippedSkill: skillId,
            stats: {}
        },
        run: {
            hp: 60,
            maxHp: 100,
            damageMult: 1,
            fireRateMult: 1,
            offCdMult: 1,
            defCdMult: 1,
            railDmgMult: 1,
            shieldDurBonus: 0,
            projSpeedMult: 1,
            moveSpeed: 315,
            critChance: 0,
            voltChainRank: 0,
            shieldReflectBuff: 0,
            empMendUsedRoom: null,
            weaponMod: null,
            skillMod,
            boonFamilies: [],
            synergies: [],
            boons: [],
            ...extraRun
        },
        ship: {
            x: 0,
            y: 0,
            vx: 0,
            vy: 0,
            angle: 0, // Facing up (dx = 0, dy = -1)
            offCd: 0,
            defCd: 0,
            offBuffer: 0,
            shieldTimer: 0,
            iFrames: 0,
            dashVx: 0,
            dashVy: 0,
            scaleX: 1,
            scaleY: 1,
            fireTimer: 0,
            gsCharging: false,
            gsCharge: 0
        },
        cam: { x: 0, y: 0 },
        roomState: {
            floor: 1,
            room: 1,
            cleared: false,
            isMinigame: false,
            wave: 1,
            maxWaves: 1
        },
        dungeon: { zone: 1, level: 1, activeRoomId: "rm_1", rooms: { rm_1: { id: "rm_1", type: "combat", neighbors: {} } } },
        enemies: [],
        bullets: [],
        roomProps: [],
        pendingSpawns: [],
        stations: [],
        activeFlares: [],
        delayedSlashes: [],
        radarPings: [],
        chronoTimer: 0,
        isFiringPrimary: false,
        isHoldingSkill: false,
        events,
        getEquippedSkill() {
            return this.save.equippedSkill;
        },
        getMoveVector() {
            return { x: 1, y: 0 };
        },
        handleBrokenLamps() {},
        syncHUD() {},
        damageEnemy(e, amt, isCrit, dx, dy) {
            damageEnemy(this, e, amt, isCrit, dx, dy);
        },
        damagePlayer() {},
        spawnEnemyBullet() {},
        voxelMap: {
            lamps: [],
            revealLight() {},
            carveBeamLine: () => ({ destroyed: 0, brokenLamps: [] }),
            damageRadius: () => 0,
            checkBrokenLamps: () => [],
            isSolidWorld: () => false,
            findNearestClearSpot: (x, y) => ({ x, y }),
            resolveCircleCollision() {},
            hasLineOfSight: () => true,
            checkSecretAlcoveOpened: () => false
        },
        r2d: {
            spawnBeam(x1, y1, x2, y2, color) {
                beams.push({ x1, y1, x2, y2, color });
            },
            spawnRing() {},
            spawnParticles() {},
            spawnSlashArc() {},
            spawnShipPixelShard() {},
            spawnFloatText() {},
            spawnDirectionalBurst() {},
            addCameraPunch() {},
            addShake() {},
            addChroma() {},
            addFlash() {}
        },
        audio: {
            playSfx(k) { sfx.push(k); },
            beep() {}
        },
        _beams: beams,
        _sfx: sfx
    };
    return g;
}

function makeEnemy(id, x, y, hp = 500, extra = {}) {
    return {
        id,
        kind: "chess_pawn",
        x,
        y,
        radius: 16,
        hp,
        maxHp: hp,
        hitFlash: 0,
        squashX: 1,
        squashY: 1,
        kbX: 0,
        kbY: 0,
        jumpOffset: 0,
        ...extra
    };
}

function makeIgnoredFoes(x = 20, y = -60) {
    return [
        makeEnemy("ally", -x, -y, 500, { isAlly: true }),
        makeEnemy("museum", x, y, 500, { museumDisplay: true }),
        makeEnemy("broken", x, y, 500, { broken: true }),
        makeEnemy("dying", x, y, 500, { dying: true }),
        makeEnemy("invuln", x, y, 500, { invuln: true })
    ];
}

test("RARITIES.lunar exists and SKILL_TREES covers all 6 auxiliary skills plus Paso (dash) constellation with 2 branches each", () => {
    assert.ok(RARITIES.lunar && RARITIES.lunar.id === "lunar");
    const skillIds = Object.keys(SKILLS_REGISTRY);
    assert.deepEqual(skillIds.sort(), ["chrono", "emp", "flare", "greatsword", "railgun", "shield"]);

    const expectedMods = {
        dash: ["dash_afterimage", "dash_phase"],
        railgun: ["rail_wide", "rail_echo"],
        shield: ["shield_nova", "shield_reflect"],
        flare: ["flare_solar", "flare_double"],
        greatsword: ["gs_shockwave", "gs_quick"],
        emp: ["emp_overcharge", "emp_mend"],
        chrono: ["chrono_warp", "chrono_shatter"]
    };

    for (const sk of [...skillIds, "dash"]) {
        const tree = SKILL_TREES[sk];
        assert.ok(Array.isArray(tree), `Missing SKILL_TREES[${sk}]`);
        assert.equal(tree.length, 2, `Expected 2 lunar branches for ${sk}`);
        assert.deepEqual(tree.map((m) => m.id).sort(), [...expectedMods[sk]].sort());
        for (const mod of tree) {
            assert.equal(mod.skillId, sk);
            assert.equal(typeof mod.apply, "function");
        }
    }
});

test("rollBoonChoices advances 5-node lunar constellation and keeps 4-arg backwards compatibility", () => {
    const baseRun = {
        damageMult: 1, fireRateMult: 1, offCdMult: 1, defCdMult: 1,
        moveSpeed: 315, maxHp: 60, hp: 60, weaponMod: "pulse_calib", skillMod: null, boons: []
    };

    // 4-arg backwards compatibility: omits lunar upgrades when equippedSkill is not supplied
    const fourArgPicks = rollBoonChoices({ ...baseRun, weaponMod: null }, "pulse", 3, () => 0.1);
    assert.equal(fourArgPicks.length, 3);
    assert.ok(!fourArgPicks.some((p) => p.kind === "lunar"), "4-arg callers should not receive lunar picks");

    // 1. Root node first
    const picksRoot = rollBoonChoices(baseRun, "pulse", 3, () => 0.1, "railgun");
    const rootNode = picksRoot.find((p) => p.kind === "lunar");
    assert.equal(rootNode?.id, "railgun_root");
    applyBoonChoice(baseRun, {}, rootNode);
    assert.ok(baseRun.boons.some((b) => b.startsWith("☾ ")));

    // 2. Branch A/B (legacy SKILL_TREES ID sets run.skillMod!)
    const picksBranch = rollBoonChoices(baseRun, "pulse", 3, () => 0.1, "railgun");
    const branchNode = picksBranch.find((p) => p.kind === "lunar");
    assert.ok(branchNode && SKILL_TREES.railgun.some((m) => m.id === branchNode.id));
    applyBoonChoice(baseRun, {}, branchNode);
    assert.equal(baseRun.skillMod, branchNode.id);

    // 3. Conduit -> 4. Core -> 5. Seal -> 6. Catalyst -> 7. Apex -> exits pool
    const condNode = rollBoonChoices(baseRun, "pulse", 3, () => 0.1, "railgun").find((p) => p.kind === "lunar");
    assert.ok(condNode?.id.startsWith("railgun_cond_"));
    applyBoonChoice(baseRun, {}, condNode);

    const coreNode = rollBoonChoices(baseRun, "pulse", 3, () => 0.1, "railgun").find((p) => p.kind === "lunar");
    assert.equal(coreNode?.id, "railgun_core");
    applyBoonChoice(baseRun, {}, coreNode);

    const sealNode = rollBoonChoices(baseRun, "pulse", 3, () => 0.1, "railgun").find((p) => p.kind === "lunar");
    assert.ok(sealNode?.id.startsWith("railgun_seal_"));
    applyBoonChoice(baseRun, {}, sealNode);

    const catNode = rollBoonChoices(baseRun, "pulse", 3, () => 0.1, "railgun").find((p) => p.kind === "lunar");
    assert.equal(catNode?.id, "railgun_cat");
    applyBoonChoice(baseRun, {}, catNode);

    const apexNode = rollBoonChoices(baseRun, "pulse", 3, () => 0.1, "railgun").find((p) => p.kind === "lunar");
    assert.equal(apexNode?.id, "railgun_apex");
    applyBoonChoice(baseRun, {}, apexNode);

    const picksAfter = rollBoonChoices(baseRun, "pulse", 3, () => 0.1, "railgun");
    assert.ok(!picksAfter.some((p) => p.kind === "lunar"), "Completed 10-node constellation must exit pool");
});

test("Railgun lunar mods (rail_wide, rail_echo) apply single-source cooldowns and twin/wide beams", () => {
    // rail_wide hits wider lateral offset and deals +35% damage
    const gBase = makeCombatGame("railgun", null);
    const foeBase = makeEnemy("base", 0, -140, 1000);
    const foeWideMiss = makeEnemy("miss", 44, -140, 1000); // e.radius(16)+20 = 36 < 44
    gBase.enemies.push(foeBase, foeWideMiss);
    fireEquippedSkill(gBase);
    const baseDmg = 1000 - foeBase.hp;
    assert.equal(foeWideMiss.hp, 1000);

    const gWide = makeCombatGame("railgun", "rail_wide");
    const foeWideHit = makeEnemy("wide", 44, -140, 1000); // e.radius(16)+32 = 48 > 44
    const foeCenter = makeEnemy("center", 0, -140, 1000);
    gWide.enemies.push(foeWideHit, foeCenter);
    fireEquippedSkill(gWide);
    const wideDmg = 1000 - foeCenter.hp;
    assert.ok(foeWideHit.hp < 1000, "rail_wide should hit enemies within wider 32px beam radius");
    assert.ok(wideDmg >= Math.round(baseDmg * 1.3), "rail_wide should boost skill damage by ~35%");

    // rail_echo fires twin beams and does not double-multiply offCdMult inside skills.js
    const echoMod = SKILL_TREES.railgun.find((m) => m.id === "rail_echo");
    const gEcho = makeCombatGame("railgun", null);
    echoMod.apply(gEcho.run);
    assert.equal(gEcho.run.skillMod, "rail_echo");
    assert.ok(gEcho.run.offCdMult < 0.85, "rail_echo apply(run) should reduce offCdMult");
    fireEquippedSkill(gEcho);
    assert.equal(gEcho._beams.length, 2, "rail_echo should fire twin parallel beams");
    assert.ok(
        Math.abs(gEcho.ship.offCd - SKILL_COOLDOWNS.railgun * gEcho.run.offCdMult) < 1e-6,
        "rail_echo cooldown must not be double-multiplied in skills.js"
    );
});

test("Shield lunar mods (shield_nova, shield_reflect) shockwave safely and buff fire rate", () => {
    const gNova = makeCombatGame("shield", "shield_nova");
    const target = makeEnemy("target", 90, 0, 500);
    const ignored = makeIgnoredFoes(80, 0);
    gNova.enemies.push(target, ...ignored);
    fireEquippedSkill(gNova);
    assert.ok(target.hp < 500, "shield_nova damages nearby hostile enemies");
    assert.ok(target.kbX > 0, "shield_nova knocks nearby hostile enemies back");
    for (const ig of ignored) assert.equal(ig.hp, 500, `shield_nova must skip ${ig.id}`);

    const gBaseShield = makeCombatGame("shield", null);
    fireEquippedSkill(gBaseShield);
    const gReflect = makeCombatGame("shield", "shield_reflect");
    const baseRate = getEffectiveFireRateMult(gReflect);
    fireEquippedSkill(gReflect);
    assert.ok(gReflect.ship.shieldTimer > gBaseShield.ship.shieldTimer + 0.4, "shield_reflect extends shield duration");
    assert.ok(gReflect.run.shieldReflectBuff >= 2.0, "shield_reflect activates fire rate buff");
    assert.ok(getEffectiveFireRateMult(gReflect) < baseRate, "shieldReflectBuff accelerates effective fire rate");
});

test("Flare lunar mods (flare_solar, flare_double) deploy dual beacons and pulse AoE safely", () => {
    const gDouble = makeCombatGame("flare", null);
    const doubleMod = SKILL_TREES.flare.find((m) => m.id === "flare_double");
    doubleMod.apply(gDouble.run);
    fireEquippedSkill(gDouble);
    assert.equal(gDouble.activeFlares.length, 2, "flare_double should deploy 2 flares");
    assert.ok(
        Math.abs(gDouble.ship.offCd - SKILL_COOLDOWNS.flare * gDouble.run.offCdMult) < 1e-6,
        "flare_double cooldown must not be double-multiplied in skills.js"
    );

    const gSolar = makeCombatGame("flare", "flare_solar");
    fireEquippedSkill(gSolar);
    assert.equal(gSolar.activeFlares.length, 1);
    assert.ok(gSolar.activeFlares[0].radius >= 330, "flare_solar expands flare radius");
    const target = makeEnemy("foe", gSolar.activeFlares[0].x + 30, gSolar.activeFlares[0].y, 500);
    const ignored = makeIgnoredFoes(gSolar.activeFlares[0].x + 20, gSolar.activeFlares[0].y);
    gSolar.enemies.push(target, ...ignored);
    updateCombatTick(gSolar, 0.9, 0.9, 1);
    assert.ok(target.hp < 500, "flare_solar pulses damage onto nearby enemies");
    for (const ig of ignored) assert.equal(ig.hp, 500, `flare_solar must skip ${ig.id}`);
});

test("Greatsword lunar mods (gs_shockwave, gs_quick) emit crescent wave and charge/detonate faster & harder", () => {
    const gWave = makeCombatGame("greatsword", "gs_shockwave");
    beginGreatswordCharge(gWave);
    gWave.ship.gsCharge = 1;
    unleashGreatswordSlash(gWave);
    assert.ok(gWave.bullets.some((b) => b.friendly && b.isSlashWave), "gs_shockwave launches crescent slash wave");

    const gBase = makeCombatGame("greatsword", null);
    const gQuick = makeCombatGame("greatsword", "gs_quick");
    const enemyBase = makeEnemy("eb", 0, -90, 1000);
    const enemyQuick = makeEnemy("eq", 0, -90, 1000);
    gBase.enemies.push(enemyBase);
    gQuick.enemies.push(enemyQuick);

    beginGreatswordCharge(gBase);
    beginGreatswordCharge(gQuick);
    gBase.isHoldingSkill = true;
    gQuick.isHoldingSkill = true;
    updateGreatswordSkill(gBase, 0.6, 0.6);
    updateGreatswordSkill(gQuick, 0.6, 0.6);
    assert.ok(gQuick.ship.gsCharge > gBase.ship.gsCharge, "gs_quick charges faster than base");

    gBase.ship.gsCharge = 1;
    gQuick.ship.gsCharge = 1;
    unleashGreatswordSlash(gBase);
    unleashGreatswordSlash(gQuick);
    assert.ok(gQuick.delayedSlashes[0].dmg > gBase.delayedSlashes[0].dmg, "gs_quick boosts detonation damage");
});

test("EMP lunar mods (emp_overcharge, emp_mend) expand AoE, refund CD, and heal once per room key", () => {
    const gOver = makeCombatGame("emp", "emp_overcharge");
    const f1 = makeEnemy("e1", 0, -370, 500); // > 320 base radius, within 320*1.3=416
    const f2 = makeEnemy("e2", 100, 0, 500);
    const f3 = makeEnemy("e3", -100, 0, 500);
    const ignored = makeIgnoredFoes(40, 0);
    gOver.enemies.push(f1, f2, f3, ...ignored);
    fireEquippedSkill(gOver);
    assert.ok(f1.hp < 500 && f2.hp < 500 && f3.hp < 500, "emp_overcharge hits extended radius");
    for (const ig of ignored) assert.equal(ig.hp, 500, `emp_overcharge must skip ${ig.id}`);
    assert.ok(gOver.ship.offCd <= SKILL_COOLDOWNS.emp - 1.4, "emp_overcharge refunds ~1.5s CD on 3+ hits");

    // emp_mend: skipped foes must NOT trigger heal; real foe heals +10 once per room key
    const gMend = makeCombatGame("emp", "emp_mend");
    gMend.run.hp = 40;
    gMend.enemies.push(...makeIgnoredFoes(40, 0));
    fireEquippedSkill(gMend);
    assert.equal(gMend.run.hp, 40, "emp_mend must not heal off skipped enemies");
    assert.equal(gMend.run.empMendUsedRoom, null);

    gMend.ship.offCd = 0;
    gMend.enemies.push(makeEnemy("real", 50, 0, 500));
    fireEquippedSkill(gMend);
    assert.equal(gMend.run.hp, 50, "emp_mend heals +10 HP when stunning a real enemy");
    assert.equal(typeof gMend.run.empMendUsedRoom, "string");

    // Same room again -> no double heal
    gMend.ship.offCd = 0;
    fireEquippedSkill(gMend);
    assert.equal(gMend.run.hp, 50, "emp_mend must heal only once per room");

    // New room key (e.g. moving to room rm_2 or Theater wave) -> heals again!
    gMend.dungeon.activeRoomId = "rm_2";
    gMend.ship.offCd = 0;
    fireEquippedSkill(gMend);
    assert.equal(gMend.run.hp, 60, "emp_mend heals again in a new room");
});

test("Chrono lunar mods (chrono_warp, chrono_shatter) boost warp duration/fire rate and fracture only on natural expiration", () => {
    const gBase = makeCombatGame("chrono", null);
    fireEquippedSkill(gBase);

    const gWarp = makeCombatGame("chrono", "chrono_warp");
    const normalRate = getEffectiveFireRateMult(gWarp);
    fireEquippedSkill(gWarp);
    assert.ok(gWarp.chronoTimer >= gBase.chronoTimer + 1.3, "chrono_warp extends duration by ~1.4s");
    assert.ok(getEffectiveFireRateMult(gWarp) < normalRate, "chrono_warp boosts primary fire rate while active");

    // chrono_shatter: setting chronoTimer directly to 0 (like clearRoomObjects) does NOT shatter
    const gClear = makeCombatGame("chrono", "chrono_shatter");
    const foeClear = makeEnemy("fc", 60, 0, 500);
    gClear.enemies.push(foeClear);
    gClear.chronoTimer = 0;
    updateCombatTick(gClear, 0.1, 0.1, 1);
    assert.equal(foeClear.hp, 500, "clearRoomObjects resetting chronoTimer=0 must not trigger chrono_shatter");

    // Natural countdown from >0 to 0 DOES trigger fracture shockwave & clears nearby enemy bullets
    const gShatter = makeCombatGame("chrono", "chrono_shatter");
    const target = makeEnemy("target", 90, 0, 500);
    const ignored = makeIgnoredFoes(70, 0);
    gShatter.enemies.push(target, ...ignored);
    gShatter.bullets.push({ friendly: false, x: 80, y: 0, vx: 0, vy: 0, radius: 4, life: 2 });
    gShatter.chronoTimer = 0.05;
    updateCombatTick(gShatter, 0.1, 0.1, 1);
    assert.equal(gShatter.chronoTimer, 0);
    assert.ok(target.hp < 500, "chrono_shatter deals shockwave damage on natural expiration");
    for (const ig of ignored) assert.equal(ig.hp, 500, `chrono_shatter must skip ${ig.id}`);
    assert.equal(gShatter.bullets.filter((b) => !b.friendly).length, 0, "chrono_shatter clears nearby enemy bullets");
});

test("isCritShot triggers isCritHit in projectiles.js and damageEnemy voltChain is bounded and skips ignored foes", () => {
    const g = makeCombatGame("railgun", null);
    const hits = [];
    g.events.on("onHitDealt", (ev) => hits.push(ev));

    const foe = makeEnemy("foe", 0, -40, 500);
    g.enemies.push(foe);
    g.bullets.push({
        friendly: true,
        weaponId: "pulse",
        isCritShot: true,
        x: 0,
        y: -35,
        vx: 0,
        vy: -500,
        speed: 500,
        dmg: 30,
        radius: 6,
        pierceLeft: 0,
        life: 1
    });

    updateBullets(g, 0.01);
    assert.equal(hits.length, 1);
    assert.equal(hits[0].isCrit, true, "isCritShot must propagate into damageEnemy isCrit=true");
    assert.ok(g._sfx.includes("crit"), "isCritShot impact should play crit SFX");

    // voltChain: scales with voltChainRank (no hidden cap at 2), zero infinite recursion, skips ally/museum/broken/dying/invuln
    const gVolt = makeCombatGame("railgun", null, { voltChainRank: 5 });
    const voltHits = [];
    gVolt.events.on("onHitDealt", (ev) => voltHits.push(ev));

    const primary = makeEnemy("primary", 0, 0, 500);
    const n1 = makeEnemy("n1", 40, 0, 500);
    const n2 = makeEnemy("n2", 75, 0, 500);
    const n3 = makeEnemy("n3", 95, 0, 500);
    const n4 = makeEnemy("n4", 110, 0, 500);
    const ignored = makeIgnoredFoes(30, 20);
    gVolt.enemies.push(primary, n1, n2, n3, n4, ...ignored);

    damageEnemy(gVolt, primary, 100, false, 1, 0);
    assert.equal(voltHits.length, 5, "voltChain must hit primary + up to voltChainRank chain arcs without infinite recursion");
    for (const ig of ignored) assert.equal(ig.hp, 500, `voltChain must skip ${ig.id}`);
    const damagedNeighbors = [n1, n2, n3, n4].filter((n) => n.hp < 500);
    assert.equal(damagedNeighbors.length, 4);
});
