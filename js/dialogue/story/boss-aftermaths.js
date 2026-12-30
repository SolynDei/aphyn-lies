// Post-Boss Emotive Aftermath Dialogues & Temporary Aphyl Meme Ending
// Literary, warm, quiet, natural Spanish — zero cringe, zero spoilers, 100% DOM-free.

export function getChessAftermathIntroLines() {
    return [
        {
            speaker: "OBSERVACIÓN",
            portrait: "none",
            meta: "ZONA 1 // EL TABLERO EN CALMA",
            text: "La última pieza de mármol toca el suelo sin hacer eco. Durante unos segundos, solo se oye el zumbido lejano de las lámparas del búnker."
        },
        {
            speaker: "OBSERVACIÓN",
            portrait: "none",
            meta: "ZONA 1 // SEÑAL INESPERADA",
            text: "Al fondo del tablero se abre una rendija que no estaba en los planos. Una luz cálida —dorada, suave, casi amable— se derrama entre cortinas de terciopelo rojo."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "saphy_surprised",
            meta: "ENLACE LOCAL // PRESENCIA",
            voiceSrc: "assets/audio/voice/story/chess_aftermath_intro.mp3",
            voiceDurationSec: 13.39,
            voiceVol: 1.12,
            radioStatic: false,
            voiceReplaceSegments: true,
            voiceSegments: [
                { t: 0.00, end: 7.42,  portrait: "saphy_surprised", text: "…¿Oyes eso? No es el búnker. Es… música lejana. Como si alguien llevara años esperando detrás de esa pared." },
                { t: 8.16, end: 13.31, portrait: "saphy_neutral",   text: "Quédate un momento si quieres respirar. Cuando estés listo, la puerta del fondo está abierta." }
            ],
            text: "…¿Oyes eso? No es el búnker. Es… música lejana. Como si alguien llevara años esperando detrás de esa pared."
        }
    ];
}

export function getChessAftermathSaphyDialogue(save = null, talked = false) {
    if (!talked) {
        return [
            {
                speaker: "SAPHYNIEL",
                portrait: "saphy_neutral",
                meta: "EL TABLERO // TRAS EL DUELO",
                voiceSrc: "assets/audio/voice/story/chess_aftermath_talk_1.mp3",
                voiceDurationSec: 10.45,
                voiceVol: 1.12,
                radioStatic: false,
                text: "Todavía me tiembla un poco el pulso cuando recuerdo cómo se partió ese peón. En los mapas viejos decía que la Zona 1 terminaba en un sello… no en un telón de teatro."
            },
            {
                speaker: "SAPHYNIEL",
                portrait: "saphy_happy",
                meta: "EL TABLERO // RESPIRO",
                voiceSrc: "assets/audio/voice/story/chess_aftermath_talk_2.mp3",
                voiceDurationSec: 6.70,
                voiceVol: 1.12,
                radioStatic: false,
                text: "Pero lo hiciste muy bien. De verdad. Nunca nadie había cruzado tan lejos con tanta calma.",
                choices: [
                    {
                        label: "¿Qué hay detrás del telón rojo?",
                        next: [
                            {
                                speaker: "SAPHYNIEL",
                                portrait: "saphy_confused",
                                meta: "EL TABLERO // DUDA",
                                voiceSrc: "assets/audio/voice/story/chess_aftermath_r1a.mp3",
                                voiceDurationSec: 10.14,
                                voiceVol: 1.12,
                                radioStatic: false,
                                text: "No tengo señal nítida al otro lado… solo un reflector encendido y un olor raro a madera vieja. Y una pista grabada en bucle que suena a aplausos."
                            },
                            {
                                speaker: "SAPHYNIEL",
                                portrait: "saphy_neutral",
                                meta: "EL TABLERO // CONSEJO",
                                voiceSrc: "assets/audio/voice/story/chess_aftermath_r1b.mp3",
                                voiceDurationSec: 6.68,
                                voiceVol: 1.12,
                                radioStatic: false,
                                text: "Si alguna vez ves a alguien haciendo mucho ruido para no estar solo… escúchalo antes de juzgarlo."
                            }
                        ]
                    },
                    {
                        label: "¿Por qué ese peón no retrocedió nunca?",
                        next: [
                            {
                                speaker: "SAPHYNIEL",
                                portrait: "saphy_sad",
                                meta: "EL TABLERO // ECO",
                                voiceSrc: "assets/audio/voice/story/chess_aftermath_r2.mp3",
                                voiceDurationSec: 9.12,
                                voiceVol: 1.12,
                                radioStatic: false,
                                text: "Tal vez porque los peones solo conocen una dirección: adelante. Hasta llegar al final del tablero… o hasta que alguien los detiene."
                            }
                        ]
                    },
                    {
                        label: "Estoy listo. Vamos a ver qué hay.",
                        next: [
                            {
                                speaker: "SAPHYNIEL",
                                portrait: "saphy_happy",
                                meta: "EL TABLERO // MARCHA",
                                voiceSrc: "assets/audio/voice/story/chess_aftermath_r3.mp3",
                                voiceDurationSec: 4.56,
                                voiceVol: 1.12,
                                radioStatic: false,
                                text: "Tómate tu tiempo para cruzar la puerta cuando quieras. Yo te sigo por el enlace."
                            }
                        ]
                    }
                ]
            }
        ];
    }
    return [
        {
            speaker: "SAPHYNIEL",
            portrait: "saphy_neutral",
            meta: "EL TABLERO // SILENCIO",
            text: "La luz del portal de Zona 2 ya está estable. Cuando quieras entrar, solo acércate y cruza el arco de terciopelo."
        }
    ];
}

