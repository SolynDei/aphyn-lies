// Saphyniel Console Data & Pure Logic (Topics, Contextual Quip, Guidance Compass, Memory CGs & Chess Puzzles)
// 100% DOM-free & unit-testable in Node.js.

import { addInstability, getDivergenceTier } from "../core/save.js";
import { WEAPONS_REGISTRY } from "./catalog.js";

export const GIFT_DUPLICATE_TOKEN_REWARD = 2;

export const CONSOLE_TOPICS = [
    {
        id: "topic_lluvia",
        title: "La lluvia",
        tag: "MEMORIA",
        sub: "Archivos de audio de la Tierra",
        minAff: 0,
        lines: (save, { onInstability } = {}) => [
            {
                speaker: "SAPHYNIEL",
                portrait: (save?.affinity || 0) >= 2 ? "sad" : "neutral",
                meta: "ARCHIVO // LLUVIA",
                text: (save?.affinity || 0) >= 2
                    ? "En los archivos solo quedó estática parecida a la de mi consola. A veces la dejo baja mientras duermes en el Refugio."
                    : "La estación conserva registros meteorológicos antiguos. No son relevantes para la purga, aunque varios pilotos preguntaban por ellos.",
                choices: [
                    {
                        label: "«Suena parecido al viento del casco.»",
                        replyPortrait: "happy",
                        reply: "…Supongo que algo de la Tierra se coló en los cables."
                    },
                    {
                        label: "«¿Tú llegaste a verla de verdad?»",
                        onPick: () => { addInstability(save, 3); onInstability?.(3); },
                        replyPortrait: "sad",
                        reply: "…Solo en fotos borrosas del laboratorio. Cambiemos de archivo, piloto."
                    }
                ]
            }
        ]
    },
    {
        id: "topic_m3r",
        title: "UNIDAD-M3R",
        tag: "ESTACIÓN",
        sub: "La chatarra de los pasillos",
        minAff: 0,
        lines: (save) => [
            {
                speaker: "SAPHYNIEL",
                portrait: "neutral",
                meta: "ARCHIVO // M3R",
                text: "Nunca le di permiso para abrir un mostrador en los pasillos. Dice que solo «cuida cosas que otros olvidaron».",
                choices: [
                    {
                        label: "«Al menos hace compañía en el turno.»",
                        replyPortrait: (save?.affinity || 0) >= 2 ? "happy" : "neutral",
                        reply: "…Eso sí. Sus lámparas amarillas hacen menos frío este lugar."
                    },
                    {
                        label: "«¿De dónde saca tantos recuerdos?»",
                        replyPortrait: "serious",
                        reply: "De turnos que cerraron hace mucho. No te quedes mirando las etiquetas demasiado tiempo."
                    }
                ]
            }
        ]
    },
    {
        id: "topic_tierra",
        title: "La Tierra",
        tag: "HORIZONTE",
        sub: "El silencio al otro lado de la antena",
        minAff: 0,
        lines: (save, { onInstability } = {}) => [
            {
                speaker: "SAPHYNIEL",
                portrait: "serious",
                meta: "ARCHIVO // ANTENA",
                text: "Desde el ventanal del Invernadero se ve entera. Azul, quieta y demasiado lejos para gritarle.",
                choices: [
                    {
                        label: "«Volveremos a abrir la señal.»",
                        replyPortrait: (save?.affinity || 0) >= 2 ? "sad" : "neutral",
                        reply: "…Ojalá bastara con cambiar una pieza LED para que alguien conteste."
                    },
                    {
                        label: "«¿Y si ya nadie responde ahí abajo?»",
                        onPick: () => { addInstability(save, 4); onInstability?.(4); },
                        replyPortrait: "serious",
                        reply: "No digas eso frente al micrófono. La directiva no admite ruido."
                    }
                ]
            }
        ]
    },
    {
        id: "topic_derrotas",
        title: "Tus últimas derrotas",
        tag: "TELEMETRÍA",
        sub: "Cómo terminó tu último descenso",
        minAff: 0,
        when: (save) => (save?.attempts || 0) >= 1,
        lines: (save) => {
            const last = save?.lastDeath;
            const zone = last?.floor || save?.highestFloor || 1;
            const by = last?.by || "el sector";
            return [
                {
                    speaker: "SAPHYNIEL",
                    portrait: (save?.affinity || 0) >= 3 ? "worried" : "neutral",
                    meta: "TELEMETRÍA // RETORNO",
                    text: last
                        ? `Último registro: caíste en Zona ${zone} contra ${by}. Te saqué con el pulso al límite.`
                        : `Llevas ${save?.attempts || 0} descenso(s) registrados. El enlace de extracción sigue estable.`,
                    choices: [
                        {
                            label: "«En el próximo intento llego más lejos.»",
                            replyPortrait: "happy",
                            reply: "Más te vale. No me gusta ver el reloj de tu casco parpadear en rojo."
                        },
                        {
                            label: "«¿Cómo logras sacarme siempre a tiempo?»",
                            replyPortrait: "serious",
                            reply: "Costumbre de turno. Y porque no pienso soltar la palanca."
                        }
                    ]
                }
            ];
        }
    },
    {
        id: "topic_camaras",
        title: "Las cuatro cámaras",
        tag: "VIGILANCIA",
        sub: "Por qué siempre siguen tu nave",
        minAff: 1,
        lines: (save, { onInstability } = {}) => [
            {
                speaker: "SAPHYNIEL",
                portrait: "neutral",
                meta: "SEGURIDAD // REFUGIO",
                text: "No me gusta tener los monitores mirando paredes vacías. Si giran hacia ti es solo porque ahora hay algo vivo que seguir.",
                choices: [
                    {
                        label: "«No me molesta que vigiles.»",
                        replyPortrait: "happy",
                        reply: "…Gracias, piloto. Así este lado del vidrio pesa un poco menos."
                    },
                    {
                        label: "«A veces siento que ya conoces este cuarto.»",
                        onPick: () => { addInstability(save, 3); onInstability?.(3); },
                        replyPortrait: "serious",
                        reply: "Son mis cámaras, por supuesto que lo conozco."
                    }
                ]
            }
        ]
    },
    {
        id: "topic_0417",
        title: "El reloj 04:17",
        tag: "CLASIFICADO",
        sub: "La hora congelada en el mural",
        minAff: 2,
        when: (save) => Boolean(save?.stats?.giftsGiven?.reloj_roto || save?.theaterCleared || save?.deuxCleared),
        lines: (save, { onInstability } = {}) => [
            {
                speaker: "SAPHYNIEL",
                portrait: "sad",
                meta: "REGISTRO // 04:17 AM",
                text: "Todo en el Relicario quedó detenido en el mismo minuto. No es un error de batería: nadie tuvo valor de ponerlo en hora.",
                choices: [
                    {
                        label: "«Cuando todo termine, avanzaremos el reloj.»",
                        onPick: () => { addInstability(save, 3); onInstability?.(3); },
                        replyPortrait: "sad",
                        reply: "…Me gusta cómo suena eso, aunque no sepa si el mañana existe."
                    }
                ]
            }
        ]
    }
];

