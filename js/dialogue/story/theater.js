// Zona 2 — El Gran Teatro: «El Papel de la Villana»
// Literary, warm, quiet, natural Spanish — zero gamer jargon, zero cringe, zero spoilers.

export const THEATER_ACT_CARDS = {
    1: {
        kicker: "ACTO I // EL ENSAYO",
        code: "ACTO I",
        name: "EL BOSQUE DE LAS INVITACIONES"
    },
    2: {
        kicker: "ACTO II // LA NEGACIÓN",
        code: "ACTO II",
        name: "LA CORTE DE LOS APLAUSOS"
    },
    3: {
        kicker: "ACTO III // LA CONFESIÓN",
        code: "ACTO III",
        name: "EL ESTRENO VACÍO"
    },
    camerino1: {
        kicker: "INTERMEDIO I",
        code: "CAMERINO",
        name: "EL SELLO DE 2420"
    },
    camerino2: {
        kicker: "INTERMEDIO II",
        code: "CAMERINO",
        name: "LA PÁGINA EN BLANCO"
    },
    camerino3: {
        kicker: "INTERMEDIO III",
        code: "CAMERINO",
        name: "ANTES DEL ESTRENO"
    },
    camerino4: {
        kicker: "EPÍLOGO",
        code: "CAMERINO",
        name: "TELÓN FINAL"
    }
};

export const NARRATOR_LINES = {
    prologue: [
        "Damas y caballeros... prepárense para la Princesa más terrible de todos los tiempos."
    ],
    act1_start: [
        "Un pequeño teatro preparó su noche de estreno para un público que aún no llega. Pero miren: hasta el cartel torcido dice «BIENVENIDOS».",
        "Acto primero: el bosque pintado a mano. Ella todavía cree que el público viene en camino."
    ],
    act1_direct: [
        "¿Entraste directo al escenario? Bueno... el ensayo aún no empieza, pero qué gusto ver a alguien."
    ],
    act1_wave2: [
        "Segunda escena del ensayo. Los títeres practican el saludo para que nada falle cuando se abra la sala."
    ],
    act1_clear: [
        "Primer acto listo. Pasa al camerino un momento; aún hay té servido."
    ],
    act2_start: [
        "Acto segundo: la corte de los aplausos. Perdón por el altavoz... la cinta se traba, pero así ella no oye el silencio.",
        "Nadie llegó a la hora del estreno. Subí un poco los aplausos grabados para que la obra siguiera."
    ],
    act2_start_quiet: [
        "Acto segundo. Apagué el altavoz viejo; ya no hace falta fingir que hay gente aquí."
    ],
    act2_wave2: [
        "La pintura se descascara de tanto repetir el mismo acto... Perdón, déjame revisar la línea siguiente."
    ],
    act2_clear: [
        "Ya... ya casi acaba. Pocos pasan del segundo acto. Gracias por no irte a la mitad."
    ],
    act3_clear: [
        "Tercer acto listo... pasa un momento al camerino. Ya casi sale ella."
    ],
    act3_start: [
        "Acto tercero: el estreno vacío. Nadie se queda a mirar a una princesa sola... así que ella eligió el papel de la villana."
    ],
    boss_enter: [
        "Si no puede ser aplaudida, forzará un duelo... solo para que alguien la mire antes de bajar el telón."
    ],
    boss_phase2: [
        "Se partió la máscara... ya puedes dejar de fingir, alteza."
    ],
    boss_low_hp: [
        "Qué silencio tan limpio. Ya casi llegamos a la última línea."
    ],
    player_hurt: [
        "¡Cuidado! Aunque sea de madera vieja, golpea en serio.",
        "Un pequeño tropiezo. Vuelve al foco dorado."
    ],
    wave_clear: [
        "Bien cerrado.",
        "Una página más."
    ],
    choreo_waltz: [
        "Un, dos, tres... así lo había ensayado.",
        "Cambien de paso. Hoy sí hay quien mire."
    ],
    choreo_chorus: [
        "En fila. Como si la sala estuviera llena."
    ],
    choreo_mirror: [
        "Espejo al centro. Cuidado con el cruce."
    ],
    miniboss_captain: [
        "El Capitán de Hojalata sigue guardando la puerta... por si alguien llega tarde."
    ]
};

export function pickNarratorLine(key) {
    const list = NARRATOR_LINES[key];
    if (!list || !list.length) return "";
    return list[Math.floor(Math.random() * list.length)];
}

