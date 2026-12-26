// Zona 3 — «La Realidad» Shared Crisp Pixel-Art Primitives, Frustum Culling & Damaged LED Panels

export const PANEL_SZ = 96;
export const PX = 4; // Crisp 4px world pixel unit for retro pixel-art harmony

export function hash2(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
    return n - Math.floor(n);
}

// Compute camera-culled world rect so 5760x3840 halls render faster than small maps!
export function getVisibleBounds(state, pad = 180) {
    const camX = state.cam?.x || 0;
    const camY = state.cam?.y || 0;
    const halfW = (1280 / 1.04) * 0.5 + pad;
    const halfH = (720 / 1.04) * 0.5 + pad;
    return {
        minX: Math.max(-state.arenaW, Math.floor((camX - halfW) / PANEL_SZ) * PANEL_SZ - PANEL_SZ),
        maxX: Math.min(state.arenaW, Math.ceil((camX + halfW) / PANEL_SZ) * PANEL_SZ + PANEL_SZ),
        minY: Math.max(-state.arenaH, Math.floor((camY - halfH) / PANEL_SZ) * PANEL_SZ - PANEL_SZ),
        maxY: Math.min(state.arenaH, Math.ceil((camY + halfH) / PANEL_SZ) * PANEL_SZ + PANEL_SZ),
        camMinX: camX - halfW,
        camMaxX: camX + halfW,
        camMinY: camY - halfH,
        camMaxY: camY + halfH
    };
}

// Crisp snapped pixel rectangle
export function pRect(ctx, x, y, w, h, fill) {
    if (fill) ctx.fillStyle = fill;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

// Stepped scanline pixel ellipse (no blurry smooth curves!)
export function pEllipse(ctx, cx, cy, rx, ry, fill, step = PX) {
    ctx.fillStyle = fill;
    const rows = Math.ceil(ry / step);
    for (let i = -rows; i <= rows; i++) {
        const yOff = i * step;
        const norm = Math.min(1, Math.abs(yOff) / Math.max(1, ry));
        const half = Math.round((rx * Math.sqrt(Math.max(0, 1 - norm * norm))) / step) * step;
        if (half <= 0) continue;
        ctx.fillRect(Math.round(cx - half), Math.round(cy + yOff), half * 2, step);
    }
}

// Classic 2x2 Bayer checkerboard dither band between two flat pixel colors
export function pDitherBand(ctx, x, y, w, h, col, step = 8, alt = false) {
    ctx.fillStyle = col;
    const y0 = Math.round(y);
    const x0 = Math.round(x);
    for (let dy = 0; dy < h; dy += step) {
        const row = (Math.floor(dy / step) + (alt ? 1 : 0)) & 1;
        for (let dx = row * step; dx < w; dx += step * 2) {
            ctx.fillRect(x0 + dx, y0 + dy, step, step);
        }
    }
}

// Stepped pixel diagonal line / cable (retro Bresenham feel with thickness)
export function pCable(ctx, x0, y0, x1, y1, sag, thickness, col, hiCol = null) {
    const steps = 16;
    for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const px = Math.round((x0 + (x1 - x0) * t) / 2) * 2;
        const py = Math.round((y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag) / 2) * 2;
        ctx.fillStyle = col;
        ctx.fillRect(px, py, thickness, thickness);
        if (hiCol && i % 2 === 0) {
            ctx.fillStyle = hiCol;
            ctx.fillRect(px, py, Math.max(1, thickness - 1), 1);
        }
    }
}

