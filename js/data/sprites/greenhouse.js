// Handcrafted Indexed Pixel-Art Sprites for the Lunar Greenhouse Rework (100% DOM-free)
// Shared single source for Canvas 2D offscreen cache & headless unit verification.

export const GREENHOUSE_PLANTER_COORDS = [
    [558, -316], [725, -316], [892, -316],
    [558, -118], [725, -118], [892, -118]
];

export const GREENHOUSE_TREE_POS = { x: 725, y: -448 };

export const GH_PALETTE = {
    ".": null,
    // Ink & Structural Shadow
    "K": "#0b090e",
    // Carved Walnut Wood & Trim
    "w": "#302017",
    "W": "#4e3425",
    "h": "#704d36",
    "H": "#8f6749",
    // Relicario Brass / Gold Hardware
    "b": "#694f27",
    "B": "#a88342",
    "G": "#e5c158",
    "Y": "#fff1b8",
    // Raised Stone / Basin & Moss
    "s": "#252933",
    "S": "#3d4452",
    "c": "#5e6878",
    "m": "#274736",
    "M": "#3f7556",
    // Dry Soil vs Rich Damp Loam
    "d": "#261a14",
    "D": "#453024",
    "u": "#5d4332",
    "n": "#120c09",
    "N": "#1f1511",
    "p": "#2f221b",
    // Dew & Lunar Water
    "a": "#215a78",
    "A": "#54b8dc",
    "C": "#9ce6f2",
    "I": "#e8fbff",
    // Botanical Greens (Stem / Leaf / Canopy)
    "f": "#17332a",
    "g": "#2b5e47",
    "l": "#4e9468",
    "L": "#8ce0a8",
    "e": "#c7ffd8",
    // Silverwood Bark (Árbol de Flores)
    "t": "#2b2a36",
    "T": "#4a4b5c",
    "r": "#74788c",
    "R": "#a4aac2",
    // Eclipse Obsidian / Violet / Crimson Bloom
    "v": "#241133",
    "V": "#592b7a",
    "P": "#b35ce6",
    "q": "#8f1d45",
    "Q": "#e03e70",
    "F": "#ff9ab8",
    // Pure White Highlight
    "O": "#ffffff"
};

