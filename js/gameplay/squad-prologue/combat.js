// Squad Prologue — Combat, Interactive Tutorial, Ally Role AI & Warp Transit Logic
// 100% DOM-free. Operates cleanly on a SquadPrologue instance (`sq`).

import {
    VIEW_W, VIEW_H, ARENA_BOUNDS, SQUAD_TUNING, SCROLL_SPEEDS,
    SECTOR_CONFIG, SONG_CUES, CLOCK_TARGETS, SQUAD_FORMATION, PALETTE
} from "./config.js";

export function spawnTrainingDrone(sq) {
    sq.enemies = [{
        kind: "pilot_pod", role: "training", isTraining: true,
        x: 780, y: 360, vx: 0, vy: 0, faceAng: Math.PI,
        squashX: 1, squashY: 1, hp: 36, maxHp: 36, hitFlash: 0,
        actionCd: 99, telegraph: 0, lungeTimer: 0, lookAtBunker: false, seed: 0.4
    }];
    sq._spawnRing(780, 360, PALETTE.cyan, 62);
}

export function spawnWave(sq, sectorNum, waveIdx) {
    const wDef = SECTOR_CONFIG[sectorNum]?.waves?.[waveIdx];
    if (!wDef) return;
    const count = wDef.count || 4;
    const mix = wDef.roleMix || ["patrol"];
    sq.enemies = Array.from({ length: count }, (_, i) => {
        const role = mix[i % mix.length];
        const col = i % 2;
        const row = Math.floor(i / 2);
        const totalRows = Math.ceil(count / 2);
        const ySpan = ARENA_BOUNDS.maxY - ARENA_BOUNDS.minY - 64;
        return {
            kind: "pilot_pod", role, isTraining: false,
            x: 860 + col * 160 + (Math.random() - 0.5) * 44,
            y: ARENA_BOUNDS.minY + 34 + ((row + 0.5) / Math.max(1, totalRows)) * ySpan + (Math.random() - 0.5) * 26,
            vx: 0, vy: 0, faceAng: Math.PI,
            squashX: 1, squashY: 1, hp: wDef.hp || 40, maxHp: wDef.hp || 40, hitFlash: 0,
            actionCd: 1.4 + Math.random() * 1.4, telegraph: 0, lungeTimer: 0,
            lungeVx: 0, lungeVy: 0, lookAtBunker: false,
            seed: i * 1.9 + sectorNum * 3.1 + waveIdx * 2.3
        };
    });
    sq._spawnRing(940, 360, PALETTE.fault, 80);
}

export function updateSquadAimLock(sq, aimActive, aimViewX, aimViewY) {
    if (!aimActive || !Number.isFinite(aimViewX) || !Number.isFinite(aimViewY) || !sq.enemies?.length) {
        sq.lockedEnemy = null;
        return null;
    }
    if (sq.lockedEnemy) {
        const alive = sq.enemies.includes(sq.lockedEnemy) && sq.lockedEnemy.hp > 0;
        const d = alive ? Math.hypot(sq.lockedEnemy.x - aimViewX, sq.lockedEnemy.y - aimViewY) : Infinity;
        if (!alive || d > 76 + 20 * 0.4) sq.lockedEnemy = null;
    }
    if (!sq.lockedEnemy) {
        let best = null;
        let bestD = Infinity;
        for (const e of sq.enemies) {
            if (!e || e.hp <= 0) continue;
            const d = Math.hypot(e.x - aimViewX, e.y - aimViewY);
            if (d <= 50 + 20 * 0.4 && d < bestD) { bestD = d; best = e; }
        }
        if (best) {
            sq.lockedEnemy = best;
            sq.gameAudio?.beep?.(880, 0.025, "triangle", 0.02);
        }
    }
    return sq.lockedEnemy;
}

