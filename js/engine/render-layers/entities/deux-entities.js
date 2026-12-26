// Slim Barrel for Zona 3 — «Deux / Deux Dei» Entity & Overlay Render Layers
// Delegates boss sprite, Saphy ship aura, coronation beams, Phase 1/2 hazards & Clash VFX to ./deux/.

import {
    drawDeuxBoss, drawSaphyPlayerAura, drawTransformationBeams,
    drawDeuxAfterimages, drawDeuxEchoPods
} from "./deux/boss-sprite.js";
import {
    drawDeuxLances, drawDeuxKatanaLines, drawDeuxMortars,
    drawDeuxClockBeams, drawDeuxPhantomStrikes, drawDeuxMirageClones, drawDeuxDebrisDrops,
    drawDeuxFallenShips, drawDeuxLaserSweeps, drawDeuxSlowRain,
    drawDeuxRadioBanner, drawDeuxDeathFarewellFX, drawDeuxImpactFrame
} from "./deux/hazards-fx.js";
import { drawDeuxClashOverlay } from "./deux/clash-fx.js";

export { drawDeuxBoss };

export function drawDeuxOverlay(ctx, state, nowSec) {
    const d = state.deux;
    if (!d) return;
    const { arenaW, arenaH } = state;
    const boss = (state.enemies || []).find((e) => e?.kind === "deux_boss");

    drawSaphyPlayerAura(ctx, state.ship, d, nowSec);
    drawTransformationBeams(ctx, state, boss, nowSec);
    drawDeuxAfterimages(ctx, d.afterimages);
    drawDeuxEchoPods(ctx, d.echoPods, nowSec);
    drawDeuxDebrisDrops(ctx, d.debrisDrops);
    drawDeuxMortars(ctx, d.mortars);
    drawDeuxPhantomStrikes(ctx, d.phantomStrikes);
    drawDeuxMirageClones(ctx, d.mirageClones, nowSec);
    drawDeuxClockBeams(ctx, d.clockBeams, nowSec);
    drawDeuxKatanaLines(ctx, d.katanaLines, nowSec);
    drawDeuxLances(ctx, d.lances, boss, nowSec);
    drawDeuxFallenShips(ctx, d.fallenShips);
    drawDeuxLaserSweeps(ctx, d.laserSweeps, arenaW, arenaH, nowSec);
    drawDeuxSlowRain(ctx, d.slowRainTimer, arenaW, arenaH, nowSec);
    drawDeuxClashOverlay(ctx, d.clash, state.ship, arenaW, arenaH, nowSec);
    drawDeuxDeathFarewellFX(ctx, d, state.ship, nowSec);
    if (!d.clash?.active) drawDeuxRadioBanner(ctx, d.radioLine, arenaH);
    drawDeuxImpactFrame(ctx, d.impactFrame, d.breakoutFlash, arenaW, arenaH);
}
