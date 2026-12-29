// Procedural Room, Refugio & Greenhouse Generators + Wall-Mounted Lamp Placer

import {
    CELL_EMPTY, CELL_WALL, CELL_BORDER, CELL_SECRET_WALL
} from "./constants.js";

export function generateCombatRoom(map, floor = 1, room = 1) {
    map.grid.fill(CELL_EMPTY);
    map.hp.fill(0);
    map.explored.fill(0);
    map.lamps = [];
    map.theme = (floor === 1) ? "chess" : "bunker";

    // 1. Indestructible perimeter + non-square architectural room silhouette
    for (let c = 0; c < map.cols; c++) {
        map.setCellRaw(c, 0, CELL_BORDER, 255);
        map.setCellRaw(c, map.rows - 1, CELL_BORDER, 255);
    }
    for (let r = 0; r < map.rows; r++) {
        map.setCellRaw(0, r, CELL_BORDER, 255);
        map.setCellRaw(map.cols - 1, r, CELL_BORDER, 255);
    }
    const shape = (floor * 3 + room + ((Math.random() * 3) | 0)) % 3;
    if (shape === 0) {
        const bev = 16;
        for (let r = 0; r < bev; r++) {
            for (let c = 0; c < bev - r; c++) {
                map.setCellRaw(c, r, CELL_BORDER, 255);
                map.setCellRaw(map.cols - 1 - c, r, CELL_BORDER, 255);
                map.setCellRaw(c, map.rows - 1 - r, CELL_BORDER, 255);
                map.setCellRaw(map.cols - 1 - c, map.rows - 1 - r, CELL_BORDER, 255);
            }
        }
    } else if (shape === 1) {
        const iw = 18, ih = 14;
        for (let r = 0; r < ih; r++) {
            for (let c = 0; c < iw; c++) {
                map.setCellRaw(c, r, CELL_BORDER, 255);
                map.setCellRaw(map.cols - 1 - c, r, CELL_BORDER, 255);
                map.setCellRaw(c, map.rows - 1 - r, CELL_BORDER, 255);
                map.setCellRaw(map.cols - 1 - c, map.rows - 1 - r, CELL_BORDER, 255);
            }
        }
    } else {
        const bev = 20;
        for (let r = 0; r < bev; r++) {
            for (let c = 0; c < bev - r; c++) {
                map.setCellRaw(c, r, CELL_BORDER, 255);
                map.setCellRaw(map.cols - 1 - c, map.rows - 1 - r, CELL_BORDER, 255);
            }
        }
        const bev2 = 10;
        for (let r = 0; r < bev2; r++) {
            for (let c = 0; c < bev2 - r; c++) {
                map.setCellRaw(map.cols - 1 - c, r, CELL_BORDER, 255);
                map.setCellRaw(c, map.rows - 1 - r, CELL_BORDER, 255);
            }
        }
    }

    // 2. Smart Structure Placer (reserves spawn/doors + symmetrical columns with >=105px gaps)
    const reservedZones = [
        { x: 0, y: map.arenaH - 115, r: 145 },
        { x: -210, y: -map.arenaH + 75, r: 125 },
        { x: 210, y: -map.arenaH + 75, r: 125 },
        { x: 0, y: -map.arenaH + 75, r: 120 }
    ];

    const tryPlaceStructure = (cx, cy, halfW, halfH, minGapPx = 115, chamfer = 2) => {
        for (const rz of reservedZones) {
            const dx = Math.max(0, Math.abs(cx - rz.x) - halfW);
            const dy = Math.max(0, Math.abs(cy - rz.y) - halfH);
            if (Math.hypot(dx, dy) < rz.r) return false;
        }
        const c0 = Math.floor((cx - halfW + map.arenaW) / map.cellSize);
        const r0 = Math.floor((cy - halfH + map.arenaH) / map.cellSize);
        const c1 = Math.floor((cx + halfW + map.arenaW) / map.cellSize);
        const r1 = Math.floor((cy + halfH + map.arenaH) / map.cellSize);
        const gapC = Math.ceil(minGapPx / map.cellSize);

        if (c0 < 4 || r0 < 4 || c1 > map.cols - 5 || r1 > map.rows - 5) return false;
        for (let r = Math.max(0, r0 - gapC); r <= Math.min(map.rows - 1, r1 + gapC); r++) {
            for (let c = Math.max(0, c0 - gapC); c <= Math.min(map.cols - 1, c1 + gapC); c++) {
                if (map.isSolidCell(c, r)) return false;
            }
        }
        for (let r = r0; r <= r1; r++) {
            for (let c = c0; c <= c1; c++) {
                const dc = Math.min(c - c0, c1 - c);
                const dr = Math.min(r - r0, r1 - r);
                if (dc + dr < chamfer) continue;
                map.setCellRaw(c, r, CELL_WALL, 2);
            }
        }
        return true;
    };

    const placeMirrorPair = (ox, oy, hw, hh, minGap = 112, chamfer = 2) => {
        const okL = tryPlaceStructure(-ox, oy, hw, hh, minGap, chamfer);
        const okR = tryPlaceStructure(ox, oy, hw, hh, minGap, chamfer);
        return okL || okR;
    };

    const archetype = (floor + room * 2 + ((Math.random() * 5) | 0)) % 5;
    if (archetype === 0) {
        const colW = map.theme === "chess" ? 42 : 52;
        const colH = map.theme === "chess" ? 42 : 46;
        for (const x of [215, 455]) {
            for (const y of [-210, 10, 210]) {
                const jx = (Math.random() - 0.5) * 26;
                const jy = (Math.random() - 0.5) * 22;
                placeMirrorPair(x + jx, y + jy, colW, colH, 108, 2);
            }
        }
    } else if (archetype === 1) {
        tryPlaceStructure(0, -35, 86, 34, 110, 2);
        placeMirrorPair(285, -195, 58, 44, 110, 2);
        placeMirrorPair(285, 145, 58, 44, 110, 2);
        placeMirrorPair(515, -20, 44, 78, 105, 2);
    } else if (archetype === 2) {
        placeMirrorPair(220, -185, 84, 34, 108, 2);
        placeMirrorPair(220, 155, 84, 34, 108, 2);
        placeMirrorPair(470, -15, 46, 92, 105, 2);
    } else if (archetype === 3) {
        placeMirrorPair(195, -80, 40, 88, 112, 2);
        placeMirrorPair(445, -210, 68, 42, 105, 2);
        placeMirrorPair(445, 130, 68, 42, 105, 2);
        tryPlaceStructure(0, 145, 76, 30, 105, 2);
    } else {
        let placed = 0;
        for (let tries = 0; tries < 42 && placed < 5; tries++) {
            const ox = 155 + Math.random() * 380;
            const oy = -235 + Math.random() * 440;
            const isSquareCol = map.theme === "chess" || Math.random() < 0.55;
            const hw = isSquareCol ? (38 + Math.random() * 14) : (64 + Math.random() * 26);
            const hh = isSquareCol ? hw : (32 + Math.random() * 16);
            if (placeMirrorPair(ox, oy, hw, hh, 115, 2)) placed++;
        }
        if (Math.random() < 0.65) tryPlaceStructure(0, -60 + (Math.random() - 0.5) * 80, 62, 34, 115, 2);
    }

    // 3. Guaranteed safe spawn & north door clearings
    map.carveCircleWorld(0, map.arenaH - 115, 135);
    map.carveCircleWorld(-210, -map.arenaH + 70, 115);
    map.carveCircleWorld(210, -map.arenaH + 70, 115);
    map.carveCircleWorld(0, -map.arenaH + 70, 110);

    // 4. Fail-safe BFS Connectivity check
    map.ensureConnectivity(0, map.arenaH - 115);
    map.secretAlcove = null;

    // 5. Fewer wall-mounted Lamps (2-3 max)
    map.placeWallMountedLamps(2 + ((room % 2 === 0) ? 1 : 0));
    map.rebuildCanvas();
}

