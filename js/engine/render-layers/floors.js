// Arena Floor Render Layer (Flat-2D Floor 1 Chessboard, Refugio, Lunar Invernadero, Pasillo, Minigame & Bunker)

export function drawArenaFloor(ctx, state, nowSec) {
    const { arenaW, arenaH, arenaMode, minigame } = state;

    if (arenaMode === "chess") {
        // FLOOR 1 OVERHAUL (100% FLAT 2D): Stone-grey & Slate Marble Tiles + Veins + Gold Borders
        const tileSz = 64;
        const startC = Math.floor(-arenaW / tileSz);
        const endC = Math.ceil(arenaW / tileSz);
        const startR = Math.floor(-arenaH / tileSz);
        const endR = Math.ceil(arenaH / tileSz);

        for (let r = startR; r <= endR; r++) {
            for (let c = startC; c <= endC; c++) {
                const x0 = c * tileSz;
                const y0 = r * tileSz;
                const light = ((r + c) & 1) === 0;
                const hash = Math.abs((c * 73 + r * 139) % 17);

                ctx.fillStyle = light
                    ? (hash % 3 === 0 ? "#666a75" : "#707480")
                    : (hash % 3 === 0 ? "#242834" : "#2c313f");
                ctx.fillRect(x0, y0, tileSz, tileSz);

                ctx.fillStyle = light ? "#585c67" : "#3a4052";
                if (hash < 6) {
                    ctx.fillRect(x0 + 8 + hash * 4, y0 + 12, 18, 2);
                    ctx.fillRect(x0 + 22 + hash * 3, y0 + 14, 14, 2);
                    ctx.fillRect(x0 + 32 + hash * 2, y0 + 16, 8, 2);
                } else if (hash < 12) {
                    ctx.fillRect(x0 + 10, y0 + 36, 16, 2);
                    ctx.fillRect(x0 + 24, y0 + 34, 18, 2);
                    ctx.fillRect(x0 + 40, y0 + 32, 10, 2);
                } else {
                    ctx.fillRect(x0 + 18, y0 + 22, 2, 14);
                    ctx.fillRect(x0 + 20, y0 + 34, 12, 2);
                }

                ctx.strokeStyle = light ? "rgba(216, 180, 88, 0.36)" : "rgba(216, 180, 88, 0.22)";
                ctx.lineWidth = 1;
                ctx.strokeRect(x0 + 0.5, y0 + 0.5, tileSz - 1, tileSz - 1);
                if (light && hash % 4 === 0) {
                    ctx.fillStyle = "rgba(216, 180, 88, 0.45)";
                    ctx.fillRect(x0 + 3, y0 + 3, 3, 3);
                    ctx.fillRect(x0 + tileSz - 6, y0 + tileSz - 6, 3, 3);
                }
            }
        }

        ctx.strokeStyle = "#d8b458";
        ctx.lineWidth = 3;
        ctx.strokeRect(-arenaW + 12, -arenaH + 12, arenaW * 2 - 24, arenaH * 2 - 24);
        ctx.strokeStyle = "rgba(216, 180, 88, 0.42)";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-arenaW + 20, -arenaH + 20, arenaW * 2 - 40, arenaH * 2 - 40);
        return;
    }

    if (arenaMode === "pasillo") {
        // Well-lit, cozy, narrower architectural Pasillo
        ctx.fillStyle = "#1b1d26";
        ctx.fillRect(-arenaW, -arenaH, arenaW * 2, arenaH * 2);

        const step = 44;
        ctx.strokeStyle = "rgba(220, 214, 194, 0.09)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        for (let x = -arenaW; x <= arenaW; x += step) { ctx.moveTo(x, -arenaH); ctx.lineTo(x, arenaH); }
        for (let y = -arenaH; y <= arenaH; y += step) { ctx.moveTo(-arenaW, y); ctx.lineTo(arenaW, y); }
        ctx.stroke();

        ctx.fillStyle = "#26252e";
        ctx.fillRect(-92, -arenaH + 10, 184, arenaH * 2 - 20);
        ctx.strokeStyle = "#d8b458";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-92, -arenaH + 10); ctx.lineTo(-92, arenaH - 10);
        ctx.moveTo(92, -arenaH + 10); ctx.lineTo(92, arenaH - 10);
        ctx.stroke();
        ctx.strokeStyle = "rgba(244, 242, 234, 0.22)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-82, -arenaH + 10); ctx.lineTo(-82, arenaH - 10);
        ctx.moveTo(82, -arenaH + 10); ctx.lineTo(82, arenaH - 10);
        ctx.stroke();

        const pLights = [[0, -110], [0, 20], [-160, 12], [160, 12]];
        for (const [lx, ly] of pLights) {
            const pl = ctx.createRadialGradient(lx, ly, 12, lx, ly, 185);
            pl.addColorStop(0, "rgba(248, 242, 224, 0.14)");
            pl.addColorStop(1, "rgba(248, 242, 224, 0)");
            ctx.fillStyle = pl;
            ctx.beginPath(); ctx.arc(lx, ly, 185, 0, Math.PI * 2); ctx.fill();
        }

        ctx.fillStyle = "#2d2f3c";
        ctx.strokeStyle = "rgba(220, 214, 194, 0.38)";
        ctx.lineWidth = 1.6;
        for (const by of [-105, 105]) {
            ctx.fillRect(-arenaW + 24, by - 14, 18, 28);
            ctx.strokeRect(-arenaW + 24, by - 14, 18, 28);
            ctx.fillRect(arenaW - 42, by - 14, 18, 28);
            ctx.strokeRect(arenaW - 42, by - 14, 18, 28);
        }
        return;
    }

    if (arenaMode === "invernadero") {
        drawLunarSpaceVista(ctx, arenaW, arenaH, nowSec);

        const domeCx = 70, domeCy = 0, domeR = 228;
        ctx.fillStyle = "#16171f";
        ctx.fillRect(-arenaW + 14, -56, (domeCx - domeR) - (-arenaW + 14) + 34, 112);
        ctx.strokeStyle = "#dcd6c2";
        ctx.lineWidth = 3;
        ctx.strokeRect(-arenaW + 14, -56, (domeCx - domeR) - (-arenaW + 14) + 34, 112);
        ctx.fillStyle = "rgba(220, 214, 194, 0.14)";
        for (let tx = -arenaW + 52; tx < domeCx - domeR + 12; tx += 36) {
            ctx.fillRect(tx, -46, 5, 92);
        }

        ctx.save();
        ctx.beginPath();
        ctx.arc(domeCx, domeCy, domeR, 0, Math.PI * 2);
        ctx.clip();

        ctx.fillStyle = "#171413";
        ctx.fillRect(domeCx - domeR, domeCy - domeR, domeR * 2, domeR * 2);
        ctx.strokeStyle = "rgba(220, 214, 194, 0.08)";
        ctx.lineWidth = 1.4;
        for (let y = -domeR; y <= domeR; y += 22) {
            ctx.beginPath(); ctx.moveTo(domeCx - domeR, y); ctx.lineTo(domeCx + domeR, y); ctx.stroke();
        }
        ctx.fillStyle = "#232229";
        ctx.fillRect(domeCx - 38, -domeR, 76, domeR * 2);
        ctx.fillRect(domeCx - domeR, -38, domeR * 2, 76);

        ctx.fillStyle = "rgba(156, 224, 245, 0.1)";
        ctx.beginPath();
        ctx.arc(domeCx, domeCy, domeR - 4, Math.PI * 1.18, Math.PI * 1.82);
        ctx.lineTo(domeCx, domeCy - 95);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = "rgba(180, 224, 240, 0.15)";
        ctx.lineWidth = 2.5;
        for (let k = 0; k < 8; k++) {
            const a = (Math.PI * 2 * k) / 8;
            ctx.beginPath();
            ctx.moveTo(domeCx + Math.cos(a) * 34, domeCy + Math.sin(a) * 34);
            ctx.lineTo(domeCx + Math.cos(a) * domeR, domeCy + Math.sin(a) * domeR);
            ctx.stroke();
        }
        ctx.restore();

        ctx.strokeStyle = "#9ce6f2";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(domeCx, domeCy, domeR, -Math.PI * 0.88, Math.PI * 0.88);
        ctx.stroke();
        ctx.strokeStyle = "#dcd6c2";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(domeCx, domeCy, domeR + 5, -Math.PI * 0.88, Math.PI * 0.88);
        ctx.stroke();
        return;
    }

    if (arenaMode === "refugio") {
        ctx.fillStyle = "#131317";
        ctx.fillRect(-arenaW, -arenaH, arenaW * 2, arenaH * 2);

        const step = 48;
        ctx.strokeStyle = "rgba(220,214,194,0.075)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        for (let x = -arenaW; x <= arenaW; x += step) { ctx.moveTo(x, -arenaH); ctx.lineTo(x, arenaH); }
        for (let y = -arenaH; y <= arenaH; y += step) { ctx.moveTo(-arenaW, y); ctx.lineTo(arenaW, y); }
        ctx.stroke();

        ctx.fillStyle = "#1d1c21";
        ctx.fillRect(-165, -75, 330, 195);
        ctx.strokeStyle = "rgba(220, 214, 194, 0.36)";
        ctx.lineWidth = 2.5;
        ctx.strokeRect(-165, -75, 330, 195);
        ctx.strokeStyle = "rgba(220, 214, 194, 0.16)";
        ctx.strokeRect(-153, -63, 306, 171);

        ctx.fillStyle = "#191920";
        ctx.fillRect(-92, -arenaH + 14, 184, 210);
        ctx.strokeStyle = "rgba(220, 214, 194, 0.28)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-92, -arenaH + 14); ctx.lineTo(-92, -75);
        ctx.moveTo(92, -arenaH + 14); ctx.lineTo(92, -75);
        ctx.stroke();

        for (let ly = -220; ly <= -100; ly += 36) {
            const glow = 0.45 + Math.sin(nowSec * 3 - ly * 0.04) * 0.35;
            ctx.fillStyle = `rgba(244, 242, 234, ${glow.toFixed(2)})`;
            ctx.fillRect(-84, ly, 6, 3);
            ctx.fillRect(78, ly, 6, 3);
        }

        ctx.strokeStyle = "#2b2c36";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-430, -155); ctx.lineTo(-495, -155); ctx.lineTo(-542, -110);
        ctx.moveTo(-450, -145); ctx.lineTo(-500, -90); ctx.lineTo(-542, -85);
        ctx.stroke();

        const homeLamps = [[-190, -90], [190, -90], [-190, 140], [190, 140]];
        for (const [lx, ly] of homeLamps) {
            const lg = ctx.createRadialGradient(lx, ly, 4, lx, ly, 92);
            lg.addColorStop(0, "rgba(244, 236, 210, 0.16)");
            lg.addColorStop(1, "rgba(244, 236, 210, 0)");
            ctx.fillStyle = lg;
            ctx.beginPath(); ctx.arc(lx, ly, 92, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#26252c";
            ctx.fillRect(lx - 5, ly - 5, 10, 10);
            ctx.fillStyle = "#f4ebd0";
            ctx.fillRect(lx - 3, ly - 3, 6, 6);
        }

        for (let m = 0; m < 18; m++) {
            const mx = ((Math.sin(m * 19.3 + nowSec * 0.18) * 0.5) * (arenaW * 1.6));
            const my = ((Math.cos(m * 11.7 + nowSec * 0.14) * 0.5) * (arenaH * 1.5));
            ctx.fillStyle = `rgba(244, 242, 234, ${(0.14 + Math.sin(nowSec * 2 + m) * 0.1).toFixed(2)})`;
            ctx.fillRect(mx, my, 2.5, 2.5);
        }
        return;
    }

    if (arenaMode === "minigame") {
        // Side-Scroll Flight Breach Tunnel (NieR:Automata / Flappy-Dash)
        ctx.fillStyle = "#141620";
        ctx.fillRect(-arenaW, -arenaH, arenaW * 2, arenaH * 2);

        const off = (minigame?.scrollOffset || 0) % 64;
        ctx.strokeStyle = "rgba(216, 180, 88, 0.14)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (let x = -arenaW - off; x <= arenaW + 64; x += 64) { ctx.moveTo(x, -arenaH); ctx.lineTo(x, arenaH); }
        for (let y = -arenaH; y <= arenaH; y += 64) { ctx.moveTo(-arenaW, y); ctx.lineTo(arenaW, y); }
        ctx.stroke();

        ctx.fillStyle = "rgba(244, 242, 234, 0.08)";
        for (let k = 0; k < 6; k++) {
            const lx = (((-(minigame?.scrollOffset || 0) * 1.4) % (arenaW * 2)) + arenaW * 2 + k * 210) % (arenaW * 2) - arenaW;
            const ly = -arenaH + 56 + k * 95;
            ctx.fillRect(lx, ly, 46, 2);
        }

        if (minigame?.obstacles?.length) {
            for (const ob of minigame.obstacles) {
                const x0 = ob.x - ob.w / 2;
                const topH = (ob.gapY - ob.gapH / 2) - (-arenaH);
                const botY = ob.gapY + ob.gapH / 2;
                const botH = arenaH - botY;
                if (!ob.brokenTop && topH > 4) {
                    ctx.fillStyle = "#2b2f3e";
                    ctx.fillRect(x0, -arenaH, ob.w, topH);
                    ctx.strokeStyle = "#d8b458";
                    ctx.lineWidth = 2.4;
                    ctx.strokeRect(x0, -arenaH, ob.w, topH);
                    ctx.fillStyle = "#e84858";
                    ctx.fillRect(x0 + 4, -arenaH + topH - 8, ob.w - 8, 6);
                }
                if (!ob.brokenBottom && botH > 4) {
                    ctx.fillStyle = "#2b2f3e";
                    ctx.fillRect(x0, botY, ob.w, botH);
                    ctx.strokeStyle = "#d8b458";
                    ctx.lineWidth = 2.4;
                    ctx.strokeRect(x0, botY, ob.w, botH);
                    ctx.fillStyle = "#e84858";
                    ctx.fillRect(x0 + 4, botY + 2, ob.w - 8, 6);
                }
            }
        }
        return;
    }

    // Default Floors 2 & 3 Bunker Floor
    ctx.fillStyle = "#0b0c11";
    ctx.fillRect(-arenaW, -arenaH, arenaW * 2, arenaH * 2);
    const step = 50;
    ctx.strokeStyle = "rgba(218,212,187,0.065)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let x = -arenaW; x <= arenaW; x += step) { ctx.moveTo(x, -arenaH); ctx.lineTo(x, arenaH); }
    for (let y = -arenaH; y <= arenaH; y += step) { ctx.moveTo(-arenaW, y); ctx.lineTo(arenaW, y); }
    ctx.stroke();
}

