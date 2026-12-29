// APHYN LIES — Adaptive Orchestral-Electronic Audio Engine v2.0
// Upgrades:
//   - Sample-accurate Web Audio Lookahead Scheduler (ctx.currentTime hardware clock -> ZERO jitter/drift!)
//   - 64-step (8-bar A/B section) multi-stem vertical remixing (stemA / stemB / stemC)
//   - Stereo Concert Reverb + Master Dynamics Compressor + Voice Ducking + Brief Impact Ducking
//   - Modular layered SFX & formant vocal synthesis under ./audio/

import { ADAPTIVE_SCORES, m2f } from "../data/music-scores.js";
import {
    playPianoAt, playStringsAt, playCelestaAt, playPizzicatoAt,
    playChoirPadAt, playAcousticBassAt, playViolinLeadAt, playPercAt
} from "./audio/instruments.js";
import { playActionSfx, playFormantVoiceBlip, playDroneSpeechBlip } from "./audio/sfx.js";
import {
    syncTimelineVolume, setTimelineDuck, preloadTimelineTrack, playTimelineTrack,
    seekTimelineTrack, getTimelineTime, stopTimelineTrack,
    preloadVoiceClips, stopVoiceClip, stopVocalReaction, playRadioClick, playVoiceClip, playVocalReaction
} from "./audio/media-playback.js";
import {
    syncSpecialVolume, preloadSpecialTrack, playSpecialTrack, stopSpecialTrack,
    setSpecialMusicFilter, setSpecialMusicGain, fadeStopSpecialTrack, getSpecialMusicTime
} from "./audio/special-music.js";
import { PrologueAudioFx } from "./audio/prologue-fx.js";

const UNIQUE_BGM = {
    menu_calm:    { src: "assets/audio/bgm/unique/menu_calm.mp3",    startAt: 6,  gain: 0.72, fadeSec: 0.9 },
    menu_intense: { src: "assets/audio/bgm/unique/menu_intense.mp3", startAt: 22, gain: 0.78, fadeSec: 0.45 },
    refugio:      { src: "assets/audio/bgm/unique/refugio.mp3",      startAt: 8,  gain: 0.66, fadeSec: 1.0 },
    invernadero:  { src: "assets/audio/bgm/unique/invernadero.mp3",  startAt: 10, gain: 0.68, fadeSec: 1.1 },
    pasillo:      { src: "assets/audio/bgm/unique/pasillo.mp3",      startAt: 4,  gain: 0.64, fadeSec: 0.8 },
    combat:       { src: "assets/audio/bgm/unique/combat.mp3",       startAt: 16, gain: 0.72, fadeSec: 0.65 },
    boss:         { src: "assets/audio/bgm/unique/boss.mp3",         startAt: 12, gain: 0.80, fadeSec: 0.55 },
    victory:      { src: "assets/audio/bgm/unique/victory.mp3",      startAt: 4,  gain: 0.74, fadeSec: 1.0 }
};

// Lookahead Scheduler constants (Chris Wilson Web Audio best practice)
const LOOKAHEAD_MS = 25;
const SCHEDULE_AHEAD_SEC = 0.12;

