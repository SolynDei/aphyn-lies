import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import {
    VOCAL_COOLDOWN_MS,
    VOCAL_VOLUME_MULT,
    VOCAL_BLIP_SCALE,
    VOCAL_REACTION_FAMILIES,
    VOCAL_REACTIONS,
    resolveVocalFamily,
    shouldPlayVocalReaction,
    pickVocalReaction
} from "../js/data/vocal-reactions.js";

test("vocal-reactions bank stays DOM-free, non-verbal, complete on disk and separated from story catalog", () => {
    const src = fs.readFileSync(path.resolve("js/data/vocal-reactions.js"), "utf8");
    assert.equal(/\b(document|window)\./.test(src), false);
    assert.equal(VOCAL_COOLDOWN_MS, 1800);
    assert.equal(VOCAL_VOLUME_MULT, 0.60);
    assert.equal(VOCAL_BLIP_SCALE, 0.25);
    assert.equal(VOCAL_REACTION_FAMILIES.length, 6);
    assert.equal(VOCAL_REACTIONS.length, 24);

    const ids = new Set();
    for (const v of VOCAL_REACTIONS) {
        assert.equal(ids.has(v.id), false, `Duplicate vocal id: ${v.id}`);
        ids.add(v.id);
        assert.ok(v.src.startsWith("assets/audio/voice/reactions/"));
        assert.equal(/\b(veamos|escucha|piloto|hola|mira)\b/i.test(v.label), false, `Real word found in ${v.id}: ${v.label}`);
        const full = path.resolve(v.src);
        assert.ok(fs.existsSync(full), `Missing reaction MP3: ${v.src}`);
        const sz = fs.statSync(full).size;
        assert.ok(sz > 1000 && sz < 25000, `Unexpected size for ${v.src}: ${sz} bytes`);
        assert.ok(v.durSec >= 0.3 && v.durSec <= 1.4, `Unexpected duration for ${v.id}: ${v.durSec}s`);
    }
});

test("resolveVocalFamily, shouldPlayVocalReaction and pickVocalReaction enforce gating & anti-repeat", () => {
    assert.equal(resolveVocalFamily("smug"), "happy");
    assert.equal(resolveVocalFamily("confused"), "surprised");
    assert.equal(resolveVocalFamily("worried"), "sad");
    assert.equal(resolveVocalFamily("angry"), "serious");
    assert.equal(resolveVocalFamily("blush"), "blush");
    assert.equal(resolveVocalFamily("unknown"), "neutral");

    assert.equal(shouldPlayVocalReaction({ speaker: "SAPHYNIEL", portrait: "neutral", text: "Hola" }), true);
    assert.equal(shouldPlayVocalReaction({ speaker: "SAPHYNIEL", portrait: "neutral", voiceSrc: "x.mp3" }), false);
    assert.equal(shouldPlayVocalReaction({ speaker: "SAPHYNIEL", portrait: "neutral", silentVoice: true }), false);
    assert.equal(shouldPlayVocalReaction({ speaker: "SAPHYNIEL", portrait: "neutral", neutralRadioVoice: true }), false);
    assert.equal(shouldPlayVocalReaction({ speaker: "SAPHYNIEL", portrait: "none" }), false);
    assert.equal(shouldPlayVocalReaction({ speaker: "SAPHYNIEL", portrait: "neutral", vocal: false }), false);
    assert.equal(shouldPlayVocalReaction({ speaker: "CONSOLA", portrait: "neutral" }), false);
    assert.equal(shouldPlayVocalReaction({ speaker: "OBSERVACIÓN", portrait: "neutral" }), false);
    assert.equal(shouldPlayVocalReaction({ speaker: "SISTEMA", portrait: "neutral" }), false);
    assert.equal(shouldPlayVocalReaction({ speaker: "UNIDAD-M3R", portrait: "robot" }), false);

    // Anti-repeat within a family
    for (let i = 0; i < 8; i++) {
        const picked = pickVocalReaction({ portrait: "happy", lastId: "sap_hap_1", rng: () => 0 });
        assert.notEqual(picked.id, "sap_hap_1");
        assert.equal(picked.family, "happy");
    }
    assert.equal(pickVocalReaction({ portrait: "neutral", override: "sap_blu_2" }).id, "sap_blu_2");
});