// === HIGH-CRAFT SOLID DAMAGED FLOOR COVER STRUCTURES ("dead" | "crack" | "glitch" | "full") ===
export function drawDamagedScreenPanel(ctx, x, y, sz, level, nowSec, seed) {
    ctx.save();
    // Raised structure drop shadow so players immediately read it as SOLID COVER / blocked path!
    pRect(ctx, x + 5, y + 6, sz - 2, sz - 2, "rgba(4, 6, 12, 0.52)");

    // Heavy raised steel containment lip around the whole broken tile
    pRect(ctx, x, y, sz, 4, "#3b465c");
    pRect(ctx, x, y, 4, sz, "#2e3748");
    pRect(ctx, x, y + sz - 4, sz, 4, "#0b0e15");
    pRect(ctx, x + sz - 4, y, 4, sz, "#0b0e15");

    if (level === "dead") {
        // Dead black LED matrix with subtle RGB subpixel mosaic & fractures
        pRect(ctx, x + 2, y + 2, sz - 4, sz - 4, "#0a0c12");
        for (let gy = 8; gy < sz - 8; gy += 12) {
            for (let gx = 8; gx < sz - 8; gx += 12) {
                const h = hash2(gx + seed * 3, gy - seed);
                if (h > 0.72) pRect(ctx, x + gx, y + gy, 8, 8, "#141822");
                else if (h < 0.08) pRect(ctx, x + gx, y + gy, 4, 4, "#24303e");
                else if (h > 0.94) pRect(ctx, x + gx, y + gy, 3, 3, "#1f3a44");
            }
        }
        // Subtle RGB dead-cell micro-stripes
        pRect(ctx, x + 16, y + 28, 3, 18, "#2c1117");
        pRect(ctx, x + 20, y + 28, 3, 18, "#102819");
        pRect(ctx, x + 24, y + 28, 3, 18, "#101f33");
        // Stuck glowing amber pixel + faint sync line
        const pulse = Math.sin(nowSec * 3.2 + seed) > 0.65;
        if (pulse) pRect(ctx, x + 64, y + 44, 4, 4, "#ff9b42");
        const scanY = Math.floor(((nowSec * 22 + seed * 29) % (sz - 12)));
        pRect(ctx, x + 4, y + 6 + scanY, sz - 8, 2, "rgba(156, 230, 242, 0.24)");
        // Stepped pixel diagonal crack
        for (let k = 0; k < 14; k++) {
            const cx = x + 12 + k * 5;
            const cy = y + 10 + Math.round(k * 5.2 + Math.sin(k + seed) * 3);
            pRect(ctx, cx, cy, 3, 3, "#3b4354");
            pRect(ctx, cx + 2, cy - 1, 2, 2, "#6c7a94");
        }
        // Crisp yellow/black hazard caution corner ticks marking impassable cover!
        drawHazardCorners(ctx, x, y, sz);
        ctx.restore();
        return;
    }

    if (level === "glitch") {
        // Corrupted color bars & horizontal tearing artifact panel!
        pRect(ctx, x + 2, y + 2, sz - 4, sz - 4, "#10131e");
        const tick = Math.floor(nowSec * 6 + seed * 1.7);
        const cols = ["#4fd8f2", "#e85d75", "#98dbab", "#f2c15a", "#8f6ae8", "#1a2234"];
        for (let row = 0; row < 11; row++) {
            const shift = Math.round((hash2(row, tick) - 0.5) * 14);
            const cIdx = Math.floor(hash2(row * 3 + seed, tick >> 1) * cols.length);
            pRect(ctx, x + 4 + Math.max(0, shift), y + 4 + row * 8, sz - 8 - Math.abs(shift), 6, cols[cIdx]);
            if (row % 3 === 0) {
                pRect(ctx, x + 6, y + 6 + row * 8, sz - 12, 2, "#0b0e16");
            }
        }
        // Dark static cutout patch
        const bRow = (tick * 3 + seed) % 6;
        pRect(ctx, x + 8, y + 12 + bRow * 10, 40, 12, "#0a0c12");
        pRect(ctx, x + 12, y + 16 + bRow * 10, 6, 4, "#ffffff");
        pRect(ctx, x + 22, y + 16 + bRow * 10, 14, 4, "#ff5c72");
        pRect(ctx, x + 4, y + 4, sz - 8, 2, "rgba(255,255,255,0.22)");
        drawHazardCorners(ctx, x, y, sz);
        ctx.restore();
        return;
    }

    if (level === "crack") {
        // Torn lower-right glass corner revealing steel subfloor & braided cables
        pRect(ctx, x + sz - 48, y + sz - 40, 46, 38, "#12141c");
        pRect(ctx, x + sz - 36, y + sz - 52, 34, 14, "#12141c");
        // Perforated steel floor ribs inside tear
        for (let gy = sz - 46; gy < sz - 6; gy += 8) {
            pRect(ctx, x + sz - 32, y + gy, 28, 3, "#252b38");
        }
        pRect(ctx, x + sz - 46, y + sz - 24, 42, 4, "#3b2c26");
        // Braided exposed wires
        pCable(ctx, x + sz - 44, y + sz - 12, x + sz - 8, y + sz - 26, -6, 3, "#e58e40", "#ffd59e");
        pCable(ctx, x + sz - 34, y + sz - 6, x + sz - 6, y + sz - 40, 6, 3, "#4db8e8", "#baf0ff");
        // Crisp stepped white glass edge highlights around tear
        pRect(ctx, x + sz - 50, y + sz - 42, 14, 3, "#d2e4f0");
        pRect(ctx, x + sz - 38, y + sz - 54, 3, 14, "#d2e4f0");
        pRect(ctx, x + sz - 36, y + sz - 54, 32, 3, "#9eb4c8");
        // Radiating fracture lines across intact glass
        for (let k = 0; k < 11; k++) {
            pRect(ctx, x + 48 - k * 3, y + 48 - k * 3, 3, 3, "rgba(10,14,20,0.75)");
            pRect(ctx, x + 46 - k * 4, y + 60 + k * 2, 3, 2, "rgba(10,14,20,0.68)");
        }
        // Occasional micro-spark
        if (Math.sin(nowSec * 9.5 + seed * 5) > 0.94) {
            pRect(ctx, x + sz - 20, y + sz - 20, 6, 6, "#ffffff");
            pRect(ctx, x + sz - 24, y + sz - 26, 4, 4, "#ffe28a");
        }
        drawHazardCorners(ctx, x, y, sz);
        ctx.restore();
        return;
    }

    // === FULL SHATTERED SCREEN PIT: I-Beam, Grating, PCB, Glass Shards, Braided Wires & LEDs ===
    pRect(ctx, x + 2, y + 2, sz - 4, sz - 4, "#0d0f15");
    // Recessed inner lip shadow
    pRect(ctx, x + 4, y + 4, sz - 8, 6, "#06070b");
    pRect(ctx, x + 4, y + 4, 6, sz - 8, "#06070b");
    // Ribbed industrial steel deck plate
    for (let gy = 10; gy < sz - 8; gy += 10) {
        pRect(ctx, x + 8, y + gy, sz - 16, 4, "#1c202c");
        for (let gx = 12; gx < sz - 14; gx += 12) {
            pRect(ctx, x + gx, y + gy + 1, 6, 2, "#262c3c");
        }
    }
    // Riveted rusted support I-beam horizontally across the pit
    pRect(ctx, x + 4, y + 42, sz - 8, 16, "#2c2324");
    pRect(ctx, x + 4, y + 42, sz - 8, 3, "#5e3e32");
    pRect(ctx, x + 4, y + 55, sz - 8, 3, "#181214");
    for (let rx = 12; rx < sz - 10; rx += 16) {
        pRect(ctx, x + rx, y + 48, 3, 3, "#8a6250");
    }
    // Green exposed display driver PCB module
    pRect(ctx, x + 56, y + 12, 26, 22, "#194534");
    pRect(ctx, x + 58, y + 14, 22, 18, "#225c46");
    pRect(ctx, x + 64, y + 18, 10, 10, "#12151e"); // IC chip
    for (let px = 60; px < 80; px += 4) {
        pRect(ctx, x + px, y + 32, 2, 3, "#d8b458"); // Gold fingers
    }
    // 5 colorful curved cable conduits crossing the pit
    pCable(ctx, x + 4, y + 16, x + sz - 6, y + 72, (seed % 2 ? 10 : -10), 4, "#b83244", "#ff7a8a");
    pCable(ctx, x + 4, y + 30, x + sz - 6, y + 80, -8, 4, "#d98f32", "#ffda8e");
    pCable(ctx, x + 4, y + 66, x + sz - 6, y + 20, 10, 3, "#3694cc", "#9ce6f2");
    pCable(ctx, x + 4, y + 80, x + sz - 6, y + 50, -6, 4, "#2c3344", "#546078");
    // Jagged glass shards clinging to frame bezel
    pRect(ctx, x + 4, y + 4, 14, 5, "#9ab4c8");
    pRect(ctx, x + 4, y + 9, 7, 5, "#d8ebf8");
    pRect(ctx, x + sz - 18, y + sz - 9, 14, 5, "#9ab4c8");
    pRect(ctx, x + sz - 12, y + sz - 14, 8, 5, "#d8ebf8");
    // Blinking maintenance status diodes
    const ledA = Math.sin(nowSec * 5.8 + seed * 3) > 0.15;
    const ledB = Math.sin(nowSec * 3.9 + seed * 7) > 0.25;
    pRect(ctx, x + 12, y + 14, 5, 5, ledA ? "#ff9b42" : "#3a2216");
    pRect(ctx, x + 13, y + 15, 2, 2, ledA ? "#fff0c4" : "#3a2216");
    pRect(ctx, x + 12, y + 76, 5, 5, ledB ? "#6ee7ff" : "#18303a");
    pRect(ctx, x + 13, y + 77, 2, 2, ledB ? "#e8fcff" : "#18303a");
    if (Math.sin(nowSec * 11 + seed) > 0.96) {
        pRect(ctx, x + 42, y + 46, 8, 8, "#ffffff");
        pRect(ctx, x + 36, y + 40, 4, 4, "#ffe28a");
        pRect(ctx, x + 52, y + 54, 4, 4, "#9ce6f2");
    }
    // Outer steel bezel frame + hazard caution posts marking solid cover!
    ctx.strokeStyle = "#485266";
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 2, y + 2, sz - 4, sz - 4);
    drawHazardCorners(ctx, x, y, sz);
    ctx.restore();
}

