// SAN-TIER 67 — Training Dummy Pixel-Art Renderer (Spring Pedestal + Mouse Alter Ego + Live DPS Readout)

export function drawSantier67(ctx, e, nowSec) {
    const isBroken = Boolean(e.dummyBroken);
    const hitFlash = (e.hitFlash || 0) > 0;
    const isMouse = e.mood === "mouse" || (e.mouseTimer || 0) > 0;
    const isSad = e.mood === "sad";
    const ox = e.springX || 0;
    const oy = e.springY || 0;
    const bob = isBroken ? 0 : Math.sin(nowSec * 3.1) * 1.4;

    ctx.save();
    ctx.translate(e.x, e.y);

    // Subtle training ring floor plate
    ctx.strokeStyle = isMouse ? "rgba(245, 150, 184, 0.50)" : "rgba(229, 193, 88, 0.42)";
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 5]);
    ctx.beginPath(); ctx.arc(0, 10, 44, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);

    // Bolted steel training pedestal base
    ctx.fillStyle = "rgba(0,0,0,0.48)";
    ctx.beginPath(); ctx.ellipse(2, 19, 26, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#232836"; ctx.strokeStyle = "#08090d"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 15, 24, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#e5c158";
    for (const [bx, by] of [[-16, 15], [16, 15], [0, 20]]) {
        ctx.fillRect(bx - 1.5, by - 1.5, 3, 3);
    }

    // Coiled metal spring connecting pedestal to dummy torso (stretches with recoil!)
    ctx.strokeStyle = "#8b92a6";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, 13);
    for (let k = 1; k <= 4; k++) {
        const u = k / 4;
        const sx = ox * u + (k % 2 === 0 ? -6 : 6) * (1 - u * 0.25);
        const sy = 13 - u * 16 + oy * u;
        ctx.lineTo(sx, sy);
    }
    ctx.stroke();

    if (isBroken) {
        // Slumped scrap & swirling recovery arc
        ctx.fillStyle = "#5a6070"; ctx.strokeStyle = "#08090d"; ctx.lineWidth = 1.8;
        ctx.save(); ctx.translate(ox * 0.5, 9); ctx.rotate(0.45);
        ctx.fillRect(-12, -5, 24, 10); ctx.strokeRect(-12, -5, 24, 10);
        ctx.fillStyle = "#ff5c72"; ctx.fillRect(-6, -2, 3, 3); ctx.fillRect(3, -2, 3, 3);
        ctx.restore();
        const prog = 1 - Math.max(0, (e.respawnTimer || 0) / 1.8);
        ctx.strokeStyle = "#6ee7ff"; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(0, 10, 29, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * prog); ctx.stroke();
    } else {
        ctx.save();
        ctx.translate(ox, oy + bob);
        ctx.scale(e.squashX || 1, e.squashY || 1);
        ctx.rotate(Math.max(-0.45, Math.min(0.45, ox * 0.025)));

        // Subtle aura when Mouse Alter-Ego activates!
        if (isMouse) {
            ctx.fillStyle = "rgba(245, 150, 184, 0.22)";
            ctx.beginPath(); ctx.arc(0, -14, 29, 0, Math.PI * 2); ctx.fill();
        }

        // Body — rusty M3R-variant training barrel torso
        ctx.fillStyle = hitFlash ? "#ffffff" : "#9c9684";
        ctx.strokeStyle = "#08090d"; ctx.lineWidth = 2;
        ctx.fillRect(-13, -11, 26, 17); ctx.strokeRect(-13, -11, 26, 17);
        ctx.fillStyle = hitFlash ? "#ffffff" : "#5e6372";
        ctx.fillRect(0, -10, 12, 15);
        // Tiny side target nubs / arms
        ctx.fillStyle = "#484d5e";
        ctx.fillRect(-18, -8, 5, 9); ctx.strokeRect(-18, -8, 5, 9);
        ctx.fillRect(13, -8, 5, 9);  ctx.strokeRect(13, -8, 5, 9);
        // Crooked homemade golden #1 medal taped on chest
        ctx.fillStyle = hitFlash ? "#ffe28a" : "#e5c158";
        ctx.fillRect(-6, -7, 11, 9); ctx.strokeRect(-6, -7, 11, 9);
        ctx.fillStyle = "#161822";
        ctx.fillRect(-1, -5, 2, 5);

        // Pop-up metallic mouse ears (big when mouse mode, tiny folded nubs otherwise!)
        if (isMouse) {
            for (const ex of [-16, 16]) {
                ctx.fillStyle = "#b4b0a0"; ctx.strokeStyle = "#08090d"; ctx.lineWidth = 1.8;
                ctx.beginPath(); ctx.arc(ex, -31, 8.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                ctx.fillStyle = "#f596b8";
                ctx.beginPath(); ctx.arc(ex, -31, 5, 0, Math.PI * 2); ctx.fill();
            }
        } else {
            ctx.fillStyle = "#2b2f3c";
            ctx.fillRect(-15, -31, 4, 5);
            ctx.fillRect(11, -31, 4, 5);
        }

        // Antenna
        ctx.strokeStyle = "#8b92a6"; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(0, -32); ctx.lineTo(2, -40); ctx.stroke();
        ctx.fillStyle = isMouse ? "#f596b8" : "#e5c158";
        ctx.fillRect(0.5, -42, 3.5, 3.5);

        // Rounded CRT Head
        ctx.fillStyle = hitFlash ? "#ffffff" : "#d4cebc";
        ctx.strokeStyle = "#08090d"; ctx.lineWidth = 2;
        ctx.fillRect(-14, -32, 28, 22); ctx.strokeRect(-14, -32, 28, 22);
        ctx.fillStyle = hitFlash ? "#ffffff" : "#9c9684";
        ctx.fillRect(0, -31, 13, 20);
        // Duct-tape forehead X
        ctx.fillStyle = "#62687a";
        ctx.fillRect(5, -30, 7, 3);

        // LED Whiskers in mouse mode!
        if (isMouse) {
            ctx.fillStyle = "#f596b8";
            ctx.fillRect(-21, -20, 7, 1.8); ctx.fillRect(14, -20, 7, 1.8);
            ctx.fillStyle = "#6ee7ff";
            ctx.fillRect(-22, -16, 8, 1.8); ctx.fillRect(14, -16, 8, 1.8);
        }

        // Dark CRT visor & expressive eyes
        ctx.fillStyle = "#0d121c";
        ctx.fillRect(-10, -28, 20, 13);
        if (hitFlash) {
            ctx.fillStyle = "#ffe28a";
            ctx.fillRect(-7, -25, 4, 4); ctx.fillRect(3, -25, 4, 4);
        } else if (isMouse) {
            ctx.fillStyle = "#f596b8";
            ctx.fillRect(-7, -25, 4, 4); ctx.fillRect(3, -25, 4, 4);
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(-6, -24, 2, 2); ctx.fillRect(4, -24, 2, 2);
            ctx.fillStyle = "#ff9cc2"; ctx.fillRect(-1.5, -20, 3, 2);
        } else if (isSad) {
            ctx.fillStyle = "#6ee7ff";
            ctx.fillRect(-7, -24, 4, 3); ctx.fillRect(3, -24, 4, 3);
            ctx.fillRect(-6, -20, 2, 3); // pixel tear
            ctx.fillStyle = "#8b92a6";
            ctx.fillRect(-4, -18, 8, 1.5);
        } else {
            ctx.fillStyle = "#6ee7ff"; ctx.fillRect(-7, -25, 4, 4);
            ctx.fillStyle = "#ffe28a"; ctx.fillRect(3, -26, 4, 5);
            ctx.fillStyle = "#ffe28a"; ctx.fillRect(-5, -19, 9, 1.5); ctx.fillRect(4, -20, 2, 1.5);
        }
        ctx.restore();
    }

    // Floating holographic HP & DPS meter right above SAN-TIER 67
    const hpPct = Math.max(0, Math.min(1, e.hp / Math.max(1, e.maxHp)));
    const bw = 58;
    ctx.fillStyle = "rgba(8, 10, 16, 0.88)";
    ctx.fillRect(-bw / 2, -56, bw, 6);
    ctx.fillStyle = isMouse ? "#f596b8" : "#e5c158";
    ctx.fillRect(-bw / 2 + 1, -55, (bw - 2) * hpPct, 4);

    ctx.textAlign = "center";
    ctx.font = "bold 9px monospace";
    ctx.fillStyle = isMouse ? "#ffbad6" : "#f4f2ea";
    ctx.fillText(isMouse ? "SAN-TIER 67 [RATÓN]" : "SAN-TIER 67", 0, -61);

    if ((e.comboDmg || 0) > 0) {
        ctx.fillStyle = "rgba(8, 12, 20, 0.86)";
        ctx.strokeStyle = "rgba(110, 231, 255, 0.55)";
        ctx.lineWidth = 1;
        ctx.fillRect(-48, -86, 96, 20);
        ctx.strokeRect(-48, -86, 96, 20);
        ctx.font = "bold 9px monospace";
        ctx.fillStyle = "#6ee7ff";
        ctx.fillText(`DPS ${Math.round(e.dps || 0)} · Σ${Math.round(e.comboDmg)}`, 0, -73);
    }

    if (e.quipText && (e.quipTimer || 0) > 0) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, e.quipTimer * 1.4);
        ctx.font = "bold 10px monospace";
        const tw = Math.max(76, e.quipText.length * 6.4 + 16);
        const by = (e.comboDmg || 0) > 0 ? -112 : -88;
        ctx.fillStyle = "rgba(14, 16, 24, 0.92)";
        ctx.strokeStyle = isMouse ? "#f596b8" : "#e5c158";
        ctx.lineWidth = 1.2;
        ctx.fillRect(-tw / 2, by, tw, 18);
        ctx.strokeRect(-tw / 2, by, tw, 18);
        ctx.fillStyle = "#f4f2ea";
        ctx.fillText(e.quipText, 0, by + 12.5);
        ctx.restore();
    }

    ctx.restore();
}
