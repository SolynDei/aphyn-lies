// Procedural Web Audio Layer for Prologue Part 2 (Almacén 00-B, Cuna M-01, Sector 1-1 & Refugio Lunar)
// Includes real-time ConvolverNode ethereal echo processor for capsule_wakeup_echo.mp3 (style: Breath of the Wild),
// cryo drone, metallic drips, hydraulic slams, industrial low alarm, slow-mo lowpass, corner camera servos & piano echo.
// Reuses GameAudio.ctx / sfxBus / voiceBus and plays the exact same radio open click as Escuadrón 04:17.

import { playRadioClick } from "./media-playback.js";

export class PrologueAudioFx {
    constructor(gameAudio) {
        this.ga = gameAudio || null;
        this.cryoOsc = null;
        this.cryoGain = null;
        this.cryoSub = null;
        this.alarmOsc = null;
        this.alarmLfo = null;
        this.alarmGain = null;
        this.ventSrc = null;
        this.ventGain = null;
        this.dripTimer = null;
        this.echoBuf = null;
        this.echoCache = null;
        this.activeNodes = new Set();
        this.disposed = false;
    }

    get ctx() {
        return this.ga?.enabled && this.ga?.ctx ? this.ga.ctx : null;
    }

    _buildEchoImpulse(ctx, durSec = 2.4, decay = 2.6) {
        if (this.echoBuf && this.echoBuf.sampleRate === ctx.sampleRate) return this.echoBuf;
        const len = Math.floor(ctx.sampleRate * durSec);
        const buf = ctx.createBuffer(2, len, ctx.sampleRate);
        for (let ch = 0; ch < 2; ch++) {
            const d = buf.getChannelData(ch);
            for (let i = 0; i < len; i++) {
                const env = Math.pow(1 - i / len, decay);
                // Smooth damped tail so syllables stay clear and airy
                d[i] = (Math.random() * 2 - 1) * env * 0.45;
            }
        }
        this.echoBuf = buf;
        return buf;
    }

    startVaultAmbience() {
        this.stopVaultAmbience();
        const ctx = this.ctx;
        if (!ctx || !this.ga.sfxBus) return;
        this.disposed = false;
        const now = ctx.currentTime;

        const osc = ctx.createOscillator();
        const sub = ctx.createOscillator();
        const lp = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.value = 55;
        sub.type = "sine";
        sub.frequency.value = 41.2;
        lp.type = "lowpass";
        lp.frequency.value = 140;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.048, now + 0.85);
        osc.connect(lp);
        sub.connect(lp);
        lp.connect(g);
        g.connect(this.ga.sfxBus);
        osc.start(now);
        sub.start(now);
        this.cryoOsc = osc;
        this.cryoSub = sub;
        this.cryoGain = g;

