// CHANNEL 1 — PROLOGUE PARTE 2 SCRIPTS (Almacén 00-B, Cuna M-01, Sector 1-1 & Refugio Lunar)
// Canonical Option B («El Eco» estilo Breath of the Wild):
// Saphyniel KNOWS you are waking down in 00-B (one of many attempts) and whispers through the frost.
// ZERO SPOILERS before the Refugio: never display Saphyniel, Aphyn or Deux in 00-B, M-01, 1-1 or the rescue!
// 100% DOM-free.

import { addInstability, persistSave } from "../../core/save.js";

// Easy-to-toggle canonical constants
export const PLAYER_POD_LABEL = "U-02";
export const USE_AMBIGUOUS_WAKE_ECHO = false; // false -> "«...Otra vez... despierta.»" | true -> "«...Despierta.»"

export const PROLOGUE_VOICES = {
    wakeupEcho: "assets/audio/voice/prologue/capsule_wakeup_echo.mp3",
    rescueSignal: "assets/audio/voice/prologue/rescue_signal.mp3",
    refugioFirstLine: "assets/audio/voice/prologue/refugio_first_line.mp3"
};

export function getVaultWakeEchoSubtitle() {
    return USE_AMBIGUOUS_WAKE_ECHO ? "«…Despierta.»" : "«…Otra vez… despierta.»";
}

// Optional 3rd-person OBSERVACIÓN logs in Almacén 00-B (zero portraits, non-blocking)
export function getVaultInspectionLines(stationId, closedSerials = ["#482", "#619", "#734", "#805"]) {
    const map = {
        vault_pod_02: [
            { speaker: "OBSERVACIÓN", portrait: "none", text: "Aún suelta vapor frío. El indicador exterior no marca fecha ni número de intento; solo tres guiones apagados." }
        ],
        vault_pod_00: [
            { speaker: "OBSERVACIÓN", portrait: "none", text: "Marco más grueso que los demás. Los seguros fueron forzados desde adentro... como si alguien no hubiera querido esperar a que abrieran." }
        ],
        vault_pod_01: [
            { speaker: "OBSERVACIÓN", portrait: "none", text: "Abierta hace mucho. El arnés interior está flojo y limpio de polvo reciente." }
        ],
        vault_pod_03: [
            { speaker: "OBSERVACIÓN", portrait: "none", text: "Tapa vencida, visor interno partido. Ninguna señal de extracción registrada." }
        ],
        vault_pod_04: [
            { speaker: "OBSERVACIÓN", portrait: "none", text: "Marcas leves de quemadura en la junta. Vacía desde antes de que empezara el silencio." }
        ],
        vault_closed_0: [
            { speaker: "OBSERVACIÓN", portrait: "none", text: `Sello activo (${closedSerials[0]}). Una muesca dorada recién pulida junto al pestillo. El cristal está demasiado empañado para ver qué hay dentro.` }
        ],
        vault_closed_1: [
            { speaker: "OBSERVACIÓN", portrait: "none", text: `CÁPSULA ${closedSerials[1]} // Cristal empañado. Lectura de energía en modo latente.` }
        ],
        vault_closed_2: [
            { speaker: "OBSERVACIÓN", portrait: "none", text: `CÁPSULA ${closedSerials[2]} // Cierre magnético intacto. Sin fecha de activación registrada.` }
        ],
        vault_closed_3: [
            { speaker: "OBSERVACIÓN", portrait: "none", text: `CÁPSULA ${closedSerials[3]} // Reserva silenciosa. Las luces de espera apenas parpadean.` }
        ],
        vault_wreck_assault: [
            { speaker: "OBSERVACIÓN", portrait: "none", text: "Restos de modelos distintos al tuyo. El blindaje está doblado en ángulos que no encajan con una caída." }
        ],
        vault_wreck_bastion: [
            { speaker: "OBSERVACIÓN", portrait: "none", text: "Restos de modelos distintos al tuyo. Su proyector frontal está agrietado y cubierto de escarcha." }
        ],
        vault_wreck_sniper: [
            { speaker: "OBSERVACIÓN", portrait: "none", text: "Restos de modelos distintos al tuyo. El riel está partido limpio por alta temperatura." }
        ],
        vault_wreck_pod: [
            { speaker: "OBSERVACIÓN", portrait: "none", text: "Restos de modelos distintos al tuyo. Una luz roja parpadea una vez cada pocos segundos sin emitir señal." }
        ],
        vault_wreck_blade: [
            { speaker: "OBSERVACIÓN", portrait: "none", text: "Restos de modelos distintos al tuyo. El blindaje está doblado en ángulos que no encajan con una caída." }
        ]
    };
    return map[stationId] || null;
}

