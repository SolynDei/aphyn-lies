// Saphyros Priority Voice Director (100% DOM-free)
// Features:
//  - 5-tier Priority hierarchy (P5 boss/x4+ may interrupt P1/P2 chatter!)
//  - Adaptive global cooldown based on clip duration (short <2s -> 3.4s, medium -> 6.0s, long ref -> 11.5s!)
//  - Per-category cooldowns & probabilities
//  - Per-category Fisher-Yates shuffle bag (exhaust every clip before repeating!)
//  - Global LRU ring buffer of the last 14 played clip IDs (zero back-to-back cross-category repeats!)
//  - Exact contextual reference matching (Jhin on x4, Portal on wallbang, Quiet on long aim/cancel, NieR in Z3!)

import {
    SAPHYROS_VOICE_CAT_MAP,
    SAPHYROS_VOICE_BY_CAT
} from "../data/saphyros-voices.js";

const RECENT_LRU_SIZE = 14;

export function createSaphyrosDirectorState() {
    return {
        decks: {},          // cat -> remaining shuffled clip objects
        lastGlobalEnd: -999,
        lastGlobalStart: -999,
        lastPriority: 0,
        lastDur: 0,
        catReadyAt: {},     // cat -> earliest nowSec
        recentIds: [],      // LRU of last 14 played clip IDs
        bossSpoken: new Set(),
        perfectStreak: 0,
        lastRoomKey: null,
        roomKills: 0,
        pentaSpokenRoom: false
    };
}

export function ensureSaphyrosDirector(g) {
    if (!g._saphyDir) g._saphyDir = createSaphyrosDirectorState();
    return g._saphyDir;
}

export function resetSaphyrosRunFlags(g) {
    const d = ensureSaphyrosDirector(g);
    d.bossSpoken.clear();
    d.perfectStreak = 0;
    d.lastRoomKey = null;
    d.roomKills = 0;
    d.pentaSpokenRoom = false;
    if (g?.ship) {
        g.ship.saphyAmmo = null;
        g.ship.saphyMagSize = null;
        g.ship.saphyCycleTimer = 0;
        g.ship.saphyReload = null;
        g.ship.saphyOvercharged = false;
        g.ship.saphyDrag = null;
    }
}

export function getAdaptiveGlobalCooldown(lastDurSec = 1.0) {
    if (lastDurSec >= 4.2) return 11.5; // Let long iconic references breathe!
    if (lastDurSec >= 2.2) return 6.2;  // Medium tactical callouts / lore
    return 3.4;                         // Fast crisp shots, reloads & reactions
}

function shuffledCopy(arr, rng = Math.random) {
    const out = [...arr];
    for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
}

export function drawFromShuffleBag(dir, cat, { rng = Math.random, filterFn = null } = {}) {
    const full = SAPHYROS_VOICE_BY_CAT[cat] || [];
    if (!full.length) return null;

    if (!Array.isArray(dir.decks[cat]) || dir.decks[cat].length === 0) {
        dir.decks[cat] = shuffledCopy(full, rng);
    }

    const recentSet = new Set(dir.recentIds || []);
    const pass = (allowRecent) => {
        for (let i = 0; i < dir.decks[cat].length; i++) {
            const c = dir.decks[cat][i];
            if (filterFn && !filterFn(c)) continue;
            if (!allowRecent && recentSet.has(c.id)) continue;
            dir.decks[cat].splice(i, 1);
            return c;
        }
        return null;
    };

    let picked = pass(false) || pass(true);
    if (!picked && filterFn) {
        // Refill once if filtered pool was exhausted in current shuffled cycle
        const matches = full.filter(filterFn);
        if (!matches.length) return null;
        dir.decks[cat] = shuffledCopy(matches, rng);
        picked = pass(false) || pass(true);
    }
    return picked;
}

export function resolveSaphyrosReferenceContext(eventCat, ctx = {}) {
    if (eventCat === "streak_4" || eventCat === "multi_4") return "four";
    if (eventCat === "wallbang") return "wallbang";
    if (eventCat === "multi_2" || eventCat === "multi_3" || (eventCat === "multi_5" && (ctx.kills || 0) >= 2)) return "multi";
    if (eventCat === "overcharge") return "overcharge";
    if (eventCat === "perfect" || eventCat === "streak_3") return "perfect";
    if (eventCat === "elite") return "elite";
    if (eventCat === "cancel") return "cancel";
    if (ctx.zone >= 3 && (eventCat === "lore" || eventCat === "multi_3" || eventCat === "multi_4")) return "z3";
    if (ctx.killedAny) return "kill";
    return null;
}

