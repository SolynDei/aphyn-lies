// Hades & Hades II-inspired Pool-Based Priority Narrative Engine
// Evaluates data-driven dialogue entries sorted by Priority Tier (1=Critical -> 4=Ambient),
// respects one-time consumption saved in `save.seenDialogues`, and cycles fallback pools cleanly!

import { persistSave } from "../core/save.js";

export const PRIORITY = {
    CRITICAL: 1, // One-time major story / secret events (Flower Secret, Truth Clues, Easter Eggs)
    QUEST:    2, // Character arc & progressive lore (Evil Seals, Endings reaction)
    REACTIVE: 3, // Contextual gameplay reactions (last killer, lamps broken, cracked walls)
    AMBIENT:  4  // Looping banter / general world-building
};

export function pickDialogueEvent(events, ctx) {
    const save = ctx?.save;
    const seen = save?.seenDialogues || {};
    const valid = events.filter((ev) => {
        if (ev.once && seen[ev.id]) return false;
        if (typeof ev.when === "function" && !ev.when(ctx)) return false;
        return true;
    });
    if (!valid.length) return null;

    valid.sort((a, b) => (a.priority || 4) - (b.priority || 4));
    const chosen = valid[0];
    if (chosen.once && save) {
        if (!save.seenDialogues) save.seenDialogues = {};
        save.seenDialogues[chosen.id] = true;
        if (typeof chosen.onConsume === "function") chosen.onConsume(ctx);
        persistSave(save);
    }
    return typeof chosen.lines === "function" ? chosen.lines(ctx) : chosen.lines;
}
