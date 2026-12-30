// Data-Driven Roguelike Registries (Hades II-style Content-as-Data)
// Adding new weapons, skills, boons, gifts, upgrades or shop items requires ONLY adding a data entry here!

import { computePactProfile } from "./pacts.js";
import { getDifficultySpec } from "./difficulty.js";
import { COMMON_GIFT_CATALOG, COMMON_GIFT_IDS, rollCommonGiftId } from "./common-gifts.js";
import { computeEscotillaRunBonuses } from "./escotilla.js";
import { MEMORY_GIFT_GOLD_COST, MEMORY_GIFT_FLOWER_COST } from "./m3r-shop.js";

export { COMMON_GIFT_CATALOG, COMMON_GIFT_IDS, rollCommonGiftId };

export const WEAPONS_REGISTRY = {
    pulse: {
        id: "pulse",
        controlMode: "1B",
        name: "Pulso Estándar",
        shortName: "PULSO",
        tag: "ARMA 1B // EQUILIBRADA",
        desc: "Disparos versátiles con ligera dispersión base (mejora con Precisión Óptica).",
        fireInterval: 0.34,
        bulletSpeed: 520,
        damage: 20,
        pellets: 1,
        spread: 0,
        jitter: 0.175,
        pierce: 0,
        wallCarveR: 15,
        radius: 3.8,
        flowerCost: 0,
        unlockZone: 1,
        unlockHint: "Disponible desde el inicio",
        unlockedByDefault: true
    },
    shotgun: {
        id: "shotgun",
        controlMode: "2B",
        m2Label: "CULATAZO",
        m2Tag: "M2 · EMPUJE",
        name: "Escopeta de Fragmentos",
        shortName: "ESCOPETA",
        tag: "ARMA 2B // DEMOLICIÓN",
        desc: "Abanico de 5 fragmentos a corta distancia que destroza muros de píxeles. M2 «Culatazo»: onda de choque frontal que empuja enemigos y rompe proyectiles cercanos.",
        fireInterval: 0.62,
        bulletSpeed: 470,
        damage: 14,
        pellets: 5,
        spread: 0.45,
        jitter: 0.095,
        pierce: 0,
        wallCarveR: 22,
        radius: 3.4,
        life: 0.62,
        bashCooldown: 2.4,
        bashDamage: 28,
        bashRange: 118,
        bashArc: 1.9,
        bashKnockback: 360,
        flowerCost: 5,
        unlockZone: 1,
        unlockHint: "Disponible en Zona 1 (5 Flores)",
        unlockedByDefault: false
    },
    lance: {
        id: "lance",
        controlMode: "1B",
        name: "Lanza del Augurio",
        shortName: "LANZA",
        tag: "ARMA 1B // TRIDENTE · HEMORRAGIA",
        desc: "1 tridente colosal de carga libre. Atraviesa enemigos, acumula Hemorragia y detona al chocar o agotar penetración (explotando sobre cada enemigo golpeado).",
        isLance: true,
        chargeTime: 0.96,
        fireInterval: 0.28,
        bulletSpeed: 740,
        damage: 52,
        pellets: 1,
        spread: 0,
        jitter: 0.035,
        pierce: 2,
        wallCarveR: 22,
        radius: 13.5,
        life: 3.0,
        flowerCost: 6,
        unlockZone: 1,
        unlockHint: "Disponible en Zona 1 (6 Flores)",
        unlockedByDefault: false
    },
    katana: {
        id: "katana",
        controlMode: "1B",
        name: "Contrato Virtuoso",
        shortName: "CONTRATO",
        tag: "ARMA 1B // KATANA · ROMPE BALAS",
        desc: "Katana de corte en cono frontal que destruye todo tipo de proyectiles enemigos. Más proyectiles amplían el tamaño del tajo.",
        isKatana: true,
        fireInterval: 0.42,
        damage: 32,
        slashRange: 108,
        slashArc: 1.52,
        wallCarveR: 18,
        flowerCost: 8,
        unlockZone: 2,
        unlockHint: "Exclusiva de Zona 2: alcanza El Gran Teatro (8 Flores)",
        unlockedByDefault: false
    },
    pod: {
        id: "pod",
        controlMode: "1B",
        name: "Pod 9J",
        shortName: "POD 9J",
        tag: "ARMA 1B // POD 9J · HACKEO",
        desc: "Te orbita el Pod 9J disparando dardos perseguidores en secuencia (más proyectiles = mayor cadencia). Hackea al superar el 150% de la vida del enemigo.",
        isPod: true,
        fireInterval: 0.30,
        bulletSpeed: 480,
        damage: 14,
        hackPerHit: 28,
        pellets: 1,
        spread: 0,
        jitter: 0.04,
        pierce: 0,
        wallCarveR: 13,
        radius: 2.8,
        life: 2.2,
        flowerCost: 9,
        unlockZone: 3,
        unlockHint: "Exclusivo de Zona 3: alcanza La Realidad (9 Flores)",
        unlockedByDefault: false
    },
    saphyros: {
        id: "saphyros",
        controlMode: "2B",
        m2Label: "HALOSHOT",
        m2Tag: "M2 · 10 ORO",
        name: "Rifle Saphyros",
        shortName: "SAPHYROS",
        tag: "ARMA 2B // FRANCOTIRADOR ÓPTICO",
        desc: "Alineador óptico remoto de Saphyniel. Arrastra para trazar el corte (atraviesa muros y escudos). M2 «Haloshot» (sin CD, 10 Oro, máx. 5 monedas): lanza monedas al aire; tu siguiente M1 rebota por todas con crítico garantizado creciente.",
        isSaphyros: true,
        damage: 96,
        overchargeMult: 1.48,
        maxCutLength: 420,
        minCutLength: 90,
        reloadDuration: 1.48,
        perfectWindowStart: 0.50,
        perfectWindowEnd: 0.72,
        jamPenalty: 0.62,
        beamWidth: 20,
        haloshotCost: 10,
        haloshotMaxCoins: 5,
        haloshotCoinLife: 2.0,
        haloshotCritStep: 0.45,
        fireInterval: 0.14,
        flowerCost: 0,
        unlockZone: 3,
        specialUnlock: "llave_alada",
        unlockHint: "Entrega la Llave Alada (única · M3R en Zona 3) a Saphyniel",
        unlockedByDefault: false
    },
    scarf: {
        id: "scarf",
        controlMode: "2B",
        m2Label: "PARRY",
        m2Tag: "M2 · GUARDIA",
        name: "Bufanda Real",
        shortName: "BUFANDA",
        tag: "ARMA 2B // GUARDIA REAL · PARRY",
        desc: "Bufanda carmesí con efecto de viento acoplada a la nave. M1 ejecuta Barrido de Seda (o Liberación Real si tienes cargas). M2 ejecuta Parry Real con enfriamiento que se reinicia al clavar Parry Perfecto.",
        isScarf: true,
        parryDuration: 0.25,
        perfectWindow: 0.16,
        whiffCooldown: 0.54,
        blockCooldown: 0.30,
        sweepCooldown: 0.34,
        sweepDamage: 20,
        sweepRange: 98,
        sweepArc: 1.42,
        maxCharges: 5,
        baseReleaseDmg: 68,
        chargeDmgStep: 42,
        maxBonusMult: 1.45,
        releaseRange: 215,
        releaseArc: 1.42,
        fireInterval: 0.12,
        flowerCost: 8,
        unlockZone: 2,
        unlockHint: "Exclusiva de Zona 2: alcanza El Gran Teatro (8 Flores)",
        unlockedByDefault: false
    },
    interceptor: {
        id: "interceptor",
        controlMode: "2B",
        m2Label: "VIRAJE",
        m2Tag: "M2 · 02-B",
        name: "Interceptor MK. 02-B",
        shortName: "INTERCEPTOR",
        tag: "ARMA 2B // MINIGUN · A.PHEM",
        desc: "Módulo rotativo oculto de Saphyniel. Ráfagas ligeras de alta cadencia y bajo proc que acumulan A.PHEM (al 100% rompe escudos, silencia disparos y borra balas enemigas). M2 «Viraje 02-B»: cerca gira 180° a la espalda con parálisis en cámara lenta; lejos activa camuflaje y buff de emboscada de 1 s tras atacar.",
        isInterceptor: true,
        damage: 6,
        fireInterval: 0.072,
        bulletSpeed: 640,
        spread: 0.09,
        closeRange: 195,
        m2Cooldown: 3.2,
        stealthDur: 3.2,
        ambushDur: 1.0,
        ambushMult: 0.55,
        aphemPerHit: 8,
        aphemBurstDmg: 32,
        aphemRadius: 110,
        pellets: 1,
        pierce: 0,
        wallCarveR: 11,
        radius: 2.9,
        flowerCost: 0,
        unlockZone: 3,
        specialUnlock: "modulo_interceptor",
        unlockHint: "Entrega el Módulo Interceptor MK. 02-B (único · M3R en Zona 3) a Saphyniel",
        unlockedByDefault: false
    }
};

