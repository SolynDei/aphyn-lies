// Refugio & Invernadero Dialogue Pools (Hades-style Priority Tiers: Critical -> Quest -> Reactive -> Ambient)
// Rich player response choices + first-time zone dialogues!

import { PRIORITY, pickDialogueEvent } from "./narrative-engine.js";

// Dynamic rotating opening greeting when opening Saphyniel's Refugio monitor
let refugioGreetCursor = 0;
const REFUGIO_GREETINGS = [
    { portrait: "sleepy",    text: "*bostezo...* ¿Ya regresaste tan pronto, piloto? Me quedé medio dormida esperando a que pasaras de la sala 2." },
    { portrait: "smug",      text: "¿Qué necesitas, piloto? Te escucho desde la pantalla... procura no entretenerme demasiado." },
    { portrait: "surprised", text: "¡Oh! Justo iba a ajustar las cámaras de la esquina. ¿Traes Flores nuevas o solo vienes a charlar?" },
    { portrait: "deadpan",   text: "Aquí estoy. La transmisión sigue estable... al menos mejor que el casco de tu nave." },
    { portrait: "confused",  text: "Hmm... ¿por qué me miras así a través del monitor? ¿Tienes algo guardado o solo vienes a preguntar cosas?" },
    { portrait: "happy",     text: "Me alegra verte entero en el Refugio, piloto. ¿Bajamos otro intento o charlamos un momento?" },
    { portrait: "serious",   text: "Deberías estar cultivando en el Invernadero o bajando al Búnker, pero te concedo un minuto." },
    { portrait: "flustered", text: "¡Ah—! Ehm, sí, hola piloto. No estaba haciendo nada raro detrás de la pantalla, ¿qué se te ofrece?" },
    { portrait: "excited",   text: "¿Escuché el sonido de Flores en la escotilla o me estoy ilusionando otra vez? ¡Dime qué necesitas!" },
    { portrait: "neutral",   text: "Canal del Refugio abierto. Habla, ofrece Flores o enséñame qué encontraste allá abajo." }
];

export function getRefugioHubGreeting(save) {
    if ((save?.affinity || 0) >= 3 && refugioGreetCursor % 3 === 0) {
        refugioGreetCursor++;
        return { portrait: "flustered", text: "V-vaya, otra vez por aquí... Digo, no es que estuviera esperándote ni nada, piloto. ¿Qué necesitas?" };
    }
    const pick = REFUGIO_GREETINGS[refugioGreetCursor % REFUGIO_GREETINGS.length];
    refugioGreetCursor++;
    return pick;
}

// First-time arrival at the Lunar Greenhouse (Invernadero)
export function getFirstInvernaderoDialogue() {
    return [
        {
            speaker: "SAPHYNIEL",
            portrait: "happy",
            meta: "INVERNADERO // PRIMERA VISITA",
            text: "Así que encontraste la cúpula del Invernadero Lunar. Aquí es donde crecen las Flores si plantas Semillas del Búnker y las riegas entre intentos."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "excited",
            text: "Ah, y si acercas tu nave al ventanal de arriba del todo... la cámara se inclina hacia el horizonte lunar y puedes ver la Tierra entera flotando.",
            choices: [
                {
                    label: "«¿De verdad estamos en la Luna?»",
                    lines: [
                        {
                            speaker: "SAPHYNIEL",
                            portrait: "smug",
                            text: "Pues claro, piloto. ¿Creías que este silencio absoluto y el polvo gris afuera eran decoración? Asómate al ventanal norte y compruébalo."
                        }
                    ]
                },
                {
                    label: "«¿Nunca has venido tú a ver la Tierra desde aquí?»",
                    lines: [
                        {
                            speaker: "SAPHYNIEL",
                            portrait: "sad",
                            text: "...Hace mucho tiempo sí. Antes de las cadenas, antes del Búnker y antes de los «sellos»."
                        },
                        {
                            speaker: "SAPHYNIEL",
                            portrait: "flustered",
                            text: "Ehm— bueno, ¡no pongas esa cara! Cuida bien esas macetas, que cada Flor cosechada aquí vuelve contigo para siempre."
                        }
                    ]
                },
                {
                    label: "«Voy a plantar y regar todo lo que encuentre.»",
                    lines: [
                        {
                            speaker: "SAPHYNIEL",
                            portrait: "excited",
                            text: "¡Esa es la actitud! Recuerda que si riegas una maceta antes de bajar al Búnker, crecerá mucho más rápido y te dará el doble."
                        }
                    ]
                }
            ]
        }
    ];
}

