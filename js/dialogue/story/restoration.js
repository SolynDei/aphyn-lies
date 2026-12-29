// CHANNEL 1 — REFUGIO RESTORATION & CINEMATIC POWER AWAKENING QUESTLINE
// Order-independent comms restoration (TV LEDs -> Video, Mic -> 2-Way Voice) + Mandatory Power Cable -> Pasillo Locator!
// Canonical Saphyniel voice direction: calm, serene, soft, unhurried — even when opening the station.

export const REFUGIO_VOICES = {
    attempt1Echo: "assets/audio/voice/prologue/attempt1_echo.mp3",
    monitoringWakeup: "assets/audio/voice/prologue/monitoring_wakeup_calm.mp3"
};

export const ATTEMPT1_ECHO_TEXT = "«…Un descenso más. Ya casi abro el canal.»";

export function getEscotillaUnpoweredCuriosity() {
    return [
        {
            speaker: "OBSERVACIÓN",
            portrait: "none",
            meta: "OBSERVACIÓN // ESCOTILLA SELLADA",
            text: "Una pequeña compuerta metálica incrustada en la pared oeste del Área de Monitoreo. Tiene una ranura estrecha junto a un lector óptico completamente apagado."
        },
        {
            speaker: "OBSERVACIÓN",
            portrait: "none",
            text: "Sin energía en la estación, el mecanismo permanece inmóvil y silencioso."
        }
    ];
}

// Cinematic Awakening on Attempt 2+ (or defeating Zona 1 boss):
// Serene audio-only signal + West Monitoring Door unlocks + live Camera Pan into the room!
export function getSaphyPowerWakeupDialogue(onPanToMonitoring, onPanBack) {
    return [
        {
            speaker: "???",
            portrait: "audio_only",
            silhouettePortrait: "neutral",
            radioLabel: "SIN SEÑAL DE VIDEO",
            meta: "SEÑAL ENTRANTE // SOLO AUDIO",
            voiceSrc: REFUGIO_VOICES.monitoringWakeup,
            voiceLock: true,
            voiceVol: 1.15,
            voiceDurationSec: 5.87,
            voiceSegments: [
                { t: 0.00, end: 2.05, text: "Ya logré abrir la compuerta oeste." },
                { t: 2.15, end: 3.65, text: " Acércate a la consola." },
                { t: 3.75, end: 5.78, text: " Quiero hablar contigo con calma." }
            ],
            text: "Ya logré abrir la compuerta oeste. Acércate a la consola. Quiero hablar contigo con calma.",
            onShow: () => onPanToMonitoring?.()
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "audio_only",
            silhouettePortrait: "neutral",
            meta: "SAPHYNIEL // SOLO AUDIO",
            voiceSrc: "assets/audio/voice/story/rest_wakeup_intro_a.mp3",
            voiceDurationSec: 10.44,
            voiceVol: 1.12,
            voiceLock: true,
            radioStatic: false,
            text: "Soy Saphyniel, operadora de la Base Lunar Relicario. Te vi bajar dos veces y volver de entre los restos… ya desvié energía auxiliar suficiente para sostener este salón."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "audio_only",
            silhouettePortrait: "serious",
            voiceSrc: "assets/audio/voice/story/rest_wakeup_intro_b.mp3",
            voiceDurationSec: 10.30,
            voiceVol: 1.12,
            voiceLock: true,
            radioStatic: false,
            text: "No tienes que memorizarlo todo ahora. Arriba dejé el registro de piezas pendientes; cuando te acerques a la consola del oeste te explico con calma cómo devolverle la luz a la estación.",
            onShow: () => onPanBack?.()
        }
    ];
}

