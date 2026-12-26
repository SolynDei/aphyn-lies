// Zona 3 — «La Realidad» (9984x6720 Simulation Hall: 3 Semi-Open Maps + Backstage Intermissions)
// Purely DOM-free & headless-testable in Node.js!
// Core loop: Explore -> activate pillar -> survive incoming waves while charging (faster inside circle, drains if far!)
// -> at 100% spawning stops -> defeat remaining stray enemies -> pillar unlocks -> exit unlocks!

import { VoxelMap } from "../engine/voxel-map.js";
import { persistSave } from "../core/save.js";
import { ENEMY_REGISTRY, HP_PER_HEART } from "../data/enemies-config.js";
import { getExploreSpeedMult, buildPasilloShopStock } from "../data/catalog.js";
import { getRealityMusicKey } from "../data/music-scores.js";
import { resetIntermissionGuests, decideIntermissionGuests } from "./hub/intermission-guests.js";
import { pushPickupPulse } from "../ui/hud-and-scanner.js";
import { buildCityObstacles } from "./reality-city-layout.js";
import { getRealityEnemyBaseHp, updateRealityHazards } from "./reality-enemies.js";
import { startDeuxBoss } from "./deux-boss.js";
import { getRealityConsoleLines } from "../dialogue/story/reality.js";
import {
    createRealityEvents, appendRealityEventStations,
    interactRealityEventStation, updateRealityEventsTick
} from "./reality-events.js";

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
export const PILLAR_INNER_RATE = 1.3;  // %/s (~69s holding inner ring)
export const PILLAR_MID_RATE = 0.7;    // %/s (~128s holding mid ring)
export const PILLAR_OUTER_RATE = 0.28; // %/s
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
export function isPointInRealityCover(reality, x, y, r = 0) {
    if (!reality) return false;
    for (const bp of (reality.brokenPanels || [])) {
        const px = bp.cx * PANEL_SZ;
        const py = bp.cy * PANEL_SZ;
        if (x + r > px && x - r < px + PANEL_SZ && y + r > py && y - r < py + PANEL_SZ) return true;
    }
    for (const ev of (reality.panelEvents || [])) {
        if (ev.phase === "rising" && ev.t < ev.dur * 0.82) {
            const px = ev.cx * PANEL_SZ;
            const py = ev.cy * PANEL_SZ;
            if (x + r > px && x - r < px + PANEL_SZ && y + r > py && y - r < py + PANEL_SZ) return true;
        }
    }
    return false;
}

export function resolveCircleVsRect(ent, entR, rx, ry, rw, rh) {
    const nearX = Math.max(rx, Math.min(ent.x, rx + rw));
    const nearY = Math.max(ry, Math.min(ent.y, ry + rh));
    const dx = ent.x - nearX;
    const dy = ent.y - nearY;
    const d2 = dx * dx + dy * dy;
    if (d2 >= entR * entR) return false;

    if (d2 > 0.0001) {
        const d = Math.sqrt(d2);
        const push = entR - d;
        ent.x += (dx / d) * push;
        ent.y += (dy / d) * push;
    } else {
        // Center landed strictly inside panel -> eject through nearest edge
        const left = ent.x - rx;
        const right = rx + rw - ent.x;
        const top = ent.y - ry;
        const bot = ry + rh - ent.y;
        const m = Math.min(left, right, top, bot);
        if (m === left) ent.x = rx - entR;
        else if (m === right) ent.x = rx + rw + entR;
        else if (m === top) ent.y = ry - entR;
        else ent.y = ry + rh + entR;
    }
    return true;
}

export function resolvePondWaterCollision(ent, entR) {
    const { cx, cy, rx, ry, bridgeHalfW } = FLOWER_POND;
    // Wooden bridge lets player & enemies cross cleanly north-south over the water!
    if (Math.abs(ent.x - cx) <= bridgeHalfW - entR * 0.25) return false;

    const ex = rx + entR;
    const ey = ry + entR;
    const nx = (ent.x - cx) / ex;
    const ny = (ent.y - cy) / ey;
    const ellipD = Math.hypot(nx, ny);
    if (ellipD >= 1) return false;

    // Also allow stepping smoothly off onto the bridge if near bridge side edge
    if (Math.abs(ent.x - cx) < bridgeHalfW + 18 && Math.abs(ent.y - cy) < ry - 12) {
        ent.x = cx + (ent.x >= cx ? (bridgeHalfW - entR * 0.25) : -(bridgeHalfW - entR * 0.25));
        return true;
    }

    if (ellipD > 0.0001) {
        ent.x = cx + (nx / ellipD) * ex;
        ent.y = cy + (ny / ellipD) * ey;
    } else {
        ent.y = cy + ey;
    }
    return true;
}

export function resolveRealitySolidCollisions(reality, ent, entR = 13) {
    if (!reality || !ent) return;
    // 1. Clamp inside simulation outer walls & below panoramic north screen
    const marginX = REALITY_W - 28;
    const minY = -REALITY_H + REALITY_WALL_TOP + 26;
    const maxY = REALITY_H - 34;
    if (ent.x < -marginX) ent.x = -marginX;
    if (ent.x > marginX) ent.x = marginX;
    if (ent.y < minY) ent.y = minY;
    if (ent.y > maxY) ent.y = maxY;

    // 2. Solid damaged / no-screen LED floor panels (cover structures!) & ascending subfloor pits
    for (const bp of (reality.brokenPanels || [])) {
        resolveCircleVsRect(ent, entR, bp.cx * PANEL_SZ, bp.cy * PANEL_SZ, PANEL_SZ, PANEL_SZ);
    }
    for (const ev of (reality.panelEvents || [])) {
        if (ev.phase === "rising" && ev.t < ev.dur * 0.82) {
            resolveCircleVsRect(ent, entR, ev.cx * PANEL_SZ, ev.cy * PANEL_SZ, PANEL_SZ, PANEL_SZ);
        }
    }

    // 3. Part I central lake water (walk ONLY on the wooden bridge!)
    if (reality.part === 1) {
        resolvePondWaterCollision(ent, entR);
    }

    // 4. Solid decorative obstacles & rectangular urban architecture (buildings, buses, metro, shelters)
    for (const obs of (reality.obstacles || [])) {
        if (obs.hw && obs.hh) {
            resolveCircleVsRect(ent, entR, obs.x - obs.hw, obs.y - obs.hh, obs.hw * 2, obs.hh * 2);
        } else {
            const dx = ent.x - obs.x, dy = ent.y - obs.y;
            const d = Math.hypot(dx, dy);
            const minDist = obs.r + entR;
            if (d > 0 && d < minDist) {
                const push = minDist - d;
                ent.x += (dx / d) * push;
                ent.y += (dy / d) * push;
            }
        }
    }
}

