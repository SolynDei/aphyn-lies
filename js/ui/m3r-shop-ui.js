// Interactive UNIDAD-M3R Cozy Diorama Shop UI (Zelda: Ocarina of Time shelf & counter style!)
// Physical items sit directly on salvaged wooden shelves & counter beneath twinkling yellow fairy lights.

import { persistSave } from "../core/save.js";
import { M3R_ZONE_THEMES, M3R_OUTFITS, M3R_COLLECTIBLES, M3R_LOYALTY_STEP } from "../data/m3r-shop.js";
import {
    ensureM3RSaveState,
    createBunkerShopState,
    getNextRerollCost,
    getNextGachaCost,
    purchaseBunkerItem,
    rerollBunkerStock,
    spinM3RGachapon,
    generateRefugioM3RStock,
    purchaseRefugioItem,
    equipM3ROutfit,
    rollM3RGreeting
} from "../gameplay/m3r-shop.js";
import {
    M3R_TAQUERO_GREETING,
    M3R_BUY_REACTIONS,
    M3R_BROKE_LINES,
    M3R_REROLL_LINES,
    M3R_GACHA_REACTIONS,
    M3R_OUTFIT_REACTIONS,
    M3R_CHAT_POOL,
    pickRandomLine,
    pickM3RGreetingLine,
    pickM3RFarewellLine
} from "../dialogue/messages/m3r-lines.js";
import { getFirstShopMeetingLines } from "../dialogue/messages/shop-m3r.js";
import {
    getSaphyShopCameo,
    getOutfitReactionDialogue,
    getRefugioFlowerSpendDialogue,
    M3R_REFUGIO_FLOWER_THRESHOLD
} from "../dialogue/messages/saphy-m3r.js";
import { renderM3RPortraitSvg, renderM3RItemSvg, renderOfertaTentSvg, renderGachaponSvg } from "./m3r-art.js";
import { renderM3RShopSceneSvg } from "./m3r-shop-scene.js";
import { iconHtml } from "./icons.js";

// Exact % anchors aligned to the 384×216 wooden shelf & counter planks in m3r-shop-scene.js
const SHELF_SPOTS = [
    { left: 15.1, bottom: 57.1, size: 104, row: "upper" },   // Slot 0: Upper Shelf Left
    { left: 30.7, bottom: 57.1, size: 104, row: "upper" },   // Slot 1: Upper Shelf Center
    { left: 46.4, bottom: 57.1, size: 104, row: "upper" },   // Slot 2: Upper Shelf Right
    { left: 19.5, bottom: 31.1, size: 110, row: "counter" }, // Slot 3: Front Counter Left
    { left: 38.0, bottom: 31.1, size: 110, row: "counter" }  // Slot 4: Front Counter Right
];

let activeCtx = null;
let spinTimer = null;
let talkTimer = null;
let bound = false;

export function isM3RShopOpen() {
    const m = document.getElementById("m3r-shop-modal");
    return Boolean(m && !m.classList.contains("hidden"));
}

function playM3RBlip(g, pitchBase = 480) {
    if (!g?.audio?.beep) return;
    g.audio.beep(pitchBase, 0.045, "triangle", 0.03);
    setTimeout(() => g.audio?.beep?.(pitchBase + 135, 0.04, "triangle", 0.025), 55);
}

function playM3RLineAudio(g, lineObj, pitchBase = 500) {
    if (lineObj?.voiceSrc && g?.audio?.enabled && typeof g.audio.playVoiceClip === "function") {
        try {
            g.audio.playVoiceClip(lineObj.voiceSrc, { volMult: 0.84, fallbackDurSec: 3.5, radioStatic: false });
            return;
        } catch {}
    }
    playM3RBlip(g, pitchBase);
}

export function isSaphyPresentInShop(g, mode, roomId = null) {
    if (mode === "refugio") return Boolean(g.save?.metIntro);
    if (!g.save?.refugioQuest?.locatorGiven) return false;
    if (g.mode === "COMBAT" && g.dungeon) {
        const targetId = roomId ?? g.dungeon.activeRoomId;
        const rooms = g.dungeon.rooms;
        const activeRm = Array.isArray(rooms)
            ? (rooms.find((r) => r?.id === targetId) || rooms[targetId])
            : rooms?.[targetId];
        if (!activeRm) return false;
        return Boolean(
            activeRm.hasSaphy
            || g.stations?.some((s) => s.roomId === activeRm.id && s.id === "dng_saphy")
        );
    }
    if (g.pasilloState && (g.mode === "PASILLO" || !g.dungeon)) {
        return Boolean(
            g.stations?.some((s) => s.id === "pasillo_saphy" || s.id === "cam_saphy" || s.id === "reality_hub_saphy")
        );
    }
    return false;
}

