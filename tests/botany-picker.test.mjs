import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import {
    SEED_VARIETIES,
    getAvailableSeedVarieties,
    consumeSeedById
} from "../js/data/flowers.js";
import {
    plantSeedInPlot,
    interactGardenPlot,
    claimPasilloProp
} from "../js/gameplay/hub/greenhouse-pasillo.js";

function withMockLocalStorage(fn) {
    const prevDesc = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
    const store = new Map();
    const mockStorage = {
        getItem(k) { return store.has(k) ? store.get(k) : null; },
        setItem(k, v) { store.set(k, String(v)); },
        removeItem(k) { store.delete(k); },
        clear() { store.clear(); }
    };
    Object.defineProperty(globalThis, "localStorage", {
        value: mockStorage,
        configurable: true,
        writable: true
    });
    try {
        return fn(store);
    } finally {
        if (prevDesc) {
            Object.defineProperty(globalThis, "localStorage", prevDesc);
        } else {
            delete globalThis.localStorage;
        }
    }
}

function makeHeadlessGame(saveOverrides = {}) {
    const toasts = [];
    const openPanelCalls = [];
    let closePanelCount = 0;
    const spawnedOrbs = [];

    const save = {
        metIntro: true,
        flores: 0,
        seeds: 0,
        seedBag: { luna: 0, aurora: 0, eclipse: 0 },
        garden: Array.from({ length: 6 }, () => ({
            stage: 0,
            seedType: "luna",
            watered: false,
            wasWatered: false
        })),
        unlockedWeapons: ["pulse"],
        equippedWeapon: "pulse",
        unlockedSkills: [],
        skillParts: {},
        refugioQuest: {},
        stats: {},
        ...saveOverrides
    };

    const g = {
        mode: "REFUGIO",
        save,
        run: { gold: 0 },
        pasilloState: { floor: 2 },
        ship: { x: 0, y: 0 },
        nearestStation: { x: 555, y: -390 },
        stations: [],
        getEquippedSkill() { return null; },
        saveRunCheckpoint() {},
        syncHUD() {},
        audio: { playSfx() {} },
        r2d: {
            spawnRing() {},
            spawnParticles() {},
            spawnTeleportOrb(x, y, kind, color, onCollect) {
                spawnedOrbs.push({ x, y, kind, color, onCollect });
            }
        },
        ui: {
            toast(msg) { toasts.push(msg); },
            openPanel(cfg) { openPanelCalls.push(cfg); },
            closePanel() { closePanelCount += 1; }
        }
    };

    return {
        g,
        toasts,
        openPanelCalls,
        getClosePanelCount: () => closePanelCount,
        spawnedOrbs
    };
}

test("getAvailableSeedVarieties returns deterministic luna->aurora->eclipse order, omits zeros, and handles legacy fallback", () => {
    assert.deepEqual(getAvailableSeedVarieties(null), []);
    assert.deepEqual(getAvailableSeedVarieties({ seeds: 0, seedBag: { luna: 0, aurora: 0, eclipse: 0 } }), []);

    // Even when keys are inserted out of order, output order is strictly luna, aurora, eclipse with zero counts omitted
    const ordered = getAvailableSeedVarieties({
        seeds: 5,
        seedBag: { eclipse: 3, luna: 2, aurora: 0 }
    });
    assert.deepEqual(
        ordered.map((entry) => [entry.spec, entry.count]),
        [
            [SEED_VARIETIES.luna, 2],
            [SEED_VARIETIES.eclipse, 3]
        ]
    );

    const allThree = getAvailableSeedVarieties({
        seeds: 6,
        seedBag: { eclipse: 1, aurora: 4, luna: 1 }
    });
    assert.deepEqual(
        allThree.map((entry) => entry.spec.id),
        ["luna", "aurora", "eclipse"]
    );

    // Legacy fallback when seedBag totals 0 or is missing while save.seeds > 0
    assert.deepEqual(
        getAvailableSeedVarieties({ seeds: 4, seedBag: { luna: 0, aurora: 0, eclipse: 0 } }),
        [{ spec: SEED_VARIETIES.luna, count: 4 }]
    );
    assert.deepEqual(
        getAvailableSeedVarieties({ seeds: 2 }),
        [{ spec: SEED_VARIETIES.luna, count: 2 }]
    );
});

