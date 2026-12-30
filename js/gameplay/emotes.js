// APHYN LIES — Reworked Emotes System (34 Emotes · 3 Core Categories + FAVORITOS · Saphyniel Duet!)
// 100% DOM-free & headless-testable in Node.js!

import {
    EMOTE_CATEGORIES, EMOTE_RADIAL_SLOTS, EMOTE_MAP, EMOTE_LIST,
    DEFAULT_FAVORITE_EMOTES, getEmoteById, isEmoteUnlocked,
    sanitizeFavoriteEmotes, toggleFavoriteEmote, getEmotesForCategory,
    buildEmoteIconSvg
} from "../data/emotes-catalog.js";

export {
    EMOTE_CATEGORIES, EMOTE_RADIAL_SLOTS, EMOTE_MAP, EMOTE_LIST,
    DEFAULT_FAVORITE_EMOTES, getEmoteById, isEmoteUnlocked,
    sanitizeFavoriteEmotes, toggleFavoriteEmote, getEmotesForCategory,
    buildEmoteIconSvg
};

let duetAudio = null;
let duetFadeTimer = null;

function startDuetTrack(item, audio) {
    if (typeof Audio === "undefined" || !item?.musicSrc) return;
    stopDuetTrack(audio, true);
    if (audio && audio.enabled === false) return;
    try {
        // Built-in original 16-bit winter music-box waltz (user may replace this file with a licensed track)
        const vol = Math.max(0.05, Math.min(0.85, (audio?.musicVolume ?? 0.78) * (audio?.volume ?? 0.55) * 0.92));
        const a = new Audio(item.musicSrc);
        a.loop = true;
        a.volume = 0.02;
        duetAudio = a;
        audio?.setVoiceDucking?.(true, true);
        const playPromise = a.play();
        if (playPromise && typeof playPromise.catch === "function") playPromise.catch(() => {});
        let step = 0;
        if (duetFadeTimer) clearInterval(duetFadeTimer);
        duetFadeTimer = setInterval(() => {
            if (duetAudio !== a) { clearInterval(duetFadeTimer); return; }
            step += 1;
            a.volume = Math.min(vol, 0.02 + (vol - 0.02) * (step / 8));
            if (step >= 8) { clearInterval(duetFadeTimer); duetFadeTimer = null; }
        }, 45);
    } catch {}
}

function stopDuetTrack(audio, immediate = false) {
    if (duetFadeTimer) { clearInterval(duetFadeTimer); duetFadeTimer = null; }
    const a = duetAudio;
    duetAudio = null;
    audio?.setVoiceDucking?.(false, false);
    if (!a) return;
    try {
        if (immediate) {
            a.pause();
            a.currentTime = 0;
            return;
        }
        const startVol = a.volume || 0;
        let step = 0;
        const fade = setInterval(() => {
            step += 1;
            a.volume = Math.max(0, startVol * (1 - step / 6));
            if (step >= 6) {
                clearInterval(fade);
                a.pause();
                a.currentTime = 0;
            }
        }, 35);
    } catch {}
}

export function createEmotePacket(id) {
    const item = getEmoteById(id);
    if (!item) return null;
    return { id: item.id, cat: item.cat, ts: Date.now() };
}

export function clearShipEmotePose(ship) {
    if (!ship) return;
    ship.emoteOffX = 0;
    ship.emoteOffY = 0;
    ship.emoteRot = 0;
    ship.emoteScaleX = 1;
    ship.emoteScaleY = 1;
}

// Pure DOM-free cinematic choreography timeline for `snowman_duet`
// Synced to a 42.0s / 105 BPM swung arc (recommended cut 0:35 -> 1:17):
//   0.0 - 13.5s: BUILD  (Pre-chorus sway, gentle push-in zoom, spotlight fades in)
//  13.5 - 30.5s: CHORUS (Drop! Dynamic beat zooms, 4 Dutch-angle cuts, twirl & snow flurry)
//  30.5 - 42.0s: TAG    (Romantic pull-back, gentle leveling & final heart flourish)
export const DUET_TIMELINE = {
    bpm: 105,
    beatDur: 60 / 105,
    buildEnd: 13.5,
    chorusEnd: 30.5,
    loopDur: 42.0
};

