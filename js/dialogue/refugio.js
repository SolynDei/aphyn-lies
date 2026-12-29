// 3-Channel Refugio Dialogue Registry (Aggregates Story -> Reactions -> Messages -> Ambient)

import { peekPendingDialogue, resolveDialogue } from "./narrative-engine.js";
import { STORY_CHAPTERS } from "./story/chapters.js";
import { DEATH_REACTION_EVENTS } from "./reactions/deaths.js";
import { WORLD_REACTION_EVENTS } from "./reactions/world-events.js";
import { AFFINITY_MESSAGE_EVENTS, getFirstInvernaderoDialogue, getFirstArmoryDialogue } from "./messages/affinity-saphy.js";
import {
    getRefugioHubGreeting, getRefugioBribeDialogue, getRefugioNoGiftsDialogue, getAmbientRefugioBanter
} from "./messages/ambient.js";

export { getFirstInvernaderoDialogue, getFirstArmoryDialogue, getRefugioHubGreeting, getRefugioBribeDialogue, getRefugioNoGiftsDialogue };

// Master ordered 3-Channel pool evaluated by the Narrative Director
export const ALL_REFUGIO_EVENTS = [
    ...STORY_CHAPTERS,          // Channel 1: Linear Main Story (highest priority, never repeats)
    ...DEATH_REACTION_EVENTS,   // Channel 2: Gameplay Reaction (specific deaths)
    ...WORLD_REACTION_EVENTS,   // Channel 2: Gameplay Reaction (lamps, walls, easter eggs)
    ...AFFINITY_MESSAGE_EVENTS  // Channel 3: New Messages (Affinity tiers, Flower Secret, Seals)
];

// Used by Refugio UI & Scanner to display "[● HISTORIA NUEVA]" / "[● NUEVO MENSAJE]" over Saphyniel's monitor!
export function getRefugioNotification(save) {
    return peekPendingDialogue(ALL_REFUGIO_EVENTS, { save, isDirectChat: true });
}

// Resolves the highest-priority dialogue for direct chat OR automatic return-to-Refugio arrival!
export function resolveRefugioDialogue(save, isDirectChat = false, onInstability = null) {
    const res = resolveDialogue(ALL_REFUGIO_EVENTS, { save, isDirectChat, onInstability });
    if (res) return res;
    if (!isDirectChat) return null;
    return {
        id: "ambient_fallback",
        channel: 4,
        meta: `SAPHYNIEL // AFINIDAD ${save?.affinity || 0}`,
        lines: getAmbientRefugioBanter(save, onInstability)
    };
}

// Compatibility helper returning lines directly
export function getReactiveRefugioDialogue(save, isDirectChat = false, onInstability = null) {
    const res = resolveRefugioDialogue(save, isDirectChat, onInstability);
    return res ? res.lines : getAmbientRefugioBanter(save, onInstability);
}
