// Shared Single-Source Tactical Minimap Renderer (HUD + Pause Menu)
// - Aspect-preserving smart auto-fit around explored bounds (zero stretching!)
// - Strict zero-spoiler fog-of-war (unvisited rooms leak neither box nor type!)
// - High-craft 16x16 pixel-art icons shared with rich-text & dynamic legend SVGs.

import { CELL_EMPTY, CELL_SCORCHED_WALL, CELL_BORDER, CELL_GATE } from "../../engine/voxel-map.js";
import { REALITY_WALL_TOP, FLOWER_POND } from "../../gameplay/reality-mode.js";
import { MAX_LEVELS_PER_ZONE } from "../../gameplay/dungeon-gen.js";
import { getPixelSpriteSpec, buildPixelSpriteSvg } from "../../data/pixel-sprites.js";

export const MAP_ROOM_META = {
    treasure:     { sprite: "map_chest",    color: "#e5c158", label: "COFRE" },
    shop:         { sprite: "map_shop",     color: "#9ce6f2", label: "TIENDA" },
    saphy_room:   { sprite: "map_saphy",    color: "#f5a9c4", label: "SAPHY" },
    greenhouse:   { sprite: "flower_simple",color: "#76d694", label: "INVERN." },
    lore_rest:    { sprite: "heart",        color: "#ff7e98", label: "DESCANSO" },
    lore_servers: { sprite: "map_server",   color: "#7da8e0", label: "SERVIDOR" },
    monolith:     { sprite: "map_monolith", color: "#d946ef", label: "MONOLITO" },
    miniboss:     { sprite: "map_miniboss", color: "#ff384c", label: "MINIJEFE" },
    stairs:       { sprite: "map_exit",     color: "#6ee7ff", label: "SALIDA" }
};

// Refugio wings aligned cleanly to actual world coordinates (only drawn when discovered!)
const REFUGIO_BLUEPRINT = [
    { id: "central",    wx: 0,    wy: -15,  ww: 520, wh: 440, col: "#dcd6c2", label: "CENTRAL",    sprite: null },
    { id: "monitoring", wx: -700, wy: -15,  ww: 440, wh: 460, col: "#9ce6f2", label: "MONITOREO",  sprite: "map_saphy" },
    { id: "lounge",     wx: 0,    wy: 470,  ww: 420, wh: 290, col: "#e5c158", label: "DESCANSO",   sprite: "heart" },
    { id: "greenhouse", wx: 690,  wy: -350, ww: 450, wh: 320, col: "#76d694", label: "INVERN.",    sprite: "flower_simple" },
    { id: "armory",     wx: 690,  wy: 220,  ww: 490, wh: 330, col: "#e5c158", label: "ARMERÍA",    sprite: "up_armor" },
    { id: "museum",     wx: 1290, wy: 220,  ww: 390, wh: 330, col: "#c8a0ff", label: "MUSEO",      sprite: "map_miniboss", reqFlag: "unlockedBestiary" }
];

const REFUGIO_CORRIDORS = [
    { a: "central", b: "monitoring", x1: -260, y1: -15, x2: -480, y2: -15 },
    { a: "central", b: "lounge",     x1: 0,    y1: 205, x2: 0,    y2: 325 },
    { a: "central", b: "greenhouse", x1: 260,  y1: -175,x2: 465,  y2: -280 },
    { a: "central", b: "armory",     x1: 260,  y1: 115, x2: 445,  y2: 185 },
    { a: "armory",  b: "museum",     x1: 935,  y1: 220, x2: 1095, y2: 220 }
];

