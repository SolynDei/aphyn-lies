// Zona 3 — «Deux / Deux Dei» Floor & Cover Render Layer
// Phase 1: High-craft «Plaza 04:17» 1v1 Simulation Arena w/ fallen pilot relics, towering 04:17 wall,
//          braided sparking cables at 50%, darkened void at 25%, and 4 destructible LED covers!
// Phase 2: Delegates to Lunar Surface (100%->50%) & Deep Orbital Space (50%->0%) in deux-cosmos-floor.js!

import { pRect, pEllipse, pCable, hash2 } from "./reality/helpers.js";
import { DEUX_NORTH_WALL_Y } from "../../../gameplay/deux-boss/constants.js";
import { drawDeuxLunarFloor, drawDeuxSpaceFloor, drawDeuxAscentFloor, drawPixelEarth } from "./deux-cosmos-floor.js";

function drawPanoramic0417Wall(ctx, arenaW, arenaH, stage, nowSec, beatPulse = 0) {
    const wallTop = -arenaH;
    const wallH = DEUX_NORTH_WALL_Y - wallTop;
    pRect(ctx, -arenaW, wallTop, arenaW * 2, wallH, "#090c14");

    const bayW = Math.floor((arenaW * 2 - 48) / 5);
    for (let i = 0; i < 5; i++) {
        const bx = -arenaW + 24 + i * bayW;
        const isCenter = i === 2;
        pRect(ctx, bx + 4, wallTop + 8, bayW - 8, wallH - 14, "#151a28");
        pRect(ctx, bx + 8, wallTop + 12, bayW - 16, wallH - 22, stage === 2 ? "#0b0d14" : (isCenter ? "#181322" : "#101b29"));

        if (stage < 2) {
            const scanY = wallTop + 14 + Math.floor(((nowSec * 32 + i * 19) % Math.max(12, wallH - 30)));
            pRect(ctx, bx + 10, scanY, bayW - 20, 2, "rgba(156, 230, 242, 0.16)");

            if (isCenter) {
                const flicker = stage === 1 && hash2(Math.floor(nowSec * 14), 7) > 0.72;
                ctx.save();
                ctx.font = `bold ${Math.round(36 + beatPulse * 3)}px 'JetBrains Mono', monospace`;
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillStyle = flicker ? "rgba(255, 92, 114, 0.94)" : `rgba(255, 198, 112, ${(0.86 + beatPulse * 0.14).toFixed(2)})`;
                ctx.fillText("04:17", bx + bayW / 2, wallTop + wallH / 2 + 1);
                ctx.font = "bold 8px monospace";
                ctx.fillStyle = "rgba(156, 230, 242, 0.68)";
                ctx.fillText("SEÑAL CONGELADA · #0416", bx + bayW / 2, wallTop + wallH - 18);
                ctx.restore();
            } else {
                const col = stage === 1 ? "#ff8a5c" : "#4ea6ee";
                for (let b = 0; b < 4; b++) {
                    const rw = 28 + Math.floor(hash2(i * 11 + b, 3) * (bayW - 76));
                    const ry = wallTop + 20 + b * 14;
                    pRect(ctx, bx + 18, ry, rw, 4, b % 2 === 0 ? col : "rgba(235, 224, 255, 0.25)");
                }
            }
        }
        if (stage >= 1) {
            ctx.save();
            ctx.strokeStyle = "rgba(8, 10, 16, 0.9)";
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(bx + 24, wallTop + 14);
            ctx.lineTo(bx + bayW * 0.55, wallTop + wallH * 0.5);
            ctx.lineTo(bx + bayW * 0.42, wallTop + wallH - 12);
            ctx.stroke();
            ctx.restore();
        }
        pRect(ctx, bx + 6, wallTop + 10, 4, 4, "#4e5a72");
        pRect(ctx, bx + bayW - 10, wallTop + 10, 4, 4, "#4e5a72");
    }

    pRect(ctx, -arenaW, DEUX_NORTH_WALL_Y - 6, arenaW * 2, 10, "#242a3a");
    pRect(ctx, -arenaW, DEUX_NORTH_WALL_Y + 2, arenaW * 2, 3, stage === 2 ? "#e5c158" : "#6ee7ff");
    for (let cx = -arenaW + 90; cx < arenaW - 90; cx += 280) {
        pCable(ctx, cx, DEUX_NORTH_WALL_Y - 12, cx + 110, DEUX_NORTH_WALL_Y + 4, 14, 3, "#c93b4b", "#ff8a96");
        pCable(ctx, cx + 18, DEUX_NORTH_WALL_Y - 10, cx + 96, DEUX_NORTH_WALL_Y + 2, 8, 2, "#4ea6ee", "#9ce6f2");
    }
}

