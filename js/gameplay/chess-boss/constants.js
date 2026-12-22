// Zone 1 Sovereign Chess Boss Constants & Board Coordinate Math

export const BOSS_TILE = 64;
export const BOSS_ARENA_W = 576; // 18 exact 64×64 tiles wide (playable cols: -8 .. 7)
export const BOSS_ARENA_H = 320; // 10 exact 64×64 tiles tall (playable rows: -4 .. 3)

export const BOSS_MIN_COL = -8;
export const BOSS_MAX_COL = 7;
export const BOSS_MIN_ROW = -4; // Final top chessboard row (coronation rank!)
export const BOSS_MAX_ROW = 3;  // Bottom chessboard row

export const MORPH_CYCLE = ["pawn", "rook", "knight", "bishop", "queen", "king"];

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
