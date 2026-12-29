// Modular Damage Resolution, Skill Part Drops & Reward Chest Loot (extracted from combat.js)
// 100% DOM-free.

import { persistSave } from "../../core/save.js";
import { SKILLS_REGISTRY } from "../../data/catalog.js";
import { rollFlowerContainer, rollSeedVariety, addSeedToSave } from "../../data/flowers.js";
import { HP_PER_HEART, getZoneDamageMult } from "../../data/enemies-config.js";
import { triggerChessBossPhase2 } from "../chess-boss.js";
import { pushPickupPulse } from "../../ui/hud-and-scanner.js";
import { getPrincessDamageMult, breakPrincessArm } from "../theater-mode.js";
import { markEnemySeen, onDummyDamaged, stopBestiaryDuel } from "../bestiary-room.js";
import { pickNarratorLine } from "../../dialogue/story/theater.js";
import { sayNarrator } from "../../ui/theater-ui.js";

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
    if (g.arenaMode === "theater" && g.theater?.inSpotlight) baseAmt = baseAmt * 1.15;
    if (e.kind === "theater_princess") baseAmt = baseAmt * getPrincessDamageMult(g);
    if (e.isDummy) {
        const finalDummyAmt = g.debug?.flags?.oneHitKill ? Math.max(e.maxHp, amount) : Math.max(1, Math.round(amount));
        onDummyDamaged(g, e, finalDummyAmt, isCrit, dirX, dirY);
        return;
    }
    if (g.arenaMode !== "bestiary" && !g.inRefugioMuseum && !e.isAlly && !e.museumDisplay && g.save && markEnemySeen(g.save, e.kind)) {
        persistSave(g.save);
    }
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

    const kbMag = (e.kind === "chess_boss" || e.kind === "theater_princess" || e.kind === "deux_boss" || e.kind?.startsWith("princess_")) ? 0 : (e.bossTitle ? (isCrit ? 60 : 20) : (isCrit ? 210 : 100));
    e.kbX = (e.kbX || 0) + dirX * kbMag; e.kbY = (e.kbY || 0) + dirY * kbMag;

    g.r2d.spawnFloatText(e.x + (Math.random() - 0.5) * 14, e.y - e.radius - 4, isCrit ? `★-${finalAmt}` : `-${finalAmt}`, isChainHit ? "#9ce6f2" : (isCrit ? "#e5c158" : "#f4f3ec"), isCrit);
    if (!isChainHit) {
        g.r2d.spawnDirectionalBurst(e.x, e.y, dirX, dirY, isCrit ? "#e5c158" : "#f4f3ec", isCrit ? 11 : 5, isCrit ? 225 : 145);
        g.r2d.addShake(isCrit ? 4.2 : 1.3);
    }

    if (g.getEquippedSkill()) {
        g.ship.offCd = Math.max(0, g.ship.offCd - (isCrit ? 0.85 : 0.42));
    }

    if (isCrit) { g.r2d.addChroma(1.6); g.audio.playSfx("crit"); }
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
            for (const { o, d } of candidates.slice(0, Math.min(2, chainRank))) {
                g.r2d?.spawnParticles?.(o.x, o.y, "#6ee7ff", 3, 95);
                const len = d || 1;
                damageEnemy(g, o, arcDmg, false, (o.x - e.x) / len, (o.y - e.y) / len, { isChainHit: true });
            }
        }
    }

    if (e.kind === "chess_boss" && e.phase === 1 && e.hp <= 0) triggerChessBossPhase2(g, e);
}

export function damagePlayer(g, sourceName, dmg = 1) {
    if (g.mode === "PROLOGUE") { g.damagePrologueShip?.(dmg); return; }
    const inMuseumDuel = g.mode === "REFUGIO" && Boolean(g.inRefugioMuseum && g.bestiary?.duelEnemy);
    if (g.debug?.flags?.godMode || g.ship.iFrames > 0 || (g.mode !== "COMBAT" && !inMuseumDuel)) return;
    const zoneMult = getZoneDamageMult(g.roomState?.floor || 1, g.roomState?.room || 1);
    const isBestiary = g.arenaMode === "bestiary" || inMuseumDuel;
    const diffDmgMult = isBestiary ? 1 : (g.run?.playerDmgTakenMult || 1);
    const diffIFrames = isBestiary ? 0 : (g.run?.difficultyIFramesBonus || 0);
    const rawScaled = dmg <= 4 ? Math.round(dmg * HP_PER_HEART * zoneMult) : Math.round(dmg);
    const scaledByDiff = Math.max(1, Math.round(rawScaled * diffDmgMult));
    const amount = Math.max(4, scaledByDiff - (g.run.armorReduction || 0));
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
        } else {
            g.triggerDeath(sourceName);
        }
    }
}

