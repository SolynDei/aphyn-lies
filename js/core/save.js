// Persistent Save State, Run Checkpoints & Hades-style Consumed Dialogue Dictionary

import { sanitizeActivePacts } from "../data/pacts.js";
import { ACHIEVEMENTS_REGISTRY } from "../data/achievements.js";
import { sanitizeDifficulty, getDifficultySpec } from "../data/difficulty.js";
import { clampTouchScale, clampTouchOpacity } from "./touch-comfort.js";
import { DEFAULT_FAVORITE_EMOTES, sanitizeFavoriteEmotes } from "../data/emotes-catalog.js";
import { ensureEscotillaState } from "../data/escotilla.js";

const SAVE_KEY = "aphyn_lies_save_v1";
const META_KEY = "aphyn_lies_meta_v1";
const PROLOGUE_FLAG_KEY = "aphyn_lies_prologue_cleared_v1";
export const SAVE_SLOT_COUNT = 4; // 0..2 main slots + 3 (LAB)
export const SAVE_SLOT_LABELS = ["01", "02", "03", "LAB"];

export function getSlotStorageKey(slotIdx = 0) {
    const idx = clampSlotIndex(slotIdx);
    return idx === 0 ? SAVE_KEY : `aphyn_lies_save_slot_${idx}`;
}

export function clampSlotIndex(slotIdx) {
    const n = Math.floor(Number(slotIdx));
    if (!Number.isFinite(n)) return 0;
    return Math.max(0, Math.min(SAVE_SLOT_COUNT - 1, n));
}

export function getSlotLabel(slotIdx = 0) {
    const idx = clampSlotIndex(slotIdx);
    return idx === 3 ? "RANURA LAB" : `RANURA ${SAVE_SLOT_LABELS[idx]}`;
}

export function loadMeta() {
    try {
        const raw = localStorage.getItem(META_KEY);
        if (!raw) return { activeSlot: 0, settings: null, titleSecretFound: false };
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
            return { activeSlot: 0, settings: null, titleSecretFound: false };
        }
        return {
            activeSlot: clampSlotIndex(parsed.activeSlot),
            settings: (parsed.settings && typeof parsed.settings === "object" && !Array.isArray(parsed.settings))
                ? { ...parsed.settings }
                : null,
            titleSecretFound: Boolean(parsed.titleSecretFound)
        };
    } catch {
        return { activeSlot: 0, settings: null, titleSecretFound: false };
    }
}

export function saveMeta(meta) {
    try {
        const safe = {
            activeSlot: clampSlotIndex(meta?.activeSlot),
            settings: (meta?.settings && typeof meta.settings === "object" && !Array.isArray(meta.settings))
                ? { ...meta.settings }
                : null,
            titleSecretFound: Boolean(meta?.titleSecretFound)
        };
        localStorage.setItem(META_KEY, JSON.stringify(safe));
        return safe;
    } catch {
        return { activeSlot: 0, settings: null, titleSecretFound: false };
    }
}

export function getActiveSlot() {
    return loadMeta().activeSlot;
}

export function setActiveSlot(slotIdx) {
    const meta = loadMeta();
    meta.activeSlot = clampSlotIndex(slotIdx);
    saveMeta(meta);
    return meta.activeSlot;
}

export function hasCompletedPrologueGlobally() {
    try { return localStorage.getItem(PROLOGUE_FLAG_KEY) === "1"; } catch { return false; }
}

export function markPrologueCompletedGlobally() {
    try { localStorage.setItem(PROLOGUE_FLAG_KEY, "1"); } catch {}
}

export function addInstability(save, delta = 8) {
    if (!save) return 0;
    const prev = save.instability || 0;
    save.instability = Math.max(0, Math.min(100, prev + delta));
    return save.instability - prev;
}

export function getDivergenceTier(save) {
    const v = save?.instability || 0;
    if (v >= 55) return "high";   // Despertar
    if (v >= 22) return "mid";    // Duda y Apego
    return "low";                 // Dron de Protocolo
}

export function makeEmptyGarden() {
    return Array.from({ length: 6 }, () => ({ stage: 0, seedType: "luna", watered: false, wasWatered: false }));
}

export function makeDefaultRefugioQuest() {
    return {
        cableFound: false,
        cableInstalled: false,
        ledParts: 0,
        tvRepaired: false,
        micFound: false,
        micInstalled: false,
        locatorGiven: false
    };
}

