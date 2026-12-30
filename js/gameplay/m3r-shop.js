// Pure DOM-free UNIDAD-M3R Shop Logic, Anti-Exploit Economy & Gachapon Roller (js/gameplay/m3r-shop.js)

import { GIFT_CATALOG, COMMON_GIFT_IDS, MEMORY_GIFT_IDS, SKILLS_REGISTRY } from "../data/catalog.js";
import { rollCommonGiftId } from "../data/common-gifts.js";
import { rollBoonChoices, applyBoonChoice } from "../data/builds.js";
import { rollProcChipChoices } from "../data/proc-items.js";
import { addSeedToSave } from "../data/flowers.js";
import {
    M3R_DISCOUNT_MULT,
    M3R_REROLL_COSTS,
    M3R_GACHA_GOLD_COSTS,
    M3R_GACHA_FLOWER_COSTS,
    M3R_LOYALTY_STEP,
    LLAVE_ALADA_GOLD_COST,
    LLAVE_ALADA_FLOWER_COST,
    MODULO_INTERCEPTOR_GOLD_COST,
    MODULO_INTERCEPTOR_FLOWER_COST,
    MEMORY_GIFT_GOLD_COST,
    MEMORY_GIFT_FLOWER_COST,
    M3R_TAQUERO_CHANCE,
    M3R_OUTFITS,
    M3R_COLLECTIBLES,
    M3R_REPAIR_POOL,
    M3R_GACHA_POOL
} from "../data/m3r-shop.js";

export function ensureM3RSaveState(save) {
    if (!save || typeof save !== "object") return save;
    if (!Number.isFinite(Number(save.m3rTokens)) || save.m3rTokens < 0) save.m3rTokens = 0;
    else save.m3rTokens = Math.floor(Number(save.m3rTokens));

    if (!Array.isArray(save.m3rOutfits)) save.m3rOutfits = ["default"];
    if (!save.m3rOutfits.includes("default")) save.m3rOutfits.unshift("default");
    save.m3rOutfits = [...new Set(save.m3rOutfits.filter((id) => Boolean(M3R_OUTFITS[id])))];

    if (!save.m3rEquippedOutfit || !save.m3rOutfits.includes(save.m3rEquippedOutfit)) {
        save.m3rEquippedOutfit = "default";
    }
    save.m3rTaqueroSeen = Boolean(save.m3rTaqueroSeen);
    save.m3rRefugioCycle = Number.isFinite(Number(save.m3rRefugioCycle)) ? Math.floor(Number(save.m3rRefugioCycle)) : -1;
    if (!save.m3rRefugioBought || typeof save.m3rRefugioBought !== "object" || Array.isArray(save.m3rRefugioBought)) {
        save.m3rRefugioBought = {};
    }
    if (!Array.isArray(save.m3rCollectibles)) save.m3rCollectibles = [];
    save.m3rCapsulesOpened = Number.isFinite(Number(save.m3rCapsulesOpened)) ? Math.max(0, Math.floor(Number(save.m3rCapsulesOpened))) : 0;
    save.m3rLoyaltyClaimed = Number.isFinite(Number(save.m3rLoyaltyClaimed)) ? Math.max(0, Math.floor(Number(save.m3rLoyaltyClaimed))) : 0;
    save.m3rFlowersSpent = Number.isFinite(Number(save.m3rFlowersSpent)) ? Math.max(0, Math.floor(Number(save.m3rFlowersSpent))) : 0;
    return save;
}

export const M3R_BAR_FLOWER_COST = 6;

export function isM3REligibleForRefugio(save) {
    if (!save) return false;
    return Boolean(
        (save.metIntro || save.unlockedLounge)
        && save.seenDialogues?.first_shop
        && (save.stats?.shopBuys || 0) > 0
    );
}

export function isM3RUnlockedInRefugio(save) {
    return Boolean(save && save.unlockedM3RRefugio);
}

function getBoonShopCost(choice, mult = 1) {
    const rid = choice?.rarity?.id || "common";
    const base = rid === "synergy" ? 56 : (rid === "hammer" || rid === "lunar" ? 50 : (rid === "epic" ? 44 : (rid === "rare" ? 36 : 28)));
    return Math.max(1, Math.round(base * mult));
}

