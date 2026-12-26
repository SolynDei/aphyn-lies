// Zona 2 — El Gran Teatro: Act Flow, Camerino, Transitions & Loop (DOM-free)
import { VoxelMap } from "../../engine/voxel-map.js";
import { persistSave } from "../../core/save.js";
import { ENEMY_REGISTRY, HP_PER_HEART, getTheaterEnemyBaseHp } from "../../data/enemies-config.js";
import { buildPasilloShopStock, createBaseRunStats } from "../../data/catalog.js";
import { unlockNewAchievements } from "../../data/achievements.js";
import { pushPickupPulse } from "../../ui/hud-and-scanner.js";
import {
    THEATER_ACT_CARDS, pickNarratorLine,
    getCamerinoSaphyDialogue, getCamerinoM3RLines, getCamerinoClueDialogue,
    getCamerinoExtrasDialogue, getPrincessIntroLines
} from "../../dialogue/story/theater.js";
import { runCurtainTransition, sayNarrator, hideNarrator } from "../../ui/theater-ui.js";
import { startMinigameRoom } from "../minigame.js";
import {
    THEATER_W, THEATER_H, CAMERINO_W, CAMERINO_H, THEATER_ACTS,
    buildTheaterObstacles, createTheaterState, spawnTheaterEnemy,
    playRealApplause, playBrokenApplauseBurst, triggerTheaterChoreo
} from "./config.js";
import { createPrincessParts } from "./princess.js";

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
        g.run.boons = ["Viaje rápido · Acto I"];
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
    g.aftermath = null;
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

export function enterTheaterPrincessArena(g) {
    ensureTheaterRun(g, false);
    hideNarrator();

    g.mode = "COMBAT";
    g.arenaMode = "theater";
    g.dungeon = null;
    g.deux = null;
    g.aftermath = null;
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
    g.ship.iFrames = 0.9;
    g.cam.x = 0; g.cam.y = 0;
    g.deathSeq = null;

    g.theater = createTheaterState(3, false);
    g.theater.waveIndex = Math.max(0, g.theater.waveTotal - 1);
    g.theater.reinforcementsSpawned = true;
    g.theater.reinforcementsQueue = [];
    g.theater.waitingNextWave = false;
    g.theater.bossIntroPending = false;
    g.theater.spotlight.x = g.ship.x;
    g.theater.spotlight.y = g.ship.y;

    g.roomState = {
        floor: 2,
        room: 3,
        isBossRoom: true,
        isMinigame: false,
        activeRoomType: "boss",
        wave: g.theater.waveTotal,
        maxWaves: Math.max(1, g.theater.waveTotal),
        waveTimer: 999,
        cleared: false
    };

    g.audio?.playBgm?.("boss");
    g.audio?.setMusicStems?.({ a: 0.78, b: 0.88, c: 0.25, tempoMult: 0.98, rampSec: 0.5 });
    spawnTheaterPrincess(g);
    g.syncMobileButtons?.();
    g.syncHUD?.(true);
    g.syncCrtVisibility?.();
}

export function goToTheaterPrincessWithCurtain(g) {
    runCurtainTransition(g, {
        kicker: "ACTO III // EL ESTRENO VACÍO",
        code: "JEFA",
        name: "LA PRINCESA MALVADA"
    }, () => {
        enterTheaterPrincessArena(g);
    });
}

export function enterCamerino(g, intermissionNum = 1) {
    const num = Math.max(1, Math.min(3, Number(intermissionNum) || 1));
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
    const isPreBoss = num === 3;
    g.stations = [
        {
            id: "cam_stage_door",
            propKind: "stage_door",
            nextTarget: isPreBoss ? "princess" : "act",
            icon: isPreBoss ? "crown" : "portal",
            x: 0, y: -195,
            color: isPreBoss ? "#e5c158" : "#d94e5a",
            shortLabel: isPreBoss ? "SALIR AL ESCENARIO" : `SALIR AL ACTO ${nextAct === 2 ? "II" : "III"}`,
            label: isPreBoss ? "LA PRINCESA TE ESPERA" : (nextAct === 2 ? "LA CORTE DE LOS ENGAÑOS" : "EL ÚLTIMO ACTO")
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
            shortLabel: num === 1 ? "INVITACIONES (2420)" : (num === 3 ? "GUION DEL CIERRE" : (g.save?.theaterCleared ? "LIBRETO Y CORONA SECA" : "LIBRETO DE LA OBRA")),
            label: num === 1 ? "SELLOS BORROSOS Y TÉ FRÍO" : (num === 3 ? "ÚLTIMA ESCENA: LA VILLANA" : (g.save?.theaterCleared ? "«SE QUEDARON HASTA EL FINAL»" : "LA ÚLTIMA PÁGINA EN BLANCO"))
        }
    ];
    if (num >= 2) {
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
    const key = intermissionNum >= 3 ? "camerino3" : (intermissionNum === 2 ? "camerino2" : "camerino1");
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
            g.roomState.cleared = true;
            th.hazardSpots = [];
            const bonusFlores = Math.round(3 * (g.run?.pactRewardMult || 1));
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
            sayNarrator(g, pickNarratorLine("act3_clear"), 3200);
            setTimeout(() => {
                if (g.mode === "COMBAT" && g.arenaMode === "theater") {
                    goToCamerinoWithCurtain(g, 3);
                }
            }, 2200);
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


export function updateTheaterTick(g, dt, rawDt, nowSec) {
    const th = g.theater;
    if (!th || g.arenaMode !== "theater") return;

    // Gentle follow-spotlight tracking the player (protagonist glow!)
    const follow = 1 - Math.exp(-6.5 * dt);
    th.spotlight.x += (g.ship.x - th.spotlight.x) * follow;
    th.spotlight.y += (g.ship.y - th.spotlight.y) * follow;
    th.inSpotlight = Math.hypot(g.ship.x - th.spotlight.x, g.ship.y - th.spotlight.y) <= th.spotlight.r;

    if (th.aftermath) {
        const mx = THEATER_W - 28;
        const my = THEATER_H - 32;
        if (g.ship.x < -mx) g.ship.x = -mx;
        if (g.ship.x > mx) g.ship.x = mx;
        if (g.ship.y < -my + 46) g.ship.y = -my + 46;
        if (g.ship.y > my) g.ship.y = my;
        return;
    }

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


export function getCamerinoDialogues(num, save) {
    return {
        saphy: getCamerinoSaphyDialogue(num, save),
        m3r: getCamerinoM3RLines(num),
        clue: getCamerinoClueDialogue(num, save),
        extras: getCamerinoExtrasDialogue(),
        princessIntro: getPrincessIntroLines()
    };
}

