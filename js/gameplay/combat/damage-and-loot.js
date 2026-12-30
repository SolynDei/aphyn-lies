// Modular Damage Resolution, Skill Part Drops & Reward Chest Loot (extracted from combat.js)
// 100% DOM-free.

import { persistSave } from "../../core/save.js";
import { triggerHaptic } from "../../core/touch-comfort.js";
import { tryScarfInterceptHit } from "../royal-scarf.js";
import { SKILLS_REGISTRY } from "../../data/catalog.js";
import { COMMON_GIFT_CATALOG, rollCommonGiftId } from "../../data/common-gifts.js";
import { rollProcChipChoices, addChipToRun, getChipCount, computeHyperbolicDR } from "../../data/proc-items.js";
import { rollRareRelicDrop, applyRareConversionToRun, grantSobrepeso } from "../../data/rare-relics.js";
import { rollFlowerContainer, rollSeedVariety, addSeedToSave } from "../../data/flowers.js";
import { HP_PER_HEART, getZoneDamageMult } from "../../data/enemies-config.js";
import { CHEST_TIER_META, resolveChestTier } from "../../data/chest-sprites.js";
import { triggerChessBossPhase2 } from "../chess-boss.js";
import { pushPickupPulse } from "../../ui/hud-and-scanner.js";
import { getPrincessDamageMult, breakPrincessArm } from "../theater-mode.js";
import { markEnemySeen, onDummyDamaged, stopBestiaryDuel } from "../bestiary-room.js";
import { pickNarratorLine } from "../../dialogue/story/theater.js";
import { sayNarrator } from "../../ui/theater-ui.js";
import { emitProcEvent } from "./proc-engine.js";
import { getStatusDamageTakenMult } from "./status-runtime.js";
import { syncRunProcHooks, getRunKnockbackMult, getRunBonusDmgMult, notifySkillHit } from "./run-procs.js";

