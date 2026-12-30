// Squad Prologue «Escuadrón 04:17» — Central Tunable Configuration
// Unified 1280×720 surface rendering (matching APHYN LIES's real engine, ships & lunar biome)
// + crisp 640×360 (2× exact integer) orbital pixel-art buffer for the PEM globe & continuous space pan.
// Synchronized directly to assets/audio/bgm/squad_prologue_theme.mp3 (175.98 s active instrumental).
// 100% DOM-free.

export const ENABLE_SQUAD_PROLOGUE = true;
export const PROLOGUE_MUSIC_SRC = "assets/audio/bgm/squad_prologue_theme.mp3";

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const ORBIT_W = 640;
export const ORBIT_H = 360;

// Exact measured musical cues from squad_prologue_theme.mp3 (-DAyU0x7OPA, active to ~175.6 s)
export const SONG_CUES = {
    openingEnd: 7.0,          // 00:07.0 — Piano opens; CRT loss finishes -> radio clicks on!
    introChecksEnd: 34.4,     // 00:34.4 — All 3 JP clips land inside the 00:33–00:34 breath (-41.3 dB)
    sector1Start: 35.0,       // 00:35.0 — Music box + rhythmic strings enter (-18.4 dB)
    trans12Start: 52.0,       // 00:52.0 — First warm brass/strings swell (-11.8 dB)
    sector2Start: 60.5,       // 01:00.5 — Cuenca de Antenas + lunge drones + first crimson flicker
    freezeStart: 71.5,        // 01:11.5 — Sudden cut to silence (-42.9 dB at 01:15): drones freeze!
    trans23Start: 75.0,       // 01:15.0 — 04:16 AM glassy zero-G break: lost Earth signal VN
    sector3Start: 99.0,       // 01:39.0 — Mournful solo violin & cello (-16.8 dB)
    climaxDronesFreeze: 109.8, // 01:49.8 — Remaining drones drop limp & stare at Bunker gate
    climaxRadioAt: 111.5,     // 01:51.5 — central_s3_aborten.mp3 (7.91 s) + 04:16:56..59 ticks
    prePemSilence: 122.0,     // 02:02.0 — Held breath (-22.8 dB) -> final 04:17:00 AM tick!
    pemFlashStart: 123.0,     // 02:03.0 — Final orchestral build begins
    pemFallStart: 126.0,      // 02:06.0 — Crimson PEM blast tears right->left across squad!
    playerHitAt: 128.0,       // 02:08.0 — MAX PEAK (-8.6 dB / 0.0 dB): hits 02 & shatters clock!
    blackGapStart: 133.0,     // 02:13.0 — Brief breath before orbital globe reveal
    pemOrbitStart: 133.6,     // 02:13.6 — Beloved pixel-art lunar globe wrapped in crimson PEM
    polarSealAt: 150.0,       // 02:30.0 — Final massive chord (0.0 dB): pole-to-pole seal flash!
    quietHoldStart: 151.0,    // 02:31.0 — Drop to stunned silence (-33 dB)
    spacePanStart: 155.0,     // 02:35.0 — Piano + chimes return: continuous rise off the Moon!
    shootingStarStart: 159.5, // 02:39.5 — Single diagonal shooting star
    titleStart: 161.5,        // 02:41.5 — Crisp APHYN LIES fades 0 -> 100%
    titleHoldStart: 166.0,    // 02:46.0
    titleFadeOutStart: 170.5, // 02:50.5
    visorSparkStart: 173.8,   // 02:53.8 — Lone cyan visor pixel ignites for Almacén 00-B!
    songEnd: 175.6            // 02:55.6 — Seamless handoff to cryocapsule 00-B
};

export const PHASE_MUSIC_SEEK = {
    opening_crt: 0,
    intro_radio: SONG_CUES.openingEnd,
    sector_1: SONG_CUES.sector1Start,
    trans_1_2: SONG_CUES.trans12Start,
    sector_2: SONG_CUES.sector2Start,
    trans_2_3: SONG_CUES.trans23Start,
    sector_3: SONG_CUES.sector3Start,
    pem_flash: SONG_CUES.pemFlashStart,
    pem_fall: SONG_CUES.pemFallStart,
    black_gap: SONG_CUES.blackGapStart,
    pem_orbit: SONG_CUES.pemOrbitStart,
    space_pan: SONG_CUES.spacePanStart,
    shooting_star: SONG_CUES.shootingStarStart,
    title_fade: SONG_CUES.titleStart
};

// Unified APHYN LIES Lunar Biome Palette (reserved crimson PEM ONLY for anomalies & 04:17!)
export const PALETTE = {
    skyDeep: "#060811",
    skyMid: "#0f1526",
    skyLow: "#182238",
    starCool: "#d8ecff",
    starWarm: "#fff2cc",

    regolithDark: "#323744",
    regolithBase: "#4a505e",
    regolithMid: "#555c6c",
    regolithShadow: "#3e4350",
    regolithRim: "#747c90",
    regolithLight: "#8d96ab",

    cyan: "#6ee7ff",
    cyanSoft: "#9ce6f2",
    ivory: "#f4f2ea",
    gold: "#e5c158",
    amber: "#ffcf70",

    fault: "#d93870",
    faultHi: "#ff5ca8",

    pemDark: "#4a0612",
    pemCore: "#b80d2d",
    pemBright: "#ff2644",
    pemWhite: "#ffdbe0"
};