export function getWeaponControlMode(weaponId) {
    return WEAPONS_REGISTRY[weaponId]?.controlMode === "2B" ? "2B" : "1B";
}

export function isWeaponTwoButton(weaponId) {
    return getWeaponControlMode(weaponId) === "2B";
}

export function canUnlockWeaponInZone(weapon, save) {
    if (!weapon || typeof weapon !== "object") {
        return { allowed: false, reqZone: 1, hint: "" };
    }
    const reqZone = weapon.unlockZone || 1;
    if (
        weapon.unlockedByDefault
        || save?.unlockedWeapons?.includes(weapon.id)
        || reqZone <= 1
        || (save?.highestFloor || 1) >= reqZone
        || (reqZone === 2 && Boolean(save?.theaterCleared))
        || (reqZone === 3 && Boolean(save?.deuxCleared))
    ) {
        return { allowed: true };
    }
    return {
        allowed: false,
        reqZone,
        hint: weapon.unlockHint || `Exclusiva de Zona ${reqZone}`
    };
}

export const SKILLS_REGISTRY = {
    railgun: {
        id: "railgun",
        name: "Railgun Perforadora",
        shortName: "RAILGUN",
        icon: "railgun",
        tag: "OFENSIVA",
        cooldown: 9.0,
        unlockMode: "progress_z1",
        zoneExclusive: 1,
        unlockHint: "Se desbloquea avanzando (vence al Minijefe de Zona 1 · Nivel 1)",
        desc: "Dispara un haz en línea recta que atraviesa enemigos y calcina muros de píxeles."
    },
    shield: {
        id: "shield",
        name: "Escudo Fase",
        shortName: "ESCUDO FASE",
        icon: "shield",
        tag: "DEFENSIVA",
        cooldown: 5.5,
        unlockMode: "parts",
        partKey: "shield",
        partName: "Núcleo de Fase",
        partsReq: 3,
        zoneExclusive: 1,
        unlockHint: "Requiere 3 Núcleos de Fase (Zona 1: El Tablero)",
        desc: "Barrera invulnerable temporal que destruye balas enemigas + impulso direccional."
    },
    flare: {
        id: "flare",
        name: "Bengala Sonora",
        shortName: "BENGALA",
        icon: "flare",
        tag: "TÁCTICA",
        cooldown: 8.5,
        unlockMode: "parts",
        partKey: "flare",
        partName: "Bobina Acústica",
        partsReq: 3,
        zoneExclusive: 1,
        unlockHint: "Requiere 3 Bobinas Acústicas (Zona 1: El Tablero)",
        desc: "Lanza una baliza luminosa durante 7.5 s que ilumina la habitación y atrae disparos enemigos."
    },
    greatsword: {
        id: "greatsword",
        name: "Tratado Virtuoso",
        shortName: "ESPADÓN",
        icon: "greatsword",
        tag: "ESPADÓN // CARGA & PARÁLISIS",
        cooldown: 11.0,
        isHoldCharge: true,
        unlockMode: "parts",
        partKey: "greatsword",
        partName: "Filo Virtuoso",
        partsReq: 3,
        zoneExclusive: 1,
        unlockHint: "Requiere 3 Filos Virtuosos (Zona 1: El Tablero)",
        desc: "Mantén clic derecho para crecer y cargar el espadón; al soltar desata un tajo colosal que paraliza enemigos y detona su daño segundos después."
    },
    emp: {
        id: "emp",
        name: "Pulso EMP",
        shortName: "PULSO EMP",
        icon: "emp",
        tag: "CONTROL",
        cooldown: 10.0,
        unlockMode: "parts",
        partKey: "emp",
        partName: "Condensador de Eslabón",
        partsReq: 3,
        zoneExclusive: 2,
        unlockHint: "Exclusivo de Zona 2 (0/3 Condensadores de Eslabón)",
        desc: "Apaga faros cercanos, limpia proyectiles enemigos en área y paraliza enemigos 2 s."
    },
    chrono: {
        id: "chrono",
        name: "Cronómetro",
        shortName: "CRONÓMETRO",
        icon: "chrono",
        tag: "TEMPORAL",
        cooldown: 12.0,
        unlockMode: "parts",
        partKey: "chrono",
        partName: "Cristal Temporal 04:17",
        partsReq: 3,
        zoneExclusive: 3,
        unlockHint: "Exclusivo de Zona 3 (0/3 Cristales Temporales)",
        desc: "Ralentiza drásticamente el tiempo para esquivar y contraatacar (jefes resisten parcialmente)."
    }
};

