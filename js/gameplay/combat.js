// Combat & Run Orchestration Module:
// Room loading, wave telegraphs, weapons/skills firing, bullet collisions, damage pipeline, room clear & chest drops.

import { VoxelMap } from "../engine/voxel-map.js";
import { persistSave } from "../core/save.js";
import { SKILL_COOLDOWNS, WEAPONS_REGISTRY, GIFT_CATALOG, GIFT_IDS } from "../data/catalog.js";
import { ENEMY_REGISTRY, getEnemyPoolForRoom, getRoomHpScale } from "../data/enemies-config.js";
import { hasUnlockedSecretTruth, getSecretFinaleChoiceDialogue } from "../dialogue/endings.js";
import { spawnRoomInteractables, explodeBarrel, updateRoomProps, checkSecretWallBreach, claimSecretCache } from "./interactables.js";
import { startMinigameRoom, updateMinigame } from "./minigame.js";
import { updateEnemies } from "./enemies-ai.js";

const WAVE_TIMEOUT_SEC = 18;
const SMALL_W = 575, SMALL_H = 315;
const LARGE_W = 800, LARGE_H = 520;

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

    const maxHp = 1 + (g.save.upgrades.maxHp || 0) + (g.save.unlockedWing ? 1 : 0);
    g.run = {
        hp: maxHp,
        maxHp,
        tookDamage: false,
        gold: (g.save.upgrades.startGold || 0) * 15,
        minigameDoneThisRun: false,
        damageMult: 1 + (hasBribe ? 0.25 : 0),
        fireRateMult: Math.pow(0.9, g.save.upgrades.fireRate || 0),
        moveSpeed: 310 + (g.save.upgrades.moveSpeed || 0) * 28,
        offCdMult: 1,
        defCdMult: 1,
        railDmgMult: 1,
        shieldDurBonus: 0,
        boons: hasBribe ? ["Soborno +25%"] : []
    };
    g.ship.offCd = 0; g.ship.defCd = 0;
    g.wasSkillCooling = false;
    g.saveRunCheckpoint("refugio", null, false);
    g.events.emit("onRunStarted", { run: g.run });

    loadRoom(g, 1, 1, false);
}

export function loadRoom(g, floor, room, isBossRoom = false) {
    g.mode = "COMBAT";
    g.pasilloState = null;
    g.ship.dead = false;
    g.deathSeq = null;
    if (floor > (g.save.highestFloor || 1)) {
        g.save.highestFloor = floor;
        persistSave(g.save);
    }
    g.clearRoomObjects();

    // Minijuegos desactivados por ahora — solo salas de combate con enemigos normales + minijefes
    const rollMinigame = false;
    if (rollMinigame) {
        startMinigameRoom(g, floor, room);
        return;
    }

    g.scrollCamera = !isBossRoom;
    g.arenaW = isBossRoom ? SMALL_W : LARGE_W;
    g.arenaH = isBossRoom ? SMALL_H : LARGE_H;
    g.arenaMode = (floor === 1 || (isBossRoom && floor === 2)) ? "chess" : "combat";

    g.voxelMap = new VoxelMap(g.arenaW, g.arenaH, 10);
    if (isBossRoom) g.voxelMap.generateOpenRoom(false, floor === 1 ? "chess" : "bunker");
    else {
        g.voxelMap.generateCombatRoom(floor, room);
        g.voxelMap.revealLamps();
    }

    g.roomState = {
        floor, room, isBossRoom, isMinigame: false,
        wave: 1, maxWaves: isBossRoom ? 1 : 2,
        waveTimer: WAVE_TIMEOUT_SEC, cleared: false
    };

    const startSpot = g.voxelMap.findNearestClearSpot(0, g.arenaH - 115, 42);
    g.ship.x = startSpot.x; g.ship.y = startSpot.y;
    g.ship.vx = 0; g.ship.vy = 0;
    g.ship.dashVx = 0; g.ship.dashVy = 0;
    g.ship.angle = 0; g.ship.iFrames = 0.85;
    g.cam.x = g.ship.x; g.cam.y = g.ship.y;

    if (!isBossRoom) spawnRoomInteractables(g, floor, room);

    const sk = g.getEquippedSkill();
    const maxCd = SKILL_COOLDOWNS[sk] * (sk === "shield" ? (g.run?.defCdMult || 1) : (g.run?.offCdMult || 1));
    if (sk === "shield") { if (g.ship.defCd <= 0) g.ship.defCd = maxCd * 0.72; }
    else { if (g.ship.offCd <= 0) g.ship.offCd = maxCd * 0.72; }
    g.wasSkillCooling = true;

    g.syncMobileButtons();

    if (isBossRoom) {
        g.audio.playBgm("boss");
        spawnFloorBoss(g, floor);
    } else {
        const isEliteMusicRoom = (room === 3 || room === 5);
        const floorTrack = floor === 1 ? "combat_f1" : (floor === 2 ? "combat_f2" : "combat_f3");
        g.audio.playBgm(isEliteMusicRoom ? "miniboss" : floorTrack);
        queueWaveTelegraphs(g, 1);
    }

    g.syncHUD(true);
    g.syncCrtVisibility();
}

