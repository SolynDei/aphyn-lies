// Primary Weapons Module (js/gameplay/weapons.js)
// Handles Pulso Estándar, Escopeta de Fragmentos, Lanza Boomerang, Contrato Virtuoso (Katana) & Pod 9J (Hack + Allies).

import { WEAPONS_REGISTRY } from "../data/catalog.js";
import { getBuildVisualTheme } from "../data/builds.js";
import { getWeaponModuleBonuses } from "../data/weapon-modules.js";
import { getWeaponProcCoeff, getLanceProcCoeff } from "../data/status-effects.js";
import { ENEMY_REGISTRY, HP_PER_HEART, getEnemyPoolForRoom, getRoomHpScale } from "../data/enemies-config.js";
import { explodeBarrel } from "./interactables.js";
import { addEnemy, damageEnemy } from "./combat.js";
import { hitDeuxEchoPods } from "./deux-boss/arena.js";
import { updateScarfWeapon } from "./royal-scarf.js";
import { fireInterceptorShot, getInterceptorSpec } from "./interceptor.js";
import { hasRareConversionForWeapon } from "../data/rare-relics.js";

export function getEffectiveFireRateMult(g) {
    let mult = g?.run?.fireRateMult || 1;
    const wepId = g?.save?.equippedWeapon || "pulse";
    mult *= getWeaponModuleBonuses(g?.run, wepId).fireRateMult;
    if ((g?.run?.shieldReflectBuff || 0) > 0) mult *= 0.80;
    if ((g?.chronoTimer || 0) > 0 && g?.run?.skillMod === "chrono_warp") mult *= 0.80;
    if ((g?.run?.dashHasteTimer || 0) > 0 && (g?.run?.dashHasteBonus || 0) > 0) {
        mult *= Math.max(0.55, 1 - g.run.dashHasteBonus);
    }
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

// Mohgwyn-inspired Bloodflame Bleed:
// - Normal foes: scales at 115% maxHP
// - Minibosses & Elites: capped threshold so Hemorragia triggers steadily
// - Campaign Bosses: zone-scaled cap (Z1: 720, Z2: 960, Z3: 1200) instead of flat 460!
export function getBleedThreshold(e, zone = 1) {
    const z = Math.max(1, Math.min(3, Math.floor(Number(zone) || 1)));
    const maxHp = Math.max(90, e?.maxHp || 90);
    const k = e?.kind || "";
    const isCampaignBoss = k === "chess_boss" || k === "theater_princess" || k === "deux_boss" || k === "aphyl" || k.startsWith("princess_");
    if (isCampaignBoss) return Math.round(Math.max(180, Math.min(maxHp * 0.14, 480 + z * 240)));
    const isMini = Boolean(e?.bossTitle || e?.isRealityElite || k.includes("miniboss") || k.endsWith("_boss"));
    if (isMini) return Math.round(Math.max(120, Math.min(maxHp * 0.55, 420 + z * 90)));
    return Math.round(Math.max(90, maxHp * 1.15));
}

export function applyBleedBuildup(g, e, bleedAmt, refDmg) {
    if (!e || e.isAlly || e.hp <= 0 || e.invuln || e.broken || e.dying || e.dummyBroken) return false;
    const zone = Math.max(1, Math.min(3, g?.roomState?.floor || 1));
    const threshold = getBleedThreshold(e, zone);
    e.bleedMax = threshold;
    e.bleedBuild = (e.bleedBuild || 0) + Math.max(1, bleedAmt);
    if (e.bleedBuild >= threshold) {
        e.bleedBuild = 0;
        const burstDmg = Math.max(24, Math.round(refDmg * 1.65 + zone * 65));
        g.r2d?.spawnRing?.(e.x, e.y, "#c81e3a", Math.max(58, (e.radius || 20) * 2.4));
        g.r2d?.spawnParticles?.(e.x, e.y, "#ff3b5c", 14, 210);
        g.r2d?.spawnParticles?.(e.x, e.y, "#e5c158", 6, 150);
        g.r2d?.spawnFloatText?.(e.x, e.y - (e.radius || 18) - 18, `HEMORRAGIA -${burstDmg}`, "#ff4d6d", true);
        g.audio?.playSfx?.("boss_slam");
        damageEnemy(g, e, burstDmg, false, 0, -1, { isChainHit: true });
        return true;
    }
    return false;
}

// Pod 9J Hack: sqrt HP scaling keeps Zone 3 enemies hackable (58->82, 224->152, 600->243, 1560->385)!
export function getHackResistance(maxHp) {
    return Math.max(40, Math.round(10 + 9.5 * Math.sqrt(Math.max(1, maxHp || 40))));
}

export function applyEnemyHack(g, e, hackAmt) {
    if (!e || e.isAlly || e.hp <= 0 || e.invuln || e.dummyBroken) return;
    const isBoss = Boolean(e.bossTitle);
    const resistance = getHackResistance(e.maxHp || 40);
    e.hackAccum = (e.hackAccum || 0) + Math.max(1, hackAmt);
    e.hackPct = Math.min(100, (e.hackAccum / resistance) * 100);

    if (e.hackPct >= 100) {
        if (e.isDummy) {
            e.hackAccum = 0;
            e.hackPct = 0;
            e.mouseTimer = 3.2;
            e.mood = "mouse";
            e.quipText = "¡CHIIIK! ¡NO ME HACKEES!";
            e.quipTimer = 2.6;
            g.r2d?.spawnRing?.(e.x, e.y, "#f596b8", 74);
            g.r2d?.spawnParticles?.(e.x, e.y, "#6ee7ff", 14, 180);
            g.r2d?.spawnFloatText?.(e.x, e.y - e.radius - 16, "¡CHIIIK! HACK", "#f596b8", true);
            g.audio?.playSfx?.("mouse_squeak");
            return;
        }
        if (isBoss) {
            e.hackAccum = 0;
            e.hackPct = 0;
            const bossHackDmg = Math.min(650, Math.round((45 + 0.015 * (e.maxHp || 0)) * (g.run?.damageMult || 1)));
            damageEnemy(g, e, bossHackDmg, true, 0, -1);
            summonZoneAlly(g, e.x, e.y);
        } else {
            e.isAlly = true;
            e.hackAccum = resistance;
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

// Reworked Lanza del Augurio (Mohgwyn's Sacred Trident):
// Always 1 huge piercing projectile; hold longer for heavier bloodflame damage, bleed & explosion!
export function throwChargedLance(g, charge = 1) {
    const wep = WEAPONS_REGISTRY.lance;
    const c = Math.max(0.22, Math.min(1, charge));
    const baseAng = g.ship.angle - Math.PI / 2;
    const accFactor = g.run?.accuracyFactor ?? 1.0;
    const jitterAmp = (wep.jitter ?? 0.035) * accFactor;
    const a = baseAng + (Math.random() - 0.5) * 2 * jitterAmp;
    const dx = Math.cos(a), dy = Math.sin(a);

    const wMod = g.run?.weaponMod || null;
    const isCrimsonMod = wMod === "lance_volt";
    const isOmenMod = wMod === "lance_orbit";
    const bonusProj = g.run?.bonusProjectiles || 0;
    const isCrit = Math.random() < (g.run?.critChance || 0);
    const theme = getBuildVisualTheme(g.run);

    const wBon = getWeaponModuleBonuses(g.run, "lance");
    const spd = wep.bulletSpeed * (0.76 + 0.42 * c) * (g.run?.projSpeedMult || 1) * wBon.projSpeedMult;
    const maxRange = (340 + 340 * c) * (1 + ((g.run?.projSpeedMult || 1) - 1) * 0.35);
    const dmg = Math.round(
        wep.damage * (0.65 + 1.45 * c)
        * (g.run?.damageMult || 1)
        * wBon.dmgMult
        * (1 + bonusProj * 0.28)
        * (isCrimsonMod ? 1.28 : 1)
        * (isCrit ? 1.45 : 1)
    );
    const pierceLeft = (wep.pierce ?? 2) + (g.run?.bonusPierce || 0) + bonusProj + (isOmenMod ? 2 : 0) + wBon.pierce;
    const blastRadius = Math.round((84 + 48 * c) * (isOmenMod ? 1.4 : 1) * (1 + bonusProj * 0.14) * wBon.blastMult);
    const bleedPerHit = Math.round(dmg * (1.25 + 0.75 * c) * (isCrimsonMod ? 1.28 : 1) * wBon.bleedMult);

    g.ship.scaleX = 1.28;
    g.ship.scaleY = 0.76;
    g.r2d.addCameraPunch(-dx, -dy, 3.0 + c * 3.8);
    g.r2d.spawnParticles(g.ship.x + dx * 22, g.ship.y + dy * 22, c >= 0.85 ? "#ff3b5c" : "#e5c158", c >= 0.85 ? 11 : 6, 165);

    g.bullets.push({
        friendly: true,
        isLance: true,
        weaponId: "lance",
        charge: c,
        fullCharged: c >= 0.85,
        isCritShot: isCrit,
        isVoltLance: isCrimsonMod,
        familyTint: theme.family ? theme.tint : null,
        familyGlow: theme.family ? theme.glow : null,
        x: g.ship.x + dx * 26,
        y: g.ship.y + dy * 26,
        vx: dx * spd,
        vy: dy * spd,
        speed: spd,
        distTraveled: 0,
        maxRange,
        homingRate: g.run?.homingRate || 0,
        trailT: 0,
        dmg,
        bleedAmt: bleedPerHit,
        blastRadius,
        radius: (wep.radius || 13.5) * (isOmenMod ? 1.28 : 1),
        wallCarveR: wep.wallCarveR || 22,
        pierceLeft,
        procCoeff: getLanceProcCoeff(c),
        hitIds: new Set(),
        markedEnemies: new Set(),
        life: wep.life || 3.0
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

    const kBon = getWeaponModuleBonuses(g.run, "katana");
    const range = Math.round((wep.slashRange || 108) * (1 + amt * 0.24) * (1 + (spdMult - 1) * 1.15) * kBon.rangeMult);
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
    const dmg = Math.round(wep.damage * (g.run?.damageMult || 1) * kBon.dmgMult * (isCrit ? (counterBonus ? 1.45 : 1.5) : 1));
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
            damageEnemy(g, e, dmg, isCrit, ex / len, ey / len, { procCoeff: getWeaponProcCoeff("katana") });
        }
    }

    // 2.5 Slash Deux Echo Pods cleanly inside the Katana cone
    if (g.arenaMode === "deux" && g.deux?.echoPods?.length) {
        for (let pi = g.deux.echoPods.length - 1; pi >= 0; pi--) {
            const pod = g.deux.echoPods[pi];
            const px = pod.x - g.ship.x, py = pod.y - g.ship.y;
            const d = Math.hypot(px, py);
            if (d > range + (pod.radius || 14) + 12) continue;
            let diff = Math.abs(Math.atan2(py, px) - baseAng) % (Math.PI * 2);
            if (diff > Math.PI) diff = Math.PI * 2 - diff;
            if (diff <= arc * 0.56 || d < (pod.radius || 14) + 28) {
                hitDeuxEchoPods(g, g.deux, pod.x, pod.y, 16, dmg);
            }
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
            procCoeff: getWeaponProcCoeff("katana", "katana_wave"),
            hitIds: new Set(),
            life: wMod === "katana_crescent" ? 0.85 : 0.55
        });
    }
    g.events.emit("onPrimaryFired", { weapon: wep });
}

// Pod 9J: Orbiting Pilot-Matched Pod firing 1 sleek homing comet in rapid sequence (bonus proj = faster cadence!)
export function firePodVolley(g) {
    const wep = WEAPONS_REGISTRY.pod;
    const podX = g.pod ? g.pod.x : (g.ship.x + 26);
    const podY = g.pod ? g.pod.y : (g.ship.y - 18);
    const baseAng = g.ship.angle - Math.PI / 2;

    const wMod = g.run?.weaponMod || null;
    const pBon = getWeaponModuleBonuses(g.run, "pod");
    const spd = (wep.bulletSpeed || 480) * (g.run?.projSpeedMult || 1) * pBon.projSpeedMult;
    const totalPierce = (g.run?.bonusPierce || 0) + pBon.pierce;
    const hackPerHit = (wep.hackPerHit || 28) * (1 + (g.run?.accuracyRank || 0) * 0.14) * (wMod === "pod_overclock" ? 1.8 : 1) * pBon.hackMult;
    const podHoming = 4.8 + (g.run?.homingRank || 0) * 1.15;
    const podDmgMult = (wMod === "pod_swarm" ? 1.2 : (wMod === "pod_overclock" ? 1.18 : 1.0)) * pBon.dmgMult;
    const theme = getBuildVisualTheme(g.run);

    if (g.pod) g.pod.recoil = 0.14;
    g.r2d.spawnParticles(podX, podY, "#6ee7ff", 3, 85);

    const sx = podX + Math.cos(baseAng) * 11;
    const sy = podY + Math.sin(baseAng) * 11;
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
        vx: Math.cos(baseAng) * spd,
        vy: Math.sin(baseAng) * spd,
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
        procCoeff: getWeaponProcCoeff("pod"),
        hitIds: totalPierce > 0 ? new Set() : null,
        life: (wep.life || 2.2) * (1 + ((g.run?.projSpeedMult || 1) - 1) * 0.35)
    });
    g.audio.playSfx("shot_pod");
    g.events.emit("onPrimaryFired", { weapon: wep });
}

export function firePrimaryWeapon(g) {
    const wep = WEAPONS_REGISTRY[g.save.equippedWeapon] || WEAPONS_REGISTRY.pulse;
    if (wep.isSaphyros) return;
    if (wep.isInterceptor) { fireInterceptorShot(g); return; }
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

    const wBon = getWeaponModuleBonuses(g.run, wep.id);
    const bonusProj = g.run?.bonusProjectiles || 0;
    const pellets = isShotgunSlug ? 1 : ((wep.pellets || 1) + bonusProj + (isPulseCalib ? 2 : 0) + wBon.pellets);
    const accFactor = (g.run?.accuracyFactor ?? 1.0) * (isPulseCalib ? 0.25 : 1);
    const spreadTighten = (g.run?.spreadTighten ?? 1.0) * wBon.spreadMult;
    const baseSpread = isShotgunSlug
        ? 0
        : (isPulseCalib
            ? 0.08
            : ((wep.spread || 0) > 0
                ? wep.spread * spreadTighten
                : (bonusProj > 0 ? 0.075 * bonusProj * Math.max(0.45, accFactor) : 0)));
    const jitterAmp = (wep.jitter ?? 0.16) * accFactor;

    const spd = wep.bulletSpeed * (g.run?.projSpeedMult || 1) * wBon.projSpeedMult * (isShotgunSlug ? 1.28 : 1);
    const totalPierce = (wep.pierce || 0) + (g.run?.bonusPierce || 0) + wBon.pierce + (isShotgunSlug ? 2 : 0);
    const homingRate = g.run?.homingRate || 0;
    const dupScale = (wep.pellets || 1) === 1 && bonusProj > 0 ? (1 - bonusProj * 0.12) : 1;
    const slugScale = (isShotgunSlug ? 2.8 * (1 + bonusProj * 0.25) : 1) * wBon.dmgMult;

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
                procCoeff: getWeaponProcCoeff(wep.id, isShotgunSlug ? "shotgun_slug" : null),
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

// Escopeta de Fragmentos M2: «Culatazo» (wide close-range knockback & bullet-break shockwave!)
export function fireShotgunBash(g) {
    if (!g?.ship) return false;
    if ((g.ship.shotgunBashCd || 0) > 0 && !g.debug?.flags?.instantCd) return false;
    const wep = WEAPONS_REGISTRY.shotgun;
    const wBon = getWeaponModuleBonuses(g.run, "shotgun");
    const effRate = getEffectiveFireRateMult(g);
    const cdMult = Math.max(0.65, g.run?.offCdMult || 1);
    g.ship.shotgunBashCd = g.debug?.flags?.instantCd ? 0 : Math.max(0.95, (wep.bashCooldown || 2.4) * effRate * cdMult);

    const baseAng = (g.ship.angle || 0) - Math.PI / 2;
    const nx = Math.cos(baseAng), ny = Math.sin(baseAng);
    const range = Math.round((wep.bashRange || 118) * (1 + ((g.run?.projSpeedMult || 1) - 1) * 0.45));
    const arcHalf = (wep.bashArc || 1.9) * 0.5;
    const extraKb = hasRareConversionForWeapon(g.run, "shotgun") ? 1.5 : 1.0;
    const kbForce = Math.round((wep.bashKnockback || 360) * extraKb * (wBon.knockbackMult || 1));
    const critChance = (g.run?.critChance || 0) + (wBon.critChance || 0);
    const isCrit = Math.random() < critChance;
    const dmg = Math.round((wep.bashDamage || 28) * (g.run?.damageMult || 1) * (wBon.dmgMult || 1) * (isCrit ? 1.5 : 1));

    // Shatter close-range enemy projectiles caught inside the shockwave!
    if (Array.isArray(g.bullets)) {
        for (let i = g.bullets.length - 1; i >= 0; i--) {
            const b = g.bullets[i];
            if (!b || b.friendly) continue;
            const bx = b.x - g.ship.x, by = b.y - g.ship.y;
            const d = Math.hypot(bx, by);
            if (d > range + (b.radius || 4)) continue;
            const angDiff = Math.abs(Math.atan2(Math.sin(Math.atan2(by, bx) - baseAng), Math.cos(Math.atan2(by, bx) - baseAng)));
            if (angDiff <= arcHalf + 0.14 || d < 36) {
                g.r2d?.spawnParticles?.(b.x, b.y, "#ff9b42", 5, 165);
                g.bullets.splice(i, 1);
            }
        }
    }

    // Blast & shove hostile enemies heavily
    for (const e of (g.enemies || [])) {
        if (!e || e.isAlly || e.museumDisplay || e.broken || e.dying || e.hp <= 0 || (e.jumpOffset || 0) > 22) continue;
        const ex = e.x - g.ship.x, ey = e.y - g.ship.y;
        const d = Math.hypot(ex, ey);
        if (d > range + (e.radius || 16)) continue;
        const angDiff = Math.abs(Math.atan2(Math.sin(Math.atan2(ey, ex) - baseAng), Math.cos(Math.atan2(ey, ex) - baseAng)));
        if (angDiff <= arcHalf || d < (e.radius || 16) + 34) {
            const len = d || 1;
            const ux = ex / len, uy = ey / len;
            damageEnemy(g, e, dmg, isCrit, ux, uy, { procCoeff: 0.90 });
            if (!e.bossTitle) {
                e.kbX = (e.kbX || 0) + ux * kbForce;
                e.kbY = (e.kbY || 0) + uy * kbForce;
                e.stunTimer = Math.max(e.stunTimer || 0, 0.32);
            }
        }
    }

    g.voxelMap?.damageRadius?.(g.ship.x + nx * 64, g.ship.y + ny * 64, 24, 1, 14);
    g.ship.scaleX = 1.28;
    g.ship.scaleY = 0.76;
    g.hitStop = Math.max(g.hitStop || 0, 0.032);
    g.r2d?.addCameraPunch?.(-nx, -ny, 5.2);
    g.r2d?.addShake?.(7.2);
    g.r2d?.spawnRing?.(g.ship.x + nx * 38, g.ship.y + ny * 38, "#ff9b42", 82);
    g.r2d?.spawnSlashArc?.(g.ship.x, g.ship.y, baseAng, range, arcHalf * 2, 1, "#ffb970");
    g.r2d?.spawnDirectionalBurst?.(g.ship.x + nx * 24, g.ship.y + ny * 24, nx, ny, "#ff9b42", 14, 230);
    g.r2d?.spawnFloatText?.(g.ship.x, g.ship.y - 28, "CULATAZO", "#ffb970", false);
    g.audio?.playSfx?.("shotgun_bash");
    g.events?.emit?.("onPrimaryFired", { weapon: wep, isBash: true });
    return true;
}

export function updatePrimaryWeaponInput(g, dt) {
    g.ship.fireTimer = Math.max(0, g.ship.fireTimer - dt);
    if ((g.ship.shotgunBashCd || 0) > 0) g.ship.shotgunBashCd = Math.max(0, g.ship.shotgunBashCd - dt);
    const activeWep = WEAPONS_REGISTRY[g.save.equippedWeapon] || WEAPONS_REGISTRY.pulse;
    if (activeWep.isSaphyros) {
        g.ship.lanceCharging = false;
        g.ship.lanceCharge = 0;
        g.ship.lanceFullNotified = false;
        return;
    }
    if (activeWep.isScarf) {
        g.ship.lanceCharging = false;
        g.ship.lanceCharge = 0;
        g.ship.lanceFullNotified = false;
        updateScarfWeapon(g, dt);
        return;
    }
    const effFireRate = getEffectiveFireRateMult(g);
    if (activeWep.isLance) {
        const activeLances = g.bullets.filter((b) => b && b.friendly && b.isLance).length;
        const maxLances = 1; // Always 1 colossal sacred trident at a time!
        g.ship.lanceAvail = Math.max(0, maxLances - activeLances);
        g.ship.lanceMax = maxLances;
        const holdingFire = Boolean(g.isFiringPrimary || g.aimStick?.active);
        if (holdingFire && activeLances < maxLances && g.ship.fireTimer <= 0) {
            g.ship.lanceCharging = true;
            const voltChargeMult = g.run?.weaponMod === "lance_volt" ? 0.68 : 1;
            const chargeDur = Math.max(0.28, (activeWep.chargeTime || 0.96) * effFireRate * voltChargeMult);
            g.ship.lanceCharge = Math.min(1, (g.ship.lanceCharge || 0) + dt / chargeDur);
            if (g.ship.lanceCharge >= 1) {
                throwChargedLance(g, 1);
                g.ship.fireTimer = (activeWep.fireInterval || 0.28) * effFireRate;
                g.ship.lanceCharge = 0;
                g.ship.lanceCharging = false;
                g.ship.lanceFullNotified = false;
            }
        } else if (!holdingFire && g.ship.lanceCharging) {
            if (activeLances < maxLances) {
                throwChargedLance(g, Math.max(0.22, g.ship.lanceCharge || 0.22));
                g.ship.fireTimer = (activeWep.fireInterval || 0.28) * effFireRate;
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
            // Pod 9J turns extra projectiles / swarm evolution into rapid sequential fire rate!
            let interval = activeWep.isInterceptor
                ? getInterceptorSpec(g).fireInterval
                : (activeWep.fireInterval || 0.34) * effFireRate;
            if (activeWep.isPod) {
                const extraRate = (g.run?.bonusProjectiles || 0) * 0.45 + (g.run?.weaponMod === "pod_swarm" ? 0.55 : 0);
                interval = Math.max(0.085, interval / (1 + extraRate));
            }
            g.ship.fireTimer = interval;
        }
    }
}
