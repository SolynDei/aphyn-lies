// Bufanda Real Pixel-Art Renderer — Billowing Dual-Tail Silk Ribbon, Royal Guard Crest & Dragon-Whip Release VFX

function drawRibbonChain(ctx, nodes, baseWidth, tipWidth, colors, nowSec, charges = 0) {
    if (!nodes || nodes.length < 2) return;
    const n = nodes.length;
    const leftPts = [];
    const rightPts = [];

    for (let i = 0; i < n; i++) {
        const cur = nodes[i];
        const next = nodes[Math.min(n - 1, i + 1)];
        const prev = nodes[Math.max(0, i - 1)];
        const tx = next.x - prev.x;
        const ty = next.y - prev.y;
        const tLen = Math.hypot(tx, ty) || 1;
        const nx = -ty / tLen;
        const ny = tx / tLen;
        const u = i / (n - 1);
        // Taper gracefully then flare slightly near royal swallowtail end
        const flare = u > 0.72 ? (u - 0.72) * 1.4 : 0;
        const halfW = (baseWidth * (1 - u * 0.45) + tipWidth * u + flare * baseWidth * 0.55) * 0.5;
        leftPts.push({ x: cur.x + nx * halfW, y: cur.y + ny * halfW });
        rightPts.push({ x: cur.x - nx * halfW, y: cur.y - ny * halfW });
    }

    // Swallowtail V-notch tip at the end of the sash!
    const last = nodes[n - 1];
    const prevLast = nodes[n - 2];
    const ddx = prevLast.x - last.x, ddy = prevLast.y - last.y;
    const dLen = Math.hypot(ddx, ddy) || 1;
    const notchX = last.x + (ddx / dLen) * (baseWidth * 0.55);
    const notchY = last.y + (ddy / dLen) * (baseWidth * 0.55);

    const buildPath = () => {
        ctx.beginPath();
        ctx.moveTo(leftPts[0].x, leftPts[0].y);
        for (let i = 1; i < n; i++) ctx.lineTo(leftPts[i].x, leftPts[i].y);
        ctx.lineTo(notchX, notchY);
        for (let i = n - 1; i >= 0; i--) ctx.lineTo(rightPts[i].x, rightPts[i].y);
        ctx.closePath();
    };

    // 1. Soft dark grounded silk shadow underneath ribbon
    ctx.save();
    ctx.translate(2, 6);
    buildPath();
    ctx.fillStyle = "rgba(0, 0, 0, 0.34)";
    ctx.fill();
    ctx.restore();

    // 2. Crisp dark obsidian outline + crimson silk body
    buildPath();
    ctx.fillStyle = colors.body;
    ctx.fill();
    ctx.strokeStyle = "#0b0709";
    ctx.lineWidth = 3.2;
    ctx.stroke();

    // 3. Woven Royal Gold edge embroidery
    ctx.strokeStyle = colors.trim;
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.moveTo(leftPts[0].x, leftPts[0].y);
    for (let i = 1; i < n; i++) ctx.lineTo(leftPts[i].x, leftPts[i].y);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(rightPts[0].x, rightPts[0].y);
    for (let i = 1; i < n; i++) ctx.lineTo(rightPts[i].x, rightPts[i].y);
    ctx.stroke();

    // 4. Center cel-shaded highlight ribbon stripe + pulsing energy vein when charged!
    ctx.strokeStyle = charges >= 5 ? "#fff6cc" : colors.hi;
    ctx.lineWidth = charges >= 3 ? 2.4 : 1.6;
    ctx.beginPath();
    ctx.moveTo(nodes[0].x, nodes[0].y);
    for (let i = 1; i < n - 1; i++) {
        ctx.lineTo(nodes[i].x, nodes[i].y);
    }
    ctx.stroke();

    // 5. Pixel diamond gold royal runes along the billowing cloth when carrying charges!
    if (charges > 0) {
        const pulse = 0.6 + Math.sin(nowSec * (6 + charges * 1.4)) * 0.4;
        ctx.save();
        ctx.globalAlpha = pulse;
        for (let i = 2; i < n - 1; i += 2) {
            const p = nodes[i];
            ctx.fillStyle = charges >= 5 ? "#ffffff" : "#ffe88e";
            ctx.fillRect(Math.round(p.x - 1.5), Math.round(p.y - 1.5), 3, 3);
        }
        ctx.restore();
    }
}

