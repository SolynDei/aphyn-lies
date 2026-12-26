// Zona 3 Parte I — «Campo de Flores Simulado» (9984x6720 Crisp Pixel-Art Meadow, Swaying Grass, Sparse Flowers & Lake Bridge)

import { PANEL_SZ, hash2, pRect, pEllipse, pDitherBand, pCable } from "./helpers.js";
import { FLOWER_POND } from "../../../../gameplay/reality-mode.js";

function drawPixelWildflower(ctx, x, y, kind, sway) {
    const bx = Math.round(x);
    const by = Math.round(y);
    const sw = Math.round(sway);
    pRect(ctx, bx - 2, by + 6, 8, 3, "rgba(18, 42, 30, 0.35)");
    pRect(ctx, bx, by + 1, 3, 7, "#1e4a32");
    pRect(ctx, bx - 3, by + 4, 3, 2, "#32704a");
    pRect(ctx, bx + 3, by + 3, 3, 2, "#32704a");

    if (kind === 0) {
        pRect(ctx, bx - 3 + sw, by - 4, 9, 7, "#f5d778");
        pRect(ctx, bx - 1 + sw, by - 6, 5, 11, "#f5d778");
        pRect(ctx, bx + sw, by - 2, 3, 3, "#a86228");
    } else if (kind === 1) {
        pRect(ctx, bx - 4 + sw, by - 3, 11, 5, "#f296b8");
        pRect(ctx, bx - 1 + sw, by - 6, 5, 11, "#f296b8");
        pRect(ctx, bx - 2 + sw, by - 4, 7, 7, "#ffd2e2");
        pRect(ctx, bx + sw, by - 2, 3, 3, "#ffe88a");
    } else if (kind === 2) {
        pRect(ctx, bx - 2 + sw, by - 5, 7, 6, "#6cc8e8");
        pRect(ctx, bx - 3 + sw, by - 2, 9, 4, "#9ce6f2");
        pRect(ctx, bx + sw, by - 1, 3, 2, "#eafcff");
    } else if (kind === 3) {
        pRect(ctx, bx - 3 + sw, by - 5, 9, 7, "#dfe8ee");
        pRect(ctx, bx - 1 + sw, by - 6, 5, 9, "#ffffff");
        pRect(ctx, bx + sw, by - 2, 3, 2, "#f0c858");
    } else {
        pRect(ctx, bx - 2 + sw, by - 5, 7, 7, "#d94e68");
        pRect(ctx, bx - 2 + sw, by - 7, 3, 3, "#ff8ca2");
        pRect(ctx, bx + 2 + sw, by - 7, 3, 3, "#d94e68");
    }
}

// Gentle swaying pixel grass cluster drawn selectively across alternating meadow tiles!
function drawSwayingGrassPatch(ctx, x, y, sway) {
    const bx = Math.round(x);
    const by = Math.round(y);
    const sw = Math.round(sway);
    pRect(ctx, bx - 12, by + 6, 26, 4, "rgba(18, 42, 30, 0.25)");
    // Three layered swaying blades
    pRect(ctx, bx - 8, by, 3, 8, "#1e4731");
    pRect(ctx, bx - 8 + sw, by - 6, 3, 6, "#4f9b68");
    pRect(ctx, bx, by - 2, 4, 10, "#24543a");
    pRect(ctx, bx + sw, by - 10, 4, 8, "#60b074");
    pRect(ctx, bx + 8, by + 1, 3, 7, "#1e4731");
    pRect(ctx, bx + 8 + sw, by - 5, 3, 6, "#4a9262");
}

