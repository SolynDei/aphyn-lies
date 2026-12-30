// APHYN LIES — High-Craft Pixel-Art Emote FX Renderer (34 Emotes + Holographic Chibi Saphyniel Duet!)
import { getSnowmanDuetChoreography } from "../../../gameplay/emotes.js";

function px(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawPixelHeart(ctx, cx, cy, s, fill, outline = "#0b0d14") {
    const map = [
        "0110110",
        "1111111",
        "1111111",
        "0111110",
        "0011100",
        "0001000"
    ];
    const x0 = cx - (map[0].length * s) / 2;
    const y0 = cy - (map.length * s) / 2;
    for (let r = 0; r < map.length; r++) {
        for (let c = 0; c < map[r].length; c++) {
            if (map[r][c] !== "1") continue;
            px(ctx, x0 + c * s - 1, y0 + r * s - 1, s + 2, s + 2, outline);
        }
    }
    for (let r = 0; r < map.length; r++) {
        for (let c = 0; c < map[r].length; c++) {
            if (map[r][c] !== "1") continue;
            px(ctx, x0 + c * s, y0 + r * s, s, s, fill);
        }
    }
    px(ctx, x0 + s, y0 + s, s, s, "#ffd0db");
}

function drawPixelNote(ctx, x, y, doubleNote, color, glowCol = null) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    if (glowCol) {
        ctx.fillStyle = glowCol;
        ctx.beginPath(); ctx.arc(doubleNote ? 2 : 0, -2, 10, 0, Math.PI * 2); ctx.fill();
    }
    const ink = "#101628";
    const hi = "#fcfaf2";
    px(ctx, -6, 1, 6, 4, ink);
    px(ctx, -5, 2, 4, 2, color);
    px(ctx, -5, 2, 2, 1, hi);
    px(ctx, -1, -8, 2, 11, ink);
    px(ctx, 0, -7, 1, 9, color);
    if (doubleNote) {
        px(ctx, 3, -1, 6, 4, ink);
        px(ctx, 4, 0, 4, 2, color);
        px(ctx, 4, 0, 2, 1, hi);
        px(ctx, 8, -10, 2, 11, ink);
        px(ctx, 8, -9, 1, 9, color);
        px(ctx, -1, -10, 11, 4, ink);
        px(ctx, 0, -9, 9, 2, color);
        px(ctx, 1, -9, 7, 1, hi);
    } else {
        px(ctx, 0, -8, 5, 4, ink);
        px(ctx, 1, -7, 3, 2, color);
        px(ctx, 1, -7, 2, 1, hi);
    }
    ctx.restore();
}

function drawPixelSpark(ctx, x, y, r, color) {
    px(ctx, x - r, y - 1, r * 2 + 1, 3, "#08090d");
    px(ctx, x - 1, y - r, 3, r * 2 + 1, "#08090d");
    px(ctx, x - r + 1, y, r * 2 - 1, 1, color);
    px(ctx, x, y - r + 1, 1, r * 2 - 1, color);
    px(ctx, x, y, 1, 1, "#ffffff");
}

function drawPixelSnowflake(ctx, x, y, sz, color = "#e8fbff") {
    const ix = Math.round(x), iy = Math.round(y);
    if (sz <= 1) {
        px(ctx, ix - 1, iy, 3, 1, color);
        px(ctx, ix, iy - 1, 1, 3, color);
        px(ctx, ix, iy, 1, 1, "#ffffff");
        return;
    }
    if (sz === 2) {
        px(ctx, ix - 2, iy, 5, 1, color);
        px(ctx, ix, iy - 2, 1, 5, color);
        px(ctx, ix - 1, iy - 1, 3, 3, "#9ce6f2");
        px(ctx, ix, iy, 1, 1, "#ffffff");
        return;
    }
    // High-craft pixel crystal snowflake (detailed 6-branch ice star!)
    px(ctx, ix - 4, iy, 9, 1, "#b8eeff");
    px(ctx, ix, iy - 4, 1, 9, "#b8eeff");
    px(ctx, ix - 3, iy - 3, 2, 2, color);
    px(ctx, ix + 2, iy - 3, 2, 2, color);
    px(ctx, ix - 3, iy + 2, 2, 2, color);
    px(ctx, ix + 2, iy + 2, 2, 2, color);
    px(ctx, ix - 2, iy - 1, 5, 3, "#9ce6f2");
    px(ctx, ix - 1, iy - 2, 3, 5, "#9ce6f2");
    px(ctx, ix - 1, iy - 1, 3, 3, "#fcfaf2");
    px(ctx, ix, iy, 1, 1, "#ffffff");
}