function showSaphyCameo(g, cameo, { playVoice = false } = {}) {
    if (!activeCtx || !cameo) return;
    activeCtx.lineSpeaker = cameo.speaker || "SAPHYNIEL";
    activeCtx.lineText = cameo.text || "";
    activeCtx.hoveredSlot = null;
    if (playVoice && cameo.voiceSrc && g?.audio?.enabled && typeof g.audio.playVoiceClip === "function") {
        try {
            g.audio.playVoiceClip(cameo.voiceSrc, { volMult: 0.90, fallbackDurSec: cameo.durSec || 1.8, radioStatic: false });
        } catch {}
    }
    setInspectDisplay(null);
}

function setInspectDisplay(item = null) {
    if (!activeCtx) return;
    const tagEl = document.getElementById("m3r-banter-tag");
    const titleEl = document.getElementById("m3r-inspect-title");
    const bodyEl = document.getElementById("m3r-banter-text");
    if (!bodyEl) return;

    if (item) {
        const isFl = item.currency === "flores";
        const flCost = Number(item.flowerCost || 0);
        const curLbl = isFl ? (item.cost === 1 ? "FLOR" : "FLORES") : "ORO";
        const priceSummary = flCost > 0
            ? `${item.cost} ${curLbl} + ${flCost} ${flCost === 1 ? "FLOR" : "FLORES"}`
            : `${item.cost} ${curLbl}`;
        if (tagEl) {
            tagEl.classList.remove("is-saphy");
            tagEl.textContent = item.sold ? "VENDIDO" : (item.isOffer ? "OFERTA -30%" : (item.rarityLabel || "ETIQUETA"));
            tagEl.style.background = item.sold ? "#5b5548" : (item.isOffer ? "#ff2644" : (item.rarityColor || "#e5c97a"));
            tagEl.style.color = (item.sold || item.isOffer) ? "#fff5f6" : "#0b0905";
        }
        if (titleEl) {
            titleEl.classList.remove("hidden");
            titleEl.textContent = item.sold ? item.title : `${item.title} — ${priceSummary}`;
        }
        const cameoNote = (activeCtx.saphyPresent && !item.sold)
            ? ((item.isMemory || item.isUnique) ? activeCtx.hoverGiftNote : (item.isOffer ? activeCtx.hoverOfferNote : ""))
            : "";
        bodyEl.textContent = cameoNote ? `${item.desc || ""} — Saphyniel: ${cameoNote}` : (item.desc || "");
    } else {
        const isSaphy = activeCtx.lineSpeaker === "SAPHYNIEL";
        if (tagEl) {
            tagEl.classList.toggle("is-saphy", isSaphy);
            tagEl.textContent = isSaphy ? "SAPHYNIEL" : "M3R";
            tagEl.style.background = "";
            tagEl.style.color = "";
        }
        if (titleEl) titleEl.classList.add("hidden");
        bodyEl.textContent = activeCtx.lineText || "";
    }
}

function setBanter(g, text, { talkMs = 950, pitch = 510 } = {}) {
    if (!activeCtx) return;
    activeCtx.lineSpeaker = "M3R";
    activeCtx.lineText = String(text || "");
    activeCtx.hoveredSlot = null;
    activeCtx.mood = "talk";
    playM3RBlip(g, pitch);
    clearTimeout(talkTimer);
    talkTimer = setTimeout(() => {
        if (!activeCtx) return;
        activeCtx.mood = "idle";
        updatePortraitSlot(g);
    }, talkMs);
    setInspectDisplay(null);
    updatePortraitSlot(g);
}

function updatePortraitSlot(g) {
    const wrap = document.getElementById("m3r-bay6-portrait");
    if (!wrap || !activeCtx) return;
    const outfit = activeCtx.taqueroTemp ? "taquero" : (g?.save?.m3rEquippedOutfit || "default");
    wrap.innerHTML = renderM3RPortraitSvg({ outfit, mood: activeCtx.mood, size: 158 });
}