export class GameAudio {
    constructor() {
        this.ctx = null;
        this.masterGain = null;
        this.compressor = null;
        this.musicBus = null;
        this.musicDuckGain = null;
        this.sfxBus = null;
        this.voiceBus = null;
        this.reverbNode = null;
        this.reverbWetGain = null;

        this.stemGains = { a: null, b: null, c: null };
        this.stemTargets = { a: 1.0, b: 0.0001, c: 0.0001 };

        this.enabled = true;
        this.focusMuted = false;
        this._specialPausedByFocus = false;
        this.volume = 0.55;
        this.musicVolume = 0.78;
        this.sfxVolume = 0.88;
        this.voiceVolume = 0.90;
        this._musicDuckFactor = 1.0;
        this.uniqueBgmEnabled = false;

        this.currentKey = "";
        this.currentUniqueKey = "";
        this.menuIntense = false;
        this.tempoMult = 1.0;

        // Hardware-clock lookahead scheduler state
        this.stepIdx = 0;
        this.loopCycle = 0;
        this.nextNoteTime = 0;
        this.schedulerInterval = null;

        this.bgmAudio = null;
        this.bgmTrackGain = 0.7;
        this.specialAudio = null;
        this.specialBaseVol = 0.56;
        this.specialGainMult = 1.0;
        this._specialSrc = "";
        this._specialFilter = null;
        this._specialGain = null;
        this._specialPreload = null;
        this._specialFadeTimer = null;
        this.timelineAudio = null;
        this.timelineBaseVol = 0.85;
        this.timelineDuckMult = 1.0;
        this.timelineDuckTarget = 1.0;
        this._timelineDuckTimer = null;
        this._timelinePreload = null;
        this.fadeIntervals = new Set();
        this._lastVoiceMs = 0;
        this._voiceCache = new Map();
        this._activeVoice = null;
        this._pickupCombo = 0;
        this._lastPickupMs = 0;
    }

    bumpPickupCombo() {
        const now = performance.now();
        if (this._lastPickupMs > 0 && now - this._lastPickupMs < 680) this._pickupCombo = Math.min(10, this._pickupCombo + 1);
        else this._pickupCombo = 0;
        this._lastPickupMs = now;
        return this._pickupCombo;
    }

    // Brief duck on huge explosions / crits / hurt so impacts punch cleanly through the mix
    duckBrief(musicLevel = 0.55, holdSec = 0.28) {
        if (!this.ctx || !this.musicDuckGain) return;
        const now = this.ctx.currentTime;
        const g = this.musicDuckGain.gain;
        g.cancelScheduledValues(now);
        g.setTargetAtTime(Math.max(0.15, Math.min(1.0, musicLevel)), now, 0.015);
        g.setTargetAtTime(1.0, now + Math.max(0.06, holdSec), 0.14);
    }

    setVolume(val) {
        this.volume = Math.max(0, Math.min(1, Number(val)));
        if (this.masterGain && this.ctx) {
            this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
        }
        if (this.bgmAudio && !this.bgmAudio._fadingOut) {
            this.bgmAudio.volume = Math.max(0, Math.min(1, this.volume * this.musicVolume * this.bgmTrackGain));
        }
        if (this.specialAudio) {
            syncSpecialVolume(this);
        }
        this._syncTimelineVolume();
    }

    setMusicVolume(val) {
        const num = Number(val);
        this.musicVolume = Math.max(0, Math.min(1, Number.isFinite(num) ? num : 0.78));
        if (this.musicBus && this.ctx) {
            this.musicBus.gain.setTargetAtTime(0.80 * this.musicVolume * (this._musicDuckFactor ?? 1), this.ctx.currentTime, 0.05);
        }
        if (this.bgmAudio && !this.bgmAudio._fadingOut) {
            this.bgmAudio.volume = Math.max(0, Math.min(1, this.volume * this.musicVolume * this.bgmTrackGain));
        }
        if (this.specialAudio) {
            syncSpecialVolume(this);
        }
        this._syncTimelineVolume();
    }

    setSfxVolume(val) {
        const num = Number(val);
        this.sfxVolume = Math.max(0, Math.min(1, Number.isFinite(num) ? num : 0.88));
        if (this.sfxBus && this.ctx) {
            this.sfxBus.gain.setTargetAtTime(0.90 * this.sfxVolume, this.ctx.currentTime, 0.04);
        }
    }

    setVoiceVolume(val) {
        const num = Number(val);
        this.voiceVolume = Math.max(0, Math.min(1, Number.isFinite(num) ? num : 0.90));
        if (this.voiceBus && this.ctx) {
            this.voiceBus.gain.setTargetAtTime(1.0 * this.voiceVolume, this.ctx.currentTime, 0.04);
        }
    }

