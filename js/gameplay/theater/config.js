// Zona 2 — El Gran Teatro: Constants, Obstacles, Acts & Enemy Factory (DOM-free)
import { ENEMY_REGISTRY } from "../../data/enemies-config.js";
import { pickNarratorLine } from "../../dialogue/story/theater.js";
import { sayNarrator } from "../../ui/theater-ui.js";

// Expanded theatrical stage (+~75% area) for the upcoming 3-piece Princess boss & obstacles!
export const THEATER_W = 672;
export const THEATER_H = 384;
// Exact walkable oak stage bounds (strictly below the painted back wall & inside velvet side wings!)
export const THEATER_STAGE_TOP = -THEATER_H + 146; // -238
export const THEATER_STAGE_BOT = THEATER_H - 34;     // +350
export const THEATER_STAGE_X = THEATER_W - 82;       // ±590
export const CAMERINO_W = 480;
export const CAMERINO_H = 272;

// Destructible theatrical obstacles per Act — always leaving wide lanes (>= 140px)!
export function buildTheaterObstacles(actNum = 1) {
    if (actNum === 1) {
        return [
            { id: "t_tree_l", kind: "bosque_tree", x: -340, y: 18, r: 26, hp: 135, maxHp: 135, broken: false, hitFlash: 0 },
            { id: "t_tree_r", kind: "bosque_tree", x: 340, y: 18, r: 26, hp: 135, maxHp: 135, broken: false, hitFlash: 0 },
            { id: "t_tree_m", kind: "bosque_tree", x: 0, y: -96, r: 24, hp: 120, maxHp: 120, broken: false, hitFlash: 0 }
        ];
    }
    if (actNum === 2) {
        return [
            { id: "t_pil_nw", kind: "corte_pillar", x: -300, y: -92, r: 24, hp: 175, maxHp: 175, broken: false, hitFlash: 0 },
            { id: "t_pil_ne", kind: "corte_pillar", x: 300, y: -92, r: 24, hp: 175, maxHp: 175, broken: false, hitFlash: 0 },
            { id: "t_pil_sw", kind: "corte_pillar", x: -300, y: 124, r: 24, hp: 175, maxHp: 175, broken: false, hitFlash: 0 },
            { id: "t_pil_se", kind: "corte_pillar", x: 300, y: 124, r: 24, hp: 175, maxHp: 175, broken: false, hitFlash: 0 }
        ];
    }
    return [
        { id: "t_crate_l", kind: "stage_crate", x: -410, y: 72, r: 28, hp: 210, maxHp: 210, broken: false, hitFlash: 0 },
        { id: "t_crate_r", kind: "stage_crate", x: 410, y: 72, r: 28, hp: 210, maxHp: 210, broken: false, hitFlash: 0 },
        { id: "t_lamp_l", kind: "stage_lamp", x: -205, y: 196, r: 18, hp: 95, maxHp: 95, broken: false, hitFlash: 0 },
        { id: "t_lamp_r", kind: "stage_lamp", x: 205, y: 196, r: 18, hp: 95, maxHp: 95, broken: false, hitFlash: 0 }
    ];
}

export function damageTheaterObstacle(g, obs, dmg = 12) {
    if (!obs || obs.broken) return false;
    obs.hp -= Math.max(1, dmg);
    obs.hitFlash = 0.09;
    g.r2d?.spawnParticles?.(obs.x, obs.y, obs.kind === "bosque_tree" ? "#4e8c68" : "#d8b458", 4, 95);
    if (obs.hp <= 0) {
        obs.broken = true;
        g.r2d?.addShake?.(3.2);
        g.r2d?.spawnParticles?.(obs.x, obs.y, obs.kind === "bosque_tree" ? "#3b7556" : "#a8764c", 14, 155);
        g.r2d?.spawnRing?.(obs.x, obs.y, "#e5c158", obs.r * 1.4);
        g.audio?.beep?.(180, 0.09, "square", 0.028);
    }
    return true;
}