// Dynamic Monitoring Console Dialogue (before full restoration is complete — adapts to whatever you already repaired!)
export function getMonitoringBriefingDialogue(save, callbacks = {}) {
    const { onPanToLoungeDoor = null, onPanBack = null } = callbacks;
    const q = save.refugioQuest || {};
    const hasVideo = Boolean(q.tvRepaired);
    const hasMic = Boolean(q.micInstalled);
    const portrait = (expr) => (hasVideo ? expr : "audio_only");

    const missing = [];
    if (!q.cableInstalled) {
        missing.push(q.cableFound
            ? "Instalar el Cable de Energía (ya lo llevas contigo)"
            : "Cable de Energía (indispensable — quedó en la Habitación de Inicio de la Zona 1)");
    }
    if (!q.tvRepaired) {
        missing.push(`Partes de Monitor LED (${q.ledParts || 0}/3 — caen fácilmente de enemigos al limpiar salas)`);
    }
    if (!q.micInstalled) {
        missing.push(q.micFound
            ? "Instalar el Micrófono de Enlace (ya lo llevas contigo)"
            : "Micrófono de Enlace (búscalo en la Zona de Descanso al sur del Refugio)");
    }

    const intro = !hasVideo && !hasMic
        ? "Qué bueno que bajaste hasta aquí. Los sellos del Relicario me impiden cruzar este umbral, y sin video ni micrófono apenas alcanzas a oírme. Si quieres que volvamos a hablar bien —y no dejar a la estación en penumbra— necesitamos tres piezas:"
        : (hasVideo && !hasMic
            ? "Ya al menos tengo imagen de nuevo… se siente menos vacío este lado del cristal. Todavía nos falta el micrófono de la Zona de Descanso para que pueda escucharte."
            : "Ya recibo tu voz con claridad, aunque el panel siga a oscuras sin las piezas LED. No falta mucho.");

    const lines = [
        {
            speaker: "SAPHYNIEL",
            portrait: portrait("serious"),
            meta: hasVideo ? "MONITOREO // RESTAURACIÓN" : "SOLO AUDIO // RESTAURACIÓN",
            ...(hasVideo && !hasMic ? {
                voiceSrc: "assets/audio/voice/story/rest_briefing_video_only.mp3",
                voiceDurationSec: 9.48,
                voiceVol: 1.12,
                radioStatic: false
            } : (!hasVideo && hasMic ? {
                voiceSrc: "assets/audio/voice/story/rest_briefing_mic_only.mp3",
                voiceDurationSec: 6.21,
                voiceVol: 1.12,
                radioStatic: false
            } : (!hasVideo && !hasMic ? {
                voiceSrc: "assets/audio/voice/story/rest_briefing_none.mp3",
                voiceDurationSec: 15.08,
                voiceVol: 1.12,
                radioStatic: false
            } : {}))),
            text: intro
        },
        {
            speaker: "SAPHYNIEL",
            portrait: portrait("neutral"),
            text: `Pendiente: ${missing.join(" · ")}.`
        }
    ];

    // If the South Resting Lounge is still sealed, Saphyniel opens it remotely in a live camera pan!
    if (!save.unlockedLounge) {
        lines.push({
            speaker: "SAPHYNIEL",
            portrait: portrait("neutral"),
            meta: "COMPUERTA SUR // DESBLOQUEO REMOTO",
            voiceSrc: "assets/audio/voice/story/rest_lounge_door_1.mp3",
            voiceDurationSec: 8.14,
            voiceVol: 1.12,
            radioStatic: false,
            text: "La compuerta de la Zona de Descanso al sur sigue cerrada. Esa no requiere Flores; déjame liberar su cierre magnético ahora mismo...",
            onShow: () => onPanToLoungeDoor?.()
        });
        lines.push({
            speaker: "SAPHYNIEL",
            portrait: portrait("serious"),
            voiceSrc: "assets/audio/voice/story/rest_lounge_door_2.mp3",
            voiceDurationSec: 5.81,
            voiceVol: 1.12,
            radioStatic: false,
            text: "Listo, la compuerta sur ya está abierta. Entra por allí para recoger el micrófono cuando puedas.",
            onShow: () => onPanBack?.()
        });
    } else if (hasMic) {
        // Player can talk back once Microphone is installed, even if TV isn't repaired yet!
        lines[lines.length - 1].choices = [
            {
                label: "«Recibido. Iré por los componentes que faltan.»",
                lines: [
                    { speaker: "SAPHYNIEL", portrait: portrait("neutral"), voiceSrc: "assets/audio/voice/story/rest_brief_r1.mp3", voiceDurationSec: 7.43, voiceVol: 1.12, radioStatic: false, text: "Bien. En cuanto tengamos la energía con cable y las comunicaciones listas, podré coordinarte también en los pasillos del Búnker." }
                ]
            },
            {
                label: "«Escuché tu voz antes de llegar aquí... incluso al abrirse mi cápsula.»",
                lines: [
                    { speaker: "SAPHYNIEL", portrait: portrait("serious"), voiceSrc: "assets/audio/voice/story/rest_brief_r2.mp3", voiceDurationSec: 5.76, voiceVol: 1.12, radioStatic: false, text: "...Interferencia residual del enlace. No confundas un eco de la estación con una conversación." }
                ]
            },
            {
                label: "«¿Por qué se giraron las cuatro cámaras hacia mí?»",
                lines: [
                    { speaker: "SAPHYNIEL", portrait: portrait("serious"), voiceSrc: "assets/audio/voice/story/rest_brief_r3.mp3", voiceDurationSec: 4.26, voiceVol: 1.12, radioStatic: false, text: "Costumbre de turno. Nada se mueve aquí adentro sin vigilancia." }
                ]
            }
        ];
    } else {
        lines.push({
            speaker: "SAPHYNIEL",
            portrait: portrait("neutral"),
            voiceSrc: "assets/audio/voice/story/rest_lounge_idle_hint.mp3",
            voiceDurationSec: 11.41,
            voiceVol: 1.12,
            radioStatic: false,
            text: "Mientras tanto, la Escotilla de Flores ya funciona para reforzar tu chasis. El orden en que repares el monitor o el micrófono no importa, pero el cable de energía es indispensable."
        });
    }
    return lines;
}

