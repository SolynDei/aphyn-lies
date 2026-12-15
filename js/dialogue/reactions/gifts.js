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
                    text: "...¿Unos lentes sin aumento? ¿Dónde encontraste esto? No me digas: la chatarra ambulante de los pasillos..."
                },
                {
                    speaker: "SAPHYNIEL",
                    portrait: "actually",
                    text: "«Téc-ni-ca-men-te, unidad operativa, los parámetros de simulación lunar exigen disciplina absoluta y cero distracciones...»"
                },
                {
                    speaker: "SAPHYNIEL",
                    portrait: "happy",
                    text: "Jaja... así sonaba exactamente la doctora que diseñó esta estación. Se la pasaba ajustándose el armazón cada vez que alguien bromeaba."
                },
                {
                    speaker: "SAPHYNIEL",
                    portrait: "sad",
                    text: "...Ella siempre se los quitaba cuando sonreía."
                },
                {
                    speaker: "SAPHYNIEL",
                    portrait: "flustered",
                    text: "Ehm— gracias por traerlos, piloto. Los guardaré donde nadie pueda romperlos."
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
                    text: "Espera... ¿ese reloj marca las 04:17?"
                },
                {
                    speaker: "SAPHYNIEL",
                    portrait: "sad",
                    text: "...Fue la hora exacta en la que la antena dejó de recibir respuesta. Creí que lo había arrojado lo bastante hondo en Las Cadenas."
                },
                {
                    speaker: "SAPHYNIEL",
                    portrait: "worried",
                    text: "Gracias por dármelo en lugar de quedártelo, piloto. ...De verdad."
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
                    text: "¿Una cinta blanca? No tiene ningún uso táctico para el chasis ni para el reactor..."
                },
                {
                    speaker: "SAPHYNIEL",
                    portrait: "flustered",
                    text: "¿Me la trajiste solo porque... creíste que me gustaría? Qué unidad tan rara eres. ...Gracias."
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
                    text: "Una flor tallada en vidrio del antiguo laboratorio botánico... A diferencia de las del Invernadero, esta nunca se marchita."
                },
                {
                    speaker: "SAPHYNIEL",
                    portrait: "happy",
                    text: "La pondré junto a mi consola. Al menos ahora no será todo gris de este lado de la pantalla."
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