export function selectConsoleTopicCards(save, max = 3) {
    const readMap = save?.topicsRead || {};
    const aff = save?.affinity || 0;
    const eligible = CONSOLE_TOPICS.filter((t) => aff >= (t.minAff || 0) && (!t.when || t.when(save)));
    const unread = eligible.filter((t) => !readMap[t.id]);
    const read = eligible.filter((t) => Boolean(readMap[t.id]));
    return [...unread, ...read].slice(0, max).map((t) => ({
        ...t,
        isNew: !readMap[t.id]
    }));
}

export function getContextualQuip(save) {
    if (!save) return "Canal del Refugio operativo.";
    if (save.m3rEquippedOutfit === "glitch0417") {
        return "…Todavía no me explico por qué le dejaste ese atuendo 04:17 al robot.";
    }
    if ((save.activePacts?.length || 0) > 0) {
        return `Altar de Pactos activo (${save.activePacts.length}). No te confíes ahí abajo.`;
    }
    if (save.lastDeath?.floor >= 3) {
        return "La Realidad no perdona un parpadeo. Tómate un segundo antes de bajar.";
    }
    if (save.equippedWeapon && save.equippedWeapon !== "pulse" && WEAPONS_REGISTRY[save.equippedWeapon]) {
        return `Buena elección con ${WEAPONS_REGISTRY[save.equippedWeapon].name}. Se ve limpia en el radar.`;
    }
    const tier = getDivergenceTier(save);
    if ((save.affinity || 0) >= 4) return "Me alegra verte entero frente al monitor, piloto.";
    if (tier !== "low") return "Tus registros muestran dudas recientes… procura no perder el enfoque.";
    return "Canal del Refugio en línea. ¿Qué necesitas revisar?";
}

