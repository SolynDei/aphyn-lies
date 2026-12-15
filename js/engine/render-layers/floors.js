// Arena Floor Render Layer (Flat-2D Floor 1 Chessboard, Refugio, Lunar Invernadero, Pasillo, Minigame & Bunker)

export function drawArenaFloor(ctx, state, nowSec) {
    const { arenaW, arenaH, arenaMode, minigame } = state;

    if (arenaMode === "vault") {
        // Cold, silent Bóveda de Chasis (Prologue Stage 1)
        ctx.fillStyle = "#0b0d13";
        ctx.fillRect(-arenaW, -arenaH, arenaW * 2, arenaH * 2);

        const step = 52;
        ctx.strokeStyle = "rgba(156, 200, 224, 0.065)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        for (let x = -arenaW; x <= arenaW; x += step) { ctx.moveTo(x, -arenaH); ctx.lineTo(x, arenaH); }
        for (let y = -arenaH; y <= arenaH; y += step) { ctx.moveTo(-arenaW, y); ctx.lineTo(arenaW, y); }
        ctx.stroke();

        // Central cold steel walkway leading north
        ctx.fillStyle = "#12151e";
        ctx.fillRect(-94, -arenaH + 14, 188, arenaH * 2 - 28);
        ctx.strokeStyle = "rgba(156, 230, 242, 0.22)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-94, -arenaH + 14); ctx.lineTo(-94, arenaH - 14);
        ctx.moveTo(94, -arenaH + 14); ctx.lineTo(94, arenaH - 14);
        ctx.stroke();

        // Storage bays along left & right walls for dormant chassis
        ctx.fillStyle = "#0e1018";
        ctx.strokeStyle = "rgba(140, 146, 164, 0.24)";
        ctx.lineWidth = 1.5;
        for (const sx of [-340, 340]) {
            for (const sy of [-175, -35, 120]) {
                ctx.fillRect(sx - 44, sy - 34, 88, 68);
                ctx.strokeRect(sx - 44, sy - 34, 88, 68);
            }
        }
        return;
    }

    if (arenaMode === "chess") {
        // FLOOR 1 OVERHAUL (100% FLAT 2D): Stone-grey & Slate Marble Tiles + Veins + Gold Borders
        // Viewport-culled so only visible chessboard tiles render (cuts 5,120 -> ~210 tiles/frame!)
        const tileSz = 64;
        let minX = -arenaW, maxX = arenaW, minY = -arenaH, maxY = arenaH;
        if (state.scrollCamera && state.cam) {
            const padX = 720, padY = 440;
            minX = Math.max(-arenaW, state.cam.x - padX);
            maxX = Math.min(arenaW, state.cam.x + padX);
            minY = Math.max(-arenaH, state.cam.y - padY);
            maxY = Math.min(arenaH, state.cam.y + padY);
        }
        const startC = Math.floor(minX / tileSz);
        const endC = Math.ceil(maxX / tileSz);
        const startR = Math.floor(minY / tileSz);
        const endR = Math.ceil(maxY / tileSz);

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
        // COZY PIXEL-ART UNIFIED LUNAR BASE REFUGIO
        // Architectural rooms, handcrafted pixel-art furniture (sofas, oval tea table, bed, bookshelves, curved desk, garden stones)
        // and STRICT spatial coherence: EARTH is ONLY visible from the NE Lunar Greenhouse panoramic conservatory!
        const pwrLevel = typeof state.refugioPower === "number" ? state.refugioPower : 2;
        const powered = pwrLevel > 0;

        ctx.fillStyle = "#080a0f";
        ctx.fillRect(-arenaW, -arenaH, arenaW * 2, arenaH * 2);

        // Helper: Pixel-art beveled polygon fill + stroke (zero boxy sharp rectangles!)
        const fillBevelRect = (x, y, w, h, b, fillCol, strokeCol = null, lw = 1.6) => {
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
        };

        // Helper: Woven pixel-art rug with fringes, double border & diamond center motif
        const drawWovenRug = (x, y, w, h, mainCol, borderCol, accentCol) => {
            ctx.fillStyle = "rgba(0, 0, 0, 0.32)";
            ctx.fillRect(x + 3, y + 4, w, h);
            // Left & right woven ivory fringes
            ctx.fillStyle = "#cfc7b2";
            for (let fy = y + 6; fy <= y + h - 8; fy += 7) {
                ctx.fillRect(x - 6, fy, 6, 3);
                ctx.fillRect(x + w, fy, 6, 3);
            }
            fillBevelRect(x, y, w, h, 8, mainCol, borderCol, 2.2);
            fillBevelRect(x + 10, y + 10, w - 20, h - 20, 5, null, accentCol, 1.4);
            // Corner woven diamonds
            ctx.fillStyle = borderCol;
            for (const [cx, cy] of [[x + 18, y + 18], [x + w - 18, y + 18], [x + 18, y + h - 18], [x + w - 18, y + h - 18]]) {
                ctx.fillRect(cx - 3, cy - 3, 6, 6);
            }
        };

        // Helper: Lush ceramic potted lunar plant (top-down pixel foliage)
        const drawPottedPlant = (px, py, flowerCol = "#9ce6f2") => {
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
        };

        // Helper: Built-in wooden bookshelf filled with colorful pixel-art book spines
        const drawBookshelf = (bx, by, bw, bh) => {
            ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
            ctx.fillRect(bx + 3, by + 4, bw, bh);
            fillBevelRect(bx, by, bw, bh, 4, "#3b2920", "#121015", 2);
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
        };

        // =========================================================================
        // 1. SALÓN CENTRAL + ESCALINATA NORTE (Warm Octagonal Atrium — NO Earth here!)
        // =========================================================================
        ctx.fillStyle = "#232632";
        ctx.fillRect(-390, -325, 780, 595);
        ctx.fillRect(-150, -575, 300, 290);
        ctx.fillRect(-455, -95, 115, 190);  // West connector
        ctx.fillRect(-135, 240, 270, 92);   // South connector
        ctx.fillRect(340, -235, 115, 130);  // NE Greenhouse connector
        ctx.fillRect(340, 105, 115, 130);   // SE Armory connector

        // Alternating inlaid warm slate tiles + brass intersection studs
        for (let ty = -312; ty < 260; ty += 48) {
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
        for (let x = -384; x <= 384; x += 48) { ctx.moveTo(x, -320); ctx.lineTo(x, 260); }
        for (let y = -312; y <= 260; y += 48) { ctx.moveTo(-384, y); ctx.lineTo(384, y); }
        ctx.stroke();

        // Threshold metal plates at the 4 wing doorways
        ctx.fillStyle = "#323544";
        ctx.strokeStyle = "rgba(216, 208, 188, 0.32)";
        ctx.lineWidth = 1.4;
        for (const [dx, dy, dw, dh] of [[-436, -84, 16, 168], [-122, 272, 244, 16], [352, -226, 16, 112], [352, 114, 16, 112]]) {
            ctx.fillRect(dx, dy, dw, dh);
            ctx.strokeRect(dx, dy, dw, dh);
        }

        // Monumental North Stairway Carpet Runner (velvet burgundy + double brass trim)
        ctx.fillStyle = "#292c3a";
        ctx.fillRect(-96, -562, 192, 488);
        ctx.fillStyle = "#3f262e";
        ctx.fillRect(-58, -480, 116, 408);
        ctx.strokeStyle = "rgba(229, 193, 88, 0.45)";
        ctx.lineWidth = 2;
        ctx.strokeRect(-58, -480, 116, 408);
        ctx.strokeStyle = "rgba(220, 214, 194, 0.32)";
        ctx.beginPath();
        ctx.moveTo(-94, -560); ctx.lineTo(-94, -76);
        ctx.moveTo(94, -560);  ctx.lineTo(94, -76);
        ctx.stroke();
        for (let ly = -440; ly <= -110; ly += 44) {
            const glow = powered ? (0.55 + Math.sin(nowSec * 3 - ly * 0.04) * 0.3) : 0.12;
            ctx.fillStyle = `rgba(244, 232, 198, ${glow.toFixed(2)})`;
            ctx.fillRect(-86, ly, 7, 3);
            ctx.fillRect(79, ly, 7, 3);
        }

        // North Interior Wall Decor (Replaces the illogical duplicate space windows!)
        // Left: Built-in Relicario Archive Bookshelf + Warm Banker's Lamp + Potted Lunar Fern
        drawBookshelf(-262, -304, 102, 28);
        drawPottedPlant(-282, -252, "#9ce6f2");
        if (powered) {
            const lg = ctx.createRadialGradient(-210, -280, 3, -210, -280, 48);
            lg.addColorStop(0, "rgba(255, 224, 152, 0.28)");
            lg.addColorStop(1, "rgba(255, 224, 152, 0)");
            ctx.fillStyle = lg;
            ctx.beginPath(); ctx.arc(-210, -280, 48, 0, Math.PI * 2); ctx.fill();
        }
        // Right: Built-in Credenza + Round Carved Oak Diorama Table at (245, -225) + Potted Plant
        drawBookshelf(160, -304, 102, 28);
        drawPottedPlant(284, -252, "#e5c158");
        ctx.fillStyle = "rgba(0, 0, 0, 0.38)";
        ctx.beginPath(); ctx.arc(247, -221, 30, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#4a3528";
        ctx.strokeStyle = "#161210";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(245, -225, 28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "#c9a461";
        ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.arc(245, -225, 22, 0, Math.PI * 2); ctx.stroke();

        // Cozy East Central Alcove Cushioned Bench (between NE and SE corridors: y = -68..68)
        ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
        ctx.fillRect(334, -56, 34, 116);
        fillBevelRect(332, -58, 32, 116, 6, "#47332b", "#151214", 1.8);
        fillBevelRect(336, -50, 18, 48, 4, "#705761", "#231a1e", 1.2);
        fillBevelRect(336, 2, 18, 48, 4, "#705761", "#231a1e", 1.2);
        ctx.fillStyle = "#dcd6c2";
        ctx.fillRect(341, -40, 9, 14); // cream cushion

        // Grand Woven Central Tapestry + Engraved Astrolabe Reconstruction Pad at (0, 95)
        drawWovenRug(-178, -76, 356, 232, "#352831", "#d8b458", "rgba(220, 214, 194, 0.25)");
        ctx.strokeStyle = "rgba(229, 193, 88, 0.22)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-140, 40); ctx.lineTo(140, 40);
        ctx.moveTo(0, -56);   ctx.lineTo(0, 138);
        ctx.stroke();

        // Astrolabe Reconstruction Pad at (0, 95)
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

        // =========================================================================
        // 2. ÁREA DE MONITOREO (Oeste: Command Deck, Horseshoe Console & Mainframes)
        // =========================================================================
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

        // Recessed Glass-Covered Floor Cable Conduits + Pneumatic Brass Flower Tube to Escotilla (-985, -70)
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
        // Brass pipe clamps along pneumatic tube
        ctx.fillStyle = "#c9a461";
        for (const [px, py] of [[-865, -189], [-915, -189], [-952, -134]]) {
            ctx.fillRect(px, py, 8, 8);
        }

        // Twin Mainframe Server Banks (with tape reels, vents & LED matrices — NO plain boxes!)
        for (const sx of [-935, -875, -595, -535]) {
            ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
            ctx.fillRect(sx + 3, -304, 48, 62);
            fillBevelRect(sx, -307, 48, 60, 4, "#262b38", "#101218", 2);
            ctx.fillStyle = "#363d4f";
            ctx.fillRect(sx + 3, -304, 42, 7);
            // Magnetic tape reels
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
            // Ventilation louvers & blinking telemetry LEDs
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

        // Curved Horseshoe Operator Command Desk wrapping in front of Giant TV (-720, -245) & reaching cur_mug (-515, -210)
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

        // Warm wood/ivory wrist rest trim along inner edge of curved desk
        ctx.strokeStyle = "#c9bfa8";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-826, -210); ctx.lineTo(-802, -158); ctx.lineTo(-634, -158); ctx.lineTo(-596, -228);
        ctx.stroke();

        // Pixel keyboards, mini oscilloscope & sticky notes on the command desk
        ctx.fillStyle = "#181b24";
        ctx.fillRect(-752, -151, 46, 15);
        ctx.fillRect(-688, -151, 32, 14);
        ctx.fillStyle = powered ? "#9ce6f2" : "#4e5363";
        for (let kx = -748; kx < -710; kx += 6) {
            ctx.fillRect(kx, -148, 4, 3);
            ctx.fillRect(kx, -142, 4, 3);
        }
        // Mini oscilloscope CRT on left wing of desk
        fillBevelRect(-832, -178, 28, 22, 3, "#141820", "#8e95a8", 1.3);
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
        // Yellow sticky notes near cur_mug (-515, -210)
        ctx.fillStyle = "#e5c86b";
        ctx.fillRect(-552, -222, 8, 8);
        ctx.fillRect(-541, -214, 7, 7);
        ctx.restore();

        // Ergonomic Swivel Operator Chair (slightly turned, caster legs + cushion + curved backrest)
        ctx.save();
        ctx.translate(-716, -92);
        ctx.rotate(0.28);
        ctx.strokeStyle = "#14161e";
        ctx.lineWidth = 2.4;
        for (let k = 0; k < 5; k++) {
            const a = (Math.PI * 2 * k) / 5;
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 16, Math.sin(a) * 16); ctx.stroke();
        }
        fillBevelRect(-14, -12, 28, 24, 6, "#463840", "#12131a", 1.8);
        fillBevelRect(-16, 6, 32, 9, 4, "#614e58", "#dcd6c2", 1.3); // curved backrest
        ctx.restore();

        // Auxiliary Radio Workbench in SW corner of Monitoring
        drawBookshelf(-895, 195, 118, 30);
        drawPottedPlant(-476, 192, "#9ce6f2");

        // =========================================================================
        // 3. ZONA DE DESCANSO / HOGAR DE LA TRIPULACIÓN (Sur: Warm Wood Cabin Lounge!)
        // =========================================================================
        ctx.fillStyle = "#33261f";
        ctx.fillRect(-360, 312, 720, 258);
        // Warm honey-walnut wooden planks with alternating boards, wood grain & nail studs
        let rowIdx = 0;
        for (let py = 316; py < 568; py += 22, rowIdx++) {
            const stagger = (rowIdx % 2) * 54;
            for (let px = -360 - stagger; px < 360; px += 108) {
                const shade = ((rowIdx + Math.floor(px / 108)) % 3);
                ctx.fillStyle = shade === 0 ? "#382a22" : (shade === 1 ? "#33261f" : "#3d2e25");
                ctx.fillRect(px, py, 107, 21);
                // Wood grain streak
                ctx.fillStyle = "rgba(24, 15, 11, 0.24)";
                ctx.fillRect(px + 18, py + 9, 52, 1.5);
                // Tiny brass plank nails
                ctx.fillStyle = "rgba(216, 184, 136, 0.28)";
                ctx.fillRect(px + 4, py + 4, 2, 2);
                ctx.fillRect(px + 4, py + 15, 2, 2);
            }
        }

        // Cozy Crew Sleeping Bunk & Reading Nook (West Lounge: above cur_photo at -245, 470)
        // Braided bedside rug
        ctx.fillStyle = "#4a3538";
        ctx.beginPath(); ctx.ellipse(-225, 398, 28, 42, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#d6b37c"; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.ellipse(-225, 398, 23, 36, 0, 0, Math.PI * 2); ctx.stroke();
        // Handcrafted Wooden Bed with pillow & quilted blanket
        ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
        ctx.fillRect(-322, 344, 78, 108);
        fillBevelRect(-325, 340, 76, 106, 6, "#4d3427", "#16100d", 2);
        // Wooden headboard
        ctx.fillStyle = "#634433";
        ctx.fillRect(-323, 342, 72, 12);
        // Mattress + plump cream pillow
        fillBevelRect(-319, 356, 64, 84, 4, "#dfd8c8", null);
        fillBevelRect(-311, 360, 48, 20, 5, "#f4f0e6", "#9e9585", 1.3);
        // Quilted indigo/terracotta blanket with folded sheet cuff
        fillBevelRect(-319, 386, 64, 54, 4, "#3d4c63", "#1b222e", 1.5);
        ctx.fillStyle = "#c9a87c";
        ctx.fillRect(-318, 384, 62, 7); // folded top sheet trim
        ctx.strokeStyle = "rgba(244, 240, 230, 0.18)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-298, 392); ctx.lineTo(-298, 438);
        ctx.moveTo(-276, 392); ctx.lineTo(-276, 438);
        ctx.moveTo(-318, 414); ctx.lineTo(-256, 414);
        ctx.stroke();
        // Bedside Nightstand + Warm Table Lamp
        fillBevelRect(-240, 342, 30, 28, 4, "#4d3427", "#16100d", 1.8);
        ctx.fillStyle = powered ? "#ffe29a" : "#7d7668";
        ctx.beginPath(); ctx.arc(-225, 355, 7, 0, Math.PI * 2); ctx.fill();
        if (powered) {
            const bl = ctx.createRadialGradient(-225, 355, 3, -225, 355, 64);
            bl.addColorStop(0, "rgba(255, 220, 145, 0.3)");
            bl.addColorStop(1, "rgba(255, 220, 145, 0)");
            ctx.fillStyle = bl;
            ctx.beginPath(); ctx.arc(-225, 355, 64, 0, Math.PI * 2); ctx.fill();
        }

        // Center Lounge: Woven Burgundy-Cream Carpet + Plush Curved Sofas + Oval Tea Table
        drawWovenRug(-148, 368, 296, 146, "#452d33", "#d6b37c", "rgba(244, 236, 218, 0.25)");

        // Helper for real pixel-art cushioned sofa (facing dir = 1 right, -1 left)
        const drawPlushSofa = (sx, sy, dir) => {
            ctx.save();
            ctx.translate(sx, sy);
            ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
            ctx.fillRect(-20, -48, 44, 100);
            // Seat cushions (3 plump quilted cushions)
            for (let k = -1; k <= 1; k++) {
                fillBevelRect(-14, k * 27 - 13, 28, 26, 5, "#6e5560", "#22181d", 1.6);
                ctx.fillStyle = "rgba(244, 236, 226, 0.14)";
                ctx.fillRect(-8, k * 27 - 8, 16, 4);
            }
            // Outer quilted backrest
            const bx = dir > 0 ? -20 : 8;
            fillBevelRect(bx, -44, 12, 88, 5, "#543e47", "#1c1317", 1.8);
            // Rounded top & bottom armrests
            fillBevelRect(-18, -48, 36, 12, 5, "#5c454f", "#1c1317", 1.8);
            fillBevelRect(-18, 36, 36, 12, 5, "#5c454f", "#1c1317", 1.8);
            // Cozy accent pillow / draped throw blanket
            if (dir > 0) {
                ctx.save();
                ctx.translate(-4, -28); ctx.rotate(-0.25);
                fillBevelRect(-7, -7, 14, 14, 3, "#dfd5c0", "#4a3d35", 1.3);
                ctx.restore();
            } else {
                fillBevelRect(-14, 33, 24, 14, 3, "#c98a5b", "#382214", 1.3);
            }
            ctx.restore();
        };
        drawPlushSofa(-112, 441, 1);
        drawPlushSofa(112, 441, -1);

        // Carved Oval Oak Tea Table (NOT a rectangle!) with porcelain tea set & tiny glowing Lunar Flower vase
        ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
        ctx.beginPath(); ctx.ellipse(2, 446, 48, 30, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#573b2a";
        ctx.strokeStyle = "#1a110c";
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.ellipse(0, 441, 46, 28, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "#8c6549";
        ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.ellipse(0, 441, 39, 22, 0, 0, Math.PI * 2); ctx.stroke();
        // Cream table runner
        fillBevelRect(-16, 422, 32, 38, 4, "#dfd6c3", "#9e927d", 1.2);
        // Porcelain teapot + 2 teacups
        ctx.fillStyle = "#f4f0e6"; ctx.strokeStyle = "#2b2623"; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(-5, 436, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(-24, 438, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(23, 445, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Miniature Lunar Flower centerpiece
        ctx.fillStyle = "#9ce6f2";
        ctx.beginPath(); ctx.arc(7, 448, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(5.5, 446.5, 3, 3);

        // Kitchenette & Coffee Counter (East Lounge: x = 185..310, y = 340..388, above cur_vending)
        ctx.fillStyle = "rgba(0, 0, 0, 0.38)";
        ctx.fillRect(188, 344, 122, 36);
        fillBevelRect(185, 340, 122, 34, 5, "#4f3729", "#17100c", 2);
        fillBevelRect(191, 344, 110, 24, 3, "#786f66", null); // stone countertop
        // Stainless sink basin + coffee brewer + tea canisters
        fillBevelRect(198, 347, 30, 18, 3, "#363c48", "#181b22", 1.3);
        fillBevelRect(242, 346, 18, 18, 3, "#232630", "#dcd6c2", 1.3);
        ctx.fillStyle = "#c98a5b"; ctx.fillRect(270, 349, 9, 11);
        ctx.fillStyle = "#6da37a"; ctx.fillRect(283, 349, 9, 11);
        // Two round wooden barstools tucked in front of counter
        for (const bx of [212, 268]) {
            ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
            ctx.beginPath(); ctx.arc(bx + 2, 392, 10, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#6e4e3a"; ctx.strokeStyle = "#1a110c"; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.arc(bx, 389, 9.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        drawPottedPlant(-315, 515, "#98dbab");

        // =========================================================================
        // 4. INVERNADERO LUNAR (Noreste) — THE ONLY EARTH PANORAMA IN THE BASE!
        // =========================================================================
        // Lush dark botanical moss & lunar soil bed
        ctx.fillStyle = "#18231d";
        ctx.fillRect(430, -560, 592, 522);

        // Organic grass tufts, clover & tiny wild sprouts scattered across the soil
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

        // Shimmering Crystalline Irrigation Channels flanking the planting beds
        for (const wy of [-442, -96]) {
            fillBevelRect(486, wy, 476, 14, 5, "#13262e", "#3b5e6b", 1.4);
            const shimmerX = 496 + ((nowSec * 32) % 60);
            ctx.fillStyle = "rgba(156, 230, 242, 0.35)";
            for (let sx = shimmerX; sx < 946; sx += 60) {
                ctx.fillRect(sx, wy + 5, 22, 3);
            }
        }

        // Handcrafted Rounded Cobblestone Stepping-Stone Paths (NOT boxy gray strips!)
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
        // Main east-west & north-south garden stone paths leading up to the Earth Observatory Terrace!
        drawSteppingStones(444, -170, 515, -292, 4);
        drawSteppingStones(515, -292, 935, -292, 13);
        drawSteppingStones(725, -462, 725, -125, 10);

        // Curved Stone Observation Terrace right in front of the Grand Earth Window
        ctx.fillStyle = "#2b323b";
        ctx.strokeStyle = "#7ec4cf";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(725, -474, 155, 26, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();

        // GRAND ARCHED CONSERVATORY WINDOW — THE ONLY VIEW OF EARTH IN THE ENTIRE REFUGIO!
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

            // Deep airless lunar space gradient
            const sky = ctx.createLinearGradient(wx, wy - 10, wx, wy + wh);
            sky.addColorStop(0, "#03050b");
            sky.addColorStop(0.65, "#091122");
            sky.addColorStop(1, "#222938");
            ctx.fillStyle = sky;
            ctx.fillRect(wx, wy - 16, ww, wh + 20);

            // Twinkling pixel stars
            for (let i = 0; i < 36; i++) {
                const sx = wx + 12 + ((i * 89 + 23) % (ww - 24));
                const sy = wy + 4 + ((i * 41 + 7) % Math.floor(wh * 0.68));
                const tw = 0.35 + Math.sin(nowSec * (1.5 + (i % 4) * 0.6) + i) * 0.45;
                ctx.fillStyle = `rgba(242, 246, 255, ${Math.max(0.12, tw).toFixed(2)})`;
                const sz = (i % 5 === 0) ? 2.5 : 1.5;
                ctx.fillRect(sx, sy, sz, sz);
            }

            // High-detail Pixel-Art EARTH suspended silently above the Moon
            const ex = wx + ww * 0.5, ey = wy + 27, er = 23;
            const atmo = ctx.createRadialGradient(ex - 4, ey - 4, er * 0.5, ex, ey, er * 1.75);
            atmo.addColorStop(0, "rgba(135, 215, 255, 0.45)");
            atmo.addColorStop(1, "rgba(135, 215, 255, 0)");
            ctx.fillStyle = atmo;
            ctx.beginPath(); ctx.arc(ex, ey, er * 1.75, 0, Math.PI * 2); ctx.fill();

            ctx.save();
            ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.clip();
            // Deep ocean sphere
            ctx.fillStyle = "#1d578a";
            ctx.fillRect(ex - er, ey - er, er * 2, er * 2);
            ctx.fillStyle = "#2b74b0";
            ctx.beginPath(); ctx.arc(ex - 5, ey - 5, er * 0.85, 0, Math.PI * 2); ctx.fill();
            // Pixel-art continents
            ctx.fillStyle = "#4d9468";
            ctx.fillRect(ex - 14, ey - 12, 11, 8);
            ctx.fillRect(ex - 11, ey - 4, 8, 9);
            ctx.fillRect(ex - 6, ey + 5, 7, 10);
            ctx.fillRect(ex + 4, ey - 9, 10, 11);
            ctx.fillStyle = "#75b87e";
            ctx.fillRect(ex - 12, ey - 10, 6, 4);
            ctx.fillRect(ex + 5, ey - 7, 5, 5);
            // Swirling white cloud bands
            ctx.fillStyle = "rgba(246, 250, 255, 0.78)";
            ctx.fillRect(ex - 16, ey - 14, 14, 2.5);
            ctx.fillRect(ex - 4, ey - 2, 16, 2.5);
            ctx.fillRect(ex - 13, ey + 8, 12, 2);
            // Crisp night-side crescent shadow (terminator)
            ctx.fillStyle = "rgba(4, 8, 18, 0.58)";
            ctx.beginPath(); ctx.arc(ex + 12, ey + 4, er * 0.95, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
            // Thin cyan atmospheric rim highlight
            ctx.strokeStyle = "rgba(170, 232, 255, 0.65)";
            ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.arc(ex, ey, er, Math.PI * 0.72, Math.PI * 1.78); ctx.stroke();

            // Foreground Lunar Horizon Ridges & Craters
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

            // Wrought-iron & cyan glass conservatory mullions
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

            // Soft pale-blue Earthlight spilling onto the Greenhouse observation terrace!
            const earthSpill = ctx.createRadialGradient(ex, wy + wh, 10, ex, wy + wh + 40, 185);
            earthSpill.addColorStop(0, "rgba(148, 218, 255, 0.20)");
            earthSpill.addColorStop(1, "rgba(148, 218, 255, 0)");
            ctx.fillStyle = earthSpill;
            ctx.beginPath(); ctx.arc(ex, wy + wh + 20, 185, 0, Math.PI * 2); ctx.fill();
        }

        // Wooden Botany Potting Table (SE Greenhouse around cur_botany at 955, -95)
        ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
        ctx.fillRect(900, -120, 94, 46);
        fillBevelRect(897, -123, 94, 44, 5, "#543b2b", "#17110c", 1.8);
        // Stacked terracotta pots + soil sack + copper watering can
        ctx.fillStyle = "#9e5a3c"; ctx.beginPath(); ctx.arc(914, -104, 7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#82482f"; ctx.beginPath(); ctx.arc(925, -98, 6, 0, Math.PI * 2); ctx.fill();
        fillBevelRect(970, -116, 16, 22, 4, "#8c7a61", "#262018", 1.3); // burlap soil sack
        // Overhead glass conservatory ribs
        ctx.strokeStyle = "rgba(156, 230, 242, 0.11)";
        ctx.lineWidth = 2.2;
        for (let gx = 515; gx <= 935; gx += 140) {
            ctx.beginPath(); ctx.moveTo(gx, -474); ctx.lineTo(gx, -46); ctx.stroke();
        }

        // =========================================================================
        // 5. ARMERÍA (Sureste: Hades II Tactical Vault, Octagonal Dais & Workbench)
        // =========================================================================
        ctx.fillStyle = "#1f222d";
        ctx.fillRect(430, 40, 592, 522);
        for (let ty = 48; ty < 556; ty += 48) {
            for (let tx = 438; tx < 1014; tx += 48) {
                if (((tx + ty) / 48) & 1) {
                    ctx.fillStyle = "#242734";
                    ctx.fillRect(tx, ty, 48, 48);
                }
            }
        }
        ctx.strokeStyle = "rgba(229, 193, 88, 0.08)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = 438; x <= 1014; x += 48) { ctx.moveTo(x, 42); ctx.lineTo(x, 558); }
        for (let y = 48; y <= 558; y += 48) { ctx.moveTo(432, y); ctx.lineTo(1018, y); }
        ctx.stroke();

        // Tactical Crimson-Slate Runner Carpet down the center of the Armory
        drawWovenRug(668, 72, 108, 430, "#2f2229", "#c9a461", "rgba(229, 193, 88, 0.22)");

        // Stepped Octagonal Weapon & Skill Showcase Dais Platforms (beveled stone & brass!)
        fillBevelRect(486, 122, 472, 128, 18, "#292d3b", "#d8b458", 2);
        fillBevelRect(496, 130, 452, 112, 14, "#232633", "rgba(156, 230, 242, 0.22)", 1.2);

        fillBevelRect(472, 334, 504, 122, 18, "#292d3b", "#d8b458", 2);
        fillBevelRect(482, 342, 484, 106, 14, "#232633", "rgba(229, 193, 88, 0.22)", 1.2);

        // Armorer's Engineering Workbench (SW Armory: blueprint + tools + energy cells)
        ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
        ctx.fillRect(482, 482, 126, 44);
        fillBevelRect(478, 478, 126, 42, 6, "#363a4a", "#12141c", 2);
        // Unfolded cyan weapon blueprint
        ctx.fillStyle = "#1c3d52";
        ctx.strokeStyle = "#9ce6f2";
        ctx.lineWidth = 1.2;
        ctx.fillRect(492, 486, 48, 26);
        ctx.strokeRect(492, 486, 48, 26);
        ctx.strokeStyle = "rgba(244, 248, 255, 0.55)";
        ctx.beginPath(); ctx.moveTo(498, 499); ctx.lineTo(532, 499); ctx.arc(515, 499, 7, 0, Math.PI * 2); ctx.stroke();
        // Pixel wrench & spare golden power cells
        ctx.fillStyle = "#c4c9d6"; ctx.fillRect(552, 490, 18, 4);
        ctx.fillStyle = "#e5c158"; ctx.fillRect(578, 488, 8, 14); ctx.fillRect(590, 488, 8, 14);

        // Soft energized overhead ceiling lighting washes across EVERY wing (scales with refugioPower: 0=OFF, 1=Aux, 2=Full!)
        if (pwrLevel > 0) {
            ctx.save();
            ctx.globalAlpha = pwrLevel >= 2 ? 1.0 : 0.58;
            const ceilingLights = [
                [0, -25, 330, "rgba(250, 240, 216, 0.14)"],
                [0, -420, 210, "rgba(244, 236, 220, 0.11)"],
                [-720, -110, 310, "rgba(198, 234, 250, 0.12)"],
                [0, 440, 280, "rgba(255, 224, 178, 0.15)"],
                [725, -280, 320, "rgba(182, 240, 226, 0.13)"],
                [725, 290, 300, "rgba(244, 224, 178, 0.12)"]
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