function drawFallenPilotRelics(ctx) {
    // Silent scarred chassis fragments resting near the north pedestal (frames the Intro Shot 1->2!)
    for (const [rx, ry, rot, tag] of [[-178, -238, -0.4, "#0104"], [192, -232, 0.52, "#0389"], [-420, -242, 0.25, "#0042"]]) {
        ctx.save();
        ctx.translate(rx, ry);
        ctx.rotate(rot);
        pEllipse(ctx, 0, 8, 22, 8, "rgba(0,0,0,0.45)", 2);
        pRect(ctx, -16, -7, 30, 13, "#0b0e15");
        pRect(ctx, -14, -5, 24, 9, "#2a3142");
        pRect(ctx, -4, -3, 8, 4, "#161a24");
        ctx.font = "bold 7px monospace";
        ctx.fillStyle = "rgba(156, 230, 242, 0.34)";
        ctx.fillText(tag, -12, -10);
        ctx.restore();
    }
}

function drawDeuxCovers(ctx, covers, nowSec) {
    for (const c of (covers || [])) {
        const hw = Math.round(c.w / 2);
        const hh = Math.round(c.h / 2);
        const x = Math.round(c.x - hw);
        const y = Math.round(c.y - hh);

        if (c.broken) {
            pRect(ctx, x + 4, y + 8, c.w - 8, c.h - 14, "#0d1018");
            pRect(ctx, x + 10, y + 14, 18, 6, "#282e3e");
            pRect(ctx, x + c.w - 28, y + 12, 14, 6, "#282e3e");
            pRect(ctx, x + hw - 8, y + hh - 2, 16, 2, "#ff9b42");
            continue;
        }

        const pct = c.hp / Math.max(1, c.maxHp);
        const trim = c.hitFlash > 0 ? "#ffffff" : (pct < 0.35 ? "#ff5c72" : (pct < 0.7 ? "#ff9b42" : "#6ee7ff"));
        const body = c.hitFlash > 0 ? "#4e5c72" : "#1d2436";

        pRect(ctx, x - 3, y + 6, c.w + 6, c.h, "rgba(0,0,0,0.45)");
        pRect(ctx, x - 2, y - 2, c.w + 4, c.h + 4, "#08090f");
        pRect(ctx, x, y, c.w, c.h, body);
        pRect(ctx, x, y, c.w, 6, "#344059");
        pRect(ctx, x + 4, y + 10, c.w - 8, c.h - 18, "#101624");
        pRect(ctx, x + 6, y + 2, Math.round((c.w - 12) * pct), 3, trim);
        for (let sx = x + 6; sx < x + c.w - 12; sx += 16) {
            pRect(ctx, sx, y + c.h - 8, 8, 5, "#2b3244");
        }
        if (pct < 0.7) {
            pRect(ctx, x + 22, y + 12, 3, 12, "#07090e");
            pRect(ctx, x + 24, y + 20, 10, 2, "#07090e");
            if (hash2(Math.floor(nowSec * 12), c.x) > 0.72) {
                pRect(ctx, x + 26, y + 14, 5, 5, "#ffe596");
            }
        }
    }
}