export function drawLunarSpaceVista(ctx, arenaW, arenaH, nowSec) {
    const topY = -arenaH - 440;
    const leftX = -arenaW - 260;
    const fullW = (arenaW + 260) * 2;

    ctx.fillStyle = "#040509";
    ctx.fillRect(leftX, topY, fullW, 470);

    for (let i = 0; i < 105; i++) {
        const sx = leftX + 20 + ((i * 197) % (fullW - 40));
        const sy = topY + 14 + ((i * 89) % 345);
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(nowSec * (1.2 + (i % 5) * 0.45) + i * 2.1));
        const sz = (i % 7 === 0) ? 3 : 2;
        ctx.fillStyle = i % 9 === 0 ? `rgba(186, 224, 255, ${tw.toFixed(2)})` : `rgba(244, 242, 234, ${tw.toFixed(2)})`;
        ctx.fillRect(sx, sy, sz, sz);
    }

    // Planet Earth
    const ex = 215, ey = -arenaH - 215, er = 56;
    const glow = ctx.createRadialGradient(ex, ey, er * 0.7, ex, ey, er * 1.9);
    glow.addColorStop(0, "rgba(120, 192, 255, 0.36)");
    glow.addColorStop(1, "rgba(120, 192, 255, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(ex, ey, er * 1.9, 0, Math.PI * 2); ctx.fill();

    ctx.save();
    ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = "#2b6ca3";
    ctx.fillRect(ex - er, ey - er, er * 2, er * 2);
    ctx.fillStyle = "#6ca882";
    ctx.fillRect(ex - 36, ey - 28, 28, 22);
    ctx.fillRect(ex - 20, ey - 10, 22, 28);
    ctx.fillRect(ex + 10, ey - 32, 30, 18);
    ctx.fillRect(ex + 14, ey + 6, 24, 20);
    const drift = Math.sin(nowSec * 0.25) * 6;
    ctx.fillStyle = "rgba(244, 246, 252, 0.72)";
    ctx.fillRect(ex - 44 + drift, ey - 18, 36, 6);
    ctx.fillRect(ex - 8 - drift * 0.7, ey + 2, 42, 5);
    ctx.fillRect(ex - 26 + drift * 0.5, ey + 22, 32, 5);
    ctx.fillStyle = "rgba(4, 6, 14, 0.42)";
    ctx.beginPath(); ctx.arc(ex + 22, ey + 14, er * 1.05, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = "rgba(186, 228, 255, 0.55)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.stroke();

    // Full lunar regolith ground around and beneath the dome
    ctx.fillStyle = "#52515a";
    ctx.beginPath();
    ctx.moveTo(leftX, -arenaH - 12);
    ctx.quadraticCurveTo(0, -arenaH - 132, leftX + fullW, -arenaH - 12);
    ctx.lineTo(leftX + fullW, arenaH + 260);
    ctx.lineTo(leftX, arenaH + 260);
    ctx.closePath();
    ctx.fill();

    for (let i = 0; i < 65; i++) {
        const rx = leftX + 30 + ((i * 233) % (fullW - 60));
        const ry = -arenaH - 40 + ((i * 131) % (arenaH * 2 + 240));
        ctx.fillStyle = (i % 2 === 0) ? "#44434c" : "#64636e";
        ctx.fillRect(rx, ry, 10 + (i % 4) * 5, 4 + (i % 3) * 3);
    }

    ctx.strokeStyle = "#cbc8bf";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(leftX, -arenaH - 12);
    ctx.quadraticCurveTo(0, -arenaH - 132, leftX + fullW, -arenaH - 12);
    ctx.stroke();

    const craters = [
        [-290, -arenaH - 22, 24, 9], [-120, -arenaH - 44, 34, 12], [95, -arenaH - 36, 28, 10],
        [275, -arenaH - 18, 20, 8], [-15, -arenaH - 18, 18, 6],
        [-360, -140, 26, 11], [-310, 145, 32, 13], [385, -135, 28, 11],
        [390, 155, 34, 13], [-195, 205, 24, 9], [280, 225, 22, 9]
    ];
    for (const [cx, cy, rw, rh] of craters) {
        ctx.fillStyle = "#3b3a42";
        ctx.beginPath(); ctx.ellipse(cx, cy, rw, rh, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#8a8890";
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.ellipse(cx, cy + 1, rw, rh, 0, Math.PI, Math.PI * 2); ctx.stroke();
    }
}
