// SAN-TIER 67 — Training Dummy & Bestiary Resident (Tribute Character)
// Variant of UNIDAD-M3R: melancholic, slightly unhinged, believes he defeated Saphyniel once,
// with a charming robotic mouse alter ego. 100% DOM-free & zero spoilers!

export const SANTIER_BREAK_QUIPS = [
    "¡AUCH! ¡Mi medalla de cartón!",
    "¡Chiiik! ¡Otra vez no, oiga!",
    "Ella… sí golpeaba más suave.",
    "¿Traes… queso táctico?",
    "¡Eso cuenta como empate!",
    "¡Récord!… creo. No sé contar bien.",
    "¡M3R, no mires, me desarmé!",
    "¡Chiiik! ¡Los bigotes no se tocan!"
];

export const SANTIER_REVIVE_QUIPS = [
    "¡Ja! ¡Sigo entero!",
    "Resorte nuevo, alma igual de rota.",
    "…buen golpe, novato.",
    "Modo ratón: desactivado. Casi.",
    "¿Ya probaste el tridente?",
    "¡Otra ronda! Prometo no llorar."
];

export function pickSantierBreakQuip() {
    return SANTIER_BREAK_QUIPS[Math.floor(Math.random() * SANTIER_BREAK_QUIPS.length)];
}

export function pickSantierReviveQuip() {
    return SANTIER_REVIVE_QUIPS[Math.floor(Math.random() * SANTIER_REVIVE_QUIPS.length)];
}

