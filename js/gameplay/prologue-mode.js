// Extended Playable Prologue Mode (Silent Awakening -> Unarmed 1-1 -> Silent Rescue -> Quiet Empty Refugio)
// Saphyniel does NOT speak during the prologue and stays hidden (cameras OFF, TV OFF) until Attempt 2-3!

import { VoxelMap } from "../engine/voxel-map.js";
import { persistSave, markPrologueCompletedGlobally } from "../core/save.js";
import { REFUGIO_W, REFUGIO_H } from "./hub-zones.js";
import { addEnemy } from "./combat.js";
import { updateEnemies } from "./enemies-ai.js";

const SMALL_W = 575, SMALL_H = 315;

export function startPlayablePrologue(g) {
    g.prologue = {
        stage: "vault",
        unarmed: true,
        surviveTimer: 0,
        encircleDone: false,
        camerasAwake: false,
        tvAwake: false,
        weaponPicked: false,
        rescueTimer: 0
    };
    enterPrologueVault(g);
}

export function enterPrologueVault(g) {
    g.mode = "PROLOGUE";
    g.arenaMode = "vault";
    g.arenaW = SMALL_W; g.arenaH = SMALL_H;
    g.scrollCamera = false;
    g.cam.x = 0; g.cam.y = 0;
    g.ship.dead = false;
    g.deathSeq = null;
    g.voxelMap = new VoxelMap(SMALL_W, SMALL_H, 10);
    g.voxelMap.generateOpenRoom(false, "bunker");
    g.clearRoomObjects();

    g.ship.x = 0; g.ship.y = 200;
    g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;
    g.ship.angle = 0;
    g.doorGraceTimer = 0.7;

    // Wake up completely alone in silence among identical dusty 9S hulls — NO dialogue!
    g.stations = [
        { id: "vault_exit", propKind: "stairs", icon: "portal", x: 0, y: -258, color: "#9ce6f2", shortLabel: "ACCESO // 1-1", label: "SALIR DE LA BÓVEDA" },
        { id: "vault_shell_1", propKind: "dormant_chassis", broken: false, icon: "scan", x: -340, y: 120, color: "#8c92a4", shortLabel: "CHASIS #047", label: "INACTIVO · POLVO LUNAR" },
        { id: "vault_shell_2", propKind: "dormant_chassis", broken: true,  icon: "scan", x: -340, y: -35, color: "#8c92a4", shortLabel: "CHASIS #112", label: "FRACTURADO · SIN REGISTRO" },
        { id: "vault_shell_3", propKind: "dormant_chassis", broken: true,  icon: "scan", x: -340, y: -175, color: "#8c92a4", shortLabel: "CHASIS #289", label: "SIN NÚCLEO" },
        { id: "vault_shell_4", propKind: "dormant_chassis", broken: false, icon: "scan", x: 340, y: 120, color: "#8c92a4", shortLabel: "CHASIS #304", label: "MISMO MODELO · EN ESPERA" },
        { id: "vault_shell_5", propKind: "dormant_chassis", broken: true,  icon: "scan", x: 340, y: -35, color: "#8c92a4", shortLabel: "CHASIS #391", label: "DESTRUIDO" },
        { id: "vault_shell_6", propKind: "dormant_chassis", broken: false, icon: "scan", x: 340, y: -175, color: "#8c92a4", shortLabel: "CHASIS #417", label: "INACTIVO" }
    ];

    // Pure cold silence + lone mechanical wake-up beep
    g.audio.stopSequencer();
    g.audio.stopUniqueBgm(0.2);
    g.audio.beep(420, 0.08, "sine", 0.03);

    document.getElementById("hud-layer")?.classList.remove("hidden");
    document.getElementById("boss-bar-wrap")?.classList.add("hidden");
    g.syncMobileButtons();
    g.syncHUD(true);
    g.syncCrtVisibility();
}

