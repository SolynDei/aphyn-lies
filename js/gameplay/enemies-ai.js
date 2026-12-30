// Enemy AI Behaviors (Floor 1 Chess Bestiary, Bunker Entities, Chess Boss & Secret Route Aphyl/Saphyniel)

import { getSecretRevealDialogue, SAPHY_FINALE_PHASE_LINES } from "../dialogue/endings.js";
import { updateChessBoss } from "./chess-boss.js";
import { updateTheaterEnemy } from "./theater-mode.js";
import { updatePilotEnemy } from "./reality-enemies.js";
import { damageEnemy } from "./combat.js";
import { tickEnemyStatuses, getStatusSpeedMult } from "./combat/status-runtime.js";
import { getStatusOptsForRun, tickRunProcTimers, checkEnemyWallSlam } from "./combat/run-procs.js";

export function updateEnemies(g, dt, nowSec) {
    const espr = Math.exp(-14 * dt);
    const kbdamp = Math.exp(-11 * dt);
    const chronoActive = (g.chronoTimer || 0) > 0;
    const onProcDmg = (fo, dmg, dOpts) => damageEnemy(g, fo, dmg, false, 0, -1, dOpts);
    tickRunProcTimers(g, dt, onProcDmg);
    const statusTickOpts = getStatusOptsForRun(g, { onDamage: onProcDmg });
    // Active Sonic Flare attracts non-boss enemy targeting!
    const activeFlare = g.activeFlares?.length ? g.activeFlares[g.activeFlares.length - 1] : null;

    for (const e of g.enemies) {
        const haste = (!e.isAlly && g.arenaMode !== "bestiary") ? Math.min(1.35, g.run?.pactEnemyHaste || 1) : 1;
        if (e.wallSlamIcd > 0) e.wallSlamIcd = Math.max(0, e.wallSlamIcd - dt);
        if (e.aphemSlowTimer > 0) e.aphemSlowTimer = Math.max(0, e.aphemSlowTimer - dt);
        if (e.aphemBackstabIcd > 0) e.aphemBackstabIcd = Math.max(0, e.aphemBackstabIcd - dt);
        if (e.aphemSilenceTimer > 0) e.aphemSilenceTimer = Math.max(0, e.aphemSilenceTimer - dt);
        if (e.aphemBackstabVuln > 0) e.aphemBackstabVuln = Math.max(0, e.aphemBackstabVuln - dt);
        if (e.statuses) {
            tickEnemyStatuses(g, e, dt, statusTickOpts);
        }
        const statusSpd = e.statuses ? getStatusSpeedMult(e) : 1;
        const aphemSpd = (e.aphemSlowTimer || 0) > 0 ? 0.22 : 1;
        const edt = (chronoActive ? dt * (e.bossTitle ? 0.52 : 0.26) : dt) * haste * statusSpd * aphemSpd;
        if (e.hitFlash > 0) e.hitFlash -= dt;
        if (e.broken || e.museumDisplay || e.isDummy) continue;
        if (e.statuses?.frozenTimer > 0) {
            if (e.kind !== "aphyl" && (e.jumpOffset || 0) < 12) g.voxelMap.resolveCircleCollision(e, e.radius);
            continue;
        }
        if (e.dying) {
            if (e.kind === "theater_princess") {
                updateTheaterEnemy(g, e, dt, 0, 1, () => {}, nowSec);
            }
            continue;
        }
        e.squashX = 1 + ((e.squashX || 1) - 1) * espr;
        e.squashY = 1 + ((e.squashY || 1) - 1) * espr;
        const isPrincessPart = e.kind === "theater_princess" || e.kind?.startsWith("princess_");
        if (!isPrincessPart && (e.kbX || e.kbY)) {
            e.x += (e.kbX || 0) * edt; e.y += (e.kbY || 0) * edt;
            e.kbX = (e.kbX || 0) * kbdamp; e.kbY = (e.kbY || 0) * kbdamp;
        }
        if ((e.stunTimer || 0) > 0) {
            e.stunTimer = Math.max(0, e.stunTimer - dt);
            if (e.kind !== "aphyl" && (e.jumpOffset || 0) < 12) g.voxelMap.resolveCircleCollision(e, e.radius);
            continue;
        }

        if ((e.allyContactCd || 0) > 0) e.allyContactCd = Math.max(0, e.allyContactCd - dt);

        // Allies target the nearest HOSTILE enemy (never the player!); Hostiles target flare, lastSeen during stealth, or ship!
        const playerStealthed = !e.isAlly && (g.ship?.stealthTimer || 0) > 0;
        let targetX = (activeFlare && !e.bossTitle) ? activeFlare.x : (playerStealthed ? (g.ship.lastSeenX ?? g.ship.x) : g.ship.x);
        let targetY = (activeFlare && !e.bossTitle) ? activeFlare.y : (playerStealthed ? (g.ship.lastSeenY ?? g.ship.y) : g.ship.y);
        let hasCombatTarget = true;
        if (playerStealthed && !e.bossTitle && !activeFlare) {
            hasCombatTarget = false;
            e.hasLOS = false;
        }
        if (e.isAlly) {
            let bestHostile = null, bestD = Infinity;
            for (const other of g.enemies) {
                if (other === e || other.isAlly || other.hp <= 0) continue;
                const od = Math.hypot(other.x - e.x, other.y - e.y);
                if (od < bestD) { bestD = od; bestHostile = other; }
            }
            if (bestHostile) {
                targetX = bestHostile.x; targetY = bestHostile.y;
                e.hasLOS = g.voxelMap.hasLineOfSight(e.x, e.y, targetX, targetY);
            } else {
                // Escort player peacefully while no hostiles remain
                hasCombatTarget = false;
                targetX = g.ship.x + Math.cos(nowSec * 1.8 + e.radius) * 58;
                targetY = g.ship.y + Math.sin(nowSec * 1.8 + e.radius) * 58;
                e.hasLOS = false;
            }
        }

        const shoot = (sx, sy, vx, vy, big = false, dmgUnits = 1) => {
            if (e.isAlly) {
                if (!hasCombatTarget) return;
                const allyDmg = Math.round(dmgUnits * 20 * (g.run?.allyDamageMult || 1) * (g.run?.damageMult || 1));
                g.bullets.push({
                    friendly: true, isAllyBullet: true,
                    x: sx, y: sy, vx, vy, big, heavy: dmgUnits >= 2,
                    dmg: allyDmg, radius: big ? 6 : 4.4, life: 3.6
                });
            } else {
                if ((e.aphemSilenceTimer || 0) > 0) return;
                if (playerStealthed && !e.bossTitle && !activeFlare) return;
                g.spawnEnemyBullet(sx, sy, vx, vy, big, dmgUnits);
            }
        };

        const dx = targetX - e.x, dy = targetY - e.y;
        const dist = Math.hypot(dx, dy) || 1;
        const nx = dx / dist, ny = dy / dist;
        e.aimX = nx; e.aimY = ny;

        if (e.kind === "chess_boss") {
            updateChessBoss(g, e, edt, nx, ny);
        } else if (e.kind && (e.kind.startsWith("theater_") || e.kind.startsWith("princess_")) && updateTheaterEnemy(g, e, edt, nx, ny, shoot, nowSec)) {
            // Handled by Zona 2 El Gran Teatro AI & 3-piece Princess Boss
        } else if (e.kind && e.kind.startsWith("pilot_") && updatePilotEnemy(g, e, edt, nx, ny, shoot, nowSec)) {
            // Handled by Zona 3 La Realidad previous-pilot chassis AI
        } else if (e.kind === "deux_boss") {
            // Handled by Deux / Deux Dei high-speed chase choreography (deux-boss.js)
        } else if (e.kind === "chess_pawn") {
            if (e.dashTimer > 0) {
                e.dashTimer -= edt;
                e.x += e.chargeDx * 475 * edt; e.y += e.chargeDy * 475 * edt;
            } else if (e.telegraph > 0) {
                e.telegraph -= edt;
                if (e.telegraph <= 0) {
                    e.dashTimer = 0.36; e.squashX = 0.78; e.squashY = 1.32;
                    g.audio.playSfx("enemy_chess_dash");
                }
            } else {
                e.x += nx * 116 * edt; e.y += ny * 116 * edt;
                e.actionTimer -= edt;
                if (e.hasLOS && dist < 325 && e.actionTimer <= 0) {
                    e.telegraph = 0.42; e.actionTimer = 1.9 + Math.random() * 0.6;
                    e.chargeDx = nx; e.chargeDy = ny;
                }
            }
        } else if (e.kind === "chess_bishop") {
            const diagX = Math.sign(dx) || 1, diagY = Math.sign(dy) || 1;
            const keepDist = dist < 175 ? -0.45 : (dist > 290 ? 0.75 : 0.2);
            e.x += (diagX * keepDist - diagY * 0.55) * 94 * edt;
            e.y += (diagY * keepDist + diagX * 0.55) * 94 * edt;
            if (e.hasLOS) {
                e.fireTimer -= edt;
                if (e.fireTimer <= 0) {
                    e.fireTimer = 1.75;
                    [0.785, 2.356, 3.927, 5.498].forEach((a) => shoot(e.x, e.y, Math.cos(a) * 255, Math.sin(a) * 255, false, 1));
                }
            }
        } else if (e.kind === "chess_rook") {
            if (e.heavyWindup > 0) {
                e.heavyWindup -= edt;
                if (e.heavyWindup <= 0) {
                    e.fireTimer = 2.45;
                    g.r2d.spawnRing(e.x, e.y, e.isAlly ? "#6ee7ff" : "#e84858", 44);
                    g.audio.playSfx("enemy_chess_heavy");
                    [0, Math.PI / 2, Math.PI, Math.PI * 1.5].forEach((a) => shoot(e.x, e.y, Math.cos(a) * 250, Math.sin(a) * 250, true, 2));
                }
            } else {
                if (Math.abs(dx) > Math.abs(dy)) e.x += Math.sign(dx) * 66 * edt;
                else e.y += Math.sign(dy) * 66 * edt;
                if (e.hasLOS) {
                    e.fireTimer -= edt;
                    if (e.fireTimer <= 0) e.heavyWindup = 0.55;
                }
            }
        } else if (e.kind === "chess_knight" || e.kind === "chess_knight_boss") {
            const isBossKnight = e.kind === "chess_knight_boss";
            if (e.jumpTimer > 0) {
                e.jumpTimer -= edt;
                const u = 1 - Math.max(0, e.jumpTimer) / e.jumpDuration;
                e.x = e.startX + (e.landX - e.startX) * u;
                e.y = e.startY + (e.landY - e.startY) * u;
                e.jumpOffset = Math.sin(u * Math.PI) * (isBossKnight ? 82 : 66);
                if (e.jumpTimer <= 0) {
                    e.jumpOffset = 0; e.squashX = 1.4; e.squashY = 0.66;
                    g.r2d.addShake(isBossKnight ? 8.5 : 6);
                    g.r2d.spawnRing(e.x, e.y, e.isAlly ? "#6ee7ff" : "#ff3b4e", isBossKnight ? 94 : 64);
                    g.r2d.spawnParticles(e.x, e.y, e.isAlly ? "#6ee7ff" : "#d8b458", isBossKnight ? 18 : 12, 190);
                    g.audio.playSfx("boom");
                    if (e.isAlly) {
                        for (const h of g.enemies) {
                            if (h.isAlly || h.hp <= 0) continue;
                            if (Math.hypot(h.x - e.x, h.y - e.y) < 62 + h.radius) {
                                g.damageEnemy(h, Math.round(40 * (g.run?.allyDamageMult || 1) * (g.run?.damageMult || 1)), true, 0, -1);
                            }
                        }
                    } else if (Math.hypot(g.ship.x - e.x, g.ship.y - e.y) < (isBossKnight ? 68 : 56) && g.ship.shieldTimer <= 0) {
                        g.damagePlayer(isBossKnight ? "Pisotón de Caballo Real" : "Pisotón de Caballo", 2);
                    }
                    const shots = isBossKnight ? 8 : 4;
                    for (let k = 0; k < shots; k++) {
                        const a = isBossKnight ? (Math.PI * 2 * k) / 8 : (0.785 + k * 1.5708);
                        shoot(e.x, e.y, Math.cos(a) * (isBossKnight ? 235 : 195), Math.sin(a) * (isBossKnight ? 235 : 195), isBossKnight && k % 2 === 0, 1);
                    }
                }
            } else if (e.telegraph > 0) {
                e.telegraph -= edt;
                if (e.telegraph <= 0) {
                    e.startX = e.x; e.startY = e.y;
                    const leapD = Math.min(isBossKnight ? 260 : 215, dist + 24);
                    const targetSpot = g.voxelMap.findNearestClearSpot(e.x + nx * leapD, e.y + ny * leapD, 26);
                    e.landX = targetSpot.x; e.landY = targetSpot.y;
                    e.jumpDuration = isBossKnight ? 0.56 : 0.62;
                    e.jumpTimer = e.jumpDuration;
                    g.audio.playSfx("enemy_chess_leap");
                }
            } else {
                e.x += nx * (isBossKnight ? 88 : 74) * edt; e.y += ny * (isBossKnight ? 88 : 74) * edt;
                e.actionTimer -= edt;
                if (e.hasLOS && dist < 410 && e.actionTimer <= 0) {
                    e.telegraph = 0.36;
                    e.actionTimer = (isBossKnight ? 1.65 : 2.35) + Math.random() * 0.45;
                }
            }
        } else if (e.kind === "chess_bishop_boss") {
            const orbitA = nowSec * 1.4;
            e.x += (nx * 0.6 + Math.cos(orbitA) * 0.7) * 96 * edt;
            e.y += (ny * 0.6 + Math.sin(orbitA) * 0.7) * 96 * edt;
            if (e.heavyWindup > 0) {
                if (!e.windupTelegraphed) {
                    e.windupTelegraphed = true;
                    g.r2d.spawnRing(e.x, e.y, "#e5c158", 58);
                    g.audio.playSfx("enemy_chess_heavy");
                }
                e.heavyWindup -= edt;
                if (e.heavyWindup <= 0) {
                    e.windupTelegraphed = false;
                    e.actionTimer = (e.actionTimer || 0) + 1;
                    e.fireTimer = 1.25;
                    const rot = (Math.floor(e.actionTimer) % 2) * (Math.PI / 4);
                    g.r2d.spawnRing(e.x, e.y, "#e5c158", 52);
                    for (let k = 0; k < 8; k++) {
                        const a = (Math.PI * 2 * k) / 8 + rot;
                        const diag = k % 2 === 1;
                        shoot(e.x, e.y, Math.cos(a) * (diag ? 265 : 215), Math.sin(a) * (diag ? 265 : 215), diag, diag ? 2 : 1);
                    }
                }
            } else if (e.hasLOS) {
                e.fireTimer -= edt;
                if (e.fireTimer <= 0) {
                    e.heavyWindup = 0.42;
                    e.windupTelegraphed = true;
                    g.r2d.spawnRing(e.x, e.y, "#e5c158", 58);
                    g.audio.playSfx("enemy_chess_heavy");
                }
            }
        } else if (e.kind === "chess_miniboss") {
            if (e.heavyWindup > 0) {
                if (!e.windupTelegraphed) {
                    e.windupTelegraphed = true;
                    g.r2d.spawnRing(e.x, e.y, "#ff3b4e", 68);
                    g.audio.playSfx("enemy_chess_heavy");
                }
                e.heavyWindup -= edt;
                if (e.heavyWindup <= 0) {
                    e.windupTelegraphed = false;
                    e.fireTimer = 1.85;
                    g.r2d.addShake(5);
                    g.r2d.spawnRing(e.x, e.y, "#ff3b4e", 68);
                    for (let k = 0; k < 8; k++) {
                        const a = (Math.PI * 2 * k) / 8;
                        const isHeavy = (k % 2 === 0);
                        shoot(e.x, e.y, Math.cos(a) * (isHeavy ? 255 : 225), Math.sin(a) * (isHeavy ? 255 : 225), isHeavy, isHeavy ? 2 : 1);
                    }
                }
            } else {
                e.x += nx * 64 * edt; e.y += ny * 64 * edt;
                if (e.hasLOS) {
                    e.fireTimer -= edt;
                    if (e.fireTimer <= 0) {
                        e.actionTimer = (e.actionTimer || 0) + 1;
                        if (Math.floor(e.actionTimer) % 2 === 0) {
                            e.heavyWindup = 0.58;
                            e.windupTelegraphed = true;
                            g.r2d.spawnRing(e.x, e.y, "#ff3b4e", 68);
                            g.audio.playSfx("enemy_chess_heavy");
                        } else {
                            e.fireTimer = 1.4;
                            for (let k = -1; k <= 1; k++) {
                                const a = Math.atan2(ny, nx) + k * 0.25;
                                shoot(e.x, e.y, Math.cos(a) * 245, Math.sin(a) * 245, false, 1);
                            }
                        }
                    }
                }
            }
        } else if (e.kind === "aphyl") {
            const hpPct = e.hp / Math.max(1, e.maxHp);
            if (e.secretTruth) {
                if (e.secretPhase === 0 && hpPct <= 0.78) {
                    e.secretPhase = 1;
                    e.bossTitle = "SAPHYNIEL // MURO DE PANTALLAS"; e.displayName = e.bossTitle;
                    g.bullets = [];
                    g.r2d.addFlash(0.35, "255, 255, 255"); g.r2d.addChroma(9);
                    g.audio.playSfx("seal");
                    g.audio.playSpecialTrack("assets/audio/bgm/boss-music-fase1.mp3", 0.52);
                    g.ui.showVN(getSecretRevealDialogue(), "LA ANTENA // EL REFUGIO INVERTIDO", null, { inPerson: true });
                    return;
                }
                if (e.secretPhase === 1 && hpPct <= 0.45) {
                    e.secretPhase = 2;
                    e.bossTitle = "SAPHYNIEL // LA VOZ ROTA"; e.displayName = e.bossTitle;
                    g.r2d.addShake(11); g.r2d.addChroma(8);
                    g.audio.playSfx("alarm");
                    g.audio.playSpecialTrack("assets/audio/bgm/boss-music-fase2.mp3", 0.55);
                    g.ui.toast("FASE 2 // LA VOZ ROTA");
                    g.ui.showVN([SAPHY_FINALE_PHASE_LINES.p2], "LA ANTENA // LA VOZ ROTA", null, { inPerson: true });
                } else if (e.secretPhase === 2 && hpPct <= 0.20) {
                    e.secretPhase = 3;
                    e.bossTitle = "SAPHYNIEL // SIN SELLOS"; e.displayName = e.bossTitle;
                    g.r2d.addShake(13); g.r2d.addFlash(0.28, "255, 52, 68");
                    g.audio.playSfx("thunder");
                    g.audio.playSpecialTrack("assets/audio/bgm/boss-music-fase3.mp3", 0.58);
                    g.ui.toast("FASE FINAL // SIN SELLOS");
                    g.ui.showVN([SAPHY_FINALE_PHASE_LINES.p3], "LA ANTENA // SIN SELLOS", null, { inPerson: true });
                }
            }
            const ph = e.secretPhase || 0;
            e.x = Math.sin(nowSec * (0.9 + ph * 0.22)) * 235;
            e.y = -105 + Math.cos(nowSec * (0.7 + ph * 0.2)) * 68;
            e.fireTimer -= edt;
            if (e.fireTimer <= 0) {
                e.fireTimer = Math.max(0.68, 1.15 - ph * 0.14);
                const count = 10 + ph * 2;
                for (let k = 0; k < count; k++) {
                    const a = (Math.PI * 2 * k) / count + nowSec * (1 + ph * 0.35);
                    const spd = 235 + ph * 22;
                    shoot(e.x, e.y, Math.cos(a) * spd, Math.sin(a) * spd, k % 2 === 0, (ph >= 2 && k % 3 === 0) ? 2 : 1);
                }
            }
        } else {
            const spd = e.kind === "miniboss" ? 72 : 84;
            e.x += nx * spd * edt; e.y += ny * spd * edt;
            if (e.hasLOS) {
                e.fireTimer -= edt;
                if (e.fireTimer <= 0) {
                    if (e.kind === "miniboss") {
                        e.fireTimer = 1.45;
                        for (let k = -2; k <= 2; k++) {
                            const a = Math.atan2(ny, nx) + k * 0.24;
                            shoot(e.x, e.y, Math.cos(a) * 240, Math.sin(a) * 240, true, k === 0 ? 2 : 1);
                        }
                    } else {
                        e.fireTimer = 2.05;
                        shoot(e.x, e.y, nx * 228, ny * 228, false, 1);
                    }
                }
            }
        }

        if (e.kind !== "aphyl" && e.kind !== "chess_boss" && !isPrincessPart && (e.jumpOffset || 0) < 12) {
            const prevX = e.x, prevY = e.y;
            g.voxelMap.resolveCircleCollision(e, e.radius);
            if (e.statuses) checkEnemyWallSlam(g, e, prevX, prevY, onProcDmg);
        }
        if (e.isAlly) {
            // Allied melee units damage hostile enemies on contact (NEVER harm the player!)
            if ((e.jumpOffset || 0) < 14 && (e.allyContactCd || 0) <= 0) {
                for (const h of g.enemies) {
                    if (h.isAlly || h.hp <= 0 || h.invuln || (h.jumpOffset || 0) >= 14) continue;
                    if (Math.hypot(h.x - e.x, h.y - e.y) < e.radius + h.radius + 4) {
                        const hitDmg = Math.round((e.dashTimer > 0 ? 34 : 22) * (g.run?.allyDamageMult || 1) * (g.run?.damageMult || 1));
                        g.damageEnemy(h, hitDmg, e.dashTimer > 0, nx, ny);
                        e.allyContactCd = 0.55;
                        break;
                    }
                }
            }
        } else if (!e.invuln && !isPrincessPart && (e.jumpOffset || 0) < 14 && Math.hypot(e.x - g.ship.x, e.y - g.ship.y) < e.radius + 11) {
            const cDmg = (e.kind === "chess_boss" && e.aiState === "execute") ? 2 : 1;
            g.damagePlayer(e.bossTitle || e.displayName || "Enemigo", cDmg);
        }
    }
}
