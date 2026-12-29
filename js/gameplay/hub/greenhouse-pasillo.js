// Greenhouse Garden Plots & Inter-Floor Pasillo Zones

import { VoxelMap } from "../../engine/voxel-map.js";
import { persistSave } from "../../core/save.js";
import { buildPasilloShopStock } from "../../data/catalog.js";
import {
    consumeSeedById, getAvailableSeedVarieties, getPlotHarvestRewards,
    rollSeedVariety, addSeedToSave, addTreeXp, getTreeStageInfo,
    GREENHOUSE_TREE_OFFER_COST, GREENHOUSE_TREE_OFFER_XP
} from "../../data/flowers.js";
import { triggerHaptic } from "../../core/touch-comfort.js";
import { GREENHOUSE_PLANTER_COORDS, GREENHOUSE_TREE_POS } from "../../data/greenhouse-sprites.js";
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

function spawnWateringCanFx(g, x, y, delay = 0) {
    if (!g) return;
    if (!Array.isArray(g.wateringFx)) g.wateringFx = [];
    g.wateringFx.push({ x, y, t: -delay, dur: 0.78 });
}

function handleTreeGrowth(g, xpGain) {
    const res = addTreeXp(g.save, xpGain);
    if (res.leveledUp) {
        g.audio?.playSfx?.("tree_bloom");
        g.r2d?.addFlash?.(0.22, res.newLevel >= 4 ? "217, 165, 255" : "156, 230, 242");
        g.r2d?.spawnRing?.(GREENHOUSE_TREE_POS.x, GREENHOUSE_TREE_POS.y, res.newLevel >= 4 ? "#d96bff" : "#9ce6f2", 128);
        g.r2d?.spawnParticles?.(GREENHOUSE_TREE_POS.x, GREENHOUSE_TREE_POS.y - 24, "#ffe28a", 24, 210);
        triggerHaptic("unlock", g.save?.settings);
        g.ui?.toast?.(`¡El Árbol de Flores creció a Nv.${res.newLevel}: ${res.info.name}!`, 3800);
    }
    return res;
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
    g.audio?.playSfx?.("plant_seed");
    const sx = g.nearestStation?.x ?? g.ship?.x ?? 0;
    const sy = g.nearestStation?.y ?? g.ship?.y ?? 0;
    g.r2d?.spawnParticles?.(sx, sy, planted.color, 12, 118);
    g.r2d?.spawnFloatText?.(sx, sy - 22, planted.name.replace("Semilla ", ""), planted.color, false);
    triggerHaptic("tap", g.save?.settings);
    g.ui?.toast?.(`${planted.name} plantada. Riégala para potenciar sus efectos en tu próximo intento.`);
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
        p.watered = true;
        persistSave(g.save);
        g.audio?.playSfx?.("water_pour");
        spawnWateringCanFx(g, sx, sy);
        g.r2d?.spawnParticles?.(sx, sy, "#9ce6f2", 12, 115);
        g.r2d?.spawnFloatText?.(sx, sy - 26, "REGADA", "#9ce6f2", false);
        triggerHaptic("tap", g.save?.settings);
        g.ui?.toast?.("Maceta regada (+crecimiento y bonos de variedad en tu próximo intento)");
    } else {
        const rw = getPlotHarvestRewards(p);
        const { spec } = rw;
        p.stage = 0; p.seedType = "luna"; p.watered = false; p.wasWatered = false;
        g.save.flores += rw.flores;
        g.save.petals = (g.save.petals || 0) + rw.petals;
        if (rw.tokens > 0) g.save.m3rTokens = (g.save.m3rTokens || 0) + rw.tokens;
        if (rw.regrowSeedId) addSeedToSave(g.save, rw.regrowSeedId, 1);
        if (rw.blessingId) g.save.greenhouseBlessing = rw.blessingId;
        if (rw.isRare) {
            if (!g.save.stats || typeof g.save.stats !== "object") g.save.stats = {};
            g.save.stats.rareHarvests = (g.save.stats.rareHarvests || 0) + 1;
        }
        handleTreeGrowth(g, rw.treeXp);
        persistSave(g.save);
        if (unlockNewAchievements(g.save, g.run, g.events).length > 0) persistSave(g.save);
        g.audio?.playSfx?.("harvest_flower", { rarity: spec.id });
        g.r2d?.spawnRing?.(sx, sy, spec.glowColor || spec.color, rw.isRare ? 84 : 68);
        g.r2d?.spawnParticles?.(sx, sy, spec.color, rw.isRare ? 22 : 16, rw.isRare ? 195 : 175);
        g.r2d?.spawnFloatText?.(sx, sy - 28, `+${rw.flores} ${rw.flores === 1 ? "Flor" : "Flores"}`, spec.color, rw.isRare);
        triggerHaptic(rw.isRare ? "heavy" : "tap", g.save?.settings);

        pushPickupPulse(rw.flores >= 5 ? "flower_pot" : (rw.flores >= 3 ? "flower_bundle" : "flower_simple"), `+${rw.flores}`, "flower");
        pushPickupPulse("petal", `+${rw.petals} PÉTALO${rw.petals > 1 ? "S" : ""}`, "petal");
        const extras = [`+${rw.petals} Pétalo${rw.petals > 1 ? "s" : ""}`, `+${rw.treeXp} XP Árbol`];
        if (rw.tokens > 0) {
            extras.push(`+${rw.tokens} Ficha M3R`);
            pushPickupPulse("token", `+${rw.tokens} FICHA`, "token");
        }
        if (rw.regrowSeedId) {
            extras.push("¡Rebrote: +1 Semilla Lunar!");
            pushPickupPulse("seed_luna", "+1 SEMILLA", "seed");
        }
        if (rw.blessingId === "aurora") extras.push("Bendición Aurora (+25 Oro)");
        if (rw.blessingId === "eclipse") extras.push("Bendición Eclipse (+6s Escudo)");
        g.ui?.toast?.(`Cosecha (${spec.name}): +${rw.flores} ${rw.flores === 1 ? "Flor" : "Flores"} · ${extras.join(" · ")}`, 3600);
    }
    rebuildRefugioStations(g);
    g.syncHUD?.(false);
}

