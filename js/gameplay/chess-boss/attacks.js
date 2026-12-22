// Zone 1 Sovereign Chess Boss Attack Planning & Summon Guards

import { HP_PER_HEART, ENEMY_REGISTRY } from "../../data/enemies-config.js";
import {
    BOSS_MIN_COL, BOSS_MAX_COL, BOSS_MIN_ROW, BOSS_MAX_ROW,
    tileToWorld, worldToTile
} from "./constants.js";

export function buildLineTiles(c0, r0, dc, dr, maxSteps) {
    const tiles = [];
    let c = c0, r = r0;
    for (let s = 1; s <= maxSteps; s++) {
        const nc = c + dc, nr = r + dr;
        if (nc < BOSS_MIN_COL || nc > BOSS_MAX_COL || nr < BOSS_MIN_ROW || nr > BOSS_MAX_ROW) break;
        c = nc; r = nr;
        tiles.push({ col: c, row: r, isTarget: false });
    }
    if (tiles.length) tiles[tiles.length - 1].isTarget = true;
    return tiles;
}

export function planNextChessAttack(g, b) {
    const curT = worldToTile(b.x, b.y);
    b.col = curT.col; b.row = curT.row;
    const snapped = tileToWorld(b.col, b.row);
    b.x = snapped.x; b.y = snapped.y;
    b.fromX = snapped.x; b.fromY = snapped.y;

    const pT = worldToTile(g.ship.x, g.ship.y);
    const dc = pT.col - b.col;
    const dr = pT.row - b.row;
    const ad = Math.abs(dc);
    const ar = Math.abs(dr);
    const p2 = b.phase === 2;

    // 1. PHASE 2 EXCLUSIVE: Periodically morph into KING, levitate immune & summon chess pieces!
    const hostilesAlive = g.enemies.filter((o) => o && o !== b && !o.isAlly && o.hp > 0).length;
    if (p2 && b.chainLeft <= 0 && hostilesAlive === 0 && b.attacksSinceSummon >= b.summonThreshold) {
        b.attacksSinceSummon = 0;
        b.summonThreshold = 4;
        b.piece = "king";
        b.invuln = true;
        b.aiState = "king_rise";
        b.aiTimer = 0.72;
        b.stateDuration = 0.72;
        b.telegraphTiles = [];
        g.audio.playSfx("seal");
        g.r2d.spawnRing(b.x, b.y, "#e5c158", 110);
        g.ui.toast("¡Se convierte en Rey y se eleva inmune! Destruye las piezas invocadas.");
        return;
    }

    // 2. Phase 2 occasional Queen Checkmate Star attack!
    if (p2 && b.chainLeft <= 0 && Math.random() < 0.24) {
        b.piece = "queen";
        b.attackKind = "queen_star";
        b.targetCol = b.col; b.targetRow = b.row;
        b.toX = b.x; b.toY = b.y;
        b.telegraphTiles = [];
        const dirs8 = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
        for (const [ox, oy] of dirs8) {
            const line = buildLineTiles(b.col, b.row, ox, oy, 4);
            for (const lt of line) b.telegraphTiles.push({ ...lt, accent: "#ff3b4e" });
        }
        b.aiState = "telegraph";
        b.aiTimer = 0.52;
        b.stateDuration = 0.52;
        b.attacksSinceSummon += 1;
        b.squashX = 1.24; b.squashY = 0.8;
        g.audio.beep(660, 0.08, "sawtooth", 0.036);
        g.r2d.spawnRing(b.x, b.y, "#ff3b4e", 82);
        return;
    }

    // 3. Dynamic Chessboard Reading based on Player's Tile Position!
    const isExactL = (ad === 2 && ar === 1) || (ad === 1 && ar === 2);
    const isNearL = ad >= 1 && ar >= 1 && Math.abs(ad - ar) === 1 && (ad + ar) <= 5;
    const isOrthogonal = (ad <= 1 || ar <= 1) && (ad + ar > 0);
    const isDiagonal = ad >= 2 && ar >= 2 && Math.abs(ad - ar) <= 1;

    let chosen = "rook";
    if (isExactL || (isNearL && Math.random() < 0.72)) {
        chosen = "knight";
    } else if (isOrthogonal) {
        chosen = "rook";
    } else if (isDiagonal) {
        chosen = "bishop";
    } else {
        chosen = (Math.abs(ad - ar) <= 2 && ad >= 2 && ar >= 2) ? "bishop" : (Math.random() < 0.5 ? "knight" : "rook");
    }

    b.attacksSinceSummon += 1;
    b.crossedTiles = 0;

    if (chosen === "knight") {
        const lMoves = [
            [2, 1], [2, -1], [-2, 1], [-2, -1],
            [1, 2], [1, -2], [-1, 2], [-1, -2]
        ];
        if (p2 && (ad + ar) >= 6) {
            lMoves.push([3, 2], [3, -2], [-3, 2], [-3, -2], [2, 3], [2, -3], [-2, 3], [-2, -3]);
        }
        let bestMove = null, bestDist = Infinity;
        for (const [mc, mr] of lMoves) {
            const nc = b.col + mc, nr = b.row + mr;
            if (nc < BOSS_MIN_COL || nc > BOSS_MAX_COL || nr < BOSS_MIN_ROW || nr > BOSS_MAX_ROW) continue;
            const d = Math.hypot(pT.col - nc, pT.row - nr);
            if (d < bestDist) { bestDist = d; bestMove = [mc, mr, nc, nr]; }
        }
        if (bestMove) {
            const [mc, mr, nc, nr] = bestMove;
            b.piece = "knight";
            b.attackKind = "knight";
            b.targetCol = nc; b.targetRow = nr;
            const dest = tileToWorld(nc, nr);
            b.toX = dest.x; b.toY = dest.y;

            b.telegraphTiles = [];
            const sc = Math.sign(mc), sr = Math.sign(mr);
            if (Math.abs(mc) >= Math.abs(mr)) {
                for (let s = 1; s <= Math.abs(mc); s++) b.telegraphTiles.push({ col: b.col + sc * s, row: b.row, accent: "#e5c158", isTarget: false });
                for (let s = 1; s <= Math.abs(mr); s++) b.telegraphTiles.push({ col: nc, row: b.row + sr * s, accent: "#ff3b4e", isTarget: s === Math.abs(mr) });
            } else {
                for (let s = 1; s <= Math.abs(mr); s++) b.telegraphTiles.push({ col: b.col, row: b.row + sr * s, accent: "#e5c158", isTarget: false });
                for (let s = 1; s <= Math.abs(mc); s++) b.telegraphTiles.push({ col: b.col + sc * s, row: nr, accent: "#ff3b4e", isTarget: s === Math.abs(mc) });
            }
            b.aiState = "telegraph";
            b.aiTimer = p2 ? 0.34 : 0.45;
            b.stateDuration = b.aiTimer;
            b.squashX = 1.25; b.squashY = 0.78;
            g.audio.beep(520, 0.06, "triangle", 0.032);
            g.r2d.spawnRing(b.x, b.y, "#e5c158", 54);
            return;
        }
    }

    if (chosen === "bishop") {
        const sdc = dc >= 0 ? 1 : -1;
        const sdr = dr >= 0 ? 1 : -1;
        const maxDiag = Math.max(2, Math.min(p2 ? 6 : 5, Math.max(ad, ar) + 1));
        const line = buildLineTiles(b.col, b.row, sdc, sdr, maxDiag);
        if (line.length >= 2) {
            const endT = line[line.length - 1];
            b.piece = (p2 && b.chainLeft > 0) ? "queen" : "bishop";
            b.attackKind = "bishop";
            b.targetCol = endT.col; b.targetRow = endT.row;
            const dest = tileToWorld(endT.col, endT.row);
            b.toX = dest.x; b.toY = dest.y;
            b.telegraphTiles = line.map((t) => ({ ...t, accent: p2 ? "#ff3b4e" : "#9ce6f2" }));
            b.aiState = "telegraph";
            b.aiTimer = p2 ? 0.32 : 0.43;
            b.stateDuration = b.aiTimer;
            b.squashX = 0.82; b.squashY = 1.24;
            g.audio.beep(590, 0.06, "triangle", 0.03);
            g.r2d.spawnRing(b.x, b.y, "#9ce6f2", 54);
            return;
        }
    }

    // Bulletproof Orthogonal Rook/Queen Charge: ranks all 4 directions toward player & guarantees >= 2 valid squares!
    const orthoDirs = [[1, 0], [-1, 0], [0, 1], [0, -1]]
        .map(([ox, oy]) => {
            const line = buildLineTiles(b.col, b.row, ox, oy, p2 ? 9 : 7);
            const dot = ox * dc + oy * dr;
            return { ox, oy, line, score: dot };
        })
        .filter((d) => d.line.length >= 2)
        .sort((a, z) => z.score - a.score);

    const picked = orthoDirs[0];
    if (!picked) {
        b.aiState = "recover";
        b.aiTimer = 0.25;
        b.stateDuration = 0.25;
        return;
    }

    const distTiles = picked.ox !== 0 ? ad : ar;
    const stopIdx = Math.min(picked.line.length - 1, Math.max(2, distTiles + 1));
    const trimmed = picked.line.slice(0, stopIdx + 1);
    trimmed.forEach((t, idx) => { t.isTarget = (idx === trimmed.length - 1); });

    const endT = trimmed[trimmed.length - 1];
    b.piece = (p2 && Math.random() < 0.45) ? "queen" : "rook";
    b.attackKind = "rook";
    b.targetCol = endT.col; b.targetRow = endT.row;
    const dest = tileToWorld(endT.col, endT.row);
    b.toX = dest.x; b.toY = dest.y;
    b.telegraphTiles = trimmed.map((t) => ({ ...t, accent: "#ff3b4e" }));
    b.aiState = "telegraph";
    b.aiTimer = p2 ? 0.30 : 0.43;
    b.stateDuration = b.aiTimer;
    b.squashX = 1.24; b.squashY = 0.8;
    g.audio.beep(390, 0.07, "sawtooth", 0.032);
    g.r2d.spawnRing(b.x, b.y, "#ff3b4e", 56);
}

