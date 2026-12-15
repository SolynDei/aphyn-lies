// Hub Zones Module: Unified Seamless Lunar Base Refugio (Central Hall + Monitoring + Lounge + Greenhouse + Hades II Armory),
// Flower-Only Door Unlocks, Descriptive Curiosities, Pasillos, Saphyniel Hub & UNIDAD-M3R Shop!

import { VoxelMap } from "../engine/voxel-map.js";
import { persistSave, addInstability } from "../core/save.js";
import { maybeDropZoneSkillPart, startMonolithChallenge } from "./combat.js";
import { MAX_LEVELS_PER_ZONE } from "./dungeon-gen.js";
import {
    WEAPONS_REGISTRY, SKILLS_REGISTRY, GIFT_CATALOG, PERMANENT_UPGRADES,
    BOONS_CATALOG, buildPasilloShopStock
} from "../data/catalog.js";
import { iconHtml } from "../ui/icons.js";
import { openUpgradesMatrix } from "../ui/upgrades-menu.js";
import { getRoomCardInfo } from "../ui/menus.js";
import { getIntroDialogue } from "../dialogue/prologue.js";
import {
    getEscotillaUnpoweredCuriosity, getSaphyPowerWakeupDialogue,
    getMonitoringBriefingDialogue, getCableInstalledDialogue,
    getTvRepairedDialogue, getMicInstalledDialogue, getLocatorGrantedDialogue
} from "../dialogue/story/restoration.js";
import {
    getRefugioHubGreeting, resolveRefugioDialogue, getRefugioNotification, getFirstInvernaderoDialogue
} from "../dialogue/refugio.js";
import { getGiftReactionScene } from "../dialogue/reactions/gifts.js";
import { REFUGIO_CURIOSITIES } from "../dialogue/messages/curiosities.js";
import { getCorridorDialogue, getFirstPasilloDialogue } from "../dialogue/corridors.js";
import { getFirstShopMeetingLines, getShopIntroLines, getShopReturnLines, getShopBrokeLines, getShopPurchaseLines } from "../dialogue/shop.js";

export const REFUGIO_W = 1080;
export const REFUGIO_H = 620;
const PASILLO_W = 350, PASILLO_H = 255;
const GREENHOUSE_FLOWER_COST = 4;
const ARMORY_FLOWER_COST = 6;

export function enterRefugio(g, triggerDialogue = false, withReconstruct = false) {
    g.mode = "REFUGIO";
    g.arenaMode = "refugio";
    g.clearActiveRun();
    g.run = null;
    g.dungeon = null;
    g.ship.dead = false;
    g.deathSeq = null;
    g.arenaW = REFUGIO_W; g.arenaH = REFUGIO_H;
    g.scrollCamera = true;
    g.refugioZone = "central";

    g.voxelMap = new VoxelMap(REFUGIO_W, REFUGIO_H, 10);
    g.voxelMap.generateRefugioRoom(Boolean(g.save.unlockedGreenhouse), Boolean(g.save.unlockedWing), Boolean(g.save.unlockedLounge));
    g.clearRoomObjects();
    g.audio.playBgm("refugio");
    g.pasilloState = null;

    g.ship.x = 0; g.ship.y = 95; g.ship.angle = 0;
    g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;
    g.ship.shieldTimer = 0;
    g.ship.offCd = 0; g.ship.defCd = 0;
    g.cam.x = g.ship.x; g.cam.y = g.ship.y;
    g.doorGraceTimer = 0.65;

    // Trigger dramatic Ship Reconstruction Animation when reviving in the Refugio!
    if (withReconstruct) {
        g.reconstructSeq = { t: 0, x: g.ship.x, y: g.ship.y, snapped: false };
        g.audio.playSfx("teleport_recall");
        g.r2d.spawnRing(g.ship.x, g.ship.y, "#9ce6f2", 92);
    } else {
        g.reconstructSeq = null;
    }

    const shouldWakeSaphyNow = triggerDialogue && !g.save.metIntro && (g.save.attempts || 0) >= 2;
    if (!g.save.refugioRoomsSeen) g.save.refugioRoomsSeen = { central: true, monitoring: false, lounge: false, greenhouse: false, armory: false };
    g.save.refugioRoomsSeen.central = true;
    g.camPanTarget = null;
    g.camPanHighlightMonitoring = false;
    g.powerFlickerAlpha = 0;

    rebuildRefugioStations(g, Boolean(g.save.metIntro));

    document.getElementById("boss-bar-wrap").classList.add("hidden");
    g.syncMobileButtons();
    g.syncHUD(true);
    g.syncCrtVisibility();

    const startDialogue = () => {
        if (shouldWakeSaphyNow) {
            startSaphyPowerWakeupCinematic(g);
        } else if (triggerDialogue && g.save.metIntro && g.save.refugioQuest?.locatorGiven) {
            const autoEv = resolveRefugioDialogue(g.save, false, (pts) => g.notifyInstability(pts));
            if (autoEv?.lines?.length) {
                g.ui.showVN(autoEv.lines, autoEv.meta || `REFUGIO // INTENTO #${Math.max(1, g.save.attempts)}`, () => refreshRefugioNotif(g));
            }
        }
    };

    if (withReconstruct) setTimeout(startDialogue, 1120);
    else startDialogue();
}

// Cinematic Power-Up Event: Power flickers on gradually -> Audio-only Saphy calls -> Camera pans to Monitoring & back!
export function startSaphyPowerWakeupCinematic(g) {
    g.save.metIntro = true;
    g.save.prologueDone = true;
    g.save.refugioPower = Math.max(1, g.save.refugioPower || 0);
    persistSave(g.save);

    // Gradual electrical power-on flicker sequence!
    g.audio.playSfx("tvglitch");
    g.r2d.addChroma(7);
    const flickerSteps = [
        [0, 0.85], [130, 0.25], [240, 0.72], [380, 0.18], [520, 0.45], [660, 0]
    ];
    flickerSteps.forEach(([ms, alpha]) => {
        setTimeout(() => {
            g.powerFlickerAlpha = alpha;
            if (ms === 240) g.audio.playSfx("seal");
            if (ms === 660) {
                g.r2d.addFlash(0.22, "210, 240, 255");
                rebuildRefugioStations(g, true);
            }
        }, ms);
    });

    setTimeout(() => {
        const panToMonitoring = () => {
            g.camPanHighlightMonitoring = true;
            g.camPanTarget = { x: -650, y: -120 };
        };
        const panBack = () => {
            g.camPanTarget = null;
            setTimeout(() => { g.camPanHighlightMonitoring = false; }, 450);
        };
        g.ui.showVN(
            getSaphyPowerWakeupDialogue(panToMonitoring, panBack),
            "SEÑAL ENTRANTE // SOLO AUDIO",
            () => {
                g.camPanTarget = null;
                g.camPanHighlightMonitoring = false;
                rebuildRefugioStations(g, true);
            },
            { audioOnly: true }
        );
    }, 760);
}

