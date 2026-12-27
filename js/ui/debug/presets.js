// Debug Console 2.0 — 1-Click Save Snapshots, Complete Flag Reset & Live Flag Inspector
// 100% DOM-free & headless-testable.

import { makeDefaultSave, addInstability } from "../../core/save.js";
import { SKILLS_REGISTRY } from "../../data/catalog.js";

export function resetAllStoryFlags(save) {
    if (!save) return save;
    save.seenDialogues = {};
    save.metIntro = false;
    save.squadPrologueDone = false;
    save.prologueDone = false;
    save.attempt1EchoSeen = false;
    save.unlockedLounge = false;
    save.unlockedGreenhouse = false;
    save.unlockedWing = false;
    save.refugioPower = 0;
    save.refugioRoomsSeen = { central: true, monitoring: false, lounge: false, greenhouse: false, armory: false };
    save.refugioQuest = { cableFound: false, cableInstalled: false, ledParts: 0, tvRepaired: false, micFound: false, micInstalled: false, locatorGiven: false };
    save.storyChapter = 0;
    save.affinity = 0;
    save.instability = 0;
    save.attempts = 0;
    save.highestFloor = 1;
    save.theaterCleared = false;
    save.deuxCleared = false;
    save.justDefeatedDeux = false;
    save.titleSecretFound = false;
    save.lastDeath = null;
    if (!save.stats) save.stats = {};
    save.stats.sealLoreStage = 0;
    save.stats.flowerSecretSeen = false;
    save.stats.titleEggCommented = false;
    save.stats.cameraEggCommented = false;
    save.stats.lampsCommented = false;
    save.stats.secretWallCommented = false;
    save.stats.giftsGiven = {};
    save.stats.loreFound = 0;
    save.stats.secretsBroken = 0;
    save.stats.realityBlackBoxesRead = [];
    save.stats.deuxRelicSeen = false;
    save.stats.endingsSeen = [];
    save.enemiesDefeated = {};
    save.enemiesDefeatedCount = {};
    return save;
}

export function applyFullTrueRouteFlags(save) {
    if (!save) return save;
    save.metIntro = true;
    save.prologueDone = true;
    save.unlockedLounge = true;
    save.unlockedGreenhouse = true;
    save.unlockedWing = true;
    save.refugioPower = 2;
    save.refugioQuest = { cableFound: true, cableInstalled: true, ledParts: 3, tvRepaired: true, micFound: true, micInstalled: true, locatorGiven: true };
    save.affinity = Math.max(save.affinity || 0, 5);
    save.instability = Math.max(save.instability || 0, 75);
    save.titleSecretFound = true;
    save.theaterCleared = true;
    save.deuxCleared = true;
    if (!save.stats) save.stats = {};
    save.stats.loreFound = Math.max(save.stats.loreFound || 0, 3);
    save.stats.secretsBroken = Math.max(save.stats.secretsBroken || 0, 2);
    save.stats.flowerSecretSeen = true;
    save.stats.deuxRelicSeen = true;
    save.stats.sealLoreStage = 3;
    if (!save.stats.giftsGiven) save.stats.giftsGiven = {};
    save.stats.giftsGiven.lentes_lab = true;
    save.stats.giftsGiven.reloj_roto = true;
    if (!Array.isArray(save.stats.realityBlackBoxesRead)) save.stats.realityBlackBoxesRead = [];
    if (!save.stats.realityBlackBoxesRead.length) save.stats.realityBlackBoxesRead.push("0019", "0248");
    return save;
}

