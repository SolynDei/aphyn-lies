// Character Formant & Squad-Drone Speech Blip Synthesizers
import { playToneAt, playNoiseAt } from "./helpers.js";

// Upgraded Formant-Filtered Character Voice Blips (genuine vowel formants F1/F2!)
const VOWEL_FORMANTS = {
    a: { semi: 0.4, f1: 730, f2: 1180 },
    e: { semi: 1.6, f1: 520, f2: 1840 },
    i: { semi: 3.1, f1: 310, f2: 2290 },
    o: { semi: -1.4, f1: 490, f2: 880 },
    u: { semi: -2.6, f1: 320, f2: 710 },
    y: { semi: 2.5, f1: 360, f2: 2050 }
};

export function playFormantVoiceBlip(audio, char, speaker = "SAPHYNIEL", portrait = "neutral", info = {}) {
    const ctx = audio.ctx;
    const bus = audio.voiceBus;
    if (!ctx || !bus || !char) return;

    const clean = char.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    if (!/[A-Za-z0-9]/.test(clean)) return;

    const low = clean.toLowerCase();
    const isUpper = clean !== low && (info.index || 0) > 0;
    const sp = String(speaker || "SAPHYNIEL").toUpperCase();
    const vf = VOWEL_FORMANTS[low];
    let semi = vf ? vf.semi : (((low.charCodeAt(0) * 7) % 7) - 3) * 0.55;

    const prog = info.progress || 0;
    if (info.isQuestion && prog > 0.68) semi += (prog - 0.68) * 10;
    if (info.isExclaim) semi += 1.0;
    if (info.isEllipsis && prog > 0.6) semi -= 1.6;
    if (isUpper) semi += 1.2;

    let baseHz = 365, dur = 0.052, vol = 0.058, glideRatio = 1.05, wave = "sawtooth", useFormant = true;

    if (sp.includes("SAN-TIER")) {
        const isMouseLine = String(portrait || "").toLowerCase().includes("mouse");
        baseHz = isMouseLine ? 510 : 285;
        wave = isMouseLine ? "triangle" : "square";
        dur = isMouseLine ? 0.042 : 0.048;
        vol = isMouseLine ? 0.042 : 0.034;
        useFormant = true;
        glideRatio = isMouseLine ? 1.24 : ((low.charCodeAt(0) % 2 === 0) ? 1.14 : 0.88);
    } else if (sp.includes("UNIDAD") || sp.includes("M3R") || sp.includes("ROBOT")) {
        baseHz = 260; wave = "square"; dur = 0.044; vol = 0.032; useFormant = true;
        semi = Math.round(semi * 1.4);
        glideRatio = (low.charCodeAt(0) % 2 === 0) ? 1.12 : 0.90;
    } else if (sp.includes("ARCHIVO") || sp.includes("SISTEMA") || sp.includes("OBSERVA")) {
        baseHz = sp.includes("OBSERVA") ? 420 : 510;
        wave = "sine"; dur = 0.030; vol = 0.022; glideRatio = 1.0; useFormant = false;
    } else if (sp.includes("PILOTO")) {
        baseHz = 235; wave = "sawtooth"; dur = 0.046; vol = 0.048; glideRatio = 1.02;
    } else {
        const p = String(portrait || "neutral").toLowerCase();
        if (p === "excited" || p === "happy") { baseHz = 435; glideRatio = 1.12; vol = 0.064; }
        else if (p === "angry") { baseHz = 395; glideRatio = 0.92; vol = 0.056; dur = 0.044; }
        else if (p === "sad" || p === "sleepy") { baseHz = 310; glideRatio = 0.93; vol = 0.050; dur = 0.062; }
        else if (p === "smug" || p === "blush") { baseHz = 360; glideRatio = 1.09; vol = 0.056; }
        else if (p === "serious" || sp.includes("APHYL")) { baseHz = 285; glideRatio = 0.91; vol = 0.052; dur = 0.056; }
        else if (p === "confused" || p === "worried") { baseHz = 390; glideRatio = 1.10; vol = 0.054; }
    }

    const volScale = Number.isFinite(info.volScale) ? Math.max(0, Math.min(1.5, info.volScale)) : 1.0;
    vol *= volScale;
    const freq = Math.max(150, Math.min(920, baseHz * Math.pow(2, semi / 12)));
    const endFreq = Math.max(130, Math.min(1040, freq * glideRatio));
    const t = ctx.currentTime;

    if (!useFormant) {
        playToneAt(ctx, bus, freq, dur, wave, vol, t, endFreq);
        return;
    }

    // Dual vocal formant filter bank (sounds dramatically warmer and more expressive than raw waves!)
    const f1Hz = (vf?.f1 || 520) * (sp.includes("PILOTO") ? 0.85 : 1.0);
    const f2Hz = (vf?.f2 || 1480) * (sp.includes("UNIDAD") ? 0.78 : 1.0);

    const osc = ctx.createOscillator();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(endFreq, t + dur);

    const f1 = ctx.createBiquadFilter(); f1.type = "bandpass"; f1.frequency.value = f1Hz; f1.Q.value = 3.2;
    const f2 = ctx.createBiquadFilter(); f2.type = "bandpass"; f2.frequency.value = f2Hz; f2.Q.value = 4.2;
    const g2 = ctx.createGain(); g2.gain.value = 0.65;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(vol, t + 0.007);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    osc.connect(f1); osc.connect(f2);
    f1.connect(env);
    f2.connect(g2); g2.connect(env);
    env.connect(bus);

    osc.start(t); osc.stop(t + dur + 0.015);
}

