// CHANNEL 3 — NEW MESSAGES UNLOCKED BY AFFINITY, FLOWERS & DIVERGENCE
// Affinity 0-1: Cold & guarded | Affinity 2-3: Sarcasm, cracks & Flower Secret | Affinity 4+: Genuine warmth & vulnerability

import { CHANNELS } from "../narrative-engine.js";
import { addInstability } from "../../core/save.js";

// First-time arrival at the Lunar Greenhouse (Invernadero) — tone adapts to Affinity!
export function getFirstInvernaderoDialogue(save) {
    const warm = (save?.affinity || 0) >= 2;
    return [
        {
            speaker: "SAPHYNIEL",
            portrait: warm ? "happy" : "neutral",
            meta: "INVERNADERO // PRIMERA VISITA",
            text: warm
                ? "Así que entraste a la cúpula del Invernadero Lunar. Aquí es donde crecen las Flores si plantas las Semillas que encuentres abajo."
                : "Sector 00-G: Invernadero Lunar. Puedes usar estas macetas para cultivar las Semillas recuperadas del Búnker y obtener Flores permanentes."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: warm ? "sad" : "serious",
            text: warm
                ? "Si acercas tu nave al ventanal de arriba del todo... se ve la Tierra entera flotando. A veces me pregunto si allá abajo todavía llueve."
                : "Si subes al ventanal norte verás el horizonte lunar y la Tierra. No pierdas demasiado tiempo contemplándola; riega las macetas antes de bajar para acelerar su crecimiento.",
            choices: [
                {
                    label: "«Recibido. Cultivaré las semillas entre turnos.»",
                    replyPortrait: warm ? "happy" : "deadpan",
                    reply: warm
                        ? "Gracias, piloto. Ver brotar algo vivo aquí arriba ayuda más de lo que imaginas."
                        : "Bien. Las flores regadas rinden el doble tras cada descenso."
                },
                {
                    label: "«¿Tú nunca puedes venir a mirar la Tierra desde aquí?»",
                    onPick: () => { if (save) addInstability(save, 8); },
                    lines: [
                        {
                            speaker: "SAPHYNIEL",
                            portrait: "sad",
                            text: "...No. Los sellos me dejan fuera de esta cúpula. Solo puedo verla a través de tus cámaras."
                        },
                        {
                            speaker: "SAPHYNIEL",
                            portrait: warm ? "flustered" : "serious",
                            text: warm
                                ? "Por eso me gusta cuando pasas por aquí de vez en cuando. Cuida bien esas macetas, ¿vale?"
                                : "No es relevante para la misión. Continúa con tus preparativos."
                        }
                    ]
                }
            ]
        }
    ];
}

