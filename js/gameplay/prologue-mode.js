// Extended Playable Prologue Mode:
// Almacén 00-B (Cryo-Capsule Wake-Up -> Open Prologue Pods / Closed Random Pods / Broken Zona 3 Wrecks
// -> Collect Pulso + Dash -> Camera Pan Blast Door Unlock) -> Armed Sector 1-1 (2 Waves -> Invasion Crushing Walls!)
// -> Last-Second Silent Rescue -> Quiet Empty Refugio.
// 100% DOM-free.

import { VoxelMap } from "../engine/voxel-map.js";
import { persistSave, markPrologueCompletedGlobally } from "../core/save.js";
import { REFUGIO_W, REFUGIO_H } from "./hub-zones.js";
import { addEnemy } from "./combat.js";
import { updateEnemies } from "./enemies-ai.js";
import { updatePrimaryWeaponInput } from "./weapons.js";
import { updateBullets } from "./projectiles.js";
import { getVaultInspectionLines } from "../dialogue/story/prologue.js";
import { SKILL_COOLDOWNS } from "../data/catalog.js";

export const VAULT_W = 760;
export const VAULT_H = 340;
const SMALL_W = 575;
const SMALL_H = 315;

function rollClosedPodSerials() {
    const used = new Set();
    const out = [];
    while (out.length < 4) {
        const n = 214 + ((Math.random() * 740) | 0);
        if (!used.has(n)) { used.add(n); out.push(`#${n}`); }
    }
    return out;
}

export function startPlayablePrologue(g) {
    g.prologue = {
        stage: "vault",
        unarmed: true,
        weaponPicked: false,
        wave: 1,
        maxWaves: 2,
        surviveTimer: 0,
        crushTimer: 0,
        crushProgress: 0,
        crushWarnStage: 0,
        rescueReason: null,
        camerasAwake: false,
        tvAwake: false,
        rescueTimer: 0,
        capsuleT: 0,
        capsuleOpenFrac: 0,
        capsuleDone: false,
        conduitPowerFrac: 0,
        doorOpenFrac: 0,
        doorSeqActive: false,
        doorSeqT: 0,
        doorLockedBumpCd: 0,
        cam: { x: -80, y: -155, zoom: 1.38 },
        closedSerials: rollClosedPodSerials()
    };
    enterPrologueVault(g);
}

