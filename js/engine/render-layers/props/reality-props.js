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
    // Symmetric flat wall-mounted Simulation Arch (exact 108 x 84 footprint matching Bunker & Theater!)
    const isLocked = Boolean(st?.locked);
    const pulse = isLocked ? (0.35 + Math.sin(nowSec * 2.0) * 0.14) : (0.58 + Math.sin(nowSec * 3.2) * 0.30);

    ctx.fillStyle = "rgba(0, 0, 0, 0.50)";
    ctx.fillRect(-56, 36, 112, 12);
    if (!isLocked) {
        ctx.fillStyle = `rgba(110, 231, 255, ${(0.10 + pulse * 0.08).toFixed(2)})`;
        ctx.fillRect(-48, 36, 96, 24);
    }

    // Outer obsidian-steel frame with cyan & brass accents (108 x 84: -54..54, -40..42)
    ctx.fillStyle = isLocked ? "#13161f" : "#141a26";
    ctx.strokeStyle = isLocked ? "#4f6270" : "#9ce6f2";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-54, 42); ctx.lineTo(-54, -26);
    ctx.lineTo(-44, -40); ctx.lineTo(44, -40); ctx.lineTo(54, -26);
    ctx.lineTo(54, 42); ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Inner recessed live LED simulation viewport (or dormant powered-off screen when locked)
    ctx.fillStyle = "#080d14"; ctx.fillRect(-44, -30, 88, 70);
    if (isLocked) {
        ctx.fillStyle = "#0d121a"; ctx.fillRect(-40, -26, 80, 62);
        ctx.strokeStyle = "rgba(110, 145, 165, 0.12)"; ctx.lineWidth = 1;
        for (let gy = -18; gy <= 30; gy += 8) {
            ctx.beginPath(); ctx.moveTo(-40, gy); ctx.lineTo(40, gy); ctx.stroke();
        }
        // Crossed steel lock bars & centered padlock emblem
        ctx.strokeStyle = "#3f4c5a"; ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(-40, -10); ctx.lineTo(40, 26);
        ctx.moveTo(40, -10); ctx.lineTo(-40, 26);
        ctx.stroke();
        ctx.fillStyle = "#202a36"; ctx.strokeStyle = "#5b7d88"; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(0, 6, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = `rgba(156, 230, 242, ${pulse.toFixed(2)})`; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 2, 4, Math.PI, 0); ctx.stroke();
        ctx.fillStyle = `rgba(156, 230, 242, ${(0.45 + pulse * 0.4).toFixed(2)})`;
        ctx.fillRect(-5, 3, 10, 8);
        ctx.fillStyle = "#101620"; ctx.fillRect(-1.5, 5.5, 3, 3.5);
    } else {
        const sky = ctx.createLinearGradient(0, -28, 0, 38);
        sky.addColorStop(0, "rgba(74, 152, 206, 0.55)");
        sky.addColorStop(0.52, "rgba(116, 198, 178, 0.44)");
        sky.addColorStop(0.58, "rgba(68, 134, 92, 0.52)");
        sky.addColorStop(1, "rgba(18, 28, 36, 0.90)");
        ctx.fillStyle = sky; ctx.fillRect(-40, -26, 80, 62);

        // Distant simulated sun/moon & LED tile grid lines
        ctx.fillStyle = "rgba(244, 248, 255, 0.65)";
        ctx.beginPath(); ctx.arc(-18, -12, 6, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "rgba(110, 231, 255, 0.22)"; ctx.lineWidth = 1;
        for (let gx = -24; gx <= 24; gx += 16) { ctx.beginPath(); ctx.moveTo(gx, -26); ctx.lineTo(gx, 36); ctx.stroke(); }
        for (let gy = -10; gy <= 22; gy += 16) { ctx.beginPath(); ctx.moveTo(-40, gy); ctx.lineTo(40, gy); ctx.stroke(); }

        // Animated rising CRT scanline + subtle glitch spark flicker on broken tile corner
        const scanY = -26 + ((nowSec * 38) % 62);
        ctx.fillStyle = "rgba(196, 246, 255, 0.26)";
        ctx.fillRect(-40, scanY, 80, 2.6);

        ctx.fillStyle = "#161a24"; ctx.fillRect(14, 12, 26, 24);
        const gl = Math.floor(nowSec * 12);
        ctx.fillStyle = gl % 3 === 0 ? "#ff9b42" : "#ff5c72";
        ctx.fillRect(18, 18, gl % 2 === 0 ? 11 : 7, 2.2);
        ctx.fillStyle = gl % 4 === 0 ? "#ffffff" : "#6ee7ff";
        ctx.fillRect(20, 25, gl % 3 === 0 ? 14 : 9, 2.2);
    }

    // Side steel pilasters & pulsing vertical LED strips
    for (const sx of [-52, 42]) {
        ctx.fillStyle = isLocked ? "#1c222c" : "#202838"; ctx.strokeStyle = "#0a0e14"; ctx.lineWidth = 1.6;
        ctx.fillRect(sx, -26, 10, 68); ctx.strokeRect(sx, -26, 10, 68);
        ctx.fillStyle = isLocked ? "#2a3542" : `rgba(110, 231, 255, ${(0.45 + pulse * 0.5).toFixed(2)})`;
        ctx.fillRect(sx + 3.5, -18, 3, 48);
    }

    // Keystone diamond screen plaque (Zone 3 identity!)
    ctx.fillStyle = "#0e1522"; ctx.strokeStyle = isLocked ? "#4f6270" : "#9ce6f2"; ctx.lineWidth = 1.6;
    ctx.fillRect(-16, -44, 32, 14); ctx.strokeRect(-16, -44, 32, 14);
    ctx.fillStyle = isLocked ? "#485e6c" : "#6ee7ff";
    ctx.beginPath(); ctx.moveTo(0, -41.5); ctx.lineTo(5, -37); ctx.lineTo(0, -32.5); ctx.lineTo(-5, -37); ctx.closePath(); ctx.fill();

    // Animated drifting data pixels & chevron (unlocked only)
    if (!isLocked) {
        for (let m = 0; m < 4; m++) {
            const mx = -24 + m * 16 + Math.cos(nowSec * 1.6 + m * 2) * 3;
            const my = 32 - ((nowSec * 18 + m * 14) % 52);
            ctx.fillStyle = "rgba(156, 230, 242, 0.52)";
            ctx.fillRect(mx, my, 2, 2);
        }
        ctx.strokeStyle = `rgba(244, 252, 255, ${pulse.toFixed(2)})`;
        ctx.lineWidth = 2.2;
        const chY = Math.sin(nowSec * 3.5) * 2.4;
        ctx.beginPath(); ctx.moveTo(-9, 10 + chY); ctx.lineTo(0, 1 + chY); ctx.lineTo(9, 10 + chY); ctx.stroke();
    }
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
