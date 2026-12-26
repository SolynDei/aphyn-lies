// Primary Weapons Module (js/gameplay/weapons.js)
// Handles Pulso Estándar, Escopeta de Fragmentos, Lanza Boomerang, Contrato Virtuoso (Katana) & Pod 9J (Hack + Allies).

import { WEAPONS_REGISTRY } from "../data/catalog.js";
import { getBuildVisualTheme } from "../data/builds.js";
import { ENEMY_REGISTRY, HP_PER_HEART, getEnemyPoolForRoom, getRoomHpScale } from "../data/enemies-config.js";
import { explodeBarrel } from "./interactables.js";
import { addEnemy, damageEnemy } from "./combat.js";

export function getEffectiveFireRateMult(g) {
    let mult = g?.run?.fireRateMult || 1;
    if ((g?.run?.shieldReflectBuff || 0) > 0) mult *= 0.78;
    if ((g?.chronoTimer || 0) > 0 && g?.run?.skillMod === "chrono_warp") mult *= 0.78;
    return mult;
}

export function summonZoneAlly(g, nearX, nearY) {
    const floor = g.roomState?.floor || 1;
    const room = g.roomState?.room || 1;
    const pool = getEnemyPoolForRoom(floor, room);
    const kind = pool[(Math.random() * pool.length) | 0] || "chess_pawn";
    const cfg = ENEMY_REGISTRY[kind] || { name: "ALIADO", hpMult: 1 };
    const roomScale = getRoomHpScale(floor, room);
    const spot = g.voxelMap.findNearestClearSpot(nearX + (Math.random() - 0.5) * 90, nearY + (Math.random() - 0.5) * 90, 28);
    const hp = Math.round(2.5 * 1.45 * HP_PER_HEART * roomScale * cfg.hpMult);
    addEnemy(g, kind, spot.x, spot.y, hp, null, true);
    g.r2d.spawnRing(spot.x, spot.y, "#6ee7ff", 78);
    g.r2d.spawnParticles(spot.x, spot.y, "#6ee7ff", 16, 180);
    g.r2d.spawnFloatText(spot.x, spot.y - 24, "ALIADO INVOCADO", "#6ee7ff", true);
    g.audio.playSfx("seal");
}

export function applyEnemyHack(g, e, hackAmt) {
    if (!e || e.isAlly || e.hp <= 0 || e.invuln) return;
    const isBoss = Boolean(e.bossTitle);
    const mult = isBoss ? (e.kind === "chess_boss" || e.kind === "aphyl" ? 0.34 : 0.44) : 1.0;
    e.hackPct = Math.min(100, (e.hackPct || 0) + hackAmt * mult);

    if (e.hackPct >= 100) {
        if (isBoss) {
            e.hackPct = 0;
            damageEnemy(g, e, Math.round(45 * (g.run?.damageMult || 1)), true, 0, -1);
            summonZoneAlly(g, e.x, e.y);
        } else {
            e.isAlly = true;
            e.hackPct = 100;
            e.hp = e.maxHp;
            e.allyLife = 11.5;
            e.allyMaxLife = 11.5;
            e.stunTimer = 0;
            e.telegraph = 0;
            e.heavyWindup = 0;
            e.visibleInLight = true;
            e.displayName = `ALIADO // ${e.displayName}`;
            g.r2d.spawnRing(e.x, e.y, "#6ee7ff", 74);
            g.r2d.spawnParticles(e.x, e.y, "#6ee7ff", 18, 195);
            g.r2d.spawnParticles(e.x, e.y, "#ffffff", 8, 150);
            g.r2d.spawnFloatText(e.x, e.y - e.radius - 10, "¡HACKEADO!", "#6ee7ff", true);
            g.audio.playSfx("hack_complete");
        }
    }
}