export function updatePlayerControls(sq, dt, input, lockedRight = false) {
    const p = sq.player;
    if (!p) return { movedDist: 0, fired: false, dashed: false };
    const prevX = p.x, prevY = p.y;
    const mx = Number(input.moveX) || 0;
    const my = Number(input.moveY) || 0;
    const mLen = Math.hypot(mx, my);
    let dashed = false;
    let fired = false;

    const prevDashCd = sq.dashCooldown;
    sq.dashCooldown = Math.max(0, sq.dashCooldown - dt);
    if (prevDashCd > 0 && sq.dashCooldown <= 0) sq.dashReadyBlinkTimer = 0.56;
    if (input.dashPressed && sq.dashCooldown <= 0 && p.dashTimer <= 0) {
        dashed = true;
        sq.dashCooldown = SQUAD_TUNING.dashCd;
        sq.dashReadyBlinkTimer = 0;
        p.dashTimer = SQUAD_TUNING.dashDur;
        const dLen = mLen > 0.15 ? mLen : 1;
        p.dashDx = mLen > 0.15 ? mx / dLen : 0;
        p.dashDy = mLen > 0.15 ? my / dLen : -1;
        p.scaleX = 1.24; p.scaleY = 0.78;
        sq.audio.playDash();
        sq.onHaptic?.("dash");
        sq._spawnRing(p.x, p.y, PALETTE.cyan, 44);
        sq._spawnShards(p.x, p.y, PALETTE.cyan, 8, 165);
    }

    if (p.dashTimer > 0) {
        p.dashTimer = Math.max(0, p.dashTimer - dt);
        p.x += p.dashDx * SQUAD_TUNING.dashSpeed * dt;
        p.y += p.dashDy * SQUAD_TUNING.dashSpeed * dt;
        if (Math.random() < 0.65) sq._spawnShards(p.x, p.y, PALETTE.cyanSoft, 1, 70);
    } else {
        const blend = 1 - Math.exp(-(mLen > 0.05 ? 24 : 38) * dt);
        const tx = mLen > 0.05 ? (mx / Math.max(1, mLen)) * SQUAD_TUNING.playerSpeed : 0;
        const ty = mLen > 0.05 ? (my / Math.max(1, mLen)) * SQUAD_TUNING.playerSpeed : 0;
        p.vx += (tx - p.vx) * blend;
        p.vy += (ty - p.vy) * blend;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
    }

    p.x = Math.max(ARENA_BOUNDS.minX, Math.min(lockedRight ? 540 : ARENA_BOUNDS.maxX, p.x));
    p.y = Math.max(ARENA_BOUNDS.minY, Math.min(ARENA_BOUNDS.maxY, p.y));

    if (lockedRight) {
        sq.lockedEnemy = null;
        p.angle += (0 - p.angle) * Math.min(1, dt * 10);
    } else {
        const locked = updateSquadAimLock(sq, input.aimActive, input.aimViewX, input.aimViewY);
        if (locked) {
            p.angle = Math.atan2(locked.y - p.y, locked.x - p.x);
        } else if (input.aimActive && Number.isFinite(input.aimViewX) && Number.isFinite(input.aimViewY)) {
            p.angle = Math.atan2(input.aimViewY - p.y, input.aimViewX - p.x);
        } else if (sq.enemies.length > 0) {
            p.angle = Math.atan2(sq.enemies[0].y - p.y, sq.enemies[0].x - p.x);
        }
    }

    sq.fireCooldown = Math.max(0, sq.fireCooldown - dt);
    const allowFire = !lockedRight && sq.tutStep !== "move";
    if (allowFire && input.firing && sq.fireCooldown <= 0) {
        fired = true;
        sq.fireCooldown = SQUAD_TUNING.fireInterval;
        p.scaleX = 0.88; p.scaleY = 1.14;
        sq.bullets.push({
            friendly: true, isPlayer: true, weaponId: "pulse",
            x: p.x + Math.cos(p.angle) * 22, y: p.y + Math.sin(p.angle) * 22,
            vx: Math.cos(p.angle) * SQUAD_TUNING.playerBulletSpeed,
            vy: Math.sin(p.angle) * SQUAD_TUNING.playerBulletSpeed,
            dmg: SQUAD_TUNING.playerBulletDmg, radius: 5, life: 2.0
        });
        sq.audio.playLaser(true);
    }
    return { movedDist: Math.hypot(p.x - prevX, p.y - prevY), fired, dashed };
}

