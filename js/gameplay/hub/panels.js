// Refugio & Pasillo Choice Panels (Saphyniel Hub, Gifts, Upgrades Matrix, Boons & UNIDAD-M3R Shop)

import { persistSave, addInstability } from "../../core/save.js";
import { GIFT_CATALOG, buildPasilloShopStock } from "../../data/catalog.js";
import {
    getAvailableSeedVarieties, getTreeStageInfo,
    GREENHOUSE_TREE_OFFER_COST, GREENHOUSE_TREE_OFFER_XP
} from "../../data/flowers.js";
import { DESCENT_PACTS, computePactProfile, sanitizeActivePacts } from "../../data/pacts.js";
import { rollBoonChoices, applyBoonChoice } from "../../data/builds.js";
import { unlockNewAchievements } from "../../data/achievements.js";
import { iconHtml } from "../../ui/icons.js";
import { openUpgradesMatrix } from "../../ui/upgrades-menu.js";
import { openM3RShop } from "../../ui/m3r-shop-ui.js";
import { buildBoonPickerCard } from "../../ui/boon-picker-ui.js";
import { openSaphyConsole } from "../../ui/saphy-console-ui.js";
import { rebuildRefugioStations } from "./refugio.js";

export function openSaphynielPanel(g) {
    openSaphyConsole(g, null);
}

export function openGiftPickerPanel(g) {
    openSaphyConsole(g, "gifts");
}

export function openFlowersPanel(g) {
    openUpgradesMatrix(g, {
        onDoorUnlocked: () => rebuildRefugioStations(g)
    });
}

export function openSeedPickerPanel(g, plotIdx, onPickSeed) {
    const available = getAvailableSeedVarieties(g?.save);
    const cards = available.map(({ spec, count }) => ({
        tagHtml: `${iconHtml(spec.sprite || "seed")} ${spec.rarity || "SEMILLA"} · x${count}`,
        title: `Plantar ${spec.name}`,
        desc: `Sin regar: +${spec.baseYield} Flor(es) · Regada: +${spec.wateredYield} Flores. ${spec.wateredBonusLabel || spec.bonusLabel || ""}`,
        costHtml: `${iconHtml(spec.sprite || "seed")} PLANTAR`,
        onSelect: () => {
            g.ui.closePanel();
            onPickSeed?.(spec.id);
        }
    }));

    g.ui.openPanel({
        kicker: `${iconHtml("seed_luna")} INVERNADERO · MACETA #${(Number(plotIdx) || 0) + 1}`,
        title: "ELEGIR SEMILLA A PLANTAR",
        desc: "Cada variedad reacciona distinto al riego y nutre el Árbol de Flores.",
        cards
    });
}

