// Bestiario / Archivo Holográfico de la Armería & SAN-TIER 67 (Training Dummy)
// Compact curated museum room (1560 x 1000 px) with 3 themed wings + Clasificados (Bosses/Minibosses)
// + Central Holographic Projector & Terminal + Destructible SAN-TIER 67 Dummy!
// Purely DOM-free & headless-testable in Node.js!

import { VoxelMap } from "../engine/voxel-map.js";
import { ENEMY_REGISTRY, HP_PER_HEART } from "../data/enemies-config.js";
import { createBaseRunStats } from "../data/catalog.js";
import {
    BESTIARY_COMMON_ENTRIES, BESTIARY_BOSS_ENTRIES, ALL_BESTIARY_ENTRIES,
    getBestiaryEntryMeta, computeBestiaryStats
} from "../data/bestiary-data.js";
import {
    getSantierDialogue, pickSantierBreakQuip, pickSantierReviveQuip
} from "../dialogue/story/santier67.js";
import { rollUniqueSerial, updateRealityHazards } from "./reality-enemies.js";
import { persistSave } from "../core/save.js";
import { openBestiaryModal } from "../ui/bestiary-ui.js";

// Compact museum gallery (1560 x 1000 px — zero empty warehouse sprawl!)
export const BESTIARY_W = 780;
export const BESTIARY_H = 500;

// Entrance doorway inside Refugio's Armería wing (south end of central rug)
export const BESTIARY_FLOWER_COST = 5;
export const ARMORY_BESTIARY_DOOR = { x: 812, y: 556 };
export const ARMORY_BESTIARY_RETURN = { x: 812, y: 292 };

// Seamless Integrated Museum coordinates inside Refugio (262..1362 x 616..1238)
export const MUSEUM_CX = 812;
export const MUSEUM_CY = 927;
export const MUSEUM_HOLO_POS = { x: 812, y: 940 };
export const MUSEUM_TERMINAL_POS = { x: 812, y: 1032 };
export const MUSEUM_SANTIER_POS = { x: 596, y: 1044 };

export function getRefugioMuseumLayout() {
    const commonPositions = {
        // Zona 1 · El Tablero (North row inside marble wing)
        chess_pawn:   { x: 632, y: 706 },
        chess_bishop: { x: 752, y: 706 },
        chess_rook:   { x: 872, y: 706 },
        chess_knight: { x: 992, y: 706 },

        // Zona 2 · El Gran Teatro (West crimson wing)
        theater_puppet:     { x: 340, y: 758 },
        theater_bush:       { x: 424, y: 758 },
        theater_sprite:     { x: 340, y: 846 },
        theater_lantern:    { x: 424, y: 846 },
        theater_guard:      { x: 340, y: 934 },
        theater_actor:      { x: 424, y: 934 },
        theater_jester:     { x: 340, y: 1022 },
        theater_cello:      { x: 424, y: 1022 },
        theater_swan:       { x: 340, y: 1110 },
        theater_chandelier: { x: 424, y: 1110 },

        // Zona 3 · La Realidad (East steel wing)
        pilot_assault: { x: 1200, y: 838 },
        pilot_bastion: { x: 1284, y: 838 },
        pilot_sniper:  { x: 1200, y: 934 },
        pilot_mortar:  { x: 1284, y: 934 },
        pilot_blade:   { x: 1200, y: 1030 },
        pilot_pod:     { x: 1284, y: 1030 }
    };
    const bossPositions = {
        chess_miniboss:    { x: 512,  y: 786 },
        chess_knight_boss: { x: 612,  y: 786 },
        chess_bishop_boss: { x: 712,  y: 786 },
        chess_boss:        { x: 812,  y: 786 },
        theater_princess:  { x: 912,  y: 786 },
        deux_boss:         { x: 1012, y: 786 },
        aphyl:             { x: 1112, y: 786 }
    };
    return {
        commonPositions,
        bossPositions,
        holoPos: { ...MUSEUM_HOLO_POS },
        terminalPos: { ...MUSEUM_TERMINAL_POS },
        santierPos: { ...MUSEUM_SANTIER_POS }
    };
}

// Interactive landmark coordinates inside Bestiary
export const BESTIARY_TERMINAL_POS = { x: 0, y: 122 };
export const BESTIARY_HOLO_POS = { x: 0, y: 20 };
export const SANTIER_POS = { x: -245, y: 165 };
export const BESTIARY_EXIT_POS = { x: 0, y: 412 };

// Curated plinth positions across 3 themed wings + North-Central Clasificados shelf
const COMMON_POSITIONS = {
    // Zona 1 · El Tablero (North Gallery — Marble & Gold)
    chess_pawn:   { x: -240, y: -365 },
    chess_bishop: { x: -80,  y: -365 },
    chess_rook:   { x: 80,   y: -365 },
    chess_knight: { x: 240,  y: -365 },

    // Zona 2 · El Gran Teatro (West Wing — Crimson Velvet & Spotlights)
    theater_puppet:     { x: -640, y: -230 },
    theater_bush:       { x: -535, y: -230 },
    theater_sprite:     { x: -640, y: -120 },
    theater_lantern:    { x: -535, y: -120 },
    theater_guard:      { x: -640, y: -10 },
    theater_actor:      { x: -535, y: -10 },
    theater_jester:     { x: -640, y: 100 },
    theater_cello:      { x: -535, y: 100 },
    theater_swan:       { x: -640, y: 210 },
    theater_chandelier: { x: -535, y: 210 },

    // Zona 3 · La Realidad (East Wing — Brushed Steel & Cyan LEDs)
    pilot_assault: { x: 535, y: -135 },
    pilot_bastion: { x: 640, y: -135 },
    pilot_sniper:  { x: 535, y: -5 },
    pilot_mortar:  { x: 640, y: -5 },
    pilot_blade:   { x: 535, y: 125 },
    pilot_pod:     { x: 640, y: 125 }
};

