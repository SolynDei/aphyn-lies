// Refugio & Pasillo Choice Panels (Saphyniel Hub, Gifts, Upgrades Matrix, Boons & UNIDAD-M3R Shop)

import { persistSave, addInstability } from "../../core/save.js";
import { GIFT_CATALOG, buildPasilloShopStock } from "../../data/catalog.js";
import { getAvailableSeedVarieties } from "../../data/flowers.js";
import { DESCENT_PACTS, computePactProfile, sanitizeActivePacts } from "../../data/pacts.js";
import { rollBoonChoices, applyBoonChoice } from "../../data/builds.js";
import { unlockNewAchievements } from "../../data/achievements.js";
import { iconHtml } from "../../ui/icons.js";
import { openUpgradesMatrix } from "../../ui/upgrades-menu.js";
import { getRefugioHubGreeting, resolveRefugioDialogue, getRefugioNotification } from "../../dialogue/refugio.js";
import { getGiftReactionScene } from "../../dialogue/reactions/gifts.js";
import {
    getFirstShopMeetingLines, getShopIntroLines, getShopReturnLines,
    getShopBrokeLines, getShopPurchaseLines
} from "../../dialogue/shop.js";
import { rebuildRefugioStations, refreshRefugioNotif } from "./refugio.js";
import { getRealityNodeAGiftBanter } from "../../dialogue/story/reality.js";

export function openSaphynielPanel(g) {
    const giftCount = g.save.gifts.length;
    const bribeText = g.save.bribeActive ? "Ofrecer 3 Flores (Soborno activo)" : `Ofrecer 3 Flores (${g.save.flores}/3)`;
    const greet = getRefugioHubGreeting(g.save);
    const notif = getRefugioNotification(g.save);
    const talkLabel = notif ? `Hablar con Saphyniel [${notif.badge}]` : "Hablar con Saphyniel";

    g.ui.showVN([{
        speaker: "SAPHYNIEL",
        portrait: greet.portrait,
        text: greet.text,
        choices: [
            {
                label: talkLabel,
                onPick: () => setTimeout(() => {
                    const ev = resolveRefugioDialogue(g.save, true, (pts) => g.notifyInstability(pts));
                    if (ev?.lines?.length) {
                        g.ui.showVN(ev.lines, ev.meta || "SAPHYNIEL // ENLACE", () => refreshRefugioNotif(g), { affinity: g.save.affinity || 0 });
                    }
                }, 10)
            },
            {
                label: bribeText,
                onPick: () => {
                    if (g.save.bribeActive) {
                        setTimeout(() => g.ui.showVN([{ speaker: "SAPHYNIEL", portrait: "smug", text: "Ya tenemos un trato activo para tu próximo descenso. No seas impaciente." }], "SOBORNO ACTIVO"), 10);
                        return;
                    }
                    if (g.save.flores < 3) {
                        setTimeout(() => g.ui.showVN([{ speaker: "SAPHYNIEL", portrait: "deadpan", text: "¿Sin 3 Flores? Cultiva algunas en el Invernadero o tráemelas del Búnker primero." }], "FLORES INSUFICIENTES"), 10);
                        return;
                    }
                    g.save.flores -= 3; g.save.bribeActive = true;
                    g.save.stats.flowersGiven = (g.save.stats.flowersGiven || 0) + 3;
                    persistSave(g.save); g.syncHUD(); g.audio.playSfx("crystal");
                    setTimeout(() => g.ui.showVN([{ speaker: "SAPHYNIEL", portrait: "excited", text: "Hmm... qué aroma tan dulce tienen estas Flores. Trato hecho: empezarás tu siguiente descenso con +25% de daño." }], "SOBORNO ACEPTADO", () => refreshRefugioNotif(g)), 10);
                }
            },
            {
                label: `Regalar un Obsequio (${giftCount})`,
                onPick: () => {
                    if (giftCount <= 0) {
                        setTimeout(() => g.ui.showVN([{ speaker: "SAPHYNIEL", portrait: "confused", text: "¿Con las manos vacías? Si encuentras alguna reliquia en el Búnker, vuelve a llamarme." }], "SIN OBSEQUIOS"), 10);
                    } else setTimeout(() => openGiftPickerPanel(g), 10);
                }
            },
            { label: "Olvídalo...", onPick: () => {} }
        ]
    }], "REFUGIO // ENLACE ACTIVO", null, { affinity: g.save.affinity || 0 });
}

