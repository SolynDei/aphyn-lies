// Soul Knight-Inspired Semi-Open World Dungeon Generator
// Hierarchy: 3 Zonas -> 5 Niveles por Zona -> 10 a 14 Habitaciones + Canales Largos
// Room Rules:
//   - 100% Chessboard-aligned geometry (CHESS_TILE = 64px, cellSize = 16px -> 4×4 exact voxel cells per tile!)
//   - EXACTLY 2 distinct Peaceful Rooms per Level chosen randomly from:
//     shop (UNIDAD-M3R boutique), saphy_room (Saphyniel's private salon if Locator owned),
//     greenhouse (broken subterranean greenhouse with Seeds/Flowers), treasure (chest),
//     lore_rest (cozy rest quarters), lore_servers (magnetic tape server room).
//   - Optional Challenge Monolith Arena (~50% chance per level): large arena that stays peaceful on entry
//     and ONLY locks gates + spawns intense elite/miniboss waves AFTER claiming its central reward!
//   - ZERO side gaps around Lockdown Gates & 64×64 pixel-aligned Spike Traps.

import { VoxelMap, CELL_EMPTY, CELL_WALL, CELL_BORDER } from "../engine/voxel-map.js";
import { buildPasilloShopStock } from "../data/catalog.js";
import { REST_ROOM_LORE_ENTRIES } from "../dialogue/messages/rest-quarters.js";

export const MAX_ZONES = 3;
export const MAX_LEVELS_PER_ZONE = 5;

export const CHESS_TILE = 64;
export const DUNGEON_CELL = 16; // Exact 1/4 of CHESS_TILE -> pixel-perfect wall, pillar, gate & trap alignment!
export const DUNGEON_W = 3200;  // 50 * 64 (cols = 400 -> accommodates spacious 5×5 multi-room levels!)
export const DUNGEON_H = 2560;  // 40 * 64 (rows = 320)

const GRID_COLS = 5;
const GRID_ROWS = 5;
const PITCH_X = 1280;           // 20 * 64 -> 384px..576px channels between rooms!
const PITCH_Y = 1024;           // 16 * 64 -> 384px..512px channels between rooms!
const CHANNEL_HALF_W = 64;      // 128px = 2 exact chess tiles wide!

const COMBAT_HALF_W = 448;      // 896px = 14 chess tiles (Combat, Miniboss & Monolith Arenas!)
const COMBAT_HALF_H = 320;      // 640px = 10 chess tiles
const UTIL_HALF_W = 256;        // 512px = 8 chess tiles (Peaceful, Start & Stairs rooms)
const UTIL_HALF_H = 192;        // 384px = 6 chess tiles

export const PEACEFUL_ROOM_TYPES = [
    "shop",
    "saphy_room",
    "greenhouse",
    "treasure",
    "lore_rest",
    "lore_servers"
];

const DIRS = [
    { key: "N", dx: 0, dy: -1, opp: "S" },
    { key: "S", dx: 0, dy: 1,  opp: "N" },
    { key: "E", dx: 1, dy: 0,  opp: "W" },
    { key: "W", dx: -1, dy: 0, opp: "E" }
];

function slotCenter(gx, gy) {
    return {
        cx: Math.round((gx - (GRID_COLS - 1) * 0.5) * PITCH_X),
        cy: Math.round((gy - (GRID_ROWS - 1) * 0.5) * PITCH_Y)
    };
}

export function snapToChessTileCenter(x, y) {
    return {
        x: Math.floor(x / CHESS_TILE) * CHESS_TILE + CHESS_TILE * 0.5,
        y: Math.floor(y / CHESS_TILE) * CHESS_TILE + CHESS_TILE * 0.5
    };
}

function isLargeArenaType(type) {
    return type === "combat" || type === "miniboss" || type === "monolith";
}

function isInitiallyClearedType(type) {
    // Monolith starts peaceful (cleared: true) and ONLY triggers combat after claiming its reward!
    return type !== "combat" && type !== "miniboss";
}

function pickTwoPeacefulRooms(hasLocator, prevTypes = []) {
    const pool = PEACEFUL_ROOM_TYPES.filter((t) => t !== "saphy_room" || hasLocator);
    const prevSet = new Set(Array.isArray(prevTypes) ? prevTypes : []);

    // Weight fresh room types slightly higher so consecutive levels feel varied and surprising!
    const weighted = pool.map((type) => ({
        type,
        score: Math.random() + (prevSet.has(type) ? 0.55 : 0)
    }));
    weighted.sort((a, b) => a.score - b.score);
    return weighted.slice(0, 2).map((w) => w.type);
}