export function carveSecretWallAlcove(map, floor, room) {
    map.secretAlcove = null;
    const onRight = ((floor + room) % 2 === 0);
    const midR = Math.floor(map.rows * 0.46) + (((floor * 5 + room * 3) % 7) - 3);
    const wallC = onRight ? (map.cols - 8) : 7;
    const innerC0 = onRight ? (map.cols - 7) : 2;
    const innerC1 = onRight ? (map.cols - 2) : 6;
    const r0 = Math.max(22, midR - 4);
    const r1 = Math.min(map.rows - 23, midR + 4);

    const approachC = onRight ? wallC - 4 : wallC + 4;
    const apW = map.cellToWorld(approachC, Math.floor((r0 + r1) / 2));
    map.carveCircleWorld(apW.x, apW.y, 44);

    for (let c = Math.min(wallC, innerC0); c <= Math.max(wallC, innerC1); c++) {
        map.setCellRaw(c, r0 - 1, CELL_BORDER, 255);
        map.setCellRaw(c, r1 + 1, CELL_BORDER, 255);
    }
    for (let r = r0; r <= r1; r++) {
        for (let c = innerC0; c <= innerC1; c++) {
            map.setCellRaw(c, r, CELL_EMPTY, 0);
        }
        map.setCellRaw(wallC, r, CELL_SECRET_WALL, 8);
        map.setCellRaw(onRight ? wallC - 1 : wallC + 1, r, CELL_SECRET_WALL, 8);
    }
    const center = map.cellToWorld(Math.floor((innerC0 + innerC1) / 2), Math.floor((r0 + r1) / 2));
    const barrierCells = [];
    for (let r = r0; r <= r1; r++) barrierCells.push([wallC, r]);
    map.secretAlcove = {
        x: center.x, y: center.y,
        barrierCells,
        opened: false,
        claimed: false
    };
}