export function createRealityState(partNum = 1) {
    const part = Math.max(1, Math.min(3, partNum || 1));
    const cfg = REALITY_PARTS[part];
    const state = {
        part,
        partId: cfg.id,
        partName: cfg.name,
        shortName: cfg.shortName,
        guideColor: cfg.guideColor,
        accent: cfg.accent,
        pillars: cfg.pillars.map((p) => ({
            ...p,
            state: "locked", // locked | active (charging w/ waves) | cleanup (100% charged, no more spawns!) | cleared
            charge: 0,
            waveIndex: 0,
            waveTimer: 0,
            zoneStatus: "idle", // idle | fast | slow | drain | cleanup
            drainWarn: false
        })),
        activePillarId: null,
        exitUnlocked: false,
        exitPos: { ...cfg.exit },
        obstacles: cfg.obstacles.map((o) => ({ ...o })),
        brokenPanels: (REALITY_BROKEN_PANELS[part] || []).map((b) => ({ ...b })),
        panelEvents: [],     // Active glitch-shutdown & hydraulic-rising transitions
        panelShiftTimer: 0,  // Periodic shifting floor cadence while pillar is active
        ambientTimer: 3.0,   // Initial scout pair shortly after entering each Part
        guidePulseT: 0,
        events: null
    };
    state.events = createRealityEvents(part, state);
    return state;
}

export function buildRealityLamps(reality, cfg) {
    const lamps = [
        { anchorC: 0, anchorR: 0, x: cfg.spawn.x, y: cfg.spawn.y, nx: 0, ny: 1, radius: 290, flickerPhase: 0.3, broken: false },
        { anchorC: 0, anchorR: 0, x: cfg.exit.x, y: cfg.exit.y, nx: 0, ny: 1, radius: 320, flickerPhase: 1.4, broken: false }
    ];
    for (let i = 0; i < (reality.pillars?.length || 0); i++) {
        const p = reality.pillars[i];
        lamps.push({ anchorC: 0, anchorR: 0, x: p.x, y: p.y, nx: 0, ny: 1, radius: 270, flickerPhase: i * 1.1, broken: false });
    }
    if (reality.events?.monolith) {
        const m = reality.events.monolith;
        lamps.push({ anchorC: 0, anchorR: 0, x: m.x, y: m.y, nx: 0, ny: 1, radius: 220, flickerPhase: 0.9, broken: false });
    }
    if (reality.part === 3 || cfg?.id === "city") {
        for (const o of (reality.obstacles || [])) {
            if (o.broken) continue;
            if (o.kind === "city_lamp") {
                lamps.push({ anchorC: 0, anchorR: 0, x: o.x, y: o.y - 24, nx: 0, ny: 1, radius: 235, flickerPhase: (o.x * 0.01) % 6, broken: false });
            } else if (o.kind === "city_metro" || o.kind === "city_busstop") {
                lamps.push({ anchorC: 0, anchorR: 0, x: o.x, y: o.y, nx: 0, ny: 1, radius: 195, flickerPhase: (o.y * 0.01) % 6, broken: false });
            } else if (o.kind === "city_vending") {
                lamps.push({ anchorC: 0, anchorR: 0, x: o.x, y: o.y, nx: 0, ny: 1, radius: 135, flickerPhase: (o.x * 0.02) % 6, broken: false });
            }
        }
    }
    return lamps;
}

// Polyomino shapes (2 & 3 connected tiles -> pairs, bars & L-corners for tactical structures!)
const POLY_SHAPES = [
    [[0, 0], [1, 0]],
    [[0, 0], [0, 1]],
    [[0, 0], [1, 0], [2, 0]],
    [[0, 0], [0, 1], [0, 2]],
    [[0, 0], [1, 0], [0, 1]],
    [[0, 0], [1, 0], [1, 1]],
    [[0, 0], [0, 1], [1, 1]],
    [[1, 0], [0, 1], [1, 1]]
];

