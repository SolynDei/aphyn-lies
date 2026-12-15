// Combat & Soul Knight Semi-Open Dungeon Run Orchestration Module:
// Zonas -> 3 Niveles (7-9 Habitaciones + Canales Estrechos) -> Jefe de Zona!
// Handles room-entry lockdowns, wave telegraphs, 5 unlockable skills, skill piece drops & Zona 1 victory!

import { VoxelMap, CELL_WALL } from "../engine/voxel-map.js";
import { persistSave } from "../core/save.js";
import { SKILL_COOLDOWNS, SKILLS_REGISTRY, WEAPONS_REGISTRY, GIFT_CATALOG, GIFT_IDS } from "../data/catalog.js";
import { ENEMY_REGISTRY, HP_PER_HEART, getEnemyPoolForRoom, getRoomHpScale, getZoneDamageMult } from "../data/enemies-config.js";
import { hasUnlockedSecretTruth, getSecretFinaleChoiceDialogue } from "../dialogue/endings.js";
import { explodeBarrel, updateRoomProps, checkSecretWallBreach, claimSecretCache } from "./interactables.js";
import { updateMinigame } from "./minigame.js";
import { updateEnemies } from "./enemies-ai.js";
import { DUNGEON_W, DUNGEON_H, generateZoneDungeon, findRoomContainingPoint, setRoomLockdown } from "./dungeon-gen.js";
import { interactStation } from "./hub-zones.js";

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

    const up = g.save.upgrades || {};
    const maxHp = (1 + (up.maxHp || 0) + (g.save.unlockedWing ? 1 : 0)) * HP_PER_HEART;
    const skillCdFactor = Math.pow(0.91, up.skillCd || 0);
    const homingLevels = [0, 0.48, 0.92, 1.42, 1.98]; // Subtle micro-missile turn rate (rad/s)
    const lightRank = Math.max(0, Math.min(4, up.light || 0));
    const lightHaloArr = [140, 178, 222, 270, 326];
    const lightConeArr = [0.47, 0.56, 0.66, 0.78, 0.92];
    const lightDarkArr = [0.90, 0.87, 0.84, 0.80, 0.75];
    const radarRank = Math.max(0, Math.min(4, up.radar || 0));
    const hasNightVision = lightRank >= 4 && radarRank >= 4 && (up.nightVision || 0) >= 1;
    const radarRangeArr = [0, 310, 460, 640, 860];
    const radarIntArr = [0, 2.2, 1.75, 1.35, 1.0];

    g.run = {
        hp: maxHp,
        maxHp,
        tookDamage: false,
        kills: 0,
        elapsedSec: 0,
        gold: (up.startGold || 0) * 15,
        goldGainMult: 1 + (up.startGold || 0) * 0.12,
        minigameDoneThisRun: false,
        damageMult: (1 + (up.damage || 0) * 0.12) * (hasBribe ? 1.25 : 1),
        fireRateMult: Math.pow(0.91, up.fireRate || 0),
        moveSpeed: Math.round(315 * (1 + (up.moveSpeed || 0) * 0.085)),
        offCdMult: skillCdFactor,
        defCdMult: skillCdFactor,
        railDmgMult: 1,
        shieldDurBonus: 0,
        accuracyFactor: Math.max(0.06, 1 - (up.accuracy || 0) * 0.185),
        accuracyRank: up.accuracy || 0,
        spreadTighten: Math.max(0.58, 1 - (up.accuracy || 0) * 0.08),
        bonusProjectiles: up.amount || 0,
        projSpeedMult: 1 + (up.projSpeed || 0) * 0.13,
        bonusPierce: up.pierce || 0,
        homingRate: homingLevels[Math.min(4, up.homing || 0)] || 0,
        homingRank: up.homing || 0,
        allyDamageMult: 1 + (up.homing || 0) * 0.18,
        bonusIFrames: (up.armor || 0) * 0.25,
        armorRank: up.armor || 0,
        armorReduction: (up.armor || 0) * 3,
        lightRank,
        lightHaloR: lightHaloArr[lightRank],
        lightOuterHalf: lightConeArr[lightRank],
        lightDarkAlpha: lightDarkArr[lightRank],
        lightBoostAlpha: 0.16 + lightRank * 0.02,
        nightVision: hasNightVision,
        radarRank,
        radarRange: radarRangeArr[radarRank],
        radarInterval: radarIntArr[radarRank],
        boons: hasBribe ? ["Soborno +25%"] : []
    };
    g.ship.offCd = 0; g.ship.defCd = 0;
    g.wasSkillCooling = false;
    g.events.emit("onRunStarted", { run: g.run });

    loadRoom(g, 1, 1, false);
}

// Loads a Soul Knight Multi-Room Nivel (`zone`, `level` 1..3) OR the Zone Boss Chamber (`isBossRoom = true`)!
export function loadRoom(g, floor, room, isBossRoom = false) {
    const zone = floor || 1;
    const level = Math.max(1, Math.min(3, room || 1));

    g.mode = "COMBAT";
    g.ship.dead = false;
    g.deathSeq = null;
    g.activeFlares = [];
    g.chronoTimer = 0;
    if (zone > (g.save.highestFloor || 1)) {
        g.save.highestFloor = zone;
        persistSave(g.save);
    }
    g.clearRoomObjects();

    if (isBossRoom) {
        g.dungeon = null;
        g.pasilloState = null;
        g.scrollCamera = false;
        g.arenaW = BOSS_W;
        g.arenaH = BOSS_H;
        g.arenaMode = (zone === 1 || zone === 2) ? "chess" : "combat";

        g.voxelMap = new VoxelMap(g.arenaW, g.arenaH, 10);
        g.voxelMap.generateOpenRoom(false, zone === 1 ? "chess" : "bunker");
        // Add 4 tactical destructible marble corner pillars in the Zona 1 Boss Arena!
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
        g.voxelMap.rebuildCanvas();

        g.roomState = {
            floor: zone, room: level, isBossRoom: true, isMinigame: false,
            activeRoomType: "boss",
            wave: 1, maxWaves: 1, waveTimer: WAVE_TIMEOUT_SEC, cleared: false
        };

        g.ship.x = 0; g.ship.y = g.arenaH - 82;
        g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;
        g.ship.angle = 0; g.ship.iFrames = 0.9;
        g.cam.x = 0; g.cam.y = 0;

        primeSkillCooldownOnEnter(g);
        g.syncMobileButtons();
        g.audio.playBgm("boss");
        spawnFloorBoss(g, zone);
        g.saveRunCheckpoint("dungeon_level", { zone, level: 3, isBoss: true }, false);
        g.syncHUD(true);
        g.syncCrtVisibility();
        return;
    }

    // === SEMI-OPEN MULTI-ROOM NIVEL (7-9 HABITACIONES + CANALES ESTRECHOS) ===
    g.scrollCamera = true;
    g.arenaW = DUNGEON_W;
    g.arenaH = DUNGEON_H;
    g.arenaMode = zone === 1 ? "chess" : "combat";

    const dng = generateZoneDungeon(g, zone, level);
    const startRm = dng.rooms[dng.startRoomId];

    // Start peacefully inside the Start Habitación — combat ONLY begins when entering an uncleared Combat/Miniboss Habitación!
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

    // Reveal adjacent room existence on minimap from Start Room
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

// Begin Lockdown Combat inside a specific Dungeon Habitación!
function beginDungeonRoomCombat(g, rm) {
    const { zone, level } = g.dungeon;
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
    g.audio.beep(245, 0.08, "sawtooth", 0.038);

    const floorTrack = zone === 1 ? "combat_f1" : (zone === 2 ? "combat_f2" : "combat_f3");
    g.audio.playBgm(rm.type === "miniboss" ? "miniboss" : floorTrack);
    queueWaveTelegraphs(g, 1, rm);
    g.syncHUD(false);
    g.syncMobileButtons();
}

export function queueWaveTelegraphs(g, waveNum, targetRoom = null) {
    const { floor, room } = g.roomState;
    const rm = targetRoom || (g.dungeon ? g.dungeon.rooms[g.dungeon.activeRoomId] : null);
    const isMinibossRoom = rm ? (rm.type === "miniboss") : false;

    const count = isMinibossRoom
        ? (2 + Math.min(2, room))
        : (3 + waveNum + Math.floor(room * 0.7));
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
        const baseHp = Math.round(2.5 * 1.45 * HP_PER_HEART * roomScale * cfg.hpMult);
        g.pendingSpawns.push({
            kind, x: spot.x, y: spot.y,
            hp: baseHp,
            bossTitle: null,
            timer: 0.9 + i * 0.08, maxTimer: 0.9 + i * 0.08
        });
    }

    if (isMinibossRoom && waveNum === 1) {
        g.audio.playSfx("alarm");
        const mbSpot = g.voxelMap.findClearSpotInRect(x0 + 24, y0 + 24, x1 - 24, y1 - 24, 42, g.ship.x, g.ship.y, 145);
        const mbHp = Math.round((13 + room * 4.5) * 1.5 * HP_PER_HEART);
        let mbKind = "chess_miniboss";
        let mbTitle = `TORRE REAL // NIVEL ${floor}-${room}`;
        if (floor === 1 && room === 2) {
            mbKind = "chess_knight_boss";
            mbTitle = `CABALLO REAL // NIVEL ${floor}-${room}`;
        } else if (floor === 1 && room >= 3) {
            mbKind = "chess_bishop_boss";
            mbTitle = `ALFIL CORONADO // NIVEL ${floor}-${room}`;
        }
        g.pendingSpawns.push({
            kind: mbKind, x: mbSpot.x, y: mbSpot.y, hp: mbHp,
            bossTitle: mbTitle, timer: 1.25, maxTimer: 1.25
        });
        g.ui.toast(`Minijefe detectado: ${mbTitle.split(" //")[0]}`);
    }
}

