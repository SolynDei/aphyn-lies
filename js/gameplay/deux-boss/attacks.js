// Zona 3 — «Deux / Deux Dei» Mirror & Cosmic Attack Suite + Hazard Updaters
// Phase 1: Mirror bursts, Boomerang Lance, Katana Cross-Dash, Echo Pods, Mortars, Perforating Railgun.
// Phase 2: Clockwork Light Hands, 04:17 Phantom Strikes, Mirage Triangle,
//          Overhead Orbital Debris Monoliths, 6-Lance Mass Return & Spiral Bombardment!
// (Zero attacks or obstacles entering from the right screen edge!)
// 100% DOM-free.

import { DEUX_W, DEUX_H, DEUX_WALL_PAD, DEUX_NORTH_WALL_Y, DEUX_DMG, DEUX_CLASH_CFG } from "./constants.js";
import { hitDeuxCover, breakCoversAlongLaser } from "./arena.js";
import { getDeuxBeatSec, getDeuxBarSec } from "./beat-clock.js";

export function setDeuxRadioLine(d, speaker, text, color = "#9ce6f2", dur = 4.2, audio = null, voiceSrc = null) {
    if (!d) return;
    d.radioLine = { speaker, text, color, t: 0, maxT: dur };
    if (voiceSrc && audio?.playVoiceClip) {
        audio.playVoiceClip(voiceSrc, { volMult: 1.05, fallbackDurSec: dur, radioStatic: false });
    }
}

export function shootDeux(g, x, y, vx, vy, big = false, dmg = DEUX_DMG.bullet, echo = false) {
    if (!Array.isArray(g.bullets)) g.bullets = [];
    g.bullets.push({
        x, y, vx, vy, friendly: false, big, dmg,
        color: echo ? "#b892ff" : (g.deux?.phase === 2 ? "#ffe596" : "#ff6c7c"),
        radius: big ? 8 : 5.5, life: 4.5
    });
}

export function spawnDeuxAfterimage(d, boss, color = "#6ee7ff") {
    if (!d || !boss) return;
    d.afterimages.push({
        x: boss.x, y: boss.y, ang: boss.faceAng || 0,
        life: 0.30, maxLife: 0.30, color
    });
}

export function spawnDeuxLance(g, d, boss, targetX, targetY) {
    const beat = getDeuxBeatSec(d);
    const ang = Math.atan2(targetY - boss.y, targetX - boss.x);
    d.lances.push({
        x: boss.x + Math.cos(ang) * 28,
        y: boss.y + Math.sin(ang) * 28,
        vx: Math.cos(ang) * 660,
        vy: Math.sin(ang) * 660,
        ang,
        state: "out",
        t: 0,
        holdDur: beat * 1.5, // Locks return onto beat grid (~0.606s @ 148.6 BPM)
        hitPlayerOut: false,
        hitPlayerBack: false
    });
    g.audio?.playSfx?.("deux_dash_boom");
}

export function spawnDeuxMassLanceRing(g, d, boss, count = 6) {
    const beat = getDeuxBeatSec(d);
    for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count + (d.actStep * 0.26);
        const px = Math.max(-DEUX_W + 56, Math.min(DEUX_W - 56, Math.cos(a) * (DEUX_W - 92)));
        const py = Math.max(-DEUX_H + 64, Math.min(DEUX_H - 56, Math.sin(a) * (DEUX_H - 72)));
        const outAng = Math.atan2(py - boss.y, px - boss.x);
        d.lances.push({
            x: boss.x + Math.cos(outAng) * 28,
            y: boss.y + Math.sin(outAng) * 28,
            vx: Math.cos(outAng) * 740,
            vy: Math.sin(outAng) * 740,
            ang: outAng,
            state: "out",
            t: 0,
            holdDur: beat * 2, // All 6 pin & snap back together on the beat (~0.807s)
            hitPlayerOut: false,
            hitPlayerBack: false
        });
    }
    g.r2d?.spawnRing?.(boss.x, boss.y, "#ffe596", 150);
    g.audio?.playSfx?.("deux_dash_boom");
}

