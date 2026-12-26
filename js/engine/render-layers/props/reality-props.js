// Zona 3 — «La Realidad» Dedicated Props (Simulation Pillars, Exit Monolith, Backstage Doors & Refugio Portal)

export function drawRealityPillarProp(ctx, st, nowSec, bob) {
    const state = st.pillarState || "locked";
    const isCleared = state === "cleared";
    const isActive = state === "active";
    const isCleanup = state === "cleanup";
    const chargePct = isCleared ? 1 : (isCleanup ? 1 : Math.max(0, Math.min(1, (st.charge || 0) / 100)));
    const pulse = 0.55 + Math.sin(nowSec * (isActive || isCleanup ? 7.5 : 3.4)) * 0.35;
    const activeCol = st.zoneStatus === "drain"
        ? "#ff5c72"
        : (st.zoneStatus === "outer" ? "#f5c266" : (st.zoneStatus === "mid" ? "#9ce6f2" : "#98dbab"));
    const col = isCleared ? "#98dbab" : (isCleanup ? "#ffe28a" : (isActive ? activeCol : (st.color || "#9ce6f2")));

    // Soft glowing floor pool around pillar base
    const gl = ctx.createRadialGradient(0, 8, 6, 0, 8, isActive ? 72 : 52);
    gl.addColorStop(0, isCleared ? "rgba(152, 219, 171, 0.28)" : (isActive ? "rgba(255, 92, 114, 0.34)" : "rgba(156, 230, 242, 0.26)"));
    gl.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = gl;
    ctx.beginPath(); ctx.ellipse(0, 8, isActive ? 72 : 52, isActive ? 48 : 34, 0, 0, Math.PI * 2); ctx.fill();

    // Octagonal brushed-steel simulation socket
    ctx.fillStyle = "#181d26";
    ctx.strokeStyle = "#3a4252";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-26, 2); ctx.lineTo(-14, -10); ctx.lineTo(14, -10); ctx.lineTo(26, 2);
    ctx.lineTo(26, 16); ctx.lineTo(14, 24); ctx.lineTo(-14, 24); ctx.lineTo(-26, 16);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Corner brass/cyan cable sockets running into floor
    ctx.strokeStyle = isCleared ? "#4e8c68" : (isActive ? "#a83244" : "#3a6e82");
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-24, 14); ctx.lineTo(-34, 22);
    ctx.moveTo(24, 14);  ctx.lineTo(34, 22);
    ctx.stroke();

    // Inner status ring
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.8;
    ctx.globalAlpha = 0.6 + pulse * 0.35;
    ctx.beginPath(); ctx.ellipse(0, 7, 19, 10, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;

    // Towering screen-glass obelisk rising from the socket
    const lift = bob * (isActive ? 1.15 : 0.65);
    ctx.fillStyle = "#12161f";
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-11, 6 + lift);
    ctx.lineTo(-14, -34 + lift);
    ctx.lineTo(0, -56 + lift);
    ctx.lineTo(14, -34 + lift);
    ctx.lineTo(11, 6 + lift);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Scanline screen core inside the obelisk (fills vertically from 0% -> 100% during defense!)
    ctx.fillStyle = "#18202c";
    ctx.fillRect(-8, -36 + lift, 16, 36);
    const fillH = Math.round(36 * (isActive || isCleanup ? chargePct : (isCleared ? 1 : 0.38)));
    ctx.fillStyle = col;
    ctx.globalAlpha = isCleared ? 0.55 : (0.38 + pulse * 0.35);
    ctx.fillRect(-8, -fillH + lift, 16, fillH);
    ctx.globalAlpha = 1;
    for (let sy = -34; sy <= -4; sy += 6) {
        ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
        ctx.fillRect(-8, sy + lift, 16, 1.4);
    }

    // Center crystal icon inside pillar
    ctx.fillStyle = "#ffffff";
    if (isCleared) {
        ctx.strokeStyle = "#98dbab";
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(-6, -18 + lift); ctx.lineTo(-1, -12 + lift); ctx.lineTo(7, -24 + lift);
        ctx.stroke();
    } else {
        ctx.beginPath();
        ctx.moveTo(0, -28 + lift); ctx.lineTo(6, -18 + lift); ctx.lineTo(0, -8 + lift); ctx.lineTo(-6, -18 + lift);
        ctx.closePath();
        ctx.fill();
    }

    // Floating beckoning diamond tip above pillar
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(0, -70 + lift * 1.4); ctx.lineTo(5, -63 + lift * 1.4); ctx.lineTo(0, -56 + lift * 1.4); ctx.lineTo(-5, -63 + lift * 1.4);
    ctx.closePath();
    ctx.fill();
}