export function addEnemy(g, kind, x, y, hp, bossTitle = null, isAlly = false) {
    const cfg = ENEMY_REGISTRY[kind] || { name: "ENTIDAD HOSTIL", radius: 18 };
    const ent = {
        kind, x, y, vx: 0, vy: 0, kbX: 0, kbY: 0, aimX: 0, aimY: 1,
        squashX: 1, squashY: 1, hp, maxHp: hp, hitFlash: 0, stunTimer: 0,
        radius: cfg.radius,
        fireTimer: 0.9 + Math.random() * 0.85,
        actionTimer: 1.1 + Math.random() * 0.8,
        telegraph: 0, heavyWindup: 0, dashTimer: 0,
        chargeDx: 0, chargeDy: 1,
        jumpTimer: 0, jumpDuration: 0.65, jumpOffset: 0,
        startX: x, startY: y, landX: x, landY: y,
        hasLOS: isAlly, visibleInLight: isAlly,
        hackPct: isAlly ? 100 : 0,
        isAlly: Boolean(isAlly),
        allyLife: isAlly ? 11.5 : 0,
        allyMaxLife: 11.5,
        allyContactCd: 0,
        displayName: isAlly ? `ALIADO // ${cfg.name}` : (bossTitle || cfg.name),
        bossTitle: isAlly ? null : bossTitle
    };
    g.enemies.push(ent);
    return ent;
}

function summonZoneAlly(g, nearX, nearY) {
    const floor = g.roomState?.floor || 1;
    const room = g.roomState?.room || 1;
    const pool = getEnemyPoolForRoom(floor, room);
    const kind = pool[(Math.random() * pool.length) | 0] || "chess_pawn";
    const cfg = ENEMY_REGISTRY[kind] || { name: "ALIADO", hpMult: 1 };
    const roomScale = getRoomHpScale(floor, room);
    const spot = g.voxelMap.findNearestClearSpot(nearX + (Math.random() - 0.5) * 90, nearY + (Math.random() - 0.5) * 90, 28);
    const hp = Math.round(2.5 * 1.45 * HP_PER_HEART * roomScale * cfg.hpMult);
    addEnemy(g, kind, spot.x, spot.y, hp, null, true);
    g.r2d.spawnRing(spot.x, spot.y, "#6ee7ff", 78);
    g.r2d.spawnParticles(spot.x, spot.y, "#6ee7ff", 16, 180);
    g.r2d.spawnFloatText(spot.x, spot.y - 24, "ALIADO INVOCADO", "#6ee7ff", true);
    g.audio.playSfx("seal");
}

function applyEnemyHack(g, e, hackAmt) {
    if (!e || e.isAlly || e.hp <= 0) return;
    const isBoss = Boolean(e.bossTitle);
    const mult = isBoss ? (e.kind === "chess_boss" || e.kind === "aphyl" ? 0.34 : 0.44) : 1.0;
    e.hackPct = Math.min(100, (e.hackPct || 0) + hackAmt * mult);

    if (e.hackPct >= 100) {
        if (isBoss) {
            // Against Bosses & Minibosses: reset bar, deal digital shock & summon a random Zone Ally!
            e.hackPct = 0;
            damageEnemy(g, e, Math.round(45 * (g.run?.damageMult || 1)), true, 0, -1);
            summonZoneAlly(g, e.x, e.y);
        } else {
            // Normal enemy converts into a temporary Allied Unit that fights & explodes when timer ends!
            e.isAlly = true;
            e.hackPct = 100;
            e.hp = e.maxHp;
            e.allyLife = 11.5;
            e.allyMaxLife = 11.5;
            e.stunTimer = 0;
            e.telegraph = 0;
            e.heavyWindup = 0;
            e.visibleInLight = true;
            e.displayName = `ALIADO // ${e.displayName}`;
            g.r2d.spawnRing(e.x, e.y, "#6ee7ff", 74);
            g.r2d.spawnParticles(e.x, e.y, "#6ee7ff", 18, 195);
            g.r2d.spawnParticles(e.x, e.y, "#ffffff", 8, 150);
            g.r2d.spawnFloatText(e.x, e.y - e.radius - 10, "¡HACKEADO!", "#6ee7ff", true);
            g.audio.playSfx("seal");
        }
    }
}

export function spawnFloorBoss(g, floor) {
    if (floor === 1 || floor === 2) {
        const hp = (floor === 1 ? 96 : 135) * HP_PER_HEART;
        const title = floor === 1 ? "EL PEÓN DEL TABLERO // JEFE ZONA 1" : "PEÓN REAL // ZONA 2";
        g.enemies.push({
            kind: "chess_boss", piece: "pawn", promoted: false,
            x: 0, y: -g.arenaH + 74, vx: 0, vy: 0, kbX: 0, kbY: 0,
            squashX: 1, squashY: 1, hp, maxHp: hp, hitFlash: 0, stunTimer: 0,
            radius: 30, stateTimer: 1.35, morphTimer: 7.0, jumpOffset: 0,
            hasLOS: true, visibleInLight: true, displayName: title, bossTitle: title
        });
        g.ui.toast("El Peón avanza hacia el extremo del Tablero para coronarse");
    } else {
        const truth = hasUnlockedSecretTruth(g.save);
        addEnemy(g, "aphyl", 0, -g.arenaH + 95, (truth ? 248 : 188) * HP_PER_HEART, "APHYL // SOBERANA DEL BÚNKER");
        const boss = g.enemies[g.enemies.length - 1];
        if (boss) { boss.secretTruth = truth; boss.secretPhase = 0; }
        g.ui.toast("Encuentro final: APHYL");
    }
}

// Throw Charged Boomerang Lanza: pierces out & back, returns MUCH faster if it strikes an enemy!
export function throwChargedLance(g, charge = 1) {
    const wep = WEAPONS_REGISTRY.lance;
    const c = Math.max(0.15, Math.min(1, charge));
    const baseAng = g.ship.angle - Math.PI / 2;
    const accFactor = g.run?.accuracyFactor ?? 1.0;
    const jitterAmp = (wep.jitter ?? 0.045) * accFactor;
    const a = baseAng + (Math.random() - 0.5) * 2 * jitterAmp;
    const dx = Math.cos(a), dy = Math.sin(a);

    const spd = wep.bulletSpeed * (0.68 + 0.55 * c) * (g.run?.projSpeedMult || 1);
    const maxRange = (250 + 360 * c) * (1 + ((g.run?.projSpeedMult || 1) - 1) * 0.45);
    const dmg = Math.round(wep.damage * (0.68 + 0.72 * c) * (g.run?.damageMult || 1));

    g.ship.scaleX = 1.24;
    g.ship.scaleY = 0.78;
    g.r2d.addCameraPunch(-dx, -dy, 2.2 + c * 2.8);
    g.r2d.spawnParticles(g.ship.x + dx * 20, g.ship.y + dy * 20, c >= 0.95 ? "#ffe596" : "#f4f2ea", c >= 0.95 ? 9 : 5, 150);

    g.bullets.push({
        friendly: true,
        isLance: true,
        weaponId: "lance",
        phase: "out", // "out" -> "return"
        fastReturn: false,
        fullCharged: c >= 0.95,
        x: g.ship.x + dx * 22,
        y: g.ship.y + dy * 22,
        vx: dx * spd,
        vy: dy * spd,
        speed: spd,
        distTraveled: 0,
        maxRange,
        homingRate: g.run?.homingRate || 0,
        trailT: 0,
        dmg,
        radius: wep.radius || 6.5,
        wallCarveR: wep.wallCarveR || 16,
        pierceLeft: 99,
        hitIdsOut: new Set(),
        hitIdsBack: new Set(),
        life: 7.5
    });

    g.audio.beep(c >= 0.95 ? 740 : 540, 0.08, "triangle", 0.048);
    g.audio.playSfx("shot");
    g.events.emit("onPrimaryFired", { weapon: wep, charge: c });
}

