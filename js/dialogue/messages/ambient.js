// CHANNEL 4 — AFFINITY-AWARE HUB GREETINGS & AMBIENT BANTER
// Adapts Saphyniel's demeanor strictly to Affinity (0-1 Cold -> 2-3 Dry Sarcasm -> 4+ Warmth)
// and offers Divergence-scaled player responses!

import { getDivergenceTier, addInstability } from "../../core/save.js";

let greetCursor = 0;
let banterCursor = 0;

const COLD_GREETINGS = [
    { portrait: "neutral", text: "Canal del Refugio en línea. Reporta tu estado o inicia el descenso." },
    { portrait: "serious", text: "¿Necesitas autorización o suministros? Habla rápido, unidad." },
    { portrait: "neutral", text: "Monitor operativo. Las divisiones del Búnker siguen replicándose; no te demores." },
    { portrait: "neutral", text: "Aquí estoy. Si no traes Flores ni consultas tácticas, vuelve a las escaleras." }
];

const MID_GREETINGS = [
    { portrait: "smug",      text: "¿Qué necesitas, piloto? Te escucho desde la pantalla... procura no entretenerme demasiado." },
    { portrait: "neutral",   text: "Volviste pronto. Qué calma verte de regreso sin tanto ruido en los sensores." },
    { portrait: "surprised", text: "¡Oh! Justo estaba ajustando las cámaras de la esquina. ¿Traes algo o solo vienes a charlar?" },
    { portrait: "deadpan",   text: "Hmm... ¿por qué me miras así a través del monitor? ¿Tienes algo guardado?" }
];

const WARM_GREETINGS = [
    { portrait: "happy",     text: "Me alegra verte entero en el Refugio, piloto. ¿Bajamos otro intento o charlamos un momento?" },
    { portrait: "happy",     text: "Qué calma verte de regreso en el Refugio, piloto. ¿Descansamos un momento o bajamos otro intento?" },
    { portrait: "happy",     text: "¿Escuché el sonido de Flores en la escotilla o solo pasabas a saludar? Aquí estoy." },
    { portrait: "neutral",   text: "Canal abierto. Tómate el tiempo que necesites aquí arriba antes de volver a bajar." }
];

// Channel 4 — Warm, non-tutorial character banter & greetings (guides moved to ME SIENTO PERDIDO!)
export function getRefugioHubGreeting(save) {
    const aff = save?.affinity || 0;
    const pool = aff >= 4 ? WARM_GREETINGS : (aff >= 2 ? MID_GREETINGS : COLD_GREETINGS);
    const pick = pool[greetCursor % pool.length];
    greetCursor++;
    return pick;
}

export function getRefugioBribeDialogue(status = "accepted") {
    if (status === "active") {
        return [{ speaker: "SAPHYNIEL", portrait: "smug", text: "Ya tenemos un trato activo para tu próximo descenso. No seas impaciente." }];
    }
    if (status === "no_flowers") {
        return [{ speaker: "SAPHYNIEL", portrait: "deadpan", text: "Con un Pétalo Lunar del Invernadero basta. No hace falta gastar tus Flores." }];
    }
    return [{ speaker: "SAPHYNIEL", portrait: "happy", text: "Hmm... qué aroma tan dulce tiene este Pétalo Lunar. Saldrás con ánimo y un escudo ligero extra." }];
}

export function getRefugioNoGiftsDialogue() {
    return [{ speaker: "SAPHYNIEL", portrait: "neutral", text: "¿Con las manos vacías? Si encuentras alguna reliquia con M3R, vuelve a llamarme." }];
}