export function resolveSaphyrosLegendaryContext(eventCat, ctx = {}) {
    const kills = Number(ctx.kills || 0);
    const roomKills = Number(ctx.roomKills || 0);
    const roomCleared = Boolean(ctx.roomCleared);
    const killedAny = Boolean(ctx.killedAny || kills > 0);
    const hasLiveHostiles = Boolean(ctx.hasLiveHostiles);

    // Reload streaks (even practiced in empty hallways!) must NEVER drop Baron/Pentakill/Ace/Spree!
    if (eventCat === "streak_4") return hasLiveHostiles ? ["streak_4"] : null;
    if (eventCat === "streak_2" || eventCat === "streak_3" || eventCat === "streak_5") return null;

    if (eventCat === "multi_5") {
        const out = [];
        if (kills >= 5 || (killedAny && roomKills >= 5 && !ctx.pentaAlreadySpoken)) out.push("penta");
        if (kills >= 3 || (killedAny && roomKills >= 4)) out.push("spree");
        if (roomCleared || kills >= 5) out.push("ace");
        if (roomCleared) out.push("baron", "room_clear");
        return out.length ? out : null;
    }
    if (eventCat === "multi_4") return killedAny ? ["spree", "streak_4"] : null;
    if (eventCat === "multi_3") return killedAny ? ["multi_3", "spree"] : null;
    if (eventCat === "multi_2") return killedAny ? ["multi_2"] : null;
    if (eventCat === "wallbang") return ["wallbang"];
    if (eventCat === "overcharge") return ["overcharge"];
    if (eventCat === "elite") return ["elite", "baron"];
    if (eventCat === "miss") return hasLiveHostiles ? ["miss"] : null;
    if (eventCat === "jam") return ["jam"];
    return null;
}

