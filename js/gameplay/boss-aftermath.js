// Post-Boss Emotive Aftermath Arenas & Seamless Transition Orchestrator
// Lets players walk freely through each defeated boss arena, talk with Saphyniel,
// and choose WHEN to walk through the opened portal into the next zone!
// Includes temporary meme ending for Aphyn (:v xddxdd) until her real fight is added.
// 100% DOM-free & headless-testable in Node.js!

import { VoxelMap, CELL_WALL } from "../engine/voxel-map.js";
import { persistSave } from "../core/save.js";
import { BOSS_ARENA_W, BOSS_ARENA_H, tileToWorld } from "./chess-boss/constants.js";
import { THEATER_W, THEATER_H, CAMERINO_W, CAMERINO_H } from "./theater/config.js";
import { DEUX_W, DEUX_H, DEUX_NORTH_WALL_Y, DEUX_WALL_PAD } from "./deux-boss/constants.js";
import { startTheaterZone } from "./theater/flow.js";
import { startRealityZone } from "./reality/flow.js";
import { markEnemyDefeated } from "./bestiary-room.js";
import { unlockNewAchievements } from "../data/achievements.js";
import { pushPickupPulse } from "../ui/hud-and-scanner.js";
import { runCurtainTransition, hideNarrator } from "../ui/theater-ui.js";
import { runLedShutterTransition } from "../ui/reality-ui.js";
import {
    getChessAftermathIntroLines, getChessAftermathSaphyDialogue,
    getTheaterAftermathIntroLines, getTheaterAftermathSaphyDialogue,
    getDeuxAftermathIntroLines, getDeuxAftermathSaphyDialogue,
    getDeuxRelicLines, getAphylMemeEndingDialogue
} from "../dialogue/story/boss-aftermaths.js";
import {
    getAntennaIntroDialogue, getAntennaObeyDialogue,
    getSaphyBetrayalDialogue, getEndingADialogue, getEndingBDialogue
} from "../dialogue/story/aphyn-finale.js";
import { getNormalEndingResetDialogue } from "../dialogue/story/chapters.js";
import { HP_PER_HEART } from "../data/enemies-config.js";
import { addEnemy } from "./combat/spawning.js";

function clearCombatEntities(g) {
    if (Array.isArray(g.enemies)) g.enemies.length = 0;
    if (Array.isArray(g.bullets)) g.bullets.length = 0;
    if (Array.isArray(g.pendingSpawns)) g.pendingSpawns.length = 0;
    g.realityHazards = [];
    g.activeFlares = [];
    g.delayedSlashes = [];
    g.chronoTimer = 0;
    g.deathSeq = null;
    g.bossCam = null;
    g.events?.emit?.("boss:letterbox", { active: false });
    g.events?.emit?.("boss:presentationReset");
    hideNarrator();
}

function buildChessWalls(map) {
    for (const pc of [-5, 4]) {
        for (const pr of [-2, 1]) {
            const wPos = tileToWorld(pc, pr);
            const c0 = Math.floor((wPos.x - 32 + map.arenaW) / 16);
            const r0 = Math.floor((wPos.y - 32 + map.arenaH) / 16);
            for (let dr = 0; dr < 4; dr++) {
                for (let dc = 0; dc < 4; dc++) {
                    map.setCellRaw(c0 + dc, r0 + dr, CELL_WALL, 2);
                }
            }
        }
    }
}

export function triggerChessBossAftermath(g) {
    if (g?.save) {
        markEnemyDefeated(g.save, "chess_boss");
        persistSave(g.save);
    }
    if (unlockNewAchievements(g.save, g.run, g.events).length > 0) persistSave(g.save);
    g.slowMoTimer = 0.85;
    g.r2d?.addFlash?.(0.42, "255, 240, 212");
    g.audio?.setMusicStems?.({ a: 0.42, b: 0.0001, c: 0.0001, tempoMult: 0.82, rampSec: 0.9 });
    setTimeout(() => {
        if (g.mode !== "COMBAT" && g.mode !== "AFTERMATH") return;
        enterChessAftermath(g, { playIntro: true });
    }, 1150);
}

