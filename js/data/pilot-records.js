// Pure DOM-free Pilot Records, Bond/Divergence Tiers & Ending Gate Constants
// Single source of truth for the Pilot Bed "Bitácora" modal and aphyn-finale.js gates.

import { getDifficultySpec } from "./difficulty.js";
import { MEMORY_CG_SCENES, CHESS_PUZZLES } from "./saphy-console.js";
import { M3R_COLLECTIBLES, M3R_OUTFITS } from "./m3r-shop.js";

// Maps real integer affinity points (unique max ~14: 10 gifts + 4 chess + repeatable petals) -> 0..100 display scale.
export const AFFINITY_SCORE_PER_POINT = 7.5;

export const BOND_TIERS = [
    { min: 0,  max: 14,  id: "distant",   label: "Distante",  phrase: "Saphyniel mantiene el canal en estricta rutina." },
    { min: 15, max: 34,  id: "cautious",  label: "Cautelosa", phrase: "Todavía mide sus palabras, pero ya te escucha." },
    { min: 35, max: 54,  id: "comfy",     label: "Cómoda",    phrase: "Baja la guardia contigo y habla con más calma." },
    { min: 55, max: 74,  id: "close",     label: "Cercana",   phrase: "Espera tu regreso cada vez que bajas al búnker." },
    { min: 75, max: 89,  id: "sincere",   label: "Sincera",   phrase: "Te deja ver las grietas detrás del monitor." },
    { min: 90, max: 100, id: "bonded",    label: "Vinculada", phrase: "Ya no se siente sola de su lado del cristal." }
];

export const DIVERGENCE_TIERS = [
    { min: 0,  max: 14,  id: "obedient",   label: "Obediente",      reading: "Respuestas idénticas al patrón de la unidad U-02.", color: "#9ce6f2" },
    { min: 15, max: 34,  id: "curious",    label: "Curioso",        reading: "Preguntas fuera de directiva detectadas en el enlace.", color: "#8bd4dc" },
    { min: 35, max: 54,  id: "awake",      label: "Despierto",      reading: "La memoria residual interfiere con las órdenes.", color: "#e5c158" },
    { min: 55, max: 74,  id: "defiant",    label: "Desafiante",     reading: "Revisa registros sellados y duda del protocolo.", color: "#f0a05e" },
    { min: 75, max: 89,  id: "autonomous", label: "Autónomo",       reading: "Actúa por voluntad propia. Corrección no viable.", color: "#ff6e7f" },
    { min: 90, max: 100, id: "offcycle",   label: "Fuera de ciclo", reading: "Error de clasificación. El sujeto recuerda demasiado.", color: "#ff2644" }
];

// Single editable configuration table for all 3 endings (numbers ready for balancing).
export const ENDING_REQUIREMENTS = {
    normal: {
        id: "normal",
        minAffinity: 0,
        minInstability: 0,
        minClues: 0,
        requireDeuxClear: false,
        requireDeuxRelic: false,
        requiredGifts: []
    },
    ending_a_rest: {
        id: "ending_a_rest",
        minAffinity: 4,        // ~30/100 (Cautelosa)
        minInstability: 55,    // 55/100 (Desafiante)
        minClues: 4,
        requireDeuxClear: true,
        requireDeuxRelic: false,
        requiredGifts: []
    },
    ending_b_home: {
        id: "ending_b_home",
        minAffinity: 10,       // ~75/100 (Sincera)
        minInstability: 80,    // 80/100 (Autónomo)
        minClues: 5,
        requireDeuxClear: true,
        requireDeuxRelic: true,
        requiredGifts: ["lentes_lab", "reloj_roto"]
    }
};

export function getAffinityDisplayScore(save) {
    const raw = Math.max(0, Number(save?.affinity) || 0);
    return Math.max(0, Math.min(100, Math.round(raw * AFFINITY_SCORE_PER_POINT)));
}

export function countEscotillaUpgrades(save) {
    let sum = 0;
    const up = save?.upgrades;
    if (up && typeof up === "object") {
        for (const v of Object.values(up)) {
            sum += Math.max(0, Math.floor(Number(v) || 0));
        }
    }
    const ab = save?.escotillaAB;
    if (ab && typeof ab === "object") {
        for (const entry of Object.values(ab)) {
            sum += Math.max(0, Math.floor(Number(entry?.level) || 0));
        }
    }
    return sum;
}

export function getBondTier(save) {
    const score = getAffinityDisplayScore(save);
    const tier = BOND_TIERS.find((t) => score >= t.min && score <= t.max) || BOND_TIERS[0];
    return { ...tier, score, rawAffinity: Math.max(0, Math.floor(Number(save?.affinity) || 0)) };
}