// Schedule dynamic polyomino clusters shutting down (glitch warning!) AND broken tiles rising back up!
export function triggerDynamicPanelShift(g, pillar, { isActivation = false } = {}) {
    const r = g.reality;
    if (!r || !pillar) return { shutting: [], rising: [] };
    if (!Array.isArray(r.panelEvents)) r.panelEvents = [];

    const maxCx = Math.floor(REALITY_W / PANEL_SZ) - 2;
    const minCy = Math.ceil((-REALITY_H + REALITY_WALL_TOP + 24) / PANEL_SZ) + 1;
    const maxCy = Math.floor(REALITY_H / PANEL_SZ) - 2;
    const levels = ["full", "crack", "glitch", "dead"];
    const cfg = REALITY_PARTS[r.part];

    const isOccupied = (cx, cy) =>
        r.brokenPanels.some((b) => b.cx === cx && b.cy === cy) ||
        r.panelEvents.some((ev) => ev.cx === cx && ev.cy === cy);

    const isTileSafe = (cx, cy) => {
        if (Math.abs(cx) > maxCx || cy < minCy || cy > maxCy) return false;
        if (isOccupied(cx, cy)) return false;
        const wx = cx * PANEL_SZ + PANEL_SZ / 2;
        const wy = cy * PANEL_SZ + PANEL_SZ / 2;
        if (cfg && Math.hypot(wx - cfg.spawn.x, wy - cfg.spawn.y) < 260) return false;
        if (cfg && Math.hypot(wx - cfg.exit.x, wy - cfg.exit.y) < 260) return false;
        if (r.pillars.some((p) => Math.hypot(wx - p.x, wy - p.y) < 205)) return false;
        if (g.ship && Math.hypot(wx - g.ship.x, wy - g.ship.y) < 140) return false;
        if (r.obstacles.some((o) => Math.hypot(wx - o.x, wy - o.y) < (o.hw ? Math.max(o.hw, o.hh) + 54 : o.r + 68))) return false;
        if (r.part === 1) {
            const lx = (wx - FLOWER_POND.cx) / (FLOWER_POND.rx + 100);
            const ly = (wy - FLOWER_POND.cy) / (FLOWER_POND.ry + 100);
            if (lx * lx + ly * ly < 1) return false;
        }
        return true;
    };

    // 1. Pick 2-4 nearby broken panels to turn BACK ON (hydraulic slab rising from subfloor!)
    const rising = [];
    const wantRise = isActivation ? (2 + Math.floor(Math.random() * 2)) : (2 + Math.floor(Math.random() * 2));
    const nearbyBroken = r.brokenPanels
        .map((bp, idx) => ({ bp, idx, d: Math.hypot(bp.cx * PANEL_SZ + 48 - pillar.x, bp.cy * PANEL_SZ + 48 - pillar.y) }))
        .filter((x) => x.d < (isActivation ? 1200 : 880))
        .sort(() => Math.random() - 0.5)
        .slice(0, wantRise);

    // Remove highest indices first so splice never shifts lower indices
    nearbyBroken.sort((a, b) => b.idx - a.idx);
    for (const item of nearbyBroken) {
        const [bp] = r.brokenPanels.splice(item.idx, 1);
        const ev = { cx: bp.cx, cy: bp.cy, phase: "rising", t: 0, dur: 1.25, level: bp.level };
        r.panelEvents.push(ev);
        rising.push(ev);
    }

    // 2. Pick polyomino figures (2- & 3-tile shapes) to glitch-flicker & shut down into solid cover!
    const wantClusters = isActivation ? (4 + Math.floor(Math.random() * 2)) : (1 + Math.floor(Math.random() * 2));
    const shutting = [];
    for (let c = 0; c < wantClusters; c++) {
        for (let attempt = 0; attempt < 90; attempt++) {
            const shape = POLY_SHAPES[Math.floor(Math.random() * POLY_SHAPES.length)];
            const ang = Math.random() * Math.PI * 2;
            const dist = 230 + Math.random() * 520;
            const bx = Math.floor((pillar.x + Math.cos(ang) * dist) / PANEL_SZ);
            const by = Math.floor((pillar.y + Math.sin(ang) * dist) / PANEL_SZ);
            const coords = shape.map(([dx, dy]) => [bx + dx, by + dy]);
            if (!coords.every(([cx, cy]) => isTileSafe(cx, cy))) continue;

            // Count external broken/shutting neighbors around the whole figure -> prevent walls/traps!
            const insideSet = new Set(coords.map(([cx, cy]) => `${cx},${cy}`));
            let extNeighbors = 0;
            for (const [cx, cy] of coords) {
                for (let dy = -1; dy <= 1; dy++) {
                    for (let dx = -1; dx <= 1; dx++) {
                        if (dx === 0 && dy === 0) continue;
                        if (insideSet.has(`${cx + dx},${cy + dy}`)) continue;
                        if (isOccupied(cx + dx, cy + dy)) extNeighbors++;
                    }
                }
            }
            if (extNeighbors >= 2) continue;

            const figLevel = levels[Math.floor(Math.random() * levels.length)];
            for (const [cx, cy] of coords) {
                const ev = { cx, cy, phase: "shutting_down", t: 0, dur: isActivation ? 1.15 : 1.35, level: figLevel };
                r.panelEvents.push(ev);
                shutting.push(ev);
            }
            break;
        }
    }

    if (shutting.length || rising.length) {
        g.r2d?.addShake?.(isActivation ? 16 : 9);
        g.audio?.playSfx?.(isActivation ? "glass" : "tvglitch");
    }
    return { shutting, rising };
}

export function shatterRandomPanelsOnPillarActivate(g, pillar) {
    return triggerDynamicPanelShift(g, pillar, { isActivation: true }).shutting;
}

export function ensureRealityRun(g, directEntry = false) {
    const up = g.save?.upgrades || {};
    const lightRank = Math.max(0, Math.min(4, up.light || 0));
    const radarRank = Math.max(0, Math.min(4, up.radar || 0));
    const hasNightVision = lightRank >= 4 && radarRank >= 4 && (up.nightVision || 0) >= 1;
    const lightHaloArr = [148, 184, 226, 274, 330];
    const lightConeArr = [0.48, 0.57, 0.67, 0.79, 0.93];
    const lightDarkArr = [0.85, 0.81, 0.77, 0.73, 0.68];
    const radarRangeArr = [0, 340, 490, 660, 880];
    const radarIntArr = [0, 2.2, 1.75, 1.35, 1.0];

    if (!g.run || directEntry) {
        const baseMaxHp = (1 + (up.maxHp || 0) + (g.save?.unlockedWing ? 1 : 0)) * HP_PER_HEART;
        const skillCdFactor = Math.pow(0.91, up.skillCd || 0);
        const homingLevels = [0, 0.48, 0.92, 1.42, 1.98];
        g.run = {
            hp: Math.max(HP_PER_HEART * 2, baseMaxHp),
            maxHp: Math.max(HP_PER_HEART * 2, baseMaxHp),
            gold: directEntry ? 0 : (g.run?.gold || 0),
            goldGainMult: 1 + (up.startGold || 0) * 0.12,
            kills: directEntry ? 0 : (g.run?.kills || 0),
            elapsedSec: 0,
            tookDamage: false,
            minigameDoneThisRun: false,
            damageMult: 1 + (up.damage || 0) * 0.12,
            fireRateMult: Math.pow(0.91, up.fireRate || 0),
            moveSpeed: Math.round(455 * (1 + (up.moveSpeed || 0) * 0.085)),
            offCdMult: skillCdFactor,
            defCdMult: skillCdFactor,
            railDmgMult: 1,
            shieldDurBonus: 0,
            accuracyFactor: Math.max(0.06, 1 - (up.accuracy || 0) * 0.185),
            accuracyRank: up.accuracy || 0,
            spreadTighten: Math.max(0.58, 1 - (up.accuracy || 0) * 0.08),
            projSpeedMult: 1 + (up.projSpeed || 0) * 0.13,
            bonusPierce: up.pierce || 0,
            bonusProjectiles: up.amount || 0,
            homingRate: homingLevels[Math.min(4, up.homing || 0)] || 0,
            homingRank: up.homing || 0,
            allyDamageMult: 1 + (up.homing || 0) * 0.18,
            bonusIFrames: (up.armor || 0) * 0.25,
            armorRank: up.armor || 0,
            armorReduction: (up.armor || 0) * 3,
            lightRank,
            lightHaloR: lightHaloArr[lightRank],
            lightOuterHalf: lightConeArr[lightRank],
            lightDarkAlpha: lightDarkArr[lightRank],
            lightBoostAlpha: 0.16 + lightRank * 0.02,
            nightVision: hasNightVision,
            radarRank,
            radarRange: radarRangeArr[radarRank],
            radarInterval: radarIntArr[radarRank],
            boons: g.run?.boons || []
        };
    }
    if (!Number.isFinite(g.run.moveSpeed) || g.run.moveSpeed <= 0) g.run.moveSpeed = 455;
    if (!Number.isFinite(g.run.offCdMult) || g.run.offCdMult <= 0) g.run.offCdMult = 1;
    if (!Number.isFinite(g.run.defCdMult) || g.run.defCdMult <= 0) g.run.defCdMult = 1;
    if (!Number.isFinite(g.run.accuracyFactor)) g.run.accuracyFactor = 1;
    if (!Number.isFinite(g.run.spreadTighten)) g.run.spreadTighten = 1;
    if (!Number.isFinite(g.run.allyDamageMult)) g.run.allyDamageMult = 1;
    const exploreMult = getExploreSpeedMult(g.save);
    g.run.baseExploreSpeed = Math.round(455 * (1 + (up.moveSpeed || 0) * 0.085) * exploreMult);
    g.run.baseCombatSpeed = Math.round(355 * (1 + (up.moveSpeed || 0) * 0.085));
    g.run.moveSpeed = g.run.baseExploreSpeed;
    // Respect player's real darkness & light/nightVision upgrades in Zona 3!
    g.run.lightRank = lightRank;
    g.run.lightHaloR = lightHaloArr[lightRank];
    g.run.lightOuterHalf = lightConeArr[lightRank];
    g.run.lightDarkAlpha = lightDarkArr[lightRank];
    g.run.lightBoostAlpha = 0.16 + lightRank * 0.02;
    g.run.nightVision = hasNightVision;
}

