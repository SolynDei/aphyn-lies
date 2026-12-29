// Pure DOM-free Flower Containers & Seed Varieties Registry (Zona 1–3 botanical economy)

export const FLOWER_CONTAINERS = {
    simple: { id: "simple", label: "Flor Lunar", amount: 1, color: "#6ee7ff", icon: "flower", sprite: "flower_simple" },
    ramo:   { id: "ramo",   label: "Ramo Lunar", amount: 3, color: "#9ce6f2", icon: "flower", sprite: "flower_bundle" },
    maceta: { id: "maceta", label: "Maceta Florida", amount: 5, color: "#b8f2d0", icon: "flower", sprite: "flower_pot" },
    saco:   { id: "saco",   label: "Saco de Flores", amount: 8, color: "#ffe28a", icon: "flower", sprite: "flower_sack" }
};

export const SEED_VARIETIES = {
    luna: {
        id: "luna",
        name: "Semilla Lunar",
        rarity: "COMÚN",
        baseYield: 1,
        wateredYield: 2,
        petalYield: 1,
        wateredPetalYield: 1,
        treeXp: 1,
        wateredTreeXp: 2,
        growthSteps: 1,
        color: "#98dbab",
        glowColor: "#9ce6f2",
        petalColor: "#e6f6ff",
        blessingId: null,
        bonusLabel: "+1 Pétalo Lunar",
        wateredBonusLabel: "+1 Pétalo Lunar · +2 XP al Árbol",
        sprite: "seed_luna"
    },
    aurora: {
        id: "aurora",
        name: "Semilla Aurora",
        rarity: "RARA",
        baseYield: 2,
        wateredYield: 4,
        petalYield: 1,
        wateredPetalYield: 1,
        treeXp: 2,
        wateredTreeXp: 3,
        growthSteps: 1,
        color: "#7ee8fa",
        glowColor: "#7ee8fa",
        petalColor: "#ffe28a",
        blessingId: "aurora",
        bonusLabel: "+1 Pétalo Lunar · +2 XP al Árbol",
        wateredBonusLabel: "Rocío Aurora (+25 Oro en tu próximo intento) · 35% rebrote",
        sprite: "seed_aurora"
    },
    eclipse: {
        id: "eclipse",
        name: "Semilla Eclipse",
        rarity: "ÉPICA",
        baseYield: 3,
        wateredYield: 5,
        petalYield: 1,
        wateredPetalYield: 2,
        treeXp: 3,
        wateredTreeXp: 5,
        growthSteps: 1,
        color: "#f2c94c",
        glowColor: "#d96bff",
        petalColor: "#ff5c8a",
        blessingId: "eclipse",
        bonusLabel: "+1 Pétalo Lunar · +3 XP al Árbol",
        wateredBonusLabel: "+2 Pétalos · +1 Ficha M3R · Bendición Eclipse (+6s Escudo)",
        sprite: "seed_eclipse"
    }
};

export const GREENHOUSE_TREE_STAGES = [
    {
        level: 0, minXp: 0, name: "Semilla Dormida",
        desc: "Una semilla antigua descansa en la pila lunar. Cosecha flores u ofrécelas para despertarla.",
        perk: "Base del Invernadero"
    },
    {
        level: 1, minXp: 3, name: "Retoño Lunar",
        desc: "Dos brotes plateados absorben la luz de la Tierra a través de la cúpula.",
        perk: "Ofrendas y aura lunar activa"
    },
    {
        level: 2, minXp: 8, name: "Árbol Joven",
        desc: "Sus raíces alcanzan la cisterna central y presurizan los canales de riego.",
        perk: "Desbloquea «Rocío de la Fuente» (riega todas las macetas secas)"
    },
    {
        level: 3, minXp: 16, name: "Árbol en Flor",
        desc: "Capullos cian y dorados alumbran todo el ala noreste del Refugio.",
        perk: "Rocío diario: +1 Pétalo Lunar gratis en cada intento"
    },
    {
        level: 4, minXp: 28, name: "Relicario Floreciente",
        desc: "La copa sagrada reúne flores Luna, Aurora y Eclipse bajo el cielo lunar.",
        perk: "Rocío diario: +1 Pétalo Lunar y +1 Semilla (Luna/Aurora/Eclipse) cada intento"
    }
];

