// VoxelMap Fog-of-War Reveal & Offscreen Terrain Pixel Painter

import {
    CELL_EMPTY, CELL_DAMAGED, CELL_SCORCHED_WALL,
    CELL_SECRET_WALL, CELL_GATE, CELL_BORDER
} from "./constants.js";

export function revealLight(map, shipX, shipY, aimAngle, haloR = 144, coneLen = 1900, halfSpread = 0.44) {
    const minC = Math.max(0, Math.floor((shipX - haloR + map.arenaW) / map.cellSize));
    const maxC = Math.min(map.cols - 1, Math.ceil((shipX + haloR + map.arenaW) / map.cellSize));
    const minR = Math.max(0, Math.floor((shipY - haloR + map.arenaH) / map.cellSize));
    const maxR = Math.min(map.rows - 1, Math.ceil((shipY + haloR + map.arenaH) / map.cellSize));
    for (let r = minR; r <= maxR; r++) {
        for (let c = minC; c <= maxC; c++) {
            const i = map.idx(c, r);
            if (map.explored[i]) continue;
            const p = map.cellToWorld(c, r);
            if (Math.hypot(p.x - shipX, p.y - shipY) <= haloR) map.explored[i] = 1;
        }
    }
    const rays = 18;
    const step = map.cellSize * 1.1;
    for (let k = 0; k <= rays; k++) {
        const a = aimAngle - halfSpread + (halfSpread * 2 * k) / rays;
        const dx = Math.cos(a), dy = Math.sin(a);
        for (let d = 14; d <= coneLen; d += step) {
            const wx = shipX + dx * d;
            const wy = shipY + dy * d;
            const { c, r } = map.worldToCell(wx, wy);
            if (!map.inBounds(c, r)) break;
            map.explored[map.idx(c, r)] = 1;
            if (c + 1 < map.cols) map.explored[map.idx(c + 1, r)] = 1;
            if (r + 1 < map.rows) map.explored[map.idx(c, r + 1)] = 1;
            if (map.isSolidCell(c, r)) break;
        }
    }
}

export function revealLamps(map) {
    for (const l of map.lamps) {
        if (!l.broken) map.revealLight(l.x, l.y, 0, l.radius * 0.9, l.radius * 0.9, Math.PI);
    }
}

export function rebuildCanvas(map) {
    if (!map.ctx || !map.canvas) return;
    map.ctx.clearRect(0, 0, map.canvas.width, map.canvas.height);
    for (let r = 0; r < map.rows; r++) {
        for (let c = 0; c < map.cols; c++) {
            paintCell(map, c, r);
        }
    }
}

