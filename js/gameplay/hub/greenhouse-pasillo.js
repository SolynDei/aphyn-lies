// Greenhouse Garden Plots & Inter-Floor Pasillo Zones

import { VoxelMap } from "../../engine/voxel-map.js";
import { persistSave } from "../../core/save.js";
import { buildPasilloShopStock } from "../../data/catalog.js";
import { consumeSeedById, getAvailableSeedVarieties, getPlotHarvestYield, rollSeedVariety, addSeedToSave } from "../../data/flowers.js";
import { openSeedPickerPanel } from "./panels.js";
import { unlockNewAchievements } from "../../data/achievements.js";
import { getFirstPasilloDialogue } from "../../dialogue/corridors.js";
import { enterRefugio, rebuildRefugioStations, updateRefugioZoneContext } from "./refugio.js";
import { pushPickupPulse } from "../../ui/hud-and-scanner.js";
import { resetIntermissionGuests, decideIntermissionGuests } from "./intermission-guests.js";

const PASILLO_W = 350, PASILLO_H = 255;

export function enterInvernadero(g) {
    g.save.unlockedGreenhouse = true;
    persistSave(g.save);
    enterRefugio(g, false, false);
    g.ship.x = 520; g.ship.y = -280;
    g.cam.x = g.ship.x; g.cam.y = g.ship.y;
    updateRefugioZoneContext(g);
}

export function plantSeedInPlot(g, idx, varietyId) {
    const p = g?.save?.garden?.[idx];
    if (!p || p.stage !== 0) return false;
    const planted = consumeSeedById(g.save, varietyId);
    if (!planted) return false;
    p.stage = 1;
    p.seedType = planted.id;
    p.watered = false;
    p.wasWatered = false;
    persistSave(g.save);
    g.audio?.playSfx?.("pickup");
    const sx = g.nearestStation?.x ?? g.ship?.x ?? 0;
    const sy = g.nearestStation?.y ?? g.ship?.y ?? 0;
    g.r2d?.spawnParticles?.(sx, sy, planted.color, 10, 115);
    g.ui?.toast?.(`${planted.name} plantada. Crecerá con tu próximo intento.`);
    rebuildRefugioStations(g);
    g.syncHUD?.(false);
    return true;
}

export function interactGardenPlot(g, idx) {
    const p = g?.save?.garden?.[idx];
    if (!p) return;
    const sx = g.nearestStation?.x ?? g.ship?.x ?? 0;
    const sy = g.nearestStation?.y ?? g.ship?.y ?? 0;
    if (p.stage === 0) {
        const avail = getAvailableSeedVarieties(g.save);
        if (avail.length === 0) {
            g.ui?.toast?.("No tienes Semillas. Encuentra más en los cofres del Búnker.");
            return;
        }
        if (avail.length === 1) {
            plantSeedInPlot(g, idx, avail[0].spec.id);
            return;
        }
        openSeedPickerPanel(g, idx, (chosenId) => plantSeedInPlot(g, idx, chosenId));
        return;
    } else if (p.stage < 3) {
        if (p.watered) { g.ui?.toast?.("Ya está regada. Crecerá más rápido tras tu próximo intento."); return; }
        p.watered = true; persistSave(g.save); g.audio?.playSfx?.("crystal");
        g.r2d?.spawnParticles?.(sx, sy, "#9ce6f2", 10, 120);
        g.ui?.toast?.("Maceta regada (+crecimiento y cosecha extra en tu próximo intento)");
    } else {
        const { spec, amount: yieldFlores } = getPlotHarvestYield(p);
        p.stage = 0; p.seedType = "luna"; p.watered = false; p.wasWatered = false;
        g.save.flores += yieldFlores;
        g.save.petals = (g.save.petals || 0) + 1;
        if (spec?.id === "aurora" || spec?.id === "eclipse") {
            if (!g.save.stats || typeof g.save.stats !== "object") g.save.stats = {};
            g.save.stats.rareHarvests = (g.save.stats.rareHarvests || 0) + 1;
        }
        const isRare = spec?.id === "aurora" || spec?.id === "eclipse";
        persistSave(g.save);
        if (unlockNewAchievements(g.save, g.run, g.events).length > 0) persistSave(g.save);
        g.audio?.playSfx?.(isRare ? "flower_rare" : "seal");
        g.r2d?.spawnRing?.(sx, sy, spec.color, 68);
        g.r2d?.spawnParticles?.(sx, sy, spec.color, 16, 175);
        pushPickupPulse("flower", `+${yieldFlores}`, "flower");
        pushPickupPulse("flower", "+1 PÉTALO", "gift");
        g.ui?.toast?.(`Cosecha (${spec.name}): +${yieldFlores} ${yieldFlores === 1 ? "Flor" : "Flores"} · +1 Pétalo Lunar`);
    }
    rebuildRefugioStations(g);
    g.syncHUD?.(false);
}

