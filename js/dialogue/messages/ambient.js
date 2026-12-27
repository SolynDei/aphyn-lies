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
    { portrait: "happy",     text: "Qué calma verte de regreso en el Refugio, piloto. ¿Descansamos un momento o bajamos otro intento?" },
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

export function getRefugioBribeDialogue(status = "accepted") {
    if (status === "active") {
        return [{ speaker: "SAPHYNIEL", portrait: "smug", text: "Ya tenemos un trato activo para tu próximo descenso. No seas impaciente." }];
    }
    if (status === "no_flowers") {
        return [{ speaker: "SAPHYNIEL", portrait: "deadpan", text: "¿Sin 3 Flores? Cultiva algunas en el Invernadero o tráemelas del Búnker primero." }];
    }
    return [{ speaker: "SAPHYNIEL", portrait: "excited", text: "Hmm... qué aroma tan dulce tienen estas Flores. Trato hecho: empezarás tu siguiente descenso con +25% de daño." }];
}

export function getRefugioNoGiftsDialogue() {
    return [{ speaker: "SAPHYNIEL", portrait: "confused", text: "¿Con las manos vacías? Si encuentras alguna reliquia en el Búnker, vuelve a llamarme." }];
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
            ],
            [
                {
                    speaker: "SAPHYNIEL",
                    portrait: "serious",
                    text: "Los pedestales de la Armería responden únicamente a Flores Lunares o méritos de sector. Elige el módulo armamentístico que mejor cubra tus carencias.",
                    choices: [
                        {
                            label: "«Entendido. Adaptaré el armamento al sector.»",
                            replyPortrait: "neutral",
                            reply: "Correcto. Cada arma tiene un perfil balístico distinto."
                        },
                        {
                            label: "«¿Quién diseñó esos pedestales en el ala este?»",
                            onPick: () => { addInstability(save, 5); onInstability?.(5); },
                            replyPortrait: "serious",
                            reply: "Equipo estándar del Relicario para intercambio modular. No requiere análisis adicional."
                        }
                    ]
                }
            ],
            [
                {
                    speaker: "SAPHYNIEL",
                    portrait: "neutral",
                    text: "Las Habilidades Lunares consumen piezas de sector para ensamblarse. Una vez equipadas, permiten romper formaciones densas sin gastar munición principal.",
                    choices: [
                        {
                            label: "«Buscaré las piezas faltantes en los cofres.»",
                            replyPortrait: "neutral",
                            reply: "Procede. Un módulo secundario operativo eleva tus probabilidades de retorno."
                        }
                    ]
                }
            ],
            [
                {
                    speaker: "SAPHYNIEL",
                    portrait: "serious",
                    text: "Si activas Pactos de Descenso en el altar del Salón Central, la presión hostil aumentará junto con el rendimiento de Oro y Flores.",
                    choices: [
                        {
                            label: "«Ajustaré el calor según la incursión.»",
                            replyPortrait: "neutral",
                            reply: "Decisión prudente. No actives más carga de la que tu chasis pueda soportar."
                        }
                    ]
                }
            ],
            [
                {
                    speaker: "SAPHYNIEL",
                    portrait: "neutral",
                    text: "Entre sectores profundos pueden abrirse Brechas de Vuelo. Si destruyes los pilares bloqueados y recoges sus orbes de datos, obtendrás recursos extra.",
                    choices: [
                        {
                            label: "«Mantendré los propulsores listos.»",
                            replyPortrait: "neutral",
                            reply: "Asegura una trayectoria limpia y evita impactos innecesarios."
                        }
                    ]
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
                    portrait: "shocked",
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
            ],
            [
                {
                    speaker: "SAPHYNIEL",
                    portrait: "smug",
                    text: "Si ya abriste la Armería, echa un vistazo a los pedestales de armas. No te quedes atado al Pulso Estándar solo por costumbre.",
                    choices: [
                        {
                            label: "«El Pulso sigue siendo fiable.»",
                            replyPortrait: "neutral",
                            reply: "Fiable sí, emocionante no mucho. Prueba otra arma cuando reúnas Flores."
                        },
                        {
                            label: "«¿Cuál te gusta más ver en acción?»",
                            onPick: () => { addInstability(save, 5); onInstability?.(5); },
                            replyPortrait: "neutral",
                            reply: "La Lanza tiene un trazo muy limpio desde las cámaras. Aunque todas cumplen bien su función."
                        }
                    ]
                }
            ],
            [
                {
                    speaker: "SAPHYNIEL",
                    portrait: "confused",
                    text: "Esas Habilidades Lunares que ensamblamos con piezas del Búnker tienen un brillo bastante particular... ¿sientes el cambio cuando activas una?",
                    choices: [
                        {
                            label: "«Sí, el chasis responde al instante.»",
                            replyPortrait: "happy",
                            reply: "Bien. No es poca cosa mantener módulos tan antiguos funcionando así de fino."
                        },
                        {
                            label: "«Solo es otro sistema de combate.»",
                            replyPortrait: "smug",
                            reply: "Qué seco eres a veces. Y aun así te salva el pellejo en cada sala."
                        }
                    ]
                }
            ],
            [
                {
                    speaker: "SAPHYNIEL",
                    portrait: "smug",
                    text: "El Altar de Pactos de Descenso está ahí si te parece que el Búnker se volvió demasiado fácil. Pero luego no te quejes si M3R te cobra Tarifa de Turno.",
                    choices: [
                        {
                            label: "«Un poco de calor extra viene bien.»",
                            replyPortrait: "smug",
                            reply: "Presumido. Al menos ese multiplicador de recompensas te llenará los bolsillos."
                        },
                        {
                            label: "«Prefiero bajar sin pactos por ahora.»",
                            replyPortrait: "neutral",
                            reply: "Sensato. Ya tendrás tiempo de ponerte a prueba."
                        }
                    ]
                }
            ],
            [
                {
                    speaker: "SAPHYNIEL",
                    portrait: "surprised",
                    text: "Esas Brechas de Vuelo entre los pisos profundos parecen circuitos de emergencia... pero con bastante más chatarra flotando en medio.",
                    choices: [
                        {
                            label: "«Los orbes de datos valen la maniobra.»",
                            replyPortrait: "happy",
                            reply: "Totalmente. Y si pasas sin un rasguño, el bono de salida sabe aún mejor."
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
        ],
        [
            {
                speaker: "SAPHYNIEL",
                portrait: "excited",
                text: "Cuando pasas por los pedestales de la Armería y cambias de arma, el brillo de la sala hasta me anima el turno aquí arriba.",
                choices: [
                    {
                        label: "«¿Tienes algún pedestal favorito?»",
                        onPick: () => { addInstability(save, 5); onInstability?.(5); },
                        replyPortrait: "happy",
                        reply: "Cualquiera que te traiga de vuelta entero al Refugio. Aunque ver despejar balas en limpio siempre impresiona."
                    },
                    {
                        label: "«Seguiré probando combinaciones nuevas.»",
                        replyPortrait: "smug",
                        reply: "Eso espero. ¡Sorpréndeme en el próximo descenso!"
                    }
                ]
            }
        ],
        [
            {
                speaker: "SAPHYNIEL",
                portrait: "happy",
                text: "Me encanta ver cómo las Habilidades Lunares responden cuando estás rodeado. Es como si tu nave y las piezas antiguas hablaran el mismo idioma.",
                choices: [
                    {
                        label: "«Nos cubren la espalda cuando más importa.»",
                        replyPortrait: "happy",
                        reply: "Exacto... y mientras pueda ajustar los sistemas desde aquí, nunca vas a bajar sin respaldo."
                    }
                ]
            }
        ],
        [
            {
                speaker: "SAPHYNIEL",
                portrait: "worried",
                text: "Si vas a activar Pactos de Descenso antes de bajar, prométeme que revisarás bien tus mejoras primero. Quiero que vuelvas con Flores, no con el chasis humeando.",
                choices: [
                    {
                        label: "«Trato hecho. Volveré entero.»",
                        replyPortrait: "happy",
                        reply: "Más te vale... estaré pendiente del monitor en todo momento."
                    }
                ]
            }
        ],
        [
            {
                speaker: "SAPHYNIEL",
                portrait: "excited",
                text: "Cuando cruzas una Brecha de Vuelo entre sectores, tu trazado parece una estrella fugaz en mi radar. ¡Me encanta ver cómo despejas esos pilares!",
                choices: [
                    {
                        label: "«Con tu guía del enlace es más fácil.»",
                        replyPortrait: "happy",
                        reply: "Tú haces la parte difícil allá abajo. Pero... gracias por decirlo."
                    }
                ]
            }
        ]
    ];
    const pick = warmPool[banterCursor % warmPool.length];
    banterCursor++;
    return pick;
}
