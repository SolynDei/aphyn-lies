// Save Slots (01 / 02 / 03 / LAB) & Animated Pixel-Art Difficulty Picker UI
// Styled directly to match the Main Menu editorial NieR aesthetic.

import {
    SAVE_SLOT_LABELS,
    getActiveSlot,
    setActiveSlot,
    loadSave,
    persistSave,
    resetSaveData,
    deleteSaveSlot,
    duplicateSaveSlot,
    exportSaveSlotJson,
    importSaveSlotJson,
    listSaveSlots,
    getSlotLabel,
    hasCompletedPrologueGlobally
} from "../core/save.js";
import { DIFFICULTY_IDS, DIFFICULTIES_REGISTRY, getDifficultySpec, sanitizeDifficulty } from "../data/difficulty.js";
import { renderDifficultySvg } from "./difficulty-icons.js";
import { decryptText } from "./reactbits.js";
import { iconHtml } from "./icons.js";

let bound = false;
let diffSelected = "normal";
let diffCallbacks = { onConfirm: null, onCancel: null };
let dupSourceIdx = null;
let importTargetIdx = 0;

function formatSlotDate(ts) {
    if (!ts || !Number.isFinite(ts) || ts <= 0) return "SIN FECHA";
    try {
        const d = new Date(ts);
        const now = new Date();
        const hh = String(d.getHours()).padStart(2, "0");
        const mm = String(d.getMinutes()).padStart(2, "0");
        const sameDay = d.getFullYear() === now.getFullYear()
            && d.getMonth() === now.getMonth()
            && d.getDate() === now.getDate();
        if (sameDay) return `HOY · ${hh}:${mm}`;
        const months = ["ENE", "FEB", "MAR", "ABR", "MAY", "JUN", "JUL", "AGO", "SEP", "OCT", "NOV", "DIC"];
        return `${String(d.getDate()).padStart(2, "0")} ${months[d.getMonth()]} · ${hh}:${mm}`;
    } catch {
        return "—";
    }
}

export function isSlotsModalOpen() {
    const m = document.getElementById("slots-modal");
    return Boolean(m && !m.classList.contains("hidden"));
}

export function isDifficultyModalOpen() {
    const m = document.getElementById("difficulty-modal");
    return Boolean(m && !m.classList.contains("hidden"));
}

export function closeSlotsModal(g) {
    dupSourceIdx = null;
    const m = document.getElementById("slots-modal");
    if (!m || m.classList.contains("hidden")) return;
    m.classList.add("hidden");
    m.setAttribute("aria-hidden", "true");
    g?.audio?.beep?.(420, 0.035, "triangle", 0.024);
}

export function closeDifficultyModal(g, triggerCancel = false) {
    const m = document.getElementById("difficulty-modal");
    if (!m || m.classList.contains("hidden")) return;
    m.classList.add("hidden");
    m.setAttribute("aria-hidden", "true");
    const cb = diffCallbacks.onCancel;
    diffCallbacks = { onConfirm: null, onCancel: null };
    if (triggerCancel && typeof cb === "function") cb();
    else g?.audio?.beep?.(420, 0.035, "triangle", 0.024);
}

function playDiffHoverSfx(g, id) {
    if (!g?.audio?.beep) return;
    if (id === "hard") {
        g.audio.beep(210, 0.055, "sawtooth", 0.026);
    } else if (id === "easy") {
        g.audio.beep(660, 0.045, "triangle", 0.024);
    } else {
        g.audio.beep(520, 0.045, "triangle", 0.024);
    }
}

function playDiffConfirmSfx(g, id) {
    if (id === "hard") {
        g?.audio?.playSfx?.("tvglitch");
        g?.audio?.beep?.(140, 0.16, "sawtooth", 0.045);
    } else {
        g?.audio?.playSfx?.("ui_confirm");
    }
}