// Throw Charged Boomerang Lanza: pierces out & back, returns MUCH faster if it strikes an enemy!
export function throwChargedLance(g, charge = 1) {
    const wep = WEAPONS_REGISTRY.lance;
    const c = Math.max(0.15, Math.min(1, charge));
    const baseAng = g.ship.angle - Math.PI / 2;
    const accFactor = g.run?.accuracyFactor ?? 1.0;
    const jitterAmp = (wep.jitter ?? 0.045) * accFactor;
    const a = baseAng + (Math.random() - 0.5) * 2 * jitterAmp;
    const dx = Math.cos(a), dy = Math.sin(a);

    const wMod = g.run?.weaponMod || null;
    const isVoltLance = wMod === "lance_volt";
    const isOrbitLance = wMod === "lance_orbit";
    const isCrit = Math.random() < (g.run?.critChance || 0);
    const theme = getBuildVisualTheme(g.run);
    const spd = wep.bulletSpeed * (0.68 + 0.55 * c) * (g.run?.projSpeedMult || 1) * (isOrbitLance ? 1.22 : 1);
    const maxRange = (250 + 360 * c) * (1 + ((g.run?.projSpeedMult || 1) - 1) * 0.45) * (isOrbitLance ? 1.15 : 1);
    const dmg = Math.round(wep.damage * (0.68 + 0.72 * c) * (g.run?.damageMult || 1) * (isVoltLance ? 1.24 : 1) * (isCrit ? 1.5 : 1));

    g.ship.scaleX = 1.24;
    g.ship.scaleY = 0.78;
    g.r2d.addCameraPunch(-dx, -dy, 2.2 + c * 2.8);
    g.r2d.spawnParticles(g.ship.x + dx * 20, g.ship.y + dy * 20, c >= 0.95 ? "#ffe596" : "#f4f2ea", c >= 0.95 ? 9 : 5, 150);

    g.bullets.push({
        friendly: true,
        isLance: true,
        weaponId: "lance",
        phase: "out",
        fastReturn: false,
        fullCharged: c >= 0.95,
        isCritShot: isCrit,
        familyTint: theme.family ? theme.tint : null,
        familyGlow: theme.family ? theme.glow : null,
        x: g.ship.x + dx * 22,
        y: g.ship.y + dy * 22,
        vx: dx * spd,
        vy: dy * spd,
        speed: spd,
        distTraveled: 0,
        maxRange,
        homingRate: g.run?.homingRate || 0,
        trailT: 0,
        dmg,
        returnDmgMult: isOrbitLance ? 1.35 : 1,
        isVoltLance,
        radius: (wep.radius || 6.5) * (isOrbitLance ? 1.38 : 1),
        wallCarveR: wep.wallCarveR || 16,
        pierceLeft: 99,
        hitIdsOut: new Set(),
        hitIdsBack: new Set(),
        life: 7.5
    });

    g.audio.playSfx("shot_lance", { charge: c });
    g.events.emit("onPrimaryFired", { weapon: wep, charge: c });
}

