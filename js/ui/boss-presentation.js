// UI Listener for Boss Presentation (Letterbox & Smash-style Diagonal Splash)
// Decoupled from gameplay modules via EventBus ("boss:letterbox", "boss:smash", "boss:presentation", "boss:presentationReset").

let smashHideTimer = null;
let smashClearTimer = null;

function setBossLetterbox(active) {
    if (typeof document === "undefined") return;
    const el = document.getElementById("boss-letterbox");
    if (el) el.classList.toggle("active", Boolean(active));
}

function clearSmashTimers() {
    if (smashHideTimer) {
        clearTimeout(smashHideTimer);
        smashHideTimer = null;
    }
    if (smashClearTimer) {
        clearTimeout(smashClearTimer);
        smashClearTimer = null;
    }
}

function triggerSmashPresentation({ kicker, name, sub, isQueen = false, theme = "", durationMs = 1750 } = {}) {
    if (typeof document === "undefined") return;
    const wrap = document.getElementById("boss-smash-splash");
    if (!wrap) return;
    clearSmashTimers();

    const kEl = document.getElementById("smash-kicker");
    const nEl = document.getElementById("smash-name");
    const sEl = document.getElementById("smash-sub");
    if (kEl) kEl.textContent = kicker || "";
    if (nEl) nEl.textContent = name || "";
    if (sEl) sEl.textContent = sub || "";

    const upName = String(name || "").toUpperCase();
    const resolvedTheme = theme || (
        isQueen ? "queen"
            : (upName.includes("DEUX DEI") ? "deux_dei"
                : (upName.includes("DEUX") ? "deux"
                    : (upName.includes("PRINCESA") ? "princess" : "")))
    );
    wrap.className = `boss-smash-splash${isQueen ? " is-queen" : ""}${resolvedTheme ? ` is-${resolvedTheme}` : ""}`;
    void wrap.offsetWidth;
    wrap.classList.add("show");

    smashHideTimer = setTimeout(() => {
        wrap.classList.remove("show");
        wrap.classList.add("exit");
        smashClearTimer = setTimeout(() => {
            wrap.className = "boss-smash-splash hidden";
            smashClearTimer = null;
        }, 320);
        smashHideTimer = null;
    }, durationMs);
}

function resetBossPresentation() {
    clearSmashTimers();
    setBossLetterbox(false);
    if (typeof document === "undefined") return;
    const wrap = document.getElementById("boss-smash-splash");
    if (wrap) wrap.className = "boss-smash-splash hidden";
}

export function initBossPresentation(events) {
    if (!events) return () => {};
    const unsubs = [
        events.on("boss:letterbox", ({ active } = {}) => setBossLetterbox(active)),
        events.on("boss:smash", (payload) => triggerSmashPresentation(payload)),
        events.on("boss:presentation", (payload) => triggerSmashPresentation(payload)),
        events.on("boss:presentationReset", () => resetBossPresentation())
    ];
    return () => unsubs.forEach((off) => off?.());
}
