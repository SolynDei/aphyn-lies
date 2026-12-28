// Unfiltered Crisp NieR-Style DOM UI Presenter for «Escuadrón 04:17»
// Mounted ABOVE #crt-overlay so ALL fonts, interactive keycap tutorials, clock, unit badges & APHYN LIES title
// remain 100% razor-sharp! Radio conversations reuse the game's REAL UIController.showVN box.

import { SquadTitleFx } from "./squad-title-fx.js";

function esc(s) {
    return String(s || "").replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[ch]));
}

let els = null;
let titleFx = null;
let lastTutSig = null;
let lastUnitSig = null;
let lastAlertsSig = null;
let lastChirpSig = null;

function getEls() {
    if (els) return els;
    const root = document.getElementById("squad-ui-layer");
    if (!root) return null;
    els = {
        root,
        lbTop: document.getElementById("sq-lb-top"),
        lbBot: document.getElementById("sq-lb-bot"),
        sectorBox: document.getElementById("sq-sector-box"),
        sectorTitle: document.getElementById("sq-sector-title"),
        waveTag: document.getElementById("sq-wave-tag"),
        hpChip: document.getElementById("sq-hp-chip"),
        hpNum: document.getElementById("sq-hp-num"),
        dashChip: document.getElementById("sq-dash-chip"),
        dashRingFill: document.getElementById("sq-dash-ring-fill"),
        clockBox: document.getElementById("sq-clock-box"),
        clockText: document.getElementById("sq-clock-text"),
        skipBtn: document.getElementById("sq-skip-btn"),
        skipFill: document.getElementById("sq-skip-fill"),
        skipLabel: document.getElementById("sq-skip-label"),
        tutCard: document.getElementById("sq-tut-card"),
        tutStep: document.getElementById("sq-tut-step"),
        tutTitle: document.getElementById("sq-tut-title"),
        tutKeys: document.getElementById("sq-tut-keys"),
        tutDesc: document.getElementById("sq-tut-desc"),
        tutFill: document.getElementById("sq-tut-fill"),
        alertFeed: document.getElementById("sq-alert-feed"),
        chirpPill: document.getElementById("sq-chirp-pill"),
        chirpId: document.getElementById("sq-chirp-id"),
        chirpText: document.getElementById("sq-chirp-text"),
        openCard: document.getElementById("sq-open-card"),
        openKicker: document.getElementById("sq-open-kicker"),
        openTitle: document.getElementById("sq-open-title"),
        openSub: document.getElementById("sq-open-sub"),
        crtWipe: document.getElementById("sq-crt-wipe"),
        crtBeam: document.getElementById("sq-crt-beam"),
        unitLayer: document.getElementById("sq-unit-labels"),
        titleWrap: document.getElementById("sq-title-wrap"),
        titleCanvas: document.getElementById("sq-title-canvas"),
        titleText: document.getElementById("sq-title-text")
    };
    if (els.titleCanvas && !titleFx) titleFx = new SquadTitleFx(els.titleCanvas);
    return els;
}

export function bindSquadPrologueUi(g) {
    const e = getEls();
    if (!e || e.skipBtn?.dataset.bound === "1") return;
    if (e.skipBtn) {
        e.skipBtn.dataset.bound = "1";
        e.skipBtn.addEventListener("pointerdown", (ev) => {
            ev.stopPropagation();
            if (g.squadPrologue) g.squadPrologue.skipPointerDown = true;
        });
        const release = () => {
            if (g.squadPrologue) g.squadPrologue.skipPointerDown = false;
        };
        window.addEventListener("pointerup", release);
        window.addEventListener("pointercancel", release);
    }
}

export function hideSquadPrologueUi() {
    const e = getEls();
    if (!e) return;
    e.root.classList.add("hidden");
    e.root.setAttribute("aria-hidden", "true");
    e.tutCard?.classList.add("hidden");
    e.sectorBox?.classList.add("hidden");
    e.clockBox?.classList.add("hidden");
    e.skipBtn?.classList.add("hidden");
    e.chirpPill?.classList.add("hidden");
    e.openCard?.classList.add("hidden");
    e.crtWipe?.classList.add("hidden");
    e.titleWrap?.classList.add("hidden");
    titleFx?.render(null);
    if (e.unitLayer) e.unitLayer.innerHTML = "";
    if (e.alertFeed) e.alertFeed.innerHTML = "";
    lastTutSig = null;
    lastUnitSig = null;
    lastAlertsSig = null;
    lastChirpSig = null;
}