function updateGachaView(g) {
    if (!activeCtx) return;
    const wrap = document.getElementById("m3r-gacha-art");
    if (wrap) {
        wrap.innerHTML = renderGachaponSvg({
            spinning: activeCtx.gachaSpinning,
            capsuleColor: activeCtx.gachaCapsuleCol || "#ffe28a",
            showDrop: activeCtx.gachaShowDrop,
            size: 146
        });
    }
    const prizeEl = document.getElementById("m3r-gacha-prize");
    if (prizeEl) {
        if (activeCtx.lastPrize) {
            prizeEl.classList.remove("hidden");
            prizeEl.style.setProperty("--gp-col", activeCtx.lastPrize.color || "#ffe28a");
            const pIcon = activeCtx.lastPrize.icon ? `${renderM3RItemSvg(activeCtx.lastPrize.icon, { size: 22 })} ` : "";
            prizeEl.innerHTML = `<span class="m3r-gp-rar">${activeCtx.lastPrize.label}</span><strong>${pIcon}${activeCtx.lastPrize.finalTitle}</strong>`;
        } else {
            prizeEl.classList.add("hidden");
        }
    }

    const tokBtn = document.getElementById("m3r-gacha-token-btn");
    const payBtn = document.getElementById("m3r-gacha-pay-btn");
    const tokens = g.save?.m3rTokens || 0;
    const isRef = activeCtx.mode === "refugio";
    const cost = getNextGachaCost(activeCtx.state, activeCtx.mode);

    if (tokBtn) {
        tokBtn.disabled = activeCtx.gachaSpinning || tokens < 1;
        tokBtn.innerHTML = `${iconHtml("token")}<span>FICHA (${tokens})</span>`;
    }
    if (payBtn) {
        if (cost === null) {
            payBtn.disabled = true;
            payBtn.innerHTML = `<span>SIN GIROS</span>`;
        } else {
            const cur = isRef ? (g.save?.flores || 0) : (g.run?.gold || 0);
            payBtn.disabled = activeCtx.gachaSpinning || cur < cost;
            payBtn.innerHTML = `${iconHtml(isRef ? "flower" : "gold")}<span>${cost} ${isRef ? "FL." : "ORO"}</span>`;
        }
    }
}

