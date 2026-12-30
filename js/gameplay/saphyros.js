// Rifle de Francotirador «Saphyros» — Remote Optical Phase Cutter & Active Reload (100% DOM-free)
// Gameplay:
//  - Viktor-E style vector trace: click & drag (or tap for smart snap) to draw the cut anywhere on screen.
//  - Saphyniel fires remotely from off-screen; the sapphire-gold beam penetrates ALL walls, cover & shields.
//  - Active Reload (Gears of War / Railgunner): hit inside the golden sapphire zone to complete reload instantly
//    and prime SOBRECARGA ÓPTICA (+48% damage, wider beam, guaranteed crit on Frecuencia de Relé!).
//  - Rare voiced Saphyniel radio callouts on multi-kills, wall-pierce kills, or overcharged kills.

import { WEAPONS_REGISTRY } from "../data/catalog.js";
import { getWeaponModuleBonuses } from "../data/weapon-modules.js";
import { getEffectiveFireRateMult } from "./weapons.js";
import { damageEnemy } from "./combat.js";
import { hitDeuxEchoPods } from "./deux-boss/arena.js";
import { ensureSaphyrosDirector, triggerSaphyrosVoice } from "./saphyros-director.js";
import { hasActiveHaloshotCoins, fireHaloshot, updateHaloshotTick } from "./haloshot.js";

export function isSaphyrosEquipped(g) {
    return Boolean(g?.save?.equippedWeapon === "saphyros");
}

export function getSaphyrosSpec(g) {
    const base = WEAPONS_REGISTRY.saphyros || {
        damage: 96, overchargeMult: 1.48, maxCutLength: 420, minCutLength: 90,
        reloadDuration: 1.48, perfectWindowStart: 0.50, perfectWindowEnd: 0.72,
        jamPenalty: 0.62, beamWidth: 20
    };
    const wMod = g?.run?.weaponMod || null;
    const bonusProj = Math.max(0, g?.run?.bonusProjectiles || 0);
    const accRank = Math.max(0, g?.run?.accuracyRank || 0);
    const projSpeedMult = Math.max(1, g?.run?.projSpeedMult || 1);
    const bonusPierce = Math.max(0, g?.run?.bonusPierce || 0);
    const homingRank = Math.max(0, g?.run?.homingRank || 0);
    const overcharged = Boolean(g?.ship?.saphyOvercharged);
    const wBon = getWeaponModuleBonuses(g?.run, "saphyros");

    const magSize = Math.max(1, 1 + bonusProj); // Duplicador Balístico -> 1 / 2 / 3 chambered shots!
    const maxLen = Math.round(
        base.maxCutLength
        * (1 + (projSpeedMult - 1) * 1.12) // Velocidad Balística -> longer optical cut vector (+~10%/nv)
        * wBon.beamLenMult
        * (overcharged && wMod === "saphyros_relay" ? 1.35 : 1.0)
    );
    const winHalf = (
        (base.perfectWindowEnd - base.perfectWindowStart) * 0.5
        + accRank * 0.0125 // Precisión Óptica widens the golden Active Reload sweet spot!
    ) * wBon.reloadWinMult * (wMod === "saphyros_twin" ? 1.35 : 1.0);
    const winMid = (base.perfectWindowStart + base.perfectWindowEnd) * 0.5;
    return {
        ...base,
        damage: Math.round(base.damage * wBon.dmgMult),
        magSize,
        shotCycleDur: 0.25,
        maxCutLength: maxLen,
        beamWidth: base.beamWidth * (1 + homingRank * 0.15), // Sistema de Guiado widens the beam (+15%/nv)
        perfectStart: Math.max(0.24, winMid - winHalf),
        perfectEnd: Math.min(0.90, winMid + winHalf),
        dmgBonusFromProj: 1 + bonusProj * 0.10, // light bonus punch alongside bigger mag
        accCritBonus: accRank * 0.07 + (wBon.critChance || 0), // +7% crit/rank + spm_optics/spm_flint modules!
        wallbangMult: 1 + bonusPierce * 0.25 + wBon.wallbangBonus, // Perforación -> +25%/nv damage through walls!
        chainBonusPerHit: bonusPierce * 0.12 // +12%/nv ramping cut damage per enemy pierced
    };
}

export function syncSaphyrosMagazine(g, spec = getSaphyrosSpec(g)) {
    const ship = g?.ship;
    if (!ship) return spec.magSize;
    if (!Number.isFinite(ship.saphyAmmo) || ship.saphyMagSize !== spec.magSize) {
        ship.saphyMagSize = spec.magSize;
        ship.saphyAmmo = spec.magSize;
    }
    return ship.saphyAmmo;
}

