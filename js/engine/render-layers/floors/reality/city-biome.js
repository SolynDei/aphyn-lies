// Zona 3 Parte III — «Ciudad Silenciosa (04:17)» High-Craft Pixel-Art Urban Streets, Blocks & Neon Pools

import { PANEL_SZ, hash2, pRect, pEllipse, pDitherBand, pCable } from "./helpers.js";

export function drawCityPanoramicWall(ctx, arenaW, topY, wallH, vb, nowSec) {
    const bands = [
        [0, 38, "#0f1324"],
        [38, 38, "#171c32"],
        [76, 40, "#232642"],
        [116, 42, "#322e4a"],
        [158, 30, "#46364c"]
    ];
    for (const [oy, h, col] of bands) {
        pRect(ctx, vb.camMinX, topY + oy, vb.camMaxX - vb.camMinX, h, col);
        if (oy > 0) pDitherBand(ctx, vb.camMinX, topY + oy - 8, vb.camMaxX - vb.camMinX, 8, col, 8, true);
    }

    const xStart = Math.max(-arenaW, Math.floor(vb.camMinX / 96) * 96 - 96);
    const xEnd = Math.min(arenaW, Math.ceil(vb.camMaxX / 96) * 96 + 96);
    for (let bx = xStart; bx <= xEnd; bx += 96) {
        const bh1 = 96 + Math.round(hash2(bx, 2) * 76);
        pRect(ctx, bx - 12, topY + wallH - bh1, 72, bh1, "#181d2e");
        const bh = 58 + Math.round(hash2(bx, 7) * 96);
        const bw = 64 + Math.round(hash2(bx, 11) * 26);
        pRect(ctx, bx + 4, topY + wallH - bh, bw, bh, hash2(bx, 3) > 0.5 ? "#141826" : "#1c2134");
        pRect(ctx, bx + 4, topY + wallH - bh, bw, 4, "#38415e");
        if (hash2(bx, 21) > 0.64) {
            pRect(ctx, bx + 26, topY + wallH - bh - 24, 4, 24, "#2d354c");
            if (Math.sin(nowSec * 3.2 + bx) > 0.1) pRect(ctx, bx + 25, topY + wallH - bh - 26, 6, 6, "#ff4c60");
        }
        for (let wy = topY + wallH - bh + 12; wy < topY + wallH - 14; wy += 14) {
            for (let wx = bx + 12; wx < bx + bw - 8; wx += 12) {
                const h = hash2(wx, wy);
                if (h > 0.56) {
                    pRect(ctx, wx, wy, 7, 8, h > 0.84 ? "#f5d080" : (h > 0.70 ? "#7ab8d8" : "#2c3852"));
                }
            }
        }
        if (hash2(bx, 33) > 0.64) {
            pRect(ctx, bx + 10, topY + wallH - 22, 36, 6, hash2(bx, 41) > 0.5 ? "#f596b8" : "#6ee7ff");
        }
    }

    if (120 > vb.camMinX && -120 < vb.camMaxX) {
        pRect(ctx, -64, topY + 14, 128, wallH - 14, "#181d2c");
        pRect(ctx, -70, topY + 14, 140, 8, "#3c435a");
        pRect(ctx, -56, topY + 42, 112, 44, "#0d111a");
        pRect(ctx, -56, topY + 42, 112, 3, "#e5c158");
        pRect(ctx, -56, topY + 83, 112, 3, "#e5c158");
        pRect(ctx, -56, topY + 42, 3, 44, "#e5c158");
        pRect(ctx, 53, topY + 42, 3, 44, "#e5c158");
        ctx.fillStyle = Math.sin(nowSec * 12) > 0.96 ? "#ffffff" : "#f5d796";
        ctx.font = "bold 26px monospace";
        ctx.textAlign = "center";
        ctx.fillText("04:17", 0, topY + 73);
    }

    for (const bx of [-3840, -1820, -640, 740, 2120, 3920]) {
        if (bx + 110 < vb.camMinX || bx > vb.camMaxX) continue;
        pRect(ctx, bx, topY + 14, 96, wallH - 22, "#0d0f15");
        for (let gy = topY + 24; gy < topY + wallH - 18; gy += 18) pRect(ctx, bx + 6, gy, 84, 5, "#1f2432");
        pCable(ctx, bx + 18, topY + 16, bx + 38, topY + wallH - 14, 14, 4, "#d98f32", "#ffda8e");
        pCable(ctx, bx + 68, topY + 16, bx + 80, topY + wallH - 14, -10, 4, "#b83244", "#ff7a8a");
        pRect(ctx, bx + 12, topY + 26, 6, 6, Math.sin(nowSec * 6 + bx) > 0 ? "#ff9b42" : "#3a2216");
    }
}

