// Squad Prologue — Floating Lunar Dust, Hyper-Speed Warp FX & Curved PEM Shockfront Wall
// 100% DOM-free.

import { PALETTE, VIEW_W, VIEW_H, ARENA_BOUNDS } from "../config.js";
import { hash2 } from "../../../engine/render-layers/floors/reality/helpers.js";

export function drawFloatingDust(ctx, nowSec, scrollX = 0, redTint = 0) {
    const gY = ARENA_BOUNDS.horizonY;
    for (let i = 0; i < 28; i++) {
        const spd = i % 3 === 0 ? 1.15 : 0.62;
        const rawX = hash2(i * 11, 41) * VIEW_W - scrollX * spd * 0.72 - nowSec * (i % 2 === 0 ? 14 : 7);
        const dx = Math.round(((rawX % VIEW_W) + VIEW_W) % VIEW_W);
        const dy = Math.round(gY + 18 + hash2(i * 7, 13) * (VIEW_H - gY - 38) + Math.sin(nowSec * 0.9 + i) * 7);
        const alpha = 0.14 + 0.18 * (0.5 + 0.5 * Math.sin(nowSec * 1.4 + i * 2.1));
        ctx.fillStyle = redTint > 0.35
            ? `rgba(255, 118, 138, ${alpha.toFixed(2)})`
            : `rgba(218, 232, 250, ${alpha.toFixed(2)})`;
        ctx.fillRect(dx, dy, i % 5 === 0 ? 4 : 2, 2);
    }
}