// Dynamic ME SIENTO PERDIDO guidance compass (1 primary objective + up to 2 secondary hints)
export function buildGuidanceCompass(save) {
    const q = save?.refugioQuest || {};
    const primary = (() => {
        if (!q.cableInstalled) {
            return q.cableFound
                ? { tag: "PRINCIPAL · RESTAURACIÓN", title: "Instalar el Cable de Energía", desc: "Ya lo llevas contigo. Úsalo en la consola del Área de Monitoreo." }
                : { tag: "PRINCIPAL · RESTAURACIÓN", title: "Buscar el Cable de Energía", desc: "Está en la Habitación de Inicio de la Zona 1 (El Tablero). Es obligatorio para encender el Refugio al 100%." };
        }
        if (!q.tvRepaired) {
            return (q.ledParts || 0) >= 3
                ? { tag: "PRINCIPAL · RESTAURACIÓN", title: "Reparar el Panel LED", desc: "Reuniste 3/3 Partes LED. Regresa al monitor oeste para recuperar el video." }
                : { tag: "PRINCIPAL · RESTAURACIÓN", title: `Reunir Partes de Monitor LED (${q.ledParts || 0}/3)`, desc: "Caen al limpiar salas de combate en el Búnker." };
        }
        if (!q.micInstalled) {
            return q.micFound
                ? { tag: "PRINCIPAL · RESTAURACIÓN", title: "Instalar el Micrófono", desc: "Lo recogiste en la Zona de Descanso. Conéctalo en la consola." }
                : { tag: "PRINCIPAL · RESTAURACIÓN", title: "Recoger el Micrófono al Sur", desc: "Baja a la Zona de Descanso del Refugio para abrir el canal de voz bidireccional." };
        }
        if (!save?.enemiesDefeated?.chess_boss && !save?.theaterCleared && (save?.clears || 0) < 1) {
            return { tag: "PRINCIPAL · ZONA 1", title: "Derrotar al Peón Jefe de El Tablero", desc: "Desciende por el portal izquierdo del Salón Central y avanza hasta el final del Piso 1." };
        }
        if (!save?.theaterCleared) {
            return { tag: "PRINCIPAL · ZONA 2", title: "Superar El Gran Teatro", desc: "El portal central dorado ya está abierto. Enfrenta a La Princesa en el Acto Final." };
        }
        if (!save?.deuxCleared) {
            return { tag: "PRINCIPAL · ZONA 3", title: "Alcanzar Plaza 04:17 en La Realidad", desc: "Cruza el portal derecho cian y defiende los nodos hasta encontrar a Deux." };
        }
        return { tag: "PRINCIPAL · NÚCLEO", title: "Cruzar hacia la Antena del Núcleo", desc: "El umbral de Plaza 04:17 está despejado. Aún puedes completar recuerdos, el Bestiario o los Pactos." };
    })();

    const secondary = [];
    if (!save?.unlockedGreenhouse) {
        secondary.push({ tag: "BASE · INVERNADERO", title: "Abrir Invernadero (4 Flores)", desc: "Acércate a la compuerta noreste para desbloquear el cultivo de Semillas y Pétalos Lunares." });
    } else if ((save?.petals || 0) > 0) {
        secondary.push({ tag: "INVERNADERO", title: `Pétalos Lunares (${save.petals})`, desc: "Guardados aparte de tus Flores de mejora; puedes entregarlos en obsequios si lo deseas." });
    }
    if (!save?.unlockedWing && secondary.length < 2) {
        secondary.push({ tag: "BASE · ARMERÍA", title: "Abrir Armería (6 Flores)", desc: "Acércate a la compuerta sureste para acceder a armas, módulos y la entrada al Museo." });
    }
    if ((save?.gifts?.length || 0) > 0 && secondary.length < 2) {
        secondary.push({ tag: "RECUERDOS", title: `Reliquia pendiente (${save.gifts.length})`, desc: "Cada reliquia única guarda su escena en la Vitrina de Recuerdos de tu Zona de Descanso." });
    }
    if (save?.unlockedWing && secondary.length < 2) {
        secondary.push({ tag: "OPCIONAL · REFUGIO", title: "Pactos y Archivo Holográfico", desc: "El Altar de Pactos sube recompensas y la Armería guarda el Bestiario con SAN-TIER 67." });
    }
    if ((Object.keys(save?.chessPuzzlesSolved || {}).length) < CHESS_PUZZLES.length && secondary.length < 2) {
        secondary.push({ tag: "OPCIONAL · TABLERO", title: "Tablero de Zona 1", desc: "Quedan mates rápidos por resolver en la opción Jugar algo." });
    }
    return {
        primary,
        secondary: secondary.slice(0, 2),
        chips: [
            { label: "RESTAURACIÓN", ok: Boolean(q.locatorGiven), val: q.locatorGiven ? "LISTA" : "EN CURSO" },
            { label: "INVERNADERO", ok: Boolean(save?.unlockedGreenhouse), val: save?.unlockedGreenhouse ? "ABIERTO" : "4 FLORES" },
            { label: "ARMERÍA", ok: Boolean(save?.unlockedWing), val: save?.unlockedWing ? "ABIERTA" : "6 FLORES" },
            { label: "ZONA 2", ok: Boolean(save?.enemiesDefeated?.chess_boss || save?.theaterCleared), val: (save?.enemiesDefeated?.chess_boss || save?.theaterCleared) ? "ABIERTA" : "SELLADA" },
            { label: "ZONA 3", ok: Boolean(save?.theaterCleared || save?.deuxCleared), val: (save?.theaterCleared || save?.deuxCleared) ? "ABIERTA" : "SELLADA" }
        ]
    };
}

