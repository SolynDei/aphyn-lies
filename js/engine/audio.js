// Procedural 8-16 bit Melancholic NieR:Automata-inspired Chiptune Synthesizer
// Features synchronized Dual-Layer Menu BGM (Calm Title -> Intense Saphyniel Reveal) + Thunder SFX.

const NOTE_FREQ = {
    C2: 65.41, D2: 73.42, Eb2: 77.78, E2: 82.41, F2: 87.31, G2: 98.00, Ab2: 103.83, A2: 110.00, Bb2: 116.54, B2: 123.47,
    C3: 130.81, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, G3: 196.00, Ab3: 207.65, A3: 220.00, Bb3: 233.08, B3: 246.94,
    C4: 261.63, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, G4: 392.00, Ab4: 415.30, A4: 440.00, Bb4: 466.16, B4: 493.88,
    C5: 523.25, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, G5: 783.99, Ab5: 830.61, A5: 880.00
};

// 6 distinct melancholic 8-16 bit tracks (including Dual-Layer Menu BGM)
const TRACKS = {
    menu: {
        bpm: 104,
        dualLayer: true,
        // Layer 1 (Calm Title / Chain on floor): haunting sparse piano/music-box feel
        leadWave: "triangle",
        arpWave: "sine",
        bassWave: "triangle",
        lead:     ["D5", null, null, "A4", "Bb4", null, "A4", null, "G4", null, "F4", null, "E4", null, null, null, "F4", null, "A4", null, "C5", null, "Bb4", "A4", "G4", null, "E4", null, "D4", null, null, null],
        arp:      ["D4", "A4", "F4", "A4", "Bb3", "F4", "D4", "F4", "G3", "D4", "Bb3", "D4", "A3", "E4", "C4", "E4", "F3", "C4", "A3", "C4", "G3", "D4", "Bb3", "D4", "A3", "E4", "G4", "E4", "D4", "A4", "F4", "D4"],
        bass:     ["D2", null, null, null, "Bb2", null, null, null, "G2", null, null, null, "A2", null, null, null, "F2", null, null, null, "G2", null, null, null, "A2", null, null, null, "D2", null, null, null],
        // Layer 2 (Intense Main Menu / Saphyniel takes the chain): synchronized powerful counter-melody, driving bass & percussion
        lead2:    ["D5", "F5", "E5", "A4", "Bb4", "D5", "A4", "F4", "G4", "Bb4", "F4", "D4", "E4", "G4", "A4", "C5", "F4", "A4", "A4", "C5", "C5", "D5", "Bb4", "A4", "G4", "Bb4", "E4", "G4", "D4", "F4", "A4", "D5"],
        pad2:     ["A3", null, "F3", null, "F3", null, "D3", null, "D3", null, "Bb2", null, "E3", null, "C3", null, "C3", null, "A2", null, "D3", null, "Bb2", null, "E3", null, "G3", null, "F3", null, "A3", null],
        bass2:    ["D2", "D3", "D2", "D3", "Bb2", "Bb2", "D2", "Bb2", "G2", "G3", "G2", "G3", "A2", "A3", "A2", "E2", "F2", "F3", "F2", "F3", "G2", "G3", "G2", "G3", "A2", "A3", "G2", "A2", "D2", "D3", "A2", "D2"],
        hat: false
    },
    refugio: {
        bpm: 84,
        leadWave: "triangle",
        arpWave: "sine",
        bassWave: "triangle",
        lead: ["D5", null, "A4", null, "F4", null, "E4", null, "D4", null, "F4", "A4", "G4", null, "E4", null, "Bb4", null, "A4", null, "G4", null, "F4", null, "E4", null, "G4", "F4", "E4", null, "D4", null],
        arp:  ["D4", "A4", "F4", "A4", "C4", "G4", "E4", "G4", "Bb3", "F4", "D4", "F4", "A3", "E4", "C4", "E4", "G3", "D4", "Bb3", "D4", "F3", "C4", "A3", "C4", "A3", "E4", "G4", "E4", "D4", "A4", "F4", "D4"],
        bass: ["D2", null, null, null, "C2", null, null, null, "Bb2", null, null, null, "A2", null, null, null, "G2", null, null, null, "F2", null, null, null, "A2", null, null, null, "D2", null, null, null],
        hat:  false
    },
    combat1: {
        bpm: 118,
        leadWave: "square",
        arpWave: "triangle",
        bassWave: "triangle",
        lead: ["A4", null, "E5", null, "D5", "C5", "B4", null, "A4", null, "G4", "A4", "E4", null, null, null, "F4", null, "C5", null, "B4", "A4", "G4", null, "E4", "G4", "B4", null, "A4", null, null, null],
        arp:  ["A3", "E4", "A4", "E4", "G3", "D4", "G4", "D4", "F3", "C4", "F4", "C4", "E3", "B3", "E4", "B3", "F3", "C4", "A4", "C4", "G3", "D4", "B4", "D4", "E3", "B3", "G4", "B3", "A3", "E4", "A4", "E4"],
        bass: ["A2", null, "A2", null, "G2", null, "G2", null, "F2", null, "F2", null, "E2", null, "E2", null, "F2", null, "F2", null, "G2", null, "G2", null, "E2", null, "E2", null, "A2", null, "E2", null],
        hat:  true
    },
    combat2: {
        bpm: 128,
        leadWave: "square",
        arpWave: "triangle",
        bassWave: "sawtooth",
        lead: ["E5", null, "B4", "C5", "D5", null, "B4", null, "A4", null, "G4", "F4", "E4", null, "B3", null, "C5", null, "G4", "A4", "B4", null, "G4", null, "F4", "A4", "G4", "E4", "E4", null, null, null],
        arp:  ["E4", "B4", "G4", "B4", "D4", "A4", "F4", "A4", "C4", "G4", "E4", "G4", "B3", "E4", "G4", "E4", "C4", "G4", "E4", "G4", "D4", "A4", "F4", "A4", "B3", "F4", "A4", "F4", "E4", "B4", "G4", "E4"],
        bass: ["E2", "E2", null, "E2", "D2", "D2", null, "D2", "C2", "C2", null, "C2", "B2", null, "B2", null, "C2", "C2", null, "C2", "D2", "D2", null, "D2", "B2", null, "B2", null, "E2", null, "B2", null],
        hat:  true
    },
    boss: {
        bpm: 142,
        leadWave: "square",
        arpWave: "sawtooth",
        bassWave: "triangle",
        lead: ["C5", null, "Eb5", "D5", "C5", null, "G4", null, "Ab4", null, "G4", "F4", "G4", null, null, null, "Eb5", null, "F5", "Eb5", "D5", null, "C5", "B4", "C5", "G4", "Ab4", "G4", "C5", null, null, null],
        arp:  ["C4", "G4", "Eb4", "G4", "C4", "G4", "D4", "G4", "Ab3", "Eb4", "C4", "Eb4", "G3", "D4", "B3", "D4", "F3", "C4", "Ab4", "C4", "G3", "D4", "B4", "D4", "Ab3", "Eb4", "G4", "Eb4", "C4", "G4", "Eb4", "C4"],
        bass: ["C2", "C3", "C2", "C3", "Bb2", "Bb2", "G2", null, "Ab3", "Ab3", "F2", null, "G2", "G3", "G2", null, "F2", "F2", "Ab3", null, "G2", "G3", "G2", null, "Ab3", null, "G2", null, "C2", "C3", "G2", null],
        hat:  true
    },
    victory: {
        bpm: 78,
        leadWave: "triangle",
        arpWave: "sine",
        bassWave: "triangle",
        lead: ["F4", null, "A4", null, "C5", null, "E5", null, "D5", null, "C5", null, "A4", null, "G4", null, "F4", null, "G4", null, "A4", null, "C5", null, "D5", null, "A4", null, "F4", null, null, null],
        arp:  ["F3", "C4", "A4", "C4", "E3", "C4", "G4", "C4", "D3", "A3", "F4", "A3", "C3", "G3", "E4", "G3", "Bb3", "F4", "D4", "F4", "A3", "F4", "C4", "F4", "G3", "D4", "Bb4", "D4", "F3", "C4", "A4", "F4"],
        bass: ["F2", null, null, null, "E2", null, null, null, "D2", null, null, null, "C2", null, null, null, "Bb2", null, null, null, "A2", null, null, null, "G2", null, null, null, "F2", null, null, null],
        hat:  false
    }
};

