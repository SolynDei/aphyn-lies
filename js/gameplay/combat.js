// Slim Combat & Semi-Open Dungeon Run Orchestrator (js/gameplay/combat.js)
// Delegates spawning to ./combat/spawning.js, damage/loot to ./combat/damage-and-loot.js,
// weapons to weapons.js, 1-slot skills to skills.js, and bullet physics to projectiles.js!

import { VoxelMap, CELL_WALL } from "../engine/voxel-map.js";
import { persistSave } from "../core/save.js";
import { SKILL_COOLDOWNS, createBaseRunStats } from "../data/catalog.js";
import { applyCommonGiftBuffsToRun } from "../data/common-gifts.js";
import { unlockNewAchievements } from "../data/achievements.js";
import { HP_PER_HEART } from "../data/enemies-config.js";
import { getSecretFinaleChoiceDialogue } from "../dialogue/endings.js";
import { updateRoomProps, claimSecretCache } from "./interactables.js";
import { updateMinigame } from "./minigame.js";
import { updateEnemies } from "./enemies-ai.js";
import { BOSS_ARENA_W, BOSS_ARENA_H, tileToWorld } from "./chess-boss.js";
import { DUNGEON_W, DUNGEON_H, MAX_LEVELS_PER_ZONE, generateZoneDungeon, findRoomContainingPoint, setRoomLockdown } from "./dungeon-gen.js";
import { interactStation } from "./hub-zones.js";
import { getRoomCardInfo } from "../ui/menus.js";
import { updateTheaterTick, onTheaterRoomCleared, startPrincessDeathCinematic } from "./theater-mode.js";
import { triggerChessBossAftermath } from "./boss-aftermath.js";
import { updateRealityTick, onRealityRoomCleared, onRealityPillarEnemyKilled } from "./reality-mode.js";
import { updateDeuxTick } from "./deux-boss.js";
import { onRealityEnemyKilled } from "./reality-events.js";
import { updateBestiaryTick, markEnemyDefeated, checkVisibleEnemiesSeen } from "./bestiary-room.js";
import { hideNarrator } from "../ui/theater-ui.js";
import { updatePrimaryWeaponInput, firePrimaryWeapon, throwChargedLance, fireKatanaSlash, firePodVolley } from "./weapons.js";
import { fireEquippedSkill, releaseEquippedSkill, fireOffensiveSkill, fireDefensiveSkill, updateGreatswordSkill, triggerChronoShatter } from "./skills.js";
import { updateBullets } from "./projectiles.js";
import { WAVE_TIMEOUT_SEC, startMonolithChallenge, queueWaveTelegraphs, addEnemy, spawnFloorBoss } from "./combat/spawning.js";
import { damageEnemy, damagePlayer, maybeDropZoneSkillPart, openRewardChest } from "./combat/damage-and-loot.js";

// Re-export modular entrypoints for clean backwards compatibility
export {
    firePrimaryWeapon, throwChargedLance, fireKatanaSlash, firePodVolley,
    fireEquippedSkill, releaseEquippedSkill, fireOffensiveSkill, fireDefensiveSkill,
    startMonolithChallenge, queueWaveTelegraphs, addEnemy, spawnFloorBoss,
    damageEnemy, damagePlayer, maybeDropZoneSkillPart, openRewardChest
};

const BOSS_W = 620, BOSS_H = 360;

export function startRun(g) {
    g.save.attempts += 1;
    const hasBribe = g.save.bribeActive;
    g.save.bribeActive = false;
    const hasPetalBuff = Boolean(g.save.petalGiftBonusActive);
    g.save.petalGiftBonusActive = false;
    const ghBlessing = g.save.greenhouseBlessing || null;
    g.save.greenhouseBlessing = null;
    const queuedGiftBuffs = Array.isArray(g.save.activeGiftBuffs) ? [...g.save.activeGiftBuffs] : [];
    g.save.activeGiftBuffs = [];

    if (Array.isArray(g.save.garden)) {
        for (const p of g.save.garden) {
            if (p.stage >= 1 && p.stage < 3) {
                if (p.watered) p.wasWatered = true;
                p.stage = Math.min(3, p.stage + (p.watered ? 2 : 1));
                p.watered = false;
            }
        }
    }
    persistSave(g.save);

    g.run = createBaseRunStats(g.save, { hasBribe, hpPerHeart: HP_PER_HEART });
    g.ship.offCd = 0; g.ship.defCd = 0;
    g.ship.gsCharging = false; g.ship.gsCharge = 0;
    g.wasSkillCooling = false;
    if (hasPetalBuff) {
        g.ship.shieldTimer = Math.max(g.ship.shieldTimer || 0, 3.5);
        g.ui?.toast?.("Pétalo Lunar: ánimo restaurado (+Escudo inicial)", 2800);
    }
    if (ghBlessing === "aurora") {
        g.run.gold = (g.run.gold || 0) + 25;
        g.ui?.toast?.("Bendición Aurora: +25 Oro inicial", 3000);
    } else if (ghBlessing === "eclipse") {
        g.ship.shieldTimer = Math.max(g.ship.shieldTimer || 0, 3.5);
        g.ui?.toast?.("Bendición Eclipse: +3.5s de Escudo inicial", 3000);
    }
    if (queuedGiftBuffs.length > 0) {
        const labels = applyCommonGiftBuffsToRun(g.run, g.ship, queuedGiftBuffs);
        if (labels.length > 0) {
            g.ui?.toast?.(`Obsequios activos: ${labels.join(" · ")}`, 3400);
        }
    }
    // Hard cap on combined start-of-run shields so Petal + Eclipse + Broche never stack to 17.5s!
    if ((g.ship.shieldTimer || 0) > 3.5) {
        g.ship.shieldTimer = 3.5;
    }
    g.events.emit("onRunStarted", { run: g.run });
    if (unlockNewAchievements(g.save, g.run, g.events).length > 0) persistSave(g.save);

    loadRoom(g, 1, 1, false);
}