// Contrato Virtuoso (Katana): Wide Crescent Slash Cone that Destroys ALL Enemy Projectiles!
// Passive translations: amount -> +24% range & +18% arc, projSpeed -> +15% range, accuracy -> +9% crit,
// pierce -> forward piercing slash wave, homing -> subtle forward lunge toward target!
export function fireKatanaSlash(g) {
    const wep = WEAPONS_REGISTRY.katana;
    const baseAng = g.ship.angle - Math.PI / 2;
    const nx = Math.cos(baseAng), ny = Math.sin(baseAng);

    const amt = g.run?.bonusProjectiles || 0;
    const spdMult = g.run?.projSpeedMult || 1;
    const accRank = g.run?.accuracyRank || 0;
    const pierceLv = g.run?.bonusPierce || 0;
    const homingRank = g.run?.homingRank || 0;

    const range = Math.round((wep.slashRange || 108) * (1 + amt * 0.24) * (1 + (spdMult - 1) * 1.15));
    const arc = Math.min(Math.PI * 1.35, (wep.slashArc || 1.52) * (1 + amt * 0.18));
    const swingDir = (g.ship.katanaSwingDir || 1);
    g.ship.katanaSwingDir = -swingDir;
    g.ship.katanaSwingAnim = 0.22;

    // Homing translation: gentle tactical lunge toward enemy in front!
    if (homingRank > 0) {
        const lunge = 110 + homingRank * 48;
        g.ship.dashVx = (g.ship.dashVx || 0) + nx * lunge;
        g.ship.dashVy = (g.ship.dashVy || 0) + ny * lunge;
    }

    const critChance = accRank * 0.09;
    const isCrit = Math.random() < critChance;
    const dmg = Math.round(wep.damage * (g.run?.damageMult || 1) * (isCrit ? 1.5 : 1));

    g.ship.scaleX = 1.24;
    g.ship.scaleY = 0.8;
    g.r2d.addCameraPunch(nx, ny, 2.4);
    g.r2d.spawnSlashArc(g.ship.x, g.ship.y, baseAng, range, arc, swingDir, isCrit ? "#ffffff" : "#dcd6c2");
    g.audio.beep(isCrit ? 820 : 620, 0.06, "sawtooth", 0.032);
    g.audio.beep(isCrit ? 480 : 340, 0.075, "triangle", 0.028);

    // 1. DESTROY ALL ENEMY PROJECTILES INSIDE THE SLASH CONE!
    let parried = 0;
    for (let i = g.bullets.length - 1; i >= 0; i--) {
        const b = g.bullets[i];
        if (b.friendly) continue;
        const bx = b.x - g.ship.x, by = b.y - g.ship.y;
        const d = Math.hypot(bx, by);
        if (d > range + b.radius + 14) continue;
        let diff = Math.abs(Math.atan2(by, bx) - baseAng) % (Math.PI * 2);
        if (diff > Math.PI) diff = Math.PI * 2 - diff;
        if (diff <= arc * 0.56 || d < 32) {
            g.r2d.spawnParticles(b.x, b.y, "#ffffff", 6, 165);
            g.r2d.spawnRing(b.x, b.y, "#181a24", 22);
            g.bullets.splice(i, 1);
            parried++;
        }
    }
    if (parried > 0) {
        g.audio.playSfx("parry");
        g.hitStop = Math.max(g.hitStop, 0.018);
    }

    // 2. CLEAVE HOSTILE ENEMIES INSIDE THE SLASH CONE (never harms allies!)
    for (const e of g.enemies) {
        if (e.isAlly || e.hp <= 0 || (e.jumpOffset || 0) > 22) continue;
        const ex = e.x - g.ship.x, ey = e.y - g.ship.y;
        const d = Math.hypot(ex, ey);
        if (d > range + e.radius) continue;
        let diff = Math.abs(Math.atan2(ey, ex) - baseAng) % (Math.PI * 2);
        if (diff > Math.PI) diff = Math.PI * 2 - diff;
        if (diff <= arc * 0.54 || d < e.radius + 26) {
            const len = d || 1;
            damageEnemy(g, e, dmg, isCrit, ex / len, ey / len);
        }
    }

    // 3. Slice Barrels, Lamps & Destructible Walls along the slash edge!
    for (const p of [...g.roomProps]) {
        if (p.kind !== "barrel" || p.exploded) continue;
        const px = p.x - g.ship.x, py = p.y - g.ship.y;
        const d = Math.hypot(px, py);
        if (d > range + p.radius) continue;
        let diff = Math.abs(Math.atan2(py, px) - baseAng) % (Math.PI * 2);
        if (diff > Math.PI) diff = Math.PI * 2 - diff;
        if (diff <= arc * 0.55) {
            p.hp -= dmg; p.hitFlash = 0.08;
            if (p.hp <= 0) explodeBarrel(g, p);
        }
    }
    for (let k = -1; k <= 1; k++) {
        const a = baseAng + k * (arc * 0.28);
        const wx = g.ship.x + Math.cos(a) * (range * 0.72);
        const wy = g.ship.y + Math.sin(a) * (range * 0.72);
        g.voxelMap.damageRadius(wx, wy, wep.wallCarveR || 18, 1, 14);
        g.handleBrokenLamps(g.voxelMap.checkBrokenLamps(wx, wy, 22));
    }

    // 4. Pierce passive translation: fire a forward crescent energy wave blade!
    if (pierceLv > 0) {
        const wSpd = 560 * spdMult;
        g.bullets.push({
            friendly: true,
            isSlashWave: true,
            weaponId: "katana",
            x: g.ship.x + nx * 28,
            y: g.ship.y + ny * 28,
            vx: nx * wSpd,
            vy: ny * wSpd,
            speed: wSpd,
            homingRate: 0,
            dmg: Math.round(dmg * 0.65),
            radius: 12 + amt * 3,
            wallCarveR: 16,
            pierceLeft: pierceLv,
            hitIds: new Set(),
            life: 0.55
        });
    }
    g.events.emit("onPrimaryFired", { weapon: wep });
}

// Chip de Ampliación VK01 (9S Pod 153): Orbiting Pod fires homing cyan hack projectiles!
export function firePodVolley(g) {
    const wep = WEAPONS_REGISTRY.pod;
    const podX = g.pod ? g.pod.x : (g.ship.x + 26);
    const podY = g.pod ? g.pod.y : (g.ship.y - 18);
    const baseAng = g.ship.angle - Math.PI / 2;

    const pellets = 1 + (g.run?.bonusProjectiles || 0);
    const spread = pellets > 1 ? 0.34 : 0;
    const spd = (wep.bulletSpeed || 470) * (g.run?.projSpeedMult || 1);
    const totalPierce = g.run?.bonusPierce || 0;
    const hackPerHit = (wep.hackPerHit || 26) * (1 + (g.run?.accuracyRank || 0) * 0.14);
    const podHoming = 4.6 + (g.run?.homingRank || 0) * 1.15;

    if (g.pod) g.pod.recoil = 0.14;
    g.r2d.spawnParticles(podX, podY, "#ff3b4e", 3, 85);

    for (let i = 0; i < pellets; i++) {
        const off = pellets > 1 ? (-spread / 2 + (spread * i) / (pellets - 1)) : 0;
        const a = baseAng + off;
        const sx = podX + Math.cos(a) * 11;
        const sy = podY + Math.sin(a) * 11;
        g.bullets.push({
            friendly: true,
            isPodShot: true,
            weaponId: "pod",
            x: sx,
            y: sy,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            speed: spd,
            homingRate: podHoming,
            homingRange: 560,
            homingWide: true,
            hackAmt: hackPerHit,
            trail: [{ x: sx, y: sy }],
            trailT: 0,
            dmg: Math.round((wep.damage || 14) * (g.run?.damageMult || 1)),
            radius: wep.radius || 2.8,
            wallCarveR: wep.wallCarveR || 13,
            pierceLeft: totalPierce,
            hitIds: totalPierce > 0 ? new Set() : null,
            life: (wep.life || 2.2) * (1 + ((g.run?.projSpeedMult || 1) - 1) * 0.35)
        });
    }
    g.audio.beep(780, 0.045, "sine", 0.032);
    g.events.emit("onPrimaryFired", { weapon: wep });
}

