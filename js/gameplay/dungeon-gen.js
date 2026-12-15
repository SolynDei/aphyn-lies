// Soul Knight-Inspired Semi-Open World Dungeon Generator (Zonas -> 3 Niveles -> 7 a 9 Habitaciones + Canales Largos)
// Guarantees:
//   - 100% Chessboard-aligned geometry (CHESS_TILE = 64px, cellSize = 16px -> 4×4 exact voxel cells per tile!)
//   - ~3× larger Combat & Miniboss Habitaciones (896×640px = 14×10 chess tiles) + longer connecting channels (384–576px)
//   - ZERO side gaps around Lockdown Gates: gates span deep inside indestructible CELL_BORDER channel flanks
//   - ZERO cut-off dead-end corridor stubs: secret walls sit flush on room borders and carve their niche ONLY when broken
//   - Spike Traps snapped pixel-perfectly to 64×64 chessboard squares!

import { VoxelMap, CELL_EMPTY, CELL_WALL, CELL_BORDER, CELL_SECRET_WALL } from "../engine/voxel-map.js";
import { buildPasilloShopStock } from "../data/catalog.js";

export const CHESS_TILE = 64;
export const DUNGEON_CELL = 16; // Exact 1/4 of CHESS_TILE -> pixel-perfect wall, pillar, gate & trap alignment!
export const DUNGEON_W = 2560;  // 40 * 64 (cols = 320)
export const DUNGEON_H = 2048;  // 32 * 64 (rows = 256)

const GRID_COLS = 4;
const GRID_ROWS = 4;
const PITCH_X = 1280;           // 20 * 64 -> 384px..576px channels between rooms!
const PITCH_Y = 1024;           // 16 * 64 -> 384px..512px channels between rooms!
const CHANNEL_HALF_W = 64;      // 128px = 2 exact chess tiles wide!

const COMBAT_HALF_W = 448;      // 896px = 14 chess tiles (~3.27× larger combat floor area!)
const COMBAT_HALF_H = 320;      // 640px = 10 chess tiles
const UTIL_HALF_W = 256;        // 512px = 8 chess tiles
const UTIL_HALF_H = 192;        // 384px = 6 chess tiles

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

function buildDungeonGraph(targetRooms) {
    for (let attempt = 0; attempt < 60; attempt++) {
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
            const isLarge = (type === "combat" || type === "miniboss");
            const node = {
                id: rooms.length,
                gx, gy, cx, cy,
                type, // "start" | "combat" | "miniboss" | "stairs" | "treasure" | "shop"
                halfW: isLarge ? COMBAT_HALF_W : UTIL_HALF_W,
                halfH: isLarge ? COMBAT_HALF_H : UTIL_HALF_H,
                shapeVariant: (rooms.length + ((Math.random() * 4) | 0)) % 4,
                neighbors: {}, // dirKey -> neighborRoomId
                gates: [],
                visited: type === "start",
                discovered: type === "start",
                cleared: type === "start" || type === "treasure" || type === "shop" || type === "stairs",
                activeLockdown: false,
                wave: 0,
                maxWaves: type === "miniboss" ? 1 : 2
            };
            rooms.push(node);
            occupied.set(keyOf(gx, gy), node);
            return node;
        };

        const link = (a, dirKey, oppKey, b) => {
            a.neighbors[dirKey] = b.id;
            b.neighbors[oppKey] = a.id;
        };

        // 1. Start near center-south
        const startX = Math.random() < 0.5 ? 1 : 2;
        const startY = 2;
        const startNode = addNode(startX, startY, "start");

        // 2. Spine path: Start -> 2 or 3 Combat Rooms -> Miniboss
        const spineSteps = targetRooms >= 9 ? 4 : 3;
        let cur = startNode;
        let ok = true;
        const branchPool = [startNode];

        for (let s = 1; s <= spineSteps; s++) {
            const cands = freeNeighbors(cur.gx, cur.gy);
            if (!cands.length) { ok = false; break; }
            const pick = cands[0];
            const isMb = (s === spineSteps);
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

        // 4. Attach side branches (Treasure Room, Shop Room, and extra Combat Rooms) until targetRooms!
        const pendingTypes = ["treasure", "shop"];
        while (rooms.length + pendingTypes.length < targetRooms) pendingTypes.push("combat");
        pendingTypes.reverse();

        for (const nextType of pendingTypes) {
            const shuffledParents = [...branchPool].sort(() => Math.random() - 0.5);
            let placed = false;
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
            if (!placed) { ok = false; break; }
        }

        if (ok && rooms.length === targetRooms) {
            return { rooms, startNode, minibossNode, stairsNode };
        }
    }

    // Deterministic fail-safe 7-room layout
    const fallback = [];
    const mk = (id, gx, gy, type) => {
        const { cx, cy } = slotCenter(gx, gy);
        const big = type === "combat" || type === "miniboss";
        return {
            id, gx, gy, cx, cy, type,
            halfW: big ? COMBAT_HALF_W : UTIL_HALF_W,
            halfH: big ? COMBAT_HALF_H : UTIL_HALF_H,
            shapeVariant: id % 4, neighbors: {}, gates: [],
            visited: type === "start", discovered: type === "start",
            cleared: type !== "combat" && type !== "miniboss",
            activeLockdown: false, wave: 0, maxWaves: type === "miniboss" ? 1 : 2
        };
    };
    fallback.push(
        mk(0, 1, 2, "start"),
        mk(1, 1, 1, "combat"),
        mk(2, 2, 1, "combat"),
        mk(3, 2, 0, "miniboss"),
        mk(4, 3, 0, "stairs"),
        mk(5, 0, 1, "treasure"),
        mk(6, 2, 2, "shop")
    );
    const conn = (a, dk, ok2, b) => { fallback[a].neighbors[dk] = b; fallback[b].neighbors[ok2] = a; };
    conn(0, "N", "S", 1); conn(1, "E", "W", 2); conn(2, "N", "S", 3);
    conn(3, "E", "W", 4); conn(1, "W", "E", 5); conn(2, "S", "N", 6);
    return { rooms: fallback, startNode: fallback[0], minibossNode: fallback[3], stairsNode: fallback[4] };
}

