// Touch Comfort, Haptics & Version Tap Unlock Helpers
// 100% DOM-free & headless-testable.

export const TOUCH_SCALE_MIN = 0.8;
export const TOUCH_SCALE_MAX = 1.25;
export const TOUCH_OPACITY_MIN = 0.4;
export const TOUCH_OPACITY_MAX = 1.0;

export const VERSION_TAP_TARGET = 7;
export const VERSION_TAP_WINDOW_MS = 900;

export const HAPTIC_PATTERNS = {
    tap: 10,
    dash: 16,
    hit: 14,
    heavy: [28, 36, 20],
    unlock: [18, 42, 24]
};

const HAPTIC_COOLDOWNS_MS = {
    tap: 85,
    dash: 120,
    hit: 95,
    heavy: 160,
    unlock: 250
};

const lastHapticAt = new Map();

export function clampTouchScale(val, fallback = 1) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.round(Math.max(TOUCH_SCALE_MIN, Math.min(TOUCH_SCALE_MAX, n)) * 100) / 100;
}

export function clampTouchOpacity(val, fallback = 1) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.round(Math.max(TOUCH_OPACITY_MIN, Math.min(TOUCH_OPACITY_MAX, n)) * 100) / 100;
}

export function resolveTouchComfort(settings) {
    return {
        scale: clampTouchScale(settings?.touchScale, 1),
        opacity: clampTouchOpacity(settings?.touchOpacity, 1),
        haptics: settings?.haptics !== false
    };
}

export function resetHapticCooldowns() {
    lastHapticAt.clear();
}

export function triggerHaptic(kind, settings, nav = undefined, nowMs = undefined) {
    if (settings?.haptics === false) return false;
    const pattern = HAPTIC_PATTERNS[kind];
    if (pattern === undefined) return false;
    const targetNav = nav !== undefined ? nav : (typeof globalThis !== "undefined" ? globalThis.navigator : null);
    if (!targetNav || typeof targetNav.vibrate !== "function") return false;
    const now = nowMs !== undefined ? Number(nowMs) : (typeof performance !== "undefined" && typeof performance.now === "function" ? performance.now() : Date.now());
    const cd = HAPTIC_COOLDOWNS_MS[kind] || 80;
    const prev = lastHapticAt.get(kind);
    if (prev !== undefined && now - prev < cd) return false;
    lastHapticAt.set(kind, now);
    try {
        return targetNav.vibrate(pattern) !== false;
    } catch {
        return false;
    }
}

export function createVersionTapTracker({ target = VERSION_TAP_TARGET, windowMs = VERSION_TAP_WINDOW_MS } = {}) {
    let count = 0;
    let lastAt = -Infinity;
    return {
        tap(nowMs = undefined) {
            const now = nowMs !== undefined ? Number(nowMs) : (typeof performance !== "undefined" && typeof performance.now === "function" ? performance.now() : Date.now());
            if (now - lastAt > windowMs) count = 0;
            lastAt = now;
            count += 1;
            if (count >= target) {
                count = 0;
                lastAt = -Infinity;
                return { count: target, remaining: 0, triggered: true };
            }
            return { count, remaining: Math.max(0, target - count), triggered: false };
        },
        reset() {
            count = 0;
            lastAt = -Infinity;
        }
    };
}