export function maybeDropZoneSkillPart(g, x, y, guaranteed = false) {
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
    g.r2d.spawnTeleportOrb(x, y - 16, "flower", "#e5c158", () => {
        g.save.skillParts[pickKey] = Math.min(3, (g.save.skillParts[pickKey] || 0) + 1);
        persistSave(g.save);
        const nowCount = g.save.skillParts[pickKey];
        g.audio.playSfx("seal");
        g.ui.toast(`¡Pieza obtenida: ${skCfg.partName} (${nowCount}/${skCfg.partsReq})!${nowCount >= skCfg.partsReq ? " Ensámblala en la Armería." : ""}`);
    });
}

export function openRewardChest(g) {
    if (!g.chest || g.chest.opened) return;
    g.chest.opened = true;
    g.audio.playSfx("chest_open");
    g.r2d.addShake(5);
    g.r2d.spawnRing(g.chest.x, g.chest.y, "#e5c158", 92);
    g.r2d.spawnParticles(g.chest.x, g.chest.y, "#ffe596", 20, 210);

    const rewardMult = g.run?.pactRewardMult || 1;
    const goldCount = g.chest.isSpecial ? 4 : 2;
    const goldPerOrb = Math.round(6 * (g.run?.goldGainMult || 1) * rewardMult);
    for (let k = 0; k < goldCount; k++) {
        g.r2d.spawnTeleportOrb(g.chest.x, g.chest.y, "gold", "#e5c158", () => {
            g.run.gold += goldPerOrb; g.audio.playSfx("pickup_gold"); pushPickupPulse("gold", `+${goldPerOrb}`, "gold"); g.syncHUD(false);
        });
    }
    const zone = Math.max(1, Math.min(3, g.roomState?.floor || 1));
    const flowerChance = Math.min(0.95, 0.34 * rewardMult);
    if (g.chest.isSpecial || Math.random() < flowerChance) {
        const bundle = rollFlowerContainer(zone, Boolean(g.chest.isSpecial));
        const bonusAmt = rewardMult > 1 ? Math.max(bundle.amount, Math.round(bundle.amount * rewardMult)) : bundle.amount;
        g.r2d.spawnTeleportOrb(g.chest.x, g.chest.y, "flower", bundle.color, () => {
            g.save.flores += bonusAmt; persistSave(g.save);
            g.audio.playSfx(bonusAmt > 1 ? "flower_rare" : "pickup_flower");
            pushPickupPulse("flower", bonusAmt > 1 ? `${bundle.label} +${bonusAmt}` : "+1", "flower");
            g.syncHUD(false);
        });
    }
    if (g.chest.isSpecial ? Math.random() < 0.62 : Math.random() < 0.28) {
        const seedSpec = rollSeedVariety(zone, Boolean(g.chest.isSpecial));
        const isRareSeed = seedSpec.id === "aurora" || seedSpec.id === "eclipse";
        g.r2d.spawnTeleportOrb(g.chest.x, g.chest.y, "seed", seedSpec.color, () => {
            addSeedToSave(g.save, seedSpec.id, 1); persistSave(g.save);
            g.audio.playSfx(isRareSeed ? "flower_rare" : "pickup");
            pushPickupPulse("seed", seedSpec.id === "luna" ? "+1" : `${seedSpec.name}`, "seed");
        });
    }
    maybeDropZoneSkillPart(g, g.chest.x, g.chest.y, Boolean(g.chest.isSpecial));

    const healBonusChance = g.run?.difficultyHealDropBonus || 0;
    if (healBonusChance > 0 && g.run.hp < g.run.maxHp && Math.random() < healBonusChance) {
        g.r2d.spawnTeleportOrb(g.chest.x, g.chest.y, "flower", "#98dbab", () => {
            g.run.hp = Math.min(g.run.maxHp, g.run.hp + HP_PER_HEART);
            g.audio.playSfx("pickup");
            g.r2d.spawnFloatText(g.ship.x, g.ship.y - 26, `+${HP_PER_HEART} ♥`, "#98dbab", false);
            g.syncHUD(false);
        });
    }
}