export function firePrimaryWeapon(g) {
    const wep = WEAPONS_REGISTRY[g.save.equippedWeapon] || WEAPONS_REGISTRY.pulse;
    if (wep.isLance) {
        throwChargedLance(g, 0.55);
        return;
    }
    if (wep.isKatana) {
        fireKatanaSlash(g);
        return;
    }
    if (wep.isPod) {
        firePodVolley(g);
        return;
    }
    const baseAng = g.ship.angle - Math.PI / 2;
    const nx = Math.cos(baseAng), ny = Math.sin(baseAng);
    const perpX = -ny, perpY = nx;

    const bonusProj = g.run?.bonusProjectiles || 0;
    const pellets = (wep.pellets || 1) + bonusProj;
    const accFactor = g.run?.accuracyFactor ?? 1.0;
    const spreadTighten = g.run?.spreadTighten ?? 1.0;
    const baseSpread = (wep.spread || 0) > 0
        ? wep.spread * spreadTighten
        : (bonusProj > 0 ? 0.075 * bonusProj * Math.max(0.45, accFactor) : 0);
    const jitterAmp = (wep.jitter ?? 0.16) * accFactor;

    const spd = wep.bulletSpeed * (g.run?.projSpeedMult || 1);
    const totalPierce = (wep.pierce || 0) + (g.run?.bonusPierce || 0);
    const homingRate = g.run?.homingRate || 0;
    // Slight per-bolt scaling when Duplicator adds extra bolts to single-shot weapons so it feels strong without breaking bosses
    const dupScale = (wep.pellets || 1) === 1 && bonusProj > 0 ? (1 - bonusProj * 0.12) : 1;

    g.ship.scaleX = pellets > 1 ? 1.22 : 1.13;
    g.ship.scaleY = pellets > 1 ? 0.8 : 0.88;
    g.r2d.addCameraPunch(-nx, -ny, pellets > 1 ? 2.2 : 1.15);

    for (let i = 0; i < pellets; i++) {
        const fanOffset = pellets > 1 ? (-baseSpread / 2 + (baseSpread * i) / (pellets - 1)) : 0;
        const randJitter = (Math.random() - 0.5) * 2 * jitterAmp;
        const a = baseAng + fanOffset + randJitter;
        const dx = Math.cos(a), dy = Math.sin(a);
        const lat = ((wep.pellets || 1) === 1 && pellets > 1) ? ((i - (pellets - 1) * 0.5) * 6.5) : 0;

        g.bullets.push({
            friendly: true,
            weaponId: wep.id,
            x: g.ship.x + nx * 20 + perpX * lat,
            y: g.ship.y + ny * 20 + perpY * lat,
            vx: dx * spd,
            vy: dy * spd,
            speed: spd,
            homingRate,
            trailT: 0,
            dmg: wep.damage * g.run.damageMult * dupScale,
            radius: wep.radius,
            wallCarveR: wep.wallCarveR || 15,
            pierceLeft: totalPierce,
            hitIds: totalPierce > 0 ? new Set() : null,
            life: (wep.life || 1.65) * (1 + ((g.run?.projSpeedMult || 1) - 1) * 0.35)
        });
    }
    g.audio.playSfx(wep.id === "shotgun" ? "hit" : "shot");
    g.events.emit("onPrimaryFired", { weapon: wep });
}

// Unified 1-Slot Skill Dispatcher (Railgun, Escudo Fase, Bengala Sonora, Pulso EMP, Cronómetro!)
export function fireEquippedSkill(g) {
    const sk = g.getEquippedSkill();
    if (!sk) return;
    if (sk === "shield") { fireDefensiveSkill(g); return; }
    if (sk === "flare") { fireFlareSkill(g); return; }
    if (sk === "emp") { fireEmpSkill(g); return; }
    if (sk === "chrono") { fireChronoSkill(g); return; }
    fireOffensiveSkill(g);
}

export function fireOffensiveSkill(g) {
    if (!g.getEquippedSkill()) return;
    if (g.ship.offCd > 0 && !g.debug?.flags?.instantCd) { g.ship.offBuffer = 0.14; return; }
    g.ship.offBuffer = 0;
    g.ship.offCd = g.debug?.flags?.instantCd ? 0 : ((SKILL_COOLDOWNS.railgun || 9) * g.run.offCdMult);

    const dx = Math.sin(g.ship.angle), dy = -Math.cos(g.ship.angle);
    const len = 1450;
    const ex = g.ship.x + dx * len, ey = g.ship.y + dy * len;
    g.ship.scaleX = 1.28; g.ship.scaleY = 0.74;
    g.r2d.spawnBeam(g.ship.x, g.ship.y, ex, ey, "#dcd6c2");
    g.r2d.addCameraPunch(-dx, -dy, 9.5);
    g.r2d.addShake(8.5); g.r2d.addChroma(5.5);
    g.r2d.addFlash(0.18, "244, 243, 236");
    g.hitStop = 0.055;

    const carveRes = g.voxelMap.carveBeamLine(g.ship.x, g.ship.y, ex, ey, 19);
    checkSecretWallBreach(g);
    if (carveRes.destroyed > 0) {
        for (let k = 0; k < Math.min(20, carveRes.destroyed); k++) {
            const t = 40 + Math.random() * 420;
            g.r2d.spawnParticles(g.ship.x + dx * t, g.ship.y + dy * t, k % 2 ? "#ff9b42" : "#3a2a24", 2, 145);
        }
    }
    g.handleBrokenLamps(carveRes.brokenLamps);
    for (let k = 0; k < 5; k++) g.r2d.spawnShipPixelShard(g.ship.x - dx * 12, g.ship.y - dy * 12, -dx * 110, -dy * 110, true);
    g.audio.playSfx("railgun");

    const dmg = Math.round(7.5 * HP_PER_HEART * g.run.damageMult * g.run.railDmgMult);
    g.enemies.forEach((e) => {
        if (e.isAlly || (e.jumpOffset || 0) > 24) return;
        const rx = e.x - g.ship.x, ry = e.y - g.ship.y;
        const proj = rx * dx + ry * dy;
        if (proj > -10 && proj < len && Math.abs(rx * (-dy) + ry * dx) < e.radius + 20) {
            damageEnemy(g, e, dmg, true, dx, dy);
        }
    });
    for (const p of [...g.roomProps]) {
        const rx = p.x - g.ship.x, ry = p.y - g.ship.y;
        const proj = rx * dx + ry * dy;
        if (proj <= -10 || proj >= len) continue;
        if (p.kind === "barrel" && !p.exploded && Math.abs(rx * (-dy) + ry * dx) < p.radius + 22) explodeBarrel(g, p);
    }
}

export function fireDefensiveSkill(g) {
    if (g.ship.offCd > 0 && !g.debug?.flags?.instantCd) { g.ship.offBuffer = 0.14; return; }
    g.ship.offBuffer = 0;
    g.ship.offCd = g.debug?.flags?.instantCd ? 0 : ((SKILL_COOLDOWNS.shield || 5.5) * g.run.defCdMult);
    g.ship.shieldTimer = 0.95 + g.run.shieldDurBonus;
    g.ship.iFrames = Math.max(g.ship.iFrames, g.ship.shieldTimer);

    const mv = g.getMoveVector();
    g.ship.dashVx = mv.x * 540; g.ship.dashVy = mv.y * 540;
    g.ship.scaleX = 0.78; g.ship.scaleY = 1.26;
    g.r2d.addCameraPunch(mv.x, mv.y, 5.5);
    g.r2d.spawnRing(g.ship.x, g.ship.y, "#dcd6c2", 74);
    for (let k = 0; k < 6; k++) g.r2d.spawnShipPixelShard(g.ship.x, g.ship.y, -mv.x * 90, -mv.y * 90, true);
    g.audio.playSfx("shield");
}

