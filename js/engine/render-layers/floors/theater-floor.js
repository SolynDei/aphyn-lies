// Zona 2 — El Gran Teatro & El Camerino (Refugio-Quality Handcrafted Pixel-Art Architecture)

function drawOakPlanks(ctx, x0, y0, w, h, baseA, baseB, seamCol, grainCol) {
    const plankH = 18;
    for (let y = y0, row = 0; y < y0 + h; y += plankH, row++) {
        const ph = Math.min(plankH, y0 + h - y);
        ctx.fillStyle = row % 2 === 0 ? baseA : baseB;
        ctx.fillRect(x0, y, w, ph);
        // Subtle horizontal grain line
        ctx.fillStyle = grainCol;
        ctx.fillRect(x0, y + Math.floor(ph * 0.42), w, 1.5);
        // Plank bottom seam
        ctx.fillStyle = seamCol;
        ctx.fillRect(x0, y + ph - 1.2, w, 1.2);
        // Staggered vertical plank joints + tiny nail dots
        const offset = (row % 3) * 44;
        for (let x = x0 + 64 + offset; x < x0 + w - 12; x += 128) {
            ctx.fillRect(x, y, 1.5, ph);
            ctx.fillStyle = "rgba(18, 12, 10, 0.5)";
            ctx.fillRect(x - 4, y + 4, 2, 2);
            ctx.fillRect(x + 3, y + ph - 6, 2, 2);
            ctx.fillStyle = seamCol;
        }
    }
}

