// Zelda-style Short Non-Verbal Vocal Reactions Bank (Pure DOM-free data & selector)
// Strictly separated from story voice clips (voice-test-catalog.js) and assets/audio/voice/story/.
// ZERO real words — only soft breaths, hums, sighs, giggles, gasps and hesitant murmurs!

export const VOCAL_COOLDOWN_MS = 1800;
export const VOCAL_VOLUME_MULT = 0.60;
export const VOCAL_BLIP_SCALE = 0.25;

export const VOCAL_REACTION_FAMILIES = [
    { id: "neutral",   title: "NEUTRAL",     sub: "Pensativa, serena, murmullo calmo",        portraits: ["neutral", "actually"] },
    { id: "happy",     title: "ALEGRE/SMUG", sub: "Sonrisa contenida, risita leve, tarareo",  portraits: ["happy", "smug", "excited"] },
    { id: "surprised", title: "SORPRESA",    sub: "Duda rápida, sobresalto leve, jadeo",      portraits: ["surprised", "confused"] },
    { id: "sad",       title: "TRISTE/DUDA", sub: "Suspiro melancólico, cansancio contenido",  portraits: ["sad", "worried", "sleepy"] },
    { id: "serious",   title: "SERIA",       sub: "Firmeza, bufido nasal, desaprobación seca", portraits: ["serious", "angry", "evil"] },
    { id: "blush",     title: "SONROJO",     sub: "Titubeo tierno, timidez contenida",         portraits: ["blush", "flirt"] }
];

const entry = (id, family, label, tone, durSec) => ({
    id,
    character: "SAPHYNIEL",
    family,
    label,
    tone,
    src: `assets/audio/voice/reactions/${id}.mp3`,
    durSec
});

export const VOCAL_REACTIONS = [
    // neutral (4)
    entry("sap_neu_1", "neutral", "«Hm.»",   "Murmullo corto cerrado",      0.66),
    entry("sap_neu_2", "neutral", "«Mm.»",   "Asentimiento suave",          0.64),
    entry("sap_neu_3", "neutral", "«Mmm…»",  "Reflexión prolongada",        1.06),
    entry("sap_neu_4", "neutral", "«Ah…»",   "Exhalación serena al hablar", 0.74),

    // happy / smug / excited (4)
    entry("sap_hap_1", "happy",   "«Je.»",    "Risita seca de lado",        0.94),
    entry("sap_hap_2", "happy",   "«Jeje.»",  "Risa suave breve",           1.10),
    entry("sap_hap_3", "happy",   "«Mm-hm.»", "Tarareo cómplice",           0.63),
    entry("sap_hap_4", "happy",   "«Hm-hm.»", "Sonrisa sutil contenida",    0.70),

    // surprised / confused (4)
    entry("sap_sur_1", "surprised", "«¿Eh?»", "Duda rápida",                0.59),
    entry("sap_sur_2", "surprised", "«¿Ah?»", "Sorpresa leve",              0.54),
    entry("sap_sur_3", "surprised", "«Oh.»",  "Pequeño jadeo suave",        1.21),
    entry("sap_sur_4", "surprised", "«¿Mm?»", "Ceja levantada inquisitiva", 0.52),

    // sad / worried / sleepy (4)
    entry("sap_sad_1", "sad", "«Ah…» (triste)",   "Suspiro melancólico",    0.74),
    entry("sap_sad_2", "sad", "«Haa…» (suspiro)", "Exhalación cansada",     0.81),
    entry("sap_sad_3", "sad", "«Mm…» (baja)",     "Murmullo apagado",       0.68),
    entry("sap_sad_4", "sad", "«Uh…»",            "Inquietud contenida",    0.80),

    // serious / angry / evil (4)
    entry("sap_ser_1", "serious", "«Hm.» (firme)", "Tono firme y seco",     0.64),
    entry("sap_ser_2", "serious", "«Hmph.»",       "Bufido nasal leve",     0.54),
    entry("sap_ser_3", "serious", "«Tch.»",        "Chasquido de fastidio", 0.53),
    entry("sap_ser_4", "serious", "«Mhm.» (grave)","Asentimiento grave",    0.70),

    // blush / flirt (4)
    entry("sap_blu_1", "blush", "«E-eh…»",          "Tartamudeo breve",         1.14),
    entry("sap_blu_2", "blush", "«¿E-eh?»",         "Nerviosismo sorprendido",  0.89),
    entry("sap_blu_3", "blush", "«…Mm.» (tímida)",  "Murmullo avergonzado",     0.91),
    entry("sap_blu_4", "blush", "«…Ah.» (suave)",   "Suspiro tímido rápido",    0.78)
];

const BY_ID = Object.fromEntries(VOCAL_REACTIONS.map((v) => [v.id, v]));
const FAMILY_MAP = Object.fromEntries(
    VOCAL_REACTION_FAMILIES.map((f) => [f.id, VOCAL_REACTIONS.filter((v) => v.family === f.id)])
);

const SILENT_SPEAKERS = /(CONSOLA|OBSERVACI|SISTEMA|PILOTO|NARRADOR|ARCHIVO|ENLACE)/i;

export function resolveVocalFamily(portrait = "neutral") {
    const key = String(portrait || "neutral").toLowerCase();
    for (const fam of VOCAL_REACTION_FAMILIES) {
        if (fam.portraits.includes(key)) return fam.id;
    }
    return "neutral";
}

export function shouldPlayVocalReaction(line, speaker = "") {
    if (!line || typeof line !== "object") return false;
    if (line.vocal === false) return false;
    if (line.voiceSrc || line.silentVoice || line.neutralRadioVoice) return false;
    if (line.portrait === "none") return false;
    const sp = String(speaker || line.speaker || "");
    if (!sp || SILENT_SPEAKERS.test(sp)) return false;
    return /saph/i.test(sp);
}

export function pickVocalReaction({ portrait = "neutral", override = null, lastId = null, rng = Math.random } = {}) {
    if (override && typeof override === "string" && BY_ID[override]) {
        return BY_ID[override];
    }
    const fam = (override && FAMILY_MAP[override]) ? override : resolveVocalFamily(portrait);
    const pool = FAMILY_MAP[fam] || FAMILY_MAP.neutral || VOCAL_REACTIONS;
    if (!pool.length) return null;
    const candidates = pool.length > 1 ? pool.filter((v) => v.id !== lastId) : pool;
    const pickPool = candidates.length ? candidates : pool;
    return pickPool[Math.floor(rng() * pickPool.length) % pickPool.length];
}
