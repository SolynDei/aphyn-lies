// Squad Prologue «Escuadrón 04:17» — Continuous Comma-Linked Spanish LATAM Dialogue & Song-Synced Cues
// 4 uninterrupted Fish Audio takes (Furina @Papasoaa, s3-pro-free, 1.0x-1.28x, Angelic Radio EQ, 96k mono MP3)
// with per-phrase Visual Novel swap inside a single persistent textbox (zero pop-in/out between lines!).
// STRICT ZERO-SPOILER RULE: Never display Saphyniel, Aphyn (except final title), or Deux!
// 100% DOM-free.

export const FINAL_TITLE_TEXT = "APHYN LIES";

export const OPENING_CARD = {
    kicker: "ENLACE DE VIDEO // FUERA DE LÍNEA",
    title: "04:15 AM · PERÍMETRO EXTERIOR",
    sub: "TURNO DE LIMPIEZA LUNAR · ESCUADRÓN DE CUATRO"
};

export const HUD_TEXT = {
    skipPc: "MANTENER [X] · OMITIR",
    skipTouch: "MANTENER · OMITIR",
    sectorLabel: (n, name) => `SECTOR 0${n} · ${name}`,
    transitLabel: "FORMACIÓN · RUMBO AL BÚNKER",
    waveTag: (cur, max) => `OLEADA ${cur}/${max}`,
    trainingTag: "CALIBRACIÓN",
    lostUnit: (id) => `[${id} — SEÑAL PERDIDA]`
};

export const INTERACTIVE_TUTORIALS = {
    move: {
        stepLabel: "CALIBRACIÓN 1 / 3",
        title: "MOVER LA NAVE",
        pc: { keys: ["W", "A", "S", "D"], alt: "o Flechas", desc: "Desplázate sobre la superficie lunar para verificar los propulsores." },
        touch: { keys: ["STICK IZQ"], alt: "", desc: "Arrastra el lado izquierdo para mover tu nave." }
    },
    fire: {
        stepLabel: "CALIBRACIÓN 2 / 3",
        title: "APUNTAR Y DISPARAR",
        pc: { keys: ["RATÓN", "CLIC IZQ"], alt: "", desc: "Apunta al dron averiado y derríbalo con fuego de pulso." },
        touch: { keys: ["STICK DER"], alt: "", desc: "Apunta y mantén el lado derecho para derribar el dron." }
    },
    dash: {
        stepLabel: "CALIBRACIÓN 3 / 3",
        title: "PASO (ESQUIVA INVULNERABLE)",
        pc: { keys: ["ESPACIO", "SHIFT"], alt: "cualquiera", desc: "Ejecuta Paso (esquiva invulnerable) para evadir embestidas." },
        touch: { keys: ["BOTÓN PASO"], alt: "", desc: "Pulsa el botón PASO (o doble toque en cruceta si lo activas en Ajustes)." }
    }
};

function centralBlock(id, phrases, durSec, vol = 1.24) {
    return {
        speaker: "ENLACE CENTRAL // RELICARIO",
        portrait: "audio_only",
        silhouettePortrait: phrases[0]?.portrait || "neutral",
        radioLabel: "SOLO AUDIO // RELICARIO",
        neutralRadioVoice: true,
        radioPitch: 490,
        voiceSrc: `assets/audio/voice/squad/${id}.mp3`,
        voiceLock: true,
        voiceVol: vol,
        voiceDurationSec: durSec,
        voiceReplaceSegments: true,
        voiceSegments: phrases.map((p) => ({
            t: p.t,
            end: p.end,
            text: p.text,
            portrait: p.portrait
        })),
        text: phrases.map((p) => p.text).join(" ")
    };
}

function unit(id, color, text, meta = null, extra = {}) {
    const pitchMap = { "01": 330, "02": 400, "03": 465, "04": 365 };
    return {
        speaker: `UNIDAD ${id}`,
        portrait: "none",
        portraitBadge: { text: id, sub: "ESCUADRÓN", color },
        radioLabel: `CANAL // UNIDAD ${id}`,
        neutralRadioVoice: true,
        radioPitch: pitchMap[id] || 400,
        ...(meta ? { meta } : {}),
        text,
        ...extra
    };
}