export function computeExploredBounds(vm, rooms, ship, arenaW, arenaH, padCells = 12) {
    let minC = Infinity, maxC = -Infinity, minR = Infinity, maxR = -Infinity;
    const step = vm.cols > 240 ? 2 : 1;
    for (let r = 0; r < vm.rows; r += step) {
        for (let c = 0; c < vm.cols; c += step) {
            if (!vm.explored[vm.idx(c, r)]) continue;
            if (c < minC) minC = c;
            if (c > maxC) maxC = c;
            if (r < minR) minR = r;
            if (r > maxR) maxR = r;
        }
    }
    // Always include ship cell & discovered room threshold points (NOT full box of unvisited rooms!)
    const toC = (wx) => ((wx + arenaW) / (arenaW * 2)) * vm.cols;
    const toR = (wy) => ((wy + arenaH) / (arenaH * 2)) * vm.rows;
    if (ship) {
        const sc = toC(ship.x), sr = toR(ship.y);
        minC = Math.min(minC, sc); maxC = Math.max(maxC, sc);
        minR = Math.min(minR, sr); maxR = Math.max(maxR, sr);
    }
    if (Array.isArray(rooms)) {
        for (const rm of rooms) {
            if (!rm.visited && !rm.discovered) continue;
            const rc = toC(rm.cx), rr = toR(rm.cy);
            if (rm.visited) {
                const hc = (rm.halfW / (arenaW * 2)) * vm.cols;
                const hr = (rm.halfH / (arenaH * 2)) * vm.rows;
                minC = Math.min(minC, rc - hc); maxC = Math.max(maxC, rc + hc);
                minR = Math.min(minR, rr - hr); maxR = Math.max(maxR, rr + hr);
            } else {
                minC = Math.min(minC, rc); maxC = Math.max(maxC, rc);
                minR = Math.min(minR, rr); maxR = Math.max(maxR, rr);
            }
        }
    }
    if (!Number.isFinite(minC)) {
        minC = vm.cols * 0.35; maxC = vm.cols * 0.65;
        minR = vm.rows * 0.35; maxR = vm.rows * 0.65;
    }
    minC = Math.max(0, minC - padCells);
    maxC = Math.min(vm.cols, maxC + padCells);
    minR = Math.max(0, minR - padCells);
    maxR = Math.min(vm.rows, maxR + padCells);
    return { minC, maxC, minR, maxR };
}

export function computeFitTransform(bounds, mw, mh, padPx = 14, minScale = 1, maxScale = 8) {
    const spanC = Math.max(24, bounds.maxC - bounds.minC);
    const spanR = Math.max(24, bounds.maxR - bounds.minR);
    const drawW = Math.max(20, mw - padPx * 2);
    const drawH = Math.max(20, mh - padPx * 2);
    const rawScale = Math.min(drawW / spanC, drawH / spanR);
    const scale = Math.max(minScale, Math.min(maxScale, rawScale));
    const ox = (mw - spanC * scale) * 0.5 - bounds.minC * scale;
    const oy = (mh - spanR * scale) * 0.5 - bounds.minR * scale;
    return { scale, ox, oy };
}

export function drawMapSpriteIcon(ctx, spriteId, cx, cy, size = 16, opts = {}) {
    const spec = getPixelSpriteSpec(spriteId);
    if (!spec || !ctx) return false;
    const px = size / 16;
    const half = size * 0.5;
    ctx.save();
    ctx.translate(Math.round(cx), Math.round(cy));
    if (opts.halo) {
        ctx.fillStyle = opts.haloBg || "rgba(8, 10, 18, 0.84)";
        ctx.beginPath();
        ctx.arc(0, 0, half + (opts.haloPad ?? 2.5), 0, Math.PI * 2);
        ctx.fill();
        if (opts.haloBorder) {
            ctx.strokeStyle = opts.haloBorder;
            ctx.lineWidth = opts.haloLine ?? 1.4;
            ctx.stroke();
        }
    }
    if (opts.angle) ctx.rotate(opts.angle);
    if (opts.alpha !== undefined) ctx.globalAlpha *= opts.alpha;
    const filterDim = Boolean(opts.dim);
    for (let y = 0; y < 16; y++) {
        const row = spec.rows[y];
        for (let x = 0; x < 16; x++) {
            const ch = row[x];
            if (ch === "." || ch === " ") continue;
            const col = spec.palette[ch];
            if (!col) continue;
            ctx.fillStyle = filterDim ? (ch === "K" ? "#0b0d14" : "#80889c") : col;
            const rx = Math.floor(-half + x * px);
            const ry = Math.floor(-half + y * px);
            const rw = Math.max(1, Math.ceil(px));
            ctx.fillRect(rx, ry, rw, rw);
        }
    }
    ctx.restore();
    return true;
}

