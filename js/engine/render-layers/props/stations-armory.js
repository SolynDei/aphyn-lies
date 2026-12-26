// Armory Shrine Pedestals (Weapons & Skills), Subterranean Greenhouse Patches & Monolith Altar

export function drawArmoryPedestalProp(ctx, st, nowSec, bob) {
    const equipped = Boolean(st.equipped);
    const unlocked = st.unlocked !== false;
    const glowCol = equipped ? "#e5c158" : (unlocked ? "#9ce6f2" : "#6e7285");
    const pulse = 0.35 + Math.sin(nowSec * 3.8 + st.x * 0.02) * 0.2;

    const drawOctBase = (rx, ry, b) => {
        ctx.beginPath();
        ctx.moveTo(-rx + b, -ry); ctx.lineTo(rx - b, -ry); ctx.lineTo(rx, -ry + b);
        ctx.lineTo(rx, ry - b);   ctx.lineTo(rx - b, ry);  ctx.lineTo(-rx + b, ry);
        ctx.lineTo(-rx, ry - b);  ctx.lineTo(-rx, -ry + b);
        ctx.closePath();
    };
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.save(); ctx.translate(2, 4); drawOctBase(29, 23, 8); ctx.fill(); ctx.restore();

    drawOctBase(29, 23, 8);
    ctx.fillStyle = "#191c26"; ctx.fill();
    ctx.strokeStyle = glowCol; ctx.lineWidth = equipped ? 2.6 : 1.8; ctx.stroke();

    ctx.strokeStyle = equipped ? "rgba(229, 193, 88, 0.45)" : "rgba(156, 230, 242, 0.25)";
    ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.arc(0, -2, 16, 0, Math.PI * 2); ctx.stroke();

    if (equipped || unlocked) {
        ctx.fillStyle = equipped ? `rgba(229, 193, 88, ${(pulse * 0.55).toFixed(2)})` : `rgba(156, 230, 242, ${(pulse * 0.35).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(0, -4, 22, 0, Math.PI * 2); ctx.fill();
    }

    ctx.save();
    ctx.translate(0, -5 + bob * 0.6);
    ctx.fillStyle = unlocked ? "#f4f2ea" : "#4b4e5e";
    ctx.strokeStyle = "#08090c";
    ctx.lineWidth = 1.9;
    if (st.weaponId === "pulse") {
        ctx.fillStyle = unlocked ? "#191c26" : "#3a3d4c";
        ctx.fillRect(-15, -1, 24, 7); ctx.strokeRect(-15, -1, 24, 7);
        ctx.beginPath(); ctx.moveTo(-11, 5); ctx.lineTo(-15, 11); ctx.lineTo(-9, 11); ctx.lineTo(-5, 5); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = unlocked ? "#f4f2ea" : "#56596a";
        ctx.beginPath();
        ctx.moveTo(-16, -6); ctx.lineTo(13, -6); ctx.lineTo(18, -2); ctx.lineTo(18, 2); ctx.lineTo(-13, 2);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = unlocked ? "#9ce6f2" : "#6c7082";
        ctx.fillRect(-5, -3.5, 16, 2.6);
        ctx.fillStyle = unlocked ? "#ffffff" : "#808498";
        ctx.fillRect(15, -1.5, 4, 2.5);
        ctx.fillStyle = unlocked ? "#e5c158" : "#686c7c";
        ctx.fillRect(-11, -8.5, 5, 3);
    } else if (st.weaponId === "shotgun") {
        ctx.fillStyle = unlocked ? "#1b1d26" : "#383b4a";
        ctx.fillRect(-17, -6, 26, 12); ctx.strokeRect(-17, -6, 26, 12);
        ctx.fillStyle = unlocked ? "#ede6d6" : "#525566";
        ctx.fillRect(-15, -7, 20, 6); ctx.strokeRect(-15, -7, 20, 6);
        ctx.fillStyle = unlocked ? "#d8d2c0" : "#4b4e5e";
        ctx.fillRect(7, -8, 12, 5.5); ctx.strokeRect(7, -8, 12, 5.5);
        ctx.fillRect(7, 2.5, 12, 5.5); ctx.strokeRect(7, 2.5, 12, 5.5);
        ctx.fillStyle = "#12141c";
        ctx.fillRect(17, -8.5, 3, 6.5); ctx.fillRect(17, 2, 3, 6.5);
        ctx.fillStyle = unlocked ? "#d89c4a" : "#606474";
        ctx.fillRect(-12, -5, 3, 3); ctx.fillRect(-7, -5, 3, 3); ctx.fillRect(-2, -5, 3, 3);
        ctx.fillStyle = unlocked ? "#ff8c38" : "#606474";
        ctx.fillRect(-5, 0.5, 9, 3.5);
        ctx.fillStyle = unlocked ? "#ffe596" : "#74788a";
        ctx.fillRect(-2, 1.3, 4, 1.8);
    } else if (st.weaponId === "lance") {
        ctx.save();
        ctx.rotate(-0.34);
        ctx.fillStyle = unlocked ? "#181a24" : "#3b3e4c";
        ctx.fillRect(-22, -2, 24, 4); ctx.strokeRect(-22, -2, 24, 4);
        ctx.fillStyle = unlocked ? "#e5c158" : "#646878";
        ctx.fillRect(-18, -2.2, 3, 4.4); ctx.fillRect(-10, -2.2, 3, 4.4);
        ctx.beginPath(); ctx.moveTo(-25, 0); ctx.lineTo(-21, -3.5); ctx.lineTo(-19, 0); ctx.lineTo(-21, 3.5); ctx.closePath(); ctx.fill();
        ctx.fillStyle = unlocked ? "#e5c158" : "#686c7c";
        ctx.beginPath();
        ctx.moveTo(0, -8); ctx.lineTo(5, -2.5); ctx.lineTo(5, 2.5); ctx.lineTo(0, 8); ctx.lineTo(-2, 2); ctx.lineTo(-2, -2);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = unlocked ? "#f7f9fc" : "#565a6b";
        ctx.beginPath();
        ctx.moveTo(4, -5.5); ctx.lineTo(24, 0); ctx.lineTo(4, 5.5); ctx.lineTo(8, 0);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = unlocked ? "#6ee7ff" : "#6e7285";
        ctx.beginPath(); ctx.moveTo(7, -1.6); ctx.lineTo(20, 0); ctx.lineTo(7, 1.6); ctx.closePath(); ctx.fill();
        ctx.restore();
    } else if (st.weaponId === "katana") {
        ctx.save();
        ctx.rotate(-0.42);
        ctx.fillStyle = unlocked ? "#ffffff" : "#4b4e5e";
        ctx.beginPath();
        ctx.moveTo(-8, -2); ctx.lineTo(19, -2.5); ctx.lineTo(23, 0); ctx.lineTo(17, 2); ctx.lineTo(-8, 2);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#0c0d12";
        ctx.fillRect(-10, -5.5, 3.2, 11);
        ctx.fillStyle = "#181922";
        ctx.fillRect(-20, -2, 10, 4);
        ctx.fillStyle = "#f4f2ea";
        ctx.fillRect(-18, -1, 2, 2); ctx.fillRect(-14, -1, 2, 2);
        ctx.restore();
    } else if (st.weaponId === "pod") {
        ctx.strokeStyle = unlocked ? "#5c6070" : "#4b4e5e";
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(4, -9); ctx.lineTo(6, -16); ctx.stroke();
        ctx.fillStyle = unlocked ? "#ff3b4e" : "#6e7285";
        ctx.fillRect(5, -17, 2.5, 2.5);
        ctx.fillStyle = unlocked ? "#161820" : "#3a3d4c";
        ctx.strokeStyle = "#050609"; ctx.lineWidth = 1.8;
        ctx.fillRect(-9, -9, 18, 15); ctx.strokeRect(-9, -9, 18, 15);
        ctx.fillStyle = "#08090e"; ctx.fillRect(-6, -5, 12, 5);
        ctx.fillStyle = unlocked ? "#ff3b4e" : "#5e6270"; ctx.fillRect(-4, -3.5, 8, 2);
        ctx.fillStyle = unlocked ? "#b82234" : "#4b4e5e"; ctx.fillRect(-5, 2.5, 10, 1.5);
        ctx.strokeStyle = unlocked ? "#3c404e" : "#5e6270"; ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-5, 6); ctx.lineTo(-8, 12); ctx.lineTo(-5, 14);
        ctx.moveTo(5, 6); ctx.lineTo(8, 12); ctx.lineTo(5, 14);
        ctx.stroke();
    } else if (st.skillId === "greatsword") {
        ctx.save();
        ctx.rotate(-0.56);
        ctx.fillStyle = unlocked ? "#161822" : "#3a3d4c";
        ctx.fillRect(-23, -2.5, 4, 5);
        ctx.fillStyle = unlocked ? "#e5c158" : "#6c7082";
        ctx.fillRect(-22, -1.5, 2, 3);
        ctx.fillStyle = unlocked ? "#f4f2ea" : "#555868";
        ctx.fillRect(-19, -2, 10, 4); ctx.strokeRect(-19, -2, 10, 4);
        ctx.fillStyle = "#161822";
        for (let wx = -17; wx <= -11; wx += 3) ctx.fillRect(wx, -1.2, 1.6, 2.4);
        ctx.fillStyle = unlocked ? "#cfd5e2" : "#5c6070";
        ctx.beginPath();
        ctx.moveTo(-9, -6.5); ctx.lineTo(-5, -2.5); ctx.lineTo(-5, 2.5); ctx.lineTo(-9, 6.5); ctx.lineTo(-10.5, 0);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = unlocked ? "#14161f" : "#3a3d4c";
        ctx.beginPath();
        ctx.moveTo(-5, -2.4); ctx.lineTo(8, -2.8); ctx.lineTo(11, -1.2); ctx.lineTo(-5, 1.2);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = unlocked ? "#e6eaf2" : "#686c7c";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, -1.5); ctx.lineTo(2, 2.8);
        ctx.moveTo(6, -1.5); ctx.lineTo(8, 2.8);
        ctx.stroke();
        ctx.fillStyle = unlocked ? "#eef2f8" : "#5a5e70";
        ctx.strokeStyle = "#08090c"; ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-1, 2.6); ctx.lineTo(22, 1.8); ctx.lineTo(26, 3.8); ctx.lineTo(20, 6.2); ctx.lineTo(-1, 6.2);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#161822";
        ctx.fillRect(2, 3.3, 4.5, 2.2);
        ctx.restore();
    } else if (st.skillId === "railgun") {
        ctx.fillRect(-16, -6, 32, 12); ctx.strokeRect(-16, -6, 32, 12);
        ctx.fillStyle = unlocked ? "#e5c158" : "#6e7285"; ctx.fillRect(-12, -2, 24, 4);
    } else if (st.skillId === "shield") {
        ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(13, -7); ctx.lineTo(10, 9); ctx.lineTo(0, 14); ctx.lineTo(-10, 9); ctx.lineTo(-13, -7); ctx.closePath();
        ctx.fill(); ctx.stroke();
    } else if (st.skillId === "flare") {
        ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = unlocked ? "#ffe29a" : "#6e7285";
        ctx.fillRect(-2, -13, 4, 5); ctx.fillRect(-2, 8, 4, 5);
        ctx.fillRect(-13, -2, 5, 4); ctx.fillRect(8, -2, 5, 4);
    } else if (st.skillId === "emp") {
        ctx.beginPath();
        ctx.moveTo(3, -14); ctx.lineTo(-9, 2); ctx.lineTo(-1, 2); ctx.lineTo(-3, 14); ctx.lineTo(9, -2); ctx.lineTo(1, -2);
        ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (st.skillId === "chrono") {
        ctx.beginPath(); ctx.arc(0, 1, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = unlocked ? "#08090c" : "#8c92a4"; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(0, 1); ctx.lineTo(0, -5); ctx.moveTo(0, 1); ctx.lineTo(5, 3); ctx.stroke();
    } else {
        ctx.fillRect(-12, -5, 24, 10); ctx.strokeRect(-12, -5, 24, 10);
        ctx.fillStyle = "#9ce6f2"; ctx.fillRect(4, -2, 6, 4);
    }
    ctx.restore();

    if (equipped) {
        ctx.fillStyle = "#e5c158";
        ctx.fillRect(-14, 16, 28, 3);
    }
}

export function drawWildForageProp(ctx, st, nowSec, bob) {
    const isFlower = st.propKind === "wild_bloom";
    const claimed = Boolean(st.claimed);
    ctx.fillStyle = "rgba(0,0,0,0.42)";
    ctx.beginPath(); ctx.ellipse(2, 5, 28, 18, 0, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = "#4b3426"; ctx.strokeStyle = "#120e0b"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 2, 26, 17, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#1d261e";
    ctx.beginPath(); ctx.ellipse(0, 2, 20, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#0a0c0e"; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-22, 6); ctx.lineTo(-10, -2); ctx.moveTo(16, 12); ctx.lineTo(24, 3); ctx.stroke();

    if (!claimed) {
        const glow = 0.25 + Math.sin(nowSec * 3.8 + st.x) * 0.12;
        ctx.fillStyle = isFlower ? `rgba(110, 231, 255, ${glow.toFixed(2)})` : `rgba(152, 219, 171, ${glow.toFixed(2)})`;
        ctx.beginPath(); ctx.arc(0, -5, 22, 0, Math.PI * 2); ctx.fill();

        if (isFlower) {
            for (const [ox, oy] of [[-9, -2], [8, 0], [0, 5]]) {
                const sw = bob * 0.5;
                ctx.fillStyle = "#458860"; ctx.fillRect(ox - 1.5, oy - 10, 3, 12);
                ctx.fillStyle = "#6ee7ff";
                for (const [px, py] of [[0, -4.5], [4.5, 0], [0, 4.5], [-4.5, 0]]) {
                    ctx.beginPath(); ctx.arc(ox + px, oy - 11 + sw + py, 3.3, 0, Math.PI * 2); ctx.fill();
                }
                ctx.fillStyle = "#fff8dc";
                ctx.beginPath(); ctx.arc(ox, oy - 11 + sw, 2.5, 0, Math.PI * 2); ctx.fill();
            }
        } else {
            for (const [ox, oy] of [[-10, -2], [9, -1], [0, 5]]) {
                ctx.fillStyle = "#4c9468"; ctx.fillRect(ox - 1.5, oy - 8, 3, 10);
                ctx.fillStyle = "#8ce0a8";
                ctx.beginPath(); ctx.ellipse(ox - 4.5, oy - 6, 4.5, 2.4, -0.45, 0, Math.PI * 2); ctx.fill();
                ctx.beginPath(); ctx.ellipse(ox + 4.5, oy - 6, 4.5, 2.4, 0.45, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = "#f4ebd4"; ctx.strokeStyle = "#18241c"; ctx.lineWidth = 1.2;
                ctx.beginPath(); ctx.arc(ox, oy - 10 + bob * 0.35, 3.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            }
        }
    }
}

export function drawMonolithAltarProp(ctx, st, nowSec, bob) {
    const claimed = Boolean(st.claimed);
    const active = Boolean(st.monolithActive);
    const accent = active ? "#ff384c" : (claimed ? "#6ee7ff" : "#d946ef");
    const gold = active ? "#ff8090" : "#e5c158";
    const pulse = 0.55 + Math.sin(nowSec * (active ? 8 : 3.4)) * 0.35;

    const aura = ctx.createRadialGradient(0, -10, 6, 0, -10, 56);
    aura.addColorStop(0, active ? "rgba(255, 56, 76, 0.38)" : (claimed ? "rgba(110, 231, 255, 0.22)" : "rgba(217, 70, 239, 0.32)"));
    aura.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath(); ctx.arc(0, -10, 56, 0, Math.PI * 2); ctx.fill();

    for (let k = 0; k < 3; k++) {
        const ang = nowSec * (active ? 3.2 : 1.4) + (k * Math.PI * 2) / 3;
        const ox = Math.cos(ang) * 30;
        const oy = Math.sin(ang) * 14 - 12 + bob * 0.6;
        ctx.fillStyle = "#262938"; ctx.strokeStyle = accent; ctx.lineWidth = 1.4;
        ctx.fillRect(ox - 4, oy - 5, 8, 10); ctx.strokeRect(ox - 4, oy - 5, 8, 10);
    }

    ctx.save();
    ctx.translate(0, (claimed && !active) ? 0 : bob * 1.1);
    ctx.fillStyle = "#161824";
    ctx.strokeStyle = gold;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, -44); ctx.lineTo(18, -22); ctx.lineTo(14, 16);
    ctx.lineTo(0, 24); ctx.lineTo(-14, 16); ctx.lineTo(-18, -22);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = "#222536";
    ctx.beginPath();
    ctx.moveTo(0, -38); ctx.lineTo(10, -20); ctx.lineTo(7, 12); ctx.lineTo(0, 18); ctx.lineTo(-7, 12); ctx.lineTo(-10, -20);
    ctx.closePath(); ctx.fill();

    ctx.globalAlpha = pulse;
    ctx.fillStyle = accent;
    ctx.fillRect(-2.5, -26, 5, 34);
    ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(7, -6); ctx.lineTo(0, 2); ctx.lineTo(-7, -6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-1.5, -9, 3, 6);
    ctx.globalAlpha = 1;
    ctx.restore();
}

export function drawPactAltarProp(ctx, st, nowSec, bob) {
    const heat = st.heat || 0;
    const hot = heat > 0;
    const crimson = hot ? "#ff4d64" : "#c8465a";
    const gold = hot ? "#ffe28a" : "#e5c158";
    const pulse = 0.55 + Math.sin(nowSec * (hot ? 5.2 : 2.8)) * 0.32;

    const aura = ctx.createRadialGradient(0, -10, 6, 0, -10, 52);
    aura.addColorStop(0, hot ? "rgba(255, 77, 100, 0.38)" : "rgba(229, 193, 88, 0.20)");
    aura.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath(); ctx.arc(0, -10, 52, 0, Math.PI * 2); ctx.fill();

    // Octagonal crimson-gold plinth base
    ctx.fillStyle = "#16141d";
    ctx.strokeStyle = gold;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-18, 10); ctx.lineTo(18, 10); ctx.lineTo(24, 18); ctx.lineTo(-24, 18);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Floating orbiting heat shards (up to 5)
    const shardCount = Math.min(5, Math.max(2, heat || 2));
    for (let k = 0; k < shardCount; k++) {
        const ang = nowSec * (hot ? 2.4 : 1.0) + (k * Math.PI * 2) / shardCount;
        const ox = Math.cos(ang) * 26;
        const oy = Math.sin(ang) * 11 - 12 + bob * 0.5;
        ctx.fillStyle = hot ? crimson : "#3c3442";
        ctx.strokeStyle = gold;
        ctx.lineWidth = 1.2;
        ctx.fillRect(ox - 3, oy - 4, 6, 8);
        ctx.strokeRect(ox - 3, oy - 4, 6, 8);
    }

    // Central Crimson-Gold Pact Obelisk
    ctx.save();
    ctx.translate(0, bob * 0.75);
    ctx.fillStyle = "#1d1620";
    ctx.strokeStyle = gold;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, -40); ctx.lineTo(13, -18); ctx.lineTo(10, 12);
    ctx.lineTo(-10, 12); ctx.lineTo(-13, -18);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.globalAlpha = pulse;
    ctx.fillStyle = crimson;
    ctx.beginPath();
    ctx.moveTo(0, -28); ctx.lineTo(6, -12); ctx.lineTo(0, 4); ctx.lineTo(-6, -12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = gold;
    ctx.fillRect(-1.5, -18, 3, 12);
    ctx.globalAlpha = 1;
    ctx.restore();
}