export function loadRoom(g, floor, room, isBossRoom = false) {
    const zone = Math.max(1, Math.min(3, floor || 1));
    const level = Math.max(1, Math.min(MAX_LEVELS_PER_ZONE, room || 1));

    g.mode = "COMBAT";
    g.ship.dead = false; g.ship.gsCharging = false; g.ship.gsCharge = 0;
    g.deathSeq = null; g.theater = null; g.reality = null; g.deux = null; g.bestiary = null; g.aftermath = null;
    g.realityHazards = []; hideNarrator();
    g.activeFlares = []; g.delayedSlashes = []; g.chronoTimer = 0;
    if (zone > (g.save.highestFloor || 1)) {
        g.save.highestFloor = zone;
        persistSave(g.save);
    }
    g.clearRoomObjects();
    g.events?.emit("boss:presentationReset");

    if (isBossRoom) {
        g.dungeon = null; g.pasilloState = null; g.scrollCamera = false;
        const isChessBossArena = (zone === 1 || zone === 2);
        g.arenaW = isChessBossArena ? BOSS_ARENA_W : BOSS_W;
        g.arenaH = isChessBossArena ? BOSS_ARENA_H : BOSS_H;
        g.arenaMode = isChessBossArena ? "chess" : "combat";

        g.voxelMap = new VoxelMap(g.arenaW, g.arenaH, isChessBossArena ? 16 : 10);
        g.voxelMap.generateOpenRoom(false, isChessBossArena ? "chess" : "bunker");

        if (isChessBossArena) {
            for (const pc of [-5, 4]) {
                for (const pr of [-2, 1]) {
                    const wPos = tileToWorld(pc, pr);
                    const c0 = Math.floor((wPos.x - 32 + g.voxelMap.arenaW) / 16);
                    const r0 = Math.floor((wPos.y - 32 + g.voxelMap.arenaH) / 16);
                    for (let dr = 0; dr < 4; dr++) {
                        for (let dc = 0; dc < 4; dc++) g.voxelMap.setCellRaw(c0 + dc, r0 + dr, CELL_WALL, 2);
                    }
                }
            }
            g.voxelMap.lamps.push(
                { anchorC: 1, anchorR: 1, x: 32, y: -224, nx: 0, ny: 1, radius: 260, flickerPhase: 0.2, broken: false },
                { anchorC: 1, anchorR: 1, x: -288, y: -96, nx: 1, ny: 0, radius: 210, flickerPhase: 1.1, broken: false },
                { anchorC: 1, anchorR: 1, x: 288, y: -96, nx: -1, ny: 0, radius: 210, flickerPhase: 2.3, broken: false },
                { anchorC: 1, anchorR: 1, x: -288, y: 96, nx: 1, ny: 0, radius: 210, flickerPhase: 3.4, broken: false },
                { anchorC: 1, anchorR: 1, x: 288, y: 96, nx: -1, ny: 0, radius: 210, flickerPhase: 4.5, broken: false }
            );
        } else {
            for (const sx of [-240, 240]) {
                for (const sy of [-120, 120]) {
                    const pc = g.voxelMap.worldToCell(sx, sy);
                    for (let dr = -2; dr <= 2; dr++) {
                        for (let dc = -2; dc <= 2; dc++) {
                            if (Math.abs(dc) + Math.abs(dr) < 4) g.voxelMap.setCellRaw(pc.c + dc, pc.r + dr, CELL_WALL, 2);
                        }
                    }
                }
            }
        }
        g.voxelMap.rebuildCanvas();

        g.roomState = {
            floor: zone, room: level, isBossRoom: true, isMinigame: false,
            activeRoomType: "boss", wave: 1, maxWaves: 1, waveTimer: WAVE_TIMEOUT_SEC, cleared: false
        };

        const playerStart = isChessBossArena ? tileToWorld(0, 3) : { x: 0, y: g.arenaH - 82 };
        g.ship.x = playerStart.x; g.ship.y = playerStart.y;
        g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;
        g.ship.angle = 0; g.ship.iFrames = 0.9; g.cam.x = 0; g.cam.y = 0;

        primeSkillCooldownOnEnter(g);
        g.syncMobileButtons();
        g.audio.playBgm("boss");
        spawnFloorBoss(g, zone);
        g.saveRunCheckpoint("dungeon_level", { zone, level: MAX_LEVELS_PER_ZONE, isBoss: true }, false);
        g.syncHUD(true); g.syncCrtVisibility();
        return;
    }

    g.scrollCamera = true; g.arenaW = DUNGEON_W; g.arenaH = DUNGEON_H;
    g.arenaMode = zone === 1 ? "chess" : "combat";

    const dng = generateZoneDungeon(g, zone, level);
    const startRm = dng.rooms[dng.startRoomId];
    g.roomState = {
        floor: zone, room: level, isBossRoom: false, isMinigame: false,
        activeRoomType: "start", wave: 0, maxWaves: 2, waveTimer: WAVE_TIMEOUT_SEC, cleared: true
    };
    g.ship.x = startRm.cx; g.ship.y = startRm.cy + 24;
    g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;
    g.ship.angle = 0; g.ship.iFrames = 0.7; g.cam.x = g.ship.x; g.cam.y = g.ship.y;
    g.doorGraceTimer = 0.55;
    Object.values(startRm.neighbors).forEach((nbId) => { if (dng.rooms[nbId]) dng.rooms[nbId].discovered = true; });

    primeSkillCooldownOnEnter(g);
    g.syncMobileButtons();
    g.audio.playBgm(zone === 1 ? "combat_f1" : (zone === 2 ? "combat_f2" : "combat_f3"));
    g.saveRunCheckpoint("dungeon_level", { zone, level, isBoss: false }, false);
    g.syncHUD(true); g.syncCrtVisibility();
}