// Unlockable Fullscreen Memory CG Scenes (shared across gifts, outfits & M3R collectibles!)
export const MEMORY_CG_SCENES = [
    {
        id: "lentes_lab",
        title: "Lentes de Laboratorio",
        tag: "RELIQUIA · I",
        hint: "Entrega los Lentes de Laboratorio desde «DAR OBSEQUIO».",
        voiceSrc: "assets/audio/voice/story/gift_lentes.mp3",
        lines: [
            { portrait: "surprised", text: "«…¿Unos lentes sin aumento? No me digas: la chatarra ambulante de los pasillos.»" },
            { portrait: "actually",  text: "«Téc-ni-ca-men-te, unidad operativa, los parámetros lunares exigen disciplina absoluta y cero distracciones…»" },
            { portrait: "happy",     text: "«Jaja… así sonaba la doctora que diseñó esta estación.»" },
            { portrait: "sad",       text: "«…Ella siempre se los quitaba cuando sonreía. Gracias, piloto. Los guardaré bien.»" }
        ]
    },
    {
        id: "reloj_roto",
        title: "Reloj Detenido (04:17)",
        tag: "RELIQUIA · II",
        hint: "Entrega el Reloj Detenido desde «DAR OBSEQUIO».",
        voiceSrc: "assets/audio/voice/story/gift_reloj.mp3",
        lines: [
            { portrait: "worried", text: "«Espera… ¿ese reloj marca las 04:17?»" },
            { portrait: "sad",     text: "«Fue la hora exacta en la que la antena dejó de responder. Creí haberlo escondido bajo el teatro.»" },
            { portrait: "worried", text: "«Gracias por dármelo en lugar de quedártelo, piloto. …De verdad.»" }
        ]
    },
    {
        id: "cinta_blanca",
        title: "Cinta Blanca",
        tag: "RELIQUIA · III",
        hint: "Entrega la Cinta Blanca desde «DAR OBSEQUIO».",
        voiceSrc: "assets/audio/voice/story/gift_cinta.mp3",
        lines: [
            { portrait: "neutral", text: "«¿Una cinta blanca? No tiene ningún uso táctico para el chasis ni para el reactor…»" },
            { portrait: "happy",   text: "«¿Me la trajiste solo porque pensaste que me gustaría? Qué gesto tan amable. …Gracias.»" }
        ]
    },
    {
        id: "flor_cristal",
        title: "Flor de Cristal",
        tag: "RELIQUIA · IV",
        hint: "Entrega la Flor de Cristal desde «DAR OBSEQUIO».",
        voiceSrc: "assets/audio/voice/story/gift_flor.mp3",
        lines: [
            { portrait: "surprised", text: "«Una flor tallada en vidrio del antiguo laboratorio botánico… esta nunca se marchita.»" },
            { portrait: "happy",     text: "«La pondré junto a mi consola. Al menos ahora no será todo gris de este lado.»" }
        ]
    },
    {
        id: "traje_gancho",
        title: "Atuendo en el Gancho",
        tag: "RECUERDO · EXTRA",
        hint: "Entrega el «Atuendo en el Gancho» (coleccionable de M3R / Obsequio).",
        voiceSrc: null,
        lines: [
            { portrait: "confused", voiceSrc: "assets/audio/voice/story/gift_traje_1.mp3", voiceDurationSec: 4.26, voiceVol: 1.12, radioStatic: false, text: "«…¿Piloto? ¿Qué se supone exactamente que haga yo con esto?»" },
            { portrait: "serious",  voiceSrc: "assets/audio/voice/story/gift_traje_2.mp3", voiceDurationSec: 8.39, voiceVol: 1.12, radioStatic: false, text: "«En primer lugar, estamos en una estación lunar a menos ciento setenta grados. En segundo lugar, no hay mar aquí arriba.»" },
            { portrait: "blush",    voiceSrc: "assets/audio/voice/story/gift_traje_3.mp3", voiceDurationSec: 6.74, voiceVol: 1.12, radioStatic: false, text: "«…Y no pienso colgarlo frente a las cuatro cámaras. Qué absurda compra hiciste con M3R.»" },
            { portrait: "happy",    voiceSrc: "assets/audio/voice/story/gift_traje_4.mp3", voiceDurationSec: 6.41, voiceVol: 1.12, radioStatic: false, text: "«Aunque… admito que el color combina con la luz del Invernadero. Lo guardaré en mi casillero. No digas nada.»" }
        ]
    },
    {
        id: "llave_alada",
        title: "Llave Alada — Saphyros",
        tag: "RELIQUIA · ÚNICA",
        hint: "Compra la Llave Alada en el mostrador de UNIDAD-M3R en la Zona 3 y entrégasela a Saphyniel.",
        voiceSrc: null,
        lines: [
            { portrait: "surprised", voiceSrc: "assets/audio/voice/story/gift_llave_1.mp3", voiceDurationSec: 5.20, voiceVol: 1.12, radioStatic: false, text: "«…¿Dónde conseguiste la Llave Alada? Creí que esa cerradura llevaba siglos sin dueño.»" },
            { portrait: "serious",   voiceSrc: "assets/audio/voice/story/gift_llave_2.mp3", voiceDurationSec: 8.36, voiceVol: 1.12, radioStatic: false, text: "«Originalmente no era un arma de guerra… sino un alineador óptico de fase, tallado con lente de zafiro sintético para el Relicario.»" },
            { portrait: "neutral",   voiceSrc: "assets/audio/voice/story/gift_llave_3.mp3", voiceDurationSec: 9.32, voiceVol: 1.12, radioStatic: false, text: "«Abrir un mamparo bajo presión era demasiado peligroso. Con él podíamos cortar un relé fallado atravesando roca y blindaje desde cualquier sala.»" },
            { portrait: "serious",   voiceSrc: "assets/audio/voice/story/gift_llave_4.mp3", voiceDurationSec: 6.95, voiceVol: 1.12, radioStatic: false, text: "«Por protocolo, la operadora debía mantenerlo bajo llave junto a la consola. Un seguro de último recurso.»" },
            { portrait: "happy",     voiceSrc: "assets/audio/voice/story/gift_llave_5.mp3", voiceDurationSec: 9.19, voiceVol: 1.12, radioStatic: false, text: "«Ahora es distinto. Tú marcas la línea desde allá abajo… y yo ejecuto el disparo desde aquí arriba. No hay muro que nos separe.»" },
            { portrait: "blush",     voiceSrc: "assets/audio/voice/story/gift_llave_6.mp3", voiceDurationSec: 6.67, voiceVol: 1.12, radioStatic: false, text: "«Desbloqueé Saphyros en la Armería. Cuídalo bien, piloto… es la parte mía que sí puede cubrirte.»" }
        ]
    }
];

