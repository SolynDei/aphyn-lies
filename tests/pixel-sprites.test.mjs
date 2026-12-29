import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import {
    PIXEL_SPRITES, PIXEL_PALETTE, resolvePixelSpriteId, getPixelSpriteSpec, buildPixelSpriteSvg
} from "../js/data/pixel-sprites.js";
import { drawPixelSprite } from "../js/engine/render-layers/pixel-sprite-draw.js";
import { PERMANENT_UPGRADES } from "../js/data/catalog.js";
import { FLOWER_CONTAINERS, SEED_VARIETIES } from "../js/data/flowers.js";

test("Every 16x16 pixel-art sprite has valid dimensions, palette chars, and stays DOM-free", () => {
    const ids = Object.keys(PIXEL_SPRITES);
    assert.ok(ids.length >= 29, `Expected at least 29 sprites, got ${ids.length}`);

    for (const id of ids) {
        const sp = PIXEL_SPRITES[id];
        const pal = sp.palette ? { ...PIXEL_PALETTE, ...sp.palette } : PIXEL_PALETTE;
        assert.equal(sp.rows.length, 16, `${id} must have 16 rows`);
        for (let r = 0; r < 16; r++) {
            assert.equal(sp.rows[r].length, 16, `${id} row ${r} must be 16 chars (got ${sp.rows[r].length})`);
            for (const ch of sp.rows[r]) {
                assert.ok(ch === "." || ch === " " || Boolean(pal[ch]), `${id} row ${r} unknown color key '${ch}'`);
            }
        }
        if (sp.glint) {
            assert.equal(sp.glint.length, 16, `${id} glint must have 16 rows`);
            for (let r = 0; r < 16; r++) {
                assert.equal(sp.glint[r].length, 16, `${id} glint row ${r} must be 16 chars`);
                for (const ch of sp.glint[r]) {
                    assert.ok(ch === "." || ch === " " || Boolean(pal[ch]), `${id} glint row ${r} unknown key '${ch}'`);
                }
            }
        }
        const svg = buildPixelSpriteSvg(id, { size: 16 });
        assert.ok(svg.startsWith("<svg") && svg.includes('shape-rendering="crispEdges"'), `${id} SVG invalid`);
    }

    const src = fs.readFileSync(path.resolve("js/data/pixel-sprites.js"), "utf8");
    assert.equal(src.includes("document."), false);
    assert.equal(src.includes("window."), false);
});

test("All flower containers, seeds, drops, and 16 Escotilla upgrades map cleanly to pixel sprites", () => {
    for (const c of Object.values(FLOWER_CONTAINERS)) {
        assert.ok(resolvePixelSpriteId(c.sprite), `Missing sprite for container ${c.id}`);
    }
    for (const s of Object.values(SEED_VARIETIES)) {
        assert.ok(resolvePixelSpriteId(s.sprite), `Missing sprite for seed ${s.id}`);
    }
    for (const coreId of ["gold", "petal", "token", "heart", "heartEmpty", "gift", "flower", "seed"]) {
        assert.ok(getPixelSpriteSpec(coreId), `Missing core sprite ${coreId}`);
    }
    for (const u of PERMANENT_UPGRADES) {
        assert.ok(resolvePixelSpriteId(u.icon), `Missing pixel sprite for upgrade ${u.key} (${u.icon})`);
    }
});

test("Canvas drawPixelSprite executes headless safely and keeps save/restore balanced", () => {
    let depth = 1;
    let rects = 0;
    const mockCtx = {
        globalAlpha: 1,
        save() { depth++; }, restore() { depth--; },
        translate() {}, rotate() {}, scale() {},
        beginPath() {}, ellipse() {}, fill() {},
        fillRect() { rects++; }
    };
    assert.equal(drawPixelSprite(mockCtx, "flower_sack", 100, 100, { size: 32, nowSec: 1.5, shadow: true }), true);
    assert.equal(depth, 1);
    assert.ok(rects > 100);
});
