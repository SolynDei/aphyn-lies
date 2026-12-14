// Hub Zones Module: Refugio Lunar, Lunar Invernadero (Garden), Pasillos, Saphyniel Hub, Armory, Escotilla & UNIDAD-M3R Shop

import { VoxelMap } from "../engine/voxel-map.js";
import { persistSave } from "../core/save.js";
import {
    SKILL_COOLDOWNS, GIFT_CATALOG, GIFT_IDS, PERMANENT_UPGRADES,
    BOONS_CATALOG, buildPasilloShopStock
} from "../data/catalog.js";
import { iconHtml } from "../ui/icons.js";
import { getRoomCardInfo } from "../ui/menus.js";
import { getIntroDialogue } from "../dialogue/prologue.js";
import { getRefugioHubGreeting, getReactiveRefugioDialogue, getFirstInvernaderoDialogue } from "../dialogue/refugio.js";
import { getCorridorDialogue, getFirstPasilloDialogue } from "../dialogue/corridors.js";
import { getFirstShopMeetingLines, getShopIntroLines, getShopReturnLines, getShopBrokeLines, getShopPurchaseLines } from "../dialogue/shop.js";

const SMALL_W = 575, SMALL_H = 315;
const PASILLO_W = 350, PASILLO_H = 255;
const INV_W = 460, INV_H = 265;

export function enterRefugio(g, triggerDialogue = false, fromInvernadero = false) {
    g.mode = "REFUGIO";
    g.arenaMode = "refugio";
    g.clearActiveRun();
    g.run = null;
    g.ship.dead = false;
    g.deathSeq = null;
    g.arenaW = SMALL_W; g.arenaH = SMALL_H;
    g.scrollCamera = false;
    g.cam.x = 0; g.cam.y = 0;
    g.voxelMap = new VoxelMap(SMALL_W, SMALL_H, 10);
    g.voxelMap.generateRefugioRoom();
    g.clearRoomObjects();
    g.audio.playBgm("refugio");
    g.pasilloState = null;

    if (fromInvernadero) {
        g.ship.x = 420; g.ship.y = -110; g.ship.angle = -Math.PI / 2;
    } else {
        g.ship.x = 0; g.ship.y = 148; g.ship.angle = 0;
    }
    g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;
    g.ship.shieldTimer = 0;
    g.ship.offCd = 0; g.ship.defCd = 0;
    g.doorGraceTimer = 0.65;

    g.stations = [
        { id: "portal", propKind: "stairs", icon: "portal", x: 0, y: -258, color: "#f4f2ea", shortLabel: "ESCALERAS AL BÚNKER", label: "DESCENDER AL BÚNKER" },
        { id: "saphyniel", propKind: "saphy", icon: "saphy", x: -335, y: -206, color: "#dcd6c2", shortLabel: "PANTALLA · SAPHYNIEL", label: "TRANSMISIÓN · OBSEQUIOS · SOBORNO" },
        { id: "flowers", propKind: "flower_chute", icon: "flower", x: -546, y: -92, color: "#9ce6f2", shortLabel: "ESCOTILLA DE FLORES", label: "ENTREGAR FLORES A SAPHY · MEJORAS" },
        { id: "greenhouse_door", propKind: "greenhouse_door", icon: "flower", x: 548, y: -110, color: "#9ce6f2", shortLabel: "PUERTA AL INVERNADERO", label: `SEMILLAS: ${g.save.seeds || 0} · CULTIVAR FLORES` },
        { id: "armory", propKind: "armory_door", unlocked: g.save.unlockedWing, icon: g.save.unlockedWing ? "railgun" : "lock", x: 548, y: 110, color: g.save.unlockedWing ? "#f4f2ea" : "#8b8d9e", shortLabel: g.save.unlockedWing ? "PUERTA A LA ARMERÍA" : "ARMERÍA SELLADA", label: g.save.unlockedWing ? "ARMAS Y HABILIDAD EQUIPADA" : "REQ: 6 FLORES O 2 AFINIDAD" }
    ];

    document.getElementById("boss-bar-wrap").classList.add("hidden");
    g.syncMobileButtons();
    g.syncHUD(true);
    g.syncCrtVisibility();

    if (triggerDialogue) {
        if (!g.save.metIntro) {
            g.save.metIntro = true;
            persistSave(g.save);
            g.ui.showVN(getIntroDialogue(), "REFUGIO // PRIMER ENCUENTRO");
        } else if (g.save.lastDeath || g.save.titleSecretFound || g.save.stats?.saphyCameraEgg || (g.save.stats?.lampsBroken || 0) >= 6) {
            g.ui.showVN(getReactiveRefugioDialogue(g.save, false), `REFUGIO // INTENTO #${Math.max(1, g.save.attempts)}`);
            g.save.lastDeath = null;
            persistSave(g.save);
        }
    }
}

