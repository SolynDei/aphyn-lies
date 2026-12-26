// Pure DOM-free Flower Containers & Seed Varieties Registry (Zona 1–3 botanical economy)

export const FLOWER_CONTAINERS = {
    simple: { id: "simple", label: "Flor Lunar", amount: 1, color: "#6ee7ff", icon: "flower" },
    ramo:   { id: "ramo",   label: "Ramo Lunar", amount: 3, color: "#9ce6f2", icon: "flower" },
    maceta: { id: "maceta", label: "Maceta Florida", amount: 5, color: "#b8f2d0", icon: "flower" },
    saco:   { id: "saco",   label: "Saco de Flores", amount: 8, color: "#ffe28a", icon: "flower" }
};

export const SEED_VARIETIES = {
    luna: {
        id: "luna",
        name: "Semilla Lunar",
        baseYield: 1,
        wateredYield: 2,
        growthSteps: 1,
        color: "#98dbab"
    },
    aurora: {
        id: "aurora",
        name: "Semilla Aurora",
        baseYield: 2,
        wateredYield: 4,
        growthSteps: 1,
        color: "#7ee8fa"
    },
    eclipse: {
        id: "eclipse",
        name: "Semilla Eclipse",
        baseYield: 3,
        wateredYield: 5,
        growthSteps: 1,
        color: "#f2c94c"
    }
};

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
