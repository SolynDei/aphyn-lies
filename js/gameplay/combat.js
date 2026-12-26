// Slim Combat & Semi-Open Dungeon Run Orchestrator (js/gameplay/combat.js)
// Delegates weapon firing to weapons.js, 1-slot skills to skills.js, and bullet physics to projectiles.js!

import { VoxelMap, CELL_WALL } from "../engine/voxel-map.js";
import { persistSave } from "../core/save.js";
import { SKILL_COOLDOWNS, SKILLS_REGISTRY, GIFT_CATALOG, GIFT_IDS, createBaseRunStats } from "../data/catalog.js";
import { unlockNewAchievements } from "../data/achievements.js";
import { rollFlowerContainer, rollSeedVariety, addSeedToSave } from "../data/flowers.js";
import { ENEMY_REGISTRY, HP_PER_HEART, getEnemyPoolForRoom, getRoomHpScale, getZoneDamageMult } from "../data/enemies-config.js";
import { hasUnlockedSecretTruth, getSecretFinaleChoiceDialogue } from "../dialogue/endings.js";
import { updateRoomProps, claimSecretCache } from "./interactables.js";
import { updateMinigame } from "./minigame.js";
import { updateEnemies } from "./enemies-ai.js";
import { BOSS_ARENA_W, BOSS_ARENA_H, createChessBoss, triggerChessBossPhase2, tileToWorld } from "./chess-boss.js";
import { DUNGEON_W, DUNGEON_H, MAX_LEVELS_PER_ZONE, generateZoneDungeon, findRoomContainingPoint, setRoomLockdown } from "./dungeon-gen.js";
import { interactStation } from "./hub-zones.js";
import { getRoomCardInfo } from "../ui/menus.js";
import { pushPickupPulse } from "../ui/hud-and-scanner.js";
import { updateTheaterTick, onTheaterRoomCleared, getPrincessDamageMult, breakPrincessArm, startPrincessDeathCinematic } from "./theater-mode.js";
import { triggerChessBossAftermath } from "./boss-aftermath.js";
import { updateRealityTick, onRealityRoomCleared, onRealityPillarEnemyKilled } from "./reality-mode.js";
import { updateDeuxTick } from "./deux-boss.js";
import { onRealityEnemyKilled } from "./reality-events.js";
import { rollUniqueSerial } from "./reality-enemies.js";
import { updateBestiaryTick, markEnemySeen, markEnemyDefeated, checkVisibleEnemiesSeen, onDummyDamaged } from "./bestiary-room.js";
import { pickNarratorLine } from "../dialogue/story/theater.js";
import { sayNarrator, hideNarrator } from "../ui/theater-ui.js";
import { updatePrimaryWeaponInput, firePrimaryWeapon, throwChargedLance, fireKatanaSlash, firePodVolley } from "./weapons.js";
import { fireEquippedSkill, releaseEquippedSkill, fireOffensiveSkill, fireDefensiveSkill, updateGreatswordSkill, triggerChronoShatter } from "./skills.js";
import { updateBullets } from "./projectiles.js";

// Re-export modular weapon & skill entrypoints for clean backwards compatibility
export {
    firePrimaryWeapon, throwChargedLance, fireKatanaSlash, firePodVolley,
    fireEquippedSkill, releaseEquippedSkill, fireOffensiveSkill, fireDefensiveSkill
};

const WAVE_TIMEOUT_SEC = 18;
const BOSS_W = 620, BOSS_H = 360;

export function startRun(g) {
    g.save.attempts += 1;
    const hasBribe = g.save.bribeActive;
    g.save.bribeActive = false;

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
    g.events.emit("onRunStarted", { run: g.run });
    if (unlockNewAchievements(g.save, g.run, g.events).length > 0) persistSave(g.save);

    loadRoom(g, 1, 1, false);
}

export function loadRoom(g, floor, room, isBossRoom = false) {
    const zone = Math.max(1, Math.min(3, floor || 1));
    const level = Math.max(1, Math.min(MAX_LEVELS_PER_ZONE, room || 1));

    g.mode = "COMBAT";
    g.ship.dead = false;
    g.ship.gsCharging = false;
    g.ship.gsCharge = 0;
    g.deathSeq = null;
    g.theater = null;
    g.reality = null;
    g.deux = null;
    g.bestiary = null;
    g.aftermath = null;
    g.realityHazards = [];
    hideNarrator();
    g.activeFlares = [];
    g.delayedSlashes = [];
    g.chronoTimer = 0;
    if (zone > (g.save.highestFloor || 1)) {
        g.save.highestFloor = zone;
        persistSave(g.save);
    }
    g.clearRoomObjects();
    g.events?.emit("boss:presentationReset");

    if (isBossRoom) {
        g.dungeon = null;
        g.pasilloState = null;
        g.scrollCamera = false;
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
                        for (let dc = 0; dc < 4; dc++) {
                            g.voxelMap.setCellRaw(c0 + dc, r0 + dr, CELL_WALL, 2);
                        }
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
            activeRoomType: "boss",
            wave: 1, maxWaves: 1, waveTimer: WAVE_TIMEOUT_SEC, cleared: false
        };

        const playerStart = isChessBossArena ? tileToWorld(0, 3) : { x: 0, y: g.arenaH - 82 };
        g.ship.x = playerStart.x; g.ship.y = playerStart.y;
        g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;
        g.ship.angle = 0; g.ship.iFrames = 0.9;
        g.cam.x = 0; g.cam.y = 0;

        primeSkillCooldownOnEnter(g);
        g.syncMobileButtons();
        g.audio.playBgm("boss");
        spawnFloorBoss(g, zone);
        g.saveRunCheckpoint("dungeon_level", { zone, level: MAX_LEVELS_PER_ZONE, isBoss: true }, false);
        g.syncHUD(true);
        g.syncCrtVisibility();
        return;
    }

    g.scrollCamera = true;
    g.arenaW = DUNGEON_W;
    g.arenaH = DUNGEON_H;
    g.arenaMode = zone === 1 ? "chess" : "combat";

    const dng = generateZoneDungeon(g, zone, level);
    const startRm = dng.rooms[dng.startRoomId];

    g.roomState = {
        floor: zone, room: level, isBossRoom: false, isMinigame: false,
        activeRoomType: "start",
        wave: 0, maxWaves: 2, waveTimer: WAVE_TIMEOUT_SEC, cleared: true
    };

    g.ship.x = startRm.cx; g.ship.y = startRm.cy + 24;
    g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;
    g.ship.angle = 0; g.ship.iFrames = 0.7;
    g.cam.x = g.ship.x; g.cam.y = g.ship.y;
    g.doorGraceTimer = 0.55;

    Object.values(startRm.neighbors).forEach((nbId) => {
        if (dng.rooms[nbId]) dng.rooms[nbId].discovered = true;
    });

    primeSkillCooldownOnEnter(g);
    g.syncMobileButtons();
    const floorTrack = zone === 1 ? "combat_f1" : (zone === 2 ? "combat_f2" : "combat_f3");
    g.audio.playBgm(floorTrack);
    g.saveRunCheckpoint("dungeon_level", { zone, level, isBoss: false }, false);
    g.syncHUD(true);
    g.syncCrtVisibility();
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
    rm.visited = true;
    rm.discovered = true;
    rm.wave = 1;

    g.roomState.cleared = false;
    g.roomState.activeRoomType = rm.type;
    g.roomState.wave = 1;
    g.roomState.maxWaves = rm.maxWaves;
    g.roomState.waveTimer = WAVE_TIMEOUT_SEC;

    setRoomLockdown(g, rm, true);
    g.r2d.addShake(4.8);
    g.r2d.addChroma(3.5);
    g.audio.playSfx("door_lock");

    const floorTrack = zone === 1 ? "combat_f1" : (zone === 2 ? "combat_f2" : "combat_f3");
    g.audio.playBgm(rm.type === "miniboss" ? "miniboss" : floorTrack);
    queueWaveTelegraphs(g, 1, rm);
    g.syncHUD(false);
    g.syncMobileButtons();
}