export function enterPrologueDescent(g) {
    if (!g.prologue) return;
    g.prologue.stage = "descent";
    g.prologue.unarmed = true;
    g.prologue.surviveTimer = 0;
    g.prologue.encircleDone = false;

    g.mode = "PROLOGUE";
    g.arenaMode = "chess";
    g.arenaW = SMALL_W; g.arenaH = SMALL_H;
    g.scrollCamera = false;
    g.cam.x = 0; g.cam.y = 0;
    g.voxelMap = new VoxelMap(SMALL_W, SMALL_H, 10);
    g.voxelMap.generateOpenRoom(false, "chess");
    g.clearRoomObjects();

    g.run = { hp: 2, maxHp: 2, tookDamage: false, gold: 0, moveSpeed: 315, damageMult: 1, fireRateMult: 1, offCdMult: 1, defCdMult: 1, railDmgMult: 1, shieldDurBonus: 0, boons: [] };
    g.ship.x = 0; g.ship.y = 210;
    g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;
    g.ship.angle = 0; g.ship.iFrames = 0.8;

    // Room 1-1 chess units wake up & attack the unarmed ship — still zero Saphy dialogue!
    addEnemy(g, "chess_pawn", -220, -140, 15, null);
    addEnemy(g, "chess_pawn", 220, -140, 15, null);
    addEnemy(g, "chess_bishop", -140, -210, 18, null);
    addEnemy(g, "chess_rook", 140, -210, 24, null);

    g.audio.playBgm("combat_f1");
    g.audio.setMusicStems({ a: 0.85, b: 1.0, c: 0.0001, tempoMult: 1.05, rampSec: 0.3 });
    g.syncMobileButtons();
    g.syncHUD(true);
    g.syncCrtVisibility();
}

