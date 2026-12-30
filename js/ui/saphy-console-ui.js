// Saphyniel Console — Visual Novel Engine Fusion
// Uses the real #vn-overlay box (portraits, typewriter, voice sync, dialogue log, 1-6 choices & classic toggle)
// for ALL menus (Conversar, Dar obsequio, Recuerdos, Jugar algo, Me siento perdido).
// - Fullscreen Memory CGs layer SVG art in #memory-cg-modal UNDER #vn-overlay.vn-over-cg (zero duplicate dialogue card).
// - Zone 1 Chess puzzles float a compact marble 8x8 board ABOVE the live #vn-overlay.vn-chess-active box.

import { persistSave, addInstability } from "../core/save.js";
import { GIFT_CATALOG } from "../data/catalog.js";
import { MAX_ACTIVE_GIFT_BUFFS, COMMON_GIFT_AFFINITY_EVERY, pickCommonGiftReaction } from "../data/common-gifts.js";
import { M3R_COLLECTIBLES, M3R_OUTFITS } from "../data/m3r-shop.js";
import { ACHIEVEMENTS_REGISTRY, unlockNewAchievements } from "../data/achievements.js";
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
import {
    resolveRefugioDialogue,
    getRefugioNotification,
    getRefugioHubGreeting
} from "../dialogue/refugio.js";
import { getGiftReactionScene } from "../dialogue/reactions/gifts.js";
import { refreshRefugioNotif } from "../gameplay/hub/refugio.js";
import { renderMemoryCGArtwork } from "./saphy-cg-art.js";
import { iconHtml } from "./icons.js";

let _activePuzzleIdx = 0;
let _selectedSquare = null;
let _chessSolvedNow = false;
let _chessGameRef = null;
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

function getChessStage() {
    return document.getElementById("saphy-console-modal");
}

function getCgModal() {
    return document.getElementById("memory-cg-modal");
}

function saphyExprForAffinity(save, fallback = "neutral") {
    const aff = save?.affinity || 0;
    if (aff >= 4) return "happy";
    if (aff >= 2) return fallback;
    return fallback === "happy" ? "neutral" : fallback;
}

function hideChessOverlayOnly() {
    const m = getChessStage();
    if (!m) return;
    m.classList.add("hidden", "vn-chess-stage");
    m.classList.remove("is-chess-open");
    m.setAttribute("aria-hidden", "true");
    m.innerHTML = "";
    _selectedSquare = null;
    _chessSolvedNow = false;
}

function hideCgBackdropOnly() {
    const m = getCgModal();
    if (!m) return;
    m.classList.add("hidden");
    m.setAttribute("aria-hidden", "true");
    m.innerHTML = "";
}

export function isSaphyConsoleOpen() {
    const m = getChessStage();
    return Boolean(m && !m.classList.contains("hidden"));
}

export function isMemoryCGOpen() {
    const m = getCgModal();
    return Boolean(m && !m.classList.contains("hidden"));
}

export function closeSaphyConsole(g = null) {
    const ref = g || _chessGameRef;
    const wasOpen = isSaphyConsoleOpen();
    hideChessOverlayOnly();
    _chessGameRef = null;
    if (wasOpen && ref?.ui?.vnOverlay?.classList.contains("vn-chess-active")) {
        openSaphyChessMenuVN(ref);
    }
}

export function closeMemoryCG(g = null, { fromVNEnd = false } = {}) {
    if (!fromVNEnd && !_cgState?.allowSkip) return;
    const cb = _cgState?.onDone;
    _cgState = null;
    hideCgBackdropOnly();
    if (!fromVNEnd && g?.ui) {
        g.ui.vnOverlay?.classList.remove("vn-over-cg", "vn-cg-cinema");
        if (!g.ui.vnOverlay?.classList.contains("hidden")) {
            g.ui.vnOnDone = null;
            g.ui.closeVN(true);
        }
    }
    if (typeof cb === "function") cb();
}

