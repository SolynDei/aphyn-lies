// Zona 3 — «Detrás de las Pantallas» Cozy Cluttered Backstage Maintenance Tunnel
// High-craft crisp pixel art: recessed side tunnels, animated spinning cooling fans,
// back-bleed LED monitor windows, stacked CRTs, tool cart, braided cable trunks,
// elevated steel catwalk, warm hanging industrial bulbs & entry hatch!

import { pRect, pEllipse, pCable } from "./helpers.js";

function drawSpinningFan(ctx, cx, cy, r, nowSec, speed = 2.8) {
    // Dark recessed steel housing
    pEllipse(ctx, cx, cy, r + 4, r + 4, "#0a0c12", 2);
    pEllipse(ctx, cx, cy, r, r, "#121620", 2);
    // Rotating pixel fan blades
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(nowSec * speed);
    for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        pRect(ctx, -3, -r + 3, 6, r - 4, "#2c3446");
        pRect(ctx, -2, -r + 4, 3, r - 7, "#3e4860");
    }
    ctx.restore();
    // Center rivet hub + protective cross grille slats
    pRect(ctx, cx - 4, cy - 4, 8, 8, "#0e1118");
    pRect(ctx, cx - 2, cy - 2, 4, 4, "#68738a");
    pRect(ctx, cx - r, cy - 1, r * 2, 2, "rgba(18,22,32,0.72)");
    pRect(ctx, cx - 1, cy - r, 2, r * 2, "rgba(18,22,32,0.72)");
}

