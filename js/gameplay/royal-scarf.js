// Bufanda Real («Royal Guard» Weapon) — Wind-Scarf Physics, Perfect Parry Reset & Royal Release
// 100% DOM-free & headless-testable.

import { WEAPONS_REGISTRY } from "../data/catalog.js";
import { getWeaponModuleBonuses } from "../data/weapon-modules.js";
import { triggerHaptic } from "../core/touch-comfort.js";
import { damageEnemy } from "./combat.js";
import { hitDeuxEchoPods } from "./deux-boss/arena.js";

const PRIMARY_SEGMENTS = 10;
const ALT_SEGMENTS = 6;
const POST_PARRY_GRACE = 0.09;

export function isScarfEquipped(g) {
    return (g?.save?.equippedWeapon || "pulse") === "scarf";
}

export function getScarfSpec() {
    return WEAPONS_REGISTRY.scarf;
}

export function getScarfMaxCharges(g) {
    const base = getScarfSpec().maxCharges || 5;
    const bonusProj = Math.min(2, g?.run?.bonusProjectiles || 0);
    const modBonus = g?.run?.weaponMod === "scarf_judgment" ? 2 : 0;
    const wModBonus = getWeaponModuleBonuses(g?.run, "scarf").maxChargeBonus || 0;
    return base + bonusProj + modBonus + wModBonus;
}

export function getScarfPerfectWindow(g) {
    const base = getScarfSpec().perfectWindow || 0.16;
    const accBonus = Math.max(0, 1 - (g?.run?.accuracyFactor ?? 1)) * 0.08;
    const modBonus = g?.run?.weaponMod === "scarf_bastion" ? 0.06 : 0;
    const wModBonus = getWeaponModuleBonuses(g?.run, "scarf").perfectWinBonus || 0;
    return Math.min(0.28, base + accBonus + modBonus + wModBonus);
}

export function getScarfParryDuration(g) {
    const base = getScarfSpec().parryDuration || 0.25;
    const modBonus = g?.run?.weaponMod === "scarf_bastion" ? 0.05 : 0;
    return Math.max(getScarfPerfectWindow(g) + 0.05, base + modBonus);
}

export function getScarfWhiffCooldown(g) {
    const base = getScarfSpec().whiffCooldown || 0.54;
    const rate = Math.max(0.55, Math.min(1.2, g?.run?.fireRateMult || 1));
    return Math.max(0.28, base * rate);
}

export function getScarfHoldThreshold(g) {
    const rate = Math.max(0.6, Math.min(1.15, g?.run?.fireRateMult || 1));
    return Math.max(0.18, 0.26 * rate);
}

export function ensureScarfState(ship) {
    if (!ship) return null;
    if (!Array.isArray(ship.scarfNodes) || ship.scarfNodes.length !== PRIMARY_SEGMENTS) {
        ship.scarfNodes = Array.from({ length: PRIMARY_SEGMENTS }, (_, i) => ({
            x: (ship.x || 0),
            y: (ship.y || 0) + 8 + i * 6.5
        }));
    }
    if (!Array.isArray(ship.scarfAltNodes) || ship.scarfAltNodes.length !== ALT_SEGMENTS) {
        ship.scarfAltNodes = Array.from({ length: ALT_SEGMENTS }, (_, i) => ({
            x: (ship.x || 0) + 4,
            y: (ship.y || 0) + 8 + i * 5.2
        }));
    }
    if (!Array.isArray(ship.scarfReleaseFx)) ship.scarfReleaseFx = [];
    if (typeof ship.scarfCharges !== "number") ship.scarfCharges = 0;
    if (typeof ship.scarfParryTimer !== "number") ship.scarfParryTimer = 0;
    if (typeof ship.scarfParryElapsed !== "number") ship.scarfParryElapsed = 0;
    if (typeof ship.scarfParryCd !== "number") ship.scarfParryCd = 0;
    if (typeof ship.scarfPostParryGrace !== "number") ship.scarfPostParryGrace = 0;
    if (typeof ship.scarfCombo !== "number") ship.scarfCombo = 0;
    if (typeof ship.scarfHoldTime !== "number") ship.scarfHoldTime = 0;
    if (typeof ship.scarfHolding !== "boolean") ship.scarfHolding = false;
    if (typeof ship.scarfParryBurst !== "number") ship.scarfParryBurst = 0;
    return ship;
}

