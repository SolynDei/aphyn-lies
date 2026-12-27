// Squad Prologue «Escuadrón 04:17» — Unified APHYN LIES Renderer Facade
// Modularized under ./art/ (earth-and-moon.js, bunker.js, pem-fx.js).
// Reuses REAL engine sprites:
//   - drawDeuxBoss (0.72×, uncorrupted squadBlue livery) for protagonist 02
//   - drawPilotEnemy (pilot_bastion, pilot_sniper, pilot_assault in squadBlue) for 01, 03, 04
//   - drawPilotEnemy ("pilot_pod") for patio drones & drawBullets for pulse bolts
// 100% DOM-free.

import { PALETTE, VIEW_W, VIEW_H, ORBIT_W, ORBIT_H, ARENA_BOUNDS } from "./config.js";
import { pRect, pEllipse, pCable, hash2 } from "../../engine/render-layers/floors/reality/helpers.js";
import { drawDeuxBoss } from "../../engine/render-layers/entities/deux/boss-sprite.js";
import { drawPilotEnemy } from "../../engine/render-layers/entities/reality-entities.js";
import { drawBullets } from "../../engine/render-layers/entities/projectiles.js";
import {
    bayerThreshold, buildMoonBiomeTile, buildMoonSkyBand,
    buildLunarGlobe, buildEarthSphere
} from "./art/earth-and-moon.js";
import { drawBunkerSilhouette } from "./art/bunker.js";
import { drawFloatingDust, drawHyperSpeedFx, drawPemWaveWall } from "./art/pem-fx.js";

export { bayerThreshold, pRect, pEllipse, hash2 };

export class SquadPixelArt {
    constructor(createCanvas = null) {
        this.createCanvas = createCanvas || ((w, h) => {
            if (typeof OffscreenCanvas !== "undefined") return new OffscreenCanvas(w, h);
            return null;
        });
        this.orbitBuf = null;
        this.octx = null;
        this.regolithTile = null;
        this.skyBand = null;
        this.planetTex = null;
        this.earthSmallTex = null;
        this._initCaches();
    }

    _makeSurface(w, h) {
        try {
            const c = this.createCanvas?.(w, h);
            if (!c) return null;
            c.width = w;
            c.height = h;
            const ctx = c.getContext("2d");
            if (ctx) ctx.imageSmoothingEnabled = false;
            return { canvas: c, ctx };
        } catch {
            return null;
        }
    }

    _initCaches() {
        const ob = this._makeSurface(ORBIT_W, ORBIT_H);
        if (ob) {
            this.orbitBuf = ob.canvas;
            this.octx = ob.ctx;
        }
        const mk = (w, h) => this._makeSurface(w, h);
        this.regolithTile = buildMoonBiomeTile(mk);
        this.skyBand = buildMoonSkyBand(mk);
        this.planetTex = buildLunarGlobe(mk, 210);
        this.earthSmallTex = buildEarthSphere(mk, 64);
    }

