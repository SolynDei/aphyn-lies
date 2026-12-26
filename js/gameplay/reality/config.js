// Zona 3 — La Realidad: Constants, Broken Cover Layouts & 3-Part Definitions (DOM-free)
import { buildCityObstacles } from "../reality-city-layout.js";

export const PANEL_SZ = 96;

// Exact multiples of 16 AND 96 -> 9984 x 6720 px (3.03x larger than 5760x3840!)
export const REALITY_W = 4992;
export const REALITY_H = 3360;
export const REALITY_HUB_W = 368;
export const REALITY_HUB_H = 192;
export const REALITY_WALL_TOP = 188;

// Single source of truth for Part I Central Lake & Wooden Footbridge collision/rendering
export const FLOWER_POND = { cx: 0, cy: 320, rx: 460, ry: 272, bridgeHalfW: 78 };

// Pillar Defense parameters — 3 smaller concentric rings & ~9x slower survival charge!
export const PILLAR_INNER_R = 200;     // Ring 1: Core fast charge
export const PILLAR_MID_R = 360;       // Ring 2: Balanced medium charge
export const PILLAR_OUTER_R = 540;     // Ring 3: Outer slow kite zone (beyond = drain!)
export const PILLAR_FAST_R = PILLAR_INNER_R; // Backwards alias
export const PILLAR_SLOW_R = PILLAR_OUTER_R; // Backwards alias
export const PILLAR_START_CHARGE = 10;
export const PILLAR_INNER_RATE = 1.61; // +24% faster (was 1.3 %/s)
export const PILLAR_MID_RATE = 0.87;   // +24% faster (was 0.7 %/s)
export const PILLAR_OUTER_RATE = 0.35; // +24% faster (was 0.28 %/s)
export const PILLAR_KILL_CHARGE_BONUS = 1; // +1% charge per defeated enemy during active defense
export const PILLAR_DRAIN_RATE = 2.8;  // %/s when beyond outer ring
export const PILLAR_MAX_ENEMIES = 10;

// Ambient roaming enemy limits & slower intervals per Part (ALWAYS active in Zona 3!)
export const REALITY_AMBIENT_CAPS = { 1: 4, 2: 6, 3: 8 };
export const REALITY_AMBIENT_INTERVALS = { 1: 8.5, 2: 7.2, 3: 6.2 };

export const REALITY_PART_CARDS = {
    1: { kicker: "ZONA 3 // LA REALIDAD", code: "3-I", name: "CAMPO DE FLORES SIMULADO", variant: "" },
    2: { kicker: "ZONA 3 // LA REALIDAD", code: "3-II", name: "SUPERFICIE LUNAR PROYECTADA", variant: "" },
    3: { kicker: "ZONA 3 // LA REALIDAD", code: "3-III", name: "CIUDAD SILENCIOSA (04:17)", variant: "" },
    int1: { kicker: "INTERMEDIO I // BASTIDORES", code: "NODO A", name: "DETRÁS DE LAS PANTALLAS", variant: "is-pasillo" },
    int2: { kicker: "INTERMEDIO II // BASTIDORES", code: "NODO B", name: "DETRÁS DE LAS PANTALLAS", variant: "is-pasillo" },
    int3: { kicker: "INTERMEDIO III // ANTESALA FINAL", code: "NODO C", name: "ÚLTIMO UMBRAL · 04:17", variant: "is-pasillo" }
};

