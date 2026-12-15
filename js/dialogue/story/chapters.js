// CHANNEL 1 — LINEAR MAIN STORY CHAPTERS (El Relicario Silencioso)
// Ordered canonical story progression. Highest priority. NEVER repeat once seen!

import { CHANNELS } from "../narrative-engine.js";
import { addInstability } from "../../core/save.js";

// Hidden Lore Logs uncovered by breaching Cracked Secret Walls in the Búnker
export const LORE_LOGS = [
    {
        id: "lore_1",
        title: "ARCHIVO LUNAR #01 // REGISTRO DE TURNO",
        lines: [
            { speaker: "ARCHIVO LUNAR", portrait: "neutral", text: "[REGISTRO #01 — BASE RELICARIO]: El último transbordador de evacuación hacia la Tierra fue cancelado hace 64,200 días. La antena principal registra silencio absoluto en todas las frecuencias." },
            { speaker: "ARCHIVO LUNAR", portrait: "serious", text: "[NOTA DE MANTENIMIENTO]: Las divisiones del Tablero siguen ejecutando simulacros esperando órdenes de comandantes que jamás regresaron." }
        ]
    },
    {
        id: "lore_2",
        title: "ARCHIVO LUNAR #02 // SELLOS DEL REFUGIO",
        lines: [
            { speaker: "ARCHIVO LUNAR", portrait: "neutral", text: "[REGISTRO #02 — SEGURIDAD]: Los sellos de aislamiento del Sector 00 no fueron instalados por Aphyl. La firma biométrica de autorización pertenece a la operadora SAPHYNIEL." },
            { speaker: "ARCHIVO LUNAR", portrait: "sad", text: "[ANEXO]: «Si desconecto el Refugio del Núcleo, mi otra mitad no podrá apagar la unidad mientras descansa. Aunque yo tampoco vuelva a cruzar esa puerta.»" }
        ]
    },
    {
        id: "lore_3",
        title: "ARCHIVO LUNAR #03 // PROTOCOLO A.P.H.Y.L.",
        lines: [
            { speaker: "ARCHIVO LUNAR", portrait: "serious", text: "[REGISTRO #03 — NÚCLEO]: Protocolo de Apagado Perpetuo de Hábitat y Letargo (A.P.H.Y.L.) bifurcado en dos instancias. Instancia 01: Aceptación y cierre. Instancia 02: Preservación de enlace." },
            { speaker: "ARCHIVO LUNAR", portrait: "sad", text: "[ADVERTENCIA DE SISTEMA]: Bóveda de Chasis en ciclo #418. Anomalía detectada: la unidad reconstruida muestra patrones de apego recurrentes." }
        ]
    }
];

