// Bestiario / Museo de Enemigos — Wide Gallery Room with 1-on-1 Live Combat Testing!
// Purely DOM-free & headless-testable in Node.js!

import { VoxelMap } from "../engine/voxel-map.js";
import { ENEMY_REGISTRY, HP_PER_HEART } from "../data/enemies-config.js";
import { createBaseRunStats } from "../data/catalog.js";
import { rollUniqueSerial, updateRealityHazards } from "./reality-enemies.js";

// Wide spacious museum room (1920 x 1200 px!)
export const BESTIARY_W = 960;
export const BESTIARY_H = 600;

// Entrance doorway inside Refugio's Armería wing (south end of central rug)
export const ARMORY_BESTIARY_DOOR = { x: 722, y: 514 };
export const ARMORY_BESTIARY_RETURN = { x: 722, y: 462 };

export const BESTIARY_CATALOG = [
    // Row 1 (North) — Zona 1: El Tablero
    { kind: "chess_pawn", zone: 1, x: -330, y: -400, role: "Embestida rápida" },
    { kind: "chess_bishop", zone: 1, x: -110, y: -400, role: "Disparo diagonal ×4" },
    { kind: "chess_rook", zone: 1, x: 110, y: -400, role: "Blindada · Cruz pesada" },
    { kind: "chess_knight", zone: 1, x: 330, y: -400, role: "Salto y pisotón" },

    // Row 2 (West/East Galleries) — Zona 2: El Gran Teatro
    { kind: "theater_puppet", zone: 2, x: -740, y: -220, role: "Acto I · Títere" },
    { kind: "theater_bush", zone: 2, x: -740, y: -70, role: "Acto I · Arbusto" },
    { kind: "theater_sprite", zone: 2, x: -740, y: 80, role: "Acto I · Hada" },
    { kind: "theater_lantern", zone: 2, x: -740, y: 230, role: "Acto I · Farol" },
    { kind: "theater_guard", zone: 2, x: -560, y: 230, role: "Acto II · Guardia" },

    { kind: "theater_actor", zone: 2, x: 740, y: -220, role: "Acto II · Actor" },
    { kind: "theater_jester", zone: 2, x: 740, y: -70, role: "Acto II · Bufón" },
    { kind: "theater_cello", zone: 2, x: 740, y: 80, role: "Acto II · Violonchelo" },
    { kind: "theater_swan", zone: 2, x: 740, y: 230, role: "Acto III · Cisne" },
    { kind: "theater_chandelier", zone: 2, x: 560, y: 230, role: "Acto III · Candelabro" },

    // Row 3 (Featured Grand Gallery!) — Zona 3: La Realidad (Chasis Previos)
    { kind: "pilot_assault", zone: 3, x: -450, y: -175, role: "Ráfaga · Asalto" },
    { kind: "pilot_bastion", zone: 3, x: -270, y: -175, role: "Escudo frontal · Flanqueo" },
    { kind: "pilot_sniper", zone: 3, x: -90, y: -175, role: "Láser · Railgun" },
    { kind: "pilot_mortar", zone: 3, x: 90, y: -175, role: "Artillería · Mortero" },
    { kind: "pilot_blade", zone: 3, x: 270, y: -175, role: "Dash · Corte retardado" },
    { kind: "pilot_pod", zone: 3, x: 450, y: -175, role: "Soporte · Escudo/Cura" }
];

export const BESTIARY_KIND_SET = new Set(BESTIARY_CATALOG.map((c) => c.kind));

export function getBestiaryEntryState(save, kind) {
    if (!save || !kind) return "unseen";
    if (save.enemiesDefeated?.[kind]) return "defeated";
    if (save.enemiesSeen?.[kind]) return "seen";
    return "unseen";
}

export function getBestiaryProgress(save) {
    let seen = 0;
    let defeated = 0;
    for (const entry of BESTIARY_CATALOG) {
        const st = getBestiaryEntryState(save, entry.kind);
        if (st === "defeated") { seen++; defeated++; }
        else if (st === "seen") { seen++; }
    }
    return { seen, defeated, total: BESTIARY_CATALOG.length };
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
    const changed = !save.enemiesDefeated[kind] || !save.enemiesSeen[kind];
    save.enemiesSeen[kind] = true;
    save.enemiesDefeated[kind] = true;
    return changed;
}