function primeSkillCooldownOnEnter(g) {
    const sk = g.getEquippedSkill();
    if (!sk) {
        g.ship.offCd = 0; g.ship.defCd = 0; g.ship.skillReadyPct = 1;
        g.wasSkillCooling = false;
        return;
    }
    const maxCd = (SKILL_COOLDOWNS[sk] || 8) * (sk === "shield" ? (g.run?.defCdMult || 1) : (g.run?.offCdMult || 1));
    g.ship.offMaxCd = SKILL_COOLDOWNS[sk] || 8;
    if (g.ship.offCd <= 0) g.ship.offCd = maxCd * 0.45;
    g.wasSkillCooling = true;
}

function beginDungeonRoomCombat(g, rm) {
    const { zone } = g.dungeon;
    g.dungeon.activeRoomId = rm.id;
    rm.visited = true; rm.discovered = true; rm.wave = 1;
    g.roomState.cleared = false; g.roomState.activeRoomType = rm.type;
    g.roomState.wave = 1; g.roomState.maxWaves = rm.maxWaves; g.roomState.waveTimer = WAVE_TIMEOUT_SEC;

    setRoomLockdown(g, rm, true);
    g.r2d.addShake(4.8); g.r2d.addChroma(3.5);
    g.audio.playSfx("door_lock");
    g.audio.playBgm(rm.type === "miniboss" ? "miniboss" : (zone === 1 ? "combat_f1" : (zone === 2 ? "combat_f2" : "combat_f3")));
    queueWaveTelegraphs(g, 1, rm);
    g.syncHUD(false); g.syncMobileButtons();
}