export function getTheaterAftermathIntroLines(firstClear = true) {
    return [
        {
            speaker: "OBSERVACIÓN",
            portrait: "none",
            meta: "CAMERINO // TELÓN CERRADO",
            text: firstClear
                ? "Regresas al camerino con los dos aplausos todavía resonando lejos. El altavoz de aplausos enlatados guarda silencio por primera vez en siglos."
                : "Regresas al camerino en calma. Las bombillas del espejo brillan más suaves, sin prisas ni máscara."
        },
        {
            speaker: "OBSERVACIÓN",
            portrait: "none",
            meta: "CAMERINO // NUEVO UMBRAL",
            text: "La puerta principal del camerino ya no da al escenario: ahora muestra paneles fríos de cristal azulado y el murmullo distante de otro cielo."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "saphy_sad",
            meta: "CAMERINO // EN VOZ BAJA",
            voiceSrc: "assets/audio/voice/story/theater_aftermath_intro_1.mp3",
            voiceDurationSec: 6.22,
            voiceVol: 1.12,
            radioStatic: false,
            text: "…Al menos esta vez sí hubo alguien en la sala cuando cayó el telón. Gracias por no apurarte."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "saphy_neutral",
            meta: "CAMERINO // PUERTA ABIERTA",
            voiceSrc: "assets/audio/voice/story/theater_aftermath_intro_2.mp3",
            voiceDurationSec: 8.51,
            voiceVol: 1.12,
            radioStatic: false,
            text: "Cuando quieras dejar el camerino, la puerta del fondo lleva a la Zona 3. También dejé un acceso directo al Refugio por si prefieres guardar tus Flores."
        }
    ];
}

export function getTheaterAftermathSaphyDialogue(save = null, talked = false) {
    if (!talked) {
        return [
            {
                speaker: "SAPHYNIEL",
                portrait: "saphy_sad",
                meta: "EL GRAN TEATRO // TRAS EL TELÓN",
                voiceSrc: "assets/audio/voice/story/theater_aftermath_talk_1.mp3",
                voiceDurationSec: 8.88,
                voiceVol: 1.12,
                radioStatic: false,
                text: "Qué extraño se siente un teatro cuando nadie finge que está lleno… Es triste, sí, pero también da un poco de paz."
            },
            {
                speaker: "SAPHYNIEL",
                portrait: "saphy_confused",
                meta: "EL GRAN TEATRO // GRIETA",
                voiceSrc: "assets/audio/voice/story/theater_aftermath_talk_2.mp3",
                voiceDurationSec: 9.91,
                voiceVol: 1.12,
                radioStatic: false,
                text: "Aún me quedo pensando en ese portal nuevo. Ya no parece un decorado ni una sala del búnker… brilla como si proyectara otro cielo encima de nosotros.",
                choices: [
                    {
                        label: "¿Ella por fin descansó?",
                        next: [
                            {
                                speaker: "SAPHYNIEL",
                                portrait: "saphy_happy",
                                meta: "EL GRAN TEATRO // ALIVIO",
                                voiceSrc: "assets/audio/voice/story/theater_aftermath_r1.mp3",
                                voiceDurationSec: 8.31,
                                voiceVol: 1.12,
                                radioStatic: false,
                                text: "Sí. Al final no quería ganar el duelo… solo no despedirse frente a puras sillas vacías. Y tú te quedaste hasta el cierre."
                            }
                        ]
                    },
                    {
                        label: "¿Qué crees que sigue ahora?",
                        next: [
                            {
                                speaker: "SAPHYNIEL",
                                portrait: "saphy_serious",
                                meta: "EL GRAN TEATRO // ADVERTENCIA",
                                voiceSrc: "assets/audio/voice/story/theater_aftermath_r2.mp3",
                                voiceDurationSec: 9.97,
                                voiceVol: 1.12,
                                radioStatic: false,
                                text: "A partir de aquí el aire huele a ozono y estática. Prométeme que si algo empieza a sentirse demasiado real… no te sueltes de mi señal."
                            }
                        ]
                    },
                    {
                        label: "Vamos a seguir adelante.",
                        next: [
                            {
                                speaker: "SAPHYNIEL",
                                portrait: "saphy_neutral",
                                meta: "EL GRAN TEATRO // SIEMPRE",
                                voiceSrc: "assets/audio/voice/story/theater_aftermath_r3.mp3",
                                voiceDurationSec: 5.39,
                                voiceVol: 1.12,
                                radioStatic: false,
                                text: "Cuando quieras cruzar al fondo, ahí estaré. Sin máscaras, sin altavoz."
                            }
                        ]
                    }
                ]
            }
        ];
    }
    return [
        {
            speaker: "SAPHYNIEL",
            portrait: "saphy_neutral",
            meta: "EL GRAN TEATRO // ESPERA",
            text: "Al fondo del camerino se abre el portal azul hacia la Zona 3. Y a la derecha dejé un acceso directo al Refugio por si prefieres guardar tus Flores primero."
        }
    ];
}

