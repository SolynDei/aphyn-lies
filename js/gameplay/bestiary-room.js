// Bestiario / Museo de Enemigos — Wide Gallery Room with 1-on-1 Live Combat Testing!
// Purely DOM-free & headless-testable in Node.js!

import { VoxelMap } from "../engine/voxel-map.js";
import { ENEMY_REGISTRY, HP_PER_HEART } from "../data/enemies-config.js";
import { rollUniqueSerial, updateRealityHazards } from "./reality-enemies.js";

// Wide spacious museum room (1920 x 1200 px!)
export const BESTIARY_W = 960;
export const BESTIARY_H = 600;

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

function ensureBestiaryRun(g) {
    const up = g.save?.upgrades || {};
    if (!g.run) {
        const maxHp = Math.max(120, (1 + (up.maxHp || 0) + (g.save?.unlockedWing ? 1 : 0)) * HP_PER_HEART * 2);
        const cd = Math.pow(0.91, up.skillCd || 0);
        g.run = {
            hp: maxHp, maxHp, gold: 0, goldGainMult: 1, kills: 0, elapsedSec: 0,
            tookDamage: false, minigameDoneThisRun: false,
            damageMult: 1 + (up.damage || 0) * 0.12,
            fireRateMult: Math.pow(0.91, up.fireRate || 0),
            moveSpeed: 370, offCdMult: cd, defCdMult: cd,
            railDmgMult: 1, shieldDurBonus: 0,
            accuracyFactor: Math.max(0.06, 1 - (up.accuracy || 0) * 0.185),
            accuracyRank: up.accuracy || 0,
            spreadTighten: Math.max(0.58, 1 - (up.accuracy || 0) * 0.08),
            projSpeedMult: 1 + (up.projSpeed || 0) * 0.13,
            bonusPierce: up.pierce || 0,
            bonusProjectiles: up.amount || 0,
            homingRate: 0, homingRank: up.homing || 0, allyDamageMult: 1,
            bonusIFrames: (up.armor || 0) * 0.25, armorRank: up.armor || 0,
            armorReduction: (up.armor || 0) * 3,
            lightRank: 4, lightHaloR: 400, lightOuterHalf: 1.0, lightDarkAlpha: 0, lightBoostAlpha: 0,
            nightVision: true, radarRank: 0, radarRange: 0, radarInterval: 2, boons: []
        };
    }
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

    for (const entry of BESTIARY_CATALOG) {
        const cfg = ENEMY_REGISTRY[entry.kind] || { name: entry.kind, radius: 18 };
        const isActive = g.bestiary?.activeKind === entry.kind;
        const zCol = entry.zone === 1 ? "#e5c158" : (entry.zone === 2 ? "#f596b8" : "#9ce6f2");

        stations.push({
            id: `bestiary_plinth_${entry.kind}`,
            propKind: "bestiary_plinth",
            enemyKind: entry.kind,
            zone: entry.zone,
            active: isActive,
            icon: "enemy",
            x: entry.x, y: entry.y,
            color: isActive ? "#ff5c72" : zCol,
            shortLabel: `${cfg.name} (Z${entry.zone})`,
            label: isActive ? "ACTIVO EN LA ARENA CENTRAL" : `${entry.role} · CLIC PARA PROBAR 1 vs 1`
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
                serialCode: serial?.serialCode || null,
                displayName: serial?.displayName || cfg.name
            });
        }
    }

    // Wide Exit Door right behind the player leading back to Refugio Lunar!
    stations.push({
        id: "bestiary_exit",
        propKind: "bestiary_exit",
        icon: "portal",
        x: 0, y: 495,
        color: "#9ce6f2",
        shortLabel: "SALIR AL REFUGIO",
        label: "PUERTA DE SALIDA DEL BESTIARIO"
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
    if (!st || !g.bestiary) return false;
    if (st.id === "bestiary_exit") {
        stopBestiaryDuel(g, false);
        g.runStageTransition?.(
            { kicker: "BESTIARIO", code: "REFUGIO", name: "REGRESO A LA BASE", variant: "is-pasillo" },
            () => g.enterRefugio(false, false)
        ) ?? g.enterRefugio?.(false, false);
        return true;
    }
    if (st.id.startsWith("bestiary_plinth_")) {
        const kind = st.enemyKind;
        if (g.bestiary.activeKind === kind) {
            stopBestiaryDuel(g, true);
            return true;
        }
        // Clear any previous duel enemy & spawn chosen enemy 1-on-1 in center gallery!
        g.realityHazards = [];
        g.bullets = [];
        g.pendingSpawns = [];
        if (g.run) g.run.hp = g.run.maxHp;
        const cfg = ENEMY_REGISTRY[kind] || { name: kind, radius: 18, hpMult: 1 };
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