export function queueWaveTelegraphs(g, waveNum) {
    const { floor, room } = g.roomState;
    const isMinibossRoom = !g.roomState.isBossRoom; // Miniboss in EVERY non-boss combat room!
    // More enemies simultaneously per wave + +50% HP on ALL enemies!
    const count = 4 + floor + waveNum + (room >= 3 ? 1 : 0);
    const roomScale = getRoomHpScale(floor, room);
    const kinds = getEnemyPoolForRoom(floor, room);

    g.audio.beep(480, 0.08, "square", 0.03);
    for (let i = 0; i < count; i++) {
        const kind = kinds[(i + room + waveNum) % kinds.length];
        const cfg = ENEMY_REGISTRY[kind] || { hpMult: 1 };
        const spot = g.voxelMap.findRandomClearSpot(46, g.ship.x, g.ship.y, 215);
        const baseHp = 2.6 * 1.5 * roomScale * cfg.hpMult;
        g.pendingSpawns.push({
            kind, x: spot.x, y: spot.y,
            hp: Math.round(baseHp * 10) / 10,
            bossTitle: null,
            timer: 1.0 + i * 0.07, maxTimer: 1.0 + i * 0.07
        });
    }

    if (isMinibossRoom && waveNum === g.roomState.maxWaves) {
        g.audio.playSfx("alarm");
        const mbSpot = g.voxelMap.findRandomClearSpot(56, g.ship.x, g.ship.y, 260);
        const isF1 = floor === 1;
        // +50% HP applied over the rebalanced miniboss base!
        const mbHp = Math.round((10 + floor * 4) * 1.5 * (1 + (room - 1) * 0.12));
        g.pendingSpawns.push({
            kind: isF1 ? "chess_miniboss" : "miniboss",
            x: mbSpot.x, y: mbSpot.y, hp: mbHp,
            bossTitle: isF1 ? `TORRE REAL // ${floor}-${room}` : `CENTINELA // ${floor}-${room}`,
            timer: 1.35, maxTimer: 1.35
        });
        g.ui.toast(isF1 ? `Torre Real en camino — Sector ${floor}-${room}` : `Minijefe en camino — Sector ${floor}-${room}`);
    }
}

export function addEnemy(g, kind, x, y, hp, bossTitle = null) {
    const cfg = ENEMY_REGISTRY[kind] || { name: "ENTIDAD HOSTIL", radius: 18 };
    g.enemies.push({
        kind, x, y, vx: 0, vy: 0, kbX: 0, kbY: 0, aimX: 0, aimY: 1,
        squashX: 1, squashY: 1, hp, maxHp: hp, hitFlash: 0,
        radius: cfg.radius,
        fireTimer: 0.9 + Math.random() * 0.85,
        actionTimer: 1.1 + Math.random() * 0.8,
        telegraph: 0, heavyWindup: 0, dashTimer: 0,
        chargeDx: 0, chargeDy: 1,
        jumpTimer: 0, jumpDuration: 0.65, jumpOffset: 0,
        startX: x, startY: y, landX: x, landY: y,
        hasLOS: false, visibleInLight: false,
        displayName: bossTitle || cfg.name, bossTitle
    });
}

