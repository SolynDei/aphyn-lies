// Projectiles & Boomerang Lance Physics Module (js/gameplay/projectiles.js)
// Handles friendly/enemy bullets, Boomerang Lanza flight, micro-missile homing, Pod 9J comet trails,
// wall carving, barrel/lamp hits, and hardened collision loops.

import { explodeBarrel, checkSecretWallBreach } from "./interactables.js";
import { applyEnemyHack, applyBleedBuildup } from "./weapons.js";
import { applyAphemBuildup } from "./interceptor.js";
import { damageEnemy, damagePlayer } from "./combat.js";
import { tryScarfInterceptHit } from "./royal-scarf.js";
import { damageTheaterObstacle } from "./theater-mode.js";
import { isPointInRealityCover } from "./reality-mode.js";
import { checkRealitySecretWallHit } from "./reality-events.js";
import { checkBastionFrontShield } from "./reality-enemies.js";
import { hitDeuxCover, hitDeuxEchoPods, checkDeuxParryOnHit } from "./deux-boss.js";

export function damageMinigameObstacle(g, b) {
    if (g?.arenaMode !== "minigame" || !g.minigame?.obstacles?.length || !b?.friendly) return false;
    const br = b.radius || 4;
    const dmg = b.dmg || 16;
    const hitSet = b.isLance ? (b.phase === "out" ? b.hitIdsOut : b.hitIdsBack) : null;
    for (const ob of g.minigame.obstacles) {
        if (!ob || hitSet?.has(ob)) continue;
        if (Math.abs(b.x - ob.x) >= (ob.w || 44) / 2 + br) continue;
        const topEnd = ob.gapY - ob.gapH / 2;
        const botStart = ob.gapY + ob.gapH / 2;
        if (!ob.brokenTop && b.y - br < topEnd) {
            hitSet?.add(ob);
            ob.topHp = Math.max(0, (ob.topHp ?? 50) - dmg);
            ob.hitFlashTop = 0.08;
            g.r2d?.spawnParticles?.(b.x, b.y, "#d8b458", 5, 130);
            if (ob.topHp <= 0) {
                ob.brokenTop = true;
                g.r2d?.addShake?.(4);
                g.r2d?.spawnRing?.(ob.x, topEnd - 24, "#d8b458", 56);
                g.r2d?.spawnParticles?.(ob.x, topEnd - 24, "#ffe596", 14, 185);
                g.audio?.playSfx?.("boom");
            } else {
                g.audio?.playSfx?.("hit");
            }
            return true;
        }
        if (!ob.brokenBottom && b.y + br > botStart) {
            hitSet?.add(ob);
            ob.botHp = Math.max(0, (ob.botHp ?? 50) - dmg);
            ob.hitFlashBot = 0.08;
            g.r2d?.spawnParticles?.(b.x, b.y, "#d8b458", 5, 130);
            if (ob.botHp <= 0) {
                ob.brokenBottom = true;
                g.r2d?.addShake?.(4);
                g.r2d?.spawnRing?.(ob.x, botStart + 24, "#d8b458", 56);
                g.r2d?.spawnParticles?.(ob.x, botStart + 24, "#ffe596", 14, 185);
                g.audio?.playSfx?.("boom");
            } else {
                g.audio?.playSfx?.("hit");
            }
            return true;
        }
    }
    return false;
}