export function resetScarfRuntime(ship, keepNodes = false, keepCharges = false) {
    if (!ship) return;
    if (!keepCharges) ship.scarfCharges = 0;
    ship.scarfParryTimer = 0;
    ship.scarfParryElapsed = 0;
    ship.scarfParryCd = 0;
    ship.scarfPostParryGrace = 0;
    if (!keepCharges) ship.scarfCombo = 0;
    ship.scarfHoldTime = 0;
    ship.scarfHolding = false;
    ship.scarfParryBurst = 0;
    ship.scarfReleaseFx = [];
    if (!keepNodes) {
        ship.scarfNodes = null;
        ship.scarfAltNodes = null;
    }
}

function stepRibbonChain(nodes, anchorX, anchorY, segLen, dt, windX, windY, perpX, perpY, nowSec, freq, amp, shipVx, shipVy) {
    if (!nodes?.length) return;
    nodes[0].x = anchorX;
    nodes[0].y = anchorY;

    // Reset stray teleported scarf instantly (room transitions / recall!)
    if (Math.hypot((nodes[1]?.x ?? anchorX) - anchorX, (nodes[1]?.y ?? anchorY) - anchorY) > 120) {
        for (let i = 1; i < nodes.length; i++) {
            nodes[i].x = anchorX - Math.sin(0) * i * segLen + (windX > 0 ? i * 2 : -i * 2);
            nodes[i].y = anchorY + i * segLen * 0.85;
        }
    }

    const drag = Math.exp(-7.5 * dt);
    for (let i = 1; i < nodes.length; i++) {
        const u = i / (nodes.length - 1);
        const wave = Math.sin(nowSec * freq - i * 0.82) * amp * (0.45 + u * 0.95);
        const flutter = Math.cos(nowSec * (freq * 1.9) - i * 1.35) * amp * 0.24 * u;
        const n = nodes[i];
        n.x += (windX * (0.7 + u * 0.65) + perpX * (wave + flutter) - shipVx * 0.14) * dt;
        n.y += (windY * (0.7 + u * 0.65) + perpY * (wave + flutter) - shipVy * 0.14) * dt;

        // Pull back smoothly along chain constraint from parent node
        const prev = nodes[i - 1];
        const dx = n.x - prev.x;
        const dy = n.y - prev.y;
        const dist = Math.hypot(dx, dy) || 0.001;
        const targetX = prev.x + (dx / dist) * segLen;
        const targetY = prev.y + (dy / dist) * segLen;
        n.x = targetX + (n.x - targetX) * drag * 0.08;
        n.y = targetY + (n.y - targetY) * drag * 0.08;
    }
}