function drawBlownOpenLunarSkyWall(ctx, arenaW, arenaH, nowSec) {
    // Roof completely shattered open after Deux Dei breakout -> real starry lunar sky & Crescent Earth!
    const wallTop = -arenaH;
    const wallH = DEUX_NORTH_WALL_Y - wallTop;
    const sky = ctx.createLinearGradient(0, wallTop, 0, DEUX_NORTH_WALL_Y + 40);
    sky.addColorStop(0, "#03060f");
    sky.addColorStop(0.65, "#091327");
    sky.addColorStop(1, "#14243b");
    pRect(ctx, -arenaW, wallTop, arenaW * 2, wallH + 6, sky);

    // Real steady twinkling stars (never glitchy CRT pixels!)
    for (let i = 0; i < 68; i++) {
        const sx = -arenaW + 24 + hash2(i * 19, 5) * (arenaW * 2 - 48);
        const sy = wallTop + 10 + hash2(i * 7, 13) * Math.max(24, wallH - 22);
        const tw = 0.45 + 0.55 * Math.sin(nowSec * (1.2 + hash2(i, 3) * 1.8) + i * 2.1);
        const sz = i % 7 === 0 ? 3 : 2;
        ctx.fillStyle = i % 5 === 0
            ? `rgba(198, 232, 255, ${tw.toFixed(2)})`
            : `rgba(255, 250, 234, ${tw.toFixed(2)})`;
        ctx.fillRect(Math.round(sx), Math.round(sy), sz, sz);
    }

    // Iconic Crescent Earth watching calmly over the open plaza
    drawPixelEarth(ctx, -185, wallTop + Math.round(wallH * 0.48), 38, 1.0);

    // Jagged shattered ceiling girders & bent reinforcing rods framing the blown-out opening
    pRect(ctx, -arenaW, wallTop, 92, wallH, "#10141f");
    pRect(ctx, arenaW - 92, wallTop, 92, wallH, "#10141f");
    ctx.save();
    ctx.fillStyle = "#181e2d";
    ctx.beginPath();
    ctx.moveTo(-arenaW + 90, wallTop); ctx.lineTo(-arenaW + 172, wallTop + 26);
    ctx.lineTo(-arenaW + 132, wallTop + 62); ctx.lineTo(-arenaW + 190, DEUX_NORTH_WALL_Y);
    ctx.lineTo(-arenaW + 90, DEUX_NORTH_WALL_Y); ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(arenaW - 90, wallTop); ctx.lineTo(arenaW - 184, wallTop + 24);
    ctx.lineTo(arenaW - 140, wallTop + 68); ctx.lineTo(arenaW - 196, DEUX_NORTH_WALL_Y);
    ctx.lineTo(arenaW - 90, DEUX_NORTH_WALL_Y); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#4d5e7a"; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-arenaW + 172, wallTop + 26); ctx.lineTo(-arenaW + 204, wallTop + 42);
    ctx.moveTo(arenaW - 184, wallTop + 24); ctx.lineTo(arenaW - 216, wallTop + 40);
    ctx.stroke();
    ctx.restore();

    // Fractured low parapet wall with soft starlight trim + faint pale remnant of 04:17 plaque
    pRect(ctx, -arenaW, DEUX_NORTH_WALL_Y - 6, arenaW * 2, 10, "#1d2332");
    pRect(ctx, -arenaW, DEUX_NORTH_WALL_Y + 2, arenaW * 2, 2.5, "rgba(182, 224, 248, 0.55)");
    for (let cx = -arenaW + 110; cx < arenaW - 110; cx += 260) {
        pCable(ctx, cx, DEUX_NORTH_WALL_Y - 12, cx + 64, DEUX_NORTH_WALL_Y + 3, 11, 2.5, "#6c2f3b", "#c97482");
    }
    // Broken silent memorial screen fragment on far left parapet
    pRect(ctx, -340, DEUX_NORTH_WALL_Y - 26, 78, 22, "#131722");
    ctx.save();
    ctx.font = "bold 11px 'JetBrains Mono', monospace";
    ctx.fillStyle = "rgba(255, 198, 112, 0.42)";
    ctx.textAlign = "center";
    ctx.fillText("04:17", -301, DEUX_NORTH_WALL_Y - 11);
    ctx.restore();
}