export const SKILL_COOLDOWNS = Object.fromEntries(
    Object.values(SKILLS_REGISTRY).map((s) => [s.id, s.cooldown])
);

// All transparent 1:1 portraits (13 Saphyniel expressions + UNIDAD-M3R / Deux / Aphyn / SAN-TIER 67)
export const PORTRAITS = {
    neutral: "assets/img/portraits/saphy_neutral.png",
    smug: "assets/img/portraits/saphy_smug.png",
    happy: "assets/img/portraits/saphy_happy.png",
    excited: "assets/img/portraits/saphy_excited.png",
    angry: "assets/img/portraits/saphy_angry.png",
    sad: "assets/img/portraits/saphy_sad.png",
    surprised: "assets/img/portraits/saphy_surprised.png",
    confused: "assets/img/portraits/saphy_confused.png",
    sleepy: "assets/img/portraits/saphy_sleepy.png",
    serious: "assets/img/portraits/saphy_serious.png",
    worried: "assets/img/portraits/saphy_worried.png",
    blush: "assets/img/portraits/saphy_blush.png",
    actually: "assets/img/portraits/saphy_actually.png",
    robot: "assets/img/portraits/robot_merchant.svg",
    deux: "assets/img/portraits/deux.svg",
    deux_cracked: "assets/img/portraits/deux_cracked.svg",
    deux_dei: "assets/img/portraits/deux_dei.svg",
    aphyn: "assets/img/portraits/aphyn.png",
    santier67: "assets/img/portraits/santier67.svg",
    santier67_mouse: "assets/img/portraits/santier67_mouse.svg"
};

