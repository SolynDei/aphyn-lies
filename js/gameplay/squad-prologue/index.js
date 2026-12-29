// Squad Prologue «Escuadrón 04:17» — Lean Coordinator State Machine (02:55.6 Exact Score!)
// Modularized across: config.js, dialogue.js, audio.js, combat.js, pem-sequence.js,
// ui-snapshot.js, cinematics.js, pixel-art.js & ./art/*.js.
// 100% DOM-free & headless-testable.

import {
    ENABLE_SQUAD_PROLOGUE, PROLOGUE_MUSIC_SRC, SONG_CUES, PHASE_MUSIC_SEEK,
    VIEW_W, VIEW_H, ARENA_BOUNDS, SQUAD_TUNING, SECTOR_CONFIG,
    CINEMATIC_TIMING, CLOCK_TARGETS, SQUAD_FORMATION, PALETTE
} from "./config.js";
import { TIMELINE_DIALOGUE_CUES, COMMS_CHIRPS } from "./dialogue.js";
import { SquadPrologueAudio } from "./audio.js";
import { SquadPixelArt, pRect } from "./pixel-art.js";
import { drawPemOrbitAndSpacePan } from "./cinematics.js";
import { spawnWave, updateCombatSector, updateMovingGroundTransition } from "./combat.js";
import { updateOpeningCrt, updateIntroRadio, updatePemFlash, updatePemFall } from "./pem-sequence.js";
import { buildSquadUiSnapshot } from "./ui-snapshot.js";

export { ENABLE_SQUAD_PROLOGUE, PROLOGUE_MUSIC_SRC };

export class SquadPrologue {
    constructor({ createCanvas = null, gameAudio = null, isTouch = false, onStoryBeat = null, onStoryLine = null, onComplete = null, onHaptic = null } = {}) {
        this.art = new SquadPixelArt(createCanvas);
        this.audio = new SquadPrologueAudio(gameAudio);
        this.gameAudio = gameAudio;
        this.isTouch = Boolean(isTouch);
        this.onStoryBeat = onStoryBeat;
        this.onStoryLine = onStoryLine;
        this.onComplete = onComplete;
        this.onHaptic = onHaptic;

        this.active = false;
        this.disposed = false;
        this.storyPaused = false;
        this.phase = "opening_crt";
        this.phaseT = 0;
        this.songT = 0;
        this.nowSec = 0;
        this.hitStop = 0;
        this.shakeAmt = 0;
        this.letterbox = 0;
        this.targetLetterbox = 0;
        this.scrollX = 0;
        this.clockSec = CLOCK_TARGETS.sector1Start;
        this.clockShuttered = false;
        this.lastTickInt = -1;
        this.pemFlashWhite = 0;
        this.pemFlashRed = 0;
        this.pemWaveX = VIEW_W + 60;
        this.pemFadeBlack = 0;
        this.crtCollapsePct = 0;
        this.openingVeil = 1;
        this.openingCardAlpha = 0;

        this.squad = [];
        this.enemies = [];
        this.bullets = [];
        this.particles = [];
        this.rings = [];
        this.railBeams = [];
        this.hazards = [];
        this.rocks = [];
        this.debrisSpawned = new Set();
        this.lostAlerts = [];
        this.firedDialogueIds = new Set();
        this.activeDialogueId = null;
        this.firedChirpStarts = new Set();
        this.activeChirp = null;
        this.dronesFrozen = false;
        this.prePemTickFired = false;
        this.polarSealFired = false;
        this.sector1PulseFired = false;
        this.s2BeaconBurst = 0;
        this.warpNorm = 0;
        this.warpBrakeActive = false;
        this.warpLaunchFired = false;
        this.warpBrakeFired = false;
        this.retreatActive = false;
        this.retreatNorm = 0;
        this.retreatLaunchFired = false;

        this.waveIdx = 0;
        this.waveMax = 2;
        this.waveDelay = 0;
        this.tutStep = "none";
        this.tutMoveDist = 0;
        this.tutDoneDelay = 0;
        this.skipHold = 0;
        this.skipPointerDown = false;
        this.dashCooldown = 0;
        this.dashReadyBlinkTimer = 0;
        this.fireCooldown = 0;
        this.lockedEnemy = null;
        this.hp = SQUAD_TUNING.playerMaxHp;
        this.maxHp = SQUAD_TUNING.playerMaxHp;
    }

