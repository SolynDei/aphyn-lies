// CHANNEL 3 — IN-PERSON CORRIDOR (PASILLO) DIALOGUES
// Adapts cleanly to Affinity (cold -> warm), Low HP (disguised concern!), and Boss Doors.

import { addInstability } from "../../core/save.js";

// First time EVER meeting Saphyniel in person inside a Pasillo (cold & operational!)
export function getFirstPasilloDialogue(save) {
    return [
        {
            speaker: "SAPHYNIEL",
            portrait: "neutral",
            meta: "PASILLO // ENCUENTRO PRESENCIAL",
            voiceSrc: "assets/audio/voice/story/first_pasillo.mp3",
            voiceDurationSec: 12.47,
            voiceVol: 1.12,
            radioStatic: false,
            voiceReplaceSegments: true,
            voiceSegments: [
                { t: 0.00, end: 4.93,  portrait: "neutral", text: "Completaste el primer sector. Bienvenido a los pasillos intermedios del Búnker, unidad." },
                { t: 5.64, end: 12.39, portrait: "neutral", text: "Fuera del Refugio no aplican los sellos de aislamiento, así que puedo entregarte calibraciones y bendiciones directamente aquí." }
            ],
            text: "Completaste el primer sector. Bienvenido a los pasillos intermedios del Búnker, unidad.",
            choices: [
                {
                    label: "«Recibido. Listo para el siguiente sector.»",
                    replyPortrait: "neutral",
                    reply: "Eficiente. Recoge lo que haya en este pasillo y cruza la compuerta norte."
                },
                {
                    label: "«¿Cómo llegaste hasta aquí antes que yo?»",
                    onPick: () => { if (save) addInstability(save, 3); },
                    lines: [
                        { speaker: "SAPHYNIEL", portrait: "serious", text: "Accesos de servicio del Relicario. No son aptos para tu chasis." },
                        { speaker: "SAPHYNIEL", portrait: "neutral", text: "Ahorra energía y prepárate para la siguiente sala." }
                    ]
                }
            ]
        }
    ];
}