export function updateScarfPhysics(ship, dt, nowSec = 0) {
    if (!ship) return;
    ensureScarfState(ship);
    const safeDt = Math.max(0.001, Math.min(0.05, Number(dt) || 0.016));

    // Anchor right behind the ship's neck/shoulders in world coordinates
    const sinA = Math.sin(ship.angle || 0);
    const cosA = Math.cos(ship.angle || 0);
    const anchorX = (ship.x || 0) - sinA * 5;
    const anchorY = (ship.y || 0) + cosA * 5;

    // Gentle living lunar breeze swirling even when standing completely still!
    const shipVx = (ship.vx || 0) + (ship.dashVx || 0);
    const shipVy = (ship.vy || 0) + (ship.dashVy || 0);
    const speed = Math.hypot(shipVx, shipVy);
    const chargeBoost = Math.min(1, (ship.scarfCharges || 0) / 5);

    const breezeAng = 0.65 + Math.sin(nowSec * 0.72) * 0.38;
    const baseWindMag = 105 + chargeBoost * 65 + Math.sin(nowSec * 2.1) * 24;
    const windX = Math.cos(breezeAng) * baseWindMag * (speed > 40 ? 0.55 : 1) - sinA * 52;
    const windY = Math.sin(breezeAng) * baseWindMag * (speed > 40 ? 0.55 : 1) + cosA * 52;

    const wLen = Math.hypot(windX, windY) || 1;
    const perpX = -windY / wLen;
    const perpY = windX / wLen;

    const segLen = 6.2 + chargeBoost * 1.1 + Math.min(1.6, speed * 0.0022);
    const freq = 6.8 + chargeBoost * 3.8 + Math.min(4.2, speed * 0.008);
    const amp = 78 + chargeBoost * 52 + Math.min(44, speed * 0.08);

    stepRibbonChain(ship.scarfNodes, anchorX, anchorY, segLen, safeDt, windX, windY, perpX, perpY, nowSec, freq, amp, shipVx, shipVy);
    stepRibbonChain(
        ship.scarfAltNodes,
        anchorX + cosA * 4,
        anchorY + sinA * 4,
        segLen * 0.78,
        safeDt,
        windX * 0.86 + perpX * 26,
        windY * 0.86 + perpY * 26,
        perpX, perpY,
        nowSec + 0.55,
        freq * 1.18,
        amp * 0.82,
        shipVx, shipVy
    );

    if (ship.scarfParryBurst > 0) ship.scarfParryBurst = Math.max(0, ship.scarfParryBurst - safeDt);
    if (ship.scarfPostParryGrace > 0) ship.scarfPostParryGrace = Math.max(0, ship.scarfPostParryGrace - safeDt);
    if (ship.scarfParryCd > 0) ship.scarfParryCd = Math.max(0, ship.scarfParryCd - safeDt);
    if (ship.scarfReleaseFx.length > 0) {
        for (let i = ship.scarfReleaseFx.length - 1; i >= 0; i--) {
            ship.scarfReleaseFx[i].t += safeDt;
            if (ship.scarfReleaseFx[i].t >= ship.scarfReleaseFx[i].dur) ship.scarfReleaseFx.splice(i, 1);
        }
    }
}

export function startScarfParry(g) {
    if (!g?.ship) return false;
    ensureScarfState(g.ship);
    if (g.ship.scarfParryTimer > 0 || g.ship.scarfParryCd > 0) return false;
    g.ship.scarfParryTimer = getScarfParryDuration(g);
    g.ship.scarfParryElapsed = 0;
    g.ship.scarfPerfectFlash = false;
    g.ship.scaleX = 0.88;
    g.ship.scaleY = 1.15;
    g.audio?.playSfx?.("scarf_stance");
    g.r2d?.spawnRing?.(g.ship.x, g.ship.y, "#e5c158", 44);
    triggerHaptic("tap", g.save?.settings);
    return true;
}

