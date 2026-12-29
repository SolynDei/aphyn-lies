// APHYN LIES — Reworked 4-Category Pixel-Art Radial Emote Wheel + Category Catalog Drawer
// Press [B] (or HUD button) -> pick from 4 Relicario quadrants:
//   EXPRESIONES · BAILES · GESTOS · FAVORITOS
// Clicking a quadrant opens that category's pixel-art catalog with ★ Favorite pinning & lock states.

import {
    EMOTE_RADIAL_SLOTS, getEmotesForCategory, isEmoteUnlocked,
    toggleFavoriteEmote, buildEmoteIconSvg, triggerEmote
} from "../gameplay/emotes.js";
import { persistSave } from "../core/save.js";

const ACTIVE_WORLD_MODES = new Set(["COMBAT", "REFUGIO", "PASILLO", "INVERNADERO", "PROLOGUE"]);

let wheelEl = null;
let hudBtnEl = null;
let activeGame = null;
let initialized = false;
let currentView = "radial"; // "radial" | "catalog"
let currentCat = null;
let hoveredCat = null;
let holdKeyDown = false;
let openAtMs = 0;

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

export function openEmoteWheel(g, viaHoldKey = false) {
    if (!wheelEl || !canOpenEmoteWheel(g)) return false;
    activeGame = g;
    holdKeyDown = viaHoldKey;
    openAtMs = performance.now();
    currentView = "radial";
    currentCat = null;
    hoveredCat = null;
    g.isFiringPrimary = false;
    renderRadialView();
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
    currentView = "radial";
    currentCat = null;
    hoveredCat = null;
    if (!silent) activeGame?.audio?.beep?.(390, 0.025, "triangle", 0.018);
    return true;
}

function makeBackdrop() {
    const backdrop = document.createElement("div");
    backdrop.className = "ew-backdrop";
    backdrop.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        closeEmoteWheel();
    });
    return backdrop;
}

function updateCenterHub(slot) {
    const title = wheelEl?.querySelector("#ew-center-title");
    const sub = wheelEl?.querySelector("#ew-center-sub");
    const ico = wheelEl?.querySelector("#ew-center-ico");
    if (!title || !sub || !ico) return;
    if (slot) {
        const items = getEmotesForCategory(slot.id, activeGame?.save);
        title.textContent = slot.label;
        sub.textContent = `${items.length} EMOTES`;
        ico.innerHTML = buildEmoteIconSvg(slot.icon, 24);
    } else {
        title.textContent = "EMOTES";
        sub.textContent = activeGame?.isTouch ? "TOCA CATEGORÍA" : "ELIGE · ESC";
        ico.innerHTML = buildEmoteIconSvg("starry", 24);
    }
}