export function clampSaphyrosVector(x0, y0, x1, y1, maxLen = 420, minLen = 90) {
    let dx = x1 - x0;
    let dy = y1 - y0;
    const d = Math.hypot(dx, dy);
    if (d < 0.001) {
        return { x0, y0, x1: x0 + minLen, y1: y0, len: minLen, ang: 0 };
    }
    const clamped = Math.max(minLen, Math.min(maxLen, d));
    dx = (dx / d) * clamped;
    dy = (dy / d) * clamped;
    return { x0, y0, x1: x0 + dx, y1: y0 + dy, len: clamped, ang: Math.atan2(dy, dx) };
}

export function projectPointOnSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq <= 0.0001) return { dist: Math.hypot(px - x1, py - y1), t: 0 };
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
    return { dist: Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy)), t };
}

export function distancePointToSegment(px, py, x1, y1, x2, y2) {
    return projectPointOnSegment(px, py, x1, y1, x2, y2).dist;
}

export function getSaphyrosTipRadius(vecLen = 0) {
    return Math.round(Math.max(38, Math.min(62, (Number(vecLen) || 0) * 0.18)));
}

export function computeSaphyrosTipCrit(critChance = 0) {
    const safeCrit = Math.max(0, Number(critChance) || 0);
    // Soft-cap curve (REWORK_BUILDS §3.4): 1:1 up to 50% crit, 0.40x beyond 50%
    return {
        critChance: safeCrit,
        critMult: 1.5 + Math.min(0.50, safeCrit) + 0.40 * Math.max(0, safeCrit - 0.50)
    };
}

export function sampleSaphyrosWallMarks(voxelMap, x0, y0, x1, y1) {
    if (!voxelMap?.isSolidWorld) return [];
    const marks = [];
    const len = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(6, Math.ceil(len / 14));
    let inSolid = false;
    for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = x0 + (x1 - x0) * u;
        const y = y0 + (y1 - y0) * u;
        const solid = Boolean(voxelMap.isSolidWorld(x, y));
        if (solid && (!inSolid || i % 2 === 0)) {
            marks.push({ x, y, life: 1.85, maxLife: 1.85, ang: Math.atan2(y1 - y0, x1 - x0) });
        }
        inSolid = solid;
    }
    return marks.slice(0, 14);
}

function hasWallBetween(voxelMap, ax, ay, bx, by) {
    if (!voxelMap?.hasLineOfSight) return false;
    return !voxelMap.hasLineOfSight(ax, ay, bx, by);
}

export function buildSmartTapVector(g, anchorX, anchorY) {
    const spec = getSaphyrosSpec(g);
    const aimTarget = g.lockedEnemy && g.lockedEnemy.hp > 0 ? g.lockedEnemy : null;
    const ang = aimTarget
        ? Math.atan2(aimTarget.y - g.ship.y, aimTarget.x - g.ship.x)
        : (g.ship.angle - Math.PI / 2);
    const cx = aimTarget ? aimTarget.x : anchorX;
    const cy = aimTarget ? aimTarget.y : anchorY;
    const half = Math.min(spec.maxCutLength * 0.42, 165);
    return clampSaphyrosVector(
        cx - Math.cos(ang) * half,
        cy - Math.sin(ang) * half,
        cx + Math.cos(ang) * half,
        cy + Math.sin(ang) * half,
        spec.maxCutLength,
        spec.minCutLength
    );
}

export function beginSaphyrosDrag(g, worldX, worldY) {
    if (!isSaphyrosEquipped(g)) return false;
    const reload = g.ship.saphyReload;
    if (reload?.active) {
        return trySaphyrosActiveReload(g);
    }
    if ((g.ship.saphyCycleTimer || 0) > 0) return false;
    // Haloshot rule: if coins are spinning in the air, M1 shoots the nearest coin instead of tracing a vector!
    if (hasActiveHaloshotCoins(g)) {
        return fireHaloshot(g, worldX, worldY, g._lastNowSec || 0);
    }
    syncSaphyrosMagazine(g);
    g.ship.saphyDrag = {
        active: true,
        x0: worldX,
        y0: worldY,
        x1: worldX,
        y1: worldY,
        rawDist: 0,
        holdTime: 0,
        longAimSpoken: false
    };
    g.audio?.playSfx?.("saphyros_lock");
    return true;
}