export function fireRoyalRelease(g) {
    if (!g?.ship) return false;
    ensureScarfState(g.ship);
    const charges = g.ship.scarfCharges || 0;
    if (charges <= 0) return false;

    const spec = getScarfSpec();
    const maxC = getScarfMaxCharges(g);
    const isMax = charges >= maxC;
    const isJudgment = g.run?.weaponMod === "scarf_judgment";

    g.ship.scarfCharges = 0;
    g.ship.scarfHolding = false;
    g.ship.scarfHoldTime = 0;
    g.ship.scarfParryTimer = 0;
    g.ship.scarfParryCd = 0.16;

    const aimAng = (g.ship.angle || 0) - Math.PI / 2;
    const dirX = Math.cos(aimAng), dirY = Math.sin(aimAng);
    const wBon = getWeaponModuleBonuses(g.run, "scarf");
    const projMult = 1 + ((g.run?.projSpeedMult || 1) - 1) * 0.65;
    const range = Math.round(spec.releaseRange * projMult * wBon.releaseRangeMult * (isMax ? 1.24 : (0.86 + Math.min(charges, 5) * 0.08)));
    const arcHalf = (spec.releaseArc * 0.5) * (isMax ? 1.25 : 1) * (1 + (g.run?.bonusProjectiles || 0) * 0.08 + (isJudgment ? 0.16 : 0));
    const perCharge = spec.chargeDmgStep * (isJudgment ? 1.30 : 1);
    // Safety curve (REWORK_BUILDS §3.4): main slash scales up to 5 charges; charges 6+ fire independent 45% echo slashes!
    const coreCharges = Math.min(charges, 5);
    const echoCount = Math.max(0, charges - 5);
    const rawDmg = (spec.baseReleaseDmg + (coreCharges - 1) * perCharge)
        * (g.run?.damageMult || 1)
        * wBon.releaseDmgMult
        * (isMax ? spec.maxBonusMult : 1);
    const dmg = Math.round(rawDmg);
    const echoSlashDmg = Math.max(1, Math.round(dmg * 0.45));

    // 1. Shatter ALL enemy bullets caught inside the Royal Release cone!
    if (Array.isArray(g.bullets)) {
        for (let i = g.bullets.length - 1; i >= 0; i--) {
            const b = g.bullets[i];
            if (!b || b.friendly) continue;
            const bx = b.x - g.ship.x, by = b.y - g.ship.y;
            const d = Math.hypot(bx, by);
            if (d > range + (b.radius || 4)) continue;
            const angDiff = Math.abs(Math.atan2(Math.sin(Math.atan2(by, bx) - aimAng), Math.cos(Math.atan2(by, bx) - aimAng)));
            if (angDiff <= arcHalf + 0.16 || d < 46) {
                g.r2d?.spawnParticles?.(b.x, b.y, "#ffe88e", 4, 150);
                g.bullets.splice(i, 1);
            }
        }
    }

    // 2. Massive burst strike on every hostile inside the dragon-whip arc
    if (Array.isArray(g.enemies)) {
        const hitList = [];
        for (const e of g.enemies) {
            if (!e || e.isAlly || e.museumDisplay || e.hp <= 0 || e.broken || e.dying || (e.jumpOffset || 0) > 22) continue;
            const ex = e.x - g.ship.x, ey = e.y - g.ship.y;
            const d = Math.hypot(ex, ey);
            if (d > range + (e.radius || 16)) continue;
            const angDiff = Math.abs(Math.atan2(Math.sin(Math.atan2(ey, ex) - aimAng), Math.cos(Math.atan2(ey, ex) - aimAng)));
            if (angDiff <= arcHalf || d < 48 + (e.radius || 16)) {
                hitList.push({ e, ex, ey, d });
            }
        }
        for (const { e, ex, ey, d } of hitList) {
            const len = d || 1;
            damageEnemy(g, e, dmg, isMax || charges >= 3, ex / len, ey / len, { procCoeff: isMax ? 2.40 : 1.00 });
            for (let ec = 0; ec < echoCount; ec++) {
                damageEnemy(g, e, echoSlashDmg, false, ex / len, ey / len, { isChainHit: true, procCoeff: 0.45 });
            }
            if (!e.bossTitle) {
                e.kbX = (e.kbX || 0) + (ex / len) * (isMax ? 380 : 250);
                e.kbY = (e.kbY || 0) + (ey / len) * (isMax ? 380 : 250);
            }
            if (isMax) e.stunTimer = Math.max(e.stunTimer || 0, 0.45);
        }
    }
    if (g.arenaMode === "deux" && g.deux) {
        hitDeuxEchoPods(g, g.ship.x + dirX * (range * 0.5), g.ship.y + dirY * (range * 0.5), range * 0.55, dmg);
    }

    // 3. Push dragon-whip shockwave VFX + iconic feedback!
    g.ship.scarfReleaseFx.push({
        x: g.ship.x, y: g.ship.y, ang: aimAng,
        range, arcHalf, charges, isMax,
        t: 0, dur: isMax ? 0.50 : 0.36
    });
    g.ship.scaleX = 1.38;
    g.ship.scaleY = 0.72;
    g.hitStop = isMax ? 0.105 : 0.055;
    g.r2d?.addShake?.(isMax ? 14 : 7 + charges * 1.1);
    g.r2d?.addCameraPunch?.(-dirX, -dirY, isMax ? 7 : 4.2);
    g.r2d?.addChroma?.(isMax ? 8 : 3.5);
    g.r2d?.addFlash?.(isMax ? 0.28 : 0.14, isMax ? "255, 224, 138" : "255, 76, 108");
    g.r2d?.spawnRing?.(g.ship.x, g.ship.y, isMax ? "#ffe88e" : "#ff4568", isMax ? 132 : 84);
    g.r2d?.spawnDirectionalBurst?.(g.ship.x + dirX * 24, g.ship.y + dirY * 24, dirX, dirY, isMax ? "#ffe88e" : "#ff4568", isMax ? 24 : 14, isMax ? 320 : 250);
    g.r2d?.spawnFloatText?.(g.ship.x, g.ship.y - 34, isMax ? "¡JUICIO REAL!" : `¡LIBERACIÓN ×${charges}!`, isMax ? "#ffe88e" : "#ff7e98", isMax);
    g.audio?.playSfx?.("scarf_release", { charges, isMax });
    triggerHaptic("heavy", g.save?.settings);
    g.events?.emit?.("onPrimaryFired", { weapon: spec, charges, isMax, dmg });
    return true;
}

