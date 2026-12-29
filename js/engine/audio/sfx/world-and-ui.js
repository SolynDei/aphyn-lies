// World, Greenhouse, Chest, Minigame & UI SFX
import { m2f } from "../../../data/music-scores.js";
import { randRange, playToneAt, playNoiseAt } from "./helpers.js";
import { playCelestaAt, playPianoAt } from "../instruments.js";

export function playSfxGroup(audio, ctx, sfx, name, now, v, opts) {
    switch (name) {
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
        default:
            return false;
    }
    return true;
}
