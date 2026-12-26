// APHYN LIES — Emotes System (Emociones · Bailes · Gestos)
// Purely DOM-free & headless-testable in Node.js!
// Serializable packet format ({ id, cat, ts }) ready for future multiplayer sync.

export const EMOTE_CATEGORIES = [
    {
        id: "emotions",
        label: "EMOCIONES",
        accent: "#e5c158",
        items: [
            { id: "happy",    cat: "emotions", label: "Feliz",      glyph: "^_^",    dur: 1.9 },
            { id: "sad",      cat: "emotions", label: "Triste",     glyph: "T_T",    dur: 2.3 },
            { id: "angry",    cat: "emotions", label: "Enojo",      glyph: ">:<",    dur: 1.7 },
            { id: "surprise", cat: "emotions", label: "Sorpresa",   glyph: "!!",     dur: 1.4 }
        ]
    },
    {
        id: "dances",
        label: "BAILES",
        accent: "#9ce6f2",
        items: [
            { id: "spin",  cat: "dances", label: "Giro lunar", glyph: "↻", dur: 999 },
            { id: "sway",  cat: "dances", label: "Balanceo",   glyph: "~", dur: 999 },
            { id: "waltz", cat: "dances", label: "Vals",       glyph: "♪", dur: 999 }
        ]
    },
    {
        id: "gestures",
        label: "GESTOS",
        accent: "#f4f2ea",
        items: [
            { id: "wave",     cat: "gestures", label: "¡HOLA!", glyph: "¡HOLA!", dur: 2.8 },
            { id: "ok",       cat: "gestures", label: "Listo",  glyph: "✓",      dur: 2.5 },
            { id: "question", cat: "gestures", label: "Duda",   glyph: "?",      dur: 2.7 },
            { id: "heart",    cat: "gestures", label: "Amor",   glyph: "♥",      dur: 2.7 },
            { id: "alert",    cat: "gestures", label: "Alerta", glyph: "!",      dur: 2.4 },
            { id: "clock",    cat: "gestures", label: "04:17",  glyph: "04:17",  dur: 3.1 }
        ]
    }
];

export const EMOTE_MAP = {};
for (const cat of EMOTE_CATEGORIES) {
    for (const item of cat.items) {
        EMOTE_MAP[item.id] = item;
    }
}