function pickShopGift(save, rng = Math.random, { allowMemory = true, memoryChance = 0.35 } = {}) {
    const owned = new Set([...(save?.gifts || []), ...Object.keys(save?.stats?.giftsGiven || {})]);
    const unownedMem = MEMORY_GIFT_IDS.filter((id) => !owned.has(id));
    if (allowMemory && unownedMem.length > 0 && rng() < memoryChance) {
        return unownedMem[Math.floor(rng() * unownedMem.length) % unownedMem.length];
    }
    return rollCommonGiftId(save, rng);
}

export function canOfferLlaveAladaInShop(save, zone = 1) {
    if (zone < 3 || !save) return false;
    return Boolean(
        !save.llaveAladaBought
        && !(save.gifts || []).includes("llave_alada")
        && !save.stats?.giftsGiven?.llave_alada
        && !save.unlockedWeapons?.includes("saphyros")
    );
}

export function canOfferInterceptorModuleInShop(save, zone = 1) {
    if (zone < 3 || !save) return false;
    if (canOfferLlaveAladaInShop(save, zone)) return false;
    return Boolean(
        !save.moduloInterceptorBought
        && !(save.gifts || []).includes("modulo_interceptor")
        && !save.stats?.giftsGiven?.modulo_interceptor
        && !save.unlockedWeapons?.includes("interceptor")
    );
}

