// Zona 3 — «La Realidad» Previous-Pilot Chassis Enemies, Unique Serials, AI & Hazards
// Purely DOM-free & headless-testable in Node.js!

import { HP_PER_HEART, getZoneDamageMult } from "../data/enemies-config.js";

export const Z3_PILOT_KINDS = [
    "pilot_assault",
    "pilot_bastion",
    "pilot_sniper",
    "pilot_mortar",
    "pilot_blade",
    "pilot_pod"
];

const MODEL_CODES = {
    pilot_assault: ["MK-II", "MK-III", "MK-IV"],
    pilot_bastion: ["B-04", "B-07", "B-09"],
    pilot_sniper:  ["R-07", "R-09", "R-11"],
    pilot_mortar:  ["M-12", "M-15", "M-18"],
    pilot_blade:   ["K-05", "K-08", "K-10"],
    pilot_pod:     ["P-09", "P-14", "P-19"]
};

const SHORT_NAMES = {
    pilot_assault: "CHASIS",
    pilot_bastion: "BASTIÓN",
    pilot_sniper:  "TIRADOR",
    pilot_mortar:  "MORTERO",
    pilot_blade:   "INTERCEPTOR",
    pilot_pod:     "ECO DE POD"
};

// Strictly tougher than Zona 2 El Gran Teatro Act III (even Wave 3 ~332 HP!), stepping up sharply across 3-1 -> 3-2 -> 3-3!
export function getRealityEnemyBaseHp(part = 1) {
    if (part <= 1) return 390;
    if (part === 2) return 485;
    return 600;
}

// Generate unique random serial code per enemy (rare ~3% #0417 / #0415 nod!)
export function rollUniqueSerial(g, kind) {
    const models = MODEL_CODES[kind] || ["X-01"];
    const model = models[Math.floor(Math.random() * models.length)];
    const used = new Set((g?.enemies || []).map((e) => e?.serialCode).filter(Boolean));
    let numStr = "0001";

    for (let tries = 0; tries < 24; tries++) {
        let n;
        const egg = Math.random();
        if (egg < 0.018) n = 417;
        else if (egg < 0.032) n = 415;
        else n = 1 + Math.floor(Math.random() * 414);
        const cand = String(n).padStart(4, "0");
        if (!used.has(cand)) { numStr = cand; break; }
    }
    return {
        model,
        serialCode: numStr,
        displayName: `${SHORT_NAMES[kind] || "UNIDAD"} ${model} · #${numStr}`
    };
}

// Check if a friendly bullet strikes a Bastion's curved frontal armor shield!
export function checkBastionFrontShield(e, bx, by) {
    if (!e || e.kind !== "pilot_bastion" || e.isAlly) return false;
    const fx = Math.cos(e.faceAng || 0);
    const fy = Math.sin(e.faceAng || 0);
    const dx = bx - e.x;
    const dy = by - e.y;
    const d = Math.hypot(dx, dy) || 1;
    return (dx / d) * fx + (dy / d) * fy > 0.30;
}

function normAngleDiff(target, cur) {
    let diff = (target - cur) % (Math.PI * 2);
    if (diff > Math.PI) diff -= Math.PI * 2;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return diff;
}