export function rebuildRealityStations(g) {
    const r = g.reality;
    if (!r) return;
    const clearedCount = r.pillars.filter((p) => p.state === "cleared").length;
    const totalCount = r.pillars.length;
    const list = [];

    for (const p of r.pillars) {
        const stState = p.state;
        const pct = Math.round(p.charge || 0);
        const shortState = stState === "cleared"
            ? "DESBLOQUEADO"
            : (stState === "cleanup" ? "LIMPIAR RESTANTES" : (stState === "active" ? `CARGANDO ${pct}%` : "DEFENDER"));
        list.push({
            id: p.id,
            propKind: "reality_pillar",
            pillarState: stState,
            charge: p.charge || 0,
            zoneStatus: p.zoneStatus || "idle",
            icon: stState === "cleared" ? "check" : "monolith",
            x: p.x, y: p.y,
            color: stState === "cleared" ? "#98dbab" : (stState === "cleanup" ? "#ffe28a" : (stState === "active" ? "#ff6c7c" : r.guideColor)),
            shortLabel: `${p.code} · ${shortState}`,
            label: stState === "cleared"
                ? "SEÑAL ESTABLE"
                : (stState === "cleanup" ? "100% · DERROTA LOS ENEMIGOS SUELTOS" : (stState === "active" ? "MANTENTE CERCA DEL PILAR" : p.label))
        });
    }

    list.push({
        id: "reality_exit",
        propKind: "reality_exit",
        unlocked: r.exitUnlocked,
        clearedCount,
        totalCount,
        icon: "portal",
        x: r.exitPos.x, y: r.exitPos.y,
        color: r.exitUnlocked ? "#9ce6f2" : "#7c7e8c",
        shortLabel: r.exitUnlocked
            ? (r.part < 3 ? "SALIDA ABIERTA" : "NÚCLEO DE SIMULACIÓN")
            : `SALIDA SELLADA (${clearedCount}/${totalCount})`,
        label: r.exitUnlocked
            ? (r.part < 3 ? "AVANZAR AL INTERMEDIO" : "FINALIZAR RECORRIDO (DEMO ZONA 3)")
            : "DEFIENDE LOS PILARES PARA ABRIR"
    });

    appendRealityEventStations(g, list);
    g.stations = list;
}

function queuePillarWave(g, pillar) {
    const r = g.reality;
    if (!r || !pillar || pillar.state !== "active") return;
    const alive = (g.enemies || []).filter((e) => e && !e.isAlly && !e.broken && !e.dying && e.hp > 0 && e.pillarId === pillar.id).length;
    const queued = (g.pendingSpawns || []).filter((sp) => sp.pillarId === pillar.id).length;
    if (alive + queued >= PILLAR_MAX_ENEMIES) return;

    const waves = pillar.waves || [["pilot_assault", "pilot_assault", "pilot_bastion"]];
    const kinds = waves[pillar.waveIndex % waves.length];
    pillar.waveIndex += 1;
    const slots = Math.min(kinds.length, PILLAR_MAX_ENEMIES - (alive + queued));
    const baseHp = getRealityEnemyBaseHp(r.part);

    for (let idx = 0; idx < slots; idx++) {
        const kind = kinds[idx];
        const ang = (Math.PI * 2 * idx) / Math.max(1, slots) + (pillar.waveIndex * 0.55);
        const dist = 225 + (idx % 2) * 58;
        const pos = {
            x: Math.max(-REALITY_W + 90, Math.min(REALITY_W - 90, pillar.x + Math.cos(ang) * dist)),
            y: Math.max(-REALITY_H + REALITY_WALL_TOP + 60, Math.min(REALITY_H - 90, pillar.y + Math.sin(ang) * dist))
        };
        resolveRealitySolidCollisions(r, pos, 22);
        const cfg = ENEMY_REGISTRY[kind] || { hpMult: 1 };
        g.pendingSpawns.push({
            x: pos.x, y: pos.y, kind,
            pillarId: pillar.id,
            hp: Math.round(baseHp * (cfg.hpMult || 1)),
            timer: 0.45 + idx * 0.14,
            maxTimer: 0.85
        });
    }
}