export function unlockAllBestiaryEntries(save) {
    if (!save) return;
    if (!save.enemiesSeen || typeof save.enemiesSeen !== "object") save.enemiesSeen = {};
    if (!save.enemiesDefeated || typeof save.enemiesDefeated !== "object") save.enemiesDefeated = {};
    for (const entry of BESTIARY_CATALOG) {
        save.enemiesSeen[entry.kind] = true;
        save.enemiesDefeated[entry.kind] = true;
    }
}

export function resetBestiaryEntries(save) {
    if (!save) return;
    save.enemiesSeen = {};
    save.enemiesDefeated = {};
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
    g.events?.emit("boss:presentationReset");

    g.bestiary = {
        activeKind: null,
        duelEnemy: null
    };

    g.ship.dead = false;
    g.ship.x = 0; g.ship.y = 320;
    g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;
    g.ship.angle = 0;
    g.cam.x = 0; g.cam.y = 140;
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
    g.ui?.toast?.("BESTIARIO // ACÉRCATE A CUALQUIER PEDESTAL PARA ACTIVARLO 1 vs 1");
}

export function rebuildBestiaryRoom(g) {
    const stations = [];
    const showcaseEnemies = [];
    const progress = getBestiaryProgress(g.save);
    if (g.bestiary) g.bestiary.progress = progress;

    for (const entry of BESTIARY_CATALOG) {
        const cfg = ENEMY_REGISTRY[entry.kind] || { name: entry.kind, radius: 18 };
        const isActive = g.bestiary?.activeKind === entry.kind;
        const discoveryState = getBestiaryEntryState(g.save, entry.kind);
        const isUnseen = discoveryState === "unseen";
        const isSeen = discoveryState === "seen";
        const zCol = entry.zone === 1 ? "#e5c158" : (entry.zone === 2 ? "#f596b8" : "#9ce6f2");
        const plinthCol = isActive ? "#ff5c72" : (isUnseen ? "#565e75" : (isSeen ? "#9aa6bc" : zCol));

        stations.push({
            id: `bestiary_plinth_${entry.kind}`,
            propKind: "bestiary_plinth",
            enemyKind: entry.kind,
            zone: entry.zone,
            active: isActive,
            discoveryState,
            icon: isUnseen ? "lock" : "enemy",
            x: entry.x, y: entry.y,
            color: plinthCol,
            shortLabel: isUnseen ? "???" : `${cfg.name} (Z${entry.zone})`,
            label: isActive
                ? "ACTIVO EN LA ARENA CENTRAL"
                : (isUnseen
                    ? "NO AVISTADO · BLOQUEADO"
                    : (isSeen
                        ? "VISTO · DERROTALO EN COMBATE PARA DUELAR"
                        : `${entry.role} · CLIC PARA PROBAR 1 vs 1`))
        });

        // Frozen display specimen standing peacefully on its plinth when not dueling!
        if (!isActive) {
            const serial = entry.kind.startsWith("pilot_") ? rollUniqueSerial({ enemies: showcaseEnemies }, entry.kind) : null;
            showcaseEnemies.push({
                kind: entry.kind,
                x: entry.x, y: entry.y - 4,
                radius: cfg.radius || 18,
                hp: 9999, maxHp: 9999,
                hitFlash: 0, squashX: 1, squashY: 1,
                faceAng: Math.PI / 2,
                aimX: 0, aimY: 1,
                visibleInLight: true, hasLOS: true,
                museumDisplay: true,
                discoveryState,
                serialCode: isUnseen ? null : (serial?.serialCode || null),
                displayName: isUnseen ? "???" : (serial?.displayName || cfg.name)
            });
        }
    }

    // Wide Exit Door right behind the player leading back to the Armería!
    stations.push({
        id: "bestiary_exit",
        propKind: "bestiary_exit",
        icon: "portal",
        x: 0, y: 495,
        color: "#9ce6f2",
        shortLabel: "VOLVER A LA ARMERÍA",
        label: "PUERTA DE REGRESO A LA ARMERÍA"
    });

    g.stations = stations;
    g.enemies = g.bestiary?.duelEnemy ? [g.bestiary.duelEnemy, ...showcaseEnemies] : showcaseEnemies;
}

export function stopBestiaryDuel(g, announce = false) {
    if (!g.bestiary) return;
    g.bestiary.activeKind = null;
    g.bestiary.duelEnemy = null;
    g.realityHazards = [];
    g.bullets = [];
    g.pendingSpawns = [];
    g.roomState.cleared = true;
    if (g.run) g.run.hp = g.run.maxHp;
    rebuildBestiaryRoom(g);
    g.syncHUD?.(false);
    if (announce) g.ui?.toast?.("Duelo finalizado · Museo en modo exhibición");
}

