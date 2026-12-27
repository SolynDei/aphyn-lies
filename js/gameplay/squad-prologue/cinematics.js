// Squad Prologue «Escuadrón 04:17» — Cinematic Choreographies Controller
// Synchronized directly to assets/audio/bgm/squad_prologue_theme.mp3:
//   - pem_orbit (133.6 -> 155.0 s): Moon engulfed pole-to-pole; seals on 150.0 s final 0.0 dB chord!
//   - space_pan (155.0 -> 159.5 s): Continuous upward glide into clean deep starry space on piano return
//   - shooting_star (159.5 -> 163.5 s): Single delicate diagonal shooting star
//   - title_fade (161.5 -> 175.6 s): Quiet sky -> APHYN LIES 0->100->0 -> lone cyan 02 visor pixel spark!
// 100% DOM-free.

import { PALETTE, ORBIT_W, ORBIT_H, SONG_CUES } from "./config.js";
import { bayerThreshold, hash2, pRect, pEllipse } from "./pixel-art.js";

export function easeInOutCubic(t) {
    const u = Math.max(0, Math.min(1, t));
    return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}

export function drawPemOrbitAndSpacePan(ctx, art, phase, phaseT, nowSec, songT = null) {
    const isOrbit = phase === "pem_orbit";
    const isPan = phase === "space_pan";
    const isStar = phase === "shooting_star";
    const isTitle = phase === "title_fade";

    const t = typeof songT === "number" && Number.isFinite(songT)
        ? songT
        : (isOrbit ? SONG_CUES.pemOrbitStart + phaseT
            : (isPan ? SONG_CUES.spacePanStart + phaseT
                : (isStar ? SONG_CUES.shootingStarStart + phaseT
                    : SONG_CUES.titleStart + phaseT)));

    // PEM spreads across entire Moon between 133.6 s and 150.0 s (exact 0.0 dB polar seal hit!)
    const orbitU = Math.max(0, Math.min(1, (t - SONG_CUES.pemOrbitStart) / Math.max(0.1, SONG_CUES.polarSealAt - SONG_CUES.pemOrbitStart)));
    const postSealU = Math.max(0, Math.min(1, (t - SONG_CUES.polarSealAt) / 1.4));
    const panU = isOrbit
        ? 0
        : easeInOutCubic(Math.max(0, Math.min(1, (t - SONG_CUES.spacePanStart) / Math.max(0.1, SONG_CUES.shootingStarStart - SONG_CUES.spacePanStart))));
    const panShiftY = panU * 348;

    // 1. Deep serene starry space (parallax gently descends as camera pans UP off the Moon!)
    pRect(ctx, 0, 0, ORBIT_W, ORBIT_H, "#03050b");
    const dimStars = t >= SONG_CUES.titleFadeOutStart
        ? Math.max(0, 1 - easeInOutCubic((t - SONG_CUES.titleFadeOutStart) / 3.2))
        : 1;
    if (dimStars > 0.02) {
        for (let i = 0; i < 124; i++) {
            const sx = Math.floor(hash2(i * 17, 3) * ORBIT_W);
            const syRaw = hash2(i * 5, 23) * ORBIT_H + panShiftY * (i % 3 === 0 ? 0.28 : 0.13);
            const sy = Math.floor(((syRaw % ORBIT_H) + ORBIT_H) % ORBIT_H);
            const tw = 0.42 + 0.58 * Math.sin(nowSec * (0.85 + (i % 5) * 0.22) + i * 1.9);
            ctx.save();
            ctx.globalAlpha = tw * dimStars;
            pRect(ctx, sx, sy, i % 13 === 0 ? 2 : 1, i % 13 === 0 ? 2 : 1, i % 7 === 0 ? PALETTE.starWarm : PALETTE.starCool);
            ctx.restore();
        }
    }

    // 2. Moon + Earth + Crimson PEM Dome + 150.0s Polar Seal Flash
    if (isOrbit || (isPan && panU < 0.99)) {
        const earthX = 506;
        const earthY = Math.round(68 + panShiftY);
        if (earthY < ORBIT_H + 64 && art.earthSmallTex) {
            ctx.drawImage(art.earthSmallTex, earthX - 32, earthY - 32);
            // Faint crimson scar flicker when link snaps
            if (orbitU > 0.45 && orbitU < 0.58 && Math.floor(nowSec * 20) % 2 === 0) {
                ctx.save();
                ctx.globalAlpha = 0.45;
                pEllipse(ctx, earthX, earthY, 17, 17, PALETTE.pemBright, 2);
                ctx.restore();
            }
        }

        // Earth radio tether line flickers & snaps at ~48% of orbit wrap (~141.5 s)
        if (isOrbit && orbitU < 0.55) {
            const linkOn = orbitU < 0.34 || Math.floor(nowSec * 24) % 2 === 0;
            if (linkOn) {
                ctx.save();
                ctx.strokeStyle = orbitU > 0.32 ? PALETTE.pemBright : "rgba(156, 230, 242, 0.48)";
                ctx.lineWidth = orbitU > 0.32 ? 1.5 : 1;
                ctx.setLineDash([4, 4]);
                ctx.beginPath();
                ctx.moveTo(324, 174 + panShiftY);
                ctx.lineTo(earthX, earthY);
                ctx.stroke();
                ctx.setLineDash([]);
                ctx.restore();
            }
        }

        const easeO = easeInOutCubic(orbitU);
        const globeR = Math.round(118 - easeO * 22);
        const cx = Math.round(ORBIT_W * 0.46);
        const cy = Math.round(ORBIT_H * 0.55 + panShiftY);
        const drawSize = Math.round(globeR / 0.44);
        const epiX = cx + Math.round(globeR * 0.48);
        const epiY = cy - Math.round(globeR * 0.34);

        if (cy - globeR < ORBIT_H + 36) {
            if (art.planetTex) {
                ctx.drawImage(art.planetTex, cx - Math.floor(drawSize / 2), cy - Math.floor(drawSize / 2), drawSize, drawSize);
            } else {
                pEllipse(ctx, cx, cy, globeR, globeR, PALETTE.regolithMid, 2);
            }

            // Bayer-dithered crimson PEM shroud wrapping smoothly pole-to-pole!
            const waveR = Math.pow(orbitU, 0.80) * (globeR * 2.38);
            const shroudFade = isPan ? Math.max(0.22, 1 - panU * 0.65) : 1;
            ctx.save();
            ctx.beginPath();
            ctx.arc(cx, cy, globeR + 2, 0, Math.PI * 2);
            ctx.clip();
            ctx.globalAlpha = shroudFade;
            for (let dy = -globeR; dy <= globeR; dy += 2) {
                for (let dx = -globeR; dx <= globeR; dx += 2) {
                    const px = cx + dx;
                    const py = cy + dy;
                    if (py > ORBIT_H + 4 || py < -4) continue;
                    const distEpi = Math.hypot(px - epiX, py - epiY);
                    if (distEpi > waveR) continue;
                    const edgeDist = waveR - distEpi;
                    const bt = bayerThreshold(px / 2, py / 2);
                    if (edgeDist < 6) pRect(ctx, px, py, 2, 2, edgeDist < 2.5 ? PALETTE.pemWhite : PALETTE.pemBright);
                    else if (edgeDist < 20 && bt > 0.25) pRect(ctx, px, py, 2, 2, PALETTE.pemBright);
                    else if (edgeDist < 44 && bt > 0.44) pRect(ctx, px, py, 2, 2, PALETTE.pemCore);
                    else if (bt > 0.70) pRect(ctx, px, py, 2, 2, "rgba(184, 13, 45, 0.48)");
                }
            }
            ctx.restore();

            // Expanding atmospheric shock rings synchronized to the sostenuto orchestra
            for (let k = 0; k < 3; k++) {
                const ringU = Math.max(0, Math.min(1, orbitU * 1.15 - k * 0.16));
                if (ringU <= 0.02 || ringU >= 1) continue;
                const rr = Math.max(4, ringU * (globeR * 2.45));
                ctx.save();
                ctx.strokeStyle = k === 0 ? PALETTE.pemWhite : (k === 1 ? PALETTE.pemBright : PALETTE.pemCore);
                ctx.globalAlpha = Math.max(0, (1 - ringU) * shroudFade);
                ctx.lineWidth = k === 0 ? 2 : 1.5;
                ctx.beginPath();
                ctx.arc(epiX, epiY, rr, 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
            }

            // Crackling crimson electric arcs over the wrapped globe (settle down after 150.0 s seal!)
            if (isOrbit && orbitU > 0.14 && t < SONG_CUES.polarSealAt + 0.65) {
                ctx.save();
                ctx.strokeStyle = Math.floor(nowSec * 24) % 2 === 0 ? PALETTE.pemWhite : PALETTE.pemBright;
                ctx.lineWidth = 1.2;
                for (let a = 0; a < 4; a++) {
                    const ang0 = hash2(Math.floor(nowSec * 12) + a, 7) * Math.PI * 2;
                    ctx.beginPath();
                    for (let s = 0; s <= 5; s++) {
                        const rr = globeR * (0.86 + s * 0.05) + (s % 2 ? 3 : -2);
                        const aa = ang0 + s * 0.22;
                        const ax = cx + Math.cos(aa) * rr;
                        const ay = cy + Math.sin(aa) * rr;
                        if (s === 0) ctx.moveTo(ax, ay);
                        else ctx.lineTo(ax, ay);
                    }
                    ctx.stroke();
                }
                ctx.restore();
            }

            // Bunker white-hot epicenter + post-seal polar glow
            const coreR = isOrbit && orbitU < 0.14 ? 4 + orbitU * 56 : Math.max(2, (1 - orbitU) * 14);
            if (coreR > 1.5) pEllipse(ctx, epiX, epiY, Math.round(coreR), Math.round(coreR), PALETTE.pemWhite, 1);

            if (orbitU > 0.58) {
                const haloU = (orbitU - 0.58) / 0.42;
                const postCalm = t >= SONG_CUES.quietHoldStart ? Math.max(0.28, 1 - (t - SONG_CUES.quietHoldStart) * 0.22) : 1;
                ctx.save();
                ctx.strokeStyle = PALETTE.pemBright;
                ctx.globalAlpha = Math.max(0, 0.72 * (1 - haloU * 0.55) * shroudFade * postCalm);
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(cx, cy, globeR + 4 + (isOrbit ? haloU * 40 : 18), 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
            }

            // Exact 150.0 s (02:30.0, 0.0 dB final chord!) Polar Seal Shock Ring & Bloom!
            if (postSealU > 0 && postSealU < 1) {
                const flashA = Math.pow(1 - postSealU, 1.8);
                ctx.save();
                ctx.globalAlpha = flashA * 0.85;
                ctx.strokeStyle = PALETTE.pemWhite;
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(cx, cy, globeR + 2 + postSealU * 195, 0, Math.PI * 2);
                ctx.stroke();
                if (postSealU < 0.14) {
                    ctx.fillStyle = PALETTE.pemWhite;
                    ctx.globalAlpha = (1 - postSealU / 0.14) * 0.48;
                    ctx.fillRect(0, 0, ORBIT_W, ORBIT_H);
                }
                ctx.restore();
            }
        }
    }

    // 3. Single delicate diagonal shooting star sweeping across pure black space (159.5 -> 163.5 s)
    if (t >= SONG_CUES.shootingStarStart && t <= SONG_CUES.shootingStarStart + 4.0) {
        const stU = Math.min(1, (t - SONG_CUES.shootingStarStart) / 3.6);
        const headX = 96 + stU * 452;
        const headY = 58 + stU * 144;
        const tailLen = 68;
        const fade = stU < 0.12 ? stU / 0.12 : (1 - Math.max(0, (stU - 0.68) / 0.32));
        for (let k = 0; k < tailLen; k += 2) {
            const frac = 1 - k / tailLen;
            ctx.save();
            ctx.globalAlpha = frac * frac * fade;
            pRect(ctx, headX - k * 0.92, headY - k * 0.30, k < 4 ? 3 : 2, k < 4 ? 2 : 1, k < 8 ? "#ffffff" : PALETTE.starCool);
            ctx.restore();
        }
    }

    // 4. Lone cyan visor pixel of Unit 02 igniting in pitch black -> Almacén 00-B cryocapsule!
    if (t >= SONG_CUES.visorSparkStart) {
        const vU = Math.min(1, (t - SONG_CUES.visorSparkStart) / Math.max(0.2, SONG_CUES.songEnd - SONG_CUES.visorSparkStart));
        const glowR = 4 + Math.pow(vU, 2.2) * 34;
        const cx = Math.floor(ORBIT_W / 2);
        const cy = Math.floor(ORBIT_H / 2);
        const slitW = Math.round(4 + vU * 26);
        ctx.save();
        ctx.globalAlpha = Math.min(1, vU * 1.45);
        const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, glowR);
        g.addColorStop(0, "rgba(218, 252, 255, 0.95)");
        g.addColorStop(0.28, "rgba(110, 231, 255, 0.55)");
        g.addColorStop(1, "rgba(110, 231, 255, 0)");
        ctx.fillStyle = g;
        ctx.fillRect(cx - glowR, cy - glowR, glowR * 2, glowR * 2);
        pRect(ctx, cx - Math.floor(slitW / 2), cy - 1, slitW, 2, "#eefcff");
        ctx.restore();
    }
}
