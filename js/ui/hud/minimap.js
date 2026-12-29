// Fog-of-War Dungeon & Reality HUD Minimap (delegates to single-source minimap-core.js)
import { renderTacticalMinimap } from "./minimap-core.js";

export function renderMinimap(g, nowSec) {
    if (g.mode !== "COMBAT" || g.arenaMode === "theater" || g.arenaMode === "bestiary" || !g.minimapCtx || !g.voxelMap) return;
    renderTacticalMinimap(g.minimapCtx, g.minimapCanvas.width, g.minimapCanvas.height, g, nowSec, { isPause: false });
}
