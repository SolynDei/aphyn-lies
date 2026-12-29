// Zona 3 — «Deux / Deux Dei» High-Craft Pixel-Art Rival Boss Sprite
// Same lineage as the player's porcelain-ivory 9S spearhead chassis, scaled up as a scarred,
// dual-delta commander prototype (MK-02 · #0416) -> Porcelain-Gold Seraph w/ Shattered LED Wings!

import { pRect, pEllipse, pCable, hash2 } from "../../floors/reality/helpers.js";

function drawPlasmaPlume(ctx, x, y, len, w, outerCol, midCol, coreCol, flk) {
    const fl = Math.round(len * (0.78 + flk * 0.42));
    // Outer translucent slipstream cone
    ctx.fillStyle = outerCol;
    ctx.beginPath();
    ctx.moveTo(x, y - Math.ceil(w * 0.7));
    ctx.lineTo(x - fl, y);
    ctx.lineTo(x, y + Math.ceil(w * 0.7));
    ctx.closePath();
    ctx.fill();
    // Crisp stepped pixel inner flame
    pRect(ctx, x - Math.round(fl * 0.72), y - Math.floor(w / 2), Math.round(fl * 0.72), w, midCol);
    pRect(ctx, x - Math.round(fl * 0.42), y - Math.max(1, Math.floor((w - 2) / 2)), Math.round(fl * 0.42), Math.max(2, w - 2), coreCol);
}