function drawMapBackdrop(ctx, mw, mh, isPause) {
    const bg = ctx.createLinearGradient(0, 0, 0, mh);
    bg.addColorStop(0, "#090c16");
    bg.addColorStop(1, "#05070d");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, mw, mh);

    // Subtle Relicario blueprint grid (never fights room visibility!)
    const gridStep = isPause ? 28 : 24;
    ctx.strokeStyle = isPause ? "rgba(156, 230, 242, 0.055)" : "rgba(220, 214, 194, 0.045)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = gridStep; x < mw; x += gridStep) {
        ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, mh);
    }
    for (let y = gridStep; y < mh; y += gridStep) {
        ctx.moveTo(0, y + 0.5); ctx.lineTo(mw, y + 0.5);
    }
    ctx.stroke();

    // Subtle corner L-brackets
    const b = isPause ? 12 : 8;
    ctx.strokeStyle = isPause ? "rgba(229, 193, 88, 0.42)" : "rgba(229, 193, 88, 0.34)";
    ctx.lineWidth = isPause ? 2 : 1.5;
    ctx.beginPath();
    ctx.moveTo(4, 4 + b); ctx.lineTo(4, 4); ctx.lineTo(4 + b, 4);
    ctx.moveTo(mw - 4 - b, 4); ctx.lineTo(mw - 4, 4); ctx.lineTo(mw - 4, 4 + b);
    ctx.moveTo(4, mh - 4 - b); ctx.lineTo(4, mh - 4); ctx.lineTo(4 + b, mh - 4);
    ctx.moveTo(mw - 4 - b, mh - 4); ctx.lineTo(mw - 4, mh - 4); ctx.lineTo(mw - 4, mh - 4 - b);
    ctx.stroke();
}

