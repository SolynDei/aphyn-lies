// Saphyros Priority Voice Director v2 (100% DOM-free)
// Features:
//  - 5-tier Priority hierarchy (P5 boss/clutch/tip_streak/x4+ may interrupt P1/P2 chatter!)
//  - Adaptive global cooldown based on clip duration (short -> 5.5s, medium -> 8.5s, long ref -> 11.5s!)
//  - Multi-trigger `triggers: [...]` routing so ALL 56 ref/legendary_ref clips join matching event pools
//  - Per-category Fisher-Yates shuffle bag (exhaust every clip before repeating!)
//  - Global LRU ring buffer of the last 28 played clip IDs (zero cross-category repeats!)
//  - Anti-overlap guard between `perfect` and `overcharge` reloads

import {
    SAPHYROS_VOICE_CAT_MAP,
    SAPHYROS_VOICE_BY_CAT
} from "../data/saphyros-voices.js";

export const RECENT_LRU_SIZE = 28;

export function createSaphyrosDirectorState() {
    return {
        decks: {},          // cat -> remaining shuffled clip objects
        lastGlobalEnd: -999,
        lastGlobalStart: -999,
        lastPriority: 0,
        lastDur: 0,
        lastPerfectAt: -999,
        catReadyAt: {},     // cat -> earliest nowSec
        recentIds: [],      // LRU of last 28 played clip IDs
        bossSpoken: new Set(),
        perfectStreak: 0,
        tipStreak: 0,
        lastReloadJammed: false,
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
    d.tipStreak = 0;
    d.lastReloadJammed = false;
    d.lastPerfectAt = -999;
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
    if (g) {
        g.saphyrosCoins = [];
        g.haloshotChains = [];
    }
}

export function getAdaptiveGlobalCooldown(lastDurSec = 1.0) {
    if (lastDurSec >= 4.2) return 11.5; // Let long iconic references breathe!
    if (lastDurSec >= 2.2) return 8.5;  // Medium tactical callouts / lore
    return 5.5;                         // Crisp breathing room across 50-80 shots/zone
}

function shuffledCopy(arr, rng = Math.random) {
    const out = [...arr];
    for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
}

export function clipMatchesTriggers(clip, keySet) {
    if (!clip || !keySet?.size) return false;
    if (Array.isArray(clip.triggers) && clip.triggers.length) {
        return clip.triggers.some((t) => keySet.has(t));
    }
    return Boolean(clip.when && keySet.has(clip.when));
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
        const matches = full.filter(filterFn);
        if (!matches.length) return null;
        dir.decks[cat] = shuffledCopy(matches, rng);
        picked = pass(false) || pass(true);
    }
    return picked;
}

export function resolveSaphyrosReferenceContext(eventCat, ctx = {}) {
    if (eventCat === "streak_4" || eventCat === "multi_4") return "four";
    if (eventCat === "tip_crit") return "tip_crit";
    if (eventCat === "tip_streak") return "tip_streak";
    if (eventCat === "long_shot") return "long_shot";
    if (eventCat === "close_range") return "close_range";
    if (eventCat === "clutch_save") return "clutch_save";
    if (eventCat === "overkill") return "overkill";
    if (eventCat === "boss_kill") return "boss_kill";
    if (eventCat === "idle_shot") return "idle_shot";
    if (eventCat === "jam_redemption") return "jam_redemption";
    if (eventCat === "wallbang") return "wallbang";
    if (eventCat === "multi_2" || eventCat === "multi_3" || (eventCat === "multi_5" && (ctx.kills || 0) >= 2)) return "multi";
    if (eventCat === "overcharge") return "overcharge";
    if (eventCat === "perfect" || eventCat === "streak_2" || eventCat === "streak_3") return "perfect";
    if (eventCat === "elite") return "elite";
    if (eventCat === "cancel") return "cancel";
    if (eventCat === "lore") return "lore";
    if (ctx.zone >= 3 && (eventCat === "multi_3" || eventCat === "multi_4")) return "z3";
    if (ctx.killedAny) return "kill";
    return null;
}

function getRefTriggerKeys(eventCat, ctx = {}) {
    const keys = new Set([eventCat]);
    if (eventCat === "multi_2" || eventCat === "multi_3") keys.add("multi");
    if (eventCat === "multi_4") { keys.add("four"); keys.add("multi"); }
    if (eventCat === "streak_4") keys.add("four");
    if (eventCat === "multi_5" && (ctx.kills || 0) >= 2) keys.add("multi");
    if (eventCat === "boss_kill") keys.add("elite");
    if (eventCat === "tip_streak") keys.add("tip_crit");
    if (eventCat === "jam_redemption") keys.add("perfect");
    if (ctx.zone >= 3 && (eventCat === "lore" || eventCat === "multi_3" || eventCat === "multi_4")) keys.add("z3");
    if (ctx.killedAny) keys.add("kill");
    return keys;
}