// === FULLSCREEN MEMORY CG (SVG backdrop under the REAL #vn-overlay!) ===
export function openMemoryCG(g, memId, { onDone = null, firstTimeGift = false, giftObj = null, allowSkip = false } = {}) {
    const scene = MEMORY_CG_MAP[memId];
    const m = getCgModal();
    if (!scene || !m) { onDone?.(); return; }

    hideChessOverlayOnly();
    const canSkip = Boolean(allowSkip && !firstTimeGift);
    _cgState = { memId, onDone, allowSkip: canSkip };

    const skipBtnHtml = canSkip
        ? `<button type="button" class="hud-btn cg-exit-btn" id="cg-exit-btn">${iconHtml("play")}<span>SALTAR</span></button>`
        : "";
    m.innerHTML = `
        <div class="cg-stage">
            <div class="cg-art-layer">${renderMemoryCGArtwork(scene.id)}</div>
            <div class="cg-lb cg-lb-top">
                <span class="cg-tag">${esc(scene.tag)} // ${esc(scene.title)}</span>
                ${skipBtnHtml}
            </div>
        </div>
    `;
    m.classList.remove("hidden");
    m.setAttribute("aria-hidden", "false");
    if (canSkip) {
        m.querySelector("#cg-exit-btn")?.addEventListener("click", (e) => {
            e.stopPropagation();
            closeMemoryCG(g);
        });
    }

    // Prefer the real frame-synced voiced gift scene for voiced relics (incl. gift_lentes.mp3 + `actually` expression!)
    let lines;
    let meta = `${scene.tag} // ${scene.title.toUpperCase()}`;
    const isVoicedRelic = ["lentes_lab", "reloj_roto", "cinta_blanca", "flor_cristal"].includes(memId);
    const giftRef = giftObj || GIFT_CATALOG[memId];
    if (isVoicedRelic && giftRef) {
        const voiced = getGiftReactionScene(memId, giftRef, { stats: { giftsGiven: {} } });
        meta = voiced.meta || meta;
        lines = voiced.lines;
    } else {
        lines = scene.lines.map((l) => ({
            speaker: "SAPHYNIEL",
            portrait: l.portrait || "neutral",
            meta,
            ...(l.voiceSrc ? {
                voiceSrc: l.voiceSrc,
                voiceDurationSec: l.voiceDurationSec,
                voiceVol: l.voiceVol ?? 1.12,
                radioStatic: l.radioStatic === true
            } : {}),
            text: String(l.text || "").replace(/^«|»$/g, "")
        }));
    }

    g.ui.showVN(lines, meta, () => {
        const doneCb = _cgState?.onDone;
        _cgState = null;
        hideCgBackdropOnly();
        if (typeof doneCb === "function") doneCb();
    }, { affinity: g.save?.affinity || 0, overCG: true, cgCinema: true, seamless: true });
}

// === ENTRY POINT (supports optional initialTab for backwards compatibility) ===
export function openSaphyConsole(g, initialTab = null) {
    hideChessOverlayOnly();
    hideCgBackdropOnly();
    if (initialTab === "gifts") { openSaphyGiftsMenuVN(g); return; }
    if (initialTab === "memories") { openSaphyMemoriesMenuVN(g); return; }
    if (initialTab === "play") { openSaphyChessMenuVN(g); return; }
    if (initialTab === "lost") { openSaphyCompassVN(g); return; }
    openSaphyRootMenuVN(g);
}

// === ROOT VISUAL NOVEL CONSOLE MENU ===
function openSaphyRootMenuVN(g) {
    const save = g.save;
    const notif = getRefugioNotification(save);
    const topics = selectConsoleTopicCards(save, 3);
    const hasNewTopic = topics.some((t) => t.isNew);
    const greet = getRefugioHubGreeting(save);
    const quip = getContextualQuip(save);

    const petals = save.petals || 0;
    const giftsLen = save.gifts?.length || 0;
    const solvedCount = CHESS_PUZZLES.filter((p) => save.chessPuzzlesSolved?.[p.id]).length;

    const statusText = notif
        ? "Enlace activo. Saphyniel tiene algo nuevo pendiente en este canal."
        : "Terminal del Refugio en línea. Selecciona una opción.";

    const giftTotal = petals + giftsLen;
    const giftHint = giftTotal > 0 ? `×${giftTotal}` : "VACÍO";

    const choices = [];
    if (notif) {
        choices.push({
            label: "Saphy parece querer decir algo…",
            hint: "NUEVO",
            priority: true,
            onPick: () => {
                const ev = resolveRefugioDialogue(save, true, (pts) => g.notifyInstability(pts));
                if (ev?.lines?.length) {
                    g.ui.showVN(ev.lines, ev.meta || "ENLACE", () => refreshRefugioNotif(g), { affinity: save.affinity || 0, seamless: true });
                } else {
                    openSaphyRootMenuVN(g);
                }
            }
        });
    }

    choices.push(
        {
            label: "Conversar",
            hint: hasNewTopic ? "NUEVO" : "CHARLA",
            onPick: () => openSaphyTalkMenuVN(g)
        },
        {
            label: "Dar obsequio",
            hint: giftHint,
            onPick: () => openSaphyGiftsMenuVN(g)
        },
        {
            label: "Jugar algo",
            hint: `${solvedCount}/${CHESS_PUZZLES.length}`,
            onPick: () => openSaphyChessMenuVN(g)
        },
        {
            label: "Me siento perdido",
            hint: "GUÍA",
            onPick: () => openSaphyCompassVN(g)
        },
        {
            label: "Volver",
            hint: "SALIR",
            onPick: () => g.ui.closeVN()
        }
    );

    g.ui.showVN([{
        speaker: "CONSOLA",
        portrait: "none",
        text: statusText,
        choices
    }], "ENLACE ACTIVO", null, { affinity: save.affinity || 0, seamless: true, menuMode: true });
}

