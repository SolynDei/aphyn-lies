import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import {
    GIFT_CATALOG, GIFT_IDS, COMMON_GIFT_IDS, MEMORY_GIFT_IDS, UNIQUE_GIFT_IDS, RANDOM_GIFT_IDS,
    createBaseRunStats, buildPasilloShopStock
} from "../js/data/catalog.js";
import {
    COMMON_GIFT_CATALOG, MAX_ACTIVE_GIFT_BUFFS, rollCommonGiftId,
    pickCommonGiftReaction, applyCommonGiftBuffsToRun
} from "../js/data/common-gifts.js";
import { resolvePixelSpriteId, buildPixelSpriteSvg } from "../js/data/pixel-sprites.js";
import { renderRichText, stripRichTokens } from "../js/data/rich-text.js";
import { renderM3RItemSvg } from "../js/ui/m3r-art.js";
import { shouldPlayVocalReaction, pickVocalReaction } from "../js/data/vocal-reactions.js";
import { generateBunkerM3RStock, generateRefugioM3RStock } from "../js/gameplay/m3r-shop.js";
import { DEFAULT_SAVE, loadSave, persistSave } from "../js/core/save.js";
import { openRewardChest } from "../js/gameplay/combat/damage-and-loot.js";

function installMemoryStorage() {
    const store = new Map();
    globalThis.localStorage = {
        getItem: (k) => (store.has(k) ? store.get(k) : null),
        setItem: (k, v) => { store.set(k, String(v)); },
        removeItem: (k) => { store.delete(k); },
        clear: () => { store.clear(); }
    };
}

test("3-tier gift catalog cleanly separates 16 common buff gifts, 5 memory CG relics, and 2 unique 1/1 relics", () => {
    assert.equal(COMMON_GIFT_IDS.length, 16);
    assert.equal(MEMORY_GIFT_IDS.length, 5);
    assert.deepEqual(UNIQUE_GIFT_IDS, ["llave_alada", "modulo_interceptor"]);
    assert.equal(GIFT_IDS.length, 23);
    assert.equal(RANDOM_GIFT_IDS.includes("llave_alada"), false);
    assert.equal(RANDOM_GIFT_IDS.includes("modulo_interceptor"), false);

    // Pure DOM-free check
    for (const rel of ["js/data/common-gifts.js", "js/data/sprites/gifts.js"]) {
        const src = fs.readFileSync(path.resolve(rel), "utf8");
        assert.equal(/\b(document|window)\./.test(src), false, `${rel} must be DOM-free`);
    }

    const statsSeen = new Set();
    for (const id of GIFT_IDS) {
        const g = GIFT_CATALOG[id];
        assert.ok(g.sprite && resolvePixelSpriteId(g.sprite), `Missing 16x16 sprite for gift ${id}`);
        assert.ok(buildPixelSpriteSvg(g.sprite, { size: 16 }).includes('shape-rendering="crispEdges"'));
        const itemSvg = renderM3RItemSvg(g.sprite, { size: 104 });
        assert.ok(itemSvg.includes('viewBox="0 0 24 22"') && itemSvg.includes("m3r-px-item"), `${id} must match M3R 24x22 shelf scale`);
        assert.ok(renderRichText(`[${g.sprite}] ${g.name}`).includes("<svg"));
        assert.equal(stripRichTokens(`[${g.sprite}] ${g.name}`), g.name);
        if (g.tier === "common") {
            assert.equal(g.hearts, 0);
            assert.equal(g.instability, 0);
            assert.ok(Array.isArray(g.reactions) && g.reactions.length >= 2);
            assert.equal(g.voiceSrc, undefined);
            assert.ok(g.buff?.stat && g.buff?.shortTag);
            assert.equal(statsSeen.has(g.buff.stat), false, `Duplicate common buff stat ${g.buff.stat}`);
            statsSeen.add(g.buff.stat);
            assert.equal(shouldPlayVocalReaction({ speaker: "SAPHYNIEL", portrait: g.portrait, vocal: g.vocalFamily, text: g.reactions[0] }), true);
            assert.ok(pickVocalReaction({ portrait: g.portrait, override: g.vocalFamily })?.src);
        }
    }
    assert.equal(statsSeen.size, 16);
});

