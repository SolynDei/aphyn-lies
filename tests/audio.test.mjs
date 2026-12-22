import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { ADAPTIVE_SCORES, m2f } from "../js/data/music-scores.js";
import { GameAudio } from "../js/engine/audio.js";

test("m2f maps A4=440Hz and scales octaves properly", () => {
    assert.equal(m2f(69), 440);
    assert.equal(m2f(81), 880);
    assert.equal(m2f(57), 220);
});

test("every ADAPTIVE_SCORE has 64 steps (8 bars A/B) and valid array lengths", () => {
    const keys = Object.keys(ADAPTIVE_SCORES);
    assert.ok(keys.length >= 11);

    for (const key of keys) {
        const sc = ADAPTIVE_SCORES[key];
        assert.equal(sc.len, 64, `${key} should have 64 steps`);
        assert.equal(sc.chords.length, 8, `${key} should have 8 chords (4 A + 4 B)`);
        assert.equal(sc.bass.length, 8, `${key} should have 8 bass notes (4 A + 4 B)`);
        assert.ok(sc.bpm >= 60 && sc.bpm <= 180, `${key} BPM out of range`);

        for (const stemName of ["stemA", "stemB", "stemC"]) {
            const stem = sc[stemName] || {};
            for (const [layer, val] of Object.entries(stem)) {
                if (Array.isArray(val)) {
                    assert.equal(val.length, 64, `${key}.${stemName}.${layer} must have length 64`);
                }
            }
        }
    }
});

test("tracks use distinct harmonic keys/progressions and boss modulates in Section B", () => {
    const sig = (k) => ADAPTIVE_SCORES[k].bass.join(",");
    const uniqueCombat = new Set([sig("combat_f1"), sig("combat_f2"), sig("combat_f3"), sig("miniboss"), sig("boss")]);
    assert.equal(uniqueCombat.size, 5, "All 5 combat/boss tracks must have distinct bass progressions");
    assert.notEqual(sig("refugio"), sig("combat_f1"), "Refugio should not share combat_f1 key");
    assert.notEqual(sig("invernadero"), sig("refugio"), "Invernadero should have its own key");

    // Boss Section B modulates up from Dm (38) to Fm (41)
    assert.notEqual(ADAPTIVE_SCORES.boss.bass[0], ADAPTIVE_SCORES.boss.bass[4]);
});

test("audio engine uses hardware lookahead scheduling instead of setTimeout step recursion", () => {
    const src = fs.readFileSync(path.resolve(process.cwd(), "js/engine/audio.js"), "utf8");
    assert.match(src, /SCHEDULE_AHEAD_SEC/);
    assert.match(src, /this\.nextNoteTime/);
    assert.doesNotMatch(src, /this\.nextStepTimeout\s*=\s*setTimeout/);

    const audio = new GameAudio();
    assert.equal(typeof audio.bumpPickupCombo, "function");
    assert.equal(typeof audio.duckBrief, "function");
    assert.equal(audio.bumpPickupCombo(), 0);
});