export const ARENA_BOUNDS = {
    minX: 54,
    maxX: 1226,
    minY: 168,
    maxY: 548,
    horizonY: 146
};

export const SQUAD_TUNING = {
    playerSpeed: 295,
    dashSpeed: 740,
    dashDur: 0.16,
    dashCd: 1.15,
    fireInterval: 0.21,
    playerBulletSpeed: 720,
    playerBulletDmg: 16,
    allyFireInterval: 0.85,
    allyBulletDmg: 4,
    playerMaxHp: 100,
    skipHoldSec: 1.05
};

export const GLOBAL_DASH_TUNING = {
    speed: 720,
    iFrames: 0.24,
    cooldown: 1.55
};

export const SCROLL_SPEEDS = {
    trans12: 1120,
    trans23: 240
};

export const SECTOR_CONFIG = {
    1: {
        name: "PERÍMETRO EXTERIOR",
        bunkerScale: 0.50,
        bunkerRedPulse: 0.0,
        waves: [
            { count: 3, roleMix: ["patrol", "patrol", "patrol"], hp: 36 },
            { count: 4, roleMix: ["patrol", "erratic", "patrol", "patrol"], hp: 38 }
        ],
        rocks: []
    },
    trans_1_2: {
        duration: 8.5,
        debrisTimes: []
    },
    2: {
        name: "CUENCA DE ANTENAS",
        bunkerScale: 0.86,
        bunkerRedPulse: 0.30,
        waves: [
            { count: 4, roleMix: ["patrol", "lunger", "patrol", "lunger"], hp: 44 },
            { count: 5, roleMix: ["lunger", "erratic", "patrol", "lunger", "patrol"], hp: 46 }
        ],
        rocks: []
    },
    trans_2_3: {
        duration: 24.0,
        debrisTimes: []
    },
    3: {
        name: "ACCESO AL BÚNKER",
        bunkerScale: 1.42,
        bunkerRedPulse: 0.78,
        waves: [
            { count: 4, roleMix: ["erratic", "lunger", "patrol", "lunger"], hp: 42 },
            { count: 4, roleMix: ["erratic", "lunger", "erratic", "patrol"], hp: 40 }
        ],
        rocks: []
    }
};

export const CINEMATIC_TIMING = {
    pemFlashDur: SONG_CUES.pemFallStart - SONG_CUES.pemFlashStart,           // 3.0 s
    pemFallDur: SONG_CUES.blackGapStart - SONG_CUES.pemFallStart,           // 7.0 s
    blackGapDur: SONG_CUES.pemOrbitStart - SONG_CUES.blackGapStart,         // 0.6 s
    pemOrbitDur: SONG_CUES.spacePanStart - SONG_CUES.pemOrbitStart,         // 21.4 s (includes polar seal + stunned hold!)
    spacePanDur: SONG_CUES.shootingStarStart - SONG_CUES.spacePanStart,     // 4.5 s
    shootingStarDur: SONG_CUES.titleStart - SONG_CUES.shootingStarStart,    // 2.0 s (continues softly under title!)
    titleFadeInDur: SONG_CUES.titleHoldStart - SONG_CUES.titleStart,        // 4.5 s
    titleHoldDur: SONG_CUES.titleFadeOutStart - SONG_CUES.titleHoldStart,   // 4.5 s
    titleFadeOutDur: SONG_CUES.songEnd - SONG_CUES.titleFadeOutStart        // 5.1 s
};

export const CLOCK_TARGETS = {
    sector1Start: 0,      // 04:15:00
    trans12Start: 38,     // 04:15:38
    sector2Start: 48,     // 04:15:48
    trans23Start: 60,     // 04:16:00
    sector3Start: 82,     // 04:16:22
    finalCountdown: 116,  // 04:16:56 -> mechanical ticks to 04:17:00!
    freezeAt: 120         // 04:17:00 AM
};

// Balanced uncorrupted blue squad lineup using REAL Zona 3 chassis + Deux silhouette (0.72×) for 02!
export const SQUAD_FORMATION = [
    { id: "01", role: "shield",  pilotKind: "pilot_bastion", x: 288, y: 256, hoverPhase: 0.2, accent: "#6ec8ff" },
    { id: "02", role: "player",  pilotKind: "deux_boss",     x: 215, y: 360, hoverPhase: 1.4, accent: "#6ee7ff" },
    { id: "03", role: "railgun", pilotKind: "pilot_sniper",  x: 344, y: 392, hoverPhase: 2.7, accent: "#88e6ff" },
    { id: "04", role: "gunner",  pilotKind: "pilot_assault", x: 274, y: 478, hoverPhase: 4.0, accent: "#a2d8ff" }
];

export const SPEAKER_COLORS = {
    central: "#9ce6f2",
    "01": "#b7c9df",
    "02": "#6ee7ff",
    "03": "#a9d6b8",
    "04": "#e5c158",
    system: "#ff5c72"
};

export function formatLunarClock(totalSec) {
    const clamped = Math.max(0, Math.min(CLOCK_TARGETS.freezeAt, Math.floor(totalSec)));
    const totalMin = 15 + Math.floor(clamped / 60);
    const sec = clamped % 60;
    const mm = String(totalMin).padStart(2, "0");
    const ss = String(sec).padStart(2, "0");
    return {
        short: `04:${mm} AM`,
        full: `04:${mm}:${ss} AM`,
        mm: totalMin,
        ss
    };
}