export function damageEnemy(g, e, amount, isCrit = false, dirX = 0, dirY = -1, opts = {}) {
    if (!e) return;
    let princessCinemaLocked = false;
    if (e.kind === "theater_princess") {
        princessCinemaLocked = Boolean(e.introActive || e.p2CinemaActive || e.dying);
    } else if (e.kind === "princess_arm_left" || e.kind === "princess_arm_right") {
        const core = (g.enemies || []).find((o) => o && o.kind === "theater_princess");
        princessCinemaLocked = Boolean(core && (core.introActive || core.p2CinemaActive || core.dying));
    }
    if (e.invuln || princessCinemaLocked) {
        g.r2d.spawnParticles(e.x, e.y - (e.jumpOffset || 0), "#e5c158", 5, 130);
        if ((e.invulnToastCd || 0) <= 0) {
            e.invulnToastCd = 0.35;
            g.r2d.spawnFloatText(e.x, e.y - (e.jumpOffset || 0) - e.radius - 8, "INMUNE", "#e5c158", false);
            g.audio.beep(780, 0.035, "triangle", 0.022);
        }
        return;
    }

    if (e.hp <= 0 || e.broken || e.dying) return;
    const isChainHit = Boolean(opts?.isChainHit);
    const ev = g.events.emit("onHitDealt", { enemy: e, amount, isCrit });
    let baseAmt = ev.amount ?? amount;
    if (isCrit && (g.run?.critDmgBonus || 0) > 0) {
        baseAmt = baseAmt * (1 + g.run.critDmgBonus);
    }
    if (g.arenaMode === "theater" && g.theater?.inSpotlight) baseAmt = baseAmt * 1.15;
    if (e.kind === "theater_princess") baseAmt = baseAmt * getPrincessDamageMult(g);
    const hasDryRust = Array.isArray(g.run?.synergies) && g.run.synergies.includes("syn_dry_rust");
    baseAmt = baseAmt * getStatusDamageTakenMult(e, { dryRust: hasDryRust }) * getRunBonusDmgMult(g.run, e);
    if ((e.aphemBackstabVuln || 0) > 0) baseAmt = baseAmt * 1.35;
    if ((g.run?.escotillaFirstHitDmgBonus || 0) > 0 && e.hp >= e.maxHp) {
        baseAmt = baseAmt * (1 + g.run.escotillaFirstHitDmgBonus);
    }
    if ((g.run?.escotillaMultiStatusDmgBonus || 0) > 0 && e.statuses) {
        const st = e.statuses;
        let activeCnt = 0;
        for (const k of ["tension", "escarcha", "fisura", "eco", "oxido", "marca", "carga", "bruma"]) {
            if ((st[k] || 0) > 0) activeCnt++;
        }
        if ((st.frozenTimer || 0) > 0 && !(st.escarcha > 0)) activeCnt++;
        if (activeCnt >= 2) baseAmt = baseAmt * (1 + g.run.escotillaMultiStatusDmgBonus);
    }
    if (e.isDummy) {
        const finalDummyAmt = g.debug?.flags?.oneHitKill ? Math.max(e.maxHp, amount) : Math.max(1, Math.round(amount));
        onDummyDamaged(g, e, finalDummyAmt, isCrit, dirX, dirY);
        return;
    }
    if (g.arenaMode !== "bestiary" && !g.inRefugioMuseum && !e.isAlly && !e.museumDisplay && g.save && markEnemySeen(g.save, e.kind)) {
        persistSave(g.save);
    }
    const wasAlive = e.hp > 0;
    const finalAmt = g.debug?.flags?.oneHitKill ? Math.max(99999, baseAmt) : Math.max(1, Math.round(baseAmt));
    e.hp -= finalAmt;
    if ((e.kind === "princess_arm_left" || e.kind === "princess_arm_right") && e.hp <= 0 && !e.broken) {
        breakPrincessArm(g, e);
        return;
    }
    if (!isChainHit) {
        e.hitFlash = isCrit ? 0.058 : 0.042;
        e.squashX = isCrit ? 1.26 : 1.15; e.squashY = isCrit ? 0.76 : 0.86;
    }

    const kbMag = (e.kind === "chess_boss" || e.kind === "theater_princess" || e.kind === "deux_boss" || e.kind?.startsWith("princess_")) ? 0 : (e.bossTitle ? (isCrit ? 60 : 20) : (isCrit ? 210 : 100)) * getRunKnockbackMult(g.run, e);
    e.kbX = (e.kbX || 0) + dirX * kbMag; e.kbY = (e.kbY || 0) + dirY * kbMag;

    g.r2d.spawnFloatText(e.x + (Math.random() - 0.5) * 14, e.y - e.radius - 4, isCrit ? `★-${finalAmt}` : `-${finalAmt}`, isChainHit ? "#9ce6f2" : (isCrit ? "#e5c158" : "#f4f3ec"), isCrit);
    if (!isChainHit) {
        g.r2d.spawnDirectionalBurst(e.x, e.y, dirX, dirY, isCrit ? "#e5c158" : "#f4f3ec", isCrit ? 11 : 5, isCrit ? 225 : 145);
        g.r2d.addShake(isCrit ? 4.2 : 1.3);
    }

    if (g.getEquippedSkill()) {
        g.ship.offCd = Math.max(0, g.ship.offCd - (isCrit ? 0.85 : 0.42));
    }

    if (isCrit) { g.r2d.addChroma(1.6); g.audio.playSfx("crit"); if (!isChainHit) triggerHaptic("tap", g.save?.settings); }
    else if (!isChainHit) g.audio.playSfx("hit");

    const chainRank = g.run?.voltChainRank || 0;
    if (chainRank > 0 && !isChainHit && !e.isAlly && !e.museumDisplay && !e.broken && !e.dying && !e.invuln && g.enemies?.length > 1) {
        const candidates = [];
        for (const o of g.enemies) {
            if (!o || o === e || o.isAlly || o.museumDisplay || o.broken || o.dying || o.invuln || o.hp <= 0 || (o.jumpOffset || 0) > 22) continue;
            const d = Math.hypot(o.x - e.x, o.y - e.y);
            if (d <= 155) candidates.push({ o, d });
        }
        if (candidates.length > 0) {
            candidates.sort((a, b) => a.d - b.d);
            const arcDmg = Math.max(1, Math.round(finalAmt * 0.25));
            g.audio?.playSfx?.("volt_arc");
            for (const { o, d } of candidates.slice(0, chainRank)) {
                g.r2d?.spawnParticles?.(o.x, o.y, "#6ee7ff", 3, 95);
                const len = d || 1;
                damageEnemy(g, o, arcDmg, false, (o.x - e.x) / len, (o.y - e.y) / len, { isChainHit: true });
            }
        }
    }

    if (e.kind === "chess_boss" && e.phase === 1 && e.hp <= 0) triggerChessBossPhase2(g, e);

    // Pure proc engine hooks (5 families x 4 roles, 10 Dúos & 8 Impact Chips; chainMask prevents infinite loops!)
    syncRunProcHooks(g, { onDamage: (fo, dmg, dOpts) => damageEnemy(g, fo, dmg, false, 0, -1, dOpts) });
    const hitProcCoeff = opts?.procCoeff !== undefined ? opts.procCoeff : (isChainHit ? 0 : 1.0);
    if (!e.isAlly && !e.museumDisplay && g._procHooks) {
        if (opts?.isSkillHit) {
            notifySkillHit(g, e, finalAmt, { procCoeff: hitProcCoeff });
        }
        emitProcEvent(g, "onHit", {
            enemy: e,
            dmg: finalAmt,
            isCrit,
            procCoeff: hitProcCoeff,
            chainMask: opts?.procChainMask
        });
        if (wasAlive && e.hp <= 0 && !e.isDummy) {
            emitProcEvent(g, "onKill", {
                enemy: e,
                dmg: finalAmt,
                isCrit,
                procCoeff: 1.0,
                chainMask: opts?.procChainMask
            });
        }
    }
}

