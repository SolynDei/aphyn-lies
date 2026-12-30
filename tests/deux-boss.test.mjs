import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import {
    BLACK_BOX_LOGS, BLACK_BOX_BACKUPS, pickBlackBoxLog,
    getRealityConsoleLines, getRealityNodeSaphyDialogue, getRealityNodeM3RLines,
    DEUX_P1_TITLE_CARD, DEUX_RADIO_LINES, getDeuxIntroLines,
    getDeuxCoronationLines, getDeuxSpaceAscentLines, getDeuxDeathTime3Lines
} from "../js/dialogue/story/reality.js";
import {
    DEUX_MP3_P1,
    DEUX_MP3_P2,
    DEUX_P1_HP,
    DEUX_P2_HP,
    startDeuxBoss,
    startDeuxClash,
    registerDeuxClashClick,
    updateDeuxTick,
    checkDeuxParryOnHit,
    hitDeuxCover,
    hitDeuxEchoPods
} from "../js/gameplay/deux-boss.js";
import { createBeatClock, updateBeatClock, DEUX_TRACK_GRID } from "../js/gameplay/deux-boss/beat-clock.js";
import { DEUX_P2_START_OFFSET, DEUX_INTRO_MUSIC_CUE_SEC } from "../js/gameplay/deux-boss/constants.js";

function makeMockGame() {
    const events = [];
    const damageCalls = [];
    const specialTracks = [];
    const filterCalls = [];
    const gainCalls = [];
    const fadeStops = [];
    const preloads = [];
    const sfx = [];
    const toasts = [];
    let vnCalls = 0;
    let lastVnLines = null;

    return {
        mode: "REFUGIO",
        arenaMode: "refugio",
        save: { upgrades: {}, flores: 0, unlockedSkills: [], skillParts: { shield: 0, flare: 0, greatsword: 0, emp: 0, chrono: 0 } },
        run: null,
        ship: { x: 0, y: 0, vx: 0, vy: 0, dashVx: 0, dashVy: 0, angle: 0, iFrames: 0, dead: false },
        cam: { x: 0, y: 0 },
        enemies: [],
        bullets: [],
        deux: null,
        clearRoomObjects() {
            this.enemies = [];
            this.bullets = [];
        },
        audio: {
            specialAudio: null,
            preloadSpecialTrack(src) { preloads.push(src); },
            playSpecialTrack(src, vol, opts = {}) {
                specialTracks.push({ src, vol, opts });
                this.specialAudio = { src, paused: false, pause() { this.paused = true; } };
            },
            stopSpecialTrack() { this.specialAudio = null; },
            setSpecialMusicFilter(hz, ramp) { filterCalls.push({ hz, ramp }); },
            setSpecialMusicGain(mult, ramp) { gainCalls.push({ mult, ramp }); },
            fadeStopSpecialTrack(sec, endHz) { fadeStops.push({ sec, endHz }); this.specialAudio = null; },
            getSpecialMusicTime() { return null; },
            playSfx(k) { sfx.push(k); },
            beep() {}
        },
        r2d: {
            addShake() {}, addFlash() {}, addChroma() {},
            spawnRing() {}, spawnParticles() {}, spawnFloatText() {}
        },
        events: {
            emit(name, payload) { events.push({ name, payload }); }
        },
        ui: {
            toast(msg) { toasts.push(msg); },
            showVN(lines, title, onDone) { vnCalls += 1; lastVnLines = lines; onDone?.(); }
        },
        damagePlayer(src, dmg) {
            damageCalls.push({ src, dmg });
        },
        runStageTransition(_card, cb) { cb?.(); },
        enterRefugio() { this.mode = "REFUGIO"; this.arenaMode = "refugio"; this.deux = null; },
        syncMobileButtons() {},
        syncHUD() {},
        syncCrtVisibility() {},
        _log: {
            events, damageCalls, specialTracks, filterCalls, gainCalls, fadeStops, preloads, sfx, toasts,
            get vnCalls() { return vnCalls; },
            get lastVnLines() { return lastVnLines; }
        }
    };
}