function drawVolumetricSpotlight(ctx, topX, topY, botX, botY, topHalfW, botHalfW, rgb, alphaBase) {
    // 3 feathered additive layers starting way off-screen -> zero abrupt top cut or harsh grey bars!
    const layers = [
        { wm: 1.48, am: 0.34 },
        { wm: 1.05, am: 0.56 },
        { wm: 0.58, am: 0.72 }
    ];
    for (const l of layers) {
        const tw = topHalfW * l.wm;
        const bw = botHalfW * l.wm;
        const grad = ctx.createLinearGradient(topX, topY, botX, botY);
        grad.addColorStop(0.00, `rgba(${rgb}, 0)`);
        grad.addColorStop(0.32, `rgba(${rgb}, ${(alphaBase * l.am * 0.65).toFixed(3)})`);
        grad.addColorStop(0.76, `rgba(${rgb}, ${(alphaBase * l.am * 0.92).toFixed(3)})`);
        grad.addColorStop(0.95, `rgba(${rgb}, ${(alphaBase * l.am * 1.15).toFixed(3)})`);
        grad.addColorStop(1.00, `rgba(${rgb}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(topX - tw, topY);
        ctx.lineTo(topX + tw, topY);
        ctx.lineTo(botX + bw, botY);
        ctx.lineTo(botX - bw, botY);
        ctx.closePath();
        ctx.fill();
    }
}

function drawDuetFloorMandala(ctx, cx, cy, rx, ry, nowSec, beatPulse, isChorus) {
    ctx.save();
    ctx.translate(cx, cy);

    // Outer stepped golden-ivory music-box rim
    const rotA = nowSec * 0.32;
    ctx.strokeStyle = isChorus ? "rgba(255, 232, 142, 0.58)" : "rgba(229, 193, 88, 0.42)";
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();

    ctx.strokeStyle = "rgba(156, 230, 242, 0.38)";
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(0, 0, rx * 0.78, ry * 0.78, 0, 0, Math.PI * 2); ctx.stroke();

    // 12 crisp clockwork/music-box tick gems orbiting outer rim (CW)
    for (let i = 0; i < 12; i++) {
        const a = rotA + (i * Math.PI * 2) / 12;
        const gx = Math.cos(a) * rx;
        const gy = Math.sin(a) * ry;
        const major = i % 3 === 0;
        if (major) {
            px(ctx, gx - 2, gy - 2, 4, 4, "#0b0f1e");
            px(ctx, gx - 1, gy - 1, 2, 2, "#ffe88e");
        } else {
            px(ctx, gx - 1, gy - 1, 3, 3, "#0b0f1e");
            px(ctx, gx, gy, 1, 1, "#9ce6f2");
        }
    }

    // 8 inner sapphire snowflake crystal spokes + delicate diamond tips (CCW)
    const rotB = -nowSec * 0.48;
    ctx.strokeStyle = isChorus
        ? `rgba(216, 246, 255, ${(0.36 + beatPulse * 0.24).toFixed(2)})`
        : "rgba(182, 232, 255, 0.28)";
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 8; i++) {
        const a = rotB + (i * Math.PI * 2) / 8;
        const ex = Math.cos(a) * rx * 0.74;
        const ey = Math.sin(a) * ry * 0.74;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * rx * 0.24, Math.sin(a) * ry * 0.24);
        ctx.lineTo(ex, ey);
        ctx.stroke();
        px(ctx, ex - 1, ey - 1, 2, 2, i % 2 === 0 ? "#fcfaf2" : "#9ce6f2");
    }

    // Delicate inner music-box star hub
    px(ctx, -4, -1, 9, 3, "rgba(11, 15, 30, 0.55)");
    px(ctx, -1, -3, 3, 7, "rgba(11, 15, 30, 0.55)");
    px(ctx, -3, 0, 7, 1, isChorus ? "#ffe88e" : "#9ce6f2");
    px(ctx, 0, -2, 1, 5, isChorus ? "#ffe88e" : "#9ce6f2");
    px(ctx, 0, 0, 1, 1, "#ffffff");

    ctx.restore();
}

// UNDER-DANCERS PASS: soft additive volumetric spotlights, drifting mist & Relicario stage mandala
export function drawSnowmanDuetStage(ctx, ship, emote, nowSec = 0) {
    if (!ctx || !ship || !emote || emote.id !== "snowman_duet" || ship.dead) return;
    const ch = getSnowmanDuetChoreography(emote.t || 0);
    const shipX = ship.x + (ship.emoteOffX || 0);
    const shipY = ship.y + (ship.emoteOffY || 0);
    const hx = ship.x + ch.holoOffX;
    const hy = ship.y + ch.holoOffY;
    const midX = (shipX + hx) * 0.5;
    const floorY = ship.y + 13;
    const isChorus = ch.phase === "chorus";

    // 1. Overlapping champagne-gold & ice-sapphire stage pools reflecting off the floor
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const poolW = 86 + ch.beatPulse * 12;
    const poolH = 34 + ch.beatPulse * 5;
    const gCenter = ctx.createRadialGradient(midX, floorY, 6, midX, floorY, poolW);
    gCenter.addColorStop(0.00, `rgba(255, 240, 192, ${(0.24 * ch.spotIntensity).toFixed(3)})`);
    gCenter.addColorStop(0.45, `rgba(140, 214, 255, ${(0.14 * ch.spotIntensity).toFixed(3)})`);
    gCenter.addColorStop(1.00, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = gCenter;
    ctx.beginPath(); ctx.ellipse(midX, floorY, poolW, poolH, 0, 0, Math.PI * 2); ctx.fill();

    // Subtle ground frost mist wisps drifting sideways across floor
    for (let i = 0; i < 4; i++) {
        const mx = midX + Math.sin(nowSec * 0.55 + i * 1.7) * 58;
        const my = floorY + 8 + (i % 2) * 5;
        const mg = ctx.createRadialGradient(mx, my, 2, mx, my, 36);
        mg.addColorStop(0, `rgba(196, 232, 255, ${(0.08 * ch.spotIntensity).toFixed(3)})`);
        mg.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = mg;
        ctx.beginPath(); ctx.ellipse(mx, my, 36, 9, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // 2. Rotating Relicario x Winter Music-Box pixel-art stage mandala
    drawDuetFloorMandala(ctx, midX, floorY, 68 + ch.beatPulse * 5, 26 + ch.beatPulse * 2, nowSec, ch.beatPulse, isChorus);

    // 3. Dedicated cyan holo-emitter pad hovering directly beneath Saphyniel's boots
    ctx.save();
    const padRx = 18 + Math.sin(nowSec * 6.5) * 1.5;
    ctx.fillStyle = "rgba(110, 224, 255, 0.20)";
    ctx.beginPath(); ctx.ellipse(hx, floorY + 1, padRx + 4, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(216, 250, 255, 0.78)";
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(hx, floorY + 1, padRx, 5.5, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(156, 230, 242, 0.44)";
    ctx.lineWidth = 1.0;
    ctx.beginPath(); ctx.ellipse(hx, floorY + 1, padRx * 0.62, 3.2, 0, 0, Math.PI * 2); ctx.stroke();
    // 4 cardinal pixel emitter gems on the pad rim
    for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        const ex = hx + Math.cos(a) * padRx;
        const ey = floorY + 1 + Math.sin(a) * 5.5;
        px(ctx, ex - 1, ey - 1, 3, 3, "#0b0f1e");
        px(ctx, ex, ey, 1, 1, "#d8faff");
    }
    // Tapered fading vertical light threads instead of an ugly solid triangle!
    for (let i = -2; i <= 2; i++) {
        const tx = Math.round(hx + i * 6.5);
        const th = Math.round(24 + ((nowSec * 34 + (i + 2) * 11) % 24));
        const tg = ctx.createLinearGradient(tx, floorY, tx, floorY - th);
        tg.addColorStop(0.0, `rgba(182, 242, 255, ${(0.28 + (i === 0 ? 0.10 : 0)).toFixed(2)})`);
        tg.addColorStop(1.0, "rgba(156, 230, 242, 0)");
        ctx.fillStyle = tg;
        ctx.fillRect(tx, Math.round(floorY - th), 1, th);
    }
    ctx.restore();

    // 4. Feathered multi-layer additive volumetric spotlight cones from WAY off-screen above!
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const lampBase = 0.16 * ch.spotIntensity;
    drawVolumetricSpotlight(ctx, shipX - 38, shipY - 760, shipX, floorY + 12, 16, 46, "255, 226, 152", lampBase);
    drawVolumetricSpotlight(ctx, hx + 38, hy - 760, hx, floorY + 12, 16, 48, "152, 226, 255", lampBase * 1.08);
    if (isChorus) {
        // Subtle warm-lavender center duet spotlight blooming only during the Chorus drop!
        drawVolumetricSpotlight(ctx, midX, shipY - 760, midX, floorY + 14, 18, 68, "228, 210, 255", 0.095 * ch.spotIntensity);
    }

    // Illuminated dust motes sparkling right inside the light beams
    for (let i = 0; i < 16; i++) {
        const prog = ((nowSec * (0.08 + (i % 4) * 0.025)) + i * 0.17) % 1;
        const mx = midX + Math.sin(nowSec * 0.9 + i * 2.3) * (34 + (i % 3) * 14);
        const my = ship.y - 165 + prog * 185;
        const a = Math.sin(prog * Math.PI) * 0.55 * ch.spotIntensity;
        ctx.fillStyle = i % 2 === 0
            ? `rgba(255, 238, 174, ${a.toFixed(2)})`
            : `rgba(196, 240, 255, ${a.toFixed(2)})`;
        ctx.fillRect(Math.round(mx), Math.round(my), i % 3 === 0 ? 2 : 1, i % 3 === 0 ? 2 : 1);
    }
    ctx.restore();

    // 5. Crisp grounded contact shadows beneath Pilot & Saphyniel (scale down as they hop!)
    const saphyLift = Math.max(0, -ch.holoOffY);
    const saphyShR = Math.max(7, 14 - saphyLift * 0.25);
    ctx.save();
    ctx.fillStyle = "rgba(4, 6, 14, 0.48)";
    ctx.beginPath(); ctx.ellipse(hx, floorY + 1, saphyShR, saphyShR * 0.34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
}

function drawPixelSpeechBubble(ctx, bx, by, w, h, accent = "#0c0e14") {
    const x = Math.round(bx - w / 2);
    const y = Math.round(by - h);
    px(ctx, x + 2, y + 4, w, h - 2, "rgba(0,0,0,0.42)");
    px(ctx, x + 2, y - 2, w - 4, h + 4, "#0b0d14");
    px(ctx, x - 2, y + 2, w + 4, h - 4, "#0b0d14");
    px(ctx, x, y, w, h, "#f4f2ea");
    px(ctx, x + 2, y + 1, w - 4, 2, "#ffffff");
    px(ctx, x + 2, y + h - 3, w - 4, 2, "#d8d1be");
    px(ctx, x + 1, y + 3, 2, h - 6, accent === "#0c0e14" ? "#c9c1ab" : accent);
    px(ctx, Math.round(bx) - 5, y + h, 10, 3, "#0b0d14");
    px(ctx, Math.round(bx) - 3, y + h + 2, 6, 3, "#0b0d14");
    px(ctx, Math.round(bx) - 1, y + h + 4, 2, 2, "#0b0d14");
    px(ctx, Math.round(bx) - 3, y + h - 1, 6, 3, "#f4f2ea");
    px(ctx, Math.round(bx) - 1, y + h + 1, 2, 3, "#f4f2ea");
    return { x, y, cx: Math.round(bx), cy: Math.round(y + h / 2) };
}

function drawSnowmanDuetHologram(ctx, ship, emote, nowSec, sprites) {
    const t = emote.t || 0;
    const ch = getSnowmanDuetChoreography(t);
    const shipX = ship.x + (ship.emoteOffX || 0);
    const shipY = ship.y + (ship.emoteOffY || 0);
    const hx = ship.x + ch.holoOffX;
    const hy = ship.y + ch.holoOffY;
    const midX = (shipX + hx) * 0.5;
    const isChorus = ch.phase === "chorus";

    // Soft additive halo bloom right behind Chibi Saphyniel (clean silhouette glow, NO face bars!)
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const aura = ctx.createRadialGradient(hx, hy - 18, 4, hx, hy - 18, 42);
    aura.addColorStop(0.0, `rgba(196, 232, 255, ${(0.24 * ch.spotIntensity).toFixed(3)})`);
    aura.addColorStop(0.5, `rgba(180, 184, 240, ${(0.10 * ch.spotIntensity).toFixed(3)})`);
    aura.addColorStop(1.0, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath(); ctx.arc(hx, hy - 18, 42, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Holographic Chibi Saphyniel projection (crisp native pixel art + single subtle shimmer band!)
    const bCycle = nowSec % 3.4;
    const isBlink = bCycle > 3.16 && bCycle < 3.3;
    const spr = (isBlink && sprites?.saphyBlink?.complete && sprites.saphyBlink.naturalWidth > 0)
        ? sprites.saphyBlink
        : sprites?.saphyIdle;

    ctx.save();
    ctx.translate(hx, hy + 14);
    ctx.rotate(ch.holoRot);
    ctx.scale(ch.holoFlip * ch.holoSx, ch.holoSy);
    if (spr?.complete && spr.naturalWidth > 0) {
        const drawH = 60;
        const drawW = Math.round(drawH * (spr.naturalWidth / spr.naturalHeight));
        ctx.imageSmoothingEnabled = false;
        ctx.globalAlpha = 0.96;
        ctx.drawImage(spr, -drawW / 2, -drawH, drawW, drawH);

        // Soft curved cyan boot glow hugging her feet (zero boxy rectangle artifacts!)
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const footG = ctx.createRadialGradient(0, -3, 1, 0, -3, 16);
        footG.addColorStop(0.0, "rgba(182, 246, 255, 0.30)");
        footG.addColorStop(1.0, "rgba(156, 230, 242, 0)");
        ctx.fillStyle = footG;
        ctx.beginPath(); ctx.ellipse(0, -3, 16, 5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        // Delicate ascending holo-glint motes flanking her silhouette (face stays 100% crisp!)
        for (let i = 0; i < 6; i++) {
            const p = ((nowSec * 0.55) + i * 0.17) % 1;
            const side = i % 2 === 0 ? -1 : 1;
            const mx = side * (drawW * (0.36 + (i % 3) * 0.06)) + Math.sin(nowSec * 3 + i) * 2;
            const my = -6 - p * (drawH - 6);
            const ma = Math.sin(p * Math.PI) * 0.68;
            ctx.fillStyle = i % 3 === 0
                ? `rgba(255, 238, 174, ${ma.toFixed(2)})`
                : `rgba(182, 246, 255, ${ma.toFixed(2)})`;
            ctx.fillRect(Math.round(mx), Math.round(my), 1, i % 2 === 0 ? 2 : 1);
        }
    } else {
        px(ctx, -8, -36, 16, 30, "rgba(182, 224, 255, 0.9)");
        ctx.strokeStyle = "#fcfaf2"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(0, -40, 10, 3, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();

    // Floating twinkling pixel star-glints orbiting Saphyniel's halo/shoulders
    for (let i = 0; i < 4; i++) {
        const ang = nowSec * 1.45 + i * (Math.PI * 0.5);
        const sx = hx + Math.cos(ang) * 26;
        const sy = hy - 22 + Math.sin(ang * 2) * 9;
        const tw = 0.55 + Math.sin(nowSec * 7 + i * 2) * 0.45;
        ctx.save();
        ctx.globalAlpha = tw;
        drawPixelSpark(ctx, sx, sy, i % 2 === 0 ? 3 : 2, i % 2 === 0 ? "#ffe88e" : "#b8f2ff");
        ctx.restore();
    }

    // 3-tier parallax pixel snowfall (tiny frost dust + cross flakes + detailed 6-branch ice crystals!)
    const snowCount = isChorus ? 28 : (ch.phase === "tag" ? 18 : 13);
    for (let i = 0; i < snowCount; i++) {
        const depth = i % 3; // 0=distant dust, 1=mid cross, 2=detailed crystal
        const speed = (depth === 0 ? 15 : (depth === 1 ? 23 : 30)) * ch.snowBoost;
        const fall = ((nowSec * speed) + i * 19) % 146;
        const swayAmp = depth === 2 ? 22 : 13;
        const fx = midX - 96 + ((i * 31 + Math.sin(nowSec * (1.2 + depth * 0.35) + i) * swayAmp + 200) % 192);
        const fy = ship.y - 96 + fall;
        const a = Math.sin((fall / 146) * Math.PI) * (depth === 0 ? 0.55 : (depth === 1 ? 0.85 : 0.96));
        ctx.save();
        ctx.globalAlpha = Math.max(0, a);
        const sz = depth === 0 ? 1 : (depth === 1 ? 2 : 3);
        const col = i % 5 === 0 ? "#ffe88e" : "#e8fbff";
        drawPixelSnowflake(ctx, fx, fy, sz, col);
        ctx.restore();
    }

    // Luminous high-contrast music notes & rising hearts with soft glow halos
    const noteCount = isChorus ? 4 : 3;
    for (let i = 0; i < noteCount; i++) {
        const p = ((t * (isChorus ? 0.88 : 0.68)) + i * (1 / noteCount)) % 1;
        const ang = nowSec * (isChorus ? 2.1 : 1.55) + i * (Math.PI * 2 / noteCount);
        const nx = midX + Math.cos(ang) * (36 + p * 22);
        const ny = ship.y - 20 - p * 48;
        ctx.save();
        ctx.globalAlpha = Math.sin(p * Math.PI);
        if (ch.heartBurst && i % 2 === 0) {
            drawPixelHeart(ctx, nx, ny, 2, "#ff7e98", "#3d0d1a");
        } else {
            const isGold = i % 2 === 0;
            drawPixelNote(
                ctx, nx, ny, i % 2 === 1,
                isGold ? "#ffe88e" : "#9ce6f2",
                isGold ? "rgba(255, 226, 128, 0.22)" : "rgba(156, 230, 242, 0.22)"
            );
        }
        ctx.restore();
    }
}

export function drawEmoteFx(ctx, ship, emote, nowSec = 0, sprites = null) {
    if (!ctx || !ship || !emote || ship.dead) return;
    const t = emote.t || 0;
    const dur = emote.dur || 2;
    const fadeIn = Math.min(1, t / 0.14);
    const fadeOut = emote.cat === "dances" ? 1 : Math.max(0, Math.min(1, (dur - t) / 0.3));
    const alpha = Math.min(fadeIn, fadeOut);
    if (alpha <= 0.02) return;

    const popP = Math.min(1, t / 0.18);
    const popScale = popP < 1 ? 0.55 + Math.sin(popP * Math.PI * 0.72) * 0.58 : 1;
    const sx = ship.x + (ship.emoteOffX || 0);
    const sy = ship.y + (ship.emoteOffY || 0);

    ctx.save();
    ctx.globalAlpha = alpha;

    // === SPECIAL DUET DANCE: Chibi Saphyniel Hologram + Falling Snow ===
    if (emote.id === "snowman_duet") {
        drawSnowmanDuetHologram(ctx, ship, emote, nowSec, sprites);
        ctx.restore();
        return;
    }

    if (emote.cat === "dances") {
        // Caramelldansen disco prism rays!
        if (emote.id === "caramelldansen") {
            const cols = ["rgba(255,126,152,0.28)", "rgba(110,231,255,0.28)", "rgba(255,229,150,0.28)"];
            for (let i = 0; i < 3; i++) {
                ctx.save();
                ctx.translate(ship.x, ship.y);
                ctx.rotate(nowSec * 3.8 + (i * Math.PI * 2) / 3);
                ctx.fillStyle = cols[Math.floor(nowSec * 6 + i) % 3];
                ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-14, -56); ctx.lineTo(14, -56); ctx.closePath(); ctx.fill();
                ctx.restore();
            }
        }
        const ringCol = emote.id === "waltz" ? "229, 193, 88"
            : emote.id === "headbang" ? "255, 76, 108"
            : emote.id === "crab_rave" ? "255, 118, 72"
            : emote.id === "caramelldansen" ? "255, 126, 182"
            : "156, 230, 242";
        const pulse = 0.24 + Math.sin(nowSec * 7.5) * 0.08;
        ctx.save();
        ctx.strokeStyle = `rgba(${ringCol}, ${(pulse + 0.18).toFixed(2)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(ship.x, ship.y + 13, 28 + Math.sin(nowSec * 6) * 3, 12, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Moonwalk star trail behind ship
        if (emote.id === "moonwalk") {
            for (let i = 0; i < 4; i++) {
                const pxX = ship.x + (i - 1.5) * 14;
                drawPixelSpark(ctx, pxX, ship.y + 14 + Math.sin(nowSec * 6 + i) * 3, 2, i % 2 === 0 ? "#ffe596" : "#9ce6f2");
            }
        }
        const colors = emote.id === "crab_rave" ? ["#ff6b4a", "#ffe596", "#6ee7ff"]
            : emote.id === "headbang" ? ["#ff4568", "#ffffff", "#ffe596"]
            : ["#f4f2ea", "#9ce6f2", "#ffe596"];
        for (let i = 0; i < 3; i++) {
            const p = ((t * 0.95) + i * 0.33) % 1;
            const ang = (nowSec * 2.4) + i * (Math.PI * 2 / 3);
            const nx = sx + Math.cos(ang) * (20 + p * 12);
            const ny = sy - 10 - p * 36;
            ctx.save();
            ctx.globalAlpha = alpha * Math.sin(p * Math.PI);
            drawPixelNote(ctx, nx, ny, i === 1, colors[i]);
            ctx.restore();
        }
        ctx.restore();
        return;
    }

    if (emote.cat === "emotions") {
        ctx.translate(sx, sy - 34);
        ctx.scale(popScale, popScale);
        switch (emote.id) {
            case "happy": {
                const bob = Math.sin(t * 10) * 3;
                drawPixelSpark(ctx, -16, -6 + bob, 4, "#ffe596");
                drawPixelSpark(ctx, 16, -2 - bob, 5, "#9ce6f2");
                drawPixelSpark(ctx, 0, -14 + bob * 0.7, 4, "#ffffff");
                ctx.font = "bold 12px 'JetBrains Mono', monospace";
                ctx.textAlign = "center"; ctx.textBaseline = "middle";
                ctx.fillStyle = "#08090d"; ctx.fillText("^ ^", 1, 2);
                ctx.fillStyle = "#ffe596"; ctx.fillText("^ ^", 0, 1);
                break;
            }
            case "sad": {
                px(ctx, -12, -16, 24, 9, "#0b0d14"); px(ctx, -8, -20, 16, 6, "#0b0d14");
                px(ctx, -10, -14, 20, 6, "#7b8ba8"); px(ctx, -6, -18, 12, 4, "#a6b6d2");
                for (let i = 0; i < 3; i++) {
                    const drop = ((t * 2.2) + i * 0.34) % 1;
                    const dx = (i - 1) * 7, dy = -4 + drop * 18;
                    px(ctx, dx - 1, dy, 3, 5, "#0b0d14"); px(ctx, dx, dy + 1, 1, 3, "#7ce0ff");
                }
                break;
            }
            case "crying": {
                for (let side of [-1, 1]) {
                    const sx0 = side * 9;
                    px(ctx, sx0 - 3, -10, 6, 20, "#0b0d14");
                    px(ctx, sx0 - 2, -9, 4, 18, "#54b8dc");
                    const sh = (t * 26) % 8;
                    px(ctx, sx0 - 1, -8 + sh, 2, 4, "#e8fbff");
                }
                break;
            }
            case "angry": {
                ctx.translate(Math.sin(t * 50) * 1.4, 0);
                px(ctx, -11, -12, 22, 20, "rgba(255,60,80,0.22)");
                for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
                    px(ctx, dx * 4 - 2, dy * 4 - 2, 4, 4, "#0b0d14");
                    px(ctx, dx * 4 - 1, dy * 4 - 1, 2, 2, "#ff3b52");
                }
                px(ctx, -10, -3, 7, 2, "#ff6878"); px(ctx, 3, -3, 7, 2, "#ff6878");
                px(ctx, -2, -11, 2, 7, "#ff6878"); px(ctx, -2, 2, 2, 7, "#ff6878");
                drawPixelSpark(ctx, 14, -10, 3, "#ffb84d"); drawPixelSpark(ctx, -14, -6, 3, "#ff3b52");
                break;
            }
            case "surprise": {
                px(ctx, -7, -17, 5, 13, "#0b0d14"); px(ctx, -7, -2, 5, 5, "#0b0d14");
                px(ctx, 2, -17, 5, 13, "#0b0d14");  px(ctx, 2, -2, 5, 5, "#0b0d14");
                px(ctx, -6, -16, 3, 11, "#ffe596"); px(ctx, -6, -1, 3, 3, "#ffe596");
                px(ctx, 3, -16, 3, 11, "#ffe596");  px(ctx, 3, -1, 3, 3, "#ffe596");
                drawPixelSpark(ctx, -16, -12, 3, "#ffffff"); drawPixelSpark(ctx, 16, -10, 3, "#ffffff");
                break;
            }
            case "blush": {
                for (let s of [-11, 5]) {
                    px(ctx, s, -4, 7, 4, "rgba(255,112,152,0.52)");
                    px(ctx, s + 1, -4, 1, 4, "#ff5c8a"); px(ctx, s + 4, -4, 1, 4, "#ff5c8a");
                }
                drawPixelSpark(ctx, 0, -14, 3, "#ffd0db");
                break;
            }
            case "love": {
                const p1 = Math.sin(t * 5) * 4;
                drawPixelHeart(ctx, -12, -8 + p1, 1.5, "#ff4568");
                drawPixelHeart(ctx, 12, -12 - p1, 1.8, "#ff7ca0");
                drawPixelHeart(ctx, 0, -20 + p1 * 0.6, 1.4, "#ffe596");
                break;
            }
            case "sleepy": {
                ctx.font = "800 11px 'JetBrains Mono', monospace";
                ctx.textAlign = "center";
                for (let i = 0; i < 3; i++) {
                    const p = ((t * 0.65) + i * 0.33) % 1;
                    ctx.save();
                    ctx.globalAlpha = alpha * Math.sin(p * Math.PI);
                    ctx.fillStyle = "#b8c8ff";
                    ctx.fillText(i === 2 ? "Z" : "z", -6 + i * 8 + p * 8, -2 - p * 22);
                    ctx.restore();
                }
                break;
            }
            case "smug": {
                // Iconic pixel deal-with-it sunglasses!
                px(ctx, -14, -10, 28, 3, "#0b0d14");
                px(ctx, -13, -7, 11, 6, "#0b0d14");
                px(ctx, 2, -7, 11, 6, "#0b0d14");
                px(ctx, -11, -6, 3, 2, "#9ce6f2");
                px(ctx, 4, -6, 3, 2, "#9ce6f2");
                drawPixelSpark(ctx, 13, -11, 3, "#ffe596");
                break;
            }
            case "sweat": {
                const drop = (t * 14) % 10;
                px(ctx, 8, -14 + drop, 7, 10, "#0b0d14");
                px(ctx, 9, -13 + drop, 5, 8, "#54b8dc");
                px(ctx, 10, -11 + drop, 2, 3, "#e8fbff");
                break;
            }
            case "deadpan": {
                const b = drawPixelSpeechBubble(ctx, 0, 2, 38, 18, "#6e7694");
                const dots = 1 + (Math.floor(t * 2.2) % 3);
                for (let i = 0; i < dots; i++) px(ctx, b.cx - 8 + i * 7, b.cy - 2, 3, 3, "#1a1e2a");
                break;
            }
            case "starry": {
                // Saphyniel rectangular lavender starlight eyes!
                for (const ex of [-10, 10]) {
                    px(ctx, ex - 6, -12, 12, 8, "#0b0d14");
                    px(ctx, ex - 5, -11, 10, 6, "#b4b8e0");
                    drawPixelSpark(ctx, ex, -8, 3, "#ffffff");
                }
                break;
            }
            default: break;
        }
        ctx.restore();
        return;
    }

    // === GESTOS: Crisp Pixel Speech Bubbles ===
    const floatY = Math.sin(nowSec * 4.5) * 1.6;
    ctx.translate(sx, sy - 33 + floatY);
    ctx.scale(popScale, popScale);
    ctx.font = "800 10px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (emote.id === "wave") {
        const b = drawPixelSpeechBubble(ctx, 0, 0, 56, 22, "#e5c158");
        ctx.fillStyle = "#0e1017"; ctx.fillText("¡HOLA!", b.cx + 1, b.cy + 0.5);
    } else if (emote.id === "clock") {
        const b = drawPixelSpeechBubble(ctx, 0, 0, 52, 22, "#3ba4cc");
        ctx.fillStyle = "#0d1620"; ctx.fillText("04:17", b.cx + 1, b.cy + 0.5);
    } else if (emote.id === "gg") {
        const b = drawPixelSpeechBubble(ctx, 0, 0, 44, 22, "#e5c158");
        ctx.fillStyle = "#8a5c0a"; ctx.fillText("GG!", b.cx + 1, b.cy + 0.5);
        drawPixelSpark(ctx, 18, -22, 3, "#ffe88e");
    } else if (emote.id === "f_respect") {
        const b = drawPixelSpeechBubble(ctx, 0, 0, 34, 22, "#4a5268");
        ctx.fillStyle = "#181d2a"; ctx.fillText("[F]", b.cx + 1, b.cy + 0.5);
    } else if (emote.id === "thumbs_up") {
        const b = drawPixelSpeechBubble(ctx, 0, 0, 46, 22, "#248f6b");
        ctx.fillStyle = "#16684a"; ctx.fillText("¡BIEN!", b.cx + 1, b.cy + 0.5);
    } else if (emote.id === "coffee") {
        const b = drawPixelSpeechBubble(ctx, 0, 0, 38, 24, "#6e4e3a");
        px(ctx, b.cx - 5, b.cy - 3, 9, 8, "#0b0d14");
        px(ctx, b.cx - 4, b.cy - 2, 7, 6, "#6e4e3a");
        px(ctx, b.cx + 4, b.cy - 1, 3, 4, "#0b0d14");
        const st = Math.floor(t * 4) % 3;
        px(ctx, b.cx - 3, b.cy - 6 - st, 2, 2, "#7ce0ff");
        px(ctx, b.cx + 1, b.cy - 7 - ((st + 1) % 3), 2, 2, "#9ce6f2");
    } else if (emote.id === "peace") {
        const b = drawPixelSpeechBubble(ctx, 0, 0, 42, 22, "#9ce6f2");
        ctx.fillStyle = "#164660"; ctx.fillText("PAZ", b.cx + 1, b.cy + 0.5);
    } else if (emote.id === "heart") {
        const b = drawPixelSpeechBubble(ctx, 0, 0, 34, 24, "#e63956");
        const pulse = 1 + Math.sin(nowSec * 9) * 0.08;
        ctx.save(); ctx.translate(b.cx + 1, b.cy); ctx.scale(pulse, pulse);
        drawPixelHeart(ctx, 0, 0, 2, "#e63956", "#3d0d1a");
        ctx.restore();
    } else if (emote.id === "ok") {
        const b = drawPixelSpeechBubble(ctx, 0, 0, 32, 22, "#248f6b");
        ctx.strokeStyle = "#187556"; ctx.lineWidth = 3; ctx.lineCap = "square";
        ctx.beginPath(); ctx.moveTo(b.cx - 6, b.cy + 1); ctx.lineTo(b.cx - 2, b.cy + 5); ctx.lineTo(b.cx + 7, b.cy - 5); ctx.stroke();
    } else if (emote.id === "question") {
        const b = drawPixelSpeechBubble(ctx, 0, 0, 30, 22, "#4b6b94");
        ctx.font = "800 14px 'JetBrains Mono', monospace";
        ctx.fillStyle = "#182436"; ctx.fillText("?", b.cx + 1, b.cy + 1);
    } else if (emote.id === "alert") {
        const b = drawPixelSpeechBubble(ctx, 0, 0, 30, 22, "#d92b46");
        ctx.font = "800 14px 'JetBrains Mono', monospace";
        ctx.fillStyle = "#d92b46"; ctx.fillText("!", b.cx + 1, b.cy + 1);
    }
    ctx.restore();
}