export function spawnKingSummonGuard(g, b) {
    const kinds = ["chess_pawn", "chess_bishop", "chess_knight", "chess_rook"];
    const usedTiles = new Set([`${b.col},${b.row}`]);
    const pT = worldToTile(g.ship.x, g.ship.y);
    usedTiles.add(`${pT.col},${pT.row}`);

    for (let i = 0; i < kinds.length; i++) {
        const kind = kinds[i];
        const cfg = ENEMY_REGISTRY[kind] || { hpMult: 1 };
        let spot = null;
        for (let tries = 0; tries < 36; tries++) {
            const tc = BOSS_MIN_COL + 1 + ((Math.random() * (BOSS_MAX_COL - BOSS_MIN_COL - 1)) | 0);
            const tr = BOSS_MIN_ROW + 1 + ((Math.random() * (BOSS_MAX_ROW - BOSS_MIN_ROW - 1)) | 0);
            const key = `${tc},${tr}`;
            if (usedTiles.has(key)) continue;
            const wp = tileToWorld(tc, tr);
            if (Math.hypot(wp.x - g.ship.x, wp.y - g.ship.y) < 150) continue;
            if (!g.voxelMap.isClearCircle(wp.x, wp.y, 26)) continue;
            usedTiles.add(key);
            spot = wp;
            break;
        }
        if (!spot) spot = g.voxelMap.findNearestClearSpot(b.x + (i - 1.5) * 90, b.y + 96, 26);

        const hp = Math.round(2.5 * HP_PER_HEART * 1.15 * cfg.hpMult);
        g.pendingSpawns.push({
            kind, x: spot.x, y: spot.y, hp,
            bossTitle: null,
            timer: 0.85 + i * 0.14,
            maxTimer: 0.85 + i * 0.14
        });
    }
    g.audio.playSfx("alarm");
    g.r2d.addShake(6);
    g.r2d.spawnRing(b.x, b.y, "#e5c158", 130);
}
