// Slim 2D Canvas Render Orchestrator (Fixed 1280x720 16:9 Stage)
// Delegates floors, props, entities, and unified lighting to focused modular layers!

import { LightingSystem } from "./lighting.js";
import { getSnowmanDuetChoreography } from "../gameplay/emotes.js";
import { drawCachedSpecimen } from "./holo-cache.js";
import { drawPixelSprite } from "./render-layers/pixel-sprite-draw.js";
import { drawGreenhouseWorldFx } from "./render-layers/greenhouse-art.js";
import { drawArenaFloor, drawCrushingWalls, drawTheaterSpotlights, drawTheaterObstacles, drawRealityObstacles, drawRealityOverlay } from "./render-layers/floors.js";
import { drawDungeonRoomInteriors } from "./render-layers/dungeon-rooms.js";
import {
    drawCornerCameras, drawCombatCameraRecDots, drawWallLamps, drawDoors,
    drawDungeonGates, drawSecretAlcoveCache, drawRewardChest, drawFloorInteractables,
    drawExplosiveBarrels, drawStationProp
} from "./render-layers/props.js";
import {
    draw9SShip, drawPod153, drawSlashArcs, drawDelayedSlashes, drawChessBossBoardTelegraphs, drawEnemy, drawPendingSpawns, drawBullets, drawLastEnemyArrows, drawPrincessComposite, drawRealityHazards, drawDeuxOverlay, drawEmoteFx, drawSnowmanDuetStage, drawSaphyrosWorldFx, drawSaphyrosReloadBar, drawScarfWorldFx, drawInterceptorWorldFx
} from "./render-layers/entities.js";

const VIEW_W = 1280;
const VIEW_H = 720;

export class Renderer2D {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext("2d");

        this.bufCanvas = document.createElement("canvas");
        this.bctx = this.bufCanvas.getContext("2d");

        this.pixelMode = true;
        this.pixelFactor = 1.45;
        this.isMobile = false;
        this.maxParticles = 220;
        this.w = VIEW_W;
        this.h = VIEW_H;
        this.bw = VIEW_W;
        this.bh = VIEW_H;

        this.lighting = new LightingSystem(this.bw, this.bh);

        this.lastScale = 1;
        this.lastOffX = VIEW_W / 2;
        this.lastOffY = VIEW_H / 2;
        this.lastCamX = 0;
        this.lastCamY = 0;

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
        this.slashes = [];
        this.teleportOrbs = [];

        this.sprites = {
            saphyIdle: new Image(),
            saphyBlink: new Image(),
            robot: new Image()
        };
        this.sprites.saphyIdle.src = "assets/img/sprites/saphy_chibi.png";
        this.sprites.saphyBlink.src = "assets/img/sprites/saphy_chibi_blink.png";
        this.sprites.robot.src = "assets/img/portraits/robot_merchant.svg";

