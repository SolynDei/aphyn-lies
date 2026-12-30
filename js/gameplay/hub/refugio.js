// Refugio Lunar State, Station Layout, Power Wakeup Cinematic & Zone Context

import { VoxelMap } from "../../engine/voxel-map.js";
import { persistSave } from "../../core/save.js";
import { WEAPONS_REGISTRY, SKILLS_REGISTRY, canUnlockWeaponInZone } from "../../data/catalog.js";
import { isPactsUnlocked, computePactProfile } from "../../data/pacts.js";
import { unlockNewAchievements } from "../../data/achievements.js";
import { getSaphyPowerWakeupDialogue, REFUGIO_VOICES, ATTEMPT1_ECHO_TEXT } from "../../dialogue/story/restoration.js";
import {
    resolveRefugioDialogue, getRefugioNotification, getFirstInvernaderoDialogue, getFirstArmoryDialogue
} from "../../dialogue/refugio.js";
import { REFUGIO_CURIOSITIES } from "../../dialogue/messages/curiosities.js";
import { getRefugioAfterDeuxDialogue } from "../../dialogue/story/reality.js";
import {
    getBestiaryProgress, getZoneBestiaryProgress, ARMORY_TROPHY_META,
    ARMORY_BESTIARY_DOOR, ARMORY_BESTIARY_RETURN, BESTIARY_FLOWER_COST,
    buildRefugioMuseumProps, ensureRefugioMuseumActive, deactivateRefugioMuseum
} from "../bestiary-room.js";
import { resetSaphyrosRunFlags } from "../saphyros-director.js";
import { isM3RUnlockedInRefugio, isM3REligibleForRefugio, M3R_BAR_FLOWER_COST } from "../m3r-shop.js";
import { getTreeStageInfo } from "../../data/flowers.js";
import { GREENHOUSE_PLANTER_COORDS, GREENHOUSE_TREE_POS } from "../../data/greenhouse-sprites.js";
import { MEMORY_CG_SCENES, CHESS_PUZZLES } from "../../data/saphy-console.js";
import { M3R_COLLECTIBLES } from "../../data/m3r-shop.js";

export const REFUGIO_W = 1400;
export const REFUGIO_H = 1300;
export const GREENHOUSE_FLOWER_COST = 4;
export const ARMORY_FLOWER_COST = 6;

export function isTheaterPortalUnlocked(save) {
    return Boolean(save && (save.enemiesDefeated?.chess_boss || (save.clears || 0) >= 1 || save.theaterCleared || save.deuxCleared));
}

export function isRealityPortalUnlocked(save) {
    return Boolean(save && (save.theaterCleared || save.enemiesDefeated?.theater_princess || save.deuxCleared));
}

