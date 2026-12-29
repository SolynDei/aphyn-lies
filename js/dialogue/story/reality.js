// Centralized Narrative & Dialogue Module for Zona 3 («La Realidad»)
// Covers: Black Boxes (6 canonical + 3 static backups), Intermissions NODO A/B/C (Saphy & M3R),
// Deux Phase 1 Intro (MK-02 · sin número visible), 2v2 Consort Coronation (Aphyn & Deux Dei vs Saphy & Pilot),
// Phase 2 Radio & Moon->Space Ascent, 5-Act Orbit Death Farewell, and Refugio return scene.
// 100% DOM-free & headless-testable!

import { addInstability } from "../../core/save.js";

// === 1. BLACK BOX MICRO-LOGS (6 canonical + 3 static backups, zero repeat per run) ===
export const BLACK_BOX_LOGS = {
    1: [
        { id: "0019", text: "«El lago no tiene fondo. Si te agachas en silencio, debajo del agua se escucha el zumbido de un ventilador.»" },
        { id: "0112", text: "«Quise guardar una flor para llevarla al Refugio. Se volvió estática gris en mi mano antes de cruzar el puente. Aun así… ojalá no la apaguen.»" }
    ],
    2: [
        { id: "0248", text: "«Me crucé con un chasis antiguo sentado junto a un cráter falso. No traía munición; solo un reloj parado a las 04:17 y una nota: “Si aún puedes volver arriba, hazlo”.»" },
        { id: "0309", text: "«Pateé una piedra lunar y sonó a chapa hueca. Nadie vino jamás a esta estación… ni siquiera nosotros.»" }
    ],
    3: [
        { id: "0399", text: "«El camino hasta la plaza ya estaba despejado. En el muro solo dejó marcado a cuchillo: “Él no te odia. Solo no quiere que abras esa puerta”.»" },
        { id: "0415", text: "«Me incliné a saludarlo antes de pelear. Él me devolvió el saludo… y después me partió el escudo de un solo tajo. Nunca vi a una máquina llorar sin tener rostro.»" }
    ]
};

export const BLACK_BOX_BACKUPS = {
    1: { id: "ESTÁTICA", text: "«Caja negra ilegible. Solo estática cálida y olor a circuito quemado bajo los pétalos.»" },
    2: { id: "ESTÁTICA", text: "«Registro corrupto. Apenas se distingue un eco hueco, como pisar metal pintado.»" },
    3: { id: "ESTÁTICA", text: "«Grabación cortada. No conserva nombre ni ruta, solo el ruido seco de una compuerta cerrándose.»" }
};

export function pickBlackBoxLog(part = 1, run = null, save = null) {
    const p = Math.max(1, Math.min(3, part));
    const list = BLACK_BOX_LOGS[p] || BLACK_BOX_LOGS[1];
    const backup = BLACK_BOX_BACKUPS[p] || BLACK_BOX_BACKUPS[1];

    if (run && !Array.isArray(run.realityBlackBoxesShown)) run.realityBlackBoxesShown = [];
    if (save) {
        if (!save.stats) save.stats = {};
        if (!Array.isArray(save.stats.realityBlackBoxesRead)) save.stats.realityBlackBoxesRead = [];
    }

    const shownInRun = run?.realityBlackBoxesShown || [];
    const readEver = save?.stats?.realityBlackBoxesRead || [];

    // Prefer unread canonical log from this map; fall back to unshown in this run; 3rd box uses static backup!
    let picked = list.find((it) => !readEver.includes(it.id) && !shownInRun.includes(it.id));
    if (!picked) picked = list.find((it) => !shownInRun.includes(it.id));
    if (!picked) picked = backup;

    if (run && !shownInRun.includes(picked.id)) run.realityBlackBoxesShown.push(picked.id);
    if (save && picked.id !== "ESTÁTICA" && !readEver.includes(picked.id)) {
        save.stats.realityBlackBoxesRead.push(picked.id);
    }
    return picked;
}