function renderStall(g) {
    if (!activeCtx) return;
    ensureM3RSaveState(g.save);
    const isRef = activeCtx.mode === "refugio";
    const zoneKey = isRef ? "refugio" : (activeCtx.state.zone || g.roomState?.floor || 1);
    const theme = M3R_ZONE_THEMES[zoneKey] || M3R_ZONE_THEMES[1];

    const win = document.getElementById("m3r-shop-window");
    if (win) {
        win.dataset.theme = theme.id;
        win.style.setProperty("--m3r-acc", theme.accent);
    }

    // Render full illustrated pixel-art interior diorama backdrop
    const bgEl = document.getElementById("m3r-scene-bg");
    if (bgEl && bgEl.dataset.renderedTheme !== theme.id) {
        bgEl.innerHTML = renderM3RShopSceneSvg({ themeId: theme.id });
        bgEl.dataset.renderedTheme = theme.id;
    }

    const signT = document.getElementById("m3r-sign-title");
    const signS = document.getElementById("m3r-sign-sub");
    if (signT) signT.textContent = isRef ? "CAFETERÍA M3R" : "TIENDA M3R";
    if (signS) signS.textContent = isRef ? "FLORES & RECUERDOS" : "HALLAZGOS & CAFÉ";

    const kicker = document.getElementById("m3r-kicker");
    const curGold = document.getElementById("m3r-cur-gold");
    const curFl = document.getElementById("m3r-cur-flowers");
    const curTok = document.getElementById("m3r-cur-tokens");
    const loyalEl = document.getElementById("m3r-loyalty-txt");
    if (kicker) kicker.textContent = theme.name;
    if (curGold) curGold.textContent = String(g.run?.gold || 0);
    if (curFl) curFl.textContent = String(g.save?.flores || 0);
    if (curTok) curTok.textContent = String(g.save?.m3rTokens || 0);
    if (loyalEl) {
        const buys = g.save?.stats?.shopBuys || 0;
        const left = M3R_LOYALTY_STEP - (buys % M3R_LOYALTY_STEP);
        loyalEl.textContent = isRef
            ? `RECUERDOS ${g.save.m3rCollectibles.length}/${M3R_COLLECTIBLES.length} · ATUENDOS ${g.save.m3rOutfits.length}/${Object.keys(M3R_OUTFITS).length}`
            : `FIDELIDAD: ${left} compra${left === 1 ? "" : "s"} → +1 FICHA`;
    }

    // Place 5 physical items right on the wooden shelves & counter!
    const grid = document.getElementById("m3r-stall-grid");
    if (!grid) return;
    const items = isRef ? generateRefugioM3RStock(g.save) : activeCtx.state.items;

    grid.innerHTML = items.map((it, idx) => {
        const spot = SHELF_SPOTS[idx] || SHELF_SPOTS[0];
        const isFl = it.currency === "flores";
        const flCost = Number(it.flowerCost || 0);
        const affordable = !it.sold && (isFl
            ? (g.save.flores || 0) >= it.cost
            : ((g.run?.gold || 0) >= it.cost && (flCost <= 0 || (g.save.flores || 0) >= flCost)));
        const shortName = String(it.title || "")
            .replace(/^(Sobre:\s*|Caja:\s*|Recuerdo:\s*|Reliquia:\s*|Detalle:\s*)/i, "")
            .replace(/\s*\([^)]*\)\s*$/g, "")
            .trim();
        const fullLabel = String(it.title || shortName);
        const unit = isFl ? "FL." : "ORO";
        const priceTxt = flCost > 0
            ? `${it.isOffer ? `<s>${it.baseCost}</s> ` : ""}${it.cost} ${unit} + ${flCost} FL.`
            : `${it.isOffer ? `<s>${it.baseCost}</s> ` : ""}${it.cost} ${unit}`;
        const tierCls = it.sold ? "" : (it.isUnique ? " is-unique" : (it.isMemory ? " is-gift-memory" : (it.isCommonGift ? " is-gift-common" : "")));
        const sparklesHtml = (!it.sold && (it.isUnique || it.isMemory))
            ? `<span class="m3r-tier-sparkles" aria-hidden="true"><i></i><i></i><i></i><i></i></span>`
            : "";
        const badgePill = (!it.sold && (it.isUnique || it.isMemory))
            ? `<span class="m3r-tier-pill ${it.isUnique ? "is-unique" : "is-memory"}">${it.isUnique ? "ÚNICA · 1/1" : "RECUERDO · CG"}</span>`
            : (!it.sold && it.isCommonGift ? `<span class="m3r-tier-pill is-common">DETALLE</span>` : "");
        const tagHtml = it.sold
            ? `<div class="m3r-tag-label is-sold"><span>${it.cost === 0 ? "COMPLETO" : "VENDIDO"}</span></div>`
            : `<div class="m3r-tag-label${affordable ? "" : " is-broke"}" style="--m3r-rar:${it.rarityColor || "#e5c97a"}">
                <span class="m3r-tag-pin"></span>
                <span class="m3r-tag-name">${shortName}</span>
                <span class="m3r-tag-price">${priceTxt}</span>
               </div>`;

        return `
            <button type="button" class="m3r-shelf-item is-${spot.row}${it.sold ? " is-sold" : ""}${it.isOffer && !it.sold ? " is-offer" : ""}${tierCls}" data-slot="${it.slot}" style="left:${spot.left}%; bottom:${spot.bottom}%;" ${it.sold ? "disabled" : ""} aria-label="${fullLabel} ${it.cost} ${unit}">
                <span class="m3r-oot-cursor" aria-hidden="true"></span>
                ${badgePill}
                ${it.isOffer && !it.sold ? renderOfertaTentSvg() : ""}
                <div class="m3r-shelf-sprite">
                    <span class="m3r-contact-shadow"></span>
                    ${sparklesHtml}
                    ${it.sold ? `<span class="m3r-sold-plank">AGOTADO</span>` : renderM3RItemSvg(it.icon, { size: spot.size })}
                </div>
                ${tagHtml}
            </button>
        `;
    }).join("");

    // Merchant slot (right behind the wooden counter)
    const equipped = activeCtx.taqueroTemp ? "taquero" : (g.save.m3rEquippedOutfit || "default");
    const bellWrap = document.getElementById("m3r-bell-wrap");
    if (bellWrap) {
        const rerollCost = isRef ? null : getNextRerollCost(activeCtx.state);
        bellWrap.innerHTML = isRef
            ? `<div class="m3r-shelf-badge">VITRINA DE FLORES</div>`
            : `<button type="button" class="m3r-bell-btn" id="m3r-reroll-btn" ${rerollCost === null ? "disabled" : ""} title="Tocar timbre para renovar la estantería">
                <span class="m3r-bell-ico"></span>
                <span>${rerollCost === null ? "SIN CAMBIOS" : `TIMBRE · ${rerollCost} ORO`}</span>
               </button>`;
    }
    updatePortraitSlot(g);

    const outfitRow = document.getElementById("m3r-outfit-row");
    if (outfitRow) {
        outfitRow.innerHTML = g.save.m3rOutfits.map((oid) => {
            const meta = M3R_OUTFITS[oid];
            if (!meta) return "";
            return `<button type="button" class="m3r-outfit-chip${equipped === oid ? " is-on" : ""}" data-outfit="${oid}" title="${meta.name}">${meta.shortName}</button>`;
        }).join("");
        outfitRow.querySelectorAll(".m3r-outfit-chip").forEach((chip) => {
            chip.addEventListener("click", (e) => {
                e.stopPropagation();
                const oid = chip.dataset.outfit;
                if (!equipM3ROutfit(g.save, oid)) return;
                activeCtx.taqueroTemp = false;
                persistSave(g.save);
                g.audio?.beep?.(620, 0.045, "triangle", 0.03);
                setBanter(g, M3R_OUTFIT_REACTIONS[oid] || "¡Nuevo estilo!", { pitch: 560 });
                renderStall(g);
                if (!g.save.seenDialogues) g.save.seenDialogues = {};
                const seenKey = `m3r_outfit_${oid}`;
                if (activeCtx.saphyPresent && !g.save.seenDialogues[seenKey]) {
                    const reactLines = getOutfitReactionDialogue(oid, g.save);
                    if (reactLines?.length) {
                        g.save.seenDialogues[seenKey] = true;
                        persistSave(g.save);
                        if (oid === "glitch0417") {
                            closeM3RShop(g, { silent: true });
                            g.ui?.showVN?.(reactLines, "ALERTA // 04:17", null, { affinity: g.save.affinity || 0 });
                            return;
                        }
                        showSaphyCameo(g, { speaker: "SAPHYNIEL", text: reactLines[0].text });
                    }
                }
            });
        });
    }

    // Bind shelf item hover (OoT inspect label!) & purchase
    grid.querySelectorAll(".m3r-shelf-item[data-slot]").forEach((btn) => {
        const slotIdx = Number(btn.dataset.slot);
        const it = items.find((x) => x.slot === slotIdx);
        btn.addEventListener("pointerenter", () => {
            g.audio?.playSfx?.("ui_hover");
            if (!activeCtx) return;
            activeCtx.hoveredSlot = slotIdx;
            setInspectDisplay(it);
        });
        btn.addEventListener("pointerleave", () => {
            if (!activeCtx) return;
            activeCtx.hoveredSlot = null;
            setInspectDisplay(null);
        });
        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            if (!it || it.sold) return;
            if (isRef) {
                const res = purchaseRefugioItem(it, g.save);
                if (!res.ok) {
                    if (res.reason === "broke") setBanter(g, pickRandomLine(M3R_BROKE_LINES), { pitch: 310 });
                    return;
                }
                persistSave(g.save);
                g.audio?.playSfx?.(it.isMemory || it.isUnique || it.kind === "outfit" ? "seal" : "crystal");
                g.syncHUD?.(false);
                activeCtx.taqueroTemp = false;
                const msg = it.kind === "outfit"
                    ? (M3R_OUTFIT_REACTIONS[it.outfitId] || "¡Nuevo atuendo estrenado!")
                    : pickRandomLine(M3R_BUY_REACTIONS);
                setBanter(g, msg, { pitch: 600 });
                g.ui?.toast?.(`Obtenido: ${it.title}`);
                renderStall(g);
                if (!g.save.seenDialogues) g.save.seenDialogues = {};
                if ((it.isMemory || it.isUnique) && activeCtx.saphyPresent) {
                    showSaphyCameo(g, getSaphyShopCameo("buy_gift", { save: g.save }), { playVoice: true });
                } else if (it.kind === "outfit" && it.outfitId === "glitch0417" && activeCtx.saphyPresent && !g.save.seenDialogues.m3r_outfit_glitch0417) {
                    g.save.seenDialogues.m3r_outfit_glitch0417 = true;
                    persistSave(g.save);
                    closeM3RShop(g, { silent: true });
                    g.ui?.showVN?.(getOutfitReactionDialogue("glitch0417", g.save), "ALERTA // 04:17", null, { affinity: g.save.affinity || 0 });
                    return;
                } else if ((g.save.m3rFlowersSpent || 0) >= M3R_REFUGIO_FLOWER_THRESHOLD && activeCtx.saphyPresent && !g.save.seenDialogues.saphy_m3r_flower_spend) {
                    g.save.seenDialogues.saphy_m3r_flower_spend = true;
                    persistSave(g.save);
                    const lines = getRefugioFlowerSpendDialogue(g.save);
                    showSaphyCameo(g, { speaker: "SAPHYNIEL", text: lines[0].text });
                }
                return;
            }
            const res = purchaseBunkerItem(activeCtx.state, slotIdx, g.run, g.save);
            if (!res.ok) {
                if (res.reason === "broke") setBanter(g, pickRandomLine(M3R_BROKE_LINES), { pitch: 310 });
                else if (res.reason === "broke_flowers") setBanter(g, `También necesito ${res.flowerCost} Flores Lunares para soltar esa pieza especial, piloto.`, { pitch: 320 });
                return;
            }
            g.saveRunCheckpoint?.();
            persistSave(g.save);
            g.audio?.playSfx?.(res.item.isMemory || res.item.isUnique ? "seal" : "crystal");
            g.syncHUD?.(false);
            const bonusTxt = res.loyaltyBonus ? " ¡Bono de fidelidad: +2 Fichas M3R!" : " (+1 Ficha M3R)";
            setBanter(g, `${pickRandomLine(M3R_BUY_REACTIONS)}${res.loyaltyBonus ? " ¡Y otra por cliente frecuente!" : ""}`, { pitch: 600 });
            g.ui?.toast?.(`Comprado: ${res.item.title}${bonusTxt}`);
            renderStall(g);
            if ((res.item.isMemory || res.item.isUnique) && activeCtx.saphyPresent) {
                showSaphyCameo(g, getSaphyShopCameo("buy_gift", { save: g.save }), { playVoice: true });
            } else if (res.loyaltyBonus && activeCtx.saphyPresent) {
                showSaphyCameo(g, getSaphyShopCameo("loyalty", { save: g.save }));
            }
        });
    });

    document.getElementById("m3r-reroll-btn")?.addEventListener("click", (e) => {
        e.stopPropagation();
        const res = rerollBunkerStock(activeCtx.state, { run: g.run, save: g.save });
        if (!res.ok) {
            if (res.reason === "broke") setBanter(g, pickRandomLine(M3R_BROKE_LINES), { pitch: 310 });
            return;
        }
        g.audio?.playSfx?.("tvglitch");
        g.saveRunCheckpoint?.();
        persistSave(g.save);
        g.syncHUD?.(false);
        setBanter(g, pickRandomLine(M3R_REROLL_LINES), { pitch: 540 });
        renderStall(g);
        if (activeCtx.saphyPresent && activeCtx.state.rerollCount >= 2) {
            showSaphyCameo(g, getSaphyShopCameo("reroll_many", { save: g.save }));
        }
    });

    setInspectDisplay(null);
    updateGachaView(g);
}

