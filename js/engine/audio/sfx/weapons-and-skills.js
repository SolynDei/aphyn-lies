// Weapon, Skill & Royal Scarf SFX
import { randRange, playToneAt, playNoiseAt } from "./helpers.js";
import { playCelestaAt } from "../instruments.js";

export function playSfxGroup(audio, ctx, sfx, name, now, v, opts) {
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
        case "saphyros_tip_crit": {
            // Razor golden crystal harmonic sweet-spot ping when landing a lethal tip hit!
            const ov = Boolean(opts.overcharged);
            const p = randRange(0.98, 1.04);
            playNoiseAt(ctx, sfx, 0.036, ov ? 0.19 : 0.14, 5800 * p, now, "highpass", 1.8);
            playToneAt(ctx, sfx, (ov ? 2093 : 1760) * p, 0.14, "triangle", ov ? 0.11 : 0.082, now, 1180 * p);
            playCelestaAt(ctx, 2093.0 * p, 0.34, ov ? 0.10 : 0.078, sfx, now + 0.01, -0.14);
            playCelestaAt(ctx, 2637.0 * p, 0.38, ov ? 0.095 : 0.070, sfx, now + 0.032, 0.14);
            if (ov) playCelestaAt(ctx, 3136.0 * p, 0.44, 0.072, sfx, now + 0.056, 0);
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

        // ==================== INTERCEPTOR MK. 02-B (MINIGUN & A.PHEM) ====================
        case "shot_interceptor": {
            const p = randRange(0.92, 1.11);
            const ambush = Boolean(opts.ambush);
            playNoiseAt(ctx, sfx, 0.026, ambush ? 0.092 : 0.058, (ambush ? 3600 : 2800) * p, now, "bandpass", 1.8, 1200 * p);
            playToneAt(ctx, sfx, (ambush ? 420 : 320) * p, 0.042, "sawtooth", ambush ? 0.068 : 0.042, now, 110 * p);
            playToneAt(ctx, sfx, (ambush ? 1680 : 1240) * p, 0.032, "triangle", ambush ? 0.038 : 0.020, now, 620 * p);
            break;
        }
        case "aphem_burst": {
            // Iconic crimson A.PHEM EMP bass-drop + shattered coil buzz + warning chime
            audio.duckBrief(0.42, 0.34);
            playNoiseAt(ctx, sfx, 0.075, 0.24, 5200, now, "highpass", 1.3, 1400);
            playToneAt(ctx, sfx, 760, 0.34, "sawtooth", 0.11, now, 42);
            playToneAt(ctx, sfx, 130, 0.38, "sine", 0.18, now, 28);
            playNoiseAt(ctx, sfx, 0.24, 0.14, 1900, now + 0.03, "bandpass", 2.8, 360);
            playToneAt(ctx, sfx, 1960, 0.14, "square", 0.042, now + 0.02, 480);
            playCelestaAt(ctx, 1174.66, 0.28, 0.048, sfx, now + 0.04, 0);
            break;
        }
        case "interceptor_flip": {
            // Razor 180° whip-dash + time-freeze click + crimson blade flash
            const p = randRange(0.96, 1.05);
            audio.duckBrief(0.62, 0.20);
            playNoiseAt(ctx, sfx, 0.14, 0.18, 1600 * p, now, "bandpass", 1.4, 5600 * p);
            playToneAt(ctx, sfx, 280 * p, 0.12, "triangle", 0.09, now, 980 * p);
            playToneAt(ctx, sfx, 1480 * p, 0.22, "sine", 0.072, now + 0.03, 440 * p);
            playCelestaAt(ctx, 1760 * p, 0.26, 0.056, sfx, now + 0.045, 0.12);
            break;
        }
        case "interceptor_stealth": {
            // Silky optical cloak shimmer descending into sub-audible hum
            playNoiseAt(ctx, sfx, 0.20, 0.095, 4200, now, "bandpass", 2.6, 680);
            playToneAt(ctx, sfx, 880, 0.24, "sine", 0.055, now, 220);
            playCelestaAt(ctx, 1318.5, 0.22, 0.034, sfx, now + 0.015, -0.15);
            playCelestaAt(ctx, 659.25, 0.28, 0.038, sfx, now + 0.07, 0.15);
            break;
        }

        // ==================== ESCOPETA M2: CULATAZO ====================
        case "shotgun_bash": {
            const p = randRange(0.95, 1.06);
            audio.duckBrief(0.55, 0.16);
            playToneAt(ctx, sfx, 112 * p, 0.20, "sine", 0.22, now, 36);
            playNoiseAt(ctx, sfx, 0.14, 0.24, 2100 * p, now, "bandpass", 1.2, 420);
            playToneAt(ctx, sfx, 340 * p, 0.075, "sawtooth", 0.08, now, 110);
            playNoiseAt(ctx, sfx, 0.045, 0.14, 4200 * p, now + 0.012, "highpass", 1.4);
            break;
        }

        // ==================== SAPHYROS M2: HALOSHOT (MIDAS PRIME-INSPIRED METALLIC) ====================
        case "haloshot_coin": {
            // Crisp thumb-flick + forged brass-silver inharmonic coin partials rising per coin count (1..5)!
            const count = Math.max(1, Math.min(5, Number(opts.count) || 1));
            const pitch = Math.pow(2, (count - 1) * 1.15 / 12) * randRange(0.985, 1.015);
            // Thumb snap transient
            playNoiseAt(ctx, sfx, 0.024, 0.13, 6400 * pitch, now, "highpass", 1.8);
            playToneAt(ctx, sfx, 980 * pitch, 0.026, "triangle", 0.06, now, 2150 * pitch);
            // Layered inharmonic coin ring (brass + silver detuned beating partials!)
            playToneAt(ctx, sfx, 2580 * pitch, 0.42, "sine", 0.082, now + 0.004, 2610 * pitch);
            playToneAt(ctx, sfx, 2591 * pitch, 0.36, "sine", 0.048, now + 0.004, 2622 * pitch);
            playToneAt(ctx, sfx, 3980 * pitch, 0.30, "triangle", 0.042, now + 0.006, 4040 * pitch);
            playToneAt(ctx, sfx, 5640 * pitch, 0.22, "sine", 0.028, now + 0.008, 5690 * pitch);
            playCelestaAt(ctx, 2093.0 * pitch, 0.38, 0.036, sfx, now + 0.006, (count - 3) * 0.14);
            break;
        }
        case "haloshot_ricochet": {
            // Iconic escalating Midas Prime / Marksman metallic PING-CRACK across every chained coin!
            const count = Math.max(1, Math.min(5, Number(opts.count) || 1));
            const overcharged = Boolean(opts.overcharged);
            const scale = [1396.91, 1567.98, 1760.0, 2093.0, 2637.02]; // F6 -> G6 -> A6 -> C7 -> E7
            audio.duckBrief(count >= 4 ? 0.26 : 0.42, 0.18 + count * 0.075);
            for (let i = 0; i < count; i++) {
                const t = now + i * 0.052;
                const hz = scale[Math.min(scale.length - 1, i)];
                // Razor bullet-off-coin metallic crack
                playNoiseAt(ctx, sfx, 0.034, 0.16 + i * 0.015, 5200 + i * 420, t, "bandpass", 2.2, 2600);
                // Resonant twin-detuned gold bell ping
                playToneAt(ctx, sfx, hz, 0.34 + i * 0.06, "triangle", 0.095 + i * 0.01, t, hz * 0.996);
                playToneAt(ctx, sfx, hz * 1.502, 0.26 + i * 0.04, "sine", 0.062, t + 0.004, hz * 1.495);
                playToneAt(ctx, sfx, hz * 2.01, 0.18, "sine", 0.036, t + 0.006, hz * 2.00);
            }
            // Final thunderous railgun snap & golden jackpot chord!
            const tEnd = now + (count - 1) * 0.052;
            playToneAt(ctx, sfx, overcharged ? 92 : 124, 0.36, "sine", overcharged ? 0.24 : 0.18, tEnd, 32);
            playNoiseAt(ctx, sfx, 0.11, 0.22, 3400, tEnd, "bandpass", 1.1, 680);
            if (count >= 3 || overcharged) {
                playCelestaAt(ctx, 2093.0, 0.62, 0.068, sfx, tEnd + 0.018, -0.18);
                playCelestaAt(ctx, 2637.02, 0.68, 0.072, sfx, tEnd + 0.045, 0.18);
                if (count >= 5) {
                    playCelestaAt(ctx, 3135.96, 0.80, 0.078, sfx, tEnd + 0.075, 0);
                }
            }
            break;
        }
        case "haloshot_no_gold": {
            playToneAt(ctx, sfx, 560, 0.065, "triangle", 0.065, now, 310);
            playNoiseAt(ctx, sfx, 0.04, 0.07, 1600, now + 0.01, "bandpass", 2.0, 820);
            break;
        }
        default:
            return false;
    }
    return true;
}