// === 1. CONVERSAR (Strictly everyday optional topics — separated from priority story events!) ===
function openSaphyTalkMenuVN(g) {
    const save = g.save;
    const topics = selectConsoleTopicCards(save, 3);
    const choices = [];

    for (const t of topics) {
        choices.push({
            label: t.title,
            hint: t.isNew ? "NUEVO" : "LEÍDO",
            onPick: () => {
                if (!save.topicsRead) save.topicsRead = {};
                save.topicsRead[t.id] = true;
                persistSave(save);
                const lines = t.lines(save, { onInstability: (pts) => g.notifyInstability(pts) });
                g.ui.showVN(lines, t.title.toUpperCase(), () => refreshRefugioNotif(g), { affinity: save.affinity || 0, seamless: true });
            }
        });
    }

    choices.push({
        label: "Volver",
        hint: "MENÚ",
        onPick: () => openSaphyRootMenuVN(g)
    });

    g.ui.showVN([{
        speaker: "CONSOLA",
        portrait: "none",
        text: "Elige un tema cotidiano para conversar con Saphyniel.",
        choices
    }], "CHARLA", null, { affinity: save.affinity || 0, seamless: true, menuMode: true });
}

// === 2. DAR OBSEQUIO (Pétalo Lunar + Relics w/ CG unlock & duplicate token exchange) ===
function openSaphyGiftsMenuVN(g) {
    const save = g.save;
    const petals = save.petals || 0;
    const giftCounts = {};
    (save.gifts || []).forEach((id) => { giftCounts[id] = (giftCounts[id] || 0) + 1; });

    const choices = [
        {
            label: `Compartir Pétalo Lunar (${petals})`,
            hint: petals > 0 ? "PÉTALO" : "0 DISP.",
            onPick: () => {
                if ((save.petals || 0) <= 0) {
                    g.ui.showVN([{
                        speaker: "SAPHYNIEL",
                        portrait: "neutral",
                        text: "No llevas Pétalos Lunares ahora mismo. Cada cosecha del Invernadero deja uno aparte sin gastar tus Flores.",
                        choices: [{ label: "Volver", hint: "OBSEQUIOS", onPick: () => openSaphyGiftsMenuVN(g) }]
                    }], "PÉTALO LUNAR", null, { affinity: save.affinity || 0, seamless: true });
                    return;
                }
                save.petals -= 1;
                if (!save.stats) save.stats = {};
                save.stats.petalsGiven = (save.stats.petalsGiven || 0) + 1;
                save.petalGiftBonusActive = true;
                const n = save.stats.petalsGiven;
                const gainedAff = n === 1 || n % 3 === 0;
                if (gainedAff) save.affinity = (save.affinity || 0) + 1;
                persistSave(save);
                g.audio?.playSfx?.("crystal");
                g.syncHUD?.(false);
                g.notifyBondShift?.();

                const nextEv = resolveRefugioDialogue(save, true, (pts) => g.notifyInstability(pts));
                if (nextEv?.id === "msg_flower_secret") {
                    g.ui.showVN(nextEv.lines, nextEv.meta || "MICRÓFONO ABIERTO", () => refreshRefugioNotif(g), { affinity: save.affinity || 0, seamless: true });
                    return;
                }

                g.ui?.toast?.(gainedAff
                    ? "Pétalo Lunar entregado · +1 Afinidad · Ánimo (+1 Escudo al bajar)"
                    : "Pétalo Lunar entregado · Ánimo (+1 Escudo al bajar)", 3000);

                const reply = gainedAff
                    ? "…¿Lo trajiste del Invernadero? Gracias, piloto. Me alivia un poco este lado de la pantalla. Lleva este escudo extra cuando bajes."
                    : "Otro pétalo… lo dejaré junto al reloj. Suerte ahí abajo, piloto.";
                g.ui.showVN([{
                    speaker: "SAPHYNIEL",
                    portrait: gainedAff ? "happy" : saphyExprForAffinity(save, "neutral"),
                    text: reply,
                    choices: [{ label: "Seguir aquí", hint: "OBSEQUIOS", onPick: () => openSaphyGiftsMenuVN(g) }]
                }], "PÉTALO LUNAR", null, { affinity: save.affinity || 0, seamless: true });
            }
        }
    ];

    const activeBuffs = Array.isArray(save.activeGiftBuffs) ? save.activeGiftBuffs : [];
    const sortedEntries = Object.entries(giftCounts).sort(([idA], [idB]) => {
        const gA = GIFT_CATALOG[idA];
        const gB = GIFT_CATALOG[idB];
        const tA = gA?.tier === "unique" ? 0 : (gA?.tier === "memory" && !(save.memoriesUnlocked?.[idA] || save.stats?.giftsGiven?.[idA]) ? 1 : (gA?.tier === "common" ? 2 : 3));
        const tB = gB?.tier === "unique" ? 0 : (gB?.tier === "memory" && !(save.memoriesUnlocked?.[idB] || save.stats?.giftsGiven?.[idB]) ? 1 : (gB?.tier === "common" ? 2 : 3));
        if (tA !== tB) return tA - tB;
        return String(gA?.name || idA).localeCompare(String(gB?.name || idB));
    });

    for (const [id, count] of sortedEntries) {
        const gift = GIFT_CATALOG[id];
        if (!gift) continue;
        const spriteTok = gift.sprite ? `[${gift.sprite}] ` : "";
        const isCommon = gift.tier === "common";
        const isUnique = gift.tier === "unique";
        const alreadyUnlocked = !isCommon && Boolean(save.memoriesUnlocked?.[id] || save.stats?.giftsGiven?.[id]);
        const isActiveBuff = isCommon && activeBuffs.includes(id);

        const hint = isCommon
            ? (isActiveBuff ? "BUFF ACTIVO" : (gift.buff?.shortTag || "DETALLE"))
            : (alreadyUnlocked ? `+${GIFT_DUPLICATE_TOKEN_REWARD} FICHAS` : (isUnique ? "ÚNICA · 1/1" : "CG NUEVA"));
        const cls = isCommon
            ? "is-gift-common"
            : (alreadyUnlocked ? "is-gift-dup" : (isUnique ? "is-gift-unique" : "is-gift-memory"));

        choices.push({
            label: `${spriteTok}${gift.name} (×${count})`,
            hint,
            cls,
            priority: !isCommon && !alreadyUnlocked,
            onPick: () => {
                const pos = (save.gifts || []).indexOf(id);
                if (pos >= 0) save.gifts.splice(pos, 1);

                // COMMON BUFF GIFT — NO Memory CG, NO full voice MP3 (strictly Saphy vocal reaction + unique buff!)
                if (isCommon) {
                    if (!save.stats) save.stats = {};
                    save.stats.commonGiftsGiven = (save.stats.commonGiftsGiven || 0) + 1;
                    const n = save.stats.commonGiftsGiven;
                    const gainedAff = n === 1 || n % COMMON_GIFT_AFFINITY_EVERY === 0;
                    if (gainedAff) save.affinity = (save.affinity || 0) + 1;

                    if (!Array.isArray(save.activeGiftBuffs)) save.activeGiftBuffs = [];
                    let buffMsg = "";
                    if (save.activeGiftBuffs.includes(id)) {
                        save.m3rTokens = (save.m3rTokens || 0) + 1;
                        buffMsg = `Buff ya activo · +1 Ficha M3R`;
                    } else {
                        if (save.activeGiftBuffs.length >= MAX_ACTIVE_GIFT_BUFFS) {
                            const replacedId = save.activeGiftBuffs.shift();
                            const repName = GIFT_CATALOG[replacedId]?.name || replacedId;
                            buffMsg = `${gift.buff?.shortTag || "Buff"} activo (reemplazó ${repName})`;
                        } else {
                            buffMsg = `${gift.buff?.shortTag || "Buff"} activo (${save.activeGiftBuffs.length + 1}/${MAX_ACTIVE_GIFT_BUFFS})`;
                        }
                        save.activeGiftBuffs.push(id);
                    }

                    persistSave(save);
                    g.audio?.playSfx?.("crystal");
                    g.syncHUD?.(false);
                    if (gainedAff) g.notifyBondShift?.();

                    const affTxt = gainedAff ? " · +1 Afinidad" : "";
                    g.ui?.toast?.(`${gift.name} entregado · ${buffMsg}${affTxt}`, 3200);
                    const lineText = pickCommonGiftReaction(gift, save);
                    g.ui.showVN([{
                        speaker: "SAPHYNIEL",
                        portrait: gift.portrait || saphyExprForAffinity(save, "happy"),
                        vocal: gift.vocalFamily || true,
                        text: lineText,
                        choices: [{ label: "Seguir aquí", hint: "OBSEQUIOS", onPick: () => openSaphyGiftsMenuVN(g) }]
                    }], `DETALLE // ${gift.name.toUpperCase()}`, null, { affinity: save.affinity || 0, seamless: true });
                    return;
                }

                if (alreadyUnlocked) {
                    save.m3rTokens = (save.m3rTokens || 0) + GIFT_DUPLICATE_TOKEN_REWARD;
                    persistSave(save);
                    g.syncHUD?.(false);
                    g.audio?.playSfx?.("pickup");
                    g.ui?.toast?.(`Recuerdo repetido · +${GIFT_DUPLICATE_TOKEN_REWARD} Fichas M3R`, 3000);
                    g.ui.showVN([{
                        speaker: "SAPHYNIEL",
                        portrait: "happy",
                        vocal: "happy",
                        text: `Ya guardo ese recuerdo en la consola… pero te devuelvo ${GIFT_DUPLICATE_TOKEN_REWARD} Fichas M3R para que no pierdas el viaje.`,
                        choices: [{ label: "Volver", hint: "OBSEQUIOS", onPick: () => openSaphyGiftsMenuVN(g) }]
                    }], "RELIQUIA REPETIDA", null, { affinity: save.affinity || 0, seamless: true });
                    return;
                }

                if (!save.stats) save.stats = {};
                if (!save.stats.giftsGiven) save.stats.giftsGiven = {};
                if (!save.memoriesUnlocked) save.memoriesUnlocked = {};
                save.stats.giftsGiven[id] = true;
                save.memoriesUnlocked[id] = Date.now();
                save.affinity = (save.affinity || 0) + (gift.hearts || 1);
                const instDelta = addInstability(save, gift.instability || 8);
                persistSave(save);
                if (unlockNewAchievements(save, g.run, g.events).length > 0) persistSave(save);
                g.syncHUD?.(false);
                g.audio?.playSfx?.("seal");
                if (instDelta > 0) g.notifyInstability?.(instDelta);
                else g.notifyBondShift?.();

                if (MEMORY_CG_MAP[id]) {
                    openMemoryCG(g, id, {
                        firstTimeGift: true,
                        allowSkip: false,
                        giftObj: gift,
                        onDone: () => {
                            if (id === "llave_alada") {
                                if (!Array.isArray(save.unlockedWeapons)) save.unlockedWeapons = ["pulse"];
                                if (!save.unlockedWeapons.includes("saphyros")) save.unlockedWeapons.push("saphyros");
                                save.equippedWeapon = "saphyros";
                                persistSave(save);
                                g.rebuildRefugioStations?.();
                                g.audio?.playSfx?.("weapon_unlock");
                                g.r2d?.addFlash?.(0.30, "56, 189, 248");
                                g.ui?.toast?.("¡ARMA ÚNICA DESBLOQUEADA: RIFLE SAPHYROS! (Equipada)", 4600);
                                g.syncHUD?.(false);
                            }
                            refreshRefugioNotif(g);
                        }
                    });
                } else {
                    if (id === "modulo_interceptor") {
                        if (!Array.isArray(save.unlockedWeapons)) save.unlockedWeapons = ["pulse"];
                        if (!save.unlockedWeapons.includes("interceptor")) save.unlockedWeapons.push("interceptor");
                        save.equippedWeapon = "interceptor";
                        persistSave(save);
                        g.rebuildRefugioStations?.();
                        g.audio?.playSfx?.("weapon_unlock");
                        g.r2d?.addFlash?.(0.30, "255, 38, 68");
                        g.ui?.toast?.("¡ARMA ÚNICA DESBLOQUEADA: INTERCEPTOR MK. 02-B! (Equipada)", 4600);
                        g.syncHUD?.(false);
                    }
                    const scene = getGiftReactionScene(id, gift, save);
                    g.ui.showVN(scene.lines, scene.meta || "OBSEQUIO", () => refreshRefugioNotif(g), { affinity: save.affinity || 0, seamless: true });
                }
            }
        });
    }

    choices.push({
        label: "Volver",
        hint: "MENÚ",
        onPick: () => openSaphyRootMenuVN(g)
    });

    const activeNames = activeBuffs
        .map((bid) => GIFT_CATALOG[bid]?.buff?.shortTag)
        .filter(Boolean);
    const bonusNote = [
        save.petalGiftBonusActive ? "Escudo lunar activo" : "",
        activeNames.length ? `Buffs (${activeBuffs.length}/${MAX_ACTIVE_GIFT_BUFFS}): ${activeNames.join(", ")}` : ""
    ].filter(Boolean).join(" · ");
    const text = (petals > 0 || Object.keys(giftCounts).length > 0)
        ? `Selecciona qué quieres enviar a Saphyniel.${bonusNote ? ` (${bonusNote})` : ""}`
        : "No llevas pétalos ni detalles ahora mismo. Los detalles comunes salen en cofres y tiendas de M3R; las reliquias doradas desbloquean Recuerdos.";

    g.ui.showVN([{
        speaker: "CONSOLA",
        portrait: "none",
        text,
        choices
    }], "OBSEQUIOS", null, { affinity: save.affinity || 0, seamless: true, menuMode: true });
}