export const GIFT_CATALOG = {
    cinta_blanca: {
        id: "cinta_blanca",
        name: "Cinta Blanca",
        tier: "memory",
        sprite: "gift_cinta_blanca",
        hearts: 1,
        instability: 4,
        portrait: "neutral",
        desc: "Una cinta impecable rescatada del polvo del Búnker. Parece demasiado nueva para llevar siglos ahí.",
        reaction: "¿De dónde sacaste esto? ...No deberías recoger objetos personales de los sectores inferiores. Dámela."
    },
    lentes_lab: {
        id: "lentes_lab",
        name: "Lentes de Laboratorio",
        tier: "memory",
        sprite: "gift_lentes_lab",
        hearts: 2,
        instability: 7,
        portrait: "actually",
        desc: "Armazón sin aumento rescatado por M3R de Objetos Perdidos. Tiene una pequeña grieta en el puente.",
        reaction: "«Téc-ni-ca-men-te, unidad, la recalibración lunar exige disciplina...» ...Ella siempre se los quitaba cuando sonreía."
    },
    flor_cristal: {
        id: "flor_cristal",
        name: "Flor de Cristal",
        tier: "memory",
        sprite: "gift_flor_cristal",
        hearts: 2,
        instability: 5,
        portrait: "surprised",
        desc: "Un adorno de vidrio frío que refleja la luz lunar; perteneció al antiguo laboratorio botánico.",
        reaction: "...Todavía existe una intacta. Pásala por la escotilla con cuidado, unidad. No la rompas."
    },
    reloj_roto: {
        id: "reloj_roto",
        name: "Reloj Detenido",
        tier: "memory",
        sprite: "gift_reloj_roto",
        hearts: 3,
        instability: 8,
        portrait: "sad",
        desc: "Un reloj de turno con las manecillas congeladas en la misma hora exacta desde hace décadas.",
        reaction: "...Las 04:17. Todavía conserva esa hora. Déjalo en la escotilla y vuelve a tu puesto, por favor."
    },
    traje_gancho: {
        id: "traje_gancho",
        name: "Atuendo en el Gancho",
        tier: "memory",
        sprite: "gift_traje_gancho",
        hearts: 2,
        instability: 6,
        portrait: "confused",
        desc: "Un traje veraniego terrestre colgado en un gancho metálico, etiquetado por M3R como «Uniforme de Playa Oficial».",
        reaction: "…¿Piloto? ¿Qué se supone exactamente que haga yo con esto detrás de un cristal lunar?"
    },
    llave_alada: {
        id: "llave_alada",
        name: "Llave Alada",
        tier: "unique",
        sprite: "gift_llave_alada",
        unique: true,
        hearts: 3,
        instability: 10,
        portrait: "surprised",
        desc: "Una llave de marfil y oro con dos alas talladas y un prisma de zafiro sintético en el eje. Abre el seguro de último recurso junto a la consola principal.",
        reaction: "…Esa llave llevaba sellada desde antes de que despertaras. Ven a la consola, piloto. Si vamos a abrirla, será contigo."
    },
    modulo_interceptor: {
        id: "modulo_interceptor",
        name: "Módulo Interceptor MK. 02-B",
        tier: "unique",
        sprite: "gift_modulo_interceptor",
        unique: true,
        hearts: 3,
        instability: 10,
        portrait: "serious",
        desc: "Un cartucho blindado de carmesí y oro con el sello del protocolo A.PHEM. Desbloquea el módulo rotativo Interceptor en la Armería.",
        reaction: "…MK. 02-B. Pensé que había enterrado este núcleo junto al antiguo protocolo A.PHEM. Pásalo por la escotilla, piloto… si vas a empuñarlo, úsalo antes de que te encuentren."
    },
    ...COMMON_GIFT_CATALOG
};

export const GIFT_IDS = Object.keys(GIFT_CATALOG);
export const MEMORY_GIFT_IDS = GIFT_IDS.filter((id) => GIFT_CATALOG[id]?.tier === "memory");
export const UNIQUE_GIFT_IDS = GIFT_IDS.filter((id) => GIFT_CATALOG[id]?.tier === "unique");
export const RANDOM_GIFT_IDS = GIFT_IDS.filter((id) => !GIFT_CATALOG[id]?.unique);

export const EXPLORE_SPEED_STEP = 0.06;
export function getExploreSpeedMult(save) {
    const lvl = Math.max(0, Math.min(4, Number(save?.upgrades?.exploreSpeed) || 0));
    return 1 + lvl * EXPLORE_SPEED_STEP;
}

// Rebalanced permanent combat upgrade tuning (keeps Flower upgrades helpful without eclipsing in-run builds!)
export const COMBAT_PERM_TUNING = {
    damagePerLvl: 0.06,          // Was +12%/nv (max +60%) -> now +6%/nv (max +30%)
    damageLabelPct: 6,
    fireRateFactor: 0.95,        // Was 0.91 (+9%/nv) -> now 0.95 (+5%/nv)
    fireRateLabelPct: 5,
    skillCdFactor: 0.94,         // Was 0.91 (-9%/nv) -> now 0.94 (-6%/nv)
    skillCdLabelPct: 6,
    projSpeedPerLvl: 0.09,       // Was +13%/nv -> now +9%/nv
    projSpeedLabelPct: 9,
    armorPerLvl: 2,              // Was -3/nv -> now -2/nv
    armorIFrames: 0.18,          // Was +0.25s/nv -> now +0.18s/nv
    homingLevels: [0, 0.36, 0.70, 1.08, 1.48],
    allyDmgPerLvl: 0.12          // Was +18%/nv -> now +12%/nv
};

