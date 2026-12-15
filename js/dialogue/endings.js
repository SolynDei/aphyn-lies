// Endings & Hidden Lore Logs (El Relicario Silencioso)
// Note: Final Normal ("El Mismo Mañana") is active. The 2 Additional Endings remain pending Saphy's future design!

export { LORE_LOGS, getNormalEndingResetDialogue } from "./story/chapters.js";

// Reserved hook for future Secret Route (disabled until Saphy defines the 2 new additional endings)
export function countSecretClues(save) {
    if (!save) return 0;
    let clues = 0;
    if (save.titleSecretFound) clues++;
    if ((save.affinity || 0) >= 4) clues++;
    if ((save.stats?.loreFound || 0) >= 2) clues++;
    if (save.stats?.flowerSecretSeen) clues++;
    if ((save.instability || 0) >= 55) clues++;
    return clues;
}

export function hasUnlockedSecretTruth() {
    // 2 additional endings are intentionally on hold per Saphy's direction!
    return false;
}

export function getSecretRevealDialogue() {
    return [{
        speaker: "SISTEMA",
        portrait: "serious",
        meta: "ARCHIVO PENDIENTE",
        text: "[RUTA SECRETA EN DESARROLLO — LOS 2 FINALES ADICIONALES SERÁN INTEGRADOS EN UNA PRÓXIMA ACTUALIZACIÓN.]"
    }];
}

export function getSecretFinaleChoiceDialogue(onDestroy, onSave) {
    return [{
        speaker: "SISTEMA",
        portrait: "serious",
        meta: "ARCHIVO PENDIENTE",
        text: "[SELECCIÓN DE FINALES ADICIONALES RESERVADA PARA FUTURA ACTUALIZACIÓN.]",
        choices: [
            { label: "Probar Final Normal (El Mismo Mañana)", onPick: () => onSave?.() }
        ]
    }];
}