export function getCamerinoClueDialogue(intermissionNum = 1, save = {}) {
    if (intermissionNum === 1) {
        return [
            { speaker: "OBSERVACIÓN", portrait: "none", text: "Sobre el tocador descansan decenas de invitaciones escritas a mano, aún cerradas. Y dos tazas de té frío servidas hace mucho." },
            { speaker: "OBSERVACIÓN", portrait: "none", text: "En la esquina de un sobre se distingue apenas un sello borroso: «2420 // 04:17»." }
        ];
    }
    if (save?.theaterCleared) {
        return [
            { speaker: "OBSERVACIÓN", portrait: "none", text: "El libreto sigue abierto en la última página. Ahora tiene una frase escrita con tinta firme: «Se quedaron hasta el final. Aplausos.»" },
            { speaker: "OBSERVACIÓN", portrait: "none", text: "A un lado descansa una pequeña corona de flores secas. El altavoz de aplausos falsos ya no zumba." }
        ];
    }
    if (intermissionNum >= 3) {
        return [
            { speaker: "OBSERVACIÓN", portrait: "none", text: "Sobre la mesa descansa el guion doblado en la última acotación: «Acto Final — Se abre el telón. Entra la Villana.»" },
            { speaker: "OBSERVACIÓN", portrait: "none", text: "Una cinta roja nueva espera junto a la puerta, impecable y sin usar." }
        ];
    }
    return [
        { speaker: "OBSERVACIÓN", portrait: "none", text: "El libreto está abierto en la última hoja. Está completamente en blanco." },
        { speaker: "OBSERVACIÓN", portrait: "none", text: "Al margen, casi invisible, alguien escribió: «Al menos una vez»." }
    ];
}

export function getCamerinoExtrasDialogue() {
    return [
        { speaker: "OBSERVACIÓN", portrait: "none", text: "Detrás de una cortina lateral hay figuras descartadas de hojalata y porcelana rota, cubiertas de polvo." },
        { speaker: "OBSERVACIÓN", portrait: "none", text: "Sus cascos y proporciones se parecen inquietantemente a tu propio chasis. Nadie las volvió a subir al escenario." }
    ];
}

export function getCamerinoSaphyDialogue(intermissionNum = 1, save = {}) {
    const aff = save?.affinity || 0;
    const warm = aff >= 3;

    if (intermissionNum === 1) {
        if (warm) {
            return [
                { speaker: "SAPHYNIEL", portrait: "smug",    voiceSrc: "assets/audio/voice/story/z2_cam1_warm_1.mp3", voiceDurationSec: 5.75, voiceVol: 1.12, radioStatic: false, text: "«La Princesa más terrible de todos los tiempos»... qué libreto tan cursi, ¿no?" },
                { speaker: "SAPHYNIEL", portrait: "neutral", voiceSrc: "assets/audio/voice/story/z2_cam1_warm_2.mp3", voiceDurationSec: 5.94, voiceVol: 1.12, radioStatic: false, text: "Aunque... mira las invitaciones del tocador. Nadie pasó siquiera a recogerlas." },
                { speaker: "SAPHYNIEL", portrait: "happy",   voiceSrc: "assets/audio/voice/story/z2_cam1_warm_3.mp3", voiceDurationSec: 5.15, voiceVol: 1.12, radioStatic: false, text: "Descansa un segundo y habla con M3R. Yo quiero saber cómo termina esto." }
            ];
        }
        return [
            { speaker: "SAPHYNIEL", portrait: "neutral", voiceSrc: "assets/audio/voice/story/z2_cam1_cold_1.mp3", voiceDurationSec: 4.18, voiceVol: 1.12, radioStatic: false, text: "Vaya obra tan cursi. Ni siquiera tiene público real." },
            { speaker: "SAPHYNIEL", portrait: "worried", voiceSrc: "assets/audio/voice/story/z2_cam1_cold_2.mp3", voiceDurationSec: 5.60, voiceVol: 1.12, radioStatic: false, text: "Es raro... las invitaciones están listas y la tinta apenas se corrió en la fecha." },
            { speaker: "SAPHYNIEL", portrait: "neutral", voiceSrc: "assets/audio/voice/story/z2_cam1_cold_3.mp3", voiceDurationSec: 4.83, voiceVol: 1.12, radioStatic: false, text: "Pasa a prepararte. Cuando cruces esa cortina empezará el segundo acto." }
        ];
    }

    if (intermissionNum >= 3) {
        return [
            { speaker: "SAPHYNIEL", portrait: "neutral", voiceSrc: "assets/audio/voice/story/z2_cam3_1.mp3", voiceDurationSec: 5.93, voiceVol: 1.12, radioStatic: false, text: "Se oyen pasos ligeros allá arriba, detrás de la tramoya. Creo que ya nos estaba esperando." },
            { speaker: "SAPHYNIEL", portrait: "sad",     voiceSrc: "assets/audio/voice/story/z2_cam3_2.mp3", voiceDurationSec: 8.53, voiceVol: 1.12, radioStatic: false, text: "No te apresures. Revisa tus cosas con M3R si te hace falta algo… y cuando estés listo, cruza hacia el escenario." },
            { speaker: "SAPHYNIEL", portrait: "happy",   voiceSrc: "assets/audio/voice/story/z2_cam3_3.mp3", voiceDurationSec: 5.10, voiceVol: 1.12, radioStatic: false, text: "Voy a quedarme aquí escuchando todo. Pase lo que pase, quédate hasta el final." }
        ];
    }
    // Intermedio II — Saphyniel accidentally finishes a line from the script from memory!
    return [
        { speaker: "SAPHYNIEL", portrait: "neutral", voiceSrc: "assets/audio/voice/story/z2_cam2_1.mp3", voiceDurationSec: 3.77, voiceVol: 1.12, radioStatic: false, text: "El narrador dijo que nadie viene a ver a una princesa sola..." },
        { speaker: "SAPHYNIEL", portrait: "sad",     voiceSrc: "assets/audio/voice/story/z2_cam2_2.mp3", voiceDurationSec: 4.38, voiceVol: 1.12, radioStatic: false, text: "«...pero siempre suben al escenario si les das una villana a quien detener»." },
        { speaker: "SAPHYNIEL", portrait: "neutral", voiceSrc: "assets/audio/voice/story/z2_cam2_3.mp3", voiceDurationSec: 4.98, voiceVol: 1.12, radioStatic: false, text: "...Es un cuento muy obvio. Cualquiera adivina la frase. Ve a cerrar el telón." }
    ];
}

