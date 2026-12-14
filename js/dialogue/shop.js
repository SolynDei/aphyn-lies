// UNIDAD-M3R (Robot Merchant) + Saphyniel Shared Narrative Shop Scripts

export function getFirstShopMeetingLines() {
    return [
        {
            speaker: "UNIDAD-M3R",
            portrait: "robot",
            meta: "TIENDA // PRIMER CONTACTO",
            text: "¡BEEP! ¡Un piloto nuevo con pulso estable! Soy UNIDAD-M3R, comerciante clandestino autorizado por... bueno, por mí mismo."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "angry",
            text: "¡¿Cómo sigues metiendo ese puesto de chatarra en mis pasillos?! Piloto, no le hagas mucho caso a sus discursos.",
            choices: [
                {
                    label: "«¿Vendes cosas que Saphyniel no tiene?»",
                    lines: [
                        { speaker: "UNIDAD-M3R", portrait: "robot", text: "¡Afirmativo! Módulos tácticos y... ciertos Obsequios discretos que el sistema del Búnker olvidó registrar." },
                        { speaker: "SAPHYNIEL", portrait: "confused", text: "¿Obsequios? ¿De qué está hablando esta cafetera?" }
                    ]
                },
                {
                    label: "«Encantado, UNIDAD-M3R. Enséñame qué tienes.»",
                    lines: [
                        { speaker: "UNIDAD-M3R", portrait: "robot", text: "¡Qué modales tan refinados! Te haré buen trato... dentro de los límites de la economía lunar." }
                    ]
                }
            ]
        }
    ];
}

export function getShopIntroLines(goldNow, choices) {
    return [
        {
            speaker: "UNIDAD-M3R",
            portrait: "robot",
            text: `¡Saludos, piloto! Tengo 3 ofertas exactas para este pasillo. Saldo actual: ${goldNow} de Oro.`
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "smug",
            text: "No dejes que esta chatarra te time... aunque admito que sus módulos sirven para aguantar un poco más allá abajo.",
            choices
        }
    ];
}

export function getShopReturnLines(goldNow, hasRemaining, choices) {
    return [{
        speaker: "UNIDAD-M3R",
        portrait: "robot",
        text: hasRemaining
            ? `¿Algo más del inventario, piloto? Saldo actual: ${goldNow} de Oro.`
            : "Inventario agotado por este pasillo. ¡Buena suerte en la siguiente sala, cliente!",
        choices
    }];
}

export function getShopBrokeLines(goldNow, cost, alreadyCommented) {
    if (alreadyCommented) {
        return [{ speaker: "UNIDAD-M3R", portrait: "robot", text: `Saldo insuficiente (${goldNow}/${cost} Oro).` }];
    }
    return [
        { speaker: "UNIDAD-M3R", portrait: "robot", text: `Fondos insuficientes, piloto. Necesitas ${cost} de Oro (tienes ${goldNow}).` },
        { speaker: "SAPHYNIEL", portrait: "smug", text: "¿Sin oro suficiente? Qué pena... mejor regresa a saquear cofres." }
    ];
}

export function getShopPurchaseLines(item) {
    return [
        { speaker: "UNIDAD-M3R", portrait: "robot", text: item.robotPitch },
        { speaker: "SAPHYNIEL", portrait: item.saphyPortrait || "neutral", text: item.saphyReact }
    ];
}