export function getSnowmanDuetChoreography(t = 0) {
    const safeT = Math.max(0, Number(t) || 0);
    const loopT = safeT % DUET_TIMELINE.loopDur;
    const beat = DUET_TIMELINE.beatDur;
    const bar = beat * 3;
    const beatPos = (loopT / beat) % 1;
    const beatPulse = Math.pow(Math.max(0, 1 - beatPos * 2.2), 2);
    const wAng = (loopT / bar) * Math.PI * 2;
    const fadeIn = Math.min(1, safeT / 0.9);

    let phase = "build";
    let zoom = 1.06;
    let tiltDeg = 0;
    let panX = 0;
    let panY = -6;
    let dimAlpha = 0.56 * fadeIn;
    let spotIntensity = fadeIn;
    let shipOffX = -18, shipOffY = 0, shipRot = 0, shipSx = 1, shipSy = 1;
    let holoOffX = 24, holoOffY = 0, holoRot = 0, holoFlip = 1, holoSx = 1, holoSy = 1;
    let snowBoost = 1;
    let heartBurst = false;

    if (loopT < DUET_TIMELINE.buildEnd) {
        // Phase A: Pre-chorus rising build
        phase = "build";
        const u = loopT / DUET_TIMELINE.buildEnd;
        const ease = u * u * (3 - 2 * u);
        zoom = 1.04 + ease * 0.22 + beatPulse * 0.02;
        tiltDeg = Math.sin(wAng * 0.5) * (1.8 + ease * 1.4);
        panX = Math.sin(wAng * 0.25) * 10;
        panY = -6 - ease * 6;
        dimAlpha = (0.34 + ease * 0.24) * fadeIn;

        const sway = Math.sin(wAng * 0.5);
        const stepHop = Math.abs(Math.sin(wAng * 1.5)) * (5 + ease * 3);
        shipOffX = -19 + sway * 11;
        shipOffY = -stepHop;
        shipRot = sway * 0.18;
        holoOffX = 23 - sway * 11;
        holoOffY = -stepHop;
        holoRot = -sway * 0.13;
        snowBoost = 1 + ease * 0.6;
    } else if (loopT < DUET_TIMELINE.chorusEnd) {
        // Phase B: Chorus Drop — 4 distinct rhythmic angles + lively partner bounce & twirl!
        phase = "chorus";
        const cT = loopT - DUET_TIMELINE.buildEnd;
        const shotIdx = Math.floor(cT / (beat * 4)) % 4;
        const shotU = (cT % (beat * 4)) / (beat * 4);
        const angleTable = [
            { z: 1.38, deg: -5.8, px: -14, py: -10 }, // Close-up left Dutch tilt
            { z: 1.18, deg:  2.2, px:   0, py: -12 }, // Beat-bounce wide center
            { z: 1.42, deg:  5.8, px:  14, py:  -8 }, // Close-up right Dutch tilt
            { z: 1.28, deg: -3.6, px:   2, py:  -4 }  // Pull-swing transition
        ];
        const cur = angleTable[shotIdx];
        const drift = Math.sin(shotU * Math.PI);
        zoom = cur.z + beatPulse * 0.065 + drift * 0.03;
        tiltDeg = cur.deg + Math.sin(wAng * 0.5) * 1.4;
        panX = cur.px + Math.sin(wAng * 0.5) * 6;
        panY = cur.py - beatPulse * 4;
        dimAlpha = 0.68;
        spotIntensity = 1.0 + beatPulse * 0.18;
        snowBoost = 2.0;

        // Partner choreography: energetic figure-8 hop with crisp twirl on shots 1 & 3!
        if (shotIdx === 1 && shotU >= 0.25 && shotU < 0.85) {
            const tw = (shotU - 0.25) / 0.6;
            const arc = Math.sin(tw * Math.PI);
            shipOffX = -17 + Math.sin(tw * Math.PI * 2) * 10;
            shipOffY = -arc * 14;
            shipRot = tw * Math.PI * 2;
            shipSx = 1 + arc * 0.08; shipSy = 1 - arc * 0.06;
            holoOffX = 24 - Math.sin(tw * Math.PI * 2) * 10;
            holoOffY = -arc * 16;
            holoFlip = Math.cos(tw * Math.PI * 2) >= 0 ? 1 : -1;
            holoSx = Math.max(0.28, Math.abs(Math.cos(tw * Math.PI * 2)));
            holoRot = Math.sin(tw * Math.PI * 2) * 0.18;
        } else if (shotIdx === 3 && shotU >= 0.35 && shotU < 0.90) {
            const tw = (shotU - 0.35) / 0.55;
            const arc = Math.sin(tw * Math.PI);
            shipOffX = -20 + Math.cos(tw * Math.PI * 2) * 11;
            shipOffY = -arc * 12;
            shipRot = -tw * Math.PI * 2;
            holoOffX = 26 - Math.cos(tw * Math.PI * 2) * 11;
            holoOffY = -arc * 14;
            holoFlip = Math.cos(tw * Math.PI * 2) >= 0 ? 1 : -1;
            holoSx = Math.max(0.28, Math.abs(Math.cos(tw * Math.PI * 2)));
            holoRot = -Math.sin(tw * Math.PI * 2) * 0.18;
            heartBurst = true;
        } else {
            const hop = Math.abs(Math.sin((cT / beat) * Math.PI)) * 10;
            const sway = Math.sin((cT / (beat * 2)) * Math.PI);
            shipOffX = -18 + sway * 13;
            shipOffY = -hop;
            shipRot = sway * 0.28;
            shipSx = 1 + (0.09 - (hop / 10) * 0.12);
            shipSy = 1 + ((hop / 10) * 0.12 - 0.06);
            holoOffX = 24 - sway * 13;
            holoOffY = -hop * 1.08;
            holoRot = -sway * 0.16;
            holoSx = 1 + beatPulse * 0.05;
            holoSy = 1 - beatPulse * 0.05;
        }
    } else {
        // Phase C: Tag Outro — tender pull-back & final heart flourish
        phase = "tag";
        const u = (loopT - DUET_TIMELINE.chorusEnd) / (DUET_TIMELINE.loopDur - DUET_TIMELINE.chorusEnd);
        const ease = u * u * (3 - 2 * u);
        zoom = 1.32 - ease * 0.24 + beatPulse * 0.025;
        tiltDeg = Math.sin(wAng * 0.5) * 2.6 * (1 - ease * 0.65);
        panX = Math.sin(wAng * 0.5) * 8 * (1 - ease);
        panY = -8 + ease * 2;
        dimAlpha = 0.66 - ease * 0.20;
        spotIntensity = 1.05 - ease * 0.12;
        snowBoost = 1.4 - ease * 0.4;
        heartBurst = u < 0.7;

        const sway = Math.sin(wAng * 0.5);
        const hop = Math.abs(Math.sin(wAng)) * 6 * (1 - ease * 0.4);
        shipOffX = -17 + sway * 8 * (1 - ease * 0.3);
        shipOffY = -hop;
        shipRot = sway * 0.14 * (1 - ease * 0.4);
        holoOffX = 22 - sway * 8 * (1 - ease * 0.3);
        holoOffY = -hop;
        holoRot = -sway * 0.10 * (1 - ease * 0.4);
    }

    return {
        phase, loopT, beatPulse, snowBoost, heartBurst,
        zoom,
        tilt: (tiltDeg * Math.PI) / 180,
        tiltDeg,
        panX, panY,
        dimAlpha,
        spotIntensity,
        shipOffX, shipOffY, shipRot, shipSx, shipSy,
        holoOffX, holoOffY, holoRot, holoFlip, holoSx, holoSy
    };
}

