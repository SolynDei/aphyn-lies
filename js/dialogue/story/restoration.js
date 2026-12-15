// CHANNEL 1 — REFUGIO RESTORATION & CINEMATIC POWER AWAKENING QUESTLINE
// Order-independent comms restoration (TV LEDs -> Video, Mic -> 2-Way Voice) + Mandatory Power Cable -> Pasillo Locator!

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

// Cinematic Awakening on Attempt 2+: Audio-only static signal + Camera Pan to West Monitoring Room!
export function getSaphyPowerWakeupDialogue(onPanToMonitoring, onPanBack) {
    return [
        {
            speaker: "???",
            portrait: "audio_only",
            meta: "SEÑAL ENTRANTE // SOLO AUDIO",
            text: "*kzzzt...* ¿Hola? ¿Me copias? Unidad... por fin logré desviar energía auxiliar al Salón Central."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "audio_only",
            meta: "SAPHYNIEL // SOLO AUDIO",
            text: "Soy Saphyniel, operadora del Relicario. La señal de video y el canal de retorno están muertos, así que por ahora solo puedes escucharme."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "audio_only",
            text: "Ven por aquí... acércate a la sala de monitoreo que está al oeste. Necesito que revises la consola principal cuanto antes.",
            onShow: () => onPanToMonitoring?.()
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "audio_only",
            text: "La energía sigue inestable y la escotilla acaba de reactivarse a media potencia. Acércate al monitor del oeste para recibir instrucciones.",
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
        ? "Aún no tengo video ni micrófono de retorno, así que solo puedes escucharme. Para restablecer la energía completa del Relicario necesito tres componentes:"
        : (hasVideo && !hasMic
            ? "Al menos el video del monitor ya funciona... pero sin el micrófono de la Zona de Descanso no puedo escucharte responder."
            : "Ya puedo escucharte gracias al micrófono, pero el monitor sigue a oscuras sin las piezas LED.");

    const lines = [
        {
            speaker: "SAPHYNIEL",
            portrait: portrait("serious"),
            meta: hasVideo ? "MONITOREO // RESTAURACIÓN" : "SOLO AUDIO // RESTAURACIÓN",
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
            text: "La compuerta de la Zona de Descanso al sur sigue cerrada. Esa no requiere Flores; déjame liberar su cierre magnético ahora mismo...",
            onShow: () => onPanToLoungeDoor?.()
        });
        lines.push({
            speaker: "SAPHYNIEL",
            portrait: portrait("serious"),
            text: "Listo, la compuerta sur ya está abierta. Entra por allí para recoger el micrófono cuando puedas.",
            onShow: () => onPanBack?.()
        });
    } else if (hasMic) {
        // Player can talk back once Microphone is installed, even if TV isn't repaired yet!
        lines[lines.length - 1].choices = [
            {
                label: "«Recibido. Iré por los componentes que faltan.»",
                replyPortrait: portrait("neutral"),
                reply: "Bien. En cuanto tengamos la energía con cable y las comunicaciones listas, podré coordinarte también en los pasillos del Búnker."
            },
            {
                label: "«¿Por qué es indispensable el cable de energía?»",
                replyPortrait: portrait("serious"),
                reply: "La energía auxiliar apenas sostiene las luces. Sin ese cable del primer pasillo no puedo calibrar la consola ni estabilizar las compuertas."
            }
        ];
    } else {
        lines.push({
            speaker: "SAPHYNIEL",
            portrait: portrait("neutral"),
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
            text: "Cable de energía conectado... ¡Por fin! Los generadores del Refugio y las cámaras de vigilancia acaban de estabilizarse al cien por ciento."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: p === "audio_only" ? "audio_only" : "serious",
            text: "A partir de ahora la estación tiene potencia estable. Completa lo que falte de video o micrófono para abrir el enlace completo."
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
            text: "*fzzzt...* ¿Ya dio imagen el panel LED? ...Bien, al fin puedes verme en el monitor y no solo escuchar estática."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "neutral",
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
            text: "Probando canal de retorno... Sí, ahora te recibo con claridad, unidad.",
            choices: [
                {
                    label: "«Prueba de enlace confirmada. Te escucho.»",
                    replyPortrait: p("neutral"),
                    reply: "Perfecto. Ya puedes responderme y entregarme consultas directamente desde la consola."
                },
                {
                    label: "«Por fin puedo hacer preguntas.»",
                    replyPortrait: p("neutral"),
                    reply: "No te emociones demasiado; sigue siendo un canal operativo, no una cafetería."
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
            text: "Energía al máximo, panel LED operativo y canal de voz estable. Hiciste un trabajo sorprendentemente limpio para ser una unidad recién activada."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "serious",
            text: "Toma esto por la escotilla: un Localizador de Nivel. Sin él, yo no puedo rastrear en qué habitación segura o de tienda te encuentras allá abajo."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "neutral",
            text: "A partir de tu próximo descenso, nos encontraremos en persona en las habitaciones de tienda de cada nivel para supervisar la purga.",
            choices: [
                {
                    label: "«Localizador recibido. Iniciando protocolo completo.»",
                    replyPortrait: "neutral",
                    reply: "Correcto. Ahora sí comienza tu verdadero turno en el Relicario, unidad."
                },
                {
                    label: "«¿Nos veremos en persona allá abajo?»",
                    replyPortrait: "serious",
                    reply: "Fuera de los sellos del Refugio no hay barreras que me detengan. Procura llegar entero hasta el primer pasillo."
                }
            ]
        }
    ];
}