// Deterministic solid damaged/no-screen cover structures spread across 9984x6720
// Carefully positioned clear of spawn, exit, pillar defense rings, and Part I lake/bridge!
export const REALITY_BROKEN_PANELS = {
    1: [
        // West meadow cover clusters
        { cx: -38, cy: -14, level: "full" }, { cx: -37, cy: -14, level: "crack" }, { cx: -38, cy: -13, level: "glitch" },
        { cx: -24, cy: 18, level: "full" },  { cx: -23, cy: 18, level: "dead" },   { cx: -25, cy: 19, level: "crack" },
        { cx: -42, cy: 6, level: "dead" },   { cx: -36, cy: -22, level: "crack" }, { cx: -16, cy: -18, level: "full" },
        { cx: -44, cy: 22, level: "glitch" }, { cx: -19, cy: -2, level: "full" },  { cx: -32, cy: 24, level: "dead" },
        // Midfield & flanks (clear of central pond & bridge!)
        { cx: -11, cy: 12, level: "glitch" }, { cx: -10, cy: 12, level: "crack" }, { cx: 10, cy: 11, level: "full" },
        { cx: 11, cy: 11, level: "dead" },    { cx: 7, cy: 22, level: "full" },    { cx: -9, cy: 23, level: "dead" },
        { cx: 14, cy: -16, level: "glitch" }, { cx: -12, cy: -22, level: "crack" }, { cx: 10, cy: -24, level: "full" },
        { cx: -14, cy: 28, level: "full" },   { cx: 13, cy: 27, level: "crack" },  { cx: -22, cy: -25, level: "dead" },
        // East orchard failure zone
        { cx: 21, cy: -6, level: "full" },   { cx: 22, cy: -6, level: "glitch" }, { cx: 23, cy: -5, level: "crack" },
        { cx: 36, cy: 14, level: "full" },   { cx: 37, cy: 14, level: "crack" },  { cx: 40, cy: -14, level: "dead" },
        { cx: 30, cy: 22, level: "dead" },   { cx: 42, cy: -2, level: "full" },   { cx: 24, cy: -22, level: "crack" },
        { cx: 41, cy: 24, level: "glitch" }, { cx: 16, cy: 16, level: "crack" },  { cx: 33, cy: -24, level: "full" }
    ],
    2: [
        // West mare breach
        { cx: -40, cy: -18, level: "full" }, { cx: -39, cy: -18, level: "glitch" }, { cx: -40, cy: -17, level: "dead" },
        { cx: -22, cy: -4, level: "crack" }, { cx: -21, cy: -4, level: "full" },    { cx: -12, cy: 4, level: "glitch" },
        { cx: -36, cy: 19, level: "full" },  { cx: -35, cy: 19, level: "crack" },   { cx: -21, cy: 24, level: "dead" },
        { cx: -44, cy: 2, level: "full" },   { cx: -28, cy: 27, level: "crack" },   { cx: -31, cy: -26, level: "crack" },
        // Central landing camp & crater ridge
        { cx: -8, cy: -18, level: "full" },  { cx: -7, cy: -18, level: "dead" },    { cx: 8, cy: -10, level: "crack" },
        { cx: 9, cy: -10, level: "glitch" }, { cx: -5, cy: 12, level: "full" },     { cx: 13, cy: 16, level: "crack" },
        { cx: 14, cy: 16, level: "dead" },   { cx: 4, cy: 22, level: "glitch" },    { cx: -10, cy: -26, level: "dead" },
        { cx: -15, cy: 15, level: "full" },  { cx: 16, cy: -24, level: "dead" },    { cx: -6, cy: 2, level: "dead" },
        // East observatory blackout
        { cx: 22, cy: -19, level: "full" },  { cx: 23, cy: -19, level: "crack" },   { cx: 38, cy: -4, level: "full" },
        { cx: 39, cy: -4, level: "glitch" }, { cx: 40, cy: -3, level: "dead" },     { cx: 34, cy: 21, level: "full" },
        { cx: 35, cy: 21, level: "dead" },   { cx: 42, cy: -19, level: "crack" },   { cx: 18, cy: 2, level: "dead" },
        { cx: 44, cy: 14, level: "glitch" }, { cx: 21, cy: 26, level: "full" },     { cx: 43, cy: 24, level: "crack" }
    ],
    3: [
        // West district tears
        { cx: -42, cy: -16, level: "full" }, { cx: -41, cy: -16, level: "glitch" }, { cx: -42, cy: -15, level: "crack" },
        { cx: -24, cy: 20, level: "full" },  { cx: -23, cy: 20, level: "dead" },    { cx: -36, cy: 5, level: "glitch" },
        { cx: -16, cy: -10, level: "crack" }, { cx: -15, cy: -10, level: "full" },  { cx: -43, cy: 24, level: "dead" },
        { cx: -44, cy: -1, level: "dead" },  { cx: -24, cy: -25, level: "full" },   { cx: -12, cy: -24, level: "crack" },
        // Downtown plaza & avenues
        { cx: -9, cy: 8, level: "full" },    { cx: -8, cy: 8, level: "dead" },      { cx: 8, cy: 8, level: "glitch" },
        { cx: 9, cy: 8, level: "crack" },    { cx: -5, cy: -18, level: "full" },    { cx: 7, cy: -20, level: "dead" },
        { cx: 6, cy: 22, level: "crack" },   { cx: -10, cy: 24, level: "glitch" },  { cx: 11, cy: -4, level: "dead" },
        { cx: -12, cy: 18, level: "full" },  { cx: 14, cy: 18, level: "full" },     { cx: -14, cy: -2, level: "dead" },
        // East avenue collapse
        { cx: 20, cy: -16, level: "full" },  { cx: 21, cy: -16, level: "crack" },   { cx: 36, cy: -6, level: "full" },
        { cx: 37, cy: -6, level: "glitch" }, { cx: 38, cy: -5, level: "dead" },     { cx: 34, cy: 22, level: "full" },
        { cx: 35, cy: 22, level: "dead" },   { cx: 42, cy: -20, level: "crack" },   { cx: 18, cy: 6, level: "crack" },
        { cx: 42, cy: 18, level: "glitch" }, { cx: 24, cy: -26, level: "dead" },    { cx: 44, cy: 2, level: "full" }
    ]
};