// Curated high-fidelity BGM tracks (with best-moment start offsets & smooth crossfade durations)
const UNIQUE_BGM = {
    menu_calm:    { src: "assets/audio/bgm/menu_calm.mp3",    startAt: 4,  gain: 0.72, fadeSec: 1.1 },
    menu_intense: { src: "assets/audio/bgm/menu_intense.mp3", startAt: 22, gain: 0.80, fadeSec: 0.30 },
    refugio:      { src: "assets/audio/bgm/refugio.mp3",      startAt: 6,  gain: 0.68, fadeSec: 1.2 },
    invernadero:  { src: "assets/audio/bgm/invernadero.mp3",  startAt: 10, gain: 0.68, fadeSec: 1.3 },
    pasillo:      { src: "assets/audio/bgm/pasillo.mp3",      startAt: 8,  gain: 0.66, fadeSec: 0.85 },
    combat1:      { src: "assets/audio/bgm/combat1.mp3",      startAt: 12, gain: 0.74, fadeSec: 0.5 },
    combat2:      { src: "assets/audio/bgm/combat2.mp3",      startAt: 14, gain: 0.76, fadeSec: 0.5 },
    boss:         { src: "assets/audio/bgm/boss_chess.mp3",   startAt: 16, gain: 0.80, fadeSec: 0.4 },
    victory:      { src: "assets/audio/bgm/victory.mp3",      startAt: 0,  gain: 0.74, fadeSec: 0.8 }
};

