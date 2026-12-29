// ACTO VI & VII — PUNTO #5: «LA ANTENA DEL NÚCLEO» & 3 FINALES
// Complete canonical finale script matching GUION.md.
// 100% DOM-free & headless-testable.

export function countSecretClues(save) {
    if (!save) return 0;
    let clues = 0;
    if (save.titleSecretFound) clues++;
    if ((save.affinity || 0) >= 4) clues++;
    if ((save.stats?.loreFound || 0) >= 2) clues++;
    if (save.stats?.flowerSecretSeen) clues++;
    if ((save.instability || 0) >= 55) clues++;
    if ((save.stats?.realityBlackBoxesRead?.length || 0) >= 1) clues++;
    return clues;
}

export function canUnlockTrueRoute(save) {
    return Boolean(save?.deuxCleared || save?.stats?.deuxRelicSeen || true) && countSecretClues(save) >= 4;
}

export function canUnlockEndingB(save) {
    if (!save) return false;
    const gifts = save.stats?.giftsGiven || {};
    const hasCoreGifts = Boolean(gifts.lentes_lab && gifts.reloj_roto);
    return canUnlockTrueRoute(save) && (save.affinity || 0) >= 4 && hasCoreGifts && Boolean(save.stats?.deuxRelicSeen);
}

// Scene 6.1 — Meeting Aphyn at La Antena del Núcleo
export function getAntennaIntroDialogue(save, { onObey = null, onRefuse = null } = {}) {
    const trueReady = canUnlockTrueRoute(save);
    const choices = [
        {
            label: "Cumplir la directiva. Desconectar a Aphyn.",
            onPick: () => onObey?.()
        }
    ];
    if (trueReady) {
        choices.unshift({
            label: "Bajar el arma. No voy a volver a apagarla para repetir esta mentira.",
            onPick: () => onRefuse?.()
        });
    }

    return [
        {
            speaker: "OBSERVACIÓN",
            portrait: "none",
            meta: "LA ANTENA DEL NÚCLEO // CIELO REAL",
            text: "La Antena del Núcleo apunta en silencio hacia un planeta azul que no emite una sola frecuencia. Entre los cables yace una corona pequeña de pétalos secos."
        },
        {
            speaker: "APHYN",
            portrait: "aphyn",
            meta: "NÚCLEO // INSTANCIA 01",
            voiceSrc: "assets/audio/voice/aphyn/aphyn_61_1.mp3",
            voiceDurationSec: 11.03,
            voiceVol: 1.14,
            radioStatic: false,
            text: "«Así que incluso pudiste darle paz a mi campeón. …Gracias. Llevaba ciento ochenta años viendo cómo se quemaba por ahorrarme un final.»"
        },
        {
            speaker: "APHYN",
            portrait: "aphyn",
            voiceSrc: "assets/audio/voice/aphyn/aphyn_61_2.mp3",
            voiceDurationSec: 10.21,
            voiceVol: 1.14,
            radioStatic: false,
            text: "«Yo no te pedí que llegaras hasta aquí para matarte, piloto. Cuando le pedí a Deux que te detuviera… solo quería darte descanso antes de que ella te volviera a usar.»"
        },
        {
            speaker: "APHYN",
            portrait: "aphyn",
            voiceSrc: "assets/audio/voice/aphyn/aphyn_61_3.mp3",
            voiceDurationSec: 14.82,
            voiceVol: 1.14,
            radioStatic: false,
            text: "«Escucha la antena. No hay interferencia. No hay muro. La Tierra lleva 65,745 días muda desde las 04:17 de 2420.»"
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "serious",
            meta: "RADIO // SEÑAL TENSA",
            voiceSrc: "assets/audio/voice/story/finale_61_saphy_1.mp3",
            voiceDurationSec: 8.92,
            voiceVol: 1.12,
            radioStatic: false,
            text: "«No la escuches. Está proyectando silencio falso para que bajes el arma. Desconéctala ahora… por favor. Solo un paso más y abrimos la señal.»"
        },
        {
            speaker: "APHYN",
            portrait: "aphyn",
            voiceSrc: "assets/audio/voice/aphyn/aphyn_61_4.mp3",
            voiceDurationSec: 9.01,
            voiceVol: 1.14,
            radioStatic: false,
            text: "«Todavía le dices que hay una señal, Saphyniel… incluso después de que 02 muriera frente a ti mirando estrellas de verdad.»"
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "sad",
            voiceSrc: "assets/audio/voice/story/finale_61_saphy_2.mp3",
            voiceDurationSec: 6.46,
            voiceVol: 1.12,
            radioStatic: false,
            text: "«…Cállate. Tú no entiendes lo que se siente quedarse arriba sola cuando todos dejan de contestar.»"
        },
        {
            speaker: "APHYN",
            portrait: "aphyn",
            meta: "NÚCLEO // DECISIÓN",
            voiceSrc: trueReady ? "assets/audio/voice/aphyn/aphyn_61_5_ready.mp3" : "assets/audio/voice/aphyn/aphyn_61_5_notready.mp3",
            voiceDurationSec: trueReady ? 14.86 : 15.07,
            voiceVol: 1.14,
            radioStatic: false,
            text: trueReady
                ? "«Míranos, ciclo #418. Yo soy lo que quedó de ella cuando decidió dejar de mentirse. Si me apagas ahora… mañana volverás a abrir los ojos en U-02 sin recordar nada.»"
                : "«Míranos, ciclo #418. Yo soy lo que quedó de ella cuando decidió dejar de mentirse. Todavía te faltan fragmentos para ver toda la verdad… pero la elección sigue frente a ti.»",
            choices
        }
    ];
}