function drawCommanderChassis(ctx, flash, isP2, cracked, visorOn, flk, nowSec, boostMult = 1, squadBlue = false) {
    // Palette directly echoes player's porcelain-ivory / obsidian / gold filigree / lunar-cyan
    // (or clean uncorrupted steel-blue livery when drawn as Unit 02 in Escuadrón 04:17!)
    const out   = "#07080d";
    const cHi   = flash ? "#ffffff" : (squadBlue ? "#e8f6ff" : (isP2 ? "#fffdf5" : "#eef2f8"));
    const cTop  = flash ? "#f5f5f5" : (squadBlue ? "#b4d6f4" : (isP2 ? "#f6f0de" : "#cfd5e2"));
    const cMid  = flash ? "#e4e4e4" : (squadBlue ? "#729ec8" : (isP2 ? "#d6cab0" : "#8f98ac"));
    const cShd  = flash ? "#c8c8c8" : (squadBlue ? "#3b5d86" : (isP2 ? "#8f8368" : "#4c5468"));
    const cDark = squadBlue ? "#16243a" : "#141822";
    const cTrim = !visorOn ? "#3b4256" : (isP2 ? "#e5c158" : (cracked ? "#ff5c72" : "#6ee7ff"));
    const cGold = squadBlue ? "#84dfff" : (isP2 ? "#ffe596" : (cracked ? "#ff9b42" : "#e5c158"));

    // 1. Triple Heavy Thruster Plumes (center main vernier + twin outer bells!)
    if (visorOn) {
        const pOuter = isP2 ? "rgba(229, 136, 42, 0.36)" : (cracked ? "rgba(225, 58, 78, 0.34)" : "rgba(58, 168, 224, 0.32)");
        const pMid   = isP2 ? "#f5b841" : (cracked ? "#ff5c72" : "#3ba4cc");
        const pCore  = isP2 ? "#fffbe0" : (cracked ? "#ffe29a" : "#d4f7ff");
        drawPlasmaPlume(ctx, -28, 0, Math.round((isP2 ? 36 : 26) * boostMult), isP2 ? 8 : 6, pOuter, pMid, pCore, flk);
        drawPlasmaPlume(ctx, -24, -13, Math.round((isP2 ? 26 : 18) * boostMult), 5, pOuter, pMid, pCore, (flk + 0.32) % 1);
        drawPlasmaPlume(ctx, -24, 13, Math.round((isP2 ? 26 : 18) * boostMult), 5, pOuter, pMid, pCore, (flk + 0.67) % 1);
    }

    // 2. Sculpted Dual-Delta Silhouette Base Outline (faces +X locally!)
    ctx.fillStyle = out;
    ctx.beginPath();
    ctx.moveTo(42, 0);          // Sharp lance nosecone
    ctx.lineTo(22, -9);         // Forward canard notch
    ctx.lineTo(14, -18);        // Canard tip
    ctx.lineTo(5, -13);
    ctx.lineTo(-10, -34);       // Swept upper main delta wingtip
    ctx.lineTo(-24, -31);
    ctx.lineTo(-19, -18);
    ctx.lineTo(-27, -15);       // Upper thruster bell
    ctx.lineTo(-24, -7);
    ctx.lineTo(-30, -5);        // Center main bell
    ctx.lineTo(-30, 5);
    ctx.lineTo(-24, 7);
    ctx.lineTo(-27, 15);        // Lower thruster bell
    ctx.lineTo(-19, 18);
    ctx.lineTo(-24, 31);        // Swept lower main delta wingtip
    ctx.lineTo(-10, 34);
    ctx.lineTo(5, 13);
    ctx.lineTo(14, 18);
    ctx.lineTo(22, 9);
    ctx.closePath();
    ctx.fill();

    // 3. Forward Swept Canard Fins (cel-shaded L/R facets)
    ctx.fillStyle = cHi;
    ctx.beginPath(); ctx.moveTo(21, -7); ctx.lineTo(13, -15); ctx.lineTo(6, -9); ctx.lineTo(12, -5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = cMid;
    ctx.beginPath(); ctx.moveTo(21, 7); ctx.lineTo(13, 15); ctx.lineTo(6, 9); ctx.lineTo(12, 5); ctx.closePath(); ctx.fill();

    // 4. Swept Main Delta Wings (Port upper sunlit / Starboard lower shadowed + battle crack!)
    ctx.fillStyle = cTop;
    ctx.beginPath();
    ctx.moveTo(18, -3); ctx.lineTo(-10, -30); ctx.lineTo(-20, -28); ctx.lineTo(-14, -12); ctx.lineTo(-20, -3);
    ctx.closePath(); ctx.fill();

    ctx.fillStyle = cShd;
    if (cracked && !isP2) {
        // Jagged missing wingtip exposing scorched frame & live amber sparks!
        ctx.beginPath();
        ctx.moveTo(18, 3); ctx.lineTo(-4, 24); ctx.lineTo(-12, 22); ctx.lineTo(-10, 14); ctx.lineTo(-20, 3);
        ctx.closePath(); ctx.fill();
        pRect(ctx, -16, 12, 10, 8, "#181a24");
        pRect(ctx, -14, 14, 6, 3, "#c93b4b");
        if (hash2(Math.floor(nowSec * 14), 5) > 0.45) {
            pRect(ctx, -12, 16, 5, 4, "#ffe596");
        }
    } else {
        ctx.beginPath();
        ctx.moveTo(18, 3); ctx.lineTo(-10, 30); ctx.lineTo(-20, 28); ctx.lineTo(-14, 12); ctx.lineTo(-20, 3);
        ctx.closePath(); ctx.fill();
    }

    // 5. Inner Raised Stabilizer Strakes & Commander Chevrons!
    ctx.fillStyle = cMid;
    ctx.beginPath();
    ctx.moveTo(22, 0); ctx.lineTo(2, -13); ctx.lineTo(-21, -13); ctx.lineTo(-25, 0);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = cShd;
    ctx.beginPath();
    ctx.moveTo(22, 0); ctx.lineTo(2, 13); ctx.lineTo(-21, 13); ctx.lineTo(-25, 0);
    ctx.closePath(); ctx.fill();

    // Gold/Crimson filigree leading edges & wingtip fins
    pRect(ctx, -18, -30, 8, 4, cGold);
    if (!cracked || isP2) pRect(ctx, -18, 26, 8, 4, cGold);
    pRect(ctx, -7, -21, 14, 2, cTrim);
    if (!cracked || isP2) pRect(ctx, -7, 19, 14, 2, cTrim);
    // Double commander chevron stripes on upper wing
    pRect(ctx, -12, -16, 3, 6, cGold);
    pRect(ctx, -7, -16, 3, 6, isP2 ? "#ff5c72" : cTrim);

    // Phase 2 Aphyn gold-vein fracture lines glowing across armor!
    if (isP2) {
        pRect(ctx, -8, 12, 12, 2, "#ffe596");
        pRect(ctx, -4, 14, 2, 10, "#ff5c72");
        pRect(ctx, -13, -8, 2, 16, "#ffe596");
    }

    // 6. Central Armored Spine, Dorsal Ridge Highlight & Nose Lance Tip
    pRect(ctx, -20, -6, 44, 12, cTop);
    pRect(ctx, 8, -2, 30, 4, cHi);        // Razor white dorsal ridge
    pRect(ctx, 22, -3, 14, 6, cDark);
    pRect(ctx, 26, -2, 10, 4, cTrim);     // Glowing nose rail-emitter

    // 7. Heavy Obsidian Rear Thruster Bells
    pRect(ctx, -25, -16, 6, 7, cDark);
    pRect(ctx, -25, 9, 6, 7, cDark);
    pRect(ctx, -29, -5, 7, 10, cDark);
    pRect(ctx, -23, -15, 2, 5, "#59647c");
    pRect(ctx, -23, 10, 2, 5, "#59647c");

    // 8. Recessed Armored Cockpit Canopy + Sweeping Visor Scanner Pip!
    pRect(ctx, -8, -6, 20, 12, cDark);
    pRect(ctx, -6, -4, 16, 8, visorOn ? "#1f2636" : "#0e1018");
    pRect(ctx, -4, -3, 12, 6, cTrim);
    if (visorOn) {
        const pipY = Math.round(Math.sin(nowSec * 6.5) * 1.6);
        pRect(ctx, 2, -2 + pipY, 5, 4, "#ffffff");
    }
    // Pulsing aft reactor core seal (#0416 heart)
    const coreGlow = 0.65 + Math.sin(nowSec * 5.6) * 0.35;
    ctx.fillStyle = isP2
        ? `rgba(255, 218, 122, ${coreGlow.toFixed(2)})`
        : (cracked ? `rgba(255, 92, 114, ${coreGlow.toFixed(2)})` : `rgba(110, 231, 255, ${coreGlow.toFixed(2)})`);
    ctx.fillRect(-16, -3, 5, 6);

    // 9. Fine obsidian panel seam ticks & rivets
    pRect(ctx, -2, -10, 2, 3, cDark);
    pRect(ctx, -2, 7, 2, 3, cDark);
    pRect(ctx, -14, -4, 2, 2, cDark);
    pRect(ctx, -14, 2, 2, 2, cDark);
}

function drawSeraphMonitorWings(ctx, e, nowSec) {
    const dyingOff = Boolean(e.dying);
    const rot = e.faceAng ?? Math.PI;

    const bp = e._beatPulse || 0;
    // 1. Twin Counter-Rotating Astronomical Halo Rings w/ Cardinal Diamond Pips (breathes subtly on beat!)
    ctx.save();
    ctx.strokeStyle = dyingOff ? "rgba(120, 126, 142, 0.25)" : `rgba(229, 193, 88, ${(0.52 + Math.sin(nowSec * 6) * 0.14 + bp * 0.28).toFixed(2)})`;
    ctx.lineWidth = 2.6 + bp * 1.6;
    ctx.beginPath(); ctx.arc(0, 0, 60 + bp * 4, 0, Math.PI * 2); ctx.stroke();

    ctx.rotate(nowSec * 0.65);
    ctx.strokeStyle = dyingOff ? "rgba(90, 96, 112, 0.18)" : "rgba(156, 230, 242, 0.42)";
    ctx.setLineDash([12, 10]);
    ctx.beginPath(); ctx.arc(0, 0, 78, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    if (!dyingOff) {
        for (let k = 0; k < 4; k++) {
            const ka = (Math.PI / 2) * k;
            const kx = Math.round(Math.cos(ka) * 78);
            const ky = Math.round(Math.sin(ka) * 78);
            pRect(ctx, kx - 3, ky - 3, 6, 6, k % 2 === 0 ? "#ffe596" : "#6ee7ff");
        }
    }
    ctx.restore();

    // 2. Aphyn's Floating 3-Spire Crimson-Gold Crown above Deux Dei!
    if (!dyingOff) {
        const crownY = -56 + Math.sin(nowSec * 4.8) * 3;
        pRect(ctx, -12, crownY + 2, 24, 4, "#08090d");
        pRect(ctx, -10, crownY + 3, 20, 2, "#e5c158");
        pRect(ctx, -2, crownY - 12, 4, 15, "#ffe596");
        pRect(ctx, -13, crownY - 6, 4, 9, "#ff5c72");
        pRect(ctx, 9, crownY - 6, 4, 9, "#ff5c72");
        pRect(ctx, -1, crownY - 14, 2, 3, "#ffffff");
    }

    // 3. Six Articulated Shattered-LED Monitor Wing-Feathers w/ Braided Cables & Plasma Pinions!
    const fx = e._deathFx || null;
    const wingsOffCount = fx ? (fx.wingsOffCount || 0) : (dyingOff ? 6 : 0);
    const flowerTimers = fx?.wingFlowerTimers || [];
    ctx.save();
    ctx.rotate(rot);
    for (const side of [-1, 1]) {
        // Subtle twin flowing light-ribbon streamers from wing root
        if (!dyingOff) {
            ctx.save();
            ctx.strokeStyle = side < 0 ? "rgba(229, 193, 88, 0.42)" : "rgba(110, 231, 255, 0.42)";
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.moveTo(-18, side * 18);
            ctx.quadraticCurveTo(-56, side * (26 + Math.sin(nowSec * 7 + side) * 10), -98, side * (14 + Math.cos(nowSec * 6) * 14));
            ctx.stroke();
            ctx.restore();
        }
        // Braided umbilical tether connecting chassis to primary wing-screen
        pCable(ctx, -10, side * 18, -22, side * 40, side * 8, 2, side < 0 ? "#c93b4b" : "#3a7cb8", side < 0 ? "#ff9b42" : "#9ce6f2");

        for (let i = 0; i < 3; i++) {
            const wingIdx = (side < 0 ? 0 : 3) + i;
            const isShutOff = wingIdx < wingsOffCount;
            const flowerFlash = flowerTimers[wingIdx] || 0;
            const flap = dyingOff ? 0 : Math.sin(nowSec * 5.6 + i * 0.85) * (6 + i * 2.5);
            const sx = -20 - i * 22;
            const sy = side * (38 + i * 24) + flap * side;
            ctx.save();
            ctx.translate(sx, sy);
            ctx.rotate(side * (-0.30 - i * 0.14));
            // Monitor bezel outline & dark cracked glass
            pRect(ctx, -23, -11, 46, 22, "#07090f");
            if (flowerFlash > 0.02) {
                // Brief glowing flash of the 3-I flower meadow before going dark forever!
                ctx.globalAlpha = Math.min(1, flowerFlash / 0.25);
                pRect(ctx, -20, -9, 40, 18, "#204e38");
                pRect(ctx, -20, -9, 40, 7, "#3a7aa8");
                pRect(ctx, -12, 1, 4, 4, "#ffe596");
                pRect(ctx, 2, 0, 4, 4, "#f6f3ea");
                pRect(ctx, 10, 2, 4, 4, "#f5a9c4");
                ctx.globalAlpha = 1;
            } else {
                pRect(ctx, -20, -9, 40, 18, isShutOff ? "#0e1017" : (i === 1 ? "#202840" : "#141a29"));
                if (!isShutOff) {
                    const scanY = -8 + Math.floor(((nowSec * 24 + i * 7) % 14));
                    pRect(ctx, -18, scanY, 36, 2, "rgba(156, 230, 242, 0.25)");
                    pRect(ctx, -16, -6, 28, 3, i % 2 === 0 ? "#e5c158" : "#6ee7ff");
                    pRect(ctx, -14, 1, 18, 2, "#ff5c72");
                    pRect(ctx, -14, 5, 10, 2, "rgba(255, 255, 255, 0.5)");
                    ctx.fillStyle = i % 2 === 0 ? "rgba(229, 193, 88, 0.52)" : "rgba(110, 231, 255, 0.52)";
                    ctx.beginPath();
                    ctx.moveTo(-22, -6); ctx.lineTo(-42 - i * 6, 0); ctx.lineTo(-22, 6);
                    ctx.closePath(); ctx.fill();
                }
            }
            ctx.restore();
        }
    }
    ctx.restore();
}

export function drawDeuxBoss(ctx, e, nowSec, opts = null) {
    if (!e || e.kind !== "deux_boss") return false;
    const isP2 = e.phase === 2 || Boolean(e.coronated);
    const squadBlue = Boolean(opts?.squadBlue);
    const chassisScale = Number(opts?.chassisScale) || 1;
    const flash = e.hitFlash > 0;
    const flk = (Math.sin(nowSec * 38) + 1) * 0.5;
    const bob = Math.sin(nowSec * (isP2 ? 5.2 : 3.2)) * (isP2 ? 4 : 2.5);
    const visorOn = e.visorOn !== false;
    const fx = e._deathFx || null;
    const deathAlpha = fx?.deathBossAlpha ?? 1;
    const bowProg = e.bowTimer > 0 ? Math.sin(Math.min(1, e.bowTimer) * Math.PI) : 0;

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, deathAlpha));
    ctx.translate(Math.round(e.x), Math.round(e.y + bob + bowProg * 5));
    if (chassisScale !== 1) ctx.scale(chassisScale, chassisScale);
    // Solemn crimson-gold farewell halo ring pulsing behind Deux once in Time 4!
    if ((fx?.aphynFarewellRing || 0) > 0.02) {
        const ra = Math.min(1, fx.aphynFarewellRing);
        ctx.save();
        ctx.strokeStyle = `rgba(229, 193, 88, ${(ra * 0.72).toFixed(2)})`;
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(0, 0, 58 + (1 - ra) * 28, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = `rgba(255, 92, 114, ${(ra * 0.55).toFixed(2)})`;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, 74 + (1 - ra) * 42, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
    }
    if (bowProg > 0.01) ctx.scale(1 - bowProg * 0.06, 1 - bowProg * 0.14);

    pEllipse(ctx, 0, 28, isP2 ? 52 : 34, 12, isP2 ? "rgba(229,193,88,0.28)" : "rgba(0,0,0,0.50)", 4);

    if (isP2 || (fx && fx.wingsOffCount < 6)) drawSeraphMonitorWings(ctx, e, nowSec);

    if (e.mirageWindow > 0) {
        const pulse = 0.65 + Math.sin(nowSec * 28) * 0.35;
        ctx.strokeStyle = `rgba(255, 229, 150, ${pulse.toFixed(2)})`;
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.stroke();
    }

    ctx.rotate(e.faceAng ?? Math.PI);
    drawCommanderChassis(ctx, flash, isP2, e.wingCracked, visorOn && (e.visorDim ?? 1) > 0.05, flk, nowSec, e.invuln && isP2 ? 1.55 : 1.0, squadBlue);

    if (e.parryActive) {
        const pulse = 0.72 + Math.sin(nowSec * 24) * 0.28;
        ctx.strokeStyle = `rgba(110, 231, 255, ${pulse.toFixed(2)})`;
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(10, 0, 48, -Math.PI * 0.42, Math.PI * 0.42); ctx.stroke();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(10, 0, 48, -Math.PI * 0.36, Math.PI * 0.36); ctx.stroke();
    }

    ctx.restore();

    if (e.stunTimer > 0) {
        ctx.save();
        ctx.translate(Math.round(e.x), Math.round(e.y + bob));
        ctx.strokeStyle = "#ffe596";
        ctx.lineWidth = 2.6;
        ctx.setLineDash([6, 6]);
        ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
    }
    return true;
}

export function drawSaphyPlayerAura(ctx, ship, d, nowSec) {
    if (!ship || ship.dead || !d?.saphyBlessed) return;
    ctx.save();
    ctx.translate(Math.round(ship.x), Math.round(ship.y));

    const pulse = 0.32 + Math.sin(nowSec * 6) * 0.10;
    ctx.strokeStyle = `rgba(156, 230, 242, ${pulse.toFixed(2)})`;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.stroke();

    // Extended rocket burn during Moon -> Space ascent cinematic!
    if (d.ascentThrusterAlpha > 0.05) {
        const a = Math.min(1, d.ascentThrusterAlpha);
        pRect(ctx, -10, 14, 20, Math.round(68 * a), `rgba(110, 231, 255, ${(0.42 * a).toFixed(2)})`);
        pRect(ctx, -5, 14, 10, Math.round(52 * a), `rgba(255, 255, 255, ${(0.88 * a).toFixed(2)})`);
    }

    ctx.save();
    ctx.rotate((ship.angle || 0) - Math.PI / 2);
    for (const side of [-1, 1]) {
        pRect(ctx, -18, side * 16 - 2, 16, 4, "rgba(110, 231, 255, 0.72)");
        pRect(ctx, -24, side * 21 - 1, 12, 3, "rgba(255, 229, 150, 0.78)");
    }
    ctx.restore();

    for (let i = 0; i < 3; i++) {
        const a = nowSec * 3.4 + (Math.PI * 2 * i) / 3;
        const mx = Math.round(Math.cos(a) * 32);
        const my = Math.round(Math.sin(a) * 32);
        pRect(ctx, mx - 2, my - 2, 4, 4, i === 0 ? "#ffe596" : "#9ce6f2");
    }
    ctx.restore();
}

export function drawTransformationBeams(ctx, state, boss, nowSec) {
    const d = state.deux;
    if (!d?.transforming) return;
    const { arenaH } = state;

    if (d.aphynBeamAlpha > 0.02 && boss) {
        const a = Math.min(1, d.aphynBeamAlpha);
        const w = Math.round(86 + Math.sin(nowSec * 28) * 10);
        pRect(ctx, boss.x - Math.floor(w / 2), -arenaH - 120, w, arenaH * 2 + 240, `rgba(229, 193, 88, ${(0.28 * a).toFixed(2)})`);
        pRect(ctx, boss.x - 18, -arenaH - 120, 36, arenaH * 2 + 240, `rgba(255, 92, 114, ${(0.52 * a).toFixed(2)})`);
        pRect(ctx, boss.x - 7, -arenaH - 120, 14, arenaH * 2 + 240, `rgba(255, 255, 255, ${(0.90 * a).toFixed(2)})`);
    }
    if (d.saphyBeamAlpha > 0.02 && state.ship) {
        const a = Math.min(1, d.saphyBeamAlpha);
        const sx = state.ship.x;
        const w = Math.round(78 + Math.cos(nowSec * 28) * 8);
        pRect(ctx, sx - Math.floor(w / 2), -arenaH - 120, w, arenaH * 2 + 240, `rgba(110, 231, 255, ${(0.30 * a).toFixed(2)})`);
        pRect(ctx, sx - 16, -arenaH - 120, 32, arenaH * 2 + 240, `rgba(156, 246, 255, ${(0.62 * a).toFixed(2)})`);
        pRect(ctx, sx - 6, -arenaH - 120, 12, arenaH * 2 + 240, `rgba(255, 255, 255, ${(0.92 * a).toFixed(2)})`);
    }
}

export function drawDeuxAfterimages(ctx, afterimages) {
    for (const af of (afterimages || [])) {
        const a = Math.max(0, af.life / Math.max(0.01, af.maxLife));
        ctx.save();
        ctx.translate(Math.round(af.x), Math.round(af.y));
        ctx.rotate(af.ang || 0);
        ctx.globalAlpha = a * 0.40;
        ctx.fillStyle = af.color || "#6ee7ff";
        ctx.beginPath();
        ctx.moveTo(40, 0); ctx.lineTo(14, -17); ctx.lineTo(4, -12);
        ctx.lineTo(-10, -32); ctx.lineTo(-22, -29); ctx.lineTo(-18, -14);
        ctx.lineTo(-24, 0);
        ctx.lineTo(-18, 14); ctx.lineTo(-22, 29); ctx.lineTo(-10, 32);
        ctx.lineTo(4, 12); ctx.lineTo(14, 17);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }
}

export function drawDeuxEchoPods(ctx, pods, nowSec) {
    for (const pod of (pods || [])) {
        ctx.save();
        ctx.translate(Math.round(pod.x), Math.round(pod.y + Math.sin(nowSec * 6 + pod.orbitSide) * 4));
        const flash = pod.hitFlash > 0;
        pEllipse(ctx, 0, 14, 14, 5, "rgba(0,0,0,0.4)", 2);
        pRect(ctx, -11, -9, 22, 18, "#08090d");
        pRect(ctx, -9, -7, 18, 14, flash ? "#ffffff" : "#3a465c");
        pRect(ctx, -5, -3, 10, 6, "#6ee7ff");
        pRect(ctx, -3, -2, 4, 4, "#ffffff");
        const pct = Math.max(0, pod.hp / Math.max(1, pod.maxHp));
        pRect(ctx, -12, -16, 24, 3, "#090b12");
        pRect(ctx, -11, -15, Math.round(22 * pct), 2, "#ff8a5c");
        ctx.restore();
    }
}
