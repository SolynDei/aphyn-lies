// Props & Architecture Render Layer:
// Stations (Saphy Chibi + Giant TV, UNIDAD-M3R Stall, Escotilla, Stairs, Planters, Doors),
// Corner Surveillance Cameras, Wall Lamps, Reward Chest, Secret Alcove, Floor Traps & Explosive Barrels.

import { drawLowPolyCube } from "./entities.js";

export function drawCornerCameras(ctx, ship, arenaW, arenaH, arenaMode, nowSec, camerasAwake = true) {
    const cInset = (arenaW >= 360 && arenaMode !== "refugio") ? 74 : 46;
    const cams = arenaMode === "refugio"
        ? (arenaW > 700
            ? [
                // Unified Lunar Base: Surveillance cameras mounted cleanly inside the beveled/domed wing corners!
                [-294, -272], [294, -272],    // Central Hall
                [-956, -262], [-956, 202],    // West Monitoring Wing
                [-306, 516],  [306, 516],     // South Lounge Wing
                [488, -482],  [968, -86],     // NE Lunar Greenhouse
                [488, 504],   [968, 92]       // SE Armory Wing
            ]
            : [[-516, -256], [516, -256], [-516, 256], [516, 256]])
        : [
            [-arenaW + cInset, -arenaH + cInset], [arenaW - cInset, -arenaH + cInset],
            [-arenaW + cInset, arenaH - cInset],  [arenaW - cInset, arenaH - cInset]
        ];
    const isCombat = arenaMode === "combat" || arenaMode === "chess";
    for (const [cx, cy] of cams) {
        const ang = camerasAwake ? Math.atan2(ship.y - cy, ship.x - cx) : (cx < 0 ? 0.85 : Math.PI - 0.85);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.fillStyle = "#1a1b24";
        ctx.fillRect(-10, -10, 20, 20);
        ctx.strokeStyle = camerasAwake ? "rgba(220, 214, 194, 0.35)" : "rgba(120, 124, 138, 0.22)";
        ctx.lineWidth = 1.2;
        ctx.strokeRect(-10, -10, 20, 20);
        ctx.save();
        ctx.rotate(ang);
        if (camerasAwake) {
            ctx.fillStyle = isCombat ? "rgba(232, 72, 88, 0.045)" : "rgba(232, 72, 88, 0.055)";
            ctx.beginPath();
            ctx.moveTo(8, 0);
            ctx.lineTo(isCombat ? 155 : 135, -32);
            ctx.lineTo(isCombat ? 155 : 135, 32);
            ctx.closePath();
            ctx.fill();
        }
        ctx.fillStyle = camerasAwake ? "#262834" : "#181a22";
        ctx.strokeStyle = camerasAwake ? "#dcd6c2" : "#5e6270";
        ctx.lineWidth = 1.6;
        ctx.fillRect(-8, -6, 18, 12);
        ctx.strokeRect(-8, -6, 18, 12);
        ctx.fillStyle = "#08090c";
        ctx.fillRect(8, -4, 4, 8);
        if (camerasAwake && Math.floor(nowSec * 2.5 + cx) % 2 === 0) {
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

            // Laser-iron lockdown beams spanning flush wall-to-wall across the channel
            ctx.fillStyle = `rgba(255, 56, 76, ${(0.22 + pulse * 0.2).toFixed(2)})`;
            ctx.fillRect(bx, by, bw, bh);

            ctx.strokeStyle = gt.isStairsExit ? "#e5c158" : "#ff4d5f";
            ctx.lineWidth = 2.4;
            ctx.strokeRect(bx, by, bw, bh);

            // Crisp glowing energy bars inside the gate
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
        const r = p.radius; // Exact 32px -> 64×64 chessboard square!
        const spOff = Math.round(r * 0.54);
        ctx.save();
        ctx.translate(p.x, p.y);

        // Flush full-tile metallic trap plate matching exact 64×64 chessboard tile
        if (p.disabled) ctx.globalAlpha = 0.42;
        ctx.fillStyle = p.disabled ? "#1b1e28" : (p.state === "active" ? "#42161e" : "#222633");
        ctx.fillRect(-r + 1, -r + 1, r * 2 - 2, r * 2 - 2);
        // Subtle recessed inner bevel matching chessboard square geometry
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
        // Handcrafted Octagonal Wood & Copper Botanical Planter Bed!
        const stage = st.stage || 0;
        const watered = Boolean(st.watered);
        const drawOct = (w, h, b) => {
            ctx.beginPath();
            ctx.moveTo(-w + b, -h); ctx.lineTo(w - b, -h); ctx.lineTo(w, -h + b);
            ctx.lineTo(w, h - b);   ctx.lineTo(w - b, h);  ctx.lineTo(-w + b, h);
            ctx.lineTo(-w, h - b);  ctx.lineTo(-w, -h + b);
            ctx.closePath();
        };
        ctx.fillStyle = "rgba(0,0,0,0.42)";
        ctx.save(); ctx.translate(2, 4); drawOct(31, 22, 7); ctx.fill(); ctx.restore();

        // Warm cedar wood frame + copper corner rivets
        drawOct(31, 22, 7);
        ctx.fillStyle = "#593d2b"; ctx.fill();
        ctx.strokeStyle = "#120e0b"; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = "#c9935b";
        for (const [cx, cy] of [[-24, -18], [24, -18], [-24, 18], [24, 18]]) {
            ctx.fillRect(cx - 2, cy - 2, 4, 4);
        }

        // Rich loamy lunar soil bed
        drawOct(25, 16, 5);
        ctx.fillStyle = watered ? "#1d1410" : "#33251d"; ctx.fill();
        ctx.strokeStyle = "#241913"; ctx.lineWidth = 1.2; ctx.stroke();
        // Furrows & soil granules
        ctx.fillStyle = watered ? "#120b09" : "#261b15";
        ctx.fillRect(-19, -8, 38, 3);
        ctx.fillRect(-19, 4, 38, 3);
        // Tiny moisture indicator crystal on rim
        ctx.fillStyle = watered ? "#6ee7ff" : "#5e5850";
        ctx.fillRect(24, -2, 4, 4);

        if (stage === 1) {
            for (const [ox, oy] of [[-12, -6], [10, -6], [-1, 6]]) {
                ctx.fillStyle = "#dfd8c6";
                ctx.beginPath(); ctx.arc(ox, oy, 2.4, 0, Math.PI * 2); ctx.fill();
            }
        } else if (stage === 2) {
            for (const [ox, oy] of [[-12, -3], [11, -3], [0, 7]]) {
                ctx.fillStyle = "#4d9468"; ctx.fillRect(ox - 1.5, oy - 8, 3, 10);
                ctx.fillStyle = "#8ce0a8";
                ctx.beginPath(); ctx.ellipse(ox - 4, oy - 7, 4, 2.2, -0.4, 0, Math.PI * 2); ctx.fill();
                ctx.beginPath(); ctx.ellipse(ox + 4, oy - 7, 4, 2.2, 0.4, 0, Math.PI * 2); ctx.fill();
            }
        } else if (stage >= 3) {
            for (const [ox, oy] of [[-12, -3], [11, -3], [0, 7]]) {
                const sway = bob * 0.45;
                ctx.fillStyle = "#4d9468"; ctx.fillRect(ox - 1.5, oy - 9, 3, 11);
                ctx.fillStyle = "#76c893";
                ctx.fillRect(ox - 5, oy - 4, 4, 2.5); ctx.fillRect(ox + 1, oy - 4, 4, 2.5);
                // 4-petal glowing Lunar Blossom
                ctx.fillStyle = "rgba(156, 230, 242, 0.28)";
                ctx.beginPath(); ctx.arc(ox, oy - 10 + sway, 9, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = "#9ce6f2";
                for (const [px, py] of [[0, -4.5], [4.5, 0], [0, 4.5], [-4.5, 0]]) {
                    ctx.beginPath(); ctx.arc(ox + px, oy - 10 + sway + py, 3.2, 0, Math.PI * 2); ctx.fill();
                }
                ctx.fillStyle = "#fff8dc";
                ctx.beginPath(); ctx.arc(ox, oy - 10 + sway, 2.5, 0, Math.PI * 2); ctx.fill();
            }
        }
        ctx.restore();
        return;
    }

    if (kind === "stairs") {
        // Monumental Arched Bunker Stairwell with Stone Balustrades, Velvet Runner & Brass Sconces!
        ctx.fillStyle = "#07080c";
        ctx.beginPath();
        ctx.moveTo(-64, 48); ctx.lineTo(-64, -22);
        ctx.quadraticCurveTo(0, -46, 64, -22);
        ctx.lineTo(64, 48); ctx.closePath();
        ctx.fill();

        const stepColors = ["#353847", "#2b2e3b", "#222430", "#191b24", "#11131a", "#0a0b10"];
        for (let i = 0; i < stepColors.length; i++) {
            const sy = 34 - i * 11;
            const inset = i * 1.5;
            ctx.fillStyle = stepColors[i];
            ctx.fillRect(-56 + inset, sy, 112 - inset * 2, 10);
            // Velvet burgundy carpet runner descending down the steps
            ctx.fillStyle = i < 4 ? "#4a2a33" : "#2b171d";
            ctx.fillRect(-26 + inset * 0.5, sy, 52 - inset, 10);
            ctx.fillStyle = "rgba(229, 193, 88, 0.35)";
            ctx.fillRect(-56 + inset, sy + 8.5, 112 - inset * 2, 1.5);
        }
        // Carved stone balustrades + brass newel posts
        for (const sx of [-66, 56]) {
            ctx.fillStyle = "#3a3d4d";
            ctx.strokeStyle = "#101218";
            ctx.lineWidth = 1.8;
            ctx.fillRect(sx, -28, 10, 76);
            ctx.strokeRect(sx, -28, 10, 76);
            ctx.fillStyle = "#d8b458";
            ctx.beginPath(); ctx.arc(sx + 5, 44, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.arc(sx + 5, -26, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        const pulse = 0.55 + Math.sin(nowSec * 3.5) * 0.35;
        ctx.strokeStyle = `rgba(244, 236, 214, ${pulse.toFixed(2)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(-11, -13); ctx.lineTo(0, -23); ctx.lineTo(11, -13); ctx.stroke();
        ctx.restore();
        return;
    }

    if (kind === "flower_chute") {
        // Pneumatic Brass & Glass Botanical Flower Chute mounted on the West Monitoring Wall!
        const active = st.icon !== "scan";
        ctx.fillStyle = "rgba(0,0,0,0.45)";
        ctx.fillRect(-16, -34, 38, 72);
        // Brass mounting backplate
        ctx.fillStyle = "#2b2f3d";
        ctx.strokeStyle = active ? "#d8b458" : "#5e6270";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-15, -28); ctx.lineTo(12, -34); ctx.lineTo(18, -26);
        ctx.lineTo(18, 26);   ctx.lineTo(12, 34);  ctx.lineTo(-15, 28);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Cylindrical glass petal chamber
        ctx.fillStyle = "#0a0d14";
        ctx.fillRect(-7, -20, 17, 40);
        ctx.strokeStyle = active ? "#9ce6f2" : "#4a5060";
        ctx.lineWidth = 1.6;
        ctx.strokeRect(-7, -20, 17, 40);
        if (active) {
            const gl = 0.35 + Math.sin(nowSec * 4) * 0.18;
            ctx.fillStyle = `rgba(156, 230, 242, ${gl.toFixed(2)})`;
            ctx.fillRect(-4, -15, 11, 30);
            // Floating cyan petal motes inside glass tube
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(-1, -6 + Math.sin(nowSec * 3) * 7, 4, 4);
            ctx.fillStyle = "#9ce6f2";
            ctx.fillRect(10, -27, 4, 4);
        } else {
            ctx.fillStyle = "#484c59";
            ctx.fillRect(10, -27, 4, 4);
        }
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

    if (kind === "dormant_chassis") {
        // Dormant or shattered identical 9S ship hull under lunar dust (Prologue Vault!)
        ctx.save();
        ctx.rotate(st.broken ? 0.42 : (st.x < 0 ? Math.PI / 2 : -Math.PI / 2));
        ctx.fillStyle = st.broken ? "#383b46" : "#5e6270";
        ctx.strokeStyle = "#08090c";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -19); ctx.lineTo(10, 4); ctx.lineTo(0, 14); ctx.lineTo(-10, 4);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        if (st.broken) {
            ctx.strokeStyle = "#161820";
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(-6, -4); ctx.lineTo(7, 5); ctx.stroke();
            ctx.fillStyle = "#484c59";
            ctx.fillRect(11, -7, 5, 5); ctx.fillRect(-14, 6, 4, 4);
        } else {
            ctx.fillStyle = "#08090c";
            ctx.beginPath(); ctx.arc(0, 2, 3, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
        ctx.restore();
        return;
    }

    if (kind === "pulse_pickup") {
        // Calibrated Pulse Module resting on the empty Refugio rug!
        const glow = 0.45 + Math.sin(nowSec * 4.2) * 0.25;
        ctx.fillStyle = `rgba(244, 242, 234, ${(glow * 0.35).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = `rgba(156, 230, 242, ${glow.toFixed(2)})`;
        ctx.lineWidth = 1.8;
        ctx.strokeRect(-18, -18 + bob * 0.5, 36, 36);
        ctx.fillStyle = "#f4f2ea";
        ctx.strokeStyle = "#08090c";
        ctx.lineWidth = 2;
        ctx.fillRect(-10, -6 + bob * 0.5, 20, 12);
        ctx.strokeRect(-10, -6 + bob * 0.5, 20, 12);
        ctx.fillStyle = "#9ce6f2";
        ctx.fillRect(-4, -2 + bob * 0.5, 8, 4);
        ctx.restore();
        return;
    }

    if (kind === "sealed_gate") {
        // Physical laser-seal gate (supports vertical E/W gates AND horizontal N/S gates!)
        const pulse = 0.55 + Math.sin(nowSec * 5) * 0.3;
        const beamCol = st.color || "#9ce6f2";
        const isHoriz = Boolean(st.horizontal);
        ctx.save();
        if (isHoriz) ctx.rotate(Math.PI / 2);
        const span = isHoriz ? 114 : 50;
        ctx.fillStyle = "#181a24";
        ctx.strokeStyle = "#dcd6c2";
        ctx.lineWidth = 2;
        ctx.fillRect(-14, -span - 16, 28, 16); ctx.strokeRect(-14, -span - 16, 28, 16);
        ctx.fillRect(-14, span, 28, 16);       ctx.strokeRect(-14, span, 28, 16);
        ctx.fillStyle = st.horizontal ? "rgba(229, 193, 88, 0.22)" : `rgba(156, 230, 242, ${(pulse * 0.25).toFixed(2)})`;
        ctx.fillRect(-9, -span, 18, span * 2);
        ctx.strokeStyle = beamCol;
        ctx.globalAlpha = pulse;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-4, -span); ctx.lineTo(-4, span);
        ctx.moveTo(4, -span);  ctx.lineTo(4, span);
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#ff4455";
        ctx.fillRect(-4, -span - 12, 8, 8);
        ctx.restore();
        ctx.restore();
        return;
    }

    if (kind === "armory_weapon" || kind === "armory_skill") {
        // Hades II-style Stepped Octagonal Shrine Pedestal!
        const equipped = Boolean(st.equipped);
        const unlocked = st.unlocked !== false;
        const glowCol = equipped ? "#e5c158" : (unlocked ? "#9ce6f2" : "#6e7285");
        const pulse = 0.35 + Math.sin(nowSec * 3.8 + st.x * 0.02) * 0.2;

        const drawOctBase = (rx, ry, b) => {
            ctx.beginPath();
            ctx.moveTo(-rx + b, -ry); ctx.lineTo(rx - b, -ry); ctx.lineTo(rx, -ry + b);
            ctx.lineTo(rx, ry - b);   ctx.lineTo(rx - b, ry);  ctx.lineTo(-rx + b, ry);
            ctx.lineTo(-rx, ry - b);  ctx.lineTo(-rx, -ry + b);
            ctx.closePath();
        };
        ctx.fillStyle = "rgba(0,0,0,0.45)";
        ctx.save(); ctx.translate(2, 4); drawOctBase(29, 23, 8); ctx.fill(); ctx.restore();

        drawOctBase(29, 23, 8);
        ctx.fillStyle = "#191c26"; ctx.fill();
        ctx.strokeStyle = glowCol; ctx.lineWidth = equipped ? 2.6 : 1.8; ctx.stroke();

        // Inner engraved brass/cyan holo-ring
        ctx.strokeStyle = equipped ? "rgba(229, 193, 88, 0.45)" : "rgba(156, 230, 242, 0.25)";
        ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.arc(0, -2, 16, 0, Math.PI * 2); ctx.stroke();

        if (equipped || unlocked) {
            ctx.fillStyle = equipped ? `rgba(229, 193, 88, ${(pulse * 0.55).toFixed(2)})` : `rgba(156, 230, 242, ${(pulse * 0.35).toFixed(2)})`;
            ctx.beginPath(); ctx.arc(0, -4, 22, 0, Math.PI * 2); ctx.fill();
        }

        // Floating physical module silhouette (High-craft YoRHa / NieR pixel-art sprites for ALL weapons & skills!)
        ctx.save();
        ctx.translate(0, -5 + bob * 0.6);
        ctx.fillStyle = unlocked ? "#f4f2ea" : "#4b4e5e";
        ctx.strokeStyle = "#08090c";
        ctx.lineWidth = 1.9;
        if (st.weaponId === "pulse") {
            // Pulso Estándar: Sleek YoRHa Ivory & Obsidian Pulse Carbine + glowing cyan rail + gold sight!
            ctx.fillStyle = unlocked ? "#191c26" : "#3a3d4c";
            ctx.fillRect(-15, -1, 24, 7); ctx.strokeRect(-15, -1, 24, 7);
            // Angled tactical grip
            ctx.beginPath(); ctx.moveTo(-11, 5); ctx.lineTo(-15, 11); ctx.lineTo(-9, 11); ctx.lineTo(-5, 5); ctx.closePath();
            ctx.fill(); ctx.stroke();
            // Ivory armored upper shroud
            ctx.fillStyle = unlocked ? "#f4f2ea" : "#56596a";
            ctx.beginPath();
            ctx.moveTo(-16, -6); ctx.lineTo(13, -6); ctx.lineTo(18, -2); ctx.lineTo(18, 2); ctx.lineTo(-13, 2);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            // Glowing cyan energy core rail & muzzle tip
            ctx.fillStyle = unlocked ? "#9ce6f2" : "#6c7082";
            ctx.fillRect(-5, -3.5, 16, 2.6);
            ctx.fillStyle = unlocked ? "#ffffff" : "#808498";
            ctx.fillRect(15, -1.5, 4, 2.5);
            // Gold reflex optic pin
            ctx.fillStyle = unlocked ? "#e5c158" : "#686c7c";
            ctx.fillRect(-11, -8.5, 5, 3);
        } else if (st.weaponId === "shotgun") {
            // Escopeta de Fragmentos: Heavy Double-Barrel Demolition Scattergun with copper vents & amber core!
            ctx.fillStyle = unlocked ? "#1b1d26" : "#383b4a";
            ctx.fillRect(-17, -6, 26, 12); ctx.strokeRect(-17, -6, 26, 12);
            // Ivory upper receiver plate
            ctx.fillStyle = unlocked ? "#ede6d6" : "#525566";
            ctx.fillRect(-15, -7, 20, 6); ctx.strokeRect(-15, -7, 20, 6);
            // Twin heavy flared barrels
            ctx.fillStyle = unlocked ? "#d8d2c0" : "#4b4e5e";
            ctx.fillRect(7, -8, 12, 5.5); ctx.strokeRect(7, -8, 12, 5.5);
            ctx.fillRect(7, 2.5, 12, 5.5); ctx.strokeRect(7, 2.5, 12, 5.5);
            // Flared dark muzzles
            ctx.fillStyle = "#12141c";
            ctx.fillRect(17, -8.5, 3, 6.5); ctx.fillRect(17, 2, 3, 6.5);
            // Copper-gold heat vents & glowing molten-amber breech core
            ctx.fillStyle = unlocked ? "#d89c4a" : "#606474";
            ctx.fillRect(-12, -5, 3, 3); ctx.fillRect(-7, -5, 3, 3); ctx.fillRect(-2, -5, 3, 3);
            ctx.fillStyle = unlocked ? "#ff8c38" : "#606474";
            ctx.fillRect(-5, 0.5, 9, 3.5);
            ctx.fillStyle = unlocked ? "#ffe596" : "#74788a";
            ctx.fillRect(-2, 1.3, 4, 1.8);
        } else if (st.weaponId === "lance") {
            // Lanza: Ornate NieR Glaive/Spear with obsidian wrapped shaft, gold wing-guards & cyan-white leaf blade!
            ctx.save();
            ctx.rotate(-0.34);
            // Dark obsidian shaft + gold grip wraps
            ctx.fillStyle = unlocked ? "#181a24" : "#3b3e4c";
            ctx.fillRect(-22, -2, 24, 4); ctx.strokeRect(-22, -2, 24, 4);
            ctx.fillStyle = unlocked ? "#e5c158" : "#646878";
            ctx.fillRect(-18, -2.2, 3, 4.4); ctx.fillRect(-10, -2.2, 3, 4.4);
            // Tail spear butt diamond
            ctx.beginPath(); ctx.moveTo(-25, 0); ctx.lineTo(-21, -3.5); ctx.lineTo(-19, 0); ctx.lineTo(-21, 3.5); ctx.closePath(); ctx.fill();
            // Winged gold-obsidian cross-guard collar
            ctx.fillStyle = unlocked ? "#e5c158" : "#686c7c";
            ctx.beginPath();
            ctx.moveTo(0, -8); ctx.lineTo(5, -2.5); ctx.lineTo(5, 2.5); ctx.lineTo(0, 8); ctx.lineTo(-2, 2); ctx.lineTo(-2, -2);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            // Long crystalline silver-white & luminous cyan leaf spearhead
            ctx.fillStyle = unlocked ? "#f7f9fc" : "#565a6b";
            ctx.beginPath();
            ctx.moveTo(4, -5.5); ctx.lineTo(24, 0); ctx.lineTo(4, 5.5); ctx.lineTo(8, 0);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = unlocked ? "#6ee7ff" : "#6e7285";
            ctx.beginPath(); ctx.moveTo(7, -1.6); ctx.lineTo(20, 0); ctx.lineTo(7, 1.6); ctx.closePath(); ctx.fill();
            ctx.restore();
        } else if (st.weaponId === "katana") {
            // Contrato Virtuoso: White Blade + Obsidian-Black Tsuba & Wrapped Hilt
            ctx.save();
            ctx.rotate(-0.42);
            ctx.fillStyle = unlocked ? "#ffffff" : "#4b4e5e";
            ctx.beginPath();
            ctx.moveTo(-8, -2); ctx.lineTo(19, -2.5); ctx.lineTo(23, 0); ctx.lineTo(17, 2); ctx.lineTo(-8, 2);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#0c0d12";
            ctx.fillRect(-10, -5.5, 3.2, 11);
            ctx.fillStyle = "#181922";
            ctx.fillRect(-20, -2, 10, 4);
            ctx.fillStyle = "#f4f2ea";
            ctx.fillRect(-18, -1, 2, 2); ctx.fillRect(-14, -1, 2, 2);
            ctx.restore();
        } else if (st.weaponId === "pod") {
            // Pod 9J Pedestal Sprite (Obsidian Black & Crimson Red Pod + antenna + tiny arms!)
            ctx.strokeStyle = unlocked ? "#5c6070" : "#4b4e5e";
            ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(4, -9); ctx.lineTo(6, -16); ctx.stroke();
            ctx.fillStyle = unlocked ? "#ff3b4e" : "#6e7285";
            ctx.fillRect(5, -17, 2.5, 2.5);
            ctx.fillStyle = unlocked ? "#161820" : "#3a3d4c";
            ctx.strokeStyle = "#050609"; ctx.lineWidth = 1.8;
            ctx.fillRect(-9, -9, 18, 15); ctx.strokeRect(-9, -9, 18, 15);
            ctx.fillStyle = "#08090e"; ctx.fillRect(-6, -5, 12, 5);
            ctx.fillStyle = unlocked ? "#ff3b4e" : "#5e6270"; ctx.fillRect(-4, -3.5, 8, 2);
            ctx.fillStyle = unlocked ? "#b82234" : "#4b4e5e"; ctx.fillRect(-5, 2.5, 10, 1.5);
            ctx.strokeStyle = unlocked ? "#3c404e" : "#5e6270"; ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(-5, 6); ctx.lineTo(-8, 12); ctx.lineTo(-5, 14);
            ctx.moveTo(5, 6); ctx.lineTo(8, 12); ctx.lineTo(5, 14);
            ctx.stroke();
        } else if (st.skillId === "greatsword") {
            // TRATADO VIRTUOSO (Virtuous Treaty Greatsword — faithful to Saphy's uploaded NieR reference!)
            ctx.save();
            ctx.rotate(-0.56);
            // Black & gold ornate pommel + white diamond-wrapped hilt
            ctx.fillStyle = unlocked ? "#161822" : "#3a3d4c";
            ctx.fillRect(-23, -2.5, 4, 5);
            ctx.fillStyle = unlocked ? "#e5c158" : "#6c7082";
            ctx.fillRect(-22, -1.5, 2, 3);
            ctx.fillStyle = unlocked ? "#f4f2ea" : "#555868";
            ctx.fillRect(-19, -2, 10, 4); ctx.strokeRect(-19, -2, 10, 4);
            ctx.fillStyle = "#161822";
            for (let wx = -17; wx <= -11; wx += 3) ctx.fillRect(wx, -1.2, 1.6, 2.4);
            // Silver ornate bell/lotus crossguard (tsuba)
            ctx.fillStyle = unlocked ? "#cfd5e2" : "#5c6070";
            ctx.beginPath();
            ctx.moveTo(-9, -6.5); ctx.lineTo(-5, -2.5); ctx.lineTo(-5, 2.5); ctx.lineTo(-9, 6.5); ctx.lineTo(-10.5, 0);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            // Iconic black tapered split spine extending from guard
            ctx.fillStyle = unlocked ? "#14161f" : "#3a3d4c";
            ctx.beginPath();
            ctx.moveTo(-5, -2.4); ctx.lineTo(8, -2.8); ctx.lineTo(11, -1.2); ctx.lineTo(-5, 1.2);
            ctx.closePath(); ctx.fill();
            // Twin silver mechanical bridge struts linking spine to offset blade!
            ctx.strokeStyle = unlocked ? "#e6eaf2" : "#686c7c";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(0, -1.5); ctx.lineTo(2, 2.8);
            ctx.moveTo(6, -1.5); ctx.lineTo(8, 2.8);
            ctx.stroke();
            // Colossal offset gently curved silver-white greatsword blade!
            ctx.fillStyle = unlocked ? "#eef2f8" : "#5a5e70";
            ctx.strokeStyle = "#08090c"; ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(-1, 2.6);
            ctx.lineTo(22, 1.8);
            ctx.lineTo(26, 3.8);
            ctx.lineTo(20, 6.2);
            ctx.lineTo(-1, 6.2);
            ctx.closePath();
            ctx.fill(); ctx.stroke();
            // Dark filigree diamond accent near blade base
            ctx.fillStyle = "#161822";
            ctx.fillRect(2, 3.3, 4.5, 2.2);
            ctx.restore();
        } else if (st.skillId === "railgun") {
            ctx.fillRect(-16, -6, 32, 12); ctx.strokeRect(-16, -6, 32, 12);
            ctx.fillStyle = unlocked ? "#e5c158" : "#6e7285"; ctx.fillRect(-12, -2, 24, 4);
        } else if (st.skillId === "shield") {
            ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(13, -7); ctx.lineTo(10, 9); ctx.lineTo(0, 14); ctx.lineTo(-10, 9); ctx.lineTo(-13, -7); ctx.closePath();
            ctx.fill(); ctx.stroke();
        } else if (st.skillId === "flare") {
            ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = unlocked ? "#ffe29a" : "#6e7285";
            ctx.fillRect(-2, -13, 4, 5); ctx.fillRect(-2, 8, 4, 5);
            ctx.fillRect(-13, -2, 5, 4); ctx.fillRect(8, -2, 5, 4);
        } else if (st.skillId === "emp") {
            ctx.beginPath();
            ctx.moveTo(3, -14); ctx.lineTo(-9, 2); ctx.lineTo(-1, 2); ctx.lineTo(-3, 14); ctx.lineTo(9, -2); ctx.lineTo(1, -2);
            ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (st.skillId === "chrono") {
            ctx.beginPath(); ctx.arc(0, 1, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.strokeStyle = unlocked ? "#08090c" : "#8c92a4"; ctx.lineWidth = 1.8;
            ctx.beginPath(); ctx.moveTo(0, 1); ctx.lineTo(0, -5); ctx.moveTo(0, 1); ctx.lineTo(5, 3); ctx.stroke();
        } else {
            ctx.fillRect(-12, -5, 24, 10); ctx.strokeRect(-12, -5, 24, 10);
            ctx.fillStyle = "#9ce6f2"; ctx.fillRect(4, -2, 6, 4);
        }
        ctx.restore();

        if (equipped) {
            ctx.fillStyle = "#e5c158";
            ctx.fillRect(-14, 16, 28, 3);
        }
        ctx.restore();
        return;
    }

    if (kind === "curiosity") {
        // Handcrafted Pixel-Art Environmental Lore Props (zero generic white rectangles!)
        const ck = st.curiosityKind || "photo";
        const shimmer = 0.4 + Math.sin(nowSec * 3.4 + st.x) * 0.25;
        ctx.fillStyle = `rgba(229, 193, 88, ${(shimmer * 0.24).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(0, 0, 19, 0, Math.PI * 2); ctx.fill();

        ctx.strokeStyle = "#08090c";
        ctx.lineWidth = 1.8;
        if (ck === "photo") {
            // Ornate brass picture frame with glass reflection & crew silhouettes
            ctx.fillStyle = "#c9a458"; ctx.fillRect(-14, -11, 28, 22); ctx.strokeRect(-14, -11, 28, 22);
            ctx.fillStyle = "#2d3548"; ctx.fillRect(-10, -7, 20, 14);
            ctx.fillStyle = "#f4f0e4";
            ctx.beginPath(); ctx.arc(-5, -2, 2.2, 0, Math.PI * 2); ctx.arc(0, -3, 2.4, 0, Math.PI * 2); ctx.arc(5, -2, 2.2, 0, Math.PI * 2); ctx.fill();
            ctx.fillRect(-7, 1, 14, 5);
        } else if (ck === "clock") {
            // Brass rimmed analog station clock frozen at 04:17 + yellow sticky note!
            ctx.fillStyle = "#c9a461"; ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#f2ece0"; ctx.beginPath(); ctx.arc(0, 0, 9.5, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = "#181a24"; ctx.lineWidth = 1.7;
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(5, 3); ctx.moveTo(0, 0); ctx.lineTo(-2, 6); ctx.stroke();
            ctx.fillStyle = "#e5c86b"; ctx.fillRect(8, 6, 7, 7); // sticky note
        } else if (ck === "vending") {
            // Retro Lunar Cafeteria Vending Machine with rounded top, lit display & colorful cans!
            ctx.fillStyle = "#2b3244";
            ctx.beginPath();
            ctx.moveTo(-16, 20); ctx.lineTo(-16, -15); ctx.quadraticCurveTo(-16, -21, -10, -21);
            ctx.lineTo(10, -21); ctx.quadraticCurveTo(16, -21, 16, -15); ctx.lineTo(16, 20); ctx.closePath();
            ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#14222e"; ctx.fillRect(-12, -15, 16, 20);
            // Tiny pixel drink cans on 3 shelves
            const canCols = ["#e85d68", "#6ee7ff", "#e5c158", "#7cc496"];
            for (let r = 0; r < 3; r++) {
                for (let c = 0; c < 3; c++) {
                    ctx.fillStyle = canCols[(r + c) % canCols.length];
                    ctx.fillRect(-10 + c * 5, -13 + r * 6, 3.5, 4.5);
                }
            }
            ctx.fillStyle = "#e5c158"; ctx.fillRect(7, -12, 5, 9); // coin panel
            ctx.fillStyle = "#0a0c12"; ctx.fillRect(-11, 9, 22, 7); // pickup flap
        } else if (ck === "helmets") {
            // Curved titanium rack holding 3 astronaut flight helmets with cyan visors
            ctx.fillStyle = "#343846"; ctx.fillRect(-22, -9, 44, 18); ctx.strokeRect(-22, -9, 44, 18);
            for (const ox of [-13, 0, 13]) {
                ctx.fillStyle = "#eae4d4"; ctx.beginPath(); ctx.arc(ox, 0, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                ctx.fillStyle = "#1c2d3d"; ctx.fillRect(ox - 3.5, -2, 7, 3.5);
                ctx.fillStyle = "#9ce6f2"; ctx.fillRect(ox - 2.5, -1.5, 3, 1.5);
            }
        } else if (ck === "diorama") {
            // Miniature Brass & Glass Scale Model of the Relicario Lunar Base (on the round oak table!)
            ctx.fillStyle = "#2b303d"; ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.strokeStyle = "#d8b458"; ctx.lineWidth = 1.4;
            ctx.strokeRect(-8, -5, 10, 10); // central hall mini-block
            ctx.fillStyle = "rgba(156, 230, 242, 0.55)";
            ctx.beginPath(); ctx.arc(6, -5, 5.5, 0, Math.PI * 2); ctx.fill(); // miniature NE Greenhouse dome!
            ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.arc(6, -5, 5.5, -1.8, -0.4); ctx.stroke();
        } else if (ck === "window") {
            // Brass Observation Plaque & Mounted Stargazer Binoculars at the Greenhouse Earth Terrace!
            ctx.fillStyle = "#c9a461";
            ctx.beginPath(); ctx.arc(0, 4, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#3a4050";
            ctx.fillRect(-5, -9, 4, 11); ctx.fillRect(1, -9, 4, 11);
            ctx.strokeRect(-5, -9, 4, 11); ctx.strokeRect(1, -9, 4, 11);
            ctx.fillStyle = "#9ce6f2";
            ctx.fillRect(-4, -10, 2.5, 2); ctx.fillRect(2, -10, 2.5, 2);
        } else if (ck === "mug") {
            // Open Logbook + Ceramic Relicario Coffee Mug with dried coffee ring!
            ctx.fillStyle = "#dfd7c5"; ctx.fillRect(-14, -9, 17, 19); ctx.strokeRect(-14, -9, 17, 19);
            ctx.fillStyle = "#8c3b3b"; ctx.fillRect(-14, -9, 3, 19); // book spine
            ctx.fillStyle = "#484c59"; ctx.fillRect(-9, -5, 9, 2); ctx.fillRect(-9, 0, 8, 2); ctx.fillRect(-9, 5, 6, 2);
            // Ceramic mug + handle on right
            ctx.strokeStyle = "#dcd6c2"; ctx.lineWidth = 1.8;
            ctx.beginPath(); ctx.arc(13, 1, 3.5, -Math.PI / 2, Math.PI / 2); ctx.stroke();
            ctx.fillStyle = "#f4f0e6"; ctx.strokeStyle = "#08090c";
            ctx.beginPath(); ctx.arc(9, 1, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#4a2c1d"; ctx.beginPath(); ctx.arc(9, 1, 3.2, 0, Math.PI * 2); ctx.fill();
        } else {
            // Botanical Field Journal with pressed cyan Lunar Flower petal!
            ctx.fillStyle = "#5c422f"; ctx.fillRect(-13, -10, 26, 20); ctx.strokeRect(-13, -10, 26, 20);
            ctx.fillStyle = "#efe8d8"; ctx.fillRect(-10, -8, 9, 16); ctx.fillRect(1, -8, 9, 16);
            ctx.fillStyle = "#5a625c"; ctx.fillRect(-8, -5, 5, 2); ctx.fillRect(-8, 0, 6, 2);
            ctx.fillStyle = "#9ce6f2"; ctx.beginPath(); ctx.arc(5.5, -1, 3, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
        return;
    }

    if (kind === "quest_cable") {
        // Gleaming Industrial Power Cable pickup (First Pasillo!)
        const pulse = 0.5 + Math.sin(nowSec * 5) * 0.3;
        ctx.fillStyle = `rgba(156, 230, 242, ${(pulse * 0.35).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#e5c158";
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(0, bob * 0.5, 13, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = "#9ce6f2";
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(0, bob * 0.5, 8, 0.4, Math.PI * 1.85); ctx.stroke();
        ctx.fillStyle = "#f4f2ea";
        ctx.fillRect(10, -4 + bob * 0.5, 8, 8);
        ctx.restore();
        return;
    }

    if (kind === "quest_mic") {
        // Comms Microphone pickup (Refugio South Lounge!)
        const pulse = 0.5 + Math.sin(nowSec * 4.6) * 0.3;
        ctx.fillStyle = `rgba(229, 193, 88, ${(pulse * 0.35).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#dcd6c2";
        ctx.strokeStyle = "#08090c";
        ctx.lineWidth = 1.8;
        ctx.fillRect(-5, -13 + bob * 0.5, 10, 14); ctx.strokeRect(-5, -13 + bob * 0.5, 10, 14);
        ctx.fillStyle = "#9ce6f2";
        ctx.fillRect(-3, -10 + bob * 0.5, 6, 3);
        ctx.fillStyle = "#5c6070";
        ctx.fillRect(-2, 1 + bob * 0.5, 4, 8);
        ctx.fillRect(-8, 8 + bob * 0.5, 16, 3);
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
            // Beveled Industrial Broadcast Console Housing + Side Speaker Grilles + Wall Struts!
            ctx.fillStyle = "#2a2d3a";
            ctx.fillRect(-86, -88, 14, 16);
            ctx.fillRect(72, -88, 14, 16);
            ctx.fillStyle = "rgba(0,0,0,0.48)";
            ctx.fillRect(-130, -72, 264, 148);

            // Side acoustic speaker pods
            for (const sx of [-132, 116]) {
                ctx.fillStyle = "#212430";
                ctx.strokeStyle = "#0b0d13";
                ctx.lineWidth = 2;
                ctx.fillRect(sx, -60, 16, 104);
                ctx.strokeRect(sx, -60, 16, 104);
                ctx.fillStyle = "#11131a";
                for (let gy = -50; gy <= 32; gy += 10) ctx.fillRect(sx + 4, gy, 8, 4);
            }

            // Beveled outer CRT monitor bezel
            ctx.beginPath();
            ctx.moveTo(-108, -76); ctx.lineTo(108, -76); ctx.lineTo(118, -66);
            ctx.lineTo(118, 50);   ctx.lineTo(108, 60);  ctx.lineTo(-108, 60);
            ctx.lineTo(-118, 50);  ctx.lineTo(-118, -66);
            ctx.closePath();
            ctx.fillStyle = "#181922"; ctx.fill();
            ctx.strokeStyle = st.tvOff ? "#4a4d5c" : "#dcd6c2";
            ctx.lineWidth = 2.8; ctx.stroke();

            ctx.fillStyle = st.tvOff ? "#050609" : "#090a0f";
            ctx.fillRect(-108, -66, 216, 114);
            ctx.strokeStyle = st.tvOff ? "rgba(120, 124, 138, 0.18)" : "rgba(220, 214, 194, 0.35)";
            ctx.lineWidth = 1.5;
            ctx.strokeRect(-108, -66, 216, 114);

            if (st.tvOff) {
                ctx.fillStyle = "#181922";
                ctx.strokeStyle = "#08090c";
                ctx.lineWidth = 2;
                ctx.fillRect(-94, 60, 188, 22);
                ctx.strokeRect(-94, 60, 188, 22);
                ctx.restore();
                return;
            }

            if (st.tvAudioOnly) {
                // TV has auxiliary audio only (LED screen cracked / awaiting 3 LED Parts!)
                ctx.fillStyle = "#0b1119";
                ctx.fillRect(-106, -64, 212, 110);
                // Live cyan audio waveform across the broken monitor
                ctx.strokeStyle = "#9ce6f2";
                ctx.lineWidth = 2.4;
                ctx.beginPath();
                for (let wx = -92; wx <= 92; wx += 6) {
                    const amp = 14 + Math.sin(nowSec * 11 + wx * 0.08) * 12;
                    const wy = -10 + Math.sin(nowSec * 14 + wx * 0.16) * amp;
                    if (wx === -92) ctx.moveTo(wx, wy);
                    else ctx.lineTo(wx, wy);
                }
                ctx.stroke();
                // Crack line across glass
                ctx.strokeStyle = "rgba(244, 242, 234, 0.35)";
                ctx.lineWidth = 1.4;
                ctx.beginPath(); ctx.moveTo(45, -64); ctx.lineTo(22, -22); ctx.lineTo(38, 12); ctx.lineTo(14, 44); ctx.stroke();
                ctx.fillStyle = "#22232e"; ctx.strokeStyle = "#08090c"; ctx.lineWidth = 2;
                ctx.fillRect(-94, 60, 188, 22); ctx.strokeRect(-94, 60, 188, 22);
                ctx.fillStyle = (Math.floor(nowSec * 4) % 2 === 0) ? "#9ce6f2" : "#3a5c68";
                ctx.fillRect(92, -58, 7, 7);
                ctx.restore();
                return;
            }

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
                // Channel 1/2/3 "NUEVO MENSAJE" pulsing indicator badge on the Refugio Monitor!
                if (st.hasNewMessage) {
                    const pulse = 0.65 + Math.sin(nowSec * 5.5) * 0.35;
                    ctx.save();
                    ctx.globalAlpha = pulse;
                    ctx.fillStyle = st.newMessageChannel === 1 ? "#e5c158" : "#9ce6f2";
                    ctx.fillRect(-100, -60, 12, 12);
                    ctx.fillStyle = "#08090c";
                    ctx.fillRect(-95, -58, 2, 5);
                    ctx.fillRect(-95, -51, 2, 2);
                    ctx.restore();
                }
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

    if (kind === "wild_bloom" || kind === "wild_seed") {
        // Broken Subterranean Greenhouse Foraging Patch (Wild Lunar Flowers or Seed Pods!)
        const isFlower = kind === "wild_bloom";
        const claimed = Boolean(st.claimed);
        ctx.fillStyle = "rgba(0,0,0,0.42)";
        ctx.beginPath(); ctx.ellipse(2, 5, 28, 18, 0, 0, Math.PI * 2); ctx.fill();

        // Cracked wooden/stone broken planter ring
        ctx.fillStyle = "#4b3426"; ctx.strokeStyle = "#120e0b"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(0, 2, 26, 17, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#1d261e";
        ctx.beginPath(); ctx.ellipse(0, 2, 20, 12, 0, 0, Math.PI * 2); ctx.fill();
        // Crack fracture line across rim
        ctx.strokeStyle = "#0a0c0e"; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(-22, 6); ctx.lineTo(-10, -2); ctx.moveTo(16, 12); ctx.lineTo(24, 3); ctx.stroke();

        if (!claimed) {
            const glow = 0.25 + Math.sin(nowSec * 3.8 + st.x) * 0.12;
            ctx.fillStyle = isFlower ? `rgba(110, 231, 255, ${glow.toFixed(2)})` : `rgba(152, 219, 171, ${glow.toFixed(2)})`;
            ctx.beginPath(); ctx.arc(0, -5, 22, 0, Math.PI * 2); ctx.fill();

            if (isFlower) {
                for (const [ox, oy] of [[-9, -2], [8, 0], [0, 5]]) {
                    const sw = bob * 0.5;
                    ctx.fillStyle = "#458860"; ctx.fillRect(ox - 1.5, oy - 10, 3, 12);
                    ctx.fillStyle = "#6ee7ff";
                    for (const [px, py] of [[0, -4.5], [4.5, 0], [0, 4.5], [-4.5, 0]]) {
                        ctx.beginPath(); ctx.arc(ox + px, oy - 11 + sw + py, 3.3, 0, Math.PI * 2); ctx.fill();
                    }
                    ctx.fillStyle = "#fff8dc";
                    ctx.beginPath(); ctx.arc(ox, oy - 11 + sw, 2.5, 0, Math.PI * 2); ctx.fill();
                }
            } else {
                for (const [ox, oy] of [[-10, -2], [9, -1], [0, 5]]) {
                    ctx.fillStyle = "#4c9468"; ctx.fillRect(ox - 1.5, oy - 8, 3, 10);
                    ctx.fillStyle = "#8ce0a8";
                    ctx.beginPath(); ctx.ellipse(ox - 4.5, oy - 6, 4.5, 2.4, -0.45, 0, Math.PI * 2); ctx.fill();
                    ctx.beginPath(); ctx.ellipse(ox + 4.5, oy - 6, 4.5, 2.4, 0.45, 0, Math.PI * 2); ctx.fill();
                    ctx.fillStyle = "#f4ebd4"; ctx.strokeStyle = "#18241c"; ctx.lineWidth = 1.2;
                    ctx.beginPath(); ctx.arc(ox, oy - 10 + bob * 0.35, 3.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                }
            }
        }
        ctx.restore();
        return;
    }

    if (kind === "monolith_altar") {
        // Towering Floating Lunar Challenge Monolith with Orbiting Shards & Glowing Rune Core!
        const claimed = Boolean(st.claimed);
        const active = Boolean(st.monolithActive);
        const accent = active ? "#ff384c" : (claimed ? "#6ee7ff" : "#d946ef");
        const gold = active ? "#ff8090" : "#e5c158";
        const pulse = 0.55 + Math.sin(nowSec * (active ? 8 : 3.4)) * 0.35;

        // Ambient glow aura
        const aura = ctx.createRadialGradient(0, -10, 6, 0, -10, 56);
        aura.addColorStop(0, active ? "rgba(255, 56, 76, 0.38)" : (claimed ? "rgba(110, 231, 255, 0.22)" : "rgba(217, 70, 239, 0.32)"));
        aura.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = aura;
        ctx.beginPath(); ctx.arc(0, -10, 56, 0, Math.PI * 2); ctx.fill();

        // Orbiting stone fragments
        for (let k = 0; k < 3; k++) {
            const ang = nowSec * (active ? 3.2 : 1.4) + (k * Math.PI * 2) / 3;
            const ox = Math.cos(ang) * 30;
            const oy = Math.sin(ang) * 14 - 12 + bob * 0.6;
            ctx.fillStyle = "#262938"; ctx.strokeStyle = accent; ctx.lineWidth = 1.4;
            ctx.fillRect(ox - 4, oy - 5, 8, 10); ctx.strokeRect(ox - 4, oy - 5, 8, 10);
        }

        // Tall tapered obsidian obelisk body
        ctx.save();
        ctx.translate(0, (claimed && !active) ? 0 : bob * 1.1);
        ctx.fillStyle = "#161824";
        ctx.strokeStyle = gold;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(0, -44);
        ctx.lineTo(18, -22);
        ctx.lineTo(14, 16);
        ctx.lineTo(0, 24);
        ctx.lineTo(-14, 16);
        ctx.lineTo(-18, -22);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Inner carved facet + glowing rune fissure
        ctx.fillStyle = "#222536";
        ctx.beginPath();
        ctx.moveTo(0, -38); ctx.lineTo(10, -20); ctx.lineTo(7, 12); ctx.lineTo(0, 18); ctx.lineTo(-7, 12); ctx.lineTo(-10, -20);
        ctx.closePath(); ctx.fill();

        ctx.globalAlpha = pulse;
        ctx.fillStyle = accent;
        ctx.fillRect(-2.5, -26, 5, 34);
        ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(7, -6); ctx.lineTo(0, 2); ctx.lineTo(-7, -6); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(-1.5, -9, 3, 6);
        ctx.globalAlpha = 1;
        ctx.restore();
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