export class GameAudio {
    constructor() {
        this.enabled = true;
        this.uniqueBgmEnabled = false;
        this.ctx = null;
        this.masterGain = null;
        this.menuBaseGain = null;
        this.menuIntenseGain = null;
        this.menuIntense = false;
        this.volume = 0.55;
        this.currentKey = "";
        this.currentUniqueKey = "";
        this.step = 0;
        this.timer = null;
        this.specialAudio = null;
        this.bgmAudio = null;
        this.bgmTrackGain = 0.7;
        this.fadeIntervals = new Set();
    }

    setVolume(v) {
        this.volume = Math.max(0, Math.min(1, Number(v) || 0));
        if (this.masterGain) this.masterGain.gain.value = this.volume;
        if (this.specialAudio) this.specialAudio.volume = this.volume * 0.65;
        if (this.bgmAudio && !this.bgmAudio._fadingOut) {
            this.bgmAudio.volume = Math.max(0, Math.min(1, this.volume * this.bgmTrackGain));
        }
    }

    setUniqueBgm(enabled, applyImmediately = true) {
        this.uniqueBgmEnabled = Boolean(enabled);
        if (!applyImmediately || !this.currentKey) return;
        const key = this.currentKey;
        this.currentKey = "";
        this.currentUniqueKey = "";
        this.playBgm(key, { intense: key === "menu" ? this.menuIntense : null });
    }

