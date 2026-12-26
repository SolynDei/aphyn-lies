// Bestiario / Archivo Holográfico — Compact 3-Wing Curated Gallery + Clasificados + Training Ring

export function drawBestiaryFloor(ctx, state, nowSec) {
    const { arenaW, arenaH } = state;

    ctx.fillStyle = "#07090e";
    ctx.fillRect(-arenaW - 180, -arenaH - 180, (arenaW + 180) * 2, (arenaH + 180) * 2);

    // Base polished obsidian gallery stone
    ctx.fillStyle = "#161922";
    ctx.fillRect(-arenaW, -arenaH, arenaW * 2, arenaH * 2);
    for (let y = -arenaH; y < arenaH; y += 60) {
        for (let x = -arenaW; x < arenaW; x += 60) {
            const alt = ((Math.floor(x / 60) + Math.floor(y / 60)) & 1) === 0;
            ctx.fillStyle = alt ? "#1b1f2b" : "#161a24";
            ctx.fillRect(x + 1, y + 1, 58, 58);
        }
    }

    // 1. NORTH GALLERY — ZONA 1: EL TABLERO (Marble & Gold Checkerboard)
    ctx.fillStyle = "#222531";
    ctx.fillRect(-318, -422, 636, 118);
    for (let x = -308; x < 308; x += 38) {
        for (let y = -414; y < -312; y += 38) {
            if (((Math.floor(x / 38) + Math.floor(y / 38)) & 1) === 0) {
                ctx.fillStyle = "rgba(232, 224, 202, 0.09)";
                ctx.fillRect(x, y, 38, 38);
            }
        }
    }
    ctx.strokeStyle = "rgba(229, 193, 88, 0.56)";
    ctx.lineWidth = 2;
    ctx.strokeRect(-318, -422, 636, 118);

    // 2. CLASIFICADOS SHELF — MINIJEFES & JEFES (Crimson & Gold Obsidian Strip)
    ctx.fillStyle = "rgba(62, 20, 30, 0.42)";
    ctx.fillRect(-390, -280, 780, 106);
    ctx.strokeStyle = "rgba(255, 104, 124, 0.54)";
    ctx.lineWidth = 2;
    ctx.strokeRect(-390, -280, 780, 106);

    // 3. WEST GALLERY — ZONA 2: EL GRAN TEATRO (Deep Velvet Carpet & Gilded Trim)
    ctx.fillStyle = "#2c141d";
    ctx.fillRect(-705, -288, 232, 558);
    ctx.strokeStyle = "rgba(229, 193, 88, 0.50)";
    ctx.lineWidth = 2.2;
    ctx.strokeRect(-705, -288, 232, 558);
    ctx.strokeStyle = "rgba(245, 150, 184, 0.25)";
    ctx.lineWidth = 1;
    ctx.strokeRect(-696, -279, 214, 540);

    // 4. EAST GALLERY — ZONA 3: LA REALIDAD (Brushed Steel & Cyan LED Grid)
    ctx.fillStyle = "#121b26";
    ctx.fillRect(473, -196, 232, 382);
    ctx.strokeStyle = "rgba(110, 231, 255, 0.50)";
    ctx.lineWidth = 2;
    ctx.strokeRect(473, -196, 232, 382);
    ctx.fillStyle = "rgba(110, 231, 255, 0.08)";
    for (let ly = -168; ly <= 168; ly += 48) {
        ctx.fillRect(481, ly, 216, 2);
    }

    // 5. CENTRAL HOLOGRAPHIC STAGE & DUEL RING
    const inDuel = Boolean(state.bestiary?.duelEnemy);
    ctx.fillStyle = "#1d2230";
    ctx.beginPath(); ctx.arc(0, 20, 152, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = inDuel
        ? `rgba(255, 92, 114, ${(0.58 + Math.sin(nowSec * 6.5) * 0.28).toFixed(2)})`
        : "rgba(110, 231, 255, 0.42)";
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(0, 20, 152, 0, Math.PI * 2); ctx.stroke();

    // Central emitter pad glowing concentric rings
    const padPulse = 0.55 + Math.sin(nowSec * 3.4) * 0.25;
    ctx.fillStyle = "#111622";
    ctx.beginPath(); ctx.arc(0, 20, 56, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = `rgba(110, 231, 255, ${(0.5 * padPulse).toFixed(2)})`;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 20, 56, 0, Math.PI * 2); ctx.stroke();
    ctx.save();
    ctx.translate(0, 20);
    ctx.rotate(nowSec * 0.55);
    ctx.strokeStyle = "rgba(229, 193, 88, 0.38)";
    ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.arc(0, 0, 42, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    // 6. TRAINING PAD (SAN-TIER 67)
    ctx.fillStyle = "rgba(38, 32, 22, 0.65)";
    ctx.beginPath(); ctx.arc(-245, 165, 62, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(229, 193, 88, 0.45)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(-245, 165, 62, 0, Math.PI * 2); ctx.stroke();

    // Crisp Wing Labels painted cleanly onto floor
    ctx.font = "bold 12px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(229, 193, 88, 0.80)";
    ctx.fillText("ZONA 1 · EL TABLERO", 0, -403);
    ctx.fillStyle = "rgba(255, 130, 146, 0.82)";
    ctx.fillText("CLASIFICADOS · MINIJEFES Y JEFES", 0, -261);
    ctx.fillStyle = "rgba(245, 150, 184, 0.78)";
    ctx.fillText("ZONA 2 · TEATRO", -589, -267);
    ctx.fillStyle = "rgba(156, 230, 242, 0.84)";
    ctx.fillText("ZONA 3 · LA REALIDAD", 589, -176);

    const prog = state.bestiary?.progress;
    if (prog) {
        ctx.font = "bold 12px monospace";
        ctx.fillStyle = "rgba(232, 226, 206, 0.82)";
        ctx.fillText(`ARCHIVO: ${prog.seen}/${prog.total} VISTOS · ${prog.defeated}/${prog.total} DERROTADOS`, 0, 210);
        ctx.font = "10px monospace";
        ctx.fillStyle = "rgba(156, 230, 242, 0.62)";
        ctx.fillText("CLIC EN VITRINA / TERMINAL PARA HOLOGRAMA · DISPÁRALE A SAN-TIER 67", 0, 228);
    }

    ctx.font = "bold 11px monospace";
    ctx.fillStyle = "rgba(156, 230, 242, 0.78)";
    ctx.fillText("↓ ARMERÍA", 0, 366);

    // Outer museum architectural frame
    ctx.strokeStyle = "#4d5568";
    ctx.lineWidth = 4;
    ctx.strokeRect(-arenaW + 4, -arenaH + 4, arenaW * 2 - 8, arenaH * 2 - 8);
}
