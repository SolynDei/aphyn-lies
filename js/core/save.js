// Persistent Save State, Run Checkpoints & Hades-style Consumed Dialogue Dictionary

const SAVE_KEY = "aphyn_lies_save_v1";

export function makeEmptyGarden() {
    return Array.from({ length: 6 }, () => ({ stage: 0, watered: false, wasWatered: false }));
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
        endingsSeen: [] // "normal" | "destroy" | "save"
    };
}

export const DEFAULT_SAVE = {
    attempts: 0,
    clears: 0,
    metIntro: false,
    lastDeath: null,
    flores: 2,
    gifts: [],
    affinity: 0,
    bribeActive: false,
    unlockedWing: false,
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
        return {
            ...structuredClone(DEFAULT_SAVE),
            ...parsed,
            stats: mergedStats,
            seenDialogues: { ...(parsed.seenDialogues || {}) },
            settings: { ...DEFAULT_SAVE.settings, ...(parsed.settings || {}) },
            upgrades: { ...DEFAULT_SAVE.upgrades, ...(parsed.upgrades || {}) },
            gifts: Array.isArray(parsed.gifts) ? parsed.gifts : [],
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