const BOSS_POSITIONS = {
    chess_miniboss:    { x: -330, y: -225 },
    chess_knight_boss: { x: -220, y: -225 },
    chess_bishop_boss: { x: -110, y: -225 },
    chess_boss:        { x: 0,    y: -225 },
    theater_princess:  { x: 110,  y: -225 },
    deux_boss:         { x: 220,  y: -225 },
    aphyl:             { x: 330,  y: -225 }
};

// Backwards-compatible common catalog (20 entries) with coordinates attached
export const BESTIARY_CATALOG = BESTIARY_COMMON_ENTRIES.map((e) => ({
    ...e,
    ...(COMMON_POSITIONS[e.kind] || { x: 0, y: -320 })
}));

export const BESTIARY_BOSS_CATALOG = BESTIARY_BOSS_ENTRIES.map((e) => ({
    ...e,
    ...(BOSS_POSITIONS[e.kind] || { x: 0, y: -225 })
}));

export const ALL_BESTIARY_CATALOG = [...BESTIARY_CATALOG, ...BESTIARY_BOSS_CATALOG];
export const BESTIARY_KIND_SET = new Set(ALL_BESTIARY_ENTRIES.map((c) => c.kind));

export function getBestiaryEntryState(save, kind) {
    if (!save || !kind) return "unseen";
    if (save.enemiesDefeated?.[kind] || (save.enemiesDefeatedCount?.[kind] || 0) > 0) return "defeated";
    if (save.enemiesSeen?.[kind]) return "seen";
    return "unseen";
}

export function getBestiaryDefeatCount(save, kind) {
    if (!save || !kind) return 0;
    const c = save.enemiesDefeatedCount?.[kind];
    if (typeof c === "number" && c > 0) return Math.floor(c);
    return save.enemiesDefeated?.[kind] ? 1 : 0;
}

export function getBestiaryProgress(save) {
    let seen = 0;
    let defeated = 0;
    for (const entry of ALL_BESTIARY_ENTRIES) {
        const st = getBestiaryEntryState(save, entry.kind);
        if (st === "defeated") { seen++; defeated++; }
        else if (st === "seen") { seen++; }
    }
    return { seen, defeated, total: ALL_BESTIARY_ENTRIES.length };
}

export const ARMORY_TROPHY_META = {
    1: { zone: 1, code: "ZONA I",   name: "EL TABLERO",      x: 640, y: 92, accent: "#e5c158", velvet: "#1a2442" },
    2: { zone: 2, code: "ZONA II",  name: "EL GRAN TEATRO",  x: 812, y: 92, accent: "#ff7e98", velvet: "#3d1628" },
    3: { zone: 3, code: "ZONA III", name: "LA REALIDAD",     x: 984, y: 92, accent: "#9ce6f2", velvet: "#112b3d" }
};

export function getZoneBestiaryProgress(save, zone = 1) {
    const z = Number(zone) || 1;
    // Aphyn stays sealed until her true boss battle is implemented, so all 3 plaques are earnable today.
    const entries = ALL_BESTIARY_ENTRIES.filter((e) => e.zone === z && !(z === 3 && e.kind === "aphyl"));
    let seen = 0;
    let defeated = 0;
    let totalKills = 0;
    const missing = [];
    for (const entry of entries) {
        const st = getBestiaryEntryState(save, entry.kind);
        const cnt = getBestiaryDefeatCount(save, entry.kind);
        totalKills += cnt;
        if (st === "defeated") { seen++; defeated++; }
        else {
            if (st === "seen") seen++;
            missing.push({ kind: entry.kind, state: st });
        }
    }
    const meta = ARMORY_TROPHY_META[z] || ARMORY_TROPHY_META[1];
    return {
        zone: z,
        code: meta.code,
        name: meta.name,
        seen,
        defeated,
        total: entries.length,
        totalKills,
        complete: entries.length > 0 && defeated >= entries.length,
        sealedNote: z === 3 ? "El registro final de Aphyn permanece sellado aparte." : null,
        missing
    };
}

export function markEnemySeen(save, kind) {
    if (!save || !kind || !BESTIARY_KIND_SET.has(kind)) return false;
    if (!save.enemiesSeen || typeof save.enemiesSeen !== "object") save.enemiesSeen = {};
    if (save.enemiesSeen[kind]) return false;
    save.enemiesSeen[kind] = true;
    return true;
}

export function markEnemyDefeated(save, kind) {
    if (!save || !kind || !BESTIARY_KIND_SET.has(kind)) return false;
    if (!save.enemiesSeen || typeof save.enemiesSeen !== "object") save.enemiesSeen = {};
    if (!save.enemiesDefeated || typeof save.enemiesDefeated !== "object") save.enemiesDefeated = {};
    if (!save.enemiesDefeatedCount || typeof save.enemiesDefeatedCount !== "object") save.enemiesDefeatedCount = {};
    const prevCount = save.enemiesDefeatedCount[kind] || (save.enemiesDefeated[kind] ? 1 : 0);
    save.enemiesSeen[kind] = true;
    save.enemiesDefeated[kind] = true;
    save.enemiesDefeatedCount[kind] = prevCount + 1;
    return true;
}

export function unlockAllBestiaryEntries(save) {
    if (!save) return;
    if (!save.enemiesSeen || typeof save.enemiesSeen !== "object") save.enemiesSeen = {};
    if (!save.enemiesDefeated || typeof save.enemiesDefeated !== "object") save.enemiesDefeated = {};
    if (!save.enemiesDefeatedCount || typeof save.enemiesDefeatedCount !== "object") save.enemiesDefeatedCount = {};
    for (const entry of ALL_BESTIARY_ENTRIES) {
        save.enemiesSeen[entry.kind] = true;
        save.enemiesDefeated[entry.kind] = true;
        save.enemiesDefeatedCount[entry.kind] = Math.max(5, save.enemiesDefeatedCount[entry.kind] || 0);
    }
}

export function resetBestiaryEntries(save) {
    if (!save) return;
    save.enemiesSeen = {};
    save.enemiesDefeated = {};
    save.enemiesDefeatedCount = {};
}