function syncDifficultySelectionUI() {
    const grid = document.getElementById("diff-grid");
    const okBtn = document.getElementById("diff-confirm-btn");
    const footNote = document.getElementById("diff-foot-note");
    if (!grid) return;
    grid.querySelectorAll(".diff-card").forEach((card) => {
        const active = card.dataset.diff === diffSelected;
        card.classList.toggle("is-selected", active);
        card.setAttribute("aria-pressed", active ? "true" : "false");
    });
    const spec = getDifficultySpec(diffSelected);
    if (okBtn) {
        okBtn.textContent = `CONFIRMAR · ${spec.label}`;
        okBtn.dataset.diff = spec.id;
    }
    if (footNote) {
        footNote.textContent = `${spec.tag} — ${spec.shortPerk}`;
    }
}

export function openDifficultyModal(g, {
    initial = "normal",
    kicker = "PROTOCOLO DE DESCENSO",
    title = "ELIGE TU DIFICULTAD",
    desc = "Selecciona la intensidad para esta partida. Podrás ajustarla después desde Ajustes si lo necesitas.",
    slotLabel = "",
    okLabel = null,
    onConfirm = null,
    onCancel = null
} = {}) {
    const m = document.getElementById("difficulty-modal");
    const grid = document.getElementById("diff-grid");
    if (!m || !grid) {
        onConfirm?.(sanitizeDifficulty(initial));
        return;
    }

    diffSelected = sanitizeDifficulty(initial);
    diffCallbacks = { onConfirm, onCancel };

    const kickerEl = document.getElementById("diff-kicker");
    const titleEl = document.getElementById("diff-title");
    const descEl = document.getElementById("diff-desc");
    const slotPill = document.getElementById("diff-slot-pill");
    if (kickerEl) kickerEl.textContent = kicker;
    if (titleEl) decryptText(titleEl, title, 260);
    if (descEl) descEl.textContent = desc;
    if (slotPill) {
        const lbl = slotLabel || getSlotLabel(getActiveSlot());
        slotPill.textContent = lbl;
        slotPill.classList.toggle("hidden", !lbl);
    }

    grid.innerHTML = DIFFICULTY_IDS.map((id) => {
        const spec = DIFFICULTIES_REGISTRY[id];
        return `
            <button type="button" class="diff-card diff-${id} rb-spotlight" data-diff="${id}" aria-pressed="${id === diffSelected}">
                <div class="diff-card-head">
                    <span class="diff-card-kicker">${spec.tag}</span>
                    <span class="diff-card-mark"></span>
                </div>
                <div class="diff-art-stage">
                    <div class="diff-art-frame">
                        ${renderDifficultySvg(id, { size: 120 })}
                    </div>
                </div>
                <div class="diff-card-title-row">
                    <strong>${spec.label}</strong>
                    <small>${spec.subtitle}</small>
                </div>
                <p class="diff-card-desc">${spec.desc}</p>
                <div class="diff-card-perk">${spec.shortPerk}</div>
            </button>
        `;
    }).join("");

    grid.querySelectorAll(".diff-card").forEach((card) => {
        const id = card.dataset.diff;
        card.addEventListener("pointerenter", () => playDiffHoverSfx(g, id));
        card.addEventListener("click", (e) => {
            e.stopPropagation();
            if (diffSelected === id) {
                playDiffHoverSfx(g, id);
                return;
            }
            diffSelected = id;
            playDiffHoverSfx(g, id);
            syncDifficultySelectionUI();
        });
        card.addEventListener("dblclick", (e) => {
            e.stopPropagation();
            diffSelected = id;
            confirmDifficultyChoice(g);
        });
    });

    syncDifficultySelectionUI();
    if (okLabel) {
        const okBtn = document.getElementById("diff-confirm-btn");
        if (okBtn) okBtn.textContent = okLabel;
    }

    m.classList.remove("hidden");
    m.setAttribute("aria-hidden", "false");
    g?.audio?.beep?.(480, 0.05, "triangle", 0.03);
}

