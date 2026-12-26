// Concert-Grade Web Audio Synthesized Instruments (explicit hardware atTime scheduling!)
// Features stereo panning, felt-hammer piano transients, detuned string ensemble,
// FM music-box celesta, wooden resonant pizzicato, triple-formant choir with vibrato,
// warm contrabass & layered orchestral/electronic drums (kick, snare, hat, openHat, taiko).

import { m2f } from "../../data/music-scores.js";

let _noiseCache = new WeakMap();

export function getNoiseBuffer(ctx) {
    if (!ctx) return null;
    let buf = _noiseCache.get(ctx);
    if (buf) return buf;
    const len = Math.floor(ctx.sampleRate * 1.5);
    buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    _noiseCache.set(ctx, buf);
    return buf;
}

function connectWithPan(ctx, node, dest, pan = 0) {
    if (pan && typeof ctx.createStereoPanner === "function") {
        const panner = ctx.createStereoPanner();
        panner.pan.value = Math.max(-1, Math.min(1, pan));
        node.connect(panner);
        panner.connect(dest);
    } else {
        node.connect(dest);
    }
}

// Expressive Felt Grand Piano (hammer attack noise + 3 warm harmonics + body filter)
export function playPianoAt(ctx, freq, dur, vol, dest, atTime, bright = true, pan = 0) {
    if (!ctx || !dest) return;
    const t = Math.max(ctx.currentTime, atTime);

    const filt = ctx.createBiquadFilter();
    filt.type = "lowpass";
    filt.Q.value = 0.7;
    filt.frequency.setValueAtTime(bright ? Math.min(5800, freq * 7.2) : Math.min(3000, freq * 4.2), t);
    filt.frequency.exponentialRampToValueAtTime(Math.max(380, freq * 1.65), t + Math.min(0.65, dur));

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(vol, t + 0.008);
    env.gain.exponentialRampToValueAtTime(vol * 0.44, t + Math.min(0.22, dur * 0.36));
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    // Subtle felt hammer transient
    const nBuf = getNoiseBuffer(ctx);
    if (nBuf && bright) {
        const hammer = ctx.createBufferSource();
        hammer.buffer = nBuf;
        const hFilt = ctx.createBiquadFilter();
        hFilt.type = "bandpass";
        hFilt.frequency.setValueAtTime(Math.min(4800, freq * 3.5), t);
        hFilt.Q.value = 1.4;
        const hGain = ctx.createGain();
        hGain.gain.setValueAtTime(vol * 0.22, t);
        hGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.022);
        hammer.connect(hFilt); hFilt.connect(hGain); hGain.connect(filt);
        hammer.start(t); hammer.stop(t + 0.026);
    }

    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    const o3 = ctx.createOscillator();
    const g2 = ctx.createGain();
    const g3 = ctx.createGain();

    o1.type = "triangle"; o2.type = "sine"; o3.type = "sine";
    o1.frequency.setValueAtTime(freq, t);
    o2.frequency.setValueAtTime(freq * 2, t); o2.detune.setValueAtTime(2.5, t);
    o3.frequency.setValueAtTime(freq * 3, t); o3.detune.setValueAtTime(-3.0, t);
    g2.gain.value = bright ? 0.32 : 0.16;
    g3.gain.value = bright ? 0.11 : 0.04;

    o1.connect(filt);
    o2.connect(g2); g2.connect(filt);
    o3.connect(g3); g3.connect(filt);
    filt.connect(env);
    connectWithPan(ctx, env, dest, pan);

    const stopAt = t + dur + 0.04;
    o1.start(t); o2.start(t); o3.start(t);
    o1.stop(stopAt); o2.stop(stopAt); o3.stop(stopAt);
}

