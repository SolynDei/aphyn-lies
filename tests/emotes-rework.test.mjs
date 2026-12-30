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
    DUET_TIMELINE,
    getSnowmanDuetChoreography,
    buildEmoteIconSvg as reexportedBuildEmoteIconSvg
} from "../js/gameplay/emotes.js";
import { computeHudResourceVisibility } from "../js/ui/hud-and-scanner.js";
import { drawEmoteFx, drawSnowmanDuetStage } from "../js/engine/render-layers/entities/emotes-fx.js";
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

test("drawEmoteFx and drawSnowmanDuetStage render snowman_duet headless with off-screen beams and balanced state", () => {
    const mockGrad = { addColorStop() {} };
    const gradYs = [];
    const stack = [];
    let comp = "source-over";
    const ctx = {
        get globalCompositeOperation() { return comp; },
        set globalCompositeOperation(v) { comp = v; },
        save() { stack.push({ comp, a: this.globalAlpha }); },
        restore() { const s = stack.pop(); if (s) { comp = s.comp; this.globalAlpha = s.a; } },
        translate() {}, rotate() {}, scale() {},
        beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {},
        fill() {}, stroke() {}, fillRect() {}, setLineDash() {}, drawImage() {},
        createRadialGradient() { return mockGrad; },
        createLinearGradient(_x1, y1) { gradYs.push(y1); return mockGrad; },
        fillStyle: "", strokeStyle: "", lineWidth: 1, globalAlpha: 1, imageSmoothingEnabled: false
    };
    const ship = { x: 400, y: 300, emoteOffX: -12, emoteOffY: -4, dead: false };
    const fakeSpr = { complete: true, naturalWidth: 48, naturalHeight: 60 };
    for (const t of [1.1, 4.2, 18.4, 34.0]) {
        gradYs.length = 0;
        assert.doesNotThrow(() => {
            drawSnowmanDuetStage(ctx, ship, { id: "snowman_duet", cat: "dances", t, dur: 999 }, t);
        });
        assert.equal(stack.length, 0, "stage save/restore must stay balanced");
        assert.equal(comp, "source-over", "stage must restore composite mode");
        assert.ok(gradYs.some((y) => y < ship.y - 500), "spotlights must originate far off-screen above");

        assert.doesNotThrow(() => {
            drawEmoteFx(ctx, ship, { id: "snowman_duet", cat: "dances", t, dur: 999 }, t, { saphyIdle: fakeSpr, saphyBlink: null });
        });
        assert.equal(stack.length, 0, "fx save/restore must stay balanced");
        assert.equal(comp, "source-over", "fx must restore composite mode");
    }
    assert.doesNotThrow(() => {
        drawEmoteFx(ctx, ship, { id: "snowman_duet", cat: "dances", t: 4.2, dur: 999 }, 4.2, null);
    });
});

test("getSnowmanDuetChoreography covers build, chorus angles, tag outro & finite spotlight FX", () => {
    const build = getSnowmanDuetChoreography(2.0);
    const chorusA = getSnowmanDuetChoreography(DUET_TIMELINE.buildEnd + 0.5);
    const chorusB = getSnowmanDuetChoreography(DUET_TIMELINE.buildEnd + DUET_TIMELINE.beatDur * 4 + 0.5);
    const chorusC = getSnowmanDuetChoreography(DUET_TIMELINE.buildEnd + DUET_TIMELINE.beatDur * 8 + 0.5);
    const tag = getSnowmanDuetChoreography(DUET_TIMELINE.chorusEnd + 2.0);

    assert.equal(build.phase, "build");
    assert.equal(chorusA.phase, "chorus");
    assert.equal(chorusB.phase, "chorus");
    assert.equal(chorusC.phase, "chorus");
    assert.equal(tag.phase, "tag");

    // Distinct camera tilts and stronger zoom/dim during chorus drop!
    assert.ok(chorusA.zoom > build.zoom, "chorus must zoom tighter than intro build");
    assert.ok(chorusA.dimAlpha > build.dimAlpha, "chorus must dim stage deeper than intro");
    assert.ok(chorusA.tiltDeg < 0 && chorusC.tiltDeg > 0, "chorus must cut between opposite Dutch angles");

    for (const s of [build, chorusA, chorusB, chorusC, tag, getSnowmanDuetChoreography(DUET_TIMELINE.loopDur + 1.0)]) {
        for (const k of ["zoom", "tilt", "panX", "panY", "dimAlpha", "spotIntensity", "shipOffX", "shipOffY", "holoOffX", "holoOffY"]) {
            assert.ok(Number.isFinite(s[k]), `non-finite ${k}`);
        }
    }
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
