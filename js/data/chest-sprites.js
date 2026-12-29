// Handcrafted 24x20 Pixel-Art Relicario Chests (Normal / Special / Elite — Closed & Open)
// 100% DOM-free single source for Canvas 2D chests & automated dimension/palette tests.

export const CHEST_PALETTE = {
    K: "#090b12", // obsidian outline
    W: "#fcfaf2", // ivory glint
    G: "#ffe88e", // bright sunlit gold
    Y: "#e5c158", // Relicario gold
    O: "#a87424", // bronze mid-shade
    U: "#5e3b10", // deep bronze rim
    I: "#ffd670", // interior radiant amber
    F: "#18120c", // dark interior hollow
    // Normal (Relicario walnut lacquer)
    w: "#845b36",
    m: "#5c3c22",
    d: "#3a2414",
    // Special (Astral sapphire-obsidian)
    s: "#435c96",
    n: "#24345c",
    z: "#131b30",
    C: "#a6f0ff",
    B: "#38bdf8",
    // Elite (Monolito royal burgundy-obsidian)
    r: "#852d4b",
    b: "#50192f",
    v: "#290c1a",
    R: "#ff7e98",
    P: "#e03256",
    V: "#d2abff",
    // Boon — Saphyniel Reliquary (porcelain ivory, starry charcoal hair, lavender starlight iris)
    q: "#f0eee6",
    p: "#d4d0c6",
    t: "#9c9aa0",
    h: "#3b3e52",
    H: "#262838",
    l: "#d8dcff",
    L: "#a8aee0",
    a: "#6e76b2"
};

export const CHEST_TIER_META = {
    normal: {
        id: "normal",
        auraRgb: "229, 193, 88",
        rayTop: "rgba(255, 232, 142, 0.55)",
        rayMid: "rgba(229, 193, 88, 0.22)",
        ringColor: "#e5c158",
        sparkColor: "#ffe88e",
        shake: 5.5
    },
    special: {
        id: "special",
        auraRgb: "56, 189, 248",
        rayTop: "rgba(166, 240, 255, 0.68)",
        rayMid: "rgba(56, 189, 248, 0.26)",
        ringColor: "#38bdf8",
        sparkColor: "#a6f0ff",
        shake: 7.5
    },
    elite: {
        id: "elite",
        auraRgb: "224, 50, 86",
        rayTop: "rgba(255, 232, 142, 0.78)",
        rayMid: "rgba(224, 50, 86, 0.34)",
        ringColor: "#ff7e98",
        sparkColor: "#d2abff",
        shake: 9.5
    },
    boon: {
        id: "boon",
        auraRgb: "194, 200, 255",
        rayTop: "rgba(255, 251, 236, 0.86)",
        rayMid: "rgba(180, 184, 224, 0.38)",
        ringColor: "#d8dcff",
        sparkColor: "#ffe88e",
        shake: 7.0
    }
};

