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
    // «LA ARQUITECTA DEL TELÓN VACÍO» — Non-Humanoid Porcelain Music-Box Seraph / Opera Pavilion!
    // ZERO human face, ZERO eyes, ZERO skull teeth: pure gothic-porcelain cathedral clockwork poetry!
    const isP2 = e.phase >= 2;
    const isDying = Boolean(e.dying);
    const deathT = e.deathT || 0;
    const bob = isDying ? Math.sin(deathT * 8) * Math.max(0, 1 - deathT * 0.7) * 3 : Math.sin(nowSec * 1.8) * 5;
    const twitchPulse = !isDying && !e.introActive ? Math.pow(Math.max(0, Math.sin(nowSec * 0.85)), 24) : 0;
    const tilt = (e.tiltAngle || 0) + Math.sin(nowSec * 0.9) * 0.02 + twitchPulse * 0.09;
    const introLift = e.introActive ? Math.max(0, Math.min(1, ((e.introT || 0) - 1.0) / 1.15)) : 1;
    const deathBow = isDying ? Math.max(0, Math.min(1, (deathT - 0.6) / 1.4)) : 0;
    const p2Shatter = Boolean(e.p2CinemaActive && (e.p2CinemaT || 0) < 0.52);
    const stringsAlive = !(isDying && deathT > 0.35);

    ctx.save();
    ctx.translate(e.x, e.y + bob);
    ctx.rotate(tilt);
    ctx.scale(1.38, 1.38);

    // 1. Gilded suspension cords descending from the fly gallery (snap gracefully on death)
    if (stringsAlive) {
        drawFineSilkThread(ctx, -48, -16, -84, -320, 0.48, 1.3, true);
        drawFineSilkThread(ctx, 48, -16, 84, -320, 0.48, 1.3, true);
        drawFineSilkThread(ctx, -20, -68, -32, -320, 0.34, 1.0, false);
        drawFineSilkThread(ctx, 20, -68, 32, -320, 0.34, 1.0, false);
    } else {
        const fall = Math.min(34, (deathT - 0.35) * 28);
        drawFineSilkThread(ctx, -48, -16, -64, -50 + fall, 0.34, 1.1, false);
        drawFineSilkThread(ctx, 48, -16, 64, -50 + fall, 0.34, 1.1, false);
    }

    // 2. Soft dark velvet backdrop halo + fanned operatic moth-wing silk plumes (non-humanoid grandeur!)
    const bh = ctx.createRadialGradient(0, -14, 16, 0, -14, isP2 ? 124 : 98);
    bh.addColorStop(0, "rgba(14, 8, 16, 0.90)");
    bh.addColorStop(0.55, isP2 ? "rgba(74, 24, 38, 0.32)" : "rgba(38, 18, 28, 0.24)");
    bh.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = bh; ctx.beginPath(); ctx.arc(0, -14, isP2 ? 124 : 98, 0, Math.PI * 2); ctx.fill();

    // Counter-rotating tarnished brass astrolabe halo rings inlaid with candle notches
    ctx.save();
    ctx.translate(0, -28);
    ctx.save();
    ctx.rotate(nowSec * (isP2 ? 0.55 : 0.24));
    ctx.strokeStyle = isP2 ? "rgba(218, 198, 152, 0.72)" : "rgba(201, 166, 88, 0.58)";
    ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.arc(0, 0, isP2 ? 66 : 56, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 8; i++) {
        const a = (Math.PI * 2 * i) / 8;
        ctx.fillStyle = i % 2 === 0 ? PAL.goldLit : PAL.mistSoft;
        ctx.beginPath(); ctx.arc(Math.cos(a) * (isP2 ? 66 : 56), Math.sin(a) * (isP2 ? 66 : 56), i % 2 === 0 ? 3.2 : 2.1, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    ctx.save();
    ctx.rotate(-nowSec * (isP2 ? 0.38 : 0.16));
    ctx.strokeStyle = "rgba(182, 198, 214, 0.42)";
    ctx.lineWidth = 1.3;
    ctx.setLineDash([10, 6]);
    ctx.beginPath(); ctx.ellipse(0, 0, isP2 ? 52 : 44, isP2 ? 32 : 26, 0.28, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    ctx.restore();

    // Fanned silk-ribbon & origami-feather wing plumes (4 in P1 -> 6 majestic fans in P2!)
    const wingCount = isP2 ? 6 : 4;
    for (const side of [-1, 1]) {
        for (let w = 0; w < wingCount / 2; w++) {
            const spread = 0.22 + w * 0.30 + Math.sin(nowSec * 1.4 + w + side) * 0.04;
            const len = (isP2 ? 96 : 74) - w * 12;
            ctx.save();
            ctx.translate(side * 16, -24);
            ctx.rotate(side * spread);
            ctx.fillStyle = w % 2 === 0 ? (isP2 ? "#591826" : "#3f1422") : "#ebe2d2";
            ctx.strokeStyle = w % 2 === 0 ? PAL.gold : PAL.ink;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.quadraticCurveTo(side * len * 0.55, -22, side * len, 4);
            ctx.quadraticCurveTo(side * len * 0.58, 16, 0, 10);
            ctx.closePath();
            ctx.fill(); ctx.stroke();
            ctx.fillStyle = w % 2 === 0 ? PAL.goldLit : PAL.mist;
            ctx.beginPath(); ctx.arc(side * len * 0.72, 2, 2.8, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
        }
    }

    // 3. Bell-Shaped Inverted Chandelier / Cathedral Pavilion Skirt
    ctx.fillStyle = flash ? "#ffffff" : PAL.velvetDeep;
    ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-48, -14); ctx.lineTo(48, -14);
    ctx.quadraticCurveTo(78, 34, 62, 68);
    ctx.lineTo(28, 54); ctx.lineTo(0, 74); ctx.lineTo(-28, 54); ctx.lineTo(-62, 68);
    ctx.quadraticCurveTo(-78, 34, -48, -14);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Pleated wine-velvet curtain arches framing the pavilion interior
    ctx.fillStyle = flash ? "#fff" : PAL.velvet;
    ctx.beginPath();
    ctx.moveTo(-44, -12); ctx.lineTo(-16, -12); ctx.lineTo(-24, 56); ctx.lineTo(-52, 60); ctx.closePath();
    ctx.moveTo(44, -12);  ctx.lineTo(16, -12);  ctx.lineTo(24, 56);  ctx.lineTo(52, 60);  ctx.closePath();
    ctx.fill();
    // Ornate tarnished brass cage ribs & pearl tassels along bottom hem
    ctx.strokeStyle = PAL.gold; ctx.lineWidth = 1.6;
    for (const rx of [-36, -18, 18, 36]) {
        ctx.beginPath(); ctx.moveTo(rx * 0.68, -12); ctx.quadraticCurveTo(rx * 1.15, 24, rx, 58); ctx.stroke();
    }
    for (let tx = -42; tx <= 42; tx += 14) {
        ctx.fillStyle = PAL.goldLit;
        ctx.fillRect(tx - 1.5, 58 + (Math.abs(tx) % 28 === 0 ? 4 : 0), 3, 7);
    }

    // 4. Open Miniature Proscenium Shrine Chest revealing the Spinning Golden Music-Box Heart!
    ctx.fillStyle = "#120a12"; ctx.strokeStyle = PAL.gold; ctx.lineWidth = 2.0;
    ctx.fillRect(-20, -14, 40, 48); ctx.strokeRect(-20, -14, 40, 48);
    // Spinning music-box cylinder glowing warm amber (shifts cool frost-silver in Phase 2!)
    const coreGlow = ctx.createRadialGradient(0, 10, 2, 0, 10, isP2 ? 26 : 18);
    coreGlow.addColorStop(0, isP2 ? "rgba(196, 214, 226, 0.85)" : "rgba(240, 216, 152, 0.78)");
    coreGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = coreGlow; ctx.beginPath(); ctx.arc(0, 10, isP2 ? 26 : 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = isP2 ? PAL.mistSoft : PAL.goldLit; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 1.4;
    ctx.fillRect(-8, -2, 16, 24); ctx.strokeRect(-8, -2, 16, 24);
    for (let py = 2; py <= 18; py += 5) {
        const px = -5 + ((Math.floor(nowSec * 6) + py) % 10);
        ctx.fillStyle = "#2b1620"; ctx.fillRect(px, py, 2.5, 2.5);
    }
    // Tiny velvet mini-curtains parted wider in Phase 2!
    const part = isP2 ? 12 : 6;
    ctx.fillStyle = "#6e1c2b";
    ctx.fillRect(-19, -13, 19 - part, 46);
    ctx.fillRect(part, -13, 19 - part, 46);
    ctx.fillStyle = PAL.gold; ctx.fillRect(-19, -13, 38, 3);

    // Skeletron shield seal ring around pavilion chest while detached arms live
    if (armsAlive > 0) {
        ctx.save();
        ctx.strokeStyle = armsAlive === 2 ? "rgba(216, 180, 88, 0.48)" : "rgba(216, 180, 88, 0.22)";
        ctx.lineWidth = armsAlive === 2 ? 2.4 : 1.4;
        ctx.setLineDash(armsAlive === 2 ? [14, 6] : [8, 10]);
        ctx.beginPath(); ctx.arc(0, 8, 66, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
    }

    // Pleated high Victorian lace sunburst collar framing the floating mirror crest
    ctx.fillStyle = PAL.porcelain; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(0, -18, 36, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = PAL.goldDark; ctx.lineWidth = 1.2;
    for (let cx = -26; cx <= 26; cx += 6.5) {
        ctx.beginPath(); ctx.moveTo(cx, -25); ctx.lineTo(cx, -11); ctx.stroke();
    }

    // 5. Floating Non-Humanoid Porcelain Crescent & Silent Mirror Crest (ZERO eyes, ZERO face!)
    ctx.save();
    ctx.translate(0, -44 + (1 - introLift) * 10 + deathBow * 14);
    ctx.rotate((1 - introLift) * 0.08 + deathBow * 0.14 + twitchPulse * -0.14);

    // Smooth alabaster crescent shell cradling a silent cracked clock-mirror / gilded bell!
    ctx.fillStyle = flash ? "#fff" : PAL.porcelain; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Dark velvet interior cavity
    ctx.fillStyle = isP2 ? "#151926" : "#221620";
    ctx.beginPath(); ctx.arc(isP2 ? 3 : 4, -2, 14.5, 0, Math.PI * 2); ctx.fill();
    // Ornate gilded clock-hand pendulum slicing vertically across the silent mirror!
    ctx.strokeStyle = isP2 ? PAL.mistSoft : PAL.goldLit; ctx.lineWidth = 2.0;
    const pend = Math.sin(nowSec * (isP2 ? 2.4 : 1.1)) * 0.18;
    ctx.save();
    ctx.rotate(pend);
    ctx.beginPath(); ctx.moveTo(3, -15); ctx.lineTo(3, 12); ctx.stroke();
    ctx.fillStyle = isP2 ? PAL.mist : PAL.gold;
    ctx.beginPath(); ctx.moveTo(3, 10); ctx.lineTo(7, 15); ctx.lineTo(3, 20); ctx.lineTo(-1, 15); ctx.closePath(); ctx.fill();
    ctx.restore();

    if (isP2 || p2Shatter) {
        // Dramatic fracture lines splitting the alabaster crescent + weeping watercolor frost-mist!
        ctx.strokeStyle = "#0e0c14"; ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.moveTo(-14, -14); ctx.lineTo(-6, -2); ctx.lineTo(-13, 10); ctx.lineTo(-5, 19); ctx.stroke();
        for (let k = 0; k < 5; k++) {
            const p = (nowSec * 0.55 + k * 0.2) % 1;
            ctx.fillStyle = `rgba(182, 206, 224, ${(Math.sin(p * Math.PI) * 0.34).toFixed(2)})`;
            ctx.beginPath(); ctx.arc(-4 + Math.sin(nowSec * 2 + k) * 9, -8 - p * 34, 3 + p * 5.5, 0, Math.PI * 2); ctx.fill();
        }
    }

    // Pressed dusty pale-blue & cream paper roses + soaring filigree opera tiara
    for (const [fx, fy, col] of [[-18, -14, PAL.mist], [-9, -20, PAL.porcelain], [0, -22, "#7c94a8"], [9, -20, PAL.porcelain], [18, -14, PAL.mist]]) {
        ctx.fillStyle = col; ctx.strokeStyle = "#3a3846"; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(fx, fy, 4.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.strokeStyle = PAL.gold; ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-15, -20); ctx.lineTo(-20, -37); ctx.lineTo(-8, -26);
    ctx.lineTo(0, -44);
    ctx.lineTo(8, -26); ctx.lineTo(20, -37); ctx.lineTo(15, -20);
    ctx.stroke();
    // Dangling brass coin chains & tiny flickering crown candles!
    for (const sx of [-24, 24]) {
        ctx.strokeStyle = PAL.gold; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(sx, -4); ctx.lineTo(sx, 22 + Math.sin(nowSec * 2 + sx) * 2); ctx.stroke();
        ctx.fillStyle = PAL.goldLit;
        ctx.beginPath(); ctx.arc(sx, 22 + Math.sin(nowSec * 2 + sx) * 2, 3.2, 0, Math.PI * 2); ctx.fill();
    }
    for (const [cx, cy] of [[-20, -38], [0, -45], [20, -38]]) {
        const fl = 1 + Math.sin(nowSec * 12 + cx) * 0.25;
        ctx.fillStyle = isP2 ? PAL.mistSoft : "#ffe6a8";
        ctx.beginPath(); ctx.ellipse(cx, cy - 3, 2.2, 4 * fl, 0, 0, Math.PI * 2); ctx.fill();
    }

    ctx.restore(); // end crest
    ctx.restore(); // end pavilion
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
