// Enemy AI Behaviors (Floor 1 Chess Bestiary, Bunker Entities, Chess Boss & Secret Route Aphyl/Saphyniel)

import { getSecretRevealDialogue } from "../dialogue/endings.js";

export function promoteChessBoss(g, b) {
    const forms = ["rook", "knight", "bishop", "queen"];
    const names = { rook: "TORRE", knight: "CABALLO", bishop: "ALFIL", queen: "REINA" };
    const next = forms[(Math.random() * forms.length) | 0];
    b.piece = next;
    b.promoted = true;
    b.jumpOffset = 0;
    b.bossTitle = `${names[next]} CORONADA // ZONA ${g.roomState.floor}`;
    b.displayName = b.bossTitle;

    g.audio.playSfx("seal");
    g.r2d.addShake(10);
    g.r2d.addFlash(0.24);
    g.r2d.spawnRing(b.x, b.y, "#e5c158", 120);
    g.r2d.spawnParticles(b.x, b.y, "#e5c158", 18, 250);
    g.ui.toast(`CORONACIÓN: ${names[next]}`);
}

export function updateChessBoss(g, b, dt, nx, ny) {
    if (!b.promoted) {
        b.y += 66 * dt; b.x += nx * 36 * dt;
        b.stateTimer -= dt;
        if (b.stateTimer <= 0) {
            b.stateTimer = 1.4;
            g.spawnEnemyBullet(b.x, b.y, nx * 230, ny * 230, false);
            g.spawnEnemyBullet(b.x, b.y, (nx - 0.32) * 215, ny * 215, false);
            g.spawnEnemyBullet(b.x, b.y, (nx + 0.32) * 215, ny * 215, false);
        }
        if (b.y >= g.arenaH - 65 || b.hp < b.maxHp * 0.82) promoteChessBoss(g, b);
        return;
    }

    b.morphTimer -= dt;
    if (b.morphTimer <= 0) { b.morphTimer = 7.5; promoteChessBoss(g, b); }
    b.stateTimer -= dt;
    if (b.piece === "rook") {
        if (b.stateTimer <= 0) {
            b.stateTimer = 1.85;
            if (Math.abs(g.ship.x - b.x) > Math.abs(g.ship.y - b.y)) { b.vx = Math.sign(g.ship.x - b.x) * 440; b.vy = 0; }
            else { b.vy = Math.sign(g.ship.y - b.y) * 440; b.vx = 0; }
            [0, Math.PI / 2, Math.PI, Math.PI * 1.5].forEach((a) => g.spawnEnemyBullet(b.x, b.y, Math.cos(a) * 235, Math.sin(a) * 235, true, 2));
        }
        b.x += b.vx * dt; b.y += b.vy * dt;
        b.vx *= Math.pow(0.18, dt); b.vy *= Math.pow(0.18, dt);
    } else if (b.piece === "knight") {
        b.jumpOffset = Math.max(0, Math.sin(Math.max(0, b.stateTimer) * Math.PI) * 56);
        b.x += nx * 125 * dt; b.y += ny * 125 * dt;
        if (b.stateTimer <= 0) {
            b.stateTimer = 1.95;
            g.r2d.addShake(7);
            g.r2d.spawnRing(b.x, b.y, "#ff3b4e", 105);
            for (let k = 0; k < 8; k++) {
                const a = (Math.PI * 2 * k) / 8;
                g.spawnEnemyBullet(b.x, b.y, Math.cos(a) * 230, Math.sin(a) * 230, false, 1);
            }
        }
    } else if (b.piece === "bishop") {
        b.x += nx * 68 * dt; b.y += ny * 68 * dt;
        if (b.stateTimer <= 0) {
            b.stateTimer = 1.3;
            [0.785, 2.356, 3.927, 5.498].forEach((a) => g.spawnEnemyBullet(b.x, b.y, Math.cos(a) * 265, Math.sin(a) * 265, true, 1));
        }
    } else {
        b.x += nx * 92 * dt; b.y += ny * 92 * dt;
        if (b.stateTimer <= 0) {
            b.stateTimer = 1.2;
            for (let k = 0; k < 8; k++) {
                const a = (Math.PI * 2 * k) / 8 + b.morphTimer;
                g.spawnEnemyBullet(b.x, b.y, Math.cos(a) * 255, Math.sin(a) * 255, k % 2 === 0, k % 2 === 0 ? 2 : 1);
            }
        }
    }
}

