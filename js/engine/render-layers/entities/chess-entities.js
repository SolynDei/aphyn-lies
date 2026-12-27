// Zona 1 — «El Tablero» High-Craft Pixel-Art Chess Automata Sprite Module
// Consistent Royal Ivory / Obsidian-Slate / Antique Brass / Crimson-Optic material language
// matching the visual craft bar of Zona 3!

function pPoly(ctx, pts, fill, stroke = null, lw = 1.8) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

function drawGroundShadow(ctx, rx, ry, y = 15) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.44)";
    ctx.beginPath(); ctx.ellipse(0, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}

function drawTieredPlinth(ctx, w, y, ivory, shade, rim, ink = "#08090f") {
    pPoly(ctx, [[-w, y + 3], [w, y + 3], [w - 2, y - 2], [-w + 2, y - 2]], shade, ink, 1.8);
    ctx.fillStyle = ivory; ctx.fillRect(-w + 3, y - 1, (w - 3) * 2, 2);
    ctx.fillStyle = rim; ctx.fillRect(-w + 2, y - 3, (w - 2) * 2, 2);
    ctx.fillStyle = "#08090f"; ctx.fillRect(-w + 2, y + 2, (w - 2) * 2, 1);
}

function drawChessPawnSprite(ctx, e, flash, nowSec) {
    const bob = Math.sin(nowSec * 4.2 + e.x * 0.03) * 0.9;
    const isDash = (e.dashTimer || 0) > 0;
    const ivory = flash ? "#ffffff" : (isDash ? "#ff8290" : "#f4ecda");
    const mid   = flash ? "#ffffff" : (isDash ? "#e03e52" : "#dfd3b8");
    const shade = flash ? "#ffffff" : (isDash ? "#8f1d2e" : "#9c917c");
    const gold  = flash ? "#fff5d2" : "#d8b458";

    drawGroundShadow(ctx, 13, 5, 14);
    drawTieredPlinth(ctx, 13, 11, ivory, shade, gold);

    // Fluted tapered torso
    pPoly(ctx, [[-10, 8], [10, 8], [7, -3], [-7, -3]], mid, "#08090f", 2);
    ctx.fillStyle = ivory; ctx.fillRect(-7, -2, 6, 9);
    ctx.fillStyle = shade; ctx.fillRect(2, -2, 6, 9);
    // Vertical center brass stripe
    ctx.fillStyle = gold; ctx.fillRect(-1, -1, 2, 8);

    // Sculpted brass gorget collar + rivets
    ctx.translate(0, bob);
    pPoly(ctx, [[-10, -2], [10, -2], [9, -6], [-9, -6]], gold, "#08090f", 1.7);
    ctx.fillStyle = "#fff1c0"; ctx.fillRect(-8, -5, 16, 1.5);
    ctx.fillStyle = "#5c4218"; ctx.fillRect(-6, -3.5, 2, 1.5); ctx.fillRect(4, -3.5, 2, 1.5);

    // Armored helm sphere w/ specular crescent & crimson visor slit
    ctx.fillStyle = mid; ctx.strokeStyle = "#08090f"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, -12, 8.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = ivory;
    ctx.beginPath(); ctx.arc(-2, -13.5, 5.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#161a26"; ctx.fillRect(-5.5, -13.5, 11, 4.5);
    ctx.fillStyle = isDash ? "#fff2c2" : "#ff3b4e";
    ctx.fillRect(-4, -12.5, 8, 2.5);
    ctx.fillStyle = "#ffffff"; ctx.fillRect(-1, -12.5, 2, 1.5);
    // Little brass finial spike
    pPoly(ctx, [[-2, -20], [2, -20], [0, -24]], gold, "#08090f", 1.2);
}

function drawChessBishopSprite(ctx, e, flash, nowSec, royal = false) {
    const bob = Math.sin(nowSec * 3.4 + e.x * 0.04) * 1.4;
    const sc = royal ? 1.26 : 1.0;
    ctx.save();
    ctx.scale(sc, sc);
    drawGroundShadow(ctx, 14, 5.5, 16);

    if (royal) {
        // Radiant liturgical halo ring behind Alfil Coronado
        ctx.save();
        ctx.translate(0, -8 + bob * 0.6);
        ctx.rotate(nowSec * 0.9);
        ctx.strokeStyle = "rgba(229, 193, 88, 0.72)"; ctx.lineWidth = 1.8;
        ctx.setLineDash([7, 4]);
        ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
    }

    const slate = flash ? "#ffffff" : (royal ? "#1d2233" : "#272d40");
    const hi    = flash ? "#ffffff" : (royal ? "#353e58" : "#404a66");
    const deep  = flash ? "#ffffff" : "#121622";
    const gold  = flash ? "#fff2c4" : "#e5c158";

    drawTieredPlinth(ctx, 13, 13, hi, deep, gold);

    // Tall tapered obsidian robe + gold stole trim
    pPoly(ctx, [[-12, 10], [12, 10], [8, -4], [-8, -4]], slate, gold, 2);
    ctx.fillStyle = hi; pPoly(ctx, [[-9, 9], [-1, 9], [-2, -3], [-6, -3]], hi);
    ctx.fillStyle = deep; pPoly(ctx, [[3, 9], [10, 9], [6, -3], [2, -3]], deep);
    ctx.fillStyle = gold; ctx.fillRect(-1.5, -2, 3, 12);
    ctx.fillRect(-7, 5, 14, 2);

    // Sculpted split mitre hood with crisp diagonal liturgical notch
    ctx.translate(0, bob);
    pPoly(ctx, [[-9, -3], [9, -3], [6, -15], [0, -22], [-6, -15]], slate, gold, 2);
    ctx.fillStyle = hi; pPoly(ctx, [[-6, -4], [-1, -4], [-1, -18], [-5, -13]], hi);
    ctx.strokeStyle = "#f4ecda"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-4, -13); ctx.lineTo(5.5, -5.5); ctx.stroke();

    // Glowing ruby chest core + floating cyan/gold crown jewel
    ctx.fillStyle = "#0e111a"; ctx.fillRect(-4, 0, 8, 7);
    ctx.fillStyle = "#ff3b4e"; ctx.fillRect(-2.5, 1.5, 5, 4);
    ctx.fillStyle = "#ffccd4"; ctx.fillRect(-1.5, 1.5, 2, 2);
    const gemY = -26 + Math.sin(nowSec * 5) * 1.4;
    pPoly(ctx, [[0, gemY - 4], [4, gemY], [0, gemY + 4], [-4, gemY]], royal ? gold : "#6ee7ff", "#08090f", 1.2);
    ctx.fillStyle = "#ffffff"; ctx.fillRect(-1, gemY - 2, 2, 2);
    ctx.restore();
}

