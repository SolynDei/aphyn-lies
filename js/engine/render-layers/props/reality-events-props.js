// Zona 3 — «La Realidad» High-Craft Pixel-Art Renderers for World Events & Hidden Activities
// Black Boxes, Calibration Caches (Nodes & Signal Hold), Secret LED Wall Bays, Elite Monolith & Temporal Anomalies!

import { pRect, pEllipse, pCable, hash2 } from "../floors/reality/helpers.js";

function drawGlowingChestBody(ctx, x, y, opened, accent) {
    // Contact shadow
    pEllipse(ctx, x, y + 12, 22, 8, "rgba(0,0,0,0.45)", 4);
    // Bolted steel octagonal mount plate
    pRect(ctx, x - 24, y - 6, 48, 22, "#151924");
    pRect(ctx, x - 20, y - 10, 40, 26, "#1f2534");
    pRect(ctx, x - 20, y - 10, 40, 3, "#465066");
    // Chest hull
    pRect(ctx, x - 18, y - 18, 36, 26, "#0b0d14");
    pRect(ctx, x - 16, y - 16, 32, 22, opened ? "#2c313f" : "#3a4254");
    pRect(ctx, x - 14, y - 14, 28, 8, opened ? "#1b1f29" : "#535e76");
    // Brass corner rivets
    pRect(ctx, x - 16, y - 16, 4, 4, "#a68b44");
    pRect(ctx, x + 12, y - 16, 4, 4, "#a68b44");
    pRect(ctx, x - 16, y + 2, 4, 4, "#6f5c2d");
    pRect(ctx, x + 12, y + 2, 4, 4, "#6f5c2d");
    // Central lock stripe & LED bar
    pRect(ctx, x - 16, y - 4, 32, 3, "#141822");
    pRect(ctx, x - 5, y - 7, 10, 9, "#0b0d14");
    pRect(ctx, x - 3, y - 5, 6, 5, opened ? "#4f5666" : accent);
    if (!opened) {
        pRect(ctx, x - 14, y - 12, 28, 2, accent);
    }
}