export const DEBUG_FLAG_SPECS = [
    { id: "metIntro", label: "Intro Refugio", get: (s) => Boolean(s.metIntro), set: (s, v) => { s.metIntro = v; } },
    { id: "attempt1EchoSeen", label: "Eco 1ª muerte", get: (s) => Boolean(s.attempt1EchoSeen), set: (s, v) => { s.attempt1EchoSeen = v; } },
    { id: "locatorGiven", label: "Localizador", get: (s) => Boolean(s.refugioQuest?.locatorGiven), set: (s, v) => { if (!s.refugioQuest) s.refugioQuest = {}; s.refugioQuest.locatorGiven = v; } },
    { id: "theaterCleared", label: "Teatro listo", get: (s) => Boolean(s.theaterCleared), set: (s, v) => { s.theaterCleared = v; } },
    { id: "deuxCleared", label: "Deux vencido", get: (s) => Boolean(s.deuxCleared), set: (s, v) => { s.deuxCleared = v; } },
    { id: "deuxRelicSeen", label: "Reliquia #0416", get: (s) => Boolean(s.stats?.deuxRelicSeen), set: (s, v) => { if (!s.stats) s.stats = {}; s.stats.deuxRelicSeen = v; } },
    { id: "titleSecretFound", label: "Anagrama menú", get: (s) => Boolean(s.titleSecretFound), set: (s, v) => { s.titleSecretFound = v; } },
    { id: "flowerSecretSeen", label: "Secreto Flores", get: (s) => Boolean(s.stats?.flowerSecretSeen), set: (s, v) => { if (!s.stats) s.stats = {}; s.stats.flowerSecretSeen = v; } },
    { id: "gift_lentes", label: "Gift Lentes", get: (s) => Boolean(s.stats?.giftsGiven?.lentes_lab), set: (s, v) => { if (!s.stats) s.stats = {}; if (!s.stats.giftsGiven) s.stats.giftsGiven = {}; s.stats.giftsGiven.lentes_lab = v; } },
    { id: "gift_reloj", label: "Gift Reloj", get: (s) => Boolean(s.stats?.giftsGiven?.reloj_roto), set: (s, v) => { if (!s.stats) s.stats = {}; if (!s.stats.giftsGiven) s.stats.giftsGiven = {}; s.stats.giftsGiven.reloj_roto = v; } },
    { id: "lore_2", label: "Lore ≥2", get: (s) => (s.stats?.loreFound || 0) >= 2, set: (s, v) => { if (!s.stats) s.stats = {}; s.stats.loreFound = v ? 3 : 0; } },
    { id: "black_box", label: "Caja Negra", get: (s) => (s.stats?.realityBlackBoxesRead?.length || 0) >= 1, set: (s, v) => { if (!s.stats) s.stats = {}; s.stats.realityBlackBoxesRead = v ? ["0019", "0248", "0415"] : []; } }
];

export const DEBUG_PRESETS = [
    {
        id: "preset_fresh_vault",
        title: "Nuevo desde 00-B",
        desc: "Historia en 0, sin mejoras ni ecos. Arranca directo en el Almacén 00-B.",
        apply: (s) => resetAllStoryFlags(s),
        route: "dbg_pr_vault"
    },
    {
        id: "preset_att1_echo",
        title: "Tras 1ª muerte (Eco)",
        desc: "attempts=1, compuerta oeste sellada y eco suave pendiente en el Refugio.",
        apply: (s) => {
            resetAllStoryFlags(s);
            s.attempts = 1;
            s.prologueDone = true;
        },
        route: "tp_refugio"
    },
    {
        id: "preset_restored",
        title: "Refugio 100% restaurado",
        desc: "Cable + TV LED + Mic + Localizador, puertas, 5 armas y 6 habilidades listas.",
        apply: (s) => {
            s.metIntro = true; s.prologueDone = true; s.attempt1EchoSeen = true;
            s.unlockedLounge = true; s.unlockedGreenhouse = true; s.unlockedWing = true;
            s.refugioPower = 2; s.attempts = Math.max(2, s.attempts || 2);
            s.refugioRoomsSeen = { central: true, monitoring: true, lounge: true, greenhouse: true, armory: true };
            s.refugioQuest = { cableFound: true, cableInstalled: true, ledParts: 3, tvRepaired: true, micFound: true, micInstalled: true, locatorGiven: true };
            s.unlockedWeapons = ["pulse", "shotgun", "lance", "katana", "pod"];
            s.unlockedSkills = Object.keys(SKILLS_REGISTRY);
            s.skillParts = { shield: 3, flare: 3, greatsword: 3, emp: 3, chrono: 3 };
            if (!s.equippedSkill) s.equippedSkill = "railgun";
        },
        route: "tp_refugio"
    },
    {
        id: "preset_z2_ready",
        title: "Inicio Zona 2 (Teatro)",
        desc: "Jefe Zona 1 derrotado, Afinidad 2, armas básicas listas en Acto I.",
        apply: (s) => {
            s.metIntro = true; s.prologueDone = true; s.unlockedLounge = true;
            s.refugioPower = 2; s.highestFloor = Math.max(2, s.highestFloor || 2);
            s.affinity = Math.max(2, s.affinity || 2);
            if (!s.enemiesDefeated) s.enemiesDefeated = {};
            s.enemiesDefeated.chess_boss = true;
        },
        route: "z2_act1"
    },
    {
        id: "preset_pre_deux",
        title: "Pre-Deux (Plaza 04:17)",
        desc: "Teatro completado, Afinidad 4, listo para enfrentar a Deux F1 con su voz.",
        apply: (s) => {
            s.metIntro = true; s.prologueDone = true; s.theaterCleared = true;
            s.highestFloor = 3; s.affinity = Math.max(4, s.affinity || 4);
            addInstability(s, 35);
        },
        route: "z3_deux_p1"
    },
    {
        id: "preset_ending_b",
        title: "Listo para Final B (04:18)",
        desc: "Activa todos los clues, Lentes + Reloj, Reliquia #0416 y abre La Antena.",
        apply: (s) => applyFullTrueRouteFlags(s),
        route: "dbg_antenna"
    }
];

export function cloneCleanSaveJson(save) {
    return JSON.stringify(save || makeDefaultSave(), null, 2);
}
