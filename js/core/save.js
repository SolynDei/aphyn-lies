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
    return Array.from({ length: 6 }, () => ({ stage: 0, watered: false, wasWatered: false }));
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
        lampsBroken: 0,
        barrelsExploded: 0,
        flowersGiven: 0,
        shopBuys: 0,
        minigamesCleared: 0,
        secretsBroken: 0,
        loreFound: 0,
        sealLoreStage: 0,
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
    unlockedWeapons: ["pulse"],// Hades II-style Armory physical weapon pedestals
    refugioPower: 0,           // 0 = Dark/Unpowered (flashlight), 1 = Auxiliary power (Saphy woke), 2 = Full power (Cable installed)
    refugioRoomsSeen: makeDefaultRoomsSeen(),
    refugioQuest: makeDefaultRefugioQuest(),
    titleSecretFound: false,
    equippedWeapon: "pulse",   // Future-ready weapon registry slot ("pulse" | "shotgun" | "lance")
    equippedSkill: "railgun",  // 1-slot Right-Click ability ("railgun" | "shield" | future skills)
    seeds: 1,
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
    upgrades: {
        maxHp: 0,
        fireRate: 0,
        moveSpeed: 0,
        startGold: 0
    }
};

export function loadSave() {
    try {
        const raw = localStorage.getItem(SAVE_KEY);
        if (!raw) return structuredClone(DEFAULT_SAVE);
        const parsed = JSON.parse(raw);
        const mergedStats = { ...makeDefaultStats(), ...(parsed.stats || {}) };
        if (!Array.isArray(mergedStats.endingsSeen)) mergedStats.endingsSeen = [];
        if (!mergedStats.giftsGiven || typeof mergedStats.giftsGiven !== "object") mergedStats.giftsGiven = {};
        return {
            ...structuredClone(DEFAULT_SAVE),
            ...parsed,
            stats: mergedStats,
            refugioRoomsSeen: { ...makeDefaultRoomsSeen(), ...(parsed.refugioRoomsSeen || {}) },
            refugioQuest: { ...makeDefaultRefugioQuest(), ...(parsed.refugioQuest || {}) },
            seenDialogues: { ...(parsed.seenDialogues || {}) },
            settings: { ...DEFAULT_SAVE.settings, ...(parsed.settings || {}) },
            upgrades: { ...DEFAULT_SAVE.upgrades, ...(parsed.upgrades || {}) },
            gifts: Array.isArray(parsed.gifts) ? parsed.gifts : [],
            unlockedWeapons: Array.isArray(parsed.unlockedWeapons) && parsed.unlockedWeapons.length ? parsed.unlockedWeapons : ["pulse"],
            garden: Array.isArray(parsed.garden) && parsed.garden.length === 6 ? parsed.garden : makeEmptyGarden()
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