    drawLunarEnvironment(ctx, state, nowSec) {
        const {
            scrollX = 0, bunkerScale = 0.52, bunkerRedPulse = 0,
            pemFlashTint = 0, warmthTint = 0, coldDesat = 0,
            openingDark = 0, shakeX = 0, shakeY = 0
        } = state;
        ctx.save();
        ctx.translate(Math.round(shakeX), Math.round(shakeY));
        ctx.imageSmoothingEnabled = false;

        if (this.skyBand) ctx.drawImage(this.skyBand, 0, 0);
        else pRect(ctx, 0, 0, VIEW_W, ARENA_BOUNDS.horizonY + 12, PALETTE.skyDeep);

        for (let i = 0; i < 18; i++) {
            const tw = Math.sin(nowSec * (1.5 + (i % 4) * 0.5) + i * 2.1);
            if (tw < 0.25) continue;
            pRect(ctx, Math.floor(hash2(i * 19, 29) * VIEW_W), Math.floor(hash2(i * 11, 31) * 92), 3, 3, "#ffffff");
        }

        drawBunkerSilhouette(ctx, 1132, ARENA_BOUNDS.horizonY + 6, bunkerScale, bunkerRedPulse, nowSec, pemFlashTint);

        const gY = ARENA_BOUNDS.horizonY;
        const tw = 384, th = 288;
        const off = -((scrollX % tw) + tw) % tw;
        if (this.regolithTile) {
            for (let ty = gY; ty < VIEW_H; ty += th) {
                for (let tx = off - tw; tx < VIEW_W + tw; tx += tw) ctx.drawImage(this.regolithTile, Math.round(tx), Math.round(ty));
            }
        } else {
            pRect(ctx, 0, gY, VIEW_W, VIEW_H - gY, PALETTE.regolithBase);
        }

        pRect(ctx, 0, gY, VIEW_W, 3, pemFlashTint > 0.25 ? PALETTE.pemBright : PALETTE.regolithShadow);
        pRect(ctx, 0, gY + 3, VIEW_W, 2, pemFlashTint > 0.25 ? PALETTE.pemWhite : PALETTE.regolithRim);

        const postSpan = 360;
        const postOff = -((scrollX * 0.72) % postSpan + postSpan) % postSpan;
        for (let x = postOff - postSpan; x < VIEW_W + postSpan; x += postSpan) {
            const px = Math.round(x);
            const seed = hash2(Math.floor((x + scrollX * 0.72) / postSpan), 5);
            if (seed > 0.44) {
                pRect(ctx, px - 4, gY - 24, 8, 28, "#161a26");
                pRect(ctx, px - 2, gY - 24, 4, 26, "#8d96ab");
                const blink = Math.sin(nowSec * 3.5 + seed * 10) > 0.15;
                pRect(ctx, px - 3, gY - 28, 6, 5, bunkerRedPulse > 0.45 && blink ? PALETTE.pemBright : PALETTE.amber);
                pCable(ctx, px + 2, gY - 10, px + 54, gY + 4, 10, 2, "#323744", "#747c90");
            } else {
                pRect(ctx, px - 10, gY - 12, 20, 14, "#2c313d");
                pRect(ctx, px - 16, gY - 20, 32, 8, "#555c6c");
                pRect(ctx, px - 14, gY - 22, 28, 3, "#a8b2c4");
            }
        }

        ctx.fillStyle = `rgba(6, 9, 18, ${(0.34 + coldDesat * 0.14).toFixed(2)})`;
        ctx.fillRect(0, gY, VIEW_W, VIEW_H - gY);

        if (warmthTint > 0.01 && pemFlashTint < 0.1) {
            const wg = ctx.createLinearGradient(0, gY - 46, 0, gY + 130);
            wg.addColorStop(0, `rgba(255, 226, 178, ${(warmthTint * 0.11).toFixed(3)})`);
            wg.addColorStop(0.35, `rgba(156, 224, 248, ${(warmthTint * 0.08).toFixed(3)})`);
            wg.addColorStop(1, "rgba(156, 224, 248, 0)");
            ctx.fillStyle = wg;
            ctx.fillRect(0, gY - 46, VIEW_W, 176);
        }

        if (pemFlashTint > 0.01) {
            ctx.fillStyle = `rgba(184, 13, 45, ${(Math.min(0.48, pemFlashTint * 0.48)).toFixed(2)})`;
            ctx.fillRect(0, 0, VIEW_W, VIEW_H);
        }

        drawFloatingDust(ctx, nowSec, scrollX, pemFlashTint);

        if (openingDark > 0.01) {
            ctx.fillStyle = `rgba(4, 5, 10, ${Math.min(1, openingDark).toFixed(3)})`;
            ctx.fillRect(0, 0, VIEW_W, VIEW_H);
        }
        ctx.restore();
    }

    drawBunkerSilhouette(ctx, bx, by, scale, redPulse, nowSec, flashAmt) {
        drawBunkerSilhouette(ctx, bx, by, scale, redPulse, nowSec, flashAmt);
    }

    drawHyperSpeedFx(ctx, squad, speedNorm, isBraking, nowSec, dir = 1, pemGlow = 0) {
        drawHyperSpeedFx(ctx, squad, speedNorm, isBraking, nowSec, dir, pemGlow);
    }

    drawPemWaveWall(ctx, waveX, squad, nowSec) {
        drawPemWaveWall(ctx, waveX, squad, nowSec);
    }

