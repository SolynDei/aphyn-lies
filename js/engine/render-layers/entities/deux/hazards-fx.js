// Zona 3 — «Deux / Deux Dei» Post-Darkness Attack, Choreography & Radio FX
// Includes Phase 1 & Phase 2 attacks: Boomerang/Mass Lances, Katana Trails, Mortars, Railguns,
// Clockwork Light Hands (04:17), Phantom Silhouette Strikes, Mirage Clones, Orbital Debris & Radio Banner!

import { pRect, pEllipse, hash2 } from "../../floors/reality/helpers.js";

export function drawDeuxLances(ctx, lances, boss, nowSec) {
    for (const lc of (lances || [])) {
        ctx.save();
        if ((lc.state === "hold" || lc.state === "return") && boss) {
            ctx.strokeStyle = "rgba(110, 231, 255, 0.36)";
            ctx.lineWidth = 1.6;
            ctx.setLineDash([6, 6]);
            ctx.beginPath(); ctx.moveTo(lc.x, lc.y); ctx.lineTo(boss.x, boss.y); ctx.stroke();
            ctx.setLineDash([]);
        }
        ctx.translate(Math.round(lc.x), Math.round(lc.y));
        ctx.rotate(lc.ang || 0);
        const col = lc.state === "return" ? "#ffe596" : "#6ee7ff";
        pRect(ctx, -20, -3, 34, 6, col);
        pRect(ctx, 10, -6, 12, 12, "#ffffff");
        pRect(ctx, -22, -5, 6, 10, "#090b12");
        if (lc.state === "hold") {
            ctx.strokeStyle = Math.floor(nowSec * 18) % 2 === 0 ? "#ffffff" : "#ffe596";
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.restore();
    }
}

export function drawDeuxKatanaLines(ctx, lines, nowSec) {
    for (const kl of (lines || [])) {
        ctx.save();
        if (kl.state === "warn") {
            const blink = Math.floor(nowSec * 22) % 2 === 0;
            ctx.strokeStyle = kl.isEcho
                ? (blink ? "rgba(184, 146, 255, 0.9)" : "rgba(110, 231, 255, 0.55)")
                : (blink ? "rgba(255, 92, 114, 0.95)" : "rgba(255, 229, 150, 0.7)");
            ctx.lineWidth = 2.6;
            ctx.setLineDash([12, 8]);
            ctx.beginPath(); ctx.moveTo(kl.x1, kl.y1); ctx.lineTo(kl.x2, kl.y2); ctx.stroke();
            ctx.setLineDash([]);
        } else if (kl.state === "active") {
            ctx.strokeStyle = kl.isEcho ? "rgba(184, 146, 255, 0.7)" : "rgba(255, 92, 114, 0.75)";
            ctx.lineWidth = 10;
            ctx.beginPath(); ctx.moveTo(kl.x1, kl.y1); ctx.lineTo(kl.x2, kl.y2); ctx.stroke();
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(kl.x1, kl.y1); ctx.lineTo(kl.x2, kl.y2); ctx.stroke();
        } else if (kl.state === "explode") {
            const fade = Math.max(0, 1 - kl.t / 0.32);
            ctx.strokeStyle = `rgba(255, 229, 150, ${(fade * 0.85).toFixed(2)})`;
            ctx.lineWidth = 28 * fade;
            ctx.beginPath(); ctx.moveTo(kl.x1, kl.y1); ctx.lineTo(kl.x2, kl.y2); ctx.stroke();
            ctx.strokeStyle = `rgba(255, 255, 255, ${fade.toFixed(2)})`;
            ctx.lineWidth = 10 * fade;
            ctx.beginPath(); ctx.moveTo(kl.x1, kl.y1); ctx.lineTo(kl.x2, kl.y2); ctx.stroke();
        }
        ctx.restore();
    }
}

export function drawDeuxMortars(ctx, mortars) {
    for (const mt of (mortars || [])) {
        ctx.save();
        const u = Math.min(1, mt.t / Math.max(0.1, mt.warn));
        if (!mt.hitDone) {
            ctx.fillStyle = `rgba(255, 92, 114, ${(0.08 + u * 0.24).toFixed(2)})`;
            ctx.beginPath(); ctx.arc(mt.x, mt.y, mt.r, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = u > 0.75 ? "#ffe596" : "#ff5c72";
            ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.arc(mt.x, mt.y, mt.r, 0, Math.PI * 2); ctx.stroke();
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.arc(mt.x, mt.y, Math.max(4, mt.r * (1 - u)), 0, Math.PI * 2); ctx.stroke();
        } else {
            const fade = Math.max(0, 1 - (mt.t - mt.warn) / 0.25);
            ctx.fillStyle = `rgba(255, 240, 196, ${(fade * 0.65).toFixed(2)})`;
            ctx.beginPath(); ctx.arc(mt.x, mt.y, mt.r * 1.1, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
    }
}

export function drawDeuxClockBeams(ctx, clockBeams, nowSec) {
    for (let i = 0; i < (clockBeams || []).length; i++) {
        const cb = clockBeams[i];
        const x2 = cb.cx + Math.cos(cb.ang) * cb.len;
        const y2 = cb.cy + Math.sin(cb.ang) * cb.len;
        const active = cb.t >= cb.warn;
        ctx.save();
        if (i === 0) {
            // Central 04:17 astronomical clockwork ring around hub
            ctx.strokeStyle = "rgba(229, 193, 88, 0.55)";
            ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.arc(cb.cx, cb.cy, 40, 0, Math.PI * 2); ctx.stroke();
        }
        if (!active) {
            ctx.strokeStyle = Math.floor(nowSec * 18) % 2 === 0 ? "rgba(255, 229, 150, 0.85)" : "rgba(110, 231, 255, 0.55)";
            ctx.lineWidth = 2.6;
            ctx.setLineDash([14, 10]);
            ctx.beginPath(); ctx.moveTo(cb.cx, cb.cy); ctx.lineTo(x2, y2); ctx.stroke();
            ctx.setLineDash([]);
        } else {
            const fade = cb.dur - cb.t < 0.4 ? Math.max(0, (cb.dur - cb.t) / 0.4) : 1;
            ctx.strokeStyle = `rgba(229, 193, 88, ${(0.45 * fade).toFixed(2)})`;
            ctx.lineWidth = 22 * fade;
            ctx.beginPath(); ctx.moveTo(cb.cx, cb.cy); ctx.lineTo(x2, y2); ctx.stroke();
            ctx.strokeStyle = `rgba(255, 255, 255, ${(0.94 * fade).toFixed(2)})`;
            ctx.lineWidth = 7 * fade;
            ctx.beginPath(); ctx.moveTo(cb.cx, cb.cy); ctx.lineTo(x2, y2); ctx.stroke();
        }
        ctx.restore();
    }
}

export function drawDeuxPhantomStrikes(ctx, strikes) {
    for (const ps of (strikes || [])) {
        ctx.save();
        const u = Math.min(1, ps.t / Math.max(0.1, ps.warn));
        if (!ps.hitDone) {
            ctx.translate(Math.round(ps.x), Math.round(ps.y));
            ctx.strokeStyle = u > 0.72 ? "#ffe596" : "#b892ff";
            ctx.lineWidth = 2.2;
            ctx.setLineDash([8, 6]);
            ctx.beginPath(); ctx.arc(0, 0, ps.r, 0, Math.PI * 2); ctx.stroke();
            ctx.setLineDash([]);
            // Locked silhouette ghost of the player's ship!
            ctx.rotate((ps.ang || 0) - Math.PI / 2);
            ctx.globalAlpha = 0.4 + u * 0.4;
            ctx.fillStyle = "#b892ff";
            ctx.beginPath();
            ctx.moveTo(18, 0); ctx.lineTo(-12, -12); ctx.lineTo(-8, 0); ctx.lineTo(-12, 12);
            ctx.closePath(); ctx.fill();
        } else {
            const fade = Math.max(0, 1 - (ps.t - ps.warn) / 0.30);
            pRect(ctx, ps.x - 16 * fade, ps.y - 360, 32 * fade, 720, `rgba(184, 146, 255, ${(0.55 * fade).toFixed(2)})`);
            pRect(ctx, ps.x - 6 * fade, ps.y - 360, 12 * fade, 720, `rgba(255, 255, 255, ${(0.95 * fade).toFixed(2)})`);
        }
        ctx.restore();
    }
}

export function drawDeuxMirageClones(ctx, clones, nowSec) {
    for (const mc of (clones || [])) {
        ctx.save();
        if (!mc.dashed) {
            // Cyan-static holographic decoy + warning vector line!
            ctx.strokeStyle = "rgba(110, 231, 255, 0.45)";
            ctx.lineWidth = 2;
            ctx.setLineDash([10, 8]);
            ctx.beginPath(); ctx.moveTo(mc.x, mc.y); ctx.lineTo(mc.tx, mc.ty); ctx.stroke();
            ctx.setLineDash([]);

            ctx.translate(Math.round(mc.x + (Math.sin(nowSec * 45) * 2)), Math.round(mc.y));
            ctx.rotate(mc.ang || 0);
            ctx.globalAlpha = 0.58;
            ctx.fillStyle = "#6ee7ff";
            ctx.beginPath();
            ctx.moveTo(32, 0); ctx.lineTo(-14, -26); ctx.lineTo(-22, 0); ctx.lineTo(-14, 26);
            ctx.closePath(); ctx.fill();
        } else {
            const fade = Math.max(0, 1 - (mc.t - mc.warn) / 0.36);
            ctx.strokeStyle = `rgba(110, 231, 255, ${(0.8 * fade).toFixed(2)})`;
            ctx.lineWidth = 14 * fade;
            ctx.beginPath(); ctx.moveTo(mc.x, mc.y); ctx.lineTo(mc.tx, mc.ty); ctx.stroke();
        }
        ctx.restore();
    }
}

export function drawDeuxDebrisDrops(ctx, drops) {
    for (const db of (drops || [])) {
        ctx.save();
        const u = Math.min(1, db.t / Math.max(0.1, db.warn));
        if (!db.hitDone) {
            // Ground target shadow ring
            pEllipse(ctx, db.tx, db.ty, Math.round(db.r * (0.4 + 0.6 * u)), Math.round(db.r * 0.55 * (0.4 + 0.6 * u)), "rgba(10, 12, 20, 0.62)", 3);
            ctx.strokeStyle = u > 0.75 ? "#ffe596" : "#ff9b42";
            ctx.lineWidth = 2.2;
            ctx.beginPath(); ctx.arc(db.tx, db.ty, db.r, 0, Math.PI * 2); ctx.stroke();

            // Descending broken satellite / LED monolith slab!
            const cx = db.startX + (db.tx - db.startX) * u;
            const cy = db.startY + (db.ty - db.startY) * u;
            ctx.translate(Math.round(cx), Math.round(cy));
            ctx.rotate(-0.4 + u * 0.6);
            pRect(ctx, -24, -14, 48, 28, "#0b0e17");
            pRect(ctx, -20, -10, 40, 20, "#26304a");
            pRect(ctx, -14, -4, 24, 4, "#ff9b42");
        } else {
            const fade = Math.max(0, 1 - (db.t - db.warn) / 0.28);
            pEllipse(ctx, db.tx, db.ty, Math.round(db.r * 1.15), Math.round(db.r * 0.8), `rgba(255, 212, 130, ${(0.55 * fade).toFixed(2)})`, 3);
        }
        ctx.restore();
    }
}

export function drawDeuxFallenShips(ctx, fallenShips) {
    for (const fs of (fallenShips || [])) {
        ctx.save();
        ctx.translate(Math.round(fs.x), Math.round(fs.y));
        ctx.rotate((fs.ang ?? Math.PI) - Math.PI);
        ctx.globalAlpha = 0.86;
        ctx.fillStyle = "#181d2c";
        ctx.strokeStyle = "#6ee7ff";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-26, 0); ctx.lineTo(12, -16); ctx.lineTo(22, -10); ctx.lineTo(16, 0);
        ctx.lineTo(22, 10); ctx.lineTo(12, 16);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        pRect(ctx, -10, -3, 8, 6, "#ff5c72");
        ctx.rotate(-((fs.ang ?? Math.PI) - Math.PI));
        ctx.font = "bold 9px monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = "rgba(156, 230, 242, 0.84)";
        ctx.fillText(`#${fs.serial}`, 0, -20);
        ctx.restore();
    }
}

export function drawDeuxLaserSweeps(ctx, laserSweeps, arenaW, arenaH, nowSec) {
    for (const lz of (laserSweeps || [])) {
        const firing = lz.t >= lz.warn;
        const isV = lz.kind === "v";
        ctx.save();
        if (!firing) {
            const blink = Math.floor(nowSec * 20) % 2 === 0;
            ctx.strokeStyle = blink ? "rgba(255, 92, 114, 0.9)" : "rgba(255, 229, 150, 0.72)";
            ctx.lineWidth = 2.8;
            ctx.setLineDash([12, 8]);
            ctx.beginPath();
            if (isV) { ctx.moveTo(lz.pos, -arenaH); ctx.lineTo(lz.pos, arenaH); }
            else { ctx.moveTo(-arenaW, lz.pos); ctx.lineTo(arenaW, lz.pos); }
            ctx.stroke();
            ctx.setLineDash([]);
        } else {
            const fade = Math.max(0, 1 - (lz.t - lz.warn) / Math.max(0.1, lz.dur - lz.warn));
            if (isV) {
                pRect(ctx, lz.pos - 22 * fade, -arenaH, 44 * fade, arenaH * 2, `rgba(110, 231, 255, ${(0.55 * fade).toFixed(2)})`);
                pRect(ctx, lz.pos - 10 * fade, -arenaH, 20 * fade, arenaH * 2, `rgba(255, 255, 255, ${(0.95 * fade).toFixed(2)})`);
            } else {
                pRect(ctx, -arenaW, lz.pos - 22 * fade, arenaW * 2, 44 * fade, `rgba(110, 231, 255, ${(0.55 * fade).toFixed(2)})`);
                pRect(ctx, -arenaW, lz.pos - 10 * fade, arenaW * 2, 20 * fade, `rgba(255, 255, 255, ${(0.95 * fade).toFixed(2)})`);
            }
        }
        ctx.restore();
    }
}

export function drawDeuxSlowRain(ctx, slowRainTimer, arenaW, arenaH, nowSec) {
    if (!Number.isFinite(slowRainTimer) || slowRainTimer <= 0) return;
    const a = Math.min(1, slowRainTimer / 0.5);
    ctx.save();
    ctx.fillStyle = `rgba(112, 72, 200, ${(0.14 * a).toFixed(2)})`;
    ctx.fillRect(-arenaW, -arenaH, arenaW * 2, arenaH * 2);
    for (let i = 0; i < 32; i++) {
        const rx = -arenaW + (hash2(i, 5) * arenaW * 2);
        const p = ((nowSec * 0.65 + hash2(i, 13)) % 1);
        const ry = -arenaH + p * (arenaH * 2);
        ctx.globalAlpha = 0.78 * a;
        pRect(ctx, rx, ry, 3, 24, i % 2 === 0 ? "#b892ff" : "#6ee7ff");
        pRect(ctx, rx, ry + 2, 3, 4, "#ffffff");
    }
    ctx.font = "bold 15px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = `rgba(235, 224, 255, ${(0.92 * a).toFixed(2)})`;
    ctx.fillText("04:17 · TIEMPO RALENTIZADO", 0, -arenaH + 126);
    ctx.restore();
}

export function drawDeuxRadioBanner(ctx, radio, arenaH) {
    if (!radio) return;
    const fadeIn = Math.min(1, radio.t / 0.22);
    const fadeOut = Math.min(1, (radio.maxT - radio.t) / 0.35);
    const a = Math.max(0, Math.min(fadeIn, fadeOut));
    if (a <= 0.02) return;

    const y = arenaH - 54;
    ctx.save();
    ctx.globalAlpha = a * 0.94;
    pRect(ctx, -270, y - 16, 540, 32, "rgba(8, 10, 18, 0.84)");
    pRect(ctx, -270, y - 16, 4, 32, radio.color || "#9ce6f2");
    pRect(ctx, 266, y - 16, 4, 32, radio.color || "#9ce6f2");
    ctx.font = "bold 12px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = radio.color || "#9ce6f2";
    ctx.fillText(`${radio.speaker} // ${radio.text}`, 0, y + 4);
    ctx.restore();
}

export function drawDeuxDeathFarewellFX(ctx, d, ship, nowSec) {
    if (!d?.defeating) return;

    // 1. Detached weapon drifting silently away into zero-G
    if (d.driftingWeapon) {
        const w = d.driftingWeapon;
        ctx.save();
        ctx.translate(Math.round(w.x), Math.round(w.y));
        ctx.rotate(w.ang);
        ctx.globalAlpha = 0.85;
        pRect(ctx, -20, -3, 34, 6, "#8e98ac");
        pRect(ctx, 10, -5, 10, 10, "#cfd6e4");
        pRect(ctx, -22, -4, 6, 8, "#12151e");
        ctx.restore();
    }

    // 2. Luminous 3-I flower petals released as each wing monitor shuts off
    for (const pt of (d.deathPetals || [])) {
        ctx.save();
        ctx.translate(Math.round(pt.x), Math.round(pt.y));
        ctx.rotate(pt.rot);
        ctx.globalAlpha = Math.max(0, Math.min(0.92, pt.life / 1.5));
        pRect(ctx, -4, -2, 8, 4, pt.color || "#f6f3ea");
        ctx.restore();
    }

    // 3. Single pale hero petal gliding across foreground after Deux bows
    if (d.finalPetal) {
        const fp = d.finalPetal;
        ctx.save();
        ctx.translate(Math.round(fp.x), Math.round(fp.y));
        ctx.rotate(fp.rot);
        pRect(ctx, -6, -3, 12, 6, "#f6f4ec");
        pRect(ctx, -3, -2, 6, 3, "#ffffff");
        ctx.restore();
    }

    // 4. Refugio teleport anchor ring gripping player's drifting ship (Time 5)
    if ((d.anchorPullAlpha || 0) > 0.02 && ship) {
        const a = Math.min(1, d.anchorPullAlpha);
        const r = 36 + Math.sin(nowSec * 12) * 5;
        ctx.save();
        ctx.strokeStyle = `rgba(110, 231, 255, ${(a * 0.9).toFixed(2)})`;
        ctx.lineWidth = 3.2;
        ctx.setLineDash([10, 6]);
        ctx.beginPath(); ctx.arc(ship.x, ship.y, r, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        pRect(ctx, Math.round(ship.x - 10), -420, 20, 840, `rgba(110, 231, 255, ${(a * 0.16).toFixed(2)})`);
        ctx.restore();
    }
}

export function drawDeuxImpactFrame(ctx, impactFrame, breakoutFlash, arenaW, arenaH) {
    const imp = Number.isFinite(impactFrame) ? impactFrame : 0;
    const brk = Number.isFinite(breakoutFlash) ? breakoutFlash : 0;
    const flashA = Math.max(imp > 0.02 ? Math.min(0.45, imp * 1.8) : 0, brk * 0.65);
    if (flashA <= 0.02) return;
    ctx.save();
    ctx.fillStyle = `rgba(255, 252, 240, ${flashA.toFixed(2)})`;
    ctx.fillRect(-arenaW - 180, -arenaH - 180, (arenaW + 180) * 2, (arenaH + 180) * 2);
    ctx.restore();
}
