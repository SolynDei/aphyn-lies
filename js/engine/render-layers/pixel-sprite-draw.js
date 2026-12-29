// Canvas 2D Crisp Pixel-Art Sprite Renderer (shares js/data/pixel-sprites.js with HUD & VN!)
// Uses offscreen caching when DOM is available and falls back cleanly in headless Node.js tests.

import { getPixelSpriteSpec } from "../../data/pixel-sprites.js";

const _spriteCanvasCache = new Map();

function buildCachedCanvas(rows, palette) {
    if (typeof document === "undefined" || typeof document.createElement !== "function") return null;
    const c = document.createElement("canvas");
    c.width = 16;
    c.height = 16;
    const cx = c.getContext("2d");
    if (!cx) return null;
    for (let y = 0; y < rows.length; y++) {
        const row = rows[y];
        for (let x = 0; x < row.length; x++) {
            const ch = row[x];
            const col = palette[ch];
            if (!col) continue;
            cx.fillStyle = col;
            cx.fillRect(x, y, 1, 1);
        }
    }
    return c;
}

function getCachedLayers(spec) {
    let entry = _spriteCanvasCache.get(spec.id);
    if (!entry) {
        entry = {
            base: buildCachedCanvas(spec.rows, spec.palette),
            glint: spec.glint ? buildCachedCanvas(spec.glint, spec.palette) : null
        };
        if (entry.base) _spriteCanvasCache.set(spec.id, entry);
    }
    return entry;
}

function drawRowsDirect(ctx, rows, palette, half, step) {
    for (let y = 0; y < rows.length; y++) {
        const row = rows[y];
        for (let x = 0; x < row.length; x++) {
            const col = palette[row[x]];
            if (!col) continue;
            ctx.fillStyle = col;
            ctx.fillRect(-half + x * step, -half + y * step, step, step);
        }
    }
}

export function drawPixelSprite(ctx, id, x, y, opts = {}) {
    const spec = getPixelSpriteSpec(id);
    if (!spec || !ctx) return false;
    const {
        size = 32,
        nowSec = 0,
        alpha = 1,
        animated = true,
        shadow = false
    } = opts;

    const phase = (x * 0.03 + y * 0.02);
    let ox = 0;
    let oy = 0;
    let rot = 0;
    let sx = 1;
    let sy = 1;

    if (animated) {
        if (spec.anim === "sway") {
            rot = Math.sin(nowSec * 3.1 + phase) * 0.08;
            oy = Math.sin(nowSec * 2.6 + phase) * 1.4;
        } else if (spec.anim === "float") {
            oy = Math.sin(nowSec * 3.4 + phase) * 2.5;
        } else if (spec.anim === "pulse") {
            const s = 1 + Math.sin(nowSec * 4.2 + phase) * 0.055;
            sx = s; sy = s;
            oy = Math.sin(nowSec * 2.8 + phase) * 1.5;
        } else if (spec.anim === "heartbeat") {
            const b = Math.pow(Math.max(0, Math.sin(nowSec * 5.2 + phase)), 6);
            sx = 1 + b * 0.14;
            sy = 1 + b * 0.14;
        } else if (spec.anim === "glint") {
            oy = Math.sin(nowSec * 3.0 + phase) * 1.8;
        }
    }

    ctx.save();
    if (alpha < 1 && "globalAlpha" in ctx) ctx.globalAlpha *= Math.max(0, alpha);
    if (shadow) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
        ctx.beginPath();
        ctx.ellipse(x, y + size * 0.44, size * 0.34, size * 0.12, 0, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.translate(x + ox, y + oy);
    if (rot) ctx.rotate(rot);
    if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);

    const half = size * 0.5;
    const layers = getCachedLayers(spec);
    if (layers.base && typeof ctx.drawImage === "function") {
        const prevSmooth = ctx.imageSmoothingEnabled;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(layers.base, -half, -half, size, size);
        if (animated && layers.glint) {
            const gAlpha = 0.25 + 0.75 * Math.pow(Math.max(0, Math.sin(nowSec * 4.8 + phase * 2)), 2);
            const oldGa = ctx.globalAlpha;
            ctx.globalAlpha = (oldGa ?? 1) * gAlpha;
            ctx.drawImage(layers.glint, -half, -half, size, size);
            ctx.globalAlpha = oldGa;
        }
        ctx.imageSmoothingEnabled = prevSmooth;
    } else {
        const step = size / 16;
        drawRowsDirect(ctx, spec.rows, spec.palette, half, step);
    }
    ctx.restore();
    return true;
}