// Silent Emergency Teleportation — Saphy detects you upon death and extracts you WITHOUT saying a single word!
export function triggerPrologueRescue(g) {
    if (!g.prologue || g.prologue.stage === "rescue") return;
    g.prologue.stage = "rescue";
    g.prologue.rescueTimer = 0;
    g.isFiringPrimary = false;
    g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;
    g.bullets = [];

    g.r2d.addShake(12);
    g.r2d.addChroma(9);
    g.r2d.addFlash(0.45, "180, 235, 255");
    g.audio.playSfx("tvglitch");
    g.audio.playSfx("teleport_recall");
    g.audio.stopSequencer();
    g.r2d.spawnRing(g.ship.x, g.ship.y, "#9ce6f2", 115);

    g.deathSeq = {
        t: 1.32,
        x: g.ship.x,
        y: g.ship.y,
        darkness: 0.86,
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
    g.prologue.unarmed = true;
    g.prologue.camerasAwake = false;
    g.prologue.tvAwake = false;
    g.prologue.weaponPicked = false;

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

    // Play Reconstruction Beam as the ship materializes on the Refugio pad!
    g.reconstructSeq = { t: 0, x: g.ship.x, y: g.ship.y, snapped: false };
    g.audio.playSfx("teleport_recall");

    // Quiet, empty Refugio: cameras OFF, Giant TV OFF in Monitoring Wing, Pulse Module resting right ahead on center rug!
    g.stations = [
        { id: "prologue_weapon", propKind: "pulse_pickup", icon: "railgun", x: 0, y: -18, color: "#f4f2ea", shortLabel: "MÓDULO DE PULSO CALIBRADO", label: "ACÉRCATE O HAZ CLIC PARA EQUIPAR" },
        { id: "saphyniel", propKind: "saphy", tvOff: true, icon: "saphy", x: -720, y: -245, color: "#5c5e6e", shortLabel: "MONITOR APAGADO", label: "SIN SEÑAL" }
    ];

    g.audio.playBgm("refugio");
    g.audio.setMusicStems({ a: 0.65, b: 0.0001, c: 0.0001, tempoMult: 0.9, rampSec: 0.6 });
    g.syncMobileButtons();
    g.syncHUD(true);
    g.syncCrtVisibility();
}

// Picking up the Pulse Module completes the prologue quietly — cameras & TV STAY OFF until Attempt 2-3!
export function pickupPrologueWeapon(g) {
    if (!g.prologue || g.prologue.weaponPicked) return;
    g.prologue.weaponPicked = true;
    g.prologue.unarmed = false;

    g.audio.playSfx("seal");
    g.r2d.addFlash(0.28, "244, 242, 234");
    g.r2d.spawnRing(0, -18, "#f4f2ea", 96);
    g.r2d.spawnParticles(0, -18, "#f4f2ea", 18, 175);
    g.ui.toast("Módulo de Pulso equipado");

    g.save.prologueDone = true;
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

    // Stage 3: Silent Rescue Teleportation Beam -> Empty Refugio!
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
                g.runStageTransition(
                    { kicker: "SECTOR 00", code: "REFUGIO", name: "BASE LUNAR EN SILENCIO", variant: "is-pasillo" },
                    () => enterPrologueEmptyRefugio(g)
                );
            }
        }
        return;
    }

    // Stage 1: Silent Chassis Vault -> walk north into 1-1
    if (pr.stage === "vault") {
        g.nearestStation = null;
        let bestD = Infinity;
        for (const st of g.stations) {
            const d = Math.hypot(st.x - g.ship.x, st.y - g.ship.y);
            if (d < 105 && d < bestD) { bestD = d; g.nearestStation = st; }
        }
        if (g.doorGraceTimer <= 0 && g.nearestStation?.id === "vault_exit" && bestD < 48) {
            g.runStageTransition(
                { kicker: "PISO 1 // EL TABLERO", code: "1-1", name: "APERTURA DE PEONES", variant: "" },
                () => enterPrologueDescent(g)
            );
        }
        return;
    }

    // Stage 4: Quiet Empty Refugio -> pick up Pulse Module on center rug
    if (pr.stage === "empty_refugio") {
        if (!pr.weaponPicked) {
            const wp = g.stations.find((s) => s.id === "prologue_weapon");
            g.nearestStation = wp && Math.hypot(wp.x - g.ship.x, wp.y - g.ship.y) < 120 ? wp : null;
            if (wp && Math.hypot(wp.x - g.ship.x, wp.y - g.ship.y) < 42) {
                pickupPrologueWeapon(g);
            }
        }
        return;
    }

    // Stage 2: Unarmed 1-1 -> dodge until fatal hit -> silent rescue teleport!
    if (pr.stage === "descent") {
        g.ship.iFrames = Math.max(0, g.ship.iFrames - dt);
        pr.surviveTimer += dt;
        if (pr.surviveTimer > 10.0 && !pr.encircleDone) {
            pr.encircleDone = true;
            for (let k = 0; k < 10; k++) {
                const a = (Math.PI * 2 * k) / 10;
                g.spawnEnemyBullet(g.ship.x + Math.cos(a) * 190, g.ship.y + Math.sin(a) * 190, -Math.cos(a) * 240, -Math.sin(a) * 240, true, 2);
            }
        }
        updateEnemies(g, dt, nowSec);

        for (let i = g.bullets.length - 1; i >= 0; i--) {
            const b = g.bullets[i];
            b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
            let dead = b.life <= 0 || Math.abs(b.x) > g.arenaW + 20 || Math.abs(b.y) > g.arenaH + 20;
            if (!dead && !b.friendly && Math.hypot(g.ship.x - b.x, g.ship.y - b.y) < 12 + b.radius) {
                dead = true;
                damagePrologueShip(g, b.dmg || 1);
            }
            if (dead) g.bullets.splice(i, 1);
        }
        for (const e of g.enemies) {
            if (Math.hypot(e.x - g.ship.x, e.y - g.ship.y) < e.radius + 11) {
                damagePrologueShip(g, 1);
            }
        }
    }
}

export function damagePrologueShip(g, dmg = 1) {
    if (!g.prologue || g.prologue.stage !== "descent" || g.ship.iFrames > 0) return;
    g.run.hp -= Math.max(1, dmg);
    g.ship.iFrames = 0.75;
    g.ship.hitFlash = 0.2;
    g.r2d.addShake(10);
    g.r2d.addFlash(0.24, "255, 52, 68");
    g.audio.playSfx("boom");
    g.syncHUD(false);
    if (g.run.hp <= 0) {
        triggerPrologueRescue(g);
    }
}
