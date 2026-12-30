import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import {
    ESCOTILLA_ROWS,
    FIELD_GEAR_UPGRADES,
    ensureEscotillaState,
    setEscotillaRowSide,
    getEscotillaRowState,
    computeEscotillaRunBonuses,
    computeEscotillaRefundSum
} from "../js/data/escotilla.js";
import {
    RARE_CONVERSION_MODULES,
    SOBREPESO_RELIC,
    getEffectiveMaxWeaponModules,
    applyRareConversionToRun,
    grantSobrepeso,
    notifySobrepesoTrigger,
    rollRareRelicDrop
} from "../js/data/rare-relics.js";
import { equipWeaponModule, rollWeaponModuleChoices } from "../js/data/weapon-modules.js";
import { createBaseRunStats } from "../js/data/catalog.js";
import { countEscotillaUpgrades } from "../js/data/pilot-records.js";
import { rollBoonChoices } from "../js/data/builds.js";
import { PIXEL_PALETTE, resolvePixelSpriteId, buildPixelSpriteSvg } from "../js/data/pixel-sprites.js";
import { UPGRADE_SPRITES } from "../js/data/sprites/upgrades.js";
import { BOON_SPRITES } from "../js/data/sprites/boons.js";
import { damageEnemy, damagePlayer } from "../js/gameplay/combat/damage-and-loot.js";
import { updateCombatTick, onRoomCleared } from "../js/gameplay/combat.js";

test("Nivel 5C: Escotilla A/B data, Silueta migration, sprites & DOM-free rules", () => {
    assert.equal(ESCOTILLA_ROWS.length, 8);
    assert.ok(FIELD_GEAR_UPGRADES.some((u) => u.key === "silueta"));
    assert.equal(FIELD_GEAR_UPGRADES.some((u) => u.key === "nightVision"), false);

    // Legacy nightVision migrates non-destructively to silueta
    const legacySave = { upgrades: { light: 4, radar: 4, nightVision: 1 }, upgradeSpentTotal: 18 };
    ensureEscotillaState(legacySave);
    assert.equal(legacySave.upgrades.silueta, 1);

    // Side switch preserves level
    legacySave.escotillaAB.esc_chasis = { side: "A", level: 3 };
    assert.equal(setEscotillaRowSide(legacySave, "esc_chasis", "B"), true);
    const st = getEscotillaRowState(legacySave, "esc_chasis");
    assert.equal(st.side, "B");
    assert.equal(st.level, 3);
    assert.equal(st.maxed, true);
    assert.ok(computeEscotillaRefundSum(legacySave) >= 18);
    assert.ok(countEscotillaUpgrades(legacySave) >= 13);

    // Sprites 16x16 valid
    for (const [id, sp] of [["up_silueta", UPGRADE_SPRITES.up_silueta], ["chip_sobrepeso", BOON_SPRITES.chip_sobrepeso]]) {
        assert.ok(sp && resolvePixelSpriteId(id));
        assert.equal(sp.rows.length, 16);
        for (const r of sp.rows) {
            assert.equal(r.length, 16);
            for (const ch of r) assert.ok(ch === "." || ch in PIXEL_PALETTE, `${id} invalid '${ch}'`);
        }
        assert.ok(buildPixelSpriteSvg(id, { size: 48 }).includes('shape-rendering="crispEdges"'));
    }

    for (const rel of ["js/data/escotilla.js", "js/data/rare-relics.js"]) {
        const src = fs.readFileSync(path.resolve(rel), "utf8");
        assert.equal(/\b(document|window)\./.test(src), false, `${rel} must be DOM-free`);
    }
});

