// HUD Synchronization, Fog-of-War Minimap, Crisp Non-Pixel Ship Scanner Overlay, Lock-On & Custom Cursor

import { CELL_EMPTY, CELL_SCORCHED_WALL, CELL_BORDER } from "../engine/voxel-map.js";
import { ICONS, iconHtml } from "./icons.js";
import { decryptText } from "./reactbits.js";

export function syncHUD(g, animateTitle = false) {
    const hudLayer = document.getElementById("hud-layer");
    const inActiveCombat = g.mode === "COMBAT" && !g.roomState.cleared;
    if (hudLayer) hudLayer.classList.toggle("hud-combat-minimal", inActiveCombat);

    const locEl = document.getElementById("hud-location");
    const refugioWingNames = {
        central: "REFUGIO // SALÓN CENTRAL",
        monitoring: "REFUGIO // MONITOREO",
        greenhouse: "REFUGIO // INVERNADERO LUNAR",
        armory: "REFUGIO // ARMERÍA",
        lounge: "REFUGIO // ZONA DE DESCANSO"
    };
    const nextLoc = g.mode === "PROLOGUE"
        ? (g.prologue?.stage === "vault" ? "BÓVEDA DE CHASIS // 00-B" : (g.prologue?.stage === "empty_refugio" ? "REFUGIO LUNAR // VACÍO" : "PRÓLOGO // 1-1"))
        : (g.mode === "REFUGIO"
            ? (refugioWingNames[g.refugioZone] || "REFUGIO LUNAR")
            : (g.mode === "PASILLO"
                ? `PISO ${g.pasilloState?.floor || g.roomState.floor} · PASILLO`
                : (g.roomState.isBossRoom ? `PISO ${g.roomState.floor} · JEFE` : `PISO ${g.roomState.floor} · SALA ${g.roomState.room}/5`)));
    if (animateTitle) decryptText(locEl, nextLoc, 280);
    else locEl.textContent = nextLoc;

    document.getElementById("hud-attempt").textContent = `INTENTO #${Math.max(1, g.save.attempts)}`;
    document.getElementById("hud-gold").textContent = g.run ? g.run.gold : 0;
    document.getElementById("hud-flowers").textContent = g.save.flores;
    document.getElementById("hud-gifts").textContent = g.save.gifts.length;
    document.getElementById("hud-affinity").textContent = g.save.affinity;

    // 1 Base Heart; ZERO warning effects when at full HP (e.g. 1/1) or unharmed!
    const maxHp = g.run ? g.run.maxHp : (1 + (g.save.upgrades.maxHp || 0) + (g.save.unlockedWing ? 1 : 0));
    const hp = g.run ? Math.max(0, g.run.hp) : maxHp;
    const hpNum = document.getElementById("hud-hp-num");
    if (hpNum) hpNum.textContent = String(hp);

    const hasDamageWarning = Boolean(g.mode === "COMBAT" && g.run && g.run.tookDamage && hp < maxHp);
    const warnClass = hasDamageWarning
        ? (hp === 1 ? "hp-warn-1" : (hp === 2 ? "hp-warn-2" : (hp === 3 ? "hp-warn-3" : "")))
        : "";

    const hpTop = document.getElementById("hud-hp-top");
    if (hpTop) hpTop.className = `hud-chip heart ${warnClass}`;

    const lowV = document.getElementById("low-hp-vignette");
    if (lowV) lowV.className = `low-hp-vignette ${warnClass}`;

    // Equipped 1-slot skill badge in post-combat/Refugio HUD
    const sk = g.getEquippedSkill();
    const skIco = document.getElementById("hud-skill-ico");
    const skName = document.getElementById("hud-skill-name");
    if (skIco) skIco.innerHTML = ICONS[sk === "shield" ? "shield" : "railgun"] || "";
    if (skName) skName.textContent = sk === "shield" ? "ESCUDO FASE" : "RAILGUN";

    const boonsRow = document.getElementById("hud-boons");
    boonsRow.innerHTML = g.run ? g.run.boons.map((b) => `<span class="boon-tag">${b}</span>`).join("") : "";

    const boss = g.enemies.find((e) => e.bossTitle);
    const bossWrap = document.getElementById("boss-bar-wrap");
    if (g.roomState.isMinigame && g.minigame && !g.roomState.cleared) {
        const pct = Math.min(100, Math.round((g.minigame.elapsed / g.minigame.duration) * 100));
        bossWrap.classList.remove("hidden");
        document.getElementById("boss-bar-name").textContent = `BRECHA DE VUELO // PISO ${g.roomState.floor}`;
        document.getElementById("boss-bar-phase").textContent = `${pct}%`;
        document.getElementById("boss-bar-fill").style.width = `${pct}%`;
    } else if (boss) {
        bossWrap.classList.remove("hidden");
        document.getElementById("boss-bar-name").textContent = boss.bossTitle;
        document.getElementById("boss-bar-phase").textContent = `${Math.max(0, Math.ceil((boss.hp / boss.maxHp) * 100))}%`;
        document.getElementById("boss-bar-fill").style.width = `${Math.max(0, (boss.hp / boss.maxHp) * 100)}%`;
    } else {
        bossWrap.classList.add("hidden");
    }

    const mmTag = document.getElementById("minimap-tag");
    if (mmTag) mmTag.textContent = g.roomState.cleared ? "PUERTAS / COFRE" : "EXPLORANDO";
}