// === 3. RECUERDOS (Fullscreen CG gallery launched from VN menu) ===
function openSaphyMemoriesMenuVN(g) {
    const save = g.save;
    const unlockedCount = MEMORY_CG_SCENES.filter((m) => save.memoriesUnlocked?.[m.id] || save.stats?.giftsGiven?.[m.id]).length;

    const choices = MEMORY_CG_SCENES.map((mem) => {
        const isOpen = Boolean(save.memoriesUnlocked?.[mem.id] || save.stats?.giftsGiven?.[mem.id]);
        return {
            label: isOpen ? mem.title : "Recuerdo sellado",
            hint: isOpen ? "VER CG" : "SELLADO",
            onPick: () => {
                if (isOpen) {
                    openMemoryCG(g, mem.id, { allowSkip: true, onDone: () => openSaphyMemoriesMenuVN(g) });
                } else {
                    g.ui.showVN([{
                        speaker: "OBSERVACIÓN",
                        portrait: "none",
                        text: `Espacio vacío en la vitrina. ${mem.hint}`,
                        choices: [{ label: "Volver", hint: "VITRINA", onPick: () => openSaphyMemoriesMenuVN(g) }]
                    }], "VITRINA // SELLADO", null, { affinity: save.affinity || 0, seamless: true });
                }
            }
        };
    });

    choices.push({
        label: "Cerrar vitrina",
        hint: "SALIR",
        onPick: () => g.ui.closeVN()
    });

    g.ui.showVN([{
        speaker: "OBSERVACIÓN",
        portrait: "none",
        text: unlockedCount > 0
            ? `Vitrina personal de recuerdos (${unlockedCount}/${MEMORY_CG_SCENES.length}). Las reliquias que entregas a Saphyniel quedan preservadas aquí.`
            : `La vitrina todavía está vacía (${unlockedCount}/${MEMORY_CG_SCENES.length}). Entrega reliquias a Saphyniel desde la consola para conservar sus escenas aquí.`,
        choices
    }], "DESCANSO // VITRINA DE RECUERDOS", null, { affinity: save.affinity || 0, seamless: true });
}