function renderRadialView() {
    if (!wheelEl) return;
    currentView = "radial";
    hoveredCat = null;
    wheelEl.innerHTML = "";
    wheelEl.appendChild(makeBackdrop());

    const stage = document.createElement("div");
    stage.className = "ew-stage";
    stage.setAttribute("role", "menu");
    stage.setAttribute("aria-label", "Categorías de emotes");

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "ew-rings");
    svg.setAttribute("viewBox", "0 0 460 460");
    svg.innerHTML = `
        <rect x="34" y="34" width="392" height="392" fill="none" stroke="rgba(229,193,88,0.18)" stroke-width="1.5" stroke-dasharray="10 8"/>
        <circle cx="230" cy="230" r="168" fill="none" stroke="rgba(220,214,194,0.2)" stroke-width="1.5" stroke-dasharray="4 6"/>
        <circle cx="230" cy="230" r="120" fill="rgba(8,10,16,0.74)" stroke="rgba(229,193,88,0.42)" stroke-width="2"/>
        <line x1="230" y1="62" x2="230" y2="398" stroke="rgba(220,214,194,0.10)" stroke-width="1.2"/>
        <line x1="62" y1="230" x2="398" y2="230" stroke="rgba(220,214,194,0.10)" stroke-width="1.2"/>
    `;
    stage.appendChild(svg);

    const cx = 230, cy = 230, r = 148;
    for (const slot of EMOTE_RADIAL_SLOTS) {
        const rad = (slot.deg * Math.PI) / 180;
        const bx = cx + Math.cos(rad) * r;
        const by = cy + Math.sin(rad) * r;
        const items = getEmotesForCategory(slot.id, activeGame?.save);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `ew-cat-node is-${slot.id}`;
        btn.style.left = `${bx.toFixed(1)}px`;
        btn.style.top = `${by.toFixed(1)}px`;
        btn.style.setProperty("--ew-accent", slot.accent);
        btn.innerHTML = `
            <span class="ew-cat-ico">${buildEmoteIconSvg(slot.icon, 26)}</span>
            <span class="ew-cat-name">${slot.label}</span>
            <span class="ew-cat-count">${items.length}</span>
        `;
        btn.addEventListener("pointerenter", () => {
            if (hoveredCat !== slot.id) activeGame?.audio?.beep?.(660, 0.018, "triangle", 0.016);
            hoveredCat = slot.id;
            stage.querySelectorAll(".ew-cat-node").forEach((el) => el.classList.toggle("is-hovered", el === btn));
            updateCenterHub(slot);
        });
        btn.addEventListener("pointerleave", () => {
            if (hoveredCat === slot.id) hoveredCat = null;
            btn.classList.remove("is-hovered");
            updateCenterHub(null);
        });
        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            activeGame?.audio?.beep?.(740, 0.03, "triangle", 0.025);
            renderCatalogView(slot.id);
        });
        stage.appendChild(btn);
    }

    const center = document.createElement("button");
    center.type = "button";
    center.className = "ew-center";
    center.setAttribute("aria-label", "Cerrar menú de emotes");
    center.innerHTML = `
        <span class="ew-center-ico" id="ew-center-ico">${buildEmoteIconSvg("starry", 24)}</span>
        <span class="ew-center-title" id="ew-center-title">EMOTES</span>
        <span class="ew-center-sub" id="ew-center-sub">${activeGame?.isTouch ? "TOCA CATEGORÍA" : "ELIGE · ESC"}</span>
    `;
    center.addEventListener("click", (e) => { e.stopPropagation(); closeEmoteWheel(); });
    stage.appendChild(center);

    wheelEl.appendChild(stage);
}

