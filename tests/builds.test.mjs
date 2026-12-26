import test from "node:test";
import assert from "node:assert/strict";
import {
    RARITIES, WEAPON_TREES, FAMILY_BOONS, SYNERGY_BOONS,
    rollBoonChoices, applyBoonChoice
} from "../js/data/builds.js";
import { firePrimaryWeapon, fireKatanaSlash } from "../js/gameplay/weapons.js";

function makeWeaponGame(weaponId = "pulse", extraRun = {}) {
    const bullets = [];
    const sfx = [];
    const g = {
        save: { equippedWeapon: weaponId },
        run: { damageMult: 1, projSpeedMult: 1, fireRateMult: 1, moveSpeed: 315, offCdMult: 1, defCdMult: 1, maxHp: 60, hp: 60, boons: [], ...extraRun },
        ship: { x: 0, y: 0, angle: Math.PI / 2, dashVx: 0, dashVy: 0, scaleX: 1, scaleY: 1 },
        pod: { x: 24, y: -12, recoil: 0 },
        bullets,
        enemies: [],
        roomProps: [],
        voxelMap: { damageRadius: () => 0, checkBrokenLamps: () => [] },
        handleBrokenLamps: () => {},
        hitStop: 0,
        r2d: {
            addCameraPunch() {},
            spawnParticles() {},
            spawnSlashArc() {},
            spawnRing() {},
            spawnFloatText() {}
        },
        audio: { playSfx(k) { sfx.push(k); } },
        events: { emit() {} },
        _sfx: sfx
    };
    return g;
}

test("rollBoonChoices respects rarities, offers weapon trees once, and unlocks synergies with 2 families", () => {
    const run = { damageMult: 1, fireRateMult: 1, offCdMult: 1, defCdMult: 1, moveSpeed: 315, maxHp: 60, hp: 60, boons: [] };
    // Force hammer branch offer on first roll
    const picks1 = rollBoonChoices(run, "shotgun", 3, () => 0.1);
    assert.equal(picks1.length, 3);
    assert.ok(picks1.some((p) => p.kind === "hammer"), "offers weapon evolution when weapon is unevolved");
    const hammer = picks1.find((p) => p.kind === "hammer");
    applyBoonChoice(run, {}, hammer);
    assert.ok(run.weaponMod?.startsWith("shotgun_"));

    // Once a branch is taken, neither branch of that weapon can appear again
    const picks2 = rollBoonChoices(run, "shotgun", 3, () => 0.1);
    assert.ok(!picks2.some((p) => p.kind === "hammer"), "completed weapon tree leaves the pool");

    // Apply two distinct families -> eligible Synergy boon unlocks
    run.boonFamilies = ["volt", "cryo"];
    const picks3 = rollBoonChoices(run, "shotgun", 3, () => 0.1);
    assert.ok(picks3.some((p) => p.kind === "synergy" && p.id === "syn_storm"));
    const syn = picks3.find((p) => p.kind === "synergy");
    const prevDmg = run.damageMult;
    applyBoonChoice(run, {}, syn);
    assert.ok(run.damageMult > prevDmg + 0.2);

    // Synergy never repeats once acquired
    const picks4 = rollBoonChoices(run, "shotgun", 3, () => 0.1);
    assert.ok(!picks4.some((p) => p.id === "syn_storm"));
    assert.equal(Object.keys(WEAPON_TREES).length, 5);
    assert.ok(RARITIES.epic.mult > RARITIES.rare.mult && RARITIES.rare.mult > RARITIES.common.mult);
    assert.ok(FAMILY_BOONS.length >= 6 && SYNERGY_BOONS.length >= 3);
});

test("Weapon evolutions physically change projectiles and slash behavior", () => {
    // Shotgun Slug collapses 5 pellets into 1 colossal piercing bullet
    const gSlug = makeWeaponGame("shotgun", { weaponMod: "shotgun_slug" });
    firePrimaryWeapon(gSlug);
    assert.equal(gSlug.bullets.length, 1);
    assert.equal(gSlug.bullets[0].isSlug, true);
    assert.ok(gSlug.bullets[0].radius >= 9 && gSlug.bullets[0].pierceLeft >= 2);

    // Shotgun Dual fires forward + backward volley
    const gDual = makeWeaponGame("shotgun", { weaponMod: "shotgun_double" });
    firePrimaryWeapon(gDual);
    assert.ok(gDual.bullets.length >= 8);

    // Pulse Ricochet grants wall bounces
    const gRic = makeWeaponGame("pulse", { weaponMod: "pulse_ricochet" });
    firePrimaryWeapon(gRic);
    assert.equal(gRic.bullets[0].bouncesLeft, 2);

    // Katana Counter powers next slash after breaking an enemy projectile
    const gKat = makeWeaponGame("katana", { weaponMod: "katana_counter" });
    gKat.bullets.push({ friendly: false, x: 40, y: 0, radius: 5 });
    fireKatanaSlash(gKat);
    assert.equal(gKat.run.katanaCounterCharge, 1);

    // Katana Crescent launches piercing wave automatically
    const gCres = makeWeaponGame("katana", { weaponMod: "katana_crescent" });
    fireKatanaSlash(gCres);
    assert.ok(gCres.bullets.some((b) => b.isSlashWave && b.pierceLeft >= 3));
});
