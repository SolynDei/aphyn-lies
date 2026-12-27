import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { SquadPrologue, ENABLE_SQUAD_PROLOGUE, PROLOGUE_MUSIC_SRC } from "../js/gameplay/squad-prologue/index.js";
import { CLOCK_TARGETS, ORBIT_W, ORBIT_H, SECTOR_CONFIG, SONG_CUES } from "../js/gameplay/squad-prologue/config.js";
import {
    FINAL_TITLE_TEXT, HUD_TEXT, OPENING_CARD, INTERACTIVE_TUTORIALS,
    TIMELINE_DIALOGUE_CUES, COMMS_CHIRPS, STORY_BEATS, SIGNAL_LOST_TAGS
} from "../js/gameplay/squad-prologue/dialogue.js";
import { makeDefaultSave, loadSave, hasExistingSave } from "../js/core/save.js";

function makeMockCtx() {
    return {
        imageSmoothingEnabled: true,
        fillStyle: "#000",
        strokeStyle: "#000",
        lineWidth: 1,
        globalAlpha: 1,
        font: "",
        textAlign: "left",
        textBaseline: "alphabetic",
        save() {}, restore() {}, translate() {}, rotate() {}, scale() {},
        beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {},
        quadraticCurveTo() {}, clip() {},
        fill() {}, stroke() {}, setLineDash() {}, fillRect() {}, strokeRect() {},
        drawImage() {}, fillText() {},
        measureText(t) { return { width: String(t || "").length * 6 }; },
        createLinearGradient() { return { addColorStop() {} }; },
        createRadialGradient() { return { addColorStop() {} }; }
    };
}

test("squad-prologue modules stay 100% DOM-free, reuse real renderers, and ship normalized theme MP3", () => {
    assert.equal(ENABLE_SQUAD_PROLOGUE, true);
    assert.ok(fs.existsSync(path.resolve(PROLOGUE_MUSIC_SRC)), `Missing prologue theme MP3: ${PROLOGUE_MUSIC_SRC}`);
    assert.ok(fs.statSync(path.resolve(PROLOGUE_MUSIC_SRC)).size > 2_000_000, "Prologue theme MP3 unexpectedly small");

    const dir = path.resolve("js/gameplay/squad-prologue");
    for (const f of ["config.js", "dialogue.js", "pixel-art.js", "audio.js", "cinematics.js", "index.js"]) {
        const src = fs.readFileSync(path.join(dir, f), "utf8");
        assert.equal(/\b(document|window)\./.test(src), false, `DOM/window leak in ${f}`);
    }
    const artSrc = fs.readFileSync(path.join(dir, "pixel-art.js"), "utf8");
    assert.ok(artSrc.includes("drawDeuxBoss"));
    assert.ok(artSrc.includes("drawPilotEnemy"));
    assert.ok(artSrc.includes("squadBlue"), "Squad sprites must render in clean uncorrupted blue livery");
    assert.ok(artSrc.includes("drawBullets"));
    assert.ok(artSrc.includes("corruptAmt"), "Ship must animate blue->red PEM corruption");
    assert.ok(artSrc.includes("drawRailBeams"), "Railgun ally must fire real piercing railgun beams");
    const cinSrc = fs.readFileSync(path.join(dir, "cinematics.js"), "utf8");
    assert.equal(cinSrc.includes("drawLunarFissure"), false, "Static fissure must be removed");
    assert.ok(cinSrc.includes("polarSealAt"), "Orbital globe must seal on final chord");
    assert.ok(cinSrc.includes("visorSparkStart"), "Ending must bridge with Unit 02 cyan visor pixel");
});

