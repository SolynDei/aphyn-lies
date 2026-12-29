// Layered Action SFX & Formant Character Voice Library (js/engine/audio/sfx.js)
// Designed around Attack + Body + Tail + Sweetener layering and subtle pitch/timbre variations
// so repeated combat actions never sound robotic or fatiguing!

import { m2f } from "../../data/music-scores.js";
import { getNoiseBuffer, playCelestaAt, playPianoAt } from "./instruments.js";

function randRange(min, max) {
    return min + Math.random() * (max - min);
}

function playToneAt(ctx, dest, freq, dur, wave, vol, atTime, slideTo = null) {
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

function playNoiseAt(ctx, dest, dur, vol, filterHz, atTime, filterType = "lowpass", q = 0.9, slideHz = null) {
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

export function playActionSfx(audio, name, opts = {}) {
    const ctx = audio.ctx;
    const sfx = audio.sfxBus;
    if (!ctx || !sfx) return;
    const now = ctx.currentTime;
    const v = typeof opts.intensity === "number" ? Math.max(0.2, Math.min(1.5, opts.intensity)) : 1.0;

    switch (name) {
        // ==================== WEAPONS ====================
        case "shot":
        case "shot_pulse": {
            const p = randRange(0.92, 1.09);
            playNoiseAt(ctx, sfx, 0.032, 0.042, 3200 * p, now, "highpass", 0.8);
            playToneAt(ctx, sfx, 860 * p, 0.058, "triangle", 0.044, now, 260 * p);
            playToneAt(ctx, sfx, 1320 * p, 0.04, "sine", 0.022, now, 620 * p);
            break;
        }
        case "shot_shotgun": {
            const p = randRange(0.94, 1.06);
            // Heavy twin-barrel punch + hot shrapnel sizzle + mechanical clack sweetener
            playNoiseAt(ctx, sfx, 0.14, 0.17, 1950 * p, now, "lowpass", 0.7, 320);
            playNoiseAt(ctx, sfx, 0.09, 0.085, 4200, now + 0.01, "highpass", 1.1);
            playToneAt(ctx, sfx, 175 * p, 0.13, "sawtooth", 0.095, now, 42);
            playToneAt(ctx, sfx, 340 * p, 0.07, "triangle", 0.055, now, 85);
            playNoiseAt(ctx, sfx, 0.04, 0.045, 2800, now + 0.11, "bandpass", 2.2);
            break;
        }
        case "shot_lance": {
            const charge = Math.max(0.2, Math.min(1, opts.charge ?? 0.8));
            const p = 0.85 + charge * 0.35;
            // Air-splitting metallic glaive whoosh + crystalline spear ring
            playNoiseAt(ctx, sfx, 0.14, 0.09 * (0.7 + charge * 0.4), 1200 * p, now, "bandpass", 1.6, 3800 * p);
            playToneAt(ctx, sfx, 440 * p, 0.12, "triangle", 0.055, now, 980 * p);
            playCelestaAt(ctx, 784 * p, 0.28, 0.048 * charge, sfx, now + 0.015, 0);
            break;
        }
        case "lance_return": {
            const p = randRange(0.95, 1.06);
            playCelestaAt(ctx, 988 * p, 0.22, 0.052, sfx, now, 0);
            playToneAt(ctx, sfx, 520 * p, 0.06, "sine", 0.032, now + 0.02, 760 * p);
            break;
        }
        case "shot_katana": {
            const p = randRange(0.92, 1.08);
            const crit = Boolean(opts.crit);
            // Crisp razor steel crescent wind + harmonic blade glint
            playNoiseAt(ctx, sfx, 0.12, crit ? 0.15 : 0.11, 2400 * p, now, "bandpass", 1.4, 5200 * p);
            playToneAt(ctx, sfx, 680 * p, 0.065, "sawtooth", 0.032, now, 220);
            playToneAt(ctx, sfx, (crit ? 1960 : 1480) * p, 0.16, "sine", crit ? 0.058 : 0.034, now + 0.012, 1180 * p);
            break;
        }
        case "shot_pod": {
            const p = randRange(0.95, 1.08);
            playToneAt(ctx, sfx, 1180 * p, 0.042, "sine", 0.032, now, 540 * p);
            playNoiseAt(ctx, sfx, 0.025, 0.03, 5200, now, "highpass", 1.2);
            playToneAt(ctx, sfx, 1760 * p, 0.03, "triangle", 0.016, now + 0.01, 980 * p);
            break;
        }
        case "hack_complete": {
            // Iconic NieR cyber-breach ascending triad
            [523.25, 659.25, 783.99, 1046.5].forEach((hz, i) => {
                playCelestaAt(ctx, hz, 0.34, 0.062, sfx, now + i * 0.045, (i - 1.5) * 0.25);
            });
            playNoiseAt(ctx, sfx, 0.10, 0.055, 3600, now, "bandpass", 3.0, 1200);
            break;
        }
        case "saphyros_lock": {
            // Tactile optic rangefinder servo-focus whir + crisp varied crystal lock ping
            const p = randRange(0.96, 1.05);
            playNoiseAt(ctx, sfx, 0.042, 0.048, 2900 * p, now, "bandpass", 4.5, 4400 * p);
            playToneAt(ctx, sfx, 880 * p, 0.05, "triangle", 0.032, now, 1320 * p);
            playToneAt(ctx, sfx, 1320 * p, 0.062, "sine", 0.042, now + 0.012, 1780 * p);
            playCelestaAt(ctx, 1975.5 * p, 0.14, 0.034, sfx, now + 0.018, 0);
            break;
        }
        case "saphyros_fire": {
            // Anti-materiel rail-sniper crack + supersonic Mach whip + prism chord + sub chest-punch + distant tail
            const ov = Boolean(opts.overcharged);
            const isEcho = Boolean(opts.isEcho);
            const p = randRange(0.96, 1.04);
            const gainScale = isEcho ? 0.68 : 1.0;
            if (!isEcho) audio.duckBrief(ov ? 0.36 : 0.56, ov ? 0.48 : 0.32);

            // 1. Attack: razor high-pressure supersonic whip-crack
            playNoiseAt(ctx, sfx, 0.052, (ov ? 0.28 : 0.21) * gainScale, 6200 * p, now, "highpass", 1.1, 2400);
            playToneAt(ctx, sfx, (ov ? 2450 : 1950) * p, 0.065, "sawtooth", (ov ? 0.095 : 0.068) * gainScale, now, 280);

            // 2. Body: deep anti-materiel cannon punch + ballistic air tear
            playNoiseAt(ctx, sfx, ov ? 0.42 : 0.30, (ov ? 0.28 : 0.20) * gainScale, (ov ? 4200 : 3200) * p, now, "bandpass", 0.95, 320);
            playToneAt(ctx, sfx, (ov ? 140 : 172) * p, ov ? 0.48 : 0.34, "sawtooth", (ov ? 0.16 : 0.115) * gainScale, now, 28);
            playToneAt(ctx, sfx, 92 * p, ov ? 0.42 : 0.30, "sine", (ov ? 0.19 : 0.13) * gainScale, now, 26);

            // 3. Sweetener: sapphire phase-cutter harmonic whistle + resonant barrel ring
            playToneAt(ctx, sfx, (ov ? 1680 : 1320) * p, 0.26, "triangle", 0.068 * gainScale, now + 0.008, 460);
            playCelestaAt(ctx, (ov ? 1567.98 : 1318.5) * p, ov ? 0.58 : 0.46, (ov ? 0.085 : 0.056) * gainScale, sfx, now + 0.022, -0.22);
            if (ov) {
                playCelestaAt(ctx, 2093.0 * p, 0.64, 0.075, sfx, now + 0.044, 0.22);
                playCelestaAt(ctx, 2637.0 * p, 0.50, 0.052, sfx, now + 0.068, 0);
            }

            // 4. Tail: distant cavernous station echo roll
            if (!isEcho) {
                playNoiseAt(ctx, sfx, 0.48, ov ? 0.095 : 0.065, 1180, now + 0.09, "lowpass", 0.9, 260);
            }
            break;
        }
        case "saphyros_impact": {
            // Bullet slamming into floor/decking at end of vector: stone/metal thud + spall crunch + ricochet ZING!
            const ov = Boolean(opts.overcharged);
            const p = randRange(0.92, 1.10);
            playNoiseAt(ctx, sfx, 0.09, ov ? 0.22 : 0.16, 1450 * p, now, "lowpass", 1.2, 220);
            playToneAt(ctx, sfx, (ov ? 128 : 155) * p, 0.14, "triangle", ov ? 0.14 : 0.10, now, 34);
            // Debris / concrete spall scatter
            playNoiseAt(ctx, sfx, 0.18, ov ? 0.12 : 0.085, 3600 * p, now + 0.014, "bandpass", 1.9, 1200);
            // Iconic supersonic ricochet ZING-pinnng fading into the corridor
            playToneAt(ctx, sfx, (ov ? 2950 : 2520) * p, 0.24, "sine", ov ? 0.072 : 0.052, now + 0.008, 640 * p);
            playToneAt(ctx, sfx, (ov ? 4120 : 3520) * p, 0.16, "triangle", ov ? 0.036 : 0.024, now + 0.012, 1480 * p);
            break;
        }
        case "saphyros_wallbang": {
            // Heavy structural wall punch + shattered plating resonance
            const p = randRange(0.94, 1.06);
            playNoiseAt(ctx, sfx, 0.14, 0.18, 920 * p, now, "bandpass", 1.4, 210);
            playToneAt(ctx, sfx, 240 * p, 0.12, "square", 0.075, now, 58);
            playNoiseAt(ctx, sfx, 0.20, 0.11, 4400 * p, now + 0.016, "highpass", 1.5, 1900);
            playCelestaAt(ctx, 1864.7 * p, 0.22, 0.048, sfx, now + 0.022, 0.14);
            break;
        }
        case "saphyros_cycle": {
            // Fast tactile bolt rack between multi-round mag shots + spent optic cell tink!
            const p = randRange(0.95, 1.06);
            playNoiseAt(ctx, sfx, 0.045, 0.16, 3200 * p, now, "bandpass", 3.6, 1900 * p);
            playToneAt(ctx, sfx, 720 * p, 0.045, "triangle", 0.09, now, 280);
            playNoiseAt(ctx, sfx, 0.036, 0.13, 5200 * p, now + 0.055, "highpass", 2.0);
            // Tiny spinning sapphire-brass casing bounce ping
            playToneAt(ctx, sfx, 4180 * p, 0.075, "sine", 0.042, now + 0.095, 3850 * p);
            playToneAt(ctx, sfx, 4420 * p, 0.055, "sine", 0.028, now + 0.175, 4210 * p);
            break;
        }
        case "saphyros_reload_cue": {
            // Iconic loud metallic sniper bolt-action "SHK-KLACK... TING!" when the sweet spot opens!
            const p = randRange(0.98, 1.03);
            // Stage 1 (0ms): sliding steel receiver scrape + solid mid bolt thunk
            playNoiseAt(ctx, sfx, 0.068, 0.24, 2800 * p, now, "bandpass", 3.4, 1450);
            playNoiseAt(ctx, sfx, 0.045, 0.16, 4900 * p, now + 0.008, "highpass", 2.0, 6200);
            playToneAt(ctx, sfx, 580 * p, 0.075, "triangle", 0.165, now, 195);
            playToneAt(ctx, sfx, 1190 * p, 0.055, "square", 0.072, now, 620);

            // Stage 2 (+78ms): heavy breech lock "KLACK" latch + crisp metallic overtone
            playNoiseAt(ctx, sfx, 0.062, 0.28, 3600 * p, now + 0.078, "bandpass", 4.2, 2100);
            playNoiseAt(ctx, sfx, 0.048, 0.20, 6400 * p, now + 0.080, "highpass", 2.2);
            playToneAt(ctx, sfx, 980 * p, 0.085, "sawtooth", 0.082, now + 0.078, 310);
            playToneAt(ctx, sfx, 1740 * p, 0.12, "triangle", 0.115, now + 0.080, 1280);

            // Stage 3 (+82ms..390ms): unmistakable lingering metallic steel ring (inharmonic dual ping!)
            playToneAt(ctx, sfx, 2489.0 * p, 0.30, "sine", 0.098, now + 0.082, 2465.0 * p);
            playToneAt(ctx, sfx, 3729.3 * p, 0.25, "sine", 0.058, now + 0.084, 3710.0 * p);
            playCelestaAt(ctx, 2349.3 * p, 0.36, 0.108, sfx, now + 0.082, -0.08);
            playCelestaAt(ctx, 3136.0 * p, 0.29, 0.070, sfx, now + 0.102, 0.08);
            break;
        }
        case "saphyros_perfect_reload": {
            // Heavy magnetic breech lock THOOM-CLACK + ascending sapphire-gold triad chime
            playNoiseAt(ctx, sfx, 0.042, 0.20, 4600, now, "highpass", 2.2);
            playToneAt(ctx, sfx, 260, 0.11, "triangle", 0.14, now, 72);
            playToneAt(ctx, sfx, 660, 0.16, "sine", 0.068, now, 1320);
            [1046.5, 1318.5, 1567.98, 2093.0].forEach((hz, i) => {
                playCelestaAt(ctx, hz, 0.36, 0.072, sfx, now + 0.015 + i * 0.036, (i - 1.5) * 0.18);
            });
            break;
        }
        case "saphyros_jam": {
            // Sharp dry-fire metallic clunk + low coil sputter
            playToneAt(ctx, sfx, 210, 0.11, "square", 0.082, now, 74);
            playToneAt(ctx, sfx, 135, 0.13, "sawtooth", 0.065, now + 0.025, 54);
            playNoiseAt(ctx, sfx, 0.075, 0.12, 1180, now, "bandpass", 2.6, 480);
            break;
        }
        case "saphyros_cancel": {
            // Subtle optic rangefinder power-down click
            playToneAt(ctx, sfx, 1180, 0.065, "sine", 0.030, now, 520);
            playNoiseAt(ctx, sfx, 0.03, 0.032, 2200, now, "bandpass", 3.2, 900);
            break;
        }

        // ==================== SKILLS ====================
        case "greatsword_charge": {
            const ch = Math.max(0, Math.min(1, opts.charge ?? 0.5));
            playToneAt(ctx, sfx, 190 + ch * 540, 0.085, "triangle", 0.032 + ch * 0.018, now, 220 + ch * 600);
            playNoiseAt(ctx, sfx, 0.065, 0.018 + ch * 0.022, 800 + ch * 2600, now, "bandpass", 2.5);
            break;
        }
        case "greatsword_release": {
            const full = Boolean(opts.full);
            audio.duckBrief(full ? 0.52 : 0.72, full ? 0.38 : 0.22);
            playNoiseAt(ctx, sfx, full ? 0.34 : 0.22, full ? 0.22 : 0.14, 2100, now, "bandpass", 0.9, 320);
            playToneAt(ctx, sfx, full ? 150 : 190, full ? 0.38 : 0.24, "sawtooth", full ? 0.13 : 0.085, now, 32);
            playToneAt(ctx, sfx, full ? 1120 : 880, 0.28, "sine", full ? 0.068 : 0.044, now + 0.02, 420);
            if (full) playCelestaAt(ctx, 1318.5, 0.55, 0.068, sfx, now + 0.035, 0);
            break;
        }
        case "greatsword_detonate": {
            audio.duckBrief(0.42, 0.42);
            playNoiseAt(ctx, sfx, 0.09, 0.18, 4800, now, "highpass", 1.2);
            playNoiseAt(ctx, sfx, 0.42, 0.24, 620, now + 0.02, "lowpass", 0.8, 120);
            playToneAt(ctx, sfx, 135, 0.46, "sawtooth", 0.14, now, 28);
            playCelestaAt(ctx, 987.77, 0.5, 0.072, sfx, now + 0.045, -0.2);
            playCelestaAt(ctx, 1479.98, 0.58, 0.066, sfx, now + 0.075, 0.2);
            break;
        }
        case "railgun": {
            audio.duckBrief(0.62, 0.30);
            playToneAt(ctx, sfx, 220, 0.075, "sawtooth", 0.06, now, 1180);
            playNoiseAt(ctx, sfx, 0.26, 0.16, 2600, now + 0.045, "bandpass", 1.1, 460);
            playToneAt(ctx, sfx, 580, 0.26, "square", 0.072, now + 0.048, 68);
            playToneAt(ctx, sfx, 110, 0.28, "sine", 0.12, now + 0.05, 34);
            break;
        }
        case "shield": {
            playToneAt(ctx, sfx, 330, 0.18, "triangle", 0.06, now, 660);
            playCelestaAt(ctx, 659.25, 0.28, 0.05, sfx, now + 0.02, -0.15);
            playCelestaAt(ctx, 987.77, 0.30, 0.04, sfx, now + 0.05, 0.15);
            break;
        }
        case "flare": {
            playNoiseAt(ctx, sfx, 0.24, 0.11, 2800, now, "bandpass", 2.0, 1200);
            playToneAt(ctx, sfx, 1046.5, 0.42, "sine", 0.062, now + 0.03, 1040);
            playCelestaAt(ctx, 1567.98, 0.38, 0.045, sfx, now + 0.08, 0);
            break;
        }
        case "emp": {
            audio.duckBrief(0.55, 0.34);
            playToneAt(ctx, sfx, 620, 0.38, "sawtooth", 0.085, now, 42);
            playNoiseAt(ctx, sfx, 0.28, 0.15, 3200, now, "bandpass", 2.4, 240);
            playToneAt(ctx, sfx, 120, 0.36, "sine", 0.12, now, 28);
            break;
        }
        case "chrono": {
            audio.duckBrief(0.60, 0.45);
            playToneAt(ctx, sfx, 980, 0.42, "triangle", 0.065, now, 180);
            playCelestaAt(ctx, 1174.66, 0.45, 0.048, sfx, now, -0.2);
            playCelestaAt(ctx, 880, 0.55, 0.048, sfx, now + 0.09, 0.2);
            playNoiseAt(ctx, sfx, 0.32, 0.075, 2200, now, "lowpass", 1.8, 220);
            break;
        }
        case "skill_ready": {
            playCelestaAt(ctx, 880, 0.22, 0.042, sfx, now, -0.1);
            playCelestaAt(ctx, 1318.5, 0.30, 0.048, sfx, now + 0.055, 0.1);
            break;
        }

        // ==================== COMBAT IMPACTS ====================
        case "hit": {
            const base = [210, 238, 265, 294][(Math.random() * 4) | 0];
            playNoiseAt(ctx, sfx, 0.025, 0.045 * v, 2400, now, "bandpass", 1.4);
            playToneAt(ctx, sfx, base, 0.055, "triangle", 0.056 * v, now, base * 0.42);
            break;
        }
        case "crit": {
            // Layered impact + golden stinger +50ms later (from game-feel-juice!)
            playNoiseAt(ctx, sfx, 0.045, 0.085, 3400, now, "highpass", 1.1);
            playToneAt(ctx, sfx, 310, 0.085, "square", 0.056, now, 115);
            playToneAt(ctx, sfx, 130, 0.09, "sine", 0.075, now, 52);
            playCelestaAt(ctx, 987.77, 0.20, 0.058, sfx, now + 0.048, -0.15);
            playCelestaAt(ctx, 1479.98, 0.26, 0.052, sfx, now + 0.068, 0.15);
            break;
        }
        case "enemy_kill": {
            const p = randRange(0.92, 1.12);
            playNoiseAt(ctx, sfx, 0.11, 0.10, 1400 * p, now, "bandpass", 1.0, 280);
            playToneAt(ctx, sfx, 185 * p, 0.15, "sawtooth", 0.075, now, 42);
            playToneAt(ctx, sfx, 520 * p, 0.08, "triangle", 0.036, now + 0.015, 240);
            break;
        }
        case "boss_kill": {
            audio.duckBrief(0.32, 0.85);
            playNoiseAt(ctx, sfx, 0.65, 0.24, 1100, now, "lowpass", 0.8, 120);
            playToneAt(ctx, sfx, 140, 0.72, "sawtooth", 0.15, now, 26);
            playCelestaAt(ctx, m2f(62), 1.4, 0.08, audio.musicBus || sfx, now + 0.22, -0.25);
            playCelestaAt(ctx, m2f(69), 1.5, 0.08, audio.musicBus || sfx, now + 0.30, 0.25);
            playCelestaAt(ctx, m2f(74), 1.8, 0.09, audio.musicBus || sfx, now + 0.38, 0);
            break;
        }
        case "player_hurt": {
            audio.duckBrief(0.45, 0.30);
            playNoiseAt(ctx, sfx, 0.18, 0.19, 1600, now, "bandpass", 1.0, 280);
            playToneAt(ctx, sfx, 145, 0.24, "sawtooth", 0.13, now, 34);
            playToneAt(ctx, sfx, 440, 0.12, "square", 0.048, now, 110);
            break;
        }
        case "parry": {
            playToneAt(ctx, sfx, 1046.5, 0.09, "sine", 0.068, now, 1568);
            playNoiseAt(ctx, sfx, 0.045, 0.055, 4200, now, "bandpass", 2.4);
            playCelestaAt(ctx, 2093, 0.26, 0.048, sfx, now + 0.01, 0);
            break;
        }
        case "guard_break": {
            audio.duckBrief(0.55, 0.26);
            playNoiseAt(ctx, sfx, 0.24, 0.17, 2200, now, "bandpass", 1.1, 420);
            playToneAt(ctx, sfx, 320, 0.28, "sawtooth", 0.11, now, 62);
            playToneAt(ctx, sfx, 640, 0.16, "square", 0.06, now + 0.02, 180);
            break;
        }
        case "clash_click": {
            const p = Math.max(0.85, Math.min(2.0, Number(opts.pitchBoost) || 1));
            playToneAt(ctx, sfx, 520 * p, 0.045, "triangle", 0.062, now, 880 * p);
            playNoiseAt(ctx, sfx, 0.022, 0.036, 3000 * p, now, "bandpass", 2.6);
            break;
        }
        case "clash_win": {
            audio.duckBrief(0.62, 0.38);
            playToneAt(ctx, sfx, 110, 0.42, "sawtooth", 0.11, now, 42);
            [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
                playCelestaAt(ctx, f, 0.48, 0.068, sfx, now + idx * 0.045, (idx - 1.5) * 0.2);
            });
            break;
        }
        case "boss_slam": {
            audio.duckBrief(0.68, 0.28);
            playToneAt(ctx, sfx, 98, 0.34, "sawtooth", 0.14, now, 28);
            playNoiseAt(ctx, sfx, 0.22, 0.15, 520, now, "lowpass", 0.9, 110);
            break;
        }
        case "rarity_epic": {
            [587.33, 739.99, 880, 1174.66].forEach((f, idx) => {
                playCelestaAt(ctx, f, 0.36, 0.058, sfx, now + idx * 0.052, (idx - 1.5) * 0.18);
            });
            break;
        }
        case "rarity_synergy": {
            [523.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => {
                playCelestaAt(ctx, f, 0.56, 0.066, sfx, now + idx * 0.04, (idx - 1.5) * 0.24);
            });
            playToneAt(ctx, sfx, 261.63, 0.48, "triangle", 0.052, now);
            break;
        }
        case "rarity_lunar": {
            [659.25, 880, 1174.66, 1567.98].forEach((f, idx) => {
                playCelestaAt(ctx, f, 0.52, 0.062, sfx, now + idx * 0.046, (idx - 1.5) * 0.22);
            });
            playToneAt(ctx, sfx, 329.63, 0.42, "sine", 0.042, now);
            break;
        }
        case "volt_arc": {
            const p = randRange(0.92, 1.12);
            playNoiseAt(ctx, sfx, 0.048, 0.062, 4200 * p, now, "bandpass", 2.2, 1800 * p);
            playToneAt(ctx, sfx, 1480 * p, 0.055, "square", 0.026, now, 620 * p);
            break;
        }
        case "boom": {
            audio.duckBrief(0.72, 0.18);
            playToneAt(ctx, sfx, 150, 0.21, "sawtooth", 0.08, now, 36);
            playNoiseAt(ctx, sfx, 0.17, 0.08, 680, now, "lowpass", 0.9, 180);
            break;
        }
        case "explode": {
            audio.duckBrief(0.50, 0.35);
            playNoiseAt(ctx, sfx, 0.36, 0.18, 920, now, "lowpass", 0.8, 120);
            playNoiseAt(ctx, sfx, 0.12, 0.11, 2800, now, "bandpass", 1.5);
            playToneAt(ctx, sfx, 124, 0.38, "sawtooth", 0.115, now, 26);
            break;
        }

        // ==================== WORLD / ENVIRONMENT / UI ====================
        case "trap_arm": {
            playNoiseAt(ctx, sfx, 0.025, 0.042, 3200, now, "bandpass", 3.0);
            playToneAt(ctx, sfx, 620, 0.032, "triangle", 0.026, now, 420);
            break;
        }
        case "trap_snap": {
            playNoiseAt(ctx, sfx, 0.055, 0.095, 2900, now, "highpass", 1.4);
            playToneAt(ctx, sfx, 290, 0.075, "sawtooth", 0.052, now, 88);
            break;
        }
        case "pickup": {
            // Subtle combo pitch climb when picking up orbs rapidly!
            const step = audio.bumpPickupCombo();
            const semi = Math.min(10, step);
            const hz = 783.99 * Math.pow(2, semi / 12);
            playCelestaAt(ctx, hz, 0.22, 0.064, sfx, now, 0);
            break;
        }
        case "pickup_gold": {
            const step = audio.bumpPickupCombo();
            const hz = 987.77 * Math.pow(2, Math.min(7, step) / 12);
            playCelestaAt(ctx, hz, 0.16, 0.058, sfx, now, -0.1);
            playCelestaAt(ctx, hz * 1.25, 0.22, 0.052, sfx, now + 0.045, 0.1);
            break;
        }
        case "pickup_flower": {
            [659.25, 783.99, 1046.5].forEach((hz, i) => {
                playCelestaAt(ctx, hz, 0.36, 0.055, sfx, now + i * 0.04, (i - 1) * 0.25);
            });
            break;
        }
        case "chest_open": {
            const tier = opts.tier === "elite" ? "elite" : (opts.tier === "boon" ? "boon" : (opts.tier === "special" ? "special" : "normal"));
            // Stage 1: clasp metallic snap + heavy lid hinge
            playNoiseAt(ctx, sfx, 0.055, tier === "elite" ? 0.14 : 0.10, 1800, now, "bandpass", 2.4, 920);
            playToneAt(ctx, sfx, tier === "elite" ? 210 : (tier === "boon" ? 310 : 280), 0.075, "triangle", 0.09, now, 110);
            if (tier === "boon") {
                audio.duckBrief(0.54, 0.42);
                // Saphyniel angelic halo shimmer + ascending dreamlike Gmaj9 celesta chord
                playNoiseAt(ctx, sfx, 0.34, 0.068, 2200, now + 0.06, "bandpass", 1.5, 4200);
                [392.0, 493.88, 587.33, 739.99, 880.0, 1174.66, 1479.98].forEach((hz, i) => {
                    playCelestaAt(ctx, hz, 0.68, 0.064, sfx, now + 0.08 + i * 0.052, (i - 3) * 0.18);
                });
            } else if (tier === "elite") {
                audio.duckBrief(0.45, 0.42);
                playToneAt(ctx, sfx, 92, 0.36, "sine", 0.14, now + 0.08, 36);
                playNoiseAt(ctx, sfx, 0.24, 0.12, 3400, now + 0.11, "highpass", 1.4);
                [392.0, 523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((hz, i) => {
                    playCelestaAt(ctx, hz, 0.56, 0.072, sfx, now + 0.11 + i * 0.055, (i - 2.5) * 0.18);
                });
            } else if (tier === "special") {
                audio.duckBrief(0.62, 0.28);
                playNoiseAt(ctx, sfx, 0.16, 0.09, 2800, now + 0.08, "bandpass", 1.8, 1200);
                [523.25, 659.25, 783.99, 987.77, 1318.5].forEach((hz, i) => {
                    playCelestaAt(ctx, hz, 0.48, 0.068, sfx, now + 0.09 + i * 0.05, (i - 2) * 0.2);
                });
            } else {
                [523.25, 659.25, 783.99, 1046.5].forEach((hz, i) => {
                    playCelestaAt(ctx, hz, 0.38, 0.062, sfx, now + 0.09 + i * 0.05, (i - 1.5) * 0.2);
                });
            }
            break;
        }
        case "loot_bounce": {
            const p = randRange(0.92, 1.14);
            playToneAt(ctx, sfx, (opts.isCoin ? 2100 : 1280) * p, 0.042, "sine", 0.032, now, (opts.isCoin ? 1520 : 880) * p);
            break;
        }
        case "loot_rare_chime": {
            // Sparkling ascending sapphire-gold triad (Ramo / Maceta / Semilla Aurora)
            [783.99, 1046.5, 1318.5, 1567.98].forEach((hz, i) => {
                playCelestaAt(ctx, hz, 0.42, 0.064, sfx, now + i * 0.045, (i - 1.5) * 0.22);
            });
            break;
        }
        case "loot_epic_chime": {
            // Lush harmonic fanfare bell (Saco de Flores / Semilla Eclipse)
            audio.duckBrief(0.58, 0.32);
            playToneAt(ctx, sfx, 130.81, 0.32, "triangle", 0.075, now, 65.41);
            [523.25, 783.99, 987.77, 1318.5, 1567.98, 2093.0].forEach((hz, i) => {
                playCelestaAt(ctx, hz, 0.62, 0.070, sfx, now + i * 0.048, (i - 2.5) * 0.18);
            });
            break;
        }
        case "door_lock": {
            playToneAt(ctx, sfx, 185, 0.12, "sawtooth", 0.058, now, 62);
            playNoiseAt(ctx, sfx, 0.09, 0.09, 860, now, "bandpass", 1.8);
            break;
        }
        case "door_open": {
            playNoiseAt(ctx, sfx, 0.16, 0.07, 1400, now, "bandpass", 1.5, 420);
            playCelestaAt(ctx, 587.33, 0.25, 0.05, sfx, now + 0.03, 0);
            playCelestaAt(ctx, 880, 0.32, 0.055, sfx, now + 0.08, 0);
            break;
        }
        case "heartbeat": {
            playToneAt(ctx, sfx, 68, 0.095, "sine", 0.085, now, 42);
            playToneAt(ctx, sfx, 58, 0.115, "sine", 0.062, now + 0.16, 36);
            break;
        }
        case "crystal": {
            playCelestaAt(ctx, 880, 0.38, 0.072, sfx, now, -0.15);
            playCelestaAt(ctx, 1318.5, 0.46, 0.066, sfx, now + 0.058, 0.15);
            break;
        }
        case "glass": {
            playNoiseAt(ctx, sfx, 0.14, 0.14, 3400, now, "highpass", 1.2);
            [2100, 1680, 2640, 1320, 1980].forEach((f, idx) => {
                playToneAt(ctx, sfx, f + randRange(-120, 180), 0.058, "triangle", 0.044, now + idx * 0.022, f * 0.65);
            });
            break;
        }
        case "tvglitch": {
            playNoiseAt(ctx, sfx, 0.16, 0.12, 1800, now, "bandpass", 1.8);
            playToneAt(ctx, sfx, 420, 0.09, "sawtooth", 0.042, now, 130);
            playNoiseAt(ctx, sfx, 0.12, 0.085, 2600, now + 0.125, "highpass", 1.5);
            playToneAt(ctx, sfx, 190, 0.08, "square", 0.032, now + 0.125, 580);
            break;
        }
        case "seal": {
            [440, 554.37, 659.25, 880].forEach((f, idx) => {
                playCelestaAt(ctx, f, 0.36, 0.064, sfx, now + idx * 0.052, (idx - 1.5) * 0.18);
            });
            break;
        }
        case "alarm": {
            playToneAt(ctx, sfx, 520, 0.12, "sawtooth", 0.044, now, 360);
            playToneAt(ctx, sfx, 520, 0.12, "sawtooth", 0.044, now + 0.15, 360);
            break;
        }
        case "thunder": {
            audio.duckBrief(0.48, 0.55);
            playNoiseAt(ctx, sfx, 0.52, 0.22, 3400, now, "highpass", 0.9);
            playNoiseAt(ctx, sfx, 1.15, 0.26, 360, now, "lowpass", 0.8, 120);
            playToneAt(ctx, sfx, 110, 0.72, "sawtooth", 0.13, now, 34);
            playNoiseAt(ctx, sfx, 0.75, 0.17, 240, now + 0.11, "lowpass", 0.9, 95);
            playToneAt(ctx, sfx, 72, 0.5, "triangle", 0.095, now + 0.11, 28);
            break;
        }
        case "laugh": {
            [392, 349, 311, 261].forEach((f, idx) => {
                playToneAt(ctx, sfx, f, 0.16, "sawtooth", 0.046, now + idx * 0.092, f * 0.88);
            });
            break;
        }
        case "death_explode": {
            audio.duckBrief(0.28, 0.95);
            playNoiseAt(ctx, sfx, 0.55, 0.22, 900, now, "lowpass", 0.8, 140);
            playNoiseAt(ctx, sfx, 0.28, 0.16, 2800, now, "bandpass", 1.2);
            playToneAt(ctx, sfx, 160, 0.65, "sawtooth", 0.14, now, 28);
            playToneAt(ctx, sfx, 440, 0.48, "triangle", 0.088, now, 110);
            playPianoAt(ctx, m2f(50), 1.6, 0.12, audio.musicBus || sfx, now + 0.22, false, 0);
            break;
        }

        // ==================== ENEMY SFX (BOOSTED FOR CLEAR COMBAT PRESENCE) ====================
        case "enemy_assault": {
            const p = randRange(0.90, 1.12);
            playNoiseAt(ctx, sfx, 0.032, 0.068 * v, 2400 * p, now, "bandpass", 1.3);
            playToneAt(ctx, sfx, 520 * p, 0.065, "square", 0.056 * v, now, 175 * p);
            break;
        }
        case "enemy_bastion": {
            const p = randRange(0.92, 1.08);
            playNoiseAt(ctx, sfx, 0.13, 0.145 * v, 940 * p, now, "lowpass", 0.8, 190);
            playToneAt(ctx, sfx, 138 * p, 0.17, "sawtooth", 0.105 * v, now, 38);
            playToneAt(ctx, sfx, 390 * p, 0.06, "triangle", 0.058 * v, now, 110);
            break;
        }
        case "enemy_sniper_lock": {
            const p = randRange(0.96, 1.05);
            playToneAt(ctx, sfx, 580 * p, 0.20, "sine", 0.058 * v, now, 1180 * p);
            playCelestaAt(ctx, 1320 * p, 0.14, 0.042 * v, sfx, now + 0.06, 0);
            break;
        }
        case "enemy_sniper_fire": {
            const p = randRange(0.94, 1.06);
            playNoiseAt(ctx, sfx, 0.18, 0.19 * v, 3400 * p, now, "bandpass", 1.2, 380);
            playToneAt(ctx, sfx, 1120 * p, 0.20, "sawtooth", 0.088 * v, now, 130);
            playToneAt(ctx, sfx, 118 * p, 0.24, "sine", 0.15 * v, now, 32);
            break;
        }
        case "enemy_mortar_launch": {
            const p = randRange(0.91, 1.08);
            playToneAt(ctx, sfx, 165 * p, 0.15, "triangle", 0.105 * v, now, 58);
            playNoiseAt(ctx, sfx, 0.12, 0.095 * v, 520 * p, now, "bandpass", 1.4, 1180);
            break;
        }
        case "enemy_mortar_boom": {
            const p = randRange(0.92, 1.08);
            audio.duckBrief(0.66, 0.22);
            playNoiseAt(ctx, sfx, 0.34, 0.24 * v, 720 * p, now, "lowpass", 0.85, 95);
            playNoiseAt(ctx, sfx, 0.16, 0.13 * v, 2400, now + 0.025, "bandpass", 1.5);
            playToneAt(ctx, sfx, 108 * p, 0.32, "sawtooth", 0.155 * v, now, 26);
            break;
        }
        case "enemy_blade_dash": {
            const p = randRange(0.93, 1.10);
            playNoiseAt(ctx, sfx, 0.12, 0.13 * v, 1500 * p, now, "bandpass", 1.6, 4200);
            playToneAt(ctx, sfx, 440 * p, 0.09, "sawtooth", 0.056 * v, now, 980 * p);
            break;
        }
        case "enemy_blade_cut": {
            const p = randRange(0.94, 1.08);
            playNoiseAt(ctx, sfx, 0.15, 0.175 * v, 3000 * p, now, "highpass", 1.2);
            playToneAt(ctx, sfx, 1620 * p, 0.16, "sine", 0.088 * v, now, 920 * p);
            playToneAt(ctx, sfx, 620 * p, 0.08, "sawtooth", 0.052 * v, now, 160);
            break;
        }
        case "enemy_pod_fan": {
            const p = randRange(0.95, 1.08);
            playToneAt(ctx, sfx, 960 * p, 0.045, "sine", 0.052 * v, now, 640 * p);
            playToneAt(ctx, sfx, 1120 * p, 0.045, "sine", 0.048 * v, now + 0.035, 760 * p);
            break;
        }
        case "enemy_chess_dash": {
            const p = randRange(0.92, 1.08);
            playNoiseAt(ctx, sfx, 0.095, 0.115 * v, 1050 * p, now, "bandpass", 1.3, 2400);
            playToneAt(ctx, sfx, 340 * p, 0.09, "triangle", 0.072 * v, now, 170);
            break;
        }
        case "enemy_chess_heavy": {
            const p = randRange(0.92, 1.06);
            playToneAt(ctx, sfx, 152 * p, 0.19, "sawtooth", 0.118 * v, now, 40);
            playNoiseAt(ctx, sfx, 0.14, 0.135 * v, 820, now, "lowpass", 0.85, 160);
            break;
        }
        case "enemy_chess_leap": {
            const p = randRange(0.94, 1.08);
            playToneAt(ctx, sfx, 290 * p, 0.12, "triangle", 0.075 * v, now, 620 * p);
            playNoiseAt(ctx, sfx, 0.065, 0.068 * v, 1400, now, "bandpass", 1.2);
            break;
        }
        case "enemy_theater_shot": {
            const p = randRange(0.88, 1.16);
            playToneAt(ctx, sfx, 480 * p, 0.056, "triangle", 0.064 * v, now, 210 * p);
            playNoiseAt(ctx, sfx, 0.03, 0.054 * v, 2100 * p, now, "bandpass", 1.8);
            break;
        }

        // ==================== DEUX / DEUX DEI — HEAVY IMPACT-FRAME BOOM SFX ====================
        case "deux_dash_boom": {
            const p = randRange(0.94, 1.06);
            audio.duckBrief(0.64, 0.18);
            playToneAt(ctx, sfx, 118 * p, 0.24, "sawtooth", 0.19 * v, now, 30);
            playNoiseAt(ctx, sfx, 0.16, 0.18 * v, 1200 * p, now, "lowpass", 0.9, 180);
            playNoiseAt(ctx, sfx, 0.08, 0.12 * v, 3600 * p, now, "bandpass", 1.8);
            break;
        }
        case "deux_slash_boom": {
            const p = randRange(0.94, 1.06);
            audio.duckBrief(0.56, 0.24);
            playToneAt(ctx, sfx, 102 * p, 0.30, "sawtooth", 0.22 * v, now, 26);
            playNoiseAt(ctx, sfx, 0.19, 0.22 * v, 2800 * p, now, "highpass", 1.1);
            playToneAt(ctx, sfx, 1480 * p, 0.16, "sine", 0.11 * v, now, 320 * p);
            break;
        }
        case "deux_laser_boom": {
            const p = randRange(0.95, 1.05);
            audio.duckBrief(0.50, 0.30);
            playToneAt(ctx, sfx, 96 * p, 0.38, "sawtooth", 0.24 * v, now, 24);
            playNoiseAt(ctx, sfx, 0.28, 0.22 * v, 2400 * p, now, "bandpass", 1.0, 260);
            playToneAt(ctx, sfx, 960 * p, 0.24, "square", 0.095 * v, now, 95);
            break;
        }
        case "deux_mortar_boom": {
            const p = randRange(0.93, 1.06);
            audio.duckBrief(0.52, 0.28);
            playToneAt(ctx, sfx, 90 * p, 0.40, "sawtooth", 0.24 * v, now, 22);
            playNoiseAt(ctx, sfx, 0.36, 0.25 * v, 620 * p, now, "lowpass", 0.85, 80);
            playNoiseAt(ctx, sfx, 0.12, 0.14 * v, 2600, now, "bandpass", 1.4);
            break;
        }
        case "deux_pod_boom": {
            const p = randRange(0.95, 1.06);
            playToneAt(ctx, sfx, 140 * p, 0.18, "triangle", 0.14 * v, now, 48);
            playToneAt(ctx, sfx, 940 * p, 0.06, "sine", 0.075 * v, now, 520 * p);
            playNoiseAt(ctx, sfx, 0.06, 0.08 * v, 1900, now, "bandpass", 1.4);
            break;
        }
        case "deux_parry_boom": {
            audio.duckBrief(0.62, 0.18);
            playToneAt(ctx, sfx, 124, 0.22, "sawtooth", 0.18 * v, now, 34);
            playToneAt(ctx, sfx, 1080, 0.12, "sine", 0.10 * v, now, 1620);
            playNoiseAt(ctx, sfx, 0.06, 0.11 * v, 4200, now, "bandpass", 2.2);
            break;
        }
        case "deux_clock_tick": {
            // Horological 04:17 pendulum tick/tock (alternating timbre via opts.alt)
            const alt = Boolean(opts.alt);
            const hz = alt ? 1480 : 1960;
            playNoiseAt(ctx, sfx, 0.022, 0.075 * v, alt ? 2600 : 3400, now, "bandpass", 3.6);
            playToneAt(ctx, sfx, hz, 0.032, "triangle", 0.052 * v, now, hz * 0.62);
            playToneAt(ctx, sfx, alt ? 210 : 255, 0.04, "sine", 0.040 * v, now, 95);
            break;
        }
        case "deux_beat_pulse": {
            // Deep subtle wooden-metal downbeat accent synced to 148.6/148.7 BPM
            playToneAt(ctx, sfx, 92, 0.14, "sine", 0.11 * v, now, 42);
            playNoiseAt(ctx, sfx, 0.045, 0.045 * v, 520, now, "lowpass", 1.1, 180);
            break;
        }
        case "deux_transition_riser": {
            // Cinematic filtered swell (~1.4s) bridging Coronation -> Roof Breakout & Moon -> Space!
            const dur = Math.max(0.6, Math.min(2.8, Number(opts.dur) || 1.45));
            playNoiseAt(ctx, sfx, dur, 0.15 * v, 280, now, "bandpass", 1.4, 3800);
            playToneAt(ctx, sfx, 82, dur, "sawtooth", 0.075 * v, now, 440);
            playToneAt(ctx, sfx, 164, dur, "triangle", 0.062 * v, now, 880);
            playCelestaAt(ctx, 587.33, 0.55, 0.052 * v, sfx, now + Math.max(0.1, dur - 0.16), -0.15);
            playCelestaAt(ctx, 880, 0.65, 0.058 * v, sfx, now + Math.max(0.1, dur - 0.08), 0.15);
            break;
        }
        case "deux_clash_snap": {
            // Horological time-stop click + harmonic steel sting right as Power Clash freezes time!
            audio.duckBrief(0.45, 0.32);
            playNoiseAt(ctx, sfx, 0.05, 0.16 * v, 4200, now, "highpass", 1.6);
            playToneAt(ctx, sfx, 220, 0.24, "sawtooth", 0.12 * v, now, 46);
            playToneAt(ctx, sfx, 1760, 0.32, "sine", 0.068 * v, now + 0.015, 880);
            playCelestaAt(ctx, 1174.66, 0.42, 0.064 * v, sfx, now + 0.02, 0);
            break;
        }
        case "deux_sub_collapse": {
            // Emotional power-down sub drop + faint starlight shimmer (replaces abrupt audio stop!)
            playToneAt(ctx, sfx, 128, 1.35, "sine", 0.18 * v, now, 28);
            playToneAt(ctx, sfx, 256, 0.95, "triangle", 0.08 * v, now, 54);
            playNoiseAt(ctx, sfx, 0.85, 0.12 * v, 1400, now, "lowpass", 0.9, 140);
            playCelestaAt(ctx, 783.99, 1.2, 0.045 * v, sfx, now + 0.18, -0.2);
            playCelestaAt(ctx, 523.25, 1.4, 0.038 * v, sfx, now + 0.45, 0.2);
            break;
        }
        case "teleport_recall": {
            playToneAt(ctx, sfx, 240, 0.58, "sine", 0.076, now, 1280);
            playToneAt(ctx, sfx, 360, 0.52, "triangle", 0.056, now, 1760);
            [587.33, 739.99, 880, 1174.66, 1479.98].forEach((f, idx) => {
                playCelestaAt(ctx, f, 0.45, 0.068, sfx, now + idx * 0.072, (idx - 2) * 0.18);
            });
            break;
        }
        case "instant_transmission": {
            // Iconic anime-style snap teleportation (sharp high ping + fluttering pitch blips + static pop)
            audio.duckBrief(0.32, 0.25);
            playNoiseAt(ctx, sfx, 0.04, 0.14 * v, 4800, now, "bandpass", 2.2, 2200);
            playToneAt(ctx, sfx, 1980, 0.055, "sine", 0.11 * v, now, 3120);
            playToneAt(ctx, sfx, 2640, 0.055, "triangle", 0.075 * v, now + 0.012, 1680);
            // Rapid fluttering arrival shimmer
            playToneAt(ctx, sfx, 1560, 0.045, "sine", 0.08 * v, now + 0.06, 2940);
            playToneAt(ctx, sfx, 2480, 0.04, "sine", 0.065 * v, now + 0.105, 1420);
            playToneAt(ctx, sfx, 1720, 0.06, "sine", 0.075 * v, now + 0.145, 3400);
            // Tight materialization snap pop
            playNoiseAt(ctx, sfx, 0.035, 0.12 * v, 3600, now + 0.185, "highpass", 1.5);
            playToneAt(ctx, sfx, 620, 0.09, "triangle", 0.08 * v, now + 0.185, 190);
            playCelestaAt(ctx, 2093.0, 0.24, 0.052 * v, sfx, now + 0.19, 0);
            break;
        }
        case "stage_card": {
            playPianoAt(ctx, m2f(62), 1.15, 0.088, audio.musicBus || sfx, now, true, -0.1);
            playCelestaAt(ctx, m2f(74), 0.95, 0.062, audio.musicBus || sfx, now + 0.085, 0.1);
            break;
        }
        case "ui_hover": {
            playToneAt(ctx, sfx, randRange(660, 720), 0.025, "sine", 0.018, now);
            break;
        }
        case "ui_confirm": {
            playCelestaAt(ctx, 783.99, 0.16, 0.044, sfx, now, 0);
            break;
        }
        case "ui_back": {
            playToneAt(ctx, sfx, 420, 0.04, "triangle", 0.026, now, 280);
            break;
        }
        case "ui_error": {
            playToneAt(ctx, sfx, 190, 0.06, "sawtooth", 0.036, now, 145);
            playToneAt(ctx, sfx, 155, 0.075, "sawtooth", 0.036, now + 0.065, 115);
            break;
        }
        case "codex_open": {
            playToneAt(ctx, sfx, 520, 0.055, "triangle", 0.032, now, 780);
            playCelestaAt(ctx, 987.77, 0.22, 0.048, sfx, now + 0.024, -0.1);
            playCelestaAt(ctx, 1318.5, 0.26, 0.042, sfx, now + 0.068, 0.1);
            break;
        }
        case "achievement_unlock": {
            [587.33, 739.99, 880, 1174.66].forEach((hz, i) => {
                playCelestaAt(ctx, hz, 0.44, 0.056, sfx, now + i * 0.045, (i - 1.5) * 0.16);
            });
            playToneAt(ctx, sfx, 1479.98, 0.24, "sine", 0.024, now + 0.14, 1760);
            break;
        }
        case "weapon_unlock": {
            audio.duckBrief(0.65, 0.36);
            playNoiseAt(ctx, sfx, 0.05, 0.045, 3600, now, "highpass", 1.1);
            playToneAt(ctx, sfx, 293.66, 0.16, "triangle", 0.058, now, 587.33);
            [587.33, 739.99, 880, 1174.66].forEach((hz, i) => {
                playCelestaAt(ctx, hz, 0.42, 0.064, sfx, now + 0.03 + i * 0.055, (i - 1.5) * 0.2);
            });
            playToneAt(ctx, sfx, 587.33, 0.34, "triangle", 0.044, now + 0.19, 1174.66);
            break;
        }
        case "pact_toggle": {
            const active = opts.active !== false;
            playToneAt(ctx, sfx, active ? 196 : 262, 0.16, "sawtooth", 0.052, now, active ? 330 : 145);
            playCelestaAt(ctx, active ? 659.25 : 440, 0.32, 0.056, sfx, now + 0.03, active ? 0.15 : -0.15);
            if (active) playCelestaAt(ctx, 987.77, 0.36, 0.046, sfx, now + 0.08, 0.2);
            break;
        }
        case "flower_rare": {
            [587.33, 783.99, 987.77, 1318.5, 1567.98].forEach((hz, i) => {
                playCelestaAt(ctx, hz, 0.46, 0.058, sfx, now + i * 0.048, (i - 2) * 0.18);
            });
            break;
        }
        case "plant_seed": {
            const p = randRange(0.92, 1.08);
            // Warm soil pat + crisp seed tuck click + tiny green sprout harmonic
            playNoiseAt(ctx, sfx, 0.075, 0.11, 680 * p, now, "lowpass", 0.9, 260);
            playToneAt(ctx, sfx, 340 * p, 0.055, "triangle", 0.052, now + 0.02, 540 * p);
            playCelestaAt(ctx, 784 * p, 0.22, 0.036, sfx, now + 0.045, 0.08);
            break;
        }
        case "water_pour": {
            const p = randRange(0.95, 1.06);
            // Layered pressurized spray swoosh + 5 randomized glassy water droplet plinks + wet loam hiss
            playNoiseAt(ctx, sfx, 0.42, 0.095, 1350 * p, now, "bandpass", 1.3, 2900 * p);
            playNoiseAt(ctx, sfx, 0.26, 0.05, 4200, now + 0.14, "highpass", 0.9, 2200);
            const drops = [0.05, 0.12, 0.19, 0.27, 0.34];
            drops.forEach((off, i) => {
                const hz = (660 + i * 95) * randRange(0.92, 1.12);
                playToneAt(ctx, sfx, hz, 0.075, "sine", 0.042, now + off, hz * 1.48);
            });
            break;
        }
        case "harvest_flower": {
            const r = opts.rarity || "luna";
            const p = randRange(0.96, 1.05);
            // Crisp stem snip + petal rustle + rarity-scaled botanical chord
            playNoiseAt(ctx, sfx, 0.055, 0.085, 3400 * p, now, "bandpass", 2.2, 5200);
            playNoiseAt(ctx, sfx, 0.22, 0.048, 2600, now + 0.04, "highpass", 0.8, 1200);
            if (r === "eclipse") {
                playToneAt(ctx, sfx, 146.83 * p, 0.48, "sine", 0.085, now, 110);
                [440, 554.37, 659.25, 880, 1108.73, 1318.5].forEach((hz, i) => {
                    playCelestaAt(ctx, hz * p, 0.62, 0.06, sfx, now + i * 0.055, (i - 2.5) * 0.22);
                });
            } else if (r === "aurora") {
                [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((hz, i) => {
                    playCelestaAt(ctx, hz * p, 0.52, 0.058, sfx, now + i * 0.048, (i - 2) * 0.2);
                });
            } else {
                [587.33 * p, 880 * p, 1174.66 * p].forEach((hz, i) => {
                    playCelestaAt(ctx, hz, 0.36, 0.05, sfx, now + i * 0.045, (i - 1) * 0.16);
                });
            }
            break;
        }
        case "tree_bloom": {
            audio.duckBrief(0.58, 0.55);
            // Warm breeze swell + radiant ascending lunar-harp arpeggio
            playNoiseAt(ctx, sfx, 0.72, 0.065, 920, now, "bandpass", 1.1, 2400);
            playPianoAt(ctx, 261.63, 0.95, 0.068, sfx, now);
            playPianoAt(ctx, 392.0, 0.85, 0.052, sfx, now + 0.08);
            [523.25, 659.25, 783.99, 987.77, 1318.5, 1567.98].forEach((hz, i) => {
                playCelestaAt(ctx, hz, 0.78, 0.062, sfx, now + 0.06 + i * 0.07, (i - 2.5) * 0.22);
            });
            break;
        }
        case "tree_irrigate": {
            // Brass valve release + rushing water canal whoosh + crisp triple dew bell
            playNoiseAt(ctx, sfx, 0.12, 0.11, 3600, now, "highpass", 1.4, 1800);
            playNoiseAt(ctx, sfx, 0.68, 0.10, 760, now + 0.06, "bandpass", 1.2, 2200);
            [0.14, 0.28, 0.42].forEach((off, i) => {
                playCelestaAt(ctx, [659.25, 880, 1174.66][i], 0.34, 0.048, sfx, now + off, (i - 1) * 0.22);
            });
            break;
        }
        case "minigame_orb": {
            const step = audio.bumpPickupCombo();
            const hz = 880 * Math.pow(2, Math.min(8, step) / 12);
            playCelestaAt(ctx, hz, 0.20, 0.056, sfx, now, -0.1);
            playToneAt(ctx, sfx, hz * 1.5, 0.08, "sine", 0.026, now + 0.03, hz * 2);
            break;
        }
        case "minigame_clear": {
            audio.duckBrief(0.68, 0.35);
            [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((hz, i) => {
                playCelestaAt(ctx, hz, 0.45, 0.062, sfx, now + i * 0.055, (i - 2) * 0.2);
            });
            playToneAt(ctx, sfx, 261.63, 0.36, "triangle", 0.046, now);
            break;
        }
        case "mouse_squeak": {
            const p = randRange(0.95, 1.12);
            playToneAt(ctx, sfx, 1380 * p, 0.055, "sine", 0.075, now, 1980 * p);
            playToneAt(ctx, sfx, 1720 * p, 0.065, "triangle", 0.052, now + 0.06, 2240 * p);
            break;
        }
        case "dummy_hit": {
            const p = randRange(0.92, 1.10);
            playToneAt(ctx, sfx, 290 * p, 0.09, "triangle", 0.085, now, 180 * p);
            playNoiseAt(ctx, sfx, 0.05, 0.08, 2200 * p, now, "bandpass", 2.4);
            break;
        }
        case "dummy_break": {
            playNoiseAt(ctx, sfx, 0.22, 0.14, 1800, now, "lowpass", 0.8, 320);
            playToneAt(ctx, sfx, 220, 0.16, "sawtooth", 0.06, now, 420);
            playToneAt(ctx, sfx, 440, 0.14, "triangle", 0.055, now + 0.09, 260);
            playToneAt(ctx, sfx, 340, 0.18, "sine", 0.045, now + 0.18, 520);
            break;
        }
        case "holo_open": {
            playCelestaAt(ctx, 659.25, 0.22, 0.055, sfx, now, 0);
            playCelestaAt(ctx, 987.77, 0.28, 0.048, sfx, now + 0.045, 0.1);
            playToneAt(ctx, sfx, 520, 0.16, "sine", 0.032, now, 880);
            break;
        }
        case "holo_select": {
            playToneAt(ctx, sfx, 860, 0.045, "sine", 0.036, now, 1180);
            break;
        }
        // ==================== BUFANDA REAL (ROYAL GUARD) ====================
        case "scarf_stance": {
            const p = randRange(0.95, 1.07);
            // Crisp silk snap + taut bronze guard chime
            playNoiseAt(ctx, sfx, 0.075, 0.11, 2400 * p, now, "bandpass", 1.8, 4200 * p);
            playToneAt(ctx, sfx, 440 * p, 0.065, "triangle", 0.055, now, 660 * p);
            playCelestaAt(ctx, 987.77 * p, 0.16, 0.028, sfx, now + 0.01, 0);
            break;
        }
        case "scarf_whiff": {
            const p = randRange(0.92, 1.08);
            // Soft fluttering silk settle
            playNoiseAt(ctx, sfx, 0.11, 0.06, 1200 * p, now, "bandpass", 1.2, 680 * p);
            break;
        }
        case "scarf_block": {
            const p = randRange(0.94, 1.06);
            // Forged steel deflection thunk + dampened metallic ring
            playNoiseAt(ctx, sfx, 0.09, 0.16, 1800 * p, now, "bandpass", 2.2, 760);
            playToneAt(ctx, sfx, 290 * p, 0.11, "triangle", 0.10, now, 140);
            playToneAt(ctx, sfx, 920 * p, 0.18, "sine", 0.055, now + 0.008, 680);
            break;
        }
        case "scarf_parry_perfect": {
            // Iconic DMC Royal Guard steel-bell crack escalating with combo!
            const combo = Math.min(8, Number(opts.combo) || 1);
            const isMax = Boolean(opts.isMax);
            const semi = Math.pow(2, (combo - 1) / 12);
            audio.duckBrief(0.46, 0.24);
            playToneAt(ctx, sfx, 118, 0.26, "sine", 0.18, now, 44);
            playNoiseAt(ctx, sfx, 0.08, 0.22, 4800, now, "highpass", 1.3);
            // Dual inharmonic forged bell ring
            playToneAt(ctx, sfx, 1174.66 * semi, 0.36, "triangle", 0.11, now, 1168 * semi);
            playToneAt(ctx, sfx, 1760 * semi, 0.32, "sine", 0.08, now + 0.006, 1752 * semi);
            playCelestaAt(ctx, (isMax ? 1567.98 : 1318.5) * semi, 0.50, 0.075, sfx, now + 0.015, 0.15);
            if (isMax) {
                playCelestaAt(ctx, 2093.0, 0.65, 0.082, sfx, now + 0.045, -0.18);
                playCelestaAt(ctx, 2637.0, 0.60, 0.068, sfx, now + 0.08, 0.18);
            }
            break;
        }
        case "scarf_release": {
            const charges = Math.max(1, Math.min(7, Number(opts.charges) || 1));
            const isMax = Boolean(opts.isMax);
            audio.duckBrief(isMax ? 0.28 : 0.48, isMax ? 0.55 : 0.34);
            // Blistering crimson-gold silk-thunder whip crack + roaring blast + gong chord at MAX
            playNoiseAt(ctx, sfx, 0.08, isMax ? 0.28 : 0.20, 5600, now, "highpass", 1.1, 1800);
            playToneAt(ctx, sfx, isMax ? 84 : 112, isMax ? 0.56 : 0.34, "sawtooth", isMax ? 0.19 : 0.13, now, 28);
            playToneAt(ctx, sfx, 62, isMax ? 0.58 : 0.36, "sine", isMax ? 0.22 : 0.14, now, 26);
            playNoiseAt(ctx, sfx, isMax ? 0.48 : 0.30, isMax ? 0.24 : 0.16, 2200, now + 0.02, "bandpass", 0.9, 340);
            const chord = isMax
                ? [261.63, 392.0, 523.25, 659.25, 987.77, 1318.5]
                : [329.63, 493.88, 659.25 + charges * 28];
            chord.forEach((hz, i) => {
                playCelestaAt(ctx, hz, isMax ? 0.72 : 0.42, isMax ? 0.072 : 0.056, sfx, now + 0.025 + i * 0.04, (i - 2) * 0.2);
            });
            break;
        }
        default:
            playToneAt(ctx, sfx, 620, 0.045, "triangle", 0.032, now);
    }
}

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