export function updateBullets(g, dt) {
    const enemyBulletDt = (g.chronoTimer || 0) > 0 ? dt * 0.32 : dt;

    for (let i = g.bullets.length - 1; i >= 0; i--) {
        const b = g.bullets[i];
        if (!b) continue;
        const bdt = b.friendly ? dt : enemyBulletDt;

        // === REWORKED LANZA DEL AUGURIO (1 COLOSSAL TRIDENT · PIERCE -> BLOODFLAME DETONATION + BLEED!) ===
        if (b.friendly && b.isLance) {
            const detonateLance = () => {
                const br = b.blastRadius || 96;
                const blastDmg = Math.max(12, Math.round(b.dmg * 0.62));
                const echoDmg = Math.max(10, Math.round(b.dmg * 0.48));
                g.r2d?.spawnRing?.(b.x, b.y, "#c81e3a", br);
                g.r2d?.spawnParticles?.(b.x, b.y, "#ff3b5c", 14, 215);
                g.r2d?.spawnParticles?.(b.x, b.y, "#e5c158", 8, 165);
                g.r2d?.addShake?.(6.5);
                g.audio?.playSfx?.("boss_slam");
                g.voxelMap.damageRadius(b.x, b.y, b.wallCarveR || 22, 2, 16);
                g.handleBrokenLamps(g.voxelMap.checkBrokenLamps());

                for (const e of g.enemies) {
                    if (!e || e.isAlly || e.broken || e.dying || e.museumDisplay || e.hp <= 0) continue;
                    if (Math.hypot(e.x - b.x, e.y - b.y) <= br + (e.radius || 16)) {
                        damageEnemy(g, e, blastDmg, false, 0, -1, { isChainHit: true });
                        applyBleedBuildup(g, e, (b.bleedAmt || b.dmg) * 0.48, b.dmg);
                    }
                }
                if (b.markedEnemies?.size) {
                    for (const me of b.markedEnemies) {
                        if (!me || me.isAlly || me.broken || me.dying || me.hp <= 0) continue;
                        g.r2d?.spawnRing?.(me.x, me.y, "#ff3b5c", Math.max(46, (me.radius || 18) * 2.0));
                        g.r2d?.spawnParticles?.(me.x, me.y, "#e5c158", 6, 140);
                        damageEnemy(g, me, echoDmg, false, 0, -1, { isChainHit: true });
                        applyBleedBuildup(g, me, (b.bleedAmt || b.dmg) * 0.55, b.dmg);
                    }
                }
                if (g.arenaMode === "deux" && g.deux?.echoPods?.length) {
                    for (let pi = g.deux.echoPods.length - 1; pi >= 0; pi--) {
                        const pod = g.deux.echoPods[pi];
                        if (Math.hypot(pod.x - b.x, pod.y - b.y) <= br + (pod.radius || 14)) {
                            hitDeuxEchoPods(g, g.deux, pod.x, pod.y, 12, blastDmg);
                        }
                    }
                }
                g.bullets.splice(i, 1);
            };

            if (b.homingRate > 0 && (g.enemies.length > 0 || g.deux?.echoPods?.length > 0)) {
                const spd = b.speed || Math.hypot(b.vx, b.vy) || 740;
                const curAng = Math.atan2(b.vy, b.vx);
                const hdx = Math.cos(curAng), hdy = Math.sin(curAng);
                const targets = g.deux?.echoPods?.length ? [...g.enemies, ...g.deux.echoPods] : g.enemies;
                let bestE = null, bestScore = Infinity;
                for (const e of targets) {
                    if (!e || e.isAlly || e.hp <= 0 || (e.jumpOffset || 0) > 22 || b.hitIds?.has(e)) continue;
                    const ex = e.x - b.x, ey = e.y - b.y;
                    const d = Math.hypot(ex, ey);
                    if (d < 12 || d > 380) continue;
                    const dot = (ex / d) * hdx + (ey / d) * hdy;
                    if (dot < 0.62) continue;
                    const score = d * (1.35 - dot * 0.35);
                    if (score < bestScore) { bestScore = score; bestE = e; }
                }
                if (bestE) {
                    const wantAng = Math.atan2(bestE.y - b.y, bestE.x - b.x);
                    let diff = wantAng - curAng;
                    while (diff > Math.PI) diff -= Math.PI * 2;
                    while (diff < -Math.PI) diff += Math.PI * 2;
                    const maxTurn = b.homingRate * bdt;
                    const nextAng = curAng + Math.max(-maxTurn, Math.min(maxTurn, diff));
                    b.vx = Math.cos(nextAng) * spd;
                    b.vy = Math.sin(nextAng) * spd;
                }
            }

            const stepDist = Math.hypot(b.vx * bdt, b.vy * bdt);
            b.x += b.vx * bdt;
            b.y += b.vy * bdt;
            b.distTraveled += stepDist;
            b.life -= bdt;
            b.trailT = (b.trailT || 0) + bdt;
            if (b.trailT >= 0.03) {
                b.trailT = 0;
                g.r2d?.spawnParticles?.(b.x, b.y, b.fullCharged ? "#ff3b5c" : "#e5c158", 1, 32);
            }

            const directBroken = g.voxelMap.checkBrokenLamps(b.x, b.y, b.radius + 4);
            if (directBroken.length) g.handleBrokenLamps(directBroken);
            if (damageMinigameObstacle(g, b)) {
                detonateLance();
                continue;
            }
            let detonated = false;
            for (const p of g.roomProps) {
                if (p.kind === "barrel" && !p.exploded && Math.hypot(p.x - b.x, p.y - b.y) < p.radius + b.radius + 3) {
                    p.hp -= b.dmg; p.hitFlash = 0.08;
                    if (p.hp <= 0) explodeBarrel(g, p);
                    detonateLance(); detonated = true; break;
                }
            }
            if (detonated) continue;

            if (g.arenaMode === "deux" && g.deux) {
                if (g.deux.covers?.length && hitDeuxCover(g, g.deux.covers, b.x, b.y, b.radius, b.dmg)) {
                    detonateLance(); continue;
                }
                if (hitDeuxEchoPods(g, g.deux, b.x, b.y, b.radius, b.dmg)) {
                    if (b.pierceLeft <= 0) { detonateLance(); continue; }
                    b.pierceLeft -= 1;
                }
            }
            if (g.arenaMode === "theater" && g.theater?.obstacles?.length) {
                let hitObs = false;
                for (const obs of g.theater.obstacles) {
                    if (!obs.broken && Math.hypot(obs.x - b.x, obs.y - b.y) < obs.r + b.radius) {
                        damageTheaterObstacle(g, obs, b.dmg);
                        hitObs = true; break;
                    }
                }
                if (hitObs) { detonateLance(); continue; }
            }
            if (g.arenaMode === "reality" && g.reality) {
                if (checkRealitySecretWallHit(g, b.x, b.y, b.radius, b.dmg, true) || isPointInRealityCover(g.reality, b.x, b.y, b.radius)) {
                    detonateLance(); continue;
                }
            }
            if (g.voxelMap.isSolidWorld(b.x, b.y) || b.distTraveled >= b.maxRange || b.life <= 0 || Math.abs(b.x) > g.arenaW - 14 || Math.abs(b.y) > g.arenaH - 14) {
                detonateLance();
                continue;
            }

            for (const e of g.enemies) {
                if (!e || e.isAlly || e.broken || e.dying || e.museumDisplay || (e.jumpOffset || 0) > 22 || b.hitIds?.has(e)) continue;
                if (Math.hypot(e.x - b.x, e.y - b.y) < e.radius + b.radius + 4) {
                    b.hitIds?.add(e);
                    b.markedEnemies?.add(e);
                    const bl = Math.hypot(b.vx, b.vy) || 1;
                    damageEnemy(g, e, b.dmg, Boolean(b.fullCharged || b.isCritShot), b.vx / bl, b.vy / bl, { procCoeff: b.procCoeff ?? 1.2, procChainMask: b.procChainMask });
                    applyBleedBuildup(g, e, b.bleedAmt || b.dmg, b.dmg);
                    if (b.pierceLeft <= 0) {
                        detonateLance();
                        detonated = true;
                        break;
                    }
                    b.pierceLeft -= 1;
                }
            }
            continue;
        }

        // === MICRO-MISSILE GUIDANCE & POD 9J HOMING (includes Deux Echo Pods!) ===
        if (b.friendly && b.homingRate > 0 && (g.enemies.length > 0 || g.deux?.echoPods?.length > 0)) {
            const spd = b.speed || Math.hypot(b.vx, b.vy) || 520;
            const curAng = Math.atan2(b.vy, b.vx);
            const hdx = Math.cos(curAng), hdy = Math.sin(curAng);
            const maxD = b.homingRange || 350;
            const minDot = b.homingWide ? -0.35 : 0.62;
            let bestE = null, bestScore = Infinity;
            const homingTargets = g.deux?.echoPods?.length ? [...g.enemies, ...g.deux.echoPods] : g.enemies;
            for (const e of homingTargets) {
                if (!e || e.isAlly || e.hp <= 0 || (e.jumpOffset || 0) > 22) continue;
                if (b.hitIds && b.hitIds.has(e)) continue;
                const ex = e.x - b.x, ey = e.y - b.y;
                const d = Math.hypot(ex, ey);
                if (d < 12 || d > maxD) continue;
                const dot = (ex / d) * hdx + (ey / d) * hdy;
                if (dot < minDot) continue;
                const score = d * (1.35 - Math.max(0, dot) * 0.35);
                if (score < bestScore) { bestScore = score; bestE = e; }
            }
            if (bestE) {
                const wantAng = Math.atan2(bestE.y - b.y, bestE.x - b.x);
                let diff = wantAng - curAng;
                while (diff > Math.PI) diff -= Math.PI * 2;
                while (diff < -Math.PI) diff += Math.PI * 2;
                const maxTurn = b.homingRate * bdt;
                const nextAng = curAng + Math.max(-maxTurn, Math.min(maxTurn, diff));
                b.vx = Math.cos(nextAng) * spd;
                b.vy = Math.sin(nextAng) * spd;
                if (!b.isPodShot) {
                    b.trailT = (b.trailT || 0) + bdt;
                    if (b.trailT >= 0.055) {
                        b.trailT = 0;
                        g.r2d.spawnParticles(b.x, b.y, "#9ce6f2", 1, 22);
                    }
                }
            }
        }

        b.x += b.vx * bdt; b.y += b.vy * bdt; b.life -= bdt;
        if (b.spin) b.rot = (b.rot || 0) + b.spin * bdt;
        if (b.isPodShot) {
            if (!b.trail) b.trail = [];
            b.trail.push({ x: b.x, y: b.y });
            if (b.trail.length > 16) b.trail.shift();
        }
        let dead = b.life <= 0 || Math.abs(b.x) > g.arenaW + 20 || Math.abs(b.y) > g.arenaH + 20;

        if (!dead && g.arenaMode !== "reality") {
            const directBroken = g.voxelMap.checkBrokenLamps(b.x, b.y, b.radius + 4);
            if (directBroken.length) { g.handleBrokenLamps(directBroken); dead = true; }
        }
        if (!dead) {
            for (const p of g.roomProps) {
                if (p.kind === "barrel" && !p.exploded && Math.hypot(p.x - b.x, p.y - b.y) < p.radius + b.radius + 2) {
                    p.hp -= b.friendly ? (b.dmg || 1) : 1; p.hitFlash = 0.08;
                    g.r2d.spawnParticles(b.x, b.y, "#ff9b42", 5, 130); g.audio.playSfx("hit");
                    if (p.hp <= 0) explodeBarrel(g, p);
                    dead = true; break;
                }
            }
        }
        if (!dead && g.arenaMode === "theater" && g.theater?.obstacles?.length) {
            for (const obs of g.theater.obstacles) {
                if (obs.broken) continue;
                if (Math.hypot(obs.x - b.x, obs.y - b.y) < obs.r + b.radius) {
                    damageTheaterObstacle(g, obs, b.friendly ? (b.dmg || 16) : 12);
                    dead = true;
                    break;
                }
            }
        }
        if (!dead && b.friendly && damageMinigameObstacle(g, b)) {
            dead = true;
        }
        if (!dead && g.arenaMode === "reality" && g.reality) {
            if (checkRealitySecretWallHit(g, b.x, b.y, b.radius, b.dmg || 14, Boolean(b.friendly))) {
                dead = true;
            } else if (isPointInRealityCover(g.reality, b.x, b.y, b.radius)) {
                g.r2d.spawnParticles(b.x, b.y, Math.random() < 0.5 ? "#ff9b42" : "#6ee7ff", 5, 120);
                dead = true;
            }
        }
        if (!dead && g.arenaMode === "deux" && g.deux) {
            if (g.deux.covers?.length && hitDeuxCover(g, g.deux.covers, b.x, b.y, b.radius, b.friendly ? (b.dmg || 18) : 16)) {
                dead = true;
            } else if (b.friendly && hitDeuxEchoPods(g, g.deux, b.x, b.y, b.radius, b.dmg || 20)) {
                dead = true;
            }
        }
        if (!dead && g.voxelMap.isSolidWorld(b.x, b.y)) {
            if (b.friendly && (b.bouncesLeft || 0) > 0) {
                const hitX = g.voxelMap.isSolidWorld(b.x, b.y - b.vy * bdt);
                const hitY = g.voxelMap.isSolidWorld(b.x - b.vx * bdt, b.y);
                if (hitX) b.vx = -b.vx;
                if (hitY || !hitX) b.vy = -b.vy;
                b.x += b.vx * bdt * 1.4;
                b.y += b.vy * bdt * 1.4;
                b.bouncesLeft -= 1;
                b.dmg = Math.round(b.dmg * 1.22);
                g.r2d.spawnParticles(b.x, b.y, "#9ce6f2", 5, 130);
                g.audio.beep(780, 0.04, "triangle", 0.03);
            } else {
                const carveR = b.friendly ? (b.wallCarveR || 15) : 13;
                const chipped = g.voxelMap.damageRadius(b.x, b.y, carveR, 1, Math.max(12, carveR - 2));
                checkSecretWallBreach(g);
                g.handleBrokenLamps(g.voxelMap.checkBrokenLamps());
                g.r2d.spawnParticles(b.x, b.y, chipped > 0 ? "#ff9b42" : "#dad4bb", chipped > 0 ? 6 : 3, 110);
                dead = true;
            }
        }
        if (!dead && b.friendly) {
            for (const e of g.enemies) {
                if (!e) continue;
                const elevatedShield = e.kind === "chess_boss" && e.invuln;
                if (e.isAlly || e.broken || e.museumDisplay || (!elevatedShield && (e.jumpOffset || 0) > 22)) continue;
                if (b.hitIds && b.hitIds.has(e)) continue;
                const ey = elevatedShield ? (e.y - (e.jumpOffset || 0)) : e.y;
                if (Math.hypot(e.x - b.x, ey - b.y) < e.radius + b.radius) {
                    const bl = Math.hypot(b.vx, b.vy) || 1;
                    const isCritHit = Boolean(b.isCritShot || b.weaponId === "lance" || b.isSlashWave || b.fullCharged);
                    let shielded = checkBastionFrontShield(e, b.x, b.y);
                    let finalDmg = shielded ? Math.max(2, Math.round(b.dmg * 0.22)) : b.dmg;
                    let deuxParried = false;
                    if (e.kind === "deux_boss" && e.parryActive) {
                        const pr = checkDeuxParryOnHit(g, e, b.x, b.y, isCritHit);
                        if (pr.parried) {
                            deuxParried = true;
                            shielded = true;
                            finalDmg = Math.max(2, Math.round(b.dmg * 0.1));
                        } else if (pr.guardBroken) {
                            finalDmg = Math.round(b.dmg * 1.6);
                        }
                    } else if (shielded) {
                        g.r2d.spawnParticles(b.x, b.y, "#6ee7ff", 6, 150);
                        g.audio.playSfx("parry");
                    }
                    damageEnemy(g, e, finalDmg, !shielded && isCritHit, b.vx / bl, b.vy / bl, { procCoeff: b.procCoeff ?? 1.0, procChainMask: b.procChainMask });
                    if (deuxParried) { dead = true; break; }
                    if (b.isPodShot && b.hackAmt > 0 && e.hp > 0 && !e.invuln) {
                        applyEnemyHack(g, e, b.hackAmt);
                    }
                    if (b.isInterceptorShot && e.hp > 0 && !e.invuln) {
                        applyAphemBuildup(g, e, b.aphemAmt, { isCrit: isCritHit });
                    }
                    if (b.pierceLeft > 0 && !e.invuln) {
                        b.pierceLeft -= 1;
                        b.hitIds?.add(e);
                    } else {
                        dead = true; break;
                    }
                }
            }
        } else if (!dead && !b.friendly) {
            let hitAlly = false;
            for (const e of g.enemies) {
                if (!e || !e.isAlly || e.hp <= 0 || (e.jumpOffset || 0) > 22) continue;
                if (Math.hypot(e.x - b.x, e.y - b.y) < e.radius + b.radius) {
                    e.hp -= (b.dmg || 20);
                    e.hitFlash = 0.08;
                    g.r2d.spawnParticles(b.x, b.y, "#6ee7ff", 5, 110);
                    dead = true; hitAlly = true; break;
                }
            }
            if (!hitAlly) {
                const dShip = Math.hypot(g.ship.x - b.x, g.ship.y - b.y);
                if (((g.ship.shieldTimer || 0) > 0 || (g.ship.dashPhaseTimer || 0) > 0) && dShip < 34) {
                    dead = true;
                    g.r2d?.spawnParticles?.(b.x, b.y, (g.ship.dashPhaseTimer || 0) > 0 ? "#6ee7ff" : "#e5c158", 5, 130);
                    g.audio?.playSfx?.("parry");
                } else if ((g.ship.scarfParryTimer || 0) > 0 && dShip < 44 && tryScarfInterceptHit(g, { heavy: Boolean(b.heavy), bullet: b })) {
                    if (!b.friendly) dead = true;
                } else if (dShip < 11 + b.radius) {
                    dead = true;
                    if (g.mode === "PROLOGUE") g.damagePrologueShip?.(b.dmg || 1);
                    else damagePlayer(g, b.heavy ? "Ataque pesado enemigo" : "Proyectil enemigo", b.dmg || 1);
                }
            }
        }
        if (dead) g.bullets.splice(i, 1);
    }
}