export function enterInvernadero(g) {
    g.mode = "INVERNADERO";
    g.arenaMode = "invernadero";
    g.arenaW = INV_W; g.arenaH = INV_H;
    g.scrollCamera = false;
    g.cam.x = 0; g.cam.y = 0;
    g.voxelMap = new VoxelMap(INV_W, INV_H, 10);
    g.voxelMap.generateInvernaderoRoom();
    g.clearRoomObjects();
    g.audio.playBgm("invernadero");

    g.ship.x = -235; g.ship.y = 0;
    g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;
    g.ship.angle = Math.PI / 2;
    g.doorGraceTimer = 0.65;

    rebuildInvernaderoStations(g);
    document.getElementById("boss-bar-wrap").classList.add("hidden");
    g.syncMobileButtons();
    g.syncHUD(true);
    g.syncCrtVisibility();

    if (!g.save.seenDialogues) g.save.seenDialogues = {};
    if (!g.save.seenDialogues.first_invernadero) {
        g.save.seenDialogues.first_invernadero = true;
        persistSave(g.save);
        g.ui.showVN(getFirstInvernaderoDialogue(), "INVERNADERO // PRIMERA VISITA");
    }
}

export function rebuildInvernaderoStations(g) {
    const coords = [[-40, -68], [180, -68], [-40, 68], [180, 68], [18, 148], [124, 148]];
    g.stations = [
        { id: "inv_exit", propKind: "greenhouse_door", icon: "portal", x: -432, y: 0, color: "#f4f2ea", shortLabel: "VOLVER AL REFUGIO", label: "TÚNEL DE REGRESO" }
    ];
    const garden = g.save.garden || [];
    coords.forEach(([px, py], idx) => {
        const p = garden[idx] || { stage: 0, watered: false };
        let sub = `VACÍA · SEMILLAS: ${g.save.seeds || 0}`, col = "#dcd6c2";
        if (p.stage === 1) sub = p.watered ? "SEMILLA REGADA (CRECE AL BAJAR)" : "SEMILLA PLANTADA · REGAR";
        else if (p.stage === 2) { sub = p.watered ? "BROTE REGADO (CASI LISTO)" : "BROTE LUNAR · REGAR"; col = "#98dbab"; }
        else if (p.stage >= 3) { sub = "FLOR LUNAR MADURA · COSECHAR"; col = "#9ce6f2"; }
        g.stations.push({
            id: `inv_plot_${idx}`, plotIdx: idx, propKind: "planter",
            stage: p.stage, watered: p.watered, icon: "flower", x: px, y: py,
            color: col, shortLabel: `MACETA #${idx + 1}`, label: sub
        });
    });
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
    rebuildInvernaderoStations(g);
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
    g.ship.dead = false;
    g.deathSeq = null;
    g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;
    g.ship.angle = 0; g.ship.shieldTimer = 0;

    const nextShort = door.isBoss ? (door.nextFloor < 3 ? "TABLERO DEL JEFE" : "TRONO DE APHYL") : `PISO ${door.nextFloor} · SALA ${door.nextRoom}/5`;
    const nextSub = door.isBoss ? "ENCUENTRO DE JEFE" : "SIGUIENTE FASE";

    g.stations = [
        { id: "pasillo_next", propKind: "portal", icon: door.isBoss ? "crown" : "portal", x: 0, y: -g.arenaH + 50, color: door.isBoss ? "#ff3b4e" : "#f4f3ec", shortLabel: nextShort, label: nextSub }
    ];

    if (rw === "boon") {
        g.stations.push({
            id: "pasillo_saphy", propKind: "saphy", icon: "saphy", x: 0, y: 12, color: "#e5c158",
            shortLabel: "SAPHYNIEL", label: alreadyClaimed ? "HABLAR CON SAPHYNIEL" : "HABLAR · RECIBIR BENDICIÓN"
        });
    } else {
        g.stations.push({ id: "pasillo_saphy", propKind: "saphy", icon: "saphy", x: -162, y: 12, color: "#e5c158", shortLabel: "SAPHYNIEL", label: "HABLAR EN EL PASILLO" });
        if (rw === "shop") {
            g.stations.push({ id: "pasillo_shop", propKind: "shop", icon: "shop", x: 162, y: 12, color: "#dad4bb", shortLabel: "UNIDAD-M3R · TIENDA", label: "HABLAR CON EL ROBOT VENDEDOR" });
        } else if (rw === "flower") {
            g.stations.push({ id: "pasillo_reward", rewardKind: "flower", propKind: "vase", icon: "flower", x: 162, y: 12, color: "#6ee7ff", shortLabel: "FLORERO DE CRISTAL", label: alreadyClaimed ? "RECLAMADO" : "RECOGER +2 FLORES", claimed: alreadyClaimed });
        } else {
            g.stations.push({ id: "pasillo_reward", rewardKind: "gold", propKind: "chest", icon: "gold", x: 162, y: 12, color: "#e5c158", shortLabel: "COFRE DE ORO", label: alreadyClaimed ? "RECLAMADO" : "ABRIR (+25 ORO)", claimed: alreadyClaimed });
        }
    }

    document.getElementById("boss-bar-wrap").classList.add("hidden");
    g.syncMobileButtons();
    g.syncHUD(true);
    g.syncCrtVisibility();

    if (!g.save.seenDialogues) g.save.seenDialogues = {};
    if (!g.save.seenDialogues.first_pasillo) {
        g.save.seenDialogues.first_pasillo = true;
        persistSave(g.save);
        g.ui.showVN(getFirstPasilloDialogue(), `PASILLO // PISO ${door.nextFloor}`, null, { inPerson: true });
    }
}

