// Arma «Interceptor» (Módulo Interceptor MK. 02-B) — Rotary Minigun, Dual M2 «Viraje 02-B» & Passive A.PHEM
// 100% DOM-free & headless-testable (mirrors saphyros.js and royal-scarf.js quality standards).

import { WEAPONS_REGISTRY } from "../data/catalog.js";
import { getWeaponModuleBonuses } from "../data/weapon-modules.js";
import { getWeaponProcCoeff } from "../data/status-effects.js";
import { triggerHaptic } from "../core/touch-comfort.js";
import { damageEnemy } from "./combat.js";
import { getBuildVisualTheme } from "../data/builds.js";
import { notifySobrepesoTrigger } from "../data/rare-relics.js";
import { fireEquippedSkill } from "./skills.js";

export function isInterceptorEquipped(g) {
    return (g?.save?.equippedWeapon || "pulse") === "interceptor";
}

export function getInterceptorSpec(g) {
    const base = WEAPONS_REGISTRY.interceptor || {
        damage: 6, fireInterval: 0.072, bulletSpeed: 640, spread: 0.09,
        closeRange: 195, m2Cooldown: 3.2, stealthDur: 3.2, ambushDur: 1.0, ambushMult: 0.55,
        aphemPerHit: 8, aphemBurstDmg: 32, aphemRadius: 110
    };
    const aspect = g?.run?.weaponMod || null;
    const wBon = getWeaponModuleBonuses(g?.run, "interceptor");
    const rateMult = Math.max(0.45, (g?.run?.fireRateMult || 1) * wBon.fireRateMult * (aspect === "int_overdrive" ? 0.75 : 1));
    return {
        ...base,
        fireInterval: Math.max(0.036, base.fireInterval * rateMult),
        damage: Math.max(2, Math.round(base.damage * wBon.dmgMult)),
        bulletSpeed: Math.round(base.bulletSpeed * (g?.run?.projSpeedMult || 1) * wBon.projSpeedMult),
        spread: Math.max(0.02, base.spread * (g?.run?.spreadTighten ?? 1) * wBon.spreadMult),
        pierce: (g?.run?.bonusPierce || 0) + wBon.pierce + (aspect === "int_blackout" ? 1 : 0),
        procCoeff: getWeaponProcCoeff("interceptor"),
        m2Cooldown: Math.max(1.2, base.m2Cooldown * Math.max(0.55, g?.run?.offCdMult || 1) * (wBon.m2CdMult || 1) * (aspect === "int_phantom" ? 0.78 : 1)),
        stealthDur: base.stealthDur + (wBon.stealthDurBonus || 0) + (aspect === "int_phantom" ? 0.8 : 0),
        ambushDur: base.ambushDur,
        ambushMult: base.ambushMult + (wBon.ambushBonus || 0) + (aspect === "int_phantom" ? 0.25 : 0),
        aphemPerHit: base.aphemPerHit * (wBon.aphemMult || 1) * (aspect === "int_overdrive" ? 1.20 : 1),
        aphemRadius: Math.round(base.aphemRadius * (aspect === "int_blackout" ? 1.45 : 1) * wBon.blastMult),
        aphemShieldBonus: aspect === "int_blackout" ? 1.30 : 1.0,
        aphemDmgMult: (wBon.aphemMult || 1)
    };
}

export function ensureInterceptorState(ship) {
    if (!ship) return null;
    if (typeof ship.interceptorSpin !== "number") ship.interceptorSpin = 0;
    if (typeof ship.interceptorM2Cd !== "number") ship.interceptorM2Cd = 0;
    if (typeof ship.stealthTimer !== "number") ship.stealthTimer = 0;
    if (typeof ship.ambushReady !== "boolean") ship.ambushReady = false;
    if (typeof ship.ambushBuffTimer !== "number") ship.ambushBuffTimer = 0;
    if (typeof ship.interceptorSfxCd !== "number") ship.interceptorSfxCd = 0;
    if (typeof ship.lastSeenX !== "number") ship.lastSeenX = ship.x || 0;
    if (typeof ship.lastSeenY !== "number") ship.lastSeenY = ship.y || 0;
    if (!Array.isArray(ship.interceptorAfterimages)) ship.interceptorAfterimages = [];
    if (!Array.isArray(ship.aphemRings)) ship.aphemRings = [];
    return ship;
}

export function resetInterceptorRuntime(ship) {
    if (!ship) return;
    ship.interceptorSpin = 0;
    ship.interceptorM2Cd = 0;
    ship.stealthTimer = 0;
    ship.ambushReady = false;
    ship.ambushBuffTimer = 0;
    ship.interceptorSfxCd = 0;
    ship.interceptorAfterimages = [];
    ship.aphemRings = [];
}