// Strict 5-item stall stock for the 3×2 food-stall window (Slot 6 is UNIDAD-M3R's own window!):
//  0: Mejora 1   1: Mejora 2   2: Reparación
//  3: Semillas O Flores (strictly ONE or the other, NEVER both!)
//  4: Caja de Obsequios
export function generateBunkerM3RStock({ run = null, save = null, zone = 1, shopMult = 1, rng = Math.random } = {}) {
    const mult = (Number.isFinite(Number(shopMult)) && Number(shopMult) > 0) ? Number(shopMult) : 1;
    const z = Math.max(1, Math.min(3, Math.floor(Number(zone) || 1)));
    const wep = save?.equippedWeapon || "pulse";
    const sk = save?.equippedSkill || null;

    // 0 & 1: 2 distinct real boons from builds.js (32% chance slot 1 offers a stackable Impact Chip!)
    const offerChipSlot = rng() < 0.32;
    const boonPicks = rollBoonChoices(run, wep, offerChipSlot ? 1 : 2, rng, sk);
    const slotChoices = [...boonPicks];
    if (offerChipSlot) {
        const [chipChoice] = rollProcChipChoices(run, 1, rng);
        if (chipChoice) slotChoices.push(chipChoice);
    }
    const items = slotChoices.slice(0, 2).map((b, idx) => ({
        slot: idx,
        id: `m3r_boon_${b.id}_${idx}`,
        kind: "boon",
        isChip: b.kind === "chip",
        icon: b.kind === "chip" ? (b.spriteId || "boon_chip") : "boon",
        rarity: b.rarity?.id || "common",
        rarityLabel: b.rarity?.label || "COMÚN",
        rarityColor: b.rarity?.color || "#dad4bb",
        title: b.title,
        desc: b.desc,
        baseCost: getBoonShopCost(b, mult),
        sold: false,
        _boon: b
    }));
    while (items.length < 2) {
        const idx = items.length;
        items.push({
            slot: idx,
            id: `m3r_dmg_fallback_${idx}`,
            kind: "stat",
            icon: "boon",
            rarity: "common",
            rarityLabel: "COMÚN",
            rarityColor: "#dad4bb",
            title: idx === 0 ? "+18% Daño" : "-16% Cooldown",
            desc: idx === 0 ? "Aumenta un 18% el daño durante esta incursión." : "Reduce un 16% el enfriamiento de tu habilidad.",
            baseCost: Math.round(30 * mult),
            sold: false,
            _stat: idx === 0 ? "dmg" : "cd"
        });
    }

    // 2: 1 Reparación (or max HP bonus if full)
    const repTpl = M3R_REPAIR_POOL[Math.floor(rng() * M3R_REPAIR_POOL.length) % M3R_REPAIR_POOL.length];
    const isFullHp = Boolean(run && run.hp >= run.maxHp);
    items.push({
        slot: 2,
        id: `m3r_${repTpl.id}`,
        kind: "repair",
        icon: repTpl.icon,
        rarity: "common",
        rarityLabel: isFullHp ? "CHASIS" : "REPARACIÓN",
        rarityColor: "#98dbab",
        title: isFullHp ? repTpl.fullHpTitle : repTpl.title,
        desc: isFullHp ? repTpl.fullHpDesc : repTpl.desc,
        baseCost: Math.max(1, Math.round(repTpl.cost * mult)),
        healHp: repTpl.healHp,
        fullHpBonusMax: repTpl.fullHpBonusMax,
        sold: false
    });

    // 3: Semillas O Flores — strictly ONE or the other, NEVER both!
    const sellSeed = rng() < 0.5;
    if (sellSeed) {
        const seedType = z >= 3 && rng() < 0.45 ? "eclipse" : (z >= 2 && rng() < 0.55 ? "aurora" : (rng() < 0.25 ? "aurora" : "luna"));
        const seedMeta = {
            luna: { title: "Sobre: Semilla Luna", desc: "Siémbrala en el Invernadero Lunar para cultivar Flores.", cost: 20, col: "#9ce6f2", lbl: "SEMILLA" },
            aurora: { title: "Sobre: Semilla Aurora", desc: "Variedad poco común con mejor cosecha en el Invernadero.", cost: 30, col: "#7ee8fa", lbl: "SEMILLA RARA" },
            eclipse: { title: "Sobre: Semilla Eclipse", desc: "Variedad rara del Búnker profundo de alto rendimiento.", cost: 40, col: "#f2c94c", lbl: "SEMILLA ÉPICA" }
        }[seedType];
        items.push({
            slot: 3,
            id: `m3r_seed_${seedType}`,
            kind: "seed",
            seedType,
            icon: `seed_${seedType}`,
            rarity: seedType === "eclipse" ? "rare" : (seedType === "aurora" ? "uncommon" : "common"),
            rarityLabel: seedMeta.lbl,
            rarityColor: seedMeta.col,
            title: seedMeta.title,
            desc: seedMeta.desc,
            baseCost: Math.max(1, Math.round(seedMeta.cost * mult)),
            amount: 1,
            sold: false
        });
    } else {
        const flAmt = z >= 3 ? 2 : 1;
        items.push({
            slot: 3,
            id: `m3r_flower_${flAmt}`,
            kind: "flower",
            icon: "flower",
            rarity: flAmt > 1 ? "uncommon" : "common",
            rarityLabel: "FLORES",
            rarityColor: "#9ce6f2",
            title: flAmt > 1 ? `Ramo Lunar (+${flAmt} Flores)` : "Flor Lunar Fresca (+1 Flor)",
            desc: "Permanecen contigo incluso si pierdes la conexión abajo.",
            baseCost: Math.max(1, Math.round((flAmt > 1 ? 42 : 25) * mult)),
            amount: flAmt,
            sold: false
        });
    }

    // 4: 1 Caja de Obsequios — OR unique 1-of-1 «Llave Alada» / «Módulo Interceptor MK. 02-B» in Zona 3!
    const offerLlaveAlada = canOfferLlaveAladaInShop(save, z);
    const offerInterceptorMod = !offerLlaveAlada && canOfferInterceptorModuleInShop(save, z);
    if (offerLlaveAlada) {
        items.push({
            slot: 4,
            id: "m3r_gift_llave_alada",
            kind: "gift",
            isGift: true,
            isUnique: true,
            giftTier: "unique",
            giftId: "llave_alada",
            icon: "llave_alada",
            rarity: "jackpot",
            rarityLabel: "ÚNICA · 1/1",
            rarityColor: "#7dd3fc",
            title: "Llave Alada",
            desc: "Pieza única de la consola principal. Desbloquea cinemática y Saphyros en el Refugio.",
            baseCost: Math.max(1, Math.round(LLAVE_ALADA_GOLD_COST * mult)),
            flowerCost: LLAVE_ALADA_FLOWER_COST,
            sold: false
        });
    } else if (offerInterceptorMod) {
        items.push({
            slot: 4,
            id: "m3r_gift_modulo_interceptor",
            kind: "gift",
            isGift: true,
            isUnique: true,
            giftTier: "unique",
            giftId: "modulo_interceptor",
            icon: "gift_modulo_interceptor",
            rarity: "jackpot",
            rarityLabel: "ÚNICA · 1/1",
            rarityColor: "#ff5c72",
            title: "Módulo Interceptor MK. 02-B",
            desc: "Cartucho único del protocolo A.PHEM. Entrégaselo a Saphyniel para desbloquear el arma Interceptor.",
            baseCost: Math.max(1, Math.round(MODULO_INTERCEPTOR_GOLD_COST * mult)),
            flowerCost: MODULO_INTERCEPTOR_FLOWER_COST,
            sold: false
        });
    } else {
        const giftId = pickShopGift(save, rng, { allowMemory: true, memoryChance: 0.36 });
        const gift = GIFT_CATALOG[giftId];
        const isMem = gift?.tier === "memory";
        items.push({
            slot: 4,
            id: `m3r_gift_${giftId}`,
            kind: "gift",
            isGift: true,
            isMemory: isMem,
            isCommonGift: !isMem,
            giftTier: isMem ? "memory" : "common",
            giftId,
            icon: gift?.sprite || "gift",
            rarity: isMem ? "jackpot" : "uncommon",
            rarityLabel: isMem ? "RECUERDO · CG" : "DETALLE · BUFF",
            rarityColor: isMem ? "#ffe28a" : "#a4f0c4",
            title: isMem ? `Reliquia: ${gift?.name || "Recuerdo"}` : (gift?.name || "Detalle"),
            desc: isMem
                ? "Reliquia especial de Objetos Perdidos. Desbloquea una escena de Recuerdo con Saphyniel."
                : `${gift?.desc || "Detalle cotidiano para Saphyniel."}`,
            baseCost: Math.max(1, Math.round((isMem ? MEMORY_GIFT_GOLD_COST : (gift?.costGold || 28)) * mult)),
            ...(isMem ? { flowerCost: MEMORY_GIFT_FLOWER_COST } : {}),
            sold: false
        });
    }

    // Mark exactly 1 item as OFERTA -30% (never discount unique 1/1 relics!)
    const discountCount = (offerLlaveAlada || offerInterceptorMod) ? 4 : items.length;
    const discountIdx = Math.floor(rng() * discountCount) % discountCount;
    items.forEach((it, idx) => {
        const isOffer = idx === discountIdx;
        it.isOffer = isOffer;
        it.cost = isOffer ? Math.max(1, Math.round(it.baseCost * M3R_DISCOUNT_MULT)) : it.baseCost;
    });

    return items;
}