test("Every single one of the 16 common gifts applies a real distinct buff to run/ship", () => {
    for (const id of COMMON_GIFT_IDS) {
        const baseRun = createBaseRunStats(structuredClone(DEFAULT_SAVE));
        const baseShip = { shieldTimer: 0 };
        const before = structuredClone({ ...baseRun, shieldTimer: baseShip.shieldTimer });
        const applied = applyCommonGiftBuffsToRun(baseRun, baseShip, [id]);
        assert.equal(applied.length, 1);
        const after = { ...baseRun, shieldTimer: baseShip.shieldTimer };
        assert.notDeepEqual(
            { ...after, boons: [] },
            { ...before, boons: [] },
            `Common gift ${id} must actually modify run/ship stats`
        );
    }

    // Multiple buffs stack cleanly & respect save sanitization (max 3)
    installMemoryStorage();
    const save = structuredClone(DEFAULT_SAVE);
    save.activeGiftBuffs = ["cafe_lunar", "estrella_papel", "llavero_nave", "dado_marfil"];
    save.stats.commonGiftsGiven = 3;
    persistSave(save);
    const loaded = loadSave();
    assert.equal(loaded.activeGiftBuffs.length, MAX_ACTIVE_GIFT_BUFFS);
    assert.equal(loaded.stats.commonGiftsGiven, 3);
    assert.ok(pickCommonGiftReaction(COMMON_GIFT_CATALOG.cafe_lunar, save).length > 8);
});

test("Shops separate common vs memory vs unique tiers, and Refugio sells common buff gifts only", () => {
    const save = structuredClone(DEFAULT_SAVE);
    const run = { hp: 40, maxHp: 60, gold: 400, boons: [], boonFamilies: [], synergies: [] };

    const refStock = generateRefugioM3RStock(save);
    assert.equal(refStock[4].isCommonGift, true);
    assert.equal(refStock[4].giftTier, "common");
    assert.equal(refStock[4].rarityLabel, "DETALLE · BUFF");
    assert.equal(GIFT_CATALOG[refStock[4].giftId].tier, "common");

    const memBunker = generateBunkerM3RStock({ run, save, zone: 1, rng: () => 0.1 });
    assert.equal(memBunker[4].isMemory, true);
    assert.equal(memBunker[4].rarityLabel, "RECUERDO · CG");
    assert.equal(memBunker[4].baseCost, 92);
    assert.equal(memBunker[4].flowerCost, 4);

    const comBunker = generateBunkerM3RStock({ run, save, zone: 1, rng: () => 0.95 });
    assert.equal(comBunker[4].isCommonGift, true);
    assert.equal(comBunker[4].rarityLabel, "DETALLE · BUFF");

    const pasillo = buildPasilloShopStock(1);
    assert.ok(["common", "memory"].includes(pasillo[2].giftTier));
    assert.ok(resolvePixelSpriteId(pasillo[2].sprite));

    assert.ok(COMMON_GIFT_IDS.includes(rollCommonGiftId(save, () => 0.3)));
});

test("Reward chests drop common gifts with exact pixel sprites and never memory/unique relics", () => {
    const origRandom = Math.random;
    Math.random = () => 0.05; // triggers guaranteed drop branch
    try {
        const orbs = [];
        const g = {
            chest: { x: 100, y: 100, opened: false, tier: "elite" },
            roomState: { floor: 2 },
            run: { gold: 0, goldGainMult: 1, pactRewardMult: 1, hp: 40, maxHp: 60 },
            save: structuredClone(DEFAULT_SAVE),
            ship: { x: 100, y: 100 },
            audio: { playSfx: () => {} },
            r2d: {
                addShake: () => {},
                spawnRing: () => {},
                spawnParticles: () => {},
                addFlash: () => {},
                spawnFloatText: () => {},
                spawnTeleportOrb: (_x, _y, kind, _col, onPick, opts) => orbs.push({ kind, onPick, opts })
            },
            syncHUD: () => {}
        };
        openRewardChest(g);
        const giftOrbs = orbs.filter((o) => o.kind === "gift");
        assert.equal(giftOrbs.length, 1);
        assert.ok(giftOrbs[0].opts.sprite.startsWith("gift_"));
        giftOrbs[0].onPick();
        assert.equal(g.save.gifts.length, 1);
        assert.equal(GIFT_CATALOG[g.save.gifts[0]].tier, "common");
    } finally {
        Math.random = origRandom;
    }
});
