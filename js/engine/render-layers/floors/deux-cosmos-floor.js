// Zona 3 — «Deux Dei» Phase 2 Supersonic Cosmic Pixel-Art Arenas:
//   1. Lunar Surface Flight (100% -> 50% HP): Starlit horizon, giant pixel-art Crescent Earth,
//      parallax Mare mountain ridges, sculpted regolith craters, ruined lunar dishes & dust plumes!
//   2. Deep Orbital Space (50% -> 0% HP): Layered indigo/violet/teal nebulae, receding Earth & Moon,
//      3-layer warp starfields, zero-G tumbling 04:17 monitor shards & orbital ring girders!

import { pRect, pEllipse, hash2 } from "./reality/helpers.js";

export function drawPixelEarth(ctx, cx, cy, r, scaleDown = 1) {
    const rad = Math.round(r * scaleDown);
    // Atmospheric outer cyan halo
    pEllipse(ctx, cx, cy, rad + 6, rad + 6, "rgba(110, 231, 255, 0.16)", 3);
    // Deep shadow night side
    pEllipse(ctx, cx, cy, rad, rad, "#091122", 2);
    // Sunlit sapphire ocean crescent
    pEllipse(ctx, cx - Math.round(rad * 0.14), cy - Math.round(rad * 0.06), Math.round(rad * 0.86), Math.round(rad * 0.92), "#1f5a9e", 2);
    pEllipse(ctx, cx - Math.round(rad * 0.24), cy - Math.round(rad * 0.10), Math.round(rad * 0.68), Math.round(rad * 0.78), "#3a8fd6", 2);
    // Pixel cloud bands & pale continent hints
    pRect(ctx, cx - Math.round(rad * 0.55), cy - Math.round(rad * 0.28), Math.round(rad * 0.65), Math.max(3, Math.round(rad * 0.13)), "#82d2ba");
    pRect(ctx, cx - Math.round(rad * 0.62), cy - Math.round(rad * 0.10), Math.round(rad * 0.76), Math.max(3, Math.round(rad * 0.11)), "#e8f7ff");
    pRect(ctx, cx - Math.round(rad * 0.44), cy + Math.round(rad * 0.18), Math.round(rad * 0.54), Math.max(2, Math.round(rad * 0.10)), "#c7ecff");
    // Faint amber city-light dots on night terminator
    pRect(ctx, cx + Math.round(rad * 0.22), cy - 4, 3, 3, "#ffcf70");
    pRect(ctx, cx + Math.round(rad * 0.32), cy + 6, 2, 2, "#ff9b42");
    // Shattered orbital ring arc slicing across planet
    ctx.save();
    ctx.strokeStyle = "rgba(229, 193, 88, 0.52)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rad * 1.55, rad * 0.36, -0.24, -0.2, Math.PI * 1.15);
    ctx.stroke();
    ctx.restore();
}

function drawLunarCrater(ctx, x, y, rx, ry) {
    // Outer sunlit ejecta rim (left-top lit)
    pEllipse(ctx, x - 3, y - 2, rx + 5, ry + 4, "#6f7991", 3);
    pEllipse(ctx, x + 3, y + 2, rx + 4, ry + 3, "#2a3040", 3);
    // Deep recessed crater bowl
    pEllipse(ctx, x, y, rx, ry, "#1b202d", 3);
    pEllipse(ctx, x + Math.round(rx * 0.18), y + Math.round(ry * 0.15), Math.round(rx * 0.68), Math.round(ry * 0.65), "#111520", 3);
    // Tiny central impact peak & rim pebbles
    if (rx >= 34) {
        pRect(ctx, x - 4, y - 2, 8, 5, "#566078");
        pRect(ctx, x - rx - 10, y + 4, 5, 4, "#6c768e");
        pRect(ctx, x + rx + 6, y - 6, 4, 4, "#232836");
    }
}

function drawBrokenLunarDish(ctx, x, y) {
    // Half-buried abandoned lunar relay antenna racing past!
    pEllipse(ctx, x + 4, y + 14, 24, 8, "rgba(0,0,0,0.48)", 2);
    pRect(ctx, x - 10, y + 2, 20, 12, "#252b3a");
    pRect(ctx, x - 3, y - 10, 6, 14, "#4b556e");
    ctx.save();
    ctx.translate(x, y - 12);
    ctx.rotate(-0.45);
    pEllipse(ctx, 0, 0, 20, 9, "#8894ad", 2);
    pEllipse(ctx, 0, 2, 14, 6, "#3b4459", 2);
    pRect(ctx, -2, -12, 4, 12, "#c93b4b");
    ctx.restore();
}