// Contrato Virtuoso (Katana): Wide Crescent Slash Cone that Destroys ALL Enemy Projectiles!
export function fireKatanaSlash(g) {
    const wep = WEAPONS_REGISTRY.katana;
    const baseAng = g.ship.angle - Math.PI / 2;
    const nx = Math.cos(baseAng), ny = Math.sin(baseAng);

    const amt = g.run?.bonusProjectiles || 0;
    const spdMult = g.run?.projSpeedMult || 1;
    const accRank = g.run?.accuracyRank || 0;
    const pierceLv = g.run?.bonusPierce || 0;
    const homingRank = g.run?.homingRank || 0;

    const range = Math.round((wep.slashRange || 108) * (1 + amt * 0.24) * (1 + (spdMult - 1) * 1.15));
    const arc = Math.min(Math.PI * 1.35, (wep.slashArc || 1.52) * (1 + amt * 0.18));
    const swingDir = (g.ship.katanaSwingDir || 1);
    g.ship.katanaSwingDir = -swingDir;
    g.ship.katanaSwingAnim = 0.22;

    if (homingRank > 0) {
        const lunge = 110 + homingRank * 48;
        g.ship.dashVx = (g.ship.dashVx || 0) + nx * lunge;
        g.ship.dashVy = (g.ship.dashVy || 0) + ny * lunge;
    }

    const wMod = g.run?.weaponMod || null;
    const counterBonus = (wMod === "katana_counter" && (g.run?.katanaCounterCharge || 0) > 0);
    if (counterBonus) g.run.katanaCounterCharge = 0;
    const critChance = (g.run?.critChance || 0) + accRank * 0.09 + (counterBonus ? 1.0 : 0);
    const isCrit = Math.random() < critChance;
    const dmg = Math.round(wep.damage * (g.run?.damageMult || 1) * (isCrit ? (counterBonus ? 1.45 : 1.5) : 1));
    const theme = getBuildVisualTheme(g.run);

    g.ship.scaleX = 1.24;
    g.ship.scaleY = 0.8;
    g.r2d.addCameraPunch(nx, ny, 2.4);
    g.r2d.spawnSlashArc(g.ship.x, g.ship.y, baseAng, range, arc, swingDir, isCrit ? "#ffffff" : "#dcd6c2");
    g.audio.playSfx("shot_katana", { crit: isCrit });

    // 1. Destroy all enemy projectiles inside the slash cone
    let parried = 0;
    for (let i = g.bullets.length - 1; i >= 0; i--) {
        const b = g.bullets[i];
        if (!b || b.friendly) continue;
        const bx = b.x - g.ship.x, by = b.y - g.ship.y;
        const d = Math.hypot(bx, by);
        if (d > range + b.radius + 14) continue;
        let diff = Math.abs(Math.atan2(by, bx) - baseAng) % (Math.PI * 2);
        if (diff > Math.PI) diff = Math.PI * 2 - diff;
        if (diff <= arc * 0.56 || d < 32) {
            g.r2d.spawnParticles(b.x, b.y, "#ffffff", 6, 165);
            g.r2d.spawnRing(b.x, b.y, "#181a24", 22);
            g.bullets.splice(i, 1);
            parried++;
        }
    }
    if (parried > 0) {
        if (wMod === "katana_counter" && g.run) {
            g.run.katanaCounterCharge = 1;
            g.r2d.spawnFloatText(g.ship.x, g.ship.y - 26, "CONTRAGOLPE LISTO", "#6ee7ff", true);
        }
        g.audio.playSfx("parry");
        g.hitStop = Math.max(g.hitStop, 0.018);
    }

    // 2. Cleave hostile enemies inside the slash cone
    for (const e of g.enemies) {
        if (!e || e.isAlly || e.hp <= 0 || (e.jumpOffset || 0) > 22) continue;
        const ex = e.x - g.ship.x, ey = e.y - g.ship.y;
        const d = Math.hypot(ex, ey);
        if (d > range + e.radius) continue;
        let diff = Math.abs(Math.atan2(ey, ex) - baseAng) % (Math.PI * 2);
        if (diff > Math.PI) diff = Math.PI * 2 - diff;
        if (diff <= arc * 0.54 || d < e.radius + 26) {
            const len = d || 1;
            damageEnemy(g, e, dmg, isCrit, ex / len, ey / len);
        }
    }

    // 3. Slice barrels, lamps & destructible walls
    for (const p of [...g.roomProps]) {
        if (p.kind !== "barrel" || p.exploded) continue;
        const px = p.x - g.ship.x, py = p.y - g.ship.y;
        const d = Math.hypot(px, py);
        if (d > range + p.radius) continue;
        let diff = Math.abs(Math.atan2(py, px) - baseAng) % (Math.PI * 2);
        if (diff > Math.PI) diff = Math.PI * 2 - diff;
        if (diff <= arc * 0.55) {
            p.hp -= dmg; p.hitFlash = 0.08;
            if (p.hp <= 0) explodeBarrel(g, p);
        }
    }
    for (let k = -1; k <= 1; k++) {
        const a = baseAng + k * (arc * 0.28);
        const wx = g.ship.x + Math.cos(a) * (range * 0.72);
        const wy = g.ship.y + Math.sin(a) * (range * 0.72);
        g.voxelMap.damageRadius(wx, wy, wep.wallCarveR || 18, 1, 14);
        g.handleBrokenLamps(g.voxelMap.checkBrokenLamps(wx, wy, 22));
    }

    // 4. Pierce passive translation OR Media Luna branch: forward crescent slash wave!
    if (pierceLv > 0 || wMod === "katana_crescent") {
        const wSpd = 560 * spdMult * (wMod === "katana_crescent" ? 1.18 : 1);
        g.bullets.push({
            friendly: true,
            isSlashWave: true,
            weaponId: "katana",
            isCritShot: isCrit,
            familyTint: theme.family ? theme.tint : null,
            familyGlow: theme.family ? theme.glow : null,
            x: g.ship.x + nx * 28,
            y: g.ship.y + ny * 28,
            vx: nx * wSpd,
            vy: ny * wSpd,
            speed: wSpd,
            homingRate: 0,
            dmg: Math.round(dmg * (wMod === "katana_crescent" ? 0.78 : 0.65)),
            radius: 12 + amt * 3 + (wMod === "katana_crescent" ? 5 : 0),
            wallCarveR: 16,
            pierceLeft: Math.max(pierceLv, wMod === "katana_crescent" ? 3 : 0),
            hitIds: new Set(),
            life: wMod === "katana_crescent" ? 0.85 : 0.55
        });
    }
    g.events.emit("onPrimaryFired", { weapon: wep });
}