export function damagePlayer(g, sourceName, dmg = 1) {
    if (g.mode === "PROLOGUE") { g.damagePrologueShip?.(dmg); return; }
    const inMuseumDuel = g.mode === "REFUGIO" && Boolean(g.inRefugioMuseum && g.bestiary?.duelEnemy);
    if (g.debug?.flags?.godMode || g.ship.iFrames > 0 || (g.mode !== "COMBAT" && !inMuseumDuel)) return;
    const isHeavyPreview = (dmg <= 4 ? Math.round(dmg * HP_PER_HEART) : Math.round(dmg)) >= 35;
    if (tryScarfInterceptHit(g, { heavy: isHeavyPreview })) return;
    const zoneMult = getZoneDamageMult(g.roomState?.floor || 1, g.roomState?.room || 1);
    const isBestiary = g.arenaMode === "bestiary" || inMuseumDuel;
    const diffDmgMult = isBestiary ? 1 : (g.run?.playerDmgTakenMult || 1);
    const diffIFrames = isBestiary ? 0 : (g.run?.difficultyIFramesBonus || 0);
    const rawScaled = dmg <= 4 ? Math.round(dmg * HP_PER_HEART * zoneMult) : Math.round(dmg);
    const scaledByDiff = Math.max(1, Math.round(rawScaled * diffDmgMult));
    const springDR = computeHyperbolicDR(getChipCount(g.run, "chip_spring"));
    const afterSpring = Math.max(1, Math.round(scaledByDiff * (1 - springDR)));
    const amount = Math.max(4, afterSpring - (g.run.armorReduction || 0));
    const isHeavy = scaledByDiff >= 35;

    g.run.hp -= amount;
    g.run.tookDamage = true;
    g.ship.iFrames = Math.max(0.45, (isHeavy ? 1.2 : 1.05) + (g.run.bonusIFrames || 0) + diffIFrames);
    if ((g.run.armorRank || 0) > 0) {
        g.r2d.spawnRing(g.ship.x, g.ship.y, "#9ce6f2", 85 + g.run.armorRank * 20);
        for (const e of g.enemies) {
            if (!e) continue;
            const dx = e.x - g.ship.x, dy = e.y - g.ship.y;
            const d = Math.hypot(dx, dy) || 1;
            if (d < 135) {
                e.kbX = (e.kbX || 0) + (dx / d) * (150 + g.run.armorRank * 55);
                e.kbY = (e.kbY || 0) + (dy / d) * (150 + g.run.armorRank * 55);
            }
        }
    }
    g.ship.hitFlash = 0.2;
    g.ship.scaleX = 1.32; g.ship.scaleY = 0.7;
    g.hpAlertTimer = 2.6;
    g.hitStop = isHeavy ? 0.08 : 0.065;
    g.slowMoTimer = isHeavy ? 0.34 : 0.28;
    g.r2d.addShake(isHeavy ? 14 : 10);
    g.r2d.addChroma(isHeavy ? 9 : 7);
    g.r2d.addFlash(isHeavy ? 0.30 : 0.24, "255, 52, 68");
    g.r2d.spawnParticles(g.ship.x, g.ship.y, "#ff3b4e", isHeavy ? 20 : 14, 220);
    g.r2d.spawnFloatText(g.ship.x, g.ship.y - 26, `-${amount}`, isHeavy ? "#ff384c" : "#ff8a96", isHeavy);
    g.audio.playSfx("player_hurt");
    triggerHaptic(isHeavy ? "heavy" : "hit", g.save?.settings);
    if (g.arenaMode === "theater" && g.theater && (g.theater.hurtNarratorCd || 0) <= 0 && g.run.hp > 0) {
        g.theater.hurtNarratorCd = 7.5;
        sayNarrator(g, pickNarratorLine("player_hurt"), 2800);
    }
    g.events.emit("onDamageTaken", { sourceName, amount });
    g.syncHUD(false);
    if (g.run.hp <= 0) {
        if (isBestiary) {
            stopBestiaryDuel(g, false);
            g.ui?.toast?.("Simulación reiniciada · HP restaurado");
        } else if (!g.run.escotillaReviveUsed && (g.run.escotillaRevivePct || 0) > 0) {
            g.run.escotillaReviveUsed = true;
            g.run.hp = Math.max(1, Math.round(g.run.maxHp * g.run.escotillaRevivePct));
            g.ship.iFrames = Math.max(g.ship.iFrames || 0, 1.8);
            g.r2d?.spawnRing?.(g.ship.x, g.ship.y, "#ffe88e", 110);
            g.r2d?.spawnParticles?.(g.ship.x, g.ship.y, "#ffe88e", 22, 220);
            g.r2d?.spawnFloatText?.(g.ship.x, g.ship.y - 32, "¡RESPALDO!", "#ffe88e", true);
            g.audio?.playSfx?.("seal");
            g.ui?.toast?.(`¡Respaldo activado! Chasis restaurado al ${Math.round(g.run.escotillaRevivePct * 100)}%`);
            g.syncHUD(false);
        } else {
            g.triggerDeath(sourceName);
        }
    }
}