// Looping Ambient Banter Pool with interactive player responses!
let refugioBanterIdx = 0;
const REFUGIO_BANTER_POOL = [
    [
        {
            speaker: "SAPHYNIEL",
            portrait: "sleepy",
            text: "A veces me pregunto si en la Tierra todavía hace calor... Desde esta base lunar todo se siente tan silencioso.",
            choices: [
                {
                    label: "«¿Extrañas estar allá abajo?»",
                    replyPortrait: "sad",
                    reply: "...Quizá solo extraño no tener que contar intentos frente a un monitor. Pero no le des vueltas, piloto."
                },
                {
                    label: "«Al menos aquí no te quemas con el sol.»",
                    replyPortrait: "smug",
                    reply: "Jaja, buen punto. Aunque te aseguro que la luz de tu linterna en el Búnker tampoco es muy sutil."
                }
            ]
        }
    ],
    [
        {
            speaker: "SAPHYNIEL",
            portrait: "confused",
            text: "¿Alguna vez te has preguntado cómo caben tantas piezas de ajedrez gigantes en el Piso 1?"
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "actually",
            text: "Téc-ni-ca-men-te el tablero se reconfigura cada vez que bajas las escaleras. Por eso nunca ves la misma sala dos veces."
        }
    ],
    [
        {
            speaker: "SAPHYNIEL",
            portrait: "shocked",
            text: "¡Espera! ¿Escuchaste ese crujido cerca de las escaleras del norte? Ah... no, era solo el filtro del Invernadero.",
            choices: [
                {
                    label: "«Te asustaste de verdad, ¿eh?»",
                    replyPortrait: "flustered",
                    reply: "¡N-no me asusté! Solo estaba... calibrando mi reflejo defensivo. ¡Deja de reírte!"
                },
                {
                    label: "«Yo revisaré las escaleras por ti.»",
                    replyPortrait: "happy",
                    reply: "Qué considerado... aunque en realidad lo único peligroso ahí abajo son las piezas que te esperan."
                }
            ]
        }
    ],
    [
        {
            speaker: "SAPHYNIEL",
            portrait: "angry",
            text: "El robot ese de los pasillos —UNIDAD-M3R— no para de vender cosas sin pedirme permiso.",
            choices: [
                {
                    label: "«A mí me cae bien, tiene buenos módulos.»",
                    replyPortrait: "deadpan",
                    reply: "Traición pura y dura. Si algún día te susurra algún secreto raro, prométeme que le desconectas la antena por mí."
                },
                {
                    label: "«¿Y por qué no lo echas del Búnker?»",
                    replyPortrait: "confused",
                    reply: "Porque... ehm... ¡porque es útil para ti! Sí, solo por eso. No porque se esconda donde no llegan mis cámaras."
                }
            ]
        }
    ],
    [
        {
            speaker: "SAPHYNIEL",
            portrait: "excited",
            text: "¿Ya subiste hasta el ventanal norte del Invernadero? Si te pegas al vidrio se ve toda la Tierra flotando."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "sad",
            text: "...Es mi parte favorita de toda la Luna, aunque yo solo pueda verla desde las cámaras."
        }
    ],
    [
        {
            speaker: "SAPHYNIEL",
            portrait: "smug",
            text: "Admito algo: aguantas más que los últimos diez pilotos que pasaron por aquí.",
            choices: [
                {
                    label: "«¿Eso significa que ya me tienes fe?»",
                    replyPortrait: "flustered",
                    reply: "T-tampoco exageres... pero supongo que ya no me aburro tanto contigo dando vueltas."
                },
                {
                    label: "«Solo estoy calentando.»",
                    replyPortrait: "happy",
                    reply: "Esa energía me gusta. Demuéstralo en la próxima sala, piloto."
                }
            ]
        }
    ]
];

