// Pure DOM-free UNIDAD-M3R Shop, Gachapon, Outfits & Collectibles Catalog (js/data/m3r-shop.js)
// Zero DOM, zero save.js imports.

export const M3R_DISCOUNT_MULT = 0.70; // -30% OFERTA folded tent card
export const M3R_REROLL_COSTS = [12, 20, 32]; // Gold per reroll in Bunker (max 3 per visit)
export const M3R_GACHA_GOLD_COSTS = [10, 18, 28, 42]; // Escalating Gold cost per visit (max 4 gold spins)
export const M3R_GACHA_FLOWER_COSTS = [3, 5, 8]; // Escalating Flower cost in Refugio (max 3 per attempt)
export const M3R_LOYALTY_STEP = 5; // Every 5 Bunker purchases grants a bonus Ficha M3R
export const LLAVE_ALADA_GOLD_COST = 440; // Unique 1-of-1 relic (2x gold + flowers!) sold strictly by M3R in Zona 3
export const LLAVE_ALADA_FLOWER_COST = 12;
export const MODULO_INTERCEPTOR_GOLD_COST = 440; // Unique 1-of-1 relic sold strictly by M3R in Zona 3
export const MODULO_INTERCEPTOR_FLOWER_COST = 12;
export const MEMORY_GIFT_GOLD_COST = 92; // Memory CG relics (2x old 46g + flowers!)
export const MEMORY_GIFT_FLOWER_COST = 4;
export const M3R_TAQUERO_CHANCE = 0.07; // 7% rare greeting when player knows Saphyniel

export const M3R_ZONE_THEMES = {
    1: { id: "z1", name: "PUESTO // EL TABLERO", awningA: "#dfd8c5", awningB: "#8f7545", accent: "#e5c97a", bulb: "#fff0b8" },
    2: { id: "z2", name: "CAMERINO // EL GRAN TEATRO", awningA: "#6b1c2d", awningB: "#dfd0b4", accent: "#f0b965", bulb: "#ffd790" },
    3: { id: "z3", name: "REFUGIO // LA REALIDAD", awningA: "#2a3548", awningB: "#4e6078", accent: "#9ce6f2", bulb: "#ffe3a8" },
    refugio: { id: "refugio", name: "CAFETERÍA // REFUGIO LUNAR", awningA: "#4a3225", awningB: "#c8a472", accent: "#e5c158", bulb: "#ffe6aa" }
};

export const M3R_OUTFITS = {
    default: {
        id: "default",
        name: "Operario Estándar",
        shortName: "CLÁSICO",
        desc: "Chasis oficial de Cafetería y Objetos Perdidos de la Base Relicario.",
        flowerCost: 0,
        unlockedByDefault: true
    },
    barista: {
        id: "barista",
        name: "Barista Lunar",
        shortName: "BARISTA",
        desc: "Visera oscura, delantal café y vapor extra en la caldera.",
        flowerCost: 6,
        unlockedByDefault: false
    },
    taquero: {
        id: "taquero",
        name: "Don M3R Taquero",
        shortName: "TAQUERO",
        desc: "Sombrero bordado y bigote charro. También se desbloquea al oír su saludo secreto.",
        flowerCost: 7,
        unlockedByDefault: false
    },
    gala: {
        id: "gala",
        name: "Gala del Teatro",
        shortName: "GALA",
        desc: "Sombrero de copa, monóculo dorado y moño burdeos del Gran Teatro.",
        flowerCost: 10,
        unlockedByDefault: false
    },
    glitch0417: {
        id: "glitch0417",
        name: "Turnero 04:17",
        shortName: "04:17",
        desc: "Visor carmesí y antena astillada por el pulso del turno final.",
        flowerCost: 12,
        unlockedByDefault: false
    }
};

export const M3R_OUTFIT_IDS = Object.keys(M3R_OUTFITS);