export function createBunkerShopState({ run = null, save = null, zone = 1, shopMult = 1, rng = Math.random } = {}) {
    return {
        mode: "bunker",
        zone: Math.max(1, Math.min(3, Math.floor(Number(zone) || 1))),
        shopMult: (Number.isFinite(Number(shopMult)) && Number(shopMult) > 0) ? Number(shopMult) : 1,
        items: generateBunkerM3RStock({ run, save, zone, shopMult, rng }),
        rerollCount: 0,
        gachaGoldSpins: 0,
        greeted: false
    };
}

export function getNextRerollCost(state) {
    if (!state || state.rerollCount >= M3R_REROLL_COSTS.length) return null;
    return Math.round(M3R_REROLL_COSTS[state.rerollCount] * (state.shopMult || 1));
}

export function getNextGachaCost(state, mode = "bunker") {
    if (mode === "refugio") {
        const used = state?.gachaFlowerSpins || 0;
        if (used >= M3R_GACHA_FLOWER_COSTS.length) return null;
        return M3R_GACHA_FLOWER_COSTS[used];
    }
    const used = state?.gachaGoldSpins || 0;
    if (used >= M3R_GACHA_GOLD_COSTS.length) return null;
    return Math.round(M3R_GACHA_GOLD_COSTS[used] * (state?.shopMult || 1));
}