export function rebuildRefugioStations(g, forceSaphyAwake = null) {
    const saphyAwake = forceSaphyAwake !== null ? forceSaphyAwake : Boolean(g.save.metIntro);
    const q = g.save.refugioQuest || {};
    const hasVideo = Boolean(q.tvRepaired);
    const fullyRestored = Boolean(q.locatorGiven);
    const hasReadyInstall = Boolean(
        (q.cableFound && !q.cableInstalled) ||
        ((q.ledParts || 0) >= 3 && !q.tvRepaired) ||
        (q.micFound && !q.micInstalled)
    );
    const notif = (saphyAwake && fullyRestored) ? getRefugioNotification(g.save) : null;
    const list = [];

    // 1. SALÓN CENTRAL — Stairs North
    list.push({
        id: "portal", propKind: "stairs", icon: "portal", x: 0, y: -515,
        color: "#f4f2ea", shortLabel: "ESCALERAS AL BÚNKER", label: "DESCENDER A ZONA 1 · NIVEL 1"
    });

    // 2. ÁREA DE MONITOREO (Oeste) — Saphyniel Giant Monitor + Flower Chute
    if (!saphyAwake) {
        list.push({
            id: "saphyniel", propKind: "saphy", tvOff: true, tvAudioOnly: false, icon: "saphy", x: -720, y: -245,
            color: "#5c5e6e", hasNewMessage: false, newMessageChannel: 0,
            shortLabel: "MONITOR APAGADO", label: "SIN ENERGÍA"
        });
    } else if (!fullyRestored) {
        list.push({
            id: "saphyniel", propKind: "saphy", tvOff: false, tvAudioOnly: !hasVideo, icon: "saphy", x: -720, y: -245,
            color: hasReadyInstall ? "#e5c158" : "#9ce6f2",
            hasNewMessage: true, newMessageChannel: hasReadyInstall ? 1 : 3,
            shortLabel: hasReadyInstall ? "CONSOLA · INSTALAR COMPONENTE" : (hasVideo ? "MONITOR · SAPHYNIEL (REPARANDO)" : "CONSOLA · SOLO AUDIO"),
            label: hasReadyInstall ? "CLIC PARA INSTALAR PIEZA ENCONTRADA" : "ESCUCHAR INSTRUCCIONES DE RESTAURACIÓN"
        });
    } else {
        list.push({
            id: "saphyniel", propKind: "saphy", tvOff: false, tvAudioOnly: false, icon: "saphy", x: -720, y: -245,
            color: notif ? (notif.channel === 1 ? "#e5c158" : "#9ce6f2") : "#dcd6c2",
            hasNewMessage: Boolean(notif), newMessageChannel: notif?.channel || 0,
            shortLabel: notif ? `PANTALLA · ${notif.badge}` : "PANTALLA · SAPHYNIEL",
            label: notif ? "TRANSMISIÓN PRIORITARIA PENDIENTE" : "TRANSMISIÓN · OBSEQUIOS · SOBORNO"
        });
    }

    // Escotilla de Flores: purely a descriptive curiosity until Saphy wakes up and powers it!
    list.push(saphyAwake
        ? {
            id: "flowers", propKind: "flower_chute", icon: "flower", x: -985, y: -70,
            color: "#9ce6f2", shortLabel: "ESCOTILLA DE FLORES",
            label: "MEJORAS Y DESBLOQUEO DE PUERTAS CON FLORES"
        }
        : {
            id: "flowers", propKind: "flower_chute", icon: "scan", x: -985, y: -70,
            color: "#7a7e8f", shortLabel: "RENDIJA METÁLICA",
            label: "EXAMINAR COMPUERTA SIN ENERGÍA"
        });

    // 3. SEALED CORRIDOR GATES (Hide prices completely before Saphy wakes up!)
    if (!g.save.unlockedGreenhouse) {
        list.push({
            id: "gate_greenhouse", propKind: "sealed_gate", icon: "lock", x: 382, y: -170,
            color: saphyAwake ? "#9ce6f2" : "#6c7080",
            shortLabel: saphyAwake ? "COMPUERTA SELLADA · INVERNADERO" : "COMPUERTA SELLADA",
            label: saphyAwake ? `DESBLOQUEAR CON ${GREENHOUSE_FLOWER_COST} FLORES EN LA ESCOTILLA` : "SIN ENERGÍA · ACCESO BLOQUEADO"
        });
    }
    if (!g.save.unlockedWing) {
        list.push({
            id: "gate_armory", propKind: "sealed_gate", icon: "lock", x: 382, y: 170,
            color: saphyAwake ? "#e5c158" : "#6c7080",
            shortLabel: saphyAwake ? "COMPUERTA SELLADA · ARMERÍA" : "COMPUERTA SELLADA",
            label: saphyAwake ? `DESBLOQUEAR CON ${ARMORY_FLOWER_COST} FLORES EN LA ESCOTILLA` : "SIN ENERGÍA · ACCESO BLOQUEADO"
        });
    }
    if (!g.save.unlockedLounge) {
        list.push({
            id: "gate_lounge", propKind: "sealed_gate", horizontal: true, icon: "lock", x: 0, y: 278,
            color: saphyAwake ? "#e5c158" : "#6c7080",
            shortLabel: saphyAwake ? "COMPUERTA · ZONA DE DESCANSO" : "COMPUERTA SELLADA",
            label: saphyAwake ? "CIERRE MAGNÉTICO · HABLA CON LA CONSOLA DEL OESTE" : "SIN ENERGÍA · ACCESO BLOQUEADO"
        });
    }

    // 3B. RESTORATION QUEST PICKUP: Microphone in the South Resting Lounge!
    if (saphyAwake && !q.micFound && !q.micInstalled) {
        list.push({
            id: "quest_mic", propKind: "quest_mic", icon: "scan", x: 145, y: 505,
            color: "#e5c158", shortLabel: "MICRÓFONO DE ENLACE",
            label: "RECOGER Y LLEVAR A LA CONSOLA DE MONITOREO"
        });
    }

    // 4. INVERNADERO LUNAR (Noreste) — 6 Planters directly inside the unified base!
    const planterCoords = [
        [555, -390], [725, -390], [895, -390],
        [555, -195], [725, -195], [895, -195]
    ];
    const garden = g.save.garden || [];
    planterCoords.forEach(([px, py], idx) => {
        const p = garden[idx] || { stage: 0, watered: false };
        let sub = `VACÍA · SEMILLAS: ${g.save.seeds || 0}`, col = "#dcd6c2";
        if (p.stage === 1) sub = p.watered ? "SEMILLA REGADA (CRECE AL BAJAR)" : "SEMILLA PLANTADA · REGAR";
        else if (p.stage === 2) { sub = p.watered ? "BROTE REGADO (CASI LISTO)" : "BROTE LUNAR · REGAR"; col = "#98dbab"; }
        else if (p.stage >= 3) { sub = "FLOR LUNAR MADURA · COSECHAR"; col = "#9ce6f2"; }
        list.push({
            id: `inv_plot_${idx}`, plotIdx: idx, propKind: "planter",
            stage: p.stage, watered: p.watered, icon: "flower", x: px, y: py,
            color: col, shortLabel: `MACETA #${idx + 1}`, label: sub
        });
    });

    // 5. ARMERÍA (Sureste) — HADES II-STYLE PHYSICAL WEAPON & SKILL PEDESTALS!
    const unlockedWeps = g.save.unlockedWeapons || ["pulse"];
    const curWep = g.save.equippedWeapon || "pulse";
    const wepLayout = [
        ["pulse", 515, 185],
        ["shotgun", 620, 185],
        ["lance", 725, 185],
        ["katana", 830, 185],
        ["pod", 935, 185]
    ];
    wepLayout.forEach(([wId, wx, wy]) => {
        const w = WEAPONS_REGISTRY[wId];
        if (!w) return;
        const owned = w.unlockedByDefault || unlockedWeps.includes(wId);
        const eq = curWep === wId;
        list.push({
            id: `ped_wep_${wId}`, weaponId: wId, propKind: "armory_weapon",
            unlocked: owned, equipped: eq, icon: "railgun", x: wx, y: wy,
            color: eq ? "#e5c158" : (owned ? "#9ce6f2" : "#8b8d9e"),
            shortLabel: `${w.name.toUpperCase()}${eq ? " [EQUIPADA]" : ""}`,
            label: eq ? w.desc : (owned ? `CLIC PARA EQUIPAR · ${w.desc}` : `BLOQUEADA · DESBLOQUEAR CON ${w.flowerCost} FLORES`)
        });
    });

    const curSk = g.getEquippedSkill();
    const unlockedSkills = Array.isArray(g.save.unlockedSkills) ? g.save.unlockedSkills : [];
    const partsMap = g.save.skillParts || {};
    const skLayout = [
        ["railgun", 495, 395],
        ["shield", 585, 395],
        ["flare", 675, 395],
        ["greatsword", 765, 395],
        ["emp", 855, 395],
        ["chrono", 945, 395]
    ];
    skLayout.forEach(([sId, sx, sy]) => {
        const sk = SKILLS_REGISTRY[sId];
        if (!sk) return;
        const owned = unlockedSkills.includes(sId);
        const eq = owned && curSk === sId;
        const curParts = sk.partKey ? (partsMap[sk.partKey] || 0) : 0;
        const canAssemble = !owned && sk.unlockMode === "parts" && curParts >= (sk.partsReq || 3);

        let subLbl = "";
        if (eq) subLbl = sk.desc;
        else if (owned) subLbl = `CLIC PARA EQUIPAR (CLIC DER · ${sk.cooldown}s)`;
        else if (canAssemble) subLbl = `¡LISTO PARA ENSAMBLAR! (${curParts}/${sk.partsReq} ${sk.partName.toUpperCase()})`;
        else if (sk.unlockMode === "parts") {
            const zTxt = sk.zoneExclusive > 1 ? ` · EXCLUSIVO ZONA ${sk.zoneExclusive}` : " · ZONA 1";
            subLbl = `PIEZAS: ${curParts}/${sk.partsReq} ${sk.partName.toUpperCase()}${zTxt}`;
        } else {
            subLbl = sk.unlockHint || "SE DESBLOQUEA AVANZANDO EN ZONA 1";
        }

        list.push({
            id: `ped_sk_${sId}`, skillId: sId, propKind: "armory_skill",
            unlocked: owned, canAssemble, equipped: eq, icon: owned ? sk.icon : "lock", x: sx, y: sy,
            color: eq ? "#e5c158" : (canAssemble ? "#6ee7ff" : (owned ? "#dcd6c2" : "#6c7082")),
            shortLabel: `MÓDULO ${sk.shortName}${eq ? " [ACTIVO]" : (canAssemble ? " [ENSAMBLAR]" : (!owned ? " [BLOQUEADO]" : ""))}`,
            label: subLbl
        });
    });

    // 6. DESCRIPTIVE 3RD-PERSON ENVIRONMENTAL CURIOSITIES (all across the base!)
    Object.values(REFUGIO_CURIOSITIES).forEach((cur) => {
        list.push({
            id: cur.id, curiosityId: cur.id, propKind: "curiosity", curiosityKind: cur.curiosityKind,
            icon: "scan", x: cur.x, y: cur.y, color: cur.color,
            shortLabel: cur.shortLabel, label: cur.label
        });
    });

    g.stations = list;
}