export function renderSquadPrologueUi(snap) {
    const e = getEls();
    if (!e) return;
    if (!snap || !snap.active) {
        hideSquadPrologueUi();
        return;
    }
    e.root.classList.remove("hidden");
    e.root.setAttribute("aria-hidden", "false");

    const lbPx = Math.round((snap.letterbox || 0) * 82);
    if (e.lbTop) e.lbTop.style.height = `${lbPx}px`;
    if (e.lbBot) e.lbBot.style.height = `${lbPx}px`;

    e.sectorBox?.classList.toggle("hidden", !snap.showSurfaceHud);
    if (snap.showSurfaceHud) {
        if (e.sectorTitle) e.sectorTitle.textContent = snap.sectorLabel;
        if (e.waveTag) e.waveTag.textContent = snap.waveLabel;
        if (e.hpNum) e.hpNum.textContent = `${snap.hp ?? Math.round((snap.hpPct || 1) * 100)}/${snap.maxHp ?? 100}`;
        if (e.hpChip) {
            const pct = snap.hpPct ?? 1;
            const warn = snap.tookDamage
                ? (pct <= 0.3 ? "hp-warn-1" : (pct <= 0.55 ? "hp-warn-2" : (pct <= 0.8 ? "hp-warn-3" : "")))
                : "";
            e.hpChip.className = `hud-chip heart${warn ? ` ${warn}` : ""}`;
        }
        if (e.dashRingFill) {
            const circ = 2 * Math.PI * 7.5;
            const pct = Math.max(0, Math.min(1, snap.dashPct ?? 1));
            e.dashRingFill.setAttribute("stroke-dashoffset", (circ * (1 - pct)).toFixed(2));
            const blinkOn = (snap.dashReadyBlink || 0) > 0 && Math.floor(snap.dashReadyBlink / 0.14) % 2 === 1;
            e.dashRingFill.setAttribute("stroke", pct >= 0.999 ? "#ffffff" : "rgba(210,206,196,0.52)");
            e.dashRingFill.setAttribute("stroke-width", blinkOn ? "2.8" : (pct >= 0.999 ? "2.1" : "2"));
        }
        if (e.dashChip) {
            e.dashChip.classList.toggle("is-recharging", (snap.dashPct ?? 1) < 0.999);
        }
    }

    e.clockBox?.classList.toggle("hidden", !snap.showClock);
    if (snap.showClock) {
        e.clockBox?.classList.toggle("is-alert", Boolean(snap.clockAlert));
        e.clockBox?.classList.toggle("is-shattered", Boolean(snap.clockShuttered));
        if (e.clockText) e.clockText.textContent = snap.clockShuttered ? "04 : 17" : snap.clockText;
    }

    e.skipBtn?.classList.toggle("hidden", !snap.showSkip);
    if (e.skipLabel) e.skipLabel.textContent = snap.skipText;
    if (e.skipFill) e.skipFill.style.width = `${Math.round((snap.skipProgress || 0) * 100)}%`;

    // Interactive Button Tutorial Card (keycaps + live completion bar!)
    const tc = snap.tutorialCard;
    const tutSig = tc ? `${tc.stepLabel}|${tc.title}|${(tc.keys || []).join(",")}` : "";
    if (tutSig !== lastTutSig) {
        lastTutSig = tutSig;
        e.tutCard?.classList.toggle("hidden", !tc);
        if (tc) {
            if (e.tutStep) e.tutStep.textContent = tc.stepLabel;
            if (e.tutTitle) e.tutTitle.textContent = tc.title;
            if (e.tutDesc) e.tutDesc.textContent = tc.desc;
            if (e.tutKeys) {
                const kHtml = (tc.keys || []).map((k) => `<kbd class="sq-kbd">${esc(k)}</kbd>`).join("");
                const altHtml = tc.alt ? `<span class="sq-kbd-sep">${esc(tc.alt)}</span>` : "";
                e.tutKeys.innerHTML = kHtml + altHtml;
            }
        }
    }
    if (tc && e.tutFill) {
        e.tutFill.style.width = `${Math.round((tc.progressPct || 0) * 100)}%`;
        e.tutFill.classList.toggle("is-done", Boolean(tc.done));
    }

    // CRT horizontal phosphor collapse at 00:00 -> 00:01.4
    if (snap.phase === "opening_crt" && (snap.crtCollapsePct ?? 1) < 0.99) {
        const u = Math.max(0, Math.min(1, snap.crtCollapsePct || 0));
        e.crtWipe?.classList.remove("hidden");
        if (e.crtWipe) e.crtWipe.style.opacity = String(u < 0.68 ? 1 : Math.max(0, 1 - (u - 0.68) / 0.32));
        if (e.crtBeam) {
            const sx = u < 0.25 ? 1 : Math.max(0.02, 1 - ((u - 0.25) / 0.55));
            const h = u < 0.14 ? Math.max(4, Math.round(720 * (1 - u / 0.14))) : (u < 0.8 ? 3 : 1);
            e.crtBeam.style.height = `${h}px`;
            e.crtBeam.style.transform = `scaleX(${sx.toFixed(3)})`;
            e.crtBeam.style.opacity = String(Math.max(0, 1 - Math.max(0, (u - 0.72) / 0.28)));
        }
    } else {
        e.crtWipe?.classList.add("hidden");
    }

    // Crisp unfiltered Opening Title Card during piano intro (00:01.5 -> 00:06.5)
    if ((snap.openingCardAlpha || 0) > 0.01 && snap.openingCard) {
        e.openCard?.classList.remove("hidden");
        if (e.openCard) e.openCard.style.opacity = snap.openingCardAlpha.toFixed(3);
        if (e.openKicker) e.openKicker.textContent = snap.openingCard.kicker;
        if (e.openTitle) e.openTitle.textContent = snap.openingCard.title;
        if (e.openSub) e.openSub.textContent = snap.openingCard.sub;
    } else {
        e.openCard?.classList.add("hidden");
    }

    // Non-blocking compact pilot radio chirp pill during combat/transit
    const ch = snap.activeChirp;
    const cSig = ch ? `${ch.id}|${ch.text}` : "";
    if (cSig !== lastChirpSig) {
        lastChirpSig = cSig;
        e.chirpPill?.classList.toggle("hidden", !ch);
        if (ch && e.chirpPill) {
            e.chirpPill.style.setProperty("--sq-chirp-col", ch.color || "#9ce6f2");
            if (e.chirpId) e.chirpId.textContent = ch.id === "CENTRAL" ? "RELICARIO" : `U-${ch.id}`;
            if (e.chirpText) e.chirpText.textContent = ch.text;
        }
    }

    // Signal-lost alert tags during PEM surface impact
    const aSig = (snap.lostAlerts || []).join("|");
    if (aSig !== lastAlertsSig && e.alertFeed) {
        lastAlertsSig = aSig;
        e.alertFeed.innerHTML = (snap.lostAlerts || []).map((txt) =>
            `<div class="sq-alert-pill">${esc(txt)}</div>`
        ).join("");
    }

    // Floating crisp unit IDs (01–04) above CRT
    const uSig = (snap.unitLabels || []).map((u) => `${u.id}:${u.x},${u.y}`).join("|");
    if (uSig !== lastUnitSig && e.unitLayer) {
        lastUnitSig = uSig;
        e.unitLayer.innerHTML = (snap.unitLabels || []).map((u) =>
            `<span class="sq-unit-tag${u.isPlayer ? " is-self" : ""}" style="left:${u.x}px;top:${u.y}px;">${esc(u.id)}</span>`
        ).join("");
    }

    // Unfiltered NieR-inspired kinetic canvas title (RGB mosaic -> scramble -> tear slam -> inverted LIES plate)
    if (snap.titleActive) {
        e.titleWrap?.classList.remove("hidden");
        if (e.titleWrap) e.titleWrap.style.opacity = "1";
        if (e.titleText) e.titleText.textContent = snap.titleText;
        titleFx?.render(snap);
    } else {
        e.titleWrap?.classList.add("hidden");
        titleFx?.render(null);
    }
}
