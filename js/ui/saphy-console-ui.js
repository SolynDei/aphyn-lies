// Relicario Saphyniel Console UI (5 Tabs: CONVERSAR · DAR OBSEQUIO · RECUERDOS · JUGAR ALGO · ME SIENTO PERDIDO)
// Includes playable Zone 1 Chess Mate-in-1 minigame & Fullscreen Illustrated Memory CG Viewer!

import { persistSave, addInstability } from "../core/save.js";
import { GIFT_CATALOG, PORTRAITS } from "../data/catalog.js";
import { unlockNewAchievements } from "../data/achievements.js";
import {
    GIFT_DUPLICATE_TOKEN_REWARD,
    selectConsoleTopicCards,
    getContextualQuip,
    buildGuidanceCompass,
    MEMORY_CG_SCENES,
    MEMORY_CG_MAP,
    CHESS_PUZZLES,
    isChessSolutionMove
} from "../data/saphy-console.js";
import { resolveRefugioDialogue, getRefugioNotification } from "../dialogue/refugio.js";
import { refreshRefugioNotif } from "../gameplay/hub/refugio.js";
import { renderMemoryCGArtwork } from "./saphy-cg-art.js";
import { iconHtml } from "./icons.js";

let _activeTab = "talk";
let _activePuzzleIdx = 0;
let _selectedSquare = null;
let _chessFeedback = "";
let _chessSolvedNow = false;
let _cgState = null;

const PIECE_GLYPH = {
    K: "♔", Q: "♕", R: "♖", B: "♗", N: "♘", P: "♙",
    k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟"
};
const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"];

