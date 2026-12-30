import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import * as catalog from "../js/data/catalog.js";
import { FAMILY_BOONS, WEAPON_TREES } from "../js/data/builds.js";
import { getEffectiveFireRateMult, getBleedThreshold, getHackResistance } from "../js/gameplay/weapons.js";
import { tryScarfInterceptHit, resetScarfRuntime } from "../js/gameplay/royal-scarf.js";
import { createPrincessParts } from "../js/gameplay/theater/princess.js";
import { damageEnemy } from "../js/gameplay/combat/damage-and-loot.js";
import { DEFAULT_SAVE } from "../js/core/save.js";
import { computeBestiaryStats } from "../js/data/bestiary-data.js";

test("Nivel 0: dead BOONS_CATALOG removed, texts & hidden buffs cleaned cleanly", () => {
    assert.equal("BOONS_CATALOG" in catalog, false);

    // saphyros_relay text matches actual 1.35x (+35%) length
    const relay = WEAPON_TREES.saphyros.find((b) => b.id === "saphyros_relay");
    assert.ok(relay.desc.includes("+35%"), `Expected +35% in saphyros_relay desc, got: ${relay.desc}`);
    assert.equal(relay.desc.includes("+40%"), false);

    // pod_overclock no longer secretly adds +0.08 global damageMult
    const podOver = WEAPON_TREES.pod.find((b) => b.id === "pod_overclock");
    const runPod = { damageMult: 1.0 };
    podOver.apply(runPod);
    assert.equal(runPod.weaponMod, "pod_overclock");
    assert.equal(runPod.damageMult, 1.0);

    // rupt_skill no longer secretly adds +0.25 shieldDurBonus
    const ruptSkill = FAMILY_BOONS.find((b) => b.id === "rupt_skill");
    const runRupt = { railDmgMult: 1.0, shieldDurBonus: 0, gold: 0 };
    ruptSkill.apply(runRupt, 24);
    assert.equal(runRupt.shieldDurBonus, 0);
    assert.equal(runRupt.railDmgMult, 1.24);
    assert.equal(runRupt.gold, Math.round(24 * 0.7));

    // shield_reflect & chrono_warp fire rate multiplier is exact 0.80x (+25% real)
    assert.equal(getEffectiveFireRateMult({ run: { fireRateMult: 1, shieldReflectBuff: 1 } }), 0.80);
    assert.equal(getEffectiveFireRateMult({ run: { fireRateMult: 1, skillMod: "chrono_warp" }, chronoTimer: 2 }), 0.80);
});

test("Nivel 0: voltChainRank no longer caps at 2 jumps", () => {
    const src = fs.readFileSync(path.resolve("js/gameplay/combat/damage-and-loot.js"), "utf8");
    assert.equal(/Math\.min\(2,\s*chainRank\)/.test(src), false);

    const makeEnemy = (id, x, y) => ({
        id, kind: "chess_pawn", x, y, hp: 100, maxHp: 100, radius: 16,
        isAlly: false, broken: false, dying: false, invuln: false, jumpOffset: 0
    });
    const enemies = [
        makeEnemy(0, 0, 0),
        makeEnemy(1, 30, 0),
        makeEnemy(2, 60, 0),
        makeEnemy(3, 90, 0),
        makeEnemy(4, 120, 0)
    ];
    const g = {
        enemies,
        run: { voltChainRank: 4, damageMult: 1 },
        ship: { offCd: 5 },
        getEquippedSkill: () => "railgun",
        save: structuredClone(DEFAULT_SAVE),
        events: { emit: (_n, p) => p },
        audio: { playSfx: () => {} },
        r2d: {
            spawnFloatText: () => {}, spawnDirectionalBurst: () => {},
            addShake: () => {}, addChroma: () => {}, spawnParticles: () => {}
        }
    };
    damageEnemy(g, enemies[0], 20, false, 1, 0);
    const chainedCount = enemies.slice(1).filter((e) => e.hp < 100).length;
    assert.equal(chainedCount, 4, "voltChainRank 4 must chain to all 4 nearby enemies");
});

test("Nivel 0: scarf_bastion normal block emits real 32-dmg counter wave + knockback", () => {
    const foe = { id: 1, kind: "chess_pawn", x: 50, y: 0, hp: 100, maxHp: 100, radius: 16, kbX: 0, kbY: 0 };
    const g = {
        save: { ...structuredClone(DEFAULT_SAVE), equippedWeapon: "scarf" },
        run: { weaponMod: "scarf_bastion", damageMult: 1, accuracyFactor: 1 },
        ship: { x: 0, y: 0, angle: 0, iFrames: 0, shieldTimer: 0, scaleX: 1, scaleY: 1 },
        enemies: [foe],
        bullets: [],
        getEquippedSkill: () => null,
        events: { emit: (_n, p) => p },
        audio: { playSfx: () => {} },
        r2d: {
            spawnRing: () => {}, spawnParticles: () => {}, spawnFloatText: () => {},
            spawnDirectionalBurst: () => {}, addShake: () => {}, addChroma: () => {}, addFlash: () => {}
        }
    };
    resetScarfRuntime(g.ship);
    g.ship.scarfParryTimer = 0.30;
    g.ship.scarfParryElapsed = 0.26; // past Bastion's 0.22s perfect window -> normal block!
    const res = tryScarfInterceptHit(g, { heavy: false, attacker: foe });
    assert.equal(res.blocked, true);
    assert.equal(res.perfect, false);
    assert.equal(g.ship.shieldTimer, 1.8);
    assert.equal(foe.hp, 68, "Bastion normal block must deal 32 counter-wave damage");
    assert.ok(foe.kbX > 180, "Bastion wave should push attacker back");
});

test("Nivel 0: bleed thresholds, sqrt hack scaling, Princess 8000 HP, and 3.5s initial shield cap", () => {
    // Campaign boss bleed caps scale by zone (Z1: 720, Z2: 960, Z3: 1200)
    assert.equal(getBleedThreshold({ kind: "chess_boss", maxHp: 3300 }, 1), 462);   // 14% of 3300
    assert.equal(getBleedThreshold({ kind: "theater_princess", maxHp: 4800 }, 2), 672); // 14% of 4800
    assert.equal(getBleedThreshold({ kind: "deux_boss", maxHp: 13500 }, 3), 1200); // capped at 480+720=1200

    // Hack sqrt scaling matches bestiary-data.js
    assert.equal(getHackResistance(58), 82);
    assert.equal(getHackResistance(224), 152);
    assert.equal(getHackResistance(600), 243);
    assert.equal(getHackResistance(1560), 385);
    const pStats = computeBestiaryStats("pilot_bastion", 2);
    assert.equal(pStats.hackResistance, getHackResistance(pStats.hpAtLevel));

    // Princess calibrated to 9200 total in Nivel 5D (5600 core + 2x 1800 arms)
    const { core, armL, armR } = createPrincessParts({ save: { theaterCleared: false }, run: { pactBossHpMult: 1 } });
    assert.equal(core.maxHp, 5600);
    assert.equal(armL.maxHp, 1800);
    assert.equal(armR.maxHp, 1800);
    assert.equal(core.maxHp + armL.maxHp + armR.maxHp, 9200);

    // Start-of-run shield cap present in combat.js
    const combatSrc = fs.readFileSync(path.resolve("js/gameplay/combat.js"), "utf8");
    assert.ok(combatSrc.includes("g.ship.shieldTimer > 3.5") || combatSrc.includes("shieldTimer || 0) > 3.5"));
});