// === 3B. COLECCIONABLES DEL PILOTO (South Lounge personal shelf — M3R collectibles, outfits, chess & feats) ===
export function openPilotCollectiblesVN(g) {
    const save = g.save || {};
    const ownedColIds = new Set(Array.isArray(save.m3rCollectibles) ? save.m3rCollectibles : []);
    const ownedOutfits = Array.isArray(save.m3rOutfits) ? save.m3rOutfits : ["default"];
    const chessSolved = CHESS_PUZZLES.filter((p) => save.chessPuzzlesSolved?.[p.id]).length;
    const featsDone = ACHIEVEMENTS_REGISTRY.filter((a) => save.achievements?.[a.id]).length;

    const colNames = M3R_COLLECTIBLES.filter((c) => ownedColIds.has(c.id)).map((c) => c.name);
    const outfitNames = ownedOutfits.filter((id) => id !== "default" && M3R_OUTFITS[id]).map((id) => M3R_OUTFITS[id].name || id);

    const summary = colNames.length
        ? `Curiosidades de UNIDAD-M3R (${colNames.length}/${M3R_COLLECTIBLES.length}): ${colNames.join(", ")}.`
        : `Aún no guardas curiosidades de UNIDAD-M3R (0/${M3R_COLLECTIBLES.length}). Puedes conseguirlas en su mostrador del Área de Monitoreo.`;
    const extra = [
        outfitNames.length ? `Atuendos M3R (${outfitNames.length}): ${outfitNames.join(", ")}.` : `Atuendos extras de M3R: 0.`,
        `Ajedrez de Zona 1: ${chessSolved}/${CHESS_PUZZLES.length}.`,
        `Hazañas registradas: ${featsDone}/${ACHIEVEMENTS_REGISTRY.length}.`
    ].join(" ");

    g.ui.showVN([
        {
            speaker: "OBSERVACIÓN",
            portrait: "none",
            meta: "DESCANSO // ESTANTE PERSONAL",
            text: summary
        },
        {
            speaker: "OBSERVACIÓN",
            portrait: "none",
            meta: "DESCANSO // REGISTRO DEL PILOTO",
            text: extra,
            choices: [
                { label: "Ver vitrina de recuerdos", hint: "CG", onPick: () => openSaphyMemoriesMenuVN(g) },
                { label: "Cerrar", hint: "SALIR", onPick: () => g.ui.closeVN() }
            ]
        }
    ], "DESCANSO // COLECCIONABLES", null, { affinity: save.affinity || 0, seamless: true });
}

