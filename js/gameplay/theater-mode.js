// Zona 2 — «El Gran Teatro» (Stage Arena by Acts, Dynamic Spotlights, Camerino & Princess Boss)
// Fully DOM-free & EventBus-decoupled so core logic can be tested headless in Node.js!

import { VoxelMap } from "../engine/voxel-map.js";
import { persistSave } from "../core/save.js";
import { ENEMY_REGISTRY, HP_PER_HEART, getTheaterEnemyBaseHp } from "../data/enemies-config.js";
import { SKILLS_REGISTRY, buildPasilloShopStock, createBaseRunStats } from "../data/catalog.js";
import { unlockNewAchievements } from "../data/achievements.js";
import {
    THEATER_ACT_CARDS, pickNarratorLine,
    getCamerinoSaphyDialogue, getCamerinoM3RLines, getCamerinoClueDialogue,
    getCamerinoExtrasDialogue, getPrincessIntroLines, getPrincessDefeatLines
} from "../dialogue/story/theater.js";
import { runCurtainTransition, sayNarrator, hideNarrator } from "../ui/theater-ui.js";
import { pushPickupPulse } from "../ui/hud-and-scanner.js";
import { startMinigameRoom } from "./minigame.js";
import { markEnemySeen } from "./bestiary-room.js";

// Expanded theatrical stage (+~75% area) for the upcoming 3-piece Princess boss & obstacles!
export const THEATER_W = 672;
export const THEATER_H = 384;
export const CAMERINO_W = 480;
export const CAMERINO_H = 272;

// Destructible theatrical obstacles per Act — always leaving wide lanes (>= 140px)!
export function buildTheaterObstacles(actNum = 1) {
    if (actNum === 1) {
        return [
            { id: "t_tree_l", kind: "bosque_tree", x: -340, y: 18, r: 26, hp: 135, maxHp: 135, broken: false, hitFlash: 0 },
            { id: "t_tree_r", kind: "bosque_tree", x: 340, y: 18, r: 26, hp: 135, maxHp: 135, broken: false, hitFlash: 0 },
            { id: "t_tree_m", kind: "bosque_tree", x: 0, y: -96, r: 24, hp: 120, maxHp: 120, broken: false, hitFlash: 0 }
        ];
    }
    if (actNum === 2) {
        return [
            { id: "t_pil_nw", kind: "corte_pillar", x: -300, y: -92, r: 24, hp: 175, maxHp: 175, broken: false, hitFlash: 0 },
            { id: "t_pil_ne", kind: "corte_pillar", x: 300, y: -92, r: 24, hp: 175, maxHp: 175, broken: false, hitFlash: 0 },
            { id: "t_pil_sw", kind: "corte_pillar", x: -300, y: 124, r: 24, hp: 175, maxHp: 175, broken: false, hitFlash: 0 },
            { id: "t_pil_se", kind: "corte_pillar", x: 300, y: 124, r: 24, hp: 175, maxHp: 175, broken: false, hitFlash: 0 }
        ];
    }
    return [
        { id: "t_crate_l", kind: "stage_crate", x: -410, y: 72, r: 28, hp: 210, maxHp: 210, broken: false, hitFlash: 0 },
        { id: "t_crate_r", kind: "stage_crate", x: 410, y: 72, r: 28, hp: 210, maxHp: 210, broken: false, hitFlash: 0 },
        { id: "t_lamp_l", kind: "stage_lamp", x: -205, y: 196, r: 18, hp: 95, maxHp: 95, broken: false, hitFlash: 0 },
        { id: "t_lamp_r", kind: "stage_lamp", x: 205, y: 196, r: 18, hp: 95, maxHp: 95, broken: false, hitFlash: 0 }
    ];
}

export function damageTheaterObstacle(g, obs, dmg = 12) {
    if (!obs || obs.broken) return false;
    obs.hp -= Math.max(1, dmg);
    obs.hitFlash = 0.09;
    g.r2d?.spawnParticles?.(obs.x, obs.y, obs.kind === "bosque_tree" ? "#4e8c68" : "#d8b458", 4, 95);
    if (obs.hp <= 0) {
        obs.broken = true;
        g.r2d?.addShake?.(3.2);
        g.r2d?.spawnParticles?.(obs.x, obs.y, obs.kind === "bosque_tree" ? "#3b7556" : "#a8764c", 14, 155);
        g.r2d?.spawnRing?.(obs.x, obs.y, "#e5c158", obs.r * 1.4);
        g.audio?.beep?.(180, 0.09, "square", 0.028);
    }
    return true;
}

// Distinct cast per Act — zero filler recycling!
// Each wave lists `initial` (spawns right away) and `reinforcements` (mid-wave respawns, just like Zone 1).
export const THEATER_ACTS = {
    1: {
        name: "EL BOSQUE DE LAS INVITACIONES",
        choreoPool: ["waltz", "chorus_line"],
        waves: [
            {
                initial: ["theater_puppet", "theater_puppet", "theater_bush", "theater_bush", "theater_lantern", "theater_sprite"],
                reinforcements: ["theater_puppet", "theater_sprite", "theater_bush", "theater_lantern"]
            },
            {
                initial: ["theater_sprite", "theater_sprite", "theater_puppet", "theater_bush", "theater_bush", "theater_lantern", "theater_lantern"],
                reinforcements: ["theater_puppet", "theater_puppet", "theater_bush", "theater_sprite"]
            },
            {
                initial: ["theater_puppet", "theater_puppet", "theater_bush", "theater_bush", "theater_sprite", "theater_sprite", "theater_lantern"],
                reinforcements: ["theater_lantern", "theater_sprite", "theater_puppet", "theater_bush", "theater_lantern"]
            },
            {
                initial: ["theater_puppet", "theater_puppet", "theater_sprite", "theater_sprite", "theater_bush", "theater_bush", "theater_lantern", "theater_lantern"],
                reinforcements: ["theater_sprite", "theater_bush", "theater_puppet", "theater_lantern", "theater_sprite"]
            }
        ]
    },
    2: {
        name: "LA CORTE DE LOS APLAUSOS",
        choreoPool: ["mirror", "chorus_line", "waltz"],
        waves: [
            {
                initial: ["theater_guard", "theater_guard", "theater_actor", "theater_actor", "theater_jester", "theater_cello"],
                reinforcements: ["theater_cello", "theater_jester", "theater_actor", "theater_guard"]
            },
            {
                initial: ["theater_actor", "theater_actor", "theater_cello", "theater_cello", "theater_guard", "theater_guard", "theater_jester"],
                reinforcements: ["theater_jester", "theater_jester", "theater_guard", "theater_actor", "theater_cello"]
            },
            {
                initial: ["theater_jester", "theater_jester", "theater_guard", "theater_guard", "theater_cello", "theater_actor", "theater_actor"],
                reinforcements: ["theater_actor", "theater_actor", "theater_cello", "theater_jester", "theater_guard"]
            },
            {
                initial: ["theater_guard", "theater_guard", "theater_jester", "theater_jester", "theater_cello", "theater_cello", "theater_actor", "theater_actor"],
                reinforcements: ["theater_actor", "theater_jester", "theater_guard", "theater_cello", "theater_actor"]
            },
            {
                initial: ["theater_guard", "theater_cello", "theater_cello", "theater_actor", "theater_actor", "theater_jester"],
                reinforcements: ["theater_jester", "theater_actor", "theater_guard", "theater_cello"],
                miniBoss: { kind: "theater_guard", title: "CAPITÁN DE HOJALATA // ACTO II · GUARDIA REAL", hpMult: 5.2 }
            }
        ]
    },
    3: {
        name: "EL ESTRENO VACÍO",
        choreoPool: ["waltz", "mirror"],
        waves: [
            {
                initial: ["theater_swan", "theater_swan", "theater_swan", "theater_chandelier", "theater_chandelier", "theater_swan"],
                reinforcements: ["theater_swan", "theater_swan", "theater_chandelier", "theater_swan"]
            },
            {
                initial: ["theater_swan", "theater_swan", "theater_chandelier", "theater_chandelier", "theater_swan", "theater_chandelier", "theater_swan"],
                reinforcements: ["theater_swan", "theater_swan", "theater_chandelier", "theater_chandelier", "theater_swan"]
            }
        ]
    }
};

