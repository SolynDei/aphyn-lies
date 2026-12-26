// Zona 3 Parte II — «Superficie Lunar Proyectada» (9984x6720 Pixel-Art Regolith, Mare Basin, Earth & Survey Camp)

import { PANEL_SZ, hash2, pRect, pEllipse, pDitherBand, pCable } from "./helpers.js";

export function drawMoonPanoramicWall(ctx, arenaW, topY, wallH, vb, nowSec) {
    pRect(ctx, vb.camMinX, topY, vb.camMaxX - vb.camMinX, wallH, "#060811");
    pRect(ctx, vb.camMinX, topY + wallH - 58, vb.camMaxX - vb.camMinX, 58, "#0f1526");
    pDitherBand(ctx, vb.camMinX, topY + wallH - 66, vb.camMaxX - vb.camMinX, 8, "#0f1526", 8, true);

    for (let nx = -4600; nx <= 4600; nx += 420) {
        if (nx + 180 < vb.camMinX || nx - 180 > vb.camMaxX) continue;
        pDitherBand(ctx, nx - 120, topY + 26, 240, 48, "rgba(74, 118, 178, 0.14)", 8, false);
    }

    const starMinX = Math.max(-arenaW, Math.floor(vb.camMinX / 64) * 64);
    const starMaxX = Math.min(arenaW, Math.ceil(vb.camMaxX / 64) * 64);
    for (let sx = starMinX; sx <= starMaxX; sx += 64) {
        for (let k = 0; k < 3; k++) {
            const hx = sx + hash2(sx + k * 7, 1) * 58;
            const hy = topY + 18 + hash2(sx, k * 13 + 2) * (wallH - 76);
            const tw = 0.45 + Math.sin(nowSec * 2.2 + hx * 0.03 + k) * 0.4;
            ctx.globalAlpha = Math.max(0.2, Math.min(1, tw));
            const col = k === 0 ? "#d8ecff" : (k === 1 ? "#fff2cc" : "#9ce6f2");
            pRect(ctx, hx, hy, k === 0 ? 4 : 2, k === 0 ? 4 : 2, col);
        }
    }
    ctx.globalAlpha = 1;

    const ex = 820, ey = topY + 76;
    if (ex + 90 > vb.camMinX && ex - 90 < vb.camMaxX) {
        pEllipse(ctx, ex, ey, 58, 58, "rgba(110, 210, 255, 0.18)", 4);
        pEllipse(ctx, ex, ey, 48, 48, "#1e569c", 4);
        pEllipse(ctx, ex - 4, ey - 4, 42, 42, "#2f7ad0", 4);
        pRect(ctx, ex - 28, ey - 24, 24, 16, "#4d9e6b");
        pRect(ctx, ex - 22, ey - 8, 16, 12, "#6ab376");
        pRect(ctx, ex + 4, ey - 14, 20, 24, "#54a26e");
        pRect(ctx, ex + 8, ey + 10, 14, 12, "#9ca86c");
        pRect(ctx, ex - 34, ey - 14, 38, 6, "rgba(244, 248, 255, 0.72)");
        pRect(ctx, ex - 6, ey + 4, 36, 6, "rgba(244, 248, 255, 0.65)");
        pRect(ctx, ex - 22, ey + 24, 28, 4, "rgba(244, 248, 255, 0.52)");
        pEllipse(ctx, ex + 16, ey + 16, 36, 36, "rgba(4, 8, 18, 0.42)", 4);
        if (Math.sin(nowSec * 1.45) > 0.84) {
            pRect(ctx, ex - 56, ey - 6, 112, 6, "rgba(156, 230, 242, 0.52)");
            pRect(ctx, ex - 44, ey + 12, 92, 4, "rgba(255, 92, 114, 0.35)");
        }
    }

    const xStart = Math.max(-arenaW, Math.floor(vb.camMinX / 24) * 24 - 24);
    const xEnd = Math.min(arenaW, Math.ceil(vb.camMaxX / 24) * 24 + 24);
    for (let x = xStart; x <= xEnd; x += 24) {
        const h1 = 68 + Math.round(Math.abs(Math.sin(x * 0.0031)) * 38);
        pRect(ctx, x, topY + wallH - h1, 24, h1, "#2a303e");
        pRect(ctx, x, topY + wallH - h1, 24, 4, "#4f586e");
        const h2 = 42 + Math.round(Math.abs(Math.cos(x * 0.0052 + 0.8)) * 28);
        pRect(ctx, x, topY + wallH - h2, 24, h2, "#3a404f");
        pRect(ctx, x, topY + wallH - h2, 24, 4, "#6c7488");
        const h3 = 20 + Math.round(Math.abs(Math.sin(x * 0.0085)) * 16);
        pRect(ctx, x, topY + wallH - h3, 24, h3, "#4c5262");
    }

    for (const bx of [-3760, -1920, -680, 1280, 2860, 4120]) {
        if (bx + 110 < vb.camMinX || bx > vb.camMaxX) continue;
        pRect(ctx, bx, topY + 14, 96, wallH - 22, "#0d0f15");
        for (let gy = topY + 24; gy < topY + wallH - 18; gy += 18) pRect(ctx, bx + 6, gy, 84, 5, "#1f2432");
        pCable(ctx, bx + 20, topY + 16, bx + 42, topY + wallH - 16, 12, 4, "#3694cc", "#9ce6f2");
        pCable(ctx, bx + 64, topY + 16, bx + 78, topY + wallH - 16, -10, 4, "#b83244", "#ff7a8a");
        pRect(ctx, bx + 12, topY + 24, 6, 6, Math.sin(nowSec * 4 + bx) > 0 ? "#6ee7ff" : "#18303a");
    }
}