export function enterChessAftermath(g, { playIntro = true } = {}) {
    clearCombatEntities(g);
    g.mode = "COMBAT";
    g.arenaMode = "chess";
    g.dungeon = null;
    g.pasilloState = null;
    g.theater = null;
    g.reality = null;
    g.deux = null;
    g.bestiary = null;
    g.scrollCamera = false;
    g.arenaW = BOSS_ARENA_W;
    g.arenaH = BOSS_ARENA_H;

    g.voxelMap = new VoxelMap(BOSS_ARENA_W, BOSS_ARENA_H, 16);
    g.voxelMap.generateOpenRoom(false, "chess");
    buildChessWalls(g.voxelMap);
    g.voxelMap.lamps = [];
    g.voxelMap.rebuildCanvas();
    g.clearRoomObjects?.();

    if (g.save) {
        markEnemyDefeated(g.save, "chess_boss");
        persistSave(g.save);
    }

    g.roomState = {
        floor: 1, room: 5, isBossRoom: true, isMinigame: false,
        activeRoomType: "boss", wave: 1, maxWaves: 1, waveTimer: 999, cleared: true
    };
    g.aftermath = { kind: "chess", t: 0, saphyTalked: false };

    g.ship.dead = false;
    g.ship.x = 0; g.ship.y = 148;
    g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;
    g.ship.angle = 0; g.ship.iFrames = 0.6;
    g.cam.x = 0; g.cam.y = 0;
    g.doorGraceTimer = 0.9;

    g.stations = [
        {
            id: "aftermath_door_z2",
            propKind: "theater_portal",
            locked: false,
            icon: "crown",
            x: 0, y: -236,
            color: "#e5c158",
            shortLabel: "ZONA 2 · EL GRAN TEATRO",
            label: "CRUZAR HACIA EL ACTO I"
        },
        {
            id: "aftermath_saphy",
            propKind: "saphy",
            tvOff: false, tvAudioOnly: false,
            icon: "saphy",
            x: -148, y: -42,
            color: "#f5a9c4",
            shortLabel: "SAPHYNIEL",
            label: "HABLAR CON SAPHYNIEL"
        },
        {
            id: "aftermath_refugio",
            propKind: "stairs",
            icon: "portal",
            x: 248, y: 120,
            color: "#dcd6c2",
            shortLabel: "VOLVER AL REFUGIO",
            label: "REGRESAR CON TUS RECOMPENSAS"
        }
    ];

    g.audio?.playBgm?.("pasillo");
    g.audio?.setMusicStems?.({ a: 0.78, b: 0.14, c: 0.0001, tempoMult: 0.90, rampSec: 0.9 });
    g.r2d?.spawnRing?.(0, -236, "#e5c158", 130);
    g.syncMobileButtons?.();
    g.syncHUD?.(true);
    g.syncCrtVisibility?.();

    if (playIntro && g.ui?.showVN) {
        g.ui.showVN(getChessAftermathIntroLines(), "ZONA 1 // EL TABLERO EN CALMA", null, {
            inPerson: true, affinity: g.save?.affinity || 0
        });
    }
}

