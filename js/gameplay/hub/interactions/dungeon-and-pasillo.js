// Dungeon Rooms, Minigame Exits & Pasillo Interactions (100% DOM-free)

import { persistSave, addInstability } from "../../../core/save.js";
import { maybeDropZoneSkillPart, startMonolithChallenge } from "../../combat.js";
import { MAX_LEVELS_PER_ZONE } from "../../dungeon-gen.js";
import { getRoomCardInfo, getPasilloCardInfo } from "../../../ui/menus.js";
import { getCorridorDialogue } from "../../../dialogue/corridors.js";
import { getSharedShopIntroDialogue } from "../../../dialogue/messages/saphy-m3r.js";
import { claimPasilloProp } from "../greenhouse-pasillo.js";
import { openBoonPicker, openShopPanel } from "../panels.js";
import { pushPickupPulse } from "../../../ui/hud-and-scanner.js";
import { goToTheaterActWithCurtain } from "../../theater-mode.js";
import { startRealityZone, goToRealityIntermission } from "../../reality-mode.js";
import { startMinigameRoom } from "../../minigame.js";

export function tryInteractDungeonStation(g, st) {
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
        return true;
    }
    if (st.id && st.id.startsWith("dng_treasure_")) {
        if (st.claimed) { g.ui.toast("Relicario de Saphyniel ya abierto"); return true; }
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
        openBoonPicker(g, null, { source: "module" });
        return true;
    }
    if (st.id === "dng_shop") {
        openShopPanel(g, false, { roomId: st.roomId ?? null });
        return true;
    }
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
            return true;
        }
        g.ui.showVN(
            getCorridorDialogue(zn, lv + 1, "shop", lv >= MAX_LEVELS_PER_ZONE, g.save, g.run),
            `ZONA ${zn} · NIVEL ${lv} // TIENDA`,
            null,
            { inPerson: true }
        );
        return true;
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
                }, { source: "saphy" });
            } : null,
            { inPerson: true }
        );
        return true;
    }
    if (st.id && (st.id.startsWith("dng_gh_a_") || st.id.startsWith("dng_gh_b_"))) {
        if (st.claimed) { g.ui.toast("Ya recolectaste este brote subterráneo"); return true; }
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
        return true;
    }
    if (st.id && st.id.startsWith("dng_monolith_")) {
        const rm = g.dungeon?.rooms.find((r) => r.id === st.roomId);
        if (st.claimed) {
            g.ui.toast(rm?.monolithState === "cleared" ? "Monolito superado" : "Monolito ya activado");
            return true;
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
        }, { source: "lunar" });
        return true;
    }
    if (st.id && st.id.startsWith("dng_rest_heal_")) {
        if (st.claimed) {
            g.ui?.toast?.("El núcleo de descanso ya fue utilizado en esta sala.");
            return true;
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
            return true;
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
        return true;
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
        return true;
    }
    if (st.id && st.id.startsWith("dng_server_minigame_")) {
        if (st.claimed) {
            g.ui?.toast?.("Simulación de este servidor ya completada");
            return true;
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
        return true;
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
        return true;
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
                openBoonPicker(g, null, { source: "module" });
            };
            if (typeof g.runStageTransition === "function") {
                g.runStageTransition(
                    { kicker: "BRECHA COMPLETADA", code: "MEJORA", name: "REGRESO A SERVIDORES", variant: "is-pasillo" },
                    restore
                );
            } else {
                restore();
            }
            return true;
        }
        if (cont?.mode === "theater") {
            goToTheaterActWithCurtain(g, cont.actNum || 2, { allowMinigame: false });
            return true;
        }
        if (cont?.mode === "reality") {
            if (cont.partNum) {
                startRealityZone(g, { directEntry: false, partNum: cont.partNum });
            } else {
                goToRealityIntermission(g, cont.intermissionNum || 1);
            }
            return true;
        }
        const nextFloor = cont?.nextFloor || g.roomState?.floor || 2;
        const nextRoom = cont?.nextRoom || Math.min(MAX_LEVELS_PER_ZONE, (g.roomState?.room || 1) + 1);
        const isBoss = Boolean(cont?.isBoss);
        if (cont?.reward && typeof g.enterPasillo === "function") {
            const door = { nextFloor, nextRoom, isBoss, reward: cont.reward };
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
        return true;
    }
    return false;
}

export function tryInteractPasilloStation(g, st) {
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
                }, { source: "saphy" });
            } : null,
            { inPerson: true }
        );
        return true;
    }
    if (st.id === "pasillo_shop") {
        openShopPanel(g, false, { roomId: null });
        return true;
    }
    if (st.id === "pasillo_boon") {
        if (st.claimed) { g.ui.toast("Calibración ya utilizada en este pasillo"); return true; }
        openBoonPicker(g, () => {
            st.claimed = true; st.label = "AGOTADA";
            g.saveRunCheckpoint(null, null, true);
        }, { source: "lunar" });
        return true;
    }
    if (st.id === "pasillo_reward") {
        if (st.claimed) { g.ui.toast("Ya reclamaste esta recompensa"); return true; }
        claimPasilloProp(g, st);
        return true;
    }
    if (st.id === "pasillo_next") {
        const ps = g.pasilloState;
        g.runStageTransition(
            getRoomCardInfo(ps.nextFloor, ps.nextRoom, ps.nextIsBoss),
            () => g.loadRoom(ps.nextFloor, ps.nextRoom, ps.nextIsBoss)
        );
        return true;
    }
    return false;
}