    start({ startPhase = "opening_crt", onComplete = null, onStoryBeat = null, onStoryLine = null } = {}) {
        if (onComplete) this.onComplete = onComplete;
        if (onStoryBeat) this.onStoryBeat = onStoryBeat;
        if (onStoryLine) this.onStoryLine = onStoryLine;

        this.active = true; this.disposed = false; this.storyPaused = false;
        this.hitStop = 0; this.shakeAmt = 0; this.skipHold = 0; this.skipPointerDown = false;
        this.hp = SQUAD_TUNING.playerMaxHp; this.dashCooldown = 0; this.dashReadyBlinkTimer = 0; this.fireCooldown = 0;
        this.lockedEnemy = null;
        this.particles = []; this.rings = []; this.railBeams = []; this.bullets = [];
        this.hazards = []; this.rocks = []; this.lostAlerts = [];
        this.firedDialogueIds.clear(); this.activeDialogueId = null;
        this.firedChirpStarts.clear(); this.activeChirp = null;
        this.dronesFrozen = false; this.prePemTickFired = false;
        this.polarSealFired = false; this.sector1PulseFired = false; this.s2BeaconBurst = 0;
        this.warpNorm = 0; this.warpBrakeActive = false; this.warpLaunchFired = false; this.warpBrakeFired = false;
        this.retreatActive = false; this.retreatNorm = 0; this.retreatLaunchFired = false;
        this.clockShuttered = false; this.lastTickInt = -1;
        this.pemFlashWhite = 0; this.pemFlashRed = 0; this.pemFadeBlack = 0;
        this.crtCollapsePct = startPhase === "opening_crt" ? 0 : 1;
        this.openingVeil = startPhase === "opening_crt" ? 1 : 0;
        this.openingCardAlpha = 0;
        this.tutStep = "none"; this.tutMoveDist = 0; this.tutDoneDelay = 0;

        this.songT = PHASE_MUSIC_SEEK[startPhase] ?? 0;
        for (const c of TIMELINE_DIALOGUE_CUES) if (c.tEnd <= this.songT) this.firedDialogueIds.add(c.id);
        for (const ch of COMMS_CHIRPS) if (ch.tEnd <= this.songT) this.firedChirpStarts.add(ch.tStart);

        this.squad = SQUAD_FORMATION.map((u) => ({
            ...u,
            x: startPhase === "opening_crt" ? u.x - 320 : u.x,
            vx: 0, vy: 0, scaleX: 1, scaleY: 1, hitFlash: 0, angle: 0,
            dashTimer: 0, dashDx: 1, dashDy: 0,
            fireCd: 0.45 + Math.random() * 0.45,
            sniperWindup: 0, sniperAng: 0, sniperTarget: null, burstLeft: 0, burstCd: 0,
            nodTimer: 0, glitchTimer: 0, corruptAmt: 0, powerFadeT: 0, spinOff: 0,
            crashed: false, powerOff: false, lost: false
        }));

        this.gameAudio?.playTimelineTrack?.(PROLOGUE_MUSIC_SRC, {
            startSec: this.songT, vol: 0.88, fadeInSec: startPhase === "opening_crt" ? 0.08 : 0.25
        });
        this.enterPhase(startPhase);
    }

    get player() {
        return this.squad.find((s) => s.id === "02") || this.squad[0];
    }

    _dismissActiveLine() {
        if (this.activeDialogueId !== null) {
            this.activeDialogueId = null;
            this.onStoryLine?.(null, "");
        }
    }

    _syncDialogueAndChirps() {
        for (const cue of TIMELINE_DIALOGUE_CUES) {
            if (!this.firedDialogueIds.has(cue.id) && this.songT >= cue.tStart && this.songT < cue.tEnd) {
                this.firedDialogueIds.add(cue.id);
                this.activeDialogueId = cue.id;
                if (typeof this.onStoryLine === "function") this.onStoryLine(cue.line, cue.meta);
                else if (typeof this.onStoryBeat === "function") this.onStoryBeat([cue.line], cue.meta, () => {});
            }
        }
        if (this.activeDialogueId !== null) {
            const curCue = TIMELINE_DIALOGUE_CUES.find((c) => c.id === this.activeDialogueId);
            if (curCue && this.songT >= curCue.tEnd) {
                // Keep the VN textbox open continuously across consecutive dialogue cues!
                const hasAdjacentNext = TIMELINE_DIALOGUE_CUES.some(
                    (n) => !this.firedDialogueIds.has(n.id) && n.tStart <= curCue.tEnd + 0.18
                );
                if (!hasAdjacentNext) this._dismissActiveLine();
            }
        }
        let foundChirp = null;
        for (const ch of COMMS_CHIRPS) {
            if (this.songT >= ch.tStart && this.songT < ch.tEnd) {
                foundChirp = ch;
                if (!this.firedChirpStarts.has(ch.tStart)) {
                    this.firedChirpStarts.add(ch.tStart);
                    this.audio.playRadioOpen(0.05);
                    if (ch.nod && this.player) this.player.nodTimer = 0.52;
                }
                break;
            }
        }
        this.activeChirp = foundChirp;
    }