export function updateSaphyrosDrag(g, worldX, worldY) {
    const drag = g?.ship?.saphyDrag;
    if (!drag?.active) return;
    const spec = getSaphyrosSpec(g);
    drag.rawDist = Math.hypot(worldX - drag.x0, worldY - drag.y0);
    if (drag.rawDist > spec.maxCutLength) {
        const ang = Math.atan2(worldY - drag.y0, worldX - drag.x0);
        drag.x1 = drag.x0 + Math.cos(ang) * spec.maxCutLength;
        drag.y1 = drag.y0 + Math.sin(ang) * spec.maxCutLength;
    } else {
        drag.x1 = worldX;
        drag.y1 = worldY;
    }
}

export function cancelSaphyrosDrag(g) {
    const held = g?.ship?.saphyDrag?.holdTime || 0;
    if (g?.ship) g.ship.saphyDrag = null;
    if (held >= 0.25) g?.audio?.playSfx?.("saphyros_cancel");
    if (held >= 0.45) triggerSaphyrosVoice(g, "cancel", {}, g?._lastNowSec || 0);
}

function ejectSaphyrosCasing(g, side = 1) {
    if (!g?.ship) return;
    if (!Array.isArray(g.saphyrosCasings)) g.saphyrosCasings = [];
    const ang = (g.ship.angle || 0) + side * (Math.PI * 0.48 + (Math.random() - 0.5) * 0.4);
    const spd = 75 + Math.random() * 55;
    g.saphyrosCasings.push({
        x: g.ship.x + Math.cos(ang) * 10,
        y: g.ship.y + Math.sin(ang) * 10,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 45,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() > 0.5 ? 1 : -1) * (10 + Math.random() * 10),
        life: 0.68,
        maxLife: 0.68
    });
    if (g.saphyrosCasings.length > 12) g.saphyrosCasings.shift();
}

export function releaseSaphyrosDrag(g, nowSec = 0) {
    const drag = g?.ship?.saphyDrag;
    if (!drag?.active) return false;
    g.ship.saphyDrag = null;
    if (g.ship.saphyReload?.active || (g.ship.saphyCycleTimer || 0) > 0) return false;

    const spec = getSaphyrosSpec(g);
    syncSaphyrosMagazine(g, spec);
    const vec = drag.rawDist < 22
        ? buildSmartTapVector(g, drag.x0, drag.y0)
        : clampSaphyrosVector(drag.x0, drag.y0, drag.x1, drag.y1, spec.maxCutLength, spec.minCutLength);

    executeSaphyrosCut(g, vec, { isEcho: false, nowSec });
    g.ship.saphyAmmo = Math.max(0, (g.ship.saphyAmmo ?? spec.magSize) - 1);
    if (g.ship.saphyAmmo <= 0) {
        startSaphyrosReload(g);
    } else {
        g.ship.saphyCycleTimer = Math.max(0.12, spec.shotCycleDur * getEffectiveFireRateMult(g));
        g.audio?.playSfx?.("saphyros_cycle");
        ejectSaphyrosCasing(g, 1);
    }
    return true;
}

export function startSaphyrosReload(g) {
    const spec = getSaphyrosSpec(g);
    const effRate = getEffectiveFireRateMult(g);
    const dur = Math.max(0.62, spec.reloadDuration * effRate);
    g.ship.saphyReload = {
        active: true,
        t: 0,
        dur,
        cuePlayed: false,
        jammed: false,
        jamFlash: 0,
        perfectStart: spec.perfectStart,
        perfectEnd: spec.perfectEnd,
        penalty: spec.jamPenalty
    };
}

