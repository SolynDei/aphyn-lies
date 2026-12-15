// Zone 1 Sovereign Boss: EL PEÓN DEL TABLERO -> EL REY DEL TABLERO -> LA REINA DEL TABLERO
// Features:
//   - Cinematic Camera Zoom/Pan + Super Smash Bros.-Style Diagonal Freeze-Frame Presentation!
//   - Dramatic Coronation Intro Cutscene: Pawn steps from penultimate top square to final top square,
//     golden Crown drops from above, rapid flashing morph through all pieces -> locks into EL REY DEL TABLERO!
//   - 100% Chessboard-tile-locked movement & dynamic player reading:
//     Horizontal/Vertical -> Rook charge, L-Shape -> Knight leap, Diagonal -> Bishop blitz.
//   - Phase 2 (LA REINA DEL TABLERO): Smash-style Queen Coronation, aggressive chained double-dashes,
//     Queen Star Checkmates, AND Phase-2-exclusive Elevated King Immune Summon Cycle!

import { HP_PER_HEART, ENEMY_REGISTRY } from "../data/enemies-config.js";

export const BOSS_TILE = 64;
export const BOSS_ARENA_W = 576; // 18 exact 64×64 tiles wide (playable cols: -8 .. 7)
export const BOSS_ARENA_H = 320; // 10 exact 64×64 tiles tall (playable rows: -4 .. 3)

export const BOSS_MIN_COL = -8;
export const BOSS_MAX_COL = 7;
export const BOSS_MIN_ROW = -4; // Final top chessboard row (coronation rank!)
export const BOSS_MAX_ROW = 3;  // Bottom chessboard row

const MORPH_CYCLE = ["pawn", "rook", "knight", "bishop", "queen", "king"];

let smashHideTimer = null;
let smashClearTimer = null;

function setBossLetterbox(active) {
    if (typeof document === "undefined") return;
    const el = document.getElementById("boss-letterbox");
    if (el) el.classList.toggle("active", Boolean(active));
}

function triggerSmashPresentation({ kicker, name, sub, isQueen = false, durationMs = 1550 }) {
    if (typeof document === "undefined") return;
    const wrap = document.getElementById("boss-smash-splash");
    if (!wrap) return;
    if (smashHideTimer) clearTimeout(smashHideTimer);
    if (smashClearTimer) clearTimeout(smashClearTimer);

    const kEl = document.getElementById("smash-kicker");
    const nEl = document.getElementById("smash-name");
    const sEl = document.getElementById("smash-sub");
    if (kEl) kEl.textContent = kicker;
    if (nEl) nEl.textContent = name;
    if (sEl) sEl.textContent = sub;

    wrap.className = `boss-smash-splash${isQueen ? " is-queen" : ""}`;
    void wrap.offsetWidth;
    wrap.classList.add("show");

    smashHideTimer = setTimeout(() => {
        wrap.classList.remove("show");
        wrap.classList.add("exit");
        smashClearTimer = setTimeout(() => {
            wrap.className = "boss-smash-splash hidden";
        }, 320);
    }, durationMs);
}

function updateBossCamera(g, targetX, targetY, targetZoom, dt, speed = 7.5) {
    if (!g.bossCam) {
        g.bossCam = { x: targetX, y: targetY, zoom: targetZoom };
        return;
    }
    const k = 1 - Math.exp(-speed * dt);
    g.bossCam.x += (targetX - g.bossCam.x) * k;
    g.bossCam.y += (targetY - g.bossCam.y) * k;
    g.bossCam.zoom += (targetZoom - g.bossCam.zoom) * k;
    if (Math.abs(targetZoom - 1) < 0.001 && Math.abs(g.bossCam.zoom - 1) < 0.004 && Math.hypot(g.bossCam.x, g.bossCam.y) < 1.5) {
        g.bossCam = null;
    }
}

export function tileToWorld(col, row) {
    return {
        x: col * BOSS_TILE + BOSS_TILE * 0.5,
        y: row * BOSS_TILE + BOSS_TILE * 0.5
    };
}

