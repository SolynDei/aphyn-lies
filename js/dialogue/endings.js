// Endings & Hidden Lore Logs (El Relicario Silencioso — Punto #5 Completo!)

export { LORE_LOGS, getNormalEndingResetDialogue } from "./story/chapters.js";
export {
    countSecretClues, canUnlockTrueRoute, canUnlockEndingB,
    getAntennaIntroDialogue, getAntennaObeyDialogue, getAphynNormalDefeatLines,
    getSaphyBetrayalDialogue, SAPHY_FINALE_PHASE_LINES,
    getReconciliationDialogue, getEndingADialogue, getEndingBDialogue
} from "./story/aphyn-finale.js";
import { canUnlockTrueRoute, SAPHY_FINALE_PHASE_LINES, getReconciliationDialogue } from "./story/aphyn-finale.js";

export function hasUnlockedSecretTruth(save) {
    return canUnlockTrueRoute(save);
}

export function getSecretRevealDialogue() {
    return [SAPHY_FINALE_PHASE_LINES.p1];
}

export function getSecretFinaleChoiceDialogue(onEndingA, onEndingB, save = null) {
    return getReconciliationDialogue(save, { onEndingA, onEndingB });
}