export function drawHyperSpeedFx(ctx, squad, speedNorm = 0, isBraking = false, nowSec = 0, dir = 1, pemGlow = 0) {
    if (speedNorm <= 0.04) return;
    const k = Math.max(0, Math.min(1, speedNorm));
    const d = dir < 0 ? -1 : 1; // +1 = charging right toward Bunker, -1 = fleeing LEFT away from Bunker!
    const lineMult = d < 0 ? 1.55 : 1.0;

    ctx.save();
    const vgTop = ctx.createLinearGradient(0, 0, 0, 175);
    vgTop.addColorStop(0, `rgba(4, 8, 18, ${(0.52 * k).toFixed(3)})`);
    vgTop.addColorStop(1, "rgba(4, 8, 18, 0)");
    ctx.fillStyle = vgTop;
    ctx.fillRect(0, 0, VIEW_W, 175);
    const vgBot = ctx.createLinearGradient(0, VIEW_H - 165, 0, VIEW_H);
    vgBot.addColorStop(0, "rgba(4, 8, 18, 0)");
    vgBot.addColorStop(1, `rgba(4, 8, 18, ${(0.52 * k).toFixed(3)})`);
    ctx.fillStyle = vgBot;
    ctx.fillRect(0, VIEW_H - 165, VIEW_W, 165);

    const lineCount = Math.round((16 + 34 * k) * (d < 0 ? 1.25 : 1));
    for (let i = 0; i < lineCount; i++) {
        const laneY = Math.round(ARENA_BOUNDS.horizonY - 24 + hash2(i * 13, 17) * (VIEW_H - ARENA_BOUNDS.horizonY + 12));
        const spd = (1650 + hash2(i * 7, 29) * 1450) * lineMult;
        const len = Math.round((48 + hash2(i * 19, 3) * 165) * (0.45 + 0.85 * k) * (d < 0 ? 1.35 : 1));
        const rawX = hash2(i * 5, 43) * (VIEW_W + 260) - d * nowSec * spd;
        const lx = Math.round(((rawX % (VIEW_W + 260)) + (VIEW_W + 260)) % (VIEW_W + 260)) - len;
        const alpha = (0.18 + hash2(i, 61) * 0.36) * k;
        const useRed = pemGlow > 0.35 && i % 4 === 0;
        ctx.fillStyle = useRed ? PALETTE.pemBright : (i % 5 === 0 ? "#eefcff" : (i % 3 === 0 ? PALETTE.cyan : PALETTE.cyanSoft));
        ctx.globalAlpha = Math.min(0.75, alpha);
        ctx.fillRect(lx, laneY, len, i % 6 === 0 ? 3 : 2);
    }

    for (const s of (squad || [])) {
        if (!s || s.lost || s.crashed || s.powerOff) continue;
        const sx = Math.round(s.x);
        const sy = Math.round(s.y + Math.sin(nowSec * 3.6 + (s.hoverPhase || 0)) * 2.2);
        const flicker = 0.78 + Math.sin(nowSec * 58 + (s.hoverPhase || 0) * 5) * 0.24;
        const dying = (s.corruptAmt || 0) > 0.15;

        if (!isBraking) {
            const jetLen = Math.round((36 + 126 * k * (d < 0 ? 1.45 : 1)) * flicker * (dying ? 0.55 : 1));
            const ex = sx - d * 18;
            const tip = ex - d * jetLen;
            const grad = ctx.createLinearGradient(ex, sy, tip, sy);
            if (dying) {
                grad.addColorStop(0, "rgba(255, 219, 224, 0.92)");
                grad.addColorStop(0.32, "rgba(255, 38, 68, 0.72)");
                grad.addColorStop(1, "rgba(184, 13, 45, 0)");
            } else {
                grad.addColorStop(0, "rgba(235, 254, 255, 0.96)");
                grad.addColorStop(0.28, "rgba(110, 231, 255, 0.80)");
                grad.addColorStop(1, "rgba(110, 231, 255, 0)");
            }
            ctx.globalAlpha = Math.min(1, 0.35 + k * 0.78);
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.moveTo(sx - d * 16, sy - (5 + 6.5 * k));
            ctx.lineTo(tip, sy);
            ctx.lineTo(sx - d * 16, sy + (5 + 6.5 * k));
            ctx.closePath();
            ctx.fill();

            if (!dying) {
                for (let g = 1; g <= 2; g++) {
                    const gx = sx - d * (26 * g + Math.round(32 * k * g * 0.55));
                    ctx.globalAlpha = Math.max(0, (0.36 - g * 0.11) * k);
                    ctx.strokeStyle = PALETTE.cyan;
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.moveTo(gx - d * 10, sy - 14);
                    ctx.lineTo(gx + d * 6, sy);
                    ctx.lineTo(gx - d * 10, sy + 14);
                    ctx.stroke();
                }
            }
        } else {
            const brLen = Math.round((28 + 64 * k) * flicker);
            const bGrad = ctx.createLinearGradient(sx + d * 18, sy, sx + d * (18 + brLen), sy);
            bGrad.addColorStop(0, "rgba(255, 244, 200, 0.92)");
            bGrad.addColorStop(0.35, "rgba(255, 198, 92, 0.65)");
            bGrad.addColorStop(1, "rgba(255, 152, 64, 0)");
            ctx.globalAlpha = Math.min(0.95, k * 1.15);
            ctx.fillStyle = bGrad;
            ctx.beginPath();
            ctx.moveTo(sx + d * 18, sy - 12);
            ctx.lineTo(sx + d * (18 + brLen), sy);
            ctx.lineTo(sx + d * 18, sy + 12);
            ctx.closePath();
            ctx.fill();
        }
    }
    ctx.restore();
}