function drawServiceTunnel(ctx, x, y, w, h, side, nowSec) {
    // Recessed dark arched service shaft on left/right walls!
    pRect(ctx, x, y, w, h, "#05070b");
    const step = 12;
    for (let i = 0; i < 4; i++) {
        const inset = i * 6;
        const rx = side < 0 ? x + inset : x;
        const rw = Math.max(8, w - inset);
        const shade = ["#161b26", "#10141e", "#0b0e16", "#07090f"][i];
        pRect(ctx, rx, y + i * 7, rw, h - i * 14, shade);
        pRect(ctx, side < 0 ? rx + rw - 2 : rx, y + i * 7, 2, h - i * 14, "#2b3346");
    }
    // Horizontal utility pipes disappearing into the tunnel
    const py1 = y + 18, py2 = y + h - 22;
    pRect(ctx, x + 2, py1, w - 4, 5, "#424a5e");
    pRect(ctx, x + 2, py1 + 1, w - 4, 2, "#6c7894");
    pRect(ctx, x + 2, py2, w - 4, 6, "#5c3b2e");
    pRect(ctx, x + 2, py2 + 1, w - 4, 2, "#9c6248");
    // Faint warm amber maintenance lamp blinking far inside shaft
    const glow = 0.22 + Math.sin(nowSec * 3.2 + side) * 0.08;
    const lx = side < 0 ? x + 12 : x + w - 12;
    const ly = y + h / 2;
    const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, 36);
    g.addColorStop(0, `rgba(255, 198, 108, ${glow.toFixed(2)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    pRect(ctx, lx - 2, ly - 2, 4, 4, "#ffe29a");
    // Yellow/black floor hazard threshold strip
    const tx = side < 0 ? x + w - 6 : x;
    for (let sy = y; sy < y + h; sy += 12) {
        pRect(ctx, tx, sy, 6, 6, "#e5b848");
        pRect(ctx, tx, sy + 6, 6, 6, "#12141c");
    }
}

function drawBackstageCRTStack(ctx, x, y, nowSec, isNodeB) {
    // Low metal workbench table
    pRect(ctx, x - 34, y + 6, 68, 20, "#0b0e14");
    pRect(ctx, x - 30, y + 4, 60, 18, "#252b38");
    pRect(ctx, x - 30, y + 4, 60, 3, "#4c566c");
    // Bottom large CRT monitor
    pRect(ctx, x - 24, y - 22, 40, 28, "#0b0d14");
    pRect(ctx, x - 22, y - 20, 36, 24, "#384052");
    pRect(ctx, x - 18, y - 16, 28, 16, isNodeB ? "#101b2e" : "#10241e");
    // Scrolling diagnostic waveform scan
    const bar = Math.floor((nowSec * 14) % 24);
    pRect(ctx, x - 16, y - 14 + (bar % 12), 24, 2, isNodeB ? "#9ce6f2" : "#98dbab");
    pRect(ctx, x - 16, y - 10, 14, 2, "#ffe596");
    // Tiny top angled CRT + blinking status lamp
    pRect(ctx, x - 12, y - 38, 28, 18, "#0b0d14");
    pRect(ctx, x - 10, y - 36, 24, 14, "#2c3344");
    pRect(ctx, x - 7, y - 33, 18, 8, Math.sin(nowSec * 5) > -0.2 ? "#193040" : "#10141c");
    pRect(ctx, x - 5, y - 30, 8, 2, "#ff9b42");
    // Coiled cord beside CRTs
    pRect(ctx, x + 18, y - 4, 10, 8, "#c93b4b");
    pRect(ctx, x + 20, y - 2, 6, 4, "#161a24");
}

function drawToolCart(ctx, x, y, nowSec) {
    // Rolling red industrial maintenance cart with spare LED tiles & wrench!
    pRect(ctx, x - 26, y + 18, 52, 8, "rgba(0,0,0,0.45)");
    pRect(ctx, x - 24, y - 10, 48, 30, "#0b0d14");
    pRect(ctx, x - 22, y - 8, 44, 26, "#782b34");
    pRect(ctx, x - 22, y - 8, 44, 4, "#b84452");
    // Drawers & steel pulls
    pRect(ctx, x - 18, y, 36, 6, "#581f26");
    pRect(ctx, x - 8, y + 2, 16, 2, "#c8cfd8");
    pRect(ctx, x - 18, y + 9, 36, 6, "#581f26");
    pRect(ctx, x - 8, y + 11, 16, 2, "#c8cfd8");
    // Top tray: tiny glowing lantern + wrench + fuse
    pRect(ctx, x - 18, y - 14, 12, 6, "#8894aa");
    pRect(ctx, x - 6, y - 18, 8, 10, "#1c222e");
    pRect(ctx, x - 4, y - 16, 4, 6, Math.sin(nowSec * 3) > -0.4 ? "#ffe596" : "#a88234");
    pRect(ctx, x + 8, y - 14, 10, 6, "#56b8e8");
    // Tiny rubber wheels
    pRect(ctx, x - 20, y + 18, 6, 6, "#14161e");
    pRect(ctx, x + 14, y + 18, 6, 6, "#14161e");
}

function drawBackstageWorkLampPool(ctx, x, y, r, colorRgb, alpha) {
    const g = ctx.createRadialGradient(x, y, 4, x, y, r);
    g.addColorStop(0, `rgba(${colorRgb}, ${alpha.toFixed(2)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.65, 0, 0, Math.PI * 2); ctx.fill();
}

export function drawRealityHubFloor(ctx, state, nowSec) {
    const { arenaW, arenaH } = state;
    const interNum = state.pasilloState?.intermission || 1;
    const isNodeB = interNum === 2;
    const isNodeC = interNum === 3;
    const wallH = 92;

    // Deep pitch-steel surrounding void
    pRect(ctx, -arenaW - 220, -arenaH - 160, (arenaW + 220) * 2, (arenaH + 160) * 2, "#05060b");

    // 1. Subfloor outer dark steel frame + recessed perimeter floor shadows
    pRect(ctx, -arenaW, -arenaH, arenaW * 2, arenaH * 2, "#131720");

    // 2. North Giant Wall: Backside of the giant simulation LED display array!
    pRect(ctx, -arenaW, -arenaH, arenaW * 2, wallH, "#141824");
    const bayW = 92;
    for (let bx = -arenaW + 10, idx = 0; bx < arenaW - 20; bx += bayW, idx++) {
        const isCenterDoor = Math.abs(bx + bayW / 2) < 52;
        pRect(ctx, bx, -arenaH + 8, bayW - 6, wallH - 14, "#1b2130");
        ctx.strokeStyle = "#0b0d14";
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, -arenaH + 8, bayW - 6, wallH - 14);

        if (isCenterDoor) continue;

        // Alternate cooling fans & glowing back-bleed diagnostic screen windows!
        if (idx % 2 === 0) {
            drawSpinningFan(ctx, bx + 43, -arenaH + 40, 22, nowSec + idx * 0.7, idx % 4 === 0 ? 3.2 : -2.6);
        } else {
            // Slotted back-bleed screen preview peeking through panel ribs!
            pRect(ctx, bx + 12, -arenaH + 22, 62, 34, "#090c14");
            pRect(ctx, bx + 14, -arenaH + 24, 58, 30, isNodeC ? "#26181c" : (isNodeB ? "#1a2844" : "#1c382c"));
            if (isNodeC) {
                // Burned-in 04:17 amber threshold screen peeking through backstage glass
                pRect(ctx, bx + 14, -arenaH + 40, 58, 14, "#1a1014");
                pRect(ctx, bx + 22, -arenaH + 30, 42, 4, "#ff8a5c");
                pRect(ctx, bx + 28, -arenaH + 38, 28, 3, "#ffe596");
            } else if (!isNodeB) {
                // Tiny glowing flower meadow silhouette
                pRect(ctx, bx + 14, -arenaH + 42, 58, 12, "#2f784c");
                pRect(ctx, bx + 26, -arenaH + 38, 4, 4, "#f4e08a");
                pRect(ctx, bx + 48, -arenaH + 40, 4, 4, "#98dbab");
            } else {
                // Tiny lunar crater + glitched blue Earth silhouette
                pRect(ctx, bx + 14, -arenaH + 44, 58, 10, "#4e5668");
                pEllipse(ctx, bx + 42, -arenaH + 34, 9, 9, "#3d82c4", 2);
                pRect(ctx, bx + 38, -arenaH + 30, 8, 4, "#7ce6ff");
            }
            // Steel reinforcement horizontal crossbars
            pRect(ctx, bx + 12, -arenaH + 34, 62, 3, "#1b2130");
            pRect(ctx, bx + 12, -arenaH + 46, 62, 2, "#1b2130");
        }

        // Curved braided cables hanging beneath each monitor bay
        pCable(ctx, bx + 10, -arenaH + 64, bx + 74, -arenaH + 68, 14, 3, "#c93b4b", "#ff8a96");
        pCable(ctx, bx + 16, -arenaH + 74, bx + 70, -arenaH + 76, 8, 2, "#4ea6ee", "#9ce6f2");
        // Blinking diagnostic rack LEDs
        const blink = Math.sin(nowSec * 4.5 + idx * 1.9) > 0;
        pRect(ctx, bx + 10, -arenaH + 14, 4, 4, blink ? "#98dbab" : "#183326");
        pRect(ctx, bx + 18, -arenaH + 14, 4, 4, !blink ? "#ff9b42" : "#3a2518");
    }

    // 3. Industrial Floor: recessed subfloor pits w/ glowing fiber-optic conduits + central steel catwalk!
    const floorY = -arenaH + wallH;
    const floorH = arenaH * 2 - wallH;
    pRect(ctx, -arenaW, floorY, arenaW * 2, floorH, "#121620");

    // Left & Right deep fiber-optic subfloor troughs
    for (const sideX of [-arenaW + 76, arenaW - 140]) {
        pRect(ctx, sideX, floorY + 18, 64, floorH - 36, "#090b11");
        for (let gy = floorY + 26; gy < arenaH - 24; gy += 16) {
            pRect(ctx, sideX + 6, gy, 52, 4, "#1e2432");
        }
        const flow = Math.floor((nowSec * 42) % 48);
        pRect(ctx, sideX + 18, floorY + 20, 4, floorH - 40, "#1c4a62");
        pRect(ctx, sideX + 18, floorY + 20 + flow, 4, 16, "#6ee7ff");
        pRect(ctx, sideX + 42, floorY + 20, 4, floorH - 40, "#5c3b1e");
        pRect(ctx, sideX + 42, floorY + 20 + ((flow + 24) % 48), 4, 14, "#e5b848");
    }

    // Main ribbed steel maintenance deck plates
    pRect(ctx, -arenaW + 142, floorY, arenaW * 2 - 284, floorH, "#1f2430");
    for (let y = floorY; y < arenaH; y += 32) {
        for (let x = -arenaW + 142; x < arenaW - 142; x += 56) {
            pRect(ctx, x + 2, y + 2, 52, 28, ((Math.floor(x / 56) + Math.floor(y / 32)) % 2 === 0) ? "#272d3c" : "#242a38");
            pRect(ctx, x + 8, y + 10, 40, 3, "#181c26");
            pRect(ctx, x + 8, y + 18, 40, 3, "#181c26");
            // Corner deck rivets
            pRect(ctx, x + 4, y + 4, 2, 2, "#49546b");
            pRect(ctx, x + 50, y + 26, 2, 2, "#49546b");
        }
    }

    // Twin glowing center catwalk cable trunk leading straight to next simulation door
    pRect(ctx, -38, floorY, 76, floorH, "#0e1118");
    pRect(ctx, -38, floorY, 4, floorH, "#3b4458");
    pRect(ctx, 34, floorY, 4, floorH, "#3b4458");
    pRect(ctx, -18, floorY, 4, floorH, "#e5a648");
    pRect(ctx, 14, floorY, 4, floorH, "#6ee7ff");
    for (let cy = floorY + 12; cy < arenaH; cy += 28) {
        pRect(ctx, -30, cy, 60, 4, "#1f2534");
    }

    // Subtle 04:17 / NODE stencil plate etched on deck
    ctx.save();
    ctx.font = "bold 10px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(156, 230, 242, 0.25)";
    ctx.fillText(isNodeC ? "SEC-03 // NODO C · 04:17" : (isNodeB ? "SEC-03 // NODO B · 04:17" : "SEC-03 // NODO A · TEST"), 0, floorY + 148);
    ctx.restore();

    // 4. Recessed Left & Right Arched Service Tunnels!
    drawServiceTunnel(ctx, -arenaW, -32, 74, 126, -1, nowSec);
    drawServiceTunnel(ctx, arenaW - 74, -32, 74, 126, 1, nowSec);

    // 5. South Entry Hatch Threshold where the player arrived
    pRect(ctx, -46, arenaH - 18, 92, 24, "#0a0c12");
    pRect(ctx, -42, arenaH - 14, 84, 12, "#242b3a");
    for (let hx = -36; hx <= 28; hx += 16) {
        pRect(ctx, hx, arenaH - 10, 8, 4, "#e5b848");
    }

    // 6. Cluttered Cozy Backstage Props (CRT Stack, Tool Cart, Leaning Spare LED Panel & Reels)
    drawBackstageCRTStack(ctx, -206, floorY + 26, nowSec, isNodeB);
    drawToolCart(ctx, 206, floorY + 24, nowSec);

    // Leaning cracked spare LED screen tile on floor near left tunnel
    pRect(ctx, -274, -84, 34, 42, "#0b0d14");
    pRect(ctx, -270, -80, 26, 34, "#1f2a3a");
    pRect(ctx, -264, -70, 14, 3, "#6ee7ff");
    pRect(ctx, -260, -58, 12, 3, "#ff9b42");
    // Spare cable spool on right floor corner
    pEllipse(ctx, 272, -62, 16, 12, "#0b0d14", 2);
    pEllipse(ctx, 272, -64, 14, 10, "#4e3e28", 2);
    pEllipse(ctx, 272, -64, 7, 5, "#1a1f2a", 2);

    // 7. Cozy Warm Hanging Work-Bulb Pools illuminating Saphy, M3R & Center Catwalk!
    drawBackstageWorkLampPool(ctx, -126, 22, 102, "255, 222, 158", 0.16);
    drawBackstageWorkLampPool(ctx, 126, 22, 102, "255, 212, 142", 0.16);
    drawBackstageWorkLampPool(ctx, 0, -68, 94, isNodeC ? "255, 138, 92" : (isNodeB ? "229, 193, 88" : "156, 230, 242"), isNodeC ? 0.22 : 0.16);

    // Crisp outer heavy riveted steel border framing the tunnel
    ctx.strokeStyle = "#48546a";
    ctx.lineWidth = 4;
    ctx.strokeRect(-arenaW + 2, -arenaH + 2, arenaW * 2 - 4, arenaH * 2 - 4);
    // Overhead steel rafters shadow bars across top edges
    pRect(ctx, -arenaW, -arenaH, arenaW * 2, 6, "#090b10");
}