export function updateTutorial(sq, dt, act) {
    if (sq.tutDoneDelay > 0) {
        sq.tutDoneDelay -= dt;
        if (sq.tutDoneDelay <= 0) {
            if (sq.tutStep === "move") {
                sq.tutStep = "fire";
                spawnTrainingDrone(sq);
            } else if (sq.tutStep === "fire") {
                sq.tutStep = "dash";
            } else if (sq.tutStep === "dash") {
                sq.tutStep = "done";
                spawnWave(sq, 1, 0);
            }
        }
        return;
    }
    if (sq.tutStep === "move") {
        sq.tutMoveDist += act.movedDist;
        if (sq.tutMoveDist >= 100) {
            sq.tutDoneDelay = 0.35;
            sq.audio.playRadioOpen(0);
        }
    } else if (sq.tutStep === "fire" && sq.enemies.length === 0) {
        sq.tutDoneDelay = 0.35;
        sq.audio.playRadioOpen(0);
    } else if (sq.tutStep === "dash" && act.dashed) {
        sq.tutDoneDelay = 0.40;
        sq.audio.playRadioOpen(0);
    }
}

export function fireAllyRailgun(sq, shooter, target, dmg = 42) {
    if (!shooter || !target) return;
    const ang = Math.atan2(target.y - shooter.y, target.x - shooter.x);
    shooter.angle = ang;
    shooter.scaleX = 0.84; shooter.scaleY = 1.18;
    const x1 = shooter.x + Math.cos(ang) * 28;
    const y1 = shooter.y + Math.sin(ang) * 28;
    const x2 = x1 + Math.cos(ang) * 1100;
    const y2 = y1 + Math.sin(ang) * 1100;
    sq.railBeams.push({ x1, y1, x2, y2, life: 0.24, maxLife: 0.24 });
    sq.audio.playRailgun();
    sq.shakeAmt = Math.max(sq.shakeAmt, 7.5);
    sq._spawnShards(x1, y1, PALETTE.cyan, 5, 160);

    const dx = Math.cos(ang), dy = Math.sin(ang);
    for (let j = sq.enemies.length - 1; j >= 0; j--) {
        const e = sq.enemies[j];
        const rx = e.x - x1, ry = e.y - y1;
        if (rx * dx + ry * dy < -12) continue;
        if (Math.abs(rx * -dy + ry * dx) <= 26 || e === target) {
            e.hp -= dmg;
            e.hitFlash = 0.12;
            e.squashX = 1.30; e.squashY = 0.72;
            sq._spawnShards(e.x, e.y, PALETTE.cyanSoft, 6, 185);
            if (e.hp <= 0) {
                sq.hitStop = 0.025;
                sq.shakeAmt = Math.max(sq.shakeAmt, 6.4);
                sq.audio.playEnemyPop();
                sq._spawnRing(e.x, e.y, PALETTE.cyan, 66);
                sq._spawnShards(e.x, e.y, PALETTE.faultHi, 12, 210);
                sq.enemies.splice(j, 1);
            }
        }
    }
}