export function refreshRefugioNotif(g) {
    if (g.mode !== "REFUGIO") return;
    if (!g.save.refugioQuest?.locatorGiven) {
        rebuildRefugioStations(g);
        return;
    }
    const st = g.stations.find((s) => s.id === "saphyniel");
    if (!st || st.tvOff) return;
    const notif = getRefugioNotification(g.save);
    st.hasNewMessage = Boolean(notif);
    st.newMessageChannel = notif?.channel || 0;
    st.color = notif ? (notif.channel === 1 ? "#e5c158" : "#9ce6f2") : "#dcd6c2";
    st.shortLabel = notif ? `PANTALLA · ${notif.badge}` : "PANTALLA · SAPHYNIEL";
    st.label = notif ? "TRANSMISIÓN PRIORITARIA PENDIENTE" : "TRANSMISIÓN · OBSEQUIOS · SOBORNO";
}

// Track which wing of the unified Refugio the ship is flying in (updates HUD, music & first-time Greenhouse!)
export function updateRefugioZoneContext(g) {
    if (g.mode !== "REFUGIO") return;
    let zone = "central";
    if (g.ship.x < -410) zone = "monitoring";
    else if (g.ship.x > 410 && g.ship.y < -20) zone = "greenhouse";
    else if (g.ship.x > 410 && g.ship.y >= 20) zone = "armory";
    else if (g.ship.y > 290) zone = "lounge";

    if (zone !== g.refugioZone) {
        g.refugioZone = zone;
        if (!g.save.refugioRoomsSeen) g.save.refugioRoomsSeen = { central: true };
        if (!g.save.refugioRoomsSeen[zone]) {
            g.save.refugioRoomsSeen[zone] = true;
            persistSave(g.save);
            const names = { monitoring: "ÁREA DE MONITOREO", lounge: "ZONA DE DESCANSO", greenhouse: "INVERNADERO LUNAR", armory: "ARMERÍA" };
            if (names[zone]) g.ui.toast(`Zona descubierta: ${names[zone]}`);
        }
        g.syncHUD(false);
        if (zone === "greenhouse") {
            g.audio.playBgm("invernadero");
            if (!g.save.seenDialogues) g.save.seenDialogues = {};
            if (g.save.refugioQuest?.locatorGiven && !g.save.seenDialogues.first_invernadero) {
                g.save.seenDialogues.first_invernadero = true;
                persistSave(g.save);
                g.ui.showVN(getFirstInvernaderoDialogue(g.save), "INVERNADERO // PRIMERA VISITA");
            }
        } else if (g.audio.currentKey === "invernadero") {
            g.audio.playBgm("refugio");
        }
    }
}

// Compatibility helper (teleport directly to the Greenhouse wing of the unified Refugio!)
export function enterInvernadero(g) {
    g.save.unlockedGreenhouse = true;
    persistSave(g.save);
    enterRefugio(g, false, false);
    g.ship.x = 520; g.ship.y = -280;
    g.cam.x = g.ship.x; g.cam.y = g.ship.y;
    updateRefugioZoneContext(g);
}

export function interactGardenPlot(g, idx) {
    const p = g.save.garden[idx];
    if (!p) return;
    if (p.stage === 0) {
        if ((g.save.seeds || 0) <= 0) { g.ui.toast("No tienes Semillas. Encuentra más en los cofres del Búnker."); return; }
        g.save.seeds -= 1; p.stage = 1; p.watered = false; p.wasWatered = false;
        persistSave(g.save); g.audio.playSfx("pickup");
        g.r2d.spawnParticles(g.nearestStation.x, g.nearestStation.y, "#dcd6c2", 8, 110);
        g.ui.toast("Semilla plantada. Crecerá con tu próximo intento.");
    } else if (p.stage < 3) {
        if (p.watered) { g.ui.toast("Ya está regada. Crecerá más rápido tras tu próximo intento."); return; }
        p.watered = true; persistSave(g.save); g.audio.playSfx("crystal");
        g.r2d.spawnParticles(g.nearestStation.x, g.nearestStation.y, "#9ce6f2", 10, 120);
        g.ui.toast("Maceta regada (+crecimiento y cosecha extra en tu próximo intento)");
    } else {
        const yieldFlores = p.wasWatered ? 2 : 1;
        p.stage = 0; p.watered = false; p.wasWatered = false;
        g.save.flores += yieldFlores; persistSave(g.save); g.audio.playSfx("seal");
        g.r2d.spawnRing(g.nearestStation.x, g.nearestStation.y, "#9ce6f2", 68);
        g.r2d.spawnParticles(g.nearestStation.x, g.nearestStation.y, "#9ce6f2", 16, 175);
        g.ui.toast(`¡Cosecha lunar: +${yieldFlores} ${yieldFlores === 1 ? "Flor permanente" : "Flores permanentes"}!`);
    }
    rebuildRefugioStations(g);
    g.syncHUD(false);
}