export function enterTheaterAftermath(g, { firstClear = false, playIntro = true } = {}) {
    // Recycled cozy Camerino as Zone 2 Epilogue — features the open Zone 3 portal!
    clearCombatEntities(g);
    g.mode = "PASILLO";
    g.arenaMode = "camerino";
    g.dungeon = null;
    g.theater = null;
    g.reality = null;
    g.deux = null;
    g.bestiary = null;
    g.scrollCamera = false;
    g.arenaW = CAMERINO_W;
    g.arenaH = CAMERINO_H;

    g.voxelMap = new VoxelMap(CAMERINO_W, CAMERINO_H, 16);
    g.voxelMap.generateOpenRoom(false, "bunker");
    g.voxelMap.lamps = [];
    g.voxelMap.rebuildCanvas();
    g.clearRoomObjects?.();

    g.pasilloState = {
        floor: 2,
        isCamerino: true,
        intermission: 4,
        isEpilogue: true,
        rewardClaimed: true,
        saphyTalked: false,
        shopStock: [],
        shopGreeted: true,
        shopBrokeCommented: true
    };
    g.roomState = {
        floor: 2, room: 4, isBossRoom: false, isMinigame: false,
        activeRoomType: "pasillo", wave: 1, maxWaves: 1, waveTimer: 999, cleared: true
    };
    g.aftermath = { kind: "theater", t: 0, saphyTalked: false };

    g.ship.dead = false;
    g.ship.x = 0; g.ship.y = 128;
    g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;
    g.ship.angle = 0; g.ship.iFrames = 0.6;
    g.cam.x = 0; g.cam.y = 0;
    g.doorGraceTimer = 0.9;

    g.stations = [
        {
            id: "aftermath_door_z3",
            propKind: "reality_portal",
            locked: false,
            icon: "portal",
            x: 0, y: -195,
            color: "#9ce6f2",
            shortLabel: "ZONA 3 · LA REALIDAD",
            label: "CRUZAR MÁS ALLÁ DEL TELÓN"
        },
        {
            id: "aftermath_saphy",
            propKind: "saphy",
            tvOff: false, tvAudioOnly: false,
            icon: "saphy",
            x: -220, y: -30,
            color: "#f5a9c4",
            shortLabel: "SAPHYNIEL",
            label: "HABLAR CON SAPHYNIEL"
        },
        {
            id: "cam_clue",
            propKind: "curiosity",
            curiosityKind: "book",
            icon: "scan",
            x: -115, y: -118,
            color: "#f5c9b0",
            shortLabel: "LIBRETO Y CORONA SECA",
            label: "«SE QUEDARON HASTA EL FINAL»"
        },
        {
            id: "aftermath_refugio",
            propKind: "stairs",
            icon: "portal",
            x: 235, y: 118,
            color: "#dcd6c2",
            shortLabel: "VOLVER AL REFUGIO",
            label: "REGRESAR CON TUS RECOMPENSAS"
        }
    ];

    g.audio?.playBgm?.("pasillo");
    g.audio?.setMusicStems?.({ a: 0.72, b: 0.10, c: 0.0001, tempoMult: 0.88, rampSec: 0.9 });
    g.r2d?.spawnRing?.(0, -195, "#9ce6f2", 125);
    g.syncMobileButtons?.();
    g.syncHUD?.(true);
    g.syncCrtVisibility?.();

    if (playIntro && g.ui?.showVN) {
        g.ui.showVN(getTheaterAftermathIntroLines(firstClear), "CAMERINO // TELÓN FINAL", null, {
            inPerson: true, affinity: g.save?.affinity || 0
        });
    }
}

