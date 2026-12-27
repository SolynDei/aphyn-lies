// Bespoke Refugio-Quality Cozy Pixel-Art Interiors for Semi-Open Dungeon Rooms
// Renders Shop Boutique, Saphyniel's Salon, Broken Subterranean Greenhouse, Monolith Arena,
// Rest Quarters (Lore Zone 1), Server Archive (Lore Zone 2), and Treasure Vault — viewport-culled!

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
    ctx.fillStyle = "rgba(0, 0, 0, 0.34)";
    ctx.fillRect(x + 3, y + 4, w, h);
    ctx.fillStyle = "#cfc7b2";
    for (let fy = y + 6; fy <= y + h - 8; fy += 7) {
        ctx.fillRect(x - 6, fy, 6, 3);
        ctx.fillRect(x + w, fy, 6, 3);
    }
    fillBevelRect(ctx, x, y, w, h, 8, mainCol, borderCol, 2.2);
    fillBevelRect(ctx, x + 10, y + 10, w - 20, h - 20, 5, null, accentCol, 1.3);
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

function drawWarmWoodFloor(ctx, hw, hh, baseA = "#2d221c", baseB = "#342821") {
    ctx.fillStyle = baseA;
    ctx.fillRect(-hw + 8, -hh + 8, (hw - 8) * 2, (hh - 8) * 2);
    const plankH = 22;
    for (let y = -hh + 12, row = 0; y < hh - 16; y += plankH, row++) {
        ctx.fillStyle = (row % 2 === 0) ? baseA : baseB;
        ctx.fillRect(-hw + 12, y, (hw - 12) * 2, plankH - 1);
        ctx.fillStyle = "rgba(12, 9, 8, 0.36)";
        ctx.fillRect(-hw + 12, y + plankH - 1, (hw - 12) * 2, 1.4);
        const offset = (row % 3) * 54;
        for (let sx = -hw + 52 + offset; sx < hw - 24; sx += 116) {
            ctx.fillRect(sx, y, 1.5, plankH - 1);
            ctx.fillStyle = "rgba(220, 200, 170, 0.14)";
            ctx.fillRect(sx - 5, y + 4, 2, 2);
            ctx.fillRect(sx + 3, y + plankH - 7, 2, 2);
            ctx.fillStyle = "rgba(12, 9, 8, 0.36)";
        }
    }
    ctx.strokeStyle = "rgba(216, 180, 88, 0.36)";
    ctx.lineWidth = 2;
    ctx.strokeRect(-hw + 14, -hh + 14, (hw - 14) * 2, (hh - 14) * 2);
}