test("squad-prologue VN lines, timeline cues & chirps enforce zero spoilers, audio_only & monotonic song cues", () => {
    assert.equal(FINAL_TITLE_TEXT, "APHYN LIES");
    const strings = [OPENING_CARD.kicker, OPENING_CARD.title, OPENING_CARD.sub];
    for (const v of Object.values(HUD_TEXT)) if (typeof v === "string") strings.push(v);
    for (const v of Object.values(SIGNAL_LOST_TAGS)) strings.push(v);
    for (const t of Object.values(INTERACTIVE_TUTORIALS)) {
        strings.push(t.title, t.pc.desc, t.touch.desc);
    }
    for (const ch of COMMS_CHIRPS) {
        assert.ok(ch.tEnd > ch.tStart, `Invalid chirp window: ${ch.text}`);
        strings.push(ch.text);
    }
    let prevCueEnd = -0.01;
    for (const c of TIMELINE_DIALOGUE_CUES) {
        assert.ok(c.tStart >= prevCueEnd - 0.01, `Overlapping timeline cue: ${c.id}`);
        assert.ok(c.tEnd > c.tStart, `Invalid cue window: ${c.id}`);
        if (c.line.voiceDurationSec) {
            assert.ok(c.tEnd - c.tStart >= c.line.voiceDurationSec, `Cue too short for voice clip: ${c.id}`);
        }
        prevCueEnd = c.tEnd;
        strings.push(c.meta, c.line.speaker, c.line.text);
    }
    for (const beat of Object.values(STORY_BEATS)) {
        strings.push(beat.meta);
        for (const line of beat.lines) {
            strings.push(line.speaker, line.text);
            assert.equal(line.neutralRadioVoice, true);
            if (line.speaker.includes("ENLACE CENTRAL")) {
                assert.equal(line.portrait, "audio_only");
                assert.equal(line.portraitBadge, undefined);
            } else {
                assert.ok(line.portraitBadge?.text, "Unit line must have numeric portraitBadge");
                assert.ok(line.portraitBadge?.color, "Unit line must have badge color");
            }
        }
    }
    const joined = strings.join("\n");
    assert.equal(/saphyniel/i.test(joined), false);
    assert.equal(/aphyn/i.test(joined), false);
    assert.equal(/deux/i.test(joined), false);

    // Ensure measured musical cue timestamps ascend strictly from 00:00 -> 02:55.6
    const orderedKeys = [
        "openingEnd", "introChecksEnd", "sector1Start", "trans12Start",
        "sector2Start", "freezeStart", "trans23Start", "sector3Start",
        "climaxDronesFreeze", "climaxRadioAt", "prePemSilence",
        "pemFlashStart", "pemFallStart", "playerHitAt", "blackGapStart",
        "pemOrbitStart", "polarSealAt", "quietHoldStart", "spacePanStart",
        "shootingStarStart", "titleStart", "titleHoldStart",
        "titleFadeOutStart", "visorSparkStart", "songEnd"
    ];
    for (let i = 1; i < orderedKeys.length; i++) {
        assert.ok(
            SONG_CUES[orderedKeys[i]] > SONG_CUES[orderedKeys[i - 1]],
            `SONG_CUES out of order: ${orderedKeys[i - 1]} -> ${orderedKeys[i]}`
        );
    }
});

test("squad-prologue plays full 02:55.6 music-synced sequence without teleporting ships", () => {
    const firedLines = [];
    let completed = 0;
    const sq = new SquadPrologue({
        onStoryLine: (line) => { if (line) firedLines.push(line.speaker); },
        onComplete: () => { completed += 1; }
    });
    sq.start({ startPhase: "opening_crt" });
    assert.equal(sq.phase, "opening_crt");

    const order = [];
    const mockCtx = makeMockCtx();
    let maxCorrupt02 = 0;
    let movedShipDuringS1 = false;
    let pemStartPos = null;
    let tutStepsSeen = new Set();

    // Simulate full 175.6s cinematic at 0.05s steps (3,600 ticks max)
    for (let i = 0; i < 3650 && sq.active; i++) {
        if (order.at(-1) !== sq.phase) {
            order.push(sq.phase);
            if (sq.phase === "sector_1") {
                assert.equal(sq.tutStep, "move");
            }
            if (sq.phase === "sector_3") {
                // Move player ship away from default home to verify zero teleport snap at pem_fall!
                sq.player.x = 612;
                sq.player.y = 288;
                movedShipDuringS1 = true;
            }
            if (sq.phase === "pem_fall" && movedShipDuringS1) {
                pemStartPos = { x: sq.player.x, y: sq.player.y };
            }
        }
        if (sq.phase === "sector_1") {
            tutStepsSeen.add(sq.tutStep);
            if (sq.tutStep === "move") sq.update(0.05, { moveX: 1, moveY: 0 });
            else if (sq.tutStep === "fire") { sq.enemies = []; sq.update(0.05, {}); }
            else if (sq.tutStep === "dash") sq.update(0.05, { dashPressed: true });
            else sq.update(0.05, {});
        } else {
            sq.update(0.05, {});
        }
        if (sq.phase === "pem_fall") maxCorrupt02 = Math.max(maxCorrupt02, sq.player?.corruptAmt || 0);
        if (i % 45 === 0) {
            sq.render(mockCtx);
            const snap = sq.getUiSnapshot();
            assert.equal(typeof snap.clockAlert, "boolean");
            assert.equal(typeof snap.showClock, "boolean");
        }
    }

    assert.deepEqual(order, [
        "opening_crt", "intro_radio", "sector_1", "trans_1_2",
        "sector_2", "trans_2_3", "sector_3", "pem_flash",
        "pem_fall", "black_gap", "pem_orbit", "space_pan",
        "shooting_star", "title_fade"
    ]);
    assert.ok(tutStepsSeen.has("move") && tutStepsSeen.has("fire") && tutStepsSeen.has("dash") && tutStepsSeen.has("done"), "All 3 interactive tutorial steps must run inside sector_1 window");
    assert.equal(firedLines.length, TIMELINE_DIALOGUE_CUES.length, "All timed VN cues must fire on schedule");
    assert.ok(pemStartPos && pemStartPos.x >= 600 && pemStartPos.y >= 280, "Ship 02 must NOT teleport on pem_fall");
    assert.ok(maxCorrupt02 > 0.85, "Ship 02 must escalate blue->red corruption flicker");
    assert.equal(sq.polarSealFired, true, "Polar seal hit must fire at 02:30.0");
    assert.equal(completed, 1);
});