function drawHazardCorners(ctx, x, y, sz) {
    // Bold industrial yellow/dark corner stanchions so every damaged panel reads unmistakably as cover!
    for (const [cx, cy] of [[x + 2, y + 2], [x + sz - 12, y + 2], [x + 2, y + sz - 12], [x + sz - 12, y + sz - 12]]) {
        pRect(ctx, cx, cy, 10, 10, "#12151c");
        pRect(ctx, cx + 1, cy + 1, 8, 8, "#d8a83c");
        pRect(ctx, cx + 3, cy + 3, 4, 4, "#1e222d");
    }
    // Subtle top/bottom caution chevron ticks
    pRect(ctx, x + 22, y + 1, 14, 3, "#d8a83c");
    pRect(ctx, x + sz - 36, y + 1, 14, 3, "#d8a83c");
    pRect(ctx, x + 22, y + sz - 4, 14, 3, "#a8802c");
    pRect(ctx, x + sz - 36, y + sz - 4, 14, 3, "#a8802c");
}

// === ANIMATION 1: Intense Glitch Flicker Telegraph RIGHT BEFORE a Floor Screen Shuts Down ===
export function drawShuttingDownPanel(ctx, x, y, sz, p, nowSec, seed) {
    const prog = Math.max(0, Math.min(1, p));
    const freq = 10 + prog * 34;
    const flick = Math.sin(nowSec * freq + seed * 3) > (0.2 - prog * 0.55);
    ctx.save();
    if (flick) {
        pRect(ctx, x + 2, y + 2, sz - 4, sz - 4, prog > 0.65 ? "rgba(255, 76, 96, 0.28)" : "rgba(156, 230, 242, 0.22)");
        // Horizontal RGB tearing scan bars!
        const cols = ["#ff4c68", "#4fd8f2", "#ffe28a", "#0d0f16", "#f4f9ff"];
        const rows = 4 + Math.floor(prog * 6);
        for (let i = 0; i < rows; i++) {
            const ry = y + 4 + Math.floor(hash2(i + Math.floor(nowSec * 18), seed) * (sz - 14));
            const shift = Math.round((hash2(seed, i + Math.floor(nowSec * 22)) - 0.5) * (10 + prog * 18));
            const col = cols[(i + Math.floor(nowSec * 14)) % cols.length];
            pRect(ctx, x + 4 + Math.max(0, shift), ry, sz - 8 - Math.abs(shift), 4 + Math.floor(prog * 4), col);
        }
    }
    // Rapidly strobing warning border signaling "STEP OFF — TURNING SOLID!"
    const bCol = prog > 0.55 ? (flick ? "#ff4c68" : "#ffe28a") : "#ffe28a";
    ctx.strokeStyle = bCol;
    ctx.lineWidth = 2 + prog * 2.5;
    ctx.strokeRect(x + 2, y + 2, sz - 4, sz - 4);
    // Corner brackets closing inward as countdown finishes
    const inset = Math.round(prog * 14);
    pRect(ctx, x + inset, y + inset, 10, 4, bCol);
    pRect(ctx, x + sz - inset - 10, y + inset, 10, 4, bCol);
    pRect(ctx, x + inset, y + sz - inset - 4, 10, 4, bCol);
    pRect(ctx, x + sz - inset - 10, y + sz - inset - 4, 10, 4, bCol);
    ctx.restore();
}