// Pod 9J: Orbiting Black & Red Pod firing fine homing comet hack projectiles!
export function firePodVolley(g) {
    const wep = WEAPONS_REGISTRY.pod;
    const podX = g.pod ? g.pod.x : (g.ship.x + 26);
    const podY = g.pod ? g.pod.y : (g.ship.y - 18);
    const baseAng = g.ship.angle - Math.PI / 2;

    const wMod = g.run?.weaponMod || null;
    const pellets = 1 + (g.run?.bonusProjectiles || 0) + (wMod === "pod_swarm" ? 1 : 0);
    const spread = pellets > 1 ? 0.34 : 0;
    const spd = (wep.bulletSpeed || 470) * (g.run?.projSpeedMult || 1);
    const totalPierce = g.run?.bonusPierce || 0;
    const hackPerHit = (wep.hackPerHit || 26) * (1 + (g.run?.accuracyRank || 0) * 0.14) * (wMod === "pod_overclock" ? 1.8 : 1);
    const podHoming = 4.6 + (g.run?.homingRank || 0) * 1.15;
    const podDmgMult = wMod === "pod_swarm" ? 1.2 : (wMod === "pod_overclock" ? 1.18 : 1.0);
    const theme = getBuildVisualTheme(g.run);

    if (g.pod) g.pod.recoil = 0.14;
    g.r2d.spawnParticles(podX, podY, "#ff3b4e", 3, 85);

    for (let i = 0; i < pellets; i++) {
        const off = pellets > 1 ? (-spread / 2 + (spread * i) / (pellets - 1)) : 0;
        const a = baseAng + off;
        const sx = podX + Math.cos(a) * 11;
        const sy = podY + Math.sin(a) * 11;
        const isCrit = Math.random() < (g.run?.critChance || 0);
        g.bullets.push({
            friendly: true,
            isPodShot: true,
            weaponId: "pod",
            isCritShot: isCrit,
            familyTint: theme.family ? theme.tint : null,
            familyGlow: theme.family ? theme.glow : null,
            x: sx,
            y: sy,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            speed: spd,
            homingRate: podHoming,
            homingRange: 560,
            homingWide: true,
            hackAmt: hackPerHit,
            trail: [{ x: sx, y: sy }],
            trailT: 0,
            dmg: Math.round((wep.damage || 14) * (g.run?.damageMult || 1) * podDmgMult * (isCrit ? 1.5 : 1)),
            radius: wep.radius || 2.8,
            wallCarveR: wep.wallCarveR || 13,
            pierceLeft: totalPierce,
            hitIds: totalPierce > 0 ? new Set() : null,
            life: (wep.life || 2.2) * (1 + ((g.run?.projSpeedMult || 1) - 1) * 0.35)
        });
    }
    g.audio.playSfx("shot_pod");
    g.events.emit("onPrimaryFired", { weapon: wep });
}