export function getDeuxAftermathIntroLines() {
    return [
        {
            speaker: "OBSERVACIÓN",
            portrait: "none",
            meta: "PLAZA 04:17 // SIN TECHO",
            text: "Vuelves despacio a la Plaza 04:17. Las vigas rotas apuntan hacia arriba… donde antes había pantallas y cables, ahora solo se abre el cielo real de la Luna."
        },
        {
            speaker: "OBSERVACIÓN",
            portrait: "none",
            meta: "PLAZA 04:17 // LUZ DE LA TIERRA",
            text: "La Tierra cuelga en silencio entre las estrellas. No es una proyección, no parpadea, no tiene píxeles quemados."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "saphy_surprised",
            meta: "PLAZA 04:17 // CIELO ABIERTO",
            voiceSrc: "assets/audio/voice/story/deux_aftermath_intro_1.mp3",
            voiceDurationSec: 8.57,
            voiceVol: 1.12,
            radioStatic: false,
            text: "…Mira hacia arriba. Se fue el techo entero. Toda esta vida encerrada bajo vidrio… y el cielo estaba ahí todo el tiempo."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "saphy_sad",
            meta: "PLAZA 04:17 // EL ÚLTIMO",
            voiceSrc: "assets/audio/voice/story/deux_aftermath_intro_2.mp3",
            voiceDurationSec: 9.11,
            voiceVol: 1.12,
            radioStatic: false,
            text: "Deux dejó libre el umbral del fondo antes de apagarse. Acércate cuando te sientas listo… o quédate un rato conmigo mirando las estrellas."
        }
    ];
}