    drawFlashlightCone(ctx, ship, redTint = 0) {
        if (!ship || ship.crashed || ship.lost) return;
        ctx.save();
        ctx.translate(Math.round(ship.x), Math.round(ship.y));
        ctx.rotate(ship.angle || 0);
        const grad = ctx.createLinearGradient(18, 0, 260, 0);
        if (redTint > 0.35) {
            grad.addColorStop(0, "rgba(255, 38, 68, 0.20)");
            grad.addColorStop(1, "rgba(255, 38, 68, 0)");
        } else {
            grad.addColorStop(0, "rgba(220, 238, 255, 0.20)");
            grad.addColorStop(0.55, "rgba(156, 212, 240, 0.08)");
            grad.addColorStop(1, "rgba(156, 212, 240, 0)");
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(14, -7); ctx.lineTo(260, -78); ctx.lineTo(260, 78); ctx.lineTo(14, 7);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }

    drawSquadShip(ctx, ship, nowSec, opts = {}) {
        if (ship.lost) return;
        const { redBlast = 0 } = opts;
        const hoverY = ship.crashed ? 0 : Math.sin(nowSec * 3.6 + (ship.hoverPhase || 0)) * 2.8;
        const nodOffset = (ship.nodTimer || 0) > 0 ? Math.sin((ship.nodTimer / 0.48) * Math.PI) * 0.28 : 0;
        const drawAng = (ship.angle || 0) + nodOffset + (ship.spinOff || 0);
        const dimOut = ship.powerOff ? Math.max(0.18, 1 - (ship.powerFadeT || 0) * 0.82) : 1;

        pEllipse(ctx, ship.x + (redBlast > 0.2 ? -22 : 4), ship.y + (ship.crashed ? 8 : 20),
            ship.pilotKind === "deux_boss" ? 24 : 20, 8.5, redBlast > 0.2 ? "rgba(74, 6, 18, 0.72)" : "rgba(0, 0, 0, 0.44)", 3);

        ctx.save();
        ctx.globalAlpha = dimOut;
        if ((ship.glitchTimer || 0) > 0 && Math.floor(nowSec * 42) % 2 === 0) {
            ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 4);
            ctx.globalAlpha = dimOut * 0.62;
        }

        if (ship.pilotKind === "deux_boss") {
            drawDeuxBoss(ctx, {
                kind: "deux_boss", phase: 1, coronated: false, wingCracked: false,
                visorOn: !ship.powerOff, visorDim: dimOut,
                x: Math.round(ship.x), y: Math.round(ship.y + hoverY),
                faceAng: drawAng, hitFlash: ship.hitFlash || 0,
                parryActive: (ship.dashTimer || 0) > 0, invuln: false, bowTimer: 0, stunTimer: 0
            }, nowSec, { squadBlue: true, chassisScale: 0.72 });
        } else {
            drawPilotEnemy(ctx, {
                kind: ship.pilotKind || "pilot_assault",
                x: Math.round(ship.x), y: Math.round(ship.y + hoverY),
                radius: ship.pilotKind === "pilot_bastion" ? 22 : 18,
                faceAng: drawAng, sniperWindup: ship.sniperWindup || 0, sniperAng: ship.sniperAng ?? drawAng,
                squashX: ship.scaleX || 1, squashY: ship.scaleY || 1,
                hitFlash: ship.hitFlash || 0, museumDisplay: false
            }, nowSec, { poweredOff: Boolean(ship.powerOff), squadBlue: true });
        }

        if (!ship.crashed) {
            ctx.fillStyle = ship.powerOff ? "#301018" : (ship.accent || PALETTE.cyan);
            ctx.fillRect(Math.round(ship.x - 4), Math.round(ship.y + hoverY + 22), 8, 2.5);
        }

        const corrupt = ship.corruptAmt || 0;
        if (corrupt > 0.01) {
            const freq = 10 + corrupt * 42;
            const redOn = corrupt >= 0.86 || Math.sin(nowSec * freq + (ship.hoverPhase || 0)) > (0.35 - corrupt * 0.75);
            const nodeCol = redOn ? PALETTE.pemBright : PALETTE.cyan;
            const coreCol = redOn ? PALETTE.pemWhite : "#ffffff";

            ctx.save();
            ctx.translate(Math.round(ship.x), Math.round(ship.y + hoverY));
            ctx.rotate(drawAng);
            ctx.globalAlpha = Math.max(0, Math.min(1, dimOut));
            pRect(ctx, 2, -4, 7, 8, nodeCol);
            pRect(ctx, 4, -2, 4, 4, coreCol);
            pRect(ctx, -6, -15, 10, 4, nodeCol);
            pRect(ctx, -6, 11, 10, 4, nodeCol);
            pRect(ctx, -20, -4, 8 + Math.round(Math.sin(nowSec * 36) * 2), 8, nodeCol);
            if (redOn && corrupt > 0.25) {
                ctx.fillStyle = `rgba(255, 38, 68, ${(0.24 * corrupt * dimOut).toFixed(2)})`;
                ctx.beginPath(); ctx.arc(0, 0, 28 + Math.sin(nowSec * 28) * 4, 0, Math.PI * 2); ctx.fill();
            }
            ctx.restore();
        }
        ctx.restore();
    }

