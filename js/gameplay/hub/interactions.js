// Station Interactions (Refugio, Armory Pedestals, Monitoring Restoration Console & Dungeon Stations)

import { persistSave, addInstability } from "../../core/save.js";
import { maybeDropZoneSkillPart, startMonolithChallenge } from "../combat.js";
import { MAX_LEVELS_PER_ZONE } from "../dungeon-gen.js";
import { WEAPONS_REGISTRY, SKILLS_REGISTRY, canUnlockWeaponInZone } from "../../data/catalog.js";
import { unlockNewAchievements } from "../../data/achievements.js";
import { getRoomCardInfo, getPasilloCardInfo } from "../../ui/menus.js";
import {
    getEscotillaUnpoweredCuriosity, getMonitoringBriefingDialogue,
    getCableInstalledDialogue, getTvRepairedDialogue, getMicInstalledDialogue,
    getLocatorGrantedDialogue
} from "../../dialogue/story/restoration.js";
import { REFUGIO_CURIOSITIES } from "../../dialogue/messages/curiosities.js";
import { getCorridorDialogue } from "../../dialogue/corridors.js";
import { rebuildRefugioStations, refreshRefugioNotif, isTheaterPortalUnlocked, GREENHOUSE_FLOWER_COST, ARMORY_FLOWER_COST } from "./refugio.js";
import { interactGardenPlot, claimPasilloProp, offerToFlowerTree, claimTreeDew, irrigateAllPlots } from "./greenhouse-pasillo.js";
import { openSaphynielPanel, openFlowersPanel, openPactAltarPanel, openBoonPicker, openShopPanel, openFlowerTreePanel } from "./panels.js";
import { openM3RShop } from "../../ui/m3r-shop-ui.js";
import { M3R_BAR_FLOWER_COST } from "../m3r-shop.js";
import { openSaphyConsole, openPilotCollectiblesVN } from "../../ui/saphy-console-ui.js";
import { openPilotRecordsModal } from "../../ui/pilot-records-ui.js";
import { pushPickupPulse } from "../../ui/hud-and-scanner.js";
import { startTheaterZone, goToTheaterActWithCurtain, goToTheaterPrincessWithCurtain, getCamerinoDialogues } from "../theater-mode.js";
import { getRealityNodeSaphyDialogue, getRealityNodeM3RLines, getRealityNodeAGiftBanter } from "../../dialogue/story/reality.js";
import {
    getSharedShopIntroDialogue, getCamerinoSharedDialogue, getRealityNodeCSharedBanter,
    getRefugioM3RWelcomeDialogue, getM3RPostDeuxDialogue, getM3RTeleportArrivalDialogue
} from "../../dialogue/messages/saphy-m3r.js";
import { startRealityZone, goToRealityIntermission, interactRealityStation } from "../reality-mode.js";
import { startMinigameRoom } from "../minigame.js";
import { interactBestiaryStation } from "../bestiary-room.js";
import { interactAftermathStation } from "../boss-aftermath.js";

