// Zona 3 — «Deux / Deux Dei» Interactive Click Power Clash (Normal + Final 1 HP Climax Clash!)
// Dynamic camera zoom, tilt, chromatic pulse & Saphy vs Aphyn resonance clash!
// 100% DOM-free.

import { DEUX_W, DEUX_DMG, DEUX_CLASH_CFG, DEUX_CAM_DEFAULTS } from "./constants.js";
import { startDeuxDefeat } from "./cinematics.js";

export function startDeuxClash(g, boss, { isFinal = false } = {}) {
    const d = g.deux;
    if (!d || d.clash?.active || d.defeating || d.transforming || d.introActive) return false;
    const isP2 = d.phase === 2;
    g.bullets = [];
    d.laserSweeps = [];
    d.fallenShips = [];
    d.katanaLines = [];
    d.lances = [];
    d.mortars = [];
    d.clockBeams = [];
    d.phantomStrikes = [];
    d.mirageClones = [];
    d.debrisDrops = [];
    if (boss) {
        boss.parryActive = false;
        boss.mirageWindow = 0;
        boss.dashState = null;
    }

    d.clash = {
        active: true,
        isFinal,
        progress: isFinal ? 0.24 : DEUX_CLASH_CFG.startProgress,
        t: 0,
        maxT: isFinal ? DEUX_CLASH_CFG.finalMaxT : (isP2 ? DEUX_CLASH_CFG.p2MaxT : DEUX_CLASH_CFG.p1MaxT),
        pushback: isFinal ? DEUX_CLASH_CFG.finalPushback : (isP2 ? DEUX_CLASH_CFG.p2Pushback : DEUX_CLASH_CFG.p1Pushback),
        bonusDmg: isP2 ? DEUX_CLASH_CFG.p2BonusDmg : DEUX_CLASH_CFG.p1BonusDmg,
        isP2,
        saphyBlessed: Boolean(d.saphyBlessed),
        pulse: 0,
        clicks: 0
    };

    // Dramatic symmetrical lock-in across center of arena
    g.ship.x = -236; g.ship.y = 0;
    g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;
    g.ship.angle = Math.PI / 2;
    if (boss) {
        boss.x = 248; boss.y = 0;
        boss.faceAng = Math.PI;
        boss.invuln = true;
    }

    d.camTarget = { x: 8, y: 0, zoom: DEUX_CAM_DEFAULTS.clashZoom + (isFinal ? 0.08 : 0) };
    d.targetTilt = isFinal ? -0.05 : (isP2 ? -0.042 : -0.028);
    d.targetLetterbox = isFinal ? 0.88 : 0.72;
    g.r2d?.addShake?.(isFinal ? 15 : 11);
    g.r2d?.addFlash?.(0.26, isP2 ? "255, 229, 150" : "156, 230, 242");
    g.audio?.playSfx?.("deux_clash_snap");
    g.audio?.setSpecialMusicFilter?.(1450, 0.25);
    g.audio?.setSpecialMusicGain?.(0.82, 0.20);
    g.ui?.toast?.(isFinal ? "¡ÚLTIMO CHOQUE EN EL ESPACIO! ¡PULSA CLIC RÁPIDO!" : "¡CHOQUE DE PODERES! PULSA CLIC O ESPACIO");
    return true;
}

export function registerDeuxClashClick(g) {
    const cl = g.deux?.clash;
    if (!cl || !cl.active) return false;
    cl.progress = Math.min(1, cl.progress + DEUX_CLASH_CFG.clickGain);
    cl.pulse = 1.0;
    cl.clicks = (cl.clicks || 0) + 1;
    const nexusX = (cl.progress - 0.5) * 320;
    g.r2d?.addShake?.(3.2 + cl.progress * 2.8);
    g.r2d?.spawnParticles?.(nexusX, (Math.random() - 0.5) * 28, cl.isP2 ? "#ffe596" : "#9ce6f2", 7, 250);
    if (cl.clicks % 3 === 0) {
        g.r2d?.spawnRing?.(nexusX, 0, cl.progress > 0.72 ? "#ffffff" : (cl.isP2 ? "#ffe596" : "#6ee7ff"), 92 + cl.progress * 55);
    }
    if (cl.progress >= 0.78) {
        g.r2d?.addChroma?.(4);
    }
    g.audio?.playSfx?.("clash_click", { pitchBoost: 0.9 + cl.progress * 0.95 });
    if (cl.progress >= 1) {
        resolveDeuxClash(g, true);
    }
    return true;
}