export function enterRefugio(g, triggerDialogue = false, withReconstruct = false, opts = null) {
    g.mode = "REFUGIO";
    g.arenaMode = "refugio";
    g.clearActiveRun();
    g.run = null;
    g.dungeon = null;
    g.ship.dead = false;
    g.deathSeq = null;
    g.theater = null;
    g.reality = null;
    g.deux = null;
    g.bestiary = null;
    g.inRefugioMuseum = false;
    resetSaphyrosRunFlags(g);
    g.aftermath = null;
    g.realityHazards = [];
    g.arenaW = REFUGIO_W; g.arenaH = REFUGIO_H;
    g.scrollCamera = true;
    const fromBestiary = opts?.spawnAt === "armory_bestiary";
    g.refugioZone = fromBestiary ? "armory" : "central";

    g.voxelMap = new VoxelMap(REFUGIO_W, REFUGIO_H, 10);
    g.voxelMap.generateRefugioRoom(
        Boolean(g.save.unlockedGreenhouse),
        Boolean(g.save.unlockedWing),
        Boolean(g.save.unlockedLounge),
        Boolean(g.save.metIntro),
        Boolean(g.save.unlockedBestiary)
    );
    g.clearRoomObjects();
    g.audio.playBgm("refugio");
    g.pasilloState = null;

    g.ship.x = fromBestiary ? ARMORY_BESTIARY_RETURN.x : 0;
    g.ship.y = fromBestiary ? ARMORY_BESTIARY_RETURN.y : 95;
    g.ship.angle = 0;
    g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;
    g.ship.shieldTimer = 0;
    g.ship.offCd = 0; g.ship.defCd = 0;
    g.cam.x = g.ship.x; g.cam.y = g.ship.y;
    g.doorGraceTimer = 0.65;

    if (withReconstruct) {
        g.reconstructSeq = { t: 0, x: g.ship.x, y: g.ship.y, snapped: false };
        g.audio.playSfx("teleport_recall");
        g.r2d.spawnRing(g.ship.x, g.ship.y, "#9ce6f2", 92);
    } else {
        g.reconstructSeq = null;
    }

    const shouldWakeSaphyNow = triggerDialogue && !g.save.metIntro && (
        (g.save.attempts || 0) >= 2
        || (g.save.clears || 0) >= 1
        || Boolean(g.save.enemiesDefeated?.chess_boss)
    );
    const shouldSparkAttempt1 = triggerDialogue && !g.save.metIntro && !shouldWakeSaphyNow
        && (g.save.attempts || 0) === 1 && !g.save.attempt1EchoSeen;
    if (shouldWakeSaphyNow) {
        g.audio?.preloadVoiceClips?.([
            REFUGIO_VOICES.monitoringWakeup,
            "assets/audio/voice/story/rest_wakeup_intro_a.mp3",
            "assets/audio/voice/story/rest_wakeup_intro_b.mp3"
        ]);
    } else if (shouldSparkAttempt1) {
        g.audio?.preloadVoiceClips?.([REFUGIO_VOICES.attempt1Echo]);
    }
    if (!g.save.refugioRoomsSeen) g.save.refugioRoomsSeen = { central: true, monitoring: false, lounge: false, greenhouse: false, armory: false, museum: false };
    g.save.refugioRoomsSeen.central = true;
    if (fromBestiary) g.save.refugioRoomsSeen.armory = true;
    g.camPanTarget = null;
    g.camPanHighlightMonitoring = false;
    g.powerFlickerAlpha = 0;
    g._attempt1EchoPlayedThisVisit = false;

    rebuildRefugioStations(g, Boolean(g.save.metIntro));

    g.events?.emit?.("boss:presentationReset");
    g.syncMobileButtons();
    g.syncHUD(true);
    g.syncCrtVisibility();

    if (unlockNewAchievements(g.save, g.run, g.events).length > 0) persistSave(g.save);

    const startDialogue = () => {
        if (g.save.justDefeatedDeux) {
            g.save.justDefeatedDeux = false;
            persistSave(g.save);
            g.audio.playSfx("tvglitch");
            g.r2d.addChroma(5);
            [0, 140, 260, 420].forEach((ms, idx) => {
                setTimeout(() => { g.powerFlickerAlpha = idx % 2 === 0 ? 0.55 : 0.14; }, ms);
            });
            setTimeout(() => { g.powerFlickerAlpha = 0; }, 560);
            g.ui.showVN(
                getRefugioAfterDeuxDialogue(),
                "REFUGIO // ENLACE ESTABLE",
                () => refreshRefugioNotif(g),
                { affinity: g.save.affinity || 0 }
            );
            return;
        }
        if (shouldWakeSaphyNow) {
            startSaphyPowerWakeupCinematic(g);
        } else if (shouldSparkAttempt1) {
            startAttempt1DoorEcho(g);
        } else if (triggerDialogue && g.save.metIntro && isPactsUnlocked(g.save) && !g.save.seenDialogues?.pact_altar_intro) {
            if (!g.save.seenDialogues) g.save.seenDialogues = {};
            g.save.seenDialogues.pact_altar_intro = true;
            persistSave(g.save);
            g.camPanTarget = { x: -265, y: 165 };
            g.audio?.playSfx?.("seal");
            g.r2d?.addFlash?.(0.24, "229, 193, 88");
            g.r2d?.spawnRing?.(-265, 165, "#e5c158", 120);
            g.r2d?.spawnParticles?.(-265, 165, "#ffe596", 22, 185);
            [0, 140, 280].forEach((ms, idx) => {
                setTimeout(() => { g.powerFlickerAlpha = idx % 2 === 0 ? 0.34 : 0.1; }, ms);
            });
            setTimeout(() => { g.powerFlickerAlpha = 0; }, 420);
            g.ui.showVN([
                {
                    speaker: "SAPHYNIEL",
                    portrait: "surprised",
                    meta: "MONOLITO // ACTIVADO",
                    voiceSrc: "assets/audio/voice/story/pact_altar_unlock_1.mp3",
                    voiceDurationSec: 6.57,
                    voiceVol: 1.12,
                    voiceLock: true,
                    radioStatic: false,
                    text: "…Un momento. Al caer el telón de La Princesa, el monolito del Salón Central acaba de despertar."
                },
                {
                    speaker: "SAPHYNIEL",
                    portrait: "serious",
                    meta: "PACTOS DE DESCENSO",
                    voiceSrc: "assets/audio/voice/story/pact_altar_unlock_2.mp3",
                    voiceDurationSec: 10.82,
                    voiceVol: 1.12,
                    voiceLock: true,
                    radioStatic: false,
                    text: "Son los Pactos de Descenso. Si activas sus sellos ahí, el Búnker se volverá más hostil… pero también soltará más Oro y Flores. Úsalo solo si estás listo.",
                    onShow: () => { g.camPanTarget = null; }
                }
            ], "REFUGIO // MONOLITO", () => {
                g.camPanTarget = null;
                refreshRefugioNotif(g);
            }, { affinity: g.save.affinity || 0 });
        } else if (triggerDialogue && g.save.metIntro && g.save.refugioQuest?.locatorGiven) {
            const autoEv = resolveRefugioDialogue(g.save, false, (pts) => g.notifyInstability(pts));
            if (autoEv?.lines?.length) {
                g.ui.showVN(autoEv.lines, autoEv.meta || "REFUGIO // TRANSMISIÓN", () => refreshRefugioNotif(g), { affinity: g.save.affinity || 0 });
            }
        }
    };

    if (withReconstruct) setTimeout(startDialogue, 1120);
    else startDialogue();
}

export function startAttempt1DoorEcho(g) {
    if (g._attempt1EchoPlayedThisVisit) return;
    g._attempt1EchoPlayedThisVisit = true;
    const markSeen = () => {
        if (g.save && !g.save.attempt1EchoSeen) {
            g.save.attempt1EchoSeen = true;
            persistSave(g.save);
        }
    };
    g.audio?.prologueFx?.playCrtSpark?.();
    g.r2d?.spawnParticles?.(-394, 0, "#9ce6f2", 14, 130);
    g.r2d?.spawnRing?.(-394, 0, "#9ce6f2", 68);
    [0, 140, 280, 460].forEach((ms, i) => {
        setTimeout(() => { g.powerFlickerAlpha = i % 2 === 0 ? 0.34 : 0.08; }, ms);
    });
    setTimeout(() => { g.powerFlickerAlpha = 0; }, 600);
    setTimeout(() => {
        if (g.mode !== "REFUGIO") { g._attempt1EchoPlayedThisVisit = false; return; }
        g.ui?.toast?.(ATTEMPT1_ECHO_TEXT, 4200);
        if (typeof g.audio?.prologueFx?.playEchoVoice === "function") {
            g.audio.prologueFx.playEchoVoice(REFUGIO_VOICES.attempt1Echo, 0.96, {
                onStarted: markSeen
            });
        } else {
            markSeen();
        }
    }, 340);
}