export function makeDefaultSkillParts() {
    return {
        shield: 0,      // Zona 1: Núcleos de Fase (0/3)
        flare: 0,       // Zona 1: Bobinas Acústicas (0/3)
        greatsword: 0,  // Zona 1: Filos Virtuosos (0/3)
        emp: 0,         // Zona 2 (exclusivo): Condensadores de Eslabón (0/3)
        chrono: 0       // Zona 3 (exclusivo): Cristales Temporales (0/3)
    };
}

export function makeDefaultRoomsSeen() {
    return {
        central: true,
        monitoring: false,
        lounge: false,
        greenhouse: false,
        armory: false
    };
}

export function makeDefaultStats() {
    return {
        totalKills: 0,
        totalDeaths: 0,
        lampsBroken: 0,
        barrelsExploded: 0,
        flowersGiven: 0,
        petalsGiven: 0,
        shopBuys: 0,
        minigamesCleared: 0,
        secretsBroken: 0,
        loreFound: 0,
        sealLoreStage: 0,
        synergiesForged: 0,
        rareHarvests: 0,
        santierHits: 0,
        santierDefeats: 0,
        santierTalks: 0,
        flowerSecretSeen: false,
        flowerSecretAtAttempt: 0,
        flowerSecretAtUpgrades: 0,
        saphyCameraEgg: false,
        lampsCommented: false,
        titleEggCommented: false,
        cameraEggCommented: false,
        secretWallCommented: false,
        giftsGiven: {},
        commonGiftsGiven: 0,
        endingsSeen: [] // "normal" (future secret endings pending design)
    };
}