function triggerGachaSpin(g, payWithToken) {
    if (!activeCtx || activeCtx.gachaSpinning) return;
    const isRef = activeCtx.mode === "refugio";
    if (payWithToken && (g.save.m3rTokens || 0) < 1) {
        setBanter(g, "No te quedan Fichas M3R. ¡Gana una comprando en el mostrador!", { pitch: 330 });
        return;
    }
    const cost = getNextGachaCost(activeCtx.state, activeCtx.mode);
    if (!payWithToken) {
        if (cost === null) return;
        const cur = isRef ? (g.save.flores || 0) : (g.run?.gold || 0);
        if (cur < cost) {
            setBanter(g, pickRandomLine(M3R_BROKE_LINES), { pitch: 310 });
            return;
        }
    }

    const res = spinM3RGachapon(activeCtx.mode, activeCtx.state, {
        run: g.run,
        save: g.save,
        zone: activeCtx.state.zone || g.roomState?.floor || 1,
        payWithToken
    });
    if (!res.ok) return;

    activeCtx.gachaSpinning = true;
    activeCtx.gachaShowDrop = false;
    activeCtx.gachaCapsuleCol = res.prize.color || "#ffe28a";
    activeCtx.lastPrize = null;
    updateGachaView(g);

    [0, 180, 360, 540].forEach((ms, i) => {
        setTimeout(() => g.audio?.beep?.(340 + i * 55, 0.04, "square", 0.025), ms);
    });

    clearTimeout(spinTimer);
    spinTimer = setTimeout(() => {
        if (!activeCtx) return;
        activeCtx.gachaSpinning = false;
        activeCtx.gachaShowDrop = true;
        activeCtx.lastPrize = res.prize;
        g.audio?.playSfx?.(res.prize.rarity === "jackpot" ? "seal" : (res.prize.rarity === "rare" ? "crystal" : "pickup"));
        g.saveRunCheckpoint?.();
        persistSave(g.save);
        g.syncHUD?.(false);
        const rKey = res.prize.kind === "nut_joke" ? "nut_joke" : res.prize.rarity;
        setBanter(g, M3R_GACHA_REACTIONS[rKey] || "¡Premio sorpresa!", { pitch: res.prize.rarity === "jackpot" ? 720 : 580 });
        g.ui?.toast?.(`Cápsula M3R: ${res.prize.finalTitle}`);
        renderStall(g);
        if (activeCtx.saphyPresent && res.prize.kind === "gift") {
            showSaphyCameo(g, getSaphyShopCameo("buy_gift", { save: g.save }), { playVoice: true });
        } else if (activeCtx.saphyPresent && res.prize.rarity === "jackpot") {
            showSaphyCameo(g, getSaphyShopCameo("gacha_jackpot", { save: g.save }));
        } else if (activeCtx.saphyPresent && res.prize.kind === "nut_joke") {
            showSaphyCameo(g, getSaphyShopCameo("gacha_nut", { save: g.save }));
        }
    }, 880);
}