export function firePrimaryWeapon(g) {
    const wep = WEAPONS_REGISTRY[g.save.equippedWeapon] || WEAPONS_REGISTRY.pulse;
    if (wep.isLance) { throwChargedLance(g, 0.55); return; }
    if (wep.isKatana) { fireKatanaSlash(g); return; }
    if (wep.isPod) { firePodVolley(g); return; }

    const baseAng = g.ship.angle - Math.PI / 2;
    const nx = Math.cos(baseAng), ny = Math.sin(baseAng);
    const perpX = -ny, perpY = nx;

    const wMod = g.run?.weaponMod || null;
    const isPulseCalib = wep.id === "pulse" && wMod === "pulse_calib";
    const isPulseRicochet = wep.id === "pulse" && wMod === "pulse_ricochet";
    const isShotgunSlug = wep.id === "shotgun" && wMod === "shotgun_slug";
    const isShotgunDual = wep.id === "shotgun" && wMod === "shotgun_double";

    const bonusProj = g.run?.bonusProjectiles || 0;
    const pellets = isShotgunSlug ? 1 : ((wep.pellets || 1) + bonusProj + (isPulseCalib ? 2 : 0));
    const accFactor = (g.run?.accuracyFactor ?? 1.0) * (isPulseCalib ? 0.25 : 1);
    const spreadTighten = g.run?.spreadTighten ?? 1.0;
    const baseSpread = isShotgunSlug
        ? 0
        : (isPulseCalib
            ? 0.08
            : ((wep.spread || 0) > 0
                ? wep.spread * spreadTighten
                : (bonusProj > 0 ? 0.075 * bonusProj * Math.max(0.45, accFactor) : 0)));
    const jitterAmp = (wep.jitter ?? 0.16) * accFactor;

    const spd = wep.bulletSpeed * (g.run?.projSpeedMult || 1) * (isShotgunSlug ? 1.28 : 1);
    const totalPierce = (wep.pierce || 0) + (g.run?.bonusPierce || 0) + (isShotgunSlug ? 2 : 0);
    const homingRate = g.run?.homingRate || 0;
    const dupScale = (wep.pellets || 1) === 1 && bonusProj > 0 ? (1 - bonusProj * 0.12) : 1;
    const slugScale = isShotgunSlug ? 2.8 * (1 + bonusProj * 0.25) : 1;

    g.ship.scaleX = (pellets > 1 || isShotgunSlug) ? 1.22 : 1.13;
    g.ship.scaleY = (pellets > 1 || isShotgunSlug) ? 0.8 : 0.88;
    g.r2d.addCameraPunch(-nx, -ny, (pellets > 1 || isShotgunSlug) ? 2.4 : 1.15);

    // Muzzle flash tailored to weapon identity!
    g.r2d.spawnParticles(g.ship.x + nx * 22, g.ship.y + ny * 22, wep.id === "shotgun" ? "#ff9b42" : "#9ce6f2", wep.id === "shotgun" ? 7 : 3, wep.id === "shotgun" ? 170 : 95);

    const theme = getBuildVisualTheme(g.run);
    const critChance = (g.run?.critChance || 0) + (isPulseCalib ? 0.18 : 0);

    const emitVolley = (dirAng, count, dmgMult = 1) => {
        const vxBase = Math.cos(dirAng), vyBase = Math.sin(dirAng);
        const pxBase = -vyBase, pyBase = vxBase;
        for (let i = 0; i < count; i++) {
            const fanOffset = count > 1 ? (-baseSpread / 2 + (baseSpread * i) / (count - 1)) : 0;
            const randJitter = (Math.random() - 0.5) * 2 * jitterAmp;
            const a = dirAng + fanOffset + randJitter;
            const dx = Math.cos(a), dy = Math.sin(a);
            const lat = ((wep.pellets || 1) === 1 && count > 1) ? ((i - (count - 1) * 0.5) * 6.5) : 0;
            const isCrit = Math.random() < critChance;

            g.bullets.push({
                friendly: true,
                weaponId: wep.id,
                isSlug: isShotgunSlug,
                bouncesLeft: isPulseRicochet ? 2 : 0,
                isCritShot: isCrit,
                familyTint: theme.family ? theme.tint : null,
                familyGlow: theme.family ? theme.glow : null,
                x: g.ship.x + vxBase * 20 + pxBase * lat,
                y: g.ship.y + vyBase * 20 + pyBase * lat,
                vx: dx * spd,
                vy: dy * spd,
                speed: spd,
                spin: (Math.random() - 0.5) * 14,
                rot: a,
                homingRate,
                trailT: 0,
                dmg: wep.damage * g.run.damageMult * dupScale * slugScale * dmgMult * (isCrit ? 1.5 : 1),
                radius: isShotgunSlug ? 9.5 : (wep.radius + (isPulseRicochet ? 0.8 : 0)),
                wallCarveR: wep.wallCarveR || 15,
                pierceLeft: totalPierce,
                hitIds: totalPierce > 0 ? new Set() : null,
                life: (wep.life || 1.65) * (1 + ((g.run?.projSpeedMult || 1) - 1) * 0.35) * (isPulseRicochet ? 1.35 : 1)
            });
        }
    };
    emitVolley(baseAng, pellets, 1);
    if (isShotgunDual) emitVolley(baseAng + Math.PI, Math.max(3, Math.floor(pellets * 0.7)), 0.78);
    g.audio.playSfx(wep.id === "shotgun" ? "shot_shotgun" : "shot_pulse");
    g.events.emit("onPrimaryFired", { weapon: wep });
}