// 32x26 raised Relicario planter box — dry cracked soil vs watered glossy loam
export const PLANTER_SPRITES = {
    dry: [
        "....KKKKKKKKKKKKKKKKKKKKKKKK....",
        "...KBBBBBBBBBBBBBBBBBBBBBBBBK...",
        "..KBGhHHHHHHHHHHHHHHHHHHHHhGBK..",
        ".KBKwwwwwwwwwwwwwwwwwwwwwwwwKBK.",
        "KBGKdDDDDDuDDDDDDDDDuDDDDDDdKGBK",
        "KBKdDuDDDdddDDDuDDDDddDDDDuDdKBK",
        "KHKdDDdDDDDDDuDDDDDDDdDDuDDDdKHK",
        "KhKdDDDDuDDDDDDDDdDDDDDDDDDDdKhK",
        "KhKdDDdDDDDDuDDdDDDDDDuDDdDDdKhK",
        "KhKdDDDDDDdDDDDDDDDuDDDDDDDDdKhK",
        "KhKdDuDDDDDDDDuDDDDDDDDdDDuDdKhK",
        "KhKdDDDDdDDuDDDDDdDDDDDDDDDDdKhK",
        "KhKdDDDDDDDDDDdDDDDDDuDDDDDDdKhK",
        "KhKdDDuDDDDdDDDDDDuDDDDDdDDDdKhK",
        "KhKdDDDDDDDDDDuDDDDDDDDDDDDudKhK",
        "KHKdDDDDdDDDDDDDDDdDDDDuDDDDdKHK",
        "KBKdDDDDDDDDDuDDDDDDDDDDDDDDdKBK",
        "KBGKddddddddddddddddddddddddKGBK",
        ".KBKwwwwwwwwwwwwwwwwwwwwwwwwKBK.",
        "..KBBBBBBBBBBBKGGKBBBBBBBBBBBK..",
        "..KWhHHHHHHHHKBssKHHHHHHHHHHWK..",
        "..KWWWWWWWWWWKBSSWWWWWWWWWWWwK..",
        "..KWWWWWWWWWWWKBbWWWWWWWWWWWwK..",
        "...KwWWWWWWWWWWKKWWWWWWWWWWwK...",
        "....KBBBBwwwwwwwwwwwwwwBBBBK....",
        ".....KKKK...KKKKKKKK...KKKK....."
    ],
    "wet": [
        "....KKKKKKKKKKKKKKKKKKKKKKKK....",
        "...KBBBBBBBBBBBBBBBBBBBBBBBBK...",
        "..KBGhHHHHHHHHHHHHHHHHHHHHhGBK..",
        ".KBKwwwwwwwwwwwwwwwwwwwwwwwwKBK.",
        "KBGKnNNNNNpNNNNNNNpNNNNNNNNnKGBK",
        "KBKnNNpNNNNnnNNNpNNNNnnNNNpNnKBK",
        "KHKnNNnNNNANNNpNNNNNNnNNpNNNnKHK",
        "KhKnNNNNpNNNNNNNNCNNNNNNNNNNnKhK",
        "KhKnNNnNNNNNpNNnNNNNNNpNNnNNnKhK",
        "KhKnNNNNNNnNNNNNNNNpNNNNNNNNnKhK",
        "KhKnNpNNNNNNNApNNNNNNNNnNNpNnKhK",
        "KhKnNNNNnNNpNNNNNnNNNNNNNNNNnKhK",
        "KhKnNNNNNNNNNNnNNNNNNpNNNNNNnKhK",
        "KhKnNNpNNNNnNNNNNNpNNNNNnNNNnKhK",
        "KhKnNNNNNNNNNNpNNNNNNNNNNNNpnKhK",
        "KHKnNNNNnNNNNNNNANNNnNNpNNNNnKHK",
        "KBKnNNNNNNNNNpNNNNNNNNNNNNNNnKBK",
        "KBGKnnnnnnnnnnnnnnnnnnnnnnnnKGBK",
        ".KBKwwwwwwwwwwwwwwwwwwwwwwwwKBK.",
        "..KBBBBBBBBBBBKGGKBBBBBBBBBBBK..",
        "..KWhHHHHHHHHKBaCKHHHHHHHHHHWK..",
        "..KWWWWWWWWWWKBCIWWWWWWWWWWWwK..",
        "..KWWWWWWWWWWWKBbWWWWWWWWWWWwK..",
        "...KwWWWWWWWWWWKKWWWWWWWWWWwK...",
        "....KBBBBwwwwwwwwwwwwwwBBBBK....",
        ".....KKKK...KKKKKKKK...KKKK....."
    ]
};