export const REALITY_PARTS = {
    1: {
        id: "flowers",
        name: "CAMPO DE FLORES SIMULADO",
        shortName: "CAMPO DE FLORES",
        guideColor: "#98dbab",
        accent: "#76d694",
        spawn: { x: 0, y: 2900 },
        exit: { x: 0, y: -2560 },
        pillars: [
            {
                id: "reality_p1_w", code: "PILAR I", x: -2880, y: 760,
                arenaR: PILLAR_FAST_R, label: "ACTIVAR Y DEFENDER PILAR OESTE",
                reward: { kind: "gold", amount: 28, label: "+28 ORO" },
                waves: [
                    ["pilot_assault", "pilot_assault", "pilot_bastion"],
                    ["pilot_assault", "pilot_bastion", "pilot_assault"]
                ]
            },
            {
                id: "reality_p1_e", code: "PILAR II", x: 2880, y: 520,
                arenaR: PILLAR_FAST_R, label: "ACTIVAR Y DEFENDER PILAR ESTE",
                reward: { kind: "gold", amount: 30, label: "+30 ORO" },
                waves: [
                    ["pilot_assault", "pilot_assault", "pilot_assault"],
                    ["pilot_bastion", "pilot_assault", "pilot_bastion"]
                ]
            },
            {
                id: "reality_p1_n", code: "PILAR III", x: -120, y: -1180,
                arenaR: PILLAR_FAST_R, label: "ACTIVAR Y DEFENDER PILAR NORTE",
                reward: { kind: "flower", amount: 1, label: "+1 FLOR" },
                waves: [
                    ["pilot_assault", "pilot_bastion", "pilot_assault"],
                    ["pilot_assault", "pilot_bastion", "pilot_assault"]
                ]
            }
        ],
        obstacles: [
            { id: "r1_t1", kind: "sim_tree", x: -640, y: 2740, r: 30, broken: false },
            { id: "r1_t2", kind: "sim_tree", x: 660, y: 2720, r: 30, broken: true },
            { id: "r1_b1", kind: "sim_bush", x: -420, y: 2380, r: 22, broken: false },
            { id: "r1_b2", kind: "sim_bush", x: 440, y: 2360, r: 22, broken: false },
            { id: "r1_t3", kind: "sim_tree", x: -1960, y: 2480, r: 30, broken: false },
            { id: "r1_t4", kind: "sim_tree", x: 2040, y: 2440, r: 30, broken: false },
            { id: "r1_r1", kind: "sim_rock", x: -2480, y: 1960, r: 24, broken: true },
            { id: "r1_r2", kind: "sim_rock", x: 2560, y: 1920, r: 24, broken: false },
            { id: "r1_t5", kind: "sim_tree", x: -1580, y: 1460, r: 30, broken: false },
            { id: "r1_b3", kind: "sim_bush", x: -1020, y: 1960, r: 22, broken: false },
            { id: "r1_t6", kind: "sim_tree", x: -3960, y: 1420, r: 30, broken: true },
            { id: "r1_t7", kind: "sim_tree", x: -4080, y: -220, r: 30, broken: false },
            { id: "r1_p1", kind: "sim_projector", x: -4180, y: -1680, r: 28, broken: true },
            { id: "r1_t8", kind: "sim_tree", x: -3120, y: -1820, r: 30, broken: false },
            { id: "r1_r3", kind: "sim_rock", x: -2060, y: -1120, r: 24, broken: true },
            { id: "r1_t9", kind: "sim_tree", x: -1380, y: -320, r: 30, broken: false },
            // Shoreline around central lake (outside bridge!)
            { id: "r1_r4", kind: "sim_rock", x: -640, y: 280, r: 24, broken: false },
            { id: "r1_r5", kind: "sim_rock", x: 640, y: 290, r: 24, broken: true },
            { id: "r1_b4", kind: "sim_bush", x: -580, y: 660, r: 22, broken: false },
            { id: "r1_b5", kind: "sim_bush", x: 580, y: 640, r: 22, broken: false },
            // East orchard & north sanctuary flanks
            { id: "r1_t10", kind: "sim_tree", x: 1620, y: 1420, r: 30, broken: true },
            { id: "r1_t11", kind: "sim_tree", x: 1840, y: -260, r: 30, broken: false },
            { id: "r1_t12", kind: "sim_tree", x: 3920, y: 1320, r: 30, broken: false },
            { id: "r1_t13", kind: "sim_tree", x: 4040, y: -420, r: 30, broken: true },
            { id: "r1_p2", kind: "sim_projector", x: 4160, y: -1680, r: 28, broken: true },
            { id: "r1_t14", kind: "sim_tree", x: 3040, y: -1780, r: 30, broken: false },
            { id: "r1_r6", kind: "sim_rock", x: 2040, y: -1240, r: 24, broken: false },
            { id: "r1_t15", kind: "sim_tree", x: -840, y: -2420, r: 30, broken: false },
            { id: "r1_t16", kind: "sim_tree", x: 840, y: -2420, r: 30, broken: true },
            { id: "r1_p3", kind: "sim_projector", x: -1820, y: -2620, r: 28, broken: true },
            { id: "r1_p4", kind: "sim_projector", x: 1820, y: -2620, r: 28, broken: true },
            { id: "r1_b6", kind: "sim_bush", x: 1120, y: -1940, r: 22, broken: false },
            { id: "r1_t17", kind: "sim_tree", x: -3480, y: 2460, r: 30, broken: false },
            { id: "r1_t18", kind: "sim_tree", x: 3560, y: 2440, r: 30, broken: true }
        ]
    },
    2: {
        id: "moon",
        name: "SUPERFICIE LUNAR PROYECTADA",
        shortName: "SUPERFICIE LUNAR",
        guideColor: "#9ce6f2",
        accent: "#6ee7ff",
        spawn: { x: 0, y: 2900 },
        exit: { x: 0, y: -2560 },
        pillars: [
            {
                id: "reality_p2_sw", code: "PILAR I", x: -2980, y: 1080,
                arenaR: PILLAR_FAST_R, label: "ACTIVAR Y DEFENDER CRÁTER SUR",
                reward: { kind: "gold", amount: 30, label: "+30 ORO" },
                waves: [
                    ["pilot_assault", "pilot_sniper", "pilot_bastion"],
                    ["pilot_assault", "pilot_mortar", "pilot_sniper"]
                ]
            },
            {
                id: "reality_p2_se", code: "PILAR II", x: 2920, y: 1220,
                arenaR: PILLAR_FAST_R, label: "ACTIVAR Y DEFENDER CAMPAMENTO",
                reward: { kind: "gold", amount: 32, label: "+32 ORO" },
                waves: [
                    ["pilot_bastion", "pilot_mortar", "pilot_assault"],
                    ["pilot_sniper", "pilot_assault", "pilot_mortar"]
                ]
            },
            {
                id: "reality_p2_nw", code: "PILAR III", x: -2740, y: -1160,
                arenaR: PILLAR_FAST_R, label: "ACTIVAR Y DEFENDER MAR OSCURO",
                reward: { kind: "gold", amount: 34, label: "+34 ORO" },
                waves: [
                    ["pilot_assault", "pilot_sniper", "pilot_mortar"],
                    ["pilot_bastion", "pilot_sniper", "pilot_assault"]
                ]
            },
            {
                id: "reality_p2_ne", code: "PILAR IV", x: 2880, y: -1080,
                arenaR: PILLAR_FAST_R, label: "ACTIVAR Y DEFENDER OBSERVATORIO",
                reward: { kind: "flower", amount: 2, label: "+2 FLORES" },
                waves: [
                    ["pilot_bastion", "pilot_sniper", "pilot_mortar"],
                    ["pilot_assault", "pilot_mortar", "pilot_sniper", "pilot_bastion"]
                ]
            }
        ],
        obstacles: [
            { id: "r2_lander", kind: "lunar_lander", x: 1280, y: 2140, r: 34, broken: false },
            { id: "r2_flag", kind: "lunar_flag", x: 920, y: 2380, r: 16, broken: false },
            { id: "r2_sol1", kind: "lunar_solar", x: 1620, y: 2420, r: 30, broken: false },
            { id: "r2_sol2", kind: "lunar_solar", x: 540, y: 2100, r: 30, broken: true },
            { id: "r2_b1", kind: "lunar_boulder", x: -960, y: 2420, r: 30, broken: false },
            { id: "r2_b2", kind: "lunar_boulder", x: -2020, y: 1960, r: 30, broken: true },
            { id: "r2_d1", kind: "lunar_dish", x: -3980, y: 1420, r: 32, broken: true },
            { id: "r2_b3", kind: "lunar_boulder", x: -3880, y: -320, r: 30, broken: false },
            { id: "r2_p1", kind: "sim_projector", x: -4180, y: -1680, r: 28, broken: true },
            { id: "r2_sol3", kind: "lunar_solar", x: -1580, y: -1680, r: 30, broken: true },
            { id: "r2_d2", kind: "lunar_dish", x: -980, y: -2360, r: 32, broken: false },
            { id: "r2_b4", kind: "lunar_boulder", x: 60, y: 1180, r: 30, broken: false },
            { id: "r2_d3", kind: "lunar_dish", x: 880, y: 480, r: 32, broken: true },
            { id: "r2_b5", kind: "lunar_boulder", x: 560, y: -720, r: 30, broken: false },
            { id: "r2_sol4", kind: "lunar_solar", x: -580, y: 740, r: 30, broken: false },
            { id: "r2_b6", kind: "lunar_boulder", x: 3860, y: 1860, r: 30, broken: false },
            { id: "r2_d4", kind: "lunar_dish", x: 4040, y: 240, r: 32, broken: true },
            { id: "r2_p2", kind: "sim_projector", x: 4160, y: -1680, r: 28, broken: true },
            { id: "r2_sol5", kind: "lunar_solar", x: 1840, y: -1820, r: 30, broken: false },
            { id: "r2_b7", kind: "lunar_boulder", x: 1080, y: -2360, r: 30, broken: true },
            { id: "r2_p3", kind: "sim_projector", x: -2120, y: -2580, r: 28, broken: true },
            { id: "r2_p4", kind: "sim_projector", x: 2120, y: -2580, r: 28, broken: true },
            { id: "r2_b8", kind: "lunar_boulder", x: 2280, y: 220, r: 30, broken: false },
            { id: "r2_b9", kind: "lunar_boulder", x: -2680, y: 80, r: 30, broken: true },
            { id: "r2_d5", kind: "lunar_dish", x: -3420, y: 2480, r: 32, broken: false },
            { id: "r2_sol6", kind: "lunar_solar", x: 3360, y: 2520, r: 30, broken: true }
        ]
    },
    3: {
        id: "city",
        name: "CIUDAD SILENCIOSA (04:17)",
        shortName: "CIUDAD SILENCIOSA",
        guideColor: "#e5c158",
        accent: "#f5d796",
        spawn: { x: 0, y: 2900 },
        exit: { x: 0, y: -2560 },
        pillars: [
            {
                id: "reality_p3_sw", code: "PILAR I", x: -3080, y: 1320,
                arenaR: PILLAR_FAST_R, label: "ACTIVAR Y DEFENDER CALLEJÓN OESTE",
                reward: { kind: "gold", amount: 36, label: "+36 ORO" },
                waves: [
                    ["pilot_assault", "pilot_blade", "pilot_pod"],
                    ["pilot_bastion", "pilot_sniper", "pilot_blade"]
                ]
            },
            {
                id: "reality_p3_se", code: "PILAR II", x: 3040, y: 1280,
                arenaR: PILLAR_FAST_R, label: "ACTIVAR Y DEFENDER ESTACIÓN ESTE",
                reward: { kind: "gold", amount: 38, label: "+38 ORO" },
                waves: [
                    ["pilot_mortar", "pilot_blade", "pilot_pod"],
                    ["pilot_bastion", "pilot_assault", "pilot_sniper"]
                ]
            },
            {
                id: "reality_p3_nw", code: "PILAR III", x: -2980, y: -1320,
                arenaR: PILLAR_FAST_R, label: "ACTIVAR Y DEFENDER MIRADOR 04:17",
                reward: { kind: "flower", amount: 2, label: "+2 FLORES" },
                waves: [
                    ["pilot_blade", "pilot_sniper", "pilot_pod"],
                    ["pilot_bastion", "pilot_mortar", "pilot_blade"]
                ]
            },
            {
                id: "reality_p3_ne", code: "PILAR IV", x: 3060, y: -1280,
                arenaR: PILLAR_FAST_R, label: "ACTIVAR Y DEFENDER DISTRITO NORTE",
                reward: { kind: "gold", amount: 46, label: "+46 ORO" },
                waves: [
                    ["pilot_blade", "pilot_bastion", "pilot_mortar", "pilot_pod"],
                    ["pilot_sniper", "pilot_blade", "pilot_assault", "pilot_pod"]
                ]
            }
        ],
        obstacles: buildCityObstacles()
    }
};

// === SOLID COLLISION HELPERS: Broken LED panels = tactical cover walls; Part I lake water = impassable! ===