// Fixed markEnemySeen: only records an enemy once it is actually visible on-screen in light/radar!
export function checkVisibleEnemiesSeen(g) {
    if (!g || !g.save || g.arenaMode === "bestiary" || g.arenaMode === "refugio" || g.inRefugioMuseum || !g.enemies?.length) return 0;
    const camX = g.cam?.x || 0;
    const camY = g.cam?.y || 0;
    const sx = g.ship?.x || 0;
    const sy = g.ship?.y || 0;
    const radarR = g.run?.radarRange || 0;
    let newlySeen = 0;

    for (const e of g.enemies) {
        if (!e || e.isAlly || e.museumDisplay || e.isDummy || e.broken || e.hp <= 0) continue;
        if (!BESTIARY_KIND_SET.has(e.kind) || g.save.enemiesSeen?.[e.kind]) continue;
        const onScreen = Math.abs(e.x - camX) <= 650 && Math.abs(e.y - camY) <= 380;
        const lit = e.visibleInLight !== false;
        const inRadar = radarR > 0 && Math.hypot(e.x - sx, e.y - sy) <= radarR;
        if ((onScreen && lit) || inRadar) {
            if (markEnemySeen(g.save, e.kind)) newlySeen++;
        }
    }
    if (newlySeen > 0) persistSave(g.save);
    return newlySeen;
}

// SAN-TIER 67 selectable HP modes (defaults to Mediana Vida: 3,200 HP)
export const SANTIER_HP_MODES = {
    immortal: { id: "immortal", label: "INMORTAL",          shortTag: "∞ INMORTAL", hp: 99999, immortal: true,  desc: "Nunca se rompe · ideal para probar DPS, combos y Hemorragia sin interrupciones." },
    low:      { id: "low",      label: "POCA VIDA",         shortTag: "800 HP",     hp: 800,   immortal: false, desc: "800 HP · equivalente a un enemigo común resistente." },
    medium:   { id: "medium",   label: "MEDIANA VIDA",      shortTag: "3,200 HP",   hp: 3200,  immortal: false, desc: "3,200 HP · equivalente a un minijefe de Zona 1 o 2." },
    boss:     { id: "boss",     label: "MUCHA VIDA (JEFE)", shortTag: "11,500 HP",  hp: 11500, immortal: false, desc: "11,500 HP · iguala la vida calibrada de Deux Fase 1." }
};

export function resolveSantierHpMode(modeId) {
    return SANTIER_HP_MODES[modeId] || SANTIER_HP_MODES.medium;
}

// Create the resident training dummy SAN-TIER 67
export function createSantierDummy(modeId = "medium", pos = SANTIER_POS) {
    const cfg = resolveSantierHpMode(modeId);
    return {
        kind: "santier67",
        displayName: "SAN-TIER 67",
        x: pos.x, y: pos.y,
        radius: 26,
        hp: cfg.hp, maxHp: cfg.hp,
        hpMode: cfg.id,
        immortal: Boolean(cfg.immortal),
        hitFlash: 0, squashX: 1, squashY: 1,
        springX: 0, springY: 0, velX: 0, velY: 0,
        kbX: 0, kbY: 0,
        faceAng: 0, aimX: 0, aimY: 1,
        visibleInLight: true, hasLOS: true,
        isDummy: true,
        dummyBroken: false,
        respawnTimer: 0,
        mood: "manic",
        mouseTimer: 0,
        quipText: "",
        quipTimer: 0,
        comboDmg: 0,
        hitCount: 0,
        dpsWindow: 0,
        idleTimer: 0,
        dps: 0,
        peakHit: 0
    };
}

export function setSantierHpMode(g, modeId) {
    const cfg = resolveSantierHpMode(modeId);
    if (g?.save) {
        g.save.santierHpMode = cfg.id;
        persistSave(g.save);
    }
    if (g?.bestiary) {
        g.bestiary.dummyHpMode = cfg.id;
        const d = g.bestiary.dummy;
        if (d) {
            d.hpMode = cfg.id;
            d.immortal = Boolean(cfg.immortal);
            d.maxHp = cfg.hp;
            d.hp = cfg.hp;
            d.dummyBroken = false;
            d.respawnTimer = 0;
            d.bleedBuild = 0;
            d.hackPct = 0;
            d.hackAccum = 0;
            d.quipText = cfg.immortal
                ? "¡Ahora soy inmortal! ¡Dame sin miedo!"
                : `¡Resistencia ajustada: ${cfg.shortTag}!`;
            d.quipTimer = 2.4;
            d.squashX = 0.72;
            d.squashY = 1.32;
        }
    }
    g?.audio?.playSfx?.("holo_select");
    const dPos = g?.bestiary?.dummy || SANTIER_POS;
    g?.r2d?.spawnRing?.(dPos.x, dPos.y, "#6ee7ff", 68);
    g?.ui?.toast?.(`SAN-TIER 67 → ${cfg.label} (${cfg.shortTag})`);
    return cfg;
}

export function openSantierHpPanel(g) {
    const currentId = g?.bestiary?.dummy?.hpMode || g?.save?.santierHpMode || "medium";
    const cards = Object.values(SANTIER_HP_MODES).map((cfg) => {
        const isOn = cfg.id === currentId;
        return {
            cardClass: isOn ? "is-synergy" : "",
            tagHtml: cfg.immortal ? "∞ RESISTENCIA" : "MODO DE VIDA",
            title: `${cfg.label}${isOn ? " [ACTIVO]" : ""}`,
            desc: cfg.desc,
            costHtml: isOn ? `ACTIVO · ${cfg.shortTag}` : `APLICAR · ${cfg.shortTag}`,
            onSelect: () => {
                setSantierHpMode(g, cfg.id);
                g.ui?.closePanel?.();
            }
        };
    });
    g?.ui?.openPanel?.({
        kicker: "BESTIARIO // SAN-TIER 67",
        title: "AJUSTAR VIDA DEL MANIQUÍ",
        desc: "Elige cuánta resistencia tendrá SAN-TIER 67 para probar tus armas, combos, Hemorragia o hackeo.",
        cards
    });
}

