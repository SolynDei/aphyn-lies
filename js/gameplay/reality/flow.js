// Zona 3 — La Realidad: Pillar Defense, Intermissions, Ambient Spawns & Loop (DOM-free)
import { VoxelMap } from "../../engine/voxel-map.js";
import { persistSave } from "../../core/save.js";
import { ENEMY_REGISTRY, HP_PER_HEART } from "../../data/enemies-config.js";
import { getExploreSpeedMult, buildPasilloShopStock, createBaseRunStats } from "../../data/catalog.js";
import { unlockNewAchievements } from "../../data/achievements.js";
import { getRealityMusicKey } from "../../data/music-scores.js";
import { resetIntermissionGuests, decideIntermissionGuests } from "../hub/intermission-guests.js";
import { isRealityPortalUnlocked } from "../hub/refugio.js";
import { pushPickupPulse } from "../../ui/hud-and-scanner.js";
import { runLedShutterTransition } from "../../ui/reality-ui.js";
import { getRealityEnemyBaseHp, updateRealityHazards } from "../reality-enemies.js";
import { startDeuxBoss } from "../deux-boss.js";
import { startMinigameRoom } from "../minigame.js";
import { getRealityConsoleLines } from "../../dialogue/story/reality.js";
import {
    appendRealityEventStations, interactRealityEventStation, updateRealityEventsTick
} from "../reality-events.js";
import {
    PANEL_SZ, REALITY_W, REALITY_H, REALITY_HUB_W, REALITY_HUB_H, REALITY_WALL_TOP,
    PILLAR_INNER_R, PILLAR_MID_R, PILLAR_OUTER_R, PILLAR_START_CHARGE,
    PILLAR_INNER_RATE, PILLAR_MID_RATE, PILLAR_OUTER_RATE,
    PILLAR_KILL_CHARGE_BONUS, PILLAR_DRAIN_RATE, PILLAR_MAX_ENEMIES,
    REALITY_AMBIENT_CAPS, REALITY_AMBIENT_INTERVALS,
    REALITY_PART_CARDS, REALITY_PARTS
} from "./config.js";
import {
    createRealityState, buildRealityLamps, resolveRealitySolidCollisions,
    triggerDynamicPanelShift, shatterRandomPanelsOnPillarActivate
} from "./physics.js";

export function ensureRealityRun(g, directEntry = false) {
    const up = g.save?.upgrades || {};
    g.run = createBaseRunStats(g.save, {
        minHearts: 2,
        baseMoveSpeed: 455,
        startGold: directEntry ? 0 : (g.run?.gold || 0),
        lightHaloScale: [148, 184, 226, 274, 330],
        lightConeScale: [0.48, 0.57, 0.67, 0.79, 0.93],
        lightDarkScale: [0.85, 0.81, 0.77, 0.73, 0.68],
        radarRangeScale: [0, 340, 490, 660, 880],
        hpPerHeart: HP_PER_HEART,
        preserve: !directEntry ? g.run : null
    });
    if (directEntry) g.run.kills = 0;

    if (!Number.isFinite(g.run.moveSpeed) || g.run.moveSpeed <= 0) g.run.moveSpeed = 455;
    if (!Number.isFinite(g.run.offCdMult) || g.run.offCdMult <= 0) g.run.offCdMult = 1;
    if (!Number.isFinite(g.run.defCdMult) || g.run.defCdMult <= 0) g.run.defCdMult = 1;
    if (!Number.isFinite(g.run.accuracyFactor)) g.run.accuracyFactor = 1;
    if (!Number.isFinite(g.run.spreadTighten)) g.run.spreadTighten = 1;
    if (!Number.isFinite(g.run.allyDamageMult)) g.run.allyDamageMult = 1;
    const exploreMult = getExploreSpeedMult(g.save);
    g.run.baseExploreSpeed = Math.round(455 * (1 + (up.moveSpeed || 0) * 0.085) * exploreMult);
    g.run.baseCombatSpeed = Math.round(355 * (1 + (up.moveSpeed || 0) * 0.085));
    g.run.moveSpeed = g.run.baseExploreSpeed;
}