export function onRoomCleared(g) {
    if (g.arenaMode === "theater") { onTheaterRoomCleared(g); return; }
    if (g.arenaMode === "reality") { onRealityRoomCleared(g); return; }
    g.roomState.cleared = true;
    g.audio.playSfx("door_open");
    g.events.emit("onRoomCleared", { roomState: g.roomState });
    if (unlockNewAchievements(g.save, g.run, g.events).length > 0) persistSave(g.save);

    for (let i = g.enemies.length - 1; i >= 0; i--) {
        const e = g.enemies[i];
        if (e && e.isAlly) { g.r2d.spawnParticles(e.x, e.y, "#6ee7ff", 10, 145); g.enemies.splice(i, 1); }
    }

    let clearedBullets = 0;
    for (let i = g.bullets.length - 1; i >= 0; i--) {
        const b = g.bullets[i];
        if (b && !b.friendly) {
            g.r2d.spawnParticles(b.x, b.y, b.big ? "#e5c158" : "#ff4455", 6, 130);
            g.r2d.spawnRing(b.x, b.y, "#ff4455", 22);
            g.bullets.splice(i, 1); clearedBullets++;
        }
    }
    if (clearedBullets > 0) g.audio.playSfx("parry");

    if (g.roomState.isMinigame) {
        g.enemies = [];
        if (Array.isArray(g.pendingSpawns)) g.pendingSpawns = [];
        g.doors = [];
        const exitX = g.arenaW - 95;
        g.stations.push({
            id: "minigame_exit", propKind: "portal", icon: "portal", x: exitX, y: 0,
            color: "#9ce6f2", shortLabel: "SALIDA DE BRECHA", label: "CONTINUAR INCURSIÓN",
            continuation: g.minigame?.continuation || null
        });
        g.r2d?.spawnRing?.(exitX, 0, "#9ce6f2", 110);
        g.r2d?.spawnParticles?.(exitX, 0, "#ffe596", 16, 170);
        g.doorGraceTimer = 0.55;
        g.syncHUD?.(false); g.syncMobileButtons?.();
        return;
    }

    if ((g.run?.escotillaRoomClearHeal || 0) > 0 && g.run.hp < g.run.maxHp) {
        const sHeal = g.run.escotillaRoomClearHeal;
        g.run.hp = Math.min(g.run.maxHp, g.run.hp + sHeal);
        g.r2d?.spawnFloatText?.(g.ship.x, g.ship.y - 26, `+${sHeal} SUTURA`, "#a4f0c4", false);
        g.r2d?.spawnParticles?.(g.ship.x, g.ship.y, "#a4f0c4", 8, 120);
        g.syncHUD?.(false);
    }

    if (g.roomState.isBossRoom) {
        maybeDropZoneSkillPart(g, 0, 0, true);
        g.slowMoTimer = 0.7; g.r2d.addFlash(0.45, "255, 245, 215");
        const curZone = g.roomState.floor || 1;
        setTimeout(() => {
            if (g.mode !== "COMBAT") return;
            if (curZone === 1) triggerChessBossAftermath(g);
            else if (curZone < 3) g.runStageTransition(getRoomCardInfo(curZone + 1, 1, false), () => g.loadRoom(curZone + 1, 1, false));
            else g.triggerVictory("normal");
        }, 900);
        return;
    }

    const rm = g.dungeon ? g.dungeon.rooms[g.dungeon.activeRoomId] : null;
    const isMonolith = rm?.type === "monolith";
    if (g.roomProps?.length) {
        for (const p of g.roomProps) {
            if (rm && p.roomId !== undefined && p.roomId !== rm.id) continue;
            if (p.kind === "trap") { p.disabled = true; p.state = "idle"; p.timer = 999; }
            else if (p.kind === "barrel" && !p.exploded) { p.exploded = true; g.r2d.spawnParticles(p.x, p.y, "#dcd6c2", 7, 110); }
        }
    }
    if (rm) {
        rm.cleared = true;
        if (isMonolith) {
            rm.monolithState = "cleared";
            const mSt = g.stations.find((s) => s.roomId === rm.id && s.propKind === "monolith_altar");
            if (mSt) { mSt.monolithActive = false; mSt.label = "DESAFÍO SUPERADO"; }
            g.audio.playBgm((g.dungeon.zone === 1) ? "combat_f1" : (g.dungeon.zone === 2 ? "combat_f2" : "combat_f3"));
        } else {
            g.dungeon.clearedCombatCount += 1;
        }
        setRoomLockdown(g, rm, false);
        g.r2d.addFlash(0.14, "215, 242, 255");
    }

    const isMb = rm?.type === "miniboss";
    const cx = rm ? rm.cx : g.ship.x, cy = rm ? rm.cy : g.ship.y;
    const cSpot = rm
        ? g.voxelMap.findClearSpotInRect(rm.cx - rm.halfW + 38, rm.cy - rm.halfH + 38, rm.cx + rm.halfW - 38, rm.cy + rm.halfH - 38, 30)
        : g.voxelMap.findNearestClearSpot(g.ship.x + (g.ship.x > cx ? -78 : 78), g.ship.y + (g.ship.y > cy ? -52 : 52), 36);

    const chestTier = isMonolith ? "elite" : (isMb ? "special" : "normal");
    g.chest = { x: cSpot.x, y: cSpot.y, opened: false, isSpecial: isMb || isMonolith, tier: chestTier, openT: 0 };
    if (isMonolith) g.ui.toast("¡Desafío del Monolito superado! Cofre de Élite desbloqueado.");
    const spawnCol = chestTier === "elite" ? "#ff7e98" : (chestTier === "special" ? "#38bdf8" : "#e5c158");
    g.r2d.spawnRing(cSpot.x, cSpot.y, spawnCol, chestTier === "elite" ? 104 : 85);
    g.r2d.spawnParticles(cSpot.x, cSpot.y, spawnCol, chestTier === "elite" ? 22 : 16, 175);

    const rq = g.save.refugioQuest;
    if (g.save.metIntro && rq && !rq.tvRepaired && (rq.ledParts || 0) < 3) {
        rq.ledParts = Math.min(3, (rq.ledParts || 0) + 1);
        persistSave(g.save);
        const countNow = rq.ledParts;
        g.r2d.spawnTeleportOrb(cSpot.x, cSpot.y - 24, "flower", "#9ce6f2", () => {
            g.audio.playSfx("seal");
            g.ui.toast(`¡Pieza de Monitor LED obtenida (${countNow}/3)!${countNow >= 3 ? " Ya puedes reparar la TV en el Refugio." : ""}`);
        });
    }

    if (!Array.isArray(g.save.unlockedSkills)) g.save.unlockedSkills = [];
    if (isMb && !g.save.unlockedSkills.includes("railgun") && !g.stations.some((s) => s.id === "unlock_railgun_drop")) {
        const rSpot = g.voxelMap.findNearestClearSpot(rm.cx, rm.cy, 32);
        g.stations.push({
            id: "unlock_railgun_drop", propKind: "pulse_pickup", icon: "railgun", x: rSpot.x, y: rSpot.y,
            color: "#e5c158", shortLabel: "MÓDULO PROTOTIPO: RAILGUN", label: "RECOGER · DESBLOQUEA HABILIDAD (CLIC DERECHO)"
        });
        g.r2d.spawnRing(rSpot.x, rSpot.y, "#9ce6f2", 120);
        g.ui.toast("¡El Minijefe soltó un Módulo Prototipo y abrió el canal a las Escaleras!");
    } else if (isMb) {
        g.ui.toast("¡Minijefe derrotado! Canal hacia las Escaleras abierto.");
    }
}

