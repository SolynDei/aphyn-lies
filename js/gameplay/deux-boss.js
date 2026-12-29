// Slim Barrel & Orchestrator for Zona 3 Boss: DEUX -> DEUX DEI («El Último Antes de Ti»)
// Phase 1 (13,500 HP): 1v1 PvP duel in Simulation Plaza 04:17 w/ multi-shot intro, covers, parry & clash.
// Phase 2 (26,000 HP): Aphyn vs Saphy Resonance Coronation -> Full 360° arena bossfight across the
//                      supersonic Lunar Surface (100%->50%) & Deep Orbital Space (50%->0%) + Final Clash!
// 100% DOM-free & headless-testable in Node.js!

import { VoxelMap } from "../engine/voxel-map.js";
import {
    DEUX_MP3_P1, DEUX_MP3_P2, DEUX_INTRO_BOOM_MP3, DEUX_P2_START_OFFSET, DEUX_BEAT_MARKS,
    DEUX_W, DEUX_H, DEUX_WALL_PAD, DEUX_NORTH_WALL_Y, DEUX_P1_HP, DEUX_P2_HP,
    DEUX_CAM_DEFAULTS,
    createDeuxBossEntity, createDeuxState, ensureDeuxRun, applySaphyResonanceBuff
} from "./deux-boss/constants.js";
import { resetBeatClock, updateBeatClock } from "./deux-boss/beat-clock.js";
import { resolveDeuxCoverCollision, hitDeuxCover, checkDeuxParryOnHit, hitDeuxEchoPods } from "./deux-boss/arena.js";
import { updateDeuxHazards, triggerDeuxSlowRain, setDeuxRadioLine } from "./deux-boss/attacks.js";
import { startDeuxClash, registerDeuxClashClick, updateDeuxClash } from "./deux-boss/clash.js";
import { updatePhase1AI } from "./deux-boss/phase1.js";
import {
    triggerDeuxPhase2Transition, updateDeuxTransformation,
    finishDeuxPhase2Transition, updatePhase2Choreography
} from "./deux-boss/phase2.js";
import { startDeuxIntro, updateDeuxIntro, updateDeuxSpaceAscent, startDeuxDefeat, updateDeuxDefeat } from "./deux-boss/cinematics.js";
import { clampDeuxAftermathShip } from "./boss-aftermath.js";

export {
    DEUX_MP3_P1, DEUX_MP3_P2, DEUX_BEAT_MARKS,
    DEUX_W, DEUX_H, DEUX_P1_HP, DEUX_P2_HP,
    createDeuxBossEntity, createDeuxState, applySaphyResonanceBuff,
    resolveDeuxCoverCollision, hitDeuxCover, checkDeuxParryOnHit, hitDeuxEchoPods,
    startDeuxClash, registerDeuxClashClick,
    triggerDeuxSlowRain, setDeuxRadioLine,
    triggerDeuxPhase2Transition, startDeuxDefeat
};