export function drawFlowerPanoramicWall(ctx, arenaW, topY, wallH, vb, nowSec) {
    const skyBands = [
        [0, 32, "#4a7fa8"],
        [32, 32, "#6a9ec4"],
        [64, 34, "#8fbcd6"],
        [98, 36, "#b4d5de"],
        [134, 54, "#d2e5d4"]
    ];
    for (const [oy, h, col] of skyBands) {
        pRect(ctx, vb.camMinX, topY + oy, vb.camMaxX - vb.camMinX, h, col);
        if (oy > 0) pDitherBand(ctx, vb.camMinX, topY + oy - 8, vb.camMaxX - vb.camMinX, 8, col, 8, false);
    }

    for (let cx = -4600; cx <= 4600; cx += 460) {
        const yOff = 28 + Math.round(hash2(cx, 3) * 34);
        const w = 136 + Math.round(hash2(cx, 9) * 90);
        if (cx + w < vb.camMinX || cx - w > vb.camMaxX) continue;
        pRect(ctx, cx - w / 2, topY + yOff, w, 16, "#ddebf2");
        pRect(ctx, cx - w * 0.34, topY + yOff - 12, w * 0.68, 14, "#f4f9fc");
        pRect(ctx, cx - w * 0.18, topY + yOff - 20, w * 0.36, 10, "#ffffff");
        pRect(ctx, cx - w / 2 + 4, topY + yOff + 14, w - 8, 5, "#b6cddb");
    }

    const xStart = Math.max(-arenaW, Math.floor(vb.camMinX / 32) * 32 - 32);
    const xEnd = Math.min(arenaW, Math.ceil(vb.camMaxX / 32) * 32 + 32);
    for (let x = xStart; x <= xEnd; x += 32) {
        const h1 = 62 + Math.round(Math.abs(Math.sin(x * 0.0022)) * 34 + Math.cos(x * 0.0061) * 10);
        pRect(ctx, x, topY + wallH - h1, 32, h1, "#5c8c8a");
        pRect(ctx, x, topY + wallH - h1, 32, 6, "#88b5aa");
    }
    for (let x = xStart; x <= xEnd; x += 24) {
        const h2 = 40 + Math.round(Math.sin(x * 0.0038 + 1.2) * 16 + Math.cos(x * 0.009) * 5);
        pRect(ctx, x, topY + wallH - h2, 24, h2, "#3f7a58");
        pRect(ctx, x, topY + wallH - h2, 24, 5, "#60a872");
        if (hash2(x, 12) > 0.78) {
            pRect(ctx, x + 6, topY + wallH - h2 - 14, 10, 14, "#24543c");
            pRect(ctx, x + 8, topY + wallH - h2 - 18, 6, 6, "#3a7d56");
        }
        if (hash2(x, 27) > 0.78) {
            pRect(ctx, x + 8, topY + wallH - h2 + 12, 4, 4, hash2(x, 9) > 0.5 ? "#f5d796" : "#f5a9c4");
        }
    }
    for (let x = xStart; x <= xEnd; x += 16) {
        const h3 = 16 + Math.round(Math.sin(x * 0.015) * 4);
        pRect(ctx, x, topY + wallH - h3, 16, h3, "#2a5740");
    }

    for (const bx of [-3600, -1680, -480, 1080, 2680, 3960]) {
        if (bx + 110 < vb.camMinX || bx > vb.camMaxX) continue;
        pRect(ctx, bx, topY + 14, 96, wallH - 22, "#0d0f15");
        for (let gy = topY + 24; gy < topY + wallH - 18; gy += 18) pRect(ctx, bx + 6, gy, 84, 5, "#1f2432");
        pCable(ctx, bx + 18, topY + 16, bx + 34, topY + wallH - 14, 14, 4, "#b83244", "#ff7a8a");
        pCable(ctx, bx + 66, topY + 16, bx + 78, topY + wallH - 14, -12, 4, "#d98f32", "#ffda8e");
        const blink = Math.sin(nowSec * 5 + bx) > 0.3;
        pRect(ctx, bx + 12, topY + 26, 6, 6, blink ? "#ff9b42" : "#3a2216");
    }
}

