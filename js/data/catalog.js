// Data-Driven Roguelike Registries (Hades II-style Content-as-Data)
// Adding new weapons, skills, boons, gifts, upgrades or shop items requires ONLY adding a data entry here!

export const WEAPONS_REGISTRY = {
    pulse: {
        id: "pulse",
        name: "Pulso Estándar",
        shortName: "PULSO",
        tag: "ARMA // EQUILIBRADA",
        desc: "Disparos simples, precisos y tácticos.",
        fireInterval: 0.34,
        bulletSpeed: 520,
        damage: 1.0,
        pellets: 1,
        spread: 0,
        pierce: 0,
        wallCarveR: 15,
        radius: 3.8,
        flowerCost: 0,
        unlockedByDefault: true
    },
    shotgun: {
        id: "shotgun",
        name: "Escopeta de Fragmentos",
        shortName: "ESCOPETA",
        tag: "ARMA // DEMOLICIÓN",
        desc: "Abanico de 5 fragmentos a corta distancia que destroza muros de píxeles.",
        fireInterval: 0.62,
        bulletSpeed: 470,
        damage: 0.72,
        pellets: 5,
        spread: 0.36,
        pierce: 0,
        wallCarveR: 22,
        radius: 3.4,
        life: 0.62,
        flowerCost: 5,
        unlockedByDefault: false
    },
    lance: {
        id: "lance",
        name: "Lanza Láser Ligera",
        shortName: "LANZA LÁSER",
        tag: "ARMA // PERFORANTE",
        desc: "Cadencia pausada; perfora hasta 2 enemigos y abre huecos limpios en muros.",
        fireInterval: 0.56,
        bulletSpeed: 740,
        damage: 1.65,
        pellets: 1,
        spread: 0,
        pierce: 2,
        wallCarveR: 18,
        radius: 4.5,
        life: 1.75,
        flowerCost: 6,
        unlockedByDefault: false
    }
};

export const SKILLS_REGISTRY = {
    railgun: {
        id: "railgun",
        name: "Railgun Perforadora",
        shortName: "RAILGUN",
        icon: "railgun",
        tag: "OFENSIVA",
        cooldown: 9.0,
        desc: "Dispara un haz en línea recta que atraviesa enemigos y calcina muros de píxeles."
    },
    shield: {
        id: "shield",
        name: "Escudo Fase",
        shortName: "ESCUDO FASE",
        icon: "shield",
        tag: "DEFENSIVA",
        cooldown: 5.5,
        desc: "Barrera invulnerable temporal que destruye balas enemigas + impulso direccional."
    }
};

export const SKILL_COOLDOWNS = Object.fromEntries(
    Object.values(SKILLS_REGISTRY).map((s) => [s.id, s.cooldown])
);

// All transparent 1:1 portraits (15 Saphyniel expressions + UNIDAD-M3R Robot Merchant)
export const PORTRAITS = {
    neutral: "assets/img/portraits/saphy_neutral.png",
    deadpan: "assets/img/portraits/saphy_deadpan.png",
    smug: "assets/img/portraits/saphy_smug.png",
    happy: "assets/img/portraits/saphy_happy.png",
    excited: "assets/img/portraits/saphy_excited.png",
    angry: "assets/img/portraits/saphy_angry.png",
    sad: "assets/img/portraits/saphy_sad.png",
    surprised: "assets/img/portraits/saphy_surprised.png",
    confused: "assets/img/portraits/saphy_confused.png",
    shocked: "assets/img/portraits/saphy_shocked.png",
    sleepy: "assets/img/portraits/saphy_sleepy.png",
    serious: "assets/img/portraits/saphy_serious.png",
    worried: "assets/img/portraits/saphy_worried.png",
    flustered: "assets/img/portraits/saphy_flustered.png",
    actually: "assets/img/portraits/saphy_actually.png",
    robot: "assets/img/portraits/robot_merchant.png"
};

export const GIFT_CATALOG = {
    cinta_blanca: {
        id: "cinta_blanca",
        name: "Cinta Blanca",
        hearts: 1,
        instability: 8,
        portrait: "flustered",
        desc: "Una cinta impecable rescatada del polvo del Búnker. Parece demasiado nueva para llevar siglos ahí.",
        reaction: "¿De dónde sacaste esto? ...No deberías recoger objetos personales de los sectores inferiores. Dámela."
    },
    lentes_lab: {
        id: "lentes_lab",
        name: "Lentes de Laboratorio",
        hearts: 2,
        instability: 14,
        portrait: "actually",
        desc: "Armazón sin aumento rescatado por M3R de Objetos Perdidos. Tiene una pequeña grieta en el puente.",
        reaction: "«Téc-ni-ca-men-te, unidad, la recalibración lunar exige disciplina...» ...Ella siempre se los quitaba cuando sonreía."
    },
    flor_cristal: {
        id: "flor_cristal",
        name: "Flor de Cristal",
        hearts: 2,
        instability: 10,
        portrait: "surprised",
        desc: "Un adorno de vidrio frío que refleja la luz lunar; perteneció al antiguo laboratorio botánico.",
        reaction: "...Todavía existe una intacta. Pásala por la escotilla con cuidado, unidad. No la rompas."
    },
    reloj_roto: {
        id: "reloj_roto",
        name: "Reloj Detenido",
        hearts: 3,
        instability: 16,
        portrait: "sad",
        desc: "Un reloj de turno con las manecillas congeladas en la misma hora exacta desde hace décadas.",
        reaction: "...Las 04:17. Todavía conserva esa hora. Déjalo en la escotilla y vuelve a tu puesto, por favor."
    }
};