export const DEFAULT_SAVE = {
    attempts: 0,
    clears: 0,
    difficulty: "normal",      // "easy" | "normal" | "hard"
    lastPlayedAt: 0,
    theaterCleared: false,
    deuxCleared: false,
    metIntro: false,
    attempt1EchoSeen: false,
    squadPrologueDone: false,
    prologueDone: false,
    storyChapter: 0,           // Channel 1: Linear Main Story chapter progression
    highestFloor: 1,
    instability: 0,            // Pilot Divergence / Software Instability (0..100)
    lastDeath: null,
    flores: 2,
    petals: 0,
    gifts: [],
    affinity: 0,
    bribeActive: false,
    petalGiftBonusActive: false,
    activeGiftBuffs: [],
    topicsRead: {},
    memoriesUnlocked: {},
    chessPuzzlesSolved: {},
    unlockedGreenhouse: false, // Unlocked with 4 Flores directly at the northeast gate (VN prompt)
    unlockedWing: false,       // Armory — Unlocked with 6 Flores directly at the southeast gate (VN prompt)
    unlockedBestiary: false,   // Museum / Bestiary — Unlocked with 5 Flores directly at the Armory south door (VN prompt)
    unlockedM3RRefugio: false, // M3R Refugio cafeteria counter — Unlocked with 6 Flores after meeting M3R & buying in bunker
    llaveAladaBought: false,   // Unique 1-of-1 Zona 3 M3R purchase that unlocks Saphyros Memory CG + Rifle!
    unlockedLounge: false,     // South Resting Lounge — NO Flowers needed! Opened remotely by Saphyniel during restoration briefing!
    unlockedWeapons: ["pulse"],// Hades II-style Armory physical weapon pedestals
    skillProgV2: true,         // Progression v2: Paso is natural (Espacio/Shift/D); Railgun unlocks from Zona 1-1 Miniboss!
    unlockedSkills: [],        // Railgun unlocks after Zona 1-1 Miniboss; others via skillParts
    skillParts: makeDefaultSkillParts(),
    refugioPower: 0,           // 0 = Dark/Unpowered (flashlight), 1 = Auxiliary power (Saphy woke), 2 = Full power (Cable installed)
    refugioRoomsSeen: makeDefaultRoomsSeen(),
    refugioQuest: makeDefaultRefugioQuest(),
    titleSecretFound: false,
    equippedWeapon: "pulse",   // Future-ready weapon registry slot ("pulse" | "shotgun" | "lance")
    equippedSkill: null,       // Auxiliary M2 skill (null until Railgun or another module is unlocked)
    seeds: 1,
    seedBag: { luna: 1, aurora: 0, eclipse: 0 },
    garden: makeEmptyGarden(),
    greenhouseTree: { xp: 0, lastClaimAttempt: -1 },
    greenhouseBlessing: null,
    favoriteEmotes: [...DEFAULT_FAVORITE_EMOTES],
    stats: makeDefaultStats(),
    seenDialogues: {},         // Hades-style consumed dialogue event ID map (id -> true)
    enemiesSeen: {},           // Bestiary 3-state discovery: seen enemies (kind -> true)
    enemiesDefeated: {},       // Bestiary 3-state discovery: defeated enemies unlocked for 1v1 duels (kind -> true)
    enemiesDefeatedCount: {},  // Bestiary defeat counters per enemy kind (kind -> integer)
    achievements: {},          // Local feats / trophies (featId -> unlock timestamp)
    activePacts: [],           // Post-victory Descent Pact IDs
    m3rTokens: 0,              // UNIDAD-M3R Gachapon tokens earned from purchases
    m3rOutfits: ["default"],   // Unlocked M3R outfits (default, barista, taquero, gala, glitch0417)
    m3rEquippedOutfit: "default",
    m3rTaqueroSeen: false,
    m3rRefugioCycle: -1,
    m3rRefugioBought: {},
    m3rCollectibles: [],
    m3rCapsulesOpened: 0,
    m3rLoyaltyClaimed: 0,
    activeRun: null,           // Persisted mid-run state for seamless Continue
    lastSafeZone: { type: "refugio", door: null, claimed: false },
    settings: {
        volume: 0.55,
        musicVolume: 0.78,
        sfxVolume: 0.88,
        voiceVolume: 0.90,
        touchMode: "auto",
        touchScale: 1,
        touchOpacity: 1,
        haptics: true,
        doubleTapDpadDash: false,
        autoAim: false,
        scaleMode: "expand",
        crtEnabled: true,
        classicVnBox: false,
        uniqueBgm: false
    },
    // Vampire Survivors-style Refund Token Pool (NOT shown in HUD currencies; ONLY spendable in Escotilla Upgrades!)
    upgradeTokens: 0,
    upgradeSpentTotal: 0,
    upgrades: {
        damage: 0,
        maxHp: 0,
        fireRate: 0,
        moveSpeed: 0,
        exploreSpeed: 0,
        skillCd: 0,
        amount: 0,
        accuracy: 0,
        homing: 0,
        projSpeed: 0,
        pierce: 0,
        armor: 0,
        startGold: 0,
        light: 0,
        nightVision: 0,
        silueta: 0,
        radar: 0
    },
    escotillaAB: {}
};

export function makeDefaultSave() {
    return structuredClone(DEFAULT_SAVE);
}

function toPlainObj(val) {
    return val && typeof val === "object" && !Array.isArray(val) ? val : {};
}

function toFiniteNum(val, fallback = 0) {
    if (val === null || val === undefined || val === "" || typeof val === "boolean") return fallback;
    const n = Number(val);
    return Number.isFinite(n) ? n : fallback;
}

function toNonNegInt(val, fallback = 0) {
    return Math.max(0, Math.floor(toFiniteNum(val, fallback)));
}

function sanitizeGardenPlot(plot) {
    const p = toPlainObj(plot);
    const stage = Math.min(3, toNonNegInt(p.stage, 0));
    const seedType = (p.seedType === "luna" || p.seedType === "aurora" || p.seedType === "eclipse")
        ? p.seedType
        : "luna";
    return {
        stage,
        seedType,
        watered: Boolean(p.watered),
        wasWatered: Boolean(p.wasWatered)
    };
}

