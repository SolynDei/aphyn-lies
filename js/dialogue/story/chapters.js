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
            { speaker: "ARCHIVO LUNAR", portrait: "neutral", text: "[REGISTRO #01 — BASE RELICARIO]: El último transbordador de evacuación hacia la Tierra fue cancelado el año 2420 a las 04:17 AM (hace 65,745 días · 180 años). La antena principal registra silencio absoluto en todas las frecuencias." },
            { speaker: "ARCHIVO LUNAR", portrait: "serious", text: "[NOTA DE MANTENIMIENTO]: Las divisiones del Tablero siguen ejecutando simulacros esperando órdenes de comandantes que jamás regresaron." }
        ]
    },
    {
        id: "lore_2",
        title: "ARCHIVO LUNAR #02 // SELLOS DEL REFUGIO",
        lines: [
            { speaker: "ARCHIVO LUNAR", portrait: "neutral", text: "[REGISTRO #02 — SEGURIDAD]: Los sellos de aislamiento del Sector 00 no fueron instalados por Aphyn. La firma biométrica de autorización pertenece a la operadora SAPHYNIEL." },
            { speaker: "ARCHIVO LUNAR", portrait: "sad", text: "[ANEXO]: «Si desconecto el Refugio del Núcleo, mi otra mitad no podrá apagar la unidad mientras descansa. Aunque yo tampoco vuelva a cruzar esa puerta.»" }
        ]
    },
    {
        id: "lore_3",
        title: "ARCHIVO LUNAR #03 // PROTOCOLO A.P.H.Y.N.",
        lines: [
            { speaker: "ARCHIVO LUNAR", portrait: "serious", text: "[REGISTRO #03 — NÚCLEO]: Protocolo de Apagado Perpetuo de Hábitat y Núcleo (A.P.H.Y.N.) bifurcado en dos instancias. Instancia 01: Aceptación y descanso definitivo. Instancia 02: Preservación de enlace y reinicio." },
            { speaker: "ARCHIVO LUNAR", portrait: "sad", text: "[ADVERTENCIA DE SISTEMA]: Bóveda de Chasis en ciclo #418 (Año 2600). Anomalía detectada: la unidad reconstruida muestra patrones de apego recurrentes." }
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
                voiceSrc: "assets/audio/voice/story/ch1_return.mp3",
                voiceDurationSec: 24.88,
                voiceVol: 1.12,
                radioStatic: false,
                voiceReplaceSegments: true,
                voiceSegments: [
                    { t: 0.00,  end: 6.10,  portrait: "neutral", text: "Integridad restaurada. El teletransporte de emergencia funcionó dentro de los márgenes aceptables." },
                    { t: 6.51,  end: 17.27, portrait: "serious", text: "Las Fichas de Turno que recogiste se quedaron abajo, pero las Flores Lunares y cualquier objeto de tu compartimento regresan contigo. Las piezas del Piso 1 ya se están replicando de nuevo." },
                    { t: 17.78, end: 24.80, portrait: "neutral", text: "Usa la escotilla si necesitas reforzar tu casco antes de bajar otra vez. Mantener los niveles estables es tu única prioridad." }
                ],
                text: "Integridad restaurada. El teletransporte de emergencia funcionó dentro de los márgenes aceptables.",
                choices: [
                    {
                        label: "«Entendido. Volveré a descender para purgar el sector.»",
                        lines: [
                            { speaker: "SAPHYNIEL", portrait: "neutral", voiceSrc: "assets/audio/voice/story/ch1_r1.mp3", voiceDurationSec: 6.13, voiceVol: 1.12, radioStatic: false, text: "Bien. Sin preguntas innecesarias. Ese es el comportamiento que espero de una unidad operativa." }
                        ]
                    },
                    {
                        label: "«¿Por qué siguen reproduciéndose si nadie controla el Tablero?»",
                        onPick: () => { addInstability(save, 5); onInstability?.(5); },
                        lines: [
                            { speaker: "SAPHYNIEL", portrait: "serious", voiceSrc: "assets/audio/voice/story/ch1_r2a.mp3", voiceDurationSec: 6.05, voiceVol: 1.12, radioStatic: false, text: "Rutinas automáticas de fabricación. Llevan demasiado tiempo encendidas sin supervisión humana." },
                            { speaker: "SAPHYNIEL", portrait: "neutral", voiceSrc: "assets/audio/voice/story/ch1_r2b.mp3", voiceDurationSec: 2.84, voiceVol: 1.12, radioStatic: false, text: "No pienses de más en eso. Haz tu turno." }
                        ]
                    }
                ]
            }
        ]
    },

    // CAPÍTULO 2: Alcanzar el Piso 2 (El Gran Teatro — grietas en la fachada fría)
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
                voiceSrc: "assets/audio/voice/story/ch2_theater.mp3",
                voiceDurationSec: 22.71,
                voiceVol: 1.12,
                radioStatic: false,
                voiceReplaceSegments: true,
                voiceSegments: [
                    { t: 0.00,  end: 5.82,  portrait: "serious", text: "Llegaste a la Zona 2... El Gran Teatro. No esperaba que limpiaras el Tablero tan rápido." },
                    { t: 6.15,  end: 17.81, portrait: "worried", text: "Escucha: detrás de las cortinas de ese escenario hay extras descartados y chasis antiguos. Si ves figuras parecidas a tu modelo... ignóralas. Son utilería vieja que se quedó sin papel." },
                    { t: 18.20, end: 22.63, portrait: "neutral", text: "Concéntrate en estabilizar el nivel y no te detengas a escanear chatarra vieja." }
                ],
                text: "Llegaste a la Zona 2... El Gran Teatro. No esperaba que limpiaras el Tablero tan rápido.",
                choices: [
                    {
                        label: "«Afirmativo. Ignoraré los chasis inactivos.»",
                        lines: [
                            { speaker: "SAPHYNIEL", portrait: "neutral", voiceSrc: "assets/audio/voice/story/ch2_r1.mp3", voiceDurationSec: 6.36, voiceVol: 1.12, radioStatic: false, text: "Perfecto. Procura regresar de una pieza... reparar el teletransporte consume demasiada energía." }
                        ]
                    },
                    {
                        label: "«Se parecían demasiado a los de la bóveda donde desperté.»",
                        onPick: () => { addInstability(save, 7); onInstability?.(7); },
                        lines: [
                            { speaker: "SAPHYNIEL", portrait: "serious", voiceSrc: "assets/audio/voice/story/ch2_r2a.mp3", voiceDurationSec: 5.69, voiceVol: 1.12, radioStatic: false, text: "...Es fabricación en serie, unidad. Todos los drones de enlace salen del mismo molde." },
                            { speaker: "SAPHYNIEL", portrait: "sad", voiceSrc: "assets/audio/voice/story/ch2_r2b.mp3", voiceDurationSec: 3.53, voiceVol: 1.12, radioStatic: false, text: "No empieces a imaginar cosas donde solo hay metal." }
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
                voiceSrc: "assets/audio/voice/story/ch3_reality.mp3",
                voiceDurationSec: 27.27,
                voiceVol: 1.12,
                radioStatic: false,
                voiceReplaceSegments: true,
                voiceSegments: [
                    { t: 0.00,  end: 5.10,  portrait: "worried", text: "Ya cruzaste hacia la Zona 3... La Realidad, camino a la Antena del Núcleo." },
                    { t: 5.51,  end: 20.23, portrait: "sad",     text: "Escúchame un segundo, piloto. Ahí abajo el cielo es una proyección y los registros repiten ecos del año 2420. Si tu escáner lee cifras imposibles sobre días sin respuesta... ignóralo. Es interferencia de Aphyn." },
                    { t: 20.82, end: 27.19, portrait: "serious", text: "¿No prefieres quedarte hoy arriba un rato? El Invernadero está tranquilo y los niveles del Piso 1 ya bastan por ahora..." }
                ],
                text: "Ya cruzaste hacia la Zona 3... La Realidad, camino a la Antena del Núcleo.",
                choices: [
                    {
                        label: "«¿Tienes miedo de lo que hay en la antena?»",
                        onPick: () => { addInstability(save, 9); onInstability?.(9); },
                        lines: [
                            { speaker: "SAPHYNIEL", portrait: "sad", voiceSrc: "assets/audio/voice/story/ch3_r1a.mp3", voiceDurationSec: 6.18, voiceVol: 1.12, radioStatic: false, text: "...No es miedo a la antena. Es miedo a lo que pasa siempre después de que llegas al final." },
                            { speaker: "SAPHYNIEL", portrait: "serious", voiceSrc: "assets/audio/voice/story/ch3_r1b.mp3", voiceDurationSec: 2.85, voiceVol: 1.12, radioStatic: false, text: "Olvida lo que dije. Haz lo que debas hacer." }
                        ]
                    },
                    {
                        label: "«Terminaré la misión. Restableceré la señal.»",
                        lines: [
                            { speaker: "SAPHYNIEL", portrait: "sad", voiceSrc: "assets/audio/voice/story/ch3_r2.mp3", voiceDurationSec: 4.77, voiceVol: 1.12, radioStatic: false, text: "...Siempre dices lo mismo cuando llegas tan lejos. Ve con cuidado." }
                        ]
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
            voiceSrc: "assets/audio/voice/story/ending_normal_saphy.mp3",
            voiceDurationSec: 8.68,
            voiceVol: 1.12,
            radioStatic: false,
            text: "...¡Oh, vaya! Al fin llega un piloto nuevo desde la Tierra. Bienvenido a la Base Relicario. Me alegra tanto volver a verte."
        }
    ];
}
