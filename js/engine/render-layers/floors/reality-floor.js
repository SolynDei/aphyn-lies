// Zona 3 — «La Realidad» Slim Pixel-Art Floor Dispatcher, Panoramic Wall Frame & Backstage Hub
// Delegates biomes to ./reality/flowers-biome.js, moon-biome.js, city-biome.js & obstacles.js
// with viewport frustum culling so 5760x3840 halls run effortlessly at 60 FPS!

import { REALITY_WALL_TOP, PILLAR_INNER_R, PILLAR_MID_R, PILLAR_OUTER_R } from "../../../gameplay/reality-mode.js";
import {
    PANEL_SZ, getVisibleBounds, pRect, pCable,
    drawDamagedScreenPanel, drawShuttingDownPanel, drawRisingScreenPanel
} from "./reality/helpers.js";
import { drawFlowerPanoramicWall, drawFlowerMeadowFloor } from "./reality/flowers-biome.js";
import { drawMoonPanoramicWall, drawLunarSurfaceFloor } from "./reality/moon-biome.js";
import { drawCityPanoramicWall, drawCityStreetsFloor } from "./reality/city-biome.js";
import { drawRealityHubFloor as drawRealityHubFloorImpl } from "./reality/hub-biome.js";
import { drawRealityEventsOverlay } from "../props/reality-events-props.js";

export { drawRealityObstacles } from "./reality/obstacles.js";

function drawPanoramicScreenWall(ctx, arenaW, arenaH, part, vb, nowSec) {
    const topY = -arenaH;
    const wallH = REALITY_WALL_TOP;

    // Dark hangar steel beam housing behind north monitor array
    pRect(ctx, vb.camMinX, topY - 40, vb.camMaxX - vb.camMinX, wallH + 40, "#090b12");

    ctx.save();
    ctx.beginPath();
    ctx.rect(-arenaW + 16, topY + 14, arenaW * 2 - 32, wallH - 22);
    ctx.clip();

    if (part === 1) drawFlowerPanoramicWall(ctx, arenaW, topY, wallH, vb, nowSec);
    else if (part === 2) drawMoonPanoramicWall(ctx, arenaW, topY, wallH, vb, nowSec);
    else drawCityPanoramicWall(ctx, arenaW, topY, wallH, vb, nowSec);

    // Monitor vertical seams & crisp CRT scanlines (culled to camera viewport!)
    const seamStart = Math.max(-arenaW, Math.floor(vb.camMinX / PANEL_SZ) * PANEL_SZ);
    const seamEnd = Math.min(arenaW, Math.ceil(vb.camMaxX / PANEL_SZ) * PANEL_SZ);
    ctx.fillStyle = "rgba(6, 8, 14, 0.42)";
    for (let sx = seamStart; sx <= seamEnd; sx += PANEL_SZ) {
        ctx.fillRect(sx - 1, topY + 14, 2, wallH - 22);
    }
    ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
    for (let sy = topY + 16; sy < topY + wallH - 8; sy += 4) {
        ctx.fillRect(vb.camMinX, sy, vb.camMaxX - vb.camMinX, 1.5);
    }
    ctx.restore();

    // Heavy brushed-steel bottom bezel separating screen wall from floor
    pRect(ctx, vb.camMinX, topY + wallH - 8, vb.camMaxX - vb.camMinX, 14, "#1a1f2b");
    pRect(ctx, vb.camMinX, topY + wallH - 8, vb.camMaxX - vb.camMinX, 3, "#445066");
    pRect(ctx, vb.camMinX, topY + wallH + 4, vb.camMaxX - vb.camMinX, 3, "#090b10");
}

