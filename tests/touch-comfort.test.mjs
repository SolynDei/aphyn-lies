import test from "node:test";
import assert from "node:assert/strict";

import {
    TOUCH_SCALE_MIN,
    TOUCH_SCALE_MAX,
    TOUCH_OPACITY_MIN,
    TOUCH_OPACITY_MAX,
    VERSION_TAP_TARGET,
    HAPTIC_PATTERNS,
    clampTouchScale,
    clampTouchOpacity,
    resolveTouchComfort,
    triggerHaptic,
    resetHapticCooldowns,
    createVersionTapTracker
} from "../js/core/touch-comfort.js";
import { loadSave, persistSave, DEFAULT_SAVE } from "../js/core/save.js";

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

test("clampTouchScale and clampTouchOpacity enforce bounds and fallbacks", () => {
    assert.equal(clampTouchScale(0.2), TOUCH_SCALE_MIN);
    assert.equal(clampTouchScale(2.5), TOUCH_SCALE_MAX);
    assert.equal(clampTouchScale(1.154), 1.15);
    assert.equal(clampTouchScale("nope"), 1);
    assert.equal(clampTouchScale(NaN, 0.9), 0.9);

    assert.equal(clampTouchOpacity(0.1), TOUCH_OPACITY_MIN);
    assert.equal(clampTouchOpacity(1.8), TOUCH_OPACITY_MAX);
    assert.equal(clampTouchOpacity(0.65), 0.65);
    assert.equal(clampTouchOpacity(undefined), 1);

    assert.deepEqual(resolveTouchComfort({}), { scale: 1, opacity: 1, haptics: true });
    assert.deepEqual(
        resolveTouchComfort({ touchScale: 1.5, touchOpacity: 0.1, haptics: false }),
        { scale: TOUCH_SCALE_MAX, opacity: TOUCH_OPACITY_MIN, haptics: false }
    );
});

test("createVersionTapTracker unlocks after 7 rapid taps and resets on pause or trigger", () => {
    const tracker = createVersionTapTracker({ target: VERSION_TAP_TARGET, windowMs: 900 });
    for (let i = 1; i <= 6; i++) {
        const res = tracker.tap(1000 + i * 200);
        assert.equal(res.triggered, false);
        assert.equal(res.count, i);
        assert.equal(res.remaining, 7 - i);
    }
    // Gap > 900ms resets counter
    const afterGap = tracker.tap(4000);
    assert.equal(afterGap.count, 1);
    assert.equal(afterGap.triggered, false);

    // 6 more rapid taps trigger unlock on tap 7
    let final = null;
    for (let i = 1; i <= 6; i++) {
        final = tracker.tap(4000 + i * 150);
    }
    assert.deepEqual(final, { count: 7, remaining: 0, triggered: true });

    // Resets cleanly after triggering
    const next = tracker.tap(5100);
    assert.equal(next.count, 1);
    assert.equal(next.triggered, false);
});

test("triggerHaptic obeys settings, cooldowns, missing API, and throwing vibrate", () => {
    resetHapticCooldowns();
    const calls = [];
    const fakeNav = { vibrate: (p) => { calls.push(p); return true; } };

    assert.equal(triggerHaptic("dash", { haptics: false }, fakeNav, 100), false);
    assert.equal(calls.length, 0);

    assert.equal(triggerHaptic("dash", { haptics: true }, null, 100), false);
    assert.equal(triggerHaptic("dash", { haptics: true }, {}, 100), false);
    assert.equal(triggerHaptic("unknown_kind", { haptics: true }, fakeNav, 100), false);

    assert.equal(triggerHaptic("dash", { haptics: true }, fakeNav, 100), true);
    assert.equal(calls[0], HAPTIC_PATTERNS.dash);

    // Cooldown prevents rapid buzz spam
    assert.equal(triggerHaptic("dash", { haptics: true }, fakeNav, 150), false);
    assert.equal(calls.length, 1);

    // Fires again after cooldown window
    assert.equal(triggerHaptic("dash", { haptics: true }, fakeNav, 300), true);
    assert.equal(calls.length, 2);

    // Heavy hit pattern fires independently
    assert.equal(triggerHaptic("heavy", { haptics: true }, fakeNav, 310), true);
    assert.deepEqual(calls[2], HAPTIC_PATTERNS.heavy);

    // Safe on throwing navigator.vibrate
    const badNav = { vibrate: () => { throw new Error("blocked"); } };
    assert.equal(triggerHaptic("tap", { haptics: true }, badNav, 500), false);
});

test("save persistence clamps and restores touch comfort settings", () => {
    installMemoryStorage();
    assert.equal(DEFAULT_SAVE.settings.touchScale, 1);
    assert.equal(DEFAULT_SAVE.settings.touchOpacity, 1);
    assert.equal(DEFAULT_SAVE.settings.haptics, true);

    const s = loadSave();
    s.settings.touchScale = 1.9;
    s.settings.touchOpacity = 0.2;
    s.settings.haptics = false;
    persistSave(s);

    const loaded = loadSave();
    assert.equal(loaded.settings.touchScale, TOUCH_SCALE_MAX);
    assert.equal(loaded.settings.touchOpacity, TOUCH_OPACITY_MIN);
    assert.equal(loaded.settings.haptics, false);
});