function drawVelvetSideCurtain(ctx, x, y0, h, side, nowSec) {
    const sway = Math.sin(nowSec * 1.4 + (side < 0 ? 0 : 1.7)) * 3;
    const w = 68;
    const dir = side < 0 ? 1 : -1;

    // Deep drop shadow onto stage floor
    ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
    ctx.fillRect(side < 0 ? x + w - 6 : x - 14, y0, 20, h);

    // Layered pleated velvet folds
    const folds = 4;
    const fw = w / folds;
    for (let i = 0; i < folds; i++) {
        const fx = x + i * fw + (i / folds) * sway * dir;
        ctx.fillStyle = i % 2 === 0 ? "#6e1924" : "#4b1019";
        ctx.fillRect(fx, y0, fw + 1, h);
        ctx.fillStyle = "rgba(180, 52, 68, 0.22)";
        ctx.fillRect(fx + 2, y0, 3, h);
    }

    // Gold trim along the inner stage edge
    const edgeX = side < 0 ? x + w - 5 + sway : x + sway;
    ctx.fillStyle = "#d8b458";
    ctx.fillRect(edgeX, y0, 5, h);

    // Braided gold tie-back cord & tassel at mid-height
    const ty = y0 + h * 0.56;
    ctx.strokeStyle = "#e5c158";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(side < 0 ? x : x + w, ty - 14);
    ctx.quadraticCurveTo(x + w * 0.5 + sway, ty + 8, edgeX + 2, ty + 2);
    ctx.stroke();
    ctx.fillStyle = "#e5c158";
    ctx.beginPath(); ctx.arc(edgeX + 2, ty + 3, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(edgeX - 1, ty + 7, 6, 12);
}

function drawCardboardPine(ctx, tx, ty, sc, shade) {
    ctx.save();
    ctx.translate(tx, ty);
    ctx.scale(sc, sc);
    // Wooden triangular easel support poking subtly out back
    ctx.strokeStyle = "#6e4d32";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(10, -24); ctx.lineTo(28, 12); ctx.moveTo(28, 12); ctx.lineTo(8, 12); ctx.stroke();
    // Painted cardboard trunk
    ctx.fillStyle = "#4c3224";
    ctx.fillRect(-6, -12, 12, 24);
    // Three stacked painted triangle boughs with ivory cardboard edge
    const tiers = [[-30, -8, 60, -44], [-25, -28, 50, -38], [-19, -46, 38, -32]];
    tiers.forEach(([x, y, w, h], i) => {
        ctx.fillStyle = shade === 0 ? (i === 0 ? "#20473c" : i === 1 ? "#275748" : "#2f6a58") : "#193631";
        ctx.strokeStyle = "#dcd3b8";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(x, y); ctx.lineTo(x + w * 0.5, y + h); ctx.lineTo(x + w, y); ctx.closePath();
        ctx.fill(); ctx.stroke();
    });
    ctx.restore();
}

function drawStageBackdrop(ctx, arenaW, arenaH, act, nowSec, theaterCleared = false) {
    const topY = -arenaH;
    const backH = 128;

    // Backstage wall base color by Act (gets slightly cooler / more exposed by Act 3)
    const sky = ctx.createLinearGradient(0, topY, 0, topY + backH);
    if (act === 1) {
        sky.addColorStop(0, "#162336");
        sky.addColorStop(1, "#223346");
    } else if (act === 2) {
        sky.addColorStop(0, "#241724");
        sky.addColorStop(1, "#3a222c");
    } else {
        sky.addColorStop(0, "#14111c");
        sky.addColorStop(1, "#271825");
    }
    ctx.fillStyle = sky;
    ctx.fillRect(-arenaW, topY, arenaW * 2, backH);

    // Subtle vertical rigging ropes hanging from overhead fly gallery
    ctx.strokeStyle = "rgba(180, 165, 130, 0.22)";
    ctx.lineWidth = 1.2;
    for (let rx = -arenaW + 120; rx <= arenaW - 120; rx += 95) {
        ctx.beginPath(); ctx.moveTo(rx, topY); ctx.lineTo(rx, topY + backH); ctx.stroke();
    }

    if (act === 1) {
        // ACT I: El Bosque de Cartón — cardboard moon, dangling paper stars & painted trees!
        // Crescent paper moon hanging on two thin strings
        const mx = 0, my = topY + 46 + Math.sin(nowSec * 1.1) * 2.5;
        ctx.strokeStyle = "rgba(235, 226, 200, 0.45)";
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(mx - 12, topY); ctx.lineTo(mx - 12, my - 18); ctx.moveTo(mx + 12, topY); ctx.lineTo(mx + 12, my - 14); ctx.stroke();
        ctx.fillStyle = "#efe2b4";
        ctx.beginPath(); ctx.arc(mx, my, 24, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#182538";
        ctx.beginPath(); ctx.arc(mx + 9, my - 4, 21, 0, Math.PI * 2); ctx.fill();

        // Dangling paper stars
        for (let sx = -380; sx <= 380; sx += 110) {
            if (Math.abs(sx) < 70) continue;
            const sy = topY + 26 + ((Math.abs(sx) * 7) % 28) + Math.sin(nowSec * 2 + sx) * 2;
            ctx.strokeStyle = "rgba(240, 228, 190, 0.35)";
            ctx.beginPath(); ctx.moveTo(sx, topY); ctx.lineTo(sx, sy - 5); ctx.stroke();
            ctx.fillStyle = "#f2dca0";
            ctx.fillRect(sx - 3, sy - 3, 6, 6);
        }

        // Layered painted cardboard pines
        for (const [tx, sc, sh] of [[-410, 1.05, 1], [-305, 1.25, 0], [-210, 0.95, 1], [210, 0.95, 1], [315, 1.22, 0], [415, 1.02, 1]]) {
            drawCardboardPine(ctx, tx, topY + backH - 4, sc, sh);
        }
        // Crooked tender hand-painted "BIENVENIDOS" sign + "ENSAYO" ribbon!
        ctx.save();
        ctx.translate(-145, topY + 66);
        ctx.rotate(-0.07);
        ctx.fillStyle = "#efe3c4"; ctx.strokeStyle = "#5c3d28"; ctx.lineWidth = 2;
        ctx.fillRect(-48, -14, 96, 26); ctx.strokeRect(-48, -14, 96, 26);
        ctx.fillStyle = "#3a2216";
        ctx.font = "bold 9px monospace";
        ctx.textAlign = "center";
        ctx.fillText("BIENVENIDOS", 0, 2);
        ctx.restore();
        ctx.save();
        ctx.translate(160, topY + 78);
        ctx.rotate(0.05);
        ctx.fillStyle = "#d8b458"; ctx.fillRect(-30, -8, 60, 14);
        ctx.fillStyle = "#26140c"; ctx.font = "bold 8px monospace"; ctx.textAlign = "center";
        ctx.fillText("ENSAYO", 0, 2);
        ctx.restore();
    } else if (act === 2) {
        // ACT II: La Corte de los Engaños — crooked crimson/gold castle arches + exposed steel crack!
        for (const ax of [-310, -105, 105, 310]) {
            const tilt = ax < 0 ? -0.025 : 0.02;
            ctx.save();
            ctx.translate(ax, topY + backH);
            ctx.rotate(tilt);
            ctx.fillStyle = "#4d232b";
            ctx.strokeStyle = "#d8b458";
            ctx.lineWidth = 2.4;
            ctx.fillRect(-62, -104, 124, 104);
            ctx.strokeRect(-62, -104, 124, 104);
            // Painted arch doorway
            ctx.fillStyle = "#17111b";
            ctx.beginPath();
            ctx.moveTo(-34, 0); ctx.lineTo(-34, -56);
            ctx.quadraticCurveTo(0, -88, 34, -56);
            ctx.lineTo(34, 0); ctx.closePath();
            ctx.fill(); ctx.stroke();
            ctx.restore();
        }
        // Cracked peeled paint patch showing rusted base steel underneath
        ctx.fillStyle = "#22252f";
        ctx.beginPath();
        ctx.moveTo(-48, topY + 26); ctx.lineTo(14, topY + 18); ctx.lineTo(34, topY + 58); ctx.lineTo(-18, topY + 78); ctx.lineTo(-56, topY + 54);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "#7a4d30"; ctx.lineWidth = 2; ctx.stroke();
        // Exposed flickering red/amber cable
        ctx.strokeStyle = "#111319"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-35, topY + 22); ctx.quadraticCurveTo(-5, topY + 62, 24, topY + 46); ctx.stroke();
        // Hanging warm amber bulbs
        for (let bx = -360; bx <= 360; bx += 120) {
            const flick = 0.72 + Math.sin(nowSec * 6 + bx) * 0.25;
            ctx.fillStyle = `rgba(255, 206, 128, ${flick.toFixed(2)})`;
            ctx.beginPath(); ctx.arc(bx, topY + 20, 5, 0, Math.PI * 2); ctx.fill();
        }
        // Old canned-applause speaker mounted on upper right wing (silenced once Theater is cleared!)
        ctx.save();
        ctx.translate(arenaW - 140, topY + 46);
        ctx.fillStyle = "#1d1c24"; ctx.strokeStyle = "#5c5450"; ctx.lineWidth = 2;
        ctx.fillRect(-16, -16, 32, 36); ctx.strokeRect(-16, -16, 32, 36);
        ctx.fillStyle = "#0e0d12";
        ctx.beginPath(); ctx.arc(0, -3, 7, 0, Math.PI * 2); ctx.arc(0, 10, 5, 0, Math.PI * 2); ctx.fill();
        if (!theaterCleared) {
            const pulse = Math.sin(nowSec * 9) > 0.2;
            ctx.fillStyle = pulse ? "#ff9b42" : "#5e361c";
            ctx.fillRect(8, -12, 4, 4);
            if (pulse) {
                ctx.strokeStyle = "rgba(255, 210, 130, 0.55)"; ctx.lineWidth = 1.4;
                ctx.beginPath(); ctx.arc(-20, 2, 10, 0.75 * Math.PI, 1.25 * Math.PI); ctx.stroke();
            }
        }
        ctx.restore();
    } else {
        // ACT III: El Último Acto — grand gilded cracked arch, royal balcony & drifting petals!
        ctx.fillStyle = "#2a1622";
        ctx.fillRect(-190, topY + 10, 380, backH - 10);
        ctx.strokeStyle = "#d8b458";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-180, topY + backH);
        ctx.lineTo(-180, topY + 60);
        ctx.quadraticCurveTo(0, topY - 12, 180, topY + 60);
        ctx.lineTo(180, topY + backH);
        ctx.stroke();

        // Balcony railing silhouette
        ctx.fillStyle = "#140e16";
        ctx.fillRect(-92, topY + 58, 184, 18);
        ctx.strokeStyle = "#c9a458";
        ctx.lineWidth = 1.6;
        for (let bx = -84; bx <= 84; bx += 16) {
            ctx.beginPath(); ctx.moveTo(bx, topY + 58); ctx.lineTo(bx, topY + 76); ctx.stroke();
        }
        // Subtle diagonal crack through the gold arch
        ctx.strokeStyle = "rgba(18, 10, 16, 0.85)";
        ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(58, topY + 18); ctx.lineTo(42, topY + 42); ctx.lineTo(52, topY + 62); ctx.stroke();
        // Gently drifting soft pale petals across backdrop
        for (let i = 0; i < 14; i++) {
            const px = -arenaW + 90 + ((i * 83 + nowSec * 18) % (arenaW * 2 - 180));
            const py = topY + ((i * 37 + nowSec * 22) % backH);
            ctx.fillStyle = i % 2 === 0 ? "rgba(245, 198, 214, 0.52)" : "rgba(240, 224, 182, 0.44)";
            ctx.fillRect(px, py, 4, 2.5);
        }
    }

    // Wooden baseboard moulding separating backdrop from oak stage
    ctx.fillStyle = "#332018";
    ctx.fillRect(-arenaW, topY + backH - 6, arenaW * 2, 10);
    ctx.fillStyle = "#d8b458";
    ctx.fillRect(-arenaW, topY + backH + 2, arenaW * 2, 2);

    // Overhead dark steel truss beam + small spotlight cans
    ctx.fillStyle = "#0e0c12";
    ctx.fillRect(-arenaW, topY - 12, arenaW * 2, 20);
    for (const lx of [-340, -170, 0, 170, 340]) {
        ctx.fillStyle = "#26232e";
        ctx.fillRect(lx - 9, topY + 2, 18, 12);
        ctx.fillStyle = "#ffdf9e";
        ctx.fillRect(lx - 6, topY + 11, 12, 3);
    }
}