// Distinct tactical AI for all 6 Zona 3 pilot-chassis enemies
export function updatePilotEnemy(g, e, dt, nx, ny, shoot, nowSec) {
    if (!e?.kind?.startsWith("pilot_")) return false;
    if (!Array.isArray(g.realityHazards)) g.realityHazards = [];

    const aimAng = Math.atan2(ny, nx);
    const distToPlayer = Math.hypot((g.ship?.x || 0) - e.x, (g.ship?.y || 0) - e.y);

    if (e.kind === "pilot_assault") {
        // Matte-gray mirror pilot ship: agile orbit + crisp 2-round burst!
        e.faceAng = aimAng;
        const desired = distToPlayer < 165 ? -0.5 : (distToPlayer > 290 ? 0.85 : 0.08);
        e.x += (nx * desired - ny * 0.72 * (e.orbitDir || 1)) * 124 * dt;
        e.y += (ny * desired + nx * 0.72 * (e.orbitDir || 1)) * 124 * dt;

        e.fireTimer -= dt;
        if (e.burstLeft > 0 && e.fireTimer <= 0) {
            shoot(e.x + nx * 16, e.y + ny * 16, nx * 355, ny * 355, false, 1);
            g.audio?.playSfx?.("enemy_assault");
            e.burstLeft -= 1;
            e.fireTimer = e.burstLeft > 0 ? 0.16 : 1.55 + Math.random() * 0.4;
        } else if (e.fireTimer <= 0 && (e.hasLOS !== false)) {
            e.burstLeft = 2;
            shoot(e.x + nx * 16, e.y + ny * 16, nx * 355, ny * 355, false, 1);
            g.audio?.playSfx?.("enemy_assault");
            e.burstLeft -= 1;
            e.fireTimer = 0.16;
        }
        return true;
    }

    if (e.kind === "pilot_bastion") {
        // Heavy square defender: slow turn rate so players can flank behind its frontal shield!
        if (typeof e.faceAng !== "number") e.faceAng = aimAng;
        const diff = normAngleDiff(aimAng, e.faceAng);
        const maxTurn = 1.45 * dt;
        e.faceAng += Math.max(-maxTurn, Math.min(maxTurn, diff));

        const fx = Math.cos(e.faceAng), fy = Math.sin(e.faceAng);
        const keep = distToPlayer > 210 ? 0.75 : (distToPlayer < 130 ? -0.25 : 0.08);
        e.x += fx * 72 * keep * dt;
        e.y += fy * 72 * keep * dt;

        e.fireTimer -= dt;
        if (e.fireTimer <= 0 && (e.hasLOS !== false)) {
            e.fireTimer = 2.1 + Math.random() * 0.4;
            const px = -fy, py = fx;
            shoot(e.x + fx * 18 + px * 11, e.y + fy * 18 + py * 11, fx * 265, fy * 265, true, 1.5);
            shoot(e.x + fx * 18 - px * 11, e.y + fy * 18 - py * 11, fx * 265, fy * 265, true, 1.5);
            g.audio?.playSfx?.("enemy_bastion");
        }
        return true;
    }

    if (e.kind === "pilot_sniper") {
        // Long-range Railgun pilot: long telegraph laser, locks angle last 0.35s, fires fast rail slug!
        if (e.sniperWindup > 0) {
            e.sniperWindup -= dt;
            if (e.sniperWindup > 0.35) {
                e.sniperAng = aimAng;
                e.faceAng = aimAng;
            }
            if (e.sniperWindup <= 0) {
                const a = e.sniperAng ?? aimAng;
                const sx = Math.cos(a), sy = Math.sin(a);
                shoot(e.x + sx * 22, e.y + sy * 22, sx * 760, sy * 760, true, 2);
                g.r2d?.spawnBeam?.(e.x + sx * 18, e.y + sy * 18, e.x + sx * 560, e.y + sy * 560, "#6ee7ff");
                g.audio?.playSfx?.("enemy_sniper_fire");
                e.fireTimer = 2.7 + Math.random() * 0.5;
            }
        } else {
            e.faceAng = aimAng;
            const keep = distToPlayer < 290 ? -0.65 : (distToPlayer > 490 ? 0.55 : 0.05);
            e.x += (nx * keep - ny * 0.38 * (e.orbitDir || 1)) * 96 * dt;
            e.y += (ny * keep + nx * 0.38 * (e.orbitDir || 1)) * 96 * dt;
            e.fireTimer -= dt;
            if (e.fireTimer <= 0 && (e.hasLOS !== false)) {
                e.sniperWindup = 1.15;
                e.sniperAng = aimAng;
                g.audio?.playSfx?.("enemy_sniper_lock");
            }
        }
        return true;
    }

    if (e.kind === "pilot_mortar") {
        // Artillery chassis: lobs high-visibility timed mortar shells to force movement!
        e.faceAng = aimAng;
        const keep = distToPlayer < 240 ? -0.55 : (distToPlayer > 430 ? 0.52 : 0.04);
        e.x += (nx * keep + ny * 0.35 * (e.orbitDir || 1)) * 82 * dt;
        e.y += (ny * keep - nx * 0.35 * (e.orbitDir || 1)) * 82 * dt;

        e.fireTimer -= dt;
        if (e.fireTimer <= 0 && (e.hasLOS !== false)) {
            e.fireTimer = 2.85 + Math.random() * 0.45;
            const tx = (g.ship?.x || e.x) + (Math.random() - 0.5) * 60;
            const ty = (g.ship?.y || e.y) + (Math.random() - 0.5) * 60;
            const zMult = getZoneDamageMult(3, g.reality?.part || g.roomState?.room || 1);
            g.realityHazards.push({
                kind: "mortar", x: tx, y: ty,
                radius: 56, t: 0, dur: 1.25,
                dmg: Math.round(1.25 * HP_PER_HEART * zMult),
                fromX: e.x, fromY: e.y
            });
            g.audio?.playSfx?.("enemy_mortar_launch");
        }
        return true;
    }

    if (e.kind === "pilot_blade") {
        // Fast Katana Interceptor: crisp dash telegraph + delayed glowing slash line!
        if (e.dashTimer > 0) {
            e.dashTimer -= dt;
            e.x += (e.chargeDx || nx) * 540 * dt;
            e.y += (e.chargeDy || ny) * 540 * dt;
            if (e.dashTimer <= 0) {
                const zMult = getZoneDamageMult(3, g.reality?.part || g.roomState?.room || 1);
                g.realityHazards.push({
                    kind: "blade_cut",
                    x1: e.dashStartX ?? e.x, y1: e.dashStartY ?? e.y,
                    x2: e.x, y2: e.y,
                    t: 0, dur: 0.65,
                    dmg: Math.round(1.15 * HP_PER_HEART * zMult),
                    triggered: false
                });
                e.actionTimer = 2.1 + Math.random() * 0.4;
            }
        } else if (e.telegraph > 0) {
            e.telegraph -= dt;
            if (e.telegraph <= 0) {
                e.dashStartX = e.x; e.dashStartY = e.y;
                e.dashTimer = 0.34;
                e.squashX = 0.72; e.squashY = 1.38;
                g.audio?.playSfx?.("enemy_blade_dash");
            }
        } else {
            e.faceAng = aimAng;
            e.x += (nx * 0.7 - ny * 0.85 * (e.orbitDir || 1)) * 145 * dt;
            e.y += (ny * 0.7 + nx * 0.85 * (e.orbitDir || 1)) * 145 * dt;
            e.actionTimer = (e.actionTimer ?? 1.2) - dt;
            if ((e.hasLOS !== false) && distToPlayer < 360 && e.actionTimer <= 0) {
                e.telegraph = 0.46;
                e.chargeDx = nx; e.chargeDy = ny;
                e.faceAng = aimAng;
            }
        }
        return true;
    }

    if (e.kind === "pilot_pod") {
        // Rusty support orbital drone: heals nearest pilot ally via cyan tether, else fires gentle 3-shot fan!
        let bestAlly = null, bestD = 380;
        for (const other of (g.enemies || [])) {
            if (!other || other === e || other.isAlly || other.hp <= 0 || other.broken || other.museumDisplay) continue;
            if (other.kind === "pilot_pod") continue;
            const d = Math.hypot(other.x - e.x, other.y - e.y);
            if (d < bestD) { bestD = d; bestAlly = other; }
        }
        e.healTarget = bestAlly || null;
        if (bestAlly) {
            const ang = nowSec * 1.9 + (e.radius || 15);
            const wx = bestAlly.x + Math.cos(ang) * 76;
            const wy = bestAlly.y + Math.sin(ang) * 76;
            e.x += (wx - e.x) * Math.min(1, dt * 3.5);
            e.y += (wy - e.y) * Math.min(1, dt * 3.5);
            e.faceAng = Math.atan2(bestAlly.y - e.y, bestAlly.x - e.x);
            if (bestAlly.hp < bestAlly.maxHp) {
                bestAlly.hp = Math.min(bestAlly.maxHp, bestAlly.hp + 10 * dt);
            }
        } else {
            e.faceAng = aimAng;
            e.x += (nx * 0.35 - ny * 0.8 * (e.orbitDir || 1)) * 108 * dt;
            e.y += (ny * 0.35 + nx * 0.8 * (e.orbitDir || 1)) * 108 * dt;
        }
        e.fireTimer -= dt;
        if (e.fireTimer <= 0 && (e.hasLOS !== false)) {
            e.fireTimer = bestAlly ? 2.8 : 2.1;
            for (const spread of [-0.22, 0, 0.22]) {
                const a = aimAng + spread;
                shoot(e.x, e.y, Math.cos(a) * 245, Math.sin(a) * 245, false, 1);
            }
            g.audio?.playSfx?.("enemy_pod_fan");
        }
        return true;
    }

    return false;
}

