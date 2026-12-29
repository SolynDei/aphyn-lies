import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { DEFAULT_SAVE } from "../js/core/save.js";
import { resolveDialogue } from "../js/dialogue/narrative-engine.js";
import { WORLD_REACTION_EVENTS } from "../js/dialogue/reactions/world-events.js";
import { getShopIntroLines, getShopReturnLines } from "../js/dialogue/messages/shop-m3r.js";
import { getRefugioHubGreeting, getAmbientRefugioBanter } from "../js/dialogue/messages/ambient.js";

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

test("WORLD_REACTION_EVENTS triggers react_descent_pact_active and react_breach_mastery idempotently", () => {
    installMemoryStorage();

    const pactEv = WORLD_REACTION_EVENTS.find((e) => e.id === "react_descent_pact_active");
    const breachEv = WORLD_REACTION_EVENTS.find((e) => e.id === "react_breach_mastery");
    assert.ok(pactEv, "Missing react_descent_pact_active in WORLD_REACTION_EVENTS");
    assert.ok(breachEv, "Missing react_breach_mastery in WORLD_REACTION_EVENTS");
    assert.equal(pactEv.once, true);
    assert.equal(breachEv.once, true);

    // Locked save with activePacts must NOT trigger react_descent_pact_active
    const lockedSave = structuredClone(DEFAULT_SAVE);
    lockedSave.activePacts = ["pact_armor"];
    assert.equal(resolveDialogue([pactEv, breachEv], { save: lockedSave }), null);

    // Unlocked save with activePacts triggers react_descent_pact_active once
    const unlockedSave = structuredClone(DEFAULT_SAVE);
    unlockedSave.theaterCleared = true;
    unlockedSave.activePacts = ["pact_armor", "pact_tax"];
    const pickedPact = resolveDialogue([pactEv, breachEv], { save: unlockedSave });
    assert.ok(pickedPact && pickedPact.id === "react_descent_pact_active");
    assert.ok(Array.isArray(pickedPact.lines) && pickedPact.lines.length >= 1);
    assert.equal(unlockedSave.seenDialogues.react_descent_pact_active, true);
    assert.equal(resolveDialogue([pactEv], { save: unlockedSave }), null, "react_descent_pact_active must stay idempotent");

    // Minigame cleared >= 1 triggers react_breach_mastery once
    unlockedSave.stats.minigamesCleared = 1;
    const pickedBreach = resolveDialogue([pactEv, breachEv], { save: unlockedSave });
    assert.ok(pickedBreach && pickedBreach.id === "react_breach_mastery");
    assert.ok(Array.isArray(pickedBreach.lines) && pickedBreach.lines.length >= 1);
    assert.equal(unlockedSave.seenDialogues.react_breach_mastery, true);
    assert.equal(resolveDialogue([breachEv], { save: unlockedSave }), null, "react_breach_mastery must stay idempotent");
});

test("shop-m3r.js surfaces Pact Tax commentary when pact_tax is active on an unlocked save", () => {
    const baseSave = {
        theaterCleared: true,
        affinity: 2,
        activePacts: [],
        refugioQuest: { locatorGiven: true }
    };
    const taxedSave = {
        ...baseSave,
        activePacts: ["pact_tax"]
    };
    const choices = [{ label: "Salir" }];

    const plainIntro = getShopIntroLines(60, choices, baseSave);
    const taxedIntro = getShopIntroLines(60, choices, taxedSave);
    const plainReturn = getShopReturnLines(60, true, choices, baseSave);
    const taxedReturn = getShopReturnLines(60, true, choices, taxedSave);

    for (const lines of [plainIntro, taxedIntro, plainReturn, taxedReturn]) {
        assert.ok(Array.isArray(lines) && lines.length >= 1);
        for (const line of lines) {
            assert.ok(typeof line.text === "string" && line.text.trim().length > 0);
        }
    }

    const combinedTaxedText = [...taxedIntro, ...taxedReturn].map((l) => l.text).join(" ");
    const combinedPlainText = [...plainIntro, ...plainReturn].map((l) => l.text).join(" ");
    assert.notEqual(combinedTaxedText, combinedPlainText, "Expected Pact Tax to alter M3R/Saphy shop lines");
    assert.match(combinedTaxedText, /pacto|tarifa|35%|impuesto/i);
});

test("ambient.js returns valid non-empty affinity-tiered lines across tiers 0, 2, and 4+", () => {
    for (const aff of [0, 2, 4, 6]) {
        const save = {
            clears: 1,
            affinity: aff,
            instability: 15,
            activePacts: ["pact_armor"],
            stats: { minigamesCleared: 1 }
        };
        const greeting = getRefugioHubGreeting(save);
        assert.ok(greeting && typeof greeting.text === "string" && greeting.text.trim().length > 0);

        for (let i = 0; i < 6; i++) {
            const lines = getAmbientRefugioBanter(save);
            assert.ok(Array.isArray(lines) && lines.length > 0);
            for (const line of lines) {
                assert.ok(typeof line.text === "string" && line.text.trim().length > 0);
            }
        }
    }
});

test("All js/dialogue/ files contain zero document. or window. references", () => {
    const leaks = [];
    for (const file of collectJsFiles(path.resolve("js/dialogue"))) {
        const src = fs.readFileSync(file, "utf8");
        if (/\b(document|window)\./.test(src)) {
            leaks.push(path.relative(process.cwd(), file));
        }
    }
    assert.deepEqual(leaks, [], `DOM/window leaks found in js/dialogue/: ${leaks.join(", ")}`);
});