export function drawRoyalScarfBehindShip(ctx, ship, nowSec, equippedWeapon = "pulse") {
    if (equippedWeapon !== "scarf" || !ship?.scarfNodes?.length) return;
    const charges = ship.scarfCharges || 0;
    const isMax = charges >= 5;

    ctx.save();
    // Blazing royal aura hugging the sash at high charge counts
    if (charges >= 3) {
        const glowCol = isMax ? "rgba(255, 224, 128, 0.28)" : "rgba(255, 58, 92, 0.22)";
        ctx.strokeStyle = glowCol;
        ctx.lineWidth = isMax ? 18 : 13;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(ship.scarfNodes[0].x, ship.scarfNodes[0].y);
        for (let i = 1; i < ship.scarfNodes.length; i++) {
            ctx.lineTo(ship.scarfNodes[i].x, ship.scarfNodes[i].y);
        }
        ctx.stroke();
    }

    const altCols = {
        body: isMax ? "#b8233f" : "#801327",
        hi: "#ff6680",
        trim: "#e5c158"
    };
    const mainCols = {
        body: isMax ? "#e02849" : "#b81a36",
        hi: isMax ? "#ffe88e" : "#ff5274",
        trim: isMax ? "#fff2b8" : "#e5c158"
    };
    // Secondary trailing counter-tail first (depth layering)
    if (ship.scarfAltNodes?.length) {
        drawRibbonChain(ctx, ship.scarfAltNodes, 6.2, 4.4, altCols, nowSec, Math.max(0, charges - 1));
    }
    drawRibbonChain(ctx, ship.scarfNodes, 9.2, 6.8, mainCols, nowSec, charges);

    // Ornate knotted gold collar scarf-clasp wrapped around ship shoulders
    ctx.save();
    ctx.translate(ship.scarfNodes[0].x, ship.scarfNodes[0].y);
    ctx.rotate(ship.angle || 0);
    ctx.fillStyle = "#e02849";
    ctx.strokeStyle = "#0b0709";
    ctx.lineWidth = 1.6;
    ctx.fillRect(-7, -3.5, 14, 6);
    ctx.strokeRect(-7, -3.5, 14, 6);
    ctx.fillStyle = "#e5c158";
    ctx.fillRect(-3, -2.5, 6, 4);
    ctx.restore();
    ctx.restore();
}

