// Bestiario / Museo de Enemigos — Clean NieR Bone-and-Obsidian Exhibition Gallery Floor

export function drawBestiaryFloor(ctx, state, nowSec) {
    const { arenaW, arenaH } = state;

    ctx.fillStyle = "#08090f";
    ctx.fillRect(-arenaW - 180, -arenaH - 180, (arenaW + 180) * 2, (arenaH + 180) * 2);

    // Sleek museum slate floor tiles
    ctx.fillStyle = "#181b24";
    ctx.fillRect(-arenaW, -arenaH, arenaW * 2, arenaH * 2);

    for (let y = -arenaH; y < arenaH; y += 64) {
        for (let x = -arenaW; x < arenaW; x += 64) {
            const alt = ((Math.floor(x / 64) + Math.floor(y / 64)) & 1) === 0;
            ctx.fillStyle = alt ? "#1f232f" : "#1a1d28";
            ctx.fillRect(x + 2, y + 2, 60, 60);
        }
    }

    // North Wing Band — ZONA 1
    ctx.fillStyle = "rgba(229, 193, 88, 0.08)";
    ctx.fillRect(-480, -475, 960, 150);
    ctx.strokeStyle = "rgba(229, 193, 88, 0.45)";
    ctx.lineWidth = 2;
    ctx.strokeRect(-480, -475, 960, 150);

    // Side Wings — ZONA 2
    ctx.fillStyle = "rgba(245, 150, 184, 0.07)";
    ctx.fillRect(-830, -310, 340, 620);
    ctx.fillRect(490, -310, 340, 620);
    ctx.strokeStyle = "rgba(245, 150, 184, 0.35)";
    ctx.strokeRect(-830, -310, 340, 620);
    ctx.strokeRect(490, -310, 340, 620);

    // Center Grand Showcase Band — ZONA 3 (Chasis Previos)
    ctx.fillStyle = "rgba(156, 230, 242, 0.08)";
    ctx.fillRect(-540, -255, 1080, 155);
    ctx.strokeStyle = "rgba(156, 230, 242, 0.48)";
    ctx.strokeRect(-540, -255, 1080, 155);

    // Central 1-on-1 Combat Ring / Gallery Carpet
    ctx.fillStyle = "#232836";
    ctx.fillRect(-380, -45, 760, 420);
    ctx.strokeStyle = state.bestiary?.duelEnemy
        ? `rgba(255, 92, 114, ${(0.55 + Math.sin(nowSec * 6) * 0.25).toFixed(2)})`
        : "rgba(220, 214, 194, 0.28)";
    ctx.lineWidth = 2.6;
    ctx.strokeRect(-380, -45, 760, 420);
    ctx.beginPath();
    ctx.arc(0, 165, 118, 0, Math.PI * 2);
    ctx.stroke();

    // Subtle crisp Zone Labels painted directly onto gallery floor
    ctx.font = "bold 14px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(229, 193, 88, 0.72)";
    ctx.fillText("ZONA 1 · EL TABLERO", 0, -452);
    ctx.fillStyle = "rgba(156, 230, 242, 0.78)";
    ctx.fillText("ZONA 3 · CHASIS PREVIOS (LA REALIDAD)", 0, -234);
    ctx.fillStyle = "rgba(245, 150, 184, 0.68)";
    ctx.fillText("ZONA 2 · TEATRO", -660, -286);
    ctx.fillText("ZONA 2 · TEATRO", 660, -286);

    const prog = state.bestiary?.progress;
    if (prog) {
        ctx.font = "bold 12px monospace";
        ctx.fillStyle = "rgba(220, 214, 194, 0.78)";
        ctx.fillText(`VISTOS ${prog.seen}/${prog.total} · DERROTADOS ${prog.defeated}/${prog.total}`, 0, -18);
        ctx.font = "11px monospace";
        ctx.fillStyle = "rgba(156, 230, 242, 0.55)";
        ctx.fillText("NEGRO: NO AVISTADO · GRIS/ESTÁTICA: VISTO · COLOR: DUELO 1 vs 1", 0, 404);
    }
    ctx.font = "bold 12px monospace";
    ctx.fillStyle = "rgba(156, 230, 242, 0.74)";
    ctx.fillText("↓ ARMERÍA", 0, 444);

    // Outer museum gallery trim border
    ctx.strokeStyle = "#4d5568";
    ctx.lineWidth = 4;
    ctx.strokeRect(-arenaW + 4, -arenaH + 4, arenaW * 2 - 8, arenaH * 2 - 8);
}
