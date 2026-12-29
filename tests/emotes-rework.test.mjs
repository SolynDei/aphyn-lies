import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import {
    EMOTE_CATEGORIES,
    EMOTE_RADIAL_SLOTS,
    EMOTE_MAP,
    EMOTE_LIST,
    DEFAULT_FAVORITE_EMOTES,
    MAX_FAVORITE_EMOTES,
    isEmoteUnlocked,
    sanitizeFavoriteEmotes,
    toggleFavoriteEmote,
    getEmotesForCategory,
    buildEmoteIconSvg
} from "../js/data/emotes-catalog.js";
import {
    triggerEmote,
    updateEmoteTick,
    cancelDanceEmote,
    buildEmoteIconSvg as reexportedBuildEmoteIconSvg
} from "../js/gameplay/emotes.js";
import { computeHudResourceVisibility } from "../js/ui/hud-and-scanner.js";
import { drawEmoteFx } from "../js/engine/render-layers/entities/emotes-fx.js";
import { DEFAULT_SAVE, loadSave, getSlotStorageKey } from "../js/core/save.js";

test("emotes catalog & gameplay modules are DOM-free and complete", () => {
    const root = process.cwd();
    const catalogSrc = fs.readFileSync(path.join(root, "js/data/emotes-catalog.js"), "utf8");
    const gameplaySrc = fs.readFileSync(path.join(root, "js/gameplay/emotes.js"), "utf8");
    assert.ok(!/\bdocument\./.test(catalogSrc), "emotes-catalog.js must not touch document");
    assert.ok(!/\bwindow\./.test(catalogSrc), "emotes-catalog.js must not touch window");
    assert.ok(!/\bdocument\./.test(gameplaySrc), "emotes.js must not touch document");
    assert.ok(!/\bwindow\./.test(gameplaySrc), "emotes.js must not touch window");

    assert.equal(reexportedBuildEmoteIconSvg, buildEmoteIconSvg, "emotes.js must re-export buildEmoteIconSvg");
    assert.equal(EMOTE_RADIAL_SLOTS.length, 4);
    assert.deepEqual(
        EMOTE_RADIAL_SLOTS.map((s) => s.id),
        ["emotions", "dances", "gestures", "favorites"]
    );
    assert.equal(EMOTE_CATEGORIES.length, 3);
    assert.equal(EMOTE_LIST.length, 34);

    const ids = new Set(EMOTE_LIST.map((e) => e.id));
    assert.equal(ids.size, 34, "all emote ids must be unique");

    for (const item of EMOTE_LIST) {
        const svg = buildEmoteIconSvg(item.id, 24);
        assert.ok(svg.startsWith("<svg ") && svg.endsWith("</svg>"), `invalid SVG for ${item.id}`);
        assert.ok(svg.includes("shape-rendering=\"crispEdges\""), `missing crispEdges on ${item.id}`);
        assert.ok(svg.includes("<rect "), `missing rects on ${item.id}`);
    }
});

test("winter waltz 16-bit audio track exists and is non-empty", () => {
    const mp3Path = path.join(process.cwd(), "assets/audio/bgm/winter_waltz_16bit.mp3");
    assert.ok(fs.existsSync(mp3Path), "winter_waltz_16bit.mp3 must exist");
    const stat = fs.statSync(mp3Path);
    assert.ok(stat.size > 100_000, `winter_waltz_16bit.mp3 too small: ${stat.size}`);
    assert.equal(EMOTE_MAP.snowman_duet.musicSrc, "assets/audio/bgm/winter_waltz_16bit.mp3");
});

test("snowman_duet stays locked until refugio is 100% restored", () => {
    const lockedSave = { refugioQuest: { locatorGiven: false }, favoriteEmotes: ["happy"] };
    const unlockedSave = { refugioQuest: { locatorGiven: true }, favoriteEmotes: ["happy"] };

    assert.equal(isEmoteUnlocked("happy", lockedSave), true);
    assert.equal(isEmoteUnlocked("snowman_duet", lockedSave), false);
    assert.equal(isEmoteUnlocked("snowman_duet", unlockedSave), true);

    const toasts = [];
    const gLocked = {
        save: lockedSave,
        emote: null,
        ship: { x: 100, y: 100 },
        audio: { beep() {}, playSfx() {}, setVoiceDucking() {} },
        ui: { toast(msg) { toasts.push(msg); } },
        events: { emit() {} }
    };
    assert.equal(triggerEmote(gLocked, "snowman_duet"), null);
    assert.equal(gLocked.emote, null);
    assert.equal(toasts.length, 1);
    assert.match(toasts[0], /Bloqueado/i);

    const gUnlocked = { ...gLocked, save: unlockedSave };
    const started = triggerEmote(gUnlocked, "snowman_duet");
    assert.ok(started);
    assert.equal(started.id, "snowman_duet");
    assert.equal(cancelDanceEmote(gUnlocked), true);
    assert.equal(gUnlocked.emote, null);
});

