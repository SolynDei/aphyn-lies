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
    // Symmetric flat wall-mounted Bunker Portal (exact 108 x 84 footprint matching Theater & Reality!)
    const pulse = 0.58 + Math.sin(nowSec * 3.1) * 0.28;
    const wave = nowSec * 1.4;

    // Ground contact shadow + subtle cold ivory doorway spill
    ctx.fillStyle = "rgba(0, 0, 0, 0.50)";
    ctx.fillRect(-56, 36, 112, 12);
    ctx.fillStyle = `rgba(216, 208, 186, ${(0.09 + pulse * 0.06).toFixed(2)})`;
    ctx.fillRect(-48, 36, 96, 24);

    // Outer sculpted stone & brass wall-mounted frame (108 x 84: -54..54, -42..42)
    ctx.fillStyle = "#1b1e29"; ctx.strokeStyle = "#d8b458"; ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-54, 42); ctx.lineTo(-54, -26);
    ctx.lineTo(-44, -40); ctx.lineTo(44, -40); ctx.lineTo(54, -26);
    ctx.lineTo(54, 42); ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Inner recessed architectural stone border
    ctx.fillStyle = "#262b38"; ctx.fillRect(-46, -32, 92, 72);
    ctx.strokeStyle = "rgba(220, 214, 194, 0.35)"; ctx.lineWidth = 1.2;
    ctx.strokeRect(-46, -32, 92, 72);

    // Descending bunker portal stairwell with animated light wave cascading downward
    ctx.fillStyle = "#08090e"; ctx.fillRect(-42, -28, 84, 68);
    const stepBase = ["#11141c", "#181c26", "#202533", "#293040", "#333b4d", "#3d465a"];
    for (let i = 0; i < stepBase.length; i++) {
        const sy = -22 + i * 10;
        const inset = (stepBase.length - 1 - i) * 1.4;
        const ripple = Math.max(0, Math.sin(wave * 2.4 - i * 0.85));
        ctx.fillStyle = stepBase[i];
        ctx.fillRect(-40 + inset, sy, 80 - inset * 2, 9);
        // Burgundy center carpet strip echoing the Refugio
        ctx.fillStyle = i > 1 ? "#4c2630" : "#2b161c";
        ctx.fillRect(-18 + inset * 0.4, sy, 36 - inset * 0.8, 9);
        // Animated gilded step lip light strip
        ctx.fillStyle = `rgba(229, 193, 88, ${(0.22 + ripple * 0.48).toFixed(2)})`;
        ctx.fillRect(-40 + inset, sy + 7.4, 80 - inset * 2, 1.5);
    }

    // Twin heavy side pilasters & brass handrails + warm sconces
    for (const sx of [-52, 42]) {
        ctx.fillStyle = "#2a2f3f"; ctx.strokeStyle = "#0e1017"; ctx.lineWidth = 1.6;
        ctx.fillRect(sx, -26, 10, 68); ctx.strokeRect(sx, -26, 10, 68);
        ctx.fillStyle = "#d8b458";
        ctx.fillRect(sx + 1, -24, 8, 3);
        ctx.fillRect(sx + 1, 36, 8, 3);
        // Pulsing brass lantern sconce
        ctx.fillStyle = `rgba(255, 232, 178, ${(0.65 + pulse * 0.35).toFixed(2)})`;
        ctx.fillRect(sx + 2.5, -10, 5, 6);
    }

    // Keystone chess-pawn emblem plaque centered on top lintel (Zone 1 identity!)
    ctx.fillStyle = "#161922"; ctx.strokeStyle = "#e5c158"; ctx.lineWidth = 1.6;
    ctx.fillRect(-16, -44, 32, 14); ctx.strokeRect(-16, -44, 32, 14);
    ctx.fillStyle = "#f4f2ea";
    ctx.fillRect(-2, -41, 4, 4);
    ctx.fillRect(-4, -36.5, 8, 2);
    ctx.fillRect(-5, -34, 10, 2);

    // Floating drifting dust motes & subtle animated chevron inviting descent
    for (let m = 0; m < 4; m++) {
        const mx = -24 + m * 16 + Math.sin(nowSec * 1.3 + m * 2) * 4;
        const my = 32 - ((nowSec * 14 + m * 15) % 52);
        ctx.fillStyle = "rgba(244, 236, 214, 0.42)";
        ctx.fillRect(mx, my, 2, 2);
    }
    ctx.strokeStyle = `rgba(248, 242, 224, ${pulse.toFixed(2)})`;
    ctx.lineWidth = 2.2;
    const chY = Math.sin(nowSec * 3.5) * 2.4;
    ctx.beginPath(); ctx.moveTo(-9, 10 + chY); ctx.lineTo(0, 1 + chY); ctx.lineTo(9, 10 + chY); ctx.stroke();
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

