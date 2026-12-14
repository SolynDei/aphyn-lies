// APHYN LIES — Adaptive Multi-Stem Musical Scores (NieR:Automata × Limbus Company inspired)
// Every track uses 32-step (4-bar, 8th-note) harmonic phrases with 3 synchronized vertical stems:
//   - stemA: Base / Exploration / Calm layer
//   - stemB: Secondary mood (Active Combat / Saphyniel Peace / Earth Vista / Menu Intense)
//   - stemC: Tertiary mood (Low-HP Frenetic / UNIDAD-M3R Quirky Shop / Armory Focus)
// All 3 stems play simultaneously on the exact same clock so transitions are 100% beat-locked & seamless!

// MIDI note helper (A4 = 69 = 440Hz)
export function m2f(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
}

// Shared harmonic motif (D minor / A minor / F major lunar progression)
export const ADAPTIVE_SCORES = {
    // 1. MAIN MENU: Stem A = Chains on floor (lonely piano + music box), Stem B = Saphyniel grabs chain (soaring strings + choir + taiko!)
    menu: {
        bpm: 94,
        len: 32,
        reverbWet: 0.42,
        // Dmin9 -> Bbmaj7 -> Gm9 -> Asus4/A7
        chords: [
            [50, 57, 60, 64], // bar 1 (steps 0..7): Dm9
            [46, 53, 57, 62], // bar 2 (steps 8..15): Bbmaj7
            [43, 50, 53, 57], // bar 3 (steps 16..23): Gm9
            [45, 52, 57, 61]  // bar 4 (steps 24..31): A7
        ],
        bass: [38, 34, 31, 33],
        stemA: {
            // Lonely melancholic grand piano + celesta droplets
            piano: [
                74, 0, 69, 0, 72, 0, 76, 0,
                74, 0, 69, 0, 65, 0, 69, 0,
                70, 0, 67, 0, 69, 0, 74, 0,
                73, 0, 69, 0, 64, 0, 69, 0
            ],
            celesta: [
                86, 0, 0, 81, 0, 0, 84, 0,
                81, 0, 0, 77, 0, 0, 81, 0,
                79, 0, 0, 74, 0, 0, 79, 0,
                81, 0, 0, 76, 0, 0, 85, 0
            ]
        },
        stemB: {
            // Intense aura when Saphyniel appears & grabs the chain: soaring choir + dramatic strings + taiko!
            strings: true,
            choir: [74, 0, 0, 0, 76, 0, 0, 0, 77, 0, 0, 0, 74, 0, 0, 0, 79, 0, 0, 0, 77, 0, 0, 0, 76, 0, 0, 0, 73, 0, 0, 0],
            arp: [62, 69, 74, 76, 74, 69, 65, 69, 58, 65, 69, 74, 70, 65, 62, 65, 55, 62, 67, 70, 67, 62, 58, 62, 57, 64, 69, 73, 76, 73, 69, 64],
            kick: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 0],
            snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0]
        },
        stemC: {
            // Subtle eerie music-box shimmer (for Saphy camera easter egg!)
            celesta: [88, 0, 86, 0, 85, 0, 81, 0, 86, 0, 81, 0, 77, 0, 76, 0, 79, 0, 77, 0, 74, 0, 70, 0, 76, 0, 73, 0, 69, 0, 64, 0]
        }
    },

    // 2. REFUGIO LUNAR:
    //   Stem A = Warm comforting melancholic lunar piano + soft strings
    //   Stem B = Talking to Saphyniel on screen (intimate tender music-box & gentle piano)
    //   Stem C = Armory / Tactical Focus (crisp rhythmic clockwork + determined cello/piano)
    refugio: {
        bpm: 86,
        len: 32,
        reverbWet: 0.44,
        // Dm9 -> Bbmaj7 -> C6/9 -> Am7
        chords: [
            [50, 57, 60, 64],
            [46, 53, 57, 62],
            [48, 55, 60, 62],
            [45, 52, 55, 60]
        ],
        bass: [38, 34, 36, 33],
        stemA: {
            strings: true,
            piano: [
                69, 0, 74, 0, 76, 0, 74, 0,
                72, 0, 69, 0, 65, 0, 0, 0,
                67, 0, 72, 0, 74, 0, 72, 0,
                69, 0, 64, 0, 67, 0, 0, 0
            ],
            arp: [57, 62, 65, 69, 65, 62, 57, 62, 53, 58, 62, 65, 62, 58, 53, 58, 55, 60, 64, 67, 64, 60, 55, 60, 52, 57, 60, 64, 60, 57, 52, 57]
        },
        stemB: {
            // Peaceful intimate Saphyniel dialogue layer
            celesta: [
                81, 0, 86, 0, 88, 0, 86, 0,
                84, 0, 81, 0, 77, 0, 81, 0,
                79, 0, 84, 0, 86, 0, 84, 0,
                81, 0, 76, 0, 79, 0, 81, 0
            ],
            choir: [69, 0, 0, 0, 0, 0, 0, 0, 65, 0, 0, 0, 0, 0, 0, 0, 67, 0, 0, 0, 0, 0, 0, 0, 64, 0, 0, 0, 0, 0, 0, 0]
        },
        stemC: {
            // Armory focus: soft mechanical pulse + plucked cello
            pizz: [50, 0, 57, 50, 62, 0, 57, 0, 46, 0, 53, 46, 58, 0, 53, 0, 48, 0, 55, 48, 60, 0, 55, 0, 45, 0, 52, 45, 57, 0, 52, 0],
            hat: [1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0]
        }
    },

    // 3. INVERNADERO LUNAR (Cúpula + Vista al Espacio):
    //   Stem A = Delicate Stardew × NieR glass-harp & warm piano
    //   Stem B = Looking out at Earth & Moon horizon (soaring heavenly strings + angelic choir!)
    //   Stem C = Tender music-box solo (during Greenhouse VN dialogue)
    invernadero: {
        bpm: 82,
        len: 32,
        reverbWet: 0.52,
        // Fmaj7 -> Cmaj7 -> Dm9 -> Bbmaj7
        chords: [
            [53, 57, 60, 64],
            [48, 55, 59, 64],
            [50, 57, 60, 64],
            [46, 53, 57, 62]
        ],
        bass: [41, 36, 38, 34],
        stemA: {
            piano: [
                72, 0, 76, 0, 77, 0, 76, 0,
                79, 0, 76, 0, 72, 0, 0, 0,
                74, 0, 72, 0, 69, 0, 72, 0,
                70, 0, 69, 0, 65, 0, 0, 0
            ],
            celesta: [
                84, 0, 0, 88, 0, 89, 0, 0,
                91, 0, 0, 88, 0, 84, 0, 0,
                86, 0, 0, 84, 0, 81, 0, 0,
                82, 0, 0, 81, 0, 77, 0, 0
            ]
        },
        stemB: {
            // Earth vista: breathtaking soaring strings + ethereal choir
            strings: true,
            choir: [77, 0, 0, 0, 76, 0, 0, 0, 79, 0, 0, 0, 76, 0, 0, 0, 74, 0, 0, 0, 72, 0, 0, 0, 70, 0, 0, 0, 69, 0, 0, 0]
        },
        stemC: {
            celesta: [77, 81, 84, 0, 88, 0, 84, 81, 79, 83, 88, 0, 84, 0, 79, 0, 74, 77, 81, 0, 84, 0, 81, 77, 74, 77, 82, 0, 81, 0, 77, 0]
        }
    },

    // 4. PASILLO INTERMEDIO (EXACTLY Saphy's 3-Stem Simultaneous Idea!!):
    //   Stem A = Pasillo Walking (calm echoey piano + subtle pulse)
    //   Stem B = Saphyniel In-Person Dialogue (pure peace: warm tender grand piano + gentle strings + music box)
    //   Stem C = UNIDAD-M3R Robot Merchant (quirky, cheerful pizzicato + bouncy marimba + playful groove!)
    //   ALL 3 SHARE THE EXACT SAME CHORD PROGRESSION & CLOCK!
    pasillo: {
        bpm: 98,
        len: 32,
        reverbWet: 0.40,
        // Am9 -> Fmaj7 -> Dm9 -> E7sus4/E7
        chords: [
            [45, 52, 55, 59],
            [41, 48, 52, 57],
            [50, 57, 60, 64],
            [40, 47, 52, 56]
        ],
        bass: [33, 41, 38, 40],
        stemA: {
            // Walking through the warm lit Pasillo
            piano: [
                64, 0, 67, 0, 71, 0, 69, 0,
                69, 0, 64, 0, 60, 0, 64, 0,
                65, 0, 69, 0, 72, 0, 71, 0,
                68, 0, 64, 0, 59, 0, 64, 0
            ],
            arp: [57, 60, 64, 0, 57, 60, 64, 0, 53, 57, 60, 0, 53, 57, 60, 0, 50, 57, 60, 0, 50, 57, 60, 0, 52, 56, 59, 0, 52, 56, 59, 0]
        },
        stemB: {
            // Saphyniel In-Person Dialogue: serene, peaceful, heartfelt melody!
            strings: true,
            celesta: [
                76, 0, 0, 79, 83, 0, 81, 0,
                81, 0, 0, 76, 72, 0, 76, 0,
                77, 0, 0, 81, 84, 0, 83, 0,
                80, 0, 0, 76, 71, 0, 76, 0
            ],
            choir: [72, 0, 0, 0, 0, 0, 0, 0, 69, 0, 0, 0, 0, 0, 0, 0, 69, 0, 0, 0, 0, 0, 0, 0, 68, 0, 0, 0, 0, 0, 0, 0]
        },
        stemC: {
            // UNIDAD-M3R Shop: cheerful, quirky mechanical pizzicato & bouncy beat!
            pizz: [
                69, 72, 76, 72, 71, 0, 69, 64,
                65, 69, 72, 69, 76, 0, 72, 69,
                74, 77, 81, 77, 76, 0, 74, 69,
                71, 76, 80, 76, 74, 0, 71, 68
            ],
            kick: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0],
            hat:  [0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 1, 0, 1, 0, 1, 1]
        }
    },

    // 5. PISO 1 — EL TABLERO (Ajedrez): Elegant Baroque × NieR Piano & Strings!
    //   Stem A = Room cleared / calm exploration
    //   Stem B = Active tactical battle
    //   Stem C = LOW HP FRENETIC (urgent double-time percussion + tense high arpeggio!)
    combat_f1: {
        bpm: 124,
        len: 32,
        reverbWet: 0.32,
        // Dm -> Bb -> Gm -> A7
        chords: [
            [50, 53, 57, 62],
            [46, 50, 53, 58],
            [43, 46, 50, 55],
            [45, 49, 52, 57]
        ],
        bass: [38, 34, 31, 33],
        stemA: {
            piano: [
                74, 0, 69, 74, 77, 0, 76, 0,
                74, 0, 70, 74, 77, 0, 74, 0,
                70, 0, 67, 70, 74, 0, 72, 0,
                73, 0, 69, 73, 76, 0, 73, 0
            ],
            pizz: [50, 0, 57, 0, 53, 0, 57, 0, 46, 0, 53, 0, 50, 0, 53, 0, 43, 0, 50, 0, 46, 0, 50, 0, 45, 0, 52, 0, 49, 0, 52, 0]
        },
        stemB: {
            strings: true,
            arp: [62, 65, 69, 74, 69, 65, 62, 65, 58, 62, 65, 70, 65, 62, 58, 62, 55, 58, 62, 67, 62, 58, 55, 58, 57, 61, 64, 69, 64, 61, 57, 61],
            kick:  [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 0],
            snare: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0],
            hat:   [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
        },
        stemC: {
            // Low HP Urgent Frenetic Layer!
            celesta: [86, 81, 86, 89, 86, 81, 88, 86, 82, 77, 82, 86, 82, 77, 86, 82, 79, 74, 79, 82, 79, 74, 81, 79, 81, 76, 81, 85, 88, 85, 81, 76],
            kick:    [1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0],
            snare:   [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 1]
        }
    },

    // 6. PISO 2 — BÚNKER PROFUNDO / CADENAS (Darker Limbus Company intensity!)
    combat_f2: {
        bpm: 130,
        len: 32,
        reverbWet: 0.35,
        // Cm -> Ab -> Fm -> G7
        chords: [
            [48, 51, 55, 60],
            [44, 48, 51, 56],
            [41, 44, 48, 53],
            [43, 47, 50, 55]
        ],
        bass: [36, 32, 29, 31],
        stemA: {
            piano: [
                72, 0, 67, 0, 75, 0, 74, 0,
                72, 0, 68, 0, 72, 0, 67, 0,
                68, 0, 65, 0, 72, 0, 71, 0,
                71, 0, 67, 0, 74, 0, 71, 0
            ],
            pizz: [48, 0, 55, 48, 51, 0, 55, 0, 44, 0, 51, 44, 48, 0, 51, 0, 41, 0, 48, 41, 44, 0, 48, 0, 43, 0, 50, 43, 47, 0, 50, 0]
        },
        stemB: {
            strings: true,
            choir: [72, 0, 0, 0, 75, 0, 0, 0, 72, 0, 0, 0, 68, 0, 0, 0, 68, 0, 0, 0, 72, 0, 0, 0, 71, 0, 0, 0, 74, 0, 0, 0],
            arp: [60, 63, 67, 72, 67, 63, 60, 63, 56, 60, 63, 68, 63, 60, 56, 60, 53, 56, 60, 65, 60, 56, 53, 56, 55, 59, 62, 67, 62, 59, 55, 59],
            kick:  [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
            snare: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0],
            hat:   [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
        },
        stemC: {
            celesta: [84, 79, 84, 87, 84, 79, 86, 84, 80, 75, 80, 84, 80, 75, 84, 80, 77, 72, 77, 80, 77, 72, 79, 77, 79, 74, 79, 83, 86, 83, 79, 74],
            kick:    [1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0],
            snare:   [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 1]
        }
    },

    // 7. PISO 3 — NÚCLEO / EL OLVIDO (Tragic, emotional soaring NieR × Limbus climax!)
    combat_f3: {
        bpm: 134,
        len: 32,
        reverbWet: 0.42,
        // Em -> Cmaj7 -> Am9 -> B7
        chords: [
            [52, 55, 59, 64],
            [48, 52, 55, 59],
            [45, 48, 52, 59],
            [47, 51, 54, 59]
        ],
        bass: [40, 36, 33, 35],
        stemA: {
            piano: [
                76, 0, 79, 0, 83, 0, 79, 0,
                76, 0, 74, 0, 72, 0, 76, 0,
                74, 0, 72, 0, 69, 0, 72, 0,
                71, 0, 75, 0, 78, 0, 75, 0
            ]
        },
        stemB: {
            strings: true,
            choir: [76, 0, 0, 0, 79, 0, 0, 0, 76, 0, 0, 0, 72, 0, 0, 0, 74, 0, 0, 0, 72, 0, 0, 0, 71, 0, 0, 0, 75, 0, 0, 0],
            arp: [64, 67, 71, 76, 71, 67, 64, 67, 60, 64, 67, 72, 67, 64, 60, 64, 57, 60, 64, 69, 64, 60, 57, 60, 59, 63, 66, 71, 66, 63, 59, 63],
            kick:  [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
            snare: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 1, 0],
            hat:   [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
        },
        stemC: {
            celesta: [88, 83, 88, 91, 88, 83, 90, 88, 84, 79, 84, 88, 84, 79, 88, 84, 81, 76, 81, 84, 81, 76, 83, 81, 83, 78, 83, 87, 90, 87, 83, 78],
            kick:    [1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0],
            snare:   [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 1]
        }
    },

    // 8. MINIBOSS (Salas 1 y 3 — Energetic Orchestral-Piano Duel!)
    miniboss: {
        bpm: 136,
        len: 32,
        reverbWet: 0.34,
        chords: [
            [50, 53, 57, 62],
            [48, 52, 55, 60],
            [46, 50, 53, 58],
            [45, 49, 52, 57]
        ],
        bass: [38, 36, 34, 33],
        stemA: {
            piano: [74, 77, 81, 77, 74, 69, 74, 77, 72, 76, 79, 76, 72, 67, 72, 76, 70, 74, 77, 74, 70, 65, 70, 74, 73, 76, 81, 76, 73, 69, 73, 76]
        },
        stemB: {
            strings: true,
            choir: [74, 0, 0, 0, 77, 0, 0, 0, 76, 0, 0, 0, 79, 0, 0, 0, 77, 0, 0, 0, 74, 0, 0, 0, 73, 0, 0, 0, 76, 0, 0, 0],
            kick:  [1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 1, 1, 0, 0],
            snare: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 1],
            hat:   [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
        },
        stemC: {
            celesta: [86, 89, 93, 89, 86, 81, 86, 89, 84, 88, 91, 88, 84, 79, 84, 88, 82, 86, 89, 86, 82, 77, 82, 86, 85, 88, 93, 88, 85, 81, 85, 88],
            kick:    [1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0]
        }
    },

    // 9. MINIGAME (Brecha de Vuelo — Animated, exhilarating NieR flight synth-piano!)
    minigame: {
        bpm: 142,
        len: 32,
        reverbWet: 0.28,
        // Am -> F -> C -> G
        chords: [
            [45, 52, 57, 60],
            [41, 48, 53, 57],
            [48, 55, 60, 64],
            [43, 50, 55, 59]
        ],
        bass: [33, 29, 36, 31],
        stemA: {
            piano: [76, 0, 72, 76, 79, 0, 76, 72, 77, 0, 72, 77, 81, 0, 77, 72, 79, 0, 76, 79, 84, 0, 79, 76, 79, 0, 74, 79, 83, 0, 79, 74]
        },
        stemB: {
            strings: true,
            celesta: [81, 84, 88, 84, 81, 76, 81, 84, 77, 81, 84, 81, 77, 72, 77, 81, 79, 84, 88, 84, 79, 76, 79, 84, 79, 83, 86, 83, 79, 74, 79, 83],
            kick:  [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0],
            snare: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0],
            hat:   [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
        },
        stemC: {
            kick:  [1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0],
            snare: [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 1]
        }
    },

    // 10. BOSS ANTHEM (Epic tragic Limbus × NieR Piano + Choir + Full Strings!)
    boss: {
        bpm: 138,
        len: 32,
        reverbWet: 0.40,
        // Dm -> Bb -> Gm -> A7 (grand leitmotif elevation!)
        chords: [
            [50, 53, 57, 62],
            [46, 50, 53, 58],
            [43, 46, 50, 55],
            [45, 49, 52, 57]
        ],
        bass: [38, 34, 31, 33],
        stemA: {
            piano: [74, 0, 77, 81, 86, 0, 84, 81, 82, 0, 77, 74, 82, 0, 81, 77, 79, 0, 74, 70, 79, 0, 77, 74, 76, 0, 73, 69, 81, 0, 85, 81]
        },
        stemB: {
            strings: true,
            choir: [74, 0, 0, 0, 81, 0, 0, 0, 82, 0, 0, 0, 77, 0, 0, 0, 79, 0, 0, 0, 74, 0, 0, 0, 76, 0, 0, 0, 81, 0, 0, 0],
            arp: [62, 69, 74, 77, 74, 69, 65, 69, 58, 65, 70, 74, 70, 65, 62, 65, 55, 62, 67, 70, 67, 62, 58, 62, 57, 64, 69, 73, 76, 73, 69, 64],
            kick:  [1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0],
            snare: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 1],
            hat:   [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
        },
        stemC: {
            celesta: [86, 81, 86, 89, 93, 89, 86, 81, 82, 77, 82, 86, 89, 86, 82, 77, 79, 74, 79, 82, 86, 82, 79, 74, 81, 76, 81, 85, 88, 85, 81, 76],
            kick:    [1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1]
        }
    },

    // 11. VICTORY (Luminous bittersweet piano + warm strings resolution)
    victory: {
        bpm: 84,
        len: 32,
        reverbWet: 0.50,
        // Fmaj7 -> G6 -> Am9 -> Cmaj7
        chords: [
            [53, 57, 60, 64],
            [55, 59, 62, 64],
            [57, 60, 64, 67],
            [48, 55, 60, 64]
        ],
        bass: [41, 43, 45, 36],
        stemA: {
            strings: true,
            piano: [77, 0, 81, 0, 84, 0, 81, 0, 79, 0, 83, 0, 86, 0, 83, 0, 81, 0, 84, 0, 88, 0, 84, 0, 79, 0, 84, 0, 88, 0, 0, 0],
            celesta: [89, 0, 0, 84, 0, 0, 88, 0, 91, 0, 0, 86, 0, 0, 91, 0, 93, 0, 0, 88, 0, 0, 91, 0, 88, 0, 0, 84, 0, 0, 96, 0]
        },
        stemB: {
            choir: [77, 0, 0, 0, 0, 0, 0, 0, 79, 0, 0, 0, 0, 0, 0, 0, 81, 0, 0, 0, 0, 0, 0, 0, 84, 0, 0, 0, 0, 0, 0, 0]
        },
        stemC: {}
    }
};