export function openSecretAlcoveNow(map) {
    if (!map.secretAlcove) return false;
    map.secretAlcove.opened = true;
    for (const [c, r] of map.secretAlcove.barrierCells) {
        for (let dc = -1; dc <= 1; dc++) {
            if (map.inBounds(c + dc, r) && map.grid[map.idx(c + dc, r)] === CELL_SECRET_WALL) {
                map.setCellRaw(c + dc, r, CELL_EMPTY, 0);
            }
        }
    }
    if (map.secretAlcove.hiddenRect) {
        const { c0, r0, c1, r1 } = map.secretAlcove.hiddenRect;
        for (let r = r0; r <= r1; r++) {
            for (let c = c0; c <= c1; c++) {
                if (map.inBounds(c, r)) map.setCellRaw(c, r, CELL_EMPTY, 0);
            }
        }
        for (let r = Math.max(0, r0 - 3); r <= Math.min(map.rows - 1, r1 + 3); r++) {
            for (let c = Math.max(0, c0 - 3); c <= Math.min(map.cols - 1, c1 + 3); c++) {
                map.paintCell(c, r);
            }
        }
    } else {
        for (const [c, r] of map.secretAlcove.barrierCells) {
            for (let dr = -2; dr <= 2; dr++) {
                for (let dc = -2; dc <= 2; dc++) {
                    if (map.inBounds(c + dc, r + dr)) map.paintCell(c + dc, r + dr);
                }
            }
        }
    }
    return true;
}