export function drawRealityFloor(ctx, state, nowSec) {
    const { arenaW, arenaH } = state;
    const r = state.reality;
    const part = r?.part || 1;
    const topY = -arenaH + REALITY_WALL_TOP;
    const vb = getVisibleBounds(state, 96);

    // Raw hangar void behind outer walls
    pRect(ctx, vb.camMinX - 40, vb.camMinY - 40, vb.camMaxX - vb.camMinX + 80, vb.camMaxY - vb.camMinY + 80, "#05060b");

    // 1. Crisp viewport-culled simulated biome surface
    if (part === 1) drawFlowerMeadowFloor(ctx, arenaW, topY, arenaH, vb, nowSec);
    else if (part === 2) drawLunarSurfaceFloor(ctx, arenaW, topY, arenaH, vb);
    else drawCityStreetsFloor(ctx, arenaW, topY, arenaH, vb, nowSec);

    // 2. Subtle LED floor tile grid seams (viewport-culled!)
    ctx.fillStyle = "rgba(8, 10, 16, 0.28)";
    const gx0 = Math.max(-arenaW, vb.minX);
    const gx1 = Math.min(arenaW, vb.maxX);
    const gy0 = Math.max(topY, vb.minY);
    const gy1 = Math.min(arenaH, vb.maxY);
    for (let x = gx0; x <= gx1; x += PANEL_SZ) ctx.fillRect(x, gy0, 2, gy1 - gy0);
    for (let y = gy0; y <= gy1; y += PANEL_SZ) ctx.fillRect(gx0, y, gx1 - gx0, 2);

    // 3. Deterministic damaged / cracked / glitch / shattered LED screen tiles!
    for (const bp of (r?.brokenPanels || [])) {
        const px = bp.cx * PANEL_SZ;
        const py = bp.cy * PANEL_SZ;
        if (px + PANEL_SZ < vb.camMinX || px > vb.camMaxX || py + PANEL_SZ < vb.camMinY || py > vb.camMaxY) continue;
        if (py + PANEL_SZ <= topY || py >= arenaH || px + PANEL_SZ <= -arenaW || px >= arenaW) continue;
        drawDamagedScreenPanel(ctx, px, py, PANEL_SZ, bp.level, nowSec, bp.cx * 17 + bp.cy * 31);
    }

    // 3B. Animated dynamic screen transitions (glitch-shutdown warning & hydraulic rising screens!)
    for (const ev of (r?.panelEvents || [])) {
        const px = ev.cx * PANEL_SZ;
        const py = ev.cy * PANEL_SZ;
        if (px + PANEL_SZ < vb.camMinX || px > vb.camMaxX || py + PANEL_SZ < vb.camMinY || py > vb.camMaxY) continue;
        const p = Math.max(0, Math.min(1, ev.t / Math.max(0.05, ev.dur)));
        if (ev.phase === "shutting_down") {
            drawShuttingDownPanel(ctx, px, py, PANEL_SZ, p, nowSec, ev.cx * 19 + ev.cy * 23);
        } else {
            drawRisingScreenPanel(ctx, px, py, PANEL_SZ, p, part, nowSec, ev.cx * 19 + ev.cy * 23);
        }
    }

    // 4. Giant panoramic north screen wall (only when camera nears north edge!)
    if (vb.camMinY <= topY + 24) {
        drawPanoramicScreenWall(ctx, arenaW, arenaH, part, vb, nowSec);
    }

    // 5. Heavy steel containment frame bezels on Left, Right & South edges
    if (vb.camMinX < -arenaW + 24) pRect(ctx, -arenaW - 22, -arenaH - 12, 30, arenaH * 2 + 28, "#161b26");
    if (vb.camMaxX > arenaW - 24) pRect(ctx, arenaW - 8, -arenaH - 12, 30, arenaH * 2 + 28, "#161b26");
    if (vb.camMaxY > arenaH - 24) pRect(ctx, -arenaW - 22, arenaH - 10, arenaW * 2 + 44, 30, "#161b26");
    ctx.strokeStyle = "#48546a";
    ctx.lineWidth = 3;
    ctx.strokeRect(-arenaW + 6, topY, arenaW * 2 - 12, arenaH - topY - 10);
}

// === INTERMISSION: «DETRÁS DE LAS PANTALLAS» (delegated to ./reality/hub-biome.js) ===
export function drawRealityHubFloor(ctx, state, nowSec) {
    drawRealityHubFloorImpl(ctx, state, nowSec);
}

