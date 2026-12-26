import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { EventBus } from "../js/core/event-bus.js";
import { DEFAULT_SAVE, loadSave } from "../js/core/save.js";
import { resolveDialogue } from "../js/dialogue/narrative-engine.js";
import { WORLD_REACTION_EVENTS } from "../js/dialogue/reactions/world-events.js";
import { getRefugioHubGreeting, getAmbientRefugioBanter } from "../js/dialogue/messages/ambient.js";
import {
    getFirstShopMeetingLines,
    getShopIntroLines,
    getShopBrokeLines
} from "../js/dialogue/messages/shop-m3r.js";
import {
    createChessBoss,
    triggerChessBossPhase2,
    updateChessBoss
} from "../js/gameplay/chess-boss.js";
import { computeBossBarModel } from "../js/ui/boss-bar-state.js";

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

function collectJsFiles(dir) {
    const out = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) out.push(...collectJsFiles(full));
        else if (entry.isFile() && entry.name.endsWith(".js")) out.push(full);
    }
    return out;
}

function makeChessGame(events) {
    return {
        events,
        hitStop: 0,
        slowMoTimer: 0,
        bossCam: null,
        enemies: [],
        bullets: [],
        pendingSpawns: [],
        spawnEnemyBullet() {},
        ui: { toast() {} },
        r2d: {
            addShake() {},
            addChroma() {},
            addFlash() {},
            spawnRing() {},
            spawnParticles() {}
        },
        audio: {
            playSfx() {},
            beep() {}
        }
    };
}

test("WORLD_REACTION_EVENTS triggers react_first_synergy_build and react_rare_flower_harvest idempotently", () => {
    installMemoryStorage();

    const synergyEv = WORLD_REACTION_EVENTS.find((e) => e.id === "react_first_synergy_build");
    const harvestEv = WORLD_REACTION_EVENTS.find((e) => e.id === "react_rare_flower_harvest");
    assert.ok(synergyEv, "Missing react_first_synergy_build in WORLD_REACTION_EVENTS");
    assert.ok(harvestEv, "Missing react_rare_flower_harvest in WORLD_REACTION_EVENTS");
    assert.equal(synergyEv.once, true);
    assert.equal(harvestEv.once, true);

    const save = structuredClone(DEFAULT_SAVE);
    assert.equal(resolveDialogue([synergyEv, harvestEv], { save }), null);

    // Synergy reaction fires once when synergiesForged >= 1
    save.stats.synergiesForged = 1;
    const pickedSyn = resolveDialogue([synergyEv, harvestEv], { save });
    assert.ok(pickedSyn && pickedSyn.id === "react_first_synergy_build");
    assert.ok(Array.isArray(pickedSyn.lines) && pickedSyn.lines.length >= 1);
    assert.equal(save.seenDialogues.react_first_synergy_build, true);
    assert.equal(resolveDialogue([synergyEv], { save }), null, "react_first_synergy_build must remain idempotent");

    // Rare flower harvest reaction fires once when rareHarvests >= 1
    save.stats.rareHarvests = 1;
    const pickedHarv = resolveDialogue([synergyEv, harvestEv], { save });
    assert.ok(pickedHarv && pickedHarv.id === "react_rare_flower_harvest");
    assert.ok(Array.isArray(pickedHarv.lines) && pickedHarv.lines.length >= 1);
    assert.equal(save.seenDialogues.react_rare_flower_harvest, true);
    assert.equal(resolveDialogue([harvestEv], { save }), null, "react_rare_flower_harvest must remain idempotent");
});

test("ambient.js and shop-m3r.js return valid non-empty lines across affinity tiers 0, 2, and 4+", () => {
    for (const aff of [0, 2, 4, 6]) {
        const save = {
            affinity: aff,
            instability: 10,
            highestFloor: 2,
            refugioQuest: { locatorGiven: true }
        };

        const greeting = getRefugioHubGreeting(save);
        assert.ok(greeting && typeof greeting.text === "string" && greeting.text.trim().length > 0, `Greeting empty at aff=${aff}`);

        for (let i = 0; i < 4; i++) {
            const banter = getAmbientRefugioBanter(save);
            assert.ok(Array.isArray(banter) && banter.length > 0, `Banter empty at aff=${aff}`);
            for (const line of banter) {
                assert.ok(typeof line.text === "string" && line.text.trim().length > 0);
            }
        }

        const firstMeet = getFirstShopMeetingLines(save);
        const intro = getShopIntroLines(50, [{ label: "Salir" }], save);
        const broke = getShopBrokeLines(5, 30, false, save);
        for (const lines of [firstMeet, intro, broke]) {
            assert.ok(Array.isArray(lines) && lines.length > 0);
            for (const line of lines) {
                assert.ok(typeof line.text === "string" && line.text.trim().length > 0);
            }
        }
    }
});