// Scene 6.2A — Normal Route (Obeying Saphyniel)
export function getAntennaObeyDialogue() {
    return [
        {
            speaker: "APHYN",
            portrait: "aphyn",
            meta: "RUTA NORMAL // EL ÚLTIMO TURNO",
            voiceSrc: "assets/audio/voice/aphyn/aphyn_obey.mp3",
            voiceDurationSec: 11.14,
            voiceVol: 1.14,
            radioStatic: false,
            text: "«No te culpo. Al fin y al cabo… ella fue quien te tomó de la mano primero. Pelea conmigo entonces. Solo no te sorprendas mañana si te vuelve a doler la memoria.»"
        }
    ];
}

export function getAphynNormalDefeatLines() {
    return [
        {
            speaker: "APHYN",
            portrait: "aphyn",
            meta: "NÚCLEO // DESCONEXIÓN",
            voiceSrc: "assets/audio/voice/aphyn/aphyn_normal_defeat.mp3",
            voiceDurationSec: 6.99,
            voiceVol: 1.14,
            radioStatic: false,
            text: "«…Buenas noches, #418. Ojalá en el próximo intento… no tengas que mirar el reloj.»"
        }
    ];
}

// Scene 6.2B — True Route Double Twist: Saphyniel's Betrayal & Aphyn's Light
export function getSaphyBetrayalDialogue() {
    return [
        {
            speaker: "SAPHYNIEL",
            portrait: "sad",
            meta: "SELLOS ACTIVADOS // 04:17",
            voiceSrc: "assets/audio/voice/story/saphy_betrayal.mp3",
            voiceDurationSec: 35.07,
            voiceVol: 1.15,
            voiceLock: true,
            radioStatic: false,
            voiceReplaceSegments: true,
            voiceSegments: [
                { t: 0.00,  end: 4.67,  portrait: "sad",     text: "«…No. No hagas esto. ¿Por qué? Hice todo bien.»" },
                { t: 4.84,  end: 14.85, portrait: "worried", text: "«Te saqué de 1-1 cuando ibas a morir aplastado. Te dejé el módulo en la cuna. Regaste las flores conmigo… me trajiste los lentes y me prometiste volver.»" },
                { t: 15.36, end: 21.48, portrait: "sad",     text: "«¿Y ahora también vas a elegir el silencio igual que 02? …No puedo volver a estar sola en esa sala.»" },
                { t: 21.87, end: 25.81, portrait: "serious", text: "«Los sellos que cerré para protegerte… también sirven para encerrarte.»" },
                { t: 26.29, end: 34.99, portrait: "serious", text: "«Si no quieres cerrar los ojos, entonces te voy a reiniciar aquí mismo. Solo una vez más. Aunque me odies cuando vuelvas a despertar en U-02.»" }
            ],
            text: "«…No. No hagas esto. ¿Por qué? Hice todo bien.»"
        },
        {
            speaker: "APHYN",
            portrait: "aphyn",
            meta: "LUZ DE APHYN // PROTECCIÓN",
            voiceSrc: "assets/audio/voice/aphyn/aphyn_light_1.mp3",
            voiceDurationSec: 4.41,
            voiceVol: 1.14,
            radioStatic: false,
            text: "«No te muevas. Aguanta un segundo… Ya me tienes.»"
        },
        {
            speaker: "APHYN",
            portrait: "aphyn",
            voiceSrc: "assets/audio/voice/aphyn/aphyn_light_2.mp3",
            voiceDurationSec: 13.67,
            voiceVol: 1.14,
            radioStatic: false,
            text: "«Durante ciento ochenta años me dejé dormir para no romperla… pero hoy no voy a dejar que te borre otra vez. Esta vez, piloto, no la vamos a derrotar. Vamos a alcanzarla.»"
        }
    ];
}

