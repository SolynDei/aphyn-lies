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
                    voiceDurationSec: 30.71,
                    voiceVol: 1.12,
                    radioStatic: false,
                    voiceReplaceSegments: true,
                    voiceSegments: [
                        { t: 0.00,  end: 6.95,  portrait: "surprised", text: "...¿Unos lentes sin aumento? ¿Dónde encontraste esto? No me digas: la chatarra ambulante de los pasillos..." },
                        { t: 7.58,  end: 14.87, portrait: "actually",  text: "«Téc-ni-ca-men-te, unidad operativa, los parámetros de simulación lunar exigen disciplina absoluta y cero distracciones...»" },
                        { t: 15.19, end: 23.39, portrait: "happy",     text: "Jaja... así sonaba exactamente la doctora que diseñó esta estación. Se la pasaba ajustándose el armazón cada vez que alguien bromeaba." },
                        { t: 23.82, end: 26.18, portrait: "sad",       text: "...Ella siempre se los quitaba cuando sonreía." },
                        { t: 26.58, end: 30.63, portrait: "neutral",   text: "Gracias por traerlos, piloto. Los guardaré donde nadie pueda romperlos." }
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
                    portrait: "worried",
                    voiceSrc: "assets/audio/voice/story/gift_reloj.mp3",
                    voiceDurationSec: 16.97,
                    voiceVol: 1.12,
                    radioStatic: false,
                    voiceReplaceSegments: true,
                    voiceSegments: [
                        { t: 0.00,  end: 3.88,  portrait: "worried", text: "Espera... ¿ese reloj marca las 04:17?" },
                        { t: 4.59,  end: 12.85, portrait: "sad",     text: "...Fue la hora exacta en la que la antena dejó de recibir respuesta. Creí que lo había arrojado lo bastante hondo bajo las tablas del Gran Teatro." },
                        { t: 13.46, end: 16.89, portrait: "worried", text: "Gracias por dármelo en lugar de quedártelo, piloto. ...De verdad." }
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
                    portrait: "neutral",
                    voiceSrc: "assets/audio/voice/story/gift_cinta.mp3",
                    voiceDurationSec: 11.70,
                    voiceVol: 1.12,
                    radioStatic: false,
                    voiceReplaceSegments: true,
                    voiceSegments: [
                        { t: 0.00, end: 5.34,  portrait: "neutral", text: "¿Una cinta blanca? No tiene ningún uso táctico para el chasis ni para el reactor..." },
                        { t: 5.90, end: 11.62, portrait: "happy",    text: "¿Me la trajiste solo porque pensaste que me gustaría? Qué gesto tan amable. ...Gracias." }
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
                    voiceDurationSec: 13.29,
                    voiceVol: 1.12,
                    radioStatic: false,
                    voiceReplaceSegments: true,
                    voiceSegments: [
                        { t: 0.00, end: 7.65,  portrait: "surprised", text: "Una flor tallada en vidrio del antiguo laboratorio botánico... A diferencia de las del Invernadero, esta nunca se marchita." },
                        { t: 8.04, end: 13.21, portrait: "happy",     text: "La pondré junto a mi consola. Al menos ahora no será todo gris de este lado de la pantalla." }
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
