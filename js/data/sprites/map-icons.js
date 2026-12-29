// 16x16 Pixel-Art Minimap & Rich-Text Navigation Icons (100% DOM-free)
// Shared by HUD minimap, Pause tactical map, dynamic legend & rich-text tokens!

export const MAP_ICON_SPRITES = {
    map_player: {
        anim: "pulse",
        rows: [
            ".......KK.......",
            "......KWWK......",
            "......KWGK......",
            ".....KWWGGK.....",
            ".....KWCGGK.....",
            "....KWCCGGYK....",
            "....KWCBGYYK....",
            "...KWCCBGYYOK...",
            "...KWCBKGYYOK...",
            "..KWCBK..KYYOK..",
            "..KWCK.KK.KYOK..",
            ".KWCK.KGGK.KOUK.",
            ".KCK..KCCK..KOK.",
            "..KK...KK...KK..",
            "................",
            "................"
        ]
    },

    map_chest: {
        anim: "glint",
        rows: [
            "................",
            "..KKKKKKKKKKKK..",
            ".KGGYYYYYYYYGGK.",
            ".KGWWOOOOOOWWGK.",
            "KYYYYGGGGGGYYYYK",
            "KGOOOGWGGWGOOOGK",
            "KKKKKKKKKKKKKKKK",
            "KOUUOKGGGGKOUUOK",
            "KOUUOKGWWGKOUUOK",
            "KOOYYKOYYOKYYOOK",
            "KYYYYYYYYYYYYYYK",
            ".KGOOOOOOOOOGOK.",
            ".KOUUUUUUUUUUOK.",
            "..KKKKKKKKKKKK..",
            "................",
            "................"
        ]
    },

    map_shop: {
        anim: "none",
        rows: [
            "................",
            "..KKKKKKKKKKKK..",
            ".KWWCCWWCCWWCCK.",
            "KWWCCWWCCWWCCWWK",
            "KBBWWBBWWBBWWBBK",
            "KDDDDDDDDDDDDDDK",
            ".KZZZKKKKKKZZZK.",
            ".KZZKGGGGGGKZZK.",
            ".KZZKGYWWYGKZZK.",
            ".KZZKGOOOOGKZZK.",
            ".KYYYYYYYYYYYYK.",
            ".KGOOOOOOOOOGOK.",
            ".KZZZKKKKKKZZZK.",
            "..KKKKKKKKKKKK..",
            "................",
            "................"
        ]
    },

    map_saphy: {
        anim: "float",
        rows: [
            "....KKKKKKKK....",
            "..KKGGGGGGGGKK..",
            "..KGGWWWWWWGGK..",
            "...KKKKKKKKKK...",
            "................",
            ".....KKKKKK.....",
            "...KKWWCCWWKK...",
            "..KWWCWWWWCWWK..",
            ".KWCWWCCCCWWCWK.",
            ".KWCWWCVVCWWCWK.",
            "..KCCWCVVCWCCK..",
            "...KDDCCCCDDK...",
            "....KKDDDDKK....",
            "......KKKK......",
            "................",
            "................"
        ]
    },

    map_monolith: {
        anim: "pulse",
        rows: [
            ".......KK.......",
            "......KVVK......",
            ".....KVWWVK.....",
            "....KVCPPCVK....",
            ".KK.KZPPRZZK.KK.",
            "KVK.KZPRRPZK.KVK",
            ".KK.KZPRRPZK.KK.",
            "....KZPNNPZK....",
            "....KZNPPNZK....",
            "....KZNZZNZK....",
            "...KZZNZZNZZK...",
            "...KZZZZZZZZK...",
            "..KKEZZZZZZZKK..",
            "..KZZZZZZZZZZK..",
            "...KKKKKKKKKK...",
            "................"
        ]
    },

    map_miniboss: {
        anim: "pulse",
        rows: [
            "..KK...KK...KK..",
            ".KGGK.KGGK.KGGK.",
            ".KYYKKGYYGKKYYK.",
            "..KGGGGGGGGGGK..",
            "..KKKKKKKKKKKK..",
            "..KRRRRPPPPPPK..",
            ".KRRKKKKKKKKPPK.",
            ".KRKWWKPPKWWKPK.",
            ".KRKRRKPPKPPKPK.",
            ".KPPKKKKKKKKPPK.",
            "..KPPPAAAAAPPK..",
            "...KPKPKKPKPK...",
            "...KAAK..KAAK...",
            "....KKKKKKKK....",
            "................",
            "................"
        ]
    },

    map_server: {
        anim: "none",
        rows: [
            "................",
            "...KKKKKKKKKK...",
            "..KHHHHHHHHHHK..",
            ".KHFFFFFFFFFFHK.",
            ".KFFKCCCCCCKFFK.",
            ".KFFKBBBBBBKFFK.",
            ".KFFKKKKKKKKFFK.",
            ".KQQQQQMMQQQQQK.",
            ".KFFKCCCCCCKFFK.",
            ".KQQQQQGGQQQQQK.",
            ".KFFKBBBBBBKFFK.",
            ".KQQQHHHHHHQQQK.",
            ".KQQQQQRRQQQQQK.",
            "..KKKKKKKKKKKK..",
            "................",
            "................"
        ]
    },

    map_exit: {
        anim: "glint",
        rows: [
            "................",
            "...KKKKKKKKKK...",
            "..KCCCCCCCCCCK..",
            ".KCBBWWWWWWBBCK.",
            ".KCBWWCCCCWWBCK.",
            ".KCWWCCGGCCWWCK.",
            ".KCWWCGWWGCWWCK.",
            ".KCWWCGWWGCWWCK.",
            ".KCWWCCGGCCWWCK.",
            ".KCBWWCCCCWWBCK.",
            ".KDBBWWWWWWBBDK.",
            "KYYYYYYYYYYYYYYK",
            "KGOOYYYYYYYYOOGK",
            "KKKKKKKKKKKKKKKK",
            "................",
            "................"
        ]
    },

    map_pillar: {
        anim: "pulse",
        rows: [
            ".......KK.......",
            "......KGGK......",
            ".....KGWWGK.....",
            "....KWCWWCWK....",
            "....KCBWWBCK....",
            ".....KDBBDK.....",
            "......KCCK......",
            ".....KHHHHK.....",
            ".....KHFFHK.....",
            ".....KFFFFK.....",
            "....KQYYYYQK....",
            "...KQGOOOOGQK...",
            "...KKKKKKKKKK...",
            "................",
            "................",
            "................"
        ]
    },

    map_unknown: {
        anim: "none",
        rows: [
            "................",
            "...KKKKKKKKKK...",
            "..KZZEEEEEEZZK..",
            ".KZEZWWWWWWEZEK.",
            ".KZZWWQQQQWWZZK.",
            ".KZZZQQQQQWWZZK.",
            ".KZZZQQQQWWQZZK.",
            ".KZZZQQQWWQQZZK.",
            ".KZZZQQWWQQQZZK.",
            ".KZZZQQQQQQQZZK.",
            ".KZZZQQWWQQQZZK.",
            ".KZZZQQWWQQQZZK.",
            "..KZZEEEEEEZZK..",
            "...KKKKKKKKKK...",
            "................",
            "................"
        ]
    }
};