export function drawDeuxLunarFloor(ctx, state, nowSec) {
    const { arenaW, arenaH } = state;
    const d = state.deux || { scrollX: 0 };
    const sx = d.scrollX || 0;
    const skyH = 114;
    const horizonY = -arenaH + skyH;

    // 1. Deep Airless Starlit Lunar Sky Band
    pRect(ctx, -arenaW - 200, -arenaH - 160, (arenaW + 200) * 2, skyH + 166, "#04060d");
    for (let i = 0; i < 48; i++) {
        const stX = -arenaW - 80 + ((hash2(i, 3) * (arenaW * 2 + 160) - sx * 0.03) % (arenaW * 2 + 160) + (arenaW * 2 + 160)) % (arenaW * 2 + 160);
        const stY = -arenaH - 30 + hash2(i, 9) * (skyH + 14);
        const tw = Math.sin(nowSec * 3.5 + i) > 0.35 ? 3 : 2;
        pRect(ctx, stX, stY, tw, tw, i % 5 === 0 ? "#ffe596" : (i % 3 === 0 ? "#9ce6f2" : "#d8e2f4"));
    }

    // Iconic Giant Crescent Earth hanging above the lunar horizon!
    drawPixelEarth(ctx, 210, -arenaH + 42, 44, 1);

    // 2. Two-Layer Parallax Jagged Lunar Mountain Ridges (Mare Imbrium)
    const farSpan = 180;
    const farOff = -((sx * 0.16) % farSpan);
    for (let x = -arenaW - farSpan + farOff; x < arenaW + farSpan; x += farSpan) {
        const idx = Math.floor((sx * 0.16 + x) / farSpan);
        const pk = 26 + Math.floor(hash2(idx, 11) * 34);
        ctx.fillStyle = "#1a2030";
        ctx.beginPath();
        ctx.moveTo(x - 10, horizonY + 4);
        ctx.lineTo(x + farSpan * 0.45, horizonY - pk);
        ctx.lineTo(x + farSpan + 10, horizonY + 4);
        ctx.closePath();
        ctx.fill();
    }
    const nearSpan = 140;
    const nearOff = -((sx * 0.34) % nearSpan);
    for (let x = -arenaW - nearSpan + nearOff; x < arenaW + nearSpan; x += nearSpan) {
        const idx = Math.floor((sx * 0.34 + x) / nearSpan);
        const pk = 16 + Math.floor(hash2(idx, 23) * 24);
        ctx.fillStyle = "#2b3347";
        ctx.beginPath();
        ctx.moveTo(x - 8, horizonY + 6);
        ctx.lineTo(x + nearSpan * 0.36, horizonY - pk);
        ctx.lineTo(x + nearSpan * 0.72, horizonY - pk * 0.55);
        ctx.lineTo(x + nearSpan + 8, horizonY + 6);
        ctx.closePath();
        ctx.fill();
        // Sunlit silver mountain crest
        pRect(ctx, x + nearSpan * 0.32, horizonY - pk, 14, 3, "#7d88a3");
    }

    // 3. Supersonic Scrolling Lunar Regolith Ground!
    const groundH = arenaH * 2 - skyH + 160;
    pRect(ctx, -arenaW - 200, horizonY, (arenaW + 200) * 2, groundH, "#384052");
    // Subtle horizontal geological regolith strata bands
    pRect(ctx, -arenaW - 160, horizonY, (arenaW + 160) * 2, 22, "#4a5368");
    pRect(ctx, -arenaW - 160, horizonY + 22, (arenaW + 160) * 2, 46, "#3e475b");
    pRect(ctx, -arenaW - 160, 120, (arenaW + 160) * 2, arenaH - 100, "#2f3647");

    // Scrolling terrain chunks: craters, rover ruts, boulders & ruined lunar dishes!
    const chunkW = 240;
    const cOff = -((sx * 1.0) % chunkW);
    for (let x = -arenaW - chunkW + cOff; x < arenaW + chunkW; x += chunkW) {
        const idx = Math.floor((sx + x) / chunkW);
        // Rover / exhaust trench tracks
        pRect(ctx, x, horizonY + 86, chunkW, 3, "rgba(20, 24, 36, 0.45)");
        pRect(ctx, x, horizonY + 94, chunkW, 2, "rgba(124, 136, 164, 0.25)");

        // Primary crater per chunk
        const cx1 = x + 56 + Math.floor(hash2(idx, 5) * 120);
        const cy1 = horizonY + 62 + Math.floor(hash2(idx, 17) * (arenaH - horizonY - 120));
        const crx = 24 + Math.floor(hash2(idx, 29) * 32);
        drawLunarCrater(ctx, cx1, cy1, crx, Math.round(crx * 0.56));

        // Secondary small pockmark crater
        const cx2 = x + 18 + Math.floor(hash2(idx, 41) * 180);
        const cy2 = horizonY + 44 + Math.floor(hash2(idx, 53) * (arenaH - horizonY - 84));
        drawLunarCrater(ctx, cx2, cy2, 14, 8);

        // Occasional abandoned lunar relay dish or shattered bunker hatch!
        if (hash2(idx, 67) > 0.62) {
            const dy = horizonY + 70 + Math.floor(hash2(idx, 71) * (arenaH - horizonY - 130));
            drawBrokenLunarDish(ctx, x + 150, dy);
        }

        // Regolith pebbles
        for (let p = 0; p < 4; p++) {
            const px = x + Math.floor(hash2(idx * 7 + p, 13) * chunkW);
            const py = horizonY + 24 + Math.floor(hash2(idx * 7 + p, 19) * (arenaH - horizonY - 40));
            pRect(ctx, px, py, 5, 3, p % 2 === 0 ? "#68738c" : "#222736");
        }
    }

    // 4. Supersonic Regolith Dust Plumes & Silver Speed Streaks!
    for (let i = 0; i < 18; i++) {
        const y = horizonY + 18 + ((i * 83 + hash2(i, 7) * 40) % (arenaH - horizonY - 32));
        const len = 95 + (i % 4) * 48;
        const x = arenaW - (((sx * 1.85) + i * 211) % (arenaW * 2 + len));
        pRect(ctx, x, y, len, 2, i % 3 === 0 ? "rgba(255, 229, 150, 0.24)" : "rgba(216, 228, 248, 0.22)");
    }

    // Crisp subtle holographic arena perimeter filaments pulsing gently on the 148.7 BPM beat!
    const bp = d.beatPulse || 0;
    ctx.save();
    ctx.strokeStyle = `rgba(156, 230, 242, ${(0.24 + bp * 0.28).toFixed(2)})`;
    ctx.lineWidth = 2 + bp * 1.6;
    ctx.setLineDash([18, 12]);
    ctx.strokeRect(-arenaW + 36, -arenaH + 48, (arenaW - 36) * 2, arenaH * 2 - 84);
    ctx.setLineDash([]);
    ctx.restore();
}

