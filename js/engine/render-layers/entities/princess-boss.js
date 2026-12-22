// Gothic-Porcelain Masterpiece Renderer — La Princesa Muy Muy Muy Malvada
// Aesthetic: NieR:Automata (Simone) × Furina (Porcelain Grief) × Revenant (Nightreign Doll & Skull)
// STRICTLY ZERO NEON: warm alabaster, antique brass, dried wine velvet, moonlight silver & dusty frost-mist.

const PAL = {
    ink: "#140f14",
    porcelain: "#efe6d8",
    porcelainMid: "#d4c7b7",
    porcelainShade: "#9e9082",
    ashPorcelain: "#dcd8d4",
    ashShade: "#8a8586",
    velvetDeep: "#2b1019",
    velvet: "#4a1726",
    velvetLit: "#6a2236",
    plum: "#231726",
    goldDark: "#7d6030",
    gold: "#c9a658",
    goldLit: "#f0d898",
    thread: "#781c2c",
    threadKnot: "#d8c4b0",
    hairDark: "#6a7284",
    hair: "#b8becb",
    hairLit: "#e6e8f0",
    bone: "#c8c2b8",
    boneDark: "#5e5854",
    skullVoid: "#17141e",
    mist: "#9eb8cb",      // Muted watercolor frost-blue (NOT neon!)
    mistSoft: "#c4d6e2"
};

// Analytic 2-bone Inverse Kinematics so every arm has a REAL Upper Arm -> ELBOW -> Forearm -> Wrist!
function solveArmIK(sx, sy, hx, hy, L1, L2, bendDir) {
    const dx = hx - sx;
    const dy = hy - sy;
    const dRaw = Math.hypot(dx, dy) || 1;
    const minD = Math.abs(L1 - L2) + 8;
    const maxD = L1 + L2 - 4;
    const d = Math.max(minD, Math.min(maxD, dRaw));

    const baseAng = Math.atan2(dy, dx);
    const cosA = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d);
    const angA = Math.acos(Math.max(-1, Math.min(1, cosA)));
    const elbowAng = baseAng + bendDir * angA;

    return {
        ex: sx + Math.cos(elbowAng) * L1,
        ey: sy + Math.sin(elbowAng) * L1,
        ux: sx + (dx / dRaw) * d,
        uy: sy + (dy / dRaw) * d
    };
}