export function purchaseBunkerItem(state, slotIdx, run, save) {
    ensureM3RSaveState(save);
    const item = state?.items?.find((it) => it.slot === slotIdx);
    if (!item || item.sold) return { ok: false, reason: "sold" };
    const flCost = Math.max(0, Math.floor(Number(item.flowerCost) || 0));
    if (!run || (run.gold || 0) < item.cost) return { ok: false, reason: "broke", cost: item.cost, gold: run?.gold || 0 };
    if (flCost > 0 && (save.flores || 0) < flCost) return { ok: false, reason: "broke_flowers", flowerCost: flCost, flores: save.flores || 0 };

    run.gold -= item.cost;
    if (flCost > 0) {
        save.flores = (save.flores || 0) - flCost;
        save.m3rFlowersSpent = (save.m3rFlowersSpent || 0) + flCost;
    }
    item.sold = true;

    if (item.kind === "boon" && item._boon) {
        applyBoonChoice(run, save, item._boon);
    } else if (item.kind === "stat") {
        if (item._stat === "dmg") { run.damageMult = (run.damageMult || 1) + 0.18; run.boons?.push("+18% Daño (M3R)"); }
        else { run.offCdMult = (run.offCdMult || 1) * 0.84; run.defCdMult = (run.defCdMult || 1) * 0.84; run.boons?.push("-16% Cooldown (M3R)"); }
    } else if (item.kind === "repair") {
        if (run.hp >= run.maxHp) {
            run.maxHp += item.fullHpBonusMax || 15;
            run.hp = run.maxHp;
        } else {
            run.hp = Math.min(run.maxHp, run.hp + (item.healHp || 25));
        }
    } else if (item.kind === "seed") {
        addSeedToSave(save, item.seedType || "luna", item.amount || 1);
    } else if (item.kind === "flower") {
        save.flores = (save.flores || 0) + (item.amount || 1);
    } else if (item.kind === "gift" && item.giftId) {
        if (!Array.isArray(save.gifts)) save.gifts = [];
        save.gifts.push(item.giftId);
        if (item.giftId === "llave_alada") save.llaveAladaBought = true;
        if (item.giftId === "modulo_interceptor") save.moduloInterceptorBought = true;
    }

    if (!save.stats) save.stats = {};
    save.stats.shopBuys = (save.stats.shopBuys || 0) + 1;

    // Hybrid Gachapon: every purchase earns +1 Ficha M3R! Plus loyalty bonus every 5 buys.
    let earnedTokens = 1;
    let loyaltyBonus = false;
    const expectedLoyalty = Math.floor(save.stats.shopBuys / M3R_LOYALTY_STEP);
    if (expectedLoyalty > (save.m3rLoyaltyClaimed || 0)) {
        save.m3rLoyaltyClaimed = expectedLoyalty;
        earnedTokens += 1;
        loyaltyBonus = true;
    }
    save.m3rTokens = (save.m3rTokens || 0) + earnedTokens;

    return { ok: true, item, earnedTokens, loyaltyBonus };
}

export function rerollBunkerStock(state, { run = null, save = null, rng = Math.random } = {}) {
    const cost = getNextRerollCost(state);
    if (cost === null) return { ok: false, reason: "limit" };
    if (!run || (run.gold || 0) < cost) return { ok: false, reason: "broke", cost, gold: run?.gold || 0 };
    run.gold -= cost;
    state.rerollCount += 1;
    state.items = generateBunkerM3RStock({
        run,
        save,
        zone: state.zone || 1,
        shopMult: state.shopMult || 1,
        rng
    });
    return { ok: true, cost };
}

function getMissingSkillPartKey(save, zone = 1) {
    const unlocked = save?.unlockedSkills || [];
    const parts = save?.skillParts || {};
    const order = zone >= 3 ? ["chrono", "emp", "shield", "flare", "greatsword"]
        : (zone >= 2 ? ["emp", "shield", "flare", "greatsword"]
            : ["shield", "flare", "greatsword"]);
    return order.find((k) => !unlocked.includes(k) && (parts[k] || 0) < 3) || null;
}