test("favorites sanitize, persist via save.js, and toggle up to max cap", () => {
    assert.deepEqual(DEFAULT_SAVE.favoriteEmotes, DEFAULT_FAVORITE_EMOTES);
    const prevStorage = globalThis.localStorage;
    const store = new Map();
    globalThis.localStorage = {
        getItem(k) { return store.has(k) ? store.get(k) : null; },
        setItem(k, v) { store.set(k, String(v)); },
        removeItem(k) { store.delete(k); }
    };
    try {
        store.set(getSlotStorageKey(0), JSON.stringify({ favoriteEmotes: ["happy", "nonexistent", "happy", "waltz", 123] }));
        const migrated = loadSave(0);
        assert.deepEqual(migrated.favoriteEmotes, ["happy", "waltz"]);
    } finally {
        globalThis.localStorage = prevStorage;
    }

    assert.deepEqual(sanitizeFavoriteEmotes(null), DEFAULT_FAVORITE_EMOTES);

    const save = { favoriteEmotes: ["happy"] };
    assert.equal(toggleFavoriteEmote(save, "crab_rave").added, true);
    assert.deepEqual(save.favoriteEmotes, ["happy", "crab_rave"]);
    assert.equal(getEmotesForCategory("favorites", save).map((e) => e.id).join(","), "happy,crab_rave");
    assert.equal(toggleFavoriteEmote(save, "happy").added, false);
    assert.deepEqual(save.favoriteEmotes, ["crab_rave"]);

    for (const item of EMOTE_LIST) toggleFavoriteEmote(save, item.id);
    assert.equal(save.favoriteEmotes.length, MAX_FAVORITE_EMOTES);
});

test("all 34 emotes tick cleanly with finite ship pose and cancel dance on move/fire", () => {
    for (const item of EMOTE_LIST) {
        const g = {
            save: { refugioQuest: { locatorGiven: true } },
            emote: null,
            ship: { x: 200, y: 180, emoteOffX: 0, emoteOffY: 0, emoteRot: 0, emoteScaleX: 1, emoteScaleY: 1 },
            audio: { beep() {}, playSfx() {}, setVoiceDucking() {} },
            ui: { toast() {} },
            events: { emit() {} }
        };
        assert.ok(triggerEmote(g, item.id), `failed to trigger ${item.id}`);
        for (let i = 0; i < 6; i++) updateEmoteTick(g, 0.25, false, false);
        assert.ok(Number.isFinite(g.ship.emoteOffX), `non-finite offX for ${item.id}`);
        assert.ok(Number.isFinite(g.ship.emoteOffY), `non-finite offY for ${item.id}`);
        assert.ok(Number.isFinite(g.ship.emoteRot), `non-finite rot for ${item.id}`);
        assert.ok(Number.isFinite(g.ship.emoteScaleX), `non-finite scaleX for ${item.id}`);
        assert.ok(Number.isFinite(g.ship.emoteScaleY), `non-finite scaleY for ${item.id}`);

        if (item.cat === "dances") {
            updateEmoteTick(g, 0.016, true, false);
            assert.equal(g.emote, null, `dance ${item.id} must cancel on movement`);
        }
    }
});

test("drawEmoteFx renders snowman_duet headless without sprites or DOM errors", () => {
    const mockGrad = { addColorStop() {} };
    const ctx = {
        save() {}, restore() {}, translate() {}, rotate() {}, scale() {},
        beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, ellipse() {},
        fill() {}, stroke() {}, fillRect() {}, setLineDash() {}, drawImage() {},
        createRadialGradient() { return mockGrad; },
        createLinearGradient() { return mockGrad; },
        fillStyle: "", strokeStyle: "", lineWidth: 1, globalAlpha: 1, imageSmoothingEnabled: false
    };
    const ship = { x: 400, y: 300, emoteOffX: -12, emoteOffY: -4, dead: false };
    assert.doesNotThrow(() => {
        drawEmoteFx(ctx, ship, { id: "snowman_duet", cat: "dances", t: 4.2, dur: 999 }, 4.2, null);
    });
    assert.doesNotThrow(() => {
        drawEmoteFx(ctx, ship, { id: "snowman_duet", cat: "dances", t: 1.1, dur: 999 }, 1.1, { saphyIdle: null, saphyBlink: null });
    });
});

test("HUD shows flowers/petals/tokens/gifts across all Refugio wings while seeds stay Greenhouse-only", () => {
    const save = { flores: 42, petals: 7, m3rTokens: 2, gifts: ["x"], seeds: 14, seedBag: { luna: 14 } };
    const armory = computeHudResourceVisibility({ mode: "REFUGIO", refugioZone: "armory", save, run: { gold: 0 } });
    assert.equal(armory.showFlowers, true);
    assert.equal(armory.showPetals, true);
    assert.equal(armory.showTokens, true);
    assert.equal(armory.showGifts, true);
    assert.equal(armory.showSeeds, false);

    const central = computeHudResourceVisibility({ mode: "REFUGIO", refugioZone: "central", save, run: { gold: 0 } });
    assert.equal(central.showFlowers, true);
    assert.equal(central.showSeeds, false);

    const gh = computeHudResourceVisibility({ mode: "REFUGIO", refugioZone: "greenhouse", save, run: { gold: 0 } });
    assert.equal(gh.showFlowers, true);
    assert.equal(gh.showSeeds, true);

    const combatCleared = computeHudResourceVisibility({ mode: "COMBAT", roomState: { cleared: true }, save, run: { gold: 50 } });
    assert.equal(combatCleared.showGold, true);
    assert.equal(combatCleared.showSeeds, false);
    assert.equal(combatCleared.showFlowers, false);
});
