// High-Craft Pixel-Art Lunar Greenhouse Renderer (Dome, Irrigation Canals, Planters, Tree & Watering FX)
// Uses offscreen-cached indexed pixel matrices with crisp nearest-neighbor scaling.

import {
    GH_PALETTE, PLANTER_SPRITES, CROP_SPRITES, WATERING_CAN_SPRITE, TREE_STAGE_SPRITES,
    GREENHOUSE_PLANTER_COORDS, GREENHOUSE_TREE_POS
} from "../../data/greenhouse-sprites.js";

export { GREENHOUSE_PLANTER_COORDS, GREENHOUSE_TREE_POS };

const spriteCache = new Map();

function getCachedCanvas(key, matrix) {
    if (spriteCache.has(key)) return spriteCache.get(key);
    if (typeof document === "undefined") return null;
    const h = matrix.length;
    const w = matrix[0]?.length || 1;
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d");
    for (let y = 0; y < h; y++) {
        const row = matrix[y];
        for (let x = 0; x < w; x++) {
            const hex = GH_PALETTE[row[x]];
            if (!hex) continue;
            g.fillStyle = hex;
            g.fillRect(x, y, 1, 1);
        }
    }
    spriteCache.set(key, c);
    return c;
}

function drawBevel(ctx, x, y, w, h, b, fillCol, strokeCol = null, lw = 1.6) {
    ctx.beginPath();
    ctx.moveTo(x + b, y); ctx.lineTo(x + w - b, y);
    ctx.lineTo(x + w, y + b); ctx.lineTo(x + w, y + h - b);
    ctx.lineTo(x + w - b, y + h); ctx.lineTo(x + b, y + h);
    ctx.lineTo(x, y + h - b); ctx.lineTo(x, y + b);
    ctx.closePath();
    if (fillCol) { ctx.fillStyle = fillCol; ctx.fill(); }
    if (strokeCol) { ctx.strokeStyle = strokeCol; ctx.lineWidth = lw; ctx.stroke(); }
}

function drawMossFlagstones(ctx, x0, y0, x1, y1, count) {
    for (let i = 0; i <= count; i++) {
        const t = count === 0 ? 0 : i / count;
        const sx = x0 + (x1 - x0) * t;
        const sy = y0 + (y1 - y0) * t;
        const w = 22 + (i % 2) * 4;
        const h = 15 + ((i + 1) % 2) * 3;
        ctx.fillStyle = "rgba(0, 0, 0, 0.36)";
        drawBevel(ctx, sx - w / 2 + 2, sy - h / 2 + 2, w, h, 4, "rgba(0,0,0,0.36)");
        drawBevel(ctx, sx - w / 2, sy - h / 2, w, h, 4, (i % 2 === 0) ? "#3b424d" : "#333944", "#171c22", 1.4);
        ctx.fillStyle = "rgba(218, 232, 238, 0.14)";
        ctx.fillRect(sx - w / 2 + 4, sy - h / 2 + 3, w - 10, 3);
        // Tiny pixel moss tufts hugging stone joints
        if (i % 2 === 0) {
            ctx.fillStyle = "#315b43";
            ctx.fillRect(sx - w / 2 - 1, sy + h / 2 - 3, 4, 3);
        } else {
            ctx.fillStyle = "#3b6e50";
            ctx.fillRect(sx + w / 2 - 3, sy - h / 2, 4, 3);
        }
    }
}

function drawTinyDecorFern(ctx, x, y, scale = 1, tint = "#3c7554") {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = "#162d22";
    ctx.fillRect(-7, -2, 14, 4);
    ctx.fillStyle = tint;
    ctx.fillRect(-6, -3, 5, 2);
    ctx.fillRect(1, -3, 5, 2);
    ctx.fillRect(-2, -6, 4, 4);
    ctx.fillStyle = "#76c893";
    ctx.fillRect(-4, -4, 2, 1.5);
    ctx.fillRect(2, -4, 2, 1.5);
    ctx.fillRect(-1, -7, 2, 2);
    ctx.restore();
}