export function trySaphyrosActiveReload(g) {
    const r = g?.ship?.saphyReload;
    if (!r?.active) return false;
    if (r.jammed) {
        g.audio?.playSfx?.("saphyros_jam");
        return false;
    }
    if (r.t >= r.perfectStart && r.t <= r.perfectEnd) {
        // PERFECT ACTIVE RELOAD! Instant full magazine + SOBRECARGA ÓPTICA + Streak Voice Director!
        const spec = getSaphyrosSpec(g);
        const dir = ensureSaphyrosDirector(g);
        const wasJammed = Boolean(dir.lastReloadJammed);
        dir.lastReloadJammed = false;
        dir.perfectStreak = (dir.perfectStreak || 0) + 1;
        g.ship.saphyReload = null;
        g.ship.saphyMagSize = spec.magSize;
        g.ship.saphyAmmo = spec.magSize;
        g.ship.saphyOvercharged = true;
        g.ship.saphyPerfectFlash = 0.55;
        g.r2d?.spawnRing?.(g.ship.x, g.ship.y, "#38bdf8", 68);
        g.r2d?.spawnRing?.(g.ship.x, g.ship.y, "#ffe28a", 46);
        g.r2d?.spawnParticles?.(g.ship.x, g.ship.y, "#e0f2fe", 10, 175);
        g.r2d?.spawnFloatText?.(g.ship.x, g.ship.y - 28, "SOBRECARGA ÓPTICA", "#7dd3fc", true);
        g.audio?.playSfx?.("saphyros_perfect_reload");
        const stCat = wasJammed ? "jam_redemption"
            : (dir.perfectStreak >= 5 ? "streak_5"
                : (dir.perfectStreak === 4 ? "streak_4"
                    : (dir.perfectStreak === 3 ? "streak_3"
                        : (dir.perfectStreak === 2 ? "streak_2" : "perfect"))));
        triggerSaphyrosVoice(g, stCat, { streak: dir.perfectStreak }, g._lastNowSec || 0);
        return true;
    }
    // Early click -> brief optical jam + reset streak!
    const dir = ensureSaphyrosDirector(g);
    dir.perfectStreak = 0;
    dir.lastReloadJammed = true;
    r.jammed = true;
    r.jamFlash = 0.45;
    r.dur += r.penalty || 0.62;
    g.r2d?.spawnFloatText?.(g.ship.x, g.ship.y - 28, "ATASCO", "#ff687c", false);
    g.audio?.playSfx?.("saphyros_jam");
    triggerSaphyrosVoice(g, "jam", {}, g._lastNowSec || 0);
    return false;
}

function computeOffscreenOrigin(g, x0, y0, cutAng) {
    // Strictly collinear with the exact line traced by the player — enters from whichever direction matches (x0 -> x1)!
    const dist = 1400;
    const nx = Math.cos(cutAng);
    const ny = Math.sin(cutAng);
    return {
        x: x0 - nx * dist,
        y: y0 - ny * dist,
        ang: cutAng
    };
}

