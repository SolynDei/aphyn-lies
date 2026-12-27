// CHANNEL 2 — GAMEPLAY REACTION EVENTS: WORLD INTERACTIONS & SECRETS

import { CHANNELS } from "../narrative-engine.js";
import { addInstability } from "../../core/save.js";
import { isPactsUnlocked } from "../../data/pacts.js";

export const WORLD_REACTION_EVENTS = [
    {
        id: "react_secret_wall_breach",
        channel: CHANNELS.REACTION,
        once: true,
        meta: "EVENTO // MURO SECRETO",
        when: ({ save }) => (save.stats?.secretsBroken || 0) >= 1 && !save.stats?.secretWallCommented,
        onConsume: ({ save }) => { save.stats.secretWallCommented = true; },
        lines: ({ save, onInstability }) => [
            {
                speaker: "SAPHYNIEL",
                portrait: "worried",
                voiceSrc: "assets/audio/voice/story/ev_secret_wall.mp3",
                voiceDurationSec: 13.60,
                voiceVol: 1.12,
                radioStatic: false,
                voiceReplaceSegments: true,
                voiceSegments: [
                    { t: 0.00, end: 6.72,  portrait: "worried", text: "Vi en las cámaras que abriste uno de los muros sellados del Búnker. Esas cámaras están fuera de tu ruta de purga." },
                    { t: 7.18, end: 13.20, portrait: "serious", text: "Los archivos que quedaron ahí dentro llevan siglos corrompidos. No le des crédito a registros obsoletos." }
                ],
                text: "Vi en las cámaras que abriste uno de los muros sellados del Búnker. Esas cámaras están fuera de tu ruta de purga.",
                choices: [
                    {
                        label: "«El archivo decía que la Tierra lleva 180 años en silencio.»",
                        onPick: () => { addInstability(save, 14); onInstability?.(14); },
                        lines: [
                            { speaker: "SAPHYNIEL", portrait: "shocked", text: "...Es un error de sincronización de reloj. Te ordené purgar el sector, no leer basura vieja." },
                            { speaker: "SAPHYNIEL", portrait: "sad", text: "Por favor... no sigas rompiendo paredes." }
                        ]
                    },
                    {
                        label: "«Recibido. Solo recogí las Semillas de su interior.»",
                        replyPortrait: "neutral",
                        reply: "Entonces quédate con las Semillas y deja los archivos intactos la próxima vez."
                    }
                ]
            }
        ]
    },
    {
        id: "react_lamps_broken",
        channel: CHANNELS.REACTION,
        once: true,
        meta: "EVENTO // ALUMBRADO",
        when: ({ save }) => (save.stats?.lampsBroken || 0) >= 6 && !save.stats?.lampsCommented,
        onConsume: ({ save }) => { save.stats.lampsCommented = true; },
        lines: ({ save }) => {
            const warm = (save.affinity || 0) >= 2;
            return [
                {
                    speaker: "SAPHYNIEL",
                    portrait: warm ? "smug" : "neutral",
                    meta: `EVENTO // ALUMBRADO (${save.stats?.lampsBroken || 0})`,
                    voiceSrc: warm ? "assets/audio/voice/story/ev_lamps_warm.mp3" : "assets/audio/voice/story/ev_lamps_cold.mp3",
                    voiceDurationSec: warm ? 7.39 : 6.83,
                    voiceVol: 1.12,
                    radioStatic: false,
                    text: warm
                        ? "He contado demasiados faros rotos en las grabaciones. ¿Tienes algo personal contra el alumbrado del Relicario?"
                        : "Registro de mantenimiento: destruiste varios faros del Búnker. No tenemos repuestos infinitos.",
                    choices: [
                        {
                            label: "«Fueron daños colaterales de la purga.»",
                            replyPortrait: warm ? "smug" : "neutral",
                            reply: warm
                                ? "Claro, «daños colaterales». Cuando te quedes completamente a oscuras no vengas a pedir focos."
                                : "Procura mejorar tu puntería. Luchar a ciegas reduce tu supervivencia."
                        },
                        {
                            label: "«Con mi linterna basta.»",
                            replyPortrait: warm ? "happy" : "neutral",
                            reply: warm
                                ? "Qué seguro de ti mismo... admito que se ve dramático desde mi monitor."
                                : "Anotado. Sigue con tu turno."
                        }
                    ]
                }
            ];
        }
    },
    {
        id: "react_title_easter_egg",
        channel: CHANNELS.REACTION,
        once: true,
        meta: "ANOMALÍA // INTERFAZ",
        when: ({ save }) => Boolean(save.titleSecretFound && !save.stats?.titleEggCommented),
        onConsume: ({ save }) => { save.stats.titleEggCommented = true; },
        lines: ({ save, onInstability }) => [
            {
                speaker: "SAPHYNIEL",
                portrait: "serious",
                voiceSrc: "assets/audio/voice/story/ev_title_egg.mp3",
                voiceDurationSec: 6.90,
                voiceVol: 1.12,
                radioStatic: false,
                text: "...Tu módulo de enlace registró una manipulación rara en el código de identificación del sistema antes de conectar.",
                choices: [
                    {
                        label: "««APHYN LIES» forma tu nombre al reordenarlo.»",
                        onPick: () => { addInstability(save, 18); onInstability?.(18); },
                        lines: [
                            { speaker: "SAPHYNIEL", portrait: "shocked", text: "...Silencio. Eso es solo una coincidencia de nomenclatura del protocolo." },
                            { speaker: "SAPHYNIEL", portrait: "sad", text: "No te acerques a esa puerta de memoria todavía, piloto." }
                        ]
                    },
                    {
                        label: "«Error de entrada. Ignorar.»",
                        replyPortrait: "neutral",
                        reply: "Bien. Mantén tu atención en el Búnker."
                    }
                ]
            }
        ]
    },
    {
        id: "react_camera_easter_egg",
        channel: CHANNELS.REACTION,
        once: true,
        meta: "EVENTO // ÓPTICA",
        when: ({ save }) => Boolean(save.stats?.saphyCameraEgg && !save.stats?.cameraEggCommented),
        onConsume: ({ save }) => { save.stats.cameraEggCommented = true; },
        lines: [
            {
                speaker: "SAPHYNIEL",
                portrait: "deadpan",
                voiceSrc: "assets/audio/voice/story/ev_cam_egg.mp3",
                voiceDurationSec: 8.08,
                voiceVol: 1.12,
                radioStatic: false,
                text: "La próxima vez que toques el lente óptico del enlace seis veces seguidas, voy a silenciar tu canal de retorno un minuto.",
                choices: [
                    {
                        label: "«Admito que me tomó por sorpresa.»",
                        replyPortrait: "smug",
                        reply: "Al menos aprendiste a respetar el equipo del Relicario."
                    },
                    {
                        label: "«Solo estaba probando los sensores.»",
                        replyPortrait: "deadpan",
                        reply: "Los sensores están bien. Vuelve al Búnker cuando estés listo."
                    }
                ]
            }
        ]
    },
    {
        id: "react_first_synergy_build",
        channel: CHANNELS.REACTION,
        once: true,
        meta: "EVENTO // CALIBRACIÓN AVANZADA",
        when: ({ save }) => (save.stats?.synergiesForged || 0) >= 1,
        lines: ({ save, onInstability }) => {
            const aff = save?.affinity || 0;
            const warm = aff >= 2;
            const close = aff >= 4;
            return [
                {
                    speaker: "SAPHYNIEL",
                    portrait: close ? "excited" : (warm ? "smug" : "serious"),
                    voiceSrc: close ? "assets/audio/voice/story/ev_synergy_close.mp3" : (warm ? "assets/audio/voice/story/ev_synergy_warm.mp3" : "assets/audio/voice/story/ev_synergy_cold.mp3"),
                    voiceDurationSec: close ? 10.20 : (warm ? 8.22 : 9.21),
                    voiceVol: 1.12,
                    radioStatic: false,
                    text: close
                        ? "¡Vi ese pico de resonancia desde mi consola! Fundiste módulos incompatibles en una mejora superior... hasta a mí me costaría calcular algo así."
                        : (warm
                            ? "Mi escáner acaba de registrar una fusión de módulos poco ortodoxa en tu chasis. Nada mal para improvisar en mitad del Búnker."
                            : "Telemetría registrada: tu unidad forjó una calibración avanzada combinando módulos de combate. El consumo energético se mantiene dentro del margen."),
                    choices: [
                        {
                            label: "«La combinación respondió bien bajo fuego.»",
                            replyPortrait: close ? "happy" : (warm ? "smug" : "neutral"),
                            reply: close
                                ? "Se nota en tus tiempos de sala. Cuando encuentres más piezas compatibles, no dudes en exprimirlas."
                                : (warm
                                    ? "Claro, sobre todo cuando no te lanzas de cabeza contra los proyectiles."
                                    : "Anotado. Sigue priorizando configuraciones estables.")
                        },
                        {
                            label: "«¿No figuraba esa sinergia en el manual del Relicario?»",
                            onPick: () => { addInstability(save, 6); onInstability?.(6); },
                            replyPortrait: warm ? "confused" : "serious",
                            reply: warm
                                ? "El manual oficial es bastante aburrido, la verdad. Digamos que... improvisar siempre estuvo permitido si sobrevives."
                                : "Los manuales contemplan variantes básicas. Tu capacidad de adaptación excede el protocolo estándar."
                        }
                    ]
                }
            ];
        }
    },
    {
        id: "react_rare_flower_harvest",
        channel: CHANNELS.REACTION,
        once: true,
        meta: "EVENTO // BOTÁNICA RARA",
        when: ({ save }) => (save.stats?.rareHarvests || 0) >= 1,
        lines: ({ save, onInstability }) => {
            const aff = save?.affinity || 0;
            const warm = aff >= 2;
            const close = aff >= 4;
            return [
                {
                    speaker: "SAPHYNIEL",
                    portrait: close ? "happy" : (warm ? "surprised" : "neutral"),
                    voiceSrc: close ? "assets/audio/voice/story/ev_rare_flower_close.mp3" : (warm ? "assets/audio/voice/story/ev_rare_flower_warm.mp3" : "assets/audio/voice/story/ev_rare_flower_cold.mp3"),
                    voiceDurationSec: close ? 10.65 : (warm ? 9.35 : 10.35),
                    voiceVol: 1.12,
                    radioStatic: false,
                    text: close
                        ? "Los sensores del Invernadero brillaron distinto hace un momento... ¡cosechaste una flor Aurora o Eclipse! Ese tono azul y dorado se ve precioso en la cúpula."
                        : (warm
                            ? "Vaya, esa maceta acaba de dar una variedad rara del Búnker. No sabía que aún quedaran brotes de espectro Aurora o Eclipse viables."
                            : "Registro botánico del Invernadero: cosechada cepa de alto rendimiento (Aurora/Eclipse). Su densidad energética duplica la variante lunar común."),
                    choices: [
                        {
                            label: "«Seguiré cultivando todas las cepas raras que encuentre.»",
                            replyPortrait: close ? "excited" : (warm ? "happy" : "neutral"),
                            reply: close
                                ? "¡Por favor! Prometo no mirar demasiado... bueno, un poco sí, hacen que este lugar se sienta más vivo."
                                : (warm
                                    ? "Buena idea. Si las riegas bien, tendrás Flores de sobra para la Armería."
                                    : "Eficiente. Su rendimiento acelera el mantenimiento del Refugio.")
                        },
                        {
                            label: "«¿Cómo sobrevivieron semillas así bajo el Búnker?»",
                            onPick: () => { addInstability(save, 6); onInstability?.(6); },
                            replyPortrait: warm ? "sad" : "serious",
                            reply: warm
                                ? "Supongo que la vida lunar es más terca de lo que parece... incluso entre tanta piedra y silencio."
                                : "Quedaron aisladas en cámaras subterráneas húmedas. No hay anomalía que reportar."
                        }
                    ]
                }
            ];
        }
    },
    {
        id: "react_descent_pact_active",
        channel: CHANNELS.REACTION,
        once: true,
        meta: "EVENTO // PACTOS DE DESCENSO",
        when: ({ save }) => isPactsUnlocked(save) && (save.activePacts?.length || 0) >= 1,
        lines: ({ save, onInstability }) => {
            const aff = save?.affinity || 0;
            const warm = aff >= 2;
            const close = aff >= 4;
            const count = save?.activePacts?.length || 1;
            return [
                {
                    speaker: "SAPHYNIEL",
                    portrait: close ? "worried" : (warm ? "surprised" : "serious"),
                    meta: `EVENTO // PACTOS (${count})`,
                    voiceSrc: close ? "assets/audio/voice/story/ev_pact_close.mp3" : (warm ? "assets/audio/voice/story/ev_pact_warm.mp3" : "assets/audio/voice/story/ev_pact_cold.mp3"),
                    voiceDurationSec: close ? 9.40 : (warm ? 9.32 : 9.00),
                    voiceVol: 1.12,
                    radioStatic: false,
                    text: close
                        ? "Acabo de ver las lecturas del Altar de Pactos... activaste modificadores de descenso. Ya es bastante duro abajo sin ponerte más peso encima, ¿sabes?"
                        : (warm
                            ? "¿Así que ya tocaste el Altar de Pactos? Activar modificadores de calor sube las recompensas, sí... pero no me hagas recoger tus restos."
                            : "Alerta de protocolo: el Altar de Pactos registra actividad en tu descenso. La resistencia hostil y el retorno de recursos escalarán en proporción."),
                    choices: [
                        {
                            label: "«Vale la pena el riesgo por más Oro y Flores.»",
                            replyPortrait: close ? "smug" : (warm ? "smug" : "neutral"),
                            reply: close
                                ? "Qué terco eres... está bien, si vuelves entero con ese botín, prometo no regañarte tanto."
                                : (warm
                                    ? "Ambición pura. Al menos asegúrate de calibrar bien tus módulos antes de bajar."
                                    : "Anotado. El margen de error se reduce; mantén la disciplina táctica.")
                        },
                        {
                            label: "«¿Quién instaló ese obelisco en el Salón Central?»",
                            onPick: () => { addInstability(save, 6); onInstability?.(6); },
                            replyPortrait: close ? "serious" : (warm ? "confused" : "serious"),
                            reply: close
                                ? "Es un regulador antiguo del Relicario para turnos de alto riesgo. Mejor no buscarle más lecturas de las que tiene."
                                : (warm
                                    ? "Estaba en reserva desde la primera activación de la base. Solo responde cuando un piloto demuestra que puede volver."
                                    : "Módulo de escalado del Relicario. Se desbloquea únicamente tras completar un ciclo de purga.")
                        }
                    ]
                }
            ];
        }
    },
    {
        id: "react_breach_mastery",
        channel: CHANNELS.REACTION,
        once: true,
        meta: "EVENTO // BRECHA DE VUELO",
        when: ({ save }) => (save.stats?.minigamesCleared || 0) >= 1,
        lines: ({ save, onInstability }) => {
            const aff = save?.affinity || 0;
            const warm = aff >= 2;
            const close = aff >= 4;
            return [
                {
                    speaker: "SAPHYNIEL",
                    portrait: close ? "excited" : (warm ? "smug" : "neutral"),
                    voiceSrc: close ? "assets/audio/voice/story/ev_breach_close.mp3" : (warm ? "assets/audio/voice/story/ev_breach_warm.mp3" : "assets/audio/voice/story/ev_breach_cold.mp3"),
                    voiceDurationSec: close ? 9.90 : (warm ? 7.09 : 7.96),
                    voiceVol: 1.12,
                    radioStatic: false,
                    text: close
                        ? "¡Estuve aguantando la respiración mientras cruzabas esa Brecha de Vuelo! Esquivaste los pilares y recogiste los orbes como si llevaras alas de verdad."
                        : (warm
                            ? "Nada mal en esa Brecha de Vuelo entre sectores. Muchos drones de prueba se habrían estrellado contra el primer pilar."
                            : "Telemetría de tránsito confirmada: superaste una Brecha de Vuelo entre sectores y aseguraste orbes de datos adicionales."),
                    choices: [
                        {
                            label: "«Romper los pilares abrió paso limpio.»",
                            replyPortrait: close ? "happy" : (warm ? "happy" : "neutral"),
                            reply: close
                                ? "Sí, vi las chispas desde el monitor. Si vuelves a encontrar una brecha sin recibir golpes, el premio será aún mejor."
                                : (warm
                                    ? "Buena lectura del túnel. Aprovecha esos atajos para juntar Oro y Flores sin gastar de más."
                                    : "Procedimiento válido. Destruir compuertas obstruidas reduce el riesgo de colisión.")
                        },
                        {
                            label: "«¿Qué eran exactamente esos corredores entre zonas?»",
                            onPick: () => { addInstability(save, 6); onInstability?.(6); },
                            replyPortrait: warm ? "serious" : "neutral",
                            reply: warm
                                ? "Conductos de enlace entre cámaras profundas. Cuando la señal tiembla, tu nave queda atrapada un instante en el tránsito."
                                : "Rutas de transición entre sectores del Búnker. No presentan anomalías críticas si mantienes el rumbo."
                        }
                    ]
                }
            ];
        }
    }
];
