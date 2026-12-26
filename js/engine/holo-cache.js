// Offscreen Sprite Snapshot Cache for Bestiary Museum Specimens & Holograms
// Eliminates per-frame ctx.filter CPU/GPU flushes (massive FPS boost for bosses like Theater Princess!).

import { drawEnemy } from "./render-layers/entities/enemies.js";
import { drawPrincessComposite } from "./render-layers/entities/princess-boss.js";

const cache = new Map();

function createOffscreen(w, h) {
    if (typeof document === "undefined") return null;
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
}

function bakeSpecimen(kind, dState) {
    const isPrincess = kind === "theater_princess";
    const isBoss = isPrincess || kind === "deux_boss" || kind === "aphyl" || kind === "chess_boss";
    const w = isPrincess ? 280 : (isBoss ? 148 : 112);
    const h = isPrincess ? 240 : (isBoss ? 148 : 112);
    const drawScale = isPrincess ? 0.85 : (isBoss ? 1.05 : 1.0);

    const raw = createOffscreen(w, h);
    if (!raw) return null;
    const rctx = raw.getContext("2d");
    rctx.imageSmoothingEnabled = false;
    rctx.save();
    rctx.translate(w * 0.5, h * (isPrincess ? 0.56 : 0.52));
    rctx.scale(drawScale, drawScale);

    const mock = {
        kind, x: 0, y: 0, radius: isBoss ? 26 : 18,
        hp: 100, maxHp: 100, hitFlash: 0, squashX: 1, squashY: 1,
        faceAng: Math.PI / 2, aimX: 0, aimY: 1,
        visibleInLight: true, hasLOS: true, museumDisplay: true
    };
    if (isPrincess) {
        drawPrincessComposite(rctx, [
            { ...mock, y: 0, phase: 1, introActive: false },
            { kind: "princess_arm_left", x: -64, y: 18, shoulderX: -52, shoulderY: -22, broken: false, hitFlash: 0, radius: 22 },
            { kind: "princess_arm_right", x: 64, y: 18, shoulderX: 52, shoulderY: -22, broken: false, hitFlash: 0, radius: 22 }
        ], 0.4);
    } else {
        drawEnemy(rctx, mock, 0.4);
    }
    rctx.restore();

    if (dState === "defeated") {
        return { canvas: raw, w, h, drawScale };
    }

    const out = createOffscreen(w, h);
    if (!out) return { canvas: raw, w, h, drawScale };
    const octx = out.getContext("2d");

    if (dState === "unseen") {
        // Pure pitch-black silhouette via hardware-fast source-in composite (zero ctx.filter!)
        octx.drawImage(raw, 0, 0);
        octx.globalCompositeOperation = "source-in";
        octx.fillStyle = "#06070c";
        octx.fillRect(0, 0, w, h);
        octx.globalCompositeOperation = "source-over";
        return { canvas: out, w, h, drawScale };
    }

    // "seen": crisp grayscale luminance bake done ONCE (zero per-frame ctx.filter!)
    octx.drawImage(raw, 0, 0);
    try {
        const img = octx.getImageData(0, 0, w, h);
        const d = img.data;
        for (let i = 0; i < d.length; i += 4) {
            if (d[i + 3] === 0) continue;
            const lum = Math.min(255, Math.round((d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114) * 0.88));
            d[i] = Math.round(lum * 0.94);
            d[i + 1] = lum;
            d[i + 2] = Math.min(255, Math.round(lum * 1.07));
        }
        octx.putImageData(img, 0, 0);
    } catch {
        // Safe fallback if canvas readback blocked
    }
    return { canvas: out, w, h, drawScale };
}

export function getCachedSpecimenBitmap(kind, discoveryState = "defeated") {
    const state = discoveryState === "unseen" ? "unseen" : (discoveryState === "seen" ? "seen" : "defeated");
    const key = `${kind}__${state}`;
    if (!cache.has(key)) {
        cache.set(key, bakeSpecimen(kind, state));
    }
    return cache.get(key);
}

export function drawCachedSpecimen(ctx, kind, discoveryState, x, y, targetScale = 1, nowSec = 0, withStatic = false) {
    const snap = getCachedSpecimenBitmap(kind, discoveryState);
    if (!snap?.canvas) return false;
    const isPrincess = kind === "theater_princess";
    const oy = isPrincess ? snap.h * 0.56 : snap.h * 0.52;

    ctx.drawImage(
        snap.canvas,
        x - (snap.w * 0.5) * targetScale,
        y - oy * targetScale,
        snap.w * targetScale,
        snap.h * targetScale
    );

    if (withStatic && discoveryState === "seen") {
        const bw = Math.round((isPrincess ? 140 : 54) * targetScale);
        const bh = Math.round((isPrincess ? 120 : 54) * targetScale);
        const bx = Math.round(x - bw * 0.5);
        const by = Math.round(y - bh * 0.5);
        const tick = Math.floor(nowSec * 12);
        for (let sy = by; sy < by + bh; sy += 6) {
            if (Math.sin(sy * 1.3 + tick * 2.1 + x * 0.1) > 0.38) {
                ctx.fillStyle = "rgba(232, 240, 255, 0.24)";
                ctx.fillRect(bx, sy, bw, 2);
            }
        }
        for (let p = 0; p < 6; p++) {
            const sx = bx + (Math.abs(Math.floor(Math.sin(tick * 13 + p * 7.1 + x) * 997)) % Math.max(1, bw - 3));
            const sy = by + (Math.abs(Math.floor(Math.cos(tick * 11 + p * 5.3 + y) * 997)) % Math.max(1, bh - 2));
            ctx.fillStyle = p % 2 === 0 ? "rgba(246, 249, 255, 0.42)" : "rgba(18, 22, 34, 0.42)";
            ctx.fillRect(sx, sy, 3, 2);
        }
    }
    return true;
}

export function clearHoloCache() {
    cache.clear();
}
