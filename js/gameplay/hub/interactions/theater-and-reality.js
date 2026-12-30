// Theater Camerino, Reality Nodes, Aftermath & Bestiary Interactions (100% DOM-free)

import { persistSave } from "../../../core/save.js";
import { openBoonPicker, openShopPanel } from "../panels.js";
import { pushPickupPulse } from "../../../ui/hud-and-scanner.js";
import { goToTheaterActWithCurtain, goToTheaterPrincessWithCurtain, getCamerinoDialogues } from "../../theater-mode.js";
import { getRealityNodeSaphyDialogue, getRealityNodeM3RLines, getRealityNodeAGiftBanter } from "../../../dialogue/story/reality.js";
import { getCamerinoSharedDialogue, getRealityNodeCSharedBanter } from "../../../dialogue/messages/saphy-m3r.js";
import { interactRealityStation } from "../../reality-mode.js";
import { interactBestiaryStation } from "../../bestiary-room.js";
import { interactAftermathStation } from "../../boss-aftermath.js";

export function tryInteractTheaterOrReality(g, st) {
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
        return true;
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
                }, { source: "saphy" });
            } : null,
            { inPerson: true, affinity: g.save.affinity || 0 }
        );
        return true;
    }
    if (st.id && st.id.startsWith("aftermath_")) {
        interactAftermathStation(g, st);
        return true;
    }
    if (st.id && (st.id.startsWith("reality_") || st.propKind?.startsWith("reality_"))) {
        interactRealityStation(g, st);
        return true;
    }
    if (st.id && st.id.startsWith("bestiary_")) {
        interactBestiaryStation(g, st);
        return true;
    }
    if (st.id === "cam_stage_door") {
        if (st.nextTarget === "princess" || (g.pasilloState?.intermission || 1) >= 3) {
            goToTheaterPrincessWithCurtain(g);
            return true;
        }
        const nextAct = (g.pasilloState?.intermission || 1) + 1;
        goToTheaterActWithCurtain(g, nextAct);
        return true;
    }
    if (st.id === "cam_saphy") {
        const num = g.pasilloState?.intermission || 1;
        if (!g.save.seenDialogues) g.save.seenDialogues = {};
        if (g.pasilloState?.hasM3R && !g.save.seenDialogues.saphy_m3r_camerino) {
            g.save.seenDialogues.saphy_m3r_camerino = true;
            persistSave(g.save);
            g.ui.showVN(getCamerinoSharedDialogue(num, g.save), "CAMERINO // SAPHYNIEL Y M3R", null, { inPerson: true, affinity: g.save.affinity || 0 });
            return true;
        }
        const lines = getCamerinoDialogues(num, g.save).saphy;
        g.ui.showVN(lines, "CAMERINO // SAPHYNIEL", null, { inPerson: true, affinity: g.save.affinity || 0 });
        return true;
    }
    if (st.id === "cam_m3r") {
        if (!g.pasilloState.shopGreeted) {
            const num = g.pasilloState?.intermission || 1;
            const intro = getCamerinoDialogues(num, g.save).m3r;
            g.ui.showVN(intro, "CAMERINO // UNIDAD-M3R", () => openShopPanel(g, true), { inPerson: true });
        } else {
            openShopPanel(g, true);
        }
        return true;
    }
    if (st.id === "cam_boon") {
        if (st.claimed) { g.ui.toast("Ya abriste el baúl de este intermedio"); return true; }
        st.claimed = true;
        st.label = "ABIERTO";
        g.audio.playSfx("chest_open");
        g.r2d.spawnRing(st.x, st.y, "#e5c158", 76);
        g.r2d.spawnParticles(st.x, st.y, "#ffe596", 14, 165);
        if (g.run) { g.run.gold += 18; pushPickupPulse("gold", "+18", "gold"); }
        openBoonPicker(g, null, { source: "module" });
        return true;
    }
    if (st.id === "cam_clue") {
        const num = g.pasilloState?.intermission || 1;
        const clueLines = getCamerinoDialogues(num, g.save).clue;
        g.ui.showVN(clueLines, num === 1 ? "CAMERINO // INVITACIONES" : (g.save?.theaterCleared ? "CAMERINO // PÁGINA FINAL" : "CAMERINO // LIBRETO"));
        return true;
    }
    if (st.id === "cam_extras") {
        const lines = getCamerinoDialogues(2, g.save).extras;
        g.ui.showVN(lines, "CAMERINO // TRAS LA CORTINA");
        return true;
    }
    return false;
}