export function executeSaphyrosCut(g, vec, { isEcho = false, dmgScale = 1, nowSec = 0 } = {}) {
    const spec = getSaphyrosSpec(g);
    const overcharged = !isEcho && Boolean(g.ship.saphyOvercharged);
    if (!isEcho) g.ship.saphyOvercharged = false;

    const wMod = g.run?.weaponMod || null;
    const beamHalfW = (spec.beamWidth * 0.5) * (overcharged ? 1.52 : 1.0) * (isEcho ? 0.85 : 1.0);
    const critChance = (g.run?.critChance || 0) + (spec.accCritBonus || 0) + (overcharged && wMod === "saphyros_relay" ? 1.0 : (overcharged ? 0.25 : 0));
    const baseDmg = spec.damage
        * (g.run?.damageMult || 1)
        * spec.dmgBonusFromProj
        * (overcharged ? spec.overchargeMult : 1)
        * dmgScale;

    if (!Array.isArray(g.saphyrosBeams)) g.saphyrosBeams = [];
    if (!Array.isArray(g.saphyrosWallMarks)) g.saphyrosWallMarks = [];
    if (!Array.isArray(g.saphyrosImpacts)) g.saphyrosImpacts = [];

    const origin = computeOffscreenOrigin(g, vec.x0, vec.y0, vec.ang);
    const vecLen = Math.hypot(vec.x1 - vec.x0, vec.y1 - vec.y0);
    const tipRadius = getSaphyrosTipRadius(vecLen);
    const tipCritInfo = computeSaphyrosTipCrit(critChance);
    const seed = Math.random() * 1000 + 1;
    const travelDur = isEcho ? 0.055 : (overcharged ? 0.068 : 0.082);
    const beamObj = {
        x0: vec.x0, y0: vec.y0, x1: vec.x1, y1: vec.y1,
        originX: origin.x, originY: origin.y,
        width: beamHalfW * 2,
        tipRadius,
        tipHit: false,
        overcharged,
        isEcho,
        seed,
        relayBurn: !isEcho && wMod === "saphyros_relay",
        burnLife: (!isEcho && wMod === "saphyros_relay") ? 0.75 : 0,
        burnTick: 0.16,
        burnDmg: Math.max(12, Math.round(baseDmg * 0.24)),
        life: isEcho ? 0.46 : (overcharged ? 0.74 : 0.58),
        maxLife: isEcho ? 0.46 : (overcharged ? 0.74 : 0.58),
        age: 0
    };
    g.saphyrosBeams.push(beamObj);

    // Schedule floor impact crater + ricochet blast at end of trajectory (x1, y1) right as the bullet arrives!
    const impactObj = {
        x: vec.x1, y: vec.y1, ang: vec.ang,
        overcharged, isEcho, tipCrit: false, seed: seed + 19.3,
        sfxPlayed: isEcho,
        age: -travelDur * 0.88,
        life: isEcho ? 1.4 : (overcharged ? 2.8 : 2.3),
        maxLife: isEcho ? 1.4 : (overcharged ? 2.8 : 2.3)
    };
    g.saphyrosImpacts.push(impactObj);
    if (g.saphyrosImpacts.length > 16) g.saphyrosImpacts.shift();

    // Stamp glowing fractured scars wherever the optical round sliced solid walls!
    const marks = sampleSaphyrosWallMarks(g.voxelMap, vec.x0, vec.y0, vec.x1, vec.y1);
    if (marks.length > 0) {
        g.saphyrosWallMarks.push(...marks);
        if (!isEcho) g.audio?.playSfx?.("saphyros_wallbang");
    }
    g.handleBrokenLamps?.(g.voxelMap?.checkBrokenLamps?.(vec.x0, vec.y0, 26) || []);

    // Impact juice (micro perpendicular punch + hitstop + sapphire flash)
    const nx = Math.cos(vec.ang), ny = Math.sin(vec.ang);
    g.r2d?.addCameraPunch?.(-ny, nx, overcharged ? 6.5 : 3.2);
    g.r2d?.addShake?.(overcharged ? 7.5 : (isEcho ? 3.0 : 4.6));
    if (overcharged) {
        g.r2d?.addChroma?.(4.5);
        g.r2d?.addFlash?.(0.16, "56, 189, 248");
        g.hitStop = Math.max(g.hitStop || 0, 0.042);
    } else if (!isEcho) {
        g.hitStop = Math.max(g.hitStop || 0, 0.022);
    }
    g.r2d?.spawnRing?.(vec.x0, vec.y0, overcharged ? "#ffe28a" : "#38bdf8", overcharged ? 58 : 38);
    g.r2d?.spawnParticles?.(vec.x1, vec.y1, "#7dd3fc", overcharged ? 14 : 8, 195);
    g.audio?.playSfx?.("saphyros_fire", { overcharged, isEcho });

    // Penetrating damage along the entire segment (ignores ALL walls, cover & front shields!)
    // Ordered front-to-back so Perforación Cinética ramps damage cleanly across pierced foes.
    // Lethal Tip (x1, y1): GUARANTEED CRIT + converts critChance 1:1 into bonus crit damage!
    let kills = 0;
    let tipHits = 0;
    let wallHits = 0;
    let eliteEvent = false;
    let bossKilled = false;
    let overkillKill = false;
    let closeRangeHit = false;
    let hitPrincess = false;
    let hitDeux = false;
    let hitAny = false;
    const hitList = [];
    for (const e of (g.enemies || [])) {
        if (!e || e.isAlly || e.museumDisplay || e.broken || e.dying || e.hp <= 0) continue;
        const proj = projectPointOnSegment(e.x, e.y, vec.x0, vec.y0, vec.x1, vec.y1);
        if (proj.dist <= beamHalfW + (e.radius || 18)) {
            const distFromStart = Math.hypot(e.x - vec.x0, e.y - vec.y0);
            const distToTip = Math.hypot(e.x - vec.x1, e.y - vec.y1);
            const isTipHit = distToTip <= tipRadius + (e.radius || 18);
            hitList.push({ e, distFromStart, isTipHit });
        }
    }
    hitList.sort((a, b) => a.distFromStart - b.distFromStart);
    for (let idx = 0; idx < hitList.length; idx++) {
        const { e, isTipHit } = hitList[idx];
        hitAny = true;
        if (Math.hypot(e.x - g.ship.x, e.y - g.ship.y) < 95) closeRangeHit = true;
        if (e.kind === "theater_princess" || e.kind?.startsWith("princess_")) hitPrincess = true;
        if (e.kind === "deux_boss") hitDeux = true;
        const throughWall = hasWallBetween(g.voxelMap, g.ship.x, g.ship.y, e.x, e.y);
        if (throughWall) wallHits++;
        const isCrit = isTipHit ? true : (Math.random() < critChance);
        const critMult = isTipHit ? tipCritInfo.critMult : 1.5;
        const pierceRamp = 1 + idx * (spec.chainBonusPerHit || 0);
        const wallMult = throughWall ? (spec.wallbangMult || 1) : 1;
        // Combined wallbang + chain cap at +60% (1.60x) per REWORK_BUILDS §3.4
        const combinedMult = Math.min(1.60, pierceRamp * wallMult);
        const dmg = Math.round(baseDmg * combinedMult * (isCrit ? critMult : 1));
        const hpBefore = e.hp;
        const wasAlive = hpBefore > 0;
        const isBoss = Boolean(e.bossTitle || e.kind === "theater_princess" || e.kind === "deux_boss" || e.kind?.includes("miniboss"));
        const isHeavy = Boolean(isBoss || e.isRealityElite || e.kind === "pilot_bastion");
        const saphyProc = isEcho ? 0.25 : (isTipHit ? 3.00 : 1.40);
        damageEnemy(g, e, dmg, isCrit, nx, ny, { ignoreShield: true, isChainHit: isEcho, procCoeff: saphyProc });
        if (isTipHit) {
            tipHits++;
            g.r2d?.spawnFloatText?.(e.x, e.y - (e.radius || 18) - 22, `¡PUNTA! ×${critMult.toFixed(2)}`, "#ffe88e", true);
            g.r2d?.spawnParticles?.(e.x, e.y, "#ffe88e", 7, 175);
        }
        if (wasAlive && e.hp <= 0 && !e.isDummy) {
            kills++;
            if (isBoss) bossKilled = true;
            if (isHeavy) eliteEvent = true;
            if (dmg >= hpBefore * 2) overkillKill = true;
        } else if (e.kind === "pilot_bastion" && throughWall) {
            eliteEvent = true;
        }
    }
    if (tipHits > 0) {
        beamObj.tipHit = true;
        impactObj.tipCrit = true;
        g.r2d?.spawnRing?.(vec.x1, vec.y1, "#ffe88e", overcharged ? 76 : 60);
        g.r2d?.addShake?.(overcharged ? 9.0 : 6.2);
        if (!isEcho) {
            g.hitStop = Math.max(g.hitStop || 0, overcharged ? 0.056 : 0.036);
            g.audio?.playSfx?.("saphyros_tip_crit", { overcharged });
        }
    }
    if (g.arenaMode === "deux" && g.deux?.echoPods?.length) {
        const midX = (vec.x0 + vec.x1) * 0.5;
        const midY = (vec.y0 + vec.y1) * 0.5;
        for (const pod of [...g.deux.echoPods]) {
            if (distancePointToSegment(pod.x, pod.y, vec.x0, vec.y0, vec.x1, vec.y1) <= beamHalfW + (pod.radius || 16)) {
                hitDeuxEchoPods(g, g.deux, pod.x, pod.y, 16, Math.round(baseDmg));
                hitAny = true;
            }
        }
        void midX; void midY;
    }

    // Evolution Branch A: Twin Sapphire Cross-Cut echo!
    if (!isEcho && wMod === "saphyros_twin") {
        const cx = (vec.x0 + vec.x1) * 0.5;
        const cy = (vec.y0 + vec.y1) * 0.5;
        const half = Math.hypot(vec.x1 - vec.x0, vec.y1 - vec.y0) * 0.42;
        const pAng = vec.ang + Math.PI / 2;
        if (!Array.isArray(g.saphyrosEchoes)) g.saphyrosEchoes = [];
        g.saphyrosEchoes.push({
            delay: 0.24,
            dmgScale: 0.62,
            vec: {
                x0: cx - Math.cos(pAng) * half, y0: cy - Math.sin(pAng) * half,
                x1: cx + Math.cos(pAng) * half, y1: cy + Math.sin(pAng) * half,
                len: half * 2, ang: pAng
            }
        });
    }

    if (!isEcho) {
        const dir = ensureSaphyrosDirector(g);
        const roomKey = g.dungeon?.activeRoomId
            ? `${g.roomState?.floor || 1}:${g.dungeon.activeRoomId}`
            : `${g.arenaMode || "combat"}:${g.roomState?.floor || 1}:${g.roomState?.room || 1}`;
        if (dir.lastRoomKey !== roomKey) {
            dir.lastRoomKey = roomKey;
            dir.roomKills = 0;
            dir.pentaSpokenRoom = false;
        }
        if (kills > 0) dir.roomKills = (dir.roomKills || 0) + kills;
        if (hitAny) dir.tipStreak = tipHits > 0 ? (dir.tipStreak || 0) + 1 : 0;
        const lowHpClutch = kills > 0 && g.run?.maxHp > 0 && (g.run.hp / g.run.maxHp) <= 0.30;
        const isLongShot = hitAny && vecLen >= 360;

        const hostilesLeft = (g.enemies || []).some((e) => e && !e.isAlly && !e.museumDisplay && !e.broken && !e.dying && !e.isDummy && e.hp > 0);
        const pendingLeft = (g.pendingSpawns?.length || 0) > 0;
        const waitingTheaterWave = Boolean(g.arenaMode === "theater" && g.theater?.waitingNextWave);
        const waitingTheaterRespawn = Boolean(g.arenaMode === "theater" && g.theater && !g.theater.bossSpawned && !g.theater.reinforcementsSpawned && g.theater.reinforcementsQueue?.length);
        const canClearNow = g.arenaMode === "reality"
            ? Boolean(g.reality?.activePillarId && g.reality.pillars?.find((p) => p.id === g.reality.activePillarId)?.state === "cleanup")
            : (g.arenaMode === "theater" || (g.roomState?.wave || 1) >= (g.roomState?.maxWaves || 1));
        const isCombatArena = g.arenaMode !== "bestiary" && g.arenaMode !== "deux" && !g.inRefugioMuseum && !g.roomState?.isMinigame && !g.roomState?.cleared;
        const roomCleared = Boolean(isCombatArena && kills >= 1 && !hostilesLeft && !pendingLeft && !waitingTheaterWave && !waitingTheaterRespawn && canClearNow);
        const hasLiveHostiles = Boolean(hostilesLeft || pendingLeft || (g.enemies || []).some((e) => e && !e.isAlly && !e.museumDisplay && !e.broken && !e.dying && e.hp > 0));

        const vCtx = {
            zone: g.roomState?.floor || 1,
            kills,
            roomKills: dir.roomKills,
            killedAny: kills > 0,
            roomCleared,
            hasLiveHostiles,
            weaponMod: wMod
        };
        if (bossKilled) triggerSaphyrosVoice(g, "boss_kill", vCtx, nowSec);
        else if (hitDeux) triggerSaphyrosVoice(g, "boss_deux", vCtx, nowSec);
        else if (hitPrincess) triggerSaphyrosVoice(g, "boss_princess", vCtx, nowSec);
        else if (kills >= 5 || roomCleared || (kills >= 1 && dir.roomKills >= 5 && !dir.pentaSpokenRoom)) triggerSaphyrosVoice(g, "multi_5", vCtx, nowSec);
        else if (kills === 4) triggerSaphyrosVoice(g, "multi_4", vCtx, nowSec);
        else if (kills === 3) triggerSaphyrosVoice(g, "multi_3", vCtx, nowSec);
        else if (kills === 2) triggerSaphyrosVoice(g, "multi_2", vCtx, nowSec);
        else if (lowHpClutch) triggerSaphyrosVoice(g, "clutch_save", vCtx, nowSec);
        else if (dir.tipStreak >= 2 && tipHits > 0) triggerSaphyrosVoice(g, "tip_streak", vCtx, nowSec);
        else if (closeRangeHit) triggerSaphyrosVoice(g, "close_range", vCtx, nowSec);
        else if (tipHits > 0) triggerSaphyrosVoice(g, "tip_crit", vCtx, nowSec);
        else if (eliteEvent) triggerSaphyrosVoice(g, "elite", vCtx, nowSec);
        else if (wallHits > 0) triggerSaphyrosVoice(g, "wallbang", vCtx, nowSec);
        else if (overkillKill) triggerSaphyrosVoice(g, "overkill", vCtx, nowSec);
        else if (isLongShot) triggerSaphyrosVoice(g, "long_shot", vCtx, nowSec);
        else if (overcharged && hitAny) triggerSaphyrosVoice(g, "overcharge", vCtx, nowSec);
        else if (!hitAny && !hasLiveHostiles && g.roomState?.cleared) triggerSaphyrosVoice(g, "idle_shot", vCtx, nowSec);
        else if (!hitAny && marks.length > 0 && hasLiveHostiles && Math.random() < 0.45) triggerSaphyrosVoice(g, "lore", vCtx, nowSec);
        else if (!hitAny && hasLiveHostiles) triggerSaphyrosVoice(g, "miss", vCtx, nowSec);
        else if (hitAny) triggerSaphyrosVoice(g, "fire", vCtx, nowSec);
    } else if (hitAny) {
        triggerSaphyrosVoice(g, "evo", { weaponMod: wMod }, nowSec);
    }
    if (!isEcho) g.events?.emit?.("onPrimaryFired", { weapon: spec, overcharged, hitAny });
}

