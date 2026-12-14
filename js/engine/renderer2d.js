// Pixel-Art + Cubic Low-Poly 2D Renderer (Fixed 1280x720 16:9 Stage)
// Supports: Large Scrolling Explorable Chambers, Destructible Voxel Terrain with Scorch Marks,
// Raycast Dynamic Light Cone + Lamps, Spawn Telegraphs, Reward Chest, Representative Pasillo Props,
// and Sleek Elongated 9S Ship with Tumbling Pixel Shards.

const VIEW_W = 1280;
const VIEW_H = 720;

export class Renderer2D {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext("2d");

        this.bufCanvas = document.createElement("canvas");
        this.bctx = this.bufCanvas.getContext("2d");

        this.darkCanvas = document.createElement("canvas");
        this.dctx = this.darkCanvas.getContext("2d");

        this.pixelMode = true;
        this.pixelFactor = 1.45;

        this.w = VIEW_W;
        this.h = VIEW_H;
        this.bw = VIEW_W;
        this.bh = VIEW_H;

        // Cached camera transform for exact worldToViewport() Scanner projection
        this.lastScale = 1;
        this.lastOffX = VIEW_W / 2;
        this.lastOffY = VIEW_H / 2;
        this.lastCamX = 0;
        this.lastCamY = 0;

        // Game-Feel-Juice camera & post-FX state
        this.shake = 0;
        this.punchX = 0;
        this.punchY = 0;
        this.chroma = 0;
        this.flashAlpha = 0;
        this.flashColor = "244, 243, 236";

        this.particles = [];
        this.pixelShards = [];
        this.floatingTexts = [];
        this.beams = [];
        this.rings = [];
        this.teleportOrbs = []; // Rewards zipping from Chest straight to Ship!

        // Animated pixel-art Saphy Chibi sprites (idle + blink) + UNIDAD-M3R Robot Merchant sprite
        this.saphyIdle = new Image();
        this.saphyIdle.src = "assets/img/sprites/saphy_chibi.png";
        this.saphyBlink = new Image();
        this.saphyBlink.src = "assets/img/sprites/saphy_chibi_blink.png";
        this.robotSprite = new Image();
        this.robotSprite.src = "assets/img/portraits/robot_merchant.png";