export function enterPasillo(g, door, alreadyClaimed = false) {
    g.mode = "PASILLO";
    g.arenaMode = "pasillo";
    g.arenaW = PASILLO_W; g.arenaH = PASILLO_H;
    g.scrollCamera = false; g.cam.x = 0; g.cam.y = 0;
    g.voxelMap = new VoxelMap(PASILLO_W, PASILLO_H, 10);
    g.voxelMap.generateOpenRoom(true);
    g.clearRoomObjects();
    g.audio.playBgm("pasillo");

    const rw = (door.reward === "gift") ? "shop" : (door.reward || "gold");
    g.pasilloState = {
        floor: door.nextFloor, nextFloor: door.nextFloor, nextRoom: door.nextRoom,
        nextIsBoss: Boolean(door.isBoss), rewardType: rw,
        boonClaimed: Boolean(alreadyClaimed),
        shopStock: buildPasilloShopStock(),
        shopGreeted: false, shopBrokeCommented: false
    };
    g.saveRunCheckpoint("pasillo", { ...door, reward: rw }, alreadyClaimed);

    g.ship.x = 0; g.ship.y = g.arenaH - 58;
    g.ship.dead = false; g.deathSeq = null;
    g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;
    g.ship.angle = 0; g.ship.shieldTimer = 0;

    const nextShort = door.isBoss ? (door.nextFloor < 3 ? "TABLERO DEL JEFE" : "TRONO DE APHYL") : `PISO ${door.nextFloor} · SALA ${door.nextRoom}/5`;
    const nextSub = door.isBoss ? "ENCUENTRO DE JEFE" : "SIGUIENTE FASE";

    g.stations = [
        { id: "pasillo_next", propKind: "portal", icon: door.isBoss ? "crown" : "portal", x: 0, y: -g.arenaH + 50, color: door.isBoss ? "#ff3b4e" : "#f4f3ec", shortLabel: nextShort, label: nextSub }
    ];

    // Saphyniel NEVER appears in Pasillos until full Refugio restoration grants the Pasillo Locator!
    const hasLocator = Boolean(g.save.refugioQuest?.locatorGiven);
    if (rw === "boon") {
        if (hasLocator) {
            g.stations.push({
                id: "pasillo_saphy", propKind: "saphy", icon: "saphy", x: 0, y: 12, color: "#e5c158",
                shortLabel: "SAPHYNIEL", label: alreadyClaimed ? "HABLAR CON SAPHYNIEL" : "HABLAR · RECIBIR BENDICIÓN"
            });
        } else {
            g.stations.push({
                id: "pasillo_boon", propKind: "portal", icon: "boon", x: 0, y: 12, color: "#e5c158",
                shortLabel: "CONSOLA DE CALIBRACIÓN", label: alreadyClaimed ? "AGOTADA" : "RECIBIR BENDICIÓN", claimed: alreadyClaimed
            });
        }
    } else {
        if (hasLocator) {
            g.stations.push({ id: "pasillo_saphy", propKind: "saphy", icon: "saphy", x: -162, y: 12, color: "#e5c158", shortLabel: "SAPHYNIEL", label: "HABLAR EN EL PASILLO" });
        }
        if (rw === "shop") {
            g.stations.push({ id: "pasillo_shop", propKind: "shop", icon: "shop", x: hasLocator ? 162 : 0, y: 12, color: "#dad4bb", shortLabel: "UNIDAD-M3R · TIENDA", label: "HABLAR CON EL ROBOT VENDEDOR" });
        } else if (rw === "flower") {
            g.stations.push({ id: "pasillo_reward", rewardKind: "flower", propKind: "vase", icon: "flower", x: hasLocator ? 162 : 0, y: 12, color: "#6ee7ff", shortLabel: "FLORERO DE CRISTAL", label: alreadyClaimed ? "RECLAMADO" : "RECOGER +2 FLORES", claimed: alreadyClaimed });
        } else {
            g.stations.push({ id: "pasillo_reward", rewardKind: "gold", propKind: "chest", icon: "gold", x: hasLocator ? 162 : 0, y: 12, color: "#e5c158", shortLabel: "COFRE DE ORO", label: alreadyClaimed ? "RECLAMADO" : "ABRIR (+25 ORO)", claimed: alreadyClaimed });
        }
    }

    // Mandatory Power Cable pickup spawns right in the FIRST Pasillo once Saphyniel wakes up!
    const rq = g.save.refugioQuest || {};
    if (g.save.metIntro && !rq.cableFound && !rq.cableInstalled) {
        g.stations.push({
            id: "quest_cable", propKind: "quest_cable", icon: "scan", x: -125, y: 92,
            color: "#9ce6f2", shortLabel: "CABLE DE ENERGÍA",
            label: "RECOGER (INDISPENSABLE PARA EL REFUGIO)"
        });
    }

    document.getElementById("boss-bar-wrap").classList.add("hidden");
    g.syncMobileButtons();
    g.syncHUD(true);
    g.syncCrtVisibility();

    if (!g.save.seenDialogues) g.save.seenDialogues = {};
    if (hasLocator && !g.save.seenDialogues.first_pasillo) {
        g.save.seenDialogues.first_pasillo = true;
        persistSave(g.save);
        g.ui.showVN(getFirstPasilloDialogue(g.save), `PASILLO // PISO ${door.nextFloor}`, null, { inPerson: true });
    }
}