export const GIFT_IDS = Object.keys(GIFT_CATALOG);

export const PERMANENT_UPGRADES = [
    { key: "maxHp", title: "Casco Reforzado", desc: "+1 corazón máximo al iniciar cada intento.", baseCost: 5, maxLevel: 4 },
    { key: "fireRate", title: "Cadencia Precisa", desc: "Aumenta la velocidad de disparo del arma principal.", baseCost: 6, maxLevel: 4 },
    { key: "moveSpeed", title: "Propulsores Ligeros", desc: "Mayor velocidad de desplazamiento de la nave.", baseCost: 5, maxLevel: 4 },
    { key: "startGold", title: "Fondo de Reserva", desc: "Comienzas cada intento con +15 de Oro adicional.", baseCost: 4, maxLevel: 4 }
];

export const BOONS_CATALOG = [
    { id: "dmg_up", tag: "BENDICIÓN // OFENSIVA", title: "Pulso Afilado", desc: "+25% de daño en los disparos del arma principal.", apply(run) { run.damageMult += 0.25; } },
    { id: "rate_up", tag: "BENDICIÓN // CADENCIA", title: "Ritmo Constante", desc: "Disparas un 18% más rápido.", apply(run) { run.fireRateMult *= 0.82; } },
    { id: "rail_cd", tag: "BENDICIÓN // RAILGUN", title: "Condensador Ágil", desc: "Reduce el enfriamiento de la Railgun en 22% y sube su daño.", apply(run) { run.offCdMult *= 0.78; run.railDmgMult += 0.30; } },
    { id: "shield_cd", tag: "BENDICIÓN // ESCUDO", title: "Barrera Estable", desc: "El Escudo Fase dura más y se recarga 20% más rápido.", apply(run) { run.defCdMult *= 0.80; run.shieldDurBonus += 0.32; } },
    { id: "heal_hp", tag: "BENDICIÓN // REPARACIÓN", title: "Alivio Lunar", desc: "Recuperas 1 corazón ahora mismo (+1 corazón máximo).", apply(run) { run.maxHp += 1; run.hp = Math.min(run.maxHp, run.hp + 1); } },
    { id: "gold_boost", tag: "BENDICIÓN // FORTUNA", title: "Cosecha del Búnker", desc: "Recibes +25 de Oro y +1 Flor permanente.", apply(run, save) { run.gold += 25; save.flores += 1; } }
];

export const SHOP_TACTICAL_POOL = [
    {
        id: "shop_heal",
        title: "Kit de Reparación (+1 ♥)",
        cost: 24,
        robotPitch: "Parche de casco grado lunar. Restaura 1 corazón al instante.",
        saphyReact: "¿Tan rápido necesitas reparaciones? Bueno, mejor que verte estallar en la siguiente puerta.",
        saphyPortrait: "smug",
        apply(run) { run.hp = Math.min(run.maxHp, run.hp + 1); }
    },
    {
        id: "shop_dmg",
        title: "Núcleo Sobrecargado (+20% Daño)",
        cost: 36,
        robotPitch: "Bobina reciclada del sector inferior. +20% de potencia durante este intento.",
        saphyReact: "Cuidado con ese núcleo, piloto... la última nave que lo instaló casi me derrite una cámara.",
        saphyPortrait: "worried",
        apply(run) { run.damageMult += 0.20; }
    },
    {
        id: "shop_flower",
        title: "Flor Lunar Fresca (+1 Flor)",
        cost: 26,
        robotPitch: "Una Flor Lunar intacta. Permanece en tu inventario incluso si pierdes la conexión.",
        saphyReact: "¡Oye! Esa Flor se ve fresquísima... digo, muy útil para tus mejoras en la escotilla.",
        saphyPortrait: "excited",
        apply(run, save) { save.flores += 1; }
    },
    {
        id: "shop_cd",
        title: "Estabilizador (-18% Enfriamiento)",
        cost: 34,
        robotPitch: "Reduce el enfriamiento de tu habilidad equipada durante toda esta incursión.",
        saphyReact: "Habilidad más rápida significa menos excusas si vuelves en pedazos.",
        saphyPortrait: "smug",
        apply(run) { run.offCdMult *= 0.82; run.defCdMult *= 0.82; }
    }
];

export function buildPasilloShopStock() {
    const shuffled = [...SHOP_TACTICAL_POOL].sort(() => Math.random() - 0.5).slice(0, 2);
    const giftId = GIFT_IDS[(Math.random() * GIFT_IDS.length) | 0];
    const g = GIFT_CATALOG[giftId];
    return [
        { ...shuffled[0], sold: false },
        { ...shuffled[1], sold: false },
        {
            id: `shop_gift_${giftId}`,
            isGift: true,
            giftId,
            title: `Paquete Sellado (${g.name})`,
            cost: 46,
            robotPitch: "Psst... entrega discreta para tu compartimento oculto. Nadie aquí notará qué guardas.",
            saphyReact: "¿Qué le acabas de vender tan bajito, chatarra? Hmm... qué sospechoso.",
            saphyPortrait: "confused",
            apply(run, save) { save.gifts.push(giftId); }
        }
    ];
}