export function startSaphyPowerWakeupCinematic(g) {
    g.save.metIntro = true;
    g.save.prologueDone = true;
    g.save.refugioPower = Math.max(1, g.save.refugioPower || 0);
    persistSave(g.save);

    g.audio.playSfx("tvglitch");
    g.r2d.addChroma(7);
    const flickerSteps = [
        [0, 0.85], [130, 0.25], [240, 0.72], [380, 0.18], [520, 0.45], [660, 0]
    ];
    flickerSteps.forEach(([ms, alpha]) => {
        setTimeout(() => {
            g.powerFlickerAlpha = alpha;
            if (ms === 240) g.audio.playSfx("seal");
            if (ms === 660) {
                g.voxelMap?.generateRefugioRoom?.(
                    Boolean(g.save.unlockedGreenhouse),
                    Boolean(g.save.unlockedWing),
                    Boolean(g.save.unlockedLounge),
                    true,
                    Boolean(g.save.unlockedBestiary)
                );
                g.audio.playSfx("door_open");
                g.r2d.spawnRing(-394, 0, "#6ee7ff", 104);
                g.r2d.spawnParticles(-394, 0, "#9ce6f2", 20, 180);
                g.r2d.addFlash(0.22, "210, 240, 255");
                rebuildRefugioStations(g, true);
            }
        }, ms);
    });

    setTimeout(() => {
        const panToMonitoring = () => {
            g.camPanHighlightMonitoring = true;
            g.camPanTarget = { x: -650, y: -120 };
        };
        const panBack = () => {
            g.camPanTarget = null;
            setTimeout(() => { g.camPanHighlightMonitoring = false; }, 450);
        };
        g.ui.showVN(
            getSaphyPowerWakeupDialogue(panToMonitoring, panBack),
            "SEÑAL ENTRANTE // SOLO AUDIO",
            () => {
                g.camPanTarget = null;
                g.camPanHighlightMonitoring = false;
                rebuildRefugioStations(g, true);
            },
            { audioOnly: true }
        );
    }, 760);
}

