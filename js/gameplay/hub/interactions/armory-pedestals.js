// Armory Pedestals & Prototype Slot Interactions (100% DOM-free)

import { persistSave } from "../../../core/save.js";
import { WEAPONS_REGISTRY, SKILLS_REGISTRY, canUnlockWeaponInZone } from "../../../data/catalog.js";
import { unlockNewAchievements } from "../../../data/achievements.js";
import { rebuildRefugioStations } from "../refugio.js";
import { getZoneBestiaryProgress, getBestiaryEntryState } from "../../bestiary-room.js";
import { ENEMY_REGISTRY } from "../../../data/enemies-config.js";

export function tryInteractArmoryPedestal(g, st) {
    if (st.propKind === "armory_trophy") {
        const zp = getZoneBestiaryProgress(g.save, st.zone || 1);
        g.audio?.playSfx?.(zp.complete ? "crystal" : "holo_select");
        if (zp.complete) g.r2d?.spawnRing?.(st.x, st.y, st.accent || "#ffe88e", 66);
        const missingTxt = zp.missing.map((m) => {
            const name = getBestiaryEntryState(g.save, m.kind) === "unseen"
                ? "???"
                : (ENEMY_REGISTRY[m.kind]?.name || m.kind);
            return m.state === "seen" ? `${name} (visto)` : name;
        }).join(", ");
        const body = zp.complete
            ? `Placa consagrada al 100% en la Armería del Relicario. Registraste y derrotaste los ${zp.total} especímenes de ${zp.name} (${zp.totalKills} bajas acumuladas).${zp.sealedNote ? ` ${zp.sealedNote}` : ""}`
            : `Progreso de ${zp.name}: ${zp.defeated}/${zp.total} registros derrotados (${zp.seen}/${zp.total} avistados). Pendientes: ${missingTxt}.${zp.sealedNote ? ` ${zp.sealedNote}` : ""}`;
        g.ui?.showVN?.([{
            speaker: "OBSERVACIÓN",
            portrait: "none",
            meta: `ARMERÍA // ${zp.code} (${zp.complete ? "100%" : `${zp.defeated}/${zp.total}`})`,
            text: body
        }], `TROFEO // ${zp.name}`);
        return true;
    }
    if (st.mysterySlot) {
        g.audio?.beep?.(260, 0.05, "triangle", 0.025);
        g.ui.showVN([{
            speaker: "OBSERVACIÓN",
            portrait: "none",
            meta: "ARMERÍA // RANURA RESERVADA",
            text: "Ranura reservada para un prototipo futuro. Aún no está disponible en la estación."
        }], "ARMERÍA // PROTOTIPO");
        return true;
    }
    if (st.weaponId) {
        interactWeaponPedestal(g, st.weaponId, st);
        return true;
    }
    if (st.skillId) {
        interactSkillPedestal(g, st.skillId, st);
        return true;
    }
    return false;
}

function interactSkillPedestal(g, skillId, st) {
    const sk = SKILLS_REGISTRY[skillId];
    if (!sk) return;
    if (!Array.isArray(g.save.unlockedSkills)) g.save.unlockedSkills = [];
    if (!g.save.skillParts) g.save.skillParts = { shield: 0, flare: 0, emp: 0, chrono: 0 };

    if (g.save.unlockedSkills.includes(skillId)) {
        g.save.equippedSkill = skillId;
        persistSave(g.save);
        g.audio.playSfx("crystal");
        g.r2d.spawnRing(st.x, st.y, "#e5c158", 56);
        rebuildRefugioStations(g);
        g.syncHUD(false);
        g.syncMobileButtons();
        g.ui.toast(`Habilidad equipada: ${sk.name}`);
        return;
    }

    if (sk.unlockMode === "parts") {
        const cur = g.save.skillParts[sk.partKey] || 0;
        const req = sk.partsReq || 3;
        if (cur >= req) {
            g.openConfirmModal({
                kicker: "ARMERÍA // ENSAMBLAR MÓDULO",
                title: `¿ENSAMBLAR ${sk.name.toUpperCase()}?`,
                desc: `${sk.desc} Utilizará tus ${req}× ${sk.partName}.`,
                okLabel: "ENSAMBLAR Y EQUIPAR",
                onConfirm: () => {
                    g.save.unlockedSkills.push(skillId);
                    g.save.equippedSkill = skillId;
                    persistSave(g.save);
                    g.audio.playSfx("seal");
                    g.r2d.addFlash(0.28, "156, 230, 242");
                    g.r2d.spawnRing(st.x, st.y, "#e5c158", 82);
                    g.r2d.spawnParticles(st.x, st.y, "#9ce6f2", 20, 180);
                    rebuildRefugioStations(g);
                    g.syncHUD(false);
                    g.syncMobileButtons();
                    g.ui.toast(`¡${sk.name} ensamblada y equipada!`);
                }
            });
            return;
        }
        g.audio.beep(210, 0.06, "square", 0.03);
        const zInfo = sk.zoneExclusive > 1 ? ` (exclusivas de la Zona ${sk.zoneExclusive})` : " (se obtienen en cofres y minijefes de la Zona 1)";
        g.ui.toast(`Faltan piezas: ${cur}/${req} ${sk.partName}${zInfo}`);
        return;
    }

    g.audio.beep(210, 0.06, "square", 0.03);
    g.ui.toast(sk.unlockHint || "Se desbloquea avanzando en la Zona 1");
}