export function getEmoteById(id) {
    return EMOTE_MAP[id] || null;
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

function playEmoteTriggerSfx(audio, item) {
    if (!audio?.beep || !item) return;
    switch (item.id) {
        case "happy":
            audio.beep(587, 0.06, "triangle", 0.042);
            setTimeout(() => audio.beep(784, 0.07, "triangle", 0.042), 62);
            setTimeout(() => audio.beep(1047, 0.11, "sine", 0.045), 124);
            break;
        case "sad":
            audio.beep(440, 0.12, "sine", 0.036);
            setTimeout(() => audio.beep(370, 0.16, "sine", 0.032), 115);
            setTimeout(() => audio.beep(294, 0.22, "sine", 0.028), 260);
            break;
        case "angry":
            audio.beep(185, 0.08, "sawtooth", 0.036);
            setTimeout(() => audio.beep(155, 0.11, "sawtooth", 0.038), 75);
            break;
        case "surprise":
            audio.beep(660, 0.055, "square", 0.028);
            setTimeout(() => audio.beep(1175, 0.10, "triangle", 0.042), 52);
            break;
        case "wave":
            audio.beep(659, 0.055, "triangle", 0.036);
            setTimeout(() => audio.beep(880, 0.075, "sine", 0.036), 60);
            break;
        case "ok":
            audio.beep(523, 0.05, "triangle", 0.038);
            setTimeout(() => audio.beep(784, 0.09, "sine", 0.042), 55);
            break;
        case "question":
            audio.beep(494, 0.07, "sine", 0.034);
            setTimeout(() => audio.beep(698, 0.11, "sine", 0.036), 72);
            break;
        case "heart":
            audio.beep(784, 0.07, "sine", 0.036);
            setTimeout(() => audio.beep(988, 0.13, "sine", 0.038), 75);
            break;
        case "alert":
            audio.beep(988, 0.06, "square", 0.032);
            setTimeout(() => audio.beep(988, 0.08, "square", 0.032), 85);
            break;
        case "clock":
            audio.beep(1320, 0.035, "sine", 0.032);
            setTimeout(() => audio.beep(880, 0.045, "triangle", 0.028), 110);
            break;
        case "spin":
        case "sway":
        case "waltz":
            playEmoteStepNote(audio, item.id, 0);
            break;
        default:
            audio.beep(640, 0.05, "triangle", 0.03);
    }
}

const DANCE_PATTERNS = {
    spin:  { step: 0.28, notes: [523, 659, 784, 1047, 784, 659], wave: "triangle" },
    sway:  { step: 0.34, notes: [440, 523, 659, 523, 392, 494, 587, 494], wave: "sine" },
    waltz: { step: 0.32, notes: [587, 880, 880, 659, 988, 988, 523, 784, 784], wave: "sine" }
};

export function playEmoteStepNote(audio, id, beatIdx) {
    if (!audio?.beep) return;
    const pat = DANCE_PATTERNS[id];
    if (!pat) return;
    const hz = pat.notes[beatIdx % pat.notes.length];
    const isAccent = id === "waltz" ? (beatIdx % 3 === 0) : (beatIdx % 2 === 0);
    audio.beep(hz, isAccent ? 0.11 : 0.08, pat.wave, isAccent ? 0.032 : 0.022);
}

export function triggerEmote(g, id) {
    const item = getEmoteById(id);
    if (!item || !g) return null;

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
    playEmoteTriggerSfx(g.audio, item);

    if (g.ship && g.r2d?.spawnParticles) {
        const col = item.id === "angry" ? "#ff5c72"
            : item.id === "sad" ? "#7cc8ff"
            : item.id === "heart" ? "#ff7ca0"
            : item.cat === "dances" ? "#9ce6f2"
            : "#ffe596";
        g.r2d.spawnParticles(g.ship.x, g.ship.y - 10, col, item.cat === "dances" ? 8 : 6, 95);
    }

    g.events?.emit?.("onEmote", createEmotePacket(item.id));
    return g.emote;
}

export function cancelDanceEmote(g) {
    if (!g || g.emote?.cat !== "dances") return false;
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

    // Dances cancel immediately when player moves or fires
    if (em.cat === "dances" && (moving || firing)) {
        cancelDanceEmote(g);
        return;
    }

    em.t += dt;
    if (em.t >= em.dur) {
        g.emote = null;
        clearShipEmotePose(g.ship);
        return;
    }

    const ship = g.ship;
    if (!ship) return;
    const t = em.t;
    let ox = 0, oy = 0, rot = 0, sx = 1, sy = 1;

    switch (em.id) {
        case "happy": {
            const hop = Math.abs(Math.sin(t * 9.5));
            const fade = Math.max(0, Math.min(1, (em.dur - t) / 0.3));
            oy = -hop * 12 * fade;
            rot = Math.sin(t * 9.5) * 0.14 * fade;
            sx = 1 + (0.12 - hop * 0.18) * fade;
            sy = 1 + (hop * 0.18 - 0.08) * fade;
            break;
        }
        case "sad": {
            const env = Math.sin(Math.min(1, t / em.dur) * Math.PI);
            oy = 4.5 * env;
            rot = Math.sin(t * 2.8) * 0.09 * env;
            sx = 1 + 0.05 * env;
            sy = 1 - 0.07 * env;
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
        case "surprise": {
            const pop = Math.max(0, 1 - t / 0.38);
            oy = -Math.sin(pop * Math.PI) * 18;
            const sc = 1 + pop * 0.18;
            sx = sc;
            sy = sc;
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
            ox = s * 10;
            oy = -Math.abs(Math.cos(t * 4.5)) * 5;
            rot = s * 0.34;
            break;
        }
        case "waltz": {
            ox = Math.sin(t * 3.1) * 12;
            oy = Math.sin(t * 6.2) * 5.5 - 2;
            rot = Math.cos(t * 3.1) * 0.28;
            break;
        }
        case "wave": {
            const env = Math.max(0, 1 - t / 1.2);
            rot = Math.sin(t * 14) * 0.22 * env;
            oy = -Math.abs(Math.sin(t * 7)) * 4 * env;
            break;
        }
        case "ok": {
            const env = Math.max(0, 1 - t / 0.55);
            oy = Math.sin(env * Math.PI * 2) * 3.5;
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
        case "alert": {
            const env = Math.max(0, 1 - t / 0.4);
            oy = -Math.sin(env * Math.PI) * 11;
            break;
        }
        case "clock": {
            const tick = Math.floor(t * 2) % 2 === 0 ? 1 : -1;
            const pulse = Math.max(0, 1 - ((t * 2) % 1) * 6);
            rot = tick * pulse * 0.06;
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

    if (em.cat === "dances") {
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