function drawPhase1PlazaFloor(ctx, state, nowSec) {
    const { arenaW, arenaH } = state;
    const d = state.deux || {};
    const stage = d.backdropStage || 0;
    const bp = d.beatPulse || 0;
    const roofBroken = Boolean(d.roofBroken || d.aftermath);

    pRect(ctx, -arenaW - 220, -arenaH - 180, (arenaW + 220) * 2, (arenaH + 180) * 2, "#05060b");
    pRect(ctx, -arenaW, DEUX_NORTH_WALL_Y, arenaW * 2, arenaH - DEUX_NORTH_WALL_Y,
        roofBroken ? "#111622" : (stage === 0 ? "#161b28" : (stage === 1 ? "#12131f" : "#07090f")));

    const tile = 96;
    for (let y = DEUX_NORTH_WALL_Y; y < arenaH; y += tile) {
        for (let x = -arenaW; x < arenaW; x += tile) {
            const tx = Math.floor(x / tile);
            const ty = Math.floor(y / tile);
            const isAlt = (tx + ty) % 2 === 0;
            const broken = stage === 1 && hash2(tx * 7 + 3, ty * 13 + 1) > 0.7;

            if (stage === 2) {
                pRect(ctx, x + 2, y + 2, tile - 4, tile - 4, isAlt ? "#0a0d16" : "#080b12");
                pRect(ctx, x + 4, y + 4, tile - 8, 2, "rgba(110, 231, 255, 0.08)");
            } else if (broken) {
                pRect(ctx, x + 2, y + 2, tile - 4, tile - 4, "#0a0c13");
                pRect(ctx, x + 12, y + 22, tile - 24, 5, "#9c2e3e");
                pRect(ctx, x + 18, y + 54, tile - 36, 5, "#3a7cb8");
                if (hash2(tx + ty, Math.floor(nowSec * 10)) > 0.78) {
                    pRect(ctx, x + 42, y + 36, 8, 8, "#ffe596");
                }
            } else {
                pRect(ctx, x + 2, y + 2, tile - 4, tile - 4, isAlt ? "#1c2232" : "#181d2c");
                pRect(ctx, x + 8, y + 8, tile - 16, 2, "rgba(156, 230, 242, 0.06)");
                pRect(ctx, x + 6, y + 6, 3, 3, "#364159");
                pRect(ctx, x + tile - 9, y + tile - 9, 3, 3, "#364159");
            }
        }
    }

    pEllipse(ctx, 0, 24, 148 + bp * 8, 102 + bp * 5, stage === 2 ? `rgba(229, 193, 88, ${(0.05 + bp * 0.08).toFixed(2)})` : `rgba(110, 231, 255, ${(0.06 + bp * 0.08).toFixed(2)})`, 3);
    ctx.save();
    ctx.strokeStyle = stage === 2 ? "rgba(229, 193, 88, 0.25)" : "rgba(156, 230, 242, 0.22)";
    ctx.lineWidth = 2.5;
    ctx.setLineDash([14, 10]);
    ctx.beginPath(); ctx.ellipse(0, 24, 148, 102, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    pRect(ctx, -180, 23, 360, 2, "rgba(156, 230, 242, 0.14)");
    pRect(ctx, -1, -108, 2, 264, "rgba(156, 230, 242, 0.14)");

    drawFallenPilotRelics(ctx);
    if (roofBroken) drawBlownOpenLunarSkyWall(ctx, arenaW, arenaH, nowSec);
    else drawPanoramic0417Wall(ctx, arenaW, arenaH, stage, nowSec, bp);

    ctx.strokeStyle = roofBroken ? "rgba(182, 224, 248, 0.55)" : (stage === 2 ? "#e5c158" : "#4d5e7a");
    ctx.lineWidth = 5 + bp * 2;
    ctx.strokeRect(-arenaW + 3, DEUX_NORTH_WALL_Y + 3, arenaW * 2 - 6, arenaH - DEUX_NORTH_WALL_Y - 6);
    for (const [bx, by] of [[-arenaW + 18, DEUX_NORTH_WALL_Y + 18], [arenaW - 18, DEUX_NORTH_WALL_Y + 18], [-arenaW + 18, arenaH - 18], [arenaW - 18, arenaH - 18]]) {
        pEllipse(ctx, bx, by, 10 + bp * 4, 10 + bp * 4, roofBroken ? "#9ce6f2" : (stage === 1 ? "#ff9b42" : "#6ee7ff"), 2);
        pRect(ctx, bx - 3, by - 3, 6, 6, "#ffffff");
    }

    if (roofBroken) {
        // Soft natural moonlight beam washing across the quiet broken plaza + fallen white petals
        const moonWash = ctx.createLinearGradient(-220, DEUX_NORTH_WALL_Y - 60, 160, arenaH - 40);
        moonWash.addColorStop(0, "rgba(166, 214, 255, 0.16)");
        moonWash.addColorStop(0.55, "rgba(128, 182, 232, 0.08)");
        moonWash.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = moonWash;
        ctx.fillRect(-arenaW, DEUX_NORTH_WALL_Y, arenaW * 2, arenaH - DEUX_NORTH_WALL_Y);
        // Gentle drifting starlight dust & single pale petal beside MK-02 memorial
        for (let m = 0; m < 10; m++) {
            const mx = -360 + m * 82 + Math.sin(nowSec * 0.7 + m * 1.9) * 18;
            const my = DEUX_NORTH_WALL_Y + 30 + ((nowSec * 12 + m * 47) % (arenaH - DEUX_NORTH_WALL_Y - 40));
            ctx.fillStyle = "rgba(232, 244, 255, 0.34)";
            ctx.fillRect(Math.round(mx), Math.round(my), 2, 2);
        }
        ctx.fillStyle = "#f4f2ea";
        ctx.fillRect(190, -48, 5, 3);
        ctx.fillStyle = "#98dbab";
        ctx.fillRect(216, -64, 4, 2);
    } else {
        const glow = ctx.createRadialGradient(0, -150, 20, 0, -150, 320);
        glow.addColorStop(0, stage === 2 ? "rgba(229, 193, 88, 0.11)" : "rgba(255, 198, 112, 0.13)");
        glow.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = glow;
        ctx.fillRect(-arenaW, DEUX_NORTH_WALL_Y, arenaW * 2, arenaH - DEUX_NORTH_WALL_Y);
    }

    drawDeuxCovers(ctx, d.covers, nowSec);
}

export function drawDeuxFloor(ctx, state, nowSec) {
    if (state.deux?.phase === 2) {
        if (state.deux.p2Biome === "ascent") drawDeuxAscentFloor(ctx, state, nowSec);
        else if (state.deux.p2Biome === "space") drawDeuxSpaceFloor(ctx, state, nowSec);
        else drawDeuxLunarFloor(ctx, state, nowSec);
    } else {
        drawPhase1PlazaFloor(ctx, state, nowSec);
    }
}
