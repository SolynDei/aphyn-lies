// Secret Archive Lore Logs, Clue Evaluator & Secret Route Climax / Endings Scripts

export const LORE_LOGS = [
    {
        title: "REGISTRO #01 // SELLOS DEL REFUGIO",
        lines: [
            { speaker: "ARCHIVO LUNAR", portrait: "robot", text: "[REGISTRO RECUPERADO]: «Los supuestos 'sellos malignos' del Refugio Lunar no provienen del Búnker. Fueron activados manualmente desde el exterior para aislar al Piloto.»" },
            { speaker: "ARCHIVO LUNAR", portrait: "robot", text: "«Las 4 cámaras perimetrales y la escotilla de suministro sí atraviesan el sello sin interferencia alguna.»" }
        ]
    },
    {
        title: "REGISTRO #02 // CONTEO DE FLORES",
        lines: [
            { speaker: "ARCHIVO LUNAR", portrait: "robot", text: "[REGISTRO RECUPERADO]: «La energía absorbida por la escotilla de Flores no alimenta los motores del Refugio. Se desvía directamente hacia la cámara del Piso 3.»" },
            { speaker: "ARCHIVO LUNAR", portrait: "robot", text: "«Cada intento fallido deja residuos de datos que fortalecen al guardián del fondo.»" }
        ]
    },
    {
        title: "REGISTRO #03 // ANAGRAMA DE ACCESO",
        lines: [
            { speaker: "ARCHIVO LUNAR", portrait: "robot", text: "[REGISTRO RECUPERADO]: «Firma de protocolo detectada: S-A-P-H-Y-N-I-E-L. Reordenamiento de máscara activo en el núcleo del Búnker.»" },
            { speaker: "ARCHIVO LUNAR", portrait: "robot", text: "«Si llegas al trono del Piso 3 con suficiente verdad reunida, la máscara no podrá sostenerse.»" }
        ]
    }
];

export function countSecretClues(save) {
    const st = save?.stats || {};
    let clues = 0;
    if ((save?.affinity || 0) >= 4) clues++;
    if (st.flowerSecretSeen) clues++;
    if ((st.loreFound || 0) >= 1) clues++;
    if (save?.titleSecretFound) clues++;
    if ((save?.clears || 0) >= 1) clues++;
    if ((st.sealLoreStage || 0) >= 2) clues++;
    return clues;
}

export function hasUnlockedSecretTruth(save) {
    return countSecretClues(save) >= 3;
}

export function getSecretRevealDialogue() {
    return [
        {
            speaker: "APHYL",
            portrait: "serious",
            text: "Basta de fingir... Ya viste los registros, las flores, las cámaras... y hasta reordenaste las letras de mi nombre."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "angry",
            text: "A-P-H-Y-N  L-I-E-S. Nunca hubo dos personas en esta base lunar, piloto. Cada flor que pasaste por la escotilla me devolvió la fuerza para sostener estas cadenas."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "sad",
            text: "Si de verdad conoces la verdad detrás del Refugio... demuéstrame que puedes sobrevivir a quien te guió desde el principio."
        }
    ];
}

export function getSecretFinaleChoiceDialogue(onDestroy, onSave) {
    return [
        {
            speaker: "SAPHYNIEL",
            portrait: "worried",
            text: "Las cadenas cedieron... Mi núcleo apenas responde. Por primera vez en cientos de intentos, un piloto no cayó antes de verme de frente."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "sad",
            text: "Te mentí desde que pusiste un pie en el Refugio Lunar. Te usé para alimentar este búnker... Ahora la decisión final es completamente tuya.",
            choices: [
                { label: "«Romper las cadenas y destruirla»", onPick: onDestroy },
                { label: "«Extender la mano y salvarla»", onPick: onSave }
            ]
        }
    ];
}
