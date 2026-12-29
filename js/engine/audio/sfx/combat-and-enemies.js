// Combat Impact, Enemy & Deux Boss SFX
import { m2f } from "../../../data/music-scores.js";
import { randRange, playToneAt, playNoiseAt } from "./helpers.js";
import { playCelestaAt } from "../instruments.js";

export function playSfxGroup(audio, ctx, sfx, name, now, v, opts) {
    switch (name) {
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
        default:
            return false;
    }
    return true;
}