test("deux-boss.js and all modules in js/gameplay/deux-boss/ stay 100% DOM-free", () => {
    const folder = path.resolve("js/gameplay/deux-boss");
    const files = [
        path.resolve("js/gameplay/deux-boss.js"),
        ...fs.readdirSync(folder).filter((f) => f.endsWith(".js")).map((f) => path.join(folder, f))
    ];
    assert.ok(files.length >= 7, "Expected modular deux-boss files incl. arena.js");
    for (const file of files) {
        const src = fs.readFileSync(file, "utf8");
        assert.equal(/\bdocument\./.test(src), false, `${path.basename(file)} must not reference document.`);
        assert.equal(/\bwindow\./.test(src), false, `${path.basename(file)} must not reference window.`);
    }
});

test("Calibrated 5D HP (11,500 P1 / 20,500 P2) and Multi-Shot Intro Cinematic work cleanly", () => {
    assert.equal(DEUX_P1_HP, 11500);
    assert.equal(DEUX_P2_HP, 20500);

    const g = makeMockGame();
    startDeuxBoss(g, { startPhase: 1 });
    const boss = g.enemies[0];
    assert.equal(g.deux.introActive, true);
    assert.equal(g.deux.introStage, 0);
    assert.equal(boss.visorOn, false);
    assert.equal(boss.hp, 11500);

    // Shot 1 -> Shot 2 pan -> Shot 3 visor ignition -> Shot 4 VN dialogue -> combat!
    updateDeuxTick(g, 1.15, 1.15, 1.15);
    assert.equal(g.deux.introStage, 1);
    updateDeuxTick(g, 0.75, 0.75, 1.9);
    assert.equal(boss.visorOn, true);
    updateDeuxTick(g, 0.55, 0.55, 2.45);
    assert.equal(g.deux.introActive, false);
    assert.equal(boss.invuln, false);
    assert.equal(g._log.vnCalls, 1);
    assert.equal(g._log.specialTracks[0].src, DEUX_MP3_P1);
    assert.ok(g.deux.camTarget.zoom < 1.0);
});

test("Phase 1 covers absorb/shatter, Parry reflects front shots, and flank/crit breaks guard", () => {
    const g = makeMockGame();
    startDeuxBoss(g, { startPhase: 1, skipIntro: true });
    const boss = g.enemies[0];
    const cov = g.deux.covers[0];

    assert.equal(hitDeuxCover(g, g.deux.covers, cov.x, cov.y, 4, 400), true);
    assert.equal(cov.broken, true);

    boss.faceAng = Math.PI / 2;
    boss.parryActive = true;
    const front = checkDeuxParryOnHit(g, boss, boss.x, boss.y + 120, false);
    assert.equal(front.parried, true);
    assert.equal(g.bullets.length, 3);
    const flank = checkDeuxParryOnHit(g, boss, boss.x, boss.y - 120, false);
    assert.equal(flank.guardBroken, true);
    assert.equal(boss.parryActive, false);
    assert.ok(boss.stunTimer > 1.0);
});

test("Phase 1 attack deck cycles burst, boomerang lance, katana line, echo pods & parry cleanly", () => {
    const g = makeMockGame();
    startDeuxBoss(g, { startPhase: 1, skipIntro: true });
    const boss = g.enemies[0];
    boss.x = 0; boss.y = -40;
    g.ship.x = 0; g.ship.y = 180;

    boss.actionTimer = 0;
    updateDeuxTick(g, 0.05, 0.05, 1.0);
    assert.ok(g.bullets.length >= 3);
    assert.ok(boss.dashState?.active);

    boss.dashState = null; boss.actionTimer = 0;
    updateDeuxTick(g, 0.05, 0.05, 1.5);
    assert.ok(g.deux.lances.length >= 1);

    boss.actionTimer = 0;
    updateDeuxTick(g, 0.05, 0.05, 2.0);
    assert.ok(g.deux.katanaLines.length >= 1);

    boss.actionTimer = 0;
    updateDeuxTick(g, 0.05, 0.05, 2.5);
    assert.equal(g.deux.echoPods.length, 2);
    const pod = g.deux.echoPods[0];
    assert.equal(hitDeuxEchoPods(g, g.deux, pod.x, pod.y, 4, 220), true);
    assert.equal(g.deux.echoPods.length, 1);

    boss.actionTimer = 0;
    updateDeuxTick(g, 0.05, 0.05, 3.0);
    assert.equal(boss.parryActive, true);
});