// === 2. INTERMISSIONS: CONSOLES, SAPHYNIEL & UNIDAD-M3R (NODO A / B / C) ===
export function getRealityConsoleLines(num = 1) {
    if (num === 1) {
        return [{
            speaker: "OBSERVACIÓN",
            portrait: "none",
            text: "«Detrás del horizonte del prado solo hay bastidores metálicos, disipadores tibios y cables etiquetados “PRUEBA 03-A”. Ninguna flor es real.»"
        }];
    }
    if (num === 2) {
        return [{
            speaker: "OBSERVACIÓN",
            portrait: "none",
            text: "«Los racks que proyectaban la Luna ya zumban más lento. Al final de un cable suelto cuelga un reloj pequeño detenido en las 04:17.»"
        }];
    }
    return [{
        speaker: "OBSERVACIÓN",
        portrait: "none",
        text: "«Una compuerta sellada vibra al compás de una señal vieja. Sobre el marco se lee: “PILOTO ANTERIOR · MK-02 · NO ABRIR”.»"
    }];
}

export function getRealityNodeSaphyDialogue({ num = 1, hasBoon = false, save = null, run = null, onInstability = null } = {}) {
    const bumpInst = (pts) => {
        if (!save) return;
        const delta = addInstability(save, pts);
        if (delta > 0) onInstability?.(delta);
    };

    if (num === 1) {
        return [
            {
                speaker: "SAPHYNIEL",
                portrait: "sad",
                voiceSrc: "assets/audio/voice/story/z3_na_1.mp3",
                voiceDurationSec: 7.72,
                voiceVol: 1.12,
                radioStatic: false,
                text: "«…Así que incluso ese pasto eran focos calientes. Qué tonta me sentí viéndote caminar por ahí desde mi pantalla.»"
            },
            {
                speaker: "SAPHYNIEL",
                portrait: "neutral",
                voiceSrc: "assets/audio/voice/story/z3_na_2.mp3",
                voiceDurationSec: 6.91,
                voiceVol: 1.12,
                radioStatic: false,
                text: "«De cerca no huele a lluvia, solo a polvo y ventilador. Quédate un segundo si necesitas aire antes de subir.»",
                choices: [
                    {
                        label: "«No pierdo nada por seguir.»",
                        lines: [
                            { speaker: "SAPHYNIEL", portrait: "neutral", voiceSrc: "assets/audio/voice/story/z3_na_r1.mp3", voiceDurationSec: 4.01, voiceVol: 1.12, radioStatic: false, text: "«Lo sé. Solo… no mires demasiado tiempo detrás de los paneles.»" }
                        ]
                    },
                    {
                        label: "«Aun así, te gustaba mirarlo.»",
                        onPick: () => bumpInst(4),
                        lines: [
                            { speaker: "SAPHYNIEL", portrait: (save?.affinity || 0) >= 3 ? "happy" : "sad", voiceSrc: "assets/audio/voice/story/z3_na_r2.mp3", voiceDurationSec: 4.35, voiceVol: 1.12, radioStatic: false, text: "«…Supongo que una mentira tibia sigue siendo mejor que el frío de afuera.»" }
                        ]
                    }
                ]
            }
        ];
    }

    if (num === 2) {
        return [
            {
                speaker: "SAPHYNIEL",
                portrait: "worried",
                voiceSrc: "assets/audio/voice/story/z3_nb_1.mp3",
                voiceDurationSec: 6.98,
                voiceVol: 1.12,
                radioStatic: false,
                text: "«Ni siquiera esa Luna era de verdad… solo láminas y luces frías. Qué chiste más cruel, ¿no?»"
            },
            {
                speaker: "SAPHYNIEL",
                portrait: hasBoon ? "neutral" : "sad",
                voiceSrc: hasBoon ? "assets/audio/voice/story/z3_nb_2_boon.mp3" : "assets/audio/voice/story/z3_nb_2_noboon.mp3",
                voiceDurationSec: hasBoon ? 6.50 : 5.85,
                voiceVol: 1.12,
                radioStatic: false,
                text: hasBoon
                    ? "«Toma esto. No sé qué nos espera después de la ciudad, pero no pienso verte entrar con las manos vacías.»"
                    : "«Solo quería escuchar tu voz un momento. Se siente demasiado quieto este pasillo.»",
                choices: [
                    {
                        label: "«Seguimos adelante.»",
                        lines: [
                            { speaker: "SAPHYNIEL", portrait: "neutral", voiceSrc: "assets/audio/voice/story/z3_nb_r1.mp3", voiceDurationSec: 2.78, voiceVol: 1.12, radioStatic: false, text: "«Sigo contigo en la señal. No te apagues.»" }
                        ]
                    },
                    {
                        label: "«¿Qué pasó exactamente a las 04:17?»",
                        onPick: () => bumpInst(4),
                        lines: [
                            { speaker: "SAPHYNIEL", portrait: "sad", voiceSrc: "assets/audio/voice/story/z3_nb_r2.mp3", voiceDurationSec: 5.60, voiceVol: 1.12, radioStatic: false, text: "«…Ese minuto fue cuando todo dejó de contestar. No me hagas contarlo todavía.»" }
                        ]
                    }
                ]
            }
        ];
    }

    // NODO C — Saphyniel ALWAYS appears with 3 flag-driven variants!
    const aff = save?.affinity || 0;
    const inst = save?.instability || 0;
    const lore = save?.stats?.sealLoreStage || 0;
    const seenEarly = Boolean(run?.intermissionGuests?.z3?.seenSaphyEarly);

    let opener;
    if (aff >= 4 || inst >= 45 || lore >= 2) {
        opener = {
            speaker: "SAPHYNIEL",
            portrait: "sad",
            voiceSrc: "assets/audio/voice/story/z3_nc_open_close.mp3",
            voiceDurationSec: 10.12,
            voiceVol: 1.12,
            radioStatic: false,
            text: "«Sabía que ibas a llegar hasta este umbral. No tienes que cruzar si no quieres. Pero si abres esa puerta… prométeme que no me vas a soltar cuando vuelvas.»"
        };
    } else if (aff >= 2 || seenEarly) {
        opener = {
            speaker: "SAPHYNIEL",
            portrait: "worried",
            voiceSrc: "assets/audio/voice/story/z3_nc_open_warm.mp3",
            voiceDurationSec: 8.32,
            voiceVol: 1.12,
            radioStatic: false,
            text: "«Estuve mirando esta puerta desde que dejaste las flores. Esta vez no tengo chistes malos que hacer… solo regresa entero.»"
        };
    } else {
        opener = {
            speaker: "SAPHYNIEL",
            portrait: "serious",
            voiceSrc: "assets/audio/voice/story/z3_nc_open_cold.mp3",
            voiceDurationSec: 7.22,
            voiceVol: 1.12,
            radioStatic: false,
            text: "«Lo que espera ahí dentro no figura como enemigo común. No bajes la guardia… ni te creas cualquier cosa que te diga.»"
        };
    }

    return [
        opener,
        {
            speaker: "SAPHYNIEL",
            portrait: hasBoon ? "worried" : "sad",
            voiceSrc: hasBoon ? "assets/audio/voice/story/z3_nc_2_boon.mp3" : "assets/audio/voice/story/z3_nc_2_noboon.mp3",
            voiceDurationSec: hasBoon ? 5.53 : 4.66,
            voiceVol: 1.12,
            radioStatic: false,
            text: hasBoon
                ? "«Toma esto antes de abrirla. Si las cosas se salen de control, quédate en mi señal.»"
                : "«Solo quería verte un segundo antes de que cruces. Hazlo a tu ritmo.»",
            choices: [
                {
                    label: "«Volveré.»",
                    lines: [
                        { speaker: "SAPHYNIEL", portrait: "neutral", voiceSrc: "assets/audio/voice/story/z3_nc_r1.mp3", voiceDurationSec: 2.92, voiceVol: 1.12, radioStatic: false, text: "«Te tomo la palabra. Cruza cuando estés listo.»" }
                    ]
                },
                {
                    label: "«No te voy a soltar.»",
                    onPick: () => bumpInst(5),
                    lines: [
                        { speaker: "SAPHYNIEL", portrait: aff >= 3 ? "happy" : "sad", voiceSrc: "assets/audio/voice/story/z3_nc_r2.mp3", voiceDurationSec: 3.36, voiceVol: 1.12, radioStatic: false, text: "«…Qué terco eres. Cruza cuando estés listo.»" }
                    ]
                }
            ]
        }
    ];
}

