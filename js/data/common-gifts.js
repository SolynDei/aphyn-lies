// Common Repeatable Gifts Catalog (16 items — unique next-run buffs, NO Memory CG / NO full voice MP3)
// Dialogue uses Saphyniel's non-verbal Zelda-style vocal reactions (vocal-reactions.js) strictly.
// 100% DOM-free.

export const MAX_ACTIVE_GIFT_BUFFS = 3;
export const COMMON_GIFT_AFFINITY_EVERY = 3; // +1 Affinity on 1st and every 3rd common gift given

export const COMMON_GIFT_CATALOG = {
    cafe_lunar: {
        id: "cafe_lunar",
        name: "Café Lunar",
        tier: "common",
        sprite: "gift_cafe_lunar",
        costGold: 26,
        costFlowers: 3,
        hearts: 0,
        instability: 0,
        portrait: "happy",
        vocalFamily: "happy",
        buff: { id: "cafe_lunar", stat: "moveSpeedMult", value: 0.10, shortTag: "+10% VEL", label: "+10% Velocidad de movimiento" },
        desc: "Taza humeante de la cafetera de M3R. Afinado extra para moverte con soltura (+10% Vel.).",
        reactions: [
            "¿Café hasta acá arriba? Hmm… huele decente. Ya voy calentando motores; muévete rápido allá abajo.",
            "Taza recibida, piloto. Si te tomo la palabra con el sabor, mínimo deberías volar un poco más ágil."
        ]
    },
    estrella_papel: {
        id: "estrella_papel",
        name: "Estrella de Papel",
        tier: "common",
        sprite: "gift_estrella_papel",
        costGold: 28,
        costFlowers: 3,
        hearts: 0,
        instability: 0,
        portrait: "blush",
        vocalFamily: "blush",
        buff: { id: "estrella_papel", stat: "critChance", value: 0.08, shortTag: "+8% CRIT", label: "+8% Probabilidad crítica" },
        desc: "Doblada con paciencia entre turnos. Dicen que afina la puntería (+8% Crítico).",
        reactions: [
            "¿La doblaste tú mismo en el pasillo? Está… ligeramente torcida. Me la quedo junto al monitor.",
            "Oye, sí que da suerte. Te dejo los sensores afinados al punto débil para el próximo intento."
        ]
    },
    broche_luna: {
        id: "broche_luna",
        name: "Broche Lunar",
        tier: "common",
        sprite: "gift_broche_luna",
        costGold: 30,
        costFlowers: 4,
        hearts: 0,
        instability: 0,
        portrait: "surprised",
        vocalFamily: "surprised",
        buff: { id: "broche_luna", stat: "startShieldSec", value: 3.5, shortTag: "+3.5s ESCUDO", label: "+3.5s de Escudo inicial" },
        desc: "Insignia esmaltada en plata y zafiro. Refuerza la entrada a la zona (+3.5s Escudo, tope inicial).",
        reactions: [
            "¡Oh, qué limpio el esmalte! Lo pondré en el cuello de la camisa… solo para probar, obvio.",
            "Bonito detalle. Te mando un escudo extra al abrir compuertas para que regreses entero."
        ]
    },
    bufanda_tejida: {
        id: "bufanda_tejida",
        name: "Bufandita Tejida",
        tier: "common",
        sprite: "gift_bufanda_tejida",
        costGold: 30,
        costFlowers: 4,
        hearts: 0,
        instability: 0,
        portrait: "happy",
        vocalFamily: "happy",
        buff: { id: "bufanda_tejida", stat: "maxHpBonus", value: 20, shortTag: "+20 HP", label: "+20 Vida máxima" },
        desc: "Punto carmesí rescatado de bodega. Abriga el ánimo y el chasis (+20 HP Máx.).",
        reactions: [
            "Aunque la consola esté a temperatura estable, el rojo queda bien… No te burles si me la ves puesta.",
            "Te sienta pensar en el frío de los sectores bajos. Toma un refuerzo extra de chasis antes de bajar."
        ]
    },
    termo_tibio: {
        id: "termo_tibio",
        name: "Termo del Relicario",
        tier: "common",
        sprite: "gift_termo_tibio",
        costGold: 24,
        costFlowers: 3,
        hearts: 0,
        instability: 0,
        portrait: "neutral",
        vocalFamily: "neutral",
        buff: { id: "termo_tibio", stat: "startGoldBonus", value: 25, shortTag: "+25 ORO", label: "+25 Oro inicial" },
        desc: "Cilindro térmico con monedas pegadas a la base (+25 Oro al iniciar).",
        reactions: [
            "Mmm… suena a cambio suelto adentro. Si M3R no pregunta, tampoco digo nada. Buen hallazgo.",
            "Perfecto para guardias largas. Te separé el fondo de emergencia para que compres algo útil abajo."
        ]
    },
    brujula_rota: {
        id: "brujula_rota",
        name: "Brújula Obstinada",
        tier: "common",
        sprite: "gift_brujula_rota",
        costGold: 24,
        costFlowers: 3,
        hearts: 0,
        instability: 0,
        portrait: "confused",
        vocalFamily: "surprised",
        buff: { id: "brujula_rota", stat: "radarBonus", value: 180, shortTag: "+180m RADAR", label: "+180m de Radar inicial" },
        desc: "No apunta al norte lunar, pero detecta metal de lejos (+180m Radar).",
        reactions: [
            "Aquí no hay norte magnético, piloto… aunque la aguja sí vibra cuando te acercas. Curioso.",
            "Calibrada a ojo. Con suerte no te manda contra una pared; al menos verás las salas desde más lejos."
        ]
    },
    cinta_casette: {
        id: "cinta_casette",
        name: "Casete Gastado",
        tier: "common",
        sprite: "gift_cinta_casette",
        costGold: 28,
        costFlowers: 3,
        hearts: 0,
        instability: 0,
        portrait: "smug",
        vocalFamily: "happy",
        buff: { id: "cinta_casette", stat: "fireRateBoostPct", value: 0.12, shortTag: "+12% CAD.", label: "+12% Cadencia de fuego" },
        desc: "Cinta sin etiqueta con ritmo acelerado. Sincroniza tus disparos (+12% Cadencia).",
        reactions: [
            "¿Tienes reproductor para esto? Yo sí. Si te sincronizo los disparos al compás, no falles el ritmo.",
            "Pura estática los primeros tres segundos… y luego un temazo. Vamos a buen paso en el próximo intento."
        ]
    },
    galleta_estrella: {
        id: "galleta_estrella",
        name: "Galleta Estelar",
        tier: "common",
        sprite: "gift_galleta_estrella",
        costGold: 26,
        costFlowers: 3,
        hearts: 0,
        instability: 0,
        portrait: "excited",
        vocalFamily: "happy",
        buff: { id: "galleta_estrella", stat: "damageBonusPct", value: 0.10, shortTag: "+10% DAÑO", label: "+10% Daño global" },
        desc: "Glaseada con azúcar sintética y chispas de color (+10% Daño).",
        reactions: [
            "…Que quede claro que las flores eran mejores, pero no voy a rechazar una galleta intacta. Gracias.",
            "Crujiente después de tantos ciclos. Me subiste la moral… y a ti te subo la potencia de salida."
        ]
    },
    dado_marfil: {
        id: "dado_marfil",
        name: "Dado de Marfil",
        tier: "common",
        sprite: "gift_dado_marfil",
        costGold: 28,
        costFlowers: 3,
        hearts: 0,
        instability: 0,
        portrait: "smug",
        vocalFamily: "happy",
        buff: { id: "dado_marfil", stat: "goldGainBonus", value: 0.22, shortTag: "+22% ORO", label: "+22% Ganancia de Oro" },
        desc: "Pesa más en el lado del cinco. Atrae botín extra (+22% Oro).",
        reactions: [
            "Oye… está ligeramente cargado hacia el cinco. Me gusta cómo piensas. A ver si te rinde allá abajo.",
            "Dos lanzamientos seguidos en cinco. Guardado junto a las llaves para mejorar tus hallazgos."
        ]
    },
    frasco_luciernaga: {
        id: "frasco_luciernaga",
        name: "Frasco de Luciérnagas",
        tier: "common",
        sprite: "gift_frasco_luciernaga",
        costGold: 26,
        costFlowers: 3,
        hearts: 0,
        instability: 0,
        portrait: "surprised",
        vocalFamily: "surprised",
        buff: { id: "frasco_luciernaga", stat: "lightHaloBonus", value: 95, shortTag: "+95px LUZ", label: "+95px Halo de luz" },
        desc: "Chispas frías atrapadas en vidrio grueso. Despeja la oscuridad (+95px Luz).",
        reactions: [
            "…¿Son reflejos o de verdad laten? Hace mucho que no tenía una luz tibia de este lado de la consola.",
            "No iluminan la estación entera, pero bastan para que no tropieces en el primer pasillo oscuro."
        ]
    },
    pluma_zafiro: {
        id: "pluma_zafiro",
        name: "Pluma de Zafiro",
        tier: "common",
        sprite: "gift_pluma_zafiro",
        costGold: 30,
        costFlowers: 4,
        hearts: 0,
        instability: 0,
        portrait: "happy",
        vocalFamily: "neutral",
        buff: { id: "pluma_zafiro", stat: "skillCdBoostPct", value: 0.14, shortTag: "-14% CD", label: "-14% Enfriamiento de habilidad" },
        desc: "Plumín metálico de tinta azulada. Agiliza las órdenes tácticas (-14% Cooldown).",
        reactions: [
            "Escribe tan suave que dan ganas de dejar de teclear los informes. Gracias, piloto.",
            "Me ayuda a anotar tus rutas más limpio. Tendrás tus habilidades listas antes en el próximo descenso."
        ]
    },
    campanita_plata: {
        id: "campanita_plata",
        name: "Campanita de Plata",
        tier: "common",
        sprite: "gift_campanita_plata",
        costGold: 28,
        costFlowers: 3,
        hearts: 0,
        instability: 0,
        portrait: "happy",
        vocalFamily: "happy",
        buff: { id: "campanita_plata", stat: "iFramesBonus", value: 0.35, shortTag: "+0.35s INV.", label: "+0.35s Invulnerabilidad al golpe" },
        desc: "Tintinea justo a tiempo para alertar de impactos (+0.35s Invulnerabilidad).",
        reactions: [
            "Qué sonido tan limpio… la ataré cerca del interruptor del micrófono para no quedarme dormida.",
            "Si vuelve a sonar, ya sabes: esquiva rápido. Te dejo un respiro extra cada vez que te rocen."
        ]
    },
    nota_doblada: {
        id: "nota_doblada",
        name: "Nota Sellada",
        tier: "common",
        sprite: "gift_nota_doblada",
        costGold: 24,
        costFlowers: 3,
        hearts: 0,
        instability: 0,
        portrait: "blush",
        vocalFamily: "blush",
        buff: { id: "nota_doblada", stat: "projSpeedBonus", value: 0.15, shortTag: "+15% PROY.", label: "+15% Velocidad de proyectil" },
        desc: "Carta breve doblada con cera carmesí. Envío expreso (+15% Vel. proyectil).",
        reactions: [
            "…¿«Gracias por cubrirme hoy»? E-eso es parte del protocolo operativo, piloto… No la voy a tirar.",
            "Un sello intacto en el búnker es milagroso. Te acelero la telemetría de tiro para el siguiente intento."
        ]
    },
    peine_ambar: {
        id: "peine_ambar",
        name: "Peine de Ámbar",
        tier: "common",
        sprite: "gift_peine_ambar",
        costGold: 26,
        costFlowers: 3,
        hearts: 0,
        instability: 0,
        portrait: "neutral",
        vocalFamily: "neutral",
        buff: { id: "peine_ambar", stat: "armorBonus", value: 3, shortTag: "+3 ARM.", label: "+3 Reducción de daño (Armadura)" },
        desc: "Ámbar cálido pulido a mano. Suaviza los enredos y los golpes (+3 Armadura).",
        reactions: [
            "Con tanto viento estático junto a los servidores, esto me salva la vida. Literalmente.",
            "Nada mal el pulido. De paso te ajusté las placas laterales para que el primer rasguño duela menos."
        ]
    },
    llavero_nave: {
        id: "llavero_nave",
        name: "Llavero Mini-Nave",
        tier: "common",
        sprite: "gift_llavero_nave",
        costGold: 32,
        costFlowers: 4,
        hearts: 0,
        instability: 0,
        portrait: "excited",
        vocalFamily: "happy",
        buff: { id: "llavero_nave", stat: "pierceBonus", value: 1, shortTag: "+1 PERF.", label: "+1 Perforación de proyectil" },
        desc: "Miniatura casi exacta de tu chasis con punta afinada (+1 Perforación).",
        reactions: [
            "¡Es idéntica a tu unidad! Le faltan tres abolladuras, pero captura bien la pose. La cuelgo en la consola.",
            "Con ese aguijón al frente dan ganas de atravesar filas enteras. Te activo +1 perforación abajo."
        ]
    },
    canica_nebula: {
        id: "canica_nebula",
        name: "Canica Nébulosa",
        tier: "common",
        sprite: "gift_canica_nebula",
        costGold: 30,
        costFlowers: 4,
        hearts: 0,
        instability: 0,
        portrait: "surprised",
        vocalFamily: "surprised",
        buff: { id: "canica_nebula", stat: "allyDmgBonus", value: 0.12, shortTag: "+12% ALIADO", label: "+12% Daño de aliado/apoyo" },
        desc: "Remolino violeta y oro atrapado en cristal. Refuerza el enlace de apoyo (+12% Aliado).",
        reactions: [
            "Parece una galaxia chiquita… si la giro contra la lámpara se ve el mismo tono que tu rastro al hacer dash.",
            "Me encanta. Me pone de buen humor para cubrirte las espaldas con un poco más de fuerza."
        ]
    }
};