export function drawLunarSurfaceFloor(ctx, arenaW, topY, arenaH, vb) {
    const tileMinY = Math.max(topY, vb.minY);
    const tileMaxY = Math.min(arenaH, vb.maxY);

    pRect(ctx, vb.minX, tileMinY, vb.maxX - vb.minX, tileMaxY - tileMinY, "#4a505e");

    for (let y = tileMinY; y < tileMaxY; y += PANEL_SZ) {
        for (let x = vb.minX; x < vb.maxX; x += PANEL_SZ) {
            const h = hash2(x + 17, y - 9);
            if (h > 0.62) {
                pRect(ctx, x, y, PANEL_SZ, PANEL_SZ, "#555c6c");
                pDitherBand(ctx, x, y, PANEL_SZ, 12, "#4a505e", 12, true);
            } else if (h < 0.25) {
                pRect(ctx, x, y, PANEL_SZ, PANEL_SZ, "#3e4350");
                pDitherBand(ctx, x, y + PANEL_SZ - 12, PANEL_SZ, 12, "#4a505e", 12, false);
            }
            for (let i = 0; i < 3; i++) {
                const px = x + 10 + Math.round(hash2(x + i * 13, y) * 72);
                const py = y + 10 + Math.round(hash2(x, y + i * 19) * 72);
                pRect(ctx, px, py, 6, 4, "#313642");
                pRect(ctx, px, py, 4, 2, "#7c8498");
            }
            if (hash2(x + 41, y + 7) > 0.85) pRect(ctx, x + 48, y + 32, 4, 4, "#bceeff");
        }
    }

    // Giant Mare Basalt Basin landmark in West-Center
    if (-960 > vb.camMinX && -2720 < vb.camMaxX && 720 > vb.camMinY && -480 < vb.camMaxY) {
        pEllipse(ctx, -1840, 120, 820, 540, "#687082", 12);
        pEllipse(ctx, -1820, 132, 760, 496, "#2c313d", 12);
        pEllipse(ctx, -1800, 148, 690, 432, "#232732", 12);
        pDitherBand(ctx, -2380, -180, 1080, 620, "#2b303e", 28, true);
    }

    // Stepped Pixel Impact Craters scattered across 9984x6720
    const craters = [
        [-3820, -1480, 168], [-3480, 1680, 192], [-2540, -1960, 148], [-1520, 2140, 168],
        [-580, -1720, 144], [740, -1820, 168], [1540, 1640, 196], [2620, 2120, 152],
        [3420, -1240, 216], [3980, 1180, 164], [2040, -480, 136], [-4080, 220, 176],
        [420, 560, 128], [-760, -280, 138], [2820, 460, 148], [-2740, 1260, 126],
        [-4380, -2180, 142], [4380, 2120, 156], [-400, 2420, 120], [120, -2180, 132]
    ];
    for (const [cx, cy, r] of craters) {
        if (cx + r + 24 < vb.camMinX || cx - r - 24 > vb.camMaxX || cy + r + 24 < vb.camMinY || cy - r - 24 > vb.camMaxY) continue;
        pEllipse(ctx, cx - 6, cy - 6, r + 6, r * 0.64 + 4, "#747c90", 8);
        pEllipse(ctx, cx + 8, cy + 8, r + 6, r * 0.64 + 4, "#2b303c", 8);
        pEllipse(ctx, cx, cy, r, r * 0.62, "#323744", 8);
        pEllipse(ctx, cx - 6, cy + 4, r * 0.78, r * 0.46, "#3e4454", 8);
        pEllipse(ctx, cx - 10, cy + 8, r * 0.48, r * 0.28, "#4a5164", 8);
    }

    const drawPad = (px, py, rad, ringCol) => {
        if (px + rad + 20 < vb.camMinX || px - rad - 20 > vb.camMaxX || py + rad + 20 < vb.camMinY || py - rad - 20 > vb.camMaxY) return;
        pEllipse(ctx, px, py, rad + 12, rad * 0.72 + 8, "#252934", 8);
        pEllipse(ctx, px, py, rad, rad * 0.72, "#3e4556", 8);
        pEllipse(ctx, px, py, rad - 18, rad * 0.72 - 14, ringCol, 8);
        pEllipse(ctx, px, py, rad - 30, rad * 0.72 - 22, "#464d5f", 8);
        pRect(ctx, px - rad + 24, py - 4, (rad - 24) * 2, 8, "rgba(218, 224, 236, 0.35)");
        pRect(ctx, px - 4, py - rad * 0.62, 8, rad * 1.24, "rgba(218, 224, 236, 0.35)");
    };
    drawPad(0, 2900, 180, "#9ce6f2");
    drawPad(0, -2560, 208, "#9ce6f2");
    drawPad(1060, 2260, 168, "#e5c158");

    const drawTracks = (x0, y0, x1, y1, cx, cy) => {
        const steps = 82;
        for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const u = 1 - t;
            const px = u * u * x0 + 2 * u * t * cx + t * t * x1;
            const py = u * u * y0 + 2 * u * t * cy + t * t * y1;
            if (px + 40 < vb.camMinX || px - 40 > vb.camMaxX || py + 40 < vb.camMinY || py - 40 > vb.camMaxY) continue;
            pRect(ctx, px - 22, py, 12, 8, "#2d323e");
            pRect(ctx, px + 10, py + 4, 12, 8, "#2d323e");
            pRect(ctx, px - 20, py + 2, 8, 2, "#5b6274");
        }
    };
    drawTracks(0, 2900, -2980, 1080, -1620, 2260);
    drawTracks(0, 2900, 2920, 1220, 1480, 2280);
    drawTracks(-2980, 1080, -2740, -1160, -3680, -80);
    drawTracks(2920, 1220, 2880, -1080, 3520, 80);
    drawTracks(-2740, -1160, 0, -2560, -1420, -2140);
    drawTracks(2880, -1080, 0, -2560, 1480, -2140);
    drawTracks(0, 2900, 0, -2560, 420, 240);
}
