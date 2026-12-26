// Enemy Bestiary, Chess Boss Telegraphs, Pending Spawns & Last-Enemy Arrows

import { drawLowPolyCube } from "./shared.js";
import { drawTheaterEnemy } from "./theater-entities.js";
import { drawPilotEnemy } from "./reality-entities.js";
import { drawDeuxBoss } from "./deux-entities.js";
import { drawSantier67 } from "./santier67.js";

function drawChessBossPieceShape(ctx, piece, fillCol, strokeCol, goldCol, isP2, nowSec) {
    ctx.fillStyle = fillCol;
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = 2.6;

    if (piece === "pawn") {
        ctx.beginPath();
        ctx.moveTo(-14, 18); ctx.lineTo(14, 18); ctx.lineTo(10, 0); ctx.lineTo(-10, 0);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = goldCol;
        ctx.fillRect(-11, -3, 22, 4.5); ctx.strokeRect(-11, -3, 22, 4.5);
        ctx.fillStyle = fillCol;
        ctx.beginPath(); ctx.arc(0, -13, 9.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#ff3b4e";
        ctx.fillRect(-4.5, -14.5, 9, 3.5);
    } else if (piece === "rook") {
        ctx.fillRect(-18, -14, 36, 32); ctx.strokeRect(-18, -14, 36, 32);
        ctx.fillStyle = goldCol;
        ctx.fillRect(-19, -24, 10, 10); ctx.strokeRect(-19, -24, 10, 10);
        ctx.fillRect(-5, -24, 10, 10);  ctx.strokeRect(-5, -24, 10, 10);
        ctx.fillRect(9, -24, 10, 10);   ctx.strokeRect(9, -24, 10, 10);
        ctx.fillStyle = "#1c1f2b"; ctx.fillRect(-9, -4, 18, 12);
        ctx.fillStyle = "#ff2e44"; ctx.fillRect(-5, -1, 10, 6);
    } else if (piece === "knight") {
        ctx.beginPath();
        ctx.moveTo(-16, 18); ctx.lineTo(16, 18); ctx.lineTo(12, -2);
        ctx.lineTo(22, -10); ctx.lineTo(6, -24); ctx.lineTo(-9, -18); ctx.lineTo(-13, -4);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = goldCol;
        ctx.fillRect(-12, -16, 6, 19);
        ctx.fillStyle = "#ff3b4e";
        ctx.fillRect(5, -15, 5, 5);
    } else if (piece === "bishop") {
        ctx.beginPath();
        ctx.moveTo(-16, 18); ctx.lineTo(16, 18); ctx.lineTo(12, -4); ctx.lineTo(0, -25); ctx.lineTo(-12, -4);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = goldCol; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(-6, -13); ctx.lineTo(7, -3); ctx.stroke();
        ctx.fillStyle = "#9ce6f2"; ctx.fillRect(-4, -31, 8, 6);
        ctx.fillStyle = "#ff3b4e"; ctx.fillRect(-4, 2, 8, 7);
    } else if (piece === "king") {
        ctx.fillStyle = isP2 ? "#2b1624" : "#1c1f2e";
        ctx.beginPath();
        ctx.moveTo(-22, 18); ctx.lineTo(22, 18); ctx.lineTo(16, -6); ctx.lineTo(-16, -6);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = fillCol;
        ctx.beginPath();
        ctx.moveTo(-15, 18); ctx.lineTo(15, 18); ctx.lineTo(13, -12); ctx.lineTo(-13, -12);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = goldCol;
        ctx.fillRect(-16, -18, 32, 7); ctx.strokeRect(-16, -18, 32, 7);
        ctx.beginPath();
        ctx.moveTo(-16, -18); ctx.lineTo(-19, -27); ctx.lineTo(-7, -21);
        ctx.lineTo(0, -29); ctx.lineTo(7, -21); ctx.lineTo(19, -27); ctx.lineTo(16, -18);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#fff1b8";
        ctx.fillRect(-2.5, -42, 5, 14);
        ctx.fillRect(-7, -37, 14, 4.5);
        ctx.fillStyle = "#ff3b4e";
        ctx.fillRect(-5, -6, 10, 5);
    } else {
        const pulse = 0.65 + Math.sin(nowSec * 8) * 0.35;
        ctx.fillStyle = "#2b121c";
        ctx.beginPath();
        ctx.moveTo(-25, 19); ctx.lineTo(25, 19); ctx.lineTo(18, -8); ctx.lineTo(-18, -8);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = fillCol;
        ctx.beginPath();
        ctx.moveTo(-17, 18); ctx.lineTo(17, 18); ctx.lineTo(21, -13);
        ctx.lineTo(9, -3); ctx.lineTo(0, -25); ctx.lineTo(-9, -3); ctx.lineTo(-21, -13);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = goldCol;
        for (const [cx, cy] of [[-21, -15], [-10, -18], [0, -28], [10, -18], [21, -15]]) {
            ctx.beginPath(); ctx.arc(cx, cy, 3.4, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = `rgba(255, 59, 78, ${pulse.toFixed(2)})`;
        ctx.beginPath();
        ctx.moveTo(0, -10); ctx.lineTo(7, 1); ctx.lineTo(0, 12); ctx.lineTo(-7, 1);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(-2, -1, 4, 4);
    }
}

export function drawChessBossBoardTelegraphs(ctx, enemies, nowSec) {
    for (const e of enemies) {
        if (e.kind !== "chess_boss") continue;

        if (e.telegraphTiles?.length) {
            const blink = 0.55 + Math.sin(nowSec * 22) * 0.35;
            for (const t of e.telegraphTiles) {
                const tx = t.col * 64;
                const ty = t.row * 64;
                const col = t.accent || "#ff3b4e";
                const isGold = col === "#e5c158";
                const isCyan = col === "#9ce6f2";
                ctx.save();
                ctx.fillStyle = isGold
                    ? `rgba(229, 193, 88, ${(0.18 + blink * 0.16).toFixed(2)})`
                    : (isCyan
                        ? `rgba(156, 230, 242, ${(0.16 + blink * 0.14).toFixed(2)})`
                        : `rgba(255, 52, 74, ${(0.20 + blink * 0.18).toFixed(2)})`);
                ctx.fillRect(tx + 2, ty + 2, 60, 60);

                ctx.strokeStyle = col;
                ctx.lineWidth = t.isTarget ? 2.8 : 1.8;
                ctx.strokeRect(tx + 4, ty + 4, 56, 56);

                if (t.isTarget) {
                    const cx = tx + 32, cy = ty + 32;
                    ctx.beginPath();
                    ctx.moveTo(cx - 14, cy); ctx.lineTo(cx + 14, cy);
                    ctx.moveTo(cx, cy - 14); ctx.lineTo(cx, cy + 14);
                    ctx.stroke();
                    ctx.beginPath(); ctx.arc(cx, cy, 18 * (0.85 + blink * 0.18), 0, Math.PI * 2); ctx.stroke();
                } else {
                    ctx.fillStyle = col;
                    ctx.fillRect(tx + 29, ty + 29, 6, 6);
                }
                ctx.restore();
            }
        }

        if (e.invuln && (e.jumpOffset || 0) > 12) {
            const pulse = 0.65 + Math.sin(nowSec * 6) * 0.25;
            ctx.save();
            const beam = ctx.createLinearGradient(e.x, e.y - (e.jumpOffset || 0) - 90, e.x, e.y + 18);
            beam.addColorStop(0, "rgba(255, 232, 160, 0)");
            beam.addColorStop(0.45, `rgba(229, 193, 88, ${(0.22 * pulse).toFixed(2)})`);
            beam.addColorStop(1, `rgba(229, 193, 88, ${(0.36 * pulse).toFixed(2)})`);
            ctx.fillStyle = beam;
            ctx.fillRect(e.x - 30, e.y - (e.jumpOffset || 0) - 90, 60, (e.jumpOffset || 0) + 108);

            ctx.translate(e.x, e.y);
            ctx.strokeStyle = `rgba(229, 193, 88, ${(0.75 * pulse).toFixed(2)})`;
            ctx.lineWidth = 2.2;
            ctx.beginPath(); ctx.arc(0, 0, 29, 0, Math.PI * 2); ctx.stroke();
            ctx.rotate(nowSec * 1.4);
            ctx.strokeRect(-20, -20, 40, 40);
            ctx.restore();
        }

        if (e.afterimages?.length) {
            for (const ai of e.afterimages) {
                ctx.save();
                ctx.translate(ai.x, ai.y);
                ctx.scale(1.16, 1.16);
                ctx.globalAlpha = Math.max(0, ai.alpha * 0.52);
                const tint = ai.phase === 2 ? "#ff3b4e" : "#e5c158";
                drawChessBossPieceShape(ctx, ai.piece, tint, "#ffffff", "#ffe596", ai.phase === 2, nowSec);
                ctx.restore();
            }
        }
    }
}

export function drawEnemy(ctx, e, nowSec) {
    if (e.kind === "theater_princess" || e.kind === "princess_arm_left" || e.kind === "princess_arm_right") {
        // Rendered together as one layered 3-piece composition via drawPrincessComposite!
        return;
    }
    if (e.kind === "santier67") {
        drawSantier67(ctx, e, nowSec);
        return;
    }
    if (e.kind?.startsWith("pilot_")) {
        drawPilotEnemy(ctx, e, nowSec);
        return;
    }
    if (e.kind === "deux_boss") {
        drawDeuxBoss(ctx, e, nowSec);
        return;
    }
    if (e.isAlly) {
        const expiring = (e.allyLife || 99) <= 2.4;
        const expBlink = expiring && (Math.floor(nowSec * 18) % 2 === 0);
        ctx.save();
        ctx.translate(e.x, e.y - (e.jumpOffset || 0));
        const rr = e.radius + 7;
        ctx.fillStyle = expBlink ? "rgba(255, 255, 255, 0.36)" : "rgba(110, 231, 255, 0.18)";
        ctx.beginPath(); ctx.arc(0, 0, rr + 3, 0, Math.PI * 2); ctx.fill();
        ctx.rotate(nowSec * (expiring ? 5.5 : 1.8));
        ctx.strokeStyle = expBlink ? "#ffffff" : "#6ee7ff";
        ctx.lineWidth = expBlink ? 2.4 : 1.8;
        ctx.setLineDash([5, 4]);
        ctx.strokeRect(-rr, -rr, rr * 2, rr * 2);
        ctx.restore();
    }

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
    } else if (e.kind === "chess_knight" || e.kind === "chess_knight_boss") {
        const isRoyal = e.kind === "chess_knight_boss";
        if (isRoyal) ctx.scale(1.26, 1.26);
        ctx.fillStyle = flash ? "#ffffff" : (isRoyal ? "#f6efe0" : "#e9e2ce");
        ctx.strokeStyle = isRoyal ? "#d8b458" : "#08090c";
        ctx.lineWidth = isRoyal ? 2.6 : 2.3;
        ctx.beginPath();
        ctx.moveTo(-13, 15); ctx.lineTo(13, 15); ctx.lineTo(10, -2);
        ctx.lineTo(16, -9); ctx.lineTo(4, -19); ctx.lineTo(-7, -15); ctx.lineTo(-10, -4);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#d8b458"; ctx.fillRect(-10, -13, 5, 16);
        if (isRoyal) {
            ctx.fillStyle = "#e5c158";
            ctx.beginPath(); ctx.moveTo(-5, -18); ctx.lineTo(0, -25); ctx.lineTo(5, -19); ctx.closePath(); ctx.fill();
        }
        ctx.fillStyle = "#ff3b4e"; ctx.fillRect(4, -12, 4, 4);
    } else if (e.kind === "chess_bishop_boss") {
        ctx.scale(1.28, 1.28);
        ctx.strokeStyle = "rgba(229, 193, 88, 0.55)";
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(0, -2, 22, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = flash ? "#ffffff" : "#222738";
        ctx.strokeStyle = "#e5c158";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-14, 16); ctx.lineTo(14, 16); ctx.lineTo(10, -4); ctx.lineTo(0, -21); ctx.lineTo(-10, -4);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "#f4eedc";
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(-5, -10); ctx.lineTo(6, -2); ctx.stroke();
        ctx.fillStyle = "#e5c158"; ctx.fillRect(-4, -26, 8, 6);
        ctx.fillStyle = "#ff3b4e"; ctx.fillRect(-3.5, 2, 7, 7);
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
        const isP2 = (e.phase || 1) >= 2;
        const fillCol = flash ? "#ffffff" : (isP2 ? "#f4e6e8" : "#efe9d8");
        const strokeCol = isP2 ? "#ff3b4e" : "#d8b458";
        const goldCol = isP2 ? "#ff5c72" : "#e5c158";

        if ((e.jumpOffset || 0) > 2) {
            ctx.fillStyle = e.invuln ? "rgba(229, 193, 88, 0.36)" : "rgba(255, 59, 78, 0.34)";
            ctx.beginPath();
            ctx.ellipse(0, (e.jumpOffset || 0) + 12, 22, 9, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        if (isP2 && !e.invuln) {
            const qa = ctx.createRadialGradient(0, 0, 6, 0, 0, 36);
            qa.addColorStop(0, "rgba(255, 59, 78, 0.28)");
            qa.addColorStop(1, "rgba(255, 59, 78, 0)");
            ctx.fillStyle = qa;
            ctx.beginPath(); ctx.arc(0, 0, 36, 0, Math.PI * 2); ctx.fill();
        }

        drawChessBossPieceShape(ctx, e.piece || "pawn", fillCol, strokeCol, goldCol, isP2, nowSec);

        if (e.promoted && !e.crownVisible && (e.piece === "rook" || e.piece === "knight" || e.piece === "bishop")) {
            const crownY = e.piece === "bishop" ? -31 : (e.piece === "knight" ? -25 : -26);
            ctx.save();
            ctx.translate(0, crownY);
            ctx.fillStyle = isP2 ? "#ff4d63" : goldCol;
            ctx.strokeStyle = "#08090c";
            ctx.lineWidth = 1.9;
            ctx.beginPath();
            ctx.moveTo(-13, 3); ctx.lineTo(-15, -9); ctx.lineTo(-6, -2);
            ctx.lineTo(0, -12); ctx.lineTo(6, -2); ctx.lineTo(15, -9); ctx.lineTo(13, 3);
            ctx.closePath();
            ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#fff8dc";
            ctx.fillRect(-11, 0, 22, 3);
            if (!isP2) {
                ctx.fillStyle = "#fff3b0";
                ctx.fillRect(-1.8, -20, 3.6, 9);
                ctx.fillRect(-5, -17, 10, 3);
            } else {
                for (const [jx, jy] of [[-15, -11], [0, -14], [15, -11]]) {
                    ctx.fillStyle = "#ffe596";
                    ctx.beginPath(); ctx.arc(jx, jy, 2.5, 0, Math.PI * 2); ctx.fill();
                }
            }
            ctx.restore();
        }

        if (e.invuln && (e.jumpOffset || 0) > 16) {
            ctx.save();
            ctx.rotate(nowSec * 1.6);
            ctx.strokeStyle = "#ffe596";
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            for (let k = 0; k < 6; k++) {
                const a = (Math.PI * 2 * k) / 6;
                const px = Math.cos(a) * 34, py = Math.sin(a) * 34 - 4;
                if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.fillStyle = "rgba(229, 193, 88, 0.14)";
            ctx.fill(); ctx.stroke();
            ctx.restore();
        }

        if (e.crownVisible) {
            const cy = -28 + (e.crownDropY || 0);
            const isQueenCrown = e.crownType === "queen";
            ctx.save();
            const ray = ctx.createLinearGradient(0, cy - 180, 0, 14);
            ray.addColorStop(0, "rgba(255, 240, 180, 0)");
            ray.addColorStop(1, isQueenCrown ? "rgba(255, 78, 102, 0.42)" : "rgba(255, 224, 128, 0.46)");
            ctx.fillStyle = ray;
            ctx.fillRect(-16, cy - 180, 32, Math.abs(cy - 180) + 14);

            ctx.translate(0, cy);
            ctx.fillStyle = isQueenCrown ? "#ff4d63" : "#ffd86b";
            ctx.strokeStyle = "#08090c";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-16, 4); ctx.lineTo(-19, -11); ctx.lineTo(-8, -3);
            ctx.lineTo(0, -15); ctx.lineTo(8, -3); ctx.lineTo(19, -11); ctx.lineTo(16, 4);
            ctx.closePath();
            ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#fff8dc";
            ctx.fillRect(-14, 0, 28, 4);
            if (!isQueenCrown) {
                ctx.fillStyle = "#fff3b0";
                ctx.fillRect(-2, -25, 4, 11);
                ctx.fillRect(-6, -21, 12, 3.5);
            } else {
                for (const [jx, jy] of [[-19, -13], [0, -17], [19, -13]]) {
                    ctx.fillStyle = "#ffe596";
                    ctx.beginPath(); ctx.arc(jx, jy, 3, 0, Math.PI * 2); ctx.fill();
                }
            }
            ctx.restore();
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
    } else if (e.kind && e.kind.startsWith("theater_") && drawTheaterEnemy(ctx, e, nowSec, flash)) {
        // Rendered by dedicated Theater bestiary & Princess sprite module
    } else if (e.kind === "miniboss") {
        ctx.rotate(nowSec * 0.6);
        drawLowPolyCube(ctx, 0, 0, 38, flash ? "#ffffff" : "#dad4bb", "#2b2d3b", "#ff3b4e");
        ctx.fillStyle = "#ff3b4e"; ctx.fillRect(-7, -7, 14, 14);
    } else {
        ctx.rotate(nowSec * 1.4);
        drawLowPolyCube(ctx, 0, 0, 20, flash ? "#ffffff" : "#2b2c38", "#11121a", "#dad4bb");
        ctx.fillStyle = "#ff3b4e"; ctx.fillRect(-3.5, -3.5, 7, 7);
    }

    ctx.restore();

    const by = e.y + e.radius + 7 - (e.jumpOffset || 0);
    if (e.isAlly) {
        const bw = Math.max(26, e.radius * 1.45);
        const hpPct = Math.max(0, Math.min(1, e.hp / Math.max(1, e.maxHp)));
        ctx.save();
        ctx.fillStyle = "rgba(8, 12, 20, 0.85)";
        ctx.fillRect(e.x - bw / 2, by, bw, 4.5);
        ctx.fillStyle = "#6ee7ff";
        ctx.fillRect(e.x - bw / 2 + 0.6, by + 0.6, (bw - 1.2) * hpPct, 3.3);
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 0.8;
        ctx.strokeRect(e.x - bw / 2, by, bw, 4.5);
        ctx.restore();
    } else if ((e.hackPct || 0) > 0) {
        const bw = Math.max(30, e.radius * 1.6);
        const hpPct = Math.max(0, Math.min(1, e.hp / Math.max(1, e.maxHp)));
        const hkPct = Math.max(0, Math.min(1, (e.hackPct || 0) / 100));
        ctx.save();
        ctx.fillStyle = "rgba(8, 10, 16, 0.85)";
        ctx.fillRect(e.x - bw / 2, by, bw, 3.5);
        ctx.fillStyle = "#ff4d5f";
        ctx.fillRect(e.x - bw / 2 + 0.5, by + 0.5, (bw - 1) * hpPct, 2.5);
        ctx.fillStyle = "rgba(8, 12, 20, 0.9)";
        ctx.fillRect(e.x - bw / 2, by + 5, bw, 4.2);
        ctx.fillStyle = hkPct >= 0.85 ? "#ffffff" : "#6ee7ff";
        ctx.fillRect(e.x - bw / 2 + 0.5, by + 5.5, (bw - 1) * hkPct, 3.2);
        ctx.strokeStyle = "rgba(110, 231, 255, 0.72)";
        ctx.lineWidth = 0.8;
        ctx.strokeRect(e.x - bw / 2, by + 5, bw, 4.2);
        ctx.restore();
    } else if (!e.bossTitle && e.visibleInLight && e.hp > 0 && e.hp < e.maxHp) {
        // Subtle micro-HP bar under damaged regular enemies for crisp combat readability
        const bw = Math.max(22, Math.min(42, e.radius * 1.45));
        const hpPct = Math.max(0, Math.min(1, e.hp / Math.max(1, e.maxHp)));
        ctx.save();
        ctx.fillStyle = "rgba(8, 10, 16, 0.76)";
        ctx.fillRect(e.x - bw / 2, by, bw, 3.2);
        ctx.fillStyle = "#ff4d5f";
        ctx.fillRect(e.x - bw / 2 + 0.5, by + 0.5, (bw - 1) * hpPct, 2.2);
        ctx.restore();
    }

    // Crimson Bleed / Hemorragia accumulation bar (shown whenever enemy has active bleed buildup!)
    if (!e.isAlly && (e.bleedBuild || 0) > 0 && (e.bleedMax || 0) > 0 && e.hp > 0) {
        const bw = Math.max(26, Math.min(46, e.radius * 1.55));
        const bPct = Math.max(0, Math.min(1, e.bleedBuild / e.bleedMax));
        const bleedy = by + ((e.hackPct || 0) > 0 ? 11 : 5);
        ctx.save();
        ctx.fillStyle = "rgba(22, 6, 12, 0.90)";
        ctx.fillRect(e.x - bw / 2, bleedy, bw, 4);
        ctx.fillStyle = bPct >= 0.8 ? "#ff6b81" : "#c81e3a";
        ctx.fillRect(e.x - bw / 2 + 0.5, bleedy + 0.5, (bw - 1) * bPct, 3);
        ctx.strokeStyle = "rgba(255, 110, 134, 0.72)";
        ctx.lineWidth = 0.8;
        ctx.strokeRect(e.x - bw / 2, bleedy, bw, 4);
        ctx.restore();
    }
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

export function drawLastEnemyArrows(ctx, ship, enemies) {
    const hostiles = enemies.filter((e) => !e.isAlly && !e.broken && !e.dying);
    if (hostiles.length <= 0 || hostiles.length > 3) return;
    for (const e of hostiles) {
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