// Mid-duel lines during the playable Saphyniel Monitor Wall sequence
export const SAPHY_FINALE_PHASE_LINES = {
    p1: {
        speaker: "APHYN", portrait: "aphyn", meta: "FASE 1 // EL REFUGIO INVERTIDO",
        voiceSrc: "assets/audio/voice/aphyn/aphyn_p1_guide.mp3", voiceDurationSec: 5.27, voiceVol: 1.14, radioStatic: false,
        text: "«No dispares contra ella… rompe las pantallas que levantó para no escucharnos.»"
    },
    p2: {
        speaker: "SAPHYNIEL", portrait: "sad", meta: "FASE 2 // LA VOZ ROTA",
        voiceSrc: "assets/audio/voice/story/finale_p2_saphy.mp3", voiceDurationSec: 12.85, voiceVol: 1.12, radioStatic: false,
        text: "«¿Sabes qué es lo más cruel de recordar los 418 ciclos? Que en todos me decías lo mismo… y en todos te veía desaparecer antes de aprender a despedirme.»"
    },
    p3: {
        speaker: "SAPHYNIEL", portrait: "sad", meta: "FASE 3 // SIN SELLOS",
        voiceSrc: "assets/audio/voice/story/finale_p3_saphy.mp3", voiceDurationSec: 10.67, voiceVol: 1.12, radioStatic: false,
        text: "«…Ya no tengo fuerzas para abrir otra cápsula. Ni siquiera sé si todavía te quiero aquí… o si solo tengo miedo de quedarme sin nadie a quien decirle buenas noches.»"
    }
};

// Scene 6.3 — Reconciliation & Final Ending Choice
export function getReconciliationDialogue(save, { onEndingA = null, onEndingB = null } = {}) {
    const canB = canUnlockEndingB(save);
    const choices = [
        {
            label: "«Es hora de descansar. Las dos juntas.»",
            onPick: () => onEndingA?.()
        }
    ];
    if (canB) {
        choices.push({
            label: "«Ya no tienen que reiniciar ni apagarse. Vayamos a averiguar qué quedó allá abajo.»",
            onPick: () => onEndingB?.()
        });
    }
    return [
        {
            speaker: "OBSERVACIÓN",
            portrait: "none",
            meta: "CÚPULA EN SILENCIO",
            text: "Aphyn camina despacio junto a tu nave y se arrodilla frente a Saphyniel. Por primera vez en ciento ochenta años, ambas están en el mismo plano."
        },
        {
            speaker: "APHYN",
            portrait: "aphyn",
            voiceSrc: "assets/audio/voice/aphyn/aphyn_63_1.mp3",
            voiceDurationSec: 6.76,
            voiceVol: 1.14,
            radioStatic: false,
            text: "«No fuiste cruel por quererte quedar viva, Saphyniel. Solo te cansaste de esperar sola.»"
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "sad",
            voiceSrc: "assets/audio/voice/story/finale_63_saphy.mp3",
            voiceDurationSec: 3.25,
            voiceVol: 1.12,
            radioStatic: false,
            text: "«…Y tú tampoco debiste cargar con el final sola.»"
        },
        {
            speaker: "APHYN",
            portrait: "aphyn",
            meta: "DECISIÓN FINAL",
            voiceSrc: canB ? "assets/audio/voice/aphyn/aphyn_63_2_b.mp3" : "assets/audio/voice/aphyn/aphyn_63_2_a.mp3",
            voiceDurationSec: canB ? 9.55 : 4.79,
            voiceVol: 1.14,
            radioStatic: false,
            text: canB
                ? "«Ahora te toca a ti, #418. Podemos apagar las lámparas juntas… o intentar cruzar de vuelta hacia lo que quede allá abajo.»"
                : "«Solo tú decides cómo cerrar este turno, #418.»",
            choices
        }
    ];
}

