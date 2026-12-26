// Zona 3 — «La Realidad» Upgraded Crisp Pixel-Art Obstacle & Urban Structure Renderer (Frustum-Culled!)

import { pRect, pEllipse } from "./helpers.js";

export function drawRealityObstacles(ctx, obstacles, nowSec, cam = null) {
    const halfW = (1280 / 1.04) * 0.5 + 220;
    const halfH = (720 / 1.04) * 0.5 + 220;
    const cx = cam?.x || 0;
    const cy = cam?.y || 0;

    for (const o of (obstacles || [])) {
        if (cam && (Math.abs(o.x - cx) > halfW || Math.abs(o.y - cy) > halfH)) continue;
        ctx.save();
        ctx.translate(Math.round(o.x), Math.round(o.y));

        const shadowRx = o.hw ? o.hw * 1.06 : o.r * 1.15;
        const shadowRy = o.hh ? o.hh * 0.6 : o.r * 0.48;
        pEllipse(ctx, 0, o.hh ? o.hh * 0.52 : 16, shadowRx, shadowRy, "rgba(6, 8, 14, 0.45)", 4);

        if (o.kind === "sim_tree") {
            pRect(ctx, -10, -14, 20, 32, "#3a2618");
            pRect(ctx, -6, -14, 8, 30, "#5c3d26");
            pRect(ctx, -14, 14, 28, 6, "#281a10");
            const base = o.broken ? "#263f38" : "#255e3d";
            const mid = o.broken ? "#33594f" : "#3a8556";
            const hi = o.broken ? "#68a8a2" : "#62b574";
            pEllipse(ctx, -16, -24, 20, 16, base, 4);
            pEllipse(ctx, 16, -24, 20, 16, base, 4);
            pEllipse(ctx, 0, -34, 26, 22, mid, 4);
            pEllipse(ctx, -6, -42, 16, 12, hi, 4);
            if (o.broken) {
                pRect(ctx, -12, -38, 22, 12, "#0d0f15");
                pRect(ctx, -8, -34, 10, 4, Math.sin(nowSec * 7 + o.x) > 0 ? "#ff9b42" : "#6ee7ff");
            }
        } else if (o.kind === "sim_bush") {
            pEllipse(ctx, 0, 2, 24, 14, "#235238", 4);
            pEllipse(ctx, -4, -4, 18, 10, "#3d8254", 4);
            pRect(ctx, -10, -4, 5, 5, "#f5a9c4");
            pRect(ctx, 6, -2, 5, 5, "#f5d796");
        } else if (o.kind === "sim_rock" || o.kind === "lunar_boulder") {
            const dark = o.kind === "lunar_boulder" ? "#363b48" : "#3d4642";
            const mid = o.kind === "lunar_boulder" ? "#606878" : "#626e68";
            const hi = o.kind === "lunar_boulder" ? "#949db0" : "#92a096";
            pRect(ctx, -24, -4, 48, 20, dark);
            pRect(ctx, -18, -16, 36, 18, mid);
            pRect(ctx, -12, -22, 22, 10, hi);
            pRect(ctx, 8, -4, 12, 16, dark);
            if (o.broken) { pRect(ctx, -8, -12, 16, 10, "#0d0f15"); pRect(ctx, -6, -8, 10, 4, "#6ee7ff"); }
        } else if (o.kind === "sim_projector") {
            pRect(ctx, -24, -14, 48, 30, "#10141e");
            pRect(ctx, -20, -10, 40, 22, "#242b3a");
            pRect(ctx, -20, -10, 40, 4, "#4b566e");
            pRect(ctx, 4, -8, 16, 14, "#0b1622");
            pRect(ctx, 6, -6, 12, 10, "#6ee7ff");
            pRect(ctx, 8, -4, 4, 4, "#eafcff");
            pRect(ctx, -16, -6, 6, 6, Math.sin(nowSec * 5 + o.x) > 0 ? "#ff5c72" : "#3f1b24");
            pRect(ctx, -26, 12, 10, 6, "#d98f32");
        } else if (o.kind === "lunar_dish") {
            pRect(ctx, -10, -4, 20, 24, "#252a36");
            pRect(ctx, -4, -18, 8, 20, "#50586c");
            pEllipse(ctx, 0, -24, 26, 16, "#7e879c", 4);
            pEllipse(ctx, -2, -26, 20, 11, "#cfd6e4", 4);
            pRect(ctx, -2, -38, 4, 16, "#2c3444");
            pRect(ctx, -4, -40, 8, 4, Math.sin(nowSec * 3.5 + o.x) > 0 ? "#6ee7ff" : "#445268");
        } else if (o.kind === "lunar_solar") {
            pRect(ctx, -30, -12, 60, 26, "#162944");
            for (let sx = -26; sx < 26; sx += 14) {
                pRect(ctx, sx, -8, 10, 18, "#2b568a");
                pRect(ctx, sx, -8, 10, 2, "#8ac8f0");
            }
            pRect(ctx, -4, 14, 8, 10, "#4c5468");
            if (o.broken) { pRect(ctx, 4, -8, 20, 16, "#0d0f15"); pRect(ctx, 8, -4, 8, 4, "#ff9b42"); }
        } else if (o.kind === "lunar_lander") {
            pRect(ctx, -28, 10, 12, 6, "#586070"); pRect(ctx, 16, 10, 12, 6, "#586070");
            pRect(ctx, -24, -10, 8, 22, "#9ca4b4"); pRect(ctx, 16, -10, 8, 22, "#9ca4b4");
            pRect(ctx, -22, -22, 44, 30, "#a8822e"); pRect(ctx, -18, -18, 36, 22, "#e5c158");
            pRect(ctx, -12, -14, 12, 10, "#242c3c");
            pRect(ctx, -16, -34, 32, 14, "#ced4e0");
            pRect(ctx, -10, -30, 8, 6, "#121822"); pRect(ctx, 2, -30, 8, 6, "#121822");
        } else if (o.kind === "lunar_flag") {
            pRect(ctx, -2, -36, 4, 52, "#cfd6e4");
            pRect(ctx, 2, -34, 24, 14, "#d8dee8");
            pRect(ctx, 2, -26, 24, 4, "#9ca4b4");
        } else if (o.kind === "city_building") {
            // Detailed Top-Down Urban Apartment / Shop Block with parapet, AC vents, skylight & neon awning!
            const hw = o.hw || 108, hh = o.hh || 72;
            const neonCol = o.neon === "pink" ? "#f596b8" : (o.neon === "amber" ? "#f5c868" : "#6ee7ff");
            // Front facade strip + sidewalk neon spill
            pRect(ctx, -hw, hh - 16, hw * 2, 26, "#1a1f2c");
            pRect(ctx, -hw + 14, hh - 4, hw * 2 - 28, 12, o.broken ? "#101622" : "#2e4866");
            pRect(ctx, -hw + 18, hh + 6, hw * 2 - 36, 4, neonCol);
            // Rooftop parapet body
            pRect(ctx, -hw, -hh, hw * 2, hh * 2 - 12, "#242a3a");
            pRect(ctx, -hw + 8, -hh + 8, hw * 2 - 16, hh * 2 - 28, "#1b202e");
            pRect(ctx, -hw, -hh, hw * 2, 6, "#465068"); // bright top parapet highlight
            // AC Fan Units & Rooftop Skylight
            pRect(ctx, -hw + 22, -hh + 20, 32, 28, "#3a4254");
            pRect(ctx, -hw + 26, -hh + 24, 24, 20, "#12161e");
            pRect(ctx, -hw + 34, -hh + 30, 8, 8, "#5c6880");
            pRect(ctx, 20, -hh + 24, 52, 32, "#1c3348");
            pRect(ctx, 24, -hh + 28, 44, 24, "#386888");
            pRect(ctx, 24, -hh + 28, 14, 24, "#68a2c8"); // skylight glare
            // Broken roof screen glitch patch
            if (o.broken) {
                pRect(ctx, -20, -6, 36, 22, "#0d0f16");
                pRect(ctx, -14, -2, 16, 4, "#ff9b42");
                pRect(ctx, -10, 8, 20, 4, "#6ee7ff");
            }
            // Roof warning aviation beacon
            if (Math.sin(nowSec * 3.4 + o.x * 0.01) > 0.25) {
                pRect(ctx, hw - 16, -hh + 12, 6, 6, "#ff5c72");
            }
        } else if (o.kind === "city_bus") {
            const hw = o.hw || 62, hh = o.hh || 22;
            pRect(ctx, -hw + 12, -hh - 5, 16, 6, "#101218"); pRect(ctx, hw - 28, -hh - 5, 16, 6, "#101218");
            pRect(ctx, -hw + 12, hh - 1, 16, 6, "#101218"); pRect(ctx, hw - 28, hh - 1, 16, 6, "#101218");
            pRect(ctx, -hw, -hh, hw * 2, hh * 2, o.broken ? "#333946" : "#3a5678");
            pRect(ctx, -hw + 4, -hh + 4, hw * 2 - 8, 8, o.broken ? "#4c5468" : "#628cb8");
            pRect(ctx, -hw + 8, -hh + 8, hw * 2 - 24, hh * 2 - 16, "#223044");
            // Roof AC pods
            pRect(ctx, -28, -10, 22, 20, "#cfd6e0"); pRect(ctx, 10, -10, 22, 20, "#cfd6e0");
            // Amber headlights + red tail lights + windshield
            pRect(ctx, hw - 10, -hh + 4, 8, hh * 2 - 8, "#82b4d8");
            pRect(ctx, hw - 3, -hh + 4, 4, 8, o.broken ? "#ff9b42" : "#fff1b8");
            pRect(ctx, hw - 3, hh - 12, 4, 8, o.broken ? "#ff9b42" : "#fff1b8");
            pRect(ctx, -hw - 1, -hh + 4, 4, 7, "#ff4858");
            pRect(ctx, -hw - 1, hh - 11, 4, 7, "#ff4858");
        } else if (o.kind === "city_metro") {
            const hw = o.hw || 44, hh = o.hh || 30;
            pRect(ctx, -hw, -hh, hw * 2, hh * 2, "#141822");
            // Descending concrete subway steps
            for (let sy = -hh + 8; sy < hh - 6; sy += 8) {
                pRect(ctx, -hw + 8, sy, hw * 2 - 16, 4, sy < 0 ? "#3c4354" : "#222732");
            }
            // Iron side railings + cyan 'M' glowing portal bar
            pRect(ctx, -hw, -hh, hw * 2, 5, "#7c8498");
            pRect(ctx, -hw, -hh, 5, hh * 2, "#7c8498");
            pRect(ctx, hw - 5, -hh, 5, hh * 2, "#7c8498");
            pRect(ctx, -18, -hh - 12, 36, 12, "#0d1b28");
            pRect(ctx, -14, -hh - 9, 28, 6, "#6ee7ff");
        } else if (o.kind === "city_busstop") {
            const hw = o.hw || 42, hh = o.hh || 18;
            pRect(ctx, -hw, -hh, hw * 2, hh * 2, "rgba(110, 180, 220, 0.25)");
            pRect(ctx, -hw, -hh - 4, hw * 2, 6, "#586278");
            pRect(ctx, -hw, hh - 2, hw * 2, 4, "#384052");
            pRect(ctx, -hw + 4, -hh + 4, 24, 12, "#fff0c4"); // glowing route map box
            pRect(ctx, -8, 2, 38, 8, "#7c5838"); // bench inside shelter
        } else if (o.kind === "city_car" || o.kind === "city_taxi") {
            const isTaxi = o.kind === "city_taxi";
            const body = o.broken ? "#303440" : (isTaxi ? "#c89a2c" : "#6b3d4a");
            const hi = o.broken ? "#505668" : (isTaxi ? "#f2cc5c" : "#96586a");
            pRect(ctx, -24, -16, 12, 6, "#12141a"); pRect(ctx, 12, -16, 12, 6, "#12141a");
            pRect(ctx, -24, 10, 12, 6, "#12141a"); pRect(ctx, 12, 10, 12, 6, "#12141a");
            pRect(ctx, -32, -12, 64, 24, body);
            pRect(ctx, -30, -10, 60, 6, hi);
            pRect(ctx, -14, -10, 28, 20, "#253042");
            pRect(ctx, -10, -8, 10, 16, "#7cb0d8");
            if (isTaxi) pRect(ctx, -4, -4, 8, 8, o.broken ? "#3a3e48" : "#fff8d6");
            pRect(ctx, 28, -9, 4, 6, o.broken ? "#ff9b42" : "#fff1b8");
            pRect(ctx, 28, 3, 4, 6, o.broken ? "#ff9b42" : "#fff1b8");
            pRect(ctx, -32, -9, 4, 5, "#ff4858"); pRect(ctx, -32, 4, 4, 5, "#ff4858");
        } else if (o.kind === "city_planter") {
            pRect(ctx, -26, -20, 52, 40, "#4f3a34");
            pRect(ctx, -22, -16, 44, 32, "#2c231f");
            pEllipse(ctx, 0, -8, 20, 16, "#2c5442", 4);
            pEllipse(ctx, -4, -14, 14, 10, "#427856", 4);
        } else if (o.kind === "city_barrier") {
            pRect(ctx, -28, -8, 56, 16, "#14161e");
            for (let bx = -24; bx < 24; bx += 12) {
                pRect(ctx, bx, -6, 6, 12, "#e8b63c");
            }
            pRect(ctx, -4, -14, 8, 6, Math.sin(nowSec * 6 + o.x) > 0 ? "#ff9b42" : "#442818");
        } else if (o.kind === "city_dumpster") {
            pRect(ctx, -24, -16, 48, 32, "#234a3a");
            pRect(ctx, -22, -14, 44, 10, "#31644e");
            pRect(ctx, -24, -2, 48, 4, "#12241c");
        } else if (o.kind === "city_hydrant") {
            pRect(ctx, -8, -12, 16, 22, "#b8343c");
            pRect(ctx, -12, -6, 24, 6, "#d94e56");
            pRect(ctx, -5, -16, 10, 5, "#e8787e");
        } else if (o.kind === "city_kiosk") {
            pRect(ctx, -26, -28, 52, 44, "#1e222e");
            pRect(ctx, -22, -22, 44, 24, "#101a28");
            pRect(ctx, -18, -18, 36, 16, "#3a5a78");
            for (let ax = -28; ax < 28; ax += 8) pRect(ctx, ax, -34, 8, 8, ((ax / 8) & 1) ? "#e85d75" : "#f4ece0");
            pRect(ctx, -16, 4, 32, 8, "#d8b458");
        } else if (o.kind === "city_lamp") {
            pRect(ctx, -6, 10, 12, 8, "#222634");
            pRect(ctx, -3, -52, 6, 64, "#323848");
            pRect(ctx, -10, -54, 20, 6, "#222634");
            pEllipse(ctx, 0, -48, 36, 26, o.broken ? "rgba(156, 230, 242, 0.22)" : "rgba(255, 220, 136, 0.28)", 4);
            pRect(ctx, -8, -50, 16, 6, o.broken ? "#9ce6f2" : "#fff3c4");
        } else if (o.kind === "city_vending") {
            pRect(ctx, -16, -32, 32, 48, "#1e2c44");
            pRect(ctx, -12, -26, 24, 26, "#7ce4ff");
            pRect(ctx, -10, -22, 6, 6, "#ff6b8b"); pRect(ctx, -2, -22, 6, 6, "#ffe28a"); pRect(ctx, 6, -22, 6, 6, "#98dbab");
            pRect(ctx, -10, 4, 20, 8, "#0e121a");
        } else if (o.kind === "city_bench") {
            pRect(ctx, -24, -8, 48, 16, "#5a3e28");
            pRect(ctx, -24, -6, 48, 4, "#825c3c"); pRect(ctx, -24, 2, 48, 4, "#825c3c");
            pRect(ctx, -24, -10, 6, 20, "#242834"); pRect(ctx, 18, -10, 6, 20, "#242834");
        } else if (o.kind === "city_cone") {
            pRect(ctx, -10, 6, 20, 6, "#e86a32");
            pRect(ctx, -6, -4, 12, 10, "#ff8244");
            pRect(ctx, -4, -10, 8, 6, "#f4f2ea");
            pRect(ctx, -2, -14, 4, 4, "#ff8244");
        }
        ctx.restore();
    }
}
