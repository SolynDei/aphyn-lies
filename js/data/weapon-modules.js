// Pure DOM-free Combinable Weapon Aspects (A/B/C = 21) & Modules (6 per weapon = 42 total; equip 1 Aspect + up to 2 Modules)

import { WEAPON_TREES } from "./builds-core-trees.js";
import { getEffectiveMaxWeaponModules } from "./rare-relics.js";

export const MAX_WEAPON_MODULES = 2;

export const WEAPON_ASPECTS = WEAPON_TREES;

export const WEAPON_MODULES = {
    pulse: [
        { id: "pm_capacitor", weaponId: "pulse", title: "Capacitor Doble", tag: "MÓDULO · PULSO", desc: "+15% daño de pulso y +1 perforación.", badges: ["+15% DAÑO", "+1 PERF."], mods: { dmgMult: 0.15, pierce: 1 } },
        { id: "pm_barrel", weaponId: "pulse", title: "Cañón Fino", tag: "MÓDULO · PULSO", desc: "+18% vel. de proyectil y +12% probabilidad de crítico.", badges: ["+18% VEL.", "+12% CRÍT."], mods: { projSpeedMult: 0.18, critChance: 0.12 } },
        { id: "pm_feeder", weaponId: "pulse", title: "Alimentador Ágil", tag: "MÓDULO · PULSO", desc: "+20% cadencia y dispersión más cerrada.", badges: ["+20% CAD.", "-DISP."], mods: { fireRatePct: 0.20, spreadMult: 0.85 } },
        { id: "pm_prism", weaponId: "pulse", title: "Prisma Corto", tag: "MÓDULO · PULSO", desc: "+1 proyectil adicional y +8% daño.", badges: ["+1 PROY.", "+8% DAÑO"], mods: { pellets: 1, dmgMult: 0.08 } },
        { id: "pm_stabilizer", weaponId: "pulse", title: "Estabilizador", tag: "MÓDULO · PULSO", desc: "-30% dispersión y +16% vel. de proyectil.", badges: ["-30% DISP.", "+16% VEL."], mods: { spreadMult: 0.70, projSpeedMult: 0.16 } },
        { id: "pm_overcharge", weaponId: "pulse", title: "Sobrecarga Viva", tag: "MÓDULO · PULSO", desc: "+18% daño y +10% empuje.", badges: ["+18% DAÑO", "+10% EMPUJE"], mods: { dmgMult: 0.18, knockbackMult: 0.10 } }
    ],
    shotgun: [
        { id: "sm_choke", weaponId: "shotgun", title: "Estrangulador", tag: "MÓDULO · ESCOPETA", desc: "-32% dispersión y +16% daño por perdigón.", badges: ["-32% DISP.", "+16% DAÑO"], mods: { spreadMult: 0.68, dmgMult: 0.16 } },
        { id: "sm_flechette", weaponId: "shotgun", title: "Flechas Zafiro", tag: "MÓDULO · ESCOPETA", desc: "+2 perdigones y +1 perforación.", badges: ["+2 PROY.", "+1 PERF."], mods: { pellets: 2, pierce: 1 } },
        { id: "sm_ejector", weaponId: "shotgun", title: "Expulsor Rápido", tag: "MÓDULO · ESCOPETA", desc: "+22% cadencia y +15% empuje.", badges: ["+22% CAD.", "+15% EMPUJE"], mods: { fireRatePct: 0.22, knockbackMult: 0.15 } },
        { id: "sm_mag", weaponId: "shotgun", title: "Cartucho Pesado", tag: "MÓDULO · ESCOPETA", desc: "+22% daño y +20% empuje.", badges: ["+22% DAÑO", "+20% EMPUJE"], mods: { dmgMult: 0.22, knockbackMult: 0.20 } },
        { id: "sm_saw", weaponId: "shotgun", title: "Recortada Relicario", tag: "MÓDULO · ESCOPETA", desc: "+3 perdigones y +14% cadencia.", badges: ["+3 PROY.", "+14% CAD."], mods: { pellets: 3, fireRatePct: 0.14 } },
        { id: "sm_baffle", weaponId: "shotgun", title: "Deflector Frío", tag: "MÓDULO · ESCOPETA", desc: "+20% vel. de perdigón y +10% crítico.", badges: ["+20% VEL.", "+10% CRÍT."], mods: { projSpeedMult: 0.20, critChance: 0.10 } }
    ],
    lance: [
        { id: "lm_barb", weaponId: "lance", title: "Púa Dentada", tag: "MÓDULO · LANZA", desc: "+25% acumulación de Hemorragia y +12% daño.", badges: ["+25% HEMORR.", "+12% DAÑO"], mods: { bleedMult: 0.25, dmgMult: 0.12 } },
        { id: "lm_shaft", weaponId: "lance", title: "Asta Lunar", tag: "MÓDULO · LANZA", desc: "+20% vel. de proyectil y +1 perforación.", badges: ["+20% VEL.", "+1 PERF."], mods: { projSpeedMult: 0.20, pierce: 1 } },
        { id: "lm_cinder", weaponId: "lance", title: "Núcleo Ígneo", tag: "MÓDULO · LANZA", desc: "+25% radio de explosión y +8% daño.", badges: ["+25% RADIO", "+8% DAÑO"], mods: { blastMult: 0.25, dmgMult: 0.08 } },
        { id: "lm_fluke", weaponId: "lance", title: "Punta Gemela", tag: "MÓDULO · LANZA", desc: "+2 perforación y +18% Hemorragia.", badges: ["+2 PERF.", "+18% HEMORR."], mods: { pierce: 2, bleedMult: 0.18 } },
        { id: "lm_anchor", weaponId: "lance", title: "Lastre de Sangre", tag: "MÓDULO · LANZA", desc: "+20% daño y +25% empuje.", badges: ["+20% DAÑO", "+25% EMPUJE"], mods: { dmgMult: 0.20, knockbackMult: 0.25 } },
        { id: "lm_quiver", weaponId: "lance", title: "Riel Ágil", tag: "MÓDULO · LANZA", desc: "+18% cadencia y +15% radio de explosión.", badges: ["+18% CAD.", "+15% RADIO"], mods: { fireRatePct: 0.18, blastMult: 0.15 } }
    ],
    katana: [
        { id: "km_edge", weaponId: "katana", title: "Filo Relicario", tag: "MÓDULO · CONTRATO", desc: "+20% daño de tajo y +10% crítico.", badges: ["+20% DAÑO", "+10% CRÍT."], mods: { dmgMult: 0.20, critChance: 0.10 } },
        { id: "km_reach", weaponId: "katana", title: "Guardia Larga", tag: "MÓDULO · CONTRATO", desc: "+18% alcance de corte y +12% cadencia.", badges: ["+18% ALCANCE", "+12% CAD."], mods: { rangeMult: 0.18, fireRatePct: 0.12 } },
        { id: "km_ward", weaponId: "katana", title: "Sello de Rebote", tag: "MÓDULO · CONTRATO", desc: "+15% empuje y +1 perforación en onda.", badges: ["+15% EMPUJE", "+1 PERF."], mods: { knockbackMult: 0.15, pierce: 1 } },
        { id: "km_pommel", weaponId: "katana", title: "Pomo Contrapeso", tag: "MÓDULO · CONTRATO", desc: "+22% cadencia y +8% daño.", badges: ["+22% CAD.", "+8% DAÑO"], mods: { fireRatePct: 0.22, dmgMult: 0.08 } },
        { id: "km_scabbard", weaponId: "katana", title: "Vaina Resonante", tag: "MÓDULO · CONTRATO", desc: "+24% alcance y +10% crítico.", badges: ["+24% ALCANCE", "+10% CRÍT."], mods: { rangeMult: 0.24, critChance: 0.10 } },
        { id: "km_tassel", weaponId: "katana", title: "Borla de Plata", tag: "MÓDULO · CONTRATO", desc: "+18% vel. de onda y +15% daño.", badges: ["+18% VEL.", "+15% DAÑO"], mods: { projSpeedMult: 0.18, dmgMult: 0.15 } }
    ],
    pod: [
        { id: "dm_antenna", weaponId: "pod", title: "Antena 9J", tag: "MÓDULO · POD 9J", desc: "+35% velocidad de hackeo y +12% vel. de dardo.", badges: ["+35% HACK", "+12% VEL."], mods: { hackMult: 0.35, projSpeedMult: 0.12 } },
        { id: "dm_twin", weaponId: "pod", title: "Servo Dual", tag: "MÓDULO · POD 9J", desc: "+18% cadencia y +12% daño del Pod.", badges: ["+18% CAD.", "+12% DAÑO"], mods: { fireRatePct: 0.18, dmgMult: 0.12 } },
        { id: "dm_link", weaponId: "pod", title: "Enlace Aliado", tag: "MÓDULO · POD 9J", desc: "+1 perforación y +15% daño de aliados hackeados.", badges: ["+1 PERF.", "+15% ALIADOS"], mods: { pierce: 1, allyDmgMult: 0.15 } },
        { id: "dm_core", weaponId: "pod", title: "Núcleo Frío", tag: "MÓDULO · POD 9J", desc: "+20% daño del Pod y +10% crítico.", badges: ["+20% DAÑO", "+10% CRÍT."], mods: { dmgMult: 0.20, critChance: 0.10 } },
        { id: "dm_capacitor", weaponId: "pod", title: "Bobina 9J", tag: "MÓDULO · POD 9J", desc: "+25% velocidad de hackeo y +15% cadencia.", badges: ["+25% HACK", "+15% CAD."], mods: { hackMult: 0.25, fireRatePct: 0.15 } },
        { id: "dm_relay", weaponId: "pod", title: "Relé de Malla", tag: "MÓDULO · POD 9J", desc: "+2 perforación y +20% daño de aliados.", badges: ["+2 PERF.", "+20% ALIADOS"], mods: { pierce: 2, allyDmgMult: 0.20 } }
    ],
    saphyros: [
        { id: "spm_mag", weaponId: "saphyros", title: "Cargador Zafiro", tag: "MÓDULO · SAPHYROS", desc: "+15% ventana de recarga perfecta y +10% cadencia.", badges: ["+15% VENTANA", "+10% CAD."], mods: { reloadWinMult: 0.15, fireRatePct: 0.10 } },
        { id: "spm_optics", weaponId: "saphyros", title: "Prisma de Largo", tag: "MÓDULO · SAPHYROS", desc: "+15% longitud de haz y +12% crítico base.", badges: ["+15% LARGO", "+12% CRÍT."], mods: { beamLenMult: 0.15, critChance: 0.12 } },
        { id: "spm_coil", weaponId: "saphyros", title: "Bobina Balística", tag: "MÓDULO · SAPHYROS", desc: "+14% daño base y +12% bono de pared.", badges: ["+14% DAÑO", "+12% PARED"], mods: { dmgMult: 0.14, wallbangBonus: 0.12 } },
        { id: "spm_stabilizer", weaponId: "saphyros", title: "Bípode Relicario", tag: "MÓDULO · SAPHYROS", desc: "+22% ventana perfecta y +10% daño.", badges: ["+22% VENTANA", "+10% DAÑO"], mods: { reloadWinMult: 0.22, dmgMult: 0.10 } },
        { id: "spm_flint", weaponId: "saphyros", title: "Cristal de Punta", tag: "MÓDULO · SAPHYROS", desc: "+18% crítico base y +10% longitud.", badges: ["+18% CRÍT.", "+10% LARGO"], mods: { critChance: 0.18, beamLenMult: 0.10 } },
        { id: "spm_mirror", weaponId: "saphyros", title: "Espejo de Fase", tag: "MÓDULO · SAPHYROS", desc: "+20% bono de pared y +12% cadencia.", badges: ["+20% PARED", "+12% CAD."], mods: { wallbangBonus: 0.20, fireRatePct: 0.12 } }
    ],
    scarf: [
        { id: "scm_silk", weaponId: "scarf", title: "Seda Templada", tag: "MÓDULO · BUFANDA", desc: "+0.04s ventana de Parry Perfecto y +15% cadencia.", badges: ["+0.04s PARRY", "+15% CAD."], mods: { perfectWinBonus: 0.04, fireRatePct: 0.15 } },
        { id: "scm_fang", weaponId: "scarf", title: "Colmillo Carmesí", tag: "MÓDULO · BUFANDA", desc: "+18% daño de Liberación y +1 Carga Real máx.", badges: ["+18% LIBER.", "+1 CARGA"], mods: { releaseDmgMult: 0.18, maxChargeBonus: 1 } },
        { id: "scm_gale", weaponId: "scarf", title: "Ráfaga de Viento", tag: "MÓDULO · BUFANDA", desc: "+20% alcance de Liberación y +18% empuje.", badges: ["+20% ALCANCE", "+18% EMPUJE"], mods: { releaseRangeMult: 0.20, knockbackMult: 0.18 } },
        { id: "scm_hem", weaponId: "scarf", title: "Dobladillo de Oro", tag: "MÓDULO · BUFANDA", desc: "+24% daño de Liberación y +10% crítico.", badges: ["+24% LIBER.", "+10% CRÍT."], mods: { releaseDmgMult: 0.24, critChance: 0.10 } },
        { id: "scm_knot", weaponId: "scarf", title: "Nudo Real", tag: "MÓDULO · BUFANDA", desc: "+2 Cargas Reales máx. y +0.02s ventana perfecta.", badges: ["+2 CARGAS", "+0.02s PARRY"], mods: { maxChargeBonus: 2, perfectWinBonus: 0.02 } },
        { id: "scm_wind", weaponId: "scarf", title: "Corriente Austral", tag: "MÓDULO · BUFANDA", desc: "+26% alcance de Liberación y +12% cadencia.", badges: ["+26% ALCANCE", "+12% CAD."], mods: { releaseRangeMult: 0.26, fireRatePct: 0.12 } }
    ],
    interceptor: [
        { id: "im_barrel", weaponId: "interceptor", title: "Cañón Seis Ejes", tag: "MÓDULO · INTERCEPTOR", desc: "+18% cadencia y +12% daño por bala.", badges: ["+18% CAD.", "+12% DAÑO"], mods: { fireRatePct: 0.18, dmgMult: 0.12 } },
        { id: "im_capacitor", weaponId: "interceptor", title: "Célula A.PHEM", tag: "MÓDULO · INTERCEPTOR", desc: "+32% acumulación y daño de A.PHEM.", badges: ["+32% A.PHEM"], mods: { aphemMult: 0.32 } },
        { id: "im_cloak", weaponId: "interceptor", title: "Manto 02-B", tag: "MÓDULO · INTERCEPTOR", desc: "+1.0s sigilo y +20% bono de emboscada.", badges: ["+1.0s SIGILO", "+20% EMB."], mods: { stealthDurBonus: 1.0, ambushBonus: 0.20 } },
        { id: "im_blade", weaponId: "interceptor", title: "Aguja Perforante", tag: "MÓDULO · INTERCEPTOR", desc: "+1 perforación y +10% crítico.", badges: ["+1 PERF.", "+10% CRÍT."], mods: { pierce: 1, critChance: 0.10 } },
        { id: "im_coolant", weaponId: "interceptor", title: "Enfriador Carmesí", tag: "MÓDULO · INTERCEPTOR", desc: "-20% cooldown de Viraje y +16% vel. de bala.", badges: ["-20% M2 CD", "+16% VEL."], mods: { m2CdMult: 0.80, projSpeedMult: 0.16 } },
        { id: "im_coil", weaponId: "interceptor", title: "Bobina de Pulso", tag: "MÓDULO · INTERCEPTOR", desc: "+28% radio A.PHEM y -20% dispersión.", badges: ["+28% RADIO", "-20% DISP."], mods: { blastMult: 0.28, spreadMult: 0.80 } }
    ]
};

