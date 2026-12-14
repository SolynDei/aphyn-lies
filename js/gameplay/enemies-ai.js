// Enemy AI Behaviors (Floor 1 Chess Bestiary, Bunker Entities, Chess Boss & Secret Route Aphyl/Saphyniel)

import { getSecretRevealDialogue } from "../dialogue/endings.js";

export function promoteChessBoss(g, b) {
    const forms = ["rook", "knight", "bishop", "queen"];
    const names = { rook: "TORRE", knight: "CABALLO", bishop: "ALFIL", queen: "REINA" };
    const next = forms[(Math.random() * forms.length) | 0];
    b.piece = next;
    b.promoted = true;
    b.jumpOffset = 0;
    b.bossTitle = `${names[next]} CORONADA // PISO ${g.roomState.floor}`;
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

    for (const e of g.enemies) {
        if (e.hitFlash > 0) e.hitFlash -= dt;
        e.squashX = 1 + ((e.squashX || 1) - 1) * espr;
        e.squashY = 1 + ((e.squashY || 1) - 1) * espr;
        if (e.kbX || e.kbY) {
            e.x += (e.kbX || 0) * dt; e.y += (e.kbY || 0) * dt;
            e.kbX = (e.kbX || 0) * kbdamp; e.kbY = (e.kbY || 0) * kbdamp;
        }
        const dx = g.ship.x - e.x, dy = g.ship.y - e.y;
        const dist = Math.hypot(dx, dy) || 1;
        const nx = dx / dist, ny = dy / dist;
        e.aimX = nx; e.aimY = ny;

        if (e.kind === "chess_boss") {
            updateChessBoss(g, e, dt, nx, ny);
        } else if (e.kind === "chess_pawn") {
            if (e.dashTimer > 0) {
                e.dashTimer -= dt;
                e.x += e.chargeDx * 475 * dt; e.y += e.chargeDy * 475 * dt;
            } else if (e.telegraph > 0) {
                e.telegraph -= dt;
                if (e.telegraph <= 0) {
                    e.dashTimer = 0.36; e.squashX = 0.78; e.squashY = 1.32;
                    g.audio.beep(420, 0.06, "sawtooth", 0.028);
                }
            } else {
                e.x += nx * 116 * dt; e.y += ny * 116 * dt;
                e.actionTimer -= dt;
                if (e.hasLOS && dist < 325 && e.actionTimer <= 0) {
                    e.telegraph = 0.42; e.actionTimer = 1.9 + Math.random() * 0.6;
                    e.chargeDx = nx; e.chargeDy = ny;
                }
            }
        } else if (e.kind === "chess_bishop") {
            const diagX = Math.sign(dx) || 1, diagY = Math.sign(dy) || 1;
            const keepDist = dist < 175 ? -0.45 : (dist > 290 ? 0.75 : 0.2);
            e.x += (diagX * keepDist - diagY * 0.55) * 94 * dt;
            e.y += (diagY * keepDist + diagX * 0.55) * 94 * dt;
            if (e.hasLOS) {
                e.fireTimer -= dt;
                if (e.fireTimer <= 0) {
                    e.fireTimer = 1.75;
                    [0.785, 2.356, 3.927, 5.498].forEach((a) => g.spawnEnemyBullet(e.x, e.y, Math.cos(a) * 255, Math.sin(a) * 255, false, 1));
                }
            }
        } else if (e.kind === "chess_rook") {
            if (e.heavyWindup > 0) {
                e.heavyWindup -= dt;
                if (e.heavyWindup <= 0) {
                    e.fireTimer = 2.45;
                    g.r2d.spawnRing(e.x, e.y, "#e84858", 44);
                    g.audio.beep(190, 0.09, "sawtooth", 0.035);
                    [0, Math.PI / 2, Math.PI, Math.PI * 1.5].forEach((a) => g.spawnEnemyBullet(e.x, e.y, Math.cos(a) * 250, Math.sin(a) * 250, true, 2));
                }
            } else {
                if (Math.abs(dx) > Math.abs(dy)) e.x += Math.sign(dx) * 66 * dt;
                else e.y += Math.sign(dy) * 66 * dt;
                if (e.hasLOS) {
                    e.fireTimer -= dt;
                    if (e.fireTimer <= 0) e.heavyWindup = 0.55;
                }
            }
        } else if (e.kind === "chess_knight") {
            if (e.jumpTimer > 0) {
                e.jumpTimer -= dt;
                const u = 1 - Math.max(0, e.jumpTimer) / e.jumpDuration;
                e.x = e.startX + (e.landX - e.startX) * u;
                e.y = e.startY + (e.landY - e.startY) * u;
                e.jumpOffset = Math.sin(u * Math.PI) * 66;
                if (e.jumpTimer <= 0) {
                    e.jumpOffset = 0; e.squashX = 1.38; e.squashY = 0.68;
                    g.r2d.addShake(6);
                    g.r2d.spawnRing(e.x, e.y, "#ff3b4e", 64);
                    g.r2d.spawnParticles(e.x, e.y, "#d8b458", 12, 180);
                    g.audio.playSfx("boom");
                    if (Math.hypot(g.ship.x - e.x, g.ship.y - e.y) < 56 && g.ship.shieldTimer <= 0) {
                        g.damagePlayer("Pisotón de Caballo", 2);
                    }
                    [0.785, 2.356, 3.927, 5.498].forEach((a) => g.spawnEnemyBullet(e.x, e.y, Math.cos(a) * 195, Math.sin(a) * 195, false, 1));
                }
            } else if (e.telegraph > 0) {
                e.telegraph -= dt;
                if (e.telegraph <= 0) {
                    e.startX = e.x; e.startY = e.y;
                    const leapD = Math.min(230, dist + 28);
                    const targetSpot = g.voxelMap.findNearestClearSpot(e.x + nx * leapD, e.y + ny * leapD, 22);
                    e.landX = targetSpot.x; e.landY = targetSpot.y;
                    e.jumpDuration = 0.62; e.jumpTimer = e.jumpDuration;
                    g.audio.beep(520, 0.06, "triangle", 0.03);
                }
            } else {
                e.x += nx * 74 * dt; e.y += ny * 74 * dt;
                e.actionTimer -= dt;
                if (e.hasLOS && dist < 390 && e.actionTimer <= 0) {
                    e.telegraph = 0.38; e.actionTimer = 2.35 + Math.random() * 0.6;
                }
            }
        } else if (e.kind === "chess_miniboss") {
            if (e.heavyWindup > 0) {
                e.heavyWindup -= dt;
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
                e.x += nx * 64 * dt; e.y += ny * 64 * dt;
                if (e.hasLOS) {
                    e.fireTimer -= dt;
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
                            g.spawnEnemyBullet(e.x, e.y, Math.cos(a) * 210, Math.sin(a) * 210, false, 1);
                        }
                    } else {
                        e.fireTimer = 2.05;
                        g.spawnEnemyBullet(e.x, e.y, nx * 228, ny * 228, false, 1);
                    }
                }
            }
        }

        if (e.kind !== "aphyl" && (e.jumpOffset || 0) < 12) g.voxelMap.resolveCircleCollision(e, e.radius);
        if ((e.jumpOffset || 0) < 14 && Math.hypot(e.x - g.ship.x, e.y - g.ship.y) < e.radius + 11) {
            g.damagePlayer(e.bossTitle || e.displayName || "Enemigo", 1);
        }
    }
}