test("consumeSeedById decrements only chosen variety, guards invalid/unavailable, and supports legacy luna fallback", () => {
    const save = {
        seeds: 5,
        seedBag: { luna: 1, aurora: 2, eclipse: 2 }
    };
    const picked = consumeSeedById(save, "aurora");
    assert.equal(picked, SEED_VARIETIES.aurora);
    assert.deepEqual(save.seedBag, { luna: 1, aurora: 1, eclipse: 2 });
    assert.equal(save.seeds, 4);

    // Unavailable or invalid variety returns null without mutating counts
    assert.equal(consumeSeedById(save, "invalid"), null);
    assert.deepEqual(save.seedBag, { luna: 1, aurora: 1, eclipse: 2 });
    assert.equal(save.seeds, 4);

    const emptyAurora = { seeds: 1, seedBag: { luna: 1, aurora: 0, eclipse: 0 } };
    assert.equal(consumeSeedById(emptyAurora, "aurora"), null);
    assert.deepEqual(emptyAurora.seedBag, { luna: 1, aurora: 0, eclipse: 0 });
    assert.equal(emptyAurora.seeds, 1);

    // Legacy fallback: bag sums to 0 and save.seeds > 0
    const legacySave = { seeds: 2, seedBag: { luna: 0, aurora: 0, eclipse: 0 } };
    assert.equal(consumeSeedById(legacySave, "aurora"), null);
    assert.equal(legacySave.seeds, 2);

    const legacyPicked = consumeSeedById(legacySave, "luna");
    assert.equal(legacyPicked, SEED_VARIETIES.luna);
    assert.equal(legacySave.seeds, 1);
    assert.deepEqual(legacySave.seedBag, { luna: 0, aurora: 0, eclipse: 0 });
});

test("plantSeedInPlot and interactGardenPlot handle empty, single-variety, and multi-variety headless flows", () => {
    withMockLocalStorage((store) => {
        // plantSeedInPlot guards non-zero stage and missing seeds
        const guardCtx = makeHeadlessGame({
            seeds: 1,
            seedBag: { luna: 1, aurora: 0, eclipse: 0 }
        });
        guardCtx.g.save.garden[0].stage = 1;
        assert.equal(plantSeedInPlot(guardCtx.g, 0, "luna"), false);
        assert.equal(guardCtx.g.save.seeds, 1);
        assert.equal(plantSeedInPlot(guardCtx.g, 1, "eclipse"), false);
        assert.equal(guardCtx.g.save.garden[1].stage, 0);

        // Valid plantSeedInPlot mutates plot fields & persists save
        guardCtx.g.save.garden[1].watered = true;
        guardCtx.g.save.garden[1].wasWatered = true;
        assert.equal(plantSeedInPlot(guardCtx.g, 1, "luna"), true);
        assert.deepEqual(guardCtx.g.save.garden[1], {
            stage: 1,
            seedType: "luna",
            watered: false,
            wasWatered: false
        });
        assert.equal(guardCtx.g.save.seeds, 0);
        assert.ok(store.has("aphyn_lies_save_v1"), "persistSave should write to localStorage");

        // interactGardenPlot on stage 0 with 0 seeds toasts and leaves stage 0
        const emptyCtx = makeHeadlessGame({
            seeds: 0,
            seedBag: { luna: 0, aurora: 0, eclipse: 0 }
        });
        interactGardenPlot(emptyCtx.g, 0);
        assert.equal(emptyCtx.g.save.garden[0].stage, 0);
        assert.equal(emptyCtx.openPanelCalls.length, 0);
        assert.equal(emptyCtx.toasts.length, 1);

        // interactGardenPlot on stage 0 with 1 variety auto-plants without opening panel
        const singleCtx = makeHeadlessGame({
            seeds: 2,
            seedBag: { luna: 0, aurora: 2, eclipse: 0 }
        });
        interactGardenPlot(singleCtx.g, 2);
        assert.equal(singleCtx.openPanelCalls.length, 0);
        assert.deepEqual(singleCtx.g.save.garden[2], {
            stage: 1,
            seedType: "aurora",
            watered: false,
            wasWatered: false
        });
        assert.equal(singleCtx.g.save.seedBag.aurora, 1);
        assert.equal(singleCtx.g.save.seeds, 1);

        // interactGardenPlot on stage 0 with 2+ varieties opens picker panel and plants selected card
        const multiCtx = makeHeadlessGame({
            seeds: 3,
            seedBag: { luna: 1, aurora: 0, eclipse: 2 }
        });
        interactGardenPlot(multiCtx.g, 3);
        assert.equal(multiCtx.openPanelCalls.length, 1);
        const panelCfg = multiCtx.openPanelCalls[0];
        assert.equal(panelCfg.cards.length, 2);
        assert.match(panelCfg.cards[0].title, /Lunar/);
        assert.match(panelCfg.cards[1].title, /Eclipse/);

        panelCfg.cards[1].onSelect();
        assert.equal(multiCtx.getClosePanelCount(), 1);
        assert.deepEqual(multiCtx.g.save.garden[3], {
            stage: 1,
            seedType: "eclipse",
            watered: false,
            wasWatered: false
        });
        assert.equal(multiCtx.g.save.seedBag.eclipse, 1);
        assert.equal(multiCtx.g.save.seedBag.luna, 1);
        assert.equal(multiCtx.g.save.seeds, 2);
    });
});