export function onDummyDamaged(g, e, finalAmt, isCrit = false, dirX = 0, dirY = -1) {
    if (!e || !e.isDummy || e.dummyBroken) return;
    e.hp -= finalAmt;
    e.hitFlash = isCrit ? 0.08 : 0.05;
    e.squashX = isCrit ? 1.32 : 1.18;
    e.squashY = isCrit ? 0.72 : 0.84;

    const kick = isCrit ? 220 : 125;
    e.velX = (e.velX || 0) + dirX * kick;
    e.velY = (e.velY || 0) + dirY * kick;

    // Live DPS / Combo tracking
    e.comboDmg = (e.comboDmg || 0) + finalAmt;
    e.hitCount = (e.hitCount || 0) + 1;
    e.idleTimer = 0;
    e.peakHit = Math.max(e.peakHit || 0, finalAmt);
    e.dps = e.dpsWindow > 0.15 ? (e.comboDmg / Math.max(0.25, e.dpsWindow)) : finalAmt;

    // Expressive mood flicker (sad / mouse alter ego!)
    if (e.mouseTimer <= 0 && (isCrit || Math.random() < 0.16)) {
        e.mouseTimer = isCrit ? 2.4 : 1.4;
        e.mood = "mouse";
        g.audio?.playSfx?.("mouse_squeak");
    } else if (e.mouseTimer <= 0 && e.hp < e.maxHp * 0.4) {
        e.mood = "sad";
    }

    if (g.save?.stats) g.save.stats.santierHits = (g.save.stats.santierHits || 0) + 1;

    g.r2d?.spawnFloatText?.(
        e.x + (Math.random() - 0.5) * 16,
        e.y - e.radius - 12,
        isCrit ? `★-${finalAmt}` : `-${finalAmt}`,
        isCrit ? "#ffe28a" : (e.mood === "mouse" ? "#f596b8" : "#f4f3ec"),
        isCrit
    );
    g.r2d?.spawnDirectionalBurst?.(e.x, e.y - 6, dirX, dirY, isCrit ? "#ffe28a" : "#e5c158", isCrit ? 12 : 6, 195);
    g.r2d?.addShake?.(isCrit ? 4.4 : 1.5);
    g.hitStop = Math.max(g.hitStop || 0, isCrit ? 0.04 : 0.016);
    g.audio?.playSfx?.(isCrit ? "crit" : "dummy_hit");

    if (e.immortal) {
        e.hp = e.maxHp;
        return;
    }

    if (e.hp <= 0) {
        e.hp = 0;
        e.dummyBroken = true;
        e.respawnTimer = 1.8;
        e.hackPct = 0;
        e.hackAccum = 0;
        e.bleedBuild = 0;
        e.mood = Math.random() < 0.45 ? "mouse" : "sad";
        e.quipText = pickSantierBreakQuip();
        e.quipTimer = 2.6;
        if (g.save?.stats) {
            g.save.stats.santierDefeats = (g.save.stats.santierDefeats || 0) + 1;
            persistSave(g.save);
        }
        g.r2d?.spawnRing?.(e.x, e.y, e.mood === "mouse" ? "#f596b8" : "#e5c158", 82);
        g.r2d?.spawnParticles?.(e.x, e.y, "#e5c158", 20, 220);
        g.r2d?.spawnParticles?.(e.x, e.y, "#6ee7ff", 10, 165);
        g.r2d?.addShake?.(6.5);
        g.audio?.playSfx?.(e.mood === "mouse" ? "mouse_squeak" : "dummy_break");
    }
}

export function ensureBestiaryRun(g) {
    g.run = createBaseRunStats(g.save, {
        minHearts: 2,
        baseMoveSpeed: 370,
        forceNightVision: true,
        hpScale: 2,
        minMaxHp: 120,
        startGold: 0,
        hpPerHeart: HP_PER_HEART,
        preserve: g.run || null
    });
    g.run.hp = g.run.maxHp;
}

export function enterBestiaryRoom(g) {
    ensureBestiaryRun(g);
    g.mode = "COMBAT";
    g.arenaMode = "bestiary";
    g.dungeon = null;
    g.theater = null;
    g.reality = null;
    g.deux = null;
    g.pasilloState = null;
    g.realityHazards = [];
    g.scrollCamera = true;
    g.arenaW = BESTIARY_W;
    g.arenaH = BESTIARY_H;

    g.voxelMap = new VoxelMap(BESTIARY_W, BESTIARY_H, 16);
    g.voxelMap.generateOpenRoom(false, "bunker");
    g.voxelMap.lamps = [];
    g.voxelMap.rebuildCanvas();

    g.clearRoomObjects?.();
    g.events?.emit?.("boss:presentationReset");

    const savedHpMode = g.save?.santierHpMode || "medium";
    g.bestiary = {
        activeKind: null,
        duelEnemy: null,
        holoKind: "chess_pawn",
        dummyHpMode: savedHpMode,
        dummy: createSantierDummy(savedHpMode),
        progress: getBestiaryProgress(g.save)
    };

    g.ship.dead = false;
    g.ship.x = 0; g.ship.y = 265;
    g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;
    g.ship.angle = 0;
    g.cam.x = 0; g.cam.y = 40;
    g.deathSeq = null;
    g.doorGraceTimer = 0.65;

    g.roomState = {
        floor: 0, room: 1, isBossRoom: false, isMinigame: false,
        activeRoomType: "bestiary", wave: 1, maxWaves: 1, waveTimer: 999,
        cleared: true
    };

    rebuildBestiaryRoom(g);
    g.audio?.playBgm?.("refugio");
    g.syncMobileButtons?.();
    g.syncHUD?.(true);
    g.syncCrtVisibility?.();
    g.ui?.toast?.("ARCHIVO HOLOGRÁFICO · INSPECCIONA VITRINAS O PRUEBA ARMAS EN SAN-TIER 67");
}