export function rebuildRefugioStations(g, forceSaphyAwake = null) {
    const saphyAwake = forceSaphyAwake !== null ? forceSaphyAwake : Boolean(g.save.metIntro);
    const q = g.save.refugioQuest || {};
    const hasVideo = Boolean(q.tvRepaired);
    const fullyRestored = Boolean(q.locatorGiven);
    const hasReadyInstall = Boolean(
        (q.cableFound && !q.cableInstalled) ||
        ((q.ledParts || 0) >= 3 && !q.tvRepaired) ||
        (q.micFound && !q.micInstalled)
    );
    const notif = (saphyAwake && fullyRestored) ? getRefugioNotification(g.save) : null;
    const list = [];

    // 1. SALÓN CENTRAL — Flat North Portal Gallery (3 symmetric wall-mounted arches!)
    // Left: Zona 1 (Búnker) · Center: Zona 2 (Teatro) · Right: Zona 3 (La Realidad)
    const z2Open = saphyAwake && isTheaterPortalUnlocked(g.save);
    const z3Open = saphyAwake && isRealityPortalUnlocked(g.save);
    list.push({
        id: "portal", propKind: "stairs", icon: "portal", x: -188, y: -282,
        color: "#f4f2ea", shortLabel: "ZONA 1 · EL TABLERO", label: "DESCENDER AL BÚNKER · NIVEL 1"
    });
    list.push(z2Open
        ? {
            id: "theater_portal", propKind: "theater_portal", locked: false, icon: "crown", x: 0, y: -282,
            color: "#e5c158", shortLabel: "ZONA 2 · EL GRAN TEATRO",
            label: "VIAJE RÁPIDO · INICIAR EN EL ACTO I"
        }
        : {
            id: "theater_portal", propKind: "theater_portal", locked: true, icon: "lock", x: 0, y: -282,
            color: saphyAwake ? "#9a7a42" : "#6b7280",
            shortLabel: saphyAwake ? "ZONA 2 · SELLADA" : "COMPUERTA SELLADA",
            label: saphyAwake ? "DERROTA AL JEFE DE LA ZONA 1" : "SIN ENERGÍA"
        });
    list.push(z3Open
        ? {
            id: "reality_portal", propKind: "reality_portal", locked: false, icon: "portal", x: 188, y: -282,
            color: "#9ce6f2", shortLabel: "ZONA 3 · LA REALIDAD",
            label: "VIAJE RÁPIDO · 3 SECTORES ABIERTOS"
        }
        : {
            id: "reality_portal", propKind: "reality_portal", locked: true, icon: "lock", x: 188, y: -282,
            color: saphyAwake ? "#5b7d88" : "#6b7280",
            shortLabel: saphyAwake ? "ZONA 3 · SELLADA" : "COMPUERTA SELLADA",
            label: saphyAwake ? "DERROTA AL JEFE DE LA ZONA 2" : "SIN ENERGÍA"
        });
    if (isPactsUnlocked(g.save)) {
        const pactProf = computePactProfile(g.save);
        const bonusPct = Math.round((pactProf.rewardMult - 1) * 100);
        list.push({
            id: "pact_altar", propKind: "pact_altar", icon: "crown", x: -265, y: 165,
            heat: pactProf.heat,
            color: pactProf.heat > 0 ? "#ff5c72" : "#e5c158",
            shortLabel: pactProf.heat > 0 ? `ALTAR DE PACTOS [CALOR ${pactProf.heat}]` : "ALTAR DE PACTOS",
            label: pactProf.heat > 0 ? `ACTIVO · +${bonusPct}% ORO/FLORES` : "MODIFICADORES DE DESCENSO"
        });
    }

    // 2. ÁREA DE MONITOREO (Oeste) — Saphyniel Giant Monitor + Flower Chute
    if (!saphyAwake) {
        list.push({
            id: "saphyniel", propKind: "saphy", tvOff: true, tvAudioOnly: false, icon: "saphy", x: -720, y: -245,
            color: "#5c5e6e", hasNewMessage: false, newMessageChannel: 0,
            shortLabel: "MONITOR APAGADO", label: "SIN ENERGÍA"
        });
    } else if (!fullyRestored) {
        list.push({
            id: "saphyniel", propKind: "saphy", tvOff: false, tvAudioOnly: !hasVideo, icon: "saphy", x: -720, y: -245,
            color: hasReadyInstall ? "#e5c158" : "#9ce6f2",
            hasNewMessage: true, newMessageChannel: hasReadyInstall ? 1 : 3,
            shortLabel: hasReadyInstall ? "CONSOLA · INSTALAR COMPONENTE" : (hasVideo ? "MONITOR · SAPHYNIEL (REPARANDO)" : "CONSOLA · SOLO AUDIO"),
            label: hasReadyInstall ? "CLIC PARA INSTALAR PIEZA ENCONTRADA" : "ESCUCHAR INSTRUCCIONES DE RESTAURACIÓN"
        });
    } else {
        list.push({
            id: "saphyniel", propKind: "saphy", tvOff: false, tvAudioOnly: false, icon: "saphy", x: -720, y: -245,
            color: notif ? (notif.channel === 1 ? "#e5c158" : "#9ce6f2") : "#dcd6c2",
            hasNewMessage: Boolean(notif), newMessageChannel: notif?.channel || 0,
            shortLabel: notif ? `PANTALLA · ${notif.badge}` : "PANTALLA · SAPHYNIEL",
            label: notif ? "TRANSMISIÓN PRIORITARIA PENDIENTE" : "TRANSMISIÓN · OBSEQUIOS · SOBORNO"
        });
    }

    list.push(saphyAwake
        ? {
            id: "flowers", propKind: "flower_chute", icon: "flower", x: -985, y: -70,
            color: "#9ce6f2", shortLabel: "ESCOTILLA DE FLORES",
            label: "MEJORAS PERMANENTES Y REEMBOLSO GRATIS"
        }
        : {
            id: "flowers", propKind: "flower_chute", icon: "scan", x: -985, y: -70,
            color: "#7a7e8f", shortLabel: "RENDIJA METÁLICA",
            label: "EXAMINAR COMPUERTA SIN ENERGÍA"
        });

    // 3. SEALED CORRIDOR GATES (West Monitoring door stays locked until Saphy restores auxiliary power!)
    if (!saphyAwake) {
        list.push({
            id: "gate_monitoring", propKind: "sealed_gate", icon: "lock", x: -394, y: 0,
            color: (g.save?.attempts || 0) >= 1 ? "#9ce6f2" : "#6c7080",
            shortLabel: "COMPUERTA OESTE · SELLADA",
            label: (g.save?.attempts || 0) >= 1 ? "EMITE UN ZUMBIDO ELÉCTRICO DÉBIL" : "SIN ENERGÍA · ACCESO BLOQUEADO"
        });
    }
    if (!g.save.unlockedGreenhouse) {
        list.push({
            id: "gate_greenhouse", propKind: "sealed_gate", icon: "lock", x: 382, y: -170,
            color: saphyAwake ? "#9ce6f2" : "#6c7080",
            shortLabel: saphyAwake ? "COMPUERTA · INVERNADERO" : "COMPUERTA SELLADA",
            label: saphyAwake ? `INTERACTUAR PARA ABRIR (${GREENHOUSE_FLOWER_COST} FLORES)` : "SIN ENERGÍA · ACCESO BLOQUEADO"
        });
    }
    if (!g.save.unlockedWing) {
        list.push({
            id: "gate_armory", propKind: "sealed_gate", icon: "lock", x: 382, y: 170,
            color: saphyAwake ? "#e5c158" : "#6c7080",
            shortLabel: saphyAwake ? "COMPUERTA · ARMERÍA" : "COMPUERTA SELLADA",
            label: saphyAwake ? `INTERACTUAR PARA ABRIR (${ARMORY_FLOWER_COST} FLORES)` : "SIN ENERGÍA · ACCESO BLOQUEADO"
        });
    }
    if (!g.save.unlockedLounge) {
        list.push({
            id: "gate_lounge", propKind: "sealed_gate", horizontal: true, icon: "lock", x: 0, y: 278,
            color: saphyAwake ? "#e5c158" : "#6c7080",
            shortLabel: saphyAwake ? "COMPUERTA · ZONA DE DESCANSO" : "COMPUERTA SELLADA",
            label: saphyAwake ? "CIERRE MAGNÉTICO · HABLA CON LA CONSOLA DEL OESTE" : "SIN ENERGÍA · ACCESO BLOQUEADO"
        });
    }

    // 3B. RESTORATION QUEST PICKUP: Microphone in the South Resting Lounge
    if (saphyAwake && !q.micFound && !q.micInstalled) {
        list.push({
            id: "quest_mic", propKind: "quest_mic", icon: "scan", x: 0, y: 524,
            color: "#e5c158", shortLabel: "MICRÓFONO DE ENLACE",
            label: "RECOGER Y LLEVAR A LA CONSOLA DE MONITOREO"
        });
    }

    // 3C. UNIDAD-M3R Counter (Only appears once player buys the café table with Flores!)
    if (isM3RUnlockedInRefugio(g.save)) {
        list.push({
            id: "refugio_m3r", propKind: "shop", isRefugioShop: true, icon: "shop", x: -690, y: 176,
            color: "#e5c97a", shortLabel: "VENTANILLA M3R · MONITOREO",
            label: "RECUERDOS, SEMILLAS, ATUENDOS Y CÁPSULAS (FLORES)"
        });
    } else if (isM3REligibleForRefugio(g.save)) {
        list.push({
            id: "refugio_m3r_table", propKind: "m3r_blueprint", icon: "flower", x: -690, y: 176,
            color: "#e5c97a", shortLabel: "TABLA DE CAFETERÍA · M3R",
            label: `INSTALAR BARRA (${M3R_BAR_FLOWER_COST} FLORES)`
        });
    }

    // 3D. ZONA DE DESCANSO — Pilot's Personal Sanctuary (Mini-Console, Memories Vitrine & Collectibles Shelf)
    const memUnlocked = MEMORY_CG_SCENES.filter((m) => g.save.memoriesUnlocked?.[m.id] || g.save.stats?.giftsGiven?.[m.id]).length;
    const colUnlocked = (g.save.m3rCollectibles?.length || 0);
    const colTotal = Array.isArray(M3R_COLLECTIBLES) ? M3R_COLLECTIBLES.length : 0;
    const outfitsUnlocked = Math.max(0, (g.save.m3rOutfits?.length || 1) - 1);
    const chessSolved = CHESS_PUZZLES.filter((p) => g.save.chessPuzzlesSolved?.[p.id]).length;

    list.push(!saphyAwake
        ? {
            id: "pilot_console", propKind: "pilot_console", tvOff: true, tvAudioOnly: false, icon: "saphy", x: 204, y: 368,
            color: "#5c5e6e", shortLabel: "MINI-CONSOLA APAGADA", label: "SIN ENERGÍA"
        }
        : {
            id: "pilot_console", propKind: "pilot_console", tvOff: false, tvAudioOnly: !hasVideo,
            hasNewMessage: Boolean(notif || hasReadyInstall), icon: "saphy", x: 204, y: 368,
            color: (hasReadyInstall || notif?.channel === 1) ? "#e5c158" : "#9ce6f2",
            shortLabel: "MINI-CONSOLA · ENLACE",
            label: fullyRestored ? "MISMO ENLACE QUE MONITOREO" : (hasReadyInstall ? "INSTALAR PIEZA ENCONTRADA" : "ESCUCHAR ESTADO DE RESTAURACIÓN")
        });

    list.push({
        id: "pilot_memories", propKind: "pilot_memories",
        unlockedCount: memUnlocked, totalCount: MEMORY_CG_SCENES.length,
        icon: "trophy", x: 292, y: 368,
        color: memUnlocked > 0 ? "#e5c158" : "#8b8d9e",
        shortLabel: `VITRINA DE RECUERDOS (${memUnlocked}/${MEMORY_CG_SCENES.length})`,
        label: "ESCENAS CG Y RELIQUIAS GUARDADAS"
    });

    list.push({
        id: "pilot_collectibles", propKind: "pilot_collectibles",
        colCount: colUnlocked, outfitCount: outfitsUnlocked, chessCount: chessSolved,
        icon: "gift", x: 214, y: 498,
        color: (colUnlocked + outfitsUnlocked + chessSolved) > 0 ? "#9ce6f2" : "#8b8d9e",
        shortLabel: "COLECCIONABLES DEL PILOTO",
        label: `RECUERDOS M3R ${colUnlocked}/${colTotal} · AJEDREZ ${chessSolved}/${CHESS_PUZZLES.length}`
    });

    list.push({
        id: "pilot_bed", propKind: "pilot_bed", icon: "news", x: -290, y: 393,
        color: "#e5c158",
        shortLabel: "BITÁCORA DEL PILOTO",
        label: "REGISTROS, VÍNCULO Y DIVERGENCIA"
    });

    // 4. INVERNADERO LUNAR (Noreste) — Centerpiece Árbol de Flores + 6 terraced beds
    const treeInfo = getTreeStageInfo(g.save.greenhouseTree?.xp || 0);
    const dewReady = treeInfo.hasDailyDew && (g.save.greenhouseTree?.lastClaimAttempt ?? -1) !== (Number(g.save.attempts) || 0);
    list.push({
        id: "flower_tree", propKind: "flower_tree",
        stage: treeInfo.level, dewReady,
        icon: "tree", x: GREENHOUSE_TREE_POS.x, y: GREENHOUSE_TREE_POS.y,
        color: treeInfo.level >= 4 ? "#d96bff" : (treeInfo.level >= 3 ? "#ffe28a" : "#9ce6f2"),
        shortLabel: `ÁRBOL DE FLORES · NV.${treeInfo.level}`,
        label: dewReady ? `${treeInfo.name.toUpperCase()} · ROCÍO LISTO` : `${treeInfo.name.toUpperCase()} (${treeInfo.xp}${treeInfo.nextXp ? `/${treeInfo.nextXp}` : ""} XP)`
    });

    const garden = g.save.garden || [];
    const seedLabels = { luna: "LUNAR", aurora: "AURORA", eclipse: "ECLIPSE" };
    GREENHOUSE_PLANTER_COORDS.forEach(([px, py], idx) => {
        const p = garden[idx] || { stage: 0, seedType: "luna", watered: false };
        const stTag = seedLabels[p.seedType] || "LUNAR";
        let sub = `VACÍA · SEMILLAS: ${g.save.seeds || 0}`, col = "#dcd6c2";
        if (p.stage === 1) sub = p.watered ? `${stTag} REGADA (CRECE AL BAJAR)` : `${stTag} PLANTADA · REGAR`;
        else if (p.stage === 2) { sub = p.watered ? `BROTE ${stTag} REGADO` : `BROTE ${stTag} · REGAR`; col = "#98dbab"; }
        else if (p.stage >= 3) { sub = `FLOR ${stTag} MADURA · COSECHAR`; col = p.seedType === "eclipse" ? "#d96bff" : (p.seedType === "aurora" ? "#7ee8fa" : "#9ce6f2"); }
        list.push({
            id: `inv_plot_${idx}`, plotIdx: idx, propKind: "planter",
            stage: p.stage, seedType: p.seedType || "luna", watered: p.watered,
            icon: "flower", x: px, y: py,
            color: col, shortLabel: `MACETA #${idx + 1}`, label: sub
        });
    });

    // 5. GRAN ARMERÍA (Sureste) — 8 Weapon pedestals (536..1089, 79px spacing) & 7 Skill pedestals
    const unlockedWeps = g.save.unlockedWeapons || ["pulse"];
    const curWep = g.save.equippedWeapon || "pulse";
    const wepLayout = [
        ["pulse", 536, 185],
        ["shotgun", 615, 185],
        ["lance", 694, 185],
        ["katana", 773, 185],
        ["pod", 852, 185]
    ];
    wepLayout.forEach(([wId, wx, wy]) => {
        const w = WEAPONS_REGISTRY[wId];
        if (!w) return;
        const owned = w.unlockedByDefault || unlockedWeps.includes(wId);
        const eq = curWep === wId;
        const zoneGate = canUnlockWeaponInZone(w, g.save);
        let subLabel = "";
        if (eq) subLabel = w.desc;
        else if (owned) subLabel = `CLIC PARA EQUIPAR · ${w.desc}`;
        else if (!zoneGate.allowed) subLabel = `BLOQUEADA · ZONA ${w.unlockZone} · ${zoneGate.hint}`;
        else subLabel = `BLOQUEADA · DESBLOQUEAR CON ${w.flowerCost} FLORES`;

        list.push({
            id: `ped_wep_${wId}`, weaponId: wId, propKind: "armory_weapon",
            unlocked: owned, equipped: eq, zoneLocked: !owned && !zoneGate.allowed,
            icon: (!owned && !zoneGate.allowed) ? "lock" : "railgun", x: wx, y: wy,
            color: eq ? "#e5c158" : (owned ? "#9ce6f2" : (!zoneGate.allowed ? "#6c7082" : "#8b8d9e")),
            shortLabel: `${w.name.toUpperCase()}${eq ? " [EQUIPADA]" : (!owned && !zoneGate.allowed ? ` [ZONA ${w.unlockZone}]` : "")}`,
            label: subLabel
        });
    });

    // Saphyros Optical Sniper (931, 185): always shows its real rifle sprite (greyed out until «Llave Alada» is delivered!)
    const hasSaphyros = unlockedWeps.includes("saphyros");
    const saphWep = WEAPONS_REGISTRY.saphyros;
    if (saphWep) {
        const eq = hasSaphyros && curWep === "saphyros";
        list.push({
            id: "ped_wep_saphyros", weaponId: "saphyros", propKind: "armory_weapon",
            unlocked: hasSaphyros, equipped: eq, zoneLocked: !hasSaphyros,
            icon: hasSaphyros ? "railgun" : "lock", x: 931, y: 185,
            color: eq ? "#e5c158" : (hasSaphyros ? "#38bdf8" : "#6c7082"),
            shortLabel: `${saphWep.name.toUpperCase()}${eq ? " [EQUIPADA]" : (!hasSaphyros ? " [RELIQUIA]" : "")}`,
            label: eq ? saphWep.desc : (hasSaphyros ? `CLIC PARA EQUIPAR · ${saphWep.desc}` : `BLOQUEADA · ${saphWep.unlockHint}`)
        });
    }

    // Bufanda Real (1010, 185): Royal Guard billowing parry scarf!
    const hasScarf = unlockedWeps.includes("scarf");
    const scarfWep = WEAPONS_REGISTRY.scarf;
    if (scarfWep) {
        const eq = hasScarf && curWep === "scarf";
        const scarfGate = canUnlockWeaponInZone(scarfWep, g.save);
        let scarfSub = "";
        if (eq) scarfSub = scarfWep.desc;
        else if (hasScarf) scarfSub = `CLIC PARA EQUIPAR · ${scarfWep.desc}`;
        else if (!scarfGate.allowed) scarfSub = `BLOQUEADA · ZONA ${scarfWep.unlockZone} · ${scarfGate.hint}`;
        else scarfSub = `BLOQUEADA · DESBLOQUEAR CON ${scarfWep.flowerCost} FLORES`;

        list.push({
            id: "ped_wep_scarf", weaponId: "scarf", propKind: "armory_weapon",
            unlocked: hasScarf, equipped: eq, zoneLocked: !hasScarf && !scarfGate.allowed,
            icon: (!hasScarf && !scarfGate.allowed) ? "lock" : "shield", x: 1010, y: 185,
            color: eq ? "#e5c158" : (hasScarf ? "#ff4568" : "#6c7082"),
            shortLabel: `${scarfWep.name.toUpperCase()}${eq ? " [EQUIPADA]" : (!hasScarf && !scarfGate.allowed ? ` [ZONA ${scarfWep.unlockZone}]` : "")}`,
            label: scarfSub
        });
    }

    // Interceptor MK. 02-B (1089, 185): hidden rotary crimson minigun unlocked via «Módulo Interceptor MK. 02-B»!
    const hasInterceptor = unlockedWeps.includes("interceptor");
    const intWep = WEAPONS_REGISTRY.interceptor;
    if (intWep) {
        const eq = hasInterceptor && curWep === "interceptor";
        list.push({
            id: "ped_wep_interceptor", weaponId: "interceptor", propKind: "armory_weapon",
            unlocked: hasInterceptor, equipped: eq, zoneLocked: !hasInterceptor,
            icon: hasInterceptor ? "railgun" : "lock", x: 1089, y: 185,
            color: eq ? "#e5c158" : (hasInterceptor ? "#ff2644" : "#6c7082"),
            shortLabel: `${intWep.name.toUpperCase()}${eq ? " [EQUIPADA]" : (!hasInterceptor ? " [RELIQUIA]" : "")}`,
            label: eq ? intWep.desc : (hasInterceptor ? `CLIC PARA EQUIPAR · ${intWep.desc}` : `BLOQUEADA · ${intWep.unlockHint}`)
        });
    }

    const curSk = g.getEquippedSkill();
    const curWepTwoB = Boolean(WEAPONS_REGISTRY[curWep]?.controlMode === "2B");
    const curWepM2Lbl = WEAPONS_REGISTRY[curWep]?.m2Label || "M2";
    const unlockedSkills = Array.isArray(g.save.unlockedSkills) ? g.save.unlockedSkills : [];
    const partsMap = g.save.skillParts || {};
    const skLayout = [
        ["railgun", 552, 395],
        ["shield", 656, 395],
        ["flare", 760, 395],
        ["greatsword", 864, 395],
        ["emp", 968, 395],
        ["chrono", 1072, 395]
    ];
    skLayout.forEach(([sId, sx, sy]) => {
        const sk = SKILLS_REGISTRY[sId];
        if (!sk) return;
        const owned = unlockedSkills.includes(sId);
        const eq = owned && curSk === sId;
        const reserve2B = curWepTwoB && owned;
        const curParts = sk.partKey ? (partsMap[sk.partKey] || 0) : 0;
        const canAssemble = !owned && sk.unlockMode === "parts" && curParts >= (sk.partsReq || 3);

        let subLbl = "";
        if (eq) subLbl = sk.desc;
        else if (owned) subLbl = `CLIC PARA EQUIPAR (CLIC DER · ${sk.cooldown}s)`;
        else if (canAssemble) subLbl = `¡LISTO PARA ENSAMBLAR! (${curParts}/${sk.partsReq} ${sk.partName.toUpperCase()})`;
        else if (sk.unlockMode === "parts") {
            const zTxt = sk.zoneExclusive > 1 ? ` · EXCLUSIVO ZONA ${sk.zoneExclusive}` : " · ZONA 1";
            subLbl = `PIEZAS: ${curParts}/${sk.partsReq} ${sk.partName.toUpperCase()}${zTxt}`;
        } else {
            subLbl = sk.unlockHint || "SE DESBLOQUEA AVANZANDO EN ZONA 1";
        }
        if (reserve2B) {
            subLbl += ` · EN RESERVA (arma 2B equipada: M2 «${curWepM2Lbl}»).`;
        }

        const statusTag = reserve2B
            ? (eq ? " [EN RESERVA (2B)]" : " [RESERVA 2B]")
            : (eq ? " [ACTIVO]" : (canAssemble ? " [ENSAMBLAR]" : (!owned ? " [BLOQUEADO]" : "")));

        list.push({
            id: `ped_sk_${sId}`, skillId: sId, propKind: "armory_skill",
            unlocked: owned, canAssemble, equipped: eq, reserve2B,
            icon: owned ? sk.icon : "lock", x: sx, y: sy,
            color: reserve2B ? "#8f7d4a" : (eq ? "#e5c158" : (canAssemble ? "#6ee7ff" : (owned ? "#dcd6c2" : "#6c7082"))),
            shortLabel: `MÓDULO ${sk.shortName}${statusTag}`,
            label: subLbl
        });
    });

    // 5A. PLACAS / TROFEOS DE BESTIARIO EN LA PARED NORTE DE LA ARMERÍA (100% por Zona!)
    for (const z of [1, 2, 3]) {
        const meta = ARMORY_TROPHY_META[z];
        const zp = getZoneBestiaryProgress(g.save, z);
        list.push({
            id: `trophy_bestiary_z${z}`,
            propKind: "armory_trophy",
            zone: z,
            complete: zp.complete,
            defeated: zp.defeated,
            total: zp.total,
            totalKills: zp.totalKills,
            accent: meta.accent,
            velvet: meta.velvet,
            icon: zp.complete ? "crown" : "lock",
            x: meta.x, y: meta.y,
            color: zp.complete ? meta.accent : "#5a6074",
            shortLabel: zp.complete
                ? `TROFEO ${meta.code} · ${meta.name} [100%]`
                : `PLACA ${meta.code} (${zp.defeated}/${zp.total})`,
            label: zp.complete
                ? `ARCHIVO COMPLETO · ${zp.totalKills} BAJAS TOTALES · CLIC PARA INSPECCIONAR`
                : `DERROTA A TODOS LOS REGISTROS DE ${meta.name} PARA CONSAGRAR ESTA PLACA`
        });
    }

    // 5B. SALA DEL BESTIARIO / MUSEO (Integrado al sur de la Armería — compuerta sellada estilo Refugio!)
    const bstProg = getBestiaryProgress(g.save);
    const bstOpen = Boolean(g.save.unlockedWing && g.save.unlockedBestiary);
    if (!bstOpen) {
        list.push({
            id: "bestiary_door", propKind: "sealed_gate", horizontal: true, gateSpan: 86,
            unlocked: false,
            seenCount: bstProg.seen, defeatedCount: bstProg.defeated, totalCount: bstProg.total,
            icon: "lock", x: ARMORY_BESTIARY_DOOR.x, y: ARMORY_BESTIARY_DOOR.y,
            color: g.save.unlockedWing ? "#e5c158" : "#6c7082",
            shortLabel: g.save.unlockedWing ? "COMPUERTA · MUSEO DEL BESTIARIO" : "MUSEO SELLADO",
            label: g.save.unlockedWing
                ? `INTERACTUAR PARA ABRIR (${BESTIARY_FLOWER_COST} FLORES)`
                : "DESBLOQUEA LA ARMERÍA PARA ACCEDER"
        });
        g.bestiary = null;
        g.enemies = [];
    } else {
        const builtMuseum = buildRefugioMuseumProps(g);
        list.push(...builtMuseum.stations);
        g.enemies = builtMuseum.enemies;
    }

    // 6. DESCRIPTIVE 3RD-PERSON ENVIRONMENTAL CURIOSITIES
    Object.values(REFUGIO_CURIOSITIES).forEach((cur) => {
        list.push({
            id: cur.id, curiosityId: cur.id, propKind: "curiosity", curiosityKind: cur.curiosityKind,
            icon: "scan", x: cur.x, y: cur.y, color: cur.color,
            shortLabel: cur.shortLabel, label: cur.label
        });
    });

    g.stations = list;
}