// Lush Wide Stereo Detuned String Ensemble
export function playStringsAt(ctx, midiChord, dur, vol, dest, atTime) {
    if (!ctx || !dest || !midiChord?.length) return;
    const t = Math.max(ctx.currentTime, atTime);
    const perNote = vol / Math.max(1, midiChord.length * 0.85);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(perNote, t + Math.min(0.48, dur * 0.28));
    env.gain.setValueAtTime(perNote * 0.88, t + dur * 0.72);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    const filt = ctx.createBiquadFilter();
    filt.type = "lowpass";
    filt.frequency.setValueAtTime(980, t);
    filt.frequency.linearRampToValueAtTime(1750, t + dur * 0.45);
    filt.frequency.linearRampToValueAtTime(920, t + dur);

    filt.connect(env); env.connect(dest);

    const stopAt = t + dur + 0.06;
    midiChord.forEach((m, idx) => {
        const f = m2f(m);
        const basePan = midiChord.length > 1 ? ((idx / (midiChord.length - 1)) * 1.1 - 0.55) : 0;
        for (const [detune, pOff] of [[-7.5, -0.22], [7.5, 0.22]]) {
            const o = ctx.createOscillator();
            o.type = "sawtooth";
            o.frequency.setValueAtTime(f, t);
            o.detune.setValueAtTime(detune, t);
            connectWithPan(ctx, o, filt, basePan + pOff);
            o.start(t); o.stop(stopAt);
        }
    });
}

// Crystalline FM Celesta / Lunar Music-Box
export function playCelestaAt(ctx, freq, dur, vol, dest, atTime, pan = 0) {
    if (!ctx || !dest) return;
    const t = Math.max(ctx.currentTime, atTime);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(vol, t + 0.005);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    // Subtle FM bell shimmer
    const carrier = ctx.createOscillator();
    const mod = ctx.createOscillator();
    const modGain = ctx.createGain();
    carrier.type = "sine"; mod.type = "sine";
    carrier.frequency.setValueAtTime(freq, t);
    mod.frequency.setValueAtTime(freq * 3.0, t);
    modGain.gain.setValueAtTime(freq * 0.52, t);
    modGain.gain.exponentialRampToValueAtTime(0.5, t + Math.min(0.28, dur * 0.45));

    mod.connect(modGain); modGain.connect(carrier.frequency);
    carrier.connect(env);
    connectWithPan(ctx, env, dest, pan);

    const stopAt = t + dur + 0.03;
    carrier.start(t); mod.start(t);
    carrier.stop(stopAt); mod.stop(stopAt);
}

// Woody Acoustic Pizzicato / Marimba (for Chess Floor & UNIDAD-M3R Shop)
export function playPizzicatoAt(ctx, freq, dur, vol, dest, atTime, pan = 0) {
    if (!ctx || !dest) return;
    const t = Math.max(ctx.currentTime, atTime);
    const playDur = Math.min(0.28, dur);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(vol, t + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0001, t + playDur);

    const body = ctx.createBiquadFilter();
    body.type = "bandpass";
    body.frequency.setValueAtTime(Math.max(260, freq * 1.6), t);
    body.Q.value = 1.2;

    const o = ctx.createOscillator();
    o.type = "triangle";
    o.frequency.setValueAtTime(freq * 1.022, t);
    o.frequency.exponentialRampToValueAtTime(freq, t + 0.022);

    o.connect(body); body.connect(env);
    connectWithPan(ctx, env, dest, pan);
    o.start(t); o.stop(t + playDur + 0.02);
}

