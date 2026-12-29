import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { CHEST_PALETTE, CHEST_SPRITES, CHEST_TIER_META, resolveChestTier } from "../js/data/chest-sprites.js";
import { drawRewardChest } from "../js/engine/render-layers/props/fixtures.js";
import { openRewardChest } from "../js/gameplay/combat/damage-and-loot.js";
import { makeDefaultSave } from "../js/core/save.js";

test("All 4 Relicario chest tiers (normal/special/elite/boon) have valid 24x20 closed & open sprites and stay DOM-free", () => {
    for (const tier of ["normal", "special", "elite", "boon"]) {
        assert.ok(CHEST_TIER_META[tier]);
        for (const state of ["closed", "open"]) {
            const rows = CHEST_SPRITES[tier][state];
            assert.equal(rows.length, 20, `${tier}.${state} must have 20 rows`);
            for (let r = 0; r < 20; r++) {
                assert.equal(rows[r].length, 24, `${tier}.${state} row ${r} must be 24 chars (got ${rows[r].length})`);
                for (const ch of rows[r]) {
                    assert.ok(ch === "." || Boolean(CHEST_PALETTE[ch]), `${tier}.${state} row ${r} unknown color '${ch}'`);
                }
            }
        }
    }
    assert.equal(resolveChestTier({ isSpecial: false }), "normal");
    assert.equal(resolveChestTier({ isSpecial: true }), "special");
    assert.equal(resolveChestTier({ isSpecial: true, tier: "elite" }), "elite");
    assert.equal(resolveChestTier({ icon: "boon" }), "boon");
    assert.equal(resolveChestTier({ isBoon: true }), "boon");
    assert.equal(resolveChestTier({ tier: "boon" }), "boon");

    const src = fs.readFileSync(path.resolve("js/data/chest-sprites.js"), "utf8");
    assert.equal(src.includes("document."), false);
    assert.equal(src.includes("window."), false);
});

test("drawRewardChest renders all tiers across anticipation, ray-burst & open states with balanced save/restore", () => {
    for (const tier of ["normal", "special", "elite", "boon"]) {
        for (const openT of [0, 0.05, 0.16, 0.45, 1.0]) {
            let depth = 1;
            const mockCtx = {
                globalAlpha: 1,
                save() { depth++; }, restore() { depth--; },
                translate() {}, rotate() {}, scale() {},
                beginPath() {}, moveTo() {}, lineTo() {}, closePath() {},
                arc() {}, ellipse() {}, fill() {}, stroke() {}, fillRect() {},
                createRadialGradient() { return { addColorStop() {} }; },
                createLinearGradient() { return { addColorStop() {} }; }
            };
            drawRewardChest(mockCtx, 120, 120, openT > 0, 2.0, { tier, openT });
            assert.equal(depth, 1, `Unbalanced save/restore for ${tier} @ openT=${openT}`);
        }
    }
});

test("openRewardChest spawns parabolic pixel-sprite loot orbs and triggers tiered chest_open SFX", () => {
    const orbs = [];
    const sfx = [];
    const save = makeDefaultSave();
    const g = {
        save,
        chest: { x: 100, y: 100, opened: false, isSpecial: true, tier: "elite", openT: 0 },
        roomState: { floor: 3 },
        run: { gold: 0, goldGainMult: 1, pactRewardMult: 1, hp: 20, maxHp: 60, difficultyHealDropBonus: 1 },
        ship: { x: 100, y: 100 },
        audio: { playSfx(name, opts) { sfx.push({ name, opts }); } },
        r2d: {
            addShake() {}, spawnRing() {}, spawnParticles() {}, addFlash() {}, spawnFloatText() {},
            spawnTeleportOrb(x, y, kind, color, onArrive, opts) { orbs.push({ x, y, kind, color, opts }); }
        },
        ui: { toast() {} },
        syncHUD() {}
    };
    openRewardChest(g);
    assert.equal(g.chest.opened, true);
    assert.equal(sfx[0]?.name, "chest_open");
    assert.equal(sfx[0]?.opts?.tier, "elite");
    assert.ok(orbs.length >= 6, `Expected at least 6 drops from elite chest, got ${orbs.length}`);
    assert.ok(orbs.every((o) => o.opts?.fromChest && Boolean(o.opts?.sprite)));
    assert.ok(orbs.some((o) => o.kind === "gold" && o.opts.sprite === "gold"));
    assert.ok(orbs.some((o) => o.kind === "flower" && o.opts.sprite.startsWith("flower_")));
    assert.ok(orbs.some((o) => o.kind === "heart" && o.opts.sprite === "heart"));
});