export function updatePrimaryWeaponInput(g, dt) {
    g.ship.fireTimer = Math.max(0, g.ship.fireTimer - dt);
    const activeWep = WEAPONS_REGISTRY[g.save.equippedWeapon] || WEAPONS_REGISTRY.pulse;
    const effFireRate = getEffectiveFireRateMult(g);
    if (activeWep.isLance) {
        const activeLances = g.bullets.filter((b) => b && b.friendly && b.isLance).length;
        const maxLances = 1 + (g.run?.bonusProjectiles || 0);
        g.ship.lanceAvail = Math.max(0, maxLances - activeLances);
        g.ship.lanceMax = maxLances;
        const holdingFire = Boolean(g.isFiringPrimary || g.aimStick?.active);
        if (holdingFire && activeLances < maxLances && g.ship.fireTimer <= 0) {
            g.ship.lanceCharging = true;
            const voltChargeMult = g.run?.weaponMod === "lance_volt" ? 0.68 : 1;
            const chargeDur = Math.max(0.14, (activeWep.chargeTime || 0.62) * effFireRate * voltChargeMult);
            g.ship.lanceCharge = Math.min(1, (g.ship.lanceCharge || 0) + dt / chargeDur);
            if (g.ship.lanceCharge >= 1) {
                throwChargedLance(g, 1);
                g.ship.fireTimer = (activeWep.fireInterval || 0.24) * effFireRate;
                g.ship.lanceCharge = 0;
                g.ship.lanceCharging = false;
                g.ship.lanceFullNotified = false;
            }
        } else if (!holdingFire && g.ship.lanceCharging) {
            if (activeLances < maxLances) {
                throwChargedLance(g, Math.max(0.15, g.ship.lanceCharge || 0.15));
                g.ship.fireTimer = (activeWep.fireInterval || 0.24) * effFireRate;
            }
            g.ship.lanceCharging = false;
            g.ship.lanceCharge = 0;
            g.ship.lanceFullNotified = false;
        } else if (!holdingFire) {
            g.ship.lanceCharging = false;
            g.ship.lanceCharge = 0;
            g.ship.lanceFullNotified = false;
        }
    } else {
        g.ship.lanceCharging = false;
        g.ship.lanceCharge = 0;
        g.ship.lanceFullNotified = false;
        if (g.isFiringPrimary && g.ship.fireTimer <= 0) {
            firePrimaryWeapon(g);
            g.ship.fireTimer = (activeWep.fireInterval || 0.34) * effFireRate;
        }
    }
}