export function closeM3RShop(g, { silent = false } = {}) {
    clearTimeout(spinTimer);
    clearTimeout(talkTimer);
    const m = document.getElementById("m3r-shop-modal");
    if (!m || m.classList.contains("hidden")) return;
    m.classList.add("hidden");
    m.setAttribute("aria-hidden", "true");
    const mode = activeCtx?.mode || "bunker";
    const zone = mode === "refugio" ? 0 : (activeCtx?.state?.zone || g.roomState?.floor || 1);
    activeCtx = null;
    if (silent) return;
    const bye = pickM3RFarewellLine({ mode, zone });
    if (bye?.voiceSrc && g?.audio?.enabled && typeof g.audio.playVoiceClip === "function") {
        try { g.audio.playVoiceClip(bye.voiceSrc, { volMult: 0.80, fallbackDurSec: 2.5, radioStatic: false }); } catch {}
    } else {
        g?.audio?.beep?.(440, 0.04, "triangle", 0.028);
    }
    if (bye?.text) g?.ui?.toast?.(`M3R: ${bye.text}`, 2200);
}

function bindM3RShopOnce(g) {
    if (bound) return;
    bound = true;
    document.getElementById("m3r-close-btn")?.addEventListener("click", () => closeM3RShop(g));
    document.getElementById("m3r-shop-modal")?.addEventListener("pointerdown", (e) => {
        if (e.button === 2 || e.target.id === "m3r-shop-modal") closeM3RShop(g);
    });
    document.getElementById("m3r-bay6-portrait-btn")?.addEventListener("click", (e) => {
        e.stopPropagation();
        setBanter(g, pickRandomLine(M3R_CHAT_POOL), { talkMs: 1100, pitch: 500 });
    });
    document.getElementById("m3r-gacha-token-btn")?.addEventListener("click", (e) => {
        e.stopPropagation();
        triggerGachaSpin(g, true);
    });
    document.getElementById("m3r-gacha-pay-btn")?.addEventListener("click", (e) => {
        e.stopPropagation();
        triggerGachaSpin(g, false);
    });
    window.addEventListener("keydown", (e) => {
        if (isM3RShopOpen() && e.code === "Escape") {
            e.preventDefault();
            closeM3RShop(g);
        }
    });
}

