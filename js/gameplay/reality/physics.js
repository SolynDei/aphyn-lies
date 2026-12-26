// Zona 3 — La Realidad: Cover, Pond/Bridge Collisions, Lamps & Dynamic LED Shifts (DOM-free)
import { PANEL_SZ, REALITY_W, REALITY_H, REALITY_WALL_TOP, FLOWER_POND, REALITY_BROKEN_PANELS, REALITY_PARTS } from "./config.js";
import { createRealityEvents } from "../reality-events.js";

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