function buildVaultStations(pr) {
    const serials = pr.closedSerials || ["#482", "#619", "#734", "#805"];
    const unlocked = Boolean(pr.weaponPicked);
    const list = [
        // Heavy East Blast Door — sealed until Weapon + Dash module is collected!
        {
            id: "vault_exit", propKind: "vault_blast_door", unlocked, icon: unlocked ? "portal" : "lock",
            x: VAULT_W - 52, y: 0,
            color: unlocked ? "#6ee7ff" : "#ff5c72",
            shortLabel: unlocked ? "ACCESO // 1-1" : "COMPUERTA SELLADA",
            label: unlocked ? "CRUZAR HACIA EL SECTOR 1-1" : "RECOGE EL MÓDULO DE ARMA PARA ABRIR"
        },
        // Open Prologue Pilot Pods behind player ("detrás de ti")
        { id: "vault_pod_00", propKind: "vault_pod_marker", x: -625, y: -128, color: "#7e8a9f", shortLabel: "CÁPSULA #00 · VACÍA", label: "INSPECCIONAR" },
        { id: "vault_pod_01", propKind: "vault_pod_marker", x: -495, y: -128, color: "#b7c9df", shortLabel: "CÁPSULA U-01 · ABIERTA", label: "PILOTO ANTERIOR" },
        { id: "vault_pod_03", propKind: "vault_pod_marker", x: -365, y: -128, color: "#a9d6b8", shortLabel: "CÁPSULA U-03 · ABIERTA", label: "PILOTO ANTERIOR" },
        { id: "vault_pod_04", propKind: "vault_pod_marker", x: -235, y: -128, color: "#e5c158", shortLabel: "CÁPSULA U-04 · ABIERTA", label: "PILOTO ANTERIOR" },
        // Closed Stasis Pods after player ("después de la tuya")
        { id: "vault_closed_0", propKind: "vault_pod_marker", goldHint: true, x: 75,  y: -128, color: "#e5c158", shortLabel: `CÁPSULA ${serials[0]} · SELLADA`, label: "EXAMINAR" },
        { id: "vault_closed_1", propKind: "vault_pod_marker", x: 210, y: -128, color: "#9ce6f2", shortLabel: `CÁPSULA ${serials[1]} · SELLADA`, label: "EXAMINAR" },
        { id: "vault_closed_2", propKind: "vault_pod_marker", x: 345, y: -128, color: "#9ce6f2", shortLabel: `CÁPSULA ${serials[2]} · SELLADA`, label: "EXAMINAR" },
        { id: "vault_closed_3", propKind: "vault_pod_marker", x: 480, y: -128, color: "#9ce6f2", shortLabel: `CÁPSULA ${serials[3]} · SELLADA`, label: "EXAMINAR" },
        // Damaged / Powered-down Zona 3 pilot chassis wrecks (reusing real reality-entities.js sprites!)
        { id: "vault_wreck_assault", propKind: "vault_wreck", pilotKind: "pilot_assault", faceAng: 0.48,  x: -465, y: 122, color: "#8c96ab", shortLabel: "CHASIS MK-II · AVERIADO", label: "EXAMINAR RESTOS" },
        { id: "vault_wreck_bastion", propKind: "vault_wreck", pilotKind: "pilot_bastion", faceAng: -0.35, x: -135, y: 152, color: "#8c96ab", shortLabel: "BASTIÓN B-04 · APAGADO", label: "EXAMINAR RESTOS" },
        { id: "vault_wreck_sniper",  propKind: "vault_wreck", pilotKind: "pilot_sniper",  faceAng: 2.55,  x: 130,  y: 168, color: "#8c96ab", shortLabel: "TIRADOR R-07 · ROTO", label: "EXAMINAR RESTOS" },
        { id: "vault_wreck_pod",     propKind: "vault_wreck", pilotKind: "pilot_pod",     faceAng: 1.15,  x: 425,  y: -15, color: "#9ce6f2", shortLabel: "DRON P-09 · SIN SEÑAL", label: "EXAMINAR RESTOS" },
        { id: "vault_wreck_blade",   propKind: "vault_wreck", pilotKind: "pilot_blade",   faceAng: -0.92, x: 495,  y: 155, color: "#ff7a90", shortLabel: "INTERCEPTOR K-05 · CAÍDO", label: "EXAMINAR RESTOS" }
    ];
    if (!pr.weaponPicked) {
        list.unshift({
            id: "vault_weapon_pickup",
            propKind: "vault_weapon_cradle",
            icon: "dash",
            x: 225, y: 36,
            color: "#e5c158",
            shortLabel: "MÓDULO PULSO + DASH",
            label: "ACÉRCATE O PULSA [E] PARA EQUIPAR"
        });
    }
    return list;
}

export function enterPrologueVault(g) {
    if (!g.prologue) {
        startPlayablePrologue(g);
        return;
    }
    const pr = g.prologue;
    pr.stage = "vault";
    pr.unarmed = !pr.weaponPicked;
    g.mode = "PROLOGUE";
    g.arenaMode = "vault";
    g.arenaW = VAULT_W;
    g.arenaH = VAULT_H;
    g.scrollCamera = true;
    g.ship.dead = false;
    g.deathSeq = null;
    g.voxelMap = new VoxelMap(VAULT_W, VAULT_H, 10);
    g.voxelMap.generateOpenRoom(false, "bunker");
    g.clearRoomObjects();

    // Spawn inside Player Capsule U-02 for animated wake-up!
    g.ship.x = -80;
    g.ship.y = pr.capsuleDone ? -52 : -176;
    g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;
    g.ship.angle = Math.PI;
    g.cam.x = pr.cam.x; g.cam.y = pr.cam.y;
    g.doorGraceTimer = 0.7;

    if (g.save) {
        g.save.squadPrologueDone = true;
        g.save.lastSafeZone = { type: "vault", door: null, claimed: false };
        persistSave(g.save);
        g.refreshMenuButtons?.();
    }

    g.stations = buildVaultStations(pr);

    // Cold cryo silence + subtle wake-up hum
    g.audio.stopSequencer();
    g.audio.stopUniqueBgm(0.2);
    g.audio.beep(310, 0.09, "sine", 0.03);

    g.events?.emit?.("boss:presentationReset");
    g.syncMobileButtons();
    g.syncHUD(true);
    g.syncCrtVisibility();
}