export function rebuildRealityStations(g) {
    const r = g.reality;
    if (!r) return;
    const clearedCount = r.pillars.filter((p) => p.state === "cleared").length;
    const totalCount = r.pillars.length;
    const list = [];

    for (const p of r.pillars) {
        const stState = p.state;
        const pct = Math.round(p.charge || 0);
        const shortState = stState === "cleared"
            ? "DESBLOQUEADO"
            : (stState === "cleanup" ? "LIMPIAR RESTANTES" : (stState === "active" ? `CARGANDO ${pct}%` : "DEFENDER"));
        list.push({
            id: p.id,
            propKind: "reality_pillar",
            pillarState: stState,
            charge: p.charge || 0,
            zoneStatus: p.zoneStatus || "idle",
            icon: stState === "cleared" ? "check" : "monolith",
            x: p.x, y: p.y,
            color: stState === "cleared" ? "#98dbab" : (stState === "cleanup" ? "#ffe28a" : (stState === "active" ? "#ff6c7c" : r.guideColor)),
            shortLabel: `${p.code} · ${shortState}`,
            label: stState === "cleared"
                ? "SEÑAL ESTABLE"
                : (stState === "cleanup" ? "100% · DERROTA LOS ENEMIGOS SUELTOS" : (stState === "active" ? "MANTENTE CERCA DEL PILAR" : p.label))
        });
    }

    list.push({
        id: "reality_exit",
        propKind: "reality_exit",
        unlocked: r.exitUnlocked,
        clearedCount,
        totalCount,
        icon: "portal",
        x: r.exitPos.x, y: r.exitPos.y,
        color: r.exitUnlocked ? "#9ce6f2" : "#7c7e8c",
        shortLabel: r.exitUnlocked
            ? (r.part < 3 ? "SALIDA ABIERTA" : "NÚCLEO DE SIMULACIÓN")
            : `SALIDA SELLADA (${clearedCount}/${totalCount})`,
        label: r.exitUnlocked
            ? (r.part < 3 ? "AVANZAR AL INTERMEDIO" : "FINALIZAR RECORRIDO (DEMO ZONA 3)")
            : "DEFIENDE LOS PILARES PARA ABRIR"
    });

    appendRealityEventStations(g, list);
    g.stations = list;
}

function queuePillarWave(g, pillar) {
    const r = g.reality;
    if (!r || !pillar || pillar.state !== "active") return;
    const alive = (g.enemies || []).filter((e) => e && !e.isAlly && !e.broken && !e.dying && e.hp > 0 && e.pillarId === pillar.id).length;
    const queued = (g.pendingSpawns || []).filter((sp) => sp.pillarId === pillar.id).length;
    if (alive + queued >= PILLAR_MAX_ENEMIES) return;

    const waves = pillar.waves || [["pilot_assault", "pilot_assault", "pilot_bastion"]];
    const kinds = waves[pillar.waveIndex % waves.length];
    pillar.waveIndex += 1;
    const slots = Math.min(kinds.length, PILLAR_MAX_ENEMIES - (alive + queued));
    const baseHp = getRealityEnemyBaseHp(r.part);

    for (let idx = 0; idx < slots; idx++) {
        const kind = kinds[idx];
        const ang = (Math.PI * 2 * idx) / Math.max(1, slots) + (pillar.waveIndex * 0.55);
        const dist = 225 + (idx % 2) * 58;
        const pos = {
            x: Math.max(-REALITY_W + 90, Math.min(REALITY_W - 90, pillar.x + Math.cos(ang) * dist)),
            y: Math.max(-REALITY_H + REALITY_WALL_TOP + 60, Math.min(REALITY_H - 90, pillar.y + Math.sin(ang) * dist))
        };
        resolveRealitySolidCollisions(r, pos, 22);
        const cfg = ENEMY_REGISTRY[kind] || { hpMult: 1 };
        g.pendingSpawns.push({
            x: pos.x, y: pos.y, kind,
            pillarId: pillar.id,
            hp: Math.round(baseHp * (cfg.hpMult || 1) * (g.run?.pactHpMult || 1)),
            timer: 0.45 + idx * 0.14,
            maxTimer: 0.85
        });
    }
}