    unlock() {
        if (!this.ctx) {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (!Ctx) return;
            this.ctx = new Ctx();
            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.value = this.volume;
            this.masterGain.connect(this.ctx.destination);

            // Synchronized Dual-Layer Menu Buses
            this.menuBaseGain = this.ctx.createGain();
            this.menuBaseGain.gain.value = 1.0;
            this.menuBaseGain.connect(this.masterGain);

            this.menuIntenseGain = this.ctx.createGain();
            this.menuIntenseGain.gain.value = this.menuIntense ? 1.0 : 0.0001;
            this.menuIntenseGain.connect(this.masterGain);
        }
        if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
        if (this.enabled) {
            if (this.uniqueBgmEnabled) {
                if (this.bgmAudio && this.bgmAudio.paused) {
                    this.bgmAudio.play().catch(() => {});
                } else if (this.currentKey && !this.bgmAudio) {
                    const k = this.currentKey;
                    this.currentKey = "";
                    this.playBgm(k, { intense: k === "menu" ? this.menuIntense : null });
                }
            } else if (this.currentKey && !this.timer) {
                this.startSequencer();
            }
        }
    }

    setMenuIntensity(intense, rampSec = 0.35) {
        const changed = this.menuIntense !== Boolean(intense);
        this.menuIntense = Boolean(intense);
        if (this.ctx && this.menuIntenseGain) {
            const now = this.ctx.currentTime;
            const target = this.menuIntense ? 1.0 : 0.0001;
            this.menuIntenseGain.gain.cancelScheduledValues(now);
            this.menuIntenseGain.gain.setValueAtTime(Math.max(0.0001, this.menuIntenseGain.gain.value), now);
            this.menuIntenseGain.gain.exponentialRampToValueAtTime(target, now + Math.max(0.05, rampSec));
        }
        if (this.uniqueBgmEnabled && this.currentKey === "menu" && changed) {
            this.startUniqueTrack(this.menuIntense ? "menu_intense" : "menu_calm", rampSec);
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
            } else if (this.currentKey) {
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
            const v = fromVol + (toVol - fromVol) * t;
            try { audioEl.volume = Math.max(0, Math.min(1, v)); } catch {}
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

        const seekBestMoment = () => {
            if (cfg.startAt > 0 && Number.isFinite(el.duration) && el.duration > cfg.startAt + 5) {
                try { el.currentTime = cfg.startAt; } catch {}
            }
        };
        el.addEventListener("loadedmetadata", seekBestMoment, { once: true });

        if (this.enabled) {
            const p = el.play();
            if (p && typeof p.then === "function") {
                p.then(() => {
                    seekBestMoment();
                    if (this.bgmAudio === el) this.fadeAudio(el, 0, targetVol, fade);
                }).catch(() => {});
            } else {
                seekBestMoment();
                this.fadeAudio(el, 0, targetVol, fade);
            }
        }
    }

    playBgm(key, { intense = null } = {}) {
        if (this.specialAudio) {
            this.specialAudio.pause();
            this.specialAudio = null;
        }
        if (intense !== null) this.setMenuIntensity(intense, 0.32);

        if (this.uniqueBgmEnabled) {
            const uKey = key === "menu"
                ? (this.menuIntense ? "menu_intense" : "menu_calm")
                : (UNIQUE_BGM[key] ? key : "refugio");
            this.currentKey = key;
            this.startUniqueTrack(uKey);
            return;
        }

        this.stopUniqueBgm(0.3);
        const synthKey = TRACKS[key] ? key : "refugio";
        if (this.currentKey === synthKey && this.timer) return;
        this.currentKey = synthKey;
        this.step = 0;
        this.stopSequencer();
        if (this.enabled) this.startSequencer();
    }

    // Hook reserved for special story moments using the saved MP3s
    playSpecialTrack(src, vol = 0.35) {
        this.stopSequencer();
        if (this.specialAudio) this.specialAudio.pause();
        this.specialAudio = new Audio(src);
        this.specialAudio.loop = true;
        this.specialAudio.volume = vol;
        if (this.enabled) this.specialAudio.play().catch(() => {});
    }

    stopSequencer() {
        if (this.timer) { clearInterval(this.timer); this.timer = null; }
    }

    startSequencer() {
        this.stopSequencer();
        const tr = TRACKS[this.currentKey];
        if (!tr) return;
        const stepMs = (60 / tr.bpm / 2) * 1000;
        this.timer = setInterval(() => {
            if (!this.enabled || !this.ctx || this.ctx.state !== "running") return;
            const i = this.step % tr.lead.length;
            this.step++;
            const dur = stepMs / 1000;

            if (tr.dualLayer) {
                // Both layers play simultaneously in perfect sync on separate gain buses
                const leadN = tr.lead[i];
                const arpN = tr.arp[i];
                const bassN = tr.bass[i];
                if (leadN && NOTE_FREQ[leadN]) this.tone(NOTE_FREQ[leadN], dur * 1.6, tr.leadWave, 0.055, null, this.menuBaseGain);
                if (arpN && NOTE_FREQ[arpN]) this.tone(NOTE_FREQ[arpN], dur * 0.85, tr.arpWave, 0.028, null, this.menuBaseGain);
                if (bassN && NOTE_FREQ[bassN]) this.tone(NOTE_FREQ[bassN], dur * 1.9, tr.bassWave, 0.068, null, this.menuBaseGain);

                // Layer 2: intense aura when Saphyniel takes the chain
                const l2 = tr.lead2[i];
                const p2 = tr.pad2[i];
                const b2 = tr.bass2[i];
                if (l2 && NOTE_FREQ[l2]) this.tone(NOTE_FREQ[l2], dur * 1.15, "square", 0.044, null, this.menuIntenseGain);
                if (p2 && NOTE_FREQ[p2]) this.tone(NOTE_FREQ[p2], dur * 2.1, "sawtooth", 0.024, null, this.menuIntenseGain);
                if (b2 && NOTE_FREQ[b2]) this.tone(NOTE_FREQ[b2], dur * 0.95, "sawtooth", 0.064, null, this.menuIntenseGain);
                if (i % 4 === 0) this.tone(110, 0.14, "sine", 0.12, 34, this.menuIntenseGain); // driving kick
                if (i % 4 === 2) this.noise(0.06, 0.032, 1800, this.menuIntenseGain); // crisp snare
                if (i % 2 === 1) this.noise(0.028, 0.018, 5600, this.menuIntenseGain); // driving hat
                return;
            }

            const leadN = tr.lead[i];
            const arpN = tr.arp[i];
            const bassN = tr.bass[i];
            if (leadN && NOTE_FREQ[leadN]) this.tone(NOTE_FREQ[leadN], dur * 1.45, tr.leadWave, 0.055);
            if (arpN && NOTE_FREQ[arpN]) this.tone(NOTE_FREQ[arpN], dur * 0.8, tr.arpWave, 0.026);
            if (bassN && NOTE_FREQ[bassN]) this.tone(NOTE_FREQ[bassN], dur * 1.8, tr.bassWave, 0.075);
            if (tr.hat && i % 2 === 1) this.noise(0.028, 0.014, 5200);
        }, stepMs);
    }

    tone(freq, dur, wave = "triangle", vol = 0.05, slideTo = null, dest = null) {
        if (!this.enabled || !this.ctx || !this.masterGain) return;
        try {
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = wave;
            osc.frequency.setValueAtTime(freq, now);
            if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
            g.gain.setValueAtTime(0.0001, now);
            g.gain.linearRampToValueAtTime(vol, now + 0.008);
            g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
            osc.connect(g);
            g.connect(dest || this.masterGain);
            osc.start(now);
            osc.stop(now + dur + 0.02);
        } catch {}
    }

    noise(dur = 0.08, vol = 0.05, highpass = 1200, dest = null, filterType = "highpass") {
        if (!this.enabled || !this.ctx || !this.masterGain) return;
        try {
            const len = Math.max(1, (this.ctx.sampleRate * dur) | 0);
            const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
            const data = buf.getChannelData(0);
            for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
            const src = this.ctx.createBufferSource();
            src.buffer = buf;
            const filter = this.ctx.createBiquadFilter();
            filter.type = filterType;
            filter.frequency.value = highpass;
            const g = this.ctx.createGain();
            const now = this.ctx.currentTime;
            g.gain.setValueAtTime(vol, now);
            g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
            src.connect(filter);
            filter.connect(g);
            g.connect(dest || this.masterGain);
            src.start(now);
        } catch {}
    }

    // Procedural 8-16 bit SFX
    playSfx(kind) {
        if (!this.enabled) return;
        this.unlock();
        switch (kind) {
            case "thunder":
                // Sharp lightning crack + deep sub impact + rolling thunder rumble
                this.noise(0.14, 0.22, 1900, this.masterGain, "bandpass");
                this.tone(180, 0.24, "sawtooth", 0.14, 34);
                this.noise(0.95, 0.19, 320, this.masterGain, "lowpass");
                setTimeout(() => {
                    this.noise(0.18, 0.16, 1300, this.masterGain, "bandpass");
                    this.tone(92, 0.45, "triangle", 0.14, 24);
                }, 85);
                setTimeout(() => {
                    this.noise(1.15, 0.13, 240, this.masterGain, "lowpass");
                }, 220);
                break;
            case "shot": {
                const pitch = 720 + Math.random() * 90;
                this.tone(pitch, 0.042, "square", 0.022, pitch * 0.55);
                break;
            }
            case "hit": {
                // 4 randomized pitch variants to avoid repetition fatigue (game-feel-juice)
                const base = [215, 240, 268, 295][(Math.random() * 4) | 0];
                this.tone(base, 0.052, "triangle", 0.048, base * 0.45);
                break;
            }
            case "crit": {
                this.tone(320, 0.07, "square", 0.06, 140);
                setTimeout(() => this.tone(988, 0.11, "triangle", 0.055, 1318), 50);
                break;
            }
            case "boom":
                this.tone(150, 0.2, "sawtooth", 0.07, 38);
                this.noise(0.16, 0.055, 600);
                break;
            case "explode":
                this.tone(120, 0.36, "sawtooth", 0.09, 28);
                this.noise(0.28, 0.08, 400);
                break;
            case "crystal":
                this.tone(880, 0.09, "triangle", 0.05, 1320);
                setTimeout(() => this.tone(1174, 0.12, "sine", 0.045), 55);
                break;
            case "glass":
                // Crisp shattering glass bulb SFX when a wall-mounted lamp breaks!
                this.noise(0.14, 0.14, 3400);
                [2100, 1680, 2640, 1320, 1980].forEach((f, idx) => {
                    setTimeout(() => this.tone(f + Math.random() * 240, 0.055, "triangle", 0.048, f * 0.65), idx * 22);
                });
                break;
            case "tvglitch":
                // Crisp TV static burst + frequency sweep for door/room zoom transitions!
                this.noise(0.16, 0.13, 1800, this.masterGain, "bandpass");
                this.tone(420, 0.09, "sawtooth", 0.045, 130);
                setTimeout(() => {
                    this.noise(0.12, 0.09, 2600, this.masterGain, "highpass");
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
                [440, 554, 659, 880].forEach((f, idx) => setTimeout(() => this.tone(f, 0.14, "triangle", 0.055), idx * 55));
                break;
            case "alarm":
                this.tone(520, 0.12, "square", 0.05, 360);
                setTimeout(() => this.tone(520, 0.12, "square", 0.05, 360), 150);
                break;
            case "pickup":
                this.tone(784, 0.06, "triangle", 0.045, 1046);
                break;
            case "laugh":
                [392, 349, 311, 261].forEach((f, idx) => setTimeout(() => this.tone(f, 0.18, "sawtooth", 0.05), idx * 95));
                break;
            default:
                this.tone(620, 0.045, "triangle", 0.035);
        }
    }

    beep(freq = 620, dur = 0.045, wave = "triangle", vol = 0.035) {
        this.unlock();
        this.tone(freq, dur, wave, vol);
    }
}
