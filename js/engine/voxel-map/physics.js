// VoxelMap Spatial Queries, BFS Connectivity, Collision Resolution, LOS & Destruction

import {
    CELL_EMPTY, CELL_WALL, CELL_DAMAGED, CELL_SCORCHED_WALL,
    CELL_SECRET_WALL, CELL_GATE, CELL_BORDER
} from "./constants.js";

export function carveCircleWorld(map, wx, wy, rad) {
    const minC = Math.max(1, Math.floor((wx - rad + map.arenaW) / map.cellSize));
    const maxC = Math.min(map.cols - 2, Math.ceil((wx + rad + map.arenaW) / map.cellSize));
    const minR = Math.max(1, Math.floor((wy - rad + map.arenaH) / map.cellSize));
    const maxR = Math.min(map.rows - 2, Math.ceil((wy + rad + map.arenaH) / map.cellSize));
    for (let r = minR; r <= maxR; r++) {
        for (let c = minC; c <= maxC; c++) {
            const p = map.cellToWorld(c, r);
            if (Math.hypot(p.x - wx, p.y - wy) <= rad) {
                const i = map.idx(c, r);
                if (map.grid[i] !== CELL_BORDER) {
                    map.grid[i] = CELL_EMPTY;
                    map.hp[i] = 0;
                }
            }
        }
    }
}

export function ensureConnectivity(map, startWx, startWy) {
    const start = map.worldToCell(startWx, startWy);
    const visited = new Uint8Array(map.cols * map.rows);
    const queue = [];
    const sIdx = map.idx(start.c, start.r);
    if (!map.isSolidCell(start.c, start.r)) {
        visited[sIdx] = 1;
        queue.push(start.c, start.r);
    }
    let head = 0;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    while (head < queue.length) {
        const c = queue[head++], r = queue[head++];
        for (const [dc, dr] of dirs) {
            const nc = c + dc, nr = r + dr;
            if (!map.inBounds(nc, nr)) continue;
            const ni = map.idx(nc, nr);
            if (!visited[ni] && !map.isSolidCell(nc, nr)) {
                visited[ni] = 1;
                queue.push(nc, nr);
            }
        }
    }
    for (let r = 1; r < map.rows - 1; r++) {
        for (let c = 1; c < map.cols - 1; c++) {
            const i = map.idx(c, r);
            if (map.grid[i] === CELL_EMPTY && !visited[i]) {
                map.grid[i] = CELL_WALL;
                map.hp[i] = 2;
            }
        }
    }
}

export function isClearCircle(map, wx, wy, clearance = 36) {
    const pad = clearance;
    if (Math.abs(wx) > map.arenaW - pad - 10 || Math.abs(wy) > map.arenaH - pad - 10) return false;
    const minC = Math.max(0, Math.floor((wx - pad + map.arenaW) / map.cellSize));
    const maxC = Math.min(map.cols - 1, Math.floor((wx + pad + map.arenaW) / map.cellSize));
    const minR = Math.max(0, Math.floor((wy - pad + map.arenaH) / map.cellSize));
    const maxR = Math.min(map.rows - 1, Math.floor((wy + pad + map.arenaH) / map.cellSize));
    for (let r = minR; r <= maxR; r++) {
        for (let c = minC; c <= maxC; c++) {
            if (map.isSolidCell(c, r)) return false;
        }
    }
    return true;
}

export function findNearestClearSpot(map, wx, wy, clearance = 38) {
    if (map.isClearCircle(wx, wy, clearance)) return { x: wx, y: wy };
    for (let dist = 24; dist <= 320; dist += 24) {
        for (let k = 0; k < 12; k++) {
            const a = (Math.PI * 2 * k) / 12;
            const tx = Math.max(-map.arenaW + clearance + 16, Math.min(map.arenaW - clearance - 16, wx + Math.cos(a) * dist));
            const ty = Math.max(-map.arenaH + clearance + 16, Math.min(map.arenaH - clearance - 16, wy + Math.sin(a) * dist));
            if (map.isClearCircle(tx, ty, clearance)) return { x: tx, y: ty };
        }
    }
    return { x: 0, y: 0 };
}

