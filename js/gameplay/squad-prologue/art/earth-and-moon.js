// Squad Prologue Pixel-Art Caches — Moon Regolith, Horizon Sky, Lunar Globe & Recognizable Earth
// 100% DOM-free.

import { PALETTE, VIEW_W, ARENA_BOUNDS } from "../config.js";
import { pRect, pEllipse, pDitherBand, hash2 } from "../../../engine/render-layers/floors/reality/helpers.js";

const BAYER4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
];

export function bayerThreshold(x, y) {
    return (BAYER4[Math.abs(Math.floor(y)) & 3][Math.abs(Math.floor(x)) & 3] + 0.5) / 16;
}

export function buildMoonBiomeTile(makeSurface) {
    const W = 384;
    const H = 288;
    const surf = makeSurface(W, H);
    if (!surf) return null;
    const { ctx } = surf;
    const sz = 96;

    pRect(ctx, 0, 0, W, H, PALETTE.regolithBase);
    for (let y = 0; y < H; y += sz) {
        for (let x = 0; x < W; x += sz) {
            const h = hash2(x + 17, y - 9);
            if (h > 0.62) {
                pRect(ctx, x, y, sz, sz, PALETTE.regolithMid);
                pDitherBand(ctx, x, y, sz, 12, PALETTE.regolithBase, 12, true);
            } else if (h < 0.25) {
                pRect(ctx, x, y, sz, sz, PALETTE.regolithShadow);
                pDitherBand(ctx, x, y + sz - 12, sz, 12, PALETTE.regolithBase, 12, false);
            }
            for (let i = 0; i < 3; i++) {
                const px = x + 10 + Math.round(hash2(x + i * 13, y) * 72);
                const py = y + 10 + Math.round(hash2(x, y + i * 19) * 72);
                pRect(ctx, px, py, 6, 4, "#313642");
                pRect(ctx, px, py, 4, 2, "#7c8498");
            }
            if (hash2(x + 41, y + 7) > 0.88) pRect(ctx, x + 48, y + 32, 4, 4, "#bceeff");
        }
    }

    const drawCrater = (cx, cy, r) => {
        pEllipse(ctx, cx - 5, cy - 5, r + 5, r * 0.64 + 3, "#747c90", 6);
        pEllipse(ctx, cx + 6, cy + 6, r + 5, r * 0.64 + 3, "#2b303c", 6);
        pEllipse(ctx, cx, cy, r, r * 0.62, "#323744", 6);
        pEllipse(ctx, cx - 4, cy + 3, r * 0.78, r * 0.46, "#3e4454", 6);
        pEllipse(ctx, cx - 8, cy + 6, r * 0.48, r * 0.28, "#4a5164", 6);
    };
    drawCrater(92, 82, 34);
    drawCrater(284, 62, 26);
    drawCrater(198, 212, 42);
    drawCrater(338, 224, 22);

    for (let x = 0; x < W; x += 14) {
        pRect(ctx, x, 146, 7, 4, "rgba(34, 39, 50, 0.55)");
        pRect(ctx, x + 3, 162, 7, 4, "rgba(34, 39, 50, 0.55)");
    }
    return surf.canvas;
}

export function buildEarthSphere(makeSurface, size) {
    const MAP = [
        "......IIIIIIIII......IIIIIII....",
        "....IIIII...IIII....IIIII..II...",
        "...GGGGGGG..III.....GGGGG..GG...",
        "..GGGGGGGGGG........GGGGGG.GG...",
        "..GGGGGGGGGG........GGGGGGGGG...",
        "...GGGGGGGG...........DDDDDD....",
        "....DDDGGG............DDDDDDD...",
        ".....GGGGGG............DDDDDD...",
        ".......GGGGGG...........GGGGG...",
        "........GGGGGGGG.........GGG....",
        ".........GGGGGGGG........GGG....",
        "..........GGGGGGG........GGG....",
        "..........GGGGGG................",
        "...........GGGG.................",
        "...........DDD..................",
        "........IIIIIIIIIIIIIII........."
    ];
    const surf = makeSurface(size, size);
    if (!surf) return null;
    const { ctx } = surf;
    const cx = Math.floor(size / 2);
    const cy = Math.floor(size / 2);
    const r = Math.floor(size * 0.42);
    const mapW = MAP[0].length;
    const mapH = MAP.length;

    for (let y = cy - r - 2; y <= cy + r + 2; y++) {
        for (let x = cx - r - 2; x <= cx + r + 2; x++) {
            const dx = x - cx, dy = y - cy;
            const d2 = dx * dx + dy * dy;
            if (d2 <= r * r || d2 > (r + 2.1) * (r + 2.1)) continue;
            const light = (dx / r) * -0.62 + (dy / r) * -0.25 + 0.55;
            if (light > 0.15) {
                ctx.fillStyle = d2 <= (r + 1.1) * (r + 1.1) ? "rgba(110, 231, 255, 0.72)" : "rgba(110, 231, 255, 0.25)";
                ctx.fillRect(x, y, 1, 1);
            }
        }
    }

    for (let y = cy - r; y <= cy + r; y++) {
        for (let x = cx - r; x <= cx + r; x++) {
            const dx = x - cx, dy = y - cy;
            if (dx * dx + dy * dy > r * r) continue;
            const nx = dx / r, ny = dy / r;
            const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
            const light = nx * -0.58 + ny * -0.26 + nz * 0.78;
            const bt = bayerThreshold(x, y);
            if (light < 0.02 + (bt - 0.5) * 0.14) {
                ctx.fillStyle = "#060e1f";
                ctx.fillRect(x, y, 1, 1);
                continue;
            }
            const u = Math.max(0, Math.min(0.999, 0.48 + (Math.atan2(nx, nz) / (Math.PI * 0.5)) * 0.52));
            const v = Math.max(0, Math.min(0.999, 0.5 + (Math.asin(Math.max(-1, Math.min(1, ny))) / (Math.PI * 0.5)) * 0.5));
            const cell = MAP[Math.floor(v * mapH)][Math.floor(u * mapW)];
            const cloudWave = Math.sin(nx * 5.2 + ny * 3.8 + 0.7) * Math.cos(ny * 6.5 - nx * 2.1);
            const isCloud = cloudWave > 0.76 && Math.abs(ny) < 0.85;
            const rim = 1 - nz;

            let col;
            if (isCloud) col = light > 0.55 ? "#f4faff" : "#b8d6f0";
            else if (cell === "I") col = light > 0.45 ? "#f2f8ff" : "#b4cce6";
            else if (cell === "G") col = light > 0.65 ? "#69c779" : (light > 0.35 ? "#3f9c5d" : "#225c3e");
            else if (cell === "D") col = light > 0.58 ? "#d8ba78" : (light > 0.32 ? "#b08e52" : "#6b5432");
            else col = light > 0.72 ? "#3b92e8" : (light > 0.42 ? "#1e63b8" : "#103978");
            if (rim > 0.72 && light > 0.25 && bt > 0.35) col = "#8eeeff";
            ctx.fillStyle = col;
            ctx.fillRect(x, y, 1, 1);
        }
    }
    return surf.canvas;
}