export function startMonolithChallenge(g, rm) {
    if (!rm || rm.monolithState !== "idle") return;
    rm.monolithState = "active";
    rm.cleared = false;
    rm.wave = 1;
    rm.maxWaves = 2;

    const st = g.stations.find((s) => s.roomId === rm.id && s.propKind === "monolith_altar");
    if (st) {
        st.monolithActive = true;
        st.label = "DESAFÍO ACTIVO · SOBREVIVE A LAS OLEADAS";
    }

    g.dungeon.activeRoomId = rm.id;
    g.roomState.cleared = false;
    g.roomState.activeRoomType = "monolith";
    g.roomState.wave = 1;
    g.roomState.maxWaves = 2;
    g.roomState.waveTimer = WAVE_TIMEOUT_SEC + 4;

    setRoomLockdown(g, rm, true);
    g.r2d.addShake(9);
    g.r2d.addChroma(6);
    g.r2d.addFlash(0.28, "255, 56, 76");
    g.r2d.spawnRing(rm.cx, rm.cy, "#ff384c", 180);
    g.audio.playSfx("alarm");
    g.audio.playBgm("miniboss");
    g.ui.toast("¡EL MONOLITO DESPIERTA! Sobrevive a la emboscada de élites.");
    queueWaveTelegraphs(g, 1, rm);
    g.syncHUD(false);
    g.syncMobileButtons();
}

export function queueWaveTelegraphs(g, waveNum, targetRoom = null) {
    const { floor, room } = g.roomState;
    const rm = targetRoom || (g.dungeon ? g.dungeon.rooms[g.dungeon.activeRoomId] : null);
    const isMinibossRoom = rm ? (rm.type === "miniboss") : false;
    const isMonolithRoom = rm ? (rm.type === "monolith") : false;

    const pactHpMult = g.run?.pactHpMult || 1;
    const pactBossHpMult = g.run?.pactBossHpMult || 1;
    const pactExtraFoe = (!isMinibossRoom && !isMonolithRoom) ? (g.run?.pactExtraFoe || 0) : 0;

    const count = isMonolithRoom
        ? (5 + waveNum + Math.floor(room * 0.6))
        : (isMinibossRoom
            ? (2 + Math.min(3, room))
            : (3 + waveNum + Math.floor(room * 0.65) + pactExtraFoe));
    const roomScale = getRoomHpScale(floor, room);
    const kinds = getEnemyPoolForRoom(floor, room + (rm ? rm.shapeVariant : 0));

    const x0 = rm ? rm.cx - rm.halfW + 58 : -g.arenaW + 48;
    const y0 = rm ? rm.cy - rm.halfH + 58 : -g.arenaH + 48;
    const x1 = rm ? rm.cx + rm.halfW - 58 : g.arenaW - 48;
    const y1 = rm ? rm.cy + rm.halfH - 58 : g.arenaH - 48;

    g.audio.beep(480, 0.08, "square", 0.03);
    for (let i = 0; i < count; i++) {
        const kind = kinds[(i + room + waveNum + (rm?.id || 0)) % kinds.length];
        const cfg = ENEMY_REGISTRY[kind] || { hpMult: 1 };
        const spot = g.voxelMap.findClearSpotInRect(x0, y0, x1, y1, 36, g.ship.x, g.ship.y, 175);
        const baseHp = Math.round(2.5 * 1.45 * HP_PER_HEART * roomScale * cfg.hpMult * pactHpMult);
        g.pendingSpawns.push({
            kind, x: spot.x, y: spot.y,
            hp: baseHp, bossTitle: null,
            timer: 0.9 + i * 0.08, maxTimer: 0.9 + i * 0.08
        });
    }

    if (isMinibossRoom && waveNum === 1) {
        g.audio.playSfx("alarm");
        const mbSpot = g.voxelMap.findClearSpotInRect(x0 + 24, y0 + 24, x1 - 24, y1 - 24, 42, g.ship.x, g.ship.y, 145);
        const mbHp = Math.round((13 + room * 3.6) * 1.5 * HP_PER_HEART * pactBossHpMult);
        let mbKind = "chess_miniboss";
        let mbTitle = `TORRE REAL // GUARDIA DE MÁRMOL · ${floor}-${room}`;
        if (floor === 1 && room % 3 === 2) {
            mbKind = "chess_knight_boss";
            mbTitle = `CABALLO REAL // SALTO REAL · ${floor}-${room}`;
        } else if (floor === 1 && room % 3 === 0) {
            mbKind = "chess_bishop_boss";
            mbTitle = `ALFIL CORONADO // DIAGONAL REAL · ${floor}-${room}`;
        } else if (floor > 1) {
            mbKind = "miniboss";
            mbTitle = `CENTINELA ÉLITE // SECTOR ${floor}-${room}`;
        }
        g.pendingSpawns.push({
            kind: mbKind, x: mbSpot.x, y: mbSpot.y, hp: mbHp,
            bossTitle: mbTitle, timer: 1.25, maxTimer: 1.25
        });
        g.ui.toast(`Minijefe detectado: ${mbTitle.split(" //")[0]}`);
    }

    if (isMonolithRoom) {
        const elitePool = floor === 1
            ? ["chess_miniboss", "chess_knight_boss", "chess_bishop_boss"]
            : ["miniboss", "miniboss", "miniboss"];
        const eliteCount = waveNum === 1 ? 1 : 2;
        for (let k = 0; k < eliteCount; k++) {
            const eKind = elitePool[(room + waveNum + k) % elitePool.length];
            const eSpot = g.voxelMap.findClearSpotInRect(x0 + 36, y0 + 36, x1 - 36, y1 - 36, 42, g.ship.x, g.ship.y, 165);
            const eHp = Math.round((9.5 + room * 2.5) * 1.35 * HP_PER_HEART * pactBossHpMult);
            const eTitle = k === 0 ? `GUARDIÁN DEL MONOLITO // OLEADA ${waveNum}` : null;
            g.pendingSpawns.push({
                kind: eKind, x: eSpot.x, y: eSpot.y, hp: eHp,
                bossTitle: eTitle, timer: 1.2 + k * 0.25, maxTimer: 1.2 + k * 0.25
            });
        }
    }
}

