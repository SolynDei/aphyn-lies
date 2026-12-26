import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { PERMANENT_UPGRADES, EXPLORE_SPEED_STEP, getExploreSpeedMult } from "../js/data/catalog.js";
import { DEFAULT_SAVE } from "../js/core/save.js";
import { getUpgradeNextCost } from "../js/ui/upgrades-menu.js";
import {
    EMOTE_CATEGORIES, getEmoteById, createEmotePacket,
    triggerEmote, updateEmoteTick, cancelDanceEmote
} from "../js/gameplay/emotes.js";
import { ensureRealityRun } from "../js/gameplay/reality-mode.js";

test("upgrade pricing only scales with that upgrade's own level, never total ranks", () => {
    const dmg = PERMANENT_UPGRADES.find((u) => u.key === "damage");
    const spd = PERMANENT_UPGRADES.find((u) => u.key === "exploreSpeed");
    assert.ok(dmg && spd, "damage and exploreSpeed upgrades must exist");

    // Passing huge totalRanks must NOT inflate the price!
    assert.equal(getUpgradeNextCost(dmg, 0, 0), dmg.costs[0]);
    assert.equal(getUpgradeNextCost(dmg, 0, 25), dmg.costs[0]);
    assert.equal(getUpgradeNextCost(dmg, 2, 0), dmg.costs[2]);
    assert.equal(getUpgradeNextCost(dmg, 2, 40), dmg.costs[2]);
    assert.equal(getUpgradeNextCost(dmg, dmg.maxLevel, 10), 0);

    // Price strictly rises only when that upgrade itself advances
    assert.ok(getUpgradeNextCost(spd, 1) > getUpgradeNextCost(spd, 0));
    assert.ok(getUpgradeNextCost(spd, 2) > getUpgradeNextCost(spd, 1));
    assert.ok(getUpgradeNextCost(spd, 3) > getUpgradeNextCost(spd, 2));
});

test("exploreSpeed exists in catalog & save, gives 4x4=16 matrix, and only boosts out-of-combat speed", () => {
    assert.equal(PERMANENT_UPGRADES.length, 16, "matrix should hold exactly 16 upgrades (4x4)");
    assert.equal(DEFAULT_SAVE.upgrades.exploreSpeed, 0);

    assert.equal(getExploreSpeedMult({ upgrades: { exploreSpeed: 0 } }), 1);
    assert.equal(getExploreSpeedMult({ upgrades: { exploreSpeed: 2 } }), 1 + 2 * EXPLORE_SPEED_STEP);
    assert.equal(getExploreSpeedMult({ upgrades: { exploreSpeed: 99 } }), 1 + 4 * EXPLORE_SPEED_STEP);

    const gBase = { save: { upgrades: { moveSpeed: 0, exploreSpeed: 0 } }, run: null };
    ensureRealityRun(gBase, true);
    const gFast = { save: { upgrades: { moveSpeed: 0, exploreSpeed: 4 } }, run: null };
    ensureRealityRun(gFast, true);

    assert.ok(gFast.run.baseExploreSpeed > gBase.run.baseExploreSpeed, "exploreSpeed must boost exploration speed");
    assert.equal(gFast.run.baseCombatSpeed, gBase.run.baseCombatSpeed, "exploreSpeed must NOT alter combat speed");
});

test("emotes module is DOM-free, has 3 categories, emits packets, and cancels dances on move/fire", () => {
    const src = fs.readFileSync(path.resolve("js/gameplay/emotes.js"), "utf8");
    assert.ok(!/\bdocument\./.test(src), "emotes.js must stay DOM-free");
    assert.ok(!/\bwindow\./.test(src), "emotes.js must stay window-free");

    assert.deepEqual(EMOTE_CATEGORIES.map((c) => c.id), ["emotions", "dances", "gestures"]);
    assert.ok(getEmoteById("happy") && getEmoteById("waltz") && getEmoteById("clock"));

    const pkt = createEmotePacket("clock");
    assert.equal(pkt.id, "clock");
    assert.equal(pkt.cat, "gestures");
    assert.equal(typeof pkt.ts, "number");

    const emitted = [];
    const g = {
        ship: { x: 10, y: 20, emoteOffX: 0, emoteOffY: 0, emoteRot: 0, emoteScaleX: 1, emoteScaleY: 1 },
        emote: null,
        events: { emit: (ev, data) => emitted.push({ ev, data }) }
    };

    // Dance animates continuously while idle, then cancels immediately when moving or firing
    triggerEmote(g, "waltz");
    assert.equal(g.emote.id, "waltz");
    assert.equal(emitted.length, 1);
    updateEmoteTick(g, 0.25, false, false);
    assert.ok(g.emote !== null);
    assert.ok(g.ship.emoteOffX !== 0 || g.ship.emoteRot !== 0, "dance must move visual offset");
    updateEmoteTick(g, 0.05, true, false);
    assert.equal(g.emote, null, "moving must cancel dance immediately");
    assert.equal(g.ship.emoteOffX, 0);

    // Firing also cancels dance
    triggerEmote(g, "spin");
    updateEmoteTick(g, 0.05, false, true);
    assert.equal(g.emote, null, "firing must cancel dance immediately");

    // Gesture speech bubble persists even while moving until duration expires
    triggerEmote(g, "wave");
    updateEmoteTick(g, 0.5, true, true);
    assert.equal(g.emote?.id, "wave", "gesture bubble should remain visible while moving");
    updateEmoteTick(g, 3.0, false, false);
    assert.equal(g.emote, null, "gesture expires after duration");
    assert.equal(cancelDanceEmote(g), false);
});