export function updateCombatSector(sq, secNum, dt, input) {
    const cleanupWindow = (secNum === 1 && sq.songT >= 49.5)
        || (secNum === 2 && sq.songT >= 68.8)
        || (secNum === 3 && sq.songT >= 107.0);
    const finishNow = (secNum === 1 && sq.songT >= 51.65)
        || (secNum === 2 && sq.songT >= 71.25)
        || (secNum === 3 && sq.songT >= 109.55);

    if (secNum === 1) {
        sq.clockSec = Math.min(CLOCK_TARGETS.trans12Start - 1, Math.max(sq.clockSec, (sq.songT - 35) * 2.1));
    } else if (secNum === 2) {
        sq.clockSec = Math.min(CLOCK_TARGETS.trans23Start - 1, Math.max(sq.clockSec, CLOCK_TARGETS.sector2Start + (sq.songT - SONG_CUES.sector2Start) * 1.05));
        if (sq.songT >= SONG_CUES.freezeStart && !sq.dronesFrozen) {
            sq.dronesFrozen = true;
            sq.audio.stopCombatAmbience();
            sq.bullets = [];
        }
        const inBeat = (sq.songT >= 63.8 && sq.songT <= 64.4) || (sq.songT >= 67.8 && sq.songT <= 68.4) || (sq.songT >= 70.4 && sq.songT <= 71.3);
        sq.s2BeaconBurst = inBeat ? 0.65 : Math.max(0, sq.s2BeaconBurst - dt * 2.5);
    } else {
        if (sq.songT >= SONG_CUES.climaxDronesFreeze && !sq.dronesFrozen) {
            sq.dronesFrozen = true;
            sq.bullets = [];
        }
        if (sq.songT >= SONG_CUES.climaxRadioAt) {
            const frac = Math.min(1, (sq.songT - SONG_CUES.climaxRadioAt) / Math.max(0.5, SONG_CUES.prePemSilence - SONG_CUES.climaxRadioAt));
            sq.clockSec = CLOCK_TARGETS.finalCountdown + frac * 3.9;
            const secInt = Math.floor(sq.clockSec);
            if (secInt !== sq.lastTickInt && secInt < CLOCK_TARGETS.freezeAt) {
                sq.lastTickInt = secInt;
                sq.audio.playClockTick(false);
            }
        } else {
            sq.clockSec = Math.min(CLOCK_TARGETS.finalCountdown - 1, CLOCK_TARGETS.sector3Start + (sq.songT - SONG_CUES.sector3Start) * 2.4);
        }
        if (sq.songT >= SONG_CUES.prePemSilence && !sq.prePemTickFired) {
            sq.prePemTickFired = true;
            sq.clockSec = CLOCK_TARGETS.freezeAt;
            sq._dismissActiveLine();
            sq.audio.playClockTick(true);
        }
    }

    const inTraining = secNum === 1 && sq.tutStep !== "done";
    const inVnClimax = secNum === 3 && sq.songT >= SONG_CUES.climaxRadioAt;
    const retreatStart = SONG_CUES.climaxRadioAt + 1.5; // 113.0 s — right as Central shouts "aléjense del Búnker"!
    const inRetreat = secNum === 3 && sq.songT >= retreatStart;
    if (inRetreat) {
        if (!sq.retreatActive) {
            sq.retreatActive = true;
            sq.retreatNorm = 0;
            sq.retreatLaunchFired = true;
            sq.audio.playWarpBoost?.(false);
            sq.shakeAmt = Math.max(sq.shakeAmt, 8.5);
        }
        sq.retreatNorm = Math.min(1, sq.retreatNorm + dt / 1.45);
        // 4x frantic escape speed screaming LEFT away from the Bunker!
        sq.scrollX -= (520 + sq.retreatNorm * 2240) * dt;
        sq.shakeAmt = Math.max(sq.shakeAmt, 1.8 + sq.retreatNorm * 2.2);
    }

    const act = inVnClimax ? { movedDist: 0, fired: false, dashed: false } : updatePlayerControls(sq, dt, input, false);
    if (inRetreat && sq.player) {
        // Smooth 180° whip turn toward LEFT (angle = Math.PI), ZERO teleport from live x/y!
        const dAng = Math.atan2(Math.sin(Math.PI - sq.player.angle), Math.cos(Math.PI - sq.player.angle));
        sq.player.angle += dAng * Math.min(1, dt * 11);
        sq.player.y += Math.sin(sq.nowSec * 9.5 + 1.4) * 14 * dt * sq.retreatNorm;
    }

    if (!inTraining && finishNow && sq.enemies.length > 0) {
        const sniper = sq.squad.find((s) => s.role === "railgun") || sq.squad[0];
        for (const tgt of [...sq.enemies]) {
            if (sq.enemies.includes(tgt)) fireAllyRailgun(sq, sniper, tgt, 999);
        }
    }

    const fireMult = cleanupWindow ? 2.8 : 1.0;
    for (const s of sq.squad) {
        if (s.role === "player") continue;
        if (inRetreat) {
            // Whip 180° LEFT & desperately race behind/around 02 without teleporting!
            const dAng = Math.atan2(Math.sin(Math.PI - s.angle), Math.cos(Math.PI - s.angle));
            s.angle += dAng * Math.min(1, dt * 10);
            s.sniperWindup = 0; s.burstLeft = 0;
            // Subtle natural engine-strain lag so trailing allies drift back toward the Bunker (03 -> 04 -> 01 -> 02!)
            const lagCap = { "03": 920, "04": 710, "01": 520 };
            const lagRate = { "03": 52, "04": 34, "01": 22 };
            s.x = Math.min(lagCap[s.id] || 820, s.x + (lagRate[s.id] || 28) * dt * sq.retreatNorm);
            s.y += Math.sin(sq.nowSec * 8.2 + s.hoverPhase) * 18 * dt * sq.retreatNorm;
            continue;
        }
        const home = SQUAD_FORMATION.find((f) => f.id === s.id);
        if (home) {
            s.x += (home.x + Math.sin(sq.nowSec * 1.1 + s.hoverPhase) * 18 - s.x) * Math.min(1, dt * 3);
            s.y += (home.y + Math.cos(sq.nowSec * 1.4 + s.hoverPhase) * 12 - s.y) * Math.min(1, dt * 3);
        }
        const tgt = sq.enemies[s.role === "railgun" ? Math.max(0, sq.enemies.length - 1) : 0];
        if (inTraining || !tgt) {
            s.sniperWindup = 0; s.burstLeft = 0;
            s.angle += (0 - s.angle) * Math.min(1, dt * 4);
            continue;
        }
        s.angle = Math.atan2(tgt.y - s.y, tgt.x - s.x);

        if (s.role === "railgun") {
            if (s.sniperWindup > 0) {
                s.sniperAng = s.angle;
                s.sniperWindup -= dt * (cleanupWindow ? 2.2 : 1.0);
                if (s.sniperWindup <= 0) {
                    fireAllyRailgun(sq, s, tgt, cleanupWindow ? 90 : 34);
                    s.fireCd = (cleanupWindow ? 0.65 : 2.35) + Math.random() * 0.4;
                }
            } else {
                s.fireCd -= dt * fireMult;
                if (s.fireCd <= 0) {
                    s.sniperTarget = tgt; s.sniperAng = s.angle;
                    s.sniperWindup = cleanupWindow ? 0.28 : 0.62;
                }
            }
        } else if (s.role === "gunner") {
            if (s.burstLeft > 0) {
                s.burstCd -= dt;
                if (s.burstCd <= 0) {
                    s.burstCd = cleanupWindow ? 0.08 : 0.11;
                    s.burstLeft -= 1;
                    const spread = (Math.random() - 0.5) * 0.08;
                    sq.bullets.push({
                        friendly: true, isPlayer: false, weaponId: "pulse",
                        x: s.x + Math.cos(s.angle) * 20, y: s.y + Math.sin(s.angle) * 20,
                        vx: Math.cos(s.angle + spread) * 650, vy: Math.sin(s.angle + spread) * 650,
                        dmg: cleanupWindow ? 18 : 6, radius: 4.5, life: 1.8
                    });
                    sq.audio.playLaser(false);
                }
            } else {
                s.fireCd -= dt * fireMult;
                if (s.fireCd <= 0) {
                    s.burstLeft = cleanupWindow ? 5 : 3; s.burstCd = 0;
                    s.fireCd = cleanupWindow ? 0.55 : 1.55 + Math.random() * 0.4;
                }
            }
        } else {
            s.fireCd -= dt * fireMult;
            if (s.fireCd <= 0) {
                s.fireCd = cleanupWindow ? 0.48 : 1.25 + Math.random() * 0.4;
                for (const off of [-10, 10]) {
                    sq.bullets.push({
                        friendly: true, isPlayer: false, weaponId: "pulse",
                        x: s.x + Math.cos(s.angle) * 20 - Math.sin(s.angle) * off,
                        y: s.y + Math.sin(s.angle) * 20 + Math.cos(s.angle) * off,
                        vx: Math.cos(s.angle) * 580, vy: Math.sin(s.angle) * 580,
                        dmg: cleanupWindow ? 14 : 6, radius: 4.5, life: 1.8
                    });
                }
                sq.audio.playLaser(false);
            }
        }
    }

    const p = sq.player;
    for (let i = sq.enemies.length - 1; i >= 0; i--) {
        const e = sq.enemies[i];
        const spr = Math.exp(-12 * dt);
        e.squashX = 1 + ((e.squashX || 1) - 1) * spr;
        e.squashY = 1 + ((e.squashY || 1) - 1) * spr;
        if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);
        if (e.isTraining) {
            e.y = 360 + Math.sin(sq.nowSec * 1.6) * 42;
            e.faceAng = Math.PI;
            continue;
        }
        e.lookAtBunker = false;
        const dx = (p?.x || 215) - e.x;
        const dy = (p?.y || 360) - e.y;
        const d = Math.hypot(dx, dy) || 1;
        e.faceAng = Math.atan2(dy, dx);

        if (e.role === "lunger") {
            if (e.telegraph > 0) {
                e.telegraph -= dt;
                if (e.telegraph <= 0) {
                    e.lungeTimer = 0.44;
                    e.lungeVx = (dx / d) * 340; e.lungeVy = (dy / d) * 340;
                }
            } else if (e.lungeTimer > 0) {
                e.lungeTimer -= dt;
                e.x += e.lungeVx * dt; e.y += e.lungeVy * dt;
            } else {
                e.x += (dx / d) * 58 * dt; e.y += (dy / d) * 58 * dt;
                e.actionCd -= dt;
                if (e.actionCd <= 0) { e.telegraph = 0.72; e.actionCd = 2.8 + Math.random(); }
            }
        } else {
            const spd = e.role === "erratic" ? 84 : 52;
            const wobble = e.role === "erratic" ? Math.sin(sq.nowSec * 8 + e.seed) * 76 : 0;
            e.x += (dx / d) * spd * dt;
            e.y += ((dy / d) * spd + wobble) * dt;
            e.actionCd -= dt;
            if (e.actionCd <= 0 && d < 760) {
                e.actionCd = e.role === "erratic" ? 2.0 : 2.85;
                sq.bullets.push({
                    friendly: false, big: e.role === "erratic",
                    x: e.x + (dx / d) * 18, y: e.y + (dy / d) * 18,
                    vx: (dx / d) * 245, vy: (dy / d) * 245,
                    dmg: 10, radius: 5.5, life: 3.4
                });
            }
        }
        e.x = Math.max(ARENA_BOUNDS.minX + 18, Math.min(ARENA_BOUNDS.maxX, e.x));
        e.y = Math.max(ARENA_BOUNDS.minY, Math.min(ARENA_BOUNDS.maxY, e.y));
    }

    for (let i = sq.bullets.length - 1; i >= 0; i--) {
        const b = sq.bullets[i];
        b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
        let dead = b.life <= 0 || b.x < -20 || b.x > VIEW_W + 20 || b.y < ARENA_BOUNDS.horizonY - 8 || b.y > VIEW_H + 20;
        if (!dead && b.friendly) {
            for (let j = sq.enemies.length - 1; j >= 0; j--) {
                const e = sq.enemies[j];
                if (Math.hypot(e.x - b.x, e.y - b.y) <= 24) {
                    dead = true; e.hp -= b.dmg; e.hitFlash = 0.08;
                    e.squashX = 1.22; e.squashY = 0.80;
                    sq.audio.playEnemyHit();
                    sq._spawnShards(b.x, b.y, PALETTE.amber, 3, 120);
                    if (e.hp <= 0) {
                        sq.hitStop = 0.028; sq.shakeAmt = Math.max(sq.shakeAmt, 5.2);
                        sq.audio.playEnemyPop();
                        sq._spawnRing(e.x, e.y, e.isTraining ? PALETTE.cyan : PALETTE.faultHi, 58);
                        sq._spawnShards(e.x, e.y, e.isTraining ? PALETTE.cyan : PALETTE.faultHi, 10, 195);
                        sq.enemies.splice(j, 1);
                    }
                    break;
                }
            }
        } else if (!dead && !b.friendly) {
            const shieldUnit = sq.squad.find((s) => s.role === "shield" && !s.powerOff);
            if (shieldUnit && Math.hypot(shieldUnit.x - b.x, shieldUnit.y - b.y) <= 36) {
                dead = true;
                sq._spawnShards(b.x, b.y, PALETTE.cyan, 4, 120);
            } else if (p && p.dashTimer <= 0 && Math.hypot(p.x - b.x, p.y - b.y) <= 18) {
                dead = true; sq.hp = Math.max(20, sq.hp - b.dmg); p.hitFlash = 0.14;
                sq.shakeAmt = Math.max(sq.shakeAmt, 6.2);
                sq.onHaptic?.("hit");
                sq._spawnShards(p.x, p.y, PALETTE.cyan, 6, 145);
            }
        }
        if (dead) sq.bullets.splice(i, 1);
    }

    if (inTraining) { updateTutorial(sq, dt, act); return; }
    if (!cleanupWindow && !sq.dronesFrozen && sq.enemies.length === 0) {
        sq.waveDelay += dt;
        if (sq.waveDelay >= 0.95) {
            sq.waveDelay = 0;
            sq.waveIdx = (sq.waveIdx + 1) % sq.waveMax;
            spawnWave(sq, secNum, sq.waveIdx);
        }
    }
}

