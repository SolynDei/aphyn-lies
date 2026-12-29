// Pure DOM-free Shared Interactions & Cross-Dialogues between SAPHYNIEL and UNIDAD-M3R
// Covers:
//  - Short voiced Saphyniel whispers when buying a Gift (Caja de Obsequios) in M3R's stall
//  - Short diorama cameos (1 HP, -30% OFERTA, Gift hover, Taquero, Gachapon jackpot/nut, rerolls, loyalty)
//  - Shared-room scenes (Zona 1 shop, Zona 2 Camerino, Zona 3 Nodo C oblique reaction, Refugio bar welcome)
//  - Unique action reactions (lamp-breaking scold with Saphy, outfit glitch0417, >=15 Flores spent, Post-Deux M3R)

export const SAPHY_GIFT_BUY_WHISPERS = [
    { id: "shop_gift_1", text: "¿Piloto…?", voiceSrc: "assets/audio/voice/story/shop_gift_1.mp3", durSec: 1.07 },
    { id: "shop_gift_2", text: "¿Qué es eso?", voiceSrc: "assets/audio/voice/story/shop_gift_2.mp3", durSec: 1.32 },
    { id: "shop_gift_3", text: "¿Un… regalo?", voiceSrc: "assets/audio/voice/story/shop_gift_3.mp3", durSec: 1.24 },
    { id: "shop_gift_4", text: "¿Para qué compras eso…?", voiceSrc: "assets/audio/voice/story/shop_gift_4.mp3", durSec: 1.76 },
    { id: "shop_gift_5", text: "Hmm… qué discreto.", voiceSrc: "assets/audio/voice/story/shop_gift_5.mp3", durSec: 2.26 },
    { id: "shop_gift_6", text: "¿No es para mí, verdad?", voiceSrc: "assets/audio/voice/story/shop_gift_6.mp3", durSec: 1.91 },
    { id: "shop_gift_7", text: "Guárdalo bien, entonces.", voiceSrc: "assets/audio/voice/story/shop_gift_7.mp3", durSec: 1.94 },
    { id: "shop_gift_8", text: "Qué curioso te pones ahí.", voiceSrc: "assets/audio/voice/story/shop_gift_8.mp3", durSec: 2.01 }
];

export const M3R_REFUGIO_FLOWER_THRESHOLD = 15;

export function pickSaphyGiftWhisper(rng = Math.random) {
    return SAPHY_GIFT_BUY_WHISPERS[Math.floor(rng() * SAPHY_GIFT_BUY_WHISPERS.length) % SAPHY_GIFT_BUY_WHISPERS.length];
}

// Short calm 1-line cameos rendered inside the M3R diorama bottom strip (no modal interruption!).
export function getSaphyShopCameo(kind, { save = null, rng = Math.random } = {}) {
    const warm = (save?.affinity || 0) >= 3;
    switch (kind) {
        case "open_1hp":
            return { speaker: "SAPHYNIEL", text: warm ? "Un solo corazón y vienes de compras… toma el botiquín primero." : "Tu chasis está al límite. Prioriza la reparación antes de mirar lo demás." };
        case "hover_offer":
            return { speaker: "SAPHYNIEL", text: "Revisa bien el letrero rojo; no todo descuento sirve para tu chasis." };
        case "hover_gift":
            return { speaker: "SAPHYNIEL", text: warm ? "…¿Qué guarda esa caja sin marcar?" : "Objetos perdidos sin etiquetar. No te distraigas demasiado." };
        case "buy_gift": {
            const w = pickSaphyGiftWhisper(rng);
            return { speaker: "SAPHYNIEL", text: w.text, voiceSrc: w.voiceSrc, durSec: w.durSec };
        }
        case "taquero":
            return { speaker: "SAPHYNIEL", text: "…No me llamo así. Y quítate ese sombrero, chatarra." };
        case "gacha_jackpot":
            return { speaker: "SAPHYNIEL", text: warm ? "Qué pulso absurdo… al menos úsalo igual allá abajo." : "Resultado improbable registrado. Nada mal." };
        case "gacha_nut":
            return { speaker: "SAPHYNIEL", text: "Te lo dije. Te acaba de estafar una máquina de cápsulas." };
        case "reroll_many":
            return { speaker: "SAPHYNIEL", text: "¿De dónde sacas tanto Oro para seguir tocando ese timbre?" };
        case "loyalty":
            return { speaker: "SAPHYNIEL", text: warm ? "¿Ya tienes tarjeta de cliente frecuente? Qué peligro." : "Demasiado tiempo en el mostrador. Sigue avanzando." };
        default:
            return null;
    }
}

