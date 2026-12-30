// Saphyros M2 «Haloshot» — Coin-Toss Ricochet System inspired by Midas Prime / ULTRAKILL (100% DOM-free)
// Rules:
//  - Zero cooldown, costs 10 run Gold per coin, up to 5 active spinning Relicario coins in the air.
//  - While >= 1 coin is active, Saphyros M1 shoots the nearest coin instead of tracing a vector.
//  - Shot chains through ALL active coins -> nearest hostile with 100% guaranteed crit & escalating crit mult!

import { WEAPONS_REGISTRY } from "../data/catalog.js";
import { triggerHaptic } from "../core/touch-comfort.js";
import { damageEnemy } from "./combat.js";
import { hitDeuxEchoPods } from "./deux-boss/arena.js";
import { getEffectiveFireRateMult } from "./weapons.js";
import { getSaphyrosSpec, computeSaphyrosTipCrit, syncSaphyrosMagazine, startSaphyrosReload } from "./saphyros.js";
import { triggerSaphyrosVoice } from "./saphyros-director.js";

export function getHaloshotSpec() {
    const base = WEAPONS_REGISTRY.saphyros || {};
    return {
        cost: Number(base.haloshotCost) || 10,
        maxCoins: Number(base.haloshotMaxCoins) || 5,
        coinLife: Number(base.haloshotCoinLife) || 2.0,
        critStep: Number(base.haloshotCritStep) || 0.45
    };
}

// Random off-screen sniper perch point for Saphyniel's remote Haloshot opening shot (never from player ship!)
export function computeHaloshotOrigin(firstCoinX, firstCoinY, rng = Math.random) {
    const ang = rng() * Math.PI * 2;
    const dist = 980;
    return {
        x: firstCoinX + Math.cos(ang) * dist,
        y: firstCoinY + Math.sin(ang) * dist,
        ang
    };
}

export function ensureHaloshotState(g) {
    if (!g) return;
    if (!Array.isArray(g.saphyrosCoins)) g.saphyrosCoins = [];
    if (!Array.isArray(g.haloshotChains)) g.haloshotChains = [];
}

export function hasActiveHaloshotCoins(g) {
    return Boolean(Array.isArray(g?.saphyrosCoins) && g.saphyrosCoins.length > 0);
}

export function clearHaloshotState(g) {
    if (!g) return;
    g.saphyrosCoins = [];
    g.haloshotChains = [];
}

export function throwHaloshotCoin(g, targetX = null, targetY = null, nowSec = 0) {
    if (!g?.ship || g.save?.equippedWeapon !== "saphyros") return { ok: false, reason: "wrong_weapon" };
    if (!g.run) return { ok: false, reason: "no_run" };
    ensureHaloshotState(g);

    const hSpec = getHaloshotSpec();
    if (g.saphyrosCoins.length >= hSpec.maxCoins) {
        g.audio?.beep?.(640, 0.03, "triangle", 0.02);
        return { ok: false, reason: "max_coins" };
    }
    const gold = Number(g.run.gold) || 0;
    if (gold < hSpec.cost) {
        g.audio?.playSfx?.("haloshot_no_gold");
        g.r2d?.spawnFloatText?.(g.ship.x, g.ship.y - 28, `SIN ORO (${hSpec.cost})`, "#e5c158", false);
        triggerSaphyrosVoice(g, "haloshot_broke", { gold }, nowSec);
        return { ok: false, reason: "no_gold" };
    }

    // Cancel any open drag so pressing M2 seamlessly shifts into Haloshot setup
    if (g.ship.saphyDrag?.active) g.ship.saphyDrag = null;

    g.run.gold = Math.max(0, gold - hSpec.cost);
    const baseAng = (Number.isFinite(targetX) && Number.isFinite(targetY) && Math.hypot(targetX - g.ship.x, targetY - g.ship.y) > 8)
        ? Math.atan2(targetY - g.ship.y, targetX - g.ship.x)
        : ((g.ship.angle || 0) - Math.PI / 2);

    const rawDist = (Number.isFinite(targetX) && Number.isFinite(targetY))
        ? Math.hypot(targetX - g.ship.x, targetY - g.ship.y)
        : 120;
    const travel = Math.max(68, Math.min(180, rawDist));
    const spread = (Math.random() - 0.5) * 0.22;
    const ang = baseAng + spread;

    // Aim to land near cursor while staying inside arena walls when voxelMap exists
    let tx = g.ship.x + Math.cos(ang) * travel;
    let ty = g.ship.y + Math.sin(ang) * travel;
    if (g.voxelMap?.findNearestClearSpot) {
        const safe = g.voxelMap.findNearestClearSpot(tx, ty, 12);
        if (safe) { tx = safe.x; ty = safe.y; }
    }

    const coin = {
        id: `hc_${Math.floor(nowSec * 1000)}_${Math.random().toString(36).slice(2, 6)}`,
        x: g.ship.x + Math.cos(ang) * 18,
        y: g.ship.y + Math.sin(ang) * 18,
        vx: (tx - g.ship.x) * 1.45,
        vy: (ty - g.ship.y) * 1.45,
        z: 10,
        vz: 165 + Math.random() * 25,
        spin: Math.random() * Math.PI * 2,
        spinRate: 13 + Math.random() * 3.5,
        life: hSpec.coinLife,
        maxLife: hSpec.coinLife,
        age: 0,
        bounces: 0,
        trail: [{ x: g.ship.x + Math.cos(ang) * 18, y: g.ship.y + Math.sin(ang) * 18 - 5 }]
    };
    g.saphyrosCoins.push(coin);
    const count = g.saphyrosCoins.length;

    g.ship.scaleX = 1.08;
    g.ship.scaleY = 0.94;
    g.r2d?.spawnParticles?.(coin.x, coin.y - 8, "#ffe88e", 5, 115);
    g.r2d?.spawnRing?.(coin.x, coin.y - 6, "#e5c158", 22);
    g.audio?.playSfx?.("haloshot_coin", { count });
    triggerHaptic("tap", g.save?.settings);
    g.syncHUD?.(false);
    triggerSaphyrosVoice(g, "haloshot_coin", { count, goldLeft: g.run.gold }, nowSec);
    return { ok: true, coin, count, goldLeft: g.run.gold };
}

