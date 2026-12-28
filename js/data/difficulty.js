// Pure DOM-free Difficulty Registry & Scaling Helpers (js/data/difficulty.js)
// Reuses the same multiplier slots as DESCENT_PACTS so Zone 1, Zone 2 (Theater),
// Zone 3 (Reality + Deux), and Brecha de Vuelo all scale uniformly with zero drift.

export const DIFFICULTY_IDS = ["easy", "normal", "hard"];

export const DIFFICULTIES_REGISTRY = {
    easy: {
        id: "easy",
        label: "FÁCIL",
        subtitle: "Modo Historia",
        tag: "FLORA LUNAR // SERENA",
        shortPerk: "-28% VIDA ENEMIGA · -35% DAÑO RECIBIDO · +15% LUZ",
        desc: "Brotes tranquilos entre el polvo lunar. Enemigos menos resistentes y menos rápidos, mayor margen de invulnerabilidad y linterna más amplia para disfrutar la historia.",
        hpMult: 0.72,
        bossHpMult: 0.70,
        enemyHaste: 0.88,
        playerDmgTakenMult: 0.65,
        iFramesBonus: 0.35,
        lightHaloMult: 1.15,
        darkBonus: -0.05,
        shopMult: 0.90,
        rewardMult: 1.0,
        extraFoe: 0,
        healDropBonus: 0.20,
        accent: "#98dbab"
    },
    normal: {
        id: "normal",
        label: "NORMAL",
        subtitle: "Experiencia Aphyn Lies",
        tag: "FLOR LUNAR // EQUILIBRIO",
        shortPerk: "EQUILIBRIO ORIGINAL · 1.0× EN TODO",
        desc: "La experiencia actual para la que fue diseñado APHYN LIES. Tensión justa, oscuridad medida y progresión clásica en las tres zonas.",
        hpMult: 1.0,
        bossHpMult: 1.0,
        enemyHaste: 1.0,
        playerDmgTakenMult: 1.0,
        iFramesBonus: 0,
        lightHaloMult: 1.0,
        darkBonus: 0,
        shopMult: 1.0,
        rewardMult: 1.0,
        extraFoe: 0,
        healDropBonus: 0,
        accent: "#9ce6f2"
    },
    hard: {
        id: "hard",
        label: "DIFÍCIL",
        subtitle: "Protocolo Estricto",
        tag: "PULSO PEM // 04:17",
        shortPerk: "+30% VIDA · +35% DAÑO RECIBIDO · +25% BOTÍN",
        desc: "La misma flor alcanzada por el pulso rojo. Enemigos más rápidos y resistentes, oleadas con +1 unidad, menor halo de luz y +25% de Oro y Flores. Apilable con Pactos.",
        hpMult: 1.30,
        bossHpMult: 1.25,
        enemyHaste: 1.14,
        playerDmgTakenMult: 1.35,
        iFramesBonus: -0.08,
        lightHaloMult: 0.90,
        darkBonus: 0.03,
        shopMult: 1.15,
        rewardMult: 1.25,
        extraFoe: 1,
        healDropBonus: 0,
        accent: "#ff2644"
    }
};

export function sanitizeDifficulty(val) {
    return (typeof val === "string" && Object.prototype.hasOwnProperty.call(DIFFICULTIES_REGISTRY, val))
        ? val
        : "normal";
}

export function getDifficultySpec(id) {
    return DIFFICULTIES_REGISTRY[sanitizeDifficulty(id)] || DIFFICULTIES_REGISTRY.normal;
}
