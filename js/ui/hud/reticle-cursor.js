// Battle Reticle Mode, Aim-Assist Lock-On & Custom Tactical Cursor
import { WEAPONS_REGISTRY } from "../../data/catalog.js";
import { SQUAD_TUNING } from "../../gameplay/squad-prologue/config.js";

export function isBattleReticleMode(g) {
    if (!g) return false;
    if (g.mode === "COMBAT") return true;
    if (g.mode === "REFUGIO" && Boolean(g.inRefugioMuseum)) return true;
    if (g.mode === "PROLOGUE" && g.prologue) {
        const st = g.prologue.stage;
        return (st === "vault" && Boolean(g.prologue.capsuleDone)) || st === "descent" || st === "crush";
    }
    return false;
}

// Light Aim-Assist Lock-On: snaps ONLY when mouse is very close to a visible illuminated enemy
export function updateCombatLockOn(g) {
    const uiOpen = g.ui.isBusy() || !document.getElementById("settings-modal").classList.contains("hidden");
    const combatNow = isBattleReticleMode(g);
    if (!g.mouseView.active || uiOpen || !combatNow || g.enemies.length === 0) {
        if (!g.save?.settings?.autoAim) g.lockedEnemy = null;
        return;
    }
    const mw = g.r2d.viewportToWorld(g.mouseView.x, g.mouseView.y);

    if (g.lockedEnemy) {
        const alive = g.enemies.includes(g.lockedEnemy) && !g.lockedEnemy.isAlly && g.lockedEnemy.hp > 0 && g.lockedEnemy.visibleInLight;
        const d = alive ? Math.hypot(g.lockedEnemy.x - mw.x, g.lockedEnemy.y - mw.y) : Infinity;
        if (!alive || d > 76 + g.lockedEnemy.radius * 0.4) {
            g.lockedEnemy = null;
        }
    }

    if (!g.lockedEnemy) {
        let best = null, bestD = Infinity;
        for (const e of g.enemies) {
            if (e.isAlly || !e.visibleInLight || e.hp <= 0) continue;
            const d = Math.hypot(e.x - mw.x, e.y - mw.y);
            const acquireRange = 50 + e.radius * 0.4;
            if (d <= acquireRange && d < bestD) { bestD = d; best = e; }
        }
        if (best) {
            g.lockedEnemy = best;
            g.audio.beep(880, 0.025, "triangle", 0.02);
        }
    }
}

