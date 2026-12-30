import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import {
    M3R_OUTFITS,
    M3R_REROLL_COSTS,
    M3R_GACHA_GOLD_COSTS,
    M3R_GACHA_FLOWER_COSTS,
    M3R_LOYALTY_STEP
} from "../js/data/m3r-shop.js";
import {
    ensureM3RSaveState,
    generateBunkerM3RStock,
    createBunkerShopState,
    purchaseBunkerItem,
    rerollBunkerStock,
    spinM3RGachapon,
    generateRefugioM3RStock,
    purchaseRefugioItem,
    rollM3RGreeting,
    isM3RUnlockedInRefugio,
    isM3REligibleForRefugio
} from "../js/gameplay/m3r-shop.js";
import { DEFAULT_SAVE, loadSave, persistSave } from "../js/core/save.js";
import { renderM3RPortraitSvg, renderM3RItemSvg, renderGachaponSvg, renderOfertaTentSvg } from "../js/ui/m3r-art.js";
import { renderM3RShopSceneSvg } from "../js/ui/m3r-shop-scene.js";
import {
    getM3RGreetingPool,
    getM3RFarewellPool,
    isM3RRegularCustomer,
    M3R_LAMPS_BROKEN_LINES
} from "../js/dialogue/messages/m3r-lines.js";
import {
    SAPHY_GIFT_BUY_WHISPERS,
    getSaphyShopCameo,
    getOutfitReactionDialogue,
    getRealityNodeCSharedBanter
} from "../js/dialogue/messages/saphy-m3r.js";
import { getRealityNodeM3RLines } from "../js/dialogue/story/reality.js";
import {
    getFirstShopMeetingLines,
    getShopIntroLines,
    getShopBrokeLines,
    getShopPurchaseLines
} from "../js/dialogue/messages/shop-m3r.js";

function installMemoryStorage() {
    const store = new Map();
    globalThis.localStorage = {
        getItem: (k) => (store.has(k) ? store.get(k) : null),
        setItem: (k, v) => { store.set(k, String(v)); },
        removeItem: (k) => { store.delete(k); },
        clear: () => { store.clear(); }
    };
    return store;
}

test("All new M3R data, gameplay and dialogue modules remain 100% DOM-free", () => {
    for (const rel of ["js/data/m3r-shop.js", "js/gameplay/m3r-shop.js", "js/dialogue/messages/m3r-lines.js"]) {
        const src = fs.readFileSync(path.resolve(rel), "utf8");
        assert.equal(/\b(document|window)\./.test(src), false, `${rel} must be DOM-free`);
    }
});

test("Bunker M3R stall always creates 5 items (Semillas XOR Flores) with exactly 1 -30% OFERTA", () => {
    for (const seedVal of [0.1, 0.9, 0.49, 0.51]) {
        const stock = generateBunkerM3RStock({
            run: { hp: 20, maxHp: 60, gold: 100, boons: [], boonFamilies: [], synergies: [] },
            save: structuredClone(DEFAULT_SAVE),
            zone: 2,
            shopMult: 1,
            rng: () => seedVal
        });
        assert.equal(stock.length, 5);
        assert.equal(stock.filter((i) => i.isOffer).length, 1);
        const slot3 = stock[3];
        assert.ok(slot3.kind === "seed" || slot3.kind === "flower");
        assert.equal(stock.filter((i) => i.kind === "seed" || i.kind === "flower").length, 1);
        const offered = stock.find((i) => i.isOffer);
        assert.ok(offered.cost < offered.baseCost);
    }
});

test("Purchasing grants +1 Ficha M3R (and loyalty bonus every 5), reroll escalates and caps cleanly", () => {
    const save = structuredClone(DEFAULT_SAVE);
    save.stats.shopBuys = M3R_LOYALTY_STEP - 1;
    const run = { hp: 20, maxHp: 60, gold: 500, boons: [], boonFamilies: [], synergies: [] };
    const st = createBunkerShopState({ run, save, zone: 1, rng: () => 0.25 });

    const r = purchaseBunkerItem(st, 0, run, save);
    assert.equal(r.ok, true);
    assert.equal(r.loyaltyBonus, true);
    assert.equal(r.earnedTokens, 2);
    assert.equal(save.m3rTokens, 2);

    // Reroll escalates and stops after max
    for (let i = 0; i < M3R_REROLL_COSTS.length; i++) {
        assert.equal(rerollBunkerStock(st, { run, save }).ok, true);
    }
    assert.equal(rerollBunkerStock(st, { run, save }).reason, "limit");
});

