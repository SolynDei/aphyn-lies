import test from "node:test";
import assert from "node:assert/strict";

import {
    MAX_ZONES, MAX_LEVELS_PER_ZONE, PEACEFUL_ROOM_TYPES,
    generateZoneDungeon, setRoomLockdown
} from "../js/gameplay/dungeon-gen.js";

function makeFakeGame(locatorGiven = true) {
    return {
        save: { refugioQuest: { locatorGiven } },
        stations: [],
        roomProps: [],
        r2d: { spawnRing() {} },
        voxelMap: null,
        dungeon: null
    };
}

test("generateZoneDungeon builds connected layouts with valid room invariants across zones & levels", () => {
    for (let zone = 1; zone <= MAX_ZONES; zone++) {
        for (let level = 1; level <= MAX_LEVELS_PER_ZONE; level++) {
            const g = makeFakeGame(true);
            const dng = generateZoneDungeon(g, zone, level);

            assert.ok(dng.rooms.length >= 9, `Zone ${zone}-${level} should have at least 9 rooms`);
            const startRm = dng.rooms[dng.startRoomId];
            assert.ok(startRm, "Start room must exist");
            assert.equal(startRm.type, "start");

            // BFS reachability via room neighbors graph
            const visited = new Set([startRm.id]);
            const queue = [startRm.id];
            while (queue.length > 0) {
                const cur = dng.rooms[queue.shift()];
                for (const nbId of Object.values(cur.neighbors)) {
                    if (!visited.has(nbId)) {
                        visited.add(nbId);
                        queue.push(nbId);
                    }
                }
            }
            assert.equal(visited.size, dng.rooms.length, `All rooms in Zone ${zone}-${level} must be reachable`);

            const minibossRooms = dng.rooms.filter((r) => r.type === "miniboss");
            const stairsRooms = dng.rooms.filter((r) => r.type === "stairs");
            const peacefulRooms = dng.rooms.filter((r) => PEACEFUL_ROOM_TYPES.includes(r.type));

            assert.equal(minibossRooms.length, 1, `Zone ${zone}-${level} needs 1 miniboss room`);
            assert.equal(stairsRooms.length, 1, `Zone ${zone}-${level} needs 1 stairs room`);
            assert.equal(peacefulRooms.length, 2, `Zone ${zone}-${level} needs exactly 2 peaceful rooms`);

            // Stairs must be strictly connected to the miniboss room
            const mbNeighbors = Object.values(minibossRooms[0].neighbors);
            assert.ok(mbNeighbors.includes(stairsRooms[0].id), `Stairs must sit behind miniboss in Zone ${zone}-${level}`);

            // Start room center must be walkable
            assert.equal(g.voxelMap.isSolidWorld(startRm.cx, startRm.cy), false);

            // Gates toggle cleanly via setRoomLockdown
            const mb = minibossRooms[0];
            if (mb.gates.length > 0) {
                setRoomLockdown(g, mb, true);
                assert.ok(mb.gates.every((gt) => gt.closed));
                // Stairs exit gate stays locked until miniboss room is marked cleared
                mb.cleared = false;
                setRoomLockdown(g, mb, false);
                assert.ok(mb.gates.every((gt) => gt.closed === Boolean(gt.isStairsExit)));
                mb.cleared = true;
                setRoomLockdown(g, mb, false);
                assert.ok(mb.gates.every((gt) => !gt.closed));
            }
        }
    }
});
