// Block 4: Side-Scroll Flight Minigame Module (Brecha de Vuelo — NieR:Automata / Flappy-Dash style)

import { VoxelMap } from "../engine/voxel-map.js";
import { persistSave } from "../core/save.js";
import { SKILL_COOLDOWNS } from "../data/catalog.js";

const SMALL_W = 575, SMALL_H = 315;

export function startMinigameRoom(g, floor, room) {
    if (g.run) g.run.minigameDoneThisRun = true;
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
        spawnObsTimer: 1.0,
        spawnEnemyTimer: 1.35
    };

    g.ship.x = -360; g.ship.y = 0;
    g.ship.vx = 0; g.ship.vy = 0;
    g.ship.dashVx = 0; g.ship.dashVy = 0;
    g.ship.angle = Math.PI / 2;
    g.ship.iFrames = 1.0;
    g.cam.x = 0; g.cam.y = 0;

    const sk = g.getEquippedSkill();
    const maxCd = SKILL_COOLDOWNS[sk] * (sk === "shield" ? (g.run?.defCdMult || 1) : (g.run?.offCdMult || 1));
    if (sk === "shield") g.ship.defCd = Math.min(g.ship.defCd, maxCd * 0.5);
    else g.ship.offCd = Math.min(g.ship.offCd, maxCd * 0.5);
    g.wasSkillCooling = true;

    g.syncMobileButtons();
    g.audio.playBgm("minigame");
    g.ui.toast("BRECHA DE VUELO // ESQUIVA PILARES Y DERROTA OLEADAS");
    g.syncHUD(true);
    g.syncCrtVisibility();
}

export function updateMinigame(g, dt, nowSec) {
    const mg = g.minigame;
    if (!mg || g.roomState.cleared) return;

    mg.elapsed += dt;
    mg.scrollOffset += mg.scrollSpeed * dt;
    g.ship.angle = Math.PI / 2;
    g.ship.x = Math.max(-g.arenaW + 38, Math.min(-60, g.ship.x));
    g.ship.y = Math.max(-g.arenaH + 34, Math.min(g.arenaH - 34, g.ship.y));

    mg.spawnObsTimer -= dt;
    if (mg.spawnObsTimer <= 0 && mg.elapsed < mg.duration - 2.2) {
        mg.spawnObsTimer = Math.max(1.25, 1.85 - g.roomState.floor * 0.14);
        const gapH = Math.max(138, 166 - g.roomState.floor * 8);
        const gapY = (Math.random() - 0.5) * (g.arenaH * 2 - gapH - 120);
        mg.obstacles.push({
            x: g.arenaW + 64, w: 44, gapY, gapH,
            brokenTop: false, brokenBottom: false
        });
    }

    mg.spawnEnemyTimer -= dt;
    if (mg.spawnEnemyTimer <= 0 && mg.elapsed < mg.duration - 1.8) {
        mg.spawnEnemyTimer = Math.max(1.05, 1.55 - g.roomState.floor * 0.12);
        const ey = (Math.random() - 0.5) * (g.arenaH * 1.55);
        const eHp = 1.8 + g.roomState.floor * 0.6;
        g.enemies.push({
            kind: "mg_drone", x: g.arenaW + 34, y: ey,
            vx: -(185 + g.roomState.floor * 24), vy: Math.sin(nowSec * 3) * 55,
            kbX: 0, kbY: 0, aimX: -1, aimY: 0,
            squashX: 1, squashY: 1, hp: eHp, maxHp: eHp, hitFlash: 0,
            radius: 15, fireTimer: 0.9 + Math.random() * 0.6,
            hasLOS: true, visibleInLight: true,
            displayName: "INTERCEPTOR", bossTitle: null
        });
    }

    for (let i = mg.obstacles.length - 1; i >= 0; i--) {
        const ob = mg.obstacles[i];
        ob.x -= mg.scrollSpeed * dt;
        if (ob.x < -g.arenaW - 90) { mg.obstacles.splice(i, 1); continue; }
        const topEnd = ob.gapY - ob.gapH / 2;
        const botStart = ob.gapY + ob.gapH / 2;
        if (Math.abs(g.ship.x - ob.x) < ob.w / 2 + 12) {
            const hitTop = !ob.brokenTop && (g.ship.y - 11 < topEnd);
            const hitBot = !ob.brokenBottom && (g.ship.y + 11 > botStart);
            if ((hitTop || hitBot) && g.ship.shieldTimer <= 0) {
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
            g.damagePlayer("Interceptor de Vuelo", 1);
            e.hp = 0;
        }
        if (e.x < -g.arenaW - 50) g.enemies.splice(i, 1);
    }

    if (mg.elapsed >= mg.duration) {
        for (const ob of mg.obstacles) {
            g.r2d.spawnParticles(ob.x, ob.gapY - ob.gapH / 2 - 40, "#d8b458", 8, 180);
            g.r2d.spawnParticles(ob.x, ob.gapY + ob.gapH / 2 + 40, "#d8b458", 8, 180);
        }
        mg.obstacles = [];
        g.enemies = [];
        g.save.stats.minigamesCleared = (g.save.stats.minigamesCleared || 0) + 1;
        persistSave(g.save);
        g.slowMoTimer = 0.25;
        g.onRoomCleared();
    }
}
