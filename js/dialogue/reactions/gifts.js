// CHANNEL 2 — GAMEPLAY REACTION EVENTS: RELIC GIFTS
// Includes the iconic Lab Glasses ("actually") scene from LORE.md: comic imitation -> quiet heartbreak.

export function getGiftReactionScene(giftId, giftObj, save) {
    const firstTime = !save?.stats?.giftsGiven?.[giftId];

    if (giftId === "lentes_lab" && firstTime) {
        return {
            meta: "RELIQUIA // LENTES DE LABORATORIO",
            lines: [
                {
                    speaker: "SAPHYNIEL",
                    portrait: "surprised",
                    voiceSrc: "assets/audio/voice/story/gift_lentes.mp3",
                    voiceDurationSec: 31.71,
                    voiceVol: 1.12,
                    radioStatic: false,
                    voiceReplaceSegments: true,
                    voiceSegments: [
                        { t: 0.00,  end: 7.10,  portrait: "surprised", text: "...¿Unos lentes sin aumento? ¿Dónde encontraste esto? No me digas: la chatarra ambulante de los pasillos..." },
                        { t: 7.75,  end: 15.20, portrait: "actually",  text: "«Téc-ni-ca-men-te, unidad operativa, los parámetros de simulación lunar exigen disciplina absoluta y cero distracciones...»" },
                        { t: 15.52, end: 23.90, portrait: "happy",     text: "Jaja... así sonaba exactamente la doctora que diseñó esta estación. Se la pasaba ajustándose el armazón cada vez que alguien bromeaba." },
                        { t: 24.34, end: 26.75, portrait: "sad",       text: "...Ella siempre se los quitaba cuando sonreía." },
                        { t: 27.16, end: 31.30, portrait: "neutral",   text: "Gracias por traerlos, piloto. Los guardaré donde nadie pueda romperlos." }
                    ],
                    text: "...¿Unos lentes sin aumento? ¿Dónde encontraste esto? No me digas: la chatarra ambulante de los pasillos..."
                }
            ]
        };
    }

    if (giftId === "reloj_roto" && firstTime) {
        return {
            meta: "RELIQUIA // RELOJ DETENIDO",
            lines: [
                {
                    speaker: "SAPHYNIEL",
                    portrait: "shocked",
                    voiceSrc: "assets/audio/voice/story/gift_reloj.mp3",
                    voiceDurationSec: 18.61,
                    voiceVol: 1.12,
                    radioStatic: false,
                    voiceReplaceSegments: true,
                    voiceSegments: [
                        { t: 0.00,  end: 4.18,  portrait: "shocked", text: "Espera... ¿ese reloj marca las 04:17?" },
                        { t: 4.95,  end: 13.85, portrait: "sad",     text: "...Fue la hora exacta en la que la antena dejó de recibir respuesta. Creí que lo había arrojado lo bastante hondo bajo las tablas del Gran Teatro." },
                        { t: 14.50, end: 18.20, portrait: "worried", text: "Gracias por dármelo en lugar de quedártelo, piloto. ...De verdad." }
                    ],
                    text: "Espera... ¿ese reloj marca las 04:17?"
                }
            ]
        };
    }

    if (giftId === "cinta_blanca" && firstTime) {
        return {
            meta: "RELIQUIA // CINTA BLANCA",
            lines: [
                {
                    speaker: "SAPHYNIEL",
                    portrait: "confused",
                    voiceSrc: "assets/audio/voice/story/gift_cinta.mp3",
                    voiceDurationSec: 12.01,
                    voiceVol: 1.12,
                    radioStatic: false,
                    voiceReplaceSegments: true,
                    voiceSegments: [
                        { t: 0.00, end: 5.35,  portrait: "confused", text: "¿Una cinta blanca? No tiene ningún uso táctico para el chasis ni para el reactor..." },
                        { t: 5.92, end: 11.65, portrait: "happy",    text: "¿Me la trajiste solo porque pensaste que me gustaría? Qué gesto tan amable. ...Gracias." }
                    ],
                    text: "¿Una cinta blanca? No tiene ningún uso táctico para el chasis ni para el reactor..."
                }
            ]
        };
    }

    if (giftId === "flor_cristal" && firstTime) {
        return {
            meta: "RELIQUIA // FLOR DE CRISTAL",
            lines: [
                {
                    speaker: "SAPHYNIEL",
                    portrait: "surprised",
                    voiceSrc: "assets/audio/voice/story/gift_flor.mp3",
                    voiceDurationSec: 14.69,
                    voiceVol: 1.12,
                    radioStatic: false,
                    voiceReplaceSegments: true,
                    voiceSegments: [
                        { t: 0.00, end: 8.28,  portrait: "surprised", text: "Una flor tallada en vidrio del antiguo laboratorio botánico... A diferencia de las del Invernadero, esta nunca se marchita." },
                        { t: 8.70, end: 14.30, portrait: "happy",     text: "La pondré junto a mi consola. Al menos ahora no será todo gris de este lado de la pantalla." }
                    ],
                    text: "Una flor tallada en vidrio del antiguo laboratorio botánico... A diferencia de las del Invernadero, esta nunca se marchita."
                }
            ]
        };
    }

    return {
        meta: `AFINIDAD +${giftObj.hearts}`,
        lines: [{
            speaker: "SAPHYNIEL",
            portrait: giftObj.portrait || "happy",
            text: giftObj.reaction
        }]
    };
}
