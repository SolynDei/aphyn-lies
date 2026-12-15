// CHANNEL 2 — GAMEPLAY REACTION EVENTS: WORLD INTERACTIONS & SECRETS

import { CHANNELS } from "../narrative-engine.js";
import { addInstability } from "../../core/save.js";

export const WORLD_REACTION_EVENTS = [
    {
        id: "react_secret_wall_breach",
        channel: CHANNELS.REACTION,
        once: true,
        meta: "EVENTO // MURO SECRETO",
        when: ({ save }) => (save.stats?.secretsBroken || 0) >= 1 && !save.stats?.secretWallCommented,
        onConsume: ({ save }) => { save.stats.secretWallCommented = true; },
        lines: ({ save, onInstability }) => [
            { speaker: "SAPHYNIEL", portrait: "worried", text: "Vi en las cámaras que abriste uno de los muros sellados del Búnker. Esas cámaras están fuera de tu ruta de purga." },
            {
                speaker: "SAPHYNIEL",
                portrait: "serious",
                text: "Los archivos que quedaron ahí dentro llevan siglos corrompidos. No le des crédito a registros obsoletos.",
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
                        replyPortrait: "deadpan",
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
                    portrait: warm ? "smug" : "deadpan",
                    text: warm
                        ? `He contado ${save.stats.lampsBroken} faros rotos en las grabaciones. ¿Tienes algo personal contra el alumbrado del Relicario?`
                        : `Registro de mantenimiento: destruiste ${save.stats.lampsBroken} faros del Búnker. No tenemos repuestos infinitos.`,
                    choices: [
                        {
                            label: "«Fueron daños colaterales de la purga.»",
                            replyPortrait: warm ? "smug" : "deadpan",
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
                        replyPortrait: "deadpan",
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
                portrait: "angry",
                text: "Una cosa más: la próxima vez que toques el lente óptico del enlace seis veces seguidas, voy a desactivar el estabilizador de verdad.",
                choices: [
                    {
                        label: "«Admito que me tomó por sorpresa.»",
                        replyPortrait: "smug",
                        reply: "Al menos aprendiste a respetar el equipo del Relicario."
                    },
                    {
                        label: "«Solo estaba probando los sensores.»",
                        replyPortrait: "flustered",
                        reply: "¡Qué sensor ni qué nada! Vuelve al Búnker."
                    }
                ]
            }
        ]
    }
];