function buildMuseumStationsAndShowcase(g, entries, terminalPos, santierPos, includeExit) {
    const stations = [];
    const showcaseEnemies = [];
    const progress = getBestiaryProgress(g.save);
    if (g.bestiary) {
        g.bestiary.progress = progress;
        g.bestiary.holoState = getBestiaryEntryState(g.save, g.bestiary.holoKind || "chess_pawn");
    }

    for (const entry of entries) {
        const cfg = ENEMY_REGISTRY[entry.kind] || { name: entry.kind, radius: 18 };
        const isActive = g.bestiary?.activeKind === entry.kind;
        const discoveryState = getBestiaryEntryState(g.save, entry.kind);
        const isUnseen = discoveryState === "unseen";
        const isSeen = discoveryState === "seen";
        const isBossCat = entry.category === "boss";
        const zCol = isBossCat ? "#ff687c" : (entry.zone === 1 ? "#e5c158" : (entry.zone === 2 ? "#f596b8" : "#9ce6f2"));
        const plinthCol = isActive ? "#ff5c72" : (isUnseen ? "#565e75" : (isSeen ? "#9aa6bc" : zCol));
        const defeatCnt = getBestiaryDefeatCount(g.save, entry.kind);

        stations.push({
            id: `bestiary_plinth_${entry.kind}`,
            propKind: "bestiary_plinth",
            enemyKind: entry.kind,
            zone: entry.zone,
            category: entry.category,
            isBossPlinth: isBossCat,
            active: isActive,
            discoveryState,
            defeatCnt,
            icon: isUnseen ? "lock" : (isBossCat ? "crown" : "enemy"),
            x: entry.x, y: entry.y,
            color: plinthCol,
            shortLabel: isUnseen ? "???" : `${cfg.name} (Z${entry.zone})`,
            label: isActive
                ? "EN DUELO · CLIC PARA FINALIZAR"
                : (isUnseen
                    ? "NO AVISTADO · VER FICHA"
                    : (isSeen
                        ? "VISTO · CLIC PARA FICHA HOLOGRÁFICA"
                        : `DERROTADO ×${defeatCnt} · CLIC PARA FICHA / DUELO`))
        });

        if (!isActive) {
            const serial = entry.kind.startsWith("pilot_") ? rollUniqueSerial({ enemies: showcaseEnemies }, entry.kind) : null;
            showcaseEnemies.push({
                kind: entry.kind,
                x: entry.x, y: entry.y - 4,
                radius: isBossCat ? Math.min(22, cfg.radius || 22) : (cfg.radius || 18),
                hp: 9999, maxHp: 9999,
                hitFlash: 0, squashX: 1, squashY: 1,
                faceAng: Math.PI / 2, aimX: 0, aimY: 1,
                visibleInLight: true, hasLOS: true,
                museumDisplay: true,
                isBossDisplay: isBossCat,
                discoveryState,
                serialCode: isUnseen ? null : (serial?.serialCode || null),
                displayName: isUnseen ? "???" : (serial?.displayName || cfg.name)
            });
        }
    }

    stations.push({
        id: "bestiary_terminal",
        propKind: "bestiary_terminal",
        icon: "scan",
        x: terminalPos.x, y: terminalPos.y,
        color: "#6ee7ff",
        shortLabel: "TERMINAL HOLOGRÁFICA",
        label: `ARCHIVO: ${progress.seen}/${progress.total} VISTOS · ${progress.defeated}/${progress.total} DERROTADOS`
    });

    stations.push({
        id: "bestiary_santier",
        propKind: "bestiary_santier_tag",
        icon: "smile",
        x: santierPos.x, y: santierPos.y + 42,
        color: "#e5c158",
        shortLabel: "SAN-TIER 67",
        label: "HABLAR [E] · O DISPÁRALE PARA PROBAR ARMAS Y DPS"
    });

    if (includeExit) {
        stations.push({
            id: "bestiary_exit",
            propKind: "bestiary_exit",
            icon: "portal",
            x: BESTIARY_EXIT_POS.x, y: BESTIARY_EXIT_POS.y,
            color: "#9ce6f2",
            shortLabel: "VOLVER A LA ARMERÍA",
            label: "PUERTA DE REGRESO A LA ARMERÍA"
        });
    }

    const dummy = g.bestiary?.dummy;
    const rawDuel = Array.isArray(g.bestiary?.duelEnemies) && g.bestiary.duelEnemies.length
        ? g.bestiary.duelEnemies
        : (g.bestiary?.duelEnemy ? [g.bestiary.duelEnemy] : []);
    const liveList = rawDuel.filter((e) => e && e.hp > 0);
    if (dummy && !liveList.length) liveList.push(dummy);
    return { stations, showcaseEnemies, enemies: [...liveList, ...showcaseEnemies] };
}

export function buildRefugioMuseumProps(g) {
    const savedHpMode = g.save?.santierHpMode || "medium";
    const layout = getRefugioMuseumLayout();
    if (!g.bestiary) {
        g.bestiary = {
            activeKind: null,
            duelEnemy: null,
            holoKind: "chess_pawn",
            holoX: layout.holoPos.x,
            holoY: layout.holoPos.y,
            dummyHpMode: savedHpMode,
            dummy: createSantierDummy(savedHpMode, layout.santierPos),
            progress: getBestiaryProgress(g.save)
        };
    } else {
        g.bestiary.holoX = layout.holoPos.x;
        g.bestiary.holoY = layout.holoPos.y;
        if (!g.bestiary.dummy) {
            g.bestiary.dummy = createSantierDummy(savedHpMode, layout.santierPos);
        } else {
            g.bestiary.dummy.x = layout.santierPos.x;
            g.bestiary.dummy.y = layout.santierPos.y;
        }
    }
    const entries = [
        ...BESTIARY_COMMON_ENTRIES.map((e) => ({ ...e, ...(layout.commonPositions[e.kind] || { x: MUSEUM_CX, y: 706 }) })),
        ...BESTIARY_BOSS_ENTRIES.map((e) => ({ ...e, ...(layout.bossPositions[e.kind] || { x: MUSEUM_CX, y: 786 }) }))
    ];
    return buildMuseumStationsAndShowcase(g, entries, layout.terminalPos, layout.santierPos, false);
}

