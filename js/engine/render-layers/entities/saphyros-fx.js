// Rifle de Francotirador «Saphyros» — High-Craft Relicario Pixel-Art Ballistic VFX
// Single supersonic V-shockwave cone, lethal golden tip reticle, pixel craters, brass-sapphire casings & Relicario reload rail.
import { getSaphyrosTipRadius, computeSaphyrosTipCrit } from "../../../gameplay/saphyros.js";

const PAL = {
    K: "#090b12", // deep obsidian ink outline
    W: "#fcfaf2", // porcelain ivory highlight
    I: "#e8e4d4", // cream ivory
    C: "#9ce6f2", // lunar ice cyan
    B: "#38bdf8", // electric sapphire cyan
    D: "#1d6ea8", // sapphire mid-shadow
    S: "#0e3a66", // deep sapphire shadow
    G: "#ffe88e", // champagne gold highlight
    Y: "#e5c158", // Relicario gold
    O: "#a87828", // bronze gold shadow
    R: "#ff5c72"  // jam alert crimson
};

function hash01(seed) {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
}

function px(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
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

// Crisp stepped pixel-art 4-point star flare (zero blurry vectors!)
function drawPixelStar(ctx, x, y, arm, color, core = PAL.W, outline = PAL.K) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const a = Math.max(2, Math.round(arm));
    if (outline) {
        px(ctx, ix - a - 1, iy - 1, a * 2 + 3, 3, outline);
        px(ctx, ix - 1, iy - a - 1, 3, a * 2 + 3, outline);
        px(ctx, ix - 2, iy - 2, 5, 5, outline);
    }
    px(ctx, ix - a, iy, a * 2 + 1, 1, color);
    px(ctx, ix, iy - a, 1, a * 2 + 1, color);
    px(ctx, ix - 2, iy - 1, 5, 3, color);
    px(ctx, ix - 1, iy - 2, 3, 5, color);
    px(ctx, ix - 1, iy - 1, 3, 3, core);
    px(ctx, ix, iy, 1, 1, "#ffffff");
}

function drawPixelDiamond(ctx, x, y, r, fill, hi = PAL.W, outline = PAL.K) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const ir = Math.max(2, Math.round(r));
    for (let dy = -ir - 1; dy <= ir + 1; dy++) {
        const span = ir + 1 - Math.abs(dy);
        if (span >= 0) px(ctx, ix - span, iy + dy, span * 2 + 1, 1, outline);
    }
    for (let dy = -ir; dy <= ir; dy++) {
        const span = ir - Math.abs(dy);
        if (span >= 0) px(ctx, ix - span, iy + dy, span * 2 + 1, 1, fill);
    }
    px(ctx, ix - 1, iy - 1, 2, 2, hi);
}

// Sculpted Relicario corner brackets framing optical panels & active reload rail
function drawCornerBrackets(ctx, x, y, w, h, colHi = PAL.G, colLo = PAL.O) {
    const len = 6;
    px(ctx, x - 2, y - 2, len, 2, colHi); px(ctx, x - 2, y - 2, 2, len, colHi);
    px(ctx, x + w - len + 2, y - 2, len, 2, colHi); px(ctx, x + w, y - 2, 2, len, colHi);
    px(ctx, x - 2, y + h, len, 2, colLo); px(ctx, x - 2, y + h - len + 2, 2, len, colLo);
    px(ctx, x + w - len + 2, y + h, len, 2, colLo); px(ctx, x + w, y + h - len + 2, 2, len, colLo);
}