export function tryScarfInterceptHit(g, { heavy = false, attacker = null, bullet = null } = {}) {
    if (!g?.ship || !isScarfEquipped(g)) return null;
    ensureScarfState(g.ship);
    if (g.ship.scarfParryTimer <= 0) return null;

    const perfWin = getScarfPerfectWindow(g);
    const perfect = g.ship.scarfParryElapsed <= perfWin;
    const maxC = getScarfMaxCharges(g);
    const gain = perfect ? (heavy ? 2 : 1) : 1;
    const prevC = g.ship.scarfCharges || 0;
    g.ship.scarfCharges = Math.min(maxC, prevC + gain);
    const nowMax = g.ship.scarfCharges >= maxC;

    g.ship.scarfParryTimer = 0;
    g.ship.scarfParryElapsed = 0;
    g.ship.scarfPostParryGrace = POST_PARRY_GRACE;
    g.ship.scarfParryBurst = perfect ? 0.34 : 0.22;
    g.ship.iFrames = Math.max(g.ship.iFrames || 0, perfect ? 0.34 : 0.22);

    if (perfect) {
        g.ship.scarfParryCd = 0; // INSTANT RESET on Perfect Parry!
        g.ship.scarfCombo = Math.min(12, (g.ship.scarfCombo || 0) + 1);
        g.hitStop = 0.082;
        g.r2d?.addShake?.(9.5);
        g.r2d?.addChroma?.(5.2);
        g.r2d?.addFlash?.(0.22, nowMax ? "255, 232, 142" : "255, 92, 122");
        g.r2d?.spawnRing?.(g.ship.x, g.ship.y, nowMax ? "#ffe88e" : "#ff4568", 88);
        g.r2d?.spawnParticles?.(g.ship.x, g.ship.y, "#ffe88e", 18, 220);
        g.r2d?.spawnFloatText?.(
            g.ship.x, g.ship.y - 32,
            nowMax ? "¡CARGA MÁXIMA!" : `¡REAL! (${g.ship.scarfCharges}/${maxC})`,
            nowMax ? "#ffe88e" : "#ff99a8",
            true
        );
        g.audio?.playSfx?.("scarf_parry_perfect", { combo: g.ship.scarfCombo, isMax: nowMax });
        triggerHaptic("heavy", g.save?.settings);
    } else {
        g.ship.scarfParryCd = getScarfSpec().blockCooldown || 0.30;
        g.ship.scarfCombo = 0;
        if (g.run?.weaponMod === "scarf_bastion") {
            g.ship.shieldTimer = Math.max(g.ship.shieldTimer || 0, 1.8);
            const waveR = 135;
            const waveDmg = Math.round(32 * (g.run?.damageMult || 1));
            g.r2d?.spawnRing?.(g.ship.x, g.ship.y, "#e5c158", waveR);
            for (const fo of (g.enemies || [])) {
                if (!fo || fo.isAlly || fo.museumDisplay || fo.broken || fo.dying || fo.hp <= 0) continue;
                const fx = fo.x - g.ship.x, fy = fo.y - g.ship.y;
                const fd = Math.hypot(fx, fy);
                if (fd <= waveR + (fo.radius || 16)) {
                    const fl = fd || 1;
                    damageEnemy(g, fo, waveDmg, false, fx / fl, fy / fl, { isChainHit: true });
                    if (!fo.bossTitle) {
                        fo.kbX = (fo.kbX || 0) + (fx / fl) * 220;
                        fo.kbY = (fo.kbY || 0) + (fy / fl) * 220;
                    }
                }
            }
        }
        g.hitStop = 0.04;
        g.r2d?.addShake?.(5.5);
        g.r2d?.spawnRing?.(g.ship.x, g.ship.y, "#dad4bb", 60);
        g.r2d?.spawnParticles?.(g.ship.x, g.ship.y, "#dad4bb", 9, 155);
        g.r2d?.spawnFloatText?.(g.ship.x, g.ship.y - 28, `BLOQUEO (${g.ship.scarfCharges}/${maxC})`, "#dad4bb", false);
        g.audio?.playSfx?.("scarf_block");
        triggerHaptic("dash", g.save?.settings);
    }

    // Knock back melee attackers or punish nearby foes on Perfect / Bastion
    if (attacker && !attacker.bossTitle) {
        const dx = attacker.x - g.ship.x, dy = attacker.y - g.ship.y;
        const d = Math.hypot(dx, dy) || 1;
        attacker.kbX = (attacker.kbX || 0) + (dx / d) * (perfect ? 300 : 180);
        attacker.kbY = (attacker.kbY || 0) + (dy / d) * (perfect ? 300 : 180);
        if (perfect) attacker.stunTimer = Math.max(attacker.stunTimer || 0, 0.4);
    }
    if (bullet && g.bullets) {
        // Reflect parried bullets back toward enemies on Perfect!
        if (perfect) {
            bullet.friendly = true;
            bullet.vx = -bullet.vx * 1.45;
            bullet.vy = -bullet.vy * 1.45;
            bullet.dmg = Math.max(28, (bullet.dmg || 20) * 1.8);
            bullet.life = 1.6;
        }
    }
    return { blocked: true, perfect, charges: g.ship.scarfCharges, isMax: nowMax };
}