function drawEmptyAuditoriumSeats(ctx, arenaW, arenaH) {
    const startY = arenaH + 14;
    ctx.fillStyle = "#050408";
    ctx.fillRect(-arenaW - 140, startY - 6, (arenaW + 140) * 2, 160);

    // Curved rows of dim empty red velvet theater seats beyond the footlights!
    for (let row = 0; row < 3; row++) {
        const ry = startY + 16 + row * 30;
        const count = 17;
        for (let i = 0; i < count; i++) {
            const u = (i / (count - 1)) - 0.5;
            const sx = u * (arenaW * 1.95);
            const curve = u * u * 18;
            ctx.fillStyle = row === 0 ? "#3c131b" : (row === 1 ? "#2b0d14" : "#1c090e");
            ctx.fillRect(sx - 18, ry - curve, 36, 18);
            ctx.fillStyle = row === 0 ? "#5a1d28" : "#3a121a";
            ctx.fillRect(sx - 14, ry - curve - 4, 28, 7);
        }
    }
}

export function drawTheaterFloor(ctx, state, nowSec) {
    const { arenaW, arenaH } = state;
    const act = state.theater?.act || 1;
    const stageTop = -arenaH + 128;

    // 1. Deep theater house behind & empty seats below stage lip
    ctx.fillStyle = "#06050a";
    ctx.fillRect(-arenaW - 180, -arenaH - 120, (arenaW + 180) * 2, (arenaH + 120) * 2);
    drawEmptyAuditoriumSeats(ctx, arenaW, arenaH);

    // 2. Act-specific painted backdrop along the north wall
    drawStageBackdrop(ctx, arenaW, arenaH, act, nowSec, Boolean(state.theaterCleared));

    // 3. Handcrafted polished oak stage planks (SAME grand stage across ALL 3 Acts — only backdrop & props change!)
    drawOakPlanks(ctx, -arenaW, stageTop, arenaW * 2, arenaH - stageTop, "#4c3224", "#422a1e", "#24140e", "rgba(255, 224, 178, 0.065)");

    // Carved stage trapdoor seam + subtle inlaid brass compass medallion at center stage!
    ctx.save();
    ctx.strokeStyle = "rgba(22, 12, 8, 0.55)"; ctx.lineWidth = 2.5;
    ctx.strokeRect(-72, -16, 144, 96);
    ctx.strokeStyle = "rgba(216, 180, 88, 0.24)"; ctx.lineWidth = 1.4;
    ctx.strokeRect(-68, -12, 136, 88);
    ctx.fillStyle = "#c9a658";
    ctx.fillRect(-5, 28, 10, 4); // sunken brass pull ring
    ctx.strokeStyle = "rgba(229, 193, 88, 0.16)"; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(0, 32, 236, 142, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    // Subtle warm floor patina & ambient overhead stage light wash
    const wash = ctx.createRadialGradient(0, -10, 40, 0, -10, arenaW * 0.96);
    wash.addColorStop(0, act === 3 ? "rgba(245, 206, 198, 0.16)" : "rgba(255, 226, 168, 0.18)");
    wash.addColorStop(0.7, "rgba(62, 34, 24, 0.06)");
    wash.addColorStop(1, "rgba(14, 8, 10, 0.34)");
    ctx.fillStyle = wash;
    ctx.fillRect(-arenaW, stageTop, arenaW * 2, arenaH - stageTop);

    // Ornate brass corner angle brackets marking the exact playable stage corners!
    for (const [bx, by, sx, sy] of [
        [-arenaW + 58, stageTop + 6, 1, 1],
        [arenaW - 58, stageTop + 6, -1, 1],
        [-arenaW + 58, arenaH - 18, 1, -1],
        [arenaW - 58, arenaH - 18, -1, -1]
    ]) {
        ctx.strokeStyle = "rgba(216, 180, 88, 0.42)"; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(bx + sx * 24, by); ctx.lineTo(bx, by); ctx.lineTo(bx, by + sy * 20); ctx.stroke();
        ctx.fillStyle = "#e5c158"; ctx.fillRect(bx - 1.5, by - 1.5, 3, 3);
    }

    // Crisp recessed stage-wall shadow separating backdrop wall from walkable floor!
    ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
    ctx.fillRect(-arenaW, stageTop, arenaW * 2, 16);

    // Stage floor spike marks ("T" tape marks where actors stand!)
    ctx.fillStyle = "rgba(242, 232, 196, 0.35)";
    for (const [mx, my] of [[-180, -40], [180, -40], [0, 32], [0, -110]]) {
        ctx.fillRect(mx - 8, my - 1, 16, 2);
        ctx.fillRect(mx - 1, my - 6, 2, 12);
    }

    // Center crimson runner carpet strip down to the apron lip (Act III gets regal!)
    if (act === 3) {
        ctx.fillStyle = "rgba(116, 24, 38, 0.65)";
        ctx.fillRect(-92, stageTop, 184, arenaH - stageTop);
        ctx.strokeStyle = "rgba(229, 193, 88, 0.55)";
        ctx.lineWidth = 2;
        ctx.strokeRect(-92, stageTop + 2, 184, arenaH - stageTop - 4);
    }

    // 4. Stage front apron lip + warm brass footlights!
    ctx.fillStyle = "#2b1a14";
    ctx.fillRect(-arenaW, arenaH - 12, arenaW * 2, 24);
    ctx.fillStyle = "#d8b458";
    ctx.fillRect(-arenaW, arenaH - 12, arenaW * 2, 3);
    for (let fx = -arenaW + 78; fx <= arenaW - 78; fx += 96) {
        ctx.fillStyle = "#3a3128";
        ctx.fillRect(fx - 10, arenaH - 8, 20, 10);
        const pulse = 0.72 + Math.sin(nowSec * 3.8 + fx * 0.05) * 0.22;
        const fg = ctx.createRadialGradient(fx, arenaH - 14, 1, fx, arenaH - 22, 34);
        fg.addColorStop(0, `rgba(255, 224, 146, ${(0.42 * pulse).toFixed(2)})`);
        fg.addColorStop(1, "rgba(255, 200, 120, 0)");
        ctx.fillStyle = fg;
        ctx.beginPath(); ctx.arc(fx, arenaH - 22, 34, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fff1c4";
        ctx.fillRect(fx - 5, arenaH - 9, 10, 4);
    }

    // 5. Lush red velvet wing curtains framing left & right
    drawVelvetSideCurtain(ctx, -arenaW - 14, -arenaH - 10, arenaH * 2 + 10, -1, nowSec);
    drawVelvetSideCurtain(ctx, arenaW - 54, -arenaH - 10, arenaH * 2 + 10, 1, nowSec);

    // Top scalloped red velvet proscenium valance
    ctx.fillStyle = "#5c1420";
    ctx.fillRect(-arenaW - 16, -arenaH - 18, (arenaW + 16) * 2, 26);
    ctx.fillStyle = "#d8b458";
    ctx.fillRect(-arenaW - 16, -arenaH + 6, (arenaW + 16) * 2, 3);
}

// Dynamic Moving Spotlights & Hazard Prop-Drop Telegraphs
export function drawTheaterSpotlights(ctx, state, nowSec) {
    const th = state.theater;
    if (!th || state.arenaMode !== "theater") return;
    const { arenaW, arenaH, ship, enemies } = state;
    const boss = enemies?.find((e) => e.kind === "theater_princess");
    const phase2 = Boolean(boss && boss.phase >= 2);
    const introCinematic = Boolean(boss && boss.introActive);
    const p2Cinematic = Boolean(boss && boss.p2CinemaActive);
    const deathCinematic = Boolean(boss && boss.dying);

    // Subtle Phase 2 dim OR Simone-style velvet blackout vignette focusing strictly on her face!
    if (introCinematic || p2Cinematic || deathCinematic) {
        const fx = boss.x;
        const fy = boss.y - 46;
        const t = introCinematic ? (boss.introT || 0) : (p2Cinematic ? (boss.p2CinemaT || 0) : (boss.deathT || 0));
        const dim = introCinematic
            ? Math.min(0.84, t * 1.15) * Math.max(0, 1 - Math.max(0, (t - 4.05) / 0.95))
            : (p2Cinematic
                ? Math.min(0.86, t * 2.2) * Math.max(0, 1 - Math.max(0, (t - 2.15) / 0.75))
                : Math.min(0.88, t * 1.1) * Math.max(0.25, 1 - Math.max(0, (t - 3.6) / 0.9)));
        if (dim > 0.01) {
            ctx.save();
            const vig = ctx.createRadialGradient(fx, fy, introCinematic ? 92 : 76, fx, fy, 330);
            vig.addColorStop(0, "rgba(8, 5, 12, 0)");
            vig.addColorStop(0.52, `rgba(8, 5, 12, ${(dim * 0.62).toFixed(2)})`);
            vig.addColorStop(1, `rgba(5, 3, 8, ${dim.toFixed(2)})`);
            ctx.fillStyle = vig;
            ctx.fillRect(-arenaW - 180, -arenaH - 120, (arenaW + 180) * 2, (arenaH + 120) * 2);
            ctx.restore();
        }
        // Overhead soft champagne spotlight cone illuminating only her porcelain portrait
        ctx.save();
        const coneAlpha = deathCinematic ? (0.20 * Math.max(0, 1 - Math.max(0, (t - 3.2) / 1.1))) : (0.22 * (dim + 0.15));
        const cone = ctx.createLinearGradient(fx, -arenaH - 80, fx, fy + 180);
        cone.addColorStop(0, `rgba(248, 232, 198, ${coneAlpha.toFixed(2)})`);
        cone.addColorStop(1, "rgba(248, 232, 198, 0)");
        ctx.fillStyle = cone;
        ctx.beginPath();
        ctx.moveTo(fx - 42, -arenaH - 80);
        ctx.lineTo(fx + 42, -arenaH - 80);
        ctx.lineTo(fx + 148, fy + 180);
        ctx.lineTo(fx - 148, fy + 180);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        return; // Keep entire rest of stage plunged in velvet darkness during cinematics!
    } else if (phase2) {
        ctx.save();
        ctx.fillStyle = "rgba(10, 6, 12, 0.46)";
        ctx.fillRect(-arenaW, -arenaH, arenaW * 2, arenaH * 2);
        ctx.restore();
    }

    // A. Protagonist Golden Follow-Spotlight tracking the player
    const sx = th.spotlight.x, sy = th.spotlight.y, sr = th.spotlight.r;
    ctx.save();
    // Slanted overhead light shaft cone
    const shaft = ctx.createLinearGradient(sx - 40, -arenaH - 40, sx, sy);
    shaft.addColorStop(0, "rgba(255, 240, 196, 0.09)");
    shaft.addColorStop(1, "rgba(255, 232, 168, 0.03)");
    ctx.fillStyle = shaft;
    ctx.beginPath();
    ctx.moveTo(sx - 56, -arenaH - 20);
    ctx.lineTo(sx - 16, -arenaH - 20);
    ctx.lineTo(sx + sr * 0.72, sy);
    ctx.lineTo(sx - sr * 0.72, sy);
    ctx.closePath();
    ctx.fill();

    // Warm golden pool on stage floor
    const pool = ctx.createRadialGradient(sx, sy + 8, 8, sx, sy + 8, sr);
    pool.addColorStop(0, "rgba(255, 244, 206, 0.28)");
    pool.addColorStop(0.65, "rgba(255, 224, 152, 0.12)");
    pool.addColorStop(1, "rgba(255, 210, 120, 0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(sx, sy + 8, sr, sr * 0.78, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // B. Enemy / Boss Spotlight Pools (skip destroyed props completely so zero orphan glows linger!)
    for (const e of (enemies || [])) {
        if (!e || e.hp <= 0 || e.broken || e.dying) continue;
        const isBoss = e.kind === "theater_princess";
        const isArm = e.kind === "princess_arm_left" || e.kind === "princess_arm_right";
        const er = isBoss ? 148 : (isArm ? 52 : 44);
        const col = isBoss ? (phase2 ? "196, 214, 226" : "238, 218, 182") : (isArm ? "216, 198, 174" : "235, 198, 148");
        ctx.save();
        if (isBoss) {
            const bShaft = ctx.createLinearGradient(e.x + 28, -arenaH - 20, e.x, e.y);
            bShaft.addColorStop(0, `rgba(${col}, 0.14)`);
            bShaft.addColorStop(1, `rgba(${col}, 0.03)`);
            ctx.fillStyle = bShaft;
            ctx.beginPath();
            ctx.moveTo(e.x - 16, -arenaH - 20);
            ctx.lineTo(e.x + 48, -arenaH - 20);
            ctx.lineTo(e.x + er * 0.85, e.y + 18);
            ctx.lineTo(e.x - er * 0.85, e.y + 18);
            ctx.closePath();
            ctx.fill();
        }
        const ep = ctx.createRadialGradient(e.x, e.y + 10, 6, e.x, e.y + 10, er);
        ep.addColorStop(0, `rgba(${col}, ${isBoss ? 0.22 : 0.14})`);
        ep.addColorStop(1, `rgba(${col}, 0)`);
        ctx.fillStyle = ep;
        ctx.beginPath(); ctx.ellipse(e.x, e.y + 10, er, er * 0.74, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    }

    // C. Falling Prop Hazard Telegraph Circles (Act II & III — muted gilded rose during boss!)
    for (const hs of (th.hazardSpots || [])) {
        const u = Math.max(0, Math.min(1, hs.age / hs.dur));
        ctx.save();
        if (!hs.triggered) {
            ctx.fillStyle = `rgba(116, 46, 58, ${(0.12 + u * 0.22).toFixed(2)})`;
            ctx.beginPath(); ctx.arc(hs.x, hs.y, hs.r, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = u > 0.75 ? "#f4ead4" : "#c88890";
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(hs.x, hs.y, hs.r, 0, Math.PI * 2); ctx.stroke();
            ctx.strokeStyle = "#c9a658";
            ctx.beginPath(); ctx.arc(hs.x, hs.y, hs.r * (1 - u), 0, Math.PI * 2); ctx.stroke();
            // Overhead descending dark shadow
            const sy = hs.y - (1 - u) * 180;
            ctx.fillStyle = `rgba(38, 28, 24, ${(0.25 + u * 0.6).toFixed(2)})`;
            ctx.fillRect(hs.x - 16, sy - 16, 32, 32);
        }
        ctx.restore();
    }

    // Tiny subtle indicator on ship when inside protagonist golden spotlight
    if (th.inSpotlight && ship && !ship.dead) {
        ctx.save();
        ctx.strokeStyle = `rgba(255, 224, 146, ${(0.26 + Math.sin(nowSec * 5) * 0.1).toFixed(2)})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(ship.x, ship.y, 26, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
    }

    // D. Active Choreography Stage Cues (delicate gilded floor rings & ribbons linking dancing performers!)
    const ch = th.choreo;
    if (ch && ch.members?.length) {
        const alpha = Math.min(1, ch.t * 2) * Math.min(1, (ch.dur - ch.t) * 2);
        ctx.save();
        ctx.globalAlpha = alpha * 0.55;
        ctx.strokeStyle = "#f2d68a";
        ctx.lineWidth = 1.6;
        ctx.setLineDash([7, 6]);
        if (ch.kind === "waltz") {
            ctx.beginPath();
            ctx.ellipse(ch.cx, ch.cy, ch.r, ch.r * 0.64, 0, 0, Math.PI * 2);
            ctx.stroke();
        } else if (ch.kind === "chorus_line") {
            ctx.beginPath();
            ctx.moveTo(-290, -62); ctx.lineTo(290, -62);
            ctx.stroke();
        } else if (ch.kind === "mirror") {
            ctx.beginPath();
            ctx.moveTo(0, -185); ctx.lineTo(0, 120);
            ctx.stroke();
        }
        ctx.setLineDash([]);
        // Delicate golden ribbon connecting dancers in formation
        const alive = ch.members.filter((m) => m && m.hp > 0);
        if (alive.length >= 2) {
            ctx.strokeStyle = "rgba(245, 210, 130, 0.36)";
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            alive.forEach((m, i) => {
                if (i === 0) ctx.moveTo(m.x, m.y);
                else ctx.lineTo(m.x, m.y);
            });
            if (ch.kind === "waltz" && alive.length >= 3) ctx.closePath();
            ctx.stroke();
        }
        ctx.restore();
    }
}

// Handcrafted Backstage Dressing Room — Full Refugio Lunar Craft!
export function drawCamerinoFloor(ctx, state, nowSec) {
    const { arenaW, arenaH } = state;
    const wallH = 92;

    // Dark backstage void outside
    ctx.fillStyle = "#08070c";
    ctx.fillRect(-arenaW - 180, -arenaH - 120, (arenaW + 180) * 2, (arenaH + 120) * 2);

    // 1. Cozy cream/burgundy striped backstage wallpaper along north wall
    for (let wx = -arenaW; wx < arenaW; wx += 28) {
        ctx.fillStyle = ((wx / 28) | 0) % 2 === 0 ? "#2e1f24" : "#26191e";
        ctx.fillRect(wx, -arenaH, 28, wallH);
    }
    ctx.fillStyle = "#4d3528";
    ctx.fillRect(-arenaW, -arenaH + wallH - 14, arenaW * 2, 16);
    ctx.fillStyle = "#d8b458";
    ctx.fillRect(-arenaW, -arenaH + wallH - 14, arenaW * 2, 2);

    // 2. Warm honey-oak floorboards
    drawOakPlanks(ctx, -arenaW, -arenaH + wallH, arenaW * 2, arenaH * 2 - wallH, "#593b29", "#513424", "#2e1d14", "rgba(255, 224, 180, 0.07)");

    // 3. Plush crimson woven runner rug with gold trim & fringes
    const rx = -270, ry = -52, rw = 540, rh = 138;
    ctx.fillStyle = "rgba(0, 0, 0, 0.32)";
    ctx.fillRect(rx + 4, ry + 5, rw, rh);
    ctx.fillStyle = "#cfc3a8";
    for (let fy = ry + 10; fy < ry + rh - 10; fy += 9) {
        ctx.fillRect(rx - 7, fy, 7, 3);
        ctx.fillRect(rx + rw, fy, 7, 3);
    }
    ctx.fillStyle = "#6e1c28";
    ctx.strokeStyle = "#d8b458";
    ctx.lineWidth = 2.6;
    ctx.fillRect(rx, ry, rw, rh);
    ctx.strokeRect(rx, ry, rw, rh);
    ctx.strokeStyle = "rgba(242, 224, 178, 0.45)";
    ctx.lineWidth = 1.4;
    ctx.strokeRect(rx + 12, ry + 12, rw - 24, rh - 24);

    // 4. Dual Hollywood Vanity Mirrors with glowing round bulbs (back wall!)
    for (const vx of [-215, 215]) {
        // Wooden dressing counter
        ctx.fillStyle = "#3f291c";
        ctx.strokeStyle = "#120c08";
        ctx.lineWidth = 2;
        ctx.fillRect(vx - 72, -arenaH + wallH - 4, 144, 34);
        ctx.strokeRect(vx - 72, -arenaH + wallH - 4, 144, 34);
        // Mirror frame
        ctx.fillStyle = "#c9a458";
        ctx.fillRect(vx - 54, -arenaH + 14, 108, 66);
        ctx.strokeRect(vx - 54, -arenaH + 14, 108, 66);
        // Soft tinted glass reflection
        const mg = ctx.createLinearGradient(vx - 46, -arenaH + 20, vx + 46, -arenaH + 74);
        mg.addColorStop(0, "#41546b");
        mg.addColorStop(0.5, "#60778f");
        mg.addColorStop(1, "#2f3d4f");
        ctx.fillStyle = mg;
        ctx.fillRect(vx - 46, -arenaH + 20, 92, 54);
        ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
        ctx.beginPath(); ctx.moveTo(vx - 38, -arenaH + 74); ctx.lineTo(vx - 12, -arenaH + 20); ctx.lineTo(vx + 6, -arenaH + 20); ctx.lineTo(vx - 20, -arenaH + 74); ctx.closePath(); ctx.fill();
        // Glowing warm vanity bulbs around mirror frame
        for (let bx = vx - 46; bx <= vx + 46; bx += 23) {
            for (const by of [-arenaH + 17, -arenaH + 77]) {
                ctx.fillStyle = "#fff4cf";
                ctx.beginPath(); ctx.arc(bx, by, 3.8, 0, Math.PI * 2); ctx.fill();
            }
        }
        // Cute props on the counter: tiny teacup, ribbon & brush
        ctx.fillStyle = "#f4f0e4"; ctx.fillRect(vx - 46, -arenaH + wallH + 6, 9, 8);
        ctx.fillStyle = "#6e422e"; ctx.fillRect(vx - 44, -arenaH + wallH + 8, 5, 4);
        ctx.fillStyle = "#e879a8"; ctx.fillRect(vx + 18, -arenaH + wallH + 8, 18, 5);
        ctx.fillStyle = "#9ce6f2"; ctx.fillRect(vx + 42, -arenaH + wallH + 5, 8, 12);
    }

    // Unopened invitations stack (red wax seals!) OR dried pale flower crown after Theater clear!
    const intermission = state.pasilloState?.intermission || 1;
    if (intermission === 1) {
        ctx.save();
        ctx.translate(-115, -118);
        for (let k = 0; k < 3; k++) {
            ctx.fillStyle = "#f2e8d4"; ctx.strokeStyle = "#4d3c2e"; ctx.lineWidth = 1.2;
            ctx.fillRect(-12 + k * 2, -8 - k * 2, 24, 15); ctx.strokeRect(-12 + k * 2, -8 - k * 2, 24, 15);
            ctx.fillStyle = "#b8283a"; ctx.fillRect(-1 + k * 2, -2 - k * 2, 4, 4);
        }
        ctx.restore();
    } else {
        ctx.save();
        ctx.translate(-115, -118);
        ctx.fillStyle = "#5c422f"; ctx.fillRect(-18, -10, 36, 20);
        ctx.fillStyle = "#f2ead8"; ctx.fillRect(-14, -7, 13, 14); ctx.fillRect(1, -7, 13, 14);
        if (state.theaterCleared) {
            // Written final page line + small dried pale flower crown beside the script!
            ctx.fillStyle = "#3a2e28";
            ctx.fillRect(3, -3, 9, 1.5); ctx.fillRect(3, 1, 7, 1.5);
            ctx.strokeStyle = "#c9bfa8"; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(28, 2, 8, 0, Math.PI * 2); ctx.stroke();
            for (const [fx, fy] of [[24, -4], [32, -4], [28, 9]]) {
                ctx.fillStyle = "#d8e4ec"; ctx.fillRect(fx - 2, fy - 2, 4, 4);
            }
        }
        ctx.restore();

        // Discarded broken "extras" half-hidden behind a side curtain (silent echo of Pilot chassis!)
        ctx.save();
        ctx.translate(-350, 122);
        ctx.fillStyle = "#161822"; ctx.fillRect(-28, -22, 56, 44);
        ctx.fillStyle = "#9aa0ad"; ctx.strokeStyle = "#0e1018"; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-12, 8); ctx.lineTo(-4, -12); ctx.lineTo(4, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#b8b4aa"; ctx.beginPath(); ctx.arc(14, -2, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#6e1526"; ctx.fillRect(-28, -22, 16, 44);
        ctx.restore();
    }

    // 5. Left Costume Rack with hanging capes & paper crown
    ctx.save();
    ctx.translate(-355, 42);
    ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.fillRect(-38, 14, 80, 12);
    ctx.strokeStyle = "#b8b4aa"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-36, -38); ctx.lineTo(36, -38); ctx.moveTo(-32, -38); ctx.lineTo(-32, 18); ctx.moveTo(32, -38); ctx.lineTo(32, 18); ctx.stroke();
    const capes = [[-24, "#7a1d2a"], [-8, "#4c2c59"], [8, "#295246"], [22, "#c9a458"]];
    for (const [cx, col] of capes) {
        ctx.fillStyle = col;
        ctx.fillRect(cx - 5, -34, 12, 34);
        ctx.strokeStyle = "#0e0c10"; ctx.lineWidth = 1.2; ctx.strokeRect(cx - 5, -34, 12, 34);
    }
    ctx.restore();

    // 6. Right Wooden Prop Crates painted with gold stars
    ctx.save();
    ctx.translate(345, 52);
    for (const [ox, oy, sz] of [[-18, -14, 38], [16, 6, 32]]) {
        ctx.fillStyle = "#5c3d28";
        ctx.strokeStyle = "#160e08";
        ctx.lineWidth = 2;
        ctx.fillRect(ox, oy, sz, sz);
        ctx.strokeRect(ox, oy, sz, sz);
        ctx.strokeStyle = "#3f291a";
        ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + sz, oy + sz); ctx.moveTo(ox + sz, oy); ctx.lineTo(ox, oy + sz); ctx.stroke();
        ctx.fillStyle = "#e5c158";
        ctx.fillRect(ox + sz * 0.5 - 3, oy + sz * 0.5 - 3, 6, 6);
    }
    ctx.restore();

    // 7. Overhead warm festoon string lights softly draped across ceiling
    ctx.strokeStyle = "rgba(25, 18, 18, 0.7)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-arenaW + 20, -arenaH + 18);
    ctx.quadraticCurveTo(0, -arenaH + 46, arenaW - 20, -arenaH + 18);
    ctx.stroke();
    for (let i = 0; i <= 8; i++) {
        const u = i / 8;
        const lx = -arenaW + 40 + u * (arenaW * 2 - 80);
        const ly = -arenaH + 18 + Math.sin(u * Math.PI) * 20;
        const glow = 0.75 + Math.sin(nowSec * 2.5 + i) * 0.18;
        const g = ctx.createRadialGradient(lx, ly, 1, lx, ly, 24);
        g.addColorStop(0, `rgba(255, 224, 152, ${(0.34 * glow).toFixed(2)})`);
        g.addColorStop(1, "rgba(255, 200, 120, 0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(lx, ly, 24, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fff1c4";
        ctx.beginPath(); ctx.arc(lx, ly, 3.2, 0, Math.PI * 2); ctx.fill();
    }

    // 8. Soft warm vignette around outer brick frame
    const vig = ctx.createRadialGradient(0, 10, 160, 0, 10, arenaW * 1.05);
    vig.addColorStop(0, "rgba(255, 220, 170, 0.08)");
    vig.addColorStop(1, "rgba(6, 4, 10, 0.56)");
    ctx.fillStyle = vig;
    ctx.fillRect(-arenaW, -arenaH, arenaW * 2, arenaH * 2);
}

// Handcrafted Destructible Theater Obstacles (cardboard trees, palace pillars, backstage crates & low lamps!)
export function drawTheaterObstacles(ctx, obstacles, nowSec) {
    if (!obstacles || !obstacles.length) return;
    for (const obs of obstacles) {
        ctx.save();
        ctx.translate(obs.x, obs.y);
        const flash = (obs.hitFlash || 0) > 0;
        const cracked = obs.hp < obs.maxHp * 0.55;

        if (obs.broken) {
            // Cute low flat remnant / splintered wooden base left on stage floor
            ctx.fillStyle = "rgba(8, 4, 6, 0.35)";
            ctx.beginPath(); ctx.ellipse(0, 8, obs.r * 0.9, 6, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = obs.kind === "bosque_tree" ? "#3f2a1d" : "#4a3224";
            ctx.fillRect(-obs.r * 0.65, 2, obs.r * 1.3, 6);
            ctx.fillStyle = "#b89c78";
            ctx.fillRect(-8, -2, 5, 6);
            ctx.fillRect(6, 0, 4, 5);
            ctx.restore();
            continue;
        }

        // Contact shadow
        ctx.fillStyle = "rgba(8, 4, 6, 0.44)";
        ctx.beginPath(); ctx.ellipse(2, 16, obs.r * 1.05, 8, 0, 0, Math.PI * 2); ctx.fill();

        if (obs.kind === "bosque_tree") {
            // Wooden triangular easel support poking out right side
            ctx.strokeStyle = "#6e4d32"; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(10, -10); ctx.lineTo(26, 16); ctx.moveTo(26, 16); ctx.lineTo(6, 16); ctx.stroke();
            // Cardboard trunk
            ctx.fillStyle = flash ? "#fff" : "#593824";
            ctx.fillRect(-6, 0, 12, 18);
            // Layered painted boughs with ivory cardboard edge
            const tiers = [[-28, 2, 56, -28], [-22, -16, 44, -26], [-16, -32, 32, -22]];
            tiers.forEach(([x, y, w, h], i) => {
                ctx.fillStyle = flash ? "#fff" : (i === 0 ? "#214e3e" : (i === 1 ? "#2b634f" : "#377c63"));
                ctx.strokeStyle = "#dcd3b8"; ctx.lineWidth = 1.6;
                ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w * 0.5, y + h); ctx.lineTo(x + w, y); ctx.closePath();
                ctx.fill(); ctx.stroke();
            });
            if (cracked) {
                ctx.strokeStyle = "#16100c"; ctx.lineWidth = 2;
                ctx.beginPath(); ctx.moveTo(-6, -24); ctx.lineTo(2, -10); ctx.lineTo(-4, 0); ctx.stroke();
            }
        } else if (obs.kind === "corte_pillar") {
            ctx.fillStyle = flash ? "#fff" : "#5c202c"; ctx.strokeStyle = "#140a10"; ctx.lineWidth = 2;
            ctx.fillRect(-18, -32, 36, 48); ctx.strokeRect(-18, -32, 36, 48);
            ctx.fillStyle = "#d8b458";
            ctx.fillRect(-22, -36, 44, 7); ctx.strokeRect(-22, -36, 44, 7);
            ctx.fillRect(-22, 12, 44, 7); ctx.strokeRect(-22, 12, 44, 7);
            // Highlight stripe & crack showing wood/metal inside
            ctx.fillStyle = "rgba(255, 224, 180, 0.16)";
            ctx.fillRect(-12, -26, 6, 36);
            if (cracked) {
                ctx.fillStyle = "#22252e";
                ctx.fillRect(-8, -12, 14, 16);
                ctx.strokeStyle = "#120a0c"; ctx.lineWidth = 1.8;
                ctx.beginPath(); ctx.moveTo(-12, -20); ctx.lineTo(0, -6); ctx.lineTo(10, 4); ctx.stroke();
            }
        } else if (obs.kind === "stage_crate") {
            ctx.fillStyle = flash ? "#fff" : "#61412b"; ctx.strokeStyle = "#160e08"; ctx.lineWidth = 2.2;
            ctx.fillRect(-24, -20, 48, 38); ctx.strokeRect(-24, -20, 48, 38);
            ctx.strokeStyle = "#3f291a"; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(-24, -20); ctx.lineTo(24, 18); ctx.moveTo(24, -20); ctx.lineTo(-24, 18); ctx.stroke();
            ctx.fillStyle = "#e5c158"; ctx.fillRect(-5, -5, 10, 10);
            ctx.fillStyle = "rgba(240, 226, 188, 0.35)"; ctx.fillRect(-22, -18, 44, 3);
            if (cracked) {
                ctx.strokeStyle = "#140b06"; ctx.lineWidth = 2;
                ctx.beginPath(); ctx.moveTo(-10, -18); ctx.lineTo(2, -2); ctx.lineTo(12, 16); ctx.stroke();
            }
        } else if (obs.kind === "stage_lamp") {
            const flick = 0.78 + Math.sin(nowSec * 6 + obs.x) * 0.2;
            const lg = ctx.createRadialGradient(0, -6, 2, 0, -6, 32);
            lg.addColorStop(0, `rgba(255, 224, 146, ${(0.35 * flick).toFixed(2)})`);
            lg.addColorStop(1, "rgba(255, 190, 90, 0)");
            ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(0, -6, 32, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#3d2f22"; ctx.strokeStyle = "#140e08"; ctx.lineWidth = 1.8;
            ctx.fillRect(-10, 4, 20, 12); ctx.strokeRect(-10, 4, 20, 12);
            ctx.fillStyle = flash ? "#fff" : "#ffeaa0";
            ctx.fillRect(-8, -14, 16, 18); ctx.strokeRect(-8, -14, 16, 18);
            ctx.fillStyle = "#d8b458"; ctx.fillRect(-11, -17, 22, 4);
        }

        ctx.restore();
    }
}