function buildDungeonGraph(combatCount, peacefulPair, includeMonolith) {
    const totalTarget = 1 + combatCount + 1 + 1 + peacefulPair.length + (includeMonolith ? 1 : 0);

    for (let attempt = 0; attempt < 90; attempt++) {
        const occupied = new Map();
        const keyOf = (x, y) => `${x},${y}`;
        const inGrid = (x, y) => x >= 0 && y >= 0 && x < GRID_COLS && y < GRID_ROWS;

        const freeNeighbors = (x, y) => DIRS
            .map((d) => ({ ...d, nx: x + d.dx, ny: y + d.dy }))
            .filter((n) => inGrid(n.nx, n.ny) && !occupied.has(keyOf(n.nx, n.ny)))
            .sort(() => Math.random() - 0.5);

        const rooms = [];
        const addNode = (gx, gy, type) => {
            const { cx, cy } = slotCenter(gx, gy);
            const isLarge = isLargeArenaType(type);
            const node = {
                id: rooms.length,
                gx, gy, cx, cy,
                type,
                halfW: isLarge ? COMBAT_HALF_W : UTIL_HALF_W,
                halfH: isLarge ? COMBAT_HALF_H : UTIL_HALF_H,
                shapeVariant: (rooms.length + ((Math.random() * 4) | 0)) % 4,
                neighbors: {}, // dirKey -> neighborRoomId
                gates: [],
                visited: type === "start",
                discovered: type === "start",
                cleared: isInitiallyClearedType(type),
                activeLockdown: false,
                monolithState: type === "monolith" ? "idle" : null, // "idle" | "active" | "cleared"
                hasSaphy: false,
                wave: 0,
                maxWaves: type === "miniboss" ? 1 : (type === "monolith" ? 2 : 2)
            };
            rooms.push(node);
            occupied.set(keyOf(gx, gy), node);
            return node;
        };

        const link = (a, dirKey, oppKey, b) => {
            a.neighbors[dirKey] = b.id;
            b.neighbors[oppKey] = a.id;
        };

        // 1. Start near center of the 5×5 grid so branches sprawl naturally in all directions!
        const startX = 1 + ((Math.random() * 3) | 0);
        const startY = 2 + (Math.random() < 0.5 ? 0 : 1);
        const startNode = addNode(startX, startY, "start");

        // 2. Spine path: Start -> (3 or 4) Combat Rooms -> Miniboss
        const spineCombat = Math.min(combatCount, combatCount >= 7 ? 4 : 3);
        let cur = startNode;
        let ok = true;
        const branchPool = [startNode];

        for (let s = 1; s <= spineCombat + 1; s++) {
            const cands = freeNeighbors(cur.gx, cur.gy);
            if (!cands.length) { ok = false; break; }
            const pick = cands[0];
            const isMb = (s === spineCombat + 1);
            const next = addNode(pick.nx, pick.ny, isMb ? "miniboss" : "combat");
            link(cur, pick.key, pick.opp, next);
            if (!isMb) branchPool.push(next);
            cur = next;
        }
        if (!ok) continue;

        const minibossNode = cur;

        // 3. Stairs Room MUST attach exclusively after Miniboss (degree 1)!
        const stairCands = freeNeighbors(minibossNode.gx, minibossNode.gy);
        if (!stairCands.length) continue;
        const sPick = stairCands[0];
        const stairsNode = addNode(sPick.nx, sPick.ny, "stairs");
        link(minibossNode, sPick.key, sPick.opp, stairsNode);

        // 4. Attach remaining Combat Rooms first (so side branches feel organic), then 2 Peaceful Rooms + optional Monolith!
        const extraCombat = Math.max(0, combatCount - spineCombat);
        const sideQueue = [];
        for (let i = 0; i < extraCombat; i++) sideQueue.push("combat");
        for (const pType of peacefulPair) sideQueue.push(pType);
        if (includeMonolith) sideQueue.push("monolith");

        for (const nextType of sideQueue) {
            const shuffledParents = [...branchPool].sort(() => Math.random() - 0.5);
            let placed = false;
            for (const p of shuffledParents) {
                // Keep peaceful/monolith rooms mostly off combat rooms (not crowding start if avoidable)
                if (nextType !== "combat" && p.type === "start" && shuffledParents.length > 2 && Math.random() < 0.65) continue;
                const cands = freeNeighbors(p.gx, p.gy);
                if (!cands.length) continue;
                const pick = cands[0];
                const child = addNode(pick.nx, pick.ny, nextType);
                link(p, pick.key, pick.opp, child);
                if (nextType === "combat") branchPool.push(child);
                placed = true;
                break;
            }
            if (!placed) {
                // Retry allowing startNode too before failing attempt
                for (const p of shuffledParents) {
                    const cands = freeNeighbors(p.gx, p.gy);
                    if (!cands.length) continue;
                    const pick = cands[0];
                    const child = addNode(pick.nx, pick.ny, nextType);
                    link(p, pick.key, pick.opp, child);
                    if (nextType === "combat") branchPool.push(child);
                    placed = true;
                    break;
                }
            }
            if (!placed) { ok = false; break; }
        }

        if (ok && rooms.length === totalTarget) {
            return { rooms, startNode, minibossNode, stairsNode };
        }
    }

    // Deterministic fail-safe 10-room layout on 5×5 grid
    const fallback = [];
    const mk = (id, gx, gy, type) => {
        const { cx, cy } = slotCenter(gx, gy);
        const big = isLargeArenaType(type);
        return {
            id, gx, gy, cx, cy, type,
            halfW: big ? COMBAT_HALF_W : UTIL_HALF_W,
            halfH: big ? COMBAT_HALF_H : UTIL_HALF_H,
            shapeVariant: id % 4, neighbors: {}, gates: [],
            visited: type === "start", discovered: type === "start",
            cleared: isInitiallyClearedType(type),
            activeLockdown: false,
            monolithState: type === "monolith" ? "idle" : null,
            hasSaphy: false,
            wave: 0, maxWaves: type === "miniboss" ? 1 : 2
        };
    };
    fallback.push(
        mk(0, 2, 3, "start"),
        mk(1, 2, 2, "combat"),
        mk(2, 1, 2, "combat"),
        mk(3, 3, 2, "combat"),
        mk(4, 2, 1, "combat"),
        mk(5, 1, 1, "combat"),
        mk(6, 2, 0, "miniboss"),
        mk(7, 3, 0, "stairs"),
        mk(8, 0, 2, peacefulPair[0] || "shop"),
        mk(9, 4, 2, peacefulPair[1] || "greenhouse")
    );
    const conn = (a, dk, ok2, b) => { fallback[a].neighbors[dk] = b; fallback[b].neighbors[ok2] = a; };
    conn(0, "N", "S", 1); conn(1, "W", "E", 2); conn(1, "E", "W", 3);
    conn(1, "N", "S", 4); conn(4, "W", "E", 5); conn(4, "N", "S", 6);
    conn(6, "E", "W", 7); conn(2, "W", "E", 8); conn(3, "E", "W", 9);
    if (includeMonolith) {
        fallback.push(mk(10, 3, 1, "monolith"));
        conn(4, "E", "W", 10);
    }
    return { rooms: fallback, startNode: fallback[0], minibossNode: fallback[6], stairsNode: fallback[7] };
}