export function interactStation(g, st) {
    if (st.id === "portal") {
        g.runStageTransition(getRoomCardInfo(1, 1, false), () => g.startRun());
        return;
    }
    if (st.id === "theater_portal") {
        if (st.locked || !isTheaterPortalUnlocked(g.save)) {
            g.audio?.playSfx?.("door_lock");
            g.ui?.toast?.(g.save?.metIntro
                ? "Puerta sellada · Derrota al jefe de la Zona 1 para abrirla."
                : "Compuerta sellada · Sin energía.");
            return;
        }
        g.ui.toast("Viaje rápido al Acto I (sin mejoras de la Zona 1)");
        startTheaterZone(g, { directEntry: true, actNum: 1 });
        return;
    }
    if (st.id === "refugio_m3r_table") {
        const cost = M3R_BAR_FLOWER_COST;
        const fl = Math.max(0, Number(g.save.flores) || 0);
        const canPay = fl >= cost;
        g.audio?.preloadVoiceClips?.([
            "assets/audio/voice/m3r/m3r_bar_arrive_1.mp3",
            "assets/audio/voice/story/m3r_bar_arrive_2.mp3",
            "assets/audio/voice/m3r/m3r_bar_arrive_3.mp3",
            "assets/audio/voice/story/m3r_bar_arrive_4.mp3",
            "assets/audio/voice/story/m3r_bar_arrive_5.mp3",
            "assets/audio/voice/m3r/m3r_bar_arrive_6.mp3"
        ]);
        const choices = [
            {
                label: canPay
                    ? `Instalar tabla (${cost} Flores)`
                    : `Instalar tabla (${fl}/${cost} Flores)`,
                hint: canPay ? "COMPRAR" : `FALTAN ${cost - fl}`,
                disabled: !canPay,
                onPick: () => {
                    g.ui.closeVN(true);
                    g.save.flores = Math.max(0, (g.save.flores || 0) - cost);
                    g.save.unlockedM3RRefugio = true;
                    if (!g.save.seenDialogues) g.save.seenDialogues = {};
                    g.save.seenDialogues.saphy_m3r_refugio = true;
                    if (!g.save.stats) g.save.stats = {};
                    g.save.stats.flowersGiven = (g.save.stats.flowersGiven || 0) + cost;
                    persistSave(g.save);
                    rebuildRefugioStations(g);
                    g.syncHUD(false);

                    // Dragon Ball-style Instant Transmission arrival in front of Saphyniel's monitor!
                    g.camPanTarget = { x: -690, y: 120 };
                    g.audio?.playSfx?.("instant_transmission");
                    g.r2d?.addFlash?.(0.42, "190, 245, 255");
                    g.r2d?.addChroma?.(6);
                    g.r2d?.spawnRing?.(-690, 176, "#ffffff", 136);
                    g.r2d?.spawnRing?.(-690, 176, "#9ce6f2", 96);
                    g.r2d?.spawnParticles?.(-690, 176, "#9ce6f2", 24, 240);
                    g.r2d?.spawnParticles?.(-690, 176, "#ffe596", 16, 170);
                    [0, 110, 220].forEach((ms, idx) => {
                        setTimeout(() => { g.powerFlickerAlpha = idx % 2 === 0 ? 0.36 : 0.08; }, ms);
                    });
                    setTimeout(() => { g.powerFlickerAlpha = 0; }, 340);

                    setTimeout(() => {
                        if (g.mode !== "REFUGIO") { g.camPanTarget = null; return; }
                        g.ui.showVN(
                            getM3RTeleportArrivalDialogue(g.save),
                            "REFUGIO // LLEGADA DE UNIDAD-M3R",
                            () => {
                                g.camPanTarget = null;
                                refreshRefugioNotif(g);
                            },
                            { affinity: g.save.affinity || 0 }
                        );
                    }, 360);
                }
            },
            { label: "Ahora no", hint: "SALIR", onPick: () => g.ui.closeVN() }
        ];
        const desc = canPay
            ? `Espacio reservado justo frente al monitor principal. Colocar una tabla de cafetería permitirá que UNIDAD-M3R se instale aquí a cambio de ${cost} Flores. (Tienes ${fl}.)`
            : `Espacio reservado justo frente al monitor principal. Requiere ${cost} Flores para instalar la tabla de cafetería de UNIDAD-M3R. (Tienes ${fl}/${cost}.)`;
        g.ui.showVN([{
            speaker: "OBSERVACIÓN",
            portrait: "none",
            meta: `TABLA DE CAFETERÍA // ${cost} FLORES`,
            text: desc,
            choices
        }], "TABLA DE CAFETERÍA");
        return;
    }
    if (st.id === "refugio_m3r") {
        if (!g.save.seenDialogues) g.save.seenDialogues = {};
        if (g.save.deuxCleared && !g.save.seenDialogues.m3r_post_deux) {
            g.save.seenDialogues.m3r_post_deux = true;
            persistSave(g.save);
            g.ui.showVN(
                getM3RPostDeuxDialogue(),
                "REFUGIO // TRAS LA PLAZA",
                () => openM3RShop(g, { mode: "refugio", skipIntro: true }),
                { inPerson: true }
            );
            return;
        }
        if (g.save.metIntro && !g.save.seenDialogues.saphy_m3r_refugio) {
            g.save.seenDialogues.saphy_m3r_refugio = true;
            persistSave(g.save);
            g.ui.showVN(
                getRefugioM3RWelcomeDialogue(g.save),
                "REFUGIO // CAFETERÍA M3R",
                () => openM3RShop(g, { mode: "refugio", skipIntro: true }),
                { affinity: g.save.affinity || 0 }
            );
            return;
        }
        openM3RShop(g, { mode: "refugio", skipIntro: true });
        return;
    }
    if (st.id === "pact_altar") {
        openPactAltarPanel(g);
        return;
    }
    if (st.id === "reality_hub_shop") {
        const ps = g.pasilloState;
        const num = ps?.intermission || 1;
        if (!ps.shopGreeted && (num === 1 || num === 3)) {
            ps.shopGreeted = true;
            if (!g.save.seenDialogues) g.save.seenDialogues = {};
            const lines = [...getRealityNodeM3RLines(num)];
            if (num === 1 && ps?.hasSaphy && !g.save.seenDialogues.saphy_m3r_node_a) {
                g.save.seenDialogues.saphy_m3r_node_a = true;
                persistSave(g.save);
                lines.push(...getRealityNodeAGiftBanter());
            } else if (num === 3 && ps?.hasSaphy && !g.save.seenDialogues.saphy_m3r_node_c) {
                g.save.seenDialogues.saphy_m3r_node_c = true;
                persistSave(g.save);
                lines.push(...getRealityNodeCSharedBanter(g.save));
            }
            g.ui.showVN(
                lines,
                `NODO ${num === 1 ? "A" : "C"} // UNIDAD-M3R`,
                () => openShopPanel(g, true),
                { inPerson: true }
            );
        } else {
            openShopPanel(g, true);
        }
        return;
    }
    if (st.id === "reality_hub_saphy") {
        const ps = g.pasilloState;
        const num = ps?.intermission || 1;
        const grantBoon = Boolean(ps?.saphyHasReward && !ps?.boonClaimed);
        const nodeCode = num === 1 ? "A" : (num === 2 ? "B" : "C");
        const lines = getRealityNodeSaphyDialogue({
            num,
            hasBoon: grantBoon,
            save: g.save,
            run: g.run,
            onInstability: (pts) => g.notifyInstability?.(pts)
        });
        g.ui.showVN(
            lines,
            `DETRÁS DE LAS PANTALLAS // NODO ${nodeCode}`,
            grantBoon ? () => {
                openBoonPicker(g, () => {
                    ps.boonClaimed = true;
                    st.label = "HABLAR CON SAPHYNIEL";
                });
            } : null,
            { inPerson: true, affinity: g.save.affinity || 0 }
        );
        return;
    }
    if (st.id && st.id.startsWith("aftermath_")) {
        interactAftermathStation(g, st);
        return;
    }
    if (st.id && (st.id.startsWith("reality_") || st.propKind?.startsWith("reality_"))) {
        interactRealityStation(g, st);
        return;
    }
    if (st.id && st.id.startsWith("bestiary_")) {
        interactBestiaryStation(g, st);
        return;
    }
    if (st.id === "cam_stage_door") {
        if (st.nextTarget === "princess" || (g.pasilloState?.intermission || 1) >= 3) {
            goToTheaterPrincessWithCurtain(g);
            return;
        }
        const nextAct = (g.pasilloState?.intermission || 1) + 1;
        goToTheaterActWithCurtain(g, nextAct);
        return;
    }
    if (st.id === "cam_saphy") {
        const num = g.pasilloState?.intermission || 1;
        if (!g.save.seenDialogues) g.save.seenDialogues = {};
        if (g.pasilloState?.hasM3R && !g.save.seenDialogues.saphy_m3r_camerino) {
            g.save.seenDialogues.saphy_m3r_camerino = true;
            persistSave(g.save);
            g.ui.showVN(getCamerinoSharedDialogue(num, g.save), "CAMERINO // SAPHYNIEL Y M3R", null, { inPerson: true, affinity: g.save.affinity || 0 });
            return;
        }
        const lines = getCamerinoDialogues(num, g.save).saphy;
        g.ui.showVN(lines, `CAMERINO // SAPHYNIEL`, null, { inPerson: true, affinity: g.save.affinity || 0 });
        return;
    }
    if (st.id === "cam_m3r") {
        if (!g.pasilloState.shopGreeted) {
            const num = g.pasilloState?.intermission || 1;
            const intro = getCamerinoDialogues(num, g.save).m3r;
            g.ui.showVN(intro, "CAMERINO // UNIDAD-M3R", () => openShopPanel(g, true), { inPerson: true });
        } else {
            openShopPanel(g, true);
        }
        return;
    }
    if (st.id === "cam_boon") {
        if (st.claimed) { g.ui.toast("Ya abriste el baúl de este intermedio"); return; }
        st.claimed = true;
        st.label = "ABIERTO";
        g.audio.playSfx("chest_open");
        g.r2d.spawnRing(st.x, st.y, "#e5c158", 76);
        g.r2d.spawnParticles(st.x, st.y, "#ffe596", 14, 165);
        if (g.run) { g.run.gold += 18; pushPickupPulse("gold", "+18", "gold"); }
        openBoonPicker(g);
        return;
    }
    if (st.id === "cam_clue") {
        const num = g.pasilloState?.intermission || 1;
        const clueLines = getCamerinoDialogues(num, g.save).clue;
        g.ui.showVN(clueLines, num === 1 ? "CAMERINO // INVITACIONES" : (g.save?.theaterCleared ? "CAMERINO // PÁGINA FINAL" : "CAMERINO // LIBRETO"));
        return;
    }
    if (st.id === "cam_extras") {
        const lines = getCamerinoDialogues(2, g.save).extras;
        g.ui.showVN(lines, "CAMERINO // TRAS LA CORTINA");
        return;
    }
    if (st.id === "saphyniel" || st.id === "pilot_console") {
        if (st.tvOff) { g.ui.toast("Monitor apagado · Sin energía"); return; }
        handleMonitoringConsoleInteract(g);
        return;
    }
    if (st.id === "pilot_memories") {
        openSaphyConsole(g, "memories");
        return;
    }
    if (st.id === "pilot_collectibles") {
        openPilotCollectiblesVN(g);
        return;
    }
    if (st.id === "pilot_bed") {
        openPilotRecordsModal(g);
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
        const isGh = st.id === "gate_greenhouse";
        const cost = isGh ? GREENHOUSE_FLOWER_COST : ARMORY_FLOWER_COST;
        const fl = Math.max(0, Number(g.save.flores) || 0);
        const canPay = fl >= cost;
        const choices = [
            {
                label: canPay
                    ? (isGh ? `Abrir Invernadero (${cost} Flores)` : `Abrir Armería (${cost} Flores)`)
                    : (isGh ? `Abrir Invernadero (${fl}/${cost} Flores)` : `Abrir Armería (${fl}/${cost} Flores)`),
                hint: canPay ? "ABRIR" : `FALTAN ${cost - fl}`,
                disabled: !canPay,
                onPick: () => {
                    g.save.flores = Math.max(0, (g.save.flores || 0) - cost);
                    if (isGh) g.save.unlockedGreenhouse = true;
                    else g.save.unlockedWing = true;
                    if (!g.save.stats) g.save.stats = {};
                    g.save.stats.flowersGiven = (g.save.stats.flowersGiven || 0) + cost;
                    persistSave(g.save);
                    g.voxelMap.generateRefugioRoom(
                        Boolean(g.save.unlockedGreenhouse),
                        Boolean(g.save.unlockedWing),
                        Boolean(g.save.unlockedLounge),
                        Boolean(g.save.metIntro),
                        Boolean(g.save.unlockedBestiary)
                    );
                    rebuildRefugioStations(g);
                    g.syncHUD(false);
                    g.audio?.playSfx?.("seal");
                    g.r2d?.addFlash?.(0.28, isGh ? "156, 230, 242" : "229, 193, 88");
                    g.r2d?.spawnRing?.(st.x, st.y, isGh ? "#9ce6f2" : "#e5c158", 95);
                    g.ui?.toast?.(isGh
                        ? "¡Compuerta del Invernadero abierta! Pasillo noreste desbloqueado."
                        : "¡Compuerta de la Armería abierta! Acércate a los módulos del sureste.");
                }
            },
            { label: "Ahora no", hint: "SALIR", onPick: () => g.ui.closeVN() }
        ];
        const desc = isGh
            ? (canPay
                ? `Compuerta noreste hacia el Invernadero Lunar, donde crecen Semillas y Pétalos Lunares. Requiere ${cost} Flores para liberar los sellos. (Tienes ${fl}.)`
                : `Compuerta noreste hacia el Invernadero Lunar. Requiere ${cost} Flores para abrirse. (Tienes ${fl}/${cost}.)`)
            : (canPay
                ? `Compuerta sureste hacia la Armería (armas, módulos ensamblables, +1 corazón máx. y acceso al Museo). Requiere ${cost} Flores para abrirse. (Tienes ${fl}.)`
                : `Compuerta sureste hacia la Armería. Requiere ${cost} Flores para abrirse. (Tienes ${fl}/${cost}.)`);
        g.ui.showVN([{
            speaker: "OBSERVACIÓN",
            portrait: "none",
            meta: isGh ? `INVERNADERO // ${cost} FLORES` : `ARMERÍA // ${cost} FLORES`,
            text: desc,
            choices
        }], isGh ? "INVERNADERO" : "ARMERÍA");
        return;
    }
    if (st.id === "gate_monitoring") {
        g.audio?.playSfx?.("door_lock");
        const att = g.save?.attempts || 0;
        g.ui.showVN([{
            speaker: "OBSERVACIÓN",
            portrait: "none",
            meta: "COMPUERTA OESTE // SELLADA",
            text: att >= 1
                ? "La compuerta sigue bloqueada, pero ahora vibra con un pulso eléctrico tenue del otro lado. Parece que alguien intenta abrirla."
                : "Compuerta hermética hacia la sala de monitoreo. Está completamente muerta sin energía."
        }], "OBSERVACIÓN // COMPUERTA OESTE");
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
    if (st.id === "flower_tree") {
        openFlowerTreePanel(g, {
            onIrrigateAll: () => irrigateAllPlots(g),
            onClaimDew: () => claimTreeDew(g),
            onOffer: () => offerToFlowerTree(g)
        });
        return;
    }
    if (typeof st.plotIdx === "number") { interactGardenPlot(g, st.plotIdx); return; }

    if (st.mysterySlot) {
        g.audio?.beep?.(260, 0.05, "triangle", 0.025);
        g.ui.showVN([{
            speaker: "OBSERVACIÓN",
            portrait: "none",
            meta: "ARMERÍA // RANURA RESERVADA",
            text: "Ranura reservada para un prototipo futuro. Aún no está disponible en la estación."
        }], "ARMERÍA // PROTOTIPO");
        return;
    }
    if (st.weaponId) { interactWeaponPedestal(g, st.weaponId, st); return; }
    if (st.skillId) { interactSkillPedestal(g, st.skillId, st); return; }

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
        if (st.claimed) { g.ui.toast("Relicario de Saphyniel ya abierto"); return; }
        st.claimed = true;
        st.openT = 0;
        st.label = "ABIERTO";
        g.audio.playSfx("chest_open", { tier: "boon" });
        g.r2d.addShake?.(7);
        g.r2d.spawnRing(st.x, st.y, "#d8dcff", 98);
        g.r2d.spawnParticles(st.x, st.y, "#ffe88e", 16, 185);
        g.r2d.spawnParticles(st.x, st.y, "#d8dcff", 14, 155);
        for (let k = 0; k < 3; k++) {
            g.r2d.spawnTeleportOrb(st.x, st.y, "gold", "#e5c158", () => {
                if (g.run) g.run.gold += 6;
                g.audio.playSfx("pickup_gold");
                pushPickupPulse("gold", "+6", "gold");
                g.syncHUD(false);
            }, {
                fromChest: true, sprite: "gold", rarity: "common", size: 20,
                angle: -Math.PI * 0.5 + (k - 1) * 0.52,
                popSpeed: 112 + k * 14, vz: 205 + k * 12,
                launchDelay: 0.12 + k * 0.055, delay: 1.05 + k * 0.06
            });
        }
        maybeDropZoneSkillPart(g, st.x, st.y, false, {
            fromChest: true, angle: -Math.PI * 0.5, popSpeed: 98, vz: 230, launchDelay: 0.24, delay: 1.18
        });
        openBoonPicker(g);
        return;
    }
    if (st.id === "dng_shop") { openShopPanel(g, false, { roomId: st.roomId ?? null }); return; }
    if (st.id === "dng_saphy") {
        const zn = g.roomState.floor || 1;
        const lv = g.roomState.room || 1;
        if (!g.save.seenDialogues) g.save.seenDialogues = {};
        if (!g.save.seenDialogues.saphy_m3r_shared_z1) {
            g.save.seenDialogues.saphy_m3r_shared_z1 = true;
            persistSave(g.save);
            g.ui.showVN(
                getSharedShopIntroDialogue(g.save),
                `ZONA ${zn} · NIVEL ${lv} // TIENDA`,
                null,
                { inPerson: true, affinity: g.save.affinity || 0 }
            );
            return;
        }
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
                if (isFlower) { g.save.flores += 1; pushPickupPulse("flower", "+1", "flower"); }
                else { g.save.seeds = (g.save.seeds || 0) + 1; pushPickupPulse("seed", "+1", "seed"); }
                persistSave(g.save);
                g.audio.playSfx(isFlower ? "pickup_flower" : "pickup");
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
                g.audio.playSfx("pickup_gold");
                pushPickupPulse("gold", "+8", "gold");
                g.syncHUD(false);
            });
        }
        g.r2d.spawnTeleportOrb(st.x, st.y, "flower", "#6ee7ff", () => {
            g.save.flores += 1;
            persistSave(g.save);
            g.audio.playSfx("pickup_flower");
            pushPickupPulse("flower", "+1", "flower");
            g.syncHUD(false);
        });
        openBoonPicker(g, () => {
            if (rm) startMonolithChallenge(g, rm);
        });
        return;
    }
    if (st.id && st.id.startsWith("dng_rest_heal_")) {
        if (st.claimed) {
            g.ui?.toast?.("El núcleo de descanso ya fue utilizado en esta sala.");
            return;
        }
        if (g.run && g.run.hp >= g.run.maxHp) {
            st.claimed = true;
            st.label = "YA UTILIZADO";
            g.run.gold = (g.run.gold || 0) + 12;
            g.audio?.playSfx?.("crystal");
            g.r2d?.spawnRing?.(st.x, st.y, "#98dbab", 78);
            g.r2d?.spawnParticles?.(st.x, st.y, "#e5c97a", 14, 150);
            pushPickupPulse("gold", "+12", "gold");
            g.ui?.toast?.("Chasis al máximo · +12 Oro de reserva");
            g.syncHUD?.(false);
            return;
        }
        st.claimed = true;
        st.label = "YA UTILIZADO";
        const healAmt = Math.max(20, Math.round((g.run?.maxHp || 60) * 0.32));
        if (g.run) g.run.hp = Math.min(g.run.maxHp, g.run.hp + healAmt);
        g.audio?.playSfx?.("pickup_flower");
        g.r2d?.spawnRing?.(st.x, st.y, "#ff7890", 96);
        g.r2d?.spawnParticles?.(st.x, st.y, "#ffdbe0", 18, 175);
        g.r2d?.spawnFloatText?.(g.ship.x, g.ship.y - 26, `+${healAmt} ♥`, "#ff99aa", true);
        g.ui?.toast?.(`Núcleo de descanso: +${healAmt} de vida restaurada`);
        g.syncHUD?.(false);
        return;
    }
    if (st.id && st.id.startsWith("dng_rest_lore_")) {
        const seenKey = `rest_lore_${st.loreKey}`;
        if (!g.save.seenDialogues) g.save.seenDialogues = {};
        const firstRead = !g.save.seenDialogues[seenKey];
        if (firstRead) {
            g.save.seenDialogues[seenKey] = true;
            if (!g.save.stats) g.save.stats = {};
            g.save.stats.loreFound = (g.save.stats.loreFound || 0) + 1;
            const delta = addInstability(g.save, st.loreInstability || 2);
            persistSave(g.save);
            if (delta > 0) g.notifyInstability?.(delta);
        }
        g.audio?.beep?.(520, 0.04, "triangle", 0.025);
        g.ui?.showVN?.(st.loreLines || [], st.loreMeta || "OBSERVACIÓN // DESCANSO");
        return;
    }
    if (st.id && st.id.startsWith("dng_server_minigame_")) {
        if (st.claimed) {
            g.ui?.toast?.("Simulación de este servidor ya completada");
            return;
        }
        const snap = {
            dungeon: g.dungeon,
            voxelMap: g.voxelMap,
            stations: g.stations,
            doors: g.doors,
            roomProps: g.roomProps,
            roomState: { ...g.roomState, cleared: true },
            arenaW: g.arenaW,
            arenaH: g.arenaH,
            arenaMode: g.arenaMode,
            scrollCamera: g.scrollCamera,
            returnPos: { x: st.x, y: st.y + 52 }
        };
        const cont = { mode: "server_return", snapshot: snap, stationId: st.id };
        const launch = () => startMinigameRoom(g, g.roomState?.floor || 1, g.roomState?.room || 1, cont);
        if (typeof g.runStageTransition === "function") {
            g.runStageTransition(
                { kicker: "SALA DE SERVIDORES", code: "BRECHA", name: "SIMULACIÓN DE VUELO", variant: "is-pasillo" },
                launch
            );
        } else {
            launch();
        }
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
    if (st.id === "minigame_exit") {
        const cont = st.continuation || g.minigame?.continuation || null;
        if (cont?.mode === "server_return" && cont.snapshot) {
            const snap = cont.snapshot;
            const restore = () => {
                g.clearRoomObjects?.();
                g.mode = "COMBAT";
                g.arenaMode = snap.arenaMode || "chess";
                g.dungeon = snap.dungeon;
                g.voxelMap = snap.voxelMap;
                g.stations = snap.stations || [];
                g.doors = snap.doors || [];
                g.roomProps = snap.roomProps || [];
                g.roomState = { ...snap.roomState, cleared: true };
                g.arenaW = snap.arenaW;
                g.arenaH = snap.arenaH;
                g.scrollCamera = Boolean(snap.scrollCamera);
                g.minigame = null;
                const term = g.stations.find((s) => s.id === cont.stationId);
                if (term) {
                    term.claimed = true;
                    term.color = "#6e7a8c";
                    term.shortLabel = "BRECHA COMPLETADA";
                    term.label = "DATOS EXTRAÍDOS";
                }
                g.ship.x = snap.returnPos?.x ?? 0;
                g.ship.y = snap.returnPos?.y ?? 0;
                g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;
                g.ship.angle = 0; g.ship.iFrames = 0.6;
                g.cam.x = g.ship.x; g.cam.y = g.ship.y;
                g.doorGraceTimer = 0.6;
                g.syncMobileButtons?.();
                g.syncHUD?.(true);
                g.syncCrtVisibility?.();
                if (typeof g.saveRunCheckpoint === "function") g.saveRunCheckpoint();
                openBoonPicker(g);
            };
            if (typeof g.runStageTransition === "function") {
                g.runStageTransition(
                    { kicker: "BRECHA COMPLETADA", code: "MEJORA", name: "REGRESO A SERVIDORES", variant: "is-pasillo" },
                    restore
                );
            } else {
                restore();
            }
            return;
        }
        if (cont?.mode === "theater") {
            goToTheaterActWithCurtain(g, cont.actNum || 2, { allowMinigame: false });
            return;
        }
        if (cont?.mode === "reality") {
            if (cont.partNum) {
                startRealityZone(g, { directEntry: false, partNum: cont.partNum });
            } else {
                goToRealityIntermission(g, cont.intermissionNum || 1);
            }
            return;
        }
        const nextFloor = cont?.nextFloor || g.roomState?.floor || 2;
        const nextRoom = cont?.nextRoom || Math.min(MAX_LEVELS_PER_ZONE, (g.roomState?.room || 1) + 1);
        const isBoss = Boolean(cont?.isBoss);
        if (cont?.reward && typeof g.enterPasillo === "function") {
            const door = {
                nextFloor,
                nextRoom,
                isBoss,
                reward: cont.reward
            };
            if (typeof g.runStageTransition === "function") {
                g.runStageTransition(getPasilloCardInfo(door), () => g.enterPasillo(door));
            } else {
                g.enterPasillo(door);
            }
        } else if (typeof g.runStageTransition === "function") {
            g.runStageTransition(
                getRoomCardInfo(nextFloor, nextRoom, isBoss),
                () => g.loadRoom(nextFloor, nextRoom, isBoss)
            );
        } else {
            g.loadRoom?.(nextFloor, nextRoom, isBoss);
        }
        return;
    }

    if (st.curiosityId) {
        const cur = REFUGIO_CURIOSITIES[st.curiosityId];
        if (!cur) return;
        if (!g.save.seenDialogues) g.save.seenDialogues = {};
        if (!g.save.seenDialogues[cur.id]) {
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
        const grantBoonAfter = ((ps.rewardType === "boon" || ps.saphyHasReward) && !ps.boonClaimed);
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
    if (st.id === "pasillo_shop") { openShopPanel(g, false, { roomId: null }); return; }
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

    if (g.save.unlockedSkills.includes(skillId)) {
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

    if (wep.specialUnlock) {
        g.audio?.playSfx?.("ui_error");
        g.ui?.showVN?.([{
            speaker: "OBSERVACIÓN",
            portrait: "none",
            meta: `ARMERÍA // ${wep.name.toUpperCase()}`,
            text: `Un pedestal sellado para el alineador óptico de fase. Pista de desbloqueo: ${wep.unlockHint || "requiere una reliquia única."}`
        }], `ARMERÍA // ${wep.name.toUpperCase()}`);
        return;
    }

    const zoneGate = canUnlockWeaponInZone(wep, g.save);
    if (!zoneGate.allowed) {
        g.audio.playSfx?.("ui_error");
        g.ui.toast(zoneGate.hint || `Arma exclusiva de Zona ${zoneGate.reqZone}`);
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
            if (unlockNewAchievements(g.save, g.run, g.events).length > 0) persistSave(g.save);
            g.audio.playSfx("weapon_unlock");
            g.r2d.spawnRing(st.x, st.y, "#e5c158", 74);
            g.r2d.spawnParticles(st.x, st.y, "#9ce6f2", 18, 175);
            rebuildRefugioStations(g);
            g.syncHUD(false);
            g.ui.toast(`¡${wep.name} desbloqueada y equipada!`);
        }
    });
}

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
                g.voxelMap.generateRefugioRoom(
                    Boolean(g.save.unlockedGreenhouse),
                    Boolean(g.save.unlockedWing),
                    true,
                    Boolean(g.save.metIntro),
                    Boolean(g.save.unlockedBestiary)
                );
                rebuildRefugioStations(g);
                g.audio.playSfx("seal");
                g.r2d.addFlash(0.24, "229, 193, 88");
                g.r2d.spawnRing(0, 278, "#e5c158", 110);
                g.r2d.spawnParticles(0, 278, "#9ce6f2", 18, 175);
                g.ui.toast("Compuerta de Zona de Descanso abierta");
            }, 560);
        };
        const onPanBack = () => { g.camPanTarget = null; };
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
