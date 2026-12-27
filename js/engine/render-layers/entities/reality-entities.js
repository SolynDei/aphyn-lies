// Zona 3 — «La Realidad» High-Craft Pixel-Art Pilot-Chassis Sprites & Hazard Telegraphs
// Layered cel-shaded slate/steel/rust hulls with panel seams, rivets, battle scars & animated exhaust plumes!

function r(ctx, x, y, w, h, fill) {
    if (fill) ctx.fillStyle = fill;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawExhaustPlume(ctx, x, y, len, w, colOuter, colInner, flicker) {
    const fl = Math.round(len * (0.72 + flicker * 0.45));
    r(ctx, x - fl, y - Math.floor(w / 2), fl, w, colOuter);
    r(ctx, x - Math.floor(fl * 0.58), y - Math.max(1, Math.floor((w - 2) / 2)), Math.floor(fl * 0.58), Math.max(2, w - 2), colInner);
    if (flicker > 0.55) r(ctx, x - fl - 4, y - 1, 2, 2, colInner);
}

export function drawPilotEnemy(ctx, e, nowSec, opts = null) {
    if (!e?.kind?.startsWith("pilot_")) return false;
    const poweredOff = Boolean(opts?.poweredOff);
    const squadBlue = Boolean(opts?.squadBlue);
    const flash = !poweredOff && e.hitFlash > 0;
    const ang = typeof e.faceAng === "number" ? e.faceAng : Math.atan2(e.aimY || 1, e.aimX || 0);
    const flk = poweredOff ? 0 : (Math.sin(nowSec * 36 + (e.x || 0) * 0.3) + 1) * 0.5;
    const bob = (!poweredOff && e.museumDisplay) ? Math.sin(nowSec * 2.6 + (e.x || 0) * 0.04) * 2.2 : 0;

    // World-space telegraphs & tethers drawn BEFORE ship rotation
    if (!poweredOff && e.kind === "pilot_sniper" && e.sniperWindup > 0) {
        const a = e.sniperAng ?? ang;
        const locked = e.sniperWindup <= 0.35;
        ctx.save();
        ctx.strokeStyle = locked ? "#ffffff" : "rgba(110, 231, 255, 0.72)";
        ctx.lineWidth = locked ? 3.2 : 1.6;
        ctx.setLineDash(locked ? [] : [10, 8]);
        ctx.beginPath();
        ctx.moveTo(e.x, e.y);
        ctx.lineTo(e.x + Math.cos(a) * 580, e.y + Math.sin(a) * 580);
        ctx.stroke();
        ctx.restore();
    }
    if (!poweredOff && e.kind === "pilot_blade" && e.telegraph > 0) {
        ctx.save();
        ctx.strokeStyle = Math.floor(nowSec * 22) % 2 === 0 ? "#ff5c72" : "#ffe28a";
        ctx.lineWidth = 2.6;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.moveTo(e.x, e.y);
        ctx.lineTo(e.x + (e.chargeDx || 0) * 195, e.y + (e.chargeDy || 0) * 195);
        ctx.stroke();
        ctx.restore();
    }
    if (!poweredOff && e.kind === "pilot_pod" && e.healTarget && e.healTarget.hp > 0) {
        ctx.save();
        ctx.strokeStyle = `rgba(110, 231, 255, ${(0.55 + Math.sin(nowSec * 10) * 0.25).toFixed(2)})`;
        ctx.lineWidth = 3;
        ctx.setLineDash([7, 4]);
        ctx.beginPath();
        ctx.moveTo(e.x, e.y);
        ctx.lineTo(e.healTarget.x, e.healTarget.y);
        ctx.stroke();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();
    }

    ctx.save();
    ctx.translate(Math.round(e.x), Math.round(e.y + bob));
    const eliteScale = e.isRealityElite ? 1.38 : 1;
    ctx.scale((e.squashX || 1) * eliteScale, (e.squashY || 1) * eliteScale);

    // Golden Elite Commander seal
    if (e.isRealityElite) {
        ctx.save();
        ctx.strokeStyle = "#e5c158";
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(0, 0, 26 + Math.sin(nowSec * 6) * 2, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
    }

    // Crisp ground contact shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
    ctx.beginPath(); ctx.ellipse(0, 16 - bob * 0.4, (e.radius || 18) * 1.12, 8.5, 0, 0, Math.PI * 2); ctx.fill();

    // Rotate nose along facing angle (+X = forward)
    ctx.rotate(ang);

    const out = "#0a0c12";
    const hi  = flash ? "#ffffff" : (squadBlue ? "#dff2ff" : "#a8b2c4");
    const mid = flash ? "#ffffff" : (squadBlue ? "#7ca7d0" : "#6c7484");
    const shd = flash ? "#dcdcdc" : (squadBlue ? "#3f628c" : "#404654");
    const drk = squadBlue ? "#1d2e47" : "#222734";
    const trimWarn = squadBlue ? "#6ee7ff" : "#e58e40";
    const trimTip  = squadBlue ? "#aef2ff" : "#ff9b42";
    const eyeCol   = squadBlue ? "#6ee7ff" : "#ff4858";
    const eyeHi    = squadBlue ? "#eefcff" : "#ffd0d6";
    const visorMain = squadBlue ? "#6ee7ff" : "#f0b458";
    const visorDim  = squadBlue ? "#2f7da4" : "#9c6828";
    const capCol    = squadBlue ? "#72d8ff" : "#d8a83c";

    if (e.kind === "pilot_assault") {
        // === MK-II CHASIS DE ASALTO — Battered Slate Twin of the Player's Hero Ship ===
        if (!poweredOff) {
            drawExhaustPlume(ctx, -16, -7, 13, 4, "#3b769c", "#9ce6f2", flk);
            drawExhaustPlume(ctx, -16, 7, 13, 4, "#3b769c", "#9ce6f2", (flk + 0.3) % 1);
        }

        // Dark pixel outline base silhouette
        ctx.fillStyle = out;
        ctx.beginPath();
        ctx.moveTo(24, 0); ctx.lineTo(6, -9); ctx.lineTo(-10, -21); ctx.lineTo(-18, -16);
        ctx.lineTo(-14, -4); ctx.lineTo(-18, 0); ctx.lineTo(-14, 4);
        ctx.lineTo(-18, 16); ctx.lineTo(-10, 21); ctx.lineTo(6, 9);
        ctx.closePath(); ctx.fill();

        // Main swept delta wings (shaded top/bottom halves)
        ctx.fillStyle = hi;
        ctx.beginPath(); ctx.moveTo(21, 0); ctx.lineTo(4, -8); ctx.lineTo(-9, -18); ctx.lineTo(-15, -14); ctx.lineTo(-12, 0); ctx.closePath(); ctx.fill();
        ctx.fillStyle = shd;
        ctx.beginPath(); ctx.moveTo(21, 0); ctx.lineTo(4, 8); ctx.lineTo(-9, 18); ctx.lineTo(-15, 14); ctx.lineTo(-12, 0); ctx.closePath(); ctx.fill();
        // Central armored fuselage spine
        r(ctx, -12, -5, 26, 10, mid);
        r(ctx, -10, -4, 24, 3, hi);
        r(ctx, -10, 2, 22, 3, drk);
        // Rear engine nozzles
        r(ctx, -18, -9, 6, 5, drk); r(ctx, -17, -8, 2, 3, "#606a7c");
        r(ctx, -18, 4, 6, 5, drk);  r(ctx, -17, 5, 2, 3, "#606a7c");
        // Weathered battle scar / hull stripe (clean cyan telemetry when in squadBlue mode!)
        r(ctx, -4, -13, 6, 4, drk);
        r(ctx, -3, -12, 4, 2, trimWarn);
        // Wingtip gun pods
        r(ctx, -10, -19, 8, 3, squadBlue ? "#94bee4" : "#8a92a4"); r(ctx, -2, -19, 4, 2, trimTip);
        r(ctx, -10, 16, 8, 3, squadBlue ? "#4f749c" : "#505868");  r(ctx, -2, 17, 4, 2, squadBlue ? "#4eaad0" : "#b86b2a");
        // Recessed pilot visor
        r(ctx, 2, -4, 10, 8, "#161922");
        r(ctx, 4, -3, 7, 3, visorMain);
        r(ctx, 5, 1, 5, 2, visorDim);
        // Spine rivet & panel seam ticks
        r(ctx, -6, -1, 2, 2, "#1c202a"); r(ctx, -1, -1, 2, 2, "#1c202a");
    } else if (e.kind === "pilot_bastion") {
        // === B-04 BASTIÓN BLINDADO — Heavy Square Siege Tank + Hexagonal Energy Shield ===
        if (!poweredOff) {
            drawExhaustPlume(ctx, -22, -11, 10, 6, "#a84c2c", "#ffc468", flk);
            drawExhaustPlume(ctx, -22, 11, 10, 6, "#a84c2c", "#ffc468", (flk + 0.4) % 1);
        }

        // Thick outer dark armor border
        r(ctx, -22, -24, 40, 48, out);
        // Side sloped heavy shoulder slabs
        r(ctx, -20, -22, 36, 10, mid); r(ctx, -20, -22, 36, 3, hi);
        r(ctx, -20, 12, 36, 10, shd);  r(ctx, -20, 19, 36, 3, drk);
        // Central armored core hull
        r(ctx, -18, -12, 34, 24, squadBlue ? "#5c84b0" : "#545b6b");
        r(ctx, -14, -9, 24, 18, squadBlue ? "#334c6e" : "#353b48");
        r(ctx, -10, -5, 16, 10, "#1c202a");
        // Rear radiator vent grill + corner trim
        r(ctx, -22, -14, 5, 8, "#262c38"); r(ctx, -22, 6, 5, 8, "#262c38");
        r(ctx, -19, -21, 5, 5, capCol); r(ctx, -19, 16, 5, 5, capCol);
        // Heavy armored rivets
        for (const [rx, ry] of [[-12, -18], [2, -18], [-12, 16], [2, 16]]) r(ctx, rx, ry, 3, 3, "#1a1e28");
        // Twin protruding heavy cannons
        r(ctx, 14, -19, 12, 8, drk); r(ctx, 16, -18, 9, 3, hi); r(ctx, 24, -17, 3, 4, squadBlue ? "#9ce6f2" : "#ff687a");
        r(ctx, 14, 11, 12, 8, drk);  r(ctx, 16, 12, 9, 3, mid); r(ctx, 24, 13, 3, 4, squadBlue ? "#9ce6f2" : "#ff687a");
        // Core eye slit (uncorrupted cyan in squadBlue mode!)
        r(ctx, -4, -3, 10, 6, eyeCol); r(ctx, 0, -2, 5, 2, eyeHi);

        // Multi-layer curved hexagonal cyan frontal shield barrier!
        if (!poweredOff) {
            ctx.save();
            const shPulse = 0.72 + Math.sin(nowSec * 6) * 0.22;
            ctx.strokeStyle = `rgba(110, 231, 255, ${(shPulse * 0.35).toFixed(2)})`;
            ctx.lineWidth = 10;
            ctx.beginPath(); ctx.arc(2, 0, 30, -0.96, 0.96); ctx.stroke();
            ctx.strokeStyle = "#6ee7ff";
            ctx.lineWidth = 3.5;
            ctx.beginPath(); ctx.arc(2, 0, 30, -0.96, 0.96); ctx.stroke();
            ctx.strokeStyle = "#eafcff";
            ctx.lineWidth = 1.6;
            ctx.setLineDash([7, 5]);
            ctx.beginPath(); ctx.arc(2, 0, 27, -0.90, 0.90); ctx.stroke();
            ctx.restore();
        }
    } else if (e.kind === "pilot_sniper") {
        // === R-07 TIRADOR RAILGUN — Long Precision Twin-Rail Interceptor ===
        if (!poweredOff) drawExhaustPlume(ctx, -20, 0, 14, 4, "#246684", "#8ceeff", flk);
        const charging = !poweredOff && e.sniperWindup > 0;

        // Silhouette outline
        ctx.fillStyle = out;
        ctx.beginPath();
        ctx.moveTo(10, -10); ctx.lineTo(-10, -17); ctx.lineTo(-22, -12); ctx.lineTo(-16, 0);
        ctx.lineTo(-22, 12); ctx.lineTo(-10, 17); ctx.lineTo(10, 10);
        ctx.closePath(); ctx.fill();
        // Swept rear stabilizer fins
        ctx.fillStyle = hi;
        ctx.beginPath(); ctx.moveTo(8, -8); ctx.lineTo(-9, -15); ctx.lineTo(-19, -10); ctx.lineTo(-13, 0); ctx.closePath(); ctx.fill();
        ctx.fillStyle = shd;
        ctx.beginPath(); ctx.moveTo(8, 8); ctx.lineTo(-9, 15); ctx.lineTo(-19, 10); ctx.lineTo(-13, 0); ctx.closePath(); ctx.fill();

        // Central sleek chassis body + capacitor coil
        r(ctx, -14, -6, 22, 12, mid);
        r(ctx, -12, -5, 18, 3, hi);
        r(ctx, -10, -2, 6, 4, capCol);
        // Optical scope dome
        r(ctx, -2, -4, 8, 8, "#161a24"); r(ctx, 0, -3, 5, 3, "#6ee7ff");

        // Long split Twin Railgun Forks with energized coil bands!
        r(ctx, 6, -9, 24, 6, drk);  r(ctx, 8, -8, 20, 2, hi);
        r(ctx, 6, 3, 24, 6, drk);   r(ctx, 8, 4, 20, 2, mid);
        const coilCol = charging ? "#6ee7ff" : "#2f5f72";
        for (let cx = 10; cx <= 24; cx += 6) {
            r(ctx, cx, -3, 3, 6, coilCol);
        }
        // Charging plasma tip between rail forks
        if (charging) {
            const rad = 4.5 + Math.sin(nowSec * 36) * 2;
            ctx.fillStyle = "#6ee7ff";
            ctx.beginPath(); ctx.arc(29, 0, rad + 2.5, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#ffffff";
            ctx.beginPath(); ctx.arc(29, 0, rad * 0.65, 0, Math.PI * 2); ctx.fill();
        }
    } else if (e.kind === "pilot_mortar") {
        // === M-12 ARTILLERÍA MORTERO — Heavy Hexagonal Siege Battery ===
        if (!poweredOff) {
            drawExhaustPlume(ctx, -24, -8, 8, 5, "#8c3b20", "#ffae54", flk);
            drawExhaustPlume(ctx, -24, 8, 8, 5, "#8c3b20", "#ffae54", (flk + 0.5) % 1);
        }

        // Thick hex chassis outline
        ctx.fillStyle = out;
        ctx.beginPath();
        ctx.moveTo(22, -13); ctx.lineTo(26, 0); ctx.lineTo(22, 13);
        ctx.lineTo(-16, 22); ctx.lineTo(-24, 12); ctx.lineTo(-24, -12); ctx.lineTo(-16, -22);
        ctx.closePath(); ctx.fill();
        // Shaded olive-slate armor plating
        ctx.fillStyle = "#7a8274";
        ctx.beginPath(); ctx.moveTo(19, -11); ctx.lineTo(23, 0); ctx.lineTo(-21, 0); ctx.lineTo(-21, -10); ctx.lineTo(-14, -19); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#4d5248";
        ctx.beginPath(); ctx.moveTo(19, 11); ctx.lineTo(23, 0); ctx.lineTo(-21, 0); ctx.lineTo(-21, 10); ctx.lineTo(-14, 19); ctx.closePath(); ctx.fill();
        // Caution stripes & side ammo canisters
        for (let sx = -14; sx <= 6; sx += 8) {
            r(ctx, sx, -18, 4, 5, "#e5b642");
            r(ctx, sx, 13, 4, 5, "#e5b642");
        }
        r(ctx, -18, -11, 7, 22, "#2a2f3a");
        r(ctx, -16, -9, 3, 5, "#ff7c44"); r(ctx, -16, 4, 3, 5, "#ff7c44");
        // Central dorsal mortar drum + recoil collar + molten glow core
        ctx.fillStyle = out; ctx.beginPath(); ctx.arc(0, 0, 12.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#363b42"; ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#14161c"; ctx.beginPath(); ctx.arc(0, 0, 6.5, 0, Math.PI * 2); ctx.fill();
        const mPulse = 0.7 + Math.sin(nowSec * 8) * 0.3;
        ctx.fillStyle = `rgba(255, 155, 66, ${mPulse.toFixed(2)})`;
        ctx.beginPath(); ctx.arc(0, 0, 4.2, 0, Math.PI * 2); ctx.fill();
        r(ctx, -1, -1, 3, 3, "#fff0c4");
    } else if (e.kind === "pilot_blade") {
        // === K-05 INTERCEPTADOR — Sleek Swept Katana-Wing Assassin ===
        if (!poweredOff) {
            drawExhaustPlume(ctx, -16, -6, 17, 4, "#a8243c", "#ff90a2", flk);
            drawExhaustPlume(ctx, -16, 6, 17, 4, "#a8243c", "#ff90a2", (flk + 0.35) % 1);
        }

        // Sharp outer crimson-edged blade wing outline
        ctx.fillStyle = out;
        ctx.beginPath();
        ctx.moveTo(30, 0); ctx.lineTo(4, -22); ctx.lineTo(-14, -18); ctx.lineTo(-18, -9);
        ctx.lineTo(-12, 0); ctx.lineTo(-18, 9); ctx.lineTo(-14, 18); ctx.lineTo(4, 22);
        ctx.closePath(); ctx.fill();
        // Leading plasma blade sheen (white/crimson razor edge!)
        ctx.fillStyle = "#ff4c68";
        ctx.beginPath(); ctx.moveTo(28, 0); ctx.lineTo(4, -20); ctx.lineTo(-8, -15); ctx.lineTo(14, 0); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#d92b48";
        ctx.beginPath(); ctx.moveTo(28, 0); ctx.lineTo(4, 20); ctx.lineTo(-8, 15); ctx.lineTo(14, 0); ctx.closePath(); ctx.fill();
        // Inner dark obsidian fuselage dagger
        ctx.fillStyle = "#484e5e";
        ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(-2, -11); ctx.lineTo(-14, -8); ctx.lineTo(-10, 0); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#262a36";
        ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(-2, 11); ctx.lineTo(-14, 8); ctx.lineTo(-10, 0); ctx.closePath(); ctx.fill();
        // Bright ivory-gold dorsal spine & sharp cockpit visor
        r(ctx, -6, -2, 24, 4, "#f4eedc");
        r(ctx, 4, -1, 12, 2, "#ff8ca0");
        r(ctx, -8, -4, 6, 3, "#e5c158");
    } else if (e.kind === "pilot_pod") {
        // === P-09 ECO DE POD — Intricate Rusty Orbital Repair Drone ===
        // Broken top antenna with faint blinking red beacon
        ctx.strokeStyle = "#8a92a4"; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(-4, -12); ctx.lineTo(-10, -22); ctx.stroke();
        r(ctx, -12, -24, 4, 4, Math.floor(nowSec * 6) % 2 === 0 ? "#ff5c72" : "#441e26");

        // Articulated mechanical clamp arms on top/bottom
        r(ctx, 8, -14, 10, 4, drk); r(ctx, 16, -12, 4, 5, "#8a92a4");
        r(ctx, 8, 10, 10, 4, drk);  r(ctx, 16, 7, 4, 5, "#8a92a4");
        // Oxidized octagonal body frame
        r(ctx, -15, -15, 30, 30, out);
        r(ctx, -13, -13, 26, 26, "#6c5f58");
        r(ctx, -13, -13, 26, 5, "#94847a"); // top rust highlight
        r(ctx, -13, 8, 26, 5, "#423935");   // bottom shadow
        // Inner dark casing + chipped paint patch exposing brass
        r(ctx, -9, -9, 18, 18, "#262832");
        r(ctx, -11, -11, 5, 4, "#b86b3a");
        // Rear cooling vents
        r(ctx, -17, -7, 4, 5, "#3a404c"); r(ctx, -17, 2, 4, 5, "#3a404c");
        // Rotating glowing cyan iris eye!
        r(ctx, -5, -5, 11, 10, "#102834");
        r(ctx, -3, -3, 8, 6, "#6ee7ff");
        r(ctx, 0, -2, 4, 3, "#ffffff");
    }

    ctx.restore();
    if (!e.isAlly && (e.bleedBuild || 0) > 0 && (e.bleedMax || 0) > 0 && e.hp > 0) {
        const bw = Math.max(26, Math.min(46, (e.radius || 18) * 1.55));
        const bPct = Math.max(0, Math.min(1, e.bleedBuild / e.bleedMax));
        const by = e.y + (e.radius || 18) + 12;
        ctx.save();
        ctx.fillStyle = "rgba(22, 6, 12, 0.90)";
        ctx.fillRect(e.x - bw / 2, by, bw, 4);
        ctx.fillStyle = bPct >= 0.8 ? "#ff6b81" : "#c81e3a";
        ctx.fillRect(e.x - bw / 2 + 0.5, by + 0.5, (bw - 1) * bPct, 3);
        ctx.strokeStyle = "rgba(255, 110, 134, 0.72)";
        ctx.lineWidth = 0.8;
        ctx.strokeRect(e.x - bw / 2, by, bw, 4);
        ctx.restore();
    }
    return true;
}

export function drawRealityHazards(ctx, hazards, nowSec) {
    if (!hazards?.length) return;
    for (const h of hazards) {
        ctx.save();
        if (h.kind === "mortar") {
            const p = Math.max(0, Math.min(1, h.t / Math.max(0.05, h.dur)));
            ctx.strokeStyle = p > 0.72 ? "#ff4858" : "#ff9b42";
            ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2); ctx.stroke();
            ctx.fillStyle = `rgba(255, 110, 64, ${(0.12 + p * 0.25).toFixed(2)})`;
            ctx.beginPath(); ctx.arc(h.x, h.y, h.radius * p, 0, Math.PI * 2); ctx.fill();
            const sx = h.fromX + (h.x - h.fromX) * p;
            const sy = h.fromY + (h.y - h.fromY) * p - Math.sin(p * Math.PI) * 140;
            ctx.fillStyle = "#14161e";
            ctx.beginPath(); ctx.arc(sx, sy, 6, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#ffcf70";
            ctx.fillRect(sx - 2, sy - 2, 4, 4);
        } else if (h.kind === "blade_cut") {
            const p = Math.max(0, Math.min(1, h.t / Math.max(0.05, h.dur)));
            const isFire = p >= 0.55;
            ctx.strokeStyle = isFire ? "#ff5c72" : (Math.floor(nowSec * 24) % 2 ? "#ffe28a" : "#ff5c72");
            ctx.lineWidth = isFire ? 10 * (1 - (p - 0.55) / 0.45) + 2 : 2.2;
            ctx.globalAlpha = isFire ? 0.9 : 0.72;
            ctx.beginPath(); ctx.moveTo(h.x1, h.y1); ctx.lineTo(h.x2, h.y2); ctx.stroke();
            if (isFire) {
                ctx.strokeStyle = "#ffffff";
                ctx.lineWidth = 3;
                ctx.stroke();
            }
        }
        ctx.restore();
    }
}