export function interactStation(g, st) {
    if (st.id === "portal") {
        g.runStageTransition(getRoomCardInfo(1, 1, false), () => g.startRun());
        return;
    }
    if (st.id === "saphyniel") { openSaphynielPanel(g); return; }
    if (st.id === "flowers") { openFlowersPanel(g); return; }
    if (st.id === "greenhouse_door") { g.runRoomGlitchTransition(() => enterInvernadero(g)); return; }
    if (st.id === "inv_exit") { g.runRoomGlitchTransition(() => enterRefugio(g, false, true)); return; }
    if (typeof st.plotIdx === "number") { interactGardenPlot(g, st.plotIdx); return; }
    if (st.id === "armory") { openArmoryPanel(g); return; }
    if (st.id === "pasillo_saphy") {
        const ps = g.pasilloState;
        const grantBoonAfter = (ps.rewardType === "boon" && !ps.boonClaimed);
        g.ui.showVN(
            getCorridorDialogue(ps.floor, ps.nextRoom, ps.rewardType, ps.nextIsBoss, g.save),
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

export function openSaphynielPanel(g) {
    const giftCount = g.save.gifts.length;
    const bribeText = g.save.bribeActive ? "Ofrecer 3 Flores (Soborno activo)" : `Ofrecer 3 Flores (${g.save.flores}/3)`;
    const greet = getRefugioHubGreeting(g.save);

    g.ui.showVN([{
        speaker: "SAPHYNIEL",
        portrait: greet.portrait,
        text: greet.text,
        choices: [
            {
                label: "Hablar con Saphyniel",
                onPick: () => setTimeout(() => g.ui.showVN(getReactiveRefugioDialogue(g.save, true), `SAPHYNIEL // AFINIDAD ${g.save.affinity}`), 10)
            },
            {
                label: bribeText,
                onPick: () => {
                    if (g.save.bribeActive) {
                        setTimeout(() => g.ui.showVN([{ speaker: "SAPHYNIEL", portrait: "smug", text: "Ya tenemos un trato activo para tu próximo descenso. No seas impaciente." }], "SOBORNO ACTIVO"), 10);
                        return;
                    }
                    if (g.save.flores < 3) {
                        setTimeout(() => g.ui.showVN([{ speaker: "SAPHYNIEL", portrait: "deadpan", text: "¿Sin 3 Flores? Qué decepción... cultiva algunas en el Invernadero o tráemelas del Búnker primero." }], "FLORES INSUFICIENTES"), 10);
                        return;
                    }
                    g.save.flores -= 3; g.save.bribeActive = true;
                    g.save.stats.flowersGiven = (g.save.stats.flowersGiven || 0) + 3;
                    persistSave(g.save); g.syncHUD(); g.audio.playSfx("crystal");
                    setTimeout(() => g.ui.showVN([{ speaker: "SAPHYNIEL", portrait: "excited", text: "Hmm... qué aroma tan dulce tienen estas Flores. Trato hecho: en tu siguiente descenso empezarás con +25% de daño." }], "SOBORNO ACEPTADO"), 10);
                }
            },
            {
                label: `Regalar un Obsequio (${giftCount})`,
                onPick: () => {
                    if (giftCount <= 0) {
                        setTimeout(() => g.ui.showVN([{ speaker: "SAPHYNIEL", portrait: "confused", text: "¿Con las manos vacías? Si encuentras algún Obsequio en el Búnker, vuelve a llamarme." }], "SIN OBSEQUIOS"), 10);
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
            tagHtml: `${iconHtml("gift")} OBSEQUIO (x${count}) · +${gift.hearts} AFINIDAD`,
            title: `Regalar ${gift.name}`, desc: gift.desc,
            costHtml: `${iconHtml("heart")} +${gift.hearts} AFINIDAD`,
            onSelect: () => {
                const idx = g.save.gifts.indexOf(id);
                if (idx >= 0) g.save.gifts.splice(idx, 1);
                g.save.affinity += gift.hearts;
                persistSave(g.save); g.syncHUD(); g.ui.closePanel(); g.audio.playSfx("seal");
                g.ui.showVN([{ speaker: "SAPHYNIEL", portrait: gift.portrait || "happy", text: gift.reaction }], `AFINIDAD +${gift.hearts}`);
            }
        });
    });
    g.ui.openPanel({
        kicker: `${iconHtml("gift")} ELEGIR OBSEQUIO · AFINIDAD ${g.save.affinity}`,
        title: "ENTREGAR OBSEQUIO", desc: "Selecciona qué Obsequio quieres enviarle a Saphyniel.", cards
    });
}

export function openFlowersPanel(g) {
    const cards = PERMANENT_UPGRADES.map((u) => {
        const lvl = g.save.upgrades[u.key] || 0;
        const maxed = lvl >= u.maxLevel;
        const cost = u.baseCost + lvl * 3;
        return {
            tagHtml: `${iconHtml("flower")} NIVEL ${lvl}/${u.maxLevel}`,
            title: u.title, desc: u.desc,
            costHtml: maxed ? "NIVEL MÁXIMO" : `${iconHtml("flower")} ${cost} FLORES`,
            disabled: maxed || g.save.flores < cost,
            onSelect: () => {
                g.save.flores -= cost;
                g.save.upgrades[u.key] = lvl + 1;
                g.save.stats.flowersGiven = (g.save.stats.flowersGiven || 0) + cost;
                persistSave(g.save); g.syncHUD(); g.audio.playSfx("crystal");
                g.ui.toast(`${u.title} mejorado (Nv. ${lvl + 1})`);
                openFlowersPanel(g);
            }
        };
    });
    g.ui.openPanel({
        kicker: `${iconHtml("flower")} ESCOTILLA DE FLORES · ${g.save.flores} FLORES`,
        title: "ESCOTILLA DE MEJORAS", desc: "Envía tus Flores por la rendija hacia el otro lado. Saphyniel enviará mejoras permanentes para tu nave.", cards
    });
}

export function openArmoryPanel(g) {
    if (!g.save.unlockedWing) {
        if (g.save.flores >= 6 || g.save.affinity >= 2) {
            g.ui.openPanel({
                kicker: "ARMERÍA // ALA DEL REFUGIO", title: "DESBLOQUEAR ARMERÍA",
                desc: "Abre la Armería usando 6 Flores (o gratis si ya tienes 2 de afinidad con Saphyniel).",
                cards: [{
                    tagHtml: `${iconHtml("flower")} DESBLOQUEO PERMANENTE`,
                    title: "Abrir Armería del Refugio",
                    desc: "Recibes +1 corazón máximo permanente y acceso rápido para equipar armas y habilidades.",
                    costHtml: g.save.affinity >= 2 ? `${iconHtml("heart")} GRATIS (2 AFINIDAD)` : `${iconHtml("flower")} 6 FLORES`,
                    onSelect: () => {
                        if (g.save.affinity < 2) g.save.flores -= 6;
                        g.save.unlockedWing = true; persistSave(g.save);
                        g.ui.closePanel(); g.audio.playSfx("seal");
                        enterRefugio(g, false); g.ui.toast("Armería del Refugio desbloqueada");
                    }
                }]
            });
        } else g.ui.toast("Armería sellada · Necesitas 6 Flores o 2 de afinidad");
        return;
    }
    const curSk = g.getEquippedSkill();
    g.ui.openPanel({
        kicker: `${iconHtml("railgun")} ARMERÍA DEL REFUGIO`, title: "EQUIPAMIENTO DE NAVE",
        desc: "Elige tu habilidad equipada para Clic Derecho. Cada habilidad tiene su propia velocidad de recarga en combate.",
        cards: [
            {
                tagHtml: `${iconHtml("railgun")} OFENSIVA · ${SKILL_COOLDOWNS.railgun}s`,
                title: "Railgun Perforadora",
                desc: "Dispara un haz en línea recta que atraviesa enemigos y calcina muros de píxeles.",
                costHtml: curSk === "railgun" ? "EQUIPADA" : "EQUIPAR",
                disabled: curSk === "railgun",
                onSelect: () => { g.save.equippedSkill = "railgun"; persistSave(g.save); g.audio.playSfx("crystal"); g.syncHUD(false); openArmoryPanel(g); }
            },
            {
                tagHtml: `${iconHtml("shield")} DEFENSIVA · ${SKILL_COOLDOWNS.shield}s`,
                title: "Escudo Fase",
                desc: "Barrera invulnerable temporal que destruye balas enemigas + impulso direccional.",
                costHtml: curSk === "shield" ? "EQUIPADA" : "EQUIPAR",
                disabled: curSk === "shield",
                onSelect: () => { g.save.equippedSkill = "shield"; persistSave(g.save); g.audio.playSfx("crystal"); g.syncHUD(false); openArmoryPanel(g); }
            }
        ]
    });
}

export function openBoonPicker(g, onDone = null) {
    const picks = [...BOONS_CATALOG].sort(() => Math.random() - 0.5).slice(0, 3);
    g.ui.openPanel({
        kicker: `${iconHtml("boon")} BENDICIÓN DE SAPHYNIEL`,
        title: "ELIGE UNA BENDICIÓN",
        desc: "«Toma una y procura no desperdiciarla en la siguiente sala.»",
        allowClose: false,
        cards: picks.map((b) => ({
            tagHtml: `${iconHtml("boon")} ${b.tag}`, title: b.title, desc: b.desc,
            onSelect: () => {
                b.apply(g.run, g.save); g.run.boons.push(b.title);
                persistSave(g.save); g.syncHUD(); g.ui.closePanel();
                onDone?.(); g.ui.toast(`Bendición: ${b.title}`);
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
                const brokeLines = getShopBrokeLines(g.run.gold, item.cost, ps.shopBrokeCommented);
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
            getFirstShopMeetingLines(),
            "TIENDA // PRIMER CONTACTO",
            () => openShopPanel(g, true),
            { inPerson: true }
        );
        return;
    }
    g.ui.showVN(getShopIntroLines(goldNow, choices), `UNIDAD-M3R // ${goldNow} ORO`, null, { inPerson: true });
}
