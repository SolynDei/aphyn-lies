// CHANNEL 3 — UNIDAD-M3R (Lost & Found + Cafeteria Robot) & Saphyniel Shop Scripts

import { addInstability } from "../../core/save.js";
import { computePactProfile } from "../../data/pacts.js";

export function getFirstShopMeetingLines(save = null, { saphyPresent = false } = {}) {
    const withSaphy = Boolean(saphyPresent && save?.refugioQuest?.locatorGiven);
    if (!withSaphy) {
        return [
            {
                speaker: "UNIDAD-M3R",
                portrait: "robot",
                voiceSrc: "assets/audio/voice/m3r/first_shop_1.mp3",
                voiceDurationSec: 9.68,
                voiceVol: 0.86,
                radioStatic: false,
                meta: "TIENDA // OBJETOS PERDIDOS Y CAFETERÍA",
                text: "¡BEEP! ¡Un cliente en turno activo! Soy UNIDAD-M3R, encargado de Cafetería y Objetos Perdidos de la Base Relicario. Mi última orden fue no cerrar hasta que salga el último empleado.",
                choices: [
                    {
                        label: "«¿Qué clase de objetos perdidos guardas aquí?»",
                        onPick: () => { if (save) addInstability(save, 3); },
                        lines: [
                            {
                                speaker: "UNIDAD-M3R",
                                portrait: "robot",
                                voiceSrc: "assets/audio/voice/m3r/first_shop_2.mp3",
                                voiceDurationSec: 6.34,
                                voiceVol: 0.86,
                                radioStatic: false,
                                text: "Pequeñas reliquias que alguien arrojó al Búnker hace tiempo... Paquetes discretos, ideales para recordar cosas importantes."
                            },
                            {
                                speaker: "UNIDAD-M3R",
                                portrait: "robot",
                                voiceSrc: "assets/audio/voice/m3r/first_shop_solo_close.mp3",
                                voiceDurationSec: 3.91,
                                voiceVol: 0.86,
                                radioStatic: false,
                                text: "No le digas a la jefa de la pantalla que te lo conté, piloto… ¡mira el mostrador con calma!"
                            }
                        ]
                    },
                    {
                        label: "«Recibido. Muéstrame tus suministros.»",
                        lines: [
                            {
                                speaker: "UNIDAD-M3R",
                                portrait: "robot",
                                voiceSrc: "assets/audio/voice/m3r/first_shop_solo_ok.mp3",
                                voiceDurationSec: 2.70,
                                voiceVol: 0.86,
                                radioStatic: false,
                                text: "¡Enseguida! Siempre es un placer atender en el Relicario."
                            }
                        ]
                    }
                ]
            }
        ];
    }
    return [
        {
            speaker: "UNIDAD-M3R",
            portrait: "robot",
            voiceSrc: "assets/audio/voice/m3r/first_shop_1.mp3",
            voiceDurationSec: 9.68,
            voiceVol: 0.86,
            radioStatic: false,
            meta: "TIENDA // OBJETOS PERDIDOS Y CAFETERÍA",
            text: "¡BEEP! ¡Un cliente en turno activo! Soy UNIDAD-M3R, encargado de Cafetería y Objetos Perdidos de la Base Relicario. Mi última orden fue no cerrar hasta que salga el último empleado."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "neutral",
            voiceSrc: "assets/audio/voice/story/first_shop_saphy.mp3",
            voiceDurationSec: 5.99,
            voiceVol: 1.12,
            radioStatic: false,
            text: "Ignora su discurso, unidad. Solo cambia tus Fichas de Turno por módulos útiles y sigue adelante.",
            choices: [
                {
                    label: "«¿Qué clase de objetos perdidos guardas aquí?»",
                    onPick: () => { if (save) addInstability(save, 3); },
                    lines: [
                        {
                            speaker: "UNIDAD-M3R",
                            portrait: "robot",
                            voiceSrc: "assets/audio/voice/m3r/first_shop_2.mp3",
                            voiceDurationSec: 6.34,
                            voiceVol: 0.86,
                            radioStatic: false,
                            text: "Pequeñas reliquias que alguien arrojó al Búnker hace tiempo... Paquetes discretos, ideales para recordar cosas importantes."
                        },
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

function getShopBuildZoneContext(save = null, run = null) {
    const weaponId = save?.equippedWeapon || "pulse";
    const skillId = save?.equippedSkill || null;
    const zone = Math.max(1, Number(save?.highestFloor) || 1);
    const synergiesCount = Array.isArray(run?.synergies) ? run.synergies.length : 0;
    const aff = save?.affinity || 0;
    const warm = aff >= 2;
    const close = aff >= 4;

    if (synergiesCount > 0) {
        return {
            m3rNote: "¡BEEP! Detecto una sinergia activa en su chasis. Tengo suministros perfectos para rematar esa configuración.",
            saphyNote: close
                ? "Con esa sinergia que armaste, cualquier módulo extra de esta cafetera te va a rendir el doble."
                : (warm
                    ? "Parece que ya estás combinando módulos en serio... revisa si alguno te redondea la sinergia."
                    : "Unidad con sinergia activa detectada. Selecciona suministros compatibles con tu build."),
            saphyPortrait: close ? "happy" : (warm ? "smug" : "neutral")
        };
    }
    if (weaponId === "pod" || zone >= 3) {
        return {
            m3rNote: "¡Atención! Registro frecuencia de zona profunda y enlace táctico avanzado. Inventario listo para turno exigente.",
            saphyNote: close
                ? "Ya llegaste hasta lo más hondo antes, así que no escatimes en mejoras si llevas Fichas encima."
                : (warm
                    ? "Para las zonas profundas no basta con puntería. Compra algo útil antes de seguir bajando."
                    : "Acceso a Zona 3 registrado. Prioriza eficiencia ofensiva y reservas de resistencia."),
            saphyPortrait: close ? "worried" : (warm ? "serious" : "neutral")
        };
    }
    if (weaponId === "katana" || zone >= 2) {
        return {
            m3rNote: "¡BEEP! Desbloqueo de sector intermedio confirmado; su arsenal luce afinado para un combate elegante.",
            saphyNote: close
                ? "Llevas buen ritmo desde que superaste la Zona 1. Mira bien qué te ofrece antes de cruzar el telón."
                : (warm
                    ? "Con lo que traes equipado de la Zona 2, al menos ya no pareces un dron recién ensamblado."
                    : "Registro de Zona 2 activo. Evalúa estas 3 ofertas y reanuda la purga."),
            saphyPortrait: close ? "happy" : (warm ? "smug" : "neutral")
        };
    }
    if (weaponId === "lance" || weaponId === "shotgun") {
        const wepLabel = weaponId === "lance" ? "Lanza de Armería" : "Escopeta de Fragmentos";
        return {
            m3rNote: `¡BEEP! Módulo ${wepLabel} identificado. Mis artículos combinan de maravilla con armamento de Armería.`,
            saphyNote: close
                ? `Veo que elegiste ${wepLabel} en el pedestal. Toma algo que complemente su cadencia.`
                : (warm
                    ? `Así que bajaste con ${wepLabel}... no olvides equilibrar tu alcance con estas ofertas.`
                    : `Armamento especializado (${wepLabel}) verificado. Adquiere módulos de apoyo si el saldo lo permite.`),
            saphyPortrait: warm ? "smug" : "neutral"
        };
    }
    if (skillId) {
        return {
            m3rNote: "¡Módulo de Habilidad Lunar activo! Aquí hay calibraciones frescas para complementar su disparo secundario.",
            saphyNote: close
                ? "Tu Habilidad Lunar responde bien abajo; si ves algo para acelerar recargas, aprovéchalo."
                : (warm
                    ? "No dejes que esta cafetera ambulante te cobre de más... aunque sus módulos sí ayudan con tu habilidad."
                    : "Módulo secundario operativo. Revisa los suministros rápido y continúa con la purga."),
            saphyPortrait: warm ? "smug" : "neutral"
        };
    }
    return {
        m3rNote: null,
        saphyNote: close
            ? "No dejes que esta cafetera ambulante te cobre de más... aunque sus módulos sí ayudan abajo."
            : (warm
                ? "No dejes que esta cafetera ambulante te cobre de más... aunque sus módulos sí ayudan abajo."
                : "Revisa los suministros rápido y continúa con la purga del sector."),
        saphyPortrait: warm ? "smug" : "neutral"
    };
}

export function getShopIntroLines(goldNow, choices, save = null, run = null, saphyPresent = false) {
    const ctx = getShopBuildZoneContext(save, run);
    const pactTaxActive = Boolean(save && computePactProfile(save).shopMult > 1);
    const taxPrefix = pactTaxActive ? "¡BEEP! Tarifa de Turno del Pacto activa (+35% en precios). " : "";
    const robotLine = ctx.m3rNote
        ? `${taxPrefix}${ctx.m3rNote} Tengo 3 ofertas exactas disponibles. Saldo actual: ${goldNow} de Oro / Fichas.`
        : (pactTaxActive
            ? `${taxPrefix}Las órdenes del turno son estrictas, pero las 3 ofertas siguen frescas. Saldo actual: ${goldNow} de Oro / Fichas.`
            : `¡Bienvenido al puesto de turno! Tengo 3 ofertas exactas disponibles. Saldo actual: ${goldNow} de Oro / Fichas.`);

    const saphyText = pactTaxActive
        ? "Con esa Tarifa de Turno del Pacto activa, los precios subieron un 35%. Revisa bien tus Fichas antes de gastar."
        : ctx.saphyNote;

    if (!saphyPresent || !save?.refugioQuest?.locatorGiven) {
        return [{
            speaker: "UNIDAD-M3R",
            portrait: "robot",
            text: robotLine,
            choices
        }];
    }
    return [
        {
            speaker: "UNIDAD-M3R",
            portrait: "robot",
            text: robotLine
        },
        {
            speaker: "SAPHYNIEL",
            portrait: pactTaxActive ? "smug" : ctx.saphyPortrait,
            text: saphyText,
            choices
        }
    ];
}

export function getShopReturnLines(goldNow, hasRemaining, choices, save = null, run = null) {
    const ctx = save || run ? getShopBuildZoneContext(save, run) : null;
    const pactTaxActive = Boolean(save && computePactProfile(save).shopMult > 1);
    const zoneTag = (save?.highestFloor || 1) >= 2 ? ` para el Piso ${save.highestFloor}` : "";
    const taxNote = pactTaxActive ? " Recuerde que la Tarifa de Turno del Pacto (+35%) sigue aplicada." : "";
    return [{
        speaker: "UNIDAD-M3R",
        portrait: "robot",
        text: hasRemaining
            ? (ctx?.m3rNote
                ? `¿Algo más para su configuración${zoneTag}?${taxNote} Saldo actual: ${goldNow}.`
                : `¿Algo más del inventario de turno?${taxNote} Saldo actual: ${goldNow}.`)
            : "Inventario agotado por este pasillo. ¡Cuídese mucho allá abajo, joven piloto!",
        choices
    }];
}

export function getShopBrokeLines(goldNow, cost, alreadyCommented, save = null, saphyPresent = false) {
    if (alreadyCommented || !saphyPresent || !save?.refugioQuest?.locatorGiven) {
        return [{ speaker: "UNIDAD-M3R", portrait: "robot", text: `Saldo insuficiente (${goldNow}/${cost}).` }];
    }
    const warm = (save?.affinity || 0) >= 2;
    return [
        { speaker: "UNIDAD-M3R", portrait: "robot", text: `Fondos insuficientes. Necesitas ${cost} (tienes ${goldNow}).` },
        {
            speaker: "SAPHYNIEL",
            portrait: warm ? "smug" : "serious",
            text: warm ? "¿Sin Fichas suficientes? Qué pena... mejor saquea otro par de salas." : "Fondos insuficientes. No pierdas tiempo aquí."
        }
    ];
}

export function getShopPurchaseLines(item, saphyPresent = false) {
    if (!saphyPresent) {
        return [{ speaker: "UNIDAD-M3R", portrait: "robot", text: item.robotPitch }];
    }
    return [
        { speaker: "UNIDAD-M3R", portrait: "robot", text: item.robotPitch },
        { speaker: "SAPHYNIEL", portrait: item.saphyPortrait || "neutral", text: item.saphyReact }
    ];
}