export function findHaloshotTarget(g, fromX, fromY) {
    let best = null;
    let bestD = Infinity;
    for (const e of (g?.enemies || [])) {
        if (!e || e.isAlly || e.museumDisplay || e.broken || e.dying || e.invuln || e.hp <= 0) continue;
        const d = Math.hypot(e.x - fromX, e.y - fromY);
        if (d < bestD) { bestD = d; best = e; }
    }
    return best;
}

export function orderCoinsForRicochet(coins, aimX, aimY) {
    if (!Array.isArray(coins) || !coins.length) return [];
    const pool = [...coins];
    // Start with the coin closest to the player's aim/click
    let startIdx = 0;
    let bestD = Infinity;
    for (let i = 0; i < pool.length; i++) {
        const d = Math.hypot(pool[i].x - aimX, (pool[i].y - pool[i].z * 0.45) - aimY);
        if (d < bestD) { bestD = d; startIdx = i; }
    }
    const chain = [pool.splice(startIdx, 1)[0]];
    while (pool.length) {
        const prev = chain[chain.length - 1];
        let nextIdx = 0;
        let nd = Infinity;
        for (let i = 0; i < pool.length; i++) {
            const d = Math.hypot(pool[i].x - prev.x, pool[i].y - prev.y);
            if (d < nd) { nd = d; nextIdx = i; }
        }
        chain.push(pool.splice(nextIdx, 1)[0]);
    }
    return chain;
}

export function computeHaloshotCritMult(baseCritChance = 0, coinCount = 1, critStep = 0.45) {
    const n = Math.max(1, Math.floor(Number(coinCount) || 1));
    const tipCrit = computeSaphyrosTipCrit(baseCritChance).critMult;
    const bounceMult = 1 + n * critStep;
    return {
        tipCrit,
        bounceMult,
        totalCritMult: tipCrit * bounceMult
    };
}

