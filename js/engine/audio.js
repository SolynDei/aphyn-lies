// APHYN LIES — Adaptive Orchestral-Electronic Audio Engine (NieR:Automata × Limbus Company inspired)
// Built following game-audio principles:
//   - Category Priority Buses (Voice > SFX > Music) + gentle VN voice ducking
//   - Real-time Algorithmic Stereo Concert Reverb + Master Dynamics Compressor
//   - 3 Synchronized Vertical Stems (stemA / stemB / stemC) playing simultaneously on the same beat
//   - Dynamic Tempo & Low-HP Frenetic Reactivity + Optional External Unique BGM (MP3) + Reactive Bit Voices

import { ADAPTIVE_SCORES, m2f } from "../data/music-scores.js";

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

export class GameAudio {
    constructor() {
        this.ctx = null;
        this.masterGain = null;
        this.compressor = null;
        this.musicBus = null;
        this.sfxBus = null;
        this.voiceBus = null;
        this.reverbNode = null;
        this.reverbWetGain = null;

        // 3 Synchronized Vertical Stems (beat-locked vertical remixing!)
        this.stemGains = { a: null, b: null, c: null };
        this.stemTargets = { a: 1.0, b: 0.0001, c: 0.0001 };

        this.enabled = true;
        this.focusMuted = false;
        this._specialPausedByFocus = false;
        this.volume = 0.55;
        this.uniqueBgmEnabled = false; // Default: lush adaptive orchestral synth!

        this.currentKey = "";
        this.currentUniqueKey = "";
        this.menuIntense = false;
        this.tempoMult = 1.0;

        this.stepIdx = 0;
        this.nextStepTimeout = null;
        this.bgmAudio = null;
        this.bgmTrackGain = 0.7;
        this.specialAudio = null;
        this.fadeIntervals = new Set();
        this._lastVoiceMs = 0;
    }

