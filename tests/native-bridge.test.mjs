import test from "node:test";
import assert from "node:assert/strict";

import {
    APP_VERSION,
    BETA_DENIED_MSG,
    compareVersions,
    buildDiscordPresenceState
} from "../js/core/native-bridge.js";

test("APP_VERSION matches v3.9.2 and compareVersions handles multi-segment semver", () => {
    assert.equal(APP_VERSION, "3.9.2");
    assert.equal(compareVersions("3.9.2", "3.9.1"), 1);
    assert.equal(compareVersions("v3.10.0", "3.9.2"), 1);
    assert.equal(compareVersions("3.9.2", "3.9.2"), 0);
    assert.equal(compareVersions("3.7", "3.9.2"), -1);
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
