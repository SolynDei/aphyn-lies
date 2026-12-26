// APHYN LIES — NieR 3-Category Radial Emote Wheel UI
// Supports:
//   - PC hold `B` -> hover/aim slice -> release `B` to fire instantly
//   - PC quick-tap `B` -> wheel stays open -> click emote (or Esc / B / backdrop)
//   - Mobile / HUD smiley button (`#btn-hud-emote`) tap to toggle -> tap emote

import { EMOTE_CATEGORIES, triggerEmote } from "../gameplay/emotes.js";

const ACTIVE_WORLD_MODES = new Set(["COMBAT", "REFUGIO", "PASILLO", "INVERNADERO", "PROLOGUE"]);

let wheelEl = null;
let centerTitleEl = null;
let centerSubEl = null;
let centerGlyphEl = null;
let hudBtnEl = null;
let hoveredId = null;
let openAtMs = 0;
let holdKeyDown = false;
let initialized = false;
let activeGame = null;
const nodeBtns = new Map();

// Angular ranges (degrees, 0° = right, 90° = down, 180° = left, 270° = up)
// Three distinct radial fans around the center hub with generous breathing space.
const CATEGORY_ARCS = {
    emotions: { startDeg: 184, endDeg: 266, labelDeg: 225, r: 192, lr: 108 },
    dances:   { startDeg: 292, endDeg: 354, labelDeg: 323, r: 188, lr: 108 },
    gestures: { startDeg: 12,  endDeg: 158, labelDeg: 85,  r: 192, lr: 108 }
};

function canOpenEmoteWheel(g) {
    if (!g || !ACTIVE_WORLD_MODES.has(g.mode)) return false;
    if (g.isTransitioningRoom || g.ui?.isBusy?.() || g.debug?.isOpen?.()) return false;
    if (g.isConfirmOpen?.() || g.isPauseMenuOpen?.() || g.isChangelogOpen?.()) return false;
    if (!document.getElementById("settings-modal")?.classList.contains("hidden")) return false;
    if (!document.getElementById("upgrades-modal")?.classList.contains("hidden")) return false;
    if (!document.getElementById("panel-modal")?.classList.contains("hidden")) return false;
    return true;
}

export function isEmoteWheelOpen() {
    return Boolean(wheelEl && !wheelEl.classList.contains("hidden"));
}

function setHoveredEmote(item) {
    hoveredId = item?.id || null;
    for (const [id, btn] of nodeBtns.entries()) {
        btn.classList.toggle("is-hovered", id === hoveredId);
    }
    if (!centerTitleEl || !centerSubEl || !centerGlyphEl) return;
    if (item) {
        const catObj = EMOTE_CATEGORIES.find((c) => c.id === item.cat);
        centerGlyphEl.textContent = item.glyph;
        centerTitleEl.textContent = item.label.toUpperCase();
        centerSubEl.textContent = catObj ? catObj.label : "";
    } else {
        centerGlyphEl.textContent = "✦";
        centerTitleEl.textContent = "EMOTES";
        centerSubEl.textContent = activeGame?.isTouch ? "TOCA UNO" : "ELIGE · ESC";
    }
}

export function openEmoteWheel(g, viaHoldKey = false) {
    if (!wheelEl || !canOpenEmoteWheel(g)) return false;
    activeGame = g;
    holdKeyDown = viaHoldKey;
    openAtMs = performance.now();
    // Clear firing while selecting an emote
    g.isFiringPrimary = false;
    setHoveredEmote(null);
    wheelEl.classList.remove("hidden");
    wheelEl.setAttribute("aria-hidden", "false");
    hudBtnEl?.setAttribute("aria-expanded", "true");
    hudBtnEl?.classList.add("is-active");
    g.audio?.beep?.(520, 0.032, "triangle", 0.024);
    return true;
}