        this.resize();
    }

    setMobileMode(isMobile) {
        this.isMobile = Boolean(isMobile);
        if (this.isMobile) {
            this.pixelFactor = 1.95;
            this.maxParticles = 80;
            this.lighting.coneRaySteps = 26;
            this.lighting.haloRaySteps = 24;
            this.lighting.rayStepPx = 15;
            this.resize();
        }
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
        this.lighting.resize(this.bw, this.bh);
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
            x: (vx - this.lastOffX) / Math.max(0.01, this.lastScale) + this.lastCamX,
            y: (vy - this.lastOffY) / Math.max(0.01, this.lastScale) + this.lastCamY
        };
    }

    addShake(amount) { this.shake = Math.min(20, Math.max(this.shake, amount)); }
    addCameraPunch(dx, dy, mag) {
        this.punchX = Math.max(-14, Math.min(14, this.punchX + dx * mag));
        this.punchY = Math.max(-14, Math.min(14, this.punchY + dy * mag));
    }
    addChroma(amount) { this.chroma = Math.min(12, Math.max(this.chroma, amount)); }
    addFlash(alpha = 0.22, colorRgb = "244, 243, 236") {
        this.flashAlpha = Math.max(this.flashAlpha, alpha);
        this.flashColor = colorRgb;
    }

    clearFx() {
        this.particles.length = 0;
        this.pixelShards.length = 0;
        this.floatingTexts.length = 0;
        this.beams.length = 0;
        this.rings.length = 0;
        this.slashes.length = 0;
        this.teleportOrbs.length = 0;
        this.shake = 0;
        this.punchX = 0;
        this.punchY = 0;
        this.chroma = 0;
        this.flashAlpha = 0;
    }

    spawnParticles(x, y, color = "#e5c158", count = 10, speed = 175) {
        const cap = this.maxParticles || 220;
        const n = this.isMobile ? Math.max(1, Math.ceil(count * 0.55)) : count;
        for (let i = 0; i < n; i++) {
            if (this.particles.length > cap) this.particles.shift();
            const a = Math.random() * Math.PI * 2;
            const s = speed * (0.35 + Math.random() * 0.85);
            const life = 0.16 + Math.random() * 0.28;
            this.particles.push({
                x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
                size: 3 + Math.random() * 5, color, life, maxLife: life,
                rot: Math.random() * Math.PI, vrot: (Math.random() - 0.5) * 10
            });
        }
    }

    spawnDirectionalBurst(x, y, dirX, dirY, color = "#e5c158", count = 8, speed = 210) {
        const baseA = Math.atan2(dirY, dirX);
        for (let i = 0; i < count; i++) {
            if (this.particles.length > 220) this.particles.shift();
            const a = baseA + (Math.random() - 0.5) * 1.15;
            const s = speed * (0.45 + Math.random() * 0.75);
            const life = 0.14 + Math.random() * 0.22;
            this.particles.push({
                x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
                size: 3 + Math.random() * 4.5, color, life, maxLife: life,
                rot: Math.random() * Math.PI, vrot: (Math.random() - 0.5) * 12, outline: true
            });
        }
    }

    spawnShipPixelShard(x, y, vx = 0, vy = 0, golden = false) {
        if (this.pixelShards.length > 75) this.pixelShards.shift();
        const life = 0.34 + Math.random() * 0.24;
        this.pixelShards.push({
            x: x + (Math.random() - 0.5) * 10, y: y + (Math.random() - 0.5) * 10,
            vx: vx + (Math.random() - 0.5) * 44, vy: vy + (Math.random() - 0.5) * 44,
            size: 5 + Math.random() * 6, rot: Math.random() * Math.PI,
            vrot: (Math.random() - 0.5) * 7, life, maxLife: life,
            fill: golden ? "#f4f2ea" : (Math.random() < 0.7 ? "#eae6da" : "#dcd6c2")
        });
    }

    spawnTeleportOrb(x, y, kind, color, onArrive, opts = {}) {
        const a = opts.angle ?? (Math.random() * Math.PI * 2);
        const pop = opts.popSpeed ?? (92 + Math.random() * 88);
        const isChestArc = Boolean(opts.fromChest);
        this.teleportOrbs.push({
            x, y,
            vx: Math.cos(a) * pop,
            vy: Math.sin(a) * pop * (isChestArc ? 0.62 : 1.0) - (isChestArc ? 12 : 45),
            z: isChestArc ? 6 : 0,
            vz: isChestArc ? (opts.vz ?? (195 + Math.random() * 75)) : 0,
            gravity: isChestArc ? 760 : 0,
            bounces: 0,
            fromChest: isChestArc,
            sprite: opts.sprite || (kind === "gold" ? "gold" : (kind === "flower" ? "flower_simple" : (kind === "seed" ? "seed_luna" : (kind === "heart" ? "heart" : null)))),
            rarity: opts.rarity || "common",
            spriteSize: opts.size || (opts.rarity === "epic" ? 32 : (opts.rarity === "rare" ? 28 : (kind === "gold" ? 20 : 25))),
            kind, color,
            age: -(opts.launchDelay || 0),
            delay: opts.delay ?? (isChestArc ? 1.05 + Math.random() * 0.25 : 0.28 + Math.random() * 0.22),
            onArrive
        });
    }

    spawnRing(x, y, color = "#e5c158", maxR = 64) {
        this.rings.push({ x, y, color, r: 8, maxR, life: 0.3, maxLife: 0.3 });
    }

    spawnBeam(x1, y1, x2, y2, color = "#e5c158") {
        this.beams.push({ x1, y1, x2, y2, color, life: 0.22, maxLife: 0.22 });
    }

    spawnSlashArc(x, y, angle, range = 108, arc = 1.5, dir = 1, color = "#f4f2ea", isGreatsword = false) {
        const dur = isGreatsword ? 0.30 : 0.21;
        this.slashes.push({ x, y, angle, range, arc, dir, color, isGreatsword, life: dur, maxLife: dur });
    }

    spawnFloatText(x, y, text, color = "#f4f3ec", isCrit = false) {
        if (this.floatingTexts.length >= 8) this.floatingTexts.shift();
        this.floatingTexts.push({
            x, y, text, color, isCrit,
            life: isCrit ? 0.85 : 0.62, maxLife: isCrit ? 0.85 : 0.62
        });
    }

    updateFx(dt, ship = null, chest = null, audio = null) {
        if (chest && chest.opened) {
            chest.openT = (chest.openT || 0) + dt;
        }
        this.shake = this.shake > 0.08 ? this.shake * Math.exp(-11 * dt) : 0;
        const pDecay = Math.exp(-16 * dt);
        this.punchX *= pDecay; this.punchY *= pDecay;
        if (Math.abs(this.punchX) < 0.05) this.punchX = 0;
        if (Math.abs(this.punchY) < 0.05) this.punchY = 0;
        this.chroma = this.chroma > 0.08 ? this.chroma * Math.exp(-12 * dt) : 0;
        this.flashAlpha = this.flashAlpha > 0.005 ? Math.max(0, this.flashAlpha - dt * 1.9) : 0;

        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx * dt; p.y += p.vy * dt;
            p.vx *= Math.pow(0.08, dt); p.vy *= Math.pow(0.08, dt);
            p.rot += p.vrot * dt; p.life -= dt;
            if (p.life <= 0) this.particles.splice(i, 1);
        }
        for (let i = this.pixelShards.length - 1; i >= 0; i--) {
            const s = this.pixelShards[i];
            s.x += s.vx * dt; s.y += s.vy * dt;
            s.vx *= Math.pow(0.18, dt); s.vy *= Math.pow(0.18, dt);
            s.rot += s.vrot * dt; s.life -= dt;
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
        for (let i = this.slashes.length - 1; i >= 0; i--) {
            this.slashes[i].life -= dt;
            if (this.slashes[i].life <= 0) this.slashes.splice(i, 1);
        }
        for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
            const ft = this.floatingTexts[i];
            ft.y -= (ft.isCrit ? 46 : 34) * dt; ft.life -= dt;
            if (ft.life <= 0) this.floatingTexts.splice(i, 1);
        }
        for (let i = this.teleportOrbs.length - 1; i >= 0; i--) {
            const o = this.teleportOrbs[i];
            o.age += dt;
            if (o.age < 0) continue; // staggered chest fountain launch!
            if (o.age < o.delay) {
                o.x += o.vx * dt; o.y += o.vy * dt;
                o.vx *= Math.pow(0.14, dt); o.vy *= Math.pow(0.14, dt);
                if (o.fromChest) {
                    o.vz -= o.gravity * dt;
                    o.z += o.vz * dt;
                    if (o.z <= 0) {
                        o.z = 0;
                        if (Math.abs(o.vz) > 48 && o.bounces < 2) {
                            o.bounces++;
                            o.vz = -o.vz * 0.44;
                            o.vx *= 0.62; o.vy *= 0.62;
                            this.spawnParticles(o.x, o.y, o.color, 3, 62);
                            if (o.bounces === 1) audio?.playSfx?.("loot_bounce", { isCoin: o.kind === "gold" });
                        } else {
                            o.vz = 0;
                        }
                    }
                }
            } else if (ship) {
                o.z = Math.max(0, o.z - dt * 60);
                const dx = ship.x - o.x, dy = ship.y - o.y;
                const d = Math.hypot(dx, dy);
                if (d < 22 || o.age > o.delay + 2.0) {
                    this.spawnParticles(ship.x, ship.y, o.color, o.rarity === "epic" ? 11 : (o.rarity === "rare" ? 8 : 5), 125);
                    o.onArrive?.();
                    this.teleportOrbs.splice(i, 1);
                    continue;
                }
                const spd = 680 + (o.age - o.delay) * 980;
                o.x += (dx / d) * spd * dt; o.y += (dy / d) * spd * dt;
            }
        }
    }

    render(state, nowSec) {
        const ctx = this.bctx;
        const {
            arenaW, arenaH, arenaMode, scrollCamera, cam, voxelMap,
            ship, stations, doors, roomProps = [], chest, pendingSpawns, enemies, bullets
        } = state;

        ctx.imageSmoothingEnabled = false;
        ctx.fillStyle = "#050609";
        ctx.fillRect(0, 0, this.bw, this.bh);

        const offX = VIEW_W / 2, offY = VIEW_H / 2;
        let viewScale = 1.05, camX = 0, camY = 0;
        if (arenaMode === "vault" && state.prologue?.cam) {
            viewScale = state.prologue.cam.zoom || 1.06;
            camX = state.prologue.cam.x || 0;
            camY = state.prologue.cam.y || 0;
        } else if (scrollCamera) {
            viewScale = state.dungeon ? 1.04 : 1.12;
            camX = cam.x; camY = cam.y;
        } else if (arenaMode === "invernadero") {
            viewScale = Math.min((VIEW_W - 56) / (arenaW * 2), (VIEW_H - 122) / (arenaH * 2));
            camX = cam.x; camY = cam.y;
        } else if (arenaMode === "theater") {
            const baseScale = Math.min((VIEW_W - 44) / (arenaW * 2), (VIEW_H - 96) / (arenaH * 2));
            if (state.bossCam && state.bossCam.zoom) {
                viewScale = baseScale * state.bossCam.zoom;
                camX = state.bossCam.x || 0;
                camY = state.bossCam.y || 0;
            } else {
                const isBossView = Boolean(state.theater?.bossSpawned);
                viewScale = baseScale * (isBossView ? 0.88 : 0.97);
                camX = 0;
                camY = isBossView ? -30 : -6;
            }
        } else if (arenaMode === "deux") {
            const baseScale = Math.min((VIEW_W - 44) / (arenaW * 2), (VIEW_H - 96) / (arenaH * 2));
            const dc = state.deux?.cam;
            if (dc) {
                viewScale = baseScale * (dc.zoom || 0.93);
                camX = dc.x || 0;
                camY = dc.y || 0;
            } else {
                viewScale = baseScale * 0.93;
                camX = 0; camY = 0;
            }
        } else {
            const baseScale = Math.min((VIEW_W - 56) / (arenaW * 2), (VIEW_H - 122) / (arenaH * 2));
            if (state.bossCam && state.bossCam.zoom) {
                viewScale = baseScale * state.bossCam.zoom;
                camX = state.bossCam.x || 0;
                camY = state.bossCam.y || 0;
            } else {
                viewScale = baseScale;
            }
        }

        const duetCam = (state.emote?.id === "snowman_duet" && ship && !ship.dead)
            ? getSnowmanDuetChoreography(state.emote.t || 0)
            : null;
        if (duetCam) {
            viewScale *= duetCam.zoom;
            camX = ship.x + 4 + duetCam.panX;
            camY = ship.y - 6 + duetCam.panY;
        }

        this.lastScale = viewScale;
        this.lastOffX = offX; this.lastOffY = offY;
        this.lastCamX = camX; this.lastCamY = camY;

        const bufRatio = this.bw / VIEW_W;
        const scale = viewScale * bufRatio;
        const shakeX = ((Math.random() - 0.5) * this.shake + this.punchX) * bufRatio;
        const shakeY = ((Math.random() - 0.5) * this.shake + this.punchY) * bufRatio;
        const originX = Math.round((offX - camX * viewScale) * bufRatio + shakeX);
        const originY = Math.round((offY - camY * viewScale) * bufRatio + shakeY);

        // Helper pivots cleanly around screen center when duet Dutch-angle tilt is active!
        const applyWorldTransform = (targetCtx) => {
            if (duetCam?.tilt) {
                targetCtx.translate(offX * bufRatio + shakeX, offY * bufRatio + shakeY);
                targetCtx.rotate(duetCam.tilt);
                targetCtx.scale(scale, scale);
                targetCtx.translate(-camX, -camY);
            } else {
                targetCtx.translate(originX, originY);
                if (arenaMode === "deux" && state.deux?.tiltAngle) {
                    targetCtx.rotate(state.deux.tiltAngle);
                }
                targetCtx.scale(scale, scale);
            }
        };

        // === PRE-DARKNESS WORLD PASS ===
        ctx.save();
        applyWorldTransform(ctx);

        drawArenaFloor(ctx, state, nowSec);
        if (state.dungeon) drawDungeonRoomInteriors(ctx, state.dungeon, cam, nowSec);
        if (roomProps.length) drawFloorInteractables(ctx, roomProps, nowSec);

        if (voxelMap && arenaMode !== "vault" && arenaMode !== "reality" && arenaMode !== "reality_hub" && arenaMode !== "bestiary" && arenaMode !== "deux") {
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(voxelMap.canvas, -arenaW, -arenaH, arenaW * 2, arenaH * 2);
        }
        if (state.dungeon) drawDungeonGates(ctx, state.dungeon, nowSec);
        if (arenaMode === "refugio" || arenaMode === "combat" || arenaMode === "chess") {
            const camsAwake = typeof state.camerasAwake === "boolean" ? state.camerasAwake : true;
            const activeRm = state.dungeon ? state.dungeon.rooms[state.dungeon.activeRoomId] : null;
            if (activeRm && arenaMode !== "refugio") {
                if (activeRm.type === "combat" || activeRm.type === "miniboss" || activeRm.type === "monolith") {
                    ctx.save();
                    ctx.translate(activeRm.cx, activeRm.cy);
                    const localShip = { x: ship.x - activeRm.cx, y: ship.y - activeRm.cy };
                    drawCornerCameras(ctx, localShip, activeRm.halfW, activeRm.halfH, arenaMode, nowSec, camsAwake);
                    ctx.restore();
                }
            } else {
                const camWakeCount = (arenaMode === "refugio" && state.prologue?.stage === "empty_refugio")
                    ? (state.prologue.camWakeCount ?? 0)
                    : -1;
                drawCornerCameras(ctx, ship, arenaW, arenaH, arenaMode, nowSec, camsAwake, camWakeCount);
            }
        }
        drawWallLamps(ctx, voxelMap?.lamps);
        for (const st of stations) drawStationProp(ctx, st, nowSec, this.sprites);
        drawDoors(ctx, doors);
        drawSecretAlcoveCache(ctx, voxelMap?.secretAlcove, nowSec);
        if (chest) drawRewardChest(ctx, chest.x, chest.y, chest.opened, nowSec, chest);
        if (roomProps.length) drawExplosiveBarrels(ctx, roomProps, nowSec);
        if (arenaMode === "theater" && state.theater?.obstacles?.length) {
            drawTheaterObstacles(ctx, state.theater.obstacles, nowSec);
        }
        if (arenaMode === "reality" && state.reality?.obstacles?.length) {
            drawRealityObstacles(ctx, state.reality.obstacles, nowSec, cam);
        }
        if (enemies.length) drawChessBossBoardTelegraphs(ctx, enemies, nowSec);

        for (const e of enemies) {
            if (e.visibleInLight === false) continue;
            if (e.museumDisplay) {
                const dState = e.discoveryState || "defeated";
                const mScale = e.kind === "theater_princess" ? 0.34 : (e.isBossDisplay ? 0.72 : 0.96);
                const drew = drawCachedSpecimen(ctx, e.kind, dState, e.x, e.y, mScale, nowSec, true);
                if (!drew) drawEnemy(ctx, e, nowSec);
            } else {
                drawEnemy(ctx, e, nowSec);
            }
        }
        if (arenaMode === "theater" && enemies.length) {
            drawPrincessComposite(ctx, enemies, nowSec);
        }

        // Central live hologram projection floating inside the Bestiary / integrated Refugio Museum (cached bitmap = ZERO lag!)
        if ((arenaMode === "bestiary" || arenaMode === "refugio") && state.bestiary?.holoKind && !state.bestiary?.duelEnemy) {
            const hKind = state.bestiary.holoKind;
            const hState = state.bestiary?.holoState || "defeated";
            const hx = state.bestiary?.holoX ?? 0;
            const hy = state.bestiary?.holoY ?? 20;
            const hBob = Math.sin(nowSec * 2.8) * 4;
            ctx.save();
            ctx.translate(hx, hy - 20);
            // Flat soft cyan light beam from emitter pad
            ctx.fillStyle = hState === "unseen" ? "rgba(86,98,124,0.16)" : "rgba(110,231,255,0.14)";
            ctx.beginPath();
            ctx.moveTo(-40, 22); ctx.lineTo(40, 22);
            ctx.lineTo(66, -86); ctx.lineTo(-66, -86);
            ctx.closePath(); ctx.fill();
            ctx.fillStyle = hState === "unseen" ? "rgba(86,98,124,0.10)" : "rgba(110,231,255,0.10)";
            ctx.beginPath();
            ctx.moveTo(-26, 22); ctx.lineTo(26, 22);
            ctx.lineTo(44, -76); ctx.lineTo(-44, -76);
            ctx.closePath(); ctx.fill();

            ctx.globalAlpha = hState === "unseen" ? 0.85 : 0.90;
            const hScale = hKind === "theater_princess" ? 0.68 : 1.38;
            drawCachedSpecimen(ctx, hKind, hState, 0, -24 + hBob, hScale, nowSec, true);

            // Subtle rising scan bar inside beam
            if (hState !== "unseen") {
                const scanY = 18 - ((nowSec * 46) % 92);
                ctx.fillStyle = "rgba(110, 231, 255, 0.28)";
                ctx.fillRect(-38, scanY, 76, 2.5);
            }
            ctx.restore();
        }

        // 9S Tumbling Pixel Shards
        for (const s of this.pixelShards) {
            const t = Math.max(0, s.life / s.maxLife);
            const sz = s.size * (0.45 + t * 0.65);
            ctx.save();
            ctx.translate(s.x, s.y); ctx.rotate(s.rot);
            ctx.globalAlpha = Math.min(1, t * 1.25);
            ctx.fillStyle = "#181922"; ctx.fillRect(-sz / 2 + 1.5, -sz / 2 + 1.5, sz, sz);
            ctx.fillStyle = s.fill; ctx.fillRect(-sz / 2, -sz / 2, sz, sz);
            ctx.strokeStyle = "#08090c"; ctx.lineWidth = 1.6; ctx.strokeRect(-sz / 2, -sz / 2, sz, sz);
            ctx.restore();
        }

        // Hide ship during death or mid-extraction recall beam, or flicker/materialize during Refugio Reconstruction!
        if (!ship.dead && (!state.recallSeq || state.recallSeq.beamPhase < 0.22)) {
            if (state.reconstructSeq) {
                const p = Math.max(0, Math.min(1, (state.reconstructSeq.t - 0.35) / 0.55));
                if (p > 0) {
                    ctx.save();
                    ctx.globalAlpha = Math.min(1, p * (Math.floor(nowSec * 36) % 2 === 0 ? 1 : 0.6));
                    draw9SShip(ctx, ship, nowSec, state.equippedWeapon);
                    ctx.restore();
                }
            } else {
                draw9SShip(ctx, ship, nowSec, state.equippedWeapon);
            }
            if (state.equippedWeapon === "pod" && state.pod) {
                drawPod153(ctx, state.pod, ship, nowSec);
            }
        }

        for (const p of this.particles) {
            ctx.save();
            ctx.translate(p.x, p.y); ctx.rotate(p.rot);
            ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
            ctx.fillStyle = p.color; ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
            if (p.outline) { ctx.strokeStyle = "#08090c"; ctx.lineWidth = 1.2; ctx.strokeRect(-p.size / 2, -p.size / 2, p.size, p.size); }
            ctx.restore();
        }
        if (arenaMode === "refugio" && state.roomsSeen?.greenhouse !== false) {
            drawGreenhouseWorldFx(ctx, state, nowSec);
        }
        ctx.restore();

        // === UNIFIED NON-CUMULATIVE LIGHTING + DARKNESS ===
        // Applies in Combat, Prologue Vault, AND Unpowered Refugio (refugioPower === 0 -> use ship flashlight!)
        const darkRefugio = arenaMode === "refugio" && (state.refugioPower === 0);
        const darkTheater = arenaMode === "theater" && !state.theater?.bossSpawned && !state.theater?.aftermath;
        const darkChess = arenaMode === "chess" && state.aftermath?.kind !== "chess";
        if ((arenaMode === "combat" || darkChess || arenaMode === "vault" || arenaMode === "reality" || darkRefugio || darkTheater) && !state.debugFlags?.fullBright) {
            this.lighting.applyToBuffer(ctx, state, originX, originY, scale, nowSec);
        }
        if (arenaMode === "theater") {
            ctx.save();
            ctx.translate(originX, originY);
            ctx.scale(scale, scale);
            drawTheaterSpotlights(ctx, state, nowSec);
            ctx.restore();
        }

        // === UNDISCOVERED REFUGIO ROOMS SHROUD (Fog-of-War per Wing!) ===
        if (arenaMode === "refugio" && state.roomsSeen && !state.debugFlags?.fullBright) {
            ctx.save();
            ctx.translate(originX, originY);
            ctx.scale(scale, scale);
            const wingRects = {
                monitoring: [-1032, -332, 616, 604],
                lounge:     [-372, 310, 744, 268],
                greenhouse: [418, -572, 614, 544],
                armory:     [418, 28, 790, 544],
                museum:     [248, 602, 1128, 650]
            };
            for (const [wing, [rx, ry, rw, rh]] of Object.entries(wingRects)) {
                if (state.roomsSeen[wing]) continue;
                // Let the cinematic camera pan briefly illuminate the Monitoring room!
                if (wing === "monitoring" && state.camPanHighlightMonitoring) continue;
                ctx.fillStyle = "rgba(4, 5, 9, 0.96)";
                ctx.fillRect(rx, ry, rw, rh);
            }
            ctx.restore();
        }

        // Power-Up Flicker Effect while Saphyniel is restoring auxiliary power!
        if (arenaMode === "refugio" && state.powerFlickerAlpha > 0.01) {
            ctx.save();
            ctx.fillStyle = `rgba(4, 5, 10, ${Math.min(0.95, state.powerFlickerAlpha).toFixed(3)})`;
            ctx.fillRect(0, 0, this.bw, this.bh);
            ctx.restore();
        }

        // === POST-DARKNESS PASS ===
        ctx.save();
        applyWorldTransform(ctx);

        if (arenaMode === "chess" && (state.prologue?.crushProgress || 0) > 0.005) {
            drawCrushingWalls(ctx, arenaW, arenaH, state.prologue.crushProgress, nowSec);
        }
        if (arenaMode === "reality" && state.reality) {
            drawRealityOverlay(ctx, state, nowSec);
        }
        if (arenaMode === "deux" && state.deux) {
            drawDeuxOverlay(ctx, state, nowSec);
        }
        if (state.realityHazards?.length) {
            drawRealityHazards(ctx, state.realityHazards, nowSec);
        }
        drawPendingSpawns(ctx, pendingSpawns, nowSec);
        drawSlashArcs(ctx, this.slashes);
        if (state.delayedSlashes?.length) drawDelayedSlashes(ctx, state.delayedSlashes, nowSec);
        drawSaphyrosWorldFx(ctx, state, nowSec);
        drawSaphyrosReloadBar(ctx, ship, nowSec);
        drawScarfWorldFx(ctx, ship, nowSec, state.equippedWeapon);
        drawInterceptorWorldFx(ctx, ship, enemies, nowSec, state.equippedWeapon);
        drawBullets(ctx, bullets, nowSec);

        // Passive Radar Pulse System (subtle sonar sweep + faint light pings on hidden / behind-wall enemies!)
        if (state.radarSweep) {
            const sw = state.radarSweep;
            const u = Math.max(0, Math.min(1, sw.t / sw.maxT));
            const rNow = u * sw.range;
            ctx.save();
            ctx.globalAlpha = (1 - u) * 0.18;
            ctx.strokeStyle = "#9ce6f2";
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.arc(sw.x, sw.y, rNow, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }
        if (state.radarPings?.length) {
            for (const p of state.radarPings) {
                if (p.delay > 0) continue;
                const u = Math.max(0, Math.min(1, p.age / p.dur));
                const fade = Math.sin(u * Math.PI);
                const col = (p.kind === "loot" || p.isBoss) ? "229, 193, 88" : "255, 118, 134";
                const ringR = 10 + u * 34;

                ctx.save();
                ctx.translate(p.x, p.y);
                // Soft light halo showing enemy location through darkness/walls
                const rg = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
                rg.addColorStop(0, `rgba(${col}, ${(fade * 0.42).toFixed(3)})`);
                rg.addColorStop(0.55, `rgba(${col}, ${(fade * 0.16).toFixed(3)})`);
                rg.addColorStop(1, `rgba(${col}, 0)`);
                ctx.fillStyle = rg;
                ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill();

                // Thin expanding tactical pulse ring
                ctx.strokeStyle = `rgba(${col}, ${(fade * 0.62).toFixed(3)})`;
                ctx.lineWidth = 1.6;
                ctx.beginPath(); ctx.arc(0, 0, ringR, 0, Math.PI * 2); ctx.stroke();

                // Crisp small diamond blip at center
                ctx.fillStyle = `rgba(255, 245, 240, ${(fade * 0.78).toFixed(3)})`;
                ctx.rotate(Math.PI / 4);
                ctx.fillRect(-3, -3, 6, 6);
                ctx.restore();
            }
        }

        // Active Bengala Sonora Beacons
        if (state.activeFlares?.length) {
            for (const fl of state.activeFlares) {
                const pulse = 8 + Math.sin(nowSec * 12) * 2.5;
                ctx.save();
                ctx.translate(fl.x, fl.y);
                ctx.fillStyle = "rgba(255, 226, 154, 0.28)";
                ctx.beginPath(); ctx.arc(0, 0, pulse * 2.2, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = "#ffe29a";
                ctx.strokeStyle = "#08090c";
                ctx.lineWidth = 1.8;
                ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                ctx.fillStyle = "#ffffff";
                ctx.fillRect(-2.5, -2.5, 5, 5);
                ctx.restore();
            }
        }

        // Omnivisión Táctica / Silueta (pulso de 1.4 s cada 4 s sin borrar la penumbra!)
        if ((state.lightOptics?.nightVision || (state.siluetaFlashTimer || 0) > 0) && enemies?.length) {
            const silAlpha = state.lightOptics?.nightVision
                ? 0.58
                : Math.min(0.88, (state.siluetaFlashTimer / 1.4) * 0.92);
            ctx.save();
            ctx.strokeStyle = `rgba(156, 230, 242, ${silAlpha.toFixed(2)})`;
            ctx.lineWidth = state.lightOptics?.nightVision ? 1.4 : 2.0;
            ctx.setLineDash([4, 3]);
            for (const e of enemies) {
                if (!e || e.hp <= 0 || e.isAlly) continue;
                if (state.lightOptics?.nightVision && e.hasLOS) continue;
                const rr = (e.radius || 18) + 5;
                ctx.strokeRect(e.x - rr, e.y - rr, rr * 2, rr * 2);
                if (!state.lightOptics?.nightVision) {
                    ctx.beginPath();
                    ctx.arc(e.x, e.y - (e.jumpOffset || 0), rr * 0.55, 0, Math.PI * 2);
                    ctx.stroke();
                }
            }
            ctx.restore();
        }

        // EMP Stun Sparks on frozen enemies
        for (const e of enemies) {
            if ((e.stunTimer || 0) > 0 && e.visibleInLight !== false) {
                ctx.save();
                ctx.strokeStyle = "#9ce6f2";
                ctx.lineWidth = 1.8;
                ctx.strokeRect(e.x - e.radius - 3, e.y - e.radius - 3, (e.radius + 3) * 2, (e.radius + 3) * 2);
                ctx.restore();
            }
        }

        for (const o of this.teleportOrbs) {
            if (o.age < 0) continue;
            const z = o.z || 0;
            const drawY = o.y - z;
            const isRare = o.rarity === "rare" || o.rarity === "epic";
            // Grounded shadow shrinks slightly as item arcs high above floor
            if (o.fromChest) {
                const shScale = Math.max(0.45, 1 - z / 95);
                ctx.save();
                ctx.fillStyle = "rgba(0, 0, 0, 0.44)";
                ctx.beginPath();
                ctx.ellipse(o.x, o.y + 8, 9 * shScale, 3.8 * shScale, 0, 0, Math.PI * 2);
                ctx.fill();
                if (isRare && o.age < o.delay) {
                    const pulse = 0.35 + Math.sin(nowSec * 7 + o.x * 0.1) * 0.2;
                    ctx.strokeStyle = o.rarity === "epic" ? "#d2abff" : o.color;
                    ctx.globalAlpha = pulse;
                    ctx.lineWidth = o.rarity === "epic" ? 2.2 : 1.6;
                    ctx.beginPath();
                    ctx.ellipse(o.x, o.y + 8, (14 + (o.rarity === "epic" ? 4 : 0)) * shScale, 5.8 * shScale, 0, 0, Math.PI * 2);
                    ctx.stroke();
                }
                ctx.restore();
            }
            // Rare/Epic soft aura glow behind bouncing pixel sprite
            if (isRare) {
                ctx.save();
                const rg = ctx.createRadialGradient(o.x, drawY, 2, o.x, drawY, o.rarity === "epic" ? 26 : 20);
                rg.addColorStop(0, o.rarity === "epic" ? "rgba(210,171,255,0.42)" : "rgba(125,211,252,0.34)");
                rg.addColorStop(1, "rgba(0,0,0,0)");
                ctx.fillStyle = rg;
                ctx.beginPath(); ctx.arc(o.x, drawY, o.rarity === "epic" ? 26 : 20, 0, Math.PI * 2); ctx.fill();
                ctx.restore();
            }
            const drewSprite = o.sprite && drawPixelSprite(ctx, o.sprite, o.x, drawY, {
                size: o.spriteSize || 24,
                nowSec,
                animated: true
            });
            if (!drewSprite) {
                ctx.save();
                ctx.translate(o.x, drawY); ctx.rotate(nowSec * 7);
                ctx.fillStyle = o.color; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.6;
                ctx.fillRect(-5, -5, 10, 10); ctx.strokeRect(-5, -5, 10, 10);
                ctx.restore();
            }
        }

        if (arenaMode === "combat" || arenaMode === "chess") {
            if (state.camerasAwake !== false) {
                const activeRm = state.dungeon ? state.dungeon.rooms[state.dungeon.activeRoomId] : null;
                if (activeRm) {
                    ctx.save();
                    ctx.translate(activeRm.cx, activeRm.cy);
                    drawCombatCameraRecDots(ctx, { x: ship.x - activeRm.cx, y: ship.y - activeRm.cy }, activeRm.halfW, activeRm.halfH, nowSec);
                    ctx.restore();
                } else {
                    drawCombatCameraRecDots(ctx, ship, arenaW, arenaH, nowSec);
                }
            }
            drawLastEnemyArrows(ctx, ship, enemies);
        }

        if ((state.chronoTimer || 0) > 0) {
            ctx.save();
            ctx.strokeStyle = "rgba(156, 230, 242, 0.42)";
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(ship.x, ship.y, 48 + Math.sin(nowSec * 8) * 6, 0, Math.PI * 2); ctx.stroke();
            ctx.restore();
        }
        if (duetCam) {
            // Deep midnight-indigo theatrical veil + bright radial pool leaving Pilot & Saphyniel glowing!
            const spotX = ship.x + (duetCam.shipOffX + duetCam.holoOffX) * 0.5;
            const spotY = ship.y + (duetCam.shipOffY + duetCam.holoOffY) * 0.5 - 6;
            const innerR = 66 + duetCam.beatPulse * 14;
            const outerR = 248 + duetCam.beatPulse * 24;
            const dimA = Math.min(0.78, duetCam.dimAlpha * 1.12);
            ctx.save();
            const veil = ctx.createRadialGradient(spotX, spotY, innerR, spotX, spotY, outerR);
            veil.addColorStop(0.0, "rgba(6, 9, 22, 0)");
            veil.addColorStop(0.42, `rgba(6, 9, 22, ${(dimA * 0.58).toFixed(3)})`);
            veil.addColorStop(1.0, `rgba(5, 7, 18, ${dimA.toFixed(3)})`);
            ctx.fillStyle = veil;
            ctx.fillRect(camX - 1800, camY - 1200, 3600, 2400);
            ctx.restore();

            // Feathered volumetric spotlights, Relicario mandala, holo pad & dust motes UNDER both dancers!
            drawSnowmanDuetStage(ctx, ship, state.emote, nowSec);

            // Re-draw Pilot ship brightly ABOVE the veil AND ABOVE the stage floor/beams!
            if (!ship.dead) {
                draw9SShip(ctx, ship, nowSec, state.equippedWeapon);
            }
        }
        if (state.emote) {
            drawEmoteFx(ctx, ship, state.emote, nowSec, this.sprites);
        }

        // Debug Hitboxes & Secret Alcove Overlay
        if (state.debugFlags?.showHitboxes) {
            ctx.save();
            ctx.lineWidth = 1.4;
            ctx.strokeStyle = "#9ce6f2";
            ctx.beginPath(); ctx.arc(ship.x, ship.y, 12, 0, Math.PI * 2); ctx.stroke();
            ctx.strokeStyle = "#ff4455";
            for (const e of enemies) {
                ctx.beginPath(); ctx.arc(e.x, e.y, e.radius, 0, Math.PI * 2); ctx.stroke();
            }
            if (voxelMap?.secretAlcove) {
                const a = voxelMap.secretAlcove;
                ctx.strokeStyle = "#00ffaa";
                ctx.strokeRect(a.x - 24, a.y - 24, 48, 48);
            }
            ctx.restore();
        }

        for (const bm of this.beams) {
            const a = bm.life / bm.maxLife;
            ctx.save();
            ctx.globalAlpha = a;
            ctx.strokeStyle = bm.color; ctx.lineWidth = 14 * a + 3;
            ctx.beginPath(); ctx.moveTo(bm.x1, bm.y1); ctx.lineTo(bm.x2, bm.y2); ctx.stroke();
            ctx.strokeStyle = "#fff9e0"; ctx.lineWidth = 5 * a; ctx.stroke();
            ctx.restore();
        }
        for (const rg of this.rings) {
            const p = 1 - rg.life / rg.maxLife;
            const rad = rg.r + p * rg.maxR;
            ctx.save();
            ctx.globalAlpha = 1 - p;
            ctx.strokeStyle = rg.color; ctx.lineWidth = 2.4;
            ctx.strokeRect(rg.x - rad, rg.y - rad, rad * 2, rad * 2);
            ctx.restore();
        }
        ctx.restore();

        // === POSITIVE CYAN-WHITE TELEPORTATION EXTRACTION BEAM (VOLVER AL REFUGIO) ===
        if (state.recallSeq) {
            const rs = state.recallSeq;
            const cx = originX + rs.x * scale;
            const cy = originY + rs.y * scale;
            const u = rs.beamPhase || 0;
            const beamW = Math.max(3, (1 - u * 0.72) * 48 * scale);

            ctx.save();
            const outer = ctx.createLinearGradient(cx - beamW * 1.8, 0, cx + beamW * 1.8, 0);
            outer.addColorStop(0, "rgba(110, 231, 255, 0)");
            outer.addColorStop(0.5, `rgba(110, 231, 255, ${(0.52 * (1 - u * 0.35)).toFixed(3)})`);
            outer.addColorStop(1, "rgba(110, 231, 255, 0)");
            ctx.fillStyle = outer;
            ctx.fillRect(cx - beamW * 1.8, 0, beamW * 3.6, cy + 20 * scale);

            ctx.fillStyle = `rgba(244, 252, 255, ${(0.92 * (1 - u * 0.25)).toFixed(3)})`;
            ctx.fillRect(cx - beamW * 0.38, 0, beamW * 0.76, cy + 12 * scale);

            const liftY = cy - Math.pow(u, 2.2) * (cy + 90);
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(cx, liftY, Math.max(3, (11 - u * 6) * scale), 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        // === UNIFIED CINEMATIC DEATH & TELEPORT CIRCLE (PITCH BLACK + CIRCLE + SHIP + BEAM!) ===
        if (state.deathSeq) {
            const ds = state.deathSeq;
            const cx = originX + ds.x * scale;
            const cy = originY + ds.y * scale;
            const cFade = ds.circleFade ?? 1;
            const cPhase = ds.isRescue ? 1 : (ds.circlePhase ?? 0);

            // 1. Everything around the ship turns COMPLETELY pitch black
            if (ds.darkness > 0.01) {
                ctx.save();
                ctx.fillStyle = `rgba(0, 0, 0, ${Math.min(1, ds.darkness).toFixed(3)})`;
                ctx.fillRect(0, 0, this.bw, this.bh);
                ctx.restore();
            }

            // 2. Animated Lunar-Cyan Teleportation Circle beneath the ship
            const circAlpha = cPhase * cFade;
            if (circAlpha > 0.01) {
                const easeOut = 1 - Math.pow(1 - cPhase, 3);
                const rOuter = Math.max(1, (54 * easeOut + Math.sin(nowSec * 6) * 2) * scale);
                const ySquash = 0.42;
                const footY = cy + 20 * scale;
                const spinA = nowSec * 1.45;
                const spinB = -nowSec * 2.25;

                ctx.save();
                // Soft radial floor light directly under the ship
                const glow = ctx.createRadialGradient(cx, footY, 2, cx, footY, Math.max(8, rOuter * 1.55));
                glow.addColorStop(0, `rgba(156, 230, 242, ${(0.34 * circAlpha).toFixed(3)})`);
                glow.addColorStop(0.55, `rgba(110, 200, 230, ${(0.14 * circAlpha).toFixed(3)})`);
                glow.addColorStop(1, "rgba(0, 0, 0, 0)");
                ctx.fillStyle = glow;
                ctx.fillRect(cx - rOuter * 1.8, footY - rOuter * 1.2, rOuter * 3.6, rOuter * 2.4);

                ctx.translate(cx, footY);
                ctx.scale(1, ySquash);

                // Outer crisp ring
                ctx.strokeStyle = `rgba(195, 244, 255, ${(0.92 * circAlpha).toFixed(3)})`;
                ctx.lineWidth = Math.max(1.5, 2.2 * scale);
                ctx.beginPath();
                ctx.arc(0, 0, rOuter, 0, Math.PI * 2);
                ctx.stroke();

                // Second rotating dashed ring
                ctx.save();
                ctx.rotate(spinA);
                ctx.strokeStyle = `rgba(110, 231, 255, ${(0.80 * circAlpha).toFixed(3)})`;
                ctx.lineWidth = Math.max(1.2, 1.6 * scale);
                ctx.setLineDash([12 * scale, 8 * scale]);
                ctx.beginPath();
                ctx.arc(0, 0, rOuter * 0.80, 0, Math.PI * 2);
                ctx.stroke();
                ctx.setLineDash([]);

                // 6 rotating rune ticks on the ring
                for (let k = 0; k < 6; k++) {
                    const ang = (Math.PI * 2 * k) / 6;
                    const tx = Math.cos(ang) * rOuter * 0.90;
                    const ty = Math.sin(ang) * rOuter * 0.90;
                    ctx.fillStyle = `rgba(244, 252, 255, ${(0.95 * circAlpha).toFixed(3)})`;
                    ctx.beginPath();
                    ctx.arc(tx, ty, Math.max(1.5, 2.8 * scale), 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.restore();

                // Counter-rotating inner triangle / star seal
                ctx.save();
                ctx.rotate(spinB);
                ctx.strokeStyle = `rgba(220, 248, 255, ${(0.68 * circAlpha).toFixed(3)})`;
                ctx.lineWidth = Math.max(1, 1.4 * scale);
                const rIn = rOuter * 0.56;
                for (let t = 0; t < 2; t++) {
                    ctx.beginPath();
                    for (let k = 0; k < 3; k++) {
                        const a = (Math.PI * 2 * k) / 3 + t * Math.PI;
                        const px = Math.cos(a) * rIn;
                        const py = Math.sin(a) * rIn;
                        if (k === 0) ctx.moveTo(px, py);
                        else ctx.lineTo(px, py);
                    }
                    ctx.closePath();
                    ctx.stroke();
                }
                ctx.restore();
                ctx.restore();

                // Rising vertical light sparks off the circle edge
                ctx.save();
                for (let k = 0; k < 8; k++) {
                    const prog = ((nowSec * 0.85 + k * 0.125) % 1);
                    const ang = k * 0.785 + spinA * 0.4;
                    const sx = cx + Math.cos(ang) * rOuter * 0.78;
                    const sy = footY + Math.sin(ang) * rOuter * ySquash * 0.78 - prog * 95 * scale;
                    const sa = Math.sin(prog * Math.PI) * circAlpha * 0.9;
                    ctx.fillStyle = `rgba(210, 248, 255, ${sa.toFixed(3)})`;
                    ctx.fillRect(sx - 1.2 * scale, sy - 4 * scale, 2.4 * scale, 8 * scale);
                }
                ctx.restore();
            }

            // 3. Draw the actual Ship isolated inside the void (floating, trembling, stretching into beam!)
            if (!ds.isRescue && !ds.shipGone && (ds.shipAlpha ?? 1) > 0.01) {
                const hover = Math.sin(nowSec * 4.5) * 3.5 * scale;
                const jitterX = (ds.beamPhase > 0 && ds.beamPhase < 0.7) ? (Math.random() - 0.5) * 2.5 * ds.beamPhase * scale : 0;
                const shipY = cy - (ds.shipLift || 0) * scale + hover;
                const stretchY = ds.shipStretchY || 1;
                const stretchX = 1 / Math.sqrt(stretchY);

                ctx.save();
                ctx.globalAlpha = Math.max(0, Math.min(1, ds.shipAlpha ?? 1));
                ctx.translate(cx + jitterX, shipY);
                ctx.scale(scale * stretchX, scale * stretchY);
                const proxyShip = {
                    ...ship,
                    x: 0,
                    y: 0,
                    dead: false,
                    hitFlash: ds.beamPhase > 0.45 ? (ds.beamPhase - 0.45) * 0.5 : 0,
                    angle: ship.angle || 0
                };
                draw9SShip(ctx, proxyShip, nowSec, state.equippedWeapon);
                ctx.restore();
            } else if (ds.isRescue && !ds.coreGone) {
                // Keep Prologue silent rescue core compatible
                const coreY = cy - (ds.coreLift || 0) * scale;
                const flick = 0.72 + Math.sin(nowSec * 36) * 0.28;
                ctx.save();
                ctx.translate(cx, coreY);
                ctx.rotate(nowSec * 6);
                const r = (7 + (1 - ds.beamPhase) * 3) * scale;
                ctx.fillStyle = `rgba(156, 230, 242, ${(0.35 * flick).toFixed(2)})`;
                ctx.fillRect(-r * 1.4, -r * 1.4, r * 2.8, r * 2.8);
                ctx.fillStyle = "#ffffff";
                ctx.fillRect(-r * 0.65, -r * 0.65, r * 1.3, r * 1.3);
                ctx.restore();
            }

            // 4. Vertical Cyan-White Teleportation Beam rising from the circle
            if (ds.beamPhase > 0) {
                const u = ds.beamPhase;
                const fadeEnvelope = u < 0.14 ? (u / 0.14) : (u > 0.82 ? Math.max(0, (1 - u) / 0.18) : 1);
                const beamW = Math.max(2, (1 - u * 0.55) * 46 * scale);
                const alpha = fadeEnvelope * (0.72 + Math.sin(nowSec * 18) * 0.15);
                const footY = cy + 20 * scale;

                ctx.save();
                const bg = ctx.createLinearGradient(cx - beamW, 0, cx + beamW, 0);
                bg.addColorStop(0, "rgba(156, 230, 242, 0)");
                bg.addColorStop(0.5, `rgba(215, 248, 255, ${(alpha * 0.82).toFixed(3)})`);
                bg.addColorStop(1, "rgba(156, 230, 242, 0)");
                ctx.fillStyle = bg;
                ctx.fillRect(cx - beamW, 0, beamW * 2, footY);

                // Crisp central light pillar
                ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.88).toFixed(3)})`;
                ctx.fillRect(cx - Math.max(1, beamW * 0.14), 0, Math.max(2, beamW * 0.28), footY);

                // Ascending data rings along the teleport column
                ctx.strokeStyle = `rgba(195, 244, 255, ${(alpha * 0.78).toFixed(3)})`;
                ctx.lineWidth = Math.max(1.2, 1.8 * scale);
                for (let k = 0; k < 5; k++) {
                    const prog = ((u * 2.2 + k * 0.2) % 1);
                    const ry = footY - prog * footY * 0.95;
                    const rw = beamW * (0.55 + (1 - prog) * 0.45);
                    ctx.globalAlpha = Math.sin(prog * Math.PI) * fadeEnvelope;
                    ctx.beginPath();
                    ctx.ellipse(cx, ry, rw, Math.max(2, 5 * scale), 0, 0, Math.PI * 2);
                    ctx.stroke();
                }
                ctx.restore();
            }
        }

        // === SHIP RECONSTRUCTION BEAM ON REVIVING IN REFUGIO ===
        if (state.reconstructSeq) {
            const rs = state.reconstructSeq;
            const cx = originX + rs.x * scale;
            const cy = originY + rs.y * scale;
            const u = Math.min(1, rs.t / 1.05);
            const beamW = Math.max(2, Math.sin(u * Math.PI) * 38 * scale);
            const alpha = Math.sin(u * Math.PI);

            ctx.save();
            const bg = ctx.createLinearGradient(cx - beamW, 0, cx + beamW, 0);
            bg.addColorStop(0, "rgba(156, 230, 242, 0)");
            bg.addColorStop(0.5, `rgba(220, 248, 255, ${(alpha * 0.85).toFixed(3)})`);
            bg.addColorStop(1, "rgba(156, 230, 242, 0)");
            ctx.fillStyle = bg;
            ctx.fillRect(cx - beamW, 0, beamW * 2, cy + 18 * scale);

            // Converging pixel reconstruction shards spiraling INWARD onto the ship pad!
            for (let k = 0; k < 16; k++) {
                const ang = (Math.PI * 2 * k) / 16 + u * 4.5;
                const rad = Math.max(0, (1 - u) * 78 * scale);
                const px = cx + Math.cos(ang) * rad;
                const py = cy + Math.sin(ang) * rad * 0.65 - (1 - u) * 45 * scale;
                ctx.fillStyle = k % 2 === 0 ? "#9ce6f2" : "#f4f2ea";
                ctx.globalAlpha = Math.min(1, alpha * 1.2);
                ctx.fillRect(px - 2.5, py - 2.5, 5, 5);
            }
            ctx.restore();
        }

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
        if (arenaMode === "deux" && state.deux?.letterbox > 0.01) {
            const barH = Math.round(54 * Math.min(1, state.deux.letterbox));
            mainCtx.fillStyle = "#040509";
            mainCtx.fillRect(0, 0, VIEW_W, barH);
            mainCtx.fillRect(0, VIEW_H - barH, VIEW_W, barH);
            mainCtx.fillStyle = "rgba(156, 230, 242, 0.25)";
            mainCtx.fillRect(0, barH - 1, VIEW_W, 1);
            mainCtx.fillRect(0, VIEW_H - barH, VIEW_W, 1);
        }

        if (this.flashAlpha > 0) {
            mainCtx.fillStyle = `rgba(${this.flashColor}, ${this.flashAlpha.toFixed(3)})`;
            mainCtx.fillRect(0, 0, VIEW_W, VIEW_H);
        }
    }
}
