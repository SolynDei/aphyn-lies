import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
    SANTIER_HP_MODES, createSantierDummy, setSantierHpMode, onDummyDamaged
} from "../js/gameplay/bestiary-room.js";
import { getSantierDialogue } from "../js/dialogue/story/santier67.js";
import {
    enterChessAftermath, enterTheaterAftermath, enterDeuxAftermath,
    interactAftermathStation, triggerAphylMemeEnding
} from "../js/gameplay/boss-aftermath.js";
import { drawDeuxSlowRain } from "../js/engine/render-layers/entities/deux/hazards-fx.js";
import { interactStation } from "../js/gameplay/hub/interactions.js";
import { DEUX_P1_HP } from "../js/gameplay/deux-boss/constants.js";
import { makeDefaultSave } from "../js/core/save.js";

function makeStubGame() {
    const vnCalls = [];
    const sfx = [];
    const toasts = [];
    let returnedRefugio = false;
    return {
        save: makeDefaultSave(),
        run: { hp: 100, maxHp: 120, gold: 50, kills: 10, boons: [] },
        ship: { x: 0, y: 0, vx: 0, vy: 0, dashVx: 0, dashVy: 0, angle: 0, iFrames: 0, dead: false },
        cam: { x: 0, y: 0 },
        enemies: [], bullets: [], pendingSpawns: [], stations: [],
        vnCalls, sfx, toasts,
        get returnedRefugio() { return returnedRefugio; },
        clearRoomObjects() { this.enemies = []; this.bullets = []; this.pendingSpawns = []; this.stations = []; },
        syncMobileButtons() {}, syncHUD() {}, syncCrtVisibility() {},
        enterRefugio() { returnedRefugio = true; },
        runStageTransition(_card, cb) { cb?.(); },
        audio: {
            playSfx: (n) => sfx.push(n),
            playBgm: () => {},
            setMusicStems: () => {},
            beep: () => {}
        },
        r2d: {
            spawnRing: () => {},
            spawnParticles: () => {},
            spawnFloatText: () => {},
            spawnDirectionalBurst: () => {},
            addShake: () => {},
            addFlash: () => {}
        },
        ui: {
            toast: (m) => toasts.push(m),
            showVN: (lines, title, onDone) => {
                vnCalls.push({ lines, title });
                if (onDone) onDone();
            }
        }
    };
}

test("SAN-TIER 67 defaults to higher HP and supports immortal/low/medium/boss modes", () => {
    const dDefault = createSantierDummy();
    assert.equal(dDefault.hpMode, "medium");
    assert.equal(dDefault.maxHp, 3200);
    assert.equal(SANTIER_HP_MODES.boss.hp, DEUX_P1_HP);

    const g = makeStubGame();
    g.bestiary = { dummy: createSantierDummy("medium"), dummyHpMode: "medium" };

    setSantierHpMode(g, "immortal");
    assert.equal(g.bestiary.dummy.immortal, true);
    onDummyDamaged(g, g.bestiary.dummy, 999999, true, 1, 0);
    assert.equal(g.bestiary.dummy.dummyBroken, false);
    assert.equal(g.bestiary.dummy.hp, g.bestiary.dummy.maxHp);
    assert.equal(g.bestiary.dummy.comboDmg, 999999);

    setSantierHpMode(g, "low");
    assert.equal(g.bestiary.dummy.maxHp, 800);
    assert.equal(g.bestiary.dummy.immortal, false);
    setSantierHpMode(g, "boss");
    assert.equal(g.bestiary.dummy.maxHp, DEUX_P1_HP);
});

test("SAN-TIER 67 dialogues offer HP adjustment choice in every path", () => {
    let opened = 0;
    const cb = { hpModeLabel: "INMORTAL", onOpenHpPicker: () => opened++ };
    for (const stats of [
        { santierTalks: 0, santierDefeats: 0, santierHits: 0 },
        { santierTalks: 1, santierDefeats: 5, santierHits: 40 },
        { santierTalks: 2, santierDefeats: 0, santierHits: 5 },
        { santierTalks: 3, santierDefeats: 0, santierHits: 5 }
    ]) {
        const lines = getSantierDialogue({ stats }, cb);
        const choiceNode = lines.find((l) => Array.isArray(l.choices));
        assert.ok(choiceNode, `Expected choices for stats=${JSON.stringify(stats)}`);
        const hpOpt = choiceNode.choices.find((c) => /ajustar mi vida/i.test(c.label));
        assert.ok(hpOpt, `Expected HP adjustment choice for stats=${JSON.stringify(stats)}`);
        hpOpt.onSelect();
    }
    assert.equal(opened, 4);
});

