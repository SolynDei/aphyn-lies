// Complete Emotes Catalog (34 Emotes across 3 Core Categories + Persistable FAVORITOS)
// Includes crisp 16x16 Pixel-Art SVG icons for the radial wheel & category catalogs (100% DOM-free!).

export const DEFAULT_FAVORITE_EMOTES = ["happy", "heart", "waltz"];
export const MAX_FAVORITE_EMOTES = 12;

export const EMOTE_CATEGORIES = [
    {
        id: "emotions",
        label: "EXPRESIONES",
        short: "EXPR.",
        accent: "#e5c158",
        icon: "happy",
        items: [
            { id: "happy",    cat: "emotions", label: "Feliz",      glyph: "^_^", dur: 2.0 },
            { id: "sad",      cat: "emotions", label: "Triste",     glyph: "T_T", dur: 2.4 },
            { id: "angry",    cat: "emotions", label: "Enojo",      glyph: ">:<", dur: 1.8 },
            { id: "surprise", cat: "emotions", label: "Sorpresa",   glyph: "!!",  dur: 1.5 },
            { id: "blush",    cat: "emotions", label: "Sonrojo",    glyph: "//",  dur: 2.4 },
            { id: "love",     cat: "emotions", label: "Enamorado",  glyph: "♥",   dur: 2.5 },
            { id: "sleepy",   cat: "emotions", label: "Sueño",      glyph: "Zzz", dur: 2.9 },
            { id: "smug",     cat: "emotions", label: "Presumido",  glyph: "B-)", dur: 2.5 },
            { id: "sweat",    cat: "emotions", label: "Nervioso",   glyph: ";_;", dur: 2.2 },
            { id: "deadpan",  cat: "emotions", label: "Silencio",   glyph: "...", dur: 2.4 },
            { id: "crying",   cat: "emotions", label: "Llorando",   glyph: "ToT", dur: 2.5 },
            { id: "starry",   cat: "emotions", label: "Estrellado", glyph: "✦",   dur: 2.6 }
        ]
    },
    {
        id: "dances",
        label: "BAILES",
        short: "BAILES",
        accent: "#9ce6f2",
        icon: "waltz",
        items: [
            { id: "spin",           cat: "dances", label: "Giro Lunar",     glyph: "↻",   dur: 999 },
            { id: "sway",           cat: "dances", label: "Balanceo",       glyph: "~",   dur: 999 },
            { id: "waltz",          cat: "dances", label: "Vals",           glyph: "♪",   dur: 999 },
            { id: "caramelldansen", cat: "dances", label: "Caramell",       glyph: "♫",   dur: 999 },
            { id: "kazotsky",       cat: "dances", label: "Kazotsky",       glyph: "K",   dur: 999 },
            { id: "moonwalk",       cat: "dances", label: "Moonwalk",       glyph: "←",   dur: 999 },
            { id: "orange_justice", cat: "dances", label: "Justicia",       glyph: "J",   dur: 999 },
            { id: "headbang",       cat: "dances", label: "Headbang",       glyph: "R",   dur: 999 },
            { id: "crab_rave",      cat: "dances", label: "Cangrejo",       glyph: "C",   dur: 999 },
            { id: "vibe",           cat: "dances", label: "Cat Vibe",       glyph: "V",   dur: 999 },
            {
                id: "snowman_duet", cat: "dances", label: "Vals de Nieve", glyph: "❄", dur: 999,
                special: true,
                unlockReq: "refugio_100",
                lockHint: "Restaura el Refugio al 100%",
                musicSrc: "assets/audio/bgm/winter_waltz_16bit.mp3"
            }
        ]
    },
    {
        id: "gestures",
        label: "GESTOS",
        short: "GESTOS",
        accent: "#f4f2ea",
        icon: "wave",
        items: [
            { id: "wave",      cat: "gestures", label: "¡HOLA!",   glyph: "HI",    dur: 2.8 },
            { id: "ok",        cat: "gestures", label: "Listo",    glyph: "OK",    dur: 2.5 },
            { id: "question",  cat: "gestures", label: "Duda",     glyph: "?",     dur: 2.7 },
            { id: "heart",     cat: "gestures", label: "Amor",     glyph: "♥",     dur: 2.7 },
            { id: "alert",     cat: "gestures", label: "Alerta",   glyph: "!",     dur: 2.4 },
            { id: "clock",     cat: "gestures", label: "04:17",    glyph: "04:17", dur: 3.1 },
            { id: "gg",        cat: "gestures", label: "GG",       glyph: "GG",    dur: 2.6 },
            { id: "f_respect", cat: "gestures", label: "Prensa F", glyph: "F",     dur: 2.7 },
            { id: "thumbs_up", cat: "gestures", label: "¡Bien!",   glyph: "+1",    dur: 2.4 },
            { id: "coffee",    cat: "gestures", label: "Café M3R", glyph: "CF",    dur: 2.9 },
            { id: "peace",     cat: "gestures", label: "Paz",      glyph: "V",     dur: 2.5 }
        ]
    }
];