function confirmDifficultyChoice(g) {
    const picked = sanitizeDifficulty(diffSelected);
    const cb = diffCallbacks.onConfirm;
    diffCallbacks = { onConfirm: null, onCancel: null };
    const m = document.getElementById("difficulty-modal");
    if (m) {
        m.classList.add("hidden");
        m.setAttribute("aria-hidden", "true");
    }
    playDiffConfirmSfx(g, picked);
    if (typeof cb === "function") cb(picked);
}

export function updateMenuSlotBadge(g) {
    const active = getActiveSlot();
    const diff = getDifficultySpec(g?.save?.difficulty);
    const metaEl = document.getElementById("menu-slots-meta");
    if (metaEl) {
        const code = SAVE_SLOT_LABELS[active] || "01";
        metaEl.textContent = `${active === 3 ? "LAB" : `S${code}`} · ${diff.label}`;
        metaEl.dataset.diff = diff.id;
    }
    const stripEl = document.getElementById("menu-active-slot-pill");
    if (stripEl) {
        stripEl.innerHTML = `${renderDifficultySvg(diff.id, { size: 24, className: "df-svg-mini" })}<span>${getSlotLabel(active)} · ${diff.label}</span>`;
        stripEl.dataset.diff = diff.id;
    }
}

function triggerSlotFileDownload(slotIdx) {
    const json = exportSaveSlotJson(slotIdx);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `aphyn-lies-slot-${SAVE_SLOT_LABELS[slotIdx].toLowerCase()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 500);
}

function applyLoadedSlotToGame(g, slotIdx) {
    setActiveSlot(slotIdx);
    g.save = loadSave(slotIdx);
    g.run = null;
    if (g.save?.settings) {
        g.audio?.setVolume?.(g.save.settings.volume ?? 0.55);
        g.audio?.setMusicVolume?.(g.save.settings.musicVolume ?? 0.78);
        g.audio?.setSfxVolume?.(g.save.settings.sfxVolume ?? 0.88);
        g.audio?.setVoiceVolume?.(g.save.settings.voiceVolume ?? 0.90);
        g.audio?.setUniqueBgm?.(g.save.settings.uniqueBgm === true, false);
    }
    g.syncCrtVisibility?.();
    g.applyTouchVisibility?.();
    g.syncSettingsUI?.();
    g.refreshMenuButtons?.();
    updateMenuSlotBadge(g);
}

function startNewGameInSlot(g, slotIdx, difficulty) {
    const keepSettings = g.save?.settings ? { ...g.save.settings } : null;
    setActiveSlot(slotIdx);
    g.save = resetSaveData(keepSettings, slotIdx, difficulty);
    g.run = null;
    g.refreshMenuButtons?.();
    updateMenuSlotBadge(g);
    g.syncSettingsUI?.();
    g.startFromMenu?.(true, { skipDifficultyPrompt: true });
}

export function openSlotsModal(g) {
    dupSourceIdx = null;
    const m = document.getElementById("slots-modal");
    if (!m) return;
    renderSlotsGrid(g);
    m.classList.remove("hidden");
    m.setAttribute("aria-hidden", "false");
    g?.audio?.beep?.(520, 0.045, "triangle", 0.03);
}

function renderSlotsGrid(g) {
    const grid = document.getElementById("slots-grid");
    const subEl = document.getElementById("slots-sub-status");
    if (!grid) return;

    const slots = listSaveSlots();
    const proCleared = hasCompletedPrologueGlobally();
    if (subEl) {
        subEl.textContent = proCleared
            ? "PRÓLOGO COMPLETADO EN DISCO · PUEDES SALTARLO EN NUEVAS RANURAS"
            : "PRÓLOGO PENDIENTE · LAS NUEVAS RANURAS INICIAN EN ESCUADRÓN 04:17";
    }

    grid.innerHTML = slots.map((s) => {
        const isDupSrc = dupSourceIdx === s.index;
        const targets = slots.filter((o) => o.index !== s.index);

        if (!s.occupied) {
            return `
                <article class="slot-card is-empty${s.isActive ? " is-active" : ""}${s.isLab ? " is-lab" : ""} rb-spotlight" data-slot="${s.index}">
                    <div class="slot-card-top">
                        <div class="slot-code-wrap">
                            <span class="slot-code">${s.label}</span>
                            ${s.isActive ? `<span class="slot-pill is-active">ACTIVA</span>` : ""}
                            ${s.isLab ? `<span class="slot-pill is-lab">DEBUG</span>` : ""}
                        </div>
                        <span class="slot-state-txt">DISPONIBLE</span>
                    </div>
                    <div class="slot-empty-body">
                        <div class="slot-empty-reticle"></div>
                        <strong>SIN REGISTRO</strong>
                        <small>${s.isLab ? "Espacio aislado ideal para probar dificultades o el menú Debug." : "Ranura vacía lista para una nueva incursión."}</small>
                    </div>
                    <div class="slot-actions">
                        <button type="button" class="slot-btn primary" data-act="new" data-slot="${s.index}">${iconHtml("play")}<span>NUEVA PARTIDA</span></button>
                        <button type="button" class="slot-btn" data-act="import" data-slot="${s.index}"><span>IMPORTAR</span></button>
                    </div>
                </article>
            `;
        }

        const badges = [];
        if (s.isActive) badges.push(`<span class="slot-pill is-active">ACTIVA</span>`);
        if (s.isLab) badges.push(`<span class="slot-pill is-lab">DEBUG</span>`);
        if (s.inRun) badges.push(`<span class="slot-pill is-run">EN RUN</span>`);
        if (s.deuxCleared) badges.push(`<span class="slot-pill is-crown">${iconHtml("crown")}<span>Z3</span></span>`);

        const actionsHtml = isDupSrc
            ? `<div class="slot-dup-row">
                <span class="slot-dup-lbl">COPIAR A:</span>
                ${targets.map((t) => `<button type="button" class="slot-btn mini" data-act="dup-to" data-from="${s.index}" data-to="${t.index}">${t.code}</button>`).join("")}
                <button type="button" class="slot-btn mini danger" data-act="dup-cancel">✕</button>
            </div>`
            : `
                <button type="button" class="slot-btn primary" data-act="load" data-slot="${s.index}">${iconHtml("play")}<span>${s.isActive ? "SELECCIONADA" : "CARGAR"}</span></button>
                <button type="button" class="slot-btn" data-act="dup" data-slot="${s.index}"><span>DUPLICAR</span></button>
                <button type="button" class="slot-btn" data-act="export" data-slot="${s.index}"><span>JSON</span></button>
                <button type="button" class="slot-btn danger" data-act="delete" data-slot="${s.index}"><span>BORRAR</span></button>
            `;

        return `
            <article class="slot-card diff-tint-${s.difficulty}${s.isActive ? " is-active" : ""}${s.isLab ? " is-lab" : ""} rb-spotlight" data-slot="${s.index}">
                <div class="slot-card-top">
                    <div class="slot-code-wrap">
                        <span class="slot-code">${s.label}</span>
                        ${badges.join("")}
                    </div>
                    <span class="slot-date">${formatSlotDate(s.lastPlayedAt)}</span>
                </div>
                <div class="slot-main-row">
                    <div class="slot-diff-art diff-${s.difficulty}">
                        ${renderDifficultySvg(s.difficulty, { size: 54 })}
                    </div>
                    <div class="slot-info-col">
                        <div class="slot-diff-name" style="color:${s.difficultyAccent}">${s.difficultyLabel}</div>
                        <div class="slot-location">${s.location}</div>
                        <div class="slot-stats-grid">
                            <span>INT. <b>${s.attempts}</b></span>
                            <span>VIC. <b>${s.clears}</b></span>
                            <span>FLORES <b>${s.flores}</b></span>
                            <span>BEST. <b>${s.bestiaryDefeated}</b></span>
                        </div>
                    </div>
                </div>
                <div class="slot-actions">${actionsHtml}</div>
            </article>
        `;
    }).join("");

    grid.querySelectorAll("[data-act]").forEach((btn) => {
        btn.addEventListener("pointerenter", () => g?.audio?.playSfx?.("ui_hover"));
        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const act = btn.dataset.act;
            const slotIdx = Number(btn.dataset.slot);

            if (act === "load") {
                g?.audio?.playSfx?.("ui_confirm");
                applyLoadedSlotToGame(g, slotIdx);
                closeSlotsModal(g);
                g?.ui?.toast?.(`${getSlotLabel(slotIdx)} cargada (${getDifficultySpec(g.save.difficulty).label})`);
                return;
            }
            if (act === "new") {
                g?.audio?.playSfx?.("ui_confirm");
                closeSlotsModal(g);
                openDifficultyModal(g, {
                    initial: "normal",
                    slotLabel: getSlotLabel(slotIdx),
                    kicker: `${getSlotLabel(slotIdx)} // NUEVA PARTIDA`,
                    title: "ELIGE TU DIFICULTAD",
                    desc: "Selecciona la dificultad antes de iniciar la incursión.",
                    onConfirm: (pickedDiff) => startNewGameInSlot(g, slotIdx, pickedDiff),
                    onCancel: () => openSlotsModal(g)
                });
                return;
            }
            if (act === "dup") {
                g?.audio?.beep?.(580, 0.04, "triangle", 0.028);
                dupSourceIdx = slotIdx;
                renderSlotsGrid(g);
                return;
            }
            if (act === "dup-cancel") {
                dupSourceIdx = null;
                renderSlotsGrid(g);
                return;
            }
            if (act === "dup-to") {
                const fromIdx = Number(btn.dataset.from);
                const toIdx = Number(btn.dataset.to);
                const targetSummary = listSaveSlots()[toIdx];
                const doCopy = () => {
                    const res = duplicateSaveSlot(fromIdx, toIdx);
                    dupSourceIdx = null;
                    if (res) {
                        g?.audio?.playSfx?.("seal");
                        g?.ui?.toast?.(`Copiada ${getSlotLabel(fromIdx)} → ${getSlotLabel(toIdx)}`);
                        if (toIdx === getActiveSlot()) applyLoadedSlotToGame(g, toIdx);
                    }
                    renderSlotsGrid(g);
                };
                if (targetSummary?.occupied) {
                    g.openConfirmModal({
                        kicker: "SOBRESCRIBIR RANURA",
                        title: `¿REEMPLAZAR ${getSlotLabel(toIdx)}?`,
                        desc: `Se sobrescribirán los datos actuales de ${getSlotLabel(toIdx)} con una copia exacta de ${getSlotLabel(fromIdx)}.`,
                        okLabel: "COPIAR",
                        danger: true,
                        onConfirm: doCopy
                    });
                } else {
                    doCopy();
                }
                return;
            }
            if (act === "export") {
                g?.audio?.playSfx?.("crystal");
                triggerSlotFileDownload(slotIdx);
                g?.ui?.toast?.(`Archivo exportado: ${getSlotLabel(slotIdx)}`);
                return;
            }
            if (act === "import") {
                importTargetIdx = slotIdx;
                const inp = document.getElementById("slots-import-input");
                if (inp) {
                    inp.value = "";
                    inp.click();
                }
                return;
            }
            if (act === "delete") {
                const isCur = slotIdx === getActiveSlot();
                g.openConfirmModal({
                    kicker: "ELIMINAR ARCHIVO",
                    title: `¿BORRAR ${getSlotLabel(slotIdx)}?`,
                    desc: `Esta acción eliminará permanentemente el progreso guardado en ${getSlotLabel(slotIdx)}. No se puede deshacer.`,
                    okLabel: "BORRAR",
                    danger: true,
                    onConfirm: () => {
                        const keepSettings = g.save?.settings ? { ...g.save.settings } : null;
                        deleteSaveSlot(slotIdx);
                        if (isCur) {
                            g.save = loadSave(slotIdx);
                            if (keepSettings) g.save.settings = { ...g.save.settings, ...keepSettings };
                            g.run = null;
                            g.refreshMenuButtons?.();
                            updateMenuSlotBadge(g);
                            g.syncSettingsUI?.();
                        }
                        g?.audio?.playSfx?.("tvglitch");
                        g?.ui?.toast?.(`${getSlotLabel(slotIdx)} vaciada`);
                        renderSlotsGrid(g);
                    }
                });
            }
        });
    });
}