test("Gachapon hybrid supports Tokens and capped escalating Gold/Flower spins without infinite flower exploit", () => {
    const save = structuredClone(DEFAULT_SAVE);
    save.m3rTokens = 1;
    save.flores = 50;
    const run = { hp: 40, maxHp: 60, gold: 500, boons: [], boonFamilies: [], synergies: [] };
    const bunkerState = createBunkerShopState({ run, save, zone: 1 });

    // Token spin consumes token without charging Gold (only prize gold may be added)
    const gBefore = run.gold;
    const tokRes = spinM3RGachapon("bunker", bunkerState, { run, save, payWithToken: true, rng: () => 0.4 });
    assert.equal(tokRes.ok, true);
    assert.equal(save.m3rTokens, 0);
    assert.equal(run.gold, gBefore);

    // Escalating Gold spins cap cleanly
    for (let i = 0; i < M3R_GACHA_GOLD_COSTS.length; i++) {
        assert.equal(spinM3RGachapon("bunker", bunkerState, { run, save, payWithToken: false }).ok, true);
    }
    assert.equal(spinM3RGachapon("bunker", bunkerState, { run, save, payWithToken: false }).reason, "limit");

    // Refugio Flower gachapon caps & never pays back flowers/gold
    const refState = { mode: "refugio", gachaFlowerSpins: 0 };
    for (let i = 0; i < M3R_GACHA_FLOWER_COSTS.length; i++) {
        const res = spinM3RGachapon("refugio", refState, { save, payWithToken: false, rng: () => 0.5 });
        assert.equal(res.ok, true);
        assert.notEqual(res.prize.kind, "flower");
        assert.notEqual(res.prize.kind, "gold");
    }
    assert.equal(spinM3RGachapon("refugio", refState, { save, payWithToken: false }).reason, "limit");
});

test("Refugio M3R strictly limits rare seed & gift purchases to 1 per attempt and persists outfits/tokens", () => {
    installMemoryStorage();
    const save = structuredClone(DEFAULT_SAVE);
    save.unlockedLounge = true;
    save.seenDialogues.first_shop = true;
    save.stats.shopBuys = 0;
    assert.equal(isM3REligibleForRefugio(save), false);
    assert.equal(isM3RUnlockedInRefugio(save), false);
    save.stats.shopBuys = 1;
    save.flores = 40;
    save.attempts = 3;
    assert.equal(isM3REligibleForRefugio(save), true);
    assert.equal(isM3RUnlockedInRefugio(save), false);
    save.unlockedM3RRefugio = true;
    assert.equal(isM3RUnlockedInRefugio(save), true);

    const stock = generateRefugioM3RStock(save);
    assert.equal(stock.length, 5);
    const seedItem = stock[0];
    assert.ok(seedItem.cost >= 5);
    assert.equal(purchaseRefugioItem(seedItem, save).ok, true);
    assert.equal(generateRefugioM3RStock(save)[0].sold, true);

    // Rare taquero greeting unlocks outfit
    save.refugioQuest.locatorGiven = true;
    const gr = rollM3RGreeting(save, { mode: "bunker", rng: () => 0.01 });
    assert.equal(gr.kind, "taquero");
    assert.equal(gr.firstUnlock, true);
    assert.ok(save.m3rOutfits.includes("taquero"));

    persistSave(save);
    const loaded = loadSave();
    ensureM3RSaveState(loaded);
    assert.ok(loaded.m3rOutfits.includes("taquero"));
    assert.equal(loaded.m3rTaqueroSeen, true);
    assert.ok(loaded.m3rRefugioBought[seedItem.limitKey]);
    assert.ok(Object.keys(M3R_OUTFITS).length >= 5);
});

