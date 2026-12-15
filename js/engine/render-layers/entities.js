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

// Faithful Pixel-Art Sprite of TRATADO VIRTUOSO (Virtuous Treaty Greatsword — matches Saphy's NieR reference!)
// Drawn vertically with hilt at bottom (+y) and colossal offset curved silver-white blade reaching up (-y)!
function drawVirtuousTreatyBlade(ctx, scale = 1, glowPower = 0, nowSec = 0) {
    ctx.save();
    ctx.scale(scale, scale);

    // Charging aura halo around the blade when charged!
    if (glowPower > 0.15) {
        const pulse = 0.72 + Math.sin(nowSec * 16) * 0.28;
        ctx.fillStyle = glowPower >= 0.88
            ? `rgba(255, 232, 152, ${(0.28 * glowPower * pulse).toFixed(2)})`
            : `rgba(244, 246, 252, ${(0.20 * glowPower * pulse).toFixed(2)})`;
        ctx.beginPath();
        ctx.ellipse(5, -48, 13 + glowPower * 8, 58, 0, 0, Math.PI * 2);
        ctx.fill();
    }

    // 1. Ornate black & gold pommel at base (+22..+29)
    ctx.fillStyle = "#141620";
    ctx.strokeStyle = "#06070a";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-3.5, 21); ctx.lineTo(3.5, 21); ctx.lineTo(4.2, 27); ctx.lineTo(0, 31); ctx.lineTo(-4.2, 27);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#e5c158";
    ctx.fillRect(-2, 24, 4, 3);

    // 2. Long white diamond-wrapped hilt (+4..+21)
    ctx.fillStyle = "#f4f2ea";
    ctx.fillRect(-3.2, 4, 6.4, 17);
    ctx.strokeRect(-3.2, 4, 6.4, 17);
    ctx.fillStyle = "#161822";
    for (let hy = 6; hy <= 18; hy += 3.5) {
        ctx.beginPath();
        ctx.moveTo(0, hy - 1.3); ctx.lineTo(2.4, hy); ctx.lineTo(0, hy + 1.3); ctx.lineTo(-2.4, hy);
        ctx.closePath(); ctx.fill();
    }

    // 3. Silver bell/lotus flared crossguard (tsuba) at y = -2..+4
    ctx.fillStyle = "#222634";
    ctx.fillRect(-5, 1, 10, 4);
    ctx.fillStyle = "#dce2ee";
    ctx.strokeStyle = "#08090c"; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-10.5, 0); ctx.lineTo(-5, -4.5); ctx.lineTo(5, -4.5); ctx.lineTo(10.5, 0);
    ctx.lineTo(5, 2.2); ctx.lineTo(-5, 2.2);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // 4. Iconic Obsidian-Black Split Spine extending straight up from guard (-4..-34)
    ctx.fillStyle = "#14161f";
    ctx.strokeStyle = "#06070a"; ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-4, -4); ctx.lineTo(2.5, -4); ctx.lineTo(2.2, -31); ctx.lineTo(-2.2, -39); ctx.lineTo(-3.8, -26);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // 5. Twin Silver Mechanical Bridge Struts linking the black spine to the offset greatsword blade!
    ctx.strokeStyle = "#e8ecf4";
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(1.5, -13); ctx.lineTo(7.2, -16);
    ctx.moveTo(1.5, -24); ctx.lineTo(7.2, -27);
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(3.2, -15.5, 2.4, 2.4);
    ctx.fillRect(3.2, -26.5, 2.4, 2.4);

    // 6. Colossal Offset Gently Curved Silver-White Greatsword Blade (-10..-104)!
    ctx.fillStyle = glowPower >= 0.88 ? "#ffffff" : "#eef2f8";
    ctx.strokeStyle = "#08090c";
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(5.2, -10);
    ctx.lineTo(11.6, -10);
    ctx.quadraticCurveTo(13.2, -58, 8.2, -102); // Gentle graceful katana-greatsword curve!
    ctx.lineTo(3.4, -106);                      // Razor tip
    ctx.quadraticCurveTo(7.2, -56, 5.2, -10);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Metallic brushed silver fuller bevel + bright razor edge highlight
    ctx.fillStyle = "#b9c2d2";
    ctx.beginPath();
    ctx.moveTo(5.8, -12);
    ctx.lineTo(8.4, -12);
    ctx.quadraticCurveTo(9.8, -56, 6.2, -96);
    ctx.quadraticCurveTo(7.0, -56, 5.8, -12);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = glowPower >= 0.88 ? "#ffe596" : "#ffffff";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(11.2, -12);
    ctx.quadraticCurveTo(12.6, -58, 7.8, -101);
    ctx.stroke();

    // Dark obsidian-gold diamond filigree plate near blade base (exact detail from reference photo!)
    ctx.fillStyle = "#161822";
    ctx.beginPath();
    ctx.moveTo(8.4, -15); ctx.lineTo(10.8, -22); ctx.lineTo(8.4, -29); ctx.lineTo(6.2, -22);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#e5c158";
    ctx.fillRect(7.6, -23.2, 1.6, 2.4);

    ctx.restore();
}