test("Phase 1 triggers 50% crack beat + 04:17 slow rain, then 25% Power Clash w/ zoom/tilt", () => {
    const g = makeMockGame();
    startDeuxBoss(g, { startPhase: 1, skipIntro: true });
    const boss = g.enemies[0];

    boss.hp = Math.floor(DEUX_P1_HP * 0.5);
    updateDeuxTick(g, 0.05, 0.05, 1.0);
    assert.equal(g.deux.hit50, true);
    assert.equal(boss.wingCracked, true);
    assert.equal(g.deux.backdropStage, 1);
    assert.ok(g.deux.slowRainTimer > 0);
    assert.ok(g.deux.radioLine);

    boss.hp = Math.floor(DEUX_P1_HP * 0.25);
    updateDeuxTick(g, 0.05, 0.05, 1.1);
    assert.equal(g.deux.hit25, true);
    assert.equal(g.deux.backdropStage, 2);
    assert.equal(Boolean(g.deux.clash?.active), true);
    assert.equal(boss.invuln, true);
});

test("Interactive Power Clash resolves cleanly on win (rapid clicks) and loss (timeout)", () => {
    const gWin = makeMockGame();
    startDeuxBoss(gWin, { startPhase: 1, skipIntro: true });
    const bossW = gWin.enemies[0];
    bossW.hp = 4000;
    assert.equal(startDeuxClash(gWin, bossW), true);
    // Attempt to drag both ships off their beams during clash -> hard-locked!
    gWin.ship.x = 50; gWin.ship.y = 140; gWin.ship.angle = 0;
    bossW.x = 400; bossW.y = -120;
    updateDeuxTick(gWin, 0.05, 0.05, 1.0);
    assert.equal(gWin.ship.x, -236, "Player ship must remain locked to beam origin during Clash");
    assert.equal(gWin.ship.y, 0);
    assert.equal(gWin.ship.angle, Math.PI / 2);
    assert.equal(bossW.x, 248, "Deux must remain locked to opposing beam origin during Clash");
    assert.equal(bossW.y, 0);
    for (let i = 0; i < 12; i++) registerDeuxClashClick(gWin);
    assert.equal(gWin.deux.clash, null);
    assert.equal(bossW.invuln, false);
    assert.equal(bossW.hp, 4000 - 1150);
    assert.ok(bossW.stunTimer > 1.0);

    const gLose = makeMockGame();
    startDeuxBoss(gLose, { startPhase: 1, skipIntro: true });
    const bossL = gLose.enemies[0];
    assert.equal(startDeuxClash(gLose, bossL), true);
    for (let i = 0; i < 8; i++) updateDeuxTick(gLose, 1.0, 1.0, i + 1);
    assert.equal(gLose.deux.clash, null);
    assert.equal(bossL.invuln, false);
    assert.equal(gLose._log.damageCalls.length, 1);
    assert.equal(gLose._log.damageCalls[0].dmg, 40);
});

