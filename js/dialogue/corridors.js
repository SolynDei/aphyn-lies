// In-Person Corridor (Pasillo) Dialogue Scripts (First-Time Meeting + Reward Reactions + Boss Doors)

import { hasUnlockedSecretTruth } from "./endings.js";

// First time ever meeting Saphyniel IN PERSON inside a Pasillo (no radio filter!)
export function getFirstPasilloDialogue() {
    return [
        {
            speaker: "SAPHYNIEL",
            portrait: "happy",
            meta: "PASILLO // PRIMER ENCUENTRO PRESENCIAL",
            text: "¡Vaya! Sobreviviste a tu primera sala del Búnker. Bienvenido a los pasillos intermedios, piloto."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "smug",
            text: "Aquí abajo no hay interferencias ni monitores de por medio. Te dije que nos veríamos en persona si pasabas la prueba.",
            choices: [
                {
                    label: "«En persona impones más que en la pantalla.»",
                    lines: [
                        { speaker: "SAPHYNIEL", portrait: "flustered", text: "¡¿E-en serio?! Digo... ¡pues claro! Una pantalla vieja del Refugio jamás me haría justicia." }
                    ]
                },
                {
                    label: "«¿Cómo llegaste aquí antes que yo si no pasaste las escaleras?»",
                    lines: [
                        { speaker: "SAPHYNIEL", portrait: "confused", text: "Ehm... atajos de mantenimiento del Búnker. Conozco cada pasillo de memoria." },
                        { speaker: "SAPHYNIEL", portrait: "smug", text: "No hagas preguntas de logística y mejor recoge tu recompensa antes de cruzar la puerta norte." }
                    ]
                },
                {
                    label: "«¿Qué es exactamente este pasillo?»",
                    lines: [
                        { speaker: "SAPHYNIEL", portrait: "neutral", text: "Una zona de respiro entre salas. Aquí te guardo recompensas, bendiciones... o aparece ese robot vendedor que no sé cómo se cuela." }
                    ]
                }
            ]
        }
    ];
}

export function getCorridorDialogue(floor, nextRoom, rewardType, isBeforeBoss, save) {
    if (isBeforeBoss) {
        if (floor < 3) {
            return [
                {
                    speaker: "SAPHYNIEL",
                    portrait: "serious",
                    text: `Detrás de esa puerta está el tablero del Piso ${floor}. El Peón parece inofensivo... hasta que llega al otro extremo y se corona.`
                },
                {
                    speaker: "SAPHYNIEL",
                    portrait: "worried",
                    text: "Recoge todo en este pasillo y no bajes la guardia cuando cambie de forma.",
                    choices: [
                        {
                            label: "«¿Algún consejo contra su coronación?»",
                            replyPortrait: "smug",
                            reply: "Cuando cambie a Torre embiste en línea recta; cuando sea Caballo, aléjate al instante de donde aterriza. Tú puedes."
                        },
                        {
                            label: "«Estoy listo. Voy a entrar.»",
                            replyPortrait: "happy",
                            reply: "Esa es la mirada que quería ver. Demuéstrame qué sabes hacer, piloto."
                        }
                    ]
                }
            ];
        }
        if (hasUnlockedSecretTruth(save)) {
            return [
                {
                    speaker: "SAPHYNIEL",
                    portrait: "sad",
                    text: "...Llegaste hasta la última puerta con demasiadas respuestas en las manos, piloto."
                },
                {
                    speaker: "SAPHYNIEL",
                    portrait: "serious",
                    text: "Cuando cruces ese umbral, ya no habrá pantallas ni cámaras entre nosotros. Adelante."
                }
            ];
        }
        return [
            {
                speaker: "SAPHYNIEL",
                portrait: "surprised",
                text: "¿De verdad llegaste al último pasillo antes de Aphyl? No esperaba verte tan entero a estas alturas."
            },
            {
                speaker: "SAPHYNIEL",
                portrait: "worried",
                text: "Procura no parpadear ahí dentro... el Piso 3 no perdona ni un segundo."
            }
        ];
    }

    const byReward = {
        shop: [
            { portrait: "deadpan", text: "Ah, la chatarra ambulante instaló su puesto aquí. Aprovecha para gastar tu oro antes de morir..." },
            { portrait: "confused", text: "...¿Por qué siempre te mira con tanta complicidad cuando pasas? Qué robot más raro." }
        ],
        flower: [
            { portrait: "excited", text: "¡Oh, Flores Lunares frescas en este pasillo! Guárdalas bien, esas sí vuelven contigo al Refugio..." },
            { portrait: "flustered", text: "N-no me mires así, solo digo que tienen un aroma muy agradable. Nada más." }
        ],
        boon: [
            { portrait: "happy", text: "Llegaste justo a tiempo. Te guardé una bendición personal en este pasillo." },
            { portrait: "smug", text: "Elige bien y demuéstrame que valió la pena invertir en ti en este intento." }
        ],
        gold: [
            { portrait: "smug", text: "Un cofre de oro olvidado en el pasillo. Pertenece al Búnker, pero dudo que nadie vaya a reclamarlo." },
            { portrait: "sleepy", text: "Recógelo y sigue adelante, que esperar aquí de pie me da sueño." }
        ]
    };

    const pick = byReward[rewardType];
    if (pick) {
        return pick.map((line) => ({ speaker: "SAPHYNIEL", portrait: line.portrait, text: line.text }));
    }

    return [{
        speaker: "SAPHYNIEL",
        portrait: save.attempts > 2 ? "smug" : "neutral",
        text: `Un respiro entre salas del Piso ${floor}. Cuando estés listo, cruza hacia la Sala ${nextRoom}.`
    }];
}