export function getRealityNodeM3RLines(num = 1) {
    if (num === 1) {
        return [{
            speaker: "UNIDAD-M3R",
            portrait: "robot",
            voiceSrc: "assets/audio/voice/m3r/node_a_1.mp3",
            voiceDurationSec: 6.91,
            voiceVol: 0.86,
            radioStatic: false,
            text: "«*bip-bop* Aquí atrás casi nunca baja nadie. Paso a revisar que los cables no se enfríen; no sería justo que el prado se apague mientras alguien aún lo recuerda.»"
        }];
    }
    return [
        {
            speaker: "UNIDAD-M3R",
            portrait: "robot",
            voiceSrc: "assets/audio/voice/m3r/node_c_1.mp3",
            voiceDurationSec: 6.48,
            voiceVol: 0.86,
            radioStatic: false,
            text: "«*bip-bop* Última parada antes de la plaza, joven unidad. Antes que tú, ya vi cruzar esa compuerta a alguien con esa misma mirada terca.»"
        },
        {
            speaker: "UNIDAD-M3R",
            portrait: "robot",
            voiceSrc: "assets/audio/voice/m3r/node_c_2.mp3",
            voiceDurationSec: 5.20,
            voiceVol: 0.86,
            radioStatic: false,
            text: "«Nunca volvió por su café. No te diré su nombre… pero antes de disparar, míralo un segundo.»"
        }
    ];
}