// Always-active slow ambient enemies across all of Zona 3 (1-3 per batch, cap grows per Part!)
function queueAmbientRealityEnemies(g) {
    const r = g.reality;
    if (!r || !g.ship) return 0;
    const cap = REALITY_AMBIENT_CAPS[r.part] || 4;
    const aliveAmb = (g.enemies || []).filter((e) => e && e.isAmbient && !e.isAlly && !e.broken && !e.dying && e.hp > 0).length;
    const queuedAmb = (g.pendingSpawns || []).filter((sp) => sp.isAmbient).length;
    const roomLeft = cap - (aliveAmb + queuedAmb);
    if (roomLeft <= 0) return 0;

    const batchSize = Math.min(roomLeft, 1 + Math.floor(Math.random() * 3));
    const pool = r.part === 1
        ? ["pilot_assault", "pilot_assault", "pilot_bastion"]
        : (r.part === 2
            ? ["pilot_assault", "pilot_bastion", "pilot_sniper", "pilot_mortar"]
            : ["pilot_assault", "pilot_bastion", "pilot_sniper", "pilot_mortar", "pilot_blade", "pilot_pod"]);
    const baseHp = Math.round(getRealityEnemyBaseHp(r.part) * 0.85);

    for (let i = 0; i < batchSize; i++) {
        const kind = pool[Math.floor(Math.random() * pool.length)];
        const ang = Math.random() * Math.PI * 2;
        const dist = 340 + Math.random() * 190;
        const pos = {
            x: Math.max(-REALITY_W + 90, Math.min(REALITY_W - 90, g.ship.x + Math.cos(ang) * dist)),
            y: Math.max(-REALITY_H + REALITY_WALL_TOP + 60, Math.min(REALITY_H - 90, g.ship.y + Math.sin(ang) * dist))
        };
        resolveRealitySolidCollisions(r, pos, 22);
        const cfg = ENEMY_REGISTRY[kind] || { hpMult: 1 };
        g.pendingSpawns.push({
            x: pos.x, y: pos.y, kind,
            isAmbient: true,
            hp: Math.round(baseHp * (cfg.hpMult || 1) * (g.run?.pactHpMult || 1)),
            timer: 0.6 + i * 0.25,
            maxTimer: 1.0
        });
    }
    return batchSize;
}

export function startRealityZone(g, { directEntry = false, partNum = 1 } = {}) {
    ensureRealityRun(g, directEntry);
    const card = REALITY_PART_CARDS[partNum] || REALITY_PART_CARDS[1];
    runLedShutterTransition(g, card, () => enterRealityPart(g, partNum, { directEntry }));
}

export function enterRealityPart(g, partNum = 1, { directEntry = false } = {}) {
    const part = Math.max(1, Math.min(3, partNum || 1));
    ensureRealityRun(g, false);
    if (part === 1) resetIntermissionGuests(g.run, "z3");
    const cfg = REALITY_PARTS[part];

    g.mode = "COMBAT";
    g.arenaMode = "reality";
    g.dungeon = null;
    g.theater = null;
    g.deux = null;
    g.aftermath = null;
    g.pasilloState = null;
    g.scrollCamera = true;
    g.arenaW = REALITY_W;
    g.arenaH = REALITY_H;

    g.voxelMap = new VoxelMap(REALITY_W, REALITY_H, 16);
    g.voxelMap.generateOpenRoom(false, "bunker");
    g.voxelMap.lamps = [];
    g.voxelMap.rebuildCanvas();

    g.clearRoomObjects?.();
    g.events?.emit("boss:presentationReset");

    g.reality = createRealityState(part);
    g.realityHazards = [];
    g.voxelMap.lamps = buildRealityLamps(g.reality, cfg);
    g.rebuildRealityStations = () => rebuildRealityStations(g);
    rebuildRealityStations(g);

    g.ship.dead = false;
    g.ship.x = cfg.spawn.x;
    g.ship.y = cfg.spawn.y;
    g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;
    g.ship.angle = 0;
    g.ship.iFrames = 0.8;
    g.cam.x = g.ship.x;
    g.cam.y = Math.min(REALITY_H - 360, g.ship.y - 60);
    g.deathSeq = null;
    g.doorGraceTimer = 0.65;

    g.roomState = {
        floor: 3,
        room: part,
        isBossRoom: false,
        isMinigame: false,
        activeRoomType: "reality",
        wave: 1,
        maxWaves: 1,
        waveTimer: 999,
        cleared: true
    };

    if (g.save && (g.save.highestFloor || 1) < 3) {
        g.save.highestFloor = 3;
        persistSave(g.save);
    }
    if (unlockNewAchievements(g.save, g.run, g.events).length > 0) persistSave(g.save);

    g.audio?.playBgm?.(getRealityMusicKey(part, false));
    g.audio?.setMusicStems?.({ a: 1.0, b: 0.42, c: 0.0001, tempoMult: 1.0, rampSec: 0.55 });
    g.syncMobileButtons?.();
    g.syncHUD?.(true);
    g.syncCrtVisibility?.();
    g.ui?.toast?.(`LA REALIDAD · PARTE ${part === 1 ? "I" : (part === 2 ? "II" : "III")} — DEFIENDE LOS PILARES`);
}

