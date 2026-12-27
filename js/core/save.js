// Persistent Save State, Run Checkpoints & Hades-style Consumed Dialogue Dictionary

import { sanitizeActivePacts } from "../data/pacts.js";
import { ACHIEVEMENTS_REGISTRY } from "../data/achievements.js";

const SAVE_KEY = "aphyn_lies_save_v1";
const PROLOGUE_FLAG_KEY = "aphyn_lies_prologue_cleared_v1";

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
        lampsBroken: 0,
        barrelsExploded: 0,
        flowersGiven: 0,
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
        saphyCameraEgg: false,
        lampsCommented: false,
        titleEggCommented: false,
        cameraEggCommented: false,
        secretWallCommented: false,
        giftsGiven: {},
        endingsSeen: [] // "normal" (future secret endings pending design)
    };
}

export const DEFAULT_SAVE = {
    attempts: 0,
    clears: 0,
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
    gifts: [],
    affinity: 0,
    bribeActive: false,
    unlockedGreenhouse: false, // Unlocked ONLY with Flowers (4 Flores) via Flower Chute!
    unlockedWing: false,       // Armory — Unlocked ONLY with Flowers (6 Flores) via Flower Chute!
    unlockedLounge: false,     // South Resting Lounge — NO Flowers needed! Opened remotely by Saphyniel during restoration briefing!
    unlockedWeapons: ["pulse"],// Hades II-style Armory physical weapon pedestals
    skillProgV2: true,         // Progression v2: Start with Dash primary skill; Railgun unlocks from Zona 1-1 Miniboss!
    unlockedSkills: ["dash"],  // Dash unlocked from start; Railgun unlocks after Zona 1-1 Miniboss; others via skillParts
    skillParts: makeDefaultSkillParts(),
    refugioPower: 0,           // 0 = Dark/Unpowered (flashlight), 1 = Auxiliary power (Saphy woke), 2 = Full power (Cable installed)
    refugioRoomsSeen: makeDefaultRoomsSeen(),
    refugioQuest: makeDefaultRefugioQuest(),
    titleSecretFound: false,
    equippedWeapon: "pulse",   // Future-ready weapon registry slot ("pulse" | "shotgun" | "lance")
    equippedSkill: "dash",     // Primary starter skill!
    seeds: 1,
    seedBag: { luna: 1, aurora: 0, eclipse: 0 },
    garden: makeEmptyGarden(),
    stats: makeDefaultStats(),
    seenDialogues: {},         // Hades-style consumed dialogue event ID map (id -> true)
    enemiesSeen: {},           // Bestiary 3-state discovery: seen enemies (kind -> true)
    enemiesDefeated: {},       // Bestiary 3-state discovery: defeated enemies unlocked for 1v1 duels (kind -> true)
    enemiesDefeatedCount: {},  // Bestiary defeat counters per enemy kind (kind -> integer)
    achievements: {},          // Local feats / trophies (featId -> unlock timestamp)
    activePacts: [],           // Post-victory Descent Pact IDs
    activeRun: null,           // Persisted mid-run state for seamless Continue
    lastSafeZone: { type: "refugio", door: null, claimed: false },
    settings: {
        volume: 0.55,
        touchMode: "auto",
        crtEnabled: true,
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
        radar: 0
    }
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

export function loadSave() {
    try {
        const raw = localStorage.getItem(SAVE_KEY);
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
            ? [...new Set(parsed.unlockedSkills.filter((s) => typeof s === "string" && s.length > 0))]
            : [];
        const unlockedSkills = rawUnlocked.includes("dash") ? rawUnlocked : ["dash", ...rawUnlocked];
        const rawEquippedSkill = isV2 && typeof parsed.equippedSkill === "string" ? parsed.equippedSkill : null;
        const equippedSkill = (rawEquippedSkill && unlockedSkills.includes(rawEquippedSkill))
            ? rawEquippedSkill
            : (unlockedSkills[0] || "dash");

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
        const settings = {
            volume: Math.max(0, Math.min(1, toFiniteNum(rawSettings.volume, base.settings.volume))),
            touchMode: validTouchModes.has(rawSettings.touchMode) ? rawSettings.touchMode : base.settings.touchMode,
            crtEnabled: rawSettings.crtEnabled === undefined ? base.settings.crtEnabled : Boolean(rawSettings.crtEnabled),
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
            affinity: toNonNegInt(parsed.affinity, 0),
            bribeActive: Boolean(parsed.bribeActive),
            unlockedGreenhouse: Boolean(parsed.unlockedGreenhouse),
            unlockedWing: Boolean(parsed.unlockedWing),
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
            settings,
            upgradeTokens: toNonNegInt(parsed.upgradeTokens, 0),
            upgradeSpentTotal: toNonNegInt(upgradeSpentTotal, 0),
            upgrades: mergedUpgrades,
            gifts: Array.isArray(parsed.gifts) ? parsed.gifts.filter((g) => g !== null && g !== undefined) : [],
            unlockedWeapons,
            seeds,
            seedBag,
            garden: Array.isArray(parsed.garden) && parsed.garden.length === 6
                ? parsed.garden.map(sanitizeGardenPlot)
                : makeEmptyGarden()
        };
    } catch {
        return makeDefaultSave();
    }
}

export function hasExistingSave(save) {
    return Boolean(save && (save.metIntro || save.squadPrologueDone || save.attempts > 0 || save.clears > 0 || save.affinity > 0));
}

export function resetSaveData(keepSettings = null) {
    const fresh = makeDefaultSave();
    if (keepSettings && typeof keepSettings === "object" && !Array.isArray(keepSettings)) {
        fresh.settings = { ...fresh.settings, ...keepSettings };
    }
    persistSave(fresh);
    return fresh;
}

export function persistSave(state) {
    try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch {}
}
