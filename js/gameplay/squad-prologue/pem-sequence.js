// Squad Prologue — Opening CRT Handoff, Calm Radio Hover & Surface PEM Impact Sequence
// 100% DOM-free.

import { VIEW_W, SONG_CUES, CINEMATIC_TIMING, SQUAD_FORMATION, PALETTE } from "./config.js";
import { SIGNAL_LOST_TAGS } from "./dialogue.js";
import { easeInOutCubic } from "./cinematics.js";

export function updateOpeningCrt(sq, dt) {
    const u = Math.min(1, sq.songT / SONG_CUES.openingEnd);
    sq.crtCollapsePct = Math.min(1, sq.songT / 1.45);
    sq.openingVeil = u < 0.16 ? 1 : Math.max(0, 1 - easeInOutCubic((u - 0.16) / 0.62));
    sq.scrollX += 46 * dt;

    if (sq.songT >= 1.5 && sq.songT <= 6.5) {
        const cU = (sq.songT - 1.5) / 5.0;
        sq.openingCardAlpha = cU < 0.24 ? easeInOutCubic(cU / 0.24) : (cU > 0.72 ? 1 - easeInOutCubic((cU - 0.72) / 0.28) : 1);
    } else {
        sq.openingCardAlpha = 0;
    }

    sq.squad.forEach((s, idx) => {
        const home = SQUAD_FORMATION[idx];
        if (!home) return;
        const enterU = easeInOutCubic(Math.max(0, Math.min(1, (sq.songT - (1.8 + idx * 0.45)) / 3.4)));
        s.x = home.x - 320 * (1 - enterU);
        s.y = home.y + Math.sin(sq.nowSec * 1.1 + s.hoverPhase) * 8 * (1 - enterU * 0.5);
        s.angle = 0;
    });
}

export function updateIntroRadio(sq, dt) {
    sq.scrollX += 58 * dt;
    sq.openingVeil = 0;
    sq.openingCardAlpha = 0;
    sq.squad.forEach((s, idx) => {
        const home = SQUAD_FORMATION[idx];
        if (!home) return;
        s.x += (home.x + Math.sin(sq.nowSec * 0.9 + s.hoverPhase) * 14 - s.x) * Math.min(1, dt * 3.5);
        s.y += (home.y + Math.cos(sq.nowSec * 1.1 + s.hoverPhase) * 10 - s.y) * Math.min(1, dt * 3.5);
        s.angle += (0 - s.angle) * Math.min(1, dt * 6);
    });
    if (sq.songT >= 33.6 && sq.songT < 34.0 && sq.player && sq.player.nodTimer <= 0) {
        sq.player.nodTimer = 0.5;
    }
}

export function updatePemFlash(sq, dt) {
    const u = Math.max(0, Math.min(1, (sq.songT - SONG_CUES.pemFlashStart) / Math.max(0.1, CINEMATIC_TIMING.pemFlashDur)));
    // Keep all 4 ships fleeing LEFT at 4x full afterburner right through the flash!
    sq.retreatActive = true;
    sq.retreatNorm = Math.min(1, (sq.retreatNorm || 0.6) + dt * 2.5);
    sq.scrollX -= (2760 * sq.retreatNorm) * dt;
    sq.shakeAmt = Math.max(sq.shakeAmt, 2.8 + u * 5.2);
    for (const s of sq.squad) {
        const dAng = Math.atan2(Math.sin(Math.PI - s.angle), Math.cos(Math.PI - s.angle));
        s.angle += dAng * Math.min(1, dt * 11);
        if (s.role !== "player") {
            const lagCap = { "03": 920, "04": 710, "01": 520 };
            const lagRate = { "03": 56, "04": 38, "01": 26 };
            s.x = Math.min(lagCap[s.id] || 820, s.x + (lagRate[s.id] || 30) * dt);
        }
        s.y += Math.sin(sq.nowSec * 11 + s.hoverPhase) * 18 * dt;
    }
    if (u > 0.35) {
        sq.pemFlashRed = Math.min(1, (u - 0.35) / 0.50);
        if (u >= 0.88) { sq.pemFlashWhite = 1; sq.shakeAmt = 16; }
        else sq.pemFlashWhite = Math.max(0, sq.pemFlashWhite - dt * 10);
    }
}