export function drawRealityBlackBoxProp(ctx, st, nowSec) {
    const opened = Boolean(st.opened);
    const blink = !opened && Math.sin(nowSec * 5.2 + st.x * 0.01) > 0.15;

    ctx.save();
    // Ground skid gouge & dark oil puddle
    pEllipse(ctx, -6, 12, 34, 12, "rgba(0,0,0,0.48)", 4);
    pEllipse(ctx, 10, 14, 16, 7, "rgba(18, 20, 28, 0.72)", 4);
    // Scattered debris rivets / armor plates
    pRect(ctx, -30, 10, 8, 4, "#3b4252");
    pRect(ctx, 22, 8, 6, 6, "#4d5669");
    pRect(ctx, -18, 20, 5, 3, "#2a303e");
    pRect(ctx, 16, 18, 7, 3, "#5a4630");

    // Tilted downed weathered pilot chassis hull
    ctx.rotate(st.angle || 0.35);
    ctx.fillStyle = "#0a0c12";
    ctx.beginPath();
    ctx.moveTo(28, -2); ctx.lineTo(4, -14); ctx.lineTo(-18, -22); ctx.lineTo(-26, -12);
    ctx.lineTo(-22, 6); ctx.lineTo(-12, 16); ctx.lineTo(14, 12);
    ctx.closePath();
    ctx.fill();

    // Slate wings (left torn shorter exposing copper wire!)
    ctx.fillStyle = "#626b7d";
    ctx.beginPath(); ctx.moveTo(24, -1); ctx.lineTo(2, -12); ctx.lineTo(-16, -19); ctx.lineTo(-21, -9); ctx.lineTo(-14, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#3a404f";
    ctx.beginPath(); ctx.moveTo(24, -1); ctx.lineTo(8, 10); ctx.lineTo(-12, 13); ctx.lineTo(-18, 4); ctx.closePath(); ctx.fill();

    // Broken rear nacelle + exposed scorched wires
    pRect(ctx, -26, -11, 10, 12, "#242936");
    pRect(ctx, -24, -8, 6, 2, "#d97a36");
    pRect(ctx, -22, -4, 7, 2, "#4aa8cc");

    // Cracked dark cockpit glass + faint cyan flicker
    pRect(ctx, 0, -6, 12, 8, "#101622");
    pRect(ctx, 2, -4, 7, 3, opened ? "#2d3544" : (blink ? "#6ee7ff" : "#3a7890"));
    pRect(ctx, 5, -5, 2, 7, "#0a0c12"); // vertical crack

    // Gold/amber Black Box beacon LED on spine
    pRect(ctx, -10, -4, 6, 6, "#161922");
    pRect(ctx, -9, -3, 4, 4, opened ? "#4a505e" : (blink ? "#ffe596" : "#b58b32"));
    ctx.restore();

    if (!opened && blink) {
        const g = ctx.createRadialGradient(0, -4, 2, 0, -4, 46);
        g.addColorStop(0, "rgba(255, 229, 150, 0.34)");
        g.addColorStop(1, "rgba(255, 229, 150, 0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, -4, 46, 0, Math.PI * 2); ctx.fill();
    }
}

export function drawRealityCacheProp(ctx, st, nowSec, bob) {
    const opened = st.cacheState === "opened";
    const isNodes = st.variant === "nodes";
    const accent = isNodes ? "#98dbab" : "#6ee7ff";

    drawGlowingChestBody(ctx, 0, 4, opened, accent);

    // Floating holographic status icon above sealed chest
    if (!opened) {
        const y = -30 + bob * 0.6;
        pRect(ctx, -6, y - 6, 12, 12, "#0b0e15");
        pRect(ctx, -4, y - 4, 8, 8, accent);
        pRect(ctx, -2, y - 2, 4, 4, "#ffffff");
    }

    // Signal Hold active spinning shield bubble!
    if (!opened && !isNodes && st.cacheState === "active") {
        const pulse = 0.5 + Math.sin(nowSec * 9) * 0.25;
        ctx.strokeStyle = `rgba(110, 231, 255, ${pulse.toFixed(2)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(0, -4, 28, 0, Math.PI * 2); ctx.stroke();
    }
}

export function drawRealitySecretWallProp(ctx, st, nowSec, bob) {
    const w = st.w || 128;
    const h = st.h || 68;
    const hw = w / 2, hh = h / 2;
    const state = st.wallState || "sealed";
    if (!st.onWall) {
        pEllipse(ctx, 0, hh + 6, hw + 6, 12, "rgba(0,0,0,0.48)", 4);
    }

    if (state === "sealed") {
        const tick = Math.floor(nowSec * 8 + st.x * 0.05);
        const flash = (st.hitFlash || 0) > 0;
        // Raised steel bezel frame
        pRect(ctx, -hw - 4, -hh - 4, w + 8, h + 8, "#0b0d14");
        pRect(ctx, -hw, -hh, w, h, flash ? "#ffffff" : "#18202c");
        // Subtle distorted color-bar flicker betraying secret wall!
        const cols = ["#24384e", "#1f2e3a", "#3d2630", "#223d30", "#2e485c"];
        for (let row = 0; row < 6; row++) {
            const c = flash ? "#ffe596" : cols[Math.floor(hash2(row, tick >> 1) * cols.length)];
            const shift = Math.round((hash2(row + 3, tick) - 0.5) * 8);
            pRect(ctx, -hw + 6 + Math.max(0, shift), -hh + 6 + row * 9, w - 12 - Math.abs(shift), 6, c);
        }
        // Cracked sparking cyan-amber seam corner (diegetic visual hint!)
        pRect(ctx, hw - 30, hh - 26, 24, 20, "#0b0e15");
        pCable(ctx, hw - 26, hh - 10, hw - 8, hh - 22, -4, 2, "#e58e40", "#ffd8a8");
        if (tick % 3 === 0) {
            pRect(ctx, hw - 18, hh - 18, 5, 5, "#6ee7ff");
            pRect(ctx, hw - 16, hh - 16, 2, 2, "#ffffff");
        }
        // Damage crack progression when shot
        const dmgPct = 1 - Math.max(0, (st.hp || 0) / Math.max(1, st.maxHp || 55));
        if (dmgPct > 0.15) {
            pRect(ctx, -18, -8, 36, 4, "#0b0d14");
            pRect(ctx, -14, -4, 4, 20, "#0b0d14");
            pRect(ctx, 10, -20, 4, 28, "#e5c158");
        }
        // Subtle dashed hazard corners
        pRect(ctx, -hw, -hh, 14, 3, "#e5c158");
        pRect(ctx, -hw, -hh, 3, 14, "#e5c158");
        pRect(ctx, hw - 14, -hh, 14, 3, "#e5c158");
        pRect(ctx, hw - 3, -hh, 3, 14, "#e5c158");
        return;
    }

    // BROKEN / CLAIMED: Recessed lit industrial storage bay!
    pRect(ctx, -hw - 4, -hh - 4, w + 8, h + 8, "#0a0c12");
    pRect(ctx, -hw + 2, -hh + 2, w - 4, h - 4, "#1a1f2b");
    // Recessed shelf slats inside bay
    pRect(ctx, -hw + 8, -hh + 8, w - 16, 6, "#2c3446");
    pRect(ctx, -hw + 8, -hh + 24, w - 16, 4, "#242b3a");
    // Jagged broken LED shard edges along frame
    pRect(ctx, -hw, -hh, 18, 12, "#2f4052");
    pRect(ctx, hw - 22, -hh, 22, 10, "#2a3548");
    pRect(ctx, -hw + 2, hh - 8, 16, 8, "#161d28");
    pRect(ctx, hw - 16, hh - 10, 16, 10, "#161d28");

    if (state === "broken") {
        // Warm amber spotlight pool + floating loot crate inside revealed bay!
        const g = ctx.createRadialGradient(0, 0, 6, 0, 0, 64);
        g.addColorStop(0, "rgba(255, 224, 140, 0.42)");
        g.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = g;
        ctx.fillRect(-hw, -hh, w, h);
        drawGlowingChestBody(ctx, 0, Math.round(6 + bob * 0.5), false, "#ffe596");
    }
}

export function drawRealityMonolithProp(ctx, st, nowSec, bob) {
    const state = st.monolithState || "idle";
    const cleared = state === "cleared";
    const active = state === "active";
    const pulse = 0.55 + Math.sin(nowSec * (active ? 8 : 3.2)) * 0.35;
    const gold = cleared ? "#5e5746" : "#e5c158";

    // Grand octagonal dais base
    pEllipse(ctx, 0, 16, 48, 22, "rgba(0,0,0,0.52)", 4);
    pRect(ctx, -40, 2, 80, 20, "#161a24");
    pRect(ctx, -34, -4, 68, 24, "#242938");
    pRect(ctx, -34, -4, 68, 3, cleared ? "#454c5a" : "#8c763e");

    // Engraved golden halo ring floating behind the kneeling ancient chassis
    if (!cleared) {
        ctx.save();
        ctx.translate(0, -24 + bob * 0.3);
        ctx.rotate(nowSec * (active ? 1.8 : 0.45));
        ctx.strokeStyle = `rgba(229, 193, 88, ${(0.45 + pulse * 0.4).toFixed(2)})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeRect(-24, -24, 48, 48);
        ctx.restore();
    }

    // Imposing kneeling weathered ancient pilot hull
    pRect(ctx, -20, -40, 40, 52, "#0b0d14");
    pRect(ctx, -16, -36, 32, 46, cleared ? "#3b404e" : "#565e70");
    // Broad shoulder pauldrons with ivory/gold trim
    pRect(ctx, -28, -32, 16, 22, "#0b0d14");
    pRect(ctx, -26, -30, 12, 18, "#454c5c");
    pRect(ctx, -26, -30, 12, 4, gold);
    pRect(ctx, 12, -32, 16, 22, "#0b0d14");
    pRect(ctx, 14, -30, 12, 18, "#383f4d");
    pRect(ctx, 14, -30, 12, 4, gold);
    // Kneeling bowed visor crest + core rune
    pRect(ctx, -8, -48, 16, 14, "#0b0d14");
    pRect(ctx, -6, -46, 12, 10, "#6c7484");
    pRect(ctx, -4, -40, 8, 3, cleared ? "#262b36" : "#ffe596");
    // Carved vertical golden sigil across chest
    pRect(ctx, -3, -24, 6, 22, gold);
    pRect(ctx, -9, -16, 18, 4, gold);
}

// World-space floor overlays (drawn in post-darkness pass so they shine unmistakably in dark!)
export function drawRealityEventsOverlay(ctx, state, nowSec) {
    const ev = state.reality?.events;
    if (!ev) return;

    // 0. Black Boxes / Downed Pilot Chassis (always rendered regardless of opened state!)
    for (const bb of (ev.blackBoxes || [])) {
        ctx.save();
        ctx.translate(bb.x, bb.y);
        drawRealityBlackBoxProp(ctx, { x: bb.x, y: bb.y, angle: bb.angle, opened: bb.opened }, nowSec);
        ctx.restore();
    }

    // 1. Calibration Caches: node cable traces + pressure pads OR enlarged 8s signal hold ring + chest body
    for (const c of (ev.caches || [])) {
        const bob = Math.sin(nowSec * 3 + c.x * 0.02) * 2.5;
        if (c.state !== "opened") {
            if (c.variant === "nodes") {
                for (const n of c.nodes) {
                    ctx.save();
                    ctx.strokeStyle = n.active ? "rgba(152, 219, 171, 0.85)" : "rgba(124, 136, 158, 0.45)";
                    ctx.lineWidth = n.active ? 3.2 : 2;
                    ctx.setLineDash(n.active ? [] : [8, 8]);
                    ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(c.x, c.y); ctx.stroke();
                    ctx.setLineDash([]);
                    pEllipse(ctx, n.x, n.y, 34, 24, n.active ? "rgba(152, 219, 171, 0.25)" : "rgba(229, 193, 88, 0.14)", 4);
                    pRect(ctx, n.x - 16, n.y - 12, 32, 24, "#0b0d14");
                    pRect(ctx, n.x - 12, n.y - 8, 24, 16, n.active ? "#98dbab" : "#3a404f");
                    pRect(ctx, n.x - 6, n.y - 4, 12, 8, n.active ? "#ffffff" : "#e5c158");
                    ctx.restore();
                }
            } else if (c.variant === "signal_hold") {
                const active = c.state === "active";
                const pct = Math.max(0, Math.min(1, c.progress / Math.max(0.1, c.dur)));
                ctx.save();
                ctx.fillStyle = active ? "rgba(110, 231, 255, 0.10)" : "rgba(110, 231, 255, 0.04)";
                ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2); ctx.fill();
                ctx.strokeStyle = active ? "#6ee7ff" : "rgba(110, 231, 255, 0.42)";
                ctx.lineWidth = active ? 3.2 : 2;
                ctx.setLineDash([12, 8]);
                ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2); ctx.stroke();
                ctx.setLineDash([]);
                if (active) {
                    ctx.strokeStyle = "#ffffff";
                    ctx.lineWidth = 5;
                    ctx.beginPath();
                    ctx.arc(c.x, c.y, c.r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
                    ctx.stroke();
                    ctx.font = "bold 16px monospace";
                    ctx.textAlign = "center";
                    ctx.fillStyle = "#6ee7ff";
                    ctx.fillText(`${(c.dur - c.progress).toFixed(1)}s`, c.x, c.y - 48);
                }
                ctx.restore();
            }
        }
        ctx.save();
        ctx.translate(c.x, c.y);
        drawRealityCacheProp(ctx, { variant: c.variant, cacheState: c.state }, nowSec, bob);
        ctx.restore();
    }

    // 2. Optional Elite Duel Monolith + active golden perimeter ring
    if (ev.monolith) {
        const m = ev.monolith;
        if (m.state === "active") {
            ctx.save();
            ctx.strokeStyle = `rgba(229, 193, 88, ${(0.38 + Math.sin(nowSec * 5) * 0.18).toFixed(2)})`;
            ctx.lineWidth = 3;
            ctx.setLineDash([16, 12]);
            ctx.beginPath(); ctx.arc(m.x, m.y, m.arenaR, 0, Math.PI * 2); ctx.stroke();
            ctx.setLineDash([]);
            ctx.restore();
        }
        ctx.save();
        ctx.translate(m.x, m.y);
        drawRealityMonolithProp(ctx, { monolithState: m.state }, nowSec, Math.sin(nowSec * 3 + m.x * 0.02) * 2.5);
        ctx.restore();
    }

    // 3. Secret LED Walls / Hidden Storage Bays (drawn here so sealed panels NEVER hijack Left-Click shooting!)
    for (const sw of (ev.secretWalls || [])) {
        ctx.save();
        ctx.translate(sw.x, sw.y);
        drawRealitySecretWallProp(ctx, {
            w: sw.w, h: sw.h,
            onWall: Boolean(sw.onWall),
            wallState: sw.state,
            hp: sw.hp, maxHp: sw.maxHp,
            hitFlash: sw.hitFlash,
            x: sw.x
        }, nowSec, Math.sin(nowSec * 3 + sw.x * 0.02) * 2.5);
        ctx.restore();
    }
}