    enterPhase(phase) {
        this.phase = phase; this.phaseT = 0; this.hazards = []; this.lockedEnemy = null;
        this.debrisSpawned.clear(); this.waveIdx = 0; this.waveDelay = 0;

        if (phase === "opening_crt") {
            this.clockSec = CLOCK_TARGETS.sector1Start; this.targetLetterbox = 0.9;
            this.enemies = []; this.bullets = [];
            this.audio.enterSilentSky(); this.audio.playClockTick(false);
        } else if (phase === "intro_radio") {
            this.clockSec = CLOCK_TARGETS.sector1Start; this.targetLetterbox = 0.55;
            this.enemies = []; this.bullets = [];
            this.openingVeil = 0; this.openingCardAlpha = 0;
            this.audio.enterSilentSky();
        } else if (phase === "sector_1") {
            this._dismissActiveLine();
            this.clockSec = Math.max(this.clockSec, CLOCK_TARGETS.sector1Start + 2);
            this.targetLetterbox = 0; this.rocks = []; this.waveMax = SECTOR_CONFIG[1].waves.length;
            this.enemies = []; this.bullets = []; this.dronesFrozen = false;
            this.tutStep = "move"; this.tutMoveDist = 0; this.tutDoneDelay = 0;
            this.audio.startAmbience(); this.audio.setAmbienceTension(0.04);
            if (!this.sector1PulseFired) {
                this.sector1PulseFired = true;
                for (const s of this.squad) this._spawnRing(s.x, s.y, PALETTE.cyanSoft, 54);
            }
        } else if (phase === "trans_1_2") {
            this._dismissActiveLine();
            this.clockSec = Math.max(this.clockSec, CLOCK_TARGETS.trans12Start);
            this.targetLetterbox = 0.42; this.enemies = []; this.bullets = []; this.rocks = [];
            this.tutStep = "done"; this.dronesFrozen = false;
            this.warpNorm = 0; this.warpBrakeActive = false; this.warpLaunchFired = false; this.warpBrakeFired = false;
            this.audio.setAmbienceTension(0.32);
        } else if (phase === "sector_2") {
            this.warpNorm = 0; this.warpBrakeActive = false;
            this.clockSec = Math.max(this.clockSec, CLOCK_TARGETS.sector2Start);
            this.targetLetterbox = 0; this.rocks = []; this.waveMax = SECTOR_CONFIG[2].waves.length;
            this.tutStep = "done"; this.dronesFrozen = false;
            this.audio.setAmbienceTension(0.46); spawnWave(this, 2, 0);
        } else if (phase === "trans_2_3") {
            this.clockSec = Math.max(this.clockSec, CLOCK_TARGETS.trans23Start);
            this.targetLetterbox = 0.42; this.enemies = []; this.bullets = []; this.rocks = [];
            this.dronesFrozen = false;
            this.audio.setAmbienceTension(0.72); this.audio.playStaticBurst(0.28, 0.22);
        } else if (phase === "sector_3") {
            this._dismissActiveLine();
            this.clockSec = Math.max(this.clockSec, CLOCK_TARGETS.sector3Start);
            this.targetLetterbox = 0.14; this.rocks = []; this.waveMax = SECTOR_CONFIG[3].waves.length;
            this.dronesFrozen = false;
            this.audio.setAmbienceTension(0.92); spawnWave(this, 3, 0);
        } else if (phase === "pem_flash") {
            this._dismissActiveLine();
            this.clockSec = CLOCK_TARGETS.freezeAt; this.targetLetterbox = 1;
            this.enemies = []; this.bullets = []; this.lostAlerts = [];
            this.pemFlashWhite = 0; this.pemFlashRed = 0; this.pemFadeBlack = 0;
            this.retreatActive = true; this.retreatNorm = Math.max(this.retreatNorm || 0, 0.85);
            this.audio.stopCombatAmbience(); this.audio.playClockTick(true);
        } else if (phase === "pem_fall") {
            this.targetLetterbox = 1; this.pemWaveX = VIEW_W + 60; this.pemFadeBlack = 0;
            this.clockShuttered = false; this.lostAlerts = [];
            this.audio.playPemBlast(false);
            for (const s of this.squad) {
                s.crashed = false; s.powerOff = false; s.lost = false;
                s.corruptAmt = 0; s.powerFadeT = 0; s.spinOff = 0;
            }
        } else if (phase === "black_gap") {
            this.targetLetterbox = 0; this.lostAlerts = []; this.pemFadeBlack = 1;
            this.audio.enterSilentSky();
        } else if (phase === "pem_orbit") {
            this.targetLetterbox = 0.78; this.lostAlerts = [];
            this.audio.playPemBlast(true);
        } else {
            this.targetLetterbox = 0; this.lostAlerts = [];
            this.audio.enterSilentSky();
        }
    }