export function createTheaterState(actNum = 1, directEntry = false) {
    return {
        act: actNum,
        waveIndex: 0,
        waveTotal: THEATER_ACTS[actNum]?.waves.length || 0,
        reinforcementsQueue: [],
        reinforcementsSpawned: false,
        waitingNextWave: false,
        waveDelay: 0,
        directEntry: Boolean(directEntry),
        bossSpawned: false,
        bossIntroPending: false,
        bossLowHpLineSaid: false,
        inSpotlight: true,
        spotlight: { x: 0, y: 80, r: 96 },
        hazardSpots: [],
        hazardTimer: actNum >= 2 ? 3.2 : 999,
        hurtNarratorCd: 0,
        spotNarratorSaid: false,
        petals: [],
        choreo: null,
        choreoCooldown: 4.8,
        applauseTimer: 5.5,
        obstacles: buildTheaterObstacles(actNum)
    };
}

// Two gentle metallic real claps in pure silence at the Curtain Call!
export function playRealApplause(g) {
    g.audio?.beep?.(185, 0.055, "triangle", 0.06);
    g.audio?.beep?.(520, 0.032, "sine", 0.032);
    setTimeout(() => {
        g.audio?.beep?.(175, 0.06, "triangle", 0.058);
        g.audio?.beep?.(495, 0.035, "sine", 0.030);
    }, 460);
}

// Subtle stuttering canned-applause pulse (ONLY in Act II before clearing the Theater!)
export function playBrokenApplauseBurst(g) {
    const delays = [0, 75, 145, 290, 355];
    delays.forEach((ms, idx) => {
        setTimeout(() => {
            g.audio?.beep?.(idx === 3 ? 110 : 210 + (idx % 2) * 35, idx === 3 ? 0.08 : 0.025, "square", 0.012);
        }, ms);
    });
}

// Helper callable by live AI AND Debug Mode to launch any choreography immediately
export function triggerTheaterChoreo(g, kindOverride = null) {
    const th = g?.theater;
    if (!th || !g?.enemies?.length) return false;
    const alive = g.enemies.filter((e) => e && !e.isAlly && !e.broken && e.hp > 0 && !e.bossTitle && e.kind?.startsWith("theater_"));
    if (alive.length < 2) return false;
    const pool = THEATER_ACTS[th.act]?.choreoPool || ["waltz"];
    const kind = kindOverride || pool[Math.floor(Math.random() * pool.length)];
    const members = alive.slice(0, Math.min(4, alive.length));
    members.forEach((m, idx) => {
        m.choreoRole = { idx, total: members.length, fired: false, dashed: false };
    });
    th.choreo = {
        kind, t: 0, dur: kind === "waltz" ? 4.8 : 3.9,
        cx: 0, cy: -52, r: 155, members
    };
    const cueKey = kind === "waltz" ? "choreo_waltz" : (kind === "mirror" ? "choreo_mirror" : "choreo_chorus");
    sayNarrator(g, pickNarratorLine(cueKey), 2800);
    g.audio?.beep?.(523, 0.06, "triangle", 0.03);
    return true;
}

export function breakAllTheaterObstacles(g) {
    let brokenCount = 0;
    for (const obs of (g?.theater?.obstacles || [])) {
        if (!obs.broken) {
            damageTheaterObstacle(g, obs, obs.maxHp + 10);
            brokenCount++;
        }
    }
    return brokenCount;
}

export function spawnTheaterEnemy(g, kind, x, y, hpBase = 48) {
    const cfg = ENEMY_REGISTRY[kind] || { name: "UTILERO", radius: 18, hpMult: 1 };
    const hp = Math.round(hpBase * (cfg.hpMult || 1));
    const e = {
        kind,
        displayName: cfg.name,
        x, y,
        vx: 0, vy: 0,
        radius: cfg.radius,
        hp, maxHp: hp,
        hitFlash: 0,
        squashX: 1, squashY: 1,
        kbX: 0, kbY: 0,
        aimX: 0, aimY: 1,
        visibleInLight: true,
        hasLOS: true,
        actionTimer: 1.0 + Math.random() * 0.8,
        fireTimer: 1.2 + Math.random() * 0.9,
        telegraph: 0,
        dashTimer: 0,
        chargeDx: 0, chargeDy: 1,
        orbitDir: Math.random() < 0.5 ? -1 : 1,
        phase: 0
    };
    g.enemies.push(e);
    if (g.arenaMode !== "bestiary" && g.save && markEnemySeen(g.save, kind)) {
        persistSave(g.save);
    }
    return e;
}

export const PRINCESS_CORE_Y = -196;
const PRINCESS_INTRO_DUR = 5.05;
const PRINCESS_P2_CINEMA_DUR = 2.95;
const PRINCESS_DEATH_DUR = 4.4;

function clampPrincessArmToStage(arm) {
    arm.x = Math.max(-THEATER_W + 96, Math.min(THEATER_W - 96, arm.x));
    arm.y = Math.max(-148, Math.min(THEATER_H - 96, arm.y));
}