// ================= MINIMAP (ILLUMINATED AREAS + POST-CLEAR DOORS & CHEST) =================
export function renderMinimap(g, nowSec) {
    if (g.mode !== "COMBAT" || !g.minimapCtx || !g.voxelMap) return;
    const mctx = g.minimapCtx;
    const mw = g.minimapCanvas.width;
    const mh = g.minimapCanvas.height;
    const vm = g.voxelMap;
    const sx = mw / vm.cols;
    const sy = mh / vm.rows;

    mctx.fillStyle = "#040508";
    mctx.fillRect(0, 0, mw, mh);

    for (let r = 0; r < vm.rows; r++) {
        for (let c = 0; c < vm.cols; c++) {
            const i = vm.idx(c, r);
            if (!vm.explored[i]) continue;
            const v = vm.grid[i];
            if (v === CELL_EMPTY) mctx.fillStyle = "#151822";
            else if (v === CELL_BORDER) mctx.fillStyle = "#5c5a52";
            else mctx.fillStyle = v === CELL_SCORCHED_WALL ? "#9c562c" : "#757268";
            mctx.fillRect(Math.floor(c * sx), Math.floor(r * sy), Math.ceil(sx), Math.ceil(sy));
        }
    }

    for (const l of vm.lamps) {
        if (l.broken) continue;
        const lx = ((l.x + g.arenaW) / (g.arenaW * 2)) * mw;
        const ly = ((l.y + g.arenaH) / (g.arenaH * 2)) * mh;
        mctx.fillStyle = "rgba(255, 229, 150, 0.75)";
        mctx.fillRect(lx - 1.5, ly - 1.5, 3, 3);
    }

    if (g.roomState.cleared) {
        const pulse = 0.65 + Math.sin(nowSec * 7) * 0.35;
        for (const d of g.doors) {
            const dx = ((d.x + g.arenaW) / (g.arenaW * 2)) * mw;
            const dy = ((d.y + g.arenaH) / (g.arenaH * 2)) * mh;
            mctx.fillStyle = d.color || "#f4f3ec";
            mctx.globalAlpha = pulse;
            mctx.fillRect(dx - 5, dy - 2.5, 10, 5);
            mctx.globalAlpha = 1;
        }
        if (g.chest && !g.chest.opened) {
            const cx = ((g.chest.x + g.arenaW) / (g.arenaW * 2)) * mw;
            const cy = ((g.chest.y + g.arenaH) / (g.arenaH * 2)) * mh;
            mctx.fillStyle = "#ffe596";
            mctx.fillRect(cx - 3.5, cy - 3.5, 7, 7);
            mctx.strokeStyle = "#08090c";
            mctx.lineWidth = 1;
            mctx.strokeRect(cx - 3.5, cy - 3.5, 7, 7);
        }
    }

    const px = ((g.ship.x + g.arenaW) / (g.arenaW * 2)) * mw;
    const py = ((g.ship.y + g.arenaH) / (g.arenaH * 2)) * mh;
    mctx.fillStyle = "#e5c158";
    mctx.fillRect(px - 2.5, py - 2.5, 5, 5);
    mctx.strokeStyle = "#ffffff";
    mctx.lineWidth = 1;
    mctx.strokeRect(px - 2.5, py - 2.5, 5, 5);
}