test("Post-boss aftermath arenas spawn Saphyniel, open next-zone doors, and Deux roof is shattered", () => {
    const g = makeStubGame();

    enterChessAftermath(g, { playIntro: true });
    assert.equal(g.aftermath.kind, "chess");
    assert.equal(g.save.enemiesDefeated.chess_boss, true);
    assert.ok(g.stations.some((s) => s.id === "aftermath_saphy"));
    assert.ok(g.stations.some((s) => s.id === "aftermath_door_z2"));
    assert.ok(g.vnCalls.length >= 1);
    interactAftermathStation(g, { id: "aftermath_saphy" });
    assert.equal(g.aftermath.saphyTalked, true);

    enterTheaterAftermath(g, { firstClear: true, playIntro: true });
    assert.equal(g.aftermath.kind, "theater");
    assert.equal(g.mode, "PASILLO");
    assert.equal(g.arenaMode, "camerino");
    assert.equal(g.pasilloState.intermission, 4);
    assert.ok(g.stations.some((s) => s.id === "aftermath_saphy"));
    assert.ok(g.stations.some((s) => s.id === "aftermath_door_z3" && s.y === -195));
    assert.ok(g.stations.some((s) => s.id === "cam_clue"));
    assert.ok(g.stations.some((s) => s.id === "aftermath_refugio"));

    enterDeuxAftermath(g, { playIntro: true });
    assert.equal(g.aftermath.kind, "deux");
    assert.equal(g.deux.aftermath, true);
    assert.equal(g.deux.roofBroken, true);
    assert.equal(g.deux.slowRainTimer, 0);
    assert.equal(g.deux.impactFrame, 0);
    assert.equal(g.deux.breakoutFlash, 0);
    assert.equal(g.deux.defeating, false);
    assert.ok(g.stations.some((s) => s.id === "aftermath_saphy"));
    assert.ok(g.stations.some((s) => s.id === "aftermath_door_aphyl"));
    assert.ok(g.stations.some((s) => s.id === "aftermath_deux_relic"));

    // drawDeuxSlowRain must not paint black fillRect/text when slowRainTimer is undefined or 0
    let drawCalls = 0;
    const mockCtx = {
        save() {}, restore() {},
        fillRect() { drawCalls++; },
        fillText() { drawCalls++; }
    };
    drawDeuxSlowRain(mockCtx, undefined, 680, 380, 1);
    drawDeuxSlowRain(mockCtx, 0, 680, 380, 1);
    drawDeuxSlowRain(mockCtx, NaN, 680, 380, 1);
    assert.equal(drawCalls, 0);

    const prevFlores = g.save.flores;
    triggerAphylMemeEnding(g);
    assert.equal(g.save.flores, prevFlores + 5);
    assert.ok(g.save.stats.endingsSeen.includes("meme_aphyl"));
    assert.equal(g.returnedRefugio, true);
    assert.ok(g.vnCalls.at(-1).lines.some((l) => /fuera de c[aá]mara/i.test(l.text)));
});

test("interactStation routes all 3 post-boss doors cleanly without reality_ hijack or double-transition", () => {
    // 1. After Peon -> aftermath_door_z2 enters Theater Act I
    const g1 = makeStubGame();
    enterChessAftermath(g1, { playIntro: false });
    const z2Door = g1.stations.find((s) => s.id === "aftermath_door_z2");
    assert.ok(z2Door);
    interactStation(g1, z2Door);
    assert.equal(g1.arenaMode, "theater");
    assert.equal(g1.theater?.act, 1);

    // 2. After Princesa (Camerino Epilogue) -> aftermath_door_z3 MUST NOT be hijacked by propKind "reality_portal"
    const g2 = makeStubGame();
    enterTheaterAftermath(g2, { firstClear: true, playIntro: false });
    const z3Door = g2.stations.find((s) => s.id === "aftermath_door_z3");
    assert.ok(z3Door);
    assert.equal(z3Door.propKind, "reality_portal");
    interactStation(g2, z3Door);
    assert.equal(g2.arenaMode, "reality");
    assert.equal(g2.reality?.part, 1);

    // 3. After Deux -> aftermath_door_aphyl enters real Punto #5 La Antena del Núcleo finale!
    const g3 = makeStubGame();
    enterDeuxAftermath(g3, { playIntro: false });
    const aphylDoor = g3.stations.find((s) => s.id === "aftermath_door_aphyl");
    assert.ok(aphylDoor);
    interactStation(g3, aphylDoor);
    assert.ok(g3.vnCalls.some((v) => /antena del n[uú]cleo/i.test(v.title)));
    assert.equal(g3.aftermath.doorBusy, true);

    // 4. Re-entering aftermath_door_aphyl before VN completes must not double-trigger
    const g4 = makeStubGame();
    let vnCount4 = 0;
    g4.ui.showVN = () => { vnCount4++; };
    enterDeuxAftermath(g4, { playIntro: false });
    const door4 = g4.stations.find((s) => s.id === "aftermath_door_aphyl");
    interactStation(g4, door4);
    interactStation(g4, door4);
    assert.equal(vnCount4, 1);

    // 5. Debug meme ending remains intact and calls runStageTransition/enterRefugio EXACTLY ONCE
    const g5 = makeStubGame();
    let stageCalls5 = 0;
    let refugioCalls5 = 0;
    g5.runStageTransition = (_card, cb) => { stageCalls5++; cb?.(); };
    g5.enterRefugio = () => { refugioCalls5++; };
    enterDeuxAftermath(g5, { playIntro: false });
    triggerAphylMemeEnding(g5);
    assert.equal(stageCalls5, 1);
    assert.equal(refugioCalls5, 1);
    assert.ok(g5.save.stats.endingsSeen.includes("meme_aphyl"));
});

test("boss-aftermaths portraits exist on disk and aftermath modules stay DOM-free", () => {
    const dlgSrc = fs.readFileSync(path.resolve("js/dialogue/story/boss-aftermaths.js"), "utf8");
    const modSrc = fs.readFileSync(path.resolve("js/gameplay/boss-aftermath.js"), "utf8");
    assert.equal(/\bdocument\./.test(dlgSrc), false);
    assert.equal(/\bdocument\./.test(modSrc), false);

    const portraitDir = path.resolve("assets/img/portraits");
    const files = new Set(fs.readdirSync(portraitDir).map((f) => f.replace(/\.(png|svg)$/i, "")));
    const matches = [...dlgSrc.matchAll(/portrait:\s*"([^"]+)"/g)].map((m) => m[1]);
    assert.ok(matches.length > 0);
    for (const key of matches) {
        if (key === "none") continue;
        assert.ok(files.has(key), `Missing portrait file for "${key}"`);
    }
});