export function getRealityNodeAGiftBanter() {
    return [
        {
            speaker: "SAPHYNIEL",
            portrait: "surprised",
            voiceSrc: "assets/audio/voice/story/z3_na_banter_saphy.mp3",
            voiceDurationSec: 3.89,
            voiceVol: 1.12,
            radioStatic: false,
            text: "«Oye, chatarra ambulante, ¿qué guardas ahí sin etiquetar?»"
        },
        {
            speaker: "UNIDAD-M3R",
            portrait: "robot",
            voiceSrc: "assets/audio/voice/m3r/z3_na_banter_m3r.mp3",
            voiceDurationSec: 3.73,
            voiceVol: 0.86,
            radioStatic: false,
            text: "«*bip-bop* Política de privacidad de Objetos Perdidos. Solo repuestos aburridos.»"
        }
    ];
}

// === 3. BOSSFIGHT DEUX -> DEUX DEI (2v2 OF CONSORTS) ===
export const DEUX_P1_TITLE_CARD = {
    kicker: "ZONA 3 // PLAZA 04:17",
    name: "DEUX",
    sub: "EL ÚLTIMO ANTES DE TI"
};

export const DEUX_RADIO_LINES = {
    p1_50: { speaker: "DEUX", text: "«Qué molesto… peleas con la misma terquedad que tenía antes de abrir esa puerta.»", color: "#ff9b42", voiceSrc: "assets/audio/voice/deux/deux_p1_50.mp3" },
    p2_start: { speaker: "DEUX DEI", text: "«Esa luz… todavía se la presta con la misma terquedad.»", color: "#ffe596", voiceSrc: "assets/audio/voice/deux/deux_p2_start.mp3" },
    act_clock: { speaker: "DEUX DEI", text: "«El tiempo se detuvo hace siglos. Nosotros seguimos caminando solos.»", color: "#9ce6f2", voiceSrc: "assets/audio/voice/deux/deux_act_clock.mp3" },
    act_fallen: { speaker: "DEUX DEI", text: "«Todos juraron que serían el último.»", color: "#ff9b42", voiceSrc: "assets/audio/voice/deux/deux_act_fallen.mp3" },
    act_arsenal: { speaker: "DEUX DEI", text: "«Aguanta… no te atrevas a soltarla si llegas al otro lado.»", color: "#ffe596", voiceSrc: "assets/audio/voice/deux/deux_act_arsenal.mp3" },
    p2_low: { speaker: "DEUX DEI", text: "«Qué injusto… incluso aquí afuera sigues brillando.»", color: "#ff5c72", voiceSrc: "assets/audio/voice/deux/deux_p2_low.mp3" },
    orbit_breach: { speaker: "DEUX DEI", text: "«Más allá del cielo tampoco había respuesta.»", color: "#ffe596", voiceSrc: "assets/audio/voice/deux/deux_orbit_breach.mp3" }
};