export const EMOTE_RADIAL_SLOTS = [
    { id: "emotions",  label: "EXPRESIONES", accent: "#e5c158", deg: 270, icon: "happy" },
    { id: "dances",    label: "BAILES",      accent: "#9ce6f2", deg: 0,   icon: "snowman_duet" },
    { id: "gestures",  label: "GESTOS",      accent: "#f4f2ea", deg: 90,  icon: "wave" },
    { id: "favorites", label: "FAVORITOS",   accent: "#ff7e98", deg: 180, icon: "heart" }
];

export const EMOTE_MAP = {};
export const EMOTE_LIST = [];
for (const cat of EMOTE_CATEGORIES) {
    for (const item of cat.items) {
        EMOTE_MAP[item.id] = item;
        EMOTE_LIST.push(item);
    }
}

export function getEmoteById(id) {
    return EMOTE_MAP[id] || null;
}

export function isEmoteUnlocked(id, save) {
    const item = getEmoteById(id);
    if (!item) return false;
    if (!item.unlockReq) return true;
    if (item.unlockReq === "refugio_100") {
        return Boolean(save?.refugioQuest?.locatorGiven);
    }
    return true;
}

export function sanitizeFavoriteEmotes(raw) {
    if (!Array.isArray(raw)) return [...DEFAULT_FAVORITE_EMOTES];
    const seen = new Set();
    const out = [];
    for (const id of raw) {
        if (typeof id !== "string" || !EMOTE_MAP[id] || seen.has(id)) continue;
        seen.add(id);
        out.push(id);
        if (out.length >= MAX_FAVORITE_EMOTES) break;
    }
    return out;
}

export function toggleFavoriteEmote(save, emoteId) {
    if (!save || !EMOTE_MAP[emoteId]) return { added: false, list: [] };
    const list = sanitizeFavoriteEmotes(save.favoriteEmotes);
    const idx = list.indexOf(emoteId);
    let added = false;
    if (idx >= 0) {
        list.splice(idx, 1);
    } else if (list.length < MAX_FAVORITE_EMOTES) {
        list.push(emoteId);
        added = true;
    }
    save.favoriteEmotes = list;
    return { added, list };
}

export function getEmotesForCategory(catId, save) {
    if (catId === "favorites") {
        const favs = sanitizeFavoriteEmotes(save?.favoriteEmotes);
        return favs.map((id) => EMOTE_MAP[id]).filter(Boolean);
    }
    const cat = EMOTE_CATEGORIES.find((c) => c.id === catId);
    return cat ? cat.items : [];
}