export function enterRealityIntermission(g, intermissionNum = 1) {
    const num = Math.max(1, Math.min(3, Math.round(intermissionNum || 1)));
    ensureRealityRun(g, false);

    g.mode = "PASILLO";
    g.arenaMode = "reality_hub";
    g.dungeon = null;
    g.theater = null;
    g.reality = null;
    g.deux = null;
    g.aftermath = null;
    g.scrollCamera = false;
    g.arenaW = REALITY_HUB_W;
    g.arenaH = REALITY_HUB_H;

    g.voxelMap = new VoxelMap(REALITY_HUB_W, REALITY_HUB_H, 16);
    g.voxelMap.generateOpenRoom(false, "bunker");
    g.voxelMap.lamps = [];
    g.voxelMap.rebuildCanvas();

    g.clearRoomObjects?.();
    g.events?.emit("boss:presentationReset");

    g.ship.dead = false;
    g.ship.x = 0; g.ship.y = 128;
    g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;
    g.ship.angle = 0;
    g.cam.x = 0; g.cam.y = 0;
    g.doorGraceTimer = 0.65;

    const { hasM3R, hasSaphy, saphyHasReward } = decideIntermissionGuests(g.run, num, 3, { saphyAllowed: true, scope: "z3" });
    if (hasSaphy && num < 3 && g.run?.intermissionGuests?.z3) {
        g.run.intermissionGuests.z3.seenSaphyEarly = true;
    }
    g.pasilloState = {
        floor: 3,
        isRealityHub: true,
        intermission: num,
        rewardClaimed: false,
        boonClaimed: false,
        hasM3R,
        hasSaphy,
        saphyHasReward,
        shopStock: buildPasilloShopStock(g.run?.pactShopMult || 1),
        shopGreeted: false,
        shopBrokeCommented: false
    };

    const nextPart = num + 1;
    const isFinalThreshold = num >= 3;
    const nextName = isFinalThreshold ? "DEUX // EL ÚLTIMO ANTES DE TI" : (REALITY_PARTS[nextPart]?.shortName || "LA REALIDAD");
    const list = [
        {
            id: "reality_hub_door", propKind: "reality_inter_door", icon: "portal", x: 0, y: -96,
            color: isFinalThreshold ? "#ff8a5c" : (nextPart === 2 ? "#9ce6f2" : "#e5c158"),
            shortLabel: isFinalThreshold ? "CRUZAR HACIA DEUX" : `SALIR A PARTE ${nextPart === 2 ? "II" : "III"}`, label: nextName
        },
        {
            id: "reality_hub_heal", propKind: "reality_heal", claimed: false, icon: "heart", x: -244, y: 102,
            color: "#98dbab", shortLabel: "ESTACIÓN DE MANTENIMIENTO", label: "RECUPERAR +25% DE VIDA"
        },
        {
            id: "reality_hub_console", propKind: "reality_console", icon: "scan", x: 244, y: 102,
            color: isFinalThreshold ? "#ffe596" : "#9ce6f2",
            shortLabel: num === 1 ? "RACK DE PROYECCIÓN A" : (num === 2 ? "RACK DE PROYECCIÓN B" : "REGISTRO FINAL 04:17"),
            label: isFinalThreshold ? "LEER ÚLTIMA TRANSMISIÓN" : "EXAMINAR PANTALLAS TRASERAS"
        }
    ];
    if (hasSaphy) {
        list.push({
            id: "reality_hub_saphy", propKind: "saphy", icon: "saphy", x: -126, y: 24,
            color: "#e5c158", shortLabel: "SAPHYNIEL",
            label: saphyHasReward ? "HABLAR · RECIBIR BENDICIÓN" : "HABLAR CON SAPHYNIEL"
        });
    }
    if (hasM3R) {
        list.push({
            id: "reality_hub_shop", propKind: "shop", icon: "shop", x: 126, y: 24,
            color: "#dad4bb", shortLabel: "UNIDAD-M3R · TIENDA", label: "COMPRAR SUMINISTROS"
        });
    }
    g.stations = list;

    g.audio?.playBgm?.("pasillo");
    g.audio?.setMusicStems?.({ a: 0.85, b: 0.18, c: 0.0001, tempoMult: 0.92, rampSec: 0.55 });
    g.syncMobileButtons?.();
    g.syncHUD?.(true);
    g.syncCrtVisibility?.();
}

export function goToRealityIntermission(g, intermissionNum = 1) {
    const num = Math.max(1, Math.min(3, Math.round(intermissionNum || 1)));
    const key = num === 3 ? "int3" : (num === 2 ? "int2" : "int1");
    const card = REALITY_PART_CARDS[key];
    runLedShutterTransition(g, card, () => enterRealityIntermission(g, num));
}

export function getNextRealityTarget(reality) {
    if (!reality) return null;
    if (reality.activePillarId) {
        return reality.pillars.find((p) => p.id === reality.activePillarId) || null;
    }
    const nextPending = reality.pillars.find((p) => p.state === "locked");
    if (nextPending) return nextPending;
    return { id: "reality_exit", x: reality.exitPos.x, y: reality.exitPos.y, isExit: true };
}

