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
            // Exact 96 BPM 3/4 waltz duet choreography synced to `winter_waltz_16bit.mp3`!
            // Bar = 1.875s -> 4-bar phrase = 7.5s: sway -> lift -> partner twirl -> gentle bounce!
            const barDur = 1.875;
            const phrasePos = (t % (barDur * 4)) / barDur;
            const wAng = (t / barDur) * Math.PI * 2;
            if (phrasePos >= 2.0 && phrasePos < 3.0) {
                const u = phrasePos - 2.0;
                const spin = Math.sin(u * Math.PI);
                ox = -18 + Math.sin(wAng) * 8;
                oy = -Math.sin(u * Math.PI) * 12;
                rot = u * Math.PI * 2;
                sx = 1 + spin * 0.08;
                sy = 1 - spin * 0.06;
            } else {
                ox = -16 + Math.sin(wAng * 0.5) * 12;
                oy = -Math.abs(Math.sin(wAng * 1.5)) * 7;
                rot = Math.cos(wAng * 0.5) * 0.22;
                sx = 1 + Math.sin(wAng * 3) * 0.04;
                sy = 1 - Math.sin(wAng * 3) * 0.04;
            }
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
