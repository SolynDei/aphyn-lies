import test from "node:test";
import assert from "node:assert/strict";

import {
    APP_VERSION,
    BETA_DENIED_MSG,
    compareVersions,
    buildDiscordPresenceState
} from "../js/core/native-bridge.js";

test("APP_VERSION matches v4.17 and compareVersions handles multi-segment semver", () => {
    assert.equal(APP_VERSION, "4.17");
    assert.equal(compareVersions("4.17", "3.9.5"), 1);
    assert.equal(compareVersions("v4.17.1", "4.17"), 1);
    assert.equal(compareVersions("4.17", "4.17.0"), 0);
    assert.equal(compareVersions("3.9.5", "4.17"), -1);
    assert.equal(BETA_DENIED_MSG, "no se encontraron permisos para participar en la beta");
});

test("buildDiscordPresenceState emits clean understated game status across zones", () => {
    assert.equal(buildDiscordPresenceState({ mode: "TITLE" }).details, "En el menú principal");
    assert.equal(buildDiscordPresenceState({ mode: "REFUGIO", refugioZone: "armory" }).state, "Armería");
    assert.equal(buildDiscordPresenceState({ arenaMode: "theater", theater: { act: 2, bossSpawned: false } }).state, "Acto II");
    assert.equal(buildDiscordPresenceState({ arenaMode: "theater", theater: { bossSpawned: true } }).state, "Contra La Princesa");
    assert.equal(buildDiscordPresenceState({ arenaMode: "deux", deux: { phase: 2 } }).state, "Contra Deux Dei");
    assert.equal(buildDiscordPresenceState({ arenaMode: "bestiary", bestiary: { dummy: { comboDmg: 50 } } }).state, "Entrenando · San-Tier 67");
});