function easeInOutCubic(u) {
    const t = Math.max(0, Math.min(1, u));
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

let _lastTheaterShotSfxMs = 0;
function styledShoot(g, shoot, sx, sy, vx, vy, big, dmgUnits, style) {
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
    const coreHp = coreHpOverride ?? Math.round(2350 * mult * pactBossMult);
    const armHp = Math.round(820 * mult * pactBossMult);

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

export function ensureTheaterRun(g, directEntry = false) {
    const hasBribe = Boolean(!directEntry && !g.run && g.save?.bribeActive);
    if (hasBribe && g.save) g.save.bribeActive = false;

    const hadRun = Boolean(g.run);
    g.run = createBaseRunStats(g.save, {
        hasBribe,
        lightDarkScale: [0.84, 0.80, 0.75, 0.70, 0.64],
        startGold: directEntry ? 0 : undefined,
        hpPerHeart: HP_PER_HEART,
        preserve: !directEntry ? g.run : null
    });

    if (directEntry) {
        g.run.gold = 0;
        g.run.kills = 0;
        g.run.boons = ["ENTRADA DIRECTA (SIN ENSAYO)"];
        if (g.save) {
            g.save.attempts = (g.save.attempts || 0) + 1;
            g.run.maxHp = Math.max(HP_PER_HEART, g.run.maxHp);
            g.run.hp = Math.max(HP_PER_HEART, Math.round(g.run.maxHp * 0.85));
            persistSave(g.save);
        }
    } else if (!hadRun && g.run) {
        g.run.gold = g.run.gold || 0;
    }

    // Guarantee safe finite movement/cooldown defaults even when resuming older saves
    if (!Number.isFinite(g.run.moveSpeed) || g.run.moveSpeed <= 0) g.run.moveSpeed = 315;
    if (!Number.isFinite(g.run.offCdMult) || g.run.offCdMult <= 0) g.run.offCdMult = 1;
    if (!Number.isFinite(g.run.defCdMult) || g.run.defCdMult <= 0) g.run.defCdMult = 1;
    if (!Number.isFinite(g.run.accuracyFactor)) g.run.accuracyFactor = 1;
    if (!Number.isFinite(g.run.spreadTighten)) g.run.spreadTighten = 1;
    if (!Number.isFinite(g.run.allyDamageMult)) g.run.allyDamageMult = 1;
    // Keep player's real light/radar/nightVision optics (Acts I–III use darkness; bossfight is brightly lit!)
}

export function startTheaterZone(g, { directEntry = false, actNum = 1 } = {}) {
    ensureTheaterRun(g, directEntry);
    const card = THEATER_ACT_CARDS[actNum] || THEATER_ACT_CARDS[1];
    runCurtainTransition(g, card, () => {
        enterTheaterAct(g, actNum, { directEntry });
    });
}

export function enterTheaterAct(g, actNum = 1, { directEntry = false } = {}) {
    const act = Math.max(1, Math.min(3, actNum || 1));
    ensureTheaterRun(g, false);
    hideNarrator();

    g.mode = "COMBAT";
    g.arenaMode = "theater";
    g.dungeon = null;
    g.deux = null;
    g.pasilloState = null;
    g.scrollCamera = false;
    g.arenaW = THEATER_W;
    g.arenaH = THEATER_H;

    g.voxelMap = new VoxelMap(THEATER_W, THEATER_H, 16);
    g.voxelMap.generateOpenRoom(false, "bunker");
    g.voxelMap.lamps = [];
    g.voxelMap.rebuildCanvas();

    g.clearRoomObjects();
    g.events?.emit("boss:presentationReset");

    g.ship.dead = false;
    g.ship.x = 0;
    g.ship.y = 215;
    g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;
    g.ship.angle = 0;
    g.ship.iFrames = 0.8;
    g.cam.x = 0; g.cam.y = 0;
    g.deathSeq = null;

    if ((g.save.highestFloor || 1) < 2) {
        g.save.highestFloor = 2;
        persistSave(g.save);
    }
    if (unlockNewAchievements(g.save, g.run, g.events).length > 0) persistSave(g.save);

    g.theater = createTheaterState(act, directEntry);
    g.theater.spotlight.x = g.ship.x;
    g.theater.spotlight.y = g.ship.y;

    g.roomState = {
        floor: 2,
        room: act,
        isBossRoom: act === 3,
        isMinigame: false,
        activeRoomType: act === 3 ? "boss" : "combat",
        wave: 1,
        maxWaves: Math.max(1, g.theater.waveTotal),
        waveTimer: 999,
        cleared: false
    };

    g.syncMobileButtons?.();
    g.syncHUD?.(true);
    g.syncCrtVisibility?.();

    if (act === 3) {
        g.audio?.playBgm?.("combat_f2");
        g.audio?.setMusicStems?.({ a: 0.82, b: 0.96, c: 0.15, tempoMult: 1.05, rampSec: 0.45 });
        spawnTheaterWave(g, 3, 0);
        setTimeout(() => sayNarrator(g, pickNarratorLine("act3_start"), 3800), 650);
    } else {
        g.audio?.playBgm?.("combat_f2");
        g.audio?.setMusicStems?.({ a: 0.85, b: 0.95, c: 0.0001, tempoMult: act === 2 ? 1.04 : 1.0, rampSec: 0.45 });
        spawnTheaterWave(g, act, 0);
        const startLine = directEntry && act === 1
            ? pickNarratorLine("act1_direct")
            : (act === 2 && g.save?.theaterCleared
                ? pickNarratorLine("act2_start_quiet")
                : pickNarratorLine(act === 1 ? "act1_start" : "act2_start"));
        if (act === 1) {
            setTimeout(() => sayNarrator(g, pickNarratorLine("prologue"), 2800), 120);
            setTimeout(() => sayNarrator(g, startLine, 3800), 3050);
        } else {
            setTimeout(() => sayNarrator(g, startLine, 3800), 650);
        }
    }
}

function queueTheaterBatch(g, kinds, baseHp, delayOffset = 0, miniBoss = null) {
    const hpMult = g.run?.pactHpMult || 1;
    const bossHpMult = g.run?.pactBossHpMult || 1;
    kinds.forEach((kind, i) => {
        const spread = kinds.length > 1 ? ((i / (kinds.length - 1)) - 0.5) * 680 : 0;
        const sx = Math.max(-THEATER_W + 76, Math.min(THEATER_W - 76, spread + (Math.random() - 0.5) * 56));
        const sy = -110 - (i % 3) * 44 + (Math.random() - 0.5) * 24;
        g.pendingSpawns.push({
            x: sx, y: sy, kind, hp: Math.round(baseHp * (ENEMY_REGISTRY[kind]?.hpMult || 1) * hpMult),
            timer: delayOffset + 0.58 + i * 0.16, maxTimer: 0.95
        });
    });
    if (miniBoss) {
        g.pendingSpawns.push({
            x: 0, y: -135, kind: miniBoss.kind,
            hp: Math.round(baseHp * (miniBoss.hpMult || 4.2) * bossHpMult),
            bossTitle: miniBoss.title,
            timer: delayOffset + 1.05, maxTimer: 1.15
        });
    }
}

export function spawnTheaterWave(g, actNum, waveIdx) {
    const actCfg = THEATER_ACTS[actNum];
    const waveDef = actCfg?.waves?.[waveIdx];
    if (!waveDef) return;
    // Benchmark strictly ABOVE Zone 1 Level 5 (~125 HP base), even on direct entry from Refugio!
    const baseHp = getTheaterEnemyBaseHp(actNum, waveIdx);
    const initial = Array.isArray(waveDef) ? waveDef : (waveDef.initial || []);
    const reinforcements = Array.isArray(waveDef) ? [] : (waveDef.reinforcements || []);

    if (g.theater) {
        g.theater.reinforcementsQueue = [...reinforcements];
        g.theater.reinforcementsSpawned = reinforcements.length === 0;
    }

    queueTheaterBatch(g, initial, baseHp, 0, waveDef.miniBoss || null);

    if (g.roomState) {
        g.roomState.wave = waveIdx + 1;
        g.roomState.maxWaves = actCfg.waves.length;
        g.roomState.cleared = false;
    }
    g.syncHUD?.(false);
}

export function spawnTheaterPrincess(g) {
    if (!g.theater) g.theater = createTheaterState(3, false);
    g.theater.bossSpawned = true;
    g.theater.hazardSpots = [];
    g.enemies = [];
    g.pendingSpawns = [];
    const { core, armL, armR } = createPrincessParts(g);
    g.enemies.push(core, armL, armR);
    g.bossCam = { zoom: 0.96, x: 0, y: -10 };

    // All timed beats (camera zoom, Princess whisper, boss:smash, letterbox off) run deterministically inside updateTheaterPrincess!
    g.events?.emit("boss:letterbox", { active: true });
    g.audio?.playSfx?.("guard_break");
    g.r2d?.addShake?.(5);
    g.syncHUD?.(false);
}

export function enterCamerino(g, intermissionNum = 1) {
    const num = intermissionNum === 2 ? 2 : 1;
    hideNarrator();

    g.mode = "PASILLO";
    g.arenaMode = "camerino";
    g.dungeon = null;
    g.scrollCamera = false;
    g.arenaW = CAMERINO_W;
    g.arenaH = CAMERINO_H;

    g.voxelMap = new VoxelMap(CAMERINO_W, CAMERINO_H, 16);
    g.voxelMap.generateOpenRoom(false, "bunker");
    g.voxelMap.lamps = [];
    g.voxelMap.rebuildCanvas();

    g.clearRoomObjects();
    g.events?.emit("boss:presentationReset");

    g.ship.dead = false;
    g.ship.x = 0;
    g.ship.y = 128;
    g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;
    g.ship.angle = 0;
    g.cam.x = 0; g.cam.y = 0;
    g.doorGraceTimer = 0.65;

    // Gentle healing restock between Acts (+15% maxHP)
    if (g.run && g.run.hp < g.run.maxHp) {
        g.run.hp = Math.min(g.run.maxHp, g.run.hp + Math.round(g.run.maxHp * 0.25));
    }

    g.pasilloState = {
        floor: 2,
        isCamerino: true,
        intermission: num,
        rewardClaimed: false,
        saphyTalked: false,
        shopStock: buildPasilloShopStock(g.run?.pactShopMult || 1),
        shopGreeted: false,
        shopBrokeCommented: false
    };

    const nextAct = num + 1;
    g.stations = [
        {
            id: "cam_stage_door",
            propKind: "stage_door",
            icon: "portal",
            x: 0, y: -195,
            color: "#d94e5a",
            shortLabel: `SALIR AL ACTO ${nextAct === 2 ? "II" : "III"}`,
            label: nextAct === 2 ? "LA CORTE DE LOS ENGAÑOS" : "EL ÚLTIMO ACTO"
        },
        {
            id: "cam_saphy",
            propKind: "saphy",
            tvOff: false,
            tvAudioOnly: false,
            icon: "saphy",
            x: -220, y: -30,
            color: "#f5a9c4",
            shortLabel: "SAPHYNIEL",
            label: "DESCANSAR Y HABLAR EN EL CAMERINO"
        },
        {
            id: "cam_m3r",
            propKind: "shop",
            icon: "shop",
            x: 225, y: -25,
            color: "#9ce6f2",
            shortLabel: "CARRITO DE M3R",
            label: "TIENDA DE UTILERÍA Y RELIQUIAS"
        },
        {
            id: "cam_boon",
            propKind: "chest",
            claimed: false,
            icon: "boon",
            x: 0, y: 12,
            color: "#e5c158",
            shortLabel: "BAÚL DEL INTERMEDIO",
            label: "ABRIR RECOMPENSA DEL ACTO"
        },
        {
            id: "cam_clue",
            propKind: "curiosity",
            curiosityKind: num === 1 ? "mug" : "book",
            icon: "scan",
            x: -115, y: -118,
            color: "#f5c9b0",
            shortLabel: num === 1 ? "INVITACIONES (2420)" : (g.save?.theaterCleared ? "LIBRETO Y CORONA SECA" : "LIBRETO DE LA OBRA"),
            label: num === 1 ? "SELLOS BORROSOS Y TÉ FRÍO" : (g.save?.theaterCleared ? "«SE QUEDARON HASTA EL FINAL»" : "LA ÚLTIMA PÁGINA EN BLANCO")
        }
    ];
    if (num === 2) {
        g.stations.push({
            id: "cam_extras",
            propKind: "curiosity",
            curiosityKind: "helmets",
            icon: "scan",
            x: -350, y: 122,
            color: "#c4c8d8",
            shortLabel: "EXTRAS DESCARTADOS",
            label: "TRAS LA CORTINA LATERAL"
        });
    }

    g.audio?.playBgm?.("pasillo");
    g.audio?.setMusicStems?.({ a: 0.9, b: 0.25, c: 0.0001, tempoMult: 0.96, rampSec: 0.55 });
    g.syncMobileButtons?.();
    g.syncHUD?.(true);
    g.syncCrtVisibility?.();
}

export function goToCamerinoWithCurtain(g, intermissionNum = 1) {
    const key = intermissionNum === 2 ? "camerino2" : "camerino1";
    runCurtainTransition(g, THEATER_ACT_CARDS[key], () => {
        enterCamerino(g, intermissionNum);
    });
}

export function goToTheaterActWithCurtain(g, actNum = 2, { allowMinigame = true } = {}) {
    const nextAct = Math.max(1, Math.min(3, actNum || 2));
    if (
        allowMinigame
        && (nextAct === 2 || nextAct === 3)
        && g?.run
        && !g.run.minigameDoneThisRun
        && typeof g.getEquippedSkill === "function"
        && Math.random() < 0.35
    ) {
        const card = {
            kicker: "ZONA 2 // BRECHA DE VUELO",
            code: `2-${nextAct}`,
            name: "INTERFERENCIA EN BAMBALINAS"
        };
        runCurtainTransition(g, card, () => {
            startMinigameRoom(g, 2, nextAct, { mode: "theater", actNum: nextAct });
        });
        return;
    }
    const card = THEATER_ACT_CARDS[nextAct] || THEATER_ACT_CARDS[2];
    runCurtainTransition(g, card, () => {
        enterTheaterAct(g, nextAct, { directEntry: false });
    });
}

export function onTheaterRoomCleared(g) {
    const th = g.theater;
    if (!th) return;

    // Clear enemy bullets gracefully
    for (let i = g.bullets.length - 1; i >= 0; i--) {
        if (!g.bullets[i]?.friendly) {
            g.r2d?.spawnParticles?.(g.bullets[i].x, g.bullets[i].y, "#f5d796", 5, 110);
            g.bullets.splice(i, 1);
        }
    }

    if (th.act === 3) {
        if (!th.bossSpawned && th.waveIndex + 1 >= th.waveTotal) {
            th.waitingNextWave = true;
            th.bossIntroPending = true;
            th.waveDelay = 1.6;
            g.audio?.playSfx?.("door_open");
            sayNarrator(g, "Silencio en la sala... algo viene desde el balcón.", 2600);
            return;
        }
        if (th.bossSpawned) {
            onPrincessDefeated(g);
            return;
        }
    }

    // More waves left in this Act?
    if (th.waveIndex + 1 < th.waveTotal) {
        if (unlockNewAchievements(g.save, g.run, g.events).length > 0) persistSave(g.save);
        th.waveIndex += 1;
        th.waitingNextWave = true;
        th.waveDelay = 1.35;
        const lineKey = th.waveIndex === 1
            ? (th.act === 1 ? "act1_wave2" : "act2_wave2")
            : "wave_clear";
        sayNarrator(g, pickNarratorLine(lineKey), 2800);
        g.audio?.playSfx?.("door_open");
        return;
    }

    // Act complete -> drop small flower bonus + pull red curtains into Camerino!
    g.roomState.cleared = true;
    th.hazardSpots = [];
    const bonusFlores = Math.round((th.act === 1 ? 2 : 3) * (g.run?.pactRewardMult || 1));
    if (g.save) {
        g.save.flores = (g.save.flores || 0) + bonusFlores;
        if (!g.save.skillParts) g.save.skillParts = {};
        if ((g.save.skillParts.emp || 0) < 3) {
            g.save.skillParts.emp = Math.min(3, (g.save.skillParts.emp || 0) + 1);
            g.ui?.toast?.(`Condensador de Eslabón (${g.save.skillParts.emp}/3)`);
        }
        persistSave(g.save);
    }
    if (unlockNewAchievements(g.save, g.run, g.events).length > 0) persistSave(g.save);
    pushPickupPulse("flower", `+${bonusFlores}`, "flower");
    g.audio?.playSfx?.("door_open");
    sayNarrator(g, pickNarratorLine(th.act === 1 ? "act1_clear" : "act2_clear"), 3600);

    setTimeout(() => {
        if (g.mode === "COMBAT" && g.arenaMode === "theater") {
            goToCamerinoWithCurtain(g, th.act);
        }
    }, 2400);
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
                kicker: "FUNCIÓN TERMINADA",
                code: "REGRESO",
                name: "EL REFUGIO LUNAR"
            }, () => {
                g.enterRefugio(true, true);
            });
        }, { affinity: g.save?.affinity || 0 });
    }, 350);
}