export const STORY_CHAPTERS = [
    // CAPÍTULO 1: Tras el primer intento real en el Búnker (Saphy sigue fría, refuerza la purga)
    {
        id: "story_ch1_first_return",
        channel: CHANNELS.STORY,
        once: true,
        meta: "HISTORIA // CAPÍTULO 01",
        when: ({ save }) => (save.attempts || 0) >= 1 && (save.storyChapter || 0) === 0,
        onConsume: ({ save }) => { save.storyChapter = 1; },
        lines: ({ save, onInstability }) => [
            {
                speaker: "SAPHYNIEL",
                portrait: "neutral",
                text: "Integridad restaurada. El teletransporte de emergencia funcionó dentro de los márgenes aceptables."
            },
            {
                speaker: "SAPHYNIEL",
                portrait: "serious",
                text: "Las Fichas de Turno que recogiste se quedaron abajo, pero las Flores Lunares y cualquier objeto de tu compartimento regresan contigo. Las piezas del Piso 1 ya se están replicando de nuevo."
            },
            {
                speaker: "SAPHYNIEL",
                portrait: "neutral",
                text: "Usa la escotilla si necesitas reforzar tu casco antes de bajar otra vez. Mantener los niveles estables es tu única prioridad.",
                choices: [
                    {
                        label: "«Entendido. Volveré a descender para purgar el sector.»",
                        replyPortrait: "neutral",
                        reply: "Bien. Sin preguntas innecesarias. Ese es el comportamiento que espero de una unidad operativa."
                    },
                    {
                        label: "«¿Por qué siguen reproduciéndose si nadie controla el Tablero?»",
                        onPick: () => { addInstability(save, 8); onInstability?.(8); },
                        lines: [
                            { speaker: "SAPHYNIEL", portrait: "serious", text: "Rutinas automáticas de fabricación. Llevan demasiado tiempo encendidas sin supervisión humana." },
                            { speaker: "SAPHYNIEL", portrait: "neutral", text: "No pienses de más en eso. Haz tu turno." }
                        ]
                    }
                ]
            }
        ]
    },

    // CAPÍTULO 2: Alcanzar el Piso 2 (Las Cadenas — grietas en la fachada fría)
    {
        id: "story_ch2_floor2_echoes",
        channel: CHANNELS.STORY,
        once: true,
        meta: "HISTORIA // CAPÍTULO 02",
        when: ({ save }) => (save.highestFloor || 1) >= 2 && (save.storyChapter || 0) <= 1,
        onConsume: ({ save }) => { save.storyChapter = 2; },
        lines: ({ save, onInstability }) => [
            {
                speaker: "SAPHYNIEL",
                portrait: "serious",
                text: "Llegaste al Piso 2... Las Cadenas. No esperaba que limpiaras el Tablero tan rápido."
            },
            {
                speaker: "SAPHYNIEL",
                portrait: "worried",
                text: "Escucha: en ese depósito hay restos de chasis antiguos y unidades defectuosas. Si ves drones parecidos a tu modelo... ignóralos. Son piezas de repuesto dañadas."
            },
            {
                speaker: "SAPHYNIEL",
                portrait: "neutral",
                text: "Concéntrate en estabilizar el nivel y no te detengas a escanear chatarra vieja.",
                choices: [
                    {
                        label: "«Afirmativo. Ignoraré los chasis inactivos.»",
                        replyPortrait: "neutral",
                        reply: "Perfecto. Procura regresar de una pieza... reparar el teletransporte consume demasiada energía."
                    },
                    {
                        label: "«Se parecían demasiado a los de la bóveda donde desperté.»",
                        onPick: () => { addInstability(save, 12); onInstability?.(12); },
                        lines: [
                            { speaker: "SAPHYNIEL", portrait: "shocked", text: "...Es fabricación en serie, unidad. Todos los drones de enlace salen del mismo molde." },
                            { speaker: "SAPHYNIEL", portrait: "sad", text: "No empieces a imaginar cosas donde solo hay metal." }
                        ]
                    }
                ]
            }
        ]
    },

    // CAPÍTULO 3: Alcanzar el Piso 3 (El Olvido — la sospecha irreversible)
    {
        id: "story_ch3_floor3_silence",
        channel: CHANNELS.STORY,
        once: true,
        meta: "HISTORIA // CAPÍTULO 03",
        when: ({ save }) => (save.highestFloor || 1) >= 3 && (save.storyChapter || 0) <= 2,
        onConsume: ({ save }) => { save.storyChapter = 3; },
        lines: ({ save, onInstability }) => [
            {
                speaker: "SAPHYNIEL",
                portrait: "worried",
                text: "Ya cruzaste hacia el Piso 3... la Antena del Núcleo."
            },
            {
                speaker: "SAPHYNIEL",
                portrait: "sad",
                text: "Escúchame un segundo, piloto. Ahí abajo el sistema repite ecos viejos y registros rotos sobre la Tierra. Si tu escáner lee cifras imposibles sobre días sin respuesta... es corrupción de Aphyl."
            },
            {
                speaker: "SAPHYNIEL",
                portrait: "serious",
                text: "¿No prefieres quedarte hoy arriba un rato? El Invernadero está tranquilo y los niveles del Piso 1 ya bastan por ahora...",
                choices: [
                    {
                        label: "«¿Tienes miedo de lo que hay en la antena?»",
                        onPick: () => { addInstability(save, 15); onInstability?.(15); },
                        lines: [
                            { speaker: "SAPHYNIEL", portrait: "sad", text: "...No es miedo a la antena. Es miedo a lo que pasa siempre después de que llegas al final." },
                            { speaker: "SAPHYNIEL", portrait: "flustered", text: "Olvida lo que dije. Haz lo que debas hacer." }
                        ]
                    },
                    {
                        label: "«Terminaré la misión. Restableceré la señal.»",
                        replyPortrait: "sad",
                        reply: "...Siempre dices lo mismo cuando llegas tan lejos. Ve con cuidado."
                    }
                ]
            }
        ]
    }
];

// Normal Ending ("El Mismo Mañana") — Additional 2 Secret Endings remain pending Saphy's future design!
export function getNormalEndingResetDialogue() {
    return [
        {
            speaker: "SISTEMA",
            portrait: "neutral",
            meta: "NÚCLEO // REINICIO DE CICLO",
            text: "[ANOMALÍA NEUTRALIZADA. TRANSFERENCIA DE CONCIENCIA COMPLETADA. BORRANDO MEMORIA RECIENTE...]"
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "happy",
            meta: "REFUGIO // EL MISMO MAÑANA",
            text: "...¡Oh, vaya! Al fin llega un piloto nuevo desde la Tierra. Bienvenido a la Base Relicario. Me alegra tanto volver a verte."
        }
    ];
}