        const scheduleDrip = () => {
            if (this.disposed || !this.cryoOsc) return;
            this.playMetallicDrip();
            this.dripTimer = setTimeout(scheduleDrip, 5200 + Math.random() * 3800);
        };
        this.dripTimer = setTimeout(scheduleDrip, 4200 + Math.random() * 2200);
    }

    duckVaultDrone(target = 0.014, rampSec = 0.4) {
        const ctx = this.ctx;
        if (!ctx || !this.cryoGain) return;
        const now = ctx.currentTime;
        this.cryoGain.gain.cancelScheduledValues(now);
        this.cryoGain.gain.setValueAtTime(Math.max(0.0001, this.cryoGain.gain.value), now);
        this.cryoGain.gain.linearRampToValueAtTime(Math.max(0.0001, target), now + rampSec);
    }

    stopVaultAmbience() {
        if (this.dripTimer) { clearTimeout(this.dripTimer); this.dripTimer = null; }
        try { this.cryoOsc?.stop(); this.cryoOsc?.disconnect(); } catch {}
        try { this.cryoSub?.stop(); this.cryoSub?.disconnect(); } catch {}
        try { this.cryoGain?.disconnect(); } catch {}
        this.cryoOsc = null;
        this.cryoSub = null;
        this.cryoGain = null;
    }

    playMetallicDrip() {
        const ctx = this.ctx;
        if (!ctx || !this.ga.sfxBus) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const base = 1080 + Math.random() * 360;
        osc.type = "sine";
        osc.frequency.setValueAtTime(base, now);
        osc.frequency.exponentialRampToValueAtTime(base * 0.56, now + 0.09);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.016, now + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
        osc.connect(g);
        g.connect(this.ga.sfxBus);
        osc.start(now);
        osc.stop(now + 0.38);
    }

    playSteamHiss(durSec = 1.65) {
        const ctx = this.ctx;
        if (!ctx || !this.ga.sfxBus) return;
        const len = Math.floor(ctx.sampleRate * durSec);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const lp = ctx.createBiquadFilter();
        lp.type = "bandpass";
        lp.Q.value = 0.85;
        const now = ctx.currentTime;
        lp.frequency.setValueAtTime(2400, now);
        lp.frequency.exponentialRampToValueAtTime(420, now + durSec);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.065, now + 0.09);
        g.gain.exponentialRampToValueAtTime(0.0001, now + durSec);
        src.connect(lp); lp.connect(g); g.connect(this.ga.sfxBus);
        src.start(now); src.stop(now + durSec + 0.05);
    }

    playClampClank() {
        const ctx = this.ctx;
        if (!ctx || !this.ga.sfxBus) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(165, now);
        osc.frequency.exponentialRampToValueAtTime(44, now + 0.22);
        const lp = ctx.createBiquadFilter();
        lp.type = "lowpass"; lp.frequency.value = 460;
        g.gain.setValueAtTime(0.11, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
        osc.connect(lp); lp.connect(g); g.connect(this.ga.sfxBus);
        osc.start(now); osc.stop(now + 0.28);
        this.ga.noise(0.09, 0.055, 1100, this.ga.sfxBus, "bandpass");
    }

    playFlashlightClick() {
        const ctx = this.ctx;
        if (!ctx || !this.ga.sfxBus) return;
        this.ga.noise(0.032, 0.035, 2900, this.ga.sfxBus, "highpass");
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(840, now + 0.08);
        g.gain.setValueAtTime(0.014, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
        osc.connect(g); g.connect(this.ga.sfxBus);
        osc.start(now); osc.stop(now + 0.15);
    }

    playPod00Whisper() {
        const ctx = this.ctx;
        if (!ctx || !this.ga.sfxBus) return;
        this.ga.noise(0.18, 0.012, 3400, this.ga.sfxBus, "bandpass");
    }

    playCradleLockChime() {
        const ctx = this.ctx;
        if (!ctx || !this.ga.sfxBus) return;
        const now = ctx.currentTime;
        // Deep mechanical latch + two quiet crystalline piano notes echoing Escuadrón 04:17!
        this.playClampClank();
        const notes = [659.25, 987.77]; // E5 -> B5
        notes.forEach((f, idx) => {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(f, now + 0.24 + idx * 0.34);
            g.gain.setValueAtTime(0.0001, now + 0.24 + idx * 0.34);
            g.gain.linearRampToValueAtTime(0.042, now + 0.27 + idx * 0.34);
            g.gain.exponentialRampToValueAtTime(0.0001, now + 1.9 + idx * 0.34);
            osc.connect(g); g.connect(this.ga.sfxBus);
            osc.start(now + 0.24 + idx * 0.34);
            osc.stop(now + 2.1 + idx * 0.34);
        });
    }

    playDoorThud() {
        const ctx = this.ctx;
        if (!ctx || !this.ga.sfxBus) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(92, now);
        osc.frequency.exponentialRampToValueAtTime(32, now + 0.35);
        g.gain.setValueAtTime(0.15, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
        osc.connect(g); g.connect(this.ga.sfxBus);
        osc.start(now); osc.stop(now + 0.45);
    }

    playRelaySnap() {
        const ctx = this.ctx;
        if (!ctx || !this.ga.sfxBus) return;
        this.ga.noise(0.05, 0.08, 1600, this.ga.sfxBus, "bandpass");
        this.playDoorThud();
    }

    setInvasionAlarm(on) {
        const ctx = this.ctx;
        if (!on) {
            try { this.alarmOsc?.stop(); this.alarmOsc?.disconnect(); } catch {}
            try { this.alarmLfo?.stop(); this.alarmLfo?.disconnect(); } catch {}
            try { this.alarmGain?.disconnect(); } catch {}
            this.alarmOsc = null; this.alarmLfo = null; this.alarmGain = null;
            return;
        }
        if (!ctx || !this.ga.sfxBus || this.alarmOsc) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const lp = ctx.createBiquadFilter();
        const g = ctx.createGain();
        const lfo = ctx.createOscillator();
        const lfoG = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.value = 112;
        lp.type = "lowpass";
        lp.frequency.value = 260;
        g.gain.setValueAtTime(0.036, now);
        lfo.type = "sine";
        lfo.frequency.value = 1.45;
        lfoG.gain.value = 0.022;
        lfo.connect(lfoG);
        lfoG.connect(g.gain);
        osc.connect(lp); lp.connect(g); g.connect(this.ga.sfxBus);
        osc.start(now); lfo.start(now);
        this.alarmOsc = osc; this.alarmLfo = lfo; this.alarmGain = g;
    }

    playHydraulicSlam(intensity = 0.5) {
        const ctx = this.ctx;
        if (!ctx || !this.ga.sfxBus) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(78 + intensity * 24, now);
        osc.frequency.exponentialRampToValueAtTime(28, now + 0.24);
        g.gain.setValueAtTime(0.11 + intensity * 0.07, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
        osc.connect(g); g.connect(this.ga.sfxBus);
        osc.start(now); osc.stop(now + 0.30);
        this.ga.noise(0.11, 0.045 + intensity * 0.035, 620, this.ga.sfxBus, "lowpass");
    }

    playRadioOpenSameAsSquad() {
        if (this.ga) playRadioClick(this.ga, true);
    }

    playTeleportWhine() {
        const ctx = this.ctx;
        if (!ctx || !this.ga.sfxBus) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(2100, now);
        osc.frequency.exponentialRampToValueAtTime(920, now + 1.05);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.015, now + 0.06);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 1.08);
        osc.connect(g); g.connect(this.ga.sfxBus);
        osc.start(now); osc.stop(now + 1.12);
    }

    playRefugioVent(on) {
        const ctx = this.ctx;
        if (!on) {
            try { this.ventSrc?.stop(); this.ventSrc?.disconnect(); } catch {}
            try { this.ventGain?.disconnect(); } catch {}
            this.ventSrc = null; this.ventGain = null;
            return;
        }
        if (!ctx || !this.ga.sfxBus || this.ventSrc) return;
        const len = Math.floor(ctx.sampleRate * 2.0);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        const ns = ctx.createBufferSource();
        ns.buffer = buf; ns.loop = true;
        const lp = ctx.createBiquadFilter();
        lp.type = "lowpass"; lp.frequency.value = 340;
        const g = ctx.createGain(); g.gain.value = 0.014;
        ns.connect(lp); lp.connect(g); g.connect(this.ga.sfxBus);
        ns.start();
        this.ventSrc = ns; this.ventGain = g;
    }

    playCameraServoPan(panVal = 0) {
        const ctx = this.ctx;
        if (!ctx || !this.ga.sfxBus) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sawtooth";
        const lp = ctx.createBiquadFilter();
        lp.type = "bandpass"; lp.frequency.value = 920; lp.Q.value = 3.2;
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.linearRampToValueAtTime(195, now + 0.14);
        osc.frequency.linearRampToValueAtTime(115, now + 0.30);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.024, now + 0.04);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
        osc.connect(lp); lp.connect(g);
        if (typeof ctx.createStereoPanner === "function") {
            const pan = ctx.createStereoPanner();
            pan.pan.value = Math.max(-0.9, Math.min(0.9, panVal));
            g.connect(pan); pan.connect(this.ga.sfxBus);
        } else {
            g.connect(this.ga.sfxBus);
        }
        osc.start(now); osc.stop(now + 0.36);
    }

    playCrtSpark() {
        const ctx = this.ctx;
        if (!ctx || !this.ga.sfxBus) return;
        this.ga.noise(0.11, 0.055, 2400, this.ga.sfxBus, "bandpass");
    }

    playRefugioPianoChord() {
        const ctx = this.ctx;
        if (!ctx || !this.ga.sfxBus) return;
        const now = ctx.currentTime;
        // Lonely warm A-minor add9 spaced chord resonating softly with Escuadrón 04:17
        [220.0, 329.63, 493.88, 523.25].forEach((f, idx) => {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = "sine";
            const t0 = now + idx * 0.12;
            osc.frequency.setValueAtTime(f, t0);
            g.gain.setValueAtTime(0.0001, t0);
            g.gain.linearRampToValueAtTime(0.026, t0 + 0.05);
            g.gain.exponentialRampToValueAtTime(0.0001, t0 + 4.4);
            osc.connect(g); g.connect(this.ga.sfxBus);
            osc.start(t0); osc.stop(t0 + 4.6);
        });
    }

    // Plays dry whisper voice MP3 through ethereal ConvolverNode (2.4 s) + gentle 0.38 s delay!
    // Uses preload cache, unlocks/resumes AudioContext, falls back to HTML <audio> before crystal pulse.
    playEchoVoice(src, volMult = 0.95, { onStarted = null, onEnded = null } = {}) {
        this.ga?.unlock?.();
        const ctx = this.ctx;
        if (ctx && ctx.state === "suspended") {
            try { ctx.resume?.().catch?.(() => {}); } catch {}
        }
        let startedNotified = false;
        const notifyStart = () => {
            if (startedNotified) return;
            startedNotified = true;
            onStarted?.();
        };
        const fallbackPulse = () => {
            if (!ctx || !this.ga.sfxBus) { onEnded?.(); return; }
            const now = ctx.currentTime;
            [392, 587.33].forEach((f, i) => {
                const o = ctx.createOscillator();
                const g = ctx.createGain();
                o.type = "sine";
                o.frequency.value = f;
                g.gain.setValueAtTime(0.0001, now + i * 0.15);
                g.gain.linearRampToValueAtTime(0.024, now + 0.08 + i * 0.15);
                g.gain.exponentialRampToValueAtTime(0.0001, now + 2.1 + i * 0.15);
                o.connect(g); g.connect(this.ga.sfxBus);
                o.start(now + i * 0.15); o.stop(now + 2.3 + i * 0.15);
            });
            setTimeout(() => onEnded?.(), 1800);
        };
        const playHtmlFallback = () => {
            if (!src || typeof Audio === "undefined") { fallbackPulse(); return; }
            try {
                const el = new Audio(src);
                el.preload = "auto";
                el.volume = Math.max(0, Math.min(1, (this.ga?.volume ?? 0.9) * (this.ga?.voiceVolume ?? 0.9) * volMult));
                el.addEventListener("ended", () => {
                    if (!this.disposed) this.duckVaultDrone(0.044, 0.85);
                    onEnded?.();
                }, { once: true });
                el.addEventListener("error", () => {
                    fallbackPulse();
                    if (!this.disposed) this.duckVaultDrone(0.044, 0.85);
                }, { once: true });
                el.play().then(notifyStart).catch(() => {
                    fallbackPulse();
                    if (!this.disposed) this.duckVaultDrone(0.044, 0.85);
                });
            } catch {
                fallbackPulse();
                if (!this.disposed) this.duckVaultDrone(0.044, 0.85);
            }
        };
        if (!src) {
            fallbackPulse();
            return;
        }
        if (!ctx || !this.ga?.voiceBus || typeof ctx.decodeAudioData !== "function") {
            playHtmlFallback();
            return;
        }
        this.duckVaultDrone(0.014, 0.45);
        const startDecoded = (buf) => {
            if (this.disposed) return;
            if (ctx.state === "suspended") {
                try { ctx.resume?.().catch?.(() => {}); } catch {}
            }
            const s = ctx.createBufferSource();
            s.buffer = buf;

            const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 180;
            const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 6200;

            const dry = ctx.createGain(); dry.gain.value = 0.88 * volMult;
            const conv = ctx.createConvolver(); conv.buffer = this._buildEchoImpulse(ctx, 2.4, 2.5);
            const wet = ctx.createGain(); wet.gain.value = 0.52 * volMult;

            const delay = ctx.createDelay(1.0); delay.delayTime.value = 0.38;
            const fb = ctx.createGain(); fb.gain.value = 0.24;
            const dWet = ctx.createGain(); dWet.gain.value = 0.26 * volMult;

            s.connect(hp); hp.connect(lp);
            lp.connect(dry); dry.connect(this.ga.voiceBus);
            lp.connect(conv); conv.connect(wet); wet.connect(this.ga.voiceBus);
            lp.connect(delay); delay.connect(fb); fb.connect(delay);
            delay.connect(dWet); dWet.connect(this.ga.voiceBus);

            s.onended = () => {
                if (!this.disposed) this.duckVaultDrone(0.044, 0.85);
                onEnded?.();
            };
            s.start(ctx.currentTime + 0.02);
            notifyStart();
        };
        const cached = this.ga?._voiceCache?.get?.(src);
        if (cached?.buffer) {
            startDecoded(cached.buffer);
            return;
        }
        if (cached?.raw) {
            ctx.decodeAudioData(cached.raw.slice(0))
                .then((buf) => { this.ga?._voiceCache?.set?.(src, { buffer: buf, raw: null }); startDecoded(buf); })
                .catch(playHtmlFallback);
            return;
        }
        if (typeof fetch !== "function") {
            playHtmlFallback();
            return;
        }
        fetch(src)
            .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error("404"))))
            .then((ab) => ctx.decodeAudioData(ab.slice(0)))
            .then((buf) => {
                this.ga?._voiceCache?.set?.(src, { buffer: buf, raw: null });
                startDecoded(buf);
            })
            .catch(playHtmlFallback);
    }

    dispose() {
        this.disposed = true;
        this.stopVaultAmbience();
        this.setInvasionAlarm(false);
        this.playRefugioVent(false);
    }
}