// 20x24 crops per variety (luna/aurora/eclipse) × stage (1/2/3)
export const CROP_SPRITES = {
    luna: {
        1: [
            "....................",
            "....................",
            "....................",
            "....................",
            "....................",
            "....................",
            "....................",
            "....................",
            "....................",
            "....................",
            "....................",
            "....................",
            "....................",
            "....................",
            "....................",
            "........KK..KK......",
            ".......KCIKKICK.....",
            "....KK.KACKKCAK.KK..",
            "...KCIKK..KK..KKICK.",
            "...KACK........KCAK.",
            "....KK..KK..KK..KK..",
            ".......KAC..CAK.....",
            "........KK..KK......",
            "...................."
        ],
        2: [
            "....................",
            "....................",
            "....................",
            "....................",
            "....................",
            "....................",
            "....................",
            "....................",
            ".........KK.........",
            "........KIeK........",
            ".......KCLCKK.......",
            "......KKfglfKK......",
            ".....KLLglglLLK.....",
            "....KLeLglglLeLK....",
            "....Kglg.ll.glgK....",
            ".....KK..lg..KK.....",
            "....KK..glg...KK....",
            "...KLgK.lgl..KgLK...",
            "...KglK.glg..KlgK...",
            "....KK..fgl...KK....",
            "........fgg.........",
            "........KKK.........",
            "....................",
            "...................."
        ],
        3: [
            ".........KK.........",
            "........KOIK........",
            ".......KIOOIK.......",
            "....KK.KICCICK.KK...",
            "...KICKKCAACKKKICK..",
            "...KIOCIKCCKICOOIK..",
            "..KICCIOIOOIOCICCK..",
            "..KAAACCCYYCCCAAAK..",
            "...KKAKAAYYAAKAKK...",
            "....KK.KAOOAK.KK....",
            "......KK.KK.KK......",
            ".....KIeKllKeIK.....",
            "....KCAKgLLgKACK....",
            "....KAAKlgllKAAK....",
            "...KK..KglglK..KK...",
            "..KLLgK.lglg.KgLLK..",
            "..KLeLK.gllg.KLeLK..",
            "..KglgK.glgl.KglgK..",
            "...KKK..fggf..KKK...",
            "........fggf........",
            "........KllK........",
            "........KffK........",
            "........KKKK........",
            "...................."
        ]
    },
    aurora: {
        1: [
            "....................",
            "....................",
            "....................",
            "....................",
            "....................",
            "....................",
            "....................",
            "....................",
            "....................",
            "....................",
            "....................",
            "....................",
            "....................",
            "....................",
            ".........KK.........",
            "........KYGK........",
            "....KK..KCAK..KK....",
            "...KGYKK.KK.KKYGK...",
            "...KCAK..KK..KACK...",
            "....KK..KGAK..KK....",
            "........KBCK........",
            ".........KK.........",
            "....................",
            "...................."
        ],
        2: [
            "....................",
            "....................",
            "....................",
            "....................",
            "....................",
            "....................",
            ".........KK.........",
            "........KOYK........",
            ".......KCGYGK.......",
            "......KAAgGAAK......",
            ".....KKgKlglgKK.....",
            "...KKLLKgLGLgKLLKK..",
            "..KLeLg.lGglg.gLeLK.",
            "..KgLgK.glgg..KgLgK.",
            "...KKK..lggl...KKK..",
            "....KK..fggf..KK....",
            "...KGLK.gllg.KLGK...",
            "...KlgK.fglf.KglK...",
            "....KK..fggf..KK....",
            "........KggK........",
            "........KffK........",
            "........KKKK........",
            "....................",
            "...................."
        ],
        3: [
            ".........KK.........",
            "........KYYK........",
            ".......KYOOYK.......",
            "......KGGYYGGK......",
            "..KK.KKCAAAAACK.KK..",
            ".KGYKKCIAAIAICKKYGK.",
            ".KCCICIGYOOYGICICCK.",
            ".KAAACKAGYYGAKCAAAK.",
            "..KKAK.KGGYGK.KAKK..",
            "...KK..KCAACK..KK...",
            "....KK.K.KK.K.KK....",
            "...KGYK.lLLl.KYGK...",
            "..KCAAK.gLLg.KAACK..",
            "...KKK..lGgl..KKK...",
            "..KLelK.gllg.KleLK..",
            ".KLLLgK.glgl.KgLLLK.",
            ".KgLlgK.fggf.KglLgK.",
            "..KKKK..fggf..KKKK..",
            "........fggf........",
            "........KllK........",
            "........KffK........",
            "........KKKK........",
            "....................",
            "...................."
        ]
    },
    eclipse: {
        1: [
            "....................",
            "....................",
            "....................",
            "....................",
            "....................",
            "....................",
            "....................",
            "....................",
            "....................",
            "....................",
            "....................",
            "....................",
            "....................",
            "....................",
            ".........KK.........",
            "........KFPK........",
            "....KK..KQVK..KK....",
            "...KPQKK.KK.KKQPK...",
            "...KVvK..KK..KvVK...",
            "....KK..KGqK..KK....",
            "........KvvK........",
            ".........KK.........",
            "....................",
            "...................."
        ],
        2: [
            "....................",
            "....................",
            "....................",
            "....................",
            "....................",
            "....................",
            "........KKKK........",
            ".......KQFQQK.......",
            "......KPPvvPPK......",
            ".....KKVvGGvVKK.....",
            "....KvVKffffKVvK....",
            "...KVVf.fllf.fVVK...",
            "..Kfggf.fggf.fggfK..",
            "..KfLLf.fglf.fLLfK..",
            "...KffK.KfgK.KffK...",
            "....KK..fggf..KK....",
            "...KPfK.fggf.KfPK...",
            "...KvfK.ffgf.KfvK...",
            "....KK..ffff..KK....",
            "........KffK........",
            "........KvvK........",
            "........KKKK........",
            "....................",
            "...................."
        ],
        3: [
            ".......KK..KK.......",
            "......KPFKKFPK......",
            "..KK.KQPQOOQPQK.KK..",
            ".KPQKKVPPPPPPVKQPK..",
            ".KQPQVVqGYYGqVVQPQK.",
            ".KvvVPvQGOOGQvPVvvK.",
            "..KKvVqQYYYYQqVvKK..",
            "..KQPqVPGYYGPVqPQK..",
            "...KKVVVPFFPVVVKK...",
            "....KKvvPPPPvvKK....",
            ".....KK.KffK.KK.....",
            "....KQFffggffFQK....",
            "...KPPKfMggMfKPPK...",
            "...KvvKfLggLfKvvK...",
            "..KffK.ffggff.KffK..",
            ".KfmMK.fglglf.KMmfK.",
            ".KfgMK.fggfgf.KMgfK.",
            "..KKKK.KffffK.KKKK..",
            ".......KffffK.......",
            "........KffK........",
            "........KvvK........",
            "........KKKK........",
            "....................",
            "...................."
        ]
    }
};