export function addEnemy(g, kind, x, y, hp, bossTitle = null, isAlly = false) {
    const cfg = ENEMY_REGISTRY[kind] || { name: "ENTIDAD HOSTIL", radius: 18 };
    const serial = kind?.startsWith("pilot_") ? rollUniqueSerial(g, kind) : null;
    const ent = {
        kind, x, y, vx: 0, vy: 0, kbX: 0, kbY: 0, aimX: 0, aimY: 1,
        faceAng: Math.PI / 2,
        squashX: 1, squashY: 1, hp, maxHp: hp, hitFlash: 0, stunTimer: 0,
        radius: cfg.radius,
        fireTimer: 0.9 + Math.random() * 0.85,
        actionTimer: 1.1 + Math.random() * 0.8,
        telegraph: 0, heavyWindup: 0, dashTimer: 0, sniperWindup: 0, burstLeft: 0,
        chargeDx: 0, chargeDy: 1,
        jumpTimer: 0, jumpDuration: 0.65, jumpOffset: 0,
        startX: x, startY: y, landX: x, landY: y,
        hasLOS: isAlly || kind.startsWith("theater_"), visibleInLight: isAlly || kind.startsWith("theater_"),
        orbitDir: Math.random() < 0.5 ? -1 : 1,
        hackPct: isAlly ? 100 : 0,
        isAlly: Boolean(isAlly),
        allyLife: isAlly ? 11.5 : 0,
        allyMaxLife: 11.5,
        allyContactCd: 0,
        serialCode: serial?.serialCode || null,
        displayName: isAlly ? `ALIADO // ${cfg.name}` : (bossTitle || serial?.displayName || cfg.name),
        bossTitle: isAlly ? null : bossTitle
    };
    g.enemies.push(ent);
    return ent;
}

export function spawnFloorBoss(g, floor) {
    const bossMult = g.run?.pactBossHpMult || 1;
    if (floor === 1 || floor === 2) {
        const boss = createChessBoss(floor, g.events);
        if (bossMult !== 1) {
            boss.hp = Math.round(boss.hp * bossMult);
            boss.maxHp = Math.round(boss.maxHp * bossMult);
            boss.phase2MaxHp = Math.round(boss.phase2MaxHp * bossMult);
        }
        g.enemies.push(boss);
    } else {
        const truth = hasUnlockedSecretTruth(g.save);
        const aphylHp = Math.round((truth ? 248 : 188) * HP_PER_HEART * bossMult);
        addEnemy(g, "aphyl", 0, -g.arenaH + 95, aphylHp, "APHYL");
        const boss = g.enemies[g.enemies.length - 1];
        if (boss) { boss.secretTruth = truth; boss.secretPhase = 0; }
        g.ui.toast("Encuentro final: APHYL");
    }
}

