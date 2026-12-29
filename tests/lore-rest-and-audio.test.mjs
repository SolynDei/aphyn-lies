import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { REST_ROOM_LORE_ENTRIES } from "../js/dialogue/messages/rest-quarters.js";
import { DEFAULT_SAVE, loadSave, persistSave } from "../js/core/save.js";
import { VOICE_TEST_ENTRIES } from "../js/data/voice-test-catalog.js";

function installMemoryStorage() {
    const store = new Map();
    globalThis.localStorage = {
        getItem: (k) => (store.has(k) ? store.get(k) : null),
        setItem: (k, v) => { store.set(k, String(v)); },
        removeItem: (k) => { store.delete(k); },
        clear: () => { store.clear(); }
    };
    return store;
}

test("lore_rest defines 6 unique canonical, DOM-free crew lore entries without Aphyn finale spoilers", () => {
    const src = fs.readFileSync(path.resolve("js/dialogue/messages/rest-quarters.js"), "utf8");
    assert.equal(/\b(document|window)\./.test(src), false);
    assert.equal(REST_ROOM_LORE_ENTRIES.length, 6);

    const ids = new Set();
    for (const e of REST_ROOM_LORE_ENTRIES) {
        assert.ok(!ids.has(e.id), `Duplicate lore_rest id: ${e.id}`);
        ids.add(e.id);
        assert.ok(Array.isArray(e.lines) && e.lines.length >= 2);
        const joined = e.lines.map((l) => l.text).join(" ");
        assert.equal(/aphyn|aphyl/i.test(joined), false, "lore_rest must not spoil Aphyn twist");
        assert.equal(e.lines.every((l) => l.portrait === "none"), true);
    }
});

test("save.js persists and clamps independent musicVolume, sfxVolume, and voiceVolume", () => {
    const store = installMemoryStorage();
    assert.ok(DEFAULT_SAVE.settings.musicVolume > 0 && DEFAULT_SAVE.settings.musicVolume <= 1);
    assert.ok(DEFAULT_SAVE.settings.sfxVolume > 0 && DEFAULT_SAVE.settings.sfxVolume <= 1);
    assert.ok(DEFAULT_SAVE.settings.voiceVolume > 0 && DEFAULT_SAVE.settings.voiceVolume <= 1);

    const s = structuredClone(DEFAULT_SAVE);
    s.settings.musicVolume = 0.25;
    s.settings.sfxVolume = 0.4;
    s.settings.voiceVolume = 1.0;
    persistSave(s);
    const loaded = loadSave();
    assert.equal(loaded.settings.musicVolume, 0.25);
    assert.equal(loaded.settings.sfxVolume, 0.4);
    assert.equal(loaded.settings.voiceVolume, 1.0);

    store.set("aphyn_lies_save_v1", JSON.stringify({
        skillProgV2: true,
        settings: { musicVolume: 5, sfxVolume: -2, voiceVolume: "bad" }
    }));
    const clamped = loadSave();
    assert.equal(clamped.settings.musicVolume, 1);
    assert.equal(clamped.settings.sfxVolume, 0);
    assert.equal(clamped.settings.voiceVolume, DEFAULT_SAVE.settings.voiceVolume);
});

test("All 50 UNIDAD-M3R voice MP3 files exist on disk and are registered in VOICE_TEST_ENTRIES", () => {
    const m3rEntries = VOICE_TEST_ENTRIES.filter((e) => e.character === "M3R");
    assert.equal(m3rEntries.length, 50);
    for (const e of m3rEntries) {
        assert.ok(fs.existsSync(path.resolve(e.src)), `Missing M3R audio: ${e.src}`);
        assert.ok(fs.statSync(path.resolve(e.src)).size > 5000, `Suspiciously small MP3: ${e.src}`);
    }
});