export function fireHaloshot(g, aimX = null, aimY = null, nowSec = 0) {
    if (!g?.ship || !hasActiveHaloshotCoins(g)) return false;
    if (g.ship.saphyReload?.active || (g.ship.saphyCycleTimer || 0) > 0) return false;
    ensureHaloshotState(g);

    const spec = getSaphyrosSpec(g);
    const hSpec = getHaloshotSpec();
    syncSaphyrosMagazine(g, spec);

    const ax = Number.isFinite(aimX) ? aimX : g.ship.x;
    const ay = Number.isFinite(aimY) ? aimY : g.ship.y;
    const ordered = orderCoinsForRicochet(g.saphyrosCoins, ax, ay);
    const coinCount = ordered.length;
    g.saphyrosCoins = [];

    const overcharged = Boolean(g.ship.saphyOvercharged);
    g.ship.saphyOvercharged = false;

    const critChance = (g.run?.critChance || 0) + (spec.accCritBonus || 0) + (overcharged ? 0.25 : 0);
    const { totalCritMult } = computeHaloshotCritMult(critChance, coinCount, hSpec.critStep);
    const dmg = Math.round(
        spec.damage
        * (g.run?.damageMult || 1)
        * spec.dmgBonusFromProj
        * (overcharged ? spec.overchargeMult : 1)
        * totalCritMult
    );

    const firstCoin = ordered[0];
    const firstCoinY = firstCoin.y - (firstCoin.z || 0) * 0.45;
    const origin = computeHaloshotOrigin(firstCoin.x, firstCoinY);

    const lastCoin = ordered[ordered.length - 1];
    const lastCoinY = lastCoin.y - (lastCoin.z || 0) * 0.45;
    const target = findHaloshotTarget(g, lastCoin.x, lastCoinY);
    const endX = target ? target.x : (lastCoin.x + Math.cos((g.ship.angle || 0) - Math.PI / 2) * 380);
    const endY = target ? target.y : (lastCoinY + Math.sin((g.ship.angle || 0) - Math.PI / 2) * 380);

    // Non-lethal entry from Saphyniel (off-screen random perch) -> non-lethal coin bounces -> LETHAL final leg!
    const pts = [
        { x: origin.x, y: origin.y, kind: "saphy_origin" },
        ...ordered.map((c, idx) => ({
            x: c.x,
            y: c.y - (c.z || 0) * 0.45,
            kind: "coin",
            idx
        })),
        { x: endX, y: endY, kind: target ? "target" : "end" }
    ];

    const legDelay = 0.052;
    const chainDur = 0.86 + coinCount * legDelay;
    g.haloshotChains.push({
        pts,
        coinCount,
        legDelay,
        overcharged,
        targetAng: Math.atan2(endY - lastCoinY, endX - lastCoin.x),
        seed: Math.random() * 1000 + 1,
        life: chainDur,
        maxLife: chainDur,
        age: 0
    });
    if (g.haloshotChains.length > 8) g.haloshotChains.shift();

    // Stamp Saphyros's signature sapphire-gold impact crater strictly on the lethal final shot endpoint!
    if (!Array.isArray(g.saphyrosImpacts)) g.saphyrosImpacts = [];
    g.saphyrosImpacts.push({
        x: endX,
        y: endY,
        ang: Math.atan2(endY - lastCoinY, endX - lastCoin.x),
        overcharged,
        isEcho: false,
        tipCrit: true,
        seed: Math.random() * 1000 + 23,
        sfxPlayed: true,
        age: -coinCount * legDelay,
        life: 2.6,
        maxLife: 2.6
    });
    if (g.saphyrosImpacts.length > 16) g.saphyrosImpacts.shift();

    // Crisp escalating metallic ricochet flares at every coin!
    for (let i = 0; i < ordered.length; i++) {
        const c = ordered[i];
        const cy = c.y - (c.z || 0) * 0.45;
        g.r2d?.spawnRing?.(c.x, cy, i === ordered.length - 1 ? "#ffffff" : "#ffe88e", 34 + i * 8);
        g.r2d?.spawnParticles?.(c.x, cy, i === 0 ? "#9ce6f2" : "#ffe88e", 8 + i * 2, 195 + i * 25);
    }

    const dirX = endX - lastCoin.x;
    const dirY = endY - lastCoinY;
    const dl = Math.hypot(dirX, dirY) || 1;
    const nx = dirX / dl, ny = dirY / dl;

    // ONLY the shot leaving the final coin deals damage (Saphyniel's entry shot & coin hops deal ZERO damage)!

    let killed = false;
    let hitBoss = false;
    if (target) {
        const wasAlive = target.hp > 0;
        const proc = Math.min(3.0, 1.40 + coinCount * 0.35);
        damageEnemy(g, target, dmg, true, nx, ny, { ignoreShield: true, procCoeff: proc });
        killed = wasAlive && target.hp <= 0 && !target.isDummy;
        hitBoss = Boolean(target.bossTitle || target.kind === "theater_princess" || target.kind === "deux_boss");
        g.r2d?.spawnRing?.(target.x, target.y, "#ffe88e", 60 + coinCount * 10);
        g.r2d?.spawnParticles?.(target.x, target.y, "#fcfaf2", 14 + coinCount * 3, 240);
        g.r2d?.spawnFloatText?.(
            target.x,
            target.y - (target.radius || 18) - 24,
            `HALOSHOT ×${coinCount}! (${dmg})`,
            coinCount >= 4 ? "#ffffff" : "#ffe88e",
            true
        );
    } else if (g.arenaMode === "deux" && g.deux?.echoPods?.length) {
        const pod = g.deux.echoPods[0];
        if (pod) hitDeuxEchoPods(g, g.deux, pod.x, pod.y, 24, dmg);
    }

    g.ship.scaleX = 1.24;
    g.ship.scaleY = 0.78;
    g.hitStop = Math.max(g.hitStop || 0, 0.028 + coinCount * 0.012);
    g.r2d?.addCameraPunch?.(-nx, -ny, 4.0 + coinCount * 1.1);
    g.r2d?.addShake?.(5.5 + coinCount * 1.6);
    g.r2d?.addChroma?.(2.5 + coinCount * 1.1);
    if (coinCount >= 3 || overcharged) {
        g.r2d?.addFlash?.(coinCount >= 5 ? 0.30 : 0.16, "255, 232, 142");
    }
    g.audio?.playSfx?.("haloshot_ricochet", { count: coinCount, overcharged });
    triggerHaptic(coinCount >= 3 ? "heavy" : "tap", g.save?.settings);

    // Consume 1 ammo from magazine just like a normal Saphyros shot
    g.ship.saphyAmmo = Math.max(0, (g.ship.saphyAmmo ?? spec.magSize) - 1);
    if (g.ship.saphyAmmo <= 0) {
        startSaphyrosReload(g);
    } else {
        g.ship.saphyCycleTimer = Math.max(0.12, spec.shotCycleDur * getEffectiveFireRateMult(g));
    }

    // Dedicated Haloshot Saphyniel voice bank!
    const vCat = coinCount >= 3 ? "haloshot_chain" : "haloshot_hit";
    triggerSaphyrosVoice(g, vCat, { coinCount, killed, hitBoss, overcharged }, nowSec);
    g.events?.emit?.("onPrimaryFired", { weapon: WEAPONS_REGISTRY.saphyros, haloshot: true, coinCount, dmg, overcharged });
    return true;
}

