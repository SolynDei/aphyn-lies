import test from "node:test";
import assert from "node:assert/strict";
import {
    RARITIES, WEAPON_TREES, FAMILY_BOONS, SYNERGY_BOONS,
    rollBoonChoices, applyBoonChoice, getBuildVisualTheme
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
    assert.ok(run.damageMult >= prevDmg + 0.17);

    // Synergy never repeats once acquired
    const picks4 = rollBoonChoices(run, "shotgun", 3, () => 0.1);
    assert.ok(!picks4.some((p) => p.id === "syn_storm"));
    assert.equal(Object.keys(WEAPON_TREES).length, 8);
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

test("All 8 build families (32 boons / 4 roles) and all 28 Dúos unlock and apply cleanly", () => {
    const families = new Set(FAMILY_BOONS.map((b) => b.family));
    assert.deepEqual([...families].sort(), ["bruma", "cryo", "enlace", "estampido", "oxido", "ruptura", "tiempo", "volt"]);
    assert.equal(FAMILY_BOONS.length, 32);
    assert.ok(FAMILY_BOONS.some((b) => b.id === "time_crit" && b.family === "tiempo"));
    assert.ok(FAMILY_BOONS.some((b) => b.id === "enlace_atk" && b.family === "enlace"));
    assert.ok(FAMILY_BOONS.some((b) => b.id === "estamp_atk" && b.family === "estampido"));
    assert.ok(FAMILY_BOONS.some((b) => b.id === "bruma_atk" && b.family === "bruma"));

    const expectedSynergies = [
        ["syn_storm", ["volt", "cryo"]],
        ["syn_breaker", ["volt", "ruptura"]],
        ["syn_paradox", ["volt", "tiempo"]],
        ["syn_acid_spark", ["volt", "oxido"]],
        ["syn_glacier", ["cryo", "ruptura"]],
        ["syn_overclock", ["cryo", "tiempo"]],
        ["syn_dry_rust", ["cryo", "oxido"]],
        ["syn_second_fall", ["ruptura", "tiempo"]],
        ["syn_ochre_shard", ["ruptura", "oxido"]],
        ["syn_rust_echo", ["tiempo", "oxido"]],
        ["syn_volt_enlace", ["volt", "enlace"]],
        ["syn_volt_estamp", ["volt", "estampido"]],
        ["syn_volt_bruma", ["volt", "bruma"]],
        ["syn_cryo_enlace", ["cryo", "enlace"]],
        ["syn_cryo_estamp", ["cryo", "estampido"]],
        ["syn_cryo_bruma", ["cryo", "bruma"]],
        ["syn_rupt_enlace", ["ruptura", "enlace"]],
        ["syn_rupt_estamp", ["ruptura", "estampido"]],
        ["syn_rupt_bruma", ["ruptura", "bruma"]],
        ["syn_time_enlace", ["tiempo", "enlace"]],
        ["syn_time_estamp", ["tiempo", "estampido"]],
        ["syn_time_bruma", ["tiempo", "bruma"]],
        ["syn_oxido_enlace", ["oxido", "enlace"]],
        ["syn_oxido_estamp", ["oxido", "estampido"]],
        ["syn_oxido_bruma", ["oxido", "bruma"]],
        ["syn_enlace_estamp", ["enlace", "estampido"]],
        ["syn_enlace_bruma", ["enlace", "bruma"]],
        ["syn_estamp_bruma", ["estampido", "bruma"]]
    ];
    assert.equal(SYNERGY_BOONS.length, 28);

    for (const [synId, pair] of expectedSynergies) {
        const found = SYNERGY_BOONS.find((s) => s.id === synId);
        assert.ok(found, `Missing synergy ${synId}`);
        assert.deepEqual([...found.req].sort(), [...pair].sort());

        const run = {
            damageMult: 1,
            fireRateMult: 1,
            offCdMult: 1,
            defCdMult: 1,
            moveSpeed: 315,
            projSpeedMult: 1,
            maxHp: 60,
            hp: 40,
            critChance: 0,
            voltChainRank: 0,
            boonFamilies: [...pair],
            synergies: [],
            boons: []
        };
        const picks = rollBoonChoices(run, "pulse", 3, () => 0.1);
        const synPick = picks.find((p) => p.kind === "synergy" && p.id === synId);
        assert.ok(synPick, `Expected ${synId} to be offered for families ${pair.join("+")}`);

        applyBoonChoice(run, {}, synPick);
        assert.ok(run.synergies.includes(synId));
        assert.ok(Number.isFinite(run.damageMult) && Number.isFinite(run.critChance));
    }

    // Applying time_crit, time_echo, and volt_rate updates build-specific combat stats
    const buildRun = {
        damageMult: 1, fireRateMult: 1, offCdMult: 1, defCdMult: 1,
        moveSpeed: 315, projSpeedMult: 1, maxHp: 60, hp: 60,
        critChance: 0, voltChainRank: 0, boonFamilies: [], synergies: [], boons: []
    };
    const timeCrit = FAMILY_BOONS.find((b) => b.id === "time_crit");
    applyBoonChoice(buildRun, {}, {
        id: "time_crit_common", kind: "family", family: "tiempo",
        rarity: RARITIES.common, title: timeCrit.title, _raw: timeCrit, _val: timeCrit.basePct
    });
    assert.ok(buildRun.critChance > 0);
    assert.ok(buildRun.projSpeedMult > 1);
    assert.ok(buildRun.boonFamilies.includes("tiempo"));

    const voltRate = FAMILY_BOONS.find((b) => b.id === "volt_rate");
    applyBoonChoice(buildRun, {}, {
        id: "volt_rate_common", kind: "family", family: "volt",
        rarity: RARITIES.common, title: voltRate.title, _raw: voltRate, _val: voltRate.basePct
    });
    assert.ok(buildRun.voltChainRank >= 1);

    const baseTheme = getBuildVisualTheme(null);
    assert.ok(baseTheme && typeof baseTheme === "object");
    const voltTimeTheme = getBuildVisualTheme({
        boonFamilies: ["volt", "tiempo"],
        synergies: ["syn_paradox"],
        weaponMod: "pulse_calib",
        skillMod: "rail_echo"
    });
    assert.ok(voltTimeTheme && typeof voltTimeTheme === "object");
    assert.notDeepEqual(voltTimeTheme, baseTheme);
});