export function collectVaultWeapon(g) {
    const pr = g.prologue;
    if (!pr || pr.weaponPicked) return;
    pr.weaponPicked = true;
    pr.unarmed = false;
    pr.doorSeqActive = true;
    pr.doorSeqT = 0;
    pr.conduitPowerFrac = 0;
    pr.doorOpenFrac = 0;

    if (g.save) {
        if (!Array.isArray(g.save.unlockedWeapons)) g.save.unlockedWeapons = ["pulse"];
        if (!g.save.unlockedWeapons.includes("pulse")) g.save.unlockedWeapons.push("pulse");
        g.save.equippedWeapon = "pulse";
        if (!Array.isArray(g.save.unlockedSkills)) g.save.unlockedSkills = [];
        if (!g.save.unlockedSkills.includes("dash")) g.save.unlockedSkills.push("dash");
        g.save.equippedSkill = "dash";
        persistSave(g.save);
    }

    g.isFiringPrimary = false;
    g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;
    g.ship.offCd = 0;
    g.ship.skillReadyPct = 1;
    g.audio?.playSfx?.("weapon_unlock");
    g.r2d?.addFlash?.(0.32, "220, 248, 255");
    g.r2d?.addShake?.(6);
    g.r2d?.spawnRing?.(225, 36, "#e5c158", 118);
    g.r2d?.spawnRing?.(225, 36, "#6ee7ff", 82);
    g.r2d?.spawnParticles?.(225, 36, "#6ee7ff", 20, 210);
    g.r2d?.spawnParticles?.(225, 36, "#ffe596", 12, 165);
    g.ui?.toast?.("Pulso Estándar + Dash equipados ([CLIC IZQ] / [CLIC DER · SHIFT])");

    g.stations = buildVaultStations(pr);
    g.syncMobileButtons?.();
    g.syncHUD?.(false);
}

export function interactPrologueStation(g, st) {
    const pr = g.prologue;
    if (!pr || !st) return;
    if (st.id === "vault_weapon_pickup") {
        collectVaultWeapon(g);
        return;
    }
    if (st.id === "vault_exit") {
        if (!pr.weaponPicked) {
            g.audio?.playSfx?.("door_lock");
            g.ui?.toast?.("Compuerta sellada · Recoge primero el Módulo de Pulso + Dash");
            return;
        }
        g.runStageTransition(
            { kicker: "SECTOR 1-1 // PRÓLOGO", code: "1-1", name: "APERTURA DE PEONES", variant: "" },
            () => enterPrologueDescent(g)
        );
        return;
    }
    if (st.id === "prologue_weapon") {
        pickupPrologueWeapon(g);
        return;
    }
    const lines = getVaultInspectionLines(st.id, pr.closedSerials);
    if (lines?.length && g.ui?.showVN) {
        g.audio?.beep?.(520, 0.04, "triangle", 0.025);
        g.ui.showVN(lines, st.shortLabel || "ALMACÉN 00-B // REGISTRO");
    }
}

function spawnPrologueWave(g, waveNum) {
    g.pendingSpawns = [];
    const specs = waveNum === 1
        ? [
            { kind: "chess_pawn",   x: -240, y: -165, hp: 38 },
            { kind: "chess_pawn",   x: 240,  y: -165, hp: 38 },
            { kind: "chess_pawn",   x: 0,    y: -215, hp: 38 },
            { kind: "chess_bishop", x: -160, y: -80,  hp: 46 }
        ]
        : [
            { kind: "chess_pawn",   x: -310, y: -155, hp: 42 },
            { kind: "chess_pawn",   x: 310,  y: -155, hp: 42 },
            { kind: "chess_bishop", x: -145, y: -205, hp: 50 },
            { kind: "chess_rook",   x: 155,  y: -205, hp: 62 },
            { kind: "chess_rook",   x: 0,    y: -115, hp: 58 }
        ];
    specs.forEach((s, idx) => {
        g.pendingSpawns.push({ ...s, timer: 0.45 + idx * 0.16, maxTimer: 0.45 + idx * 0.16 });
    });
    g.r2d?.spawnRing?.(0, -145, "#ff4455", 130);
    g.audio?.beep?.(waveNum === 2 ? 220 : 280, 0.10, "sawtooth", 0.032);
    g.ui?.toast?.(`Oleada ${waveNum}/2`);
}

