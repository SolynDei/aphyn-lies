// Squad Prologue — Monumental Relicario Lunar Vault Fortress Sprite
// 100% DOM-free.

import { PALETTE } from "../config.js";
import { pRect, pEllipse, pCable } from "../../../engine/render-layers/floors/reality/helpers.js";

export function drawBunkerSilhouette(ctx, bx, by, scale = 0.6, redPulse = 0, nowSec = 0, flashAmt = 0) {
    ctx.save();
    ctx.translate(Math.round(bx), Math.round(by));
    ctx.scale(scale, scale);

    const pulse = Math.max(0, redPulse * (0.55 + 0.45 * Math.sin(nowSec * (4 + redPulse * 12)))) + flashAmt;
    const rimHi = flashAmt > 0.25 ? PALETTE.pemWhite : (pulse > 0.35 ? "#ff9aa6" : "#b8c8dc");
    const rimMid = flashAmt > 0.25 ? PALETTE.pemBright : (pulse > 0.35 ? "#b5485a" : "#6f7c94");
    const seamCol = pulse > 0.72 ? PALETTE.pemWhite : (pulse > 0.22 ? PALETTE.pemBright : (pulse > 0.06 ? PALETTE.pemCore : "#2d3c56"));
    const winCol = pulse > 0.35 ? PALETTE.pemBright : "#ffcf70";

    if (pulse > 0.14) {
        const glowH = Math.round(52 + pulse * 68);
        const vg = ctx.createLinearGradient(0, -18, 0, -18 - glowH);
        vg.addColorStop(0, `rgba(255, 38, 68, ${(Math.min(0.58, pulse * 0.42)).toFixed(2)})`);
        vg.addColorStop(1, "rgba(255, 38, 68, 0)");
        ctx.fillStyle = vg;
        ctx.beginPath();
        ctx.moveTo(-22, -18);
        ctx.lineTo(-42 - Math.round(pulse * 22), -18 - glowH);
        ctx.lineTo(42 + Math.round(pulse * 22), -18 - glowH);
        ctx.lineTo(22, -18);
        ctx.closePath();
        ctx.fill();
    }

    for (const side of [-1, 1]) {
        const px = side * 96;
        pRect(ctx, px - 5, -30, 10, 34, "#0d121c");
        pRect(ctx, px - 3, -28, 6, 30, "#2f394e");
        pRect(ctx, px - 2, -28, 2, 28, rimMid);
        const on = Math.sin(nowSec * 3.2 + side) > -0.25;
        pRect(ctx, px - 4, -34, 8, 5, pulse > 0.3 ? PALETTE.pemBright : (on ? PALETTE.amber : "#484e5e"));
        pCable(ctx, side * 66, -14, px - side * 4, -22, 10, 2, "#1c2436", rimMid);
    }

    ctx.fillStyle = "#080b12";
    ctx.beginPath();
    ctx.moveTo(-88, 6); ctx.lineTo(-76, -34); ctx.lineTo(-56, -42);
    ctx.lineTo(56, -42); ctx.lineTo(76, -34); ctx.lineTo(88, 6);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#141b2a";
    ctx.beginPath();
    ctx.moveTo(-82, 4); ctx.lineTo(-72, -31); ctx.lineTo(-54, -39);
    ctx.lineTo(54, -39); ctx.lineTo(72, -31); ctx.lineTo(82, 4);
    ctx.closePath();
    ctx.fill();

    pRect(ctx, -74, -33, 148, 3, rimHi);
    pRect(ctx, -68, -24, 24, 22, "#0f1522");
    pRect(ctx, 44, -24, 24, 22, "#0f1522");
    for (let lv = -20; lv <= -8; lv += 4) {
        pRect(ctx, -65, lv, 18, 2, "#2a354b");
        pRect(ctx, 47, lv, 18, 2, "#2a354b");
    }
    pRect(ctx, -88, 1, 176, 5, "#0d121d");
    pRect(ctx, -84, 0, 168, 2, rimMid);
    for (let rx = -76; rx <= 76; rx += 16) pRect(ctx, rx, 2, 2, 2, "#46546c");

    pRect(ctx, -54, -68, 108, 30, "#0b0f18");
    pRect(ctx, -50, -65, 100, 25, "#192234");
    pRect(ctx, -50, -65, 100, 3, rimHi);
    pRect(ctx, -46, -59, 92, 2, "#2c3952");
    for (const wx of [-40, -30, -20, 14, 24, 34]) {
        pRect(ctx, wx, -54, 6, 4, "#060910");
        pRect(ctx, wx + 1, -53, 4, 2, winCol);
    }
    for (const sx of [-48, -12, 10, 46]) pRect(ctx, sx, -64, 2, 24, "#0e131e");

    pRect(ctx, -30, -86, 60, 20, "#0c101a");
    pRect(ctx, -26, -83, 52, 15, "#202b42");
    pRect(ctx, -26, -83, 52, 3, rimHi);
    pRect(ctx, -10, -77, 20, 5, "#060810");
    pRect(ctx, -8, -76, 16, 3, pulse > 0.2 ? PALETTE.pemBright : "#6ee7ff");

    pRect(ctx, -36, -120, 5, 38, "#1b2438");
    pRect(ctx, -35, -120, 2, 36, rimMid);
    for (let cy = -114; cy <= -88; cy += 8) pRect(ctx, -41, cy, 15, 2, "#394661");
    pRect(ctx, -37, -126, 7, 6, pulse > 0.12 ? PALETTE.pemBright : PALETTE.amber);

    pRect(ctx, 22, -100, 4, 18, "#253048");
    ctx.fillStyle = "#56647e";
    ctx.beginPath();
    ctx.arc(28, -102, 12, Math.PI * 0.68, Math.PI * 1.62);
    ctx.closePath();
    ctx.fill();
    pRect(ctx, 21, -106, 2, 10, rimHi);
    pRect(ctx, 18, -108, 3, 3, pulse > 0.28 ? PALETTE.pemBright : "#9ce6f2");

    pEllipse(ctx, 0, -18, 25, 25, "#080b12", 4);
    pEllipse(ctx, 0, -18, 21, 21, "#2a3449", 3);
    pEllipse(ctx, 0, -18, 17, 17, "#07090f", 3);
    for (let k = 0; k < 8; k++) {
        const ang = (k / 8) * Math.PI * 2;
        pRect(ctx, Math.round(Math.cos(ang) * 19) - 2, -18 + Math.round(Math.sin(ang) * 19) - 2, 4, 4, rimMid);
    }
    pRect(ctx, -2, -34, 4, 34, seamCol);
    pRect(ctx, -18, -2, 36, 4, "#1b2232");
    if (pulse > 0.12) {
        ctx.fillStyle = `rgba(255, 38, 68, ${(Math.min(0.85, pulse * 0.65)).toFixed(2)})`;
        ctx.fillRect(-16 - Math.round(pulse * 12), -34 - Math.round(pulse * 8), 32 + Math.round(pulse * 24), 40 + Math.round(pulse * 10));
        pRect(ctx, -4 - Math.round(pulse * 4), -34, 8 + Math.round(pulse * 8), 36, pulse > 0.68 ? PALETTE.pemWhite : PALETTE.pemBright);
        pEllipse(ctx, 0, 5, Math.round(34 + pulse * 44), Math.round(6 + pulse * 5),
            `rgba(255, 38, 68, ${(Math.min(0.45, pulse * 0.35)).toFixed(2)})`, 4);
    }

    ctx.restore();
}
