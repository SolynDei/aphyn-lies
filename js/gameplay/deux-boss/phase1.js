// Zona 3 — «Deux» Phase 1 AI: True 1v1 PvP Mirror Duel!
// Structured readable attack deck: Tactical Dash + Burst, Boomerang Lance, Katana Cross-Dash,
// Echo Pods, Parry/Guard-Break Stance, 50% Crack (Echoes + Perforating Railgun + 04:17), 25% Clash!
// 100% DOM-free.

import { DEUX_W, DEUX_H, DEUX_WALL_PAD, DEUX_NORTH_WALL_Y, DEUX_DMG, DEUX_MP3_P2 } from "./constants.js";
import { getDeuxBeatSec } from "./beat-clock.js";
import {
    shootDeux, spawnDeuxAfterimage, spawnDeuxLance, spawnDeuxKatanaDash,
    spawnDeuxPodPair, spawnDeuxMortarRing, spawnDeuxLaser, triggerDeuxSlowRain
} from "./attacks.js";
import { startDeuxClash } from "./clash.js";
import { triggerDeuxCrackBeat } from "./cinematics.js";
import { resolveDeuxCoverCollision } from "./arena.js";

const P1_DECK = ["burst_dash", "boomerang_lance", "katana_cross", "pod_deploy", "parry_stance"];
const P1_CRACKED_DECK = ["burst_dash", "railgun_pierce", "katana_cross", "boomerang_lance", "parry_stance", "mortar_ring"];

function startTacticalDash(d, boss, targetX, targetY) {
    const dx = targetX - boss.x;
    const dy = targetY - boss.y;
    const dist = Math.hypot(dx, dy) || 1;
    const dashLen = Math.min(240, Math.max(120, dist));
    boss.dashState = {
        active: true,
        vx: (dx / dist) * (dashLen / 0.24),
        vy: (dy / dist) * (dashLen / 0.24),
        t: 0,
        dur: 0.24,
        trailCd: 0
    };
}