function drawWarmGlow(ctx, x, y, r, rgba0 = "rgba(255, 224, 152, 0.24)") {
    const grad = ctx.createRadialGradient(x, y, 4, x, y, r);
    grad.addColorStop(0, rgba0);
    grad.addColorStop(1, "rgba(255, 224, 152, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}

// 1. COZY UNIDAD-M3R BOUTIQUE SHOP
function drawShopInterior(ctx, rm, nowSec) {
    const hw = rm.halfW, hh = rm.halfH;
    drawWarmWoodFloor(ctx, hw, hh, "#2c211b", "#332720");

    // Soft cozy hanging lantern pools
    drawWarmGlow(ctx, 0, -34, 145, "rgba(255, 222, 150, 0.22)");
    drawWarmGlow(ctx, -148, 35, 110, "rgba(255, 212, 138, 0.16)");
    drawWarmGlow(ctx, 148, 35, 110, "rgba(156, 230, 242, 0.14)");

    // Center plush welcome rug in front of the merchant counter
    drawWovenRug(ctx, -118, -14, 236, 134, "#472c34", "#d8b458", "rgba(244, 236, 218, 0.26)");

    // North-west & North-east wooden merchandise shelves stocked with glowing vials & relics
    const drawMerchShelf = (sx, sy, sw) => {
        ctx.fillStyle = "rgba(0,0,0,0.4)";
        ctx.fillRect(sx + 3, sy + 4, sw, 30);
        fillBevelRect(ctx, sx, sy, sw, 30, 4, "#4b3326", "#140e0b", 2);
        ctx.fillStyle = "#684836";
        ctx.fillRect(sx + 3, sy + 3, sw - 6, 5);
        ctx.fillStyle = "#261913";
        ctx.fillRect(sx + 5, sy + 10, sw - 10, 15);
        const items = ["#6ee7ff", "#e5c158", "#f5a9c4", "#98dbab", "#dcd6c2", "#ff7a6b"];
        for (let ix = sx + 10, k = 0; ix < sx + sw - 14; ix += 14, k++) {
            ctx.fillStyle = items[k % items.length];
            ctx.fillRect(ix, sy + 13 + (k % 2) * 2, 7, 10 - (k % 2) * 2);
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(ix + 1.5, sy + 14 + (k % 2) * 2, 2, 3);
        }
    };
    drawMerchShelf(-210, -166, 116);
    drawMerchShelf(94, -166, 116);

    // Back-wall warm glowing marquee awning & string lights
    fillBevelRect(ctx, -84, -168, 168, 28, 5, "#1d1a22", "#d8b458", 1.8);
    ctx.fillStyle = "rgba(229, 193, 88, 0.16)";
    ctx.fillRect(-76, -162, 152, 16);
    for (let lx = -66; lx <= 66; lx += 22) {
        const tw = 0.65 + Math.sin(nowSec * 3.2 + lx) * 0.25;
        ctx.fillStyle = `rgba(255, 232, 168, ${tw.toFixed(2)})`;
        ctx.beginPath(); ctx.arc(lx, -142, 3.2, 0, Math.PI * 2); ctx.fill();
    }

    // Handcrafted L-shaped Wooden & Brass Boutique Counter surrounding UNIDAD-M3R at (0, -44)
    ctx.fillStyle = "rgba(0,0,0,0.42)";
    ctx.fillRect(-94, -74, 192, 62);
    fillBevelRect(ctx, -96, -78, 192, 58, 7, "#4d3426", "#140e0b", 2.2);
    // Warm cream marble countertop surface
    fillBevelRect(ctx, -88, -72, 176, 44, 4, "#6e5c52", "#261d18", 1.4);
    // Twin illuminated glass display cases inlaid on counter wings
    for (const dx of [-76, 36]) {
        fillBevelRect(ctx, dx, -66, 40, 26, 3, "#1a2530", "#9ce6f2", 1.3);
        ctx.fillStyle = dx < 0 ? "#e5c158" : "#f5a9c4";
        ctx.fillRect(dx + 14, -57, 12, 9);
        ctx.fillStyle = "rgba(255,255,255,0.28)";
        ctx.fillRect(dx + 4, -63, 14, 3);
    }

    // West cozy visitor nook (cushioned velvet bench + potted lunar plant — Saphy's hangout spot!)
    fillBevelRect(ctx, -214, -42, 32, 96, 6, "#4d3428", "#16100d", 1.8);
    fillBevelRect(ctx, -208, -34, 18, 36, 4, "#745463", "#24181e", 1.2);
    fillBevelRect(ctx, -208, 8, 18, 36, 4, "#745463", "#24181e", 1.2);
    ctx.fillStyle = "#e8dfcc";
    ctx.fillRect(-203, -24, 8, 12);
    drawPottedPlant(ctx, -200, 122, "#e5c158");

    // East merchant supply crates, barrel of goods & warm floor lantern
    fillBevelRect(ctx, 168, -36, 42, 34, 4, "#593e2b", "#17100c", 1.8);
    ctx.strokeStyle = "#8a6649"; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(172, -32); ctx.lineTo(206, -6); ctx.stroke();
    fillBevelRect(ctx, 174, 8, 34, 30, 4, "#4b3424", "#17100c", 1.8);
    drawPottedPlant(ctx, 198, 122, "#9ce6f2");
}

// 2. SAPHYNIEL'S PRIVATE COZY SALON
function drawSaphyRoomInterior(ctx, rm, nowSec) {
    const hw = rm.halfW, hh = rm.halfH;
    // Deep velvet-slate tiled sanctuary floor
    ctx.fillStyle = "#1b1724";
    ctx.fillRect(-hw + 8, -hh + 8, (hw - 8) * 2, (hh - 8) * 2);
    const ts = 48;
    for (let ty = -hh + 16; ty < hh - 16; ty += ts) {
        for (let tx = -hw + 16; tx < hw - 16; tx += ts) {
            if ((((tx + hw) / ts | 0) + ((ty + hh) / ts | 0)) & 1) {
                ctx.fillStyle = "#211c2c";
                ctx.fillRect(tx, ty, ts, ts);
            }
            ctx.fillStyle = "rgba(229, 193, 88, 0.16)";
            ctx.fillRect(tx - 1, ty - 1, 2, 2);
        }
    }
    ctx.strokeStyle = "rgba(245, 169, 196, 0.34)";
    ctx.lineWidth = 2;
    ctx.strokeRect(-hw + 16, -hh + 16, (hw - 16) * 2, (hh - 16) * 2);

    // Subtle decorative silver chains draped across the upper corners
    ctx.strokeStyle = "rgba(210, 212, 224, 0.28)";
    ctx.lineWidth = 2.2;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(-hw + 22, -hh + 88); ctx.quadraticCurveTo(-150, -108, -110, -hh + 22);
    ctx.moveTo(hw - 22, -hh + 88);  ctx.quadraticCurveTo(150, -108, 110, -hh + 22);
    ctx.stroke();
    ctx.setLineDash([]);

    // Plush octagonal central sanctuary rug
    drawWovenRug(ctx, -138, -74, 276, 174, "#3b2333", "#e5c158", "rgba(245, 169, 196, 0.32)");

    // Ornate north archive bookshelves flanking a moonlit crest
    drawBookshelf(ctx, -200, -166, 108, 28);
    drawBookshelf(ctx, 92, -166, 108, 28);

    // Twin warm lunar candelabras casting golden-rose light
    for (const cx of [-114, 114]) {
        const flick = 0.22 + Math.sin(nowSec * 5 + cx) * 0.05;
        drawWarmGlow(ctx, cx, -110, 96, `rgba(255, 222, 165, ${flick.toFixed(2)})`);
        ctx.fillStyle = "#c9a461";
        ctx.strokeStyle = "#141016"; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(cx, -110, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#fff4d2";
        ctx.beginPath(); ctx.arc(cx, -110, 4, 0, Math.PI * 2); ctx.fill();
    }

    // Cozy cushioned chaise lounge on the west side
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.fillRect(-194, -36, 42, 92);
    fillBevelRect(ctx, -196, -40, 40, 90, 7, "#5e3d52", "#1a1118", 2);
    fillBevelRect(ctx, -186, -30, 24, 70, 5, "#7b536c", "#2b1c26", 1.3);
    fillBevelRect(ctx, -182, -24, 14, 16, 4, "#f0e8d8", "#7d6f62", 1.2); // ivory pillow

    // Carved round oak tea table in front of Saphy with teapot, teacup & fresh Lunar Flower vase!
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.beginPath(); ctx.ellipse(2, 48, 44, 28, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#523728";
    ctx.strokeStyle = "#18100c"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 44, 42, 26, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#d8b458"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(0, 44, 34, 20, 0, 0, Math.PI * 2); ctx.stroke();
    // Porcelain teapot, teacup & glowing Lunar Flower centerpiece
    ctx.fillStyle = "#f4f0e6"; ctx.strokeStyle = "#26211e"; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.arc(-14, 42, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(16, 48, 3.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#9ce6f2";
    ctx.beginPath(); ctx.arc(2, 40, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0.5, 38.5, 3, 3);

    // Potted lunar blossoms in lower corners
    drawPottedPlant(ctx, -196, 124, "#9ce6f2");
    drawPottedPlant(ctx, 196, 124, "#f5a9c4");
}

// 3. BROKEN SUBTERRANEAN GREENHOUSE (Small, Ruined & Overgrown!)
function drawBrokenGreenhouseInterior(ctx, rm, nowSec) {
    const hw = rm.halfW, hh = rm.halfH;
    // Damp dark botanical moss & subterranean earth
    ctx.fillStyle = "#131c18";
    ctx.fillRect(-hw + 8, -hh + 8, (hw - 8) * 2, (hh - 8) * 2);

    // Organic damp soil patches + wild moss tufts
    for (let i = 0; i < 42; i++) {
        const gx = -hw + 36 + ((i * 89 + 17) % (hw * 2 - 72));
        const gy = -hh + 36 + ((i * 53 + 29) % (hh * 2 - 72));
        ctx.fillStyle = (i % 3 === 0) ? "#1f3529" : "#182920";
        ctx.fillRect(gx, gy, 8, 4);
        ctx.fillRect(gx + 2, gy - 2, 3, 5);
        if (i % 7 === 0) {
            ctx.fillStyle = (i % 14 === 0) ? "#9ce6f2" : "#98dbab";
            ctx.fillRect(gx + 3, gy - 1, 2.5, 2.5);
        }
    }

    // Broken circular dome iron foundation ring (half-collapsed!)
    ctx.strokeStyle = "#3c4a52";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 168, -Math.PI * 0.85, -Math.PI * 0.12);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 168, Math.PI * 0.14, Math.PI * 0.78);
    ctx.stroke();

    // Jagged cracked skylight ribs & pale moonlight shaft pouring into the center!
    const moon = ctx.createRadialGradient(-10, -14, 10, 0, 0, 155);
    moon.addColorStop(0, "rgba(156, 230, 242, 0.20)");
    moon.addColorStop(0.55, "rgba(130, 215, 190, 0.08)");
    moon.addColorStop(1, "rgba(156, 230, 242, 0)");
    ctx.fillStyle = moon;
    ctx.beginPath(); ctx.arc(0, 0, 155, 0, Math.PI * 2); ctx.fill();

    // Broken dry irrigation trough with a small shimmering puddle
    fillBevelRect(ctx, -162, -112, 324, 14, 4, "#1b2326", "#39484f", 1.3);
    ctx.fillStyle = "#132d36";
    ctx.fillRect(-130, -110, 108, 10);
    ctx.fillStyle = "rgba(156, 230, 242, 0.35)";
    ctx.fillRect(-118 + Math.sin(nowSec * 2) * 8, -106, 28, 2.5);

    // Creeping roots & bioluminescent vines breaking in from corners
    ctx.strokeStyle = "#2d523e";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-220, -140); ctx.quadraticCurveTo(-150, -90, -124, -46);
    ctx.moveTo(215, -130);  ctx.quadraticCurveTo(148, -68, 118, -12);
    ctx.moveTo(-210, 138);  ctx.quadraticCurveTo(-132, 92, -88, 66);
    ctx.moveTo(205, 142);   ctx.quadraticCurveTo(136, 98, 96, 54);
    ctx.stroke();

    // Shattered glass pane shards glinting on the damp soil
    const shards = [[-136, -68, 0.4], [-42, -96, -0.5], [76, -84, 0.8], [142, -26, -0.3], [-128, 76, 0.6], [42, 92, -0.7], [-16, 42, 0.2]];
    for (const [sx, sy, rot] of shards) {
        ctx.save();
        ctx.translate(sx, sy); ctx.rotate(rot);
        ctx.fillStyle = "rgba(168, 232, 245, 0.30)";
        ctx.strokeStyle = "rgba(220, 246, 255, 0.52)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-8, -3); ctx.lineTo(9, -5); ctx.lineTo(5, 6); ctx.lineTo(-6, 4);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
    }

    // Overturned cracked terracotta pot & broken wooden planter slats
    ctx.save();
    ctx.translate(154, -92); ctx.rotate(0.65);
    fillBevelRect(ctx, -14, -10, 28, 20, 4, "#6e4633", "#1a110c", 1.6);
    ctx.fillStyle = "#2b1d16"; ctx.fillRect(10, -7, 10, 14);
    ctx.restore();

    // Weathered stepping stones curving through the ruins
    const stones = [[-170, 0], [-126, 22], [-44, 18], [0, 0], [44, -14], [128, -22], [170, 0]];
    for (const [sx, sy] of stones) {
        ctx.fillStyle = "#31383c";
        ctx.strokeStyle = "#161b1e"; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.ellipse(sx, sy, 15, 10, 0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
}

// 4. CHALLENGE MONOLITH ARENA (Grand Ritual Floor Inlay)
function drawMonolithArenaFloor(ctx, rm, nowSec) {
    const st = rm.monolithState || "idle";
    const pulse = 0.55 + Math.sin(nowSec * (st === "active" ? 7.5 : 2.8)) * 0.35;
    const ringCol = st === "active"
        ? `rgba(255, 56, 76, ${(0.55 + pulse * 0.35).toFixed(2)})`
        : (st === "cleared" ? "rgba(110, 231, 255, 0.45)" : `rgba(217, 70, 239, ${(0.38 + pulse * 0.28).toFixed(2)})`);
    const fillTint = st === "active"
        ? "rgba(255, 42, 68, 0.10)"
        : (st === "cleared" ? "rgba(110, 231, 255, 0.06)" : "rgba(217, 70, 239, 0.08)");

    // Sunken obsidian circular sanctuary inlay
    ctx.fillStyle = "rgba(14, 15, 24, 0.58)";
    ctx.beginPath(); ctx.arc(0, 0, 218, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = fillTint;
    ctx.beginPath(); ctx.arc(0, 0, 212, 0, Math.PI * 2); ctx.fill();

    // Outer & inner geometric ritual rings
    ctx.strokeStyle = ringCol;
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(0, 0, 214, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(0, 0, 146, 0, Math.PI * 2); ctx.stroke();

    // 8 radial rune conduits connecting central dais to outer ring
    for (let k = 0; k < 8; k++) {
        const a = (Math.PI * 2 * k) / 8;
        ctx.strokeStyle = ringCol;
        ctx.lineWidth = (k % 2 === 0) ? 2.2 : 1.2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 66, Math.sin(a) * 66);
        ctx.lineTo(Math.cos(a) * 212, Math.sin(a) * 212);
        ctx.stroke();

        // Small rune diamond at radius 178
        ctx.fillStyle = st === "active" ? "#ff5c70" : (st === "cleared" ? "#9ce6f2" : "#e5c158");
        ctx.fillRect(Math.cos(a) * 178 - 3.5, Math.sin(a) * 178 - 3.5, 7, 7);
    }

    // Stepped octagonal central dais under the Monolith
    const drawOct = (r, fill, stroke, lw = 2) => {
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
            const a = (Math.PI * 2 * k) / 8 + Math.PI / 8;
            const px = Math.cos(a) * r, py = Math.sin(a) * r;
            if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        if (fill) { ctx.fillStyle = fill; ctx.fill(); }
        if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
    };
    drawOct(68, "#1e202e", "#d8b458", 2.2);
    drawOct(46, "#141621", ringCol, 1.8);
}

// 5. LORE ZONE 1: HABITACIÓN DE DESCANSO (Cozy Crew Quarters — Pure Pixel-Art Design, No Lore Text Yet!)
function drawLoreRestInterior(ctx, rm) {
    const hw = rm.halfW, hh = rm.halfH;
    drawWarmWoodFloor(ctx, hw, hh, "#32261e", "#3a2c23");

    drawWarmGlow(ctx, -142, -96, 110, "rgba(255, 220, 145, 0.24)");
    drawWarmGlow(ctx, 20, 10, 130, "rgba(255, 224, 158, 0.16)");

    // West side: Two handcrafted wooden crew beds with pillows & quilted blankets!
    const drawBed = (bx, by, blanketCol) => {
        ctx.fillStyle = "rgba(0,0,0,0.4)";
        ctx.fillRect(bx + 3, by + 4, 68, 94);
        fillBevelRect(ctx, bx, by, 66, 92, 5, "#4d3427", "#16100d", 2);
        ctx.fillStyle = "#634433"; ctx.fillRect(bx + 2, by + 2, 62, 10);
        fillBevelRect(ctx, bx + 5, by + 14, 56, 73, 4, "#dfd8c8", null);
        fillBevelRect(ctx, bx + 11, by + 18, 44, 16, 4, "#f4f0e6", "#9e9585", 1.2);
        fillBevelRect(ctx, bx + 5, by + 39, 56, 48, 4, blanketCol, "#1a1f29", 1.4);
        ctx.fillStyle = "#c9a87c"; ctx.fillRect(bx + 6, by + 37, 54, 6);
    };
    drawBed(-214, -148, "#3d4c63");
    drawBed(-214, 48, "#6e3e46");

    // Bedside nightstand & warm lamp between the two beds
    fillBevelRect(ctx, -208, -32, 34, 34, 4, "#4d3427", "#16100d", 1.8);
    ctx.fillStyle = "#ffe29a";
    ctx.beginPath(); ctx.arc(-191, -15, 6.5, 0, Math.PI * 2); ctx.fill();

    // Center lounge: Woven burgundy-cream rug + Plush Sofa + Carved Oval Coffee Table!
    drawWovenRug(ctx, -98, -76, 214, 152, "#452d33", "#d6b37c", "rgba(244, 236, 218, 0.25)");

    // Plush cushioned sofa facing south on north edge of rug
    ctx.fillStyle = "rgba(0,0,0,0.38)";
    ctx.fillRect(-58, -66, 120, 36);
    fillBevelRect(ctx, -60, -70, 116, 14, 5, "#543e47", "#1c1317", 1.8);
    for (let k = -1; k <= 1; k++) {
        fillBevelRect(ctx, k * 34 - 16, -58, 32, 24, 5, "#6e5560", "#22181d", 1.5);
    }
    fillBevelRect(ctx, -64, -66, 12, 34, 4, "#5c454f", "#1c1317", 1.6);
    fillBevelRect(ctx, 50, -66, 12, 34, 4, "#5c454f", "#1c1317", 1.6);
    fillBevelRect(ctx, -46, -54, 13, 13, 3, "#dfd5c0", "#4a3d35", 1.2); // cream cushion

    // Oval carved oak coffee table with porcelain mugs & closed notebook
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.beginPath(); ctx.ellipse(4, 18, 44, 25, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#573b2a"; ctx.strokeStyle = "#1a110c"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(2, 14, 42, 23, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#dfd6c3"; ctx.fillRect(-16, 6, 16, 13); // notebook
    ctx.fillStyle = "#f4f0e6";
    ctx.beginPath(); ctx.arc(16, 12, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(24, 20, 3.5, 0, Math.PI * 2); ctx.fill();

    // North wooden bookshelf + East kitchenette counter & barstools
    drawBookshelf(ctx, -60, -166, 118, 28);
    fillBevelRect(ctx, 162, -112, 46, 132, 5, "#4f3729", "#17100c", 2);
    fillBevelRect(ctx, 168, -106, 34, 120, 3, "#786f66", null);
    fillBevelRect(ctx, 174, -96, 22, 32, 3, "#363c48", "#181b22", 1.3); // sink
    fillBevelRect(ctx, 174, -46, 22, 22, 3, "#232630", "#dcd6c2", 1.3); // coffee brewer
    for (const by of [-68, 2]) {
        ctx.fillStyle = "#6e4e3a"; ctx.strokeStyle = "#1a110c"; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(146, by, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    drawPottedPlant(ctx, 188, 124, "#98dbab");
}

// 6. LORE ZONE 2: SALA DE SERVIDORES (Magnetic Tape Archive — Pure Pixel-Art Design, No Lore Text Yet!)
function drawLoreServersInterior(ctx, rm, nowSec) {
    const hw = rm.halfW, hh = rm.halfH;
    // Cool raised technical server-room floor
    ctx.fillStyle = "#161a24";
    ctx.fillRect(-hw + 8, -hh + 8, (hw - 8) * 2, (hh - 8) * 2);
    const ts = 48;
    for (let ty = -hh + 16; ty < hh - 16; ty += ts) {
        for (let tx = -hw + 16; tx < hw - 16; tx += ts) {
            if ((((tx + hw) / ts | 0) + ((ty + hh) / ts | 0)) & 1) {
                ctx.fillStyle = "#1b202d";
                ctx.fillRect(tx, ty, ts, ts);
            }
        }
    }
    ctx.strokeStyle = "rgba(125, 168, 224, 0.14)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = -hw + 16; x <= hw - 16; x += ts) { ctx.moveTo(x, -hh + 16); ctx.lineTo(x, hh - 16); }
    for (let y = -hh + 16; y <= hh - 16; y += ts) { ctx.moveTo(-hw + 16, y); ctx.lineTo(hw - 16, y); }
    ctx.stroke();

    // Recessed glass floor cable conduits leading from server banks into central console
    ctx.strokeStyle = "#0e1118"; ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(-165, -96); ctx.lineTo(-165, 0); ctx.lineTo(0, 0);
    ctx.moveTo(165, -96);  ctx.lineTo(165, 0);  ctx.lineTo(0, 0);
    ctx.moveTo(-165, 96);  ctx.lineTo(-165, 0);
    ctx.moveTo(165, 96);   ctx.lineTo(165, 0);
    ctx.stroke();
    ctx.strokeStyle = "rgba(110, 231, 255, 0.36)"; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-165, -96); ctx.lineTo(-165, 0); ctx.lineTo(0, 0);
    ctx.moveTo(165, -96);  ctx.lineTo(165, 0);  ctx.lineTo(0, 0);
    ctx.stroke();
    ctx.strokeStyle = "rgba(229, 193, 88, 0.28)"; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-165, 96); ctx.lineTo(-165, 0);
    ctx.moveTo(165, 96);  ctx.lineTo(165, 0);
    ctx.stroke();

    // Helper: Magnetic Tape Mainframe Rack (matching Refugio Monitoring!)
    const drawRack = (rx, ry, seed) => {
        ctx.fillStyle = "rgba(0,0,0,0.45)";
        ctx.fillRect(rx + 3, ry + 4, 46, 56);
        fillBevelRect(ctx, rx, ry, 46, 56, 4, "#252b39", "#0e1017", 2);
        ctx.fillStyle = "#363e52"; ctx.fillRect(rx + 3, ry + 3, 40, 6);
        for (const tx of [rx + 13, rx + 33]) {
            ctx.fillStyle = "#12151e";
            ctx.beginPath(); ctx.arc(tx, ry + 21, 7, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = "#9aa4bc"; ctx.lineWidth = 1.2;
            const spin = nowSec * 1.4 + seed;
            ctx.beginPath();
            ctx.moveTo(tx - Math.cos(spin) * 4.5, ry + 21 - Math.sin(spin) * 4.5);
            ctx.lineTo(tx + Math.cos(spin) * 4.5, ry + 21 + Math.sin(spin) * 4.5);
            ctx.stroke();
        }
        ctx.fillStyle = "#141720"; ctx.fillRect(rx + 6, ry + 34, 34, 15);
        for (let lx = 0; lx < 4; lx++) {
            const on = ((Math.floor(nowSec * 3.2) + lx + seed) % 3) !== 0;
            ctx.fillStyle = on ? (lx === 3 ? "#e5c158" : "#6ee7ff") : "#283442";
            ctx.fillRect(rx + 8 + lx * 8, ry + 38, 5, 3);
            ctx.fillRect(rx + 8 + lx * 8, ry + 43, 5, 3);
        }
    };

    // 6 Server Racks arranged in neat north & south corridors (clear of N/S/E/W doorway axes!)
    drawRack(-206, -158, 1);
    drawRack(-148, -158, 2);
    drawRack(102, -158, 3);
    drawRack(160, -158, 4);
    drawRack(-206, 98, 5);
    drawRack(160, 98, 6);

    // Central illuminated Breach Terminal dais + hazard perimeter border
    ctx.strokeStyle = "rgba(110, 231, 255, 0.34)"; ctx.lineWidth = 2;
    ctx.strokeRect(-68, -52, 136, 86);
    for (let sx = -64; sx < 64; sx += 16) {
        ctx.fillStyle = (Math.floor((sx + 64) / 16) & 1) ? "rgba(229, 193, 88, 0.55)" : "#141822";
        ctx.fillRect(sx, 34, 12, 4);
    }
    const pulseG = 0.16 + Math.sin(nowSec * 3.0) * 0.06;
    drawWarmGlow(ctx, 0, -14, 112, `rgba(110, 231, 255, ${pulseG.toFixed(2)})`);
    // Operator chair & desk shadow beneath the interactive server_terminal station!
    ctx.fillStyle = "rgba(0,0,0,0.40)";
    ctx.beginPath(); ctx.ellipse(2, 26, 20, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#2c3344"; ctx.strokeStyle = "#10131c"; ctx.lineWidth = 1.6;
    ctx.fillRect(-44, -2, 88, 12); ctx.strokeRect(-44, -2, 88, 12);
    // Subtle corner warning beacons
    for (const [bx, by] of [[-216, -166], [216, -166], [-216, 166], [216, 166]]) {
        ctx.fillStyle = Math.floor(nowSec * 2 + bx) % 2 === 0 ? "#6ee7ff" : "#2e5468";
        ctx.fillRect(bx - 3, by - 3, 6, 6);
    }
}

// 7. TREASURE CHAMBER (Inlaid Velvet Pedestal Carpet & Corner Braziers)
function drawTreasureInterior(ctx, rm, nowSec) {
    drawWovenRug(ctx, -112, -88, 224, 176, "#2d2432", "#e5c158", "rgba(229, 193, 88, 0.34)");
    drawWarmGlow(ctx, 0, 0, 120, "rgba(229, 193, 88, 0.18)");
    for (const [bx, by] of [[-144, -104], [144, -104], [-144, 104], [144, 104]]) {
        const fl = 0.20 + Math.sin(nowSec * 5.2 + bx + by) * 0.06;
        drawWarmGlow(ctx, bx, by, 54, `rgba(255, 210, 120, ${fl.toFixed(2)})`);
        ctx.fillStyle = "#2b2a34"; ctx.strokeStyle = "#d8b458"; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(bx, by, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#ffe596";
        ctx.beginPath(); ctx.arc(bx, by, 4, 0, Math.PI * 2); ctx.fill();
    }
}

export function drawDungeonRoomInteriors(ctx, dungeon, cam, nowSec) {
    if (!dungeon?.rooms) return;
    const padX = 760, padY = 480;

    for (const rm of dungeon.rooms) {
        if (rm.type === "combat" || rm.type === "miniboss" || rm.type === "start" || rm.type === "stairs") continue;
        if (cam && (Math.abs(rm.cx - cam.x) > rm.halfW + padX || Math.abs(rm.cy - cam.y) > rm.halfH + padY)) continue;

        ctx.save();
        ctx.translate(rm.cx, rm.cy);
        if (rm.type === "shop") drawShopInterior(ctx, rm, nowSec);
        else if (rm.type === "saphy_room") drawSaphyRoomInterior(ctx, rm, nowSec);
        else if (rm.type === "greenhouse") drawBrokenGreenhouseInterior(ctx, rm, nowSec);
        else if (rm.type === "monolith") drawMonolithArenaFloor(ctx, rm, nowSec);
        else if (rm.type === "lore_rest") drawLoreRestInterior(ctx, rm, nowSec);
        else if (rm.type === "lore_servers") drawLoreServersInterior(ctx, rm, nowSec);
        else if (rm.type === "treasure") drawTreasureInterior(ctx, rm, nowSec);
        ctx.restore();
    }
}