// Expressive Bowed Solo Violin / Cello Lead (delayed blooming vibrato + warm singing formant!)
export function playViolinLeadAt(ctx, freq, dur, vol, dest, atTime, pan = 0) {
    if (!ctx || !dest) return;
    const t = Math.max(ctx.currentTime, atTime);
    const atk = Math.min(0.085, dur * 0.24);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(vol, t + atk);
    env.gain.setValueAtTime(vol * 0.86, t + dur * 0.72);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    // Gentle singing vocal vibrato that fades in after bow attack
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = freq > 500 ? 5.6 : 4.8;
    lfoGain.gain.setValueAtTime(0.001, t);
    lfoGain.gain.linearRampToValueAtTime(freq * 0.0075, t + Math.min(0.24, dur * 0.5));
    lfo.connect(lfoGain);

    // Warm resonant body filter (singing wooden bridge resonance)
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.Q.value = 1.6;
    lp.frequency.setValueAtTime(Math.min(4400, freq * 2.8), t);
    lp.frequency.linearRampToValueAtTime(Math.min(5400, freq * 4.4), t + atk + 0.08);
    lp.frequency.exponentialRampToValueAtTime(Math.max(460, freq * 2.1), t + dur);

    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    o1.type = "sawtooth";
    o2.type = "triangle";
    o1.frequency.setValueAtTime(freq, t);
    o2.frequency.setValueAtTime(freq, t);
    o2.detune.setValueAtTime(4.5, t);
    lfoGain.connect(o1.frequency);
    lfoGain.connect(o2.frequency);

    const g1 = ctx.createGain(); g1.gain.value = 0.58;
    const g2 = ctx.createGain(); g2.gain.value = 0.52;

    o1.connect(g1); g1.connect(lp);
    o2.connect(g2); g2.connect(lp);
    lp.connect(env);
    connectWithPan(ctx, env, dest, pan);

    const stopAt = t + dur + 0.05;
    lfo.start(t); lfo.stop(stopAt);
    o1.start(t); o2.start(t);
    o1.stop(stopAt); o2.stop(stopAt);
}

// Ethereal Triple-Formant Vocal Choir Pad with subtle Vibrato (NieR signature!)
export function playChoirPadAt(ctx, freq, dur, vol, dest, atTime) {
    if (!ctx || !dest) return;
    const t = Math.max(ctx.currentTime, atTime);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(vol, t + Math.min(0.36, dur * 0.32));
    env.gain.setValueAtTime(vol * 0.9, t + dur * 0.72);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    // Gentle human vocal vibrato LFO
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 5.1;
    lfoGain.gain.value = freq * 0.0055;
    lfo.connect(lfoGain);

    // "Ah" -> "Oh" triple vowel formant bank
    const formants = [
        { hz: 680, q: 3.4, g: 1.0 },
        { hz: 1220, q: 4.0, g: 0.72 },
        { hz: 2450, q: 5.0, g: 0.28 }
    ];
    const mix = ctx.createGain();
    mix.connect(env); env.connect(dest);

    const filters = formants.map((fm) => {
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass"; bp.frequency.value = fm.hz; bp.Q.value = fm.q;
        const fg = ctx.createGain(); fg.gain.value = fm.g;
        bp.connect(fg); fg.connect(mix);
        return bp;
    });

    const stopAt = t + dur + 0.06;
    lfo.start(t); lfo.stop(stopAt);
    for (const det of [-6, 0, 6]) {
        const o = ctx.createOscillator();
        o.type = "sawtooth";
        o.frequency.setValueAtTime(freq, t);
        o.detune.setValueAtTime(det, t);
        lfoGain.connect(o.frequency);
        for (const bp of filters) o.connect(bp);
        o.start(t); o.stop(stopAt);
    }
}

// Warm Resonant Contrabass / Cello Anchor (sub sine + soft filtered body)
export function playAcousticBassAt(ctx, freq, dur, vol, dest, atTime) {
    if (!ctx || !dest) return;
    const t = Math.max(ctx.currentTime, atTime);
    const filt = ctx.createBiquadFilter();
    filt.type = "lowpass";
    filt.frequency.setValueAtTime(390, t);
    filt.frequency.exponentialRampToValueAtTime(190, t + Math.min(0.6, dur));

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(vol, t + 0.03);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    const oSub = ctx.createOscillator();
    const oBody = ctx.createOscillator();
    const gBody = ctx.createGain();
    oSub.type = "sine"; oBody.type = "triangle";
    oSub.frequency.setValueAtTime(freq, t);
    oBody.frequency.setValueAtTime(freq, t);
    gBody.gain.value = 0.55;

    oSub.connect(env);
    oBody.connect(gBody); gBody.connect(filt); filt.connect(env);
    env.connect(dest);

    const stopAt = t + dur + 0.04;
    oSub.start(t); oBody.start(t);
    oSub.stop(stopAt); oBody.stop(stopAt);
}