// High-craft pixel-art rifle ogive slug (brass collar + sapphire crystal core + incandescent tip!)
function drawPixelSniperSlug(ctx, noseX, ov, tipCrit, headFade) {
    const sc = ov || tipCrit ? 1.24 : 1.0;
    const x = Math.round(noseX);
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, headFade));

    const bodyCol = tipCrit ? PAL.G : (ov ? PAL.Y : PAL.B);
    const bodyHi = tipCrit ? PAL.W : (ov ? PAL.G : PAL.C);
    const collarCol = ov || tipCrit ? PAL.O : PAL.Y;

    // 1. Stepped obsidian outer silhouette outline
    px(ctx, x - 22 * sc, -4 * sc - 1, 14 * sc, 8 * sc + 2, PAL.K);
    px(ctx, x - 9 * sc, -3 * sc - 1, 6 * sc, 6 * sc + 2, PAL.K);
    px(ctx, x - 3 * sc, -2 * sc - 1, 5 * sc, 4 * sc + 2, PAL.K);
    px(ctx, x + 2 * sc, -1 * sc - 1, 4 * sc, 2 * sc + 2, PAL.K);

    // 2. Sculpted brass sabot tail & sapphire crystal chamber
    px(ctx, x - 21 * sc, -4 * sc, 5 * sc, 8 * sc, collarCol);
    px(ctx, x - 21 * sc, -4 * sc, 4 * sc, 2 * sc, PAL.G);
    px(ctx, x - 21 * sc, 2 * sc, 5 * sc, 2 * sc, PAL.O);
    px(ctx, x - 16 * sc, -4 * sc, 8 * sc, 8 * sc, PAL.S);
    px(ctx, x - 15 * sc, -3 * sc, 7 * sc, 6 * sc, bodyCol);
    px(ctx, x - 15 * sc, -3 * sc, 7 * sc, 2 * sc, bodyHi);

    // 3. Tapered optical needle nose glowing ivory-white hot
    px(ctx, x - 8 * sc, -3 * sc, 5 * sc, 6 * sc, bodyHi);
    px(ctx, x - 7 * sc, -2 * sc, 5 * sc, 4 * sc, PAL.W);
    px(ctx, x - 2 * sc, -1 * sc, 6 * sc, 2 * sc, "#ffffff");
    px(ctx, x + 4 * sc, 0, 2 * sc, 1, "#ffffff");
    ctx.restore();
}