export function spinM3RGachapon(mode, state, { run = null, save = null, zone = 1, payWithToken = false, rng = Math.random } = {}) {
    ensureM3RSaveState(save);
    if (payWithToken) {
        if ((save.m3rTokens || 0) < 1) return { ok: false, reason: "no_token" };
        save.m3rTokens -= 1;
    } else if (mode === "refugio") {
        const cost = getNextGachaCost(state, "refugio");
        if (cost === null) return { ok: false, reason: "limit" };
        if ((save.flores || 0) < cost) return { ok: false, reason: "broke", cost, flores: save.flores || 0 };
        save.flores -= cost;
        save.m3rFlowersSpent = (save.m3rFlowersSpent || 0) + cost;
        state.gachaFlowerSpins = (state.gachaFlowerSpins || 0) + 1;
    } else {
        const cost = getNextGachaCost(state, "bunker");
        if (cost === null) return { ok: false, reason: "limit" };
        if (!run || (run.gold || 0) < cost) return { ok: false, reason: "broke", cost, gold: run?.gold || 0 };
        run.gold -= cost;
        state.gachaGoldSpins = (state.gachaGoldSpins || 0) + 1;
    }

    // Filter Refugio capsule pool so it never creates infinite flowers!
    const pool = mode === "refugio"
        ? M3R_GACHA_POOL.filter((p) => p.kind !== "flower" && p.kind !== "gold" && p.kind !== "heal" && p.kind !== "rate_buff" && p.kind !== "max_hp" && p.kind !== "nut_joke")
        : M3R_GACHA_POOL;

    const totalW = pool.reduce((sum, p) => sum + p.weight, 0);
    let roll = rng() * totalW;
    let picked = pool[0];
    for (const p of pool) {
        roll -= p.weight;
        if (roll <= 0) { picked = p; break; }
    }

    const result = { ...picked, finalTitle: picked.title };
    if (picked.kind === "gold" || picked.kind === "nut_joke") {
        if (run) run.gold = (run.gold || 0) + (picked.amount || 14);
        else save.m3rTokens = (save.m3rTokens || 0) + 1;
    } else if (picked.kind === "heal" && run) {
        run.hp = Math.min(run.maxHp, run.hp + (picked.amount || 12));
    } else if (picked.kind === "max_hp" && run) {
        run.maxHp += picked.amount || 20;
        run.hp = Math.min(run.maxHp, run.hp + (picked.amount || 20));
    } else if (picked.kind === "rate_buff" && run) {
        run.fireRateMult = Math.max(0.42, (run.fireRateMult || 1) * (1 - (picked.pct || 8) / 100));
        run.boons?.push("Azúcar de Motor (Gacha)");
    } else if (picked.kind === "seed") {
        addSeedToSave(save, picked.seedType || "luna", picked.amount || 1);
    } else if (picked.kind === "flower") {
        save.flores = (save.flores || 0) + (picked.amount || 1);
    } else if (picked.kind === "skill_part") {
        const key = getMissingSkillPartKey(save, zone);
        if (key && SKILLS_REGISTRY[key]) {
            if (!save.skillParts) save.skillParts = {};
            save.skillParts[key] = Math.min(3, (save.skillParts[key] || 0) + 1);
            result.finalTitle = `${SKILLS_REGISTRY[key].partName} (${save.skillParts[key]}/3)`;
        } else {
            save.flores = (save.flores || 0) + 1;
            if (run) run.gold = (run.gold || 0) + 15;
            result.finalTitle = "Pieza Repetida (+1 Flor y +15 Oro)";
        }
    } else if (picked.kind === "gift") {
        const gId = pickShopGift(save, rng, { allowMemory: mode === "bunker", memoryChance: 0.28 });
        const gObj = GIFT_CATALOG[gId];
        const isMem = gObj?.tier === "memory";
        if (!Array.isArray(save.gifts)) save.gifts = [];
        save.gifts.push(gId);
        result.icon = gObj?.sprite || "gift";
        result.giftTier = isMem ? "memory" : "common";
        result.finalTitle = isMem
            ? `Reliquia CG: ${gObj?.name || gId}`
            : `Detalle: ${gObj?.name || gId} (${gObj?.buff?.shortTag || "buff"})`;
    }

    save.m3rCapsulesOpened = (save.m3rCapsulesOpened || 0) + 1;
    return { ok: true, prize: result, paidWithToken: payWithToken };
}