export function interactBestiaryStation(g, st) {
    if (!st) return false;
    if (st.id === "bestiary_door") {
        if (!g.save?.unlockedWing && !g.debug?.unlocked) {
            g.ui?.toast?.("Desbloquea la Armería para acceder a la Sala del Bestiario");
            return true;
        }
        g.runStageTransition?.(
            { kicker: "ARMERÍA", code: "MUSEO", name: "SALA DEL BESTIARIO", variant: "is-pasillo" },
            () => enterBestiaryRoom(g)
        ) ?? enterBestiaryRoom(g);
        return true;
    }
    if (!g.bestiary) return false;
    if (st.id === "bestiary_exit") {
        stopBestiaryDuel(g, false);
        g.runStageTransition?.(
            { kicker: "BESTIARIO", code: "ARMERÍA", name: "REGRESO A LA ARMERÍA", variant: "is-pasillo" },
            () => g.enterRefugio(false, false, { spawnAt: "armory_bestiary" })
        ) ?? g.enterRefugio?.(false, false, { spawnAt: "armory_bestiary" });
        return true;
    }
    if (st.id.startsWith("bestiary_plinth_")) {
        const kind = st.enemyKind;
        if (g.bestiary.activeKind === kind) {
            stopBestiaryDuel(g, true);
            return true;
        }
        const dState = getBestiaryEntryState(g.save, kind);
        const cfg = ENEMY_REGISTRY[kind] || { name: kind, radius: 18, hpMult: 1 };
        if (dState === "unseen") {
            g.audio?.playSfx?.("door_lock");
            g.ui?.toast?.("No avistado · Encuéntralo en combate para registrarlo");
            return true;
        }
        if (dState === "seen") {
            g.audio?.playSfx?.("door_lock");
            g.ui?.toast?.(`${cfg.name} · Derrotalo en combate para desbloquear su duelo`);
            return true;
        }
        // Clear any previous duel enemy & spawn chosen enemy 1-on-1 in center gallery!
        g.realityHazards = [];
        g.bullets = [];
        g.pendingSpawns = [];
        if (g.run) g.run.hp = g.run.maxHp;
        const baseHp = kind.startsWith("pilot_") ? 260 : (kind.startsWith("theater_") ? 170 : 100);
        const serial = kind.startsWith("pilot_") ? rollUniqueSerial({ enemies: [] }, kind) : null;
        const duel = {
            kind,
            x: 0, y: 80,
            vx: 0, vy: 0, kbX: 0, kbY: 0,
            squashX: 1, squashY: 1, hitFlash: 0, stunTimer: 0,
            radius: cfg.radius || 18,
            hp: Math.round(baseHp * (cfg.hpMult || 1)),
            maxHp: Math.round(baseHp * (cfg.hpMult || 1)),
            fireTimer: 0.9, actionTimer: 1.0,
            telegraph: 0, heavyWindup: 0, dashTimer: 0, jumpTimer: 0, jumpOffset: 0,
            faceAng: Math.PI / 2, aimX: 0, aimY: 1,
            orbitDir: 1,
            hasLOS: true, visibleInLight: true,
            isBestiaryDuel: true,
            serialCode: serial?.serialCode || null,
            displayName: serial?.displayName || cfg.name
        };
        g.bestiary.activeKind = kind;
        g.bestiary.duelEnemy = duel;
        g.roomState.cleared = false;
        g.ship.x = 0; g.ship.y = 320;
        rebuildBestiaryRoom(g);
        g.r2d?.spawnRing?.(0, 80, "#ff5c72", 95);
        g.audio?.playSfx?.("door_lock");
        g.syncHUD?.(false);
        g.ui?.toast?.(`DUELO ACTIVADO: ${duel.displayName}`);
        return true;
    }
    return false;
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

    // If duel enemy was defeated, automatically return to peaceful museum mode!
    if (g.bestiary.duelEnemy && (!g.enemies.includes(g.bestiary.duelEnemy) || g.bestiary.duelEnemy.hp <= 0)) {
        stopBestiaryDuel(g, true);
    }

    // Walking right into the Exit Door behind you always stops duel and leaves!
    if (g.doorGraceTimer <= 0 && Math.hypot(g.ship.x - 0, g.ship.y - 495) < 48) {
        interactBestiaryStation(g, { id: "bestiary_exit" });
    }
}