export function spawnDeuxKatanaDash(g, d, boss, targetX, targetY, isEcho = false) {
    const beat = getDeuxBeatSec(d);
    const minY = d.phase === 2 ? -DEUX_H + 56 : DEUX_NORTH_WALL_Y + 46;
    const dx = targetX - boss.x;
    const dy = targetY - boss.y;
    const ang = Math.atan2(dy, dx);
    const dist = d.phase === 2 ? 480 : 420;
    const x2 = Math.max(-DEUX_W + 64, Math.min(DEUX_W - 64, boss.x + Math.cos(ang) * dist));
    const y2 = Math.max(minY, Math.min(DEUX_H - 64, boss.y + Math.sin(ang) * dist));

    d.katanaLines.push({
        x1: boss.x, y1: boss.y, x2, y2, ang,
        warn: isEcho ? beat : beat * 2, // Slash lands sharply on beat 2/3!
        t: 0,
        state: "warn",
        isEcho,
        hitSlash: false,
        hitExplode: false
    });
    g.audio?.playSfx?.("enemy_sniper_lock");
}

export function spawnDeuxPodPair(g, d, boss) {
    if (d.echoPods.length >= 2) return false;
    const need = 2 - d.echoPods.length;
    for (let i = 0; i < need; i++) {
        const side = i === 0 ? -1 : 1;
        d.echoPods.push({
            x: Math.max(-DEUX_W + 90, Math.min(DEUX_W - 90, boss.x + side * 86)),
            y: Math.max(DEUX_NORTH_WALL_Y + 70, Math.min(DEUX_H - 90, boss.y + 18)),
            orbitSide: side,
            hp: 160, maxHp: 160, radius: 14,
            fireCd: 1.0 + i * 0.45,
            hitFlash: 0
        });
    }
    g.r2d?.spawnRing?.(boss.x, boss.y, "#6ee7ff", 95);
    g.audio?.playSfx?.("deux_pod_boom");
    return true;
}

export function spawnDeuxMortarRing(g, d, cx, cy, count = 5, radius = 140) {
    const beat = getDeuxBeatSec(d);
    const minY = d.phase === 2 ? -DEUX_H + 64 : DEUX_NORTH_WALL_Y + 60;
    for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count + (d.actStep * 0.3);
        const mx = Math.max(-DEUX_W + 76, Math.min(DEUX_W - 76, cx + Math.cos(a) * radius));
        const my = Math.max(minY, Math.min(DEUX_H - 76, cy + Math.sin(a) * radius));
        // Undertale-style rhythmic ripple: each mortar blooms half a beat after the previous!
        d.mortars.push({ x: mx, y: my, r: 58, t: 0, warn: beat * 2 + i * (beat * 0.5), hitDone: false });
    }
    g.audio?.playSfx?.("enemy_mortar_launch");
}

export function spawnDeuxLaser(d, g, pos, warn = 0.8, dur = 1.18, dmg = DEUX_DMG.laser, kind = "h") {
    d.laserSweeps.push({ kind, pos, warn, t: 0, dur, hitDone: false, dmg });
    g.audio?.playSfx?.("enemy_sniper_lock");
}

// === PHASE 2 SIGNATURE ATTACKS ===

export function spawnDeuxClockBeams(g, d, cx, cy, handCount = 2, rotSpeed = null) {
    const beat = getDeuxBeatSec(d);
    const bar = getDeuxBarSec(d);
    // Locked to 90° every 2 bars at 148.7 BPM when caller omits explicit speed!
    const omega = rotSpeed ?? (Math.PI / (bar * 2));
    d.clockBeams = [];
    const baseAng = Math.random() * Math.PI;
    for (let i = 0; i < handCount; i++) {
        d.clockBeams.push({
            cx, cy,
            ang: baseAng + (Math.PI * 2 * i) / handCount,
            rotSpeed: (d.cycleCount % 2 === 0 ? 1 : -1) * omega,
            len: 760,
            warn: beat * 2,
            dur: bar * 3, // Holds cleanly across 3 musical bars!
            t: 0,
            hitCd: 0
        });
    }
    g.audio?.playSfx?.("deux_clock_tick", { alt: false });
    g.audio?.playSfx?.("enemy_sniper_lock");
}