export function drawRealityExitProp(ctx, st, nowSec, bob) {
    const unlocked = Boolean(st.unlocked);
    const done = st.clearedCount || 0;
    const total = Math.max(1, st.totalCount || 2);
    const pulse = 0.58 + Math.sin(nowSec * 3.8) * 0.34;
    const col = unlocked ? "#9ce6f2" : "#7c8496";

    // Ground platform
    ctx.fillStyle = "#161a24";
    ctx.strokeStyle = unlocked ? "#9ce6f2" : "#444c5e";
    ctx.lineWidth = 2.6;
    ctx.fillRect(-52, -4, 104, 30);
    ctx.strokeRect(-52, -4, 104, 30);

    // Tall Twin Projection Frame Pillars
    ctx.fillStyle = "#1d2230";
    ctx.strokeStyle = "#08090c";
    ctx.lineWidth = 2.2;
    ctx.fillRect(-48, -68, 18, 74); ctx.strokeRect(-48, -68, 18, 74);
    ctx.fillRect(30, -68, 18, 74);  ctx.strokeRect(30, -68, 18, 74);
    // Overhead steel gantry lintel
    ctx.fillRect(-56, -80, 112, 16); ctx.strokeRect(-56, -80, 112, 16);

    // Segment LED progress bar showing exact pillars unlocked (e.g., 1/2 -> 2/2!)
    const segW = Math.floor(72 / total);
    for (let i = 0; i < total; i++) {
        const lit = i < done;
        ctx.fillStyle = lit ? "#98dbab" : "#262c3a";
        ctx.fillRect(-36 + i * segW + 2, -75, segW - 4, 6);
    }

    if (unlocked) {
        // Shimmering open simulation doorway
        const g = ctx.createRadialGradient(0, -26, 4, 0, -26, 56);
        g.addColorStop(0, `rgba(210, 248, 255, ${(0.58 * pulse).toFixed(2)})`);
        g.addColorStop(0.55, `rgba(110, 231, 255, ${(0.28 * pulse).toFixed(2)})`);
        g.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = g;
        ctx.fillRect(-34, -64, 68, 70);

        ctx.fillStyle = "rgba(18, 42, 58, 0.85)";
        ctx.fillRect(-30, -64, 60, 62);
        // Vertical pixel scan bars inside portal
        for (let sx = -24; sx <= 20; sx += 8) {
            ctx.fillStyle = `rgba(156, 230, 242, ${(0.25 + ((nowSec * 3 + sx * 0.1) % 0.4)).toFixed(2)})`;
            ctx.fillRect(sx, -62, 3, 58);
        }
        // Beckoning chevron
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-10, -24 + bob * 0.5); ctx.lineTo(0, -34 + bob * 0.5); ctx.lineTo(10, -24 + bob * 0.5);
        ctx.stroke();
    } else {
        // Sealed dark screen with horizontal glitch bars
        ctx.fillStyle = "#0b0e14";
        ctx.fillRect(-30, -64, 60, 62);
        ctx.strokeStyle = "rgba(156, 168, 192, 0.35)";
        ctx.lineWidth = 1.6;
        for (let sy = -52; sy <= -10; sy += 12) {
            ctx.beginPath(); ctx.moveTo(-26, sy); ctx.lineTo(26, sy); ctx.stroke();
        }
        ctx.fillStyle = col;
        ctx.fillRect(-6, -38, 12, 14);
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, -38, 5, Math.PI, 0); ctx.stroke();
    }
}