export function getCableInstalledDialogue(save) {
    const p = save.refugioQuest?.tvRepaired ? "neutral" : "audio_only";
    return [
        {
            speaker: "SAPHYNIEL",
            portrait: p,
            meta: "ENERGÍA // RESTABLECIDA AL 100%",
            voiceSrc: "assets/audio/voice/story/rest_cable_ok.mp3",
            voiceDurationSec: 15.61,
            voiceVol: 1.12,
            radioStatic: false,
            voiceReplaceSegments: true,
            voiceSegments: [
                { t: 0.00, end: 8.29, text: "Cable de energía conectado... ¡Por fin! Los generadores del Refugio y las cámaras de vigilancia acaban de estabilizarse al cien por ciento." },
                { t: 8.43, end: 15.53, text: "A partir de ahora la estación tiene potencia estable. Completa lo que falte de video o micrófono para abrir el enlace completo." }
            ],
            text: "Cable de energía conectado... ¡Por fin! Los generadores del Refugio y las cámaras de vigilancia acaban de estabilizarse al cien por ciento."
        }
    ];
}

export function getTvRepairedDialogue(save) {
    const hasMic = Boolean(save.refugioQuest?.micInstalled);
    return [
        {
            speaker: "SAPHYNIEL",
            portrait: "surprised",
            meta: "MONITOR LED // VIDEO EN LÍNEA",
            voiceSrc: "assets/audio/voice/story/rest_tv_ok.mp3",
            voiceDurationSec: 6.54,
            voiceVol: 1.12,
            radioStatic: false,
            text: "*fzzzt...* ¿Ya dio imagen el panel LED? ...Bien, al fin puedes verme en el monitor y no solo escuchar estática."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "neutral",
            voiceSrc: hasMic
                ? "assets/audio/voice/story/rest_tv_ok_2_mic.mp3"
                : "assets/audio/voice/story/rest_tv_ok_2_nomic.mp3",
            voiceDurationSec: hasMic ? 4.91 : 4.97,
            voiceVol: 1.12,
            radioStatic: false,
            text: hasMic
                ? "Video y micrófono operativos. Ya no tenemos excusas técnicas para fallar."
                : "Todavía falta el micrófono de la Zona de Descanso si quieres que pueda escucharte responder."
        }
    ];
}