// Expressive Robotic Squad-Drone Speech Synth (melodic, syllable-aware droid cadence, NOT R2-D2 clone!)
// Maps vowels to formant+glide chirps, consonants to crisp micro-ticks/fricatives, and punctuation to emotional inflections.
const DRONE_PROFILES = {
    "01": { baseHz: 315, wave: "triangle", vol: 0.165, wobbleHz: 11, bright: 0.90 }, // Calm steady escort
    "02": { baseHz: 395, wave: "sine",     vol: 0.175, wobbleHz: 14, bright: 1.05 }, // Balanced lead drone
    "03": { baseHz: 478, wave: "triangle", vol: 0.160, wobbleHz: 19, bright: 1.22 }, // Nimble scout chirp
    "04": { baseHz: 348, wave: "sawtooth", vol: 0.125, wobbleHz: 24, bright: 0.98 }  // Cautious raspy analyst
};

const DRONE_VOWEL_GLIDE = {
    a: { semi: 0.0,  glide: 1.06, dur: 0.068 },
    e: { semi: 2.2,  glide: 1.14, dur: 0.060 },
    i: { semi: 4.4,  glide: 1.18, dur: 0.056 },
    o: { semi: -1.8, glide: 0.90, dur: 0.066 },
    u: { semi: -3.2, glide: 0.84, dur: 0.064 },
    y: { semi: 3.1,  glide: 1.10, dur: 0.055 }
};