function drawPlayerChevron(ctx, px, py, angle, size, nowSec) {
    const pulse = 0.32 + Math.sin(nowSec * 5.2) * 0.14;
    ctx.save();
    ctx.strokeStyle = `rgba(255, 232, 142, ${pulse.toFixed(2)})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(px, py, size * 0.72, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    // Sprite points UP by default; ship.angle=0 points RIGHT -> rotate by angle + PI/2
    const rot = Number.isFinite(angle) ? (angle + Math.PI * 0.5) : 0;
    drawMapSpriteIcon(ctx, "map_player", px, py, size, { angle: rot, halo: true, haloPad: 1.5, haloBg: "rgba(9,11,18,0.72)" });
}

function renderRefugioBlueprint(ctx, mw, mh, g, nowSec, isPause) {
    const seen = { central: true, ...(g.save?.refugioRoomsSeen || {}) };
    const visibleWings = REFUGIO_BLUEPRINT.filter((w) => {
        if (w.reqFlag && !g.save?.[w.reqFlag]) return false;
        return Boolean(seen[w.id]);
    });

    // Fit tightly to ONLY visited wings (zero spoilers for undiscovered areas!)
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const w of visibleWings) {
        minX = Math.min(minX, w.wx - w.ww * 0.5);
        maxX = Math.max(maxX, w.wx + w.ww * 0.5);
        minY = Math.min(minY, w.wy - w.wh * 0.5);
        maxY = Math.max(maxY, w.wy + w.wh * 0.5);
    }
    const padWorld = 150;
    minX -= padWorld; maxX += padWorld; minY -= padWorld; maxY += padWorld;
    const spanX = Math.max(600, maxX - minX);
    const spanY = Math.max(520, maxY - minY);
    const padPx = isPause ? 26 : 14;
    const s = Math.min((mw - padPx * 2) / spanX, (mh - padPx * 2) / spanY);
    const toX = (wx) => (mw - spanX * s) * 0.5 + (wx - minX) * s;
    const toY = (wy) => (mh - spanY * s) * 0.5 + (wy - minY) * s;

    // Connecting corridors ONLY when BOTH endpoints are visible!
    ctx.strokeStyle = "rgba(220, 214, 194, 0.34)";
    ctx.lineWidth = Math.max(4, Math.round(70 * s));
    for (const c of REFUGIO_CORRIDORS) {
        if (!seen[c.a] || !seen[c.b]) continue;
        if (c.b === "museum" && !g.save?.unlockedBestiary) continue;
        ctx.beginPath();
        ctx.moveTo(toX(c.x1), toY(c.y1));
        ctx.lineTo(toX(c.x2), toY(c.y2));
        ctx.stroke();
    }

    const activeZone = g.inRefugioMuseum ? "museum" : (g.refugioZone || "central");
    for (const w of visibleWings) {
        const x = Math.round(toX(w.wx - w.ww * 0.5));
        const y = Math.round(toY(w.wy - w.wh * 0.5));
        const rw = Math.round(w.ww * s);
        const rh = Math.round(w.wh * s);
        const isCurrent = activeZone === w.id;

        ctx.fillStyle = isCurrent ? "rgba(38, 48, 70, 0.96)" : "rgba(22, 27, 40, 0.92)";
        ctx.fillRect(x, y, rw, rh);
        ctx.strokeStyle = isCurrent ? "#ffe88e" : w.col;
        ctx.lineWidth = isCurrent ? 2.4 : 1.6;
        ctx.strokeRect(x, y, rw, rh);

        const iconSz = isPause ? 22 : 16;
        if (w.sprite) {
            drawMapSpriteIcon(ctx, w.sprite, x + rw * 0.5, y + rh * 0.42, iconSz, { halo: true, haloPad: 2 });
        }
        if (isPause) {
            ctx.fillStyle = isCurrent ? "#ffe88e" : "#f4f2ea";
            ctx.font = "bold 11px 'JetBrains Mono', monospace";
            ctx.textAlign = "center";
            ctx.fillText(w.label, x + rw * 0.5, y + rh - 10);
        }
    }

    // M3R Café icon once unlocked inside Monitoring wing
    if (g.save?.unlockedM3RRefugio && seen.monitoring) {
        drawMapSpriteIcon(ctx, "map_shop", toX(-690), toY(170), isPause ? 20 : 14, { halo: true, haloPad: 2 });
    }

    if (g.ship) {
        drawPlayerChevron(ctx, toX(g.ship.x), toY(g.ship.y), g.ship.angle, isPause ? 20 : 16, nowSec);
    }

    return {
        mode: "refugio",
        wingsShown: visibleWings.map((w) => w.id),
        hasM3R: Boolean(g.save?.unlockedM3RRefugio && seen.monitoring),
        shownRoomTypes: new Set(),
        hasUnknown: false,
        hasChest: false
    };
}

function renderRealityBlueprint(ctx, mw, mh, g, nowSec, isPause) {
    const r = g.reality;
    const pulse = 0.65 + Math.sin(nowSec * 5.2) * 0.35;
    const padPx = isPause ? 24 : 12;
    const worldW = g.arenaW * 2;
    const worldH = g.arenaH * 2;
    const s = Math.min((mw - padPx * 2) / worldW, (mh - padPx * 2) / worldH);
    const ox = (mw - worldW * s) * 0.5;
    const oy = (mh - worldH * s) * 0.5;
    const toX = (wx) => ox + (wx + g.arenaW) * s;
    const toY = (wy) => oy + (wy + g.arenaH) * s;
    const wallH = REALITY_WALL_TOP * s;

    ctx.fillStyle = r.part === 1 ? "#1b3328" : (r.part === 2 ? "#1b2434" : "#222532");
    ctx.fillRect(ox, oy + wallH, worldW * s, worldH * s - wallH);
    ctx.fillStyle = "#2b384d";
    ctx.fillRect(ox, oy, worldW * s, Math.max(4, wallH));

    // Landmark silhouettes
    if (r.part === 1) {
        ctx.fillStyle = "#326e98";
        ctx.beginPath();
        ctx.ellipse(toX(FLOWER_POND.cx), toY(FLOWER_POND.cy), 460 * s, 320 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(163, 135, 97, 0.45)";
        ctx.fillRect(toX(0) - 2, toY(-2560), 4, toY(2900) - toY(-2560));
    } else if (r.part === 2) {
        ctx.fillStyle = "#161a24";
        ctx.beginPath();
        ctx.ellipse(toX(-1840), toY(120), 680 * s, 440 * s, 0, 0, Math.PI * 2);
        ctx.fill();
    } else {
        ctx.fillStyle = "rgba(14, 18, 26, 0.68)";
        for (const vx of [-3070, 0, 3050]) ctx.fillRect(toX(vx) - 2, oy + wallH, 4, worldH * s - wallH);
        for (const hy of [-1760, -50, 1600]) ctx.fillRect(ox, toY(hy) - 2, worldW * s, 4);
    }

    ctx.strokeStyle = r.guideColor || "#9ce6f2";
    ctx.globalAlpha = 0.6;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(ox, oy, worldW * s, worldH * s);
    ctx.globalAlpha = 1;

    const iconSz = isPause ? 22 : 16;
    for (const p of r.pillars) {
        const rx = toX(p.x), ry = toY(p.y);
        const haloBorder = p.state === "active"
            ? `rgba(255, 92, 114, ${pulse.toFixed(2)})`
            : (p.state === "cleanup" ? `rgba(255, 226, 138, ${pulse.toFixed(2)})` : null);
        drawMapSpriteIcon(ctx, "map_pillar", rx, ry, iconSz, {
            halo: true,
            haloPad: isPause ? 3 : 2,
            haloBorder,
            dim: p.state === "cleared"
        });
    }

    if (r.exitUnlocked) {
        drawMapSpriteIcon(ctx, "map_exit", toX(r.exitPos.x), toY(r.exitPos.y), iconSz + 2, {
            halo: true, haloPad: 3, haloBorder: `rgba(110, 231, 255, ${pulse.toFixed(2)})`, alpha: 0.78 + pulse * 0.22
        });
    }

    if (g.ship) drawPlayerChevron(ctx, toX(g.ship.x), toY(g.ship.y), g.ship.angle, isPause ? 20 : 16, nowSec);

    return {
        mode: "reality",
        shownRoomTypes: new Set(r.exitUnlocked ? ["stairs"] : []),
        hasPillars: true,
        hasUnknown: false,
        hasChest: false
    };
}

export function renderTacticalMinimap(ctx, mw, mh, g, nowSec = 0, opts = {}) {
    const isPause = Boolean(opts.isPause);
    drawMapBackdrop(ctx, mw, mh, isPause);

    if (g?.mode === "REFUGIO") {
        return renderRefugioBlueprint(ctx, mw, mh, g, nowSec, isPause);
    }
    if (g?.arenaMode === "reality" && g.reality) {
        return renderRealityBlueprint(ctx, mw, mh, g, nowSec, isPause);
    }

    const vm = g?.voxelMap;
    if (!vm) return { mode: "empty", shownRoomTypes: new Set(), hasUnknown: false, hasChest: false };

    const bounds = computeExploredBounds(vm, g.dungeon?.rooms, g.ship, g.arenaW, g.arenaH, isPause ? 14 : 10);
    const { scale, ox, oy } = computeFitTransform(bounds, mw, mh, isPause ? 22 : 12, 0.8, isPause ? 6.5 : 4.2);

    const step = vm.cols > 320 ? 2 : 1;
    const cw = Math.max(1, Math.ceil(scale * step));
    const ch = Math.max(1, Math.ceil(scale * step));
    const toCellX = (wx) => ox + (((wx + g.arenaW) / (g.arenaW * 2)) * vm.cols) * scale;
    const toCellY = (wy) => oy + (((wy + g.arenaH) / (g.arenaH * 2)) * vm.rows) * scale;

    for (let r = Math.max(0, Math.floor(bounds.minR)); r < Math.min(vm.rows, Math.ceil(bounds.maxR)); r += step) {
        for (let c = Math.max(0, Math.floor(bounds.minC)); c < Math.min(vm.cols, Math.ceil(bounds.maxC)); c += step) {
            const i = vm.idx(c, r);
            if (!vm.explored[i]) continue;
            const v = vm.grid[i];
            if (v === CELL_EMPTY) ctx.fillStyle = "#22293b";
            else if (v === CELL_GATE) ctx.fillStyle = "#ff384c";
            else if (v === CELL_BORDER) ctx.fillStyle = "#5b584e";
            else ctx.fillStyle = v === CELL_SCORCHED_WALL ? "#a85c2d" : "#807b6d";
            ctx.fillRect(Math.floor(ox + c * scale), Math.floor(oy + r * scale), cw, ch);
        }
    }

    const shownRoomTypes = new Set();
    let hasUnknown = false;
    let hasChest = false;
    const pulse = 0.65 + Math.sin(nowSec * 5.6) * 0.35;
    const iconSz = isPause ? 22 : 17;

    // Strict zero-spoiler room badges:
    // - VISITED rooms show crisp subtle border + pixel-art room icon.
    // - DISCOVERED (adjacent, unvisited) rooms show ONLY a muted '?' pip (no room box, no type leak!).
    if (g.dungeon?.rooms) {
        for (const rm of g.dungeon.rooms) {
            if (!rm.visited && !rm.discovered) continue;
            const rx = toCellX(rm.cx);
            const ry = toCellY(rm.cy);

            if (!rm.visited) {
                hasUnknown = true;
                drawMapSpriteIcon(ctx, "map_unknown", rx, ry, isPause ? 18 : 14, {
                    alpha: 0.62 + pulse * 0.22,
                    halo: true,
                    haloPad: 1.5,
                    haloBg: "rgba(9, 12, 20, 0.85)"
                });
                continue;
            }

            const rw = (rm.halfW / (g.arenaW * 2)) * vm.cols * scale * 2;
            const rh = (rm.halfH / (g.arenaH * 2)) * vm.rows * scale * 2;
            const isCurrent = g.ship
                && Math.abs(g.ship.x - rm.cx) <= rm.halfW + 30
                && Math.abs(g.ship.y - rm.cy) <= rm.halfH + 30;
            if (rm.activeLockdown || isCurrent) {
                ctx.strokeStyle = rm.activeLockdown ? "#ff384c" : "rgba(255, 232, 142, 0.65)";
                ctx.lineWidth = rm.activeLockdown ? 2.4 : 1.5;
                ctx.strokeRect(rx - rw * 0.5, ry - rh * 0.5, rw, rh);
            }

            const meta = MAP_ROOM_META[rm.type];
            if (!meta) continue;
            shownRoomTypes.add(rm.type);
            const cleared = (rm.type === "monolith" && rm.monolithState === "cleared")
                || (rm.type === "miniboss" && Boolean(rm.cleared));
            const isExit = rm.type === "stairs";
            drawMapSpriteIcon(ctx, meta.sprite, rx, ry, isExit ? iconSz + 2 : iconSz, {
                halo: true,
                haloPad: isPause ? 3 : 2,
                haloBorder: isExit ? `rgba(110, 231, 255, ${pulse.toFixed(2)})` : (cleared ? "rgba(130, 138, 158, 0.5)" : meta.color),
                dim: cleared,
                alpha: isExit ? (0.8 + pulse * 0.2) : 1
            });
        }
    }

    // Radar pings (only enemy radar blips acquired in combat!)
    if (!isPause && g.radarPings?.length) {
        for (const p of g.radarPings) {
            if (p.delay > 0) continue;
            const u = Math.max(0, Math.min(1, p.age / p.dur));
            const a = Math.sin(u * Math.PI) * 0.9;
            ctx.fillStyle = p.isBoss ? `rgba(229, 193, 88, ${a.toFixed(2)})` : `rgba(255, 92, 114, ${a.toFixed(2)})`;
            ctx.beginPath();
            ctx.arc(toCellX(p.x), toCellY(p.y), p.isBoss ? 4.2 : 3.2, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    if (g.roomState?.cleared && g.chest && !g.chest.opened) {
        hasChest = true;
        drawMapSpriteIcon(ctx, "map_chest", toCellX(g.chest.x), toCellY(g.chest.y), isPause ? 20 : 16, {
            halo: true, haloPad: 2, haloBorder: `rgba(255, 232, 142, ${pulse.toFixed(2)})`
        });
    }

    if (g.ship) {
        drawPlayerChevron(ctx, toCellX(g.ship.x), toCellY(g.ship.y), g.ship.angle, isPause ? 21 : 17, nowSec);
    }

    return { mode: "dungeon", shownRoomTypes, hasUnknown, hasChest };
}

export function buildMapLegendHtml(info, g) {
    const pill = (sprite, label, col) =>
        `<span class="pause-leg-item" style="--leg-col:${col}">${buildPixelSpriteSvg(sprite, { size: 14, animated: false })}<span>${label}</span></span>`;

    const items = [pill("map_player", "TÚ", "#ffe88e")];

    if (info?.mode === "refugio") {
        const shown = new Set(info.wingsShown || []);
        if (shown.has("monitoring")) items.push(pill("map_saphy", "MONITOREO", "#9ce6f2"));
        if (info.hasM3R) items.push(pill("map_shop", "M3R", "#9ce6f2"));
        if (shown.has("greenhouse")) items.push(pill("flower_simple", "INVERN.", "#76d694"));
        if (shown.has("armory")) items.push(pill("up_armor", "ARMERÍA", "#e5c158"));
        if (shown.has("museum")) items.push(pill("map_miniboss", "MUSEO", "#c8a0ff"));
        if (shown.has("lounge")) items.push(pill("heart", "DESCANSO", "#ff7e98"));
        return items.join("");
    }

    if (info?.mode === "reality") {
        items.push(pill("map_pillar", "PILAR", "#9ce6f2"));
        if (info.shownRoomTypes?.has("stairs")) items.push(pill("map_exit", "SALIDA", "#6ee7ff"));
        return items.join("");
    }

    for (const [type, meta] of Object.entries(MAP_ROOM_META)) {
        if (info?.shownRoomTypes?.has(type)) {
            items.push(pill(meta.sprite, meta.label, meta.color));
        }
    }
    if (info?.hasChest && !info?.shownRoomTypes?.has("treasure")) {
        items.push(pill("map_chest", "COFRE", "#e5c158"));
    }
    if (info?.hasUnknown) {
        items.push(pill("map_unknown", "SIN EXPLORAR", "#9aa4bc"));
    }
    return items.join("");
}

export function formatPauseMapTitle(g) {
    if (g?.mode === "REFUGIO") return "PLANO // REFUGIO LUNAR";
    if (g?.arenaMode === "reality" && g.reality) return `MAPA // LA REALIDAD · PARTE ${g.reality.part}`;
    if (g?.dungeon) return `MAPA // ZONA ${g.dungeon.zone} · NIVEL ${g.dungeon.level}/${MAX_LEVELS_PER_ZONE}`;
    return "MAPA // SECTOR ACTUAL";
}