// === OVERLAY: Pillar Defense Zone, Charge Progress Arc, Drain Tether & Light-Petal Compass ===
export function drawRealityOverlay(ctx, state, nowSec) {
    const r = state.reality;
    if (!r || !state.ship) return;
    drawRealityEventsOverlay(ctx, state, nowSec);

    if (r.activePillarId) {
        const ap = r.pillars.find((p) => p.id === r.activePillarId);
        if (ap) {
            const pct = Math.max(0, Math.min(1, (ap.charge || 0) / 100));
            const z = ap.zoneStatus || "inner";
            const ringCol = z === "drain"
                ? "#ff5c72"
                : (z === "cleanup" ? "#ffe28a" : (z === "outer" ? "#f5c266" : (z === "mid" ? "#9ce6f2" : "#98dbab")));

            ctx.save();
            // Ring 3 — Outer slow kite boundary (beyond this = DRAIN!)
            ctx.fillStyle = z === "outer" ? "rgba(245, 194, 102, 0.045)" : (z === "drain" ? "rgba(255, 92, 114, 0.06)" : "rgba(0,0,0,0)");
            ctx.beginPath(); ctx.arc(ap.x, ap.y, PILLAR_OUTER_R, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = z === "drain" ? "rgba(255, 92, 114, 0.65)" : (z === "outer" ? "rgba(245, 194, 102, 0.65)" : "rgba(220, 232, 245, 0.18)");
            ctx.lineWidth = z === "drain" || z === "outer" ? 3 : 1.8;
            ctx.setLineDash([20, 16]);
            ctx.beginPath(); ctx.arc(ap.x, ap.y, PILLAR_OUTER_R, 0, Math.PI * 2); ctx.stroke();
            ctx.setLineDash([]);

            // Ring 2 — Middle balanced charge ring (360px)
            ctx.fillStyle = z === "mid" ? "rgba(156, 230, 242, 0.06)" : "rgba(0,0,0,0)";
            ctx.beginPath(); ctx.arc(ap.x, ap.y, PILLAR_MID_R, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = z === "mid" ? "rgba(156, 230, 242, 0.8)" : "rgba(156, 230, 242, 0.25)";
            ctx.lineWidth = z === "mid" ? 3 : 1.8;
            ctx.setLineDash([12, 10]);
            ctx.beginPath(); ctx.arc(ap.x, ap.y, PILLAR_MID_R, 0, Math.PI * 2); ctx.stroke();
            ctx.setLineDash([]);

            // Ring 1 — Inner core fast-charge ring (200px) + Bold Progress Arc (0% -> 100%)
            ctx.fillStyle = z === "inner" ? "rgba(152, 219, 171, 0.09)" : "rgba(0,0,0,0)";
            ctx.beginPath(); ctx.arc(ap.x, ap.y, PILLAR_INNER_R, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = ringCol;
            ctx.globalAlpha = 0.35;
            ctx.lineWidth = 4;
            ctx.beginPath(); ctx.arc(ap.x, ap.y, PILLAR_INNER_R, 0, Math.PI * 2); ctx.stroke();

            ctx.globalAlpha = 0.94;
            ctx.lineWidth = 6.5;
            ctx.beginPath();
            ctx.arc(ap.x, ap.y, PILLAR_INNER_R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
            ctx.stroke();

            // Drain warning tether pulling eye back to the active pillar!
            if (z === "drain") {
                ctx.strokeStyle = `rgba(255, 92, 114, ${(0.48 + Math.sin(nowSec * 10) * 0.3).toFixed(2)})`;
                ctx.lineWidth = 3;
                ctx.setLineDash([12, 10]);
                ctx.beginPath(); ctx.moveTo(state.ship.x, state.ship.y); ctx.lineTo(ap.x, ap.y); ctx.stroke();
                ctx.setLineDash([]);
            }

            // Crisp live percentage badge right above the pillar
            ctx.globalAlpha = 1;
            ctx.font = "bold 16px monospace";
            ctx.textAlign = "center";
            const speedTag = z === "inner" ? "×3" : (z === "mid" ? "×2" : (z === "outer" ? "×1" : ""));
            const label = z === "cleanup"
                ? "100% · LIMPIAR"
                : (z === "drain" ? `▼ ${Math.round(pct * 100)}%` : `${Math.round(pct * 100)}% ${speedTag}`.trim());
            ctx.fillStyle = "#080a10";
            ctx.fillText(label, ap.x + 1, ap.y - 86);
            ctx.fillStyle = ringCol;
            ctx.fillText(label, ap.x, ap.y - 87);
            ctx.restore();
        }
        return;
    }

    // Hades II Golden-Bough style drifting pixel light trail guiding toward next pillar or unlocked exit
    const target = r.pillars.find((p) => p.state === "locked") || (r.exitUnlocked ? r.exitPos : null);
    if (!target) return;
    const dx = target.x - state.ship.x;
    const dy = target.y - state.ship.y;
    const d = Math.hypot(dx, dy);
    if (d < 120) return;

    const nx = dx / d, ny = dy / d;
    ctx.save();
    for (let i = 0; i < 8; i++) {
        const u = ((nowSec * 0.8 + i / 8) % 1);
        const dist = 48 + u * Math.min(280, d - 70);
        const wave = Math.sin(nowSec * 4 + i * 1.3) * 10;
        const px = Math.round(state.ship.x + nx * dist - ny * wave);
        const py = Math.round(state.ship.y + ny * dist + nx * wave);
        ctx.globalAlpha = Math.sin(u * Math.PI) * 0.88;
        pRect(ctx, px - 4, py - 4, 8, 8, r.guideColor || "#9ce6f2");
        pRect(ctx, px - 2, py - 2, 4, 4, "#ffffff");
    }
    ctx.restore();
}
