import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { getBuildCodexModel } from "../js/data/builds.js";
import { WEAPONS_REGISTRY, canUnlockWeaponInZone } from "../js/data/catalog.js";

test("getBuildCodexModel computes families, synergies, weapon trees, and skill trees across states", () => {
    // 1. Null / empty state
    const emptyModel = getBuildCodexModel(null);
    assert.equal(emptyModel.families.length, 8);
    assert.deepEqual(emptyModel.families.map((f) => f.id).sort(), ["bruma", "cryo", "enlace", "estampido", "oxido", "ruptura", "tiempo", "volt"]);
    for (const fam of emptyModel.families) {
        assert.equal(fam.active, false);
        assert.equal(fam.count, 0);
        assert.equal(fam.boons.length, 4);
        assert.ok(fam.color, `Expected color on family ${fam.id}`);
    }

    assert.equal(emptyModel.synergies.length, 28);
    for (const syn of emptyModel.synergies) {
        assert.equal(syn.status, "locked");
        assert.ok(syn.desc);
    }
    assert.equal(emptyModel.chips.length, 8);

    assert.equal(emptyModel.weapons.length, 8);
    assert.equal(emptyModel.weapons.filter((w) => w.isEquipped).length, 1);
    assert.equal(emptyModel.weapons.find((w) => w.isEquipped).id, "pulse");
    for (const w of emptyModel.weapons) {
        assert.equal(w.pickedBranchId, null);
    }

    assert.equal(emptyModel.skills.length, 7);
    assert.equal(emptyModel.skills.filter((s) => s.isEquipped && !s.isPassivePaso).length, 0);
    assert.equal(emptyModel.skills.find((s) => s.id === "dash")?.isPassivePaso, true);
    assert.equal(emptyModel.skills.find((s) => s.id === "dash")?.isEquipped, true);
    for (const s of emptyModel.skills) {
        assert.equal(s.pickedModId, null);
    }

    // 2. Partial state (only 1 family owned -> all synergies still locked)
    const partialRun = {
        boonFamilies: ["volt"],
        synergies: [],
        weaponMod: null,
        skillMod: null,
        boons: ["Sobrevoltaje"]
    };
    const partialModel = getBuildCodexModel(partialRun, "katana", "chrono");
    assert.equal(partialModel.families.find((f) => f.id === "volt").active, true);
    assert.ok(partialModel.families.find((f) => f.id === "volt").count >= 1);
    assert.equal(partialModel.families.find((f) => f.id === "cryo").active, false);
    assert.ok(partialModel.synergies.every((s) => s.status === "locked"));
    assert.equal(partialModel.weapons.find((w) => w.id === "katana").isEquipped, true);
    assert.equal(partialModel.skills.find((s) => s.id === "chrono").isEquipped, true);

    // 3. Ready & Active state (volt + cryo + tiempo, syn_storm forged, weapon & skill evolved)
    const activeRun = {
        boonFamilies: ["volt", "cryo", "tiempo"],
        synergies: ["syn_storm"],
        weaponMod: "katana_crescent",
        skillMod: "chrono_warp",
        boons: ["Sobrevoltaje", "Condensador Frío", "Mirada 04:17", "✦ Tormenta Lunar", "★ Media Luna", "☾ Dilatación 04:17"]
    };
    const activeModel = getBuildCodexModel(activeRun, "katana", "chrono");

    assert.equal(activeModel.families.find((f) => f.id === "volt").active, true);
    assert.equal(activeModel.families.find((f) => f.id === "cryo").active, true);
    assert.equal(activeModel.families.find((f) => f.id === "tiempo").active, true);
    assert.equal(activeModel.families.find((f) => f.id === "ruptura").active, false);

    const bySynId = Object.fromEntries(activeModel.synergies.map((s) => [s.id, s]));
    assert.equal(bySynId.syn_storm.status, "active");
    assert.equal(bySynId.syn_paradox.status, "ready");
    assert.equal(bySynId.syn_overclock.status, "ready");
    assert.equal(bySynId.syn_breaker.status, "locked");
    assert.equal(bySynId.syn_glacier.status, "locked");
    assert.equal(bySynId.syn_ochre_shard.status, "locked");

    const katanaEntry = activeModel.weapons.find((w) => w.id === "katana");
    assert.equal(katanaEntry.isEquipped, true);
    assert.equal(katanaEntry.pickedBranchId, "katana_crescent");

    const chronoEntry = activeModel.skills.find((s) => s.id === "chrono");
    assert.equal(chronoEntry.isEquipped, true);
    assert.equal(chronoEntry.pickedModId, "chrono_warp");
});