export function activateRealityPillar(g, pillar) {
    const r = g.reality;
    if (!r || !pillar || pillar.state !== "locked" || r.activePillarId) return false;

    pillar.state = "active";
    pillar.charge = PILLAR_START_CHARGE;
    pillar.waveIndex = 0;
    pillar.waveTimer = Math.max(4.6, 6.2 - r.part * 0.55);
    pillar.zoneStatus = "inner";
    pillar.drainWarn = false;

    r.activePillarId = pillar.id;
    g.roomState.cleared = false;
    g.roomState.wave = 1;
    g.roomState.maxWaves = 1;

    // Dramatic screen shake + polyomino figures shutting down AND broken panels rising back up!
    const shift = triggerDynamicPanelShift(g, pillar, { isActivation: true });
    r.panelShiftTimer = 8.0;
    queuePillarWave(g, pillar);

    rebuildRealityStations(g);
    g.r2d?.spawnRing?.(pillar.x, pillar.y, r.guideColor, 200);
    g.r2d?.spawnParticles?.(pillar.x, pillar.y, r.guideColor, 24, 220);
    g.r2d?.addShake?.(18);
    g.r2d?.addChroma?.(7);
    g.r2d?.addFlash?.(0.26, "180, 238, 255");
    g.audio?.playSfx?.("door_lock");
    g.audio?.playSfx?.("glass");
    g.audio?.playBgm?.(getRealityMusicKey(r.part, true), { keepPhase: true });
    g.audio?.setMusicStems?.({ a: 0.90, b: 1.0, c: 0.78, tempoMult: 1.02, rampSec: 0.4 });
    g.syncHUD?.(false);
    g.ui?.toast?.(`${pillar.code} ACTIVADO · ${shift.shutting.length} CAYENDO / ${shift.rising.length} SUBIENDO`);
    return true;
}

export function failRealityPillar(g, pillar) {
    const r = g.reality;
    if (!r || !pillar) return;

    // Clear ONLY this pillar's defense enemies (ambient roamers keep roaming!)
    g.enemies = (g.enemies || []).filter((e) => e?.isAlly || e?.pillarId !== pillar.id);
    g.pendingSpawns = (g.pendingSpawns || []).filter((sp) => sp.pillarId !== pillar.id);
    g.bullets = (g.bullets || []).filter((b) => b?.friendly);

    pillar.state = "locked";
    pillar.charge = 0;
    pillar.waveIndex = 0;
    pillar.waveTimer = 0;
    pillar.zoneStatus = "idle";
    pillar.drainWarn = false;

    r.activePillarId = null;
    g.roomState.cleared = true;
    rebuildRealityStations(g);

    g.r2d?.spawnRing?.(pillar.x, pillar.y, "#ff5c72", 180);
    g.r2d?.addShake?.(7);
    g.audio?.beep?.(150, 0.25, "sawtooth", 0.05);
    g.audio?.playBgm?.(getRealityMusicKey(r.part, false), { keepPhase: true });
    g.audio?.setMusicStems?.({ a: 1.0, b: 0.42, c: 0.0001, tempoMult: 1.0, rampSec: 0.5 });
    g.syncHUD?.(false);
    g.ui?.toast?.(`${pillar.code} PERDIDO — TE ALEJASTE DEMASIADO`);
}

export function onRealityRoomCleared(g) {
    const r = g.reality;
    if (!r) return;

    for (let i = (g.bullets?.length || 0) - 1; i >= 0; i--) {
        if (!g.bullets[i]?.friendly) {
            g.r2d?.spawnParticles?.(g.bullets[i].x, g.bullets[i].y, r.guideColor, 5, 110);
            g.bullets.splice(i, 1);
        }
    }

    g.roomState.cleared = true;
    const pillar = r.pillars.find((p) => p.id === r.activePillarId);
    r.activePillarId = null;

    if (pillar) {
        pillar.state = "cleared";
        pillar.charge = 100;
        pillar.zoneStatus = "idle";
        pillar.drainWarn = false;
        const rewardMult = g.run?.pactRewardMult || 1;
        if (pillar.reward?.kind === "gold" && g.run) {
            const amt = Math.round(pillar.reward.amount * rewardMult);
            g.run.gold += amt;
            pushPickupPulse("gold", `+${amt}`, "gold");
        } else if (pillar.reward?.kind === "flower" && g.save) {
            const amt = Math.round(pillar.reward.amount * rewardMult);
            g.save.flores = (g.save.flores || 0) + amt;
            persistSave(g.save);
            pushPickupPulse("flower", `+${amt}`, "flower");
        }
        g.r2d?.spawnRing?.(pillar.x, pillar.y, "#98dbab", 150);
        g.r2d?.spawnParticles?.(pillar.x, pillar.y, "#98dbab", 20, 180);
    }

    const allDone = r.pillars.every((p) => p.state === "cleared");
    if (allDone && !r.exitUnlocked) {
        r.exitUnlocked = true;
        g.r2d?.spawnRing?.(r.exitPos.x, r.exitPos.y, "#9ce6f2", 200);
        g.ui?.toast?.(r.part < 3 ? "TODOS LOS PILARES LISTOS — SALIDA DESBLOQUEADA" : "NÚCLEO DESBLOQUEADO — VE AL PILAR DE SALIDA");
    } else if (pillar) {
        const left = r.pillars.filter((p) => p.state !== "cleared").length;
        g.ui?.toast?.(`${pillar.code} DESBLOQUEADO · FALTAN ${left}`);
    }

    rebuildRealityStations(g);
    if (unlockNewAchievements(g.save, g.run, g.events).length > 0) persistSave(g.save);
    g.audio?.playSfx?.("door_open");
    g.audio?.playBgm?.(getRealityMusicKey(r.part, false), { keepPhase: true });
    g.audio?.setMusicStems?.({ a: 1.0, b: 0.42, c: 0.0001, tempoMult: 1.0, rampSec: 0.55 });
    g.syncHUD?.(false);
}