    _spawnRing(x, y, color, maxR = 64) {
        this.rings.push({ x, y, r: 8, maxR, color, life: 0.36, maxLife: 0.36 });
    }

    _spawnShards(x, y, color, count = 8, spd = 165) {
        for (let i = 0; i < count; i++) {
            const a = Math.random() * Math.PI * 2;
            const v = (0.35 + Math.random() * 0.85) * spd;
            this.particles.push({
                x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
                rot: Math.random() * Math.PI, vRot: (Math.random() - 0.5) * 9,
                size: 4 + (Math.random() > 0.65 ? 3 : 0), color,
                life: 0.28 + Math.random() * 0.36, maxLife: 0.64
            });
        }
    }

    skip() {
        if (!this.active || this.disposed) return;
        this.active = false;
        this._dismissActiveLine();
        const done = this.onComplete;
        this.dispose();
        done?.();
    }

    dispose() {
        this.disposed = true; this.active = false; this.storyPaused = false; this.activeChirp = null;
        this.gameAudio?.stopTimelineTrack?.(0.28);
        this.audio.dispose();
        this.lockedEnemy = null;
        this.particles = []; this.rings = []; this.railBeams = []; this.bullets = []; this.enemies = [];
    }

    _advanceMasterSongClock(dt) {
        const hwT = this.gameAudio?.getTimelineTime?.();
        if (typeof hwT === "number" && Number.isFinite(hwT) && hwT > 0.02 && hwT >= this.songT - 0.25 && hwT <= this.songT + 2.5) {
            this.songT = Math.max(this.songT, hwT);
            return;
        }
        this.songT += dt;
    }

    _updateTimelineTransitions() {
        const t = this.songT;
        if (this.phase === "opening_crt" && t >= SONG_CUES.openingEnd) this.enterPhase("intro_radio");
        else if (this.phase === "intro_radio" && t >= SONG_CUES.sector1Start) this.enterPhase("sector_1");
        else if (this.phase === "sector_1" && t >= SONG_CUES.trans12Start) this.enterPhase("trans_1_2");
        else if (this.phase === "trans_1_2" && t >= SONG_CUES.sector2Start) this.enterPhase("sector_2");
        else if (this.phase === "sector_2" && t >= SONG_CUES.trans23Start) this.enterPhase("trans_2_3");
        else if (this.phase === "trans_2_3" && t >= SONG_CUES.sector3Start) this.enterPhase("sector_3");
        else if (this.phase === "sector_3" && t >= SONG_CUES.pemFlashStart) this.enterPhase("pem_flash");
        else if (this.phase === "pem_flash" && t >= SONG_CUES.pemFallStart) this.enterPhase("pem_fall");
        else if (this.phase === "pem_fall" && t >= SONG_CUES.blackGapStart) this.enterPhase("black_gap");
        else if (this.phase === "black_gap" && t >= SONG_CUES.pemOrbitStart) this.enterPhase("pem_orbit");
        else if (this.phase === "pem_orbit" && t >= SONG_CUES.spacePanStart) this.enterPhase("space_pan");
        else if (this.phase === "space_pan" && t >= SONG_CUES.shootingStarStart) this.enterPhase("shooting_star");
        else if (this.phase === "shooting_star" && t >= SONG_CUES.titleStart) this.enterPhase("title_fade");
        else if (this.phase === "title_fade" && t >= SONG_CUES.songEnd) this.skip();
    }