export function damageEnemy(g, e, amount, isCrit = false, dirX = 0, dirY = -1, opts = {}) {
    if (!e) return;
    let princessCinemaLocked = false;
    if (e.kind === "theater_princess") {
        princessCinemaLocked = Boolean(e.introActive || e.p2CinemaActive || e.dying);
    } else if (e.kind === "princess_arm_left" || e.kind === "princess_arm_right") {
        const core = (g.enemies || []).find((o) => o && o.kind === "theater_princess");
        princessCinemaLocked = Boolean(core && (core.introActive || core.p2CinemaActive || core.dying));
    }
    if (e.invuln || princessCinemaLocked) {
        g.r2d.spawnParticles(e.x, e.y - (e.jumpOffset || 0), "#e5c158", 5, 130);
        if ((e.invulnToastCd || 0) <= 0) {
            e.invulnToastCd = 0.35;
            g.r2d.spawnFloatText(e.x, e.y - (e.jumpOffset || 0) - e.radius - 8, "INMUNE", "#e5c158", false);
            g.audio.beep(780, 0.035, "triangle", 0.022);
        }
        return;
    }

    if (e.hp <= 0 || e.broken || e.dying) return;
    const isChainHit = Boolean(opts?.isChainHit);
    const ev = g.events.emit("onHitDealt", { enemy: e, amount, isCrit });
    let baseAmt = ev.amount ?? amount;
    // Protagonist Spotlight Bonus (+15%) inside El Gran Teatro!
    if (g.arenaMode === "theater" && g.theater?.inSpotlight) {
        baseAmt = baseAmt * 1.15;
    }
    // Skeletron-style core shield: Princess takes reduced damage while detached arms remain alive!
    if (e.kind === "theater_princess") {
        baseAmt = baseAmt * getPrincessDamageMult(g);
    }
    if (e.isDummy) {
        const finalDummyAmt = g.debug?.flags?.oneHitKill ? Math.max(e.maxHp, amount) : Math.max(1, Math.round(amount));
        onDummyDamaged(g, e, finalDummyAmt, isCrit, dirX, dirY);
        return;
    }
    if (g.arenaMode !== "bestiary" && !e.isAlly && !e.museumDisplay && g.save && markEnemySeen(g.save, e.kind)) {
        persistSave(g.save);
    }
    const finalAmt = g.debug?.flags?.oneHitKill ? Math.max(99999, baseAmt) : Math.max(1, Math.round(baseAmt));
    e.hp -= finalAmt;
    if ((e.kind === "princess_arm_left" || e.kind === "princess_arm_right") && e.hp <= 0 && !e.broken) {
        breakPrincessArm(g, e);
        return;
    }
    // Skip strobing white hit-flash & heavy shake on chained lightning ticks so rapid hits never dazzle!
    if (!isChainHit) {
        e.hitFlash = isCrit ? 0.058 : 0.042;
        e.squashX = isCrit ? 1.26 : 1.15; e.squashY = isCrit ? 0.76 : 0.86;
    }

    const kbMag = (e.kind === "chess_boss" || e.kind === "theater_princess" || e.kind === "deux_boss" || e.kind?.startsWith("princess_")) ? 0 : (e.bossTitle ? (isCrit ? 60 : 20) : (isCrit ? 210 : 100));
    e.kbX = (e.kbX || 0) + dirX * kbMag; e.kbY = (e.kbY || 0) + dirY * kbMag;

    g.r2d.spawnFloatText(e.x + (Math.random() - 0.5) * 14, e.y - e.radius - 4, isCrit ? `★-${finalAmt}` : `-${finalAmt}`, isChainHit ? "#9ce6f2" : (isCrit ? "#e5c158" : "#f4f3ec"), isCrit);
    if (!isChainHit) {
        g.r2d.spawnDirectionalBurst(e.x, e.y, dirX, dirY, isCrit ? "#e5c158" : "#f4f3ec", isCrit ? 11 : 5, isCrit ? 225 : 145);
        g.r2d.addShake(isCrit ? 4.2 : 1.3);
    }

    if (g.getEquippedSkill()) {
        const chargeBonus = isCrit ? 0.85 : 0.42;
        g.ship.offCd = Math.max(0, g.ship.offCd - chargeBonus);
    }

    if (isCrit) { g.r2d.addChroma(1.6); g.audio.playSfx("crit"); }
    else if (!isChainHit) g.audio.playSfx("hit");

    const chainRank = g.run?.voltChainRank || 0;
    if (chainRank > 0 && !isChainHit && !e.isAlly && !e.museumDisplay && !e.broken && !e.dying && !e.invuln && g.enemies?.length > 1) {
        const maxArcs = Math.min(2, chainRank);
        const candidates = [];
        for (const o of g.enemies) {
            if (!o || o === e || o.isAlly || o.museumDisplay || o.broken || o.dying || o.invuln || o.hp <= 0 || (o.jumpOffset || 0) > 22) continue;
            const d = Math.hypot(o.x - e.x, o.y - e.y);
            if (d <= 155) candidates.push({ o, d });
        }
        if (candidates.length > 0) {
            candidates.sort((a, b) => a.d - b.d);
            const arcDmg = Math.max(1, Math.round(finalAmt * 0.25));
            const picked = candidates.slice(0, maxArcs);
            g.audio?.playSfx?.("volt_arc");
            for (const { o, d } of picked) {
                // Subtle cyan spark particles ONLY — no blinding 17px white Railgun beam flash!
                g.r2d?.spawnParticles?.(o.x, o.y, "#6ee7ff", 3, 95);
                const len = d || 1;
                damageEnemy(g, o, arcDmg, false, (o.x - e.x) / len, (o.y - e.y) / len, { isChainHit: true });
            }
        }
    }

    if (e.kind === "chess_boss" && e.phase === 1 && e.hp <= 0) {
        triggerChessBossPhase2(g, e);
    }
}

export function damagePlayer(g, sourceName, dmg = 1) {
    if (g.debug?.flags?.godMode || g.ship.iFrames > 0 || g.mode !== "COMBAT") return;
    const zoneMult = getZoneDamageMult(g.roomState?.floor || 1, g.roomState?.room || 1);
    const rawScaled = dmg <= 4 ? Math.round(dmg * HP_PER_HEART * zoneMult) : Math.round(dmg);
    const amount = Math.max(4, rawScaled - (g.run.armorReduction || 0));
    const isHeavy = rawScaled >= 35;

    g.run.hp -= amount;
    g.run.tookDamage = true;
    g.ship.iFrames = (isHeavy ? 1.2 : 1.05) + (g.run.bonusIFrames || 0);
    if ((g.run.armorRank || 0) > 0) {
        g.r2d.spawnRing(g.ship.x, g.ship.y, "#9ce6f2", 85 + g.run.armorRank * 20);
        for (const e of g.enemies) {
            if (!e) continue;
            const dx = e.x - g.ship.x, dy = e.y - g.ship.y;
            const d = Math.hypot(dx, dy) || 1;
            if (d < 135) {
                e.kbX = (e.kbX || 0) + (dx / d) * (150 + g.run.armorRank * 55);
                e.kbY = (e.kbY || 0) + (dy / d) * (150 + g.run.armorRank * 55);
            }
        }
    }
    g.ship.hitFlash = 0.2;
    g.ship.scaleX = 1.32; g.ship.scaleY = 0.7;
    g.hpAlertTimer = 2.6;
    g.hitStop = isHeavy ? 0.08 : 0.065;
    g.slowMoTimer = isHeavy ? 0.34 : 0.28;
    g.r2d.addShake(isHeavy ? 14 : 10);
    g.r2d.addChroma(isHeavy ? 9 : 7);
    g.r2d.addFlash(isHeavy ? 0.30 : 0.24, "255, 52, 68");
    g.r2d.spawnParticles(g.ship.x, g.ship.y, "#ff3b4e", isHeavy ? 20 : 14, 220);
    g.r2d.spawnFloatText(g.ship.x, g.ship.y - 26, `-${amount}`, isHeavy ? "#ff384c" : "#ff8a96", isHeavy);
    g.audio.playSfx("player_hurt");
    if (g.arenaMode === "theater" && g.theater && (g.theater.hurtNarratorCd || 0) <= 0 && g.run.hp > 0) {
        g.theater.hurtNarratorCd = 7.5;
        sayNarrator(g, pickNarratorLine("player_hurt"), 2800);
    }
    g.events.emit("onDamageTaken", { sourceName, amount });
    g.syncHUD(false);
    if (g.run.hp <= 0) g.triggerDeath(sourceName);
}

