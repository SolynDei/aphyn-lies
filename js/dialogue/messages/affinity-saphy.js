// CHANNEL 3 — NEW MESSAGES UNLOCKED BY AFFINITY, FLOWERS & DIVERGENCE
// Affinity 0-1: Cold & guarded | Affinity 2-3: Sarcasm, cracks & Flower Secret | Affinity 4+: Genuine warmth & vulnerability

import { CHANNELS } from "../narrative-engine.js";
import { addInstability } from "../../core/save.js";
import { getAffinityDisplayScore, countEscotillaUpgrades } from "../../data/pilot-records.js";

// First-time arrival at the Lunar Greenhouse (Invernadero) — tone adapts to Affinity!
export function getFirstInvernaderoDialogue(save) {
    const warm = (save?.affinity || 0) >= 2;
    return [
        {
            speaker: "SAPHYNIEL",
            portrait: warm ? "happy" : "neutral",
            meta: "INVERNADERO // PRIMERA VISITA",
            ...(warm ? {
                voiceSrc: "assets/audio/voice/story/first_invernadero_warm_1.mp3",
                voiceDurationSec: 7.83,
                voiceVol: 1.12,
                radioStatic: false
            } : {
                voiceSrc: "assets/audio/voice/story/first_invernadero_cold.mp3",
                voiceDurationSec: 18.97,
                voiceVol: 1.12,
                radioStatic: false,
                voiceReplaceSegments: true,
                voiceSegments: [
                    { t: 0.00,  end: 8.73, portrait: "neutral", text: "Sector 00-G: Invernadero Lunar. Puedes usar estas macetas para cultivar las Semillas recuperadas del Búnker y obtener Flores permanentes." },
                    { t: 9.18, end: 18.89, portrait: "serious", text: "Si subes al ventanal norte verás el horizonte lunar y la Tierra. No pierdas demasiado tiempo contemplándola; riega las macetas antes de bajar para acelerar su crecimiento." }
                ]
            }),
            text: warm
                ? "Así que entraste a la cúpula del Invernadero Lunar. Aquí es donde crecen las Flores si plantas las Semillas que encuentres abajo."
                : "Sector 00-G: Invernadero Lunar. Puedes usar estas macetas para cultivar las Semillas recuperadas del Búnker y obtener Flores permanentes.",
            ...(warm ? {} : {
                choices: [
                    {
                        label: "«Recibido. Cultivaré las semillas entre turnos.»",
                        lines: [
                            { speaker: "SAPHYNIEL", portrait: "neutral", voiceSrc: "assets/audio/voice/story/inv_cold_r1.mp3", voiceDurationSec: 4.50, voiceVol: 1.12, radioStatic: false, text: "Bien. Las flores regadas rinden el doble tras cada descenso." }
                        ]
                    },
                    {
                        label: "«¿Tú nunca puedes venir a mirar la Tierra desde aquí?»",
                        onPick: () => { if (save) addInstability(save, 3); },
                        lines: [
                            { speaker: "SAPHYNIEL", portrait: "sad", voiceSrc: "assets/audio/voice/story/inv_r2_shared.mp3", voiceDurationSec: 6.48, voiceVol: 1.12, radioStatic: false, text: "...No. Los sellos me dejan fuera de esta cúpula. Solo puedo verla a través de tus cámaras." },
                            { speaker: "SAPHYNIEL", portrait: "serious", voiceSrc: "assets/audio/voice/story/inv_cold_r2b.mp3", voiceDurationSec: 3.83, voiceVol: 1.12, radioStatic: false, text: "No es relevante para la misión. Continúa con tus preparativos." }
                        ]
                    }
                ]
            })
        },
        ...(warm ? [{
            speaker: "SAPHYNIEL",
            portrait: "sad",
            voiceSrc: "assets/audio/voice/story/first_invernadero_warm_2.mp3",
            voiceDurationSec: 9.64,
            voiceVol: 1.12,
            radioStatic: false,
            text: "Si acercas tu nave al ventanal de arriba del todo... se ve la Tierra entera flotando. A veces me pregunto si allá abajo todavía llueve.",
            choices: [
                {
                    label: "«Recibido. Cultivaré las semillas entre turnos.»",
                    lines: [
                        { speaker: "SAPHYNIEL", portrait: "happy", voiceSrc: "assets/audio/voice/story/inv_warm_r1.mp3", voiceDurationSec: 5.71, voiceVol: 1.12, radioStatic: false, text: "Gracias, piloto. Ver brotar algo vivo aquí arriba ayuda más de lo que imaginas." }
                    ]
                },
                {
                    label: "«¿Tú nunca puedes venir a mirar la Tierra desde aquí?»",
                    onPick: () => { if (save) addInstability(save, 8); },
                    lines: [
                        { speaker: "SAPHYNIEL", portrait: "sad", voiceSrc: "assets/audio/voice/story/inv_r2_shared.mp3", voiceDurationSec: 6.48, voiceVol: 1.12, radioStatic: false, text: "...No. Los sellos me dejan fuera de esta cúpula. Solo puedo verla a través de tus cámaras." },
                        { speaker: "SAPHYNIEL", portrait: "happy", voiceSrc: "assets/audio/voice/story/inv_warm_r2b.mp3", voiceDurationSec: 5.02, voiceVol: 1.12, radioStatic: false, text: "Por eso agradezco cuando pasas por aquí de vez en cuando. Cuida bien esas macetas." }
                    ]
                }
            ]
        }] : [])
    ];
}