export function drawFlowerMeadowFloor(ctx, arenaW, topY, arenaH, vb, nowSec) {
    const tileMinY = Math.max(topY, vb.minY);
    const tileMaxY = Math.min(arenaH, vb.maxY);

    pRect(ctx, vb.minX, tileMinY, vb.maxX - vb.minX, tileMaxY - tileMinY, "#2d5d44");

    // 1. Multi-tone dithered grass tiles + selective lush swaying grass effect!
    for (let y = tileMinY; y < tileMaxY; y += PANEL_SZ) {
        for (let x = vb.minX; x < vb.maxX; x += PANEL_SZ) {
            const h = hash2(x, y);
            if (h > 0.62) {
                pRect(ctx, x, y, PANEL_SZ, PANEL_SZ, "#377052");
                pDitherBand(ctx, x, y, PANEL_SZ, 12, "#2d5d44", 12, true);
            } else if (h < 0.25) {
                pRect(ctx, x, y, PANEL_SZ, PANEL_SZ, "#244d38");
                pDitherBand(ctx, x, y + PANEL_SZ - 12, PANEL_SZ, 12, "#2d5d44", 12, false);
            }
            // Skip flora inside lake water ellipse
            const lx = (x + 48 - FLOWER_POND.cx) / (FLOWER_POND.rx + 28);
            const ly = (y + 48 - FLOWER_POND.cy) / (FLOWER_POND.ry + 28);
            if (lx * lx + ly * ly < 1) continue;

            // Swaying pixel grass tufts on ~48% of tiles!
            const gh = hash2(x + 31, y - 13);
            if (gh > 0.52) {
                const sway = Math.sin(nowSec * 2.1 + x * 0.01 + y * 0.008) * 2.8;
                const gx = x + 22 + Math.round(hash2(x + 7, y) * 48);
                const gy = y + 24 + Math.round(hash2(x, y + 11) * 46);
                drawSwayingGrassPatch(ctx, gx, gy, sway);
                if (gh > 0.80) drawSwayingGrassPatch(ctx, gx - 22, gy + 18, sway * 0.85);
            }
        }
    }

    // 2. Winding stone-edged dirt paths connecting Spawn -> Pillars -> Lake Bridge -> Exit!
    const drawPixelPath = (x0, y0, x1, y1, cx, cy, halfW = 62) => {
        const steps = 62;
        for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const u = 1 - t;
            const px = u * u * x0 + 2 * u * t * cx + t * t * x1;
            const py = u * u * y0 + 2 * u * t * cy + t * t * y1;
            if (px + halfW + 24 < vb.camMinX || px - halfW - 24 > vb.camMaxX || py + halfW + 24 < vb.camMinY || py - halfW - 24 > vb.camMaxY) continue;
            pRect(ctx, px - halfW - 8, py - halfW - 8, (halfW + 8) * 2, (halfW + 8) * 2, "#466e4c");
            pRect(ctx, px - halfW, py - halfW, halfW * 2, halfW * 2, "#8a704f");
            pRect(ctx, px - halfW + 8, py - halfW + 8, (halfW - 8) * 2, (halfW - 8) * 2, "#a38761");
            if (i % 3 === 0) {
                const jx = (hash2(i, x0) - 0.5) * (halfW * 0.9);
                const jy = (hash2(i, y1) - 0.5) * (halfW * 0.8);
                pRect(ctx, px + jx - 10, py + jy - 6, 20, 12, "#8f8c82");
                pRect(ctx, px + jx - 8, py + jy - 4, 16, 4, "#b2aea2");
            }
        }
    };
    drawPixelPath(0, 2900, -2880, 760, -1720, 2080, 62);
    drawPixelPath(0, 2900, 2880, 520, 1780, 1960, 62);
    drawPixelPath(-2880, 760, -120, -1180, -1960, -820, 58);
    drawPixelPath(2880, 520, -120, -1180, 1920, -760, 58);
    drawPixelPath(0, 2900, 0, -2560, 0, 320, 56);

    // 3. Spawn & Exit Stone Courtyard Plazas
    for (const [px, py, rad, accent] of [[0, 2900, 184, "#98dbab"], [0, -2560, 212, "#9ce6f2"]]) {
        if (px + rad < vb.camMinX || px - rad > vb.camMaxX || py + rad < vb.camMinY || py - rad > vb.camMaxY) continue;
        pEllipse(ctx, px, py, rad + 16, rad * 0.72 + 12, "#354a3f", 8);
        pEllipse(ctx, px, py, rad, rad * 0.72, "#7c847e", 8);
        pEllipse(ctx, px, py, rad - 24, rad * 0.72 - 18, "#98a09a", 8);
        pEllipse(ctx, px, py, rad - 68, rad * 0.72 - 48, accent, 8);
        pEllipse(ctx, px, py, rad - 80, rad * 0.72 - 58, "#88928c", 8);
    }

    // 4. Grand Central Lake (impassable water!) + Wooden Footbridge using shared FLOWER_POND bounds
    const { cx: pcx, cy: pcy, rx: prx, ry: pry, bridgeHalfW } = FLOWER_POND;
    if (pcx + prx + 40 > vb.camMinX && pcx - prx - 40 < vb.camMaxX && pcy + pry + 40 > vb.camMinY && pcy - pry - 40 < vb.camMaxY) {
        pEllipse(ctx, pcx, pcy, prx + 26, pry + 22, "#6c6452", 8);
        pEllipse(ctx, pcx, pcy, prx, pry, "#204c70", 8);
        pEllipse(ctx, pcx - 22, pcy - 10, prx * 0.86, pry * 0.82, "#3174a0", 8);
        pEllipse(ctx, pcx - 48, pcy - 24, prx * 0.62, pry * 0.56, "#56a4c6", 8);
        // Subtle foam shoreline glint indicating water depth edge
        for (let wy = pcy - pry + 64; wy <= pcy + pry - 64; wy += 44) {
            const wx = Math.round(Math.sin(nowSec * 1.4 + wy * 0.1) * 28);
            pRect(ctx, pcx - 210 + wx, wy, 48, 4, "#a8e6f8");
            pRect(ctx, pcx + 110 - wx, wy + 14, 36, 4, "#7ccce8");
        }
        // Lily pads + pink lotus blossoms
        for (const [lx, ly] of [[pcx - 270, pcy - 60], [pcx - 210, pcy + 95], [pcx + 250, pcy - 45], [pcx + 195, pcy + 115], [pcx - 310, pcy + 30]]) {
            pEllipse(ctx, lx, ly, 22, 13, "#2c7c48", 4);
            pRect(ctx, lx, ly - 4, 8, 8, "#3174a0");
            pRect(ctx, lx - 8, ly - 8, 8, 6, "#f5a9c4");
            pRect(ctx, lx - 6, ly - 10, 4, 4, "#ffe2ec");
        }
        // Walkable Wooden Pixel Footbridge running straight across the water!
        const bSpan = pry + 24;
        const bw = bridgeHalfW * 2;
        pRect(ctx, pcx - bridgeHalfW - 8, pcy - bSpan, bw + 16, bSpan * 2, "#241914");
        for (let by = pcy - bSpan + 6; by < pcy + bSpan - 6; by += 20) {
            pRect(ctx, pcx - bridgeHalfW, by, bw, 15, (Math.floor(by / 20) % 2) ? "#7d5434" : "#6e482c");
            pRect(ctx, pcx - bridgeHalfW, by, bw, 3, "#a0724c");
            pRect(ctx, pcx - bridgeHalfW + 8, by + 4, 4, 4, "#3b2416");
            pRect(ctx, pcx + bridgeHalfW - 12, by + 4, 4, 4, "#3b2416");
        }
        pRect(ctx, pcx - bridgeHalfW - 6, pcy - bSpan, 10, bSpan * 2, "#543620");
        pRect(ctx, pcx + bridgeHalfW - 4, pcy - bSpan, 10, bSpan * 2, "#543620");
        for (let py = pcy - bSpan; py <= pcy + bSpan - 12; py += 116) {
            pRect(ctx, pcx - bridgeHalfW - 10, py, 16, 16, "#8c623d");
            pRect(ctx, pcx + bridgeHalfW - 6, py, 16, 16, "#8c623d");
            pRect(ctx, pcx - bridgeHalfW - 8, py + 2, 12, 4, "#b88c5e");
            pRect(ctx, pcx + bridgeHalfW - 4, py + 2, 12, 4, "#b88c5e");
        }
    }

    // 5. Cozy Picnic Blanket Clearing at (-1340, 1780)
    if (-1200 > vb.camMinX && -1480 < vb.camMaxX && 1900 > vb.camMinY && 1660 < vb.camMaxY) {
        pRect(ctx, -1416, 1736, 148, 104, "rgba(18, 42, 30, 0.35)");
        for (let r = 0; r < 6; r++) {
            for (let c = 0; c < 9; c++) {
                pRect(ctx, -1412 + c * 16, 1732 + r * 16, 16, 16, (r + c) % 2 ? "#c84f5c" : "#f4e6d2");
            }
        }
        pRect(ctx, -1328, 1764, 24, 18, "#8c5c34");
        pRect(ctx, -1324, 1760, 16, 6, "#b88652");
        pRect(ctx, -1372, 1778, 10, 10, "#eaf2f5");
        pRect(ctx, -1352, 1784, 10, 10, "#eaf2f5");
    }

    // 6. Sunlit stone patio pads around the 3 Pillars
    for (const [gx, gy] of [[-2880, 760], [2880, 520], [-120, -1180]]) {
        if (gx + 220 < vb.camMinX || gx - 220 > vb.camMaxX || gy + 180 < vb.camMinY || gy - 180 > vb.camMaxY) continue;
        pEllipse(ctx, gx, gy, 188, 144, "#4e6d56", 8);
        pEllipse(ctx, gx, gy, 164, 124, "#6f7f72", 8);
        pEllipse(ctx, gx, gy, 120, 88, "#87998b", 8);
    }

    // 7. REDUCED, delicate wildflower sprites (~34% of tiles, 1 flower per tile for serene visual clarity!)
    for (let y = tileMinY; y < tileMaxY; y += PANEL_SZ) {
        for (let x = vb.minX; x < vb.maxX; x += PANEL_SZ) {
            const lx = (x + 48 - FLOWER_POND.cx) / (FLOWER_POND.rx + 36);
            const ly = (y + 48 - FLOWER_POND.cy) / (FLOWER_POND.ry + 36);
            if (lx * lx + ly * ly < 1) continue;
            if (hash2(x + 19, y - 5) < 0.66) continue;
            const fx = x + 18 + hash2(x + 17, y + 3) * (PANEL_SZ - 36);
            const fy = y + 18 + hash2(x + 5, y + 23) * (PANEL_SZ - 36);
            const sway = Math.sin(nowSec * 1.9 + fx * 0.015) * 2.2;
            const kind = Math.floor(hash2(fx, fy) * 5);
            drawPixelWildflower(ctx, fx, fy, kind, sway);
        }
    }

    // 8. Soft diagonal simulated sunlight beams drifting lazily across the meadow
    ctx.save();
    ctx.fillStyle = "rgba(255, 248, 210, 0.05)";
    for (let sx = -4400; sx <= 4400; sx += 1280) {
        if (sx + 380 < vb.camMinX || sx - 380 > vb.camMaxX) continue;
        pRect(ctx, sx, topY, 240, arenaH - topY);
        pRect(ctx, sx + 280, topY, 72, arenaH - topY);
    }
    ctx.restore();
}
