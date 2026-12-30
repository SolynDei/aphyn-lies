// Rare Experimental Relics (Nivel 5C): 1B <-> 2B Workshop Conversion Adapters + «Sobrepeso» Relic
// 100% DOM-free & opt-in (rare elite-chest drops, never mandatory).

export const RARE_CONVERSION_MODULES = [
    {
        id: "conv_pulse_fan", weaponId: "pulse", direction: "1B->2B",
        title: "Adaptador: Abanico", tag: "CONVERSIÓN 1B→2B",
        desc: "Habilita la 3.ª ranura de taller para Pulso. Tus ráfagas ganan +1 perforación al inicio."
    },
    {
        id: "conv_shotgun_kick", weaponId: "shotgun", direction: "1B->2B",
        title: "Adaptador: Culatazo", tag: "CONVERSIÓN 1B→2B",
        desc: "Habilita la 3.ª ranura de taller para Escopeta. Empuje de choque frontal adicional."
    },
    {
        id: "conv_lance_recall", weaponId: "lance", direction: "1B->2B",
        title: "Adaptador: Reclamo", tag: "CONVERSIÓN 1B→2B",
        desc: "Habilita la 3.ª ranura de taller para Lanza. Acelera la recuperación del tridente."
    },
    {
        id: "conv_pod_turret", weaponId: "pod", direction: "1B->2B",
        title: "Adaptador: Torreta", tag: "CONVERSIÓN 1B→2B",
        desc: "Habilita la 3.ª ranura de taller para Pod 9J. El Pod sostiene fuego continuo al orbitar."
    },
    {
        id: "conv_katana_decouple", weaponId: "katana", direction: "2B->1B",
        title: "Desacoplo Virtuoso", tag: "CONVERSIÓN 2B→1B",
        desc: "Habilita la 3.ª ranura de taller para Contrato. Reduce la fricción de la Bahía Auxiliar."
    },
    {
        id: "conv_scarf_decouple", weaponId: "scarf", direction: "2B->1B",
        title: "Desacoplo Real", tag: "CONVERSIÓN 2B→1B",
        desc: "Habilita la 3.ª ranura de taller para Bufanda Real. Reabre la Bahía Auxiliar con +25% CD."
    },
    {
        id: "conv_saphyros_decouple", weaponId: "saphyros", direction: "2B->1B",
        title: "Desacoplo Óptico", tag: "CONVERSIÓN 2B→1B",
        desc: "Habilita la 3.ª ranura de taller para Saphyros. Permite combinar 3 módulos ópticos."
    },
    {
        id: "conv_interceptor_decouple", weaponId: "interceptor", direction: "2B->1B",
        title: "Desacoplo 02-B", tag: "CONVERSIÓN 2B→1B",
        desc: "Habilita la 3.ª ranura de taller para Interceptor. Permite combinar 3 módulos A.PHEM."
    }
];

export const RARE_CONVERSIONS_BY_ID = Object.fromEntries(
    RARE_CONVERSION_MODULES.map((m) => [m.id, m])
);

export const SOBREPESO_RELIC = {
    id: "chip_sobrepeso",
    title: "Sobrepeso",
    tag: "RELIQUIA RARA",
    spriteId: "chip_sobrepeso",
    rarityColor: "#f0b965",
    desc: "Armas 2B disparan automáticamente tu Habilidad Auxiliar (+50% CD) al completar: 3 Parries perf., 2 Emboscadas, 2 Puntas Críticas, 1 Recarga Perf. o 3 cortes de Contrato.",
    triggers: {
        scarf_perfect: 3,
        interceptor_ambush: 2,
        saphyros_tip: 2,
        saphyros_reload: 1,
        katana_slash: 3
    }
};

export function hasRareConversionForWeapon(run, weaponId) {
    if (!run || !Array.isArray(run.rareConversions) || !weaponId) return false;
    return run.rareConversions.some((id) => RARE_CONVERSIONS_BY_ID[id]?.weaponId === weaponId);
}

export function getEffectiveMaxWeaponModules(run, weaponId) {
    return hasRareConversionForWeapon(run, weaponId) ? 3 : 2;
}

export function applyRareConversionToRun(run, convId) {
    const conv = RARE_CONVERSIONS_BY_ID[convId];
    if (!run || !conv) return false;
    if (!Array.isArray(run.rareConversions)) run.rareConversions = [];
    if (run.rareConversions.includes(convId)) return false;
    run.rareConversions.push(convId);
    if (Array.isArray(run.boons)) run.boons.push(`⚙ ${conv.title}`);
    return true;
}

export function hasSobrepeso(run) {
    return Boolean(run?.sobrepesoActive);
}

export function grantSobrepeso(run) {
    if (!run || run.sobrepesoActive) return false;
    run.sobrepesoActive = true;
    run.sobrepesoProgress = {};
    if (Array.isArray(run.boons)) run.boons.push("◆ Sobrepeso (Auto-Auxiliar)");
    return true;
}

export function rollRareRelicDrop(run, weaponId = "pulse", rng = Math.random) {
    const candidates = [];
    if (!hasSobrepeso(run)) {
        candidates.push({ kind: "sobrepeso", relic: SOBREPESO_RELIC });
    }
    const conv = RARE_CONVERSION_MODULES.find(
        (m) => m.weaponId === weaponId && !run?.rareConversions?.includes(m.id)
    );
    if (conv) {
        candidates.push({ kind: "conversion", mod: conv });
    }
    if (!candidates.length) return null;
    return candidates[Math.floor(rng() * candidates.length) % candidates.length];
}

// Pure trigger tracker for «Sobrepeso»: returns true when the threshold is reached and invokes opts.fireAux()!
export function notifySobrepesoTrigger(g, kind, opts = {}) {
    const run = g?.run;
    if (!run?.sobrepesoActive) return false;
    const req = SOBREPESO_RELIC.triggers[kind];
    if (!req) return false;
    if (!run.sobrepesoProgress || typeof run.sobrepesoProgress !== "object") {
        run.sobrepesoProgress = {};
    }
    const next = (run.sobrepesoProgress[kind] || 0) + 1;
    if (next < req) {
        run.sobrepesoProgress[kind] = next;
        return false;
    }
    run.sobrepesoProgress[kind] = 0;

    const eqSkill = g?.getEquippedSkill?.();
    if (!eqSkill || eqSkill === "dash") return false;
    if ((g.ship?.offCd || 0) > 0 && !opts.ignoreCd) return false;

    const fired = typeof opts.fireAux === "function" ? Boolean(opts.fireAux()) : false;
    if (fired && g.ship) {
        // Apply +50% cooldown surcharge on automatic Sobrepeso activation
        g.ship.offCd = Math.max(g.ship.offCd || 0, (g.ship.offCd || 2) * 1.5);
        g.r2d?.spawnFloatText?.(g.ship.x, g.ship.y - 34, "¡SOBREPESO!", "#f0b965", true);
    }
    return fired;
}