test("canUnlockWeaponInZone enforces Zone 1/2/3 exclusivity while preserving legacy unlocks", () => {
    const { pulse, shotgun, lance, katana, pod } = WEAPONS_REGISTRY;

    assert.equal(pulse.unlockZone, 1);
    assert.equal(shotgun.unlockZone, 1);
    assert.equal(lance.unlockZone, 1);
    assert.equal(katana.unlockZone, 2);
    assert.equal(pod.unlockZone, 3);

    const freshSave = { highestFloor: 1, theaterCleared: false, deuxCleared: false, unlockedWeapons: ["pulse"] };
    assert.equal(canUnlockWeaponInZone(pulse, freshSave).allowed, true);
    assert.equal(canUnlockWeaponInZone(shotgun, freshSave).allowed, true);
    assert.equal(canUnlockWeaponInZone(lance, freshSave).allowed, true);

    const katanaLocked = canUnlockWeaponInZone(katana, freshSave);
    assert.equal(katanaLocked.allowed, false);
    assert.equal(katanaLocked.reqZone, 2);
    assert.ok(typeof katanaLocked.hint === "string" && katanaLocked.hint.length > 0);

    assert.equal(canUnlockWeaponInZone(katana, { ...freshSave, highestFloor: 2 }).allowed, true);
    assert.equal(canUnlockWeaponInZone(katana, { ...freshSave, theaterCleared: true }).allowed, true);

    const podLockedAtZ2 = canUnlockWeaponInZone(pod, { highestFloor: 2, theaterCleared: true, deuxCleared: false, unlockedWeapons: [] });
    assert.equal(podLockedAtZ2.allowed, false);
    assert.equal(podLockedAtZ2.reqZone, 3);
    assert.ok(typeof podLockedAtZ2.hint === "string" && podLockedAtZ2.hint.length > 0);

    assert.equal(canUnlockWeaponInZone(pod, { highestFloor: 3, deuxCleared: false, unlockedWeapons: [] }).allowed, true);
    assert.equal(canUnlockWeaponInZone(pod, { highestFloor: 1, deuxCleared: true, unlockedWeapons: [] }).allowed, true);

    // Legacy saves that already unlocked katana or pod stay allowed even on low highestFloor
    const legacySave = { highestFloor: 1, theaterCleared: false, deuxCleared: false, unlockedWeapons: ["pulse", "katana", "pod"] };
    assert.equal(canUnlockWeaponInZone(katana, legacySave).allowed, true);
    assert.equal(canUnlockWeaponInZone(pod, legacySave).allowed, true);
});

test("Step 09 data & hub gameplay modules remain 100% DOM-free", () => {
    const files = [
        "js/data/builds.js",
        "js/data/catalog.js",
        "js/gameplay/hub/refugio.js",
        "js/gameplay/hub/interactions.js",
        "js/gameplay/hub/panels.js"
    ];
    for (const rel of files) {
        const src = fs.readFileSync(path.resolve(rel), "utf8");
        assert.equal(/\bdocument\./.test(src), false, `${rel} must not reference document.`);
        assert.equal(/\bwindow\./.test(src), false, `${rel} must not reference window.`);
    }
});