export function getAmbientRefugioBanter(save, onInstability = null) {
    const aff = save?.affinity || 0;
    const div = getDivergenceTier(save);

    // Affinity 0-1: Cold, distant operational exchanges (zero dry system tutorials!)
    if (aff < 2) {
        const coldPool = [
            [
                {
                    speaker: "SAPHYNIEL",
                    portrait: "neutral",
                    text: "Las cuatro cámaras del Refugio permanecen encendidas por protocolo del Relicario. No requieren tu atención.",
                    choices: [
                        {
                            label: div === "low" ? "«Recibido. Mantendré los niveles estables.»" : "«¿Cuánto tiempo llevas vigilando esto sola?»",
                            onPick: div === "low" ? null : () => { addInstability(save, 6); onInstability?.(6); },
                            replyPortrait: div === "low" ? "neutral" : "serious",
                            reply: div === "low"
                                ? "Correcto. Para eso fuiste activado."
                                : "...El suficiente para saber que las preguntas personales no ayudan a sobrevivir abajo."
                        }
                    ]
                }
            ],
            [
                {
                    speaker: "SAPHYNIEL",
                    portrait: "serious",
                    text: "Si necesitas saber qué falta por reparar o hacia dónde bajar, revisa la pestaña «ME SIENTO PERDIDO». Este canal es solo para el turno."
                }
            ],
            [
                {
                    speaker: "SAPHYNIEL",
                    portrait: "neutral",
                    text: "Otro ciclo en calma tras el vidrio. Al menos las luces no están parpadeando hoy."
                }
            ]
        ];
        const pick = coldPool[banterCursor % coldPool.length];
        banterCursor++;
        return pick;
    }

    // Affinity 2-3: Dry humor, sarcasm, subtle warmth (zero system tutorials!)
    if (aff < 4) {
        const midPool = [
            [
                {
                    speaker: "SAPHYNIEL",
                    portrait: "deadpan",
                    text: "Ese robot de Objetos Perdidos —UNIDAD-M3R— sigue vendiendo reliquias en los pasillos sin pedirme permiso.",
                    choices: [
                        {
                            label: "«A mí me cae bien. Siempre es muy educado.»",
                            replyPortrait: "neutral",
                            reply: "Traición pura y dura. Si algún día te susurra algún secreto raro, desconéctale la antena por mí."
                        },
                        {
                            label: "«¿De verdad no te da pena que lleve tanto tiempo esperando clientes?»",
                            onPick: () => { addInstability(save, 6); onInstability?.(6); },
                            replyPortrait: "sad",
                            reply: "...Supongo que ninguno en esta estación sabe cuándo cerrar el turno."
                        }
                    ]
                }
            ],
            [
                {
                    speaker: "SAPHYNIEL",
                    portrait: "surprised",
                    text: "¡Espera! ¿Escuchaste ese crujido cerca de las escaleras del norte? Ah... no, era solo el filtro del Invernadero.",
                    choices: [
                        {
                            label: "«Te sobresaltaste de verdad, ¿eh?»",
                            replyPortrait: "deadpan",
                            reply: "Solo estaba recalibrando el audio. No saques conclusiones tan rápido."
                        },
                        {
                            label: "«Revisaré las escaleras por ti.»",
                            replyPortrait: "happy",
                            reply: "Qué atento... aunque lo único ruidoso ahí abajo son las torres de mármol."
                        }
                    ]
                }
            ],
            [
                {
                    speaker: "SAPHYNIEL",
                    portrait: "smug",
                    text: "Admito algo: aguantas mucho mejor que el promedio de calibración del Tablero.",
                    choices: [
                        {
                            label: "«¿Eso fue un cumplido?»",
                            replyPortrait: "smug",
                            reply: "Tómalo como una nota técnica favorable. No más que eso."
                        }
                    ]
                }
            ]
        ];
        const pick = midPool[banterCursor % midPool.length];
        banterCursor++;
        return pick;
    }

    // Affinity 4+: Genuine warmth, nostalgia & tenderness
    const warmPool = [
        [
            {
                speaker: "SAPHYNIEL",
                portrait: "sad",
                text: "A veces me pregunto si en la Tierra todavía hace calor en las tardes... Desde aquí arriba todo se siente tan silencioso.",
                choices: [
                    {
                        label: "«Al menos ya no tienes que vigilar la base sola.»",
                        onPick: () => { addInstability(save, 6); onInstability?.(6); },
                        replyPortrait: "happy",
                        reply: "...Tienes razón. Gracias por quedarte un rato frente a la pantalla, piloto."
                    },
                    {
                        label: "«Vamos a regar el Invernadero antes de bajar.»",
                        replyPortrait: "happy",
                        reply: "Me parece bien. Me gusta ver desde la cámara cuando se abren las Flores nuevas."
                    }
                ]
            }
        ],
        [
            {
                speaker: "SAPHYNIEL",
                portrait: "happy",
                text: "Si vuelves a entrar a un pasillo con un solo corazón, juro que voy a bloquear las escaleras del norte hasta que descanses.",
                choices: [
                    {
                        label: "«Prometo esquivar mejor.»",
                        replyPortrait: "smug",
                        reply: "Más te vale... que te estoy vigilando desde todas las esquinas."
                    }
                ]
            }
        ]
    ];
    const pick = warmPool[banterCursor % warmPool.length];
    banterCursor++;
    return pick;
}
