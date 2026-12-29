// Unified Lunar Base Refugio Floor & Handcrafted Pixel-Art Interior Architecture

function fillBevelRect(ctx, x, y, w, h, b, fillCol, strokeCol = null, lw = 1.6) {
    ctx.beginPath();
    ctx.moveTo(x + b, y);
    ctx.lineTo(x + w - b, y);
    ctx.lineTo(x + w, y + b);
    ctx.lineTo(x + w, y + h - b);
    ctx.lineTo(x + w - b, y + h);
    ctx.lineTo(x + b, y + h);
    ctx.lineTo(x, y + h - b);
    ctx.lineTo(x, y + b);
    ctx.closePath();
    if (fillCol) { ctx.fillStyle = fillCol; ctx.fill(); }
    if (strokeCol) { ctx.strokeStyle = strokeCol; ctx.lineWidth = lw; ctx.stroke(); }
}

function drawWovenRug(ctx, x, y, w, h, mainCol, borderCol, accentCol) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.32)";
    ctx.fillRect(x + 3, y + 4, w, h);
    ctx.fillStyle = "#cfc7b2";
    for (let fy = y + 6; fy <= y + h - 8; fy += 7) {
        ctx.fillRect(x - 6, fy, 6, 3);
        ctx.fillRect(x + w, fy, 6, 3);
    }
    fillBevelRect(ctx, x, y, w, h, 8, mainCol, borderCol, 2.2);
    fillBevelRect(ctx, x + 10, y + 10, w - 20, h - 20, 5, null, accentCol, 1.4);
    ctx.fillStyle = borderCol;
    for (const [cx, cy] of [[x + 18, y + 18], [x + w - 18, y + 18], [x + 18, y + h - 18], [x + w - 18, y + h - 18]]) {
        ctx.fillRect(cx - 3, cy - 3, 6, 6);
    }
}