// Data-Driven Refugio Dialogue Database (Hades-style Priority Tiers + Consumed IDs!)
const REFUGIO_EVENTS = [
    // === PRIORITY 1: CRITICAL ONE-TIME EVENTS ===
    {
        id: "refugio_flower_secret",
        priority: PRIORITY.CRITICAL,
        once: true,
        when: ({ save, isDirectChat }) => isDirectChat && (save.stats?.flowersGiven || 0) >= 6 && !save.stats?.flowerSecretSeen,
        onConsume: ({ save }) => { save.stats.flowerSecretSeen = true; },
        lines: [
            { speaker: "SAPHYNIEL", portrait: "excited", text: "*crunch... crunch...* Mmm~ estas últimas Flores Lunares que pasaste por la escotilla están aún más dulces..." },
            { speaker: "SAPHYNIEL", portrait: "shocked", text: "—¡¿EH?! ¡¿CUÁNTO TIEMPO LLEVAS FRENTE A LA PANTALLA?! ¡EL MICRÓFONO ESTABA ENCENDIDO!" },
            {
                speaker: "SAPHYNIEL",
                portrait: "flustered",
                text: "¡N-no es lo que parece! ¡No me las estoy comiendo! Bueno... tal vez solo un pétalo. ¡Es que saben demasiado bien y me devuelven fuerzas, ¿vale?!",
                choices: [
                    {
                        label: "«Prometo no decírselo a nadie. Te traeré más.»",
                        lines: [
                            { speaker: "SAPHYNIEL", portrait: "happy", text: "¿D-de verdad? Ehm... gracias, piloto. Supongo que te debo un descuento moral... aunque la escotilla sigue igual de cara." }
                        ]
                    },
                    {
                        label: "«Con razón te emocionabas tanto con la escotilla...»",
                        lines: [
                            { speaker: "SAPHYNIEL", portrait: "angry", text: "¡Oye! Si vuelves a mencionar esto, te duplico el precio de las mejoras. ¡Olvida lo que viste y baja al Búnker!" }
                        ]
                    }
                ]
            }
        ]
    },
    {
        id: "refugio_title_easter_egg",
        priority: PRIORITY.CRITICAL,
        once: true,
        when: ({ save }) => Boolean(save.titleSecretFound && !save.stats?.titleEggCommented),
        onConsume: ({ save }) => { save.stats.titleEggCommented = true; },
        lines: [
            {
                speaker: "SAPHYNIEL",
                portrait: "serious",
                text: "...Estuviste jugando con las letras del título antes de entrar, ¿verdad? Qué curioso sentido del humor tienes, piloto.",
                choices: [
                    {
                        label: "««APHYN LIES» es tu nombre desordenado.»",
                        lines: [
                            { speaker: "SAPHYNIEL", portrait: "shocked", text: "...Qué tontería. Son solo coincidencias del sistema." },
                            { speaker: "SAPHYNIEL", portrait: "smug", text: "No te rompas la cabeza buscando patrones donde solo hay cadenas." }
                        ]
                    },
                    {
                        label: "«Solo estaba haciendo clic por aburrimiento.»",
                        lines: [
                            { speaker: "SAPHYNIEL", portrait: "deadpan", text: "Claro... «por aburrimiento». Qué dedos más inquietos tienes, piloto." }
                        ]
                    }
                ]
            }
        ]
    },
    {
        id: "refugio_camera_easter_egg",
        priority: PRIORITY.CRITICAL,
        once: true,
        when: ({ save }) => Boolean(save.stats?.saphyCameraEgg && !save.stats?.cameraEggCommented),
        onConsume: ({ save }) => { save.stats.cameraEggCommented = true; },
        lines: [
            {
                speaker: "SAPHYNIEL",
                portrait: "angry",
                text: "Ah, por cierto: la próxima vez que me piques la cara seis veces seguidas en el menú principal, voy a romper el lente de verdad.",
                choices: [
                    {
                        label: "«Admito que sí me dio un susto...»",
                        replyPortrait: "smug",
                        reply: "Jeje, bien. Al menos sabes con quién te estás metiendo."
                    },
                    {
                        label: "«Lo volvería a hacer.»",
                        replyPortrait: "flustered",
                        reply: "¡¿Cómo que lo volverías a hacer?! Qué piloto más insolente me tocó..."
                    }
                ]
            }
        ]
    },

    // === PRIORITY 2: QUEST / PROGRESSIVE LORE ("SELLOS MALIGNOS") ===
    {
        id: "refugio_lamps_broken",
        priority: PRIORITY.QUEST,
        once: true,
        when: ({ save }) => (save.stats?.lampsBroken || 0) >= 6 && !save.stats?.lampsCommented,
        onConsume: ({ save }) => { save.stats.lampsCommented = true; },
        lines: ({ save }) => [
            {
                speaker: "SAPHYNIEL",
                portrait: "deadpan",
                text: `He contado ${save.stats.lampsBroken} faros destruidos en las grabaciones de las cámaras. ¿Tienes algún problema personal con el alumbrado del Búnker?`,
                choices: [
                    {
                        label: "«Me gusta el sonido del cristal al romperse.»",
                        replyPortrait: "confused",
                        reply: "Definitivamente estás un poco loco... pero admito que pelear a oscuras se ve dramático desde mi monitor."
                    },
                    {
                        label: "«Fueron accidentes con la Railgun.»",
                        replyPortrait: "smug",
                        reply: "Claro, «accidentes». Cuando te quedes completamente a ciegas no vengas a pedir focos nuevos."
                    }
                ]
            }
        ]
    },
    {
        id: "refugio_secret_wall_breach",
        priority: PRIORITY.QUEST,
        once: true,
        when: ({ save }) => (save.stats?.secretsBroken || 0) >= 1 && !save.stats?.secretWallCommented,
        onConsume: ({ save }) => { save.stats.secretWallCommented = true; },
        lines: [
            { speaker: "SAPHYNIEL", portrait: "worried", text: "Vi en las cámaras que volaste uno de los muros agrietados del Búnker... No deberías meter la nave en recámaras selladas." },
            {
                speaker: "SAPHYNIEL",
                portrait: "serious",
                text: "Los registros viejos que quedaron ahí dentro están llenos de errores. No creas todo lo que leas.",
                choices: [
                    {
                        label: "«Esos archivos hablaban de ti.»",
                        replyPortrait: "sad",
                        reply: "...No todo lo que se escribe en la oscuridad cuenta la historia completa, piloto. Ten cuidado con lo que buscas."
                    },
                    {
                        label: "«Solo quería las Semillas de adentro.»",
                        replyPortrait: "smug",
                        reply: "Mmm, aceptable. Si cosechas más Flores con ellas, haré como que no vi ese muro destruido."
                    }
                ]
            }
        ]
    },
    {
        id: "refugio_seals_lore_1",
        priority: PRIORITY.QUEST,
        once: true,
        when: ({ save, isDirectChat }) => isDirectChat && (save.stats?.sealLoreStage || 0) === 0,
        onConsume: ({ save }) => { save.stats.sealLoreStage = 1; },
        lines: [
            { speaker: "SAPHYNIEL", portrait: "serious", text: "¿Sigues preguntándote por los sellos del Refugio? Dicen que fueron grabados hace años para mantener afuera cualquier presencia del Búnker..." },
            {
                speaker: "SAPHYNIEL",
                portrait: "smug",
                text: "Muy inconveniente para mí, por supuesto. Por eso te vigilo por pantalla y bajo a saludarte solo en los pasillos intermedios.",
                choices: [
                    {
                        label: "«Si los sellos detienen a seres del Búnker... ¿por qué te detienen a ti?»",
                        replyPortrait: "flustered",
                        reply: "¡P-porque están mal calibrados! Tecnología lunar vieja, ya sabes... ¡No me mires así!"
                    },
                    {
                        label: "«Al menos aquí adentro estoy a salvo.»",
                        replyPortrait: "neutral",
                        reply: "Exacto. Descansa aquí todo lo que necesites, piloto."
                    }
                ]
            }
        ]
    },
    {
        id: "refugio_seals_lore_2",
        priority: PRIORITY.QUEST,
        once: true,
        when: ({ save, isDirectChat }) => isDirectChat && (save.stats?.sealLoreStage || 0) === 1,
        onConsume: ({ save }) => { save.stats.sealLoreStage = 2; },
        lines: [
            { speaker: "SAPHYNIEL", portrait: "confused", text: "¿Que por qué la escotilla de Flores sí atraviesa los «sellos malignos» sin problema? Bueno... ehm... los sellos tienen filtro botánico." },
            { speaker: "SAPHYNIEL", portrait: "flustered", text: "¡Sí! Filtro botánico lunar. No hagas tantas preguntas incómodas y mejor cultiva más semillas en el Invernadero." }
        ]
    },
    {
        id: "refugio_seals_lore_3",
        priority: PRIORITY.QUEST,
        once: true,
        when: ({ save, isDirectChat }) => isDirectChat && (save.stats?.sealLoreStage || 0) === 2,
        onConsume: ({ save }) => { save.stats.sealLoreStage = 3; },
        lines: [
            { speaker: "SAPHYNIEL", portrait: "sad", text: "...La verdad es que a veces extraño caminar por un lugar tranquilo como tu Invernadero, mirando la Tierra desde la Luna." },
            { speaker: "SAPHYNIEL", portrait: "serious", text: "Pero los sellos existen por una razón, piloto. Cuando llegues al fondo del Piso 3 quizá lo entiendas mejor de lo que quisieras." }
        ]
    },

    // === PRIORITY 3: CONTEXTUAL REACTIONS (POST-ENDINGS) ===
    {
        id: "refugio_ending_save_react",
        priority: PRIORITY.REACTIVE,
        once: false,
        when: ({ save, isDirectChat }) => isDirectChat && Boolean(save.stats?.endingsSeen?.includes("save")),
        lines: [
            { speaker: "SAPHYNIEL", portrait: "happy", text: "Aún me cuesta creer que eligieras extender la mano al final... Esta vez, cuando mires la Tierra desde el Invernadero, quizá ya no esté tan sola." }
        ]
    },
    {
        id: "refugio_ending_destroy_react",
        priority: PRIORITY.REACTIVE,
        once: false,
        when: ({ save, isDirectChat }) => isDirectChat && Boolean(save.stats?.endingsSeen?.includes("destroy")),
        lines: [
            { speaker: "SAPHYNIEL", portrait: "sad", text: "Rompiste las cadenas... y aun así el Refugio reinició el ciclo. Supongo que ninguno de los dos sabe soltar este lugar del todo." }
        ]
    }
];