// Staggered high-speed chase: curved crimson PEM wall physically overtakes fleeing ships ONE BY ONE (03 -> 04 -> 01 -> 02 LAST!)
const CATCH_ORDER_SEC = { "03": 0.72, "04": 1.08, "01": 1.44, "02": 2.00 };

export function updatePemFall(sq, dt) {
    const t = Math.max(0, sq.songT - SONG_CUES.pemFallStart);
    sq.pemWaveX = Math.max(-220, VIEW_W + 60 - t * 580);
    sq.pemFlashWhite = Math.max(0, 1 - t * 6.5);
    sq.pemFlashRed = Math.max(0, 0.94 - t * 0.12);

    // Maintain 4x escape speed until 02 is finally struck at 128.0 s, then violently decelerate to dead stop!
    const playerHit = (sq.player?.corruptAmt || 0) > 0.05;
    sq.retreatActive = true;
    sq.retreatNorm = playerHit ? Math.max(0, sq.retreatNorm - dt * 0.62) : 1;
    sq.scrollX -= 2760 * sq.retreatNorm * dt;

    const corruptShip = (u) => {
        if (!u || u.corruptAmt > 0.05) return;
        u.corruptAmt = u.role === "player" ? 0.18 : 0.28;
        u.glitchTimer = u.role === "player" ? 1.7 : 1.1;
        sq.shakeAmt = Math.max(sq.shakeAmt, u.role === "player" ? 16 : 9.5);
        sq.audio.playUnitLost();
        sq._spawnRing(u.x, u.y, PALETTE.pemBright, u.role === "player" ? 112 : 76);
        sq._spawnShards(u.x, u.y, PALETTE.pemBright, 14, 210);
        if (u.role === "player") {
            sq.clockShuttered = true;
        } else if (SIGNAL_LOST_TAGS[u.id] && !sq.lostAlerts.includes(SIGNAL_LOST_TAGS[u.id])) {
            sq.lostAlerts.push(SIGNAL_LOST_TAGS[u.id]);
        }
    };

    for (const s of sq.squad) {
        const catchAt = CATCH_ORDER_SEC[s.id] ?? 1.2;
        const peakReady = s.role === "player" && sq.songT >= SONG_CUES.playerHitAt;
        const wallHit = s.role !== "player" && sq.pemWaveX <= s.x + 28;
        if (s.corruptAmt <= 0.05 && (wallHit || t >= catchAt || peakReady)) {
            corruptShip(s);
        }
        if (s.corruptAmt > 0) {
            const rate = s.role === "player" ? 0.42 : 0.72;
            s.corruptAmt = Math.min(1, s.corruptAmt + dt * rate);
            if (s.role === "player") {
                if (Math.random() < 0.52 && !s.powerOff) {
                    sq._spawnShards(s.x, s.y, s.corruptAmt > 0.55 ? PALETTE.pemBright : PALETTE.cyan, 2, 165);
                }
                s.spinOff = Math.sin(sq.nowSec * 18) * 0.14 * Math.min(1, s.corruptAmt * 1.4);
                if (t >= 4.75) {
                    s.powerOff = true;
                    s.powerFadeT = Math.min(1, s.powerFadeT + dt * 1.15);
                }
            } else {
                // Struck ally loses propulsion and whips backward past fleeing 02!
                s.x += (380 + s.corruptAmt * 280) * dt * (playerHit ? Math.max(0.2, sq.retreatNorm) : 1);
                s.spinOff += (s.id === "04" ? -1.8 : 1.6) * dt;
                if (Math.random() < 0.35 && !s.powerOff) {
                    sq._spawnShards(s.x, s.y, PALETTE.pemBright, 2, 140);
                }
                if (s.corruptAmt >= 0.90) {
                    s.powerOff = true;
                    s.powerFadeT = Math.min(1, s.powerFadeT + dt * 1.05);
                }
            }
        } else {
            // Unstruck fleeing ship stays locked at full escape angle & adrenaline weave!
            const dAng = Math.atan2(Math.sin(Math.PI - s.angle), Math.cos(Math.PI - s.angle));
            s.angle += dAng * Math.min(1, dt * 10);
            s.y += Math.sin(sq.nowSec * 12 + s.hoverPhase) * 20 * dt;
        }
    }

    if (sq.songT >= SONG_CUES.blackGapStart - 1.35) {
        sq.pemFadeBlack = Math.min(1, (sq.songT - (SONG_CUES.blackGapStart - 1.35)) / 1.25);
    }
}