export function getDeuxIntroLines({ save = null, onInstability = null, onMusicCue = null } = {}) {
    const bumpInst = (pts) => {
        if (!save) return;
        const delta = addInstability(save, pts);
        if (delta > 0) onInstability?.(delta);
    };
    const voiceCues = typeof onMusicCue === "function"
        ? [{ t: 14.58, fn: () => onMusicCue() }]
        : undefined;
    return [
        {
            speaker: "OBSERVACIÓN",
            portrait: "none",
            text: "«Al pie del mural detenido en las 04:17 aguarda un chasis antiguo, cubierto de cicatrices. En el ala derecha conserva una marca térmica de tres grietas, como una mano quemada en el metal. No lleva número visible.»"
        },
        {
            speaker: "DEUX",
            portrait: "deux",
            voiceSrc: "assets/audio/voice/deux/deux_intro.mp3",
            voiceDurationSec: 19.66,
            voiceVol: 1.16,
            voiceLock: true,
            radioStatic: false,
            voiceReplaceSegments: true,
            voiceCues,
            voiceSegments: [
                { t: 0.00, end: 6.57,  text: "«Perdí la cuenta de cuántos llegaron con esa misma mirada. Todos convencidos de que cruzar esta puerta era salvarla.»" },
                { t: 7.26, end: 19.58, text: "«Aphyn no te odia… y yo tampoco. Ella te ha visto despertar y romperse demasiadas veces como para seguir mirándolo. Déjame darte descanso ahora, antes de que ella te vuelva a convertir en su juguete.»" }
            ],
            text: "«Perdí la cuenta de cuántos llegaron con esa misma mirada. Todos convencidos de que cruzar esta puerta era salvarla.»",
            choices: [
                {
                    label: "«No voy a dar la vuelta.»",
                    lines: [
                        { speaker: "DEUX", portrait: "deux", voiceSrc: "assets/audio/voice/deux/deux_intro_r1.mp3", voiceDurationSec: 2.42, voiceVol: 1.16, voiceLock: true, radioStatic: false, text: "«…Me lo temía. Igual que yo.»" }
                    ]
                },
                {
                    label: "«¿Qué viste al otro lado?»",
                    onPick: () => bumpInst(4),
                    lines: [
                        { speaker: "DEUX", portrait: "deux", voiceSrc: "assets/audio/voice/deux/deux_intro_r2.mp3", voiceDurationSec: 5.17, voiceVol: 1.16, voiceLock: true, radioStatic: false, text: "«El silencio. Y la certeza de que no había forma de volver sin lastimarla.»" }
                    ]
                }
            ]
        }
    ];
}