export function enterDeuxAftermath(g, { playIntro = true } = {}) {
    clearCombatEntities(g);
    g.mode = "COMBAT";
    g.arenaMode = "deux";
    g.dungeon = null;
    g.pasilloState = null;
    g.theater = null;
    g.reality = null;
    g.bestiary = null;
    g.scrollCamera = false;
    g.arenaW = DEUX_W;
    g.arenaH = DEUX_H;

    g.voxelMap = new VoxelMap(DEUX_W, DEUX_H, 16);
    g.voxelMap.generateOpenRoom(false, "bunker");
    g.voxelMap.lamps = [];
    g.voxelMap.rebuildCanvas();
    g.clearRoomObjects?.();

    g.deux = {
        phase: 1,
        aftermath: true,
        roofBroken: true,
        defeating: false,
        p2Biome: null,
        slowRainTimer: 0,
        impactFrame: 0,
        breakoutFlash: 0,
        anchorPullAlpha: 0,
        deathPetals: [],
        finalPetal: null,
        driftingWeapon: null,
        clash: null,
        radioLine: null,
        backdropStage: 2,
        scrollX: 0,
        scrollY: 0,
        scrollSpeed: 0,
        tiltAngle: 0,
        targetTilt: 0,
        letterbox: 0,
        targetLetterbox: 0,
        cam: { x: 0, y: 0, zoom: 1.0 },
        camTarget: { x: 0, y: 0, zoom: 1.0 },
        covers: [
            { x: -245, y: 95, w: 72, h: 36, hp: 0, maxHp: 100, broken: true, hitFlash: 0 },
            { x: 245, y: 95, w: 72, h: 36, hp: 0, maxHp: 100, broken: true, hitFlash: 0 }
        ]
    };
    g.roomState = {
        floor: 3, room: 4, isBossRoom: true, isMinigame: false,
        activeRoomType: "boss", wave: 1, maxWaves: 1, waveTimer: 999, cleared: true
    };
    g.aftermath = { kind: "deux", t: 0, saphyTalked: false };

    g.ship.dead = false;
    g.ship.x = 0; g.ship.y = 148;
    g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;
    g.ship.angle = 0; g.ship.iFrames = 0.6;
    g.cam.x = 0; g.cam.y = 0;
    g.doorGraceTimer = 0.9;

    g.stations = [
        {
            id: "aftermath_door_aphyl",
            propKind: "aphyl_door",
            icon: "crown",
            x: 0, y: DEUX_NORTH_WALL_Y + 46,
            color: "#ffe28a",
            shortLabel: "UMBRAL FINAL · APHYN",
            label: "CRUZAR HACIA EL ENCUENTRO FINAL"
        },
        {
            id: "aftermath_saphy",
            propKind: "saphy",
            tvOff: false, tvAudioOnly: false,
            icon: "saphy",
            x: -148, y: 42,
            color: "#f5a9c4",
            shortLabel: "SAPHYNIEL",
            label: "MIRAR EL CIELO CON SAPHYNIEL"
        },
        {
            id: "aftermath_deux_relic",
            propKind: "curiosity",
            curiosityKind: "helmets",
            icon: "scan",
            x: 205, y: -56,
            color: "#9ce6f2",
            shortLabel: "CHASIS MK-02 (#0416)",
            label: "EXAMINAR LOS RESTOS DE DEUX"
        },
        {
            id: "aftermath_refugio",
            propKind: "stairs",
            icon: "portal",
            x: 295, y: 158,
            color: "#dcd6c2",
            shortLabel: "VOLVER AL REFUGIO",
            label: "REGRESAR AL REFUGIO LUNAR"
        }
    ];

    g.audio?.playBgm?.("pasillo");
    g.audio?.setMusicStems?.({ a: 0.66, b: 0.08, c: 0.0001, tempoMult: 0.84, rampSec: 1.0 });
    g.r2d?.spawnRing?.(0, DEUX_NORTH_WALL_Y + 46, "#ffe28a", 132);
    g.syncMobileButtons?.();
    g.syncHUD?.(true);
    g.syncCrtVisibility?.();

    if (playIntro && g.ui?.showVN) {
        g.ui.showVN(getDeuxAftermathIntroLines(), "PLAZA 04:17 // CIELO ABIERTO", null, {
            inPerson: true, affinity: g.save?.affinity || 0
        });
    }
}

export function triggerAphylMemeEnding(g) {
    if (g.aftermath?.endingTriggered) return;
    if (g.aftermath) {
        g.aftermath.endingTriggered = true;
        g.aftermath.doorBusy = true;
    }
    if (g.save) {
        g.save.clears = (g.save.clears || 0) + 1;
        g.save.deuxCleared = true;
        g.save.flores = (g.save.flores || 0) + 5;
        if (!g.save.stats) g.save.stats = {};
        if (!Array.isArray(g.save.stats.endingsSeen)) g.save.stats.endingsSeen = [];
        if (!g.save.stats.endingsSeen.includes("meme_aphyl")) {
            g.save.stats.endingsSeen.push("meme_aphyl");
        }
        persistSave(g.save);
    }
    if (unlockNewAchievements(g.save, g.run, g.events).length > 0) persistSave(g.save);
    pushPickupPulse("flower", "+5", "flower");
    g.audio?.playBgm?.("victory");
    g.audio?.beep?.(660, 0.14, "square", 0.025);
    setTimeout(() => g.audio?.beep?.(880, 0.18, "triangle", 0.03), 160);

    const finish = () => {
        g.aftermath = null;
        if (typeof g.runStageTransition === "function") {
            g.runStageTransition(
                { kicker: "FINAL TEMPORAL :v", code: "REFUGIO", name: "APHYN VENCIDA FUERA DE CÁMARA", variant: "is-pasillo" },
                () => g.enterRefugio(false, true)
            );
        } else {
            g.enterRefugio?.(false, true);
        }
    };

    if (g.ui?.showVN) {
        g.ui.showVN(getAphylMemeEndingDialogue(), "UMBRAL FINAL // APHYN (?)", finish, {
            inPerson: true, affinity: g.save?.affinity || 0
        });
    } else {
        finish();
    }
}

