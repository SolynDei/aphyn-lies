// Extended Playable Prologue Mode — Part 2 («El Eco», Canon Option B)
// Almacén 00-B (Optical Shutter -> Ethereal Echo -> Steam & Clank -> Flashlight Wake-Up)
// -> Cuna M-01 (Pulso + Dash + 2-Note Piano Echo + East Door Thud & 0.6 s Jam)
// -> Sector 1-1 (2 Armed Waves -> 1.6 s False Calm -> Crimson #b80d2d/#ff2644 Stepped Hydraulic Walls)
// -> Slow-Mo 0.25x Rescue (Exact 04:17 Radio Click + ??? SIN SEÑAL DE VIDEO + 1.1 s Blackout)
// -> Quiet Empty Refugio (5.5 s Breathing -> 4 Clockwise Cameras + Warm Dead Monitor, Rama B -> restoration.js)
// 100% DOM-free.

import { VoxelMap } from "../engine/voxel-map.js";
import { persistSave, markPrologueCompletedGlobally } from "../core/save.js";
import { triggerHaptic } from "../core/touch-comfort.js";
import { REFUGIO_W, REFUGIO_H } from "./hub-zones.js";
import { addEnemy } from "./combat.js";
import { updateEnemies } from "./enemies-ai.js";
import { updatePrimaryWeaponInput } from "./weapons.js";
import { updateBullets } from "./projectiles.js";
import {
    PLAYER_POD_LABEL, PROLOGUE_VOICES, getVaultWakeEchoSubtitle,
    getVaultInspectionLines, getCradleObserveLine, getDeadMonitorObserveLine,
    getRescueTransmissionDialogue
} from "../dialogue/story/prologue.js";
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
        calmTimer: 0,
        invasionLit: false,
        crushTimer: 0,
        crushProgress: 0,
        lastSlamStep: -1,
        crushWarnStage: 0,
        rescueReason: null,
        rescueSlowActive: false,
        rescueRadioFired: false,
        rescueSnapFired: false,
        rescueBlackAlpha: 0,
        camerasAwake: false,
        camWakeCount: 0,
        refugioIntroT: 0,
        lastCamSound: -1,
        tvAwake: false,
        rescueTimer: 0,
        capsuleT: 0,
        capsuleOpenFrac: 0,
        capsuleDone: false,
        echoFired: false,
        clampFired: false,
        flashClickFired: false,
        pod00Whispered: false,
        shutterAlpha: 1,
        shutterOpenFrac: 0,
        shutterBlur: 5.0,
        echoSubAlpha: 0,
        echoSubText: getVaultWakeEchoSubtitle(),
        conduitPowerFrac: 0,
        doorOpenFrac: 0,
        doorSeqActive: false,
        doorSeqT: 0,
        doorThudFired: false,
        doorJamSparksFired: false,
        doorLockedBumpCd: 0,
        cam: { x: -80, y: -155, zoom: 1.42 },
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
            label: unlocked ? "CRUZAR HACIA EL SECTOR 1-1" : "RECOGE EL MÓDULO DE PULSO + DASH"
        },
        // Player's freshly opened cryo pod U-02
        { id: "vault_pod_02", propKind: "vault_pod_marker", x: -80,  y: -128, color: "#6ee7ff", shortLabel: `CÁPSULA ${PLAYER_POD_LABEL} · ACTIVA`, label: "EXAMINAR" },
        // Open Prologue Pilot Pods behind player
        { id: "vault_pod_00", propKind: "vault_pod_marker", x: -625, y: -128, color: "#7e8a9f", shortLabel: "CÁPSULA #00 · FORZADA", label: "INSPECCIONAR" },
        { id: "vault_pod_01", propKind: "vault_pod_marker", x: -495, y: -128, color: "#b7c9df", shortLabel: "CÁPSULA U-01 · ABIERTA", label: "EXAMINAR" },
        { id: "vault_pod_03", propKind: "vault_pod_marker", x: -365, y: -128, color: "#a9d6b8", shortLabel: "CÁPSULA U-03 · ABIERTA", label: "EXAMINAR" },
        { id: "vault_pod_04", propKind: "vault_pod_marker", x: -235, y: -128, color: "#e5c158", shortLabel: "CÁPSULA U-04 · ABIERTA", label: "EXAMINAR" },
        // Closed Stasis Pods after player
        { id: "vault_closed_0", propKind: "vault_pod_marker", goldHint: true, x: 75,  y: -128, color: "#e5c158", shortLabel: `CÁPSULA ${serials[0]} · SELLADA`, label: "EXAMINAR" },
        { id: "vault_closed_1", propKind: "vault_pod_marker", x: 210, y: -128, color: "#9ce6f2", shortLabel: `CÁPSULA ${serials[1]} · SELLADA`, label: "EXAMINAR" },
        { id: "vault_closed_2", propKind: "vault_pod_marker", x: 345, y: -128, color: "#9ce6f2", shortLabel: `CÁPSULA ${serials[2]} · SELLADA`, label: "EXAMINAR" },
        { id: "vault_closed_3", propKind: "vault_pod_marker", x: 480, y: -128, color: "#9ce6f2", shortLabel: `CÁPSULA ${serials[3]} · SELLADA`, label: "EXAMINAR" },
        // Damaged Zona 3 wrecks tucked in dimness
        { id: "vault_wreck_assault", propKind: "vault_wreck", pilotKind: "pilot_assault", faceAng: 0.48,  x: -465, y: 122, color: "#8c96ab", shortLabel: "RESTOS · BLINDAJE ROTO", label: "EXAMINAR" },
        { id: "vault_wreck_bastion", propKind: "vault_wreck", pilotKind: "pilot_bastion", faceAng: -0.35, x: -135, y: 152, color: "#8c96ab", shortLabel: "RESTOS · APAGADO", label: "EXAMINAR" },
        { id: "vault_wreck_sniper",  propKind: "vault_wreck", pilotKind: "pilot_sniper",  faceAng: 2.55,  x: 130,  y: 168, color: "#8c96ab", shortLabel: "RESTOS · RIEL PARTIDO", label: "EXAMINAR" },
        { id: "vault_wreck_pod",     propKind: "vault_wreck", pilotKind: "pilot_pod",     faceAng: 1.15,  x: 425,  y: -15, color: "#9ce6f2", shortLabel: "DRON · SIN SEÑAL", label: "EXAMINAR" },
        { id: "vault_wreck_blade",   propKind: "vault_wreck", pilotKind: "pilot_blade",   faceAng: -0.92, x: 495,  y: 155, color: "#ff7a90", shortLabel: "RESTOS · CAÍDO", label: "EXAMINAR" }
    ];
    if (!pr.weaponPicked) {
        list.unshift({
            id: "vault_weapon_pickup",
            propKind: "vault_weapon_cradle",
            icon: "dash",
            x: 225, y: 36,
            color: "#e5c158",
            shortLabel: "CUNA M-01 · PULSO + DASH",
            label: "EQUIPAR MÓDULO"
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
    g.stations = buildVaultStations(pr);

    // Spawn sealed inside Capsule U-02 for merged optical shutter wake-up!
    g.ship.x = -80;
    g.ship.y = pr.capsuleDone ? -52 : -176;
    g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;
    g.ship.angle = Math.PI;
    g.cam.x = pr.cam.x; g.cam.y = pr.cam.y;
    g.doorGraceTimer = 0.7;

    g.audio?.stopSequencer?.();
    g.audio?.stopUniqueBgm?.(0.2);
    g.audio?.preloadVoiceClips?.([PROLOGUE_VOICES.wakeupEcho, PROLOGUE_VOICES.rescueSignal]);
    g.audio?.prologueFx?.startVaultAmbience?.();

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
    pr.doorThudFired = false;
    pr.doorJamSparksFired = false;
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
    // Lower cryo drone softly + play deep latch + 2 crystalline piano notes echoing 04:17!
    g.audio?.prologueFx?.duckVaultDrone?.(0.015, 0.45);
    g.audio?.prologueFx?.playCradleLockChime?.();
    g.r2d?.addFlash?.(0.28, "220, 248, 255");
    g.r2d?.addShake?.(5);
    g.r2d?.spawnRing?.(225, 36, "#6ee7ff", 118);
    g.r2d?.spawnParticles?.(225, 36, "#6ee7ff", 20, 210);
    g.r2d?.spawnParticles?.(225, 36, "#e5c158", 10, 155);
    g.ui?.showVN?.(getCradleObserveLine(), "CUNA M-01 // EQUIPAMIENTO");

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
            g.ui?.toast?.("Compuerta sellada · Recoge el módulo en Cuna M-01");
            return;
        }
        g.audio?.prologueFx?.stopVaultAmbience?.();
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
    if (st.id === "saphyniel" && pr.stage === "empty_refugio") {
        g.ui?.showVN?.(getDeadMonitorObserveLine(), "MONITOR OESTE // SIN SEÑAL");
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
    g.r2d?.spawnRing?.(0, -145, "#b80d2d", 130);
    g.audio?.beep?.(waveNum === 2 ? 210 : 260, 0.10, "sawtooth", 0.028);
    g.ui?.toast?.(`Oleada ${waveNum}/2`);
}

export function enterPrologueDescent(g) {
    if (!g.prologue) startPlayablePrologue(g);
    g.audio?.prologueFx?.stopVaultAmbience?.();
    const pr = g.prologue;
    pr.stage = "descent";
    pr.unarmed = false;
    pr.weaponPicked = true;
    pr.wave = 1;
    pr.maxWaves = 2;
    pr.surviveTimer = 0;
    pr.calmTimer = 0;
    pr.invasionLit = false;
    pr.crushTimer = 0;
    pr.crushProgress = 0;
    pr.lastSlamStep = -1;
    pr.crushWarnStage = 0;
    pr.rescueReason = null;
    pr.rescueSlowActive = false;
    pr.rescueBlackAlpha = 0;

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

    // Restrained low synth pulse (never competes with Escuadrón 04:17's orchestra!)
    g.audio.playBgm("combat_f1");
    g.audio.setMusicStems({ a: 0.58, b: 0.65, c: 0.0001, tempoMult: 0.98, rampSec: 0.4 });
    g.syncMobileButtons();
    g.syncHUD(true);
    g.syncCrtVisibility();
}

export function beginPrologueCrushProtocol(g) {
    const pr = g.prologue;
    if (!pr || pr.stage === "crush" || pr.stage === "rescue") return;
    pr.stage = "crush";
    pr.calmTimer = 0;
    pr.invasionLit = false; // 1.6 s silent false calm BEFORE the crimson relay snaps!
    pr.crushTimer = 0;
    pr.crushProgress = 0;
    pr.lastSlamStep = -1;
    pr.crushWarnStage = 0;
    g.bullets = [];
    g.pendingSpawns = [];
    g.enemies = [];

    // Hard dry cut of combat music right as the last enemy of wave 2 falls!
    g.audio?.stopSequencer?.();
}

// Slow-Mo 0.25x Emergency Rescue — Option B: Saphyniel ALREADY knew you were descending!
export function triggerPrologueRescue(g, reason = "death") {
    if (!g.prologue || g.prologue.stage === "rescue") return;
    const pr = g.prologue;
    pr.stage = "rescue";
    pr.rescueReason = reason;
    pr.rescueTimer = 0;
    pr.rescueSlowActive = reason === "crush";
    pr.rescueRadioFired = false;
    pr.rescueSnapFired = false;
    pr.rescueBlackAlpha = 0;
    g.isFiringPrimary = false;
    g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;
    g.bullets = [];

    g.audio?.prologueFx?.setInvasionAlarm?.(false);
    g.audio?.stopSequencer?.();

    // Exact same radio open click from Escuadrón 04:17 + soft ethereal whisper echo (matching 00-B!)
    g.audio?.prologueFx?.playRadioOpenSameAsSquad?.();
    g.audio?.prologueFx?.playEchoVoice?.(PROLOGUE_VOICES.rescueSignal, 1.0);
    g.r2d?.addShake?.(reason === "crush" ? 10 : 12);
    g.r2d?.addFlash?.(0.32, "180, 235, 255");
    g.r2d?.spawnRing?.(g.ship.x, g.ship.y, "#9ce6f2", 140);

    // Show audio-only ??? silhouette radio transmission (Option B: zero surprise!)
    pr.rescueRadioFired = true;
    g.ui?.showVN?.(getRescueTransmissionDialogue(), "SOLO AUDIO // EXTRACCIÓN DE EMERGENCIA");

    g.deathSeq = {
        t: 1.32,
        x: g.ship.x,
        y: g.ship.y,
        darkness: reason === "crush" ? 0.68 : 0.84,
        beamPhase: 0.08,
        coreLift: 0,
        teleportStarted: true,
        coreGone: false,
        isRescue: true
    };
    g.ship.dead = true;
}

export function enterPrologueEmptyRefugio(g) {
    if (!g.prologue) return;
    g.audio?.prologueFx?.dispose?.();
    const pr = g.prologue;
    pr.stage = "empty_refugio";
    pr.unarmed = false;
    pr.weaponPicked = true;
    pr.crushProgress = 0;
    pr.rescueBlackAlpha = 0;
    pr.rescueSlowActive = false;
    pr.camerasAwake = false;
    pr.camWakeCount = 0;
    pr.refugioIntroT = 0;
    pr.lastCamSound = -1;
    pr.tvAwake = false;

    g.mode = "PROLOGUE";
    g.arenaMode = "refugio";
    g.arenaW = REFUGIO_W; g.arenaH = REFUGIO_H;
    g.scrollCamera = true;
    g.ship.dead = false;
    g.deathSeq = null;
    g.run = null;
    g.voxelMap = new VoxelMap(REFUGIO_W, REFUGIO_H, 10);
    g.voxelMap.generateRefugioRoom(false, false, false, false);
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
    g.r2d?.spawnParticles?.(0, 95, "#6ee7ff", 16, 120);
    g.audio?.playSfx?.("teleport_recall");
    g.audio?.stopSequencer?.();
    g.audio?.prologueFx?.playRefugioVent?.(true);

    // Rama B: west monitor stays warm & dead until restoration.js!
    g.stations = [
        { id: "prologue_weapon", propKind: "pulse_pickup", icon: "scan", x: 0, y: -18, color: "#9ce6f2", shortLabel: "BALIZA DE CALIBRACIÓN", label: "SINCRONIZAR ENLACE" },
        { id: "saphyniel", propKind: "saphy", tvOff: true, icon: "saphy", x: -720, y: -245, color: "#5c5e6e", shortLabel: "MONITOR OESTE", label: "EXAMINAR" }
    ];

    g.syncMobileButtons();
    g.syncHUD(true);
    g.syncCrtVisibility();
}

export function pickupPrologueWeapon(g) {
    if (!g.prologue || g.prologue.stage !== "empty_refugio") return;
    g.prologue.unarmed = false;
    g.audio?.prologueFx?.playRefugioVent?.(false);
    g.audio?.prologueFx?.playRefugioPianoChord?.();
    g.audio.playSfx("seal");
    g.r2d.addFlash(0.24, "220, 248, 255");
    g.r2d.spawnRing(0, -18, "#9ce6f2", 96);
    g.r2d.spawnParticles(0, -18, "#f4f2ea", 18, 175);
    g.ui.toast("Enlace calibrado · Acceso al Búnker listo al norte");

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

function tickPrologueSkillCooldown(g, dt) {
    const curSk = g.getEquippedSkill?.();
    if (!curSk) {
        g.ship.offCd = 0;
        g.ship.skillReadyPct = 1;
        return;
    }
    if (g.debug?.flags?.instantCd) g.ship.offCd = 0;
    else g.ship.offCd = Math.max(0, (g.ship.offCd || 0) - dt);
    const cdMax = SKILL_COOLDOWNS[curSk] || 1.65;
    g.ship.skillReadyPct = 1 - Math.min(1, g.ship.offCd / Math.max(0.1, cdMax));
    if (g.ship.offCd > 0) g.wasSkillCooling = true;
    else if (g.wasSkillCooling) {
        g.wasSkillCooling = false;
        g.skillReadyTimer = 2.4;
        g.skillReadyBlinkTimer = 0.56;
        g.audio?.playSfx?.("skill_ready");
    }
}

export function updatePrologueTick(g, dt, rawDt, nowSec) {
    const pr = g.prologue;
    if (!pr) return;

    // Stage 4: Slow-Mo 0.25x Rescue -> 2-Frame Cyan-White Snap -> 1.1 s Blackout -> Empty Refugio!
    if (pr.stage === "rescue") {
        pr.rescueTimer += rawDt;
        const voiceDur = pr.rescueReason === "crush" ? 3.55 : 2.65;
        if (g.deathSeq) {
            const slowU = Math.min(1, pr.rescueTimer / Math.max(0.5, voiceDur));
            g.deathSeq.beamPhase = 0.08 + slowU * 0.92;
            g.deathSeq.coreLift = slowU * slowU * (pr.rescueTimer >= voiceDur ? 520 : 120);
            if (pr.rescueTimer < voiceDur && Math.random() < 0.25) {
                g.r2d?.spawnParticles?.(g.deathSeq.x + (Math.random() - 0.5) * 28, g.deathSeq.y - 12, "#9ce6f2", 1, 22);
            }
            if (pr.rescueTimer >= voiceDur && !pr.rescueSnapFired) {
                pr.rescueSnapFired = true;
                pr.rescueSlowActive = false;
                g.deathSeq.coreGone = true;
                g.ui?.closeVN?.(true);
                g.r2d?.addFlash?.(0.85, "220, 248, 255");
                g.audio?.playSfx?.("teleport_recall");
                g.audio?.prologueFx?.playTeleportWhine?.();
            }
        }
        if (pr.rescueSnapFired) {
            pr.rescueBlackAlpha = Math.min(1, (pr.rescueTimer - voiceDur) / 0.14);
        }
        if (pr.rescueTimer >= voiceDur + 1.12) {
            g.deathSeq = null;
            pr.crushProgress = 0;
            pr.rescueBlackAlpha = 0;
            enterPrologueEmptyRefugio(g);
        }
        return;
    }

    // Stage 1: Almacén 00-B (7.5 s merged optical shutter wake-up -> echo -> steam & clank -> descend!)
    if (pr.stage === "vault") {
        if (pr.doorLockedBumpCd > 0) pr.doorLockedBumpCd = Math.max(0, pr.doorLockedBumpCd - rawDt);

        if (!pr.capsuleDone) {
            pr.capsuleT += rawDt;
            const t = pr.capsuleT;
            g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;
            g.ship.angle = Math.PI;
            pr.cam.x = -80;

            // 0.0–1.0 s: lone cyan visor slit on black
            if (t < 1.0) {
                g.ship.x = -80; g.ship.y = -176;
                pr.capsuleOpenFrac = 0;
                pr.shutterAlpha = 1;
                pr.shutterOpenFrac = 0;
                pr.shutterBlur = 5.0;
                pr.echoSubAlpha = 0;
                pr.cam.y = -155; pr.cam.zoom = 1.42;
            }
            // 1.0–2.6 s: optical diaphragm opens w/ double lens focus calibration
            else if (t < 2.6) {
                const u = (t - 1.0) / 1.6;
                const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
                pr.shutterOpenFrac = e;
                pr.shutterAlpha = 1 - Math.max(0, (u - 0.65) / 0.35);
                // Double focus calibration pulse
                pr.shutterBlur = u < 0.4 ? 5 * (1 - u / 0.4) : (u < 0.6 ? Math.sin((u - 0.4) / 0.2 * Math.PI) * 2.8 : 0);
                pr.cam.y = -155; pr.cam.zoom = 1.42 - e * 0.06;
            } else {
                pr.shutterAlpha = 0;
                pr.shutterOpenFrac = 1;
                pr.shutterBlur = 0;
            }

            // 2.0–4.6 s: Ethereal BotW-style echo whisper ("«…Otra vez… despierta.»"), zero name/VN box!
            if (t >= 2.0 && !pr.echoFired) {
                pr.echoFired = true;
                g.audio?.prologueFx?.playEchoVoice?.(PROLOGUE_VOICES.wakeupEcho, 0.96);
            }
            if (t >= 2.0 && t <= 4.65) {
                const eu = (t - 2.0) / 2.65;
                pr.echoSubAlpha = eu < 0.22 ? eu / 0.22 : (eu > 0.68 ? Math.max(0, 1 - (eu - 0.68) / 0.32) : 1);
            } else {
                pr.echoSubAlpha = 0;
            }

            // 4.6–6.4 s: Heavy hydraulic clank + falling cryo steam + glass lid opens
            if (t >= 4.6 && t < 6.4) {
                if (!pr.clampFired) {
                    pr.clampFired = true;
                    g.audio?.prologueFx?.playClampClank?.();
                    g.audio?.prologueFx?.playSteamHiss?.(1.65);
                    g.r2d?.addShake?.(4.5);
                }
                const u = (t - 4.6) / 1.8;
                pr.capsuleOpenFrac = 1 - Math.pow(1 - u, 3);
                if (Math.random() < 0.55) {
                    g.r2d?.spawnParticles?.(-80 + (Math.random() - 0.5) * 62, -148, "#d8f4ff", 2, 48);
                }
                pr.cam.y = -155 + u * 28;
                pr.cam.zoom = 1.36 - u * 0.14;
            }
            // 6.4–7.5 s: Slow descent + pale flickering flashlight click!
            else if (t >= 6.4 && t < 7.5) {
                if (!pr.flashClickFired) {
                    pr.flashClickFired = true;
                    g.audio?.prologueFx?.playFlashlightClick?.();
                }
                const u = (t - 6.4) / 1.1;
                const e = 1 - Math.pow(1 - u, 2.2);
                pr.capsuleOpenFrac = 1;
                g.ship.x = -80;
                g.ship.y = -176 + e * 124;
                pr.cam.y = -127 + e * 66;
                pr.cam.zoom = 1.22 - e * 0.16;
            } else if (t >= 7.5) {
                pr.capsuleDone = true;
                pr.capsuleOpenFrac = 1;
                pr.shutterAlpha = 0;
                pr.echoSubAlpha = 0;
                g.ship.x = -80; g.ship.y = -52;
                pr.cam.zoom = 1.06;
                g.r2d?.spawnRing?.(-80, -52, "#6ee7ff", 68);
                g.audio?.prologueFx?.duckVaultDrone?.(0.044, 0.7);
            }
            return;
        }

        // Electric whisper when passing forced pod #00
        if (!pr.pod00Whispered && Math.hypot(g.ship.x - (-625), g.ship.y - (-128)) < 150) {
            pr.pod00Whispered = true;
            g.audio?.prologueFx?.playPod00Whisper?.();
        }

        // 1B. Door Unlock Camera Pan + Muffled Thud + 0.6 s Half-Open Jam with Sparks!
        if (pr.doorSeqActive) {
            pr.doorSeqT += rawDt;
            g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;
            const t = pr.doorSeqT;
            if (t < 0.85) {
                const u = t / 0.85;
                const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
                pr.cam.zoom += (1.28 - pr.cam.zoom) * Math.min(1, rawDt * 4.2 + e * 0.08);
                const doorMaxCX = Math.max(0, VAULT_W - (1280 / pr.cam.zoom) * 0.5 + 24);
                pr.cam.x += (doorMaxCX - pr.cam.x) * Math.min(1, rawDt * 5.2 + e * 0.12);
                pr.cam.y += (0 - pr.cam.y) * Math.min(1, rawDt * 4.5);
                pr.conduitPowerFrac = Math.max(0, Math.min(1, (t - 0.14) / 0.68));
            } else if (t < 1.55) {
                pr.conduitPowerFrac = 1;
                if (!pr.doorThudFired) {
                    pr.doorThudFired = true;
                    g.audio?.prologueFx?.playDoorThud?.();
                    g.r2d?.addShake?.(6);
                    g.r2d?.spawnParticles?.(VAULT_W - 48, -42, "#cfd6e3", 12, 85);
                }
                const u = (t - 0.92) / 0.63;
                pr.doorOpenFrac = Math.max(0, Math.min(0.50, u * 0.50));
            } else if (t < 2.15) {
                // 0.6 s jammed half-open releasing sparks!
                pr.doorOpenFrac = 0.50;
                if (!pr.doorJamSparksFired) {
                    pr.doorJamSparksFired = true;
                    g.audio?.playSfx?.("door_lock");
                    g.r2d?.addShake?.(3.5);
                }
                if (Math.random() < 0.45) {
                    g.r2d?.spawnParticles?.(VAULT_W - 48, (Math.random() - 0.5) * 32, "#ffe596", 2, 130);
                }
            } else if (t < 2.75) {
                const u = (t - 2.15) / 0.60;
                pr.doorOpenFrac = 0.50 + 0.50 * (1 - Math.pow(1 - u, 3));
                if (u < 0.12) g.audio?.playSfx?.("door_open");
            } else if (t < 3.45) {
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
            }
            return;
        }

        // Smooth camera follow + Dash/skill cooldown visualizer after waking up in Almacén 00-B
        tickPrologueSkillCooldown(g, dt);
        const maxCX = Math.max(0, VAULT_W - (1280 / 1.06) * 0.5 + 32);
        const targetCX = Math.max(-maxCX, Math.min(maxCX, g.ship.x));
        const targetCY = Math.max(-44, Math.min(44, g.ship.y * 0.35));
        const blend = 1 - Math.exp(-7.5 * rawDt);
        pr.cam.x += (targetCX - pr.cam.x) * blend;
        pr.cam.y += (targetCY - pr.cam.y) * blend;
        pr.cam.zoom = 1.06;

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
                g.audio?.prologueFx?.stopVaultAmbience?.();
                g.runStageTransition(
                    { kicker: "SECTOR 1-1 // PRÓLOGO", code: "1-1", name: "APERTURA DE PEONES", variant: "" },
                    () => enterPrologueDescent(g)
                );
            } else if (pr.doorLockedBumpCd <= 0) {
                pr.doorLockedBumpCd = 1.4;
                g.audio?.playSfx?.("door_lock");
                g.ui?.toast?.("Compuerta sellada · Recoge el módulo en Cuna M-01");
            }
        }
        return;
    }

    // Stage 5: Quiet Empty Refugio (5.5 s breathing -> 4 corner cameras wake clockwise!)
    if (pr.stage === "empty_refugio") {
        pr.refugioIntroT += rawDt;
        const it = pr.refugioIntroT;
        if (it >= 1.2 && it < 4.6) {
            const nextCount = Math.min(4, 1 + Math.floor((it - 1.2) / 0.82));
            if (nextCount > pr.camWakeCount) {
                pr.camWakeCount = nextCount;
                pr.camerasAwake = true;
                const pans = [-0.7, 0.7, 0.7, -0.7];
                g.audio?.prologueFx?.playCameraServoPan?.(pans[nextCount - 1] ?? 0);
            }
        } else if (it >= 4.6) {
            pr.camWakeCount = 4;
            pr.camerasAwake = true;
        }

        let best = null;
        let bestD = Infinity;
        for (const st of g.stations) {
            const d = Math.hypot(st.x - g.ship.x, st.y - g.ship.y);
            if (d < 120 && d < bestD) { best = st; bestD = d; }
        }
        g.nearestStation = best;
        if (best?.id === "prologue_weapon" && bestD < 42 && it >= 1.0) {
            pickupPrologueWeapon(g);
        }
        return;
    }

    // Stage 2: Armed Sector 1-1 Combat (2 Waves with Pulso + Dash!)
    if (pr.stage === "descent") {
        g.ship.iFrames = Math.max(0, g.ship.iFrames - dt);
        if (g.ship.dashPhaseTimer > 0) g.ship.dashPhaseTimer = Math.max(0, g.ship.dashPhaseTimer - dt);
        tickPrologueSkillCooldown(g, dt);

        pr.surviveTimer += dt;
        updatePrimaryWeaponInput(g, dt);

        for (let i = g.pendingSpawns.length - 1; i >= 0; i--) {
            const sp = g.pendingSpawns[i];
            sp.timer -= dt;
            if (sp.timer <= 0) {
                addEnemy(g, sp.kind, sp.x, sp.y, sp.hp, null);
                g.r2d?.spawnRing?.(sp.x, sp.y, "#b80d2d", 46);
                g.r2d?.spawnParticles?.(sp.x, sp.y, "#ff2644", 8, 130);
                g.audio?.beep?.(290, 0.05, "square", 0.022);
                g.pendingSpawns.splice(i, 1);
            }
        }

        updateEnemies(g, dt, nowSec);
        updateBullets(g, dt);

        for (let i = g.enemies.length - 1; i >= 0; i--) {
            const e = g.enemies[i];
            if (!e) continue;
            if (e.hp <= 0) {
                g.r2d?.spawnRing?.(e.x, e.y, "#ff2644", 52);
                g.r2d?.spawnParticles?.(e.x, e.y, "#ff2644", 14, 185);
                g.r2d?.spawnParticles?.(e.x, e.y, "#f4f3ec", 6, 145);
                g.r2d?.addShake?.(4);
                g.hitStop = Math.max(g.hitStop || 0, 0.022);
                g.audio?.playSfx?.("enemy_kill");
                g.enemies.splice(i, 1);
            }
        }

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

    // Stage 3: 1.6 s False Calm -> Relay Snap -> Crimson #b80d2d/#ff2644 Stepped Hydraulic Walls!
    if (pr.stage === "crush") {
        tickPrologueSkillCooldown(g, dt);
        if (!pr.invasionLit) {
            pr.calmTimer += rawDt;
            if (Math.random() < 0.14) {
                g.r2d?.spawnParticles?.((Math.random() - 0.5) * g.arenaW * 1.4, (Math.random() - 0.5) * g.arenaH * 1.2, "#e8e4da", 1, 18);
            }
            if (pr.calmTimer >= 1.6) {
                pr.invasionLit = true;
                pr.crushWarnStage = 1;
                g.audio?.prologueFx?.playRelaySnap?.();
                g.audio?.prologueFx?.setInvasionAlarm?.(true);
                g.r2d?.addShake?.(11);
                g.r2d?.addChroma?.(7);
                g.r2d?.addFlash?.(0.38, "184, 13, 45");
            }
            return;
        }

        pr.crushTimer += rawDt;
        const totalSlams = 8;
        const stepDur = 0.72; // 0.27 s heavy slam move + 0.45 s hydraulic brake hold!
        const slamIdx = Math.floor(pr.crushTimer / stepDur);
        const stepT = pr.crushTimer % stepDur;
        const moveFrac = Math.min(1, stepT / 0.27);
        const stepProgress = (slamIdx + Math.pow(moveFrac, 0.72)) / totalSlams;
        pr.crushProgress = Math.min(0.84, stepProgress * 0.84);

        if (slamIdx !== pr.lastSlamStep && slamIdx < totalSlams) {
            pr.lastSlamStep = slamIdx;
            const k = slamIdx / totalSlams;
            g.audio?.prologueFx?.playHydraulicSlam?.(k);
            g.r2d?.addShake?.(4.5 + k * 8.5);
            g.r2d?.spawnParticles?.(-g.arenaW + pr.crushProgress * (g.arenaW - 44) + 6, (Math.random() - 0.5) * g.arenaH, "#ffe596", 6, 150);
            g.r2d?.spawnParticles?.(g.arenaW - pr.crushProgress * (g.arenaW - 44) - 6, (Math.random() - 0.5) * g.arenaH, "#ff2644", 6, 150);
        }

        // Physically clamp player inward as walls slam shut!
        const pad = 22;
        const wallX = pr.crushProgress * (g.arenaW - 44);
        const wallY = pr.crushProgress * (g.arenaH - 44) * 0.85;
        const limX = Math.max(24, g.arenaW - wallX - pad);
        const limY = Math.max(20, g.arenaH - wallY - pad);
        if (g.ship.x < -limX) g.ship.x = -limX;
        if (g.ship.x > limX) g.ship.x = limX;
        if (g.ship.y < -limY) g.ship.y = -limY;
        if (g.ship.y > limY) g.ship.y = limY;

        if (pr.crushTimer >= totalSlams * stepDur - 0.35) {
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
    triggerHaptic("hit", g.save?.settings);
    g.ship.hitFlash = 0.2;
    g.r2d.addShake(10);
    g.r2d.addFlash(0.24, "255, 62, 74");
    g.audio.playSfx("hit");
    g.syncHUD(false);
    if (g.run.hp <= 0) {
        g.run.hp = 0;
        triggerPrologueRescue(g, "death");
    }
}