// Shared pure & null-safe run stats factory (100% DOM-free) used across ALL game modes and save resumes.
export function createBaseRunStats(save, opts = {}) {
    const safeSave = save && typeof save === "object" ? save : {};
    const up = (safeSave.upgrades && typeof safeSave.upgrades === "object") ? safeSave.upgrades : {};
    const {
        hasBribe = false,
        baseMoveSpeed = 315,
        minHearts = 1,
        hpPerHeart = 20,
        hpScale = 1,
        minMaxHp = 0,
        forceNightVision = false,
        lightHaloScale = [140, 178, 222, 270, 326],
        lightConeScale = [0.47, 0.56, 0.66, 0.78, 0.92],
        lightDarkScale = [0.90, 0.87, 0.84, 0.80, 0.75],
        radarRangeScale = [0, 310, 460, 640, 860],
        startGold = undefined,
        preserve = null
    } = opts || {};

    const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
    const dmgLvl = Math.max(0, num(up.damage));
    const fireRateLvl = Math.max(0, num(up.fireRate));
    const skillCdLvl = Math.max(0, num(up.skillCd));
    const moveSpdLvl = Math.max(0, num(up.moveSpeed));
    const maxHpLvl = Math.max(0, num(up.maxHp));
    const accLvl = Math.max(0, num(up.accuracy));
    const amtLvl = Math.max(0, num(up.amount));
    const projSpdLvl = Math.max(0, num(up.projSpeed));
    const pierceLvl = Math.max(0, num(up.pierce));
    const homingLvl = Math.max(0, Math.min(4, Math.floor(num(up.homing))));
    const armorLvl = Math.max(0, num(up.armor));
    const goldLvl = Math.max(0, num(up.startGold));

    const maxHp = Math.max(
        minMaxHp,
        Math.max(minHearts, 1 + maxHpLvl + (safeSave.unlockedWing ? 1 : 0)) * hpPerHeart * hpScale
    );
    const skillCdFactor = Math.pow(COMBAT_PERM_TUNING.skillCdFactor, skillCdLvl);

    const lightRank = forceNightVision ? 4 : Math.max(0, Math.min(4, Math.floor(num(up.light))));
    const radarRank = forceNightVision ? 0 : Math.max(0, Math.min(4, Math.floor(num(up.radar))));
    const hasNightVision = Boolean(forceNightVision) || (lightRank >= 4 && radarRank >= 4 && num(up.nightVision) >= 1);
    const esc = computeEscotillaRunBonuses(safeSave);
    const radarIntArr = [0, 2.2, 1.75, 1.35, 1.0];
    const pact = computePactProfile(safeSave);
    const diff = getDifficultySpec(safeSave.difficulty);
    const baseHalo = lightHaloScale[lightRank] ?? 140;
    const baseDark = lightDarkScale[lightRank] ?? 0.90;

    const effMaxHp = maxHp + Math.round(esc.bonusMaxHp * hpScale);
    const effCdMult = skillCdFactor * esc.cdFactor;

    const out = {
        hp: effMaxHp,
        maxHp: effMaxHp,
        tookDamage: false,
        kills: 0,
        elapsedSec: 0,
        gold: startGold !== undefined ? num(startGold) : goldLvl * 15,
        goldGainMult: 1 + goldLvl * 0.12,
        minigameDoneThisRun: false,
        difficulty: diff.id,
        difficultyLabel: diff.label,
        playerDmgTakenMult: diff.playerDmgTakenMult,
        difficultyIFramesBonus: diff.iFramesBonus,
        difficultyHealDropBonus: diff.healDropBonus,
        pactHeat: pact.heat,
        pactIds: [...pact.activeIds],
        pactRewardMult: pact.rewardMult * diff.rewardMult,
        pactShopMult: pact.shopMult * diff.shopMult,
        pactHpMult: pact.hpMult * diff.hpMult,
        pactBossHpMult: pact.bossHpMult * diff.bossHpMult,
        pactEnemyHaste: pact.enemyHaste * diff.enemyHaste,
        pactExtraFoe: pact.extraFoe + diff.extraFoe,
        damageMult: (1 + dmgLvl * COMBAT_PERM_TUNING.damagePerLvl + esc.damageBonus) * (hasBribe ? 1.25 : 1),
        fireRateMult: Math.pow(COMBAT_PERM_TUNING.fireRateFactor, fireRateLvl) * esc.fireRateFactor,
        moveSpeed: Math.round(baseMoveSpeed * (1 + moveSpdLvl * 0.085 + esc.moveSpeedPct)),
        offCdMult: effCdMult,
        defCdMult: effCdMult,
        railDmgMult: 1,
        shieldDurBonus: 0,
        accuracyFactor: Math.max(0.06, (1 - accLvl * 0.185) * esc.spreadMult),
        accuracyRank: accLvl,
        spreadTighten: Math.max(0.45, (1 - accLvl * 0.08) * esc.spreadMult),
        bonusProjectiles: amtLvl + esc.bonusProjectiles,
        projSpeedMult: 1 + projSpdLvl * COMBAT_PERM_TUNING.projSpeedPerLvl + esc.projSpeedBonus,
        bonusPierce: pierceLvl + esc.bonusPierce,
        homingRate: (COMBAT_PERM_TUNING.homingLevels[homingLvl] || 0) + esc.homingRate,
        homingRank: homingLvl,
        allyDamageMult: 1 + homingLvl * COMBAT_PERM_TUNING.allyDmgPerLvl + esc.allyEchoBonus,
        bonusIFrames: armorLvl * COMBAT_PERM_TUNING.armorIFrames + esc.bonusIFrames,
        armorRank: armorLvl,
        armorReduction: armorLvl * COMBAT_PERM_TUNING.armorPerLvl + esc.bonusArmor,
        lightRank,
        lightHaloR: forceNightVision ? 420 : Math.round(baseHalo * pact.lightHaloMult * diff.lightHaloMult),
        lightOuterHalf: forceNightVision ? 1.0 : (lightConeScale[lightRank] ?? 0.47),
        lightDarkAlpha: forceNightVision ? 0 : Math.max(0.55, Math.min(0.96, baseDark + pact.darkBonus + diff.darkBonus)),
        lightBoostAlpha: forceNightVision ? 0 : (0.16 + lightRank * 0.02),
        nightVision: hasNightVision,
        siluetaEnabled: !forceNightVision && esc.siluetaEnabled,
        radarRank,
        radarRange: forceNightVision ? 0 : (radarRangeScale[radarRank] ?? 0),
        radarInterval: forceNightVision ? 2 : (radarIntArr[radarRank] ?? 2),
        boons: hasBribe ? ["Soborno +25%"] : [],
        boonFamilies: [],
        boonRoles: [],
        synergies: [],
        runChips: {},
        rareConversions: [],
        sobrepesoActive: false,
        sobrepesoProgress: {},
        escotillaRoomClearHeal: esc.roomClearHeal,
        escotillaMultiStatusDmgBonus: esc.multiStatusDmgBonus,
        escotillaFirstHitDmgBonus: esc.firstHitDmgBonus,
        escotillaRerolls: esc.rerolls,
        rarityLuckBonus: esc.rarityLuckBonus,
        escotillaRevivePct: esc.revivePct,
        escotillaReviveUsed: false,
        weaponMod: null,
        weaponAspect: null,
        weaponModules: [],
        skillMod: null,
        skillNodes: {},
        critChance: esc.critBonus,
        critDmgBonus: 0,
        voltChainRank: 0,
        knockbackMult: 1,
        oxidoDmgMult: 1,
        echoDmgMult: 1 + esc.allyEchoBonus,
        slamDmgMult: 1,
        dashVoltDmg: 0,
        dashSlamDmg: 0,
        dashHasteBonus: 0,
        dashHasteTimer: 0,
        siphonIcd: 0,
        secondFallEchoes: [],
        cryoBonusActive: false,
        oxidoShredActive: false,
        brumaAmpActive: false,
        extraLinkTargets: 0,
        linkShareBonus: 0,
        blastRadiusMult: 1,
        blastDmgMult: 1,
        shieldReflectBuff: 0,
        empMendUsedRoom: null
    };

    if (preserve && typeof preserve === "object") {
        const p = preserve;
        const posNumKeys = [
            "maxHp", "damageMult", "fireRateMult", "moveSpeed",
            "offCdMult", "defCdMult", "railDmgMult", "goldGainMult",
            "accuracyFactor", "spreadTighten", "projSpeedMult", "allyDamageMult"
        ];
        for (const k of posNumKeys) {
            if (Number.isFinite(p[k]) && p[k] > 0) out[k] = p[k];
        }
        const anyNumKeys = [
            "hp", "gold", "kills", "elapsedSec", "shieldDurBonus",
            "accuracyRank", "bonusProjectiles", "bonusPierce",
            "homingRate", "homingRank", "bonusIFrames", "armorRank", "armorReduction",
            "critChance", "voltChainRank", "shieldReflectBuff",
            "pactHeat", "pactRewardMult", "pactShopMult", "pactHpMult", "pactBossHpMult", "pactEnemyHaste", "pactExtraFoe"
        ];
        for (const k of anyNumKeys) {
            if (Number.isFinite(p[k])) out[k] = p[k];
        }
        // Difficulty live edits should always reflect the current save's difficulty cleanly
        if (typeof safeSave.difficulty === "string") {
            out.difficulty = diff.id;
            out.difficultyLabel = diff.label;
            out.playerDmgTakenMult = diff.playerDmgTakenMult;
            out.difficultyIFramesBonus = diff.iFramesBonus;
            out.difficultyHealDropBonus = diff.healDropBonus;
        }
        if (!Number.isFinite(p.hp)) out.hp = out.maxHp;

        for (const k of ["tookDamage", "minigameDoneThisRun", "_saphyDeuxBuffApplied", "sobrepesoActive", "escotillaReviveUsed"]) {
            if (typeof p[k] === "boolean") out[k] = p[k];
        }
        for (const k of ["boons", "boonFamilies", "boonRoles", "synergies", "pactIds", "rareConversions"]) {
            if (Array.isArray(p[k])) out[k] = [...p[k]];
        }
        if (p.sobrepesoProgress && typeof p.sobrepesoProgress === "object") out.sobrepesoProgress = { ...p.sobrepesoProgress };
        if (p.runChips && typeof p.runChips === "object") out.runChips = { ...p.runChips };
        for (const k of ["critDmgBonus", "knockbackMult", "oxidoDmgMult", "echoDmgMult", "slamDmgMult", "dashVoltDmg", "dashSlamDmg", "dashHasteBonus", "extraLinkTargets", "linkShareBonus", "blastRadiusMult", "blastDmgMult"]) {
            if (Number.isFinite(p[k])) out[k] = p[k];
        }
        for (const k of ["cryoBonusActive", "oxidoShredActive", "brumaAmpActive"]) {
            if (typeof p[k] === "boolean") out[k] = p[k];
        }
        if (typeof p.weaponMod === "string") out.weaponMod = p.weaponMod;
        if (typeof p.weaponAspect === "string") out.weaponAspect = p.weaponAspect;
        else if (out.weaponMod) out.weaponAspect = out.weaponMod;
        if (Array.isArray(p.weaponModules)) out.weaponModules = [...p.weaponModules];
        if (typeof p.skillMod === "string") out.skillMod = p.skillMod;
        if (p.skillNodes && typeof p.skillNodes === "object") {
            const cleaned = {};
            for (const [k, v] of Object.entries(p.skillNodes)) {
                if (Array.isArray(v)) cleaned[k] = [...v];
            }
            out.skillNodes = cleaned;
        }
        if (p.empMendUsedRoom !== undefined) out.empMendUsedRoom = p.empMendUsedRoom;
        if (p.intermissionGuests && typeof p.intermissionGuests === "object") out.intermissionGuests = p.intermissionGuests;
        if (p.blackBoxesRead && typeof p.blackBoxesRead === "object") out.blackBoxesRead = p.blackBoxesRead;
        if (Number.isFinite(p.baseExploreSpeed) && p.baseExploreSpeed > 0) out.baseExploreSpeed = p.baseExploreSpeed;
        if (Number.isFinite(p.baseCombatSpeed) && p.baseCombatSpeed > 0) out.baseCombatSpeed = p.baseCombatSpeed;
    }

    return out;
}

