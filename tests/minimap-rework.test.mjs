import test from "node:test";
import assert from "node:assert/strict";

import {
    MAP_ROOM_META,
    computeExploredBounds,
    computeFitTransform,
    renderTacticalMinimap,
    buildMapLegendHtml,
    formatPauseMapTitle
} from "../js/ui/hud/minimap-core.js";
import { PIXEL_SPRITES, resolvePixelSpriteId } from "../js/data/pixel-sprites.js";
import { renderRichText } from "../js/data/rich-text.js";
import { MAX_LEVELS_PER_ZONE } from "../js/gameplay/dungeon-gen.js";

function makeMockCtx() {
    const grad = { addColorStop() {} };
    return {
        fillStyle: "", strokeStyle: "", lineWidth: 1, globalAlpha: 1, font: "", textAlign: "left",
        save() {}, restore() {}, translate() {}, rotate() {}, scale() {},
        beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {},
        fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, clearRect() {}, fillText() {},
        createLinearGradient() { return grad; }
    };
}

test("All map icon sprites exist, are mapped in rich-text, and resolve cleanly", () => {
    for (const id of ["map_player", "map_chest", "map_shop", "map_saphy", "map_monolith", "map_miniboss", "map_server", "map_exit", "map_pillar", "map_unknown"]) {
        assert.ok(PIXEL_SPRITES[id], `missing ${id}`);
    }
    assert.equal(resolvePixelSpriteId("mapa_salida"), "map_exit");
    assert.equal(resolvePixelSpriteId("mapa_minijefe"), "map_miniboss");
    assert.ok(renderRichText("[mapa_cofre] Sala").includes("<svg"), "rich-text must render [mapa_cofre]");
    assert.ok(renderRichText("[mapa_salida] Portal").includes("<svg"), "rich-text must render [mapa_salida]");
    for (const meta of Object.values(MAP_ROOM_META)) {
        assert.ok(PIXEL_SPRITES[meta.sprite], `room meta sprite missing: ${meta.sprite}`);
    }
});

test("computeFitTransform uses uniform 1:1 scaling and formatPauseMapTitle uses MAX_LEVELS_PER_ZONE", () => {
    const b = { minC: 20, maxC: 80, minR: 10, maxR: 130 };
    const tWide = computeFitTransform(b, 360, 228, 12, 0.5, 8);
    assert.ok(tWide.scale > 0 && Number.isFinite(tWide.ox) && Number.isFinite(tWide.oy));
    const drawnH = (b.maxR - b.minR) * tWide.scale;
    assert.ok(drawnH <= 228 - 20, "fit must keep full height inside padding");

    assert.equal(
        formatPauseMapTitle({ mode: "COMBAT", dungeon: { zone: 1, level: 2 } }),
        `MAPA // ZONA 1 · NIVEL 2/${MAX_LEVELS_PER_ZONE}`
    );
});

test("Dungeon minimap hides unvisited room types and bounds (strict zero-spoiler fog-of-war)", () => {
    const cols = 100, rows = 100;
    const vm = {
        cols, rows,
        grid: new Uint8Array(cols * rows),
        explored: new Uint8Array(cols * rows),
        idx(c, r) { return r * cols + c; }
    };
    // Only central starting area explored
    for (let r = 42; r <= 58; r++) {
        for (let c = 42; c <= 58; c++) vm.explored[vm.idx(c, r)] = 1;
    }
    const g = {
        mode: "COMBAT",
        arenaMode: "chess",
        arenaW: 1000,
        arenaH: 1000,
        voxelMap: vm,
        ship: { x: 0, y: 0, angle: 0 },
        roomState: { cleared: false },
        dungeon: {
            zone: 1,
            level: 1,
            rooms: [
                { type: "start", cx: 0, cy: 0, halfW: 160, halfH: 160, visited: true, discovered: true },
                { type: "miniboss", cx: 360, cy: 0, halfW: 220, halfH: 220, visited: false, discovered: true },
                { type: "treasure", cx: -400, cy: 0, halfW: 140, halfH: 140, visited: false, discovered: false }
            ]
        }
    };
    const bounds = computeExploredBounds(vm, g.dungeon.rooms, g.ship, 1000, 1000, 2);
    // Unvisited treasure at cx=-400 (col ~30) MUST NOT expand bounds!
    assert.ok(bounds.minC >= 38, `minC leaked unvisited room: ${bounds.minC}`);

    const info = renderTacticalMinimap(makeMockCtx(), 320, 352, g, 1.0, { isPause: true });
    assert.equal(info.mode, "dungeon");
    assert.equal(info.shownRoomTypes.has("miniboss"), false, "discovered unvisited miniboss must NOT leak type");
    assert.equal(info.shownRoomTypes.has("treasure"), false, "undiscovered treasure must NOT leak type");
    assert.equal(info.hasUnknown, true, "discovered unvisited room shows '?' threshold only");

    const leg = buildMapLegendHtml(info, g);
    assert.ok(leg.includes("SIN EXPLORAR"), "legend should list SIN EXPLORAR");
    assert.ok(!leg.includes("MINIJEFE"), "legend must NOT spoil unvisited MINIJEFE");
    assert.ok(!leg.includes("COFRE"), "legend must NOT spoil undiscovered COFRE");
    assert.ok(leg.includes("<svg"), "legend must use crisp pixel-art SVGs");
});

test("Refugio blueprint only renders discovered wings and hides unseen ones", () => {
    const g = {
        mode: "REFUGIO",
        refugioZone: "central",
        ship: { x: 0, y: 0, angle: 0 },
        save: { refugioRoomsSeen: { central: true, monitoring: true }, unlockedBestiary: false, unlockedM3RRefugio: false }
    };
    const info = renderTacticalMinimap(makeMockCtx(), 320, 352, g, 0.5, { isPause: true });
    assert.deepEqual(info.wingsShown, ["central", "monitoring"]);
    const leg = buildMapLegendHtml(info, g);
    assert.ok(leg.includes("MONITOREO"));
    assert.ok(!leg.includes("INVERN."));
    assert.ok(!leg.includes("ARMERÍA"));
    assert.ok(!leg.includes("MUSEO"));
});