export function openFlowerTreePanel(g, actions = {}) {
    const info = getTreeStageInfo(g?.save?.greenhouseTree?.xp || 0);
    const curAttempt = Number(g?.save?.attempts) || 0;
    const dewClaimed = (g?.save?.greenhouseTree?.lastClaimAttempt ?? -1) === curAttempt;
    const dryCount = (g?.save?.garden || []).filter((p) => p && p.stage >= 1 && p.stage < 3 && !p.watered).length;
    const canOffer = (g?.save?.flores || 0) >= GREENHOUSE_TREE_OFFER_COST;
    const bl = g?.save?.greenhouseBlessing;
    const blessingTxt = bl === "aurora"
        ? "Bendición activa: Rocío Aurora (+25 Oro inicial en tu próximo intento)."
        : (bl === "eclipse" ? "Bendición activa: Pulso Eclipse (+6s Escudo inicial en tu próximo intento)." : "Sin bendición de cosecha activa.");

    const cards = [];
    if (info.canIrrigateAll) {
        cards.push({
            cardClass: dryCount > 0 ? "is-synergy" : "",
            tagHtml: `${iconHtml("watering_can")} RIEGO CENTRAL`,
            title: "Rocío de la Fuente",
            desc: dryCount > 0
                ? `Abre las compuertas de los canales y riega ${dryCount} ${dryCount === 1 ? "maceta seca" : "macetas secas"} al instante.`
                : "Todas las macetas plantadas ya están regadas.",
            costHtml: dryCount > 0 ? `REGAR (${dryCount})` : "AL DÍA",
            disabled: dryCount === 0,
            onSelect: () => {
                actions.onIrrigateAll?.();
                openFlowerTreePanel(g, actions);
            }
        });
    }
    if (info.hasDailyDew) {
        cards.push({
            cardClass: !dewClaimed ? "is-synergy" : "",
            tagHtml: `${iconHtml("petal")} COSECHA DEL ÁRBOL`,
            title: info.dailyIncludesSeed ? "Rocío y Semilla del Relicario" : "Rocío Diario",
            desc: info.dailyIncludesSeed
                ? "Recoge +1 Pétalo Lunar y +1 Semilla (Luna/Aurora/Eclipse) una vez por intento."
                : "Recoge +1 Pétalo Lunar gratuito una vez por intento.",
            costHtml: dewClaimed ? "RECOGIDO" : "RECOGER",
            disabled: dewClaimed,
            onSelect: () => {
                actions.onClaimDew?.();
                openFlowerTreePanel(g, actions);
            }
        });
    }
    cards.push({
        tagHtml: `${iconHtml("flower_bundle")} OFRENDA`,
        title: `Nutrir el Árbol (+${GREENHOUSE_TREE_OFFER_XP} XP)`,
        desc: info.nextStage
            ? `Acelera el crecimiento hacia Nv.${info.nextStage.level}: ${info.nextStage.name} (${info.xp}/${info.nextXp} XP).`
            : "El Árbol ha alcanzado su floración sagrada máxima.",
        costHtml: `${iconHtml("flower_simple")} ${GREENHOUSE_TREE_OFFER_COST} FLORES`,
        disabled: !canOffer,
        onSelect: () => {
            actions.onOffer?.();
            openFlowerTreePanel(g, actions);
        }
    });

    const progLbl = info.nextStage ? `${info.xp}/${info.nextXp} XP → Nv.${info.nextStage.level} ${info.nextStage.name}` : `${info.xp} XP · FLORACIÓN MÁXIMA`;
    g.ui.openPanel({
        kicker: `${iconHtml("tree")} INVERNADERO LUNAR · NV.${info.level}`,
        title: `ÁRBOL DE FLORES — ${info.name.toUpperCase()}`,
        desc: `${info.desc} (${progLbl}). ${info.perk}. ${blessingTxt}`,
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

export function openBoonPicker(g, onDone = null, opts = {}) {
    const source = opts?.source || "any";
    const equippedSkill = g.getEquippedSkill?.() || g.save?.equippedSkill || null;
    const picks = rollBoonChoices(g.run, g.save?.equippedWeapon || "pulse", 3, Math.random, equippedSkill, source);
    const metaBySource = {
        saphy: {
            kicker: `${iconHtml("saphy")} BENDICIÓN DE SAPHYNIEL`,
            title: "ELIGE UNA BENDICIÓN",
            desc: "Combina 5 familias para forjar Dúos de sinergia."
        },
        lunar: {
            kicker: `${iconHtml("boon")} CONSTELACIÓN LUNAR`,
            title: "ELIGE UN NODO LUNAR",
            desc: "Avanza la constelación de 5 nodos de tu habilidad equipada (Inicio → Rama → Núcleo → Cumbre)."
        },
        module: {
            kicker: `${iconHtml("railgun")} ARCA DE MÓDULOS`,
            title: "ELIGE UN MÓDULO DE ARMA",
            desc: "Equipa 1 Aspecto (A/B) y hasta 2 Módulos combinables para tu arma actual."
        },
        any: {
            kicker: `${iconHtml("boon")} CALIBRACIÓN DE BUILD`,
            title: "ELIGE UNA MEJORA",
            desc: "Combina familias para desbloquear Dúos, evoluciona tu arma o avanza tu constelación lunar."
        }
    };
    const head = metaBySource[source] || metaBySource.any;
    g.ui.openPanel({
        kicker: head.kicker,
        title: head.title,
        desc: head.desc,
        allowClose: false,
        headerAction: {
            label: "CÓDICE",
            icon: "news",
            onClick: () => g.openBuildCodex?.(source === "module" ? "weapons" : (source === "lunar" ? "skills" : "synergies"))
        },
        cards: picks.map((b) => {
            const card = buildBoonPickerCard(b, g.run);
            return {
                cardClass: card.cardClass,
                bodyHtml: card.bodyHtml,
                tagHtml: card.tagHtml,
                title: card.title,
                desc: card.desc,
                onSelect: () => {
                    applyBoonChoice(g.run, g.save, b);
                    if (b.kind === "synergy" || b.kind === "hammer" || b.kind === "module" || b.kind === "lunar") {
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
            };
        })
    });
}

export function openShopPanel(g, skipIntro = false, opts = {}) {
    openM3RShop(g, { mode: "bunker", skipIntro, ...opts });
}
