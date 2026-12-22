// Arena Floor Render Layer Dispatcher & Barrel (js/engine/render-layers/floors.js)

import {
    drawVaultFloor, drawChessFloor, drawPasilloFloor,
    drawMinigameFloor, drawBunkerFloor
} from "./floors/dungeon-floors.js";
import { drawStandaloneGreenhouseFloor, drawLunarSpaceVista } from "./floors/greenhouse-floor.js";
import { drawRefugioFloor } from "./floors/refugio-floor.js";
import { drawTheaterFloor, drawCamerinoFloor, drawTheaterSpotlights, drawTheaterObstacles } from "./floors/theater-floor.js";

export { drawLunarSpaceVista, drawTheaterSpotlights, drawTheaterObstacles };

export function drawArenaFloor(ctx, state, nowSec) {
    const { arenaW, arenaH, arenaMode, minigame } = state;

    if (arenaMode === "vault") { drawVaultFloor(ctx, arenaW, arenaH); return; }
    if (arenaMode === "chess") { drawChessFloor(ctx, state); return; }
    if (arenaMode === "pasillo") { drawPasilloFloor(ctx, arenaW, arenaH); return; }
    if (arenaMode === "invernadero") { drawStandaloneGreenhouseFloor(ctx, arenaW, arenaH, nowSec); return; }
    if (arenaMode === "refugio") { drawRefugioFloor(ctx, state, nowSec); return; }
    if (arenaMode === "theater") { drawTheaterFloor(ctx, state, nowSec); return; }
    if (arenaMode === "camerino") { drawCamerinoFloor(ctx, state, nowSec); return; }
    if (arenaMode === "minigame") { drawMinigameFloor(ctx, arenaW, arenaH, minigame); return; }

    drawBunkerFloor(ctx, arenaW, arenaH);
}