export function updatePhase1AI(g, boss, d, dt, nowSec) {
    const pct = boss.hp / Math.max(1, boss.maxHp);

    // Preload Fase 2 silently ahead of Coronation transition so there is zero hitch!
    if (pct <= 0.42 && !d.p2Preloaded) {
        d.p2Preloaded = true;
        g.audio?.preloadSpecialTrack?.(DEUX_MP3_P2);
    }

    // 50% Crack Shift -> Cracked LED subfloor, Echo shots, Perforating Railgun & 04:17 slow-mo!
    if (pct <= 0.5 && !d.hit50) {
        d.hit50 = true;
        boss.wingCracked = true;
        boss.parryActive = false;
        d.backdropStage = 1;
        boss.actionIdx = 0;
        triggerDeuxCrackBeat(g, d, boss);
        triggerDeuxSlowRain(g, 2.5);
    }

    // 25% Desperation Shift -> Void lights cut, Mortar Ring + Double X-Slash -> Power Clash!
    if (pct <= 0.25 && !d.hit25) {
        d.hit25 = true;
        boss.parryActive = false;
        d.backdropStage = 2;
        spawnDeuxMortarRing(g, d, g.ship.x, g.ship.y, 5, 135);
        startDeuxClash(g, boss);
        return;
    }

    // Always track player face orientation unless actively parrying or mid-dash
    const aim = Math.atan2(g.ship.y - boss.y, g.ship.x - boss.x);
    boss.faceAng = aim;

    // 1. Active Parry Stance tick
    if (boss.parryActive) {
        boss.parryTimer -= dt;
        if (boss.parryTimer <= 0) {
            boss.parryActive = false;
            boss.actionTimer = d.hit50 ? 0.55 : 0.72;
        }
        return;
    }

    // 2. Active Tactical Dash movement w/ crisp afterimage ghosts
    if (boss.dashState?.active) {
        const ds = boss.dashState;
        ds.t += dt;
        ds.trailCd -= dt;
        if (ds.trailCd <= 0) {
            ds.trailCd = 0.05;
            spawnDeuxAfterimage(d, boss, d.hit50 ? "#ff5c72" : "#6ee7ff");
        }
        boss.x += ds.vx * dt;
        boss.y += ds.vy * dt;
        resolveDeuxCoverCollision(d.covers, boss, boss.radius || 26);
        boss.x = Math.max(-DEUX_W + DEUX_WALL_PAD, Math.min(DEUX_W - DEUX_WALL_PAD, boss.x));
        boss.y = Math.max(DEUX_NORTH_WALL_Y + 34, Math.min(DEUX_H - DEUX_WALL_PAD, boss.y));
        if (ds.t >= ds.dur) boss.dashState = null;
        return;
    }

    // 3. Agile PvP Orbiting / Flanking Footwork between attacks
    const orbitDist = Math.hypot(g.ship.x - boss.x, g.ship.y - boss.y);
    const strafeDir = Math.sin(nowSec * 0.9) >= 0 ? 1 : -1;
    const tangentX = -Math.sin(aim) * strafeDir;
    const tangentY = Math.cos(aim) * strafeDir;
    const rangePush = orbitDist > 340 ? 1 : (orbitDist < 200 ? -1 : 0);
    const moveSpd = d.hit25 ? 215 : (d.hit50 ? 185 : 155);
    boss.x += (tangentX * moveSpd + Math.cos(aim) * rangePush * 95) * dt;
    boss.y += (tangentY * moveSpd + Math.sin(aim) * rangePush * 95) * dt;
    resolveDeuxCoverCollision(d.covers, boss, boss.radius || 26);
    boss.x = Math.max(-DEUX_W + DEUX_WALL_PAD, Math.min(DEUX_W - DEUX_WALL_PAD, boss.x));
    boss.y = Math.max(DEUX_NORTH_WALL_Y + 34, Math.min(DEUX_H - DEUX_WALL_PAD, boss.y));

    // 4. Structured Readable Attack Deck quantized softly to 148.6 BPM beat grid!
    boss.actionTimer -= dt;
    if (boss.actionTimer > 0) return;
    const beat = getDeuxBeatSec(d);
    const bc = d.beatClock;
    const waitedPastBeat = boss.actionTimer <= -(beat * 0.65);
    // Keep immediate trigger when tests force actionTimer=0 on first call, otherwise snap to nearest onBeat!
    if (bc && bc.beatIndex >= 0 && !bc.onBeat && !waitedPastBeat && boss.actionIdx > 0) return;

    const deck = d.hit50 ? P1_CRACKED_DECK : P1_DECK;
    const move = deck[boss.actionIdx % deck.length];
    boss.actionIdx += 1;
    d.actStep += 1;
    const pace = d.hit25 ? 0.72 : (d.hit50 ? 0.84 : 1.0);

    if (move === "burst_dash") {
        // Predictive mirror burst + flanking dash!
        const leadX = g.ship.x + (g.ship.vx || 0) * 0.2;
        const leadY = g.ship.y + (g.ship.vy || 0) * 0.2;
        const shotAng = Math.atan2(leadY - boss.y, leadX - boss.x);
        const spreads = d.hit50 ? [-0.24, -0.12, 0, 0.12, 0.24] : [-0.16, 0, 0.16];
        for (const sp of spreads) {
            const a = shotAng + sp;
            shootDeux(g, boss.x + Math.cos(a) * 24, boss.y + Math.sin(a) * 24, Math.cos(a) * 470, Math.sin(a) * 470, sp === 0, sp === 0 ? DEUX_DMG.bulletHeavy : DEUX_DMG.bullet);
            if (d.hit50) {
                d.echoShots.push({ t: 0.45, x: boss.x, y: boss.y, vx: Math.cos(a) * 420, vy: Math.sin(a) * 420 });
            }
        }
        g.audio?.playSfx?.("enemy_assault");
        const sideX = boss.x + (-Math.sin(aim) * strafeDir * 210);
        const sideY = boss.y + (Math.cos(aim) * strafeDir * 170);
        startTacticalDash(d, boss, sideX, sideY);
        boss.actionTimer = 1.25 * pace;
    } else if (move === "boomerang_lance") {
        spawnDeuxLance(g, d, boss, g.ship.x, g.ship.y);
        boss.actionTimer = 1.38 * pace;
    } else if (move === "katana_cross") {
        spawnDeuxKatanaDash(g, d, boss, g.ship.x, g.ship.y, false);
        if (d.hit25) {
            // Double X-slash telegraph during final 25%!
            const perpAng = aim + Math.PI * 0.36;
            spawnDeuxKatanaDash(g, d, boss, g.ship.x + Math.cos(perpAng) * 90, g.ship.y + Math.sin(perpAng) * 90, true);
        }
        boss.actionTimer = 1.55 * pace;
    } else if (move === "pod_deploy") {
        const spawned = spawnDeuxPodPair(g, d, boss);
        if (!spawned) {
            // Pods already active -> fire covering burst
            for (const sp of [-0.2, 0, 0.2]) {
                shootDeux(g, boss.x, boss.y, Math.cos(aim + sp) * 450, Math.sin(aim + sp) * 450, false, DEUX_DMG.bulletLight);
            }
            g.audio?.playSfx?.("enemy_bastion");
        }
        boss.actionTimer = 1.15 * pace;
    } else if (move === "parry_stance") {
        boss.parryActive = true;
        boss.parryTimer = 1.25;
        g.r2d?.spawnRing?.(boss.x, boss.y, "#6ee7ff", 58);
        g.audio?.playSfx?.("parry");
        g.ui?.toast?.("¡DEUX EN GUARDIA! FLANQUÉALO O USA CRÍTICO");
    } else if (move === "railgun_pierce") {
        const useVert = Math.abs(g.ship.x - boss.x) < Math.abs(g.ship.y - boss.y);
        spawnDeuxLaser(d, g, useVert ? g.ship.x : g.ship.y, beat * 2, beat * 3.5, DEUX_DMG.laser, useVert ? "v" : "h");
        boss.actionTimer = beat * 3.5 * pace;
    } else if (move === "mortar_ring") {
        spawnDeuxMortarRing(g, d, g.ship.x, g.ship.y, d.hit25 ? 6 : 5, 138);
        boss.actionTimer = 1.35 * pace;
    }
}