export function spawnDeuxPhantomStrikes(g, d, count = 4) {
    if (!g.ship) return;
    const beat = getDeuxBeatSec(d);
    triggerDeuxSlowRain(g, beat * 4.5);
    const vx = g.ship.vx || 0;
    const vy = g.ship.vy || 0;
    for (let i = 0; i < count; i++) {
        const spreadA = (Math.PI * 2 * i) / count;
        const px = Math.max(-DEUX_W + 70, Math.min(DEUX_W - 70,
            g.ship.x + vx * (0.14 * i) + (i === 0 ? 0 : Math.cos(spreadA) * (88 + i * 26))));
        const py = Math.max(-DEUX_H + 70, Math.min(DEUX_H - 70,
            g.ship.y + vy * (0.14 * i) + (i === 0 ? 0 : Math.sin(spreadA) * (76 + i * 20))));
        // Sequential beat-locked lightning strikes (beats 2, 3, 4, 5...)!
        d.phantomStrikes.push({
            x: px, y: py, r: 46,
            ang: g.ship.angle || 0,
            t: 0, warn: beat * (2 + i),
            hitDone: false
        });
    }
}

export function spawnDeuxMirageAmbush(g, d, boss) {
    if (!g.ship || !boss) return;
    const beat = getDeuxBeatSec(d);
    const winSec = beat * 3; // Exact 3-beat window before clones slash on beat 4!
    d.mirageClones = [];
    const baseA = Math.random() * Math.PI * 2;
    const rad = 225;
    // Real boss takes point 0 with golden crown glint; 2 holographic decoys take points 1 & 2!
    const bx = Math.max(-DEUX_W + 76, Math.min(DEUX_W - 76, g.ship.x + Math.cos(baseA) * rad));
    const by = Math.max(-DEUX_H + 76, Math.min(DEUX_H - 76, g.ship.y + Math.sin(baseA) * rad));
    spawnDeuxAfterimage(d, boss, "#ffe596");
    boss.x = bx;
    boss.y = by;
    boss.faceAng = Math.atan2(g.ship.y - by, g.ship.x - bx);
    boss.mirageWindow = winSec;
    boss.mirageStartHp = boss.hp;

    for (let k = 1; k <= 2; k++) {
        const a = baseA + (Math.PI * 2 * k) / 3;
        const cx = Math.max(-DEUX_W + 76, Math.min(DEUX_W - 76, g.ship.x + Math.cos(a) * rad));
        const cy = Math.max(-DEUX_H + 76, Math.min(DEUX_H - 76, g.ship.y + Math.sin(a) * rad));
        d.mirageClones.push({
            x: cx, y: cy,
            tx: g.ship.x - Math.cos(a) * 160,
            ty: g.ship.y - Math.sin(a) * 160,
            ang: Math.atan2(g.ship.y - cy, g.ship.x - cx),
            t: 0, warn: winSec,
            dashed: false, hitDone: false
        });
    }
    g.r2d?.spawnRing?.(boss.x, boss.y, "#ffe596", 110);
    g.audio?.playSfx?.("deux_beat_pulse");
    g.audio?.playSfx?.("enemy_sniper_lock");
}

export function spawnDeuxDebrisDrop(g, d, count = 3) {
    const beat = getDeuxBeatSec(d);
    for (let i = 0; i < count; i++) {
        const tx = (Math.random() * 2 - 1) * (DEUX_W - 140);
        const ty = (Math.random() * 2 - 1) * (DEUX_H - 110);
        // Falls straight down from overhead on rhythmic subdivisions (never enters sideways!)
        d.debrisDrops.push({
            tx, ty,
            startX: tx + (Math.random() - 0.5) * 28,
            startY: ty - 380,
            r: 52, t: 0, warn: beat * 2 + i * (beat * 0.75),
            hitDone: false
        });
    }
    g.audio?.playSfx?.("enemy_mortar_launch");
}