export function paintCell(map, c, r) {
    const ctx = map.ctx;
    if (!ctx) return;
    const v = map.grid[map.idx(c, r)];
    const x = c * 2, y = r * 2;
    ctx.clearRect(x, y, 2, 2);

    if (v === CELL_EMPTY) return;

    const isExposedEdge = !map.isSolidCell(c, r - 1) || !map.isSolidCell(c, r + 1) || !map.isSolidCell(c - 1, r) || !map.isSolidCell(c + 1, r);

    if (v === CELL_GATE) {
        ctx.fillStyle = ((c + r) & 1) ? "#ff384c" : "#30121a";
        ctx.fillRect(x, y, 2, 2);
        if (isExposedEdge) {
            ctx.fillStyle = "#ffe08a";
            ctx.fillRect(x, y, 2, 1);
        }
        return;
    }

    if (v === CELL_BORDER) {
        if (map.hideBorderPaint) return;
        if (map.isDungeon) {
            let near1 = isExposedEdge;
            let near2 = false;
            if (!near1) {
                for (let dr = -2; dr <= 2 && !near2; dr++) {
                    for (let dc = -2; dc <= 2; dc++) {
                        if (!map.inBounds(c + dc, r + dr)) continue;
                        const nv = map.grid[map.idx(c + dc, r + dr)];
                        if (nv === CELL_EMPTY || nv === CELL_GATE) { near2 = true; break; }
                    }
                }
            }
            if (!near1 && !near2) {
                ctx.fillStyle = "#05060a";
                ctx.fillRect(x, y, 2, 2);
                return;
            }
            if (near1) {
                ctx.fillStyle = map.theme === "chess" ? "#e5c158" : "#dad4bb";
                ctx.fillRect(x, y, 2, 2);
                if (map.theme === "chess" && ((c + r) & 3) === 0) {
                    ctx.fillStyle = "#fff2c2";
                    ctx.fillRect(x, y, 1, 1);
                }
                return;
            }
            ctx.fillStyle = map.theme === "chess"
                ? ((((c * 5 + r * 3) % 9) === 0) ? "#363c50" : (((c + r) & 1) ? "#252a38" : "#1e222e"))
                : (((c + r) & 1) ? "#2b2f3d" : "#232734");
            ctx.fillRect(x, y, 2, 2);
            return;
        }
        if (map.theme === "refugio") {
            let near1 = isExposedEdge;
            let near2 = false;
            let near3 = false;
            if (!near1) {
                for (let dr = -3; dr <= 3 && !near2; dr++) {
                    for (let dc = -3; dc <= 3; dc++) {
                        if (!map.inBounds(c + dc, r + dr)) continue;
                        if (!map.isSolidCell(c + dc, r + dr)) {
                            const dist = Math.max(Math.abs(dc), Math.abs(dr));
                            if (dist <= 2) { near2 = true; break; }
                            if (dist === 3) near3 = true;
                        }
                    }
                }
            }
            if (!near1 && !near2 && !near3) {
                ctx.fillStyle = ((c * 7 + r * 13) % 19 === 0) ? "#0e1118" : "#080a0f";
                ctx.fillRect(x, y, 2, 2);
                return;
            }
            if (near3 && !near2 && !near1) {
                ctx.fillStyle = "#161922";
                ctx.fillRect(x, y, 2, 2);
                return;
            }
            const wp = map.cellToWorld(c, r);
            const inGh = wp.x > 415 && wp.y < -20;
            const inLounge = wp.x > -375 && wp.x < 375 && wp.y > 295;
            if (near1) {
                ctx.fillStyle = inGh ? "#8ad2de" : (inLounge ? "#d6b37c" : "#d8d0bc");
                ctx.fillRect(x, y, 2, 2);
                if ((c + r) % 4 === 0) {
                    ctx.fillStyle = inGh ? "#4a7d8a" : (inLounge ? "#8c673e" : "#8c8574");
                    ctx.fillRect(x, y, 1, 1);
                }
                return;
            }
            ctx.fillStyle = inGh
                ? (((c + r) & 1) ? "#213238" : "#1c2a30")
                : (inLounge
                    ? (((c + r) & 1) ? "#3b2e28" : "#332722")
                    : (((c + r) & 1) ? "#2d303d" : "#262935"));
            ctx.fillRect(x, y, 2, 2);
            return;
        }
        if (map.theme === "chess") {
            ctx.fillStyle = ((c + r) & 1) ? "#2b2f3d" : "#252936";
            ctx.fillRect(x, y, 2, 2);
            if (isExposedEdge) {
                ctx.fillStyle = "#d8b458";
                ctx.fillRect(x, y, 2, 2);
            }
            return;
        }
        ctx.fillStyle = "#2b2c38";
        ctx.fillRect(x, y, 2, 2);
        ctx.fillStyle = "#dad4bb";
        if (r === 0 || r === map.rows - 1 || c === 0 || c === map.cols - 1) ctx.fillRect(x, y, 2, 1);
        return;
    }

    if (v === CELL_SECRET_WALL) {
        ctx.fillStyle = map.theme === "chess" ? "#989385" : "#2e3140";
        ctx.fillRect(x, y, 2, 2);
        const isCrack = ((c + r) % 3 === 0) || ((c - r + 20) % 5 === 0);
        if (isCrack) {
            ctx.fillStyle = "#08090c";
            ctx.fillRect(x, y, 1, 2);
        }
        if ((c * 3 + r * 5) % 7 === 0) {
            ctx.fillStyle = "#9ce6f2";
            ctx.fillRect(x + 1, y, 1, 1);
        } else if (isExposedEdge) {
            ctx.fillStyle = "#d8b458";
            ctx.fillRect(x, y, 2, 1);
        }
        return;
    }

    if (v === CELL_SCORCHED_WALL) {
        ctx.fillStyle = "#181416";
        ctx.fillRect(x, y, 2, 2);
        ctx.fillStyle = ((c * 7 + r * 11) % 3 === 0) ? "#e5883a" : "#5a3220";
        ctx.fillRect(x, y, 1, 1);
        return;
    }

    if (v === CELL_DAMAGED) {
        if (map.theme === "chess") {
            ctx.fillStyle = "#cfc7b2";
            ctx.fillRect(x, y, 2, 2);
            ctx.fillStyle = "#4b4a56";
            ctx.fillRect(x + ((c + r) & 1), y + (c & 1), 1, 1);
            if (isExposedEdge) { ctx.fillStyle = "#b89644"; ctx.fillRect(x, y, 2, 1); }
            return;
        }
        ctx.fillStyle = "#22232d";
        ctx.fillRect(x, y, 2, 2);
        ctx.fillStyle = "#08090c";
        ctx.fillRect(x + ((c + r) % 2), y, 1, 1);
        return;
    }

    if (map.theme === "chess") {
        // Sculpted Royal Marble Columns & Walls w/ carved cornice, fluted shading & subtle veining
        const nOpen = !map.isSolidCell(c, r - 1);
        const sOpen = !map.isSolidCell(c, r + 1);
        const wOpen = !map.isSolidCell(c - 1, r);
        const eOpen = !map.isSolidCell(c + 1, r);
        const vein = ((c * 7 + r * 11) % 19 === 0) || ((c * 3 - r * 5 + 99) % 23 === 0);
        const flute = (c & 1) === 0;
        ctx.fillStyle = vein ? "#7d7a72" : (flute ? "#c9c2b0" : "#b5ae9d");
        ctx.fillRect(x, y, 2, 2);
        if (nOpen || wOpen) {
            ctx.fillStyle = "#efe7d2";
            if (nOpen) ctx.fillRect(x, y, 2, 1);
            if (wOpen) ctx.fillRect(x, y, 1, 2);
        }
        if (sOpen || eOpen) {
            ctx.fillStyle = "#5c574d";
            if (sOpen) ctx.fillRect(x, y + 1, 2, 1);
            if (eOpen) ctx.fillRect(x + 1, y, 1, 2);
        }
        if (isExposedEdge && ((c + r) & 3) === 0) {
            ctx.fillStyle = "#e5c158";
            ctx.fillRect(x, y, 2, 1);
        }
        return;
    }

    const shade = ((c ^ r) & 1) ? "#303240" : "#282a36";
    ctx.fillStyle = shade;
    ctx.fillRect(x, y, 2, 2);
    if (isExposedEdge) {
        ctx.fillStyle = "#dad4bb";
        ctx.fillRect(x, y, 2, 1);
    }
}
