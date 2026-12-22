// Standalone Greenhouse Dome & Lunar Space Vista Renderer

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

export function drawStandaloneGreenhouseFloor(ctx, arenaW, arenaH, nowSec) {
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
}