function drawChessRookSprite(ctx, e, flash, nowSec, royal = false) {
    const sc = royal ? 1.32 : 1.0;
    const isWind = (e.heavyWindup || 0) > 0;
    ctx.save();
    ctx.scale(sc, sc);
    drawGroundShadow(ctx, 18, 6.5, 16);

    const ivory = flash ? "#ffffff" : (royal ? "#f6efe0" : "#e9e0cb");
    const mid   = flash ? "#ffffff" : (royal ? "#dfd3b8" : "#cbc1a8");
    const shade = flash ? "#ffffff" : "#8f8572";
    const gold  = flash ? "#fff2c4" : "#d8b458";

    drawTieredPlinth(ctx, 17, 13, ivory, shade, gold);

    // Fortress body with chamfered armored side buttresses
    pPoly(ctx, [[-15, 10], [15, 10], [14, -10], [-14, -10]], mid, "#08090f", 2.1);
    ctx.fillStyle = ivory; ctx.fillRect(-13, -9, 9, 18);
    ctx.fillStyle = shade; ctx.fillRect(5, -9, 8, 18);
    // Horizontal ashlar stone masonry grooves
    ctx.fillStyle = "rgba(18, 20, 28, 0.35)";
    ctx.fillRect(-13, -2, 26, 1.5);
    ctx.fillRect(-13, 4, 26, 1.5);

    // Ornate corner brass shields (extra winged brackets on Torre Real!)
    ctx.fillStyle = gold; ctx.strokeStyle = "#08090f"; ctx.lineWidth = 1.4;
    ctx.fillRect(-17, -6, 4, 13); ctx.strokeRect(-17, -6, 4, 13);
    ctx.fillRect(13, -6, 4, 13);  ctx.strokeRect(13, -6, 4, 13);
    if (royal) {
        // Hanging crimson royal pennants on sides
        const sw = Math.sin(nowSec * 4) * 1.5;
        pPoly(ctx, [[-17, -4], [-21, -2], [-20 + sw, 10], [-17, 7]], "#a82436", "#08090f", 1.2);
        pPoly(ctx, [[17, -4], [21, -2], [20 - sw, 10], [17, 7]], "#a82436", "#08090f", 1.2);
    }

    // 3 Carved battlement merlons w/ gilded caps
    for (const [mx, mw, mh] of [[-16, 9, 10], [-4.5, 9, royal ? 13 : 10], [7, 9, 10]]) {
        ctx.fillStyle = ivory; ctx.strokeStyle = "#08090f"; ctx.lineWidth = 1.8;
        ctx.fillRect(mx, -10 - mh, mw, mh + 2); ctx.strokeRect(mx, -10 - mh, mw, mh + 2);
        ctx.fillStyle = gold; ctx.fillRect(mx + 1, -10 - mh + 1, mw - 2, 3);
    }

    // Recessed portcullis grate & glowing furnace heart
    ctx.fillStyle = "#181c28"; ctx.strokeStyle = gold; ctx.lineWidth = 1.5;
    ctx.fillRect(-8, -6, 16, 13); ctx.strokeRect(-8, -6, 16, 13);
    const coreCol = isWind ? ((Math.floor(nowSec * 20) % 2 === 0) ? "#ffffff" : "#ff2e44") : "#ff3b4e";
    ctx.fillStyle = coreCol; ctx.fillRect(-5, -2.5, 10, 6);
    if (royal) {
        ctx.fillStyle = "#262b38";
        ctx.fillRect(-4, -5, 1.5, 11); ctx.fillRect(2.5, -5, 1.5, 11);
    }
    ctx.restore();
}