export function updateEnemies(g, dt, nowSec) {
    const espr = Math.exp(-14 * dt);
    const kbdamp = Math.exp(-11 * dt);
    const chronoActive = (g.chronoTimer || 0) > 0;
    // Active Sonic Flare attracts non-boss enemy targeting!
    const activeFlare = g.activeFlares?.length ? g.activeFlares[g.activeFlares.length - 1] : null;

    for (const e of g.enemies) {
        const edt = chronoActive ? dt * (e.bossTitle ? 0.52 : 0.26) : dt;
        if (e.hitFlash > 0) e.hitFlash -= dt;
        e.squashX = 1 + ((e.squashX || 1) - 1) * espr;
        e.squashY = 1 + ((e.squashY || 1) - 1) * espr;
        if (e.kbX || e.kbY) {
            e.x += (e.kbX || 0) * edt; e.y += (e.kbY || 0) * edt;
            e.kbX = (e.kbX || 0) * kbdamp; e.kbY = (e.kbY || 0) * kbdamp;
        }
        if ((e.stunTimer || 0) > 0) {
            e.stunTimer = Math.max(0, e.stunTimer - dt);
            if (e.kind !== "aphyl" && (e.jumpOffset || 0) < 12) g.voxelMap.resolveCircleCollision(e, e.radius);
            continue;
        }

        if ((e.allyContactCd || 0) > 0) e.allyContactCd = Math.max(0, e.allyContactCd - dt);

        // Allies target the nearest HOSTILE enemy (never the player!); Hostiles target active flare or player ship!
        let targetX = (activeFlare && !e.bossTitle) ? activeFlare.x : g.ship.x;
        let targetY = (activeFlare && !e.bossTitle) ? activeFlare.y : g.ship.y;
        let hasCombatTarget = true;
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
                g.spawnEnemyBullet(sx, sy, vx, vy, big, dmgUnits);
            }
        };

        const dx = targetX - e.x, dy = targetY - e.y;
        const dist = Math.hypot(dx, dy) || 1;
        const nx = dx / dist, ny = dy / dist;
        e.aimX = nx; e.aimY = ny;

        if (e.kind === "chess_boss") {
            updateChessBoss(g, e, edt, nx, ny);
        } else if (e.kind === "chess_pawn") {
            if (e.dashTimer > 0) {
                e.dashTimer -= edt;
                e.x += e.chargeDx * 475 * edt; e.y += e.chargeDy * 475 * edt;
            } else if (e.telegraph > 0) {
                e.telegraph -= edt;
                if (e.telegraph <= 0) {
                    e.dashTimer = 0.36; e.squashX = 0.78; e.squashY = 1.32;
                    g.audio.beep(420, 0.06, "sawtooth", 0.028);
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
                    g.audio.beep(190, 0.09, "sawtooth", 0.035);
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
                    g.audio.beep(520, 0.06, "triangle", 0.03);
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
            if (e.hasLOS) {
                e.fireTimer -= edt;
                if (e.fireTimer <= 0) {
                    e.actionTimer = (e.actionTimer || 0) + 1;
                    e.fireTimer = 1.25;
                    const rot = (Math.floor(e.actionTimer) % 2) * (Math.PI / 4);
                    g.r2d.spawnRing(e.x, e.y, "#e5c158", 52);
                    for (let k = 0; k < 8; k++) {
                        const a = (Math.PI * 2 * k) / 8 + rot;
                        const diag = k % 2 === 1;
                        g.spawnEnemyBullet(e.x, e.y, Math.cos(a) * (diag ? 265 : 215), Math.sin(a) * (diag ? 265 : 215), diag, diag ? 2 : 1);
                    }
                }
            }
        } else if (e.kind === "chess_miniboss") {
            if (e.heavyWindup > 0) {
                e.heavyWindup -= edt;
                if (e.heavyWindup <= 0) {
                    e.fireTimer = 1.85;
                    g.r2d.addShake(5);
                    g.r2d.spawnRing(e.x, e.y, "#ff3b4e", 68);
                    g.audio.beep(175, 0.11, "sawtooth", 0.04);
                    for (let k = 0; k < 8; k++) {
                        const a = (Math.PI * 2 * k) / 8;
                        const isHeavy = (k % 2 === 0);
                        g.spawnEnemyBullet(e.x, e.y, Math.cos(a) * (isHeavy ? 255 : 225), Math.sin(a) * (isHeavy ? 255 : 225), isHeavy, isHeavy ? 2 : 1);
                    }
                }
            } else {
                e.x += nx * 64 * edt; e.y += ny * 64 * edt;
                if (e.hasLOS) {
                    e.fireTimer -= edt;
                    if (e.fireTimer <= 0) {
                        e.actionTimer = (e.actionTimer || 0) + 1;
                        if (Math.floor(e.actionTimer) % 2 === 0) e.heavyWindup = 0.58;
                        else {
                            e.fireTimer = 1.4;
                            for (let k = -1; k <= 1; k++) {
                                const a = Math.atan2(ny, nx) + k * 0.25;
                                g.spawnEnemyBullet(e.x, e.y, Math.cos(a) * 245, Math.sin(a) * 245, false, 1);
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
                    e.bossTitle = "SAPHYNIEL // CADENAS ROTAS"; e.displayName = e.bossTitle;
                    g.bullets = [];
                    g.r2d.addFlash(0.35, "255, 255, 255"); g.r2d.addChroma(9);
                    g.audio.playSfx("seal");
                    g.audio.playSpecialTrack("assets/audio/bgm/boss-music-fase1.mp3", 0.52);
                    g.ui.showVN(getSecretRevealDialogue(), "VERDAD REVELADA // FASE 1", null, { inPerson: true });
                    return;
                }
                if (e.secretPhase === 1 && hpPct <= 0.45) {
                    e.secretPhase = 2;
                    e.bossTitle = "SAPHYNIEL // TORMENTA LUNAR"; e.displayName = e.bossTitle;
                    g.r2d.addShake(11); g.r2d.addChroma(8);
                    g.audio.playSfx("alarm");
                    g.audio.playSpecialTrack("assets/audio/bgm/boss-music-fase2.mp3", 0.55);
                    g.ui.toast("FASE 2 // CADENAS DESATADAS");
                } else if (e.secretPhase === 2 && hpPct <= 0.20) {
                    e.secretPhase = 3;
                    e.bossTitle = "SAPHYNIEL // ÚLTIMO LATIDO"; e.displayName = e.bossTitle;
                    g.r2d.addShake(13); g.r2d.addFlash(0.28, "255, 52, 68");
                    g.audio.playSfx("thunder");
                    g.audio.playSpecialTrack("assets/audio/bgm/boss-music-fase3.mp3", 0.58);
                    g.ui.toast("FASE FINAL // ÚLTIMO LATIDO");
                }
            }
            const ph = e.secretPhase || 0;
            e.x = Math.sin(nowSec * (0.9 + ph * 0.22)) * 235;
            e.y = -105 + Math.cos(nowSec * (0.7 + ph * 0.2)) * 68;
            e.fireTimer -= dt;
            if (e.fireTimer <= 0) {
                e.fireTimer = Math.max(0.68, 1.15 - ph * 0.14);
                const count = 10 + ph * 2;
                for (let k = 0; k < count; k++) {
                    const a = (Math.PI * 2 * k) / count + nowSec * (1 + ph * 0.35);
                    const spd = 235 + ph * 22;
                    g.spawnEnemyBullet(e.x, e.y, Math.cos(a) * spd, Math.sin(a) * spd, k % 2 === 0, (ph >= 2 && k % 3 === 0) ? 2 : 1);
                }
            }
        } else {
            const spd = (e.kind === "charger" ? 132 : (e.kind === "miniboss" ? 72 : 84));
            if (e.kind !== "turret") { e.x += nx * spd * dt; e.y += ny * spd * dt; }
            if (e.hasLOS) {
                e.fireTimer -= dt;
                if (e.fireTimer <= 0) {
                    if (e.kind === "miniboss") {
                        e.fireTimer = 1.45;
                        for (let k = -2; k <= 2; k++) {
                            const a = Math.atan2(ny, nx) + k * 0.24;
                            g.spawnEnemyBullet(e.x, e.y, Math.cos(a) * 240, Math.sin(a) * 240, true, k === 0 ? 2 : 1);
                        }
                    } else if (e.kind === "turret") {
                        e.fireTimer = 1.8;
                        for (let k = 0; k < 4; k++) {
                            const a = (Math.PI / 2) * k + nowSec * 0.5;
                            shoot(e.x, e.y, Math.cos(a) * 210, Math.sin(a) * 210, false, 1);
                        }
                    } else {
                        e.fireTimer = 2.05;
                        shoot(e.x, e.y, nx * 228, ny * 228, false, 1);
                    }
                }
            }
        }

        if (e.kind !== "aphyl" && (e.jumpOffset || 0) < 12) g.voxelMap.resolveCircleCollision(e, e.radius);
        if (e.isAlly) {
            // Allied melee units damage hostile enemies on contact (NEVER harm the player!)
            if ((e.jumpOffset || 0) < 14 && (e.allyContactCd || 0) <= 0) {
                for (const h of g.enemies) {
                    if (h.isAlly || h.hp <= 0 || (h.jumpOffset || 0) >= 14) continue;
                    if (Math.hypot(h.x - e.x, h.y - e.y) < e.radius + h.radius + 4) {
                        const hitDmg = Math.round((e.dashTimer > 0 ? 34 : 22) * (g.run?.allyDamageMult || 1) * (g.run?.damageMult || 1));
                        g.damageEnemy(h, hitDmg, e.dashTimer > 0, nx, ny);
                        e.allyContactCd = 0.55;
                        break;
                    }
                }
            }
        } else if ((e.jumpOffset || 0) < 14 && Math.hypot(e.x - g.ship.x, e.y - g.ship.y) < e.radius + 11) {
            g.damagePlayer(e.bossTitle || e.displayName || "Enemigo", 1);
        }
    }
}