export const AFFINITY_MESSAGE_EVENTS = [
    // === AFFINITY 1+: First crack in the Seals excuse ===
    {
        id: "msg_seals_stage_1",
        channel: CHANNELS.MESSAGE,
        once: true,
        meta: "NUEVO MENSAJE // SELLOS DEL REFUGIO",
        when: ({ save, isDirectChat }) => isDirectChat && (save.attempts || 0) >= 1 && (save.stats?.sealLoreStage || 0) === 0,
        onConsume: ({ save }) => { save.stats.sealLoreStage = 1; },
        lines: ({ save, onInstability }) => [
            { speaker: "SAPHYNIEL", portrait: "serious", text: "Por si tu escáner detecta campos residuales en la puerta del Refugio: son los sellos de aislamiento que bloquean mi acceso físico." },
            {
                speaker: "SAPHYNIEL",
                portrait: "deadpan",
                text: "Aphyl cerró este sector para impedir que supervise tu mantenimiento de cerca. Por eso solo podemos vernos en persona en los pasillos del Búnker.",
                choices: [
                    {
                        label: "«¿Y por qué la escotilla de Flores sí atraviesa esos sellos?»",
                        onPick: () => { addInstability(save, 8); onInstability?.(8); },
                        lines: [
                            { speaker: "SAPHYNIEL", portrait: "confused", text: "Porque la escotilla... tiene un filtro botánico de presión mínima. Solo deja pasar materia orgánica pequeña." },
                            { speaker: "SAPHYNIEL", portrait: "flustered", text: "Sí, filtro botánico lunar. No cuestiones la ingeniería del Relicario." }
                        ]
                    },
                    {
                        label: "«Comprendido. El Refugio es zona segura.»",
                        replyPortrait: "neutral",
                        reply: "Exacto. Mientras estés aquí adentro, nada del Búnker puede tocarte."
                    }
                ]
            }
        ]
    },

    // === FLOWER SECRET (Comedy -> later Heartbreak! Unlocks after 6+ Flowers given OR Affinity >= 2 & 3+ Flowers) ===
    {
        id: "msg_flower_secret",
        channel: CHANNELS.MESSAGE,
        once: true,
        meta: "NUEVO MENSAJE // MICRÓFONO ABIERTO",
        when: ({ save, isDirectChat }) => isDirectChat && !save.stats?.flowerSecretSeen && ((save.stats?.flowersGiven || 0) >= 6 || ((save.affinity || 0) >= 2 && (save.stats?.flowersGiven || 0) >= 3)),
        onConsume: ({ save }) => { save.stats.flowerSecretSeen = true; },
        lines: ({ save, onInstability }) => [
            { speaker: "SAPHYNIEL", portrait: "excited", text: "*crunch... crunch...* Mmm~ estas últimas Flores Lunares tienen un sabor mucho más dulce que las anteriores..." },
            { speaker: "SAPHYNIEL", portrait: "shocked", text: "—¡¿EH?! ¡¿CUÁNTO TIEMPO LLEVAS PARADO FRENTE AL MONITOR?! ¡EL CANAL ESTABA ABIERTO!" },
            {
                speaker: "SAPHYNIEL",
                portrait: "flustered",
                text: "¡N-no es lo que parece! ¡Te dije que eran para recalibrar reactores y... bueno, tal vez probé un pétalo! ¡Saben demasiado bien y me ayudan a mantenerme despierta, ¿vale?!",
                choices: [
                    {
                        label: "«Tienes un pétalo en la comisura del labio.»",
                        onPick: () => { addInstability(save, 10); onInstability?.(10); },
                        lines: [
                            { speaker: "SAPHYNIEL", portrait: "shocked", text: "¡¿D-DÓNDE?! ¡Deja de mirarme!" },
                            { speaker: "SAPHYNIEL", portrait: "flustered", text: "...Qué vergüenza. Si no dices una palabra de esto, fingiré que nunca pasó y seguiré mejorando tu nave." }
                        ]
                    },
                    {
                        label: "«Te traeré más del Invernadero.»",
                        onPick: () => { addInstability(save, 8); onInstability?.(8); },
                        lines: [
                            { speaker: "SAPHYNIEL", portrait: "happy", text: "¿D-de verdad? Ehm... quiero decir, ¡excelente iniciativa para la eficiencia del Relicario! Gracias, piloto." }
                        ]
                    }
                ]
            }
        ]
    },

    // === AFFINITY 2+: Saphy drops her cold mask & starts showing sarcasm + warmth ===
    {
        id: "msg_affinity_2_thaw",
        channel: CHANNELS.MESSAGE,
        once: true,
        meta: "NUEVO MENSAJE // AFINIDAD 2",
        when: ({ save, isDirectChat }) => isDirectChat && (save.affinity || 0) >= 2,
        onConsume: ({ save, onInstability }) => { addInstability(save, 8); onInstability?.(8); },
        lines: [
            { speaker: "SAPHYNIEL", portrait: "sleepy", text: "Oye, piloto... perdona si al principio fui un poco cortante contigo." },
            {
                speaker: "SAPHYNIEL",
                portrait: "neutral",
                text: "Cuando llevas tanto tiempo vigilando pantallas vacías, cuesta recordar cómo hablar con alguien sin sonar como un manual de instrucciones.",
                choices: [
                    {
                        label: "«No hace falta disculparse. Me alegra verte más tranquila.»",
                        replyPortrait: "happy",
                        reply: "...Qué respuestas tan extrañas das para ser un dron táctico. Supongo que ya no me molesta tanto tenerte por aquí."
                    },
                    {
                        label: "«Aun así me sigues mandando a recibir cañonazos abajo.»",
                        replyPortrait: "smug",
                        reply: "Jeje, alguien tiene que mantener el Tablero limpio. Además, con lo bien que esquivas ya ni me preocupo... casi."
                    }
                ]
            }
        ]
    },

    // === AFFINITY 3+: Deeper Seals truth hint + rain nostalgia ===
    {
        id: "msg_affinity_3_rain",
        channel: CHANNELS.MESSAGE,
        once: true,
        meta: "NUEVO MENSAJE // AFINIDAD 3",
        when: ({ save, isDirectChat }) => isDirectChat && (save.affinity || 0) >= 3,
        onConsume: ({ save, onInstability }) => { save.stats.sealLoreStage = Math.max(save.stats.sealLoreStage || 0, 2); addInstability(save, 10); onInstability?.(10); },
        lines: [
            { speaker: "SAPHYNIEL", portrait: "sad", text: "Piloto... ¿alguna vez te has preguntado cómo sonaba la lluvia en la Tierra? En los archivos de audio solo queda estática parecida a la de mi monitor." },
            {
                speaker: "SAPHYNIEL",
                portrait: "worried",
                text: "Los sellos del Refugio son molestos, sí... pero prefiero verte tras este vidrio a que algo del Núcleo pueda lastimarte mientras descansas.",
                choices: [
                    {
                        label: "«¿Por qué suenas como si los sellos los hubieras puesto tú?»",
                        replyPortrait: "flustered",
                        reply: "...Solo estoy cansada hoy. No le des demasiadas vueltas, piloto."
                    },
                    {
                        label: "«Cuando terminemos esto, escucharemos la lluvia juntos.»",
                        replyPortrait: "sad",
                        reply: "...Ojalá pudiera creer que eso es posible. Gracias por decirlo de todas formas."
                    }
                ]
            }
        ]
    },

    // === AFFINITY 4+: Genuine affection & fear of losing you + truth about Flowers ===
    {
        id: "msg_affinity_4_flowers_pain",
        channel: CHANNELS.MESSAGE,
        once: true,
        meta: "NUEVO MENSAJE // AFINIDAD 4",
        when: ({ save, isDirectChat }) => isDirectChat && (save.affinity || 0) >= 4,
        onConsume: ({ save, onInstability }) => { save.stats.sealLoreStage = 3; addInstability(save, 12); onInstability?.(12); },
        lines: [
            { speaker: "SAPHYNIEL", portrait: "sad", text: "¿Recuerdas cuando me atrapaste comiendo Flores Lunares y fingí que era solo un antojo?" },
            { speaker: "SAPHYNIEL", portrait: "worried", text: "...Son lo único vivo que queda de la Tierra. Cuando mi red empieza a doler por llevar tantos años encendida, su sabor es lo único que frena el ruido." },
            {
                speaker: "SAPHYNIEL",
                portrait: "happy",
                text: "Eso... y escucharte volver al Refugio después de cada turno. Por favor, no tardes mucho en regresar cuando bajes hoy.",
                choices: [
                    {
                        label: "«Siempre volveré al Refugio contigo, Saphyniel.»",
                        replyPortrait: "flustered",
                        reply: "...Guarda esa promesa. Aunque algún día olvides haberla hecho, yo la recordaré por los dos."
                    }
                ]
            }
        ]
    }
];