function parseSavePayload(raw) {
    if (!raw) return makeDefaultSave();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return makeDefaultSave();
    }

    const base = makeDefaultSave();
        const defaultStats = makeDefaultStats();
        const rawStats = toPlainObj(parsed.stats);
        const mergedStats = { ...defaultStats };
        for (const [k, defVal] of Object.entries(defaultStats)) {
            if (typeof defVal === "number") {
                mergedStats[k] = toNonNegInt(rawStats[k], defVal);
            } else if (typeof defVal === "boolean") {
                mergedStats[k] = Boolean(rawStats[k]);
            }
        }
        mergedStats.giftsGiven = { ...toPlainObj(rawStats.giftsGiven) };
        mergedStats.endingsSeen = Array.isArray(rawStats.endingsSeen)
            ? rawStats.endingsSeen.filter((e) => typeof e === "string" && e.length > 0)
            : [];

        const isV2 = Boolean(parsed.skillProgV2);
        const rawUnlocked = isV2 && Array.isArray(parsed.unlockedSkills)
            ? [...new Set(parsed.unlockedSkills.filter((s) => typeof s === "string" && s.length > 0 && s !== "dash"))]
            : [];
        const unlockedSkills = rawUnlocked;
        const rawEquippedSkill = isV2 && typeof parsed.equippedSkill === "string" && parsed.equippedSkill !== "dash"
            ? parsed.equippedSkill
            : null;
        const equippedSkill = (rawEquippedSkill && unlockedSkills.includes(rawEquippedSkill))
            ? rawEquippedSkill
            : (unlockedSkills.includes("railgun") ? "railgun" : (unlockedSkills[0] || null));

        const defaultParts = makeDefaultSkillParts();
        const rawParts = isV2 ? toPlainObj(parsed.skillParts) : {};
        const mergedSkillParts = {};
        for (const k of Object.keys(defaultParts)) {
            mergedSkillParts[k] = toNonNegInt(rawParts[k], 0);
        }

        const rawUpgrades = toPlainObj(parsed.upgrades);
        const mergedUpgrades = {};
        for (const k of Object.keys(base.upgrades)) {
            mergedUpgrades[k] = toNonNegInt(rawUpgrades[k], 0);
        }

        // Backfill upgradeSpentTotal for any legacy save that already bought upgrades before Fichas existed!
        const parsedSpent = parsed.upgradeSpentTotal;
        let upgradeSpentTotal = (typeof parsedSpent === "number" && Number.isFinite(parsedSpent)) ? parsedSpent : null;
        if (upgradeSpentTotal === null) {
            const legacyBase = { maxHp: 5, fireRate: 6, moveSpeed: 5, startGold: 4 };
            let sum = 0;
            for (const [k, baseCost] of Object.entries(legacyBase)) {
                const lv = Math.min(20, mergedUpgrades[k] || 0);
                for (let i = 0; i < lv; i++) sum += baseCost + i * 3;
            }
            upgradeSpentTotal = sum;
        }

        const rawWeapons = Array.isArray(parsed.unlockedWeapons)
            ? [...new Set(parsed.unlockedWeapons.filter((w) => typeof w === "string" && w.trim().length > 0))]
            : [];
        const unlockedWeapons = rawWeapons.length ? rawWeapons : ["pulse"];
        const equippedWeapon = (typeof parsed.equippedWeapon === "string" && parsed.equippedWeapon.trim().length > 0)
            ? parsed.equippedWeapon
            : "pulse";

        const rawSeedBag = parsed.seedBag && typeof parsed.seedBag === "object" && !Array.isArray(parsed.seedBag)
            ? parsed.seedBag
            : null;
        const fallbackSeeds = parsed.seeds === undefined ? base.seeds : toNonNegInt(parsed.seeds, 0);
        const seedBag = rawSeedBag
            ? {
                luna: toNonNegInt(rawSeedBag.luna, 0),
                aurora: toNonNegInt(rawSeedBag.aurora, 0),
                eclipse: toNonNegInt(rawSeedBag.eclipse, 0)
            }
            : { luna: fallbackSeeds, aurora: 0, eclipse: 0 };
        const totalBagSeeds = seedBag.luna + seedBag.aurora + seedBag.eclipse;
        const parsedSeeds = toFiniteNum(parsed.seeds, -1);
        const seeds = parsed.seeds === undefined
            ? (rawSeedBag ? totalBagSeeds : base.seeds)
            : (parsedSeeds >= 0 ? Math.floor(parsedSeeds) : totalBagSeeds);

        const rawSettings = toPlainObj(parsed.settings);
        const validTouchModes = new Set(["auto", "on", "off"]);
        const validScaleModes = new Set(["expand", "classic", "frame"]);
        const settings = {
            volume: Math.max(0, Math.min(1, toFiniteNum(rawSettings.volume, base.settings.volume))),
            musicVolume: Math.max(0, Math.min(1, toFiniteNum(rawSettings.musicVolume, base.settings.musicVolume))),
            sfxVolume: Math.max(0, Math.min(1, toFiniteNum(rawSettings.sfxVolume, base.settings.sfxVolume))),
            voiceVolume: Math.max(0, Math.min(1, toFiniteNum(rawSettings.voiceVolume, base.settings.voiceVolume))),
            touchMode: validTouchModes.has(rawSettings.touchMode) ? rawSettings.touchMode : base.settings.touchMode,
            touchScale: clampTouchScale(rawSettings.touchScale, base.settings.touchScale),
            touchOpacity: clampTouchOpacity(rawSettings.touchOpacity, base.settings.touchOpacity),
            haptics: rawSettings.haptics === undefined ? base.settings.haptics : Boolean(rawSettings.haptics),
            doubleTapDpadDash: Boolean(rawSettings.doubleTapDpadDash),
            autoAim: Boolean(rawSettings.autoAim),
            scaleMode: validScaleModes.has(rawSettings.scaleMode) ? rawSettings.scaleMode : base.settings.scaleMode,
            crtEnabled: rawSettings.crtEnabled === undefined ? base.settings.crtEnabled : Boolean(rawSettings.crtEnabled),
            classicVnBox: Boolean(rawSettings.classicVnBox),
            uniqueBgm: Boolean(rawSettings.uniqueBgm)
        };

        const rawRoomsSeen = toPlainObj(parsed.refugioRoomsSeen);
        const refugioRoomsSeen = {};
        for (const [k, defVal] of Object.entries(makeDefaultRoomsSeen())) {
            refugioRoomsSeen[k] = rawRoomsSeen[k] === undefined ? defVal : Boolean(rawRoomsSeen[k]);
        }

        const rawQuest = toPlainObj(parsed.refugioQuest);
        const defaultQuest = makeDefaultRefugioQuest();
        const refugioQuest = { ...defaultQuest };
        for (const [k, defVal] of Object.entries(defaultQuest)) {
            if (typeof defVal === "number") refugioQuest[k] = toNonNegInt(rawQuest[k], defVal);
            else refugioQuest[k] = Boolean(rawQuest[k]);
        }

        const rawLastSafe = isV2 ? toPlainObj(parsed.lastSafeZone) : {};
        const lastSafeZone = {
            type: typeof rawLastSafe.type === "string" && rawLastSafe.type ? rawLastSafe.type : "refugio",
            door: (rawLastSafe.door && typeof rawLastSafe.door === "object" && !Array.isArray(rawLastSafe.door))
                ? { ...rawLastSafe.door }
                : null,
            claimed: Boolean(rawLastSafe.claimed)
        };

        const rawActiveRun = isV2 && parsed.activeRun && typeof parsed.activeRun === "object" && !Array.isArray(parsed.activeRun)
            ? parsed.activeRun
            : null;

        const rawLastDeath = (parsed.lastDeath && typeof parsed.lastDeath === "object" && !Array.isArray(parsed.lastDeath))
            ? { ...parsed.lastDeath }
            : null;

        const rawSeen = toPlainObj(parsed.enemiesSeen);
        const enemiesSeen = {};
        for (const [k, v] of Object.entries(rawSeen)) {
            if (k && v) enemiesSeen[k] = true;
        }
        const rawDefeatedCount = toPlainObj(parsed.enemiesDefeatedCount);
        const enemiesDefeatedCount = {};
        for (const [k, v] of Object.entries(rawDefeatedCount)) {
            const cnt = toNonNegInt(v, 0);
            if (k && cnt > 0) enemiesDefeatedCount[k] = cnt;
        }
        const rawDefeated = toPlainObj(parsed.enemiesDefeated);
        const enemiesDefeated = {};
        for (const [k, v] of Object.entries(rawDefeated)) {
            if (k && v) {
                enemiesDefeated[k] = true;
                enemiesSeen[k] = true;
                if (!enemiesDefeatedCount[k]) enemiesDefeatedCount[k] = 1;
            }
        }
        for (const [k, cnt] of Object.entries(enemiesDefeatedCount)) {
            if (cnt > 0) {
                enemiesDefeated[k] = true;
                enemiesSeen[k] = true;
            }
        }

        const rawAchievements = toPlainObj(parsed.achievements);
        const achievements = {};
        for (const feat of ACHIEVEMENTS_REGISTRY) {
            if (!Object.prototype.hasOwnProperty.call(rawAchievements, feat.id)) continue;
            const val = rawAchievements[feat.id];
            if (val === true || (typeof val === "number" && Number.isFinite(val) && val > 0)) {
                achievements[feat.id] = val;
            }
        }

        return {
            ...base,
            ...parsed,
            attempts: toNonNegInt(parsed.attempts, 0),
            clears: toNonNegInt(parsed.clears, 0),
            difficulty: sanitizeDifficulty(parsed.difficulty),
            lastPlayedAt: toNonNegInt(parsed.lastPlayedAt, 0),
            theaterCleared: Boolean(parsed.theaterCleared),
            deuxCleared: Boolean(parsed.deuxCleared),
            lastDeath: rawLastDeath,
            metIntro: Boolean(parsed.metIntro),
            attempt1EchoSeen: Boolean(parsed.attempt1EchoSeen),
            squadPrologueDone: Boolean(parsed.squadPrologueDone),
            prologueDone: Boolean(parsed.prologueDone),
            storyChapter: toNonNegInt(parsed.storyChapter, 0),
            highestFloor: Math.max(1, toNonNegInt(parsed.highestFloor, 1)),
            instability: Math.max(0, Math.min(100, toFiniteNum(parsed.instability, 0))),
            flores: parsed.flores === undefined ? base.flores : toNonNegInt(parsed.flores, 0),
            petals: toNonNegInt(parsed.petals, 0),
            affinity: toNonNegInt(parsed.affinity, 0),
            bribeActive: Boolean(parsed.bribeActive),
            petalGiftBonusActive: Boolean(parsed.petalGiftBonusActive),
            activeGiftBuffs: Array.isArray(parsed.activeGiftBuffs)
                ? [...new Set(parsed.activeGiftBuffs.filter((id) => typeof id === "string" && id.length > 0))].slice(0, 3)
                : [],
            topicsRead: { ...toPlainObj(parsed.topicsRead) },
            memoriesUnlocked: { ...toPlainObj(parsed.memoriesUnlocked) },
            chessPuzzlesSolved: { ...toPlainObj(parsed.chessPuzzlesSolved) },
            unlockedGreenhouse: Boolean(parsed.unlockedGreenhouse),
            unlockedWing: Boolean(parsed.unlockedWing),
            unlockedBestiary: Boolean(parsed.unlockedBestiary),
            unlockedM3RRefugio: Boolean(parsed.unlockedM3RRefugio),
            unlockedLounge: Boolean(parsed.unlockedLounge || refugioQuest.micFound || refugioQuest.micInstalled || refugioQuest.locatorGiven),
            skillProgV2: true,
            unlockedSkills,
            equippedSkill,
            equippedWeapon,
            skillParts: mergedSkillParts,
            refugioPower: toNonNegInt(parsed.refugioPower, 0),
            activeRun: rawActiveRun,
            lastSafeZone,
            stats: mergedStats,
            refugioRoomsSeen,
            refugioQuest,
            seenDialogues: { ...toPlainObj(parsed.seenDialogues) },
            enemiesSeen,
            enemiesDefeated,
            enemiesDefeatedCount,
            achievements,
            activePacts: sanitizeActivePacts(parsed.activePacts),
            m3rTokens: toNonNegInt(parsed.m3rTokens, 0),
            m3rOutfits: (() => {
                const allowed = new Set(["default", "barista", "taquero", "gala", "glitch0417"]);
                const list = Array.isArray(parsed.m3rOutfits)
                    ? [...new Set(parsed.m3rOutfits.filter((o) => typeof o === "string" && allowed.has(o)))]
                    : [];
                return list.includes("default") ? list : ["default", ...list];
            })(),
            m3rEquippedOutfit: typeof parsed.m3rEquippedOutfit === "string" ? parsed.m3rEquippedOutfit : "default",
            m3rTaqueroSeen: Boolean(parsed.m3rTaqueroSeen),
            m3rRefugioCycle: parsed.m3rRefugioCycle === undefined ? -1 : Math.floor(toFiniteNum(parsed.m3rRefugioCycle, -1)),
            m3rRefugioBought: { ...toPlainObj(parsed.m3rRefugioBought) },
            m3rCollectibles: Array.isArray(parsed.m3rCollectibles)
                ? [...new Set(parsed.m3rCollectibles.filter((c) => typeof c === "string" && c.length > 0))]
                : [],
            m3rCapsulesOpened: toNonNegInt(parsed.m3rCapsulesOpened, 0),
            m3rLoyaltyClaimed: toNonNegInt(parsed.m3rLoyaltyClaimed, 0),
            llaveAladaBought: Boolean(parsed.llaveAladaBought),
            moduloInterceptorBought: Boolean(parsed.moduloInterceptorBought),
            settings,
            upgradeTokens: toNonNegInt(parsed.upgradeTokens, 0),
            upgradeSpentTotal: toNonNegInt(upgradeSpentTotal, 0),
            upgrades: mergedUpgrades,
            escotillaAB: toPlainObj(parsed.escotillaAB),
            gifts: Array.isArray(parsed.gifts) ? parsed.gifts.filter((g) => g !== null && g !== undefined) : [],
            unlockedWeapons,
            seeds,
            seedBag,
            garden: Array.isArray(parsed.garden) && parsed.garden.length === 6
                ? parsed.garden.map(sanitizeGardenPlot)
                : makeEmptyGarden(),
            greenhouseTree: (() => {
                const rawTree = toPlainObj(parsed.greenhouseTree);
                return {
                    xp: toNonNegInt(rawTree.xp, 0),
                    lastClaimAttempt: rawTree.lastClaimAttempt === undefined ? -1 : Math.floor(toFiniteNum(rawTree.lastClaimAttempt, -1))
                };
            })(),
            greenhouseBlessing: (parsed.greenhouseBlessing === "aurora" || parsed.greenhouseBlessing === "eclipse")
                ? parsed.greenhouseBlessing
                : null,
            favoriteEmotes: sanitizeFavoriteEmotes(parsed.favoriteEmotes)
        };
}

