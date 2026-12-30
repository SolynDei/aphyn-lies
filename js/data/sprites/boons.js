// 16x16 High-Craft Pixel-Art Sprites for Boons, Synergies, Weapon Modules & Lunar Skills
// Single source shared across Boon Picker cards, Pause Menu, Build Codex & rich-text!
// 100% DOM-free.

export const BOON_SPRITES = {
    // =========================================================================
    // A. SAPHY FAMILY BOONS (8 current + 2 future pillars: oxido & chip)
    // =========================================================================
    boon_volt_rate: {
        anim: "glint",
        rows: [
            ".......KKKK.....",
            "......KBBWKK....",
            ".....KBBWWBK....",
            "....KBBWWBKK....",
            "...KBBWWBBK.....",
            "..KBBWWWWKKKKKK.",
            ".KBBBBWWWWWWWWK.",
            ".KKKKKKBWWBBBBK.",
            "......KBBWWBBK..",
            ".....KBBWWBKK...",
            "....KBBWWBK.....",
            "...KBBWBKK......",
            "..KBWWBK........",
            "..KBBBK.........",
            "...KKK..........",
            "................"
        ],
        glint: [
            ".........W......",
            "................",
            "................",
            "................",
            "................",
            "...........W....",
            "..........WCW...",
            "...........W....",
            "................",
            "................",
            "................",
            "................",
            "...W............",
            "................",
            "................",
            "................"
        ]
    },

    boon_volt_dmg: {
        anim: "pulse",
        rows: [
            "......KKKK......",
            ".....KGGGGK.....",
            "....KGYWWYGK....",
            "...KKKBBBBKKK...",
            "..KQQKBBBBKQQK..",
            "..KHBBWWWWBBHK..",
            "...KKKBBBBKKK...",
            "..KQQKBBBBKQQK..",
            "..KHBBWWWWBBHK..",
            "...KKKBBBBKKK...",
            "..KQQKSSSSKQQK..",
            "..KGGYYYYYYGGK..",
            "...KOOYYYYOOK...",
            "....KOOOOOOK....",
            ".....KKKKKK.....",
            "................"
        ],
        glint: [
            "......W.........",
            "................",
            "........W.......",
            "................",
            "................",
            ".......WCW......",
            "................",
            "................",
            "........W.......",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................"
        ]
    },

    boon_cryo_cd: {
        anim: "float",
        rows: [
            "..KKKKKKKKKKKK..",
            "..KHHWWWWWWFFK..",
            "...KCCWWWWCCK...",
            "...KCBWWWWBCK...",
            "....KCBBBBWK....",
            ".....KCBBWK.....",
            "......KCCK......",
            "......KWWK......",
            "......KCCK......",
            ".....KSDDSK.....",
            "....KSCBBCWK....",
            "...KSCBWWBCSK...",
            "...KSBBBBBBWK...",
            "..KHHWWWWWWFFK..",
            "..KKKKKKKKKKKK..",
            "................"
        ],
        glint: [
            "................",
            ".....W..........",
            "................",
            ".......W........",
            "................",
            "................",
            "................",
            ".......W........",
            "................",
            "................",
            "................",
            ".........W......",
            "................",
            "..........W.....",
            "................",
            "................"
        ]
    },

    boon_cryo_spd: {
        anim: "sway",
        rows: [
            "..........KKKK..",
            "........KKWWWWK.",
            "......KKWWCCCCK.",
            "....KKWWCCBBBBK.",
            "..KKWWCCBBWWWWK.",
            ".KWWCCBBBBCCSK..",
            ".KCCBBBBSSSKK...",
            "..KKSSBBCCSWWK..",
            "...KWWCCBBCCSSK.",
            "..KCCBBBBSSSKK..",
            ".KWWCCSSKKKK....",
            ".KCCSSKK........",
            "..KKKK..........",
            "................",
            "................",
            "................"
        ]
    },

    boon_rupt_hp: {
        anim: "pulse",
        rows: [
            "..KKKKKKKKKKKK..",
            ".KHHHHHHHHHHHHK.",
            ".KHWWGGGGGGWWHK.",
            ".KHGGYYYYYYGGHK.",
            ".KHGGOOOOOOGGHK.",
            ".KFHGYWWWWYGHFK.",
            ".KFHGYWPPWYGHFK.",
            ".KFHGYPPPPYGHFK.",
            ".KFHGYWPPWYGHFK.",
            "..KFHGYWWYGHFK..",
            "..KQFGOOOOGFQK..",
            "...KQFGGGGFQK...",
            "....KQFYYFQK....",
            ".....KQFFQK.....",
            "......KKKK......",
            "................"
        ]
    },

    boon_rupt_skill: {
        anim: "pulse",
        rows: [
            "......KKKK......",
            "....KKGGGGKK....",
            "..KKQQOYYOQQKK..",
            ".KQQHYOWWOYHQQK.",
            ".KQHPOGWWGOPHQK.",
            "KQQPPWWWWWWPPQQK",
            "KGYYWWRGGRWWYYGK",
            "KGYOOWPWWPWOOYGK",
            ".KQHOPWWWWPOHQK.",
            ".KQQHOPYYPOHQQK.",
            "..KKQOOYYOOQKK..",
            "....KQQOOQQK....",
            ".....KGGGGK.....",
            "......KYYK......",
            ".......KK.......",
            "................"
        ]
    },

    boon_time_crit: {
        anim: "glint",
        rows: [
            "......KKKK......",
            "......KGGK......",
            "...KK.KYYK.KK...",
            "..KGGKKOOKKGGK..",
            ".KGYK.KWWK.KYGK.",
            ".KYK..KPPK..KYK.",
            "KGGK.KPRRPK.KGGK",
            "KYYWWPRWWRPWYYGK",
            "KYYWWPRWWRPWYYGK",
            "KGGK.KPRRPK.KGGK",
            ".KYK..KPPK..KYK.",
            ".KGYK.KWWK.KYGK.",
            "..KGGKKOOKKGGK..",
            "...KK.KYYK.KK...",
            "......KGGK......",
            "......KKKK......"
        ],
        glint: [
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            ".......WW.......",
            ".......WW.......",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................"
        ]
    },

    boon_time_echo: {
        anim: "float",
        rows: [
            "....KKKKKKKK....",
            "....KGGYYGGK....",
            "..KKKOOYYOOKKK..",
            ".KGYWWWWWWWYGK..",
            "KGYWIIIIKIIWYGCK",
            "KGYWIIIIKIIWYGCK",
            "KGYWIIIIKIIWYGCK",
            "KGYWIIIIKKKWYGCK",
            "KGYWIIIIIKIIYGCK",
            "KGYWIIIIIIKIYGCK",
            ".KGYWIIIIIWYGCK.",
            "..KGYWWWWWYGCK..",
            "...KKOOOOOOKK...",
            ".....KKKKKK.....",
            "................",
            "................"
        ]
    },

    boon_oxido: {
        anim: "pulse",
        rows: [
            ".....KK..KK.....",
            "....KOYKKYOK....",
            ".KK.KOyOOyOK.KK.",
            "KOYKKOOYYOOKKYOK",
            "KOyOOGPWWPGOOyOK",
            ".KOOyPGRRGPyOOK.",
            "KKOOGPRWWGPOOGKK",
            "KyyOGRWWWWGOOyyK",
            "KyyOGRWPPWGOOyyK",
            "KKOOGPRWWGPOOGKK",
            ".KOOyPGRRGPyOOK.",
            "KOYKKOOYYOOKKYOK",
            "KUyK.KUyyUK.KyUK",
            ".KK..KUyyUK..KK.",
            ".....KK..KK.....",
            "................"
        ]
    },

    boon_chip: {
        anim: "glint",
        rows: [
            "................",
            "..K..K..K..K....",
            ".KKKKKKKKKKKKK..",
            ".KQQQFFFFFQQQK..",
            ".KQFMMMMMMMMFQK.",
            ".KQFMLWWWWLMFQK.",
            ".KQFMLWGGWLMFQK.",
            ".KQFMLWGGWLMFQK.",
            ".KQFMLWWWWLMFQK.",
            ".KQFMMMMMMMMFQK.",
            ".KQQQFFFFFQQQK..",
            ".KKKKKKKKKKKKK..",
            "..K..K..K..K....",
            "................",
            "................",
            "................"
        ]
    },

    // =========================================================================
    // B. SYNERGY / DUO BOONS (6 current golden dual-element emblems)
    // =========================================================================
    boon_syn_storm: {
        anim: "glint",
        rows: [
            "......KKKK......",
            "....KKWWWWKK....",
            "...KWWCCCCWWK...",
            "..KWCCBBBBCCWK..",
            ".KGGCCCCCCCCGGK.",
            ".KGYWBBWWBBWYGK.",
            "..KKGBBWWBBGKK..",
            "....KBBWWBBK....",
            "...KGGWWWWGGK...",
            "..KGYWBWWBWYGK..",
            "...KKKBBBBKKK...",
            ".....KCCWWK.....",
            "....KCCWWK......",
            "...KCCBK........",
            "...KKKK.........",
            "................"
        ]
    },

    boon_syn_breaker: {
        anim: "pulse",
        rows: [
            "...KKKKKKKKKK...",
            "..KGGGGWWGGGGK..",
            "..KGYHHWWBBYGK..",
            "..KGYHHWWBBYGK..",
            "..KQQHHOOBBQQK..",
            "...KKKKKKKKKK...",
            ".....KOOYYK..K..",
            ".....KYYGGK.KWK.",
            ".....KOOYYKKCBK.",
            ".....KYYGGK.KWK.",
            ".....KOOYYK..K..",
            ".....KYYGGK.....",
            ".....KUUOOK.....",
            "....KGGGGGGK....",
            ".....KKKKKK.....",
            "................"
        ]
    },

    boon_syn_glacier: {
        anim: "pulse",
        rows: [
            "..KKKKKKKKKKKK..",
            ".KGGWWWWWWWWGGK.",
            ".KGYCCBBBBCCYGK.",
            ".KGYCBWWWWBCYGK.",
            ".KGYCBWWWWBCYGK.",
            ".KGYCCBBBBCCYGK.",
            ".KOYDDSSSSDDYOK.",
            ".KOYDDSSSSDDYOK.",
            "..KOYDSSSSDYOK..",
            "..KOYDDDDDDYOK..",
            "...KOYDCCDYOK...",
            "....KOYCCYOK....",
            ".....KOGGOK.....",
            "......KYYK......",
            ".......KK.......",
            "................"
        ]
    },

    boon_syn_paradox: {
        anim: "glint",
        rows: [
            ".....KKKKKKK....",
            "...KKGGGGWWK....",
            "..KGYWWGWWBK....",
            ".KGYWIIGBWWBK...",
            ".KYWIIIKBWWKK...",
            "KGYWIIIKBWWWWKK.",
            "KGYWIIIKKBWWBBK.",
            "KGYWIIIIKBBWWBK.",
            "KGYWIIIGKBBWBKK.",
            ".KYWIIIGKBBWK...",
            ".KGYWWGGKBWK....",
            "..KGYGGKKBWK....",
            "...KKOOKKBK.....",
            ".....KKKKKK.....",
            "................",
            "................"
        ]
    },

    boon_syn_overclock: {
        anim: "glint",
        rows: [
            ".....KK..KK.....",
            "....KCCKKCCK....",
            ".KK.KCBSSBCK.KK.",
            "KCCKKSSGGSSKKCCK",
            "KCBSKSHWWHKSKBCK",
            ".KSSKHWKKWHKSSK.",
            "KKSSSHWKKWHSSSKK",
            "KCBSSHWGGGHSBCKK",
            "KCBSSHWWWWHSBCKK",
            "KKSSSHWWWWHSKSKK",
            ".KSSKHWWWWKHSSK.",
            "KCCKKSSGGSSKKCCK",
            "KSBK.KSBBSK.KBSK",
            ".KK..KSBBSK..KK.",
            ".....KK..KK.....",
            "................"
        ]
    },

    boon_syn_eclipse: {
        anim: "pulse",
        rows: [
            "......KKKK......",
            "....KKGGGGKK....",
            "...KGYYPPYYGK...",
            "..KGYPZZZZPYGK..",
            ".KGYPZZZZZZPYGK.",
            ".KGYPZZZZZZPYGK.",
            "KGYPPZZGGZZPPYGK",
            "KGYPPZZWWZZPPYGK",
            ".KGYPZZZZZZPYGK.",
            ".KGYPZZZZZZPYGK.",
            "..KGYPZZZZPYGK..",
            "...KGYYPPYYGK...",
            "....KKGGGGKK....",
            "......KKKK......",
            "................",
            "................"
        ]
    },

    // =========================================================================
    // C. WEAPON MODULES / HAMMER (7 distinct mechanical pieces)
    // =========================================================================
    mod_pulse: {
        anim: "pulse",
        rows: [
            "................",
            "................",
            "................",
            "..KKKKKKKKKKKKK.",
            ".KWWIIIIIIIGGGWK",
            "KWIQQCBBCCQGGGGK",
            "KIIQBBWWBBQKKKK.",
            "KHHQQCCCCQQK....",
            ".KKKKKQQQQKK....",
            "...KZZK.KOOYK...",
            "..KZEZK..KKKK...",
            "..KZZK..........",
            "..KYYK..........",
            "...KK...........",
            "................",
            "................"
        ]
    },

    mod_shotgun: {
        anim: "pulse",
        rows: [
            "................",
            "................",
            ".KKKKKKKKKKKKKK.",
            "KHHWWWWWWWWFFGGK",
            "KFFQQQQQQQQQQYYK",
            "KPPPPPPHHFFFFFFK",
            "KAAAAAAGGYYYYGGK",
            ".KKKKKKJJyKKKKK.",
            "..KJJyyXXK......",
            "..KyyJJXXK......",
            "..KkkKKKK.......",
            "................",
            "................",
            "................",
            "................",
            "................"
        ]
    },

    mod_lance: {
        anim: "sway",
        rows: [
            ".......KK.......",
            "......KPPK......",
            "..KK.KPWWPK.KK..",
            ".KRRKKPRRPKKRRK.",
            ".KPPPKPGGPKPPPK.",
            "..KPPKGGGGKPPK..",
            "...KKKYYYYKKK...",
            ".....KOOOOOK....",
            "......KYYK......",
            "......KOGK......",
            "......KYYK......",
            "......KOGK......",
            "......KYYK......",
            "......KOUK......",
            "......KKKK......",
            "................"
        ]
    },

    mod_katana: {
        anim: "glint",
        rows: [
            "............KK..",
            "...........KWWK.",
            "..........KWHWK.",
            ".........KWHWK..",
            "........KWHWK...",
            ".......KWHWK....",
            "......KWHWK.....",
            ".....KWHWK......",
            "...KKYGGYKK.....",
            "...KGOYYOGK.....",
            "..KZZKKKKKK.....",
            ".KZEZK..........",
            ".KZZK...........",
            "KGGK............",
            ".KK.............",
            "................"
        ]
    },

    mod_pod: {
        anim: "float",
        rows: [
            "................",
            "......KKKK......",
            "....KKWWWWKK....",
            "...KWWIIIIWWK...",
            "..KWWIQZZQIWWK..",
            "..KWIZCBBZQIWK..",
            "..KWIZBWWBZIWK..",
            "..KWIZCBBZQIWK..",
            "..KGGQQZZQQGGK..",
            "...KOOYYYYOOK...",
            "....KKQFFQKK....",
            ".....KC..CK.....",
            "....KCC..CCK....",
            ".....KK..KK.....",
            "................",
            "................"
        ]
    },

    mod_saphyros: {
        anim: "glint",
        rows: [
            "................",
            ".....KKKKKK.....",
            "....KGGYBBGK....",
            ".KKKKKKKKKKKKKK.",
            "KWWIIIIIZBBWWWWK",
            "KIIZZZZZBBBCCCCK",
            "KGGYYYYYOQQQQGGK",
            ".KKKKKQQQQKKKKK.",
            "..KXXK.KQQK.....",
            "..KJJKK.KK......",
            "...KKKK.........",
            "................",
            "................",
            "................",
            "................",
            "................"
        ]
    },

    mod_scarf: {
        anim: "sway",
        rows: [
            "................",
            "..KKKKKKKKKKKK..",
            ".KRRRRRRRRRRRRK.",
            ".KRPGGYYYYGGPRK.",
            ".KPPPPPWWPPPPPK.",
            ".KAKKKKKKKKKKAK.",
            "..KKRPPPPPPRKK..",
            "..KRPPPRRPPPRK..",
            "..KPPPKKKKPPPK..",
            "..KGGYK..KYGGK..",
            "..KPPPK..KPPPK..",
            "..KAAAK..KAAAK..",
            "..KPPPK..KPPPK..",
            "..KGGYK..KYGGK..",
            "..KK.KK..KK.KK..",
            "................"
        ]
    },

    // =========================================================================
    // D. LUNAR SKILL MODS (7 crescent-framed skill emblems)
    // =========================================================================
    lun_dash: {
        anim: "float",
        rows: [
            "................",
            "................",
            "..KKKK...KKKK...",
            "..KWWKK..KCCKK..",
            "...KWWKK..KCCKK.",
            ".KKKBWWKK..KBBKK",
            "KWWCCWWWK.KCBWWK",
            "KCCCCCCWK.KCBWWK",
            "KBBBBBBWK.KCBWWK",
            ".KKKBWWKK..KBBKK",
            "...KWWKK..KCCKK.",
            "..KWWKK..KCCKK..",
            "..KKKK...KKKK...",
            "................",
            "................",
            "................"
        ]
    },

    lun_railgun: {
        anim: "glint",
        rows: [
            "................",
            "................",
            ".KKKKKK.........",
            "KQQHHFFKKKKK....",
            "KHHWWCCQQQFFK...",
            "KSSBBWWWWWWWWKK.",
            "KWWCCCCCCCCWWWWK",
            "KWWWWWWWWWWWWWWK",
            "KWWCCCCCCCCWWWWK",
            "KSSBBWWWWWWWWKK.",
            "KHHWWCCQQQFFK...",
            "KQQHHFFKKKKK....",
            ".KKKKKK.........",
            "................",
            "................",
            "................"
        ]
    },

    lun_shield: {
        anim: "pulse",
        rows: [
            "................",
            "...KKKKKKKKKK...",
            "..KCCWWWWWWCCK..",
            ".KCBWBBBBBBWBCK.",
            ".KCBWBBWWBBWBCK.",
            ".KCBWBWWWWBWBCK.",
            ".KCBWBWWWWBWBCK.",
            ".KCBWBBWWBBWBCK.",
            "..KCBBSSSSBBCK..",
            "...KCBBBBBBCK...",
            "....KCCBBCCK....",
            ".....KCCCCK.....",
            "......KWWK......",
            ".......KK.......",
            "................",
            "................"
        ]
    },

    lun_flare: {
        anim: "glint",
        rows: [
            ".......KK.......",
            "......KGGK......",
            "..KK..KWWK..KK..",
            ".KGGK.KCCK.KGGK.",
            "..KKKWWWWWWKKK..",
            "...KWCGGGGCWK...",
            "KKKWCGGWWGGCWKKK",
            "KWWWCGGWWGGCWCCK",
            "KKKWCGGWWGGCWKKK",
            "...KWCGGGGCWK...",
            "..KKKWWWWWWKKK..",
            ".KGGK.KCCK.KGGK.",
            "..KK..KWWK..KK..",
            "......KGGK......",
            ".......KK.......",
            "................"
        ]
    },

    lun_greatsword: {
        anim: "glint",
        rows: [
            ".............KK.",
            "............KWWK",
            "...........KWCWK",
            "..........KWCWK.",
            ".........KWCWK..",
            "........KWCWK...",
            ".......KWCWK....",
            "......KWCWK.....",
            "..KKKKWWCKK.....",
            "..KGGGGGGK......",
            "...KOOYOK.......",
            "..KCCWK.........",
            ".KBBWK..........",
            ".KWWK...........",
            "..KK............",
            "................"
        ]
    },

    lun_emp: {
        anim: "pulse",
        rows: [
            "......KKKK......",
            "....KKCCCCKK....",
            "..KKBSWWWWBKK...",
            ".KBWK.KBBK.KWBK.",
            "KCWK..KWWK..KWCK",
            "KBWKK.KGGK.KKWBK",
            "KCBWKKKWWKKKWBCK",
            "KCBWKWWWWWWKWBCK",
            "KBWKKKQQQQKKKWBK",
            "KCWK..KFFK..KWCK",
            ".KBWK.KHHK.KWBK.",
            "..KKBSKQQKSBKK..",
            "....KKKQQKKK....",
            ".....KHHHHK.....",
            "......KKKK......",
            "................"
        ]
    },

    lun_chrono: {
        anim: "float",
        rows: [
            "......KKKK......",
            ".....KHWWGK.....",
            ".....KKGGKK.....",
            "...KKKKKKKKKK...",
            "..KHHWWCCWWHHK..",
            ".KHWSBBBBBBWSHK.",
            ".KWSSBBKGBBSSWK.",
            ".KWSSBBKGBBSSWK.",
            ".KWSSBBKKWWSSWK.",
            ".KWSSBBBSBBSSWK.",
            ".KHWSSBBBBWSHK..",
            "..KHHWWCCWWHHK..",
            "...KKQHHHHQKK...",
            ".....KKKKKK.....",
            "................",
            "................"
        ]
    },

    // =========================================================================
    // E. NIVEL 3 — 12 NEW FAMILY ROLE BOONS (5 Families x 4 Roles = 20 total)
    // =========================================================================
    boon_volt_skill: {
        anim: "pulse",
        rows: [
            "................",
            "......KKKK......",
            "....KKCCCCKK....",
            "...KCBWWWWBCK...",
            "..KCBWKWWKWBCK..",
            ".KCBWWKBBKWWBCK.",
            ".KCBWKWWWWKWBCK.",
            ".KCBKKBWWBKKBCK.",
            "..KCBWBWWBWBCK..",
            "...KCBBWWBBCK...",
            "....KCBWWBCK....",
            ".....KCBBCK.....",
            "......KWWK......",
            ".......KK.......",
            "................",
            "................"
        ]
    },

    boon_volt_dash: {
        anim: "glint",
        rows: [
            "................",
            "........KKKK....",
            ".......KBBWK....",
            "..KKKKKBBWWK....",
            ".KCCWWBBWBKK....",
            "KWWBBBBWWKK.....",
            "KCCWWWWWWBBBBK..",
            "KBBBBBBBBWWCCK..",
            ".KKKKKBBWWBBK...",
            ".....KBBWWKK....",
            "....KBBWBK......",
            "...KBBWK........",
            "...KKKK.........",
            "................",
            "................",
            "................"
        ]
    },

    boon_cryo_atk: {
        anim: "glint",
        rows: [
            ".............KK.",
            "............KWWK",
            "...........KWCWK",
            "..........KWCBWK",
            ".........KWCBWK.",
            "........KWCBWK..",
            ".......KWCBWK...",
            "......KWCBWK....",
            "..KK.KWCBWK.....",
            ".KCCKWCBWK......",
            "..KKKCSWK.......",
            "...KSSWWK.......",
            "..KCCKKK........",
            ".KWWK...........",
            ".KKK............",
            "................"
        ]
    },

    boon_cryo_dash: {
        anim: "float",
        rows: [
            "................",
            ".......KK...KK..",
            "..KK..KCCK.KWWK.",
            ".KWWK.KCBKKCBWK.",
            "KCCWWKKBBBBWWCK.",
            "KBBBBCCWWWWBBCK.",
            "KSSSSBBCCCCSSWK.",
            ".KKKSSBBBBSSKK..",
            "...KWWCCWWCCK...",
            "..KCCKKKSSKKK...",
            ".KWWK..KCCK.....",
            "..KK....KK......",
            "................",
            "................",
            "................",
            "................"
        ]
    },

    boon_rupt_atk: {
        anim: "pulse",
        rows: [
            "................",
            "..KKKKKKKKKKKK..",
            ".KHHHHHHHHHHHHK.",
            ".KHHQQWWWWQQHHK.",
            ".KQQGGYYYYGGQQK.",
            ".KQQGOYYYYOGQQK.",
            "..KKKKKYYKKKKK..",
            ".....KOOOOOK....",
            ".....KYYYYYK....",
            ".....KOOYYOK....",
            "..KK.KYYYYYK.KK.",
            ".KGGKKOUUUOKKGGK",
            "KGYGKKGGGGGGKGYK",
            ".KK..KKKKKKKKKK.",
            "................",
            "................"
        ]
    },

    boon_rupt_dash: {
        anim: "pulse",
        rows: [
            "................",
            ".....KKKKKK.....",
            "...KKGGGGGGKK...",
            "..KGYOYYYYOOGK..",
            ".KGYOYWWWWYOGK..",
            "KQQOOYGGGGYOOGGK",
            "KHHQOYGWWGYOYYGK",
            "KFFQOYGWWGYOOYGK",
            "KQQOOYGGGGYOOQGK",
            ".KGYOYWWWWYOQGK.",
            "..KGYOYYYYOOQGK.",
            "...KKOOOOOOQQK..",
            ".....KKKKKKKK...",
            "................",
            "................",
            "................"
        ]
    },

    boon_time_skill: {
        anim: "sway",
        rows: [
            "......KKKK......",
            ".....KGGGGK.....",
            ".....KOOOOOK....",
            "......KYYK......",
            "......KGGK......",
            "......KYYK......",
            "......KGGK......",
            ".....KKYYKK.....",
            "...KKGWWWWGKK...",
            "..KGYWCCWWWYGK..",
            "..KGYWCKKWWYGK..",
            "..KGYWCKWWWYGK..",
            "...KKGWWWWGKK...",
            ".....KGGGGK.....",
            "......KKKK......",
            "................"
        ]
    },

    boon_time_dash: {
        anim: "float",
        rows: [
            "................",
            "...KKKK..KKKK...",
            "..KGGKK..KCCKK..",
            "...KGGKK..KCCKK.",
            ".KKKYGGKK..KBBKK",
            "KGGYYGGGK.KCBWWK",
            "KWWWWWWGK.KCBWWK",
            "KYYYYYYGK.KCBWWK",
            ".KKKYGGKK..KBBKK",
            "...KGGKK..KCCKK.",
            "..KGGKK..KCCKK..",
            "...KKKK..KKKK...",
            "................",
            "................",
            "................",
            "................"
        ]
    },

    boon_oxido_atk: {
        anim: "glint",
        rows: [
            ".............KK.",
            "............KOOK",
            "...........KOYK.",
            "..........KOyOK.",
            ".........KOyOK..",
            "........KOPOK...",
            ".......KOyOK....",
            "......KOGOK.....",
            "..KK.KOPOK......",
            ".KOOyKOyOK......",
            "..KKKUyOK.......",
            "...KUUOOK.......",
            "..KOPPKK........",
            ".KyyK...........",
            ".KKK............",
            "................"
        ]
    },

    boon_oxido_skill: {
        anim: "float",
        rows: [
            "................",
            "....KKKKKKKK....",
            "..KKOOOOOOOOOK..",
            ".KOOYYYYYYyyOOK.",
            ".KOYyPWWPyGOyOK.",
            "KOyOPGGGGPOOyOOK",
            "KOyOORWWROOyOyOK",
            ".KOOyPGGPyOOyOK.",
            ".KUUOyPPyOyyUUK.",
            "..KKKOOOOOyKKK..",
            "....KUU..UU.....",
            "...KPOOK.KyyK...",
            "...KyyK...KK....",
            "....KK..........",
            "................",
            "................"
        ]
    },

    boon_oxido_dash: {
        anim: "float",
        rows: [
            "................",
            "..KKKK...KKKK...",
            "..KOOOK..KPPKK..",
            "...KOyKK..KPPKK.",
            ".KKKOYOKK..KOOOK",
            "KOOOOyOGK.KPyOOK",
            "KGGYYYYGK.KPyWWK",
            "KOOyyyOGK.KPyOOK",
            ".KKKOYOKK..KOOOK",
            "...KOyKK..KPPKK.",
            "..KOOOK..KPPKK..",
            "..KKKK...KKKK...",
            "................",
            "................",
            "................",
            "................"
        ]
    },

    boon_oxido_amp: {
        anim: "pulse",
        rows: [
            ".....KKKKKK.....",
            "....KGGGGGGK....",
            "....KOOOOOOK....",
            ".....KYYYYK.....",
            "....KOOYYOOK....",
            "...KOOyyyyOOK...",
            "..KOOyPPPOyOOK..",
            ".KOOyPGRRGPyOOK.",
            ".KOOyPRWWGPyOOK.",
            ".KOOyPGRRGPyOOK.",
            "..KOOyPPPPyOOK..",
            "..KUUyOOOOyUUK..",
            "...KUUyyyyUUK...",
            "....KKKKKKKK....",
            "................",
            "................"
        ]
    },

    // =========================================================================
    // F. NIVEL 3 — 5 NEW DÚO SYNERGY EMBLEMS (10 active Dúos total)
    // =========================================================================
    boon_syn_acid_spark: {
        anim: "glint",
        rows: [
            ".......KKKK.....",
            "......KBBWWK....",
            ".....KBBWWBK....",
            "....KBBWWBKK....",
            "...KOOYYYYOOK...",
            "..KBBWWWWGOOOK..",
            ".KOOYBBWPPPOOYK.",
            ".KOOYBBWRRGPOYK.",
            "..KKOOBBWWPOOK..",
            ".....KBBWPOKK...",
            "....KBBWPOOK....",
            "...KBBWPKK......",
            "..KOOYBK........",
            "..KUUOK.........",
            "...KKK..........",
            "................"
        ]
    },

    boon_syn_dry_rust: {
        anim: "pulse",
        rows: [
            ".....KK..KK.....",
            "....KCCKKOOK....",
            ".KK.KCBSKOyK.KK.",
            "KCCKKSSOKOOYKOOK",
            "KCBSKSOWWPOOyOOK",
            ".KSSKHWPPGPyyOK.",
            "KKSSKHWGRWGyyOKK",
            "KCBSKSWPRWGOOyOK",
            "KCBSKSOPPGPOOyOK",
            "KKSSKSSOOYOOOKKK",
            ".KSSKCSOOyOOKK..",
            "KCCKKSSKOOYKKOOK",
            "KSBK.KSK.KyUKyUK",
            ".KK..KKK..KKKK..",
            "................",
            "................"
        ]
    },

    boon_syn_second_fall: {
        anim: "float",
        rows: [
            "...KKKKKKKKKK...",
            "..KGGGGGGWWGGK..",
            "..KGYOOKWWYOGK..",
            "..KGYOKWYYOGGK..",
            "...KKKKWKKKKK...",
            "................",
            "..KKKKKKKKKKKK..",
            ".KCCWWWWWWCCBBK.",
            ".KCBSSSSSSBBSSK.",
            "..KKKKKGGKKKKK..",
            "....KGYWWYGK....",
            "...KGYOOOYOGK...",
            "...KOOYYYYOOK...",
            "....KKKKKKKK....",
            "................",
            "................"
        ]
    },

    boon_syn_ochre_shard: {
        anim: "pulse",
        rows: [
            ".......KK.......",
            "..KK..KGGK..KK..",
            ".KOYK.KYYK.KyOK.",
            "..KKKOOOOOOKKK..",
            "...KOGPPPPGOOK..",
            "..KOGPRWWPGyyOK.",
            "KKYGPRWWWWPGyyKK",
            "KGGYPRWWWWPGyyGK",
            "..KOGPRWWPGyyOK.",
            "...KOGPPPPGOOK..",
            "..KKKOOOOOOKKK..",
            ".KOYK.KYYK.KyOK.",
            "..KK..KUUK..KK..",
            ".......KK.......",
            "................",
            "................"
        ]
    },

    boon_syn_rust_echo: {
        anim: "glint",
        rows: [
            "....KKKKKKKK....",
            "....KGGYYGGK....",
            "..KKKOOYYOOKKK..",
            ".KGYWWWWWWWYGK..",
            "KGYWOOKKKKOWYOK.",
            "KGYWOOyPPyOWYOK.",
            "KGYWOOPGGPOWYOK.",
            "KGYWOOPWWPOWYOK.",
            "KGYWOOPGGPOWYOK.",
            "KGYWOOyPPyOWYOK.",
            ".KGYWWWWWWWYGK..",
            "..KGYOOOOOYGK...",
            "...KKUUUUUKK....",
            ".....KKKKKK.....",
            "................",
            "................"
        ]
    },

    // =========================================================================
    // G. NIVEL 3 — 8 DISTINCT STACKABLE IMPACT CHIPS
    // =========================================================================
    chip_micro_missile: {
        anim: "float",
        rows: [
            "................",
            "..........KKKK..",
            ".........KPPWWK.",
            "........KPPRWWK.",
            "......KKQQHHWWK.",
            ".....KHHWWQQQQK.",
            "....KHHWWWWGGK..",
            "...KQQHHWWYYK...",
            "..KGGKQQHHKK....",
            ".KGWWK.KK.......",
            ".KGGKK..........",
            "..KKK...........",
            "................",
            "................",
            "................",
            "................"
        ]
    },

    chip_brass_coil: {
        anim: "glint",
        rows: [
            "......KKKK......",
            ".....KGGGGK.....",
            "....KOYWWYOK....",
            "...KKKBBBBKKK...",
            "..KOOYBBBBYOOK..",
            "..KGGYWWWWYGGK..",
            "...KKKBBBBKKK...",
            "..KOOYBBBBYOOK..",
            "..KGGYWWWWYGGK..",
            "...KKKBBBBKKK...",
            "..KOOYSSSSYOOK..",
            "..KYYYYYYYYYYK..",
            "...KOOYYYYOOK...",
            "....KKKKKKKK....",
            "................",
            "................"
        ]
    },

    chip_rust_edge: {
        anim: "sway",
        rows: [
            ".............KK.",
            "............KHHK",
            "...........KHWWK",
            "..........KHOOWK",
            ".........KHOyOK.",
            "........KHPOOK..",
            ".......KHWWOK...",
            "......KHOyOK....",
            "...KKYHOOGK.....",
            "...KOOYYYYK.....",
            "..KUUOOKKK......",
            ".KyyKK..........",
            ".KUUyK..........",
            "KOOOK...........",
            ".KKK............",
            "................"
        ]
    },

    chip_siphon: {
        anim: "heartbeat",
        rows: [
            "................",
            "..KKKK....KKKK..",
            ".KMMMMK..KMMMMK.",
            "KMMWWMMKKMMWWMMK",
            "KMMWMMMMMMMMWMMK",
            "KMLLLLLLLLLLLLMK",
            ".KMLWWWWWWWWLMK.",
            ".KMLLWGGGGWLLMK.",
            "..KMLLWWWWLLMK..",
            "...KMLMMMMLLK...",
            "....KLLLLLLK....",
            ".....KTTTTK.....",
            "......KLLK......",
            ".......KK.......",
            "................",
            "................"
        ]
    },

    chip_final_burst: {
        anim: "pulse",
        rows: [
            ".......KK.......",
            "..KK..KPPK..KK..",
            ".KRRK.KWWK.KRRK.",
            "..KKKWWWWWWKKK..",
            "...KWPRGGPPWK...",
            "..KWPRGWWGPRWK..",
            "KKWPRGWWWWGPRWKK",
            "KWWPRGWWWWGPRWWK",
            "..KWPRGWWGPRWK..",
            "...KWPRGGPPWK...",
            "..KKKWWWWWWKKK..",
            ".KRRK.KWWK.KRRK.",
            "..KK..KPPK..KK..",
            ".......KK.......",
            "................",
            "................"
        ]
    },

    chip_red_lens: {
        anim: "glint",
        rows: [
            "................",
            ".....KKKKKK.....",
            "...KKGGGGGGKK...",
            "..KGYPPPPPPYGK..",
            ".KGYPPRRRWPPYGK.",
            "KGYPPRWWWWPPPYGK",
            "KGYPPRWWWWPPPYGK",
            "KGYPPPPPPWPPPYGK",
            "KGYPPRRRRWPPPYGK",
            ".KGYPPAAAAPPYGK.",
            "..KGYPPPPPPYGK..",
            "...KKOOOOOOKK...",
            ".....KKKKKK.....",
            "................",
            "................",
            "................"
        ]
    },

    chip_spring: {
        anim: "float",
        rows: [
            "................",
            "...KKKKKKKKKK...",
            "..KHHHHHHHHHHK..",
            "..KQQFFFFFFQQK..",
            "...KKHHHHHHKK...",
            "....KQQFFQQK....",
            "...KHHHHHHHHK...",
            "..KQQFFFFFFQQK..",
            "...KKHHHHHHKK...",
            "....KQQFFQQK....",
            "...KHHHHHHHHK...",
            "..KQQFFFFFFQQK..",
            "..KHHHHHHHHHHK..",
            "...KKKKKKKKKK...",
            "................",
            "................"
        ]
    },

    chip_short_clock: {
        anim: "glint",
        rows: [
            ".....KKKKKK.....",
            "....KCCWWCCK....",
            ".....KKCCKK.....",
            "...KKKKKKKKKK...",
            "..KCCWWWWWWCCK..",
            ".KCWSBBBBBBWSCK.",
            ".KWSSBBKWBBSSWK.",
            ".KWSSBBKWBBSSWK.",
            ".KWSSBBKKWWSSWK.",
            ".KWSSBBBSBBSSWK.",
            ".KCWSSBBBBWSCK..",
            "..KCCWWWWWWCCK..",
            "...KKSSSSSSKK...",
            ".....KKKKKK.....",
            "................",
            "................"
        ]
    },

    // =========================================================================
    // H. NIVEL 5A — 12 NEW FAMILY BOONS (Enlace, Estampido, Bruma)
    // =========================================================================
    boon_enlace_atk: {
        anim: "pulse",
        rows: [
            "................",
            "..KKKKK..KKKKK..",
            ".KVVVVVK.KPPPPK.",
            ".KVWWKVKKKPKWWK.",
            ".KVWKKVVVVKKPWK.",
            ".KVWKVVWWVVKPWK.",
            ".KVVVKPPPPKPVVK.",
            "..KKKKVVVVKKKK..",
            "..KPPKWWWWKPPK..",
            ".KPWPKKKKKKWPWK.",
            ".KPWKKVVVVKWPWK.",
            ".KPWWKVVVVKWWPK.",
            "..KPPKKKKKKPPK..",
            "...KKKKKKKKKK...",
            "................",
            "................"
        ]
    },
    boon_enlace_skill: {
        anim: "glint",
        rows: [
            "......KKKK......",
            "....KKVVVVKK....",
            "...KVWWWWWWVK...",
            "..KVWKPPPPKWVK..",
            ".KVWKPWWWWPKWVK.",
            ".KVKPPWGGWPPKVK.",
            "KVVKPWGGGGWPKVVK",
            "KWWKPWGGGGWPKWWK",
            ".KVKPPWGGWPPKVK.",
            ".KVWKPWWWWPKWVK.",
            "..KVWKPPPPKWVK..",
            "...KVWWWWWWVK...",
            "....KKVVVVKK....",
            "......KKKK......",
            "................",
            "................"
        ]
    },
    boon_enlace_dash: {
        anim: "float",
        rows: [
            "................",
            "..KKKK...KKKK...",
            "..KVVKK..KPPKK..",
            "...KVVKK..KPPKK.",
            ".KKKVVVKK..KVVKK",
            "KVVWWVVVK.KPVWWK",
            "KWWWWWWVK.KPVWWK",
            "KPPPPPPVK.KPVWWK",
            ".KKKVVVKK..KVVKK",
            "...KVVKK..KPPKK.",
            "..KVVKK..KPPKK..",
            "..KKKK...KKKK...",
            "................",
            "................",
            "................",
            "................"
        ]
    },
    boon_enlace_amp: {
        anim: "pulse",
        rows: [
            "......KKKK......",
            "...KKKVVVVKKK...",
            "..KVVWWWWWWVVK..",
            ".KVVWPPGGPPWVVK.",
            ".KVWPKKWWKKPWVK.",
            "KVVWPKWGGWKPWVVK",
            "KVWPKWGWWGWKPWVK",
            "KVWPKWGWWGWKPWVK",
            "KVVWPKWGGWKPWVVK",
            ".KVWPKKWWKKPWVK.",
            ".KVVWPPGGPPWVVK.",
            "..KVVWWWWWWVVK..",
            "...KKKPPPPKKK...",
            "......KKKK......",
            "................",
            "................"
        ]
    },
    boon_estamp_atk: {
        anim: "pulse",
        rows: [
            "..........KKKK..",
            ".........KGGGGK.",
            "........KGYOOYKK",
            ".......KOYGGKWWK",
            "....KKKKKOOKKKK.",
            "..KKQQQQQQQQKK..",
            ".KQQHHHWWWWQQQK.",
            ".KQHQQPPPPPPQQK.",
            "KQQQQPRWWWWPPQQK",
            "KQQQQPRGGGGPPQQK",
            ".KQQQPPPPPPPQQK.",
            ".KQQQQQQQQQQQQK.",
            "..KKQQQFFQQQKK..",
            "....KKKKKKKK....",
            "................",
            "................"
        ]
    },
    boon_estamp_skill: {
        anim: "glint",
        rows: [
            ".......KK.......",
            "..KK..KGGK..KK..",
            ".KPPK.KWWK.KPPK.",
            "..KKKPPPPPPKKK..",
            "...KPGWWWWGPK...",
            "..KPGWGGGGWGPK..",
            "KKPGWGWWWWGWGPKK",
            "KWWGWGWWWWGWGWWK",
            "..KPGWGGGGWGPK..",
            "...KPGWWWWGPK...",
            "..KKKPPPPPPKKK..",
            ".KPPK.KWWK.KPPK.",
            "..KK..KGGK..KK..",
            ".......KK.......",
            "................",
            "................"
        ]
    },
    boon_estamp_dash: {
        anim: "float",
        rows: [
            "................",
            "..KKKK...KKKK...",
            "..KGGKK..KPPKK..",
            "...KGGKK..KPPKK.",
            ".KKKGYGKK..KGGKK",
            "KGGYYGGGK.KGPWWK",
            "KWWWWWWGK.KGPWWK",
            "KPPPPPPGK.KGPWWK",
            ".KKKGYGKK..KGGKK",
            "...KGGKK..KPPKK.",
            "..KGGKK..KPPKK..",
            "..KKKK...KKKK...",
            "................",
            "................",
            "................",
            "................"
        ]
    },
    boon_estamp_amp: {
        anim: "pulse",
        rows: [
            ".....KKKKKK.....",
            "...KKGGGGGGKK...",
            "..KGYPPWWPPYGK..",
            ".KGYPPRRRWPPYGK.",
            ".KYPPRGGGGPPWYK.",
            "KGYPRGWWWWGRPYGK",
            "KGYPRGWWWWGRPYGK",
            "KGYPRGGGGGRPPYGK",
            ".KYPPRRRRRPPWYK.",
            ".KGYPPAAAAPPYGK.",
            "..KGYPPPPPPYGK..",
            "...KKOOOOOOKK...",
            ".....KKKKKK.....",
            "................",
            "................",
            "................"
        ]
    },
    boon_bruma_atk: {
        anim: "float",
        rows: [
            "................",
            "....KKKKKKKK....",
            "..KKHHHHHHHHKK..",
            ".KHHWWCCCCWWHHK.",
            ".KHWWEEEEEEWWHK.",
            "KHHWEEVVVVEEWHHK",
            "KFFWEVVWWVVEEFFK",
            "KQQWEEVVVVEEWQQK",
            ".KQQWWEEEEWWQQK.",
            "..KKQQWWWWQQKK..",
            "...KQQF..FQQK...",
            "..KHHKK..KKHHK..",
            "..KKKK....KKKK..",
            "................",
            "................",
            "................"
        ]
    },
    boon_bruma_skill: {
        anim: "sway",
        rows: [
            "................",
            ".....KKKKKK.....",
            "...KKVVVVVVKK...",
            "..KVWHHHHHHWVK..",
            ".KVWHWEEEEWHWVK.",
            "KVWHEEWWWWEEHWVK",
            "KEWHEWCCCCWEHWEK",
            "KEWHEWCCCCWEHWEK",
            "KVWHEEWWWWEEHWVK",
            ".KVWHWEEEEWHWVK.",
            "..KVWHHHHHHWVK..",
            "...KKNNNNNNKK...",
            ".....KKKKKK.....",
            "................",
            "................",
            "................"
        ]
    },
    boon_bruma_dash: {
        anim: "float",
        rows: [
            "................",
            "..KKKK...KKKK...",
            "..KHHKK..KVVKK..",
            "...KHHKK..KVVKK.",
            ".KKKHHHKK..KHHKK",
            "KHHWWHHHK.KVHWWK",
            "KCCCCCCWK.KVHWWK",
            "KNNNNNNWK.KVHWWK",
            ".KKKHHHKK..KHHKK",
            "...KHHKK..KVVKK.",
            "..KHHKK..KVVKK..",
            "..KKKK...KKKK...",
            "................",
            "................",
            "................",
            "................"
        ]
    },
    boon_bruma_amp: {
        anim: "glint",
        rows: [
            "......KKKK......",
            "....KKWWWWKK....",
            "...KHHVVVVHHK...",
            "..KHVWNNNNWVHK..",
            ".KHVWNCCCCNWVHK.",
            ".KHVNCWWWWCNVHK.",
            "KHHVNCWWWWCNVHHK",
            "KHHVNCWWWWCNVHHK",
            ".KHVNCWWWWCNVHK.",
            ".KHVWNCCCCNWVHK.",
            "..KHVWNNNNWVHK..",
            "...KHHVVVVHHK...",
            "....KKQQQQKK....",
            "......KKKK......",
            "................",
            "................"
        ]
    },

    // =========================================================================
    // I. NIVEL 5A — 18 NEW DÚO SYNERGY EMBLEMS (28 active Dúos total = C(8,2))
    // =========================================================================
    boon_syn_volt_enlace: {
        anim: "glint",
        rows: [
            "......KKKK......",
            "....KKBBBBKK....",
            "...KBBWWWWBBK...",
            "..KBBKVPPVKBBK..",
            ".KBBKVVWWVVKBBK.",
            ".KBBKVWGGWVKBBK.",
            "KWWBKVVWWVVKBBWK",
            "KWWBKVVPPVVKBWWK",
            ".KBBKVPPPPVKBBK.",
            ".KBBKVVWWVVKBBK.",
            "..KBBKVVVVKBBK..",
            "...KBBWWWWBBK...",
            "....KKVVVVKK....",
            "......KKKK......",
            "................",
            "................"
        ]
    },
    boon_syn_volt_estamp: {
        anim: "pulse",
        rows: [
            ".......KKKK.....",
            "......KBBWWK....",
            ".....KBBWWBK....",
            "..KKKBBBBKKK.KK.",
            ".KPPKBBWWPPPKGGK",
            "KPPWBBWWWWPPWGGK",
            "KGGWBBWWWWPPWPPK",
            ".KPPKBBWWPPPKGGK",
            "..KKKBBBBKKK.KK.",
            ".....KBBWWBK....",
            "....KBBWWBK.....",
            "...KPPWWPK......",
            "..KGGPPK........",
            "..KKKKK.........",
            "................",
            "................"
        ]
    },
    boon_syn_volt_bruma: {
        anim: "glint",
        rows: [
            "......KKKK......",
            "....KKHHHHKK....",
            "...KHHWWWWBBK...",
            "..KHVWBBWWBBHK..",
            ".KHVBBWWWWBBVHK.",
            ".KHVBBWWBBBVVHK.",
            "KHHVBBBWWBBBHHHK",
            "KFFVVBBWWBBVVFFK",
            ".KQQVBBWWBBVQQK.",
            "..KQQHBBWWBHQQK.",
            "...KKKBBBBKKK...",
            ".....KHHWWK.....",
            "....KHHBBK......",
            ".....KKKK.......",
            "................",
            "................"
        ]
    },
    boon_syn_cryo_enlace: {
        anim: "float",
        rows: [
            "......KKKK......",
            "....KKCCCCKK....",
            "...KCCWWWWVVK...",
            "..KCCKVPPVKVVK..",
            ".KCCKVWWWWVKVVK.",
            ".KCCKPWCCWPKVVK.",
            "KWWCKPWCCWPKVWWK",
            "KWWCKPWCCWPKVWWK",
            ".KCCKPWCCWPKVVK.",
            ".KCCKVWWWWVKVVK.",
            "..KCCKVPPVKVVK..",
            "...KCCWWWWVVK...",
            "....KKVVVVKK....",
            "......KKKK......",
            "................",
            "................"
        ]
    },
    boon_syn_cryo_estamp: {
        anim: "pulse",
        rows: [
            ".......KK.......",
            "..KK..KCCK..KK..",
            ".KPPK.KWWK.KCCK.",
            "..KKKCCCCCCKKK..",
            "...KCGWWWWGPK...",
            "..KCGWPPPPWGPK..",
            "KKCGWPWWWWPWGPKK",
            "KWWGWPWWWWPWGWWK",
            "..KCGWPPPPWGPK..",
            "...KCGWWWWGPK...",
            "..KKKPPPPPPHKK..",
            ".KPPK.KWWK.KCCK.",
            "..KK..KGGK..KK..",
            ".......KK.......",
            "................",
            "................"
        ]
    },
    boon_syn_cryo_bruma: {
        anim: "float",
        rows: [
            "......KKKK......",
            "....KKCCCCKK....",
            "...KCHWWWWVHCK..",
            "..KCHWVCCWVHCK..",
            ".KCHWVCWWCVWHCK.",
            ".KCHWVCWWCVWHCK.",
            "KHHHWCCWWCCWHHHK",
            "KFFHWCCWWCCWHFFK",
            ".KQQWVCCCCVWQQK.",
            "..KQQWVVVVWQQK..",
            "...KKQWWWWQKK...",
            "....KKNNNNKK....",
            "......KKKK......",
            "................",
            "................",
            "................"
        ]
    },
    boon_syn_rupt_enlace: {
        anim: "pulse",
        rows: [
            "......KKKK......",
            "...KKKGGGGKKK...",
            "..KGYWWWWWWYGK..",
            ".KGYOKVVVVKOYGK.",
            ".KGYOKVPPVKOYGK.",
            "KGYOOKPWWPKOOYGK",
            "KGYOOKPWWPKOOYGK",
            "KGYOOKVPPVKOOYGK",
            ".KGYOKVVVVKOYGK.",
            ".KGYOYYYYYYOYGK.",
            "..KGYOYYYYOOGK..",
            "...KKKPPPPKKK...",
            "......KKKK......",
            "................",
            "................",
            "................"
        ]
    },
    boon_syn_rupt_estamp: {
        anim: "pulse",
        rows: [
            "..KKKKKKKKKKKK..",
            ".KGGGGPPPPGGGGK.",
            ".KGYOWWWWWWOYGK.",
            ".KQQOPRGGWPOQQK.",
            ".KQQOPGWWGPOQQK.",
            "..KKKKKPPKKKKK..",
            ".....KOOOOOK....",
            ".....KGGGGGK....",
            ".....KOOYYOK....",
            "..KK.KYYYYYK.KK.",
            ".KPPKKOUUUOKKPPK",
            "KGYGKKGGGGGGKGYK",
            ".KK..KKKKKKKKKK.",
            "................",
            "................",
            "................"
        ]
    },
    boon_syn_rupt_bruma: {
        anim: "float",
        rows: [
            "......KKKK......",
            "...KKKHHHHKKK...",
            "..KGYWWWWWWVHK..",
            ".KGYOKEEEENVVHK.",
            ".KGYOKYGGYNVVHK.",
            "KGYOOKGWWGNNVVHK",
            "KGYOOKGWWGNNVVHK",
            "KGYOOKYGGYNVVHK.",
            ".KGYOKEEEENVVHK.",
            ".KGYOYYYYYYQQK..",
            "..KGYOYYYYQQK...",
            "...KKKQQQQKKK...",
            "......KKKK......",
            "................",
            "................",
            "................"
        ]
    },
    boon_syn_time_enlace: {
        anim: "glint",
        rows: [
            ".....KKKKKK.....",
            "...KKGGGGGGKK...",
            "..KGYWWVVWWYGK..",
            ".KGYWCVPPVCWYGK.",
            ".KYWCVWWWWVCWYK.",
            "KGYWCPWGGWPCWYGK",
            "KGYWCPGKKGPCWYGK",
            "KGYWCPWGGWPCWYGK",
            ".KYWCVWWWWVCWYK.",
            ".KGYWCVPPVCWYGK.",
            "..KGYWWVVWWYGK..",
            "...KKOOOOOOKK...",
            ".....KKKKKK.....",
            "................",
            "................",
            "................"
        ]
    },
    boon_syn_time_estamp: {
        anim: "glint",
        rows: [
            ".....KKKKKK.....",
            "...KKGGGGGGKK...",
            "..KGYWWPPWWYGK..",
            ".KGYWPRGGWPWYGK.",
            ".KYWPRGKKGPWCYK.",
            "KGYWPGWKKWGPWYGK",
            "KGYWPGWGGWGPWYGK",
            "KGYWPRGGGGPPWYGK",
            ".KYWPPRRRRPPWYK.",
            ".KGYWPPPPPPWYGK.",
            "..KGYWWWWWWYGK..",
            "...KKOOOOOOKK...",
            ".....KKKKKK.....",
            "................",
            "................",
            "................"
        ]
    },
    boon_syn_time_bruma: {
        anim: "float",
        rows: [
            ".....KKKKKK.....",
            "...KKGGGGGGKK...",
            "..KGYWWHHWWYGK..",
            ".KGYWHVVVVHWYGK.",
            ".KYWHVWKWWVHWYK.",
            "KGYWHVWKWWVHWYGK",
            "KGYWHVWKKWVHWYGK",
            "KGYWHVWWGGVHWYGK",
            ".KYWHVVVVVVHWYK.",
            ".KGYWWHHHHWWYGK.",
            "..KGYNNNNNNYGK..",
            "...KKOOOOOOKK...",
            ".....KKKKKK.....",
            "................",
            "................",
            "................"
        ]
    },
    boon_syn_oxido_enlace: {
        anim: "pulse",
        rows: [
            "......KKKK......",
            "...KKKOOOOKKK...",
            "..KOYWWVVWWYOK..",
            ".KOYyPVPPVPyyOK.",
            ".KOYyPVWWVPyyOK.",
            "KOYyOPGWWGPOyyOK",
            "KOYyOPGWWGPOyyOK",
            "KOYyOPVPPVPyyOK.",
            ".KOYyPVVVVPyyOK.",
            ".KUUyOOOOOOyUUK.",
            "..KKUyPPPPyUKK..",
            "...KKKVVVVKKK...",
            "......KKKK......",
            "................",
            "................",
            "................"
        ]
    },
    boon_syn_oxido_estamp: {
        anim: "pulse",
        rows: [
            ".......KK.......",
            "..KK..KGGK..KK..",
            ".KOYK.KPPK.KyOK.",
            "..KKKOOOPPPKKK..",
            "...KOGPRRGPOOK..",
            "..KOGPRWWPGyyOK.",
            "KKYGPRWWWWPGyyKK",
            "KGGYPRWWWWPGyyGK",
            "..KOGPRWWPGyyOK.",
            "...KOGPRRGPOOK..",
            "..KKKPPPOOOOKK..",
            ".KPPK.KGGK.KyOK.",
            "..KK..KUUK..KK..",
            ".......KK.......",
            "................",
            "................"
        ]
    },
    boon_syn_oxido_bruma: {
        anim: "float",
        rows: [
            "......KKKK......",
            "...KKKHHHHKKK...",
            "..KHHOOOOOOHHK..",
            ".KHVOOYYYYOOVHK.",
            ".KHVOyPWWPyOVHK.",
            "KHVNOPGGGGPONVHK",
            "KHVNORWWWWROVVHK",
            "KHVNOyPGGPyOVVHK",
            ".KHVOOyPPyOOVHK.",
            ".KQQOOyyyyOOQQK.",
            "..KKQOOOOOOQKK..",
            "...KKKVVVVKKK...",
            "......KKKK......",
            "................",
            "................",
            "................"
        ]
    },
    boon_syn_enlace_estamp: {
        anim: "pulse",
        rows: [
            ".......KK.......",
            "..KK..KVVKK.KK..",
            ".KPPK.KWWK.KGGK.",
            "..KKKVVPPGGKKK..",
            "...KVPGWWGPVK...",
            "..KVPGWWWWGPVK..",
            "KKVPGWGGGGWGPVKK",
            "KWWPGWGGGGWGPVWK",
            "..KVPGWWWWGPVK..",
            "...KVPGWWGPVK...",
            "..KKKGGPPVVKKK..",
            ".KGGK.KWWK.KPPK.",
            "..KK..KVVKK.KK..",
            ".......KK.......",
            "................",
            "................"
        ]
    },
    boon_syn_enlace_bruma: {
        anim: "glint",
        rows: [
            "......KKKK......",
            "...KKKVVVVKKK...",
            "..KVWHHHHHHWVK..",
            ".KVWHKPPPPKHWVK.",
            ".KVWHKPWWPKHWVK.",
            "KVWHKPWCCWPKHWVK",
            "KVWHKPWCCWPKHWVK",
            "KVWHKPWCCWPKHWVK",
            ".KVWHKPWWPKHWVK.",
            ".KVWHKPPPPKHWVK.",
            "..KVWHHHHHHWVK..",
            "...KKKNNNNKKK...",
            "......KKKK......",
            "................",
            "................",
            "................"
        ]
    },
    boon_syn_estamp_bruma: {
        anim: "float",
        rows: [
            "......KKKK......",
            "...KKKHHHHKKK...",
            "..KHHWWGGWWHHK..",
            ".KHHWPPPPPPWHHK.",
            ".KHWPRGWWGRPWVK.",
            "KHHWPGWWWWGPWVHK",
            "KFFWPGWWWWGPWVFK",
            "KQQWPRGWWGRPWQVK",
            ".KQQWPPPPPPWQQK.",
            "..KKQHHHHHHQKK..",
            "...KKKNNNNKKK...",
            "....KPP..PPK....",
            ".....KK..KK.....",
            "................",
            "................",
            "................"
        ]
    },

    mod_interceptor: {
        anim: "pulse",
        rows: [
            "................",
            "................",
            "..KKKKKK........",
            ".KGGYYYGK.......",
            ".KYKKKKYK..KKK..",
            "KZZQQQQQYKHHWWPK",
            "KZEQPPQQYKFFHHPK",
            "KZZQPRRQYKHHWWPK",
            ".KKQAAQQYKQQFFPK",
            ".KKAPRAAYKHHHHPK",
            "..KPRRAAKK.KKK..",
            "..KAAAPK........",
            "...KKKK.........",
            "................",
            "................",
            "................"
        ],
        glint: [
            "................",
            "................",
            "................",
            "..W.............",
            "................",
            "............W...",
            "................",
            ".....W......W...",
            "................",
            "................",
            "....R...........",
            "................",
            "................",
            "................",
            "................",
            "................"
        ]
    },

    chip_sobrepeso: {
        anim: "pulse",
        rows: [
            "................",
            "...KKKKKKKKKK...",
            "..KGGGGGGGGGGK..",
            ".KGYQQQQQQQQYGK.",
            ".KGYQKBBBBKQYGK.",
            ".KGYQKBWWBKQYGK.",
            "KOOYQKBBBBKQYOOK",
            "KOOYKKKKKKKKYOOK",
            "KOOYQKYYYYKQYOOK",
            ".KGYQKYWWYKQYGK.",
            ".KGYQKYOOYKQYGK.",
            ".KGYQQQQQQQQYGK.",
            "..KOUUUUUUUUOK..",
            "...KKKKKKKKKK...",
            "................",
            "................"
        ],
        glint: [
            "................",
            "................",
            "...W........W...",
            "................",
            "................",
            "......W..W......",
            "................",
            "................",
            "................",
            "......W..W......",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................"
        ]
    }
};