// Fast crimson silk lash on M1 when at 0 charges so M1 is always responsive!
export function fireScarfSweep(g) {
    if (!g?.ship) return false;
    ensureScarfState(g.ship);
    if ((g.ship.scarfSweepCd || 0) > 0) return false;
    const spec = getScarfSpec();
    const wBon = getWeaponModuleBonuses(g.run, "scarf");
    const rate = Math.max(0.45, Math.min(1.2, (g.run?.fireRateMult || 1) * (wBon.fireRateMult || 1)));
    g.ship.scarfSweepCd = Math.max(0.15, (spec.sweepCooldown || 0.34) * rate);

    const aimAng = (g.ship.angle || 0) - Math.PI / 2;
    const projMult = 1 + ((g.run?.projSpeedMult || 1) - 1) * 0.45;
    const range = Math.round((spec.sweepRange || 98) * projMult * (wBon.releaseRangeMult || 1));
    const arcHalf = (spec.sweepArc || 1.42) * 0.5;
    const critChance = (g.run?.critChance || 0) + (wBon.critChance || 0);
    const isCrit = Math.random() < critChance;
    const kbForce = Math.round(115 * (wBon.knockbackMult || 1));
    const dmg = Math.round((spec.sweepDamage || 20) * (g.run?.damageMult || 1) * (wBon.dmgMult || 1) * (isCrit ? 1.5 : 1));
    const swingDir = g.ship.scarfSwingDir || 1;
    g.ship.scarfSwingDir = -swingDir;

    for (const e of (g.enemies || [])) {
        if (!e || e.isAlly || e.museumDisplay || e.broken || e.dying || e.hp <= 0 || (e.jumpOffset || 0) > 22) continue;
        const ex = e.x - g.ship.x, ey = e.y - g.ship.y;
        const d = Math.hypot(ex, ey);
        if (d > range + (e.radius || 16)) continue;
        const angDiff = Math.abs(Math.atan2(Math.sin(Math.atan2(ey, ex) - aimAng), Math.cos(Math.atan2(ey, ex) - aimAng)));
        if (angDiff <= arcHalf || d < (e.radius || 16) + 28) {
            const len = d || 1;
            damageEnemy(g, e, dmg, isCrit, ex / len, ey / len, { procCoeff: 0.72 });
            if (!e.bossTitle) {
                e.kbX = (e.kbX || 0) + (ex / len) * kbForce;
                e.kbY = (e.kbY || 0) + (ey / len) * kbForce;
            }
        }
    }
    g.ship.scaleX = 1.18;
    g.ship.scaleY = 0.84;
    g.r2d?.spawnSlashArc?.(g.ship.x, g.ship.y, aimAng, range, arcHalf * 2, swingDir, isCrit ? "#ffe88e" : "#ff5c72");
    g.audio?.playSfx?.("scarf_whiff");
    return true;
}