// 16x14 Relicario copper/brass & lunar-glass watering can (points left/downward)
export const WATERING_CAN_SPRITE = [
    "......KKKK......",
    ".....KGBBGK.....",
    "....KB....BK....",
    "....KBKKKKBK....",
    "...KBGCCCCGBK...",
    "..KBGCIAAICGBKK.",
    "KKKBGCAIIACGBKBK",
    "KCKKBAAAAAAABK.K",
    "K.KKBGGGGGGGBK.K",
    "....KBBBBBBBKKK.",
    "....KGGGGGGGK...",
    "....KBBBBBBBK...",
    ".....KKKKKKK....",
    "................"
];

// 48x56 Árbol de Flores — 5 distinct evolving pixel-art stages (0..4)
function blank48x56() {
    return Array.from({ length: 56 }, () => ".".repeat(48));
}

function paintCanvas(grid, drawFn) {
    const buf = grid.map((r) => r.split(""));
    const px = (x, y, ch) => {
        const ix = Math.round(x), iy = Math.round(y);
        if (iy >= 0 && iy < buf.length && ix >= 0 && ix < buf[0].length) buf[iy][ix] = ch;
    };
    const disc = (cx, cy, rx, ry, ch) => {
        for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
            for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
                const dx = (x - cx) / Math.max(0.5, rx);
                const dy = (y - cy) / Math.max(0.5, ry);
                if (dx * dx + dy * dy <= 1) px(x, y, ch);
            }
        }
    };
    const rect = (x0, y0, w, h, ch) => {
        for (let y = y0; y < y0 + h; y++) {
            for (let x = x0; x < x0 + w; x++) px(x, y, ch);
        }
    };
    const blossom = (x, y, palette) => {
        const [outer, inner, core] = palette;
        px(x, y - 1, outer); px(x, y + 1, outer);
        px(x - 1, y, outer); px(x + 1, y, outer);
        px(x, y, core || inner);
        if (inner && core) { px(x - 1, y - 1, inner); }
    };
    const addOutline = () => {
        const copy = buf.map((r) => r.slice());
        const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
        for (let y = 0; y < buf.length; y++) {
            for (let x = 0; x < buf[0].length; x++) {
                if (copy[y][x] !== ".") continue;
                for (const [dx, dy] of dirs) {
                    const nx = x + dx, ny = y + dy;
                    if (ny >= 0 && ny < buf.length && nx >= 0 && nx < buf[0].length) {
                        const c = copy[ny][nx];
                        if (c !== "." && c !== "K") { buf[y][x] = "K"; break; }
                    }
                }
            }
        }
    };
    drawFn({ px, disc, rect, blossom, addOutline, buf });
    return buf.map((r) => r.join(""));
}

function drawTreeBasin({ disc, rect, px }, waterFull = true) {
    // Grounded carved Relicario stone basin with moss & brass rim
    disc(24, 49, 17, 6, "s");
    disc(24, 48, 16, 5, "S");
    disc(24, 47, 14, 4, "c");
    disc(24, 48, 12, 3.2, waterFull ? "a" : "n");
    if (waterFull) {
        rect(16, 47, 5, 1, "C");
        rect(27, 48, 6, 1, "A");
        px(21, 48, "I");
    }
    // Soil mound at base of trunk
    disc(24, 47, 7, 3, "d");
    disc(24, 46, 6, 2.2, "D");
    // Moss tufts + brass corner rivets
    px(11, 47, "M"); px(12, 46, "M"); px(13, 47, "m");
    px(35, 47, "M"); px(36, 46, "m"); px(34, 48, "m");
    rect(22, 51, 4, 2, "B"); px(23, 51, "G"); px(24, 51, "G");
}