export function unlockAllRealityPillars(g) {
    const r = g.reality;
    if (!r) return false;
    g.enemies = [];
    g.pendingSpawns = [];
    g.bullets = (g.bullets || []).filter((b) => b?.friendly);
    r.activePillarId = null;
    for (const p of r.pillars) {
        p.state = "cleared";
        p.charge = 100;
        p.zoneStatus = "idle";
    }
    r.exitUnlocked = true;
    g.roomState.cleared = true;
    rebuildRealityStations(g);
    if (unlockNewAchievements(g.save, g.run, g.events).length > 0) persistSave(g.save);
    g.audio?.playSfx?.("door_open");
    g.syncHUD?.(false);
    return true;
}

export function interactRealityStation(g, st) {
    if (!st) return false;
    if (st.id === "reality_portal") {
        if (st.locked || !isRealityPortalUnlocked(g.save)) {
            g.audio?.playSfx?.("door_lock");
            g.ui?.toast?.(g.save?.metIntro
                ? "Puerta sellada · Derrota al jefe de la Zona 2 para abrirla."
                : "Compuerta sellada · Sin energía.");
            return false;
        }
        g.ui?.toast?.("Viaje rápido a La Realidad (sin mejoras previas)");
        startRealityZone(g, { directEntry: true, partNum: 1 });
        return true;
    }
    if (st.id === "reality_hub_door") {
        const curInt = g.pasilloState?.intermission || 1;
        if (curInt >= 3) {
            runLedShutterTransition(
                g,
                { kicker: "ZONA 3 // EL ÚLTIMO ANTES DE TI", code: "DEUX", name: "DUELO EN LA PLAZA 04:17", variant: "" },
                () => startDeuxBoss(g, { startPhase: 1 })
            );
            return true;
        }
        const nextPart = Math.min(3, curInt + 1);
        if (
            g?.run
            && !g.run.minigameDoneThisRun
            && typeof g.getEquippedSkill === "function"
            && Math.random() < 0.35
        ) {
            runLedShutterTransition(
                g,
                { kicker: "ZONA 3 // BRECHA DE VUELO", code: `3-${nextPart}`, name: "BRECHA EN LA PROYECCIÓN", variant: "is-pasillo" },
                () => startMinigameRoom(g, 3, nextPart, { mode: "reality", partNum: nextPart })
            );
            return true;
        }
        startRealityZone(g, { directEntry: false, partNum: nextPart });
        return true;
    }
    if (st.id === "reality_hub_heal") {
        if (st.claimed) { g.ui?.toast?.("Ya usaste la estación de mantenimiento"); return true; }
        st.claimed = true;
        st.label = "ENERGÍA RESTAURADA";
        if (g.run) {
            const heal = Math.round(g.run.maxHp * 0.25);
            g.run.hp = Math.min(g.run.maxHp, g.run.hp + heal);
            g.ui?.toast?.(`+${heal} Vida restaurada`);
        }
        g.audio?.playSfx?.("crystal");
        g.r2d?.spawnRing?.(st.x, st.y, "#98dbab", 72);
        g.syncHUD?.(false);
        return true;
    }
    if (st.id === "reality_hub_console") {
        const num = g.pasilloState?.intermission || 1;
        g.ui?.showVN?.(
            getRealityConsoleLines(num),
            num === 1 ? "DETRÁS DE LAS PANTALLAS // NODO A" : (num === 2 ? "DETRÁS DE LAS PANTALLAS // NODO B" : "ÚLTIMO UMBRAL // NODO C")
        );
        return true;
    }

    const r = g.reality;
    if (!r) return false;

    if (st.id === "reality_exit") {
        if (!r.exitUnlocked) {
            const done = r.pillars.filter((p) => p.state === "cleared").length;
            g.ui?.toast?.(`Salida sellada (${done}/${r.pillars.length} pilares desbloqueados)`);
            g.audio?.beep?.(190, 0.08, "square", 0.03);
            return true;
        }
        if (r.part < 3) {
            goToRealityIntermission(g, r.part);
        } else {
            goToRealityIntermission(g, 3);
        }
        return true;
    }

    if (interactRealityEventStation(g, st, rebuildRealityStations)) return true;

    const pillar = r.pillars.find((p) => p.id === st.id);
    if (pillar) {
        if (pillar.state === "locked") {
            if (r.activePillarId) {
                g.ui?.toast?.("Termina primero el pilar activo");
                return true;
            }
            activateRealityPillar(g, pillar);
        } else if (pillar.state === "cleared") {
            g.ui?.toast?.(`${pillar.code} ya está desbloqueado`);
        }
        return true;
    }
    return false;
}