test("Nivel 5C: createBaseRunStats applies Escotilla A/B bonuses & live combat effects", () => {
    const save = {
        upgrades: { silueta: 1 },
        escotillaAB: {
            esc_arsenal: { side: "B", level: 3 },   // +15% dmg
            esc_chasis: { side: "B", level: 3 },    // +8 HP on room clear
            esc_transito: { side: "B", level: 2 },  // +12% spd, +0.16s iFrames
            esc_balistica: { side: "A", level: 2 }, // +6% crit
            esc_boca: { side: "A", level: 1 },      // +1 pierce
            esc_guia: { side: "B", level: 2 },      // +20% ally/echo
            esc_condicion: { side: "A", level: 3 }, // +18% vs >=2 statuses
            esc_margen: { side: "B", level: 2 }     // revive 40%
        }
    };
    const bon = computeEscotillaRunBonuses(save);
    assert.equal(bon.roomClearHeal, 8);
    assert.equal(bon.revivePct, 0.40);
    assert.equal(bon.siluetaEnabled, true);

    const run = createBaseRunStats(save);
    assert.ok(Math.abs(run.damageMult - 1.15) < 0.001);
    assert.equal(run.escotillaRoomClearHeal, 8);
    assert.equal(run.escotillaMultiStatusDmgBonus, 0.18);
    assert.equal(run.escotillaRevivePct, 0.40);
    assert.equal(run.siluetaEnabled, true);
    assert.equal(run.nightVision, false, "Silueta must NOT erase darkness");

    // First-hit vs Multi-status damage multipliers
    const runFirst = createBaseRunStats({ escotillaAB: { esc_condicion: { side: "B", level: 2 } } });
    const sfx = [];
    let dead = false;
    const g = {
        mode: "COMBAT",
        arenaMode: "dungeon",
        save,
        run,
        roomState: { floor: 1, room: 1, cleared: false, isMinigame: false, isBossRoom: false },
        ship: { x: 0, y: 0, angle: 0, iFrames: 0, offCd: 0, defCd: 0 },
        enemies: [{ kind: "chess_pawn", x: 50, y: 0, hp: 500, maxHp: 500, radius: 18, fireTimer: 2, actionTimer: 2, statuses: { tension: 1, bruma: 1, pendingEchoes: [] } }],
        bullets: [],
        roomProps: [],
        stations: [],
        radarPings: [],
        pendingSpawns: [],
        activeFlares: [],
        delayedSlashes: [],
        voxelMap: { revealLight: () => {}, findNearestClearSpot: (x, y) => ({ x, y }), hasLineOfSight: () => true, resolveCircleCollision: () => {} },
        getEquippedSkill: () => null,
        syncHUD: () => {},
        syncMobileButtons: () => {},
        triggerDeath: () => { dead = true; },
        audio: { playSfx: (n) => sfx.push(n), beep: () => {}, playBgm: () => {} },
        events: { emit: () => ({}) },
        r2d: { spawnFloatText: () => {}, spawnDirectionalBurst: () => {}, spawnParticles: () => {}, spawnRing: () => {}, addShake: () => {}, addChroma: () => {}, addFlash: () => {} }
    };

    // Marca Doble (+18% vs 2 active statuses)
    const e0 = g.enemies[0];
    damageEnemy(g, e0, 100, false, 1, 0);
    assert.equal(500 - e0.hp, 118);

    // Primer Golpe (+28% vs full HP)
    g.run = runFirst;
    const eFresh = { kind: "chess_pawn", x: 50, y: 0, hp: 400, maxHp: 400, radius: 18 };
    damageEnemy(g, eFresh, 100, false, 1, 0);
    assert.equal(400 - eFresh.hp, 128);

    // Respaldo revive once at 40% HP
    g.run = run;
    g.run.hp = 1;
    g.run.maxHp = 100;
    damagePlayer(g, "Test", 40);
    assert.equal(dead, false);
    assert.equal(g.run.escotillaReviveUsed, true);
    assert.equal(g.run.hp, 40);
    assert.ok(g.ship.iFrames >= 1.8);
    assert.ok(sfx.includes("seal"));

    // Second fatal hit really triggers death
    g.ship.iFrames = 0;
    g.run.hp = 1;
    damagePlayer(g, "Test", 40);
    assert.equal(dead, true);

    // Sutura heals on room clear
    g.run.hp = 50;
    onRoomCleared(g);
    assert.equal(g.run.hp, 58);

    // Silueta pulses every 4.0s for 1.4s without disabling darkness
    g.roomState.cleared = false;
    g.siluetaTimer = 0.05;
    updateCombatTick(g, 0.1, 0.1, 1.0);
    assert.equal(g.siluetaFlashTimer, 1.4);
    assert.equal(g.siluetaTimer, 4.0);

    // Suerte increases rare/epic roll chance
    let rareOrEpicLuck = 0, rareOrEpicBase = 0;
    for (let i = 0; i < 200; i++) {
        const u = ((i * 73) % 200) / 200;
        const pBase = rollBoonChoices({ boonFamilies: [], synergies: [], rarityLuckBonus: 0 }, "pulse", 3, () => u);
        const pLuck = rollBoonChoices({ boonFamilies: [], synergies: [], rarityLuckBonus: 0.12 }, "pulse", 3, () => u);
        if (pBase.some((c) => c.rarity?.id === "rare" || c.rarity?.id === "epic")) rareOrEpicBase++;
        if (pLuck.some((c) => c.rarity?.id === "rare" || c.rarity?.id === "epic")) rareOrEpicLuck++;
    }
    assert.ok(rareOrEpicLuck > rareOrEpicBase, "Suerte de Salida must improve rare/epic odds");
});

test("Nivel 5C -> 6B: rare 3rd workshop slot adapters work cleanly and Sobrepeso is archived", () => {
    assert.equal(RARE_CONVERSION_MODULES.length, 8);
    assert.equal(SOBREPESO_RELIC.id, "chip_sobrepeso");
    assert.equal(SOBREPESO_RELIC.archived, true);

    const run = createBaseRunStats({});
    assert.equal(getEffectiveMaxWeaponModules(run, "saphyros"), 2);
    assert.equal(equipWeaponModule(run, "spm_mag"), true);
    assert.equal(equipWeaponModule(run, "spm_optics"), true);
    assert.equal(equipWeaponModule(run, "spm_coil"), false);

    assert.equal(applyRareConversionToRun(run, "conv_saphyros_decouple"), true);
    assert.equal(getEffectiveMaxWeaponModules(run, "saphyros"), 3);
    assert.equal(rollWeaponModuleChoices(run, "saphyros", 1).length, 1);
    assert.equal(equipWeaponModule(run, "spm_coil"), true);

    // Sobrepeso is archived in 6B: never grants, never triggers aux skill, never drops from elite chests
    assert.equal(grantSobrepeso(run), false);
    let auxCalls = 0;
    const g = {
        run,
        ship: { x: 0, y: 0, offCd: 0 },
        getEquippedSkill: () => "railgun",
        r2d: { spawnFloatText: () => {} }
    };
    const fireAux = () => { auxCalls++; g.ship.offCd = 6; return true; };
    assert.equal(notifySobrepesoTrigger(g, "saphyros_tip", { fireAux }), false);
    assert.equal(notifySobrepesoTrigger(g, "saphyros_tip", { fireAux }), false);
    assert.equal(auxCalls, 0);

    // Once weapon adapter is owned, rollRareRelicDrop returns null (Sobrepeso excluded)
    assert.equal(rollRareRelicDrop(run, "saphyros"), null);
    assert.equal(rollRareRelicDrop(createBaseRunStats({}), "saphyros")?.kind, "conversion");
});