// Tick active Mortar shells & Blade delayed slash lines
export function updateRealityHazards(g, dt) {
    if (!Array.isArray(g.realityHazards) || !g.realityHazards.length) return;
    for (let i = g.realityHazards.length - 1; i >= 0; i--) {
        const h = g.realityHazards[i];
        h.t += dt;
        if (h.kind === "mortar" && h.t >= h.dur) {
            g.r2d?.spawnRing?.(h.x, h.y, "#ff9b42", h.radius * 1.4);
            g.r2d?.spawnParticles?.(h.x, h.y, "#ff9b42", 16, 200);
            g.r2d?.addShake?.(5);
            g.audio?.playSfx?.("enemy_mortar_boom");
            if (g.ship && !g.ship.dead && Math.hypot(g.ship.x - h.x, g.ship.y - h.y) <= h.radius + 10) {
                g.damagePlayer?.("Mortero", h.dmg || 25);
            }
            g.realityHazards.splice(i, 1);
        } else if (h.kind === "blade_cut") {
            if (!h.triggered && h.t >= h.dur * 0.55) {
                h.triggered = true;
                g.r2d?.spawnBeam?.(h.x1, h.y1, h.x2, h.y2, "#ff5c72");
                g.audio?.playSfx?.("enemy_blade_cut");
                // Distance from player to segment
                if (g.ship && !g.ship.dead) {
                    const vx = h.x2 - h.x1, vy = h.y2 - h.y1;
                    const len2 = Math.max(1, vx * vx + vy * vy);
                    const proj = Math.max(0, Math.min(1, ((g.ship.x - h.x1) * vx + (g.ship.y - h.y1) * vy) / len2));
                    const px = h.x1 + vx * proj, py = h.y1 + vy * proj;
                    if (Math.hypot(g.ship.x - px, g.ship.y - py) <= 22) {
                        g.damagePlayer?.("Interceptador", h.dmg || 25);
                    }
                }
            }
            if (h.t >= h.dur) g.realityHazards.splice(i, 1);
        }
    }
}