export function worldToTile(x, y) {
    return {
        col: Math.max(BOSS_MIN_COL, Math.min(BOSS_MAX_COL, Math.floor(x / BOSS_TILE))),
        row: Math.max(BOSS_MIN_ROW, Math.min(BOSS_MAX_ROW, Math.floor(y / BOSS_TILE)))
    };
}

export function createChessBoss(floor = 1) {
    const startCol = 0;
    const penultRow = BOSS_MIN_ROW + 1; // Penultimate top square (-3 -> y = -160)
    const pos = tileToWorld(startCol, penultRow);
    const phase1Hp = (floor === 1 ? 165 : 215) * HP_PER_HEART;
    const phase2Hp = (floor === 1 ? 210 : 275) * HP_PER_HEART;

    setBossLetterbox(true);

    return {
        kind: "chess_boss",
        floor,
        phase: 1,              // 1 (El Rey) -> 2 (La Reina)
        piece: "pawn",         // "pawn" | "rook" | "knight" | "bishop" | "king" | "queen"
        promoted: false,
        hideBossBar: true,     // Hidden until King Coronation Smash presentation reveals him!
        invuln: true,
        invulnToastCd: 0,
        pendingArenaPurge: false,
        col: startCol,
        row: penultRow,
        x: pos.x,
        y: pos.y,
        vx: 0, vy: 0, kbX: 0, kbY: 0,
        squashX: 1, squashY: 1,
        hp: phase1Hp,
        maxHp: phase1Hp,
        phase2MaxHp: phase2Hp,
        hitFlash: 0,
        stunTimer: 0,
        radius: 28,
        jumpOffset: 0,
        hasLOS: true,
        visibleInLight: true,
        displayName: "EL REY DEL TABLERO",
        bossTitle: "EL REY DEL TABLERO",

        // State machine
        aiState: "intro_pause",
        aiTimer: 0.50,
        stateDuration: 0.50,
        morphFlashTick: 0,
        morphCycleIdx: 0,
        crownDropY: -260,
        crownVisible: false,
        crownType: "king",
        crownFlashAlpha: 0,

        // Movement & Chess Telegraph
        fromX: pos.x, fromY: pos.y,
        toX: pos.x, toY: pos.y,
        targetCol: startCol, targetRow: penultRow,
        attackKind: "rook",
        chainLeft: 0,
        attacksSinceSummon: 0,
        summonThreshold: 3,
        summonPulseTimer: 0,
        telegraphTiles: [],
        afterimages: [],
        afterimageCd: 0,
        crossedTiles: 0
    };
}

// Called inside damageEnemy when Phase 1 HP <= 0!
// IMPORTANT: Never mutates g.bullets or g.enemies synchronously (defers purge to updateChessBoss) so outer bullet/enemy loops NEVER lose index sync!
export function triggerChessBossPhase2(g, b) {
    if (!b || b.phase >= 2) return;
    b.phase = 2;
    b.hp = 1;
    b.invuln = true;
    b.pendingArenaPurge = true;
    b.aiState = "p2_leap";
    b.aiTimer = 0.68;
    b.stateDuration = 0.68;
    b.telegraphTiles = [];
    b.chainLeft = 0;
    b.fromX = b.x; b.fromY = b.y;
    const centerNorth = tileToWorld(0, BOSS_MIN_ROW);
    b.targetCol = 0; b.targetRow = BOSS_MIN_ROW;
    b.toX = centerNorth.x; b.toY = centerNorth.y;
    b.crownType = "queen";
    b.crownVisible = false;
    b.crownDropY = -280;

    setBossLetterbox(true);
    g.hitStop = 0.11;
    g.slowMoTimer = 0.35;
    g.r2d.addShake(12);
    g.r2d.addChroma(8);
    g.r2d.addFlash(0.36, "255, 225, 160");
    g.r2d.spawnRing(b.x, b.y, "#e5c158", 160);
    g.audio.playSfx("thunder");
}