export function enterPrologueDescent(g) {
    if (!g.prologue) startPlayablePrologue(g);
    const pr = g.prologue;
    pr.stage = "descent";
    pr.unarmed = false;
    pr.weaponPicked = true;
    pr.wave = 1;
    pr.maxWaves = 2;
    pr.surviveTimer = 0;
    pr.crushTimer = 0;
    pr.crushProgress = 0;
    pr.crushWarnStage = 0;
    pr.rescueReason = null;

    if (g.save) {
        if (!Array.isArray(g.save.unlockedSkills)) g.save.unlockedSkills = [];
        if (!g.save.unlockedSkills.includes("dash")) g.save.unlockedSkills.push("dash");
        if (!g.save.equippedSkill) g.save.equippedSkill = "dash";
        if (!g.save.equippedWeapon) g.save.equippedWeapon = "pulse";
    }

    g.mode = "PROLOGUE";
    g.arenaMode = "chess";
    g.arenaW = SMALL_W;
    g.arenaH = SMALL_H;
    g.scrollCamera = false;
    g.cam.x = 0; g.cam.y = 0;
    g.voxelMap = new VoxelMap(SMALL_W, SMALL_H, 10);
    g.voxelMap.generateOpenRoom(false, "chess");
    g.clearRoomObjects();

    g.run = {
        hp: 80, maxHp: 80, tookDamage: false, gold: 0,
        moveSpeed: 315, damageMult: 1, fireRateMult: 1,
        offCdMult: 1, defCdMult: 1, railDmgMult: 1, shieldDurBonus: 0,
        projSpeedMult: 1, accuracyFactor: 1, spreadTighten: 1,
        bonusProjectiles: 0, bonusPierce: 0, homingRate: 0,
        boons: []
    };
    g.ship.x = 0; g.ship.y = 205;
    g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;
    g.ship.angle = 0; g.ship.iFrames = 0.85;
    g.ship.offCd = 0; g.ship.skillReadyPct = 1;
    g.ship.fireTimer = 0;

    spawnPrologueWave(g, 1);

    g.audio.playBgm("combat_f1");
    g.audio.setMusicStems({ a: 0.85, b: 1.0, c: 0.0001, tempoMult: 1.05, rampSec: 0.3 });
    g.syncMobileButtons();
    g.syncHUD(true);
    g.syncCrtVisibility();
}

export function beginPrologueCrushProtocol(g) {
    const pr = g.prologue;
    if (!pr || pr.stage === "crush" || pr.stage === "rescue") return;
    pr.stage = "crush";
    pr.crushTimer = 0;
    pr.crushProgress = 0;
    pr.crushWarnStage = 1;
    g.bullets = [];
    g.pendingSpawns = [];
    g.enemies = [];

    g.r2d?.addShake?.(12);
    g.r2d?.addChroma?.(8);
    g.r2d?.addFlash?.(0.36, "255, 42, 62");
    g.audio?.playSfx?.("tvglitch");
    g.audio?.playSfx?.("boom");
    g.audio?.setMusicStems?.({ a: 0.9, b: 1.0, c: 1.0, tempoMult: 1.24, rampSec: 0.25 });
    g.ui?.toast?.("¡PROTOCOLO DE INVASIÓN ACTIVO! · PAREDES SELLÁNDOSE");
}

// Silent Emergency Teleportation — Saphy detects you (either on death OR last millisecond of crushing walls!)
export function triggerPrologueRescue(g, reason = "death") {
    if (!g.prologue || g.prologue.stage === "rescue") return;
    g.prologue.stage = "rescue";
    g.prologue.rescueReason = reason;
    g.prologue.rescueTimer = 0;
    g.isFiringPrimary = false;
    g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;
    g.bullets = [];

    g.r2d.addShake(reason === "crush" ? 16 : 12);
    g.r2d.addChroma(10);
    g.r2d.addFlash(0.50, "180, 235, 255");
    g.audio.playSfx("tvglitch");
    g.audio.playSfx("teleport_recall");
    g.audio.stopSequencer();
    g.r2d.spawnRing(g.ship.x, g.ship.y, "#9ce6f2", 130);
    if (reason === "crush") {
        g.ui?.toast?.("...¿Unidad activa atrapada? ¡EXTRAYENDO!");
    }

    g.deathSeq = {
        t: 1.32,
        x: g.ship.x,
        y: g.ship.y,
        darkness: reason === "crush" ? 0.72 : 0.86,
        beamPhase: 0.02,
        coreLift: 0,
        teleportStarted: true,
        coreGone: false,
        isRescue: true
    };
    g.ship.dead = true;
}