export function updateInterceptorTick(g, dt) {
    const ship = g?.ship;
    if (!ship || !dt || dt <= 0) return;
    ensureInterceptorState(ship);

    if (ship.interceptorM2Cd > 0) ship.interceptorM2Cd = Math.max(0, ship.interceptorM2Cd - dt);
    if (ship.interceptorSfxCd > 0) ship.interceptorSfxCd = Math.max(0, ship.interceptorSfxCd - dt);
    if (ship.ambushBuffTimer > 0) ship.ambushBuffTimer = Math.max(0, ship.ambushBuffTimer - dt);

    if (ship.stealthTimer > 0) {
        ship.stealthTimer = Math.max(0, ship.stealthTimer - dt);
        if (ship.stealthTimer <= 0 && ship.ambushReady && g?.run?.weaponMod === "int_overdrive") {
            ship.ambushBuffTimer = Math.max(ship.ambushBuffTimer, 1.0);
            ship.ambushReady = false;
        }
    } else {
        ship.lastSeenX = ship.x || 0;
        ship.lastSeenY = ship.y || 0;
    }

    const firing = Boolean(g?.isFiringPrimary && isInterceptorEquipped(g));
    ship.interceptorSpin = firing
        ? Math.min(1, ship.interceptorSpin + dt * 6.5)
        : Math.max(0, ship.interceptorSpin - dt * 3.0);

    for (let i = ship.interceptorAfterimages.length - 1; i >= 0; i--) {
        ship.interceptorAfterimages[i].life -= dt;
        if (ship.interceptorAfterimages[i].life <= 0) ship.interceptorAfterimages.splice(i, 1);
    }
    for (let i = ship.aphemRings.length - 1; i >= 0; i--) {
        ship.aphemRings[i].t += dt;
        if (ship.aphemRings[i].t >= ship.aphemRings[i].dur) ship.aphemRings.splice(i, 1);
    }
}

export function triggerAphemBurst(g, e, opts = {}) {
    if (!e || e.isAlly || e.museumDisplay || e.broken || e.dying || e.hp <= 0) return 0;
    const spec = getInterceptorSpec(g);
    const zone = Math.max(1, Math.min(3, Math.floor(Number(opts.zone ?? g?.roomState?.floor) || 1)));
    const isBoss = Boolean(e.bossTitle || e.kind === "chess_boss" || e.kind === "theater_princess" || e.kind === "deux_boss" || e.kind?.startsWith("princess_"));
    const hadShield = Boolean(e.shielded || e.frontShield || (e.shieldTimer || 0) > 0);
    if (hadShield) {
        e.shielded = false;
        e.frontShield = false;
        e.shieldTimer = 0;
    }
    e.aphemSilenceTimer = Math.max(e.aphemSilenceTimer || 0, isBoss ? 1.0 : 1.5);
    e.aphemBuild = 0;

    const baseBurst = spec.aphemBurstDmg * (0.7 + zone * 0.42) * (g?.run?.damageMult || 1) * spec.aphemDmgMult;
    const burstDmg = Math.max(12, Math.round(baseBurst * (hadShield ? spec.aphemShieldBonus : 1.0)));

    // Clear enemy bullets inside the crimson A.PHEM pulse radius!
    if (Array.isArray(g?.bullets)) {
        for (let i = g.bullets.length - 1; i >= 0; i--) {
            const b = g.bullets[i];
            if (!b || b.friendly) continue;
            if (Math.hypot(b.x - e.x, b.y - e.y) <= spec.aphemRadius) {
                g.r2d?.spawnParticles?.(b.x, b.y, "#ff2644", 3, 120);
                g.bullets.splice(i, 1);
            }
        }
    }

    if (g?.ship) {
        ensureInterceptorState(g.ship);
        g.ship.aphemRings.push({ x: e.x, y: e.y, r: spec.aphemRadius, t: 0, dur: 0.42 });
    }
    g?.r2d?.spawnRing?.(e.x, e.y, "#ff2644", spec.aphemRadius);
    g?.r2d?.spawnParticles?.(e.x, e.y, "#ffdbe0", 12, 210);
    g?.r2d?.spawnParticles?.(e.x, e.y, "#ff2644", 10, 175);
    g?.r2d?.spawnFloatText?.(e.x, e.y - (e.radius || 16) - 18, hadShield ? "¡A.PHEM · ESCUDO ROTO!" : "¡A.PHEM!", "#ff2644", true);
    g?.r2d?.addShake?.(isBoss ? 6.5 : 4.2);
    g?.r2d?.addChroma?.(3.8);
    g?.audio?.playSfx?.("aphem_burst");

    for (const fo of (g?.enemies || [])) {
        if (!fo || fo.isAlly || fo.museumDisplay || fo.broken || fo.dying || fo.hp <= 0) continue;
        if (Math.hypot(fo.x - e.x, fo.y - e.y) <= spec.aphemRadius + (fo.radius || 16)) {
            if (fo !== e) fo.aphemSilenceTimer = Math.max(fo.aphemSilenceTimer || 0, isBoss ? 0.6 : 1.0);
            damageEnemy(g, fo, fo === e ? burstDmg : Math.round(burstDmg * 0.55), fo === e, 0, -1, {
                isChainHit: true,
                procCoeff: 0.45
            });
        }
    }
    return burstDmg;
}