const DANCE_PATTERNS = {
    spin:           { step: 0.28, notes: [523, 659, 784, 1047, 784, 659], wave: "triangle" },
    sway:           { step: 0.34, notes: [440, 523, 659, 523, 392, 494, 587, 494], wave: "sine" },
    waltz:          { step: 0.32, notes: [587, 880, 880, 659, 988, 988, 523, 784, 784], wave: "sine" },
    caramelldansen: { step: 0.18, notes: [587, 740, 880, 988, 880, 740, 659, 880], wave: "square" },
    kazotsky:       { step: 0.21, notes: [392, 523, 494, 587, 392, 659, 587, 523], wave: "triangle" },
    moonwalk:       { step: 0.30, notes: [330, 392, 494, 587, 494, 392], wave: "sine" },
    orange_justice: { step: 0.19, notes: [440, 554, 659, 554, 494, 659, 740, 659], wave: "triangle" },
    headbang:       { step: 0.17, notes: [165, 165, 220, 165, 196, 165, 147, 165], wave: "sawtooth" },
    crab_rave:      { step: 0.16, notes: [587, 932, 784, 784, 587, 587, 698, 587], wave: "square" },
    vibe:           { step: 0.36, notes: [349, 440, 523, 440, 392, 494, 587, 494], wave: "sine" }
};