// 4 continuous comma-chained Spanish LATAM voice takes (exact ffprobe durations + RMS breath boundaries)
// Opening block runs at natural 1.0x speed; t23/s3 keep crisp 1.22x-1.28x urgency.
const BLOCK_S1 = centralBlock("central_s1_block", [
    { t: 0.00,  end: 3.24,  portrait: "neutral", text: "«Escuadrón, la señal de video cayó hace tres minutos.»" },
    { t: 3.63,  end: 5.73,  portrait: "neutral", text: "«Desde ahora transmito solo por audio.»" },
    { t: 6.06,  end: 8.13,  portrait: "neutral", text: "«Confirmen estado en el perímetro exterior.»" },
    { t: 8.43,  end: 11.67, portrait: "worried", text: "«Quedan dos minutos de turno, así que manténganse cerca.»" },
    { t: 12.00, end: 14.58, portrait: "worried", text: "«No me hagan abrir un informe de pérdidas esta noche.»" },
    { t: 15.12, end: 18.27, portrait: "serious", text: "«Antes de cruzar el límite, prueben propulsores y disparo.»" },
    { t: 18.54, end: 21.46, portrait: "serious", text: "«Necesito sus sensores limpios por si algo sale mal.»" }
], 21.54, 1.12);

const BLOCK_T23_PART1 = centralBlock("central_t23_part1", [
    { t: 0.00, end: 1.32, portrait: "surprised", text: "«Perdí la señal de la Tierra.»" },
    { t: 1.56, end: 4.21, portrait: "worried",   text: "«La antena principal está muda y no logro reconectar.»" }
], 4.29, 1.12);

const BLOCK_T23_PART2 = centralBlock("central_t23_part2", [
    { t: 0.00, end: 3.39, portrait: "worried", text: "«El núcleo rechazó mi código y los sellos me están dejando afuera.»" },
    { t: 3.72, end: 5.37, portrait: "serious", text: "«No disparen hacia la puerta del Búnker.»" },
    { t: 5.73, end: 9.04, portrait: "worried", text: "«Si aún me copian, quédense juntos porque no quiero perder a nadie.»" }
], 9.12, 1.13);

const BLOCK_S3_ABORT = centralBlock("central_s3_abort", [
    { t: 0.00, end: 2.28, portrait: "serious", text: "«¡Aborten el turno y aléjense del Búnker ahora mismo!»" },
    { t: 2.40, end: 5.44, portrait: "serious", text: "«¡Repito, aborten, esto no es una falla de los drones!»" }
], 5.52, 1.15);

export const SQUAD_VOICE_CLIPS = [
    BLOCK_S1.voiceSrc,
    BLOCK_T23_PART1.voiceSrc,
    BLOCK_T23_PART2.voiceSrc,
    BLOCK_S3_ABORT.voiceSrc
];

// Non-blocking compact pilot radio chirps during combat / warp flight
export const COMMS_CHIRPS = [
    { tStart: 35.6, tEnd: 38.6, id: "01", color: "#b7c9df", text: "01 en línea. Sin ruido en el canal… demasiado quieto." },
    { tStart: 39.2, tEnd: 42.2, id: "03", color: "#a9d6b8", text: "Dos minutos más y apagamos turno. Terminemos limpio." },
    { tStart: 42.9, tEnd: 46.1, id: "04", color: "#e5c158", text: "Drones de mantenimiento al frente. Parpadean como si alguien los guiara." },
    { tStart: 46.8, tEnd: 49.4, id: "02", color: "#6ee7ff", text: "Recibido. Mantengo formación.", nod: true },
    { tStart: 52.5, tEnd: 56.2, id: "CENTRAL", color: "#9ce6f2", text: "Propulsores al máximo rumbo al Búnker. Mantengan la formación cerrada." },
    { tStart: 56.8, tEnd: 59.8, id: "04", color: "#e5c158", text: "Eso no era batería agotada… algo empujó a esas unidades." },
    { tStart: 61.2, tEnd: 65.0, id: "CENTRAL", color: "#9ce6f2", text: "Si un dron abre su anillo rojo, está por embestir. Esquiven de lado." },
    { tStart: 65.8, tEnd: 69.2, id: "01", color: "#b7c9df", text: "¿Oyen ese zumbido bajo el polvo? Viene desde el Búnker." },
    { tStart: 71.8, tEnd: 74.7, id: "03", color: "#a9d6b8", text: "Último blanco derribado… Área limpia, pero el Búnker sigue zumbando." },
    { tStart: 100.0, tEnd: 104.2, id: "CENTRAL", color: "#9ce6f2", text: "Mi reloj saltó tres segundos solo… No miren la luz roja. Mantengan posición." },
    { tStart: 105.0, tEnd: 108.6, id: "04", color: "#e5c158", text: "Las compuertas no deberían abrirse así. Esto no es un simulacro." },
    { tStart: 110.0, tEnd: 111.4, id: "01", color: "#b7c9df", text: "Sector despejado. Solo queda esa puerta…" },
    { tStart: 119.3, tEnd: 121.8, id: "02", color: "#6ee7ff", text: "Copiado. Quedémonos juntos.", nod: true }
];