// Refugio Cafeteria Shop: STRICTLY Flower-priced sink with per-attempt caps (NO infinite flower loops!)
export function syncRefugioCycle(save) {
    ensureM3RSaveState(save);
    const curCycle = Math.max(0, Math.floor(Number(save.attempts) || 0));
    if (save.m3rRefugioCycle !== curCycle) {
        save.m3rRefugioCycle = curCycle;
        save.m3rRefugioBought = {};
    }
    return curCycle;
}

export function generateRefugioM3RStock(save) {
    const cycle = syncRefugioCycle(save);
    const bought = save.m3rRefugioBought || {};

    // 0: Rare seed (priced ABOVE average net profit AND capped at 1 per attempt!)
    const useEclipse = (cycle % 2) === 1;
    const seedId = useEclipse ? "eclipse" : "aurora";
    const seedPrice = useEclipse ? 8 : 5;

    // 1: Token pack (1 Ficha M3R, max 2 per cycle)
    const tokensBought = Number(bought.token || 0);

    // 2: Unowned collectible souvenir (1 per cycle, permanent)
    const nextCol = M3R_COLLECTIBLES.find((c) => !save.m3rCollectibles.includes(c.id)) || null;

    // 3: Unowned outfit (permanent collectible!)
    const nextOutfit = Object.values(M3R_OUTFITS).find((o) => !o.unlockedByDefault && !save.m3rOutfits.includes(o.id)) || null;

    // 4: Rotating Common Buff Gift (Refugio sells everyday details for Flowers; Memory Relics come from Zones 1-3!)
    const giftId = COMMON_GIFT_IDS[cycle % COMMON_GIFT_IDS.length];
    const gift = GIFT_CATALOG[giftId];

    return [
        {
            slot: 0,
            id: `ref_seed_${seedId}`,
            limitKey: `seed_${seedId}`,
            kind: "seed",
            seedType: seedId,
            icon: `seed_${seedId}`,
            rarity: useEclipse ? "rare" : "uncommon",
            rarityLabel: "1 / INTENTO",
            rarityColor: useEclipse ? "#f2c94c" : "#7ee8fa",
            title: useEclipse ? "Semilla Eclipse (Exclusiva)" : "Semilla Aurora (Exclusiva)",
            desc: "Límite de 1 por descenso para cuidar el equilibrio del Invernadero.",
            cost: seedPrice,
            currency: "flores",
            sold: Boolean(bought[`seed_${seedId}`])
        },
        {
            slot: 1,
            id: "ref_token",
            limitKey: "token",
            kind: "token",
            icon: "token",
            rarity: "uncommon",
            rarityLabel: `${Math.max(0, 2 - tokensBought)} / 2 DISP.`,
            rarityColor: "#e5c97a",
            title: "Ficha M3R (+1 Giro)",
            desc: "Válida tanto en la máquina de cápsulas del Refugio como en el Búnker.",
            cost: 3,
            currency: "flores",
            sold: tokensBought >= 2
        },
        nextCol
            ? {
                slot: 2,
                id: `ref_col_${nextCol.id}`,
                limitKey: `col_${nextCol.id}`,
                collectibleId: nextCol.id,
                kind: "collectible",
                icon: nextCol.icon,
                rarity: "rare",
                rarityLabel: "RECUERDO",
                rarityColor: "#ffe28a",
                title: nextCol.name,
                desc: nextCol.desc,
                cost: nextCol.flowerCost,
                currency: "flores",
                sold: false
            }
            : {
                slot: 2,
                id: "ref_col_done",
                kind: "collectible",
                icon: "collectible",
                rarity: "rare",
                rarityLabel: "COLECCIÓN LISTA",
                rarityColor: "#ffe28a",
                title: "Vitrina Completa",
                desc: "Ya reuniste todos los recuerdos del Relicario que guardaba M3R.",
                cost: 0,
                currency: "flores",
                sold: true
            },
        nextOutfit
            ? {
                slot: 3,
                id: `ref_outfit_${nextOutfit.id}`,
                limitKey: `outfit_${nextOutfit.id}`,
                outfitId: nextOutfit.id,
                kind: "outfit",
                icon: "outfit",
                rarity: "jackpot",
                rarityLabel: "ATUENDO M3R",
                rarityColor: "#ff9e7c",
                title: nextOutfit.name,
                desc: nextOutfit.desc,
                cost: nextOutfit.flowerCost,
                currency: "flores",
                sold: false
            }
            : {
                slot: 3,
                id: "ref_outfit_done",
                kind: "outfit",
                icon: "outfit",
                rarity: "jackpot",
                rarityLabel: "GUARDARROPA",
                rarityColor: "#ff9e7c",
                title: "Todos Desbloqueados",
                desc: "Puedes cambiar el atuendo de M3R directamente desde su ventanilla.",
                cost: 0,
                currency: "flores",
                sold: true
            },
        {
            slot: 4,
            id: `ref_gift_${giftId}`,
            limitKey: `gift_${giftId}`,
            kind: "gift",
            isGift: true,
            isCommonGift: true,
            giftTier: "common",
            giftId,
            icon: gift?.sprite || "gift",
            rarity: "uncommon",
            rarityLabel: "DETALLE · BUFF",
            rarityColor: "#a4f0c4",
            title: gift?.name || "Detalle Lunar",
            desc: gift?.desc || "Detalle cotidiano con buff único para tu próximo descenso.",
            cost: gift?.costFlowers || 3,
            currency: "flores",
            sold: Boolean(bought[`gift_${giftId}`])
        }
    ];
}