export function findRandomClearSpot(map, clearance = 42, avoidX = 0, avoidY = 0, minDist = 170) {
    for (let tries = 0; tries < 80; tries++) {
        const x = (Math.random() - 0.5) * (map.arenaW * 2 - clearance * 3);
        const y = (Math.random() - 0.5) * (map.arenaH * 2 - clearance * 3);
        if (Math.hypot(x - avoidX, y - avoidY) < minDist) continue;
        if (map.isClearCircle(x, y, clearance)) return { x, y };
    }
    return map.findNearestClearSpot(0, -100, clearance);
}

export function findClearSpotInRect(map, x0, y0, x1, y1, clearance = 38, avoidX = null, avoidY = null, minDist = 135) {
    const minX = x0 + clearance + 10, maxX = x1 - clearance - 10;
    const minY = y0 + clearance + 10, maxY = y1 - clearance - 10;
    if (maxX > minX && maxY > minY) {
        for (let tries = 0; tries < 75; tries++) {
            const tx = minX + Math.random() * (maxX - minX);
            const ty = minY + Math.random() * (maxY - minY);
            if (avoidX !== null && Math.hypot(tx - avoidX, ty - avoidY) < minDist) continue;
            if (map.isClearCircle(tx, ty, clearance)) return { x: tx, y: ty };
        }
    }
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    return map.findNearestClearSpot(cx, cy, Math.max(24, clearance - 8));
}

export function setRectBarrier(map, x0, y0, x1, y1, closed = true) {
    const minX = Math.min(x0, x1), maxX = Math.max(x0, x1);
    const minY = Math.min(y0, y1), maxY = Math.max(y0, y1);
    const c0 = Math.max(1, Math.floor((minX + map.arenaW) / map.cellSize));
    const c1 = Math.min(map.cols - 2, Math.ceil((maxX + map.arenaW) / map.cellSize) - 1);
    const r0 = Math.max(1, Math.floor((minY + map.arenaH) / map.cellSize));
    const r1 = Math.min(map.rows - 2, Math.ceil((maxY + map.arenaH) / map.cellSize) - 1);
    for (let r = r0; r <= r1; r++) {
        for (let c = c0; c <= c1; c++) {
            const i = map.idx(c, r);
            if (closed) {
                if (map.grid[i] === CELL_EMPTY) {
                    map.grid[i] = CELL_GATE;
                    map.hp[i] = 255;
                }
            } else if (map.grid[i] === CELL_GATE) {
                map.grid[i] = CELL_EMPTY;
                map.hp[i] = 0;
            }
        }
    }
    for (let r = Math.max(0, r0 - 1); r <= Math.min(map.rows - 1, r1 + 1); r++) {
        for (let c = Math.max(0, c0 - 1); c <= Math.min(map.cols - 1, c1 + 1); c++) {
            map.paintCell(c, r);
        }
    }
}

export function resolveCircleCollision(map, entity, radius = 14) {
    entity.x = Math.max(-map.arenaW + radius + map.cellSize, Math.min(map.arenaW - radius - map.cellSize, entity.x));
    entity.y = Math.max(-map.arenaH + radius + map.cellSize, Math.min(map.arenaH - radius - map.cellSize, entity.y));

    const minC = Math.max(0, Math.floor((entity.x - radius - 2 + map.arenaW) / map.cellSize));
    const maxC = Math.min(map.cols - 1, Math.floor((entity.x + radius + 2 + map.arenaW) / map.cellSize));
    const minR = Math.max(0, Math.floor((entity.y - radius - 2 + map.arenaH) / map.cellSize));
    const maxR = Math.min(map.rows - 1, Math.floor((entity.y + radius + 2 + map.arenaH) / map.cellSize));

    const half = map.cellSize * 0.5;
    for (let r = minR; r <= maxR; r++) {
        for (let c = minC; c <= maxC; c++) {
            if (!map.isSolidCell(c, r)) continue;
            const cx = -map.arenaW + (c + 0.5) * map.cellSize;
            const cy = -map.arenaH + (r + 0.5) * map.cellSize;
            const nearestX = Math.max(cx - half, Math.min(entity.x, cx + half));
            const nearestY = Math.max(cy - half, Math.min(entity.y, cy + half));
            const dx = entity.x - nearestX;
            const dy = entity.y - nearestY;
            const d2 = dx * dx + dy * dy;
            if (d2 < radius * radius) {
                const d = Math.sqrt(d2);
                if (d > 0.001) {
                    const push = radius - d;
                    entity.x += (dx / d) * push;
                    entity.y += (dy / d) * push;
                } else {
                    const ox = entity.x - cx, oy = entity.y - cy;
                    if (Math.abs(ox) > Math.abs(oy)) entity.x += ox >= 0 ? radius : -radius;
                    else entity.y += oy >= 0 ? radius : -radius;
                }
            }
        }
    }
}

