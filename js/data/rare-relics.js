// Rare Experimental Relics (Nivel 5C -> 6B): 3rd Workshop Slot Adapters («Sobrepeso» archived in 6B)
// 100% DOM-free & opt-in (rare elite-chest drops, never mandatory).

export const RARE_CONVERSION_MODULES = [
    {
        id: "conv_pulse_fan", weaponId: "pulse", direction: "1B",
        title: "Adaptador: Abanico", tag: "AMPLIACIÓN · 1B",
        desc: "Habilita la 3.ª ranura de taller para Pulso. Tus ráfagas ganan +1 perforación al inicio."
    },
    {
        id: "conv_shotgun_kick", weaponId: "shotgun", direction: "2B",
        title: "Adaptador: Culatazo", tag: "AMPLIACIÓN · 2B",
        desc: "Habilita la 3.ª ranura de taller para Escopeta. Empuje de choque frontal adicional en Culatazo (M2)."
    },
    {
        id: "conv_lance_recall", weaponId: "lance", direction: "1B",
        title: "Adaptador: Reclamo", tag: "AMPLIACIÓN · 1B",
        desc: "Habilita la 3.ª ranura de taller para Lanza. Acelera la recuperación del tridente."
    },
    {
        id: "conv_pod_turret", weaponId: "pod", direction: "1B",
        title: "Adaptador: Torreta", tag: "AMPLIACIÓN · 1B",
        desc: "Habilita la 3.ª ranura de taller para Pod 9J. El Pod sostiene fuego continuo al orbitar."
    },
    {
        id: "conv_katana_decouple", weaponId: "katana", direction: "1B",
        title: "Desacoplo Virtuoso", tag: "AMPLIACIÓN · 1B",
        desc: "Habilita la 3.ª ranura de taller para Contrato Virtuoso (1B con M2 auxiliar libre)."
    },
    {
        id: "conv_scarf_decouple", weaponId: "scarf", direction: "2B",
        title: "Desacoplo Real", tag: "AMPLIACIÓN · 2B",
        desc: "Habilita la 3.ª ranura de taller para Bufanda Real. Permite combinar 3 módulos reales."
    },
    {
        id: "conv_saphyros_decouple", weaponId: "saphyros", direction: "2B",
        title: "Desacoplo Óptico", tag: "AMPLIACIÓN · 2B",
        desc: "Habilita la 3.ª ranura de taller para Saphyros. Permite combinar 3 módulos ópticos."
    },
    {
        id: "conv_interceptor_decouple", weaponId: "interceptor", direction: "2B",
        title: "Desacoplo 02-B", tag: "AMPLIACIÓN · 2B",
        desc: "Habilita la 3.ª ranura de taller para Interceptor. Permite combinar 3 módulos A.PHEM."
    }
];

export const RARE_CONVERSIONS_BY_ID = Object.fromEntries(
    RARE_CONVERSION_MODULES.map((m) => [m.id, m])
);

// Archived in Nivel 6B (kept exported for legacy saves / historical reference; never drops in elite chests!)
export const SOBREPESO_RELIC = {
    id: "chip_sobrepeso",
    title: "Sobrepeso",
    tag: "ARCHIVADA",
    archived: true,
    spriteId: "chip_sobrepeso",
    rarityColor: "#f0b965",
    desc: "Archivada en Nivel 6B: las armas 1B conservan M2 auxiliar libre y las 2B usan exclusivamente su M2 propio.",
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

export function hasSobrepeso() {
    return false;
}

export function grantSobrepeso() {
    return false;
}

export function rollRareRelicDrop(run, weaponId = "pulse") {
    const conv = RARE_CONVERSION_MODULES.find(
        (m) => m.weaponId === weaponId && !run?.rareConversions?.includes(m.id)
    );
    if (!conv) return null;
    return { kind: "conversion", mod: conv };
}

// Archived no-op so legacy callers stay safe without firing hidden auxiliary skills.
export function notifySobrepesoTrigger() {
    return false;
}