export function generateZoneDungeon(g, zone = 1, level = 1) {
    const lv = Math.max(1, Math.min(MAX_LEVELS_PER_ZONE, level || 1));
    const hasLocator = Boolean(g.save.refugioQuest?.locatorGiven);

    // More combat rooms per level (5..8 combat rooms + Start + 2 Peaceful + Miniboss + Stairs + optional Monolith = 10..14 rooms!)
    const combatCounts = [5, 6, 6, 7, 8];
    const combatCount = combatCounts[lv - 1] || 6;

    // Rule 6: Strictly 2 peaceful rooms per level, varied from pool; Monolith spawns randomly (~50%)!
    const prevPeaceful = g.run?.lastPeacefulTypes || [];
    const peacefulPair = pickTwoPeacefulRooms(hasLocator, prevPeaceful);
    if (g.run) g.run.lastPeacefulTypes = [...peacefulPair];

    const includeMonolith = Math.random() < 0.52;
    const graph = buildDungeonGraph(combatCount, peacefulPair, includeMonolith);

    const vm = new VoxelMap(DUNGEON_W, DUNGEON_H, DUNGEON_CELL);
    vm.grid.fill(CELL_BORDER);
    vm.hp.fill(255);
    vm.explored.fill(0);
    vm.lamps = [];
    vm.theme = zone === 1 ? "chess" : "bunker";
    vm.isDungeon = true;

    const carveRectExact = (x0, y0, x1, y1) => {
        const minX = Math.min(x0, x1), maxX = Math.max(x0, x1);
        const minY = Math.min(y0, y1), maxY = Math.max(y0, y1);
        const c0 = Math.max(2, Math.floor((minX + vm.arenaW) / vm.cellSize));
        const c1 = Math.min(vm.cols - 3, Math.ceil((maxX + vm.arenaW) / vm.cellSize) - 1);
        const r0 = Math.max(2, Math.floor((minY + vm.arenaH) / vm.cellSize));
        const r1 = Math.min(vm.rows - 3, Math.ceil((maxY + vm.arenaH) / vm.cellSize) - 1);
        for (let r = r0; r <= r1; r++) {
            for (let c = c0; c <= c1; c++) {
                vm.setCellRaw(c, r, CELL_EMPTY, 0);
            }
        }
    };

    const carveWorldShape = (cx, cy, hw, hh, variant = 0, isUtility = false, roomType = "combat") => {
        const c0 = Math.max(2, Math.floor((cx - hw + vm.arenaW) / vm.cellSize));
        const c1 = Math.min(vm.cols - 3, Math.ceil((cx + hw + vm.arenaW) / vm.cellSize) - 1);
        const r0 = Math.max(2, Math.floor((cy - hh + vm.arenaH) / vm.cellSize));
        const r1 = Math.min(vm.rows - 3, Math.ceil((cy + hh + vm.arenaH) / vm.cellSize) - 1);

        // Bespoke room silhouettes: cozy rooms have clean gentle bevels (32-48px) for crisp Refugio-style interiors!
        let bev = 64;
        if (roomType === "monolith") bev = 112;
        else if (roomType === "greenhouse") bev = 80;
        else if (isUtility) bev = 32;
        else bev = variant === 0 ? 96 : (variant === 2 ? 64 : 32);

        for (let r = r0; r <= r1; r++) {
            for (let c = c0; c <= c1; c++) {
                const p = vm.cellToWorld(c, r);
                const lx = Math.abs(p.x - cx), ly = Math.abs(p.y - cy);
                if (!isUtility && roomType !== "monolith" && variant === 1 && lx > hw - 96 && ly > hh - 96) continue;
                const edgeDx = hw - lx, edgeDy = hh - ly;
                if (edgeDx + edgeDy < bev) continue;
                vm.setCellRaw(c, r, CELL_EMPTY, 0);
            }
        }
    };

    // 1. Carve all rooms
    for (const rm of graph.rooms) {
        const isUtil = !isLargeArenaType(rm.type);
        carveWorldShape(rm.cx, rm.cy, rm.halfW, rm.halfH, rm.shapeVariant, isUtil, rm.type);
    }

    // 2. Carve Connecting Channels (128px wide = 2 chess tiles) & register AIRTIGHT doorway gates!
    const channels = [];
    const seenPairs = new Set();
    for (const rm of graph.rooms) {
        for (const [dirKey, nbId] of Object.entries(rm.neighbors)) {
            const nb = graph.rooms[nbId];
            if (!nb) continue;
            const pairKey = rm.id < nb.id ? `${rm.id}-${nb.id}` : `${nb.id}-${rm.id}`;
            if (!seenPairs.has(pairKey)) {
                seenPairs.add(pairKey);
                if (rm.gx === nb.gx) {
                    const yA = Math.min(rm.cy, nb.cy), yB = Math.max(rm.cy, nb.cy);
                    carveRectExact(rm.cx - CHANNEL_HALF_W, yA, rm.cx + CHANNEL_HALF_W, yB);
                    channels.push({ x0: rm.cx - CHANNEL_HALF_W, y0: yA, x1: rm.cx + CHANNEL_HALF_W, y1: yB, horiz: false, a: rm.id, b: nb.id });
                } else {
                    const xA = Math.min(rm.cx, nb.cx), xB = Math.max(rm.cx, nb.cx);
                    carveRectExact(xA, rm.cy - CHANNEL_HALF_W, xB, rm.cy + CHANNEL_HALF_W);
                    channels.push({ x0: xA, y0: rm.cy - CHANNEL_HALF_W, x1: xB, y1: rm.cy + CHANNEL_HALF_W, horiz: true, a: rm.id, b: nb.id });
                }
            }

            // Register AIRTIGHT Lockdown Gates on Combat, Miniboss AND Monolith rooms!
            if (isLargeArenaType(rm.type)) {
                const isStairsExit = (rm.type === "miniboss" && nb.type === "stairs");
                let gx0, gy0, gx1, gy1, horiz = false;
                const gateSpan = CHANNEL_HALF_W + 32;
                if (dirKey === "N") {
                    horiz = true;
                    gx0 = rm.cx - gateSpan; gx1 = rm.cx + gateSpan;
                    gy0 = rm.cy - rm.halfH - 64; gy1 = rm.cy - rm.halfH - 32;
                } else if (dirKey === "S") {
                    horiz = true;
                    gx0 = rm.cx - gateSpan; gx1 = rm.cx + gateSpan;
                    gy0 = rm.cy + rm.halfH + 32; gy1 = rm.cy + rm.halfH + 64;
                } else if (dirKey === "W") {
                    horiz = false;
                    gx0 = rm.cx - rm.halfW - 64; gx1 = rm.cx - rm.halfW - 32;
                    gy0 = rm.cy - gateSpan; gy1 = rm.cy + gateSpan;
                } else {
                    horiz = false;
                    gx0 = rm.cx + rm.halfW + 32; gx1 = rm.cx + rm.halfW + 64;
                    gy0 = rm.cy - gateSpan; gy1 = rm.cy + gateSpan;
                }
                rm.gates.push({
                    dirKey, neighborId: nbId,
                    x0: gx0, y0: gy0, x1: gx1, y1: gy1,
                    cx: (gx0 + gx1) * 0.5, cy: (gy0 + gy1) * 0.5,
                    horiz, isStairsExit, closed: false
                });
            }
        }
    }

    // 3. Furnish Combat, Miniboss, Monolith & Cozy Peaceful rooms
    const placeChessPillar = (tileCenterX, tileCenterY, halfTilesX = 0.5, halfTilesY = 0.5) => {
        const hw = halfTilesX * CHESS_TILE;
        const hh = halfTilesY * CHESS_TILE;
        const c0 = Math.floor((tileCenterX - hw + vm.arenaW) / vm.cellSize);
        const c1 = Math.ceil((tileCenterX + hw + vm.arenaW) / vm.cellSize) - 1;
        const r0 = Math.floor((tileCenterY - hh + vm.arenaH) / vm.cellSize);
        const r1 = Math.ceil((tileCenterY + hh + vm.arenaH) / vm.cellSize) - 1;
        for (let r = r0; r <= r1; r++) {
            for (let c = c0; c <= c1; c++) {
                if (!vm.inBounds(c, r) || vm.grid[vm.idx(c, r)] !== CELL_EMPTY) continue;
                vm.setCellRaw(c, r, CELL_WALL, 2);
            }
        }
    };

    const pickAlignedTrapTile = (rm, usedList) => {
        const minTx = Math.floor((rm.cx - rm.halfW + CHESS_TILE * 1.5) / CHESS_TILE);
        const maxTx = Math.floor((rm.cx + rm.halfW - CHESS_TILE * 2.5) / CHESS_TILE);
        const minTy = Math.floor((rm.cy - rm.halfH + CHESS_TILE * 1.5) / CHESS_TILE);
        const maxTy = Math.floor((rm.cy + rm.halfH - CHESS_TILE * 2.5) / CHESS_TILE);

        for (let tries = 0; tries < 70; tries++) {
            const tx = minTx + Math.floor(Math.random() * Math.max(1, maxTx - minTx + 1));
            const ty = minTy + Math.floor(Math.random() * Math.max(1, maxTy - minTy + 1));
            const wx = tx * CHESS_TILE + CHESS_TILE * 0.5;
            const wy = ty * CHESS_TILE + CHESS_TILE * 0.5;
            if (Math.abs(wx - rm.cx) < CHESS_TILE && Math.abs(wy - rm.cy) > rm.halfH - CHESS_TILE * 2.5) continue;
            if (Math.abs(wy - rm.cy) < CHESS_TILE && Math.abs(wx - rm.cx) > rm.halfW - CHESS_TILE * 2.5) continue;
            if (!vm.isClearCircle(wx, wy, 30)) continue;
            if (usedList.some((u) => Math.hypot(u.x - wx, u.y - wy) < 110)) continue;
            return { x: wx, y: wy };
        }
        return null;
    };

    g.roomProps = [];
    vm.secretAlcove = null;

    for (const rm of graph.rooms) {
        if (rm.type === "combat") {
            const pat = rm.shapeVariant % 4;
            const lampAnchors = [];
            if (pat === 0) {
                for (const sx of [-224, 224]) {
                    for (const sy of [-160, 160]) placeChessPillar(rm.cx + sx, rm.cy + sy, 0.5, 0.5);
                }
                lampAnchors.push([rm.cx - 224, rm.cy - 160, 1, 0], [rm.cx + 224, rm.cy + 160, -1, 0]);
            } else if (pat === 1) {
                placeChessPillar(rm.cx - 224, rm.cy, 0.5, 1.0);
                placeChessPillar(rm.cx + 224, rm.cy, 0.5, 1.0);
                placeChessPillar(rm.cx, rm.cy - 160, 1.0, 0.5);
                placeChessPillar(rm.cx, rm.cy + 160, 1.0, 0.5);
                lampAnchors.push([rm.cx - 224, rm.cy, 1, 0], [rm.cx + 224, rm.cy, -1, 0]);
            } else if (pat === 2) {
                placeChessPillar(rm.cx, rm.cy, 1.0, 1.0);
                for (const sx of [-288, 288]) {
                    for (const sy of [-160, 160]) placeChessPillar(rm.cx + sx, rm.cy + sy, 0.5, 0.5);
                }
                lampAnchors.push([rm.cx, rm.cy, 0, -1], [rm.cx, rm.cy, 0, 1]);
            } else {
                placeChessPillar(rm.cx - 224, rm.cy - 160, 1.0, 0.5);
                placeChessPillar(rm.cx + 224, rm.cy + 160, 1.0, 0.5);
                placeChessPillar(rm.cx + 224, rm.cy - 160, 0.5, 0.5);
                placeChessPillar(rm.cx - 224, rm.cy + 160, 0.5, 0.5);
                lampAnchors.push([rm.cx - 224, rm.cy - 160, 0, 1], [rm.cx + 224, rm.cy + 160, 0, -1]);
            }

            for (let li = 0; li < lampAnchors.length; li++) {
                const [px, py, nx, ny] = lampAnchors[li];
                const edgeX = px + nx * 38, edgeY = py + ny * 38;
                const anc = vm.worldToCell(px + nx * 20, py + ny * 20);
                vm.lamps.push({
                    anchorC: anc.c, anchorR: anc.r,
                    x: edgeX, y: edgeY, nx, ny,
                    radius: 132, flickerPhase: rm.id + li * 2.1, broken: false
                });
            }

            const usedProps = [];
            const barrelCount = 2 + (rm.id % 2);
            for (let bi = 0; bi < barrelCount; bi++) {
                const bSpot = vm.findClearSpotInRect(
                    rm.cx - rm.halfW + 84, rm.cy - rm.halfH + 84,
                    rm.cx + rm.halfW - 84, rm.cy + rm.halfH - 84,
                    28, usedProps[0]?.x ?? null, usedProps[0]?.y ?? null, 150
                );
                if (bSpot && !usedProps.some((u) => Math.hypot(u.x - bSpot.x, u.y - bSpot.y) < 95)) {
                    g.roomProps.push({ kind: "barrel", roomId: rm.id, x: bSpot.x, y: bSpot.y, radius: 15, hp: 36, maxHp: 36, hitFlash: 0, fuseTimer: 0, exploded: false });
                    usedProps.push(bSpot);
                }
            }

            const trapCount = 2 + (lv >= 3 ? 1 : 0);
            for (let ti = 0; ti < trapCount; ti++) {
                const tSpot = pickAlignedTrapTile(rm, usedProps);
                if (tSpot) {
                    g.roomProps.push({
                        kind: "trap", roomId: rm.id,
                        x: tSpot.x, y: tSpot.y, radius: CHESS_TILE * 0.5,
                        state: "idle", timer: 1.5 + ti * 1.1, hitCooldown: 0
                    });
                    usedProps.push(tSpot);
                }
            }
        } else if (rm.type === "miniboss") {
            for (const sx of [-224, 224]) {
                for (const sy of [-160, 160]) placeChessPillar(rm.cx + sx, rm.cy + sy, 0.5, 0.5);
            }
            const usedMb = [];
            for (let ti = 0; ti < 2; ti++) {
                const tSpot = pickAlignedTrapTile(rm, usedMb);
                if (tSpot) {
                    g.roomProps.push({
                        kind: "trap", roomId: rm.id,
                        x: tSpot.x, y: tSpot.y, radius: CHESS_TILE * 0.5,
                        state: "idle", timer: 1.8 + ti * 1.2, hitCooldown: 0
                    });
                    usedMb.push(tSpot);
                }
            }
            const aL = vm.worldToCell(rm.cx - 224, rm.cy - 160);
            const aR = vm.worldToCell(rm.cx + 224, rm.cy + 160);
            vm.lamps.push(
                { anchorC: aL.c, anchorR: aL.r, x: rm.cx - 186, y: rm.cy - 160, nx: 1, ny: 0, radius: 145, flickerPhase: 0.5, broken: false },
                { anchorC: aR.c, anchorR: aR.r, x: rm.cx + 186, y: rm.cy + 160, nx: -1, ny: 0, radius: 145, flickerPhase: 2.2, broken: false }
            );
        } else if (rm.type === "monolith") {
            // Grand Monolith Challenge Arena: 4 wide corner marble pillars framing the central ritual dais!
            for (const sx of [-288, 288]) {
                for (const sy of [-160, 160]) placeChessPillar(rm.cx + sx, rm.cy + sy, 0.5, 0.5);
            }
            // Central eerie ambient illumination around the Monolith + 2 pillar sconces
            vm.lamps.push(
                { anchorC: 1, anchorR: 1, x: rm.cx, y: rm.cy, nx: 0, ny: 1, radius: 225, flickerPhase: rm.id * 1.3, broken: false }
            );
            const aL = vm.worldToCell(rm.cx - 288, rm.cy - 160);
            const aR = vm.worldToCell(rm.cx + 288, rm.cy + 160);
            vm.lamps.push(
                { anchorC: aL.c, anchorR: aL.r, x: rm.cx - 250, y: rm.cy - 160, nx: 1, ny: 0, radius: 130, flickerPhase: 0.9, broken: false },
                { anchorC: aR.c, anchorR: aR.r, x: rm.cx + 250, y: rm.cy + 160, nx: -1, ny: 0, radius: 130, flickerPhase: 2.7, broken: false }
            );
        } else {
            // Cozy, well-lit ambient lamps for Peaceful, Lore, Start & Stairs rooms so interiors shine!
            const cozyR = (rm.type === "shop" || rm.type === "saphy_room" || rm.type === "lore_rest" || rm.type === "lore_servers") ? 330 : 285;
            vm.lamps.push({
                anchorC: 1, anchorR: 1, roomId: rm.id, x: rm.cx, y: rm.cy, nx: 0, ny: 1,
                radius: cozyR, flickerPhase: rm.id * 0.7, broken: false
            });
            if (rm.type === "shop" || rm.type === "lore_rest") {
                vm.lamps.push(
                    { anchorC: 1, anchorR: 1, roomId: rm.id, x: rm.cx - 140, y: rm.cy - 70, nx: 0, ny: 1, radius: 180, flickerPhase: 1.4, broken: false },
                    { anchorC: 1, anchorR: 1, roomId: rm.id, x: rm.cx + 140, y: rm.cy - 70, nx: 0, ny: 1, radius: 180, flickerPhase: 2.8, broken: false }
                );
            }
        }
    }

    vm.rebuildCanvas();

    // 4. Pre-seal the Royal Gate leading from Miniboss Room -> Stairs Room so Stairs stay locked behind Miniboss!
    for (const gt of graph.minibossNode.gates) {
        if (gt.isStairsExit) {
            gt.closed = true;
            vm.setRectBarrier(gt.x0, gt.y0, gt.x1, gt.y1, true);
        }
    }

    // 5. Populate Stations for every special room type
    g.stations = [];
    const hasDedicatedSaphyRoom = graph.rooms.some((r) => r.type === "saphy_room");

    for (const rm of graph.rooms) {
        if (rm.type === "treasure") {
            g.stations.push({
                id: `dng_treasure_${rm.id}`, roomId: rm.id,
                propKind: "chest", icon: "boon", tier: "boon", isBoon: true, openT: 0,
                x: rm.cx, y: rm.cy, color: "#d8dcff",
                shortLabel: "RELICARIO DE SAPHYNIEL",
                label: "ABRIR · BENDICIÓN Y BOTÍN",
                claimed: false
            });
        } else if (rm.type === "shop") {
            // Saphyniel sometimes visits UNIDAD-M3R's boutique if she doesn't have her own room in this level!
            const saphyInShop = hasLocator && !hasDedicatedSaphyRoom && Math.random() < 0.6;
            rm.hasSaphy = saphyInShop;
            g.stations.push({
                id: "dng_shop", roomId: rm.id,
                propKind: "shop", icon: "shop",
                x: rm.cx, y: rm.cy - 44, color: "#dad4bb",
                shortLabel: "UNIDAD-M3R · TIENDA",
                label: "SUMINISTROS Y MEJORAS SIMPLES"
            });
            if (saphyInShop) {
                g.stations.push({
                    id: "dng_saphy", roomId: rm.id,
                    propKind: "saphy", icon: "saphy",
                    x: rm.cx - 122, y: rm.cy + 26, color: "#e5c158",
                    shortLabel: "SAPHYNIEL",
                    label: "HABLAR EN LA TIENDA DE M3R"
                });
            }
        } else if (rm.type === "saphy_room") {
            rm.hasSaphy = true;
            g.stations.push({
                id: `dng_saphy_room_${rm.id}`, roomId: rm.id,
                propKind: "saphy", icon: "saphy",
                x: rm.cx, y: rm.cy - 26, color: "#f5a9c4",
                shortLabel: "SAPHYNIEL",
                label: "HABLAR CON SAPHYNIEL EN SU RINCÓN",
                blessingClaimed: false
            });
        } else if (rm.type === "greenhouse") {
            // Broken subterranean greenhouse: 2 foraging spots yielding either Lunar Seeds or Wild Flowers!
            const spotAIsFlower = Math.random() < 0.55;
            const spotBIsFlower = !spotAIsFlower || Math.random() < 0.45;
            g.stations.push({
                id: `dng_gh_a_${rm.id}`, roomId: rm.id,
                propKind: spotAIsFlower ? "wild_bloom" : "wild_seed",
                icon: spotAIsFlower ? "flower" : "seed",
                x: rm.cx - 88, y: rm.cy - 18,
                color: spotAIsFlower ? "#6ee7ff" : "#98dbab",
                shortLabel: spotAIsFlower ? "FLOR LUNAR SILVESTRE" : "BROTE DE SEMILLAS",
                label: spotAIsFlower ? "RECOLECTAR FLORES (+1–2)" : "RECOLECTAR SEMILLAS (+1–2)",
                forageKind: spotAIsFlower ? "flower" : "seed",
                claimed: false
            });
            g.stations.push({
                id: `dng_gh_b_${rm.id}`, roomId: rm.id,
                propKind: spotBIsFlower ? "wild_bloom" : "wild_seed",
                icon: spotBIsFlower ? "flower" : "seed",
                x: rm.cx + 94, y: rm.cy + 22,
                color: spotBIsFlower ? "#6ee7ff" : "#98dbab",
                shortLabel: spotBIsFlower ? "MACETA QUEBRADA · FLOR" : "MACETA QUEBRADA · SEMILLAS",
                label: spotBIsFlower ? "RECOLECTAR FLORES (+1–2)" : "RECOLECTAR SEMILLAS (+1–2)",
                forageKind: spotBIsFlower ? "flower" : "seed",
                claimed: false
            });
        } else if (rm.type === "lore_rest" && zone === 1) {
            // Healing Station (Cuna / Corazón de Recuperación) + 6 canonical crew lore interactables!
            g.stations.push({
                id: `dng_rest_heal_${rm.id}`, roomId: rm.id,
                propKind: "rest_heart",
                icon: "heart",
                x: rm.cx + 2, y: rm.cy + 104,
                color: "#ff7890",
                shortLabel: "NÚCLEO DE DESCANSO",
                label: "RESTAURAR +32% VIDA MÁX. (1 USO)",
                claimed: false
            });
            for (const entry of REST_ROOM_LORE_ENTRIES) {
                g.stations.push({
                    id: `dng_rest_lore_${rm.id}_${entry.id}`,
                    roomId: rm.id,
                    loreKey: entry.id,
                    propKind: "rest_lore_note",
                    icon: "scan",
                    x: rm.cx + entry.dx,
                    y: rm.cy + entry.dy,
                    color: entry.color || "#dcd6c2",
                    shortLabel: entry.shortLabel,
                    label: entry.label,
                    loreMeta: entry.meta,
                    loreInstability: entry.instability || 4,
                    loreLines: entry.lines
                });
            }
        } else if (rm.type === "lore_servers" && zone === 1) {
            g.stations.push({
                id: `dng_server_minigame_${rm.id}`, roomId: rm.id,
                propKind: "server_terminal",
                icon: "boon",
                x: rm.cx, y: rm.cy - 14,
                color: "#6ee7ff",
                shortLabel: "TERMINAL DE BRECHA",
                label: "SIMULACIÓN DE VUELO · RECOMPENSA: MEJORA",
                claimed: false
            });
        } else if (rm.type === "monolith") {
            g.stations.push({
                id: `dng_monolith_${rm.id}`, roomId: rm.id,
                propKind: "monolith_altar",
                icon: "crown",
                x: rm.cx, y: rm.cy,
                color: "#d946ef",
                shortLabel: "MONOLITO DE DESAFÍO",
                label: "RECLAMAR RECOMPENSA (ACTIVA OLEADAS Y ÉLITES)",
                claimed: false
            });
        } else if (rm.type === "stairs") {
            const toBoss = (lv >= MAX_LEVELS_PER_ZONE);
            const bossTitles = {
                1: "ESCALERAS AL JEFE // EL PEÓN",
                2: "ESCALERAS AL JEFE // LA ALCAIDE",
                3: "ESCALERAS AL JEFE // APHYN"
            };
            g.stations.push({
                id: "dng_stairs", roomId: rm.id,
                propKind: "stairs", icon: toBoss ? "crown" : "portal",
                x: rm.cx, y: rm.cy - 12,
                color: toBoss ? "#ff4455" : "#9ce6f2",
                shortLabel: toBoss ? (bossTitles[zone] || `ESCALERAS AL JEFE ZONA ${zone}`) : `ESCALERAS → NIVEL ${zone}-${lv + 1}`,
                label: toBoss ? `ENTRAR A LA CÁMARA DEL JEFE DE ZONA ${zone}` : `AVANZAR A ZONA ${zone} · NIVEL ${lv + 1}`
            });
        }
    }

    // Spawn Mandatory Power Cable right in Start Room on Nivel 1-1 once Saphy wakes up
    const rq = g.save.refugioQuest || {};
    if (g.save.metIntro && !rq.cableFound && !rq.cableInstalled) {
        g.stations.push({
            id: "quest_cable", propKind: "quest_cable", icon: "scan",
            x: graph.startNode.cx - 96, y: graph.startNode.cy - 64,
            color: "#9ce6f2", shortLabel: "CABLE DE ENERGÍA",
            label: "RECOGER (INDISPENSABLE PARA EL REFUGIO)"
        });
    }

    // Reveal initial Start Room on minimap
    vm.revealLight(graph.startNode.cx, graph.startNode.cy, -Math.PI / 2, 290, 380, Math.PI);

    g.voxelMap = vm;
    g.pasilloState = {
        floor: zone,
        nextFloor: zone,
        nextRoom: lv + 1,
        nextIsBoss: lv >= MAX_LEVELS_PER_ZONE,
        rewardType: "shop",
        boonClaimed: false,
        shopStock: buildPasilloShopStock(g.run?.pactShopMult || 1),
        shopGreeted: false,
        shopBrokeCommented: false
    };

    g.dungeon = {
        zone,
        level: lv,
        rooms: graph.rooms,
        channels,
        startRoomId: graph.startNode.id,
        minibossRoomId: graph.minibossNode.id,
        stairsRoomId: graph.stairsNode.id,
        activeRoomId: graph.startNode.id,
        clearedCombatCount: 0,
        totalCombatCount: graph.rooms.filter((r) => r.type === "combat" || r.type === "miniboss").length
    };

    return g.dungeon;
}

export function findRoomContainingPoint(dungeon, x, y, inset = 0) {
    if (!dungeon?.rooms) return null;
    for (const rm of dungeon.rooms) {
        if (Math.abs(x - rm.cx) <= rm.halfW - inset && Math.abs(y - rm.cy) <= rm.halfH - inset) {
            return rm;
        }
    }
    return null;
}

export function setRoomLockdown(g, room, locked) {
    if (!room || !g.voxelMap) return;
    room.activeLockdown = locked;
    for (const gt of room.gates) {
        const shouldClose = locked ? true : (gt.isStairsExit && !room.cleared);
        gt.closed = shouldClose;
        g.voxelMap.setRectBarrier(gt.x0, gt.y0, gt.x1, gt.y1, shouldClose);
        g.r2d.spawnRing(gt.cx, gt.cy, shouldClose ? "#ff384c" : "#9ce6f2", 60);
    }
}