export function resolveSaphyrosLegendaryContext(eventCat, ctx = {}) {
    const kills = Number(ctx.kills || 0);
    const roomKills = Number(ctx.roomKills || 0);
    const roomCleared = Boolean(ctx.roomCleared);
    const killedAny = Boolean(ctx.killedAny || kills > 0);
    const hasLiveHostiles = Boolean(ctx.hasLiveHostiles);

    // Reload streaks (even practiced in empty hallways!) must NEVER drop Baron/Pentakill/Ace/Spree!
    if (eventCat === "streak_4") return hasLiveHostiles ? ["streak_4"] : null;
    if (eventCat === "streak_5") return hasLiveHostiles ? ["streak_5"] : null;
    if (eventCat === "streak_2" || eventCat === "streak_3") return null;

    if (eventCat === "multi_5") {
        const out = [];
        if (kills >= 5 || (killedAny && roomKills >= 5 && !ctx.pentaAlreadySpoken)) out.push("penta");
        if (kills >= 3 || (killedAny && roomKills >= 4)) out.push("spree");
        if (roomCleared || kills >= 5) out.push("ace");
        if (roomCleared) out.push("baron", "room_clear");
        return out.length ? out : null;
    }
    if (eventCat === "multi_4") return killedAny ? ["multi_4", "spree", "streak_4"] : null;
    if (eventCat === "multi_3") return killedAny ? ["multi_3", "spree"] : null;
    if (eventCat === "multi_2") return killedAny ? ["multi_2"] : null;
    if (eventCat === "tip_crit") return ["tip_crit"];
    if (eventCat === "tip_streak") return ["tip_streak", "tip_crit"];
    if (eventCat === "long_shot") return ["long_shot"];
    if (eventCat === "close_range") return ["close_range"];
    if (eventCat === "clutch_save") return ["clutch_save"];
    if (eventCat === "overkill") return ["overkill"];
    if (eventCat === "boss_kill") return ["boss_kill", "baron", "room_clear"];
    if (eventCat === "idle_shot") return ["idle_shot"];
    if (eventCat === "wallbang") return ["wallbang"];
    if (eventCat === "overcharge") return ["overcharge"];
    if (eventCat === "elite") return ["elite", "baron"];
    if (eventCat === "miss") return hasLiveHostiles ? ["miss"] : null;
    if (eventCat === "jam") return ["jam"];
    if (eventCat.startsWith("haloshot_")) return null;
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

    // Anti-overlap: don't trigger `overcharge` right after `perfect` on the exact same reload beat!
    if (eventCat === "overcharge" && (nowSec - (dir.lastPerfectAt ?? -999)) < 2.2) return null;

    const catSpec = SAPHYROS_VOICE_CAT_MAP[eventCat];
    if (!catSpec) return null;

    const fullCtx = { ...ctx, zone, pentaAlreadySpoken: Boolean(dir.pentaSpokenRoom) };

    // 1A. Rare high-impact LEGENDARY_REF upgrade roll (strictly context-matched via multi-trigger!)
    const legCtxs = resolveSaphyrosLegendaryContext(eventCat, fullCtx);
    let useCat = eventCat;
    let refFilter = null;
    if (legCtxs && eventCat !== "boss_princess" && eventCat !== "boss_deux") {
        const legSpec = SAPHYROS_VOICE_CAT_MAP.legendary_ref;
        const legReady = nowSec >= (dir.catReadyAt.legendary_ref || -999);
        const legChance = (eventCat === "multi_5" && (Number(ctx.kills || 0) >= 5 || ctx.roomCleared)) ? 0.58
            : ((eventCat === "multi_4" || eventCat === "multi_3" || eventCat === "boss_kill") ? 0.36 : (legSpec?.chance ?? 0.26));
        if (legReady && rng() < legChance) {
            const set = new Set(legCtxs);
            const hasMatch = (SAPHYROS_VOICE_BY_CAT.legendary_ref || []).some((c) => clipMatchesTriggers(c, set));
            if (hasMatch) {
                useCat = "legendary_ref";
                refFilter = (c) => clipMatchesTriggers(c, set);
            }
        }
    }

    // 1B. Multi-trigger standard REFERENCE upgrade roll if legendary didn't fire
    if (useCat === eventCat && eventCat !== "boss_princess" && eventCat !== "boss_deux" && !eventCat.startsWith("haloshot_")) {
        const refSpec = SAPHYROS_VOICE_CAT_MAP.ref;
        const refReady = nowSec >= (dir.catReadyAt.ref || -999);
        const refKeys = getRefTriggerKeys(eventCat, fullCtx);
        const isFour = eventCat === "streak_4" || eventCat === "multi_4";
        const refRollChance = isFour ? 0.50 : (eventCat === "tip_crit" || eventCat === "boss_kill" ? 0.26 : (refSpec?.chance ?? 0.22));
        if (refReady && rng() < refRollChance) {
            const hasMatch = (SAPHYROS_VOICE_BY_CAT.ref || []).some((c) => clipMatchesTriggers(c, refKeys));
            if (hasMatch) {
                useCat = "ref";
                refFilter = (c) => clipMatchesTriggers(c, refKeys);
            }
        }
    }

    const chosenSpec = SAPHYROS_VOICE_CAT_MAP[useCat] || catSpec;
    const isFourOverride = useCat === "ref" && (eventCat === "streak_4" || eventCat === "multi_4");
    const prio = useCat === "legendary_ref" ? 5 : (isFourOverride ? 5 : chosenSpec.priority);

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
        if (useCat === "multi_5" && (c.id === "sp_m5_1" || c.id === "sp_m5_3" || c.id === "sp_m5_4" || c.id === "sp_m5_5") && !ctx.roomCleared && Number(ctx.kills || 0) < 5) return false;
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
        dir.catReadyAt[eventCat] = nowSec + Math.max(3.0, catSpec.cdSec * 0.65);
    }
    if (eventCat === "perfect" || eventCat === "jam_redemption" || eventCat.startsWith("streak_")) {
        dir.lastPerfectAt = nowSec;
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
