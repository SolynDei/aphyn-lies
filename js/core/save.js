// Persistent Save State, Run Checkpoints & Hades-style Consumed Dialogue Dictionary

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
    metIntro: false,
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
    skillProgV2: true,         // Progression v2: Start with NO Railgun; unlock advancing & via Zone-specific parts!
    unlockedSkills: [],        // Empty at start! Railgun unlocks after Zona 1-1 Miniboss; others via skillParts
    skillParts: makeDefaultSkillParts(),
    refugioPower: 0,           // 0 = Dark/Unpowered (flashlight), 1 = Auxiliary power (Saphy woke), 2 = Full power (Cable installed)
    refugioRoomsSeen: makeDefaultRoomsSeen(),
    refugioQuest: makeDefaultRefugioQuest(),
    titleSecretFound: false,
    equippedWeapon: "pulse",   // Future-ready weapon registry slot ("pulse" | "shotgun" | "lance")
    equippedSkill: null,       // Starts empty (null) until first skill is unlocked!
    seeds: 1,
    seedBag: { luna: 1, aurora: 0, eclipse: 0 },
    garden: makeEmptyGarden(),
    stats: makeDefaultStats(),
    seenDialogues: {},         // Hades-style consumed dialogue event ID map (id -> true)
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

export function loadSave() {
    try {
        const raw = localStorage.getItem(SAVE_KEY);
        if (!raw) return structuredClone(DEFAULT_SAVE);
        const parsed = JSON.parse(raw);
        const mergedStats = { ...makeDefaultStats(), ...(parsed.stats || {}) };
        mergedStats.synergiesForged = Math.max(0, Number(mergedStats.synergiesForged) || 0);
        mergedStats.rareHarvests = Math.max(0, Number(mergedStats.rareHarvests) || 0);
        if (!Array.isArray(mergedStats.endingsSeen)) mergedStats.endingsSeen = [];
        if (!mergedStats.giftsGiven || typeof mergedStats.giftsGiven !== "object") mergedStats.giftsGiven = {};
        const isV2 = Boolean(parsed.skillProgV2);
        const unlockedSkills = isV2 && Array.isArray(parsed.unlockedSkills) ? parsed.unlockedSkills : [];
        const rawEquippedSkill = isV2 ? (parsed.equippedSkill ?? null) : null;
        const equippedSkill = (rawEquippedSkill && unlockedSkills.includes(rawEquippedSkill))
            ? rawEquippedSkill
            : (unlockedSkills[0] || null);
        const mergedUpgrades = { ...DEFAULT_SAVE.upgrades, ...(parsed.upgrades || {}) };
        // Backfill upgradeSpentTotal for any legacy save that already bought upgrades before Fichas existed!
        let upgradeSpentTotal = typeof parsed.upgradeSpentTotal === "number" ? parsed.upgradeSpentTotal : null;
        if (upgradeSpentTotal === null) {
            const legacyBase = { maxHp: 5, fireRate: 6, moveSpeed: 5, startGold: 4 };
            let sum = 0;
            for (const [k, base] of Object.entries(legacyBase)) {
                const lv = mergedUpgrades[k] || 0;
                for (let i = 0; i < lv; i++) sum += base + i * 3;
            }
            upgradeSpentTotal = sum;
        }
        return {
            ...structuredClone(DEFAULT_SAVE),
            ...parsed,
            skillProgV2: true,
            unlockedSkills,
            equippedSkill,
            skillParts: { ...makeDefaultSkillParts(), ...(isV2 ? (parsed.skillParts || {}) : {}) },
            activeRun: isV2 ? (parsed.activeRun || null) : null,
            lastSafeZone: isV2 ? (parsed.lastSafeZone || { type: "refugio", door: null, claimed: false }) : { type: "refugio", door: null, claimed: false },
            stats: mergedStats,
            unlockedLounge: Boolean(parsed.unlockedLounge || parsed.refugioQuest?.micFound || parsed.refugioQuest?.micInstalled || parsed.refugioQuest?.locatorGiven),
            refugioRoomsSeen: { ...makeDefaultRoomsSeen(), ...(parsed.refugioRoomsSeen || {}) },
            refugioQuest: { ...makeDefaultRefugioQuest(), ...(parsed.refugioQuest || {}) },
            seenDialogues: { ...(parsed.seenDialogues || {}) },
            settings: { ...DEFAULT_SAVE.settings, ...(parsed.settings || {}) },
            upgradeTokens: Math.max(0, Number(parsed.upgradeTokens) || 0),
            upgradeSpentTotal: Math.max(0, upgradeSpentTotal),
            upgrades: mergedUpgrades,
            gifts: Array.isArray(parsed.gifts) ? parsed.gifts : [],
            unlockedWeapons: Array.isArray(parsed.unlockedWeapons) && parsed.unlockedWeapons.length ? parsed.unlockedWeapons : ["pulse"],
            seedBag: parsed.seedBag && typeof parsed.seedBag === "object"
                ? { luna: Number(parsed.seedBag.luna) || 0, aurora: Number(parsed.seedBag.aurora) || 0, eclipse: Number(parsed.seedBag.eclipse) || 0 }
                : { luna: Math.max(0, Number(parsed.seeds) || 0), aurora: 0, eclipse: 0 },
            garden: Array.isArray(parsed.garden) && parsed.garden.length === 6
                ? parsed.garden.map((p) => ({ stage: 0, seedType: "luna", watered: false, wasWatered: false, ...(p || {}) }))
                : makeEmptyGarden()
        };
    } catch {
        return structuredClone(DEFAULT_SAVE);
    }
}

export function hasExistingSave(save) {
    return Boolean(save && (save.metIntro || save.attempts > 0 || save.clears > 0 || save.affinity > 0));
}

export function resetSaveData(keepSettings = null) {
    const fresh = structuredClone(DEFAULT_SAVE);
    if (keepSettings) fresh.settings = { ...fresh.settings, ...keepSettings };
    persistSave(fresh);
    return fresh;
}

export function persistSave(state) {
    try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch {}
}