function fireFlareSkill(g) {
    if (g.ship.offCd > 0 && !g.debug?.flags?.instantCd) { g.ship.offBuffer = 0.14; return; }
    g.ship.offBuffer = 0;
    g.ship.offCd = g.debug?.flags?.instantCd ? 0 : ((SKILL_COOLDOWNS.flare || 8.5) * g.run.offCdMult);

    const dx = Math.sin(g.ship.angle), dy = -Math.cos(g.ship.angle);
    const spot = g.voxelMap.findNearestClearSpot(g.ship.x + dx * 155, g.ship.y + dy * 155, 22);
    if (!g.activeFlares) g.activeFlares = [];
    const dur = 7.5 + (g.run.shieldDurBonus || 0) * 2;
    g.activeFlares.push({ x: spot.x, y: spot.y, life: dur, maxLife: dur, radius: 245, pulseT: 0 });
    g.r2d.spawnBeam(g.ship.x, g.ship.y, spot.x, spot.y, "#ffe29a");
    g.r2d.spawnRing(spot.x, spot.y, "#ffe29a", 125);
    g.r2d.spawnParticles(spot.x, spot.y, "#ffe29a", 16, 175);
    g.audio.playSfx("crystal");
}

function fireEmpSkill(g) {
    if (g.ship.offCd > 0 && !g.debug?.flags?.instantCd) { g.ship.offBuffer = 0.14; return; }
    g.ship.offBuffer = 0;
    g.ship.offCd = g.debug?.flags?.instantCd ? 0 : ((SKILL_COOLDOWNS.emp || 10.0) * g.run.offCdMult);

    const empR = 320;
    g.r2d.addShake(9);
    g.r2d.addChroma(7);
    g.r2d.addFlash(0.24, "156, 230, 242");
    g.r2d.spawnRing(g.ship.x, g.ship.y, "#9ce6f2", empR);
    g.audio.playSfx("tvglitch");

    // Shatter nearby lamps, clear enemy projectiles & freeze enemies for 2s!
    const broken = [];
    for (const l of g.voxelMap.lamps) {
        if (!l.broken && Math.hypot(l.x - g.ship.x, l.y - g.ship.y) <= 275) {
            l.broken = true;
            broken.push(l);
        }
    }
    if (broken.length) g.handleBrokenLamps(broken);
    for (let i = g.bullets.length - 1; i >= 0; i--) {
        const b = g.bullets[i];
        if (!b.friendly && Math.hypot(b.x - g.ship.x, b.y - g.ship.y) <= empR) {
            g.r2d.spawnParticles(b.x, b.y, "#9ce6f2", 5, 120);
            g.bullets.splice(i, 1);
        }
    }
    for (const e of g.enemies) {
        if (e.isAlly) continue;
        if (Math.hypot(e.x - g.ship.x, e.y - g.ship.y) <= empR) {
            e.stunTimer = e.bossTitle ? 1.15 : 2.1;
            damageEnemy(g, e, Math.round(2.2 * HP_PER_HEART * g.run.damageMult), false, 0, -1);
        }
    }
}

function fireChronoSkill(g) {
    if (g.ship.offCd > 0 && !g.debug?.flags?.instantCd) { g.ship.offBuffer = 0.14; return; }
    g.ship.offBuffer = 0;
    g.ship.offCd = g.debug?.flags?.instantCd ? 0 : ((SKILL_COOLDOWNS.chrono || 12.0) * g.run.offCdMult);

    g.chronoTimer = 3.6 + (g.run.shieldDurBonus || 0) * 1.5;
    g.r2d.addChroma(6);
    g.r2d.addFlash(0.2, "180, 235, 255");
    g.r2d.spawnRing(g.ship.x, g.ship.y, "#9ce6f2", 180);
    g.audio.playSfx("seal");
}

export function damageEnemy(g, e, amount, isCrit = false, dirX = 0, dirY = -1) {
    const ev = g.events.emit("onHitDealt", { enemy: e, amount, isCrit });
    const baseAmt = ev.amount ?? amount;
    const finalAmt = g.debug?.flags?.oneHitKill ? Math.max(99999, baseAmt) : Math.max(1, Math.round(baseAmt));
    e.hp -= finalAmt;
    e.hitFlash = isCrit ? 0.11 : 0.06;
    e.squashX = isCrit ? 1.32 : 1.18; e.squashY = isCrit ? 0.72 : 0.84;

    const kbMag = e.bossTitle ? (isCrit ? 60 : 20) : (isCrit ? 210 : 100);
    e.kbX = (e.kbX || 0) + dirX * kbMag; e.kbY = (e.kbY || 0) + dirY * kbMag;

    g.r2d.spawnFloatText(e.x + (Math.random() - 0.5) * 14, e.y - e.radius - 4, isCrit ? `★-${finalAmt}` : `-${finalAmt}`, isCrit ? "#e5c158" : "#f4f3ec", isCrit);
    g.r2d.spawnDirectionalBurst(e.x, e.y, dirX, dirY, isCrit ? "#e5c158" : "#f4f3ec", isCrit ? 14 : 6, isCrit ? 245 : 155);
    g.r2d.addShake(isCrit ? 5.5 : 1.5);

    if (g.getEquippedSkill()) {
        const chargeBonus = isCrit ? 0.85 : 0.42;
        g.ship.offCd = Math.max(0, g.ship.offCd - chargeBonus);
    }

    if (isCrit) { g.r2d.addChroma(3.5); g.audio.playSfx("crit"); }
    else g.audio.playSfx("hit");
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
    g.audio.playSfx("boom");
    g.events.emit("onDamageTaken", { sourceName, amount });
    g.syncHUD(false);
    if (g.run.hp <= 0) g.triggerDeath(sourceName);
}

// Helper: Drop a Zona 1 Skill Piece (Núcleo de Fase or Bobina Acústica) if still needed!
export function maybeDropZoneSkillPart(g, x, y, guaranteed = false) {
    if (!g.save.skillParts) g.save.skillParts = { shield: 0, flare: 0, emp: 0, chrono: 0 };
    const unlocked = g.save.unlockedSkills || [];
    const pool = [];
    if (!unlocked.includes("shield") && (g.save.skillParts.shield || 0) < 3) pool.push("shield");
    if (!unlocked.includes("flare") && (g.save.skillParts.flare || 0) < 3) pool.push("flare");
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
    g.roomState.cleared = true;
    g.audio.playSfx("crystal");
    g.events.emit("onRoomCleared", { roomState: g.roomState });

    // Dematerialize remaining Allied units gracefully in blue digital sparks when room clears!
    for (let i = g.enemies.length - 1; i >= 0; i--) {
        const e = g.enemies[i];
        if (e.isAlly) {
            g.r2d.spawnParticles(e.x, e.y, "#6ee7ff", 10, 145);
            g.enemies.splice(i, 1);
        }
    }

    let clearedBullets = 0;
    for (let i = g.bullets.length - 1; i >= 0; i--) {
        const b = g.bullets[i];
        if (!b.friendly) {
            g.r2d.spawnParticles(b.x, b.y, b.big ? "#e5c158" : "#ff4455", 6, 130);
            g.r2d.spawnRing(b.x, b.y, "#ff4455", 22);
            g.bullets.splice(i, 1);
            clearedBullets++;
        }
    }
    if (clearedBullets > 0) g.audio.playSfx("parry");

    // === ZONA 1 BOSS DEFEATED -> CURRENT GAME VICTORY! ===
    if (g.roomState.isBossRoom) {
        maybeDropZoneSkillPart(g, 0, 0, true);
        g.slowMoTimer = 0.7;
        g.r2d.addFlash(0.45, "255, 245, 215");
        setTimeout(() => {
            if (g.mode === "COMBAT") g.triggerVictory("normal");
        }, 850);
        return;
    }

    // === SEMI-OPEN DUNGEON HABITACIÓN CLEARED ===
    const rm = g.dungeon ? g.dungeon.rooms[g.dungeon.activeRoomId] : null;
    if (rm) {
        rm.cleared = true;
        g.dungeon.clearedCombatCount += 1;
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
        isSpecial: isMb
    };
    g.r2d.spawnRing(cSpot.x, cSpot.y, "#e5c158", 85);
    g.r2d.spawnParticles(cSpot.x, cSpot.y, "#e5c158", 16, 175);

    // 1. Guaranteed LED Monitor Part (0 -> 3) while repairing Refugio Giant TV!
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

    // 2. Unlocking RAILGUN advancing through Zona 1 (Drops physically when defeating your first Miniboss!)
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
    g.audio.playSfx("seal");
    g.r2d.addShake(5);
    g.r2d.spawnRing(g.chest.x, g.chest.y, "#e5c158", 92);
    g.r2d.spawnParticles(g.chest.x, g.chest.y, "#ffe596", 20, 210);

    const goldCount = g.chest.isSpecial ? 4 : 2;
    const goldPerOrb = Math.round(6 * (g.run?.goldGainMult || 1));
    for (let k = 0; k < goldCount; k++) {
        g.r2d.spawnTeleportOrb(g.chest.x, g.chest.y, "gold", "#e5c158", () => {
            g.run.gold += goldPerOrb; g.audio.playSfx("pickup"); g.syncHUD(false);
        });
    }
    const flowerCount = g.chest.isSpecial ? 1 : (Math.random() < 0.30 ? 1 : 0);
    for (let k = 0; k < flowerCount; k++) {
        g.r2d.spawnTeleportOrb(g.chest.x, g.chest.y, "flower", "#6ee7ff", () => {
            g.save.flores += 1; persistSave(g.save); g.audio.playSfx("pickup"); g.syncHUD(false);
        });
    }
    if (g.chest.isSpecial ? Math.random() < 0.60 : Math.random() < 0.25) {
        g.r2d.spawnTeleportOrb(g.chest.x, g.chest.y, "seed", "#98dbab", () => {
            g.save.seeds = (g.save.seeds || 0) + 1; persistSave(g.save);
            g.audio.playSfx("pickup"); g.ui.toast("Semilla Lunar obtenida (+1)");
        });
    }
    // Skill Piece Drop (guaranteed from Miniboss chest if needed, chance from normal combat chest!)
    maybeDropZoneSkillPart(g, g.chest.x, g.chest.y, Boolean(g.chest.isSpecial));

    const giftChance = g.chest.isSpecial ? 0.34 : 0.12;
    if (Math.random() < giftChance) {
        const gId = GIFT_IDS[(Math.random() * GIFT_IDS.length) | 0];
        g.r2d.spawnTeleportOrb(g.chest.x, g.chest.y, "gift", "#e879f9", () => {
            g.save.gifts.push(gId); persistSave(g.save);
            g.audio.playSfx("crystal"); g.ui.toast(`Obsequio del cofre: ${GIFT_CATALOG[gId].name}`); g.syncHUD(false);
        });
    }
}

