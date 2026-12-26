import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { ADAPTIVE_SCORES, getRealityMusicKey, m2f } from "../js/data/music-scores.js";
import { playViolinLeadAt } from "../js/engine/audio/instruments.js";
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

test("Zona 3 defines 3 distinct room themes + 3 intense combat variants with C/D evolving sections", () => {
    assert.equal(typeof playViolinLeadAt, "function");
    assert.equal(getRealityMusicKey(1, false), "reality_flowers");
    assert.equal(getRealityMusicKey(1, true), "reality_flowers_combat");
    assert.equal(getRealityMusicKey(2, false), "reality_moon");
    assert.equal(getRealityMusicKey(2, true), "reality_moon_combat");
    assert.equal(getRealityMusicKey(3, false), "reality_city");
    assert.equal(getRealityMusicKey(3, true), "reality_city_combat");

    const z3Keys = [
        "reality_flowers", "reality_flowers_combat",
        "reality_moon", "reality_moon_combat",
        "reality_city", "reality_city_combat"
    ];
    const sigs = new Set();
    for (const k of z3Keys) {
        const sc = ADAPTIVE_SCORES[k];
        assert.ok(sc, `missing score ${k}`);
        assert.equal(sc.altChords?.length, 8, `${k} must have 8-bar C/D altChords`);
        assert.equal(sc.altBass?.length, 8, `${k} must have 8-bar C/D altBass`);
        assert.equal(sc.altLead?.length, 64, `${k} must have 64-step altLead variation`);
        assert.equal(sc.stemB?.lead?.length, 64, `${k} must feature soaring violin lead`);
        sigs.add(sc.bass.join(","));
    }
    assert.equal(sigs.size, 6, "All 6 Zona 3 explore/combat themes must have unique bass progressions");

    // Combat variants must always run noticeably faster than their exploration counterparts
    assert.ok(ADAPTIVE_SCORES.reality_flowers_combat.bpm > ADAPTIVE_SCORES.reality_flowers.bpm + 25);
    assert.ok(ADAPTIVE_SCORES.reality_moon_combat.bpm > ADAPTIVE_SCORES.reality_moon.bpm + 35);
    assert.ok(ADAPTIVE_SCORES.reality_city_combat.bpm > ADAPTIVE_SCORES.reality_city.bpm + 35);

    // Zona 2 Theater now evolves with full A/B/C/D gothic waltz-opera sections!
    const z2 = ADAPTIVE_SCORES.combat_f2;
    assert.equal(z2.altChords?.length, 8);
    assert.equal(z2.altBass?.length, 8);
    assert.equal(z2.altLead?.length, 64);
    assert.equal(z2.stemB?.lead?.length, 64);

    // Phase-preserving switches keep stepIdx intact (no stutter when entering/leaving combat!)
    const audio = new GameAudio();
    audio.enabled = false;
    audio.playBgm("reality_flowers");
    audio.stepIdx = 37;
    audio.playBgm("reality_flowers_combat", { keepPhase: true });
    assert.equal(audio.stepIdx, 37);
});

test("all 17 ADAPTIVE_SCORES (including menu and combat_f3) feature full 128-step A/B/C/D evolution", () => {
    const evolvedKeys = Object.keys(ADAPTIVE_SCORES);
    assert.equal(evolvedKeys.length, 17, "ADAPTIVE_SCORES must contain all 17 tracks");
    assert.ok(evolvedKeys.includes("menu"), "ADAPTIVE_SCORES must include menu");
    assert.ok(evolvedKeys.includes("combat_f3"), "ADAPTIVE_SCORES must include combat_f3");

    for (const k of evolvedKeys) {
        const sc = ADAPTIVE_SCORES[k];
        assert.ok(sc, `Missing score ${k}`);
        assert.equal(sc.altChords?.length, 8, `${k}.altChords must have 8 bars`);
        assert.equal(sc.altBass?.length, 8, `${k}.altBass must have 8 bars`);
        assert.equal(sc.stemB?.lead?.length, 64, `${k}.stemB.lead must have 64 steps`);
        assert.equal(sc.altLead?.length, 64, `${k}.altLead must have 64 steps`);

        for (const chord of sc.altChords) {
            assert.ok(Array.isArray(chord) && chord.length >= 3, `${k}.altChords entry invalid`);
            for (const n of chord) {
                assert.ok(Number.isInteger(n) && n >= 20 && n <= 108, `${k}.altChords invalid MIDI ${n}`);
            }
        }
        for (const b of sc.altBass) {
            assert.ok(Number.isInteger(b) && b >= 20 && b <= 96, `${k}.altBass invalid MIDI ${b}`);
        }
        for (const [label, arr] of [["stemB.lead", sc.stemB.lead], ["altLead", sc.altLead]]) {
            let activeNotes = 0;
            for (const n of arr) {
                if (n === 0 || n === null) continue;
                assert.ok(Number.isInteger(n) && n >= 24 && n <= 108, `${k}.${label} invalid MIDI ${n}`);
                activeNotes++;
            }
            assert.ok(activeNotes >= 8, `${k}.${label} should contain melodic notes`);
        }
    }
});

test("GameAudio.playBgm activates stemB for victory while keeping hub/explore tracks calm initially", () => {
    const audio = new GameAudio();
    audio.enabled = false;

    audio.playBgm("victory");
    assert.ok(audio.stemTargets.a >= 0.9, `victory stemTargets.a expected >= 0.9, got ${audio.stemTargets.a}`);
    assert.ok(audio.stemTargets.b > 0.4, `victory stemTargets.b expected > 0.4, got ${audio.stemTargets.b}`);
    assert.equal(audio.stemTargets.b, 0.6);

    for (const calmKey of ["refugio", "invernadero", "pasillo"]) {
        audio.playBgm(calmKey);
        assert.ok(audio.stemTargets.b <= 0.001, `${calmKey} stemTargets.b expected <= 0.001, got ${audio.stemTargets.b}`);
    }
});