export function drawRealityPortalArch(ctx, st, nowSec, bob) {
    // Discreet Simulation Arch inside Refugio Central Salón (mirror of Theater velvet arch!)
    const pulse = 0.55 + Math.sin(nowSec * 3.2) * 0.32;
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.fillRect(-50, -34, 100, 72);
    ctx.fillStyle = "#0b1018";
    ctx.fillRect(-44, -24, 88, 58);
    // Mini simulated sky-green screen inside archway
    const gr = ctx.createLinearGradient(0, -22, 0, 32);
    gr.addColorStop(0, "rgba(130, 196, 224, 0.48)");
    gr.addColorStop(0.55, "rgba(92, 168, 120, 0.42)");
    gr.addColorStop(1, "rgba(22, 26, 36, 0.85)");
    ctx.fillStyle = gr;
    ctx.fillRect(-38, -18, 76, 48);
    // Subtle damaged glitch corner inside the arch preview
    ctx.fillStyle = "#181a24";
    ctx.fillRect(14, 10, 24, 20);
    ctx.fillStyle = "#ff9b42";
    ctx.fillRect(18, 16, 8, 2);
    ctx.fillStyle = "#6ee7ff";
    ctx.fillRect(22, 22, 10, 2);
    // Steel frame + corner LEDs
    ctx.strokeStyle = "#9ce6f2";
    ctx.lineWidth = 2.6;
    ctx.strokeRect(-44, -24, 88, 58);
    ctx.fillStyle = `rgba(156, 230, 242, ${(0.5 + pulse * 0.45).toFixed(2)})`;
    ctx.fillRect(-46, -26, 6, 6);
    ctx.fillRect(40, -26, 6, 6);
    // Chevron
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-8, 10 + bob * 0.35); ctx.lineTo(0, 1 + bob * 0.35); ctx.lineTo(8, 10 + bob * 0.35);
    ctx.stroke();
}

export function drawRealityInterProps(ctx, st, nowSec, bob) {
    const kind = st.propKind;
    if (kind === "reality_inter_door") {
        drawRealityExitProp(ctx, { ...st, unlocked: true, clearedCount: 1, totalCount: 1 }, nowSec, bob);
        return;
    }
    if (kind === "reality_heal") {
        const done = Boolean(st.claimed);
        const col = done ? "#5e6878" : "#98dbab";
        ctx.fillStyle = "#181d26"; ctx.strokeStyle = col; ctx.lineWidth = 2.2;
        ctx.fillRect(-20, -18, 40, 34); ctx.strokeRect(-20, -18, 40, 34);
        ctx.fillStyle = col;
        ctx.fillRect(-3, -10 + bob * 0.25, 6, 18);
        ctx.fillRect(-9, -4 + bob * 0.25, 18, 6);
        return;
    }
    if (kind === "reality_console") {
        const blink = Math.floor(nowSec * 3) % 2 === 0;
        ctx.fillStyle = "#1b202b"; ctx.strokeStyle = "#9ce6f2"; ctx.lineWidth = 2;
        ctx.fillRect(-24, -22, 48, 40); ctx.strokeRect(-24, -22, 48, 40);
        ctx.fillStyle = "#0e1520";
        ctx.fillRect(-18, -16, 36, 18);
        ctx.fillStyle = blink ? "#9ce6f2" : "#3a6e82";
        ctx.fillRect(-14, -12, 16, 2);
        ctx.fillRect(-14, -6, 24, 2);
        ctx.fillStyle = "#ff9b42";
        ctx.fillRect(10, 8, 5, 5);
    }
}