export function drawScarfWorldFx(ctx, ship, nowSec, equippedWeapon = "pulse") {
    if (equippedWeapon !== "scarf" || !ship) return;
    const charges = ship.scarfCharges || 0;
    const isMax = charges >= 5;

    // 1. Active Royal Guard Parry Octagonal Seal!
    if ((ship.scarfParryTimer || 0) > 0) {
        const isPerfect = (ship.scarfParryElapsed || 0) <= 0.16;
        const r = isPerfect ? 34 : 30;
        const strokeCol = isPerfect ? "#ffe88e" : "#dad4bb";
        const fillCol = isPerfect ? "rgba(255, 69, 104, 0.22)" : "rgba(218, 212, 187, 0.12)";
        ctx.save();
        ctx.translate(ship.x, ship.y);
        ctx.rotate(nowSec * (isPerfect ? 6.5 : 3.0));
        ctx.fillStyle = fillCol;
        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = isPerfect ? 3.2 : 2.2;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
            const a = (Math.PI * 2 * i) / 8;
            const px = Math.cos(a) * r, py = Math.sin(a) * r;
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Inner opposing diamond cross-sigil
        ctx.rotate(-nowSec * (isPerfect ? 10 : 5));
        ctx.strokeStyle = isPerfect ? "#ffffff" : "#e5c158";
        ctx.lineWidth = 1.6;
        ctx.strokeRect(-r * 0.45, -r * 0.45, r * 0.9, r * 0.9);
        ctx.restore();
    }

    // 2. Royal Charge burst halo right after nailings a block/perfect!
    if ((ship.scarfParryBurst || 0) > 0) {
        const u = Math.max(0, ship.scarfParryBurst / 0.34);
        ctx.save();
        ctx.translate(ship.x, ship.y);
        ctx.globalAlpha = u;
        ctx.strokeStyle = "#ffe88e";
        ctx.lineWidth = 4 * u;
        ctx.beginPath();
        ctx.arc(0, 0, 26 + (1 - u) * 58, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }

    // 3. Subtle diegetic Charge Pips bar just below ship (zero looking away from bullets!)
    if (charges > 0 || (ship.scarfParryCd || 0) > 0) {
        const maxDisplay = Math.max(5, charges);
        const pipW = 10;
        const gap = 3;
        const totalW = maxDisplay * pipW + (maxDisplay - 1) * gap;
        const bx = ship.x - totalW * 0.5;
        const by = ship.y + 30;
        ctx.save();
        ctx.fillStyle = "rgba(8, 9, 14, 0.78)";
        ctx.fillRect(bx - 3, by - 3, totalW + 6, 10);
        for (let i = 0; i < maxDisplay; i++) {
            const on = i < charges;
            ctx.fillStyle = on ? (isMax ? "#ffe88e" : "#ff4568") : "rgba(220, 214, 194, 0.16)";
            ctx.fillRect(bx + i * (pipW + gap), by, pipW, 4);
            if (on) {
                ctx.fillStyle = isMax ? "#ffffff" : "#ffc4d0";
                ctx.fillRect(bx + i * (pipW + gap), by, pipW, 1.5);
            }
        }
        // Thin cooldown drain bar beneath pips when recharging after whiff
        if ((ship.scarfParryCd || 0) > 0) {
            const frac = Math.max(0, Math.min(1, ship.scarfParryCd / 0.54));
            ctx.fillStyle = "rgba(156, 230, 242, 0.75)";
            ctx.fillRect(bx, by + 5.5, totalW * frac, 1.8);
        }
        ctx.restore();
    }

    // 4. Sweeping Crimson-Gold Royal Release Crescent Shockwave & Dragon-Whip Slash!
    const list = ship.scarfReleaseFx;
    if (!Array.isArray(list) || !list.length) return;
    for (const fx of list) {
        const u = Math.max(0, Math.min(1, fx.t / fx.dur));
        const fade = Math.max(0, 1 - u);
        const reach = fx.range * (0.28 + 0.72 * (1 - Math.pow(1 - u, 3)));
        ctx.save();
        ctx.translate(fx.x, fx.y);
        ctx.rotate(fx.ang);

        // Filled translucent royal shock-cone
        const grad = ctx.createRadialGradient(0, 0, 12, 0, 0, reach);
        grad.addColorStop(0, fx.isMax ? `rgba(255, 244, 188, ${(fade * 0.65).toFixed(3)})` : `rgba(255, 76, 108, ${(fade * 0.45).toFixed(3)})`);
        grad.addColorStop(0.68, fx.isMax ? `rgba(255, 69, 104, ${(fade * 0.52).toFixed(3)})` : `rgba(229, 193, 88, ${(fade * 0.25).toFixed(3)})`);
        grad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, reach, -fx.arcHalf, fx.arcHalf);
        ctx.closePath();
        ctx.fill();

        // Crisp double crescent blade leading edge (crimson + gold/white!)
        ctx.strokeStyle = fx.isMax ? "#ffe88e" : "#ff4568";
        ctx.lineWidth = (fx.isMax ? 14 : 9) * fade + 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, reach * 0.94, -fx.arcHalf, fx.arcHalf);
        ctx.stroke();

        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = (fx.isMax ? 5 : 3) * fade;
        ctx.beginPath();
        ctx.arc(0, 0, reach * 0.96, -fx.arcHalf * 0.85, fx.arcHalf * 0.85);
        ctx.stroke();

        // Central dragon-whip lance beam piercing out the center!
        const lLen = reach * 1.05;
        ctx.fillStyle = fx.isMax ? `rgba(255, 255, 255, ${fade.toFixed(3)})` : `rgba(255, 232, 142, ${fade.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(0, -6 * fade);
        ctx.lineTo(lLen, 0);
        ctx.lineTo(0, 6 * fade);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
    }
}