export function ensureRefugioMuseumActive(g) {
    if (!g || !g.save?.unlockedBestiary) return false;
    ensureBestiaryRun(g);
    g.inRefugioMuseum = true;
    if (!g.roomState || g.roomState.activeRoomType !== "bestiary") {
        g.roomState = {
            floor: 0, room: 1, isBossRoom: false, isMinigame: false,
            activeRoomType: "bestiary", wave: 1, maxWaves: 1, waveTimer: 999,
            cleared: !g.bestiary?.duelEnemy
        };
    }
    const built = buildRefugioMuseumProps(g);
    g.enemies = built.enemies;
    if (Array.isArray(g.stations)) {
        g.stations = g.stations.filter((s) => !s.id?.startsWith("bestiary_"));
        g.stations.push(...built.stations);
    }
    return true;
}

export function deactivateRefugioMuseum(g) {
    if (!g) return;
    if (g.bestiary?.duelEnemy) stopBestiaryDuel(g, false);
    g.inRefugioMuseum = false;
    g.bullets = [];
    g.realityHazards = [];
    g.lockedEnemy = null;
    g.isFiringPrimary = false;
    g.isHoldingSkill = false;
    if (g.bestiary?.dummy && Array.isArray(g.enemies) && !g.enemies.includes(g.bestiary.dummy)) {
        g.enemies.unshift(g.bestiary.dummy);
    }
}

function rebuildCurrentMuseum(g) {
    if (g.arenaMode === "refugio") {
        if (typeof g.rebuildRefugioStations === "function") g.rebuildRefugioStations();
        else {
            const built = buildRefugioMuseumProps(g);
            g.stations = [...(g.stations || []).filter((s) => !s.id?.startsWith("bestiary_")), ...built.stations];
            g.enemies = built.enemies;
        }
        return;
    }
    rebuildBestiaryRoom(g);
}

export function rebuildBestiaryRoom(g) {
    const built = buildMuseumStationsAndShowcase(g, ALL_BESTIARY_CATALOG, BESTIARY_TERMINAL_POS, SANTIER_POS, true);
    g.stations = built.stations;
    g.enemies = built.enemies;
}

export function setBestiaryHoloKind(g, kind) {
    if (!g?.bestiary || !kind || !BESTIARY_KIND_SET.has(kind)) return;
    g.bestiary.holoKind = kind;
    g.bestiary.holoState = getBestiaryEntryState(g.save, kind);
    g.audio?.playSfx?.("holo_select");
    const hx = g.bestiary.holoX ?? BESTIARY_HOLO_POS.x;
    const hy = g.bestiary.holoY ?? BESTIARY_HOLO_POS.y;
    g.r2d?.spawnRing?.(hx, hy, "#6ee7ff", 66);
}

export function startBestiaryDuel(g, kind, levelIndex = 0, count = 1) {
    if (!g?.bestiary || !kind) return false;
    const meta = getBestiaryEntryMeta(kind);
    if (!meta) return false;
    const dState = getBestiaryEntryState(g.save, kind);
    const stats = computeBestiaryStats(kind, levelIndex);

    if (dState === "unseen") {
        g.audio?.playSfx?.("door_lock");
        g.ui?.toast?.("No avistado · Encuéntralo en combate para registrarlo");
        return false;
    }
    if (dState === "seen") {
        g.audio?.playSfx?.("door_lock");
        g.ui?.toast?.(`${stats.name} · Derrotalo en combate para desbloquear su duelo`);
        return false;
    }
    if (!meta.canDuel) {
        g.audio?.playSfx?.("door_lock");
        g.ui?.toast?.(`${stats.name} · Jefe de campaña (solo consulta holográfica)`);
        return false;
    }

    const safeCount = Math.max(1, Math.min(3, Math.floor(Number(count) || 1)));
    g.realityHazards = [];
    g.bullets = [];
    g.pendingSpawns = [];
    if (g.run) g.run.hp = g.run.maxHp;
    const hx = g.bestiary.holoX ?? BESTIARY_HOLO_POS.x;
    const hy = g.bestiary.holoY ?? BESTIARY_HOLO_POS.y;
    const offsets = safeCount === 1
        ? [[0, -35]]
        : (safeCount === 2 ? [[-88, -40], [88, -40]] : [[0, -78], [-98, -6], [98, -6]]);
    const duelList = [];
    for (let i = 0; i < safeCount; i++) {
        const [ox, oy] = offsets[i];
        const serial = kind.startsWith("pilot_") ? rollUniqueSerial({ enemies: duelList }, kind) : null;
        duelList.push({
            kind,
            x: hx + ox, y: hy + oy,
            vx: 0, vy: 0, kbX: 0, kbY: 0,
            squashX: 1, squashY: 1, hitFlash: 0, stunTimer: 0,
            radius: stats.radius,
            hp: stats.hpAtLevel,
            maxHp: stats.hpAtLevel,
            fireTimer: 0.8 + i * 0.28, actionTimer: 0.9 + i * 0.24,
            telegraph: 0, heavyWindup: 0, dashTimer: 0, jumpTimer: 0, jumpOffset: 0,
            faceAng: Math.PI / 2, aimX: 0, aimY: 1,
            orbitDir: i % 2 === 0 ? 1 : -1,
            hasLOS: true, visibleInLight: true,
            isBestiaryDuel: true,
            bossTitle: meta.category === "boss" ? stats.name : null,
            serialCode: serial?.serialCode || null,
            displayName: serial?.displayName || stats.name
        });
    }
    g.bestiary.activeKind = kind;
    g.bestiary.holoKind = kind;
    g.bestiary.duelWaveCount = safeCount;
    g.bestiary.duelEnemies = duelList;
    g.bestiary.duelEnemy = duelList[0] || null;
    if (g.roomState) g.roomState.cleared = false;
    if (g.arenaMode === "refugio") {
        g.ship.x = hx;
        g.ship.y = hy + 165;
    } else {
        g.ship.x = 0; g.ship.y = 265;
    }
    rebuildCurrentMuseum(g);
    for (const d of duelList) g.r2d?.spawnRing?.(d.x, d.y, "#ff5c72", 90);
    g.audio?.playSfx?.("door_lock");
    g.syncHUD?.(false);
    g.ui?.toast?.(safeCount === 1
        ? `DUELO 1 vs 1: ${duelList[0].displayName} (${stats.hpAtLevel} HP)`
        : `RONDA ×${safeCount}: ${stats.name} (${stats.hpAtLevel} HP c/u)`);
    return true;
}

