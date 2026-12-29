import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { DEFAULT_SAVE } from "../js/core/save.js";
import { GIFT_CATALOG } from "../js/data/catalog.js";
import {
    CONSOLE_TOPICS,
    selectConsoleTopicCards,
    getContextualQuip,
    buildGuidanceCompass,
    MEMORY_CG_SCENES,
    CHESS_PUZZLES,
    isChessSolutionMove,
    GIFT_DUPLICATE_TOKEN_REWARD
} from "../js/data/saphy-console.js";
import { isNewBuildAvailable, buildCacheBustedUrl } from "../js/core/cache-updater.js";
import { AFFINITY_MESSAGE_EVENTS } from "../js/dialogue/messages/affinity-saphy.js";
import { interactGardenPlot } from "../js/gameplay/hub/greenhouse-pasillo.js";

test("saphy-console.js stays 100% DOM-free and covers all 5 memories including traje_gancho", () => {
    const src = fs.readFileSync("js/data/saphy-console.js", "utf8");
    assert.ok(!src.includes("document.") && !src.includes("window."));
    assert.equal(MEMORY_CG_SCENES.length, 6);
    assert.ok(MEMORY_CG_SCENES.some((m) => m.id === "traje_gancho"));
    assert.ok(MEMORY_CG_SCENES.some((m) => m.id === "llave_alada"));
    assert.ok(GIFT_CATALOG.traje_gancho);
    assert.ok(GIFT_CATALOG.llave_alada && GIFT_CATALOG.llave_alada.unique === true);
    assert.equal(GIFT_DUPLICATE_TOKEN_REWARD, 2);
});

test("selectConsoleTopicCards prioritizes unread topics and persists read state", () => {
    const save = { ...structuredClone(DEFAULT_SAVE), attempts: 2, affinity: 1, topicsRead: { topic_lluvia: true } };
    const cards = selectConsoleTopicCards(save, 3);
    assert.equal(cards.length, 3);
    assert.ok(cards.every((c) => c.id !== "topic_lluvia" || !c.isNew));
    assert.ok(cards.some((c) => c.isNew));
    assert.ok(getContextualQuip({ ...save, m3rEquippedOutfit: "glitch0417" }).includes("04:17"));
});

test("buildGuidanceCompass adapts primary objective dynamically across restoration and zones", () => {
    const start = buildGuidanceCompass(structuredClone(DEFAULT_SAVE));
    assert.ok(start.primary.title.includes("Cable"));
    assert.ok(start.secondary.length <= 2);

    const z2 = buildGuidanceCompass({
        ...structuredClone(DEFAULT_SAVE),
        refugioQuest: { cableInstalled: true, tvRepaired: true, micInstalled: true, locatorGiven: true },
        enemiesDefeated: { chess_boss: true }
    });
    assert.ok(z2.primary.title.includes("Gran Teatro"));
});

test("All 4 Zone 1 chess puzzles have unique legal mate-in-1 solutions", () => {
    assert.equal(CHESS_PUZZLES.length, 4);
    for (const p of CHESS_PUZZLES) {
        assert.ok(p.pieces[p.solution.from], `Missing piece at ${p.solution.from} in ${p.id}`);
        assert.ok(isChessSolutionMove(p, p.solution.from, p.solution.to));
        assert.ok(!isChessSolutionMove(p, p.solution.from, "h1"));
    }
});

test("Greenhouse harvest grants +1 Lunar Petal; msg_flower_secret and continuation enforce strict Escotilla gates", () => {
    const save = structuredClone(DEFAULT_SAVE);
    save.garden[0] = { stage: 3, seedType: "luna", watered: false, wasWatered: false };
    const g = {
        save, run: null, events: null,
        ui: { toast() {} },
        audio: { playSfx() {} },
        r2d: {},
        nearestStation: { x: 0, y: 0 },
        getEquippedSkill: () => "dash",
        syncHUD() {}
    };
    interactGardenPlot(g, 0);
    assert.equal(save.petals, 1);

    const secretEv = AFFINITY_MESSAGE_EVENTS.find((e) => e.id === "msg_flower_secret");
    const followupEv = AFFINITY_MESSAGE_EVENTS.find((e) => e.id === "msg_affinity_4_flowers_pain");
    assert.ok(secretEv && followupEv);

    // Spending Flores on doors alone or petals must NOT trigger msg_flower_secret
    assert.equal(secretEv.when({
        save: { ...save, attempts: 3, affinity: 6, upgrades: {}, stats: { petalsGiven: 2, flowersGiven: 15, flowerSecretSeen: false } },
        isDirectChat: true
    }), false);
    // Missing 1 attempt or 45/100 affinity keeps it locked
    assert.equal(secretEv.when({
        save: { ...save, attempts: 0, affinity: 6, upgrades: { damage: 2, maxHp: 2 } },
        isDirectChat: true
    }), false);
    assert.equal(secretEv.when({
        save: { ...save, attempts: 1, affinity: 5, upgrades: { damage: 2, maxHp: 2 } },
        isDirectChat: true
    }), false);
    // 4 Escotilla upgrades + 45/100 affinity (6 pts) + >=1 attempt unlocks msg_flower_secret!
    const ready = { ...structuredClone(save), attempts: 2, affinity: 6, upgrades: { damage: 2, maxHp: 2 } };
    assert.equal(secretEv.when({ save: ready, isDirectChat: true }), true);
    secretEv.onConsume({ save: ready });
    assert.equal(ready.stats.flowerSecretSeen, true);
    assert.equal(ready.stats.flowerSecretAtAttempt, 2);
    assert.equal(ready.stats.flowerSecretAtUpgrades, 4);

    // Continuation requires +5 attempts (7+), 50/100 affinity (7+), and +2 extra Escotilla upgrades (6+)
    assert.equal(followupEv.when({ save: { ...ready, attempts: 6, affinity: 7, upgrades: { damage: 3, maxHp: 3 } }, isDirectChat: true }), false);
    assert.equal(followupEv.when({ save: { ...ready, attempts: 7, affinity: 6, upgrades: { damage: 3, maxHp: 3 } }, isDirectChat: true }), false);
    assert.equal(followupEv.when({ save: { ...ready, attempts: 7, affinity: 7, upgrades: { damage: 3, maxHp: 2 } }, isDirectChat: true }), false);
    assert.equal(followupEv.when({ save: { ...ready, attempts: 7, affinity: 7, upgrades: { damage: 3, maxHp: 3 } }, isDirectChat: true }), true);
});

test("cache-updater detects new builds and appends version param safely", () => {
    assert.equal(isNewBuildAvailable("20261228-1000", "20261228-1000"), false);
    assert.equal(isNewBuildAvailable("20261228-1000", "20261228-2225"), true);
    assert.ok(buildCacheBustedUrl("https://solyndei.github.io/aphyn-lies/", "20261228-2225").includes("v=20261228-2225"));
    assert.ok(fs.existsSync("version.json"));
});