export function getSharedShopIntroDialogue(save = null) {
    const warm = (save?.affinity || 0) >= 3;
    return [
        {
            speaker: "SAPHYNIEL",
            portrait: "neutral",
            meta: "TIENDA // ENCUENTRO COMPARTIDO",
            voiceSrc: "assets/audio/voice/story/sm_z1_s1.mp3",
            voiceDurationSec: 4.64,
            voiceVol: 1.10,
            radioStatic: false,
            text: "Sigues atendiendo aquí abajo aunque nadie te envíe órdenes nuevas desde la central."
        },
        {
            speaker: "UNIDAD-M3R",
            portrait: "robot",
            voiceSrc: "assets/audio/voice/m3r/sm_z1_m1.mp3",
            voiceDurationSec: 5.32,
            voiceVol: 0.86,
            radioStatic: false,
            text: "¡Bip! Servicio ininterrumpido, operadora del vidrio. Si algún día baja en persona, el primer café va por la casa."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: warm ? "smug" : "neutral",
            voiceSrc: warm ? "assets/audio/voice/story/sm_z1_s2_warm.mp3" : "assets/audio/voice/story/sm_z1_s2_cold.mp3",
            voiceDurationSec: warm ? 5.44 : 3.90,
            voiceVol: 1.10,
            radioStatic: false,
            text: warm
                ? "…Lo pensaré. Mientras tanto, cuida al piloto y no le vendas tuercas flojas."
                : "No hace falta. Revisa tus suministros y continúa, unidad."
        }
    ];
}

export function getSharedLampsScoldLines(save = null) {
    const warm = (save?.affinity || 0) >= 3;
    return [{
        speaker: "SAPHYNIEL",
        portrait: warm ? "smug" : "serious",
        text: warm
            ? "Por eso no dejo nada frágil cerca de ti en el Refugio. Buena puntería, supongo."
            : "Por eso no dejo nada frágil en el Refugio. Continúa con la purga."
    }];
}

export function getCamerinoSharedDialogue(num = 1, save = null) {
    const warm = (save?.affinity || 0) >= 3;
    return [
        {
            speaker: "SAPHYNIEL",
            portrait: "neutral",
            meta: `CAMERINO ${num} // SAPHYNIEL Y M3R`,
            voiceSrc: "assets/audio/voice/story/sm_cam_s1.mp3",
            voiceDurationSec: 7.78,
            voiceVol: 1.10,
            radioStatic: false,
            text: "Cada vez que el telón baja, este robot ya está aquí atrás. Parece conocer obras que ni siquiera figuran en el archivo."
        },
        {
            speaker: "UNIDAD-M3R",
            portrait: "robot",
            voiceSrc: "assets/audio/voice/m3r/sm_cam_m1.mp3",
            voiceDurationSec: 5.85,
            voiceVol: 0.86,
            radioStatic: false,
            text: "Alguien tenía que guardar los intermedios, señora. Las marionetas no beben café… pero agradecen que la luz siga encendida."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: warm ? "sad" : "serious",
            voiceSrc: "assets/audio/voice/story/sm_cam_s2.mp3",
            voiceDurationSec: 4.74,
            voiceVol: 1.10,
            radioStatic: false,
            text: "…Sí. Supongo que nadie debería quedarse en un escenario a oscuras."
        }
    ];
}