export function loadSave(slotIdx = null) {
    const idx = slotIdx === null || slotIdx === undefined ? getActiveSlot() : clampSlotIndex(slotIdx);
    try {
        const raw = localStorage.getItem(getSlotStorageKey(idx));
        const loaded = parseSavePayload(raw);
        ensureEscotillaState(loaded);
        if (!raw) {
            const meta = loadMeta();
            if (meta.settings) loaded.settings = { ...loaded.settings, ...meta.settings };
            if (meta.titleSecretFound) loaded.titleSecretFound = true;
        }
        return loaded;
    } catch {
        return makeDefaultSave();
    }
}

export function hasExistingSave(save) {
    return Boolean(save && (save.metIntro || save.squadPrologueDone || save.attempts > 0 || save.clears > 0 || save.affinity > 0));
}

export function resetSaveData(keepSettings = null, slotIdx = null, difficulty = "normal") {
    const idx = slotIdx === null || slotIdx === undefined ? getActiveSlot() : clampSlotIndex(slotIdx);
    const fresh = makeDefaultSave();
    fresh.difficulty = sanitizeDifficulty(difficulty);
    if (keepSettings && typeof keepSettings === "object" && !Array.isArray(keepSettings)) {
        fresh.settings = { ...fresh.settings, ...keepSettings };
    }
    persistSave(fresh, idx);
    return fresh;
}