export function getCorridorDialogue(floor, nextRoom, rewardType, isBeforeBoss, save, run = null) {
    const aff = save?.affinity || 0;
    const isLowHp = Boolean(run && run.tookDamage && run.hp === 1 && run.hp < run.maxHp);

    // Special Channel 2 Reaction inside Pasillo: arriving with only 1 Heart!
    if (isLowHp) {
        if (aff >= 3) {
            return [
                { speaker: "SAPHYNIEL", portrait: "worried", text: "¡Espera! Tu chasis está echando chispas... ¿de verdad llegaste hasta este pasillo con un solo corazón?" },
                { speaker: "SAPHYNIEL", portrait: "worried", text: "Tu chasis está al límite… llegaste hasta aquí con un solo corazón. Ten más calma en la siguiente puerta; no quiero perder la señal de repente." }
            ];
        }
        return [
            { speaker: "SAPHYNIEL", portrait: "serious", text: "Tu chasis está en nivel crítico. Un solo impacto más y tendré que activar la extracción de emergencia." },
            { speaker: "SAPHYNIEL", portrait: "neutral", text: "Si hay reparaciones en la tienda o bendiciones aquí, tómalas antes de avanzar." }
        ];
    }

    if (isBeforeBoss) {
        if (floor === 1) {
            return [
                {
                    speaker: "SAPHYNIEL",
                    portrait: "serious",
                    voiceSrc: "assets/audio/voice/story/ch1_boss_door.mp3",
                    voiceDurationSec: 13.56,
                    voiceVol: 1.12,
                    radioStatic: false,
                    voiceReplaceSegments: true,
                    voiceSegments: [
                        { t: 0.00, end: 5.17,  portrait: "serious", text: "Detrás de esta compuerta está el extremo del Tablero: el Peón que Nunca Coronó." },
                        { t: 5.41, end: 13.48, portrait: aff >= 2 ? "worried" : "neutral", text: "Si alcanza el borde del tablero se coronará en una pieza superior. Neutralízalo antes o prepárate para sus cambios de patrón." }
                    ],
                    text: "Detrás de esta compuerta está el extremo del Tablero: el Peón que Nunca Coronó."
                }
            ];
        }
        if (floor === 2) {
            return [
                {
                    speaker: "SAPHYNIEL", portrait: "serious",
                    voiceSrc: "assets/audio/voice/story/ch2_boss_door_1.mp3", voiceDurationSec: 7.11, voiceVol: 1.12, radioStatic: false,
                    text: "Has llegado al último acto de El Gran Teatro. La Princesa del escenario no bajará el telón sin un duelo."
                },
                {
                    speaker: "SAPHYNIEL", portrait: "worried",
                    voiceSrc: "assets/audio/voice/story/ch2_boss_door_2.mp3", voiceDurationSec: 7.31, voiceVol: 1.12, radioStatic: false,
                    text: "Si escuchas aplausos grabados o estática detrás de la cortina... no bajes la guardia y síguela hasta el cierre."
                }
            ];
        }
        return [
            {
                speaker: "SAPHYNIEL", portrait: aff >= 3 ? "sad" : "serious",
                voiceSrc: aff >= 3 ? "assets/audio/voice/story/ch3_boss_door_warm_1.mp3" : "assets/audio/voice/story/ch3_boss_door_cold_1.mp3",
                voiceDurationSec: aff >= 3 ? 5.63 : 5.13, voiceVol: 1.12, radioStatic: false,
                text: aff >= 3 ? "...Llegaste hasta el último pasillo antes de Aphyn. No esperaba verte aquí tan pronto." : "Último pasillo antes de la Antena del Núcleo. Aphyn espera detrás de esa puerta."
            },
            {
                speaker: "SAPHYNIEL", portrait: "worried",
                voiceSrc: "assets/audio/voice/story/ch3_boss_door_2.mp3", voiceDurationSec: 5.00, voiceVol: 1.12, radioStatic: false,
                text: "Procura no parpadear ahí dentro... el Piso 3 no perdona ni un segundo."
            }
        ];
    }

    // Standard Pasillo banter by reward & Affinity tier
    if (aff < 2) {
        const coldMap = {
            shop: [
                { portrait: "neutral", text: "UNIDAD-M3R volvió a instalar su puesto aquí. Si llevas Fichas de Turno, aprovecha para reforzar tu casco." }
            ],
            flower: [
                { portrait: "neutral", text: "Flores Lunares en el pasillo. Recógelas; sobreviven al teletransporte de emergencia." }
            ],
            boon: [
                { portrait: "serious", text: "Tengo una calibración temporal lista para tu núcleo. Selecciona una y continúa la purga." }
            ],
            gold: [
                { portrait: "neutral", text: "Un cofre de Fichas de Turno olvidado en el corredor. Úsalas con el robot antes de caer." }
            ]
        };
        const pick = coldMap[rewardType];
        if (pick) return pick.map((l) => ({ speaker: "SAPHYNIEL", portrait: l.portrait, text: l.text }));
    } else {
        const warmMap = {
            shop: [
                { portrait: "smug", text: "Ah, la chatarra ambulante instaló su puesto otra vez. Aprovecha para gastar tus Fichas antes de que se pierdan." },
                { portrait: "confused", text: "...¿Por qué siempre te mira con tanta complicidad? Qué robot más particular." }
            ],
            flower: [
                { portrait: "happy", text: "Flores Lunares frescas en este pasillo. Guárdalas bien, esas sí vuelven contigo al Refugio." },
                { portrait: "happy", text: "Se ven más sanas que las de ayer. Guárdalas bien." }
            ],
            boon: [
                { portrait: "happy", text: "Llegaste justo a tiempo, piloto. Te preparé una bendición personal en este pasillo." },
                { portrait: "smug", text: "Elige bien y demuéstrame que valió la pena invertir en ti." }
            ],
            gold: [
                { portrait: "smug", text: "Un cofre de Fichas de Turno abandonado. Nadie de la vieja estación vendrá a reclamarlas." },
                { portrait: "neutral", text: "Recógelas y sigue adelante; esperar aquí en silencio se hace largo." }
            ]
        };
        const pick = warmMap[rewardType];
        if (pick) return pick.map((l) => ({ speaker: "SAPHYNIEL", portrait: l.portrait, text: l.text }));
    }

    return [{
        speaker: "SAPHYNIEL",
        portrait: aff >= 2 ? "happy" : "neutral",
        text: `Pasillo estabilizado. Cuando estés listo, cruza hacia el sector ${floor}-${nextRoom}.`
    }];
}