export const COMMON_GIFT_IDS = Object.keys(COMMON_GIFT_CATALOG);

export function rollCommonGiftId(save = null, rng = Math.random) {
    const owned = new Set(Array.isArray(save?.gifts) ? save.gifts : []);
    const active = new Set(Array.isArray(save?.activeGiftBuffs) ? save.activeGiftBuffs : []);
    const fresh = COMMON_GIFT_IDS.filter((id) => !owned.has(id) && !active.has(id));
    const pool = fresh.length >= 4 ? fresh : COMMON_GIFT_IDS;
    return pool[Math.floor(rng() * pool.length) % pool.length];
}

export function pickCommonGiftReaction(gift, save = null, rng = Math.random) {
    const list = Array.isArray(gift?.reactions) && gift.reactions.length
        ? gift.reactions
        : [gift?.reaction || "Gracias por el detalle, piloto."];
    const seed = Number(save?.stats?.commonGiftsGiven || 0);
    return list[(seed + Math.floor(rng() * list.length)) % list.length];
}

export function applyCommonGiftBuffsToRun(run, ship, giftIds = []) {
    if (!run || !Array.isArray(giftIds) || !giftIds.length) return [];
    const seen = new Set();
    const appliedLabels = [];

    for (const rawId of giftIds) {
        if (seen.has(rawId)) continue;
        const g = COMMON_GIFT_CATALOG[rawId];
        if (!g?.buff) continue;
        seen.add(rawId);
        const { stat, value, shortTag } = g.buff;
        if (stat === "moveSpeedMult") {
            run.moveSpeed = Math.round((run.moveSpeed || 315) * (1 + value));
        } else if (stat === "critChance") {
            run.critChance = Math.min(0.95, (run.critChance || 0) + value);
        } else if (stat === "startShieldSec" && ship) {
            ship.shieldTimer = Math.max(ship.shieldTimer || 0, value);
        } else if (stat === "maxHpBonus") {
            run.maxHp = (run.maxHp || 60) + value;
            run.hp = Math.min(run.maxHp, (run.hp || 60) + value);
        } else if (stat === "startGoldBonus") {
            run.gold = (run.gold || 0) + value;
        } else if (stat === "radarBonus") {
            run.radarRange = (run.radarRange || 0) + value;
        } else if (stat === "fireRateBoostPct") {
            run.fireRateMult = Math.max(0.35, (run.fireRateMult || 1) * (1 - value));
        } else if (stat === "damageBonusPct") {
            run.damageMult = (run.damageMult || 1) + value;
        } else if (stat === "goldGainBonus") {
            run.goldGainMult = (run.goldGainMult || 1) + value;
        } else if (stat === "lightHaloBonus") {
            run.lightHaloR = (run.lightHaloR || 140) + value;
        } else if (stat === "skillCdBoostPct") {
            run.offCdMult = (run.offCdMult || 1) * (1 - value);
            run.defCdMult = (run.defCdMult || 1) * (1 - value);
        } else if (stat === "iFramesBonus") {
            run.bonusIFrames = (run.bonusIFrames || 0) + value;
        } else if (stat === "projSpeedBonus") {
            run.projSpeedMult = (run.projSpeedMult || 1) + value;
        } else if (stat === "armorBonus") {
            run.armorReduction = (run.armorReduction || 0) + value;
        } else if (stat === "pierceBonus") {
            run.bonusPierce = (run.bonusPierce || 0) + value;
        } else if (stat === "allyDmgBonus") {
            run.allyDamageMult = (run.allyDamageMult || 1) + value;
        }
        appliedLabels.push(`${g.name} (${shortTag})`);
        if (Array.isArray(run.boons)) run.boons.push(`${g.name} (${shortTag})`);
    }
    return appliedLabels;
}