export function enterPrologueEmptyRefugio(g) {
    if (!g.prologue) return;
    g.prologue.stage = "empty_refugio";
    g.prologue.unarmed = false;
    g.prologue.weaponPicked = true;
    g.prologue.crushProgress = 0;
    g.prologue.camerasAwake = false;
    g.prologue.tvAwake = false;

    g.mode = "PROLOGUE";
    g.arenaMode = "refugio";
    g.arenaW = REFUGIO_W; g.arenaH = REFUGIO_H;
    g.scrollCamera = true;
    g.ship.dead = false;
    g.deathSeq = null;
    g.run = null;
    g.voxelMap = new VoxelMap(REFUGIO_W, REFUGIO_H, 10);
    g.voxelMap.generateRefugioRoom(false, false);
    g.clearRoomObjects();

    g.ship.x = 0; g.ship.y = 95;
    g.cam.x = g.ship.x; g.cam.y = g.ship.y;
    g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;
    g.ship.angle = 0;
    g.save.refugioPower = 0;
    if (!g.save.refugioRoomsSeen) {
        g.save.refugioRoomsSeen = { central: true, monitoring: false, lounge: false, greenhouse: false, armory: false };
    }
    g.save.refugioRoomsSeen.central = true;

    g.reconstructSeq = { t: 0, x: g.ship.x, y: g.ship.y, snapped: false };
    g.audio.playSfx("teleport_recall");

    // Player already has Pulso + Dash from Almacén 00-B! Center pad calibrates Refugio uplink quietly.
    g.stations = [
        { id: "prologue_weapon", propKind: "pulse_pickup", icon: "scan", x: 0, y: -18, color: "#9ce6f2", shortLabel: "BALIZA DE CALIBRACIÓN", label: "ACÉRCATE O PULSA [E] PARA SINCRONIZAR" },
        { id: "saphyniel", propKind: "saphy", tvOff: true, icon: "saphy", x: -720, y: -245, color: "#5c5e6e", shortLabel: "MONITOR APAGADO", label: "SIN SEÑAL" }
    ];

    g.audio.playBgm("refugio");
    g.audio.setMusicStems({ a: 0.65, b: 0.0001, c: 0.0001, tempoMult: 0.9, rampSec: 0.6 });
    g.syncMobileButtons();
    g.syncHUD(true);
    g.syncCrtVisibility();
}

export function pickupPrologueWeapon(g) {
    if (!g.prologue || g.prologue.stage !== "empty_refugio") return;
    g.prologue.unarmed = false;

    g.audio.playSfx("seal");
    g.r2d.addFlash(0.28, "220, 248, 255");
    g.r2d.spawnRing(0, -18, "#9ce6f2", 96);
    g.r2d.spawnParticles(0, -18, "#f4f2ea", 18, 175);
    g.ui.toast("Enlace calibrado · Pulso y Dash listos");

    if (!Array.isArray(g.save.unlockedSkills)) g.save.unlockedSkills = [];
    if (!g.save.unlockedSkills.includes("dash")) g.save.unlockedSkills.push("dash");
    if (!g.save.equippedSkill) g.save.equippedSkill = "dash";
    g.save.prologueDone = true;
    g.save.lastSafeZone = { type: "refugio", door: null, claimed: false };
    persistSave(g.save);
    markPrologueCompletedGlobally();
    g.prologue = null;
    const px = g.ship.x, py = g.ship.y;
    g.enterRefugio(false, false);
    g.ship.x = px; g.ship.y = py;
    g.cam.x = px; g.cam.y = py;
}

