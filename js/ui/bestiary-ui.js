// Bestiario — Holographic Archive Modal UI (js/ui/bestiary-ui.js)
// Clean NieR-inspired modal with live animated canvas hologram preview, HP/DMG/Hack ranges,
// level simulator, defeat counters, unlockable notes, and 1v1 Duel launcher!

import {
    ALL_BESTIARY_ENTRIES, getBestiaryEntryMeta, computeBestiaryStats
} from "../data/bestiary-data.js";
import { ENEMY_REGISTRY } from "../data/enemies-config.js";
import { drawEnemy } from "../engine/render-layers/entities/enemies.js";
import { drawPrincessComposite } from "../engine/render-layers/entities/princess-boss.js";
import {
    getBestiaryEntryState, getBestiaryDefeatCount, getBestiaryProgress,
    setBestiaryHoloKind, startBestiaryDuel
} from "../gameplay/bestiary-room.js";

let activeGame = null;
let activeTab = "z1";
let selectedKind = "chess_pawn";
let selectedLevelIdx = 0;
let holoRaf = 0;
let bound = false;

function esc(str) {
    return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function stopHoloLoop() {
    if (holoRaf) {
        cancelAnimationFrame(holoRaf);
        holoRaf = 0;
    }
}

export function isBestiaryModalOpen() {
    if (typeof document === "undefined") return false;
    const m = document.getElementById("bestiary-modal");
    return Boolean(m && !m.classList.contains("hidden"));
}

export function closeBestiaryModal(g = null) {
    stopHoloLoop();
    if (typeof document === "undefined") return;
    const m = document.getElementById("bestiary-modal");
    if (!m || m.classList.contains("hidden")) return;
    m.classList.add("hidden");
    m.setAttribute("aria-hidden", "true");
    (g || activeGame)?.audio?.playSfx?.("ui_back");
}

function tabForEntry(meta) {
    if (!meta) return "z1";
    if (meta.category === "boss") return "bosses";
    if (meta.zone === 2) return "z2";
    if (meta.zone === 3) return "z3";
    return "z1";
}

function ensureBound() {
    if (bound || typeof document === "undefined") return;
    bound = true;

    const modal = document.getElementById("bestiary-modal");
    document.getElementById("bst-close-btn")?.addEventListener("click", (e) => {
        e.stopPropagation();
        closeBestiaryModal(activeGame);
    });
    modal?.addEventListener("pointerdown", (e) => {
        if (e.button === 2 || e.target === modal) {
            e.stopPropagation();
            closeBestiaryModal(activeGame);
        }
    });
    document.getElementById("bst-tabs")?.addEventListener("click", (e) => {
        const btn = e.target.closest(".codex-tab-btn");
        if (!btn) return;
        e.stopPropagation();
        const nextTab = btn.getAttribute("data-tab") || "z1";
        if (nextTab === activeTab) return;
        activeTab = nextTab;
        const firstInTab = ALL_BESTIARY_ENTRIES.find((en) => tabForEntry(en) === activeTab);
        if (firstInTab) {
            selectedKind = firstInTab.kind;
            selectedLevelIdx = 0;
        }
        activeGame?.audio?.playSfx?.("holo_select");
        renderBestiaryModal(activeGame);
    });
    document.getElementById("bst-list")?.addEventListener("click", (e) => {
        const row = e.target.closest("[data-kind]");
        if (!row) return;
        e.stopPropagation();
        selectedKind = row.getAttribute("data-kind") || "chess_pawn";
        selectedLevelIdx = 0;
        activeGame?.audio?.playSfx?.("holo_select");
        renderBestiaryModal(activeGame);
    });
    document.getElementById("bst-detail")?.addEventListener("click", (e) => {
        const lvlBtn = e.target.closest("[data-lvl]");
        if (lvlBtn) {
            e.stopPropagation();
            selectedLevelIdx = Number(lvlBtn.getAttribute("data-lvl") || 0);
            activeGame?.audio?.playSfx?.("holo_select");
            renderBestiaryDetail(activeGame);
            return;
        }
        const actBtn = e.target.closest("[data-bst-act]");
        if (!actBtn) return;
        e.stopPropagation();
        const act = actBtn.getAttribute("data-bst-act");
        if (act === "project") {
            setBestiaryHoloKind(activeGame, selectedKind);
            activeGame?.ui?.toast?.("Holograma actualizado en el proyector central");
            closeBestiaryModal(activeGame);
        } else if (act === "duel") {
            if (startBestiaryDuel(activeGame, selectedKind, selectedLevelIdx)) {
                closeBestiaryModal(activeGame);
            }
        }
    });

    window.addEventListener("keydown", (e) => {
        if (e.code === "Escape" && isBestiaryModalOpen()) {
            e.preventDefault();
            closeBestiaryModal(activeGame);
        }
    });
}

function drawHoloPreviewFrame(g) {
    stopHoloLoop();
    const tick = (ts) => {
        if (!isBestiaryModalOpen()) { holoRaf = 0; return; }
        const canvas = document.getElementById("bst-holo-canvas");
        if (!canvas) { holoRaf = 0; return; }
        const ctx = canvas.getContext("2d");
        const w = canvas.width, h = canvas.height;
        const nowSec = ts * 0.001;
        const meta = getBestiaryEntryMeta(selectedKind);
        const dState = getBestiaryEntryState(g?.save, selectedKind);
        const isUnseen = dState === "unseen";
        const isSeen = dState === "seen";

        ctx.clearRect(0, 0, w, h);
        // Deep holographic radial backdrop
        const bg = ctx.createRadialGradient(w * 0.5, h * 0.56, 12, w * 0.5, h * 0.56, 118);
        bg.addColorStop(0, isUnseen ? "rgba(68, 76, 98, 0.38)" : (isSeen ? "rgba(155, 168, 194, 0.25)" : "rgba(110, 231, 255, 0.24)"));
        bg.addColorStop(1, "rgba(8, 11, 18, 0.94)");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Subtle animated grid & base rings
        ctx.strokeStyle = isUnseen ? "rgba(120,130,155,0.16)" : "rgba(110, 231, 255, 0.16)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let gx = 20; gx < w; gx += 24) { ctx.moveTo(gx, 0); ctx.lineTo(gx, h); }
        for (let gy = 20; gy < h; gy += 24) { ctx.moveTo(0, gy); ctx.lineTo(w, gy); }
        ctx.stroke();

        ctx.save();
        ctx.translate(w * 0.5, h * 0.72);
        ctx.strokeStyle = isUnseen ? "rgba(110,120,145,0.45)" : (isSeen ? "rgba(190,202,222,0.5)" : "rgba(110,231,255,0.62)");
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(0, 0, 58, 16, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([6, 5]);
        ctx.beginPath(); ctx.ellipse(0, 0, 42 + Math.sin(nowSec * 3) * 3, 11, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // Draw specimen using REAL game renderer!
        const cfg = ENEMY_REGISTRY[selectedKind] || { radius: 18 };
        const scale = selectedKind === "theater_princess" ? 0.92 : (meta?.category === "boss" ? 1.55 : 2.15);
        const bob = Math.sin(nowSec * 2.8) * 3.5;
        const mockE = {
            kind: selectedKind,
            x: 0, y: 0,
            radius: cfg.radius || 18,
            hp: 100, maxHp: 100,
            hitFlash: 0, squashX: 1, squashY: 1,
            faceAng: nowSec * 0.65,
            aimX: Math.cos(nowSec * 0.65),
            aimY: Math.sin(nowSec * 0.65),
            visibleInLight: true, hasLOS: true,
            museumDisplay: true
        };

        ctx.save();
        ctx.translate(w * 0.5, h * 0.50 + bob);
        ctx.scale(scale, scale);
        if (isUnseen) ctx.filter = "brightness(0)";
        else if (isSeen) ctx.filter = "grayscale(1) brightness(0.8) contrast(1.15)";

        if (selectedKind === "theater_princess") {
            const pMock = [
                { ...mockE, y: 4, phase: 1, introActive: false },
                { kind: "princess_arm_left", x: -58, y: 20, shoulderX: -48, shoulderY: -22, broken: false, hitFlash: 0, radius: 22 },
                { kind: "princess_arm_right", x: 58, y: 20, shoulderX: 48, shoulderY: -22, broken: false, hitFlash: 0, radius: 22 }
            ];
            drawPrincessComposite(ctx, pMock, nowSec);
        } else {
            drawEnemy(ctx, mockE, nowSec);
        }
        ctx.restore();

        // Animated TV static scanlines for seen state / subtle holo scanline for defeated
        if (isSeen) {
            const t = Math.floor(nowSec * 16);
            for (let sy = 0; sy < h; sy += 5) {
                if (Math.sin(sy * 0.9 + t * 2.1) > 0.35) {
                    ctx.fillStyle = "rgba(235, 240, 255, 0.14)";
                    ctx.fillRect(0, sy, w, 2);
                }
            }
            for (let p = 0; p < 18; p++) {
                const sx = Math.abs(Math.floor(Math.sin(t * 11 + p * 7.3) * 997)) % (w - 4);
                const sy = Math.abs(Math.floor(Math.cos(t * 9 + p * 5.7) * 997)) % (h - 3);
                ctx.fillStyle = p % 2 === 0 ? "rgba(246,249,255,0.42)" : "rgba(18,22,34,0.42)";
                ctx.fillRect(sx, sy, 4, 2);
            }
        } else if (!isUnseen) {
            const scanY = (nowSec * 52) % h;
            ctx.fillStyle = "rgba(110, 231, 255, 0.16)";
            ctx.fillRect(0, scanY, w, 3);
        }

        // Corner brackets
        ctx.strokeStyle = isUnseen ? "#5a637c" : (isSeen ? "#a6b2c9" : "#6ee7ff");
        ctx.lineWidth = 2;
        for (const [cx, cy, dx, dy] of [[8, 8, 12, 12], [w - 8, 8, -12, 12], [8, h - 8, 12, -12], [w - 8, h - 8, -12, -12]]) {
            ctx.beginPath(); ctx.moveTo(cx + dx, cy); ctx.lineTo(cx, cy); ctx.lineTo(cx, cy + dy); ctx.stroke();
        }
        holoRaf = requestAnimationFrame(tick);
    };
    holoRaf = requestAnimationFrame(tick);
}

function renderBestiaryDetail(g) {
    const detail = document.getElementById("bst-detail");
    if (!detail) return;
    const meta = getBestiaryEntryMeta(selectedKind);
    if (!meta) return;
    const dState = getBestiaryEntryState(g?.save, selectedKind);
    const defeatCnt = getBestiaryDefeatCount(g?.save, selectedKind);
    const isUnseen = dState === "unseen";
    const isSeen = dState === "seen";
    const isDef = dState === "defeated";
    const stats = computeBestiaryStats(selectedKind, selectedLevelIdx);
    const title = isUnseen ? "??? [REGISTRO VACÍO]" : stats.name;
    const badgeTxt = isUnseen ? "NO AVISTADO" : (isSeen ? "VISTO · SIN DERROTAR" : `DERROTADO ×${defeatCnt}`);
    const badgeCls = isUnseen ? "is-unseen" : (isSeen ? "is-seen" : "is-defeated");

    const tagsHtml = isUnseen
        ? `<span class="bst-tag">DATOS OCULTOS</span>`
        : meta.tags.map((t) => `<span class="bst-tag">${esc(t)}</span>`).join("");

    const lvlHtml = (!isUnseen && meta.levels.length > 1)
        ? `<div class="bst-lvl-row"><span class="bst-lbl">SIMULAR:</span>${meta.levels.map((lbl, idx) =>
            `<button type="button" class="bst-lvl-btn ${idx === selectedLevelIdx ? "is-active" : ""}" data-lvl="${idx}">${esc(lbl)}</button>`
        ).join("")}</div>`
        : "";

    const hackPctBar = isUnseen ? 0 : Math.min(100, Math.round((stats.hackResistance / 900) * 100));
    const notesHtml = `
        <div class="bst-notes">
            <div class="bst-note ${defeatCnt >= 1 ? "is-open" : ""}"><strong>[1]</strong> ${defeatCnt >= 1 ? esc(meta.notes.n1) : "Derrota a 1 unidad para desbloquear este dato."}</div>
            <div class="bst-note ${defeatCnt >= 5 ? "is-open" : ""}"><strong>[5]</strong> ${defeatCnt >= 5 ? esc(meta.notes.n5) : "Derrota a 5 unidades para desbloquear consejo táctico."}</div>
            <div class="bst-note ${defeatCnt >= 10 ? "is-open" : ""}"><strong>[10]</strong> ${defeatCnt >= 10 ? esc(meta.notes.n10) : "Derrota a 10 unidades para desbloquear nota de archivo."}</div>
        </div>`;

    const duelBtn = isDef && meta.canDuel
        ? `<button type="button" class="bst-action-btn primary" data-bst-act="duel">⚔ DUELO 1 vs 1</button>`
        : `<button type="button" class="bst-action-btn" disabled>${isUnseen ? "BLOQUEADO · NO VISTO" : (isSeen ? "BLOQUEADO · DERROTALO" : "SOLO CONSULTA (JEFE)")}</button>`;

    detail.innerHTML = `
        <div class="bst-holo-stage">
            <canvas id="bst-holo-canvas" width="248" height="196"></canvas>
            <div class="bst-stage-meta">
                <span class="bst-state-badge ${badgeCls}">${esc(badgeTxt)}</span>
                <h3 class="bst-entry-title">${esc(title)}</h3>
                <div class="bst-entry-role">${isUnseen ? "Encuentra esta unidad en combate para registrarla." : esc(meta.role)}</div>
                <div class="bst-tags">${tagsHtml}</div>
                ${lvlHtml}
            </div>
        </div>
        <div class="bst-stats-grid">
            <div class="bst-stat-box"><span>VIDA (${meta.levels[selectedLevelIdx] || meta.levels[0]})</span><strong>${isUnseen ? "???" : `${stats.hpMin} – ${stats.hpMax} HP (${stats.hpAtLevel})`}</strong></div>
            <div class="bst-stat-box"><span>DAÑO ESTIMADO</span><strong>${isUnseen ? "???" : (isSeen ? `~${meta.dmgHearts} ♥` : `${stats.dmgMin} – ${stats.dmgMax} HP (${meta.dmgHearts} ♥)`)}</strong></div>
            <div class="bst-stat-box wide">
                <span>RESISTENCIA AL HACKEO (POD 9J)</span>
                <strong>${isUnseen ? "???" : esc(stats.hackLabel)}</strong>
                <div class="bst-bar"><i style="width:${hackPctBar}%"></i></div>
            </div>
        </div>
        ${notesHtml}
        <div class="bst-actions">
            <button type="button" class="bst-action-btn" data-bst-act="project">◎ PROYECTAR EN SALA</button>
            ${duelBtn}
        </div>
    `;
    drawHoloPreviewFrame(g);
}

export function renderBestiaryModal(g) {
    if (typeof document === "undefined") return;
    const prog = getBestiaryProgress(g?.save);
    const progEl = document.getElementById("bst-progress");
    if (progEl) progEl.textContent = `VISTOS ${prog.seen}/${prog.total} · DERROTADOS ${prog.defeated}/${prog.total}`;

    document.querySelectorAll("#bst-tabs .codex-tab-btn").forEach((b) => {
        b.classList.toggle("is-active", b.getAttribute("data-tab") === activeTab);
    });

    const listEl = document.getElementById("bst-list");
    if (listEl) {
        const items = ALL_BESTIARY_ENTRIES.filter((en) => tabForEntry(en) === activeTab);
        listEl.innerHTML = items.map((en) => {
            const st = getBestiaryEntryState(g?.save, en.kind);
            const cnt = getBestiaryDefeatCount(g?.save, en.kind);
            const name = st === "unseen" ? "???" : (ENEMY_REGISTRY[en.kind]?.name || en.kind);
            const dotCls = st === "unseen" ? "is-unseen" : (st === "seen" ? "is-seen" : "is-defeated");
            return `
                <button type="button" class="bst-list-item ${en.kind === selectedKind ? "is-active" : ""}" data-kind="${esc(en.kind)}">
                    <span class="bst-dot ${dotCls}"></span>
                    <span class="bst-item-name">${esc(name)}</span>
                    <span class="bst-item-cnt">${st === "defeated" ? `×${cnt}` : (st === "seen" ? "VISTO" : "--")}</span>
                </button>`;
        }).join("");
    }
    renderBestiaryDetail(g);
}

export function openBestiaryModal(g, initialKind = null) {
    if (typeof document === "undefined") return;
    activeGame = g;
    ensureBound();
    if (initialKind && getBestiaryEntryMeta(initialKind)) {
        selectedKind = initialKind;
        activeTab = tabForEntry(getBestiaryEntryMeta(initialKind));
        selectedLevelIdx = 0;
    }
    const modal = document.getElementById("bestiary-modal");
    if (!modal) return;
    renderBestiaryModal(g);
    modal.classList.remove("hidden");
    modal.setAttribute("aria-hidden", "false");
}
