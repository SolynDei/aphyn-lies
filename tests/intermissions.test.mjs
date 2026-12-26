import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { resetIntermissionGuests, decideIntermissionGuests } from "../js/gameplay/hub/intermission-guests.js";
import { REALITY_HUB_W, REALITY_HUB_H, enterRealityIntermission } from "../js/gameplay/reality-mode.js";

test("M3R only appears in 1st or last intermission (never middle, never all 3), guaranteed on last if unseen", () => {
    const src = fs.readFileSync(path.resolve("js/gameplay/hub/intermission-guests.js"), "utf8");
    assert.ok(!/\bdocument\./.test(src), "intermission-guests.js must stay DOM-free");

    // Case A: M3R & Saphy both appear in slot 1 -> M3R skips 2 & 3, Saphy ALWAYS still appears in slot 3!
    const runA = {};
    resetIntermissionGuests(runA, "z1");
    const r1 = decideIntermissionGuests(runA, 1, 3, { scope: "z1", rng: () => 0.1 });
    assert.equal(r1.hasM3R, true);
    assert.equal(r1.hasSaphy, true);
    const r2 = decideIntermissionGuests(runA, 2, 3, { scope: "z1", rng: () => 0.99 });
    assert.equal(r2.hasM3R, false, "M3R must never appear in slot 2");
    const r3 = decideIntermissionGuests(runA, 3, 3, { scope: "z1", rng: () => 0.99 });
    assert.equal(r3.hasM3R, false, "M3R must not repeat in slot 3 if already seen in slot 1");
    assert.equal(r3.hasSaphy, true, "Saphy must ALWAYS appear in slot 3 even if seen earlier");
    assert.equal(r3.saphyHasReward, false, "Saphy reward is random (false on high roll)");
    const r3Gift = decideIntermissionGuests(runA, 3, 3, { scope: "z1", rng: () => 0.1 });
    assert.equal(r3Gift.saphyHasReward, true, "Saphy reward is random (true on low roll)");

    // Case B: Neither appears early -> BOTH guaranteed in slot 3!
    const runB = {};
    resetIntermissionGuests(runB, "z1");
    const b1 = decideIntermissionGuests(runB, 1, 3, { scope: "z1", rng: () => 0.99 });
    const b2 = decideIntermissionGuests(runB, 2, 3, { scope: "z1", rng: () => 0.99 });
    const b3 = decideIntermissionGuests(runB, 3, 3, { scope: "z1", rng: () => 0.99 });
    assert.equal(b1.hasM3R, false);
    assert.equal(b2.hasM3R, false);
    assert.equal(b3.hasM3R, true, "M3R guaranteed in slot 3 if unseen");
    assert.equal(b1.hasSaphy, false);
    assert.equal(b2.hasSaphy, false);
    assert.equal(b3.hasSaphy, true, "Saphy guaranteed in slot 3 if unseen");
});

test("Zona 3 backstage intermission is compact (736x384), multiples of 16, and spawns guests accurately", () => {
    assert.equal(REALITY_HUB_W, 368);
    assert.equal(REALITY_HUB_H, 192);
    assert.equal(REALITY_HUB_W % 16, 0);
    assert.equal(REALITY_HUB_H % 16, 0);

    const g = {
        mode: "COMBAT",
        arenaMode: "reality",
        save: { upgrades: {}, unlockedSkills: [] },
        run: {},
        ship: { x: 0, y: 0, vx: 0, vy: 0, dashVx: 0, dashVy: 0, angle: 0, dead: false },
        cam: { x: 0, y: 0 },
        events: { emit() {} },
        clearRoomObjects() { this.stations = []; },
        audio: { playBgm() {}, setMusicStems() {} },
        syncMobileButtons() {},
        syncHUD() {},
        syncCrtVisibility() {}
    };

    resetIntermissionGuests(g.run, "z3");
    enterRealityIntermission(g, 1);
    const seen1M3R = g.pasilloState.hasM3R;
    enterRealityIntermission(g, 2);
    assert.equal(g.pasilloState.hasM3R, false, "M3R must never appear in middle Z3 intermission");
    enterRealityIntermission(g, 3);
    assert.equal(seen1M3R || g.pasilloState.hasM3R, true, "M3R must appear in 1st or 3rd Z3 intermission");
    assert.equal(seen1M3R && g.pasilloState.hasM3R, false, "M3R must not appear in both 1st and 3rd Z3 intermissions");
    assert.equal(g.pasilloState.hasSaphy, true, "Saphy must ALWAYS appear in Intermedio 3 before Deux");
});