export const WEAPON_MODULES_BY_ID = Object.fromEntries(
    Object.values(WEAPON_MODULES).flat().map((m) => [m.id, m])
);

export function getWeaponAspect(run) {
    return run?.weaponAspect || run?.weaponMod || null;
}

export function getOwnedWeaponModules(run, weaponId = null) {
    const list = Array.isArray(run?.weaponModules) ? run.weaponModules : [];
    if (!weaponId) return list;
    return list.filter((id) => WEAPON_MODULES_BY_ID[id]?.weaponId === weaponId);
}

export function hasWeaponModule(run, modId) {
    return Array.isArray(run?.weaponModules) && run.weaponModules.includes(modId);
}

export function equipWeaponAspect(run, aspectId) {
    if (!run || !aspectId) return false;
    run.weaponMod = aspectId;
    run.weaponAspect = aspectId;
    return true;
}

export function equipWeaponModule(run, modId) {
    const mod = WEAPON_MODULES_BY_ID[modId];
    if (!run || !mod) return false;
    if (!Array.isArray(run.weaponModules)) run.weaponModules = [];
    if (run.weaponModules.includes(modId)) return false;
    const wOwned = getOwnedWeaponModules(run, mod.weaponId);
    if (wOwned.length >= getEffectiveMaxWeaponModules(run, mod.weaponId)) return false;
    run.weaponModules.push(modId);
    if (mod.mods?.critChance) run.critChance = (run.critChance || 0) + mod.mods.critChance;
    if (mod.mods?.allyDmgMult) run.allyDamageMult = (run.allyDamageMult || 1) + mod.mods.allyDmgMult;
    if (mod.mods?.knockbackMult) run.knockbackMult = (run.knockbackMult || 1) + mod.mods.knockbackMult;
    return true;
}

