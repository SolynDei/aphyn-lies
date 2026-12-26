// Zone 1 Sovereign Boss Entrypoint (El Peón -> El Rey -> La Reina del Tablero)
// Pure gameplay factory & re-exports; DOM presentation lives in js/ui/boss-presentation.js via EventBus.

import { HP_PER_HEART } from "../data/enemies-config.js";
import { BOSS_MIN_ROW, tileToWorld } from "./chess-boss/constants.js";

export {
    BOSS_TILE, BOSS_ARENA_W, BOSS_ARENA_H,
    BOSS_MIN_COL, BOSS_MAX_COL, BOSS_MIN_ROW, BOSS_MAX_ROW,
    tileToWorld, worldToTile
} from "./chess-boss/constants.js";
export { buildLineTiles, planNextChessAttack, spawnKingSummonGuard } from "./chess-boss/attacks.js";
export { updateChessBoss } from "./chess-boss/ai.js";

export function createChessBoss(floor = 1, events = null) {
    const startCol = 0;
    const penultRow = BOSS_MIN_ROW + 1; // Penultimate top square (-3 -> y = -160)
    const pos = tileToWorld(startCol, penultRow);
    const phase1Hp = (floor === 1 ? 165 : 215) * HP_PER_HEART;
    const phase2Hp = (floor === 1 ? 210 : 275) * HP_PER_HEART;

    events?.emit("boss:letterbox", { active: true });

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
        bossTitle: "EL REY DEL TABLERO // SOBERANO DE MÁRMOL",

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
// Defers arena purge to updateChessBoss so outer bullet/enemy loops NEVER lose index sync.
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

    g.events?.emit("boss:letterbox", { active: true });
    g.hitStop = 0.11;
    g.slowMoTimer = 0.35;
    g.r2d.addShake(12);
    g.r2d.addChroma(8);
    g.r2d.addFlash(0.36, "255, 225, 160");
    g.r2d.spawnRing(b.x, b.y, "#e5c158", 160);
    g.audio.playSfx("thunder");
}