// Layered Studio Percussion (kick, snare, hat, openHat, taiko)
export function playPercAt(ctx, type, vol, dest, atTime) {
    if (!ctx || !dest) return;
    const t = Math.max(ctx.currentTime, atTime);
    const nBuf = getNoiseBuffer(ctx);

    if (type === "kick") {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(132, t);
        o.frequency.exponentialRampToValueAtTime(38, t + 0.13);
        g.gain.setValueAtTime(vol, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.21);
        o.connect(g); g.connect(dest);
        o.start(t); o.stop(t + 0.22);

        // Crisp beater click transient
        if (nBuf) {
            const click = ctx.createBufferSource();
            click.buffer = nBuf;
            const cf = ctx.createBiquadFilter();
            cf.type = "highpass"; cf.frequency.value = 1800;
            const cg = ctx.createGain();
            cg.gain.setValueAtTime(vol * 0.22, t);
            cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.016);
            click.connect(cf); cf.connect(cg); cg.connect(dest);
            click.start(t); click.stop(t + 0.02);
        }
    } else if (type === "taiko") {
        // Deep resonant orchestral war drum for Boss & Intense Menu!
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(98, t);
        o.frequency.exponentialRampToValueAtTime(44, t + 0.28);
        g.gain.setValueAtTime(vol * 1.15, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
        o.connect(g); g.connect(dest);
        o.start(t); o.stop(t + 0.38);
        if (nBuf) {
            const skin = ctx.createBufferSource();
            skin.buffer = nBuf;
            const sf = ctx.createBiquadFilter();
            sf.type = "lowpass"; sf.frequency.value = 460;
            const sg = ctx.createGain();
            sg.gain.setValueAtTime(vol * 0.55, t);
            sg.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
            skin.connect(sf); sf.connect(sg); sg.connect(dest);
            skin.start(t); skin.stop(t + 0.16);
        }
    } else if (type === "snare") {
        if (nBuf) {
            const n = ctx.createBufferSource();
            n.buffer = nBuf;
            const nf = ctx.createBiquadFilter();
            nf.type = "bandpass"; nf.frequency.value = 2350; nf.Q.value = 0.85;
            const ng = ctx.createGain();
            ng.gain.setValueAtTime(vol, t);
            ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.095);
            n.connect(nf); nf.connect(ng); ng.connect(dest);
            n.start(t); n.stop(t + 0.11);
        }
        const body = ctx.createOscillator();
        const bg = ctx.createGain();
        body.type = "triangle";
        body.frequency.setValueAtTime(192, t);
        body.frequency.exponentialRampToValueAtTime(92, t + 0.055);
        bg.gain.setValueAtTime(vol * 0.5, t);
        bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
        body.connect(bg); bg.connect(dest);
        body.start(t); body.stop(t + 0.08);
    } else if (type === "hat" || type === "openHat") {
        if (!nBuf) return;
        const dur = type === "openHat" ? 0.12 : 0.028;
        const n = ctx.createBufferSource();
        n.buffer = nBuf;
        const hf = ctx.createBiquadFilter();
        hf.type = "highpass"; hf.frequency.value = type === "openHat" ? 5800 : 7200;
        const hg = ctx.createGain();
        hg.gain.setValueAtTime(vol, t);
        hg.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        n.connect(hf); hf.connect(hg); hg.connect(dest);
        n.start(t); n.stop(t + dur + 0.01);
    }
}