export function updatePrologueTick(g, dt, rawDt, nowSec) {
    const pr = g.prologue;
    if (!pr) return;

    // Stage 4: Silent Rescue Teleportation Beam -> Empty Refugio!
    if (pr.stage === "rescue") {
        if (g.deathSeq) {
            pr.rescueTimer += rawDt;
            const u = Math.min(1, pr.rescueTimer / 0.95);
            g.deathSeq.beamPhase = u;
            g.deathSeq.coreLift = u * u * 520;
            if (Math.random() < 0.7) {
                g.r2d.spawnParticles(g.deathSeq.x + (Math.random() - 0.5) * 24, g.deathSeq.y - g.deathSeq.coreLift * 0.25, "#9ce6f2", 2, 95);
            }
            if (u >= 0.92 && !g.deathSeq.coreGone) {
                g.deathSeq.coreGone = true;
                g.r2d.addFlash(0.55, "220, 248, 255");
            }
            if (pr.rescueTimer >= 1.18) {
                g.deathSeq = null;
                pr.crushProgress = 0;
                g.runStageTransition(
                    { kicker: "SECTOR 00", code: "REFUGIO", name: "BASE LUNAR EN SILENCIO", variant: "is-pasillo" },
                    () => enterPrologueEmptyRefugio(g)
                );
            }
        }
        return;
    }

    // Stage 1: Almacén 00-B (Cryo-Capsule Wake-Up -> Explore -> Collect Pulso+Dash -> Blast Door Camera Pan!)
    if (pr.stage === "vault") {
        if (pr.doorLockedBumpCd > 0) pr.doorLockedBumpCd = Math.max(0, pr.doorLockedBumpCd - rawDt);

        // 1A. Wake-up capsule opening sequence (optional dark veil delay from title screen!)
        if (!pr.capsuleDone) {
            if ((pr.capsuleDelay || 0) > 0) {
                pr.capsuleDelay = Math.max(0, pr.capsuleDelay - rawDt);
                g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;
                g.ship.angle = Math.PI;
                g.ship.x = -80; g.ship.y = -176;
                pr.capsuleOpenFrac = 0;
                pr.cam.x = -80; pr.cam.y = -155; pr.cam.zoom = 1.38;
                return;
            }
            pr.capsuleT += rawDt;
            g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;
            g.ship.angle = Math.PI;
            if (pr.capsuleT < 0.62) {
                g.ship.x = -80; g.ship.y = -176;
                pr.capsuleOpenFrac = 0;
                pr.cam.x = -80; pr.cam.y = -155; pr.cam.zoom = 1.38;
            } else if (pr.capsuleT < 1.52) {
                const u = (pr.capsuleT - 0.62) / 0.90;
                if (pr.capsuleOpenFrac === 0) {
                    g.audio?.playSfx?.("door_open");
                    g.r2d?.spawnParticles?.(-80, -146, "#d8f4ff", 14, 120);
                }
                pr.capsuleOpenFrac = 1 - Math.pow(1 - u, 3);
                g.ship.x = -80; g.ship.y = -176;
                pr.cam.x = -80;
                pr.cam.y = -155 + u * 26;
                pr.cam.zoom = 1.38 - u * 0.16;
            } else if (pr.capsuleT < 2.38) {
                const u = (pr.capsuleT - 1.52) / 0.86;
                const e = 1 - Math.pow(1 - u, 2.2);
                pr.capsuleOpenFrac = 1;
                g.ship.x = -80;
                g.ship.y = -176 + e * 124;
                pr.cam.x = -80;
                pr.cam.y = -129 + e * 68;
                pr.cam.zoom = 1.22 - e * 0.16;
            } else {
                pr.capsuleDone = true;
                pr.capsuleOpenFrac = 1;
                g.ship.x = -80; g.ship.y = -52;
                pr.cam.zoom = 1.06;
                g.r2d?.spawnRing?.(-80, -52, "#6ee7ff", 68);
                g.ui?.toast?.("Almacén 00-B · Recoge el Módulo de Pulso + Dash");
            }
            return;
        }

        // 1B. Door Unlock Camera Pan Cinematic after picking up Weapon + Dash!
        if (pr.doorSeqActive) {
            pr.doorSeqT += rawDt;
            g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;
            const t = pr.doorSeqT;
            if (t < 0.78) {
                const u = t / 0.78;
                const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
                pr.cam.zoom += (1.28 - pr.cam.zoom) * Math.min(1, rawDt * 4.2 + e * 0.08);
                const doorMaxCX = Math.max(0, VAULT_W - (1280 / pr.cam.zoom) * 0.5 + 24);
                pr.cam.x += (doorMaxCX - pr.cam.x) * Math.min(1, rawDt * 5.2 + e * 0.12);
                pr.cam.y += (0 - pr.cam.y) * Math.min(1, rawDt * 4.5);
                pr.conduitPowerFrac = Math.max(0, Math.min(1, (t - 0.14) / 0.68));
            } else if (t < 1.95) {
                pr.conduitPowerFrac = 1;
                const u = Math.max(0, Math.min(1, (t - 0.85) / 0.90));
                if (pr.doorOpenFrac === 0 && u > 0) {
                    g.audio?.playSfx?.("door_open");
                    g.r2d?.addShake?.(8);
                    g.r2d?.addFlash?.(0.18, "156, 230, 242");
                    g.r2d?.spawnParticles?.(VAULT_W - 48, 0, "#9ce6f2", 22, 195);
                }
                pr.doorOpenFrac = 1 - Math.pow(1 - u, 3);
            } else if (t < 2.68) {
                pr.doorOpenFrac = 1;
                pr.cam.zoom += (1.06 - pr.cam.zoom) * Math.min(1, rawDt * 5.0);
                const maxC = Math.max(0, VAULT_W - (1280 / pr.cam.zoom) * 0.5 + 32);
                const tx = Math.max(-maxC, Math.min(maxC, g.ship.x));
                pr.cam.x += (tx - pr.cam.x) * Math.min(1, rawDt * 5.2);
                pr.cam.y += (Math.max(-36, Math.min(36, g.ship.y * 0.25)) - pr.cam.y) * Math.min(1, rawDt * 5.2);
            } else {
                pr.doorSeqActive = false;
                pr.conduitPowerFrac = 1;
                pr.doorOpenFrac = 1;
                pr.cam.zoom = 1.06;
                g.ui?.toast?.("Compuerta abierta · Avanza hacia el Sector 1-1");
            }
            return;
        }

        // Smooth camera follow across the horizontal bay
        const maxCX = Math.max(0, VAULT_W - (1280 / 1.06) * 0.5 + 32);
        const targetCX = Math.max(-maxCX, Math.min(maxCX, g.ship.x));
        const targetCY = Math.max(-44, Math.min(44, g.ship.y * 0.35));
        const blend = 1 - Math.exp(-7.5 * rawDt);
        pr.cam.x += (targetCX - pr.cam.x) * blend;
        pr.cam.y += (targetCY - pr.cam.y) * blend;
        pr.cam.zoom = 1.06;

        // Station proximity scan & auto pickup
        const prevId = g.nearestStation?.id || null;
        g.nearestStation = null;
        let bestD = Infinity;
        for (const st of g.stations) {
            const maxR = st.id === "vault_exit" ? 132 : (st.id === "vault_weapon_pickup" ? 120 : 92);
            const d = Math.hypot(st.x - g.ship.x, st.y - g.ship.y);
            if (d < maxR && d < bestD) { bestD = d; g.nearestStation = st; }
        }
        if ((g.nearestStation?.id || null) !== prevId) g.syncHUD?.(false);

        if (g.nearestStation?.id === "vault_weapon_pickup" && bestD < 48) {
            collectVaultWeapon(g);
            return;
        }
        if (g.doorGraceTimer <= 0 && g.nearestStation?.id === "vault_exit" && bestD < 62) {
            if (pr.weaponPicked) {
                g.runStageTransition(
                    { kicker: "SECTOR 1-1 // PRÓLOGO", code: "1-1", name: "APERTURA DE PEONES", variant: "" },
                    () => enterPrologueDescent(g)
                );
            } else if (pr.doorLockedBumpCd <= 0) {
                pr.doorLockedBumpCd = 1.4;
                g.audio?.playSfx?.("door_lock");
                g.ui?.toast?.("Compuerta sellada · Recoge primero el Módulo de Pulso + Dash");
            }
        }
        return;
    }

    // Stage 5: Quiet Empty Refugio -> sync beacon completes prologue!
    if (pr.stage === "empty_refugio") {
        const wp = g.stations.find((s) => s.id === "prologue_weapon");
        g.nearestStation = wp && Math.hypot(wp.x - g.ship.x, wp.y - g.ship.y) < 120 ? wp : null;
        if (wp && Math.hypot(wp.x - g.ship.x, wp.y - g.ship.y) < 42) {
            pickupPrologueWeapon(g);
        }
        return;
    }

    // Stage 2: Armed Sector 1-1 Combat (2 Waves with Pulso + Dash!)
    if (pr.stage === "descent") {
        g.ship.iFrames = Math.max(0, g.ship.iFrames - dt);
        if (g.ship.dashPhaseTimer > 0) g.ship.dashPhaseTimer = Math.max(0, g.ship.dashPhaseTimer - dt);
        const curSk = g.getEquippedSkill?.() || "dash";
        g.ship.offCd = Math.max(0, (g.ship.offCd || 0) - dt);
        const cdMax = SKILL_COOLDOWNS[curSk] || 1.65;
        g.ship.skillReadyPct = 1 - Math.min(1, g.ship.offCd / Math.max(0.1, cdMax));

        pr.surviveTimer += dt;
        updatePrimaryWeaponInput(g, dt);

        // Spawn pending telegraphs
        for (let i = g.pendingSpawns.length - 1; i >= 0; i--) {
            const sp = g.pendingSpawns[i];
            sp.timer -= dt;
            if (sp.timer <= 0) {
                addEnemy(g, sp.kind, sp.x, sp.y, sp.hp, null);
                g.r2d?.spawnRing?.(sp.x, sp.y, "#ff3b4e", 46);
                g.r2d?.spawnParticles?.(sp.x, sp.y, "#ff3b4e", 8, 130);
                g.audio?.beep?.(310, 0.05, "square", 0.025);
                g.pendingSpawns.splice(i, 1);
            }
        }

        updateEnemies(g, dt, nowSec);
        updateBullets(g, dt);

        // Clean dead enemies + burst VFX
        for (let i = g.enemies.length - 1; i >= 0; i--) {
            const e = g.enemies[i];
            if (!e) continue;
            if (e.hp <= 0) {
                g.r2d?.spawnRing?.(e.x, e.y, "#ff3b4e", 52);
                g.r2d?.spawnParticles?.(e.x, e.y, "#ff3b4e", 14, 185);
                g.r2d?.spawnParticles?.(e.x, e.y, "#f4f3ec", 6, 145);
                g.r2d?.addShake?.(4);
                g.hitStop = Math.max(g.hitStop || 0, 0.022);
                g.audio?.playSfx?.("enemy_kill");
                g.enemies.splice(i, 1);
            }
        }

        // Advance Wave 1 -> Wave 2 -> Invasion Protocol Crushing Walls!
        const hostilesLeft = g.enemies.some((e) => e && !e.isAlly && !e.broken);
        if (!hostilesLeft && g.pendingSpawns.length === 0) {
            if (pr.wave < pr.maxWaves) {
                pr.wave += 1;
                spawnPrologueWave(g, pr.wave);
            } else {
                beginPrologueCrushProtocol(g);
            }
        }
        return;
    }

    // Stage 3: Invasion Protocol — Hydraulic Walls Close In & Saphy Teleports You at the Last Second!
    if (pr.stage === "crush") {
        pr.crushTimer += rawDt;
        const dur = 5.65;
        const t = pr.crushTimer;
        pr.crushProgress = Math.min(0.84, Math.pow(t / dur, 1.15) * 0.84);

        // Physically clamp player inward as walls close in!
        const pad = 22;
        const wallX = pr.crushProgress * (g.arenaW - 44);
        const wallY = pr.crushProgress * (g.arenaH - 44) * 0.85;
        const limX = Math.max(24, g.arenaW - wallX - pad);
        const limY = Math.max(20, g.arenaH - wallY - pad);
        if (g.ship.x < -limX) g.ship.x = -limX;
        if (g.ship.x > limX) g.ship.x = limX;
        if (g.ship.y < -limY) g.ship.y = -limY;
        if (g.ship.y > limY) g.ship.y = limY;

        // Escalating tremor & grinding alarm beats
        if (Math.random() < 0.25 + pr.crushProgress * 0.45) {
            g.r2d?.addShake?.(2 + pr.crushProgress * 6.5);
        }
        if (Math.random() < 0.35) {
            g.r2d?.spawnParticles?.(-g.arenaW + wallX + 4, (Math.random() - 0.5) * limY * 1.6, "#ffe596", 1, 140);
            g.r2d?.spawnParticles?.(g.arenaW - wallX - 4, (Math.random() - 0.5) * limY * 1.6, "#ff5c72", 1, 140);
        }
        if (t >= 2.0 && pr.crushWarnStage < 2) {
            pr.crushWarnStage = 2;
            g.audio?.playSfx?.("tvglitch");
            g.audio?.beep?.(140, 0.22, "sawtooth", 0.04);
            g.ui?.toast?.("SELLADO DE CONTENCIÓN · ESCAPE DENEGADO");
        } else if (t >= 4.1 && pr.crushWarnStage < 3) {
            pr.crushWarnStage = 3;
            g.r2d?.addChroma?.(6);
            g.audio?.beep?.(110, 0.30, "sawtooth", 0.05);
            g.ui?.toast?.("¡IMPACTO INMINENTE!");
        }
        if (t >= dur) {
            triggerPrologueRescue(g, "crush");
        }
    }
}

export function damagePrologueShip(g, dmg = 1) {
    if (!g.prologue || g.prologue.stage !== "descent" || g.ship.iFrames > 0) return;
    const hitAmt = dmg <= 4 ? dmg * 20 : Math.round(dmg);
    g.run.hp -= Math.max(10, hitAmt);
    g.run.tookDamage = true;
    g.ship.iFrames = 0.78;
    g.ship.hitFlash = 0.2;
    g.r2d.addShake(10);
    g.r2d.addFlash(0.24, "255, 52, 68");
    g.audio.playSfx("boom");
    g.syncHUD(false);
    if (g.run.hp <= 0) {
        triggerPrologueRescue(g, "death");
    }
}