export function renderCustomCursor(g, dt, nowSec) {
    if (!g.cursorEl || !g.cursorSvg || !g.mouseView.active) return;
    const uiOpen = g.ui.isBusy() || g.debug?.isOpen() || g.isConfirmOpen() || g.isPauseMenuOpen?.() || g.isChangelogOpen?.() || !document.getElementById("settings-modal").classList.contains("hidden");
    const sqPh = g.squadPrologue?.phase || "";
    const squadCombat = Boolean(g.mode === "SQUAD_PROLOGUE" && g.squadPrologue && (sqPh === "sector_1" || sqPh === "sector_2" || sqPh === "sector_3" || sqPh === "trans_1_2" || sqPh === "trans_2_3"));
    const combatReticle = (isBattleReticleMode(g) || squadCombat) && !uiOpen;

    if (!combatReticle) {
        g.reticlePos.x = g.mouseView.x;
        g.reticlePos.y = g.mouseView.y;
        const s = 1 + g.cursorClickPulse * 0.16;
        g.cursorEl.style.transform = `translate3d(${g.reticlePos.x}px, ${g.reticlePos.y}px, 0)`;
        g.cursorSvg.innerHTML = `
            <g transform="scale(${s.toFixed(3)})">
                <polygon points="0,0 19,9 10,11 7,20" fill="#f4f2ea" stroke="#08090c" stroke-width="2" stroke-linejoin="miter"/>
                <polygon points="0,0 13,6 8,8" fill="#dcd6c2"/>
                <circle cx="0" cy="0" r="2.2" fill="#08090c"/>
            </g>
        `;
        return;
    }

    let targetX = g.mouseView.x;
    let targetY = g.mouseView.y;
    let targetRad = 18 + Math.sin(nowSec * 3.8) * 5;
    let locked = false;

    if (squadCombat) {
        const sqLocked = g.squadPrologue?.lockedEnemy;
        if (sqLocked && sqLocked.hp > 0 && g.squadPrologue.enemies?.includes(sqLocked)) {
            targetX = sqLocked.x;
            targetY = sqLocked.y;
            targetRad = 10.5;
            locked = true;
        }
    } else if (g.lockedEnemy && g.lockedEnemy.visibleInLight && g.lockedEnemy.hp > 0) {
        const ep = g.r2d.worldToViewport(g.lockedEnemy.x, g.lockedEnemy.y - (g.lockedEnemy.jumpOffset || 0));
        targetX = ep.x;
        targetY = ep.y;
        targetRad = 10.5;
        locked = true;
    }

    const follow = 1 - Math.exp(-(locked ? 24 : 35) * dt);
    g.reticlePos.x += (targetX - g.reticlePos.x) * follow;
    g.reticlePos.y += (targetY - g.reticlePos.y) * follow;
    g.reticleRad += (targetRad - g.reticleRad) * (1 - Math.exp(-18 * dt));

    g.cursorEl.style.transform = `translate3d(${g.reticlePos.x.toFixed(1)}px, ${g.reticlePos.y.toFixed(1)}px, 0)`;

    const rotDeg = ((nowSec * (locked ? 165 : 95)) % 360).toFixed(1);
    const r = g.reticleRad.toFixed(1);
    const col = locked ? (g.save?.settings?.autoAim ? "#6ee7ff" : "#ff4858") : "#f4f2ea";
    const subCol = locked ? "#f4f2ea" : "#dcd6c2";

    // Persistent hollow white cooldown circle beside the 3-vector triangle (matches real game & Squad Prologue Dash!)
    const hasEquippedSkill = squadCombat || Boolean(g.getEquippedSkill());
    const pct = squadCombat
        ? Math.max(0, Math.min(1, 1 - (g.squadPrologue.dashCooldown || 0) / SQUAD_TUNING.dashCd))
        : Math.max(0, Math.min(1, g.ship.skillReadyPct ?? 1));
    const readyBlink = squadCombat ? (g.squadPrologue.dashReadyBlinkTimer || 0) : (g.skillReadyBlinkTimer || 0);
    const ringR = 7.5;
    const circ = 2 * Math.PI * ringR;
    const dashOff = circ * (1 - pct);
    const cxOff = 26, cyOff = -18;
    let ringSvg = "";
    if (!hasEquippedSkill) {
        ringSvg = "";
    } else if (pct < 0.999) {
        ringSvg = `
            <g transform="translate(${cxOff}, ${cyOff})">
                <circle cx="0" cy="0" r="${ringR}" fill="none" stroke="rgba(185,180,168,0.16)" stroke-width="1.8"/>
                <circle cx="0" cy="0" r="${ringR}" fill="none" stroke="rgba(210,206,196,0.52)" stroke-width="2"
                    stroke-dasharray="${circ.toFixed(2)}" stroke-dashoffset="${dashOff.toFixed(2)}"
                    transform="rotate(-90)"/>
            </g>
        `;
    } else if (readyBlink > 0) {
        const blinkOn = Math.floor(readyBlink / 0.14) % 2 === 1;
        ringSvg = `
            <g transform="translate(${cxOff}, ${cyOff})">
                <circle cx="0" cy="0" r="${ringR}" fill="none" stroke="#ffffff" stroke-width="${blinkOn ? 2.6 : 1.6}" opacity="${blinkOn ? 1 : 0.28}"/>
                ${blinkOn ? `<circle cx="0" cy="0" r="${ringR + 2.8}" fill="none" stroke="#ffffff" stroke-width="1" opacity="0.6"/>` : ""}
            </g>
        `;
    } else {
        ringSvg = `
            <g transform="translate(${cxOff}, ${cyOff})">
                <circle cx="0" cy="0" r="${ringR}" fill="none" stroke="#ffffff" stroke-width="2.1" opacity="0.94"/>
            </g>
        `;
    }

    let vecs = "";
    for (let k = 0; k < 3; k++) {
        const deg = k * 120;
        vecs += `
            <g transform="rotate(${deg}) translate(0, -${r})">
                <polygon points="0,-5.5 5.5,3 0,0 -5.5,3" fill="${col}" stroke="#08090c" stroke-width="1.3"/>
            </g>
        `;
    }

    // Lanza Charge Meter Bar + Ammo Pips right beside the mouse cursor when Lanza is equipped!
    const eqWep = WEAPONS_REGISTRY[g.save?.equippedWeapon];
    let lanceSvg = "";
    if (eqWep?.isLance) {
        const ch = Math.max(0, Math.min(1, g.ship.lanceCharge || 0));
        const maxL = g.ship.lanceMax || (1 + (g.run?.bonusProjectiles || 0));
        const availL = g.ship.lanceAvail ?? maxL;
        const bx = 26, by = 6;
        const barH = 26, fillH = Math.round(barH * ch);
        const full = ch >= 0.99;
        const barCol = full ? "#9ce6f2" : "#e5c158";
        let pips = "";
        for (let k = 0; k < maxL; k++) {
            const on = k < availL;
            pips += `<rect x="${bx - 1}" y="${by + barH + 3 + k * 5}" width="6" height="3" fill="${on ? "#f4f2ea" : "rgba(180,176,168,0.22)"}" stroke="#08090c" stroke-width="0.6"/>`;
        }
        lanceSvg = `
            <g>
                <rect x="${bx}" y="${by}" width="4.5" height="${barH}" fill="rgba(10,12,18,0.82)" stroke="${full ? "#9ce6f2" : "rgba(220,214,194,0.45)"}" stroke-width="1"/>
                ${fillH > 0 ? `<rect x="${bx + 0.7}" y="${by + barH - fillH}" width="3.1" height="${fillH}" fill="${barCol}"/>` : ""}
                ${pips}
            </g>
        `;
    }

    g.cursorSvg.innerHTML = `
        ${ringSvg}
        ${lanceSvg}
        <g transform="rotate(${rotDeg})">
            ${vecs}
            <circle cx="0" cy="0" r="${(g.reticleRad * 0.62).toFixed(1)}" fill="none" stroke="${subCol}" stroke-width="1" stroke-dasharray="3 4" opacity="0.55"/>
        </g>
        <circle cx="0" cy="0" r="${locked ? 2.6 : 1.8}" fill="${col}" stroke="#08090c" stroke-width="0.9"/>
    `;
}

