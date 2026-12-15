// 3-Channel Narrative Director (Hades / Hades II + Persona-inspired Priority Architecture)
// Strictly separates:
//   Channel 1 (STORY):    Ordered linear Main Story chapters — highest priority, NEVER repeat.
//   Channel 2 (REACTION): Gameplay reaction events (deaths, lamps, walls, low-HP pasillo, gifts, easter eggs).
//   Channel 3 (MESSAGE):  New Messages unlocked by Affinity (0-1 Cold -> 2-3 Cracks -> 4+ Warmth) & Pilot Divergence.
//   Channel 4 (AMBIENT):  Repeatable affinity-aware banter fallback when all 3 channels are caught up.

import { persistSave } from "../core/save.js";

export const CHANNELS = {
    STORY: 1,
    REACTION: 2,
    MESSAGE: 3,
    AMBIENT: 4
};

// Backwards-compatible alias
export const PRIORITY = {
    CRITICAL: CHANNELS.STORY,
    QUEST: CHANNELS.REACTION,
    REACTIVE: CHANNELS.MESSAGE,
    AMBIENT: CHANNELS.AMBIENT
};

function isEventEligible(ev, ctx) {
    if (!ev) return false;
    const seen = ctx?.save?.seenDialogues || {};
    if (ev.once && ev.id && seen[ev.id]) return false;
    if (typeof ev.when === "function" && !ev.when(ctx)) return false;
    return true;
}

// Non-destructive peek: tells the UI whether a New Story / Reaction / New Message badge should glow!
export function peekPendingDialogue(events, ctx) {
    const eligible = (events || []).filter((ev) => isEventEligible(ev, ctx));
    if (!eligible.length) return null;
    eligible.sort((a, b) => (a.channel ?? a.priority ?? CHANNELS.AMBIENT) - (b.channel ?? b.priority ?? CHANNELS.AMBIENT));
    const top = eligible[0];
    const ch = top.channel ?? top.priority ?? CHANNELS.AMBIENT;
    if (ch >= CHANNELS.AMBIENT) return null;
    return {
        id: top.id,
        channel: ch,
        badge: ch === CHANNELS.STORY ? "HISTORIA NUEVA" : (ch === CHANNELS.REACTION ? "EVENTO NUEVO" : "NUEVO MENSAJE")
    };
}

// Resolve & consume the highest-priority dialogue event across all channels
export function resolveDialogue(events, ctx) {
    const eligible = (events || []).filter((ev) => isEventEligible(ev, ctx));
    if (!eligible.length) return null;

    eligible.sort((a, b) => (a.channel ?? a.priority ?? CHANNELS.AMBIENT) - (b.channel ?? b.priority ?? CHANNELS.AMBIENT));
    const picked = eligible[0];

    if (ctx?.save) {
        if (!ctx.save.seenDialogues) ctx.save.seenDialogues = {};
        if (picked.once && picked.id) ctx.save.seenDialogues[picked.id] = true;
        if (typeof picked.onConsume === "function") picked.onConsume(ctx);
        persistSave(ctx.save);
    }

    const lines = typeof picked.lines === "function" ? picked.lines(ctx) : picked.lines;
    const meta = typeof picked.meta === "function" ? picked.meta(ctx) : (picked.meta || null);
    return {
        id: picked.id,
        channel: picked.channel ?? picked.priority ?? CHANNELS.AMBIENT,
        meta,
        lines
    };
}

// Legacy helper returning just lines array
export function pickDialogueEvent(events, ctx) {
    const res = resolveDialogue(events, ctx);
    return res ? res.lines : null;
}
