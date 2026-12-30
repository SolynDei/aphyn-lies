// Zona 2 — El Gran Teatro: 3-Piece Princess Boss AI, Phases & Cinematics (DOM-free)
import { persistSave } from "../../core/save.js";
import { HP_PER_HEART, ENEMY_REGISTRY, getTheaterEnemyBaseHp } from "../../data/enemies-config.js";
import { SKILLS_REGISTRY } from "../../data/catalog.js";
import { unlockNewAchievements } from "../../data/achievements.js";
import { pickNarratorLine, getPrincessIntroLines, getPrincessDefeatLines } from "../../dialogue/story/theater.js";
import { sayNarrator, hideNarrator } from "../../ui/theater-ui.js";
import { runCurtainTransition } from "../../ui/theater-ui.js";
import { enterTheaterAftermath } from "../boss-aftermath.js";
import { pushPickupPulse } from "../../ui/hud-and-scanner.js";
import {
    THEATER_W, THEATER_H, PRINCESS_CORE_Y,
    PRINCESS_INTRO_DUR, PRINCESS_P2_CINEMA_DUR, PRINCESS_DEATH_DUR,
    spawnTheaterEnemy, playRealApplause, playBrokenApplauseBurst, triggerTheaterChoreo
} from "./config.js";

function clampPrincessArmToStage(arm) {
    arm.x = Math.max(-THEATER_W + 96, Math.min(THEATER_W - 96, arm.x));
    arm.y = Math.max(-148, Math.min(THEATER_H - 96, arm.y));
}