// === 4. JUGAR ALGO (Zone 1 Chess selection -> floating marble board above REAL VN box!) ===
function openSaphyChessMenuVN(g) {
    const save = g.save;
    const solvedMap = save.chessPuzzlesSolved || {};
    const solvedCount = CHESS_PUZZLES.filter((p) => solvedMap[p.id]).length;

    const choices = CHESS_PUZZLES.map((p, i) => ({
        label: p.title,
        hint: solvedMap[p.id] ? "HECHO" : "MATE 1",
        onPick: () => {
            _activePuzzleIdx = i;
            _selectedSquare = null;
            _chessSolvedNow = false;
            openChessBoardWithVN(g);
        }
    }));

    choices.push({
        label: "Volver",
        hint: "MENÚ",
        onPick: () => openSaphyRootMenuVN(g)
    });

    g.ui.showVN([{
        speaker: "CONSOLA",
        portrait: "none",
        text: solvedCount >= CHESS_PUZZLES.length
            ? "Los cuatro tableros de Zona 1 están resueltos. Puedes repetir cualquiera."
            : "Selecciona una posición del tablero de Zona 1 (mate en 1).",
        choices
    }], "AJEDREZ", null, { affinity: save.affinity || 0, seamless: true, menuMode: true });
}

function renderChessBoardOnly(g) {
    const m = getChessStage();
    if (!m) return;
    const puz = CHESS_PUZZLES[_activePuzzleIdx] || CHESS_PUZZLES[0];
    const solvedMap = g.save.chessPuzzlesSolved || {};
    const isSolved = Boolean(solvedMap[puz.id] || _chessSolvedNow);

    let squares = "";
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const sq = `${FILES[c]}${8 - r}`;
            const isLight = (r + c) % 2 === 0;
            const piece = puz.pieces[sq] || "";
            const isWhite = piece && piece === piece.toUpperCase();
            const sel = _selectedSquare === sq;
            const isSolTo = isSolved && puz.solution.to === sq;
            squares += `
                <button type="button" class="vn-chess-sq ${isLight ? "is-light" : "is-dark"} ${sel ? "is-sel" : ""} ${isSolTo ? "is-win" : ""}" data-sq="${sq}" aria-label="${sq}">
                    ${piece ? `<span class="vn-chess-piece ${isWhite ? "is-w" : "is-b"}">${PIECE_GLYPH[piece]}</span>` : ""}
                </button>
            `;
        }
    }

    const puzTabs = CHESS_PUZZLES.map((p, i) => {
        const ok = Boolean(solvedMap[p.id]);
        return `<button type="button" class="hud-btn vn-chess-tab ${i === _activePuzzleIdx ? "is-active" : ""}" data-puz-idx="${i}">${i + 1}${ok ? "✓" : ""}</button>`;
    }).join("");

    m.className = "vn-chess-stage is-chess-open";
    m.setAttribute("aria-hidden", "false");
    m.innerHTML = `
        <div class="vn-chess-frame">
            <div class="vn-chess-bar">
                <span class="vn-chess-kicker">${esc(puz.title)} ${isSolved ? "· RESUELTO" : "· MATE EN 1"}</span>
                <div class="vn-chess-tabs">${puzTabs}</div>
                <button type="button" class="hud-btn vn-chess-close" id="vn-chess-close-btn">${iconHtml("close")}<span>SALIR</span></button>
            </div>
            <div class="vn-chess-board">${squares}</div>
        </div>
    `;

    m.querySelector("#vn-chess-close-btn")?.addEventListener("click", (e) => {
        e.stopPropagation();
        closeSaphyConsole(g);
    });
    m.querySelectorAll("[data-puz-idx]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            _activePuzzleIdx = Number(btn.dataset.puzIdx) || 0;
            _selectedSquare = null;
            _chessSolvedNow = false;
            openChessBoardWithVN(g);
        });
    });
    m.querySelectorAll("[data-sq]").forEach((sqBtn) => {
        sqBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            const sq = sqBtn.dataset.sq;
            const piece = puz.pieces[sq] || "";
            const isWhite = piece && piece === piece.toUpperCase();

            if (!_selectedSquare) {
                if (isWhite) {
                    _selectedSquare = sq;
                    g?.audio?.beep?.(720, 0.025, "triangle", 0.02);
                    renderChessBoardOnly(g);
                }
                return;
            }
            if (_selectedSquare === sq) {
                _selectedSquare = null;
                renderChessBoardOnly(g);
                return;
            }
            if (isWhite) {
                _selectedSquare = sq;
                renderChessBoardOnly(g);
                return;
            }
            if (isChessSolutionMove(puz, _selectedSquare, sq)) {
                _selectedSquare = null;
                _chessSolvedNow = true;
                let rewardNote = "";
                if (!g.save.chessPuzzlesSolved) g.save.chessPuzzlesSolved = {};
                if (!g.save.chessPuzzlesSolved[puz.id]) {
                    g.save.chessPuzzlesSolved[puz.id] = true;
                    g.save.petals = (g.save.petals || 0) + 1;
                    g.save.affinity = (g.save.affinity || 0) + 1;
                    persistSave(g.save);
                    g.syncHUD?.(false);
                    rewardNote = " (+1 Pétalo Lunar · +1 Afinidad)";
                    g.ui?.toast?.("Mate resuelto · +1 Pétalo Lunar · +1 Afinidad", 2800);
                }
                g?.audio?.playSfx?.("crystal");
                renderChessBoardOnly(g);
                showChessLineInVN(g, String(puz.saphyWin || "").replace(/^«|»$/g, "") + rewardNote, "happy");
            } else {
                _selectedSquare = null;
                g?.audio?.beep?.(240, 0.06, "square", 0.025);
                renderChessBoardOnly(g);
                showChessLineInVN(g, String(puz.saphyMiss || "").replace(/^«|»$/g, ""), "confused");
            }
        });
    });
}