        this.resize();
    }

    setPixelMode(enabled) {
        this.pixelMode = Boolean(enabled);
        this.resize();
    }

    resize() {
        this.w = VIEW_W;
        this.h = VIEW_H;
        this.canvas.width = VIEW_W;
        this.canvas.height = VIEW_H;
        const div = this.pixelMode ? this.pixelFactor : 1;
        this.bw = Math.round(VIEW_W / div);
        this.bh = Math.round(VIEW_H / div);
        this.bufCanvas.width = this.bw;
        this.bufCanvas.height = this.bh;
        this.darkCanvas.width = this.bw;
        this.darkCanvas.height = this.bh;
        this.ctx.imageSmoothingEnabled = false;
        this.bctx.imageSmoothingEnabled = false;
    }

    worldToViewport(wx, wy) {
        return {
            x: this.lastOffX + (wx - this.lastCamX) * this.lastScale,
            y: this.lastOffY + (wy - this.lastCamY) * this.lastScale
        };
    }

    viewportToWorld(vx, vy) {
        return {
            x: (vx - this.lastOffX) / (this.lastScale || 1) + this.lastCamX,
            y: (vy - this.lastOffY) / (this.lastScale || 1) + this.lastCamY
        };
    }

    clearFx() {
        this.particles = [];
        this.pixelShards = [];
        this.floatingTexts = [];
        this.beams = [];
        this.rings = [];
        this.teleportOrbs = [];
        this.shake = 0;
        this.punchX = 0;
        this.punchY = 0;
        this.chroma = 0;
        this.flashAlpha = 0;
    }

    addShake(amount = 5) { this.shake = Math.min(13, this.shake + amount); }
    addCameraPunch(dx, dy, mag = 7) {
        this.punchX = Math.max(-15, Math.min(15, this.punchX + dx * mag));
        this.punchY = Math.max(-15, Math.min(15, this.punchY + dy * mag));
    }
    addChroma(amount = 4) { if (this.pixelMode) this.chroma = Math.min(9, this.chroma + amount); }
    addFlash(alpha = 0.2, rgb = "244, 243, 236") {
        this.flashAlpha = Math.min(0.4, this.flashAlpha + alpha);
        this.flashColor = rgb;
    }

    spawnParticles(x, y, color = "#f4f3ec", count = 10, speed = 165) {
        for (let i = 0; i < count; i++) {
            const a = Math.random() * Math.PI * 2;
            const s = (0.35 + Math.random() * 0.85) * speed;
            this.particles.push({
                x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
                size: 2.5 + Math.random() * 4.5,
                rot: Math.random() * Math.PI,
                vrot: (Math.random() - 0.5) * 10,
                color, outline: true,
                life: 0.24 + Math.random() * 0.26, maxLife: 0.5
            });
        }
    }

    spawnDirectionalBurst(x, y, dirX, dirY, color = "#e5c158", count = 8, speed = 195) {
        const baseA = Math.atan2(dirY, dirX);
        for (let i = 0; i < count; i++) {
            const a = baseA + (Math.random() - 0.5) * 1.45;
            const s = (0.45 + Math.random() * 0.85) * speed;
            this.particles.push({
                x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
                size: 3 + Math.random() * 4,
                rot: Math.random() * Math.PI,
                vrot: (Math.random() - 0.5) * 12,
                color, outline: true,
                life: 0.2 + Math.random() * 0.22, maxLife: 0.42
            });
        }
    }

    spawnShipPixelShard(x, y, vx = 0, vy = 0, big = false) {
        const sizes = big ? [5, 7, 10] : [3, 5, 7, 8];
        const size = sizes[(Math.random() * sizes.length) | 0];
        this.pixelShards.push({
            x: x + (Math.random() - 0.5) * 10,
            y: y + (Math.random() - 0.5) * 10,
            vx: vx + (Math.random() - 0.5) * 26,
            vy: vy + (Math.random() - 0.5) * 26,
            size,
            rot: Math.random() * Math.PI,
            vrot: (Math.random() - 0.5) * 4.2,
            fill: Math.random() < 0.35 ? "#d8d1bc" : "#f7f5ee",
            life: 0.32 + Math.random() * 0.22,
            maxLife: 0.54
        });
    }

    spawnTeleportOrb(x, y, kind, color, onArrive) {
        const a = Math.random() * Math.PI * 2;
        const pop = 140 + Math.random() * 120;
        this.teleportOrbs.push({
            x, y, vx: Math.cos(a) * pop, vy: Math.sin(a) * pop - 45,
            kind, color, age: 0, delay: 0.28 + Math.random() * 0.22,
            onArrive
        });
    }

    spawnRing(x, y, color = "#e5c158", maxR = 64) {
        this.rings.push({ x, y, color, r: 8, maxR, life: 0.3, maxLife: 0.3 });
    }

    spawnBeam(x1, y1, x2, y2, color = "#e5c158") {
        this.beams.push({ x1, y1, x2, y2, color, life: 0.22, maxLife: 0.22 });
    }

    spawnFloatText(x, y, text, color = "#f4f3ec", isCrit = false) {
        if (this.floatingTexts.length >= 8) this.floatingTexts.shift();
        this.floatingTexts.push({
            x, y, text, color, isCrit,
            life: isCrit ? 0.85 : 0.62,
            maxLife: isCrit ? 0.85 : 0.62
        });
    }

    updateFx(dt, ship = null) {
        this.shake = this.shake > 0.08 ? this.shake * Math.exp(-11 * dt) : 0;
        const pDecay = Math.exp(-16 * dt);
        this.punchX *= pDecay;
        this.punchY *= pDecay;
        if (Math.abs(this.punchX) < 0.05) this.punchX = 0;
        if (Math.abs(this.punchY) < 0.05) this.punchY = 0;

        this.chroma = this.chroma > 0.08 ? this.chroma * Math.exp(-12 * dt) : 0;
        this.flashAlpha = this.flashAlpha > 0.005 ? Math.max(0, this.flashAlpha - dt * 1.9) : 0;

        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx * dt; p.y += p.vy * dt;
            p.vx *= Math.pow(0.08, dt); p.vy *= Math.pow(0.08, dt);
            p.rot += p.vrot * dt;
            p.life -= dt;
            if (p.life <= 0) this.particles.splice(i, 1);
        }
        for (let i = this.pixelShards.length - 1; i >= 0; i--) {
            const s = this.pixelShards[i];
            s.x += s.vx * dt; s.y += s.vy * dt;
            s.vx *= Math.pow(0.18, dt); s.vy *= Math.pow(0.18, dt);
            s.rot += s.vrot * dt;
            s.life -= dt;
            if (s.life <= 0) this.pixelShards.splice(i, 1);
        }
        for (let i = this.rings.length - 1; i >= 0; i--) {
            this.rings[i].life -= dt;
            if (this.rings[i].life <= 0) this.rings.splice(i, 1);
        }
        for (let i = this.beams.length - 1; i >= 0; i--) {
            this.beams[i].life -= dt;
            if (this.beams[i].life <= 0) this.beams.splice(i, 1);
        }
        for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
            const ft = this.floatingTexts[i];
            ft.y -= (ft.isCrit ? 46 : 34) * dt;
            ft.life -= dt;
            if (ft.life <= 0) this.floatingTexts.splice(i, 1);
        }

        // Chest reward orbs burst out, pause briefly, then teleport/zip straight to the ship!
        for (let i = this.teleportOrbs.length - 1; i >= 0; i--) {
            const o = this.teleportOrbs[i];
            o.age += dt;
            if (o.age < o.delay) {
                o.x += o.vx * dt;
                o.y += o.vy * dt;
                o.vx *= Math.pow(0.06, dt);
                o.vy *= Math.pow(0.06, dt);
            } else if (ship) {
                const dx = ship.x - o.x, dy = ship.y - o.y;
                const d = Math.hypot(dx, dy);
                if (d < 22 || o.age > 2.2) {
                    this.spawnParticles(ship.x, ship.y, o.color, 5, 110);
                    o.onArrive?.();
                    this.teleportOrbs.splice(i, 1);
                    continue;
                }
                const spd = 680 + (o.age - o.delay) * 900;
                o.x += (dx / d) * spd * dt;
                o.y += (dy / d) * spd * dt;
            }
        }
    }

    render(state, nowSec) {
        const ctx = this.bctx;
        const {
            arenaW, arenaH, arenaMode, scrollCamera, cam, voxelMap,
            ship, stations, doors, roomProps = [], minigame = null, chest, pendingSpawns, enemies, bullets, targetEnemy
        } = state;

        ctx.imageSmoothingEnabled = false;
        ctx.fillStyle = "#050609";
        ctx.fillRect(0, 0, this.bw, this.bh);

        let viewScale = 1.05;
        let camX = 0, camY = 0;
        const offX = VIEW_W / 2;
        const offY = VIEW_H / 2;

        if (scrollCamera) {
            viewScale = 1.12;
            camX = cam.x;
            camY = cam.y;
        } else if (arenaMode === "invernadero") {
            const padX = 28, padTop = 58, padBottom = 64;
            viewScale = Math.min((VIEW_W - padX * 2) / (arenaW * 2), (VIEW_H - padTop - padBottom) / (arenaH * 2));
            camX = cam.x;
            camY = cam.y; // Smoothly pans upward at the north window to reveal the Moon & Earth!
        } else {
            const padX = 28, padTop = 58, padBottom = 64;
            viewScale = Math.min((VIEW_W - padX * 2) / (arenaW * 2), (VIEW_H - padTop - padBottom) / (arenaH * 2));
            camX = 0;
            camY = 0;
        }

        this.lastScale = viewScale;
        this.lastOffX = offX;
        this.lastOffY = offY;
        this.lastCamX = camX;
        this.lastCamY = camY;

        const bufRatio = this.bw / VIEW_W;
        const scale = viewScale * bufRatio;
        const shakeX = ((Math.random() - 0.5) * this.shake + this.punchX) * bufRatio;
        const shakeY = ((Math.random() - 0.5) * this.shake + this.punchY) * bufRatio;
        const originX = Math.round((offX - camX * viewScale) * bufRatio + shakeX);
        const originY = Math.round((offY - camY * viewScale) * bufRatio + shakeY);

        ctx.save();
        ctx.translate(originX, originY);
        ctx.scale(scale, scale);

        // === ARENA FLOOR ===
        if (arenaMode === "chess") {
            // FLOOR 1 OVERHAUL (100% FLAT 2D — ZERO 3D/RELIEF): Cream & Slate Marble Tiles + Veins + Gold Borders!
            const tileSz = 64;
            const startC = Math.floor(-arenaW / tileSz);
            const endC = Math.ceil(arenaW / tileSz);
            const startR = Math.floor(-arenaH / tileSz);
            const endR = Math.ceil(arenaH / tileSz);

            for (let r = startR; r <= endR; r++) {
                for (let c = startC; c <= endC; c++) {
                    const x0 = c * tileSz;
                    const y0 = r * tileSz;
                    const light = ((r + c) & 1) === 0;
                    const hash = Math.abs((c * 73 + r * 139) % 17);

                    // Base flat stone-grey (light) or deep slate (dark) tile for crisp contrast against white ship & cursor!
                    ctx.fillStyle = light
                        ? (hash % 3 === 0 ? "#666a75" : "#707480")
                        : (hash % 3 === 0 ? "#242834" : "#2c313f");
                    ctx.fillRect(x0, y0, tileSz, tileSz);

                    // Subtle flat 2D marble veins (pixel lines, zero extrusion)
                    ctx.fillStyle = light ? "#585c67" : "#3a4052";
                    if (hash < 6) {
                        ctx.fillRect(x0 + 8 + hash * 4, y0 + 12, 18, 2);
                        ctx.fillRect(x0 + 22 + hash * 3, y0 + 14, 14, 2);
                        ctx.fillRect(x0 + 32 + hash * 2, y0 + 16, 8, 2);
                    } else if (hash < 12) {
                        ctx.fillRect(x0 + 10, y0 + 36, 16, 2);
                        ctx.fillRect(x0 + 24, y0 + 34, 18, 2);
                        ctx.fillRect(x0 + 40, y0 + 32, 10, 2);
                    } else {
                        ctx.fillRect(x0 + 18, y0 + 22, 2, 14);
                        ctx.fillRect(x0 + 20, y0 + 34, 12, 2);
                    }

                    // Crisp flat inner border + delicate gold corner pip on light tiles
                    ctx.strokeStyle = light ? "rgba(216, 180, 88, 0.36)" : "rgba(216, 180, 88, 0.22)";
                    ctx.lineWidth = 1;
                    ctx.strokeRect(x0 + 0.5, y0 + 0.5, tileSz - 1, tileSz - 1);
                    if (light && hash % 4 === 0) {
                        ctx.fillStyle = "rgba(216, 180, 88, 0.45)";
                        ctx.fillRect(x0 + 3, y0 + 3, 3, 3);
                        ctx.fillRect(x0 + tileSz - 6, y0 + tileSz - 6, 3, 3);
                    }
                }
            }

            // Crisp flat gold perimeter frame around the chessboard arena
            ctx.strokeStyle = "#d8b458";
            ctx.lineWidth = 3;
            ctx.strokeRect(-arenaW + 12, -arenaH + 12, arenaW * 2 - 24, arenaH * 2 - 24);
            ctx.strokeStyle = "rgba(216, 180, 88, 0.42)";
            ctx.lineWidth = 1.5;
            ctx.strokeRect(-arenaW + 20, -arenaH + 20, arenaW * 2 - 40, arenaH * 2 - 40);
        } else if (arenaMode === "pasillo") {
            // Well-lit, cozy, narrower architectural Pasillo (illuminated like Refugio — NO ship flashlight!)
            ctx.fillStyle = "#1b1d26";
            ctx.fillRect(-arenaW, -arenaH, arenaW * 2, arenaH * 2);

            // Subtle architectural stone floor tiles
            const step = 44;
            ctx.strokeStyle = "rgba(220, 214, 194, 0.09)";
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            for (let x = -arenaW; x <= arenaW; x += step) { ctx.moveTo(x, -arenaH); ctx.lineTo(x, arenaH); }
            for (let y = -arenaH; y <= arenaH; y += step) { ctx.moveTo(-arenaW, y); ctx.lineTo(arenaW, y); }
            ctx.stroke();

            // Warm central woven corridor carpet runner with gold-ivory borders
            ctx.fillStyle = "#26252e";
            ctx.fillRect(-92, -arenaH + 10, 184, arenaH * 2 - 20);
            ctx.strokeStyle = "#d8b458";
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(-92, -arenaH + 10); ctx.lineTo(-92, arenaH - 10);
            ctx.moveTo(92, -arenaH + 10); ctx.lineTo(92, arenaH - 10);
            ctx.stroke();
            ctx.strokeStyle = "rgba(244, 242, 234, 0.22)";
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(-82, -arenaH + 10); ctx.lineTo(-82, arenaH - 10);
            ctx.moveTo(82, -arenaH + 10); ctx.lineTo(82, arenaH - 10);
            ctx.stroke();

            // Soft warm overhead sanctuary light pools so the Pasillo feels bright & inviting
            const pLights = [[0, -110], [0, 20], [-160, 12], [160, 12]];
            for (const [lx, ly] of pLights) {
                const pl = ctx.createRadialGradient(lx, ly, 12, lx, ly, 185);
                pl.addColorStop(0, "rgba(248, 242, 224, 0.14)");
                pl.addColorStop(1, "rgba(248, 242, 224, 0)");
                ctx.fillStyle = pl;
                ctx.beginPath(); ctx.arc(lx, ly, 185, 0, Math.PI * 2); ctx.fill();
            }

            // Cozy decorative side benches / light bollards along corridor walls
            ctx.fillStyle = "#2d2f3c";
            ctx.strokeStyle = "rgba(220, 214, 194, 0.38)";
            ctx.lineWidth = 1.6;
            for (const by of [-105, 105]) {
                ctx.fillRect(-arenaW + 24, by - 14, 18, 28);
                ctx.strokeRect(-arenaW + 24, by - 14, 18, 28);
                ctx.fillRect(arenaW - 42, by - 14, 18, 28);
                ctx.strokeRect(arenaW - 42, by - 14, 18, 28);
            }
        } else if (arenaMode === "invernadero") {
            // === LUNAR SPACE VISTA BEHIND THE CIRCULAR GLASS DOME ===
            this.drawLunarSpaceVista(ctx, arenaW, arenaH, nowSec);

            const domeCx = 70, domeCy = 0, domeR = 228;

            // Left Airlock Tunnel connecting back to the Refugio
            ctx.fillStyle = "#16171f";
            ctx.fillRect(-arenaW + 14, -56, (domeCx - domeR) - (-arenaW + 14) + 34, 112);
            ctx.strokeStyle = "#dcd6c2";
            ctx.lineWidth = 3;
            ctx.strokeRect(-arenaW + 14, -56, (domeCx - domeR) - (-arenaW + 14) + 34, 112);
            // Tunnel floor guide bars
            ctx.fillStyle = "rgba(220, 214, 194, 0.14)";
            for (let tx = -arenaW + 52; tx < domeCx - domeR + 12; tx += 36) {
                ctx.fillRect(tx, -46, 5, 92);
            }

            // Circular Glass Dome Floor (Stardew-style warm greenhouse planks + circular stone path)
            ctx.save();
            ctx.beginPath();
            ctx.arc(domeCx, domeCy, domeR, 0, Math.PI * 2);
            ctx.clip();

            ctx.fillStyle = "#171413";
            ctx.fillRect(domeCx - domeR, domeCy - domeR, domeR * 2, domeR * 2);
            ctx.strokeStyle = "rgba(220, 214, 194, 0.08)";
            ctx.lineWidth = 1.4;
            for (let y = -domeR; y <= domeR; y += 22) {
                ctx.beginPath(); ctx.moveTo(domeCx - domeR, y); ctx.lineTo(domeCx + domeR, y); ctx.stroke();
            }
            // Central stone cross walkway inside the circular dome
            ctx.fillStyle = "#232229";
            ctx.fillRect(domeCx - 38, -domeR, 76, domeR * 2);
            ctx.fillRect(domeCx - domeR, -38, domeR * 2, 76);
            // North panoramic viewing deck curve
            ctx.fillStyle = "rgba(156, 224, 245, 0.1)";
            ctx.beginPath();
            ctx.arc(domeCx, domeCy, domeR - 4, Math.PI * 1.18, Math.PI * 1.82);
            ctx.lineTo(domeCx, domeCy - 95);
            ctx.closePath();
            ctx.fill();

            // Radial glass-dome ceiling ribs
            ctx.strokeStyle = "rgba(180, 224, 240, 0.15)";
            ctx.lineWidth = 2.5;
            for (let k = 0; k < 8; k++) {
                const a = (Math.PI * 2 * k) / 8;
                ctx.beginPath();
                ctx.moveTo(domeCx + Math.cos(a) * 34, domeCy + Math.sin(a) * 34);
                ctx.lineTo(domeCx + Math.cos(a) * domeR, domeCy + Math.sin(a) * domeR);
                ctx.stroke();
            }
            ctx.restore();

            // Outer circular glass dome metallic rim
            ctx.strokeStyle = "#9ce6f2";
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(domeCx, domeCy, domeR, -Math.PI * 0.88, Math.PI * 0.88);
            ctx.stroke();
            ctx.strokeStyle = "#dcd6c2";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(domeCx, domeCy, domeR + 5, -Math.PI * 0.88, Math.PI * 0.88);
            ctx.stroke();
        } else if (arenaMode === "refugio") {
            // === LIVING HOME REFUGIO (WARM RUGS, CABLES, RUNWAY, DECOR) ===
            ctx.fillStyle = "#131317";
            ctx.fillRect(-arenaW, -arenaH, arenaW * 2, arenaH * 2);

            // Soft architectural floor tiles
            const step = 48;
            ctx.strokeStyle = "rgba(220,214,194,0.075)";
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            for (let x = -arenaW; x <= arenaW; x += step) { ctx.moveTo(x, -arenaH); ctx.lineTo(x, arenaH); }
            for (let y = -arenaH; y <= arenaH; y += step) { ctx.moveTo(-arenaW, y); ctx.lineTo(arenaW, y); }
            ctx.stroke();

            // Cozy woven NieR-beige center rug
            ctx.fillStyle = "#1d1c21";
            ctx.fillRect(-165, -75, 330, 195);
            ctx.strokeStyle = "rgba(220, 214, 194, 0.36)";
            ctx.lineWidth = 2.5;
            ctx.strokeRect(-165, -75, 330, 195);
            ctx.strokeStyle = "rgba(220, 214, 194, 0.16)";
            ctx.strokeRect(-153, -63, 306, 171);

            // Northern Airlock Runway leading to Búnker Hatch
            ctx.fillStyle = "#191920";
            ctx.fillRect(-92, -arenaH + 14, 184, 210);
            ctx.strokeStyle = "rgba(220, 214, 194, 0.28)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-92, -arenaH + 14); ctx.lineTo(-92, -75);
            ctx.moveTo(92, -arenaH + 14); ctx.lineTo(92, -75);
            ctx.stroke();
            // Runway guide LEDs
            for (let ly = -220; ly <= -100; ly += 36) {
                const glow = 0.45 + Math.sin(nowSec * 3 - ly * 0.04) * 0.35;
                ctx.fillStyle = `rgba(244, 242, 234, ${glow.toFixed(2)})`;
                ctx.fillRect(-84, ly, 6, 3);
                ctx.fillRect(78, ly, 6, 3);
            }

            // Floor power cables snaking from Saphyniel's giant wall screen right into the adjacent flower chute!
            ctx.strokeStyle = "#2b2c36";
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(-430, -155); ctx.lineTo(-495, -155); ctx.lineTo(-542, -110);
            ctx.moveTo(-450, -145); ctx.lineTo(-500, -90); ctx.lineTo(-542, -85);
            ctx.stroke();

            // Warm cozy alcove floor lamps & floating dust motes
            const homeLamps = [[-190, -90], [190, -90], [-190, 140], [190, 140]];
            for (const [lx, ly] of homeLamps) {
                const lg = ctx.createRadialGradient(lx, ly, 4, lx, ly, 92);
                lg.addColorStop(0, "rgba(244, 236, 210, 0.16)");
                lg.addColorStop(1, "rgba(244, 236, 210, 0)");
                ctx.fillStyle = lg;
                ctx.beginPath(); ctx.arc(lx, ly, 92, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = "#26252c";
                ctx.fillRect(lx - 5, ly - 5, 10, 10);
                ctx.fillStyle = "#f4ebd0";
                ctx.fillRect(lx - 3, ly - 3, 6, 6);
            }
            for (let m = 0; m < 18; m++) {
                const mx = ((Math.sin(m * 19.3 + nowSec * 0.18) * 0.5) * (arenaW * 1.6));
                const my = ((Math.cos(m * 11.7 + nowSec * 0.14) * 0.5) * (arenaH * 1.5));
                ctx.fillStyle = `rgba(244, 242, 234, ${(0.14 + Math.sin(nowSec * 2 + m) * 0.1).toFixed(2)})`;
                ctx.fillRect(mx, my, 2.5, 2.5);
            }
        } else if (arenaMode === "minigame") {
            // Block 4: NieR:Automata / Flappy-Dash Side-Scroll Hacking Tunnel (100% Flat 2D, Crisp & Bright!)
            ctx.fillStyle = "#141620";
            ctx.fillRect(-arenaW, -arenaH, arenaW * 2, arenaH * 2);

            const off = (minigame?.scrollOffset || 0) % 64;
            ctx.strokeStyle = "rgba(216, 180, 88, 0.14)";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            for (let x = -arenaW - off; x <= arenaW + 64; x += 64) {
                ctx.moveTo(x, -arenaH); ctx.lineTo(x, arenaH);
            }
            for (let y = -arenaH; y <= arenaH; y += 64) {
                ctx.moveTo(-arenaW, y); ctx.lineTo(arenaW, y);
            }
            ctx.stroke();

            // Horizontal high-speed lane guides
            ctx.fillStyle = "rgba(244, 242, 234, 0.08)";
            for (let k = 0; k < 6; k++) {
                const lx = (((-(minigame?.scrollOffset || 0) * 1.4) % (arenaW * 2)) + arenaW * 2 + k * 210) % (arenaW * 2) - arenaW;
                const ly = -arenaH + 56 + k * 95;
                ctx.fillRect(lx, ly, 46, 2);
            }

            // Scrolling Flappy-Dash Obstacle Pillars!
            if (minigame?.obstacles?.length) {
                for (const ob of minigame.obstacles) {
                    const x0 = ob.x - ob.w / 2;
                    const topH = (ob.gapY - ob.gapH / 2) - (-arenaH);
                    const botY = ob.gapY + ob.gapH / 2;
                    const botH = arenaH - botY;
                    if (!ob.brokenTop && topH > 4) {
                        ctx.fillStyle = "#2b2f3e";
                        ctx.fillRect(x0, -arenaH, ob.w, topH);
                        ctx.strokeStyle = "#d8b458";
                        ctx.lineWidth = 2.4;
                        ctx.strokeRect(x0, -arenaH, ob.w, topH);
                        ctx.fillStyle = "#e84858";
                        ctx.fillRect(x0 + 4, -arenaH + topH - 8, ob.w - 8, 6);
                    }
                    if (!ob.brokenBottom && botH > 4) {
                        ctx.fillStyle = "#2b2f3e";
                        ctx.fillRect(x0, botY, ob.w, botH);
                        ctx.strokeStyle = "#d8b458";
                        ctx.lineWidth = 2.4;
                        ctx.strokeRect(x0, botY, ob.w, botH);
                        ctx.fillStyle = "#e84858";
                        ctx.fillRect(x0 + 4, botY + 2, ob.w - 8, 6);
                    }
                }
            }
        } else {
            ctx.fillStyle = "#0b0c11";
            ctx.fillRect(-arenaW, -arenaH, arenaW * 2, arenaH * 2);
            const step = 50;
            ctx.strokeStyle = "rgba(218,212,187,0.065)";
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            for (let x = -arenaW; x <= arenaW; x += step) { ctx.moveTo(x, -arenaH); ctx.lineTo(x, arenaH); }
            for (let y = -arenaH; y <= arenaH; y += step) { ctx.moveTo(-arenaW, y); ctx.lineTo(arenaW, y); }
            ctx.stroke();
        }

        // === FLOOR INTERACTABLES: CONDUCTIVE PUDDLES & FLOOR TRAPS (FLAT 2D) ===
        if (roomProps.length) {
            this.drawFloorInteractables(ctx, roomProps, nowSec);
        }

        // Bright pure-white ship halo boost ONLY in dark combat rooms (NOT in lit Refugio/Pasillo/Invernadero!)
        if (arenaMode === "combat" || arenaMode === "chess") {
            const grad = ctx.createRadialGradient(ship.x, ship.y, 10, ship.x, ship.y, 138);
            grad.addColorStop(0, "rgba(255, 255, 255, 0.24)");
            grad.addColorStop(0.65, "rgba(255, 255, 255, 0.10)");
            grad.addColorStop(1, "rgba(255, 255, 255, 0)");
            ctx.fillStyle = grad;
            ctx.fillRect(-arenaW, -arenaH, arenaW * 2, arenaH * 2);
        }

        // === DESTRUCTIBLE PIXEL-GRID TERRAIN + SCORCHED PIXELS ===
        if (voxelMap) {
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(voxelMap.canvas, -arenaW, -arenaH, arenaW * 2, arenaH * 2);
        }

        // === CORNER SECURITY CAMERAS (SAPHYNIEL WATCHES IN REFUGIO & COMBAT ROOMS!) ===
        if (arenaMode === "refugio" || arenaMode === "combat" || arenaMode === "chess") {
            this.drawCornerCameras(ctx, ship, arenaW, arenaH, arenaMode, nowSec);
        }

        // === WALL-MOUNTED BUNKER LAMPS / FOCOS (BREAK WHEN WALL BREAKS!) ===
        if (voxelMap?.lamps?.length) {
            for (const l of voxelMap.lamps) {
                ctx.save();
                ctx.translate(l.x, l.y);
                const nx = l.nx || 0, ny = l.ny || 0;
                if (l.broken) {
                    // Shattered dark socket remains (extinguished!)
                    ctx.fillStyle = "#121319";
                    ctx.fillRect(-4, -4, 8, 8);
                    ctx.strokeStyle = "#3a3b45";
                    ctx.lineWidth = 1.4;
                    ctx.strokeRect(-4, -4, 8, 8);
                } else {
                    const flick = 0.88 + Math.sin(nowSec * 7 + l.flickerPhase) * 0.1;
                    const lg = ctx.createRadialGradient(0, 0, 2, 0, 0, 34 * flick);
                    lg.addColorStop(0, "rgba(255, 255, 255, 0.34)");
                    lg.addColorStop(1, "rgba(255, 255, 255, 0)");
                    ctx.fillStyle = lg;
                    ctx.beginPath(); ctx.arc(0, 0, 34 * flick, 0, Math.PI * 2); ctx.fill();

                    // Wall mounting bracket arm back into wall
                    ctx.fillStyle = "#2b2d3a";
                    ctx.fillRect(-nx * 5 - 3, -ny * 5 - 3, 6, 6);
                    // Crisp white wall lamp fixture
                    ctx.fillStyle = "#181922";
                    ctx.strokeStyle = "#08090c";
                    ctx.lineWidth = 1.8;
                    ctx.fillRect(-5, -5, 10, 10);
                    ctx.strokeRect(-5, -5, 10, 10);
                    ctx.fillStyle = "#ffffff";
                    ctx.fillRect(-3, -3, 6, 6);
                }
                ctx.restore();
            }
        }

        // === STATIONS & REPRESENTATIVE PASILLO PROPS (ZERO BAKED TEXT!) ===
        for (const st of stations) {
            this.drawStationProp(ctx, st, nowSec);
        }

        // === DOORS (DO NOT GLOW IN DARKNESS — UNLIT GEOMETRIC PORTALS) ===
        for (const d of doors) {
            ctx.save();
            ctx.translate(d.x, d.y);
            ctx.fillStyle = "#0a0b10";
            ctx.fillRect(-48, -12, 96, 24);
            ctx.fillStyle = d.color;
            ctx.fillRect(-48, -12, 96, 4);
            ctx.strokeStyle = d.color;
            ctx.lineWidth = 2.2;
            ctx.strokeRect(-48, -12, 96, 24);
            ctx.beginPath();
            ctx.moveTo(-8, 3); ctx.lineTo(0, -4); ctx.lineTo(8, 3);
            ctx.stroke();
            ctx.restore();
        }

        // === SECRET ALCOVE CACHE RELIQUARY (VISIBLE ONCE CRACKED WALL IS BROKEN!) ===
        if (voxelMap?.secretAlcove?.opened && !voxelMap.secretAlcove.claimed) {
            const alc = voxelMap.secretAlcove;
            const pulse = Math.sin(nowSec * 5) * 3;
            ctx.save();
            ctx.translate(alc.x, alc.y);
            ctx.strokeStyle = "#9ce6f2";
            ctx.lineWidth = 2;
            ctx.strokeRect(-14, -14 + pulse * 0.4, 28, 28);
            ctx.fillStyle = "#d8b458";
            ctx.fillRect(-8, -8 + pulse * 0.4, 16, 16);
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(-3, -3 + pulse * 0.4, 6, 6);
            ctx.restore();
        }

        // === REWARD CHEST (SPAWNS NEAR PLAYER ON ROOM CLEAR) ===
        if (chest) {
            this.drawRewardChest(ctx, chest.x, chest.y, chest.opened, chest.openAnim || 0, nowSec);
        }

        // === EXPLOSIVE BARRELS (FLAT 2D HAZARD DRUMS) ===
        if (roomProps.length) {
            this.drawExplosiveBarrels(ctx, roomProps, nowSec);
        }

        // === ENEMIES (ONLY VISIBLE IF ILLUMINATED & IN LINE OF SIGHT!) ===
        for (const e of enemies) {
            if (e.visibleInLight === false) continue;
            this.drawEnemy(ctx, e, nowSec);
        }

        // === AUTO-AIM LOCK-ON RETICLE ===
        if (targetEnemy && targetEnemy.visibleInLight !== false && arenaMode !== "refugio" && arenaMode !== "pasillo") {
            ctx.save();
            ctx.translate(targetEnemy.x, targetEnemy.y);
            ctx.rotate(nowSec * 1.9);
            const rr = targetEnemy.radius + 9;
            ctx.strokeStyle = "#e5c158";
            ctx.lineWidth = 2;
            ctx.strokeRect(-rr, -rr, rr * 2, rr * 2);
            ctx.restore();
        }

        // === 9S-STYLE TUMBLING SQUARE PIXEL TRAIL ===
        for (const s of this.pixelShards) {
            const t = Math.max(0, s.life / s.maxLife);
            const sz = s.size * (0.45 + t * 0.65);
            ctx.save();
            ctx.translate(s.x, s.y);
            ctx.rotate(s.rot);
            ctx.globalAlpha = Math.min(1, t * 1.25);
            ctx.fillStyle = "#181922";
            ctx.fillRect(-sz / 2 + 1.5, -sz / 2 + 1.5, sz, sz);
            ctx.fillStyle = s.fill;
            ctx.fillRect(-sz / 2, -sz / 2, sz, sz);
            ctx.strokeStyle = "#08090c";
            ctx.lineWidth = 1.6;
            ctx.strokeRect(-sz / 2, -sz / 2, sz, sz);
            ctx.restore();
        }

        // === SLEEK SMALLER + ELONGATED 9S SHIP ===
        this.draw9SShip(ctx, ship, nowSec);

        // === PARTICLES ===
        for (const p of this.particles) {
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
            if (p.outline) {
                ctx.strokeStyle = "#08090c";
                ctx.lineWidth = 1.2;
                ctx.strokeRect(-p.size / 2, -p.size / 2, p.size, p.size);
            }
            ctx.restore();
        }

        ctx.restore(); // End pre-darkness world pass

        // === DYNAMIC RAYCAST DARKNESS + INFINITE STRAIGHT-TRIANGLE FLASHLIGHT (COMBAT ONLY; PASILLOS & REFUGIO ARE LIT!) ===
        if (arenaMode === "combat" || arenaMode === "chess") {
            this.renderBrightWhiteLightPass(ctx, state, originX, originY, scale, nowSec);
            this.renderDarknessMask(state, originX, originY, scale, nowSec);
            ctx.drawImage(this.darkCanvas, 0, 0);
        }

        // === POST-DARKNESS PASS: TELEGRAPHS, BULLETS, BEAMS, RINGS & TELEPORT ORBS ===
        ctx.save();
        ctx.translate(originX, originY);
        ctx.scale(scale, scale);

        // Blinking enemy spawn warning telegraphs!
        for (const sp of pendingSpawns) {
            const p = 1 - sp.timer / sp.maxTimer;
            const blink = Math.floor(nowSec * 16) % 2 === 0;
            const rr = 22 - p * 10;
            ctx.save();
            ctx.translate(sp.x, sp.y);
            ctx.strokeStyle = blink ? "#ff3b4e" : "#e5c158";
            ctx.lineWidth = 2.2;
            ctx.strokeRect(-rr, -rr, rr * 2, rr * 2);
            ctx.beginPath();
            ctx.moveTo(-rr - 5, 0); ctx.lineTo(rr + 5, 0);
            ctx.moveTo(0, -rr - 5); ctx.lineTo(0, rr + 5);
            ctx.stroke();
            ctx.fillStyle = blink ? "rgba(255,59,78,0.28)" : "rgba(229,193,88,0.18)";
            ctx.fillRect(-rr, -rr, rr * 2, rr * 2);
            ctx.restore();
        }

        // Bullets ALWAYS visible even in darkness/behind walls (Heavy 2-DMG shots glow crimson-gold!)
        for (const b of bullets) {
            ctx.save();
            ctx.translate(b.x, b.y);
            ctx.rotate(nowSec * (b.heavy ? 4.5 : 6));
            const sz = b.radius * 1.85;
            if (!b.friendly) {
                ctx.fillStyle = b.heavy ? "rgba(255, 56, 76, 0.45)" : (b.big ? "rgba(229,193,88,0.3)" : "rgba(255,59,78,0.36)");
                ctx.beginPath();
                ctx.arc(0, 0, b.radius * (b.heavy ? 2.4 : 2.1), 0, Math.PI * 2);
                ctx.fill();
            }
            if (b.heavy) {
                // Distinct 2-DMG Heavy Shot: crimson diamond with gold border & white core
                ctx.fillStyle = "#ff2e44";
                ctx.fillRect(-sz / 2, -sz / 2, sz, sz);
                ctx.strokeStyle = "#f2cb63";
                ctx.lineWidth = 2.2;
                ctx.strokeRect(-sz / 2, -sz / 2, sz, sz);
                ctx.fillStyle = "#ffffff";
                ctx.fillRect(-2.5, -2.5, 5, 5);
            } else {
                ctx.fillStyle = b.friendly ? "#ffffff" : (b.big ? "#dcd5be" : "#ff3b4e");
                ctx.fillRect(-sz / 2, -sz / 2, sz, sz);
                ctx.strokeStyle = b.friendly ? "#08090c" : "#ffffff";
                ctx.lineWidth = 1.5;
                ctx.strokeRect(-sz / 2, -sz / 2, sz, sz);
            }
            ctx.restore();
        }

        // Teleporting reward orbs from Chest -> Ship
        for (const o of this.teleportOrbs) {
            ctx.save();
            ctx.translate(o.x, o.y);
            ctx.rotate(nowSec * 7);
            ctx.fillStyle = o.color;
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 1.6;
            ctx.fillRect(-5, -5, 10, 10);
            ctx.strokeRect(-5, -5, 10, 10);
            ctx.restore();
        }

        // Eerie blinking red REC dots of Saphyniel's 4 corner combat cameras piercing the darkness!
        if (arenaMode === "combat" || arenaMode === "chess") {
            const cPos = [
                [-arenaW + 46, -arenaH + 46], [arenaW - 46, -arenaH + 46],
                [-arenaW + 46, arenaH - 46],  [arenaW - 46, arenaH - 46]
            ];
            for (const [cx, cy] of cPos) {
                if (Math.floor(nowSec * 2.5 + cx) % 2 === 0) {
                    const ang = Math.atan2(ship.y - cy, ship.x - cx);
                    const lx = cx + Math.cos(ang) * 4;
                    const ly = cy + Math.sin(ang) * 4;
                    ctx.fillStyle = "rgba(255, 68, 85, 0.35)";
                    ctx.beginPath(); ctx.arc(lx, ly, 5.5, 0, Math.PI * 2); ctx.fill();
                    ctx.fillStyle = "#ff4455";
                    ctx.fillRect(lx - 1.5, ly - 1.5, 3, 3);
                }
            }
        }

        // Subtle 1-vertex directional chevron arrows around ship when <= 3 enemies remain (unaffected by darkness!)
        if ((arenaMode === "combat" || arenaMode === "chess") && enemies.length > 0 && enemies.length <= 3) {
            for (const e of enemies) {
                const dx = e.x - ship.x, dy = e.y - ship.y;
                const dist = Math.hypot(dx, dy);
                if (dist < 48) continue;
                const ang = Math.atan2(dy, dx);
                const ax = ship.x + Math.cos(ang) * 42;
                const ay = ship.y + Math.sin(ang) * 42;
                ctx.save();
                ctx.translate(ax, ay);
                ctx.rotate(ang);
                ctx.strokeStyle = "#08090c";
                ctx.lineWidth = 3.2;
                ctx.beginPath();
                ctx.moveTo(-4, -4.5); ctx.lineTo(4.5, 0); ctx.lineTo(-4, 4.5);
                ctx.stroke();
                ctx.strokeStyle = "#f4f2ea";
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                ctx.moveTo(-4, -4.5); ctx.lineTo(4.5, 0); ctx.lineTo(-4, 4.5);
                ctx.stroke();
                ctx.restore();
            }
        }

        // Railgun Beams & Rings
        for (const bm of this.beams) {
            const a = bm.life / bm.maxLife;
            ctx.save();
            ctx.globalAlpha = a;
            ctx.strokeStyle = bm.color;
            ctx.lineWidth = 14 * a + 3;
            ctx.beginPath(); ctx.moveTo(bm.x1, bm.y1); ctx.lineTo(bm.x2, bm.y2); ctx.stroke();
            ctx.strokeStyle = "#fff9e0";
            ctx.lineWidth = 5 * a;
            ctx.stroke();
            ctx.restore();
        }
        for (const rg of this.rings) {
            const p = 1 - rg.life / rg.maxLife;
            const rad = rg.r + p * rg.maxR;
            ctx.save();
            ctx.globalAlpha = 1 - p;
            ctx.strokeStyle = rg.color;
            ctx.lineWidth = 2.4;
            ctx.strokeRect(rg.x - rad, rg.y - rad, rad * 2, rad * 2);
            ctx.restore();
        }

        ctx.restore();

        // === BLIT PIXEL BUFFER TO 1280x720 MAIN CANVAS ===
        const mainCtx = this.ctx;
        mainCtx.imageSmoothingEnabled = false;
        mainCtx.fillStyle = "#050609";
        mainCtx.fillRect(0, 0, VIEW_W, VIEW_H);

        if (this.chroma > 0.35 && this.pixelMode) {
            const off = Math.round(this.chroma * 1.3);
            mainCtx.save();
            mainCtx.drawImage(this.bufCanvas, 0, 0, this.bw, this.bh, 0, 0, VIEW_W, VIEW_H);
            mainCtx.globalCompositeOperation = "lighter";
            mainCtx.globalAlpha = 0.24;
            mainCtx.drawImage(this.bufCanvas, 0, 0, this.bw, this.bh, off, 0, VIEW_W, VIEW_H);
            mainCtx.drawImage(this.bufCanvas, 0, 0, this.bw, this.bh, -off, 0, VIEW_W, VIEW_H);
            mainCtx.restore();
        } else {
            mainCtx.drawImage(this.bufCanvas, 0, 0, this.bw, this.bh, 0, 0, VIEW_W, VIEW_H);
        }

        if (this.flashAlpha > 0) {
            mainCtx.fillStyle = `rgba(${this.flashColor}, ${this.flashAlpha.toFixed(3)})`;
            mainCtx.fillRect(0, 0, VIEW_W, VIEW_H);
        }
    }

    // Fast raycast distance to nearest destructible voxel wall (updates live as you blast walls!)
    castRayDist(voxelMap, sx, sy, angle, maxDist) {
        if (!voxelMap) return maxDist;
        const dx = Math.cos(angle), dy = Math.sin(angle);
        const step = 9;
        for (let d = 12; d <= maxDist; d += step) {
            if (voxelMap.isSolidWorld(sx + dx * d, sy + dy * d)) return d + 6;
        }
        return maxDist;
    }

    // Helper: trace the infinite, narrow, straight-edged flashlight triangle (blocked cleanly by voxel walls!)
    traceFlashlightTriangle(ctx, voxelMap, shipX, shipY, aimAngle, halfSpread = 0.26, maxDist = 1900, raySteps = 44) {
        ctx.beginPath();
        ctx.moveTo(shipX, shipY);
        for (let i = 0; i <= raySteps; i++) {
            const a = aimAngle - halfSpread + (halfSpread * 2 * i) / raySteps;
            const d = this.castRayDist(voxelMap, shipX, shipY, a, maxDist);
            ctx.lineTo(shipX + Math.cos(a) * d, shipY + Math.sin(a) * d);
        }
        ctx.closePath();
    }

    // Helper: trace the ship's local radial halo (blocked cleanly by voxel walls!)
    traceShipHalo(ctx, voxelMap, shipX, shipY, haloR = 135, raySteps = 56) {
        ctx.beginPath();
        for (let i = 0; i <= raySteps; i++) {
            const a = (Math.PI * 2 * i) / raySteps;
            const d = this.castRayDist(voxelMap, shipX, shipY, a, haloR);
            const px = shipX + Math.cos(a) * d;
            const py = shipY + Math.sin(a) * d;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.closePath();
    }

    // Bright, crisp pure-white light illumination: local ship halo + INFINITE NARROW STRAIGHT TRIANGLE flashlight!
    renderBrightWhiteLightPass(ctx, state, originX, originY, scale, nowSec) {
        const { ship, voxelMap } = state;
        const aimAngle = ship.angle - Math.PI / 2;
        const haloR = 135;
        const halfSpread = 0.26;

        ctx.save();
        ctx.translate(originX, originY);
        ctx.scale(scale, scale);
        ctx.globalCompositeOperation = "lighter";

        // 1. Infinite narrow straight-edged triangle flashlight beam (uniform crisp white!)
        ctx.save();
        this.traceFlashlightTriangle(ctx, voxelMap, ship.x, ship.y, aimAngle, halfSpread, 1900, 44);
        ctx.fillStyle = "rgba(255, 255, 255, 0.20)";
        ctx.fill();
        ctx.restore();

        // 2. Local ship halo
        ctx.save();
        this.traceShipHalo(ctx, voxelMap, ship.x, ship.y, haloR, 48);
        ctx.clip();
        const haloW = ctx.createRadialGradient(ship.x, ship.y, 10, ship.x, ship.y, haloR);
        haloW.addColorStop(0, "rgba(255, 255, 255, 0.22)");
        haloW.addColorStop(0.75, "rgba(255, 255, 255, 0.11)");
        haloW.addColorStop(1, "rgba(255, 255, 255, 0)");
        ctx.fillStyle = haloW;
        ctx.beginPath(); ctx.arc(ship.x, ship.y, haloR, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        // 3. Small crisp white pools on the few remaining intact wall lamps
        if (voxelMap?.lamps?.length) {
            for (const l of voxelMap.lamps) {
                if (l.broken) continue;
                const r = l.radius * (0.94 + Math.sin(nowSec * 7 + l.flickerPhase) * 0.05);
                const lg = ctx.createRadialGradient(l.x, l.y, 6, l.x, l.y, r);
                lg.addColorStop(0, "rgba(255, 255, 255, 0.20)");
                lg.addColorStop(0.65, "rgba(255, 255, 255, 0.08)");
                lg.addColorStop(1, "rgba(255, 255, 255, 0)");
                ctx.fillStyle = lg;
                ctx.beginPath(); ctx.arc(l.x, l.y, r, 0, Math.PI * 2); ctx.fill();
            }
        }
        ctx.restore();
    }

    renderDarknessMask(state, originX, originY, scale, nowSec) {
        const dctx = this.dctx;
        const { ship, voxelMap, chest } = state;

        dctx.clearRect(0, 0, this.bw, this.bh);
        dctx.globalCompositeOperation = "source-over";
        dctx.fillStyle = "rgba(3, 4, 8, 0.90)";
        dctx.fillRect(0, 0, this.bw, this.bh);

        dctx.save();
        dctx.translate(originX, originY);
        dctx.scale(scale, scale);
        dctx.globalCompositeOperation = "destination-out";

        const aimAngle = ship.angle - Math.PI / 2;
        const haloR = 135;
        const halfSpread = 0.26;

        // 1A. INFINITE, NARROW, STRAIGHT-TRIANGLE FLASHLIGHT BEAM (100% pure clear cutout, NO curved end!)
        dctx.save();
        this.traceFlashlightTriangle(dctx, voxelMap, ship.x, ship.y, aimAngle, halfSpread, 1900, 48);
        dctx.fillStyle = "rgba(0, 0, 0, 1)";
        dctx.fill();
        dctx.restore();

        // 1B. Local radial halo around ship
        dctx.save();
        this.traceShipHalo(dctx, voxelMap, ship.x, ship.y, haloR, 56);
        dctx.clip();
        const halo = dctx.createRadialGradient(ship.x, ship.y, 16, ship.x, ship.y, haloR);
        halo.addColorStop(0, "rgba(0,0,0,1)");
        halo.addColorStop(0.78, "rgba(0,0,0,1)");
        halo.addColorStop(1, "rgba(0,0,0,0)");
        dctx.fillStyle = halo;
        dctx.beginPath(); dctx.arc(ship.x, ship.y, haloR, 0, Math.PI * 2); dctx.fill();
        dctx.restore();

        // 2. Reduced Wall-mounted Bunker Lamps (tighter radius, crisp white cutout while intact!)
        if (voxelMap?.lamps?.length) {
            for (const l of voxelMap.lamps) {
                if (l.broken) continue;
                const flick = 0.94 + Math.sin(nowSec * 7 + l.flickerPhase) * 0.05;
                const r = l.radius * flick;
                const lg = dctx.createRadialGradient(l.x, l.y, 8, l.x, l.y, r);
                lg.addColorStop(0, "rgba(0,0,0,1)");
                lg.addColorStop(0.68, "rgba(0,0,0,0.85)");
                lg.addColorStop(1, "rgba(0,0,0,0)");
                dctx.fillStyle = lg;
                dctx.beginPath(); dctx.arc(l.x, l.y, r, 0, Math.PI * 2); dctx.fill();
            }
        }

        // 3. Soft warm glow on Reward Chest (DOORS intentionally stay UNLIT!)
        if (chest) {
            const cg = dctx.createRadialGradient(chest.x, chest.y, 8, chest.x, chest.y, 92);
            cg.addColorStop(0, "rgba(0,0,0,0.88)");
            cg.addColorStop(1, "rgba(0,0,0,0)");
            dctx.fillStyle = cg;
            dctx.beginPath(); dctx.arc(chest.x, chest.y, 92, 0, Math.PI * 2); dctx.fill();
        }

        dctx.restore();
    }

    drawRewardChest(ctx, x, y, opened, openAnim, nowSec) {
        ctx.save();
        ctx.translate(x, y);
        const bob = opened ? 0 : Math.sin(nowSec * 4) * 2.5;
        ctx.fillStyle = "rgba(0,0,0,0.48)";
        ctx.fillRect(-20, 12, 40, 10);
        ctx.translate(0, bob);

        // Chest base
        ctx.fillStyle = "#26211a";
        ctx.strokeStyle = "#08090c";
        ctx.lineWidth = 2.4;
        ctx.fillRect(-18, -4, 36, 20);
        ctx.strokeRect(-18, -4, 36, 20);
        // Gold bands
        ctx.fillStyle = "#e5c158";
        ctx.fillRect(-18, -4, 36, 4);
        ctx.fillRect(-14, -4, 4, 20);
        ctx.fillRect(10, -4, 4, 20);

        // Chest lid (pops upward & reveals glow when opened!)
        if (opened) {
            ctx.fillStyle = "#ffe596";
            ctx.fillRect(-14, -8, 28, 6);
            ctx.fillStyle = "#3a3124";
            ctx.fillRect(-18, -18, 36, 10);
            ctx.strokeRect(-18, -18, 36, 10);
        } else {
            ctx.fillStyle = "#3b3225";
            ctx.fillRect(-18, -14, 36, 11);
            ctx.strokeRect(-18, -14, 36, 11);
            ctx.fillStyle = "#ffe596";
            ctx.fillRect(-4, -6, 8, 7);
            ctx.strokeRect(-4, -6, 8, 7);
        }
        ctx.restore();
    }

    drawStationProp(ctx, st, nowSec) {
        ctx.save();
        ctx.translate(st.x, st.y);
        const bob = Math.sin(nowSec * 3 + st.x * 0.02) * 2.5;
        const kind = st.propKind || "monolith";

        // Shadow
        ctx.fillStyle = "rgba(0,0,0,0.45)";
        ctx.fillRect(-20, 14, 40, 10);

        if (kind === "chest") {
            ctx.restore();
            this.drawRewardChest(ctx, st.x, st.y, Boolean(st.claimed), 1, nowSec);
            return;
        }

        if (kind === "vase") {
            // Crystal Flower Vase (Florero) with luminous petals!
            ctx.fillStyle = "#1d2530";
            ctx.strokeStyle = "#dad4bb";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-10, 14); ctx.lineTo(10, 14); ctx.lineTo(14, 2); ctx.lineTo(7, -8); ctx.lineTo(-7, -8); ctx.lineTo(-14, 2);
            ctx.closePath();
            ctx.fill(); ctx.stroke();
            if (!st.claimed) {
                ctx.translate(0, -14 + bob * 0.5);
                ctx.fillStyle = "#6ee7ff";
                for (let k = 0; k < 4; k++) {
                    ctx.save();
                    ctx.rotate(k * Math.PI / 2 + nowSec * 0.6);
                    ctx.fillRect(-3, -10, 6, 8);
                    ctx.restore();
                }
                ctx.fillStyle = "#ffffff";
                ctx.fillRect(-3, -3, 6, 6);
            }
            ctx.restore();
            return;
        }

        if (kind === "fountain") {
            // Luminous Blessing Fountain (Fuente)
            ctx.fillStyle = "#20222c";
            ctx.strokeStyle = "#dad4bb";
            ctx.lineWidth = 2.2;
            ctx.fillRect(-24, 0, 48, 16);
            ctx.strokeRect(-24, 0, 48, 16);
            ctx.fillStyle = st.claimed ? "#2d303d" : "#e5c158";
            ctx.fillRect(-20, 3, 40, 8);
            // Central spire + cascading shimmer
            ctx.fillStyle = "#dad4bb";
            ctx.fillRect(-6, -18, 12, 22);
            ctx.strokeRect(-6, -18, 12, 22);
            if (!st.claimed) {
                ctx.fillStyle = "#fff4bd";
                ctx.fillRect(-3, -24 + bob, 6, 8);
            }
            ctx.restore();
            return;
        }

        if (kind === "statue") {
            // Gift Relic Statue (Estatua)
            ctx.fillStyle = "#262834";
            ctx.strokeStyle = "#dad4bb";
            ctx.lineWidth = 2;
            ctx.fillRect(-16, 4, 32, 12);
            ctx.strokeRect(-16, 4, 32, 12);
            ctx.fillStyle = st.claimed ? "#343644" : "#e879f9";
            ctx.beginPath();
            ctx.moveTo(0, -24 + bob * 0.4); ctx.lineTo(13, 4); ctx.lineTo(-13, 4); ctx.closePath();
            ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#f4f3ec";
            ctx.beginPath(); ctx.arc(0, -10 + bob * 0.4, 5, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
            return;
        }

        if (kind === "shop") {
            // UNIDAD-M3R Robot Merchant behind a cozy brass-ivory stall!
            ctx.fillStyle = "#181a24";
            ctx.strokeStyle = "#d8b458";
            ctx.lineWidth = 2.2;
            ctx.fillRect(-28, 2, 56, 16);
            ctx.strokeRect(-28, 2, 56, 16);
            ctx.fillStyle = "#d8b458";
            ctx.fillRect(-28, 0, 56, 4);
            if (this.robotSprite.complete && this.robotSprite.naturalWidth > 0) {
                ctx.imageSmoothingEnabled = false;
                ctx.drawImage(this.robotSprite, -22, -38 + bob * 0.5, 44, 44);
            } else {
                ctx.fillStyle = "#f4f2ea";
                ctx.fillRect(-10, -24, 20, 22);
            }
            ctx.restore();
            return;
        }

        if (kind === "planter") {
            // Compact Stardew-style Lunar Greenhouse Soil Planter Bed
            const stage = st.stage || 0;
            const watered = Boolean(st.watered);
            ctx.fillStyle = "#3a2d24";
            ctx.strokeStyle = "#08090c";
            ctx.lineWidth = 2.2;
            ctx.fillRect(-28, -20, 56, 40);
            ctx.strokeRect(-28, -20, 56, 40);
            ctx.fillStyle = watered ? "#231915" : "#3a2b23";
            ctx.fillRect(-23, -15, 46, 30);
            ctx.fillStyle = watered ? "#18100d" : "#2c201a";
            ctx.fillRect(-19, -8, 38, 3.5);
            ctx.fillRect(-19, 4, 38, 3.5);

            if (stage === 1) {
                ctx.fillStyle = "#dcd6c2";
                ctx.fillRect(-11, -7, 4, 4); ctx.fillRect(7, -7, 4, 4); ctx.fillRect(-2, 5, 4, 4);
            } else if (stage === 2) {
                for (const [ox, oy] of [[-11, -3], [10, -3], [0, 7]]) {
                    ctx.fillStyle = "#5ea878";
                    ctx.fillRect(ox - 1.5, oy - 7, 3, 9);
                    ctx.fillStyle = "#98dbab";
                    ctx.fillRect(ox - 5, oy - 9, 4, 3.5);
                    ctx.fillRect(ox + 1, oy - 9, 4, 3.5);
                }
            } else if (stage >= 3) {
                for (const [ox, oy] of [[-11, -3], [10, -3], [0, 7]]) {
                    ctx.fillStyle = "#5ea878";
                    ctx.fillRect(ox - 1.5, oy - 7, 3, 9);
                    ctx.fillStyle = "#9ce6f2";
                    ctx.fillRect(ox - 4.5, oy - 12 + bob * 0.4, 9, 9);
                    ctx.fillStyle = "#ffffff";
                    ctx.fillRect(ox - 2, oy - 9.5 + bob * 0.4, 4, 4);
                }
            }
            ctx.restore();
            return;
        }

        if (kind === "stairs") {
            // Descending Architectural Stairs to the Búnker (NOT a portal!)
            ctx.fillStyle = "#090a0e";
            ctx.strokeStyle = "#dcd6c2";
            ctx.lineWidth = 2.4;
            ctx.fillRect(-66, -34, 132, 82);
            ctx.strokeRect(-66, -34, 132, 82);

            // Descending steps getting progressively darker into the deep Búnker
            const stepColors = ["#30313d", "#262732", "#1d1e28", "#15161e", "#0e0f15", "#08090c"];
            for (let i = 0; i < stepColors.length; i++) {
                const sy = 34 - i * 11;
                ctx.fillStyle = stepColors[i];
                ctx.fillRect(-58, sy, 116, 10);
                ctx.fillStyle = "rgba(220, 214, 194, 0.25)";
                ctx.fillRect(-58, sy + 8, 116, 2);
            }
            // Side steel handrails
            ctx.fillStyle = "#dcd6c2";
            ctx.fillRect(-66, -34, 6, 82);
            ctx.fillRect(60, -34, 6, 82);
            // Subtle downward chevron indicator
            const pulse = 0.55 + Math.sin(nowSec * 3.5) * 0.35;
            ctx.strokeStyle = `rgba(244, 242, 234, ${pulse.toFixed(2)})`;
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(-12, -14); ctx.lineTo(0, -24); ctx.lineTo(12, -14);
            ctx.stroke();
            ctx.restore();
            return;
        }

        if (kind === "flower_chute") {
            // Wall-mounted Flower Delivery Slot / Hatch (Escotilla/Rendija right below Saphy's TV!)
            ctx.fillStyle = "#1a1b24";
            ctx.strokeStyle = "#dcd6c2";
            ctx.lineWidth = 2.2;
            ctx.fillRect(-16, -34, 34, 68);
            ctx.strokeRect(-16, -34, 34, 68);
            // Recessed dark mail-chute slot with pale cyan flower glow inside
            ctx.fillStyle = "#07080c";
            ctx.fillRect(-8, -20, 18, 40);
            ctx.strokeStyle = "#9ce6f2";
            ctx.lineWidth = 1.6;
            ctx.strokeRect(-8, -20, 18, 40);
            // Glowing slot opening slit
            ctx.fillStyle = "rgba(156, 230, 242, 0.45)";
            ctx.fillRect(-4, -14, 8, 28);
            // Handle & status light
            ctx.fillStyle = "#9ce6f2";
            ctx.fillRect(11, -28, 4, 4);
            ctx.restore();
            return;
        }

        if (kind === "armory_door") {
            // Armored Wall Door to the Armería (mounted flush on right wall!)
            ctx.fillStyle = "#161720";
            ctx.strokeStyle = st.unlocked ? "#f4f2ea" : "#7c7e8c";
            ctx.lineWidth = 2.4;
            ctx.fillRect(-16, -36, 32, 72);
            ctx.strokeRect(-16, -36, 32, 72);
            ctx.fillStyle = st.unlocked ? "rgba(244, 242, 234, 0.16)" : "rgba(232, 72, 88, 0.14)";
            ctx.fillRect(-10, -28, 20, 56);
            // Door seam + lock LED
            ctx.strokeStyle = "#08090c";
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(10, 0); ctx.stroke();
            ctx.fillStyle = st.unlocked ? "#98dbab" : "#e84858";
            ctx.fillRect(-12, -32, 5, 5);
            ctx.restore();
            return;
        }

        if (kind === "greenhouse_door") {
            // Glass-paned Airlock Door to the Lunar Invernadero (flush on right wall!)
            ctx.fillStyle = "#121a1e";
            ctx.strokeStyle = "#9ce6f2";
            ctx.lineWidth = 2.4;
            ctx.fillRect(-16, -38, 32, 76);
            ctx.strokeRect(-16, -38, 32, 76);
            ctx.fillStyle = "rgba(156, 230, 242, 0.24)";
            ctx.fillRect(-10, -30, 20, 60);
            ctx.strokeStyle = "rgba(220, 214, 194, 0.45)";
            ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(10, 0); ctx.stroke();
            ctx.restore();
            return;
        }

        if (kind === "saphy") {
            // Animated Pixel-Art Saphy Chibi (breathing + cute periodic hops + natural blinking!)
            const breath = Math.sin(nowSec * 3.6);
            const hopCycle = nowSec % 2.8;
            let hopY = 0;
            let hopSquashX = 0;
            let hopSquashY = 0;
            if (hopCycle < 0.36) {
                const u = hopCycle / 0.36;
                hopY = Math.sin(u * Math.PI) * 8;
                hopSquashX = -Math.sin(u * Math.PI) * 0.05;
                hopSquashY = Math.sin(u * Math.PI) * 0.07;
            } else if (hopCycle < 0.5) {
                const u = (hopCycle - 0.36) / 0.14;
                hopSquashX = Math.sin(u * Math.PI) * 0.08;
                hopSquashY = -Math.sin(u * Math.PI) * 0.08;
            }

            const bCycle = nowSec % 3.5;
            const isBlinking = (bCycle > 3.22 && bCycle < 3.36) || (Math.floor(nowSec / 3.5) % 3 === 0 && bCycle > 2.94 && bCycle < 3.06);
            const sprite = (isBlinking && this.saphyBlink.complete && this.saphyBlink.naturalWidth > 0)
                ? this.saphyBlink
                : this.saphyIdle;

            const isGiantTv = st.id === "saphyniel"; // GIANT wall-mounted TV & Computer Console in Refugio!
            if (isGiantTv) {
                // Heavy outer computer/TV housing bolted against the upper-left wall
                ctx.fillStyle = "#181922";
                ctx.strokeStyle = "#dcd6c2";
                ctx.lineWidth = 3;
                ctx.fillRect(-118, -76, 236, 136);
                ctx.strokeRect(-118, -76, 236, 136);

                // Inner CRT screen glass
                ctx.fillStyle = "#090a0f";
                ctx.fillRect(-108, -66, 216, 114);
                ctx.strokeStyle = "rgba(220, 214, 194, 0.35)";
                ctx.lineWidth = 1.5;
                ctx.strokeRect(-108, -66, 216, 114);

                // Subtle glowing backdrop behind Saphy on screen
                const tvGlow = ctx.createRadialGradient(0, -10, 12, 0, -10, 95);
                tvGlow.addColorStop(0, "rgba(220, 214, 194, 0.15)");
                tvGlow.addColorStop(1, "rgba(9, 10, 15, 0)");
                ctx.fillStyle = tvGlow;
                ctx.fillRect(-106, -64, 212, 110);

                // Desk / Computer keyboard terminal directly beneath the giant TV
                ctx.fillStyle = "#22232e";
                ctx.strokeStyle = "#08090c";
                ctx.lineWidth = 2;
                ctx.fillRect(-94, 60, 188, 22);
                ctx.strokeRect(-94, 60, 188, 22);
                // Keyboard keys & indicator LEDs
                ctx.fillStyle = "#dcd6c2";
                ctx.fillRect(-72, 66, 92, 8);
                ctx.fillStyle = "#9ce6f2";
                ctx.fillRect(36, 66, 36, 8);
                // Top-right LIVE REC LED + subtle frequency wave on TV
                ctx.fillStyle = (Math.floor(nowSec * 3) % 2 === 0) ? "#e84858" : "#5e222a";
                ctx.fillRect(92, -58, 7, 7);
                ctx.strokeStyle = "rgba(156, 230, 242, 0.45)";
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                for (let wx = -96; wx <= -52; wx += 4) {
                    const wy = -46 + Math.sin(nowSec * 8 + wx * 0.25) * 5;
                    if (wx === -96) ctx.moveTo(wx, wy); else ctx.lineTo(wx, wy);
                }
                ctx.stroke();
            } else {
                const shScale = Math.max(0.65, 1 - hopY * 0.035);
                ctx.fillStyle = "rgba(0,0,0,0.48)";
                ctx.beginPath();
                ctx.ellipse(0, 22, 18 * shScale, 6.5 * shScale, 0, 0, Math.PI * 2);
                ctx.fill();
            }

            if (sprite && sprite.complete && sprite.naturalWidth > 0) {
                const drawH = isGiantTv ? 104 : 62;
                const drawW = drawH * (sprite.naturalWidth / sprite.naturalHeight);
                const sx = 1 - breath * 0.025 + hopSquashX;
                const sy = 1 + breath * 0.035 + hopSquashY;

                ctx.save();
                ctx.imageSmoothingEnabled = false;
                const feetY = isGiantTv ? 45 : 22 - hopY;
                ctx.translate(0, feetY);
                ctx.scale(sx, sy);
                ctx.drawImage(sprite, -drawW / 2, -drawH, drawW, drawH);
                ctx.restore();

                if (isGiantTv) {
                    // Crisp CRT scanlines over the giant TV screen
                    ctx.fillStyle = "rgba(0, 0, 0, 0.16)";
                    for (let sy2 = -64; sy2 < 46; sy2 += 4) ctx.fillRect(-106, sy2, 212, 1.5);
                }
            } else {
                ctx.strokeStyle = st.color;
                ctx.lineWidth = 2;
                ctx.beginPath(); ctx.ellipse(0, -20 + bob, 14, 4.5, 0, 0, Math.PI * 2); ctx.stroke();
                ctx.fillStyle = "#151620";
                ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            }
            ctx.restore();
            return;
        }

        // Default Portal / Monolith
        ctx.strokeStyle = st.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -28); ctx.lineTo(28, 0); ctx.lineTo(0, 28); ctx.lineTo(-28, 0); ctx.closePath();
        ctx.stroke();
        ctx.translate(0, bob);
        this.drawLowPolyCube(ctx, 0, 0, 22, st.color, "#0e0f15", "#08090c");
        ctx.restore();
    }

    // 4 Corner Security Cameras bolted into Refugio AND Combat Room corners (Saphyniel is always watching!)
    drawCornerCameras(ctx, ship, arenaW, arenaH, arenaMode, nowSec) {
        const cams = arenaMode === "refugio"
            ? [[-516, -256], [516, -256], [-516, 256], [516, 256]]
            : [
                [-arenaW + 46, -arenaH + 46], [arenaW - 46, -arenaH + 46],
                [-arenaW + 46, arenaH - 46],  [arenaW - 46, arenaH - 46]
            ];
        const isCombat = arenaMode === "combat" || arenaMode === "chess";
        for (const [cx, cy] of cams) {
            const ang = Math.atan2(ship.y - cy, ship.x - cx);
            ctx.save();
            ctx.translate(cx, cy);
            // Corner mount bracket
            ctx.fillStyle = "#1a1b24";
            ctx.fillRect(-10, -10, 20, 20);
            ctx.strokeStyle = "rgba(220, 214, 194, 0.35)";
            ctx.lineWidth = 1.2;
            ctx.strokeRect(-10, -10, 20, 20);
            // Subtle sensor cone pointing at pilot
            ctx.save();
            ctx.rotate(ang);
            ctx.fillStyle = isCombat ? "rgba(232, 72, 88, 0.045)" : "rgba(232, 72, 88, 0.055)";
            ctx.beginPath();
            ctx.moveTo(8, 0);
            ctx.lineTo(isCombat ? 155 : 135, -32);
            ctx.lineTo(isCombat ? 155 : 135, 32);
            ctx.closePath();
            ctx.fill();
            // Camera body
            ctx.fillStyle = "#262834";
            ctx.strokeStyle = "#dcd6c2";
            ctx.lineWidth = 1.6;
            ctx.fillRect(-8, -6, 18, 12);
            ctx.strokeRect(-8, -6, 18, 12);
            // Lens & blinking red REC dot
            ctx.fillStyle = "#08090c";
            ctx.fillRect(8, -4, 4, 8);
            if (Math.floor(nowSec * 2.5 + cx) % 2 === 0) {
                ctx.fillStyle = "#ff4455";
                ctx.fillRect(3, -3, 3, 3);
            }
            ctx.restore();
            ctx.restore();
        }
    }

    // Full Lunar Surface Ground all around the Circular Invernadero + Cosmic Sky & Earth above horizon!
    drawLunarSpaceVista(ctx, arenaW, arenaH, nowSec) {
        const topY = -arenaH - 440;
        const leftX = -arenaW - 260;
        const fullW = (arenaW + 260) * 2;
        const fullH = (arenaH + 260) - topY;

        // 1. Deep space sky in upper hemisphere
        ctx.fillStyle = "#040509";
        ctx.fillRect(leftX, topY, fullW, 470);

        // Twinkling pixel stars above the lunar horizon
        for (let i = 0; i < 105; i++) {
            const sx = leftX + 20 + ((i * 197) % (fullW - 40));
            const sy = topY + 14 + ((i * 89) % 345);
            const tw = 0.35 + 0.65 * Math.abs(Math.sin(nowSec * (1.2 + (i % 5) * 0.45) + i * 2.1));
            const sz = (i % 7 === 0) ? 3 : 2;
            ctx.fillStyle = i % 9 === 0 ? `rgba(186, 224, 255, ${tw.toFixed(2)})` : `rgba(244, 242, 234, ${tw.toFixed(2)})`;
            ctx.fillRect(sx, sy, sz, sz);
        }

        // Planet Earth hanging serenely in the lunar sky!
        const ex = 215, ey = -arenaH - 215, er = 56;
        const glow = ctx.createRadialGradient(ex, ey, er * 0.7, ex, ey, er * 1.9);
        glow.addColorStop(0, "rgba(120, 192, 255, 0.36)");
        glow.addColorStop(1, "rgba(120, 192, 255, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(ex, ey, er * 1.9, 0, Math.PI * 2); ctx.fill();

        ctx.save();
        ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.clip();
        ctx.fillStyle = "#2b6ca3";
        ctx.fillRect(ex - er, ey - er, er * 2, er * 2);
        ctx.fillStyle = "#6ca882";
        ctx.fillRect(ex - 36, ey - 28, 28, 22);
        ctx.fillRect(ex - 20, ey - 10, 22, 28);
        ctx.fillRect(ex + 10, ey - 32, 30, 18);
        ctx.fillRect(ex + 14, ey + 6, 24, 20);
        const drift = Math.sin(nowSec * 0.25) * 6;
        ctx.fillStyle = "rgba(244, 246, 252, 0.72)";
        ctx.fillRect(ex - 44 + drift, ey - 18, 36, 6);
        ctx.fillRect(ex - 8 - drift * 0.7, ey + 2, 42, 5);
        ctx.fillRect(ex - 26 + drift * 0.5, ey + 22, 32, 5);
        ctx.fillStyle = "rgba(4, 6, 14, 0.42)";
        ctx.beginPath(); ctx.arc(ex + 22, ey + 14, er * 1.05, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        ctx.strokeStyle = "rgba(186, 228, 255, 0.55)";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.stroke();

        // 2. FULL LUNAR REGOLITH SURFACE covering the entire ground around & beneath the Invernadero dome!
        ctx.fillStyle = "#52515a";
        ctx.beginPath();
        ctx.moveTo(leftX, -arenaH - 12);
        ctx.quadraticCurveTo(0, -arenaH - 132, leftX + fullW, -arenaH - 12);
        ctx.lineTo(leftX + fullW, arenaH + 260);
        ctx.lineTo(leftX, arenaH + 260);
        ctx.closePath();
        ctx.fill();

        // Subtle pixel-art lunar dust texture & rock patches across the entire surrounding Moon ground
        for (let i = 0; i < 65; i++) {
            const rx = leftX + 30 + ((i * 233) % (fullW - 60));
            const ry = -arenaH - 40 + ((i * 131) % (arenaH * 2 + 240));
            ctx.fillStyle = (i % 2 === 0) ? "#44434c" : "#64636e";
            ctx.fillRect(rx, ry, 10 + (i % 4) * 5, 4 + (i % 3) * 3);
        }

        // Lit top lunar horizon ridge
        ctx.strokeStyle = "#cbc8bf";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(leftX, -arenaH - 12);
        ctx.quadraticCurveTo(0, -arenaH - 132, leftX + fullW, -arenaH - 12);
        ctx.stroke();

        // Lunar craters scattered across the horizon AND around the dome perimeter
        const craters = [
            [-290, -arenaH - 22, 24, 9], [-120, -arenaH - 44, 34, 12], [95, -arenaH - 36, 28, 10],
            [275, -arenaH - 18, 20, 8], [-15, -arenaH - 18, 18, 6],
            [-360, -140, 26, 11], [-310, 145, 32, 13], [385, -135, 28, 11],
            [390, 155, 34, 13], [-195, 205, 24, 9], [280, 225, 22, 9]
        ];
        for (const [cx, cy, rw, rh] of craters) {
            ctx.fillStyle = "#3b3a42";
            ctx.beginPath(); ctx.ellipse(cx, cy, rw, rh, 0, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = "#8a8890";
            ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.ellipse(cx, cy + 1, rw, rh, 0, Math.PI, Math.PI * 2); ctx.stroke();
        }
    }

    // Sleek elongated 9S low-poly ship (NieR:Automata white / bone-ivory / beige facets + black core)
    draw9SShip(ctx, ship, nowSec) {
        ctx.save();
        ctx.translate(ship.x, ship.y);

        if (ship.shieldTimer > 0) {
            ctx.save();
            ctx.rotate(nowSec * 2.5);
            ctx.strokeStyle = "#f4f2ea";
            ctx.fillStyle = "rgba(232, 227, 210, 0.16)";
            ctx.lineWidth = 2.4;
            ctx.fillRect(-24, -24, 48, 48);
            ctx.strokeRect(-24, -24, 48, 48);
            ctx.restore();
        }

        ctx.fillStyle = "rgba(0,0,0,0.42)";
        ctx.beginPath();
        ctx.ellipse(0, 13, 12, 5.5, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.rotate(ship.angle);
        ctx.scale(ship.scaleX || 1, ship.scaleY || 1);

        const hitBlink = ship.hitFlash > 0;
        const iBlink = ship.iFrames > 0 && Math.floor(nowSec * 18) % 2 === 0;
        const cTop   = hitBlink ? "#ff3b4e" : (iBlink ? "#ffffff" : "#fbfaf5");
        const cLeft  = hitBlink ? "#ff3b4e" : (iBlink ? "#f4f2ea" : "#e3decb");
        const cRight = hitBlink ? "#c92032" : (iBlink ? "#dcd6c2" : "#b8b099");

        // Slightly smaller yet sleekly elongated 9S arrowhead/kite hull
        const tip = [0, -23];
        const leftWing = [-11.5, 4.5];
        const rightWing = [11.5, 4.5];
        const tail = [0, 16.5];
        const core = [0, 3];

        ctx.fillStyle = "#16171f";
        ctx.beginPath();
        ctx.moveTo(tip[0] + 1.5, tip[1] + 2.5);
        ctx.lineTo(rightWing[0] + 1.5, rightWing[1] + 2.5);
        ctx.lineTo(tail[0] + 1.5, tail[1] + 2.5);
        ctx.lineTo(leftWing[0] + 1.5, leftWing[1] + 2.5);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = cTop;
        ctx.beginPath(); ctx.moveTo(tip[0], tip[1]); ctx.lineTo(leftWing[0], leftWing[1]); ctx.lineTo(core[0], core[1]); ctx.closePath(); ctx.fill();
        ctx.fillStyle = cLeft;
        ctx.beginPath(); ctx.moveTo(tip[0], tip[1]); ctx.lineTo(rightWing[0], rightWing[1]); ctx.lineTo(core[0], core[1]); ctx.closePath(); ctx.fill();
        ctx.fillStyle = cLeft;
        ctx.beginPath(); ctx.moveTo(leftWing[0], leftWing[1]); ctx.lineTo(tail[0], tail[1]); ctx.lineTo(core[0], core[1]); ctx.closePath(); ctx.fill();
        ctx.fillStyle = cRight;
        ctx.beginPath(); ctx.moveTo(rightWing[0], rightWing[1]); ctx.lineTo(tail[0], tail[1]); ctx.lineTo(core[0], core[1]); ctx.closePath(); ctx.fill();

        ctx.strokeStyle = "#08090c";
        ctx.lineWidth = 2;
        ctx.lineJoin = "miter";
        ctx.beginPath();
        ctx.moveTo(tip[0], tip[1]); ctx.lineTo(rightWing[0], rightWing[1]); ctx.lineTo(tail[0], tail[1]); ctx.lineTo(leftWing[0], leftWing[1]);
        ctx.closePath();
        ctx.stroke();

        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(leftWing[0], leftWing[1]); ctx.lineTo(core[0], core[1]);
        ctx.moveTo(rightWing[0], rightWing[1]); ctx.lineTo(core[0], core[1]);
        ctx.moveTo(tail[0], tail[1]); ctx.lineTo(core[0], core[1]);
        ctx.stroke();

        ctx.fillStyle = "#08090c";
        ctx.beginPath();
        ctx.arc(core[0], core[1], 3.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    drawLowPolyCube(ctx, x, y, sz, topCol, sideCol, strokeCol) {
        const h = sz / 2;
        ctx.fillStyle = sideCol;
        ctx.fillRect(x - h, y - h + 5, sz, sz);
        ctx.fillStyle = topCol;
        ctx.fillRect(x - h, y - h, sz, sz);
        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = 2;
        ctx.strokeRect(x - h, y - h, sz, sz);
        ctx.fillStyle = "rgba(255,255,255,0.22)";
        ctx.beginPath();
        ctx.moveTo(x - h + 2, y - h + 2);
        ctx.lineTo(x + h - 2, y - h + 2);
        ctx.lineTo(x - h + 2, y + h - 2);
        ctx.closePath();
        ctx.fill();
    }

    // === INTERACTIVE FLOOR ELEMENTS (CONDUCTIVE PUDDLES & FLOOR TRAPS — FLAT 2D) ===
    drawFloorInteractables(ctx, roomProps, nowSec) {
        for (const p of roomProps) {
            if (p.kind === "puddle") {
                const elec = p.electrifiedTimer > 0;
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.fillStyle = elec ? "rgba(72, 218, 255, 0.56)" : "rgba(52, 122, 162, 0.48)";
                ctx.beginPath();
                ctx.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = elec ? "#ffffff" : "rgba(136, 212, 245, 0.72)";
                ctx.lineWidth = elec ? 2.4 : 1.6;
                ctx.stroke();

                // Crisp flat shimmer lines
                const sh = Math.sin(nowSec * 3 + p.x * 0.03) * 6;
                ctx.fillStyle = elec ? "#ffffff" : "rgba(190, 238, 255, 0.55)";
                ctx.fillRect(-p.rx * 0.45 + sh, -p.ry * 0.35, 16, 2);
                ctx.fillRect(p.rx * 0.1 - sh, p.ry * 0.22, 14, 2);

                if (elec) {
                    // Crackling 2D cyan electric arcs across the electrified puddle!
                    ctx.strokeStyle = (Math.floor(nowSec * 22) % 2 === 0) ? "#ffffff" : "#7ef0ff";
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.moveTo(-p.rx * 0.65, 0);
                    ctx.lineTo(-p.rx * 0.2, (Math.sin(nowSec * 40) * 10));
                    ctx.lineTo(p.rx * 0.2, -(Math.cos(nowSec * 36) * 10));
                    ctx.lineTo(p.rx * 0.65, 2);
                    ctx.stroke();
                }
                ctx.restore();
            } else if (p.kind === "trap") {
                const r = p.radius;
                ctx.save();
                ctx.translate(p.x, p.y);
                // Flat recessed mechanical trap plate
                ctx.fillStyle = p.state === "active" ? "#42161e" : "#222530";
                ctx.fillRect(-r, -r, r * 2, r * 2);
                ctx.strokeStyle = p.state === "active"
                    ? "#ff3b4e"
                    : (p.state === "arming"
                        ? ((Math.floor(nowSec * 18) % 2 === 0) ? "#f2cb63" : "#ff4455")
                        : "#d8b458");
                ctx.lineWidth = p.state === "idle" ? 1.8 : 2.6;
                ctx.strokeRect(-r, -r, r * 2, r * 2);

                // Inner vent holes
                ctx.fillStyle = "#0a0b10";
                for (const [sx, sy] of [[-12, -12], [12, -12], [-12, 12], [12, 12], [0, 0]]) {
                    ctx.fillRect(sx - 3, sy - 3, 6, 6);
                }

                if (p.state === "arming") {
                    ctx.fillStyle = "rgba(242, 203, 99, 0.32)";
                    ctx.fillRect(-r + 3, -r + 3, r * 2 - 6, r * 2 - 6);
                } else if (p.state === "active") {
                    // Sharp flat 2D crimson-white spikes!
                    for (const [sx, sy] of [[-12, -12], [12, -12], [-12, 12], [12, 12], [0, 0]]) {
                        ctx.fillStyle = "#ff3b4e";
                        ctx.beginPath();
                        ctx.moveTo(sx, sy - 9); ctx.lineTo(sx + 6, sy + 5); ctx.lineTo(sx - 6, sy + 5);
                        ctx.closePath(); ctx.fill();
                        ctx.fillStyle = "#ffffff";
                        ctx.fillRect(sx - 1.5, sy - 5, 3, 5);
                    }
                }
                ctx.restore();
            }
        }
    }

    drawExplosiveBarrels(ctx, roomProps, nowSec) {
        for (const p of roomProps) {
            if (p.kind !== "barrel" || p.exploded) continue;
            const blink = p.hitFlash > 0 || (p.fuseTimer > 0 && Math.floor(nowSec * 24) % 2 === 0);
            ctx.save();
            ctx.translate(p.x, p.y);
            // Flat 2D crisp hazard barrel (octagon/drum)
            ctx.fillStyle = blink ? "#ffffff" : "#c9383e";
            ctx.strokeStyle = "#08090c";
            ctx.lineWidth = 2.2;
            ctx.fillRect(-12, -14, 24, 28);
            ctx.strokeRect(-12, -14, 24, 28);
            // Gold/ivory hazard stripe bands
            ctx.fillStyle = blink ? "#ff9b42" : "#f2cb63";
            ctx.fillRect(-11, -5, 22, 10);
            ctx.fillStyle = "#08090c";
            ctx.fillRect(-5, -3, 10, 6);
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(-2, -1.5, 4, 3);
            ctx.restore();
        }
    }

    // Crisp 100% Flat-2D Enemies (Floor 1 Chess Bestiary + Bunker Entities + Telegraphs!)
    drawEnemy(ctx, e, nowSec) {
        // Pre-body ground telegraphs (Pawn charge aim line / Knight landing target / Rook 2-DMG warning!)
        if (e.kind === "chess_pawn" && e.telegraph > 0) {
            ctx.save();
            ctx.strokeStyle = (Math.floor(nowSec * 20) % 2 === 0) ? "#ff3b4e" : "#f2cb63";
            ctx.lineWidth = 2;
            ctx.setLineDash([6, 5]);
            ctx.beginPath();
            ctx.moveTo(e.x, e.y);
            ctx.lineTo(e.x + e.chargeDx * 185, e.y + e.chargeDy * 185);
            ctx.stroke();
            ctx.restore();
        }
        if (e.kind === "chess_knight" && e.jumpTimer > 0) {
            // Crisp ground shadow + 2-DMG slam landing ring at (landX, landY)!
            ctx.save();
            ctx.translate(e.landX, e.landY);
            const pulse = 0.7 + Math.sin(nowSec * 22) * 0.3;
            ctx.strokeStyle = `rgba(255, 59, 78, ${pulse.toFixed(2)})`;
            ctx.fillStyle = "rgba(255, 59, 78, 0.16)";
            ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.arc(0, 0, 50, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.strokeStyle = "#f2cb63";
            ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.stroke();
            ctx.restore();
        }
        if ((e.kind === "chess_rook" || e.kind === "chess_miniboss") && e.heavyWindup > 0) {
            ctx.save();
            ctx.translate(e.x, e.y);
            const blink = Math.floor(nowSec * 22) % 2 === 0;
            ctx.strokeStyle = blink ? "#ff2e44" : "#f2cb63";
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(-58, 0); ctx.lineTo(58, 0);
            ctx.moveTo(0, -58); ctx.lineTo(0, 58);
            ctx.stroke();
            ctx.beginPath(); ctx.arc(0, 0, e.radius + 10, 0, Math.PI * 2); ctx.stroke();
            ctx.restore();
        }

        ctx.save();
        ctx.translate(e.x, e.y - (e.jumpOffset || 0));
        ctx.scale((e.squashX || 1) * 1.18, (e.squashY || 1) * 1.18);
        const flash = e.hitFlash > 0;

        if (e.kind === "chess_pawn") {
            // Flat-2D Peón de Asalto (fast melee charger — cream/crimson with gold collar)
            ctx.fillStyle = flash ? "#ffffff" : (e.dashTimer > 0 ? "#ff3b4e" : "#f4eedc");
            ctx.strokeStyle = "#08090c";
            ctx.lineWidth = 2.2;
            // Base & body
            ctx.beginPath();
            ctx.moveTo(-12, 13); ctx.lineTo(12, 13); ctx.lineTo(8, -2); ctx.lineTo(-8, -2);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            // Gold collar
            ctx.fillStyle = "#d8b458";
            ctx.fillRect(-9, -4, 18, 4);
            ctx.strokeRect(-9, -4, 18, 4);
            // Round Pawn head + crimson visor
            ctx.fillStyle = flash ? "#ffffff" : "#f4eedc";
            ctx.beginPath(); ctx.arc(0, -11, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#ff3b4e";
            ctx.fillRect(-3.5, -12.5, 7, 3);
        } else if (e.kind === "chess_bishop") {
            // Flat-2D Alfil de Fase (diagonal shooter — slate/ivory mitre + cyan-gold trim)
            ctx.fillStyle = flash ? "#ffffff" : "#2d3345";
            ctx.strokeStyle = "#d8b458";
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(-12, 15); ctx.lineTo(12, 15); ctx.lineTo(9, -3); ctx.lineTo(0, -18); ctx.lineTo(-9, -3);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            // Mitre diagonal slash & finial
            ctx.strokeStyle = "#f4eedc";
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(-4, -9); ctx.lineTo(5, -2); ctx.stroke();
            ctx.fillStyle = "#9ce6f2";
            ctx.fillRect(-3, -22, 6, 5);
            ctx.fillStyle = "#ff3b4e";
            ctx.fillRect(-3, 2, 6, 6);
        } else if (e.kind === "chess_rook") {
            // Flat-2D Torre Blindada (armored orthogonal heavy 2-DMG shooter!)
            ctx.fillStyle = flash ? "#ffffff" : "#ede6d3";
            ctx.strokeStyle = "#08090c";
            ctx.lineWidth = 2.4;
            ctx.fillRect(-15, -10, 30, 26); ctx.strokeRect(-15, -10, 30, 26);
            // 3 flat battlements
            ctx.fillStyle = flash ? "#ffffff" : "#d8b458";
            ctx.fillRect(-15, -18, 8, 8); ctx.strokeRect(-15, -18, 8, 8);
            ctx.fillRect(-4, -18, 8, 8);  ctx.strokeRect(-4, -18, 8, 8);
            ctx.fillRect(7, -18, 8, 8);   ctx.strokeRect(7, -18, 8, 8);
            // Armored core slit
            ctx.fillStyle = e.heavyWindup > 0 ? "#ff2e44" : "#2b2f3d";
            ctx.fillRect(-7, -2, 14, 10);
            ctx.fillStyle = "#ff3b4e";
            ctx.fillRect(-3, 0, 6, 6);
        } else if (e.kind === "chess_knight") {
            // Flat-2D Caballo Saltador (leaping L-arc 2-DMG stomper!)
            ctx.fillStyle = flash ? "#ffffff" : "#e9e2ce";
            ctx.strokeStyle = "#08090c";
            ctx.lineWidth = 2.3;
            ctx.beginPath();
            ctx.moveTo(-13, 15); ctx.lineTo(13, 15); ctx.lineTo(10, -2);
            ctx.lineTo(16, -9); ctx.lineTo(4, -19); ctx.lineTo(-7, -15); ctx.lineTo(-10, -4);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            // Gold mane & red eye
            ctx.fillStyle = "#d8b458";
            ctx.fillRect(-10, -13, 5, 16);
            ctx.fillStyle = "#ff3b4e";
            ctx.fillRect(4, -12, 4, 4);
        } else if (e.kind === "chess_miniboss") {
            // Flat-2D TORRE REAL (Floor 1 Rooms 1 & 3 Miniboss — Crowned Gold & Crimson Rook)
            ctx.fillStyle = flash ? "#ffffff" : "#f2ebd8";
            ctx.strokeStyle = "#d8b458";
            ctx.lineWidth = 3;
            ctx.fillRect(-21, -14, 42, 34); ctx.strokeRect(-21, -14, 42, 34);
            // Royal battlements + crown
            ctx.fillStyle = "#d8b458";
            ctx.fillRect(-21, -24, 11, 10);
            ctx.fillRect(-5.5, -27, 11, 13);
            ctx.fillRect(10, -24, 11, 10);
            ctx.fillStyle = "#262a36";
            ctx.fillRect(-11, -5, 22, 16);
            ctx.fillStyle = e.heavyWindup > 0 ? "#ffffff" : "#ff2e44";
            ctx.fillRect(-6, -1, 12, 8);
        } else if (e.kind === "chess_boss") {
            if (e.jumpOffset > 2) {
                ctx.fillStyle = "rgba(255,59,78,0.32)";
                ctx.fillRect(-20, e.jumpOffset + 8, 40, 12);
            }
            ctx.fillStyle = flash ? "#ffffff" : "#eae5d5";
            ctx.strokeStyle = "#ff3b4e";
            ctx.lineWidth = 2.6;
            if (e.piece === "pawn") {
                ctx.fillRect(-11, -20, 22, 18); ctx.strokeRect(-11, -20, 22, 18);
                ctx.fillRect(-16, -2, 32, 20); ctx.strokeRect(-16, -2, 32, 20);
            } else if (e.piece === "rook") {
                ctx.fillRect(-18, -16, 36, 34); ctx.strokeRect(-18, -16, 36, 34);
                ctx.fillStyle = "#e5c158";
                ctx.fillRect(-18, -24, 9, 8); ctx.fillRect(-4.5, -24, 9, 8); ctx.fillRect(9, -24, 9, 8);
            } else if (e.piece === "knight") {
                ctx.beginPath();
                ctx.moveTo(-16, 18); ctx.lineTo(16, 18); ctx.lineTo(12, -4); ctx.lineTo(22, -12); ctx.lineTo(2, -24); ctx.lineTo(-12, -8);
                ctx.closePath(); ctx.fill(); ctx.stroke();
            } else if (e.piece === "bishop") {
                ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(18, 16); ctx.lineTo(-18, 16); ctx.closePath(); ctx.fill(); ctx.stroke();
                ctx.fillStyle = "#e5c158"; ctx.fillRect(-4, -32, 8, 8);
            } else {
                ctx.beginPath();
                ctx.moveTo(-20, 16); ctx.lineTo(20, 16); ctx.lineTo(24, -12); ctx.lineTo(9, -2); ctx.lineTo(0, -26); ctx.lineTo(-9, -2); ctx.lineTo(-24, -12);
                ctx.closePath(); ctx.fill(); ctx.stroke();
            }
        } else if (e.kind === "mg_drone") {
            // Flat-2D Side-Scroll Interceptor Drone facing LEFT!
            ctx.fillStyle = flash ? "#ffffff" : "#e84858";
            ctx.strokeStyle = "#08090c";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-16, 0); ctx.lineTo(10, -11); ctx.lineTo(6, 0); ctx.lineTo(10, 11);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#f2cb63";
            ctx.fillRect(-4, -3, 6, 6);
        } else if (e.kind === "aphyl") {
            const ph = e.secretPhase || 0;
            if (ph >= 1) {
                // Revealed Saphyniel Secret Boss Aura: radiant broken halo & pulsing golden chains!
                ctx.strokeStyle = ph >= 3 ? "#ff3b4e" : "#d8b458";
                ctx.lineWidth = 2.2;
                ctx.beginPath(); ctx.ellipse(0, -34, 22, 6, 0, 0, Math.PI * 2); ctx.stroke();
                ctx.save();
                ctx.rotate(-nowSec * (1.2 + ph * 0.4));
                ctx.strokeStyle = ph >= 2 ? "#ff4455" : "#f4f2ea";
                ctx.setLineDash([7, 5]);
                ctx.strokeRect(-34, -34, 68, 68);
                ctx.restore();
            }
            ctx.rotate(nowSec * (0.9 + ph * 0.35));
            ctx.strokeStyle = ph >= 2 ? "#ff3b4e" : "#e5c158";
            ctx.lineWidth = 2.6;
            ctx.strokeRect(-26, -26, 52, 52);
            ctx.rotate(Math.PI / 4);
            this.drawLowPolyCube(ctx, 0, 0, 42, flash ? "#ffffff" : (ph >= 1 ? "#f4f2ea" : "#1a1b26"), "#0b0c12", "#ff3b4e");
            ctx.fillStyle = "#ff3b4e";
            ctx.fillRect(-7, -7, 14, 14);
        } else if (e.kind === "miniboss") {
            ctx.rotate(nowSec * 0.6);
            this.drawLowPolyCube(ctx, 0, 0, 38, flash ? "#ffffff" : "#dad4bb", "#2b2d3b", "#ff3b4e");
            ctx.fillStyle = "#ff3b4e";
            ctx.fillRect(-7, -7, 14, 14);
        } else if (e.kind === "turret") {
            this.drawLowPolyCube(ctx, 0, 0, 24, flash ? "#ffffff" : "#3a3d4d", "#181922", "#e5c158");
            ctx.fillStyle = "#ff3b4e";
            ctx.fillRect(-4, -4, 8, 8);
        } else if (e.kind === "charger") {
            const ang = Math.atan2(e.aimY, e.aimX) + Math.PI / 2;
            ctx.rotate(ang);
            ctx.fillStyle = flash ? "#ffffff" : "#ff3b4e";
            ctx.strokeStyle = "#08090c";
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(0, -16); ctx.lineTo(13, 12); ctx.lineTo(-13, 12); ctx.closePath();
            ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#f4f3ec";
            ctx.fillRect(-2.5, -3, 5, 7);
        } else {
            ctx.rotate(nowSec * 1.4);
            this.drawLowPolyCube(ctx, 0, 0, 20, flash ? "#ffffff" : "#2b2c38", "#11121a", "#dad4bb");
            ctx.fillStyle = "#ff3b4e";
            ctx.fillRect(-3.5, -3.5, 7, 7);
        }

        ctx.restore();
    }
}