// Vampire Survivors-inspired Universal Passive Upgrades (work across ALL weapons & refund 100% into Fichas!)
export const PERMANENT_UPGRADES = [
    {
        key: "accuracy",
        icon: "up_accuracy",
        tier: "ECONÓMICA",
        title: "Precisión Óptica",
        shortTitle: "PRECISIÓN",
        desc: "Reduce dispersión (-18%/nv). En Katana da +9% crítico por tajo; en Pod acelera +14% el hackeo.",
        maxLevel: 5,
        costs: [2, 3, 5, 7, 9],
        statFmt: (lvl) => `${Math.min(99, 55 + lvl * 9)}% ESTABILIDAD`
    },
    {
        key: "damage",
        icon: "up_damage",
        tier: "ESTÁNDAR",
        title: "Potencia de Fuego",
        shortTitle: "DAÑO",
        desc: "Aumenta un +6% el daño base de todas las armas principales y habilidades.",
        maxLevel: 5,
        costs: [3, 5, 8, 11, 15],
        statFmt: (lvl) => `+${lvl * COMBAT_PERM_TUNING.damageLabelPct}% DAÑO`
    },
    {
        key: "fireRate",
        icon: "up_firerate",
        tier: "ESTÁNDAR",
        title: "Cadencia Acelerada",
        shortTitle: "CADENCIA",
        desc: "Reduce el intervalo entre disparos de cualquier arma principal un 5% por nivel.",
        maxLevel: 5,
        costs: [3, 5, 8, 11, 15],
        statFmt: (lvl) => `+${lvl * COMBAT_PERM_TUNING.fireRateLabelPct}% CADENCIA`
    },
    {
        key: "moveSpeed",
        icon: "up_movespeed",
        tier: "ECONÓMICA",
        title: "Propulsores Vectoriales",
        shortTitle: "VELOCIDAD",
        desc: "Incrementa la velocidad de vuelo de la nave un +8.5% por nivel.",
        maxLevel: 4,
        costs: [2, 4, 6, 9],
        statFmt: (lvl) => `+${Math.round(lvl * 8.5)}% MOTOR`
    },
    {
        key: "exploreSpeed",
        icon: "up_explorespeed",
        tier: "ECONÓMICA",
        title: "Propulsores de Crucero",
        shortTitle: "VEL. EXPLORA",
        desc: "Aumenta +6% tu velocidad al moverte fuera de combate (Refugio, pasillos, salas despejadas y exploración).",
        maxLevel: 4,
        costs: [2, 4, 7, 11],
        statFmt: (lvl) => lvl === 0 ? "VEL. BASE" : `+${lvl * 6}% EXPLORA`
    },
    {
        key: "maxHp",
        icon: "up_maxhp",
        tier: "ESTÁNDAR",
        title: "Integridad de Chasis",
        shortTitle: "VIDA MÁX.",
        desc: "Añade +20 de vida máxima (+1 corazón) permanente al iniciar cada incursión.",
        maxLevel: 4,
        costs: [4, 7, 11, 16],
        statFmt: (lvl) => `+${lvl * 20} VIDA`
    },
    {
        key: "skillCd",
        icon: "up_cooldown",
        tier: "ESTÁNDAR",
        title: "Condensador Táctico",
        shortTitle: "COOLDOWN",
        desc: "Reduce un 6% por nivel el tiempo de recarga de cualquier habilidad equipada.",
        maxLevel: 5,
        costs: [3, 5, 8, 12, 16],
        statFmt: (lvl) => `-${lvl * COMBAT_PERM_TUNING.skillCdLabelPct}% COOLDOWN`
    },
    {
        key: "projSpeed",
        icon: "up_projspeed",
        tier: "ECONÓMICA",
        title: "Velocidad Balística",
        shortTitle: "VEL. BALA",
        desc: "Aumenta +9% velocidad y alcance de proyectiles (en Katana amplía +10% el alcance del corte).",
        maxLevel: 4,
        costs: [2, 4, 6, 9],
        statFmt: (lvl) => `+${lvl * COMBAT_PERM_TUNING.projSpeedLabelPct}% ALCANCE`
    },
    {
        key: "pierce",
        icon: "up_pierce",
        tier: "AVANZADA",
        title: "Perforación Cinética",
        shortTitle: "PERFORACIÓN",
        desc: "Atraviesa +1 enemigo (en Katana lanza una onda de corte perforante; en Pod hackea a varios).",
        maxLevel: 2,
        costs: [7, 14],
        statFmt: (lvl) => `+${lvl} PERFORACIÓN`
    },
    {
        key: "amount",
        icon: "up_amount",
        tier: "ESPECIAL · CARA",
        title: "Duplicador Balístico",
        shortTitle: "PROYECTILES",
        desc: "Añade +1 proyectil extra (Lanza: +1 lanza; Katana: +24% tamaño/arco de corte; Pod: +1 disparo).",
        maxLevel: 2,
        costs: [10, 19],
        statFmt: (lvl) => `+${lvl} PROYECTIL`
    },
    {
        key: "homing",
        icon: "up_homing",
        tier: "PROTOTIPO · CARA",
        title: "Sistema de Guiado",
        shortTitle: "GUIADO LEVE",
        desc: "Curva perseguidor leve en disparos (Katana: micro-estocada al enemigo; Pod: +12% daño aliado).",
        maxLevel: 4,
        costs: [8, 13, 19, 27],
        statFmt: (lvl) => lvl === 0 ? "DESACTIVADO" : `GUIADO NV.${lvl} (${(lvl * 1.1).toFixed(1)}°)`
    },
    {
        key: "armor",
        icon: "up_armor",
        tier: "DEFENSIVA",
        title: "Blindaje Reactivo",
        shortTitle: "BLINDAJE",
        desc: "Reduce -2 el daño recibido por nivel (mín. 4), añade +0.18 s de escudo y aparta enemigos.",
        maxLevel: 3,
        costs: [3, 6, 10],
        statFmt: (lvl) => `-${lvl * COMBAT_PERM_TUNING.armorPerLvl} DAÑO / +${(lvl * COMBAT_PERM_TUNING.armorIFrames).toFixed(2)}s`
    },
    {
        key: "startGold",
        icon: "up_greed",
        tier: "ECONÓMICA",
        title: "Reserva & Magnetismo",
        shortTitle: "FORTUNA",
        desc: "Inicias con +15 Oro por nivel y obtienes +12% más Oro en todos los cofres.",
        maxLevel: 4,
        costs: [2, 4, 6, 9],
        statFmt: (lvl) => `+${lvl * 15} ORO / +${lvl * 12}%`
    },
    {
        key: "light",
        icon: "up_light",
        tier: "VISIBILIDAD",
        title: "Óptica de Linterna",
        shortTitle: "LUMINOSIDAD",
        desc: "Amplía el halo de tu nave y abre el cono de luz en salas oscuras. Requisito de Omnivisión.",
        maxLevel: 4,
        costs: [2, 4, 7, 10],
        statFmt: (lvl) => lvl === 0 ? "LUZ BASE" : `+${lvl * 30}% COBERTURA`
    },
    {
        key: "nightVision",
        icon: "up_nightvision",
        tier: "MAESTRÍA · CARA",
        title: "Omnivisión Táctica",
        shortTitle: "OMNIVISIÓN",
        desc: "Visión total del entorno sin oscuridad y detección visual directa de enemigos incluso detrás de muros.",
        maxLevel: 1,
        costs: [18],
        requires: [
            { key: "light", level: 4, label: "Linterna 4/4" },
            { key: "radar", level: 4, label: "Radar 4/4" }
        ],
        statFmt: (lvl) => lvl > 0 ? "OMNIVISIÓN ACTIVA" : "BLOQUEADO / OFF"
    },
    {
        key: "radar",
        icon: "up_radar",
        tier: "TÁCTICA",
        title: "Radar de Pulso",
        shortTitle: "RADAR",
        desc: "Enemigos ocultos o tras muros emiten pulsos de luz leves. Al máx. + Linterna máx. desbloquea Omnivisión.",
        maxLevel: 4,
        costs: [3, 6, 10, 15],
        statFmt: (lvl) => lvl === 0 ? "DESACTIVADO" : `PERÍMETRO ${[0, 310, 460, 640, 860][lvl]}m`
    }
];