export function interactAftermathStation(g, st) {
    if (!st) return false;
    if (st.id === "aftermath_saphy") {
        const kind = g.aftermath?.kind || (g.arenaMode === "theater" ? "theater" : (g.arenaMode === "deux" ? "deux" : "chess"));
        const talked = Boolean(g.aftermath?.saphyTalked);
        if (g.aftermath) g.aftermath.saphyTalked = true;
        const lines = kind === "theater"
            ? getTheaterAftermathSaphyDialogue(g.save, talked)
            : (kind === "deux"
                ? getDeuxAftermathSaphyDialogue(g.save, talked)
                : getChessAftermathSaphyDialogue(g.save, talked));
        const header = kind === "theater"
            ? "EL GRAN TEATRO // SAPHYNIEL"
            : (kind === "deux" ? "PLAZA 04:17 // SAPHYNIEL" : "EL TABLERO // SAPHYNIEL");
        g.ui?.showVN?.(lines, header, null, { inPerson: true, affinity: g.save?.affinity || 0 });
        return true;
    }
    if (st.id === "aftermath_deux_relic") {
        if (g.save) {
            if (!g.save.stats) g.save.stats = {};
            g.save.stats.deuxRelicSeen = true;
            persistSave(g.save);
        }
        g.ui?.showVN?.(getDeuxRelicLines(), "PLAZA 04:17 // RESTOS DE MK-02");
        return true;
    }
    if (st.id === "aftermath_door_z2") {
        if (g.isTransitioningRoom || g.aftermath?.doorBusy) return false;
        if (g.aftermath) g.aftermath.doorBusy = true;
        startTheaterZone(g, { directEntry: false, actNum: 1 });
        return true;
    }
    if (st.id === "aftermath_door_z3") {
        if (g.isTransitioningRoom || g.aftermath?.doorBusy) return false;
        if (g.aftermath) g.aftermath.doorBusy = true;
        runLedShutterTransition(
            g,
            { kicker: "ZONA 3 // LA REALIDAD", code: "3-1", name: "CAMPO DE FLORES", variant: "" },
            () => {
                g.aftermath = null;
                startRealityZone(g, { directEntry: false, partNum: 1 });
            }
        );
        return true;
    }
    if (st.id === "aftermath_door_aphyl") {
        if (g.isTransitioningRoom || g.aftermath?.doorBusy) return false;
        enterAphynFinale(g);
        return true;
    }
    if (st.id === "aftermath_refugio") {
        if (g.isTransitioningRoom || g.aftermath?.doorBusy) return false;
        if (g.aftermath) g.aftermath.doorBusy = true;
        const returnFn = () => {
            g.aftermath = null;
            g.enterRefugio(false, true);
        };
        if (g.arenaMode === "theater" || g.arenaMode === "camerino") {
            runCurtainTransition(g, { kicker: "FUNCIÓN CERRADA", code: "REFUGIO", name: "EL REFUGIO LUNAR" }, returnFn);
        } else if (typeof g.runStageTransition === "function") {
            g.runStageTransition(
                { kicker: "REGRESO", code: "REFUGIO", name: "EL REFUGIO LUNAR", variant: "is-pasillo" },
                returnFn
            );
        } else {
            returnFn();
        }
        return true;
    }
    return false;
}

