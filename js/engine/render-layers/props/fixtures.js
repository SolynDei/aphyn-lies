// Room Fixtures Render Layer: Corner Cameras, Wall Lamps, Doors, Chests, Dungeon Gates, Traps & Barrels
import { CHEST_PALETTE, CHEST_SPRITES, CHEST_TIER_META, resolveChestTier } from "../../../data/chest-sprites.js";

const _chestCanvasCache = new Map();

function getChestCanvas(tier, isOpen) {
    const key = `${tier}:${isOpen ? "open" : "closed"}`;
    if (_chestCanvasCache.has(key)) return _chestCanvasCache.get(key);
    if (typeof document === "undefined" || typeof document.createElement !== "function") return null;
    const rows = CHEST_SPRITES[tier]?.[isOpen ? "open" : "closed"];
    if (!rows) return null;
    const c = document.createElement("canvas");
    c.width = 24;
    c.height = 20;
    const cx = c.getContext("2d");
    if (!cx) return null;
    for (let y = 0; y < rows.length; y++) {
        const row = rows[y];
        for (let x = 0; x < row.length; x++) {
            const col = CHEST_PALETTE[row[x]];
            if (!col) continue;
            cx.fillStyle = col;
            cx.fillRect(x, y, 1, 1);
        }
    }
    _chestCanvasCache.set(key, c);
    return c;
}

function drawChestDirect(ctx, rows, w, h) {
    const sw = w / 24;
    const sh = h / 20;
    const ox = -w * 0.5;
    const oy = -h * 0.56;
    for (let y = 0; y < rows.length; y++) {
        const row = rows[y];
        for (let x = 0; x < row.length; x++) {
            const col = CHEST_PALETTE[row[x]];
            if (!col) continue;
            ctx.fillStyle = col;
            ctx.fillRect(ox + x * sw, oy + y * sh, sw, sh);
        }
    }
}

export function drawCornerCameras(ctx, ship, arenaW, arenaH, arenaMode, nowSec, camerasAwake = true, camWakeCount = -1) {
    const cInset = (arenaW >= 360 && arenaMode !== "refugio") ? 74 : 46;
    const cams = arenaMode === "refugio"
        ? (arenaW > 700
            ? [
                [-294, -272], [294, -272],
                [306, 516],   [-306, 516],
                [-956, -262], [-956, 202],
                [488, -482],  [968, -86],
                [488, 504],   [968, 92]
            ]
            : [[-516, -256], [516, -256], [516, 256], [-516, 256]])
        : [
            [-arenaW + cInset, -arenaH + cInset], [arenaW - cInset, -arenaH + cInset],
            [arenaW - cInset, arenaH - cInset],   [-arenaW + cInset, arenaH - cInset]
        ];
    const isCombat = arenaMode === "combat" || arenaMode === "chess";
    for (let idx = 0; idx < cams.length; idx++) {
        const [cx, cy] = cams[idx];
        const thisAwake = camWakeCount >= 0 ? (idx < camWakeCount) : Boolean(camerasAwake);
        const ang = thisAwake ? Math.atan2(ship.y - cy, ship.x - cx) : (cx < 0 ? 0.85 : Math.PI - 0.85);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.fillStyle = "#1a1b24";
        ctx.fillRect(-10, -10, 20, 20);
        ctx.strokeStyle = thisAwake ? "rgba(220, 214, 194, 0.35)" : "rgba(120, 124, 138, 0.22)";
        ctx.lineWidth = 1.2;
        ctx.strokeRect(-10, -10, 20, 20);
        ctx.save();
        ctx.rotate(ang);
        if (thisAwake) {
            ctx.fillStyle = isCombat ? "rgba(232, 72, 88, 0.045)" : "rgba(232, 72, 88, 0.062)";
            ctx.beginPath();
            ctx.moveTo(8, 0);
            ctx.lineTo(isCombat ? 155 : 135, -32);
            ctx.lineTo(isCombat ? 155 : 135, 32);
            ctx.closePath();
            ctx.fill();
        }
        ctx.fillStyle = thisAwake ? "#262834" : "#181a22";
        ctx.strokeStyle = thisAwake ? "#dcd6c2" : "#5e6270";
        ctx.lineWidth = 1.6;
        ctx.fillRect(-8, -6, 18, 12);
        ctx.strokeRect(-8, -6, 18, 12);
        ctx.fillStyle = "#08090c";
        ctx.fillRect(8, -4, 4, 8);
        if (thisAwake && (camWakeCount >= 0 || Math.floor(nowSec * 2.5 + cx) % 2 === 0)) {
            ctx.fillStyle = "#ff4455";
            ctx.fillRect(3, -3, 3, 3);
        }
        ctx.restore();
        ctx.restore();
    }
}

