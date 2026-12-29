// Pure DOM-free Descent Pacts ("Pactos de Descenso") Registry & Scaling Math
// Standalone data & math module with zero external dependencies.

export const DESCENT_PACTS = [
    {
        id: "pact_armor",
        heat: 1,
        name: "Coraza Reforzada",
        tag: "CALOR +1 // RESISTENCIA",
        desc: "Los enemigos comunes reciben +25% de vida máxima.",
        hpMult: 1.25
    },
    {
        id: "pact_haste",
        heat: 1,
        name: "Protocolo Acelerado",
        tag: "CALOR +1 // VELOCIDAD",
        desc: "Los enemigos actúan y se desplazan un +16% más rápido (no aplica en Bestiario).",
        enemyHaste: 1.16
    },
    {
        id: "pact_gloom",
        heat: 1,
        name: "Penumbra Profunda",
        tag: "CALOR +1 // OSCURIDAD",
        desc: "Reduce un 18% el radio de tu halo de linterna y añade +0.04 de oscuridad ambiental.",
        lightHaloMult: 0.82,
        darkBonus: 0.04
    },
    {
        id: "pact_tax",
        heat: 1,
        name: "Tarifa de Turno",
        tag: "CALOR +1 // ECONOMÍA",
        desc: "Aumenta un +35% los precios en las tiendas de UNIDAD-M3R.",
        shopMult: 1.35
    },
    {
        id: "pact_elite",
        heat: 2,
        name: "Vigilancia Élite",
        tag: "CALOR +2 // ÉLITE",
        desc: "+1 enemigo extra en oleadas normales y +15% de vida máxima en Minijefes y Jefes.",
        extraFoe: 1,
        bossHpMult: 1.15
    }
];

const VALID_PACT_IDS = new Set(DESCENT_PACTS.map((p) => p.id));
const PACTS_BY_ID = Object.fromEntries(DESCENT_PACTS.map((p) => [p.id, p]));

export function isPactsUnlocked(save) {
    return Boolean(
        save && (
            save.theaterCleared
            || save.enemiesDefeated?.theater_princess
            || save.deuxCleared
            || (save.stats?.endingsSeen?.length || 0) >= 1
        )
    );
}

export function sanitizeActivePacts(list) {
    if (!Array.isArray(list)) return [];
    const seen = new Set();
    const out = [];
    for (const id of list) {
        if (typeof id !== "string" || !VALID_PACT_IDS.has(id) || seen.has(id)) continue;
        seen.add(id);
        out.push(id);
    }
    return out;
}

export function computePactProfile(save) {
    const unlocked = isPactsUnlocked(save);
    if (!unlocked) {
        return {
            unlocked: false,
            activeIds: [],
            heat: 0,
            rewardMult: 1,
            hpMult: 1,
            bossHpMult: 1,
            enemyHaste: 1,
            lightHaloMult: 1,
            darkBonus: 0,
            shopMult: 1,
            extraFoe: 0
        };
    }

    const activeIds = sanitizeActivePacts(save?.activePacts);
    let heat = 0;
    let hpMult = 1;
    let bossHpMult = 1;
    let enemyHaste = 1;
    let lightHaloMult = 1;
    let darkBonus = 0;
    let shopMult = 1;
    let extraFoe = 0;

    for (const id of activeIds) {
        const p = PACTS_BY_ID[id];
        if (!p) continue;
        heat += p.heat || 0;
        if (p.hpMult) hpMult *= p.hpMult;
        if (p.bossHpMult) bossHpMult *= p.bossHpMult;
        if (p.enemyHaste) enemyHaste *= p.enemyHaste;
        if (p.lightHaloMult) lightHaloMult *= p.lightHaloMult;
        if (p.darkBonus) darkBonus += p.darkBonus;
        if (p.shopMult) shopMult *= p.shopMult;
        if (p.extraFoe) extraFoe += p.extraFoe;
    }

    return {
        unlocked: true,
        activeIds,
        heat,
        rewardMult: 1 + heat * 0.15,
        hpMult,
        bossHpMult,
        enemyHaste,
        lightHaloMult,
        darkBonus,
        shopMult,
        extraFoe
    };
}