export function openM3RShop(g, { mode = "bunker", skipIntro = false, isFirstShopFollowup = false, roomId = null } = {}) {
    bindM3RShopOnce(g);
    ensureM3RSaveState(g.save);
    const saphyPresent = isSaphyPresentInShop(g, mode, roomId);

    if (mode === "bunker" && !skipIntro) {
        if (!g.save.seenDialogues) g.save.seenDialogues = {};
        if (!g.save.seenDialogues.first_shop) {
            g.save.seenDialogues.first_shop = true;
            persistSave(g.save);
            g.ui.showVN(
                getFirstShopMeetingLines(g.save, { saphyPresent }),
                "TIENDA // PRIMER CONTACTO",
                () => openM3RShop(g, { mode: "bunker", skipIntro: true, isFirstShopFollowup: true, roomId }),
                { inPerson: saphyPresent }
            );
            return;
        }
    }

    const ps = g.pasilloState || (g.pasilloState = {});
    let state;
    if (mode === "refugio") {
        if (!g._refugioM3RState || g._refugioM3RState.cycle !== (g.save.attempts || 0)) {
            g._refugioM3RState = { mode: "refugio", cycle: g.save.attempts || 0, gachaFlowerSpins: 0 };
        }
        state = g._refugioM3RState;
    } else {
        if (!ps.m3rShop) {
            ps.m3rShop = createBunkerShopState({
                run: g.run,
                save: g.save,
                zone: ps.floor || g.roomState?.floor || 1,
                shopMult: g.run?.pactShopMult || 1
            });
        }
        state = ps.m3rShop;
    }

    const zone = mode === "refugio" ? 0 : (state.zone || g.roomState?.floor || 1);
    const greetRoll = rollM3RGreeting(g.save, { mode, isFirstShopFollowup });
    let greetObj;
    let taqueroTemp = false;
    if (greetRoll.kind === "taquero") {
        greetObj = M3R_TAQUERO_GREETING;
        taqueroTemp = true;
        if (greetRoll.firstUnlock) {
            persistSave(g.save);
            g.ui?.toast?.("¡Atuendo secreto desbloqueado: Don M3R Taquero!", 3200);
        }
    } else {
        greetObj = pickM3RGreetingLine(g.save, { mode, zone, isFirstShopFollowup });
    }

    activeCtx = {
        mode,
        state,
        mood: "talk",
        lineSpeaker: "M3R",
        lineText: greetObj?.text || "¡Hola, piloto!",
        saphyPresent,
        hoverGiftNote: getSaphyShopCameo("hover_gift", { save: g.save })?.text || "",
        hoverOfferNote: getSaphyShopCameo("hover_offer", { save: g.save })?.text || "",
        hoveredSlot: null,
        taqueroTemp,
        gachaSpinning: false,
        gachaCapsuleCol: "#ffe28a",
        gachaShowDrop: false,
        lastPrize: null
    };

    const m = document.getElementById("m3r-shop-modal");
    if (!m) return;
    renderStall(g);
    m.classList.remove("hidden");
    m.setAttribute("aria-hidden", "false");
    playM3RLineAudio(g, greetObj, taqueroTemp ? 640 : 500);
    if (saphyPresent) {
        if (taqueroTemp) {
            showSaphyCameo(g, getSaphyShopCameo("taquero", { save: g.save }));
        } else if (mode === "bunker" && g.run && g.run.hp === 1 && g.run.hp < g.run.maxHp) {
            showSaphyCameo(g, getSaphyShopCameo("open_1hp", { save: g.save }));
        }
    }
    clearTimeout(talkTimer);
    talkTimer = setTimeout(() => {
        if (!activeCtx) return;
        activeCtx.mood = "idle";
        updatePortraitSlot(g);
    }, 950);
}