export function applyAphemBuildup(g, e, rawAmount = null, opts = {}) {
    if (!e || e.isAlly || e.museumDisplay || e.broken || e.dying || e.hp <= 0 || e.invuln) return false;
    const spec = getInterceptorSpec(g);
    const gain = Math.max(1, Number(rawAmount ?? spec.aphemPerHit) * (opts.isCrit ? 1.35 : 1.0));
    e.aphemMax = 100;
    e.aphemBuild = Math.min(100, (e.aphemBuild || 0) + gain);
    if (e.aphemBuild >= 100) {
        triggerAphemBurst(g, e, opts);
        return true;
    }
    return false;
}

export function fireInterceptorShot(g) {
    if (!g?.ship) return null;
    ensureInterceptorState(g.ship);
    const spec = getInterceptorSpec(g);

    // Attacking from stealth ends camouflage BUT arms the full 1.0s ambush damage window!
    if (g.ship.stealthTimer > 0) {
        g.ship.stealthTimer = 0;
        g.ship.ambushReady = false;
        g.ship.ambushBuffTimer = spec.ambushDur;
        g.ship.lastSeenX = g.ship.x || 0;
        g.ship.lastSeenY = g.ship.y || 0;
        g.r2d?.spawnRing?.(g.ship.x, g.ship.y, "#ff2644", 56);
        g.r2d?.spawnFloatText?.(g.ship.x, g.ship.y - 28, "¡EMBOSCADA +DMG!", "#ffdbe0", true);
        notifySobrepesoTrigger(g, "interceptor_ambush", { fireAux: () => { fireEquippedSkill(g); return true; } });
    }

    const baseAng = (g.ship.angle || 0) - Math.PI / 2;
    const jitter = (Math.random() - 0.5) * 2 * spec.spread;
    const ang = baseAng + jitter;
    const dx = Math.cos(ang), dy = Math.sin(ang);
    const sideOff = ((Math.random() < 0.5 ? -1 : 1) * 4);
    const px = -dy * sideOff, py = dx * sideOff;

    const ambushActive = g.ship.ambushBuffTimer > 0;
    const isCrit = Math.random() < (g.run?.critChance || 0);
    const dmg = Math.max(
        2,
        Math.round(
            spec.damage
            * (g.run?.damageMult || 1)
            * (ambushActive ? (1 + spec.ambushMult) : 1)
            * (isCrit ? 1.5 : 1)
        )
    );
    const theme = getBuildVisualTheme(g.run);

    const bullet = {
        friendly: true,
        isInterceptorShot: true,
        weaponId: "interceptor",
        isCritShot: isCrit,
        aphemAmt: spec.aphemPerHit,
        familyTint: ambushActive ? "#ffdbe0" : (theme.family ? theme.tint : "#ff5c72"),
        familyGlow: ambushActive ? "rgba(255, 38, 68, 0.72)" : "rgba(184, 13, 45, 0.52)",
        x: g.ship.x + dx * 22 + px,
        y: g.ship.y + dy * 22 + py,
        vx: dx * spec.bulletSpeed,
        vy: dy * spec.bulletSpeed,
        speed: spec.bulletSpeed,
        homingRate: g.run?.homingRate || 0,
        dmg,
        radius: ambushActive ? 3.8 : 2.9,
        wallCarveR: 11,
        pierceLeft: spec.pierce,
        hitIds: spec.pierce > 0 ? new Set() : null,
        procCoeff: spec.procCoeff,
        life: 1.35
    };
    g.bullets?.push(bullet);

    g.r2d?.spawnParticles?.(bullet.x, bullet.y, ambushActive ? "#ffdbe0" : "#ff2644", 1, 110);
    g.r2d?.addCameraPunch?.(-dx, -dy, ambushActive ? 0.9 : 0.45);
    if (g.ship.interceptorSfxCd <= 0) {
        g.ship.interceptorSfxCd = 0.085;
        g.audio?.playSfx?.("shot_interceptor", { ambush: ambushActive });
    }
    g.events?.emit?.("onPrimaryFired", { weapon: spec, ambush: ambushActive });
    return bullet;
}

