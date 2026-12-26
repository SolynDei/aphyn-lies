// Intermission Guest Scheduler (UNIDAD-M3R & Saphyniel) — 100% DOM-free & pure!
// Rules:
// - UNIDAD-M3R: ONLY appears in the FIRST or the LAST intermission of a zone (never middle, never all 3!).
//   If M3R did not appear in the first intermission, M3R is GUARANTEED (100%) in the last.
// - Saphyniel: appears sometimes in earlier intermissions, and is GUARANTEED (100%) in the last
//   intermission if she has not appeared yet!

export function resetIntermissionGuests(run, scope = "default") {
    if (!run) return;
    if (!run.intermissionGuests || typeof run.intermissionGuests !== "object") {
        run.intermissionGuests = {};
    }
    run.intermissionGuests[scope] = { seenM3R: false, seenSaphy: false, lastSlot: 0 };
}

export function decideIntermissionGuests(run, slot, totalSlots = 3, { saphyAllowed = true, scope = "default", rng = Math.random } = {}) {
    const isFirst = slot <= 1;
    const isLast = slot >= totalSlots;

    if (!run) {
        return {
            hasM3R: isLast,
            hasSaphy: saphyAllowed && isLast,
            saphyHasReward: saphyAllowed && isLast && rng() < 0.5
        };
    }
    if (!run.intermissionGuests || typeof run.intermissionGuests !== "object") {
        run.intermissionGuests = {};
    }
    if (!run.intermissionGuests[scope]) {
        run.intermissionGuests[scope] = { seenM3R: false, seenSaphy: false, lastSlot: 0 };
    }
    const mem = run.intermissionGuests[scope];
    mem.lastSlot = slot;

    // M3R: strictly first OR last, NEVER middle, NEVER all 3!
    let hasM3R = false;
    if (!mem.seenM3R) {
        if (isFirst) hasM3R = rng() < 0.5;
        else if (isLast) hasM3R = true;
    }

    // Saphyniel: sometimes early, and ALWAYS present in the final/3rd intermission to say a few words!
    // Whether she grants a blessing/reward on the final stop is random (sometimes yes, sometimes just words).
    let hasSaphy = false;
    let saphyHasReward = false;
    if (saphyAllowed) {
        if (isLast) {
            hasSaphy = true;
            saphyHasReward = rng() < 0.5;
        } else if (!mem.seenSaphy) {
            hasSaphy = rng() < 0.52;
            saphyHasReward = hasSaphy && rng() < 0.65;
        } else {
            hasSaphy = rng() < 0.25;
            saphyHasReward = hasSaphy && rng() < 0.4;
        }
    }

    if (hasM3R) mem.seenM3R = true;
    if (hasSaphy) mem.seenSaphy = true;
    return { hasM3R, hasSaphy, saphyHasReward };
}
