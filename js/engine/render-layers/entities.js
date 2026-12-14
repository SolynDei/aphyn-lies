// Entities Render Layer:
// Elongated 9S Ship, Flat-2D Floor 1 Chess Bestiary + Telegraphs, Bosses, Bullets, Spawn Telegraphs & <=3 Enemy Arrows.

export function drawLowPolyCube(ctx, x, y, sz, topCol, sideCol, strokeCol) {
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

export function draw9SShip(ctx, ship, nowSec) {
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

export function drawEnemy(ctx, e, nowSec) {
    // Ground telegraphs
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
        ctx.fillStyle = flash ? "#ffffff" : (e.dashTimer > 0 ? "#ff3b4e" : "#f4eedc");
        ctx.strokeStyle = "#08090c";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-12, 13); ctx.lineTo(12, 13); ctx.lineTo(8, -2); ctx.lineTo(-8, -2);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#d8b458";
        ctx.fillRect(-9, -4, 18, 4); ctx.strokeRect(-9, -4, 18, 4);
        ctx.fillStyle = flash ? "#ffffff" : "#f4eedc";
        ctx.beginPath(); ctx.arc(0, -11, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#ff3b4e";
        ctx.fillRect(-3.5, -12.5, 7, 3);
    } else if (e.kind === "chess_bishop") {
        ctx.fillStyle = flash ? "#ffffff" : "#2d3345";
        ctx.strokeStyle = "#d8b458";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-12, 15); ctx.lineTo(12, 15); ctx.lineTo(9, -3); ctx.lineTo(0, -18); ctx.lineTo(-9, -3);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "#f4eedc";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-4, -9); ctx.lineTo(5, -2); ctx.stroke();
        ctx.fillStyle = "#9ce6f2"; ctx.fillRect(-3, -22, 6, 5);
        ctx.fillStyle = "#ff3b4e"; ctx.fillRect(-3, 2, 6, 6);
    } else if (e.kind === "chess_rook") {
        ctx.fillStyle = flash ? "#ffffff" : "#ede6d3";
        ctx.strokeStyle = "#08090c";
        ctx.lineWidth = 2.4;
        ctx.fillRect(-15, -10, 30, 26); ctx.strokeRect(-15, -10, 30, 26);
        ctx.fillStyle = flash ? "#ffffff" : "#d8b458";
        ctx.fillRect(-15, -18, 8, 8); ctx.strokeRect(-15, -18, 8, 8);
        ctx.fillRect(-4, -18, 8, 8);  ctx.strokeRect(-4, -18, 8, 8);
        ctx.fillRect(7, -18, 8, 8);   ctx.strokeRect(7, -18, 8, 8);
        ctx.fillStyle = e.heavyWindup > 0 ? "#ff2e44" : "#2b2f3d";
        ctx.fillRect(-7, -2, 14, 10);
        ctx.fillStyle = "#ff3b4e";
        ctx.fillRect(-3, 0, 6, 6);
    } else if (e.kind === "chess_knight") {
        ctx.fillStyle = flash ? "#ffffff" : "#e9e2ce";
        ctx.strokeStyle = "#08090c";
        ctx.lineWidth = 2.3;
        ctx.beginPath();
        ctx.moveTo(-13, 15); ctx.lineTo(13, 15); ctx.lineTo(10, -2);
        ctx.lineTo(16, -9); ctx.lineTo(4, -19); ctx.lineTo(-7, -15); ctx.lineTo(-10, -4);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#d8b458"; ctx.fillRect(-10, -13, 5, 16);
        ctx.fillStyle = "#ff3b4e"; ctx.fillRect(4, -12, 4, 4);
    } else if (e.kind === "chess_miniboss") {
        ctx.fillStyle = flash ? "#ffffff" : "#f2ebd8";
        ctx.strokeStyle = "#d8b458";
        ctx.lineWidth = 3;
        ctx.fillRect(-21, -14, 42, 34); ctx.strokeRect(-21, -14, 42, 34);
        ctx.fillStyle = "#d8b458";
        ctx.fillRect(-21, -24, 11, 10);
        ctx.fillRect(-5.5, -27, 11, 13);
        ctx.fillRect(10, -24, 11, 10);
        ctx.fillStyle = "#262a36"; ctx.fillRect(-11, -5, 22, 16);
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
        ctx.fillStyle = flash ? "#ffffff" : "#e84858";
        ctx.strokeStyle = "#08090c";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-16, 0); ctx.lineTo(10, -11); ctx.lineTo(6, 0); ctx.lineTo(10, 11);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#f2cb63"; ctx.fillRect(-4, -3, 6, 6);
    } else if (e.kind === "aphyl") {
        const ph = e.secretPhase || 0;
        if (ph >= 1) {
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
        drawLowPolyCube(ctx, 0, 0, 42, flash ? "#ffffff" : (ph >= 1 ? "#f4f2ea" : "#1a1b26"), "#0b0c12", "#ff3b4e");
        ctx.fillStyle = "#ff3b4e"; ctx.fillRect(-7, -7, 14, 14);
    } else if (e.kind === "miniboss") {
        ctx.rotate(nowSec * 0.6);
        drawLowPolyCube(ctx, 0, 0, 38, flash ? "#ffffff" : "#dad4bb", "#2b2d3b", "#ff3b4e");
        ctx.fillStyle = "#ff3b4e"; ctx.fillRect(-7, -7, 14, 14);
    } else if (e.kind === "turret") {
        drawLowPolyCube(ctx, 0, 0, 24, flash ? "#ffffff" : "#3a3d4d", "#181922", "#e5c158");
        ctx.fillStyle = "#ff3b4e"; ctx.fillRect(-4, -4, 8, 8);
    } else if (e.kind === "charger") {
        const ang = Math.atan2(e.aimY, e.aimX) + Math.PI / 2;
        ctx.rotate(ang);
        ctx.fillStyle = flash ? "#ffffff" : "#ff3b4e";
        ctx.strokeStyle = "#08090c";
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(13, 12); ctx.lineTo(-13, 12); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#f4f3ec"; ctx.fillRect(-2.5, -3, 5, 7);
    } else {
        ctx.rotate(nowSec * 1.4);
        drawLowPolyCube(ctx, 0, 0, 20, flash ? "#ffffff" : "#2b2c38", "#11121a", "#dad4bb");
        ctx.fillStyle = "#ff3b4e"; ctx.fillRect(-3.5, -3.5, 7, 7);
    }

    ctx.restore();
}

