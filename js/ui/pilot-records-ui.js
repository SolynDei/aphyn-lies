// Pilot Bed "Bitácora del Piloto" Modal UI (Bonds, Divergence Gauge & Non-Spoiler Run Records)

import { buildPilotRecordsModel } from "../data/pilot-records.js";

let modalEl = null;

export function isPilotRecordsOpen() {
    return Boolean(modalEl && !modalEl.classList.contains("hidden"));
}

export function closePilotRecordsModal() {
    if (!modalEl) return;
    modalEl.classList.add("hidden");
    modalEl.setAttribute("aria-hidden", "true");
}

function ensureModal() {
    if (modalEl) return modalEl;
    modalEl = document.createElement("div");
    modalEl.id = "pilot-records-modal";
    modalEl.className = "prec-modal hidden";
    modalEl.setAttribute("aria-hidden", "true");
    modalEl.innerHTML = `
        <div class="prec-shell" role="dialog" aria-label="Bitácora del Piloto">
            <div class="prec-head">
                <div>
                    <div class="prec-kicker">ZONA DE DESCANSO // BITÁCORA PERSONAL</div>
                    <div class="prec-title">REGISTROS DEL PILOTO</div>
                </div>
                <div class="prec-head-right">
                    <span class="prec-diff-pill" id="prec-diff-pill">NORMAL</span>
                    <button type="button" class="hud-btn prec-close-btn" id="prec-close-btn">CERRAR [ESC]</button>
                </div>
            </div>
            <div class="prec-body" id="prec-body"></div>
        </div>
    `;
    document.body.appendChild(modalEl);
    modalEl.querySelector("#prec-close-btn")?.addEventListener("click", (e) => {
        e.stopPropagation();
        closePilotRecordsModal();
    });
    modalEl.addEventListener("pointerdown", (e) => {
        if (e.target === modalEl || e.button === 2) {
            e.stopPropagation();
            closePilotRecordsModal();
        }
    });
    window.addEventListener("keydown", (e) => {
        if (e.code === "Escape" && isPilotRecordsOpen()) {
            e.preventDefault();
            closePilotRecordsModal();
        }
    });
    return modalEl;
}

export function openPilotRecordsModal(g) {
    if (!g?.save) return;
    const m = ensureModal();
    const model = buildPilotRecordsModel(g.save);
    const { bond, divergence } = model;

    const diffEl = m.querySelector("#prec-diff-pill");
    if (diffEl) diffEl.textContent = String(model.difficultyLabel || "Normal").toUpperCase();

    const body = m.querySelector("#prec-body");
    if (body) {
        body.innerHTML = `
            <div class="prec-gauges">
                <section class="prec-gauge-card is-bond">
                    <div class="prec-gauge-top">
                        <span class="prec-gauge-kicker">VÍNCULO // SAPHYNIEL</span>
                        <span class="prec-gauge-score">${bond.score}<small>/100</small></span>
                    </div>
                    <div class="prec-gauge-label">${bond.label}</div>
                    <div class="prec-bar"><div class="prec-bar-fill is-bond" style="width:${bond.score}%;"></div></div>
                    <div class="prec-gauge-phrase">${bond.phrase}</div>
                </section>
                <section class="prec-gauge-card is-div" style="--prec-div:${divergence.color}">
                    <div class="prec-gauge-top">
                        <span class="prec-gauge-kicker">ÍNDICE DE DIVERGENCIA</span>
                        <span class="prec-gauge-score">${divergence.value}<small>/100</small></span>
                    </div>
                    <div class="prec-gauge-label">${divergence.label}</div>
                    <div class="prec-bar"><div class="prec-bar-fill is-div" style="width:${divergence.value}%; background:${divergence.color};"></div></div>
                    <div class="prec-gauge-phrase">${divergence.reading}</div>
                </section>
            </div>
            <div class="prec-sections">
                <div class="prec-section">
                    <div class="prec-sec-title">HISTORIAL DE DESCENSO</div>
                    <div class="prec-grid">
                        ${model.combatStats.map((r) => `
                            <div class="prec-stat">
                                <span class="prec-stat-lbl">${r.label}</span>
                                <span class="prec-stat-val">${r.value}</span>
                            </div>
                        `).join("")}
                    </div>
                </div>
                <div class="prec-section">
                    <div class="prec-sec-title">ARCHIVOS Y HALLAZGOS</div>
                    <div class="prec-grid">
                        ${model.archiveStats.map((r) => `
                            <div class="prec-stat">
                                <span class="prec-stat-lbl">${r.label}</span>
                                <span class="prec-stat-val">${r.value}</span>
                            </div>
                        `).join("")}
                    </div>
                </div>
            </div>
        `;
    }
    g.audio?.playSfx?.("codex_open");
    m.classList.remove("hidden");
    m.setAttribute("aria-hidden", "false");
}