export function maybeDropZoneSkillPart(g, x, y, guaranteed = false) {
    if (!g.save.skillParts) g.save.skillParts = { shield: 0, flare: 0, greatsword: 0, emp: 0, chrono: 0 };
    const unlocked = g.save.unlockedSkills || [];
    const pool = [];
    if (!unlocked.includes("shield") && (g.save.skillParts.shield || 0) < 3) pool.push("shield");
    if (!unlocked.includes("flare") && (g.save.skillParts.flare || 0) < 3) pool.push("flare");
    if (!unlocked.includes("greatsword") && (g.save.skillParts.greatsword || 0) < 3) pool.push("greatsword");
    if (!pool.length) return;
    if (!guaranteed && Math.random() > 0.38) return;

    const pickKey = pool[(Math.random() * pool.length) | 0];
    const skCfg = SKILLS_REGISTRY[pickKey];
    g.r2d.spawnTeleportOrb(x, y - 16, "flower", "#e5c158", () => {
        g.save.skillParts[pickKey] = Math.min(3, (g.save.skillParts[pickKey] || 0) + 1);
        persistSave(g.save);
        const nowCount = g.save.skillParts[pickKey];
        g.audio.playSfx("seal");
        g.ui.toast(`¡Pieza obtenida: ${skCfg.partName} (${nowCount}/${skCfg.partsReq})!${nowCount >= skCfg.partsReq ? " Ensámblala en la Armería." : ""}`);
    });
}

export function onRoomCleared(g) {
    if (g.arenaMode === "theater") {
        onTheaterRoomCleared(g);
        return;
    }
    if (g.arenaMode === "reality") {
        onRealityRoomCleared(g);
        return;
    }
    g.roomState.cleared = true;
    g.audio.playSfx("door_open");
    g.events.emit("onRoomCleared", { roomState: g.roomState });
    if (unlockNewAchievements(g.save, g.run, g.events).length > 0) persistSave(g.save);

    for (let i = g.enemies.length - 1; i >= 0; i--) {
        const e = g.enemies[i];
        if (e && e.isAlly) {
            g.r2d.spawnParticles(e.x, e.y, "#6ee7ff", 10, 145);
            g.enemies.splice(i, 1);
        }
    }

    let clearedBullets = 0;
    for (let i = g.bullets.length - 1; i >= 0; i--) {
        const b = g.bullets[i];
        if (b && !b.friendly) {
            g.r2d.spawnParticles(b.x, b.y, b.big ? "#e5c158" : "#ff4455", 6, 130);
            g.r2d.spawnRing(b.x, b.y, "#ff4455", 22);
            g.bullets.splice(i, 1);
            clearedBullets++;
        }
    }
    if (clearedBullets > 0) g.audio.playSfx("parry");

    if (g.roomState.isMinigame) {
        g.enemies = [];
        if (Array.isArray(g.pendingSpawns)) g.pendingSpawns = [];
        g.doors = [];
        const exitX = g.arenaW - 95;
        g.stations.push({
            id: "minigame_exit",
            propKind: "portal",
            icon: "portal",
            x: exitX,
            y: 0,
            color: "#9ce6f2",
            shortLabel: "SALIDA DE BRECHA",
            label: "CONTINUAR INCURSIÓN",
            continuation: g.minigame?.continuation || null
        });
        g.r2d?.spawnRing?.(exitX, 0, "#9ce6f2", 110);
        g.r2d?.spawnParticles?.(exitX, 0, "#ffe596", 16, 170);
        g.doorGraceTimer = 0.55;
        g.syncHUD?.(false);
        g.syncMobileButtons?.();
        return;
    }

    if (g.roomState.isBossRoom) {
        maybeDropZoneSkillPart(g, 0, 0, true);
        g.slowMoTimer = 0.7;
        g.r2d.addFlash(0.45, "255, 245, 215");
        const curZone = g.roomState.floor || 1;
        setTimeout(() => {
            if (g.mode !== "COMBAT") return;
            if (curZone === 1) {
                // Emotive aftermath: stay in cleared Chess Board w/ Saphyniel & open Theater door!
                triggerChessBossAftermath(g);
            } else if (curZone < 3) {
                const nextZone = curZone + 1;
                g.runStageTransition(
                    getRoomCardInfo(nextZone, 1, false),
                    () => g.loadRoom(nextZone, 1, false)
                );
            } else {
                g.triggerVictory("normal");
            }
        }, 900);
        return;
    }

    const rm = g.dungeon ? g.dungeon.rooms[g.dungeon.activeRoomId] : null;
    const isMonolith = rm?.type === "monolith";

    // Deactivate all traps and cleanly vanish unexploded barrels in the cleared room!
    if (g.roomProps?.length) {
        for (const p of g.roomProps) {
            if (rm && p.roomId !== undefined && p.roomId !== rm.id) continue;
            if (p.kind === "trap") {
                p.disabled = true;
                p.state = "idle";
                p.timer = 999;
            } else if (p.kind === "barrel" && !p.exploded) {
                p.exploded = true;
                g.r2d.spawnParticles(p.x, p.y, "#dcd6c2", 7, 110);
            }
        }
    }
    if (rm) {
        rm.cleared = true;
        if (isMonolith) {
            rm.monolithState = "cleared";
            const mSt = g.stations.find((s) => s.roomId === rm.id && s.propKind === "monolith_altar");
            if (mSt) {
                mSt.monolithActive = false;
                mSt.label = "DESAFÍO SUPERADO";
            }
            const zTrack = (g.dungeon.zone === 1) ? "combat_f1" : (g.dungeon.zone === 2 ? "combat_f2" : "combat_f3");
            g.audio.playBgm(zTrack);
        } else {
            g.dungeon.clearedCombatCount += 1;
        }
        setRoomLockdown(g, rm, false);
        g.r2d.addFlash(0.14, "215, 242, 255");
    }

    const isMb = rm?.type === "miniboss";
    const cx = rm ? rm.cx : g.ship.x;
    const cy = rm ? rm.cy : g.ship.y;
    const desiredX = g.ship.x + (g.ship.x > cx ? -78 : 78);
    const desiredY = g.ship.y + (g.ship.y > cy ? -52 : 52);
    const cSpot = rm
        ? g.voxelMap.findClearSpotInRect(rm.cx - rm.halfW + 38, rm.cy - rm.halfH + 38, rm.cx + rm.halfW - 38, rm.cy + rm.halfH - 38, 30)
        : g.voxelMap.findNearestClearSpot(desiredX, desiredY, 36);

    g.chest = {
        x: cSpot.x, y: cSpot.y, opened: false,
        isSpecial: isMb || isMonolith
    };
    if (isMonolith) g.ui.toast("¡Desafío del Monolito superado! Cofre extra desbloqueado.");
    g.r2d.spawnRing(cSpot.x, cSpot.y, "#e5c158", 85);
    g.r2d.spawnParticles(cSpot.x, cSpot.y, "#e5c158", 16, 175);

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
            id: "unlock_railgun_drop",
            propKind: "pulse_pickup",
            icon: "railgun",
            x: rSpot.x, y: rSpot.y,
            color: "#e5c158",
            shortLabel: "MÓDULO PROTOTIPO: RAILGUN",
            label: "RECOGER · DESBLOQUEA HABILIDAD (CLIC DERECHO)"
        });
        g.r2d.spawnRing(rSpot.x, rSpot.y, "#9ce6f2", 120);
        g.ui.toast("¡El Minijefe soltó un Módulo Prototipo y abrió el canal a las Escaleras!");
    } else if (isMb) {
        g.ui.toast("¡Minijefe derrotado! Canal hacia las Escaleras abierto.");
    }
}