    setUniqueBgm(enabled, applyImmediately = true) {
        this.uniqueBgmEnabled = Boolean(enabled);
        if (!applyImmediately) return;
        const key = this.currentKey;
        if (!key) return;
        if (this.uniqueBgmEnabled) {
            this.stopSequencer();
            this.startUniqueTrack(this.resolveUniqueKey(key, this.menuIntense), 0.45);
        } else {
            this.stopUniqueBgm(0.35);
            if (this.enabled && !this.specialAudio) {
                this.unlock();
                this.startSequencer();
            }
        }
    }

    resolveUniqueKey(key, intense = null) {
        if (key === "menu") {
            const useIntense = intense !== null ? intense : this.menuIntense;
            return useIntense ? "menu_intense" : "menu_calm";
        }
        if (key.startsWith("combat") || key === "miniboss" || key === "minigame") return "combat";
        return UNIQUE_BGM[key] ? key : "refugio";
    }

    createReverbImpulse(ctx, seconds = 2.3, decay = 2.6) {
        const rate = ctx.sampleRate;
        const len = Math.floor(rate * seconds);
        const buf = ctx.createBuffer(2, len, rate);
        for (let ch = 0; ch < 2; ch++) {
            const data = buf.getChannelData(ch);
            let lp = 0;
            for (let i = 0; i < len; i++) {
                const env = Math.pow(1 - i / len, decay);
                const white = Math.random() * 2 - 1;
                lp = lp * 0.72 + white * 0.28;
                data[i] = lp * env * 0.65;
            }
        }
        return buf;
    }

