import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { EventBus } from "../js/core/event-bus.js";
import {
    BOSS_MIN_COL, BOSS_MAX_COL, BOSS_MIN_ROW, BOSS_MAX_ROW,
    tileToWorld, worldToTile, buildLineTiles,
    createChessBoss, triggerChessBossPhase2
} from "../js/gameplay/chess-boss.js";

test("chess-boss tile math round-trips and clamps to board bounds", () => {
    const pos = tileToWorld(0, -3);
    assert.deepEqual(worldToTile(pos.x, pos.y), { col: 0, row: -3 });
    assert.deepEqual(worldToTile(-9999, -9999), { col: BOSS_MIN_COL, row: BOSS_MIN_ROW });
    assert.deepEqual(worldToTile(9999, 9999), { col: BOSS_MAX_COL, row: BOSS_MAX_ROW });
});

test("buildLineTiles respects board bounds and marks final tile as target", () => {
    const north = buildLineTiles(0, -2, 0, -1, 10);
    assert.equal(north.length, 2);
    assert.deepEqual(north[0], { col: 0, row: -3, isTarget: false });
    assert.deepEqual(north[1], { col: 0, row: -4, isTarget: true });
});

test("createChessBoss & triggerChessBossPhase2 emit EventBus presentation events without DOM", () => {
    const events = new EventBus();
    const received = [];
    events.on("boss:letterbox", (p) => received.push(["letterbox", p.active]));

    const boss = createChessBoss(1, events);
    assert.equal(boss.phase, 1);
    assert.equal(boss.invuln, true);
    assert.equal(boss.piece, "pawn");
    assert.deepEqual(received, [["letterbox", true]]);

    const fakeGame = {
        events,
        hitStop: 0,
        slowMoTimer: 0,
        r2d: { addShake() {}, addChroma() {}, addFlash() {}, spawnRing() {} },
        audio: { playSfx() {} }
    };

    triggerChessBossPhase2(fakeGame, boss);
    assert.equal(boss.phase, 2);
    assert.equal(boss.pendingArenaPurge, true);
    assert.equal(boss.aiState, "p2_leap");
    assert.deepEqual(received, [["letterbox", true], ["letterbox", true]]);
});

test("chess-boss gameplay modules contain zero direct document/DOM access", () => {
    const root = path.resolve(process.cwd(), "js", "gameplay");
    const files = [
        path.join(root, "chess-boss.js"),
        path.join(root, "chess-boss", "constants.js"),
        path.join(root, "chess-boss", "attacks.js"),
        path.join(root, "chess-boss", "ai.js")
    ];
    for (const file of files) {
        const src = fs.readFileSync(file, "utf8");
        assert.doesNotMatch(src, /\bdocument\./, `${path.basename(file)} must not touch document.* directly`);
    }
});