function drawFineSilkThread(ctx, x1, y1, x2, y2, alpha = 0.45, thick = 1.25, hasBead = false) {
    ctx.save();
    ctx.strokeStyle = `rgba(125, 28, 44, ${alpha.toFixed(2)})`;
    ctx.lineWidth = thick;
    ctx.beginPath();
    const mx = (x1 + x2) * 0.5 + Math.sin(y2 * 0.015) * 2.5;
    const my = (y1 + y2) * 0.5;
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(mx, my, x2, y2);
    ctx.stroke();
    if (hasBead) {
        ctx.fillStyle = PAL.gold;
        ctx.beginPath(); ctx.arc(mx, my, 2.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
}

// Sculpted tapered porcelain limb segment (wider at proximal end, slender at distal end!)
function drawTaperedSegment(ctx, x0, y0, x1, y1, w0, w1, fillCol, shadeCol, outlineCol) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;

    ctx.beginPath();
    ctx.moveTo(x0 + nx * w0, y0 + ny * w0);
    ctx.lineTo(x1 + nx * w1, y1 + ny * w1);
    ctx.lineTo(x1 - nx * w1, y1 - ny * w1);
    ctx.lineTo(x0 - nx * w0, y0 - ny * w0);
    ctx.closePath();
    ctx.fillStyle = fillCol;
    ctx.fill();
    ctx.strokeStyle = outlineCol;
    ctx.lineWidth = 2.0;
    ctx.stroke();

    // Soft sculpted shade along bottom/outer edge for genuine 3D form
    ctx.beginPath();
    ctx.moveTo(x0 - nx * (w0 * 0.15), y0 - ny * (w0 * 0.15));
    ctx.lineTo(x1 - nx * (w1 * 0.15), y1 - ny * (w1 * 0.15));
    ctx.lineTo(x1 - nx * w1 * 0.9, y1 - ny * w1 * 0.9);
    ctx.lineTo(x0 - nx * w0 * 0.9, y0 - ny * w0 * 0.9);
    ctx.closePath();
    ctx.fillStyle = shadeCol;
    ctx.fill();
}

function drawArticulatedDollArm(ctx, sx, sy, hx, hy, isRight, nowSec, broken = false) {
    // When severed, draw only a fragile broken porcelain stump dangling limply from the shoulder (never stretched across the floor!)
    if (broken) {
        const sway = Math.sin(nowSec * 1.4 + (isRight ? 1.5 : 0)) * 5;
        const stubX = sx + (isRight ? 28 : -28) + sway * 0.4;
        const stubY = sy + 64;
        ctx.save();
        drawFineSilkThread(ctx, sx + (isRight ? 8 : -8), -480, sx + (isRight ? 8 : -8), sy + 8, 0.24, 1.0, false);
        ctx.fillStyle = "#382228";
        ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.ellipse(sx, sy, 22, 18, isRight ? 0.35 : -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = PAL.goldDark;
        ctx.beginPath(); ctx.arc(sx, sy, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        drawTaperedSegment(ctx, sx, sy, stubX, stubY, 11.5, 6.2, "#6d6562", "#474140", PAL.ink);
        // Snapped porcelain crack cap + dangling broken burgundy thread
        ctx.strokeStyle = PAL.thread; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(stubX, stubY); ctx.quadraticCurveTo(stubX + sway, stubY + 18, stubX - sway * 0.6, stubY + 34); ctx.stroke();
        ctx.restore();
        return;
    }

    const dRaw = Math.hypot(hx - sx, hy - sy) || 1;
    // Detached Exo-Ares-style porcelain limbs: floating shoulder anchor -> outward elbow -> stage-roaming hand!
    const L1 = Math.max(155, dRaw * 0.56);
    const L2 = Math.max(160, dRaw * 0.58);
    const bendDir = isRight ? -1 : 1; // Elbows arch gracefully outward away from torso!
    const { ex, ey } = solveArmIK(sx, sy, hx, hy, L1, L2, bendDir);

    const fillMain = isRight ? PAL.ashPorcelain : PAL.porcelain;
    const fillShade = isRight ? PAL.ashShade : PAL.porcelainMid;
    const angFore = Math.atan2(hy - ey, hx - ex);

    ctx.save();
    // Separate ceiling silk strings suspending the floating shoulder, elbow & wrist!
    drawFineSilkThread(ctx, sx, -480, sx, sy - 10, 0.44, 1.3, true);
    drawFineSilkThread(ctx, ex, -480, ex, ey - 8, 0.42, 1.25, true);
    drawFineSilkThread(ctx, hx, -480, hx, hy - 18, 0.48, 1.35, false);

    // 1. Ornate lace puff sleeve & brass shoulder ball-joint
    ctx.fillStyle = PAL.velvet;
    ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(sx, sy, 22, 18, isRight ? 0.35 : -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = PAL.gold;
    ctx.beginPath(); ctx.arc(sx, sy, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // 2. Sculpted UPPER ARM (Shoulder -> Elbow)
    drawTaperedSegment(ctx, sx, sy, ex, ey, 12.5, 9.5, fillMain, fillShade, PAL.ink);
    // Decorative gold seam band halfway up upper arm
    const uxM = (sx + ex) * 0.5, uyM = (sy + ey) * 0.5;
    ctx.fillStyle = PAL.gold;
    ctx.beginPath(); ctx.arc(uxM, uyM, 4.5, 0, Math.PI * 2); ctx.fill();

    // 3. Sculpted FOREARM (Elbow -> Wrist)
    drawTaperedSegment(ctx, ex, ey, hx, hy, 10.5, 7.2, fillMain, fillShade, PAL.ink);

    // Subtle crimson ribbon wrap around left forearm / antique fissure lines on right forearm
    const fxM = (ex + hx) * 0.52, fyM = (ey + hy) * 0.52;
    if (!isRight) {
        ctx.save();
        ctx.translate(fxM, fyM);
        ctx.rotate(angFore + Math.PI / 2);
        ctx.fillStyle = PAL.thread;
        ctx.fillRect(-10, -4, 20, 4.5);
        ctx.fillRect(-9, 3, 18, 3.5);
        ctx.restore();
    } else {
        ctx.strokeStyle = "rgba(38, 42, 58, 0.72)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(ex + 6, ey + 14);
        ctx.lineTo(fxM - 3, fyM);
        ctx.lineTo(hx + 2, hy - 18);
        ctx.stroke();
    }

    // 4. REAL ARTICULATED ELBOW BALL-JOINT (antique brass & ivory sphere + ribbon bow!)
    ctx.save();
    ctx.translate(ex, ey);
    ctx.fillStyle = PAL.ink;
    ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PAL.porcelainMid;
    ctx.beginPath(); ctx.arc(0, 0, 11.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = PAL.goldDark; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(0, 0, 8.2, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = PAL.gold;
    ctx.beginPath(); ctx.arc(0, 0, 3.4, 0, Math.PI * 2); ctx.fill();
    // Tiny drooping burgundy bow knot tied onto the elbow joint!
    ctx.fillStyle = PAL.thread;
    ctx.beginPath(); ctx.ellipse(-7, 10, 6, 3.2, -0.45, 0, Math.PI * 2); ctx.ellipse(7, 10, 6, 3.2, 0.45, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-2, 10, 4, 14);
    ctx.restore();

    // 5. Victorian lace cuff ruffle at the wrist
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(angFore - Math.PI / 2);
    ctx.fillStyle = "#efe8dc";
    ctx.strokeStyle = PAL.ink; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, -14, 14, 6.5, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = PAL.gold;
    ctx.fillRect(-10, -18, 20, 4);
    ctx.restore();

    ctx.restore();
}

function drawSculptedDollHand(ctx, hx, hy, isRight, pose, flash, broken, nowSec, scale = 1) {
    ctx.save();
    ctx.translate(hx, hy);
    ctx.scale(scale, scale);

    if (broken) {
        ctx.rotate(isRight ? 0.52 : -0.52);
        ctx.globalAlpha = 0.72;
    }

    // Soft grounded shadow pool
    ctx.fillStyle = "rgba(8, 5, 10, 0.40)";
    ctx.beginPath(); ctx.ellipse(0, 34, 30, 9, 0, 0, Math.PI * 2); ctx.fill();

    const baseCol = flash ? "#ffffff" : (broken ? "#6e6662" : (isRight ? PAL.ashPorcelain : PAL.porcelain));
    const shadeCol = broken ? "#474240" : (isRight ? PAL.ashShade : PAL.porcelainMid);
    const knuckleCol = PAL.goldDark;

    // Wrist joint ball
    ctx.fillStyle = shadeCol; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, -10, 8.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Sculpted palm (wider at knuckles, slender at wrist)
    ctx.fillStyle = baseCol; ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-14, -8); ctx.lineTo(14, -8);
    ctx.quadraticCurveTo(22, 8, 17, 18);
    ctx.lineTo(0, 22);
    ctx.lineTo(-17, 18);
    ctx.quadraticCurveTo(-22, 8, -14, -8);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Subtle sculpt shading inside palm
    ctx.fillStyle = shadeCol;
    ctx.beginPath(); ctx.ellipse(0, 9, 10, 7, 0, 0, Math.PI * 2); ctx.fill();

    // 5 graceful 2-knuckle articulated porcelain fingers!
    const spread = pose === "laser" || pose === "slam" ? 1.24 : (pose === "summon" ? 0.78 : 1.0);
    const curl = pose === "slam" ? 0.72 : 1.0;
    const fingers = [
        [-16, 4,  -26 * spread, 15 * curl, -30 * spread, 25 * curl], // Thumb
        [-12, 16, -18 * spread, 31 * curl, -20 * spread, 45 * curl],
        [-3,  19, -4 * spread,  36 * curl, -4 * spread,  51 * curl],
        [6,   19, 8 * spread,   35 * curl, 10 * spread,  49 * curl],
        [15,  15, 22 * spread,  28 * curl, 26 * spread,  40 * curl]
    ];
    for (const [x0, y0, mx, my, x1, y1] of fingers) {
        ctx.lineCap = "round";
        ctx.strokeStyle = PAL.ink; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(mx, my); ctx.lineTo(x1, y1); ctx.stroke();
        ctx.strokeStyle = baseCol; ctx.lineWidth = 4.2;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(mx, my); ctx.lineTo(x1, y1); ctx.stroke();
        // Brass ball knuckle joints!
        ctx.fillStyle = knuckleCol;
        ctx.beginPath(); ctx.arc(mx, my, 2.0, 0, Math.PI * 2); ctx.fill();
    }

    // Center palm ornament: Left = carved velvet/gold brooch | Right = antique brass prism lantern!
    if (!isRight) {
        ctx.fillStyle = PAL.velvet; ctx.strokeStyle = PAL.gold; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(0, -1); ctx.lineTo(6, 7); ctx.lineTo(0, 15); ctx.lineTo(-6, 7); ctx.closePath();
        ctx.fill(); ctx.stroke();
    } else if (!broken) {
        const charging = pose === "laser";
        const glowR = charging ? 22 + Math.sin(nowSec * 16) * 4 : 11;
        const g = ctx.createRadialGradient(0, 7, 2, 0, 7, glowR);
        g.addColorStop(0, charging ? "rgba(255, 240, 198, 0.92)" : "rgba(196, 214, 226, 0.65)");
        g.addColorStop(1, "rgba(158, 184, 203, 0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 7, glowR, 0, Math.PI * 2); ctx.fill();
        // Antique brass lens bezel
        ctx.strokeStyle = PAL.gold; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 7, 7, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = charging ? "#fff7de" : PAL.mistSoft;
        ctx.beginPath(); ctx.arc(0, 7, 4, 0, Math.PI * 2); ctx.fill();
    }

    ctx.restore();
}

export function drawPrincessTorso(ctx, e, nowSec, flash, armsAlive = 2) {
    const isP2 = e.phase >= 2;
    const isDying = Boolean(e.dying);
    const deathT = e.deathT || 0;
    const bob = isDying ? Math.sin(deathT * 8) * Math.max(0, 1 - deathT * 0.7) * 3 : Math.sin(nowSec * 1.9) * 5;
    // Periodic eerie marionette head-tilt twitch!
    const twitchPulse = !isDying && !e.introActive ? Math.pow(Math.max(0, Math.sin(nowSec * 0.92)), 24) : 0;
    const tilt = (e.tiltAngle || 0) + Math.sin(nowSec * 0.9) * 0.02 + twitchPulse * 0.14;
    const introHeadLift = e.introActive ? Math.max(0, Math.min(1, ((e.introT || 0) - 1.1) / 1.15)) : 1;
    const deathBow = isDying ? Math.max(0, Math.min(1, (deathT - 0.6) / 1.4)) : 0;
    const p2Shatter = Boolean(e.p2CinemaActive && (e.p2CinemaT || 0) < 0.52);
    const showSkull = isP2 && !p2Shatter;
    const stringsAlive = !(isDying && deathT > 0.35);

    ctx.save();
    ctx.translate(e.x, e.y + bob);
    ctx.rotate(tilt);
    ctx.scale(1.36, 1.36); // Monumental, imposing presence above the stage!

    // 1. Muted dried-burgundy suspension strings climbing straight into the dark flies (snap on death!)
    if (stringsAlive) {
        drawFineSilkThread(ctx, -46, -12, -78, -320, 0.50, 1.3, true);
        drawFineSilkThread(ctx, 46, -12, 78, -320, 0.50, 1.3, true);
        drawFineSilkThread(ctx, -18, -68, -28, -320, 0.36, 1.0, false);
        drawFineSilkThread(ctx, 18, -68, 28, -320, 0.36, 1.0, false);
    } else {
        // Snapped limp cords fluttering slowly downward
        const fall = Math.min(34, (deathT - 0.35) * 28);
        drawFineSilkThread(ctx, -46, -12, -62, -48 + fall, 0.35, 1.1, false);
        drawFineSilkThread(ctx, 46, -12, 62, -48 + fall, 0.35, 1.1, false);
    }

    // 2. Soft dark velvet shadow halo & dried crimson silk fan behind shoulders (no neon glow!)
    const bh = ctx.createRadialGradient(0, -10, 16, 0, -10, isP2 ? 105 : 88);
    bh.addColorStop(0, "rgba(14, 8, 16, 0.88)");
    bh.addColorStop(0.6, isP2 ? "rgba(74, 22, 34, 0.28)" : "rgba(38, 16, 28, 0.24)");
    bh.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = bh; ctx.beginPath(); ctx.arc(0, -10, isP2 ? 105 : 88, 0, Math.PI * 2); ctx.fill();

    // Draped torn silk ribbons curling gracefully behind her waist
    const ribCnt = isP2 ? 10 : 6;
    for (let k = 0; k < ribCnt; k++) {
        const a = (Math.PI * 2 * k) / ribCnt + Math.sin(nowSec * 1.1 + k) * 0.06;
        const len = (isP2 ? 64 : 50) + (k % 2) * 14;
        ctx.strokeStyle = k % 2 === 0 ? (isP2 ? "#6e1c2b" : "#4a1726") : "#19101c";
        ctx.lineWidth = k % 2 === 0 ? 3 : 4.5;
        ctx.beginPath();
        ctx.moveTo(0, -8);
        ctx.quadraticCurveTo(Math.cos(a + 0.25) * len * 0.55, Math.sin(a + 0.25) * len * 0.55 - 8, Math.cos(a) * len, Math.sin(a) * len - 6);
        ctx.stroke();
    }

    // 3. Cathedral-like Victorian Opera Gown (Furina × Simone grandeur!)
    ctx.fillStyle = flash ? "#ffffff" : PAL.velvetDeep;
    ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-54, -14);
    ctx.lineTo(54, -14);
    ctx.quadraticCurveTo(78, 30, 68, 66);
    ctx.lineTo(30, 50);
    ctx.lineTo(0, 72);
    ctx.lineTo(-30, 50);
    ctx.lineTo(-68, 66);
    ctx.quadraticCurveTo(-78, 30, -54, -14);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Layered outer wine-velvet pleats
    ctx.fillStyle = flash ? "#fff" : PAL.velvet;
    ctx.beginPath();
    ctx.moveTo(-36, -12); ctx.lineTo(-14, -12); ctx.lineTo(-22, 54); ctx.lineTo(-52, 58); ctx.closePath();
    ctx.moveTo(36, -12); ctx.lineTo(14, -12); ctx.lineTo(22, 54); ctx.lineTo(52, 58); ctx.closePath();
    ctx.fill();

    // Ivory laced center bodice panel + antique champagne gold embroidery
    ctx.fillStyle = flash ? "#fff" : (isP2 ? "#d2cfd0" : PAL.porcelain);
    ctx.beginPath(); ctx.moveTo(-19, -12); ctx.lineTo(19, -12); ctx.lineTo(13, 46); ctx.lineTo(-13, 46); ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.strokeStyle = PAL.gold; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-14, -4); ctx.lineTo(14, 10); ctx.moveTo(14, -4); ctx.lineTo(-14, 10);
    ctx.moveTo(-12, 16); ctx.lineTo(12, 30); ctx.moveTo(12, 16); ctx.lineTo(-12, 30);
    ctx.stroke();

    // Delicate pearl necklace strands across collarbone
    ctx.strokeStyle = "rgba(242, 232, 214, 0.72)"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(0, -14, 24, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -12, 31, 0.12 * Math.PI, 0.88 * Math.PI); ctx.stroke();

    // Antique gold heart-seal core (shows Skeletron shield subtly — NOT neon!)
    if (armsAlive > 0) {
        ctx.save();
        ctx.strokeStyle = armsAlive === 2 ? "rgba(216, 180, 88, 0.44)" : "rgba(216, 180, 88, 0.22)";
        ctx.lineWidth = armsAlive === 2 ? 2.4 : 1.4;
        ctx.setLineDash(armsAlive === 2 ? [14, 6] : [8, 10]);
        ctx.beginPath(); ctx.arc(0, 6, 62, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
    }
    ctx.fillStyle = isP2 ? PAL.mist : PAL.gold;
    ctx.strokeStyle = PAL.ink; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(7, 5); ctx.lineTo(0, 16); ctx.lineTo(-7, 5); ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Pleated high Victorian lace collar
    ctx.fillStyle = PAL.porcelain; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(0, -19, 34, 9.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = PAL.goldDark; ctx.lineWidth = 1.2;
    for (let cx = -24; cx <= 24; cx += 8) {
        ctx.beginPath(); ctx.moveTo(cx, -26); ctx.lineTo(cx, -12); ctx.stroke();
    }

    // 4. Sweeping Gothic Hair & Uncanny Porcelain Mask Head (lifts on intro, bows peacefully on death!)
    const swayA = Math.sin(nowSec * 1.25) * 4.5;
    const swayB = Math.sin(nowSec * 1.7 + 1.1) * 6;
    ctx.save();
    ctx.translate(0, (1 - introHeadLift) * 11 + deathBow * 13);
    ctx.rotate((1 - introHeadLift) * 0.08 + deathBow * 0.14 + twitchPulse * -0.18);

    // 4a. Deep midnight-indigo back hair mantle billowing dramatically past her waist!
    ctx.fillStyle = flash ? "#fff" : "#222436";
    ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-26, -66);
    ctx.bezierCurveTo(-62, -52, -74, 4, -58 + swayA, 52);
    ctx.quadraticCurveTo(-44 + swayB, 34, -36, 48);
    ctx.quadraticCurveTo(-18, 28, 0, 56 + swayA * 0.5);
    ctx.quadraticCurveTo(18, 28, 36, 48);
    ctx.quadraticCurveTo(44 - swayB, 34, 58 - swayA, 52);
    ctx.bezierCurveTo(74, 4, 62, -52, 26, -66);
    ctx.quadraticCurveTo(0, -86, -26, -66);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // 4b. Sculpted moonlight-silver cascading wing curls framing both flanks
    const sideLocks = [
        [-29, -56, -56, -24, -64 + swayA, 22, -48 + swayB, 46, -40, 12],
        [ 29, -56,  56, -24,  64 - swayA, 22,  48 - swayB, 46,  40, 12],
        [-24, -52, -44, -18, -42 + swayB * 0.7, 28, -32 + swayA, 56, -22, 16],
        [ 24, -52,  44, -18,  42 - swayB * 0.7, 28,  32 - swayA, 56,  22, 16]
    ];
    for (const [x0, y0, c1x, c1y, c2x, c2y, tx, ty, bx, by] of sideLocks) {
        ctx.fillStyle = flash ? "#fff" : PAL.hair;
        ctx.strokeStyle = "#2d3144"; ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.bezierCurveTo(c1x, c1y, c2x, c2y, tx, ty);
        ctx.quadraticCurveTo(bx, by, x0 * 0.72, y0 + 18);
        ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // 4c. Glossy ivory hair ribbon sheen sweeps on outer curves
    ctx.strokeStyle = flash ? "#fff" : PAL.hairLit; ctx.lineWidth = 2.6; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-22, -62); ctx.quadraticCurveTo(-48, -30, -48 + swayA * 0.5, 6);
    ctx.moveTo(22, -62);  ctx.quadraticCurveTo(48, -30, 48 - swayA * 0.5, 6);
    ctx.stroke();

    // 4d. Elongated, austere porcelain mask (unnatural stillness, zero anime cute!)
    ctx.fillStyle = flash ? "#fff" : "#ebe3d8";
    ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.ellipse(0, -40, 19.5, 25.5, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    if (!showSkull) {
        // UNCANNY MASK: Asymmetric hollow eye cutouts, NO nose, stitched over-wide smile!
        // Left eye: too-tall narrow slanted vertical teardrop void
        ctx.fillStyle = "#09080e";
        ctx.beginPath();
        ctx.moveTo(-9, -51);
        ctx.bezierCurveTo(-15.5, -46, -13.5, -35, -8.5, -33);
        ctx.bezierCurveTo(-4, -36, -5, -46, -9, -51);
        ctx.closePath(); ctx.fill();

        // Right eye: wider off-level unblinking dead circle (deliberately misaligned!)
        ctx.beginPath();
        ctx.ellipse(9.5, -43.5, 6.2, 5.2, 0.22, 0, Math.PI * 2);
        ctx.fill();

        // Unsettling tiny off-center trembling pinpoints staring directly out
        const jx = Math.sin(nowSec * 19) * 0.45;
        ctx.fillStyle = "#d8e0ea";
        ctx.beginPath(); ctx.arc(-9.2 + jx, -41.5, 1.3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(10.6 - jx, -44.2, 1.6, 0, Math.PI * 2); ctx.fill();

        // Eerily blank mid-face — just two tiny vertical needle pinholes instead of a nose
        ctx.fillStyle = "#2b252c";
        ctx.fillRect(-2.2, -33, 1.2, 3.2);
        ctx.fillRect(1.4, -32.2, 1.2, 3.0);

        // Over-wide asymmetrical stitched smile curving unnaturally high up the left cheek
        ctx.strokeStyle = "#191016"; ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.moveTo(-14.5, -26.5);
        ctx.quadraticCurveTo(-1, -18, 13.5, -29.5);
        ctx.stroke();
        // Thin vertical porcelain suture stitches across the sealed grin
        ctx.lineWidth = 1.1;
        for (const [sx, sy] of [[-10, -24.5], [-5, -22.8], [0, -22.2], [5, -23.2], [10, -26.2]]) {
            ctx.beginPath(); ctx.moveTo(sx, sy - 2.6); ctx.lineTo(sx, sy + 2.6); ctx.stroke();
        }

        // Right-temple hairline crack (spreads violently during Phase 2 shatter beat!)
        ctx.strokeStyle = p2Shatter ? "rgba(18, 14, 24, 0.96)" : "rgba(42, 34, 40, 0.65)";
        ctx.lineWidth = p2Shatter ? 2.4 : 1.3;
        ctx.beginPath(); ctx.moveTo(11, -60); ctx.lineTo(7, -48); ctx.lineTo(14, -36);
        if (p2Shatter || isDying) {
            ctx.moveTo(7, -48); ctx.lineTo(0, -40); ctx.lineTo(6, -26); ctx.lineTo(1, -16);
            ctx.moveTo(14, -36); ctx.lineTo(19, -31);
            ctx.moveTo(0, -40); ctx.lineTo(-9, -34);
        }
        ctx.stroke();
    } else {
        // PHASE 2: Mask shatters open into cavernous void, misaligned elongated teeth & glass tears!
        ctx.fillStyle = PAL.skullVoid;
        ctx.beginPath();
        ctx.ellipse(0, -40, 19.5, 25.5, 0, -0.45 * Math.PI, 0.45 * Math.PI);
        ctx.lineTo(1, -15); ctx.lineTo(5, -28); ctx.lineTo(-2, -41); ctx.lineTo(5, -54);
        ctx.closePath(); ctx.fill();

        // Jagged bone fracture edge
        ctx.strokeStyle = PAL.bone; ctx.lineWidth = 1.9;
        ctx.beginPath(); ctx.moveTo(4, -54); ctx.lineTo(-2, -41); ctx.lineTo(5, -28); ctx.lineTo(1, -15); ctx.stroke();
        // Oversized cavernous right orbit
        ctx.fillStyle = "#06050b";
        ctx.beginPath(); ctx.ellipse(9.5, -42, 6.8, 7.6, 0.14, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = `rgba(196, 214, 226, ${(0.55 + Math.sin(nowSec * 7) * 0.25).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(9.8, -42.5, 1.9, 0, Math.PI * 2); ctx.fill();

        // Misaligned elongated porcelain/bone teeth row (deeply unsettling!)
        ctx.fillStyle = PAL.bone;
        for (const [tx, ty, th] of [[3, -27, 6], [6.5, -28, 7.5], [10, -26.5, 5.5], [13.5, -28, 6.5]]) {
            ctx.fillRect(tx, ty, 2.2, th);
        }

        // Drifting watercolor frost-mist curling up out of the empty cavity
        for (let k = 0; k < 4; k++) {
            const p = (nowSec * 0.55 + k * 0.25) % 1;
            ctx.fillStyle = `rgba(158, 184, 203, ${(Math.sin(p * Math.PI) * 0.28).toFixed(2)})`;
            ctx.beginPath(); ctx.arc(10 + Math.sin(nowSec * 2 + k) * 5, -44 - p * 32, 4 + p * 6, 0, Math.PI * 2); ctx.fill();
        }

        // Left eye: stretched hollow vertical void weeping heavy liquid glass-silver streams!
        ctx.fillStyle = "#09080e";
        ctx.beginPath();
        ctx.moveTo(-9, -51);
        ctx.bezierCurveTo(-15.5, -46, -13.5, -35, -8.5, -33);
        ctx.bezierCurveTo(-4, -36, -5, -46, -9, -51);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#e6eef6";
        ctx.beginPath(); ctx.arc(-8.8, -42, 1.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "rgba(196, 214, 226, 0.80)";
        ctx.fillRect(-10, -34, 2.8, 22);
        const dropY = -16 + ((nowSec * 40) % 26);
        ctx.beginPath(); ctx.ellipse(-8.6, dropY, 1.8, 3.6, 0, 0, Math.PI * 2); ctx.fill();
    }

    // 4e. Asymmetric Hime-Cut Front Bangs framing the eerie porcelain mask + antique gold hairpins!
    ctx.fillStyle = flash ? "#fff" : PAL.hair;
    ctx.strokeStyle = "#2b2f42"; ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-21, -56); ctx.quadraticCurveTo(-18, -40, -15, -24); ctx.lineTo(-22, -32); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(21, -56);  ctx.quadraticCurveTo(19, -38, 16, -24);  ctx.lineTo(23, -34);  ctx.closePath(); ctx.fill(); ctx.stroke();
    // Swept jagged crown bangs partially parting over the left temple
    ctx.fillStyle = flash ? "#fff" : PAL.hairLit;
    ctx.beginPath();
    ctx.moveTo(-20, -60); ctx.lineTo(-10, -49); ctx.lineTo(-5, -57); ctx.lineTo(2, -46); ctx.lineTo(8, -56); ctx.lineTo(19, -59);
    ctx.quadraticCurveTo(0, -76, -20, -60);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Tiny antique gold hairpins tucked into left bangs
    ctx.strokeStyle = PAL.goldLit; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-16, -48); ctx.lineTo(-9, -45); ctx.moveTo(-17, -44); ctx.lineTo(-10, -42); ctx.stroke();

    // Revenant Floral Wreath & Antique Tarnished Filigree Tiara
    ctx.save();
    ctx.translate(0, -63);
    ctx.rotate(isP2 ? -0.11 : -0.03);
    // Dangling brass coin chains beside hair
    for (const sx of [-22, 22]) {
        ctx.strokeStyle = PAL.gold; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(sx, 8); ctx.lineTo(sx, 28 + Math.sin(nowSec * 2 + sx) * 2); ctx.stroke();
        ctx.fillStyle = PAL.goldLit;
        ctx.beginPath(); ctx.arc(sx, 28 + Math.sin(nowSec * 2 + sx) * 2, 3.2, 0, Math.PI * 2); ctx.fill();
    }
    // Dusty pale-blue & cream paper roses along brow
    for (const [fx, fy, col] of [[-15, 4, PAL.mist], [-7, 1, PAL.porcelain], [0, 0, "#7c94a8"], [7, 1, PAL.porcelain], [15, 4, PAL.mist]]) {
        ctx.fillStyle = col; ctx.strokeStyle = "#3a3846"; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(fx, fy, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    // Slender tarnished-brass filigree tiara arches
    ctx.strokeStyle = PAL.gold; ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-14, -2); ctx.lineTo(-17, -17); ctx.lineTo(-7, -7);
    ctx.lineTo(0, -23);
    ctx.lineTo(7, -7); ctx.lineTo(17, -17); ctx.lineTo(14, -2);
    ctx.stroke();
    ctx.restore();

    ctx.restore(); // end head
    ctx.restore(); // end torso
}

export function drawPrincessComposite(ctx, enemies, nowSec) {
    const core = enemies.find((e) => e && e.kind === "theater_princess");
    if (!core) return;
    const armL = enemies.find((e) => e && e.kind === "princess_arm_left");
    const armR = enemies.find((e) => e && e.kind === "princess_arm_right");
    const armsAlive = (armL && !armL.broken && armL.hp > 0 ? 1 : 0) + (armR && !armR.broken && armR.hp > 0 ? 1 : 0);

    // Graceful fade-out dissolve during the final second of the dying cinematic
    const fadeAlpha = core.dying
        ? Math.max(0, 1 - Math.max(0, ((core.deathT || 0) - 3.15) / 1.15))
        : 1;
    if (fadeAlpha <= 0.01) return;

    ctx.save();
    ctx.globalAlpha = fadeAlpha;

    // Detached Exo-Ares-style floating arm origins perched separately high on left & right of the stage!
    const introArmLift = core.introActive
        ? -420 + (202) * (1 - Math.pow(1 - Math.max(0, Math.min(1, ((core.introT || 0) - 0.65) / 1.2)), 3))
        : -218;
    const sxL = -355 + Math.sin(nowSec * 1.15) * 8;
    const syL = introArmLift + Math.cos(nowSec * 1.4) * 6;
    const sxR = 355 + Math.sin(nowSec * 1.15 + 1.4) * 8;
    const syR = introArmLift + Math.cos(nowSec * 1.4 + 1.2) * 6;

    // 1. Slam floor sigil (antique rose clockwork seal — drawn beneath arms!)
    if (armL && !armL.broken && armL.slamTelegraph) {
        const s = armL.slamTelegraph;
        const u = Math.max(0, Math.min(1, s.t / s.dur));
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.fillStyle = `rgba(42, 16, 26, ${(0.18 + u * 0.28).toFixed(2)})`;
        ctx.beginPath(); ctx.ellipse(0, 0, s.r, s.r * 0.72, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = PAL.gold; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(0, 0, s.r, s.r * 0.72, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([6, 6]);
        ctx.strokeStyle = "rgba(240, 216, 152, 0.52)"; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.ellipse(0, 0, s.r * 0.82, s.r * 0.59, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        // Four tiny gilded cardinal diamond marks around the opera seal
        ctx.fillStyle = PAL.goldLit;
        for (const [dx, dy] of [[s.r, 0], [-s.r, 0], [0, s.r * 0.72], [0, -s.r * 0.72]]) {
            ctx.beginPath(); ctx.moveTo(dx, dy - 4); ctx.lineTo(dx + 4, dy); ctx.lineTo(dx, dy + 4); ctx.lineTo(dx - 4, dy); ctx.closePath(); ctx.fill();
        }
        ctx.strokeStyle = u > 0.75 ? PAL.goldLit : "rgba(200, 124, 134, 0.85)";
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.ellipse(0, 0, s.r * (1 - u), s.r * 0.72 * (1 - u), 0, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
    }

    // 2. Articulated 2-bone IK limbs (REAL shoulders, elbows, ball-joints & forearms!)
    if (armL) drawArticulatedDollArm(ctx, sxL, syL, armL.x, armL.y, false, nowSec, Boolean(armL.broken));
    if (armR) drawArticulatedDollArm(ctx, sxR, syR, armR.x, armR.y, true, nowSec, Boolean(armR.broken));

    // 3. Towering central torso & face
    drawPrincessTorso(ctx, core, nowSec, (core.hitFlash || 0) > 0, armsAlive);

    // 4. Sculpted porcelain doll hands in front
    if (armL) {
        drawSculptedDollHand(ctx, armL.x, armL.y, false, armL.pose || "idle", (armL.hitFlash || 0) > 0, Boolean(armL.broken), nowSec, 1.15);
        if (!armL.broken && armL.hp > 0 && armL.hp < armL.maxHp) {
            const pct = Math.max(0, Math.min(1, armL.hp / armL.maxHp));
            ctx.fillStyle = "rgba(14, 10, 16, 0.82)"; ctx.fillRect(armL.x - 28, armL.y + 54, 56, 4);
            ctx.fillStyle = PAL.porcelain; ctx.fillRect(armL.x - 27, armL.y + 55, 54 * pct, 2);
        }
    }
    if (armR) {
        drawSculptedDollHand(ctx, armR.x, armR.y, true, armR.pose || "idle", (armR.hitFlash || 0) > 0, Boolean(armR.broken), nowSec, 1.15);
        if (!armR.broken && armR.hp > 0 && armR.hp < armR.maxHp) {
            const pct = Math.max(0, Math.min(1, armR.hp / armR.maxHp));
            ctx.fillStyle = "rgba(14, 10, 16, 0.82)"; ctx.fillRect(armR.x - 28, armR.y + 54, 56, 4);
            ctx.fillStyle = PAL.mistSoft; ctx.fillRect(armR.x - 27, armR.y + 55, 54 * pct, 2);
        }

        // Antique Champagne-Ivory Theatrical Spotlight Beam (NOT a neon laser!)
        if (!armR.broken && armR.laserState === "telegraph") {
            const ex = armR.x + Math.cos(armR.laserAngle) * 960;
            const ey = armR.y + 7 + Math.sin(armR.laserAngle) * 960;
            ctx.save();
            ctx.strokeStyle = `rgba(240, 216, 152, ${(0.38 + Math.sin(nowSec * 18) * 0.2).toFixed(2)})`;
            ctx.lineWidth = 3;
            ctx.setLineDash([12, 8]);
            ctx.beginPath(); ctx.moveTo(armR.x, armR.y + 7); ctx.lineTo(ex, ey); ctx.stroke();
            ctx.setLineDash([]);
            ctx.restore();
        } else if (!armR.broken && armR.laserState === "fire") {
            const ang = armR.laserAngle;
            const len = 980;
            ctx.save();
            ctx.translate(armR.x, armR.y + 7);
            ctx.rotate(ang);
            // Soft widening gilded stage spotlight cone (narrower to match fairer dodge hitbox!)
            const grad = ctx.createLinearGradient(0, 0, len, 0);
            grad.addColorStop(0, "rgba(255, 244, 212, 0.68)");
            grad.addColorStop(0.55, "rgba(232, 208, 152, 0.30)");
            grad.addColorStop(1, "rgba(216, 180, 88, 0.03)");
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.moveTo(0, -7); ctx.lineTo(len, -26); ctx.lineTo(len, 26); ctx.lineTo(0, 7);
            ctx.closePath(); ctx.fill();
            // Warm crisp ivory center shaft
            ctx.strokeStyle = "rgba(255, 248, 226, 0.90)"; ctx.lineWidth = 6.5; ctx.lineCap = "round";
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len, 0); ctx.stroke();
            ctx.restore();
        }
    }

    // 5. Phase 2 translucent porcelain spirit hands framing her fractured face when real arms are broken!
    if (core.phase >= 2 && armsAlive === 0 && !core.dying) {
        for (const side of [-1, 1]) {
            const gx = core.x + side * (138 + Math.sin(nowSec * 2.1 + side) * 14);
            const gy = core.y - 4 + Math.cos(nowSec * 1.8 + side) * 16;
            ctx.save();
            ctx.globalAlpha = 0.36 + Math.sin(nowSec * 3.5) * 0.1;
            drawSculptedDollHand(ctx, gx, gy, side > 0, "idle", false, false, nowSec, 0.92);
            ctx.restore();
        }
    }
    ctx.restore();
}