export function maybeDropZoneSkillPart(g, x, y, guaranteed = false, arcOpts = null) {
    if (!g.save.skillParts) g.save.skillParts = { shield: 0, flare: 0, greatsword: 0, emp: 0, chrono: 0 };
    const unlocked = g.save.unlockedSkills || [];
    const pool = [];
    if (!unlocked.includes("shield") && (g.save.skillParts.shield || 0) < 3) pool.push("shield");
    if (!unlocked.includes("flare") && (g.save.skillParts.flare || 0) < 3) pool.push("flare");
    if (!unlocked.includes("greatsword") && (g.save.skillParts.greatsword || 0) < 3) pool.push("greatsword");
    if (!pool.length) return;
    if (!guaranteed && Math.random() > 0.38) return;

    const pickKey = pool[(Math.random() * pool.length) | 0];
    const skCfg = SKILLS_REGISTRY[pickKey];
    const orbOpts = arcOpts
        ? { ...arcOpts, sprite: "gift", rarity: "rare", size: 28 }
        : { sprite: "gift", rarity: "rare", size: 26 };
    g.r2d.spawnTeleportOrb(x, y - 10, "part", "#e5c158", () => {
        g.save.skillParts[pickKey] = Math.min(3, (g.save.skillParts[pickKey] || 0) + 1);
        persistSave(g.save);
        const nowCount = g.save.skillParts[pickKey];
        g.audio.playSfx("loot_rare_chime");
        g.ui.toast(`¡Pieza obtenida: ${skCfg.partName} (${nowCount}/${skCfg.partsReq})!${nowCount >= skCfg.partsReq ? " Ensámblala en la Armería." : ""}`);
    }, orbOpts);
}