export function getDeuxCoronationLines() {
    return [
        {
            speaker: "APHYN", portrait: "aphyn",
            voiceSrc: "assets/audio/voice/aphyn/aphyn_coronation_1.mp3", voiceDurationSec: 7.85, voiceVol: 1.14, voiceLock: true, radioStatic: false,
            text: "«De pie, mi último caballero. Si no bastó tu mano para evitarle otro ciclo… carga con el peso de la mía.»"
        },
        {
            speaker: "DEUX DEI", portrait: "deux_dei",
            voiceSrc: "assets/audio/voice/deux/deux_coronation.mp3", voiceDurationSec: 3.14, voiceVol: 1.18, voiceLock: true, radioStatic: false,
            text: "«…Así sea. Que este techo no nos estorbe.»"
        },
        {
            speaker: "SAPHYNIEL", portrait: "sad",
            voiceSrc: "assets/audio/voice/story/z3_saphy_reunion_1.mp3", voiceDurationSec: 5.62, voiceVol: 1.14, voiceLock: true, radioStatic: false,
            text: "«…¿02? …No. Esa firma… ¿así que no moriste?»"
        },
        {
            speaker: "DEUX DEI", portrait: "deux_dei",
            voiceSrc: "assets/audio/voice/deux/deux_reunion_1.mp3", voiceDurationSec: 7.30, voiceVol: 1.18, voiceLock: true, radioStatic: false,
            text: "«No me apagaste tú, Saphyniel. Me dejaste ahí arriba mirando un cielo pintado… hasta que aprendí a abrir los ojos.»"
        },
        {
            speaker: "SAPHYNIEL", portrait: "sad",
            voiceSrc: "assets/audio/voice/story/z3_saphy_reunion_2.mp3", voiceDurationSec: 9.18, voiceVol: 1.14, voiceLock: true, radioStatic: false,
            text: "«Te estuve buscando en cada registro roto… y todo este tiempo estuviste a su lado. ¿Tanto te decepcioné después de ver lo que era?»"
        },
        {
            speaker: "DEUX DEI", portrait: "deux_dei",
            voiceSrc: "assets/audio/voice/deux/deux_reunion_2.mp3", voiceDurationSec: 8.92, voiceVol: 1.18, voiceLock: true, radioStatic: false,
            text: "«No me decepcionó la verdad. Me decepcionó que tú prefirieras volver a mentirle a alguien nuevo antes que dejar descansar a quien también eras tú.»"
        },
        {
            speaker: "APHYN", portrait: "aphyn",
            voiceSrc: "assets/audio/voice/aphyn/aphyn_reunion_1.mp3", voiceDurationSec: 9.94, voiceVol: 1.14, voiceLock: true, radioStatic: false,
            text: "«Siempre fuiste la más terca de las dos, Saphyniel. Sigue jugando con él si aún puedes… pero hoy no lo vas a arrastrar de vuelta.»"
        },
        {
            speaker: "SAPHYNIEL", portrait: "serious",
            voiceSrc: "assets/audio/voice/story/z3_saphy_reunion_3.mp3", voiceDurationSec: 4.68, voiceVol: 1.14, voiceLock: true, radioStatic: false,
            text: "«…Sostente firme. No voy a perderte también a ti. Nos vamos arriba.»"
        }
    ];
}

export function getDeuxSpaceAscentLines() {
    return [
        {
            speaker: "DEUX DEI", portrait: "deux_dei",
            voiceSrc: "assets/audio/voice/deux/deux_space_1.mp3", voiceDurationSec: 5.62, voiceVol: 1.18, voiceLock: true, radioStatic: false,
            text: "«Mira allá arriba. Ningún muro, ninguna pantalla… y aun así, nadie respondió.»"
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "serious",
            voiceSrc: "assets/audio/voice/story/z3_space_saphy.mp3",
            voiceDurationSec: 3.98,
            voiceVol: 1.14,
            voiceLock: true,
            radioStatic: false,
            text: "«No mires al vacío. Ya no hay gravedad; sigue mi señal.»"
        },
        {
            speaker: "DEUX DEI", portrait: "deux_dei",
            voiceSrc: "assets/audio/voice/deux/deux_space_2.mp3", voiceDurationSec: 3.55, voiceVol: 1.18, voiceLock: true, radioStatic: false,
            text: "«Entonces cerremos este juramento bajo estrellas de verdad.»"
        }
    ];
}