export function drawCityStreetsFloor(ctx, arenaW, topY, arenaH, vb, nowSec) {
    const tileMinY = Math.max(topY, vb.minY);
    const tileMaxY = Math.min(arenaH, vb.maxY);

    // 1. Rich textured sidewalk plazas with decorative stone banding, drains & street litter
    pRect(ctx, vb.minX, tileMinY, vb.maxX - vb.minX, tileMaxY - tileMinY, "#3c414e");
    for (let y = tileMinY; y < tileMaxY; y += PANEL_SZ) {
        for (let x = vb.minX; x < vb.maxX; x += PANEL_SZ) {
            const tx = Math.floor(x / PANEL_SZ);
            const ty = Math.floor(y / PANEL_SZ);
            const alt = ((tx + ty) & 1) === 0;
            pRect(ctx, x + 2, y + 2, PANEL_SZ - 4, PANEL_SZ - 4, alt ? "#444a5a" : "#3a404e");
            // Sub-grid concrete expansion joints
            pRect(ctx, x + 48, y + 2, 2, PANEL_SZ - 4, "#2f3440");
            pRect(ctx, x + 2, y + 48, PANEL_SZ - 4, 2, "#2f3440");
            const h = hash2(x + 9, y + 3);
            // Brick inlay patches & warm/cyan distant window reflections
            if (h > 0.84) {
                pRect(ctx, x + 10, y + 10, 28, 12, "#4f464e");
                pRect(ctx, x + 12, y + 12, 24, 2, "#6a5c64");
            } else if (h < 0.14) {
                pRect(ctx, x + 56, y + 58, 14, 10, "#cbd2dc"); // fallen newspaper page
                pRect(ctx, x + 58, y + 60, 8, 2, "#545d72");
                pRect(ctx, x + 58, y + 64, 10, 2, "#545d72");
            } else if (h > 0.62 && h < 0.68) {
                pRect(ctx, x + 16, y + 56, 22, 8, "#262b36"); // sidewalk vent grate
                pRect(ctx, x + 18, y + 58, 4, 4, "#141820");
                pRect(ctx, x + 24, y + 58, 4, 4, "#141820");
                pRect(ctx, x + 30, y + 58, 4, 4, "#141820");
            }
        }
    }

    // 2. Urban Courtyard & Parking Apron Bays inside major blocks (gives districts identity!)
    const parkingZones = [
        [-2200, 1060, 420, 220], [1780, 1060, 420, 220],
        [-2200, -1580, 420, 220], [1780, -1580, 420, 220]
    ];
    for (const [px, py, pw, ph] of parkingZones) {
        if (px + pw < vb.camMinX || px > vb.camMaxX || py + ph < vb.camMinY || py > vb.camMaxY) continue;
        pRect(ctx, px, py, pw, ph, "#252934");
        pRect(ctx, px + 6, py + 6, pw - 12, ph - 12, "#2c313e");
        for (let sx = px + 64; sx < px + pw - 20; sx += 76) {
            pRect(ctx, sx, py + 12, 4, ph - 24, "rgba(229, 193, 88, 0.45)");
        }
    }

    // 3. Multi-block Asphalt Road Grid with Green Bike Lanes, Double-Yellow Dividers & STOP Bars!
    const roadsV = [
        { x: -3240, w: 340 },
        { x: -280, w: 560 },
        { x: 2880, w: 340 }
    ];
    const roadsH = [
        { y: -1920, h: 320 },
        { y: -260, h: 420 },
        { y: 1440, h: 320 }
    ];

    for (const rv of roadsV) {
        if (rv.x + rv.w + 20 < vb.camMinX || rv.x - 20 > vb.camMaxX) continue;
        pRect(ctx, rv.x - 16, topY, rv.w + 32, arenaH - topY, "#6c7282");
        pRect(ctx, rv.x - 16, topY, 6, arenaH - topY, "#c2a54c");
        pRect(ctx, rv.x + rv.w + 10, topY, 6, arenaH - topY, "#c2a54c");
        pRect(ctx, rv.x, topY, rv.w, arenaH - topY, "#1d212a");
        // Subtle green bike lane strips hugging both curbs on the main avenue
        if (rv.w >= 480) {
            pRect(ctx, rv.x + 8, topY, 34, arenaH - topY, "#26443d");
            pRect(ctx, rv.x + rv.w - 42, topY, 34, arenaH - topY, "#26443d");
            pRect(ctx, rv.x + 42, topY, 3, arenaH - topY, "rgba(232,228,214,0.45)");
            pRect(ctx, rv.x + rv.w - 45, topY, 3, arenaH - topY, "rgba(232,228,214,0.45)");
        }
    }
    for (const rh of roadsH) {
        if (rh.y + rh.h + 20 < vb.camMinY || rh.y - 20 > vb.camMaxY) continue;
        pRect(ctx, -arenaW, rh.y - 16, arenaW * 2, rh.h + 32, "#6c7282");
        pRect(ctx, -arenaW, rh.y - 16, arenaW * 2, 6, "#c2a54c");
        pRect(ctx, -arenaW, rh.y + rh.h + 10, arenaW * 2, 6, "#c2a54c");
        pRect(ctx, -arenaW, rh.y, arenaW * 2, rh.h, "#1d212a");
    }
    for (const rv of roadsV) {
        for (const rh of roadsH) {
            if (rv.x + rv.w < vb.camMinX || rv.x > vb.camMaxX || rh.y + rh.h < vb.camMinY || rh.y > vb.camMaxY) continue;
            pRect(ctx, rv.x, rh.y, rv.w, rh.h, "#222630");
            // Corner storm drain grates
            pRect(ctx, rv.x + 12, rh.y + 12, 22, 10, "#12151c");
            pRect(ctx, rv.x + rv.w - 34, rh.y + rh.h - 22, 22, 10, "#12151c");
        }
    }

    // Center lines, directional lane arrows, STOP bars & crosswalk zebra stripes
    for (const rv of roadsV) {
        if (rv.x + rv.w < vb.camMinX || rv.x > vb.camMaxX) continue;
        const cx = rv.x + rv.w / 2;
        for (let y = Math.max(topY + 32, Math.floor(vb.camMinY / 72) * 72); y < Math.min(arenaH - 32, vb.camMaxY); y += 72) {
            if (roadsH.some((rh) => y > rh.y - 68 && y < rh.y + rh.h + 68)) continue;
            pRect(ctx, cx - 7, y, 4, 42, "#c8a84a");
            pRect(ctx, cx + 3, y, 4, 42, "#c8a84a");
            if (Math.abs(y) % 288 < 72) {
                pRect(ctx, cx + 76, y + 6, 8, 28, "rgba(232,228,214,0.34)");
                pRect(ctx, cx + 68, y + 10, 24, 6, "rgba(232,228,214,0.34)");
                pRect(ctx, cx - 84, y + 6, 8, 28, "rgba(232,228,214,0.34)");
                pRect(ctx, cx - 92, y + 24, 24, 6, "rgba(232,228,214,0.34)");
            }
        }
        for (const rh of roadsH) {
            if (rh.y + rh.h + 90 < vb.camMinY || rh.y - 90 > vb.camMaxY) continue;
            pRect(ctx, rv.x + 12, rh.y - 68, rv.w / 2 - 20, 8, "rgba(232,228,214,0.52)");
            pRect(ctx, rv.x + rv.w / 2 + 8, rh.y + rh.h + 60, rv.w / 2 - 20, 8, "rgba(232,228,214,0.52)");
            for (let x = rv.x + 24; x < rv.x + rv.w - 24; x += 34) {
                pRect(ctx, x, rh.y - 52, 18, 42, "rgba(232, 228, 214, 0.62)");
                pRect(ctx, x, rh.y + rh.h + 10, 18, 42, "rgba(232, 228, 214, 0.62)");
            }
        }
    }
    for (const rh of roadsH) {
        if (rh.y + rh.h < vb.camMinY || rh.y > vb.camMaxY) continue;
        const cy = rh.y + rh.h / 2;
        for (let x = Math.max(-arenaW + 32, Math.floor(vb.camMinX / 72) * 72); x < Math.min(arenaW - 32, vb.camMaxX); x += 72) {
            if (roadsV.some((rv) => x > rv.x - 68 && x < rv.x + rv.w + 68)) continue;
            pRect(ctx, x, cy - 7, 42, 4, "#c8a84a");
            pRect(ctx, x, cy + 3, 42, 4, "#c8a84a");
        }
        for (const rv of roadsV) {
            if (rv.x + rv.w + 90 < vb.camMinX || rv.x - 90 > vb.camMaxX) continue;
            for (let y = rh.y + 24; y < rh.y + rh.h - 24; y += 34) {
                pRect(ctx, rv.x - 52, y, 42, 18, "rgba(232, 228, 214, 0.62)");
                pRect(ctx, rv.x + rv.w + 10, y, 42, 18, "rgba(232, 228, 214, 0.62)");
            }
        }
    }

    // 4. Grand Granite Central Clock Plaza + Fountain Basin at (0, -50)
    if (340 > vb.camMinX && -340 < vb.camMaxX && 240 > vb.camMinY && -340 < vb.camMaxY) {
        pEllipse(ctx, 0, -50, 312, 218, "#586070", 8);
        pEllipse(ctx, 0, -50, 276, 192, "#787e8e", 8);
        pEllipse(ctx, 0, -50, 218, 152, "#626a7a", 8);
        pEllipse(ctx, 0, -50, 152, 106, "#323846", 8);
        pEllipse(ctx, 0, -50, 126, 86, "#1e2e42", 8);
        pEllipse(ctx, -18, -56, 72, 44, "#2c4c6a", 8);
        // Reflecting 04:17 gold glow shimmer in the water basin
        pRect(ctx, -46, -56, 92, 6, `rgba(245, 215, 150, ${(0.28 + Math.sin(nowSec * 2) * 0.1).toFixed(2)})`);
        pRect(ctx, -22, -74, 44, 4, "rgba(156, 230, 242, 0.32)");
    }

    // 5. Spawn & Exit Urban Transit Squares
    for (const [px, py, col] of [[0, 2900, "#e5c158"], [0, -2560, "#9ce6f2"]]) {
        if (px + 220 < vb.camMinX || px - 220 > vb.camMaxX || py + 160 < vb.camMinY || py - 160 > vb.camMaxY) continue;
        pRect(ctx, px - 196, py - 116, 392, 232, "#586070");
        pRect(ctx, px - 178, py - 98, 356, 196, "#363c48");
        pRect(ctx, px - 170, py - 90, 340, 8, col);
        pRect(ctx, px - 170, py + 82, 340, 8, col);
        pDitherBand(ctx, px - 140, py - 60, 280, 120, "rgba(255,255,255,0.03)", 16, true);
    }

    // 6. Rain Puddles reflecting neon magenta/cyan/amber streetlights + Sewer Manholes
    const puddles = [
        [-1520, -120, 108, 48, "#5cb8e8"], [1580, 90, 126, 54, "#e8be6c"],
        [-1620, 1580, 96, 44, "#f296b8"], [1620, 1540, 112, 48, "#6ee7ff"],
        [-1540, -1720, 100, 44, "#6ee7ff"], [1560, -1680, 118, 52, "#e8be6c"],
        [160, 820, 88, 38, "#6ee7ff"], [-180, -1080, 100, 42, "#f296b8"],
        [-3860, 620, 110, 48, "#6ee7ff"], [3880, 560, 116, 50, "#f296b8"],
        [-640, 2120, 92, 40, "#6ee7ff"], [640, -2140, 96, 42, "#e8be6c"]
    ];
    for (const [px, py, rx, ry, col] of puddles) {
        if (px + rx < vb.camMinX || px - rx > vb.camMaxX || py + ry < vb.camMinY || py - ry > vb.camMaxY) continue;
        pEllipse(ctx, px, py, rx, ry, "#16202e", 4);
        ctx.globalAlpha = 0.25 + Math.sin(nowSec * 2 + px) * 0.08;
        pEllipse(ctx, px - 8, py - 4, rx * 0.65, ry * 0.45, col, 4);
        ctx.globalAlpha = 1;
    }
    for (const [mx, my] of [[-180, 680], [220, -920], [-3060, 420], [3060, 480], [920, 1600], [-920, -1760], [-140, 2180], [160, -2180]]) {
        if (mx + 30 < vb.camMinX || mx - 30 > vb.camMaxX || my + 30 < vb.camMinY || my - 30 > vb.camMaxY) continue;
        pEllipse(ctx, mx, my, 22, 16, "#181c24", 4);
        pEllipse(ctx, mx, my, 18, 12, "#464c5a", 4);
        pRect(ctx, mx - 8, my - 2, 16, 4, "#242934");
    }
}