function interactWeaponPedestal(g, weaponId, st) {
    const wep = WEAPONS_REGISTRY[weaponId];
    if (!wep) return;
    if (!Array.isArray(g.save.unlockedWeapons)) g.save.unlockedWeapons = ["pulse"];
    const owned = wep.unlockedByDefault || g.save.unlockedWeapons.includes(weaponId);

    if (owned) {
        g.save.equippedWeapon = weaponId;
        persistSave(g.save);
        g.audio.playSfx("crystal");
        g.r2d.spawnRing(st.x, st.y, "#e5c158", 56);
        g.r2d.spawnParticles(st.x, st.y, "#e5c158", 12, 145);
        rebuildRefugioStations(g);
        g.syncHUD(false);
        g.ui.toast(`Arma equipada: ${wep.name}`);
        return;
    }

    if (wep.specialUnlock) {
        g.audio?.playSfx?.("ui_error");
        const slotDesc = wep.id === "saphyros"
            ? "un alineador óptico de fase"
            : "un armamento sellado";
        g.ui?.showVN?.([{
            speaker: "OBSERVACIÓN",
            portrait: "none",
            meta: `ARMERÍA // ${wep.name.toUpperCase()}`,
            text: `Un pedestal sellado para ${slotDesc}. Pista de desbloqueo: ${wep.unlockHint || "requiere una reliquia única."}`
        }], `ARMERÍA // ${wep.name.toUpperCase()}`);
        return;
    }

    const zoneGate = canUnlockWeaponInZone(wep, g.save);
    if (!zoneGate.allowed) {
        g.audio.playSfx?.("ui_error");
        g.ui.toast(zoneGate.hint || `Arma exclusiva de Zona ${zoneGate.reqZone}`);
        return;
    }

    if (g.save.flores < wep.flowerCost) {
        g.audio.beep(220, 0.07, "square", 0.03);
        g.ui.toast(`Necesitas ${wep.flowerCost} Flores para activar ${wep.name} (tienes ${g.save.flores})`);
        return;
    }

    g.openConfirmModal({
        kicker: "ARMERÍA // ACTIVAR MÓDULO",
        title: `¿DESBLOQUEAR ${wep.name.toUpperCase()}?`,
        desc: `${wep.desc} Coste: ${wep.flowerCost} Flores Lunares.`,
        okLabel: `ACTIVAR (${wep.flowerCost} FLORES)`,
        onConfirm: () => {
            g.save.flores -= wep.flowerCost;
            g.save.unlockedWeapons.push(weaponId);
            g.save.equippedWeapon = weaponId;
            g.save.stats.flowersGiven = (g.save.stats.flowersGiven || 0) + wep.flowerCost;
            persistSave(g.save);
            if (unlockNewAchievements(g.save, g.run, g.events).length > 0) persistSave(g.save);
            g.audio.playSfx("weapon_unlock");
            g.r2d.spawnRing(st.x, st.y, "#e5c158", 74);
            g.r2d.spawnParticles(st.x, st.y, "#9ce6f2", 18, 175);
            rebuildRefugioStations(g);
            g.syncHUD(false);
            g.ui.toast(`¡${wep.name} desbloqueada y equipada!`);
        }
    });
}
