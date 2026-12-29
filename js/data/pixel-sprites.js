// Single-Source 16x16 High-Craft Pixel-Art Sprite Atlas (100% DOM-free)
// Powers Canvas 2D world rendering (chests, drops, Refugio) AND crisp RLE SVG icons (HUD, Escotilla, VN).
// Palette follows the Relicario x Lunar aesthetic: deep obsidian ink, porcelain ivory, cyan sapphire, and warm gold.

export const PIXEL_PALETTE = {
    K: "#090b12", // deep obsidian outline
    W: "#fcfaf2", // pure porcelain highlight
    I: "#e8e4d4", // cream ivory
    C: "#9ce6f2", // lunar ice cyan
    B: "#38bdf8", // electric sapphire cyan
    D: "#1d6ea8", // sapphire mid-shadow
    S: "#0e3a66", // deep sapphire shadow
    G: "#ffe88e", // bright gold highlight
    Y: "#e5c158", // Relicario gold
    O: "#a87828", // bronze gold shadow
    U: "#664312", // umber gold shade
    M: "#a4f0c4", // lunar mint highlight
    L: "#4ea876", // emerald leaf/stem
    T: "#225c42", // dark botanical shade
    R: "#ff7e98", // bright rose highlight
    P: "#e03256", // crimson ruby
    A: "#8c1532", // burgundy shade
    V: "#c8a0ff", // aurora/eclipse violet highlight
    N: "#6e38b8", // deep violet shade
    Z: "#262236", // obsidian ceramic / dark slate
    E: "#484060", // ceramic mid-highlight
    H: "#c4cde0", // silver steel highlight
    F: "#747f99", // slate steel mid
    Q: "#384056", // dark slate steel
    X: "#dfc79e", // linen highlight
    J: "#ae8d60", // linen mid
    y: "#725532", // linen shadow
    k: "#3c2a1d"  // soil / dark wood
};

