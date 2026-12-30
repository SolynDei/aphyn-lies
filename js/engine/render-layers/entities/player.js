// Player Ship, Pod 9J, Virtuous Treaty Greatsword & Crescent Slash VFX

function drawVirtuousTreatyBlade(ctx, scale = 1, glowPower = 0, nowSec = 0) {
    ctx.save();
    ctx.scale(scale, scale);

    if (glowPower > 0.15) {
        const pulse = 0.72 + Math.sin(nowSec * 16) * 0.28;
        ctx.fillStyle = glowPower >= 0.88
            ? `rgba(255, 232, 152, ${(0.28 * glowPower * pulse).toFixed(2)})`
            : `rgba(244, 246, 252, ${(0.20 * glowPower * pulse).toFixed(2)})`;
        ctx.beginPath();
        ctx.ellipse(5, -48, 13 + glowPower * 8, 58, 0, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.fillStyle = "#141620";
    ctx.strokeStyle = "#06070a";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-3.5, 21); ctx.lineTo(3.5, 21); ctx.lineTo(4.2, 27); ctx.lineTo(0, 31); ctx.lineTo(-4.2, 27);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#e5c158";
    ctx.fillRect(-2, 24, 4, 3);

    ctx.fillStyle = "#f4f2ea";
    ctx.fillRect(-3.2, 4, 6.4, 17);
    ctx.strokeRect(-3.2, 4, 6.4, 17);
    ctx.fillStyle = "#161822";
    for (let hy = 6; hy <= 18; hy += 3.5) {
        ctx.beginPath();
        ctx.moveTo(0, hy - 1.3); ctx.lineTo(2.4, hy); ctx.lineTo(0, hy + 1.3); ctx.lineTo(-2.4, hy);
        ctx.closePath(); ctx.fill();
    }

    ctx.fillStyle = "#222634";
    ctx.fillRect(-5, 1, 10, 4);
    ctx.fillStyle = "#dce2ee";
    ctx.strokeStyle = "#08090c"; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-10.5, 0); ctx.lineTo(-5, -4.5); ctx.lineTo(5, -4.5); ctx.lineTo(10.5, 0);
    ctx.lineTo(5, 2.2); ctx.lineTo(-5, 2.2);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.fillStyle = "#14161f";
    ctx.strokeStyle = "#06070a"; ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-4, -4); ctx.lineTo(2.5, -4); ctx.lineTo(2.2, -31); ctx.lineTo(-2.2, -39); ctx.lineTo(-3.8, -26);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.strokeStyle = "#e8ecf4";
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(1.5, -13); ctx.lineTo(7.2, -16);
    ctx.moveTo(1.5, -24); ctx.lineTo(7.2, -27);
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(3.2, -15.5, 2.4, 2.4);
    ctx.fillRect(3.2, -26.5, 2.4, 2.4);

    ctx.fillStyle = glowPower >= 0.88 ? "#ffffff" : "#eef2f8";
    ctx.strokeStyle = "#08090c";
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(5.2, -10);
    ctx.lineTo(11.6, -10);
    ctx.quadraticCurveTo(13.2, -58, 8.2, -102);
    ctx.lineTo(3.4, -106);
    ctx.quadraticCurveTo(7.2, -56, 5.2, -10);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = "#b9c2d2";
    ctx.beginPath();
    ctx.moveTo(5.8, -12);
    ctx.lineTo(8.4, -12);
    ctx.quadraticCurveTo(9.8, -56, 6.2, -96);
    ctx.quadraticCurveTo(7.0, -56, 5.8, -12);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = glowPower >= 0.88 ? "#ffe596" : "#ffffff";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(11.2, -12);
    ctx.quadraticCurveTo(12.6, -58, 7.8, -101);
    ctx.stroke();

    ctx.fillStyle = "#161822";
    ctx.beginPath();
    ctx.moveTo(8.4, -15); ctx.lineTo(10.8, -22); ctx.lineTo(8.4, -29); ctx.lineTo(6.2, -22);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#e5c158";
    ctx.fillRect(7.6, -23.2, 1.6, 2.4);

    ctx.restore();
}