test("M3R SVG builders produce crisp animated pixel art for portraits, outfits, items, tent card and gachapon", () => {
    for (const outfit of ["default", "taquero", "barista", "gala", "glitch0417"]) {
        const svg = renderM3RPortraitSvg({ outfit, mood: "talk", size: 108 });
        assert.ok(svg.includes('shape-rendering="crispEdges"'));
        assert.ok(svg.includes("is-talking"));
    }
    assert.ok(renderM3RPortraitSvg({ outfit: "taquero" }).includes("m3r-outfit-mustache"));
    assert.ok(renderM3RItemSvg("coffee").includes("m3r-steam"));
    assert.ok(renderOfertaTentSvg().includes("-30%"));
    assert.ok(renderGachaponSvg({ spinning: true, capsuleColor: "#ff556d" }).includes("is-spinning"));
    for (const themeId of ["z1", "z2", "z3", "refugio"]) {
        const scene = renderM3RShopSceneSvg({ themeId });
        assert.ok(scene.includes('viewBox="0 0 384 216"'));
        assert.ok(scene.includes("m3r-fairy-bulb"));
        assert.ok(scene.includes("m3r-hanging-lamp"));
        assert.ok(scene.includes("m3r-upper-shelf"));
        assert.ok(scene.includes("m3r-front-counter"));
    }
});

test("M3R greetings/farewells enforce regular gating for hi_4, strict zone scoping for bye_3, and 5 lamp lines", () => {
    const freshSave = structuredClone(DEFAULT_SAVE);
    freshSave.attempts = 0;
    freshSave.stats.shopBuys = 0;
    assert.equal(isM3RRegularCustomer(freshSave), false);

    // First-shop followup & newcomers never receive hi_4 ("otra vez")
    assert.equal(getM3RGreetingPool({ mode: "bunker", zone: 1, isRegular: false, isFirstShopFollowup: true }).some((g) => g.id === "m3r_hi_4"), false);
    assert.equal(getM3RGreetingPool({ mode: "bunker", zone: 1, isRegular: false }).some((g) => g.id === "m3r_hi_4"), false);

    // Returning regular customers DO get hi_4
    const regSave = structuredClone(DEFAULT_SAVE);
    regSave.stats.shopBuys = 2;
    assert.equal(isM3RRegularCustomer(regSave), true);
    assert.equal(getM3RGreetingPool({ mode: "bunker", zone: 1, isRegular: true }).some((g) => g.id === "m3r_hi_4"), true);

    // Zone-specific lines stay strictly inside their zone
    assert.equal(getM3RFarewellPool({ mode: "bunker", zone: 1 }).some((f) => f.id === "m3r_bye_3"), true);
    assert.equal(getM3RFarewellPool({ mode: "bunker", zone: 2 }).some((f) => f.id === "m3r_bye_3"), false);
    assert.equal(getM3RFarewellPool({ mode: "bunker", zone: 3 }).some((f) => f.id === "m3r_bye_3"), false);
    assert.equal(getM3RFarewellPool({ mode: "refugio", zone: 0 }).some((f) => f.id === "m3r_bye_3"), false);

    assert.equal(getM3RGreetingPool({ mode: "bunker", zone: 1, isRegular: true }).some((g) => g.id === "m3r_z1_hi_1"), true);
    assert.equal(getM3RGreetingPool({ mode: "bunker", zone: 2, isRegular: true }).some((g) => g.id === "m3r_z1_hi_1"), false);
    assert.equal(getM3RGreetingPool({ mode: "bunker", zone: 2, isRegular: true }).some((g) => g.id === "m3r_z2_hi_1"), true);
    assert.equal(getM3RGreetingPool({ mode: "bunker", zone: 3, isRegular: true }).some((g) => g.id === "m3r_z3_hi_1"), true);
    assert.equal(getM3RFarewellPool({ mode: "refugio", zone: 0 }).some((f) => f.id === "m3r_ref_bye_1"), true);

    // 5 distinct voiced lamp easter egg reactions
    assert.equal(M3R_LAMPS_BROKEN_LINES.length, 5);
    assert.equal(new Set(M3R_LAMPS_BROKEN_LINES.map((l) => l.id)).size, 5);

    // First-shop followup prevents taquero easter egg before meeting default M3R
    const knows = structuredClone(DEFAULT_SAVE);
    knows.refugioQuest.locatorGiven = true;
    assert.equal(rollM3RGreeting(knows, { mode: "bunker", isFirstShopFollowup: true, rng: () => 0.001 }).kind, "bunker");
});