export function spawnFloorBoss(g, floor) {
    if (floor === 1 || floor === 2) {
        const hp = floor === 1 ? 84 : 129; // +50% HP!
        const title = floor === 1 ? "PEÓN DEL TABLERO // PISO 1" : "PEÓN REAL // PISO 2";
        g.enemies.push({
            kind: "chess_boss", piece: "pawn", promoted: false,
            x: 0, y: -g.arenaH + 70, vx: 0, vy: 0, kbX: 0, kbY: 0,
            squashX: 1, squashY: 1, hp, maxHp: hp, hitFlash: 0,
            radius: 29, stateTimer: 1.35, morphTimer: 7.0, jumpOffset: 0,
            hasLOS: true, visibleInLight: true, displayName: title, bossTitle: title
        });
        g.ui.toast("El Peón avanza hacia el otro extremo para coronarse");
    } else {
        const truth = hasUnlockedSecretTruth(g.save);
        addEnemy(g, "aphyl", 0, -g.arenaH + 95, truth ? 248 : 188, "APHYL // SOBERANA DEL BÚNKER");
        const boss = g.enemies[g.enemies.length - 1];
        if (boss) { boss.secretTruth = truth; boss.secretPhase = 0; }
        g.ui.toast("Encuentro final: APHYL");
    }
}

export function firePrimaryWeapon(g) {
    const wep = WEAPONS_REGISTRY[g.save.equippedWeapon] || WEAPONS_REGISTRY.pulse;
    const baseAng = g.ship.angle - Math.PI / 2;
    const nx = Math.cos(baseAng), ny = Math.sin(baseAng);
    const pellets = wep.pellets || 1;
    const spread = wep.spread || 0;

    g.ship.scaleX = pellets > 1 ? 1.22 : 1.13;
    g.ship.scaleY = pellets > 1 ? 0.8 : 0.88;
    g.r2d.addCameraPunch(-nx, -ny, pellets > 1 ? 2.4 : 1.15);

    for (let i = 0; i < pellets; i++) {
        const offset = pellets > 1 ? (-spread / 2 + (spread * i) / (pellets - 1)) : 0;
        const a = baseAng + offset;
        const dx = Math.cos(a), dy = Math.sin(a);
        g.bullets.push({
            friendly: true,
            weaponId: wep.id,
            x: g.ship.x + dx * 20,
            y: g.ship.y + dy * 20,
            vx: dx * wep.bulletSpeed,
            vy: dy * wep.bulletSpeed,
            dmg: wep.damage * g.run.damageMult,
            radius: wep.radius,
            wallCarveR: wep.wallCarveR || 15,
            pierceLeft: wep.pierce || 0,
            hitIds: wep.pierce ? new Set() : null,
            life: wep.life || 1.65
        });
    }
    g.audio.playSfx(wep.id === "shotgun" ? "hit" : "shot");
    g.events.emit("onPrimaryFired", { weapon: wep });
}