export function drawDeuxSpaceFloor(ctx, state, nowSec) {
    const { arenaW, arenaH } = state;
    const d = state.deux || { scrollX: 0 };
    const sx = d.scrollX || 0;

    // 1. Deep Cosmic Void
    pRect(ctx, -arenaW - 220, -arenaH - 180, (arenaW + 220) * 2, (arenaH + 180) * 2, "#03040a");

    // 2. Layered Pixel-Art Indigo / Violet / Lunar-Teal Nebula Clouds!
    const nebOff = -((sx * 0.08) % 900);
    for (let nx = -arenaW - 450 + nebOff; nx < arenaW + 650; nx += 450) {
        pEllipse(ctx, nx, -80, 260, 130, "rgba(58, 34, 112, 0.16)", 6);
        pEllipse(ctx, nx + 160, 95, 240, 115, "rgba(24, 78, 118, 0.15)", 6);
        pEllipse(ctx, nx + 70, -20, 140, 68, "rgba(148, 72, 168, 0.11)", 6);
    }

    // 3. Receding Crescent Earth AND Distant Moon below in deep orbit!
    drawPixelEarth(ctx, -210, 135, 52, 0.72);
    // Distant silver Moon below right
    pEllipse(ctx, 250, 168, 64, 64, "rgba(156, 172, 204, 0.12)", 4);
    pEllipse(ctx, 250, 168, 54, 54, "#252c3d", 3);
    pEllipse(ctx, 240, 160, 42, 46, "#58627a", 3);
    pEllipse(ctx, 232, 152, 11, 8, "#353d52", 2);
    pEllipse(ctx, 256, 174, 8, 6, "#1b202e", 2);

    // 4. Three-Layer Parallax Starfield & Relativistic Warp Lines!
    for (let i = 0; i < 64; i++) {
        const layer = i % 3; // 0: slow distant dots | 1: mid stars | 2: blazing warp streaks!
        const spd = layer === 0 ? 0.18 : (layer === 1 ? 0.65 : 2.35);
        const span = arenaW * 2 + 280;
        const x = arenaW + 140 - (((sx * spd) + i * 173) % span);
        const y = -arenaH - 40 + ((i * 79 + Math.floor(hash2(i, 11) * 90)) % (arenaH * 2 + 80));
        if (layer === 0) {
            pRect(ctx, x, y, 2, 2, i % 4 === 0 ? "#b892ff" : "#8fa4c8");
        } else if (layer === 1) {
            const sz = Math.sin(nowSec * 5 + i) > 0.5 ? 4 : 3;
            pRect(ctx, x, y, sz, sz, i % 2 === 0 ? "#9ce6f2" : "#ffe596");
        } else {
            const len = 85 + (i % 5) * 45;
            pRect(ctx, x, y, len, 2, i % 2 === 0 ? "rgba(255, 255, 255, 0.34)" : "rgba(110, 231, 255, 0.32)");
        }
    }

    // 5. Zero-G Tumbling Shattered 04:17 Monitor Shards & Satellite Trusses!
    const debSpan = 340;
    const dOff = -((sx * 0.52) % debSpan);
    for (let x = -arenaW - debSpan + dOff; x < arenaW + debSpan; x += debSpan) {
        const idx = Math.floor((sx * 0.52 + x) / debSpan);
        const dy = Math.round((hash2(idx, 37) * 2 - 1) * (arenaH - 70));
        ctx.save();
        ctx.translate(x + 110, dy);
        ctx.rotate(nowSec * (idx % 2 === 0 ? 0.45 : -0.38) + idx);
        pRect(ctx, -22, -12, 44, 24, "#0a0d16");
        pRect(ctx, -18, -9, 36, 18, "#182034");
        pRect(ctx, -12, -4, 22, 3, idx % 2 === 0 ? "#e5c158" : "#6ee7ff");
        pRect(ctx, -8, 2, 14, 2, "#ff5c72");
        ctx.restore();
    }

    // Golden-cyan cosmic arena boundary frame pulsing gently on the 148.7 BPM beat!
    const bp = d.beatPulse || 0;
    ctx.save();
    ctx.strokeStyle = `rgba(229, 193, 88, ${(0.28 + bp * 0.30).toFixed(2)})`;
    ctx.lineWidth = 2.2 + bp * 1.8;
    ctx.setLineDash([20, 12]);
    ctx.strokeRect(-arenaW + 36, -arenaH + 48, (arenaW - 36) * 2, arenaH * 2 - 84);
    ctx.setLineDash([]);
    ctx.restore();
}