export function openRewardChest(g) {
    if (!g.chest || g.chest.opened) return;
    g.chest.opened = true;
    g.audio.playSfx("chest_open");
    g.r2d.addShake(5);
    g.r2d.spawnRing(g.chest.x, g.chest.y, "#e5c158", 92);
    g.r2d.spawnParticles(g.chest.x, g.chest.y, "#ffe596", 20, 210);

    const rewardMult = g.run?.pactRewardMult || 1;
    const goldCount = g.chest.isSpecial ? 4 : 2;
    const goldPerOrb = Math.round(6 * (g.run?.goldGainMult || 1) * rewardMult);
    for (let k = 0; k < goldCount; k++) {
        g.r2d.spawnTeleportOrb(g.chest.x, g.chest.y, "gold", "#e5c158", () => {
            g.run.gold += goldPerOrb; g.audio.playSfx("pickup_gold"); pushPickupPulse("gold", `+${goldPerOrb}`, "gold"); g.syncHUD(false);
        });
    }
    const zone = Math.max(1, Math.min(3, g.roomState?.floor || 1));
    const flowerChance = Math.min(0.95, 0.34 * rewardMult);
    if (g.chest.isSpecial || Math.random() < flowerChance) {
        const bundle = rollFlowerContainer(zone, Boolean(g.chest.isSpecial));
        const bonusAmt = rewardMult > 1 ? Math.max(bundle.amount, Math.round(bundle.amount * rewardMult)) : bundle.amount;
        g.r2d.spawnTeleportOrb(g.chest.x, g.chest.y, "flower", bundle.color, () => {
            g.save.flores += bonusAmt; persistSave(g.save);
            g.audio.playSfx(bonusAmt > 1 ? "flower_rare" : "pickup_flower");
            pushPickupPulse("flower", bonusAmt > 1 ? `${bundle.label} +${bonusAmt}` : "+1", "flower");
            g.syncHUD(false);
        });
    }
    if (g.chest.isSpecial ? Math.random() < 0.62 : Math.random() < 0.28) {
        const seedSpec = rollSeedVariety(zone, Boolean(g.chest.isSpecial));
        const isRareSeed = seedSpec.id === "aurora" || seedSpec.id === "eclipse";
        g.r2d.spawnTeleportOrb(g.chest.x, g.chest.y, "seed", seedSpec.color, () => {
            addSeedToSave(g.save, seedSpec.id, 1); persistSave(g.save);
            g.audio.playSfx(isRareSeed ? "flower_rare" : "pickup");
            pushPickupPulse("seed", seedSpec.id === "luna" ? "+1" : `${seedSpec.name}`, "seed");
        });
    }
    maybeDropZoneSkillPart(g, g.chest.x, g.chest.y, Boolean(g.chest.isSpecial));

    const giftChance = g.chest.isSpecial ? 0.34 : 0.12;
    if (Math.random() < giftChance) {
        const gId = GIFT_IDS[(Math.random() * GIFT_IDS.length) | 0];
        g.r2d.spawnTeleportOrb(g.chest.x, g.chest.y, "gift", "#e879f9", () => {
            g.save.gifts.push(gId); persistSave(g.save);
            g.audio.playSfx("crystal"); pushPickupPulse("gift", GIFT_CATALOG[gId].name, "gift"); g.syncHUD(false);
        });
    }
}

