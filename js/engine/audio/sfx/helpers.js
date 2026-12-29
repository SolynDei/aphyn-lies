// Shared Web Audio Synthesis Helpers for Action SFX & Voice Blips
import { getNoiseBuffer } from "../instruments.js";

export function randRange(min, max) {
    return min + Math.random() * (max - min);
}

export function playToneAt(ctx, dest, freq, dur, wave, vol, atTime, slideTo = null) {
    if (!ctx || !dest) return;
    const t = Math.max(ctx.currentTime, atTime);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(Math.max(24, freq), t);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(24, slideTo), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + Math.min(0.008, dur * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(dest);
    osc.start(t); osc.stop(t + dur + 0.02);
}

export function playNoiseAt(ctx, dest, dur, vol, filterHz, atTime, filterType = "lowpass", q = 0.9, slideHz = null) {
    const nBuf = getNoiseBuffer(ctx);
    if (!ctx || !dest || !nBuf) return;
    const t = Math.max(ctx.currentTime, atTime);
    const src = ctx.createBufferSource();
    src.buffer = nBuf;
    const filt = ctx.createBiquadFilter();
    filt.type = filterType;
    filt.Q.value = q;
    filt.frequency.setValueAtTime(Math.max(40, filterHz), t);
    if (slideHz !== null) filt.frequency.exponentialRampToValueAtTime(Math.max(40, slideHz), t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filt); filt.connect(g); g.connect(dest);
    src.start(t, Math.random() * 0.35);
    src.stop(t + dur + 0.02);
}