test("Phase 1->2 Aphyn/Saphy Coronation empowers player, unlocks 360° Moon->Space arena & Final Clash", () => {
    const g = makeMockGame();
    startDeuxBoss(g, { startPhase: 1, skipIntro: true });
    const boss = g.enemies[0];
    const baseDmgMult = g.run.damageMult;
    boss.hp = 1;

    // Trigger continuous submerged bed during Coronation (never dead pause when filter bus exists!)
    updateDeuxTick(g, 0.1, 0.1, 2.0);
    assert.equal(g.deux.transforming, true);
    assert.ok(g._log.filterCalls.some((c) => c.hz <= 700), "Coronation submerges Fase 1 under low-pass filter");
    assert.ok(g._log.gainCalls.some((c) => c.mult <= 0.3), "Coronation lowers Fase 1 gain smoothly");
    assert.ok(g._log.preloads.includes(DEUX_MP3_P2), "Fase 2 MP3 is preloaded ahead of breakout");

    // Stage 1: Aphyn crown pillar
    updateDeuxTick(g, 1.3, 1.3, 3.3);
    assert.equal(boss.coronated, true);

    // Stage 2: Aphyn vs Saphy VN -> Saphy blesses player -> Stage 3 breakout -> Lunar Surface!
    updateDeuxTick(g, 1.1, 1.1, 4.4);
    assert.equal(g.deux.saphyBlessed, true);
    assert.ok(g.run.damageMult > baseDmgMult * 1.4, "Saphy Resonance boosts player damage");
    assert.ok(g._log.sfx.includes("deux_transition_riser"), "Breakout plays rising transition SFX");
    updateDeuxTick(g, 1.3, 1.3, 5.7);

    assert.equal(g.deux.transforming, false);
    assert.equal(g.deux.phase, 2);
    assert.equal(g.deux.p2Biome, "moon");
    assert.equal(boss.hp, DEUX_P2_HP);
    // ~0.45s tight lunar vacuum breath right after shattering the bunker roof before slamming into Phase 2 drop!
    assert.ok(g.deux.vacuumHoldTimer >= 0.4, "Vacuum hold precedes Phase 2 MP3");
    assert.equal(g._log.specialTracks.length, 1, "Phase 2 MP3 waits for vacuum hold");
    updateDeuxTick(g, 0.55, 0.55, 6.25);
    assert.equal(g._log.specialTracks.at(-1).src, DEUX_MP3_P2);
    assert.equal(g._log.specialTracks.at(-1).opts.startAt, DEUX_P2_START_OFFSET);

    // Verify player has full 360° free right-side movement in Phase 2 (not clamped to left lane!)
    g.ship.x = 420;
    updateDeuxTick(g, 0.1, 0.1, 6.0);
    assert.equal(g.ship.x, 420, "Player moves freely across entire arena in Phase 2");
    assert.ok(g.deux.clockBeams.length >= 2, "Act A spawns rotating Clockwork Light Hands");

    // Cycle Clock -> Fallen (Mirage Ambush) -> Arsenal (6 Lances) -> Space Ascent at 50%!
    updateDeuxTick(g, 10.6, 0.1, 16.6);
    assert.equal(g.deux.act, "fallen");
    boss.fireTimer = 0; g.deux.actStep = 1;
    updateDeuxTick(g, 0.1, 0.1, 16.8);
    assert.equal(g.deux.mirageClones.length, 2, "Act B spawns 2 holographic decoys around player");

    updateDeuxTick(g, 10.1, 0.1, 26.9);
    assert.equal(g.deux.act, "arsenal");
    boss.fireTimer = 0;
    updateDeuxTick(g, 0.1, 0.1, 27.0);
    assert.ok(g.deux.lances.length >= 6, "Act C pins 6 mass perimeter lances");

    // 50% HP -> Full Moon -> Space Ascent Cinematic & Dialogue (zero right-side waves!)
    assert.equal(g.deux.fallenShips.length, 0, "Zero attacks/obstacles entering from the right edge");
    boss.hp = Math.floor(DEUX_P2_HP * 0.48);
    updateDeuxTick(g, 0.1, 0.1, 27.5);
    assert.equal(g.deux.p2Biome, "ascent");
    assert.equal(g.deux.spaceAscentActive, true);
    assert.equal(boss.invuln, true);
    const vnBefore = g._log.vnCalls;
    updateDeuxTick(g, 1.15, 1.15, 28.65);
    assert.equal(g._log.vnCalls, vnBefore + 1, "Moon->Space ascent plays dialogue cutscene");
    updateDeuxTick(g, 1.3, 1.3, 29.95);
    assert.equal(g.deux.spaceAscentActive, false);
    assert.equal(g.deux.p2Biome, "space");
    assert.equal(boss.invuln, false);
    assert.ok(g.deux.scrollSpeed >= 1650);

    // 1 HP -> Final Climax Power Clash in Deep Space -> Win -> 5-Act Orbit Death Cinematic!
    boss.hp = 1;
    updateDeuxTick(g, 0.1, 0.1, 30.2);
    assert.equal(Boolean(g.deux.clash?.active), true);
    assert.equal(g.deux.clash.isFinal, true);
    for (let i = 0; i < 13; i++) registerDeuxClashClick(g);
    assert.equal(g.deux.defeating, true);

    // Time 1: 6 wing monitors shut down showing 3-I flowers & releasing petals
    updateDeuxTick(g, 0.1, 2.7, 32.9);
    assert.equal(g.deux.wingsOffCount, 6);
    assert.equal(g.deux.deathStage, 1);
    assert.ok(g.deux.deathPetals.length > 0);
    assert.ok(g.deux.driftingWeapon);

    // Time 2: Turn gaze toward real sky
    updateDeuxTick(g, 0.1, 1.6, 34.5);
    assert.equal(g.deux.deathStage, 2);

    // Time 3: Last words (deux_cracked) -> Time 4: Aphyn farewell halo & bow
    updateDeuxTick(g, 0.1, 0.1, 34.6);
    assert.equal(g.deux.deathStage, 3);
    updateDeuxTick(g, 0.1, 0.5, 35.1); // triggers Aphyn line -> finalPetal + visorOff
    assert.equal(boss.visorOn, false);
    assert.ok(g.deux.finalPetal);
    updateDeuxTick(g, 0.1, 2.1, 37.2); // fade out -> Time 5 anchor pull
    assert.equal(g.deux.deathStage, 4);
    assert.equal(g.deux.anchorPullAlpha, 1.0);

    // Time 5: Saphy static pull -> Open-roof Plaza 04:17 aftermath w/ justDefeatedDeux flag!
    updateDeuxTick(g, 0.1, 0.1, 37.3);
    assert.equal(g.save.deuxCleared, true);
    assert.equal(g.save.justDefeatedDeux, true);
    assert.equal(g.save.flores, 3);
    assert.equal(g.arenaMode, "deux");
    assert.equal(g.deux?.aftermath, true);
    assert.equal(g.deux?.roofBroken, true);
    assert.ok(g.stations?.some((s) => s.id === "aftermath_door_aphyl"));
});

