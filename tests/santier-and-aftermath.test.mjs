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
    assert.ok(g.stations.some((s) => s.id === "aftermath_saphy"));
    assert.ok(g.stations.some((s) => s.id === "aftermath_door_aphyl"));
    assert.ok(g.stations.some((s) => s.id === "aftermath_deux_relic"));

    const prevFlores = g.save.flores;
    triggerAphylMemeEnding(g);
    assert.equal(g.save.flores, prevFlores + 5);
    assert.ok(g.save.stats.endingsSeen.includes("meme_aphyl"));
    assert.equal(g.returnedRefugio, true);
    assert.ok(g.vnCalls.at(-1).lines.some((l) => /fuera de c[aá]mara/i.test(l.text)));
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