export function getWeaponModuleBonuses(run, weaponId) {
    const out = {
        dmgMult: 1,
        fireRateMult: 1,
        projSpeedMult: 1,
        spreadMult: 1,
        pellets: 0,
        pierce: 0,
        bleedMult: 1,
        blastMult: 1,
        rangeMult: 1,
        hackMult: 1,
        reloadWinMult: 1,
        beamLenMult: 1,
        wallbangBonus: 0,
        perfectWinBonus: 0,
        releaseDmgMult: 1,
        releaseRangeMult: 1,
        maxChargeBonus: 0,
        aphemMult: 1,
        ambushBonus: 0,
        stealthDurBonus: 0,
        m2CdMult: 1
    };
    const ids = getOwnedWeaponModules(run, weaponId);
    for (const id of ids) {
        const m = WEAPON_MODULES_BY_ID[id]?.mods;
        if (!m) continue;
        if (m.dmgMult) out.dmgMult += m.dmgMult;
        if (m.fireRatePct) out.fireRateMult *= Math.max(0.5, 1 - m.fireRatePct);
        if (m.projSpeedMult) out.projSpeedMult += m.projSpeedMult;
        if (m.spreadMult) out.spreadMult *= m.spreadMult;
        if (m.pellets) out.pellets += m.pellets;
        if (m.pierce) out.pierce += m.pierce;
        if (m.bleedMult) out.bleedMult += m.bleedMult;
        if (m.blastMult) out.blastMult += m.blastMult;
        if (m.rangeMult) out.rangeMult += m.rangeMult;
        if (m.hackMult) out.hackMult += m.hackMult;
        if (m.reloadWinMult) out.reloadWinMult += m.reloadWinMult;
        if (m.beamLenMult) out.beamLenMult += m.beamLenMult;
        if (m.wallbangBonus) out.wallbangBonus += m.wallbangBonus;
        if (m.perfectWinBonus) out.perfectWinBonus += m.perfectWinBonus;
        if (m.releaseDmgMult) out.releaseDmgMult += m.releaseDmgMult;
        if (m.releaseRangeMult) out.releaseRangeMult += m.releaseRangeMult;
        if (m.maxChargeBonus) out.maxChargeBonus += m.maxChargeBonus;
        if (m.aphemMult) out.aphemMult += m.aphemMult;
        if (m.ambushBonus) out.ambushBonus += m.ambushBonus;
        if (m.stealthDurBonus) out.stealthDurBonus += m.stealthDurBonus;
        if (m.m2CdMult) out.m2CdMult *= m.m2CdMult;
    }
    return out;
}

export function rollWeaponModuleChoices(run, weaponId = "pulse", count = 1, rng = Math.random) {
    const owned = getOwnedWeaponModules(run, weaponId);
    const maxSlots = getEffectiveMaxWeaponModules(run, weaponId);
    if (owned.length >= maxSlots) return [];
    const pool = (WEAPON_MODULES[weaponId] || []).filter((m) => !owned.includes(m.id));
    if (pool.length === 0) return [];
    const shuffled = [...pool].sort(() => rng() - 0.5);
    const slotNum = owned.length + 1;
    return shuffled.slice(0, Math.max(1, Math.min(pool.length, count))).map((m) => ({
        id: m.id,
        kind: "module",
        weaponId: m.weaponId,
        rarity: { id: "hammer", label: `MÓDULO ${slotNum}/${maxSlots}`, color: "#ffb36b" },
        tag: `${m.tag} · RANURA ${slotNum}/${maxSlots}`,
        title: m.title,
        desc: m.desc,
        badges: [...(m.badges || [])],
        cardClass: "is-hammer",
        _mod: m
    }));
}