test("Shared Saphyniel+M3R module stays DOM-free, Nodo C avoids MK-02 spoiler, gifts removed from chests, whispers on disk", () => {
    const srcShared = fs.readFileSync(path.resolve("js/dialogue/messages/saphy-m3r.js"), "utf8");
    assert.equal(/\b(document|window)\./.test(srcShared), false);

    // Nodo C oblique rewrite: M3R must not say MK-02 or Deux directly
    const nodeCText = getRealityNodeM3RLines(3).map((l) => l.text).join(" ");
    assert.equal(/mk-?02|deux/i.test(nodeCText), false, "node_c_1 must hint obliquely without naming MK-02/Deux");
    assert.ok(getRealityNodeCSharedBanter(DEFAULT_SAVE).length >= 2);

    // 8 short voiced gift whispers exist on disk
    assert.equal(SAPHY_GIFT_BUY_WHISPERS.length, 8);
    for (const w of SAPHY_GIFT_BUY_WHISPERS) {
        assert.ok(fs.existsSync(path.resolve(w.voiceSrc)), `Missing whisper: ${w.voiceSrc}`);
    }
    const buyCameo = getSaphyShopCameo("buy_gift", { save: DEFAULT_SAVE, rng: () => 0 });
    assert.equal(buyCameo.speaker, "SAPHYNIEL");
    assert.ok(buyCameo.voiceSrc.includes("shop_gift_1"));
    assert.ok(getOutfitReactionDialogue("glitch0417", DEFAULT_SAVE)[0].voiceSrc.includes("saphy_outfit_0417"));

    // Combat chests drop ONLY Common Buff Gifts (never Memory CG relics or unique 1/1 relics)
    const lootSrc = fs.readFileSync(path.resolve("js/gameplay/combat/damage-and-loot.js"), "utf8");
    assert.ok(/COMMON_GIFT_CATALOG|rollCommonGiftId/.test(lootSrc), "Chests must use common gift pool");
    assert.equal(/MEMORY_GIFT_IDS|RANDOM_GIFT_IDS|llave_alada/.test(lootSrc), false, "Chests must never drop memory/unique relics");

    // Refugio Flower spending counter tracks purchases cleanly
    const s = structuredClone(DEFAULT_SAVE);
    s.flores = 30;
    const stock = generateRefugioM3RStock(s);
    const seed = stock[0];
    assert.equal(purchaseRefugioItem(seed, s).ok, true);
    assert.equal(s.m3rFlowersSpent, seed.cost);
});

test("M3R shop dialogues strictly omit Saphyniel when saphyPresent is false (even with locatorGiven)", () => {
    const s = structuredClone(DEFAULT_SAVE);
    s.refugioQuest.locatorGiven = true;

    const soloFirst = getFirstShopMeetingLines(s, { saphyPresent: false });
    const allSoloLines = [...soloFirst, ...soloFirst[0].choices.flatMap((c) => c.lines || [])];
    assert.equal(allSoloLines.some((l) => l.speaker === "SAPHYNIEL"), false);
    assert.ok(fs.existsSync(path.resolve("assets/audio/voice/m3r/first_shop_solo_close.mp3")));
    assert.ok(fs.existsSync(path.resolve("assets/audio/voice/m3r/first_shop_solo_ok.mp3")));

    const sharedFirst = getFirstShopMeetingLines(s, { saphyPresent: true });
    assert.equal(sharedFirst.some((l) => l.speaker === "SAPHYNIEL"), true);

    assert.equal(getShopIntroLines(50, [{ label: "Salir" }], s, null, false).some((l) => l.speaker === "SAPHYNIEL"), false);
    assert.equal(getShopIntroLines(50, [{ label: "Salir" }], s, null, true).some((l) => l.speaker === "SAPHYNIEL"), true);
    assert.equal(getShopBrokeLines(5, 30, false, s, false).some((l) => l.speaker === "SAPHYNIEL"), false);
    assert.equal(getShopBrokeLines(5, 30, false, s, true).some((l) => l.speaker === "SAPHYNIEL"), true);
    const item = { robotPitch: "Gracias", saphyReact: "Bien", saphyPortrait: "neutral" };
    assert.equal(getShopPurchaseLines(item, false).some((l) => l.speaker === "SAPHYNIEL"), false);
    assert.equal(getShopPurchaseLines(item, true).some((l) => l.speaker === "SAPHYNIEL"), true);
});