export function getCradleObserveLine() {
    return [
        {
            speaker: "OBSERVACIÓN",
            portrait: "none",
            meta: "CUNA M-01 // EQUIPAMIENTO",
            text: "Cuna M-01. Módulo de pulso calibrado. Tu propulsor de Paso ([ESPACIO] / [SHIFT]) ya responde en línea. La bandeja está limpia... como si alguien lo hubiera dejado listo para ti."
        }
    ];
}

export function getDeadMonitorObserveLine() {
    return [
        {
            speaker: "OBSERVACIÓN",
            portrait: "none",
            meta: "MONITOR OESTE // SIN SEÑAL",
            text: "Un monitor antiguo en la pared oeste. Sigue tibio, aunque la estación parece muerta."
        }
    ];
}

// Stage 0-3: Instant before destruction or crushing walls — Option B: calm, soft, comforting ethereal whisper!
// Played via PrologueAudioFx.playEchoVoice (2.4 s ConvolverNode reverb + 0.38 s delay) to match 00-B's wake-up echo.
export function getRescueTransmissionDialogue() {
    return [
        {
            speaker: "???",
            portrait: "audio_only",
            silhouettePortrait: "neutral",
            radioLabel: "SIN SEÑAL DE VIDEO",
            meta: "SOLO AUDIO // EXTRACCIÓN DE EMERGENCIA",
            silentVoice: true,
            voiceLock: true,
            speedMs: 58,
            text: "«No te asustes… ya te tengo.»"
        }
    ];
}

// Legacy compatibility helper (kept minimal & clean)
export function getVaultBootDialogue() {
    return getCradleObserveLine();
}

export function getPrologueDescentDialogue() {
    return [
        {
            speaker: "OBSERVACIÓN",
            portrait: "none",
            meta: "SECTOR 1-1",
            text: "Mármol negro y blanco. El silencio pesa más que allá abajo."
        }
    ];
}

export function getEmptyRefugioDialogue() {
    return getDeadMonitorObserveLine();
}

// Canonical First Contact (COLD, STRICT, DISTANT — Affinity 0, unified Aphyn, Option B echo crack!)
export function getIntroDialogue(save = null, onInstability = null) {
    const bump = (pts) => {
        if (!save) return;
        addInstability(save, pts);
        persistSave(save);
        onInstability?.(pts);
    };

    return [
        {
            speaker: "SAPHYNIEL",
            portrait: "serious",
            meta: "REFUGIO // ENLACE OPERATIVO",
            voiceSrc: PROLOGUE_VOICES.refugioFirstLine,
            voiceLock: true,
            voiceVol: 1.18,
            voiceDurationSec: 4.90,
            voiceSegments: [{ t: 0.00, end: 4.82, text: "...Al fin dejas de temblar. Por poco no alcanzo a sacarte de esa sala." }],
            text: "...Al fin dejas de temblar. Por poco no alcanzo a sacarte de esa sala."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "neutral",
            text: "Soy Saphyniel, operadora de la Base Lunar Relicario. Las cámaras confirmaron tu extracción; el resto fue no perder un chasis útil antes de empezar.",
            choices: [
                {
                    label: "«Recibido. A la espera de directiva.»",
                    lines: [
                        {
                            speaker: "SAPHYNIEL",
                            portrait: "neutral",
                            text: "Bien. Al menos tu protocolo de obediencia sigue intacto."
                        }
                    ]
                },
                {
                    label: "«Escuché tu voz antes de llegar aquí... incluso al abrirse mi cápsula.»",
                    onPick: () => bump(8),
                    lines: [
                        {
                            speaker: "SAPHYNIEL",
                            portrait: "serious",
                            text: "...Interferencia residual del enlace. No confundas un eco de la estación con una conversación."
                        }
                    ]
                }
            ]
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "serious",
            text: "Los sellos me impiden cruzar la puerta de este Refugio, así que nos coordinaremos por esta pantalla... y abajo, en los pasillos seguros del Búnker."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "neutral",
            text: "Tu directiva es simple: baja por las escaleras del norte, purga los tres sectores y alcanza el Núcleo para desconectar a Aphyn. Ella mantiene bloqueada nuestra antena hacia la Tierra.",
            choices: [
                {
                    label: "«Entendido. Iniciando descenso.»",
                    lines: [
                        {
                            speaker: "SAPHYNIEL",
                            portrait: "neutral",
                            text: "Usa el equipo de la sala si necesitas prepararte. Muévete."
                        }
                    ]
                },
                {
                    label: "«¿Por qué se giraron las cuatro cámaras hacia mí?»",
                    onPick: () => bump(6),
                    lines: [
                        {
                            speaker: "SAPHYNIEL",
                            portrait: "serious",
                            text: "Costumbre de turno. Nada se mueve aquí adentro sin vigilancia."
                        }
                    ]
                }
            ]
        }
    ];
}
