// Real Multi-Pass Raycast Illumination & Darkness System
// - lightCanvas: unified alpha mask that cleanly carves darkness shadows behind walls
// - glowCanvas: colored, distance-attenuated emissive light map (warm tungsten flashlight,
//   amber lamps, cyan flares, golden chests & stage spotlights) composited via screen + lighter
//   so light genuinely BRIGHTENS tiles, walls & sprites instead of just removing darkness!

export class LightingSystem {
    constructor(bw, bh) {
        this.bw = bw;
        this.bh = bh;

        this.lightCanvas = document.createElement("canvas");
        this.lightCanvas.width = bw;
        this.lightCanvas.height = bh;
        this.lctx = this.lightCanvas.getContext("2d");

        this.glowCanvas = document.createElement("canvas");
        this.glowCanvas.width = bw;
        this.glowCanvas.height = bh;
        this.gctx = this.glowCanvas.getContext("2d");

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
        this.glowCanvas.width = bw;
        this.glowCanvas.height = bh;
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

    paintGlowRadial(gctx, x, y, innerR, outerR, stops) {
        const g = gctx.createRadialGradient(x, y, innerR, x, y, outerR);
        for (const [offset, col] of stops) g.addColorStop(offset, col);
        gctx.fillStyle = g;
        gctx.beginPath();
        gctx.arc(x, y, outerR, 0, Math.PI * 2);
        gctx.fill();
    }

    buildUnifiedLightBuffer(state, originX, originY, scale, nowSec) {
        const lctx = this.lctx;
        const gctx = this.gctx;
        const { ship, voxelMap, chest } = state;

        lctx.clearRect(0, 0, this.bw, this.bh);
        gctx.clearRect(0, 0, this.bw, this.bh);

        lctx.save();
        lctx.translate(originX, originY);
        lctx.scale(scale, scale);
        lctx.globalCompositeOperation = "source-over";

        gctx.save();
        gctx.translate(originX, originY);
        gctx.scale(scale, scale);
        gctx.globalCompositeOperation = "lighter";

        const optics = state.lightOptics || {};
        const aimAngle = ship.angle - Math.PI / 2;
        const haloR = optics.haloR || 140;
        const outerHalf = optics.outerHalf || 0.47;
        const coneScale = outerHalf / 0.47;
        const raySteps = Math.max(this.coneRaySteps, Math.round(this.coneRaySteps * coneScale));

        // 1. Raycasted straight-edge flashlight cone (mask + real warm-to-cool emissive beam!)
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

        // Colored, distance-attenuated real beam clipped to the raycasted cone!
        const beamRange = 540 * (0.9 + coneScale * 0.28);
        const noseX = ship.x + Math.cos(aimAngle) * 14;
        const noseY = ship.y + Math.sin(aimAngle) * 14;
        const glowBands = [
            { half: 0.46 * coneScale, alpha: 0.22 },
            { half: 0.38 * coneScale, alpha: 0.36 },
            { half: 0.28 * coneScale, alpha: 0.56 }
        ];
        for (const gb of glowBands) {
            gctx.save();
            gctx.beginPath();
            gctx.moveTo(ship.x, ship.y);
            for (let i = 0; i <= raySteps; i++) {
                const r = rays[i];
                if (Math.abs(r.rel) <= gb.half + 0.008) gctx.lineTo(r.x, r.y);
            }
            gctx.closePath();
            gctx.clip();
            const bg = gctx.createRadialGradient(noseX, noseY, 6, ship.x, ship.y, beamRange);
            bg.addColorStop(0.0, `rgba(255, 248, 222, ${(gb.alpha * 0.92).toFixed(3)})`);
            bg.addColorStop(0.26, `rgba(255, 232, 182, ${(gb.alpha * 0.62).toFixed(3)})`);
            bg.addColorStop(0.58, `rgba(196, 228, 240, ${(gb.alpha * 0.26).toFixed(3)})`);
            bg.addColorStop(1.0, "rgba(140, 192, 220, 0)");
            gctx.fillStyle = bg;
            gctx.beginPath();
            gctx.arc(ship.x, ship.y, beamRange, 0, Math.PI * 2);
            gctx.fill();
            gctx.restore();
        }

        // Focused hot muzzle pool right in front of the ship nose
        const spotX = ship.x + Math.cos(aimAngle) * 62;
        const spotY = ship.y + Math.sin(aimAngle) * 62;
        this.paintGlowRadial(gctx, spotX, spotY, 6, 130, [
            [0.0, "rgba(255, 246, 212, 0.28)"],
            [0.5, "rgba(248, 226, 172, 0.10)"],
            [1.0, "rgba(0, 0, 0, 0)"]
        ]);

        // 2. Local ship halo (darkness cutout + warm rim brightness)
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

        gctx.save();
        this.traceShipHalo(gctx, voxelMap, ship.x, ship.y, haloR);
        gctx.clip();
        this.paintGlowRadial(gctx, ship.x, ship.y, 8, haloR, [
            [0.0, "rgba(255, 242, 206, 0.34)"],
            [0.55, "rgba(222, 232, 244, 0.12)"],
            [1.0, "rgba(0, 0, 0, 0)"]
        ]);
        gctx.restore();

        // 3. Intact wall-mounted Bunker Lamps (warm tungsten amber pool!)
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

                this.paintGlowRadial(gctx, l.x, l.y, 6, r * 0.98, [
                    [0.0, "rgba(255, 230, 168, 0.42)"],
                    [0.38, "rgba(255, 198, 112, 0.22)"],
                    [0.75, "rgba(235, 152, 72, 0.08)"],
                    [1.0, "rgba(0, 0, 0, 0)"]
                ]);
            }
        }

