// Dungeon & Combat Floor Renderers (Vault, Chessboard, Pasillo, Minigame & Bunker Default)

export { drawVaultFloor, drawCrushingWalls } from "./vault-floor.js";

export function drawChessFloor(ctx, state) {
    const { arenaW, arenaH } = state;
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

    // Rich royal ivory marble & deep obsidian slate 64x64 carved tiles!
    for (let r = startR; r <= endR; r++) {
        for (let c = startC; c <= endC; c++) {
            const x0 = c * tileSz;
            const y0 = r * tileSz;
            const light = ((r + c) & 1) === 0;
            const h1 = Math.abs((c * 73 + r * 139 + 11) % 23);
            const h2 = Math.abs((c * 31 - r * 57 + 97) % 17);

            // Base stone slab (warm-cool lunar limestone vs midnight slate)
            ctx.fillStyle = light
                ? (h1 % 4 === 0 ? "#7a7e8a" : (h1 % 4 === 1 ? "#848894" : "#747885"))
                : (h1 % 4 === 0 ? "#1f2431" : (h1 % 4 === 1 ? "#252b3b" : "#1a1f2b"));
            ctx.fillRect(x0, y0, tileSz, tileSz);

            // Deep carved mortar groove
            ctx.fillStyle = "#0e1118";
            ctx.fillRect(x0, y0, tileSz, 1);
            ctx.fillRect(x0, y0, 1, tileSz);

            // Sculpted top/left specular bevel + bottom/right recessed shadow
            ctx.fillStyle = light ? "rgba(244, 240, 228, 0.24)" : "rgba(156, 186, 224, 0.11)";
            ctx.fillRect(x0 + 1, y0 + 1, tileSz - 2, 3);
            ctx.fillRect(x0 + 1, y0 + 4, 3, tileSz - 5);
            ctx.fillStyle = light ? "rgba(28, 30, 38, 0.34)" : "rgba(5, 7, 12, 0.56)";
            ctx.fillRect(x0 + 1, y0 + tileSz - 4, tileSz - 2, 3);
            ctx.fillRect(x0 + tileSz - 4, y0 + 4, 3, tileSz - 8);

            // Inner recessed marble panel + organic stone veining
            ctx.strokeStyle = light ? "rgba(216, 180, 88, 0.26)" : "rgba(216, 180, 88, 0.16)";
            ctx.lineWidth = 1;
            ctx.strokeRect(x0 + 5.5, y0 + 5.5, tileSz - 11, tileSz - 11);

            ctx.fillStyle = light ? "rgba(62, 66, 78, 0.28)" : "rgba(116, 134, 166, 0.16)";
            if (h1 < 7) {
                ctx.fillRect(x0 + 10 + h2, y0 + 14, 14, 2);
                ctx.fillRect(x0 + 18 + h2, y0 + 16, 12, 2);
                ctx.fillRect(x0 + 26 + h2, y0 + 18, 6, 2);
            } else if (h1 < 14) {
                ctx.fillRect(x0 + 12, y0 + 40, 14, 2);
                ctx.fillRect(x0 + 24, y0 + 38, 16, 2);
                ctx.fillRect(x0 + 38, y0 + 36, 9, 2);
                ctx.fillStyle = light ? "rgba(244, 240, 228, 0.16)" : "rgba(229, 193, 88, 0.08)";
                ctx.fillRect(x0 + 24, y0 + 37, 14, 1);
            } else if (h1 < 18) {
                // Fine weathered hairline fracture
                ctx.fillStyle = "rgba(10, 12, 18, 0.36)";
                ctx.fillRect(x0 + 18, y0 + 20, 2, 11);
                ctx.fillRect(x0 + 20, y0 + 30, 10, 2);
                ctx.fillRect(x0 + 29, y0 + 32, 2, 8);
            }

            // Antique brass corner pins & occasional gilded diamond rosette
            ctx.fillStyle = light ? "rgba(229, 193, 88, 0.56)" : "rgba(216, 180, 88, 0.36)";
            ctx.fillRect(x0 + 3, y0 + 3, 2, 2);
            ctx.fillRect(x0 + tileSz - 5, y0 + 3, 2, 2);
            ctx.fillRect(x0 + 3, y0 + tileSz - 5, 2, 2);
            ctx.fillRect(x0 + tileSz - 5, y0 + tileSz - 5, 2, 2);

            if (h2 % 5 === 0) {
                const cx = x0 + 32, cy = y0 + 32;
                ctx.fillStyle = light ? "rgba(229, 193, 88, 0.28)" : "rgba(216, 180, 88, 0.18)";
                ctx.fillRect(cx - 1, cy - 5, 2, 10);
                ctx.fillRect(cx - 5, cy - 1, 10, 2);
                ctx.fillStyle = light ? "rgba(255, 244, 200, 0.35)" : "rgba(156, 230, 242, 0.16)";
                ctx.fillRect(cx - 1, cy - 1, 2, 2);
            }
        }
    }

    // Grand Double-Filigree Boss Board Inlay & Coronation Ring (non-scrolling boss arena)
    if (!state.scrollCamera) {
        ctx.save();
        ctx.strokeStyle = "rgba(229, 193, 88, 0.34)";
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.ellipse(0, 0, 182, 112, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = "rgba(244, 240, 224, 0.16)";
        ctx.lineWidth = 1.4;
        ctx.setLineDash([10, 8]);
        ctx.beginPath(); ctx.ellipse(0, 0, 154, 92, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        // Cardinal coronation diamond ticks
        for (const [dx, dy] of [[0, -112], [0, 112], [-182, 0], [182, 0]]) {
            ctx.fillStyle = "#e5c158";
            ctx.beginPath(); ctx.moveTo(dx, dy - 7); ctx.lineTo(dx + 7, dy); ctx.lineTo(dx, dy + 7); ctx.lineTo(dx - 7, dy); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
    }

    // Ornate Brass Perimeter Cornice & Riveted Corner Bastions
    ctx.strokeStyle = "#0b0d14";
    ctx.lineWidth = 8;
    ctx.strokeRect(-arenaW + 12, -arenaH + 12, arenaW * 2 - 24, arenaH * 2 - 24);
    ctx.strokeStyle = "#d8b458";
    ctx.lineWidth = 3;
    ctx.strokeRect(-arenaW + 12, -arenaH + 12, arenaW * 2 - 24, arenaH * 2 - 24);
    ctx.strokeStyle = "rgba(244, 232, 194, 0.38)";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(-arenaW + 20, -arenaH + 20, arenaW * 2 - 40, arenaH * 2 - 40);
    for (const [bx, by] of [
        [-arenaW + 16, -arenaH + 16], [arenaW - 16, -arenaH + 16],
        [-arenaW + 16, arenaH - 16],  [arenaW - 16, arenaH - 16]
    ]) {
        ctx.fillStyle = "#2b3040"; ctx.strokeStyle = "#e5c158"; ctx.lineWidth = 2;
        ctx.fillRect(bx - 8, by - 8, 16, 16); ctx.strokeRect(bx - 8, by - 8, 16, 16);
        ctx.fillStyle = "#fff1c2"; ctx.fillRect(bx - 2, by - 2, 4, 4);
    }
}

export function drawPasilloFloor(ctx, arenaW, arenaH) {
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
}

export function drawMinigameFloor(ctx, arenaW, arenaH, minigame) {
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
                const maxTop = Math.max(1, ob.maxTopHp || 50);
                const topHp = ob.topHp ?? maxTop;
                const dmgRatio = 1 - Math.max(0, Math.min(1, topHp / maxTop));
                ctx.fillStyle = (ob.hitFlashTop || 0) > 0 ? "#4a4350" : "#2b2f3e";
                ctx.fillRect(x0, -arenaH, ob.w, topH);
                ctx.strokeStyle = "#d8b458";
                ctx.lineWidth = 2.4;
                ctx.strokeRect(x0, -arenaH, ob.w, topH);
                ctx.fillStyle = "#e84858";
                ctx.fillRect(x0 + 4, -arenaH + topH - 8, ob.w - 8, 6);
                if (dmgRatio > 0) {
                    const cy = -arenaH + topH - 18;
                    ctx.strokeStyle = dmgRatio > 0.55 ? "#ff7b54" : "#ffe596";
                    ctx.lineWidth = 1.8;
                    ctx.beginPath();
                    ctx.moveTo(x0 + 8, cy);
                    ctx.lineTo(x0 + ob.w * 0.45, cy - 14);
                    ctx.lineTo(x0 + ob.w * 0.65, cy - 6);
                    ctx.lineTo(x0 + ob.w - 7, cy - 24);
                    if (dmgRatio > 0.45) {
                        ctx.moveTo(x0 + ob.w * 0.45, cy - 14);
                        ctx.lineTo(x0 + ob.w * 0.3, cy - 34);
                        ctx.lineTo(x0 + ob.w * 0.72, cy - 42);
                    }
                    ctx.stroke();
                }
            }
            if (!ob.brokenBottom && botH > 4) {
                const maxBot = Math.max(1, ob.maxBotHp || 50);
                const botHp = ob.botHp ?? maxBot;
                const dmgRatio = 1 - Math.max(0, Math.min(1, botHp / maxBot));
                ctx.fillStyle = (ob.hitFlashBot || 0) > 0 ? "#4a4350" : "#2b2f3e";
                ctx.fillRect(x0, botY, ob.w, botH);
                ctx.strokeStyle = "#d8b458";
                ctx.lineWidth = 2.4;
                ctx.strokeRect(x0, botY, ob.w, botH);
                ctx.fillStyle = "#e84858";
                ctx.fillRect(x0 + 4, botY + 2, ob.w - 8, 6);
                if (dmgRatio > 0) {
                    const cy = botY + 18;
                    ctx.strokeStyle = dmgRatio > 0.55 ? "#ff7b54" : "#ffe596";
                    ctx.lineWidth = 1.8;
                    ctx.beginPath();
                    ctx.moveTo(x0 + 8, cy);
                    ctx.lineTo(x0 + ob.w * 0.45, cy + 14);
                    ctx.lineTo(x0 + ob.w * 0.65, cy + 6);
                    ctx.lineTo(x0 + ob.w - 7, cy + 24);
                    if (dmgRatio > 0.45) {
                        ctx.moveTo(x0 + ob.w * 0.45, cy + 14);
                        ctx.lineTo(x0 + ob.w * 0.3, cy + 34);
                        ctx.lineTo(x0 + ob.w * 0.72, cy + 42);
                    }
                    ctx.stroke();
                }
            }
        }
    }

    if (minigame?.orbs?.length) {
        const t = minigame.elapsed || 0;
        for (let i = 0; i < minigame.orbs.length; i++) {
            const orb = minigame.orbs[i];
            const pulse = 0.72 + Math.sin(t * 7 + i * 1.1) * 0.28;
            const r = (orb.r || 14) * (0.85 + pulse * 0.18);
            const grad = ctx.createRadialGradient(orb.x, orb.y, 2, orb.x, orb.y, r * 1.8);
            grad.addColorStop(0, "rgba(156, 230, 242, 0.55)");
            grad.addColorStop(0.55, "rgba(229, 193, 88, 0.35)");
            grad.addColorStop(1, "rgba(229, 193, 88, 0)");
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(orb.x, orb.y, r * 1.8, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = "#9ce6f2";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(orb.x, orb.y, r * 0.78, 0, Math.PI * 2);
            ctx.stroke();

            ctx.fillStyle = "#ffe596";
            ctx.beginPath();
            ctx.moveTo(orb.x, orb.y - r * 0.58);
            ctx.lineTo(orb.x + r * 0.58, orb.y);
            ctx.lineTo(orb.x, orb.y + r * 0.58);
            ctx.lineTo(orb.x - r * 0.58, orb.y);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(orb.x, orb.y, 3, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

export function drawBunkerFloor(ctx, arenaW, arenaH) {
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