export function enterPasillo(g, door, alreadyClaimed = false) {
    g.mode = "PASILLO";
    g.arenaMode = "pasillo";
    g.deux = null;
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
        shopStock: buildPasilloShopStock(g.run?.pactShopMult || 1),
        shopGreeted: false, shopBrokeCommented: false
    };
    g.saveRunCheckpoint("pasillo", { ...door, reward: rw }, alreadyClaimed);

    g.ship.x = 0; g.ship.y = g.arenaH - 58;
    g.ship.dead = false; g.deathSeq = null;
    g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;
    g.ship.angle = 0; g.ship.shieldTimer = 0;

    const nextShort = door.isBoss ? (door.nextFloor < 3 ? "TABLERO DEL JEFE" : "TRONO DE APHYN") : `PISO ${door.nextFloor} · SALA ${door.nextRoom}/5`;
    const nextSub = door.isBoss ? "ENCUENTRO DE JEFE" : "SIGUIENTE FASE";

    g.stations = [
        { id: "pasillo_next", propKind: "portal", icon: door.isBoss ? "crown" : "portal", x: 0, y: -g.arenaH + 50, color: door.isBoss ? "#ff3b4e" : "#f4f3ec", shortLabel: nextShort, label: nextSub }
    ];

    const hasLocator = Boolean(g.save.refugioQuest?.locatorGiven);
    if (door.nextRoom <= 2) resetIntermissionGuests(g.run, `z${door.nextFloor || 1}`);
    const slot = Math.max(1, Math.min(3, (door.nextRoom || 2) - 1));
    const { hasM3R, hasSaphy, saphyHasReward } = decideIntermissionGuests(g.run, slot, 3, { saphyAllowed: hasLocator, scope: `z${door.nextFloor || 1}` });
    const showSaphy = hasLocator && hasSaphy;
    g.pasilloState.hasM3R = Boolean(hasM3R);
    g.pasilloState.hasSaphy = Boolean(showSaphy);
    g.pasilloState.saphyHasReward = Boolean(showSaphy && (rw === "boon" || saphyHasReward));

    if (rw === "boon") {
        if (showSaphy) {
            g.stations.push({
                id: "pasillo_saphy", propKind: "saphy", icon: "saphy", x: hasM3R ? -162 : 0, y: 12, color: "#e5c158",
                shortLabel: "SAPHYNIEL", label: alreadyClaimed ? "HABLAR CON SAPHYNIEL" : "HABLAR · RECIBIR BENDICIÓN"
            });
        } else {
            g.stations.push({
                id: "pasillo_boon", propKind: "portal", icon: "boon", x: hasM3R ? -162 : 0, y: 12, color: "#e5c158",
                shortLabel: "CONSOLA DE CALIBRACIÓN", label: alreadyClaimed ? "AGOTADA" : "RECIBIR BENDICIÓN", claimed: alreadyClaimed
            });
        }
        if (hasM3R) {
            g.stations.push({ id: "pasillo_shop", propKind: "shop", icon: "shop", x: 162, y: 12, color: "#dad4bb", shortLabel: "UNIDAD-M3R · TIENDA", label: "HABLAR CON EL ROBOT VENDEDOR" });
        }
    } else {
        if (showSaphy) {
            g.stations.push({ id: "pasillo_saphy", propKind: "saphy", icon: "saphy", x: -162, y: 12, color: "#e5c158", shortLabel: "SAPHYNIEL", label: "HABLAR EN EL PASILLO" });
        }
        if (hasM3R) {
            g.stations.push({ id: "pasillo_shop", propKind: "shop", icon: "shop", x: showSaphy ? 162 : 0, y: 12, color: "#dad4bb", shortLabel: "UNIDAD-M3R · TIENDA", label: "HABLAR CON EL ROBOT VENDEDOR" });
        } else if (rw === "flower") {
            g.stations.push({ id: "pasillo_reward", rewardKind: "flower", propKind: "vase", icon: "flower", x: showSaphy ? 162 : 0, y: 12, color: "#6ee7ff", shortLabel: "FLORERO DE CRISTAL", label: alreadyClaimed ? "RECLAMADO" : "RECOGER +2 FLORES", claimed: alreadyClaimed });
        } else {
            g.stations.push({ id: "pasillo_reward", rewardKind: "gold", propKind: "chest", icon: "gold", x: showSaphy ? 162 : 0, y: 12, color: "#e5c158", shortLabel: "COFRE DE ORO", label: alreadyClaimed ? "RECLAMADO" : "ABRIR (+25 ORO)", claimed: alreadyClaimed });
        }
    }

    const rq = g.save.refugioQuest || {};
    if (g.save.metIntro && !rq.cableFound && !rq.cableInstalled) {
        g.stations.push({
            id: "quest_cable", propKind: "quest_cable", icon: "scan", x: -125, y: 92,
            color: "#9ce6f2", shortLabel: "CABLE DE ENERGÍA",
            label: "RECOGER (INDISPENSABLE PARA EL REFUGIO)"
        });
    }

    g.events?.emit?.("boss:presentationReset");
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

