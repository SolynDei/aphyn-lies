// APHYN LIES — High-Craft Pixel-Art Emote FX Renderer (34 Emotes + Holographic Chibi Saphyniel Duet!)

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

function drawPixelNote(ctx, x, y, doubleNote, color) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    px(ctx, -5, 1, 5, 4, "#08090d");
    px(ctx, -4, 2, 3, 2, color);
    px(ctx, -1, -7, 2, 10, "#08090d");
    px(ctx, 0, -6, 1, 8, color);
    if (doubleNote) {
        px(ctx, 3, -1, 5, 4, "#08090d");
        px(ctx, 4, 0, 3, 2, color);
        px(ctx, 7, -9, 2, 10, "#08090d");
        px(ctx, 7, -8, 1, 8, color);
        px(ctx, -1, -9, 10, 3, "#08090d");
        px(ctx, 0, -8, 8, 2, color);
    } else {
        px(ctx, 0, -7, 5, 3, "#08090d");
        px(ctx, 0, -6, 4, 2, color);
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
    px(ctx, x - sz, y, sz * 2 + 1, 1, color);
    px(ctx, x, y - sz, 1, sz * 2 + 1, color);
    if (sz >= 2) {
        px(ctx, x - 1, y - 1, 3, 3, "#9ce6f2");
        px(ctx, x, y, 1, 1, "#ffffff");
    }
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
    const barDur = 1.875;
    const phrasePos = (t % (barDur * 4)) / barDur;
    const wAng = (t / barDur) * Math.PI * 2;
    const shipX = ship.x + (ship.emoteOffX || 0);
    const shipY = ship.y + (ship.emoteOffY || 0);

    // Chibi Saphyniel mirrors the ship's exact 3/4 waltz choreography!
    let holoOffX = 24 - Math.sin(wAng * 0.5) * 12;
    let holoOffY = -Math.abs(Math.sin(wAng * 1.5)) * 7;
    let holoRot = -Math.cos(wAng * 0.5) * 0.12;
    let flipX = 1;
    let holoScaleX = 1 + Math.sin(wAng * 3) * 0.04;
    let holoScaleY = 1 - Math.sin(wAng * 3) * 0.04;
    if (phrasePos >= 2.0 && phrasePos < 3.0) {
        const u = phrasePos - 2.0;
        holoOffX = 26 - Math.sin(wAng) * 8;
        holoOffY = -Math.sin(u * Math.PI) * 14;
        flipX = Math.cos(u * Math.PI * 2) >= 0 ? 1 : -1;
        holoScaleX = Math.max(0.28, Math.abs(Math.cos(u * Math.PI * 2)));
        holoRot = Math.sin(u * Math.PI * 2) * 0.15;
    }

    const hx = ship.x + holoOffX;
    const hy = ship.y + holoOffY;

    // 1. Cozy snowy waltz circle spotlight on floor connecting both dancers!
    ctx.save();
    const grad = ctx.createRadialGradient(ship.x, ship.y + 10, 6, ship.x, ship.y + 10, 68);
    grad.addColorStop(0, "rgba(182, 232, 255, 0.24)");
    grad.addColorStop(0.65, "rgba(180, 184, 224, 0.12)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.ellipse(ship.x, ship.y + 12, 68, 28, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(232, 251, 255, 0.45)";
    ctx.lineWidth = 1.6;
    ctx.setLineDash([6, 6]);
    ctx.beginPath(); ctx.ellipse(ship.x, ship.y + 12, 52 + Math.sin(wAng) * 3, 21, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 2. Holographic emitter beam from ship hull to chibi Saphyniel!
    ctx.save();
    const beamGrad = ctx.createLinearGradient(shipX, shipY, hx, hy);
    beamGrad.addColorStop(0, "rgba(156, 230, 242, 0.44)");
    beamGrad.addColorStop(1, "rgba(216, 220, 255, 0.10)");
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(shipX, shipY - 4);
    ctx.lineTo(hx - 16, hy - 34);
    ctx.lineTo(hx + 16, hy + 16);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 3. Holographic Chibi Saphyniel projection (saphy_chibi.png / blink!)
    const bCycle = nowSec % 3.4;
    const isBlink = bCycle > 3.16 && bCycle < 3.3;
    const spr = (isBlink && sprites?.saphyBlink?.complete && sprites.saphyBlink.naturalWidth > 0)
        ? sprites.saphyBlink
        : sprites?.saphyIdle;

    ctx.save();
    ctx.translate(hx, hy + 14);
    ctx.rotate(holoRot);
    ctx.scale(flipX * holoScaleX, holoScaleY);
    if (spr?.complete && spr.naturalWidth > 0) {
        const drawH = 54;
        const drawW = Math.round(drawH * (spr.naturalWidth / spr.naturalHeight));
        ctx.imageSmoothingEnabled = false;
        // Soft cyan-lavender hologram aura
        ctx.globalAlpha = 0.86 + Math.sin(nowSec * 14) * 0.06;
        ctx.drawImage(spr, -drawW / 2, -drawH, drawW, drawH);
        // Subtle hologram scanline sheen
        ctx.fillStyle = "rgba(156, 230, 242, 0.18)";
        for (let sy = -drawH; sy < 0; sy += 4) {
            ctx.fillRect(-drawW / 2, sy + ((nowSec * 22) % 4), drawW, 1);
        }
    } else {
        // Headless/fallback crisp silhouette
        px(ctx, -8, -36, 16, 30, "rgba(182, 224, 255, 0.85)");
        ctx.strokeStyle = "#fcfaf2"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(0, -40, 10, 3, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();

    // 4. Falling pixel snowflakes & music-box heart notes across the duet spotlight!
    for (let i = 0; i < 12; i++) {
        const fall = ((nowSec * (18 + (i % 4) * 6)) + i * 19) % 86;
        const fx = ship.x - 58 + ((i * 23 + Math.sin(nowSec * 1.4 + i) * 14 + 120) % 116);
        const fy = ship.y - 54 + fall;
        const a = Math.sin((fall / 86) * Math.PI) * 0.88;
        ctx.save();
        ctx.globalAlpha = Math.max(0, a);
        drawPixelSnowflake(ctx, fx, fy, i % 3 === 0 ? 2 : 1, i % 4 === 0 ? "#ffe88e" : "#e8fbff");
        ctx.restore();
    }
    for (let i = 0; i < 3; i++) {
        const p = ((t * 0.72) + i * 0.33) % 1;
        const ang = nowSec * 1.9 + i * (Math.PI * 2 / 3);
        const nx = ship.x + 6 + Math.cos(ang) * (28 + p * 14);
        const ny = ship.y - 18 - p * 36;
        ctx.save();
        ctx.globalAlpha = Math.sin(p * Math.PI);
        if (i === 2 && phrasePos >= 3.0) drawPixelHeart(ctx, nx, ny, 1.5, "#ff9ab8", "#3d0d1a");
        else drawPixelNote(ctx, nx, ny, i === 1, i === 0 ? "#ffe88e" : "#9ce6f2");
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