export function updateCombatTick(g, dt, rawDt, nowSec) {
    if (g.run) g.run.elapsedSec = (g.run.elapsedSec || 0) + rawDt;
    const revHalo = g.run?.nightVision ? 520 : (g.run?.lightHaloR || 144);
    const revCone = g.run?.nightVision ? Math.PI : (g.run?.lightOuterHalf || 0.47);
    g.voxelMap.revealLight(g.ship.x, g.ship.y, g.ship.angle - Math.PI / 2, revHalo, 2100, revCone);

    // Passive Radar Pulse System: reveals enemies hidden in darkness or behind walls inside your radar perimeter!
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
                if (e.hp <= 0) continue;
                // Ping enemies that are NOT currently visible in light OR blocked behind walls/structures!
                if (e.isAlly || (e.visibleInLight && e.hasLOS)) continue;
                const d = Math.hypot(e.x - g.ship.x, e.y - g.ship.y);
                if (d <= radarRange) {
                    foundHidden = true;
                    g.radarPings.push({
                        x: e.x, y: e.y, enemy: e,
                        delay: Math.min(0.45, (d / Math.max(1, radarRange)) * 0.42),
                        age: 0, dur: 1.05,
                        isBoss: Boolean(e.bossTitle)
                    });
                }
            }
            if (foundHidden) {
                g.radarSweep = { x: g.ship.x, y: g.ship.y, t: 0, maxT: 0.65, range: radarRange };
                g.audio.beep(880, 0.045, "sine", 0.016);
            }
        }
    }

    // Update Cronómetro time-slow & Bengala Sonora beacons!
    if ((g.chronoTimer || 0) > 0) g.chronoTimer = Math.max(0, g.chronoTimer - rawDt);
    if (g.activeFlares?.length) {
        for (let i = g.activeFlares.length - 1; i >= 0; i--) {
            const fl = g.activeFlares[i];
            fl.life -= dt;
            fl.pulseT += dt;
            if (fl.pulseT >= 0.85) {
                fl.pulseT = 0;
                g.r2d.spawnRing(fl.x, fl.y, "#ffe29a", 110);
            }
            if (fl.life <= 0) g.activeFlares.splice(i, 1);
        }
    }

    // === SOUL KNIGHT ROOM DISCOVERY & COMBAT TRIGGER ===
    if (g.dungeon && g.roomState.cleared) {
        const insideRm = findRoomContainingPoint(g.dungeon, g.ship.x, g.ship.y, 48);
        if (insideRm) {
            g.dungeon.activeRoomId = insideRm.id;
            g.roomState.activeRoomType = insideRm.type;
            if (!insideRm.visited) {
                insideRm.visited = true;
                insideRm.discovered = true;
            }
            // Reveal direct neighbors on minimap once you visit a room!
            for (const nbId of Object.values(insideRm.neighbors)) {
                const nb = g.dungeon.rooms[nbId];
                if (nb) nb.discovered = true;
            }
            // Entering an uncleared Combat or Miniboss Habitación immediately locks gates & starts combat!
            if (!insideRm.cleared && (insideRm.type === "combat" || insideRm.type === "miniboss")) {
                beginDungeonRoomCombat(g, insideRm);
            }
        } else {
            g.roomState.activeRoomType = "channel";
        }
    }

    const inCombatRoom = !g.roomState.cleared;
    const curSk = g.getEquippedSkill();
    if (!curSk) {
        g.ship.offCd = 0; g.ship.defCd = 0; g.ship.skillReadyPct = 1;
    } else {
        if (g.debug?.flags?.instantCd) {
            g.ship.offCd = 0; g.ship.defCd = 0;
        } else if (inCombatRoom) {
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
            g.audio.beep(940, 0.045, "triangle", 0.024);
        }
    }

    g.ship.shieldTimer = Math.max(0, g.ship.shieldTimer - dt);
    g.ship.iFrames = Math.max(0, g.ship.iFrames - dt);

    for (let i = g.pendingSpawns.length - 1; i >= 0; i--) {
        const sp = g.pendingSpawns[i];
        sp.timer -= dt;
        if (sp.timer <= 0) {
            addEnemy(g, sp.kind, sp.x, sp.y, sp.hp, sp.bossTitle);
            g.r2d.spawnRing(sp.x, sp.y, "#ff3b4e", 42);
            g.r2d.spawnParticles(sp.x, sp.y, "#ff3b4e", 8, 130);
            g.audio.beep(310, 0.05, "square", 0.025);
            g.pendingSpawns.splice(i, 1);
        }
    }

    g.ship.fireTimer = Math.max(0, g.ship.fireTimer - dt);
    const activeWep = WEAPONS_REGISTRY[g.save.equippedWeapon] || WEAPONS_REGISTRY.pulse;
    if (activeWep.isLance) {
        const activeLances = g.bullets.filter((b) => b.friendly && b.isLance).length;
        const maxLances = 1 + (g.run?.bonusProjectiles || 0);
        g.ship.lanceAvail = Math.max(0, maxLances - activeLances);
        g.ship.lanceMax = maxLances;
        const holdingFire = Boolean(g.isFiringPrimary || g.aimStick?.active);
        if (holdingFire && activeLances < maxLances && g.ship.fireTimer <= 0) {
            g.ship.lanceCharging = true;
            const chargeDur = Math.max(0.16, (activeWep.chargeTime || 0.62) * (g.run?.fireRateMult || 1));
            g.ship.lanceCharge = Math.min(1, (g.ship.lanceCharge || 0) + dt / chargeDur);
            // Auto-throw immediately upon reaching 100% charge, then seamlessly start charging the next lance!
            if (g.ship.lanceCharge >= 1) {
                throwChargedLance(g, 1);
                g.ship.fireTimer = (activeWep.fireInterval || 0.24) * (g.run?.fireRateMult || 1);
                g.ship.lanceCharge = 0;
                g.ship.lanceCharging = false;
                g.ship.lanceFullNotified = false;
            }
        } else if (!holdingFire && g.ship.lanceCharging) {
            if (activeLances < maxLances) {
                throwChargedLance(g, Math.max(0.15, g.ship.lanceCharge || 0.15));
                g.ship.fireTimer = (activeWep.fireInterval || 0.24) * (g.run?.fireRateMult || 1);
            }
            g.ship.lanceCharging = false;
            g.ship.lanceCharge = 0;
            g.ship.lanceFullNotified = false;
        } else if (!holdingFire) {
            g.ship.lanceCharging = false;
            g.ship.lanceCharge = 0;
            g.ship.lanceFullNotified = false;
        }
    } else {
        g.ship.lanceCharging = false;
        g.ship.lanceCharge = 0;
        g.ship.lanceFullNotified = false;
        if (g.isFiringPrimary && g.ship.fireTimer <= 0) {
            firePrimaryWeapon(g);
            g.ship.fireTimer = (activeWep.fireInterval || 0.34) * g.run.fireRateMult;
        }
    }

    if (g.roomState.isMinigame && !g.roomState.cleared) {
        updateMinigame(g, dt, nowSec);
    } else {
        if (!g.roomState.cleared && g.roomState.wave < g.roomState.maxWaves) {
            g.roomState.waveTimer -= dt;
            const noHostilesAlive = !g.enemies.some((e) => !e.isAlly);
            if ((noHostilesAlive && g.pendingSpawns.length === 0) || g.roomState.waveTimer <= 0) {
                g.roomState.wave += 1;
                g.roomState.waveTimer = WAVE_TIMEOUT_SEC;
                const activeRm = g.dungeon ? g.dungeon.rooms[g.dungeon.activeRoomId] : null;
                queueWaveTelegraphs(g, g.roomState.wave, activeRm);
            }
        }
        // Tick Hacked Allied Units' overload timer -> self-destruct AoE blast when expired!
        for (let i = g.enemies.length - 1; i >= 0; i--) {
            const al = g.enemies[i];
            if (!al.isAlly || al.hp <= 0) continue;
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
                    if (h.isAlly || h.hp <= 0) continue;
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

    // Bullets (enemy bullets slow down during Cronómetro; friendly bullets apply subtle Sistema de Guiado!)
    const enemyBulletDt = (g.chronoTimer || 0) > 0 ? dt * 0.32 : dt;
    for (let i = g.bullets.length - 1; i >= 0; i--) {
        const b = g.bullets[i];
        const bdt = b.friendly ? dt : enemyBulletDt;

        // === BOOMERANG LANZA PHYSICS (DAMAGES OUT & BACK · RETURNS FASTER AFTER HITTING AN ENEMY!) ===
        if (b.friendly && b.isLance) {
            if (b.phase === "out") {
                // Optional subtle guidance curve on outbound flight
                if (b.homingRate > 0 && g.enemies.length > 0) {
                    const spd = b.speed || Math.hypot(b.vx, b.vy) || 680;
                    const curAng = Math.atan2(b.vy, b.vx);
                    const hdx = Math.cos(curAng), hdy = Math.sin(curAng);
                    let bestE = null, bestScore = Infinity;
                    for (const e of g.enemies) {
                        if (e.hp <= 0 || (e.jumpOffset || 0) > 22 || b.hitIdsOut.has(e)) continue;
                        const ex = e.x - b.x, ey = e.y - b.y;
                        const d = Math.hypot(ex, ey);
                        if (d < 12 || d > 360) continue;
                        const dot = (ex / d) * hdx + (ey / d) * hdy;
                        if (dot < 0.62) continue;
                        const score = d * (1.35 - dot * 0.35);
                        if (score < bestScore) { bestScore = score; bestE = e; }
                    }
                    if (bestE) {
                        const wantAng = Math.atan2(bestE.y - b.y, bestE.x - b.x);
                        let diff = wantAng - curAng;
                        while (diff > Math.PI) diff -= Math.PI * 2;
                        while (diff < -Math.PI) diff += Math.PI * 2;
                        const maxTurn = b.homingRate * bdt;
                        const nextAng = curAng + Math.max(-maxTurn, Math.min(maxTurn, diff));
                        b.vx = Math.cos(nextAng) * spd;
                        b.vy = Math.sin(nextAng) * spd;
                    }
                }
                const stepDist = Math.hypot(b.vx * bdt, b.vy * bdt);
                b.x += b.vx * bdt;
                b.y += b.vy * bdt;
                b.distTraveled += stepDist;
                b.life -= bdt;

                // Flip to return if max distance reached or hit solid wall
                if (b.distTraveled >= b.maxRange || Math.abs(b.x) > g.arenaW - 16 || Math.abs(b.y) > g.arenaH - 16) {
                    b.phase = "return";
                    g.r2d.spawnParticles(b.x, b.y, "#ffe596", 5, 110);
                } else if (g.voxelMap.isSolidWorld(b.x, b.y)) {
                    const chipped = g.voxelMap.damageRadius(b.x, b.y, b.wallCarveR || 16, 1, 14);
                    g.handleBrokenLamps(g.voxelMap.checkBrokenLamps());
                    g.r2d.spawnParticles(b.x, b.y, chipped > 0 ? "#ff9b42" : "#dad4bb", 6, 120);
                    b.phase = "return";
                    g.audio.beep(480, 0.04, "triangle", 0.025);
                }
            } else {
                // Phase "return": homes smoothly back to the player ship (much faster if it hit an enemy!)
                const toX = g.ship.x - b.x, toY = g.ship.y - b.y;
                const dShip = Math.hypot(toX, toY) || 1;
                const retSpeed = (b.speed || 680) * (b.fastReturn ? 1.65 : 1.08);
                b.vx = (toX / dShip) * retSpeed;
                b.vy = (toY / dShip) * retSpeed;
                b.x += b.vx * bdt;
                b.y += b.vy * bdt;
                b.life -= bdt;

                b.trailT = (b.trailT || 0) + bdt;
                if (b.trailT >= 0.032) {
                    b.trailT = 0;
                    g.r2d.spawnParticles(b.x, b.y, b.fastReturn ? "#9ce6f2" : "#ffe596", 1, 35);
                }

                // Caught back by ship!
                if (dShip < 26 || b.life <= 0) {
                    g.r2d.spawnParticles(g.ship.x, g.ship.y, b.fastReturn ? "#9ce6f2" : "#ffe596", 6, 115);
                    g.audio.beep(b.fastReturn ? 860 : 660, 0.035, "triangle", 0.024);
                    g.bullets.splice(i, 1);
                    continue;
                }
            }

            // Lamps & Barrels along lance flight
            const directBroken = g.voxelMap.checkBrokenLamps(b.x, b.y, b.radius + 4);
            if (directBroken.length) g.handleBrokenLamps(directBroken);
            for (const p of g.roomProps) {
                if (p.kind === "barrel" && !p.exploded && Math.hypot(p.x - b.x, p.y - b.y) < p.radius + b.radius + 3) {
                    p.hp -= b.dmg; p.hitFlash = 0.08;
                    g.r2d.spawnParticles(b.x, b.y, "#ff9b42", 6, 130); g.audio.playSfx("hit");
                    if (p.hp <= 0) explodeBarrel(g, p);
                }
            }

            // Enemies take damage BOTH on the way out AND on the way back (ignores Allied units!)
            const hitSet = b.phase === "out" ? b.hitIdsOut : b.hitIdsBack;
            for (const e of g.enemies) {
                if (e.isAlly || (e.jumpOffset || 0) > 22 || hitSet.has(e)) continue;
                if (Math.hypot(e.x - b.x, e.y - b.y) < e.radius + b.radius + 3) {
                    hitSet.add(e);
                    const bl = Math.hypot(b.vx, b.vy) || 1;
                    damageEnemy(g, e, b.dmg, b.fullCharged || b.phase === "return", b.vx / bl, b.vy / bl);
                    if (b.phase === "out") b.fastReturn = true; // Faster return on enemy impact!
                }
            }
            continue;
        }

        // Subtle Micro-Missile Guidance System + Strong Pod Homing (ignores Allied units!)
        if (b.friendly && b.homingRate > 0 && g.enemies.length > 0) {
            const spd = b.speed || Math.hypot(b.vx, b.vy) || 520;
            const curAng = Math.atan2(b.vy, b.vx);
            const hdx = Math.cos(curAng), hdy = Math.sin(curAng);
            const maxD = b.homingRange || 350;
            const minDot = b.homingWide ? -0.35 : 0.62;
            let bestE = null, bestScore = Infinity;
            for (const e of g.enemies) {
                if (e.isAlly || e.hp <= 0 || (e.jumpOffset || 0) > 22) continue;
                if (b.hitIds && b.hitIds.has(e)) continue;
                const ex = e.x - b.x, ey = e.y - b.y;
                const d = Math.hypot(ex, ey);
                if (d < 12 || d > maxD) continue;
                const dot = (ex / d) * hdx + (ey / d) * hdy;
                if (dot < minDot) continue;
                const score = d * (1.35 - Math.max(0, dot) * 0.35);
                if (score < bestScore) { bestScore = score; bestE = e; }
            }
            if (bestE) {
                const wantAng = Math.atan2(bestE.y - b.y, bestE.x - b.x);
                let diff = wantAng - curAng;
                while (diff > Math.PI) diff -= Math.PI * 2;
                while (diff < -Math.PI) diff += Math.PI * 2;
                const maxTurn = b.homingRate * bdt;
                const nextAng = curAng + Math.max(-maxTurn, Math.min(maxTurn, diff));
                b.vx = Math.cos(nextAng) * spd;
                b.vy = Math.sin(nextAng) * spd;
                if (!b.isPodShot) {
                    b.trailT = (b.trailT || 0) + bdt;
                    if (b.trailT >= 0.055) {
                        b.trailT = 0;
                        g.r2d.spawnParticles(b.x, b.y, "#9ce6f2", 1, 22);
                    }
                }
            }
        }

        b.x += b.vx * bdt; b.y += b.vy * bdt; b.life -= bdt;
        if (b.isPodShot) {
            if (!b.trail) b.trail = [];
            b.trail.push({ x: b.x, y: b.y });
            if (b.trail.length > 16) b.trail.shift();
        }
        let dead = b.life <= 0 || Math.abs(b.x) > g.arenaW + 20 || Math.abs(b.y) > g.arenaH + 20;

        if (!dead) {
            const directBroken = g.voxelMap.checkBrokenLamps(b.x, b.y, b.radius + 4);
            if (directBroken.length) { g.handleBrokenLamps(directBroken); dead = true; }
        }
        if (!dead) {
            for (const p of g.roomProps) {
                if (p.kind === "barrel" && !p.exploded && Math.hypot(p.x - b.x, p.y - b.y) < p.radius + b.radius + 2) {
                    p.hp -= b.friendly ? (b.dmg || 1) : 1; p.hitFlash = 0.08;
                    g.r2d.spawnParticles(b.x, b.y, "#ff9b42", 5, 130); g.audio.playSfx("hit");
                    if (p.hp <= 0) explodeBarrel(g, p);
                    dead = true; break;
                }
            }
        }
        if (!dead && g.voxelMap.isSolidWorld(b.x, b.y)) {
            const carveR = b.friendly ? (b.wallCarveR || 15) : 13;
            const chipped = g.voxelMap.damageRadius(b.x, b.y, carveR, 1, Math.max(12, carveR - 2));
            checkSecretWallBreach(g);
            g.handleBrokenLamps(g.voxelMap.checkBrokenLamps());
            g.r2d.spawnParticles(b.x, b.y, chipped > 0 ? "#ff9b42" : "#dad4bb", chipped > 0 ? 6 : 3, 110);
            dead = true;
        }
        if (!dead && b.friendly) {
            for (const e of g.enemies) {
                // Friendly bullets, Pod bolts & Ally shots ALWAYS ignore & pass right through Allied units!
                if (e.isAlly || (e.jumpOffset || 0) > 22) continue;
                if (b.hitIds && b.hitIds.has(e)) continue;
                if (Math.hypot(e.x - b.x, e.y - b.y) < e.radius + b.radius) {
                    const bl = Math.hypot(b.vx, b.vy) || 1;
                    damageEnemy(g, e, b.dmg, b.weaponId === "lance" || b.isSlashWave, b.vx / bl, b.vy / bl);
                    if (b.isPodShot && b.hackAmt > 0 && e.hp > 0) {
                        applyEnemyHack(g, e, b.hackAmt);
                    }
                    if (b.pierceLeft > 0) {
                        b.pierceLeft -= 1;
                        b.hitIds?.add(e);
                    } else {
                        dead = true; break;
                    }
                }
            }
        } else if (!dead && !b.friendly) {
            // Hostile enemy bullets can also damage Allied units!
            let hitAlly = false;
            for (const e of g.enemies) {
                if (!e.isAlly || e.hp <= 0 || (e.jumpOffset || 0) > 22) continue;
                if (Math.hypot(e.x - b.x, e.y - b.y) < e.radius + b.radius) {
                    e.hp -= (b.dmg || 20);
                    e.hitFlash = 0.08;
                    g.r2d.spawnParticles(b.x, b.y, "#6ee7ff", 5, 110);
                    dead = true; hitAlly = true; break;
                }
            }
            if (!hitAlly) {
                const dShip = Math.hypot(g.ship.x - b.x, g.ship.y - b.y);
                if (g.ship.shieldTimer > 0 && dShip < 32) {
                    dead = true; g.r2d.spawnParticles(b.x, b.y, "#e5c158", 5, 130); g.audio.playSfx("parry");
                } else if (dShip < 11 + b.radius) {
                    dead = true; damagePlayer(g, b.heavy ? "Ataque pesado enemigo" : "Proyectil enemigo", b.dmg || 1);
                }
            }
        }
        if (dead) g.bullets.splice(i, 1);
    }

    // Dead enemies
    for (let i = g.enemies.length - 1; i >= 0; i--) {
        const e = g.enemies[i];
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
            const isBig = Boolean(e.bossTitle);
            if (!e.isAlly) {
                if (g.run) g.run.kills = (g.run.kills || 0) + 1;
                if (g.save?.stats) g.save.stats.totalKills = (g.save.stats.totalKills || 0) + 1;
            }
            g.r2d.spawnRing(e.x, e.y, isBig ? "#e5c158" : "#ff3b4e", isBig ? 125 : 58);
            g.r2d.spawnParticles(e.x, e.y, isBig ? "#e5c158" : "#ff3b4e", isBig ? 28 : 14, isBig ? 260 : 195);
            g.r2d.spawnParticles(e.x, e.y, "#f4f3ec", isBig ? 12 : 5, 160);
            g.r2d.addShake(isBig ? 11 : 4.2);
            if (isBig) {
                g.r2d.addChroma(8); g.r2d.addFlash(0.25, "244, 243, 236");
                g.hitStop = 0.075; g.slowMoTimer = 0.24;
            } else g.hitStop = Math.max(g.hitStop, 0.025);
            g.audio.playSfx(isBig ? "explode" : "boom");
            g.enemies.splice(i, 1);
        }
    }

    const hostilesRemaining = g.enemies.some((e) => !e.isAlly);
    if (!g.roomState.isMinigame && !g.roomState.cleared && g.roomState.wave >= g.roomState.maxWaves && !hostilesRemaining && g.pendingSpawns.length === 0) {
        onRoomCleared(g);
    }

    const alc = g.voxelMap?.secretAlcove;
    if (alc && alc.opened && !alc.claimed && Math.hypot(alc.x - g.ship.x, alc.y - g.ship.y) < 46) claimSecretCache(g);

    if (g.chest && !g.chest.opened && Math.hypot(g.chest.x - g.ship.x, g.chest.y - g.ship.y) < 58) openRewardChest(g);

    // === INTERACTABLE DUNGEON STATIONS (Treasure Chests, Shop, Saphyniel, Stairs, Railgun Prototype, Cable!) ===
    if (g.roomState.cleared && g.stations.length) {
        g.nearestStation = null;
        let bestD = Infinity;
        for (const st of g.stations) {
            const d = Math.hypot(st.x - g.ship.x, st.y - g.ship.y);
            if (d < 92 && d < bestD) { bestD = d; g.nearestStation = st; }
        }
        if (g.nearestStation) {
            const id = g.nearestStation.id;
            if ((id === "quest_cable" || id === "unlock_railgun_drop") && bestD < 48) {
                interactStation(g, g.nearestStation);
                return;
            }
            if (g.doorGraceTimer <= 0 && id === "dng_stairs" && bestD < 44) {
                interactStation(g, g.nearestStation);
                return;
            }
        }
    } else {
        g.nearestStation = null;
    }

    g.syncHUD(false);
}