export function triggerDeuxSlowRain(g, dur = 2.6) {
    const d = g.deux;
    if (!d) return;
    d.slowRainTimer = dur;
    g.slowMoTimer = Math.max(g.slowMoTimer || 0, dur * 0.62);
    g.r2d?.addFlash?.(0.24, "168, 128, 255");
    g.audio?.beep?.(880, 0.16, "sine", 0.036);
    g.audio?.beep?.(440, 0.22, "triangle", 0.03);
}

function distToSegment(px, py, x1, y1, x2, y2) {
    const vx = x2 - x1, vy = y2 - y1;
    const lenSq = vx * vx + vy * vy || 1;
    const t = Math.max(0, Math.min(1, ((px - x1) * vx + (py - y1) * vy) / lenSq));
    return Math.hypot(px - (x1 + vx * t), py - (y1 + vy * t));
}

export function updateDeuxHazards(g, d, dt, rawDt, boss) {
    const minArenaY = d.phase === 2 ? -DEUX_H + DEUX_WALL_PAD : DEUX_NORTH_WALL_Y + 18;

    // 0. Radio subtitle timer, afterimages & cover hit flashes
    if (d.radioLine) {
        d.radioLine.t += rawDt;
        if (d.radioLine.t >= d.radioLine.maxT) d.radioLine = null;
    }
    for (let i = d.afterimages.length - 1; i >= 0; i--) {
        d.afterimages[i].life -= rawDt;
        if (d.afterimages[i].life <= 0) d.afterimages.splice(i, 1);
    }
    for (const c of (d.covers || [])) {
        if (c.hitFlash > 0) c.hitFlash = Math.max(0, c.hitFlash - rawDt);
    }

    // 1. Delayed purple echo shots
    for (let i = d.echoShots.length - 1; i >= 0; i--) {
        const es = d.echoShots[i];
        es.t -= dt;
        if (es.t <= 0) {
            shootDeux(g, es.x, es.y, es.vx, es.vy, false, DEUX_DMG.echo, true);
            d.echoShots.splice(i, 1);
        }
    }

    // 2. Boomerang & Mass Perimeter Lances
    for (let i = d.lances.length - 1; i >= 0; i--) {
        const lc = d.lances[i];
        if (lc.state === "out") {
            lc.x += lc.vx * dt;
            lc.y += lc.vy * dt;
            const hitWall = Math.abs(lc.x) >= DEUX_W - DEUX_WALL_PAD || lc.y <= minArenaY || lc.y >= DEUX_H - DEUX_WALL_PAD;
            const hitCov = hitDeuxCover(g, d.covers, lc.x, lc.y, 9, 45);
            if (!lc.hitPlayerOut && g.ship && !g.ship.dead && Math.hypot(g.ship.x - lc.x, g.ship.y - lc.y) <= 22) {
                lc.hitPlayerOut = true;
                g.damagePlayer?.("Lanza de Deux", DEUX_DMG.lance);
            }
            if (hitWall || hitCov || lc.t > 1.15) {
                lc.state = "hold";
                lc.t = 0;
                g.r2d?.spawnRing?.(lc.x, lc.y, "#6ee7ff", 40);
                g.audio?.playSfx?.("hit");
            } else lc.t += dt;
        } else if (lc.state === "hold") {
            lc.t += dt;
            if (lc.t >= (lc.holdDur || 0.36)) {
                lc.state = "return";
                lc.t = 0;
                g.audio?.playSfx?.("parry");
            }
        } else {
            const tx = boss?.x ?? 0, ty = boss?.y ?? 0;
            const dx = tx - lc.x, dy = ty - lc.y;
            const dist = Math.hypot(dx, dy) || 1;
            lc.ang = Math.atan2(dy, dx);
            lc.x += (dx / dist) * 720 * dt;
            lc.y += (dy / dist) * 720 * dt;
            if (!lc.hitPlayerBack && g.ship && !g.ship.dead && Math.hypot(g.ship.x - lc.x, g.ship.y - lc.y) <= 24) {
                lc.hitPlayerBack = true;
                g.damagePlayer?.("Retorno de Lanza", DEUX_DMG.lance);
            }
            if (dist <= 34 || lc.t > 2.3) {
                g.r2d?.spawnParticles?.(lc.x, lc.y, "#9ce6f2", 5, 120);
                d.lances.splice(i, 1);
            } else lc.t += dt;
        }
    }

    // 3. Katana Cross-Dash Lines & Delayed Exploding Slash Trail
    for (let i = d.katanaLines.length - 1; i >= 0; i--) {
        const kl = d.katanaLines[i];
        kl.t += dt;
        if (kl.state === "warn" && kl.t >= kl.warn) {
            kl.state = "active";
            kl.t = 0;
            if (!kl.isEcho && boss) {
                spawnDeuxAfterimage(d, boss, d.phase === 2 ? "#ffe596" : "#ff5c72");
                boss.x = kl.x2; boss.y = kl.y2;
                boss.faceAng = kl.ang;
                spawnDeuxAfterimage(d, boss, "#6ee7ff");
            }
            g.audio?.playSfx?.("deux_slash_boom");
            g.r2d?.addShake?.(7);
            if (!kl.hitSlash && g.ship && !g.ship.dead && distToSegment(g.ship.x, g.ship.y, kl.x1, kl.y1, kl.x2, kl.y2) <= 24) {
                kl.hitSlash = true;
                g.damagePlayer?.("Corte de Deux", DEUX_DMG.katanaSlash);
            }
        } else if (kl.state === "active" && kl.t >= getDeuxBeatSec(d) * 1.5) {
            kl.state = "explode";
            kl.t = 0;
            g.audio?.playSfx?.("greatsword_detonate");
            g.r2d?.addShake?.(8);
            if (!kl.hitExplode && g.ship && !g.ship.dead && distToSegment(g.ship.x, g.ship.y, kl.x1, kl.y1, kl.x2, kl.y2) <= 30) {
                kl.hitExplode = true;
                g.damagePlayer?.("Eco de Corte", DEUX_DMG.katanaTrail);
            }
        } else if (kl.state === "explode" && kl.t >= getDeuxBeatSec(d) * 0.85) {
            d.katanaLines.splice(i, 1);
        }
    }

    // 4. Breakable Echo Pods
    for (let i = d.echoPods.length - 1; i >= 0; i--) {
        const pod = d.echoPods[i];
        if (pod.hitFlash > 0) pod.hitFlash = Math.max(0, pod.hitFlash - rawDt);
        if (boss) {
            const tx = Math.max(-DEUX_W + 76, Math.min(DEUX_W - 76, boss.x + pod.orbitSide * 92));
            const ty = Math.max(minArenaY + 40, Math.min(DEUX_H - 76, boss.y + Math.sin(pod.fireCd * 3) * 28));
            pod.x += (tx - pod.x) * Math.min(1, dt * 3.0);
            pod.y += (ty - pod.y) * Math.min(1, dt * 3.0);
        }
        pod.fireCd -= dt;
        if (pod.fireCd <= 0 && g.ship) {
            pod.fireCd = d.hit50 ? 1.65 : 2.1;
            const aim = Math.atan2(g.ship.y - pod.y, g.ship.x - pod.x);
            for (const sp of [-0.14, 0.14]) {
                shootDeux(g, pod.x, pod.y, Math.cos(aim + sp) * 380, Math.sin(aim + sp) * 380, false, DEUX_DMG.podShot, d.hit50);
            }
            g.audio?.playSfx?.("deux_pod_boom");
        }
    }

    // 5. Ring Mortar Telegraphs
    for (let i = d.mortars.length - 1; i >= 0; i--) {
        const mt = d.mortars[i];
        mt.t += dt;
        if (!mt.hitDone && mt.t >= mt.warn) {
            mt.hitDone = true;
            g.r2d?.spawnRing?.(mt.x, mt.y, "#ff9b42", mt.r + 18);
            g.r2d?.spawnParticles?.(mt.x, mt.y, "#ffe596", 12, 180);
            g.r2d?.addShake?.(6);
            g.audio?.playSfx?.("deux_mortar_boom");
            if (g.ship && !g.ship.dead && Math.hypot(g.ship.x - mt.x, g.ship.y - mt.y) <= mt.r) {
                g.damagePlayer?.("Mortero Orbital", DEUX_DMG.mortar);
            }
        }
        if (mt.t >= mt.warn + 0.25) d.mortars.splice(i, 1);
    }

    // 6. Perforating Railgun Lasers
    for (let i = d.laserSweeps.length - 1; i >= 0; i--) {
        const lz = d.laserSweeps[i];
        lz.t += dt;
        if (!lz.hitDone && lz.t >= lz.warn) {
            lz.hitDone = true;
            g.audio?.playSfx?.("deux_laser_boom");
            g.r2d?.addShake?.(9);
            breakCoversAlongLaser(g, d.covers, lz.kind, lz.pos, 26);
            if (g.ship && !g.ship.dead) {
                const dist = lz.kind === "v" ? Math.abs(g.ship.x - lz.pos) : Math.abs(g.ship.y - lz.pos);
                if (dist <= 28) g.damagePlayer?.("Railgun de Deux", lz.dmg || DEUX_DMG.laser);
            }
        }
        if (lz.t >= lz.dur) d.laserSweeps.splice(i, 1);
    }

    // 7. Fallen Pilot Squadron Silhouettes (Horizontal & Vertical!)
    for (let i = d.fallenShips.length - 1; i >= 0; i--) {
        const fs = d.fallenShips[i];
        fs.x += (fs.vx || 0) * dt;
        fs.y += (fs.vy || 0) * dt;
        if (!fs.hitDone && g.ship && !g.ship.dead && Math.hypot(g.ship.x - fs.x, g.ship.y - fs.y) <= 32) {
            fs.hitDone = true;
            g.damagePlayer?.(`Eco #${fs.serial}`, DEUX_DMG.fallen);
        }
        if (fs.x < -DEUX_W - 120 || fs.x > DEUX_W + 120 || fs.y > DEUX_H + 120) {
            d.fallenShips.splice(i, 1);
        }
    }

    // 8. Phase 2 Rotating Clockwork Light Hands (`04:17`)
    for (let i = d.clockBeams.length - 1; i >= 0; i--) {
        const cb = d.clockBeams[i];
        cb.t += dt;
        if (boss && cb.t < cb.warn) {
            cb.cx = boss.x; cb.cy = boss.y;
        }
        if (cb.t >= cb.warn) {
            cb.ang += cb.rotSpeed * dt;
            cb.hitCd = Math.max(0, (cb.hitCd || 0) - dt);
            if (cb.hitCd <= 0 && g.ship && !g.ship.dead) {
                const x2 = cb.cx + Math.cos(cb.ang) * cb.len;
                const y2 = cb.cy + Math.sin(cb.ang) * cb.len;
                const dHub = Math.hypot(g.ship.x - cb.cx, g.ship.y - cb.cy);
                if (dHub > 38 && distToSegment(g.ship.x, g.ship.y, cb.cx, cb.cy, x2, y2) <= 20) {
                    cb.hitCd = 0.65;
                    g.damagePlayer?.("Manecilla 04:17", DEUX_DMG.clockBeam);
                }
            }
        }
        if (cb.t >= cb.dur) d.clockBeams.splice(i, 1);
    }

    // 9. Phase 2 Phantom 04:17 Silhouette Strikes
    for (let i = d.phantomStrikes.length - 1; i >= 0; i--) {
        const ps = d.phantomStrikes[i];
        ps.t += dt;
        if (!ps.hitDone && ps.t >= ps.warn) {
            ps.hitDone = true;
            g.r2d?.spawnRing?.(ps.x, ps.y, "#b892ff", ps.r + 22);
            g.r2d?.spawnParticles?.(ps.x, ps.y, "#6ee7ff", 10, 190);
            g.r2d?.addShake?.(6);
            g.audio?.playSfx?.("deux_laser_boom");
            if (g.ship && !g.ship.dead && Math.hypot(g.ship.x - ps.x, g.ship.y - ps.y) <= ps.r) {
                g.damagePlayer?.("Eco Temporal 04:17", DEUX_DMG.phantomStrike);
            }
        }
        if (ps.t >= ps.warn + 0.30) d.phantomStrikes.splice(i, 1);
    }

    // 10. Phase 2 Mirage Triangle Clones + Real Boss Counter-Check!
    if (boss && boss.mirageWindow > 0) {
        boss.mirageWindow = Math.max(0, boss.mirageWindow - dt);
        // If player identified & shot the real golden-crowned Deux Dei -> SHATTER MIRAGE!
        if ((boss.mirageStartHp - boss.hp) >= 90) {
            boss.mirageWindow = 0;
            d.mirageClones = [];
            boss.hp = Math.max(1, boss.hp - DEUX_CLASH_CFG.mirageCounterDmg);
            boss.stunTimer = 1.45;
            boss.hitFlash = 0.25;
            d.impactFrame = 0.18;
            g.r2d?.spawnRing?.(boss.x, boss.y, "#ffe596", 160);
            g.r2d?.spawnFloatText?.(boss.x, boss.y - 46, `¡ILUSIÓN ROTA! -${DEUX_CLASH_CFG.mirageCounterDmg}`, "#ffe596", true);
            g.r2d?.addShake?.(13);
            g.audio?.playSfx?.("glass");
        } else if (boss.mirageWindow <= 0 && g.ship) {
            // Uninterrupted -> real boss also launches blazing katana dash!
            spawnDeuxKatanaDash(g, d, boss, g.ship.x, g.ship.y, false);
        }
    }
    for (let i = d.mirageClones.length - 1; i >= 0; i--) {
        const mc = d.mirageClones[i];
        mc.t += dt;
        if (!mc.dashed && mc.t >= mc.warn) {
            mc.dashed = true;
            g.audio?.playSfx?.("deux_slash_boom");
            if (!mc.hitDone && g.ship && !g.ship.dead && distToSegment(g.ship.x, g.ship.y, mc.x, mc.y, mc.tx, mc.ty) <= 24) {
                mc.hitDone = true;
                g.damagePlayer?.("Espejismo de Deux Dei", DEUX_DMG.mirageSlash);
            }
        }
        if (mc.t >= mc.warn + 0.36) d.mirageClones.splice(i, 1);
    }

    // 11. Phase 2 Streaking Lunar/Orbital Monolith Debris
    for (let i = d.debrisDrops.length - 1; i >= 0; i--) {
        const db = d.debrisDrops[i];
        db.t += dt;
        if (!db.hitDone && db.t >= db.warn) {
            db.hitDone = true;
            g.r2d?.spawnRing?.(db.tx, db.ty, "#ff9b42", db.r + 24);
            g.r2d?.spawnParticles?.(db.tx, db.ty, "#9ce6f2", 14, 210);
            g.r2d?.addShake?.(8);
            g.audio?.playSfx?.("deux_mortar_boom");
            if (g.ship && !g.ship.dead && Math.hypot(g.ship.x - db.tx, g.ship.y - db.ty) <= db.r) {
                g.damagePlayer?.("Escombro Orbital", DEUX_DMG.debris);
            }
        }
        if (db.t >= db.warn + 0.28) d.debrisDrops.splice(i, 1);
    }
}