export function getRealityNodeCSharedBanter(save = null) {
    const warm = (save?.affinity || 0) >= 3;
    return [
        {
            speaker: "SAPHYNIEL",
            portrait: "serious",
            voiceSrc: "assets/audio/voice/story/saphy_node_c_tense.mp3",
            voiceDurationSec: 6.86,
            voiceVol: 1.05,
            radioStatic: false,
            meta: "NODO C // SILENCIO",
            text: "…No vuelvas a mencionar a nadie de antes frente a esa puerta, chatarra. Ya tenemos suficiente con lo que espera adentro."
        },
        {
            speaker: "UNIDAD-M3R",
            portrait: "robot",
            voiceSrc: "assets/audio/voice/m3r/sm_nc_m1.mp3",
            voiceDurationSec: 3.41,
            voiceVol: 0.86,
            radioStatic: false,
            text: "…Entendido, operadora. La taza sigue ahí si algún día quiere volver."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: warm ? "worried" : "neutral",
            voiceSrc: "assets/audio/voice/story/sm_nc_s2.mp3",
            voiceDurationSec: 3.45,
            voiceVol: 1.10,
            radioStatic: false,
            text: "Cruza cuando estés listo, piloto. No hay prisa."
        }
    ];
}

export function getRefugioM3RWelcomeDialogue(save = null) {
    const warm = (save?.affinity || 0) >= 3;
    return [
        {
            speaker: "SAPHYNIEL",
            portrait: "neutral",
            voiceSrc: "assets/audio/voice/story/saphy_refugio_m3r.mp3",
            voiceDurationSec: 7.19,
            voiceVol: 1.05,
            radioStatic: false,
            meta: "REFUGIO // PUESTO M3R",
            text: "Así que ahora esa chatarra ocupa la barra de descanso… Supongo que al menos su café mantiene quietos los sensores."
        },
        {
            speaker: "UNIDAD-M3R",
            portrait: "robot",
            text: "¡Prometo no cobrar renta! Aquí acepto Flores Lunares a cambio de recuerdos, cápsulas y uno que otro sombrero."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: warm ? "smug" : "neutral",
            text: warm
                ? "Solo recuerda que las Flores no crecen solas. Elige con calma qué le compras."
                : "Administra bien tus Flores antes de gastarlas en curiosidades."
        }
    ];
}

export function getOutfitReactionDialogue(outfitId, save = null) {
    const warm = (save?.affinity || 0) >= 3;
    if (outfitId === "glitch0417") {
        return [
            {
                speaker: "SAPHYNIEL",
                portrait: "worried",
                voiceSrc: "assets/audio/voice/story/saphy_outfit_0417.mp3",
                voiceDurationSec: 6.62,
                voiceVol: 1.05,
                radioStatic: false,
                meta: "ALERTA // 04:17",
                text: "…Espera. ¿De dónde sacaste ese atuendo? Quítale esa hora de encima al robot. Ahora mismo."
            },
            {
                speaker: "UNIDAD-M3R",
                portrait: "robot",
                voiceSrc: "assets/audio/voice/m3r/sm_outfit_0417_m3r.mp3",
                voiceDurationSec: 3.24,
                voiceVol: 0.86,
                radioStatic: false,
                text: "Bip… disculpe, señora. Solo estaba probando el reloj del almacén trasero."
            }
        ];
    }
    if (outfitId === "taquero") {
        return [{
            speaker: "SAPHYNIEL",
            portrait: "confused",
            voiceSrc: "assets/audio/voice/story/sm_outfit_taquero.mp3",
            voiceDurationSec: 5.43,
            voiceVol: 1.05,
            radioStatic: false,
            text: "…Un sombrero en una base lunar. Qué bien aprovechadas las Flores Lunares, piloto."
        }];
    }
    if (outfitId === "barista") {
        return [{
            speaker: "SAPHYNIEL",
            portrait: warm ? "happy" : "neutral",
            voiceSrc: "assets/audio/voice/story/sm_outfit_barista.mp3",
            voiceDurationSec: 3.44,
            voiceVol: 1.05,
            radioStatic: false,
            text: "Al menos con visera parece un empleado real de la estación."
        }];
    }
    if (outfitId === "gala") {
        return [{
            speaker: "SAPHYNIEL",
            portrait: warm ? "smug" : "neutral",
            voiceSrc: "assets/audio/voice/story/sm_outfit_gala.mp3",
            voiceDurationSec: 5.05,
            voiceVol: 1.05,
            radioStatic: false,
            text: "Elegancia formal para vender café enlatado. Muy digno del Gran Teatro."
        }];
    }
    return null;
}

