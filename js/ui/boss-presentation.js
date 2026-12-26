// UI Listener for Boss Presentation (Letterbox & Smash-style Diagonal Splash), Build Celebration Banner & Achievement Toasts
// Decoupled from gameplay modules via EventBus ("boss:letterbox", "boss:smash", "boss:presentation", "boss:presentationReset", "build:celebrate", "achievement:unlock").

import { ICONS } from "./icons.js";

let smashHideTimer = null;
let smashClearTimer = null;
let buildBannerHideTimer = null;
let buildBannerClearTimer = null;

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

function clearBuildBannerTimers() {
    if (buildBannerHideTimer) {
        clearTimeout(buildBannerHideTimer);
        buildBannerHideTimer = null;
    }
    if (buildBannerClearTimer) {
        clearTimeout(buildBannerClearTimer);
        buildBannerClearTimer = null;
    }
}

function triggerBuildCelebrate({ kind = "synergy", tag = "", title = "", color = "#ffe28a", durationMs = 2300 } = {}) {
    if (typeof document === "undefined") return;
    const wrap = document.getElementById("build-banner");
    if (!wrap) return;
    clearBuildBannerTimers();

    const tagEl = document.getElementById("build-banner-tag");
    const titleEl = document.getElementById("build-banner-title");
    if (tagEl) tagEl.textContent = tag || "";
    if (titleEl) titleEl.textContent = title || "";

    wrap.style.setProperty("--bb-accent", color || "#ffe28a");
    wrap.className = `build-banner is-${kind || "synergy"}`;
    void wrap.offsetWidth;
    wrap.classList.add("show");

    buildBannerHideTimer = setTimeout(() => {
        wrap.classList.remove("show");
        wrap.classList.add("exit");
        buildBannerClearTimer = setTimeout(() => {
            wrap.className = "build-banner hidden";
            buildBannerClearTimer = null;
        }, 300);
        buildBannerHideTimer = null;
    }, durationMs);
}

function resetBuildBanner() {
    clearBuildBannerTimers();
    if (typeof document === "undefined") return;
    const wrap = document.getElementById("build-banner");
    if (wrap) wrap.className = "build-banner hidden";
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
    resetBuildBanner();
    if (typeof document === "undefined") return;
    const wrap = document.getElementById("boss-smash-splash");
    if (wrap) wrap.className = "boss-smash-splash hidden";
}

export function initBossPresentation(events, audio = null) {
    if (!events) return () => {};
    const achQueue = [];
    let achActive = false;
    let achHideTimer = null;
    let achClearTimer = null;

    const clearAchTimers = () => {
        if (achHideTimer) {
            clearTimeout(achHideTimer);
            achHideTimer = null;
        }
        if (achClearTimer) {
            clearTimeout(achClearTimer);
            achClearTimer = null;
        }
    };

    const showNextAchToast = () => {
        if (achActive || !achQueue.length) return;
        if (typeof document === "undefined") {
            achQueue.length = 0;
            return;
        }
        const el = document.getElementById("achievement-toast");
        if (!el) {
            achQueue.length = 0;
            return;
        }
        const feat = achQueue.shift();
        achActive = true;
        clearAchTimers();

        const icoEl = document.getElementById("ach-toast-ico");
        const titleEl = document.getElementById("ach-toast-title");
        const descEl = document.getElementById("ach-toast-desc");
        if (icoEl) icoEl.innerHTML = ICONS[feat?.icon] || ICONS.trophy || "";
        if (titleEl) titleEl.textContent = feat?.title || "";
        if (descEl) descEl.textContent = feat?.desc || "";

        audio?.playSfx?.("achievement_unlock");
        el.className = "achievement-toast";
        el.setAttribute("aria-hidden", "false");
        void el.offsetWidth;
        el.classList.add("show");

        achHideTimer = setTimeout(() => {
            el.classList.remove("show");
            el.classList.add("exit");
            achHideTimer = null;
            achClearTimer = setTimeout(() => {
                el.className = "achievement-toast hidden";
                el.setAttribute("aria-hidden", "true");
                achClearTimer = null;
                achActive = false;
                showNextAchToast();
            }, 280);
        }, 2600);
    };

    const enqueueAchievement = (feat) => {
        if (!feat) return;
        achQueue.push(feat);
        showNextAchToast();
    };

    const unsubs = [
        events.on("boss:letterbox", ({ active } = {}) => setBossLetterbox(active)),
        events.on("boss:smash", (payload) => triggerSmashPresentation(payload)),
        events.on("boss:presentation", (payload) => triggerSmashPresentation(payload)),
        events.on("boss:presentationReset", () => resetBossPresentation()),
        events.on("build:celebrate", (payload) => triggerBuildCelebrate(payload)),
        events.on("achievement:unlock", (feat) => enqueueAchievement(feat))
    ];
    return () => {
        unsubs.forEach((off) => off?.());
        clearAchTimers();
        achQueue.length = 0;
        achActive = false;
        if (typeof document !== "undefined") {
            const el = document.getElementById("achievement-toast");
            if (el) {
                el.className = "achievement-toast hidden";
                el.setAttribute("aria-hidden", "true");
            }
        }
    };
}