// Persistent Visual Novel cues: box stays open continuously across every uninterrupted dialogue block!
export const TIMELINE_DIALOGUE_CUES = [
    // Piano opening at 1.0x (00:07.80 – 00:31.60 -> finishes at 30.49s with clean air before the 00:33–00:34 silence!)
    { id: "s1_block",  tStart: 7.80,   tEnd: 31.60,  meta: "04:15 AM // ENLACE DE SOLO AUDIO", metaEnd: "04:15 AM", line: BLOCK_S1 },

    // Zero-G break: ONE unbroken VN textbox from 01:16.20 -> 01:35.30 (Central -> U-03 -> Central)!
    { id: "t23_part1", tStart: 76.20,  tEnd: 80.70,  meta: "04:16 AM // SINCRONÍA INESTABLE", line: BLOCK_T23_PART1 },
    { id: "t23_u03",   tStart: 80.70,  tEnd: 84.40,  meta: "04:16 AM // CANAL DE ESCUADRÓN",  line: unit("03", "#a9d6b8", "«¿04:16 ya? Esa luz en la compuerta no es la baliza.»") },
    { id: "t23_part2", tStart: 84.40,  tEnd: 95.30,  meta: "04:16 AM // FRECUENCIA CRÍTICA",  line: BLOCK_T23_PART2 },

    // Climax abort order (01:51.50 – 01:57.70 -> clean air before 02's final nod & 02:02.0 tick!)
    { id: "s3_abort",  tStart: 111.50, tEnd: 117.70, meta: "04:16:56 AM // ALERTA ROJA",      line: BLOCK_S3_ABORT }
];

// Structured collection for tests & story reference (strict zero spoilers!)
export const STORY_BEATS = {
    sector1Intro: {
        meta: "04:15 AM // SECTOR 01 — PERÍMETRO EXTERIOR",
        lines: [
            BLOCK_S1,
            unit("01", "#b7c9df", "«01 en línea. Sin ruido en el canal.»"),
            unit("03", "#a9d6b8", "«03 listo. Terminemos limpio.»"),
            unit("04", "#e5c158", "«Drones de mantenimiento al frente.»"),
            unit("02", "#6ee7ff", "«Recibido. Mantengo formación.»", null, { nod: true })
        ]
    },
    trans12Briefing: {
        meta: "04:15 AM // EN FORMACIÓN RUMBO AL BÚNKER",
        lines: [
            { speaker: "ENLACE CENTRAL // RELICARIO", portrait: "audio_only", silhouettePortrait: "neutral", neutralRadioVoice: true, radioPitch: 490, text: "«Demasiado silencio más allá del perímetro.»" },
            unit("04", "#e5c158", "«No parecía fallo de batería.»"),
            { speaker: "ENLACE CENTRAL // RELICARIO", portrait: "audio_only", silhouettePortrait: "serious", neutralRadioVoice: true, radioPitch: 490, text: "«Propulsores al máximo y mantengan formación.»" }
        ]
    },
    sector2Intro: {
        meta: "04:15 AM // SECTOR 02 — CUENCA DE ANTENAS",
        lines: [
            { speaker: "ENLACE CENTRAL // RELICARIO", portrait: "audio_only", silhouettePortrait: "serious", neutralRadioVoice: true, radioPitch: 490, text: "«Si un dron abre su anillo rojo, esquiven de lado.»" },
            unit("01", "#b7c9df", "«Oigo un zumbido bajo el polvo.»"),
            unit("02", "#6ee7ff", "«Copiado.»", null, { nod: true })
        ]
    },
    trans23Briefing: {
        meta: "04:16 AM // SINCRONÍA INESTABLE",
        lines: [
            BLOCK_T23_PART1,
            unit("03", "#a9d6b8", "«¿04:16 ya? Esa luz en la compuerta no es la baliza.»"),
            BLOCK_T23_PART2
        ]
    },
    sector3Climax: {
        meta: "04:16:56 AM // ACCESO AL BÚNKER",
        lines: [
            unit("01", "#b7c9df", "«Sector despejado. Solo queda esa puerta.»"),
            BLOCK_S3_ABORT
        ]
    }
};

export const SIGNAL_LOST_TAGS = {
    "01": "[01 — SEÑAL PERDIDA]",
    "03": "[03 — SEÑAL PERDIDA]",
    "04": "[04 — SEÑAL PERDIDA]"
};