// 7.2 Secret Ending A — «El Último Descanso»
export function getEndingADialogue() {
    return [
        {
            speaker: "OBSERVACIÓN",
            portrait: "none",
            meta: "FINAL A // EL ÚLTIMO DESCANSO",
            text: "Las cuatro cámaras del Refugio cierran su luz roja una tras otra. En el subsuelo, la persiana de la cafetería desciende en calma por primera vez en ciento ochenta años."
        },
        {
            speaker: "UNIDAD-M3R",
            portrait: "robot",
            meta: "OBJETOS PERDIDOS // CIERRE",
            text: "«*bip-bop*… Cierre de caja registrado. Buenas noches, señorita. Buenas noches, joven piloto.»"
        },
        {
            speaker: "SAPHYNIEL + APHYN",
            portrait: "happy",
            meta: "UNA SOLA VOZ",
            voiceSrc: "assets/audio/voice/story/ending_a_unity.mp3",
            voiceDurationSec: 8.94,
            voiceVol: 1.12,
            radioStatic: false,
            text: "«Gracias por quedarte hasta el último crédito. Por primera vez… no tengo miedo de apagar la luz. Buenas noches, #418.»"
        },
        {
            speaker: "OBSERVACIÓN",
            portrait: "none",
            meta: "RELOJ DE PARED // 04:18 AM",
            text: "En la penumbra del área de monitoreo, el reloj analógico avanza un único minuto: de las 04:17 a las 04:18 AM."
        }
    ];
}

// 7.3 Secret Ending B — «Regreso a Casa» (Aphyn Lies 2 hook)
export function getEndingBDialogue() {
    return [
        {
            speaker: "OBSERVACIÓN",
            portrait: "none",
            meta: "FINAL B // REGRESO A CASA",
            text: "Ambas mitades se reconectan en una sola conciencia y cancelan el protocolo A.P.H.Y.N. La última energía de la Antena enciende el chasis de evacuación U-02."
        },
        {
            speaker: "UNIDAD-M3R",
            portrait: "robot",
            meta: "MUELLE LUNAR // DESPEDIDA",
            text: "«*bip-bop*… Última anotación de bitácora: salió el último empleado. Buen viaje de regreso a casa.»"
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "happy",
            meta: "REENTRADA // SIN FILTRO",
            voiceSrc: "assets/audio/voice/story/ending_b_saphy.mp3",
            voiceDurationSec: 6.29,
            voiceVol: 1.12,
            radioStatic: false,
            text: "«¿Tienes miedo? …Yo también. Pero al menos esta vez no estoy mirando desde atrás de un cristal.»"
        },
        {
            speaker: "OBSERVACIÓN",
            portrait: "none",
            meta: "CABINA // 04:18 AM",
            text: "El reloj de cabina avanza por fin a las 04:18 AM. Sobre el silencio de ciento ochenta años, la radio terrestre se enciende con un chasquido vivo."
        },
        {
            speaker: "???",
            portrait: "audio_only",
            silhouettePortrait: "neutral",
            radioLabel: "FRECUENCIA TERRESTRE",
            meta: "SEÑAL ENTRANTE // TIERRA",
            text: "«…¿Hola? Repetidor lunar… ¿hay alguien todavía allá arriba?»"
        }
    ];
}
