// Props & Architecture Render Layer:
// Stations (Saphy Chibi + Giant TV, UNIDAD-M3R Stall, Escotilla, Stairs, Planters, Doors),
// Corner Surveillance Cameras, Wall Lamps, Reward Chest, Secret Alcove, Floor Traps & Explosive Barrels.

import { drawLowPolyCube } from "./entities.js";

export function drawCornerCameras(ctx, ship, arenaW, arenaH, arenaMode, nowSec) {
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
        ctx.fillStyle = "#1a1b24";
        ctx.fillRect(-10, -10, 20, 20);
        ctx.strokeStyle = "rgba(220, 214, 194, 0.35)";
        ctx.lineWidth = 1.2;
        ctx.strokeRect(-10, -10, 20, 20);
        ctx.save();
        ctx.rotate(ang);
        ctx.fillStyle = isCombat ? "rgba(232, 72, 88, 0.045)" : "rgba(232, 72, 88, 0.055)";
        ctx.beginPath();
        ctx.moveTo(8, 0);
        ctx.lineTo(isCombat ? 155 : 135, -32);
        ctx.lineTo(isCombat ? 155 : 135, 32);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#262834";
        ctx.strokeStyle = "#dcd6c2";
        ctx.lineWidth = 1.6;
        ctx.fillRect(-8, -6, 18, 12);
        ctx.strokeRect(-8, -6, 18, 12);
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

export function drawCombatCameraRecDots(ctx, ship, arenaW, arenaH, nowSec) {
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

export function drawFloorInteractables(ctx, roomProps, nowSec) {
    for (const p of roomProps) {
        if (p.kind !== "trap") continue;
        const r = p.radius;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.fillStyle = p.state === "active" ? "#42161e" : "#222530";
        ctx.fillRect(-r, -r, r * 2, r * 2);
        ctx.strokeStyle = p.state === "active"
            ? "#ff3b4e"
            : (p.state === "arming"
                ? ((Math.floor(nowSec * 18) % 2 === 0) ? "#f2cb63" : "#ff4455")
                : "#d8b458");
        ctx.lineWidth = p.state === "idle" ? 1.8 : 2.6;
        ctx.strokeRect(-r, -r, r * 2, r * 2);

        ctx.fillStyle = "#0a0b10";
        for (const [sx, sy] of [[-12, -12], [12, -12], [-12, 12], [12, 12], [0, 0]]) {
            ctx.fillRect(sx - 3, sy - 3, 6, 6);
        }
        if (p.state === "arming") {
            ctx.fillStyle = "rgba(242, 203, 99, 0.32)";
            ctx.fillRect(-r + 3, -r + 3, r * 2 - 6, r * 2 - 6);
        } else if (p.state === "active") {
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

export function drawStationProp(ctx, st, nowSec, sprites) {
    ctx.save();
    ctx.translate(st.x, st.y);
    const bob = Math.sin(nowSec * 3 + st.x * 0.02) * 2.5;
    const kind = st.propKind || "monolith";

    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.fillRect(-20, 14, 40, 10);

    if (kind === "chest") {
        ctx.restore();
        drawRewardChest(ctx, st.x, st.y, Boolean(st.claimed), nowSec);
        return;
    }

    if (kind === "vase") {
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

    if (kind === "shop") {
        ctx.fillStyle = "#181a24";
        ctx.strokeStyle = "#d8b458";
        ctx.lineWidth = 2.2;
        ctx.fillRect(-28, 2, 56, 16);
        ctx.strokeRect(-28, 2, 56, 16);
        ctx.fillStyle = "#d8b458";
        ctx.fillRect(-28, 0, 56, 4);
        if (sprites.robot?.complete && sprites.robot.naturalWidth > 0) {
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(sprites.robot, -22, -38 + bob * 0.5, 44, 44);
        } else {
            ctx.fillStyle = "#f4f2ea";
            ctx.fillRect(-10, -24, 20, 22);
        }
        ctx.restore();
        return;
    }

    if (kind === "planter") {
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
                ctx.fillStyle = "#5ea878"; ctx.fillRect(ox - 1.5, oy - 7, 3, 9);
                ctx.fillStyle = "#98dbab"; ctx.fillRect(ox - 5, oy - 9, 4, 3.5); ctx.fillRect(ox + 1, oy - 9, 4, 3.5);
            }
        } else if (stage >= 3) {
            for (const [ox, oy] of [[-11, -3], [10, -3], [0, 7]]) {
                ctx.fillStyle = "#5ea878"; ctx.fillRect(ox - 1.5, oy - 7, 3, 9);
                ctx.fillStyle = "#9ce6f2"; ctx.fillRect(ox - 4.5, oy - 12 + bob * 0.4, 9, 9);
                ctx.fillStyle = "#ffffff"; ctx.fillRect(ox - 2, oy - 9.5 + bob * 0.4, 4, 4);
            }
        }
        ctx.restore();
        return;
    }

    if (kind === "stairs") {
        ctx.fillStyle = "#090a0e";
        ctx.strokeStyle = "#dcd6c2";
        ctx.lineWidth = 2.4;
        ctx.fillRect(-66, -34, 132, 82);
        ctx.strokeRect(-66, -34, 132, 82);
        const stepColors = ["#30313d", "#262732", "#1d1e28", "#15161e", "#0e0f15", "#08090c"];
        for (let i = 0; i < stepColors.length; i++) {
            const sy = 34 - i * 11;
            ctx.fillStyle = stepColors[i]; ctx.fillRect(-58, sy, 116, 10);
            ctx.fillStyle = "rgba(220, 214, 194, 0.25)"; ctx.fillRect(-58, sy + 8, 116, 2);
        }
        ctx.fillStyle = "#dcd6c2";
        ctx.fillRect(-66, -34, 6, 82);
        ctx.fillRect(60, -34, 6, 82);
        const pulse = 0.55 + Math.sin(nowSec * 3.5) * 0.35;
        ctx.strokeStyle = `rgba(244, 242, 234, ${pulse.toFixed(2)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(-12, -14); ctx.lineTo(0, -24); ctx.lineTo(12, -14); ctx.stroke();
        ctx.restore();
        return;
    }

    if (kind === "flower_chute") {
        ctx.fillStyle = "#1a1b24";
        ctx.strokeStyle = "#dcd6c2";
        ctx.lineWidth = 2.2;
        ctx.fillRect(-16, -34, 34, 68);
        ctx.strokeRect(-16, -34, 34, 68);
        ctx.fillStyle = "#07080c";
        ctx.fillRect(-8, -20, 18, 40);
        ctx.strokeStyle = "#9ce6f2";
        ctx.lineWidth = 1.6;
        ctx.strokeRect(-8, -20, 18, 40);
        ctx.fillStyle = "rgba(156, 230, 242, 0.45)";
        ctx.fillRect(-4, -14, 8, 28);
        ctx.fillStyle = "#9ce6f2";
        ctx.fillRect(11, -28, 4, 4);
        ctx.restore();
        return;
    }

    if (kind === "armory_door") {
        ctx.fillStyle = "#161720";
        ctx.strokeStyle = st.unlocked ? "#f4f2ea" : "#7c7e8c";
        ctx.lineWidth = 2.4;
        ctx.fillRect(-16, -36, 32, 72);
        ctx.strokeRect(-16, -36, 32, 72);
        ctx.fillStyle = st.unlocked ? "rgba(244, 242, 234, 0.16)" : "rgba(232, 72, 88, 0.14)";
        ctx.fillRect(-10, -28, 20, 56);
        ctx.strokeStyle = "#08090c";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(10, 0); ctx.stroke();
        ctx.fillStyle = st.unlocked ? "#98dbab" : "#e84858";
        ctx.fillRect(-12, -32, 5, 5);
        ctx.restore();
        return;
    }

    if (kind === "greenhouse_door") {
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
        const breath = Math.sin(nowSec * 3.6);
        const hopCycle = nowSec % 2.8;
        let hopY = 0, hopSquashX = 0, hopSquashY = 0;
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
        const sprite = (isBlinking && sprites.saphyBlink?.complete && sprites.saphyBlink.naturalWidth > 0)
            ? sprites.saphyBlink
            : sprites.saphyIdle;

        const isGiantTv = st.id === "saphyniel";
        if (isGiantTv) {
            ctx.fillStyle = "#181922";
            ctx.strokeStyle = "#dcd6c2";
            ctx.lineWidth = 3;
            ctx.fillRect(-118, -76, 236, 136);
            ctx.strokeRect(-118, -76, 236, 136);
            ctx.fillStyle = "#090a0f";
            ctx.fillRect(-108, -66, 216, 114);
            ctx.strokeStyle = "rgba(220, 214, 194, 0.35)";
            ctx.lineWidth = 1.5;
            ctx.strokeRect(-108, -66, 216, 114);

            const tvGlow = ctx.createRadialGradient(0, -10, 12, 0, -10, 95);
            tvGlow.addColorStop(0, "rgba(220, 214, 194, 0.15)");
            tvGlow.addColorStop(1, "rgba(9, 10, 15, 0)");
            ctx.fillStyle = tvGlow;
            ctx.fillRect(-106, -64, 212, 110);

            ctx.fillStyle = "#22232e";
            ctx.strokeStyle = "#08090c";
            ctx.lineWidth = 2;
            ctx.fillRect(-94, 60, 188, 22);
            ctx.strokeRect(-94, 60, 188, 22);
            ctx.fillStyle = "#dcd6c2"; ctx.fillRect(-72, 66, 92, 8);
            ctx.fillStyle = "#9ce6f2"; ctx.fillRect(36, 66, 36, 8);
            ctx.fillStyle = (Math.floor(nowSec * 3) % 2 === 0) ? "#e84858" : "#5e222a";
            ctx.fillRect(92, -58, 7, 7);
            ctx.strokeStyle = "rgba(156, 230, 242, 0.45)";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            for (let wx = -96; wx <= -52; wx += 4) {
                const wy = -46 + Math.sin(nowSec * 7 + wx * 0.2) * 5;
                if (wx === -96) ctx.moveTo(wx, wy);
                else ctx.lineTo(wx, wy);
            }
            ctx.stroke();
        }

        if (sprite?.complete && sprite.naturalWidth > 0) {
            const drawH = isGiantTv ? 96 : 64;
            const drawW = Math.round(drawH * (sprite.naturalWidth / sprite.naturalHeight));
            const sx = 1 - breath * 0.025 + hopSquashX;
            const sy = 1 + breath * 0.03 + hopSquashY;
            ctx.save();
            ctx.imageSmoothingEnabled = false;
            const feetY = isGiantTv ? 45 : 22 - hopY;
            ctx.translate(0, feetY);
            ctx.scale(sx, sy);
            ctx.drawImage(sprite, -drawW / 2, -drawH, drawW, drawH);
            ctx.restore();
            if (isGiantTv) {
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
    drawLowPolyCube(ctx, 0, 0, 22, st.color, "#0e0f15", "#08090c");
    ctx.restore();
}