// Dual M2: «Viraje 02-B» (independent from decoupled Paso!)
// - Close (<= 195 px): 180° flip behind target (wall-safe) + slow-mo paralysis + +45 A.PHEM!
// - Far (> 195 px): stealth camouflage + arms 1.0s post-attack ambush damage buff!
export function fireInterceptorM2(g) {
    if (!g?.ship || !isInterceptorEquipped(g)) return { ok: false, mode: "none" };
    ensureInterceptorState(g.ship);
    if (g.ship.interceptorM2Cd > 0 && !g.debug?.flags?.instantCd) return { ok: false, mode: "cooldown" };

    const spec = getInterceptorSpec(g);
    g.ship.interceptorM2Cd = g.debug?.flags?.instantCd ? 0 : spec.m2Cooldown;

    // Locate nearest valid hostile within closeRange (195 px)
    let target = null;
    let bestD = spec.closeRange;
    for (const e of (g.enemies || [])) {
        if (!e || e.isAlly || e.museumDisplay || e.broken || e.dying || e.hp <= 0) continue;
        const d = Math.hypot(e.x - g.ship.x, e.y - g.ship.y);
        if (d <= bestD) { bestD = d; target = e; }
    }

    if (target) {
        const oldX = g.ship.x, oldY = g.ship.y;
        const dx = target.x - oldX, dy = target.y - oldY;
        const len = Math.hypot(dx, dy) || 1;
        const nx = dx / len, ny = dy / len;
        const rawDestX = target.x + nx * ((target.radius || 18) + 38);
        const rawDestY = target.y + ny * ((target.radius || 18) + 38);
        const safeSpot = g.voxelMap?.findNearestClearSpot
            ? g.voxelMap.findNearestClearSpot(rawDestX, rawDestY, 18)
            : { x: rawDestX, y: rawDestY };

        g.ship.interceptorAfterimages.push({ x: oldX, y: oldY, angle: g.ship.angle || 0, life: 0.34, maxLife: 0.34 });
        g.ship.x = safeSpot.x;
        g.ship.y = safeSpot.y;
        g.ship.angle = Math.atan2(target.y - safeSpot.y, target.x - safeSpot.x) + Math.PI / 2;
        g.ship.iFrames = Math.max(g.ship.iFrames || 0, 0.38);

        const isBoss = Boolean(target.bossTitle || target.kind === "chess_boss" || target.kind === "theater_princess" || target.kind === "deux_boss" || target.kind?.startsWith("princess_"));
        if ((target.aphemBackstabIcd || 0) <= 0) {
            target.aphemSlowTimer = Math.max(target.aphemSlowTimer || 0, isBoss ? 0.45 : 1.40);
            target.aphemBackstabIcd = isBoss ? 2.5 : 0.8;
        }
        target.aphemBackstabVuln = 1.40;
        applyAphemBuildup(g, target, 45, { isCrit: false });

        g.r2d?.spawnRing?.(target.x, target.y, "#ff2644", 74);
        g.r2d?.spawnParticles?.(oldX, oldY, "#ff2644", 10, 180);
        g.r2d?.spawnParticles?.(safeSpot.x, safeSpot.y, "#ffdbe0", 12, 180);
        g.r2d?.spawnFloatText?.(target.x, target.y - (target.radius || 16) - 18, "¡VIRAJE 180°!", "#ffdbe0", true);
        g.audio?.playSfx?.("interceptor_flip");
        g.hitStop = Math.max(g.hitStop || 0, 0.045);
        g.r2d?.addShake?.(6.0);
        triggerHaptic("dash", g.save?.settings);
        return { ok: true, mode: "flip", target };
    }

    // Long range: Stealth Camouflage + Ambush Ready!
    g.ship.stealthTimer = spec.stealthDur;
    g.ship.ambushReady = true;
    g.ship.lastSeenX = g.ship.x || 0;
    g.ship.lastSeenY = g.ship.y || 0;
    g.r2d?.spawnRing?.(g.ship.x, g.ship.y, "#b80d2d", 68);
    g.r2d?.spawnParticles?.(g.ship.x, g.ship.y, "#ff2644", 10, 140);
    g.r2d?.spawnFloatText?.(g.ship.x, g.ship.y - 26, "CAMUFLAJE 02-B", "#ffdbe0", false);
    g.audio?.playSfx?.("interceptor_stealth");
    triggerHaptic("tap", g.save?.settings);
    return { ok: true, mode: "stealth" };
}
