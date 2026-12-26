// Zona 3 — «Deux / Deux Dei» Cinematic Locked Power Clash VFX
// Anchored nose-to-nose against BOTH frozen ships (-236, 0 <-> 248, 0) for zero separation!
// Features anime speedlines, muzzle flares, double-helix ribbons, lightning arcs, overdrive geyser,
// expanding click shockwave, 16-tick gauge w/ 50% balance marker & live click counter!

import { pRect, pEllipse, hash2 } from "../../floors/reality/helpers.js";

function drawHelixRibbon(ctx, x1, x2, amp, freq, phase, color, width) {
    const dir = x2 >= x1 ? 1 : -1;
    const len = Math.abs(x2 - x1);
    if (len < 12) return;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    const steps = Math.max(8, Math.floor(len / 12));
    for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const px = x1 + dir * len * u;
        const taper = Math.sin(u * Math.PI);
        const py = Math.sin(u * freq + phase) * amp * (0.35 + 0.65 * taper);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
}

function drawLightningJags(ctx, x1, x2, color, seedBase, amp = 28) {
    const dir = x2 >= x1 ? 1 : -1;
    const len = Math.abs(x2 - x1);
    if (len < 24) return;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(x1, 0);
    const segs = 7;
    for (let i = 1; i < segs; i++) {
        const px = x1 + dir * (len * i / segs);
        const py = (hash2(seedBase + i * 7, 13) * 2 - 1) * amp;
        ctx.lineTo(px, py);
    }
    ctx.lineTo(x2, 0);
    ctx.stroke();
    ctx.restore();
}