function easeInOutCubic(u) {
    const t = Math.max(0, Math.min(1, u));
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

let _lastTheaterShotSfxMs = 0;
export function styledShoot(g, shoot, sx, sy, vx, vy, big, dmgUnits, style) {
    const before = g.bullets?.length ?? -1;
    shoot(sx, sy, vx, vy, big, dmgUnits);
    if (style && before >= 0 && g.bullets && g.bullets.length > before) {
        const last = g.bullets[g.bullets.length - 1];
        if (last && !last.friendly) last.style = style;
    }
    const nowMs = typeof performance !== "undefined" ? performance.now() : Date.now();
    if (nowMs - _lastTheaterShotSfxMs >= 115) {
        _lastTheaterShotSfxMs = nowMs;
        g.audio?.playSfx?.("enemy_theater_shot", { intensity: big ? 1.15 : 0.85 });
    }
}

export function createPrincessParts(g, coreHpOverride = null) {
    const mult = g.save?.theaterCleared ? 1.15 : 1;
    const pactBossMult = g?.run?.pactBossHpMult || 1;
    const coreHp = coreHpOverride ?? Math.round(5600 * mult * pactBossMult);
    const armHp = Math.round(1800 * mult * pactBossMult);

    const core = {
        kind: "theater_princess",
        displayName: "LA PRINCESA MUY MUY MUY MALVADA",
        bossTitle: "LA PRINCESA MUY MUY MUY MALVADA // ANFITRIONA DE LA SALA VACÍA",
        x: 0, y: -440, // Descends during cinematic intro to PRINCESS_CORE_Y!
        homeX: 0, homeY: PRINCESS_CORE_Y,
        vx: 0, vy: 0,
        radius: 48,
        hp: coreHp, maxHp: coreHp,
        hitFlash: 0, squashX: 1, squashY: 1, kbX: 0, kbY: 0,
        aimX: 0, aimY: 1,
        visibleInLight: true, hasLOS: true,
        phase: 1, maskCracked: false, invuln: true,
        introT: 0, introActive: true,
        introLineSaid: false, introBannerShown: false,
        p2CinemaT: 0, p2CinemaActive: false,
        p2CrackFired: false, p2LineSaid: false,
        dying: false, deathT: 0, deathLineSaid: false, deathSnapped: false,
        attackTimer: 2.2, sweepAngle: 0, spiralTick: 0,
        tiltAngle: 0, bobPhase: 0, vulnerableStun: 0
    };

    const armL = {
        kind: "princess_arm_left",
        displayName: "MANO DE MARFIL",
        x: -275, y: -430,
        homeX: -275, homeY: -36,
        vx: 0, vy: 0,
        radius: 32,
        hp: armHp, maxHp: armHp,
        hitFlash: 0, squashX: 1, squashY: 1, kbX: 0, kbY: 0,
        aimX: 0, aimY: 1,
        visibleInLight: true, hasLOS: true, invuln: true,
        broken: false, pose: "idle",
        state: "idle", stateT: 0, actionCd: 0.9, actionIdx: 0,
        slamTelegraph: null, doubleSlamLeft: 0,
        targetX: -275, targetY: -36
    };

    const armR = {
        kind: "princess_arm_right",
        displayName: "MANO ESPECTRAL",
        x: 275, y: -430,
        homeX: 275, homeY: -36,
        vx: 0, vy: 0,
        radius: 32,
        hp: armHp, maxHp: armHp,
        hitFlash: 0, squashX: 1, squashY: 1, kbX: 0, kbY: 0,
        aimX: 0, aimY: 1,
        visibleInLight: true, hasLOS: true, invuln: true,
        broken: false, pose: "idle",
        state: "idle", stateT: 0, actionCd: 1.5, actionIdx: 0,
        laserState: null, laserAngle: Math.PI / 2, laserSweepDir: 1,
        targetX: 275, targetY: -36
    };

    return { core, armL, armR };
}

export function createTheaterPrincess(g, hpOverride = null) {
    return createPrincessParts(g, hpOverride).core;
}

export function getAlivePrincessArms(g) {
    if (!g?.enemies?.length) return 0;
    return g.enemies.filter((e) => e && (e.kind === "princess_arm_left" || e.kind === "princess_arm_right") && !e.broken && e.hp > 0).length;
}

// Skeletron-style shield: Core takes reduced damage while detached arms remain intact!
export function getPrincessDamageMult(g) {
    const alive = getAlivePrincessArms(g);
    if (alive >= 2) return 0.45;
    if (alive === 1) return 0.75;
    return 1.0;
}

export function breakPrincessArm(g, arm) {
    if (!arm || arm.broken) return;
    arm.broken = true;
    arm.hp = 1; // Keep collapsed arm visible on the floor as a broken prop!
    arm.invuln = true;
    arm.pose = "idle";
    arm.laserState = null;
    arm.slamTelegraph = null;
    arm.state = "broken";
    const side = arm.kind === "princess_arm_left" ? -1 : 1;
    arm.x = side * 375;
    arm.y = 142;

    g.hitStop = 0.09;
    g.r2d?.addShake?.(14);
    g.r2d?.addChroma?.(8);
    g.r2d?.addFlash?.(0.28, side < 0 ? "239, 230, 216" : "196, 214, 226");
    g.r2d?.spawnRing?.(arm.x, arm.y, side < 0 ? "#c9a658" : "#9eb8cb", 110);
    g.r2d?.spawnParticles?.(arm.x, arm.y, side < 0 ? "#efe6d8" : "#c4d6e2", 20, 210);
    g.audio?.playSfx?.("guard_break");

    const remaining = getAlivePrincessArms(g);
    const core = g.enemies?.find((e) => e?.kind === "theater_princess");
    if (remaining === 1) {
        sayNarrator(g, "Se cortó un hilo... su escudo de porcelana se debilita.", 3200);
        if (core) core.tiltAngle = side * 0.16;
    } else if (remaining === 0 && core) {
        core.tiltAngle = 0;
        if (core.phase < 2) {
            core.vulnerableStun = 1.2;
            triggerPrincessPhase2(g, core);
        } else {
            core.vulnerableStun = 2.0;
            sayNarrator(g, "Sus dos manos cayeron por segunda vez... ahora el centro quedó expuesto.", 3400);
        }
    }
}

export function triggerPrincessPhase2(g, e) {
    if (!e || e.phase >= 2) return;
    e.phase = 2;
    e.bossTitle = "LA PRINCESA MUY MUY MUY MALVADA // MÁSCARA QUEBRADA";
    e.maskCracked = true;
    e.attackTimer = 1.75;
    e.p2CinemaActive = true;
    e.invuln = true;
    e.p2CinemaT = 0;
    e.p2CrackFired = false;
    e.p2LineSaid = false;
    // Reconstruct both arms if they were destroyed in Phase 1 (fresh bars + stronger Phase 2 patterns!)
    for (const arm of (g.enemies || [])) {
        if (!arm || (arm.kind !== "princess_arm_left" && arm.kind !== "princess_arm_right")) continue;
        arm.broken = false;
        arm.invuln = true;
        arm.hp = arm.maxHp;
        arm.state = "idle";
        arm.pose = "idle";
        arm.laserState = null;
        arm.slamTelegraph = null;
        arm.doubleSlamLeft = 0;
        arm.actionCd = arm.kind === "princess_arm_left" ? 0.85 : 1.25;
        arm.x = arm.homeX;
        arm.y = arm.homeY - 24;
        g.r2d?.spawnRing?.(arm.x, arm.y, "#c4d6e2", 86);
        g.r2d?.spawnParticles?.(arm.x, arm.y, "#efe6d8", 12, 145);
    }
    // Clear enemy projectiles so Phase 2 fracture close-up never deals cheap damage
    if (Array.isArray(g.bullets)) {
        for (let i = g.bullets.length - 1; i >= 0; i--) {
            if (!g.bullets[i]?.friendly) g.bullets.splice(i, 1);
        }
    }
    g.events?.emit("boss:phase2", { boss: e });
    g.events?.emit("boss:letterbox", { active: true });
    g.r2d?.addShake?.(10);
    g.r2d?.addFlash?.(0.24, "224, 218, 208");
    g.audio?.setMusicStems?.({ a: 0.72, b: 1.0, c: 1.0, tempoMult: 1.06, rampSec: 0.65 });
    if (g.theater) {
        g.theater.hazardSpots = [];
        const swanHp = Math.round(getTheaterEnemyBaseHp(3, 0) * (ENEMY_REGISTRY.theater_swan?.hpMult || 1.25) * (g.run?.pactHpMult || 1));
        for (const sx of [-260, 260]) {
            g.pendingSpawns?.push({
                x: sx, y: -60, kind: "theater_swan", hp: swanHp,
                timer: PRINCESS_P2_CINEMA_DUR + 0.5, maxTimer: 0.95
            });
        }
    }
}


export function startPrincessDeathCinematic(g, core) {
    if (!core || core.dying) return;
    core.dying = true;
    core.hp = 1;
    core.invuln = true;
    core.introActive = false;
    core.p2CinemaActive = false;
    core.deathT = 0;
    core.deathSnapped = false;
    core.deathLineSaid = false;
    core.tiltAngle = 0;

    if (g.roomState) g.roomState.cleared = true;
    if (g.theater) g.theater.hazardSpots = [];
    if (Array.isArray(g.bullets)) {
        for (let i = g.bullets.length - 1; i >= 0; i--) {
            if (!g.bullets[i]?.friendly) g.bullets.splice(i, 1);
        }
    }
    if (Array.isArray(g.pendingSpawns)) g.pendingSpawns.length = 0;
    for (const part of (g.enemies || [])) {
        if (part && (part.kind === "princess_arm_left" || part.kind === "princess_arm_right")) {
            part.broken = true;
            part.invuln = true;
            part.laserState = null;
            part.slamTelegraph = null;
            part.state = "broken";
        } else if (part && part !== core && !part.isAlly) {
            part.hp = 0;
        }
    }

    g.hitStop = 0.11;
    g.r2d?.addShake?.(13);
    g.r2d?.addFlash?.(0.32, "239, 230, 216");
    g.r2d?.spawnRing?.(core.x, core.y - 36, "#c9a658", 165);
    g.events?.emit("boss:letterbox", { active: true });
    g.audio?.playSfx?.("guard_break");
    g.audio?.setMusicStems?.({ a: 0.42, b: 0.0001, c: 0.0001, tempoMult: 0.80, rampSec: 0.9 });
    hideNarrator();
}

export function onPrincessDefeated(g) {
    if (g.roomState) g.roomState.cleared = true;
    g.bossCam = null;
    if (g.theater) g.theater.hazardSpots = [];
    g.audio?.playSfx?.("boss_kill");
    g.audio?.setMusicStems?.({ a: 0.48, b: 0.0001, c: 0.0001, tempoMult: 0.85, rampSec: 0.8 });
    g.events?.emit("boss:letterbox", { active: false });
    hideNarrator();

    // Guaranteed Zona 2 rewards: +6 Flores + EMP part
    const firstClear = !(g.save?.theaterCleared);
    const bonusFlores = Math.round(6 * (g.run?.pactRewardMult || 1));
    if (g.save) {
        g.save.flores = (g.save.flores || 0) + bonusFlores;
        g.save.seeds = (g.save.seeds || 0) + 1;
        g.save.theaterCleared = true;
        if (!g.save.skillParts) g.save.skillParts = {};
        g.save.skillParts.emp = Math.min(3, (g.save.skillParts.emp || 0) + 2);
        persistSave(g.save);
    }
    if (unlockNewAchievements(g.save, g.run, g.events).length > 0) persistSave(g.save);
    pushPickupPulse("flower", `+${bonusFlores}`, "flower");
    pushPickupPulse("seed", "+1", "seed");

    setTimeout(() => {
        if (g.mode !== "COMBAT") return;
        const lines = getPrincessDefeatLines({ theaterCleared: !firstClear });
        // Two real metallic claps in pure silence right as the Narrator closes the book!
        if (firstClear) setTimeout(() => playRealApplause(g), 1850);
        g.ui?.showVN?.(lines, "EL GRAN TEATRO // TELÓN FINAL", () => {
            runCurtainTransition(g, {
                kicker: "TELÓN ABIERTO",
                code: "EPÍLOGO",
                name: "SILENCIO EN EL ESCENARIO"
            }, () => {
                enterTheaterAftermath(g, { firstClear, playIntro: true });
            });
        }, { affinity: g.save?.affinity || 0 });
    }, 350);
}


function distToSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1;
    const lenSq = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

export function updatePrincessLeftArm(g, arm, edt, nx, ny, shoot, nowSec) {
    const core = g.enemies.find((e) => e?.kind === "theater_princess");
    if (!core || arm.broken || core.dying) return;
    if (core.introActive) {
        const u = Math.max(0, Math.min(1, ((core.introT || 0) - 0.85) / 1.35));
        const ease = 1 - Math.pow(1 - u, 3);
        arm.x = arm.homeX - (1 - ease) * 38;
        arm.y = -420 + (arm.homeY + 420) * ease;
        return;
    }
    if (core.p2CinemaActive) {
        arm.slamTelegraph = null;
        arm.pose = "idle";
        arm.x += ((arm.homeX - 18) - arm.x) * Math.min(1, edt * 3);
        arm.y += ((arm.homeY - 26) - arm.y) * Math.min(1, edt * 3);
        clampPrincessArmToStage(arm);
        return;
    }

    const p2 = core.phase >= 2;
    if (arm.state === "slam") {
        if (!arm.slamTelegraph) { arm.state = "idle"; return; }
        arm.slamTelegraph.t += edt;
        const u = Math.min(1, arm.slamTelegraph.t / arm.slamTelegraph.dur);
        arm.x += (arm.slamTelegraph.x - arm.x) * Math.min(1, edt * 7);
        arm.y += ((arm.slamTelegraph.y - (1 - u) * 145) - arm.y) * Math.min(1, edt * 9);
        clampPrincessArmToStage(arm);
        if (u >= 1) {
            const sx = arm.slamTelegraph.x, sy = arm.slamTelegraph.y;
            arm.slamTelegraph = null;
            g.r2d?.addShake?.(10);
            g.r2d?.spawnRing?.(sx, sy, "#f0d898", 132);
            g.r2d?.spawnParticles?.(sx, sy, "#e03c58", 16, 185);
            g.audio?.playSfx?.("boss_slam");
            // Smash destructible obstacles caught underneath!
            for (const obs of (g.theater?.obstacles || [])) {
                if (!obs.broken && Math.hypot(obs.x - sx, obs.y - sy) <= 88 + obs.r) {
                    damageTheaterObstacle(g, obs, obs.maxHp);
                }
            }
            if (Math.hypot(g.ship.x - sx, g.ship.y - sy) <= 82) {
                g.damagePlayer?.("Mano de Marfil", 2);
            }
            const petalCnt = p2 ? 12 : 8;
            for (let k = 0; k < petalCnt; k++) {
                const a = (Math.PI * 2 * k) / petalCnt + (k % 2) * 0.08;
                const spd = k % 2 === 0 ? 255 : 200;
                styledShoot(g, shoot, sx, sy, Math.cos(a) * spd, Math.sin(a) * spd, k % 2 === 0, 1, "petal");
            }
            if (p2 && (arm.doubleSlamLeft || 0) > 0) {
                // Phase 2 extra attack: chains straight into a second slam!
                arm.doubleSlamLeft -= 1;
                arm.slamTelegraph = {
                    x: Math.max(-THEATER_W + 125, Math.min(THEATER_W - 125, g.ship.x)),
                    y: Math.max(-135, Math.min(THEATER_H - 95, g.ship.y)),
                    r: 82, t: 0, dur: 0.90
                };
            } else {
                arm.state = "idle";
                arm.pose = "idle";
                arm.actionCd = p2 ? 1.8 : 2.55;
            }
        }
        return;
    }

    if (arm.state === "sweep") {
        arm.stateT += edt;
        const u = Math.min(1, arm.stateT / 1.65);
        arm.x = -385 + u * 770;
        arm.y = 58 + Math.sin(u * Math.PI) * 62;
        clampPrincessArmToStage(arm);
        const step = p2 ? 8 : 6;
        if (Math.floor(arm.stateT * step) !== Math.floor((arm.stateT - edt) * step)) {
            const drift = Math.sin(u * Math.PI * 4) * 55;
            styledShoot(g, shoot, arm.x, arm.y, drift, 228, p2 && Math.floor(arm.stateT * step) % 3 === 0, 1, "petal");
            if (p2) styledShoot(g, shoot, arm.x, arm.y, -drift, 195, false, 1, "tear");
            g.r2d?.spawnParticles?.(arm.x, arm.y + 18, "#d8c4b0", 3, 80);
        }
        if (Math.hypot(g.ship.x - arm.x, g.ship.y - arm.y) <= 44) {
            g.damagePlayer?.("Barrido de Utilería", 1);
        }
        if (u >= 1) {
            arm.state = "idle";
            arm.pose = "idle";
            arm.actionCd = p2 ? 1.75 : 2.4;
        }
        return;
    }

    // Idle hover across left stage flank & pick next theatrical zone attack (never chases player!)
    arm.x += ((arm.homeX + Math.sin(nowSec * 1.6) * 28) - arm.x) * Math.min(1, edt * 3.2);
    arm.y += ((arm.homeY + Math.cos(nowSec * 2.1) * 20) - arm.y) * Math.min(1, edt * 3.2);
    clampPrincessArmToStage(arm);
    arm.actionCd -= edt;
    if (arm.actionCd <= 0) {
        arm.actionIdx = (arm.actionIdx + 1) % 3;
        if (arm.actionIdx === 0) {
            arm.state = "slam";
            arm.pose = "slam";
            arm.doubleSlamLeft = p2 ? 1 : 0;
            arm.slamTelegraph = {
                x: Math.max(-THEATER_W + 125, Math.min(THEATER_W - 125, g.ship.x)),
                y: Math.max(-135, Math.min(THEATER_H - 95, g.ship.y)),
                r: 82, t: 0, dur: p2 ? 0.88 : 1.05
            };
        } else if (arm.actionIdx === 1) {
            arm.state = "sweep";
            arm.stateT = 0;
            arm.pose = "slam";
        } else {
            // Shockwave pulse ring across stage (+ double concentric offset ring in Phase 2!) + optional minion summon
            g.r2d?.spawnRing?.(arm.x, arm.y, "#efe6d8", 92);
            const waveN = p2 ? 10 : 6;
            for (let k = 0; k < waveN; k++) {
                const a = (Math.PI * 2 * k) / waveN + nowSec * 0.4;
                styledShoot(g, shoot, arm.x, arm.y, Math.cos(a) * 220, Math.sin(a) * 220, k % 2 === 0, 1, "petal");
                if (p2 && k % 2 === 0) {
                    const a2 = a + Math.PI / waveN;
                    styledShoot(g, shoot, arm.x, arm.y, Math.cos(a2) * 165, Math.sin(a2) * 165, false, 1, "tear");
                }
            }
            const minions = g.enemies.filter((m) => m && (m.kind === "theater_puppet" || m.kind === "theater_swan")).length;
            if (minions < 3) {
                arm.pose = "summon";
                const spawnKind = p2 ? "theater_swan" : "theater_puppet";
                const mHp = Math.round(getTheaterEnemyBaseHp(3, 0) * (ENEMY_REGISTRY[spawnKind]?.hpMult || 1) * (g.run?.pactHpMult || 1));
                g.pendingSpawns?.push({ x: arm.x + 20, y: Math.min(THEATER_H - 110, arm.y + 45), kind: spawnKind, hp: mHp, timer: 0.55, maxTimer: 0.65 });
                g.audio?.beep?.(340, 0.06, "triangle", 0.025);
            }
            arm.actionCd = p2 ? 2.1 : 2.75;
        }
    }
}

export function updatePrincessRightArm(g, arm, edt, nx, ny, shoot, nowSec) {
    const core = g.enemies.find((e) => e?.kind === "theater_princess");
    if (!core || arm.broken || core.dying) return;
    if (core.introActive) {
        const u = Math.max(0, Math.min(1, ((core.introT || 0) - 1.05) / 1.35));
        const ease = 1 - Math.pow(1 - u, 3);
        arm.x = arm.homeX + (1 - ease) * 38;
        arm.y = -420 + (arm.homeY + 420) * ease;
        return;
    }
    if (core.p2CinemaActive) {
        arm.laserState = null;
        arm.pose = "idle";
        arm.x += ((arm.homeX + 18) - arm.x) * Math.min(1, edt * 3);
        arm.y += ((arm.homeY - 26) - arm.y) * Math.min(1, edt * 3);
        clampPrincessArmToStage(arm);
        return;
    }

    const p2 = core.phase >= 2;
    if (arm.state === "laser") {
        arm.stateT += edt;
        // Nerfed spotlight beam: longer telegraph that locks angle 0.35s before firing, slower sweep, narrower 14px hitbox, 1 dmg!
        if (arm.stateT < 1.35) {
            arm.laserState = "telegraph";
            arm.pose = "laser";
            if (arm.stateT < 1.00) {
                arm.laserAngle = Math.atan2(g.ship.y - arm.y, g.ship.x - arm.x);
            }
        } else if (arm.stateT < (p2 ? 3.20 : 3.00)) {
            arm.laserState = "fire";
            arm.laserAngle += arm.laserSweepDir * edt * (p2 ? 0.34 : 0.24);
            const ex = arm.x + Math.cos(arm.laserAngle) * 960;
            const ey = arm.y + Math.sin(arm.laserAngle) * 960;
            if (distToSegment(g.ship.x, g.ship.y, arm.x, arm.y, ex, ey) < 14) {
                g.damagePlayer?.("Reflector del Escenario", 1);
            }
        } else {
            arm.laserState = null;
            arm.state = "idle";
            arm.pose = "idle";
            arm.actionCd = p2 ? 2.8 : 3.6;
        }
        return;
    }

    // Idle hover across right stage flank & pick theatrical zone attack (never chases player!)
    arm.x += ((arm.homeX - Math.sin(nowSec * 1.5) * 28) - arm.x) * Math.min(1, edt * 3.2);
    arm.y += ((arm.homeY + Math.sin(nowSec * 2.0 + 1.2) * 20) - arm.y) * Math.min(1, edt * 3.2);
    clampPrincessArmToStage(arm);
    arm.actionCd -= edt;
    if (arm.actionCd <= 0) {
        arm.actionIdx = (arm.actionIdx + 1) % 3;
        if (arm.actionIdx === 0) {
            // Sweeping antique champagne spotlight beam from brass prism lantern
            arm.state = "laser";
            arm.stateT = 0;
            arm.laserState = "telegraph";
            arm.laserSweepDir = g.ship.x < arm.x ? -1 : 1;
            g.audio?.beep?.(520, 0.16, "triangle", 0.026);
        } else if (arm.actionIdx === 1) {
            const base = Math.atan2(ny, nx);
            const cnt = p2 ? 7 : 5;
            for (let i = 0; i < cnt; i++) {
                const norm = (i / (cnt - 1)) - 0.5;
                const a = base + norm * (p2 ? 1.08 : 0.80);
                const spd = 282 - Math.abs(norm) * 65; // Graceful crescent arc!
                styledShoot(g, shoot, arm.x, arm.y + 8, Math.cos(a) * spd, Math.sin(a) * spd, i === Math.floor(cnt / 2), i === Math.floor(cnt / 2) ? 2 : 1, "tear");
            }
            g.r2d?.spawnRing?.(arm.x, arm.y + 8, "#4ea6ee", 64);
            g.audio?.beep?.(420, 0.08, "sine", 0.028);
            arm.actionCd = p2 ? 1.6 : 2.15;
        } else {
            // Geometric flanking zone drops across the stage floor (+ diagonal lantern cross-burst in Phase 2!)
            if (g.theater) {
                const offsets = p2 ? [[-140, -60], [140, -60], [-140, 75], [140, 75]] : [[-125, 0], [0, -75], [125, 0]];
                for (const [ox, oy] of offsets) {
                    g.theater.hazardSpots.push({
                        x: Math.max(-THEATER_W + 100, Math.min(THEATER_W - 100, g.ship.x + ox)),
                        y: Math.max(-130, Math.min(THEATER_H - 95, g.ship.y + oy)),
                        r: 58, age: 0, dur: p2 ? 1.15 : 1.35, triggered: false
                    });
                }
            }
            if (p2) {
                for (const a of [0.65, 1.57, 2.49, 0.25]) {
                    styledShoot(g, shoot, arm.x, arm.y + 8, Math.cos(a) * 230, Math.sin(a) * 230, false, 1, "tear");
                }
            }
            arm.actionCd = p2 ? 1.9 : 2.55;
        }
    }
}

export function updateTheaterPrincess(g, e, edt, nx, ny, shoot, nowSec) {
    // 0. Dying cinematic (threads snap, portrait zoom, peaceful bow, whisper, dissolve -> VN!)
    if (e.dying) {
        e.deathT = (e.deathT || 0) + edt;
        const t = e.deathT;
        e.x = e.homeX ?? 0;
        e.y = (e.homeY ?? PRINCESS_CORE_Y) + Math.min(18, t * 5);

        if (t < 1.25) {
            const k = easeInOutCubic(t / 1.25);
            g.bossCam = { zoom: 0.88 + (1.56 - 0.88) * k, x: 0, y: -30 + (-212 - (-30)) * k };
        } else if (t < 3.45) {
            g.bossCam = { zoom: 1.56, x: 0, y: -212 };
        } else {
            const k = easeInOutCubic((t - 3.45) / 0.95);
            g.bossCam = { zoom: 1.56 + (0.92 - 1.56) * k, x: 0, y: -212 + (-24 - (-212)) * k };
        }

        if (!e.deathSnapped && t >= 0.35) {
            e.deathSnapped = true;
            g.r2d?.spawnParticles?.(e.x, e.y - 34, "#efe6d8", 18, 130);
            g.r2d?.spawnParticles?.(e.x, e.y - 20, "#c9a658", 12, 110);
            g.audio?.beep?.(196, 0.22, "triangle", 0.032);
        }
        if (t > 0.6 && t < 3.6 && Math.random() < edt * 8) {
            g.r2d?.spawnParticles?.(e.x + (Math.random() - 0.5) * 90, e.y - 50 + Math.random() * 40, "#e8d8cc", 1, 45);
        }
        if (!e.deathLineSaid && t >= 1.35) {
            e.deathLineSaid = true;
            const firstClear = !(g.save?.theaterCleared);
            const line = firstClear
                ? "«...Por fin se hizo silencio. Qué bonita vista desde aquí.»"
                : "«...Gracias por acompañarme otra vez.»";
            sayNarrator(g, line, 2100, "LA PRINCESA");
        }
        if (t >= PRINCESS_DEATH_DUR) {
            for (let j = (g.enemies?.length || 0) - 1; j >= 0; j--) {
                const p = g.enemies[j];
                if (p && (p.kind === "theater_princess" || p.kind === "princess_arm_left" || p.kind === "princess_arm_right")) {
                    g.enemies.splice(j, 1);
                }
            }
            onPrincessDefeated(g);
        }
        return;
    }

    // 1. Simone (NieR:Automata)-style portrait intro cinematic!
    if (e.introActive) {
        e.introT = (e.introT || 0) + edt;
        const t = e.introT;

        // Descent into silk threads (0.0 -> 1.65s)
        const dU = Math.max(0, Math.min(1, t / 1.65));
        const dEase = 1 - Math.pow(1 - dU, 3);
        e.x = e.homeX ?? 0;
        e.y = -440 + ((e.homeY ?? PRINCESS_CORE_Y) + 440) * dEase;

        // Camera glides smoothly into tight portrait zoom, holds while she lifts her head & speaks, then pulls back wide!
        if (t < 1.15) {
            const k = easeInOutCubic(t / 1.15);
            g.bossCam = { zoom: 0.96 + 0.66 * k, x: 0, y: -10 + (-212 - (-10)) * k };
        } else if (t < 3.85) {
            g.bossCam = { zoom: 1.62 + Math.sin((t - 1.15) * 0.9) * 0.03, x: 0, y: -212 };
        } else {
            const k = easeInOutCubic((t - 3.85) / 1.2);
            g.bossCam = { zoom: 1.62 + (0.88 - 1.62) * k, x: 0, y: -212 + (-30 - (-212)) * k };
        }

        if (!e.introLineSaid && t >= 1.85) {
            e.introLineSaid = true;
            sayNarrator(g, "«Al fin... alguien tomó asiento. No te vayas antes del final.»", 2300, "LA PRINCESA");
        }
        if (!e.introBannerShown && t >= 4.05) {
            e.introBannerShown = true;
            g.events?.emit("boss:smash", {
                kicker: "ACTO III // EL ESTRENO VACÍO",
                name: "LA PRINCESA MUY MUY MUY MALVADA",
                sub: "ANFITRIONA DE LA SALA VACÍA"
            });
            g.r2d?.addShake?.(7);
        }
        if (t >= PRINCESS_INTRO_DUR) {
            e.introActive = false;
            e.invuln = false;
            for (const part of (g.enemies || [])) {
                if (part && (part.kind === "princess_arm_left" || part.kind === "princess_arm_right") && !part.broken) {
                    part.invuln = false;
                }
            }
            e.y = e.homeY ?? PRINCESS_CORE_Y;
            g.bossCam = null;
            if (g.ship) g.ship.iFrames = Math.max(g.ship.iFrames || 0, 0.8);
            g.events?.emit("boss:letterbox", { active: false });
            sayNarrator(g, pickNarratorLine("boss_enter"), 3800);
        }
        return;
    }

    // 2. Phase 2 face-zoom fracture cinematic (porcelain cracks open to skull + glass tears!)
    if (e.p2CinemaActive) {
        e.p2CinemaT = (e.p2CinemaT || 0) + edt;
        const t = e.p2CinemaT;
        e.x = e.homeX ?? 0;
        e.y = e.homeY ?? PRINCESS_CORE_Y;
        e.tiltAngle = 0;

        if (t < 0.52) {
            const k = easeInOutCubic(t / 0.52);
            g.bossCam = { zoom: 0.88 + (1.72 - 0.88) * k, x: 0, y: -30 + (-224 - (-30)) * k };
        } else if (t < 2.15) {
            g.bossCam = { zoom: 1.72, x: 0, y: -224 };
        } else {
            const k = easeInOutCubic((t - 2.15) / 0.8);
            g.bossCam = { zoom: 1.72 + (0.88 - 1.72) * k, x: 0, y: -224 + (-30 - (-224)) * k };
        }

        if (!e.p2CrackFired && t >= 0.52) {
            e.p2CrackFired = true;
            g.r2d?.addShake?.(12);
            g.r2d?.addChroma?.(7);
            g.r2d?.addFlash?.(0.32, "230, 232, 236");
            g.r2d?.spawnRing?.(e.x, e.y - 44, "#c4d6e2", 145);
            g.r2d?.spawnParticles?.(e.x + 12, e.y - 44, "#efe6d8", 22, 195);
            g.r2d?.spawnParticles?.(e.x + 12, e.y - 44, "#9eb8cb", 12, 140);
            g.audio?.playSfx?.("guard_break");
        }
        if (!e.p2LineSaid && t >= 0.72) {
            e.p2LineSaid = true;
            sayNarrator(g, "«...ya no puedo seguir sonriendo.»", 1850, "LA PRINCESA");
        }
        if (t >= PRINCESS_P2_CINEMA_DUR) {
            e.p2CinemaActive = false;
            e.invuln = false;
            for (const part of (g.enemies || [])) {
                if (part && (part.kind === "princess_arm_left" || part.kind === "princess_arm_right") && !part.broken) {
                    part.invuln = false;
                }
            }
            g.bossCam = null;
            if (g.ship) g.ship.iFrames = Math.max(g.ship.iFrames || 0, 0.75);
            g.events?.emit("boss:letterbox", { active: false });
            sayNarrator(g, pickNarratorLine("boss_phase2"), 3600);
        }
        return;
    }

    // 3. Torso stays anchored ABOVE the stage, gently tilting toward player!
    e.x = e.homeX ?? 0;
    e.y = e.homeY ?? PRINCESS_CORE_Y;
    const wantTilt = Math.max(-0.12, Math.min(0.12, (g.ship.x / THEATER_W) * 0.14));
    e.tiltAngle = (e.tiltAngle || 0) + (wantTilt - (e.tiltAngle || 0)) * Math.min(1, edt * 3);

    if (e.phase === 1 && e.hp <= e.maxHp * 0.52) {
        triggerPrincessPhase2(g, e);
        return;
    }

    if ((e.vulnerableStun || 0) > 0) {
        e.vulnerableStun = Math.max(0, e.vulnerableStun - edt);
        return;
    }

    // 4. Reworked opera petal waltz, weeping double-helix glass tears & Phase 2 cross-bloom volley!
    const armsAlive = getAlivePrincessArms(g);
    e.attackTimer -= edt;
    if (e.attackTimer <= 0) {
        if (e.phase >= 2) {
            e.spiralTick = (e.spiralTick || 0) + 1;
            if (e.spiralTick % 3 === 0) {
                // Phase 2 extra pattern: rotating 4-arm rose-cross rain volley!
                const rot = e.spiralTick * 0.42;
                for (let arm = 0; arm < 4; arm++) {
                    const a = rot + (Math.PI / 2) * arm;
                    for (const spd of [175, 225, 275]) {
                        styledShoot(g, shoot, e.x, e.y + 10, Math.cos(a) * spd, Math.sin(a) * spd, spd === 275, 1, "petal");
                    }
                }
                g.r2d?.spawnRing?.(e.x, e.y + 10, "#e03c58", 94);
                e.attackTimer = armsAlive === 0 ? 1.35 : 1.85;
            } else {
                const count = armsAlive === 0 ? 10 : 6;
                e.sweepAngle = (e.sweepAngle || 0) + (e.spiralTick % 2 === 0 ? 0.32 : -0.24);
                for (let k = 0; k < count; k++) {
                    const a = e.sweepAngle + (Math.PI * 2 * k) / count;
                    const isTear = k % 2 === 0;
                    const spd = isTear ? 228 : 196;
                    styledShoot(
                        g, shoot, e.x, e.y + 10,
                        Math.cos(a) * spd, Math.sin(a) * spd,
                        false, 1, isTear ? "tear" : "petal"
                    );
                }
                g.r2d?.spawnRing?.(e.x, e.y + 10, "#4ea6ee", 82);
                e.attackTimer = armsAlive === 0 ? 1.22 : 1.85;
            }
        } else {
            const base = Math.atan2(ny, nx);
            for (const off of [-0.44, -0.22, 0, 0.22, 0.44]) {
                const spd = 248 - Math.abs(off) * 70;
                styledShoot(g, shoot, e.x, e.y + 16, Math.cos(base + off) * spd, Math.sin(base + off) * spd, false, 1, "petal");
            }
            e.attackTimer = 2.65;
        }
    }
}