export function openRewardChest(g) {
    if (!g.chest || g.chest.opened) return;
    g.chest.opened = true;
    g.chest.openT = 0;
    const tier = resolveChestTier(g.chest);
    const meta = CHEST_TIER_META[tier] || CHEST_TIER_META.normal;
    const isSpecial = tier !== "normal";
    const isElite = tier === "elite";

    g.audio.playSfx("chest_open", { tier });
    g.r2d.addShake(meta.shake);
    g.r2d.spawnRing(g.chest.x, g.chest.y, meta.ringColor, isElite ? 124 : (isSpecial ? 104 : 90));
    g.r2d.spawnParticles(g.chest.x, g.chest.y, meta.sparkColor, isElite ? 28 : (isSpecial ? 22 : 16), isElite ? 240 : 205);
    if (isElite) g.r2d.addFlash?.(0.14, "255, 226, 138");

    const rewardMult = g.run?.pactRewardMult || 1;
    const goldCount = isElite ? 5 : (isSpecial ? 4 : 2);
    const goldPerOrb = Math.round((isElite ? 7 : 6) * (g.run?.goldGainMult || 1) * rewardMult);

    let slot = 0;
    const fanCount = goldCount + 2;
    const nextArc = (spreadMul = 1) => {
        const idx = slot++;
        const fan = -Math.PI * 0.5 + (((idx % Math.max(1, fanCount)) - (fanCount - 1) * 0.5) * 0.42) + (Math.random() - 0.5) * 0.16;
        return {
            fromChest: true,
            angle: (fan + (idx % 2 === 0 ? 0.35 : -0.35)) * spreadMul,
            popSpeed: 108 + Math.random() * 68,
            vz: 195 + Math.random() * 65,
            launchDelay: 0.12 + idx * 0.055,
            delay: 1.05 + idx * 0.06
        };
    };

    for (let k = 0; k < goldCount; k++) {
        g.r2d.spawnTeleportOrb(g.chest.x, g.chest.y, "gold", "#e5c158", () => {
            g.run.gold += goldPerOrb;
            g.audio.playSfx("pickup_gold");
            pushPickupPulse("gold", `+${goldPerOrb}`, "gold");
            g.syncHUD(false);
        }, { ...nextArc(1), sprite: "gold", rarity: "common", size: 20 });
    }
    const zone = Math.max(1, Math.min(3, g.roomState?.floor || 1));
    const flowerChance = Math.min(0.95, (isElite ? 1.0 : (isSpecial ? 1.0 : 0.34)) * rewardMult);
    if (isSpecial || Math.random() < flowerChance) {
        const bundle = rollFlowerContainer(zone, isSpecial);
        const bonusAmt = rewardMult > 1 ? Math.max(bundle.amount, Math.round(bundle.amount * rewardMult)) : bundle.amount;
        const fRarity = bundle.id === "saco" ? "epic" : (bundle.id === "maceta" ? "rare" : (bundle.id === "ramo" ? "uncommon" : "common"));
        g.r2d.spawnTeleportOrb(g.chest.x, g.chest.y, "flower", bundle.color, () => {
            g.save.flores += bonusAmt; persistSave(g.save);
            g.audio.playSfx(fRarity === "epic" ? "loot_epic_chime" : (fRarity === "rare" ? "loot_rare_chime" : (bonusAmt > 1 ? "flower_rare" : "pickup_flower")));
            pushPickupPulse(bundle.sprite || "flower", bonusAmt > 1 ? `${bundle.label} +${bonusAmt}` : "+1", "flower");
            g.syncHUD(false);
        }, { ...nextArc(1), sprite: bundle.sprite || "flower_simple", rarity: fRarity, size: fRarity === "epic" ? 32 : (fRarity === "rare" ? 28 : 25) });
    }
    const seedChance = isElite ? 0.80 : (isSpecial ? 0.62 : 0.28);
    if (Math.random() < seedChance) {
        const seedSpec = rollSeedVariety(zone, isSpecial || isElite);
        const sRarity = seedSpec.id === "eclipse" ? "epic" : (seedSpec.id === "aurora" ? "rare" : "uncommon");
        g.r2d.spawnTeleportOrb(g.chest.x, g.chest.y, "seed", seedSpec.color, () => {
            addSeedToSave(g.save, seedSpec.id, 1); persistSave(g.save);
            g.audio.playSfx(sRarity === "epic" ? "loot_epic_chime" : (sRarity === "rare" ? "loot_rare_chime" : "pickup"));
            pushPickupPulse(seedSpec.sprite || "seed", seedSpec.id === "luna" ? "+1" : `${seedSpec.name}`, "seed");
        }, { ...nextArc(1), sprite: seedSpec.sprite || "seed_luna", rarity: sRarity, size: sRarity === "epic" ? 30 : 26 });
    }
    maybeDropZoneSkillPart(g, g.chest.x, g.chest.y, isSpecial, nextArc(1));

    // Common Gifts ONLY (never Memory CG relics or unique 1/1 relics!)
    const commonGiftChance = isElite ? 0.65 : (isSpecial ? 0.42 : 0.18);
    if (Math.random() < commonGiftChance) {
        const cId = rollCommonGiftId(g.save);
        const cg = COMMON_GIFT_CATALOG[cId];
        if (cg) {
            g.r2d.spawnTeleportOrb(g.chest.x, g.chest.y, "gift", "#a4f0c4", () => {
                if (!Array.isArray(g.save.gifts)) g.save.gifts = [];
                g.save.gifts.push(cId);
                persistSave(g.save);
                g.audio.playSfx("loot_rare_chime");
                pushPickupPulse(cg.sprite || "gift", `${cg.name} (${cg.buff?.shortTag || "buff"})`, "gift");
                g.syncHUD(false);
            }, { ...nextArc(1), sprite: cg.sprite || "gift", rarity: "rare", size: 28 });
        }
    }

    // Run Chips (stackable Impact Chips in special/elite chests, alongside Common Gifts!)
    const chipChance = isElite ? 0.48 : (isSpecial ? 0.25 : 0);
    if (chipChance > 0 && Math.random() < chipChance) {
        const [chipPick] = rollProcChipChoices(g.run, 1);
        if (chipPick) {
            g.r2d.spawnTeleportOrb(g.chest.x, g.chest.y, "chip", "#8ff0c2", () => {
                const stacks = addChipToRun(g.run, chipPick.id, 1);
                if (Array.isArray(g.run.boons)) g.run.boons.push(`◈ ${chipPick.title}${stacks > 1 ? ` ×${stacks}` : ""}`);
                syncRunProcHooks(g);
                g.audio.playSfx("loot_rare_chime");
                pushPickupPulse(chipPick.spriteId || "boon_chip", `${chipPick.title}${stacks > 1 ? ` ×${stacks}` : ""}`, "boon");
                g.syncHUD(false);
            }, { ...nextArc(1), sprite: chipPick.spriteId || "boon_chip", rarity: "rare", size: 28 });
        }
    }

    // Rare Experimental Relics (Nivel 5C: Sobrepeso or 1B <-> 2B adapter in elite chests!)
    if (isElite && Math.random() < 0.28) {
        const rareDrop = rollRareRelicDrop(g.run, g.save?.equippedWeapon || "pulse");
        if (rareDrop) {
            const isSobr = rareDrop.kind === "sobrepeso";
            const rTitle = isSobr ? rareDrop.relic.title : rareDrop.mod.title;
            const rSprite = isSobr ? "chip_sobrepeso" : "boon_chip";
            g.r2d.spawnTeleportOrb(g.chest.x, g.chest.y, "chip", "#f0b965", () => {
                if (isSobr) grantSobrepeso(g.run);
                else applyRareConversionToRun(g.run, rareDrop.mod.id);
                g.audio.playSfx("loot_epic_chime");
                pushPickupPulse(rSprite, rTitle, "boon");
                g.ui?.toast?.(isSobr ? "Reliquia rara: ¡Sobrepeso!" : `Conversión rara: ${rTitle} (3.ª ranura de taller)`);
                g.syncHUD(false);
            }, { ...nextArc(1), sprite: rSprite, rarity: "epic", size: 30 });
        }
    }

    const healBonusChance = g.run?.difficultyHealDropBonus || 0;
    if (healBonusChance > 0 && g.run.hp < g.run.maxHp && Math.random() < healBonusChance) {
        g.r2d.spawnTeleportOrb(g.chest.x, g.chest.y, "heart", "#ff6e88", () => {
            g.run.hp = Math.min(g.run.maxHp, g.run.hp + HP_PER_HEART);
            g.audio.playSfx("pickup");
            g.r2d.spawnFloatText(g.ship.x, g.ship.y - 26, `+${HP_PER_HEART} ♥`, "#ff6e88", false);
            g.syncHUD(false);
        }, { ...nextArc(1), sprite: "heart", rarity: "uncommon", size: 24 });
    }
}