function drawTreeTrunk(d, { topY = 22, botY = 46, baseW = 4.5, midW = 2.6, topW = 1.6, bend = 1.8, sap = false, goldVeins = false }) {
    // Organic S-curved tapering silverwood trunk with flared gnarled roots!
    for (let y = topY; y <= botY; y++) {
        const u = (y - topY) / Math.max(1, botY - topY); // 0 top -> 1 bottom
        const flare = u > 0.72 ? Math.pow((u - 0.72) / 0.28, 1.8) * baseW * 0.9 : 0;
        const w = topW + (midW - topW) * u + flare;
        const sx = 24 + Math.sin(u * Math.PI * 1.15 - 0.3) * bend;
        const x0 = Math.round(sx - w);
        const x1 = Math.round(sx + w);
        for (let x = x0; x <= x1; x++) {
            const rel = (x - x0) / Math.max(1, x1 - x0);
            if (rel < 0.26) d.px(x, y, "r");
            else if (rel < 0.62) d.px(x, y, "T");
            else d.px(x, y, "t");
        }
        if (relOk(y, 5, goldVeins)) d.px(Math.round(sx - 0.5), y, "G");
        else if (sap && y >= 28 && y <= 41 && y % 3 === 0) d.px(Math.round(sx), y, "C");
        if (relOk(y, 4, true)) d.px(x0 + 1, y, "R");
    }
    // Sweeping gnarled roots gripping the stone basin mound
    d.rect(Math.round(24 - baseW - 3), botY - 1, 4, 2, "t");
    d.rect(Math.round(24 - baseW - 1), botY - 2, 3, 2, "T");
    d.px(Math.round(24 - baseW - 2), botY - 2, "r");
    d.rect(Math.round(24 + baseW - 1), botY - 1, 4, 2, "t");
    d.rect(Math.round(24 + baseW - 2), botY - 2, 3, 2, "T");
    // Moss cuffs tucked into root crevices
    d.px(Math.round(24 - baseW), botY, "M");
    d.px(Math.round(24 + baseW), botY, "m");
}

function relOk(y, mod, flag) {
    return Boolean(flag) && (y % mod === 0);
}

function drawBranch(d, x0, y0, x1, y1, thick = 1.6) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2;
    for (let i = 0; i <= steps; i++) {
        const u = steps === 0 ? 0 : i / steps;
        const x = x0 + (x1 - x0) * u;
        const y = y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 1.1;
        d.disc(x, y, thick * (1 - u * 0.35), Math.max(0.8, thick * 0.65), "t");
        d.px(Math.round(x), Math.round(y - 0.6), "T");
    }
}

function drawJewelBlossom(d, x, y, [rim, mid, core]) {
    // Bold readable 3x3 pixel jewel blossom with dark halo pocket so colors POP cleanly!
    d.px(x - 1, y - 1, rim); d.px(x + 1, y - 1, rim);
    d.px(x - 1, y + 1, rim); d.px(x + 1, y + 1, rim);
    d.px(x, y - 1, mid); d.px(x, y + 1, mid);
    d.px(x - 1, y, mid); d.px(x + 1, y, mid);
    d.px(x, y, core);
}

function drawFoliageCluster(d, cx, cy, rx, ry, colors = ["f", "g", "l", "L"]) {
    const [sh, mid, hi, tip] = colors;
    d.disc(cx, cy + 1.5, rx + 0.4, ry + 0.4, sh);
    d.disc(cx, cy, rx, ry, mid);
    // Notched organic leaf silhouette tufts around bottom/sides
    d.px(Math.round(cx - rx), Math.round(cy + 1), sh);
    d.px(Math.round(cx + rx), Math.round(cy + 1), sh);
    d.disc(cx - 1.4, cy - 1.3, Math.max(1.6, rx * 0.72), Math.max(1.2, ry * 0.62), hi);
    d.disc(cx - 2.4, cy - 2.1, Math.max(1.1, rx * 0.4), Math.max(0.8, ry * 0.35), tip);
}