function drawPottedPlant(ctx, px, py, flowerCol = "#9ce6f2") {
    ctx.fillStyle = "rgba(0, 0, 0, 0.38)";
    ctx.beginPath(); ctx.arc(px + 2, py + 3, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#7a523c";
    ctx.strokeStyle = "#141218";
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(px, py, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#2b1f1a";
    ctx.beginPath(); ctx.arc(px, py, 8.5, 0, Math.PI * 2); ctx.fill();
    const leaves = [[0, -9], [8, -5], [9, 4], [2, 9], [-8, 5], [-9, -4]];
    for (const [lx, ly] of leaves) {
        ctx.fillStyle = "#4d8a68";
        ctx.beginPath(); ctx.ellipse(px + lx, py + ly, 5.5, 3.5, Math.atan2(ly, lx), 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#7cc496";
        ctx.fillRect(px + lx * 0.7 - 1.5, py + ly * 0.7 - 1.5, 3, 3);
    }
    ctx.fillStyle = flowerCol;
    ctx.fillRect(px - 2.5, py - 2.5, 5, 5);
}

function drawBookshelf(ctx, bx, by, bw, bh) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
    ctx.fillRect(bx + 3, by + 4, bw, bh);
    fillBevelRect(ctx, bx, by, bw, bh, 4, "#3b2920", "#121015", 2);
    ctx.fillStyle = "#593f31";
    ctx.fillRect(bx + 3, by + 3, bw - 6, 5);
    ctx.fillStyle = "#221712";
    ctx.fillRect(bx + 5, by + 9, bw - 10, bh - 13);
    const spineCols = ["#b85252", "#d8b458", "#5b8ca8", "#6da37a", "#c9a87c", "#8b6aa8", "#dcd6c2"];
    for (let sx = bx + 7, i = 0; sx < bx + bw - 10; sx += 6, i++) {
        const sh = bh - 16 - (i % 3) * 2;
        ctx.fillStyle = spineCols[i % spineCols.length];
        ctx.fillRect(sx, by + bh - 5 - sh, 4.5, sh);
    }
}

function drawPlushSofa(ctx, sx, sy, dir) {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
    ctx.fillRect(-20, -48, 44, 100);
    for (let k = -1; k <= 1; k++) {
        fillBevelRect(ctx, -14, k * 27 - 13, 28, 26, 5, "#6e5560", "#22181d", 1.6);
        ctx.fillStyle = "rgba(244, 236, 226, 0.14)";
        ctx.fillRect(-8, k * 27 - 8, 16, 4);
    }
    const bx = dir > 0 ? -20 : 8;
    fillBevelRect(ctx, bx, -44, 12, 88, 5, "#543e47", "#1c1317", 1.8);
    fillBevelRect(ctx, -18, -48, 36, 12, 5, "#5c454f", "#1c1317", 1.8);
    fillBevelRect(ctx, -18, 36, 36, 12, 5, "#5c454f", "#1c1317", 1.8);
    if (dir > 0) {
        ctx.save();
        ctx.translate(-4, -28); ctx.rotate(-0.25);
        fillBevelRect(ctx, -7, -7, 14, 14, 3, "#dfd5c0", "#4a3d35", 1.3);
        ctx.restore();
    } else {
        fillBevelRect(ctx, -14, 33, 24, 14, 3, "#c98a5b", "#382214", 1.3);
    }
    ctx.restore();
}

export function drawRefugioFloor(ctx, state, nowSec) {
    const { arenaW, arenaH } = state;
    const pwrLevel = typeof state.refugioPower === "number" ? state.refugioPower : 2;
    const powered = pwrLevel > 0;

    ctx.fillStyle = "#080a0f";
    ctx.fillRect(-arenaW, -arenaH, arenaW * 2, arenaH * 2);

    // 1. SALÓN CENTRAL — Flat Grand North Portal Wall (3 symmetric doorways: -188 / 0 / +188)
    ctx.fillStyle = "#232632";
    ctx.fillRect(-390, -335, 780, 605);
    ctx.fillRect(-455, -95, 115, 190);
    ctx.fillRect(-135, 240, 270, 92);
    ctx.fillRect(340, -235, 115, 130);
    ctx.fillRect(340, 105, 115, 130);

    for (let ty = -324; ty < 260; ty += 48) {
        for (let tx = -384; tx < 384; tx += 48) {
            if (((tx + ty) / 48) & 1) {
                ctx.fillStyle = "#272a37";
                ctx.fillRect(tx, ty, 48, 48);
            }
            ctx.fillStyle = "rgba(229, 193, 88, 0.16)";
            ctx.fillRect(tx - 1, ty - 1, 2, 2);
        }
    }
    ctx.strokeStyle = "rgba(236, 230, 212, 0.07)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = -384; x <= 384; x += 48) { ctx.moveTo(x, -325); ctx.lineTo(x, 260); }
    for (let y = -324; y <= 260; y += 48) { ctx.moveTo(-384, y); ctx.lineTo(384, y); }
    ctx.stroke();

    ctx.fillStyle = "#323544";
    ctx.strokeStyle = "rgba(216, 208, 188, 0.32)";
    ctx.lineWidth = 1.4;
    for (const [dx, dy, dw, dh] of [[-436, -84, 16, 168], [-122, 272, 244, 16], [352, -226, 16, 112], [352, 114, 16, 112]]) {
        ctx.fillRect(dx, dy, dw, dh);
        ctx.strokeRect(dx, dy, dw, dh);
    }

    // Diegetic LED floor guides (Attempt 0 -> ZONA 1 left door; Attempt 1 -> sparking west door; Awake -> glowing west conduit!)
    const attempts = Number(state.refugioAttempts) || 0;
    const locatorGiven = Boolean(state.refugioLocatorGiven);
    if (!powered && attempts === 0) {
        for (let i = 0; i < 6; i++) {
            const gx = -40 - i * 28;
            const gy = -36 - i * 28;
            const pulse = 0.25 + 0.75 * Math.pow(Math.max(0, Math.sin(nowSec * 3.0 - i * 0.5)), 2);
            ctx.fillStyle = `rgba(244, 242, 234, ${(0.18 + pulse * 0.62).toFixed(2)})`;
            ctx.fillRect(gx - 3, gy - 3, 6, 6);
        }
    } else if (!powered && attempts >= 1) {
        const spk = Math.floor(nowSec * 7) % 11 === 0;
        ctx.fillStyle = spk ? "rgba(156, 230, 242, 0.85)" : "rgba(156, 230, 242, 0.28)";
        ctx.fillRect(-394, -46, 5, 92);
        if (spk) {
            ctx.fillStyle = "#eefcff";
            ctx.fillRect(-398, -6 + Math.sin(nowSec * 40) * 18, 12, 4);
        }
    } else if (powered && !locatorGiven) {
        for (let i = 0; i < 9; i++) {
            const gx = -90 - i * 54;
            const pulse = 0.30 + 0.70 * Math.pow(Math.max(0, Math.sin(nowSec * 3.4 - i * 0.45)), 2);
            ctx.fillStyle = `rgba(110, 231, 255, ${(0.20 + pulse * 0.65).toFixed(2)})`;
            ctx.fillRect(gx - 4, -4, 8, 8);
        }
    }

    // Flat reinforced North Portal Gallery bulkhead & gilded dado trim
    ctx.fillStyle = "#1c1f2a";
    ctx.fillRect(-310, -334, 620, 48);
    ctx.fillStyle = "#d8b458";
    ctx.fillRect(-306, -288, 612, 2.5);

    // Three symmetric woven runner carpets leading straight down to the central rug!
    const z2Open = powered && Boolean(state.theaterPortalUnlocked);
    const z3Open = powered && Boolean(state.realityPortalUnlocked);
    for (const [rx, fillCol, trimCol, isLit] of [
        [-188, "#292c3c", "rgba(220, 214, 194, 0.42)", powered],
        [0,    z2Open ? "#3f232c" : "#221b20", z2Open ? "rgba(229, 193, 88, 0.50)" : "rgba(154, 122, 66, 0.24)", z2Open],
        [188,  z3Open ? "#162632" : "#161b22", z3Open ? "rgba(156, 230, 242, 0.42)" : "rgba(91, 125, 136, 0.24)", z3Open]
    ]) {
        ctx.fillStyle = fillCol;
        ctx.fillRect(rx - 44, -242, 88, 174);
        ctx.strokeStyle = trimCol; ctx.lineWidth = 1.8;
        ctx.strokeRect(rx - 44, -242, 88, 174);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.08)"; ctx.lineWidth = 1;
        ctx.strokeRect(rx - 36, -238, 72, 166);
        // Subtle animated floor light pips flanking each runner
        for (let py = -216; py <= -96; py += 40) {
            const glow = isLit ? (0.45 + Math.sin(nowSec * 3 - py * 0.04) * 0.25) : 0.10;
            ctx.fillStyle = `rgba(244, 232, 198, ${glow.toFixed(2)})`;
            ctx.fillRect(rx - 50, py, 4, 3);
            ctx.fillRect(rx + 46, py, 4, 3);
        }
    }

    // Symmetric framing potted plants & brass floor lamps flanking the 3-door wall
    drawPottedPlant(ctx, -296, -252, "#9ce6f2");
    drawPottedPlant(ctx, 296, -252, "#e5c158");
    if (powered) {
        for (const lx of [-278, -94, 94, 278]) {
            const lg = ctx.createRadialGradient(lx, -278, 3, lx, -278, 42);
            lg.addColorStop(0, "rgba(255, 224, 152, 0.20)");
            lg.addColorStop(1, "rgba(255, 224, 152, 0)");
            ctx.fillStyle = lg;
            ctx.beginPath(); ctx.arc(lx, -278, 42, 0, Math.PI * 2); ctx.fill();
        }
    }

    // Relocated Relicario diorama table on bottom-right (265, 165) mirroring Pact Altar (-265, 165)!
    ctx.fillStyle = "rgba(0, 0, 0, 0.38)";
    ctx.beginPath(); ctx.arc(267, 169, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#4a3528";
    ctx.strokeStyle = "#161210";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(265, 165, 28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#c9a461";
    ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.arc(265, 165, 22, 0, Math.PI * 2); ctx.stroke();

    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    ctx.fillRect(334, -56, 34, 116);
    fillBevelRect(ctx, 332, -58, 32, 116, 6, "#47332b", "#151214", 1.8);
    fillBevelRect(ctx, 336, -50, 18, 48, 4, "#705761", "#231a1e", 1.2);
    fillBevelRect(ctx, 336, 2, 18, 48, 4, "#705761", "#231a1e", 1.2);
    ctx.fillStyle = "#dcd6c2";
    ctx.fillRect(341, -40, 9, 14);

    drawWovenRug(ctx, -178, -76, 356, 232, "#352831", "#d8b458", "rgba(220, 214, 194, 0.25)");
    ctx.strokeStyle = "rgba(229, 193, 88, 0.22)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-140, 40); ctx.lineTo(140, 40);
    ctx.moveTo(0, -56);   ctx.lineTo(0, 138);
    ctx.stroke();

    ctx.fillStyle = "#1d202b";
    ctx.beginPath(); ctx.arc(0, 95, 38, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = powered ? "rgba(156, 230, 242, 0.55)" : "rgba(120, 130, 145, 0.28)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 95, 36, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(229, 193, 88, 0.45)";
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(0, 95, 24, 0, Math.PI * 2); ctx.stroke();
    for (let k = 0; k < 8; k++) {
        const a = (Math.PI * 2 * k) / 8;
        ctx.fillStyle = (k % 2 === 0) ? "#e5c158" : "#9ce6f2";
        ctx.fillRect(Math.cos(a) * 30 - 1.5, 95 + Math.sin(a) * 30 - 1.5, 3, 3);
    }

    // 2. ÁREA DE MONITOREO (Oeste)
    ctx.fillStyle = "#1b1e29";
    ctx.fillRect(-1022, -320, 595, 580);
    for (let ty = -312; ty < 256; ty += 48) {
        for (let tx = -1008; tx < -432; tx += 48) {
            if (((tx + ty) / 48) & 1) {
                ctx.fillStyle = "#1f2330";
                ctx.fillRect(tx, ty, 48, 48);
            }
        }
    }
    ctx.strokeStyle = "rgba(156, 230, 242, 0.07)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = -1008; x <= -432; x += 48) { ctx.moveTo(x, -315); ctx.lineTo(x, 255); }
    for (let y = -312; y <= 255; y += 48) { ctx.moveTo(-1018, y); ctx.lineTo(-432, y); }
    ctx.stroke();

    ctx.strokeStyle = "#11141c";
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(-720, -185); ctx.lineTo(-720, -140);
    ctx.moveTo(-835, -185); ctx.lineTo(-925, -185); ctx.lineTo(-978, -74);
    ctx.stroke();
    ctx.strokeStyle = powered ? "rgba(156, 230, 242, 0.42)" : "#2c3140";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-835, -185); ctx.lineTo(-925, -185); ctx.lineTo(-978, -74);
    ctx.stroke();
    ctx.fillStyle = "#c9a461";
    for (const [px, py] of [[-865, -189], [-915, -189], [-952, -134]]) {
        ctx.fillRect(px, py, 8, 8);
    }

    for (const sx of [-935, -875, -595, -535]) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
        ctx.fillRect(sx + 3, -304, 48, 62);
        fillBevelRect(ctx, sx, -307, 48, 60, 4, "#262b38", "#101218", 2);
        ctx.fillStyle = "#363d4f";
        ctx.fillRect(sx + 3, -304, 42, 7);
        for (const rx of [sx + 14, sx + 34]) {
            ctx.fillStyle = "#141720";
            ctx.beginPath(); ctx.arc(rx, -284, 7.5, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = "#9aa2b8";
            ctx.lineWidth = 1.3;
            const spin = powered ? nowSec * 1.8 + sx : 0.4;
            ctx.beginPath();
            ctx.moveTo(rx - Math.cos(spin) * 5, -284 - Math.sin(spin) * 5);
            ctx.lineTo(rx + Math.cos(spin) * 5, -284 + Math.sin(spin) * 5);
            ctx.stroke();
        }
        ctx.fillStyle = "#151822";
        ctx.fillRect(sx + 6, -270, 36, 16);
        if (powered) {
            for (let lx = 0; lx < 4; lx++) {
                const on = ((Math.floor(nowSec * 3.5) + lx + sx) % 3) !== 0;
                ctx.fillStyle = on ? (lx === 3 ? "#e5c158" : "#9ce6f2") : "#2a3844";
                ctx.fillRect(sx + 9 + lx * 8, -265, 5, 3.5);
                ctx.fillRect(sx + 9 + lx * 8, -259, 5, 3.5);
            }
        }
    }

    ctx.save();
    ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
    ctx.beginPath();
    ctx.moveTo(-856, -210); ctx.lineTo(-824, -124); ctx.lineTo(-616, -124);
    ctx.lineTo(-570, -195); ctx.lineTo(-495, -195); ctx.lineTo(-495, -228);
    ctx.lineTo(-596, -228); ctx.lineTo(-634, -154); ctx.lineTo(-802, -154);
    ctx.lineTo(-826, -210);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#323746";
    ctx.strokeStyle = "#12141c";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-860, -214); ctx.lineTo(-828, -128); ctx.lineTo(-614, -128);
    ctx.lineTo(-568, -198); ctx.lineTo(-496, -198); ctx.lineTo(-496, -230);
    ctx.lineTo(-596, -230); ctx.lineTo(-634, -158); ctx.lineTo(-804, -158);
    ctx.lineTo(-828, -214);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.strokeStyle = "#c9bfa8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-826, -210); ctx.lineTo(-802, -158); ctx.lineTo(-634, -158); ctx.lineTo(-596, -228);
    ctx.stroke();

    ctx.fillStyle = "#181b24";
    ctx.fillRect(-752, -151, 46, 15);
    ctx.fillRect(-688, -151, 32, 14);
    ctx.fillStyle = powered ? "#9ce6f2" : "#4e5363";
    for (let kx = -748; kx < -710; kx += 6) {
        ctx.fillRect(kx, -148, 4, 3);
        ctx.fillRect(kx, -142, 4, 3);
    }
    fillBevelRect(ctx, -832, -178, 28, 22, 3, "#141820", "#8e95a8", 1.3);
    if (powered) {
        ctx.strokeStyle = "#7ce0a8";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (let ox = -828; ox <= -808; ox += 4) {
            const oy = -167 + Math.sin(nowSec * 9 + ox * 0.4) * 4;
            if (ox === -828) ctx.moveTo(ox, oy); else ctx.lineTo(ox, oy);
        }
        ctx.stroke();
    }
    ctx.fillStyle = "#e5c86b";
    ctx.fillRect(-552, -222, 8, 8);
    ctx.fillRect(-541, -214, 7, 7);
    ctx.restore();

    ctx.save();
    ctx.translate(-716, -92);
    ctx.rotate(0.28);
    ctx.strokeStyle = "#14161e";
    ctx.lineWidth = 2.4;
    for (let k = 0; k < 5; k++) {
        const a = (Math.PI * 2 * k) / 5;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 16, Math.sin(a) * 16); ctx.stroke();
    }
    fillBevelRect(ctx, -14, -12, 28, 24, 6, "#463840", "#12131a", 1.8);
    fillBevelRect(ctx, -16, 6, 32, 9, 4, "#614e58", "#dcd6c2", 1.3);
    ctx.restore();

    // Bookshelf shifted slightly west to give M3R's cozy Monitoring bar clean breathing room
    drawBookshelf(ctx, -928, 196, 108, 28);
    drawPottedPlant(ctx, -476, 192, "#9ce6f2");

    // UNIDAD-M3R Cozy Counter inside Monitoring (appears ONLY after buying the café table!)
    if (state.m3rUnlockedInRefugio) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.40)";
        ctx.fillRect(-748, 188, 122, 36);
        fillBevelRect(ctx, -751, 184, 122, 34, 5, "#4f3729", "#17100c", 2);
        fillBevelRect(ctx, -745, 188, 110, 24, 3, "#786f66", null);
        fillBevelRect(ctx, -738, 191, 30, 18, 3, "#363c48", "#181b22", 1.3);
        fillBevelRect(ctx, -694, 190, 18, 18, 3, "#232630", "#dcd6c2", 1.3);
        ctx.fillStyle = "#c98a5b"; ctx.fillRect(-666, 193, 9, 11);
        ctx.fillStyle = "#6da37a"; ctx.fillRect(-653, 193, 9, 11);
        for (const bx of [-722, -658]) {
            ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
            ctx.beginPath(); ctx.arc(bx + 2, 165, 10, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#6e4e3a"; ctx.strokeStyle = "#1a110c"; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.arc(bx, 162, 9.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        if (powered) {
            const mGlow = ctx.createRadialGradient(-690, 176, 8, -690, 176, 88);
            mGlow.addColorStop(0, "rgba(255, 218, 146, 0.22)");
            mGlow.addColorStop(1, "rgba(255, 218, 146, 0)");
            ctx.fillStyle = mGlow;
            ctx.beginPath(); ctx.arc(-690, 176, 88, 0, Math.PI * 2); ctx.fill();
        }
    } else if (state.m3rEligibleInRefugio) {
        // Dashed blueprint chalk outline marking the reserved spot for M3R's café table
        const bp = 0.42 + Math.sin(nowSec * 3.0) * 0.16;
        ctx.save();
        ctx.fillStyle = `rgba(229, 201, 122, ${(bp * 0.10).toFixed(2)})`;
        ctx.fillRect(-751, 184, 122, 34);
        ctx.strokeStyle = `rgba(229, 201, 122, ${(bp + 0.18).toFixed(2)})`;
        ctx.lineWidth = 1.8;
        ctx.setLineDash([7, 5]);
        ctx.strokeRect(-751, 184, 122, 34);
        ctx.setLineDash([]);
        for (const bx of [-722, -658]) {
            ctx.strokeStyle = `rgba(156, 230, 242, ${(bp * 0.72).toFixed(2)})`;
            ctx.lineWidth = 1.4;
            ctx.setLineDash([4, 4]);
            ctx.beginPath(); ctx.arc(bx, 162, 9.5, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.setLineDash([]);
        ctx.restore();
    }

    // 3. ZONA DE DESCANSO (Sur) — Exclusive Pilot Sanctuary (Sleep · Lounge · Mini-Console · Memories · Collectibles)
    ctx.fillStyle = "#33261f";
    ctx.fillRect(-360, 312, 720, 258);
    let rowIdx = 0;
    for (let py = 316; py < 568; py += 22, rowIdx++) {
        const stagger = (rowIdx % 2) * 54;
        for (let px = -360 - stagger; px < 360; px += 108) {
            const shade = ((rowIdx + Math.floor(px / 108)) % 3);
            ctx.fillStyle = shade === 0 ? "#382a22" : (shade === 1 ? "#33261f" : "#3d2e25");
            ctx.fillRect(px, py, 107, 21);
            ctx.fillStyle = "rgba(24, 15, 11, 0.24)";
            ctx.fillRect(px + 18, py + 9, 52, 1.5);
            ctx.fillStyle = "rgba(216, 184, 136, 0.28)";
            ctx.fillRect(px + 4, py + 4, 2, 2);
            ctx.fillRect(px + 4, py + 15, 2, 2);
        }
    }

    // West Wing — Bed, Nightstand, Warm Lamp & Framed Photo Pedestal
    ctx.fillStyle = "#4a3538";
    ctx.beginPath(); ctx.ellipse(-228, 398, 28, 42, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#d6b37c"; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(-228, 398, 23, 36, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
    ctx.fillRect(-325, 344, 78, 108);
    fillBevelRect(ctx, -328, 340, 76, 106, 6, "#4d3427", "#16100d", 2);
    ctx.fillStyle = "#634433";
    ctx.fillRect(-326, 342, 72, 12);
    fillBevelRect(ctx, -322, 356, 64, 84, 4, "#dfd8c8", null);
    fillBevelRect(ctx, -314, 360, 48, 20, 5, "#f4f0e6", "#9e9585", 1.3);
    fillBevelRect(ctx, -322, 386, 64, 54, 4, "#3d4c63", "#1b222e", 1.5);
    ctx.fillStyle = "#c9a87c";
    ctx.fillRect(-321, 384, 62, 7);
    ctx.strokeStyle = "rgba(244, 240, 230, 0.18)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-301, 392); ctx.lineTo(-301, 438);
    ctx.moveTo(-279, 392); ctx.lineTo(-279, 438);
    ctx.moveTo(-321, 414); ctx.lineTo(-259, 414);
    ctx.stroke();

    fillBevelRect(ctx, -242, 342, 30, 28, 4, "#4d3427", "#16100d", 1.8);
    ctx.fillStyle = powered ? "#ffe29a" : "#7d7668";
    ctx.beginPath(); ctx.arc(-227, 355, 7, 0, Math.PI * 2); ctx.fill();
    if (powered) {
        const bl = ctx.createRadialGradient(-227, 355, 3, -227, 355, 64);
        bl.addColorStop(0, "rgba(255, 220, 145, 0.3)");
        bl.addColorStop(1, "rgba(255, 220, 145, 0)");
        ctx.fillStyle = bl;
        ctx.beginPath(); ctx.arc(-227, 355, 64, 0, Math.PI * 2); ctx.fill();
    }
    // Small display stand mat beneath Generation 23 framed photo (-268, 495)
    fillBevelRect(ctx, -290, 476, 44, 38, 5, "#422f24", "#18110c", 1.6);
    drawPottedPlant(ctx, -322, 526, "#98dbab");

    // Center Wing — Symmetrical Meeting Rug, Sofas & Coffee Table
    drawWovenRug(ctx, -134, 376, 268, 144, "#452d33", "#d6b37c", "rgba(244, 236, 218, 0.25)");
    drawPlushSofa(ctx, -98, 448, 1);
    drawPlushSofa(ctx, 98, 448, -1);

    ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
    ctx.beginPath(); ctx.ellipse(2, 453, 44, 28, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#573b2a";
    ctx.strokeStyle = "#1a110c";
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(0, 448, 42, 26, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#8c6549";
    ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.ellipse(0, 448, 35, 20, 0, 0, Math.PI * 2); ctx.stroke();
    fillBevelRect(ctx, -15, 430, 30, 36, 4, "#dfd6c3", "#9e927d", 1.2);
    ctx.fillStyle = "#f4f0e6"; ctx.strokeStyle = "#2b2623"; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(-4, 443, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(-21, 445, 3.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(21, 452, 3.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#9ce6f2";
    ctx.beginPath(); ctx.arc(7, 455, 4.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(5.5, 453.5, 3, 3);

    // East Wing — Pilot's Desk (Mini-Console + Memories Vitrine) & Collectibles Alcove
    fillBevelRect(ctx, 162, 376, 174, 52, 6, "#2c242d", "rgba(216, 180, 88, 0.34)", 1.4);
    ctx.fillStyle = "rgba(0, 0, 0, 0.40)";
    ctx.fillRect(171, 341, 162, 38);
    fillBevelRect(ctx, 168, 336, 162, 38, 5, "#423026", "#16100d", 2);
    fillBevelRect(ctx, 174, 341, 150, 28, 3, "#5a4233", "rgba(220, 214, 194, 0.22)", 1.1);
    ctx.fillStyle = "#d8b458";
    ctx.fillRect(246, 341, 2, 28);
    if (powered) {
        const pDeskGlow = ctx.createRadialGradient(248, 368, 12, 248, 378, 92);
        pDeskGlow.addColorStop(0, "rgba(156, 230, 242, 0.16)");
        pDeskGlow.addColorStop(1, "rgba(156, 230, 242, 0)");
        ctx.fillStyle = pDeskGlow;
        ctx.beginPath(); ctx.arc(248, 378, 92, 0, Math.PI * 2); ctx.fill();
    }
    // Small woven runner under collectibles & vending corner
    fillBevelRect(ctx, 178, 476, 156, 46, 6, "#2e2429", "rgba(156, 230, 242, 0.22)", 1.2);

    // 4. INVERNADERO LUNAR (Noreste)
    ctx.fillStyle = "#18231d";
    ctx.fillRect(430, -560, 592, 522);
    for (let i = 0; i < 68; i++) {
        const gx = 452 + ((i * 97 + 31) % 545);
        const gy = -458 + ((i * 61 + 19) % 404);
        ctx.fillStyle = (i % 3 === 0) ? "#294033" : "#213329";
        ctx.fillRect(gx, gy, 6, 3);
        ctx.fillRect(gx + 2, gy - 2, 2, 4);
        if (i % 9 === 0) {
            ctx.fillStyle = (i % 18 === 0) ? "#9ce6f2" : "#dcd6c2";
            ctx.fillRect(gx + 3, gy - 1, 2.5, 2.5);
        }
    }

    for (const wy of [-442, -96]) {
        fillBevelRect(ctx, 486, wy, 476, 14, 5, "#13262e", "#3b5e6b", 1.4);
        const shimmerX = 496 + ((nowSec * 32) % 60);
        ctx.fillStyle = "rgba(156, 230, 242, 0.35)";
        for (let sx = shimmerX; sx < 946; sx += 60) {
            ctx.fillRect(sx, wy + 5, 22, 3);
        }
    }

    const drawSteppingStones = (x0, y0, x1, y1, count) => {
        for (let i = 0; i <= count; i++) {
            const t = count === 0 ? 0 : i / count;
            const sx = x0 + (x1 - x0) * t + Math.sin(i * 2.3) * 4;
            const sy = y0 + (y1 - y0) * t + Math.cos(i * 1.9) * 3;
            ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
            ctx.beginPath(); ctx.ellipse(sx + 2, sy + 2, 18, 13, (i % 3 - 1) * 0.2, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = (i % 2 === 0) ? "#3b404a" : "#333842";
            ctx.strokeStyle = "#171b20";
            ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.ellipse(sx, sy, 17, 12, (i % 3 - 1) * 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "rgba(220, 226, 235, 0.14)";
            ctx.beginPath(); ctx.ellipse(sx - 3, sy - 3, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
        }
    };
    drawSteppingStones(444, -170, 515, -292, 4);
    drawSteppingStones(515, -292, 935, -292, 13);
    drawSteppingStones(725, -462, 725, -125, 10);

    ctx.fillStyle = "#2b323b";
    ctx.strokeStyle = "#7ec4cf";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(725, -474, 155, 26, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    {
        const wx = 505, wy = -552, ww = 440, wh = 76;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(wx, wy + wh);
        ctx.lineTo(wx, wy + 22);
        ctx.quadraticCurveTo(wx + ww * 0.5, wy - 14, wx + ww, wy + 22);
        ctx.lineTo(wx + ww, wy + wh);
        ctx.closePath();
        ctx.clip();

        const sky = ctx.createLinearGradient(wx, wy - 10, wx, wy + wh);
        sky.addColorStop(0, "#03050b");
        sky.addColorStop(0.65, "#091122");
        sky.addColorStop(1, "#222938");
        ctx.fillStyle = sky;
        ctx.fillRect(wx, wy - 16, ww, wh + 20);

        for (let i = 0; i < 36; i++) {
            const sx = wx + 12 + ((i * 89 + 23) % (ww - 24));
            const sy = wy + 4 + ((i * 41 + 7) % Math.floor(wh * 0.68));
            const tw = 0.35 + Math.sin(nowSec * (1.5 + (i % 4) * 0.6) + i) * 0.45;
            ctx.fillStyle = `rgba(242, 246, 255, ${Math.max(0.12, tw).toFixed(2)})`;
            const sz = (i % 5 === 0) ? 2.5 : 1.5;
            ctx.fillRect(sx, sy, sz, sz);
        }

        const ex = wx + ww * 0.5, ey = wy + 27, er = 23;
        const atmo = ctx.createRadialGradient(ex - 4, ey - 4, er * 0.5, ex, ey, er * 1.75);
        atmo.addColorStop(0, "rgba(135, 215, 255, 0.45)");
        atmo.addColorStop(1, "rgba(135, 215, 255, 0)");
        ctx.fillStyle = atmo;
        ctx.beginPath(); ctx.arc(ex, ey, er * 1.75, 0, Math.PI * 2); ctx.fill();

        ctx.save();
        ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.clip();
        ctx.fillStyle = "#1d578a";
        ctx.fillRect(ex - er, ey - er, er * 2, er * 2);
        ctx.fillStyle = "#2b74b0";
        ctx.beginPath(); ctx.arc(ex - 5, ey - 5, er * 0.85, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#4d9468";
        ctx.fillRect(ex - 14, ey - 12, 11, 8);
        ctx.fillRect(ex - 11, ey - 4, 8, 9);
        ctx.fillRect(ex - 6, ey + 5, 7, 10);
        ctx.fillRect(ex + 4, ey - 9, 10, 11);
        ctx.fillStyle = "#75b87e";
        ctx.fillRect(ex - 12, ey - 10, 6, 4);
        ctx.fillRect(ex + 5, ey - 7, 5, 5);
        ctx.fillStyle = "rgba(246, 250, 255, 0.78)";
        ctx.fillRect(ex - 16, ey - 14, 14, 2.5);
        ctx.fillRect(ex - 4, ey - 2, 16, 2.5);
        ctx.fillRect(ex - 13, ey + 8, 12, 2);
        ctx.fillStyle = "rgba(4, 8, 18, 0.58)";
        ctx.beginPath(); ctx.arc(ex + 12, ey + 4, er * 0.95, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        ctx.strokeStyle = "rgba(170, 232, 255, 0.65)";
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(ex, ey, er, Math.PI * 0.72, Math.PI * 1.78); ctx.stroke();

        ctx.fillStyle = "#3b404d";
        ctx.beginPath();
        ctx.ellipse(wx + ww * 0.28, wy + wh + 26, ww * 0.45, 42, 0, Math.PI, Math.PI * 2);
        ctx.ellipse(wx + ww * 0.74, wy + wh + 28, ww * 0.48, 44, 0, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#505666";
        ctx.beginPath();
        ctx.ellipse(wx + ww * 0.5, wy + wh + 34, ww * 0.66, 46, 0, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#2c303b";
        for (const [cx, cy, rx, ry] of [[wx + 88, wy + wh - 7, 18, 4.5], [wx + 215, wy + wh - 5, 13, 3.5], [wx + 342, wy + wh - 8, 22, 5]]) {
            ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();

        ctx.strokeStyle = "#8ad2de";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(wx, wy + wh);
        ctx.lineTo(wx, wy + 22);
        ctx.quadraticCurveTo(wx + ww * 0.5, wy - 14, wx + ww, wy + 22);
        ctx.lineTo(wx + ww, wy + wh);
        ctx.closePath();
        ctx.stroke();
        ctx.strokeStyle = "rgba(210, 236, 242, 0.36)";
        ctx.lineWidth = 1.5;
        for (let p = 1; p < 5; p++) {
            const px = wx + (ww * p) / 5;
            ctx.beginPath(); ctx.moveTo(px, wy + 4); ctx.lineTo(px, wy + wh); ctx.stroke();
        }

        const earthSpill = ctx.createRadialGradient(ex, wy + wh, 10, ex, wy + wh + 40, 185);
        earthSpill.addColorStop(0, "rgba(148, 218, 255, 0.20)");
        earthSpill.addColorStop(1, "rgba(148, 218, 255, 0)");
        ctx.fillStyle = earthSpill;
        ctx.beginPath(); ctx.arc(ex, wy + wh + 20, 185, 0, Math.PI * 2); ctx.fill();
    }

    ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
    ctx.fillRect(900, -120, 94, 46);
    fillBevelRect(ctx, 897, -123, 94, 44, 5, "#543b2b", "#17110c", 1.8);
    ctx.fillStyle = "#9e5a3c"; ctx.beginPath(); ctx.arc(914, -104, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#82482f"; ctx.beginPath(); ctx.arc(925, -98, 6, 0, Math.PI * 2); ctx.fill();
    fillBevelRect(ctx, 970, -116, 16, 22, 4, "#8c7a61", "#262018", 1.3);
    ctx.strokeStyle = "rgba(156, 230, 242, 0.11)";
    ctx.lineWidth = 2.2;
    for (let gx = 515; gx <= 935; gx += 140) {
        ctx.beginPath(); ctx.moveTo(gx, -474); ctx.lineTo(gx, -46); ctx.stroke();
    }

    // 5. GRAN ARMERÍA (Sureste — Rework ampliado: 7 armas incl. 2 prototipos + 7 módulos)
    ctx.fillStyle = "#1c1f2b";
    ctx.fillRect(430, 40, 764, 522);
    for (let ty = 48; ty < 556; ty += 48) {
        for (let tx = 438; tx < 1188; tx += 48) {
            const alt = ((tx + ty) / 48) & 1;
            ctx.fillStyle = alt ? "#222634" : "#1c1f2a";
            ctx.fillRect(tx, ty, 48, 48);
            ctx.fillStyle = "rgba(229, 193, 88, 0.14)";
            ctx.fillRect(tx - 1, ty - 1, 2, 2);
        }
    }
    ctx.strokeStyle = "rgba(229, 193, 88, 0.08)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 438; x <= 1188; x += 48) { ctx.moveTo(x, 42); ctx.lineTo(x, 558); }
    for (let y = 48; y <= 558; y += 48) { ctx.moveTo(432, y); ctx.lineTo(1192, y); }
    ctx.stroke();

    // Recessed floor conduits feeding both galleries
    ctx.strokeStyle = "#11141e"; ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(812, 68); ctx.lineTo(812, 540);
    ctx.moveTo(500, 185); ctx.lineTo(1124, 185);
    ctx.moveTo(500, 395); ctx.lineTo(1124, 395);
    ctx.stroke();
    ctx.strokeStyle = powered ? "rgba(156, 230, 242, 0.30)" : "rgba(100, 110, 130, 0.2)"; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(500, 185); ctx.lineTo(1124, 185);
    ctx.moveTo(500, 395); ctx.lineTo(1124, 395);
    ctx.stroke();

    // Grand central brass-trimmed runner carpet connecting entrance to Museum door
    drawWovenRug(ctx, 758, 62, 108, 492, "#32222c", "#d8b458", "rgba(229, 193, 88, 0.28)");

    // Upper Weapon Gallery Platform & Royal Mat (7 pedestals: 536..1088, well inside 472..1152!)
    ctx.fillStyle = "rgba(0, 0, 0, 0.40)";
    ctx.fillRect(475, 125, 680, 130);
    fillBevelRect(ctx, 472, 120, 680, 130, 18, "#282c3b", "#d8b458", 2.4);
    fillBevelRect(ctx, 482, 128, 660, 114, 13, "#202431", "rgba(156, 230, 242, 0.28)", 1.3);
    fillBevelRect(ctx, 490, 135, 644, 100, 10, "#2b2029", "rgba(229, 193, 88, 0.22)", 1.0);
    for (const px of [536, 628, 720, 812, 904, 996, 1088]) {
        ctx.fillStyle = "rgba(229, 193, 88, 0.28)";
        ctx.fillRect(px - 18, 126, 36, 2.5);
        ctx.fillRect(px - 18, 242, 36, 2.5);
    }

    // Lower Skill Module Gallery Platform & Royal Mat (7 pedestals symmetrically aligned below!)
    ctx.fillStyle = "rgba(0, 0, 0, 0.40)";
    ctx.fillRect(475, 337, 680, 128);
    fillBevelRect(ctx, 472, 332, 680, 128, 18, "#282c3b", "#d8b458", 2.4);
    fillBevelRect(ctx, 482, 340, 660, 112, 13, "#202431", "rgba(229, 193, 88, 0.26)", 1.3);
    fillBevelRect(ctx, 490, 347, 644, 98, 10, "#1d2432", "rgba(156, 230, 242, 0.18)", 1.0);
    for (const px of [536, 628, 720, 812, 904, 996, 1088]) {
        ctx.fillStyle = "rgba(156, 230, 242, 0.26)";
        ctx.fillRect(px - 18, 338, 36, 2.5);
        ctx.fillRect(px - 18, 452, 36, 2.5);
    }

    // Twin decorative north wall weapon racks & armored brass trim
    for (const rx of [512, 956]) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
        ctx.fillRect(rx + 3, 56, 152, 30);
        fillBevelRect(ctx, rx, 52, 152, 30, 4, "#352924", "#d8b458", 1.8);
        ctx.fillStyle = "#1b1d26";
        ctx.fillRect(rx + 8, 59, 136, 16);
        for (let k = 0; k < 4; k++) {
            const gx = rx + 20 + k * 32;
            ctx.fillStyle = k % 2 === 0 ? "#cfc9b8" : "#9aa4ba";
            ctx.fillRect(gx, 65, 22, 4);
            ctx.fillStyle = "#e5c158";
            ctx.fillRect(gx - 2, 64, 4, 6);
        }
    }

    // Tactile armor crates flanking east & west walls
    for (const [cx, cy] of [[456, 274], [1152, 274], [1152, 310]]) {
        fillBevelRect(ctx, cx, cy, 24, 24, 4, "#343b4a", "#12141c", 1.6);
        ctx.fillStyle = "#d8b458";
        ctx.fillRect(cx + 4, cy + 4, 16, 2.5);
        ctx.fillRect(cx + 4, cy + 17, 16, 2.5);
    }

    // Warm sconce floor lights flanking both galleries
    if (powered) {
        for (const [sx, sy, col] of [
            [496, 98, "rgba(255, 224, 150, 0.22)"],
            [1128, 98, "rgba(255, 224, 150, 0.22)"],
            [496, 290, "rgba(156, 230, 242, 0.16)"],
            [1128, 290, "rgba(156, 230, 242, 0.16)"],
            [812, 520, "rgba(156, 230, 242, 0.22)"]
        ]) {
            const sg = ctx.createRadialGradient(sx, sy, 4, sx, sy, 62);
            sg.addColorStop(0, col);
            sg.addColorStop(1, "rgba(0, 0, 0, 0)");
            ctx.fillStyle = sg;
            ctx.beginPath(); ctx.arc(sx, sy, 62, 0, Math.PI * 2); ctx.fill();
        }
    }

    // Calibration workbench (south-west corner of Armory)
    ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
    ctx.fillRect(474, 484, 134, 44);
    fillBevelRect(ctx, 470, 480, 134, 42, 6, "#363a4a", "#12141c", 2);
    ctx.fillStyle = "#1c3d52";
    ctx.strokeStyle = "#9ce6f2";
    ctx.lineWidth = 1.2;
    ctx.fillRect(484, 488, 52, 26);
    ctx.strokeRect(484, 488, 52, 26);
    ctx.strokeStyle = "rgba(244, 248, 255, 0.55)";
    ctx.beginPath(); ctx.moveTo(490, 501); ctx.lineTo(528, 501); ctx.arc(509, 501, 7, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#c4c9d6"; ctx.fillRect(548, 492, 18, 4);
    ctx.fillStyle = "#e5c158"; ctx.fillRect(574, 490, 9, 14); ctx.fillRect(587, 490, 9, 14);

    // 5B. MUSEO / ARCHIVO HOLOGRÁFICO INTEGRADO (Directamente al sur de la Armería!)
    if (arenaH >= 1260 && arenaW >= 1380) {
        // Connector corridor frame
        ctx.fillStyle = "#1a1e2a";
        ctx.fillRect(724, 540, 176, 88);
        ctx.fillStyle = "#32222c";
        ctx.fillRect(758, 540, 108, 88);
        ctx.strokeStyle = "rgba(229, 193, 88, 0.35)";
        ctx.lineWidth = 1.4;
        ctx.strokeRect(758, 540, 108, 88);

        // Main Museum floor slab (262..1362 x 616..1238, center 812, 927)
        ctx.fillStyle = "#151923";
        ctx.fillRect(262, 616, 1100, 622);
        for (let y = 624; y < 1234; y += 52) {
            for (let x = 270; x < 1356; x += 52) {
                const alt = ((Math.floor(x / 52) + Math.floor(y / 52)) & 1) === 0;
                ctx.fillStyle = alt ? "#1a1f2d" : "#151a25";
                ctx.fillRect(x + 1, y + 1, 50, 50);
                ctx.fillStyle = "rgba(229, 193, 88, 0.10)";
                ctx.fillRect(x, y, 2, 2);
            }
        }
        // Central gilded walkway & hologram power conduits
        drawWovenRug(ctx, 764, 620, 96, 460, "#291e28", "#d8b458", "rgba(156, 230, 242, 0.24)");
        const mp = 0.45 + Math.sin(nowSec * 3.0) * 0.22;
        ctx.strokeStyle = "#0e121a"; ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(476, 940); ctx.lineTo(1148, 940);
        ctx.moveTo(812, 740); ctx.lineTo(812, 1050);
        ctx.stroke();
        ctx.strokeStyle = `rgba(110, 231, 255, ${(0.36 * mp).toFixed(2)})`; ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(476, 940); ctx.lineTo(1148, 940);
        ctx.moveTo(812, 740); ctx.lineTo(812, 1050);
        ctx.stroke();

        // Gallery Wing 1 — North Marble & Gold (Zona 1 + Clasificados Jefes)
        fillBevelRect(ctx, 462, 668, 700, 158, 12, "#222532", "rgba(229, 193, 88, 0.56)", 2);
        fillBevelRect(ctx, 476, 680, 672, 134, 8, "#1b1f2c", "rgba(220, 214, 194, 0.16)", 1);
        // Gallery Wing 2 — West Crimson Velvet (Zona 2 · El Gran Teatro)
        fillBevelRect(ctx, 294, 710, 178, 448, 12, "#2c1720", "rgba(245, 150, 184, 0.45)", 2);
        // Gallery Wing 3 — East Brushed Steel & Cyan (Zona 3 · La Realidad)
        fillBevelRect(ctx, 1152, 790, 178, 288, 12, "#15232e", "rgba(156, 230, 242, 0.48)", 2);

        // Central Hologram Emitter Pedestal Ring (812, 940)
        ctx.fillStyle = "#101622";
        ctx.strokeStyle = "#6ee7ff";
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(812, 940, 44, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "rgba(229, 193, 88, 0.52)"; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(812, 940, 32, 0, Math.PI * 2); ctx.stroke();

        // SAN-TIER 67 Live Training Arena Ring (596, 1044)
        ctx.fillStyle = "rgba(229, 193, 88, 0.06)";
        ctx.strokeStyle = "rgba(229, 193, 88, 0.52)";
        ctx.lineWidth = 1.8;
        ctx.setLineDash([7, 5]);
        ctx.beginPath(); ctx.arc(596, 1044, 62, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.setLineDash([]);
    }

    if (pwrLevel > 0) {
        ctx.save();
        ctx.globalAlpha = pwrLevel >= 2 ? 1.0 : 0.58;
        const ceilingLights = [
            [0, -25, 330, "rgba(250, 240, 216, 0.14)"],
            [0, -420, 210, "rgba(244, 236, 220, 0.11)"],
            [-720, -110, 310, "rgba(198, 234, 250, 0.12)"],
            [0, 440, 280, "rgba(255, 224, 178, 0.15)"],
            [725, -280, 320, "rgba(182, 240, 226, 0.13)"],
            [812, 290, 380, "rgba(244, 224, 178, 0.14)"],
            [812, 940, 380, "rgba(130, 224, 246, 0.13)"]
        ];
        for (const [lx, ly, lr, col] of ceilingLights) {
            const cg = ctx.createRadialGradient(lx, ly, 16, lx, ly, lr);
            cg.addColorStop(0, col);
            cg.addColorStop(1, "rgba(255, 255, 255, 0)");
            ctx.fillStyle = cg;
            ctx.beginPath(); ctx.arc(lx, ly, lr, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
    }
}