export function drawCombatCameraRecDots(ctx, ship, arenaW, arenaH, nowSec) {
    const cInset = arenaW >= 360 ? 74 : 46;
    const cPos = [
        [-arenaW + cInset, -arenaH + cInset], [arenaW - cInset, -arenaH + cInset],
        [-arenaW + cInset, arenaH - cInset],  [arenaW - cInset, arenaH - cInset]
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

export function drawWallLamps(ctx, lamps) {
    if (!lamps?.length) return;
    for (const l of lamps) {
        ctx.save();
        ctx.translate(l.x, l.y);
        const nx = l.nx || 0, ny = l.ny || 0;
        if (l.broken) {
            ctx.fillStyle = "#121319";
            ctx.fillRect(-4, -4, 8, 8);
            ctx.strokeStyle = "#3a3b45";
            ctx.lineWidth = 1.4;
            ctx.strokeRect(-4, -4, 8, 8);
        } else {
            ctx.fillStyle = "#2b2d3a";
            ctx.fillRect(-nx * 5 - 3, -ny * 5 - 3, 6, 6);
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

export function drawDoors(ctx, doors) {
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
}

export function drawSecretAlcoveCache(ctx, alc, nowSec) {
    if (!alc?.opened || alc.claimed) return;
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

export function drawRewardChest(ctx, x, y, opened, nowSec, tierOrChest = null) {
    const tier = resolveChestTier(tierOrChest);
    const meta = CHEST_TIER_META[tier] || CHEST_TIER_META.normal;
    const openT = (tierOrChest && typeof tierOrChest === "object" && Number.isFinite(tierOrChest.openT))
        ? tierOrChest.openT
        : (opened ? 1.0 : 0);

    const w = tier === "elite" ? 56 : (tier === "boon" ? 54 : (tier === "special" ? 52 : 48));
    const h = Math.round(w * (20 / 24));

    ctx.save();
    ctx.translate(x, y);

    // Grounded elliptical shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.48)";
    ctx.beginPath();
    ctx.ellipse(0, h * 0.34, w * 0.48, h * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pulsing tiered aura before opening (plus orbiting diamond glint motes on Special/Elite!)
    if (!opened) {
        const pulse = 0.24 + Math.sin(nowSec * (tier === "elite" ? 5.6 : 4.2)) * 0.11;
        const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, w * 0.92);
        grad.addColorStop(0, `rgba(${meta.auraRgb}, ${(pulse * 1.15).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${meta.auraRgb}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(0, 0, w * 0.92, 0, Math.PI * 2); ctx.fill();

        if (tier === "boon") {
            // Saphyniel's signature twinkling 4-point hair sparkles orbiting softly!
            for (let i = 0; i < 4; i++) {
                const ph = nowSec * 2.1 + i * (Math.PI * 0.5);
                const sx = Math.cos(ph) * (w * 0.58);
                const sy = Math.sin(ph) * (h * 0.34) - 8;
                const blink = 0.45 + 0.55 * Math.abs(Math.sin(nowSec * 4.2 + i * 1.7));
                const arm = (i % 2 === 0 ? 5 : 4) * (0.75 + blink * 0.25);
                ctx.save();
                ctx.globalAlpha = blink;
                ctx.fillStyle = i % 2 === 0 ? "#fcfaf2" : "#ffe88e";
                ctx.fillRect(sx - 1, sy - arm, 2, arm * 2);
                ctx.fillRect(sx - arm, sy - 1, arm * 2, 2);
                ctx.restore();
            }
        } else if (tier !== "normal") {
            const count = tier === "elite" ? 4 : 2;
            for (let i = 0; i < count; i++) {
                const a = nowSec * (tier === "elite" ? 2.4 : 1.7) + (i * Math.PI * 2) / count;
                const mx = Math.cos(a) * (w * 0.54);
                const my = Math.sin(a) * (h * 0.38) - 4;
                ctx.fillStyle = meta.sparkColor;
                ctx.fillRect(mx - 2, my - 2, 4, 4);
            }
        }
    }

    // Opening choreography: Stage 1 anticipation squash-stretch (0..0.14s) -> Stage 2 lid open + diagonal light fan rays (0.14..0.92s)
    let sx = 1;
    let sy = 1;
    let oy = 0;
    const showOpen = Boolean(opened && openT >= 0.13);
    if (opened && openT < 0.34) {
        if (openT < 0.08) {
            const u = openT / 0.08;
            sx = 1 + u * 0.18;
            sy = 1 - u * 0.20;
            oy = u * 3.5;
        } else if (openT < 0.18) {
            const u = (openT - 0.08) / 0.10;
            sx = 1.18 - u * 0.26;
            sy = 0.80 + u * 0.34;
            oy = 3.5 - u * 9.5;
        } else {
            const u = (openT - 0.18) / 0.16;
            const settle = 1 - u;
            sx = 1 - settle * 0.08;
            sy = 1 + settle * 0.14;
            oy = -settle * 6.0;
        }
    } else if (!opened) {
        sy = 1 + Math.sin(nowSec * 3.4) * 0.025;
        sx = 1 - Math.sin(nowSec * 3.4) * 0.015;
    }

    // Volumetric angled diagonal light fan rays erupting from open lid!
    if (showOpen && openT < 0.92) {
        const rayT = (openT - 0.13) / 0.79;
        const rayFade = Math.max(0, Math.sin(rayT * Math.PI) * (1 - rayT * 0.35));
        ctx.save();
        ctx.globalAlpha = rayFade;
        const rayCount = (tier === "elite" || tier === "boon") ? 5 : (tier === "special" ? 4 : 3);
        const rayH = (tier === "elite" ? 112 : (tier === "boon" ? 106 : (tier === "special" ? 92 : 76))) * (0.65 + rayT * 0.45);
        for (let r = 0; r < rayCount; r++) {
            const spread = ((r - (rayCount - 1) * 0.5) * 0.34) + Math.sin(nowSec * 3.5 + r) * 0.04;
            ctx.save();
            ctx.translate(0, -6);
            ctx.rotate(spread);
            const halfW = 7 + (r % 2) * 3;
            const grad = ctx.createLinearGradient(0, 0, 0, -rayH);
            grad.addColorStop(0, meta.rayTop);
            grad.addColorStop(0.55, meta.rayMid);
            grad.addColorStop(1, "rgba(0,0,0,0)");
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.moveTo(-4, 0);
            ctx.lineTo(-halfW * 2.2, -rayH);
            ctx.lineTo(halfW * 2.2, -rayH);
            ctx.lineTo(4, 0);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }
        ctx.restore();
    }

    // Draw crisp 24x20 pixel-art chest sprite!
    ctx.save();
    ctx.translate(0, oy);
    ctx.scale(sx, sy);
    const cached = getChestCanvas(tier, showOpen);
    const rows = CHEST_SPRITES[tier]?.[showOpen ? "open" : "closed"];
    if (cached && typeof ctx.drawImage === "function") {
        const prevSmooth = ctx.imageSmoothingEnabled;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(cached, -w * 0.5, -h * 0.56, w, h);
        ctx.imageSmoothingEnabled = prevSmooth;
    } else if (rows) {
        drawChestDirect(ctx, rows, w, h);
    }

    // Lock spark flash right as clasp pops open (0.09..0.26s)
    if (opened && openT >= 0.09 && openT < 0.26) {
        const f = 1 - (openT - 0.09) / 0.17;
        const fr = (tier === "elite" ? 26 : (tier === "boon" ? 24 : 18)) * f;
        ctx.fillStyle = "#fcfaf2";
        ctx.fillRect(-fr, -2, fr * 2, 4);
        ctx.fillRect(-2, -fr, 4, fr * 2);
    }
    ctx.restore();

    // Saphyniel's floating animated Angel Halo hovering above her Boon Reliquary Chest!
    if (tier === "boon" && (!opened || openT < 0.85)) {
        const rise = opened ? Math.max(0, (openT - 0.08) * 42) : 0;
        const alpha = opened ? Math.max(0, 1 - Math.max(0, (openT - 0.18) / 0.67)) : 1;
        const haloBob = Math.sin(nowSec * 3.0) * 2.8;
        const haloY = -h * 0.56 - 9 + haloBob - rise;
        const rx = 16 + (opened ? rise * 0.25 : 0);
        const ry = 4.6 + (opened ? rise * 0.06 : 0);
        ctx.save();
        ctx.globalAlpha = alpha;
        // Soft celestial outer ring
        ctx.fillStyle = "rgba(180, 184, 224, 0.36)";
        ctx.beginPath(); ctx.ellipse(0, haloY, rx + 3, ry + 2.2, 0, 0, Math.PI * 2); ctx.fill();
        // Crisp Saphyniel white-gold pixelated ellipse halo
        ctx.strokeStyle = "#090b12";
        ctx.lineWidth = 4.2;
        ctx.beginPath(); ctx.ellipse(0, haloY, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = "#fcfaf2";
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.ellipse(0, haloY, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
        // Tiny golden star diamond glinting around the halo ring
        const ga = nowSec * 2.6;
        const gx = Math.cos(ga) * rx;
        const gy = haloY + Math.sin(ga) * ry;
        ctx.fillStyle = "#ffe88e";
        ctx.fillRect(gx - 2, gy - 2, 4, 4);
        ctx.fillStyle = "#fcfaf2";
        ctx.fillRect(gx - 1, gy - 1, 2, 2);
        ctx.restore();
    }

    ctx.restore();
}

export function drawDungeonGates(ctx, dungeon, nowSec) {
    if (!dungeon?.rooms) return;
    const pulse = 0.65 + Math.sin(nowSec * 9) * 0.35;
    for (const rm of dungeon.rooms) {
        if (!rm.gates?.length) continue;
        for (const gt of rm.gates) {
            if (!gt.closed) continue;
            ctx.save();
            const bx = gt.horiz ? (gt.cx - 64) : (gt.x0 + 3);
            const by = gt.horiz ? (gt.y0 + 3) : (gt.cy - 64);
            const bw = gt.horiz ? 128 : (gt.x1 - gt.x0 - 6);
            const bh = gt.horiz ? (gt.y1 - gt.y0 - 6) : 128;

            ctx.fillStyle = `rgba(255, 56, 76, ${(0.22 + pulse * 0.2).toFixed(2)})`;
            ctx.fillRect(bx, by, bw, bh);

            ctx.strokeStyle = gt.isStairsExit ? "#e5c158" : "#ff4d5f";
            ctx.lineWidth = 2.4;
            ctx.strokeRect(bx, by, bw, bh);

            ctx.fillStyle = gt.isStairsExit ? "#ffe596" : "#ff7080";
            if (gt.horiz) {
                ctx.fillRect(bx + 2, gt.cy - 4, bw - 4, 2.5);
                ctx.fillRect(bx + 2, gt.cy + 2, bw - 4, 2.5);
            } else {
                ctx.fillRect(gt.cx - 4, by + 2, 2.5, bh - 4);
                ctx.fillRect(gt.cx + 2, by + 2, 2.5, bh - 4);
            }
            ctx.restore();
        }
    }
}

export function drawFloorInteractables(ctx, roomProps, nowSec) {
    for (const p of roomProps) {
        if (p.kind !== "trap") continue;
        const r = p.radius;
        const spOff = Math.round(r * 0.54);
        ctx.save();
        ctx.translate(p.x, p.y);

        if (p.disabled) ctx.globalAlpha = 0.42;
        ctx.fillStyle = p.disabled ? "#1b1e28" : (p.state === "active" ? "#42161e" : "#222633");
        ctx.fillRect(-r + 1, -r + 1, r * 2 - 2, r * 2 - 2);
        ctx.strokeStyle = "rgba(10, 11, 16, 0.72)";
        ctx.lineWidth = 2;
        ctx.strokeRect(-r + 4, -r + 4, r * 2 - 8, r * 2 - 8);
        ctx.strokeStyle = p.disabled
            ? "#4b4e5c"
            : (p.state === "active"
                ? "#ff3b4e"
                : (p.state === "arming"
                    ? ((Math.floor(nowSec * 18) % 2 === 0) ? "#f2cb63" : "#ff4455")
                    : "#d8b458"));
        ctx.lineWidth = (p.disabled || p.state === "idle") ? 1.8 : 2.8;
        ctx.strokeRect(-r + 1, -r + 1, r * 2 - 2, r * 2 - 2);

        const holes = [[-spOff, -spOff], [spOff, -spOff], [-spOff, spOff], [spOff, spOff], [0, 0]];
        ctx.fillStyle = "#0a0b10";
        for (const [sx, sy] of holes) {
            ctx.fillRect(sx - 4, sy - 4, 8, 8);
        }
        if (!p.disabled && p.state === "arming") {
            ctx.fillStyle = "rgba(242, 203, 99, 0.34)";
            ctx.fillRect(-r + 4, -r + 4, r * 2 - 8, r * 2 - 8);
        } else if (!p.disabled && p.state === "active") {
            for (const [sx, sy] of holes) {
                ctx.fillStyle = "#ff3b4e";
                ctx.beginPath();
                ctx.moveTo(sx, sy - 11); ctx.lineTo(sx + 7, sy + 6); ctx.lineTo(sx - 7, sy + 6);
                ctx.closePath(); ctx.fill();
                ctx.fillStyle = "#ffffff";
                ctx.fillRect(sx - 1.5, sy - 6, 3, 6);
            }
        }
        ctx.restore();
    }
}

export function drawExplosiveBarrels(ctx, roomProps, nowSec) {
    for (const p of roomProps) {
        if (p.kind !== "barrel" || p.exploded) continue;
        const blink = p.hitFlash > 0 || (p.fuseTimer > 0 && Math.floor(nowSec * 24) % 2 === 0);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.fillStyle = blink ? "#ffffff" : "#c9383e";
        ctx.strokeStyle = "#08090c";
        ctx.lineWidth = 2.2;
        ctx.fillRect(-12, -14, 24, 28);
        ctx.strokeRect(-12, -14, 24, 28);
        ctx.fillStyle = blink ? "#ff9b42" : "#f2cb63";
        ctx.fillRect(-11, -5, 22, 10);
        ctx.fillStyle = "#08090c";
        ctx.fillRect(-5, -3, 10, 6);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(-2, -1.5, 4, 3);
        ctx.restore();
    }
}