function drawChessKnightSprite(ctx, e, flash, nowSec, royal = false) {
    const sc = royal ? 1.28 : 1.0;
    ctx.save();
    ctx.scale(sc, sc);
    drawGroundShadow(ctx, 14, 5.5, 16);

    const ivory = flash ? "#ffffff" : (royal ? "#f7f0e2" : "#ece3cf");
    const mid   = flash ? "#ffffff" : (royal ? "#e2d6bc" : "#d1c7ae");
    const shade = flash ? "#ffffff" : "#968c78";
    const gold  = flash ? "#fff2c4" : "#d8b458";

    drawTieredPlinth(ctx, 14, 13, ivory, shade, gold);

    // Sculpted armored warhorse bust + articulated brass mane plates
    pPoly(ctx, [
        [-12, 11], [12, 11], [9, -2], [17, -7], [15, -12], [6, -18], [-2, -20], [-9, -15], [-12, -4]
    ], mid, royal ? gold : "#08090f", royal ? 2.4 : 2);
    // Light facet along snout & neck
    pPoly(ctx, [[-4, 10], [7, 10], [6, -2], [14, -7], [6, -15], [-2, -13]], ivory);
    pPoly(ctx, [[-11, 10], [-4, 10], [-5, -13], [-10, -4]], shade);

    // Layered brass mane plates down the spine
    for (let m = 0; m < 4; m++) {
        ctx.fillStyle = m % 2 === 0 ? gold : "#a88332";
        ctx.strokeStyle = "#08090f"; ctx.lineWidth = 1.2;
        ctx.fillRect(-13 + m * 0.6, -14 + m * 5, 6, 4.5);
        ctx.strokeRect(-13 + m * 0.6, -14 + m * 5, 6, 4.5);
    }

    // Cheek bridle strap & blazing crimson optic
    ctx.strokeStyle = gold; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(2, -10); ctx.lineTo(13, -8); ctx.stroke();
    ctx.fillStyle = "#161a24"; ctx.fillRect(3, -14, 6, 5);
    ctx.fillStyle = "#ff3b4e"; ctx.fillRect(4.5, -12.5, 4, 2.5);
    ctx.fillStyle = "#ffffff"; ctx.fillRect(6, -12.5, 1.5, 1.5);

    if (royal) {
        // Golden royal crest plume atop Caballo Real
        const fl = Math.sin(nowSec * 5) * 1.6;
        pPoly(ctx, [[-6, -19], [1, -28], [6, -20]], gold, "#08090f", 1.5);
        pPoly(ctx, [[-10, -18], [-16 + fl, -24], [-8, -22]], "#c93b4b", "#08090f", 1.2);
    }
    ctx.restore();
}