export function getDeuxAftermathSaphyDialogue(save = null, talked = false) {
    if (!talked) {
        return [
            {
                speaker: "SAPHYNIEL",
                portrait: "saphy_sad",
                meta: "PLAZA 04:17 // BAJO LAS ESTRELLAS",
                voiceSrc: "assets/audio/voice/story/deux_aftermath_talk_1.mp3",
                voiceDurationSec: 9.98,
                voiceVol: 1.12,
                radioStatic: false,
                text: "Él no me odiaba… ni te odiaba a ti. Solo vio que Aphyn quería cerrar el telón y juró que nadie volvería a usar su silencio para empezar otro ciclo."
            },
            {
                speaker: "SAPHYNIEL",
                portrait: "saphy_confused",
                meta: "PLAZA 04:17 // UMBRAL",
                voiceSrc: "assets/audio/voice/story/deux_aftermath_talk_2.mp3",
                voiceDurationSec: 10.31,
                voiceVol: 1.12,
                radioStatic: false,
                text: "Quizá yo tampoco fui la única que perdió a 02 ese día. La puerta hacia Aphyn está abierta justo al norte… y esta vez no quiero seguir posponiéndolo.",
                choices: [
                    {
                        label: "Hicimos lo que pudimos por él.",
                        next: [
                            {
                                speaker: "SAPHYNIEL",
                                portrait: "saphy_neutral",
                                meta: "PLAZA 04:17 // MEMORIA",
                                voiceSrc: "assets/audio/voice/story/deux_aftermath_r1.mp3",
                                voiceDurationSec: 6.89,
                                voiceVol: 1.12,
                                radioStatic: false,
                                text: "Sí… al menos se apagó mirando un cielo de verdad, sin pantallas mintiéndole. Eso ya vale mucho."
                            }
                        ]
                    },
                    {
                        label: "¿Lista para lo que hay tras esa puerta?",
                        next: [
                            {
                                speaker: "SAPHYNIEL",
                                portrait: "saphy_serious",
                                meta: "PLAZA 04:17 // JUNTO A TI",
                                voiceSrc: "assets/audio/voice/story/deux_aftermath_r2.mp3",
                                voiceDurationSec: 9.84,
                                voiceVol: 1.12,
                                radioStatic: false,
                                text: "No del todo. Pero si tengo que cruzar el último umbral… prefiero cruzarlo contigo que volver a quedarme sola mirando el reloj en 04:17."
                            }
                        ]
                    },
                    {
                        label: "Quedémonos un segundo más viendo la Tierra.",
                        next: [
                            {
                                speaker: "SAPHYNIEL",
                                portrait: "saphy_happy",
                                meta: "PLAZA 04:17 // CALMA",
                                voiceSrc: "assets/audio/voice/story/deux_aftermath_r3.mp3",
                                voiceDurationSec: 6.44,
                                voiceVol: 1.12,
                                radioStatic: false,
                                text: "…Me encanta cómo suena eso. Tómate todo el tiempo que necesites. La puerta no se va a ningún lado."
                            }
                        ]
                    }
                ]
            }
        ];
    }
    return [
        {
            speaker: "SAPHYNIEL",
            portrait: "saphy_neutral",
            meta: "PLAZA 04:17 // UMBRAL FINAL",
            text: "Cuando estés listo, cruza la puerta luminosa del norte para ir con Aphyn."
        }
    ];
}

export function getDeuxRelicLines() {
    return [
        {
            speaker: "OBSERVACIÓN",
            portrait: "none",
            meta: "CHASIS MK-02 // SILENCIO",
            text: "La coraza de Deux descansa enfriándose entre el polvo lunar. Sobre la placa rayada del pecho solo queda grabado un número gastado: «#0416», y en su ala derecha permanece una marca térmica de tres grietas."
        },
        {
            speaker: "OBSERVACIÓN",
            portrait: "none",
            meta: "CHASIS MK-02 // PÉTALO",
            text: "Junto al visor apagado reposa un único pétalo pálido, intacto bajo la luz real de la Tierra."
        }
    ];
}

export function getAphylMemeEndingDialogue() {
    return [
        {
            speaker: "OBSERVACIÓN",
            portrait: "none",
            meta: "UMBRAL FINAL // CONFRONTACIÓN ÉPICA",
            text: "Cruzas la puerta monumental. Suenan coros celestiales. El universo contiene el aliento. La cámara hace un zoom increíblemente dramático hacia Aphyn—"
        },
        {
            speaker: "NARRACIÓN DUDOSA",
            portrait: "none",
            meta: "PRESUPUESTO DE ESCENA // 0%",
            text: "[...PANTALLA EN NEGRO POR 0.4 SEGUNDOS...]"
        },
        {
            speaker: "NARRACIÓN DUDOSA",
            portrait: "none",
            meta: "FIN TEMPORAL // :v",
            text: "¡FELICIDADES! Venciste a Aphyn fuera de cámara :v xddxdd"
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "saphy_surprised",
            meta: "ENLACE // CONFUSIÓN TOTAL",
            voiceSrc: "assets/audio/voice/story/aphyn_meme_saphy_1.mp3",
            voiceDurationSec: 7.92,
            voiceVol: 1.12,
            radioStatic: false,
            text: "¿QUÉ—? ¿¿Cómo que ya se acabó?? ¡Si ni siquiera me dio tiempo de decir mi discurso épico! ¿Qué le hiciste mientras no miraba?"
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "saphy_happy",
            meta: "ENLACE // PLACEHOLDER",
            voiceSrc: "assets/audio/voice/story/aphyn_meme_saphy_2.mp3",
            voiceDurationSec: 7.93,
            voiceVol: 1.12,
            radioStatic: false,
            text: "…Bueno, oye, una victoria es una victoria. Supongo que te toca volver al Refugio hasta que de verdad terminen de programar su pelea."
        }
    ];
}