// Distinct cast per Act — zero filler recycling!
// Each wave lists `initial` (spawns right away) and `reinforcements` (mid-wave respawns, just like Zone 1).
export const THEATER_ACTS = {
    1: {
        name: "EL BOSQUE DE LAS INVITACIONES",
        choreoPool: ["waltz", "chorus_line"],
        waves: [
            {
                initial: ["theater_puppet", "theater_puppet", "theater_bush", "theater_bush", "theater_lantern", "theater_sprite"],
                reinforcements: ["theater_puppet", "theater_sprite", "theater_bush", "theater_lantern"]
            },
            {
                initial: ["theater_sprite", "theater_sprite", "theater_puppet", "theater_bush", "theater_bush", "theater_lantern", "theater_lantern"],
                reinforcements: ["theater_puppet", "theater_puppet", "theater_bush", "theater_sprite"]
            },
            {
                initial: ["theater_puppet", "theater_puppet", "theater_bush", "theater_bush", "theater_sprite", "theater_sprite", "theater_lantern"],
                reinforcements: ["theater_lantern", "theater_sprite", "theater_puppet", "theater_bush", "theater_lantern"]
            },
            {
                initial: ["theater_puppet", "theater_puppet", "theater_sprite", "theater_sprite", "theater_bush", "theater_bush", "theater_lantern", "theater_lantern"],
                reinforcements: ["theater_sprite", "theater_bush", "theater_puppet", "theater_lantern", "theater_sprite"]
            }
        ]
    },
    2: {
        name: "LA CORTE DE LOS APLAUSOS",
        choreoPool: ["mirror", "chorus_line", "waltz"],
        waves: [
            {
                initial: ["theater_guard", "theater_guard", "theater_actor", "theater_actor", "theater_jester", "theater_cello"],
                reinforcements: ["theater_cello", "theater_jester", "theater_actor", "theater_guard"]
            },
            {
                initial: ["theater_actor", "theater_actor", "theater_cello", "theater_cello", "theater_guard", "theater_guard", "theater_jester"],
                reinforcements: ["theater_jester", "theater_jester", "theater_guard", "theater_actor", "theater_cello"]
            },
            {
                initial: ["theater_jester", "theater_jester", "theater_guard", "theater_guard", "theater_cello", "theater_actor", "theater_actor"],
                reinforcements: ["theater_actor", "theater_actor", "theater_cello", "theater_jester", "theater_guard"]
            },
            {
                initial: ["theater_guard", "theater_guard", "theater_jester", "theater_jester", "theater_cello", "theater_cello", "theater_actor", "theater_actor"],
                reinforcements: ["theater_actor", "theater_jester", "theater_guard", "theater_cello", "theater_actor"]
            },
            {
                initial: ["theater_guard", "theater_cello", "theater_cello", "theater_actor", "theater_actor", "theater_jester"],
                reinforcements: ["theater_jester", "theater_actor", "theater_guard", "theater_cello"],
                miniBoss: { kind: "theater_guard", title: "CAPITÁN DE HOJALATA // ACTO II · GUARDIA REAL", hpMult: 5.2 }
            }
        ]
    },
    3: {
        name: "EL ESTRENO VACÍO",
        choreoPool: ["waltz", "mirror"],
        waves: [
            {
                initial: ["theater_swan", "theater_swan", "theater_swan", "theater_chandelier", "theater_chandelier", "theater_swan"],
                reinforcements: ["theater_swan", "theater_swan", "theater_chandelier", "theater_swan"]
            },
            {
                initial: ["theater_swan", "theater_swan", "theater_chandelier", "theater_chandelier", "theater_swan", "theater_chandelier", "theater_swan"],
                reinforcements: ["theater_swan", "theater_swan", "theater_chandelier", "theater_chandelier", "theater_swan"]
            }
        ]
    }
};

export function createTheaterState(actNum = 1, directEntry = false) {
    return {
        act: actNum,
        waveIndex: 0,
        waveTotal: THEATER_ACTS[actNum]?.waves.length || 0,
        reinforcementsQueue: [],
        reinforcementsSpawned: false,
        waitingNextWave: false,
        waveDelay: 0,
        directEntry: Boolean(directEntry),
        bossSpawned: false,
        bossIntroPending: false,
        bossLowHpLineSaid: false,
        inSpotlight: true,
        spotlight: { x: 0, y: 80, r: 96 },
        hazardSpots: [],
        hazardTimer: actNum >= 2 ? 3.2 : 999,
        hurtNarratorCd: 0,
        spotNarratorSaid: false,
        petals: [],
        choreo: null,
        choreoCooldown: 4.8,
        applauseTimer: 5.5,
        obstacles: buildTheaterObstacles(actNum)
    };
}