// Crisp 16x16 Pixel-Art SVG Icons for the radial wheel & category catalog (zero raw Unicode emojis!)
const ICON_RECTS = {
    happy: [[2,2,12,12,"#18150e"],[3,3,10,10,"#ffe596"],[5,6,2,2,"#18150e"],[9,6,2,2,"#18150e"],[5,10,6,1,"#18150e"],[4,9,1,1,"#e06070"],[11,9,1,1,"#e06070"]],
    sad: [[2,3,12,7,"#5b6c8c"],[4,2,8,2,"#8fa4c8"],[4,11,2,3,"#7ce0ff"],[10,11,2,3,"#7ce0ff"],[7,12,2,2,"#9ce6f2"]],
    angry: [[4,3,2,4,"#ff3b52"],[10,3,2,4,"#ff3b52"],[3,6,4,2,"#ff6878"],[9,6,4,2,"#ff6878"],[4,10,8,2,"#ff3b52"],[6,9,4,1,"#ffe596"]],
    surprise: [[4,2,3,8,"#ffe596"],[4,11,3,3,"#ffe596"],[9,2,3,8,"#ffe596"],[9,11,3,3,"#ffe596"],[2,4,1,2,"#fff"],[13,4,1,2,"#fff"]],
    blush: [[2,4,12,8,"#ffe0dc"],[4,7,3,2,"#ff7e98"],[9,7,3,2,"#ff7e98"],[5,5,2,1,"#201822"],[9,5,2,1,"#201822"],[7,9,2,1,"#a03050"]],
    love: [[3,4,4,4,"#ff3b6b"],[9,4,4,4,"#ff3b6b"],[2,5,12,4,"#ff3b6b"],[4,9,8,2,"#e02452"],[6,11,4,2,"#b0163e"],[7,13,2,1,"#80102d"],[4,5,2,1,"#ffc4d4"]],
    sleepy: [[2,3,6,1,"#b8c8ff"],[6,4,2,1,"#b8c8ff"],[4,5,2,1,"#b8c8ff"],[2,6,6,1,"#9ce6f2"],[9,8,5,1,"#9ce6f2"],[12,9,2,1,"#9ce6f2"],[10,10,2,1,"#9ce6f2"],[9,11,5,1,"#9ce6f2"]],
    smug: [[2,5,12,3,"#10141c"],[3,6,4,2,"#9ce6f2"],[9,6,4,2,"#9ce6f2"],[5,11,6,1,"#ffe596"],[10,10,2,1,"#ffe596"]],
    sweat: [[7,2,2,3,"#7ce0ff"],[6,5,4,3,"#54b8dc"],[5,8,6,4,"#9ce6f2"],[7,9,2,2,"#fff"],[6,12,4,2,"#3888b0"]],
    deadpan: [[2,4,12,8,"#f4f2ea"],[4,7,2,2,"#181b25"],[7,7,2,2,"#181b25"],[10,7,2,2,"#181b25"]],
    crying: [[2,3,12,9,"#7ce0ff"],[4,4,2,8,"#e8fbff"],[10,4,2,8,"#e8fbff"],[3,5,10,2,"#1d6ea8"]],
    starry: [[7,1,2,14,"#fcfaf2"],[1,7,14,2,"#fcfaf2"],[4,4,8,8,"#b4b8e0"],[6,6,4,4,"#ffffff"],[2,2,2,2,"#ffe88e"],[12,12,2,2,"#ffe88e"]],
    spin: [[4,3,8,2,"#9ce6f2"],[10,5,2,6,"#9ce6f2"],[4,11,8,2,"#54b8dc"],[4,5,2,5,"#54b8dc"],[10,3,3,2,"#ffe596"]],
    sway: [[2,8,3,2,"#9ce6f2"],[5,6,3,2,"#d8f8ff"],[8,8,3,2,"#9ce6f2"],[11,6,3,2,"#54b8dc"],[6,3,4,2,"#ffe596"]],
    waltz: [[5,3,2,9,"#ffe596"],[5,3,7,2,"#ffe596"],[10,3,2,7,"#9ce6f2"],[3,10,4,3,"#ffe596"],[8,9,4,3,"#9ce6f2"]],
    caramelldansen: [[2,3,4,10,"#ff7e98"],[6,2,4,12,"#ffe596"],[10,3,4,10,"#6ee7ff"],[4,6,8,4,"#ffffff"]],
    kazotsky: [[6,2,4,4,"#ffe596"],[4,6,8,4,"#e03256"],[2,10,5,2,"#f4f2ea"],[9,9,5,2,"#ffe596"],[3,12,3,2,"#1c202c"]],
    moonwalk: [[2,11,12,2,"#9ce6f2"],[3,8,6,2,"#f4f2ea"],[8,5,5,2,"#e5c158"],[4,3,2,2,"#fff"],[11,2,2,2,"#9ce6f2"]],
    orange_justice: [[6,2,4,3,"#ffb347"],[3,5,10,3,"#ff7034"],[2,8,4,2,"#ffe596"],[10,8,4,2,"#ffe596"],[4,10,3,4,"#6ee7ff"],[9,10,3,4,"#ff7e98"]],
    headbang: [[4,3,8,5,"#f4f2ea"],[2,6,12,2,"#e03256"],[5,9,6,3,"#ff5c72"],[3,12,10,2,"#ffe596"]],
    crab_rave: [[3,6,10,6,"#ff5c47"],[1,3,3,4,"#ff7e58"],[12,3,3,4,"#ff7e58"],[5,8,2,2,"#08090d"],[9,8,2,2,"#08090d"],[2,12,2,2,"#ff5c47"],[12,12,2,2,"#ff5c47"]],
    vibe: [[3,4,10,8,"#d4c4ff"],[3,2,3,3,"#d4c4ff"],[10,2,3,3,"#d4c4ff"],[5,7,2,2,"#141822"],[9,7,2,2,"#141822"],[6,10,4,1,"#ff7e98"]],
    snowman_duet: [[7,1,2,14,"#e8fbff"],[1,7,14,2,"#e8fbff"],[3,3,10,10,"#9ce6f2"],[5,5,6,6,"#ffffff"],[7,7,2,2,"#ffe88e"],[2,2,2,2,"#b4b8e0"],[12,2,2,2,"#b4b8e0"],[2,12,2,2,"#b4b8e0"],[12,12,2,2,"#b4b8e0"]],
    wave: [[2,3,12,9,"#f4f2ea"],[4,5,2,5,"#e5c158"],[8,5,2,5,"#e5c158"],[4,7,6,1,"#e5c158"],[11,5,1,5,"#1a1d28"]],
    ok: [[2,2,12,12,"#1a382c"],[3,9,3,2,"#76e0a8"],[5,10,3,2,"#76e0a8"],[7,8,3,2,"#76e0a8"],[9,6,3,2,"#76e0a8"],[11,4,2,3,"#a4f0c4"]],
    question: [[5,2,6,2,"#9ce6f2"],[9,4,2,3,"#9ce6f2"],[7,7,3,2,"#9ce6f2"],[7,9,2,2,"#9ce6f2"],[7,12,2,2,"#ffe596"]],
    heart: [[3,4,4,4,"#ff4568"],[9,4,4,4,"#ff4568"],[2,5,12,4,"#ff4568"],[4,9,8,2,"#e02452"],[6,11,4,2,"#b0163e"],[7,13,2,1,"#80102d"]],
    alert: [[6,2,4,8,"#ff3b52"],[6,11,4,3,"#ff3b52"],[7,3,2,6,"#ff99a8"]],
    clock: [[3,3,10,10,"#1c2a3a"],[2,4,12,8,"#24384e"],[7,5,2,4,"#9ce6f2"],[7,8,4,2,"#ffe596"],[5,2,6,1,"#9ce6f2"]],
    gg: [[2,4,5,8,"#e5c158"],[4,6,3,4,"#121620"],[5,8,2,1,"#ffe596"],[9,4,5,8,"#ffe596"],[11,6,3,4,"#121620"],[12,8,2,1,"#fff"]],
    f_respect: [[2,2,12,12,"#181c28"],[5,4,6,2,"#f4f2ea"],[5,4,2,8,"#f4f2ea"],[5,7,5,2,"#e5c158"]],
    thumbs_up: [[6,2,3,4,"#ffe596"],[5,6,8,6,"#e5c158"],[2,7,3,5,"#9ce6f2"],[6,12,6,2,"#b8882c"]],
    coffee: [[3,6,8,7,"#f4f2ea"],[11,7,2,4,"#e5c158"],[4,7,6,2,"#6e4e3a"],[5,2,2,3,"#9ce6f2"],[8,1,2,4,"#d8f8ff"]],
    peace: [[5,2,2,6,"#9ce6f2"],[9,2,2,6,"#ffe596"],[4,8,8,5,"#f4f2ea"],[6,9,4,2,"#e5c158"]]
};

export function buildEmoteIconSvg(id, size = 22) {
    const rects = ICON_RECTS[id] || ICON_RECTS.starry;
    const body = rects.map(([x, y, w, h, f]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`).join("");
    return `<svg class="ew-px-svg" viewBox="0 0 16 16" width="${size}" height="${size}" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
}