export function interactStation(g, st) {
    if (st.id === "portal") {
        g.runStageTransition(getRoomCardInfo(1, 1, false), () => g.startRun());
        return;
    }
    if (st.id === "saphyniel") {
        if (st.tvOff) { g.ui.toast("Monitor apagado · Sin energía"); return; }
        handleMonitoringConsoleInteract(g);
        return;
    }
    if (st.id === "flowers") {
        if (!g.save.metIntro) {
            g.ui.showVN(getEscotillaUnpoweredCuriosity(), "OBSERVACIÓN // ESCOTILLA SIN ENERGÍA");
            return;
        }
        openFlowersPanel(g);
        return;
    }
    if (st.id === "gate_greenhouse" || st.id === "gate_armory") {
        if (!g.save.metIntro) {
            g.ui.showVN([{
                speaker: "OBSERVACIÓN",
                portrait: "none",
                meta: "OBSERVACIÓN // COMPUERTA SELLADA",
                text: "Una compuerta hermética bloqueada por falta de energía principal. No hay forma de abrirla todavía."
            }], "OBSERVACIÓN // COMPUERTA");
            return;
        }
        openFlowersPanel(g);
        return;
    }
    if (st.id === "gate_lounge") {
        if (!g.save.metIntro) {
            g.ui.showVN([{
                speaker: "OBSERVACIÓN",
                portrait: "none",
                meta: "OBSERVACIÓN // ZONA DE DESCANSO",
                text: "La compuerta hacia los camarotes y la cafetería tiene el cierre magnético bloqueado sin energía."
            }], "OBSERVACIÓN // COMPUERTA SUR");
            return;
        }
        g.ui.showVN([{
            speaker: "OBSERVACIÓN",
            portrait: "none",
            meta: "COMPUERTA SUR // SIN COSTE DE FLORES",
            text: "Esta compuerta no tiene lector de Flores; su cierre magnético se controla desde la consola principal del Área de Monitoreo al oeste."
        }], "OBSERVACIÓN // COMPUERTA SUR");
        return;
    }
    if (st.id === "quest_cable") {
        g.save.refugioQuest.cableFound = true;
        persistSave(g.save);
        g.stations = g.stations.filter((s) => s.id !== "quest_cable");
        g.audio.playSfx("seal");
        g.r2d.spawnRing(st.x, st.y, "#9ce6f2", 80);
        g.r2d.spawnParticles(st.x, st.y, "#e5c158", 16, 170);
        g.ui.toast("¡Cable de Energía recogido! Llévalo al Área de Monitoreo del Refugio.");
        return;
    }
    if (st.id === "quest_mic") {
        g.save.refugioQuest.micFound = true;
        persistSave(g.save);
        g.stations = g.stations.filter((s) => s.id !== "quest_mic");
        g.audio.playSfx("seal");
        g.r2d.spawnRing(st.x, st.y, "#e5c158", 72);
        g.r2d.spawnParticles(st.x, st.y, "#9ce6f2", 14, 160);
        g.ui.toast("¡Micrófono de Enlace encontrado! Instálalo en el Monitor del Oeste.");
        rebuildRefugioStations(g);
        return;
    }
    if (typeof st.plotIdx === "number") { interactGardenPlot(g, st.plotIdx); return; }

    // Hades II-Style Physical Armory Pedestals!
    if (st.weaponId) {
        interactWeaponPedestal(g, st.weaponId, st);
        return;
    }
    if (st.skillId) {
        interactSkillPedestal(g, st.skillId, st);
        return;
    }

    // === SOUL KNIGHT DUNGEON STATIONS (Railgun Prototype, Treasure Chest, Shop, Saphyniel, Stairs!) ===
    if (st.id === "unlock_railgun_drop") {
        if (!Array.isArray(g.save.unlockedSkills)) g.save.unlockedSkills = [];
        if (!g.save.unlockedSkills.includes("railgun")) g.save.unlockedSkills.push("railgun");
        g.save.equippedSkill = "railgun";
        persistSave(g.save);
        g.stations = g.stations.filter((s) => s.id !== "unlock_railgun_drop");
        g.audio.playSfx("seal");
        g.r2d.addFlash(0.32, "229, 193, 88");
        g.r2d.spawnRing(st.x, st.y, "#e5c158", 125);
        g.r2d.spawnParticles(st.x, st.y, "#9ce6f2", 24, 195);
        g.ship.offCd = 0;
        g.ship.skillReadyPct = 1;
        g.skillReadyBlinkTimer = 0.56;
        g.syncHUD(false);
        g.syncMobileButtons();
        g.ui.toast("¡MÓDULO DESBLOQUEADO: RAILGUN PERFORADORA (CLIC DERECHO)!");
        return;
    }
    if (st.id && st.id.startsWith("dng_treasure_")) {
        if (st.claimed) { g.ui.toast("Cofre de calibración ya abierto"); return; }
        st.claimed = true;
        st.label = "ABIERTO";
        g.audio.playSfx("seal");
        g.r2d.spawnRing(st.x, st.y, "#e5c158", 86);
        g.r2d.spawnParticles(st.x, st.y, "#ffe596", 18, 185);
        for (let k = 0; k < 3; k++) {
            g.r2d.spawnTeleportOrb(st.x, st.y, "gold", "#e5c158", () => {
                if (g.run) g.run.gold += 6;
                g.audio.playSfx("pickup");
                g.syncHUD(false);
            });
        }
        maybeDropZoneSkillPart(g, st.x, st.y, false);
        openBoonPicker(g);
        return;
    }
    if (st.id === "dng_shop") {
        openShopPanel(g, false);
        return;
    }
    if (st.id === "dng_saphy") {
        const zn = g.roomState.floor || 1;
        const lv = g.roomState.room || 1;
        g.ui.showVN(
            getCorridorDialogue(zn, lv + 1, "shop", lv >= MAX_LEVELS_PER_ZONE, g.save, g.run),
            `ZONA ${zn} · NIVEL ${lv} // TIENDA`,
            null,
            { inPerson: true }
        );
        return;
    }
    if (st.id && st.id.startsWith("dng_saphy_room_")) {
        const zn = g.roomState.floor || 1;
        const lv = g.roomState.room || 1;
        const grantBoon = !st.blessingClaimed;
        g.ui.showVN(
            getCorridorDialogue(zn, lv + 1, grantBoon ? "boon" : "shop", lv >= MAX_LEVELS_PER_ZONE, g.save, g.run),
            `ZONA ${zn} · NIVEL ${lv} // RINCÓN DE SAPHYNIEL`,
            grantBoon ? () => {
                openBoonPicker(g, () => {
                    st.blessingClaimed = true;
                    st.label = "HABLAR CON SAPHYNIEL";
                    g.saveRunCheckpoint();
                });
            } : null,
            { inPerson: true }
        );
        return;
    }
    if (st.id && (st.id.startsWith("dng_gh_a_") || st.id.startsWith("dng_gh_b_"))) {
        if (st.claimed) { g.ui.toast("Ya recolectaste este brote subterráneo"); return; }
        st.claimed = true;
        st.label = "RECOLECTADO";
        const isFlower = st.forageKind === "flower";
        const qty = Math.random() < 0.45 ? 2 : 1;
        g.audio.playSfx("crystal");
        g.r2d.spawnRing(st.x, st.y, isFlower ? "#6ee7ff" : "#98dbab", 76);
        g.r2d.spawnParticles(st.x, st.y, isFlower ? "#6ee7ff" : "#98dbab", 16, 170);
        for (let k = 0; k < qty; k++) {
            g.r2d.spawnTeleportOrb(st.x, st.y, isFlower ? "flower" : "seed", isFlower ? "#6ee7ff" : "#98dbab", () => {
                if (isFlower) g.save.flores += 1;
                else g.save.seeds = (g.save.seeds || 0) + 1;
                persistSave(g.save);
                g.audio.playSfx("pickup");
                g.syncHUD(false);
            });
        }
        g.ui.toast(isFlower
            ? `Invernadero subterráneo: +${qty} ${qty > 1 ? "Flores Lunares" : "Flor Lunar"}`
            : `Invernadero subterráneo: +${qty} ${qty > 1 ? "Semillas Lunares" : "Semilla Lunar"}`);
        return;
    }
    if (st.id && st.id.startsWith("dng_monolith_")) {
        const rm = g.dungeon?.rooms.find((r) => r.id === st.roomId);
        if (st.claimed) {
            g.ui.toast(rm?.monolithState === "cleared" ? "Monolito superado" : "Monolito ya activado");
            return;
        }
        st.claimed = true;
        st.label = "ACTIVANDO DESAFÍO...";
        g.audio.playSfx("seal");
        g.r2d.spawnRing(st.x, st.y, "#d946ef", 110);
        g.r2d.spawnParticles(st.x, st.y, "#e5c158", 22, 200);
        for (let k = 0; k < 4; k++) {
            g.r2d.spawnTeleportOrb(st.x, st.y, "gold", "#e5c158", () => {
                if (g.run) g.run.gold += 8;
                g.audio.playSfx("pickup");
                g.syncHUD(false);
            });
        }
        g.r2d.spawnTeleportOrb(st.x, st.y, "flower", "#6ee7ff", () => {
            g.save.flores += 1;
            persistSave(g.save);
            g.audio.playSfx("pickup");
            g.syncHUD(false);
        });
        // Reward is claimed FIRST — challenge waves + elites start right after picking the blessing!
        openBoonPicker(g, () => {
            if (rm) startMonolithChallenge(g, rm);
        });
        return;
    }
    if (st.id === "dng_stairs") {
        const zn = g.roomState.floor || 1;
        const lv = g.roomState.room || 1;
        const goBoss = lv >= MAX_LEVELS_PER_ZONE;
        const nextLevel = goBoss ? MAX_LEVELS_PER_ZONE : lv + 1;
        g.runStageTransition(
            getRoomCardInfo(zn, nextLevel, goBoss),
            () => g.loadRoom(zn, nextLevel, goBoss)
        );
        return;
    }

    // Descriptive 3rd-Person Curiosities!
    if (st.curiosityId) {
        const cur = REFUGIO_CURIOSITIES[st.curiosityId];
        if (!cur) return;
        if (!g.save.seenDialogues) g.save.seenDialogues = {};
        const firstInspect = !g.save.seenDialogues[cur.id];
        if (firstInspect) {
            g.save.seenDialogues[cur.id] = true;
            if (cur.instability) {
                addInstability(g.save, cur.instability);
                g.notifyInstability(cur.instability);
            }
            persistSave(g.save);
        }
        g.ui.showVN(cur.lines, cur.meta);
        return;
    }

    if (st.id === "pasillo_saphy") {
        const ps = g.pasilloState;
        const grantBoonAfter = (ps.rewardType === "boon" && !ps.boonClaimed);
        g.ui.showVN(
            getCorridorDialogue(ps.floor, ps.nextRoom, ps.rewardType, ps.nextIsBoss, g.save, g.run),
            `PASILLO // PISO ${ps.floor}`,
            grantBoonAfter ? () => {
                openBoonPicker(g, () => {
                    ps.boonClaimed = true; st.label = "HABLAR CON SAPHYNIEL";
                    g.saveRunCheckpoint(null, null, true);
                });
            } : null,
            { inPerson: true }
        );
        return;
    }
    if (st.id === "pasillo_shop") { openShopPanel(g, false); return; }
    if (st.id === "pasillo_boon") {
        if (st.claimed) { g.ui.toast("Calibración ya utilizada en este pasillo"); return; }
        openBoonPicker(g, () => {
            st.claimed = true; st.label = "AGOTADA";
            g.saveRunCheckpoint(null, null, true);
        });
        return;
    }
    if (st.id === "pasillo_reward") {
        if (st.claimed) { g.ui.toast("Ya reclamaste esta recompensa"); return; }
        claimPasilloProp(g, st);
        return;
    }
    if (st.id === "pasillo_next") {
        const ps = g.pasilloState;
        g.runStageTransition(
            getRoomCardInfo(ps.nextFloor, ps.nextRoom, ps.nextIsBoss),
            () => g.loadRoom(ps.nextFloor, ps.nextRoom, ps.nextIsBoss)
        );
    }
}