test("claimPasilloProp drops bonus seed on gold/flower when Math.random < 0.28 and never on invalid rewardKind", () => {
    withMockLocalStorage(() => {
        const origRandom = Math.random;
        try {
            Math.random = () => 0.1;

            for (const rewardKind of ["gold", "flower"]) {
                const ctx = makeHeadlessGame();
                const st = { x: 0, y: 12, color: "#e5c158", rewardKind };
                claimPasilloProp(ctx.g, st);
                const seedOrbs = ctx.spawnedOrbs.filter((orb) => orb.kind === "seed");
                assert.equal(seedOrbs.length, 1, `expected 1 bonus seed orb for ${rewardKind}`);
                seedOrbs[0].onCollect();
                assert.equal(ctx.g.save.seeds, 1, `collecting bonus seed orb increments save.seeds for ${rewardKind}`);
            }

            // Invalid rewardKind must NOT drop a bonus seed even when Math.random < 0.28
            const invalidCtx = makeHeadlessGame();
            claimPasilloProp(invalidCtx.g, { x: 0, y: 12, color: "#fff", rewardKind: "other" });
            assert.equal(
                invalidCtx.spawnedOrbs.filter((orb) => orb.kind === "seed").length,
                0,
                "invalid rewardKind must not spawn bonus seed"
            );
            assert.equal(invalidCtx.g.save.seeds, 0);

            // High random roll (>= 0.28) does not drop bonus seed on gold/flower
            Math.random = () => 0.5;
            const noDropCtx = makeHeadlessGame();
            claimPasilloProp(noDropCtx.g, { x: 0, y: 12, color: "#e5c158", rewardKind: "gold" });
            assert.equal(noDropCtx.spawnedOrbs.filter((orb) => orb.kind === "seed").length, 0);
        } finally {
            Math.random = origRandom;
        }
    });
});

test("botany/hub modules stay DOM-free and panels.js does not import greenhouse-pasillo.js", () => {
    const files = [
        "js/data/flowers.js",
        "js/gameplay/hub/panels.js",
        "js/gameplay/hub/greenhouse-pasillo.js"
    ];
    for (const rel of files) {
        const src = fs.readFileSync(path.resolve(rel), "utf8");
        assert.ok(!/\bdocument\./.test(src), `${rel} must contain zero document. references`);
        assert.ok(!/\bwindow\./.test(src), `${rel} must contain zero window. references`);
    }

    const panelsSrc = fs.readFileSync(path.resolve("js/gameplay/hub/panels.js"), "utf8");
    assert.ok(
        !/greenhouse-pasillo\.js/.test(panelsSrc),
        "panels.js must not import greenhouse-pasillo.js"
    );
});