function esc(s) {
    return String(s ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function getConsoleModal() {
    return document.getElementById("saphy-console-modal");
}

function getCgModal() {
    return document.getElementById("memory-cg-modal");
}

export function isSaphyConsoleOpen() {
    const m = getConsoleModal();
    return Boolean(m && !m.classList.contains("hidden"));
}

export function isMemoryCGOpen() {
    const m = getCgModal();
    return Boolean(m && !m.classList.contains("hidden"));
}

export function closeSaphyConsole() {
    const m = getConsoleModal();
    if (!m) return;
    m.classList.add("hidden");
    m.setAttribute("aria-hidden", "true");
    _selectedSquare = null;
    _chessFeedback = "";
    _chessSolvedNow = false;
}

export function closeMemoryCG(g = null) {
    const m = getCgModal();
    if (m) {
        m.classList.add("hidden");
        m.setAttribute("aria-hidden", "true");
        m.innerHTML = "";
    }
    const cb = _cgState?.onDone;
    if (_cgState?.voicePlayed) {
        try { g?.audio?.stopVoiceClip?.(); } catch {}
    }
    _cgState = null;
    if (typeof cb === "function") cb();
}

export function openMemoryCG(g, memId, { onDone = null } = {}) {
    const scene = MEMORY_CG_MAP[memId];
    const m = getCgModal();
    if (!scene || !m) { onDone?.(); return; }

    let idx = 0;
    let voicePlayed = false;
    _cgState = { memId, onDone, voicePlayed: false };
    m.classList.remove("hidden");
    m.setAttribute("aria-hidden", "false");

    const playVoiceOnce = () => {
        if (voicePlayed || !scene.voiceSrc || !g?.audio?.playVoiceClip) return;
        voicePlayed = true;
        _cgState.voicePlayed = true;
        try {
            g.audio.playVoiceClip(scene.voiceSrc, { volMult: 1.05, radioStatic: false });
        } catch {}
    };

    const drawStep = () => {
        const line = scene.lines[idx] || scene.lines[scene.lines.length - 1];
        const portSrc = PORTRAITS[line.portrait] || PORTRAITS.neutral;
        const isLast = idx >= scene.lines.length - 1;
        m.innerHTML = `
            <div class="cg-stage">
                <div class="cg-art-layer">${renderMemoryCGArtwork(scene.id)}</div>
                <div class="cg-lb cg-lb-top">
                    <span class="cg-tag">${esc(scene.tag)} // ${esc(scene.title)}</span>
                    <button type="button" class="hud-btn cg-exit-btn" id="cg-exit-btn">${iconHtml("close")}<span>CERRAR</span></button>
                </div>
                <div class="cg-lb cg-lb-bot">
                    <div class="cg-dialogue-card" id="cg-advance-area">
                        <div class="cg-portrait-box">
                            <img src="${esc(portSrc)}" alt="Saphyniel">
                        </div>
                        <div class="cg-text-col">
                            <div class="cg-speaker">SAPHYNIEL <span class="cg-step-num">${idx + 1}/${scene.lines.length}</span></div>
                            <p class="cg-line-text">${esc(line.text)}</p>
                            <div class="cg-hint">${isLast ? "CLIC · VOLVER" : "CLIC · SIGUIENTE"}</div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        m.querySelector("#cg-exit-btn")?.addEventListener("click", (e) => {
            e.stopPropagation();
            closeMemoryCG(g);
        });
        m.querySelector("#cg-advance-area")?.addEventListener("click", () => {
            g?.audio?.beep?.(680, 0.03, "triangle", 0.025);
            if (isLast) closeMemoryCG(g);
            else {
                idx++;
                drawStep();
            }
        });
    };

    playVoiceOnce();
    drawStep();
}

export function openSaphyConsole(g, initialTab = null) {
    const m = getConsoleModal();
    if (!m) return;
    if (initialTab) _activeTab = initialTab;
    _selectedSquare = null;
    _chessFeedback = "";
    _chessSolvedNow = false;

    m.classList.remove("hidden");
    m.setAttribute("aria-hidden", "false");
    g?.audio?.playSfx?.("ui_confirm");
    renderConsole(g);
}

function renderTalkTab(g, notif, topics) {
    let html = "";
    if (notif) {
        html += `
            <button type="button" class="sc-card sc-card-priority" id="sc-priority-btn">
                <div class="sc-card-kicker"><span class="sc-dot is-gold"></span>PRIORITARIO · ${esc(notif.badge || "TRANSMISIÓN")}</div>
                <div class="sc-card-title">Abrir transmisión entrante</div>
                <div class="sc-card-desc">Saphyniel tiene un mensaje nuevo de historia o afinidad pendiente.</div>
            </button>
        `;
    }
    html += `<div class="sc-subhead">TEMAS DISPONIBLES</div><div class="sc-cards-grid">`;
    for (const t of topics) {
        html += `
            <button type="button" class="sc-card ${t.isNew ? "is-new" : "is-read"}" data-topic-id="${esc(t.id)}">
                <div class="sc-card-kicker">
                    <span class="sc-badge ${t.isNew ? "is-new" : ""}">${t.isNew ? "NUEVO" : "LEÍDO"}</span>
                    <span>${esc(t.tag)}</span>
                </div>
                <div class="sc-card-title">${esc(t.title)}</div>
                <div class="sc-card-desc">${esc(t.sub)}</div>
            </button>
        `;
    }
    html += `</div>`;
    return html;
}

function renderGiftsTab(g) {
    const petals = g.save.petals || 0;
    const bonusOn = Boolean(g.save.petalGiftBonusActive);
    const giftCounts = {};
    (g.save.gifts || []).forEach((id) => { giftCounts[id] = (giftCounts[id] || 0) + 1; });
    const unlockedCount = Object.keys(g.save.memoriesUnlocked || {}).filter((k) => g.save.memoriesUnlocked[k]).length;

    let html = `
        <div class="sc-petal-hero">
            <div class="sc-petal-info">
                <div class="sc-card-kicker">${iconHtml("flower")} PÉTALO LUNAR · SIN GASTAR FLORES DE MEJORA</div>
                <div class="sc-card-title">Compartir 1 Pétalo Lunar (${petals} disp.)</div>
                <div class="sc-card-desc">Cada cosecha del Invernadero deja +1 Pétalo Lunar. ${bonusOn ? "Bono activo: ánimo restaurado (+1 Escudo en tu próximo descenso)." : "Sube afinidad, activa reacciones y desbloquea antes el secreto de las flores."}</div>
            </div>
            <button type="button" class="hud-btn sc-petal-btn" id="sc-give-petal-btn" ${petals <= 0 ? "disabled" : ""}>
                ${iconHtml("flower")}<span>${petals > 0 ? "ENTREGAR 1" : "SIN PÉTALOS"}</span>
            </button>
        </div>
        <div class="sc-subhead-row">
            <span class="sc-subhead">RELIQUIAS Y OBSEQUIOS</span>
            <button type="button" class="hud-btn sc-mini-btn" id="sc-jump-memories">VER RECUERDOS (${unlockedCount}/${MEMORY_CG_SCENES.length})</button>
        </div>
        <div class="sc-cards-grid">
    `;
    const entries = Object.entries(giftCounts);
    if (!entries.length) {
        html += `<div class="sc-empty">No llevas obsequios ahora mismo. Encuéntralos en el mostrador de <strong>UNIDAD-M3R</strong> o en su gachapón.</div>`;
    } else {
        for (const [id, count] of entries) {
            const gift = GIFT_CATALOG[id];
            if (!gift) continue;
            const seen = Boolean(g.save.memoriesUnlocked?.[id] || g.save.stats?.giftsGiven?.[id]);
            html += `
                <button type="button" class="sc-card ${seen ? "is-read" : "is-new"}" data-gift-id="${esc(id)}">
                    <div class="sc-card-kicker">
                        <span class="sc-badge ${seen ? "" : "is-new"}">${seen ? `REPETIDO → +${GIFT_DUPLICATE_TOKEN_REWARD} FICHAS` : "ESCENA CG NUEVA"}</span>
                        <span>x${count}</span>
                    </div>
                    <div class="sc-card-title">${esc(gift.name)}</div>
                    <div class="sc-card-desc">${esc(gift.desc)}</div>
                </button>
            `;
        }
    }
    html += `</div>`;
    return html;
}

function renderMemoriesTab(g) {
    const unlocked = g.save.memoriesUnlocked || {};
    let html = `<div class="sc-subhead">GALERÍA DE RECUERDOS</div><div class="sc-mem-grid">`;
    for (const mem of MEMORY_CG_SCENES) {
        const isOpen = Boolean(unlocked[mem.id] || g.save.stats?.giftsGiven?.[mem.id]);
        html += `
            <button type="button" class="sc-mem-card ${isOpen ? "is-open" : "is-locked"}" ${isOpen ? `data-mem-id="${esc(mem.id)}"` : "disabled"}>
                <div class="sc-mem-thumb">
                    ${isOpen ? renderMemoryCGArtwork(mem.id) : `<div class="sc-mem-lock">${iconHtml("lock")}</div>`}
                </div>
                <div class="sc-mem-meta">
                    <span class="sc-card-kicker">${esc(mem.tag)}</span>
                    <strong>${isOpen ? esc(mem.title) : "RECUERDO SELLADO"}</strong>
                    <small>${isOpen ? "Clic para volver a ver" : esc(mem.hint)}</small>
                </div>
            </button>
        `;
    }
    html += `</div>`;
    return html;
}

function renderChessTab(g) {
    const puz = CHESS_PUZZLES[_activePuzzleIdx] || CHESS_PUZZLES[0];
    const solvedMap = g.save.chessPuzzlesSolved || {};
    const isSolved = Boolean(solvedMap[puz.id] || _chessSolvedNow);

    let boardHtml = `<div class="sc-chess-board" id="sc-chess-board">`;
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const sq = `${FILES[c]}${8 - r}`;
            const isLight = (r + c) % 2 === 0;
            const piece = puz.pieces[sq] || "";
            const isWhitePiece = piece && piece === piece.toUpperCase();
            const sel = _selectedSquare === sq;
            const isSolTo = (_chessSolvedNow || isSolved) && puz.solution.to === sq;
            boardHtml += `
                <button type="button" class="sc-sq ${isLight ? "is-light" : "is-dark"} ${sel ? "is-sel" : ""} ${isSolTo ? "is-win" : ""}" data-sq="${sq}" aria-label="${sq}">
                    ${piece ? `<span class="sc-piece ${isWhitePiece ? "is-w" : "is-b"}">${PIECE_GLYPH[piece]}</span>` : ""}
                </button>
            `;
        }
    }
    boardHtml += `</div>`;

    const tabsHtml = CHESS_PUZZLES.map((p, i) => {
        const ok = Boolean(solvedMap[p.id]);
        return `<button type="button" class="hud-btn sc-puz-btn ${i === _activePuzzleIdx ? "is-active" : ""}" data-puz-idx="${i}">${i + 1}${ok ? " ✓" : ""}</button>`;
    }).join("");

    const comment = _chessFeedback || (isSolved ? puz.saphyWin : puz.desc);

    return `
        <div class="sc-chess-layout">
            ${boardHtml}
            <div class="sc-chess-side">
                <div class="sc-card-kicker">AJEDREZ // TABLERO DE ZONA 1</div>
                <div class="sc-card-title">${esc(puz.title)} ${isSolved ? "<span class=\"sc-badge is-new\">RESUELTO</span>" : ""}</div>
                <p class="sc-chess-comment">${esc(comment)}</p>
                <div class="sc-puz-row">${tabsHtml}</div>
                <div class="sc-chess-actions">
                    <button type="button" class="hud-btn" id="sc-chess-hint-btn">PISTA</button>
                    <span class="sc-chess-reward">${isSolved ? "Recompensa reclamada" : "1ª victoria: +1 Pétalo · +1 Afinidad"}</span>
                </div>
                <small class="sc-chess-tip">Selecciona una pieza blanca y luego la casilla de mate.</small>
            </div>
        </div>
    `;
}

function renderLostTab(g) {
    const info = buildGuidanceCompass(g.save);
    let html = `
        <div class="sc-compass-hero">
            <div class="sc-card-kicker"><span class="sc-dot is-gold"></span>${esc(info.primary.tag)}</div>
            <div class="sc-compass-title">${esc(info.primary.title)}</div>
            <p class="sc-card-desc">${esc(info.primary.desc)}</p>
        </div>
        <div class="sc-subhead">PISTAS SECUNDARIAS</div>
        <div class="sc-cards-grid">
    `;
    for (const s of info.secondary) {
        html += `
            <div class="sc-card is-static">
                <div class="sc-card-kicker">${esc(s.tag)}</div>
                <div class="sc-card-title">${esc(s.title)}</div>
                <div class="sc-card-desc">${esc(s.desc)}</div>
            </div>
        `;
    }
    html += `</div><div class="sc-subhead">ESTADO DEL REFUGIO</div><div class="sc-chips-row">`;
    for (const c of info.chips) {
        html += `<span class="sc-status-chip ${c.ok ? "is-ok" : ""}"><strong>${esc(c.label)}</strong> ${esc(c.val)}</span>`;
    }
    html += `</div>`;
    return html;
}

function renderConsole(g) {
    const m = getConsoleModal();
    if (!m) return;

    const notif = getRefugioNotification(g.save);
    const topics = selectConsoleTopicCards(g.save, 3);
    const talkDot = Boolean(notif || topics.some((t) => t.isNew));
    const giftDot = Boolean((g.save.petals || 0) > 0 || (g.save.gifts?.length || 0) > 0);
    const aff = g.save.affinity || 0;
    const petals = g.save.petals || 0;
    const giftsLen = g.save.gifts?.length || 0;
    const memUnlocked = MEMORY_CG_SCENES.filter((x) => g.save.memoriesUnlocked?.[x.id] || g.save.stats?.giftsGiven?.[x.id]).length;
    const portExpr = aff >= 4 ? "happy" : (aff >= 2 ? "neutral" : "serious");
    const portSrc = PORTRAITS[portExpr] || PORTRAITS.neutral;
    const quip = getContextualQuip(g.save);

    let bodyHtml = "";
    if (_activeTab === "talk") bodyHtml = renderTalkTab(g, notif, topics);
    else if (_activeTab === "gifts") bodyHtml = renderGiftsTab(g);
    else if (_activeTab === "memories") bodyHtml = renderMemoriesTab(g);
    else if (_activeTab === "play") bodyHtml = renderChessTab(g);
    else bodyHtml = renderLostTab(g);

    m.innerHTML = `
        <div class="panel-box sc-box">
            <div class="sc-head">
                <div class="sc-head-left">
                    <div class="sc-portrait-mini"><img src="${esc(portSrc)}" alt="Saphyniel"></div>
                    <div class="sc-head-txt">
                        <div class="panel-kicker">TERMINAL DE ENLACE // RELICARIO</div>
                        <h2>SAPHYNIEL</h2>
                        <p class="sc-quip">«${esc(quip)}»</p>
                    </div>
                </div>
                <div class="sc-head-right">
                    <div class="sc-stats-strip">
                        <span class="sc-stat-pill" title="Pétalos Lunares">${iconHtml("flower")} ${petals}</span>
                        <span class="sc-stat-pill" title="Obsequios">${iconHtml("gift")} ${giftsLen}</span>
                        <span class="sc-stat-pill" title="Afinidad">${iconHtml("heart")} ${aff}</span>
                        <span class="sc-stat-pill" title="Recuerdos">${iconHtml("trophy")} ${memUnlocked}/${MEMORY_CG_SCENES.length}</span>
                    </div>
                    <button type="button" class="hud-btn" id="sc-close-btn">${iconHtml("close")}<span>CERRAR</span></button>
                </div>
            </div>

            <div class="sc-tabs" role="tablist">
                <button type="button" class="sc-tab ${_activeTab === "talk" ? "is-active" : ""}" data-tab="talk">CONVERSAR${talkDot ? '<i class="sc-dot is-gold"></i>' : ""}</button>
                <button type="button" class="sc-tab ${_activeTab === "gifts" ? "is-active" : ""}" data-tab="gifts">DAR OBSEQUIO${giftDot ? '<i class="sc-dot is-cyan"></i>' : ""}</button>
                <button type="button" class="sc-tab ${_activeTab === "memories" ? "is-active" : ""}" data-tab="memories">RECUERDOS</button>
                <button type="button" class="sc-tab ${_activeTab === "play" ? "is-active" : ""}" data-tab="play">JUGAR ALGO</button>
                <button type="button" class="sc-tab ${_activeTab === "lost" ? "is-active" : ""}" data-tab="lost">ME SIENTO PERDIDO</button>
            </div>

            <div class="sc-body">${bodyHtml}</div>
        </div>
    `;

    // Bind Header & Tabs
    m.querySelector("#sc-close-btn")?.addEventListener("click", () => closeSaphyConsole());
    m.querySelectorAll(".sc-tab").forEach((b) => {
        b.addEventListener("click", () => {
            g?.audio?.beep?.(660, 0.03, "triangle", 0.02);
            _activeTab = b.dataset.tab || "talk";
            _selectedSquare = null;
            _chessFeedback = "";
            renderConsole(g);
        });
    });

    // Talk Tab bindings
    m.querySelector("#sc-priority-btn")?.addEventListener("click", () => {
        closeSaphyConsole();
        const ev = resolveRefugioDialogue(g.save, true, (pts) => g.notifyInstability(pts));
        if (ev?.lines?.length) {
            g.ui.showVN(ev.lines, ev.meta || "SAPHYNIEL // ENLACE", () => refreshRefugioNotif(g), { affinity: g.save.affinity || 0 });
        }
    });
    m.querySelectorAll("[data-topic-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const tid = btn.dataset.topicId;
            const topic = topics.find((t) => t.id === tid);
            if (!topic) return;
            if (!g.save.topicsRead) g.save.topicsRead = {};
            g.save.topicsRead[tid] = true;
            persistSave(g.save);
            closeSaphyConsole();
            const lines = topic.lines(g.save, { onInstability: (pts) => g.notifyInstability(pts) });
            g.ui.showVN(lines, `ARCHIVO // ${topic.title.toUpperCase()}`, () => refreshRefugioNotif(g), { affinity: g.save.affinity || 0 });
        });
    });

    // Gifts & Petals bindings
    m.querySelector("#sc-jump-memories")?.addEventListener("click", () => {
        _activeTab = "memories";
        renderConsole(g);
    });
    m.querySelector("#sc-give-petal-btn")?.addEventListener("click", () => {
        if ((g.save.petals || 0) <= 0) return;
        g.save.petals -= 1;
        if (!g.save.stats) g.save.stats = {};
        g.save.stats.petalsGiven = (g.save.stats.petalsGiven || 0) + 1;
        g.save.petalGiftBonusActive = true;
        const n = g.save.stats.petalsGiven;
        if (n === 1 || n % 3 === 0) g.save.affinity = (g.save.affinity || 0) + 1;
        persistSave(g.save);
        g.audio?.playSfx?.("crystal");
        g.syncHUD?.(false);
        g.notifyBondShift?.();
        // If flower secret just became eligible, launch it right away!
        const nextEv = resolveRefugioDialogue(g.save, true, (pts) => g.notifyInstability(pts));
        if (nextEv?.id === "msg_flower_secret") {
            closeSaphyConsole();
            g.ui.showVN(nextEv.lines, nextEv.meta || "MICRÓFONO ABIERTO", () => refreshRefugioNotif(g), { affinity: g.save.affinity || 0 });
            return;
        }
        g.ui?.toast?.(n === 1 || n % 3 === 0
            ? "Pétalo Lunar entregado · +1 Afinidad · Ánimo (+1 Escudo al bajar)"
            : "Pétalo Lunar entregado · Ánimo (+1 Escudo al bajar)", 3000);
        renderConsole(g);
    });
    m.querySelectorAll("[data-gift-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const id = btn.dataset.giftId;
            const gift = GIFT_CATALOG[id];
            if (!gift) return;
            const pos = (g.save.gifts || []).indexOf(id);
            if (pos >= 0) g.save.gifts.splice(pos, 1);

            const alreadyUnlocked = Boolean(g.save.memoriesUnlocked?.[id] || g.save.stats?.giftsGiven?.[id]);
            if (alreadyUnlocked) {
                g.save.m3rTokens = (g.save.m3rTokens || 0) + GIFT_DUPLICATE_TOKEN_REWARD;
                persistSave(g.save);
                g.syncHUD?.(false);
                g.audio?.playSfx?.("pickup");
                g.ui?.toast?.(`Ya conservas ese recuerdo · Convertido en +${GIFT_DUPLICATE_TOKEN_REWARD} Fichas M3R`, 3200);
                renderConsole(g);
                return;
            }

            if (!g.save.stats) g.save.stats = {};
            if (!g.save.stats.giftsGiven) g.save.stats.giftsGiven = {};
            if (!g.save.memoriesUnlocked) g.save.memoriesUnlocked = {};
            g.save.stats.giftsGiven[id] = true;
            g.save.memoriesUnlocked[id] = Date.now();
            g.save.affinity = (g.save.affinity || 0) + (gift.hearts || 1);
            const instDelta = addInstability(g.save, gift.instability || 8);
            persistSave(g.save);
            if (unlockNewAchievements(g.save, g.run, g.events).length > 0) persistSave(g.save);
            g.syncHUD?.(false);
            g.audio?.playSfx?.("seal");
            if (instDelta > 0) g.notifyInstability?.(instDelta);
            else g.notifyBondShift?.();

            closeSaphyConsole();
            if (MEMORY_CG_MAP[id]) {
                openMemoryCG(g, id, { onDone: () => refreshRefugioNotif(g) });
            } else {
                refreshRefugioNotif(g);
            }
        });
    });

    // Memories Gallery bindings
    m.querySelectorAll("[data-mem-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const memId = btn.dataset.memId;
            if (!memId || !MEMORY_CG_MAP[memId]) return;
            openMemoryCG(g, memId, { onDone: () => renderConsole(g) });
        });
    });

    // Chess Puzzle bindings
    m.querySelectorAll("[data-puz-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
            _activePuzzleIdx = Number(btn.dataset.puzIdx) || 0;
            _selectedSquare = null;
            _chessFeedback = "";
            _chessSolvedNow = false;
            renderConsole(g);
        });
    });
    m.querySelector("#sc-chess-hint-btn")?.addEventListener("click", () => {
        const puz = CHESS_PUZZLES[_activePuzzleIdx] || CHESS_PUZZLES[0];
        _chessFeedback = `«Pista: ${puz.hint}»`;
        g?.audio?.beep?.(580, 0.04, "triangle", 0.025);
        renderConsole(g);
    });
    m.querySelectorAll("[data-sq]").forEach((sqBtn) => {
        sqBtn.addEventListener("click", () => {
            const puz = CHESS_PUZZLES[_activePuzzleIdx] || CHESS_PUZZLES[0];
            const sq = sqBtn.dataset.sq;
            const piece = puz.pieces[sq] || "";
            const isWhite = piece && piece === piece.toUpperCase();

            if (!_selectedSquare) {
                if (isWhite) {
                    _selectedSquare = sq;
                    g?.audio?.beep?.(720, 0.025, "triangle", 0.02);
                    renderConsole(g);
                }
                return;
            }
            if (_selectedSquare === sq) {
                _selectedSquare = null;
                renderConsole(g);
                return;
            }
            if (isWhite) {
                _selectedSquare = sq;
                renderConsole(g);
                return;
            }
            if (isChessSolutionMove(puz, _selectedSquare, sq)) {
                _selectedSquare = null;
                _chessSolvedNow = true;
                _chessFeedback = puz.saphyWin;
                if (!g.save.chessPuzzlesSolved) g.save.chessPuzzlesSolved = {};
                if (!g.save.chessPuzzlesSolved[puz.id]) {
                    g.save.chessPuzzlesSolved[puz.id] = true;
                    g.save.petals = (g.save.petals || 0) + 1;
                    g.save.affinity = (g.save.affinity || 0) + 1;
                    persistSave(g.save);
                    g.syncHUD?.(false);
                    g.ui?.toast?.("Mate resuelto · +1 Pétalo Lunar · +1 Afinidad", 2800);
                }
                g?.audio?.playSfx?.("crystal");
            } else {
                _selectedSquare = null;
                _chessFeedback = puz.saphyMiss;
                g?.audio?.beep?.(240, 0.06, "square", 0.025);
            }
            renderConsole(g);
        });
    });
}
