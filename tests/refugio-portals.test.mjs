import test from "node:test";
import assert from "node:assert/strict";
import {
    isTheaterPortalUnlocked,
    isRealityPortalUnlocked,
    rebuildRefugioStations
} from "../js/gameplay/hub/refugio.js";
import { interactStation } from "../js/gameplay/hub/interactions.js";
import { interactRealityStation } from "../js/gameplay/reality/flow.js";
import { makeDefaultSave } from "../js/core/save.js";

function makeStubGame(saveOverrides = {}) {
    const sfx = [];
    const toasts = [];
    const save = { ...makeDefaultSave(), ...saveOverrides };
    return {
        save,
        sfx,
        toasts,
        debug: { unlocked: false },
        stations: [],
        audio: { playSfx: (name) => sfx.push(name) },
        ui: { toast: (msg) => toasts.push(msg) },
        getEquippedSkill: () => save.equippedSkill || null
    };
}

test("isTheaterPortalUnlocked requires Zona 1 boss defeat (or legacy clear)", () => {
    assert.equal(isTheaterPortalUnlocked(null), false);
    assert.equal(isTheaterPortalUnlocked(makeDefaultSave()), false);
    assert.equal(isTheaterPortalUnlocked({ ...makeDefaultSave(), metIntro: true, highestFloor: 2 }), false);
    assert.equal(isTheaterPortalUnlocked({ ...makeDefaultSave(), enemiesDefeated: { chess_boss: true } }), true);
    assert.equal(isTheaterPortalUnlocked({ ...makeDefaultSave(), clears: 1 }), true);
    assert.equal(isTheaterPortalUnlocked({ ...makeDefaultSave(), theaterCleared: true }), true);
    assert.equal(isTheaterPortalUnlocked({ ...makeDefaultSave(), deuxCleared: true }), true);
});

test("isRealityPortalUnlocked requires Zona 2 boss defeat (or Deux clear)", () => {
    assert.equal(isRealityPortalUnlocked(null), false);
    assert.equal(isRealityPortalUnlocked(makeDefaultSave()), false);
    assert.equal(isRealityPortalUnlocked({ ...makeDefaultSave(), enemiesDefeated: { chess_boss: true }, clears: 1 }), false);
    assert.equal(isRealityPortalUnlocked({ ...makeDefaultSave(), theaterCleared: true }), true);
    assert.equal(isRealityPortalUnlocked({ ...makeDefaultSave(), enemiesDefeated: { theater_princess: true } }), true);
    assert.equal(isRealityPortalUnlocked({ ...makeDefaultSave(), deuxCleared: true }), true);
});

test("rebuildRefugioStations keeps 3 symmetric portals locked/unlocked with polished labels", () => {
    // 1. Unpowered fresh save
    const g0 = makeStubGame({ metIntro: false });
    rebuildRefugioStations(g0);
    const z1a = g0.stations.find((s) => s.id === "portal");
    const z2a = g0.stations.find((s) => s.id === "theater_portal");
    const z3a = g0.stations.find((s) => s.id === "reality_portal");
    assert.equal(z1a.x, -188); assert.equal(z1a.y, -282);
    assert.equal(z2a.x, 0);    assert.equal(z2a.y, -282); assert.equal(z2a.locked, true);
    assert.equal(z3a.x, 188);  assert.equal(z3a.y, -282); assert.equal(z3a.locked, true);
    assert.equal(z2a.label, "SIN ENERGÍA");
    assert.equal(z3a.label, "SIN ENERGÍA");

    // 2. Saphy awake, no boss defeated yet
    const g1 = makeStubGame({ metIntro: true });
    rebuildRefugioStations(g1);
    const z2b = g1.stations.find((s) => s.id === "theater_portal");
    const z3b = g1.stations.find((s) => s.id === "reality_portal");
    assert.equal(z2b.locked, true);
    assert.equal(z3b.locked, true);
    assert.match(z2b.label, /ZONA 1/);
    assert.match(z3b.label, /ZONA 2/);

    // 3. Zona 1 defeated only -> Zona 2 open, Zona 3 still locked
    const g2 = makeStubGame({ metIntro: true, enemiesDefeated: { chess_boss: true } });
    rebuildRefugioStations(g2);
    const z2c = g2.stations.find((s) => s.id === "theater_portal");
    const z3c = g2.stations.find((s) => s.id === "reality_portal");
    assert.equal(z2c.locked, false);
    assert.equal(z3c.locked, true);
    assert.doesNotMatch(z2c.label, /PRUEBA|SIN ENSAYO/i);

    // 4. Zona 2 defeated -> both open, zero leftover draft labels
    const g3 = makeStubGame({ metIntro: true, theaterCleared: true });
    rebuildRefugioStations(g3);
    const z2d = g3.stations.find((s) => s.id === "theater_portal");
    const z3d = g3.stations.find((s) => s.id === "reality_portal");
    assert.equal(z2d.locked, false);
    assert.equal(z3d.locked, false);
    assert.doesNotMatch(z2d.label, /PRUEBA|SIN ENSAYO/i);
    assert.doesNotMatch(z3d.label, /PRUEBA|SIN ENSAYO/i);
});

test("Locked Zone 2 and Zone 3 fast-travel portals refuse entry with door_lock SFX", () => {
    const g = makeStubGame({ metIntro: true });
    rebuildRefugioStations(g);
    const z2 = g.stations.find((s) => s.id === "theater_portal");
    const z3 = g.stations.find((s) => s.id === "reality_portal");

    interactStation(g, z2);
    assert.equal(g.sfx.at(-1), "door_lock");
    assert.match(g.toasts.at(-1), /Zona 1/);

    const enteredZ3 = interactRealityStation(g, z3);
    assert.equal(enteredZ3, false);
    assert.equal(g.sfx.at(-1), "door_lock");
    assert.match(g.toasts.at(-1), /Zona 2/);

    // Direct call with stale unlocked flag still refuses if boss not defeated
    const enteredStale = interactRealityStation(g, { id: "reality_portal", locked: false });
    assert.equal(enteredStale, false);
    assert.equal(g.sfx.length, 3);
});
