// Props & Architecture Render Layer Dispatcher & Barrel (js/engine/render-layers/props.js)

import { drawLowPolyCube } from "./entities.js";
import { drawRewardChest } from "./props/fixtures.js";
import {
    drawArmoryPedestalProp, drawWildForageProp, drawMonolithAltarProp, drawPactAltarProp
} from "./props/stations-armory.js";
import {
    drawPlanterProp, drawStairsProp, drawFlowerChuteProp,
    drawCuriosityProp, drawSaphyStationProp
} from "./props/stations-refugio.js";
import {
    drawRealityPillarProp, drawRealityExitProp,
    drawRealityPortalArch, drawRealityInterProps
} from "./props/reality-props.js";

export {
    drawCornerCameras, drawCombatCameraRecDots, drawWallLamps,
    drawDoors, drawSecretAlcoveCache, drawRewardChest,
    drawDungeonGates, drawFloorInteractables, drawExplosiveBarrels
} from "./props/fixtures.js";

export function drawStationProp(ctx, st, nowSec, sprites) {
    ctx.save();
    ctx.translate(st.x, st.y);
    const bob = Math.sin(nowSec * 3 + st.x * 0.02) * 2.5;
    const kind = st.propKind || "monolith";

    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.fillRect(-20, 14, 40, 10);

    if (kind === "chest") {
        ctx.restore();
        drawRewardChest(ctx, st.x, st.y, Boolean(st.claimed), nowSec);
        return;
    }

    if (kind === "vase") {
        ctx.fillStyle = "#1d2530";
        ctx.strokeStyle = "#dad4bb";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-10, 14); ctx.lineTo(10, 14); ctx.lineTo(14, 2); ctx.lineTo(7, -8); ctx.lineTo(-7, -8); ctx.lineTo(-14, 2);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        if (!st.claimed) {
            ctx.translate(0, -14 + bob * 0.5);
            ctx.fillStyle = "#6ee7ff";
            for (let k = 0; k < 4; k++) {
                ctx.save();
                ctx.rotate(k * Math.PI / 2 + nowSec * 0.6);
                ctx.fillRect(-3, -10, 6, 8);
                ctx.restore();
            }
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(-3, -3, 6, 6);
        }
        ctx.restore();
        return;
    }

    if (kind === "shop") {
        ctx.fillStyle = "#181a24";
        ctx.strokeStyle = "#d8b458";
        ctx.lineWidth = 2.2;
        ctx.fillRect(-28, 2, 56, 16);
        ctx.strokeRect(-28, 2, 56, 16);
        ctx.fillStyle = "#d8b458";
        ctx.fillRect(-28, 0, 56, 4);
        if (sprites.robot?.complete && sprites.robot.naturalWidth > 0) {
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(sprites.robot, -22, -38 + bob * 0.5, 44, 44);
        } else {
            ctx.fillStyle = "#f4f2ea";
            ctx.fillRect(-10, -24, 20, 22);
        }
        ctx.restore();
        return;
    }

    if (kind === "planter") { drawPlanterProp(ctx, st, bob); ctx.restore(); return; }
    if (kind === "stairs") { drawStairsProp(ctx, nowSec); ctx.restore(); return; }
    if (kind === "flower_chute") { drawFlowerChuteProp(ctx, st, nowSec); ctx.restore(); return; }

    if (kind === "armory_door") {
        ctx.fillStyle = "#161720";
        ctx.strokeStyle = st.unlocked ? "#f4f2ea" : "#7c7e8c";
        ctx.lineWidth = 2.4;
        ctx.fillRect(-16, -36, 32, 72); ctx.strokeRect(-16, -36, 32, 72);
        ctx.fillStyle = st.unlocked ? "rgba(244, 242, 234, 0.16)" : "rgba(232, 72, 88, 0.14)";
        ctx.fillRect(-10, -28, 20, 56);
        ctx.strokeStyle = "#08090c"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(10, 0); ctx.stroke();
        ctx.fillStyle = st.unlocked ? "#98dbab" : "#e84858";
        ctx.fillRect(-12, -32, 5, 5);
        ctx.restore();
        return;
    }

    if (kind === "greenhouse_door") {
        ctx.fillStyle = "#121a1e";
        ctx.strokeStyle = "#9ce6f2";
        ctx.lineWidth = 2.4;
        ctx.fillRect(-16, -38, 32, 76); ctx.strokeRect(-16, -38, 32, 76);
        ctx.fillStyle = "rgba(156, 230, 242, 0.24)";
        ctx.fillRect(-10, -30, 20, 60);
        ctx.strokeStyle = "rgba(220, 214, 194, 0.45)"; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(10, 0); ctx.stroke();
        ctx.restore();
        return;
    }

    if (kind === "dormant_chassis") {
        ctx.save();
        ctx.rotate(st.broken ? 0.42 : (st.x < 0 ? Math.PI / 2 : -Math.PI / 2));
        ctx.fillStyle = st.broken ? "#383b46" : "#5e6270";
        ctx.strokeStyle = "#08090c";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -19); ctx.lineTo(10, 4); ctx.lineTo(0, 14); ctx.lineTo(-10, 4);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        if (st.broken) {
            ctx.strokeStyle = "#161820"; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(-6, -4); ctx.lineTo(7, 5); ctx.stroke();
            ctx.fillStyle = "#484c59";
            ctx.fillRect(11, -7, 5, 5); ctx.fillRect(-14, 6, 4, 4);
        } else {
            ctx.fillStyle = "#08090c";
            ctx.beginPath(); ctx.arc(0, 2, 3, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
        ctx.restore();
        return;
    }

    if (kind === "pulse_pickup") {
        const glow = 0.45 + Math.sin(nowSec * 4.2) * 0.25;
        ctx.fillStyle = `rgba(244, 242, 234, ${(glow * 0.35).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = `rgba(156, 230, 242, ${glow.toFixed(2)})`;
        ctx.lineWidth = 1.8;
        ctx.strokeRect(-18, -18 + bob * 0.5, 36, 36);
        ctx.fillStyle = "#f4f2ea"; ctx.strokeStyle = "#08090c"; ctx.lineWidth = 2;
        ctx.fillRect(-10, -6 + bob * 0.5, 20, 12); ctx.strokeRect(-10, -6 + bob * 0.5, 20, 12);
        ctx.fillStyle = "#9ce6f2";
        ctx.fillRect(-4, -2 + bob * 0.5, 8, 4);
        ctx.restore();
        return;
    }

    if (kind === "sealed_gate") {
        const pulse = 0.55 + Math.sin(nowSec * 5) * 0.3;
        const beamCol = st.color || "#9ce6f2";
        const isHoriz = Boolean(st.horizontal);
        ctx.save();
        if (isHoriz) ctx.rotate(Math.PI / 2);
        const span = isHoriz ? 114 : 50;
        ctx.fillStyle = "#181a24"; ctx.strokeStyle = "#dcd6c2"; ctx.lineWidth = 2;
        ctx.fillRect(-14, -span - 16, 28, 16); ctx.strokeRect(-14, -span - 16, 28, 16);
        ctx.fillRect(-14, span, 28, 16);       ctx.strokeRect(-14, span, 28, 16);
        ctx.fillStyle = st.horizontal ? "rgba(229, 193, 88, 0.22)" : `rgba(156, 230, 242, ${(pulse * 0.25).toFixed(2)})`;
        ctx.fillRect(-9, -span, 18, span * 2);
        ctx.strokeStyle = beamCol; ctx.globalAlpha = pulse; ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-4, -span); ctx.lineTo(-4, span);
        ctx.moveTo(4, -span);  ctx.lineTo(4, span);
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#ff4455";
        ctx.fillRect(-4, -span - 12, 8, 8);
        ctx.restore();
        ctx.restore();
        return;
    }

    if (kind === "armory_weapon" || kind === "armory_skill") {
        drawArmoryPedestalProp(ctx, st, nowSec, bob);
        ctx.restore();
        return;
    }

    if (kind === "curiosity") { drawCuriosityProp(ctx, st, nowSec); ctx.restore(); return; }

    if (kind === "quest_cable") {
        const pulse = 0.5 + Math.sin(nowSec * 5) * 0.3;
        ctx.fillStyle = `rgba(156, 230, 242, ${(pulse * 0.35).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#e5c158"; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(0, bob * 0.5, 13, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = "#9ce6f2"; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(0, bob * 0.5, 8, 0.4, Math.PI * 1.85); ctx.stroke();
        ctx.fillStyle = "#f4f2ea";
        ctx.fillRect(10, -4 + bob * 0.5, 8, 8);
        ctx.restore();
        return;
    }

    if (kind === "quest_mic") {
        const pulse = 0.5 + Math.sin(nowSec * 4.6) * 0.3;
        ctx.fillStyle = `rgba(229, 193, 88, ${(pulse * 0.35).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#dcd6c2"; ctx.strokeStyle = "#08090c"; ctx.lineWidth = 1.8;
        ctx.fillRect(-5, -13 + bob * 0.5, 10, 14); ctx.strokeRect(-5, -13 + bob * 0.5, 10, 14);
        ctx.fillStyle = "#9ce6f2";
        ctx.fillRect(-3, -10 + bob * 0.5, 6, 3);
        ctx.fillStyle = "#5c6070";
        ctx.fillRect(-2, 1 + bob * 0.5, 4, 8);
        ctx.fillRect(-8, 8 + bob * 0.5, 16, 3);
        ctx.restore();
        return;
    }

    if (kind === "saphy") { drawSaphyStationProp(ctx, st, nowSec, bob, sprites); ctx.restore(); return; }
    if (kind === "wild_bloom" || kind === "wild_seed") { drawWildForageProp(ctx, st, nowSec, bob); ctx.restore(); return; }
    if (kind === "monolith_altar") { drawMonolithAltarProp(ctx, st, nowSec, bob); ctx.restore(); return; }
    if (kind === "pact_altar") { drawPactAltarProp(ctx, st, nowSec, bob); ctx.restore(); return; }
    if (kind === "reality_pillar") { drawRealityPillarProp(ctx, st, nowSec, bob); ctx.restore(); return; }
    if (kind === "reality_exit") { drawRealityExitProp(ctx, st, nowSec, bob); ctx.restore(); return; }
    if (kind === "reality_portal") { drawRealityPortalArch(ctx, st, nowSec, bob); ctx.restore(); return; }
    if (kind === "reality_inter_door" || kind === "reality_heal" || kind === "reality_console") { drawRealityInterProps(ctx, st, nowSec, bob); ctx.restore(); return; }
    if (kind === "reality_blackbox" || kind === "reality_cache" || kind === "reality_secret_wall" || kind === "reality_monolith") {
        ctx.restore();
        return; // Drawn in drawRealityEventsOverlay (single crisp pass, never vanishes when active/opened!)
    }
    if (kind === "bestiary_door") {
        // Grand Obsidian & Gold Armory Museum Arch leading into the Bestiary Room
        const pulse = 0.52 + Math.sin(nowSec * 3.1) * 0.28;
        ctx.fillStyle = "rgba(0,0,0,0.52)";
        ctx.fillRect(-46, -24, 96, 62);
        // Outer stone frame & pilasters
        ctx.fillStyle = "#202432"; ctx.strokeStyle = "#d8b458"; ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-42, 34); ctx.lineTo(-42, -16);
        ctx.quadraticCurveTo(0, -40, 42, -16);
        ctx.lineTo(42, 34); ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Dark interior portal + subtle cool cyan gallery spill
        ctx.fillStyle = "#080b12";
        ctx.beginPath();
        ctx.moveTo(-32, 34); ctx.lineTo(-32, -12);
        ctx.quadraticCurveTo(0, -30, 32, -12);
        ctx.lineTo(32, 34); ctx.closePath();
        ctx.fill();
        if (st.unlocked !== false) {
            const gSpill = ctx.createRadialGradient(0, 16, 4, 0, 16, 42);
            gSpill.addColorStop(0, `rgba(110, 231, 255, ${(0.24 * pulse).toFixed(2)})`);
            gSpill.addColorStop(1, "rgba(110, 231, 255, 0)");
            ctx.fillStyle = gSpill;
            ctx.fillRect(-38, -14, 76, 52);
        }
        // Parted iron-and-glass double doors with gold trim
        ctx.fillStyle = "#161a24"; ctx.strokeStyle = "#6c768e"; ctx.lineWidth = 1.4;
        ctx.fillRect(-30, -8, 13, 42); ctx.strokeRect(-30, -8, 13, 42);
        ctx.fillRect(17, -8, 13, 42);  ctx.strokeRect(17, -8, 13, 42);
        ctx.fillStyle = st.unlocked !== false ? "#9ce6f2" : "#5a6070";
        ctx.fillRect(-26, -2, 5, 16); ctx.fillRect(21, -2, 5, 16);
        // Keystone crest (minimal pixel specimen skull) & wall sconces
        ctx.fillStyle = "#e5c158";
        ctx.fillRect(-6, -32, 12, 10);
        ctx.fillStyle = "#141822";
        ctx.fillRect(-4, -29, 3, 3); ctx.fillRect(1, -29, 3, 3);
        ctx.fillRect(-1, -24, 2, 2);
        for (const sx of [-42, 42]) {
            ctx.fillStyle = st.unlocked !== false ? `rgba(255, 224, 152, ${(0.65 + pulse * 0.3).toFixed(2)})` : "#565a68";
            ctx.beginPath(); ctx.arc(sx, -2, 3.2, 0, Math.PI * 2); ctx.fill();
        }
        // Downward beckoning chevron
        ctx.strokeStyle = st.unlocked !== false ? `rgba(156, 230, 242, ${pulse.toFixed(2)})` : "rgba(120, 126, 145, 0.45)";
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(-8, 6 + bob * 0.4); ctx.lineTo(0, 14 + bob * 0.4); ctx.lineTo(8, 6 + bob * 0.4); ctx.stroke();
        ctx.restore();
        return;
    }
    if (kind === "bestiary_terminal") {
        const pulse = 0.58 + Math.sin(nowSec * 3.8) * 0.28;
        ctx.fillStyle = "rgba(0,0,0,0.45)";
        ctx.fillRect(-26, 8, 52, 16);
        ctx.fillStyle = "#181d2a"; ctx.strokeStyle = "#6ee7ff"; ctx.lineWidth = 2;
        ctx.fillRect(-24, -14, 48, 28); ctx.strokeRect(-24, -14, 48, 28);
        ctx.fillStyle = "#0a1320";
        ctx.fillRect(-18, -10, 36, 16);
        ctx.fillStyle = `rgba(110, 231, 255, ${(0.72 * pulse).toFixed(2)})`;
        ctx.fillRect(-14, -6, 20, 2.5);
        ctx.fillRect(-14, -1, 28, 2.5);
        ctx.fillStyle = "#e5c158";
        ctx.fillRect(-16, 10, 32, 3);
        ctx.restore();
        return;
    }
    if (kind === "bestiary_santier_tag") {
        // Subtle floor interaction placard right beneath SAN-TIER 67
        ctx.fillStyle = "rgba(18, 20, 28, 0.85)"; ctx.strokeStyle = "#e5c158"; ctx.lineWidth = 1.4;
        ctx.fillRect(-28, -8, 56, 16); ctx.strokeRect(-28, -8, 56, 16);
        ctx.font = "bold 9px monospace"; ctx.textAlign = "center"; ctx.fillStyle = "#e5c158";
        ctx.fillText("[E] HABLAR", 0, 3.5);
        ctx.restore();
        return;
    }
    if (kind === "bestiary_plinth") {
        const dState = st.discoveryState || "defeated";
        const isUnseen = dState === "unseen";
        const isSeen = dState === "seen";
        const col = st.active ? "#ff5c72" : (isUnseen ? "#565e75" : (isSeen ? "#9aa6bc" : (st.color || "#9ce6f2")));
        // Fast flat soft halo disc (replaces expensive 27x per-frame radial gradients!)
        if (!isUnseen) {
            ctx.fillStyle = st.active ? "rgba(255,92,114,0.14)" : (isSeen ? "rgba(180,194,218,0.08)" : "rgba(255,232,180,0.10)");
            ctx.beginPath(); ctx.arc(0, -4, 38, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = "rgba(0,0,0,0.44)";
        ctx.fillRect(-28, 22, 60, 7);
        ctx.fillStyle = isUnseen ? "#202534" : (isSeen ? "#1b1f2a" : "#161a24");
        ctx.strokeStyle = col;
        ctx.lineWidth = st.active ? 2.6 : (st.isBossPlinth ? 2.2 : 1.8);
        ctx.fillRect(-30, -24, 60, 48); ctx.strokeRect(-30, -24, 60, 48);
        ctx.fillStyle = st.active
            ? "rgba(255,92,114,0.18)"
            : (isUnseen ? "#384056" : (isSeen ? "#293040" : "rgba(255,255,255,0.05)"));
        ctx.fillRect(-24, -18, 48, 36);
        // Subtle corner museum glass rivets
        ctx.fillStyle = "rgba(220,232,248,0.32)";
        ctx.fillRect(-28, -22, 2, 2); ctx.fillRect(26, -22, 2, 2);
        if (isSeen) {
            const barY = -16 + ((Math.floor(nowSec * 12 + st.x) * 7) % 30);
            ctx.fillStyle = "rgba(220, 230, 245, 0.14)";
            ctx.fillRect(-24, barY, 48, 2.5);
        }
        if (isUnseen) {
            ctx.fillStyle = "rgba(180, 194, 222, 0.48)";
            ctx.font = "bold 10px monospace";
            ctx.textAlign = "center";
            ctx.fillText("?", 0, 21);
        } else {
            ctx.fillStyle = col;
            ctx.fillRect(-10, 18, 20, 3);
        }
        ctx.restore();
        return;
    }
    if (kind === "bestiary_exit") {
        drawRealityExitProp(ctx, { ...st, unlocked: true, clearedCount: 1, totalCount: 1 }, nowSec, bob);
        ctx.restore();
        return;
    }

    if (kind === "stage_door" || kind === "theater_portal") {
        // Handcrafted velvet-curtained Theater Stage Entrance Arch!
        const pulse = 0.55 + Math.sin(nowSec * 3.4) * 0.35;
        ctx.fillStyle = "rgba(0,0,0,0.45)";
        ctx.fillRect(-52, -34, 108, 72);
        // Dark doorway interior
        ctx.fillStyle = "#09060c";
        ctx.beginPath();
        ctx.moveTo(-46, 34); ctx.lineTo(-46, -14);
        ctx.quadraticCurveTo(0, -44, 46, -14);
        ctx.lineTo(46, 34); ctx.closePath();
        ctx.fill();
        // Warm amber floor glow spilling slightly out
        const gl = ctx.createRadialGradient(0, 22, 4, 0, 22, 48);
        gl.addColorStop(0, `rgba(255, 206, 128, ${(0.28 * pulse).toFixed(2)})`);
        gl.addColorStop(1, "rgba(255, 180, 90, 0)");
        ctx.fillStyle = gl;
        ctx.fillRect(-52, -8, 104, 52);
        // Pleated red velvet curtain halves flanking the doorway
        ctx.fillStyle = "#751b28";
        ctx.fillRect(-48, -22, 16, 56);
        ctx.fillRect(32, -22, 16, 56);
        ctx.fillStyle = "#4d1019";
        ctx.fillRect(-40, -22, 6, 56);
        ctx.fillRect(34, -22, 6, 56);
        // Gilded proscenium arch border & top marquee bulbs
        ctx.strokeStyle = "#d8b458";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-48, 34); ctx.lineTo(-48, -16);
        ctx.quadraticCurveTo(0, -48, 48, -16);
        ctx.lineTo(48, 34);
        ctx.stroke();
        for (const [bx, by] of [[-28, -28], [-10, -34], [10, -34], [28, -28]]) {
            ctx.fillStyle = `rgba(255, 236, 178, ${(0.65 + pulse * 0.3).toFixed(2)})`;
            ctx.beginPath(); ctx.arc(bx, by, 2.8, 0, Math.PI * 2); ctx.fill();
        }
        // Beckoning chevron
        ctx.strokeStyle = `rgba(255, 238, 198, ${pulse.toFixed(2)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(-9, 8 + bob * 0.4); ctx.lineTo(0, -1 + bob * 0.4); ctx.lineTo(9, 8 + bob * 0.4); ctx.stroke();
        ctx.restore();
        return;
    }

    ctx.strokeStyle = st.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -28); ctx.lineTo(28, 0); ctx.lineTo(0, 28); ctx.lineTo(-28, 0); ctx.closePath();
    ctx.stroke();
    ctx.translate(0, bob);
    drawLowPolyCube(ctx, 0, 0, 22, st.color, "#0e0f15", "#08090c");
    ctx.restore();
}