export function drawPilotConsoleProp(ctx, st, nowSec) {
    // Compact personal CRT terminal matching Saphyniel's big Monitoring console
    ctx.fillStyle = "rgba(0,0,0,0.42)";
    ctx.fillRect(-24, -18, 50, 34);
    ctx.fillStyle = "#222633";
    ctx.strokeStyle = st.tvOff ? "#4c5060" : "#dcd6c2";
    ctx.lineWidth = 2;
    ctx.fillRect(-24, -22, 48, 32);
    ctx.strokeRect(-24, -22, 48, 32);

    ctx.fillStyle = st.tvOff ? "#06080d" : "#0b121c";
    ctx.fillRect(-19, -17, 38, 20);
    if (!st.tvOff) {
        if (st.tvAudioOnly) {
            ctx.strokeStyle = "#9ce6f2";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            for (let wx = -15; wx <= 15; wx += 4) {
                const wy = -7 + Math.sin(nowSec * 12 + wx * 0.4) * 5;
                if (wx === -15) ctx.moveTo(wx, wy); else ctx.lineTo(wx, wy);
            }
            ctx.stroke();
        } else {
            ctx.fillStyle = "rgba(156, 230, 242, 0.24)";
            ctx.fillRect(-17, -15, 34, 16);
            ctx.fillStyle = "#9ce6f2";
            ctx.fillRect(-13, -12, 16, 2.5);
            ctx.fillRect(-13, -7, 22, 2.5);
            ctx.fillStyle = "#e5c158";
            ctx.fillRect(-13, -2, 10, 2.5);
            // Tiny glowing status LED
            ctx.fillStyle = st.hasNewMessage && (Math.floor(nowSec * 4) % 2 === 0) ? "#e5c158" : "#6ee7ff";
            ctx.fillRect(15, -19, 4, 4);
        }
    }
    // Keyboard tray base
    ctx.fillStyle = "#323746";
    ctx.strokeStyle = "#0e1017";
    ctx.lineWidth = 1.6;
    ctx.fillRect(-20, 9, 40, 8);
    ctx.strokeRect(-20, 9, 40, 8);
    ctx.fillStyle = st.tvOff ? "#464a58" : "#9ce6f2";
    for (let kx = -15; kx <= 11; kx += 6) ctx.fillRect(kx, 11.5, 4, 3);
}

export function drawPilotMemoriesProp(ctx, st, nowSec) {
    // Glass-and-brass Relicario vitrine case displaying unlocked Memory CG slots
    const unlocked = Math.max(0, Math.min(5, st.unlockedCount || 0));
    ctx.fillStyle = "rgba(0,0,0,0.42)";
    ctx.fillRect(-26, -18, 54, 36);
    ctx.fillStyle = "#2d2420";
    ctx.strokeStyle = "#d8b458";
    ctx.lineWidth = 2;
    ctx.fillRect(-26, -22, 52, 34);
    ctx.strokeRect(-26, -22, 52, 34);

    // Glass dome interior
    ctx.fillStyle = "#101724";
    ctx.fillRect(-21, -17, 42, 24);
    ctx.strokeStyle = "rgba(156, 230, 242, 0.36)";
    ctx.lineWidth = 1;
    ctx.strokeRect(-21, -17, 42, 24);

    const slotCols = ["#9ce6f2", "#e5c158", "#f4f2ea", "#7ee8fa", "#e8a0b0"];
    for (let i = 0; i < 5; i++) {
        const sx = -16 + i * 8;
        const isOn = i < unlocked;
        if (isOn) {
            const p = 0.7 + Math.sin(nowSec * 3.2 + i) * 0.3;
            ctx.fillStyle = slotCols[i];
            ctx.globalAlpha = p;
            ctx.fillRect(sx - 2.5, -10, 5, 10);
            ctx.globalAlpha = 1;
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(sx - 1, -8, 2, 2);
        } else {
            ctx.fillStyle = "#283042";
            ctx.fillRect(sx - 2, -8, 4, 8);
        }
    }
    // Glass diagonal sheen
    ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-16, 4); ctx.lineTo(-4, -14); ctx.stroke();
}