test("Zone 1 Chess Boss Phase 1 and Phase 2 (p2_flash & king_fall) set ' // ' subtitles parsed by computeBossBarModel", () => {
    const events = new EventBus();
    const g = makeChessGame(events);
    const boss = createChessBoss(1, events);
    g.enemies.push(boss);

    // Phase 1 initial bossTitle
    const mInitial = computeBossBarModel(boss, g.enemies);
    assert.ok(boss.bossTitle.includes(" // "), `Expected ' // ' in initial bossTitle, got: ${boss.bossTitle}`);
    assert.equal(mInitial.name, "EL REY DEL TABLERO");
    assert.ok(mInitial.sub.length > 0);
    assert.equal(mInitial.theme, "default");

    // Finish intro_flash
    boss.aiState = "intro_flash";
    boss.aiTimer = 0.01;
    updateChessBoss(g, boss, 0.05, 0, 1);
    assert.ok(boss.bossTitle.includes(" // "), `Expected ' // ' after intro_flash, got: ${boss.bossTitle}`);
    const mP1 = computeBossBarModel(boss, g.enemies);
    assert.equal(mP1.name, "EL REY DEL TABLERO");
    assert.ok(mP1.sub.length > 0);

    // Phase 2 transition -> p2_flash completion
    triggerChessBossPhase2(g, boss);
    boss.aiState = "p2_flash";
    boss.aiTimer = 0.01;
    updateChessBoss(g, boss, 0.05, 0, 1);
    assert.ok(boss.bossTitle.includes(" // "), `Expected ' // ' after p2_flash, got: ${boss.bossTitle}`);
    const mP2Flash = computeBossBarModel(boss, g.enemies);
    assert.equal(mP2Flash.name, "LA REINA DEL TABLERO");
    assert.ok(mP2Flash.sub.length > 0);
    assert.equal(mP2Flash.theme, "queen");

    // Phase 2 king_fall after immune King summon phase
    boss.aiState = "king_fall";
    boss.aiTimer = 0.01;
    updateChessBoss(g, boss, 0.05, 0, 1);
    assert.ok(boss.bossTitle.includes(" // "), `Expected ' // ' after king_fall, got: ${boss.bossTitle}`);
    const mKingFall = computeBossBarModel(boss, g.enemies);
    assert.equal(mKingFall.name, "LA REINA DEL TABLERO");
    assert.ok(mKingFall.sub.length > 0);
    assert.equal(mKingFall.theme, "queen");
});

test("loadSave backfills stats.synergiesForged and stats.rareHarvests cleanly on legacy saves", () => {
    const store = installMemoryStorage();
    assert.equal(DEFAULT_SAVE.stats.synergiesForged, 0);
    assert.equal(DEFAULT_SAVE.stats.rareHarvests, 0);

    store.set("aphyn_lies_save_v1", JSON.stringify({
        attempts: 5,
        stats: { totalKills: 40 }
    }));

    const migrated = loadSave();
    assert.equal(migrated.stats.totalKills, 40);
    assert.equal(migrated.stats.synergiesForged, 0);
    assert.equal(migrated.stats.rareHarvests, 0);
});

test("All js/dialogue/ and js/gameplay/ files contain zero document. or window. references", () => {
    const leaks = [];
    for (const dir of ["js/dialogue", "js/gameplay"]) {
        for (const file of collectJsFiles(path.resolve(dir))) {
            const src = fs.readFileSync(file, "utf8");
            if (/\b(document|window)\./.test(src)) {
                leaks.push(path.relative(process.cwd(), file));
            }
        }
    }
    assert.deepEqual(leaks, [], `DOM/window leaks found in: ${leaks.join(", ")}`);
});