export function openGiftPickerPanel(g) {
    const giftCounts = {};
    g.save.gifts.forEach((id) => { giftCounts[id] = (giftCounts[id] || 0) + 1; });
    const cards = [];
    Object.entries(giftCounts).forEach(([id, count]) => {
        const gift = GIFT_CATALOG[id];
        if (!gift) return;
        cards.push({
            tagHtml: `${iconHtml("gift")} RELIQUIA (x${count})`,
            title: `Regalar ${gift.name}`, desc: gift.desc,
            costHtml: `${iconHtml("gift")} ENTREGAR`,
            onSelect: () => {
                const idx = g.save.gifts.indexOf(id);
                if (idx >= 0) g.save.gifts.splice(idx, 1);
                const scene = getGiftReactionScene(id, gift, g.save);
                g.save.affinity += gift.hearts;
                if (!g.save.stats.giftsGiven) g.save.stats.giftsGiven = {};
                g.save.stats.giftsGiven[id] = true;
                const instDelta = addInstability(g.save, gift.instability || 8);
                persistSave(g.save); g.syncHUD(); g.ui.closePanel(); g.audio.playSfx("seal");
                if (unlockNewAchievements(g.save, g.run, g.events).length > 0) persistSave(g.save);
                if (instDelta > 0) g.notifyInstability(instDelta);
                else g.notifyBondShift();
                g.ui.showVN(scene.lines, scene.meta || "RELIQUIA ENTREGADA", () => refreshRefugioNotif(g), { affinity: g.save.affinity || 0 });
            }
        });
    });
    g.ui.openPanel({
        kicker: `${iconHtml("gift")} ELEGIR OBSEQUIO`,
        title: "ENTREGAR RELIQUIA", desc: "Selecciona qué Obsequio quieres enviar por la escotilla.", cards
    });
}

export function openFlowersPanel(g) {
    openUpgradesMatrix(g, {
        onDoorUnlocked: () => rebuildRefugioStations(g)
    });
}

export function openSeedPickerPanel(g, plotIdx, onPickSeed) {
    const available = getAvailableSeedVarieties(g?.save);
    const cards = available.map(({ spec, count }) => ({
        tagHtml: `${iconHtml("seed")} SEMILLA (x${count})`,
        title: `Plantar ${spec.name}`,
        desc: `Cosecha base: +${spec.baseYield} Flor(es) · Regada: +${spec.wateredYield} Flor(es).`,
        costHtml: `${iconHtml("seed")} PLANTAR`,
        onSelect: () => {
            g.ui.closePanel();
            onPickSeed?.(spec.id);
        }
    }));

    g.ui.openPanel({
        kicker: `${iconHtml("seed")} INVERNADERO · MACETA #${(Number(plotIdx) || 0) + 1}`,
        title: "ELEGIR SEMILLA A PLANTAR",
        desc: "Selecciona qué variedad quieres cultivar en esta maceta.",
        cards
    });
}

export function openPactAltarPanel(g) {
    if (!g?.save) return;
    if (!Array.isArray(g.save.activePacts)) g.save.activePacts = [];
    const activeSet = new Set(sanitizeActivePacts(g.save.activePacts));
    const prof = computePactProfile(g.save);
    const bonusPct = Math.round((prof.rewardMult - 1) * 100);

    const cards = DESCENT_PACTS.map((p) => {
        const isOn = activeSet.has(p.id);
        return {
            cardClass: isOn ? "is-synergy" : "",
            tagHtml: `${iconHtml("crown")} ${p.tag}`,
            title: `${p.name}${isOn ? " [ACTIVO]" : ""}`,
            desc: p.desc,
            costHtml: isOn ? "ACTIVO · CLIC PARA QUITAR" : `ACTIVAR (+${p.heat} CALOR)`,
            onSelect: () => {
                const cur = new Set(sanitizeActivePacts(g.save.activePacts));
                const turningOn = !cur.has(p.id);
                if (turningOn) cur.add(p.id);
                else cur.delete(p.id);
                g.save.activePacts = [...cur];
                persistSave(g.save);
                g.audio?.playSfx?.("pact_toggle", { active: turningOn });
                rebuildRefugioStations(g);
                g.syncHUD?.(false);
                openPactAltarPanel(g);
            }
        };
    });

    cards.push({
        tagHtml: `${iconHtml("restart")} REINICIAR`,
        title: "Restablecer Pactos (Calor 0)",
        desc: "Desactiva todos los Pactos de Descenso y restaura la dificultad estándar.",
        costHtml: prof.heat > 0 ? `DESACTIVAR (${prof.activeIds.length})` : "SIN PACTOS ACTIVOS",
        disabled: prof.heat <= 0,
        onSelect: () => {
            g.save.activePacts = [];
            persistSave(g.save);
            g.audio?.playSfx?.("pact_toggle", { active: false });
            rebuildRefugioStations(g);
            g.syncHUD?.(false);
            openPactAltarPanel(g);
        }
    });

    g.ui.openPanel({
        kicker: `${iconHtml("crown")} ALTAR DE PACTOS · CALOR ${prof.heat}`,
        title: `PACTOS DE DESCENSO (+${bonusPct}% RECOMPENSAS)`,
        desc: `Calor activo: ${prof.heat} · Multiplicador de Oro y Flores en incursiones: ×${prof.rewardMult.toFixed(2)}.`,
        cards
    });
}

