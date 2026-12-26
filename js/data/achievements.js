// Pure DOM-free Local Feats / Achievements Registry & Evaluator (js/data/achievements.js)
// Zero persistence or UI imports.

export const ACHIEVEMENTS_REGISTRY = [
    {
        id: "feat_first_descent",
        title: "Primer Descenso",
        desc: "Inicia tu primera incursión en el Búnker.",
        category: "PROGRESIÓN",
        icon: "portal",
        check: (save) => (save?.attempts || 0) >= 1
    },
    {
        id: "feat_zone2",
        title: "Telón Arriba",
        desc: "Alcanza la Zona 2: El Gran Teatro.",
        category: "PROGRESIÓN",
        icon: "crown",
        check: (save) => (save?.highestFloor || 1) >= 2 || Boolean(save?.theaterCleared)
    },
    {
        id: "feat_princess",
        title: "Fin del Acto III",
        desc: "Supera la función principal de El Gran Teatro.",
        category: "COMBATE",
        icon: "trophy",
        check: (save) => Boolean(save?.theaterCleared)
    },
    {
        id: "feat_zone3",
        title: "Detrás de las Pantallas",
        desc: "Alcanza la Zona 3: La Realidad.",
        category: "PROGRESIÓN",
        icon: "chrono",
        check: (save) => (save?.highestFloor || 1) >= 3 || Boolean(save?.deuxCleared)
    },
    {
        id: "feat_deux",
        title: "El Último Antes de Ti",
        desc: "Supera el duelo final de la Zona 3.",
        category: "COMBATE",
        icon: "trophy",
        check: (save) => Boolean(save?.deuxCleared)
    },
    {
        id: "feat_clear",
        title: "El Mismo Mañana",
        desc: "Completa una incursión completa.",
        category: "PROGRESIÓN",
        icon: "trophy",
        check: (save) => (save?.clears || 0) >= 1
    },
    {
        id: "feat_synergy",
        title: "Resonancia Dual",
        desc: "Forja una Sinergia de build durante una incursión.",
        category: "BUILD",
        icon: "boon",
        check: (save, run) => (run?.synergies?.length || 0) >= 1 || (save?.stats?.synergiesForged || 0) >= 1
    },
    {
        id: "feat_evolution",
        title: "Forja Maestra",
        desc: "Obtén una Evolución de Arma o una Mejora Lunar.",
        category: "BUILD",
        icon: "up_damage",
        check: (save, run) => Boolean(run?.weaponMod || run?.skillMod)
    },
    {
        id: "feat_arsenal",
        title: "Armería Lunar",
        desc: "Desbloquea al menos 4 armas distintas en la Armería.",
        category: "REFUGIO",
        icon: "railgun",
        check: (save) => (save?.unlockedWeapons?.length || 0) >= 4
    },
    {
        id: "feat_pact_heat3",
        title: "Juramento de Acero",
        desc: "Combate con un Calor de Pacto de al menos 3.",
        category: "COMBATE",
        icon: "shield",
        check: (save, run) => (run?.pactHeat || 0) >= 3
    },
    {
        id: "feat_breach",
        title: "As de la Brecha",
        desc: "Completa con éxito una Brecha de Vuelo.",
        category: "EXPLORACIÓN",
        icon: "portal",
        check: (save) => (save?.stats?.minigamesCleared || 0) >= 1
    },
    {
        id: "feat_rare_botany",
        title: "Botánica Lunar",
        desc: "Cosecha flores Aurora o Eclipse en el Invernadero.",
        category: "REFUGIO",
        icon: "flower",
        check: (save) => (save?.stats?.rareHarvests || 0) >= 1
    },
    {
        id: "feat_slayer_100",
        title: "Purga Implacable",
        desc: "Acumula 100 bajas totales a lo largo de tus incursiones.",
        category: "COMBATE",
        icon: "enemy",
        check: (save) => (save?.stats?.totalKills || 0) >= 100
    },
    {
        id: "feat_curator",
        title: "Coleccionista de Reliquias",
        desc: "Entrega 3 obsequios distintos en el Refugio.",
        category: "REFUGIO",
        icon: "gift",
        check: (save) => Object.keys(save?.stats?.giftsGiven || {}).length >= 3
    }
];

export function evaluateAchievements(save, run = null) {
    const items = ACHIEVEMENTS_REGISTRY.map((feat) => {
        const savedTs = save?.achievements?.[feat.id];
        const unlocked = Boolean(savedTs) || Boolean(feat.check(save, run));
        return {
            id: feat.id,
            title: feat.title,
            desc: feat.desc,
            category: feat.category,
            icon: feat.icon,
            unlocked,
            unlockedAt: savedTs ?? null
        };
    });
    const unlockedCount = items.filter((it) => it.unlocked).length;
    return {
        total: items.length,
        unlockedCount,
        items
    };
}

export function unlockNewAchievements(save, run = null, events = null, nowFn = Date.now) {
    if (!save || typeof save !== "object") return [];
    if (!save.achievements || typeof save.achievements !== "object" || Array.isArray(save.achievements)) {
        save.achievements = {};
    }
    const newlyUnlocked = [];
    for (const feat of ACHIEVEMENTS_REGISTRY) {
        if (save.achievements[feat.id]) continue;
        if (feat.check(save, run)) {
            const ts = nowFn();
            save.achievements[feat.id] = ts;
            newlyUnlocked.push(feat);
            events?.emit?.("achievement:unlock", {
                id: feat.id,
                title: feat.title,
                desc: feat.desc,
                category: feat.category,
                icon: feat.icon,
                unlockedAt: ts
            });
        }
    }
    return newlyUnlocked;
}