function drawFloorImpactCrater(ctx, imp, nowSec) {
    if (imp.age < 0) return;
    const u = Math.max(0, imp.life / imp.maxLife);
    const blastT = Math.min(1, imp.age / 0.44);
    const blastFade = Math.max(0, 1 - blastT);
    const ov = Boolean(imp.overcharged);
    const tipCrit = Boolean(imp.tipCrit);
    const rScale = tipCrit ? 1.48 : (ov ? 1.32 : (imp.isEcho ? 0.80 : 1.0));
    const seed = imp.seed || 1;
    const ringRgb = (ov || tipCrit) ? "255, 232, 142" : "56, 189, 248";

    ctx.save();
    ctx.translate(Math.round(imp.x), Math.round(imp.y));
    ctx.rotate(imp.ang);

    // 1. Stepped pixel-art elliptical deck gouge with obsidian rim + cooling molten ring
    ctx.save();
    ctx.scale(1.32, 0.78);
    ctx.fillStyle = `rgba(9, 11, 18, ${(u * 0.84).toFixed(3)})`;
    ctx.beginPath(); ctx.arc(0, 0, 17 * rScale, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = `rgba(14, 58, 102, ${(u * 0.56).toFixed(3)})`;
    ctx.beginPath(); ctx.arc(0, 0, 12.5 * rScale, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = `rgba(${ringRgb}, ${(u * 0.88).toFixed(3)})`;
    ctx.lineWidth = (tipCrit ? 3.0 : (ov ? 2.4 : 1.8)) * Math.max(0.45, u);
    ctx.beginPath(); ctx.arc(0, 0, 11.2 * rScale, 0, Math.PI * 2); ctx.stroke();

    ctx.fillStyle = tipCrit
        ? `rgba(255, 232, 142, ${(u * u * 0.82).toFixed(3)})`
        : `rgba(156, 230, 242, ${(u * u * 0.68).toFixed(3)})`;
    ctx.beginPath(); ctx.arc(1.5, 0, 5.8 * rScale * (0.4 + u * 0.6), 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // 2. Crisp jagged fracture cracks fanning forward from the impact point
    const cracks = tipCrit ? 9 : (ov ? 7 : 5);
    for (let k = 0; k < cracks; k++) {
        const h1 = hash01(seed * 13 + k * 7.3);
        const h2 = hash01(seed * 29 + k * 3.1);
        const cAng = (h1 - 0.5) * Math.PI * 1.45;
        const cLen = (14 + h2 * 18) * rScale;
        const midX = Math.cos(cAng) * cLen * 0.52;
        const midY = Math.sin(cAng) * cLen * 0.52 + (h2 - 0.5) * 5;
        const endX = Math.cos(cAng) * cLen;
        const endY = Math.sin(cAng) * cLen;

        ctx.strokeStyle = `rgba(9, 11, 18, ${(u * 0.85).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(midX, midY); ctx.lineTo(endX, endY); ctx.stroke();

        ctx.strokeStyle = `rgba(${ringRgb}, ${(u * 0.72).toFixed(3)})`;
        ctx.lineWidth = 1.0;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(midX, midY); ctx.lineTo(endX, endY); ctx.stroke();
    }

    // 3. Initial explosive floor burst (stepped diamond shockwave + crisp pixel sparks!)
    if (blastFade > 0) {
        const ringR = (10 + Math.pow(blastT, 0.55) * 50) * rScale;
        ctx.save();
        ctx.scale(1.25, 0.72);
        ctx.strokeStyle = `rgba(${ringRgb}, ${(blastFade * 0.92).toFixed(3)})`;
        ctx.lineWidth = (tipCrit ? 3.8 : (ov ? 3.0 : 2.2)) * blastFade;
        ctx.beginPath(); ctx.arc(0, 0, ringR, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = `rgba(252, 250, 242, ${(blastFade * 0.78).toFixed(3)})`;
        ctx.lineWidth = 1.2 * blastFade;
        ctx.beginPath(); ctx.arc(0, 0, ringR * 0.68, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();

        // Single crisp forward V dust cone erupted forward from stop point
        const plumeLen = (22 + Math.pow(blastT, 0.5) * 54) * rScale;
        const plumeSpread = (14 + blastT * 26) * rScale;
        ctx.fillStyle = `rgba(${ringRgb}, ${(blastFade * 0.24).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(-3, 0);
        ctx.lineTo(plumeLen, -plumeSpread);
        ctx.lineTo(plumeLen * 0.60, 0);
        ctx.lineTo(plumeLen, plumeSpread);
        ctx.closePath();
        ctx.fill();

        // Sharp directional pixel ricochet sparks with crisp 2x2 outlined heads
        const sparkCount = tipCrit ? 14 : (ov ? 11 : 8);
        for (let s = 0; s < sparkCount; s++) {
            const sh1 = hash01(seed * 41 + s * 5.7);
            const sh2 = hash01(seed * 19 + s * 11.3);
            const sAng = (sh1 - 0.5) * 1.85;
            const dist = (64 + sh2 * 124) * rScale * Math.pow(blastT, 0.65);
            const sx = Math.cos(sAng) * dist;
            const sy = Math.sin(sAng) * dist;
            const tail = Math.min(dist, 10 + sh2 * 12) * blastFade;
            ctx.strokeStyle = s % 3 === 0
                ? `rgba(252, 250, 242, ${(blastFade * 0.96).toFixed(3)})`
                : `rgba(${ringRgb}, ${(blastFade * 0.90).toFixed(3)})`;
            ctx.lineWidth = s % 3 === 0 ? 1.8 : 1.3;
            ctx.beginPath();
            ctx.moveTo(sx - Math.cos(sAng) * tail, sy - Math.sin(sAng) * tail);
            ctx.lineTo(sx, sy);
            ctx.stroke();
            px(ctx, sx - 1, sy - 1, 2, 2, s % 2 === 0 ? PAL.W : (tipCrit || ov ? PAL.G : PAL.C));
        }

        // Crisp Relicario pixel star flare on arrival (extra golden bloom on TIP CRIT!)
        if (imp.age < (tipCrit ? 0.28 : 0.20)) {
            const ff = 1 - imp.age / (tipCrit ? 0.28 : 0.20);
            ctx.save();
            ctx.globalAlpha = Math.min(1, ff * 1.15);
            drawPixelStar(ctx, 2, 0, (tipCrit ? 24 : (ov ? 18 : 13)) * ff, (tipCrit || ov) ? PAL.G : PAL.B, PAL.W, PAL.K);
            if (tipCrit) {
                ctx.rotate(Math.PI / 4);
                drawPixelStar(ctx, 0, 0, 15 * ff, PAL.C, PAL.G, null);
            }
            ctx.restore();
        }
    }

    // 4. Slow rising pixel ember flecks cooling inside crater
    if (u > 0.22) {
        for (let m = 0; m < 4; m++) {
            const mh = hash01(seed * 7 + m * 17.9);
            const mx = (mh - 0.5) * 18 * rScale + Math.sin(nowSec * 3.5 + m * 2.1) * 3;
            const my = (hash01(seed * 11 + m * 4.3) - 0.5) * 12 * rScale - (1 - u) * 14;
            px(ctx, mx - 1, my - 1, 2, 2, (tipCrit || ov) ? PAL.G : PAL.C);
        }
    }
    ctx.restore();
}

export function drawSaphyrosWorldFx(ctx, state, nowSec) {
    const ship = state.ship;
    const drag = ship?.saphyDrag;

    // 1. Pixel-art floor impact craters where Saphyros rounds slammed into the deck
    if (state.saphyrosImpacts?.length) {
        for (const imp of state.saphyrosImpacts) drawFloorImpactCrater(ctx, imp, nowSec);
    }

    // 2. Crisp pixel-art sapphire-gold wall piercing scars
    if (state.saphyrosWallMarks?.length) {
        for (const mk of state.saphyrosWallMarks) {
            const u = Math.max(0, mk.life / mk.maxLife);
            ctx.save();
            ctx.translate(Math.round(mk.x), Math.round(mk.y));
            ctx.rotate(mk.ang);
            ctx.globalAlpha = u;
            drawPixelDiamond(ctx, 0, 0, 5, PAL.S, PAL.Y, PAL.K);
            px(ctx, -9, -1, 18, 3, PAL.K);
            px(ctx, -8, 0, 16, 1, PAL.G);
            px(ctx, -5, 0, 10, 1, PAL.W);
            px(ctx, 5, -4, 2, 2, PAL.C);
            px(ctx, 6, 3, 2, 2, PAL.C);
            px(ctx, -6, -3, 2, 1, PAL.B);
            ctx.restore();
        }
    }

    // 3. Supersonic Rail-Sniper Slug + SINGLE Iconic Mach V-Shockwave Cone!
    if (state.saphyrosBeams?.length) {
        for (const bm of state.saphyrosBeams) {
            const fade = Math.max(0, bm.life / bm.maxLife);
            const burnOnly = bm.life <= 0 && bm.burnLife > 0;
            const bFade = burnOnly ? Math.max(0, bm.burnLife / 0.75) * 0.52 : fade;
            const ang = Math.atan2(bm.y1 - bm.y0, bm.x1 - bm.x0);
            const len = Math.hypot(bm.x1 - bm.x0, bm.y1 - bm.y0);
            const ov = Boolean(bm.overcharged);
            const tipHit = Boolean(bm.tipHit);
            const seed = bm.seed || 3.7;
            const travelDur = bm.isEcho ? 0.055 : (ov ? 0.068 : 0.082);
            const rawProg = Math.min(1, bm.age / travelDur);
            const prog = 1 - Math.pow(1 - rawProg, 1.65);
            const tipX = len * prog;
            const accentCol = (ov || tipHit) ? PAL.G : PAL.B;
            const accentRgb = (ov || tipHit) ? "255, 226, 138" : "56, 189, 248";

            ctx.save();
            // Stage 1: Incoming collinear sniper lance + crisp pixel optical entry aperture at (x0, y0)
            if (bm.age < 0.24 && !bm.isEcho) {
                const trFade = 1 - bm.age / 0.24;
                const dOrigin = Math.hypot(bm.x0 - bm.originX, bm.y0 - bm.originY);
                ctx.save();
                ctx.translate(bm.originX, bm.originY);
                ctx.rotate(Math.atan2(bm.y0 - bm.originY, bm.x0 - bm.originX));
                ctx.fillStyle = `rgba(${accentRgb}, ${(trFade * 0.65).toFixed(3)})`;
                drawTaperedRibbon(ctx, 0, dOrigin, 0.2, (ov ? 2.4 : 1.5) * trFade, (ov ? 3.4 : 2.2) * trFade, 0.85);
                ctx.fillStyle = `rgba(252, 250, 242, ${(trFade * 0.90).toFixed(3)})`;
                drawTaperedRibbon(ctx, dOrigin * 0.35, dOrigin, 0, 1.0 * trFade, 1.2 * trFade, 0.85);
                ctx.restore();

                ctx.save();
                ctx.translate(bm.x0, bm.y0);
                ctx.strokeStyle = `rgba(${accentRgb}, ${(trFade * 0.85).toFixed(3)})`;
                ctx.lineWidth = 1.6 * trFade;
                ctx.beginPath(); ctx.arc(0, 0, 8 + (1 - trFade) * (ov ? 34 : 24), 0, Math.PI * 2); ctx.stroke();
                ctx.globalAlpha = trFade;
                drawPixelStar(ctx, 0, 0, ov ? 13 : 9, accentCol, PAL.W, PAL.K);
                ctx.restore();
            }

            // Stage 2: Razor-clean fusiform optical wake spine (ZERO repeated V chevrons!)
            const wBase = bm.width * (burnOnly ? 0.44 : (0.38 + Math.pow(bFade, 0.64) * 0.62));
            ctx.translate(bm.x0, bm.y0);
            ctx.rotate(ang);

            // Deep sapphire outer envelope tapering cleanly to needle points
            ctx.fillStyle = `rgba(${ov || tipHit ? "168, 120, 40" : "14, 58, 102"}, ${(bFade * 0.42).toFixed(3)})`;
            drawTaperedRibbon(ctx, -4, tipX + 4, 0.4, wBase * 0.96, 0.6, 0.46);

            // Vibrant sapphire/gold ion stream ribbon
            ctx.fillStyle = `rgba(${accentRgb}, ${(bFade * (ov ? 0.90 : 0.82)).toFixed(3)})`;
            drawTaperedRibbon(ctx, 0, tipX + 2, 0.2, wBase * 0.42, 0.5, 0.58);

            // Crisp single spiral gold spark ribbon ONLY when Sobrecargada!
            if (ov && tipX > 24 && !burnOnly) {
                const segs = Math.max(10, Math.floor(tipX / 18));
                ctx.strokeStyle = `rgba(255, 232, 142, ${(bFade * 0.84).toFixed(3)})`;
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                for (let i = 0; i <= segs; i++) {
                    const t = i / segs;
                    const env = Math.sin(t * Math.PI);
                    const py = Math.sin(t * 12 - bm.age * 26) * wBase * 0.55 * env;
                    if (i === 0) ctx.moveTo(t * tipX, py);
                    else ctx.lineTo(t * tipX, py);
                }
                ctx.stroke();
            }

            // Blinding pure ivory needle spine
            ctx.fillStyle = `rgba(252, 250, 242, ${(bFade * 0.98).toFixed(3)})`;
            drawTaperedRibbon(ctx, 0, tipX, 0, wBase * 0.18, 0.35, 0.65);

            // Stage 3: ONE SINGLE iconic sweeping supersonic V Mach cone pinned to the bullet nose!
            if (bm.age < travelDur + 0.13 && !burnOnly) {
                const headFade = bm.age < travelDur ? 1 : Math.max(0, 1 - (bm.age - travelDur) / 0.13);
                const noseX = tipX + (bm.age < travelDur ? 14 : 4);
                const coneBack = Math.min(Math.max(44, noseX + 10), (ov || tipHit ? 210 : 168));
                const coneSpread = (ov || tipHit ? 46 : 34) * (0.88 + 0.24 * (1 - headFade));

                // Translucent swept V shockwave wake behind warhead
                ctx.fillStyle = `rgba(${accentRgb}, ${(headFade * 0.24).toFixed(3)})`;
                ctx.beginPath();
                ctx.moveTo(noseX + 2, 0);
                ctx.lineTo(noseX - coneBack, -coneSpread);
                ctx.lineTo(noseX - coneBack * 0.72, 0);
                ctx.lineTo(noseX - coneBack, coneSpread);
                ctx.closePath();
                ctx.fill();

                // Dark obsidian rim contrast line hugging the V wings (stops cleanly behind the slug nose!)
                ctx.strokeStyle = `rgba(9, 11, 18, ${(headFade * 0.52).toFixed(3)})`;
                ctx.lineWidth = (ov || tipHit) ? 4.4 : 3.6;
                ctx.beginPath();
                ctx.moveTo(noseX - coneBack, -coneSpread);
                ctx.lineTo(noseX - 2, 0);
                ctx.lineTo(noseX - coneBack, coneSpread);
                ctx.stroke();

                // Vivid sapphire/gold V outer edge
                ctx.strokeStyle = `rgba(${accentRgb}, ${(headFade * 0.96).toFixed(3)})`;
                ctx.lineWidth = (ov || tipHit) ? 2.5 : 2.0;
                ctx.beginPath();
                ctx.moveTo(noseX - coneBack, -coneSpread);
                ctx.lineTo(noseX - 2, 0);
                ctx.lineTo(noseX - coneBack, coneSpread);
                ctx.stroke();

                // Pure white incandescent inner V shock edge
                ctx.strokeStyle = `rgba(252, 250, 242, ${(headFade * 0.96).toFixed(3)})`;
                ctx.lineWidth = 1.05;
                ctx.beginPath();
                ctx.moveTo(noseX - coneBack * 0.78, -coneSpread * 0.78);
                ctx.lineTo(noseX - 2, 0);
                ctx.lineTo(noseX - coneBack * 0.78, coneSpread * 0.78);
                ctx.stroke();

                // High-craft pixel-art rifle ogive slug riding the apex!
                drawPixelSniperSlug(ctx, noseX, ov, tipHit, headFade);
            }

            // Stage 4: Subtle outlined pixel prism flecks drifting off the vapor spine
            if (tipX > 24 && bFade > 0.12) {
                const moteCount = (ov || tipHit) ? 8 : 5;
                for (let m = 0; m < moteCount; m++) {
                    const mh1 = hash01(seed * 17 + m * 6.3);
                    const mh2 = hash01(seed * 23 + m * 9.7);
                    const mx = mh1 * tipX;
                    const side = m % 2 === 0 ? 1 : -1;
                    const my = side * (wBase * 0.48 + bm.age * (28 + mh2 * 40));
                    ctx.globalAlpha = bFade * 0.88;
                    px(ctx, mx - 1.5, my - 1.5, 3, 3, PAL.K);
                    px(ctx, mx - 0.5, my - 0.5, 1.5, 1.5, (ov || tipHit) && m % 2 === 0 ? PAL.G : PAL.C);
                }
            }
            ctx.restore();
        }
    }

    // 4. Sculpted pixel-art spinning sapphire-brass railgun casings
    if (state.saphyrosCasings?.length) {
        for (const c of state.saphyrosCasings) {
            const u = Math.max(0, c.life / c.maxLife);
            ctx.save();
            ctx.translate(Math.round(c.x), Math.round(c.y));
            ctx.rotate(c.rot);
            ctx.globalAlpha = u;
            px(ctx, -5, -3, 10, 6, PAL.K);
            px(ctx, -4, -2, 8, 4, PAL.Y);
            px(ctx, -4, -2, 7, 1, PAL.G);
            px(ctx, -4, 1, 8, 1, PAL.O);
            px(ctx, 1, -1, 2, 2, PAL.B);
            px(ctx, 1, -1, 1, 1, PAL.C);
            ctx.restore();
        }
    }

    // 5. High-craft pixel-art Viktor-E Aim Vector Preview + Honest Golden Lethal Tip Zone!
    if (drag?.active) {
        const dx = drag.x1 - drag.x0;
        const dy = drag.y1 - drag.y0;
        const d = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        const ov = Boolean(ship?.saphyOvercharged);
        const mainCol = ov ? PAL.G : PAL.C;
        const wMod = state.run?.weaponMod || null;
        const accRank = Math.max(0, state.run?.accuracyRank || 0);
        const effCrit = (state.run?.critChance || 0) + accRank * 0.07 + (ov && wMod === "saphyros_relay" ? 1.0 : (ov ? 0.25 : 0));
        const tipMult = computeSaphyrosTipCrit(effCrit).critMult;
        const tipR = getSaphyrosTipRadius(d);

        ctx.save();
        if (d > 6) {
            ctx.strokeStyle = ov ? "rgba(255,232,142,0.28)" : "rgba(156,230,242,0.24)";
            ctx.lineWidth = 1.2;
            ctx.setLineDash([4, 9]);
            ctx.beginPath();
            ctx.moveTo(drag.x0 - Math.cos(ang) * 900, drag.y0 - Math.sin(ang) * 900);
            ctx.lineTo(drag.x0, drag.y0);
            ctx.stroke();
            ctx.setLineDash([]);
        }

        // Pixel-art optical entry aperture at (x0, y0) — crisp unrotated diamond + 4 orbiting glint pixels!
        ctx.save();
        ctx.translate(Math.round(drag.x0), Math.round(drag.y0));
        const ringR = 13 + Math.sin(nowSec * 9) * 1.2;
        ctx.strokeStyle = ov ? "rgba(255,232,142,0.52)" : "rgba(156,230,242,0.44)";
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(0, 0, ringR, 0, Math.PI * 2); ctx.stroke();
        drawPixelDiamond(ctx, 0, 0, 5, ov ? PAL.Y : PAL.B, PAL.W, PAL.K);
        for (let i = 0; i < 4; i++) {
            const a = nowSec * 2.2 + i * (Math.PI * 0.5);
            const gx = Math.cos(a) * ringR;
            const gy = Math.sin(a) * ringR;
            px(ctx, gx - 1, gy - 1, 2, 2, ov ? PAL.G : PAL.C);
        }
        ctx.restore();

        // Clean dotted rail line + Honest Golden Lethal Tip Reticle at (x1, y1)!
        if (d > 8) {
            ctx.save();
            ctx.translate(drag.x0, drag.y0);
            ctx.rotate(ang);
            ctx.fillStyle = ov ? "rgba(255,232,142,0.14)" : "rgba(56,189,248,0.12)";
            drawTaperedRibbon(ctx, 0, d, ov ? 9 : 7, ov ? 10 : 8, 2.5, 0.45);

            ctx.strokeStyle = mainCol;
            ctx.lineWidth = 1.8;
            ctx.setLineDash([7, 6]);
            ctx.lineDashOffset = -nowSec * 46;
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(d, 0); ctx.stroke();
            ctx.setLineDash([]);
            ctx.restore();

            // Golden Lethal Tip Sweet-Spot Zone centered at (x1, y1) matching EXACT gameplay tipRadius!
            ctx.save();
            ctx.translate(Math.round(drag.x1), Math.round(drag.y1));
            ctx.fillStyle = "rgba(255, 232, 142, 0.08)";
            ctx.beginPath(); ctx.arc(0, 0, tipR, 0, Math.PI * 2); ctx.fill();

            ctx.strokeStyle = "rgba(255, 232, 142, 0.56)";
            ctx.lineWidth = 1.3;
            ctx.setLineDash([5, 5]);
            ctx.lineDashOffset = -nowSec * 24;
            ctx.beginPath(); ctx.arc(0, 0, tipR, 0, Math.PI * 2); ctx.stroke();
            ctx.setLineDash([]);

            // Rotating crisp pixel reticle corner ticks inside the lethal tip
            const innerR = 11 + Math.sin(nowSec * 11) * 1.4;
            drawCornerBrackets(ctx, -innerR, -innerR, innerR * 2, innerR * 2, PAL.G, PAL.Y);
            drawPixelDiamond(ctx, 0, 0, 4, PAL.G, PAL.W, PAL.K);

            // Tiny crisp live tip-multiplier readout right below the tip crosshair
            const label = `CRIT ×${tipMult.toFixed(2)}`;
            ctx.font = "900 9px monospace";
            ctx.textAlign = "center";
            ctx.fillStyle = PAL.K;
            ctx.fillText(label, 1, innerR + 14);
            ctx.fillStyle = PAL.G;
            ctx.fillText(label, 0, innerR + 13);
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
    const bx = Math.round(ship.x - w / 2);
    const by = Math.round(ship.y + 34);

    ctx.save();
    // Crisp sculpted pixel-art diamond rail rounds above the bar whenever magSize > 1
    if (magSize > 1) {
        const gap = 15;
        const startX = ship.x - ((magSize - 1) * gap) * 0.5;
        const py = by - 10;
        for (let i = 0; i < magSize; i++) {
            const loaded = i < ammo;
            const pxx = startX + i * gap;
            if (loaded) {
                const isGold = overcharged && i === ammo - 1;
                drawPixelDiamond(ctx, pxx, py, 4, isGold ? PAL.Y : PAL.B, isGold ? PAL.G : PAL.C, PAL.K);
            } else {
                drawPixelDiamond(ctx, pxx, py, 4, "#1b243b", "#6478a4", PAL.K);
            }
        }
    }

    if (!r?.active && !overcharged) {
        ctx.restore();
        return;
    }

    if (!r?.active && overcharged) {
        const pulse = 0.72 + Math.sin(nowSec * 10) * 0.28;
        px(ctx, bx - 2, by + 2, w + 4, 8, "rgba(0,0,0,0.58)");
        px(ctx, bx - 3, by - 3, w + 6, 11, PAL.K);
        px(ctx, bx - 1, by - 1, w + 2, 7, "#0b172c");
        px(ctx, bx, by, w, 5, PAL.B);
        px(ctx, bx + 2, by + 1, w - 4, 1, PAL.W);
        ctx.globalAlpha = pulse;
        drawCornerBrackets(ctx, bx - 1, by - 1, w + 2, 7, PAL.G, PAL.Y);
        ctx.globalAlpha = 1;
        ctx.font = "900 9px monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = PAL.K;
        ctx.fillText("SOBRECARGA ÓPTICA", ship.x + 1, by + 18);
        ctx.fillStyle = PAL.G;
        ctx.fillText("SOBRECARGA ÓPTICA", ship.x, by + 17);
        ctx.restore();
        return;
    }

    const inSweet = !r.jammed && r.t >= r.perfectStart && r.t <= r.perfectEnd;

    // Grounded shadow + Relicario dark slate recessed frame + brass pixel corner brackets
    px(ctx, bx - 2, by + 2, w + 6, h + 4, "rgba(0,0,0,0.62)");
    if (inSweet) {
        px(ctx, bx - 6, by - 4, w + 12, h + 8, "rgba(255, 232, 142, 0.22)");
    }
    px(ctx, bx - 3, by - 3, w + 6, h + 6, PAL.K);
    px(ctx, bx - 1, by - 1, w + 2, h + 2, "#0d1322");

    // Stepped progress fill
    const fillW = Math.round(w * Math.max(0, Math.min(1, r.t)));
    px(ctx, bx, by, fillW, h, r.jammed ? "rgba(255, 92, 114, 0.50)" : "rgba(56, 189, 248, 0.38)");
    if (!r.jammed && fillW > 2) px(ctx, bx, by, fillW, 1, PAL.C);

    // Golden-sapphire Perfect Reload sweet spot window + crisp stepped bracket ticks
    if (!r.jammed) {
        const sx = Math.round(bx + w * r.perfectStart);
        const sw = Math.max(4, Math.round(w * (r.perfectEnd - r.perfectStart)));
        px(ctx, sx, by, sw, h, inSweet ? PAL.G : PAL.Y);
        px(ctx, sx + 1, by + 1, Math.max(2, sw - 2), h - 2, inSweet ? PAL.W : PAL.C);
        px(ctx, sx - 1, by - 4, 2, h + 8, PAL.W);
        px(ctx, sx + sw - 1, by - 4, 2, h + 8, PAL.W);
    }

    drawCornerBrackets(ctx, bx - 1, by - 1, w + 2, h + 2, r.jamFlash > 0 ? PAL.R : (inSweet ? PAL.W : PAL.G), r.jamFlash > 0 ? "#8c1532" : PAL.O);

    // Sculpted pixel-art bolt diamond needle riding the rail
    const nx = Math.round(bx + w * Math.max(0, Math.min(1, r.t)));
    px(ctx, nx - 3, by - 5, 6, h + 10, PAL.K);
    px(ctx, nx - 2, by - 4, 4, h + 8, r.jammed ? PAL.R : (inSweet ? PAL.G : PAL.W));
    px(ctx, nx - 1, by - 3, 2, h + 6, PAL.W);
    drawPixelDiamond(ctx, nx, by - 6, 2, r.jammed ? PAL.R : PAL.G, PAL.W, PAL.K);
    ctx.restore();
}