function interactSkillPedestal(g, skillId, st) {
    const sk = SKILLS_REGISTRY[skillId];
    if (!sk) return;
    if (!Array.isArray(g.save.unlockedSkills)) g.save.unlockedSkills = [];
    if (!g.save.skillParts) g.save.skillParts = { shield: 0, flare: 0, emp: 0, chrono: 0 };

    const owned = g.save.unlockedSkills.includes(skillId);
    if (owned) {
        g.save.equippedSkill = skillId;
        persistSave(g.save);
        g.audio.playSfx("crystal");
        g.r2d.spawnRing(st.x, st.y, "#e5c158", 56);
        rebuildRefugioStations(g);
        g.syncHUD(false);
        g.syncMobileButtons();
        g.ui.toast(`Habilidad equipada: ${sk.name}`);
        return;
    }

    if (sk.unlockMode === "parts") {
        const cur = g.save.skillParts[sk.partKey] || 0;
        const req = sk.partsReq || 3;
        if (cur >= req) {
            g.openConfirmModal({
                kicker: "ARMERÍA // ENSAMBLAR MÓDULO",
                title: `¿ENSAMBLAR ${sk.name.toUpperCase()}?`,
                desc: `${sk.desc} Utilizará tus ${req}× ${sk.partName}.`,
                okLabel: "ENSAMBLAR Y EQUIPAR",
                onConfirm: () => {
                    g.save.unlockedSkills.push(skillId);
                    g.save.equippedSkill = skillId;
                    persistSave(g.save);
                    g.audio.playSfx("seal");
                    g.r2d.addFlash(0.28, "156, 230, 242");
                    g.r2d.spawnRing(st.x, st.y, "#e5c158", 82);
                    g.r2d.spawnParticles(st.x, st.y, "#9ce6f2", 20, 180);
                    rebuildRefugioStations(g);
                    g.syncHUD(false);
                    g.syncMobileButtons();
                    g.ui.toast(`¡${sk.name} ensamblada y equipada!`);
                }
            });
            return;
        }
        g.audio.beep(210, 0.06, "square", 0.03);
        const zInfo = sk.zoneExclusive > 1 ? ` (exclusivas de la Zona ${sk.zoneExclusive})` : " (se obtienen en cofres y minijefes de la Zona 1)";
        g.ui.toast(`Faltan piezas: ${cur}/${req} ${sk.partName}${zInfo}`);
        return;
    }

    g.audio.beep(210, 0.06, "square", 0.03);
    g.ui.toast(sk.unlockHint || "Se desbloquea avanzando en la Zona 1");
}

function interactWeaponPedestal(g, weaponId, st) {
    const wep = WEAPONS_REGISTRY[weaponId];
    if (!wep) return;
    if (!Array.isArray(g.save.unlockedWeapons)) g.save.unlockedWeapons = ["pulse"];
    const owned = wep.unlockedByDefault || g.save.unlockedWeapons.includes(weaponId);

    if (owned) {
        g.save.equippedWeapon = weaponId;
        persistSave(g.save);
        g.audio.playSfx("crystal");
        g.r2d.spawnRing(st.x, st.y, "#e5c158", 56);
        g.r2d.spawnParticles(st.x, st.y, "#e5c158", 12, 145);
        rebuildRefugioStations(g);
        g.syncHUD(false);
        g.ui.toast(`Arma equipada: ${wep.name}`);
        return;
    }

    if (g.save.flores < wep.flowerCost) {
        g.audio.beep(220, 0.07, "square", 0.03);
        g.ui.toast(`Necesitas ${wep.flowerCost} Flores para activar ${wep.name} (tienes ${g.save.flores})`);
        return;
    }

    g.openConfirmModal({
        kicker: "ARMERÍA // ACTIVAR MÓDULO",
        title: `¿DESBLOQUEAR ${wep.name.toUpperCase()}?`,
        desc: `${wep.desc} Coste: ${wep.flowerCost} Flores Lunares.`,
        okLabel: `ACTIVAR (${wep.flowerCost} FLORES)`,
        onConfirm: () => {
            g.save.flores -= wep.flowerCost;
            g.save.unlockedWeapons.push(weaponId);
            g.save.equippedWeapon = weaponId;
            g.save.stats.flowersGiven = (g.save.stats.flowersGiven || 0) + wep.flowerCost;
            persistSave(g.save);
            g.audio.playSfx("seal");
            g.r2d.spawnRing(st.x, st.y, "#e5c158", 74);
            g.r2d.spawnParticles(st.x, st.y, "#9ce6f2", 18, 175);
            rebuildRefugioStations(g);
            g.syncHUD(false);
            g.ui.toast(`¡${wep.name} desbloqueada y equipada!`);
        }
    });
}

