// Rifle de Francotirador «Saphyros» — Supersonic Ballistic VFX, V-Shockwave Cone, Floor Craters & Active Reload Bar

function hash01(seed) {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
}

function drawTaperedRibbon(ctx, xStart, xEnd, halfWStart, halfWMid, halfWEnd, midFrac = 0.5) {
    const len = xEnd - xStart;
    if (len <= 1) return;
    const xm = xStart + len * midFrac;
    ctx.beginPath();
    ctx.moveTo(xStart, -halfWStart);
    ctx.quadraticCurveTo(xm, -halfWMid, xEnd, -halfWEnd);
    ctx.lineTo(xEnd, halfWEnd);
    ctx.quadraticCurveTo(xm, halfWMid, xStart, halfWStart);
    ctx.closePath();
    ctx.fill();
}

function drawStarFlare(ctx, x, y, r, rot, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -r); ctx.lineTo(r * 0.14, -r * 0.14);
    ctx.lineTo(r, 0); ctx.lineTo(r * 0.14, r * 0.14);
    ctx.lineTo(0, r); ctx.lineTo(-r * 0.14, r * 0.14);
    ctx.lineTo(-r, 0); ctx.lineTo(-r * 0.14, -r * 0.14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
}

function drawFloorImpactCrater(ctx, imp, nowSec) {
    if (imp.age < 0) return;
    const u = Math.max(0, imp.life / imp.maxLife);
    const blastT = Math.min(1, imp.age / 0.42);
    const blastFade = Math.max(0, 1 - blastT);
    const ov = Boolean(imp.overcharged);
    const rScale = ov ? 1.38 : (imp.isEcho ? 0.82 : 1.0);
    const seed = imp.seed || 1;

    ctx.save();
    ctx.translate(imp.x, imp.y);
    ctx.rotate(imp.ang);

    // 1. Dark elliptical scorch crater gouged into the floor plating along impact angle
    ctx.save();
    ctx.scale(1.32, 0.78);
    ctx.fillStyle = `rgba(3, 6, 14, ${(u * 0.74).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(0, 0, 18 * rScale, 0, Math.PI * 2);
    ctx.fill();

    // Inner molten crater ring cooling from ivory-gold -> sapphire -> char
    ctx.strokeStyle = ov
        ? `rgba(255, 226, 138, ${(u * 0.82).toFixed(3)})`
        : `rgba(56, 189, 248, ${(u * 0.72).toFixed(3)})`;
    ctx.lineWidth = (ov ? 2.6 : 1.9) * Math.max(0.4, u);
    ctx.beginPath();
    ctx.arc(0, 0, 11.5 * rScale, 0, Math.PI * 2);
    ctx.stroke();

    // Glowing molten pit center
    ctx.fillStyle = `rgba(125, 211, 252, ${(u * u * 0.65).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(1.5, 0, 6.2 * rScale * (0.4 + u * 0.6), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 2. Jagged radial ground fracture crack veins fanning outward along trajectory
    const cracks = ov ? 8 : 6;
    ctx.lineCap = "round";
    for (let k = 0; k < cracks; k++) {
        const h1 = hash01(seed * 13 + k * 7.3);
        const h2 = hash01(seed * 29 + k * 3.1);
        const cAng = (h1 - 0.5) * Math.PI * 1.45; // mostly fanning forward from impact!
        const cLen = (13 + h2 * 18) * rScale;
        const midX = Math.cos(cAng) * cLen * 0.52;
        const midY = Math.sin(cAng) * cLen * 0.52 + (h2 - 0.5) * 6;
        const endX = Math.cos(cAng) * cLen;
        const endY = Math.sin(cAng) * cLen;

        ctx.strokeStyle = `rgba(3, 6, 14, ${(u * 0.78).toFixed(3)})`;
        ctx.lineWidth = 2.1;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(midX, midY); ctx.lineTo(endX, endY); ctx.stroke();

        ctx.strokeStyle = ov
            ? `rgba(255, 226, 138, ${(u * 0.68).toFixed(3)})`
            : `rgba(125, 211, 252, ${(u * 0.60).toFixed(3)})`;
        ctx.lineWidth = 0.9;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(midX, midY); ctx.lineTo(endX, endY); ctx.stroke();
    }

    // 3. Initial explosive floor impact blast (flattened ring + forward V dust cone + bright starflare!)
    if (blastFade > 0) {
        const ringR = (10 + Math.pow(blastT, 0.55) * 52) * rScale;
        ctx.save();
        ctx.scale(1.25, 0.72);
        ctx.strokeStyle = ov
            ? `rgba(255, 226, 138, ${(blastFade * 0.92).toFixed(3)})`
            : `rgba(125, 211, 252, ${(blastFade * 0.85).toFixed(3)})`;
        ctx.lineWidth = (ov ? 3.8 : 2.6) * blastFade;
        ctx.beginPath(); ctx.arc(0, 0, ringR, 0, Math.PI * 2); ctx.stroke();

        // Crisp inner white pressure ring
        ctx.strokeStyle = `rgba(255, 255, 255, ${(blastFade * 0.75).toFixed(3)})`;
        ctx.lineWidth = 1.4 * blastFade;
        ctx.beginPath(); ctx.arc(0, 0, ringR * 0.68, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();

        // Forward V-shaped ionized plume / floor dust fan erupting forward from the bullet stop point
        const plumeLen = (24 + Math.pow(blastT, 0.5) * 62) * rScale;
        const plumeSpread = (16 + blastT * 30) * rScale;
        ctx.fillStyle = ov
            ? `rgba(255, 226, 138, ${(blastFade * 0.24).toFixed(3)})`
            : `rgba(125, 211, 252, ${(blastFade * 0.22).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(-4, 0);
        ctx.quadraticCurveTo(plumeLen * 0.45, -plumeSpread * 0.82, plumeLen, -plumeSpread);
        ctx.lineTo(plumeLen * 0.62, 0);
        ctx.lineTo(plumeLen, plumeSpread);
        ctx.quadraticCurveTo(plumeLen * 0.45, plumeSpread * 0.82, -4, 0);
        ctx.closePath();
        ctx.fill();

        // Sharp blinding directional ricochet sparks streaking outward!
        const sparkCount = ov ? 14 : 10;
        for (let s = 0; s < sparkCount; s++) {
            const sh1 = hash01(seed * 41 + s * 5.7);
            const sh2 = hash01(seed * 19 + s * 11.3);
            const sAng = (sh1 - 0.5) * 1.95; // forward fan
            const speed = (68 + sh2 * 135) * rScale;
            const dist = speed * Math.pow(blastT, 0.65);
            const sx = Math.cos(sAng) * dist;
            const sy = Math.sin(sAng) * dist;
            const tail = Math.min(dist, 12 + sh2 * 14) * blastFade;
            const tx = sx - Math.cos(sAng) * tail;
            const ty = sy - Math.sin(sAng) * tail;

            ctx.strokeStyle = s % 3 === 0
                ? `rgba(255, 255, 255, ${(blastFade * 0.96).toFixed(3)})`
                : (ov
                    ? `rgba(255, 226, 138, ${(blastFade * 0.92).toFixed(3)})`
                    : `rgba(56, 189, 248, ${(blastFade * 0.90).toFixed(3)})`);
            ctx.lineWidth = s % 3 === 0 ? 2.1 : 1.5;
            ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(sx, sy); ctx.stroke();
        }

        // Flash starflare right on impact
        if (imp.age < 0.19) {
            const ff = 1 - imp.age / 0.19;
            drawStarFlare(ctx, 2, 0, (ov ? 36 : 26) * ff, nowSec * 9 + seed, `rgba(255,255,255,${(ff * 0.95).toFixed(3)})`);
            drawStarFlare(ctx, 2, 0, (ov ? 22 : 16) * ff, -nowSec * 6, ov ? `rgba(255,226,138,${(ff * 0.85).toFixed(3)})` : `rgba(56,189,248,${(ff * 0.85).toFixed(3)})`);
        }
    }

    // 4. Slow cooling embers rising subtly inside fresh crater
    if (u > 0.2) {
        for (let m = 0; m < 4; m++) {
            const mh = hash01(seed * 7 + m * 17.9);
            const mx = (mh - 0.5) * 20 * rScale + Math.sin(nowSec * 3.5 + m * 2.1) * 3;
            const my = (hash01(seed * 11 + m * 4.3) - 0.5) * 14 * rScale - (1 - u) * 14;
            ctx.fillStyle = ov
                ? `rgba(255, 226, 138, ${(u * 0.72).toFixed(3)})`
                : `rgba(125, 211, 252, ${(u * 0.65).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(mx, my, (1.2 + mh * 1.4) * u, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    ctx.restore();
}

export function drawSaphyrosWorldFx(ctx, state, nowSec) {
    const ship = state.ship;
    const drag = ship?.saphyDrag;

    // 1. Grounded floor impact craters where Saphyros rounds slammed into the deck!
    if (state.saphyrosImpacts?.length) {
        for (const imp of state.saphyrosImpacts) drawFloorImpactCrater(ctx, imp, nowSec);
    }

    // 2. Fractured sapphire-gold wall piercing scars (no flat rectangles!)
    if (state.saphyrosWallMarks?.length) {
        for (const mk of state.saphyrosWallMarks) {
            const u = Math.max(0, mk.life / mk.maxLife);
            ctx.save();
            ctx.translate(mk.x, mk.y);
            ctx.rotate(mk.ang);
            // Outer cooling halo
            ctx.fillStyle = `rgba(56, 189, 248, ${(u * 0.34).toFixed(3)})`;
            ctx.beginPath(); ctx.ellipse(0, 0, 14 * u + 4, 7 * u + 3, 0, 0, Math.PI * 2); ctx.fill();
            // Dark structural puncture mark
            ctx.fillStyle = `rgba(4, 8, 16, ${(u * 0.68).toFixed(3)})`;
            ctx.beginPath(); ctx.ellipse(0, 0, 8.5, 3.6, 0, 0, Math.PI * 2); ctx.fill();
            // Tapered diamond molten slash + radiating exit fractures
            ctx.fillStyle = `rgba(255, 226, 138, ${(u * 0.80).toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(-10, 0); ctx.lineTo(0, -2.8); ctx.lineTo(11, 0); ctx.lineTo(0, 2.8);
            ctx.closePath(); ctx.fill();
            ctx.fillStyle = `rgba(255, 255, 255, ${(u * 0.94).toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(-6, 0); ctx.lineTo(0, -1.3); ctx.lineTo(7, 0); ctx.lineTo(0, 1.3);
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = `rgba(125, 211, 252, ${(u * 0.65).toFixed(3)})`;
            ctx.lineWidth = 1.0;
            ctx.beginPath();
            ctx.moveTo(2, 0); ctx.lineTo(11, -6);
            ctx.moveTo(2, 0); ctx.lineTo(12, 5.5);
            ctx.moveTo(-2, 0); ctx.lineTo(-9, -4.5);
            ctx.stroke();
            ctx.restore();
        }
    }

    // 3. Supersonic Ballistic Round + V-Shaped Mach Shockwave Cone & Tapered Slipstream Wake!
    if (state.saphyrosBeams?.length) {
        for (const bm of state.saphyrosBeams) {
            const fade = Math.max(0, bm.life / bm.maxLife);
            const burnOnly = bm.life <= 0 && bm.burnLife > 0;
            const bFade = burnOnly ? Math.max(0, bm.burnLife / 0.75) * 0.52 : fade;
            const ang = Math.atan2(bm.y1 - bm.y0, bm.x1 - bm.x0);
            const len = Math.hypot(bm.x1 - bm.x0, bm.y1 - bm.y0);
            const ov = Boolean(bm.overcharged);
            const seed = bm.seed || 3.7;
            const travelDur = bm.isEcho ? 0.055 : (ov ? 0.068 : 0.082);
            const rawProg = Math.min(1, bm.age / travelDur);
            const prog = 1 - Math.pow(1 - rawProg, 1.65); // blazing supersonic arrival
            const tipX = len * prog;

            ctx.save();
            // Stage 1: Tapered incoming sniper needle from off-screen perch -> entry (x0, y0)
            if (bm.age < 0.24 && !bm.isEcho) {
                const trFade = 1 - bm.age / 0.24;
                const dOrigin = Math.hypot(bm.x0 - bm.originX, bm.y0 - bm.originY);
                ctx.save();
                ctx.translate(bm.originX, bm.originY);
                ctx.rotate(Math.atan2(bm.y0 - bm.originY, bm.x0 - bm.originX));
                ctx.fillStyle = ov
                    ? `rgba(255, 226, 138, ${(trFade * 0.72).toFixed(3)})`
                    : `rgba(125, 211, 252, ${(trFade * 0.58).toFixed(3)})`;
                drawTaperedRibbon(ctx, 0, dOrigin, 0.2, (ov ? 2.4 : 1.6) * trFade, (ov ? 3.8 : 2.5) * trFade, 0.85);
                ctx.fillStyle = `rgba(255, 255, 255, ${(trFade * 0.85).toFixed(3)})`;
                drawTaperedRibbon(ctx, dOrigin * 0.35, dOrigin, 0, 1.1 * trFade, 1.2 * trFade, 0.85);
                ctx.restore();

                // Sapphire entry aperture burst & thin shock ring at (x0, y0)
                ctx.save();
                ctx.translate(bm.x0, bm.y0);
                ctx.strokeStyle = ov
                    ? `rgba(255, 226, 138, ${(trFade * 0.80).toFixed(3)})`
                    : `rgba(125, 211, 252, ${(trFade * 0.74).toFixed(3)})`;
                ctx.lineWidth = 1.6 * trFade;
                ctx.beginPath(); ctx.arc(0, 0, 8 + (1 - trFade) * (ov ? 38 : 26), 0, Math.PI * 2); ctx.stroke();
                ctx.restore();
                drawStarFlare(ctx, bm.x0, bm.y0, (ov ? 28 : 19) * trFade, nowSec * 6 + seed, `rgba(224,242,254,${(trFade * 0.94).toFixed(3)})`);
            }

            // Stage 2: Tapered fusiform vapor wake (ZERO rectangles!)
            const wBase = bm.width * (burnOnly ? 0.50 : (0.45 + Math.pow(bFade, 0.62) * 0.72));
            ctx.translate(bm.x0, bm.y0);
            ctx.rotate(ang);

            // Outer sapphire-gold slipstream envelope tapering naturally to razor points
            ctx.fillStyle = ov
                ? `rgba(229, 193, 88, ${(bFade * 0.30).toFixed(3)})`
                : `rgba(29, 78, 216, ${(bFade * 0.34).toFixed(3)})`;
            drawTaperedRibbon(ctx, -6, tipX + 6, 0.4, wBase * 1.12, 0.8, 0.42);

            // Crisp ionized cyan ballistic core ribbon
            ctx.fillStyle = `rgba(56, 189, 248, ${(bFade * (ov ? 0.88 : 0.78)).toFixed(3)})`;
            drawTaperedRibbon(ctx, 0, tipX + 2, 0.2, wBase * 0.48, 0.5, 0.55);

            // Helical golden-sapphire phase ribbons spiraling along wake when overcharged!
            if (ov && tipX > 20 && !burnOnly) {
                const segs = Math.max(12, Math.floor(tipX / 16));
                for (let sign = -1; sign <= 1; sign += 2) {
                    ctx.strokeStyle = sign > 0
                        ? `rgba(255, 226, 138, ${(bFade * 0.88).toFixed(3)})`
                        : `rgba(224, 242, 254, ${(bFade * 0.76).toFixed(3)})`;
                    ctx.lineWidth = sign > 0 ? 2.0 : 1.3;
                    ctx.beginPath();
                    for (let i = 0; i <= segs; i++) {
                        const t = i / segs;
                        const px = t * tipX;
                        const env = Math.sin(t * Math.PI);
                        const py = Math.sin(t * 14 - bm.age * 28) * wBase * 0.62 * env * sign;
                        if (i === 0) ctx.moveTo(px, py);
                        else ctx.lineTo(px, py);
                    }
                    ctx.stroke();
                }
            }

            // Blinding pure ivory-white inner laser-bullet spine
            ctx.fillStyle = `rgba(255, 255, 255, ${(bFade * 0.96).toFixed(3)})`;
            drawTaperedRibbon(ctx, 0, tipX, 0, wBase * 0.20, 0.35, 0.62);

            // Stage 3: Expanding V-shaped Mach vapor shock chevrons trailing all along the bullet path!
            if (!burnOnly && tipX > 18) {
                const count = Math.max(3, Math.floor(tipX / 44));
                const spreadGrow = 1 + bm.age * 2.1;
                for (let k = 0; k < count; k++) {
                    const u = (k + 0.65) / count;
                    const px = u * tipX + bm.age * 46;
                    if (px > tipX + 4) continue;
                    const wingLen = (24 + (ov ? 10 : 0)) * (0.75 + u * 0.35);
                    const wingSpread = wBase * (0.78 + (1 - u) * 0.42) * spreadGrow;
                    const cAlpha = bFade * (0.42 + u * 0.52);

                    // Outer soft V vapor wing
                    ctx.strokeStyle = ov
                        ? `rgba(255, 226, 138, ${(cAlpha * 0.72).toFixed(3)})`
                        : `rgba(56, 189, 248, ${(cAlpha * 0.72).toFixed(3)})`;
                    ctx.lineWidth = ov ? 2.4 : 1.9;
                    ctx.beginPath();
                    ctx.moveTo(px - wingLen, -wingSpread);
                    ctx.lineTo(px + 2, 0);
                    ctx.lineTo(px - wingLen, wingSpread);
                    ctx.stroke();

                    // Razor inner white-cyan V spine
                    ctx.strokeStyle = `rgba(235, 248, 255, ${(cAlpha * 0.92).toFixed(3)})`;
                    ctx.lineWidth = 1.05;
                    ctx.beginPath();
                    ctx.moveTo(px - wingLen * 0.68, -wingSpread * 0.68);
                    ctx.lineTo(px + 1, 0);
                    ctx.lineTo(px - wingLen * 0.68, wingSpread * 0.68);
                    ctx.stroke();
                }
            }

            // Stage 4: REAL elongated supersonic bullet warhead + blazing Mach V cone attached to the nose!
            if (bm.age < travelDur + 0.085 && !burnOnly) {
                const headFade = bm.age < travelDur ? 1 : Math.max(0, 1 - (bm.age - travelDur) / 0.085);
                const noseX = tipX + (bm.age < travelDur ? 14 : 6);
                const coneBack = Math.min(noseX + 8, (ov ? 185 : 145));
                const coneSpread = (ov ? 42 : 31) * (0.85 + 0.25 * (1 - headFade));

                // Translucent swept Mach shockwave cone trailing in a crisp V behind the bullet nose!
                ctx.fillStyle = ov
                    ? `rgba(255, 226, 138, ${(headFade * 0.20).toFixed(3)})`
                    : `rgba(56, 189, 248, ${(headFade * 0.22).toFixed(3)})`;
                ctx.beginPath();
                ctx.moveTo(noseX, 0);
                ctx.lineTo(noseX - coneBack, -coneSpread);
                ctx.lineTo(noseX - coneBack * 0.72, 0);
                ctx.lineTo(noseX - coneBack, coneSpread);
                ctx.closePath();
                ctx.fill();

                ctx.strokeStyle = ov
                    ? `rgba(255, 226, 138, ${(headFade * 0.94).toFixed(3)})`
                    : `rgba(186, 230, 253, ${(headFade * 0.92).toFixed(3)})`;
                ctx.lineWidth = ov ? 2.5 : 1.9;
                ctx.beginPath();
                ctx.moveTo(noseX - coneBack, -coneSpread);
                ctx.lineTo(noseX + 1, 0);
                ctx.lineTo(noseX - coneBack, coneSpread);
                ctx.stroke();

                // Elongated rifle-round ogive bullet projectile silhouette
                const bLen = ov ? 30 : 24;
                const bHalf = ov ? 5.6 : 4.4;
                ctx.fillStyle = ov ? `rgba(255,226,138,${headFade.toFixed(3)})` : `rgba(125,211,252,${headFade.toFixed(3)})`;
                ctx.beginPath();
                ctx.moveTo(noseX + 4, 0);
                ctx.quadraticCurveTo(noseX - bLen * 0.35, -bHalf, noseX - bLen, -bHalf * 0.78);
                ctx.lineTo(noseX - bLen * 0.85, 0);
                ctx.lineTo(noseX - bLen, bHalf * 0.78);
                ctx.quadraticCurveTo(noseX - bLen * 0.35, bHalf, noseX + 4, 0);
                ctx.closePath();
                ctx.fill();

                // Incandescent white-hot nose core
                ctx.fillStyle = `rgba(255, 255, 255, ${headFade.toFixed(3)})`;
                ctx.beginPath();
                ctx.moveTo(noseX + 5, 0);
                ctx.quadraticCurveTo(noseX - bLen * 0.25, -bHalf * 0.52, noseX - bLen * 0.7, -bHalf * 0.3);
                ctx.lineTo(noseX - bLen * 0.7, bHalf * 0.3);
                ctx.quadraticCurveTo(noseX - bLen * 0.25, bHalf * 0.52, noseX + 5, 0);
                ctx.closePath();
                ctx.fill();
            }

            // Stage 5: Drifting prism motes radiating off the fading trajectory
            if (tipX > 24 && bFade > 0.08) {
                const moteCount = ov ? 9 : 6;
                for (let m = 0; m < moteCount; m++) {
                    const mh1 = hash01(seed * 17 + m * 6.3);
                    const mh2 = hash01(seed * 23 + m * 9.7);
                    const mx = mh1 * tipX;
                    const side = m % 2 === 0 ? 1 : -1;
                    const my = side * (wBase * 0.45 + bm.age * (32 + mh2 * 44));
                    const mr = (1.1 + mh2 * 1.6) * bFade;
                    ctx.save();
                    ctx.translate(mx, my);
                    ctx.rotate(nowSec * 5 + m);
                    ctx.fillStyle = (ov && m % 2 === 0)
                        ? `rgba(255, 226, 138, ${(bFade * 0.85).toFixed(3)})`
                        : `rgba(224, 242, 254, ${(bFade * 0.78).toFixed(3)})`;
                    ctx.fillRect(-mr, -mr, mr * 2, mr * 2);
                    ctx.restore();
                }
            }
            ctx.restore();
        }
    }

    // 4. Spinning ejected sapphire-gold optic cartridge casings
    if (state.saphyrosCasings?.length) {
        for (const c of state.saphyrosCasings) {
            const u = Math.max(0, c.life / c.maxLife);
            ctx.save();
            ctx.translate(c.x, c.y);
            ctx.rotate(c.rot);
            ctx.fillStyle = `rgba(255, 226, 138, ${(u * 0.92).toFixed(3)})`;
            ctx.beginPath();
            ctx.roundRect ? ctx.roundRect(-4, -1.6, 8, 3.2, 1.2) : ctx.rect(-4, -1.6, 8, 3.2);
            ctx.fill();
            ctx.fillStyle = `rgba(56, 189, 248, ${(u * 0.95).toFixed(3)})`;
            ctx.fillRect(0.6, -1.1, 2.6, 2.2);
            ctx.restore();
        }
    }

    // 5. Upgraded Viktor-E Aim Vector Preview (optic aperture + tapered V-guide + projected impact crosshair!)
    if (drag?.active) {
        const dx = drag.x1 - drag.x0;
        const dy = drag.y1 - drag.y0;
        const d = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        const ov = Boolean(ship?.saphyOvercharged);
        const mainCol = ov ? "#ffe28a" : "#7dd3fc";

        ctx.save();
        if (d > 6) {
            ctx.strokeStyle = ov ? "rgba(255,226,138,0.28)" : "rgba(56,189,248,0.26)";
            ctx.lineWidth = 1.4;
            ctx.setLineDash([5, 10]);
            ctx.beginPath();
            ctx.moveTo(drag.x0 - Math.cos(ang) * 900, drag.y0 - Math.sin(ang) * 900);
            ctx.lineTo(drag.x0, drag.y0);
            ctx.stroke();
            ctx.setLineDash([]);
        }

        // Rotating optic aperture diamond + concentric bracket ring at entry anchor (x0, y0)
        ctx.save();
        ctx.translate(drag.x0, drag.y0);
        ctx.strokeStyle = ov ? "rgba(255,226,138,0.45)" : "rgba(125,211,252,0.42)";
        ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.arc(0, 0, 14 + Math.sin(nowSec * 9) * 1.5, 0, Math.PI * 2); ctx.stroke();
        ctx.rotate(nowSec * 2.4);
        ctx.strokeStyle = mainCol;
        ctx.lineWidth = 2;
        ctx.strokeRect(-8.5, -8.5, 17, 17);
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(0, 0, 2.6, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        // Tapered sniper corridor envelope + animated V-chevrons + floor impact crosshair at (x1, y1)!
        if (d > 8) {
            ctx.save();
            ctx.translate(drag.x0, drag.y0);
            ctx.rotate(ang);
            ctx.fillStyle = ov ? "rgba(255,226,138,0.16)" : "rgba(56,189,248,0.14)";
            drawTaperedRibbon(ctx, 0, d, ov ? 11 : 8, ov ? 13 : 9.5, 3, 0.45);

            // Animated travelling guide V-chevrons inside preview
            const chCount = Math.max(2, Math.floor(d / 64));
            ctx.strokeStyle = ov ? "rgba(255,226,138,0.68)" : "rgba(125,211,252,0.62)";
            ctx.lineWidth = 1.4;
            for (let k = 0; k < chCount; k++) {
                const phase = ((nowSec * 2.4 + k / chCount) % 1);
                const px = phase * (d - 10);
                ctx.beginPath();
                ctx.moveTo(px - 8, -7); ctx.lineTo(px + 2, 0); ctx.lineTo(px - 8, 7);
                ctx.stroke();
            }

            ctx.strokeStyle = mainCol;
            ctx.lineWidth = 2.0;
            ctx.setLineDash([8, 6]);
            ctx.lineDashOffset = -nowSec * 48;
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(d, 0); ctx.stroke();
            ctx.setLineDash([]);

            // Projected floor impact crosshair ring at (x1, y1)
            const pr = 9.5 + Math.sin(nowSec * 11) * 1.4;
            ctx.strokeStyle = mainCol;
            ctx.lineWidth = 1.7;
            ctx.beginPath(); ctx.arc(d, 0, pr, 0, Math.PI * 2); ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(d - pr - 4, 0); ctx.lineTo(d - pr + 3, 0);
            ctx.moveTo(d + pr - 3, 0); ctx.lineTo(d + pr + 4, 0);
            ctx.moveTo(d, -pr - 4); ctx.lineTo(d, -pr + 3);
            ctx.moveTo(d, pr - 3); ctx.lineTo(d, pr + 4);
            ctx.stroke();
            ctx.fillStyle = "#ffffff";
            ctx.beginPath(); ctx.arc(d, 0, 2.2, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
        }
        ctx.restore();
    }
}

export function drawSaphyrosReloadBar(ctx, ship, nowSec) {
    const r = ship?.saphyReload;
    const overcharged = Boolean(ship?.saphyOvercharged);
    const magSize = ship?.saphyMagSize || 1;
    const ammo = Number.isFinite(ship?.saphyAmmo) ? ship.saphyAmmo : magSize;
    const showPips = magSize > 1 && (r?.active || overcharged || ammo < magSize || ammo > 0);
    if (!r?.active && !overcharged && !showPips) return;

    const w = 188;
    const h = 6;
    const bx = ship.x - w / 2;
    const by = ship.y + 34;

    ctx.save();
    // Crisp chambered-round pips right above the rail whenever Duplicador Balístico expands magSize > 1!
    if (magSize > 1) {
        const gap = 14;
        const startX = ship.x - ((magSize - 1) * gap) * 0.5;
        const py = by - 9;
        for (let i = 0; i < magSize; i++) {
            const loaded = i < ammo;
            const px = startX + i * gap;
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(Math.PI / 4);
            ctx.fillStyle = loaded ? (overcharged && i === ammo - 1 ? "#ffe28a" : "#38bdf8") : "rgba(6, 10, 20, 0.82)";
            ctx.strokeStyle = loaded ? "#fff6c2" : "rgba(125, 211, 252, 0.45)";
            ctx.lineWidth = 1.4;
            ctx.fillRect(-3.6, -3.6, 7.2, 7.2);
            ctx.strokeRect(-3.6, -3.6, 7.2, 7.2);
            ctx.restore();
        }
    }

    if (!r?.active && !overcharged) {
        ctx.restore();
        return;
    }

    if (!r?.active && overcharged) {
        // Sleek primed SOBRECARGA ÓPTICA rail anchored right under the ship
        const pulse = 0.68 + Math.sin(nowSec * 10) * 0.32;
        ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
        ctx.fillRect(bx - 1, by + 2, w + 2, 7);
        ctx.fillStyle = "rgba(6, 14, 28, 0.94)";
        ctx.strokeStyle = `rgba(255, 226, 138, ${pulse.toFixed(2)})`;
        ctx.lineWidth = 1.8;
        ctx.fillRect(bx - 2, by - 2, w + 4, 9);
        ctx.strokeRect(bx - 2, by - 2, w + 4, 9);
        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(bx, by, w, 5);
        ctx.fillStyle = "#e0f2fe";
        ctx.fillRect(bx + 2, by + 1, w - 4, 1.8);
        ctx.fillStyle = "#ffe28a";
        ctx.font = "900 9px monospace";
        ctx.textAlign = "center";
        ctx.fillText("SOBRECARGA ÓPTICA", ship.x, by + 17);
        ctx.restore();
        return;
    }

    const inSweet = !r.jammed && r.t >= r.perfectStart && r.t <= r.perfectEnd;

    // Drop shadow + sleek high-contrast frame for precision timing amidst bullets
    ctx.fillStyle = "rgba(0, 0, 0, 0.62)";
    ctx.fillRect(bx - 2, by + 1, w + 6, h + 4);

    if (inSweet) {
        ctx.fillStyle = "rgba(255, 226, 138, 0.24)";
        ctx.fillRect(bx - 6, by - 4, w + 12, h + 8);
    }

    ctx.fillStyle = "rgba(6, 10, 20, 0.95)";
    ctx.strokeStyle = r.jamFlash > 0 ? "#ff4858" : (inSweet ? "#fff6c2" : "#e5c158");
    ctx.lineWidth = inSweet ? 2.0 : 1.5;
    ctx.fillRect(bx - 2, by - 2, w + 4, h + 4);
    ctx.strokeRect(bx - 2, by - 2, w + 4, h + 4);

    // Subtle track progress fill
    ctx.fillStyle = r.jammed ? "rgba(255, 72, 88, 0.44)" : "rgba(56, 189, 248, 0.34)";
    ctx.fillRect(bx, by, w * Math.max(0, Math.min(1, r.t)), h);

    // Prominent golden-sapphire Perfect Reload sweet spot window + sharp bracket ticks
    if (!r.jammed) {
        const sx = bx + w * r.perfectStart;
        const sw = w * (r.perfectEnd - r.perfectStart);
        ctx.fillStyle = inSweet ? "#ffe88e" : "rgba(255, 226, 138, 0.92)";
        ctx.fillRect(sx, by, sw, h);
        ctx.fillStyle = inSweet ? "#ffffff" : "#e0f2fe";
        ctx.fillRect(sx + 2, by + 1.5, Math.max(2, sw - 4), h - 3);
        // Side framing ticks marking exact sweet-spot edges
        ctx.fillStyle = "#fff8dc";
        ctx.fillRect(sx - 1.5, by - 4, 2, h + 8);
        ctx.fillRect(sx + sw - 0.5, by - 4, 2, h + 8);
    }

    // Razor high-contrast moving bolt needle marker
    const nx = bx + w * Math.max(0, Math.min(1, r.t));
    ctx.fillStyle = r.jammed ? "#ff4858" : (inSweet ? "#fff9d6" : "#ffffff");
    ctx.strokeStyle = "#08090c";
    ctx.lineWidth = 1.4;
    ctx.fillRect(nx - 2, by - 5, 4, h + 10);
    ctx.strokeRect(nx - 2, by - 5, 4, h + 10);
    ctx.restore();
}