function showChessLineInVN(g, text, portrait = "neutral") {
    const puz = CHESS_PUZZLES[_activePuzzleIdx] || CHESS_PUZZLES[0];
    const nextIdx = (_activePuzzleIdx + 1) % CHESS_PUZZLES.length;
    g.ui.showVN([{
        speaker: "SAPHYNIEL",
        portrait,
        text,
        choices: [
            {
                label: "Pista",
                hint: "AYUDA",
                onPick: () => {
                    g?.audio?.beep?.(580, 0.04, "triangle", 0.025);
                    showChessLineInVN(g, puz.hint, "neutral");
                }
            },
            {
                label: "Siguiente tablero",
                hint: `${nextIdx + 1}/${CHESS_PUZZLES.length}`,
                onPick: () => {
                    _activePuzzleIdx = nextIdx;
                    _selectedSquare = null;
                    _chessSolvedNow = false;
                    openChessBoardWithVN(g);
                }
            },
            {
                label: "Volver",
                hint: "TABLEROS",
                onPick: () => {
                    hideChessOverlayOnly();
                    _chessGameRef = null;
                    openSaphyChessMenuVN(g);
                }
            }
        ]
    }], `AJEDREZ // ${puz.title.toUpperCase()}`, null, { affinity: g.save?.affinity || 0, seamless: true, chessMode: true });
}