export function playDroneSpeechBlip(audio, char, speaker = "UNIDAD 02", info = {}) {
    const ctx = audio.ctx;
    const bus = audio.voiceBus;
    if (!ctx || !bus || !char) return;
    if (char === " " || char === "\n" || char === "«" || char === "»" || char === "\"" || char === "“" || char === "”") return;

    const unitMatch = String(speaker || "").match(/0([1-4])/);
    const id = unitMatch ? `0${unitMatch[1]}` : "02";
    const prof = DRONE_PROFILES[id] || DRONE_PROFILES["02"];
    const t = ctx.currentTime;
    const prog = Math.max(0, Math.min(1, info.progress || 0));

    // Punctuation emotional cadence (makes drone phrasing sound alive & semi-intelligible!)
    if (char === "?" || char === "¿") {
        const f0 = prof.baseHz * 1.15;
        playToneAt(ctx, bus, f0, 0.072, prof.wave, prof.vol * 1.05, t, f0 * 1.52);
        playToneAt(ctx, bus, f0 * 1.48, 0.055, "sine", prof.vol * 0.55, t + 0.052, f0 * 1.72);
        return;
    }
    if (char === "!" || char === "¡") {
        const f0 = prof.baseHz * 1.24;
        playToneAt(ctx, bus, f0, 0.048, "triangle", prof.vol * 1.18, t, f0 * 1.38);
        playNoiseAt(ctx, bus, 0.022, 0.024, 2900, t, "bandpass", 2.2);
        return;
    }
    if (char === "." || char === "…" || char === "—") {
        const f0 = prof.baseHz * 0.96;
        playToneAt(ctx, bus, f0, 0.078, "sine", prof.vol * 0.85, t, f0 * 0.72);
        return;
    }
    if (char === "," || char === ";" || char === ":") {
        playToneAt(ctx, bus, prof.baseHz * 1.02, 0.040, "sine", prof.vol * 0.62, t, prof.baseHz * 0.94);
        return;
    }

    const clean = char.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    if (!/[a-z0-9]/.test(clean)) return;

    const vf = VOWEL_FORMANTS[clean];
    const dg = DRONE_VOWEL_GLIDE[clean];

    // Sibilants & soft fricatives -> articulated micro metallic radio whisper
    if ("sfzcxjr".includes(clean)) {
        playNoiseAt(ctx, bus, 0.028, 0.062 * prof.bright, 2100 + (clean.charCodeAt(0) % 5) * 280, t, "bandpass", 2.1);
    }

    const code = clean.charCodeAt(0);
    let semi = dg ? dg.semi : (((code * 11) % 9) - 4) * 0.65;
    if (info.isQuestion && prog > 0.65) semi += (prog - 0.65) * 14;
    if (info.isExclaim) semi += 1.4;
    if (info.isEllipsis && prog > 0.58) semi -= 1.8;

    const dur = dg ? dg.dur : 0.036;
    const freq = Math.max(195, Math.min(1080, prof.baseHz * Math.pow(2, semi / 12)));
    const endFreq = Math.max(165, Math.min(1260, freq * (dg ? dg.glide : (code % 2 === 0 ? 1.09 : 0.91))));

    // Core harmonic drone voice + detuned robotic fifth-ish sheen routed through talking formant bandpass
    const osc = ctx.createOscillator();
    osc.type = prof.wave;
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(endFreq, t + dur);

    // Subtle droid micro-warble (gives organic robotic chirp flavor!)
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = prof.wobbleHz;
    lfoGain.gain.value = dg ? 16 : 9;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    const oscRing = ctx.createOscillator();
    oscRing.type = "sine";
    oscRing.frequency.setValueAtTime(freq * 1.498, t);
    oscRing.frequency.exponentialRampToValueAtTime(endFreq * 1.498, t + dur);
    const ringGain = ctx.createGain();
    ringGain.gain.value = 0.24;

    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    const startF = (vf ? vf.f1 * 1.45 : 1020) * prof.bright;
    const endF = (vf ? vf.f2 * 0.92 : 1480) * prof.bright;
    bp.frequency.setValueAtTime(Math.max(400, startF), t);
    bp.frequency.exponentialRampToValueAtTime(Math.max(450, endF), t + dur);
    bp.Q.value = dg ? 1.7 : 1.35;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(prof.vol * (dg ? 1.18 : 0.88), t + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    // Subtle dry harmonic bleed so drone syllables punch cleanly over orchestral music
    const dryGain = ctx.createGain();
    dryGain.gain.value = 0.28;

    osc.connect(bp);
    osc.connect(dryGain);
    dryGain.connect(env);
    oscRing.connect(ringGain);
    ringGain.connect(bp);
    bp.connect(env);
    env.connect(bus);

    osc.start(t); osc.stop(t + dur + 0.02);
    oscRing.start(t); oscRing.stop(t + dur + 0.02);
    lfo.start(t); lfo.stop(t + dur + 0.02);
}