export const M3R_COLLECTIBLES = [
    {
        id: "taza_relicario",
        name: "Taza «Turno 23»",
        flowerCost: 6,
        icon: "coffee",
        desc: "Loza blanca desportillada con el logo de la Base Relicario todavía legible."
    },
    {
        id: "ticket_teatro",
        name: "Boleto Fila A · Acto III",
        flowerCost: 8,
        icon: "collectible",
        desc: "Un boleto perforado que nunca fue usado para la función principal."
    },
    {
        id: "servilleta_taquera",
        name: "Servilleta de Aluminio",
        flowerCost: 7,
        icon: "collectible",
        desc: "Tiene dibujada una nave con dos bigotes y una nota: «Pásale sin miedo, güero»."
    },
    {
        id: "moneda_0417",
        name: "Moneda Congelada 04:17",
        flowerCost: 11,
        icon: "token",
        desc: "No sirve en ninguna máquina, pero zumba suave cuando la sostienes."
    },
    {
        id: "postal_tierra",
        name: "Postal de la Tierra",
        flowerCost: 12,
        icon: "flower",
        desc: "Foto lavada por los años: un cielo azul sin estrellas visibles."
    }
];

export const M3R_REPAIR_POOL = [
    {
        id: "repair_coffee",
        title: "Café Lunar Tibio",
        icon: "coffee",
        cost: 22,
        healHp: 25,
        desc: "Restaura 25 de vida al instante. Huele a almendra y ozono limpio.",
        fullHpTitle: "Taza Reforzada (+15 HP Máx)",
        fullHpDesc: "Como ya vienes completo, M3R refuerza tu chasis con +15 de vida máxima.",
        fullHpBonusMax: 15
    },
    {
        id: "repair_thermos",
        title: "Termo del Relicario",
        icon: "repair",
        cost: 34,
        healHp: 45,
        desc: "Restaura 45 de vida al instante. Edición de turno largo.",
        fullHpTitle: "Blindaje Caliente (+20 HP Máx)",
        fullHpDesc: "Si no necesitas cura, aumenta +20 de vida máxima y la llena al tope.",
        fullHpBonusMax: 20
    }
];

export const M3R_GACHA_POOL = [
    { id: "gc_gold_s", rarity: "common", label: "COMÚN", color: "#dcd6c2", weight: 22, title: "Cambio Suelto (+14 Oro)", icon: "gold", kind: "gold", amount: 14 },
    { id: "gc_heal_s", rarity: "common", label: "COMÚN", color: "#dcd6c2", weight: 16, title: "Dulce de Menta (+12 HP)", icon: "coffee", kind: "heal", amount: 12 },
    { id: "gc_seed_luna", rarity: "common", label: "COMÚN", color: "#dcd6c2", weight: 14, title: "Cápsula de Semilla Luna", icon: "seed_luna", kind: "seed", seedType: "luna", amount: 1 },

    { id: "gc_flower_1", rarity: "uncommon", label: "RARA", color: "#9ce6f2", weight: 15, title: "Flor Lunar Prensada (+1)", icon: "flower", kind: "flower", amount: 1 },
    { id: "gc_seed_aurora", rarity: "uncommon", label: "RARA", color: "#9ce6f2", weight: 10, title: "Semilla Aurora (+1)", icon: "seed_aurora", kind: "seed", seedType: "aurora", amount: 1 },
    { id: "gc_rate_buf", rarity: "uncommon", label: "RARA", color: "#9ce6f2", weight: 7, title: "Azúcar de Motor (+8% Cadencia)", icon: "boon", kind: "rate_buff", pct: 8 },

    { id: "gc_flower_2", rarity: "rare", label: "ÉPICA", color: "#ffe28a", weight: 6, title: "Ramo en Cápsula (+2 Flores)", icon: "flower", kind: "flower", amount: 2 },
    { id: "gc_seed_eclipse", rarity: "rare", label: "ÉPICA", color: "#ffe28a", weight: 4, title: "Semilla Eclipse (+1)", icon: "seed_eclipse", kind: "seed", seedType: "eclipse", amount: 1 },
    { id: "gc_skill_part", rarity: "rare", label: "ÉPICA", color: "#ffe28a", weight: 4, title: "Pieza de Habilidad", icon: "token", kind: "skill_part" },

    { id: "gc_gift", rarity: "jackpot", label: "PREMIO MAYOR", color: "#e879f9", weight: 3, title: "Reliquia de Objetos Perdidos", icon: "gift", kind: "gift" },
    { id: "gc_maxhp", rarity: "jackpot", label: "PREMIO MAYOR", color: "#ff556d", weight: 2, title: "Café Supremo (+20 HP Máx)", icon: "coffee", kind: "max_hp", amount: 20 },
    { id: "gc_nut", rarity: "jackpot", label: "BROMA", color: "#ffb36b", weight: 2, title: "Tuerca de la Suerte (+20 Oro)", icon: "token", kind: "nut_joke", amount: 20 }
];