export function getCamerinoM3RLines(intermissionNum = 1) {
    if (intermissionNum === 1) {
        return [
            { speaker: "UNIDAD-M3R", portrait: "none", text: "Adelante al camerino. Guardé algunas cosas útiles entre las cajas de utilería." },
            { speaker: "UNIDAD-M3R", portrait: "none", text: "El viejo apuntador lleva mucho tiempo arreglando esa cinta de aplausos para que ella no se sienta sola." }
        ];
    }
    if (intermissionNum >= 3) {
        return [
            { speaker: "UNIDAD-M3R", portrait: "none", text: "Última parada antes del acto final. Si te falta curación o algún ajuste, ahora es el momento." },
            { speaker: "UNIDAD-M3R", portrait: "none", text: "Cuando cruces esa puerta, el escenario será solo de ustedes dos." }
        ];
    }
    return [
        { speaker: "UNIDAD-M3R", portrait: "none", text: "Última pausa antes del estreno. Es raro ver a alguien llegar hasta aquí atrás." },
        { speaker: "UNIDAD-M3R", portrait: "none", text: "Solo mírala un momento cuando caiga su máscara. No pide mucho." }
    ];
}

export function getPrincessIntroLines() {
    return [
        { speaker: "PRINCESA MALVADA", portrait: "none", text: "Al fin. Alguien subió al escenario para detenerme. ¡Tiembla, que hoy soy muy, muy, muy malvada!" }
    ];
}

export function getPrincessDefeatLines(save = {}) {
    const firstClear = !(save?.theaterCleared);
    if (firstClear) {
        return [
            { speaker: "PRINCESA MALVADA", portrait: "none", text: "...Vaya. Qué calma tan bonita." },
            { speaker: "PRINCESA MALVADA", portrait: "none", text: "Pintamos el bosque, guardamos las invitaciones, subimos el altavoz... y al final tuve que ponerme esta máscara para que te quedaras." },
            { speaker: "PRINCESA MALVADA", portrait: "none", text: "Gracias por quedarte a ver el cierre. De verdad." },
            { speaker: "EL NARRADOR", portrait: "none", text: "Se apaga el altavoz de aplausos grabados. Por primera vez en mucho tiempo, la sala escucha un aplauso de verdad." },
            { speaker: "EL NARRADOR", portrait: "none", text: "Buenas noches. Gracias por haber venido." }
        ];
    }
    return [
        { speaker: "PRINCESA MALVADA", portrait: "none", text: "Otra vez te quedaste hasta el cierre... ya ni necesito la cinta de aplausos." },
        { speaker: "EL NARRADOR", portrait: "none", text: "Buenas noches. El telón descansa por hoy." }
    ];
}
