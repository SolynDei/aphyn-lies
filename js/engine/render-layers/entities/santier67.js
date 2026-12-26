// SAN-TIER 67 — Articulated Industrial Training Automaton (Non-humanoid Gimbal Turret-Dummy)
// Exact same olive-ivory / gunmetal / brass / cyan palette in BOTH normal & mouse modes (mouse ONLY adds whiskers!).
// All text/DPS/quip bubbles moved to crisp non-CRT DOM overlay inside hud-and-scanner.js!

export function drawSantier67(ctx, e, nowSec) {
    const isBroken = Boolean(e.dummyBroken);
    const hitFlash = (e.hitFlash || 0) > 0;
    const isMouse = e.mood === "mouse" || (e.mouseTimer || 0) > 0;
    const isSad = e.mood === "sad";
    const ox = e.springX || 0;
    const oy = e.springY || 0;
    const bob = isBroken ? 0 : Math.sin(nowSec * 3.0) * 1.4;

    ctx.save();
    ctx.translate(e.x, e.y);

    // Subtle rotary target ring plate
    ctx.strokeStyle = "rgba(229, 193, 88, 0.44)";
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 5]);
    ctx.beginPath(); ctx.arc(0, 12, 46, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);

    // Heavy octagonal turntable steel base + hazard notches + twin floor conduits
    ctx.fillStyle = "rgba(0,0,0,0.52)";
    ctx.beginPath(); ctx.ellipse(2, 22, 30, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#262b38"; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(-26, 16); ctx.lineTo(-42, 22); ctx.moveTo(26, 16); ctx.lineTo(42, 22); ctx.stroke();
    ctx.fillStyle = "#232836"; ctx.strokeStyle = "#08090d"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 16, 28, 10.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#3a4154";
    ctx.beginPath(); ctx.ellipse(0, 14, 21, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#e5c158";
    for (const [bx, by] of [[-19, 16], [19, 16], [-10, 21], [10, 21]]) {
        ctx.fillRect(bx - 1.5, by - 1.5, 3, 3);
    }

    // Telescoping hydraulic shaft + exposed steel coil spring
    ctx.strokeStyle = "#8b92a6";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, 13);
    for (let k = 1; k <= 5; k++) {
        const u = k / 5;
        ctx.lineTo(ox * u + (k % 2 === 0 ? -7 : 7) * (1 - u * 0.25), 13 - u * 18 + oy * u);
    }
    ctx.stroke();
    ctx.strokeStyle = "#161922"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(ox * 0.65, -4 + oy * 0.65); ctx.stroke();

    if (isBroken) {
        // Slumped turret chassis + recovery ring (no text on canvas!)
        ctx.save();
        ctx.translate(ox * 0.45, 9); ctx.rotate(0.42);
        ctx.fillStyle = "#545b6f"; ctx.strokeStyle = "#08090d"; ctx.lineWidth = 1.8;
        ctx.fillRect(-15, -7, 30, 14); ctx.strokeRect(-15, -7, 30, 14);
        ctx.fillStyle = "#e5c158"; ctx.fillRect(-6, -3, 12, 6);
        ctx.fillStyle = "#0d121c"; ctx.fillRect(-11, -2, 4, 4); ctx.fillRect(7, -2, 4, 4);
        ctx.restore();
        const prog = 1 - Math.max(0, (e.respawnTimer || 0) / 1.8);
        ctx.strokeStyle = "#6ee7ff"; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(0, 11, 32, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * prog); ctx.stroke();
    } else {
        ctx.save();
        ctx.translate(ox, oy + bob);
        ctx.scale(e.squashX || 1, e.squashY || 1);
        ctx.rotate(Math.max(-0.42, Math.min(0.42, ox * 0.022)));

        // Side-mounted hydraulic servo arms holding steel concentric target paddles (industrial, NOT humanoid arms!)
        const padSway = Math.sin(nowSec * 3.6) * 1.4;
        ctx.strokeStyle = "#262b38"; ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(-14, -7); ctx.lineTo(-24, -10 + padSway);
        ctx.moveTo(14, -7);  ctx.lineTo(24, -10 - padSway);
        ctx.stroke();
        for (const [px, py] of [[-25, -10 + padSway], [25, -10 - padSway]]) {
            ctx.fillStyle = hitFlash ? "#ffffff" : "#cfc9b6";
            ctx.strokeStyle = "#08090d"; ctx.lineWidth = 1.8;
            ctx.beginPath(); ctx.arc(px, py, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.strokeStyle = "#3b4152"; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.arc(px, py, 4, 0, Math.PI * 2); ctx.stroke();
            ctx.fillStyle = "#e5c158";
            ctx.fillRect(px - 1.5, py - 1.5, 3, 3);
        }

        // Hexagonal industrial baffle housing torso (radiator louvers + crooked taped brass #1 plate)
        ctx.fillStyle = hitFlash ? "#ffffff" : "#9c9684";
        ctx.strokeStyle = "#08090d"; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-13, -12); ctx.lineTo(13, -12); ctx.lineTo(17, -6); ctx.lineTo(14, 5);
        ctx.lineTo(-14, 5); ctx.lineTo(-17, -6); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = hitFlash ? "#ffffff" : "#5e6372";
        ctx.fillRect(1, -11, 13, 15);
        // Louver vents + bolted #1 brass plate
        ctx.fillStyle = "#202534";
        ctx.fillRect(-13, -9, 6, 2); ctx.fillRect(-13, -5, 6, 2);
        ctx.fillStyle = hitFlash ? "#ffe28a" : "#d8ab44";
        ctx.fillRect(-5, -8, 12, 10); ctx.strokeRect(-5, -8, 12, 10);
        ctx.fillStyle = "#161822";
        ctx.fillRect(0, -6, 2, 6);
        ctx.fillStyle = "#cfc9b6";
        ctx.fillRect(-7, -9, 4, 2); ctx.fillRect(5, 1, 4, 2); // duct-tape corners

        // Exposed neck hydraulic collar piston
        ctx.fillStyle = "#181c26"; ctx.fillRect(-7, -17, 14, 6);
        ctx.fillStyle = "#70788d"; ctx.fillRect(-4, -17, 8, 6);
        ctx.fillStyle = "#a68232"; ctx.fillRect(-8, -15, 2.5, 4);

        // Twin angled telemetry antennas on top of sensor head
        ctx.strokeStyle = "#70788d"; ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-8, -34); ctx.lineTo(-10, -43);
        ctx.moveTo(8, -34);  ctx.lineTo(11, -41);
        ctx.stroke();
        ctx.fillStyle = "#e5c158"; ctx.fillRect(-12, -45, 4, 3);
        ctx.fillStyle = "#6ee7ff"; ctx.fillRect(9.5, -43, 3.5, 3);

        // Chamfered industrial rangefinder optical head (NOT a round humanoid face!)
        ctx.fillStyle = hitFlash ? "#ffffff" : "#cfc9b6";
        ctx.strokeStyle = "#08090d"; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-16, -34); ctx.lineTo(16, -34); ctx.lineTo(19, -30); ctx.lineTo(19, -19);
        ctx.lineTo(16, -15); ctx.lineTo(-16, -15); ctx.lineTo(-19, -19); ctx.lineTo(-19, -30);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = hitFlash ? "#ffffff" : "#9c9684";
        ctx.fillRect(1, -33, 17, 17);
        // Side bolted telemetry flaps & duct-tape X
        ctx.fillStyle = "#2b3040";
        ctx.fillRect(-22, -29, 3, 9); ctx.fillRect(19, -29, 3, 9);
        ctx.fillStyle = "#6e7588";
        ctx.fillRect(7, -33, 8, 2.5);

        // Recessed dual-lens optical bay (cyan monocular shutter + amber rangefinder)
        ctx.fillStyle = "#0d111a";
        ctx.fillRect(-14, -30, 28, 11);
        if (hitFlash) {
            ctx.fillStyle = "#ffe28a";
            ctx.fillRect(-10, -27, 6, 5); ctx.fillRect(4, -27, 6, 5);
        } else if (isSad) {
            ctx.fillStyle = "#6ee7ff"; ctx.fillRect(-11, -26, 7, 3);
            ctx.fillRect(-9, -22, 2, 3);
            ctx.fillStyle = "#e5c158"; ctx.fillRect(4, -25, 7, 2.5);
        } else {
            // Left cyan monocular camera lens
            ctx.fillStyle = "#232b3b"; ctx.fillRect(-11, -28, 9, 7);
            ctx.fillStyle = "#6ee7ff"; ctx.fillRect(-10, -27, 7, 5);
            ctx.fillStyle = "#ffffff"; ctx.fillRect(-9, -27, 2.5, 2.5);
            // Right amber rangefinder optic
            ctx.fillStyle = "#232b3b"; ctx.fillRect(3, -28, 9, 7);
            ctx.fillStyle = "#e5c158"; ctx.fillRect(4, -27, 7, 5);
            ctx.fillStyle = "#181b24"; ctx.fillRect(7, -26, 2, 3);
        }

        // Mouse mode: EXACT SAME palette, ONLY adds crisp metallic whiskers on cheeks!
        if (isMouse) {
            const wTick = Math.sin(nowSec * 14) * 0.9;
            ctx.strokeStyle = "#08090d"; ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.moveTo(-15, -22); ctx.lineTo(-27, -24 + wTick);
            ctx.moveTo(-15, -19); ctx.lineTo(-29, -19 - wTick * 0.5);
            ctx.moveTo(-15, -16); ctx.lineTo(-26, -13 + wTick);
            ctx.moveTo(15, -22);  ctx.lineTo(27, -24 - wTick);
            ctx.moveTo(15, -19);  ctx.lineTo(29, -19 + wTick * 0.5);
            ctx.moveTo(15, -16);  ctx.lineTo(26, -13 - wTick);
            ctx.stroke();

            ctx.strokeStyle = "#ece7d8"; ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(-15, -22); ctx.lineTo(-27, -24 + wTick);
            ctx.moveTo(15, -22);  ctx.lineTo(27, -24 - wTick);
            ctx.stroke();
            ctx.strokeStyle = "#e5c158"; ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(-15, -19); ctx.lineTo(-29, -19 - wTick * 0.5);
            ctx.moveTo(15, -19);  ctx.lineTo(29, -19 + wTick * 0.5);
            ctx.stroke();
            ctx.strokeStyle = "#cfc9b6"; ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(-15, -16); ctx.lineTo(-26, -13 + wTick);
            ctx.moveTo(15, -16);  ctx.lineTo(26, -13 - wTick);
            ctx.stroke();
        }
        ctx.restore();
    }

    // Only keep tiny crisp HP & Bleed bars directly on the canvas model (all text moved to non-CRT DOM HUD!)
    const hpPct = e.immortal ? 1 : Math.max(0, Math.min(1, e.hp / Math.max(1, e.maxHp)));
    ctx.fillStyle = "rgba(8, 10, 16, 0.88)";
    ctx.fillRect(-29, -56, 58, 6);
    ctx.fillStyle = e.immortal ? "#6ee7ff" : "#e5c158";
    ctx.fillRect(-28, -55, 56 * hpPct, 4);
    if ((e.bleedBuild || 0) > 0 && (e.bleedMax || 0) > 0 && !isBroken) {
        const bPct = Math.max(0, Math.min(1, e.bleedBuild / e.bleedMax));
        ctx.fillStyle = "rgba(22, 6, 12, 0.90)";
        ctx.fillRect(-29, -49, 58, 4.5);
        ctx.fillStyle = bPct >= 0.8 ? "#ff6b81" : "#c81e3a";
        ctx.fillRect(-28, -48, 56 * bPct, 2.5);
    }
    ctx.restore();
}
