// CHANNEL 1 — PROLOGUE SCRIPTS (Canon: El Relicario Silencioso)
// Zero 4th-wall breaks at second 1. Saphyniel begins COLD, STRICT & DISTANT (Affinity 0).

import { addInstability, persistSave } from "../../core/save.js";

// Stage 0-1: Waking up alone in the Cold Chassis Vault (no Saphyniel yet!)
export function getVaultBootDialogue() {
    return [
        {
            speaker: "SISTEMA",
            portrait: "neutral",
            meta: "ALMACÉN 00-B // ARRANQUE EN FRÍO",
            text: "[SECUENCIA DE DESPERTAR COMPLETA. CÁPSULA U-02 ABIERTA EN ALMACÉN 00-B.]"
        },
        {
            speaker: "SISTEMA",
            portrait: "neutral",
            text: "[MÓDULO DE PULSO Y PROPULSOR DASH DISPONIBLES EN CUNA M-01. COMPUERTA ESTE SELLADA HASTA EQUIPARSE.]"
        }
    ];
}

// Inspection logs for Almacén 00-B cryo capsules & broken Zona 3 pilot chassis
export function getVaultInspectionLines(stationId, closedSerials = ["#482", "#619", "#734", "#805"]) {
    const map = {
        vault_pod_00: [
            { speaker: "OBSERVACIÓN", portrait: "none", text: "Cápsula antigua abierta hace años. En el interior solo queda escarcha gris y polvo mineral." }
        ],
        vault_pod_01: [
            { speaker: "OBSERVACIÓN", portrait: "none", text: "CÁPSULA U-01 // Escotilla abierta desde adentro. El sello térmico está roto y el cable de enlace cuelga suelto." }
        ],
        vault_pod_03: [
            { speaker: "OBSERVACIÓN", portrait: "none", text: "CÁPSULA U-03 // Sin unidad en el interior. Un arañazo sobre el metal repite dos cifras gastadas: «04:17»." }
        ],
        vault_pod_04: [
            { speaker: "OBSERVACIÓN", portrait: "none", text: "CÁPSULA U-04 // La compuerta fue forzada en plena emergencia. Queda aceite congelado en el borde." }
        ],
        vault_closed_0: [
            { speaker: "OBSERVACIÓN", portrait: "none", text: `CÁPSULA ${closedSerials[0]} // Sellada en estasis profunda. Alguien dejó una pequeña muesca dorada junto al cierre.` }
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
            { speaker: "OBSERVACIÓN", portrait: "none", text: "Chasis de asalto muy parecido al tuyo, apagado y quemado. El cableado de cobre asoma bajo el blindaje roto." }
        ],
        vault_wreck_bastion: [
            { speaker: "OBSERVACIÓN", portrait: "none", text: "Unidad pesada sin energía. Su proyector frontal está agrietado y no responde al diagnóstico." }
        ],
        vault_wreck_sniper: [
            { speaker: "OBSERVACIÓN", portrait: "none", text: "Armazón de largo alcance con el riel partido por la mitad. Lleva marcas de impacto de alta temperatura." }
        ],
        vault_wreck_pod: [
            { speaker: "OBSERVACIÓN", portrait: "none", text: "Dron de reparación averiado. Una luz roja parpadea una vez cada pocos segundos sin emitir señal." }
        ],
        vault_wreck_blade: [
            { speaker: "OBSERVACIÓN", portrait: "none", text: "Interceptor ligero incrustado en las losas. Su ala roja está doblada y cubierta de escarcha." }
        ]
    };
    return map[stationId] || null;
}

// Stage 0-2: Entering Sector 1-1 armed with Pulse + Dash
export function getPrologueDescentDialogue() {
    return [
        {
            speaker: "SISTEMA",
            portrait: "neutral",
            meta: "SECTOR 1-1 // PROTOCOLO DE DEFENSA",
            text: "[ALERTA: UNIDADES HOSTILES EN EL TABLERO. PULSO Y DASH EN LÍNEA. DESPEJE LA SALA.]"
        }
    ];
}

// Stage 0-3: Instant before destruction or crushing walls — mysterious crystalline rescue extraction!
export function getRescueTransmissionDialogue() {
    return [
        {
            speaker: "???",
            portrait: "serious",
            meta: "SEÑAL CIFRADA // EXTRACCIÓN",
            text: "...Espera. ¿Una señal encendida todavía ahí abajo...? Tch— no te muevas. Te saco de esa sala antes de que se cierre."
        }
    ];
}

// Stage 0-4: Empty Refugio before calibrating the link beacon
export function getEmptyRefugioDialogue() {
    return [
        {
            speaker: "SISTEMA",
            portrait: "neutral",
            meta: "SECTOR 00 // REFUGIO LUNAR",
            text: "[EXTRACCIÓN COMPLETADA. INTEGRIDAD DEL CHASIS RESTAURADA. SINCRONICE LA BALIZA CENTRAL.]"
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
            text: "...Por fin calibras el enlace. Hubiera sido una lástima rescatarte del Sector 1 solo para verte apagarte sobre la alfombra."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "neutral",
            text: "Escucha bien, unidad. Estás en el Refugio de la Base Lunar Relicario. Yo soy Saphyniel, operadora de enlace del sector.",
            choices: [
                {
                    label: "«Recibido. Solicito parámetros de misión.»",
                    lines: [
                        {
                            speaker: "SAPHYNIEL",
                            portrait: "neutral",
                            text: "Obediencia intacta… qué alivio. Al menos alguien en esta estación sigue funcionando como debería."
                        }
                    ]
                },
                {
                    label: "«¿Quién disparó el teletransporte desde el Tablero?»",
                    onPick: () => bump(5),
                    lines: [
                        {
                            speaker: "SAPHYNIEL",
                            portrait: "neutral",
                            text: "Yo. Y no te hagas ideas raras: simplemente me cansé de ver cómo ese piso trituraba chasis útiles en silencio."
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
                            text: "Porque es mi trabajo no perder de vista lo único que todavía se mueve aquí arriba. No le busques otro sentido."
                        }
                    ]
                }
            ]
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "serious",
            text: "Tu tarea es simple, aunque nadie la haga durar demasiado: baja al Búnker por el acceso del norte. Las unidades de los tres pisos siguen despertando y saturando los niveles."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "neutral",
            text: "Limpia cada sector, mantén la estación en calma… y llega hasta el fondo para desconectar a Aphyn. Ella es quien mantiene cortada nuestra señal con la Tierra."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "neutral",
            text: "Los sellos me atan a este monitor, pero en los pasillos intermedios del Búnker podremos hablar cara a cara.",
            choices: [
                {
                    label: "«Comprendido. Iniciando protocolo de purga.»",
                    lines: [
                        {
                            speaker: "SAPHYNIEL",
                            portrait: "neutral",
                            text: "Así me gusta. Si encuentras Flores Lunares o Semillas, úsalas en el Invernadero o en la escotilla de refuerzos. Y… procura no volver hecho pedazos."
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
                            text: "...Lo suficiente para olvidar cuándo fue la última vez que escuché una voz que no saliera de un altavoz roto."
                        },
                        {
                            speaker: "SAPHYNIEL",
                            portrait: "neutral",
                            text: "Baja cuando estés listo. La escotilla y el Invernadero seguirán aquí cuando regreses."
                        }
                    ]
                }
            ]
        }
    ];
}
