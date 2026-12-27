// Room Fixtures Render Layer: Corner Cameras, Wall Lamps, Doors, Chests, Dungeon Gates, Traps & Barrels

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

export function drawRewardChest(ctx, x, y, opened, nowSec) {
    ctx.save();
    ctx.translate(x, y);
    if (!opened) {
        const pulse = 0.25 + Math.sin(nowSec * 5) * 0.12;
        ctx.fillStyle = `rgba(229, 193, 88, ${pulse.toFixed(2)})`;
        ctx.fillRect(-26, -18, 52, 38);
    }
    ctx.fillStyle = "#26211a";
    ctx.strokeStyle = "#08090c";
    ctx.lineWidth = 2.4;
    ctx.fillRect(-18, -4, 36, 20);
    ctx.strokeRect(-18, -4, 36, 20);
    ctx.fillStyle = "#e5c158";
    ctx.fillRect(-18, -4, 36, 4);
    ctx.fillRect(-14, -4, 4, 20);
    ctx.fillRect(10, -4, 4, 20);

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