export function fireOffensiveSkill(g) {
    if (g.ship.offCd > 0 && !g.debug?.flags?.instantCd) { g.ship.offBuffer = 0.14; return; }
    g.ship.offBuffer = 0;
    g.ship.offCd = g.debug?.flags?.instantCd ? 0 : (g.ship.offMaxCd * g.run.offCdMult);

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
    if (g.minigame?.obstacles?.length) {
        for (const ob of g.minigame.obstacles) {
            if (ob.x > g.ship.x) {
                if (g.ship.y < ob.gapY) ob.brokenTop = true;
                else ob.brokenBottom = true;
                g.r2d.spawnParticles(ob.x, g.ship.y, "#d8b458", 12, 180);
            }
        }
    }
    if (carveRes.destroyed > 0) {
        for (let k = 0; k < Math.min(20, carveRes.destroyed); k++) {
            const t = 40 + Math.random() * 520;
            g.r2d.spawnParticles(g.ship.x + dx * t, g.ship.y + dy * t, k % 2 ? "#ff9b42" : "#3a2a24", 2, 145);
        }
    }
    g.handleBrokenLamps(carveRes.brokenLamps);
    for (let k = 0; k < 5; k++) g.r2d.spawnShipPixelShard(g.ship.x - dx * 12, g.ship.y - dy * 12, -dx * 110, -dy * 110, true);
    g.audio.playSfx("railgun");

    const dmg = 7.5 * g.run.damageMult * g.run.railDmgMult;
    g.enemies.forEach((e) => {
        if ((e.jumpOffset || 0) > 24) return;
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
    if (g.ship.defCd > 0 && !g.debug?.flags?.instantCd) { g.ship.defBuffer = 0.14; return; }
    g.ship.defBuffer = 0;
    g.ship.defCd = g.debug?.flags?.instantCd ? 0 : (g.ship.defMaxCd * g.run.defCdMult);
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

export function damageEnemy(g, e, amount, isCrit = false, dirX = 0, dirY = -1) {
    const ev = g.events.emit("onHitDealt", { enemy: e, amount, isCrit });
    const baseAmt = ev.amount ?? amount;
    const finalAmt = g.debug?.flags?.oneHitKill ? Math.max(999, baseAmt) : baseAmt;
    e.hp -= finalAmt;
    e.hitFlash = isCrit ? 0.11 : 0.06;
    e.squashX = isCrit ? 1.32 : 1.18; e.squashY = isCrit ? 0.72 : 0.84;

    const kbMag = e.bossTitle ? (isCrit ? 60 : 20) : (isCrit ? 210 : 100);
    e.kbX = (e.kbX || 0) + dirX * kbMag; e.kbY = (e.kbY || 0) + dirY * kbMag;

    g.r2d.spawnFloatText(e.x + (Math.random() - 0.5) * 14, e.y - e.radius - 4, isCrit ? `★-${finalAmt.toFixed(0)}` : `-${finalAmt.toFixed(1)}`, isCrit ? "#e5c158" : "#f4f3ec", isCrit);
    g.r2d.spawnDirectionalBurst(e.x, e.y, dirX, dirY, isCrit ? "#e5c158" : "#f4f3ec", isCrit ? 14 : 6, isCrit ? 245 : 155);
    g.r2d.addShake(isCrit ? 5.5 : 1.5);

    const chargeBonus = isCrit ? 0.85 : 0.42;
    if (g.getEquippedSkill() === "shield") g.ship.defCd = Math.max(0, g.ship.defCd - chargeBonus);
    else g.ship.offCd = Math.max(0, g.ship.offCd - chargeBonus);

    if (isCrit) { g.r2d.addChroma(3.5); g.audio.playSfx("crit"); }
    else g.audio.playSfx("hit");
}

export function damagePlayer(g, sourceName, dmg = 1) {
    if (g.debug?.flags?.godMode || g.ship.iFrames > 0 || g.mode !== "COMBAT") return;
    const amount = Math.max(1, dmg);
    g.run.hp -= amount;
    g.run.tookDamage = true;
    g.ship.iFrames = amount >= 2 ? 1.2 : 1.05;
    g.ship.hitFlash = 0.2;
    g.ship.scaleX = 1.32; g.ship.scaleY = 0.7;
    g.hpAlertTimer = 2.6;
    g.hitStop = amount >= 2 ? 0.08 : 0.065;
    g.slowMoTimer = amount >= 2 ? 0.34 : 0.28;
    g.r2d.addShake(amount >= 2 ? 14 : 10);
    g.r2d.addChroma(amount >= 2 ? 9 : 7);
    g.r2d.addFlash(amount >= 2 ? 0.30 : 0.24, "255, 52, 68");
    g.r2d.spawnParticles(g.ship.x, g.ship.y, "#ff3b4e", amount >= 2 ? 20 : 14, 220);
    if (amount >= 2) g.r2d.spawnFloatText(g.ship.x, g.ship.y - 26, `-${amount} ♥`, "#ff384c", true);
    g.audio.playSfx("boom");
    g.events.emit("onDamageTaken", { sourceName, amount });
    g.syncHUD(false);
    if (g.run.hp <= 0) g.triggerDeath(sourceName);
}

export function onRoomCleared(g) {
    g.roomState.cleared = true;
    g.audio.playSfx("crystal");
    g.events.emit("onRoomCleared", { roomState: g.roomState });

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

    if (g.roomState.isBossRoom && g.roomState.floor >= 3) {
        g.triggerVictory("normal");
        return;
    }

    const desiredX = g.ship.x + (g.ship.x > 0 ? -95 : 95);
    const desiredY = g.ship.y + (g.ship.y > 0 ? -55 : 55);
    const cSpot = g.voxelMap.findNearestClearSpot(desiredX, desiredY, 40);
    g.chest = {
        x: cSpot.x, y: cSpot.y, opened: false,
        isSpecial: g.roomState.isBossRoom || g.roomState.isMinigame || g.roomState.room === 1 || g.roomState.room === 3
    };
    g.r2d.spawnRing(cSpot.x, cSpot.y, "#e5c158", 85);
    g.r2d.spawnParticles(cSpot.x, cSpot.y, "#e5c158", 16, 175);

    // Guaranteed easy drop: 1 LED Monitor Part per cleared combat room while repairing the Giant TV (0 -> 3)!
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

    if (g.roomState.isBossRoom) {
        spawnDoors(g, [{
            nextFloor: g.roomState.floor + 1, nextRoom: 1, isBoss: false,
            reward: "boon", icon: "boon",
            shortLabel: `PASILLO · PISO ${g.roomState.floor + 1}`,
            label: "BENDICIÓN DE SAPHYNIEL", color: "#e5c158"
        }]);
        return;
    }
    if (g.roomState.room >= 5) {
        spawnDoors(g, [
            { nextFloor: g.roomState.floor, nextRoom: 6, isBoss: true, reward: "shop", icon: "shop", shortLabel: "PASILLO · TIENDA", label: "ANTESALA DEL JEFE", color: "#dad4bb" },
            { nextFloor: g.roomState.floor, nextRoom: 6, isBoss: true, reward: "boon", icon: "boon", shortLabel: "PASILLO · BENDICIÓN", label: "ANTESALA DEL JEFE", color: "#e5c158" }
        ]);
        return;
    }

    const pool = [
        { reward: "gold", icon: "gold", shortLabel: "PASILLO · COFRE", label: "COFRE DE ORO", color: "#e5c158" },
        { reward: "flower", icon: "flower", shortLabel: "PASILLO · FLORERO", label: "FLORES PERMANENTES", color: "#6ee7ff" },
        { reward: "boon", icon: "boon", shortLabel: "PASILLO · SAPHYNIEL", label: "BENDICIÓN DE SAPHYNIEL", color: "#dad4bb" },
        { reward: "shop", icon: "shop", shortLabel: "PASILLO · TIENDA", label: "INTERCAMBIO DE ORO", color: "#f4f3ec" }
    ];
    const twoDoors = pool.sort(() => Math.random() - 0.5).slice(0, 2);
    spawnDoors(g, twoDoors.map((d) => ({ nextFloor: g.roomState.floor, nextRoom: g.roomState.room + 1, isBoss: false, ...d })));
}

export function spawnDoors(g, doorList) {
    const spacing = g.scrollCamera ? 420 : 300;
    const startX = -((doorList.length - 1) * spacing) / 2;
    doorList.forEach((d, idx) => g.doors.push({ ...d, x: startX + idx * spacing, y: -g.arenaH + 22 }));
}

export function openRewardChest(g) {
    if (!g.chest || g.chest.opened) return;
    g.chest.opened = true;
    g.audio.playSfx("seal");
    g.r2d.addShake(5);
    g.r2d.spawnRing(g.chest.x, g.chest.y, "#e5c158", 92);
    g.r2d.spawnParticles(g.chest.x, g.chest.y, "#ffe596", 20, 210);

    const goldCount = g.chest.isSpecial ? 4 : 2;
    for (let k = 0; k < goldCount; k++) {
        g.r2d.spawnTeleportOrb(g.chest.x, g.chest.y, "gold", "#e5c158", () => {
            g.run.gold += 6; g.audio.playSfx("pickup"); g.syncHUD(false);
        });
    }
    const flowerCount = g.chest.isSpecial ? 1 : (Math.random() < 0.36 ? 1 : 0);
    for (let k = 0; k < flowerCount; k++) {
        g.r2d.spawnTeleportOrb(g.chest.x, g.chest.y, "flower", "#6ee7ff", () => {
            g.save.flores += 1; persistSave(g.save); g.audio.playSfx("pickup"); g.syncHUD(false);
        });
    }
    if (g.chest.isSpecial ? Math.random() < 0.65 : Math.random() < 0.32) {
        g.r2d.spawnTeleportOrb(g.chest.x, g.chest.y, "seed", "#98dbab", () => {
            g.save.seeds = (g.save.seeds || 0) + 1; persistSave(g.save);
            g.audio.playSfx("pickup"); g.ui.toast("Semilla Lunar obtenida (+1)");
        });
    }
    const giftChance = g.chest.isSpecial ? 0.38 : 0.16;
    if (Math.random() < giftChance) {
        const gId = GIFT_IDS[(Math.random() * GIFT_IDS.length) | 0];
        g.r2d.spawnTeleportOrb(g.chest.x, g.chest.y, "gift", "#e879f9", () => {
            g.save.gifts.push(gId); persistSave(g.save);
            g.audio.playSfx("crystal"); g.ui.toast(`Obsequio del cofre: ${GIFT_CATALOG[gId].name}`); g.syncHUD(false);
        });
    }
}

export function updateCombatTick(g, dt, rawDt, nowSec) {
    g.voxelMap.revealLight(g.ship.x, g.ship.y, g.ship.angle - Math.PI / 2);

    const inCombatRoom = !g.roomState.cleared;
    if (g.debug?.flags?.instantCd) {
        g.ship.offCd = 0; g.ship.defCd = 0;
    } else if (inCombatRoom) {
        g.ship.offCd = Math.max(0, g.ship.offCd - dt * 0.65);
        g.ship.defCd = Math.max(0, g.ship.defCd - dt * 0.65);
    }
    g.ship.shieldTimer = Math.max(0, g.ship.shieldTimer - dt);
    g.ship.iFrames = Math.max(0, g.ship.iFrames - dt);

    if (g.ship.offBuffer > 0) {
        g.ship.offBuffer = Math.max(0, g.ship.offBuffer - rawDt);
        if (g.ship.offCd <= 0) fireOffensiveSkill(g);
    }
    if (g.ship.defBuffer > 0) {
        g.ship.defBuffer = Math.max(0, g.ship.defBuffer - rawDt);
        if (g.ship.defCd <= 0) fireDefensiveSkill(g);
    }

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

    const curSk = g.getEquippedSkill();
    const curSkillCd = curSk === "shield" ? g.ship.defCd : g.ship.offCd;
    const curSkillMax = SKILL_COOLDOWNS[curSk] * (curSk === "shield" ? (g.run?.defCdMult || 1) : (g.run?.offCdMult || 1));
    g.ship.skillReadyPct = 1 - Math.min(1, curSkillCd / Math.max(0.1, curSkillMax));
    if (curSkillCd > 0) g.wasSkillCooling = true;
    else if (g.wasSkillCooling) {
        g.wasSkillCooling = false;
        g.skillReadyTimer = 2.4;
        g.skillReadyBlinkTimer = 0.56;
        g.audio.beep(940, 0.045, "triangle", 0.024);
    }

    g.ship.fireTimer = Math.max(0, g.ship.fireTimer - dt);
    if (g.isFiringPrimary && g.ship.fireTimer <= 0) {
        const wep = WEAPONS_REGISTRY[g.save.equippedWeapon] || WEAPONS_REGISTRY.pulse;
        firePrimaryWeapon(g);
        g.ship.fireTimer = (wep.fireInterval || 0.34) * g.run.fireRateMult;
    }

    if (g.roomState.isMinigame && !g.roomState.cleared) {
        updateMinigame(g, dt, nowSec);
    } else {
        if (!g.roomState.cleared && g.roomState.wave < g.roomState.maxWaves) {
            g.roomState.waveTimer -= dt;
            if ((g.enemies.length === 0 && g.pendingSpawns.length === 0) || g.roomState.waveTimer <= 0) {
                g.roomState.wave += 1;
                g.roomState.waveTimer = WAVE_TIMEOUT_SEC;
                queueWaveTelegraphs(g, g.roomState.wave);
            }
        }
        updateRoomProps(g, dt);
        updateEnemies(g, dt, nowSec);
    }

    // Bullets
    for (let i = g.bullets.length - 1; i >= 0; i--) {
        const b = g.bullets[i];
        b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
        let dead = b.life <= 0 || Math.abs(b.x) > g.arenaW + 20 || Math.abs(b.y) > g.arenaH + 20;

        if (!dead && g.minigame?.obstacles?.length) {
            for (const ob of g.minigame.obstacles) {
                if (Math.abs(b.x - ob.x) < ob.w / 2 + b.radius) {
                    if ((!ob.brokenTop && b.y < ob.gapY - ob.gapH / 2) || (!ob.brokenBottom && b.y > ob.gapY + ob.gapH / 2)) {
                        g.r2d.spawnParticles(b.x, b.y, "#d8b458", 4, 110);
                        dead = true; break;
                    }
                }
            }
        }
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
                if ((e.jumpOffset || 0) > 22) continue;
                if (b.hitIds && b.hitIds.has(e)) continue;
                if (Math.hypot(e.x - b.x, e.y - b.y) < e.radius + b.radius) {
                    const bl = Math.hypot(b.vx, b.vy) || 1;
                    damageEnemy(g, e, b.dmg, b.weaponId === "lance", b.vx / bl, b.vy / bl);
                    if (b.pierceLeft > 0) {
                        b.pierceLeft -= 1;
                        b.hitIds?.add(e);
                    } else {
                        dead = true; break;
                    }
                }
            }
        } else if (!dead && !b.friendly) {
            const dShip = Math.hypot(g.ship.x - b.x, g.ship.y - b.y);
            if (g.ship.shieldTimer > 0 && dShip < 32) {
                dead = true; g.r2d.spawnParticles(b.x, b.y, "#e5c158", 5, 130); g.audio.playSfx("parry");
            } else if (dShip < 11 + b.radius) {
                dead = true; damagePlayer(g, b.heavy ? "Ataque pesado enemigo" : "Proyectil enemigo", b.dmg || 1);
            }
        }
        if (dead) g.bullets.splice(i, 1);
    }

    // Dead enemies + Secret Finale Choice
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
                    "DECISIÓN FINAL // PISO 3", null, { inPerson: true }
                );
                return;
            }
            const isBig = Boolean(e.bossTitle);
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

    if (!g.roomState.isMinigame && !g.roomState.cleared && g.roomState.wave >= g.roomState.maxWaves && g.enemies.length === 0 && g.pendingSpawns.length === 0) {
        onRoomCleared(g);
    }

    const alc = g.voxelMap?.secretAlcove;
    if (alc && alc.opened && !alc.claimed && Math.hypot(alc.x - g.ship.x, alc.y - g.ship.y) < 46) claimSecretCache(g);

    if (g.chest && !g.chest.opened && Math.hypot(g.chest.x - g.ship.x, g.chest.y - g.ship.y) < 58) openRewardChest(g);

    if (g.roomState.cleared && g.doors.length) {
        const nearDoor = g.findNearestDoor(46);
        if (nearDoor) { g.enterDoor(nearDoor); return; }
    }
    g.syncHUD(false);
}