// Always-active slow ambient enemies across all of Zona 3 (1-3 per batch, cap grows per Part!)
function queueAmbientRealityEnemies(g) {
    const r = g.reality;
    if (!r || !g.ship) return 0;
    const cap = REALITY_AMBIENT_CAPS[r.part] || 4;
    const aliveAmb = (g.enemies || []).filter((e) => e && e.isAmbient && !e.isAlly && !e.broken && !e.dying && e.hp > 0).length;
    const queuedAmb = (g.pendingSpawns || []).filter((sp) => sp.isAmbient).length;
    const roomLeft = cap - (aliveAmb + queuedAmb);
    if (roomLeft <= 0) return 0;

    const batchSize = Math.min(roomLeft, 1 + Math.floor(Math.random() * 3));
    const pool = r.part === 1
        ? ["pilot_assault", "pilot_assault", "pilot_bastion"]
        : (r.part === 2
            ? ["pilot_assault", "pilot_bastion", "pilot_sniper", "pilot_mortar"]
            : ["pilot_assault", "pilot_bastion", "pilot_sniper", "pilot_mortar", "pilot_blade", "pilot_pod"]);
    const baseHp = Math.round(getRealityEnemyBaseHp(r.part) * 0.85);

    for (let i = 0; i < batchSize; i++) {
        const kind = pool[Math.floor(Math.random() * pool.length)];
        const ang = Math.random() * Math.PI * 2;
        const dist = 340 + Math.random() * 190;
        const pos = {
            x: Math.max(-REALITY_W + 90, Math.min(REALITY_W - 90, g.ship.x + Math.cos(ang) * dist)),
            y: Math.max(-REALITY_H + REALITY_WALL_TOP + 60, Math.min(REALITY_H - 90, g.ship.y + Math.sin(ang) * dist))
        };
        resolveRealitySolidCollisions(r, pos, 22);
        const cfg = ENEMY_REGISTRY[kind] || { hpMult: 1 };
        g.pendingSpawns.push({
            x: pos.x, y: pos.y, kind,
            isAmbient: true,
            hp: Math.round(baseHp * (cfg.hpMult || 1)),
            timer: 0.6 + i * 0.25,
            maxTimer: 1.0
        });
    }
    return batchSize;
}

export function startRealityZone(g, { directEntry = false, partNum = 1 } = {}) {
    ensureRealityRun(g, directEntry);
    const card = REALITY_PART_CARDS[partNum] || REALITY_PART_CARDS[1];
    if (g.runStageTransition) {
        g.runStageTransition(card, () => enterRealityPart(g, partNum, { directEntry }));
    } else {
        enterRealityPart(g, partNum, { directEntry });
    }
}

export function enterRealityPart(g, partNum = 1, { directEntry = false } = {}) {
    const part = Math.max(1, Math.min(3, partNum || 1));
    ensureRealityRun(g, false);
    if (part === 1) resetIntermissionGuests(g.run, "z3");
    const cfg = REALITY_PARTS[part];

    g.mode = "COMBAT";
    g.arenaMode = "reality";
    g.dungeon = null;
    g.theater = null;
    g.deux = null;
    g.pasilloState = null;
    g.scrollCamera = true;
    g.arenaW = REALITY_W;
    g.arenaH = REALITY_H;

    g.voxelMap = new VoxelMap(REALITY_W, REALITY_H, 16);
    g.voxelMap.generateOpenRoom(false, "bunker");
    g.voxelMap.lamps = [];
    g.voxelMap.rebuildCanvas();

    g.clearRoomObjects?.();
    g.events?.emit("boss:presentationReset");

    g.reality = createRealityState(part);
    g.realityHazards = [];
    g.voxelMap.lamps = buildRealityLamps(g.reality, cfg);
    g.rebuildRealityStations = () => rebuildRealityStations(g);
    rebuildRealityStations(g);

    g.ship.dead = false;
    g.ship.x = cfg.spawn.x;
    g.ship.y = cfg.spawn.y;
    g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;
    g.ship.angle = 0;
    g.ship.iFrames = 0.8;
    g.cam.x = g.ship.x;
    g.cam.y = Math.min(REALITY_H - 360, g.ship.y - 60);
    g.deathSeq = null;
    g.doorGraceTimer = 0.65;

    g.roomState = {
        floor: 3,
        room: part,
        isBossRoom: false,
        isMinigame: false,
        activeRoomType: "reality",
        wave: 1,
        maxWaves: 1,
        waveTimer: 999,
        cleared: true
    };

    if (g.save && (g.save.highestFloor || 1) < 3) {
        g.save.highestFloor = 3;
        persistSave(g.save);
    }

    g.audio?.playBgm?.(getRealityMusicKey(part, false));
    g.audio?.setMusicStems?.({ a: 1.0, b: 0.42, c: 0.0001, tempoMult: 1.0, rampSec: 0.55 });
    g.syncMobileButtons?.();
    g.syncHUD?.(true);
    g.syncCrtVisibility?.();
    g.ui?.toast?.(`LA REALIDAD · PARTE ${part === 1 ? "I" : (part === 2 ? "II" : "III")} — DEFIENDE LOS PILARES`);
}

export function enterRealityIntermission(g, intermissionNum = 1) {
    const num = Math.max(1, Math.min(3, Math.round(intermissionNum || 1)));
    ensureRealityRun(g, false);

    g.mode = "PASILLO";
    g.arenaMode = "reality_hub";
    g.dungeon = null;
    g.theater = null;
    g.reality = null;
    g.deux = null;
    g.scrollCamera = false;
    g.arenaW = REALITY_HUB_W;
    g.arenaH = REALITY_HUB_H;

    g.voxelMap = new VoxelMap(REALITY_HUB_W, REALITY_HUB_H, 16);
    g.voxelMap.generateOpenRoom(false, "bunker");
    g.voxelMap.lamps = [];
    g.voxelMap.rebuildCanvas();

    g.clearRoomObjects?.();
    g.events?.emit("boss:presentationReset");

    g.ship.dead = false;
    g.ship.x = 0; g.ship.y = 128;
    g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;
    g.ship.angle = 0;
    g.cam.x = 0; g.cam.y = 0;
    g.doorGraceTimer = 0.65;

    const { hasM3R, hasSaphy, saphyHasReward } = decideIntermissionGuests(g.run, num, 3, { saphyAllowed: true, scope: "z3" });
    if (hasSaphy && num < 3 && g.run?.intermissionGuests?.z3) {
        g.run.intermissionGuests.z3.seenSaphyEarly = true;
    }
    g.pasilloState = {
        floor: 3,
        isRealityHub: true,
        intermission: num,
        rewardClaimed: false,
        boonClaimed: false,
        hasM3R,
        hasSaphy,
        saphyHasReward,
        shopStock: buildPasilloShopStock(),
        shopGreeted: false,
        shopBrokeCommented: false
    };

    const nextPart = num + 1;
    const isFinalThreshold = num >= 3;
    const nextName = isFinalThreshold ? "DEUX // EL ÚLTIMO ANTES DE TI" : (REALITY_PARTS[nextPart]?.shortName || "LA REALIDAD");
    const list = [
        {
            id: "reality_hub_door", propKind: "reality_inter_door", icon: "portal", x: 0, y: -96,
            color: isFinalThreshold ? "#ff8a5c" : (nextPart === 2 ? "#9ce6f2" : "#e5c158"),
            shortLabel: isFinalThreshold ? "CRUZAR HACIA DEUX" : `SALIR A PARTE ${nextPart === 2 ? "II" : "III"}`, label: nextName
        },
        {
            id: "reality_hub_heal", propKind: "reality_heal", claimed: false, icon: "heart", x: -244, y: 102,
            color: "#98dbab", shortLabel: "ESTACIÓN DE MANTENIMIENTO", label: "RECUPERAR +25% DE VIDA"
        },
        {
            id: "reality_hub_console", propKind: "reality_console", icon: "scan", x: 244, y: 102,
            color: isFinalThreshold ? "#ffe596" : "#9ce6f2",
            shortLabel: num === 1 ? "RACK DE PROYECCIÓN A" : (num === 2 ? "RACK DE PROYECCIÓN B" : "REGISTRO FINAL 04:17"),
            label: isFinalThreshold ? "LEER ÚLTIMA TRANSMISIÓN" : "EXAMINAR PANTALLAS TRASERAS"
        }
    ];
    if (hasSaphy) {
        list.push({
            id: "reality_hub_saphy", propKind: "saphy", icon: "saphy", x: -126, y: 24,
            color: "#e5c158", shortLabel: "SAPHYNIEL",
            label: saphyHasReward ? "HABLAR · RECIBIR BENDICIÓN" : "HABLAR CON SAPHYNIEL"
        });
    }
    if (hasM3R) {
        list.push({
            id: "reality_hub_shop", propKind: "shop", icon: "shop", x: 126, y: 24,
            color: "#dad4bb", shortLabel: "UNIDAD-M3R · TIENDA", label: "COMPRAR SUMINISTROS"
        });
    }
    g.stations = list;

    g.audio?.playBgm?.("pasillo");
    g.audio?.setMusicStems?.({ a: 0.85, b: 0.18, c: 0.0001, tempoMult: 0.92, rampSec: 0.55 });
    g.syncMobileButtons?.();
    g.syncHUD?.(true);
    g.syncCrtVisibility?.();
}