function playEmoteTriggerSfx(audio, item) {
    if (!audio?.beep || !item) return;
    if (item.id === "snowman_duet") return;
    if (item.cat === "dances") {
        playEmoteStepNote(audio, item.id, 0);
        return;
    }
    const seqs = {
        happy:     [[587, 0.06, "triangle", 0.042, 0], [784, 0.07, "triangle", 0.042, 62], [1047, 0.11, "sine", 0.045, 124]],
        sad:       [[440, 0.12, "sine", 0.036, 0], [370, 0.16, "sine", 0.032, 115], [294, 0.22, "sine", 0.028, 260]],
        angry:     [[185, 0.08, "sawtooth", 0.036, 0], [155, 0.11, "sawtooth", 0.038, 75]],
        surprise:  [[660, 0.055, "square", 0.028, 0], [1175, 0.10, "triangle", 0.042, 52]],
        blush:     [[740, 0.06, "sine", 0.032, 0], [880, 0.09, "sine", 0.034, 80]],
        love:      [[659, 0.07, "sine", 0.036, 0], [880, 0.09, "sine", 0.038, 70], [1175, 0.14, "sine", 0.036, 140]],
        sleepy:    [[392, 0.18, "sine", 0.028, 0], [330, 0.24, "sine", 0.024, 180]],
        smug:      [[523, 0.05, "triangle", 0.034, 0], [784, 0.09, "triangle", 0.038, 70]],
        sweat:     [[620, 0.07, "sine", 0.028, 0], [490, 0.09, "sine", 0.026, 75]],
        deadpan:   [[260, 0.09, "triangle", 0.026, 0], [260, 0.09, "triangle", 0.022, 140]],
        crying:    [[523, 0.10, "sine", 0.032, 0], [440, 0.12, "sine", 0.030, 95], [349, 0.20, "sine", 0.026, 200]],
        starry:    [[880, 0.07, "sine", 0.034, 0], [1175, 0.09, "sine", 0.036, 65], [1568, 0.14, "sine", 0.032, 130]],
        wave:      [[659, 0.055, "triangle", 0.036, 0], [880, 0.075, "sine", 0.036, 60]],
        ok:        [[523, 0.05, "triangle", 0.038, 0], [784, 0.09, "sine", 0.042, 55]],
        question:  [[494, 0.07, "sine", 0.034, 0], [698, 0.11, "sine", 0.036, 72]],
        heart:     [[784, 0.07, "sine", 0.036, 0], [988, 0.13, "sine", 0.038, 75]],
        alert:     [[988, 0.06, "square", 0.032, 0], [988, 0.08, "square", 0.032, 85]],
        clock:     [[1320, 0.035, "sine", 0.032, 0], [880, 0.045, "triangle", 0.028, 110]],
        gg:        [[523, 0.06, "triangle", 0.04, 0], [659, 0.06, "triangle", 0.04, 65], [784, 0.06, "triangle", 0.04, 130], [1047, 0.16, "sine", 0.045, 195]],
        f_respect: [[330, 0.14, "triangle", 0.036, 0], [262, 0.22, "sine", 0.032, 150]],
        thumbs_up: [[587, 0.05, "triangle", 0.036, 0], [880, 0.10, "sine", 0.04, 60]],
        coffee:    [[494, 0.08, "sine", 0.03, 0], [659, 0.10, "sine", 0.032, 85]],
        peace:     [[659, 0.05, "triangle", 0.034, 0], [988, 0.09, "sine", 0.038, 55]]
    };
    const notes = seqs[item.id];
    if (!notes) { audio.beep(640, 0.05, "triangle", 0.03); return; }
    for (const [hz, dur, wave, vol, delayMs] of notes) {
        if (delayMs <= 0) audio.beep(hz, dur, wave, vol);
        else setTimeout(() => audio.beep(hz, dur, wave, vol), delayMs);
    }
}

