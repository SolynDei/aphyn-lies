// APHYN LIES — Crisp Pixel-Art Emote FX Renderer (Post-Darkness Pass)
// Draws expressive emotion icons, floating dance notes, and NieR pixel speech bubbles above the ship.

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

function drawPixelSpeechBubble(ctx, bx, by, w, h, accent = "#0c0e14") {
    const x = Math.round(bx - w / 2);
    const y = Math.round(by - h);
    // Drop shadow
    px(ctx, x + 2, y + 4, w, h - 2, "rgba(0,0,0,0.42)");
    // Crisp stepped pixel outline
    px(ctx, x + 2, y - 2, w - 4, h + 4, "#0b0d14");
    px(ctx, x - 2, y + 2, w + 4, h - 4, "#0b0d14");
    px(ctx, x, y, w, h, "#f4f2ea");
    // Top subtle warm bevel
    px(ctx, x + 2, y + 1, w - 4, 2, "#ffffff");
    // Bottom subtle parchment rim
    px(ctx, x + 2, y + h - 3, w - 4, 2, "#d8d1be");
    // Side micro accent ticks (NieR aesthetic)
    px(ctx, x + 1, y + 3, 2, h - 6, accent === "#0c0e14" ? "#c9c1ab" : accent);
    // Pixel tail pointing cleanly to ship
    px(ctx, Math.round(bx) - 5, y + h, 10, 3, "#0b0d14");
    px(ctx, Math.round(bx) - 3, y + h + 2, 6, 3, "#0b0d14");
    px(ctx, Math.round(bx) - 1, y + h + 4, 2, 2, "#0b0d14");
    px(ctx, Math.round(bx) - 3, y + h - 1, 6, 3, "#f4f2ea");
    px(ctx, Math.round(bx) - 1, y + h + 1, 2, 3, "#f4f2ea");
    return { x, y, cx: Math.round(bx), cy: Math.round(y + h / 2) };
}