export function getReturnDialogue(save) {
    if (save.lastDeath) {
        const { floor, room, killer } = save.lastDeath;
        const k = (killer || "Búnker").toLowerCase();
        let quip = `Intento #${save.attempts} terminado en el Piso ${floor}, Sala ${room}... (${killer || "Búnker"}).`;
        let expr = save.attempts >= 3 ? "smug" : "worried";
        let followExpr = "neutral";
        let followText = "El oro se quedó allá abajo, pero tus Flores, Semillas y Obsequios volvieron contigo. Pásate por el Invernadero o la escotilla antes de bajar de nuevo.";

        if (k.includes("caballo")) {
            quip = `¡¿Aplastado por un Caballo Saltador en la Sala ${room}?! Ese salto hizo temblar hasta mi monitor.`;
            expr = "shocked"; followExpr = "worried";
            followText = "Cuando veas el círculo rojo en el suelo, sal de ahí al instante: ese pisotón quita 2 corazones enteros.";
        } else if (k.includes("torre") || k.includes("pesado")) {
            quip = `¡Auch! Un cañonazo pesado de 2 de daño en la Sala ${room}... Eso dolió hasta verlo por cámara.`;
            expr = "surprised"; followExpr = "serious";
            followText = "Cuando la Torre brille en cruz roja y dorada, busca una columna de mármol o activa tu habilidad.";
        } else if (k.includes("peón") || k.includes("asalto")) {
            quip = `¿Te alcanzó la embestida de un Peón en la Sala ${room}? ¡Y eso que te dibuja la línea antes de lanzarse!`;
            expr = "deadpan"; followExpr = "smug";
            followText = "Usa las trampas del suelo a tu favor: esos Peones corren tan ciegos que caen solitos en los pinchos.";
        } else if (k.includes("alfil")) {
            quip = "¿Acorralado por los disparos en X de un Alfil? Qué ángulo más traicionero.";
            expr = "confused"; followExpr = "happy";
            followText = "Recuerda que puedes destruir las columnas con tu Railgun o usar los barriles explosivos para abrirte espacio.";
        } else if (k.includes("trampa")) {
            quip = "¡Pisar tus propias trampas de suelo! Piloto, parpadean en amarillo antes de sacar los pinchos...";
            expr = "angry"; followExpr = "sleepy";
            followText = "Tómate un respiro aquí en el Refugio antes de volver a bajar, que te noto distraído.";
        } else if (k.includes("barril")) {
            quip = "¿En serio volaste por los aires con tu propio barril explosivo? ¡Necesito guardar esa grabación de la cámara!";
            expr = "excited"; followExpr = "flustered";
            followText = "D-digo... qué tragedia. Mantén distancia cuando hagas explotar barriles en cadena, ¿vale?";
        } else if (k.includes("brecha") || k.includes("vuelo")) {
            quip = "Las brechas de vuelo lateral no perdonan un mal giro. Tu Railgun puede abrir hueco en los pilares si te ves encerrado.";
            expr = "serious"; followExpr = "worried";
            followText = "No te rindas: al llegar al 100% de la brecha la recompensa del cofre siempre merece la pena.";
        }

        return [
            { speaker: "SAPHYNIEL", portrait: expr, text: quip },
            { speaker: "SAPHYNIEL", portrait: followExpr, text: followText }
        ];
    }

    if (save.clears > 0) {
        return [{
            speaker: "SAPHYNIEL",
            portrait: "serious",
            text: `Ya derrotaste a Aphyl ${save.clears} ${save.clears === 1 ? "vez" : "veces"}... y aun así sigues buscando grietas en el Búnker. ¿Qué intentas descubrir?`
        }];
    }

    const banter = REFUGIO_BANTER_POOL[refugioBanterIdx % REFUGIO_BANTER_POOL.length];
    refugioBanterIdx++;
    return banter;
}

export function getReactiveRefugioDialogue(save, isDirectChat = false) {
    const matched = pickDialogueEvent(REFUGIO_EVENTS, { save, isDirectChat });
    if (matched) return matched;
    return getReturnDialogue(save);
}