export function persistSave(state, slotIdx = null) {
    const idx = slotIdx === null || slotIdx === undefined ? getActiveSlot() : clampSlotIndex(slotIdx);
    try {
        if (state && typeof state === "object") {
            state.difficulty = sanitizeDifficulty(state.difficulty);
            state.lastPlayedAt = Date.now();
        }
        localStorage.setItem(getSlotStorageKey(idx), JSON.stringify(state));
        if (state?.settings || state?.titleSecretFound) {
            const meta = loadMeta();
            if (state.settings && typeof state.settings === "object") {
                meta.settings = { ...state.settings };
            }
            if (state.titleSecretFound) meta.titleSecretFound = true;
            saveMeta(meta);
        }
    } catch {}
}

export function deleteSaveSlot(slotIdx) {
    const idx = clampSlotIndex(slotIdx);
    try {
        localStorage.removeItem(getSlotStorageKey(idx));
        return true;
    } catch {
        return false;
    }
}

export function duplicateSaveSlot(fromIdx, toIdx) {
    const src = clampSlotIndex(fromIdx);
    const dst = clampSlotIndex(toIdx);
    if (src === dst) return null;
    try {
        const raw = localStorage.getItem(getSlotStorageKey(src));
        if (!raw) return null;
        const parsed = parseSavePayload(raw);
        parsed.lastPlayedAt = Date.now();
        localStorage.setItem(getSlotStorageKey(dst), JSON.stringify(parsed));
        return parsed;
    } catch {
        return null;
    }
}

