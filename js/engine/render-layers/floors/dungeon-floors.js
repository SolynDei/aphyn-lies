// Dungeon & Combat Floor Renderers (Vault, Chessboard, Pasillo, Minigame & Bunker Default)

export function drawVaultFloor(ctx, arenaW, arenaH) {
    ctx.fillStyle = "#0b0d13";
    ctx.fillRect(-arenaW, -arenaH, arenaW * 2, arenaH * 2);

    const step = 52;
    ctx.strokeStyle = "rgba(156, 200, 224, 0.065)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let x = -arenaW; x <= arenaW; x += step) { ctx.moveTo(x, -arenaH); ctx.lineTo(x, arenaH); }
    for (let y = -arenaH; y <= arenaH; y += step) { ctx.moveTo(-arenaW, y); ctx.lineTo(arenaW, y); }
    ctx.stroke();

    ctx.fillStyle = "#12151e";
    ctx.fillRect(-94, -arenaH + 14, 188, arenaH * 2 - 28);
    ctx.strokeStyle = "rgba(156, 230, 242, 0.22)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-94, -arenaH + 14); ctx.lineTo(-94, arenaH - 14);
    ctx.moveTo(94, -arenaH + 14); ctx.lineTo(94, arenaH - 14);
    ctx.stroke();

    ctx.fillStyle = "#0e1018";
    ctx.strokeStyle = "rgba(140, 146, 164, 0.24)";
    ctx.lineWidth = 1.5;
    for (const sx of [-340, 340]) {
        for (const sy of [-175, -35, 120]) {
            ctx.fillRect(sx - 44, sy - 34, 88, 68);
            ctx.strokeRect(sx - 44, sy - 34, 88, 68);
        }
    }
}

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