test("squad-prologue removes rock obstacles, weights central radio lines, and saves vault checkpoint", () => {
    assert.equal(SECTOR_CONFIG[1].rocks.length, 0);
    assert.equal(SECTOR_CONFIG[2].rocks.length, 0);
    assert.equal(SECTOR_CONFIG[3].rocks.length, 0);
    assert.equal(SECTOR_CONFIG.trans_1_2.debrisTimes.length, 0);
    assert.equal(SECTOR_CONFIG.trans_2_3.debrisTimes.length, 0);

    let centralCount = 0;
    let pilotCount = 0;
    for (const beat of Object.values(STORY_BEATS)) {
        for (const line of beat.lines) {
            const weight = line.voiceReplaceSegments ? line.voiceSegments.length : 1;
            if (line.speaker.includes("ENLACE CENTRAL")) centralCount += weight;
            else pilotCount += 1;
        }
    }
    assert.ok(centralCount > pilotCount, `Expected more ENLACE CENTRAL phrases (${centralCount}) than pilots (${pilotCount})`);

    assert.equal(ORBIT_W * 2, 1280);
    assert.equal(ORBIT_H * 2, 720);
    const store = new Map();
    globalThis.localStorage = {
        getItem: (k) => store.get(k) ?? null,
        setItem: (k, v) => store.set(k, String(v)),
        removeItem: (k) => store.delete(k),
        clear: () => store.clear()
    };
    const def = makeDefaultSave();
    assert.equal(def.squadPrologueDone, false);
    assert.equal(hasExistingSave(def), false);
    const vaultSave = { ...def, squadPrologueDone: true };
    assert.equal(hasExistingSave(vaultSave), true, "Reaching 00-B must count as an existing save for Continue/New Game");
    store.set("aphyn_lies_save_v1", JSON.stringify(vaultSave));
    assert.equal(loadSave().squadPrologueDone, true);
});

test("squad-prologue voiced continuous radio MP3 blocks exist and align phrase-by-phrase", () => {
    const voiced = [];
    for (const beat of Object.values(STORY_BEATS)) {
        for (const line of beat.lines) {
            if (line.voiceSrc) voiced.push(line);
        }
    }
    assert.equal(voiced.length, 4, "Expected 4 continuous comma-chained Spanish LATAM voice blocks");
    let totalPhrases = 0;
    for (const line of voiced) {
        assert.equal(line.voiceLock, true, `Voiced block must block skipping: ${line.voiceSrc}`);
        assert.equal(line.voiceReplaceSegments, true, `Continuous block must swap phrases cleanly in one VN box: ${line.voiceSrc}`);
        assert.ok(fs.existsSync(path.resolve(line.voiceSrc)), `Missing MP3 clip: ${line.voiceSrc}`);
        assert.ok(fs.statSync(path.resolve(line.voiceSrc)).size > 40000, `MP3 block unexpectedly small: ${line.voiceSrc}`);
        const joined = line.voiceSegments.map((s) => s.text).join(" ");
        assert.equal(joined, line.text, `voiceSegments text mismatch on ${line.voiceSrc}`);
        totalPhrases += line.voiceSegments.length;
        let prevEnd = -0.01;
        for (const seg of line.voiceSegments) {
            assert.ok(seg.t >= prevEnd, `Non-monotonic segment start on ${line.voiceSrc}`);
            assert.ok(seg.end > seg.t, `Invalid segment duration on ${line.voiceSrc}`);
            prevEnd = seg.end;
        }
        assert.ok(prevEnd <= line.voiceDurationSec + 0.05, `Last segment exceeds duration on ${line.voiceSrc}`);
    }
    assert.equal(totalPhrases, 14, "Expected all 14 separated Spanish LATAM phrases across the 4 continuous blocks");

    // Verify t23 keeps the VN box open seamlessly (0s gap across part1 -> u03 -> part2!)
    const t23 = TIMELINE_DIALOGUE_CUES.filter((c) => c.id.startsWith("t23_"));
    assert.deepEqual(t23.map((c) => c.id), ["t23_part1", "t23_u03", "t23_part2"]);
    assert.equal(t23[0].tEnd, t23[1].tStart);
    assert.equal(t23[1].tEnd, t23[2].tStart);
});