export function goToRealityIntermission(g, intermissionNum = 1) {
    const num = Math.max(1, Math.min(3, Math.round(intermissionNum || 1)));
    const key = num === 3 ? "int3" : (num === 2 ? "int2" : "int1");
    const card = REALITY_PART_CARDS[key];
    if (g.runStageTransition) {
        g.runStageTransition(card, () => enterRealityIntermission(g, num));
    } else {
        enterRealityIntermission(g, num);
    }
}

export function getNextRealityTarget(reality) {
    if (!reality) return null;
    if (reality.activePillarId) {
        return reality.pillars.find((p) => p.id === reality.activePillarId) || null;
    }
    const nextPending = reality.pillars.find((p) => p.state === "locked");
    if (nextPending) return nextPending;
    return { id: "reality_exit", x: reality.exitPos.x, y: reality.exitPos.y, isExit: true };
}

export function activateRealityPillar(g, pillar) {
    const r = g.reality;
    if (!r || !pillar || pillar.state !== "locked" || r.activePillarId) return false;

    pillar.state = "active";
    pillar.charge = PILLAR_START_CHARGE;
    pillar.waveIndex = 0;
    pillar.waveTimer = Math.max(4.6, 6.2 - r.part * 0.55);
    pillar.zoneStatus = "inner";
    pillar.drainWarn = false;

    r.activePillarId = pillar.id;
    g.roomState.cleared = false;
    g.roomState.wave = 1;
    g.roomState.maxWaves = 1;

    // Dramatic screen shake + polyomino figures shutting down AND broken panels rising back up!
    const shift = triggerDynamicPanelShift(g, pillar, { isActivation: true });
    r.panelShiftTimer = 8.0;
    queuePillarWave(g, pillar);

    rebuildRealityStations(g);
    g.r2d?.spawnRing?.(pillar.x, pillar.y, r.guideColor, 200);
    g.r2d?.spawnParticles?.(pillar.x, pillar.y, r.guideColor, 24, 220);
    g.r2d?.addShake?.(18);
    g.r2d?.addChroma?.(7);
    g.r2d?.addFlash?.(0.26, "180, 238, 255");
    g.audio?.playSfx?.("door_lock");
    g.audio?.playSfx?.("glass");
    g.audio?.playBgm?.(getRealityMusicKey(r.part, true), { keepPhase: true });
    g.audio?.setMusicStems?.({ a: 0.90, b: 1.0, c: 0.78, tempoMult: 1.02, rampSec: 0.4 });
    g.syncHUD?.(false);
    g.ui?.toast?.(`${pillar.code} ACTIVADO · ${shift.shutting.length} CAYENDO / ${shift.rising.length} SUBIENDO`);
    return true;
}

export function failRealityPillar(g, pillar) {
    const r = g.reality;
    if (!r || !pillar) return;

    // Clear ONLY this pillar's defense enemies (ambient roamers keep roaming!)
    g.enemies = (g.enemies || []).filter((e) => e?.isAlly || e?.pillarId !== pillar.id);
    g.pendingSpawns = (g.pendingSpawns || []).filter((sp) => sp.pillarId !== pillar.id);
    g.bullets = (g.bullets || []).filter((b) => b?.friendly);

    pillar.state = "locked";
    pillar.charge = 0;
    pillar.waveIndex = 0;
    pillar.waveTimer = 0;
    pillar.zoneStatus = "idle";
    pillar.drainWarn = false;

    r.activePillarId = null;
    g.roomState.cleared = true;
    rebuildRealityStations(g);

    g.r2d?.spawnRing?.(pillar.x, pillar.y, "#ff5c72", 180);
    g.r2d?.addShake?.(7);
    g.audio?.beep?.(150, 0.25, "sawtooth", 0.05);
    g.audio?.playBgm?.(getRealityMusicKey(r.part, false), { keepPhase: true });
    g.audio?.setMusicStems?.({ a: 1.0, b: 0.42, c: 0.0001, tempoMult: 1.0, rampSec: 0.5 });
    g.syncHUD?.(false);
    g.ui?.toast?.(`${pillar.code} PERDIDO — TE ALEJASTE DEMASIADO`);
}

