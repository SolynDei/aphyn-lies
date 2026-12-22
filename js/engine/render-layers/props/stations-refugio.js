// Refugio, Monitoring, Greenhouse, Curiosities, Quest Items & Saphyniel TV Station Renderers

export function drawPlanterProp(ctx, st, bob) {
    const stage = st.stage || 0;
    const watered = Boolean(st.watered);
    const drawOct = (w, h, b) => {
        ctx.beginPath();
        ctx.moveTo(-w + b, -h); ctx.lineTo(w - b, -h); ctx.lineTo(w, -h + b);
        ctx.lineTo(w, h - b);   ctx.lineTo(w - b, h);  ctx.lineTo(-w + b, h);
        ctx.lineTo(-w, h - b);  ctx.lineTo(-w, -h + b);
        ctx.closePath();
    };
    ctx.fillStyle = "rgba(0,0,0,0.42)";
    ctx.save(); ctx.translate(2, 4); drawOct(31, 22, 7); ctx.fill(); ctx.restore();

    drawOct(31, 22, 7);
    ctx.fillStyle = "#593d2b"; ctx.fill();
    ctx.strokeStyle = "#120e0b"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#c9935b";
    for (const [cx, cy] of [[-24, -18], [24, -18], [-24, 18], [24, 18]]) {
        ctx.fillRect(cx - 2, cy - 2, 4, 4);
    }

    drawOct(25, 16, 5);
    ctx.fillStyle = watered ? "#1d1410" : "#33251d"; ctx.fill();
    ctx.strokeStyle = "#241913"; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = watered ? "#120b09" : "#261b15";
    ctx.fillRect(-19, -8, 38, 3);
    ctx.fillRect(-19, 4, 38, 3);
    ctx.fillStyle = watered ? "#6ee7ff" : "#5e5850";
    ctx.fillRect(24, -2, 4, 4);

    if (stage === 1) {
        for (const [ox, oy] of [[-12, -6], [10, -6], [-1, 6]]) {
            ctx.fillStyle = "#dfd8c6";
            ctx.beginPath(); ctx.arc(ox, oy, 2.4, 0, Math.PI * 2); ctx.fill();
        }
    } else if (stage === 2) {
        for (const [ox, oy] of [[-12, -3], [11, -3], [0, 7]]) {
            ctx.fillStyle = "#4d9468"; ctx.fillRect(ox - 1.5, oy - 8, 3, 10);
            ctx.fillStyle = "#8ce0a8";
            ctx.beginPath(); ctx.ellipse(ox - 4, oy - 7, 4, 2.2, -0.4, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.ellipse(ox + 4, oy - 7, 4, 2.2, 0.4, 0, Math.PI * 2); ctx.fill();
        }
    } else if (stage >= 3) {
        for (const [ox, oy] of [[-12, -3], [11, -3], [0, 7]]) {
            const sway = bob * 0.45;
            ctx.fillStyle = "#4d9468"; ctx.fillRect(ox - 1.5, oy - 9, 3, 11);
            ctx.fillStyle = "#76c893";
            ctx.fillRect(ox - 5, oy - 4, 4, 2.5); ctx.fillRect(ox + 1, oy - 4, 4, 2.5);
            ctx.fillStyle = "rgba(156, 230, 242, 0.28)";
            ctx.beginPath(); ctx.arc(ox, oy - 10 + sway, 9, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#9ce6f2";
            for (const [px, py] of [[0, -4.5], [4.5, 0], [0, 4.5], [-4.5, 0]]) {
                ctx.beginPath(); ctx.arc(ox + px, oy - 10 + sway + py, 3.2, 0, Math.PI * 2); ctx.fill();
            }
            ctx.fillStyle = "#fff8dc";
            ctx.beginPath(); ctx.arc(ox, oy - 10 + sway, 2.5, 0, Math.PI * 2); ctx.fill();
        }
    }
}

export function drawStairsProp(ctx, nowSec) {
    ctx.fillStyle = "#07080c";
    ctx.beginPath();
    ctx.moveTo(-64, 48); ctx.lineTo(-64, -22);
    ctx.quadraticCurveTo(0, -46, 64, -22);
    ctx.lineTo(64, 48); ctx.closePath();
    ctx.fill();

    const stepColors = ["#353847", "#2b2e3b", "#222430", "#191b24", "#11131a", "#0a0b10"];
    for (let i = 0; i < stepColors.length; i++) {
        const sy = 34 - i * 11;
        const inset = i * 1.5;
        ctx.fillStyle = stepColors[i];
        ctx.fillRect(-56 + inset, sy, 112 - inset * 2, 10);
        ctx.fillStyle = i < 4 ? "#4a2a33" : "#2b171d";
        ctx.fillRect(-26 + inset * 0.5, sy, 52 - inset, 10);
        ctx.fillStyle = "rgba(229, 193, 88, 0.35)";
        ctx.fillRect(-56 + inset, sy + 8.5, 112 - inset * 2, 1.5);
    }
    for (const sx of [-66, 56]) {
        ctx.fillStyle = "#3a3d4d";
        ctx.strokeStyle = "#101218";
        ctx.lineWidth = 1.8;
        ctx.fillRect(sx, -28, 10, 76);
        ctx.strokeRect(sx, -28, 10, 76);
        ctx.fillStyle = "#d8b458";
        ctx.beginPath(); ctx.arc(sx + 5, 44, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(sx + 5, -26, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    const pulse = 0.55 + Math.sin(nowSec * 3.5) * 0.35;
    ctx.strokeStyle = `rgba(244, 236, 214, ${pulse.toFixed(2)})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-11, -13); ctx.lineTo(0, -23); ctx.lineTo(11, -13); ctx.stroke();
}

export function drawFlowerChuteProp(ctx, st, nowSec) {
    const active = st.icon !== "scan";
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.fillRect(-16, -34, 38, 72);
    ctx.fillStyle = "#2b2f3d";
    ctx.strokeStyle = active ? "#d8b458" : "#5e6270";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-15, -28); ctx.lineTo(12, -34); ctx.lineTo(18, -26);
    ctx.lineTo(18, 26);   ctx.lineTo(12, 34);  ctx.lineTo(-15, 28);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#0a0d14";
    ctx.fillRect(-7, -20, 17, 40);
    ctx.strokeStyle = active ? "#9ce6f2" : "#4a5060";
    ctx.lineWidth = 1.6;
    ctx.strokeRect(-7, -20, 17, 40);
    if (active) {
        const gl = 0.35 + Math.sin(nowSec * 4) * 0.18;
        ctx.fillStyle = `rgba(156, 230, 242, ${gl.toFixed(2)})`;
        ctx.fillRect(-4, -15, 11, 30);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(-1, -6 + Math.sin(nowSec * 3) * 7, 4, 4);
        ctx.fillStyle = "#9ce6f2";
        ctx.fillRect(10, -27, 4, 4);
    } else {
        ctx.fillStyle = "#484c59";
        ctx.fillRect(10, -27, 4, 4);
    }
}

export function drawCuriosityProp(ctx, st, nowSec) {
    const ck = st.curiosityKind || "photo";
    const shimmer = 0.4 + Math.sin(nowSec * 3.4 + st.x) * 0.25;
    ctx.fillStyle = `rgba(229, 193, 88, ${(shimmer * 0.24).toFixed(2)})`;
    ctx.beginPath(); ctx.arc(0, 0, 19, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = "#08090c";
    ctx.lineWidth = 1.8;
    if (ck === "photo") {
        ctx.fillStyle = "#c9a458"; ctx.fillRect(-14, -11, 28, 22); ctx.strokeRect(-14, -11, 28, 22);
        ctx.fillStyle = "#2d3548"; ctx.fillRect(-10, -7, 20, 14);
        ctx.fillStyle = "#f4f0e4";
        ctx.beginPath(); ctx.arc(-5, -2, 2.2, 0, Math.PI * 2); ctx.arc(0, -3, 2.4, 0, Math.PI * 2); ctx.arc(5, -2, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(-7, 1, 14, 5);
    } else if (ck === "clock") {
        ctx.fillStyle = "#c9a461"; ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#f2ece0"; ctx.beginPath(); ctx.arc(0, 0, 9.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#181a24"; ctx.lineWidth = 1.7;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(5, 3); ctx.moveTo(0, 0); ctx.lineTo(-2, 6); ctx.stroke();
        ctx.fillStyle = "#e5c86b"; ctx.fillRect(8, 6, 7, 7);
    } else if (ck === "vending") {
        ctx.fillStyle = "#2b3244";
        ctx.beginPath();
        ctx.moveTo(-16, 20); ctx.lineTo(-16, -15); ctx.quadraticCurveTo(-16, -21, -10, -21);
        ctx.lineTo(10, -21); ctx.quadraticCurveTo(16, -21, 16, -15); ctx.lineTo(16, 20); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#14222e"; ctx.fillRect(-12, -15, 16, 20);
        const canCols = ["#e85d68", "#6ee7ff", "#e5c158", "#7cc496"];
        for (let r = 0; r < 3; r++) {
            for (let c = 0; c < 3; c++) {
                ctx.fillStyle = canCols[(r + c) % canCols.length];
                ctx.fillRect(-10 + c * 5, -13 + r * 6, 3.5, 4.5);
            }
        }
        ctx.fillStyle = "#e5c158"; ctx.fillRect(7, -12, 5, 9);
        ctx.fillStyle = "#0a0c12"; ctx.fillRect(-11, 9, 22, 7);
    } else if (ck === "helmets") {
        ctx.fillStyle = "#343846"; ctx.fillRect(-22, -9, 44, 18); ctx.strokeRect(-22, -9, 44, 18);
        for (const ox of [-13, 0, 13]) {
            ctx.fillStyle = "#eae4d4"; ctx.beginPath(); ctx.arc(ox, 0, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#1c2d3d"; ctx.fillRect(ox - 3.5, -2, 7, 3.5);
            ctx.fillStyle = "#9ce6f2"; ctx.fillRect(ox - 2.5, -1.5, 3, 1.5);
        }
    } else if (ck === "diorama") {
        ctx.fillStyle = "#2b303d"; ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "#d8b458"; ctx.lineWidth = 1.4;
        ctx.strokeRect(-8, -5, 10, 10);
        ctx.fillStyle = "rgba(156, 230, 242, 0.55)";
        ctx.beginPath(); ctx.arc(6, -5, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(6, -5, 5.5, -1.8, -0.4); ctx.stroke();
    } else if (ck === "window") {
        ctx.fillStyle = "#c9a461";
        ctx.beginPath(); ctx.arc(0, 4, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#3a4050";
        ctx.fillRect(-5, -9, 4, 11); ctx.fillRect(1, -9, 4, 11);
        ctx.strokeRect(-5, -9, 4, 11); ctx.strokeRect(1, -9, 4, 11);
        ctx.fillStyle = "#9ce6f2";
        ctx.fillRect(-4, -10, 2.5, 2); ctx.fillRect(2, -10, 2.5, 2);
    } else if (ck === "mug") {
        ctx.fillStyle = "#dfd7c5"; ctx.fillRect(-14, -9, 17, 19); ctx.strokeRect(-14, -9, 17, 19);
        ctx.fillStyle = "#8c3b3b"; ctx.fillRect(-14, -9, 3, 19);
        ctx.fillStyle = "#484c59"; ctx.fillRect(-9, -5, 9, 2); ctx.fillRect(-9, 0, 8, 2); ctx.fillRect(-9, 5, 6, 2);
        ctx.strokeStyle = "#dcd6c2"; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(13, 1, 3.5, -Math.PI / 2, Math.PI / 2); ctx.stroke();
        ctx.fillStyle = "#f4f0e6"; ctx.strokeStyle = "#08090c";
        ctx.beginPath(); ctx.arc(9, 1, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#4a2c1d"; ctx.beginPath(); ctx.arc(9, 1, 3.2, 0, Math.PI * 2); ctx.fill();
    } else {
        ctx.fillStyle = "#5c422f"; ctx.fillRect(-13, -10, 26, 20); ctx.strokeRect(-13, -10, 26, 20);
        ctx.fillStyle = "#efe8d8"; ctx.fillRect(-10, -8, 9, 16); ctx.fillRect(1, -8, 9, 16);
        ctx.fillStyle = "#5a625c"; ctx.fillRect(-8, -5, 5, 2); ctx.fillRect(-8, 0, 6, 2);
        ctx.fillStyle = "#9ce6f2"; ctx.beginPath(); ctx.arc(5.5, -1, 3, 0, Math.PI * 2); ctx.fill();
    }
}

export function drawSaphyStationProp(ctx, st, nowSec, bob, sprites) {
    const breath = Math.sin(nowSec * 3.6);
    const hopCycle = nowSec % 2.8;
    let hopY = 0, hopSquashX = 0, hopSquashY = 0;
    if (hopCycle < 0.36) {
        const u = hopCycle / 0.36;
        hopY = Math.sin(u * Math.PI) * 8;
        hopSquashX = -Math.sin(u * Math.PI) * 0.05;
        hopSquashY = Math.sin(u * Math.PI) * 0.07;
    } else if (hopCycle < 0.5) {
        const u = (hopCycle - 0.36) / 0.14;
        hopSquashX = Math.sin(u * Math.PI) * 0.08;
        hopSquashY = -Math.sin(u * Math.PI) * 0.08;
    }

    const bCycle = nowSec % 3.5;
    const isBlinking = (bCycle > 3.22 && bCycle < 3.36) || (Math.floor(nowSec / 3.5) % 3 === 0 && bCycle > 2.94 && bCycle < 3.06);
    const sprite = (isBlinking && sprites.saphyBlink?.complete && sprites.saphyBlink.naturalWidth > 0)
        ? sprites.saphyBlink
        : sprites.saphyIdle;

    const isGiantTv = st.id === "saphyniel";
    if (isGiantTv) {
        ctx.fillStyle = "#2a2d3a";
        ctx.fillRect(-86, -88, 14, 16);
        ctx.fillRect(72, -88, 14, 16);
        ctx.fillStyle = "rgba(0,0,0,0.48)";
        ctx.fillRect(-130, -72, 264, 148);

        for (const sx of [-132, 116]) {
            ctx.fillStyle = "#212430";
            ctx.strokeStyle = "#0b0d13";
            ctx.lineWidth = 2;
            ctx.fillRect(sx, -60, 16, 104);
            ctx.strokeRect(sx, -60, 16, 104);
            ctx.fillStyle = "#11131a";
            for (let gy = -50; gy <= 32; gy += 10) ctx.fillRect(sx + 4, gy, 8, 4);
        }

        ctx.beginPath();
        ctx.moveTo(-108, -76); ctx.lineTo(108, -76); ctx.lineTo(118, -66);
        ctx.lineTo(118, 50);   ctx.lineTo(108, 60);  ctx.lineTo(-108, 60);
        ctx.lineTo(-118, 50);  ctx.lineTo(-118, -66);
        ctx.closePath();
        ctx.fillStyle = "#181922"; ctx.fill();
        ctx.strokeStyle = st.tvOff ? "#4a4d5c" : "#dcd6c2";
        ctx.lineWidth = 2.8; ctx.stroke();

        ctx.fillStyle = st.tvOff ? "#050609" : "#090a0f";
        ctx.fillRect(-108, -66, 216, 114);
        ctx.strokeStyle = st.tvOff ? "rgba(120, 124, 138, 0.18)" : "rgba(220, 214, 194, 0.35)";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-108, -66, 216, 114);

        if (st.tvOff) {
            ctx.fillStyle = "#181922";
            ctx.strokeStyle = "#08090c";
            ctx.lineWidth = 2;
            ctx.fillRect(-94, 60, 188, 22);
            ctx.strokeRect(-94, 60, 188, 22);
            return;
        }

        if (st.tvAudioOnly) {
            ctx.fillStyle = "#0b1119";
            ctx.fillRect(-106, -64, 212, 110);
            ctx.strokeStyle = "#9ce6f2";
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            for (let wx = -92; wx <= 92; wx += 6) {
                const amp = 14 + Math.sin(nowSec * 11 + wx * 0.08) * 12;
                const wy = -10 + Math.sin(nowSec * 14 + wx * 0.16) * amp;
                if (wx === -92) ctx.moveTo(wx, wy);
                else ctx.lineTo(wx, wy);
            }
            ctx.stroke();
            ctx.strokeStyle = "rgba(244, 242, 234, 0.35)";
            ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.moveTo(45, -64); ctx.lineTo(22, -22); ctx.lineTo(38, 12); ctx.lineTo(14, 44); ctx.stroke();
            ctx.fillStyle = "#22232e"; ctx.strokeStyle = "#08090c"; ctx.lineWidth = 2;
            ctx.fillRect(-94, 60, 188, 22); ctx.strokeRect(-94, 60, 188, 22);
            ctx.fillStyle = (Math.floor(nowSec * 4) % 2 === 0) ? "#9ce6f2" : "#3a5c68";
            ctx.fillRect(92, -58, 7, 7);
            return;
        }

        const tvGlow = ctx.createRadialGradient(0, -10, 12, 0, -10, 95);
        tvGlow.addColorStop(0, "rgba(220, 214, 194, 0.15)");
        tvGlow.addColorStop(1, "rgba(9, 10, 15, 0)");
        ctx.fillStyle = tvGlow;
        ctx.fillRect(-106, -64, 212, 110);

        ctx.fillStyle = "#22232e";
        ctx.strokeStyle = "#08090c";
        ctx.lineWidth = 2;
        ctx.fillRect(-94, 60, 188, 22);
        ctx.strokeRect(-94, 60, 188, 22);
        ctx.fillStyle = "#dcd6c2"; ctx.fillRect(-72, 66, 92, 8);
        ctx.fillStyle = "#9ce6f2"; ctx.fillRect(36, 66, 36, 8);
        ctx.fillStyle = (Math.floor(nowSec * 3) % 2 === 0) ? "#e84858" : "#5e222a";
        ctx.fillRect(92, -58, 7, 7);
        ctx.strokeStyle = "rgba(156, 230, 242, 0.45)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let wx = -96; wx <= -52; wx += 4) {
            const wy = -46 + Math.sin(nowSec * 7 + wx * 0.2) * 5;
            if (wx === -96) ctx.moveTo(wx, wy);
            else ctx.lineTo(wx, wy);
        }
        ctx.stroke();
    }

    if (sprite?.complete && sprite.naturalWidth > 0) {
        const drawH = isGiantTv ? 96 : 64;
        const drawW = Math.round(drawH * (sprite.naturalWidth / sprite.naturalHeight));
        const sx = 1 - breath * 0.025 + hopSquashX;
        const sy = 1 + breath * 0.03 + hopSquashY;
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        const feetY = isGiantTv ? 45 : 22 - hopY;
        ctx.translate(0, feetY);
        ctx.scale(sx, sy);
        ctx.drawImage(sprite, -drawW / 2, -drawH, drawW, drawH);
        ctx.restore();
        if (isGiantTv) {
            ctx.fillStyle = "rgba(0, 0, 0, 0.16)";
            for (let sy2 = -64; sy2 < 46; sy2 += 4) ctx.fillRect(-106, sy2, 212, 1.5);
            if (st.hasNewMessage) {
                const pulse = 0.65 + Math.sin(nowSec * 5.5) * 0.35;
                ctx.save();
                ctx.globalAlpha = pulse;
                ctx.fillStyle = st.newMessageChannel === 1 ? "#e5c158" : "#9ce6f2";
                ctx.fillRect(-100, -60, 12, 12);
                ctx.fillStyle = "#08090c";
                ctx.fillRect(-95, -58, 2, 5);
                ctx.fillRect(-95, -51, 2, 2);
                ctx.restore();
            }
        }
    } else {
        ctx.strokeStyle = st.color;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(0, -20 + bob, 14, 4.5, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = "#151620";
        ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
}