function renderCatalogView(catId) {
    if (!wheelEl) return;
    currentView = "catalog";
    currentCat = catId;
    const slot = EMOTE_RADIAL_SLOTS.find((s) => s.id === catId) || EMOTE_RADIAL_SLOTS[0];
    const items = getEmotesForCategory(catId, activeGame?.save);
    const favSet = new Set(activeGame?.save?.favoriteEmotes || []);

    wheelEl.innerHTML = "";
    wheelEl.appendChild(makeBackdrop());

    const panel = document.createElement("div");
    panel.className = "ew-catalog";
    panel.style.setProperty("--ew-accent", slot.accent);

    const head = document.createElement("div");
    head.className = "ew-catalog-head";
    head.innerHTML = `
        <button type="button" class="ew-back-btn" id="ew-back-btn">← CATEGORÍAS</button>
        <div class="ew-catalog-title">${buildEmoteIconSvg(slot.icon, 18)}<span>${slot.label}</span><small>${items.length}</small></div>
        <button type="button" class="ew-close-btn" id="ew-close-btn">CERRAR</button>
    `;
    head.querySelector("#ew-back-btn")?.addEventListener("click", (e) => {
        e.stopPropagation();
        activeGame?.audio?.beep?.(480, 0.025, "triangle", 0.02);
        renderRadialView();
    });
    head.querySelector("#ew-close-btn")?.addEventListener("click", (e) => {
        e.stopPropagation();
        closeEmoteWheel();
    });
    panel.appendChild(head);

    if (items.length === 0) {
        const empty = document.createElement("div");
        empty.className = "ew-empty";
        empty.textContent = "Aún no tienes emotes fijados en FAVORITOS. Pulsa la estrella ★ en cualquier categoría.";
        panel.appendChild(empty);
    } else {
        const grid = document.createElement("div");
        grid.className = "ew-catalog-grid";
        for (const item of items) {
            const unlocked = isEmoteUnlocked(item.id, activeGame?.save);
            const isFav = favSet.has(item.id);
            const card = document.createElement("div");
            card.className = `ew-card${unlocked ? "" : " is-locked"}${item.special ? " is-special" : ""}`;
            card.innerHTML = `
                <button type="button" class="ew-card-main" title="${unlocked ? item.label : item.lockHint}">
                    ${item.special ? `<span class="ew-spec-tag">${unlocked ? "ESPECIAL" : "SELLADO"}</span>` : ""}
                    <span class="ew-card-ico">${buildEmoteIconSvg(item.id, 30)}</span>
                    <span class="ew-card-lbl">${item.label}</span>
                    ${!unlocked ? `<span class="ew-card-lock">${item.lockHint}</span>` : ""}
                </button>
                <button type="button" class="ew-fav-btn${isFav ? " is-on" : ""}" aria-label="${isFav ? "Quitar de favoritos" : "Añadir a favoritos"}" title="${isFav ? "Quitar de favoritos" : "Añadir a favoritos"}">★</button>
            `;
            card.querySelector(".ew-card-main")?.addEventListener("click", (e) => {
                e.stopPropagation();
                if (!activeGame) return;
                const fired = triggerEmote(activeGame, item.id);
                if (fired) closeEmoteWheel(true);
            });
            card.querySelector(".ew-fav-btn")?.addEventListener("click", (e) => {
                e.stopPropagation();
                if (!activeGame?.save) return;
                const res = toggleFavoriteEmote(activeGame.save, item.id);
                persistSave(activeGame.save);
                activeGame.audio?.beep?.(res.added ? 880 : 420, 0.03, "triangle", 0.025);
                renderCatalogView(catId);
            });
            grid.appendChild(card);
        }
        panel.appendChild(grid);
    }

    wheelEl.appendChild(panel);
}

function findQuadrantFromPointer(vx, vy) {
    const dx = vx - 640, dy = vy - 360;
    if (Math.hypot(dx, dy) < 62) return null;
    if (Math.abs(dx) >= Math.abs(dy)) return dx > 0 ? "dances" : "favorites";
    return dy < 0 ? "emotions" : "gestures";
}

export function initEmoteWheel(g) {
    activeGame = g;
    wheelEl = document.getElementById("emote-wheel");
    hudBtnEl = document.getElementById("btn-hud-emote");
    if (!wheelEl || initialized) return;
    initialized = true;

    hudBtnEl?.addEventListener("click", (e) => {
        e.stopPropagation();
        g.audio?.unlock?.();
        if (isEmoteWheelOpen()) closeEmoteWheel();
        else openEmoteWheel(g, false);
    });

    wheelEl.addEventListener("pointermove", (e) => {
        if (!isEmoteWheelOpen() || currentView !== "radial" || e.pointerType === "touch") return;
        const vp = document.getElementById("game-viewport");
        if (!vp) return;
        const rect = vp.getBoundingClientRect();
        const sc = window.__vpScale || 1;
        const quad = findQuadrantFromPointer((e.clientX - rect.left) / sc, (e.clientY - rect.top) / sc);
        if (quad && quad !== hoveredCat) {
            hoveredCat = quad;
            const slot = EMOTE_RADIAL_SLOTS.find((s) => s.id === quad);
            wheelEl.querySelectorAll(".ew-cat-node").forEach((el) => {
                el.classList.toggle("is-hovered", el.classList.contains(`is-${quad}`));
            });
            updateCenterHub(slot);
        }
    });

    window.addEventListener("keydown", (e) => {
        if (e.code === "Escape" && isEmoteWheelOpen()) {
            e.preventDefault(); e.stopPropagation();
            if (currentView === "catalog") renderRadialView();
            else closeEmoteWheel();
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
        if (heldMs >= 180 && currentView === "radial" && hoveredCat) {
            renderCatalogView(hoveredCat);
        }
    });
}