export const MEMORY_CG_MAP = Object.fromEntries(MEMORY_CG_SCENES.map((m) => [m.id, m]));

// 4 verified Mate-in-1 Chess Puzzles using the Zone 1 board!
// Coords: file a..h -> 0..7, rank 8..1 -> row 0..7
export const CHESS_PUZZLES = [
    {
        id: "z1_mate_1",
        title: "I · Pasillo de Mármol",
        desc: "Juegan blancas. Da mate en 1.",
        hint: "La última fila no tiene escapatoria.",
        pieces: {
            g1: "K", a1: "R",
            g8: "k", f7: "p", g7: "p", h7: "p"
        },
        solution: { from: "a1", to: "a8" },
        saphyWin: "«Mate en la última fila. Casi me recuerdas al Peón que no supo retroceder.»",
        saphyMiss: "«Hmm… ese movimiento deja respirar al rey. Mira la octava fila.»"
    },
    {
        id: "z1_mate_2",
        title: "II · Dama del Tablero",
        desc: "Juegan blancas. Da mate en 1.",
        hint: "La torre en g1 sostiene el golpe final.",
        pieces: {
            h1: "K", f6: "Q", g1: "R",
            g8: "k", f8: "r", f7: "p", h7: "p"
        },
        solution: { from: "f6", to: "g7" },
        saphyWin: "«Limpio y sin ruido. La torre protegía justo la casilla precisa.»",
        saphyMiss: "«Casi. Acerca la dama justo frente al rey apoyada por tu torre.»"
    },
    {
        id: "z1_mate_3",
        title: "III · El Caballo Silencioso",
        desc: "Juegan blancas. Mate árabe en 1.",
        hint: "El caballo en f6 vigila el escape y defiende h7.",
        pieces: {
            g1: "K", h1: "R", f6: "N",
            h8: "k", f8: "r"
        },
        solution: { from: "h1", to: "h7" },
        saphyWin: "«Mate árabe. Elegante… como en las partidas viejas del Relicario.»",
        saphyMiss: "«La columna h está completamente abierta. Lleva la torre hasta arriba.»"
    },
    {
        id: "z1_mate_4",
        title: "IV · Final de Dos Piezas",
        desc: "Juegan blancas. Da mate en 1.",
        hint: "Tu rey ya le cortó las tres casillas de fuga.",
        pieces: {
            e6: "K", a1: "R",
            e8: "k"
        },
        solution: { from: "a1", to: "a8" },
        saphyWin: "«Cuatro de cuatro. Nada mal para alguien que también pelea allá abajo.»",
        saphyMiss: "«Aún le dejas la fila ocho libre. Cierra el corredor con la torre.»"
    }
];

export function isChessSolutionMove(puzzle, from, to) {
    return Boolean(puzzle && puzzle.solution && puzzle.solution.from === from && puzzle.solution.to === to);
}