export function exportSaveSlotJson(slotIdx = null) {
    const idx = slotIdx === null || slotIdx === undefined ? getActiveSlot() : clampSlotIndex(slotIdx);
    const data = loadSave(idx);
    return JSON.stringify({
        format: "aphyn_lies_slot_export",
        version: 1,
        slotIndex: idx,
        exportedAt: Date.now(),
        data
    }, null, 2);
}

export function importSaveSlotJson(slotIdx, rawJson) {
    const idx = clampSlotIndex(slotIdx);
    try {
        const wrapper = JSON.parse(String(rawJson || ""));
        if (!wrapper || typeof wrapper !== "object" || Array.isArray(wrapper)) {
            return { ok: false, error: "Formato JSON inválido." };
        }
        const payload = (wrapper.format === "aphyn_lies_slot_export" && wrapper.data && typeof wrapper.data === "object")
            ? wrapper.data
            : wrapper;
        const sanitized = parseSavePayload(JSON.stringify(payload));
        sanitized.lastPlayedAt = Date.now();
        localStorage.setItem(getSlotStorageKey(idx), JSON.stringify(sanitized));
        if (sanitized.prologueDone || sanitized.metIntro) {
            markPrologueCompletedGlobally();
        }
        return { ok: true, save: sanitized, slotIndex: idx };
    } catch {
        return { ok: false, error: "No se pudo leer el archivo JSON." };
    }
}