export function buildMoonSkyBand(makeSurface) {
    const W = VIEW_W;
    const H = ARENA_BOUNDS.horizonY + 12;
    const surf = makeSurface(W, H);
    if (!surf) return null;
    const { ctx } = surf;

    pRect(ctx, 0, 0, W, H, PALETTE.skyDeep);
    pRect(ctx, 0, H - 52, W, 52, PALETTE.skyMid);
    pDitherBand(ctx, 0, H - 60, W, 8, PALETTE.skyMid, 8, true);

    for (let sx = 0; sx < W; sx += 48) {
        for (let k = 0; k < 2; k++) {
            const hx = sx + hash2(sx + k * 7, 1) * 44;
            const hy = 12 + hash2(sx, k * 13 + 2) * (H - 64);
            pRect(ctx, hx, hy, k === 0 ? 3 : 2, k === 0 ? 3 : 2, k === 0 ? PALETTE.starCool : PALETTE.starWarm);
        }
    }

    const earth = buildEarthSphere(makeSurface, 68);
    if (earth) ctx.drawImage(earth, 152, 18);

    for (let x = 0; x < W; x += 24) {
        const h1 = 36 + Math.round(Math.abs(Math.sin(x * 0.0045)) * 28);
        pRect(ctx, x, H - h1, 24, h1, "#2a303e");
        pRect(ctx, x, H - h1, 24, 3, "#4f586e");
        const h2 = 18 + Math.round(Math.abs(Math.cos(x * 0.0075 + 0.8)) * 18);
        pRect(ctx, x, H - h2, 24, h2, "#3a404f");
        pRect(ctx, x, H - h2, 24, 3, "#6c7488");
    }
    return surf.canvas;
}

export function buildLunarGlobe(makeSurface, size) {
    const surf = makeSurface(size, size);
    if (!surf) return null;
    const { ctx } = surf;
    const cx = Math.floor(size / 2);
    const cy = Math.floor(size / 2);
    const r = Math.floor(size * 0.44);

    for (let y = cy - r; y <= cy + r; y++) {
        for (let x = cx - r; x <= cx + r; x++) {
            const dx = x - cx, dy = y - cy;
            if (dx * dx + dy * dy > r * r) continue;
            const nx = dx / r, ny = dy / r;
            const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
            const light = nx * -0.58 + ny * -0.34 + nz * 0.74;
            const mare = Math.sin(nx * 5.2 + 0.6) * Math.cos(ny * 4.6 - 0.3) + (hash2(x * 0.35, y * 0.35) - 0.5) * 0.35;
            const crater = Math.hypot(nx + 0.25, ny + 0.1) < 0.18 || Math.hypot(nx - 0.12, ny - 0.22) < 0.14;
            const bt = bayerThreshold(x, y);
            const lum = light - (mare > 0.28 ? 0.24 : 0) - (crater ? 0.12 : 0);

            let col = "#101726";
            if (lum > 0.74 + (bt - 0.5) * 0.12) col = "#c6d3e6";
            else if (lum > 0.48 + (bt - 0.5) * 0.14) col = PALETTE.regolithLight;
            else if (lum > 0.24 + (bt - 0.5) * 0.14) col = PALETTE.regolithMid;
            else if (lum > 0.04 + (bt - 0.5) * 0.12) col = PALETTE.regolithBase;
            ctx.fillStyle = col;
            ctx.fillRect(x, y, 1, 1);
        }
    }
    return surf.canvas;
}
