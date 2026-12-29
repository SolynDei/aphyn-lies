// Destructible Pixel-Grid Map Orchestrator (js/engine/voxel-map.js)
// Delegates generation to ./voxel-map/generators.js, queries/physics to ./voxel-map/physics.js,
// and offscreen canvas rendering to ./voxel-map/rendering.js. Safe to import in Node.js tests!

import {
    CELL_EMPTY, CELL_WALL, CELL_DAMAGED, CELL_SCORCHED_WALL,
    CELL_SECRET_WALL, CELL_GATE, CELL_BORDER
} from "./voxel-map/constants.js";
import * as gen from "./voxel-map/generators.js";
import * as phys from "./voxel-map/physics.js";
import * as rend from "./voxel-map/rendering.js";

export {
    CELL_EMPTY, CELL_WALL, CELL_DAMAGED, CELL_SCORCHED_WALL,
    CELL_SECRET_WALL, CELL_GATE, CELL_BORDER
};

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
        this.theme = "bunker";

        if (typeof document !== "undefined") {
            this.canvas = document.createElement("canvas");
            this.canvas.width = this.cols * 2;
            this.canvas.height = this.rows * 2;
            this.ctx = this.canvas.getContext("2d");
            if (this.ctx) this.ctx.imageSmoothingEnabled = false;
        } else {
            this.canvas = null;
            this.ctx = null;
        }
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

    setCellRaw(c, r, type, hpVal) {
        if (!this.inBounds(c, r)) return;
        const i = this.idx(c, r);
        this.grid[i] = type;
        this.hp[i] = hpVal;
    }

    checkSecretAlcoveOpened() {
        if (!this.secretAlcove || this.secretAlcove.opened) return false;
        const breached = this.secretAlcove.barrierCells.some(([c, r]) => this.grid[this.idx(c, r)] === CELL_EMPTY);
        if (breached) return this.openSecretAlcoveNow();
        return false;
    }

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

    // Generators
    generateCombatRoom(floor = 1, room = 1) { return gen.generateCombatRoom(this, floor, room); }
    carveSecretWallAlcove(floor, room) { return gen.carveSecretWallAlcove(this, floor, room); }
    openSecretAlcoveNow() { return gen.openSecretAlcoveNow(this); }
    placeWallMountedLamps(targetCount = 3) { return gen.placeWallMountedLamps(this, targetCount); }
    generateOpenRoom(withWallLamps = false, theme = "bunker") { return gen.generateOpenRoom(this, withWallLamps, theme); }
    generateRefugioRoom(unlockedGreenhouse = false, unlockedArmory = false, unlockedLounge = false, unlockedMonitoring = true, unlockedBestiary = false) {
        return gen.generateRefugioRoom(this, unlockedGreenhouse, unlockedArmory, unlockedLounge, unlockedMonitoring, unlockedBestiary);
    }
    generateInvernaderoRoom() { return gen.generateInvernaderoRoom(this); }

    // Spatial queries, connectivity, collision & destruction
    carveCircleWorld(wx, wy, rad) { return phys.carveCircleWorld(this, wx, wy, rad); }
    ensureConnectivity(startWx, startWy) { return phys.ensureConnectivity(this, startWx, startWy); }
    isClearCircle(wx, wy, clearance = 36) { return phys.isClearCircle(this, wx, wy, clearance); }
    findNearestClearSpot(wx, wy, clearance = 38) { return phys.findNearestClearSpot(this, wx, wy, clearance); }
    findRandomClearSpot(clearance = 42, avoidX = 0, avoidY = 0, minDist = 170) {
        return phys.findRandomClearSpot(this, clearance, avoidX, avoidY, minDist);
    }
    findClearSpotInRect(x0, y0, x1, y1, clearance = 38, avoidX = null, avoidY = null, minDist = 135) {
        return phys.findClearSpotInRect(this, x0, y0, x1, y1, clearance, avoidX, avoidY, minDist);
    }
    setRectBarrier(x0, y0, x1, y1, closed = true) { return phys.setRectBarrier(this, x0, y0, x1, y1, closed); }
    resolveCircleCollision(entity, radius = 14) { return phys.resolveCircleCollision(this, entity, radius); }
    hasLineOfSight(x1, y1, x2, y2) { return phys.hasLineOfSight(this, x1, y1, x2, y2); }
    damageRadius(wx, wy, rad = 16, dmg = 1, scorchExtra = 14) { return phys.damageRadius(this, wx, wy, rad, dmg, scorchExtra); }
    carveBeamLine(x1, y1, x2, y2, halfWidth = 18) { return phys.carveBeamLine(this, x1, y1, x2, y2, halfWidth); }

    // Fog & Canvas painting
    revealLight(shipX, shipY, aimAngle, haloR = 144, coneLen = 1900, halfSpread = 0.44) {
        return rend.revealLight(this, shipX, shipY, aimAngle, haloR, coneLen, halfSpread);
    }
    revealLamps() { return rend.revealLamps(this); }
    rebuildCanvas() { return rend.rebuildCanvas(this); }
    paintCell(c, r) { return rend.paintCell(this, c, r); }
}