// === ANIMATION 2: Replacement Screen Slab Literally Rising UP from the Subfloor to Reactivate! ===
export function drawRisingScreenPanel(ctx, x, y, sz, p, part, nowSec, seed) {
    const raw = Math.max(0, Math.min(1, p));
    // Smooth ease-out hydraulic rise
    const ease = 1 - Math.pow(1 - raw, 3);
    const slabCol = part === 1 ? "#377052" : (part === 2 ? "#555c6c" : "#424856");
    const hiCol = part === 1 ? "#60b074" : (part === 2 ? "#8a94aa" : "#6c7488");

    ctx.save();
    // 1. Deep open mechanical pit underneath
    pRect(ctx, x + 2, y + 2, sz - 4, sz - 4, "#0b0d14");
    for (let gy = 10; gy < sz - 8; gy += 12) {
        pRect(ctx, x + 6, y + gy, sz - 12, 4, "#1a1f2c");
    }
    // Twin vertical hydraulic cyan guide rails
    pRect(ctx, x + 6, y + 4, 4, sz - 8, "#3688a8");
    pRect(ctx, x + sz - 10, y + 4, 4, sz - 8, "#3688a8");

    // 2. The glowing simulated screen slab sliding UP from the bottom of the pit!
    const riseH = Math.max(8, Math.round((sz - 8) * ease));
    const slabY = y + sz - 4 - riseH;
    // Drop edge showing slab thickness as it ascends
    if (ease < 0.96) pRect(ctx, x + 10, slabY + 6, sz - 20, Math.min(8, y + sz - slabY - 8), "#151c28");
    pRect(ctx, x + 10, slabY, sz - 20, riseH, slabCol);
    // Bright leading edge glowing cyan/white calibration bar!
    pRect(ctx, x + 10, slabY, sz - 20, 5, "#9ce6f2");
    pRect(ctx, x + 10, slabY + 5, sz - 20, 3, hiCol);
    // Subtle scanline calibration shimmer inside the ascending screen
    for (let sy = slabY + 12; sy < y + sz - 8; sy += 10) {
        pRect(ctx, x + 14, sy, sz - 28, 2, "rgba(156, 230, 242, 0.28)");
    }

    // 3. Rising spark/steam pixels along side rails while moving
    if (raw < 0.9) {
        for (let k = 0; k < 3; k++) {
            const spY = y + sz - 10 - ((nowSec * 90 + k * 28 + seed * 7) % (sz - 16));
            pRect(ctx, x + 12, spY, 4, 4, "#c8f4ff");
            pRect(ctx, x + sz - 16, spY - 6, 4, 4, "#98dbab");
        }
    } else {
        // Lock-in emerald flush flash right as panel seats back into floor!
        ctx.strokeStyle = "#98dbab";
        ctx.lineWidth = 3;
        ctx.strokeRect(x + 2, y + 2, sz - 4, sz - 4);
    }
    ctx.restore();
}