        // 4. Golden glow on Reward Chest + bright cyan Sonic Flare Beacons!
        if (chest) {
            const cg = lctx.createRadialGradient(chest.x, chest.y, 8, chest.x, chest.y, 92);
            cg.addColorStop(0, "rgba(255,255,255,0.92)");
            cg.addColorStop(1, "rgba(255,255,255,0)");
            lctx.fillStyle = cg;
            lctx.beginPath(); lctx.arc(chest.x, chest.y, 92, 0, Math.PI * 2); lctx.fill();

            this.paintGlowRadial(gctx, chest.x, chest.y, 6, 108, [
                [0.0, "rgba(255, 224, 132, 0.36)"],
                [0.6, "rgba(229, 193, 88, 0.14)"],
                [1.0, "rgba(0, 0, 0, 0)"]
            ]);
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

                this.paintGlowRadial(gctx, fl.x, fl.y, 10, r * 1.05, [
                    [0.0, "rgba(218, 250, 255, 0.56)"],
                    [0.42, "rgba(110, 231, 255, 0.28)"],
                    [1.0, "rgba(0, 0, 0, 0)"]
                ]);
            }
        }

        // 5. Chess Sovereign Boss Coronation Spotlight & Active Chessboard Telegraph Squares!
        if (state.enemies?.length) {
            for (const e of state.enemies) {
                if (e.kind !== "chess_boss") continue;
                const br = e.invuln ? 230 : 175;
                const by = e.y - (e.jumpOffset || 0) * 0.4;
                const bg = lctx.createRadialGradient(e.x, by, 16, e.x, by, br);
                bg.addColorStop(0, "rgba(255,255,255,1)");
                bg.addColorStop(0.65, "rgba(255,255,255,0.88)");
                bg.addColorStop(1, "rgba(255,255,255,0)");
                lctx.fillStyle = bg;
                lctx.beginPath(); lctx.arc(e.x, by, br, 0, Math.PI * 2); lctx.fill();

                this.paintGlowRadial(gctx, e.x, by, 12, br * 1.06, [
                    [0.0, e.phase === 2 ? "rgba(255, 198, 206, 0.42)" : "rgba(255, 236, 178, 0.44)"],
                    [0.6, "rgba(229, 193, 88, 0.14)"],
                    [1.0, "rgba(0, 0, 0, 0)"]
                ]);

                if (e.telegraphTiles?.length) {
                    lctx.fillStyle = "rgba(255,255,255,0.82)";
                    for (const t of e.telegraphTiles) {
                        lctx.fillRect(t.col * 64 - 6, t.row * 64 - 6, 76, 76);
                    }
                }
            }
        }

        // 6. Zona 2 Theater Acts I–III atmospheric darkness + warm stage spotlight glow!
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

                this.paintGlowRadial(gctx, th.spotlight.x, th.spotlight.y, 10, sr * 1.12, [
                    [0.0, "rgba(255, 240, 196, 0.48)"],
                    [0.55, "rgba(235, 196, 128, 0.22)"],
                    [1.0, "rgba(0, 0, 0, 0)"]
                ]);
            }
            for (const e of (state.enemies || [])) {
                if (!e || e.hp <= 0 || e.broken || e.dying) continue;
                const er = 68;
                const eg = lctx.createRadialGradient(e.x, e.y, 8, e.x, e.y, er);
                eg.addColorStop(0, "rgba(255,255,255,0.68)");
                eg.addColorStop(1, "rgba(255,255,255,0)");
                lctx.fillStyle = eg;
                lctx.beginPath(); lctx.arc(e.x, e.y, er, 0, Math.PI * 2); lctx.fill();

                this.paintGlowRadial(gctx, e.x, e.y, 6, er * 0.95, [
                    [0.0, "rgba(255, 214, 152, 0.24)"],
                    [1.0, "rgba(0, 0, 0, 0)"]
                ]);
            }
            for (const hs of (th.hazardSpots || [])) {
                if (hs.triggered) continue;
                const hr = (hs.r || 42) + 28;
                const hg = lctx.createRadialGradient(hs.x, hs.y, 6, hs.x, hs.y, hr);
                hg.addColorStop(0, "rgba(255,255,255,0.88)");
                hg.addColorStop(1, "rgba(255,255,255,0)");
                lctx.fillStyle = hg;
                lctx.beginPath(); lctx.arc(hs.x, hs.y, hr, 0, Math.PI * 2); lctx.fill();

                this.paintGlowRadial(gctx, hs.x, hs.y, 6, hr, [
                    [0.0, "rgba(255, 130, 146, 0.26)"],
                    [1.0, "rgba(0, 0, 0, 0)"]
                ]);
            }
            const topY = -(state.arenaH || 360) + 24;
            for (const lx of [-340, 0, 340]) {
                const flick = 0.78 + Math.sin(nowSec * 3.1 + lx) * 0.14;
                const fr = 128 * flick;
                const fg = lctx.createRadialGradient(lx, topY, 6, lx, topY, fr);
                fg.addColorStop(0, "rgba(255,255,255,0.52)");
                fg.addColorStop(1, "rgba(255,255,255,0)");
                lctx.fillStyle = fg;
                lctx.beginPath(); lctx.arc(lx, topY, fr, 0, Math.PI * 2); lctx.fill();

                this.paintGlowRadial(gctx, lx, topY, 8, fr * 1.1, [
                    [0.0, "rgba(255, 224, 152, 0.34)"],
                    [1.0, "rgba(0, 0, 0, 0)"]
                ]);
            }
        }

        lctx.restore();
        gctx.restore();
    }

    applyToBuffer(ctx, state, originX, originY, scale, nowSec) {
        const optics = state.lightOptics || {};
        this.buildUnifiedLightBuffer(state, originX, originY, scale, nowSec);

        // NIGHT VISION (unlocked at max Óptica de Linterna): no darkness mask, still casts real beam glow!
        if (optics.nightVision && state.arenaMode !== "refugio" && state.arenaMode !== "vault") {
            ctx.save();
            ctx.globalCompositeOperation = "screen";
            ctx.globalAlpha = 0.42;
            ctx.drawImage(this.glowCanvas, 0, 0);
            ctx.globalCompositeOperation = "lighter";
            ctx.fillStyle = "rgba(182, 232, 224, 0.065)";
            ctx.fillRect(0, 0, this.bw, this.bh);
            ctx.restore();
            return;
        }

        // 1. Darkness mask carved cleanly by the unified shadow buffer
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

        // 2. Real photographic brightening pass (screen + subtle additive beam punch)
        const boost = Math.min(0.68, (optics.boostAlpha || 0.16) + 0.34);
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        ctx.globalAlpha = 0.72;
        ctx.drawImage(this.glowCanvas, 0, 0);
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = boost;
        ctx.drawImage(this.glowCanvas, 0, 0);
        ctx.restore();
    }
}