export function drawDeuxClashOverlay(ctx, clash, ship, arenaW, arenaH, nowSec) {
    if (!clash?.active) return;
    const p = Math.max(0, Math.min(1, clash.progress));
    const clashX = Math.round((p - 0.5) * 320); // Moves smoothly between -160 and +160
    const pulse = clash.pulse || 0;
    const overdrive = p >= 0.78;
    const wobble = Math.sin(nowSec * (overdrive ? 52 : 38)) * (overdrive ? 4 : 2.5);
    const isP2 = Boolean(clash.isP2);
    const isFinal = Boolean(clash.isFinal);

    // EXACT locked muzzle positions matching ship (-236, 0) & boss (248, 0)!
    const shipX = -212;
    const rightEnd = 212;
    void ship;

    ctx.save();
    // 1. Deep cinema tension dim + overdrive edge vignette
    ctx.fillStyle = overdrive ? "rgba(6, 10, 22, 0.56)" : (isFinal ? "rgba(4, 5, 12, 0.54)" : "rgba(5, 6, 14, 0.44)");
    ctx.fillRect(-arenaW - 220, -arenaH - 220, (arenaW + 220) * 2, (arenaH + 220) * 2);

    // 2. Dramatic anime speedlines tearing across the screen horizontally!
    const lineCount = overdrive ? 28 : 18;
    for (let i = 0; i < lineCount; i++) {
        const y = -arenaH + 24 + ((i * 53 + Math.floor(hash2(i, 9) * 28)) % (arenaH * 2 - 48));
        if (Math.abs(y) < 58) continue;
        const len = 110 + (i % 4) * 58;
        const spd = (i % 2 === 0 ? 1 : -1) * 1450;
        const raw = ((nowSec * spd + i * 217) % (arenaW * 2 + len) + (arenaW * 2 + len)) % (arenaW * 2 + len);
        const x = -arenaW - len + raw;
        const col = i % 3 === 0 ? "rgba(255,255,255,0.22)" : (x < clashX ? "rgba(110,231,255,0.20)" : (isP2 ? "rgba(229,193,88,0.20)" : "rgba(255,92,114,0.20)"));
        pRect(ctx, x, y, len, overdrive ? 3 : 2, col);
    }

    // 3. Back-pressure shock cones roaring behind both locked ships!
    for (let k = 0; k < 3; k++) {
        const u = ((nowSec * 3.0 + k * 0.33) % 1);
        ctx.strokeStyle = `rgba(110, 231, 255, ${(0.48 * (1 - u)).toFixed(2)})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(shipX - 30, 0, 24 + u * 64, Math.PI * 0.58, Math.PI * 1.42);
        ctx.stroke();

        ctx.strokeStyle = isP2
            ? `rgba(229, 193, 88, ${(0.52 * (1 - u)).toFixed(2)})`
            : `rgba(255, 72, 92, ${(0.48 * (1 - u)).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(rightEnd + 34, 0, 26 + u * 68, -Math.PI * 0.42, Math.PI * 0.42);
        ctx.stroke();
    }

    // 4. LEFT BEAM: Player + Saphy Resonance Beam (locked straight to shipX!)
    const leftLen = Math.max(12, clashX - shipX);
    const beamH1 = Math.round((isFinal ? 58 : 48) + pulse * 12 + p * 12 + wobble);
    pRect(ctx, shipX, -Math.floor(beamH1 / 2), leftLen, beamH1, "rgba(110, 231, 255, 0.30)");
    pRect(ctx, shipX, -Math.floor(beamH1 * 0.34), leftLen, Math.floor(beamH1 * 0.68),
        overdrive ? "rgba(255, 255, 255, 0.78)" : (clash.saphyBlessed ? "rgba(156, 246, 255, 0.72)" : "rgba(110, 231, 255, 0.62)"));
    pRect(ctx, shipX, -11, leftLen, 22, "#ffffff");
    drawHelixRibbon(ctx, shipX, clashX, 20 + pulse * 7, 14, -nowSec * 20, clash.saphyBlessed ? "#ffe596" : "#6ee7ff", 2.8);
    drawHelixRibbon(ctx, shipX, clashX, 16, 14, -nowSec * 20 + Math.PI, "#ffffff", 1.9);
    drawLightningJags(ctx, shipX, clashX, "#ccf6ff", Math.floor(nowSec * 26), 24 + pulse * 10);
    // Player nose muzzle flare
    pEllipse(ctx, shipX + 4, 0, 14 + Math.round(pulse * 6), 26 + Math.round(pulse * 6), "rgba(156, 246, 255, 0.55)", 2);
    pEllipse(ctx, shipX + 4, 0, 8, 16, "#ffffff", 2);

    // 5. RIGHT BEAM: Deux Crimson / Deux Dei Aphyn-Gold Core Beam (locked straight to rightEnd!)
    const rightLen = Math.max(12, rightEnd - clashX);
    const beamH2 = Math.round((isFinal ? 60 : 50) + (1 - p) * 14 - wobble);
    const rOuter = isP2 ? "rgba(229, 193, 88, 0.32)" : "rgba(255, 72, 92, 0.32)";
    const rMid   = isP2 ? "rgba(255, 192, 82, 0.68)" : "rgba(255, 92, 114, 0.64)";
    pRect(ctx, clashX, -Math.floor(beamH2 / 2), rightLen, beamH2, rOuter);
    pRect(ctx, clashX, -Math.floor(beamH2 * 0.34), rightLen, Math.floor(beamH2 * 0.68), rMid);
    pRect(ctx, clashX, -11, rightLen, 22, "#fff5db");
    drawHelixRibbon(ctx, rightEnd, clashX, 21, 13, -nowSec * 19, isP2 ? "#ff5c72" : "#ffe596", 2.8);
    drawLightningJags(ctx, rightEnd, clashX, isP2 ? "#ffe596" : "#ff8a96", Math.floor(nowSec * 26) + 31, 26);
    // Boss nose muzzle flare
    pEllipse(ctx, rightEnd - 4, 0, 15, 28, isP2 ? "rgba(255, 220, 128, 0.55)" : "rgba(255, 92, 114, 0.55)", 2);
    pEllipse(ctx, rightEnd - 4, 0, 9, 16, "#fff5db", 2);

    // 6. CENTRAL COLLISION NEXUS: Geyser, Rotating Starburst Rays & Flying Embers!
    ctx.save();
    ctx.translate(clashX, 0);

    const geyserH = Math.round(110 + pulse * 44 + (overdrive ? 40 : 0) + Math.abs(wobble) * 8);
    pRect(ctx, -14, -geyserH, 28, geyserH * 2, "rgba(156, 230, 242, 0.24)");
    pRect(ctx, -5, -Math.round(geyserH * 0.85), 10, Math.round(geyserH * 1.7), "rgba(255, 255, 255, 0.88)");

    // Rotating starburst rays shooting outward from collision center
    ctx.save();
    ctx.rotate(nowSec * (overdrive ? 4.8 : 2.6));
    for (let r = 0; r < 8; r++) {
        ctx.rotate(Math.PI / 4);
        const rLen = (r % 2 === 0 ? 58 : 38) + pulse * 26;
        pRect(ctx, 18, -2, Math.round(rLen), 4, r % 2 === 0 ? "rgba(255,255,255,0.65)" : "rgba(255,229,150,0.48)");
    }
    ctx.restore();

    pEllipse(ctx, 0, 0, 38 + Math.round(pulse * 18), 38 + Math.round(pulse * 18), overdrive ? "rgba(255, 255, 255, 0.58)" : "rgba(255, 245, 210, 0.48)", 3);
    pEllipse(ctx, 0, 0, 22 + Math.round(pulse * 12), 22 + Math.round(pulse * 12), "#ffffff", 2);

    // Flying pixel embers exploding away
    for (let s = 0; s < 18; s++) {
        const sa = (Math.PI * 2 * s) / 18 + nowSec * (s % 2 === 0 ? 4.6 : -3.8);
        const sr = 28 + ((nowSec * 180 + s * 29) % 72);
        const sx = Math.round(Math.cos(sa) * sr);
        const sy = Math.round(Math.sin(sa) * sr);
        pRect(ctx, sx - 2, sy - 2, 5, 5, s % 3 === 0 ? "#ffffff" : (s % 2 === 0 ? "#6ee7ff" : "#ffe596"));
    }

    // 7. UPGRADED 16-SEGMENT CIRCULAR CLICK GAUGE!
    const ringR = 82 + pulse * 10;
    if (pulse > 0.04) {
        ctx.strokeStyle = `rgba(255, 255, 255, ${(pulse * 0.72).toFixed(2)})`;
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(0, 0, ringR + (1 - pulse) * 32, 0, Math.PI * 2); ctx.stroke();
    }

    ctx.strokeStyle = "rgba(8, 10, 16, 0.92)";
    ctx.lineWidth = 15;
    ctx.beginPath(); ctx.arc(0, 0, ringR, 0, Math.PI * 2); ctx.stroke();

    ctx.strokeStyle = "rgba(220, 214, 194, 0.24)";
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(0, 0, ringR, 0, Math.PI * 2); ctx.stroke();

    const arcCol = overdrive ? "#ffffff" : (p > 0.55 ? "#98dbab" : (p > 0.30 ? "#6ee7ff" : "#ffe596"));
    ctx.strokeStyle = arcCol;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(0, 0, ringR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p);
    ctx.stroke();

    // 16 radial armor notches + 50% equilibrium pin
    for (let t = 0; t < 16; t++) {
        const ta = -Math.PI / 2 + (Math.PI * 2 * t) / 16;
        const lit = (t / 16) <= p;
        ctx.strokeStyle = lit ? "#ffffff" : "rgba(15, 18, 28, 0.88)";
        ctx.lineWidth = t === 8 ? 3.2 : 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ta) * (ringR - (t === 8 ? 9 : 6)), Math.sin(ta) * (ringR - (t === 8 ? 9 : 6)));
        ctx.lineTo(Math.cos(ta) * (ringR + (t === 8 ? 9 : 6)), Math.sin(ta) * (ringR + (t === 8 ? 9 : 6)));
        ctx.stroke();
    }

    // Live click combo badge tucked underneath ring
    const clicks = clash.clicks || 0;
    if (clicks > 0) {
        ctx.font = "bold 12px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = "#08090d";
        ctx.fillText(`×${clicks}`, 1, ringR + 28);
        ctx.fillStyle = overdrive ? "#ffffff" : "#9ce6f2";
        ctx.fillText(`×${clicks}`, 0, ringR + 27);
    }

    // Combatant tags flanking ring
    ctx.font = "bold 9px 'JetBrains Mono', monospace";
    ctx.textAlign = "right";
    ctx.fillStyle = "#9ce6f2";
    ctx.fillText(clash.saphyBlessed ? "SAPHY // RESONANCIA" : "PILOTO // PULSO", -ringR - 14, -4);
    ctx.textAlign = "left";
    ctx.fillStyle = isP2 ? "#ffe596" : "#ff8a96";
    ctx.fillText(isP2 ? "DEUX DEI // NÚCLEO" : "DEUX // #0416", ringR + 14, -4);

    // Bold pulsing callout above ring
    const label = isFinal ? "¡ÚLTIMO CHOQUE · PULSA CLIC!" : (overdrive ? "¡ROMPE SU RAYO!" : "¡PULSA CLIC!");
    const txtScale = 1 + pulse * 0.26 + Math.sin(nowSec * 18) * 0.06;
    ctx.save();
    ctx.translate(0, -ringR - 22);
    ctx.scale(txtScale, txtScale);
    ctx.font = "bold 16px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#06070c";
    ctx.fillText(label, 2, 2);
    ctx.fillStyle = overdrive ? "#ffffff" : "#ffe596";
    ctx.fillText(label, 0, 0);
    ctx.restore();

    ctx.restore();
    ctx.restore();
}