// Every sprite matrix MUST be strictly 16 rows x 16 cols (verified by tests/pixel-sprites.test.mjs).
// Optional `glint` rows overlay animated pixel sparkles/shine in both SVG and Canvas!
export const PIXEL_SPRITES = {
    // =========================================================================
    // A. FLORES POR CONTENEDOR (4 diseños distintos y animados)
    // =========================================================================
    flower_simple: {
        anim: "sway",
        rows: [
            "......KKKK......",
            ".....KWWWWK.....",
            "....KWCWICWK....",
            "...KWCWGYWCWK...",
            "...KWCGGGYCWK...",
            "..KWWCYOYOWWWK..",
            "..KWCBCWWCBWWK..",
            "...KKKDBBDKKK...",
            "......KLLK......",
            "..KKKKKMLKKKKK..",
            ".KMMMMKLKLLTTK..",
            "..KLLTKLKKLLK...",
            "......KLLK......",
            "......KTLK......",
            "......KLLK......",
            ".......KK......."
        ],
        glint: [
            "................",
            ".............W..",
            "............WGW.",
            ".............W..",
            "................",
            ".W..............",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................"
        ]
    },

    flower_bundle: {
        anim: "sway",
        rows: [
            "...KKK.KKK.KK...",
            "..KWWWKWWWKWWK..",
            ".KWCYWCWGYWCYCK.",
            ".KWCGGCKCKCGGCK.",
            "..KKBCWKWCWCBK..",
            ".KMMKWWCBWWKMMK.",
            ".KLLTKDBBDKTLLK.",
            "..KKKKLLLLKKKK..",
            "...KIIKYYKIIK...",
            "...KIXKGYYKIK...",
            "....KXKOOKXK....",
            "...KJJYGGYJJKK..",
            "..KGYOKXXKOYGK..",
            "..KKK.KJJKK.KK..",
            ".....KJJyJK.....",
            "......KKKK......"
        ],
        glint: [
            "................",
            ".W............W.",
            "................",
            "................",
            "..............W.",
            "................",
            "................",
            "................",
            "................",
            ".......G........",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................"
        ]
    },

    flower_pot: {
        anim: "float",
        rows: [
            "......KKKK......",
            ".....KWWWWK.....",
            "..KKKWCGYCWKKK..",
            ".KWWWKDBBDKWWWK.",
            ".KCGYKKLLKKYCGK.",
            "..KBBDKMLKDBBK..",
            "...KKKMLMKKKK...",
            "..KKKKKLLKKKKK..",
            ".KYYYYYYYYYYYYK.",
            ".KGGOOYYYYOOGGK.",
            ".KKKKKKKKKKKKKK.",
            "..KEZkkkYkkkZEK.",
            "..KZZZKYGYKZZZK.",
            "..KZEZKKYKKZEZK.",
            "...KZZZZZZZZZK..",
            "....KKKKKKKKK..."
        ],
        glint: [
            ".......W........",
            "................",
            ".W............W.",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "........G.......",
            "................",
            "................",
            "................"
        ]
    },

    flower_sack: {
        anim: "sway",
        rows: [
            "..KKKK.KK.KKKK..",
            ".KWWWWKWWKWCWWK.",
            "KWCYCWKCCKCGYCWK",
            "KWWGWWKMMKWWBWWK",
            ".KKCCCKCCKCCCKK.",
            "..KYYYYYYYYYYK..",
            "..KGOOYYYYOOGK..",
            "..KKKKKKKKKKKK..",
            ".KXXXXXXXXXXXXK.",
            "KXXXXXKYYKXXXXXK",
            "KXXXXKYGGYKXXXXK",
            "KXXXJXKYYKXJXXXK",
            "KXXJJXXXXXXJJXXK",
            "KJyyJJXXXXJJyyJK",
            ".KyyyJJJJJJyyyK.",
            "..KKKKKKKKKKKK.."
        ],
        glint: [
            ".W............W.",
            "................",
            "................",
            "................",
            "................",
            "................",
            "........G.......",
            "................",
            "................",
            "................",
            "................",
            ".............W..",
            "................",
            "................",
            "................",
            "................"
        ]
    },

    // =========================================================================
    // B. SEMILLAS POR RAREZA (Luna / Aurora / Eclipse)
    // =========================================================================
    seed_luna: {
        anim: "pulse",
        rows: [
            ".......KK.......",
            "......KLLK......",
            ".....KMLMLLK....",
            "....KKKLLKKKK...",
            "......KCCK......",
            ".....KWCCCK.....",
            "....KWCWWCBK....",
            "...KWCWCCBCBK...",
            "...KCCCBBCBDK...",
            "...KCCBWWCBDK...",
            "....KCBCCBDK....",
            "....KDBBBSDK....",
            ".....KDBSDK.....",
            "......KSSK......",
            ".......KK.......",
            "................"
        ],
        glint: [
            "................",
            "................",
            "................",
            "................",
            "................",
            "............W...",
            "................",
            "................",
            "..W.............",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................"
        ]
    },

    seed_aurora: {
        anim: "pulse",
        rows: [
            "..K....KK....K..",
            ".KGK..KGGK..KGK.",
            ".KMK.KGGGGK.KMK.",
            "..KKKKWGGWKKKK..",
            "....KWCCCCWK....",
            "...KWCWGGWCWK...",
            "..KWCGBWWBGCVK..",
            "..KCBWGGGGWCVK..",
            "..KMBBGWWGBNVK..",
            "...KMMBGGBNVK...",
            "...KLLCBBCNVK...",
            "....KLCBBVNK....",
            ".....KDBVNK.....",
            "......KNNK......",
            ".......KK.......",
            "................"
        ],
        glint: [
            ".......W........",
            "................",
            "................",
            "W..............W",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................"
        ]
    },

    seed_eclipse: {
        anim: "pulse",
        rows: [
            ".....KKKKKK.....",
            "...KKPPPPPPKK...",
            "..KPRGGVVGGPPK..",
            ".KPRKZZZZZZKPPK.",
            ".KPKZZZZZZZZKPK.",
            "KVGKZZKKKKZZKPVK",
            "KPKZZKAAAAKZZKPK",
            "KPKZZKAPPAKZZKPK",
            "KPKZZKAPPAKZZKPK",
            "KPKZZKAAAAKZZKPK",
            "KVGKZZKKKKZZKPVK",
            ".KPKZZZZZZZZKPK.",
            ".KAKKZZZZZZKKAK.",
            "..KAAVNPPNVAAK..",
            "...KKNNNNNNKK...",
            ".....KKKKKK....."
        ],
        glint: [
            "................",
            "................",
            "....G......G....",
            "................",
            "................",
            "................",
            "................",
            ".......R........",
            "........R.......",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................"
        ]
    },

    // =========================================================================
    // C. ORO Y DROPS PRINCIPALES / HUD
    // =========================================================================
    gold: {
        anim: "glint",
        rows: [
            "......KKKK......",
            "....KKGGGGKK....",
            "...KGGYYYYGGK...",
            "..KGYGGGGGGYGK..",
            ".KGYGYYYYYYGYOK.",
            ".KGYGYOYYOYGYOK.",
            "KGYGYOGWWGOYGYOK",
            "KGYGYOWWWWOYGYOK",
            "KOYGYOGWWGOYGYUK",
            "KOYGYOYYYYOYGYUK",
            ".KOYGYYYYYYGYUK.",
            ".KOYGOOOOOOGYUK.",
            "..KOUYYYYYYOUK..",
            "...KOUOOOOOUK...",
            "....KKUUUUUK....",
            "......KKKK......"
        ],
        glint: [
            ".......W........",
            "......WWW.......",
            ".......W........",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................"
        ]
    },

    petal: {
        anim: "float",
        rows: [
            "................",
            "........KKKK....",
            "......KKWWWWK...",
            ".....KWWCCCCWK..",
            "....KWCWWWWCBK..",
            "...KWCWWVCWCBK..",
            "...KWCWVVCCBDK..",
            "..KWCWWCVCCBDK..",
            "..KCCWCCBCBDK...",
            "..KCCBBBCBDK....",
            "..KDCBBBDDK.....",
            "...KSDDSKK......",
            "...KSSKK........",
            "....KK..........",
            "................",
            "................"
        ],
        glint: [
            "................",
            "................",
            "...........W....",
            "................",
            "................",
            "................",
            "................",
            "................",
            ".W..............",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................"
        ]
    },

    token: {
        anim: "glint",
        rows: [
            ".....KKKKKK.....",
            "...KKGGGGGGKK...",
            "..KGYYYYYYYYOK..",
            ".KGYOOBBBBOOYOK.",
            ".KGYOBWWWWBOYOK.",
            "KGYOBWCSSCWBOYOK",
            "KGYOBCSBBSCBOYUK",
            "KGYOBCSGGSCBOYUK",
            "KOYOBCSGGSCBOYUK",
            "KOYOBCSBBSCBOYUK",
            "KOYOBWCSSCWBOYUK",
            ".KOYOBWWWWBOYUK.",
            ".KOYOOBBBBOOYUK.",
            "..KOUYYYYYYOUK..",
            "...KKUUUUUUKK...",
            ".....KKKKKK....."
        ],
        glint: [
            "................",
            "....W...........",
            "...WWW..........",
            "....W...........",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................"
        ]
    },

    heart: {
        anim: "heartbeat",
        rows: [
            "................",
            "..KKKKK..KKKKK..",
            ".KRRRRRKKRRRRRK.",
            "KRRWWWRRRRPPPPPK",
            "KRRWWPRRRRPPPPPK",
            "KRRWPRRRRRPPPPPK",
            "KRRRRRRRRPPPPPAK",
            "KRRRRRRRRPPPPAAK",
            ".KRRRRPPPPPAAAK.",
            "..KRRPPPPPPAAK..",
            "...KPPPPPPAAK...",
            "....KPPPPAAK....",
            ".....KPPAAK.....",
            "......KAAK......",
            ".......KK.......",
            "................"
        ],
        glint: [
            "................",
            "................",
            "................",
            "...W............",
            "..WWW...........",
            "...W............",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................"
        ]
    },

    heartEmpty: {
        anim: "none",
        rows: [
            "................",
            "..KKKKK..KKKKK..",
            ".KQQQQQKKQQQQQK.",
            "KQEZZZKQQKZZZZQK",
            "KQEZZZKKKKZZZZQK",
            "KQZZZZZZZZZZZZQK",
            "KQZZZZZZZZZZZZQK",
            "KQZZZZZZZZZZZZQK",
            ".KQZZZZZZZZZZQK.",
            "..KQZZZZZZZZQK..",
            "...KQZZZZZZQK...",
            "....KQZZZZQK....",
            ".....KQZZQK.....",
            "......KQQK......",
            ".......KK.......",
            "................"
        ]
    },

    gift: {
        anim: "float",
        rows: [
            "..KKKK....KKKK..",
            ".KGGGGKKKKGGGGK.",
            ".KGYOOGKKGOOYGK.",
            "..KKGGOYYOGGKK..",
            ".KKKKKKKKKKKKKK.",
            ".KWWWWWYYWWWWWKK",
            ".KIIIIIYYIIIIIK.",
            ".KKKKKKKKKKKKKK.",
            "..KDDDDYYDDDDK..",
            "..KBBBBGGDDDDK..",
            "..KDDDDYYDSSSK..",
            "..KDDDDYYDSSSK..",
            "..KBBBBGGSSSSK..",
            "..KSSSSYYSSSSK..",
            "..KKKKKKKKKKKK..",
            "................"
        ],
        glint: [
            "................",
            "W..............W",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................"
        ]
    },

    // =========================================================================
    // D. 16 ÍCONOS PIXEL-ART COLORIDOS DE MEJORAS (Escotilla)
    // =========================================================================
    up_accuracy: {
        anim: "none",
        rows: [
            ".......KK.......",
            "......KCCK......",
            "...KKKKBBKKKK...",
            "..KCCKKBBKKCCK..",
            ".KCBBK.KK.KBBCK.",
            ".KBBK..KK..KBBK.",
            "KKBBK.KGGK.KBBKK",
            "KBBBBKKGGKKBBBBK",
            "KBBBBKKGGKKBBBBK",
            "KKBBK.KGGK.KBBKK",
            ".KBBK..KK..KBBK.",
            ".KCBBK.KK.KBBCK.",
            "..KCCKKBBKKCCK..",
            "...KKKKBBKKKK...",
            "......KCCK......",
            ".......KK......."
        ]
    },

    up_damage: {
        anim: "none",
        rows: [
            ".......KK.......",
            "......KGGK......",
            "......KYYK......",
            "..KK.KGYOGK.KK..",
            ".KGGKKGWWGKOGGK.",
            ".KYYKGWWWWGYOYK.",
            "..KKKGWPWWGOOK..",
            "KGGGWGPPRPGWGGGK",
            "KOOOWGPRRPGWOOOK",
            "..KKKGWPPWGOOK..",
            ".KOYKGWWWWGYOYK.",
            ".KOUKKGWWGKOUOK.",
            "..KK.KOUOOK.KK..",
            "......KAAK......",
            "......KPPK......",
            ".......KK......."
        ]
    },

    up_firerate: {
        anim: "none",
        rows: [
            ".......KK.......",
            "......KWWK......",
            ".....KWCCWK.....",
            "....KWCBBCWK....",
            "...KWCBBBBBWK...",
            "..KCBBDKKDBBCK..",
            "..KBBK.KK.KBBK..",
            "..KKK.KGGK.KKK..",
            ".....KGGGGK.....",
            "....KGYYYYGK....",
            "...KGYOOKOYGK...",
            "..KGYOK..KOYGK..",
            "..KYOK....KOYK..",
            "..KOK..KK..KOK..",
            "..KK..KYYK..KK..",
            ".......KK......."
        ]
    },

    up_movespeed: {
        anim: "none",
        rows: [
            ".......KK.......",
            "......KWWK......",
            ".....KWWWWK.....",
            ".....KWIWWK.....",
            "....KWIWWBWK....",
            "....KWWBBWWK....",
            "...KWWIWWBWWK...",
            "...KWWBWWBWWK...",
            "..KIIWWIIWWIIK..",
            "..KIIKWWWWKIIK..",
            ".KHHK.KYYK.KHHK.",
            ".KFK..KGGK..KFK.",
            ".KK..KGPPGK..KK.",
            ".....KGPPGK.....",
            "......KGGK......",
            ".......KK......."
        ]
    },

    up_explorespeed: {
        anim: "none",
        rows: [
            ".......KK.......",
            "......KGGK......",
            ".......KK.......",
            "......KMMK......",
            ".....KMMMMK.....",
            "....KMLLLLMK....",
            "...KMLLKKLLMK...",
            "..KMLLK..KLLMK..",
            "..KKLK.KK.KLKK..",
            ".....KMMMMK.....",
            "....KMLLLLMK....",
            "...KMLLKKLLMK...",
            "..KMLTK..KTLMK..",
            "..KTTK.KK.KTTK..",
            "..KKK..KK..KKK..",
            "................"
        ]
    },

    up_maxhp: {
        anim: "none",
        rows: [
            "................",
            "..KKKKK..KKKKK..",
            ".KRRRRRKKRRRRRK.",
            "KRRWWWKWWKPPPPPK",
            "KRRWWWKWWKPPPPPK",
            "KRRKKKKWWKKKKPPK",
            "KRRKWWWWWWWWKAAK",
            "KRRKWWWWWWWWKAAK",
            ".KRKKKKWWKKKKAK.",
            "..KRRRKWWKAAAK..",
            "...KPPKWWKAAK...",
            "....KPPKKAAK....",
            ".....KPPAAK.....",
            "......KAAK......",
            ".......KK.......",
            "................"
        ]
    },

    up_cooldown: {
        anim: "none",
        rows: [
            "....KKKKKK.KKK..",
            "..KKCCCCCCKGGK..",
            ".KCCBBKKBBKGGK..",
            ".KBBKK..KKKKKK..",
            "KBBK...KGGGK....",
            "KBBK..KGGGGK....",
            "KBBK.KGYYYYK....",
            "KDDK.KGGGGGGK...",
            "KDDK..KKKGGGK...",
            "KDDK....KGGK....",
            ".KDSK..KGGK.....",
            ".KDSK..KGK..KK..",
            "..KSSKKKKKKSKK..",
            "...KKSSSSSSKK...",
            ".....KKKKKK.....",
            "................"
        ]
    },

    up_projspeed: {
        anim: "none",
        rows: [
            "................",
            "........KK......",
            ".......KGGK.....",
            "..KKKK.KGGYK....",
            ".KCCCK.KGWGGK...",
            ".KKKK..KGWWGGK..",
            "KKKKKK.KGWBBGGK.",
            "KWWWWWWWBBBBBGWK",
            "KBBBBBBBBBBBBGWK",
            "KKKKKK.KGWBBDDK.",
            ".KBBBK.KGWDDK...",
            ".KKKK..KGOOK....",
            ".......KYYK.....",
            ".......KUK......",
            "........K.......",
            "................"
        ]
    },

    up_pierce: {
        anim: "none",
        rows: [
            ".......KKK......",
            "......KHHHK.....",
            "......KFQFK.K...",
            "......KFQFK.KK..",
            "......KFQFK.KGK.",
            "KKKKKKKFQFK.KGWK",
            "KWWWWWWWWWWWWWWK",
            "KGGGGGGGGGGGGGWW",
            "KYYYYYYYYYYYYYYK",
            "KKKKKKKFQFK.KGYK",
            "......KFQFK.KOK.",
            "......KFQFK.KK..",
            "......KFQFK.K...",
            "......KQQQK.....",
            ".......KKK......",
            "................"
        ]
    },

    up_amount: {
        anim: "none",
        rows: [
            ".......KK.......",
            "......KWWK......",
            ".....KWGGWK.....",
            ".....KGBBGK.....",
            "..K..KGBBGK..K..",
            ".KWK.KGBBGK.KWK.",
            "KWCWK.KYYK.KWCWK",
            "KCBBCKKYYKKCBBCK",
            "KCBBCK.OO.KCBBCK",
            ".KYYK..OO..KYYK.",
            ".KYYK..GG..KYYK.",
            ".KGGK..PP..KGGK.",
            ".KPPK..GG..KPPK.",
            ".KGGK..KK..KGGK.",
            "..KK........KK..",
            "................"
        ]
    },

    up_homing: {
        anim: "none",
        rows: [
            "........KKKKK...",
            "......KKGGGGGKK.",
            ".....KGGYYKKYGGK",
            "....KGYKK...KWWK",
            "...KGYK..KK..KK.",
            "...KYK..KPPK....",
            "..KGYK.KPWWPK...",
            "..KYK..KPWWPK...",
            "..KYK...KPPK....",
            "..KGYK...KK.....",
            "..KOYK..........",
            ".KOYK...........",
            ".KOUK...........",
            ".KUK............",
            "..K.............",
            "................"
        ]
    },

    up_armor: {
        anim: "none",
        rows: [
            "..KKKKKKKKKKKK..",
            ".KHHHHHHHHHHHHK.",
            "KHFFFFGGGGFFFFHK",
            "KHFFQGGYYGGQFFHK",
            "KHFFQGYMMYGQFFHK",
            "KHFFQGMLLMGQFFHK",
            "KHFFQGLMMGGQFFHK",
            "KHFFQGGLLGGQFFHK",
            ".KHFFQGLLGQFFHK.",
            ".KHFFQGGGGQFFHK.",
            "..KHFFQYYQFFHK..",
            "...KHFFQQFFHK...",
            "....KHFFFFHK....",
            ".....KHFFHK.....",
            "......KHHK......",
            ".......KK......."
        ]
    },

    up_greed: {
        anim: "none",
        rows: [
            ".......W........",
            "......KGGK......",
            ".....KGGGGK.....",
            "....KGWWWWGK....",
            "...KGYWGGWYGK...",
            "..KGYWGGGGWYOK..",
            ".KGYWGWGGWGOYOK.",
            "KGYWGWYYYYWGOYOK",
            "KOYWGWYYYYWGOYUK",
            ".KOYWGWGGWGOYUK.",
            "..KOYWGGGGWYUK..",
            "...KOYWGGWYUK...",
            "....KOYWWYUK....",
            ".....KOUUOK.....",
            "......KUUUK.....",
            ".......KK......."
        ]
    },

    up_light: {
        anim: "none",
        rows: [
            ".......KK.......",
            "......KGGK......",
            "..KK...KK...KK..",
            ".KGGK.KYYK.KGGK.",
            "..KK.KGGGGK.KK..",
            "....KGGWWGGK....",
            "KK.KGGWWWWGGK.KK",
            "KGKGYYWWWWYYGKGK",
            "KGYGYYWWWWYYGYGK",
            "KK.KGGWWWWGGK.KK",
            "....KGGWWGGK....",
            "..KK.KGOOGK.KK..",
            ".KOYK.KOOK.KOYK.",
            "..KK...KK...KK..",
            "......KOUK......",
            ".......KK......."
        ]
    },

    up_nightvision: {
        anim: "none",
        rows: [
            ".......KK.......",
            "......KGGK......",
            "....KKKKKKKK....",
            "..KKYYYYYYYYKK..",
            ".KYZMMMMMMMMZYK.",
            "KYZMMLLLLLLMMZYK",
            "KZMLKKWWWWKKLMZK",
            "KZMLKWMGGMWKLMZK",
            "KZMLKWMGGMWKLMZK",
            "KZMLKKLLLLKKLMZK",
            "KYZMMLLLLLLMMZYK",
            ".KYZMMMMMMMMZYK.",
            "..KKYYYYYYYYKK..",
            "....KKKKKKKK....",
            "......KYYK......",
            ".......KK......."
        ]
    },

    up_radar: {
        anim: "none",
        rows: [
            ".....KKKKKK.....",
            "...KKQQQQQQKK...",
            "..KQFFMMMMFFQK..",
            ".KQFZZMLLMLZFQK.",
            ".KQZMLZMMZLMZQK.",
            "KQZMLLZMLLZPMZQK",
            "KQZMLZMMZKPPMZQK",
            "KQZMLZMGGKMMZQK.",
            "KQZMLZMGGMLMZQK.",
            "KQZMLLZMMZLMZQK.",
            "KQZMLZLLLLZMLQK.",
            ".KQZMMLLLLMMZQK.",
            ".KQFZZMMMMZZFQK.",
            "..KQFFFFFFFFQK..",
            "...KKQQQQQQKK...",
            ".....KKKKKK....."
        ]
    },
    // =========================================================================
    // D. INVERNADERO LUNAR (Regadera, Rocío & Árbol de Flores)
    // =========================================================================
    watering_can: {
        anim: "pulse",
        rows: [
            "................",
            "......KKKK......",
            ".....KGOOGK.....",
            "....KO....OK....",
            "....KOKKKKOK....",
            "...KOGCCCCGOK...",
            "..KOGCWBBWCGOKK.",
            "KKKOGCBWWBCGOKOK",
            "KCKKOBBBBBBBOK.K",
            "K.KKOGGGGGGGOK.K",
            "....KOOOOOOOKKK.",
            "....KGGGGGGGK...",
            "....KOOOOOOOK...",
            ".....KKKKKKK....",
            "................",
            "................"
        ]
    },
    dew: {
        anim: "float",
        rows: [
            "................",
            ".......KK.......",
            "......KCKK......",
            "......KWWK......",
            ".....KCCBBK.....",
            "....KWCBBBBK....",
            "....KCCBBBDSK...",
            "...KWCBBBBDSSK..",
            "...KCCBBBBDDSK..",
            "...KCBBBBBDDSK..",
            "...KBBBBBBDSK...",
            "....KBBDDDSSK...",
            ".....KDDSSSK....",
            "......KKKKK.....",
            "................",
            "................"
        ]
    },
    tree: {
        anim: "sway",
        rows: [
            "......KKKK......",
            "....KKMLMMKK....",
            "...KMLLGGLLMK...",
            "..KMLCVLLVCLMK..",
            ".KMLCLLLLLLGLMK.",
            ".KLLGGMLMLMMLLK.",
            ".KTLVLLLLLLPVTK.",
            "..KTLLLLLLMLTK..",
            "...KKTTkKTTKK...",
            "......KkkK......",
            "......KkkK......",
            ".....KkkkkK.....",
            "..KKKZCBBCZKKK..",
            ".KZZZEBWWBEZZZK.",
            "..KZZZYYYYZZZK..",
            "...KKKKKKKKKK..."
        ]
    },

    // =========================================================================
    // E. BOTONES DEL HUD (Emotes & Pausa/Menú Relicario)
    // =========================================================================
    emote_btn: {
        anim: "pulse",
        rows: [
            "....KKKKKK...W..",
            "..KKGGGGGGK.WCW.",
            ".KGGWWWWGGKK.W..",
            ".KGYWWGGGGGYYK..",
            "KGYGGGGGGGGGYOK.",
            "KGYGKKGGGGKKYOK.",
            "KGYGKKGGGGKKYOK.",
            "KGYGGGGGGGGGYOK.",
            "KGYRRGGGGGRRYUK.",
            "KOYGKGGGGGGKYUK.",
            "KOYGGKKKKKKGYUK.",
            ".KOYGYYYYYYOYK..",
            ".KOYKOOOOOOOK...",
            "..KKK..KKKKK....",
            "..KK............",
            "................"
        ],
        glint: [
            ".............W..",
            "............WCW.",
            ".............W..",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................"
        ]
    },

    menu_pause: {
        anim: "glint",
        rows: [
            "................",
            "..KKKKK..KKKKK..",
            ".KGGGGGKKGGGGGK.",
            ".KGWWWGKKGWWWGK.",
            ".KGIWIGKKGIWIGK.",
            ".KGIICGKKGCIIGK.",
            ".KYCCBGKKGBCCYK.",
            ".KYCBBDKKDBBCYK.",
            ".KYCBBDKKDBBCYK.",
            ".KYDBSDKKDSBDYK.",
            ".KOSSSDKKDSSSOK.",
            ".KOYYYYKKYYYYOK.",
            ".KOUUUOKKOUUUOK.",
            "..KKKKK..KKKKK..",
            "................",
            "................"
        ],
        glint: [
            "................",
            "................",
            "..W........W....",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................"
        ]
    }
};