export function updateDeuxClash(g, d, rawDt) {
    const cl = d?.clash;
    if (!cl || !cl.active) return false;
    // Hard-lock BOTH ships every frame so neither can ever drift off its plasma beam!
    if (g.ship) {
        g.ship.x = -236;
        g.ship.y = 0;
        g.ship.vx = 0; g.ship.vy = 0;
        g.ship.dashVx = 0; g.ship.dashVy = 0;
        g.ship.angle = Math.PI / 2;
    }
    const boss = g.enemies?.find((e) => e?.kind === "deux_boss");
    if (boss) {
        boss.x = 248;
        boss.y = 0;
        boss.faceAng = Math.PI;
    }

    cl.t += rawDt;
    cl.pulse = Math.max(0, cl.pulse - rawDt * 4.5);
    cl.progress = Math.max(0, cl.progress - cl.pushback * rawDt);
    // Open filter brightness dynamically as player pushes Deux back toward victory!
    const dynHz = 1350 + Math.pow(Math.max(0, Math.min(1, cl.progress)), 1.5) * 18650;
    g.audio?.setSpecialMusicFilter?.(dynHz, 0.12);
    g.audio?.setSpecialMusicGain?.(0.82 + cl.progress * 0.26, 0.12);
    d.camTarget = {
        x: (cl.progress - 0.5) * 110,
        y: 0,
        zoom: DEUX_CAM_DEFAULTS.clashZoom + cl.progress * 0.12 + (cl.isFinal ? 0.08 : 0)
    };
    if (cl.progress <= 0 || cl.t >= cl.maxT) {
        resolveDeuxClash(g, false);
    }
    return true;
}

export function resolveDeuxClash(g, playerWon) {
    const d = g.deux;
    const cl = d?.clash;
    if (!d || !cl) return;
    const boss = g.enemies?.find((e) => e?.kind === "deux_boss");
    const wasFinal = Boolean(cl.isFinal);
    d.clash = null;
    d.targetTilt = 0;
    d.targetLetterbox = 0;
    d.camTarget = { x: 0, y: 0, zoom: d.phase === 2 ? DEUX_CAM_DEFAULTS.p2Zoom : DEUX_CAM_DEFAULTS.p1Zoom };
    if (boss) boss.invuln = false;

    if (playerWon) {
        d.impactFrame = wasFinal ? 0.34 : 0.24;
        g.audio?.setSpecialMusicFilter?.(20000, 0.18);
        g.audio?.setSpecialMusicGain?.(1.0, 0.18);
        g.r2d?.addFlash?.(wasFinal ? 0.7 : 0.5, "230, 250, 255");
        g.r2d?.addShake?.(wasFinal ? 22 : 18);
        g.r2d?.addChroma?.(10);
        g.r2d?.spawnRing?.(boss?.x ?? 248, boss?.y ?? 0, "#6ee7ff", wasFinal ? 260 : 195);
        g.audio?.playSfx?.("clash_win");

        if (wasFinal && boss) {
            d.finalClashDone = true;
            startDeuxDefeat(g, boss);
            return;
        }
        if (boss) {
            boss.hp = Math.max(1, boss.hp - cl.bonusDmg);
            boss.stunTimer = DEUX_CLASH_CFG.stunSec;
            boss.hitFlash = 0.26;
            g.r2d?.spawnFloatText?.(boss.x, boss.y - 46, `★-${cl.bonusDmg}`, "#ffe596", true);
        }
        g.ui?.toast?.("¡CHOQUE GANADO! VENTANA DE DAÑO ABIERTA");
    } else {
        g.r2d?.addFlash?.(0.38, "255, 72, 92");
        g.audio?.setSpecialMusicFilter?.(20000, 0.55);
        g.audio?.setSpecialMusicGain?.(1.0, 0.45);
        g.r2d?.addShake?.(15);
        g.r2d?.spawnRing?.(g.ship.x, g.ship.y, "#ff5c72", 150);
        g.audio?.playSfx?.("enemy_mortar_boom");
        g.ship.x = Math.max(-DEUX_W + 64, g.ship.x - 130);
        if (wasFinal && boss) {
            // Give boss a sliver of recovery so player gets another shot at the final clash!
            boss.hp = Math.round(boss.maxHp * 0.04);
        }
        g.damagePlayer?.("Choque de Deux", DEUX_DMG.clashLoss);
    }
    g.syncHUD?.(false);
}