export function placeWallMountedLamps(map, targetCount = 3) {
    const edgeCandidates = [];
    const dirs = [
        { dc: 0, dr: 1, nx: 0, ny: 1 },
        { dc: 0, dr: -1, nx: 0, ny: -1 },
        { dc: 1, dr: 0, nx: 1, ny: 0 },
        { dc: -1, dr: 0, nx: -1, ny: 0 }
    ];

    for (let r = 2; r < map.rows - 2; r += 2) {
        for (let c = 2; c < map.cols - 2; c += 2) {
            if (map.grid[map.idx(c, r)] !== CELL_WALL) continue;
            for (const d of dirs) {
                const nc = c + d.dc, nr = r + d.dr;
                const nc2 = c + d.dc * 2, nr2 = r + d.dr * 2;
                if (!map.isSolidCell(nc, nr) && !map.isSolidCell(nc2, nr2)) {
                    const wp = map.cellToWorld(c, r);
                    edgeCandidates.push({
                        anchorC: c, anchorR: r,
                        x: wp.x + d.nx * (map.cellSize * 0.72),
                        y: wp.y + d.ny * (map.cellSize * 0.72),
                        nx: d.nx, ny: d.ny,
                        interior: true
                    });
                }
            }
        }
    }

    for (let r = 12; r < map.rows - 12; r += 20) {
        edgeCandidates.push({ anchorC: 0, anchorR: r, x: -map.arenaW + map.cellSize * 1.15, y: -map.arenaH + (r + 0.5) * map.cellSize, nx: 1, ny: 0, interior: false });
        edgeCandidates.push({ anchorC: map.cols - 1, anchorR: r, x: map.arenaW - map.cellSize * 1.15, y: -map.arenaH + (r + 0.5) * map.cellSize, nx: -1, ny: 0, interior: false });
    }

    edgeCandidates.sort((a, b) => (b.interior ? 1 : 0) - (a.interior ? 1 : 0) || (Math.random() - 0.5));
    for (const cand of edgeCandidates) {
        if (map.lamps.length >= targetCount) break;
        if (map.lamps.every((l) => Math.hypot(l.x - cand.x, l.y - cand.y) > 380)) {
            map.lamps.push({
                ...cand,
                radius: 108 + Math.random() * 16,
                flickerPhase: Math.random() * Math.PI * 2,
                broken: false
            });
        }
    }
}

export function generateOpenRoom(map, withWallLamps = false, theme = "bunker") {
    map.grid.fill(CELL_EMPTY);
    map.hp.fill(0);
    map.explored.fill(1);
    map.lamps = [];
    map.theme = theme;
    for (let c = 0; c < map.cols; c++) {
        map.setCellRaw(c, 0, CELL_BORDER, 255);
        map.setCellRaw(c, map.rows - 1, CELL_BORDER, 255);
    }
    for (let r = 0; r < map.rows; r++) {
        map.setCellRaw(0, r, CELL_BORDER, 255);
        map.setCellRaw(map.cols - 1, r, CELL_BORDER, 255);
    }
    if (withWallLamps) {
        const bev = 10;
        for (let r = 0; r < bev; r++) {
            for (let c = 0; c < bev - r; c++) {
                map.setCellRaw(c, r, CELL_BORDER, 255);
                map.setCellRaw(map.cols - 1 - c, r, CELL_BORDER, 255);
                map.setCellRaw(c, map.rows - 1 - r, CELL_BORDER, 255);
                map.setCellRaw(map.cols - 1 - c, map.rows - 1 - r, CELL_BORDER, 255);
            }
        }
        const leftX = -map.arenaW + map.cellSize * 1.15;
        const rightX = map.arenaW - map.cellSize * 1.15;
        const midR = Math.floor(map.rows / 2);
        map.lamps.push(
            { anchorC: 0, anchorR: midR, x: leftX, y: 0, nx: 1, ny: 0, radius: 135, flickerPhase: 0.4, broken: false },
            { anchorC: map.cols - 1, anchorR: midR, x: rightX, y: 0, nx: -1, ny: 0, radius: 135, flickerPhase: 2.6, broken: false }
        );
    }
    map.rebuildCanvas();
}