// Every matrix MUST be strictly 20 rows x 24 cols (verified by tests/chests-and-drops.test.mjs).
export const CHEST_SPRITES = {
    normal: {
        closed: [
            "....KKKKKKKKKKKKKKKK....",
            "..KKGGGGGGGGGGGGGGGGKK..",
            ".KGYYYYOYYYYYYYYOYYYYGK.",
            "KGYwwwKGOYwwwwYOGKwwwYGK",
            "KGYwGwKGOYwwwwYOGKwGwYGK",
            "KGYmmmKGOYmmmmYOGKmmmYGK",
            "KOYdddKOOYddddYOOKdddYOK",
            "KYYYYYYYYGGGGYYYYYYYYYYK",
            "KGGOOOOOOYYYYOOOOOOOOGGK",
            "KKKKKKKKKGGGGKKKKKKKKKKK",
            "KOYmmmKOOGWWYGOOKmmmYYOK",
            "KOYmGmKOOGYYGOOKKmGmYYOK",
            "KOYmmmKOOYKKYOOKKmmmYYOK",
            "KOYdddKOOGKKGOOKKdddYYOK",
            "KOYdddKOOYUUYOOKKdddYYOK",
            "KOYdddKOOUUUUOOKKdddYYOK",
            "KOYUUUKOOYYYYOOKKUUUYYOK",
            "KUUUUUOOOOOOOOOOUUUUUUUK",
            ".KKKKKKKKKKKKKKKKKKKKKK.",
            "........................"
        ],
        open: [
            "...KKKKKKKKKKKKKKKKKK...",
            "..KYYYYOYYYYYYYYOYYYYK..",
            ".KGYdddKGOYddYOGKdddYGK.",
            ".KGYmmmKGOYmmYOGKmmmYGK.",
            "KGYwwwwKGOYwwYOGKwwwwYGK",
            "KYYYYYYYGGGGGGGGYYYYYYYK",
            "KWWGGGGGGGGGGGGGGGGGGWWK",
            "KIIWWWWIIIIIIIIIIWWWWIIK",
            "KYYFFFFFFFFFFFFFFFFFFYYK",
            "KOYFFFIIIIWWIIIIFFFOOYOK",
            "KOYFFIIGGGGGGGGIFFFOOYOK",
            "KOYmmmKOOYGGYOOKKmmmYYOK",
            "KOYmGmKOOYWWYOOKKmGmYYOK",
            "KOYdddKOOYKKYOOKKdddYYOK",
            "KOYdddKOOYUUYOOKKdddYYOK",
            "KOYdddKOOUUUUOOKKdddYYOK",
            "KOYUUUKOOYYYYOOKKUUUYYOK",
            "KUUUUUOOOOOOOOOOUUUUUUUK",
            ".KKKKKKKKKKKKKKKKKKKKKK.",
            "........................"
        ]
    },

    special: {
        closed: [
            "....KKKKKKKKKKKKKKKK....",
            "..KKCCCCCCCCCCCCCCCCKK..",
            ".KGYYYYOYYYYYYYYOYYYYGK.",
            "KGYsssKGOYssssYOGKsssYGK",
            "KGYsCsKGOYsBCsYOGKsCsYGK",
            "KGYnBnKGOYnCCnYOGKnBnYGK",
            "KOYzzzKOOYzzzzYOOKzzzYOK",
            "KYYYYYYYGBBBBGGYYYYYYYYK",
            "KGGOOOOOOYCCYOOOOOOOOGGK",
            "KKKKKKKKKGGGGKKKKKKKKKKK",
            "KOYnnnKOOCWWYCOOKnnnYYOK",
            "KOYnCnKOOGBBGOOKKnCnYYOK",
            "KOYnBnKOOYKKYOOKKnBnYYOK",
            "KOYzzzKOOGCCGOOKKzzzYYOK",
            "KOYzzzKOOYUUYOOKKzzzYYOK",
            "KOYzzzKOOUUUUOOKKzzzYYOK",
            "KOYUUUKOOYYYYOOKKUUUYYOK",
            "KUUUUUOOOOOOOOOOUUUUUUUK",
            ".KKKKKKKKKKKKKKKKKKKKKK.",
            "........................"
        ],
        open: [
            "...KKKKKKKKKKKKKKKKKK...",
            "..KYYYYOYYYYYYYYOYYYYK..",
            ".KGYzzzKGOYzzYOGKzzzYGK.",
            ".KGYnBnKGOYnBYOGKnBnYGK.",
            "KGYssssKGOYssYOGKssssYGK",
            "KYYYYYYYGBBBBGGYYYYYYYYK",
            "KWWCCCCCCCCCCCCCCCCCCWWK",
            "KBBWWWWCCCCCCCCCCWWWWBBK",
            "KYYFFFFFFFFFFFFFFFFFFYYK",
            "KOYFFCCCCBWWBCCCCFFOOYOK",
            "KOYFFCCBBCCCCBBCCFFOOYOK",
            "KOYnnnKOOYCCYOOKKnnnYYOK",
            "KOYnCnKOOYWWYOOKKnCnYYOK",
            "KOYzzzKOOYKKYOOKKzzzYYOK",
            "KOYzzzKOOYUUYOOKKzzzYYOK",
            "KOYzzzKOOUUUUOOKKzzzYYOK",
            "KOYUUUKOOYYYYOOKKUUUYYOK",
            "KUUUUUOOOOOOOOOOUUUUUUUK",
            ".KKKKKKKKKKKKKKKKKKKKKK.",
            "........................"
        ]
    },

    elite: {
        closed: [
            "....KKKKKKGGGGKKKKKK....",
            "..KKGGGGGGGRRGGGGGGGKK..",
            ".KGYYYYOYYVRRVYYOYYYYGK.",
            "KGYrrrKGOYrrrrYOGKrrrYGK",
            "KGYrPrKGOYrVRrYOGKrPrYGK",
            "KGYbRbKGOYbPPbYOGKbRbYGK",
            "KOYvvvKOOYvvvvYOOKvvvYOK",
            "KYYYYYYYGVRRVGGYYYYYYYYK",
            "KGGOOOOOOYPPYOOOOOOOOGGK",
            "KKKKKKKKKGGGGKKKKKKKKKKK",
            "KOYbbbKOPRWWWRPOKbbbYYOK",
            "KOYbRbKOOGVVGOOKKbRbYYOK",
            "KOYbPbKOOYKKYOOKKbPbYYOK",
            "KOYvvvKOOGPPGOOKKvvvYYOK",
            "KOYvvvKOOYUUYOOKKvvvYYOK",
            "KOYvvvKOOUUUUOOKKvvvYYOK",
            "KOYUUUKOOYYYYOOKKUUUYYOK",
            "KUUUUUOOOOOOOOOOUUUUUUUK",
            ".KKKKKKKKKKKKKKKKKKKKKK.",
            "........................"
        ],
        open: [
            "...KKKKKKKGGGGKKKKKKK...",
            "..KYYYYOYYGRRGYYOYYYYK..",
            ".KGYvvvKGOYvvYOGKvvvYGK.",
            ".KGYbPbKGOYbPYOGKbPbYGK.",
            "KGYrrrrKGOYrrYOGKrrrrYGK",
            "KYYYYYYYGVRRVGGYYYYYYYYK",
            "KWWGGGGGGGGGGGGGGGGGGWWK",
            "KRRWWWWVVGGGGVVWWWWRRRRK",
            "KYYFFFFFFFFFFFFFFFFFFYYK",
            "KOYFFVVRRPWWPRRVVFFOOYOK",
            "KOYFFVVGGGGGGGGVVFFOOYOK",
            "KOYbbbKOOYPPYOOKKbbbYYOK",
            "KOYbRbKOOYWWYOOKKbRbYYOK",
            "KOYvvvKOOYKKYOOKKvvvYYOK",
            "KOYvvvKOOYUUYOOKKvvvYYOK",
            "KOYvvvKOOUUUUOOKKvvvYYOK",
            "KOYUUUKOOYYYYOOKKUUUYYOK",
            "KUUUUUOOOOOOOOOOUUUUUUUK",
            ".KKKKKKKKKKKKKKKKKKKKKK.",
            "........................"
        ]
    },

    // Saphyniel Boon Reliquary — Porcelain ivory, starry charcoal hair lid, gold wing cuffs, crisp cross ribbon & lavender starlight gem!
    boon: {
        closed: [
            "....KKKKKKKKKKKKKKKK....",
            "..KKqqqqqqGGGGqqqqqqKK..",
            ".KGqqqhhWHhhhhWHhhqqqGK.",
            "KGYhhhKGOhWllWhOGKhhhYGK",
            "KGYhWhKGOhhLLhhOGKhWhYGK",
            "KGYHHHKGOHHaaHHOGKHHHYGK",
            "KOYHHHKOOYGGGGYOOKHHHYOK",
            "KYYYYYYYtGGGGGGtYYYYYYYK",
            "KGGOOOOOtKKWWKKtOOOOOGGK",
            "KKKKKKKKKWlWWlWKKKKKKKKK",
            "KOYqqqKOtKWWWWKtOKqqqYOK",
            "KOYqGqKOtKWLLWKtOKqGqYOK",
            "KOYpppKOOtKWWKtOOKpppYOK",
            "KOYpppKOOtKWWKtOOKpppYOK",
            "KOYtttKOOYLaaLYOOKtttYOK",
            "KOYtttKOOGaYYaGOOKtttYOK",
            "KOYUUUKOOYYYYYYOOKUUUYOK",
            "KUUUUUOOOOOOOOOOUUUUUUUK",
            ".KKKKKKKKKKKKKKKKKKKKKK.",
            "........................"
        ],
        open: [
            "...KKKKKKKKKKKKKKKKKK...",
            "..KYYYYOYYtWWtYYOYYYYK..",
            ".KGYHHHKGOhWWhOGKHHHYGK.",
            ".KGYhWhKGOhLLhOGKhWhYGK.",
            "KGYqqqHKGOqWWqOGKHqqqYGK",
            "KYYYYYYYYGGGGGGYYYYYYYYK",
            "KWWGGGGGGllllllGGGGGGWWK",
            "KllWWWWLLLLGGLLLLWWWWllK",
            "KYYHHHHHHHHHHHHHHHHHHYYK",
            "KOYHHllGGWWllWWGGllHHYOK",
            "KOYHHLLllWWWWWWllLLHHYOK",
            "KOYqqqKOtKWWWWKtOKqqqYOK",
            "KOYqGqKOtKWLLWKtOKqGqYOK",
            "KOYpppKOOtKWWKtOOKpppYOK",
            "KOYpppKOOtKWWKtOOKpppYOK",
            "KOYtttKOOYLaaLYOOKtttYOK",
            "KOYUUUKOOYYYYYYOOKUUUYOK",
            "KUUUUUOOOOOOOOOOUUUUUUUK",
            ".KKKKKKKKKKKKKKKKKKKKKK.",
            "........................"
        ]
    }
};

export function resolveChestTier(chestOrSpecial) {
    if (chestOrSpecial && typeof chestOrSpecial === "object") {
        if (CHEST_SPRITES[chestOrSpecial.tier]) return chestOrSpecial.tier;
        if (chestOrSpecial.isBoon || chestOrSpecial.icon === "boon") return "boon";
        return chestOrSpecial.isSpecial ? "special" : "normal";
    }
    if (typeof chestOrSpecial === "string" && CHEST_SPRITES[chestOrSpecial]) return chestOrSpecial;
    return chestOrSpecial ? "special" : "normal";
}
