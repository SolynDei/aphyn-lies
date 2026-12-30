// Modular Enemy Spawning, Monolith Ambush & Floor Boss Factories (extracted from combat.js)
// 100% DOM-free.

import { ENEMY_REGISTRY, HP_PER_HEART, getEnemyPoolForRoom, getRoomHpScale } from "../../data/enemies-config.js";
import { hasUnlockedSecretTruth } from "../../dialogue/endings.js";
import { createChessBoss } from "../chess-boss.js";
import { setRoomLockdown } from "../dungeon-gen.js";
import { rollUniqueSerial } from "../reality-enemies.js";

export const WAVE_TIMEOUT_SEC = 18;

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
        const aphylHp = Math.round((truth ? 1300 : 900) * HP_PER_HEART * bossMult);
        addEnemy(g, "aphyl", 0, -g.arenaH + 95, aphylHp, "APHYN");
        const boss = g.enemies[g.enemies.length - 1];
        if (boss) { boss.secretTruth = truth; boss.secretPhase = 0; }
        g.ui.toast("Encuentro final: APHYN");
    }
}