// ================= SHIP SCANNER OVERLAY (ABOVE CRT, CRISP NON-PIXEL FONTS + SVG) =================
export function renderScannerOverlay(g) {
    if (!g.scannerSvg || !g.scannerCards || !g.scannerLayer) return;
    const hide = g.mode === "TITLE" || g.mode === "RESULT" || g.mode === "DYING" || g.ui.isBusy() || g.debug?.isOpen() || !document.getElementById("settings-modal").classList.contains("hidden");
    g.scannerLayer.classList.toggle("hidden", hide);
    if (hide) return;

    const targets = [];

    // A. Damage Scanner Callout directly from Player Ship: [Heart SVG] × N (ONLY if damaged & below max!)
    const damagedLow = Boolean(g.mode === "COMBAT" && g.run && g.run.tookDamage && g.run.hp < g.run.maxHp);
    const showHpAlert = damagedLow && (g.hpAlertTimer > 0 || g.run.hp === 1);
    if (showHpAlert) {
        const hp = Math.max(0, g.run.hp);
        const col = hp <= 1 ? "#ff384c" : (hp === 2 ? "#ff7b3b" : "#dcd6c2");
        const warnTxt = hp <= 1 ? "ESTADO CRÍTICO" : (hp === 2 ? "PELIGRO" : (hp === 3 ? "PRECAUCIÓN" : "DAÑO RECIBIDO"));
        targets.push({
            wx: g.ship.x, wy: g.ship.y - 6,
            color: col, icon: "heart", title: `× ${hp}`, sub: warnTxt,
            isHpAlert: true, preferDown: false
        });
    } else if (g.mode === "COMBAT" && g.skillReadyTimer > 0) {
        const sk = g.getEquippedSkill();
        targets.push({
            wx: g.ship.x + 4, wy: g.ship.y + 4,
            color: "#dcd6c2",
            icon: sk === "shield" ? "shield" : "railgun",
            title: sk === "shield" ? "ESCUDO LISTO" : "RAILGUN LISTO",
            isMiniReady: true, preferDown: true
        });
    }

    // B. Cleared room: Door scanner texts ONLY when close (<= 175px) + Chest scanner when close
    if (g.mode === "COMBAT" && g.roomState.cleared) {
        for (const d of g.doors) {
            if (Math.hypot(d.x - g.ship.x, d.y - g.ship.y) <= 175) {
                targets.push({
                    wx: d.x, wy: d.y + 8,
                    color: d.color || "#e5c158", icon: d.icon || d.reward || "portal",
                    title: d.shortLabel, sub: d.label, preferDown: true
                });
            }
        }
        if (g.chest && !g.chest.opened && Math.hypot(g.chest.x - g.ship.x, g.chest.y - g.ship.y) <= 210) {
            targets.push({
                wx: g.chest.x, wy: g.chest.y - 4,
                color: "#e5c158", icon: "gold",
                title: "COFRE DE RECOMPENSA", sub: "ACÉRCATE PARA ABRIR",
                preferDown: g.chest.y < -200
            });
        }
    }

    // C. Active Combat: Scan hovered visible enemy OR targeted visible enemy (Name + HP!)
    if (g.mode === "COMBAT" && g.enemies.length) {
        let scanned = null;
        if (g.mouseView.active) {
            const mw = g.r2d.viewportToWorld(g.mouseView.x, g.mouseView.y);
            for (const e of g.enemies) {
                if (!e.visibleInLight) continue;
                if (Math.hypot(e.x - mw.x, e.y - mw.y) < e.radius + 36) { scanned = e; break; }
            }
        }
        if (!scanned) {
            const t = g.findNearestEnemy(true);
            if (t && t.visibleInLight) scanned = t;
        }
        if (scanned) {
            targets.push({
                wx: scanned.x, wy: scanned.y - (scanned.jumpOffset || 0),
                color: scanned.bossTitle ? "#e5c158" : "#ff4455",
                icon: scanned.bossTitle ? "crown" : "enemy",
                title: scanned.displayName || "ENTIDAD HOSTIL",
                hp: Math.max(0, scanned.hp), maxHp: scanned.maxHp,
                preferDown: false
            });
        }
    }

    // D. Refugio, Invernadero, Pasillo & Prologue Vault/Empty Refugio: Scan hovered or nearby Station/Prop
    // Never leak scanner labels for stations inside undiscovered (shrouded) Refugio wings!
    if (g.mode === "REFUGIO" || g.mode === "INVERNADERO" || g.mode === "PASILLO" || (g.mode === "PROLOGUE" && g.stations.length > 0)) {
        const isStationShrouded = (st) => {
            if (g.arenaMode !== "refugio" || g.debug?.flags?.fullBright) return false;
            const seen = g.save?.refugioRoomsSeen;
            if (!seen) return false;
            if (st.x < -410 && !seen.monitoring) return true;
            if (st.x > 410 && st.y < -20 && !seen.greenhouse) return true;
            if (st.x > 410 && st.y >= 20 && !seen.armory) return true;
            if (st.y > 290 && !seen.lounge) return true;
            return false;
        };
        let picked = null;
        if (g.mouseView.active) {
            const mw = g.r2d.viewportToWorld(g.mouseView.x, g.mouseView.y);
            for (const st of g.stations) {
                if (isStationShrouded(st)) continue;
                if (Math.hypot(st.x - mw.x, st.y - mw.y) < 58) { picked = st; break; }
            }
        }
        if (!picked) {
            let bestD = 220;
            for (const st of g.stations) {
                if (isStationShrouded(st)) continue;
                const maxD = (st.id === "pasillo_next" || st.id === "portal") ? 175 : 220;
                const d = Math.hypot(st.x - g.ship.x, st.y - g.ship.y);
                if (d < Math.min(bestD, maxD)) { bestD = d; picked = st; }
            }
        }
        if (picked) {
            targets.push({
                wx: picked.x, wy: picked.y,
                color: picked.color || "#dad4bb", icon: picked.icon || "scan",
                title: picked.shortLabel, sub: picked.label,
                preferDown: picked.y < -150
            });
        }
    }

    let svgHtml = "";
    let cardsHtml = "";

    for (const t of targets) {
        const pt = g.r2d.worldToViewport(t.wx, t.wy);
        if (pt.x < -30 || pt.x > 1310 || pt.y < -30 || pt.y > 750) continue;

        const goLeft = t.isHpAlert ? (pt.x > 420) : (t.isMiniReady ? (pt.x > 1050) : (pt.x > 900));
        const goDown = t.preferDown || pt.y < 140;
        const diagX = (goLeft ? -1 : 1) * (t.isMiniReady ? 18 : 34);
        const diagY = (goDown ? 1 : -1) * (t.isMiniReady ? 16 : 30);
        const shelfLen = t.isMiniReady ? 104 : (t.isHpAlert ? 135 : 196);

        const kx = Math.round(pt.x + diagX);
        const ky = Math.round(pt.y + diagY);
        const ex = Math.round(kx + (goLeft ? -shelfLen : shelfLen));
        const col = t.color;

        svgHtml += `
            <circle cx="${Math.round(pt.x)}" cy="${Math.round(pt.y)}" r="${t.isMiniReady ? 2.2 : 3.5}" fill="${col}" />
            ${t.isMiniReady ? "" : `<circle cx="${Math.round(pt.x)}" cy="${Math.round(pt.y)}" r="7" fill="none" stroke="${col}" stroke-width="1.2" opacity="0.65" />`}
            <polyline points="${Math.round(pt.x)},${Math.round(pt.y)} ${kx},${ky} ${ex},${ky}" fill="none" stroke="${col}" stroke-width="${t.isMiniReady ? 1.2 : 1.8}" opacity="${t.isMiniReady ? 0.78 : 1}" />
            <rect x="${ex - 2}" y="${ky - 2}" width="${t.isMiniReady ? 3 : 4}" height="${t.isMiniReady ? 3 : 4}" fill="${col}" />
        `;

        const cardLeft = goLeft ? ex : kx;
        const cardBottom = 720 - ky + 4;
        let bodyHtml = "";
        if (typeof t.hp === "number" && typeof t.maxHp === "number") {
            const pct = Math.max(0, Math.min(100, (t.hp / t.maxHp) * 100));
            bodyHtml = `
                <div class="scan-tag-sub">HP ${Math.ceil(t.hp)} / ${Math.ceil(t.maxHp)}</div>
                <div class="scan-hp-track"><div class="scan-hp-fill" style="width:${pct.toFixed(0)}%"></div></div>
            `;
        } else if (t.sub) {
            bodyHtml = `<div class="scan-tag-sub">${t.sub}</div>`;
        }

        const tagCls = t.isHpAlert ? "hp-alert" : (t.isMiniReady ? "mini-ready" : "");
        cardsHtml += `
            <div class="scan-tag ${tagCls}" style="left:${cardLeft}px; bottom:${cardBottom}px; --scan-col:${col};">
                <div class="scan-tag-head">${iconHtml(t.icon)}<span>${t.title}</span></div>
                ${bodyHtml}
            </div>
        `;
    }

    // Crisp non-pixel damage numbers rendered ABOVE CRT
    for (const ft of g.r2d.floatingTexts) {
        const p = g.r2d.worldToViewport(ft.x, ft.y);
        const alpha = Math.min(1, (ft.life / ft.maxLife) * 1.4);
        const sz = ft.isCrit ? 16 : 12;
        cardsHtml += `<div style="position:absolute;left:${Math.round(p.x)}px;top:${Math.round(p.y)}px;transform:translate(-50%,-50%);font-family:var(--font-mono);font-size:${sz}px;font-weight:800;color:${ft.color};opacity:${alpha.toFixed(2)};text-shadow:0 2px 4px #08090c;white-space:nowrap;">${ft.text}</div>`;
    }

    g.scannerSvg.innerHTML = svgHtml;
    g.scannerCards.innerHTML = cardsHtml;
}