export function updateRealityTick(g, dt, rawDt) {
    const r = g.reality;
    if (!r || g.arenaMode !== "reality") return;

    r.guidePulseT += rawDt;
    updateRealityHazards(g, dt);

    // 1. Dynamic speed: brisk free exploration across 9984x6720, crisp dodge speed during pillar combat
    if (g.run) {
        const wantSpd = r.activePillarId ? (g.run.baseCombatSpeed || 355) : (g.run.baseExploreSpeed || 455);
        g.run.moveSpeed = wantSpd;
    }

    // 1.5 Tick animated screen transitions (glitch shutdown -> solid pit | rising subfloor slab -> walkable!)
    if (Array.isArray(r.panelEvents) && r.panelEvents.length) {
        let lockedNewSolid = false;
        for (let i = r.panelEvents.length - 1; i >= 0; i--) {
            const ev = r.panelEvents[i];
            ev.t += dt;
            if (ev.t >= ev.dur) {
                const wx = ev.cx * PANEL_SZ + PANEL_SZ / 2;
                const wy = ev.cy * PANEL_SZ + PANEL_SZ / 2;
                if (ev.phase === "shutting_down") {
                    r.brokenPanels.push({ cx: ev.cx, cy: ev.cy, level: ev.level || "full" });
                    lockedNewSolid = true;
                    g.r2d?.spawnRing?.(wx, wy, "#ff5c72", 74);
                    g.r2d?.spawnParticles?.(wx, wy, ev.level === "full" ? "#ff9b42" : "#9ce6f2", 12, 190);
                    g.r2d?.addShake?.(6);
                    g.audio?.playSfx?.("glass");
                } else {
                    g.r2d?.spawnRing?.(wx, wy, "#98dbab", 66);
                    g.r2d?.spawnParticles?.(wx, wy, "#9ce6f2", 8, 130);
                    g.audio?.beep?.(520, 0.045, "triangle", 0.025);
                }
                r.panelEvents.splice(i, 1);
            }
        }
        if (lockedNewSolid) {
            resolveRealitySolidCollisions(r, g.ship, 12);
            for (const e of (g.enemies || [])) {
                if (e && !e.broken && !e.dying) resolveRealitySolidCollisions(r, e, e.radius || 16);
            }
        }
    }

    // 2. Solid collision for player & ALL enemies (outer walls, broken LED panels, lake water, obstacles!)
    resolveRealitySolidCollisions(r, g.ship, 12);
    for (const e of (g.enemies || [])) {
        if (!e || e.broken || e.dying) continue;
        resolveRealitySolidCollisions(r, e, e.radius || 16);
    }

    // 2.5 Always-active slow ambient enemies across all of Zona 3 (regardless of pillar state!)
    r.ambientTimer = (r.ambientTimer ?? (REALITY_AMBIENT_INTERVALS[r.part] || 8)) - dt;
    if (r.ambientTimer <= 0) {
        r.ambientTimer = REALITY_AMBIENT_INTERVALS[r.part] || 8;
        queueAmbientRealityEnemies(g);
    }

    // 2.75 World events: Black Boxes, Caches, Secret Walls, Elite Monolith, Temporal Anomalies & Secondary Radar
    updateRealityEventsTick(g, dt, rawDt, rebuildRealityStations);

    // 3. Active Pillar Defense Charging (3 concentric rings, slower tension, drain far away, 100% cleanup!)
    if (!r.activePillarId) return;
    const pillar = r.pillars.find((p) => p.id === r.activePillarId);
    if (!pillar || pillar.state === "cleared") return;

    if (pillar.state === "active") {
        const dist = Math.hypot(g.ship.x - pillar.x, g.ship.y - pillar.y);
        if (dist <= PILLAR_INNER_R) {
            pillar.charge = Math.min(100, (pillar.charge || 0) + PILLAR_INNER_RATE * dt);
            pillar.zoneStatus = "inner";
            pillar.drainWarn = false;
        } else if (dist <= PILLAR_MID_R) {
            pillar.charge = Math.min(100, (pillar.charge || 0) + PILLAR_MID_RATE * dt);
            pillar.zoneStatus = "mid";
            pillar.drainWarn = false;
        } else if (dist <= PILLAR_OUTER_R) {
            pillar.charge = Math.min(100, (pillar.charge || 0) + PILLAR_OUTER_RATE * dt);
            pillar.zoneStatus = "outer";
            pillar.drainWarn = false;
        } else {
            pillar.charge = Math.max(0, (pillar.charge || 0) - PILLAR_DRAIN_RATE * dt);
            pillar.zoneStatus = "drain";
            if (!pillar.drainWarn) {
                pillar.drainWarn = true;
                g.ui?.toast?.(`¡REGRESA AL ${pillar.code}! PIERDE CARGA SI TE ALEJAS`);
                g.audio?.beep?.(220, 0.09, "square", 0.03);
            }
        }

        if (pillar.charge <= 0) {
            failRealityPillar(g, pillar);
            return;
        }

        if (pillar.charge >= 100) {
            completePillarCharge(g, pillar);
            return;
        }

        // Periodic shifting simulation floor while pillar is actively charging!
        r.panelShiftTimer = (r.panelShiftTimer ?? 8.0) - dt;
        if (r.panelShiftTimer <= 0) {
            r.panelShiftTimer = 8.0;
            triggerDynamicPanelShift(g, pillar, { isActivation: false });
        }

        const hostilesAlive = (g.enemies || []).some((e) => e && !e.isAlly && !e.broken && !e.dying && e.hp > 0 && e.pillarId === pillar.id);
        const queuedPillar = (g.pendingSpawns || []).some((sp) => sp.pillarId === pillar.id);
        if (!hostilesAlive && !queuedPillar) {
            pillar.waveTimer = Math.min(pillar.waveTimer, 1.4);
        }
        pillar.waveTimer -= dt;
        if (pillar.waveTimer <= 0) {
            pillar.waveTimer = Math.max(4.6, 6.2 - r.part * 0.55);
            queuePillarWave(g, pillar);
        }

        const st = g.stations?.find((s) => s.id === pillar.id);
        if (st) {
            st.charge = pillar.charge;
            st.zoneStatus = pillar.zoneStatus;
            st.shortLabel = `${pillar.code} · ${Math.round(pillar.charge)}%`;
        }
    }
}