import { drawRoyalScarfBehindShip } from "./scarf-fx.js";
import { drawInterceptorShipBarrel } from "./interceptor-fx.js";

export function draw9SShip(ctx, ship, nowSec, equippedWeapon = "pulse") {
    drawRoyalScarfBehindShip(ctx, ship, nowSec, equippedWeapon);
    ctx.save();
    ctx.translate(ship.x, ship.y);
    if ((ship.stealthTimer || 0) > 0) {
        ctx.globalAlpha = 0.28 + Math.sin(nowSec * 11) * 0.06;
    }

    if (ship.shieldTimer > 0) {
        ctx.save();
        ctx.rotate(nowSec * 2.5);
        ctx.strokeStyle = "#f4f2ea";
        ctx.fillStyle = "rgba(232, 227, 210, 0.16)";
        ctx.lineWidth = 2.4;
        ctx.fillRect(-24, -24, 48, 48);
        ctx.strokeRect(-24, -24, 48, 48);
        ctx.restore();
    }

    if (ship.gsCharging) {
        const ch = Math.max(0, Math.min(1, ship.gsCharge || 0));
        const full = ch >= 0.88;
        ctx.save();
        ctx.strokeStyle = full ? "#ffe596" : "rgba(244, 242, 234, 0.72)";
        ctx.lineWidth = full ? 2.6 : 1.8;
        ctx.beginPath();
        ctx.arc(0, 0, 26 + ch * 14, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ch);
        ctx.stroke();
        if (full) {
            ctx.rotate(nowSec * 4.5);
            ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
            ctx.setLineDash([6, 6]);
            ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.restore();
    }

    ctx.fillStyle = "rgba(0,0,0,0.42)";
    ctx.beginPath();
    ctx.ellipse((ship.emoteOffX || 0) * 0.5, 13, 12, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    if (ship.emoteOffX || ship.emoteOffY) {
        ctx.translate(ship.emoteOffX || 0, ship.emoteOffY || 0);
    }
    ctx.rotate(ship.angle + (ship.emoteRot || 0));
    ctx.scale(
        (ship.scaleX || 1) * (ship.emoteScaleX || 1),
        (ship.scaleY || 1) * (ship.emoteScaleY || 1)
    );

    if (ship.gsCharging) {
        const ch = Math.max(0, Math.min(1, ship.gsCharge || 0));
        const jitter = ch >= 0.85 ? (Math.random() - 0.5) * 2.2 : 0;
        const gsScale = 0.62 + ch * 1.18;
        ctx.save();
        ctx.translate(15 + jitter, 2 + jitter);
        ctx.rotate(0.55 + ch * 0.42);
        drawVirtuousTreatyBlade(ctx, gsScale, ch, nowSec);
        ctx.restore();
    } else if ((ship.gsSwingAnim || 0) > 0) {
        const sw = ship.gsSwingAnim;
        const dir = ship.gsSwingDir || 1;
        const prog = 1 - Math.max(0, sw / 0.32);
        const swingAng = -dir * (1.75 - prog * 3.5);
        ctx.save();
        ctx.translate(0, -4);
        ctx.rotate(swingAng);
        drawVirtuousTreatyBlade(ctx, (ship.gsSwingScale || 1.35) * 1.15, 1, nowSec);
        ctx.restore();
    }

    if (equippedWeapon === "katana" && (ship.katanaSwingAnim || 0) > 0) {
        const sw = ship.katanaSwingAnim;
        const dir = ship.katanaSwingDir || 1;
        const swingAng = -dir * (1.15 - (sw / 0.22) * 2.3);
        ctx.save();
        ctx.translate(dir > 0 ? 11 : -11, -2);
        ctx.rotate(swingAng);
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = "#08090c";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-2, -3);
        ctx.lineTo(-1.8, -32);
        ctx.lineTo(1.5, -37);
        ctx.lineTo(2.4, -3);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#0c0d12";
        ctx.fillRect(-5, -4, 10, 3);
        ctx.fillStyle = "#dcd6c2";
        ctx.fillRect(-4, -3, 8, 1);
        ctx.fillStyle = "#161822";
        ctx.fillRect(-2, -1, 4, 9);
        ctx.restore();
    }

    const hitBlink = ship.hitFlash > 0;
    const iBlink = ship.iFrames > 0 && Math.floor(nowSec * 18) % 2 === 0;
    const cHi    = hitBlink ? "#ff3b4e" : (iBlink ? "#ffffff" : "#ffffff");
    const cTop   = hitBlink ? "#ff3b4e" : (iBlink ? "#faf8f0" : "#f5f1e4");
    const cMid   = hitBlink ? "#e82a3e" : (iBlink ? "#ece6d4" : "#dad2bc");
    const cShd   = hitBlink ? "#a81a2c" : (iBlink ? "#cbc2aa" : "#aba28a");
    const cDark  = "#181c26";
    const cGold  = hitBlink ? "#ffccd2" : "#e5c158";
    const flk    = (Math.sin(nowSec * 38) + 1) * 0.5;
    const spd    = Math.hypot(ship.vx || 0, ship.vy || 0) + Math.hypot(ship.dashVx || 0, ship.dashVy || 0);
    const jetLen = Math.round((7 + Math.min(11, spd * 0.025)) * (0.76 + flk * 0.42));

    // === HIGH-CRAFT PIXEL-ART HERO CHASSIS (Porcelain Ivory · Obsidian · Gold Filigree · Lunar Cyan) ===
    // 1. Twin animated lunar-cyan pixel exhaust plumes + central vernier
    ctx.fillStyle = "#3ba4cc";
    ctx.fillRect(-8, 12, 4, jetLen);
    ctx.fillRect(4, 12, 4, jetLen);
    ctx.fillStyle = "#ccf6ff";
    ctx.fillRect(-7, 12, 2, Math.max(3, Math.floor(jetLen * 0.6)));
    ctx.fillRect(5, 12, 2, Math.max(3, Math.floor(jetLen * 0.6)));
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-1, 16, 2, Math.max(3, Math.floor(jetLen * 0.55)));

    // 2. Crisp dark pixel silhouette base outline (keeps iconic agile spearhead profile!)
    ctx.fillStyle = "#08090d";
    ctx.beginPath();
    ctx.moveTo(0, -27); ctx.lineTo(6, -12); ctx.lineTo(18, 5); ctx.lineTo(15, 14);
    ctx.lineTo(9, 13);  ctx.lineTo(5, 19);  ctx.lineTo(0, 17);
    ctx.lineTo(-5, 19); ctx.lineTo(-9, 13); ctx.lineTo(-15, 14); ctx.lineTo(-18, 5);
    ctx.lineTo(-6, -12);
    ctx.closePath();
    ctx.fill();

    // 3. Outer swept porcelain-ivory wings (cel-shaded L/R facets)
    ctx.fillStyle = cTop;
    ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(-5, -10); ctx.lineTo(-16, 5); ctx.lineTo(-13, 11); ctx.lineTo(-5, 8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = cMid;
    ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(5, -10); ctx.lineTo(16, 5); ctx.lineTo(13, 11); ctx.lineTo(5, 8); ctx.closePath(); ctx.fill();

    // 4. Inner raised stabilizer plates & tail skirt
    ctx.fillStyle = cMid;
    ctx.beginPath(); ctx.moveTo(-5, -8); ctx.lineTo(-10, 10); ctx.lineTo(-4, 15); ctx.lineTo(0, 13); ctx.lineTo(0, -8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = cShd;
    ctx.beginPath(); ctx.moveTo(5, -8); ctx.lineTo(10, 10); ctx.lineTo(4, 15); ctx.lineTo(0, 13); ctx.lineTo(0, -8); ctx.closePath(); ctx.fill();

    // 5. Crisp gold filigree leading edges & wingtip fins
    ctx.fillStyle = cGold;
    ctx.fillRect(-15, 4, 3, 6); ctx.fillRect(12, 4, 3, 6);
    ctx.fillRect(-4, -14, 2, 10); ctx.fillRect(2, -14, 2, 10);
    ctx.fillStyle = cHi;
    ctx.fillRect(-1, -24, 2, 16); // bright white dorsal ridge highlight

    // 6. Dark obsidian nose trim & rear twin thruster nacelles
    ctx.fillStyle = cDark;
    ctx.fillRect(-8, 10, 5, 4); ctx.fillRect(3, 10, 5, 4);
    ctx.fillRect(-2, 13, 4, 4);

    // 7. Recessed armored cockpit canopy + lunar-cyan energy core & specular glint
    ctx.fillStyle = cDark;
    ctx.fillRect(-4, -7, 8, 13);
    ctx.fillStyle = hitBlink ? "#ff8ca0" : "#6ee7ff";
    ctx.fillRect(-2, -5, 4, 6);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-2, -5, 2, 2);
    // Tiny pulsing gold core seal beneath canopy
    const coreGlow = 0.65 + Math.sin(nowSec * 5.2) * 0.35;
    ctx.fillStyle = `rgba(229, 193, 88, ${coreGlow.toFixed(2)})`;
    ctx.fillRect(-2, 2, 4, 3);

    // 8. Fine obsidian wing seam ticks & panel accents
    ctx.fillStyle = "#262b38";
    ctx.fillRect(-11, 2, 2, 4); ctx.fillRect(9, 2, 2, 4);
    ctx.fillRect(-6, -2, 2, 2); ctx.fillRect(4, -2, 2, 2);

    drawInterceptorShipBarrel(ctx, ship, nowSec, equippedWeapon);

    ctx.restore();
}

export function drawPod153(ctx, pod, ship, nowSec) {
    if (!pod || !ship || ship.dead) return;
    const bob = Math.sin(nowSec * 5.2) * 2.4;
    const rec = (pod.recoil || 0) * 18;
    const aimA = ship.angle - Math.PI / 2;
    const px = pod.x - Math.cos(aimA) * rec;
    const py = pod.y - Math.sin(aimA) * rec + bob;

    ctx.save();
    ctx.translate(px, py);

    ctx.fillStyle = "rgba(0,0,0,0.42)";
    ctx.beginPath(); ctx.ellipse(0, 14 - bob * 0.5, 8, 3.5, 0, 0, Math.PI * 2); ctx.fill();
    // Matching pilot palette: porcelain ivory · obsidian · gold filigree · lunar cyan
    ctx.fillStyle = "rgba(110, 231, 255, 0.16)";
    ctx.beginPath(); ctx.arc(0, 2, 13, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = "#e5c158";
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(4, -9); ctx.lineTo(6.5, -18); ctx.stroke();
    ctx.fillStyle = (Math.floor(nowSec * 5) % 2 === 0) ? "#6ee7ff" : "#ffffff";
    ctx.fillRect(5.3, -19.5, 2.6, 2.6);

    const armSway = Math.sin(nowSec * 4.5) * 1.6;
    ctx.strokeStyle = "#262b38";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-5, 6); ctx.lineTo(-8.5, 11 + armSway); ctx.lineTo(-5.5, 13.5 + armSway);
    ctx.moveTo(5, 6);  ctx.lineTo(8.5, 11 - armSway);  ctx.lineTo(5.5, 13.5 - armSway);
    ctx.stroke();

    // Ivory porcelain chassis shell with dark obsidian outline
    ctx.fillStyle = "#f5f1e4";
    ctx.strokeStyle = "#08090d";
    ctx.lineWidth = 2;
    ctx.fillRect(-8.5, -9.5, 17, 15.5);
    ctx.strokeRect(-8.5, -9.5, 17, 15.5);

    // Subtle right shade & gold crown trim matching pilot wings
    ctx.fillStyle = "#dad2bc";
    ctx.fillRect(0.5, -8.5, 7, 13.5);
    ctx.fillStyle = "#e5c158";
    ctx.fillRect(-7.5, -8.5, 15, 2.4);

    // Obsidian visor & bright lunar cyan optic eye
    ctx.fillStyle = "#181c26";
    ctx.fillRect(-6, -4.5, 12, 5.5);
    ctx.fillStyle = "#6ee7ff";
    ctx.fillRect(-4.5, -3, 9, 2.4);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-2, -2.5, 3, 1.4);

    // Gold filigree lower seal
    ctx.fillStyle = "#e5c158";
    ctx.fillRect(-5.5, 2.8, 11, 1.6);

    ctx.restore();
}