export function refreshRefugioNotif(g) {
    if (g.mode !== "REFUGIO") return;
    if (!g.save.refugioQuest?.locatorGiven) {
        rebuildRefugioStations(g);
        return;
    }
    const st = g.stations.find((s) => s.id === "saphyniel");
    if (!st || st.tvOff) return;
    const notif = getRefugioNotification(g.save);
    st.hasNewMessage = Boolean(notif);
    st.newMessageChannel = notif?.channel || 0;
    st.color = notif ? (notif.channel === 1 ? "#e5c158" : "#9ce6f2") : "#dcd6c2";
    st.shortLabel = notif ? `PANTALLA · ${notif.badge}` : "PANTALLA · SAPHYNIEL";
    st.label = notif ? "TRANSMISIÓN PRIORITARIA PENDIENTE" : "TRANSMISIÓN · OBSEQUIOS · SOBORNO";
}

export function updateRefugioZoneContext(g) {
    if (g.mode !== "REFUGIO") return;
    let zone = "central";
    if (g.ship.x < -410) zone = "monitoring";
    else if (g.ship.x > 250 && g.ship.y > 590) zone = "museum";
    else if (g.ship.x > 410 && g.ship.y < -20) zone = "greenhouse";
    else if (g.ship.x > 410 && g.ship.y >= 20) zone = "armory";
    else if (g.ship.y > 290) zone = "lounge";

    if (zone !== g.refugioZone) {
        const prevZone = g.refugioZone;
        g.refugioZone = zone;
        if (zone === "museum" && g.save.unlockedBestiary) {
            ensureRefugioMuseumActive(g);
        } else if (prevZone === "museum") {
            deactivateRefugioMuseum(g);
        }
        if (!g.save.refugioRoomsSeen) g.save.refugioRoomsSeen = { central: true };
        if (!g.save.refugioRoomsSeen[zone]) {
            g.save.refugioRoomsSeen[zone] = true;
            persistSave(g.save);
            const names = {
                monitoring: "ÁREA DE MONITOREO",
                lounge: "ZONA DE DESCANSO",
                greenhouse: "INVERNADERO LUNAR",
                armory: "ARMERÍA",
                museum: "MUSEO DEL BESTIARIO"
            };
            if (names[zone]) g.ui.toast(`Zona descubierta: ${names[zone]}`);
        }
        g.syncHUD(false);
        if (zone === "greenhouse") {
            g.audio.playBgm("invernadero");
            if (!g.save.seenDialogues) g.save.seenDialogues = {};
            if (g.save.refugioQuest?.locatorGiven && !g.save.seenDialogues.first_invernadero) {
                g.save.seenDialogues.first_invernadero = true;
                persistSave(g.save);
                g.ui.showVN(getFirstInvernaderoDialogue(g.save), "INVERNADERO // PRIMERA VISITA", null, { affinity: g.save.affinity || 0 });
            }
        } else {
            if (g.audio.currentKey === "invernadero") g.audio.playBgm("refugio");
            if (zone === "armory") {
                if (!g.save.seenDialogues) g.save.seenDialogues = {};
                if (g.save.refugioQuest?.locatorGiven && !g.save.seenDialogues.first_armory) {
                    g.save.seenDialogues.first_armory = true;
                    persistSave(g.save);
                    g.ui.showVN(getFirstArmoryDialogue(g.save), "ARMERÍA // PRIMERA VISITA", null, { affinity: g.save.affinity || 0 });
                }
            }
        }
    }
}