    drawRailBeams(ctx, beams) {
        for (const bm of (beams || [])) {
            const u = Math.max(0, bm.life / Math.max(0.01, bm.maxLife));
            ctx.save();
            ctx.lineCap = "square";
            ctx.globalAlpha = Math.min(1, u * 1.4);
            ctx.strokeStyle = PALETTE.cyan; ctx.lineWidth = Math.max(2, 12 * u);
            ctx.beginPath(); ctx.moveTo(bm.x1, bm.y1); ctx.lineTo(bm.x2, bm.y2); ctx.stroke();
            ctx.strokeStyle = "#ffffff"; ctx.lineWidth = Math.max(1, 4.5 * u);
            ctx.beginPath(); ctx.moveTo(bm.x1, bm.y1); ctx.lineTo(bm.x2, bm.y2); ctx.stroke();
            ctx.restore();
        }
    }

    drawAndroid(ctx, e, nowSec) {
        drawPilotEnemy(ctx, {
            kind: "pilot_pod", x: e.x, y: e.y, radius: 17, hp: e.hp, maxHp: e.maxHp,
            faceAng: e.lookAtBunker ? 0 : (e.faceAng ?? Math.PI),
            squashX: e.squashX || 1, squashY: e.squashY || 1, hitFlash: e.hitFlash || 0, museumDisplay: false
        }, nowSec);
        if (!e.hitFlash && (e.lookAtBunker || Math.sin(nowSec * 15 + (e.seed || 0)) > 0.25)) {
            ctx.save();
            ctx.fillStyle = e.telegraph > 0 ? PALETTE.faultHi : PALETTE.fault;
            ctx.fillRect(Math.round(e.x - 3), Math.round(e.y - 3), 6, 5);
            ctx.restore();
        }
        if (e.telegraph > 0) {
            ctx.save();
            ctx.strokeStyle = Math.floor(nowSec * 22) % 2 === 0 ? PALETTE.faultHi : PALETTE.amber;
            ctx.lineWidth = 2.6;
            ctx.beginPath(); ctx.arc(Math.round(e.x), Math.round(e.y), 26 + Math.sin(nowSec * 24) * 3, 0, Math.PI * 2); ctx.stroke();
            ctx.restore();
        }
    }

    drawSquadBullets(ctx, bullets, nowSec) {
        drawBullets(ctx, bullets, nowSec);
    }

    drawEffects(ctx, particles, rings) {
        for (const rg of (rings || [])) {
            const p = 1 - rg.life / rg.maxLife;
            const rad = rg.r + p * rg.maxR;
            ctx.save();
            ctx.globalAlpha = Math.max(0, 1 - p);
            ctx.strokeStyle = rg.color;
            ctx.lineWidth = 2.4;
            ctx.strokeRect(rg.x - rad, rg.y - rad, rad * 2, rad * 2);
            ctx.restore();
        }
        for (const s of (particles || [])) {
            const t = Math.max(0, s.life / s.maxLife);
            const sz = s.size * (0.45 + t * 0.65);
            ctx.save();
            ctx.translate(s.x, s.y);
            ctx.rotate(s.rot || 0);
            ctx.globalAlpha = Math.min(1, t * 1.15);
            ctx.fillStyle = "#181922";
            ctx.fillRect(-sz / 2 + 1.5, -sz / 2 + 1.5, sz, sz);
            ctx.fillStyle = s.color;
            ctx.fillRect(-sz / 2, -sz / 2, sz, sz);
            ctx.strokeStyle = "#08090c";
            ctx.lineWidth = 1.4;
            ctx.strokeRect(-sz / 2, -sz / 2, sz, sz);
            ctx.restore();
        }
    }
}