    setVolume(val) {
        this.volume = Math.max(0, Math.min(1, Number(val)));
        if (this.masterGain && this.ctx) {
            this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
        }
        if (this.bgmAudio && !this.bgmAudio._fadingOut) {
            this.bgmAudio.volume = Math.max(0, Math.min(1, this.volume * this.bgmTrackGain));
        }
        if (this.specialAudio) {
            this.specialAudio.volume = Math.max(0, Math.min(1, this.volume * 0.85));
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

    // Build a smooth stereo algorithmic concert-hall reverb impulse response (2.3s)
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
                lp = lp * 0.72 + white * 0.28; // warm concert hall damping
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

            // Master bus with gentle dynamics compressor (never clips!)
            this.compressor = this.ctx.createDynamicsCompressor();
            this.compressor.threshold.value = -14;
            this.compressor.knee.value = 18;
            this.compressor.ratio.value = 4;
            this.compressor.attack.value = 0.008;
            this.compressor.release.value = 0.18;

            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.value = this.volume;
            this.compressor.connect(this.masterGain);
            this.masterGain.connect(this.ctx.destination);

            // Category buses (Priority: Voice > SFX > Music)
            this.voiceBus = this.ctx.createGain();
            this.voiceBus.gain.value = 1.0;
            this.voiceBus.connect(this.compressor);

            this.sfxBus = this.ctx.createGain();
            this.sfxBus.gain.value = 0.88;
            this.sfxBus.connect(this.compressor);

            this.musicBus = this.ctx.createGain();
            this.musicBus.gain.value = 0.82;
            this.musicBus.connect(this.compressor);

            // Lush stereo concert reverb send on Music Bus
            this.reverbNode = this.ctx.createConvolver();
            this.reverbNode.buffer = this.createReverbImpulse(this.ctx, 2.2, 2.5);
            this.reverbWetGain = this.ctx.createGain();
            this.reverbWetGain.gain.value = 0.38;
            this.musicBus.connect(this.reverbNode);
            this.reverbNode.connect(this.reverbWetGain);
            this.reverbWetGain.connect(this.compressor);

            // 3 Synchronized Vertical Stems (A, B, C)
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
            } else if (this.currentKey && !this.nextStepTimeout && !this.specialAudio) {
                this.startSequencer();
            }
        }
    }

    // Smoothly crossfade the 3 synchronized stems (a, b, c) and optional tempo multiplier!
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

    // Gentle ducking when VN dialogue is speaking (from game-audio Priority Hierarchy!)
    setVoiceDucking(active) {
        if (!this.ctx || !this.musicBus) return;
        const target = active ? 0.66 : 0.82;
        this.musicBus.gain.setTargetAtTime(target, this.ctx.currentTime, 0.14);
    }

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
            if (this.bgmAudio && !this.bgmAudio.paused) {
                this.bgmAudio.pause();
            }
            if (this.ctx) {
                if (this.masterGain) {
                    this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.015);
                }
                if (this.ctx.state === "running") {
                    this.ctx.suspend().catch(() => {});
                }
            }
        } else {
            if (this.ctx) {
                if (this.ctx.state === "suspended") {
                    this.ctx.resume().catch(() => {});
                }
                if (this.masterGain) {
                    this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.04);
                }
            }
            if (!this.enabled) return;
            if (this._specialPausedByFocus && this.specialAudio) {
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
        } else {
            this.unlock();
            if (this.uniqueBgmEnabled) {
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
            this.specialAudio.pause();
            this.specialAudio = null;
        }
        if (scoreKey === "menu" && typeof opts.intense === "boolean") {
            this.menuIntense = opts.intense;
        }

        const isSame = this.currentKey === scoreKey;
        this.currentKey = scoreKey;

        // Default stem mix per scene
        if (scoreKey === "menu") {
            this.setMusicStems({ a: this.menuIntense ? 0.72 : 1.0, b: this.menuIntense ? 1.0 : 0.0001, c: 0.0001, tempoMult: 1.0, rampSec: 0.3 });
        } else if (scoreKey.startsWith("combat") || scoreKey === "miniboss" || scoreKey === "minigame" || scoreKey === "boss") {
            this.setMusicStems({ a: 0.85, b: 1.0, c: 0.0001, tempoMult: 1.0, rampSec: 0.35 });
        } else {
            this.setMusicStems({ a: 1.0, b: 0.0001, c: 0.0001, tempoMult: 1.0, rampSec: 0.45 });
        }

        const score = ADAPTIVE_SCORES[scoreKey];
        if (this.reverbWetGain && this.ctx && score) {
            this.reverbWetGain.gain.setTargetAtTime(score.reverbWet ?? 0.38, this.ctx.currentTime, 0.25);
        }

        if (this.uniqueBgmEnabled) {
            this.startUniqueTrack(this.resolveUniqueKey(scoreKey, scoreKey === "menu" ? this.menuIntense : null));
            return;
        }

        this.stopUniqueBgm(0.25);
        if (!isSame) this.stepIdx = 0;
        if (!this.enabled) return;
        this.unlock();
        if (!this.nextStepTimeout) this.startSequencer();
    }

    playSpecialTrack(src, vol = 0.52) {
        this.stopSequencer();
        this.stopUniqueBgm(0.3);
        if (this.specialAudio) { this.specialAudio.pause(); this.specialAudio = null; }
        if (!this.enabled) return;
        try {
            const a = new Audio(src);
            a.loop = true;
            a.volume = Math.min(1, vol * (this.volume / 0.55));
            a.play().catch(() => {});
            this.specialAudio = a;
        } catch {}
    }

    stopSequencer() {
        if (this.nextStepTimeout) {
            clearTimeout(this.nextStepTimeout);
            this.nextStepTimeout = null;
        }
    }

    startSequencer() {
        this.stopSequencer();
        if (!this.enabled || this.focusMuted || this.uniqueBgmEnabled || !this.currentKey || this.specialAudio) return;

        const tick = () => {
            if (!this.enabled || this.focusMuted || this.uniqueBgmEnabled || this.specialAudio || !this.currentKey) {
                this.nextStepTimeout = null;
                return;
            }
            const score = ADAPTIVE_SCORES[this.currentKey] || ADAPTIVE_SCORES.refugio;
            const stepMs = (60 / (score.bpm * this.tempoMult) / 2) * 1000;
            const durSec = stepMs / 1000;

            if (this.ctx && this.ctx.state === "running") {
                this.renderStep(score, this.stepIdx, durSec);
            }
            this.stepIdx = (this.stepIdx + 1) % score.len;
            this.nextStepTimeout = setTimeout(tick, Math.max(95, stepMs));
        };
        tick();
    }

    renderStep(score, idx, stepSec) {
        const barIdx = Math.floor(idx / 8) % score.chords.length;
        const isBarStart = (idx % 8 === 0);
        const chord = score.chords[barIdx];
        const bassMidi = score.bass[barIdx];

        const playStemLayer = (layer, dest, isBar) => {
            if (!layer || !dest) return;
            if (isBar && layer.strings && chord) {
                this.playStrings(chord, stepSec * 8.2, 0.055, dest);
            }
            if (layer.piano && layer.piano[idx]) {
                this.playPiano(m2f(layer.piano[idx]), stepSec * 2.6, 0.105, dest, true);
            }
            if (layer.arp && layer.arp[idx]) {
                this.playPiano(m2f(layer.arp[idx]), stepSec * 1.45, 0.052, dest, false);
            }
            if (layer.celesta && layer.celesta[idx]) {
                this.playCelesta(m2f(layer.celesta[idx]), stepSec * 2.8, 0.058, dest);
            }
            if (layer.pizz && layer.pizz[idx]) {
                this.playPizzicato(m2f(layer.pizz[idx]), stepSec * 0.9, 0.075, dest);
            }
            if (layer.choir && layer.choir[idx]) {
                this.playChoirPad(m2f(layer.choir[idx]), stepSec * 4.4, 0.068, dest);
            }
            if (layer.kick && layer.kick[idx]) {
                this.playPerc("kick", 0.14, dest);
            }
            if (layer.snare && layer.snare[idx]) {
                this.playPerc("snare", 0.055, dest);
            }
            if (layer.hat && layer.hat[idx]) {
                this.playPerc("hat", 0.024, dest);
            }
        };

        // Shared warm bass anchor on bar start (in stemA + subtle pulse on beat 3)
        if (isBarStart && bassMidi && this.stemGains.a) {
            this.playAcousticBass(m2f(bassMidi), stepSec * 7.6, 0.11, this.musicBus);
        } else if (idx % 8 === 4 && bassMidi && this.stemGains.b && this.stemTargets.b > 0.25) {
            this.playAcousticBass(m2f(bassMidi + 12), stepSec * 2.2, 0.055, this.stemGains.b);
        }

        playStemLayer(score.stemA, this.stemGains.a, isBarStart);
        playStemLayer(score.stemB, this.stemGains.b, isBarStart);
        playStemLayer(score.stemC, this.stemGains.c, isBarStart);
    }

    // ================= LUSH ORCHESTRAL / ACOUSTIC INSTRUMENTS =================

    // Expressive Grand Piano (felt hammer attack -> warm harmonic sustain)
    playPiano(freq, dur, vol, dest, bright = true) {
        if (!this.ctx || !dest) return;
        const now = this.ctx.currentTime;

        const filt = this.ctx.createBiquadFilter();
        filt.type = "lowpass";
        filt.frequency.setValueAtTime(bright ? Math.min(5200, freq * 6.5) : Math.min(2800, freq * 4), now);
        filt.frequency.exponentialRampToValueAtTime(Math.max(420, freq * 1.9), now + Math.min(0.6, dur));

        const env = this.ctx.createGain();
        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(vol, now + 0.01);
        env.gain.exponentialRampToValueAtTime(vol * 0.42, now + Math.min(0.24, dur * 0.4));
        env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

        const o1 = this.ctx.createOscillator();
        const o2 = this.ctx.createOscillator();
        const g2 = this.ctx.createGain();
        o1.type = "triangle";
        o2.type = "sine";
        o1.frequency.setValueAtTime(freq, now);
        o2.frequency.setValueAtTime(freq * 2, now);
        g2.gain.value = bright ? 0.34 : 0.18;

        o1.connect(filt);
        o2.connect(g2); g2.connect(filt);
        filt.connect(env); env.connect(dest);

        o1.start(now); o2.start(now);
        o1.stop(now + dur + 0.04); o2.stop(now + dur + 0.04);
    }

    // Lush Detuned Stereo String Ensemble (NieR / Limbus cinematic warmth)
    playStrings(midiChord, dur, vol, dest) {
        if (!this.ctx || !dest || !midiChord?.length) return;
        const now = this.ctx.currentTime;
        const filt = this.ctx.createBiquadFilter();
        filt.type = "lowpass";
        filt.frequency.setValueAtTime(1150, now);
        filt.frequency.linearRampToValueAtTime(1650, now + dur * 0.45);
        filt.frequency.linearRampToValueAtTime(980, now + dur);

        const env = this.ctx.createGain();
        const perNote = vol / Math.max(1, midiChord.length * 0.85);
        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(perNote, now + Math.min(0.38, dur * 0.25));
        env.gain.setValueAtTime(perNote * 0.9, now + dur * 0.72);
        env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

        filt.connect(env); env.connect(dest);

        for (const m of midiChord) {
            const f = m2f(m);
            for (const detune of [-7, 7]) {
                const o = this.ctx.createOscillator();
                o.type = "sawtooth";
                o.frequency.setValueAtTime(f, now);
                o.detune.setValueAtTime(detune, now);
                o.connect(filt);
                o.start(now);
                o.stop(now + dur + 0.05);
            }
        }
    }

    // Crystalline Celesta / Lunar Music-Box
    playCelesta(freq, dur, vol, dest) {
        if (!this.ctx || !dest) return;
        const now = this.ctx.currentTime;
        const env = this.ctx.createGain();
        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(vol, now + 0.006);
        env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

        const o1 = this.ctx.createOscillator();
        const o2 = this.ctx.createOscillator();
        const g2 = this.ctx.createGain();
        o1.type = "sine"; o2.type = "sine";
        o1.frequency.setValueAtTime(freq, now);
        o2.frequency.setValueAtTime(freq * 3.0, now);
        g2.gain.setValueAtTime(0.22, now);
        g2.gain.exponentialRampToValueAtTime(0.001, now + dur * 0.35);

        o1.connect(env); o2.connect(g2); g2.connect(env);
        env.connect(dest);
        o1.start(now); o2.start(now);
        o1.stop(now + dur + 0.03); o2.stop(now + dur + 0.03);
    }

    // Playful Acoustic Pizzicato / Marimba (UNIDAD-M3R Shop & Chess Floor)
    playPizzicato(freq, dur, vol, dest) {
        if (!this.ctx || !dest) return;
        const now = this.ctx.currentTime;
        const env = this.ctx.createGain();
        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(vol, now + 0.007);
        env.gain.exponentialRampToValueAtTime(0.0001, now + Math.min(0.26, dur));

        const o = this.ctx.createOscillator();
        o.type = "triangle";
        o.frequency.setValueAtTime(freq * 1.015, now);
        o.frequency.exponentialRampToValueAtTime(freq, now + 0.025);
        o.connect(env); env.connect(dest);
        o.start(now); o.stop(now + Math.min(0.28, dur) + 0.02);
    }

    // Ethereal Formant Vocal Choir Pad (NieR:Automata signature!)
    playChoirPad(freq, dur, vol, dest) {
        if (!this.ctx || !dest) return;
        const now = this.ctx.currentTime;
        const env = this.ctx.createGain();
        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(vol, now + Math.min(0.32, dur * 0.3));
        env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

        const f1 = this.ctx.createBiquadFilter();
        f1.type = "bandpass"; f1.frequency.value = 720; f1.Q.value = 3.2;
        const f2 = this.ctx.createBiquadFilter();
        f2.type = "bandpass"; f2.frequency.value = 1350; f2.Q.value = 3.8;

        for (const det of [-5, 5]) {
            const o = this.ctx.createOscillator();
            o.type = "sawtooth";
            o.frequency.setValueAtTime(freq, now);
            o.detune.setValueAtTime(det, now);
            o.connect(f1); o.connect(f2);
            o.start(now); o.stop(now + dur + 0.05);
        }
        f1.connect(env); f2.connect(env);
        env.connect(dest);
    }

    // Warm Resonant Contrabass / Cello Anchor
    playAcousticBass(freq, dur, vol, dest) {
        if (!this.ctx || !dest) return;
        const now = this.ctx.currentTime;
        const filt = this.ctx.createBiquadFilter();
        filt.type = "lowpass";
        filt.frequency.setValueAtTime(340, now);

        const env = this.ctx.createGain();
        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(vol, now + 0.035);
        env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

        const o = this.ctx.createOscillator();
        o.type = "triangle";
        o.frequency.setValueAtTime(freq, now);
        o.connect(filt); filt.connect(env); env.connect(dest);
        o.start(now); o.stop(now + dur + 0.04);
    }

    // Crisp Orchestral / Modern Percussion
    playPerc(type, vol, dest) {
        if (!this.ctx || !dest) return;
        const now = this.ctx.currentTime;
        if (type === "kick") {
            const o = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            o.type = "sine";
            o.frequency.setValueAtTime(118, now);
            o.frequency.exponentialRampToValueAtTime(38, now + 0.14);
            g.gain.setValueAtTime(vol, now);
            g.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);
            o.connect(g); g.connect(dest);
            o.start(now); o.stop(now + 0.21);
        } else if (type === "snare") {
            this.noise(0.085, vol, 2400, dest, "bandpass");
            this.tone(185, 0.055, "triangle", vol * 0.45, 95, dest);
        } else if (type === "hat") {
            this.noise(0.028, vol, 6800, dest, "highpass");
        }
    }

    // ================= CORE TONE / NOISE / SFX / REACTIVE VOICE =================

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

    playSfx(name) {
        if (!this.enabled) return;
        this.unlock();
        switch (name) {
            case "thunder":
                this.noise(0.55, 0.24, 3400, this.sfxBus, "highpass");
                this.noise(1.15, 0.28, 320, this.sfxBus, "lowpass");
                this.tone(110, 0.72, "sawtooth", 0.14, 34);
                setTimeout(() => { this.noise(0.75, 0.18, 220, this.sfxBus, "lowpass"); this.tone(72, 0.5, "triangle", 0.1, 28); }, 110);
                break;
            case "shot": {
                const pitch = 740 + (Math.random() - 0.5) * 90;
                this.tone(pitch, 0.055, "triangle", 0.036, pitch * 0.45);
                break;
            }
            case "hit": {
                const base = [215, 240, 268, 295][(Math.random() * 4) | 0];
                this.tone(base, 0.052, "triangle", 0.048, base * 0.45);
                break;
            }
            case "crit":
                this.tone(320, 0.07, "square", 0.055, 140);
                setTimeout(() => this.tone(988, 0.11, "triangle", 0.055, 1318), 50);
                break;
            case "boom":
                this.tone(150, 0.2, "sawtooth", 0.07, 38);
                this.noise(0.16, 0.055, 600);
                break;
            case "explode":
                this.tone(120, 0.36, "sawtooth", 0.09, 28);
                this.noise(0.28, 0.08, 400);
                break;
            case "crystal":
                this.playCelesta(880, 0.38, 0.08, this.sfxBus);
                setTimeout(() => this.playCelesta(1318, 0.45, 0.07, this.sfxBus), 60);
                break;
            case "glass":
                this.noise(0.14, 0.14, 3400);
                [2100, 1680, 2640, 1320, 1980].forEach((f, idx) => {
                    setTimeout(() => this.tone(f + Math.random() * 240, 0.055, "triangle", 0.048, f * 0.65), idx * 22);
                });
                break;
            case "tvglitch":
                this.noise(0.16, 0.13, 1800, this.sfxBus, "bandpass");
                this.tone(420, 0.09, "sawtooth", 0.045, 130);
                setTimeout(() => {
                    this.noise(0.12, 0.09, 2600, this.sfxBus, "highpass");
                    this.tone(190, 0.08, "square", 0.035, 580);
                }, 130);
                break;
            case "railgun":
                this.tone(260, 0.09, "sawtooth", 0.07, 960);
                setTimeout(() => { this.tone(620, 0.24, "square", 0.08, 90); this.noise(0.2, 0.06, 900); }, 55);
                break;
            case "shield":
                this.tone(440, 0.14, "triangle", 0.06, 880);
                break;
            case "parry":
                this.tone(1046, 0.08, "sine", 0.055, 1568);
                break;
            case "seal":
                [440, 554, 659, 880].forEach((f, idx) => setTimeout(() => this.playCelesta(f, 0.35, 0.065, this.sfxBus), idx * 55));
                break;
            case "alarm":
                this.tone(520, 0.12, "square", 0.05, 360);
                setTimeout(() => this.tone(520, 0.12, "square", 0.05, 360), 150);
                break;
            case "pickup":
                this.playCelesta(784, 0.22, 0.065, this.sfxBus);
                break;
            case "laugh":
                [392, 349, 311, 261].forEach((f, idx) => setTimeout(() => this.tone(f, 0.18, "sawtooth", 0.05), idx * 95));
                break;
            case "death_explode":
                // Cinematic ship shatter + deep slow-mo sub drop
                this.noise(0.55, 0.22, 900, this.sfxBus, "lowpass");
                this.noise(0.28, 0.16, 2800, this.sfxBus, "bandpass");
                this.tone(160, 0.65, "sawtooth", 0.14, 28, this.sfxBus);
                this.tone(440, 0.48, "triangle", 0.09, 110, this.sfxBus);
                setTimeout(() => this.playPiano(m2f(50), 1.4, 0.12, this.musicBus, false), 220);
                break;
            case "teleport_recall":
                // Crisp ascending NieR-style emergency teleport beam back to Refugio
                this.tone(240, 0.58, "sine", 0.08, 1280, this.sfxBus);
                this.tone(360, 0.52, "triangle", 0.06, 1760, this.sfxBus);
                [587, 740, 880, 1175, 1480].forEach((f, idx) => {
                    setTimeout(() => this.playCelesta(f, 0.45, 0.075, this.sfxBus), idx * 72);
                });
                break;
            case "stage_card":
                // Subtle cinematic metallic piano chime on entering a new Búnker sector
                this.playPiano(m2f(62), 1.1, 0.09, this.musicBus, true);
                setTimeout(() => this.playCelesta(m2f(74), 0.9, 0.06, this.musicBus), 90);
                break;
            default:
                this.tone(620, 0.045, "triangle", 0.035);
        }
    }

    beep(freq = 620, dur = 0.045, wave = "triangle", vol = 0.035) {
        this.unlock();
        this.tone(freq, dur, wave, vol);
    }

    // Reactive syllabic character voice (Animal Crossing / Stardew Valley style!)
    playVoiceBlip(char, speaker = "SAPHYNIEL", portrait = "neutral", info = {}) {
        if (!this.enabled || !char) return;
        const nowMs = performance.now();
        if (this._lastVoiceMs && nowMs - this._lastVoiceMs < 36) return;

        const clean = char.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        if (!/[A-Za-z0-9]/.test(clean)) return;
        this.unlock();
        if (!this.ctx || !this.voiceBus) return;
        this._lastVoiceMs = nowMs;

        const low = clean.toLowerCase();
        const isUpper = clean !== low && (info.index || 0) > 0;
        const sp = String(speaker || "SAPHYNIEL").toUpperCase();

        const vowelSteps = { a: 0.4, e: 1.6, i: 3.1, o: -1.4, u: -2.6, y: 2.5 };
        let semi = (low in vowelSteps)
            ? vowelSteps[low]
            : (((low.charCodeAt(0) * 7) % 7) - 3) * 0.55;

        const prog = info.progress || 0;
        if (info.isQuestion && prog > 0.68) semi += (prog - 0.68) * 10;
        if (info.isExclaim) semi += 1.0;
        if (info.isEllipsis && prog > 0.6) semi -= 1.6;
        if (isUpper) semi += 1.3;

        let baseHz = 605, wave = "triangle", dur = 0.046, vol = 0.038, glideRatio = 1.06;

        if (sp.includes("UNIDAD") || sp.includes("M3R") || sp.includes("ROBOT")) {
            baseHz = 310; wave = "square"; dur = 0.042; vol = 0.026;
            semi = Math.round(semi * 1.5);
            glideRatio = (low.charCodeAt(0) % 2 === 0) ? 1.14 : 0.90;
        } else if (sp.includes("ARCHIVO") || sp.includes("SISTEMA") || sp.includes("OBSERVA")) {
            baseHz = sp.includes("OBSERVA") ? 410 : 480;
            wave = "sine"; dur = 0.032; vol = 0.022; glideRatio = 1.0;
        } else if (sp.includes("PILOTO")) {
            baseHz = 385; wave = "triangle"; dur = 0.04; vol = 0.03; glideRatio = 1.03;
        } else {
            const p = String(portrait || "neutral").toLowerCase();
            if (p === "excited" || p === "happy") { baseHz = 685; wave = "triangle"; glideRatio = 1.13; vol = 0.042; }
            else if (p === "angry" || p === "shocked") { baseHz = 640; wave = "square"; glideRatio = 0.93; vol = 0.025; dur = 0.04; }
            else if (p === "sad" || p === "sleepy" || p === "deadpan") { baseHz = 505; wave = "sine"; glideRatio = 0.94; vol = 0.036; dur = 0.056; }
            else if (p === "smug" || p === "flustered") { baseHz = 580; wave = "triangle"; glideRatio = 1.09; vol = 0.038; }
            else if (p === "serious" || sp.includes("APHYL")) { baseHz = 465; wave = "sawtooth"; glideRatio = 0.91; vol = 0.024; dur = 0.052; }
            else if (p === "confused" || p === "worried") { baseHz = 635; wave = "triangle"; glideRatio = 1.11; vol = 0.036; }
        }

        const freq = Math.max(180, Math.min(1480, baseHz * Math.pow(2, semi / 12)));
        const endFreq = Math.max(160, Math.min(1650, freq * glideRatio));
        this.tone(freq, dur, wave, vol, endFreq, this.voiceBus);

        if ((low in vowelSteps) && !sp.includes("UNIDAD") && !sp.includes("ARCHIVO")) {
            this.tone(freq * 1.5, dur * 0.75, "sine", vol * 0.34, endFreq * 1.48, this.voiceBus);
        }
    }
}