export function drawPemWaveWall(ctx, waveX, squad, nowSec) {
    if (waveX < -220) return;
    const curveX = (y) => {
        const ny = (y - VIEW_H * 0.5) / (VIEW_H * 0.5);
        return Math.round(waveX - 54 + ny * ny * 72);
    };

    ctx.save();
    const slices = 36;
    const sliceH = Math.ceil(VIEW_H / slices);
    for (let i = 0; i < slices; i++) {
        const y = i * sliceH;
        const cx = curveX(y + sliceH * 0.5);
        const g = ctx.createLinearGradient(cx, 0, cx + 190, 0);
        g.addColorStop(0, "rgba(255, 219, 224, 0.72)");
        g.addColorStop(0.08, "rgba(255, 38, 68, 0.62)");
        g.addColorStop(0.32, "rgba(184, 13, 45, 0.34)");
        g.addColorStop(1, "rgba(74, 6, 18, 0)");
        ctx.fillStyle = g;
        ctx.fillRect(cx, y, 190, sliceH + 1);

        const hVal = hash2(i, Math.floor(nowSec * 30));
        if (hVal > 0.72) {
            const tearLen = 40 + Math.round(hVal * 150);
            ctx.fillStyle = hVal > 0.88 ? "rgba(255, 219, 224, 0.55)" : "rgba(255, 38, 68, 0.45)";
            ctx.fillRect(cx - (hVal > 0.90 ? 18 : 0), y + 4, tearLen, 3);
        }
        ctx.fillStyle = "rgba(110, 231, 255, 0.32)";
        ctx.fillRect(cx - 7, y, 4, sliceH);
    }

    ctx.beginPath();
    for (let y = 0; y <= VIEW_H; y += 16) {
        const px = curveX(y);
        if (y === 0) ctx.moveTo(px, y);
        else ctx.lineTo(px, y);
    }
    ctx.strokeStyle = PALETTE.pemBright;
    ctx.lineWidth = 18;
    ctx.globalAlpha = 0.55;
    ctx.stroke();
    ctx.lineWidth = 7;
    ctx.globalAlpha = 0.96;
    ctx.stroke();
    ctx.strokeStyle = PALETTE.pemWhite;
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.globalAlpha = 1;
    ctx.strokeStyle = Math.floor(nowSec * 28) % 2 === 0 ? "#ffffff" : PALETTE.pemWhite;
    ctx.lineWidth = 2.2;
    for (let b = 0; b < 3; b++) {
        const yStart = hash2(b + Math.floor(nowSec * 14), 11) * (VIEW_H - 220);
        ctx.beginPath();
        for (let s = 0; s <= 7; s++) {
            const py = yStart + s * 28;
            const px = curveX(py) + (hash2(s * 7 + b, Math.floor(nowSec * 24)) - 0.5) * 44;
            if (s === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.stroke();
    }

    for (let p = 0; p < 34; p++) {
        const py = Math.round(hash2(p * 13, 3) * VIEW_H);
        const px = curveX(py) + 12 + Math.round(hash2(p * 5 + Math.floor(nowSec * 8), 19) * 165);
        ctx.fillStyle = p % 4 === 0 ? PALETTE.pemWhite : (p % 2 === 0 ? PALETTE.pemBright : PALETTE.cyanSoft);
        ctx.fillRect(px, py, p % 3 === 0 ? 5 : 3, 3);
    }

    for (const s of (squad || [])) {
        if (!s || s.powerOff || (s.corruptAmt || 0) <= 0.05 || (s.corruptAmt || 0) >= 0.88) continue;
        const sx = Math.round(s.x);
        const sy = Math.round(s.y);
        const wx = curveX(sy);
        if (wx > sx + 280 || wx < sx - 180) continue;
        ctx.strokeStyle = Math.floor(nowSec * 34 + s.hoverPhase) % 2 === 0 ? PALETTE.pemWhite : PALETTE.pemBright;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(wx, sy);
        for (let k = 1; k < 5; k++) {
            const u = k / 5;
            const ax = wx + (sx - wx) * u;
            const ay = sy + (hash2(k * 9 + s.hoverPhase, Math.floor(nowSec * 32)) - 0.5) * 34;
            ctx.lineTo(ax, ay);
        }
        ctx.lineTo(sx, sy);
        ctx.stroke();

        if (Math.floor(nowSec * 24 + s.hoverPhase * 3) % 2 === 0) {
            ctx.fillStyle = "rgba(255, 219, 224, 0.42)";
            ctx.fillRect(sx - 44, sy - 6 + Math.round((hash2(Math.floor(nowSec * 20), s.x) - 0.5) * 18), 88, 3);
        }
    }
    ctx.restore();
}