export function onRealityRoomCleared(g) {
    const r = g.reality;
    if (!r) return;

    for (let i = (g.bullets?.length || 0) - 1; i >= 0; i--) {
        if (!g.bullets[i]?.friendly) {
            g.r2d?.spawnParticles?.(g.bullets[i].x, g.bullets[i].y, r.guideColor, 5, 110);
            g.bullets.splice(i, 1);
        }
    }

    g.roomState.cleared = true;
    const pillar = r.pillars.find((p) => p.id === r.activePillarId);
    r.activePillarId = null;

    if (pillar) {
        pillar.state = "cleared";
        pillar.charge = 100;
        pillar.zoneStatus = "idle";
        pillar.drainWarn = false;
        if (pillar.reward?.kind === "gold" && g.run) {
            g.run.gold += pillar.reward.amount;
            pushPickupPulse("gold", `+${pillar.reward.amount}`, "gold");
        } else if (pillar.reward?.kind === "flower" && g.save) {
            g.save.flores = (g.save.flores || 0) + pillar.reward.amount;
            persistSave(g.save);
            pushPickupPulse("flower", `+${pillar.reward.amount}`, "flower");
        }
        g.r2d?.spawnRing?.(pillar.x, pillar.y, "#98dbab", 150);
        g.r2d?.spawnParticles?.(pillar.x, pillar.y, "#98dbab", 20, 180);
    }

    const allDone = r.pillars.every((p) => p.state === "cleared");
    if (allDone && !r.exitUnlocked) {
        r.exitUnlocked = true;
        g.r2d?.spawnRing?.(r.exitPos.x, r.exitPos.y, "#9ce6f2", 200);
        g.ui?.toast?.(r.part < 3 ? "TODOS LOS PILARES LISTOS — SALIDA DESBLOQUEADA" : "NÚCLEO DESBLOQUEADO — VE AL PILAR DE SALIDA");
    } else if (pillar) {
        const left = r.pillars.filter((p) => p.state !== "cleared").length;
        g.ui?.toast?.(`${pillar.code} DESBLOQUEADO · FALTAN ${left}`);
    }

    rebuildRealityStations(g);
    g.audio?.playSfx?.("door_open");
    g.audio?.playBgm?.(getRealityMusicKey(r.part, false), { keepPhase: true });
    g.audio?.setMusicStems?.({ a: 1.0, b: 0.42, c: 0.0001, tempoMult: 1.0, rampSec: 0.55 });
    g.syncHUD?.(false);
}

export function unlockAllRealityPillars(g) {
    const r = g.reality;
    if (!r) return false;
    g.enemies = [];
    g.pendingSpawns = [];
    g.bullets = (g.bullets || []).filter((b) => b?.friendly);
    r.activePillarId = null;
    for (const p of r.pillars) {
        p.state = "cleared";
        p.charge = 100;
        p.zoneStatus = "idle";
    }
    r.exitUnlocked = true;
    g.roomState.cleared = true;
    rebuildRealityStations(g);
    g.audio?.playSfx?.("door_open");
    g.syncHUD?.(false);
    return true;
}

export function interactRealityStation(g, st) {
    if (!st) return false;
    if (st.id === "reality_portal") {
        g.ui?.toast?.("Accediendo a Zona 3 (Prueba: La Realidad)");
        startRealityZone(g, { directEntry: true, partNum: 1 });
        return true;
    }
    if (st.id === "reality_hub_door") {
        const curInt = g.pasilloState?.intermission || 1;
        if (curInt >= 3) {
            g.runStageTransition?.(
                { kicker: "ZONA 3 // EL ÚLTIMO ANTES DE TI", code: "DEUX", name: "DUELO EN LA PLAZA 04:17", variant: "" },
                () => startDeuxBoss(g, { startPhase: 1 })
            ) ?? startDeuxBoss(g, { startPhase: 1 });
            return true;
        }
        const nextPart = Math.min(3, curInt + 1);
        startRealityZone(g, { directEntry: false, partNum: nextPart });
        return true;
    }
    if (st.id === "reality_hub_heal") {
        if (st.claimed) { g.ui?.toast?.("Ya usaste la estación de mantenimiento"); return true; }
        st.claimed = true;
        st.label = "ENERGÍA RESTAURADA";
        if (g.run) {
            const heal = Math.round(g.run.maxHp * 0.25);
            g.run.hp = Math.min(g.run.maxHp, g.run.hp + heal);
            g.ui?.toast?.(`+${heal} Vida restaurada`);
        }
        g.audio?.playSfx?.("crystal");
        g.r2d?.spawnRing?.(st.x, st.y, "#98dbab", 72);
        g.syncHUD?.(false);
        return true;
    }
    if (st.id === "reality_hub_console") {
        const num = g.pasilloState?.intermission || 1;
        g.ui?.showVN?.(
            getRealityConsoleLines(num),
            num === 1 ? "DETRÁS DE LAS PANTALLAS // NODO A" : (num === 2 ? "DETRÁS DE LAS PANTALLAS // NODO B" : "ÚLTIMO UMBRAL // NODO C")
        );
        return true;
    }

    const r = g.reality;
    if (!r) return false;

    if (st.id === "reality_exit") {
        if (!r.exitUnlocked) {
            const done = r.pillars.filter((p) => p.state === "cleared").length;
            g.ui?.toast?.(`Salida sellada (${done}/${r.pillars.length} pilares desbloqueados)`);
            g.audio?.beep?.(190, 0.08, "square", 0.03);
            return true;
        }
        if (r.part < 3) {
            goToRealityIntermission(g, r.part);
        } else {
            goToRealityIntermission(g, 3);
        }
        return true;
    }

    if (interactRealityEventStation(g, st, rebuildRealityStations)) return true;

    const pillar = r.pillars.find((p) => p.id === st.id);
    if (pillar) {
        if (pillar.state === "locked") {
            if (r.activePillarId) {
                g.ui?.toast?.("Termina primero el pilar activo");
                return true;
            }
            activateRealityPillar(g, pillar);
        } else if (pillar.state === "cleared") {
            g.ui?.toast?.(`${pillar.code} ya está desbloqueado`);
        }
        return true;
    }
    return false;
}