export function playEmoteStepNote(audio, id, beatIdx) {
    if (!audio?.beep) return;
    const pat = DANCE_PATTERNS[id];
    if (!pat) return;
    const hz = pat.notes[beatIdx % pat.notes.length];
    const isAccent = id === "waltz" ? (beatIdx % 3 === 0) : (beatIdx % 2 === 0);
    audio.beep(hz, isAccent ? 0.10 : 0.07, pat.wave, isAccent ? 0.028 : 0.018);
}

export function triggerEmote(g, id) {
    const item = getEmoteById(id);
    if (!item || !g) return null;
    if (!isEmoteUnlocked(id, g.save)) {
        g.audio?.beep?.(220, 0.08, "sawtooth", 0.028);
        g.ui?.toast?.(`Bloqueado: ${item.lockHint || "Cumple el requisito"}`, 2800);
        return null;
    }

    stopDuetTrack(g.audio, true);
    g.emote = {
        id: item.id,
        cat: item.cat,
        glyph: item.glyph,
        label: item.label,
        t: 0,
        dur: item.dur,
        beatIdx: 1,
        beatTimer: DANCE_PATTERNS[item.id]?.step || 0.32
    };
    g.lastEmoteId = item.id;

    if (item.id === "snowman_duet") {
        startDuetTrack(item, g.audio);
        g.audio?.playSfx?.("flower_rare");
    } else {
        playEmoteTriggerSfx(g.audio, item);
    }

    if (g.ship && g.r2d?.spawnParticles) {
        const col = item.id === "angry" ? "#ff5c72"
            : item.id === "sad" || item.id === "crying" ? "#7cc8ff"
            : item.id === "heart" || item.id === "love" || item.id === "blush" ? "#ff7ca0"
            : item.id === "snowman_duet" ? "#e8fbff"
            : item.cat === "dances" ? "#9ce6f2"
            : "#ffe596";
        g.r2d.spawnParticles(g.ship.x, g.ship.y - 10, col, item.id === "snowman_duet" ? 18 : (item.cat === "dances" ? 8 : 6), item.id === "snowman_duet" ? 140 : 95);
    }

    g.events?.emit?.("onEmote", createEmotePacket(item.id));
    return g.emote;
}

export function cancelDanceEmote(g) {
    if (!g || g.emote?.cat !== "dances") return false;
    if (g.emote.id === "snowman_duet") stopDuetTrack(g.audio, false);
    g.emote = null;
    clearShipEmotePose(g.ship);
    return true;
}