export function closeEmoteWheel(silent = false) {
    if (!wheelEl || wheelEl.classList.contains("hidden")) return false;
    wheelEl.classList.add("hidden");
    wheelEl.setAttribute("aria-hidden", "true");
    hudBtnEl?.setAttribute("aria-expanded", "false");
    hudBtnEl?.classList.remove("is-active");
    holdKeyDown = false;
    setHoveredEmote(null);
    if (!silent) activeGame?.audio?.beep?.(390, 0.025, "triangle", 0.018);
    return true;
}

function buildWheelDom() {
    if (!wheelEl) return;
    wheelEl.innerHTML = "";
    nodeBtns.clear();

    const backdrop = document.createElement("div");
    backdrop.className = "ew-backdrop";
    backdrop.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        closeEmoteWheel();
    });
    wheelEl.appendChild(backdrop);

    const stage = document.createElement("div");
    stage.className = "ew-stage";
    stage.setAttribute("role", "menu");
    stage.setAttribute("aria-label", "Rueda de emotes");

    // Subtle geometric NieR dial ring SVG
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "ew-rings");
    svg.setAttribute("viewBox", "0 0 460 460");
    svg.innerHTML = `
        <circle cx="230" cy="230" r="181" fill="none" stroke="rgba(220,214,194,0.16)" stroke-width="1" stroke-dasharray="5 6"/>
        <circle cx="230" cy="230" r="134" fill="rgba(8,10,16,0.68)" stroke="rgba(220,214,194,0.22)" stroke-width="1.2"/>
        <circle cx="230" cy="230" r="64"  fill="none" stroke="rgba(229,193,88,0.34)" stroke-width="1.2"/>
        <line x1="230" y1="96"  x2="230" y2="112" stroke="rgba(220,214,194,0.28)" stroke-width="1.2"/>
        <line x1="112" y1="296" x2="126" y2="288" stroke="rgba(220,214,194,0.28)" stroke-width="1.2"/>
        <line x1="348" y1="296" x2="334" y2="288" stroke="rgba(220,214,194,0.28)" stroke-width="1.2"/>
    `;
    stage.appendChild(svg);

    const cx = 230, cy = 230;

    for (const cat of EMOTE_CATEGORIES) {
        const arc = CATEGORY_ARCS[cat.id];
        if (!arc) continue;

        // Category label inside ring
        const lRad = (arc.labelDeg * Math.PI) / 180;
        const lbl = document.createElement("div");
        lbl.className = `ew-cat-label is-${cat.id}`;
        lbl.textContent = cat.label;
        lbl.style.left = `${(cx + Math.cos(lRad) * arc.lr).toFixed(1)}px`;
        lbl.style.top = `${(cy + Math.sin(lRad) * arc.lr).toFixed(1)}px`;
        lbl.style.color = cat.accent;
        stage.appendChild(lbl);

        // Emote slice buttons along the arc
        const count = cat.items.length;
        cat.items.forEach((item, idx) => {
            const frac = count === 1 ? 0.5 : idx / (count - 1);
            const deg = arc.startDeg + (arc.endDeg - arc.startDeg) * frac;
            const rad = (deg * Math.PI) / 180;
            const bx = cx + Math.cos(rad) * arc.r;
            const by = cy + Math.sin(rad) * arc.r;

            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = `ew-node is-${cat.id}`;
            btn.setAttribute("role", "menuitem");
            btn.setAttribute("title", `${cat.label}: ${item.label}`);
            btn.style.left = `${bx.toFixed(1)}px`;
            btn.style.top = `${by.toFixed(1)}px`;
            btn.style.setProperty("--ew-accent", cat.accent);
            btn.innerHTML = `<span class="ew-glyph">${item.glyph}</span><span class="ew-lbl">${item.label}</span>`;

            btn.addEventListener("pointerenter", () => {
                if (hoveredId !== item.id) {
                    activeGame?.audio?.beep?.(660, 0.018, "triangle", 0.016);
                }
                setHoveredEmote(item);
            });
            btn.addEventListener("pointerleave", () => {
                if (hoveredId === item.id) setHoveredEmote(null);
            });
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                if (activeGame) triggerEmote(activeGame, item.id);
                closeEmoteWheel(true);
            });

            nodeBtns.set(item.id, btn);
            stage.appendChild(btn);
        });
    }

    // Center hub readout & close button
    const center = document.createElement("button");
    center.type = "button";
    center.className = "ew-center";
    center.setAttribute("aria-label", "Cerrar rueda de emotes");
    center.innerHTML = `
        <span class="ew-center-glyph" id="ew-center-glyph">✦</span>
        <span class="ew-center-title" id="ew-center-title">EMOTES</span>
        <span class="ew-center-sub" id="ew-center-sub">ELIGE · ESC</span>
    `;
    center.addEventListener("click", (e) => {
        e.stopPropagation();
        closeEmoteWheel();
    });
    stage.appendChild(center);

    wheelEl.appendChild(stage);
    centerGlyphEl = center.querySelector("#ew-center-glyph");
    centerTitleEl = center.querySelector("#ew-center-title");
    centerSubEl = center.querySelector("#ew-center-sub");
}