function buildLineTiles(c0, r0, dc, dr, maxSteps) {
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

function planNextChessAttack(g, b) {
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

function spawnKingSummonGuard(g, b) {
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

export function updateChessBoss(g, b, dt, nx, ny) {
    b.kbX = 0; b.kbY = 0;
    if (b.invulnToastCd > 0) b.invulnToastCd = Math.max(0, b.invulnToastCd - dt);
    if (b.crownFlashAlpha > 0) b.crownFlashAlpha = Math.max(0, b.crownFlashAlpha - dt * 1.9);

    // Safe deferred arena purge on Phase 2 transition (runs outside any bullet/enemy damage loop!)
    if (b.pendingArenaPurge) {
        b.pendingArenaPurge = false;
        for (let i = g.bullets.length - 1; i >= 0; i--) {
            const bl = g.bullets[i];
            if (bl && !bl.friendly) {
                g.r2d.spawnParticles(bl.x, bl.y, "#e5c158", 4, 120);
                g.bullets.splice(i, 1);
            }
        }
        for (let i = g.enemies.length - 1; i >= 0; i--) {
            const other = g.enemies[i];
            if (other && other !== b && !other.isAlly) {
                g.r2d.spawnParticles(other.x, other.y, "#ff3b4e", 10, 160);
                g.enemies.splice(i, 1);
            }
        }
        g.pendingSpawns = [];
    }

    if (b.afterimages?.length) {
        for (let i = b.afterimages.length - 1; i >= 0; i--) {
            b.afterimages[i].alpha -= dt * 3.4;
            if (b.afterimages[i].alpha <= 0) b.afterimages.splice(i, 1);
        }
    }

    const pushAfterimage = () => {
        b.afterimageCd = (b.afterimageCd || 0) - dt;
        if (b.afterimageCd <= 0) {
            b.afterimageCd = 0.032;
            b.afterimages.push({ x: b.x, y: b.y - (b.jumpOffset || 0), piece: b.piece, alpha: 0.58, phase: b.phase });
            if (b.afterimages.length > 10) b.afterimages.shift();
        }
    };

    // ==================== 1. CORONATION INTRO + SMASH PRESENTATION ====================
    if (b.aiState === "intro_pause") {
        b.invuln = true;
        b.piece = "pawn";
        b.aiTimer -= dt;
        updateBossCamera(g, b.x, b.y + 10, 1.48, dt, 6.5);
        b.telegraphTiles = [{ col: b.col, row: BOSS_MIN_ROW, accent: "#e5c158", isTarget: true }];
        if (b.aiTimer <= 0) {
            b.aiState = "intro_walk";
            b.aiTimer = 0.72;
            b.stateDuration = 0.72;
            b.fromX = b.x; b.fromY = b.y;
            const topPos = tileToWorld(b.col, BOSS_MIN_ROW);
            b.targetCol = b.col; b.targetRow = BOSS_MIN_ROW;
            b.toX = topPos.x; b.toY = topPos.y;
            g.audio.beep(280, 0.09, "triangle", 0.036);
        }
        return;
    }

    if (b.aiState === "intro_walk") {
        b.invuln = true;
        b.aiTimer -= dt;
        const t = 1 - Math.max(0, b.aiTimer / Math.max(0.01, b.stateDuration));
        const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        b.x = b.fromX + (b.toX - b.fromX) * ease;
        b.y = b.fromY + (b.toY - b.fromY) * ease;
        b.jumpOffset = Math.sin(t * Math.PI) * 16;
        updateBossCamera(g, b.x, b.y + 8, 1.54, dt, 7.5);
        if (b.aiTimer <= 0) {
            b.x = b.toX; b.y = b.toY; b.col = b.targetCol; b.row = b.targetRow;
            b.jumpOffset = 0;
            b.squashX = 1.28; b.squashY = 0.74;
            g.r2d.addShake(6);
            g.r2d.spawnRing(b.x, b.y, "#e5c158", 88);
            g.r2d.spawnParticles(b.x, b.y, "#e5c158", 16, 175);
            g.audio.playSfx("boom");

            b.aiState = "intro_crown";
            b.aiTimer = 0.80;
            b.stateDuration = 0.80;
            b.crownVisible = true;
            b.crownType = "king";
            b.crownDropY = -270;
        }
        return;
    }

    if (b.aiState === "intro_crown") {
        b.invuln = true;
        b.aiTimer -= dt;
        const t = 1 - Math.max(0, b.aiTimer / Math.max(0.01, b.stateDuration));
        b.crownDropY = -270 * (1 - t * t * t);
        updateBossCamera(g, b.x, b.y - 10, 1.66, dt, 7.5);
        if (b.aiTimer <= 0) {
            b.crownDropY = 0;
            b.crownFlashAlpha = 1;
            b.squashX = 1.38; b.squashY = 0.66;
            g.hitStop = 0.06;
            g.r2d.addShake(11);
            g.r2d.addChroma(7);
            g.r2d.addFlash(0.35, "255, 232, 165");
            g.r2d.spawnRing(b.x, b.y, "#ffe596", 150);
            g.r2d.spawnParticles(b.x, b.y - 18, "#ffe596", 28, 250);
            g.audio.playSfx("thunder");
            g.audio.playSfx("seal");

            b.aiState = "intro_flash";
            b.aiTimer = 1.20;
            b.stateDuration = 1.20;
            b.morphFlashTick = 0.08;
            b.morphCycleIdx = 0;
            b.telegraphTiles = [];
        }
        return;
    }

    if (b.aiState === "intro_flash") {
        b.invuln = true;
        b.aiTimer -= dt;
        b.morphFlashTick -= dt;
        const progress = 1 - Math.max(0, b.aiTimer / Math.max(0.01, b.stateDuration));
        updateBossCamera(g, b.x, b.y - 6, 1.68 + progress * 0.12, dt, 8.5);
        if (b.morphFlashTick <= 0) {
            b.morphCycleIdx = (b.morphCycleIdx + 1) % MORPH_CYCLE.length;
            b.piece = MORPH_CYCLE[b.morphCycleIdx];
            b.hitFlash = 0.045;
            b.squashX = 1.22; b.squashY = 0.82;
            b.morphFlashTick = Math.max(0.036, 0.095 - progress * 0.058);
            g.audio.beep(360 + progress * 560, 0.038, "triangle", 0.034);
            g.r2d.spawnParticles(b.x, b.y, progress > 0.5 ? "#ffe596" : "#ffffff", 5, 190);
            g.r2d.addShake(2.2 + progress * 4);
        }
        if (b.aiTimer <= 0) {
            b.piece = "king";
            b.promoted = true;
            b.crownVisible = false;
            b.hideBossBar = false;
            b.hitFlash = 0.14;
            b.squashX = 1.38; b.squashY = 0.70;
            b.bossTitle = "EL REY DEL TABLERO";
            b.displayName = "EL REY DEL TABLERO";

            g.hitStop = 0.09;
            g.r2d.addShake(14);
            g.r2d.addChroma(9);
            g.r2d.addFlash(0.42, "255, 240, 200");
            g.r2d.spawnRing(b.x, b.y, "#e5c158", 200);
            g.r2d.spawnParticles(b.x, b.y, "#e5c158", 36, 290);
            g.audio.playSfx("seal");
            g.audio.playSfx("explode");

            triggerSmashPresentation({
                kicker: "CORONACIÓN EN LA ÚLTIMA FILA",
                name: "EL REY DEL TABLERO",
                sub: "SOBERANO DE MÁRMOL Y ORO",
                isQueen: false,
                durationMs: 1450
            });

            b.aiState = "intro_reveal";
            b.aiTimer = 1.65;
            b.stateDuration = 1.65;
        }
        return;
    }

    if (b.aiState === "intro_reveal") {
        b.aiTimer -= dt;
        // Hold dramatic Smash hero close-up, then smoothly pull back to full board in last 0.45s!
        if (b.aiTimer > 0.45) {
            updateBossCamera(g, b.x - 78, b.y + 18, 1.84, dt, 11);
        } else {
            setBossLetterbox(false);
            updateBossCamera(g, 0, 0, 1.0, dt, 9.5);
        }
        if (b.aiTimer <= 0) {
            setBossLetterbox(false);
            b.invuln = false;
            b.aiState = "idle";
            b.aiTimer = 0.30;
        }
        return;
    }

    // ==================== 2. PHASE 2: QUEEN CORONATION + SMASH PRESENTATION ====================
    if (b.aiState === "p2_leap") {
        b.invuln = true;
        b.aiTimer -= dt;
        const t = 1 - Math.max(0, b.aiTimer / Math.max(0.01, b.stateDuration));
        b.x = b.fromX + (b.toX - b.fromX) * t;
        b.y = b.fromY + (b.toY - b.fromY) * t;
        b.jumpOffset = Math.sin(t * Math.PI) * 95;
        updateBossCamera(g, b.x, b.y - 12, 1.48, dt, 7.5);
        pushAfterimage();
        if (b.aiTimer <= 0) {
            b.x = b.toX; b.y = b.toY; b.col = b.targetCol; b.row = b.targetRow;
            b.jumpOffset = 0;
            b.squashX = 1.35; b.squashY = 0.7;
            g.r2d.addShake(10);
            g.r2d.spawnRing(b.x, b.y, "#ff3b4e", 130);
            g.audio.playSfx("boom");

            b.aiState = "p2_crown";
            b.aiTimer = 0.72;
            b.stateDuration = 0.72;
            b.crownVisible = true;
            b.crownType = "queen";
            b.crownDropY = -270;
        }
        return;
    }

    if (b.aiState === "p2_crown") {
        b.invuln = true;
        b.aiTimer -= dt;
        const t = 1 - Math.max(0, b.aiTimer / Math.max(0.01, b.stateDuration));
        b.crownDropY = -270 * (1 - t * t * t);
        b.maxHp = b.phase2MaxHp;
        b.hp = Math.max(1, Math.round(b.maxHp * Math.min(1, t * 0.55)));
        updateBossCamera(g, b.x, b.y - 10, 1.66, dt, 8.0);
        if (b.aiTimer <= 0) {
            b.crownDropY = 0;
            b.crownFlashAlpha = 1;
            g.r2d.addShake(12);
            g.r2d.addChroma(9);
            g.r2d.addFlash(0.4, "255, 86, 110");
            g.r2d.spawnRing(b.x, b.y, "#ff3b4e", 170);
            g.r2d.spawnParticles(b.x, b.y - 16, "#ff4d5f", 30, 270);
            g.audio.playSfx("thunder");

            b.aiState = "p2_flash";
            b.aiTimer = 0.92;
            b.stateDuration = 0.92;
            b.morphFlashTick = 0.06;
        }
        return;
    }

    if (b.aiState === "p2_flash") {
        b.invuln = true;
        b.aiTimer -= dt;
        b.morphFlashTick -= dt;
        const p = 1 - Math.max(0, b.aiTimer / Math.max(0.01, b.stateDuration));
        b.hp = Math.max(1, Math.round(b.maxHp * (0.55 + 0.45 * p)));
        updateBossCamera(g, b.x, b.y - 6, 1.70 + p * 0.12, dt, 8.5);
        if (b.morphFlashTick <= 0) {
            b.morphCycleIdx = (b.morphCycleIdx + 1) % MORPH_CYCLE.length;
            b.piece = MORPH_CYCLE[b.morphCycleIdx];
            b.hitFlash = 0.05;
            b.squashX = 1.25; b.squashY = 0.8;
            b.morphFlashTick = Math.max(0.032, 0.075 - p * 0.042);
            g.audio.beep(480 + p * 600, 0.035, "sawtooth", 0.035);
            g.r2d.spawnParticles(b.x, b.y, "#ff4d5f", 6, 210);
        }
        if (b.aiTimer <= 0) {
            b.piece = "queen";
            b.hp = b.maxHp;
            b.crownVisible = false;
            b.attacksSinceSummon = 1;
            b.summonThreshold = 3;
            b.bossTitle = "LA REINA DEL TABLERO";
            b.displayName = "LA REINA DEL TABLERO";

            g.hitStop = 0.09;
            g.r2d.addShake(15);
            g.r2d.addChroma(10);
            g.r2d.addFlash(0.44, "255, 90, 115");
            g.r2d.spawnRing(b.x, b.y, "#ff3b4e", 220);
            g.r2d.spawnRing(b.x, b.y, "#e5c158", 160);
            g.r2d.spawnParticles(b.x, b.y, "#ffe596", 36, 310);
            g.audio.playSfx("explode");
            g.audio.playSfx("seal");

            triggerSmashPresentation({
                kicker: "ASCENSIÓN CARMESÍ",
                name: "LA REINA DEL TABLERO",
                sub: "JAQUE SIN ESCAPATORIA",
                isQueen: true,
                durationMs: 1450
            });

            b.aiState = "p2_reveal";
            b.aiTimer = 1.65;
            b.stateDuration = 1.65;
        }
        return;
    }

    if (b.aiState === "p2_reveal") {
        b.invuln = true;
        b.aiTimer -= dt;
        if (b.aiTimer > 0.45) {
            updateBossCamera(g, b.x - 78, b.y + 18, 1.86, dt, 11);
        } else {
            setBossLetterbox(false);
            updateBossCamera(g, 0, 0, 1.0, dt, 9.5);
        }
        if (b.aiTimer <= 0) {
            setBossLetterbox(false);
            b.invuln = false;
            for (let k = 0; k < 12; k++) {
                const a = (Math.PI * 2 * k) / 12;
                g.spawnEnemyBullet(b.x, b.y, Math.cos(a) * 235, Math.sin(a) * 235, k % 2 === 0, k % 3 === 0 ? 2 : 1);
            }
            b.aiState = "idle";
            b.aiTimer = 0.35;
        }
        return;
    }

    // Smoothly settle camera back to neutral full-board view during active gameplay!
    if (g.bossCam) updateBossCamera(g, 0, 0, 1.0, dt, 7.5);

    // ==================== 3. PHASE 2 EXCLUSIVE: ELEVATED KING IMMUNE SUMMONS ====================
    if (b.aiState === "king_rise") {
        b.invuln = true;
        b.piece = "king";
        b.aiTimer -= dt;
        const t = 1 - Math.max(0, b.aiTimer / Math.max(0.01, b.stateDuration));
        b.jumpOffset = (1 - Math.pow(1 - t, 3)) * 74;
        if (b.aiTimer <= 0) {
            b.jumpOffset = 74;
            b.aiState = "king_summon";
            b.summonPulseTimer = 2.4;
            spawnKingSummonGuard(g, b);
        }
        return;
    }

    if (b.aiState === "king_summon") {
        b.invuln = true;
        b.piece = "king";
        b.jumpOffset = 74 + Math.sin(performance.now() * 0.005) * 6;

        const remainingSummons = g.enemies.filter((o) => o && o !== b && !o.isAlly && o.hp > 0).length + g.pendingSpawns.length;

        b.summonPulseTimer -= dt;
        if (b.summonPulseTimer <= 0 && remainingSummons > 0) {
            b.summonPulseTimer = 2.35;
            const baseA = Math.atan2(ny, nx);
            g.r2d.spawnRing(b.x, b.y, "#e5c158", 85);
            g.audio.beep(420, 0.06, "triangle", 0.028);
            for (let k = 0; k < 6; k++) {
                const a = baseA + (Math.PI * 2 * k) / 6;
                g.spawnEnemyBullet(b.x, b.y, Math.cos(a) * 195, Math.sin(a) * 195, false, 1);
            }
        }

        if (remainingSummons <= 0) {
            b.aiState = "king_fall";
            b.aiTimer = 0.42;
            b.stateDuration = 0.42;
            g.audio.playSfx("crystal");
            g.r2d.spawnRing(b.x, b.y, "#6ee7ff", 145);
            g.ui.toast("¡Piezas destruidas! Escudo real roto.");
        }
        return;
    }

    if (b.aiState === "king_fall") {
        b.aiTimer -= dt;
        const t = 1 - Math.max(0, b.aiTimer / Math.max(0.01, b.stateDuration));
        b.jumpOffset = 74 * (1 - t * t);
        if (b.aiTimer <= 0) {
            b.jumpOffset = 0;
            b.invuln = false;
            b.piece = "queen";
            b.squashX = 1.42; b.squashY = 0.64;
            b.bossTitle = "LA REINA DEL TABLERO";
            b.displayName = "LA REINA DEL TABLERO";
            g.r2d.addShake(11);
            g.r2d.addFlash(0.24, "156, 230, 242");
            g.r2d.spawnRing(b.x, b.y, "#6ee7ff", 150);
            g.r2d.spawnParticles(b.x, b.y, "#e5c158", 22, 230);
            g.audio.playSfx("boom");
            b.aiState = "recover";
            b.aiTimer = 0.90;
            b.stateDuration = 0.90;
        }
        return;
    }

    // ==================== 4. CORE TILE-LOCKED COMBAT LOOP ====================
    if (b.aiState === "idle") {
        b.aiTimer -= dt;
        if (b.aiTimer <= 0) {
            b.chainLeft = (b.phase === 2 && Math.random() < 0.65) ? 1 : 0;
            planNextChessAttack(g, b);
        }
        return;
    }

    if (b.aiState === "telegraph") {
        b.aiTimer -= dt;
        if (b.aiTimer <= 0) {
            b.aiState = "execute";
            if (b.attackKind === "queen_star") {
                b.aiTimer = 0.36;
                b.stateDuration = 0.36;
                g.r2d.addShake(9);
                g.r2d.addChroma(5);
                g.r2d.spawnRing(b.x, b.y, "#ff3b4e", 145);
                g.audio.playSfx("explode");
                for (let k = 0; k < 8; k++) {
                    const a = (Math.PI * 2 * k) / 8;
                    g.spawnEnemyBullet(b.x, b.y, Math.cos(a) * 290, Math.sin(a) * 290, true, 2);
                    g.spawnEnemyBullet(b.x, b.y, Math.cos(a + 0.14) * 225, Math.sin(a + 0.14) * 225, false, 1);
                    g.spawnEnemyBullet(b.x, b.y, Math.cos(a - 0.14) * 225, Math.sin(a - 0.14) * 225, false, 1);
                }
            } else if (b.attackKind === "knight") {
                b.aiTimer = b.phase === 2 ? 0.44 : 0.54;
                b.stateDuration = b.aiTimer;
                b.squashX = 0.74; b.squashY = 1.38;
                g.audio.beep(640, 0.08, "triangle", 0.036);
            } else {
                const distPx = Math.hypot(b.toX - b.fromX, b.toY - b.fromY);
                const chargeSpeed = b.phase === 2 ? 840 : 650;
                b.aiTimer = Math.max(0.18, distPx / chargeSpeed);
                b.stateDuration = b.aiTimer;
                b.squashX = 1.34; b.squashY = 0.72;
                g.audio.beep(260, 0.1, "sawtooth", 0.044);
                g.r2d.addShake(4.5);
            }
        }
        return;
    }

    if (b.aiState === "execute") {
        b.aiTimer -= dt;
        const t = 1 - Math.max(0, b.aiTimer / Math.max(0.01, b.stateDuration));

        if (b.attackKind === "queen_star") {
            if (b.aiTimer <= 0) {
                b.telegraphTiles = [];
                b.aiState = "recover";
                b.aiTimer = 0.55;
                b.stateDuration = 0.55;
            }
            return;
        }

        if (b.attackKind === "knight") {
            b.x = b.fromX + (b.toX - b.fromX) * t;
            b.y = b.fromY + (b.toY - b.fromY) * t;
            b.jumpOffset = Math.sin(t * Math.PI) * 86;
            pushAfterimage();

            if (b.aiTimer <= 0) {
                b.x = b.toX; b.y = b.toY; b.col = b.targetCol; b.row = b.targetRow;
                b.jumpOffset = 0;
                b.telegraphTiles = [];
                b.squashX = 1.44; b.squashY = 0.62;
                g.r2d.addShake(10);
                g.r2d.addChroma(4.5);
                g.r2d.spawnRing(b.x, b.y, "#ff3b4e", 118);
                g.r2d.spawnParticles(b.x, b.y, "#e5c158", 20, 235);
                g.audio.playSfx("boom");
                g.voxelMap.damageRadius(b.x, b.y, 44, 3, 0);
                if (Math.hypot(g.ship.x - b.x, g.ship.y - b.y) < 54) {
                    g.damagePlayer("Pisotón del Caballo Real", 2);
                }
                const cnt = b.phase === 2 ? 10 : 8;
                for (let k = 0; k < cnt; k++) {
                    const a = (Math.PI * 2 * k) / cnt + (b.phase === 2 ? 0.2 : 0);
                    g.spawnEnemyBullet(b.x, b.y, Math.cos(a) * (b.phase === 2 ? 255 : 220), Math.sin(a) * (b.phase === 2 ? 255 : 220), k % 2 === 0, 1);
                }
                if (b.chainLeft > 0) {
                    b.chainLeft -= 1;
                    planNextChessAttack(g, b);
                } else {
                    b.aiState = "recover";
                    b.aiTimer = b.phase === 2 ? 0.42 : 0.68;
                    b.stateDuration = b.aiTimer;
                }
            }
            return;
        }

        const ease = t < 0.2 ? (t / 0.2) * 0.2 : t;
        b.x = b.fromX + (b.toX - b.fromX) * ease;
        b.y = b.fromY + (b.toY - b.fromY) * ease;
        pushAfterimage();

        g.voxelMap.damageRadius(b.x, b.y, 34, 3, 0);

        const expectedCross = Math.floor(t * Math.max(1, b.telegraphTiles.length));
        if (expectedCross > b.crossedTiles && expectedCross < b.telegraphTiles.length) {
            b.crossedTiles = expectedCross;
            g.r2d.spawnParticles(b.x, b.y, b.phase === 2 ? "#ff4d5f" : "#e5c158", 5, 130);
            if (b.attackKind === "bishop" || b.phase === 2) {
                const moveAng = Math.atan2(b.toY - b.fromY, b.toX - b.fromX);
                g.spawnEnemyBullet(b.x, b.y, Math.cos(moveAng + Math.PI / 2) * 215, Math.sin(moveAng + Math.PI / 2) * 215, false, 1);
                g.spawnEnemyBullet(b.x, b.y, Math.cos(moveAng - Math.PI / 2) * 215, Math.sin(moveAng - Math.PI / 2) * 215, false, 1);
            }
        }

        if (b.aiTimer <= 0) {
            b.x = b.toX; b.y = b.toY; b.col = b.targetCol; b.row = b.targetRow;
            b.telegraphTiles = [];
            b.squashX = 1.38; b.squashY = 0.68;
            g.r2d.addShake(8.5);
            g.r2d.spawnRing(b.x, b.y, b.attackKind === "bishop" ? "#9ce6f2" : "#ff3b4e", 104);
            g.r2d.spawnParticles(b.x, b.y, "#e5c158", 16, 210);
            g.audio.playSfx("hit");

            if (b.piece === "queen") {
                for (let k = 0; k < 8; k++) {
                    const a = (Math.PI * 2 * k) / 8;
                    g.spawnEnemyBullet(b.x, b.y, Math.cos(a) * 265, Math.sin(a) * 265, k % 2 === 0, k % 2 === 0 ? 2 : 1);
                }
            } else if (b.attackKind === "bishop") {
                const diags = [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4];
                for (const a of diags) g.spawnEnemyBullet(b.x, b.y, Math.cos(a) * 255, Math.sin(a) * 255, true, b.phase === 2 ? 2 : 1);
            } else {
                const orthos = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2];
                for (const a of orthos) g.spawnEnemyBullet(b.x, b.y, Math.cos(a) * 255, Math.sin(a) * 255, true, 2);
            }

            if (b.chainLeft > 0) {
                b.chainLeft -= 1;
                planNextChessAttack(g, b);
            } else {
                b.aiState = "recover";
                b.aiTimer = b.phase === 2 ? 0.36 : 0.62;
                b.stateDuration = b.aiTimer;
            }
        }
        return;
    }

    if (b.aiState === "recover") {
        b.aiTimer -= dt;
        if (b.aiTimer <= 0) {
            b.piece = b.phase === 2 ? "queen" : "king";
            b.aiState = "idle";
            b.aiTimer = b.phase === 2 ? 0.16 : 0.30;
        }
    }
}