export function stopBestiaryDuel(g, announce = false) {
    if (!g.bestiary) return;
    g.bestiary.activeKind = null;
    g.bestiary.duelEnemy = null;
    g.bestiary.duelEnemies = [];
    g.bestiary.duelWaveCount = 0;
    g.realityHazards = [];
    g.bullets = [];
    g.pendingSpawns = [];
    if (g.roomState) g.roomState.cleared = true;
    if (g.run) g.run.hp = g.run.maxHp;
    rebuildCurrentMuseum(g);
    g.syncHUD?.(false);
    if (announce) g.ui?.toast?.("Duelo finalizado · Museo en modo exhibición");
}

export function interactBestiaryStation(g, st) {
    if (!st) return false;
    if (st.id === "bestiary_door") {
        if (!g.save?.unlockedWing) {
            g.ui?.toast?.("Desbloquea la Armería para acceder a la Sala del Bestiario");
            return true;
        }
        if (!g.save?.unlockedBestiary) {
            const fl = Math.max(0, Number(g.save?.flores) || 0);
            const canPay = fl >= BESTIARY_FLOWER_COST;
            const choices = [
                {
                    label: canPay
                        ? `Abrir Museo (${BESTIARY_FLOWER_COST} Flores)`
                        : `Abrir Museo (${fl}/${BESTIARY_FLOWER_COST} Flores)`,
                    hint: canPay ? "ABRIR" : `FALTAN ${BESTIARY_FLOWER_COST - fl}`,
                    disabled: !canPay,
                    onPick: () => {
                        g.save.flores = Math.max(0, (g.save.flores || 0) - BESTIARY_FLOWER_COST);
                        g.save.unlockedBestiary = true;
                        if (!g.save.stats) g.save.stats = {};
                        g.save.stats.flowersGiven = (g.save.stats.flowersGiven || 0) + BESTIARY_FLOWER_COST;
                        persistSave(g.save);
                        const prog = getBestiaryProgress(g.save);
                        st.unlocked = true;
                        st.color = "#9ce6f2";
                        st.shortLabel = "SALA DEL BESTIARIO";
                        st.label = `VISTOS ${prog.seen}/${prog.total} · DERROTADOS ${prog.defeated}/${prog.total}`;
                        g.voxelMap?.generateRefugioRoom?.(
                            Boolean(g.save.unlockedGreenhouse),
                            Boolean(g.save.unlockedWing),
                            Boolean(g.save.unlockedLounge),
                            Boolean(g.save.metIntro),
                            true
                        );
                        g.rebuildRefugioStations?.();
                        g.syncHUD?.(false);
                        g.audio?.playSfx?.("seal");
                        g.r2d?.addFlash?.(0.26, "156, 230, 242");
                        g.r2d?.spawnRing?.(ARMORY_BESTIARY_DOOR.x, ARMORY_BESTIARY_DOOR.y, "#9ce6f2", 95);
                        g.ui?.toast?.("¡Museo del Bestiario abierto! Cruza al sur para entrar.");
                    }
                },
                { label: "Ahora no", hint: "SALIR", onPick: () => g.ui?.closeVN?.() }
            ];
            g.ui?.showVN?.([{
                speaker: "OBSERVACIÓN",
                portrait: "none",
                meta: `MUSEO // ${BESTIARY_FLOWER_COST} FLORES`,
                text: canPay
                    ? `La compuerta al Museo del Bestiario y Archivo Holográfico está sellada. Ofrecer ${BESTIARY_FLOWER_COST} Flores Lunares activará la exhibición y a SAN-TIER 67. (Tienes ${fl}.)`
                    : `La compuerta al Museo del Bestiario requiere ${BESTIARY_FLOWER_COST} Flores Lunares para abrirse. (Tienes ${fl}/${BESTIARY_FLOWER_COST}.)`,
                choices
            }], `MUSEO // ${BESTIARY_FLOWER_COST} FLORES`);
            return true;
        }
        if (g.arenaMode === "refugio") {
            g.ui?.toast?.("Compuerta abierta · Avanza hacia el sur para entrar al Museo");
            return true;
        }
        if (typeof g.runStageTransition === "function") {
            g.runStageTransition(
                { kicker: "ARMERÍA", code: "MUSEO", name: "ARCHIVO HOLOGRÁFICO", variant: "is-pasillo" },
                () => enterBestiaryRoom(g)
            );
        } else {
            enterBestiaryRoom(g);
        }
        return true;
    }
    if (!g.bestiary) return false;
    if (st.id === "bestiary_exit") {
        stopBestiaryDuel(g, false);
        if (typeof g.runStageTransition === "function") {
            g.runStageTransition(
                { kicker: "BESTIARIO", code: "ARMERÍA", name: "REGRESO A LA ARMERÍA", variant: "is-pasillo" },
                () => g.enterRefugio(false, false, { spawnAt: "armory_bestiary" })
            );
        } else {
            g.enterRefugio?.(false, false, { spawnAt: "armory_bestiary" });
        }
        return true;
    }
    if (st.id === "bestiary_santier") {
        const d = g.bestiary.dummy;
        const cfg = resolveSantierHpMode(d?.hpMode || g.save?.santierHpMode || "medium");
        if (g.save?.stats) {
            g.save.stats.santierTalks = (g.save.stats.santierTalks || 0) + 1;
            persistSave(g.save);
        }
        const lines = getSantierDialogue(g.save, {
            hpModeLabel: `${cfg.label} · ${cfg.shortTag}`,
            onOpenHpPicker: () => setTimeout(() => openSantierHpPanel(g), 60),
            onMouseToggle: () => {
                if (d) { d.mouseTimer = 5.0; d.mood = "mouse"; }
                g.audio?.playSfx?.("mouse_squeak");
            }
        });
        g.ui?.showVN?.(lines, "BESTIARIO // SAN-TIER 67", null, { inPerson: true });
        return true;
    }
    if (st.id === "bestiary_terminal") {
        g.audio?.playSfx?.("holo_open");
        openBestiaryModal(g, g.bestiary.holoKind || "chess_pawn");
        return true;
    }
    if (st.id.startsWith("bestiary_plinth_")) {
        const kind = st.enemyKind;
        if (g.bestiary.activeKind === kind) {
            stopBestiaryDuel(g, true);
            return true;
        }
        g.bestiary.holoKind = kind;
        g.bestiary.holoState = getBestiaryEntryState(g.save, kind);
        g.audio?.playSfx?.("holo_open");
        openBestiaryModal(g, kind);
        return true;
    }
    return false;
}