export function updateCombatTick(g, dt, rawDt, nowSec) {
    if (g.run) g.run.elapsedSec = (g.run.elapsedSec || 0) + rawDt;
    if (g.arenaMode !== "reality") {
        const revHalo = g.run?.nightVision ? 520 : (g.run?.lightHaloR || 144);
        const revCone = g.run?.nightVision ? Math.PI : (g.run?.lightOuterHalf || 0.47);
        g.voxelMap.revealLight(g.ship.x, g.ship.y, g.ship.angle - Math.PI / 2, revHalo, 2100, revCone);
    }

    if (g.radarSweep) { g.radarSweep.t += rawDt; if (g.radarSweep.t >= g.radarSweep.maxT) g.radarSweep = null; }
    if ((g.siluetaFlashTimer || 0) > 0) g.siluetaFlashTimer = Math.max(0, g.siluetaFlashTimer - rawDt);
    if (g.run?.siluetaEnabled && !g.run?.nightVision && g.enemies.length > 0 && !g.roomState.cleared) {
        g.siluetaTimer = (g.siluetaTimer ?? 1.2) - rawDt;
        if (g.siluetaTimer <= 0) {
            g.siluetaTimer = 4.0;
            g.siluetaFlashTimer = 1.4;
            g.radarSweep = { x: g.ship.x, y: g.ship.y, t: 0, maxT: 0.72, range: 520 };
            g.audio?.beep?.(980, 0.04, "sine", 0.014);
        }
    }
    if (g.radarPings?.length) {
        for (let i = g.radarPings.length - 1; i >= 0; i--) {
            const p = g.radarPings[i];
            if (p.delay > 0) {
                p.delay -= rawDt;
                if (p.delay <= 0 && p.enemy && p.enemy.hp > 0) { p.x = p.enemy.x; p.y = p.enemy.y; }
            } else {
                p.age += rawDt;
                if (p.age >= p.dur) g.radarPings.splice(i, 1);
            }
        }
    }
    const radarRange = g.run?.radarRange || 0;
    if (radarRange > 0 && g.enemies.length > 0 && !g.roomState.cleared) {
        g.radarTimer = (g.radarTimer || 0) - rawDt;
        if (g.radarTimer <= 0) {
            g.radarTimer = g.run?.radarInterval || 1.8;
            let foundHidden = false;
            for (const e of g.enemies) {
                if (!e || e.hp <= 0 || e.isAlly || (e.visibleInLight && e.hasLOS)) continue;
                const d = Math.hypot(e.x - g.ship.x, e.y - g.ship.y);
                if (d <= radarRange) {
                    foundHidden = true;
                    g.radarPings.push({
                        x: e.x, y: e.y, enemy: e,
                        delay: Math.min(0.45, (d / Math.max(1, radarRange)) * 0.42),
                        age: 0, dur: 1.05, isBoss: Boolean(e.bossTitle)
                    });
                }
            }
            if (foundHidden) {
                g.radarSweep = { x: g.ship.x, y: g.ship.y, t: 0, maxT: 0.65, range: radarRange };
                g.audio.beep(880, 0.045, "sine", 0.016);
            }
        }
    }

    if (g.run && (g.run.shieldReflectBuff || 0) > 0) g.run.shieldReflectBuff = Math.max(0, g.run.shieldReflectBuff - rawDt);
    const prevChrono = g.chronoTimer || 0;
    if (prevChrono > 0) {
        g.chronoTimer = Math.max(0, prevChrono - rawDt);
        if (g.chronoTimer === 0 && g.run?.skillMod === "chrono_shatter") triggerChronoShatter(g);
    }
    if (g.activeFlares?.length) {
        for (let i = g.activeFlares.length - 1; i >= 0; i--) {
            const fl = g.activeFlares[i];
            fl.life -= dt; fl.pulseT += dt;
            if (fl.pulseT >= 0.85) {
                fl.pulseT = 0;
                const flR = fl.radius || 245;
                g.r2d.spawnRing(fl.x, fl.y, "#ffe29a", fl.isSolar ? 150 : 110);
                if (fl.isSolar || g.run?.skillMod === "flare_solar") {
                    const pulseDmg = Math.round(1.35 * HP_PER_HEART * (g.run?.damageMult || 1) * (g.run?.railDmgMult || 1));
                    for (const e of g.enemies) {
                        if (!e || e.isAlly || e.museumDisplay || e.broken || e.dying || e.invuln || e.hp <= 0 || (e.jumpOffset || 0) > 24) continue;
                        const dx = e.x - fl.x, dy = e.y - fl.y, d = Math.hypot(dx, dy);
                        if (d <= flR + (e.radius || 16)) damageEnemy(g, e, pulseDmg, false, dx / (d || 1), dy / (d || 1));
                    }
                }
            }
            if (fl.life <= 0) g.activeFlares.splice(i, 1);
        }
    }

    if (g.dungeon && g.roomState.cleared) {
        const insideRm = findRoomContainingPoint(g.dungeon, g.ship.x, g.ship.y, 48);
        if (insideRm) {
            g.dungeon.activeRoomId = insideRm.id;
            g.roomState.activeRoomType = insideRm.type;
            if (!insideRm.visited) { insideRm.visited = true; insideRm.discovered = true; }
            for (const nbId of Object.values(insideRm.neighbors)) {
                const nb = g.dungeon.rooms[nbId]; if (nb) nb.discovered = true;
            }
            if (!insideRm.cleared && (insideRm.type === "combat" || insideRm.type === "miniboss")) beginDungeonRoomCombat(g, insideRm);
        } else {
            g.roomState.activeRoomType = "channel";
        }
    }

    const inCombatRoom = !g.roomState.cleared;
    const curSk = g.getEquippedSkill();
    if (!curSk) {
        g.ship.offCd = 0; g.ship.defCd = 0; g.ship.skillReadyPct = 1;
    } else {
        if (g.debug?.flags?.instantCd) { g.ship.offCd = 0; g.ship.defCd = 0; }
        else if (curSk === "dash") g.ship.offCd = Math.max(0, g.ship.offCd - dt);
        else if (inCombatRoom && !g.ship.gsCharging) g.ship.offCd = Math.max(0, g.ship.offCd - dt * 0.65);
        if (g.ship.offBuffer > 0) {
            g.ship.offBuffer = Math.max(0, g.ship.offBuffer - rawDt);
            if (g.ship.offCd <= 0) fireEquippedSkill(g);
        }
        const cdMult = curSk === "shield" ? (g.run?.defCdMult || 1) : (g.run?.offCdMult || 1);
        g.ship.skillReadyPct = 1 - Math.min(1, g.ship.offCd / Math.max(0.1, (SKILL_COOLDOWNS[curSk] || 8) * cdMult));
        if (g.ship.offCd > 0) g.wasSkillCooling = true;
        else if (g.wasSkillCooling) {
            g.wasSkillCooling = false; g.skillReadyTimer = 2.4; g.skillReadyBlinkTimer = 0.56;
            g.audio.playSfx("skill_ready");
        }
    }
    updateGreatswordSkill(g, dt, rawDt);
    g.ship.shieldTimer = Math.max(0, g.ship.shieldTimer - dt);
    g.ship.iFrames = Math.max(0, g.ship.iFrames - dt);

    for (let i = g.pendingSpawns.length - 1; i >= 0; i--) {
        const sp = g.pendingSpawns[i];
        sp.timer -= dt;
        if (sp.timer <= 0) {
            const spawned = addEnemy(g, sp.kind, sp.x, sp.y, sp.hp, sp.bossTitle);
            if (spawned && sp.pillarId) spawned.pillarId = sp.pillarId;
            if (spawned && sp.isAmbient) spawned.isAmbient = true;
            if (spawned && sp.cacheId) spawned.cacheId = sp.cacheId;
            if (spawned && sp.isRealityElite) {
                spawned.isRealityElite = true; spawned.monolithId = sp.monolithId;
                spawned.radius = Math.max(spawned.radius || 18, 27);
            }
            g.r2d.spawnRing(sp.x, sp.y, "#ff3b4e", 42);
            g.r2d.spawnParticles(sp.x, sp.y, "#ff3b4e", 8, 130);
            g.audio.beep(310, 0.05, "square", 0.025);
            g.pendingSpawns.splice(i, 1);
        }
    }

    updatePrimaryWeaponInput(g, dt);

    if (g.roomState.isMinigame && !g.roomState.cleared) {
        updateMinigame(g, dt, nowSec);
    } else {
        if (g.arenaMode === "theater") updateTheaterTick(g, dt, rawDt, nowSec);
        else if (g.arenaMode === "reality") updateRealityTick(g, dt, rawDt);
        else if (g.arenaMode === "deux") updateDeuxTick(g, dt, rawDt, nowSec);
        else if (g.arenaMode === "bestiary") updateBestiaryTick(g, dt);
        else if (!g.roomState.cleared && g.roomState.wave < g.roomState.maxWaves) {
            g.roomState.waveTimer -= dt;
            const noHostilesAlive = !g.enemies.some((e) => e && !e.isAlly);
            if ((noHostilesAlive && g.pendingSpawns.length === 0) || g.roomState.waveTimer <= 0) {
                g.roomState.wave += 1; g.roomState.waveTimer = WAVE_TIMEOUT_SEC;
                queueWaveTelegraphs(g, g.roomState.wave, g.dungeon ? g.dungeon.rooms[g.dungeon.activeRoomId] : null);
            }
        }
        for (let i = g.enemies.length - 1; i >= 0; i--) {
            const al = g.enemies[i];
            if (!al || !al.isAlly || al.hp <= 0) continue;
            al.allyLife = (al.allyLife ?? 11.5) - dt;
            if (al.allyLife <= 0) {
                const bx = al.x, by = al.y;
                g.r2d.spawnRing(bx, by, "#6ee7ff", 108);
                g.r2d.spawnParticles(bx, by, "#6ee7ff", 18, 225);
                g.r2d.spawnParticles(bx, by, "#ffffff", 10, 175);
                g.r2d.addShake(6.5); g.audio.playSfx("explode");
                const blastDmg = Math.round(75 * (g.run?.damageMult || 1) * (g.run?.allyDamageMult || 1));
                for (const h of g.enemies) {
                    if (!h || h.isAlly || h.hp <= 0) continue;
                    const hd = Math.hypot(h.x - bx, h.y - by);
                    if (hd <= 112 + h.radius) damageEnemy(g, h, blastDmg, true, (h.x - bx) / (hd || 1), (h.y - by) / (hd || 1));
                }
                g.enemies.splice(i, 1);
            }
        }
        updateRoomProps(g, dt);
        updateEnemies(g, dt, nowSec);
    }

    updateBullets(g, dt);

    for (let i = g.enemies.length - 1; i >= 0; i--) {
        const e = g.enemies[i];
        if (!e || e.isDummy || e.hp > 0) continue;
        if (e.kind === "aphyl" && e.secretTruth && !e.secretFinaleTriggered) {
            e.secretFinaleTriggered = true;
            g.enemies.splice(i, 1); g.bullets = []; g.roomState.cleared = true;
            g.audio?.playSpecialTrack?.("assets/audio/bgm/ending.mp3", 0.5);
            g.r2d?.addFlash?.(0.45, "255, 255, 255"); g.r2d?.addShake?.(12);
            const runEnding = (endingId) => {
                if (g.save) {
                    g.save.clears = (g.save.clears || 0) + 1;
                    g.save.deuxCleared = true;
                    if (!g.save.stats) g.save.stats = {};
                    if (!Array.isArray(g.save.stats.endingsSeen)) g.save.stats.endingsSeen = [];
                    if (!g.save.stats.endingsSeen.includes(endingId)) g.save.stats.endingsSeen.push(endingId);
                    persistSave(g.save);
                }
                g.enterRefugio?.(false, true);
            };
            g.ui?.showVN?.(
                getSecretFinaleChoiceDialogue(
                    () => setTimeout(() => g.triggerVictory ? g.triggerVictory("ending_a_rest") : runEnding("ending_a_rest"), 40),
                    () => setTimeout(() => g.triggerVictory ? g.triggerVictory("ending_b_home") : runEnding("ending_b_home"), 40),
                    g.save
                ),
                "DECISIÓN FINAL // 04:18 AM", null, { inPerson: true }
            );
            return;
        }
        if (e.kind === "aphyl" && !e.secretTruth && !e.normalFinaleTriggered) {
            e.normalFinaleTriggered = true;
            g.enemies.splice(i, 1); g.bullets = []; g.roomState.cleared = true;
            g.r2d?.addFlash?.(0.65, "255, 255, 255");
            g.ui?.showVN?.(
                [{
                    speaker: "APHYN", portrait: "aphyn", meta: "NÚCLEO // DESCONEXIÓN",
                    voiceSrc: "assets/audio/voice/aphyn/aphyn_normal_defeat.mp3",
                    voiceDurationSec: 6.99, voiceVol: 1.14, radioStatic: false,
                    text: "«…Buenas noches, #418. Ojalá en el próximo intento… no tengas que mirar el reloj.»"
                }],
                "NÚCLEO // EL MISMO MAÑANA",
                () => (g.triggerVictory ? g.triggerVictory("save") : g.enterRefugio?.(false, true)),
                { inPerson: true }
            );
            return;
        }
        if (e.kind === "deux_boss") { if (g.deux?.phase === 1 && e.hp < 1) e.hp = 1; continue; }
        const isBig = Boolean(e.bossTitle);
        if (!e.isAlly) {
            if (g.run) g.run.kills = (g.run.kills || 0) + 1;
            if (g.save?.stats) g.save.stats.totalKills = (g.save.stats.totalKills || 0) + 1;
            if (!e.museumDisplay && !e.isBestiaryDuel && g.arenaMode !== "bestiary" && g.save && markEnemyDefeated(g.save, e.kind)) persistSave(g.save);
        }
        g.r2d.spawnRing(e.x, e.y, isBig ? "#e5c158" : "#ff3b4e", isBig ? 125 : 58);
        g.r2d.spawnParticles(e.x, e.y, isBig ? "#e5c158" : "#ff3b4e", isBig ? 28 : 14, isBig ? 260 : 195);
        g.r2d.spawnParticles(e.x, e.y, "#f4f3ec", isBig ? 12 : 5, 160);
        g.r2d.addShake(isBig ? 11 : 4.2);
        if (isBig) { g.r2d.addChroma(8); g.r2d.addFlash(0.25, "244, 243, 236"); g.hitStop = 0.075; g.slowMoTimer = 0.24; }
        else g.hitStop = Math.max(g.hitStop, 0.025);
        g.audio.playSfx(isBig ? "boss_kill" : "enemy_kill");
        if (e.kind === "theater_princess") { if (!e.dying) startPrincessDeathCinematic(g, e); continue; }
        if (g.arenaMode === "reality") { onRealityEnemyKilled(g, e); onRealityPillarEnemyKilled(g, e); }
        g.enemies.splice(i, 1);
    }

    const hostilesRemaining = g.enemies.some((e) => e && !e.isAlly && !e.broken && !e.dying);
    const waitingTheaterWave = Boolean(g.arenaMode === "theater" && g.theater?.waitingNextWave);
    const waitingTheaterRespawn = Boolean(g.arenaMode === "theater" && g.theater && !g.theater.bossSpawned && !g.theater.reinforcementsSpawned && g.theater.reinforcementsQueue?.length);
    const activePillar = g.arenaMode === "reality" && g.reality?.activePillarId ? g.reality.pillars.find((p) => p.id === g.reality.activePillarId) : null;
    const pillarHostilesLeft = activePillar ? g.enemies.some((e) => e && !e.isAlly && !e.broken && !e.dying && e.pillarId === activePillar.id) : hostilesRemaining;
    const pillarPendingLeft = activePillar ? g.pendingSpawns.some((sp) => sp.pillarId === activePillar.id) : g.pendingSpawns.length > 0;
    const canClearRoom = g.arenaMode === "reality" ? Boolean(activePillar && activePillar.state === "cleanup") : (g.arenaMode === "theater" || g.roomState.wave >= g.roomState.maxWaves);
    if (g.arenaMode !== "bestiary" && g.arenaMode !== "deux" && !g.roomState.isMinigame && !g.roomState.cleared && !waitingTheaterWave && !waitingTheaterRespawn && canClearRoom && !pillarHostilesLeft && !pillarPendingLeft) {
        onRoomCleared(g);
    }

    if (g.arenaMode !== "bestiary") checkVisibleEnemiesSeen(g);
    const alc = g.voxelMap?.secretAlcove;
    if (alc && alc.opened && !alc.claimed && Math.hypot(alc.x - g.ship.x, alc.y - g.ship.y) < 46) claimSecretCache(g);
    if (g.chest && !g.chest.opened && Math.hypot(g.chest.x - g.ship.x, g.chest.y - g.ship.y) < 58) openRewardChest(g);

    if (g.roomState.cleared && g.stations.length) {
        g.nearestStation = null;
        let bestD = Infinity;
        for (const st of g.stations) {
            const isDoor = st.id === "dng_stairs" || st.id?.startsWith("aftermath_door_") || st.id === "aftermath_refugio";
            const maxReach = (g.arenaMode === "reality" || isDoor) ? 132 : (st.id === "aftermath_saphy" ? 135 : 96);
            const d = Math.hypot(st.x - g.ship.x, st.y - g.ship.y);
            if (d < maxReach && d < bestD) { bestD = d; g.nearestStation = st; }
        }
        if (g.nearestStation) {
            const id = g.nearestStation.id;
            if ((id === "quest_cable" || id === "unlock_railgun_drop") && bestD < 48) { interactStation(g, g.nearestStation); return; }
            const isAutoDoor = id === "dng_stairs" || id === "aftermath_door_z2" || id === "aftermath_door_z3" || id === "aftermath_door_aphyl" || id === "aftermath_refugio";
            if (!g.isTransitioningRoom && g.doorGraceTimer <= 0 && isAutoDoor && bestD < 54) { interactStation(g, g.nearestStation); return; }
        }
    } else {
        g.nearestStation = null;
    }
    g.syncHUD(false);
}
