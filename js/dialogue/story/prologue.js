// CHANNEL 1 — PROLOGUE SCRIPTS (Canon: El Relicario Silencioso)
// Zero 4th-wall breaks at second 1. Saphyniel begins COLD, STRICT & DISTANT (Affinity 0).

import { addInstability, persistSave } from "../../core/save.js";

// Stage 0-1: Waking up alone in the Cold Chassis Vault (no Saphyniel yet!)
export function getVaultBootDialogue() {
    return [
        {
            speaker: "SISTEMA",
            portrait: "neutral",
            meta: "BÓVEDA DE CHASIS // ARRANQUE EN FRÍO",
            text: "[SECUENCIA DE ENCENDIDO COMPLETA. NÚCLEO OPERATIVO DETECTADO EN SECTOR 00-B.]"
        },
        {
            speaker: "SISTEMA",
            portrait: "neutral",
            text: "[AVISO: MÓDULO DE ARMAMENTO NO INSTALADO. PROPULSORES Y LINTERNA EN LÍNEA. PROCEDA HACIA EL ACCESO NORTE.]"
        }
    ];
}

// Stage 0-2: Entering the dark Floor 1 corridor unarmed
export function getPrologueDescentDialogue() {
    return [
        {
            speaker: "SISTEMA",
            portrait: "neutral",
            meta: "SECTOR 1-1 // ANOMALÍA DETECTADA",
            text: "[ALERTA: UNIDADES AUTOMATIZADAS HOSTILES DETECTADAS EN EL TABLERO. ARMAMENTO INDISPONIBLE. EVADA EL CONTACTO.]"
        }
    ];
}

// Stage 0-3: Instant before destruction — mysterious crystalline rescue extraction!
export function getRescueTransmissionDialogue() {
    return [
        {
            speaker: "???",
            portrait: "serious",
            meta: "SEÑAL CIFRADA // EXTRACCIÓN",
            text: "...¿Una unidad activa sin armamento en el Sector 1? Tch... Iniciando teletransporte de emergencia al Refugio."
        }
    ];
}

// Stage 0-4: Empty Refugio before touching the calibrated pulse weapon
export function getEmptyRefugioDialogue() {
    return [
        {
            speaker: "SISTEMA",
            portrait: "neutral",
            meta: "SECTOR 00 // REFUGIO LUNAR",
            text: "[EXTRACCIÓN COMPLETADA. INTEGRIDAD DEL CHASIS RESTAURADA. MÓDULO DE PULSO DETECTADO SOBRE LA ALFOMBRA CENTRAL.]"
        }
    ];
}

// Stage 0-5: First Contact with Saphyniel (COLD, STRICT, DISTANT — zero 4th wall, half-truth purge mission!)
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
            text: "Por fin recoges el módulo de pulso. Pensé que tendrías algún fallo de calibración tras la extracción."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "deadpan",
            text: "Escucha con atención, unidad. Estás en el Refugio de la Base Lunar Relicario. Yo soy Saphyniel, operadora de enlace del sector.",
            choices: [
                {
                    label: "«Recibido. Solicito parámetros de misión.»",
                    lines: [
                        {
                            speaker: "SAPHYNIEL",
                            portrait: "neutral",
                            text: "Al menos tu protocolo de obediencia funciona bien. Así ahorraremos tiempo."
                        }
                    ]
                },
                {
                    label: "«¿Quién disparó el teletransporte desde el Tablero?»",
                    onPick: () => bump(5),
                    lines: [
                        {
                            speaker: "SAPHYNIEL",
                            portrait: "deadpan",
                            text: "Yo. Y no te hagas ilusiones: solo rescaté un chasis útil antes de que las piezas de abajo lo convirtieran en chatarra."
                        }
                    ]
                },
                {
                    label: "«¿Por qué se giraron las cuatro cámaras hacia mí?»",
                    onPick: () => bump(8),
                    lines: [
                        {
                            speaker: "SAPHYNIEL",
                            portrait: "serious",
                            text: "Protocolo de vigilancia estándar del Relicario. No estás aquí para cuestionar la seguridad de la estación."
                        }
                    ]
                }
            ]
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "serious",
            text: "Tu directiva es sencilla: debes bajar periódicamente al Búnker por las escaleras del norte. Las unidades automatizadas de los tres pisos siguen reproduciéndose en las salas y saturando la estación."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "neutral",
            text: "Necesito que purgues esos sectores para mantener los niveles del Búnker en parámetros óptimos... y que alcances el Piso 3 para neutralizar a Aphyl, la IA corrupta que bloquea nuestra antena hacia la Tierra."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "deadpan",
            text: "Yo te coordinaré desde este monitor porque los sellos de seguridad me impiden cruzar la puerta del Refugio. Sin embargo, en los pasillos intermedios del Búnker nos encontraremos en persona.",
            choices: [
                {
                    label: "«Comprendido. Iniciando protocolo de purga.»",
                    lines: [
                        {
                            speaker: "SAPHYNIEL",
                            portrait: "neutral",
                            text: "Correcto. Si encuentras Flores Lunares o Semillas, usa el Invernadero a tu derecha o la escotilla junto a mi pantalla para recibir mejoras de chasis. Muévete."
                        }
                    ]
                },
                {
                    label: "«¿Cuánto tiempo lleva bloqueada la señal de la Tierra?»",
                    onPick: () => bump(8),
                    lines: [
                        {
                            speaker: "SAPHYNIEL",
                            portrait: "serious",
                            text: "...Demasiado. Por eso necesito que hagas tu trabajo sin distraerte."
                        },
                        {
                            speaker: "SAPHYNIEL",
                            portrait: "deadpan",
                            text: "A tu derecha tienes el Invernadero y a la izquierda la escotilla de mejoras. Baja por las escaleras del norte cuando estés listo."
                        }
                    ]
                }
            ]
        }
    ];
}
