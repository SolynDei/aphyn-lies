// Interceptor MK. 02-B Pixel-Art VFX Renderer
// Draws rotary crimson minigun barrel, stealth ghost aura, ambush surge, 180° afterimages & A.PHEM pulse rings.

export function drawInterceptorShipBarrel(ctx, ship, nowSec, equippedWeapon = "pulse") {
    if (equippedWeapon !== "interceptor" || !ship) return;
    const spin = ship.interceptorSpin || 0;
    const ambush = (ship.ambushBuffTimer || 0) > 0;
    const rotOff = Math.sin(nowSec * (12 + spin * 42)) * 1.4;

    ctx.save();
    // Side-mounted rotary minigun housing + gold collar + spinning triple steel barrels
    ctx.translate(10, -2);
    ctx.fillStyle = ambush ? "#ffdbe0" : "#181c26";
    ctx.strokeStyle = "#08090d";
    ctx.lineWidth = 1.4;
    ctx.fillRect(-3.5, -2, 7, 11);
    ctx.strokeRect(-3.5, -2, 7, 11);

    // Crimson A.PHEM drum core
    ctx.fillStyle = ambush ? "#ff2644" : (spin > 0.2 ? "#ff405e" : "#b80d2d");
    ctx.fillRect(-2, 2, 4, 5);
    ctx.fillStyle = "#e5c158";
    ctx.fillRect(-4, -3, 8, 2);

    // Rotating triple barrels projecting ahead of ship wing
    ctx.fillStyle = "#747f99";
    ctx.fillRect(-2.5 + rotOff * 0.45, -18, 2, 15);
    ctx.fillRect(0.8 - rotOff * 0.45, -19, 2, 16);
    ctx.fillStyle = "#c4cde0";
    ctx.fillRect(-0.8 + rotOff * 0.2, -20, 2, 17);

    // Heated muzzle band when spinning up or during ambush buff
    if (spin > 0.35 || ambush) {
        const g = 0.45 + Math.sin(nowSec * 36) * 0.3;
        ctx.fillStyle = ambush ? "#ffdbe0" : `rgba(255, 38, 68, ${Math.min(1, spin * g + 0.25).toFixed(2)})`;
        ctx.fillRect(-3, -20, 6, 3);
    }
    ctx.restore();
}

export function drawInterceptorWorldFx(ctx, ship, enemies, nowSec, equippedWeapon = "pulse") {
    if (!ship) return;

    // 1. 180° flip crimson-ivory ghost afterimages
    if (Array.isArray(ship.interceptorAfterimages) && ship.interceptorAfterimages.length) {
        for (const af of ship.interceptorAfterimages) {
            const u = Math.max(0, af.life / Math.max(0.01, af.maxLife || 0.34));
            ctx.save();
            ctx.translate(af.x, af.y);
            ctx.rotate(af.angle || 0);
            ctx.globalAlpha = u * 0.56;
            ctx.fillStyle = "#ff2644";
            ctx.strokeStyle = "#ffdbe0";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(0, -24); ctx.lineTo(14, 10); ctx.lineTo(0, 6); ctx.lineTo(-14, 10);
            ctx.closePath();
            ctx.fill(); ctx.stroke();
            ctx.restore();
        }
    }

    // 2. Crimson A.PHEM expanding shockwave rings
    if (Array.isArray(ship.aphemRings) && ship.aphemRings.length) {
        for (const rg of ship.aphemRings) {
            const u = Math.max(0, Math.min(1, rg.t / Math.max(0.01, rg.dur || 0.42)));
            const rad = 14 + (rg.r - 14) * (1 - Math.pow(1 - u, 3));
            ctx.save();
            ctx.translate(rg.x, rg.y);
            ctx.globalAlpha = (1 - u) * 0.85;
            ctx.strokeStyle = "#ff2644";
            ctx.lineWidth = 4.2 * (1 - u * 0.65);
            ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.stroke();
            ctx.strokeStyle = "#ffdbe0";
            ctx.lineWidth = 1.5;
            ctx.setLineDash([8, 6]);
            ctx.beginPath(); ctx.arc(0, 0, Math.max(8, rad * 0.84), nowSec * 5, nowSec * 5 + Math.PI * 2); ctx.stroke();
            ctx.restore();
        }
    }

    // 3. Stealth camouflage & 1.0s post-attack ambush halo on the player ship
    if (equippedWeapon === "interceptor") {
        if ((ship.stealthTimer || 0) > 0) {
            const pulse = 0.55 + Math.sin(nowSec * 12) * 0.25;
            ctx.save();
            ctx.translate(ship.x, ship.y);
            ctx.strokeStyle = `rgba(255, 38, 68, ${(0.58 * pulse).toFixed(2)})`;
            ctx.lineWidth = 1.6;
            ctx.setLineDash([5, 5]);
            ctx.beginPath(); ctx.arc(0, 0, 26, nowSec * 2.2, nowSec * 2.2 + Math.PI * 2); ctx.stroke();
            ctx.restore();
        } else if ((ship.ambushBuffTimer || 0) > 0) {
            const aPct = Math.min(1, ship.ambushBuffTimer);
            ctx.save();
            ctx.translate(ship.x, ship.y);
            ctx.strokeStyle = "#ffdbe0";
            ctx.fillStyle = `rgba(255, 38, 68, ${(0.18 * aPct).toFixed(2)})`;
            ctx.lineWidth = 2.2;
            ctx.beginPath(); ctx.arc(0, 0, 24, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * aPct); ctx.fill(); ctx.stroke();
            ctx.restore();
        }
    }

    // 4. Diegetic A.PHEM buildup / silence / slow-mo arcs on affected enemies
    if (Array.isArray(enemies)) {
        for (const e of enemies) {
            if (!e || e.isAlly || e.museumDisplay || e.broken || e.dying || e.hp <= 0) continue;
            const build = e.aphemBuild || 0;
            const silenced = (e.aphemSilenceTimer || 0) > 0;
            const slowed = (e.aphemSlowTimer || 0) > 0;
            if (build <= 0 && !silenced && !slowed) continue;

            const r = (e.radius || 18) + 7;
            ctx.save();
            ctx.translate(e.x, e.y - (e.jumpOffset || 0));
            if (build > 0) {
                ctx.strokeStyle = "rgba(184, 13, 45, 0.35)";
                ctx.lineWidth = 2.2;
                ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
                ctx.strokeStyle = build >= 75 ? "#ffdbe0" : "#ff2644";
                ctx.lineWidth = 2.4;
                ctx.beginPath();
                ctx.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, build / 100));
                ctx.stroke();
            }
            if (slowed) {
                ctx.strokeStyle = "#ffdbe0";
                ctx.lineWidth = 1.6;
                ctx.setLineDash([4, 4]);
                ctx.beginPath(); ctx.arc(0, 0, r + 4, nowSec * 1.6, nowSec * 1.6 + Math.PI * 2); ctx.stroke();
                ctx.setLineDash([]);
            }
            if (silenced) {
                const bx = 0, by = -r - 8;
                ctx.fillStyle = "#b80d2d";
                ctx.fillRect(bx - 5, by - 5, 10, 10);
                ctx.strokeStyle = "#ffdbe0";
                ctx.lineWidth = 1.4;
                ctx.beginPath();
                ctx.moveTo(bx - 3, by - 3); ctx.lineTo(bx + 3, by + 3);
                ctx.moveTo(bx + 3, by - 3); ctx.lineTo(bx - 3, by + 3);
                ctx.stroke();
            }
            ctx.restore();
        }
    }
}
