// Destructible Pixel-Grid Map + Fail-Safe Procedural Room Generator
// Features: Wall-only scorch/burn edges (clean floor where blocks break!), Wall-mounted breakable lamps,
// guaranteed wide corridors, BFS connectivity verification, and real-time voxel LOS.

export const CELL_EMPTY = 0;
export const CELL_WALL = 1;
export const CELL_DAMAGED = 2;
export const CELL_SCORCHED_WALL = 3;
export const CELL_SECRET_WALL = 4;
export const CELL_GATE = 8;
export const CELL_BORDER = 9;

export class VoxelMap {
    constructor(arenaW, arenaH, cellSize = 10) {
        this.arenaW = arenaW;
        this.arenaH = arenaH;
        this.cellSize = cellSize;
        this.cols = Math.ceil((arenaW * 2) / cellSize);
        this.rows = Math.ceil((arenaH * 2) / cellSize);
        this.grid = new Uint8Array(this.cols * this.rows);
        this.hp = new Uint8Array(this.cols * this.rows);
        this.explored = new Uint8Array(this.cols * this.rows);
        this.lamps = [];
        this.secretAlcove = null;
        this.hideBorderPaint = false;
        this.isDungeon = false;
        this.theme = "bunker"; // "chess" (Floor 1 flat-2D marble/gold) | "bunker" | "refugio"

        // Offscreen pixel-art terrain cache (dirty-cell updates -> locked 60fps!)
        this.canvas = document.createElement("canvas");
        this.canvas.width = this.cols * 2;
        this.canvas.height = this.rows * 2;
        this.ctx = this.canvas.getContext("2d");
        this.ctx.imageSmoothingEnabled = false;
    }

    idx(c, r) { return r * this.cols + c; }
    inBounds(c, r) { return c >= 0 && r >= 0 && c < this.cols && r < this.rows; }

    worldToCell(wx, wy) {
        return {
            c: Math.floor((wx + this.arenaW) / this.cellSize),
            r: Math.floor((wy + this.arenaH) / this.cellSize)
        };
    }

    cellToWorld(c, r) {
        return {
            x: -this.arenaW + (c + 0.5) * this.cellSize,
            y: -this.arenaH + (r + 0.5) * this.cellSize
        };
    }

    isSolidCell(c, r) {
        if (!this.inBounds(c, r)) return true;
        const v = this.grid[this.idx(c, r)];
        return v === CELL_WALL || v === CELL_DAMAGED || v === CELL_SCORCHED_WALL || v === CELL_SECRET_WALL || v === CELL_GATE || v === CELL_BORDER;
    }

    isSolidWorld(wx, wy) {
        const { c, r } = this.worldToCell(wx, wy);
        return this.isSolidCell(c, r);
    }

