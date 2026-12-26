// Unified Non-Cumulative Raycast Lighting & Darkness System
// Paints ship halo, wide soft-feathered straight-edge flashlight cone, intact lamps & chest onto ONE white buffer
// so overlapping light sources NEVER stack/accumulate, then carves darkness in 1 single drawImage!

export class LightingSystem {
    constructor(bw, bh) {
        this.bw = bw;
        this.bh = bh;

        this.lightCanvas = document.createElement("canvas");
        this.lightCanvas.width = bw;
        this.lightCanvas.height = bh;
        this.lctx = this.lightCanvas.getContext("2d");

        this.darkCanvas = document.createElement("canvas");
        this.darkCanvas.width = bw;
        this.darkCanvas.height = bh;
        this.dctx = this.darkCanvas.getContext("2d");

        // Configurable ray density (ready for mobile adaptive performance tuning!)
        this.coneRaySteps = 56;
        this.haloRaySteps = 52;
        this.rayStepPx = 9;
    }

    resize(bw, bh) {
        this.bw = bw;
        this.bh = bh;
        this.lightCanvas.width = bw;
        this.lightCanvas.height = bh;
        this.darkCanvas.width = bw;
        this.darkCanvas.height = bh;
    }

    castRayDist(voxelMap, sx, sy, angle, maxDist) {
        if (!voxelMap) return maxDist;
        const dx = Math.cos(angle), dy = Math.sin(angle);
        const step = this.rayStepPx;
        for (let d = 12; d <= maxDist; d += step) {
            if (voxelMap.isSolidWorld(sx + dx * d, sy + dy * d)) return d + 6;
        }
        return maxDist;
    }