export function startDeuxBoss(g, { startPhase = 1, skipIntro = false } = {}) {
    const phase = startPhase === 2 ? 2 : 1;
    ensureDeuxRun(g, phase === 2);

    g.mode = "COMBAT";
    g.arenaMode = "deux";
    g.dungeon = null;
    g.theater = null;
    g.reality = null;
    g.pasilloState = null;
    g.aftermath = null;
    g.scrollCamera = false;
    g.arenaW = DEUX_W;
    g.arenaH = DEUX_H;

    g.voxelMap = new VoxelMap(DEUX_W, DEUX_H, 16);
    g.voxelMap.generateOpenRoom(false, "bunker");
    g.voxelMap.lamps = [];
    g.voxelMap.rebuildCanvas();

    g.clearRoomObjects?.();
    g.realityHazards = [];
    g.deux = createDeuxState(phase, skipIntro);
    const boss = createDeuxBossEntity(phase);
    g.enemies = [boss];

    g.ship.dead = false;
    g.ship.x = phase === 2 ? -210 : 0;
    g.ship.y = phase === 2 ? 40 : 228;
    g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;
    g.ship.angle = phase === 2 ? Math.PI / 2 : 0;
    g.ship.iFrames = 1.0;
    g.cam.x = 0; g.cam.y = 0;
    g.deathSeq = null;

    g.roomState = {
        floor: 3, room: 4, isBossRoom: true, isMinigame: false,
        activeRoomType: "boss", wave: 1, maxWaves: 1, waveTimer: 999, cleared: false
    };

    if (phase === 1 && !skipIntro) {
        if (g.audio?.stopSpecialTrack) g.audio.stopSpecialTrack();
        else if (g.audio?.specialAudio) {
            try { g.audio.specialAudio.pause(); } catch {}
            g.audio.specialAudio = null;
        }
        g.audio?.preloadSpecialTrack?.(DEUX_MP3_P1);
        startDeuxIntro(g, g.deux, boss);
    } else {
        resetBeatClock(g.deux, phase);
        g.audio?.playSpecialTrack?.(phase === 2 ? DEUX_MP3_P2 : DEUX_MP3_P1, 0.58, {
            startAt: phase === 2 ? DEUX_P2_START_OFFSET : 0,
            filterHz: 20000,
            targetGainMult: 1.0
        });
        g.events?.emit?.("boss:presentation", {
            kicker: phase === 2 ? "SUPERFICIE LUNAR // ELEGIDO DE APHYN" : "ZONA 3 // EL ÚLTIMO ANTES DE TI",
            name: phase === 2 ? "DEUX DEI" : "DEUX",
            sub: phase === 2 ? "ECOS #0001–#0416 · RESONANCIA ACTIVA" : "MODELO MK-02 · PILOTO #0416"
        });
        if (phase === 2) {
            setDeuxRadioLine(g.deux, "SAPHYNIEL", "«Resonancia lista... ¡tienes toda mi señal contigo!»", "#9ce6f2", 4.0);
        }
    }
    g.syncMobileButtons?.();
    g.syncHUD?.(true);
    g.syncCrtVisibility?.();
}

