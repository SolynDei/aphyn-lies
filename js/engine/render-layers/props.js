// Props & Architecture Render Layer Dispatcher & Barrel (js/engine/render-layers/props.js)

import { drawLowPolyCube } from "./entities.js";
import { drawPilotEnemy } from "./entities/reality-entities.js";
import { drawRewardChest } from "./props/fixtures.js";
import {
    drawArmoryPedestalProp, drawArmoryTrophyPlaqueProp, drawWildForageProp, drawMonolithAltarProp, drawPactAltarProp
} from "./props/stations-armory.js";
import {
    drawStairsProp, drawFlowerChuteProp,
    drawCuriosityProp, drawSaphyStationProp,
    drawPilotConsoleProp, drawPilotMemoriesProp, drawPilotCollectiblesProp,
    drawPilotBedProp, drawM3RTableBlueprintProp
} from "./props/stations-refugio.js";
import { drawPlanterProp, drawFlowerTreeProp } from "./greenhouse-art.js";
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
        drawRewardChest(ctx, st.x, st.y, Boolean(st.claimed), nowSec, st);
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

    if (kind === "rest_heart") {
        const active = !st.claimed;
        const pulse = active ? (0.55 + Math.sin(nowSec * 3.8) * 0.25) : 0.15;
        ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
        ctx.beginPath(); ctx.ellipse(0, 12, 24, 9, 0, 0, Math.PI * 2); ctx.fill();
        // Ornate brass pedestal base
        ctx.fillStyle = "#1c1714";
        ctx.strokeStyle = active ? "#d8b458" : "#5e564e";
        ctx.lineWidth = 2;
        ctx.fillRect(-16, 2, 32, 12); ctx.strokeRect(-16, 2, 32, 12);
        ctx.fillStyle = active ? "#e5c97a" : "#6c6a66";
        ctx.fillRect(-18, 0, 36, 4);
        if (active) {
            ctx.fillStyle = `rgba(255, 110, 138, ${(pulse * 0.34).toFixed(2)})`;
            ctx.beginPath(); ctx.arc(0, -14 + bob * 0.6, 26, 0, Math.PI * 2); ctx.fill();
            // Floating crisp pixel-art heart crystal
            const hy = -22 + bob * 0.9;
            ctx.fillStyle = "#ff4a6e";
            ctx.fillRect(-9, hy + 2, 7, 7);
            ctx.fillRect(2, hy + 2, 7, 7);
            ctx.fillRect(-11, hy + 4, 22, 6);
            ctx.fillRect(-8, hy + 10, 16, 4);
            ctx.fillRect(-5, hy + 14, 10, 4);
            ctx.fillRect(-2, hy + 18, 4, 3);
            // Specular highlight glint
            ctx.fillStyle = "#ffdbe0";
            ctx.fillRect(-7, hy + 4, 3, 3);
            ctx.fillRect(4, hy + 4, 2, 2);
        } else {
            ctx.fillStyle = "#3a3d46";
            ctx.fillRect(-5, -10, 10, 10);
        }
        ctx.restore();
        return;
    }

    if (kind === "rest_lore_note") {
        // Subtle warm twinkling inspection diamond/page glint
        const p = 0.45 + Math.sin(nowSec * 3.2 + st.x * 0.05) * 0.25;
        ctx.fillStyle = `rgba(229, 201, 122, ${(p * 0.28).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = st.color || "#e5c97a";
        ctx.beginPath();
        ctx.moveTo(0, -6); ctx.lineTo(5, 0); ctx.lineTo(0, 6); ctx.lineTo(-5, 0);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(-1.5, -1.5, 3, 3);
        ctx.restore();
        return;
    }

    if (kind === "shop") {
        const isRef = Boolean(st.isRefugioShop);
        // Subtle awning + warm counter sill behind UNIDAD-M3R
        ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
        ctx.fillRect(-34, 14, 68, 8);
        if (!isRef) {
            ctx.fillStyle = "#181a24";
            ctx.strokeStyle = "#d8b458";
            ctx.lineWidth = 2.2;
            ctx.fillRect(-32, 2, 64, 16);
            ctx.strokeRect(-32, 2, 64, 16);
            // Striped awning above stall
            for (let i = 0; i < 6; i++) {
                ctx.fillStyle = (i % 2 === 0) ? "#dfd8c5" : "#8f7545";
                ctx.fillRect(-34 + i * 11.3, -46, 11.3, 8);
            }
            ctx.strokeStyle = "#14120e";
            ctx.lineWidth = 1.6;
            ctx.strokeRect(-34, -46, 68, 8);
            ctx.fillStyle = "#d8b458";
            ctx.fillRect(-32, 0, 64, 4);
        }
        // Small warm bulb glow
        ctx.fillStyle = "rgba(255, 232, 168, 0.16)";
        ctx.beginPath(); ctx.arc(0, -16, 36, 0, Math.PI * 2); ctx.fill();
        if (sprites.robot?.complete && sprites.robot.naturalWidth > 0) {
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(sprites.robot, -22, -40 + bob * 0.5, 44, 44);
        } else {
            ctx.fillStyle = "#f4f2ea";
            ctx.fillRect(-10, -24, 20, 22);
        }
        ctx.restore();
        return;
    }

    if (kind === "planter") { drawPlanterProp(ctx, st, nowSec); ctx.restore(); return; }
    if (kind === "flower_tree") { drawFlowerTreeProp(ctx, st, nowSec); ctx.restore(); return; }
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

    if (kind === "vault_pod_marker") {
        // Subtle cryo-pod inspection beacon beneath open/closed capsules
        const pulse = 0.35 + Math.sin(nowSec * 3.1 + st.x * 0.04) * 0.2;
        ctx.strokeStyle = st.goldHint
            ? `rgba(229, 193, 88, ${(pulse + 0.1).toFixed(2)})`
            : `rgba(156, 230, 242, ${(pulse * 0.65).toFixed(2)})`;
        ctx.lineWidth = 1.4;
        ctx.strokeRect(-14, -4, 28, 8);
        ctx.restore();
        return;
    }

    if (kind === "vault_blast_door") {
        // Diegetic lock/unlock ring anchored at the heavy East Blast Door
        const unlocked = Boolean(st.unlocked);
        const p = 0.55 + Math.sin(nowSec * (unlocked ? 3.8 : 7.0)) * 0.35;
        ctx.strokeStyle = unlocked ? `rgba(110, 231, 255, ${p.toFixed(2)})` : `rgba(255, 76, 96, ${p.toFixed(2)})`;
        ctx.lineWidth = 2;
        ctx.strokeRect(-18, -28, 36, 56);
        ctx.restore();
        return;
    }

    if (kind === "vault_wreck") {
        // High-craft broken/powered-down Zona 3 pilot chassis reused directly from reality-entities.js!
        ctx.fillStyle = "rgba(0, 0, 0, 0.52)";
        ctx.beginPath(); ctx.ellipse(2, 12, 28, 12, 0.15, 0, Math.PI * 2); ctx.fill();
        // Oil & scorched debris spill beneath the wreck
        ctx.fillStyle = "rgba(18, 14, 16, 0.68)";
        ctx.beginPath(); ctx.ellipse(-10, 10, 16, 7, -0.3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#2b3242";
        ctx.fillRect(16, 8, 6, 4); ctx.fillRect(-24, -4, 5, 5);
        // Render real Zona 3 chassis sprite powered off!
        ctx.save();
        ctx.globalAlpha = 0.84;
        drawPilotEnemy(ctx, {
            kind: st.pilotKind || "pilot_assault",
            x: 0, y: 0,
            faceAng: st.faceAng ?? 0.6,
            radius: 20,
            hitFlash: 0,
            sniperWindup: 0,
            telegraph: 0,
            healTarget: null,
            museumDisplay: false
        }, nowSec, { poweredOff: true });
        // Dim matte dust veil + cracked hull slash + severed spark wire
        ctx.fillStyle = "rgba(12, 16, 26, 0.28)";
        ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#080a0f"; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(-10, -8); ctx.lineTo(8, 7); ctx.stroke();
        ctx.strokeStyle = "#b86b3a"; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(6, -12); ctx.lineTo(14, -18); ctx.lineTo(19, -15); ctx.stroke();
        // Intermittent failing short-circuit spark
        const sparkTick = Math.floor(nowSec * 9 + st.x * 0.1) % 19;
        if (sparkTick === 0 || sparkTick === 2) {
            ctx.fillStyle = sparkTick === 0 ? "#ffe596" : "#ff5c72";
            ctx.fillRect(16, -17, 5, 5);
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(17.5, -15.5, 2, 2);
        }
        ctx.restore();
        ctx.restore();
        return;
    }

    if (kind === "vault_weapon_cradle") {
        // High-craft dual Armory Cradle holding Pulso Estándar + Propulsor Dash
        const pulse = 0.55 + Math.sin(nowSec * 4.2) * 0.3;
        const glow = ctx.createRadialGradient(0, -2, 4, 0, -2, 46);
        glow.addColorStop(0, `rgba(110, 231, 255, ${(0.34 * pulse).toFixed(2)})`);
        glow.addColorStop(0.55, `rgba(229, 193, 88, ${(0.18 * pulse).toFixed(2)})`);
        glow.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(0, -2, 46, 0, Math.PI * 2); ctx.fill();

        // Pedestal clamp base
        ctx.fillStyle = "#181e2c"; ctx.strokeStyle = "#e5c158"; ctx.lineWidth = 2;
        ctx.fillRect(-26, -18, 52, 36); ctx.strokeRect(-26, -18, 52, 36);
        ctx.fillStyle = "#0e131e"; ctx.fillRect(-20, -12, 40, 24);

        // Orbiting pixel calibration motes
        for (let i = 0; i < 4; i++) {
            const a = nowSec * 2.2 + i * (Math.PI / 2);
            ctx.fillStyle = i % 2 === 0 ? "#6ee7ff" : "#ffe596";
            ctx.fillRect(Math.cos(a) * 28 - 1.5, Math.sin(a) * 18 - 1.5, 3, 3);
        }

        // Porcelain-ivory Pulse Carbine + glowing cyan Dash wing resting together
        ctx.save();
        ctx.translate(0, -2 + bob * 0.7);
        ctx.fillStyle = "#f4f2ea"; ctx.strokeStyle = "#08090c"; ctx.lineWidth = 1.6;
        ctx.fillRect(-14, -9, 24, 9); ctx.strokeRect(-14, -9, 24, 9);
        ctx.fillStyle = "#6ee7ff"; ctx.fillRect(-6, -6, 12, 3);
        ctx.fillStyle = "#e5c158"; ctx.fillRect(10, -8, 5, 7);
        // Dash thruster wing chip underneath
        ctx.fillStyle = "#1c2434"; ctx.fillRect(-10, 3, 20, 7); ctx.strokeRect(-10, 3, 20, 7);
        ctx.fillStyle = "#6ee7ff";
        ctx.beginPath(); ctx.moveTo(8, 6.5); ctx.lineTo(-4, 2); ctx.lineTo(-2, 6.5); ctx.lineTo(-4, 11); ctx.closePath(); ctx.fill();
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
        const span = st.gateSpan || (isHoriz ? 114 : 50);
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

    if (kind === "armory_trophy") {
        drawArmoryTrophyPlaqueProp(ctx, st, nowSec, bob);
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
    if (kind === "pilot_console") { drawPilotConsoleProp(ctx, st, nowSec); ctx.restore(); return; }
    if (kind === "pilot_memories") { drawPilotMemoriesProp(ctx, st, nowSec); ctx.restore(); return; }
    if (kind === "pilot_collectibles") { drawPilotCollectiblesProp(ctx, st, nowSec); ctx.restore(); return; }
    if (kind === "pilot_bed") { drawPilotBedProp(ctx, st, nowSec); ctx.restore(); return; }
    if (kind === "m3r_blueprint") { drawM3RTableBlueprintProp(ctx, st, nowSec); ctx.restore(); return; }
    if (kind === "wild_bloom" || kind === "wild_seed") { drawWildForageProp(ctx, st, nowSec, bob); ctx.restore(); return; }
    if (kind === "server_terminal") {
        // Retro glowing mainframe breach console for Zona 1 Sala de Servidores
        const done = Boolean(st.claimed);
        const pulse = done ? 0.25 : (0.62 + Math.sin(nowSec * 3.8) * 0.32);
        ctx.fillStyle = "rgba(0,0,0,0.45)";
        ctx.fillRect(-34, 10, 68, 12);
        ctx.fillStyle = "#1b2130"; ctx.strokeStyle = done ? "#525e70" : "#6ee7ff"; ctx.lineWidth = 2.2;
        ctx.fillRect(-32, -26, 64, 38); ctx.strokeRect(-32, -26, 64, 38);
        ctx.fillStyle = "#0b111c"; ctx.fillRect(-25, -20, 50, 22);
        if (done) {
            ctx.strokeStyle = "#98dbab"; ctx.lineWidth = 2.2;
            ctx.beginPath(); ctx.moveTo(-8, -9); ctx.lineTo(-2, -3); ctx.lineTo(9, -15); ctx.stroke();
        } else {
            // Animated vertical flight radar screen inside the terminal!
            ctx.strokeStyle = `rgba(110, 231, 255, ${(0.25 + pulse * 0.25).toFixed(2)})`;
            ctx.lineWidth = 1;
            const scanX = -22 + ((nowSec * 36) % 44);
            ctx.beginPath(); ctx.moveTo(scanX, -18); ctx.lineTo(scanX, 0); ctx.stroke();
            const shipY = -9 + Math.sin(nowSec * 4.2) * 5;
            ctx.fillStyle = "#ffe28a";
            ctx.beginPath(); ctx.moveTo(-10, shipY - 4); ctx.lineTo(-2, shipY); ctx.lineTo(-10, shipY + 4); ctx.closePath(); ctx.fill();
            ctx.fillStyle = "#ff5c72"; ctx.fillRect(10, -15, 6, 6); ctx.fillRect(14, -7, 6, 5);
        }
        // Indicator LED row
        for (let i = 0; i < 4; i++) {
            const lit = !done && Math.floor(nowSec * 5 + i) % 4 === i;
            ctx.fillStyle = done ? "#3b4554" : (lit ? "#ffe28a" : "#2e5a6e");
            ctx.fillRect(-20 + i * 12, 6, 6, 3);
        }
        ctx.restore();
        return;
    }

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

    if (kind === "aphyl_door") {
        // Monumental Final Threshold Arch leading to Aphyn (108 x 84 symmetric footprint!)
        const pulse = 0.62 + Math.sin(nowSec * 2.8) * 0.30;
        const breathe = Math.sin(nowSec * 1.7) * 2.2;

        ctx.fillStyle = "rgba(0, 0, 0, 0.52)";
        ctx.fillRect(-56, 36, 112, 12);
        const spill = ctx.createRadialGradient(0, 38, 6, 0, 38, 72);
        spill.addColorStop(0, `rgba(255, 226, 148, ${(0.24 + pulse * 0.14).toFixed(2)})`);
        spill.addColorStop(0.55, "rgba(255, 92, 114, 0.10)");
        spill.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = spill;
        ctx.fillRect(-72, -16, 144, 72);

        // Outer ivory-obsidian frame with gold filigree
        ctx.fillStyle = "#16121b"; ctx.strokeStyle = "#f4f2ea"; ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-54, 42); ctx.lineTo(-54, -26);
        ctx.lineTo(-42, -40); ctx.lineTo(42, -40); ctx.lineTo(54, -26);
        ctx.lineTo(54, 42); ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Inner luminous dawn void + glowing vertical slit
        const voidG = ctx.createLinearGradient(0, -30, 0, 40);
        voidG.addColorStop(0, "#fff5d8");
        voidG.addColorStop(0.45, "#f5d7a8");
        voidG.addColorStop(0.82, "#7e2a3c");
        voidG.addColorStop(1, "#1e0c14");
        ctx.fillStyle = voidG;
        ctx.fillRect(-42, -30, 84, 70);
        ctx.fillStyle = `rgba(255, 255, 255, ${(0.65 + pulse * 0.35).toFixed(2)})`;
        ctx.fillRect(-3, -28, 6, 68);

        // Side winged-ivory pillars
        for (const sx of [-52, 42]) {
            ctx.fillStyle = "#261c26"; ctx.strokeStyle = "#e5c158"; ctx.lineWidth = 1.4;
            ctx.fillRect(sx, -26, 10, 68); ctx.strokeRect(sx, -26, 10, 68);
            ctx.fillStyle = "#f4f2ea";
            ctx.fillRect(sx + 3, -18, 4, 46);
        }

        // Floating halo crest plaque centered on top lintel
        ctx.fillStyle = "#141018"; ctx.strokeStyle = "#ffe28a"; ctx.lineWidth = 1.8;
        ctx.fillRect(-20, -46, 40, 14); ctx.strokeRect(-20, -46, 40, 14);
        ctx.strokeStyle = "#fff8dc"; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.ellipse(0, -39, 10, 3.2, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = "#ff5c72";
        ctx.fillRect(-2, -41, 4, 4);

        // Rising golden feather/light motes & chevron
        for (let m = 0; m < 6; m++) {
            const mx = -28 + m * 11 + Math.sin(nowSec * 1.4 + m * 1.8) * 4;
            const my = 32 - ((nowSec * 18 + m * 14) % 58);
            ctx.fillStyle = m % 2 === 0 ? "rgba(255, 248, 220, 0.72)" : "rgba(255, 160, 178, 0.56)";
            ctx.fillRect(mx, my, 2.5, 2.5);
        }
        ctx.strokeStyle = `rgba(255, 248, 224, ${pulse.toFixed(2)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(-9, 12 + breathe); ctx.lineTo(0, 3 + breathe); ctx.lineTo(9, 12 + breathe); ctx.stroke();
        ctx.restore();
        return;
    }

    if (kind === "stage_door" || kind === "theater_portal") {
        // Symmetric flat wall-mounted Theater Portal (exact 108 x 84 footprint!)
        const isLocked = Boolean(st.locked);
        const pulse = isLocked ? (0.35 + Math.sin(nowSec * 2.0) * 0.14) : (0.58 + Math.sin(nowSec * 3.4) * 0.32);
        const sway = isLocked ? 0 : Math.sin(nowSec * 1.9) * 1.8;

        ctx.fillStyle = "rgba(0, 0, 0, 0.50)";
        ctx.fillRect(-56, 36, 112, 12);
        if (!isLocked) {
            ctx.fillStyle = `rgba(255, 206, 128, ${(0.12 + pulse * 0.08).toFixed(2)})`;
            ctx.fillRect(-48, 36, 96, 24);
        }

        // Outer gilded proscenium wall frame (108 x 84: -54..54, -40..42)
        ctx.fillStyle = isLocked ? "#17141a" : "#22141a";
        ctx.strokeStyle = isLocked ? "#6e5c3e" : "#d8b458";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-54, 42); ctx.lineTo(-54, -26);
        ctx.lineTo(-44, -40); ctx.lineTo(44, -40); ctx.lineTo(54, -26);
        ctx.lineTo(54, 42); ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Warm lit interior stage doorway (or closed dark velvet/iron shutter when locked)
        ctx.fillStyle = "#0a060b"; ctx.fillRect(-44, -30, 88, 70);
        if (isLocked) {
            ctx.fillStyle = "#2b161e"; ctx.fillRect(-42, -26, 84, 66);
            ctx.fillStyle = "#1d0f15";
            for (let fx = -34; fx <= 30; fx += 16) ctx.fillRect(fx, -26, 5, 66);
            // Crossed iron seal bars & centered brass padlock
            ctx.strokeStyle = "#4c4654"; ctx.lineWidth = 3.2;
            ctx.beginPath();
            ctx.moveTo(-40, -10); ctx.lineTo(40, 26);
            ctx.moveTo(40, -10); ctx.lineTo(-40, 26);
            ctx.stroke();
            ctx.fillStyle = "#3a3140"; ctx.strokeStyle = "#9a7a42"; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.arc(0, 6, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.strokeStyle = `rgba(216, 180, 88, ${pulse.toFixed(2)})`; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(0, 2, 4, Math.PI, 0); ctx.stroke();
            ctx.fillStyle = `rgba(216, 180, 88, ${(0.55 + pulse * 0.4).toFixed(2)})`;
            ctx.fillRect(-5, 3, 10, 8);
            ctx.fillStyle = "#1a1216"; ctx.fillRect(-1.5, 5.5, 3, 3.5);
        } else {
            const stageLit = 0.16 + Math.sin(nowSec * 2.1) * 0.05;
            ctx.fillStyle = `rgba(255, 204, 128, ${stageLit.toFixed(2)})`;
            ctx.beginPath(); ctx.moveTo(-14, -28); ctx.lineTo(14, -28); ctx.lineTo(36, 40); ctx.lineTo(-36, 40); ctx.closePath(); ctx.fill();
            // Tiny wooden stage planks inside
            ctx.fillStyle = "#3a221b"; ctx.fillRect(-42, 24, 84, 16);
            ctx.fillStyle = "rgba(229, 193, 88, 0.25)"; ctx.fillRect(-42, 24, 84, 1.5);

            // Animated pleated crimson velvet curtains flanking the entrance
            ctx.fillStyle = "#7a1b2a";
            ctx.beginPath();
            ctx.moveTo(-46, -28); ctx.lineTo(-17 + sway * 0.5, -28);
            ctx.quadraticCurveTo(-24 + sway, 8, -40 + sway * 0.3, 40);
            ctx.lineTo(-46, 40); ctx.closePath(); ctx.fill();
            ctx.beginPath();
            ctx.moveTo(46, -28); ctx.lineTo(17 - sway * 0.5, -28);
            ctx.quadraticCurveTo(24 - sway, 8, 40 - sway * 0.3, 40);
            ctx.lineTo(46, 40); ctx.closePath(); ctx.fill();
            // Deeper shadow folds & top valance drape
            ctx.fillStyle = "#4c101a";
            ctx.fillRect(-39, -28, 5, 66); ctx.fillRect(34, -28, 5, 66);
        }
        ctx.fillStyle = isLocked ? "#451b24" : "#8a2030";
        ctx.fillRect(-46, -32, 92, 10);
        ctx.fillStyle = isLocked ? "#6e5c3e" : "#e5c158";
        ctx.fillRect(-46, -22, 92, 2); // golden valance fringe

        // Side brass pilasters & chasing marquee bulbs!
        for (const sx of [-52, 42]) {
            ctx.fillStyle = isLocked ? "#221d26" : "#362028"; ctx.strokeStyle = "#0f0a0c"; ctx.lineWidth = 1.6;
            ctx.fillRect(sx, -26, 10, 68); ctx.strokeRect(sx, -26, 10, 68);
            ctx.fillStyle = isLocked ? "#6e5c3e" : "#e5c158";
            ctx.fillRect(sx + 1, -24, 8, 3); ctx.fillRect(sx + 1, 36, 8, 3);
        }
        for (let b = 0; b < 5; b++) {
            const bx = -32 + b * 16;
            const lit = !isLocked && (Math.floor(nowSec * 5) % 5 === b);
            ctx.fillStyle = isLocked ? "#302b36" : (lit ? "#fff4cc" : "rgba(229, 193, 88, 0.50)");
            ctx.beginPath(); ctx.arc(bx, -36, lit ? 3.1 : 2.3, 0, Math.PI * 2); ctx.fill();
        }
        // Keystone crown emblem plaque (Zone 2 identity!)
        ctx.fillStyle = "#1a0f14"; ctx.strokeStyle = isLocked ? "#6e5c3e" : "#e5c158"; ctx.lineWidth = 1.6;
        ctx.fillRect(-16, -44, 32, 14); ctx.strokeRect(-16, -44, 32, 14);
        ctx.fillStyle = isLocked ? "#7a684a" : "#ffe28a";
        ctx.fillRect(-6, -36, 12, 3);
        ctx.fillRect(-6, -39, 3, 3); ctx.fillRect(-1.5, -40, 3, 4); ctx.fillRect(3, -39, 3, 3);

        // Drifting golden spotlight motes & beckoning chevron (unlocked only)
        if (!isLocked) {
            for (let m = 0; m < 4; m++) {
                const mx = -20 + m * 13 + Math.sin(nowSec * 1.4 + m * 2.1) * 4;
                const my = 30 - ((nowSec * 12 + m * 17) % 48);
                ctx.fillStyle = "rgba(255, 224, 152, 0.48)";
                ctx.fillRect(mx, my, 2, 2);
            }
            ctx.strokeStyle = `rgba(255, 238, 198, ${pulse.toFixed(2)})`;
            ctx.lineWidth = 2.2;
            const chY = Math.sin(nowSec * 3.5) * 2.4;
            ctx.beginPath(); ctx.moveTo(-9, 10 + chY); ctx.lineTo(0, 1 + chY); ctx.lineTo(9, 10 + chY); ctx.stroke();
        }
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
