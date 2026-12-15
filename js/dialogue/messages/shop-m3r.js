// CHANNEL 3 — UNIDAD-M3R (Lost & Found + Cafeteria Robot) & Saphyniel Shop Scripts

import { addInstability } from "../../core/save.js";

export function getFirstShopMeetingLines(save = null) {
    if (!save?.refugioQuest?.locatorGiven) {
        return [
            {
                speaker: "UNIDAD-M3R",
                portrait: "robot",
                meta: "TIENDA // OBJETOS PERDIDOS Y CAFETERÍA",
                text: "¡BEEP! ¡Un cliente en turno activo! Soy UNIDAD-M3R, encargado de Cafetería y Objetos Perdidos de la Base Relicario. Mi última orden fue no cerrar hasta que salga el último empleado.",
                choices: [
                    {
                        label: "«Recibido. Muéstrame tus suministros.»",
                        lines: [{ speaker: "UNIDAD-M3R", portrait: "robot", text: "¡Enseguida! Siempre es un placer atender en el Relicario." }]
                    }
                ]
            }
        ];
    }
    return [
        {
            speaker: "UNIDAD-M3R",
            portrait: "robot",
            meta: "TIENDA // OBJETOS PERDIDOS Y CAFETERÍA",
            text: "¡BEEP! ¡Un cliente en turno activo! Soy UNIDAD-M3R, encargado de Cafetería y Objetos Perdidos de la Base Relicario. Mi última orden fue no cerrar hasta que salga el último empleado."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "deadpan",
            text: "Ignora su discurso, unidad. Solo cambia tus Fichas de Turno por módulos útiles y sigue adelante.",
            choices: [
                {
                    label: "«¿Qué clase de objetos perdidos guardas aquí?»",
                    onPick: () => { if (save) addInstability(save, 8); },
                    lines: [
                        { speaker: "UNIDAD-M3R", portrait: "robot", text: "Pequeñas reliquias que alguien arrojó al Búnker hace tiempo... Paquetes discretos, ideales para recordar cosas importantes." },
                        { speaker: "SAPHYNIEL", portrait: "serious", text: "Suficiente charla, chatarra. Limítate a mostrar tu inventario." }
                    ]
                },
                {
                    label: "«Recibido. Muéstrame tus suministros.»",
                    lines: [
                        { speaker: "UNIDAD-M3R", portrait: "robot", text: "¡Enseguida! Siempre es un placer atender en el Relicario." }
                    ]
                }
            ]
        }
    ];
}

export function getShopIntroLines(goldNow, choices, save = null) {
    if (!save?.refugioQuest?.locatorGiven) {
        return [{
            speaker: "UNIDAD-M3R",
            portrait: "robot",
            text: `¡Bienvenido al puesto de turno! Tengo 3 ofertas exactas disponibles. Saldo actual: ${goldNow} de Oro / Fichas.`,
            choices
        }];
    }
    const warm = (save?.affinity || 0) >= 2;
    return [
        {
            speaker: "UNIDAD-M3R",
            portrait: "robot",
            text: `¡Bienvenido al puesto de turno! Tengo 3 ofertas exactas disponibles. Saldo actual: ${goldNow} de Oro / Fichas.`
        },
        {
            speaker: "SAPHYNIEL",
            portrait: warm ? "smug" : "deadpan",
            text: warm
                ? "No dejes que esta cafetera ambulante te cobre de más... aunque sus módulos sí ayudan abajo."
                : "Revisa los suministros rápido y continúa con la purga del sector.",
            choices
        }
    ];
}

export function getShopReturnLines(goldNow, hasRemaining, choices) {
    return [{
        speaker: "UNIDAD-M3R",
        portrait: "robot",
        text: hasRemaining
            ? `¿Algo más del inventario de turno? Saldo actual: ${goldNow}.`
            : "Inventario agotado por este pasillo. ¡Cuídese mucho allá abajo, joven piloto!",
        choices
    }];
}

export function getShopBrokeLines(goldNow, cost, alreadyCommented, save = null) {
    if (alreadyCommented || !save?.refugioQuest?.locatorGiven) {
        return [{ speaker: "UNIDAD-M3R", portrait: "robot", text: `Saldo insuficiente (${goldNow}/${cost}).` }];
    }
    const warm = (save?.affinity || 0) >= 2;
    return [
        { speaker: "UNIDAD-M3R", portrait: "robot", text: `Fondos insuficientes. Necesitas ${cost} (tienes ${goldNow}).` },
        {
            speaker: "SAPHYNIEL",
            portrait: warm ? "smug" : "deadpan",
            text: warm ? "¿Sin Fichas suficientes? Qué pena... mejor saquea otro par de salas." : "Fondos insuficientes. No pierdas tiempo aquí."
        }
    ];
}

export function getShopPurchaseLines(item) {
    return [
        { speaker: "UNIDAD-M3R", portrait: "robot", text: item.robotPitch },
        { speaker: "SAPHYNIEL", portrait: item.saphyPortrait || "neutral", text: item.saphyReact }
    ];
}