export function updateTheaterTick(g, dt, rawDt, nowSec) {
    const th = g.theater;
    if (!th || g.arenaMode !== "theater") return;

    // Gentle follow-spotlight tracking the player (protagonist glow!)
    const follow = 1 - Math.exp(-6.5 * dt);
    th.spotlight.x += (g.ship.x - th.spotlight.x) * follow;
    th.spotlight.y += (g.ship.y - th.spotlight.y) * follow;
    th.inSpotlight = Math.hypot(g.ship.x - th.spotlight.x, g.ship.y - th.spotlight.y) <= th.spotlight.r;

    if (th.hurtNarratorCd > 0) th.hurtNarratorCd -= rawDt;

    // Broken canned-applause speaker stutters occasionally in Act II (permanently OFF after first clear!)
    if (th.act === 2 && !g.save?.theaterCleared && !g.roomState.cleared) {
        th.applauseTimer = (th.applauseTimer ?? 5.5) - rawDt;
        if (th.applauseTimer <= 0) {
            th.applauseTimer = 8.5 + Math.random() * 4;
            playBrokenApplauseBurst(g);
        }
    }

    // Mid-wave reinforcements respawn just like Zone 1 rooms once few enemies remain!
    if (!th.bossSpawned && !th.reinforcementsSpawned && th.reinforcementsQueue?.length && !th.waitingNextWave) {
        const aliveHostiles = g.enemies.filter((e) => e && !e.isAlly && e.hp > 0).length;
        if (aliveHostiles <= 1 && g.pendingSpawns.length === 0) {
            th.reinforcementsSpawned = true;
            const baseHp = getTheaterEnemyBaseHp(th.act, th.waveIndex);
            queueTheaterBatch(g, th.reinforcementsQueue, baseHp, 0.2, null);
            th.reinforcementsQueue = [];
            g.audio?.beep?.(320, 0.05, "triangle", 0.025);
        }
    }

    // === LIVE STAGE CHOREOGRAPHY DIRECTOR (group dances, chorus lines & mirrored crosses!) ===
    if (!g.roomState.cleared && !th.bossSpawned && !th.waitingNextWave) {
        if (th.choreo) {
            th.choreo.t += dt;
            if (th.choreo.t >= th.choreo.dur) {
                // Release performers back to solo routines
                for (const m of th.choreo.members) {
                    if (m) m.choreoRole = null;
                }
                th.choreo = null;
                th.choreoCooldown = 7.2 + Math.random() * 2.5;
            }
        } else {
            th.choreoCooldown -= dt;
            const alive = g.enemies.filter((e) => e && !e.isAlly && e.hp > 0 && !e.bossTitle && e.kind?.startsWith("theater_"));
            if (th.choreoCooldown <= 0 && alive.length >= 2) {
                triggerTheaterChoreo(g, null);
            }
        }
    } else if (th.choreo) {
        for (const m of th.choreo.members) { if (m) m.choreoRole = null; }
        th.choreo = null;
    }

    // Waiting to spawn next wave OR the Princess finale in Act 3
    if (th.waitingNextWave) {
        th.waveDelay -= rawDt;
        if (th.waveDelay <= 0) {
            th.waitingNextWave = false;
            if (th.bossIntroPending) {
                th.bossIntroPending = false;
                g.audio?.playBgm?.("boss");
                g.audio?.setMusicStems?.({ a: 0.78, b: 0.88, c: 0.25, tempoMult: 0.98, rampSec: 0.5 });
                spawnTheaterPrincess(g);
            } else {
                spawnTheaterWave(g, th.act, th.waveIndex);
            }
        }
    }

    // Update falling prop hazard spotlights in Act 2 & 3 (paused during Princess cinematics!)
    const bossRef = g.enemies.find((e) => e.kind === "theater_princess");
    const inPrincessCinema = Boolean(bossRef && (bossRef.introActive || bossRef.p2CinemaActive || bossRef.dying));
    if (!g.roomState.cleared && !inPrincessCinema && th.act >= 2 && g.enemies.length > 0) {
        th.hazardTimer -= dt;
        if (th.hazardTimer <= 0) {
            th.hazardTimer = th.act === 3 ? 3.8 : 4.6;
            const hx = Math.max(-THEATER_W + 90, Math.min(THEATER_W - 90, g.ship.x + (Math.random() - 0.5) * 160));
            const hy = Math.max(-THEATER_H + 80, Math.min(THEATER_H - 70, g.ship.y + (Math.random() - 0.5) * 110));
            th.hazardSpots.push({ x: hx, y: hy, r: 54, age: 0, dur: 1.35, triggered: false });
        }
    }
    for (let i = th.hazardSpots.length - 1; i >= 0; i--) {
        const hs = th.hazardSpots[i];
        hs.age += dt;
        if (!hs.triggered && hs.age >= hs.dur) {
            hs.triggered = true;
            g.r2d?.addShake?.(6);
            g.r2d?.spawnRing?.(hs.x, hs.y, "#e5c158", hs.r * 1.15);
            g.r2d?.spawnParticles?.(hs.x, hs.y, "#d94e5a", 12, 165);
            g.audio?.playSfx?.("trap_snap");
            if (Math.hypot(g.ship.x - hs.x, g.ship.y - hs.y) <= hs.r + 8) {
                g.damagePlayer?.("Utilería del escenario", 1);
            }
        }
        if (hs.age >= hs.dur + 0.35) th.hazardSpots.splice(i, 1);
    }

    // Princess low-HP line
    const boss = g.enemies.find((e) => e.kind === "theater_princess");
    if (boss && !th.bossLowHpLineSaid && boss.hp > 0 && boss.hp <= boss.maxHp * 0.25) {
        th.bossLowHpLineSaid = true;
        sayNarrator(g, pickNarratorLine("boss_low_hp"), 3800);
    }

    // Keep ship nicely inside the theatrical stage boundaries & resolve intact obstacles
    const marginX = THEATER_W - 28;
    const marginY = THEATER_H - 32;
    if (g.ship.x < -marginX) g.ship.x = -marginX;
    if (g.ship.x > marginX) g.ship.x = marginX;
    if (g.ship.y < -marginY + 46) g.ship.y = -marginY + 46;
    if (g.ship.y > marginY) g.ship.y = marginY;

    for (const obs of (th.obstacles || [])) {
        if (obs.hitFlash > 0) obs.hitFlash = Math.max(0, obs.hitFlash - rawDt);
        if (obs.broken) continue;
        const dx = g.ship.x - obs.x, dy = g.ship.y - obs.y;
        const d = Math.hypot(dx, dy);
        const minDist = obs.r + 13;
        if (d > 0 && d < minDist) {
            const push = minDist - d;
            g.ship.x += (dx / d) * push;
            g.ship.y += (dy / d) * push;
        }
    }
}