export function drawPilotCollectiblesProp(ctx, st, nowSec) {
    // Cozy walnut shelf displaying unlocked M3R collectibles, outfits & chess trophies
    const total = (st.colCount || 0) + (st.outfitCount || 0) + (st.chessCount || 0);
    ctx.fillStyle = "rgba(0,0,0,0.38)";
    ctx.fillRect(-26, -15, 54, 34);
    ctx.fillStyle = "#4b3527";
    ctx.strokeStyle = "#16100d";
    ctx.lineWidth = 2;
    ctx.fillRect(-26, -18, 52, 32);
    ctx.strokeRect(-26, -18, 52, 32);
    ctx.fillStyle = "#241913";
    ctx.fillRect(-22, -13, 44, 10);
    ctx.fillRect(-22, 0, 44, 10);

    // Top row: collectible trinkets
    for (let i = 0; i < 4; i++) {
        const tx = -16 + i * 10.5;
        ctx.fillStyle = i < (st.colCount || 0) ? (i % 2 === 0 ? "#e5c158" : "#9ce6f2") : "#362b26";
        ctx.fillRect(tx - 2.5, -10, 5, 6);
    }
    // Bottom row: outfits + chess crown pip
    const botItems = [
        (st.outfitCount || 0) > 0 ? "#e8a0b0" : "#362b26",
        (st.outfitCount || 0) > 1 ? "#ff5c72" : "#362b26",
        (st.chessCount || 0) > 0 ? "#f4f2ea" : "#362b26",
        (st.chessCount || 0) >= 4 ? "#e5c158" : "#362b26"
    ];
    botItems.forEach((col, i) => {
        const tx = -16 + i * 10.5;
        ctx.fillStyle = col;
        ctx.fillRect(tx - 2.5, 3, 5, 6);
    });
    if (total > 0) {
        const gl = 0.2 + Math.sin(nowSec * 3.8) * 0.12;
        ctx.fillStyle = `rgba(156, 230, 242, ${gl.toFixed(2)})`;
        ctx.beginPath(); ctx.arc(0, -2, 24, 0, Math.PI * 2); ctx.fill();
    }
}

export function drawPilotBedProp(ctx, st, nowSec) {
    // Subtle glowing pilot logbook resting on the bunk blanket
    const p = 0.45 + Math.sin(nowSec * 2.8) * 0.25;
    ctx.fillStyle = `rgba(229, 193, 88, ${(p * 0.16).toFixed(2)})`;
    ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = "rgba(0, 0, 0, 0.34)";
    ctx.fillRect(-9, -10, 20, 24);
    ctx.fillStyle = "#1c2434";
    ctx.strokeStyle = "#e5c158";
    ctx.lineWidth = 1.6;
    ctx.fillRect(-10, -12, 20, 24);
    ctx.strokeRect(-10, -12, 20, 24);
    ctx.fillStyle = "#9ce6f2";
    ctx.fillRect(-6, -8, 12, 2);
    ctx.fillStyle = "#dcd6c2";
    ctx.fillRect(-6, -3, 12, 1.8);
    ctx.fillRect(-6, 1, 9, 1.8);
    ctx.fillRect(-6, 5, 11, 1.8);
}

export function drawM3RTableBlueprintProp(ctx, st, nowSec) {
    // Cozy glowing blueprint placard marking the purchasable M3R café counter spot
    const p = 0.55 + Math.sin(nowSec * 3.4) * 0.28;
    ctx.fillStyle = `rgba(229, 201, 122, ${(p * 0.18).toFixed(2)})`;
    ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill();

    // Wooden folding sign base
    ctx.fillStyle = "rgba(0, 0, 0, 0.36)";
    ctx.fillRect(-16, 10, 34, 8);
    ctx.fillStyle = "#182434";
    ctx.strokeStyle = `rgba(229, 201, 122, ${(0.72 + p * 0.28).toFixed(2)})`;
    ctx.lineWidth = 2;
    ctx.fillRect(-16, -14, 32, 26);
    ctx.strokeRect(-16, -14, 32, 26);

    // Mini blueprint grid lines inside sign
    ctx.strokeStyle = "rgba(156, 230, 242, 0.22)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-12, -4); ctx.lineTo(12, -4);
    ctx.moveTo(-12, 4); ctx.lineTo(12, 4);
    ctx.moveTo(0, -11); ctx.lineTo(0, 9);
    ctx.stroke();

    // Crisp pixel-art coffee mug emblem + drifting steam pixels
    ctx.fillStyle = "#f4f2ea";
    ctx.fillRect(-5, -2, 9, 8);
    ctx.fillRect(4, 0, 3, 4);
    ctx.fillStyle = "#6e4e3a";
    ctx.fillRect(-4, -1, 7, 2);
    const sy = -6 - Math.floor((nowSec * 3) % 3) * 2;
    ctx.fillStyle = `rgba(156, 230, 242, ${p.toFixed(2)})`;
    ctx.fillRect(-3, sy, 2, 3);
    ctx.fillRect(1, sy - 1, 2, 3);
}