// First-time arrival at the Armory (Armería) — mirrors the Lunar Greenhouse intro & tone!
export function getFirstArmoryDialogue(save) {
    const warm = (save?.affinity || 0) >= 2;
    return [
        {
            speaker: "SAPHYNIEL",
            portrait: warm ? "happy" : "neutral",
            meta: "ARMERÍA // PRIMERA VISITA",
            voiceSrc: warm ? "assets/audio/voice/story/first_armory_warm_1.mp3" : "assets/audio/voice/story/first_armory_cold_1.mp3",
            voiceDurationSec: warm ? 9.24 : 10.76,
            voiceVol: 1.12,
            radioStatic: false,
            text: warm
                ? "Así que ya abriste la Armería… Hacía mucho que nadie encendía estas luces. Todo lo que necesitas para sobrevivir abajo está en esos pedestales."
                : "Sector 00-A: Armería del Relicario. Aquí puedes equipar las armas de los pedestales, ensamblar módulos lunares y activar el acceso al Museo del Bestiario."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: warm ? "sad" : "serious",
            voiceSrc: warm ? "assets/audio/voice/story/first_armory_warm_2.mp3" : "assets/audio/voice/story/first_armory_cold_2.mp3",
            voiceDurationSec: warm ? 8.71 : 7.79,
            voiceVol: 1.12,
            radioStatic: false,
            text: warm
                ? "Si alguna arma te parece demasiado pesada, no te fuerces. Prefiero que vuelvas entero a que me demuestres lo valiente que eres."
                : "Muchos de esos chasis y piezas llevan aquí desde antes de tu activación. Elige el equipo que mejor responda y vuelve al descenso.",
            choices: [
                {
                    label: "«Entendido. Probaré el equipo antes de bajar.»",
                    lines: [{
                        speaker: "SAPHYNIEL",
                        portrait: warm ? "happy" : "neutral",
                        voiceSrc: warm ? "assets/audio/voice/story/armory_warm_r1.mp3" : "assets/audio/voice/story/armory_cold_r1.mp3",
                        voiceDurationSec: warm ? 7.56 : 5.62,
                        voiceVol: 1.12,
                        radioStatic: false,
                        text: warm
                            ? "Gracias, piloto. Aunque me cueste admitirlo, se siente más tranquilo el Refugio cuando te tomas un minuto para prepararte."
                            : "Bien. Recuerda que también puedes subir el límite de corazón si dispones de suficientes Flores."
                    }]
                },
                {
                    label: "«¿Quiénes usaron estas armas antes que yo?»",
                    onPick: () => { if (save) addInstability(save, 8); },
                    lines: [
                        {
                            speaker: "SAPHYNIEL",
                            portrait: "sad",
                            voiceSrc: "assets/audio/voice/story/armory_r2_shared.mp3",
                            voiceDurationSec: 7.01,
                            voiceVol: 1.12,
                            radioStatic: false,
                            text: "…Unidades anteriores. Algunas dejaron marcas en los soportes antes de que las líneas dejaran de responder."
                        },
                        {
                            speaker: "SAPHYNIEL",
                            portrait: warm ? "worried" : "serious",
                            voiceSrc: warm ? "assets/audio/voice/story/armory_warm_r2b.mp3" : "assets/audio/voice/story/armory_cold_r2b.mp3",
                            voiceDurationSec: warm ? 7.13 : 3.89,
                            voiceVol: 1.12,
                            radioStatic: false,
                            text: warm
                                ? "…No te quedes mirando esos pedestales vacíos demasiado tiempo. Solo vuelve conmigo cuando termines allá abajo."
                                : "No te detengas en los nombres borrados. Concéntrate en tu turno."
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
            {
                speaker: "SAPHYNIEL",
                portrait: "serious",
                voiceSrc: "assets/audio/voice/story/msg_seals_1.mp3",
                voiceDurationSec: 15.72,
                voiceVol: 1.12,
                radioStatic: false,
                voiceReplaceSegments: true,
                voiceSegments: [
                    { t: 0.00, end: 7.44,  portrait: "serious", text: "Por si tu escáner detecta campos residuales en la puerta del Refugio: son los sellos de aislamiento que bloquean mi acceso físico." },
                    { t: 7.98, end: 15.64, portrait: "neutral", text: "Aphyn cerró este sector para impedir que supervise tu mantenimiento de cerca. Por eso solo podemos vernos en persona en los pasillos del Búnker." }
                ],
                text: "Por si tu escáner detecta campos residuales en la puerta del Refugio: son los sellos de aislamiento que bloquean mi acceso físico.",
                choices: [
                    {
                        label: "«¿Y por qué la escotilla de Flores sí atraviesa esos sellos?»",
                        onPick: () => { addInstability(save, 3); onInstability?.(3); },
                        lines: [
                            { speaker: "SAPHYNIEL", portrait: "serious", voiceSrc: "assets/audio/voice/story/seals_r1a.mp3", voiceDurationSec: 6.51, voiceVol: 1.12, radioStatic: false, text: "Porque la escotilla... tiene un filtro botánico de presión mínima. Solo deja pasar materia orgánica pequeña." },
                            { speaker: "SAPHYNIEL", portrait: "neutral", voiceSrc: "assets/audio/voice/story/seals_r1b.mp3", voiceDurationSec: 6.26, voiceVol: 1.12, radioStatic: false, text: "Filtro botánico lunar. Funciona mejor de lo que suena; no cuestiones la ingeniería del Relicario." }
                        ]
                    },
                    {
                        label: "«Comprendido. El Refugio es zona segura.»",
                        lines: [
                            { speaker: "SAPHYNIEL", portrait: "neutral", voiceSrc: "assets/audio/voice/story/seals_r2.mp3", voiceDurationSec: 4.89, voiceVol: 1.12, radioStatic: false, text: "Exacto. Mientras estés aquí adentro, nada del Búnker puede tocarte." }
                        ]
                    }
                ]
            }
        ]
    },

    // === FLOWER SECRET (Comedy -> later Heartbreak! Strictly Escotilla upgrades, NOT doors!) ===
    {
        id: "msg_flower_secret",
        channel: CHANNELS.MESSAGE,
        once: true,
        meta: "NUEVO MENSAJE // MICRÓFONO ABIERTO",
        when: ({ save, isDirectChat }) => isDirectChat && !save.stats?.flowerSecretSeen
            && countEscotillaUpgrades(save) >= 4
            && getAffinityDisplayScore(save) >= 45
            && (save.attempts || 0) >= 1,
        onConsume: ({ save }) => {
            if (!save.stats) save.stats = {};
            save.stats.flowerSecretSeen = true;
            save.stats.flowerSecretAtAttempt = Math.max(0, Number(save.attempts) || 0);
            save.stats.flowerSecretAtUpgrades = countEscotillaUpgrades(save);
        },
        lines: ({ save, onInstability }) => [
            {
                speaker: "SAPHYNIEL",
                portrait: "neutral",
                voiceSrc: "assets/audio/voice/story/msg_flower_secret.mp3",
                voiceDurationSec: 19.96,
                voiceVol: 1.12,
                radioStatic: false,
                voiceReplaceSegments: true,
                voiceSegments: [
                    { t: 0.00,  end: 5.49,  portrait: "neutral",   text: "Mm… estas últimas Flores Lunares tienen un sabor mucho más dulce que las anteriores." },
                    { t: 5.93,  end: 10.64, portrait: "surprised", text: "…Ah. El canal de audio seguía abierto. Cuánto tiempo llevas frente al monitor." },
                    { t: 11.08, end: 19.88, portrait: "blush",     text: "No es lo que parece. Te dije que servían para recalibrar reactores y… bueno, tal vez probé un pétalo. Me ayudan a mantenerme despierta durante el turno." }
                ],
                text: "Mm… estas últimas Flores Lunares tienen un sabor mucho más dulce que las anteriores.",
                choices: [
                    {
                        label: "«Tienes un pétalo en la comisura del labio.»",
                        onPick: () => { addInstability(save, 4); onInstability?.(4); },
                        lines: [
                            { speaker: "SAPHYNIEL", portrait: "blush",   voiceSrc: "assets/audio/voice/story/flower_r1a.mp3", voiceDurationSec: 2.84, voiceVol: 1.12, radioStatic: false, text: "…No hacía falta señalarlo tan tranquilo." },
                            { speaker: "SAPHYNIEL", portrait: "serious", voiceSrc: "assets/audio/voice/story/flower_r1b.mp3", voiceDurationSec: 5.71, voiceVol: 1.12, radioStatic: false, text: "Si guardas silencio sobre esto, seguiré mejorando tu nave como si nunca lo hubieras oído." }
                        ]
                    },
                    {
                        label: "«Te traeré más del Invernadero.»",
                        onPick: () => { addInstability(save, 3); onInstability?.(3); },
                        lines: [
                            { speaker: "SAPHYNIEL", portrait: "happy", voiceSrc: "assets/audio/voice/story/flower_r2.mp3", voiceDurationSec: 5.41, voiceVol: 1.12, radioStatic: false, text: "…Me parece una iniciativa razonable para el mantenimiento del Relicario. Gracias, piloto." }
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
        onConsume: ({ save, onInstability }) => { addInstability(save, 3); onInstability?.(3); },
        lines: [
            {
                speaker: "SAPHYNIEL",
                portrait: "neutral",
                voiceSrc: "assets/audio/voice/story/msg_aff2_thaw.mp3",
                voiceDurationSec: 12.92,
                voiceVol: 1.12,
                radioStatic: false,
                voiceReplaceSegments: true,
                voiceSegments: [
                    { t: 0.00, end: 4.43,  portrait: "neutral", text: "Oye, piloto... perdona si al principio fui un poco cortante contigo." },
                    { t: 5.03, end: 12.84, portrait: "neutral", text: "Cuando llevas tanto tiempo vigilando pantallas vacías, cuesta recordar cómo hablar con alguien sin sonar como un manual de instrucciones." }
                ],
                text: "Oye, piloto... perdona si al principio fui un poco cortante contigo.",
                choices: [
                    {
                        label: "«No hace falta disculparse. Me alegra verte más tranquila.»",
                        lines: [
                            { speaker: "SAPHYNIEL", portrait: "happy", voiceSrc: "assets/audio/voice/story/aff2_r1.mp3", voiceDurationSec: 7.18, voiceVol: 1.12, radioStatic: false, text: "...Qué respuestas tan extrañas das para ser un dron táctico. Supongo que ya no me molesta tanto tenerte por aquí." }
                        ]
                    },
                    {
                        label: "«Aun así me sigues mandando a recibir cañonazos abajo.»",
                        lines: [
                            { speaker: "SAPHYNIEL", portrait: "smug", voiceSrc: "assets/audio/voice/story/aff2_r2.mp3", voiceDurationSec: 7.52, voiceVol: 1.12, radioStatic: false, text: "Jeje, alguien tiene que mantener el Tablero limpio. Además, con lo bien que esquivas ya ni me preocupo... casi." }
                        ]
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
        onConsume: ({ save, onInstability }) => { save.stats.sealLoreStage = Math.max(save.stats.sealLoreStage || 0, 2); addInstability(save, 4); onInstability?.(4); },
        lines: [
            {
                speaker: "SAPHYNIEL",
                portrait: "sad",
                voiceSrc: "assets/audio/voice/story/msg_aff3_rain.mp3",
                voiceDurationSec: 18.50,
                voiceVol: 1.12,
                radioStatic: false,
                voiceReplaceSegments: true,
                voiceSegments: [
                    { t: 0.00,  end: 9.77,  portrait: "sad",     text: "Piloto... ¿alguna vez te has preguntado cómo sonaba la lluvia en la Tierra? En los archivos de audio solo queda estática parecida a la de mi monitor." },
                    { t: 10.22, end: 18.42, portrait: "worried", text: "Los sellos del Refugio son molestos, sí... pero prefiero verte tras este vidrio a que algo del Núcleo pueda lastimarte mientras descansas." }
                ],
                text: "Piloto... ¿alguna vez te has preguntado cómo sonaba la lluvia en la Tierra?",
                choices: [
                    {
                        label: "«¿Por qué suenas como si los sellos los hubieras puesto tú?»",
                        lines: [
                            { speaker: "SAPHYNIEL", portrait: "sad", voiceSrc: "assets/audio/voice/story/aff3_r1.mp3", voiceDurationSec: 4.51, voiceVol: 1.12, radioStatic: false, text: "...Solo estoy cansada hoy. No le des demasiadas vueltas, piloto." }
                        ]
                    },
                    {
                        label: "«Cuando terminemos esto, escucharemos la lluvia juntos.»",
                        lines: [
                            { speaker: "SAPHYNIEL", portrait: "sad", voiceSrc: "assets/audio/voice/story/aff3_r2.mp3", voiceDurationSec: 5.57, voiceVol: 1.12, radioStatic: false, text: "...Ojalá pudiera creer que eso es posible. Gracias por decirlo de todas formas." }
                        ]
                    }
                ]
            }
        ]
    },

    // === FLOWER SECRET CONTINUATION (5 attempts later, 50/100 affinity & +2 extra Escotilla upgrades!) ===
    {
        id: "msg_affinity_4_flowers_pain",
        channel: CHANNELS.MESSAGE,
        once: true,
        meta: "NUEVO MENSAJE // RECUERDO DE FLORES",
        when: ({ save, isDirectChat }) => isDirectChat
            && Boolean(save.stats?.flowerSecretSeen)
            && (save.attempts || 0) >= (Number(save.stats?.flowerSecretAtAttempt) || 0) + 5
            && getAffinityDisplayScore(save) >= 50
            && countEscotillaUpgrades(save) >= (Number(save.stats?.flowerSecretAtUpgrades) || 0) + 2,
        onConsume: ({ save, onInstability }) => { save.stats.sealLoreStage = 3; addInstability(save, 5); onInstability?.(5); },
        lines: [
            {
                speaker: "SAPHYNIEL",
                portrait: "sad",
                voiceSrc: "assets/audio/voice/story/msg_aff4_flowers.mp3",
                voiceDurationSec: 24.73,
                voiceVol: 1.12,
                radioStatic: false,
                voiceReplaceSegments: true,
                voiceSegments: [
                    { t: 0.00,  end: 5.65,  portrait: "sad",     text: "¿Recuerdas cuando me atrapaste comiendo Flores Lunares y fingí que era solo un antojo?" },
                    { t: 6.49,  end: 16.09, portrait: "worried", text: "...Son lo único vivo que queda de la Tierra. Cuando mi red empieza a doler por llevar tantos años encendida, su sabor es lo único que frena el ruido." },
                    { t: 16.70, end: 24.65, portrait: "happy",   text: "Eso... y escucharte volver al Refugio después de cada turno. Por favor, no tardes mucho en regresar cuando bajes hoy." }
                ],
                text: "¿Recuerdas cuando me atrapaste comiendo Flores Lunares y fingí que era solo un antojo?",
                choices: [
                    {
                        label: "«Siempre volveré al Refugio contigo, Saphyniel.»",
                        lines: [
                            { speaker: "SAPHYNIEL", portrait: "happy", voiceSrc: "assets/audio/voice/story/aff4_r1.mp3", voiceDurationSec: 6.39, voiceVol: 1.12, radioStatic: false, text: "...Guarda esa promesa. Aunque algún día olvides haberla hecho, yo la recordaré por los dos." }
                        ]
                    }
                ]
            }
        ]
    }
];