function tickSantierDummy(g, dt) {
    const d = g.bestiary?.dummy;
    if (!d) return;
    if (d.hitFlash > 0) d.hitFlash = Math.max(0, d.hitFlash - dt);
    if (d.quipTimer > 0) d.quipTimer = Math.max(0, d.quipTimer - dt);
    if (d.mouseTimer > 0) {
        d.mouseTimer = Math.max(0, d.mouseTimer - dt);
        if (d.mouseTimer <= 0 && !d.dummyBroken) d.mood = "manic";
    }
    const espr = Math.exp(-12 * dt);
    d.squashX = 1 + ((d.squashX || 1) - 1) * espr;
    d.squashY = 1 + ((d.squashY || 1) - 1) * espr;

    const k = 155, damp = 10.5;
    const ax = -k * (d.springX || 0) - damp * (d.velX || 0);
    const ay = -k * (d.springY || 0) - damp * (d.velY || 0);
    d.velX = (d.velX || 0) + ax * dt;
    d.velY = (d.velY || 0) + ay * dt;
    d.springX = (d.springX || 0) + d.velX * dt;
    d.springY = (d.springY || 0) + d.velY * dt;

    if (d.comboDmg > 0) {
        d.dpsWindow += dt;
        d.idleTimer += dt;
        if (d.idleTimer >= 2.8) {
            d.comboDmg = 0;
            d.hitCount = 0;
            d.dpsWindow = 0;
            d.dps = 0;
        }
    }

    if (d.dummyBroken) {
        d.respawnTimer -= dt;
        if (d.respawnTimer <= 0) {
            d.dummyBroken = false;
            d.hp = d.maxHp;
            d.squashX = 0.62; d.squashY = 1.44;
            d.velY = -120;
            d.mood = d.mouseTimer > 0 ? "mouse" : "manic";
            d.quipText = pickSantierReviveQuip();
            d.quipTimer = 2.2;
            g.r2d?.spawnRing?.(d.x, d.y, "#6ee7ff", 58);
            g.audio?.playSfx?.("dummy_hit");
        }
    }
}

function pruneBestiaryDuelWave(g) {
    const b = g?.bestiary;
    if (!b) return;
    const raw = Array.isArray(b.duelEnemies) && b.duelEnemies.length
        ? b.duelEnemies
        : (b.duelEnemy ? [b.duelEnemy] : []);
    if (!raw.length) return;
    const alive = raw.filter((e) => e && g.enemies.includes(e) && e.hp > 0);
    b.duelEnemies = alive;
    b.duelEnemy = alive[0] || null;
    if (alive.length === 0) {
        const waveN = b.duelWaveCount || raw.length || 1;
        stopBestiaryDuel(g, false);
        g.audio?.playSfx?.("crystal");
        g.r2d?.spawnRing?.(b.holoX ?? BESTIARY_HOLO_POS.x, b.holoY ?? BESTIARY_HOLO_POS.y, "#ffe88e", 105);
        g.ui?.toast?.(waveN > 1 ? `¡Ronda ×${waveN} completada! Museo en modo exhibición` : "Duelo finalizado · Museo en modo exhibición");
    }
}

export function updateRefugioMuseumTick(g, dt) {
    if (!g.bestiary || !g.inRefugioMuseum) return;
    updateRealityHazards(g, dt);
    tickSantierDummy(g, dt);
    pruneBestiaryDuelWave(g);
}

export function updateBestiaryTick(g, dt) {
    if (!g.bestiary || g.arenaMode !== "bestiary") return;
    updateRealityHazards(g, dt);

    // Gentle margin clamp
    const mx = BESTIARY_W - 36, my = BESTIARY_H - 36;
    if (g.ship.x < -mx) g.ship.x = -mx;
    if (g.ship.x > mx) g.ship.x = mx;
    if (g.ship.y < -my + 40) g.ship.y = -my + 40;
    if (g.ship.y > my) g.ship.y = my;

    tickSantierDummy(g, dt);

    // If all duel/wave enemies were defeated, celebrate & return to peaceful museum mode!
    pruneBestiaryDuelWave(g);

    // Walking right into the Exit Door behind you always stops duel and leaves!
    if (g.doorGraceTimer <= 0 && Math.hypot(g.ship.x - BESTIARY_EXIT_POS.x, g.ship.y - BESTIARY_EXIT_POS.y) < 46) {
        interactBestiaryStation(g, { id: "bestiary_exit" });
    }
}