    update(rawDt, input = {}) {
        if (!this.active || this.disposed) return;
        const dt = Math.min(0.05, Math.max(0.001, rawDt || 0.016));
        this.nowSec += dt;
        this.shakeAmt *= Math.exp(-10 * dt);
        this.letterbox += (this.targetLetterbox - this.letterbox) * Math.min(1, dt * 4.5);

        if (input.skipHold || this.skipPointerDown) {
            this.skipHold += dt / SQUAD_TUNING.skipHoldSec;
            if (this.skipHold >= 1) { this.skip(); return; }
        } else {
            this.skipHold = Math.max(0, this.skipHold - dt * 2.5);
        }

        this._advanceMasterSongClock(dt);
        this._syncDialogueAndChirps();
        this.phaseT += dt;
        if (this.dashReadyBlinkTimer > 0) this.dashReadyBlinkTimer = Math.max(0, this.dashReadyBlinkTimer - dt);
        if (this.hitStop > 0) { this.hitStop = Math.max(0, this.hitStop - dt); return; }

        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt;
            p.vx *= Math.exp(-3.5 * dt); p.vy *= Math.exp(-3.5 * dt);
            p.rot = (p.rot || 0) + (p.vRot || 0) * dt;
            if (p.life <= 0) this.particles.splice(i, 1);
        }
        for (let i = this.rings.length - 1; i >= 0; i--) {
            this.rings[i].life -= dt;
            if (this.rings[i].life <= 0) this.rings.splice(i, 1);
        }
        for (let i = this.railBeams.length - 1; i >= 0; i--) {
            this.railBeams[i].life -= dt;
            if (this.railBeams[i].life <= 0) this.railBeams.splice(i, 1);
        }
        for (const s of this.squad) {
            const spr = Math.exp(-15 * dt);
            s.scaleX = 1 + ((s.scaleX || 1) - 1) * spr;
            s.scaleY = 1 + ((s.scaleY || 1) - 1) * spr;
            if (s.hitFlash > 0) s.hitFlash = Math.max(0, s.hitFlash - dt);
            if (s.nodTimer > 0) s.nodTimer = Math.max(0, s.nodTimer - dt);
            if (s.glitchTimer > 0) s.glitchTimer = Math.max(0, s.glitchTimer - dt);
        }

