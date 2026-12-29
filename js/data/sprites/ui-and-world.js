// 16x16 Pixel-Art Sprites: Greenhouse Tools & HUD Relicario Action Buttons (100% DOM-free)

export const UI_AND_WORLD_SPRITES = {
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
