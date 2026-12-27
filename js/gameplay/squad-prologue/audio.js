// Squad Prologue «Escuadrón 04:17» — Lightweight Web Audio Controller
// Hooks cleanly into the repository's existing GameAudio context & buses (zero duplicate AudioContexts!).
// 100% DOM-free & headless-safe in Node.js.

export class SquadPrologueAudio {
    constructor(gameAudio = null) {
        this.gameAudio = gameAudio;
        this.ambOsc = null;
        this.ambGain = null;
        this.ambNoise = null;
        this.ambNoiseGain = null;
        this.ambFilter = null;
        this.skyOsc = null;
        this.skyGain = null;
        this.noiseBuf = null;
        this.activeNodes = new Set();
        this.disposed = false;
    }

    get ctx() {
        return this.gameAudio?.ctx || null;
    }

    get canPlay() {
        return !this.disposed && Boolean(this.gameAudio?.enabled && !this.gameAudio?.focusMuted && this.ctx && this.ctx.state === "running");
    }

    get dest() {
        return this.gameAudio?.sfxBus || this.gameAudio?.masterGain || this.ctx?.destination || null;
    }

    ensureNoiseBuffer() {
        const ctx = this.ctx;
        if (!ctx || this.noiseBuf) return this.noiseBuf;
        const len = Math.floor(ctx.sampleRate * 1.2);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
        this.noiseBuf = buf;
        return buf;
    }

    track(node) {
        this.activeNodes.add(node);
        try {
            node.onended = () => this.activeNodes.delete(node);
        } catch {}
        return node;
    }

    startAmbience() {
        if (this.disposed || this.ambOsc) return;
        const ctx = this.ctx;
        const dest = this.dest;
        if (!ctx || !dest || !this.gameAudio?.enabled) return;

        // Low pressurized lunar hum (almost subliminal)
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = 48;
        g.gain.value = 0.0001;
        osc.connect(g);
        g.connect(dest);
        osc.start();
        g.gain.linearRampToValueAtTime(0.055, ctx.currentTime + 0.8);
        this.ambOsc = osc;
        this.ambGain = g;

        // Subtle filtered static floor that rises subtly approaching 04:17 AM
        const nBuf = this.ensureNoiseBuffer();
        if (nBuf) {
            const ns = ctx.createBufferSource();
            ns.buffer = nBuf;
            ns.loop = true;
            const filt = ctx.createBiquadFilter();
            filt.type = "bandpass";
            filt.frequency.value = 920;
            filt.Q.value = 1.6;
            const ng = ctx.createGain();
            ng.gain.value = 0.004;
            ns.connect(filt);
            filt.connect(ng);
            ng.connect(dest);
            ns.start();
            this.ambNoise = ns;
            this.ambNoiseGain = ng;
            this.ambFilter = filt;
        }
    }

    setAmbienceTension(level = 0) {
        const ctx = this.ctx;
        if (!ctx || !this.ambGain) return;
        const t = Math.max(0, Math.min(1, level));
        const now = ctx.currentTime;
        this.ambOsc?.frequency?.setTargetAtTime(48 - t * 10, now, 0.25);
        this.ambGain.gain.setTargetAtTime(0.052 + t * 0.038, now, 0.25);
        this.ambNoiseGain?.gain?.setTargetAtTime(0.004 + t * 0.032, now, 0.2);
        this.ambFilter?.frequency?.setTargetAtTime(920 + t * 1150, now, 0.25);
    }

    stopCombatAmbience() {
        const ctx = this.ctx;
        const now = ctx?.currentTime || 0;
        try {
            if (this.ambGain && ctx) {
                this.ambGain.gain.cancelScheduledValues(now);
                this.ambGain.gain.setTargetAtTime(0.0001, now, 0.06);
            }
            if (this.ambNoiseGain && ctx) {
                this.ambNoiseGain.gain.cancelScheduledValues(now);
                this.ambNoiseGain.gain.setTargetAtTime(0.0001, now, 0.05);
            }
        } catch {}
        const oldOsc = this.ambOsc, oldNs = this.ambNoise;
        this.ambOsc = null; this.ambGain = null;
        this.ambNoise = null; this.ambNoiseGain = null; this.ambFilter = null;
        setTimeout(() => {
            try { oldOsc?.stop(); oldOsc?.disconnect(); } catch {}
            try { oldNs?.stop(); oldNs?.disconnect(); } catch {}
        }, 280);
    }

    enterSilentSky() {
        this.stopCombatAmbience();
        if (this.disposed || this.skyOsc || !this.canPlay) return;
        const ctx = this.ctx;
        const dest = this.dest;
        if (!ctx || !dest) return;
        // Barely perceptible deep calm air drone
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = 55;
        g.gain.value = 0.0001;
        osc.connect(g);
        g.connect(dest);
        osc.start();
        g.gain.linearRampToValueAtTime(0.016, ctx.currentTime + 1.8);
        this.skyOsc = osc;
        this.skyGain = g;
    }

