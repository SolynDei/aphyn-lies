import test from "node:test";
import assert from "node:assert/strict";

import {
    VoxelMap, CELL_EMPTY, CELL_WALL, CELL_BORDER, CELL_GATE
} from "../js/engine/voxel-map.js";

test("VoxelMap runs headless in Node.js and round-trips cell/world coordinates", () => {
    const map = new VoxelMap(320, 240, 16);
    assert.equal(map.canvas, null);
    assert.equal(map.cols, 40);
    assert.equal(map.rows, 30);

    const w = map.cellToWorld(10, 7);
    const back = map.worldToCell(w.x, w.y);
    assert.deepEqual(back, { c: 10, r: 7 });
});

test("VoxelMap damageRadius destroys walls cleanly and never destroys borders", () => {
    const map = new VoxelMap(160, 160, 16);
    map.generateOpenRoom(false, "chess");

    const c = map.worldToCell(0, 0);
    map.setCellRaw(c.c, c.r, CELL_WALL, 2);
    assert.equal(map.isSolidCell(c.c, c.r), true);

    const destroyed = map.damageRadius(0, 0, 20, 2, 12);
    assert.ok(destroyed >= 1);
    assert.equal(map.grid[map.idx(c.c, c.r)], CELL_EMPTY);

    // Border cell must survive heavy blast
    const borderDestroyed = map.damageRadius(-152, 0, 24, 99, 10);
    assert.equal(borderDestroyed, 0);
    assert.equal(map.grid[map.idx(0, 10)], CELL_BORDER);
});

test("VoxelMap ensureConnectivity seals isolated pockets", () => {
    const map = new VoxelMap(160, 160, 16);
    map.generateOpenRoom(false, "bunker");

    // Wall off top-left pocket
    for (let c = 1; c <= 5; c++) map.setCellRaw(c, 5, CELL_WALL, 2);
    for (let r = 1; r <= 5; r++) map.setCellRaw(5, r, CELL_WALL, 2);

    assert.equal(map.grid[map.idx(2, 2)], CELL_EMPTY);
    map.ensureConnectivity(80, 80);
    assert.equal(map.grid[map.idx(2, 2)], CELL_WALL);
    assert.equal(map.grid[map.idx(12, 12)], CELL_EMPTY);
});

test("VoxelMap collision, LOS and gate barriers behave consistently", () => {
    const map = new VoxelMap(160, 160, 16);
    map.generateOpenRoom(false, "chess");
    assert.equal(map.hasLineOfSight(-80, 0, 80, 0), true);

    map.setRectBarrier(-16, -64, 16, 64, true);
    assert.equal(map.hasLineOfSight(-80, 0, 80, 0), false);
    const gateCell = map.worldToCell(0, 0);
    assert.equal(map.grid[map.idx(gateCell.c, gateCell.r)], CELL_GATE);

    const ent = { x: -20, y: 0 };
    map.resolveCircleCollision(ent, 14);
    assert.ok(ent.x <= -30, `Expected entity pushed left of gate (-30), got ${ent.x}`);

    map.setRectBarrier(-16, -64, 16, 64, false);
    assert.equal(map.hasLineOfSight(-80, 0, 80, 0), true);
});