// Light Aim-Assist Lock-On: snaps ONLY when mouse is very close to a visible illuminated enemy
export function updateCombatLockOn(g) {
    const uiOpen = g.ui.isBusy() || !document.getElementById("settings-modal").classList.contains("hidden");
    if (!g.mouseView.active || uiOpen || g.mode !== "COMBAT" || g.enemies.length === 0) {
        g.lockedEnemy = null;
        return;
    }
    const mw = g.r2d.viewportToWorld(g.mouseView.x, g.mouseView.y);

    if (g.lockedEnemy) {
        const alive = g.enemies.includes(g.lockedEnemy) && g.lockedEnemy.hp > 0 && g.lockedEnemy.visibleInLight;
        const d = alive ? Math.hypot(g.lockedEnemy.x - mw.x, g.lockedEnemy.y - mw.y) : Infinity;
        if (!alive || d > 76 + g.lockedEnemy.radius * 0.4) {
            g.lockedEnemy = null;
        }
    }

    if (!g.lockedEnemy) {
        let best = null, bestD = Infinity;
        for (const e of g.enemies) {
            if (!e.visibleInLight || e.hp <= 0) continue;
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
    const uiOpen = g.ui.isBusy() || g.debug?.isOpen() || g.isConfirmOpen() || !document.getElementById("settings-modal").classList.contains("hidden");
    const combatReticle = g.mode === "COMBAT" && !uiOpen;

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

    if (g.lockedEnemy && g.lockedEnemy.visibleInLight && g.lockedEnemy.hp > 0) {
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
    const col = locked ? "#ff4858" : "#f4f2ea";
    const subCol = locked ? "#f4f2ea" : "#dcd6c2";

    // Persistent hollow white cooldown circle beside the 3-vector triangle (blinks 2x on ready)
    const pct = Math.max(0, Math.min(1, g.ship.skillReadyPct ?? 1));
    const ringR = 7.5;
    const circ = 2 * Math.PI * ringR;
    const dashOff = circ * (1 - pct);
    const cxOff = 26, cyOff = -18;
    let ringSvg = "";
    if (pct < 0.999) {
        ringSvg = `
            <g transform="translate(${cxOff}, ${cyOff})">
                <circle cx="0" cy="0" r="${ringR}" fill="none" stroke="rgba(185,180,168,0.16)" stroke-width="1.8"/>
                <circle cx="0" cy="0" r="${ringR}" fill="none" stroke="rgba(210,206,196,0.52)" stroke-width="2"
                    stroke-dasharray="${circ.toFixed(2)}" stroke-dashoffset="${dashOff.toFixed(2)}"
                    transform="rotate(-90)"/>
            </g>
        `;
    } else if (g.skillReadyBlinkTimer > 0) {
        const blinkOn = Math.floor(g.skillReadyBlinkTimer / 0.14) % 2 === 1;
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

    g.cursorSvg.innerHTML = `
        ${ringSvg}
        <g transform="rotate(${rotDeg})">
            ${vecs}
            <circle cx="0" cy="0" r="${(g.reticleRad * 0.62).toFixed(1)}" fill="none" stroke="${subCol}" stroke-width="1" stroke-dasharray="3 4" opacity="0.55"/>
        </g>
        <circle cx="0" cy="0" r="${locked ? 2.6 : 1.8}" fill="${col}" stroke="#08090c" stroke-width="0.9"/>
    `;
}