export function getRefugioFlowerSpendDialogue(save = null) {
    const warm = (save?.affinity || 0) >= 3;
    return [{
        speaker: "SAPHYNIEL",
        portrait: warm ? "smug" : "serious",
        meta: "REFUGIO // FLORES EN LA BARRA",
        voiceSrc: warm ? "assets/audio/voice/story/sm_spend_warm.mp3" : "assets/audio/voice/story/sm_spend_cold.mp3",
        voiceDurationSec: warm ? 8.28 : 6.11,
        voiceVol: 1.05,
        radioStatic: false,
        text: warm
            ? "Ya van bastantes Flores en la barra de M3R… no me quejo, pero acuérdate de que la Armería y el Invernadero también existen."
            : "Has desviado un volumen considerable de Flores a la cafetería. Procura no frenar tus mejoras."
    }];
}

export function getM3RPostDeuxDialogue() {
    return [
        {
            speaker: "UNIDAD-M3R",
            portrait: "robot",
            voiceSrc: "assets/audio/voice/m3r/post_deux.mp3",
            voiceDurationSec: 5.89,
            voiceVol: 0.86,
            radioStatic: false,
            meta: "REFUGIO // TRAS LA PLAZA",
            text: "…Por primera vez en mucho tiempo, dejó de vibrar el suelo allá abajo. Gracias por escucharlo antes de despedirte, piloto."
        }
    ];
}

export function getM3RTeleportArrivalDialogue(save = null) {
    const warm = (save?.affinity || 0) >= 3;
    return [
        {
            speaker: "UNIDAD-M3R",
            portrait: "robot",
            voiceSrc: "assets/audio/voice/m3r/m3r_bar_arrive_1.mp3",
            voiceDurationSec: 3.32,
            voiceVol: 0.86,
            radioStatic: false,
            meta: "MONITOREO // ENTREGA EXPRÉS",
            text: "Entrega exprés de cafetería. Perdón por la corriente de aire, operadora."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "confused",
            voiceSrc: "assets/audio/voice/story/m3r_bar_arrive_2.mp3",
            voiceDurationSec: 6.92,
            voiceVol: 1.08,
            voiceLock: true,
            radioStatic: false,
            meta: "MONITOREO // ENLACE PRINCIPAL",
            text: "…¿Un robot de Objetos Perdidos acaba de teletransportarse dentro del Refugio, justo frente a mi monitor principal?"
        },
        {
            speaker: "UNIDAD-M3R",
            portrait: "robot",
            voiceSrc: "assets/audio/voice/m3r/m3r_bar_arrive_3.mp3",
            voiceDurationSec: 6.96,
            voiceVol: 0.86,
            radioStatic: false,
            text: "Técnicamente es una tabla de madera reciclada con estilo. No tapo las cámaras, no hago cortocircuito, y sirvo el café tibio para el piloto."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "serious",
            voiceSrc: "assets/audio/voice/story/m3r_bar_arrive_4.mp3",
            voiceDurationSec: 8.68,
            voiceVol: 1.08,
            voiceLock: true,
            radioStatic: false,
            text: "Es increíble la cantidad de chatarra que logras concentrar en un solo metro cuadrado… Y ni siquiera preguntaste dónde había enchufes."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: warm ? "smug" : "neutral",
            voiceSrc: "assets/audio/voice/story/m3r_bar_arrive_5.mp3",
            voiceDurationSec: 9.92,
            voiceVol: 1.08,
            voiceLock: true,
            radioStatic: false,
            text: "…En fin. Si esa cafetería con patas evita que el piloto baje con las manos vacías, lo voy a dejar pasar. Pero que ni una tuerca toque mis cables."
        },
        {
            speaker: "UNIDAD-M3R",
            portrait: "robot",
            voiceSrc: "assets/audio/voice/m3r/m3r_bar_arrive_6.mp3",
            voiceDurationSec: 7.22,
            voiceVol: 0.86,
            radioStatic: false,
            meta: "REFUGIO // PUESTO M3R",
            text: "¡Trato hecho, operadora! Aquí acepto Flores Lunares por recuerdos, cápsulas y algún sombrero de dudoso gusto. Cuando gustes, piloto."
        }
    ];
}