export function drawChessBossPieceShape(ctx, piece, fillCol, strokeCol, goldCol, isP2, nowSec) {
    // Sovereign Boss morph forms — layered royal automata craftsmanship!
    const shade = isP2 ? "#6e3240" : "#968c76";
    const hi    = "#fff8e8";
    drawGroundShadow(ctx, 24, 9, 19);

    if (piece === "pawn") {
        drawTieredPlinth(ctx, 16, 16, hi, shade, goldCol);
        pPoly(ctx, [[-12, 13], [12, 13], [9, -2], [-9, -2]], fillCol, strokeCol, 2.2);
        ctx.fillStyle = shade; ctx.fillRect(2, -1, 8, 13);
        ctx.fillStyle = goldCol; ctx.fillRect(-12, -5, 24, 5); ctx.strokeRect(-12, -5, 24, 5);
        ctx.fillStyle = fillCol; ctx.strokeStyle = strokeCol; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(0, -14, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#141824"; ctx.fillRect(-6, -16, 12, 5);
        ctx.fillStyle = "#ff3b4e"; ctx.fillRect(-4.5, -14.5, 9, 2.5);
    } else if (piece === "rook") {
        drawChessRookSprite(ctx, { heavyWindup: 0 }, false, nowSec, true);
    } else if (piece === "knight") {
        drawChessKnightSprite(ctx, {}, false, nowSec, true);
    } else if (piece === "bishop") {
        drawChessBishopSprite(ctx, {}, false, nowSec, true);
    } else if (piece === "king") {
        const capeSway = Math.sin(nowSec * 3) * 3;
        pPoly(ctx, [[-23, 19], [23, 19], [17, -9], [-17, -9]], isP2 ? "#3d1222" : "#1c2030", strokeCol, 2.2);
        pPoly(ctx, [[-20, 14], [-26 + capeSway, 19], [-15, 0]], isP2 ? "#9e243a" : "#3a2534");
        drawTieredPlinth(ctx, 18, 16, hi, shade, goldCol);
        pPoly(ctx, [[-14, 14], [14, 14], [12, -12], [-12, -12]], fillCol, strokeCol, 2.4);
        ctx.fillStyle = shade; ctx.fillRect(3, -11, 8, 24);
        ctx.fillStyle = goldCol; ctx.fillRect(-16, -18, 32, 7); ctx.strokeRect(-16, -18, 32, 7);
        pPoly(ctx, [[-16, -18], [-19, -28], [-7, -21], [0, -30], [7, -21], [19, -28], [16, -18]], goldCol, "#08090c", 2);
        ctx.fillStyle = "#fff1b8"; ctx.fillRect(-2.5, -43, 5, 14); ctx.fillRect(-7, -38, 14, 4.5);
        ctx.fillStyle = "#161a26"; ctx.fillRect(-7, -8, 14, 7);
        ctx.fillStyle = "#ff3b4e"; ctx.fillRect(-5, -6, 10, 3.5);
    } else {
        // Reina del Tablero — crimson-ivory sovereign silhouette!
        const pulse = 0.65 + Math.sin(nowSec * 8) * 0.35;
        pPoly(ctx, [[-26, 20], [26, 20], [19, -10], [-19, -10]], "#2f0e1c", strokeCol, 2.4);
        drawTieredPlinth(ctx, 20, 17, hi, shade, goldCol);
        pPoly(ctx, [[-17, 16], [17, 16], [22, -14], [9, -3], [0, -26], [-9, -3], [-22, -14]], fillCol, strokeCol, 2.4);
        ctx.fillStyle = shade; pPoly(ctx, [[3, 15], [15, 15], [19, -10], [8, -2], [2, -18]]);
        ctx.fillStyle = goldCol;
        for (const [cx, cy] of [[-22, -16], [-10, -19], [0, -29], [10, -19], [22, -16]]) {
            ctx.beginPath(); ctx.arc(cx, cy, 3.5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = `rgba(255, 59, 78, ${pulse.toFixed(2)})`;
        pPoly(ctx, [[0, -11], [8, 1], [0, 13], [-8, 1]]);
        ctx.fillStyle = "#ffffff"; ctx.fillRect(-2, -1, 4, 4);
    }
}

export function drawChessEnemy(ctx, e, nowSec, flash) {
    if (e.kind === "chess_pawn") { drawChessPawnSprite(ctx, e, flash, nowSec); return true; }
    if (e.kind === "chess_bishop") { drawChessBishopSprite(ctx, e, flash, nowSec, false); return true; }
    if (e.kind === "chess_bishop_boss") { drawChessBishopSprite(ctx, e, flash, nowSec, true); return true; }
    if (e.kind === "chess_rook") { drawChessRookSprite(ctx, e, flash, nowSec, false); return true; }
    if (e.kind === "chess_miniboss") { drawChessRookSprite(ctx, e, flash, nowSec, true); return true; }
    if (e.kind === "chess_knight") { drawChessKnightSprite(ctx, e, flash, nowSec, false); return true; }
    if (e.kind === "chess_knight_boss") { drawChessKnightSprite(ctx, e, flash, nowSec, true); return true; }
    return false;
}