export function getMicInstalledDialogue(save) {
    const hasVideo = Boolean(save.refugioQuest?.tvRepaired);
    const p = (expr) => (hasVideo ? expr : "audio_only");
    return [
        {
            speaker: "SAPHYNIEL",
            portrait: p("surprised"),
            meta: "MICRÓFONO // AUDIO BIDIRECCIONAL",
            voiceSrc: "assets/audio/voice/story/rest_mic_ok.mp3",
            voiceDurationSec: 4.99,
            voiceVol: 1.12,
            radioStatic: false,
            text: "Probando canal de retorno... Sí, ahora te recibo con claridad, unidad.",
            choices: [
                {
                    label: "«Prueba de enlace confirmada. Te escucho.»",
                    lines: [
                        { speaker: "SAPHYNIEL", portrait: p("neutral"), voiceSrc: "assets/audio/voice/story/rest_mic_r1.mp3", voiceDurationSec: 5.23, voiceVol: 1.12, radioStatic: false, text: "Perfecto. Ya puedes responderme y entregarme consultas directamente desde la consola." }
                    ]
                },
                {
                    label: "«Por fin puedo hacer preguntas.»",
                    lines: [
                        { speaker: "SAPHYNIEL", portrait: p("neutral"), voiceSrc: "assets/audio/voice/story/rest_mic_r2.mp3", voiceDurationSec: 5.05, voiceVol: 1.12, radioStatic: false, text: "No te emociones demasiado; sigue siendo un canal operativo, no una cafetería." }
                    ]
                }
            ]
        }
    ];
}

// Grand Completion Scene (ALL 3: Cable + TV + Mic repaired!) -> Saphy grants the Pasillo Locator!
export function getLocatorGrantedDialogue() {
    return [
        {
            speaker: "SAPHYNIEL",
            portrait: "neutral",
            meta: "RESTAURACIÓN COMPLETA // LOCALIZADOR",
            voiceSrc: "assets/audio/voice/story/rest_locator.mp3",
            voiceDurationSec: 25.28,
            voiceVol: 1.12,
            radioStatic: false,
            voiceReplaceSegments: true,
            voiceSegments: [
                { t: 0.00,  end: 9.24,  portrait: "neutral", text: "Energía al máximo, panel LED operativo y canal de voz estable. Hiciste un trabajo sorprendentemente limpio para ser una unidad recién activada." },
                { t: 9.48, end: 17.93, portrait: "serious", text: "Toma esto por la escotilla: un Localizador de Nivel. Sin él, yo no puedo rastrear en qué habitación segura o de tienda te encuentras allá abajo." },
                { t: 18.25, end: 25.20, portrait: "neutral", text: "A partir de tu próximo descenso, nos encontraremos en persona en las habitaciones de tienda de cada nivel para supervisar la purga." }
            ],
            text: "Energía al máximo, panel LED operativo y canal de voz estable.",
            choices: [
                {
                    label: "«Localizador recibido. Iniciando protocolo completo.»",
                    lines: [
                        { speaker: "SAPHYNIEL", portrait: "neutral", voiceSrc: "assets/audio/voice/story/rest_loc_r1.mp3", voiceDurationSec: 4.90, voiceVol: 1.12, radioStatic: false, text: "Correcto. Ahora sí comienza tu verdadero turno en el Relicario, unidad." }
                    ]
                },
                {
                    label: "«¿Nos veremos en persona allá abajo?»",
                    lines: [
                        { speaker: "SAPHYNIEL", portrait: "serious", voiceSrc: "assets/audio/voice/story/rest_loc_r2.mp3", voiceDurationSec: 6.30, voiceVol: 1.12, radioStatic: false, text: "Fuera de los sellos del Refugio no hay barreras que me detengan. Procura llegar entero hasta el primer pasillo." }
                    ]
                }
            ]
        }
    ];
}
