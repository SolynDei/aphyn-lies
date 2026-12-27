// Block 4: Side-Scroll Flight Minigame Module (Brecha de Vuelo — NieR:Automata / Flappy-Dash style)

import { VoxelMap } from "../engine/voxel-map.js";
import { persistSave } from "../core/save.js";
import { SKILL_COOLDOWNS } from "../data/catalog.js";
import { HP_PER_HEART } from "../data/enemies-config.js";
import { rollFlowerContainer } from "../data/flowers.js";
import { pushPickupPulse } from "../ui/hud-and-scanner.js";

const SMALL_W = 575, SMALL_H = 315;

export function startMinigameRoom(g, floor, room, continuation = null) {
    if (g.run) g.run.minigameDoneThisRun = true;
    g.mode = "COMBAT";
    g.pasilloState = null;
    g.dungeon = null;
    g.theater = null;
    g.reality = null;
    g.deux = null;
    g.bestiary = null;
    if (g.ship) g.ship.dead = false;
    g.deathSeq = null;
    g.clearRoomObjects?.();

    g.scrollCamera = false;
    g.arenaW = SMALL_W;
    g.arenaH = SMALL_H;
    g.arenaMode = "minigame";
    g.voxelMap = new VoxelMap(SMALL_W, SMALL_H, 10);
    g.voxelMap.generateOpenRoom(false, "bunker");

    g.roomState = {
        floor, room, isBossRoom: false, isMinigame: true,
        wave: 1, maxWaves: 1, waveTimer: 99, cleared: false
    };
    g.minigame = {
        elapsed: 0,
        duration: 21,
        scrollSpeed: 230 + floor * 26,
        scrollOffset: 0,
        obstacles: [],
        orbs: [],
        orbsCollected: 0,
        perfectRun: true,
        startHp: g.run?.hp ?? null,
        continuation: continuation || null,
        spawnObsTimer: 1.0,
        spawnEnemyTimer: 1.35
    };

    g.ship.x = -360; g.ship.y = 0;
    g.ship.vx = 0; g.ship.vy = 0;
    g.ship.dashVx = 0; g.ship.dashVy = 0;
    g.ship.angle = Math.PI / 2;
    g.ship.iFrames = 1.0;
    g.cam.x = 0; g.cam.y = 0;

    const sk = typeof g.getEquippedSkill === "function" ? g.getEquippedSkill() : null;
    if (sk) {
        const maxCd = (SKILL_COOLDOWNS[sk] || 8) * (sk === "shield" ? (g.run?.defCdMult || 1) : (g.run?.offCdMult || 1));
        if (sk === "shield") g.ship.defCd = Math.min(g.ship.defCd || 0, maxCd * 0.5);
        else g.ship.offCd = Math.min(g.ship.offCd || 0, maxCd * 0.5);
        g.wasSkillCooling = true;
    } else {
        g.ship.offCd = 0;
        g.ship.defCd = 0;
        g.ship.skillReadyPct = 1;
        g.wasSkillCooling = false;
    }

    g.syncMobileButtons?.();
    g.audio?.playBgm?.("minigame");
    g.ui?.toast?.("BRECHA DE VUELO // ESQUIVA PILARES, RECOGE ORBES Y DERROTA OLEADAS");
    g.syncHUD?.(true);
    g.syncCrtVisibility?.();
}