export function updateSaphyrosTick(g, dt, nowSec = 0) {
    g._lastNowSec = nowSec;
    if (g.ship?.saphyPerfectFlash > 0) g.ship.saphyPerfectFlash = Math.max(0, g.ship.saphyPerfectFlash - dt);
    if (g.ship?.saphyCycleTimer > 0) g.ship.saphyCycleTimer = Math.max(0, g.ship.saphyCycleTimer - dt);

    // Track long thoughtful aiming (Quiet / The End / calm lines!)
    const drag = g.ship?.saphyDrag;
    if (drag?.active) {
        drag.holdTime = (drag.holdTime || 0) + dt;
        if (!drag.longAimSpoken && drag.holdTime >= 3.5) {
            drag.longAimSpoken = true;
            triggerSaphyrosVoice(g, "cancel", {}, nowSec);
        }
    }

    // Active reload sweep
    const r = g.ship?.saphyReload;
    if (r?.active) {
        r.t += dt / Math.max(0.1, r.dur);
        if (r.jamFlash > 0) r.jamFlash = Math.max(0, r.jamFlash - dt);
        if (!r.cuePlayed && !r.jammed && r.t >= r.perfectStart) {
            r.cuePlayed = true;
            g.audio?.playSfx?.("saphyros_reload_cue");
            ejectSaphyrosCasing(g, -1);
        }
        if (r.t >= 1) {
            const spec = getSaphyrosSpec(g);
            g.ship.saphyReload = null;
            g.ship.saphyMagSize = spec.magSize;
            g.ship.saphyAmmo = spec.magSize;
            ensureSaphyrosDirector(g).perfectStreak = 0;
        }
    }

    // Delayed twin sapphire cross-echoes
    if (g.saphyrosEchoes?.length) {
        for (let i = g.saphyrosEchoes.length - 1; i >= 0; i--) {
            const ec = g.saphyrosEchoes[i];
            ec.delay -= dt;
            if (ec.delay <= 0) {
                executeSaphyrosCut(g, ec.vec, { isEcho: true, dmgScale: ec.dmgScale, nowSec });
                g.saphyrosEchoes.splice(i, 1);
            }
        }
    }

    // Optical beam decay + Frecuencia de Relé lingering burn!
    if (g.saphyrosBeams?.length) {
        for (let i = g.saphyrosBeams.length - 1; i >= 0; i--) {
            const bm = g.saphyrosBeams[i];
            bm.age += dt;
            bm.life -= dt;
            if (bm.relayBurn && bm.burnLife > 0) {
                bm.burnLife -= dt;
                bm.burnTick -= dt;
                if (bm.burnTick <= 0) {
                    bm.burnTick = 0.22;
                    for (const e of (g.enemies || [])) {
                        if (!e || e.isAlly || e.museumDisplay || e.broken || e.dying || e.hp <= 0) continue;
                        if (distancePointToSegment(e.x, e.y, bm.x0, bm.y0, bm.x1, bm.y1) <= bm.width * 0.55 + (e.radius || 18)) {
                            damageEnemy(g, e, bm.burnDmg, false, 0, -1, { isChainHit: true });
                        }
                    }
                }
            }
            if (bm.life <= 0 && (bm.burnLife || 0) <= 0) g.saphyrosBeams.splice(i, 1);
        }
    }

    // Floor impact craters & delayed ricochet SFX synced right as each supersonic round lands!
    if (g.saphyrosImpacts?.length) {
        for (let i = g.saphyrosImpacts.length - 1; i >= 0; i--) {
            const imp = g.saphyrosImpacts[i];
            imp.age += dt;
            if (imp.age >= 0) {
                if (!imp.sfxPlayed) {
                    imp.sfxPlayed = true;
                    g.audio?.playSfx?.("saphyros_impact", { overcharged: imp.overcharged });
                }
                imp.life -= dt;
                if (imp.life <= 0) g.saphyrosImpacts.splice(i, 1);
            }
        }
    }

    // Spinning ejected sapphire-gold optic cartridge casings
    if (g.saphyrosCasings?.length) {
        for (let i = g.saphyrosCasings.length - 1; i >= 0; i--) {
            const c = g.saphyrosCasings[i];
            c.x += c.vx * dt;
            c.y += c.vy * dt;
            c.vy += 280 * dt;
            c.vx *= 0.94;
            c.rot += c.vrot * dt;
            c.life -= dt;
            if (c.life <= 0) g.saphyrosCasings.splice(i, 1);
        }
    }

    // Wall cooling scars fade
    if (g.saphyrosWallMarks?.length) {
        for (let i = g.saphyrosWallMarks.length - 1; i >= 0; i--) {
            g.saphyrosWallMarks[i].life -= dt;
            if (g.saphyrosWallMarks[i].life <= 0) g.saphyrosWallMarks.splice(i, 1);
        }
    }

    // Haloshot spinning Relicario coins & golden ricochet chain beams
    updateHaloshotTick(g, dt);
}