export function draw9SShip(ctx, ship, nowSec, equippedWeapon = "pulse") {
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

    // TRATADO VIRTUOSO Charging Energy Ring around Ship while holding Right-Click!
    if (ship.gsCharging) {
        const ch = Math.max(0, Math.min(1, ship.gsCharge || 0));
        const full = ch >= 0.88;
        ctx.save();
        ctx.strokeStyle = full ? "#ffe596" : "rgba(244, 242, 234, 0.72)";
        ctx.lineWidth = full ? 2.6 : 1.8;
        ctx.beginPath();
        ctx.arc(0, 0, 26 + ch * 14, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ch);
        ctx.stroke();
        if (full) {
            ctx.rotate(nowSec * 4.5);
            ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
            ctx.setLineDash([6, 6]);
            ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.restore();
    }

    ctx.fillStyle = "rgba(0,0,0,0.42)";
    ctx.beginPath();
    ctx.ellipse(0, 13, 12, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(ship.angle);
    ctx.scale(ship.scaleX || 1, ship.scaleY || 1);

    // TRATADO VIRTUOSO Greatsword: Grows dynamically while charging, then sweeps in a colossal arc!
    if (ship.gsCharging) {
        const ch = Math.max(0, Math.min(1, ship.gsCharge || 0));
        const jitter = ch >= 0.85 ? (Math.random() - 0.5) * 2.2 : 0;
        const gsScale = 0.62 + ch * 1.18; // Grows dramatically from 0.62× up to 1.80×!
        ctx.save();
        ctx.translate(15 + jitter, 2 + jitter);
        ctx.rotate(0.55 + ch * 0.42); // Draws back over shoulder as charge builds!
        drawVirtuousTreatyBlade(ctx, gsScale, ch, nowSec);
        ctx.restore();
    } else if ((ship.gsSwingAnim || 0) > 0) {
        const sw = ship.gsSwingAnim;
        const dir = ship.gsSwingDir || 1;
        const prog = 1 - Math.max(0, sw / 0.32);
        const swingAng = -dir * (1.75 - prog * 3.5);
        ctx.save();
        ctx.translate(0, -4);
        ctx.rotate(swingAng);
        drawVirtuousTreatyBlade(ctx, (ship.gsSwingScale || 1.35) * 1.15, 1, nowSec);
        ctx.restore();
    }

    // Contrato Virtuoso Katana: ONLY visible during an active slash swing, with sleek black-and-ivory trim!
    if (equippedWeapon === "katana" && (ship.katanaSwingAnim || 0) > 0) {
        const sw = ship.katanaSwingAnim;
        const dir = ship.katanaSwingDir || 1;
        const swingAng = -dir * (1.15 - (sw / 0.22) * 2.3);
        ctx.save();
        ctx.translate(dir > 0 ? 11 : -11, -2);
        ctx.rotate(swingAng);
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = "#08090c";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-2, -3);
        ctx.lineTo(-1.8, -32);
        ctx.lineTo(1.5, -37);
        ctx.lineTo(2.4, -3);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Sleek obsidian-black tsuba guard & dark wrapped hilt
        ctx.fillStyle = "#0c0d12";
        ctx.fillRect(-5, -4, 10, 3);
        ctx.fillStyle = "#dcd6c2";
        ctx.fillRect(-4, -3, 8, 1);
        ctx.fillStyle = "#161822";
        ctx.fillRect(-2, -1, 4, 9);
        ctx.restore();
    }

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

// Pod 9J Sprite (Obsidian Black & Crimson Red rectangular NieR Pod + antenna + visor + twin articulated arms!)
export function drawPod153(ctx, pod, ship, nowSec) {
    if (!pod || !ship || ship.dead) return;
    const bob = Math.sin(nowSec * 5.2) * 2.4;
    const rec = (pod.recoil || 0) * 18;
    const aimA = ship.angle - Math.PI / 2;
    const px = pod.x - Math.cos(aimA) * rec;
    const py = pod.y - Math.sin(aimA) * rec + bob;

    ctx.save();
    ctx.translate(px, py);

    ctx.fillStyle = "rgba(0,0,0,0.42)";
    ctx.beginPath(); ctx.ellipse(0, 14 - bob * 0.5, 8, 3.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255, 59, 78, 0.18)";
    ctx.beginPath(); ctx.arc(0, 4, 12, 0, Math.PI * 2); ctx.fill();

    // Top thin tactical antenna + blinking crimson tip
    ctx.strokeStyle = "#5c6070";
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(4, -9); ctx.lineTo(6.5, -18); ctx.stroke();
    ctx.fillStyle = (Math.floor(nowSec * 5) % 2 === 0) ? "#ff3b4e" : "#ff8a96";
    ctx.fillRect(5.3, -19.5, 2.6, 2.6);

    // Twin tiny articulated dark-metal manipulator arms underneath
    const armSway = Math.sin(nowSec * 4.5) * 1.6;
    ctx.strokeStyle = "#3c404e";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-5, 6); ctx.lineTo(-8.5, 11 + armSway); ctx.lineTo(-5.5, 13.5 + armSway);
    ctx.moveTo(5, 6);  ctx.lineTo(8.5, 11 - armSway);  ctx.lineTo(5.5, 13.5 - armSway);
    ctx.stroke();

    // Rectangular Pod 9J main chassis (matte black + dark gunmetal top bevel + crimson optic slit)
    ctx.fillStyle = "#161820";
    ctx.strokeStyle = "#050609";
    ctx.lineWidth = 2;
    ctx.fillRect(-8.5, -9.5, 17, 15.5);
    ctx.strokeRect(-8.5, -9.5, 17, 15.5);

    ctx.fillStyle = "#262936";
    ctx.fillRect(-7.5, -8.5, 15, 3);
    ctx.fillStyle = "#08090e";
    ctx.fillRect(-6, -4.5, 12, 5.5);
    ctx.fillStyle = "#ff3b4e";
    ctx.fillRect(-4.5, -3, 9, 2.4);
    ctx.fillStyle = "#ffd6da";
    ctx.fillRect(-1.5, -2.5, 3, 1.4);

    // Subtle crimson accent stripe along bottom edge
    ctx.fillStyle = "#b82234";
    ctx.fillRect(-5.5, 2.8, 11, 1.6);

    ctx.restore();
}

// Multi-layered NieR Crescent Slash VFX for Contrato Virtuoso!
export function drawSlashArcs(ctx, slashes) {
    if (!slashes?.length) return;
    for (const sl of slashes) {
        const u = 1 - Math.max(0, sl.life / sl.maxLife);
        const alpha = Math.max(0, 1 - u * u);
        const startA = sl.angle - sl.arc * 0.5;
        const endA = sl.angle + sl.arc * 0.5;
        const sweepStart = sl.dir > 0 ? startA : endA;
        const sweepEnd = sl.dir > 0
            ? (startA + sl.arc * Math.min(1, 0.35 + u * 1.15))
            : (endA - sl.arc * Math.min(1, 0.35 + u * 1.15));
        const a0 = Math.min(sweepStart, sweepEnd);
        const a1 = Math.max(sweepStart, sweepEnd);
        const rOut = sl.range * (0.86 + u * 0.16);
        const rIn = sl.range * (0.34 + u * 0.42);

        ctx.save();
        ctx.translate(sl.x, sl.y);

        ctx.globalAlpha = alpha * 0.34;
        ctx.fillStyle = sl.color;
        ctx.beginPath();
        ctx.arc(0, 0, rOut, a0, a1);
        ctx.arc(0, 0, Math.max(8, rIn), a1, a0, true);
        ctx.closePath();
        ctx.fill();

        ctx.globalAlpha = alpha * 0.85;
        ctx.strokeStyle = "#08090c";
        ctx.lineWidth = 7 * (1 - u * 0.5);
        ctx.beginPath(); ctx.arc(0, 0, rOut, a0, a1); ctx.stroke();

        // Blazing ivory-white razor crescent edge
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 4.2 * (1 - u * 0.45);
        ctx.beginPath(); ctx.arc(0, 0, rOut, a0, a1); ctx.stroke();

        // Sleek obsidian-black inner contrast arc (golden edge accent for Tratado Virtuoso Greatsword!)
        ctx.globalAlpha = alpha * 0.85;
        ctx.strokeStyle = sl.isGreatsword ? "#e5c158" : "#0b0c12";
        ctx.lineWidth = (sl.isGreatsword ? 4.4 : 2.6) * (1 - u * 0.35);
        ctx.beginPath(); ctx.arc(0, 0, rOut * 0.85, a0 + 0.05, a1 - 0.05); ctx.stroke();

        ctx.restore();
    }
}

// Suspended Anime/NieR Delayed-Detonation Slash Scars over Paralyzed Enemies (Tratado Virtuoso)!
export function drawDelayedSlashes(ctx, delayedSlashes, nowSec) {
    if (!delayedSlashes?.length) return;
    for (const ds of delayedSlashes) {
        const u = 1 - Math.max(0, ds.timer / Math.max(0.01, ds.maxTimer));
        const len = (ds.isFull ? 44 : 28) * (0.72 + u * 0.42);
        const w = (ds.isFull ? 3.8 : 2.6) * (1 - u * 0.35);
        const tremble = u > 0.65 ? (Math.random() - 0.5) * 3 : 0;

        ctx.save();
        ctx.translate(ds.x + tremble, ds.y + tremble);

        // Frozen stasis diamond halo around paralyzed enemy
        ctx.strokeStyle = `rgba(255, 255, 255, ${(0.35 + u * 0.55).toFixed(2)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, 26 * (1.15 - u * 0.35), 0, Math.PI * 2);
        ctx.stroke();

        // Twin intersecting blazing white-gold diagonal cut lines
        for (const offA of [-0.42, 0.58]) {
            ctx.save();
            ctx.rotate(ds.angle + offA);
            ctx.strokeStyle = "#08090c";
            ctx.lineWidth = w + 3;
            ctx.beginPath(); ctx.moveTo(-len, 0); ctx.lineTo(len, 0); ctx.stroke();

            ctx.strokeStyle = u > 0.72 ? "#ffe596" : "#ffffff";
            ctx.lineWidth = w;
            ctx.beginPath(); ctx.moveTo(-len, 0); ctx.lineTo(len, 0); ctx.stroke();
            ctx.restore();
        }
        // Center tension flash spark
        const sparkR = 3 + u * 5 + Math.sin(nowSec * 36) * 1.5;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(0, 0, Math.max(1.5, sparkR), 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    }
}

function drawChessBossPieceShape(ctx, piece, fillCol, strokeCol, goldCol, isP2, nowSec) {
    ctx.fillStyle = fillCol;
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = 2.6;

    if (piece === "pawn") {
        // Regal Pawn silhouette (steps to the top rank to be crowned!)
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
        // Armored Fortress Rook
        ctx.fillRect(-18, -14, 36, 32); ctx.strokeRect(-18, -14, 36, 32);
        ctx.fillStyle = goldCol;
        ctx.fillRect(-19, -24, 10, 10); ctx.strokeRect(-19, -24, 10, 10);
        ctx.fillRect(-5, -24, 10, 10);  ctx.strokeRect(-5, -24, 10, 10);
        ctx.fillRect(9, -24, 10, 10);   ctx.strokeRect(9, -24, 10, 10);
        ctx.fillStyle = "#1c1f2b"; ctx.fillRect(-9, -4, 18, 12);
        ctx.fillStyle = "#ff2e44"; ctx.fillRect(-5, -1, 10, 6);
    } else if (piece === "knight") {
        // Royal Warhorse Knight
        ctx.beginPath();
        ctx.moveTo(-16, 18); ctx.lineTo(16, 18); ctx.lineTo(12, -2);
        ctx.lineTo(22, -10); ctx.lineTo(6, -24); ctx.lineTo(-9, -18); ctx.lineTo(-13, -4);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = goldCol;
        ctx.fillRect(-12, -16, 6, 19);
        ctx.fillStyle = "#ff3b4e";
        ctx.fillRect(5, -15, 5, 5);
    } else if (piece === "bishop") {
        // Cathedral Mitre Bishop
        ctx.beginPath();
        ctx.moveTo(-16, 18); ctx.lineTo(16, 18); ctx.lineTo(12, -4); ctx.lineTo(0, -25); ctx.lineTo(-12, -4);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = goldCol; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(-6, -13); ctx.lineTo(7, -3); ctx.stroke();
        ctx.fillStyle = "#9ce6f2"; ctx.fillRect(-4, -31, 8, 6);
        ctx.fillStyle = "#ff3b4e"; ctx.fillRect(-4, 2, 8, 7);
    } else if (piece === "king") {
        // Sovereign King with Royal Mantle, Jeweled Crown & Golden Cross!
        ctx.fillStyle = isP2 ? "#2b1624" : "#1c1f2e";
        ctx.beginPath();
        ctx.moveTo(-22, 18); ctx.lineTo(22, 18); ctx.lineTo(16, -6); ctx.lineTo(-16, -6);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = fillCol;
        ctx.beginPath();
        ctx.moveTo(-15, 18); ctx.lineTo(15, 18); ctx.lineTo(13, -12); ctx.lineTo(-13, -12);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Royal Crown Band
        ctx.fillStyle = goldCol;
        ctx.fillRect(-16, -18, 32, 7); ctx.strokeRect(-16, -18, 32, 7);
        ctx.beginPath();
        ctx.moveTo(-16, -18); ctx.lineTo(-19, -27); ctx.lineTo(-7, -21);
        ctx.lineTo(0, -29); ctx.lineTo(7, -21); ctx.lineTo(19, -27); ctx.lineTo(16, -18);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Tall Sovereign Cross atop the Crown!
        ctx.fillStyle = "#fff1b8";
        ctx.fillRect(-2.5, -42, 5, 14);
        ctx.fillRect(-7, -37, 14, 4.5);
        // Glowing visor eye
        ctx.fillStyle = "#ff3b4e";
        ctx.fillRect(-5, -6, 10, 5);
    } else {
        // PHASE II IMPERIAL QUEEN: 5-point starburst crown + crimson core + sovereign cape!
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
        // 5-point Crimson-Gold Queen Diadem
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

        // 1. Highlight Exact 64×64 Chessboard Attack Squares (Straight / Diagonal / L-Path / Coronation Square!)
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

        // 2. Elevated King Ascension Spotlight Beam & Rotating Floor Seal when Invulnerable!
        if (e.invuln && (e.jumpOffset || 0) > 12) {
            const pulse = 0.65 + Math.sin(nowSec * 6) * 0.25;
            ctx.save();
            // Vertical golden royal light pillar down to the tile
            const beam = ctx.createLinearGradient(e.x, e.y - (e.jumpOffset || 0) - 90, e.x, e.y + 18);
            beam.addColorStop(0, "rgba(255, 232, 160, 0)");
            beam.addColorStop(0.45, `rgba(229, 193, 88, ${(0.22 * pulse).toFixed(2)})`);
            beam.addColorStop(1, `rgba(229, 193, 88, ${(0.36 * pulse).toFixed(2)})`);
            ctx.fillStyle = beam;
            ctx.fillRect(e.x - 30, e.y - (e.jumpOffset || 0) - 90, 60, (e.jumpOffset || 0) + 108);

            // Rotating arcane seal on the chessboard floor tile
            ctx.translate(e.x, e.y);
            ctx.strokeStyle = `rgba(229, 193, 88, ${(0.75 * pulse).toFixed(2)})`;
            ctx.lineWidth = 2.2;
            ctx.beginPath(); ctx.arc(0, 0, 29, 0, Math.PI * 2); ctx.stroke();
            ctx.rotate(nowSec * 1.4);
            ctx.strokeRect(-20, -20, 40, 40);
            ctx.restore();
        }

        // 3. Sovereign Charge Ghost Afterimages!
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
    // Blue-and-white digital aura for Hacked Allied Units (blinks rapidly just before exploding!)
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

        // Phase 2 subtle royal crimson-gold aura behind Queen
        if (isP2 && !e.invuln) {
            const qa = ctx.createRadialGradient(0, 0, 6, 0, 0, 36);
            qa.addColorStop(0, "rgba(255, 59, 78, 0.28)");
            qa.addColorStop(1, "rgba(255, 59, 78, 0)");
            ctx.fillStyle = qa;
            ctx.beginPath(); ctx.arc(0, 0, 36, 0, Math.PI * 2); ctx.fill();
        }

        drawChessBossPieceShape(ctx, e.piece || "pawn", fillCol, strokeCol, goldCol, isP2, nowSec);

        // Persistent Sovereign Crown: once promoted, the Chess Boss NEVER loses its crown in ANY piece form!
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

        // Elevated King Immunity Shield Dome (Unmistakable visual indicator!)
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

        // Dramatic Falling Crown Cutscene Prop (Intro & Phase 2 Queen Coronation!)
        if (e.crownVisible) {
            const cy = -28 + (e.crownDropY || 0);
            const isQueenCrown = e.crownType === "queen";
            ctx.save();
            // Vertical god-ray light shaft guiding the Crown down from above!
            const ray = ctx.createLinearGradient(0, cy - 180, 0, 14);
            ray.addColorStop(0, "rgba(255, 240, 180, 0)");
            ray.addColorStop(1, isQueenCrown ? "rgba(255, 78, 102, 0.42)" : "rgba(255, 224, 128, 0.46)");
            ctx.fillStyle = ray;
            ctx.fillRect(-16, cy - 180, 32, Math.abs(cy - 180) + 14);

            // Pixel-art Royal Crown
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

    // Hack Progress Bar directly underneath HP bar (or clean blue Ally HP bar when hacked!)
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

export function drawBullets(ctx, bullets, nowSec) {
    for (const b of bullets) {
        if (b.isLance) {
            // Upgraded Ornate NieR Glaive/Lanza Boomerang rotated along its flight vector!
            const ang = Math.atan2(b.vy, b.vx);
            const turbo = b.phase === "return" && b.fastReturn;
            ctx.save();
            ctx.translate(b.x, b.y);
            ctx.rotate(ang);
            // Luminous spear wake aura
            ctx.fillStyle = turbo ? "rgba(110, 231, 255, 0.34)" : (b.fullCharged ? "rgba(229, 193, 88, 0.30)" : "rgba(220, 214, 194, 0.22)");
            ctx.beginPath(); ctx.ellipse(-4, 0, 28, 7.5, 0, 0, Math.PI * 2); ctx.fill();
            // Dark obsidian shaft with gold grip rings
            ctx.fillStyle = "#181a24";
            ctx.strokeStyle = "#08090c"; ctx.lineWidth = 1.4;
            ctx.fillRect(-24, -2, 26, 4); ctx.strokeRect(-24, -2, 26, 4);
            ctx.fillStyle = turbo ? "#6ee7ff" : "#e5c158";
            ctx.fillRect(-17, -2.4, 3, 4.8); ctx.fillRect(-9, -2.4, 3, 4.8);
            // Winged gold-cyan cross-prongs
            ctx.beginPath();
            ctx.moveTo(1, -8); ctx.lineTo(6, -2.5); ctx.lineTo(6, 2.5); ctx.lineTo(1, 8); ctx.lineTo(-1, 2); ctx.lineTo(-1, -2);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            // Razor ivory-white & cyan leaf spearhead
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.moveTo(26, 0); ctx.lineTo(5, -6.5); ctx.lineTo(9, 0); ctx.lineTo(5, 6.5);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = turbo ? "#6ee7ff" : "#9ce6f2";
            ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(8, -2); ctx.lineTo(8, 2); ctx.closePath(); ctx.fill();
            // Tail stabilizer diamond
            ctx.fillStyle = turbo ? "#ffffff" : "#e5c158";
            ctx.beginPath(); ctx.moveTo(-28, 0); ctx.lineTo(-22, -4.5); ctx.lineTo(-20, 0); ctx.lineTo(-22, 4.5); ctx.closePath(); ctx.fill();
            ctx.restore();
            continue;
        }
        if (b.friendly && b.weaponId === "pulse") {
            // Upgraded Pulso Estándar: Sleek Ivory & Cyan YoRHa Plasma Dart with luminous needle wake!
            const ang = Math.atan2(b.vy, b.vx);
            ctx.save();
            ctx.translate(b.x, b.y);
            ctx.rotate(ang);
            // Soft cyan plasma wake
            const wake = ctx.createLinearGradient(-18, 0, 8, 0);
            wake.addColorStop(0, "rgba(156, 230, 242, 0)");
            wake.addColorStop(1, "rgba(156, 230, 242, 0.55)");
            ctx.fillStyle = wake;
            ctx.fillRect(-18, -2.6, 24, 5.2);
            // Crisp tapered ivory dart body with dark obsidian outline
            ctx.fillStyle = "#f7f5ee";
            ctx.strokeStyle = "#08090c"; ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(10, 0); ctx.lineTo(1, -3.8); ctx.lineTo(-9, -1.6); ctx.lineTo(-6, 0); ctx.lineTo(-9, 1.6); ctx.lineTo(1, 3.8);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            // Glowing cyan core needle
            ctx.fillStyle = "#9ce6f2";
            ctx.fillRect(-2, -1.2, 8, 2.4);
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(3, -0.8, 4, 1.6);
            ctx.restore();
            continue;
        }
        if (b.friendly && b.weaponId === "shotgun") {
            // Upgraded Escopeta de Fragmentos: Jagged spinning molten-amber & ivory demolition shrapnel!
            const ang = Math.atan2(b.vy, b.vx);
            ctx.save();
            ctx.translate(b.x, b.y);
            // Fiery directional ember streak
            ctx.save();
            ctx.rotate(ang);
            ctx.fillStyle = "rgba(255, 146, 56, 0.34)";
            ctx.fillRect(-13, -2.5, 14, 5);
            ctx.restore();
            // Tumbling jagged pixel shard
            ctx.rotate(b.rot || (nowSec * 14));
            ctx.fillStyle = "#ff9b42";
            ctx.strokeStyle = "#08090c"; ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(0, -5.8); ctx.lineTo(4.8, -1); ctx.lineTo(2.4, 5.2); ctx.lineTo(-4.4, 3.2); ctx.lineTo(-5.2, -2.4);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#fff5d6";
            ctx.fillRect(-1.8, -1.8, 3.6, 3.6);
            ctx.restore();
            continue;
        }
        if (b.isSlashWave) {
            const ang = Math.atan2(b.vy, b.vx);
            ctx.save();
            ctx.translate(b.x, b.y);
            ctx.rotate(ang);
            ctx.strokeStyle = "#08090c";
            ctx.lineWidth = 5.4;
            ctx.beginPath(); ctx.arc(-4, 0, b.radius + 2, -1.05, 1.05); ctx.stroke();
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.arc(-4, 0, b.radius + 2, -1.0, 1.0); ctx.stroke();
            ctx.restore();
            continue;
        }
        if (b.isPodShot) {
            // Pod 9J Fine Comet Projectile: long fading comet tail + small core dot + rotating fine square around it!
            ctx.save();
            if (b.trail && b.trail.length > 1) {
                for (let t = 1; t < b.trail.length; t++) {
                    const p0 = b.trail[t - 1], p1 = b.trail[t];
                    const frac = t / b.trail.length;
                    ctx.strokeStyle = frac > 0.72
                        ? `rgba(255, 255, 255, ${(frac * 0.72).toFixed(2)})`
                        : `rgba(255, 72, 92, ${(frac * 0.58).toFixed(2)})`;
                    ctx.lineWidth = 0.7 + frac * 2.2;
                    ctx.beginPath();
                    ctx.moveTo(p0.x, p0.y);
                    ctx.lineTo(p1.x, p1.y);
                    ctx.stroke();
                }
            }
            ctx.translate(b.x, b.y);
            // Rotating fine square orbiting the central dot
            ctx.save();
            ctx.rotate(nowSec * 11 + b.x * 0.04);
            ctx.strokeStyle = "#ff4d5f";
            ctx.lineWidth = 1.25;
            ctx.strokeRect(-3.6, -3.6, 7.2, 7.2);
            ctx.restore();
            // Crisp small circular core dot
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            continue;
        }
        if (b.isAllyBullet) {
            ctx.save();
            ctx.translate(b.x, b.y);
            ctx.rotate(nowSec * 6);
            const sz = b.radius * 1.9;
            ctx.fillStyle = "rgba(110, 231, 255, 0.38)";
            ctx.beginPath(); ctx.arc(0, 0, b.radius * 2.3, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = b.heavy ? "#38bdf8" : "#6ee7ff";
            ctx.fillRect(-sz / 2, -sz / 2, sz, sz);
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 1.8;
            ctx.strokeRect(-sz / 2, -sz / 2, sz, sz);
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(-2, -2, 4, 4);
            ctx.restore();
            continue;
        }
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
    const hostiles = enemies.filter((e) => !e.isAlly);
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