export function updateMovingGroundTransition(sq, dt, input) {
    const isSecond = sq.phase === "trans_2_3";
    const cfg = SECTOR_CONFIG[sq.phase];
    const spd = isSecond ? SCROLL_SPEEDS.trans23 : SCROLL_SPEEDS.trans12;
    const u = Math.min(1, sq.phaseT / Math.max(0.5, cfg.duration));

    let speedEnv = 0.72;
    if (!isSecond) {
        if (u < 0.14) {
            speedEnv = Math.pow(u / 0.14, 0.55);
            sq.warpBrakeActive = false;
            if (!sq.warpLaunchFired) {
                sq.warpLaunchFired = true;
                sq.shakeAmt = Math.max(sq.shakeAmt, 11);
                sq.audio.playWarpBoost(false);
                for (const s of sq.squad) {
                    s.scaleX = 1.30; s.scaleY = 0.76;
                    sq._spawnRing(s.x, s.y, PALETTE.cyan, 64);
                    sq._spawnShards(s.x - 20, s.y, "#eefcff", 6, 260);
                }
            }
        } else if (u > 0.80) {
            speedEnv = Math.max(0, 1 - Math.pow((u - 0.80) / 0.20, 0.72));
            sq.warpBrakeActive = true;
            if (!sq.warpBrakeFired) {
                sq.warpBrakeFired = true;
                sq.shakeAmt = Math.max(sq.shakeAmt, 12);
                sq.audio.playWarpBoost(true);
                for (const s of sq.squad) {
                    s.scaleX = 0.80; s.scaleY = 1.24;
                    sq._spawnRing(s.x + 18, s.y, PALETTE.amber, 56);
                    sq._spawnShards(s.x + 22, s.y, PALETTE.amber, 7, 230);
                }
            }
        } else {
            speedEnv = 1;
            sq.warpBrakeActive = false;
            sq.shakeAmt = Math.max(sq.shakeAmt, 2.5 + Math.sin(sq.nowSec * 36) * 0.7);
        }
        sq.warpNorm = speedEnv;
    } else {
        sq.warpNorm = 0.14;
        sq.warpBrakeActive = false;
    }

    sq.scrollX += spd * speedEnv * dt;
    sq.clockSec = isSecond
        ? Math.min(CLOCK_TARGETS.sector3Start, CLOCK_TARGETS.trans23Start + (sq.songT - SONG_CUES.trans23Start) * 0.92)
        : Math.min(CLOCK_TARGETS.sector2Start - 1, CLOCK_TARGETS.trans12Start + (sq.songT - SONG_CUES.trans12Start) * 1.15);

    if (isSecond) {
        sq.squad.forEach((s, idx) => {
            const home = SQUAD_FORMATION[idx];
            if (!home) return;
            s.x += (home.x + Math.sin(sq.nowSec * 0.9 + s.hoverPhase) * 12 - s.x) * Math.min(1, dt * 3);
            s.y += (home.y + Math.cos(sq.nowSec * 1.1 + s.hoverPhase) * 9 - s.y) * Math.min(1, dt * 3);
            s.angle += (0 - s.angle) * Math.min(1, dt * 6);
        });
        return;
    }

    updatePlayerControls(sq, dt, input, true);
    for (const s of sq.squad) {
        if (!s.crashed && Math.random() < 0.85 * speedEnv) {
            sq.particles.push({
                x: s.x - 24, y: s.y + (Math.random() - 0.5) * 20,
                vx: -spd * (0.65 + Math.random() * 0.25) * speedEnv,
                vy: (Math.random() - 0.5) * 34, rot: Math.random() * Math.PI, vRot: 6,
                size: Math.random() > 0.5 ? 5 : 4,
                color: sq.warpBrakeActive ? PALETTE.amber : (Math.random() > 0.45 ? PALETTE.cyanSoft : PALETTE.regolithLight),
                life: 0.24, maxLife: 0.24
            });
        }
        if (s.role === "player") continue;
        const home = SQUAD_FORMATION.find((f) => f.id === s.id);
        if (home) {
            const surgeX = sq.warpBrakeActive ? -14 : 26 * speedEnv;
            s.x += (home.x + surgeX - s.x) * Math.min(1, dt * 6);
            s.y += (home.y + Math.sin(sq.nowSec * 5 + s.hoverPhase) * 4 * speedEnv - s.y) * Math.min(1, dt * 6);
            s.angle += (0 - s.angle) * Math.min(1, dt * 10);
        }
    }
}