export function initSlotsAndDifficultyUI(g) {
    if (bound) return;
    bound = true;

    document.getElementById("slots-close-btn")?.addEventListener("click", () => closeSlotsModal(g));
    document.getElementById("slots-modal")?.addEventListener("pointerdown", (e) => {
        if (e.button === 2 || e.target.id === "slots-modal") closeSlotsModal(g);
    });
    document.getElementById("slots-import-btn")?.addEventListener("click", () => {
        importTargetIdx = getActiveSlot();
        const inp = document.getElementById("slots-import-input");
        if (inp) {
            inp.value = "";
            inp.click();
        }
    });
    document.getElementById("slots-import-input")?.addEventListener("change", async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const text = await file.text();
        const doImport = () => {
            const res = importSaveSlotJson(importTargetIdx, text);
            if (!res.ok) {
                g?.ui?.toast?.(res.error || "Archivo JSON inválido");
                return;
            }
            g?.audio?.playSfx?.("seal");
            if (importTargetIdx === getActiveSlot()) applyLoadedSlotToGame(g, importTargetIdx);
            g?.ui?.toast?.(`Importada en ${getSlotLabel(importTargetIdx)}`);
            renderSlotsGrid(g);
        };
        const cur = listSaveSlots()[importTargetIdx];
        if (cur?.occupied) {
            g.openConfirmModal({
                kicker: "IMPORTAR JSON",
                title: `¿REEMPLAZAR ${getSlotLabel(importTargetIdx)}?`,
                desc: `Se sustituirán los datos actuales de ${getSlotLabel(importTargetIdx)} por «${file.name}».`,
                okLabel: "IMPORTAR",
                danger: true,
                onConfirm: doImport
            });
        } else {
            doImport();
        }
    });

    document.getElementById("diff-cancel-btn")?.addEventListener("click", () => closeDifficultyModal(g, true));
    document.getElementById("diff-confirm-btn")?.addEventListener("click", () => confirmDifficultyChoice(g));
    document.getElementById("difficulty-modal")?.addEventListener("pointerdown", (e) => {
        if (e.button === 2 || e.target.id === "difficulty-modal") closeDifficultyModal(g, true);
    });

    window.addEventListener("keydown", (e) => {
        if (isDifficultyModalOpen()) {
            if (e.code === "Escape") {
                e.preventDefault();
                closeDifficultyModal(g, true);
            } else if (e.code === "ArrowLeft" || e.code === "KeyA") {
                e.preventDefault();
                const i = DIFFICULTY_IDS.indexOf(diffSelected);
                diffSelected = DIFFICULTY_IDS[(i + DIFFICULTY_IDS.length - 1) % DIFFICULTY_IDS.length];
                playDiffHoverSfx(g, diffSelected);
                syncDifficultySelectionUI();
            } else if (e.code === "ArrowRight" || e.code === "KeyD") {
                e.preventDefault();
                const i = DIFFICULTY_IDS.indexOf(diffSelected);
                diffSelected = DIFFICULTY_IDS[(i + 1) % DIFFICULTY_IDS.length];
                playDiffHoverSfx(g, diffSelected);
                syncDifficultySelectionUI();
            } else if (e.key === "1" || e.key === "2" || e.key === "3") {
                e.preventDefault();
                diffSelected = DIFFICULTY_IDS[Number(e.key) - 1] || "normal";
                playDiffHoverSfx(g, diffSelected);
                syncDifficultySelectionUI();
            } else if (e.code === "Enter") {
                e.preventDefault();
                confirmDifficultyChoice(g);
            }
            return;
        }
        if (isSlotsModalOpen() && e.code === "Escape") {
            e.preventDefault();
            closeSlotsModal(g);
        }
    });
}
