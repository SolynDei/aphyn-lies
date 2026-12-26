// Bestiario / Archivo Holográfico — Refugio-Quality Training Range & Curated Museum Floor
// Includes tactical firing-range props, woven runners, floor power conduits & tasteful game references!

function fillBevelRect(ctx, x, y, w, h, b, fillCol, strokeCol = null, lw = 1.6) {
    ctx.beginPath();
    ctx.moveTo(x + b, y); ctx.lineTo(x + w - b, y); ctx.lineTo(x + w, y + b);
    ctx.lineTo(x + w, y + h - b); ctx.lineTo(x + w - b, y + h); ctx.lineTo(x + b, y + h);
    ctx.lineTo(x, y + h - b); ctx.lineTo(x, y + b);
    ctx.closePath();
    if (fillCol) { ctx.fillStyle = fillCol; ctx.fill(); }
    if (strokeCol) { ctx.strokeStyle = strokeCol; ctx.lineWidth = lw; ctx.stroke(); }
}

function drawPottedPlant(ctx, px, py, flowerCol = "#9ce6f2") {
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.beginPath(); ctx.arc(px + 2, py + 3, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#7a523c"; ctx.strokeStyle = "#141218"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(px, py, 11.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#2b1f1a";
    ctx.beginPath(); ctx.arc(px, py, 8, 0, Math.PI * 2); ctx.fill();
    for (const [lx, ly] of [[0, -8.5], [8, -4.5], [8.5, 4], [2, 8.5], [-8, 4.5], [-8.5, -4]]) {
        ctx.fillStyle = "#4d8a68";
        ctx.beginPath(); ctx.ellipse(px + lx, py + ly, 5, 3, Math.atan2(ly, lx), 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#7cc496";
        ctx.fillRect(px + lx * 0.65 - 1.2, py + ly * 0.65 - 1.2, 2.4, 2.4);
    }
    ctx.fillStyle = flowerCol;
    ctx.fillRect(px - 2.2, py - 2.2, 4.4, 4.4);
}

function drawSupplyCrate(ctx, x, y, w, h, col = "#4e463a", stamp = null) {
    ctx.fillStyle = "rgba(0,0,0,0.42)";
    ctx.fillRect(x + 3, y + 4, w, h);
    fillBevelRect(ctx, x, y, w, h, 3, col, "#11131a", 1.8);
    ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.lineWidth = 1.2;
    ctx.strokeRect(x + 4, y + 4, w - 8, h - 8);
    ctx.fillStyle = "#161922";
    ctx.fillRect(x + 2, y + Math.floor(h * 0.48), w - 4, 2);
    if (stamp) {
        ctx.font = "bold 8px monospace"; ctx.textAlign = "center";
        ctx.fillStyle = "#e5c158";
        ctx.fillText(stamp, x + w * 0.5, y + h * 0.72);
    }
}

function drawHazardStripeBar(ctx, x, y, w, h) {
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.fillStyle = "#161922";
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "rgba(229, 193, 88, 0.55)";
    for (let sx = x - h; sx < x + w + h; sx += 18) {
        ctx.beginPath();
        ctx.moveTo(sx, y + h); ctx.lineTo(sx + 8, y + h);
        ctx.lineTo(sx + 16, y); ctx.lineTo(sx + 8, y);
        ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    ctx.strokeStyle = "#08090d"; ctx.lineWidth = 1.2;
    ctx.strokeRect(x, y, w, h);
}

function drawTrainingPropsAndReferences(ctx, nowSec) {
    // 1. Tactical Firing Range Sandbag Backstop behind SAN-TIER 67 (-245, 165)
    for (let bx = -332; bx <= -158; bx += 29) {
        ctx.fillStyle = "rgba(0,0,0,0.4)";
        ctx.fillRect(bx + 2, 238, 28, 13);
        fillBevelRect(ctx, bx, 235, 26, 12, 4, "#6f6450", "#1b1610", 1.5);
        ctx.fillStyle = "#8a7c63"; ctx.fillRect(bx + 3, 237, 19, 3);
    }
    // Chalk range distance ticks on the stone leading toward SAN-TIER 67
    ctx.font = "bold 9px monospace"; ctx.textAlign = "center";
    ctx.fillStyle = "rgba(220, 214, 194, 0.28)";
    for (const [tx, lbl] of [[-120, "5M"], [-165, "2M"], [-205, "1M"]]) {
        ctx.fillRect(tx, 148, 2, 34);
        ctx.fillText(lbl, tx, 144);
    }
    // Subtle oil drips & brass shell casings near firing line
    ctx.fillStyle = "rgba(10, 12, 18, 0.45)";
    ctx.beginPath(); ctx.ellipse(-206, 198, 9, 4.5, 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#d8ab44";
    for (const [sx, sy] of [[-144, 182], [-152, 190], [-136, 194], [-158, 174], [-126, 188]]) {
        ctx.fillRect(sx, sy, 3.5, 1.8);
    }

    // 2. REFERENCE — Hades/Skelly Nod: wooden stand w/ cracked bone-white training shield & coin dish
    fillBevelRect(ctx, -372, 128, 42, 16, 3, "#4a3326", "#16100c", 1.6);
    ctx.fillStyle = "#dcd6c2"; ctx.strokeStyle = "#16100c"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(-358, 136, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#5c4a38"; ctx.beginPath(); ctx.moveTo(-362, 130); ctx.lineTo(-354, 142); ctx.stroke();
    ctx.fillStyle = "#2b2019"; ctx.fillRect(-344, 131, 10, 10);
    ctx.fillStyle = "#e5c158"; ctx.fillRect(-341, 134, 4, 4);

    // 3. REFERENCE — saphyniel-encounter Friend Tribute: Retro Arcade Cabinet ("ENCOUNTER") + #1 sticker!
    ctx.fillStyle = "rgba(0,0,0,0.48)";
    ctx.fillRect(-436, 326, 56, 48);
    fillBevelRect(ctx, -439, 322, 54, 48, 4, "#282b3b", "#090b10", 2);
    ctx.fillStyle = "#3c4156"; ctx.fillRect(-434, 326, 44, 12);
    ctx.fillStyle = "#e5c158"; ctx.fillRect(-431, 329, 38, 6);
    ctx.fillStyle = "#101826"; ctx.fillRect(-430, 340, 36, 16);
    const scrGlow = 0.72 + Math.sin(nowSec * 3.8) * 0.2;
    ctx.fillStyle = `rgba(110, 231, 255, ${(0.55 * scrGlow).toFixed(2)})`;
    ctx.fillRect(-426, 344, 28, 8);
    ctx.fillStyle = "#f596b8"; ctx.fillRect(-416, 346, 4, 4); // tiny heart/crown pixel
    ctx.fillStyle = "#1b1d28"; ctx.fillRect(-432, 358, 40, 8);
    ctx.fillStyle = "#ff5c72"; ctx.fillRect(-424, 360, 4, 4); // joystick knob
    ctx.fillStyle = "#6ee7ff"; ctx.fillRect(-404, 361, 3, 2); ctx.fillRect(-398, 361, 3, 2);
    ctx.font = "bold 7px monospace"; ctx.textAlign = "center"; ctx.fillStyle = "#141620";
    ctx.fillText("ENCTR #1", -412, 334.5);

    // 4. REFERENCE — NieR:Automata Nod: White-and-Obsidian Cargo Crate ("9J") + Sword Stand (East Gallery)
    drawSupplyCrate(ctx, 290, 240, 48, 34, "#cfc9b6", "9J");
    drawSupplyCrate(ctx, 344, 248, 34, 28, "#2a3040", "POD");
    // Leaning wooden blade stand w/ silver katana silhouette
    fillBevelRect(ctx, 298, 198, 56, 14, 3, "#4a3326", "#14100c", 1.5);
    ctx.strokeStyle = "#eef2f8"; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(304, 205); ctx.lineTo(348, 201); ctx.stroke();
    ctx.fillStyle = "#e5c158"; ctx.fillRect(312, 202, 3, 5);

    // 5. REFERENCE — Elden Ring / Mohgwyn Nod: Three-pronged Tarnished Brass Candelabra (NE corner)
    const cg = 0.55 + Math.sin(nowSec * 5.2) * 0.25;
    ctx.fillStyle = `rgba(255, 112, 76, ${(0.18 * cg).toFixed(2)})`;
    ctx.beginPath(); ctx.arc(415, -345, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#4d3a1f"; ctx.strokeStyle = "#14100c"; ctx.lineWidth = 1.6;
    ctx.fillRect(408, -338, 14, 10); ctx.strokeRect(408, -338, 14, 10);
    ctx.fillStyle = "#d8ab44";
    ctx.fillRect(406, -348, 3, 12); ctx.fillRect(413.5, -352, 3, 16); ctx.fillRect(421, -348, 3, 12);
    ctx.fillStyle = "#ff5c6e";
    ctx.fillRect(405.5, -352, 4, 4); ctx.fillRect(413, -356, 4, 4); ctx.fillRect(420.5, -352, 4, 4);
    ctx.fillStyle = "#ffe596";
    ctx.fillRect(406.5, -351, 2, 2); ctx.fillRect(414, -355, 2, 2); ctx.fillRect(421.5, -351, 2, 2);

    // 6. Tactical Wooden Weapon Rack & Observation Bench + Ammo Crates (NW / SE symmetry)
    fillBevelRect(ctx, -444, -396, 86, 26, 4, "#4b3528", "#14100c", 1.8);
    ctx.fillStyle = "#cfd5e2"; ctx.fillRect(-434, -388, 22, 4); ctx.fillRect(-404, -388, 22, 4);
    ctx.fillStyle = "#e5c158"; ctx.fillRect(-432, -379, 54, 3);
    drawSupplyCrate(ctx, -444, -356, 34, 24, "#3e4658");
    drawSupplyCrate(ctx, -404, -352, 28, 20, "#5c4a38");

    // Wooden observation benches with subtle shadows
    for (const [bx, by] of [[180, 128], [180, 166], [-325, -42]]) {
        ctx.fillStyle = "rgba(0,0,0,0.38)"; ctx.fillRect(bx + 3, by + 3, 72, 18);
        fillBevelRect(ctx, bx, by, 72, 16, 3, "#543b2b", "#15100c", 1.5);
        ctx.fillStyle = "#7a5741"; ctx.fillRect(bx + 3, by + 2, 66, 4);
    }

    // Wall-mounted digital clock stopped at 04:17 (North bulkhead!)
    fillBevelRect(ctx, -38, -478, 76, 26, 3, "#12151e", "#4e566b", 2);
    ctx.fillStyle = "#080c12"; ctx.fillRect(-32, -472, 64, 14);
    ctx.font = "bold 11px monospace"; ctx.textAlign = "center";
    ctx.fillStyle = Math.floor(nowSec * 1.4) % 2 === 0 ? "#ff5c72" : "#9c3040";
    ctx.fillText("04:17", 0, -461);

    // Cozy Refugio-style potted plants flanking the Armería Exit & Wings
    drawPottedPlant(ctx, -98, 412, "#9ce6f2");
    drawPottedPlant(ctx, 98, 412, "#e5c158");
    drawPottedPlant(ctx, -432, -310, "#f596b8");
    drawPottedPlant(ctx, 432, -210, "#9ce6f2");
    drawPottedPlant(ctx, 436, 212, "#e5c158");

    // Tactile clipboard desk near the central terminal
    fillBevelRect(ctx, 92, 108, 48, 28, 3, "#3c3129", "#14100c", 1.6);
    ctx.fillStyle = "#e8e2d0"; ctx.fillRect(102, 113, 18, 16);
    ctx.fillStyle = "#4b5468"; ctx.fillRect(105, 116, 12, 2); ctx.fillRect(105, 120, 10, 2);
    ctx.fillStyle = "#6ee7ff"; ctx.fillRect(126, 116, 8, 10);

    // Velvet theater curtain swags flanking Zona 2 West wing
    ctx.fillStyle = "#6e1b28";
    ctx.fillRect(-718, -296, 18, 574);
    ctx.fillStyle = "#48101a";
    for (let cy = -260; cy <= 240; cy += 48) ctx.fillRect(-712, cy, 7, 34);
    ctx.fillStyle = "#d8b458"; ctx.fillRect(-703, -296, 3, 574);

    // Recessed metal floor grates & drain panels
    for (const [gx, gy] of [[-128, -96], [128, -96], [-128, 290], [128, 290]]) {
        ctx.fillStyle = "#12151e"; ctx.fillRect(gx - 22, gy - 12, 44, 24);
        ctx.strokeStyle = "#3a4154"; ctx.lineWidth = 1.6; ctx.strokeRect(gx - 22, gy - 12, 44, 24);
        ctx.fillStyle = "#262c3b";
        for (let sx = gx - 16; sx <= gx + 16; sx += 8) ctx.fillRect(sx, gy - 9, 4, 18);
    }

    // Small warm sconce floor glow pools (only 4 total — super cheap!)
    for (const [lx, ly, lr, col] of [
        [0, -365, 210, "rgba(255, 232, 178, 0.08)"],
        [-589, -10, 220, "rgba(245, 160, 188, 0.08)"],
        [589, -5, 210, "rgba(130, 228, 255, 0.09)"],
        [-245, 165, 130, "rgba(255, 216, 136, 0.10)"]
    ]) {
        const g = ctx.createRadialGradient(lx, ly, 12, lx, ly, lr);
        g.addColorStop(0, col); g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(lx, ly, lr, 0, Math.PI * 2); ctx.fill();
    }
}

export function drawBestiaryFloor(ctx, state, nowSec) {
    const { arenaW, arenaH } = state;

    ctx.fillStyle = "#07090e";
    ctx.fillRect(-arenaW - 180, -arenaH - 180, (arenaW + 180) * 2, (arenaH + 180) * 2);

    // Base polished obsidian-slate tactical training floor tiles w/ brass corner studs
    ctx.fillStyle = "#181c26";
    ctx.fillRect(-arenaW, -arenaH, arenaW * 2, arenaH * 2);
    for (let y = -arenaH; y < arenaH; y += 52) {
        for (let x = -arenaW; x < arenaW; x += 52) {
            const alt = ((Math.floor(x / 52) + Math.floor(y / 52)) & 1) === 0;
            ctx.fillStyle = alt ? "#1d222f" : "#181c27";
            ctx.fillRect(x + 1, y + 1, 50, 50);
            ctx.fillStyle = "rgba(229, 193, 88, 0.10)";
            ctx.fillRect(x, y, 2, 2);
        }
    }

    // Subtle woven corridor runners connecting Entrance -> Hologram -> Wings
    ctx.fillStyle = "#2b2029"; ctx.fillRect(-44, 150, 88, 250);
    ctx.strokeStyle = "rgba(229, 193, 88, 0.42)"; ctx.lineWidth = 1.6; ctx.strokeRect(-44, 150, 88, 250);
    ctx.fillStyle = "#202533"; ctx.fillRect(-470, -14, 940, 68);
    ctx.strokeStyle = "rgba(156, 230, 242, 0.16)"; ctx.strokeRect(-470, -14, 940, 68);

    // Recessed floor power conduits feeding the central Hologram Emitter!
    const cPulse = 0.4 + Math.sin(nowSec * 3.0) * 0.25;
    ctx.strokeStyle = "#0d1018"; ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(0, -172); ctx.lineTo(0, 20);
    ctx.moveTo(-470, 20); ctx.lineTo(470, 20);
    ctx.stroke();
    ctx.strokeStyle = `rgba(110, 231, 255, ${(0.36 * cPulse).toFixed(2)})`; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, -172); ctx.lineTo(0, 20);
    ctx.moveTo(-470, 20); ctx.lineTo(470, 20);
    ctx.stroke();

    // 1. NORTH GALLERY — ZONA 1: EL TABLERO (Marble & Gold Checkerboard)
    fillBevelRect(ctx, -326, -428, 652, 126, 8, "#222532", "rgba(229, 193, 88, 0.62)", 2.2);
    for (let x = -308; x < 308; x += 38) {
        for (let y = -414; y < -312; y += 38) {
            if (((Math.floor(x / 38) + Math.floor(y / 38)) & 1) === 0) {
                ctx.fillStyle = "rgba(236, 228, 206, 0.10)";
                ctx.fillRect(x, y, 38, 38);
            }
        }
    }

    // 2. CLASIFICADOS SHELF — MINIJEFES & JEFES (Crimson & Gold Obsidian Strip)
    fillBevelRect(ctx, -396, -284, 792, 112, 8, "rgba(58, 20, 30, 0.56)", "rgba(255, 104, 124, 0.58)", 2.2);

    // 3. WEST GALLERY — ZONA 2: EL GRAN TEATRO (Deep Velvet Carpet & Gilded Trim)
    fillBevelRect(ctx, -708, -292, 238, 566, 6, "#2c141d", "rgba(229, 193, 88, 0.55)", 2.2);
    ctx.strokeStyle = "rgba(245, 150, 184, 0.25)"; ctx.lineWidth = 1;
    ctx.strokeRect(-698, -282, 218, 546);

    // 4. EAST GALLERY — ZONA 3: LA REALIDAD (Brushed Steel & Cyan LED Grid)
    fillBevelRect(ctx, 470, -200, 238, 390, 6, "#121b26", "rgba(110, 231, 255, 0.54)", 2.2);
    ctx.fillStyle = "rgba(110, 231, 255, 0.08)";
    for (let ly = -168; ly <= 168; ly += 48) ctx.fillRect(481, ly, 216, 2);

    // 5. CENTRAL HOLOGRAPHIC STAGE & DUEL RING + Hazard Strips
    const inDuel = Boolean(state.bestiary?.duelEnemy);
    ctx.fillStyle = "#1c2130";
    ctx.beginPath(); ctx.arc(0, 20, 146, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = inDuel
        ? `rgba(255, 92, 114, ${(0.58 + Math.sin(nowSec * 6.5) * 0.28).toFixed(2)})`
        : "rgba(110, 231, 255, 0.45)";
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(0, 20, 146, 0, Math.PI * 2); ctx.stroke();

    ctx.fillStyle = "#101622";
    ctx.beginPath(); ctx.arc(0, 20, 56, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = `rgba(110, 231, 255, ${(0.35 + cPulse * 0.4).toFixed(2)})`;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 20, 56, 0, Math.PI * 2); ctx.stroke();
    ctx.save();
    ctx.translate(0, 20);
    ctx.rotate(nowSec * 0.55);
    ctx.strokeStyle = "rgba(229, 193, 88, 0.42)";
    ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.arc(0, 0, 42, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    // 6. TRAINING ZONE (SAN-TIER 67) w/ Caution Stripes
    fillBevelRect(ctx, -334, 88, 178, 148, 12, "#24221d", "rgba(229, 193, 88, 0.42)", 1.8);
    drawHazardStripeBar(ctx, -330, 92, 170, 9);
    drawHazardStripeBar(ctx, -330, 224, 170, 9);

    // Rich Props, Storytelling Clutter & Easter-Egg References
    drawTrainingPropsAndReferences(ctx, nowSec);

    // Crisp Wing Labels painted cleanly onto floor
    ctx.font = "bold 12px monospace"; ctx.textAlign = "center";
    ctx.fillStyle = "rgba(229, 193, 88, 0.85)";
    ctx.fillText("ZONA 1 · EL TABLERO", 0, -408);
    ctx.fillStyle = "rgba(255, 130, 146, 0.86)";
    ctx.fillText("CLASIFICADOS · MINIJEFES Y JEFES", 0, -264);
    ctx.fillStyle = "rgba(245, 150, 184, 0.82)";
    ctx.fillText("ZONA 2 · TEATRO", -589, -270);
    ctx.fillStyle = "rgba(156, 230, 242, 0.86)";
    ctx.fillText("ZONA 3 · LA REALIDAD", 589, -179);

    ctx.font = "bold 11px monospace";
    ctx.fillStyle = "rgba(156, 230, 242, 0.82)";
    ctx.fillText("↓ ARMERÍA", 0, 366);

    // Outer reinforced museum bulkhead trim
    ctx.strokeStyle = "#4d5568"; ctx.lineWidth = 4;
    ctx.strokeRect(-arenaW + 4, -arenaH + 4, arenaW * 2 - 8, arenaH * 2 - 8);
    ctx.strokeStyle = "rgba(229, 193, 88, 0.35)"; ctx.lineWidth = 1.2;
    ctx.strokeRect(-arenaW + 10, -arenaH + 10, arenaW * 2 - 20, arenaH * 2 - 20);
}