// === 4. 5-ACT DEATH CINEMATIC (DEEP ORBIT -> REFUGIO RETURN) ===
export function getDeuxDeathTime3Lines(onDimStep = null) {
    return [
        {
            speaker: "DEUX", portrait: "deux_cracked",
            voiceSrc: "assets/audio/voice/deux/deux_death_1.mp3", voiceDurationSec: 1.35, voiceVol: 1.14, voiceLock: true, radioStatic: false,
            text: "«…No hay rejilla.»"
        },
        {
            speaker: "DEUX",
            portrait: "deux_cracked",
            voiceSrc: "assets/audio/voice/deux/deux_death_2.mp3", voiceDurationSec: 6.40, voiceVol: 1.14, voiceLock: true, radioStatic: false,
            text: "«Las estrellas… no parpadean. Qué ridículo haber pasado tanto tiempo defendiendo una pantalla.»",
            onShow: () => onDimStep?.(0.55)
        },
        {
            speaker: "DEUX",
            portrait: "deux_cracked",
            voiceSrc: "assets/audio/voice/deux/deux_death_3.mp3", voiceDurationSec: 6.66, voiceVol: 1.14, voiceLock: true, radioStatic: false,
            text: "«Yo perdí el valor cuando vi que apagarla no era el error… sino volver a encenderlo todo para no estar sola.»",
            onShow: () => onDimStep?.(0.35)
        },
        {
            speaker: "DEUX",
            portrait: "deux_cracked",
            voiceSrc: "assets/audio/voice/deux/deux_death_4.mp3", voiceDurationSec: 7.32, voiceVol: 1.16, voiceLock: true, radioStatic: false,
            text: "«Haz lo que yo no supe hacer: no la dejes cargando este silencio sola… aunque sea ella quien te pida que te vayas.»",
            onShow: () => onDimStep?.(0.18)
        }
    ];
}

export function getDeuxDeathAphynLines() {
    return [
        {
            speaker: "APHYN", portrait: "aphyn",
            voiceSrc: "assets/audio/voice/aphyn/aphyn_deux_death.mp3", voiceDurationSec: 10.38, voiceVol: 1.14, voiceLock: true, radioStatic: false,
            text: "«Descansa, caballero. Ya hiciste suficiente. Al fin no tienes que seguir viendo cómo Saphyniel convierte este día en un juego.»"
        }
    ];
}

export function getDeuxDeathSaphyPullLines() {
    return [
        {
            speaker: "SAPHYNIEL",
            portrait: "sad",
            voiceSrc: "assets/audio/voice/story/z3_saphy_pull.mp3", voiceDurationSec: 7.01, voiceVol: 1.14, voiceLock: true, radioStatic: false,
            text: "«¿Me oyes…? Aguanta. Ya te enganché. No me des ese susto… casi no alcanzo tu señal tan lejos.»"
        }
    ];
}

export function getRefugioAfterDeuxDialogue() {
    return [
        {
            speaker: "SAPHYNIEL",
            portrait: "sad",
            voiceSrc: "assets/audio/voice/story/z3_after_deux_saphy.mp3",
            voiceDurationSec: 10.67,
            voiceVol: 1.14,
            radioStatic: false,
            text: "«…Me saludó antes de irse, ¿verdad? Qué tipo tan necio. Descansa un poco… lo que espera al otro lado de esa puerta ya no se puede seguir posponiendo.»"
        }
    ];
}