export const SHOP_TACTICAL_POOL = [
    {
        id: "shop_heal",
        title: "Kit de Reparación (+20 ♥)",
        cost: 22,
        robotPitch: "Parche de casco grado lunar. Restaura 20 de vida (1 corazón) al instante.",
        saphyReact: "¿Tan rápido necesitas reparaciones? Bueno, mejor que verte estallar en la siguiente habitación.",
        saphyPortrait: "smug",
        apply(run) { run.hp = Math.min(run.maxHp, run.hp + 20); }
    },
    {
        id: "shop_dmg",
        title: "Mejora Simple: +20% Daño",
        cost: 32,
        robotPitch: "Calibración directa de potencia. +20% de daño durante toda esta incursión.",
        saphyReact: "Más daño limpio, sin complicaciones. Justo lo que hace falta en el Tablero.",
        saphyPortrait: "neutral",
        apply(run) { run.damageMult += 0.20; }
    },
    {
        id: "shop_cd",
        title: "Mejora Simple: -18% Cooldown",
        cost: 30,
        robotPitch: "Reduce el enfriamiento de tu habilidad un 18% durante toda la incursión.",
        saphyReact: "Menos espera entre descargas significa menos excusas si te acorralan.",
        saphyPortrait: "smug",
        apply(run) { run.offCdMult *= 0.82; run.defCdMult *= 0.82; }
    },
    {
        id: "shop_flower",
        title: "Flor Lunar Fresca (+1 Flor)",
        cost: 25,
        robotPitch: "Una Flor Lunar intacta. Permanece en tu inventario incluso si pierdes la conexión.",
        saphyReact: "Esa Flor se ve en buen estado... muy útil para tus mejoras en la escotilla.",
        saphyPortrait: "happy",
        apply(run, save) { save.flores += 1; }
    }
];