export function claimPasilloProp(g, st) {
    st.claimed = true; st.label = "RECLAMADO";
    g.saveRunCheckpoint(null, null, true);
    g.audio.playSfx("crystal");
    g.r2d.spawnRing(st.x, st.y, st.color, 72);
    g.r2d.spawnParticles(st.x, st.y, st.color, 14, 175);

    if (st.rewardKind === "gold") {
        for (let k = 0; k < 5; k++) {
            g.r2d.spawnTeleportOrb(st.x, st.y, "gold", "#e5c158", () => { g.run.gold += 5; g.audio.playSfx("pickup_gold"); g.syncHUD(false); });
        }
        g.ui.toast("Cofre abierto: +25 Oro");
    } else if (st.rewardKind === "flower") {
        for (let k = 0; k < 2; k++) {
            g.r2d.spawnTeleportOrb(st.x, st.y, "flower", "#6ee7ff", () => { g.save.flores += 1; persistSave(g.save); g.audio.playSfx("pickup_flower"); g.syncHUD(false); });
        }
        g.ui.toast("Florero recogido: +2 Flores");
    }

    if ((st.rewardKind === "gold" || st.rewardKind === "flower") && Math.random() < 0.28) {
        const bonusSeed = rollSeedVariety(g.pasilloState?.floor || 1, false);
        g.r2d?.spawnTeleportOrb?.(st.x, st.y, "seed", bonusSeed.color, () => {
            addSeedToSave(g.save, bonusSeed.id, 1);
            persistSave(g.save);
            g.audio?.playSfx?.("pickup");
            pushPickupPulse("seed", "+1", "seed");
            g.syncHUD?.(false);
        });
    }
}