function findClosestNodeToViewport(vx, vy) {
    if (!wheelEl) return null;
    const dx = vx - 640;
    const dy = vy - 360;
    const dist = Math.hypot(dx, dy);
    if (dist < 76) return null;
    const ptrAng = Math.atan2(dy, dx);
    let best = null, bestDiff = 0.56;
    for (const cat of EMOTE_CATEGORIES) {
        const arc = CATEGORY_ARCS[cat.id];
        if (!arc) continue;
        const count = cat.items.length;
        cat.items.forEach((item, idx) => {
            const frac = count === 1 ? 0.5 : idx / (count - 1);
            const ang = ((arc.startDeg + (arc.endDeg - arc.startDeg) * frac) * Math.PI) / 180;
            let diff = Math.abs(Math.atan2(Math.sin(ptrAng - ang), Math.cos(ptrAng - ang)));
            if (diff < bestDiff) {
                bestDiff = diff;
                best = item;
            }
        });
    }
    return best;
}

export function initEmoteWheel(g) {
    activeGame = g;
    wheelEl = document.getElementById("emote-wheel");
    hudBtnEl = document.getElementById("btn-hud-emote");
    if (!wheelEl || initialized) return;
    initialized = true;

    buildWheelDom();

    hudBtnEl?.addEventListener("click", (e) => {
        e.stopPropagation();
        g.audio?.unlock?.();
        if (isEmoteWheelOpen()) closeEmoteWheel();
        else openEmoteWheel(g, false);
    });

    // Smooth angle-snap selection during hold-B drag on PC
    wheelEl.addEventListener("pointermove", (e) => {
        if (!isEmoteWheelOpen() || e.pointerType === "touch") return;
        const target = e.target;
        if (target?.closest?.(".ew-node")) return;
        const vp = document.getElementById("game-viewport");
        if (!vp) return;
        const rect = vp.getBoundingClientRect();
        const sc = window.__vpScale || 1;
        const vx = (e.clientX - rect.left) / sc;
        const vy = (e.clientY - rect.top) / sc;
        const nearest = findClosestNodeToViewport(vx, vy);
        setHoveredEmote(nearest);
    });

    window.addEventListener("keydown", (e) => {
        if (e.code === "Escape" && isEmoteWheelOpen()) {
            e.preventDefault();
            e.stopPropagation();
            closeEmoteWheel();
            return;
        }
        if (e.code !== "KeyB" || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
        if (isEmoteWheelOpen()) {
            e.preventDefault();
            closeEmoteWheel();
            return;
        }
        if (canOpenEmoteWheel(g)) {
            e.preventDefault();
            g.audio?.unlock?.();
            openEmoteWheel(g, true);
        }
    });

    window.addEventListener("keyup", (e) => {
        if (e.code !== "KeyB" || !holdKeyDown || !isEmoteWheelOpen()) return;
        holdKeyDown = false;
        const heldMs = performance.now() - openAtMs;
        if (heldMs >= 180) {
            if (hoveredId) triggerEmote(g, hoveredId);
            closeEmoteWheel(!hoveredId);
        }
    });
}