export const TREE_STAGE_SPRITES = {
    // Stage 0 — Semilla Dormida
    0: paintCanvas(blank48x56(), (d) => {
        drawTreeBasin(d, false);
        d.disc(24, 43, 4.4, 3.4, "T");
        d.disc(23.5, 42, 3.2, 2.3, "r");
        d.px(23, 41, "C"); d.px(24, 41, "I");
        d.px(24, 39, "g"); d.px(24, 38, "l");
        d.px(22, 37, "l"); d.px(23, 37, "L"); d.px(25, 37, "L"); d.px(26, 36, "e");
        d.px(24, 36, "e");
        d.addOutline();
    }),

    // Stage 1 — Retoño Lunar
    1: paintCanvas(blank48x56(), (d) => {
        drawTreeBasin(d, true);
        drawTreeTrunk(d, { topY: 30, botY: 46, baseW: 2.8, midW: 1.4, topW: 1.0, bend: 2.2 });
        drawBranch(d, 24, 36, 18, 31, 1.2);
        drawBranch(d, 24, 34, 30, 30, 1.2);
        drawFoliageCluster(d, 17, 30, 5.2, 3.5);
        drawFoliageCluster(d, 31, 29, 5.2, 3.5);
        drawFoliageCluster(d, 24, 24, 7.0, 4.6);
        drawJewelBlossom(d, 18, 29, ["a", "C", "I"]);
        drawJewelBlossom(d, 27, 23, ["a", "C", "O"]);
        d.addOutline();
    }),

    // Stage 2 — Árbol Joven
    2: paintCanvas(blank48x56(), (d) => {
        drawTreeBasin(d, true);
        drawTreeTrunk(d, { topY: 25, botY: 46, baseW: 3.6, midW: 2.0, topW: 1.3, bend: 1.9 });
        drawBranch(d, 24, 34, 14, 27, 1.5);
        drawBranch(d, 24, 32, 34, 26, 1.5);
        drawBranch(d, 24, 26, 20, 20, 1.2);
        drawBranch(d, 24, 26, 29, 19, 1.2);
        // Sculpted asymmetric canopy with dark inner shadow pockets
        drawFoliageCluster(d, 12, 27, 7.0, 4.8, ["f", "g", "l", "L"]);
        drawFoliageCluster(d, 36, 26, 7.0, 4.8, ["f", "g", "l", "L"]);
        drawFoliageCluster(d, 24, 24, 7.5, 4.4, ["f", "f", "g", "l"]);
        drawFoliageCluster(d, 19, 20, 8.2, 5.2, ["f", "g", "l", "L"]);
        drawFoliageCluster(d, 30, 19, 7.8, 5.2, ["f", "g", "l", "L"]);
        drawFoliageCluster(d, 24, 14, 8.8, 5.5, ["f", "g", "l", "e"]);
        // Hanging dew vines
        d.px(11, 32, "l"); d.px(11, 33, "A"); d.px(11, 34, "I");
        d.px(37, 31, "l"); d.px(37, 32, "A"); d.px(37, 33, "I");
        drawJewelBlossom(d, 12, 26, ["a", "C", "I"]);
        drawJewelBlossom(d, 20, 19, ["a", "C", "O"]);
        drawJewelBlossom(d, 29, 17, ["a", "C", "Y"]);
        drawJewelBlossom(d, 36, 25, ["a", "C", "I"]);
        drawJewelBlossom(d, 24, 13, ["a", "C", "O"]);
        d.addOutline();
    }),

    // Stage 3 — Árbol en Flor (Luna Cyan + Aurora Gold Jewel Canopy)
    3: paintCanvas(blank48x56(), (d) => {
        drawTreeBasin(d, true);
        drawTreeTrunk(d, { topY: 22, botY: 46, baseW: 4.5, midW: 2.5, topW: 1.6, bend: 2.0, sap: true });
        drawBranch(d, 24, 33, 11, 25, 1.8);
        drawBranch(d, 24, 31, 37, 25, 1.8);
        drawBranch(d, 23, 25, 16, 17, 1.4);
        drawBranch(d, 25, 25, 32, 17, 1.4);
        drawFoliageCluster(d, 10, 25, 8.0, 5.4, ["f", "g", "l", "L"]);
        drawFoliageCluster(d, 38, 25, 8.0, 5.4, ["f", "g", "l", "L"]);
        drawFoliageCluster(d, 24, 23, 8.8, 5.0, ["f", "f", "g", "l"]);
        drawFoliageCluster(d, 16, 17, 9.2, 6.0, ["f", "g", "l", "L"]);
        drawFoliageCluster(d, 32, 17, 9.2, 6.0, ["f", "g", "l", "L"]);
        drawFoliageCluster(d, 24, 11, 10.6, 6.4, ["f", "g", "l", "e"]);
        for (const [tx, ty, c1, c2] of [[8, 30, "A", "I"], [15, 29, "G", "Y"], [33, 29, "A", "I"], [40, 30, "G", "Y"]]) {
            d.px(tx, ty - 1, "l"); d.px(tx, ty, c1); d.px(tx, ty + 1, c2);
        }
        const blooms = [
            [10, 24, ["a", "C", "I"]], [17, 15, ["b", "G", "Y"]], [24, 10, ["a", "C", "O"]],
            [31, 15, ["b", "G", "Y"]], [38, 24, ["a", "C", "I"]], [21, 21, ["a", "C", "O"]],
            [28, 21, ["b", "G", "Y"]]
        ];
        for (const [bx, by, pal] of blooms) drawJewelBlossom(d, bx, by, pal);
        d.addOutline();
    }),

    // Stage 4 — Relicario Floreciente (Sacred Gnarled Tri-Color Tree!)
    4: paintCanvas(blank48x56(), (d) => {
        drawTreeBasin(d, true);
        drawTreeTrunk(d, { topY: 20, botY: 46, baseW: 5.2, midW: 2.9, topW: 1.8, bend: 1.8, sap: true, goldVeins: true });
        drawBranch(d, 24, 32, 8, 24, 2.0);
        drawBranch(d, 24, 30, 40, 24, 2.0);
        drawBranch(d, 23, 24, 14, 15, 1.6);
        drawBranch(d, 25, 24, 34, 15, 1.6);
        drawBranch(d, 24, 21, 24, 12, 1.4);

        // Wide lush cascading tri-harmony canopy
        drawFoliageCluster(d, 8, 24, 8.2, 5.6, ["f", "g", "l", "L"]);
        drawFoliageCluster(d, 40, 24, 8.2, 5.6, ["f", "g", "l", "L"]);
        drawFoliageCluster(d, 24, 22, 9.6, 5.4, ["f", "f", "g", "l"]);
        drawFoliageCluster(d, 15, 15, 9.8, 6.2, ["f", "g", "l", "L"]);
        drawFoliageCluster(d, 33, 15, 9.8, 6.2, ["f", "g", "l", "L"]);
        drawFoliageCluster(d, 24, 9, 11.4, 6.8, ["f", "g", "l", "e"]);

        // Hanging dew lantern vines of all 3 varieties
        const vines = [
            [5, 29, "A", "I", 4], [12, 30, "G", "Y", 4], [18, 28, "P", "F", 3],
            [30, 28, "A", "I", 4], [36, 30, "P", "F", 4], [43, 29, "G", "Y", 3]
        ];
        for (const [vx, vy, c1, c2, len] of vines) {
            for (let k = 0; k < len; k++) d.px(vx, vy + k, k === len - 1 ? c2 : (k === len - 2 ? c1 : "l"));
        }

        // Bold tri-color jewel blossoms crowning the canopy (Luna, Aurora, Eclipse)
        const blooms = [
            [8, 23, ["a", "C", "I"]],    // Luna
            [14, 14, ["v", "P", "F"]],   // Eclipse
            [20, 8, ["b", "G", "Y"]],    // Aurora
            [28, 8, ["a", "C", "O"]],    // Luna
            [34, 14, ["b", "G", "Y"]],   // Aurora
            [40, 23, ["v", "P", "F"]],   // Eclipse
            [17, 21, ["a", "C", "I"]],   // Luna
            [24, 15, ["q", "F", "Y"]],   // Eclipse-Aurora Heart
            [31, 21, ["v", "P", "F"]],   // Eclipse
            [24, 6, ["b", "Y", "O"]]     // Integrated golden crown blossom
        ];
        for (const [bx, by, pal] of blooms) drawJewelBlossom(d, bx, by, pal);
        d.addOutline();
    })
};