export function updateEmoteTick(g, dt, moving = false, firing = false) {
    if (!g) return;
    const em = g.emote;
    if (!em) {
        clearShipEmotePose(g.ship);
        return;
    }
    if (em.cat === "dances" && (moving || firing)) {
        cancelDanceEmote(g);
        return;
    }

    em.t += dt;
    if (em.t >= em.dur) {
        if (em.id === "snowman_duet") stopDuetTrack(g.audio, false);
        g.emote = null;
        clearShipEmotePose(g.ship);
        return;
    }

    const ship = g.ship;
    if (!ship) return;
    const t = em.t;
    let ox = 0, oy = 0, rot = 0, sx = 1, sy = 1;

    switch (em.id) {
        case "happy": case "starry": {
            const hop = Math.abs(Math.sin(t * 9.5));
            const fade = Math.max(0, Math.min(1, (em.dur - t) / 0.3));
            oy = -hop * 12 * fade;
            rot = Math.sin(t * 9.5) * 0.14 * fade;
            sx = 1 + (0.12 - hop * 0.18) * fade;
            sy = 1 + (hop * 0.18 - 0.08) * fade;
            break;
        }
        case "sad": case "crying": case "deadpan": {
            const env = Math.sin(Math.min(1, t / em.dur) * Math.PI);
            oy = 4.5 * env;
            rot = em.id === "deadpan" ? 0 : Math.sin(t * 2.8) * 0.09 * env;
            sx = 1 + 0.05 * env;
            sy = 1 - 0.07 * env;
            break;
        }
        case "blush": case "love": {
            const env = Math.sin(Math.min(1, t / em.dur) * Math.PI);
            ox = Math.sin(t * 7.5) * 3.5 * env;
            oy = -Math.abs(Math.sin(t * 5.2)) * 6 * env;
            rot = Math.sin(t * 4.5) * 0.12 * env;
            break;
        }
        case "sleepy": {
            const s = Math.sin(t * 1.9);
            oy = s * 3.5;
            rot = s * 0.12;
            break;
        }
        case "smug": {
            const env = Math.sin(Math.min(1, t / em.dur) * Math.PI);
            rot = -0.14 * env + Math.sin(t * 5) * 0.04;
            oy = -3 * env;
            break;
        }
        case "sweat": {
            const env = Math.max(0, 1 - t / em.dur);
            ox = Math.sin(t * 26) * 2.0 * env;
            oy = 2 * env;
            break;
        }
        case "angry": {
            const fade = Math.max(0, Math.min(1, (em.dur - t) / 0.25));
            ox = Math.sin(t * 58) * 3.1 * fade;
            oy = Math.cos(t * 44) * 1.4 * fade;
            rot = Math.sin(t * 36) * 0.08 * fade;
            sx = 1 + 0.08 * fade;
            sy = 1 - 0.06 * fade;
            break;
        }
        case "surprise": case "alert": {
            const pop = Math.max(0, 1 - t / 0.38);
            oy = -Math.sin(pop * Math.PI) * 16;
            const sc = 1 + pop * 0.18;
            sx = sc; sy = sc;
            break;
        }
        case "spin": {
            rot = t * 5.6;
            oy = -Math.abs(Math.sin(t * 5.6)) * 6;
            ox = Math.cos(t * 2.8) * 5;
            break;
        }
        case "sway": {
            const s = Math.sin(t * 4.5);
            ox = s * 10; oy = -Math.abs(Math.cos(t * 4.5)) * 5; rot = s * 0.34;
            break;
        }
        case "waltz": {
            ox = Math.sin(t * 3.1) * 12; oy = Math.sin(t * 6.2) * 5.5 - 2; rot = Math.cos(t * 3.1) * 0.28;
            break;
        }
        case "caramelldansen": {
            const b = t * 11.2;
            const h = Math.abs(Math.sin(b));
            ox = Math.sin(b * 0.5) * 9;
            oy = -h * 11;
            rot = Math.sin(b * 0.5) * 0.32;
            sx = 1 + (0.14 - h * 0.2);
            sy = 1 + (h * 0.2 - 0.1);
            break;
        }
        case "kazotsky": {
            const b = t * 9.8;
            const h = Math.abs(Math.sin(b));
            ox = Math.sin(b * 0.5) * 13;
            oy = -h * 15;
            rot = Math.sin(b) * 0.24;
            sx = 1.15 - h * 0.26;
            sy = 0.85 + h * 0.28;
            break;
        }
        case "moonwalk": {
            const slide = Math.sin(t * 3.4);
            ox = slide * 16;
            oy = -Math.abs(Math.cos(t * 6.8)) * 3.2;
            rot = -0.18 + Math.sin(t * 3.4) * 0.08;
            break;
        }
        case "orange_justice": {
            const b = t * 10.6;
            ox = Math.sin(b) * 11;
            oy = Math.cos(b * 2) * 7 - 5;
            rot = Math.sin(b * 0.5) * 0.45;
            sx = 1 + Math.sin(b * 2) * 0.12;
            sy = 1 - Math.sin(b * 2) * 0.12;
            break;
        }
        case "headbang": {
            const b = Math.sin(t * 18.5);
            oy = Math.abs(b) * 9 - 2;
            rot = b * 0.22;
            sx = 1 + Math.max(0, b) * 0.12;
            sy = 1 - Math.max(0, b) * 0.12;
            break;
        }
        case "crab_rave": {
            const b = t * 12.2;
            ox = Math.sin(b * 0.5) * 18;
            oy = -Math.abs(Math.sin(b)) * 8;
            rot = Math.cos(b * 0.5) * 0.16;
            sx = 1.12 - Math.abs(Math.sin(b)) * 0.14;
            break;
        }
        case "vibe": {
            const nod = Math.max(0, Math.sin(t * 8.6));
            oy = nod * 6.5 - 2;
            rot = Math.sin(t * 2.15) * 0.15;
            sy = 1 - nod * 0.1;
            sx = 1 + nod * 0.08;
            break;
        }
        case "snowman_duet": {
            // Synced to the 42s / 105 BPM swung choreography timeline (0:35 -> 1:17 cut!)
            const ch = getSnowmanDuetChoreography(t);
            ox = ch.shipOffX;
            oy = ch.shipOffY;
            rot = ch.shipRot;
            sx = ch.shipSx;
            sy = ch.shipSy;
            break;
        }
        case "wave": case "peace": {
            const env = Math.max(0, 1 - t / 1.2);
            rot = Math.sin(t * 14) * 0.22 * env;
            oy = -Math.abs(Math.sin(t * 7)) * 4 * env;
            break;
        }
        case "ok": case "thumbs_up": case "gg": {
            const env = Math.max(0, 1 - t / 0.55);
            oy = Math.sin(env * Math.PI * 2) * 4;
            break;
        }
        case "question": {
            const env = Math.sin(Math.min(1, t / em.dur) * Math.PI);
            rot = 0.22 * env;
            break;
        }
        case "heart": {
            const env = Math.sin(Math.min(1, t / em.dur) * Math.PI);
            oy = -Math.abs(Math.sin(t * 5.2)) * 6 * env;
            break;
        }
        case "clock": {
            const tick = Math.floor(t * 2) % 2 === 0 ? 1 : -1;
            const pulse = Math.max(0, 1 - ((t * 2) % 1) * 6);
            rot = tick * pulse * 0.06;
            break;
        }
        case "coffee": {
            oy = Math.sin(t * 3.8) * 2.5;
            break;
        }
        case "f_respect": {
            const env = Math.sin(Math.min(1, t / em.dur) * Math.PI);
            oy = 3 * env;
            break;
        }
        default:
            break;
    }

    ship.emoteOffX = ox;
    ship.emoteOffY = oy;
    ship.emoteRot = rot;
    ship.emoteScaleX = sx;
    ship.emoteScaleY = sy;

    if (em.cat === "dances" && em.id !== "snowman_duet") {
        const pat = DANCE_PATTERNS[em.id];
        if (pat) {
            em.beatTimer -= dt;
            if (em.beatTimer <= 0) {
                em.beatTimer += pat.step;
                playEmoteStepNote(g.audio, em.id, em.beatIdx);
                em.beatIdx = (em.beatIdx + 1) % pat.notes.length;
            }
        }
    }
}