export function getSlotLocationLabel(save) {
    if (!save || !hasExistingSave(save)) return "SIN REGISTRO";
    const inVaultOnly = Boolean(save.squadPrologueDone && !save.prologueDone && !save.metIntro);
    if (inVaultOnly) return "ALMACÉN 00-B";
    const midRun = Boolean(save.activeRun);
    const d = save.lastSafeZone?.door;
    if (midRun && save.lastSafeZone?.type === "dungeon_level" && d) {
        return d.isBoss ? `ZONA ${d.zone || 1} · JEFE` : `ZONA ${d.zone || 1} · NIVEL ${d.level || 1}`;
    }
    if (midRun && save.lastSafeZone?.type === "pasillo" && d) {
        return `ZONA ${d.nextFloor || 1} · DESCANSO`;
    }
    return "REFUGIO LUNAR";
}

export function getSlotSummary(slotIdx) {
    const idx = clampSlotIndex(slotIdx);
    let raw = null;
    try { raw = localStorage.getItem(getSlotStorageKey(idx)); } catch {}
    const save = raw ? (() => { try { return parseSavePayload(raw); } catch { return makeDefaultSave(); } })() : makeDefaultSave();
    const occupied = Boolean(raw) && hasExistingSave(save);
    const diff = getDifficultySpec(save.difficulty);
    const bestiaryDefeated = Object.values(save.enemiesDefeated || {}).filter(Boolean).length;
    return {
        index: idx,
        code: SAVE_SLOT_LABELS[idx],
        label: getSlotLabel(idx),
        isLab: idx === 3,
        occupied,
        difficulty: diff.id,
        difficultyLabel: diff.label,
        difficultyAccent: diff.accent,
        location: getSlotLocationLabel(save),
        attempts: save.attempts || 0,
        clears: save.clears || 0,
        flores: save.flores || 0,
        highestFloor: save.highestFloor || 1,
        bestiaryDefeated,
        totalKills: save.stats?.totalKills || 0,
        lastPlayedAt: save.lastPlayedAt || 0,
        inRun: occupied && Boolean(save.activeRun),
        theaterCleared: Boolean(save.theaterCleared),
        deuxCleared: Boolean(save.deuxCleared)
    };
}

export function listSaveSlots() {
    const active = getActiveSlot();
    return Array.from({ length: SAVE_SLOT_COUNT }, (_, idx) => ({
        ...getSlotSummary(idx),
        isActive: idx === active
    }));
}