export function buildPasilloShopStock(shopMult = 1) {
    const mult = (Number.isFinite(Number(shopMult)) && Number(shopMult) > 0) ? Number(shopMult) : 1;
    const shuffled = [...SHOP_TACTICAL_POOL].sort(() => Math.random() - 0.5).slice(0, 2);
    const isMemoryRoll = Math.random() < 0.35;
    const pool = isMemoryRoll ? MEMORY_GIFT_IDS : COMMON_GIFT_IDS;
    const giftId = pool[(Math.random() * pool.length) | 0];
    const g = GIFT_CATALOG[giftId];
    const isMem = g?.tier === "memory";
    const baseCost = isMem ? MEMORY_GIFT_GOLD_COST : (g?.costGold || 28);
    return [
        { ...shuffled[0], cost: Math.round(shuffled[0].cost * mult), sold: false },
        { ...shuffled[1], cost: Math.round(shuffled[1].cost * mult), sold: false },
        {
            id: `shop_gift_${giftId}`,
            isGift: true,
            giftId,
            giftTier: g?.tier || "common",
            sprite: g?.sprite || "gift",
            title: isMem ? `Reliquia: ${g.name}` : `Detalle: ${g.name}`,
            cost: Math.round(baseCost * mult),
            ...(isMem ? { flowerCost: MEMORY_GIFT_FLOWER_COST } : {}),
            sold: false,
            robotPitch: isMem
                ? "Psst... reliquia especial de Objetos Perdidos. Esto sí guarda historia."
                : `Un detalle para el Refugio (${g?.buff?.shortTag || "buff"}). Bueno, bonito y discreto.`,
            saphyReact: isMem
                ? "¿Dónde sacaste algo tan viejo, chatarra? …Tráemelo con cuidado."
                : "¿Más chucherías para la consola? …Igual gracias, piloto.",
            saphyPortrait: isMem ? "surprised" : "neutral",
            apply(run, save) { save.gifts.push(giftId); }
        }
    ];
}