export function claimPasilloProp(g, st) {
    st.claimed = true; st.label = "RECLAMADO";
    g.saveRunCheckpoint(null, null, true);
    g.audio.playSfx("crystal");
    g.r2d.spawnRing(st.x, st.y, st.color, 72);
    g.r2d.spawnParticles(st.x, st.y, st.color, 14, 175);

    if (st.rewardKind === "gold") {
        for (let k = 0; k < 5; k++) {
            g.r2d.spawnTeleportOrb(st.x, st.y, "gold", "#e5c158", () => { g.run.gold += 5; g.audio.playSfx("pickup"); g.syncHUD(false); });
        }
        g.ui.toast("Cofre abierto: +25 Oro");
    } else if (st.rewardKind === "flower") {
        for (let k = 0; k < 2; k++) {
            g.r2d.spawnTeleportOrb(st.x, st.y, "flower", "#6ee7ff", () => { g.save.flores += 1; persistSave(g.save); g.audio.playSfx("pickup"); g.syncHUD(false); });
        }
        g.ui.toast("Florero recogido: +2 Flores");
    }
}

// Order-independent Refugio Restoration Console Handler:
// Installs carried Power Cable (mandatory), 3 LED Monitor Parts (unlocks Video) and/or Microphone (unlocks 2-Way Voice).
// Once ALL 3 are complete, Saphyniel hands over the Pasillo Locator so she begins appearing in Pasillos!
export function handleMonitoringConsoleInteract(g) {
    if (!g.save.refugioQuest) {
        g.save.refugioQuest = {
            cableFound: false, cableInstalled: false,
            ledParts: 0, tvRepaired: false,
            micFound: false, micInstalled: false,
            locatorGiven: false
        };
    }
    const q = g.save.refugioQuest;
    if (q.locatorGiven) {
        openSaphynielPanel(g);
        return;
    }

    const installQueue = [];
    if (q.cableFound && !q.cableInstalled) installQueue.push("cable");
    if ((q.ledParts || 0) >= 3 && !q.tvRepaired) installQueue.push("tv");
    if (q.micFound && !q.micInstalled) installQueue.push("mic");

    if (installQueue.length === 0) {
        const onPanToLoungeDoor = () => {
            g.camPanTarget = { x: 0, y: 265 };
            setTimeout(() => {
                if (g.mode !== "REFUGIO" || g.save.unlockedLounge) return;
                g.save.unlockedLounge = true;
                persistSave(g.save);
                g.voxelMap.generateRefugioRoom(Boolean(g.save.unlockedGreenhouse), Boolean(g.save.unlockedWing), true);
                rebuildRefugioStations(g);
                g.audio.playSfx("seal");
                g.r2d.addFlash(0.24, "229, 193, 88");
                g.r2d.spawnRing(0, 278, "#e5c158", 110);
                g.r2d.spawnParticles(0, 278, "#9ce6f2", 18, 175);
                g.ui.toast("Compuerta de Zona de Descanso abierta");
            }, 560);
        };
        const onPanBack = () => {
            g.camPanTarget = null;
        };
        g.ui.showVN(
            getMonitoringBriefingDialogue(g.save, { onPanToLoungeDoor, onPanBack }),
            q.tvRepaired ? "MONITOREO // RESTAURACIÓN" : "SOLO AUDIO // RESTAURACIÓN",
            () => {
                g.camPanTarget = null;
                rebuildRefugioStations(g);
            },
            { audioOnly: !q.tvRepaired }
        );
        return;
    }

    const runNextInstall = () => {
        const next = installQueue.shift();
        if (next === "cable") {
            q.cableInstalled = true;
            g.save.refugioPower = 2;
            persistSave(g.save);
            g.audio.playSfx("seal");
            g.r2d.addFlash(0.26, "156, 230, 242");
            g.r2d.spawnRing(-720, -245, "#9ce6f2", 92);
            rebuildRefugioStations(g);
            g.syncHUD(false);
            g.ui.showVN(
                getCableInstalledDialogue(g.save),
                "ENERGÍA // RESTABLECIDA AL 100%",
                () => setTimeout(runNextInstall, 20),
                { audioOnly: !q.tvRepaired }
            );
            return;
        }
        if (next === "tv") {
            q.tvRepaired = true;
            persistSave(g.save);
            g.audio.playSfx("seal");
            g.r2d.addFlash(0.28, "229, 193, 88");
            g.r2d.spawnRing(-720, -245, "#e5c158", 98);
            rebuildRefugioStations(g);
            g.syncHUD(false);
            g.ui.showVN(
                getTvRepairedDialogue(g.save),
                "MONITOR LED // VIDEO EN LÍNEA",
                () => setTimeout(runNextInstall, 20)
            );
            return;
        }
        if (next === "mic") {
            q.micInstalled = true;
            persistSave(g.save);
            g.audio.playSfx("seal");
            g.r2d.spawnRing(-720, -245, "#9ce6f2", 84);
            rebuildRefugioStations(g);
            g.syncHUD(false);
            g.ui.showVN(
                getMicInstalledDialogue(g.save),
                "MICRÓFONO // AUDIO BIDIRECCIONAL",
                () => setTimeout(runNextInstall, 20),
                { audioOnly: !q.tvRepaired }
            );
            return;
        }

        // Queue finished — check if ALL 3 restoration milestones are now complete!
        if (q.cableInstalled && q.tvRepaired && q.micInstalled && !q.locatorGiven) {
            q.locatorGiven = true;
            persistSave(g.save);
            g.audio.playSfx("seal");
            g.r2d.addFlash(0.32, "229, 193, 88");
            g.r2d.spawnRing(-720, -245, "#e5c158", 120);
            rebuildRefugioStations(g);
            g.syncHUD(false);
            g.ui.showVN(
                getLocatorGrantedDialogue(),
                "RESTAURACIÓN COMPLETA // LOCALIZADOR",
                () => {
                    refreshRefugioNotif(g);
                    g.ui.toast("Localizador de Pasillos recibido · Ahora verás a Saphyniel en los Pasillos");
                }
            );
        } else {
            rebuildRefugioStations(g);
        }
    };

    runNextInstall();
}