    playRadioBlip(speaker = "central") {
        if (!this.canPlay) return;
        const ctx = this.ctx;
        const dest = this.gameAudio?.voiceBus || this.dest;
        if (!dest) return;
        const now = ctx.currentTime;
        const baseMap = { central: 520, "01": 330, "02": 410, "03": 470, "04": 370, system: 190 };
        const base = baseMap[speaker] || 420;
        const osc = this.track(ctx.createOscillator());
        const g = ctx.createGain();
        osc.type = speaker === "central" ? "triangle" : "square";
        osc.frequency.setValueAtTime(base + (Math.random() - 0.5) * 90, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(speaker === "central" ? 0.022 : 0.016, now + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.036);
        osc.connect(g);
        g.connect(dest);
        osc.start(now);
        osc.stop(now + 0.042);
    }

    playRadioOpen(staticAmt = 0.1) {
        if (!this.canPlay) return;
        const ctx = this.ctx;
        const dest = this.dest;
        if (!dest) return;
        const now = ctx.currentTime;
        const osc = this.track(ctx.createOscillator());
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(1180, now);
        osc.frequency.exponentialRampToValueAtTime(840, now + 0.04);
        g.gain.setValueAtTime(0.018, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
        osc.connect(g);
        g.connect(dest);
        osc.start(now);
        osc.stop(now + 0.06);
        if (staticAmt > 0.15) this.playStaticBurst(staticAmt * 0.65, 0.11);
    }

    playStaticBurst(intensity = 0.4, dur = 0.12) {
        if (!this.canPlay) return;
        const ctx = this.ctx;
        const dest = this.dest;
        const nBuf = this.ensureNoiseBuffer();
        if (!dest || !nBuf) return;
        const now = ctx.currentTime;
        const src = this.track(ctx.createBufferSource());
        src.buffer = nBuf;
        const filt = ctx.createBiquadFilter();
        filt.type = "bandpass";
        filt.frequency.value = 1600 + Math.random() * 1400;
        filt.Q.value = 1.1;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.055 * Math.max(0.1, Math.min(1, intensity)), now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        src.connect(filt);
        filt.connect(g);
        g.connect(dest);
        src.start(now, Math.random() * 0.4, dur + 0.02);
    }

    playClockTick(isFinal = false) {
        if (!this.canPlay) return;
        const ctx = this.ctx;
        const dest = this.dest;
        if (!dest) return;
        const now = ctx.currentTime;
        const osc = this.track(ctx.createOscillator());
        const g = ctx.createGain();
        osc.type = isFinal ? "sawtooth" : "square";
        osc.frequency.setValueAtTime(isFinal ? 160 : 1240, now);
        osc.frequency.exponentialRampToValueAtTime(isFinal ? 52 : 620, now + (isFinal ? 0.18 : 0.028));
        g.gain.setValueAtTime(isFinal ? 0.09 : 0.032, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + (isFinal ? 0.22 : 0.032));
        osc.connect(g);
        g.connect(dest);
        osc.start(now);
        osc.stop(now + (isFinal ? 0.24 : 0.04));
    }

    playLaser(isPlayer = true) {
        if (!this.canPlay) return;
        const ctx = this.ctx;
        const dest = this.dest;
        if (!dest) return;
        const now = ctx.currentTime;
        const osc = this.track(ctx.createOscillator());
        const g = ctx.createGain();
        osc.type = isPlayer ? "triangle" : "square";
        osc.frequency.setValueAtTime(isPlayer ? 880 : 620, now);
        osc.frequency.exponentialRampToValueAtTime(isPlayer ? 240 : 190, now + 0.085);
        g.gain.setValueAtTime(isPlayer ? 0.068 : 0.044, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
        osc.connect(g);
        g.connect(dest);
        osc.start(now);
        osc.stop(now + 0.1);
    }

    playDash() {
        if (!this.canPlay) return;
        this.playStaticBurst(0.55, 0.16);
        const ctx = this.ctx;
        const dest = this.dest;
        if (!dest) return;
        const now = ctx.currentTime;
        const osc = this.track(ctx.createOscillator());
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(520, now + 0.14);
        g.gain.setValueAtTime(0.05, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
        osc.connect(g);
        g.connect(dest);
        osc.start(now);
        osc.stop(now + 0.17);
    }

    playEnemyHit() {
        if (!this.canPlay) return;
        const ctx = this.ctx;
        const dest = this.dest;
        if (!dest) return;
        const now = ctx.currentTime;
        const osc = this.track(ctx.createOscillator());
        const g = ctx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(280, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.045);
        g.gain.setValueAtTime(0.082, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
        osc.connect(g);
        g.connect(dest);
        osc.start(now);
        osc.stop(now + 0.055);
    }

    playEnemyPop() {
        if (!this.canPlay) return;
        const ctx = this.ctx;
        const dest = this.dest;
        if (!dest) return;
        const now = ctx.currentTime;
        const osc = this.track(ctx.createOscillator());
        const g = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(195, now);
        osc.frequency.exponentialRampToValueAtTime(48, now + 0.16);
        g.gain.setValueAtTime(0.165, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
        osc.connect(g);
        g.connect(dest);
        osc.start(now);
        osc.stop(now + 0.19);
        this.playStaticBurst(0.55, 0.12);
    }

    playWarpBoost(isBrake = false) {
        if (!this.canPlay) return;
        const ctx = this.ctx;
        const dest = this.dest;
        if (!dest) return;
        const now = ctx.currentTime;
        const sub = this.track(ctx.createOscillator());
        const sg = ctx.createGain();
        sub.type = isBrake ? "triangle" : "sawtooth";
        const filt = ctx.createBiquadFilter();
        filt.type = "lowpass";
        filt.frequency.setValueAtTime(isBrake ? 920 : 180, now);
        filt.frequency.exponentialRampToValueAtTime(isBrake ? 120 : 1480, now + (isBrake ? 0.55 : 0.72));
        sub.frequency.setValueAtTime(isBrake ? 240 : 62, now);
        sub.frequency.exponentialRampToValueAtTime(isBrake ? 48 : 220, now + (isBrake ? 0.55 : 0.72));
        sg.gain.setValueAtTime(0.0001, now);
        sg.gain.linearRampToValueAtTime(isBrake ? 0.16 : 0.14, now + 0.06);
        sg.gain.exponentialRampToValueAtTime(0.0001, now + (isBrake ? 0.65 : 0.85));
        sub.connect(filt);
        filt.connect(sg);
        sg.connect(dest);
        sub.start(now);
        sub.stop(now + (isBrake ? 0.70 : 0.90));
        this.playStaticBurst(isBrake ? 0.52 : 0.68, isBrake ? 0.42 : 0.58);
    }

    playRailgun() {
        if (!this.canPlay) return;
        const ctx = this.ctx;
        const dest = this.dest;
        if (!dest) return;
        const now = ctx.currentTime;
        const osc = this.track(ctx.createOscillator());
        const g = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(1480, now);
        osc.frequency.exponentialRampToValueAtTime(140, now + 0.19);
        g.gain.setValueAtTime(0.145, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.21);
        osc.connect(g);
        g.connect(dest);
        osc.start(now);
        osc.stop(now + 0.22);
        this.playStaticBurst(0.62, 0.14);
    }

    playPemBlast(orbital = false) {
        if (!this.canPlay) return;
        const ctx = this.ctx;
        const dest = this.dest;
        if (!dest) return;
        const now = ctx.currentTime;

        // Colossal sub-bass electromagnetic drop (deeper & wider during the orbital globe shot!)
        const sub = this.track(ctx.createOscillator());
        const sg = ctx.createGain();
        sub.type = "sine";
        sub.frequency.setValueAtTime(orbital ? 98 : 138, now);
        sub.frequency.exponentialRampToValueAtTime(orbital ? 22 : 34, now + (orbital ? 3.2 : 1.8));
        sg.gain.setValueAtTime(orbital ? 0.30 : 0.22, now);
        sg.gain.exponentialRampToValueAtTime(0.0001, now + (orbital ? 3.4 : 2.0));
        sub.connect(sg);
        sg.connect(dest);
        sub.start(now);
        sub.stop(now + (orbital ? 3.5 : 2.1));

        // Metallic dissonant harmonic ring
        const ring = this.track(ctx.createOscillator());
        const rg = ctx.createGain();
        ring.type = "sawtooth";
        const rFilt = ctx.createBiquadFilter();
        rFilt.type = "lowpass";
        rFilt.frequency.setValueAtTime(orbital ? 1480 : 1950, now);
        rFilt.frequency.exponentialRampToValueAtTime(120, now + (orbital ? 2.8 : 1.6));
        ring.frequency.setValueAtTime(orbital ? 148 : 196, now);
        ring.frequency.exponentialRampToValueAtTime(42, now + (orbital ? 2.6 : 1.5));
        rg.gain.setValueAtTime(orbital ? 0.13 : 0.10, now);
        rg.gain.exponentialRampToValueAtTime(0.0001, now + (orbital ? 2.8 : 1.7));
        ring.connect(rFilt);
        rFilt.connect(rg);
        rg.connect(dest);
        ring.start(now);
        ring.stop(now + (orbital ? 2.9 : 1.8));

        this.playStaticBurst(orbital ? 0.85 : 0.95, orbital ? 1.05 : 0.65);
    }

    playUnitLost() {
        if (!this.canPlay) return;
        const ctx = this.ctx;
        const dest = this.dest;
        if (!dest) return;
        const now = ctx.currentTime;
        const osc = this.track(ctx.createOscillator());
        const g = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(460, now);
        osc.frequency.exponentialRampToValueAtTime(72, now + 0.24);
        g.gain.setValueAtTime(0.06, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
        osc.connect(g);
        g.connect(dest);
        osc.start(now);
        osc.stop(now + 0.28);
        this.playStaticBurst(0.75, 0.22);
    }

    dispose() {
        this.disposed = true;
        this.stopCombatAmbience();
        if (this.skyOsc) {
            try { this.skyOsc.stop(); this.skyOsc.disconnect(); } catch {}
            this.skyOsc = null; this.skyGain = null;
        }
        for (const n of this.activeNodes) {
            try { n.stop?.(); n.disconnect?.(); } catch {}
        }
        this.activeNodes.clear();
    }
}
