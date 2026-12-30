// 16x16 High-Craft Pixel-Art Gift Sprites (6 Special/Unique Relics + 16 Common Buff Gifts)
// Single source shared across M3R shops, Pasillo shop, Saphyniel Console, HUD, rich-text & chest drops!
// 100% DOM-free.

export const GIFT_SPRITES = {
    // =========================================================================
    // SPECIAL / MEMORY RELICS (5) — Unlock animated VN CG scenes
    // =========================================================================
    gift_cinta_blanca: {
        anim: "float",
        rows: [
            "................",
            ".KKKKK....KKKKK.",
            "KWWWWWKKKKWWWWWK",
            "KWCWIWKGGKWIWCWK",
            "KWIISWKGYKWSIIWK",
            ".KIIIKGGGGKIIIK.",
            "..KKKKIGGYKKKK..",
            "....KIIKKIIK....",
            "...KWWIKKIIWK...",
            "..KWWCK..KCWWK..",
            "..KWWK....KWWK..",
            ".KWWCK....KCWWK.",
            ".KWWK......KIIK.",
            ".KIIK......KCIK.",
            "..KK........KK..",
            "................"
        ],
        glint: [
            ".............W..",
            "............WGW.",
            ".............W..",
            "................",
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
            "................"
        ]
    },

    gift_lentes_lab: {
        anim: "glint",
        rows: [
            "................",
            "................",
            "...KK......KK...",
            "..KHHK....KHHK..",
            ".KHKK......KKHK.",
            ".KKKKKKKKKKKKKK.",
            "KWWCHHKGGKWWCHHK",
            "KWCBBHKOYKWCBBHK",
            "KCBWDKK..KCBWDKK",
            "KBBDSHK..KBBDSHK",
            "KDDSSFK..KDDSSFK",
            ".KHHFK....KHHFK.",
            "..KKK......KKK..",
            "................",
            "................",
            "................"
        ],
        glint: [
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "..W.......W.....",
            ".WCW.....WCW....",
            "..W.......W.....",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................"
        ]
    },

    gift_flor_cristal: {
        anim: "sway",
        rows: [
            "......KKKK......",
            ".....KWWWWK.....",
            "...KKWCBBCWKK...",
            "..KWWCBWWBCWWK..",
            "..KWCBGGGGCBWK..",
            "..KCBBWGGWBBKK..",
            "...KKBBYYBBKK...",
            "....KSDDDDSK....",
            ".....KKCCKK.....",
            "..KKK.KCCK.KKK..",
            ".KCCWK.KBK.KCCK.",
            "..KBBKKBDKKBBK..",
            "...KK.KDDK.KK...",
            ".....KGYGGK.....",
            ".....KOOOOK.....",
            "......KKKK......"
        ],
        glint: [
            "..............W.",
            ".............WGW",
            "..............W.",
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
            "................",
            "................"
        ]
    },

    gift_reloj_roto: {
        anim: "pulse",
        rows: [
            "......KKKK......",
            ".....KGYGGK.....",
            "....KKKYYKKK....",
            "...KYYGGGGYYK...",
            "..KGYWWWWWWYGK..",
            ".KGYWWIIIIIWYGK.",
            ".KYWWIIIIIKWWYK.",
            ".KYWII.IK.IWWYK.",
            ".KYWIIIIGPPWWYK.",
            ".KYWIIIIK.KWWYK.",
            ".KGYWIIIKIIWYGK.",
            "..KGYWIIIIWYGK..",
            "..KOYWWWWWYYOK..",
            "...KOOYYYYOOK...",
            "....KKUUUUUK....",
            "......KKKK......"
        ],
        glint: [
            "................",
            "......G.........",
            "................",
            "................",
            "............W...",
            "...........WGW..",
            "............W...",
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

    gift_traje_gancho: {
        anim: "sway",
        rows: [
            ".......KK.......",
            "......KHHK......",
            ".......KK.......",
            "......KHHK......",
            "....KKWWWWKK....",
            "..KKHHKKKKHHKK..",
            ".KHHK.K..K.KHHK.",
            ".KKKKKCBBCKKKKK.",
            "...KKCBBBBCCKK..",
            "...KCBWGYWBCBK..",
            "...KKCKYYKCKKK..",
            "....KK.KK.KK....",
            "...KCCCCCCCCK...",
            "...KCBWWWWBCK...",
            "....KKBBBBKK....",
            "......KKKK......"
        ],
        glint: [
            "................",
            ".......W........",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "..........W.....",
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
    // UNIQUE 1-OF-1 RELIC (1) — Unlocks Saphyros Optical Rifle
    // =========================================================================
    gift_llave_alada: {
        anim: "glint",
        rows: [
            ".KKK........KKK.",
            "KWWWK..KK..KWWWK",
            "KWWCKKGGGGKKCWWK",
            "KWWCKGYBBYGKWWCK",
            ".KWCKEYBWBEKCWK.",
            ".KICKGYBBDYKCIK.",
            "..KK.KGYGGYK.KK.",
            "......KYYOK.....",
            "......KGYOK.....",
            "......KGYOKKK...",
            "......KGYOGYGK..",
            "......KGYOKKK...",
            "......KOYOGYK...",
            "......KOYOKK....",
            "......KUUOK.....",
            ".......KKK......"
        ],
        glint: [
            "W..............W",
            "................",
            "......W.........",
            ".......G........",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "............W...",
            "................",
            "................",
            "................",
            "................",
            "................"
        ]
    },

    // =========================================================================
    // COMMON BUFF GIFTS (16) — Repeatable, unique next-run buffs, no CG/VN
    // =========================================================================
    gift_cafe_lunar: {
        anim: "float",
        rows: [
            ".....W...C......",
            "....C...W.......",
            ".....W...C......",
            "..KKKKKKKKKKK...",
            ".KGGGGGGGGGGGK..",
            ".KGkkkkkkkkkGK..",
            ".KGGGkkkkkGGGKK.",
            ".KWWIIIIIIIIKGGK",
            ".KWWIIIGGGIIK.GK",
            ".KWWIIYYYYIIK.GK",
            ".KWWIIIIIIIIKGGK",
            ".KWWIIIIIIIIKKK.",
            ".KIIIIIIIIIIK...",
            "..KKHHHHHHKK....",
            "...KKKKKKKK.....",
            "................"
        ],
        glint: [
            "................",
            ".....W..........",
            ".........C......",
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

    gift_estrella_papel: {
        anim: "glint",
        rows: [
            "................",
            ".......KK.......",
            "......KGGK......",
            "......KGWK......",
            ".....KGGYYK.....",
            ".KKKKKGWGGKKKKK.",
            "KWWWWGGGGGGYYOOK",
            ".KIGGGGGGGGYOOK.",
            "..KIGGGYGGYOOK..",
            "...KGGYYYYOOK...",
            "..KGGYOKKOYGGK..",
            "..KGYYK..KOYGK..",
            ".KYYOK....KOOYK.",
            ".KKKK......KKKK.",
            "................",
            "................"
        ],
        glint: [
            "................",
            "................",
            ".......W........",
            "................",
            "................",
            "................",
            "..W.............",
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

    gift_broche_luna: {
        anim: "glint",
        rows: [
            "................",
            "......KKKKK.....",
            "....KKHHWWHK....",
            "...KHHWCCK......",
            "..KHWCBKK.......",
            "..KWCBBK..KK....",
            ".KHWBBDK.KGGK...",
            ".KHWBDSKKGWGGK..",
            ".KHWBDSSKGGGGK..",
            ".KHWBBDSK.KK....",
            "..KWCBBDSKK.....",
            "..KHHBBDDSHHK...",
            "...KHHDDDHHHK...",
            "....KKFFFFKK....",
            "......KKKK......",
            "................"
        ],
        glint: [
            "................",
            "................",
            "................",
            "................",
            "................",
            "..........W.....",
            ".........WGW....",
            "..........W.....",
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

    gift_bufanda_tejida: {
        anim: "sway",
        rows: [
            "................",
            "..KKKKKKKKKKKK..",
            ".KRRRRRRRRRRRRK.",
            ".KRPWWPPPPWWPRK.",
            ".KPPPPPWWPPPPPK.",
            ".KAKKKKKKKKKKAK.",
            "..KKRPPPPPPRKK..",
            "..KRPPPRRPPPRK..",
            "..KPPPKKKKPPPK..",
            "..KPWWK..KWWPK..",
            "..KPPPK..KPPPK..",
            "..KAAAK..KAAAK..",
            "..KPPPK..KPPPK..",
            "..KIKIK..KIKIK..",
            "..KK.KK..KK.KK..",
            "................"
        ]
    },

    gift_termo_tibio: {
        anim: "pulse",
        rows: [
            "......KKKK......",
            ".....KGGGGK.....",
            ".....KYYYYK.....",
            "....KKKKKKKK....",
            "...KHHWWCCFFK...",
            "...KHHCCBBFFK...",
            "...KHHCCBBFFK...",
            "...KGGYYYYOOK...",
            "...KHHCCBBFFK...",
            "...KHHCCBBDFK...",
            "...KGGYYYYOOK...",
            "...KHHCCCCFFK...",
            "...KFFDDDDQFK...",
            "...KQQQQQQQFK...",
            "....KKKKKKKK....",
            "................"
        ]
    },

    gift_brujula_rota: {
        anim: "pulse",
        rows: [
            "......KKKK......",
            ".....KG..GK.....",
            "....KKYYYYKK....",
            "..KKGYWWWWYGKK..",
            ".KGYWWCCCCWWYGK.",
            ".KYWCCWPPWWCWYK.",
            ".KYWCCWPRPWCCYK.",
            ".KYWCCIGGIWCCYK.",
            ".KYWIIIBBIIWWYK.",
            ".KYWIIIBDIIWWYK.",
            ".KOYWWIIIIWWYOK.",
            "..KKOYWWWWYOKK..",
            "...KOOYYYYOOK...",
            "....KKUUUUUK....",
            "......KKKK......",
            "................"
        ]
    },

    gift_cinta_casette: {
        anim: "none",
        rows: [
            "................",
            "................",
            "..KKKKKKKKKKKK..",
            ".KZZZEEEEEEEZZK.",
            ".KZGGGGGGGGGGZK.",
            ".KZWWPPPPPPWWZK.",
            ".KZKKKKKKKKKKZK.",
            ".KZKHHKCCKHHKZK.",
            ".KZKQFKIIKFQKZK.",
            ".KZKKKKKKKKKKZK.",
            ".KZZZEEEEEEEZZK.",
            ".KZYYKYYYYKYYZK.",
            ".KZZZZKZZKZZZZK.",
            "..KKKKKKKKKKKK..",
            "................",
            "................"
        ]
    },

    gift_galleta_estrella: {
        anim: "float",
        rows: [
            "................",
            ".......KK.......",
            "......KXXK......",
            ".....KXWWXK.....",
            ".KKKKXWWWWXKKKK.",
            "KXXXWWWWWWWWXXXK",
            ".KXXWWRWWGWWXXK.",
            "..KXWWWWWWWWXK..",
            "..KXWWGWWCWWXK..",
            "..KXJJWWWWJJXK..",
            ".KXJJJKKKKJJJXK.",
            ".KJJJK....KJJJK.",
            ".KyyKK....KKyyK.",
            "..KK........KK..",
            "................",
            "................"
        ]
    },

    gift_dado_marfil: {
        anim: "float",
        rows: [
            "................",
            "................",
            "..KKKKKKKKKKKK..",
            ".KWWWWWWWWWWWWK.",
            ".KWWPPWWWWPPWWK.",
            ".KWWPPWWWWPPWWK.",
            ".KWWWWWIIWWWWWK.",
            ".KIIIIPPPPIIIIK.",
            ".KIIIIPPPPIIIIK.",
            ".KIIIIIXXIIIIIK.",
            ".KIIPPIIIIPPIIK.",
            ".KIIPPIIIIPPIIK.",
            ".KXXXXXXXXXXXXK.",
            "..KKKKKKKKKKKK..",
            "................",
            "................"
        ]
    },

    gift_frasco_luciernaga: {
        anim: "glint",
        rows: [
            "................",
            ".....KKKKKK.....",
            "....KJJXXJJKK...",
            "....KyyJJyyJK...",
            ".....KKKKKK.....",
            "...KKCCCCWWKK...",
            "..KCZSSSSSSZCK..",
            "..KCZSGGSSSZCK..",
            "..KCZSGWGSGZCK..",
            "..KCSSSSGGSSCK..",
            "..KCSSGWSGGSCK..",
            "..KCSSSSSSSSCK..",
            "...KCDDDDDDCK...",
            "...KKSSSSSSKK...",
            "....KKKKKKKK....",
            "................"
        ],
        glint: [
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "......G.........",
            ".......W........",
            "..........G.....",
            "......W.........",
            "................",
            "................",
            "................",
            "................",
            "................"
        ]
    },

    gift_pluma_zafiro: {
        anim: "sway",
        rows: [
            "..........KKKK..",
            "........KKCCWWK.",
            ".......KCBBBBWK.",
            "......KCBWWBBK..",
            ".....KCBBDDBBK..",
            "....KCBWDDBKK...",
            "...KCBBDDSSK....",
            "...KBBDDSKK.....",
            "..KBDDSSK.......",
            "..KYDSKK........",
            ".KGGYK..........",
            ".KGYOK..........",
            "KGOOK...........",
            "KKKK............",
            "................",
            "................"
        ]
    },

    gift_campanita_plata: {
        anim: "sway",
        rows: [
            "................",
            ".....KK..KK.....",
            "....KRRKKRRK....",
            ".....KPPPPK.....",
            "....KKHHHHKK....",
            "...KHHWWWWFFK...",
            "...KHWCCCCFFK...",
            "..KHHWCCCCFFQK..",
            "..KHHCCCCCCFQK..",
            "..KHHCCCCCCFQK..",
            ".KHHWWWWWWFFFQK.",
            ".KFFFFFFFFQQQQK.",
            "..KKKKKGGKKKKK..",
            "......KGYK......",
            ".......KK.......",
            "................"
        ]
    },

    gift_nota_doblada: {
        anim: "float",
        rows: [
            "................",
            "................",
            "..KKKKKKKKKKKK..",
            ".KWWWWWWWWWWWWK.",
            ".KWWIIIKKIIIWWK.",
            ".KIIWIKPPKIWIIK.",
            ".KIIWKRRRRKWIIK.",
            ".KIIIKPPPPKIIIK.",
            ".KIIXIKAAKIXIIK.",
            ".KIIXXKKKKXXIIK.",
            ".KIXIIIIIIIIXIK.",
            ".KXXXXXXXXXXXXK.",
            "..KKKKKKKKKKKK..",
            "................",
            "................",
            "................"
        ]
    },

    gift_peine_ambar: {
        anim: "glint",
        rows: [
            "................",
            "................",
            "..KKKKKKKKKKKK..",
            ".KGGYYYYYYYYOOK.",
            ".KGWGGGGGGYYOOK.",
            ".KYYYYYYYYYOOOK.",
            ".KOYKOYKOYKOYOK.",
            ".KOYKOYKOYKOYOK.",
            ".KOYKOYKOYKOYOK.",
            ".KOYKOYKOYKOYOK.",
            ".KOUKOUKOUKOUOK.",
            ".KUUKUUUKUUUKUK.",
            "..KK.KK.KK.KKK..",
            "................",
            "................",
            "................"
        ]
    },

    gift_llavero_nave: {
        anim: "float",
        rows: [
            "......KKKK......",
            ".....KH..HK.....",
            ".....KH..HK.....",
            "......KKKK......",
            ".......KK.......",
            "......KWWK......",
            ".....KWIWWK.....",
            "....KWWCCWWK....",
            "...KWWCBBWWWK...",
            "..KWWWCBBWWWWK..",
            ".KYYWWIBBWWYYK..",
            ".KKYIIQFFQIIYKK.",
            "..KKKQKBBKQKKK..",
            ".....KKCCKK.....",
            ".......KK.......",
            "................"
        ]
    },

    gift_canica_nebula: {
        anim: "glint",
        rows: [
            "................",
            ".....KKKKKK.....",
            "...KKSSNNVVKK...",
            "..KSSNVWWVVVSK..",
            "..KSNVWWVVCCSK..",
            ".KSNNVVCCCCBBSK.",
            ".KNVVCBGGGGCBSK.",
            ".KNVCBGWWWWGBSK.",
            ".KNVVCBGGGGCBSK.",
            ".KSSVVCCBBBDDSK.",
            "..KSSNNBBBDDSSK.",
            "..KKSSNDDDDSKK..",
            "...KKSSSSSSKK...",
            ".....KKKKKK.....",
            "................",
            "................"
        ],
        glint: [
            "................",
            "................",
            "................",
            "......W.........",
            ".....WCW........",
            "................",
            "................",
            ".......W........",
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

    gift_modulo_interceptor: {
        anim: "glint",
        rows: [
            "................",
            "..KK..KKKK..KK..",
            ".KGGKKYYYYKKGGK.",
            ".KGYZZQQQQZZYGK.",
            "KKYQZQKKKKQZQYKK",
            "KGYQZKAAAAKZQYGK",
            "KGYQZKAPPRKZQYGK",
            "KGYQZKPWRPKZQYGK",
            "KGYQZKAPPRKZQYGK",
            "KGYQZKAAAAKZQYGK",
            "KKYQZQKKKKQZQYKK",
            ".KOYQQYYYYQQYOK.",
            ".KOUKOOYYOOKOUK.",
            "..KK..KYYK..KK..",
            "......KKKK......",
            "................"
        ],
        glint: [
            "................",
            "................",
            "..W..........W..",
            "................",
            "................",
            "................",
            "........R.......",
            ".......WRW......",
            "........R.......",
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