function completePillarCharge(g, pillar) {
    pillar.charge = 100;
    pillar.state = "cleanup";
    pillar.zoneStatus = "cleanup";
    g.pendingSpawns = (g.pendingSpawns || []).filter((sp) => sp.pillarId !== pillar.id);
    g.r2d?.spawnRing?.(pillar.x, pillar.y, "#ffe28a", 210);
    g.audio?.playSfx?.("seal");
    const remaining = (g.enemies || []).some((e) => e && !e.isAlly && !e.broken && !e.dying && e.hp > 0 && e.pillarId === pillar.id);
    if (!remaining) {
        onRealityRoomCleared(g);
        return;
    }
    rebuildRealityStations(g);
    g.ui?.toast?.(`¡${pillar.code} AL 100%! ELIMINA A LOS ENEMIGOS RESTANTES DEL PILAR`);
}

export function onRealityPillarEnemyKilled(g, enemy) {
    const r = g?.reality;
    if (!r || !r.activePillarId || !enemy || enemy.isAlly) return false;
    const pillar = r.pillars?.find((p) => p.id === r.activePillarId);
    if (!pillar || pillar.state !== "active") return false;
    pillar.charge = Math.min(100, (pillar.charge || 0) + PILLAR_KILL_CHARGE_BONUS);
    g.r2d?.spawnFloatText?.(enemy.x, enemy.y - 18, `+${PILLAR_KILL_CHARGE_BONUS}%`, "#ffe28a", false);
    const st = g.stations?.find((s) => s.id === pillar.id);
    if (st) {
        st.charge = pillar.charge;
        st.shortLabel = `${pillar.code} · ${Math.round(pillar.charge)}%`;
    }
    if (pillar.charge >= 100) {
        completePillarCharge(g, pillar);
    }
    return true;
}