export function updateHaloshotTick(g, dt) {
    if (!g) return;
    const safeDt = Math.max(0, Math.min(0.05, Number(dt) || 0));
    if (g.saphyrosCoins?.length) {
        for (let i = g.saphyrosCoins.length - 1; i >= 0; i--) {
            const c = g.saphyrosCoins[i];
            c.age += safeDt;
            c.life -= safeDt;
            c.spin += c.spinRate * safeDt;

            // Gentle ballistic drift + soft hover deceleration so coins remain fun to shoot
            c.x += c.vx * safeDt;
            c.y += c.vy * safeDt;
            const drag = Math.exp(-3.1 * safeDt);
            c.vx *= drag;
            c.vy *= drag;

            c.z += c.vz * safeDt;
            c.vz -= 210 * safeDt;
            if (c.z <= 0) {
                c.z = 0;
                c.vz = Math.abs(c.vz) * 0.42;
                c.bounces = (c.bounces || 0) + 1;
            }
            if (!Array.isArray(c.trail)) c.trail = [];
            c.trail.push({ x: c.x, y: c.y - c.z * 0.45 });
            if (c.trail.length > 6) c.trail.shift();
            if (c.life <= 0) {
                g.r2d?.spawnParticles?.(c.x, c.y - c.z * 0.45, "#ffe88e", 5, 90);
                g.r2d?.spawnParticles?.(c.x, c.y - c.z * 0.45, "#a87828", 4, 70);
                g.saphyrosCoins.splice(i, 1);
            }
        }
    }
    if (g.haloshotChains?.length) {
        for (let i = g.haloshotChains.length - 1; i >= 0; i--) {
            const ch = g.haloshotChains[i];
            ch.age += safeDt;
            ch.life -= safeDt;
            if (ch.life <= 0) g.haloshotChains.splice(i, 1);
        }
    }
}