export function getDivergenceLevel(save) {
    const value = Math.max(0, Math.min(100, Math.round(Number(save?.instability) || 0)));
    const tier = DIVERGENCE_TIERS.find((t) => value >= t.min && value <= t.max) || DIVERGENCE_TIERS[0];
    return { ...tier, value };
}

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

export function evaluateEndingGates(save) {
    const clues = countSecretClues(save);
    const aff = Math.max(0, Number(save?.affinity) || 0);
    const inst = Math.max(0, Number(save?.instability) || 0);
    const gifts = save?.stats?.giftsGiven || {};
    const deuxDone = Boolean(save?.deuxCleared || save?.stats?.deuxRelicSeen);

    const a = ENDING_REQUIREMENTS.ending_a_rest;
    const b = ENDING_REQUIREMENTS.ending_b_home;

    const endingAReady = Boolean(
        (!a.requireDeuxClear || deuxDone)
        && aff >= a.minAffinity
        && inst >= a.minInstability
        && clues >= a.minClues
    );
    const hasBGifts = b.requiredGifts.every((gid) => Boolean(gifts[gid]));
    const endingBReady = Boolean(
        endingAReady
        && aff >= b.minAffinity
        && inst >= b.minInstability
        && clues >= b.minClues
        && (!b.requireDeuxRelic || Boolean(save?.stats?.deuxRelicSeen))
        && hasBGifts
    );

    return {
        clues,
        affinity: aff,
        affinityScore: getAffinityDisplayScore(save),
        instability: inst,
        normalReady: true,
        endingAReady,
        endingBReady,
        requirements: ENDING_REQUIREMENTS
    };
}

export function buildPilotRecordsModel(save) {
    const st = save?.stats || {};
    const bond = getBondTier(save);
    const divergence = getDivergenceLevel(save);
    const diff = getDifficultySpec(save?.difficulty);
    const memUnlocked = MEMORY_CG_SCENES.filter((m) => save?.memoriesUnlocked?.[m.id] || st.giftsGiven?.[m.id]).length;
    const chessSolved = CHESS_PUZZLES.filter((p) => save?.chessPuzzlesSolved?.[p.id]).length;
    const colUnlocked = Array.isArray(save?.m3rCollectibles) ? save.m3rCollectibles.length : 0;
    const colTotal = Array.isArray(M3R_COLLECTIBLES) ? M3R_COLLECTIBLES.length : 0;
    const outfitsUnlocked = Math.max(0, (Array.isArray(save?.m3rOutfits) ? save.m3rOutfits.length : 1) - 1);
    const outfitsTotal = Math.max(0, Object.keys(M3R_OUTFITS).length - 1);
    const deathsExact = Number(st.totalDeaths) || 0;
    const deaths = deathsExact > 0
        ? deathsExact
        : (save?.lastDeath ? Math.max(1, (Number(save.attempts) || 0) - (Number(save.clears) || 0)) : 0);

    return {
        bond,
        divergence,
        difficultyLabel: diff?.name || "Normal",
        combatStats: [
            { label: "Intentos totales", value: String(Number(save?.attempts) || 0) },
            { label: "Muertes registradas", value: String(deaths) },
            { label: "Enemigos abatidos", value: String(Number(st.totalKills) || 0) },
            { label: "Sector más alto", value: `ZONA ${Math.max(1, Number(save?.highestFloor) || 1)}` },
            { label: "Victorias Zona 1", value: String(Number(save?.clears) || 0) },
            { label: "Zona 2 despejada", value: save?.theaterCleared ? "SÍ" : "NO" },
            { label: "Zona 3 despejada", value: save?.deuxCleared ? "SÍ" : "NO" },
            { label: "Finales registrados", value: String(Array.isArray(st.endingsSeen) ? st.endingsSeen.length : 0) }
        ],
        archiveStats: [
            { label: "Recuerdos (CG)", value: `${memUnlocked} / ${MEMORY_CG_SCENES.length}` },
            { label: "Puzles de ajedrez", value: `${chessSolved} / ${CHESS_PUZZLES.length}` },
            { label: "Coleccionables M3R", value: `${colUnlocked} / ${colTotal}` },
            { label: "Atuendos M3R", value: `${outfitsUnlocked} / ${outfitsTotal}` },
            { label: "Pétalos entregados", value: String(Number(st.petalsGiven) || 0) },
            { label: "Flores invertidas", value: String(Number(st.flowersGiven) || 0) },
            { label: "Compras en tienda", value: String(Number(st.shopBuys) || 0) },
            { label: "Registros hallados", value: String(Number(st.loreFound) || 0) },
            { label: "Muros secretos", value: String(Number(st.secretsBroken) || 0) },
            { label: "Faros rotos", value: String(Number(st.lampsBroken) || 0) },
            { label: "Sinergias forjadas", value: String(Number(st.synergiesForged) || 0) },
            { label: "Brechas superadas", value: String(Number(st.minigamesCleared) || 0) }
        ]
    };
}