export function updateCombatTick(g, dt, rawDt, nowSec) {
    if (g.run) g.run.elapsedSec = (g.run.elapsedSec || 0) + rawDt;
    if (g.arenaMode !== "reality") {
        const revHalo = g.run?.nightVision ? 520 : (g.run?.lightHaloR || 144);
        const revCone = g.run?.nightVision ? Math.PI : (g.run?.lightOuterHalf || 0.47);
        g.voxelMap.revealLight(g.ship.x, g.ship.y, g.ship.angle - Math.PI / 2, revHalo, 2100, revCone);
    }

    // Passive Radar Pulse System
    if (g.radarSweep) {
        g.radarSweep.t += rawDt;
        if (g.radarSweep.t >= g.radarSweep.maxT) g.radarSweep = null;
    }
    if (g.radarPings?.length) {
        for (let i = g.radarPings.length - 1; i >= 0; i--) {
            const p = g.radarPings[i];
            if (p.delay > 0) {
                p.delay -= rawDt;
                if (p.delay <= 0 && p.enemy && p.enemy.hp > 0) {
                    p.x = p.enemy.x; p.y = p.enemy.y;
                }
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

    if (g.run && (g.run.shieldReflectBuff || 0) > 0) {
        g.run.shieldReflectBuff = Math.max(0, g.run.shieldReflectBuff - rawDt);
    }
    const prevChrono = g.chronoTimer || 0;
    if (prevChrono > 0) {
        g.chronoTimer = Math.max(0, prevChrono - rawDt);
        if (g.chronoTimer === 0 && g.run?.skillMod === "chrono_shatter") {
            triggerChronoShatter(g);
        }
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
                        const dx = e.x - fl.x, dy = e.y - fl.y;
                        const d = Math.hypot(dx, dy);
                        if (d <= flR + (e.radius || 16)) {
                            const len = d || 1;
                            damageEnemy(g, e, pulseDmg, false, dx / len, dy / len);
                        }
                    }
                }
            }
            if (fl.life <= 0) g.activeFlares.splice(i, 1);
        }
    }

    // Semi-Open Room Discovery & Combat Trigger
    if (g.dungeon && g.roomState.cleared) {
        const insideRm = findRoomContainingPoint(g.dungeon, g.ship.x, g.ship.y, 48);
        if (insideRm) {
            g.dungeon.activeRoomId = insideRm.id;
            g.roomState.activeRoomType = insideRm.type;
            if (!insideRm.visited) { insideRm.visited = true; insideRm.discovered = true; }
            for (const nbId of Object.values(insideRm.neighbors)) {
                const nb = g.dungeon.rooms[nbId];
                if (nb) nb.discovered = true;
            }
            if (!insideRm.cleared && (insideRm.type === "combat" || insideRm.type === "miniboss")) {
                beginDungeonRoomCombat(g, insideRm);
            }
        } else {
            g.roomState.activeRoomType = "channel";
        }
    }

    // Skill Cooldowns & Greatsword Charge/Detonation Tick
    const inCombatRoom = !g.roomState.cleared;
    const curSk = g.getEquippedSkill();
    if (!curSk) {
        g.ship.offCd = 0; g.ship.defCd = 0; g.ship.skillReadyPct = 1;
    } else {
        if (g.debug?.flags?.instantCd) {
            g.ship.offCd = 0; g.ship.defCd = 0;
        } else if (inCombatRoom && !g.ship.gsCharging) {
            g.ship.offCd = Math.max(0, g.ship.offCd - dt * 0.65);
        }
        if (g.ship.offBuffer > 0) {
            g.ship.offBuffer = Math.max(0, g.ship.offBuffer - rawDt);
            if (g.ship.offCd <= 0) fireEquippedSkill(g);
        }
        const cdMult = curSk === "shield" ? (g.run?.defCdMult || 1) : (g.run?.offCdMult || 1);
        const curSkillMax = (SKILL_COOLDOWNS[curSk] || 8) * cdMult;
        g.ship.skillReadyPct = 1 - Math.min(1, g.ship.offCd / Math.max(0.1, curSkillMax));
        if (g.ship.offCd > 0) g.wasSkillCooling = true;
        else if (g.wasSkillCooling) {
            g.wasSkillCooling = false;
            g.skillReadyTimer = 2.4;
            g.skillReadyBlinkTimer = 0.56;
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
                spawned.isRealityElite = true;
                spawned.monolithId = sp.monolithId;
                spawned.radius = Math.max(spawned.radius || 18, 27);
            }
            g.r2d.spawnRing(sp.x, sp.y, "#ff3b4e", 42);
            g.r2d.spawnParticles(sp.x, sp.y, "#ff3b4e", 8, 130);
            g.audio.beep(310, 0.05, "square", 0.025);
            g.pendingSpawns.splice(i, 1);
        }
    }

    // Primary Weapons (delegated to weapons.js)
    updatePrimaryWeaponInput(g, dt);

    if (g.roomState.isMinigame && !g.roomState.cleared) {
        updateMinigame(g, dt, nowSec);
    } else {
        if (g.arenaMode === "theater") {
            updateTheaterTick(g, dt, rawDt, nowSec);
        } else if (g.arenaMode === "reality") {
            updateRealityTick(g, dt, rawDt);
        } else if (g.arenaMode === "deux") {
            updateDeuxTick(g, dt, rawDt, nowSec);
        } else if (g.arenaMode === "bestiary") {
            updateBestiaryTick(g, dt);
        } else if (!g.roomState.cleared && g.roomState.wave < g.roomState.maxWaves) {
            g.roomState.waveTimer -= dt;
            const noHostilesAlive = !g.enemies.some((e) => e && !e.isAlly);
            if ((noHostilesAlive && g.pendingSpawns.length === 0) || g.roomState.waveTimer <= 0) {
                g.roomState.wave += 1;
                g.roomState.waveTimer = WAVE_TIMEOUT_SEC;
                const activeRm = g.dungeon ? g.dungeon.rooms[g.dungeon.activeRoomId] : null;
                queueWaveTelegraphs(g, g.roomState.wave, activeRm);
            }
        }
        // Hacked Allied Units overload timer
        for (let i = g.enemies.length - 1; i >= 0; i--) {
            const al = g.enemies[i];
            if (!al || !al.isAlly || al.hp <= 0) continue;
            al.allyLife = (al.allyLife ?? 11.5) - dt;
            if (al.allyLife <= 0) {
                const bx = al.x, by = al.y;
                g.r2d.spawnRing(bx, by, "#6ee7ff", 108);
                g.r2d.spawnParticles(bx, by, "#6ee7ff", 18, 225);
                g.r2d.spawnParticles(bx, by, "#ffffff", 10, 175);
                g.r2d.addShake(6.5);
                g.audio.playSfx("explode");
                const blastDmg = Math.round(75 * (g.run?.damageMult || 1) * (g.run?.allyDamageMult || 1));
                for (const h of g.enemies) {
                    if (!h || h.isAlly || h.hp <= 0) continue;
                    const hd = Math.hypot(h.x - bx, h.y - by);
                    if (hd <= 112 + h.radius) {
                        damageEnemy(g, h, blastDmg, true, (h.x - bx) / (hd || 1), (h.y - by) / (hd || 1));
                    }
                }
                g.enemies.splice(i, 1);
            }
        }
        updateRoomProps(g, dt);
        updateEnemies(g, dt, nowSec);
    }

    // Projectiles & Lanza Physics (delegated to projectiles.js)
    updateBullets(g, dt);

    // Dead enemies cleanup
    for (let i = g.enemies.length - 1; i >= 0; i--) {
        const e = g.enemies[i];
        if (!e) continue;
        if (e.isDummy) continue;
        if (e.hp <= 0) {
            if (e.kind === "aphyl" && e.secretTruth && !e.secretFinaleTriggered) {
                e.secretFinaleTriggered = true;
                g.enemies.splice(i, 1);
                g.bullets = []; g.roomState.cleared = true;
                g.audio.playSpecialTrack("assets/audio/bgm/ending.mp3", 0.5);
                g.r2d.addFlash(0.45, "255, 255, 255"); g.r2d.addShake(12);
                g.ui.showVN(
                    getSecretFinaleChoiceDialogue(
                        () => setTimeout(() => g.triggerVictory("destroy"), 40),
                        () => setTimeout(() => g.triggerVictory("save"), 40)
                    ),
                    "DECISIÓN FINAL", null, { inPerson: true }
                );
                return;
            }
            if (e.kind === "deux_boss") {
                // Phase 2 transition & defeat cinematic managed inside updateDeuxTick!
                if (g.deux?.phase === 1 && e.hp < 1) e.hp = 1;
                continue;
            }
            const isBig = Boolean(e.bossTitle);
            if (!e.isAlly) {
                if (g.run) g.run.kills = (g.run.kills || 0) + 1;
                if (g.save?.stats) g.save.stats.totalKills = (g.save.stats.totalKills || 0) + 1;
                if (!e.museumDisplay && !e.isBestiaryDuel && g.arenaMode !== "bestiary" && g.save && markEnemyDefeated(g.save, e.kind)) {
                    persistSave(g.save);
                }
            }
            g.r2d.spawnRing(e.x, e.y, isBig ? "#e5c158" : "#ff3b4e", isBig ? 125 : 58);
            g.r2d.spawnParticles(e.x, e.y, isBig ? "#e5c158" : "#ff3b4e", isBig ? 28 : 14, isBig ? 260 : 195);
            g.r2d.spawnParticles(e.x, e.y, "#f4f3ec", isBig ? 12 : 5, 160);
            g.r2d.addShake(isBig ? 11 : 4.2);
            if (isBig) {
                g.r2d.addChroma(8); g.r2d.addFlash(0.25, "244, 243, 236");
                g.hitStop = 0.075; g.slowMoTimer = 0.24;
            } else g.hitStop = Math.max(g.hitStop, 0.025);
            g.audio.playSfx(isBig ? "boss_kill" : "enemy_kill");
            if (e.kind === "theater_princess") {
                if (!e.dying) {
                    startPrincessDeathCinematic(g, e);
                }
                continue;
            }
            if (g.arenaMode === "reality") {
                onRealityEnemyKilled(g, e);
                onRealityPillarEnemyKilled(g, e);
            }
            g.enemies.splice(i, 1);
        }
    }

    const hostilesRemaining = g.enemies.some((e) => e && !e.isAlly && !e.broken && !e.dying);
    const waitingTheaterWave = Boolean(g.arenaMode === "theater" && g.theater?.waitingNextWave);
    const waitingTheaterRespawn = Boolean(g.arenaMode === "theater" && g.theater && !g.theater.bossSpawned && !g.theater.reinforcementsSpawned && g.theater.reinforcementsQueue?.length);
    const activePillar = g.arenaMode === "reality" && g.reality?.activePillarId
        ? g.reality.pillars.find((p) => p.id === g.reality.activePillarId)
        : null;
    const pillarHostilesLeft = activePillar
        ? g.enemies.some((e) => e && !e.isAlly && !e.broken && !e.dying && e.pillarId === activePillar.id)
        : hostilesRemaining;
    const pillarPendingLeft = activePillar
        ? g.pendingSpawns.some((sp) => sp.pillarId === activePillar.id)
        : g.pendingSpawns.length > 0;
    const realityReadyClear = Boolean(activePillar && activePillar.state === "cleanup");
    const canClearRoom = g.arenaMode === "reality"
        ? realityReadyClear
        : (g.arenaMode === "theater" || g.roomState.wave >= g.roomState.maxWaves);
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
            if ((id === "quest_cable" || id === "unlock_railgun_drop") && bestD < 48) {
                interactStation(g, g.nearestStation);
                return;
            }
            const isAutoDoor = id === "dng_stairs"
                || id === "aftermath_door_z2"
                || id === "aftermath_door_z3"
                || id === "aftermath_door_aphyl"
                || id === "aftermath_refugio";
            if (!g.isTransitioningRoom && g.doorGraceTimer <= 0 && isAutoDoor && bestD < 54) {
                interactStation(g, g.nearestStation);
                return;
            }
        }
    } else {
        g.nearestStation = null;
    }

    g.syncHUD(false);
}