export function openSaphynielPanel(g) {
    const giftCount = g.save.gifts.length;
    const bribeText = g.save.bribeActive ? "Ofrecer 3 Flores (Soborno activo)" : `Ofrecer 3 Flores (${g.save.flores}/3)`;
    const greet = getRefugioHubGreeting(g.save);
    const notif = getRefugioNotification(g.save);
    const talkLabel = notif ? `Hablar con Saphyniel [${notif.badge}]` : "Hablar con Saphyniel";

    g.ui.showVN([{
        speaker: "SAPHYNIEL",
        portrait: greet.portrait,
        text: greet.text,
        choices: [
            {
                label: talkLabel,
                onPick: () => setTimeout(() => {
                    const ev = resolveRefugioDialogue(g.save, true, (pts) => g.notifyInstability(pts));
                    if (ev?.lines?.length) {
                        g.ui.showVN(ev.lines, ev.meta || `SAPHYNIEL // AFINIDAD ${g.save.affinity}`, () => refreshRefugioNotif(g));
                    }
                }, 10)
            },
            {
                label: bribeText,
                onPick: () => {
                    if (g.save.bribeActive) {
                        setTimeout(() => g.ui.showVN([{ speaker: "SAPHYNIEL", portrait: "smug", text: "Ya tenemos un trato activo para tu próximo descenso. No seas impaciente." }], "SOBORNO ACTIVO"), 10);
                        return;
                    }
                    if (g.save.flores < 3) {
                        setTimeout(() => g.ui.showVN([{ speaker: "SAPHYNIEL", portrait: "deadpan", text: "¿Sin 3 Flores? Cultiva algunas en el Invernadero o tráemelas del Búnker primero." }], "FLORES INSUFICIENTES"), 10);
                        return;
                    }
                    g.save.flores -= 3; g.save.bribeActive = true;
                    g.save.stats.flowersGiven = (g.save.stats.flowersGiven || 0) + 3;
                    persistSave(g.save); g.syncHUD(); g.audio.playSfx("crystal");
                    setTimeout(() => g.ui.showVN([{ speaker: "SAPHYNIEL", portrait: "excited", text: "Hmm... qué aroma tan dulce tienen estas Flores. Trato hecho: empezarás tu siguiente descenso con +25% de daño." }], "SOBORNO ACEPTADO", () => refreshRefugioNotif(g)), 10);
                }
            },
            {
                label: `Regalar un Obsequio (${giftCount})`,
                onPick: () => {
                    if (giftCount <= 0) {
                        setTimeout(() => g.ui.showVN([{ speaker: "SAPHYNIEL", portrait: "confused", text: "¿Con las manos vacías? Si encuentras alguna reliquia en el Búnker, vuelve a llamarme." }], "SIN OBSEQUIOS"), 10);
                    } else setTimeout(() => openGiftPickerPanel(g), 10);
                }
            },
            { label: "Olvídalo...", onPick: () => {} }
        ]
    }], `REFUGIO // AFINIDAD ${g.save.affinity}`);
}

export function openGiftPickerPanel(g) {
    const giftCounts = {};
    g.save.gifts.forEach((id) => { giftCounts[id] = (giftCounts[id] || 0) + 1; });
    const cards = [];
    Object.entries(giftCounts).forEach(([id, count]) => {
        const gift = GIFT_CATALOG[id];
        if (!gift) return;
        cards.push({
            tagHtml: `${iconHtml("gift")} RELIQUIA (x${count}) · +${gift.hearts} AFINIDAD`,
            title: `Regalar ${gift.name}`, desc: gift.desc,
            costHtml: `${iconHtml("heart")} +${gift.hearts} AFINIDAD`,
            onSelect: () => {
                const idx = g.save.gifts.indexOf(id);
                if (idx >= 0) g.save.gifts.splice(idx, 1);
                const scene = getGiftReactionScene(id, gift, g.save);
                g.save.affinity += gift.hearts;
                if (!g.save.stats.giftsGiven) g.save.stats.giftsGiven = {};
                g.save.stats.giftsGiven[id] = true;
                const instDelta = addInstability(g.save, gift.instability || 8);
                persistSave(g.save); g.syncHUD(); g.ui.closePanel(); g.audio.playSfx("seal");
                if (instDelta > 0) g.notifyInstability(instDelta);
                g.ui.showVN(scene.lines, scene.meta || `AFINIDAD +${gift.hearts}`, () => refreshRefugioNotif(g));
            }
        });
    });
    g.ui.openPanel({
        kicker: `${iconHtml("gift")} ELEGIR OBSEQUIO · AFINIDAD ${g.save.affinity}`,
        title: "ENTREGAR RELIQUIA", desc: "Selecciona qué Obsequio quieres enviar por la escotilla.", cards
    });
}

// Flower Chute (Escotilla): Vampire Survivors × NieR Passive Upgrade Matrix + Free Token Refund + Sealed Base Doors
export function openFlowersPanel(g) {
    openUpgradesMatrix(g, {
        onDoorUnlocked: () => rebuildRefugioStations(g)
    });
}

export function openBoonPicker(g, onDone = null) {
    const picks = [...BOONS_CATALOG].sort(() => Math.random() - 0.5).slice(0, 3);
    g.ui.openPanel({
        kicker: `${iconHtml("boon")} MEJORA SIMPLE`,
        title: "ELIGE UNA MEJORA",
        desc: "Selecciona una mejora directa para potenciar tu nave durante esta incursión.",
        allowClose: false,
        cards: picks.map((b) => ({
            tagHtml: `${iconHtml("boon")} ${b.tag}`, title: b.title, desc: b.desc,
            onSelect: () => {
                b.apply(g.run, g.save); g.run.boons.push(b.title);
                persistSave(g.save); g.syncHUD(); g.ui.closePanel();
                onDone?.(); g.ui.toast(`Mejora aplicada: ${b.title}`);
            }
        }))
    });
}

export function openShopPanel(g, skipIntro = false) {
    const ps = g.pasilloState;
    if (!ps.shopStock) ps.shopStock = buildPasilloShopStock();
    const stock = ps.shopStock;
    const goldNow = g.run?.gold || 0;
    const hasRemaining = stock.some((it) => !it.sold);

    const choices = stock.map((item) => ({
        label: item.sold ? `${item.title} — [AGOTADO]` : `${item.title} (${item.cost} Oro)`,
        onPick: () => {
            if (item.sold) { setTimeout(() => openShopPanel(g, true), 10); return; }
            if (g.run.gold < item.cost) {
                const brokeLines = getShopBrokeLines(g.run.gold, item.cost, ps.shopBrokeCommented, g.save);
                ps.shopBrokeCommented = true;
                setTimeout(() => g.ui.showVN(brokeLines, `TIENDA // ${g.run.gold} ORO`, () => openShopPanel(g, true), { inPerson: true }), 10);
                return;
            }
            g.run.gold -= item.cost; item.sold = true;
            item.apply(g.run, g.save);
            g.save.stats.shopBuys = (g.save.stats.shopBuys || 0) + 1;
            g.saveRunCheckpoint(); persistSave(g.save);
            g.audio.playSfx(item.isGift ? "seal" : "crystal");
            g.syncHUD(false); g.ui.toast(`Comprado: ${item.title}`);

            const anyLeft = stock.some((it) => !it.sold);
            setTimeout(() => g.ui.showVN(
                getShopPurchaseLines(item),
                `COMPRA // ${g.run.gold} ORO`,
                anyLeft ? () => openShopPanel(g, true) : null,
                { inPerson: true }
            ), 10);
        }
    }));
    choices.push({ label: hasRemaining ? "Solo miraba, gracias..." : "Salir de la tienda", onPick: () => {} });

    if (skipIntro || ps.shopGreeted) {
        g.ui.showVN(getShopReturnLines(goldNow, hasRemaining, choices), `UNIDAD-M3R // ${goldNow} ORO`, null, { inPerson: true });
        return;
    }
    ps.shopGreeted = true;
    if (!g.save.seenDialogues) g.save.seenDialogues = {};
    if (!g.save.seenDialogues.first_shop) {
        g.save.seenDialogues.first_shop = true;
        persistSave(g.save);
        g.ui.showVN(
            getFirstShopMeetingLines(g.save),
            "TIENDA // PRIMER CONTACTO",
            () => openShopPanel(g, true),
            { inPerson: true }
        );
        return;
    }
    g.ui.showVN(getShopIntroLines(goldNow, choices, g.save), `UNIDAD-M3R // ${goldNow} ORO`, null, { inPerson: true });
}