export function generateRefugioRoom(map, unlockedGreenhouse = false, unlockedArmory = false, unlockedLounge = false, unlockedMonitoring = true, unlockedBestiary = false) {
    map.grid.fill(CELL_BORDER);
    map.hp.fill(255);
    map.explored.fill(1);
    map.lamps = [];
    map.hideBorderPaint = false;
    map.theme = "refugio";

    const carveShape = (x0, y0, x1, y1, bevelPx = 0, roundTopPx = 0) => {
        const c0 = Math.max(2, Math.floor((x0 + map.arenaW) / map.cellSize));
        const c1 = Math.min(map.cols - 3, Math.floor((x1 + map.arenaW) / map.cellSize));
        const r0 = Math.max(2, Math.floor((y0 + map.arenaH) / map.cellSize));
        const r1 = Math.min(map.rows - 3, Math.floor((y1 + map.arenaH) / map.cellSize));
        for (let r = r0; r <= r1; r++) {
            for (let c = c0; c <= c1; c++) {
                const p = map.cellToWorld(c, r);
                if (bevelPx > 0) {
                    const dx = Math.min(p.x - x0, x1 - p.x);
                    const dy = Math.min(p.y - y0, y1 - p.y);
                    if (dx + dy < bevelPx) continue;
                }
                if (roundTopPx > 0 && p.y < y0 + roundTopPx) {
                    const dyTop = (y0 + roundTopPx) - p.y;
                    if (p.x < x0 + roundTopPx) {
                        const dxL = (x0 + roundTopPx) - p.x;
                        if (Math.hypot(dxL, dyTop) > roundTopPx) continue;
                    } else if (p.x > x1 - roundTopPx) {
                        const dxR = p.x - (x1 - roundTopPx);
                        if (Math.hypot(dxR, dyTop) > roundTopPx) continue;
                    }
                }
                map.setCellRaw(c, r, CELL_EMPTY, 0);
            }
        }
    };

    // Wide Central Hall with flat North Gallery Wall for 3 symmetric zone portals (no deep 1:1 chimney!)
    carveShape(-360, -325, 360, 260, 68, 0);
    carveShape(-382, -165, 382, 110, 24, 0);

    carveShape(-1018, -315, -432, 255, 76, 0);
    if (unlockedMonitoring) carveShape(-450, -88, -340, 88, 0, 0);
    else carveShape(-390, -88, -340, 88, 0, 0);

    carveShape(-355, 315, 355, 565, 64, 0);
    if (unlockedLounge) carveShape(-128, 240, 128, 332, 0, 0);
    else carveShape(-128, 240, 128, 266, 0, 0);

    carveShape(432, -558, 1018, -42, 48, 125);
    if (unlockedGreenhouse) carveShape(340, -230, 450, -110, 0, 0);
    else carveShape(340, -230, 374, -110, 0, 0);

    // Grand Expanded Armory (Southeast): fits 7 weapon pedestals (incl. 2 upcoming) + 7 skill pedestals!
    carveShape(432, 42, 1192, 558, 72, 0);
    if (unlockedArmory) carveShape(340, 110, 450, 230, 0, 0);
    else carveShape(340, 110, 374, 230, 0, 0);

    // Seamless Integrated Museum / Bestiary Hall directly South of the Armory
    if (map.arenaH >= 1260 && map.arenaW >= 1380) {
        carveShape(262, 616, 1362, 1238, 62, 0);
        if (unlockedArmory && unlockedBestiary) carveShape(724, 540, 900, 628, 0, 0);
        else carveShape(724, 540, 900, 568, 0, 0);
    }

    map.rebuildCanvas();
}

export function generateInvernaderoRoom(map) {
    map.grid.fill(CELL_BORDER);
    map.hp.fill(255);
    map.explored.fill(1);
    map.lamps = [];
    map.hideBorderPaint = true;

    const domeCx = 70, domeCy = 0, domeR = 222;
    for (let r = 1; r < map.rows - 1; r++) {
        for (let c = 1; c < map.cols - 1; c++) {
            const p = map.cellToWorld(c, r);
            const inDome = Math.hypot(p.x - domeCx, p.y - domeCy) <= domeR;
            const inLeftTunnel = p.x >= -map.arenaW + 18 && p.x <= domeCx - 120 && Math.abs(p.y) <= 50;
            if (inDome || inLeftTunnel) {
                map.setCellRaw(c, r, CELL_EMPTY, 0);
            }
        }
    }
    map.rebuildCanvas();
}