export const GREENHOUSE_TREE_OFFER_COST = 2;
export const GREENHOUSE_TREE_OFFER_XP = 2;

export function getTreeStageInfo(xp = 0) {
    const safeXp = Math.max(0, Math.floor(Number(xp) || 0));
    let stage = GREENHOUSE_TREE_STAGES[0];
    for (const s of GREENHOUSE_TREE_STAGES) {
        if (safeXp >= s.minXp) stage = s;
    }
    const next = GREENHOUSE_TREE_STAGES[stage.level + 1] || null;
    const span = next ? Math.max(1, next.minXp - stage.minXp) : 1;
    const into = next ? Math.max(0, safeXp - stage.minXp) : span;
    return {
        xp: safeXp,
        level: stage.level,
        name: stage.name,
        desc: stage.desc,
        perk: stage.perk,
        nextStage: next,
        nextXp: next ? next.minXp : null,
        progressPct: next ? Math.min(1, into / span) : 1,
        canIrrigateAll: stage.level >= 2,
        hasDailyDew: stage.level >= 3,
        dailyIncludesSeed: stage.level >= 4
    };
}

export function addTreeXp(save, amount = 1) {
    if (!save) return { prevLevel: 0, newLevel: 0, leveledUp: false, info: getTreeStageInfo(0) };
    if (!save.greenhouseTree || typeof save.greenhouseTree !== "object") {
        save.greenhouseTree = { xp: 0, lastClaimAttempt: -1 };
    }
    const prev = getTreeStageInfo(save.greenhouseTree.xp || 0);
    const delta = Math.max(0, Math.floor(Number(amount) || 0));
    save.greenhouseTree.xp = Math.max(0, (Number(save.greenhouseTree.xp) || 0) + delta);
    const next = getTreeStageInfo(save.greenhouseTree.xp);
    return {
        prevLevel: prev.level,
        newLevel: next.level,
        leveledUp: next.level > prev.level,
        info: next
    };
}

export function getPlotHarvestRewards(plot, rng = Math.random) {
    const spec = SEED_VARIETIES[plot?.seedType] || SEED_VARIETIES.luna;
    const wasWatered = Boolean(plot?.wasWatered);
    const flores = wasWatered ? spec.wateredYield : spec.baseYield;
    const petals = wasWatered ? (spec.wateredPetalYield ?? 1) : (spec.petalYield ?? 1);
    const treeXp = wasWatered ? (spec.wateredTreeXp ?? 1) : (spec.treeXp ?? 1);
    const tokens = (spec.id === "eclipse" && wasWatered) ? 1 : 0;
    const regrowSeedId = (spec.id === "aurora" && wasWatered && rng() < 0.35) ? "luna" : null;
    const blessingId = wasWatered ? (spec.blessingId || null) : null;
    return {
        spec,
        wasWatered,
        flores,
        petals,
        treeXp,
        tokens,
        regrowSeedId,
        blessingId,
        isRare: spec.id === "aurora" || spec.id === "eclipse"
    };
}

export function rollFlowerContainer(zone = 1, isSpecial = false, rng = Math.random) {
    const r = rng();
    const z = Math.max(1, Math.min(3, Number(zone) || 1));
    if (z === 1) {
        if (isSpecial) return r < 0.14 ? FLOWER_CONTAINERS.maceta : (r < 0.62 ? FLOWER_CONTAINERS.ramo : FLOWER_CONTAINERS.simple);
        return r < 0.22 ? FLOWER_CONTAINERS.ramo : FLOWER_CONTAINERS.simple;
    }
    if (z === 2) {
        if (isSpecial) return r < 0.18 ? FLOWER_CONTAINERS.saco : (r < 0.65 ? FLOWER_CONTAINERS.maceta : FLOWER_CONTAINERS.ramo);
        return r < 0.28 ? FLOWER_CONTAINERS.maceta : (r < 0.72 ? FLOWER_CONTAINERS.ramo : FLOWER_CONTAINERS.simple);
    }
    // Zona 3 yields richer botanical bundles to reward pushing deep!
    if (isSpecial) return r < 0.42 ? FLOWER_CONTAINERS.saco : (r < 0.85 ? FLOWER_CONTAINERS.maceta : FLOWER_CONTAINERS.ramo);
    return r < 0.22 ? FLOWER_CONTAINERS.saco : (r < 0.68 ? FLOWER_CONTAINERS.maceta : FLOWER_CONTAINERS.ramo);
}