export function purchaseRefugioItem(item, save) {
    ensureM3RSaveState(save);
    syncRefugioCycle(save);
    if (!item || item.sold) return { ok: false, reason: "sold" };
    if ((save.flores || 0) < item.cost) return { ok: false, reason: "broke", cost: item.cost, flores: save.flores || 0 };

    save.flores -= item.cost;
    save.m3rFlowersSpent = (save.m3rFlowersSpent || 0) + item.cost;
    if (item.kind === "seed") {
        addSeedToSave(save, item.seedType || "aurora", 1);
        save.m3rRefugioBought[item.limitKey] = true;
    } else if (item.kind === "token") {
        save.m3rTokens = (save.m3rTokens || 0) + 1;
        save.m3rRefugioBought.token = Number(save.m3rRefugioBought.token || 0) + 1;
    } else if (item.kind === "collectible" && item.collectibleId) {
        if (!save.m3rCollectibles.includes(item.collectibleId)) save.m3rCollectibles.push(item.collectibleId);
        save.m3rRefugioBought[item.limitKey] = true;
    } else if (item.kind === "outfit" && item.outfitId) {
        if (!save.m3rOutfits.includes(item.outfitId)) save.m3rOutfits.push(item.outfitId);
        save.m3rEquippedOutfit = item.outfitId;
        save.m3rRefugioBought[item.limitKey] = true;
    } else if (item.kind === "gift" && item.giftId) {
        if (!Array.isArray(save.gifts)) save.gifts = [];
        save.gifts.push(item.giftId);
        save.m3rRefugioBought[item.limitKey] = true;
    }

    if (!save.stats) save.stats = {};
    save.stats.shopBuys = (save.stats.shopBuys || 0) + 1;
    return { ok: true, item };
}

export function equipM3ROutfit(save, outfitId) {
    ensureM3RSaveState(save);
    if (!save.m3rOutfits.includes(outfitId)) return false;
    save.m3rEquippedOutfit = outfitId;
    return true;
}

export function rollM3RGreeting(save, { mode = "bunker", isFirstShopFollowup = false, rng = Math.random } = {}) {
    ensureM3RSaveState(save);
    if (isFirstShopFollowup) {
        return { kind: mode === "refugio" ? "refugio" : "bunker", firstUnlock: false };
    }
    const knowsSaphy = Boolean(save?.refugioQuest?.locatorGiven || (save?.affinity || 0) >= 1 || save?.m3rTaqueroSeen);
    if (knowsSaphy && rng() < M3R_TAQUERO_CHANCE) {
        const firstUnlock = !save.m3rOutfits.includes("taquero");
        save.m3rTaqueroSeen = true;
        if (firstUnlock) save.m3rOutfits.push("taquero");
        return { kind: "taquero", firstUnlock };
    }
    return { kind: mode === "refugio" ? "refugio" : "bunker", firstUnlock: false };
}