export function updateMinigame(g, dt, nowSec) {
    const mg = g.minigame;
    if (!mg || g.roomState?.cleared) return;

    if (mg.startHp !== null && g.run && g.run.hp < mg.startHp) {
        mg.perfectRun = false;
    }

    const floor = g.roomState.floor || 1;
    mg.elapsed += dt;
    mg.scrollOffset += mg.scrollSpeed * dt;
    g.ship.angle = Math.PI / 2;
    g.ship.x = Math.max(-g.arenaW + 38, Math.min(-60, g.ship.x));
    g.ship.y = Math.max(-g.arenaH + 34, Math.min(g.arenaH - 34, g.ship.y));

    mg.spawnObsTimer -= dt;
    if (mg.spawnObsTimer <= 0 && mg.elapsed < mg.duration - 2.2) {
        mg.spawnObsTimer = Math.max(1.25, 1.85 - floor * 0.14);
        const gapH = Math.max(138, 166 - floor * 8);
        const gapY = (Math.random() - 0.5) * (g.arenaH * 2 - gapH - 120);
        const obsX = g.arenaW + 64;
        const pillarHp = 35 + floor * 15;
        mg.obstacles.push({
            x: obsX, w: 44, gapY, gapH,
            topHp: pillarHp, maxTopHp: pillarHp,
            botHp: pillarHp, maxBotHp: pillarHp,
            brokenTop: false, brokenBottom: false
        });
        if (!Array.isArray(mg.orbs)) mg.orbs = [];
        mg.orbs.push({
            x: obsX,
            y: gapY,
            r: 14
        });
    }

    mg.spawnEnemyTimer -= dt;
    if (mg.spawnEnemyTimer <= 0 && mg.elapsed < mg.duration - 1.8) {
        mg.spawnEnemyTimer = Math.max(1.05, 1.55 - floor * 0.12);
        const ey = (Math.random() - 0.5) * (g.arenaH * 1.55);
        const pactHpMult = g.run?.pactHpMult || 1;
        const eHp = Math.round(HP_PER_HEART * (1.25 + floor * 0.45) * pactHpMult);
        g.enemies.push({
            kind: "mg_drone", x: g.arenaW + 34, y: ey,
            vx: -(185 + floor * 24), vy: Math.sin(nowSec * 3) * 55,
            kbX: 0, kbY: 0, aimX: -1, aimY: 0,
            squashX: 1, squashY: 1, hp: eHp, maxHp: eHp, hitFlash: 0,
            radius: 15, fireTimer: 0.9 + Math.random() * 0.6,
            hasLOS: true, visibleInLight: true,
            displayName: "INTERCEPTOR", bossTitle: null
        });
    }

    if (Array.isArray(mg.orbs)) {
        const rewardMult = g.run?.pactRewardMult || 1;
        const goldGain = Math.max(1, Math.round(8 * (g.run?.goldGainMult || 1) * rewardMult));
        for (let i = mg.orbs.length - 1; i >= 0; i--) {
            const orb = mg.orbs[i];
            orb.x -= mg.scrollSpeed * dt;
            if (orb.x < -g.arenaW - 90) {
                mg.orbs.splice(i, 1);
                continue;
            }
            if (Math.hypot(g.ship.x - orb.x, g.ship.y - orb.y) < 26) {
                mg.orbs.splice(i, 1);
                mg.orbsCollected = (mg.orbsCollected || 0) + 1;
                if (g.run) g.run.gold = (g.run.gold || 0) + goldGain;
                g.audio?.playSfx?.("minigame_orb");
                g.r2d?.spawnParticles?.(orb.x, orb.y, "#ffe596", 10, 150);
                g.r2d?.spawnRing?.(orb.x, orb.y, "#9ce6f2", 34);
                g.r2d?.spawnFloatText?.(orb.x, orb.y - 12, `+${goldGain} ORO`, "#ffe596", false);
                pushPickupPulse("gold", `+${goldGain}`, "gold");
                g.syncHUD?.(false);
            }
        }
    }

    for (let i = mg.obstacles.length - 1; i >= 0; i--) {
        const ob = mg.obstacles[i];
        ob.x -= mg.scrollSpeed * dt;
        if (ob.hitFlashTop > 0) ob.hitFlashTop = Math.max(0, ob.hitFlashTop - dt);
        if (ob.hitFlashBot > 0) ob.hitFlashBot = Math.max(0, ob.hitFlashBot - dt);
        if (ob.x < -g.arenaW - 90) { mg.obstacles.splice(i, 1); continue; }
        const topEnd = ob.gapY - ob.gapH / 2;
        const botStart = ob.gapY + ob.gapH / 2;
        if (Math.abs(g.ship.x - ob.x) < ob.w / 2 + 12) {
            const hitTop = !ob.brokenTop && (g.ship.y - 11 < topEnd);
            const hitBot = !ob.brokenBottom && (g.ship.y + 11 > botStart);
            if ((hitTop || hitBot) && g.ship.shieldTimer <= 0) {
                mg.perfectRun = false;
                g.damagePlayer("Pilar de Brecha de Vuelo", 1);
            }
        }
    }

    for (let i = g.enemies.length - 1; i >= 0; i--) {
        const e = g.enemies[i];
        e.visibleInLight = true; e.hasLOS = true;
        if (e.hitFlash > 0) e.hitFlash -= dt;
        e.x += (e.vx || -190) * dt;
        e.y += Math.sin(nowSec * 3.5 + i) * 65 * dt;
        e.y = Math.max(-g.arenaH + 34, Math.min(g.arenaH - 34, e.y));
        e.fireTimer -= dt;
        if (e.fireTimer <= 0 && e.x > g.ship.x + 80) {
            e.fireTimer = 1.45;
            g.spawnEnemyBullet(e.x - 12, e.y, -340, 0, false, 1);
        }
        if (Math.hypot(e.x - g.ship.x, e.y - g.ship.y) < e.radius + 11) {
            mg.perfectRun = false;
            g.damagePlayer("Interceptor de Vuelo", 1);
            e.hp = 0;
        }
        if (e.x < -g.arenaW - 50) g.enemies.splice(i, 1);
    }

    if (mg.startHp !== null && g.run && g.run.hp < mg.startHp) {
        mg.perfectRun = false;
    }

    if (mg.elapsed >= mg.duration) {
        for (const ob of mg.obstacles) {
            g.r2d?.spawnParticles?.(ob.x, ob.gapY - ob.gapH / 2 - 40, "#d8b458", 8, 180);
            g.r2d?.spawnParticles?.(ob.x, ob.gapY + ob.gapH / 2 + 40, "#d8b458", 8, 180);
        }
        mg.obstacles = [];
        mg.orbs = [];
        g.enemies = [];

        const rewardMult = g.run?.pactRewardMult || 1;
        const bundle = rollFlowerContainer(floor, Boolean(mg.perfectRun));
        const flowerAmt = rewardMult > 1
            ? Math.max(bundle.amount, Math.round(bundle.amount * rewardMult))
            : bundle.amount;
        const bonusGold = Math.round((mg.perfectRun ? 15 : 8) * (g.run?.goldGainMult || 1) * rewardMult);

        if (g.save) {
            g.save.flores = (g.save.flores || 0) + flowerAmt;
            if (!g.save.stats || typeof g.save.stats !== "object") g.save.stats = {};
            g.save.stats.minigamesCleared = (g.save.stats.minigamesCleared || 0) + 1;
            persistSave(g.save);
        }
        if (g.run) g.run.gold = (g.run.gold || 0) + bonusGold;

        g.audio?.playSfx?.("minigame_clear");
        pushPickupPulse("flower", flowerAmt > 1 ? `${bundle.label} +${flowerAmt}` : `+${flowerAmt}`, "flower");
        pushPickupPulse("gold", `+${bonusGold}`, "gold");
        const isServerRun = mg.continuation?.mode === "server_return";
        g.ui?.toast?.(mg.perfectRun
            ? `¡BRECHA PERFECTA! +${flowerAmt} Flores, +${bonusGold} Oro${isServerRun ? " y +1 MEJORA" : ""}`
            : `¡BRECHA SUPERADA! +${flowerAmt} ${flowerAmt === 1 ? "Flor" : "Flores"}, +${bonusGold} Oro${isServerRun ? " y +1 MEJORA" : ""}`);

        g.slowMoTimer = 0.25;
        g.syncHUD?.(false);
        g.onRoomCleared();
    }
}