export function getSantierDialogue(save, callbacks = {}) {
    const stats = save?.stats || {};
    const talks = stats.santierTalks || 0;
    const defeats = stats.santierDefeats || 0;
    const hits = stats.santierHits || 0;
    const hpModeLabel = callbacks.hpModeLabel || "MEDIANA VIDA (3,200 HP)";
    const hpChoice = {
        label: `Ajustar mi vida (${hpModeLabel})`,
        next: [],
        onSelect: () => callbacks.onOpenHpPicker?.()
    };

    if (talks === 0) {
        return [
            {
                speaker: "SAN-TIER 67",
                portrait: "santier67",
                meta: "BESTIARIO // MANIQUÍ DE ENTRENAMIENTO",
                text: "¡QUIETO AHÍ! Ah… eres tú. Pensé que era otro comprador de chatarra. Soy SAN-TIER 67. Bueno, el #67 de la serie, pero el #1 en mi corazón y en este cartón pegado con cinta."
            },
            {
                speaker: "SAN-TIER 67",
                portrait: "santier67",
                meta: "BESTIARIO // LEYENDA LOCAL",
                text: "¿Ves el espejo? ¿Ves el brillo? Sí. Yo una vez derroté a Saphyniel. La dejé sin palabras… o tal vez fue ella la que se fue en silencio y me dejó atornillado a este resorte. Da igual."
            },
            {
                speaker: "SAN-TIER 67",
                portrait: "santier67_mouse",
                meta: "BESTIARIO // INTERFERENCIA MENOR",
                text: "¡CHIIIK—! Per-perdón. Me salió el… ejem. Cuando me pongo nervioso o muy triste me brotan los bigotes de ratón. No se lo digas a M3R."
            },
            {
                speaker: "SAN-TIER 67",
                portrait: "santier67",
                meta: "BESTIARIO // PRÁCTICA",
                text: "Si quieres probar armas, sangrado, hackeo o simplemente desahogarte: dispárame sin miedo. Total… ya estoy acostumbrado a volver a levantarme.",
                choices: [
                    {
                        label: "¿De verdad derrotaste a Saphyniel?",
                        next: [
                            {
                                speaker: "SAN-TIER 67",
                                portrait: "santier67",
                                meta: "BESTIARIO // MEMORIA DUDOSA",
                                text: "¡CLARO QUE SÍ! O… bueno, tal vez en otro mundo donde yo tenía menos óxido y más queso. Digo, valor. ¡Mucho valor! Quédate con eso."
                            },
                            {
                                speaker: "SAN-TIER 67",
                                portrait: "santier67_mouse",
                                meta: "BESTIARIO // SUSURRO",
                                text: "Chiiik… en realidad solo quería que alguien se acordara de que estuve ahí primero."
                            }
                        ]
                    },
                    {
                        label: "¿Y esos bigotes de ratón?",
                        next: [
                            {
                                speaker: "SAN-TIER 67",
                                portrait: "santier67_mouse",
                                meta: "BESTIARIO // ALTER EGO",
                                text: "¡SON SENSORES DE ALTA PRECISIÓN! Bueno, no… a veces me siento chiquito como ratón de bodega y me da por chillar. Al menos no muerdo cables. Ya no."
                            }
                        ]
                    },
                    {
                        label: "Prometo probar mis armas contigo.",
                        next: [
                            {
                                speaker: "SAN-TIER 67",
                                portrait: "santier67",
                                meta: "BESTIARIO // ÁNIMO",
                                text: "¡Así se habla! Golpea fuerte, piloto. Que al menos hoy el resorte haga su trabajo."
                            }
                        ]
                    },
                    hpChoice
                ]
            }
        ];
    }

    if (defeats >= 3 && (talks % 3 === 1)) {
        return [
            {
                speaker: "SAN-TIER 67",
                portrait: "santier67",
                meta: "BESTIARIO // RONDAS ACUMULADAS",
                text: `Me has desarmado ${defeats} veces y me has pegado ${hits} golpes… y aquí sigo, rechinando. Oye, es curioso: cuando más fuerte me dan, menos silencio hace la sala.`
            },
            {
                speaker: "SAN-TIER 67",
                portrait: "santier67_mouse",
                meta: "BESTIARIO // MODO RATÓN",
                text: "Chiiik… oye, ¿tienes un pedacito de queso? No, olvídalo. Mejor prueba esa lanza rara contra mi pecho. Quiero ver hasta dónde llega tu daño.",
                choices: [
                    hpChoice,
                    {
                        label: "Seguir practicando.",
                        next: [
                            {
                                speaker: "SAN-TIER 67",
                                portrait: "santier67",
                                meta: "BESTIARIO // LISTO",
                                text: "¡Eso! Apunta al tornillo del medio, que ahí es donde más suena."
                            }
                        ]
                    }
                ]
            }
        ];
    }

    if (talks % 2 === 0) {
        return [
            {
                speaker: "SAN-TIER 67",
                portrait: "santier67",
                meta: "BESTIARIO // NOSTALGIA",
                text: "A veces escucho mi propia risa rebotar en las vitrinas vacías y me digo: «campeón, fuiste el primero en vencerla». Luego suena mi resorte y me río un poco más bajito."
            },
            {
                speaker: "SAN-TIER 67",
                portrait: "santier67",
                meta: "BESTIARIO // RECORDATORIO",
                text: "¿Necesitas revisar los datos de algún enemigo? Usa la Terminal Holográfica del centro. O quédate a pegarme otro rato. No tengo agenda.",
                choices: [
                    hpChoice,
                    {
                        label: "Activar modo ratón un segundo.",
                        next: [
                            {
                                speaker: "SAN-TIER 67",
                                portrait: "santier67_mouse",
                                meta: "BESTIARIO // CHIIIK",
                                text: "¡CHIIIIIK! ¡Listo! Cinco segundos de bigotes tácticos… ¿feliz? Mi dignidad ya se fue hace tres actualizaciones."
                            }
                        ],
                        onSelect: () => callbacks.onMouseToggle?.()
                    },
                    {
                        label: "Gracias por estar aquí, San-Tier.",
                        next: [
                            {
                                speaker: "SAN-TIER 67",
                                portrait: "santier67",
                                meta: "BESTIARIO // GRATITUD",
                                text: "…ey. No me digas esas cosas con la pistola apuntando, que se me empaña la pantalla. Gracias a ti por volver a la sala."
                            }
                        ]
                    }
                ]
            }
        ];
    }

    return [
        {
            speaker: "SAN-TIER 67",
            portrait: "santier67_mouse",
            meta: "BESTIARIO // DESPISTE",
            text: "Chiiik… digo, ¡buenos días, rival inferior! Me pillaste calibrando mis bigotes LED. Son totalmente reglamentarios."
        },
        {
            speaker: "SAN-TIER 67",
            portrait: "santier67",
            meta: "BESTIARIO // CONSEJO",
            text: "Recuerda: los enemigos que ves en negro aún no los encuentras. Los grises con estática te faltan por derrotar. ¡Y yo soy gratis para desquitarse!",
            choices: [
                hpChoice,
                {
                    label: "Ahí voy a probar otra arma.",
                    next: [
                        {
                            speaker: "SAN-TIER 67",
                            portrait: "santier67",
                            meta: "BESTIARIO // LISTO",
                            text: "¡Dale con todo! Prometo quejarme con mucho estilo."
                        }
                    ]
                }
            ]
        }
    ];
}