    traceShipHalo(ctx, voxelMap, shipX, shipY, haloR = 140) {
        ctx.beginPath();
        const steps = this.haloRaySteps;
        for (let i = 0; i <= steps; i++) {
            const a = (Math.PI * 2 * i) / steps;
            const d = this.castRayDist(voxelMap, shipX, shipY, a, haloR);
            const px = shipX + Math.cos(a) * d;
            const py = shipY + Math.sin(a) * d;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.closePath();
    }

    buildUnifiedLightBuffer(state, originX, originY, scale, nowSec) {
        const lctx = this.lctx;
        const { ship, voxelMap, chest } = state;

        lctx.clearRect(0, 0, this.bw, this.bh);
        lctx.save();
        lctx.translate(originX, originY);
        lctx.scale(scale, scale);
        lctx.globalCompositeOperation = "source-over";

        const optics = state.lightOptics || {};
        const aimAngle = ship.angle - Math.PI / 2;
        const haloR = optics.haloR || 140;

        // 1. Wide, infinite, soft-feathered straight-triangle flashlight (scales with Óptica de Linterna!)
        const outerHalf = optics.outerHalf || 0.47;
        const coneScale = outerHalf / 0.47;
        const raySteps = Math.max(this.coneRaySteps, Math.round(this.coneRaySteps * coneScale));
        const rays = new Array(raySteps + 1);
        for (let i = 0; i <= raySteps; i++) {
            const rel = -outerHalf + (outerHalf * 2 * i) / raySteps;
            const a = aimAngle + rel;
            const d = this.castRayDist(voxelMap, ship.x, ship.y, a, 2100);
            rays[i] = { rel, x: ship.x + Math.cos(a) * d, y: ship.y + Math.sin(a) * d };
        }
        const featherBands = [
            { half: 0.47 * coneScale, alpha: 0.14 },
            { half: 0.44 * coneScale, alpha: 0.18 },
            { half: 0.41 * coneScale, alpha: 0.24 },
            { half: 0.38 * coneScale, alpha: 0.34 },
            { half: 0.35 * coneScale, alpha: 0.52 },
            { half: 0.31 * coneScale, alpha: 1.00 }
        ];
        for (const band of featherBands) {
            lctx.beginPath();
            lctx.moveTo(ship.x, ship.y);
            for (let i = 0; i <= raySteps; i++) {
                const r = rays[i];
                if (Math.abs(r.rel) <= band.half + 0.008) lctx.lineTo(r.x, r.y);
            }
            lctx.closePath();
            lctx.fillStyle = `rgba(255, 255, 255, ${band.alpha})`;
            lctx.fill();
        }

        // 2. Local ship halo (same unified white layer -> ZERO overlap accumulation)
        lctx.save();
        this.traceShipHalo(lctx, voxelMap, ship.x, ship.y, haloR);
        lctx.clip();
        const halo = lctx.createRadialGradient(ship.x, ship.y, 14, ship.x, ship.y, haloR);
        halo.addColorStop(0, "rgba(255,255,255,1)");
        halo.addColorStop(0.68, "rgba(255,255,255,1)");
        halo.addColorStop(1, "rgba(255,255,255,0)");
        lctx.fillStyle = halo;
        lctx.beginPath(); lctx.arc(ship.x, ship.y, haloR, 0, Math.PI * 2); lctx.fill();
        lctx.restore();

        // 3. Intact wall-mounted Bunker Lamps (same unified white layer)
        if (voxelMap?.lamps?.length) {
            for (const l of voxelMap.lamps) {
                if (l.broken) continue;
                const flick = 0.94 + Math.sin(nowSec * 7 + l.flickerPhase) * 0.05;
                const r = l.radius * flick;
                const lg = lctx.createRadialGradient(l.x, l.y, 8, l.x, l.y, r);
                lg.addColorStop(0, "rgba(255,255,255,1)");
                lg.addColorStop(0.62, "rgba(255,255,255,0.92)");
                lg.addColorStop(1, "rgba(255,255,255,0)");
                lctx.fillStyle = lg;
                lctx.beginPath(); lctx.arc(l.x, l.y, r, 0, Math.PI * 2); lctx.fill();
            }
        }

        // 4. Soft glow on Reward Chest + Active Sonic Flare Beacons!
        if (chest) {
            const cg = lctx.createRadialGradient(chest.x, chest.y, 8, chest.x, chest.y, 92);
            cg.addColorStop(0, "rgba(255,255,255,0.92)");
            cg.addColorStop(1, "rgba(255,255,255,0)");
            lctx.fillStyle = cg;
            lctx.beginPath(); lctx.arc(chest.x, chest.y, 92, 0, Math.PI * 2); lctx.fill();
        }
        if (state.activeFlares?.length) {
            for (const fl of state.activeFlares) {
                const r = fl.radius || 245;
                const fg = lctx.createRadialGradient(fl.x, fl.y, 14, fl.x, fl.y, r);
                fg.addColorStop(0, "rgba(255,255,255,1)");
                fg.addColorStop(0.7, "rgba(255,255,255,0.95)");
                fg.addColorStop(1, "rgba(255,255,255,0)");
                lctx.fillStyle = fg;
                lctx.beginPath(); lctx.arc(fl.x, fl.y, r, 0, Math.PI * 2); lctx.fill();
            }
        }

        // 5. Chess Sovereign Boss Coronation Spotlight, Elevated Beam & Active Chessboard Telegraph Squares!
        if (state.enemies?.length) {
            for (const e of state.enemies) {
                if (e.kind !== "chess_boss") continue;
                const br = e.invuln ? 230 : 175;
                const bg = lctx.createRadialGradient(e.x, e.y - (e.jumpOffset || 0) * 0.4, 16, e.x, e.y - (e.jumpOffset || 0) * 0.4, br);
                bg.addColorStop(0, "rgba(255,255,255,1)");
                bg.addColorStop(0.65, "rgba(255,255,255,0.88)");
                bg.addColorStop(1, "rgba(255,255,255,0)");
                lctx.fillStyle = bg;
                lctx.beginPath(); lctx.arc(e.x, e.y - (e.jumpOffset || 0) * 0.4, br, 0, Math.PI * 2); lctx.fill();

                if (e.telegraphTiles?.length) {
                    lctx.fillStyle = "rgba(255,255,255,0.82)";
                    for (const t of e.telegraphTiles) {
                        lctx.fillRect(t.col * 64 - 6, t.row * 64 - 6, 76, 76);
                    }
                }
            }
        }

        // 6. Zona 2 Theater Acts I–III atmospheric darkness: carve follow-spotlight, enemy rim pools & falling props!
        // (La Princesa bossfight stays brightly lit outside applyToBuffer so stage spotlights dazzle.)
        if (state.arenaMode === "theater" && state.theater && !state.theater.bossSpawned) {
            const th = state.theater;
            if (th.spotlight) {
                const sr = (th.spotlight.r || 126) * 1.18;
                const sg = lctx.createRadialGradient(th.spotlight.x, th.spotlight.y, 16, th.spotlight.x, th.spotlight.y, sr);
                sg.addColorStop(0, "rgba(255,255,255,1)");
                sg.addColorStop(0.68, "rgba(255,255,255,0.92)");
                sg.addColorStop(1, "rgba(255,255,255,0)");
                lctx.fillStyle = sg;
                lctx.beginPath(); lctx.arc(th.spotlight.x, th.spotlight.y, sr, 0, Math.PI * 2); lctx.fill();
            }
            for (const e of (state.enemies || [])) {
                if (!e || e.hp <= 0 || e.broken || e.dying) continue;
                const er = 68;
                const eg = lctx.createRadialGradient(e.x, e.y, 8, e.x, e.y, er);
                eg.addColorStop(0, "rgba(255,255,255,0.68)");
                eg.addColorStop(1, "rgba(255,255,255,0)");
                lctx.fillStyle = eg;
                lctx.beginPath(); lctx.arc(e.x, e.y, er, 0, Math.PI * 2); lctx.fill();
            }
            for (const hs of (th.hazardSpots || [])) {
                if (hs.triggered) continue;
                const hr = (hs.r || 42) + 28;
                const hg = lctx.createRadialGradient(hs.x, hs.y, 6, hs.x, hs.y, hr);
                hg.addColorStop(0, "rgba(255,255,255,0.88)");
                hg.addColorStop(1, "rgba(255,255,255,0)");
                lctx.fillStyle = hg;
                lctx.beginPath(); lctx.arc(hs.x, hs.y, hr, 0, Math.PI * 2); lctx.fill();
            }
            // Dim footlight cans along front edge & center truss so cardboard forest hints peek through darkness
            const topY = -(state.arenaH || 360) + 24;
            for (const lx of [-340, 0, 340]) {
                const flick = 0.78 + Math.sin(nowSec * 3.1 + lx) * 0.14;
                const fr = 128 * flick;
                const fg = lctx.createRadialGradient(lx, topY, 6, lx, topY, fr);
                fg.addColorStop(0, "rgba(255,255,255,0.52)");
                fg.addColorStop(1, "rgba(255,255,255,0)");
                lctx.fillStyle = fg;
                lctx.beginPath(); lctx.arc(lx, topY, fr, 0, Math.PI * 2); lctx.fill();
            }
        }

        lctx.restore();
    }

    applyToBuffer(ctx, state, originX, originY, scale, nowSec) {
        const optics = state.lightOptics || {};

        // NIGHT VISION (unlocked at max Óptica de Linterna): completely illuminates the room cleanly!
        if (optics.nightVision && state.arenaMode !== "refugio" && state.arenaMode !== "vault") {
            ctx.save();
            ctx.globalCompositeOperation = "lighter";
            ctx.fillStyle = "rgba(182, 232, 224, 0.095)";
            ctx.fillRect(0, 0, this.bw, this.bh);
            ctx.restore();
            return;
        }

        this.buildUnifiedLightBuffer(state, originX, originY, scale, nowSec);

        // 1. Uniform bright-white illumination boost across ALL lit zones (ZERO stacking!)
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = optics.boostAlpha || 0.16;
        ctx.drawImage(this.lightCanvas, 0, 0);
        ctx.restore();

        // 2. Darkness mask carved cleanly by that EXACT same unified light buffer
        const baseDark = optics.darkAlpha ?? 0.90;
        const darkAlpha = state.arenaMode === "theater" ? Math.min(0.84, baseDark * 0.92) : baseDark;
        const dctx = this.dctx;
        dctx.clearRect(0, 0, this.bw, this.bh);
        dctx.globalCompositeOperation = "source-over";
        dctx.fillStyle = `rgba(3, 4, 8, ${darkAlpha.toFixed(2)})`;
        dctx.fillRect(0, 0, this.bw, this.bh);
        dctx.globalCompositeOperation = "destination-out";
        dctx.drawImage(this.lightCanvas, 0, 0);
        dctx.globalCompositeOperation = "source-over";

        ctx.drawImage(this.darkCanvas, 0, 0);
    }
}