export function drawSlashArcs(ctx, slashes) {
    if (!slashes?.length) return;
    for (const sl of slashes) {
        const u = 1 - Math.max(0, sl.life / sl.maxLife);
        const alpha = Math.max(0, 1 - u * u);
        const startA = sl.angle - sl.arc * 0.5;
        const endA = sl.angle + sl.arc * 0.5;
        const sweepStart = sl.dir > 0 ? startA : endA;
        const sweepEnd = sl.dir > 0
            ? (startA + sl.arc * Math.min(1, 0.35 + u * 1.15))
            : (endA - sl.arc * Math.min(1, 0.35 + u * 1.15));
        const a0 = Math.min(sweepStart, sweepEnd);
        const a1 = Math.max(sweepStart, sweepEnd);
        const rOut = sl.range * (0.86 + u * 0.16);
        const rIn = sl.range * (0.34 + u * 0.42);

        ctx.save();
        ctx.translate(sl.x, sl.y);

        ctx.globalAlpha = alpha * 0.34;
        ctx.fillStyle = sl.color;
        ctx.beginPath();
        ctx.arc(0, 0, rOut, a0, a1);
        ctx.arc(0, 0, Math.max(8, rIn), a1, a0, true);
        ctx.closePath();
        ctx.fill();

        ctx.globalAlpha = alpha * 0.85;
        ctx.strokeStyle = "#08090c";
        ctx.lineWidth = 7 * (1 - u * 0.5);
        ctx.beginPath(); ctx.arc(0, 0, rOut, a0, a1); ctx.stroke();

        ctx.globalAlpha = alpha;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 4.2 * (1 - u * 0.45);
        ctx.beginPath(); ctx.arc(0, 0, rOut, a0, a1); ctx.stroke();

        ctx.globalAlpha = alpha * 0.85;
        ctx.strokeStyle = sl.isGreatsword ? "#e5c158" : "#0b0c12";
        ctx.lineWidth = (sl.isGreatsword ? 4.4 : 2.6) * (1 - u * 0.35);
        ctx.beginPath(); ctx.arc(0, 0, rOut * 0.85, a0 + 0.05, a1 - 0.05); ctx.stroke();

        ctx.restore();
    }
}