        if (this.phase === "opening_crt") updateOpeningCrt(this, dt);
        else if (this.phase === "intro_radio") updateIntroRadio(this, dt);
        else if (this.phase === "sector_1" || this.phase === "sector_2" || this.phase === "sector_3") {
            updateCombatSector(this, Number(this.phase.slice(-1)), dt, input);
        } else if (this.phase === "trans_1_2" || this.phase === "trans_2_3") {
            updateMovingGroundTransition(this, dt, input);
        } else if (this.phase === "pem_flash") updatePemFlash(this, dt);
        else if (this.phase === "pem_fall") updatePemFall(this, dt);
        else if (this.phase === "pem_orbit" && !this.polarSealFired && this.songT >= SONG_CUES.polarSealAt) {
            this.polarSealFired = true;
            this.audio.playClockTick(true);
        }
        this._updateTimelineTransitions();
    }

    getUiSnapshot() {
        return buildSquadUiSnapshot(this);
    }

    render(ctx) {
        if (!ctx || this.disposed) return;
        if (this.phase === "black_gap" || this.phase === "pem_orbit" || this.phase === "space_pan" || this.phase === "shooting_star" || this.phase === "title_fade") {
            ctx.save(); ctx.imageSmoothingEnabled = false;
            if (this.phase === "black_gap") pRect(ctx, 0, 0, VIEW_W, VIEW_H, "#03050b");
            else if (this.art.octx && this.art.orbitBuf) {
                drawPemOrbitAndSpacePan(this.art.octx, this.art, this.phase, this.phaseT, this.nowSec, this.songT);
                ctx.drawImage(this.art.orbitBuf, 0, 0, VIEW_W, VIEW_H);
            } else {
                ctx.scale(2, 2);
                drawPemOrbitAndSpacePan(ctx, this.art, this.phase, this.phaseT, this.nowSec, this.songT);
            }
            ctx.restore();
            return;
        }

        const shakeX = this.shakeAmt > 0.2 ? (Math.random() - 0.5) * this.shakeAmt * 2 : 0;
        const shakeY = this.shakeAmt > 0.2 ? (Math.random() - 0.5) * this.shakeAmt * 2 : 0;
        const isEarly = this.phase === "opening_crt" || this.phase === "intro_radio" || this.phase === "sector_1";
        const secCfg = isEarly ? SECTOR_CONFIG[1] : (this.phase === "sector_2" || this.phase === "trans_1_2" ? SECTOR_CONFIG[2] : SECTOR_CONFIG[3]);
        const bunkerPulse = this.phase === "pem_flash"
            ? Math.min(1, 0.45 + ((this.songT - SONG_CUES.pemFlashStart) / Math.max(0.1, CINEMATIC_TIMING.pemFlashDur)) * 0.9)
            : (this.phase === "pem_fall" ? 1 : (this.phase === "sector_2" ? Math.max(this.s2BeaconBurst, secCfg.bunkerRedPulse * 0.5) : secCfg.bunkerRedPulse));
        const warmthTint = this.songT < 60.5 ? 1 : (this.songT < 71.5 ? Math.max(0, 1 - (this.songT - 60.5) / 11.0) : 0);
        const coldDesat = this.songT >= 71.5 && this.songT < 123.0 ? Math.min(1, (this.songT - 71.5) / 4.0) : 0;

        const warpZ = this.phase === "trans_1_2"
            ? 1 + this.warpNorm * 0.055
            : (this.retreatActive ? 1 + (this.retreatNorm || 0) * 0.072 : 1);
        ctx.save();
        if (warpZ > 1.001) {
            ctx.translate(VIEW_W * 0.5 + shakeX * 0.55, VIEW_H * 0.5 + shakeY * 0.55);
            ctx.scale(warpZ, warpZ);
            ctx.translate(-VIEW_W * 0.5, -VIEW_H * 0.5);
        }

        this.art.drawLunarEnvironment(ctx, {
            scrollX: this.scrollX, bunkerScale: secCfg.bunkerScale, bunkerRedPulse: bunkerPulse,
            pemFlashTint: this.pemFlashRed, warmthTint, coldDesat,
            openingDark: this.phase === "opening_crt" ? this.openingVeil : 0, shakeX, shakeY
        }, this.nowSec);

        for (const s of this.squad) {
            this.art.drawFlashlightCone(ctx, s, s.corruptAmt > 0.25 && Math.sin(this.nowSec * 32 + s.hoverPhase) > 0 ? 1 : this.pemFlashRed);
        }
        if (this.phase === "trans_1_2" || this.phase === "trans_2_3") {
            this.art.drawHyperSpeedFx(ctx, this.squad, this.warpNorm, this.warpBrakeActive, this.nowSec, 1, 0);
        } else if (this.retreatActive && (this.retreatNorm || 0) > 0.04) {
            this.art.drawHyperSpeedFx(ctx, this.squad, this.retreatNorm, false, this.nowSec, -1, this.pemFlashRed);
        }
        for (const e of this.enemies) this.art.drawAndroid(ctx, e, this.nowSec);
        for (const s of this.squad) this.art.drawSquadShip(ctx, s, this.nowSec, { redBlast: this.pemFlashRed });
        this.art.drawRailBeams(ctx, this.railBeams);
        this.art.drawSquadBullets(ctx, this.bullets, this.nowSec);
        this.art.drawEffects(ctx, this.particles, this.rings);
        ctx.restore();

        if (this.phase === "pem_fall" && this.pemWaveX > -220) {
            this.art.drawPemWaveWall(ctx, this.pemWaveX, this.squad, this.nowSec);
        }
        if (this.pemFlashWhite > 0.04) {
            ctx.save(); ctx.globalAlpha = Math.min(0.92, this.pemFlashWhite);
            pRect(ctx, 0, 0, VIEW_W, VIEW_H, PALETTE.pemWhite); ctx.restore();
        }
        if (this.pemFadeBlack > 0.01) {
            ctx.save(); ctx.globalAlpha = Math.min(1, this.pemFadeBlack);
            pRect(ctx, 0, 0, VIEW_W, VIEW_H, "#03050b"); ctx.restore();
        }
    }
}

export function createSquadPrologue(opts) {
    return new SquadPrologue(opts);
}