    unlock() {
        if (!this.ctx) {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) return;
            this.ctx = new AC();

            this.compressor = this.ctx.createDynamicsCompressor();
            this.compressor.threshold.value = -14;
            this.compressor.knee.value = 18;
            this.compressor.ratio.value = 4;
            this.compressor.attack.value = 0.006;
            this.compressor.release.value = 0.16;

            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.value = this.volume;
            this.compressor.connect(this.masterGain);
            this.masterGain.connect(this.ctx.destination);

            this.voiceBus = this.ctx.createGain();
            this.voiceBus.gain.value = 1.0 * this.voiceVolume;
            this.voiceBus.connect(this.compressor);

            this.sfxBus = this.ctx.createGain();
            this.sfxBus.gain.value = 0.90 * this.sfxVolume;
            this.sfxBus.connect(this.compressor);

            this.musicDuckGain = this.ctx.createGain();
            this.musicDuckGain.gain.value = 1.0;
            this.musicDuckGain.connect(this.compressor);

            this.musicBus = this.ctx.createGain();
            this.musicBus.gain.value = 0.80 * this.musicVolume;
            this.musicBus.connect(this.musicDuckGain);

            this.reverbNode = this.ctx.createConvolver();
            this.reverbNode.buffer = this.createReverbImpulse(this.ctx, 2.3, 2.5);
            this.reverbWetGain = this.ctx.createGain();
            this.reverbWetGain.gain.value = 0.40;
            this.musicBus.connect(this.reverbNode);
            this.reverbNode.connect(this.reverbWetGain);
            this.reverbWetGain.connect(this.musicDuckGain);

            for (const k of ["a", "b", "c"]) {
                const g = this.ctx.createGain();
                g.gain.value = this.stemTargets[k];
                g.connect(this.musicBus);
                this.stemGains[k] = g;
            }
        }
        if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
        if (this.enabled) {
            if (this.uniqueBgmEnabled) {
                if (this.bgmAudio && this.bgmAudio.paused) this.bgmAudio.play().catch(() => {});
                else if (this.currentKey && !this.bgmAudio) {
                    const k = this.currentKey;
                    this.currentKey = "";
                    this.playBgm(k, { intense: k === "menu" ? this.menuIntense : null });
                }
            } else if (this.currentKey && !this.schedulerInterval && !this.specialAudio) {
                this.startSequencer();
            }
        }
    }

    setMusicStems({ a = null, b = null, c = null, tempoMult = null, rampSec = 0.42 } = {}) {
        const updateStem = (k, val) => {
            if (val === null || val === undefined) return;
            const clamped = Math.max(0.0001, Math.min(1.25, val));
            this.stemTargets[k] = clamped;
            if (this.ctx && this.stemGains[k]) {
                const now = this.ctx.currentTime;
                this.stemGains[k].gain.cancelScheduledValues(now);
                this.stemGains[k].gain.setTargetAtTime(clamped, now, Math.max(0.06, rampSec * 0.35));
            }
        };
        updateStem("a", a);
        updateStem("b", b);
        updateStem("c", c);
        if (typeof tempoMult === "number" && Number.isFinite(tempoMult)) {
            this.tempoMult = Math.max(0.75, Math.min(1.35, tempoMult));
        }
    }

    setVoiceDucking(active, strong = false) {
        this._musicDuckFactor = active ? (strong ? 0.42 : 0.78) : 1.0;
        if (this.ctx && this.musicBus) {
            const target = 0.80 * this.musicVolume * this._musicDuckFactor;
            this.musicBus.gain.setTargetAtTime(target, this.ctx.currentTime, active && strong ? 0.08 : 0.12);
        }
        this._setTimelineDuck(active ? (strong ? 0.44 : 0.68) : 1.0);
        if (this.specialAudio && !this.specialAudio._usingWebAudio) syncSpecialVolume(this);
    }

    _syncTimelineVolume() { syncTimelineVolume(this); }
    _setTimelineDuck(target) { setTimelineDuck(this, target); }
    preloadTimelineTrack(src) { preloadTimelineTrack(this, src); }
    playTimelineTrack(src, opts = {}) { playTimelineTrack(this, src, opts); }
    seekTimelineTrack(sec) { seekTimelineTrack(this, sec); }
    getTimelineTime() { return getTimelineTime(this); }
    stopTimelineTrack(fadeSec = 0.25) { stopTimelineTrack(this, fadeSec); }

    setMenuIntensity(intense, rampSec = 0.35) {
        const changed = this.menuIntense !== Boolean(intense);
        this.menuIntense = Boolean(intense);
        this.setMusicStems({
            a: this.menuIntense ? 0.72 : 1.0,
            b: this.menuIntense ? 1.0 : 0.0001,
            c: 0.0001,
            tempoMult: 1.0,
            rampSec
        });
        if (this.uniqueBgmEnabled && this.currentKey === "menu" && changed) {
            this.startUniqueTrack(this.menuIntense ? "menu_intense" : "menu_calm", rampSec);
        }
    }

    setFocusMuted(muted) {
        const next = Boolean(muted);
        if (this.focusMuted === next) return;
        this.focusMuted = next;

        if (next) {
            this.stopSequencer();
            if (this.specialAudio && !this.specialAudio.paused) {
                this._specialPausedByFocus = true;
                this.specialAudio.pause();
            }
            if (this.bgmAudio && !this.bgmAudio.paused) this.bgmAudio.pause();
            if (this.timelineAudio && !this.timelineAudio.paused) {
                this._timelinePausedByFocus = true;
                this.timelineAudio.pause();
            }
            if (this.ctx) {
                if (this.masterGain) this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.015);
                if (this.ctx.state === "running") this.ctx.suspend().catch(() => {});
            }
        } else {
            if (this.ctx) {
                if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
                if (this.masterGain) this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.04);
            }
            if (!this.enabled) return;
            if (this._timelinePausedByFocus && this.timelineAudio && !this.timelineAudio._fadingOut) {
                this._timelinePausedByFocus = false;
                this._syncTimelineVolume();
                this.timelineAudio.play().catch(() => {});
            } else if (this._specialPausedByFocus && this.specialAudio) {
                this._specialPausedByFocus = false;
                this.specialAudio.play().catch(() => {});
            } else if (this.uniqueBgmEnabled && this.bgmAudio && !this.bgmAudio._fadingOut) {
                this.bgmAudio.play().catch(() => {});
            } else if (!this.uniqueBgmEnabled && this.currentKey && !this.specialAudio) {
                this.startSequencer();
            }
        }
    }

    toggle() {
        this.enabled = !this.enabled;
        if (!this.enabled) {
            this.stopSequencer();
            if (this.specialAudio) this.specialAudio.pause();
            if (this.bgmAudio) this.bgmAudio.pause();
            if (this.timelineAudio) this.timelineAudio.pause();
        } else {
            this.unlock();
            if (this.timelineAudio && !this.timelineAudio._fadingOut) {
                this._syncTimelineVolume();
                this.timelineAudio.play().catch(() => {});
            } else if (this.uniqueBgmEnabled) {
                if (this.bgmAudio) this.bgmAudio.play().catch(() => {});
                else if (this.currentKey) {
                    const k = this.currentKey;
                    this.currentKey = "";
                    this.playBgm(k, { intense: k === "menu" ? this.menuIntense : null });
                }
            } else if (this.currentKey && !this.specialAudio) {
                this.startSequencer();
            }
        }
        return this.enabled;
    }

    fadeAudio(audioEl, fromVol, toVol, durationSec, onDone = null) {
        if (!audioEl) { onDone?.(); return; }
        const steps = Math.max(4, Math.round(durationSec * 30));
        let cur = 0;
        audioEl.volume = Math.max(0, Math.min(1, fromVol));
        const iv = setInterval(() => {
            cur++;
            const t = Math.min(1, cur / steps);
            try { audioEl.volume = Math.max(0, Math.min(1, fromVol + (toVol - fromVol) * t)); } catch {}
            if (t >= 1) {
                clearInterval(iv);
                this.fadeIntervals.delete(iv);
                onDone?.();
            }
        }, Math.max(16, Math.round((durationSec * 1000) / steps)));
        this.fadeIntervals.add(iv);
    }

    stopUniqueBgm(fadeSec = 0.35) {
        if (!this.bgmAudio) return;
        const old = this.bgmAudio;
        old._fadingOut = true;
        this.bgmAudio = null;
        this.currentUniqueKey = "";
        this.fadeAudio(old, old.volume, 0, Math.max(0.08, fadeSec), () => {
            try { old.pause(); old.src = ""; } catch {}
        });
    }

    startUniqueTrack(uniqueKey, customFadeSec = null) {
        const cfg = UNIQUE_BGM[uniqueKey] || UNIQUE_BGM.refugio;
        if (!cfg) return;
        if (this.currentUniqueKey === uniqueKey && this.bgmAudio && !this.bgmAudio._fadingOut) {
            if (this.enabled && this.bgmAudio.paused) this.bgmAudio.play().catch(() => {});
            return;
        }
        const fade = customFadeSec !== null ? customFadeSec : (cfg.fadeSec || 0.7);
        this.stopUniqueBgm(Math.min(0.8, fade));
        this.stopSequencer();

        const el = new Audio(cfg.src);
        el.loop = true;
        el.preload = "auto";
        el.volume = 0;
        const targetVol = Math.max(0, Math.min(1, this.volume * (cfg.gain || 0.7)));
        this.bgmAudio = el;
        this.bgmTrackGain = cfg.gain || 0.7;
        this.currentUniqueKey = uniqueKey;

        el.addEventListener("loadedmetadata", () => {
            if (cfg.startAt > 0 && Number.isFinite(el.duration) && el.duration > cfg.startAt + 5) {
                try { el.currentTime = cfg.startAt; } catch {}
            }
        }, { once: true });

        if (this.enabled) {
            el.play().then(() => {
                if (this.bgmAudio === el) this.fadeAudio(el, 0, targetVol, fade);
            }).catch(() => {});
        }
    }

    playBgm(key, opts = {}) {
        const scoreKey = ADAPTIVE_SCORES[key] ? key : (key === "combat" ? "combat_f1" : "refugio");
        if (this.specialAudio) {
            stopSpecialTrack(this);
        }
        if (scoreKey === "menu" && typeof opts.intense === "boolean") {
            this.menuIntense = opts.intense;
        }

        const isSame = this.currentKey === scoreKey;
        this.currentKey = scoreKey;

        if (scoreKey === "menu") {
            this.setMusicStems({ a: this.menuIntense ? 0.72 : 1.0, b: this.menuIntense ? 1.0 : 0.0001, c: 0.0001, tempoMult: 1.0, rampSec: 0.3 });
        } else if (scoreKey.startsWith("combat") || scoreKey === "miniboss" || scoreKey === "minigame" || scoreKey === "boss") {
            this.setMusicStems({ a: 0.85, b: 1.0, c: 0.0001, tempoMult: 1.0, rampSec: 0.35 });
        } else if (scoreKey === "victory") {
            this.setMusicStems({ a: 1.0, b: 0.60, c: 0.0001, tempoMult: 1.0, rampSec: 0.45 });
        } else {
            this.setMusicStems({ a: 1.0, b: 0.0001, c: 0.0001, tempoMult: 1.0, rampSec: 0.45 });
        }

        const score = ADAPTIVE_SCORES[scoreKey];
        if (this.reverbWetGain && this.ctx && score) {
            this.reverbWetGain.gain.setTargetAtTime(score.reverbWet ?? 0.40, this.ctx.currentTime, 0.25);
        }

        if (this.uniqueBgmEnabled) {
            this.startUniqueTrack(this.resolveUniqueKey(scoreKey, scoreKey === "menu" ? this.menuIntense : null));
            return;
        }

        this.stopUniqueBgm(0.25);
        if (!isSame && !opts.keepPhase) {
            this.stepIdx = 0;
            this.loopCycle = 0;
        }
        if (!this.enabled) return;
        this.unlock();
        if (!this.schedulerInterval) this.startSequencer();
    }

    preloadSpecialTrack(src) { preloadSpecialTrack(this, src); }
    playSpecialTrack(src, vol = 0.52, opts = {}) { playSpecialTrack(this, src, vol, opts); }
    stopSpecialTrack() { stopSpecialTrack(this); }
    setSpecialMusicFilter(hz, rampSec = 0.35) { setSpecialMusicFilter(this, hz, rampSec); }
    setSpecialMusicGain(mult, rampSec = 0.35) { setSpecialMusicGain(this, mult, rampSec); }
    fadeStopSpecialTrack(fadeSec = 0.9, endFilterHz = 220) { fadeStopSpecialTrack(this, fadeSec, endFilterHz); }
    getSpecialMusicTime() { return getSpecialMusicTime(this); }

    stopSequencer() {
        if (this.schedulerInterval) {
            clearInterval(this.schedulerInterval);
            this.schedulerInterval = null;
        }
    }

    // Hardware-clock Lookahead Scheduler (zero JS timer jitter!)
    startSequencer() {
        this.stopSequencer();
        if (!this.enabled || this.focusMuted || this.uniqueBgmEnabled || !this.currentKey || this.specialAudio) return;

        if (this.ctx) this.nextNoteTime = Math.max(this.ctx.currentTime + 0.04, this.nextNoteTime || 0);

        this.schedulerInterval = setInterval(() => {
            if (!this.enabled || this.focusMuted || this.uniqueBgmEnabled || this.specialAudio || !this.currentKey) {
                this.stopSequencer();
                return;
            }
            if (!this.ctx || this.ctx.state !== "running") return;

            // Resync cleanly if tab stalled far behind hardware clock
            if (this.nextNoteTime < this.ctx.currentTime - 0.15) {
                this.nextNoteTime = this.ctx.currentTime + 0.04;
            }

            while (this.nextNoteTime < this.ctx.currentTime + SCHEDULE_AHEAD_SEC) {
                const score = ADAPTIVE_SCORES[this.currentKey] || ADAPTIVE_SCORES.refugio;
                const stepSec = 60 / (score.bpm * this.tempoMult) / 2;
                const swingOff = (score.swing && (this.stepIdx & 1) === 1) ? (stepSec * score.swing) : 0;

                this.renderStep(score, this.stepIdx, stepSec, this.nextNoteTime + swingOff);
                this.nextNoteTime += Math.max(0.09, stepSec);
                const nextIdx = (this.stepIdx + 1) % score.len;
                if (nextIdx === 0) this.loopCycle = ((this.loopCycle || 0) + 1) % 4;
                this.stepIdx = nextIdx;
            }
        }, LOOKAHEAD_MS);
    }

    renderStep(score, idx, stepSec, atTime) {
        const ctx = this.ctx;
        if (!ctx) return;

        const useAltCycle = ((this.loopCycle || 0) % 2 === 1);
        const chordBank = (useAltCycle && score.altChords?.length) ? score.altChords : score.chords;
        const bassBank = (useAltCycle && score.altBass?.length) ? score.altBass : score.bass;
        const barIdx = Math.floor(idx / 8) % chordBank.length;
        const isBarStart = (idx % 8 === 0);
        const chord = chordBank[barIdx];
        const bassMidi = bassBank[barIdx];
        // Subtle organic phrase breathing (downbeats slightly stronger + slow dynamic swell over loop cycles)
        const cycleWave = 0.96 + Math.sin(((this.loopCycle || 0) * 0.5 + idx / 64) * Math.PI) * 0.08;
        const accent = (isBarStart ? 1.10 : ((idx % 4 === 0) ? 1.0 : ((idx & 1) === 0 ? 0.94 : 0.85))) * cycleWave;

        const playStemLayer = (layer, dest, isBar, stemTag) => {
            if (!layer || !dest) return;
            if (isBar && layer.strings && chord) {
                playStringsAt(ctx, chord, stepSec * 8.2, 0.056, dest, atTime);
            }
            if (layer.piano && layer.piano[idx]) {
                playPianoAt(ctx, m2f(layer.piano[idx]), stepSec * 2.6, 0.105 * accent, dest, atTime, true, -0.14);
            }
            if (layer.arp && layer.arp[idx]) {
                const pan = Math.sin(idx * 0.7) * 0.32;
                playPianoAt(ctx, m2f(layer.arp[idx]), stepSec * 1.45, 0.050 * accent, dest, atTime, false, pan);
            }
            if (layer.celesta && layer.celesta[idx]) {
                const pan = Math.cos(idx * 0.55) * 0.38;
                const octaveLift = (stemTag === "a" && (this.loopCycle || 0) >= 2 && idx % 16 === 0) ? 12 : 0;
                playCelestaAt(ctx, m2f(layer.celesta[idx] + octaveLift), stepSec * 2.8, 0.056 * accent, dest, atTime, pan);
            }
            if (layer.pizz && layer.pizz[idx]) {
                playPizzicatoAt(ctx, m2f(layer.pizz[idx]), stepSec * 0.9, 0.074 * accent, dest, atTime, 0.22);
            }
            if (layer.choir && layer.choir[idx]) {
                playChoirPadAt(ctx, m2f(layer.choir[idx]), stepSec * 4.6, 0.068, dest, atTime);
            }
            const leadArr = (stemTag === "b" && useAltCycle && score.altLead?.length) ? score.altLead : layer.lead;
            if (leadArr && leadArr[idx]) {
                const pan = Math.sin(idx * 0.24) * 0.18;
                playViolinLeadAt(ctx, m2f(leadArr[idx]), stepSec * 3.8, 0.064 * accent, dest, atTime, pan);
            }
            if (layer.kick && layer.kick[idx]) {
                playPercAt(ctx, "kick", 0.14 * accent, dest, atTime);
            }
            if (layer.taiko && layer.taiko[idx]) {
                playPercAt(ctx, "taiko", 0.13 * accent, dest, atTime);
            }
            if (layer.snare && layer.snare[idx]) {
                playPercAt(ctx, "snare", 0.056 * accent, dest, atTime);
            }
            if (layer.openHat && layer.openHat[idx]) {
                playPercAt(ctx, "openHat", 0.028 * accent, dest, atTime);
            } else if (layer.hat && layer.hat[idx]) {
                playPercAt(ctx, "hat", 0.021 * accent, dest, atTime);
            }
        };

        if (isBarStart && bassMidi && this.stemGains.a) {
            playAcousticBassAt(ctx, m2f(bassMidi), stepSec * 7.6, 0.115, this.musicBus, atTime);
        } else if (idx % 8 === 4 && bassMidi && this.stemGains.b && this.stemTargets.b > 0.25) {
            playAcousticBassAt(ctx, m2f(bassMidi + 12), stepSec * 2.2, 0.054, this.stemGains.b, atTime);
        }

        playStemLayer(score.stemA, this.stemGains.a, isBarStart, "a");
        playStemLayer(score.stemB, this.stemGains.b, isBarStart, "b");
        playStemLayer(score.stemC, this.stemGains.c, isBarStart, "c");
    }

    // ================= TONE / NOISE / SFX / FORMANT VOICE =================

    tone(freq, dur, wave = "triangle", vol = 0.06, slideTo = null, dest = null) {
        if (!this.enabled || !this.ctx || !this.sfxBus) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = wave;
        osc.frequency.setValueAtTime(freq, now);
        if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), now + dur);

        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(vol, now + 0.009);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

        osc.connect(g);
        g.connect(dest || this.sfxBus);
        osc.start(now);
        osc.stop(now + dur + 0.02);
    }

    noise(dur, vol = 0.06, filterHz = 1200, dest = null, filterType = "lowpass") {
        if (!this.enabled || !this.ctx || !this.sfxBus) return;
        const bufSize = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
        const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;

        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const filt = this.ctx.createBiquadFilter();
        filt.type = filterType;
        filt.frequency.value = filterHz;
        const g = this.ctx.createGain();
        const now = this.ctx.currentTime;
        g.gain.setValueAtTime(vol, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

        src.connect(filt);
        filt.connect(g);
        g.connect(dest || this.sfxBus);
        src.start(now);
    }

    playSfx(name, opts = {}) {
        if (!this.enabled) return;
        this.unlock();
        playActionSfx(this, name, opts);
    }

    // Plays an external one-shot impact clip (e.g. boom.mp3) over BGM without interrupting music!
    playOneShot(src, volMult = 1.0) {
        if (!this.enabled || !src || typeof Audio === "undefined") return null;
        try {
            const clip = new Audio(src);
            clip.volume = Math.max(0, Math.min(1, this.volume * volMult));
            clip.preload = "auto";
            clip.play().catch(() => {});
            return clip;
        } catch {
            return null;
        }
    }

    beep(freq = 620, dur = 0.045, wave = "triangle", vol = 0.035) {
        this.unlock();
        this.tone(freq, dur, wave, vol);
    }

    preloadVoiceClips(srcs = []) { preloadVoiceClips(this, srcs); }
    stopVoiceClip() { stopVoiceClip(this); }
    stopVocalReaction() { stopVocalReaction(this); }
    _playRadioClick(isOpen = true) { playRadioClick(this, isOpen); }
    playVoiceClip(src, opts = {}) { return playVoiceClip(this, src, opts); }
    playVocalReaction(src, opts = {}) { return playVocalReaction(this, src, opts); }
    get prologueFx() {
        if (!this._prologueFx) this._prologueFx = new PrologueAudioFx(this);
        return this._prologueFx;
    }

    playDroneBlip(char, speaker = "UNIDAD 02", info = {}) {
        if (!this.enabled || !char) return;
        const isPunct = "?!¿¡.,;:…—".includes(char);
        const nowMs = performance.now();
        if (!isPunct && this._lastVoiceMs && nowMs - this._lastVoiceMs < 40) return;
        this.unlock();
        if (!this.ctx || !this.voiceBus) return;
        this._lastVoiceMs = nowMs;
        playDroneSpeechBlip(this, char, speaker, info);
    }

    playVoiceBlip(char, speaker = "SAPHYNIEL", portrait = "neutral", info = {}) {
        if (!this.enabled || !char) return;
        const nowMs = performance.now();
        if (this._lastVoiceMs && nowMs - this._lastVoiceMs < 38) return;
        this.unlock();
        if (!this.ctx || !this.voiceBus) return;
        this._lastVoiceMs = nowMs;
        playFormantVoiceBlip(this, char, speaker, portrait, info);
    }
}