export function rollSeedVariety(zone = 1, isSpecial = false, rng = Math.random) {
    const r = rng();
    const z = Math.max(1, Math.min(3, Number(zone) || 1));
    if (z >= 3 && (isSpecial ? r < 0.42 : r < 0.22)) return SEED_VARIETIES.eclipse;
    if (z >= 2 && (isSpecial ? r < 0.52 : r < 0.30)) return SEED_VARIETIES.aurora;
    if (z === 1 && isSpecial && r < 0.20) return SEED_VARIETIES.aurora;
    return SEED_VARIETIES.luna;
}

const SEED_ORDER = ["luna", "aurora", "eclipse"];

export function getBestAvailableSeedType(save) {
    const bag = save?.seedBag || {};
    if ((bag.eclipse || 0) > 0) return "eclipse";
    if ((bag.aurora || 0) > 0) return "aurora";
    return "luna";
}

export function getAvailableSeedVarieties(save) {
    if (!save) return [];
    const bag = save.seedBag && typeof save.seedBag === "object" ? save.seedBag : null;
    const out = [];
    if (bag) {
        for (const id of SEED_ORDER) {
            const count = Number(bag[id]) || 0;
            if (count > 0 && SEED_VARIETIES[id]) {
                out.push({ spec: SEED_VARIETIES[id], count });
            }
        }
    }
    if (out.length === 0 && (save.seeds || 0) > 0) {
        out.push({ spec: SEED_VARIETIES.luna, count: save.seeds });
    }
    return out;
}

export function addSeedToSave(save, varietyId = "luna", count = 1) {
    if (!save) return;
    const id = SEED_VARIETIES[varietyId] ? varietyId : "luna";
    save.seeds = (save.seeds || 0) + count;
    if (!save.seedBag || typeof save.seedBag !== "object") {
        save.seedBag = { luna: 0, aurora: 0, eclipse: 0 };
    }
    save.seedBag[id] = (save.seedBag[id] || 0) + count;
}

export function consumeSeedById(save, varietyId) {
    if (!save || !SEED_VARIETIES[varietyId]) return null;
    const bag = save.seedBag && typeof save.seedBag === "object" ? save.seedBag : null;
    const bagTotal = bag
        ? SEED_ORDER.reduce((sum, id) => sum + Math.max(0, Number(bag[id]) || 0), 0)
        : 0;

    if (bagTotal === 0 && (save.seeds || 0) > 0 && varietyId === "luna") {
        save.seeds = Math.max(0, (save.seeds || 0) - 1);
        return SEED_VARIETIES.luna;
    }

    if (!bag || (Number(bag[varietyId]) || 0) <= 0) return null;
    bag[varietyId] = Math.max(0, (Number(bag[varietyId]) || 0) - 1);
    save.seeds = Math.max(0, (save.seeds || 0) - 1);
    return SEED_VARIETIES[varietyId];
}

export function consumeSeedFromSave(save) {
    if (!save) return null;
    const chosen = getBestAvailableSeedType(save);
    return consumeSeedById(save, chosen);
}

export function getPlotHarvestYield(plot) {
    const spec = SEED_VARIETIES[plot?.seedType] || SEED_VARIETIES.luna;
    return {
        spec,
        amount: plot?.wasWatered ? spec.wateredYield : spec.baseYield
    };
}