export function drawPendingSpawns(ctx, pendingSpawns, nowSec) {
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
}

export function drawBullets(ctx, bullets, nowSec) {
    for (const b of bullets) {
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(nowSec * (b.heavy ? 4.5 : 6));
        const sz = b.radius * 1.85;
        if (!b.friendly) {
            ctx.fillStyle = b.heavy ? "rgba(255, 56, 76, 0.45)" : (b.big ? "rgba(229,193,88,0.3)" : "rgba(255,59,78,0.36)");
            ctx.beginPath(); ctx.arc(0, 0, b.radius * (b.heavy ? 2.4 : 2.1), 0, Math.PI * 2); ctx.fill();
        }
        if (b.heavy) {
            ctx.fillStyle = "#ff2e44"; ctx.fillRect(-sz / 2, -sz / 2, sz, sz);
            ctx.strokeStyle = "#f2cb63"; ctx.lineWidth = 2.2; ctx.strokeRect(-sz / 2, -sz / 2, sz, sz);
            ctx.fillStyle = "#ffffff"; ctx.fillRect(-2.5, -2.5, 5, 5);
        } else {
            ctx.fillStyle = b.friendly ? "#ffffff" : (b.big ? "#dcd5be" : "#ff3b4e");
            ctx.fillRect(-sz / 2, -sz / 2, sz, sz);
            ctx.strokeStyle = b.friendly ? "#08090c" : "#ffffff";
            ctx.lineWidth = 1.5; ctx.strokeRect(-sz / 2, -sz / 2, sz, sz);
        }
        ctx.restore();
    }
}

export function drawLastEnemyArrows(ctx, ship, enemies) {
    if (enemies.length <= 0 || enemies.length > 3) return;
    for (const e of enemies) {
        const dx = e.x - ship.x, dy = e.y - ship.y;
        if (Math.hypot(dx, dy) < 48) continue;
        const ang = Math.atan2(dy, dx);
        ctx.save();
        ctx.translate(ship.x + Math.cos(ang) * 42, ship.y + Math.sin(ang) * 42);
        ctx.rotate(ang);
        ctx.strokeStyle = "#08090c"; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.moveTo(-4, -4.5); ctx.lineTo(4.5, 0); ctx.lineTo(-4, 4.5); ctx.stroke();
        ctx.strokeStyle = "#f4f2ea"; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-4, -4.5); ctx.lineTo(4.5, 0); ctx.lineTo(-4, 4.5); ctx.stroke();
        ctx.restore();
    }
}