export function drawDelayedSlashes(ctx, delayedSlashes, nowSec) {
    if (!delayedSlashes?.length) return;
    for (const ds of delayedSlashes) {
        const u = 1 - Math.max(0, ds.timer / Math.max(0.01, ds.maxTimer));
        const len = (ds.isFull ? 44 : 28) * (0.72 + u * 0.42);
        const w = (ds.isFull ? 3.8 : 2.6) * (1 - u * 0.35);
        const tremble = u > 0.65 ? (Math.random() - 0.5) * 3 : 0;

        ctx.save();
        ctx.translate(ds.x + tremble, ds.y + tremble);

        ctx.strokeStyle = `rgba(255, 255, 255, ${(0.35 + u * 0.55).toFixed(2)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, 26 * (1.15 - u * 0.35), 0, Math.PI * 2);
        ctx.stroke();

        for (const offA of [-0.42, 0.58]) {
            ctx.save();
            ctx.rotate(ds.angle + offA);
            ctx.strokeStyle = "#08090c";
            ctx.lineWidth = w + 3;
            ctx.beginPath(); ctx.moveTo(-len, 0); ctx.lineTo(len, 0); ctx.stroke();

            ctx.strokeStyle = u > 0.72 ? "#ffe596" : "#ffffff";
            ctx.lineWidth = w;
            ctx.beginPath(); ctx.moveTo(-len, 0); ctx.lineTo(len, 0); ctx.stroke();
            ctx.restore();
        }
        const sparkR = 3 + u * 5 + Math.sin(nowSec * 36) * 1.5;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(0, 0, Math.max(1.5, sparkR), 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    }
}
