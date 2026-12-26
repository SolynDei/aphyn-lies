// Zona 3 — «Deux» Phase 1 Arena Physics: Destructible LED Covers & Parry/Guard-Break Check
// 100% DOM-free.

import { DEUX_DMG } from "./constants.js";

export function resolveDeuxCoverCollision(covers, ent, r = 14) {
    if (!Array.isArray(covers) || !ent) return;
    for (const c of covers) {
        if (!c || c.broken) continue;
        const hw = c.w / 2;
        const hh = c.h / 2;
        const closestX = Math.max(c.x - hw, Math.min(c.x + hw, ent.x));
        const closestY = Math.max(c.y - hh, Math.min(c.y + hh, ent.y));
        const dx = ent.x - closestX;
        const dy = ent.y - closestY;
        const distSq = dx * dx + dy * dy;
        if (distSq >= r * r) continue;

        if (distSq > 0.0001) {
            const d = Math.sqrt(distSq);
            ent.x += (dx / d) * (r - d);
            ent.y += (dy / d) * (r - d);
        } else {
            // Inside box center -> push out along nearest edge
            const overlapX = hw + r - Math.abs(ent.x - c.x);
            const overlapY = hh + r - Math.abs(ent.y - c.y);
            if (overlapX < overlapY) ent.x += (ent.x >= c.x ? overlapX : -overlapX);
            else ent.y += (ent.y >= c.y ? overlapY : -overlapY);
        }
    }
}

export function hitDeuxCover(g, covers, x, y, r = 4, dmg = 16) {
    if (!Array.isArray(covers)) return false;
    for (const c of covers) {
        if (!c || c.broken) continue;
        const hw = c.w / 2 + r;
        const hh = c.h / 2 + r;
        if (Math.abs(x - c.x) <= hw && Math.abs(y - c.y) <= hh) {
            c.hp -= Math.max(1, dmg);
            c.hitFlash = 0.09;
            g?.r2d?.spawnParticles?.(x, y, c.hp <= c.maxHp * 0.4 ? "#ff9b42" : "#6ee7ff", 5, 135);
            if (c.hp <= 0) {
                c.hp = 0;
                c.broken = true;
                g?.r2d?.spawnRing?.(c.x, c.y, "#ff9b42", 78);
                g?.r2d?.spawnParticles?.(c.x, c.y, "#ffe596", 16, 220);
                g?.r2d?.addShake?.(7);
                g?.audio?.playSfx?.("glass");
            } else {
                g?.audio?.beep?.(340, 0.03, "square", 0.015);
            }
            return true;
        }
    }
    return false;
}

export function breakCoversAlongLaser(g, covers, kind, pos, halfThickness = 26) {
    if (!Array.isArray(covers)) return;
    for (const c of covers) {
        if (!c || c.broken) continue;
        const hit = kind === "v"
            ? Math.abs(c.x - pos) <= c.w / 2 + halfThickness
            : Math.abs(c.y - pos) <= c.h / 2 + halfThickness;
        if (hit) {
            c.hp = 0;
            c.broken = true;
            g?.r2d?.spawnRing?.(c.x, c.y, "#ff5c72", 90);
            g?.r2d?.spawnParticles?.(c.x, c.y, "#ffe596", 20, 250);
            g?.audio?.playSfx?.("glass");
        }
    }
}

export function checkDeuxParryOnHit(g, boss, srcX, srcY, isCrit = false) {
    if (!boss || !boss.parryActive) return { parried: false, guardBroken: false };

    const dx = srcX - boss.x;
    const dy = srcY - boss.y;
    const d = Math.hypot(dx, dy) || 1;
    const fx = Math.cos(boss.faceAng || 0);
    const fy = Math.sin(boss.faceAng || 0);
    const frontDot = (dx / d) * fx + (dy / d) * fy;

    // Flanked from side/back OR struck with critical/heavy skill -> GUARD BREAK!
    if (frontDot < 0.25 || isCrit) {
        boss.parryActive = false;
        boss.parryTimer = 0;
        boss.stunTimer = 1.45;
        boss.hitFlash = 0.2;
        g?.r2d?.spawnRing?.(boss.x, boss.y, "#ffe596", 120);
        g?.r2d?.spawnFloatText?.(boss.x, boss.y - 44, "¡GUARDIA ROTA!", "#ffe596", true);
        g?.r2d?.addShake?.(9);
        g?.audio?.playSfx?.("glass");
        return { parried: false, guardBroken: true };
    }

    // Frontal standard shot -> PARRY & REFLECT 2-3 glowing shards straight back!
    const baseAng = Math.atan2(g.ship.y - boss.y, g.ship.x - boss.x);
    if (Array.isArray(g.bullets)) {
        for (const sp of [-0.14, 0, 0.14]) {
            const a = baseAng + sp;
            g.bullets.push({
                x: boss.x + Math.cos(a) * 32,
                y: boss.y + Math.sin(a) * 32,
                vx: Math.cos(a) * 510,
                vy: Math.sin(a) * 510,
                friendly: false, big: sp === 0, dmg: DEUX_DMG.parryReflect,
                color: "#ffe596", radius: sp === 0 ? 7 : 5, life: 3.2
            });
        }
    }
    g?.r2d?.spawnParticles?.(boss.x + fx * 26, boss.y + fy * 26, "#ffe596", 8, 175);
    g?.r2d?.spawnFloatText?.(boss.x, boss.y - 40, "PARRY", "#6ee7ff", false);
    g?.audio?.playSfx?.("deux_parry_boom");
    return { parried: true, guardBroken: false };
}

export function hitDeuxEchoPods(g, d, x, y, r = 4, dmg = 20) {
    if (!d?.echoPods?.length) return false;
    for (let i = d.echoPods.length - 1; i >= 0; i--) {
        const pod = d.echoPods[i];
        // Generous target radius covering hover bob so Echo Pods are reliably destructible!
        if (Math.hypot(x - pod.x, y - pod.y) <= (pod.radius || 14) + r + 8) {
            pod.hp -= Math.max(1, dmg);
            pod.hitFlash = 0.08;
            g?.r2d?.spawnParticles?.(pod.x, pod.y, "#9ce6f2", 5, 130);
            if (pod.hp <= 0) {
                g?.r2d?.spawnRing?.(pod.x, pod.y, "#6ee7ff", 54);
                g?.r2d?.spawnParticles?.(pod.x, pod.y, "#ffe28a", 12, 185);
                g?.audio?.playSfx?.("enemy_kill");
                d.echoPods.splice(i, 1);
            } else {
                g?.audio?.playSfx?.("hit");
            }
            return true;
        }
    }
    return false;
}