export function updateTheaterEnemy(g, e, edt, nx, ny, shoot, nowSec) {
    if (e.kind === "theater_princess") {
        updateTheaterPrincess(g, e, edt, nx, ny, shoot, nowSec);
        return true;
    }
    if (e.kind === "princess_arm_left") {
        updatePrincessLeftArm(g, e, edt, nx, ny, shoot, nowSec);
        return true;
    }
    if (e.kind === "princess_arm_right") {
        updatePrincessRightArm(g, e, edt, nx, ny, shoot, nowSec);
        return true;
    }

    // Active Group Choreography Override (Waltz, Chorus Line, Mirrored Cross!)
    const ch = g.theater?.choreo;
    if (ch && e.choreoRole && !e.bossTitle) {
        const { idx, total } = e.choreoRole;
        const u = Math.max(0, Math.min(1, ch.t / ch.dur));

        if (ch.kind === "waltz") {
            // Smooth rotating waltz ring around center stage + pulsing ribbon shots on beat!
            const targetAng = (Math.PI * 2 * idx) / total + ch.t * 1.45;
            const tx = ch.cx + Math.cos(targetAng) * ch.r;
            const ty = ch.cy + Math.sin(targetAng) * (ch.r * 0.64);
            e.x += (tx - e.x) * Math.min(1, edt * 4.5);
            e.y += (ty - e.y) * Math.min(1, edt * 4.5);
            e.jumpOffset = Math.abs(Math.sin(ch.t * 3.8 + idx * 0.8)) * 9;
            e.fireTimer -= edt;
            if (e.fireTimer <= 0 && ch.t > 0.7) {
                e.fireTimer = 1.15;
                shoot(e.x, e.y, Math.cos(targetAng) * 210, Math.sin(targetAng) * 210, false, 1);
                shoot(e.x, e.y, nx * 240, ny * 240, false, 1);
            }
            return true;
        }

        if (ch.kind === "chorus_line") {
            // Snap into horizontal Broadway chorus line, hop left->right & fire wave curtain!
            const spacing = Math.min(165, 580 / Math.max(1, total));
            const tx = (idx - (total - 1) * 0.5) * spacing;
            const ty = -62;
            e.x += (tx - e.x) * Math.min(1, edt * 5.2);
            e.y += (ty - e.y) * Math.min(1, edt * 5.2);
            const hopBeat = Math.max(0, Math.sin((ch.t * 5.2 - idx * 0.55)));
            e.jumpOffset = hopBeat * 18;
            const cueAt = 0.95 + idx * 0.34;
            if (!e.choreoRole.fired && ch.t >= cueAt) {
                e.choreoRole.fired = true;
                for (const off of [-0.22, 0, 0.22]) {
                    const a = Math.PI / 2 + off;
                    shoot(e.x, e.y, Math.cos(a) * 265, Math.sin(a) * 265, off === 0, off === 0 ? 2 : 1);
                }
                g.audio?.beep?.(360 + idx * 55, 0.055, "triangle", 0.028);
            }
            return true;
        }

        if (ch.kind === "mirror") {
            // Symmetric mirror duel across x=0, then crisp X-cross dash!
            const side = idx % 2 === 0 ? -1 : 1;
            const row = Math.floor(idx / 2);
            if (u < 0.52) {
                const tx = side * (220 - row * 45);
                const ty = -105 + row * 115;
                e.x += (tx - e.x) * Math.min(1, edt * 4.8);
                e.y += (ty - e.y) * Math.min(1, edt * 4.8);
                e.chargeDx = -side;
                e.chargeDy = row === 0 ? 0.45 : -0.45;
            } else {
                if (!e.choreoRole.dashed) {
                    e.choreoRole.dashed = true;
                    shoot(e.x, e.y, nx * 270, ny * 270, true, 2);
                    g.audio?.beep?.(440, 0.06, "sawtooth", 0.026);
                }
                const len = Math.hypot(e.chargeDx, e.chargeDy) || 1;
                e.x += (e.chargeDx / len) * 290 * edt;
                e.y += (e.chargeDy / len) * 290 * edt;
            }
            return true;
        }
    }
    e.jumpOffset = Math.max(0, (e.jumpOffset || 0) - edt * 60);

    // === ACT I: EL BOSQUE DE CARTÓN ===
    if (e.kind === "theater_puppet") {
        if (e.dashTimer > 0) {
            e.dashTimer -= edt;
            e.x += e.chargeDx * 340 * edt;
            e.y += e.chargeDy * 340 * edt;
        } else if (e.telegraph > 0) {
            e.telegraph -= edt;
            if (e.telegraph <= 0) {
                e.dashTimer = 0.34;
                e.squashX = 0.78; e.squashY = 1.28;
                g.audio?.beep?.(390, 0.05, "triangle", 0.025);
            }
        } else {
            e.x += (nx * 96 - ny * 42 * e.orbitDir) * edt;
            e.y += (ny * 96 + nx * 42 * e.orbitDir) * edt;
            e.actionTimer -= edt;
            if (e.actionTimer <= 0) {
                e.telegraph = 0.46;
                e.actionTimer = 1.9 + Math.random() * 0.7;
                e.chargeDx = nx; e.chargeDy = ny;
            }
        }
        return true;
    }

    if (e.kind === "theater_bush") {
        // Cardboard hedge on wheels: hides crouching (armored), then POPS open firing acorn scatter!
        e.actionTimer -= edt;
        e.bushOpen = Boolean(e.bushTimer > 0);
        if (e.bushTimer > 0) {
            e.bushTimer -= edt;
            e.invuln = false;
            if (e.bushTimer <= 0) {
                const base = Math.atan2(ny, nx);
                for (let k = -2; k <= 2; k++) {
                    shoot(e.x, e.y, Math.cos(base + k * 0.24) * 235, Math.sin(base + k * 0.24) * 235, k === 0, k === 0 ? 2 : 1);
                }
                g.r2d?.spawnParticles?.(e.x, e.y, "#65a373", 8, 130);
                g.audio?.beep?.(260, 0.06, "triangle", 0.026);
                e.actionTimer = 2.0 + Math.random() * 0.6;
            }
        } else {
            e.x += nx * 54 * edt;
            e.y += ny * 54 * edt;
            if (e.actionTimer <= 0) {
                e.bushTimer = 0.62;
                e.squashX = 1.24; e.squashY = 0.80;
            }
        }
        return true;
    }

    if (e.kind === "theater_sprite") {
        // Origami paper fairy fluttering in graceful figure-8 ribbons!
        e.spritePhase = (e.spritePhase || Math.random() * 6) + edt * 2.1;
        const figX = Math.sin(e.spritePhase) * 105 * e.orbitDir;
        const figY = Math.sin(e.spritePhase * 2) * 48;
        e.x += (nx * 46 + figX) * edt;
        e.y += (ny * 46 + figY) * edt;
        e.jumpOffset = 10 + Math.sin(nowSec * 6 + e.spritePhase) * 5;
        e.fireTimer -= edt;
        if (e.fireTimer <= 0) {
            e.fireTimer = 1.65;
            const base = Math.atan2(ny, nx);
            shoot(e.x, e.y, Math.cos(base - 0.18) * 260, Math.sin(base - 0.18) * 260, false, 1);
            shoot(e.x, e.y, Math.cos(base + 0.18) * 260, Math.sin(base + 0.18) * 260, false, 1);
        }
        return true;
    }

    if (e.kind === "theater_lantern") {
        e.x += (nx * 44 - ny * 72 * e.orbitDir) * edt;
        e.y += (ny * 44 + nx * 72 * e.orbitDir) * edt;
        e.fireTimer -= edt;
        if (e.fireTimer <= 0) {
            e.fireTimer = 2.45;
            for (let k = 0; k < 6; k++) {
                const a = (Math.PI * 2 * k) / 6 + nowSec * 0.5;
                shoot(e.x, e.y, Math.cos(a) * 200, Math.sin(a) * 200, false, 1);
            }
            g.r2d?.spawnRing?.(e.x, e.y, "#f5d796", 46);
        }
        return true;
    }

    // === ACT II: LA CORTE DE LOS ENGAÑOS ===
    if (e.kind === "theater_guard") {
        const isCaptain = Boolean(e.bossTitle);
        e.x += nx * (isCaptain ? 66 : 58) * edt;
        e.y += ny * (isCaptain ? 66 : 58) * edt;
        if (e.heavyWindup > 0) {
            if (!e.windupTelegraphed) {
                e.windupTelegraphed = true;
                g.r2d?.spawnRing?.(e.x, e.y, isCaptain ? "#ffe09e" : "#ff8a5c", isCaptain ? 68 : 48);
                g.audio?.beep?.(isCaptain ? 240 : 280, 0.08, "triangle", 0.025);
            }
            e.heavyWindup -= edt;
            if (e.heavyWindup <= 0) {
                e.windupTelegraphed = false;
                e.fireTimer = isCaptain ? 1.5 : 1.95;
                const base = Math.atan2(ny, nx);
                const fan = isCaptain ? [-0.42, -0.21, 0, 0.21, 0.42] : [-0.26, 0, 0.26];
                for (const off of fan) {
                    shoot(e.x, e.y, Math.cos(base + off) * (isCaptain ? 265 : 245), Math.sin(base + off) * (isCaptain ? 265 : 245), off === 0, off === 0 ? 2 : 1);
                }
                g.r2d?.spawnRing?.(e.x, e.y, isCaptain ? "#ff5d78" : "#e5c158", isCaptain ? 54 : 38);
                g.audio?.beep?.(isCaptain ? 185 : 220, 0.06, "sawtooth", 0.026);
            }
        } else {
            e.fireTimer -= edt;
            if (e.fireTimer <= 0) {
                e.heavyWindup = isCaptain ? 0.44 : 0.34;
                e.windupTelegraphed = true;
                g.r2d?.spawnRing?.(e.x, e.y, isCaptain ? "#ffe09e" : "#ff8a5c", isCaptain ? 68 : 48);
                g.audio?.beep?.(isCaptain ? 240 : 280, 0.08, "triangle", 0.025);
            }
        }
        return true;
    }

    if (e.kind === "theater_jester") {
        // Spring-loaded jester: hops in high parabolic arcs & lands with a confetti ring!
        if ((e.hopT || 0) > 0) {
            e.hopT = Math.max(0, e.hopT - edt);
            const p = 1 - e.hopT / 0.58;
            e.jumpOffset = Math.sin(p * Math.PI) * 58;
            e.x += (e.hopVx || 0) * edt;
            e.y += (e.hopVy || 0) * edt;
            if (e.hopT === 0) {
                e.jumpOffset = 0;
                e.squashX = 1.34; e.squashY = 0.68;
                g.r2d?.spawnRing?.(e.x, e.y, "#f5a9c4", 66);
                g.audio?.beep?.(290, 0.07, "triangle", 0.032);
                for (let k = 0; k < 6; k++) {
                    const a = (Math.PI * 2 * k) / 6;
                    shoot(e.x, e.y, Math.cos(a) * 235, Math.sin(a) * 235, k % 2 === 0, k % 2 === 0 ? 2 : 1);
                }
            }
        } else {
            e.actionTimer -= edt;
            if (e.actionTimer <= 0) {
                e.actionTimer = 1.75 + Math.random() * 0.5;
                e.hopT = 0.58;
                const d = Math.hypot(g.ship.x - e.x, g.ship.y - e.y) || 1;
                e.hopVx = ((g.ship.x - e.x) / d) * Math.min(240, d * 1.15);
                e.hopVy = ((g.ship.y - e.y) / d) * Math.min(240, d * 1.15);
            }
        }
        return true;
    }

    if (e.kind === "theater_cello") {
        // Living ornate cello: tilts bow back, then sweeps a wide golden harmonic wave!
        e.x += (-ny * 42 * e.orbitDir + nx * 18) * edt;
        e.y += (nx * 42 * e.orbitDir + ny * 18) * edt;
        e.fireTimer -= edt;
        e.bowDraw = e.fireTimer < 0.55 ? (1 - e.fireTimer / 0.55) : 0;
        if (e.fireTimer <= 0) {
            e.fireTimer = 2.25;
            const base = Math.atan2(ny, nx);
            for (let k = -3; k <= 3; k++) {
                const a = base + k * 0.14;
                const spd = 250 - Math.abs(k) * 14;
                shoot(e.x, e.y, Math.cos(a) * spd, Math.sin(a) * spd, k === 0, k === 0 ? 2 : 1);
            }
            g.r2d?.spawnRing?.(e.x, e.y, "#e5c158", 54);
            g.audio?.beep?.(196, 0.14, "triangle", 0.032);
        }
        return true;
    }

    if (e.kind === "theater_actor") {
        if (e.dashTimer > 0) {
            e.dashTimer -= edt;
            e.x += e.chargeDx * 375 * edt;
            e.y += e.chargeDy * 375 * edt;
        } else {
            e.x += (nx * 86 + ny * 54 * e.orbitDir) * edt;
            e.y += (ny * 86 - nx * 54 * e.orbitDir) * edt;
            e.fireTimer -= edt;
            if (e.fireTimer <= 0) {
                e.fireTimer = 1.78;
                for (let k = 0; k < 4; k++) {
                    const a = (Math.PI / 2) * k + Math.PI / 4;
                    shoot(e.x, e.y, Math.cos(a) * 255, Math.sin(a) * 255, true, 2);
                }
                e.dashTimer = 0.25;
                e.chargeDx = -ny * e.orbitDir;
                e.chargeDy = nx * e.orbitDir;
            }
        }
        return true;
    }

    // === ACT III: EL ÚLTIMO ACTO ===
    if (e.kind === "theater_swan") {
        // Ballet paper swan: graceful sweeping arcs firing paired ivory petal bolts!
        e.swanPhase = (e.swanPhase || Math.random() * 6.28) + edt * 1.9;
        const orbX = Math.cos(e.swanPhase) * 145 * e.orbitDir;
        const orbY = Math.sin(e.swanPhase) * 90 - 40;
        e.x += (orbX - e.x + g.ship.x * 0.25) * Math.min(1, edt * 1.8);
        e.y += (orbY - e.y) * Math.min(1, edt * 1.8);
        e.jumpOffset = 8 + Math.sin(nowSec * 4.5 + e.swanPhase) * 4;
        e.fireTimer -= edt;
        if (e.fireTimer <= 0) {
            e.fireTimer = 1.45;
            const base = Math.atan2(ny, nx);
            for (const off of [-0.28, 0, 0.28]) {
                styledShoot(g, shoot, e.x, e.y, Math.cos(base + off) * 270, Math.sin(base + off) * 270, off === 0, off === 0 ? 2 : 1, "petal");
            }
            g.r2d?.spawnRing?.(e.x, e.y, "#e8d5d2", 38);
        }
        return true;
    }

    if (e.kind === "theater_chandelier") {
        // Fallen gilded candelabra: hovers slowly, telegraphs with golden ring, then drops wax rings + 8-way radial burst!
        e.x += (nx * 36 - ny * 46 * e.orbitDir) * edt;
        e.y += (ny * 36 + nx * 46 * e.orbitDir) * edt;
        e.jumpOffset = 14 + Math.sin(nowSec * 3.2) * 5;
        if (e.heavyWindup > 0) {
            if (!e.windupTelegraphed) {
                e.windupTelegraphed = true;
                g.r2d?.spawnRing?.(e.x, e.y, "#ffe08a", 72);
                g.audio?.beep?.(340, 0.07, "triangle", 0.024);
            }
            e.heavyWindup -= edt;
            if (e.heavyWindup <= 0) {
                e.windupTelegraphed = false;
                e.fireTimer = 2.3;
                for (let k = 0; k < 8; k++) {
                    const a = (Math.PI * 2 * k) / 8 + nowSec * 0.35;
                    shoot(e.x, e.y, Math.cos(a) * 225, Math.sin(a) * 225, k % 2 === 0, k % 2 === 0 ? 2 : 1);
                }
                if (g.theater) {
                    g.theater.hazardSpots.push({
                        x: Math.max(-THEATER_W + 90, Math.min(THEATER_W - 90, g.ship.x)),
                        y: Math.max(-THEATER_H + 85, Math.min(THEATER_H - 75, g.ship.y)),
                        r: 52, age: 0, dur: 1.25, triggered: false
                    });
                }
                g.r2d?.spawnRing?.(e.x, e.y, "#ffe08a", 62);
                g.audio?.beep?.(260, 0.08, "triangle", 0.03);
            }
        } else {
            e.fireTimer -= edt;
            if (e.fireTimer <= 0) {
                e.heavyWindup = 0.45;
                e.windupTelegraphed = true;
                g.r2d?.spawnRing?.(e.x, e.y, "#ffe08a", 72);
                g.audio?.beep?.(340, 0.07, "triangle", 0.024);
            }
        }
        return true;
    }

    return false;
}

function distToSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1;
    const lenSq = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function updatePrincessLeftArm(g, arm, edt, nx, ny, shoot, nowSec) {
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

function updatePrincessRightArm(g, arm, edt, nx, ny, shoot, nowSec) {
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

export function getCamerinoDialogues(num, save) {
    return {
        saphy: getCamerinoSaphyDialogue(num, save),
        m3r: getCamerinoM3RLines(num),
        clue: getCamerinoClueDialogue(num, save),
        extras: getCamerinoExtrasDialogue(),
        princessIntro: getPrincessIntroLines()
    };
}