test("Zona 3 narrative module enforces continuity rules, Black Boxes, and 3 Nodo C variants", () => {
    // 1. No #0416 or 416 intentos anywhere in Deux title, Nodo C console, or Intro; no '04:17.' in Act A
    assert.equal(DEUX_P1_TITLE_CARD.sub.includes("0416"), false);
    assert.equal(DEUX_P1_TITLE_CARD.sub, "EL ÚLTIMO ANTES DE TI");
    const c3 = getRealityConsoleLines(3)[0].text;
    assert.equal(c3.includes("MK-02"), true);
    assert.equal(c3.includes("0416"), false);
    const introStr = JSON.stringify(getDeuxIntroLines({}));
    assert.equal(introStr.includes("Cuatrocientos dieciséis"), false);
    assert.equal(DEUX_RADIO_LINES.act_clock.text.includes("04:17"), false);

    // 2. All 6 canonical Black Box logs + 3 static backups never repeat within a run
    assert.equal(BLACK_BOX_LOGS[1].length + BLACK_BOX_LOGS[2].length + BLACK_BOX_LOGS[3].length, 6);
    assert.ok(BLACK_BOX_BACKUPS[1] && BLACK_BOX_BACKUPS[2] && BLACK_BOX_BACKUPS[3]);
    const run = {};
    const save = { stats: {} };
    const a = pickBlackBoxLog(1, run, save);
    const b = pickBlackBoxLog(1, run, save);
    const c = pickBlackBoxLog(1, run, save);
    assert.equal(a.id, "0019");
    assert.equal(b.id, "0112");
    assert.equal(c.id, "ESTÁTICA");

    // 3. Three distinct Saphy variants in NODO C based on player flags
    const vLow = getRealityNodeSaphyDialogue({ num: 3, save: { affinity: 0, instability: 0, stats: {} }, run: {} })[0];
    const vMid = getRealityNodeSaphyDialogue({ num: 3, save: { affinity: 2, instability: 10, stats: {} }, run: {} })[0];
    const vHigh = getRealityNodeSaphyDialogue({ num: 3, save: { affinity: 5, instability: 50, stats: {} }, run: {} })[0];
    assert.notEqual(vLow.text, vMid.text);
    assert.notEqual(vMid.text, vHigh.text);
    assert.equal(getRealityNodeM3RLines(3).length, 2);
    assert.equal(getDeuxCoronationLines().some((l) => l.text.includes("Siempre fuiste la más terca de las dos")), true);
    assert.equal(getDeuxSpaceAscentLines().length, 3);
    assert.equal(getDeuxDeathTime3Lines().length, 4);
});