export function drawEmoteFx(ctx, ship, emote, nowSec = 0) {
    if (!ctx || !ship || !emote || ship.dead) return;
    const t = emote.t || 0;
    const dur = emote.dur || 2;
    const fadeIn = Math.min(1, t / 0.14);
    const fadeOut = emote.cat === "dances" ? 1 : Math.max(0, Math.min(1, (dur - t) / 0.3));
    const alpha = Math.min(fadeIn, fadeOut);
    if (alpha <= 0.02) return;

    // Pop-in elastic bounce
    const popP = Math.min(1, t / 0.18);
    const popScale = popP < 1 ? 0.55 + Math.sin(popP * Math.PI * 0.72) * 0.58 : 1;

    const sx = ship.x + (ship.emoteOffX || 0);
    const sy = ship.y + (ship.emoteOffY || 0);

    ctx.save();
    ctx.globalAlpha = alpha;

    if (emote.cat === "dances") {
        // Subtle glowing circular floor spotlight beneath dancing ship
        const pulse = 0.24 + Math.sin(nowSec * 7.5) * 0.08;
        ctx.save();
        ctx.strokeStyle = emote.id === "waltz"
            ? `rgba(229, 193, 88, ${(pulse + 0.18).toFixed(2)})`
            : `rgba(156, 230, 242, ${(pulse + 0.18).toFixed(2)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(ship.x, ship.y + 13, 28 + Math.sin(nowSec * 6) * 3, 12, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Floating animated musical notes rising cleanly around ship
        const colors = ["#f4f2ea", "#9ce6f2", "#ffe596"];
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
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillStyle = "#08090d";
                ctx.fillText("^ ^", 1, 2);
                ctx.fillStyle = "#ffe596";
                ctx.fillText("^ ^", 0, 1);
                break;
            }
            case "sad": {
                // Little slate pixel rain cloud
                px(ctx, -12, -16, 24, 9, "#0b0d14");
                px(ctx, -8, -20, 16, 6, "#0b0d14");
                px(ctx, -10, -14, 20, 6, "#7b8ba8");
                px(ctx, -6, -18, 12, 4, "#a6b6d2");
                // Animated falling lunar-cyan pixel tears
                for (let i = 0; i < 3; i++) {
                    const drop = ((t * 2.2) + i * 0.34) % 1;
                    const dx = (i - 1) * 7;
                    const dy = -4 + drop * 18;
                    px(ctx, dx - 1, dy, 3, 5, "#0b0d14");
                    px(ctx, dx, dy + 1, 1, 3, "#7ce0ff");
                }
                break;
            }
            case "angry": {
                const jx = Math.sin(t * 50) * 1.4;
                ctx.translate(jx, 0);
                // Crisp crimson-gold pixel anger vein (╬)
                px(ctx, -11, -12, 22, 20, "rgba(255,60,80,0.22)");
                for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
                    px(ctx, dx * 4 - 2, dy * 4 - 2, 4, 4, "#0b0d14");
                    px(ctx, dx * 4 - 1, dy * 4 - 1, 2, 2, "#ff3b52");
                }
                px(ctx, -10, -3, 7, 2, "#ff6878");
                px(ctx, 3, -3, 7, 2, "#ff6878");
                px(ctx, -2, -11, 2, 7, "#ff6878");
                px(ctx, -2, 2, 2, 7, "#ff6878");
                drawPixelSpark(ctx, 14, -10, 3, "#ffb84d");
                drawPixelSpark(ctx, -14, -6, 3, "#ff3b52");
                break;
            }
            case "surprise": {
                const flash = Math.min(1, t / 0.12);
                ctx.fillStyle = `rgba(255, 229, 150, ${(0.36 * (1 - t / dur)).toFixed(2)})`;
                ctx.beginPath(); ctx.arc(0, -4, 18, 0, Math.PI * 2); ctx.fill();
                // Double pixel exclamation burst
                px(ctx, -7, -17, 5, 13, "#0b0d14"); px(ctx, -7, -2, 5, 5, "#0b0d14");
                px(ctx, 2, -17, 5, 13, "#0b0d14");  px(ctx, 2, -2, 5, 5, "#0b0d14");
                px(ctx, -6, -16, 3, 11, "#ffe596"); px(ctx, -6, -1, 3, 3, "#ffe596");
                px(ctx, 3, -16, 3, 11, "#ffe596");  px(ctx, 3, -1, 3, 3, "#ffe596");
                if (flash > 0.5) {
                    drawPixelSpark(ctx, -16, -12, 3, "#ffffff");
                    drawPixelSpark(ctx, 16, -10, 3, "#ffffff");
                }
                break;
            }
            default:
                break;
        }
        ctx.restore();
        return;
    }

    // === GESTOS: Crisp Pixel Speech Bubble ===
    const floatY = Math.sin(nowSec * 4.5) * 1.6;
    ctx.translate(sx, sy - 33 + floatY);
    ctx.scale(popScale, popScale);

    if (emote.id === "wave") {
        const b = drawPixelSpeechBubble(ctx, 0, 0, 56, 22, "#e5c158");
        ctx.font = "800 10px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#0e1017";
        ctx.fillText("¡HOLA!", b.cx + 1, b.cy + 0.5);
    } else if (emote.id === "clock") {
        const b = drawPixelSpeechBubble(ctx, 0, 0, 52, 22, "#3ba4cc");
        ctx.font = "800 10px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#0d1620";
        ctx.fillText("04:17", b.cx + 1, b.cy + 0.5);
    } else if (emote.id === "heart") {
        const b = drawPixelSpeechBubble(ctx, 0, 0, 34, 24, "#e63956");
        const pulse = 1 + Math.sin(nowSec * 9) * 0.08;
        ctx.save();
        ctx.translate(b.cx + 1, b.cy);
        ctx.scale(pulse, pulse);
        drawPixelHeart(ctx, 0, 0, 2, "#e63956", "#3d0d1a");
        ctx.restore();
    } else if (emote.id === "ok") {
        const b = drawPixelSpeechBubble(ctx, 0, 0, 32, 22, "#248f6b");
        ctx.strokeStyle = "#187556";
        ctx.lineWidth = 3;
        ctx.lineCap = "square";
        ctx.beginPath();
        ctx.moveTo(b.cx - 6, b.cy + 1);
        ctx.lineTo(b.cx - 2, b.cy + 5);
        ctx.lineTo(b.cx + 7, b.cy - 5);
        ctx.stroke();
    } else if (emote.id === "question") {
        const b = drawPixelSpeechBubble(ctx, 0, 0, 30, 22, "#4b6b94");
        ctx.font = "800 14px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#182436";
        ctx.fillText("?", b.cx + 1, b.cy + 1);
    } else if (emote.id === "alert") {
        const b = drawPixelSpeechBubble(ctx, 0, 0, 30, 22, "#d92b46");
        ctx.font = "800 14px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#d92b46";
        ctx.fillText("!", b.cx + 1, b.cy + 1);
    }

    ctx.restore();
}