// 2B M1: Unleash Royal Release if charges > 0, else perform fast Barrido de Seda!
export function handleScarfPrimaryPress(g) {
    if (!g?.ship || !isScarfEquipped(g)) return false;
    ensureScarfState(g.ship);
    if (g.ship.scarfPostParryGrace > 0) return false;
    if ((g.ship.scarfCharges || 0) > 0) {
        return fireRoyalRelease(g);
    }
    return fireScarfSweep(g);
}

// 2B M2: Dedicated Royal Guard Parry stance!
export function handleScarfParryPress(g) {
    if (!g?.ship || !isScarfEquipped(g)) return false;
    ensureScarfState(g.ship);
    return startScarfParry(g);
}

export function handleScarfPress(g) {
    return handleScarfPrimaryPress(g);
}

export function handleScarfRelease(g) {
    if (!g?.ship) return false;
    ensureScarfState(g.ship);
    const wasHold = g.ship.scarfHolding;
    const heldFor = g.ship.scarfHoldTime || 0;
    g.ship.scarfHolding = false;
    g.ship.scarfHoldTime = 0;
    if (wasHold && heldFor >= getScarfHoldThreshold(g) && g.ship.scarfCharges > 0) {
        return fireRoyalRelease(g);
    }
    return false;
}

export function updateScarfWeapon(g, dt) {
    if (!g?.ship) return;
    ensureScarfState(g.ship);
    if ((g.ship.scarfSweepCd || 0) > 0) g.ship.scarfSweepCd = Math.max(0, g.ship.scarfSweepCd - dt);
    if (g.ship.scarfParryTimer > 0) {
        g.ship.scarfParryElapsed += dt;
        g.ship.scarfParryTimer = Math.max(0, g.ship.scarfParryTimer - dt);
        if (g.ship.scarfParryTimer <= 0) {
            // Parry window closed with no intercepted attack -> cooldown + cloth rustle!
            g.ship.scarfParryCd = getScarfWhiffCooldown(g);
            g.ship.scarfCombo = 0;
            g.audio?.playSfx?.("scarf_whiff");
        }
    }
    if (g.ship.scarfHolding && g.ship.scarfCharges > 0) {
        g.ship.scarfHoldTime += dt;
        if (g.ship.scarfHoldTime >= getScarfHoldThreshold(g) + 0.08 && g.ship.scarfParryTimer <= 0) {
            fireRoyalRelease(g);
        }
    }
}