export const PIXEL_SPRITE_ALIASES = {
    flower: "flower_simple",
    simple: "flower_simple",
    ramo: "flower_bundle",
    maceta: "flower_pot",
    saco: "flower_sack",
    seed: "seed_luna",
    luna: "seed_luna",
    aurora: "seed_aurora",
    eclipse: "seed_eclipse",
    regadera: "watering_can",
    riego: "watering_can",
    rocio: "dew",
    arbol: "tree",
    arbol_flores: "tree"
};

export function resolvePixelSpriteId(id) {
    if (!id) return null;
    if (PIXEL_SPRITES[id]) return id;
    const aliased = PIXEL_SPRITE_ALIASES[id];
    return aliased && PIXEL_SPRITES[aliased] ? aliased : null;
}

export function getPixelSpriteSpec(id) {
    const key = resolvePixelSpriteId(id);
    if (!key) return null;
    const sp = PIXEL_SPRITES[key];
    return {
        id: key,
        size: 16,
        anim: sp.anim || "none",
        rows: sp.rows,
        glint: sp.glint || null,
        palette: sp.palette ? { ...PIXEL_PALETTE, ...sp.palette } : PIXEL_PALETTE
    };
}

function rleRects(rows, palette) {
    if (!rows) return "";
    let out = "";
    for (let y = 0; y < rows.length; y++) {
        const row = rows[y];
        let x = 0;
        while (x < row.length) {
            const ch = row[x];
            if (ch === "." || ch === " " || !palette[ch]) {
                x++;
                continue;
            }
            let w = 1;
            while (x + w < row.length && row[x + w] === ch) w++;
            out += `<rect x="${x}" y="${y}" width="${w}" height="1" fill="${palette[ch]}"/>`;
            x += w;
        }
    }
    return out;
}

const _svgCache = new Map();

export function buildPixelSpriteSvg(id, { size = 16, animated = true, cls = "" } = {}) {
    const spec = getPixelSpriteSpec(id);
    if (!spec) return "";
    const cacheKey = `${spec.id}|${animated ? 1 : 0}`;
    let inner = _svgCache.get(cacheKey);
    if (!inner) {
        const baseRects = rleRects(spec.rows, spec.palette);
        const glintRects = spec.glint && animated ? `<g class="px-glint">${rleRects(spec.glint, spec.palette)}</g>` : "";
        inner = `${baseRects}${glintRects}`;
        _svgCache.set(cacheKey, inner);
    }
    const animCls = animated && spec.anim && spec.anim !== "none" ? ` px-anim-${spec.anim}` : "";
    const extraCls = cls ? ` ${cls}` : "";
    return `<svg class="px-svg${animCls}${extraCls}" viewBox="0 0 16 16" width="${size}" height="${size}" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
}