export function pickSaphyrosVoiceClip(g, eventCat, ctx = {}, nowSec = 0, rng = Math.random) {
    const dir = ensureSaphyrosDirector(g);
    const save = g?.save || null;
    const aff = Number(save?.affinity || 0);
    const zone = Number(ctx.zone ?? g?.roomState?.floor ?? 1);

    // Prevent repeating boss-specific lines inside the same fight
    if ((eventCat === "boss_princess" || eventCat === "boss_deux") && dir.bossSpoken.has(eventCat)) {
        return null;
    }
    // Firing into empty corridors with zero live enemies shouldn't trigger miss/taunt callouts
    if (eventCat === "miss" && !ctx.hasLiveHostiles) return null;

    const catSpec = SAPHYROS_VOICE_CAT_MAP[eventCat];
    if (!catSpec) return null;

    const fullCtx = { ...ctx, zone, pentaAlreadySpoken: Boolean(dir.pentaSpokenRoom) };

    // 1A. Rare high-impact LEGENDARY_REF upgrade roll (strictly context-matched!)
    const legCtxs = resolveSaphyrosLegendaryContext(eventCat, fullCtx);
    let useCat = eventCat;
    let refFilter = null;
    if (legCtxs && eventCat !== "boss_princess" && eventCat !== "boss_deux") {
        const legSpec = SAPHYROS_VOICE_CAT_MAP.legendary_ref;
        const legReady = nowSec >= (dir.catReadyAt.legendary_ref || -999);
        const legChance = (eventCat === "multi_5" && (Number(ctx.kills || 0) >= 5 || ctx.roomCleared)) ? 0.62
            : ((eventCat === "multi_4" || eventCat === "multi_3") ? 0.36 : (legSpec?.chance ?? 0.24));
        if (legReady && rng() < legChance) {
            const set = new Set(legCtxs);
            const hasMatch = (SAPHYROS_VOICE_BY_CAT.legendary_ref || []).some((c) => set.has(c.when));
            if (hasMatch) {
                useCat = "legendary_ref";
                refFilter = (c) => set.has(c.when);
            }
        }
    }

    // 1B. Optional contextual standard REFERENCE upgrade roll if legendary didn't fire
    const refCtx = useCat === eventCat ? resolveSaphyrosReferenceContext(eventCat, fullCtx) : null;
    if (refCtx && eventCat !== "boss_princess" && eventCat !== "boss_deux") {
        const refSpec = SAPHYROS_VOICE_CAT_MAP.ref;
        const refReady = nowSec >= (dir.catReadyAt.ref || -999);
        const refRollChance = refCtx === "four" ? 0.55 : (refSpec?.chance ?? 0.18);
        if (refReady && rng() < refRollChance) {
            const hasMatch = (SAPHYROS_VOICE_BY_CAT.ref || []).some((c) => c.when === refCtx);
            if (hasMatch) {
                useCat = "ref";
                refFilter = (c) => c.when === refCtx;
            }
        }
    }

    const chosenSpec = SAPHYROS_VOICE_CAT_MAP[useCat] || catSpec;
    const prio = useCat === "legendary_ref" ? 5 : (useCat === "ref" && refCtx === "four" ? 5 : chosenSpec.priority);

    // 2. Per-category cooldown check
    if (nowSec < (dir.catReadyAt[useCat] || -999)) return null;

    // 3. Adaptive global cooldown check (higher-priority P4/P5 may break P1/P2 cooldown after 1.2s!)
    const adaptiveCd = getAdaptiveGlobalCooldown(dir.lastDur);
    const elapsedSinceStart = nowSec - dir.lastGlobalStart;
    const elapsedSinceEnd = nowSec - dir.lastGlobalEnd;
    const canBypass = prio >= 4 && dir.lastPriority <= 2 && elapsedSinceStart >= 1.2;
    if (!canBypass && elapsedSinceEnd < adaptiveCd) return null;

    // 4. Probability roll (ref/legendary_ref already passed their own roll!)
    if (useCat !== "ref" && useCat !== "legendary_ref" && rng() > chosenSpec.chance) return null;

    // 5. Filter by affinity / evolution mod / room-clear accuracy
    const filterFn = refFilter || ((c) => {
        if ((c.minAff || 0) > aff) return false;
        if (useCat === "evo" && c.when && c.when !== ctx.weaponMod) return false;
        if (useCat === "multi_5" && c.id === "sp_m5_2" && Number(ctx.kills || 0) < 5) return false;
        if (useCat === "multi_5" && (c.id === "sp_m5_1" || c.id === "sp_m5_3") && !ctx.roomCleared && Number(ctx.kills || 0) < 5) return false;
        return true;
    });

    const picked = drawFromShuffleBag(dir, useCat, { rng, filterFn });
    if (!picked) return null;

    // Commit state
    dir.lastGlobalStart = nowSec;
    dir.lastGlobalEnd = nowSec + Math.max(0.6, picked.durSec || 1.2);
    dir.lastPriority = picked.priority ?? prio;
    dir.lastDur = picked.durSec || 1.2;
    dir.catReadyAt[useCat] = nowSec + chosenSpec.cdSec;
    if ((useCat === "ref" || useCat === "legendary_ref") && useCat !== eventCat) {
        dir.catReadyAt[eventCat] = nowSec + Math.max(2.5, catSpec.cdSec * 0.6);
    }
    if (eventCat === "boss_princess" || eventCat === "boss_deux") {
        dir.bossSpoken.add(eventCat);
    }
    if (picked.id === "sp_lref_pentakill") {
        dir.pentaSpokenRoom = true;
    }
    dir.recentIds.push(picked.id);
    if (dir.recentIds.length > RECENT_LRU_SIZE) dir.recentIds.shift();

    return picked;
}

export function triggerSaphyrosVoice(g, eventCat, ctx = {}, nowSec = 0) {
    const picked = pickSaphyrosVoiceClip(g, eventCat, ctx, nowSec);
    if (!picked) return null;
    if (g?.audio?.enabled && typeof g.audio.playVoiceClip === "function") {
        try {
            const vol = (picked.cat === "ref" || picked.cat === "legendary_ref") ? 0.82 : (picked.priority >= 4 ? 0.78 : 0.72);
            g.audio.playVoiceClip(picked.src, {
                volMult: vol,
                fallbackDurSec: picked.durSec || 1.6,
                radioStatic: false
            });
        } catch {}
    }
    return picked;
}