export function updateDeuxTick(g, dt, rawDt, nowSec) {
    const d = g.deux;
    if (!d || g.arenaMode !== "deux") return;
    if (d.aftermath) {
        clampDeuxAftermathShip(g.ship);
        return;
    }
    const boss = g.enemies?.find((e) => e?.kind === "deux_boss");

    // 1. Smooth cinematic camera & background supersonic scroll illusion
    if (d.cam && d.camTarget) {
        const k = Math.min(1, rawDt * 4.0);
        d.cam.x += (d.camTarget.x - d.cam.x) * k;
        d.cam.y += (d.camTarget.y - d.cam.y) * k;
        d.cam.zoom += (d.camTarget.zoom - d.cam.zoom) * k;
    }
    d.scrollX += d.scrollSpeed * rawDt;
    d.scrollY += (d.p2Biome === "space" ? 180 : 0) * rawDt;
    d.tiltAngle += (d.targetTilt - d.tiltAngle) * Math.min(1, rawDt * 4.2);
    d.letterbox += (d.targetLetterbox - d.letterbox) * Math.min(1, rawDt * 5.0);
    if (d.impactFrame > 0) d.impactFrame = Math.max(0, d.impactFrame - rawDt);
    if (d.breakoutFlash > 0) d.breakoutFlash = Math.max(0, d.breakoutFlash - rawDt * 1.15);
    if (d.slowRainTimer > 0) d.slowRainTimer = Math.max(0, d.slowRainTimer - rawDt);
    // ~0.45s dramatic lunar vacuum beat right after shattering bunker roof before slamming into Phase 2 drop!
    if (d.vacuumHoldTimer > 0 && !d.transforming && !d.defeating) {
        d.vacuumHoldTimer = Math.max(0, d.vacuumHoldTimer - rawDt);
        if (d.vacuumHoldTimer <= 0) {
            resetBeatClock(d, 2);
            g.audio?.playSpecialTrack?.(DEUX_MP3_P2, 0.60, {
                startAt: DEUX_P2_START_OFFSET,
                filterHz: 20000,
                targetGainMult: 1.0
            });
            g.audio?.playOneShot?.(DEUX_INTRO_BOOM_MP3, 0.92);
        }
    }

    // Update live 148.6 / 148.7 BPM beat clock during active combat (used for sync attacks & pulsing visuals!)
    if (!d.introActive && !d.transforming && !d.defeating && d.vacuumHoldTimer <= 0) {
        updateBeatClock(d, g.audio, rawDt);
    } else {
        d.beatPulse = Math.max(0, (d.beatPulse || 0) - rawDt * 4.5);
        d.barPulse = Math.max(0, (d.barPulse || 0) - rawDt * 2.5);
    }
    if (boss) boss._beatPulse = d.beatPulse || 0;

    // 2. Defeat cinematic
    if (d.defeating) {
        updateDeuxDefeat(g, d, rawDt);
        return;
    }

    // 3. Phase 1 Multi-Shot Intro Cinematic
    if (d.introActive) {
        if (g.ship) { g.ship.x = 0; g.ship.y = 228; g.ship.angle = 0; }
        updateDeuxIntro(g, d, boss, rawDt);
        return;
    }

    // 4. Mid-fight cinematic camera release (50% Crack) + open low-pass filter back up!
    if (d.crackBeatTimer > 0) {
        d.crackBeatTimer = Math.max(0, d.crackBeatTimer - rawDt);
        if (d.crackBeatTimer <= 0 && !d.clash?.active && !d.transforming) {
            d.camTarget = { x: 0, y: 0, zoom: DEUX_CAM_DEFAULTS.p1Zoom };
            d.targetTilt = 0;
            d.targetLetterbox = 0;
            g.audio?.setSpecialMusicFilter?.(20000, 0.45);
            g.audio?.setSpecialMusicGain?.(1.0, 0.35);
        }
    }

    // 4.5 Phase 2 Moon -> Space Ascent Cinematic & Dialogue!
    if (d.spaceAscentActive) {
        updateDeuxSpaceAscent(g, d, boss, rawDt);
        return;
    }

    // 5. Phase 1 -> Phase 2 Aphyn/Saphy Coronation & Bunker Roof Breakout!
    if (d.transforming) {
        updateDeuxTransformation(g, d, boss, rawDt);
        return;
    }

    // 6. Full 360° Free Arena Movement in BOTH Phase 1 AND Phase 2!
    // (In Phase 2 only the Lunar/Space floor scrolls fast; player moves & aims freely everywhere!)
    if (g.ship && !d.clash?.active) {
        if (d.phase === 1) {
            resolveDeuxCoverCollision(d.covers, g.ship, 14);
            g.ship.x = Math.max(-DEUX_W + DEUX_WALL_PAD, Math.min(DEUX_W - DEUX_WALL_PAD, g.ship.x));
            g.ship.y = Math.max(DEUX_NORTH_WALL_Y + 26, Math.min(DEUX_H - DEUX_WALL_PAD, g.ship.y));
        } else {
            g.ship.x = Math.max(-DEUX_W + DEUX_WALL_PAD, Math.min(DEUX_W - DEUX_WALL_PAD, g.ship.x));
            g.ship.y = Math.max(-DEUX_H + 56, Math.min(DEUX_H - DEUX_WALL_PAD, g.ship.y));
        }
    }

    // 7. Interactive Click Power Clash
    if (updateDeuxClash(g, d, rawDt)) return;
    if (!boss) return;

    // 8. Phase 1 -> 2 transition at 1 HP | Phase 2 -> Final Climax Clash at <= 1 HP!
    if (boss.hp <= 1 && d.phase === 1) {
        triggerDeuxPhase2Transition(g, boss);
        return;
    }
    if (boss.hp <= 1 && d.phase === 2) {
        if (!d.finalClashDone) {
            boss.hp = 1;
            startDeuxClash(g, boss, { isFinal: true });
        } else {
            startDeuxDefeat(g, boss);
        }
        return;
    }

    if (boss.hitFlash > 0) boss.hitFlash = Math.max(0, boss.hitFlash - rawDt);
    if (boss.stunTimer > 0) {
        boss.stunTimer = Math.max(0, boss.stunTimer - dt);
        updateDeuxHazards(g, d, dt, rawDt, boss);
        return;
    }

    updateDeuxHazards(g, d, dt, rawDt, boss);
    if (d.phase === 1) updatePhase1AI(g, boss, d, dt, nowSec);
    else updatePhase2Choreography(g, boss, d, dt, nowSec);
}