export function drawRefugioGreenhouseFloor(ctx, state, nowSec) {
    const powered = (typeof state?.refugioPower === "number" ? state.refugioPower : 2) > 0;
    const pulseActive = (state?.irrigationPulse || 0) > 0;
    const pulseU = pulseActive ? Math.max(0, Math.min(1, 1 - state.irrigationPulse / 0.85)) : 0;

    // 1. Deep conservatory botanical floor base (lush dark moss tile mosaic)
    ctx.fillStyle = "#121c17";
    ctx.fillRect(430, -560, 592, 522);

    // Subtle botanical stone-and-moss tile grid
    for (let ty = -468; ty < -46; ty += 32) {
        for (let tx = 438; tx < 1012; tx += 32) {
            const alt = ((tx + ty) / 32) & 1;
            ctx.fillStyle = alt ? "#16231c" : "#131e18";
            ctx.fillRect(tx, ty, 32, 32);
            ctx.fillStyle = "rgba(116, 178, 142, 0.05)";
            ctx.fillRect(tx, ty, 32, 1);
            ctx.fillRect(tx, ty, 1, 32);
        }
    }

    // Scattered grass blades, moss cushions & tiny wild lunar blossoms
    for (let i = 0; i < 84; i++) {
        const gx = 446 + ((i * 97 + 31) % 556);
        const gy = -454 + ((i * 61 + 19) % 400);
        if (Math.abs(gx - 725) < 34 && gy < -105) continue;
        ctx.fillStyle = (i % 4 === 0) ? "#2b4f3b" : ((i % 2 === 0) ? "#1f3a2b" : "#193024");
        ctx.fillRect(gx, gy, 6, 3);
        ctx.fillRect(gx + 2, gy - 2, 2, 4);
        if (i % 10 === 0) {
            ctx.fillStyle = i % 20 === 0 ? "#9ce6f2" : (i % 30 === 0 ? "#e5c158" : "#dce6ea");
            ctx.fillRect(gx + 2, gy - 2, 2.5, 2.5);
        }
    }

    // Framing perimeter border ferns hugging corners (never blocking walkways!)
    const cornerFerns = [
        [456, -424, 1.4], [462, -372, 1.2], [456, -68, 1.3], [492, -62, 1.1],
        [990, -424, 1.4], [986, -365, 1.2], [992, -245, 1.3], [988, -195, 1.15],
        [638, -462, 1.25], [812, -462, 1.25], [642, -66, 1.1], [808, -66, 1.1]
    ];
    for (const [fx, fy, sc] of cornerFerns) {
        drawTinyDecorFern(ctx, fx, fy, sc, (fx + fy) % 2 === 0 ? "#3f7a58" : "#2f5f45");
    }

    // 2. Brass-trimmed irrigation canals linking the Tree basin to ALL 6 planters!
    const drawCanal = (x, y, w, h, horizontal = true) => {
        ctx.fillStyle = "#191c22";
        ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
        drawBevel(ctx, x, y, w, h, 3, powered ? "#112b38" : "#161d24", "#7a6a47", 1.3);
        if (!powered) return;
        const step = 36;
        if (horizontal) {
            const shift = (nowSec * 36) % step;
            ctx.fillStyle = "rgba(110, 224, 246, 0.42)";
            for (let sx = x + 6 + shift; sx < x + w - 18; sx += step) {
                ctx.fillRect(sx, y + Math.floor(h / 2) - 1, 14, 2);
            }
            if (pulseActive) {
                const px = x + w * pulseU;
                const grad = ctx.createLinearGradient(px - 42, 0, px + 42, 0);
                grad.addColorStop(0, "rgba(156, 230, 242, 0)");
                grad.addColorStop(0.5, "rgba(220, 250, 255, 0.88)");
                grad.addColorStop(1, "rgba(156, 230, 242, 0)");
                ctx.fillStyle = grad;
                ctx.fillRect(x, y + 1, w, h - 2);
            }
        } else {
            const shift = (nowSec * 34) % step;
            ctx.fillStyle = "rgba(110, 224, 246, 0.42)";
            for (let sy = y + 6 + shift; sy < y + h - 18; sy += step) {
                ctx.fillRect(x + Math.floor(w / 2) - 1, sy, 2, 14);
            }
            if (pulseActive) {
                const py = y + h * pulseU;
                const grad = ctx.createLinearGradient(0, py - 42, 0, py + 42);
                grad.addColorStop(0, "rgba(156, 230, 242, 0)");
                grad.addColorStop(0.5, "rgba(220, 250, 255, 0.88)");
                grad.addColorStop(1, "rgba(156, 230, 242, 0)");
                ctx.fillStyle = grad;
                ctx.fillRect(x + 1, y, w - 2, h);
            }
        }
    };
    // Main north-south spine + feeder branches to both planter rows
    drawCanal(720, -448, 10, 336, false);
    drawCanal(558, -321, 334, 10, true);
    drawCanal(558, -123, 334, 10, true);
    // Brass corner aqueduct valves
    ctx.fillStyle = "#c9a458";
    for (const [vx, vy] of [[725, -316], [725, -118], [558, -316], [892, -316], [558, -118], [892, -118]]) {
        ctx.fillRect(vx - 6, vy - 6, 12, 12);
    }

    // 3. Flagstone walkways (entry path, central spine to Tree, planter promenade)
    drawMossFlagstones(ctx, 444, -172, 514, -220, 3);
    drawMossFlagstones(ctx, 514, -220, 938, -220, 12);
    drawMossFlagstones(ctx, 725, -402, 725, -72, 9);

    // 4. Elevated Stone Sanctuary Apse around the Árbol de Flores
    ctx.fillStyle = "rgba(0, 0, 0, 0.44)";
    ctx.beginPath(); ctx.ellipse(725, -440, 124, 42, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#2b323d";
    ctx.strokeStyle = "#8abbc6";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(725, -444, 118, 38, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "rgba(229, 193, 88, 0.45)";
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(725, -444, 96, 29, 0, 0, Math.PI * 2); ctx.stroke();

    // Soft carved stone curb under all 6 planters (anchors boxes cleanly into the lawn!)
    for (const [px, py] of GREENHOUSE_PLANTER_COORDS) {
        drawBevel(ctx, px - 40, py - 30, 80, 62, 8, "rgba(18, 28, 24, 0.72)", "rgba(130, 174, 152, 0.25)", 1.3);
        ctx.fillStyle = "rgba(156, 230, 242, 0.14)";
        ctx.fillRect(px - 36, py - 26, 4, 4);
        ctx.fillRect(px + 32, py - 26, 4, 4);
    }

    // 5. Vaulted Panoramic Glass Dome Arch with Earth, Stars & Moving Condensation
    {
        const wx = 492, wy = -555, ww = 466, wh = 82;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(wx, wy + wh);
        ctx.lineTo(wx, wy + 24);
        ctx.quadraticCurveTo(wx + ww * 0.5, wy - 18, wx + ww, wy + 24);
        ctx.lineTo(wx + ww, wy + wh);
        ctx.closePath();
        ctx.clip();

        const sky = ctx.createLinearGradient(wx, wy - 14, wx, wy + wh);
        sky.addColorStop(0, "#02040a");
        sky.addColorStop(0.62, "#081224");
        sky.addColorStop(1, "#1e2736");
        ctx.fillStyle = sky;
        ctx.fillRect(wx, wy - 18, ww, wh + 24);

        // Twinkling lunar sky starfield
        for (let i = 0; i < 48; i++) {
            const sx = wx + 12 + ((i * 89 + 19) % (ww - 24));
            const sy = wy + 4 + ((i * 41 + 9) % Math.floor(wh * 0.7));
            const tw = 0.3 + Math.sin(nowSec * (1.3 + (i % 5) * 0.5) + i * 1.4) * 0.45;
            ctx.fillStyle = i % 7 === 0
                ? `rgba(170, 224, 255, ${Math.max(0.14, tw).toFixed(2)})`
                : `rgba(246, 248, 255, ${Math.max(0.14, tw).toFixed(2)})`;
            const sz = (i % 6 === 0) ? 2.5 : 1.5;
            ctx.fillRect(sx, sy, sz, sz);
        }

        // Pixel-crisp glowing Earth hanging dead-center over the Tree sanctuary
        const ex = wx + ww * 0.5, ey = wy + 29, er = 26;
        const atmo = ctx.createRadialGradient(ex - 4, ey - 4, er * 0.55, ex, ey, er * 1.9);
        atmo.addColorStop(0, "rgba(135, 215, 255, 0.48)");
        atmo.addColorStop(1, "rgba(135, 215, 255, 0)");
        ctx.fillStyle = atmo;
        ctx.beginPath(); ctx.arc(ex, ey, er * 1.9, 0, Math.PI * 2); ctx.fill();

        ctx.save();
        ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.clip();
        ctx.fillStyle = "#194d7c"; ctx.fillRect(ex - er, ey - er, er * 2, er * 2);
        ctx.fillStyle = "#2b78b5"; ctx.beginPath(); ctx.arc(ex - 6, ey - 6, er * 0.85, 0, Math.PI * 2); ctx.fill();
        // Crisp continents
        ctx.fillStyle = "#4d9468";
        ctx.fillRect(ex - 16, ey - 13, 12, 8); ctx.fillRect(ex - 12, ey - 5, 9, 10);
        ctx.fillRect(ex - 7, ey + 6, 8, 11); ctx.fillRect(ex + 5, ey - 10, 12, 12);
        ctx.fillStyle = "#76c893";
        ctx.fillRect(ex - 14, ey - 11, 6, 4); ctx.fillRect(ex + 6, ey - 8, 6, 5);
        // Slowly drifting cloud bands
        const drift = Math.sin(nowSec * 0.22) * 3;
        ctx.fillStyle = "rgba(246, 250, 255, 0.78)";
        ctx.fillRect(ex - 18 + drift, ey - 15, 16, 2.5);
        ctx.fillRect(ex - 5 - drift * 0.7, ey - 2, 18, 2.5);
        ctx.fillRect(ex - 14 + drift * 0.5, ey + 9, 14, 2);
        ctx.fillStyle = "rgba(4, 8, 18, 0.58)";
        ctx.beginPath(); ctx.arc(ex + 13, ey + 4, er * 0.96, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        ctx.strokeStyle = "rgba(182, 236, 255, 0.68)";
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(ex, ey, er, Math.PI * 0.7, Math.PI * 1.82); ctx.stroke();

        // Moonlit mountain horizon & crater silhouettes
        ctx.fillStyle = "#3a404d";
        ctx.beginPath();
        ctx.ellipse(wx + ww * 0.25, wy + wh + 26, ww * 0.44, 43, 0, Math.PI, Math.PI * 2);
        ctx.ellipse(wx + ww * 0.76, wy + wh + 28, ww * 0.48, 45, 0, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#525868";
        ctx.beginPath();
        ctx.ellipse(wx + ww * 0.5, wy + wh + 34, ww * 0.64, 47, 0, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#2b303a";
        for (const [cx, cy, rx, ry] of [[wx + 86, wy + wh - 7, 19, 4.5], [wx + 225, wy + wh - 5, 14, 3.5], [wx + 362, wy + wh - 8, 24, 5]]) {
            ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
        }

        // Gliding glass condensation beads
        ctx.fillStyle = "rgba(210, 244, 255, 0.45)";
        for (let k = 0; k < 6; k++) {
            const dx = wx + 36 + k * 76 + Math.sin(k * 2.1) * 8;
            const dy = wy + 10 + ((nowSec * (6 + (k % 3) * 2) + k * 17) % (wh - 14));
            ctx.fillRect(dx, dy, 2, 5);
        }
        ctx.restore();

        // Steel-brass arched glass frame & ribs
        ctx.strokeStyle = "#8cd3df";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(wx, wy + wh); ctx.lineTo(wx, wy + 24);
        ctx.quadraticCurveTo(wx + ww * 0.5, wy - 18, wx + ww, wy + 24);
        ctx.lineTo(wx + ww, wy + wh); ctx.closePath();
        ctx.stroke();
        ctx.strokeStyle = "rgba(218, 236, 242, 0.36)";
        ctx.lineWidth = 1.6;
        for (let p = 1; p < 6; p++) {
            const px = wx + (ww * p) / 6;
            ctx.beginPath(); ctx.moveTo(px, wy + 2); ctx.lineTo(px, wy + wh); ctx.stroke();
        }
        ctx.fillStyle = "#d8b458";
        for (let p = 1; p < 6; p++) {
            const px = wx + (ww * p) / 6;
            ctx.fillRect(px - 2, wy + wh - 4, 4, 4);
        }
    }

    // 6. Diagonal Volumetric Moonlight Shafts spilling through the dome ceiling
    const shaftShift = Math.sin(nowSec * 0.35) * 14;
    ctx.save();
    for (let s = 0; s < 3; s++) {
        const sx = 545 + s * 155 + shaftShift * (s === 1 ? 0.5 : 1);
        const grad = ctx.createLinearGradient(sx, -510, sx - 65, -72);
        grad.addColorStop(0, "rgba(166, 226, 255, 0.14)");
        grad.addColorStop(0.55, "rgba(148, 214, 248, 0.06)");
        grad.addColorStop(1, "rgba(148, 214, 248, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(sx - 28, -510);
        ctx.lineTo(sx + 58, -510);
        ctx.lineTo(sx - 6, -72);
        ctx.lineTo(sx - 98, -72);
        ctx.closePath();
        ctx.fill();
    }
    ctx.restore();

    // Overhead conservatory glass structural ribs casting delicate lines
    ctx.strokeStyle = "rgba(156, 230, 242, 0.12)";
    ctx.lineWidth = 2.4;
    for (const gx of [515, 655, 795, 935]) {
        ctx.beginPath(); ctx.moveTo(gx, -474); ctx.lineTo(gx, -44); ctx.stroke();
    }

    // 7. Artisanal Potting Bench (Southeast corner — tiny pots, soil bag, copper watering can & hanging lantern)
    ctx.fillStyle = "rgba(0, 0, 0, 0.44)";
    ctx.fillRect(884, -78, 118, 34);
    drawBevel(ctx, 880, -82, 118, 34, 5, "#4e3425", "#16100b", 1.8);
    drawBevel(ctx, 886, -76, 106, 22, 3, "#694732", "rgba(229, 193, 88, 0.25)", 1.2);
    // Tiny terracotta pots & linen soil sack
    ctx.fillStyle = "#a85c3d"; ctx.fillRect(894, -73, 10, 10); ctx.fillStyle = "#261a14"; ctx.fillRect(896, -72, 6, 3);
    ctx.fillStyle = "#8c4a30"; ctx.fillRect(909, -71, 9, 9); ctx.fillStyle = "#76c893"; ctx.fillRect(911, -74, 5, 4);
    ctx.fillStyle = "#9c8a6c"; ctx.fillRect(932, -74, 18, 16); ctx.fillStyle = "#d8b458"; ctx.fillRect(934, -70, 14, 2);
    // Resting miniature copper watering can on bench
    const canCanvas = getCachedCanvas("gh_can", WATERING_CAN_SPRITE);
    if (canCanvas) {
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(canCanvas, 962, -78, 24, 21);
        ctx.restore();
    }

    // Warm entrance conservatory lanterns framing doorway from Central Hall
    const lanternGlow = 0.52 + Math.sin(nowSec * 3.1) * 0.14;
    for (const ly of [-236, -104]) {
        ctx.fillStyle = `rgba(255, 226, 152, ${(lanternGlow * 0.26).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(444, ly, 24, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#2b241c"; ctx.strokeStyle = "#d8b458"; ctx.lineWidth = 1.4;
        ctx.fillRect(438, ly - 6, 12, 12); ctx.strokeRect(438, ly - 6, 12, 12);
        ctx.fillStyle = "#fff1b8"; ctx.fillRect(441, ly - 3, 6, 6);
    }
}

export function drawPlanterProp(ctx, st, nowSec) {
    const stage = st.stage || 0;
    const watered = Boolean(st.watered);
    const seedType = st.seedType || "luna";
    const key = watered ? "planter_wet" : "planter_dry";
    const box = getCachedCanvas(key, PLANTER_SPRITES[watered ? "wet" : "dry"]);

    // Soft ground shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.44)";
    ctx.beginPath(); ctx.ellipse(0, 22, 34, 9, 0, 0, Math.PI * 2); ctx.fill();

    // Ready-to-harvest aura ring matching seed variety!
    if (stage >= 3) {
        const auraRgb = seedType === "eclipse" ? "217, 107, 255" : (seedType === "aurora" ? "126, 232, 250" : "156, 230, 242");
        const pulse = 0.18 + Math.sin(nowSec * 3.8 + (st.plotIdx || 0)) * 0.10;
        const grad = ctx.createRadialGradient(0, -6, 6, 0, -6, 46);
        grad.addColorStop(0, `rgba(${auraRgb}, ${pulse.toFixed(3)})`);
        grad.addColorStop(1, `rgba(${auraRgb}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(0, -6, 46, 0, Math.PI * 2); ctx.fill();
    }

    // Crisp 32x26 pixel-art raised walnut/brass planter (2x -> 64x52)
    if (box) {
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(box, -32, -26, 64, 52);
        ctx.restore();
    }

    // Watered shimmering dew beads on soil
    if (watered) {
        ctx.fillStyle = "rgba(186, 244, 255, 0.72)";
        const gl = Math.sin(nowSec * 4.5 + (st.plotIdx || 0) * 1.9);
        if (gl > 0.15) ctx.fillRect(-16, -6, 3, 2);
        if (gl < -0.15) ctx.fillRect(12, -2, 3, 2);
    }

    // 3 Growth stage pips on front brass rail
    for (let i = 0; i < 3; i++) {
        ctx.fillStyle = i < stage
            ? (seedType === "eclipse" ? "#ff9ab8" : (seedType === "aurora" ? "#ffe28a" : "#9ce6f2"))
            : "#25201a";
        ctx.fillRect(-9 + i * 7, 15, 4, 3);
    }

    // Animated variety-specific 20x24 crop sprite (drawn 2x -> 40x48!)
    if (stage >= 1) {
        const safeVar = CROP_SPRITES[seedType] ? seedType : "luna";
        const safeStg = Math.min(3, Math.max(1, stage));
        const cropCanvas = getCachedCanvas(`crop_${safeVar}_${safeStg}`, CROP_SPRITES[safeVar][safeStg]);
        if (cropCanvas) {
            const swayAmp = safeStg === 1 ? 0 : (safeStg === 2 ? 0.035 : 0.055);
            const sway = Math.sin(nowSec * 2.2 + (st.plotIdx || 0) * 1.7) * swayAmp;
            const breathe = safeStg === 3 ? (1 + Math.sin(nowSec * 3.1 + (st.plotIdx || 0)) * 0.035) : 1;
            // Flanking smaller companion sprouts for a lush, bountiful raised bed at maturity!
            if (safeStg >= 2) {
                const subScale = safeStg >= 3 ? 0.56 : 0.44;
                for (const [ox, oy, ph] of [[-15, 2, -0.14], [15, 3, 0.14]]) {
                    ctx.save();
                    ctx.translate(ox, oy);
                    ctx.rotate(sway * 0.8 + ph);
                    ctx.scale(subScale, subScale);
                    ctx.imageSmoothingEnabled = false;
                    ctx.drawImage(cropCanvas, -20, -44, 40, 48);
                    ctx.restore();
                }
            }
            ctx.save();
            ctx.translate(0, 6);
            ctx.rotate(sway);
            ctx.scale(breathe, 1 / Math.sqrt(breathe));
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(cropCanvas, -20, -44, 40, 48);
            ctx.restore();
        }
    }

    // Floating twinkling harvest sparkle stars when mature
    if (stage >= 3) {
        const spCol = seedType === "eclipse" ? "#ffe28a" : "#ffffff";
        for (let k = 0; k < 2; k++) {
            const ph = nowSec * 3.2 + (st.plotIdx || 0) * 1.4 + k * Math.PI;
            const sy = -30 - ((ph * 9) % 16);
            const sx = (k === 0 ? -14 : 13) + Math.sin(ph) * 4;
            ctx.fillStyle = spCol;
            ctx.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(ph * 1.5));
            ctx.fillRect(sx - 1, sy - 3, 2, 6);
            ctx.fillRect(sx - 3, sy - 1, 6, 2);
        }
        ctx.globalAlpha = 1;
    }
}

export function drawFlowerTreeProp(ctx, st, nowSec) {
    const level = Math.max(0, Math.min(4, Number(st.stage) || 0));
    const treeCanvas = getCachedCanvas(`gh_tree_${level}`, TREE_STAGE_SPRITES[level]);

    // Grounded sanctuary shadow & luminous lunar halo scaled to evolution level
    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    ctx.beginPath(); ctx.ellipse(0, 26, 48 + level * 4, 13, 0, 0, Math.PI * 2); ctx.fill();

    if (level >= 1) {
        const haloR = 54 + level * 18;
        const glowCol = level >= 4 ? "217, 152, 255" : (level >= 3 ? "229, 205, 130" : "130, 224, 246");
        const pulse = 0.14 + level * 0.03 + Math.sin(nowSec * 1.9) * 0.04;
        const grad = ctx.createRadialGradient(0, -34, 8, 0, -34, haloR);
        grad.addColorStop(0, `rgba(${glowCol}, ${pulse.toFixed(3)})`);
        grad.addColorStop(1, `rgba(${glowCol}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(0, -34, haloR, 0, Math.PI * 2); ctx.fill();
    }

    // Crisp 48x56 pixel-art sacred tree (scale 2.35x -> ~113x132 px)
    if (treeCanvas) {
        const drawScale = 2.35;
        const dw = Math.round(48 * drawScale);
        const dh = Math.round(56 * drawScale);
        const sway = level >= 1 ? Math.sin(nowSec * 1.25) * (0.012 + level * 0.004) : 0;
        ctx.save();
        ctx.translate(0, 28);
        ctx.rotate(sway);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(treeCanvas, -dw / 2, -dh, dw, dh);
        ctx.restore();
    }

    // Twinkling crown sparkle star when daily Dew harvest is ready!
    if (st.dewReady) {
        const bob = Math.sin(nowSec * 4.2) * 3;
        const y = -98 + bob;
        ctx.fillStyle = "#fff1b8";
        ctx.fillRect(-2, y - 7, 4, 14);
        ctx.fillRect(-7, y - 2, 14, 4);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(-2, y - 2, 4, 4);
    }
}

export function drawGreenhouseWorldFx(ctx, state, nowSec) {
    const level = Math.max(0, Math.min(4, Number(state?.greenhouseTreeLevel) || 0));

    // 1. Ambient floating lunar spores & falling blossoms scaled to Tree level!
    const count = 12 + level * 6;
    const petalCols = level >= 4
        ? ["#9ce6f2", "#ffe28a", "#ff9ab8", "#ffffff"]
        : (level >= 3 ? ["#9ce6f2", "#ffe28a", "#c7ffd8"] : ["#9ce6f2", "#dcd6c2"]);
    ctx.save();
    for (let i = 0; i < count; i++) {
        const speed = 10 + (i % 4) * 4;
        const cycle = (nowSec * speed + i * 37) % 440;
        const px = 456 + ((i * 73 + Math.sin(nowSec * 0.8 + i) * 26 + 560) % 540);
        const py = -510 + cycle;
        if (py > -60) continue;
        const alpha = Math.sin((cycle / 440) * Math.PI) * 0.72;
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = petalCols[i % petalCols.length];
        const sz = (i % 5 === 0) ? 4 : 2.5;
        ctx.fillRect(px, py, sz, sz === 4 ? 2.5 : sz);
    }
    ctx.restore();

    // 2. Animated Copper Watering Can pouring parabolic arcs over watered planters!
    const list = state?.wateringFx;
    if (!Array.isArray(list) || list.length === 0) return;
    const canCanvas = getCachedCanvas("gh_can", WATERING_CAN_SPRITE);
    for (const fx of list) {
        if (!fx || fx.t < 0) continue;
        const dur = fx.dur || 0.78;
        const u = Math.max(0, Math.min(1, fx.t / dur));
        const fade = u < 0.16 ? u / 0.16 : (u > 0.78 ? Math.max(0, (1 - u) / 0.22) : 1);
        const tilt = -0.18 - Math.sin(Math.min(1, u * 1.6) * Math.PI * 0.5) * 0.44;
        const canX = fx.x + 28 - Math.sin(u * Math.PI) * 6;
        const canY = fx.y - 34 + Math.sin(u * Math.PI) * 3;

        // Expanding water ripple on damp soil
        if (u > 0.18) {
            const ru = (u - 0.18) / 0.82;
            ctx.save();
            ctx.globalAlpha = (1 - ru) * 0.65;
            ctx.strokeStyle = "#9ce6f2";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(fx.x, fx.y - 2, 6 + ru * 24, 3 + ru * 11, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }

        // Pouring parabolic droplet arc from spout to soil
        if (u > 0.10 && u < 0.76) {
            ctx.save();
            for (let d = 0; d < 7; d++) {
                const du = ((u * 4.5 + d * 0.16) % 1);
                const sx = canX - 18 - du * 14;
                const sy = canY + 4 + du * du * 28;
                ctx.fillStyle = d % 2 === 0 ? "#e8fbff" : "#54b8dc";
                ctx.globalAlpha = (1 - du * 0.65) * fade;
                ctx.fillRect(sx, sy, 3, 3);
            }
            ctx.restore();
        }

        // Tilted pixel-art copper watering can
        if (canCanvas) {
            ctx.save();
            ctx.globalAlpha = fade;
            ctx.translate(canX, canY);
            ctx.rotate(tilt);
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(canCanvas, -16, -14, 32, 28);
            ctx.restore();
        }
    }
}
