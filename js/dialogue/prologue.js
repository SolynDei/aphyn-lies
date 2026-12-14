// Prologue & First-Arrival Interactive Script (Separated from game logic!)
// Features atmospheric Lunar Base arrival + 2 branching player choice beats using varied portraits.

export function getIntroDialogue() {
    return [
        {
            speaker: "SISTEMA",
            portrait: "neutral",
            meta: "BASE LUNAR // ENLACE INICIADO",
            text: "[SEÑAL ENTRANTE — SECTOR 00: REFUGIO LUNAR. UNIDAD DE VUELO DETECTADA.]"
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "deadpan",
            meta: "REFUGIO // PRIMER ENCUENTRO",
            text: "Oh, vaya... otro más que llega. Bueno, como sea... la verdad ya no les tengo mucha fe a los tuyos."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "smug",
            text: "Bienvenido al Refugio Lunar. Todos aterrizan aquí convencidos de que cruzarán los 3 pisos del Búnker a la primera... y ninguno pasa del tablero sin volver hecho humo.",
            choices: [
                {
                    label: "«¿Quién eres tú exactamente?»",
                    lines: [
                        {
                            speaker: "SAPHYNIEL",
                            portrait: "happy",
                            text: "Puedes llamarme Saphyniel. Digamos que soy... la única que todavía se molesta en guiar a los pilotos que caen en esta base."
                        },
                        {
                            speaker: "SAPHYNIEL",
                            portrait: "sleepy",
                            text: "Al menos hasta que te canses, desaparezcas o logres derrotar a Aphyl en el fondo del Piso 3."
                        }
                    ]
                },
                {
                    label: "«¿Por qué me hablas desde una pantalla y hay cuatro cámaras?»",
                    lines: [
                        {
                            speaker: "SAPHYNIEL",
                            portrait: "flustered",
                            text: "¿Cámaras? ¡A-ah, eso es protocolo de seguridad estándar! Para asegurarme de que los «sellos malignos» de esta sala no te muerdan mientras descansas."
                        },
                        {
                            speaker: "SAPHYNIEL",
                            portrait: "serious",
                            text: "Esos sellos me impiden cruzar la puerta del Refugio, así que te vigilo desde el monitor... pero en los pasillos del Búnker sí nos veremos en persona."
                        }
                    ]
                },
                {
                    label: "«No soy como los pilotos anteriores.»",
                    lines: [
                        {
                            speaker: "SAPHYNIEL",
                            portrait: "surprised",
                            text: "¡Oh! Al menos este viene con confianza. Eso hace más divertido apostar cuántas salas aguantarás."
                        },
                        {
                            speaker: "SAPHYNIEL",
                            portrait: "smug",
                            text: "Veamos si esa seguridad sobrevive al primer Peón del Piso 1, piloto."
                        }
                    ]
                }
            ]
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "neutral",
            text: "Te hago el recorrido rápido antes de que bajes: al norte tienes las escaleras hacia el Búnker. A tu derecha está el Invernadero Lunar, por si encuentras Semillas allá abajo y quieres cultivarlas."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "excited",
            text: "Y justo a la izquierda de mi pantalla hay una escotilla. Si encuentras Flores Lunares, pásamelas por ahí... a cambio enviaré mejoras permanentes para tu nave.",
            choices: [
                {
                    label: "«¿Para qué quieres tantas Flores Lunares?»",
                    lines: [
                        {
                            speaker: "SAPHYNIEL",
                            portrait: "shocked",
                            text: "¡¿Q-qué?! Para... ¡investigación energética lunar! Sí, exacto. Absolutamente nada raro ni delicioso."
                        },
                        {
                            speaker: "SAPHYNIEL",
                            portrait: "flustered",
                            text: "Ehm, olvida esa última palabra. Tú trae Flores y yo te hago más fuerte, ¿trato?"
                        }
                    ]
                },
                {
                    label: "«¿Qué hay realmente al final de los 3 pisos?»",
                    lines: [
                        {
                            speaker: "SAPHYNIEL",
                            portrait: "serious",
                            text: "Aphyl. La soberana que mantiene este Búnker girando una y otra vez. Si caes allá abajo, el Refugio te traerá de vuelta... sin tu Oro, pero con tus Flores y Obsequios."
                        },
                        {
                            speaker: "SAPHYNIEL",
                            portrait: "sad",
                            text: "...Intenta no perderte en la oscuridad, piloto."
                        }
                    ]
                },
                {
                    label: "«Entendido. Voy a explorar y bajar al Búnker.»",
                    lines: [
                        {
                            speaker: "SAPHYNIEL",
                            portrait: "smug",
                            text: "Directo al grano, me gusta. Date una vuelta por el Invernadero si quieres o baja directo por las escaleras del norte. Te estaré mirando."
                        }
                    ]
                }
            ]
        }
    ];
}