// Two gentle metallic real claps in pure silence at the Curtain Call!
export function playRealApplause(g) {
    g.audio?.beep?.(185, 0.055, "triangle", 0.06);
    g.audio?.beep?.(520, 0.032, "sine", 0.032);
    setTimeout(() => {
        g.audio?.beep?.(175, 0.06, "triangle", 0.058);
        g.audio?.beep?.(495, 0.035, "sine", 0.030);
    }, 460);
}

// Subtle stuttering canned-applause pulse (ONLY in Act II before clearing the Theater!)
export function playBrokenApplauseBurst(g) {
    const delays = [0, 75, 145, 290, 355];
    delays.forEach((ms, idx) => {
        setTimeout(() => {
            g.audio?.beep?.(idx === 3 ? 110 : 210 + (idx % 2) * 35, idx === 3 ? 0.08 : 0.025, "square", 0.012);
        }, ms);
    });
}

// Helper callable by live AI AND Debug Mode to launch any choreography immediately
export function triggerTheaterChoreo(g, kindOverride = null) {
    const th = g?.theater;
    if (!th || !g?.enemies?.length) return false;
    const alive = g.enemies.filter((e) => e && !e.isAlly && !e.broken && e.hp > 0 && !e.bossTitle && e.kind?.startsWith("theater_"));
    if (alive.length < 2) return false;
    const pool = THEATER_ACTS[th.act]?.choreoPool || ["waltz"];
    const kind = kindOverride || pool[Math.floor(Math.random() * pool.length)];
    const members = alive.slice(0, Math.min(4, alive.length));
    members.forEach((m, idx) => {
        m.choreoRole = { idx, total: members.length, fired: false, dashed: false };
    });
    th.choreo = {
        kind, t: 0, dur: kind === "waltz" ? 4.8 : 3.9,
        cx: 0, cy: -52, r: 155, members
    };
    const cueKey = kind === "waltz" ? "choreo_waltz" : (kind === "mirror" ? "choreo_mirror" : "choreo_chorus");
    sayNarrator(g, pickNarratorLine(cueKey), 2800);
    g.audio?.beep?.(523, 0.06, "triangle", 0.03);
    return true;
}

export function breakAllTheaterObstacles(g) {
    let brokenCount = 0;
    for (const obs of (g?.theater?.obstacles || [])) {
        if (!obs.broken) {
            damageTheaterObstacle(g, obs, obs.maxHp + 10);
            brokenCount++;
        }
    }
    return brokenCount;
}

export function spawnTheaterEnemy(g, kind, x, y, hpBase = 48) {
    const cfg = ENEMY_REGISTRY[kind] || { name: "UTILERO", radius: 18, hpMult: 1 };
    const hp = Math.round(hpBase * (cfg.hpMult || 1));
    const e = {
        kind,
        displayName: cfg.name,
        x, y,
        vx: 0, vy: 0,
        radius: cfg.radius,
        hp, maxHp: hp,
        hitFlash: 0,
        squashX: 1, squashY: 1,
        kbX: 0, kbY: 0,
        aimX: 0, aimY: 1,
        visibleInLight: true,
        hasLOS: true,
        actionTimer: 1.0 + Math.random() * 0.8,
        fireTimer: 1.2 + Math.random() * 0.9,
        telegraph: 0,
        dashTimer: 0,
        chargeDx: 0, chargeDy: 1,
        orbitDir: Math.random() < 0.5 ? -1 : 1,
        phase: 0
    };
    g.enemies.push(e);
    return e;
}

export const PRINCESS_CORE_Y = -196;
export const PRINCESS_INTRO_DUR = 5.05;
export const PRINCESS_P2_CINEMA_DUR = 2.95;
export const PRINCESS_DEATH_DUR = 4.4;

