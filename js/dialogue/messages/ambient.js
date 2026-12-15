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
    { portrait: "sleepy",    text: "*bostezo...* ¿Ya regresaste tan pronto? Me quedé medio dormida esperando tu reporte." },
    { portrait: "surprised", text: "¡Oh! Justo estaba ajustando las cámaras de la esquina. ¿Traes algo o solo vienes a charlar?" },
    { portrait: "confused",  text: "Hmm... ¿por qué me miras así a través del monitor? ¿Tienes algo guardado?" }
];

const WARM_GREETINGS = [
    { portrait: "happy",     text: "Me alegra verte entero en el Refugio, piloto. ¿Bajamos otro intento o charlamos un momento?" },
    { portrait: "flustered", text: "V-vaya, otra vez por aquí... Digo, no es que estuviera esperándote ni nada. ¿Qué necesitas?" },
    { portrait: "excited",   text: "¿Escuché el sonido de Flores en la escotilla o solo pasabas a saludar? ¡Dime!" },
    { portrait: "neutral",   text: "Canal abierto. Tómate el tiempo que necesites aquí arriba antes de volver a bajar." }
];

export function getRefugioHubGreeting(save) {
    const aff = save?.affinity || 0;
    const pool = aff >= 4 ? WARM_GREETINGS : (aff >= 2 ? MID_GREETINGS : COLD_GREETINGS);
    const pick = pool[greetCursor % pool.length];
    greetCursor++;
    return pick;
}

export function getAmbientRefugioBanter(save, onInstability = null) {
    const aff = save?.affinity || 0;
    const div = getDivergenceTier(save);

    // Affinity 0-1: Cold, distant operational exchanges
    if (aff < 2) {
        const coldPool = [
            [
                {
                    speaker: "SAPHYNIEL",
                    portrait: "neutral",
                    text: "Los registros indican actividad constante en el Piso 1. Si no purgas el Tablero con regularidad, las piezas se saturan y bloquean el acceso.",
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
                    text: "Recuerda revisar la Armería si consigues suficientes Flores o méritos. Un chasis sin mejoras no aguantará los pisos profundos."
                }
            ],
            [
                {
                    speaker: "SAPHYNIEL",
                    portrait: "neutral",
                    text: "Las cuatro cámaras del Refugio permanecen encendidas por protocolo del Relicario. No requieren tu atención."
                }
            ]
        ];
        const pick = coldPool[banterCursor % coldPool.length];
        banterCursor++;
        return pick;
    }

    // Affinity 2-3: Dry humor, sarcasm, subtle warmth
    if (aff < 4) {
        const midPool = [
            [
                {
                    speaker: "SAPHYNIEL",
                    portrait: "angry",
                    text: "Ese robot de Objetos Perdidos —UNIDAD-M3R— no para de vender cachivaches en los pasillos sin pedirme permiso.",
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
                    portrait: "shocked",
                    text: "¡Espera! ¿Escuchaste ese crujido cerca de las escaleras del norte? Ah... no, era solo el filtro del Invernadero.",
                    choices: [
                        {
                            label: "«Te sobresaltaste de verdad, ¿eh?»",
                            replyPortrait: "flustered",
                            reply: "¡N-no me asusté! Solo estaba calibrando reflejos. ¡Deja de flotar así de burlón!"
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
                            replyPortrait: "flustered",
                            reply: "T-tómalo como una nota técnica favorable y no se te suba a la cabeza."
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
                portrait: "sleepy",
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
                        replyPortrait: "excited",
                        reply: "¡Sí! Me encanta ver desde la cámara cuando se abren las Flores nuevas."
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