export function offerToFlowerTree(g) {
    if (!g?.save || (g.save.flores || 0) < GREENHOUSE_TREE_OFFER_COST) {
        g?.ui?.toast?.(`Necesitas ${GREENHOUSE_TREE_OFFER_COST} Flores para nutrir el Árbol.`);
        return false;
    }
    g.save.flores -= GREENHOUSE_TREE_OFFER_COST;
    const res = handleTreeGrowth(g, GREENHOUSE_TREE_OFFER_XP);
    persistSave(g.save);
    if (!res.leveledUp) {
        g.audio?.playSfx?.("crystal");
        g.r2d?.spawnRing?.(GREENHOUSE_TREE_POS.x, GREENHOUSE_TREE_POS.y - 16, "#9ce6f2", 82);
        g.r2d?.spawnParticles?.(GREENHOUSE_TREE_POS.x, GREENHOUSE_TREE_POS.y - 24, "#e6f6ff", 14, 150);
    }
    g.ui?.toast?.(`Ofreciste ${GREENHOUSE_TREE_OFFER_COST} Flores (+${GREENHOUSE_TREE_OFFER_XP} XP al Árbol).`);
    rebuildRefugioStations(g);
    g.syncHUD?.(false);
    return true;
}

export function claimTreeDew(g) {
    if (!g?.save) return false;
    const info = getTreeStageInfo(g.save.greenhouseTree?.xp || 0);
    if (!info.hasDailyDew) return false;
    const curAttempt = Number(g.save.attempts) || 0;
    if ((g.save.greenhouseTree?.lastClaimAttempt ?? -1) === curAttempt) {
        g.ui?.toast?.("Ya recogiste el Rocío de este intento. Vuelve tras tu próxima incursión.");
        return false;
    }
    if (!g.save.greenhouseTree) g.save.greenhouseTree = { xp: 0, lastClaimAttempt: -1 };
    g.save.greenhouseTree.lastClaimAttempt = curAttempt;
    g.save.petals = (g.save.petals || 0) + 1;
    let seedMsg = "";
    if (info.dailyIncludesSeed) {
        const picked = rollSeedVariety(2 + (Math.random() < 0.22 ? 1 : 0), true);
        addSeedToSave(g.save, picked.id, 1);
        pushPickupPulse(picked.sprite || "seed_luna", "+1 SEMILLA", "seed");
        seedMsg = ` · +1 ${picked.name}`;
    }
    persistSave(g.save);
    g.audio?.playSfx?.("flower_rare");
    g.r2d?.spawnRing?.(GREENHOUSE_TREE_POS.x, GREENHOUSE_TREE_POS.y - 24, "#ffe28a", 96);
    g.r2d?.spawnParticles?.(GREENHOUSE_TREE_POS.x, GREENHOUSE_TREE_POS.y - 34, "#fff1b8", 18, 175);
    pushPickupPulse("petal", "+1 PÉTALO", "petal");
    g.ui?.toast?.(`Rocío del Árbol recogido: +1 Pétalo Lunar${seedMsg}`);
    rebuildRefugioStations(g);
    g.syncHUD?.(false);
    return true;
}

export function irrigateAllPlots(g) {
    if (!g?.save) return 0;
    const info = getTreeStageInfo(g.save.greenhouseTree?.xp || 0);
    if (!info.canIrrigateAll) return 0;
    let count = 0;
    const garden = g.save.garden || [];
    garden.forEach((p, idx) => {
        if (p && p.stage >= 1 && p.stage < 3 && !p.watered) {
            p.watered = true;
            const coord = GREENHOUSE_PLANTER_COORDS[idx];
            if (coord) spawnWateringCanFx(g, coord[0], coord[1], count * 0.08);
            count += 1;
        }
    });
    if (count === 0) {
        g.ui?.toast?.("No hay macetas secas que necesiten riego.");
        return 0;
    }
    g.irrigationPulse = 0.85;
    persistSave(g.save);
    g.audio?.playSfx?.("tree_irrigate");
    triggerHaptic("dash", g.save?.settings);
    g.ui?.toast?.(`Rocío de la Fuente: ${count} ${count === 1 ? "maceta regada" : "macetas regadas"}.`);
    rebuildRefugioStations(g);
    g.syncHUD?.(false);
    return count;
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
            pushPickupPulse(bonusSeed.sprite || "seed_luna", "+1", "seed");
            g.syncHUD?.(false);
        });
    }
}