export function generateZoneDungeon(g, zone = 1, level = 1) {
    const targetRooms = level === 1 ? 7 : (level === 2 ? 8 : 9);
    const graph = buildDungeonGraph(targetRooms);
    const vm = new VoxelMap(DUNGEON_W, DUNGEON_H, DUNGEON_CELL);
    vm.grid.fill(CELL_BORDER);
    vm.hp.fill(255);
    vm.explored.fill(0);
    vm.lamps = [];
    vm.theme = zone === 1 ? "chess" : "bunker";
    vm.isDungeon = true;

    // Exact half-open world-to-cell carving so every room & channel edge aligns cleanly with 64px chess tiles!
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

    const carveWorldShape = (cx, cy, hw, hh, variant = 0, isUtility = false) => {
        const c0 = Math.max(2, Math.floor((cx - hw + vm.arenaW) / vm.cellSize));
        const c1 = Math.min(vm.cols - 3, Math.ceil((cx + hw + vm.arenaW) / vm.cellSize) - 1);
        const r0 = Math.max(2, Math.floor((cy - hh + vm.arenaH) / vm.cellSize));
        const r1 = Math.min(vm.rows - 3, Math.ceil((cy + hh + vm.arenaH) / vm.cellSize) - 1);
        // Clean beveled corners strictly outside the doorway axes & camera mounts
        const bev = isUtility ? 64 : (variant === 0 ? 96 : (variant === 2 ? 64 : 32));

        for (let r = r0; r <= r1; r++) {
            for (let c = c0; c <= c1; c++) {
                const p = vm.cellToWorld(c, r);
                const lx = Math.abs(p.x - cx), ly = Math.abs(p.y - cy);
                // Grand cross-hall cutout on variant 1 (keeps huge 384px wide central axes!)
                if (!isUtility && variant === 1 && lx > hw - 96 && ly > hh - 96) continue;
                const edgeDx = hw - lx, edgeDy = hh - ly;
                if (edgeDx + edgeDy < bev) continue;
                vm.setCellRaw(c, r, CELL_EMPTY, 0);
            }
        }
    };

    // 1. Carve all 7-9 rooms
    for (const rm of graph.rooms) {
        const isUtil = rm.type !== "combat" && rm.type !== "miniboss";
        carveWorldShape(rm.cx, rm.cy, rm.halfW, rm.halfH, rm.shapeVariant, isUtil);
    }

    // 2. Carve Longer Connecting Channels (128px wide = 2 chess tiles, 384–576px long!) & register AIRTIGHT doorway gates!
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

            // Register AIRTIGHT Lockdown Gate deep inside the solid-bordered channel (32px..64px outside room wall)!
            // Extending +/- 32px into the indestructible CELL_BORDER flanks guarantees ZERO side gaps ever!
            if (rm.type === "combat" || rm.type === "miniboss") {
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

    // 3. Furnish huge Combat & Miniboss rooms with chessboard-aligned marble pillars, lamps, barrels & 64×64 spike traps!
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
        // Pick exact 64×64 chessboard tiles well inside the room floor, clear of pillars, walls & doorway lanes!
        const minTx = Math.floor((rm.cx - rm.halfW + CHESS_TILE * 1.5) / CHESS_TILE);
        const maxTx = Math.floor((rm.cx + rm.halfW - CHESS_TILE * 2.5) / CHESS_TILE);
        const minTy = Math.floor((rm.cy - rm.halfH + CHESS_TILE * 1.5) / CHESS_TILE);
        const maxTy = Math.floor((rm.cy + rm.halfH - CHESS_TILE * 2.5) / CHESS_TILE);

        for (let tries = 0; tries < 70; tries++) {
            const tx = minTx + Math.floor(Math.random() * Math.max(1, maxTx - minTx + 1));
            const ty = minTy + Math.floor(Math.random() * Math.max(1, maxTy - minTy + 1));
            const wx = tx * CHESS_TILE + CHESS_TILE * 0.5;
            const wy = ty * CHESS_TILE + CHESS_TILE * 0.5;
            // Avoid blocking direct doorway approach lanes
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
                // 4 grand symmetrical 1×1 tile marble columns + inner cover
                for (const sx of [-224, 224]) {
                    for (const sy of [-160, 160]) placeChessPillar(rm.cx + sx, rm.cy + sy, 0.5, 0.5);
                }
                lampAnchors.push([rm.cx - 224, rm.cy - 160, 1, 0], [rm.cx + 224, rm.cy + 160, -1, 0]);
            } else if (pat === 1) {
                // Twin long flanking marble walls (1×2 tiles)
                placeChessPillar(rm.cx - 224, rm.cy, 0.5, 1.0);
                placeChessPillar(rm.cx + 224, rm.cy, 0.5, 1.0);
                placeChessPillar(rm.cx, rm.cy - 160, 1.0, 0.5);
                placeChessPillar(rm.cx, rm.cy + 160, 1.0, 0.5);
                lampAnchors.push([rm.cx - 224, rm.cy, 1, 0], [rm.cx + 224, rm.cy, -1, 0]);
            } else if (pat === 2) {
                // Central 2×2 monument + 4 outer corner chess pillars
                placeChessPillar(rm.cx, rm.cy, 1.0, 1.0);
                for (const sx of [-288, 288]) {
                    for (const sy of [-160, 160]) placeChessPillar(rm.cx + sx, rm.cy + sy, 0.5, 0.5);
                }
                lampAnchors.push([rm.cx, rm.cy, 0, -1], [rm.cx, rm.cy, 0, 1]);
            } else {
                // Diagonal chess bastion pillars
                placeChessPillar(rm.cx - 224, rm.cy - 160, 1.0, 0.5);
                placeChessPillar(rm.cx + 224, rm.cy + 160, 1.0, 0.5);
                placeChessPillar(rm.cx + 224, rm.cy - 160, 0.5, 0.5);
                placeChessPillar(rm.cx - 224, rm.cy + 160, 0.5, 0.5);
                lampAnchors.push([rm.cx - 224, rm.cy - 160, 0, 1], [rm.cx + 224, rm.cy + 160, 0, -1]);
            }

            // Mount breakable wall lamps directly onto the destructible marble pillars!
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

            // 2-3 Explosive Barrels spaced nicely across the spacious room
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

            // 2-3 Chessboard-Aligned Spike Traps (EXACT 64×64 tile size & exact tile grid coordinates!)
            const trapCount = 2 + (level >= 2 ? 1 : 0);
            for (let ti = 0; ti < trapCount; ti++) {
                const tSpot = pickAlignedTrapTile(rm, usedProps);
                if (tSpot) {
                    g.roomProps.push({
                        kind: "trap", roomId: rm.id,
                        x: tSpot.x, y: tSpot.y, radius: CHESS_TILE * 0.5, // Exact 64×64 square!
                        state: "idle", timer: 1.5 + ti * 1.1, hitCooldown: 0
                    });
                    usedProps.push(tSpot);
                }
            }
        } else if (rm.type === "miniboss") {
            // 4 Royal Marble Pillars in the grand Miniboss Chamber + 2 aligned spike tiles!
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
        } else {
            // Soft warm ambient lamp in Start, Treasure, Shop & Stairs utility rooms
            vm.lamps.push({
                anchorC: 1, anchorR: 1, x: rm.cx, y: rm.cy, nx: 0, ny: 1,
                radius: 260, flickerPhase: rm.id * 0.7, broken: false
            });
        }
    }

    vm.rebuildCanvas();

    // 4. Pre-seal the Royal Gate leading from Miniboss Room -> Stairs Room so Stairs are strictly locked behind Miniboss!
    for (const gt of graph.minibossNode.gates) {
        if (gt.isStairsExit) {
            gt.closed = true;
            vm.setRectBarrier(gt.x0, gt.y0, gt.x1, gt.y1, true);
        }
    }

    // 5. Populate Stations for Treasure, Shop, Stairs & Mandatory Refugio Power Cable
    g.stations = [];
    const hasLocator = Boolean(g.save.refugioQuest?.locatorGiven);

    for (const rm of graph.rooms) {
        if (rm.type === "treasure") {
            g.stations.push({
                id: `dng_treasure_${rm.id}`, roomId: rm.id,
                propKind: "chest", icon: "boon",
                x: rm.cx, y: rm.cy, color: "#e5c158",
                shortLabel: "COFRE DE CALIBRACIÓN",
                label: "ABRIR · BOTÍN Y MEJORA SIMPLE",
                claimed: false
            });
        } else if (rm.type === "shop") {
            g.stations.push({
                id: "dng_shop", roomId: rm.id,
                propKind: "shop", icon: "shop",
                x: hasLocator ? rm.cx + 68 : rm.cx, y: rm.cy - 6, color: "#dad4bb",
                shortLabel: "UNIDAD-M3R · TIENDA",
                label: "SUMINISTROS Y MEJORAS SIMPLES"
            });
            if (hasLocator) {
                g.stations.push({
                    id: "dng_saphy", roomId: rm.id,
                    propKind: "saphy", icon: "saphy",
                    x: rm.cx - 72, y: rm.cy - 6, color: "#e5c158",
                    shortLabel: "SAPHYNIEL",
                    label: "HABLAR EN HABITACIÓN DE TIENDA"
                });
            }
        } else if (rm.type === "stairs") {
            const toBoss = (level >= 3);
            g.stations.push({
                id: "dng_stairs", roomId: rm.id,
                propKind: "stairs", icon: toBoss ? "crown" : "portal",
                x: rm.cx, y: rm.cy - 12,
                color: toBoss ? "#ff4455" : "#9ce6f2",
                shortLabel: toBoss ? "ESCALERAS AL JEFE // EL PEÓN" : `ESCALERAS → NIVEL ${zone}-${level + 1}`,
                label: toBoss ? "ENTRAR A LA CÁMARA DEL JEFE DE ZONA 1" : `AVANZAR A ZONA ${zone} · NIVEL ${level + 1}`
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
        nextRoom: level + 1,
        nextIsBoss: level >= 3,
        rewardType: "shop",
        boonClaimed: false,
        shopStock: buildPasilloShopStock(),
        shopGreeted: false,
        shopBrokeCommented: false
    };

    g.dungeon = {
        zone,
        level,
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
        // Keep the Stairs Exit gate sealed until the Miniboss room is actually cleared!
        const shouldClose = locked ? true : (gt.isStairsExit && !room.cleared);
        gt.closed = shouldClose;
        g.voxelMap.setRectBarrier(gt.x0, gt.y0, gt.x1, gt.y1, shouldClose);
        g.r2d.spawnRing(gt.cx, gt.cy, shouldClose ? "#ff384c" : "#9ce6f2", 60);
    }
}