export function finishFinaleEnding(g, endingKey) {
    if (g.save) {
        g.save.clears = (g.save.clears || 0) + 1;
        g.save.deuxCleared = true;
        if (!g.save.stats) g.save.stats = {};
        if (!Array.isArray(g.save.stats.endingsSeen)) g.save.stats.endingsSeen = [];
        if (!g.save.stats.endingsSeen.includes(endingKey)) g.save.stats.endingsSeen.push(endingKey);
        persistSave(g.save);
    }
    if (unlockNewAchievements(g.save, g.run, g.events).length > 0) persistSave(g.save);
    const lines = endingKey === "ending_a_rest"
        ? getEndingADialogue()
        : (endingKey === "ending_b_home" ? getEndingBDialogue() : getNormalEndingResetDialogue());
    const card = endingKey === "ending_a_rest"
        ? { kicker: "FINAL A // 04:18 AM", code: "FIN", name: "EL ÚLTIMO DESCANSO", variant: "is-pasillo" }
        : (endingKey === "ending_b_home"
            ? { kicker: "FINAL B // 04:18 AM", code: "FIN", name: "REGRESO A CASA", variant: "is-pasillo" }
            : { kicker: "FINAL NORMAL // 04:17", code: "U-02", name: "EL MISMO MAÑANA", variant: "is-pasillo" });
    const goHome = () => {
        g.aftermath = null;
        if (typeof g.runStageTransition === "function") {
            g.runStageTransition(card, () => g.enterRefugio?.(false, true));
        } else {
            g.enterRefugio?.(false, true);
        }
    };
    g.audio?.playBgm?.(endingKey === "normal_reset" ? "menu" : "victory");
    if (g.ui?.showVN) g.ui.showVN(lines, card.name, goHome, { inPerson: true, affinity: g.save?.affinity || 0 });
    else goHome();
}

export function enterAphynFinale(g) {
    if (g.aftermath?.doorBusy) return;
    if (g.aftermath) g.aftermath.doorBusy = true;

    const startEncounter = (secretTruth) => {
        g.aftermath = null;
        g.deux = null;
        g.mode = "COMBAT";
        g.arenaMode = "antenna";
        g.stations = [];
        g.bullets = [];
        g.enemies = [];
        if (g.roomState) {
            g.roomState.floor = 3;
            g.roomState.room = 5;
            g.roomState.isBossRoom = true;
            g.roomState.cleared = false;
        }
        if (g.run) {
            g.run.maxHp = Math.max(g.run.maxHp || 120, 6 * HP_PER_HEART);
            g.run.hp = g.run.maxHp;
            if (secretTruth) {
                g.run.damageMult = (g.run.damageMult || 1) * 1.25;
                g.ui?.toast?.("LUZ DE APHYN ACTIVA · PROTECCIÓN +25% DAÑO");
            }
        }
        const hp = Math.round((secretTruth ? 248 : 188) * HP_PER_HEART);
        const title = secretTruth ? "SAPHYNIEL // MURO DE PANTALLAS" : "APHYN // INSTANCIA 01";
        addEnemy(g, "aphyl", 0, -Math.max(120, (g.arenaH || 380) - 130), hp, title);
        const boss = g.enemies[g.enemies.length - 1];
        if (boss) { boss.secretTruth = secretTruth; boss.secretPhase = 0; }
        g.r2d?.addFlash?.(0.35, secretTruth ? "184, 13, 45" : "244, 242, 234");
        g.audio?.playSfx?.(secretTruth ? "alarm" : "seal");
        g.audio?.playSpecialTrack?.(secretTruth ? "assets/audio/bgm/boss-music-fase2.mp3" : "assets/audio/bgm/boss-music-fase1.mp3", 0.54);
        g.syncHUD?.(true);
    };

    const onObey = () => {
        if (g.ui?.showVN) {
            g.ui.showVN(getAntennaObeyDialogue(), "LA ANTENA // INSTANCIA 01", () => startEncounter(false), { inPerson: true });
        } else {
            startEncounter(false);
        }
    };
    const onRefuse = () => {
        g.r2d?.addFlash?.(0.42, "184, 13, 45");
        g.audio?.playSfx?.("alarm");
        if (g.ui?.showVN) {
            g.ui.showVN(getSaphyBetrayalDialogue(), "SELLOS ACTIVADOS // 04:17", () => startEncounter(true), { inPerson: true });
        } else {
            startEncounter(true);
        }
    };

    if (g.ui?.showVN) {
        g.ui.showVN(getAntennaIntroDialogue(g.save, { onObey, onRefuse }), "LA ANTENA DEL NÚCLEO", null, {
            inPerson: true, affinity: g.save?.affinity || 0
        });
    } else {
        onObey();
    }
}

export function clampDeuxAftermathShip(ship) {
    if (!ship) return;
    ship.x = Math.max(-DEUX_W + DEUX_WALL_PAD, Math.min(DEUX_W - DEUX_WALL_PAD, ship.x));
    ship.y = Math.max(DEUX_NORTH_WALL_Y + 26, Math.min(DEUX_H - DEUX_WALL_PAD, ship.y));
}