export function drawDeuxAscentFloor(ctx, state, nowSec) {
    const { arenaW, arenaH } = state;
    const d = state.deux || {};
    const prog = Math.min(1, (d.spaceAscentT || 0) / 2.2);

    // 1. Transitioning Deep Stratosphere -> Indigo Starless Orbital Space
    pRect(ctx, -arenaW - 220, -arenaH - 200, (arenaW + 220) * 2, (arenaH + 200) * 2, "#040610");
    // Pale orbital breach halo blazing at top edge as ships burst into orbit
    const gTop = ctx.createRadialGradient(0, -arenaH - 40, 20, 0, -arenaH + 40, 520);
    gTop.addColorStop(0, `rgba(176, 224, 255, ${(0.18 + prog * 0.24).toFixed(2)})`);
    gTop.addColorStop(0.5, `rgba(88, 62, 168, ${(0.14 + prog * 0.12).toFixed(2)})`);
    gTop.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = gTop;
    ctx.fillRect(-arenaW - 200, -arenaH - 180, (arenaW + 200) * 2, arenaH * 2 + 360);

    // 2. Curved receding lunar limb sinking downward below the ships!
    const moonDropY = arenaH + 340 + prog * 260;
    pEllipse(ctx, 0, moonDropY, 920, 520, "rgba(156, 230, 242, 0.20)", 8);
    pEllipse(ctx, 0, moonDropY + 12, 900, 504, "#3b4356", 6);
    pEllipse(ctx, -180, moonDropY - 36, 94, 42, "#232838", 4);
    pEllipse(ctx, 210, moonDropY - 12, 128, 52, "#1c2230", 4);

    // 3. Distant Crescent Earth climbing into view on upper-left
    drawPixelEarth(ctx, -310, -arenaH + 150 - prog * 40, 42, 0.85);

    // 4. Vertical downward-rushing starfield & silver atmosphere streaks!
    const scrollV = (nowSec * 920);
    for (let i = 0; i < 58; i++) {
        const fast = i % 2 === 0;
        const x = -arenaW - 80 + hash2(i, 19) * (arenaW * 2 + 160);
        const span = arenaH * 2 + 280;
        const y = -arenaH - 140 + ((scrollV * (fast ? 1.55 : 0.72) + i * 137) % span);
        const len = fast ? 64 + (i % 4) * 32 : 16;
        pRect(ctx, x, y, fast ? 2 : 3, len,
            i % 5 === 0 ? "rgba(255, 229, 150, 0.42)" : (fast ? "rgba(186, 232, 255, 0.36)" : "#d8e6ff"));
    }

    // 5. Horizontal wind-shear slip rings drifting downward past both craft
    for (let r = 0; r < 3; r++) {
        const u = ((nowSec * 1.4 + r * 0.33) % 1);
        const ry = -arenaH + u * (arenaH * 2);
        const rw = 260 + u * 260;
        ctx.save();
        ctx.strokeStyle = `rgba(156, 230, 242, ${(0.22 * (1 - u)).toFixed(2)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, ry, rw, 22 + u * 16, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }
}