    // Intelligent symmetry-aware procedural room generator with strict corridor clearance & BFS connectivity
    generateCombatRoom(floor = 1, room = 1) {
        this.grid.fill(CELL_EMPTY);
        this.hp.fill(0);
        this.explored.fill(0);
        this.lamps = [];
        this.theme = (floor === 1) ? "chess" : "bunker";

        // 1. Indestructible perimeter + non-square architectural room silhouette
        for (let c = 0; c < this.cols; c++) {
            this.setCellRaw(c, 0, CELL_BORDER, 255);
            this.setCellRaw(c, this.rows - 1, CELL_BORDER, 255);
        }
        for (let r = 0; r < this.rows; r++) {
            this.setCellRaw(0, r, CELL_BORDER, 255);
            this.setCellRaw(this.cols - 1, r, CELL_BORDER, 255);
        }
        const shape = (floor * 3 + room + ((Math.random() * 3) | 0)) % 3;
        if (shape === 0) {
            const bev = 16;
            for (let r = 0; r < bev; r++) {
                for (let c = 0; c < bev - r; c++) {
                    this.setCellRaw(c, r, CELL_BORDER, 255);
                    this.setCellRaw(this.cols - 1 - c, r, CELL_BORDER, 255);
                    this.setCellRaw(c, this.rows - 1 - r, CELL_BORDER, 255);
                    this.setCellRaw(this.cols - 1 - c, this.rows - 1 - r, CELL_BORDER, 255);
                }
            }
        } else if (shape === 1) {
            const iw = 18, ih = 14;
            for (let r = 0; r < ih; r++) {
                for (let c = 0; c < iw; c++) {
                    this.setCellRaw(c, r, CELL_BORDER, 255);
                    this.setCellRaw(this.cols - 1 - c, r, CELL_BORDER, 255);
                    this.setCellRaw(c, this.rows - 1 - r, CELL_BORDER, 255);
                    this.setCellRaw(this.cols - 1 - c, this.rows - 1 - r, CELL_BORDER, 255);
                }
            }
        } else {
            const bev = 20;
            for (let r = 0; r < bev; r++) {
                for (let c = 0; c < bev - r; c++) {
                    this.setCellRaw(c, r, CELL_BORDER, 255);
                    this.setCellRaw(this.cols - 1 - c, this.rows - 1 - r, CELL_BORDER, 255);
                }
            }
            const bev2 = 10;
            for (let r = 0; r < bev2; r++) {
                for (let c = 0; c < bev2 - r; c++) {
                    this.setCellRaw(this.cols - 1 - c, r, CELL_BORDER, 255);
                    this.setCellRaw(c, this.rows - 1 - r, CELL_BORDER, 255);
                }
            }
        }

        // 2. Smart Intelligent Structure Placer:
        //    - Reserves guaranteed clear zones (spawn, north doors, central lanes)
        //    - Places symmetrical architectural marble columns / bunker walls ONLY when >=120px corridor clearance holds!
        const reservedZones = [
            { x: 0, y: this.arenaH - 115, r: 145 },
            { x: -210, y: -this.arenaH + 75, r: 125 },
            { x: 210, y: -this.arenaH + 75, r: 125 },
            { x: 0, y: -this.arenaH + 75, r: 120 }
        ];

        const tryPlaceStructure = (cx, cy, halfW, halfH, minGapPx = 115, chamfer = 2) => {
            // Check reserved spawn & door zones
            for (const rz of reservedZones) {
                const dx = Math.max(0, Math.abs(cx - rz.x) - halfW);
                const dy = Math.max(0, Math.abs(cy - rz.y) - halfH);
                if (Math.hypot(dx, dy) < rz.r) return false;
            }
            const c0 = Math.floor((cx - halfW + this.arenaW) / this.cellSize);
            const r0 = Math.floor((cy - halfH + this.arenaH) / this.cellSize);
            const c1 = Math.floor((cx + halfW + this.arenaW) / this.cellSize);
            const r1 = Math.floor((cy + halfH + this.arenaH) / this.cellSize);
            const gapC = Math.ceil(minGapPx / this.cellSize);

            if (c0 < 4 || r0 < 4 || c1 > this.cols - 5 || r1 > this.rows - 5) return false;
            // Verify generous corridor clearance against ALL existing walls & outer borders
            for (let r = Math.max(0, r0 - gapC); r <= Math.min(this.rows - 1, r1 + gapC); r++) {
                for (let c = Math.max(0, c0 - gapC); c <= Math.min(this.cols - 1, c1 + gapC); c++) {
                    if (this.isSolidCell(c, r)) return false;
                }
            }
            for (let r = r0; r <= r1; r++) {
                for (let c = c0; c <= c1; c++) {
                    const dc = Math.min(c - c0, c1 - c);
                    const dr = Math.min(r - r0, r1 - r);
                    if (dc + dr < chamfer) continue;
                    this.setCellRaw(c, r, CELL_WALL, 2);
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
            // Grand Marble Colonnade (classical symmetrical chess-hall pillars)
            const colW = this.theme === "chess" ? 42 : 52;
            const colH = this.theme === "chess" ? 42 : 46;
            const xs = [215, 455];
            const ys = [-210, 10, 210];
            for (const x of xs) {
                for (const y of ys) {
                    const jx = (Math.random() - 0.5) * 26;
                    const jy = (Math.random() - 0.5) * 22;
                    placeMirrorPair(x + jx, y + jy, colW, colH, 108, 2);
                }
            }
        } else if (archetype === 1) {
            // Central Sanctuary + Flank Marble Pillars
            tryPlaceStructure(0, -35, 86, 34, 110, 2);
            placeMirrorPair(285, -195, 58, 44, 110, 2);
            placeMirrorPair(285, 145, 58, 44, 110, 2);
            placeMirrorPair(515, -20, 44, 78, 105, 2);
        } else if (archetype === 2) {
            // Cross Gallery (diagonal sightlines + wide center arena)
            placeMirrorPair(220, -185, 84, 34, 108, 2);
            placeMirrorPair(220, 155, 84, 34, 108, 2);
            placeMirrorPair(470, -15, 46, 92, 105, 2);
        } else if (archetype === 3) {
            // Twin Courtyards (L-wing columns with open central avenue)
            placeMirrorPair(195, -80, 40, 88, 112, 2);
            placeMirrorPair(445, -210, 68, 42, 105, 2);
            placeMirrorPair(445, 130, 68, 42, 105, 2);
            tryPlaceStructure(0, 145, 76, 30, 105, 2);
        } else {
            // Smart Procedural Staggered Pillars (randomized candidate scoring with guaranteed spacing)
            let placed = 0;
            for (let tries = 0; tries < 42 && placed < 5; tries++) {
                const ox = 155 + Math.random() * 380;
                const oy = -235 + Math.random() * 440;
                const isSquareCol = this.theme === "chess" || Math.random() < 0.55;
                const hw = isSquareCol ? (38 + Math.random() * 14) : (64 + Math.random() * 26);
                const hh = isSquareCol ? hw : (32 + Math.random() * 16);
                if (placeMirrorPair(ox, oy, hw, hh, 115, 2)) placed++;
            }
            if (Math.random() < 0.65) tryPlaceStructure(0, -60 + (Math.random() - 0.5) * 80, 62, 34, 115, 2);
        }

        // 3. Guaranteed safe spawn & north door clearings
        this.carveCircleWorld(0, this.arenaH - 115, 135);
        this.carveCircleWorld(-210, -this.arenaH + 70, 115);
        this.carveCircleWorld(210, -this.arenaH + 70, 115);
        this.carveCircleWorld(0, -this.arenaH + 70, 110);

        // 4. Fail-safe BFS Connectivity check
        this.ensureConnectivity(0, this.arenaH - 115);

        // 4B. Registros de Archivo disabled in normal combat rooms for now (moving to dedicated lore rooms/zones!)
        this.secretAlcove = null;

        // 5. Fewer wall-mounted Lamps (2-3 max) with reduced light radius!
        this.placeWallMountedLamps(2 + ((room % 2 === 0) ? 1 : 0));

        this.rebuildCanvas();
    }

    carveSecretWallAlcove(floor, room) {
        this.secretAlcove = null;
        const onRight = ((floor + room) % 2 === 0);
        const midR = Math.floor(this.rows * 0.46) + (((floor * 5 + room * 3) % 7) - 3);
        const wallC = onRight ? (this.cols - 8) : 7;
        const innerC0 = onRight ? (this.cols - 7) : 2;
        const innerC1 = onRight ? (this.cols - 2) : 6;
        const r0 = Math.max(22, midR - 4);
        const r1 = Math.min(this.rows - 23, midR + 4);

        // Ensure clean approach just outside the cracked wall
        const approachC = onRight ? wallC - 4 : wallC + 4;
        const apW = this.cellToWorld(approachC, Math.floor((r0 + r1) / 2));
        this.carveCircleWorld(apW.x, apW.y, 44);

        // Build solid frame around hidden secret chamber (top/bottom border) + hollow secret chamber inside
        for (let c = Math.min(wallC, innerC0); c <= Math.max(wallC, innerC1); c++) {
            this.setCellRaw(c, r0 - 1, CELL_BORDER, 255);
            this.setCellRaw(c, r1 + 1, CELL_BORDER, 255);
        }
        for (let r = r0; r <= r1; r++) {
            for (let c = innerC0; c <= innerC1; c++) {
                this.setCellRaw(c, r, CELL_EMPTY, 0);
            }
            // Cracked breakable secret wall barrier (2 cells thick; shatters immediately to Railgun or Explosive Barrel!)
            this.setCellRaw(wallC, r, CELL_SECRET_WALL, 8);
            this.setCellRaw(onRight ? wallC - 1 : wallC + 1, r, CELL_SECRET_WALL, 8);
        }
        const center = this.cellToWorld(Math.floor((innerC0 + innerC1) / 2), Math.floor((r0 + r1) / 2));
        const barrierCells = [];
        for (let r = r0; r <= r1; r++) barrierCells.push([wallC, r]);
        this.secretAlcove = {
            x: center.x, y: center.y,
            barrierCells,
            opened: false,
            claimed: false
        };
    }

    openSecretAlcoveNow() {
        if (!this.secretAlcove) return false;
        this.secretAlcove.opened = true;
        // Shatter the cracked barrier cells cleanly
        for (const [c, r] of this.secretAlcove.barrierCells) {
            for (let dc = -1; dc <= 1; dc++) {
                if (this.inBounds(c + dc, r) && this.grid[this.idx(c + dc, r)] === CELL_SECRET_WALL) {
                    this.setCellRaw(c + dc, r, CELL_EMPTY, 0);
                }
            }
        }
        // Carve the hidden cache pocket ONLY upon breaking the cracked wall (prevents visible dead-end stubs!)
        if (this.secretAlcove.hiddenRect) {
            const { c0, r0, c1, r1 } = this.secretAlcove.hiddenRect;
            for (let r = r0; r <= r1; r++) {
                for (let c = c0; c <= c1; c++) {
                    if (this.inBounds(c, r)) this.setCellRaw(c, r, CELL_EMPTY, 0);
                }
            }
            for (let r = Math.max(0, r0 - 3); r <= Math.min(this.rows - 1, r1 + 3); r++) {
                for (let c = Math.max(0, c0 - 3); c <= Math.min(this.cols - 1, c1 + 3); c++) {
                    this.paintCell(c, r);
                }
            }
        } else {
            for (const [c, r] of this.secretAlcove.barrierCells) {
                for (let dr = -2; dr <= 2; dr++) {
                    for (let dc = -2; dc <= 2; dc++) {
                        if (this.inBounds(c + dc, r + dr)) this.paintCell(c + dc, r + dr);
                    }
                }
            }
        }
        return true;
    }

    checkSecretAlcoveOpened() {
        if (!this.secretAlcove || this.secretAlcove.opened) return false;
        const breached = this.secretAlcove.barrierCells.some(([c, r]) => this.grid[this.idx(c, r)] === CELL_EMPTY);
        if (breached) {
            return this.openSecretAlcoveNow();
        }
        return false;
    }

    placeWallMountedLamps(targetCount = 3) {
        const edgeCandidates = [];
        const dirs = [
            { dc: 0, dr: 1, nx: 0, ny: 1 },
            { dc: 0, dr: -1, nx: 0, ny: -1 },
            { dc: 1, dr: 0, nx: 1, ny: 0 },
            { dc: -1, dr: 0, nx: -1, ny: 0 }
        ];

        // Scan destructible interior wall edges first (so breaking those walls shatters their lamps!)
        for (let r = 2; r < this.rows - 2; r += 2) {
            for (let c = 2; c < this.cols - 2; c += 2) {
                if (this.grid[this.idx(c, r)] !== CELL_WALL) continue;
                for (const d of dirs) {
                    const nc = c + d.dc, nr = r + d.dr;
                    const nc2 = c + d.dc * 2, nr2 = r + d.dr * 2;
                    if (!this.isSolidCell(nc, nr) && !this.isSolidCell(nc2, nr2)) {
                        const wp = this.cellToWorld(c, r);
                        edgeCandidates.push({
                            anchorC: c, anchorR: r,
                            x: wp.x + d.nx * (this.cellSize * 0.72),
                            y: wp.y + d.ny * (this.cellSize * 0.72),
                            nx: d.nx, ny: d.ny,
                            interior: true
                        });
                    }
                }
            }
        }

        // Also add perimeter wall edges (away from north door area)
        for (let r = 12; r < this.rows - 12; r += 20) {
            edgeCandidates.push({ anchorC: 0, anchorR: r, x: -this.arenaW + this.cellSize * 1.15, y: -this.arenaH + (r + 0.5) * this.cellSize, nx: 1, ny: 0, interior: false });
            edgeCandidates.push({ anchorC: this.cols - 1, anchorR: r, x: this.arenaW - this.cellSize * 1.15, y: -this.arenaH + (r + 0.5) * this.cellSize, nx: -1, ny: 0, interior: false });
        }

        // Prioritize interior wall-mounted lamps, widely spaced with reduced light radius!
        edgeCandidates.sort((a, b) => (b.interior ? 1 : 0) - (a.interior ? 1 : 0) || (Math.random() - 0.5));
        for (const cand of edgeCandidates) {
            if (this.lamps.length >= targetCount) break;
            if (this.lamps.every((l) => Math.hypot(l.x - cand.x, l.y - cand.y) > 380)) {
                this.lamps.push({
                    ...cand,
                    radius: 108 + Math.random() * 16,
                    flickerPhase: Math.random() * Math.PI * 2,
                    broken: false
                });
            }
        }
    }

    // Open room (Boss / Refugio / Pasillo) — lamps mounted strictly along the outer wall edges!
    generateOpenRoom(withWallLamps = false, theme = "bunker") {
        this.grid.fill(CELL_EMPTY);
        this.hp.fill(0);
        this.explored.fill(1);
        this.lamps = [];
        this.theme = theme;
        for (let c = 0; c < this.cols; c++) {
            this.setCellRaw(c, 0, CELL_BORDER, 255);
            this.setCellRaw(c, this.rows - 1, CELL_BORDER, 255);
        }
        for (let r = 0; r < this.rows; r++) {
            this.setCellRaw(0, r, CELL_BORDER, 255);
            this.setCellRaw(this.cols - 1, r, CELL_BORDER, 255);
        }
        if (withWallLamps) {
            // Cozy narrower Pasillo: chamfered entry corners + symmetrical wall lamps!
            const bev = 10;
            for (let r = 0; r < bev; r++) {
                for (let c = 0; c < bev - r; c++) {
                    this.setCellRaw(c, r, CELL_BORDER, 255);
                    this.setCellRaw(this.cols - 1 - c, r, CELL_BORDER, 255);
                    this.setCellRaw(c, this.rows - 1 - r, CELL_BORDER, 255);
                    this.setCellRaw(this.cols - 1 - c, this.rows - 1 - r, CELL_BORDER, 255);
                }
            }
            const leftX = -this.arenaW + this.cellSize * 1.15;
            const rightX = this.arenaW - this.cellSize * 1.15;
            const midR = Math.floor(this.rows / 2);
            this.lamps.push(
                { anchorC: 0, anchorR: midR, x: leftX, y: 0, nx: 1, ny: 0, radius: 135, flickerPhase: 0.4, broken: false },
                { anchorC: this.cols - 1, anchorR: midR, x: rightX, y: 0, nx: -1, ny: 0, radius: 135, flickerPhase: 2.6, broken: false }
            );
        }
        this.rebuildCanvas();
    }

    // Unified Seamless Lunar Base Refugio (Central Hall + Monitoring West + Lounge South + Greenhouse NE + Armory SE!)
    // Architectural non-boxy rooms: octagonal Central Atrium, domed Greenhouse conservatory & beveled wings!
    generateRefugioRoom(unlockedGreenhouse = false, unlockedArmory = false, unlockedLounge = false) {
        this.grid.fill(CELL_BORDER);
        this.hp.fill(255);
        this.explored.fill(1);
        this.lamps = [];
        this.hideBorderPaint = false;
        this.theme = "refugio";

        const carveShape = (x0, y0, x1, y1, bevelPx = 0, roundTopPx = 0) => {
            const c0 = Math.max(2, Math.floor((x0 + this.arenaW) / this.cellSize));
            const c1 = Math.min(this.cols - 3, Math.floor((x1 + this.arenaW) / this.cellSize));
            const r0 = Math.max(2, Math.floor((y0 + this.arenaH) / this.cellSize));
            const r1 = Math.min(this.rows - 3, Math.floor((y1 + this.arenaH) / this.cellSize));
            for (let r = r0; r <= r1; r++) {
                for (let c = c0; c <= c1; c++) {
                    const p = this.cellToWorld(c, r);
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
                    this.setCellRaw(c, r, CELL_EMPTY, 0);
                }
            }
        };

        // 1. Octagonal Central Atrium + Monumental North Stairway Hall + Warm Side Alcoves
        carveShape(-360, -315, 360, 260, 88, 0);
        carveShape(-135, -568, 135, -280, 36, 0);
        carveShape(-382, -165, 382, 110, 24, 0); // subtle lateral bay recesses

        // 2. West Wing: Command & Monitoring Deck (beveled control room + wide arched corridor)
        carveShape(-1018, -315, -432, 255, 76, 0);
        carveShape(-450, -88, -340, 88, 0, 0);

        // 3. South Wing: Cozy Crew Living Quarters & Archive (sealed by magnetic door until Saphyniel opens it remotely!)
        carveShape(-355, 315, 355, 565, 64, 0);
        if (unlockedLounge) {
            carveShape(-128, 240, 128, 332, 0, 0);
        } else {
            carveShape(-128, 240, 128, 266, 0, 0);
        }

        // 4. Northeast Wing: Curved Glass-Dome Lunar Greenhouse (rounded northern conservatory dome!)
        carveShape(432, -558, 1018, -42, 48, 125);
        if (unlockedGreenhouse) {
            carveShape(340, -230, 450, -110, 0, 0);
        } else {
            carveShape(340, -230, 374, -110, 0, 0);
        }

        // 5. Southeast Wing: Hades II-style Tactical Armory Hall (beveled octagonal hall)
        carveShape(432, 42, 1018, 558, 76, 0);
        if (unlockedArmory) {
            carveShape(340, 110, 450, 230, 0, 0);
        } else {
            carveShape(340, 110, 374, 230, 0, 0);
        }

        this.rebuildCanvas();
    }

    // Smaller Circular Lunar Glass Dome + Left Airlock Exit Tunnel!
    generateInvernaderoRoom() {
        this.grid.fill(CELL_BORDER);
        this.hp.fill(255);
        this.explored.fill(1);
        this.lamps = [];
        this.hideBorderPaint = true;

        const domeCx = 70, domeCy = 0, domeR = 222;
        for (let r = 1; r < this.rows - 1; r++) {
            for (let c = 1; c < this.cols - 1; c++) {
                const p = this.cellToWorld(c, r);
                const inDome = Math.hypot(p.x - domeCx, p.y - domeCy) <= domeR;
                const inLeftTunnel = p.x >= -this.arenaW + 18 && p.x <= domeCx - 120 && Math.abs(p.y) <= 50;
                if (inDome || inLeftTunnel) {
                    this.setCellRaw(c, r, CELL_EMPTY, 0);
                }
            }
        }
        this.rebuildCanvas();
    }

    // Check if any lamp lost its supporting wall OR was hit directly -> returns newly shattered lamps!
    checkBrokenLamps(hitX = null, hitY = null, hitR = 0) {
        const shattered = [];
        for (const l of this.lamps) {
            if (l.broken) continue;
            const wallGone = !this.isSolidCell(l.anchorC, l.anchorR);
            const directHit = (hitX !== null && hitY !== null) && Math.hypot(l.x - hitX, l.y - hitY) <= hitR + 12;
            if (wallGone || directHit) {
                l.broken = true;
                shattered.push(l);
            }
        }
        return shattered;
    }

    setCellRaw(c, r, type, hpVal) {
        if (!this.inBounds(c, r)) return;
        const i = this.idx(c, r);
        this.grid[i] = type;
        this.hp[i] = hpVal;
    }

    carveCircleWorld(wx, wy, rad) {
        const minC = Math.max(1, Math.floor((wx - rad + this.arenaW) / this.cellSize));
        const maxC = Math.min(this.cols - 2, Math.ceil((wx + rad + this.arenaW) / this.cellSize));
        const minR = Math.max(1, Math.floor((wy - rad + this.arenaH) / this.cellSize));
        const maxR = Math.min(this.rows - 2, Math.ceil((wy + rad + this.arenaH) / this.cellSize));
        for (let r = minR; r <= maxR; r++) {
            for (let c = minC; c <= maxC; c++) {
                const p = this.cellToWorld(c, r);
                if (Math.hypot(p.x - wx, p.y - wy) <= rad) {
                    const i = this.idx(c, r);
                    if (this.grid[i] !== CELL_BORDER) {
                        this.grid[i] = CELL_EMPTY;
                        this.hp[i] = 0;
                    }
                }
            }
        }
    }

    ensureConnectivity(startWx, startWy) {
        const start = this.worldToCell(startWx, startWy);
        const visited = new Uint8Array(this.cols * this.rows);
        const queue = [];
        const sIdx = this.idx(start.c, start.r);
        if (!this.isSolidCell(start.c, start.r)) {
            visited[sIdx] = 1;
            queue.push(start.c, start.r);
        }
        let head = 0;
        const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
        while (head < queue.length) {
            const c = queue[head++], r = queue[head++];
            for (const [dc, dr] of dirs) {
                const nc = c + dc, nr = r + dr;
                if (!this.inBounds(nc, nr)) continue;
                const ni = this.idx(nc, nr);
                if (!visited[ni] && !this.isSolidCell(nc, nr)) {
                    visited[ni] = 1;
                    queue.push(nc, nr);
                }
            }
        }
        for (let r = 1; r < this.rows - 1; r++) {
            for (let c = 1; c < this.cols - 1; c++) {
                const i = this.idx(c, r);
                if (this.grid[i] === CELL_EMPTY && !visited[i]) {
                    this.grid[i] = CELL_WALL;
                    this.hp[i] = 2;
                }
            }
        }
    }

    isClearCircle(wx, wy, clearance = 36) {
        const pad = clearance;
        if (Math.abs(wx) > this.arenaW - pad - 10 || Math.abs(wy) > this.arenaH - pad - 10) return false;
        const minC = Math.max(0, Math.floor((wx - pad + this.arenaW) / this.cellSize));
        const maxC = Math.min(this.cols - 1, Math.floor((wx + pad + this.arenaW) / this.cellSize));
        const minR = Math.max(0, Math.floor((wy - pad + this.arenaH) / this.cellSize));
        const maxR = Math.min(this.rows - 1, Math.floor((wy + pad + this.arenaH) / this.cellSize));
        for (let r = minR; r <= maxR; r++) {
            for (let c = minC; c <= maxC; c++) {
                if (this.isSolidCell(c, r)) return false;
            }
        }
        return true;
    }

    findNearestClearSpot(wx, wy, clearance = 38) {
        if (this.isClearCircle(wx, wy, clearance)) return { x: wx, y: wy };
        for (let dist = 24; dist <= 320; dist += 24) {
            for (let k = 0; k < 12; k++) {
                const a = (Math.PI * 2 * k) / 12;
                const tx = Math.max(-this.arenaW + clearance + 16, Math.min(this.arenaW - clearance - 16, wx + Math.cos(a) * dist));
                const ty = Math.max(-this.arenaH + clearance + 16, Math.min(this.arenaH - clearance - 16, wy + Math.sin(a) * dist));
                if (this.isClearCircle(tx, ty, clearance)) return { x: tx, y: ty };
            }
        }
        return { x: 0, y: 0 };
    }

    findRandomClearSpot(clearance = 42, avoidX = 0, avoidY = 0, minDist = 170) {
        for (let tries = 0; tries < 80; tries++) {
            const x = (Math.random() - 0.5) * (this.arenaW * 2 - clearance * 3);
            const y = (Math.random() - 0.5) * (this.arenaH * 2 - clearance * 3);
            if (Math.hypot(x - avoidX, y - avoidY) < minDist) continue;
            if (this.isClearCircle(x, y, clearance)) return { x, y };
        }
        return this.findNearestClearSpot(0, -100, clearance);
    }

    findClearSpotInRect(x0, y0, x1, y1, clearance = 38, avoidX = null, avoidY = null, minDist = 135) {
        const minX = x0 + clearance + 10, maxX = x1 - clearance - 10;
        const minY = y0 + clearance + 10, maxY = y1 - clearance - 10;
        if (maxX > minX && maxY > minY) {
            for (let tries = 0; tries < 75; tries++) {
                const tx = minX + Math.random() * (maxX - minX);
                const ty = minY + Math.random() * (maxY - minY);
                if (avoidX !== null && Math.hypot(tx - avoidX, ty - avoidY) < minDist) continue;
                if (this.isClearCircle(tx, ty, clearance)) return { x: tx, y: ty };
            }
        }
        const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
        return this.findNearestClearSpot(cx, cy, Math.max(24, clearance - 8));
    }

    setRectBarrier(x0, y0, x1, y1, closed = true) {
        const minX = Math.min(x0, x1), maxX = Math.max(x0, x1);
        const minY = Math.min(y0, y1), maxY = Math.max(y0, y1);
        const c0 = Math.max(1, Math.floor((minX + this.arenaW) / this.cellSize));
        const c1 = Math.min(this.cols - 2, Math.ceil((maxX + this.arenaW) / this.cellSize) - 1);
        const r0 = Math.max(1, Math.floor((minY + this.arenaH) / this.cellSize));
        const r1 = Math.min(this.rows - 2, Math.ceil((maxY + this.arenaH) / this.cellSize) - 1);
        for (let r = r0; r <= r1; r++) {
            for (let c = c0; c <= c1; c++) {
                const i = this.idx(c, r);
                if (closed) {
                    if (this.grid[i] === CELL_EMPTY) {
                        this.grid[i] = CELL_GATE;
                        this.hp[i] = 255;
                    }
                } else if (this.grid[i] === CELL_GATE) {
                    this.grid[i] = CELL_EMPTY;
                    this.hp[i] = 0;
                }
            }
        }
        for (let r = Math.max(0, r0 - 1); r <= Math.min(this.rows - 1, r1 + 1); r++) {
            for (let c = Math.max(0, c0 - 1); c <= Math.min(this.cols - 1, c1 + 1); c++) {
                this.paintCell(c, r);
            }
        }
    }

    resolveCircleCollision(entity, radius = 14) {
        entity.x = Math.max(-this.arenaW + radius + this.cellSize, Math.min(this.arenaW - radius - this.cellSize, entity.x));
        entity.y = Math.max(-this.arenaH + radius + this.cellSize, Math.min(this.arenaH - radius - this.cellSize, entity.y));

        const minC = Math.max(0, Math.floor((entity.x - radius - 2 + this.arenaW) / this.cellSize));
        const maxC = Math.min(this.cols - 1, Math.floor((entity.x + radius + 2 + this.arenaW) / this.cellSize));
        const minR = Math.max(0, Math.floor((entity.y - radius - 2 + this.arenaH) / this.cellSize));
        const maxR = Math.min(this.rows - 1, Math.floor((entity.y + radius + 2 + this.arenaH) / this.cellSize));

        const half = this.cellSize * 0.5;
        for (let r = minR; r <= maxR; r++) {
            for (let c = minC; c <= maxC; c++) {
                if (!this.isSolidCell(c, r)) continue;
                const cx = -this.arenaW + (c + 0.5) * this.cellSize;
                const cy = -this.arenaH + (r + 0.5) * this.cellSize;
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

    hasLineOfSight(x1, y1, x2, y2) {
        const dx = x2 - x1, dy = y2 - y1;
        const dist = Math.hypot(dx, dy);
        if (dist < 4) return true;
        const step = this.cellSize * 0.65;
        const steps = Math.ceil(dist / step);
        const sx = dx / steps, sy = dy / steps;
        let x = x1 + sx, y = y1 + sy;
        for (let i = 1; i < steps; i++) {
            if (this.isSolidWorld(x, y)) return false;
            x += sx; y += sy;
        }
        return true;
    }

    // Destroyed blocks become CLEAN floor (CELL_EMPTY); ONLY surviving wall blocks get scorched edges!
    damageRadius(wx, wy, rad = 16, dmg = 1, scorchExtra = 14) {
        let destroyed = 0;
        const totalR = rad + scorchExtra;
        const minC = Math.max(1, Math.floor((wx - totalR + this.arenaW) / this.cellSize));
        const maxC = Math.min(this.cols - 2, Math.ceil((wx + totalR + this.arenaW) / this.cellSize));
        const minR = Math.max(1, Math.floor((wy - totalR + this.arenaH) / this.cellSize));
        const maxR = Math.min(this.rows - 2, Math.ceil((wy + totalR + this.arenaH) / this.cellSize));

        for (let r = minR; r <= maxR; r++) {
            for (let c = minC; c <= maxC; c++) {
                const i = this.idx(c, r);
                const v = this.grid[i];
                if (v === CELL_BORDER) continue;
                const p = this.cellToWorld(c, r);
                const d = Math.hypot(p.x - wx, p.y - wy);

                if (d <= rad && (v === CELL_WALL || v === CELL_DAMAGED || v === CELL_SCORCHED_WALL || v === CELL_SECRET_WALL)) {
                    if (this.hp[i] <= dmg) {
                        // Clean bare floor — NO burn/fire marks on the floor!
                        this.grid[i] = CELL_EMPTY;
                        this.hp[i] = 0;
                        destroyed++;
                        this.paintCell(c, r);
                    } else {
                        this.hp[i] -= dmg;
                        if (v !== CELL_SECRET_WALL) this.grid[i] = CELL_DAMAGED;
                        this.paintCell(c, r);
                    }
                } else if (d <= totalR && (v === CELL_WALL || v === CELL_DAMAGED)) {
                    // Burn/scorch effect ONLY on surviving wall pixels!
                    this.grid[i] = CELL_SCORCHED_WALL;
                    this.paintCell(c, r);
                }
            }
        }
        return destroyed;
    }

    carveBeamLine(x1, y1, x2, y2, halfWidth = 18) {
        const dx = x2 - x1, dy = y2 - y1;
        const dist = Math.hypot(dx, dy);
        if (dist < 1) return { destroyed: 0, brokenLamps: [] };
        const steps = Math.ceil(dist / (this.cellSize * 0.7));
        const sx = dx / steps, sy = dy / steps;
        let destroyed = 0;
        const brokenLamps = [];
        let x = x1, y = y1;
        for (let i = 0; i <= steps; i++) {
            destroyed += this.damageRadius(x, y, halfWidth, 99, 15);
            brokenLamps.push(...this.checkBrokenLamps(x, y, halfWidth));
            x += sx; y += sy;
        }
        return { destroyed, brokenLamps };
    }

    revealLight(shipX, shipY, aimAngle, haloR = 144, coneLen = 1900, halfSpread = 0.44) {
        // 1. Reveal local ship halo on minimap
        const minC = Math.max(0, Math.floor((shipX - haloR + this.arenaW) / this.cellSize));
        const maxC = Math.min(this.cols - 1, Math.ceil((shipX + haloR + this.arenaW) / this.cellSize));
        const minR = Math.max(0, Math.floor((shipY - haloR + this.arenaH) / this.cellSize));
        const maxR = Math.min(this.rows - 1, Math.ceil((shipY + haloR + this.arenaH) / this.cellSize));
        for (let r = minR; r <= maxR; r++) {
            for (let c = minC; c <= maxC; c++) {
                const i = this.idx(c, r);
                if (this.explored[i]) continue;
                const p = this.cellToWorld(c, r);
                if (Math.hypot(p.x - shipX, p.y - shipY) <= haloR) this.explored[i] = 1;
            }
        }
        // 2. Ray-march the infinite narrow straight-triangle flashlight across the map until hitting a wall!
        const rays = 18;
        const step = this.cellSize * 1.1;
        for (let k = 0; k <= rays; k++) {
            const a = aimAngle - halfSpread + (halfSpread * 2 * k) / rays;
            const dx = Math.cos(a), dy = Math.sin(a);
            for (let d = 14; d <= coneLen; d += step) {
                const wx = shipX + dx * d;
                const wy = shipY + dy * d;
                const { c, r } = this.worldToCell(wx, wy);
                if (!this.inBounds(c, r)) break;
                this.explored[this.idx(c, r)] = 1;
                if (c + 1 < this.cols) this.explored[this.idx(c + 1, r)] = 1;
                if (r + 1 < this.rows) this.explored[this.idx(c, r + 1)] = 1;
                if (this.isSolidCell(c, r)) break;
            }
        }
    }

    revealLamps() {
        for (const l of this.lamps) {
            if (!l.broken) this.revealLight(l.x, l.y, 0, l.radius * 0.9, l.radius * 0.9, Math.PI);
        }
    }

    rebuildCanvas() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                this.paintCell(c, r);
            }
        }
    }

    paintCell(c, r) {
        const ctx = this.ctx;
        const v = this.grid[this.idx(c, r)];
        const x = c * 2, y = r * 2;
        ctx.clearRect(x, y, 2, 2);

        if (v === CELL_EMPTY) return;

        const isExposedEdge = !this.isSolidCell(c, r - 1) || !this.isSolidCell(c, r + 1) || !this.isSolidCell(c - 1, r) || !this.isSolidCell(c + 1, r);

        if (v === CELL_GATE) {
            // Temporary Combat Lockdown Laser-Iron Gate across a narrow channel!
            ctx.fillStyle = ((c + r) & 1) ? "#ff384c" : "#30121a";
            ctx.fillRect(x, y, 2, 2);
            if (isExposedEdge) {
                ctx.fillStyle = "#ffe08a";
                ctx.fillRect(x, y, 2, 1);
            }
            return;
        }

        if (v === CELL_BORDER) {
            if (this.hideBorderPaint) return;
            if (this.isDungeon) {
                // Soul Knight Multi-Room Dungeon Shell: deep void outside, 2-cell marble hull + crisp gold inner trim!
                let near1 = isExposedEdge;
                let near2 = false;
                if (!near1) {
                    for (let dr = -2; dr <= 2 && !near2; dr++) {
                        for (let dc = -2; dc <= 2; dc++) {
                            if (!this.inBounds(c + dc, r + dr)) continue;
                            const nv = this.grid[this.idx(c + dc, r + dr)];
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
                    ctx.fillStyle = this.theme === "chess" ? "#d8b458" : "#dad4bb";
                    ctx.fillRect(x, y, 2, 2);
                    return;
                }
                ctx.fillStyle = ((c + r) & 1) ? "#2b2f3d" : "#232734";
                ctx.fillRect(x, y, 2, 2);
                return;
            }
            if (this.theme === "refugio") {
                // Architectural Lunar Base Walls: deep lunar void outside, 2-ring structural hull + warm pixel-art trim!
                let near1 = isExposedEdge;
                let near2 = false;
                let near3 = false;
                if (!near1) {
                    for (let dr = -3; dr <= 3 && !near2; dr++) {
                        for (let dc = -3; dc <= 3; dc++) {
                            if (!this.inBounds(c + dc, r + dr)) continue;
                            if (!this.isSolidCell(c + dc, r + dr)) {
                                const dist = Math.max(Math.abs(dc), Math.abs(dr));
                                if (dist <= 2) { near2 = true; break; }
                                if (dist === 3) near3 = true;
                            }
                        }
                    }
                }
                if (!near1 && !near2 && !near3) {
                    // Deep exterior lunar bedrock / station hull shadow (no giant blocky purple slab!)
                    ctx.fillStyle = ((c * 7 + r * 13) % 19 === 0) ? "#0e1118" : "#080a0f";
                    ctx.fillRect(x, y, 2, 2);
                    return;
                }
                if (near3 && !near2 && !near1) {
                    // Outer structural hull casing
                    ctx.fillStyle = "#161922";
                    ctx.fillRect(x, y, 2, 2);
                    return;
                }
                const wp = this.cellToWorld(c, r);
                const inGh = wp.x > 415 && wp.y < -20;
                const inLounge = wp.x > -375 && wp.x < 375 && wp.y > 295;
                if (near1) {
                    // Inner architectural molding (glass-cyan frame in Greenhouse, warm wood-brass in Lounge, ivory-gold in Base)
                    ctx.fillStyle = inGh ? "#8ad2de" : (inLounge ? "#d6b37c" : "#d8d0bc");
                    ctx.fillRect(x, y, 2, 2);
                    // Subtle pixel rivet / paneling seam every 4 cells
                    if ((c + r) % 4 === 0) {
                        ctx.fillStyle = inGh ? "#4a7d8a" : (inLounge ? "#8c673e" : "#8c8574");
                        ctx.fillRect(x, y, 1, 1);
                    }
                    return;
                }
                // Middle structural wall body (near2)
                ctx.fillStyle = inGh
                    ? (((c + r) & 1) ? "#213238" : "#1c2a30")
                    : (inLounge
                        ? (((c + r) & 1) ? "#3b2e28" : "#332722")
                        : (((c + r) & 1) ? "#2d303d" : "#262935"));
                ctx.fillRect(x, y, 2, 2);
                return;
            }
            if (this.theme === "chess") {
                // Floor 1 Chess Perimeter: flat-2D slate marble with crisp gold trim!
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
            if (r === 0 || r === this.rows - 1 || c === 0 || c === this.cols - 1) ctx.fillRect(x, y, 2, 1);
            return;
        }

        if (v === CELL_SECRET_WALL) {
            // Cracked Secret Wall (subtle diagonal fractures + faint golden-cyan glint so observant players notice!)
            ctx.fillStyle = this.theme === "chess" ? "#989385" : "#2e3140";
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
            // Burned/scorched surviving wall edge ONLY (flat 2D, never on floor!)
            ctx.fillStyle = "#181416";
            ctx.fillRect(x, y, 2, 2);
            ctx.fillStyle = ((c * 7 + r * 11) % 3 === 0) ? "#e5883a" : "#5a3220";
            ctx.fillRect(x, y, 1, 1);
            return;
        }

        if (v === CELL_DAMAGED) {
            if (this.theme === "chess") {
                // Cracked flat-2D cream marble column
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

        if (this.theme === "chess") {
            // Floor 1 Destructible Marble Columns: flat-2D warm stone marble + subtle veins + gold edge (high contrast vs white ship!)
            const vein = ((c * 5 + r * 3) % 11 === 0) || ((c * 2 - r * 7 + 99) % 13 === 0);
            ctx.fillStyle = vein ? "#8f8c82" : (((c ^ r) & 1) ? "#b2aea2" : "#a6a296");
            ctx.fillRect(x, y, 2, 2);
            if (isExposedEdge) {
                ctx.fillStyle = "#d8b458";
                ctx.fillRect(x, y, 2, 1);
                ctx.fillRect(x, y, 1, 2);
            }
            return;
        }

        // Standard Floor 2/3 Bunker flat-2D wall
        const shade = ((c ^ r) & 1) ? "#303240" : "#282a36";
        ctx.fillStyle = shade;
        ctx.fillRect(x, y, 2, 2);
        if (isExposedEdge) {
            ctx.fillStyle = "#dad4bb";
            ctx.fillRect(x, y, 2, 1);
        }
    }
}