function openChessBoardWithVN(g) {
    _chessGameRef = g;
    const puz = CHESS_PUZZLES[_activePuzzleIdx] || CHESS_PUZZLES[0];
    const isSolved = Boolean(g.save.chessPuzzlesSolved?.[puz.id]);
    renderChessBoardOnly(g);
    const intro = isSolved
        ? String(puz.saphyWin || "").replace(/^«|»$/g, "")
        : `${puz.desc} Selecciona una pieza blanca y luego la casilla de mate.`;
    showChessLineInVN(g, intro, isSolved ? "happy" : "neutral");
}

// === 5. ME SIENTO PERDIDO (Neutral OBSERVACIÓN terminal guide — never puts tutorial wiki-speak in Saphyniel's mouth!) ===
function openSaphyCompassVN(g) {
    const info = buildGuidanceCompass(g.save);
    const secText = info.secondary.length
        ? info.secondary.map((s) => `${s.title}: ${s.desc}`).join("  ")
        : "Sistemas base del Refugio operativos.";

    g.ui.showVN([
        {
            speaker: "OBSERVACIÓN",
            portrait: "none",
            meta: "GUÍA // OBJETIVO",
            text: `Prioridad: ${info.primary.title}. ${info.primary.desc}`
        },
        {
            speaker: "OBSERVACIÓN",
            portrait: "none",
            meta: "GUÍA // OPCIONALES",
            text: secText,
            choices: [
                { label: "Volver al menú", hint: "MENÚ", onPick: () => openSaphyRootMenuVN(g) },
                { label: "Cerrar enlace", hint: "SALIR", onPick: () => g.ui.closeVN() }
            ]
        }
    ], "GUÍA // REFUGIO", null, { affinity: g.save?.affinity || 0, seamless: true, menuMode: true });
}