export function updateRealityTick(g, dt, rawDt) {
    const r = g.reality;
    if (!r || g.arenaMode !== "reality") return;

    r.guidePulseT += rawDt;
    updateRealityHazards(g, dt);

    // 1. Dynamic speed: brisk free exploration across 9984x6720, crisp dodge speed during pillar combat
    if (g.run) {
        const wantSpd = r.activePillarId ? (g.run.baseCombatSpeed || 355) : (g.run.baseExploreSpeed || 455);
        g.run.moveSpeed = wantSpd;
    }

    // 1.5 Tick animated screen transitions (glitch shutdown -> solid pit | rising subfloor slab -> walkable!)
    if (Array.isArray(r.panelEvents) && r.panelEvents.length) {
        let lockedNewSolid = false;
        for (let i = r.panelEvents.length - 1; i >= 0; i--) {
            const ev = r.panelEvents[i];
            ev.t += dt;
            if (ev.t >= ev.dur) {
                const wx = ev.cx * PANEL_SZ + PANEL_SZ / 2;
                const wy = ev.cy * PANEL_SZ + PANEL_SZ / 2;
                if (ev.phase === "shutting_down") {
                    r.brokenPanels.push({ cx: ev.cx, cy: ev.cy, level: ev.level || "full" });
                    lockedNewSolid = true;
                    g.r2d?.spawnRing?.(wx, wy, "#ff5c72", 74);
                    g.r2d?.spawnParticles?.(wx, wy, ev.level === "full" ? "#ff9b42" : "#9ce6f2", 12, 190);
                    g.r2d?.addShake?.(6);
                    g.audio?.playSfx?.("glass");
                } else {
                    g.r2d?.spawnRing?.(wx, wy, "#98dbab", 66);
                    g.r2d?.spawnParticles?.(wx, wy, "#9ce6f2", 8, 130);
                    g.audio?.beep?.(520, 0.045, "triangle", 0.025);
                }
                r.panelEvents.splice(i, 1);
            }
        }
        if (lockedNewSolid) {
            resolveRealitySolidCollisions(r, g.ship, 12);
            for (const e of (g.enemies || [])) {
                if (e && !e.broken && !e.dying) resolveRealitySolidCollisions(r, e, e.radius || 16);
            }
        }
    }

    // 2. Solid collision for player & ALL enemies (outer walls, broken LED panels, lake water, obstacles!)
    resolveRealitySolidCollisions(r, g.ship, 12);
    for (const e of (g.enemies || [])) {
        if (!e || e.broken || e.dying) continue;
        resolveRealitySolidCollisions(r, e, e.radius || 16);
    }

    // 2.5 Always-active slow ambient enemies across all of Zona 3 (regardless of pillar state!)
    r.ambientTimer = (r.ambientTimer ?? (REALITY_AMBIENT_INTERVALS[r.part] || 8)) - dt;
    if (r.ambientTimer <= 0) {
        r.ambientTimer = REALITY_AMBIENT_INTERVALS[r.part] || 8;
        queueAmbientRealityEnemies(g);
    }

    // 2.75 World events: Black Boxes, Caches, Secret Walls, Elite Monolith, Temporal Anomalies & Secondary Radar
    updateRealityEventsTick(g, dt, rawDt, rebuildRealityStations);

    // 3. Active Pillar Defense Charging (3 concentric rings, slower tension, drain far away, 100% cleanup!)
    if (!r.activePillarId) return;
    const pillar = r.pillars.find((p) => p.id === r.activePillarId);
    if (!pillar || pillar.state === "cleared") return;

    if (pillar.state === "active") {
        const dist = Math.hypot(g.ship.x - pillar.x, g.ship.y - pillar.y);
        if (dist <= PILLAR_INNER_R) {
            pillar.charge = Math.min(100, (pillar.charge || 0) + PILLAR_INNER_RATE * dt);
            pillar.zoneStatus = "inner";
            pillar.drainWarn = false;
        } else if (dist <= PILLAR_MID_R) {
            pillar.charge = Math.min(100, (pillar.charge || 0) + PILLAR_MID_RATE * dt);
            pillar.zoneStatus = "mid";
            pillar.drainWarn = false;
        } else if (dist <= PILLAR_OUTER_R) {
            pillar.charge = Math.min(100, (pillar.charge || 0) + PILLAR_OUTER_RATE * dt);
            pillar.zoneStatus = "outer";
            pillar.drainWarn = false;
        } else {
            pillar.charge = Math.max(0, (pillar.charge || 0) - PILLAR_DRAIN_RATE * dt);
            pillar.zoneStatus = "drain";
            if (!pillar.drainWarn) {
                pillar.drainWarn = true;
                g.ui?.toast?.(`¡REGRESA AL ${pillar.code}! PIERDE CARGA SI TE ALEJAS`);
                g.audio?.beep?.(220, 0.09, "square", 0.03);
            }
        }

        if (pillar.charge <= 0) {
            failRealityPillar(g, pillar);
            return;
        }

        if (pillar.charge >= 100) {
            pillar.charge = 100;
            pillar.state = "cleanup";
            pillar.zoneStatus = "cleanup";
            g.pendingSpawns = (g.pendingSpawns || []).filter((sp) => sp.pillarId !== pillar.id);
            g.r2d?.spawnRing?.(pillar.x, pillar.y, "#ffe28a", 210);
            g.audio?.playSfx?.("seal");
            const remaining = (g.enemies || []).some((e) => e && !e.isAlly && !e.broken && !e.dying && e.hp > 0 && e.pillarId === pillar.id);
            if (!remaining) {
                onRealityRoomCleared(g);
                return;
            }
            rebuildRealityStations(g);
            g.ui?.toast?.(`¡${pillar.code} AL 100%! ELIMINA A LOS ENEMIGOS RESTANTES DEL PILAR`);
            return;
        }

        // Periodic shifting simulation floor while pillar is actively charging!
        r.panelShiftTimer = (r.panelShiftTimer ?? 8.0) - dt;
        if (r.panelShiftTimer <= 0) {
            r.panelShiftTimer = 8.0;
            triggerDynamicPanelShift(g, pillar, { isActivation: false });
        }

        const hostilesAlive = (g.enemies || []).some((e) => e && !e.isAlly && !e.broken && !e.dying && e.hp > 0 && e.pillarId === pillar.id);
        const queuedPillar = (g.pendingSpawns || []).some((sp) => sp.pillarId === pillar.id);
        if (!hostilesAlive && !queuedPillar) {
            pillar.waveTimer = Math.min(pillar.waveTimer, 1.4);
        }
        pillar.waveTimer -= dt;
        if (pillar.waveTimer <= 0) {
            pillar.waveTimer = Math.max(4.6, 6.2 - r.part * 0.55);
            queuePillarWave(g, pillar);
        }

        const st = g.stations?.find((s) => s.id === pillar.id);
        if (st) {
            st.charge = pillar.charge;
            st.zoneStatus = pillar.zoneStatus;
            st.shortLabel = `${pillar.code} · ${Math.round(pillar.charge)}%`;
        }
    }
}
