// Shared Primitive Helpers for Entities Render Layer

export function drawLowPolyCube(ctx, x, y, sz, topCol, sideCol, strokeCol) {
    const h = sz / 2;
    ctx.fillStyle = sideCol;
    ctx.fillRect(x - h, y - h + 5, sz, sz);
    ctx.fillStyle = topCol;
    ctx.fillRect(x - h, y - h, sz, sz);
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = 2;
    ctx.strokeRect(x - h, y - h, sz, sz);
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.beginPath();
    ctx.moveTo(x - h + 2, y - h + 2);
    ctx.lineTo(x + h - 2, y - h + 2);
    ctx.lineTo(x - h + 2, y + h - 2);
    ctx.closePath();
    ctx.fill();
}
