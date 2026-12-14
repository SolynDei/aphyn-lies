window.TitleScene = {
    init() {},
    render(ctx, canvas, ts) {
        const cx = canvas.width / 2;
        const cy = canvas.height / 2;
        const pulse = 0.55 + Math.sin(ts * 0.0025) * 0.25;

        ctx.save();
        ctx.strokeStyle = "rgba(244, 244, 240, 0.08)";
        ctx.lineWidth = 1;
        for (let x = 0; x < canvas.width; x += 48) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
        }
        for (let y = 0; y < canvas.height; y += 48) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
        }

        ctx.fillStyle = "#f4f4f0";
        ctx.textAlign = "center";
        ctx.font = "700 32px 'JetBrains Mono', Consolas, monospace";
        ctx.fillText("APHYN LIES", cx, cy - 8);

        ctx.fillStyle = `rgba(244, 244, 240, ${pulse.toFixed(2)})`;
        ctx.font = "400 13px 'JetBrains Mono', Consolas, monospace";
        ctx.fillText("PROTOTIPO INICIAL // EN DESARROLLO", cx, cy + 24);
        ctx.restore();
    }
};