export function hasLineOfSight(map, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1;
    const dist = Math.hypot(dx, dy);
    if (dist < 4) return true;
    const step = map.cellSize * 0.65;
    const steps = Math.ceil(dist / step);
    const sx = dx / steps, sy = dy / steps;
    let x = x1 + sx, y = y1 + sy;
    for (let i = 1; i < steps; i++) {
        if (map.isSolidWorld(x, y)) return false;
        x += sx; y += sy;
    }
    return true;
}

export function damageRadius(map, wx, wy, rad = 16, dmg = 1, scorchExtra = 14) {
    let destroyed = 0;
    const totalR = rad + scorchExtra;
    const minC = Math.max(1, Math.floor((wx - totalR + map.arenaW) / map.cellSize));
    const maxC = Math.min(map.cols - 2, Math.ceil((wx + totalR + map.arenaW) / map.cellSize));
    const minR = Math.max(1, Math.floor((wy - totalR + map.arenaH) / map.cellSize));
    const maxR = Math.min(map.rows - 2, Math.ceil((wy + totalR + map.arenaH) / map.cellSize));

    for (let r = minR; r <= maxR; r++) {
        for (let c = minC; c <= maxC; c++) {
            const i = map.idx(c, r);
            const v = map.grid[i];
            if (v === CELL_BORDER) continue;
            const p = map.cellToWorld(c, r);
            const d = Math.hypot(p.x - wx, p.y - wy);

            if (d <= rad && (v === CELL_WALL || v === CELL_DAMAGED || v === CELL_SCORCHED_WALL || v === CELL_SECRET_WALL)) {
                if (map.hp[i] <= dmg) {
                    map.grid[i] = CELL_EMPTY;
                    map.hp[i] = 0;
                    destroyed++;
                    map.paintCell(c, r);
                } else {
                    map.hp[i] -= dmg;
                    if (v !== CELL_SECRET_WALL) map.grid[i] = CELL_DAMAGED;
                    map.paintCell(c, r);
                }
            } else if (d <= totalR && (v === CELL_WALL || v === CELL_DAMAGED)) {
                map.grid[i] = CELL_SCORCHED_WALL;
                map.paintCell(c, r);
            }
        }
    }
    return destroyed;
}

export function carveBeamLine(map, x1, y1, x2, y2, halfWidth = 18) {
    const dx = x2 - x1, dy = y2 - y1;
    const dist = Math.hypot(dx, dy);
    if (dist < 1) return { destroyed: 0, brokenLamps: [] };
    const steps = Math.ceil(dist / (map.cellSize * 0.7));
    const sx = dx / steps, sy = dy / steps;
    let destroyed = 0;
    const brokenLamps = [];
    let x = x1, y = y1;
    for (let i = 0; i <= steps; i++) {
        destroyed += map.damageRadius(x, y, halfWidth, 99, 15);
        brokenLamps.push(...map.checkBrokenLamps(x, y, halfWidth));
        x += sx; y += sy;
    }
    return { destroyed, brokenLamps };
}