export function openBoonPicker(g, onDone = null) {
    const equippedSkill = g.getEquippedSkill?.() || g.save?.equippedSkill || null;
    const picks = rollBoonChoices(g.run, g.save?.equippedWeapon || "pulse", 3, Math.random, equippedSkill);
    g.ui.openPanel({
        kicker: `${iconHtml("boon")} CALIBRACIÓN DE BUILD`,
        title: "ELIGE UNA MEJORA",
        desc: "Combina familias para desbloquear Sinergias, evoluciona tu arma o potencia tu habilidad lunar.",
        allowClose: false,
        headerAction: {
            label: "CÓDICE",
            icon: "news",
            onClick: () => g.openBuildCodex?.("synergies")
        },
        cards: picks.map((b) => ({
            cardClass: b.cardClass || "",
            tagHtml: `${iconHtml("boon")} ${b.tag}`,
            title: b.title,
            desc: b.desc,
            onSelect: () => {
                applyBoonChoice(g.run, g.save, b);
                if (b.kind === "synergy" || b.kind === "hammer" || b.kind === "lunar") {
                    const sfxKey = b.kind === "synergy" ? "rarity_synergy" : (b.kind === "lunar" ? "rarity_lunar" : "rarity_epic");
                    const flashRgb = b.kind === "synergy" ? "255, 226, 138" : (b.kind === "lunar" ? "156, 230, 242" : "255, 179, 107");
                    g.audio.playSfx?.(sfxKey);
                    g.r2d?.addFlash?.(0.16, flashRgb);
                    if (g.save) {
                        if (!g.save.stats) g.save.stats = {};
                        g.save.stats.synergiesForged = (g.save.stats.synergiesForged || 0) + 1;
                    }
                    g.events?.emit?.("build:celebrate", {
                        kind: b.kind,
                        tag: b.tag,
                        title: b.title,
                        color: b.rarity?.color || "#ffe28a"
                    });
                } else if (b.rarity?.id === "epic") {
                    g.audio.playSfx?.("rarity_epic");
                } else if (b.rarity?.id === "rare") {
                    g.audio.beep(587, 0.12, "triangle", 0.05);
                }
                persistSave(g.save); g.syncHUD(); g.ui.closePanel();
                if (unlockNewAchievements(g.save, g.run, g.events).length > 0) persistSave(g.save);
                onDone?.();
                g.ui.toast(`${b.rarity?.label || "MEJORA"}: ${b.title}`);
            }
        }))
    });
}

export function openShopPanel(g, skipIntro = false) {
    const ps = g.pasilloState;
    if (!ps.shopStock) ps.shopStock = buildPasilloShopStock(g.run?.pactShopMult || 1);
    const stock = ps.shopStock;
    const goldNow = g.run?.gold || 0;
    const hasRemaining = stock.some((it) => !it.sold);

    const choices = stock.map((item) => ({
        label: item.sold ? `${item.title} — [AGOTADO]` : `${item.title} (${item.cost} Oro)`,
        onPick: () => {
            if (item.sold) { setTimeout(() => openShopPanel(g, true), 10); return; }
            if (g.run.gold < item.cost) {
                const brokeLines = getShopBrokeLines(g.run.gold, item.cost, ps.shopBrokeCommented, g.save);
                ps.shopBrokeCommented = true;
                setTimeout(() => g.ui.showVN(brokeLines, `TIENDA // ${g.run.gold} ORO`, () => openShopPanel(g, true), { inPerson: true }), 10);
                return;
            }
            g.run.gold -= item.cost; item.sold = true;
            item.apply(g.run, g.save);
            g.save.stats.shopBuys = (g.save.stats.shopBuys || 0) + 1;
            g.saveRunCheckpoint(); persistSave(g.save);
            g.audio.playSfx(item.isGift ? "seal" : "crystal");
            g.syncHUD(false); g.ui.toast(`Comprado: ${item.title}`);

            const anyLeft = stock.some((it) => !it.sold);
            const purchaseLines = [...getShopPurchaseLines(item)];
            if (item.isGift && ps.isRealityHub && ps.intermission === 1 && ps.hasSaphy) {
                purchaseLines.push(...getRealityNodeAGiftBanter());
            }
            setTimeout(() => g.ui.showVN(
                purchaseLines,
                `COMPRA // ${g.run.gold} ORO`,
                anyLeft ? () => openShopPanel(g, true) : null,
                { inPerson: true }
            ), 10);
        }
    }));
    choices.push({ label: hasRemaining ? "Solo miraba, gracias..." : "Salir de la tienda", onPick: () => {} });

    if (skipIntro || ps.shopGreeted) {
        g.ui.showVN(getShopReturnLines(goldNow, hasRemaining, choices), `UNIDAD-M3R // ${goldNow} ORO`, null, { inPerson: true });
        return;
    }
    ps.shopGreeted = true;
    if (!g.save.seenDialogues) g.save.seenDialogues = {};
    if (!g.save.seenDialogues.first_shop) {
        g.save.seenDialogues.first_shop = true;
        persistSave(g.save);
        g.ui.showVN(
            getFirstShopMeetingLines(g.save),
            "TIENDA // PRIMER CONTACTO",
            () => openShopPanel(g, true),
            { inPerson: true }
        );
        return;
    }
    g.ui.showVN(getShopIntroLines(goldNow, choices, g.save), `UNIDAD-M3R // ${goldNow} ORO`, null, { inPerson: true });
}