test("BeatClock locks to 148.6/148.7 BPM, intro cues Fase 1 on final sentence, and Fase 3 is never used", () => {
    // 1. Confirm boss-music-fase3.mp3 is NEVER referenced in Deux boss files
    const folder = path.resolve("js/gameplay/deux-boss");
    const files = [
        path.resolve("js/gameplay/deux-boss.js"),
        ...fs.readdirSync(folder).filter((f) => f.endsWith(".js")).map((f) => path.join(folder, f))
    ];
    for (const file of files) {
        const src = fs.readFileSync(file, "utf8");
        assert.equal(src.includes("boss-music-fase3"), false, `${path.basename(file)} must not use boss-music-fase3`);
    }

    // 2. BeatClock fires onBeat/onBar cleanly from live HTMLMediaElement time & falls back safely
    const d = { phase: 1, beatClock: createBeatClock(1) };
    let fakeT = 0;
    const mockAudio = { getSpecialMusicTime: () => fakeT };
    fakeT = DEUX_TRACK_GRID[1].dropOffset + 0.01;
    let bc = updateBeatClock(d, mockAudio, 0.016);
    assert.equal(bc.onBeat, true);
    assert.equal(bc.onBar, true);
    assert.equal(bc.beatIndex, 0);
    fakeT += DEUX_TRACK_GRID[1].beatSec;
    bc = updateBeatClock(d, mockAudio, 0.016);
    assert.equal(bc.onBeat, true);
    assert.equal(bc.onBar, false);
    assert.equal(bc.beatIndex, 1);

    // 3. Intro voice line triggers Fase 1 music swell cleanly on Deux's final sentence cue (13.55s)
    const g = makeMockGame();
    let fired = false;
    const lines = getDeuxIntroLines({ onMusicCue: () => { fired = true; } });
    const deuxLine = lines.find((l) => l.speaker === "DEUX");
    assert.equal(deuxLine.voiceCues?.[0]?.t, DEUX_INTRO_MUSIC_CUE_SEC);
    deuxLine.voiceCues[0].fn();
    assert.equal(fired, true);

    // 4. Start defeat triggers fadeStopSpecialTrack + deux_sub_collapse instead of abrupt pause
    startDeuxBoss(g, { startPhase: 2, skipIntro: true });
    g.enemies[0].hp = 1;
    updateDeuxTick(g, 0.05, 0.05, 1.0);
    for (let i = 0; i < 13; i++) registerDeuxClashClick(g);
    assert.equal(g.deux.defeating, true);
    assert.equal(g._log.fadeStops.length, 1);
    assert.ok(g._log.sfx.includes("deux_sub_collapse"));
});
