// Crisp Non-Pixel Ship Scanner Overlay (above CRT)
import { SKILLS_REGISTRY } from "../../data/catalog.js";
import { HP_PER_HEART } from "../../data/enemies-config.js";
import { renderRichText } from "../../data/rich-text.js";
import { iconHtml } from "../icons.js";

// ================= SHIP SCANNER OVERLAY (ABOVE CRT, CRISP NON-PIXEL FONTS + SVG) =================
export function renderScannerOverlay(g) {
    if (!g.scannerSvg || !g.scannerCards || !g.scannerLayer) return;
    const hide = g.mode === "TITLE" || g.mode === "RESULT" || g.mode === "DYING" || g.mode === "RECALLING" || g.ui.isBusy() || g.debug?.isOpen() || g.isPauseMenuOpen?.() || g.isChangelogOpen?.() || !document.getElementById("settings-modal").classList.contains("hidden");
    g.scannerLayer.classList.toggle("hidden", hide);
    if (hide) return;

    const targets = [];

    // A. Damage Scanner Callout directly from Player Ship: [Heart SVG] × N (ONLY if damaged & below max!)
    const damagedLow = Boolean(g.mode === "COMBAT" && g.run && g.run.tookDamage && g.run.hp < g.run.maxHp);
    const showHpAlert = damagedLow && (g.hpAlertTimer > 0 || g.run.hp <= HP_PER_HEART);
    if (showHpAlert) {
        const hp = Math.max(0, Math.round(g.run.hp));
        const col = hp <= HP_PER_HEART ? "#ff384c" : (hp <= HP_PER_HEART * 2 ? "#ff7b3b" : "#dcd6c2");
        const warnTxt = hp <= HP_PER_HEART ? "ESTADO CRÍTICO" : (hp <= HP_PER_HEART * 2 ? "PELIGRO" : (hp <= HP_PER_HEART * 3 ? "PRECAUCIÓN" : "DAÑO RECIBIDO"));
        targets.push({
            wx: g.ship.x, wy: g.ship.y - 6,
            color: col, icon: "heart", title: `${hp}/${g.run.maxHp}`, sub: warnTxt,
            isHpAlert: true, preferDown: false
        });
    } else if (g.mode === "COMBAT" && g.skillReadyTimer > 0 && g.getEquippedSkill()) {
        const sk = g.getEquippedSkill();
        const skCfg = SKILLS_REGISTRY[sk];
        if (skCfg) {
            targets.push({
                wx: g.ship.x + 4, wy: g.ship.y + 4,
                color: "#dcd6c2",
                icon: skCfg.icon,
                title: `${skCfg.shortName} LISTA`,
                isMiniReady: true, preferDown: true
            });
        }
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

    // C. Active Combat: Scan hovered visible enemy OR sticky target (with hysteresis to avoid jitter in swarms!)
    // NEVER show scanner name/HP on Zone Bosses (they have their own dedicated HUD boss bar)!
    if (g.mode === "COMBAT" && g.enemies.length) {
        const isZoneBoss = (e) => e.kind === "chess_boss" || e.kind === "aphyl" || Boolean(g.roomState?.isBossRoom && e.bossTitle);
        const isValid = (e) => e && !e.isAlly && !e.isDummy && !e.broken && e.visibleInLight && e.hp > 0 && !isZoneBoss(e) && g.enemies.includes(e);
        let scanned = null;
        if (g.mouseView.active) {
            const mw = g.r2d.viewportToWorld(g.mouseView.x, g.mouseView.y);
            for (const e of g.enemies) {
                if (!isValid(e)) continue;
                if (Math.hypot(e.x - mw.x, e.y - mw.y) < e.radius + 36) { scanned = e; break; }
            }
        }
        if (!scanned) {
            // Prefer miniboss if visible in light
            const mini = g.enemies.find((e) => isValid(e) && e.bossTitle);
            if (mini) {
                scanned = mini;
            } else {
                const prev = isValid(g._lastScannedEnemy) ? g._lastScannedEnemy : null;
                const prevD = prev ? Math.hypot(prev.x - g.ship.x, prev.y - g.ship.y) : Infinity;
                let best = prev, bestD = prevD;
                for (const e of g.enemies) {
                    if (!isValid(e)) continue;
                    const d = Math.hypot(e.x - g.ship.x, e.y - g.ship.y);
                    // Require a challenger to be noticeably closer (75px) before switching targets
                    if (!prev || d < bestD - 75) { best = e; bestD = d; }
                }
                scanned = best;
            }
        }
        g._lastScannedEnemy = scanned;
        if (scanned) {
            const isMuseum = Boolean(scanned.museumDisplay);
            const ds = scanned.discoveryState || "defeated";
            const scanTitle = (isMuseum && ds === "unseen") ? "???" : (scanned.displayName || "ENTIDAD HOSTIL");
            const bleedPct = (scanned.bleedBuild || 0) > 0 && (scanned.bleedMax || 0) > 0
                ? Math.min(100, Math.round((scanned.bleedBuild / scanned.bleedMax) * 100))
                : 0;
            const subParts = [];
            if ((scanned.hackPct || 0) > 0) subParts.push(`HACKEO ${Math.round(scanned.hackPct)}%`);
            if (bleedPct > 0) subParts.push(`HEMORRAGIA ${bleedPct}%`);
            const hackSub = subParts.length ? subParts.join(" · ") : undefined;
            const scanSub = isMuseum
                ? (ds === "unseen"
                    ? "NO AVISTADO · BLOQUEADO"
                    : (ds === "seen" ? "VISTO · DERROTALO EN COMBATE" : "DERROTADO · CLIC PARA DUELO"))
                : hackSub;
            targets.push({
                wx: scanned.x, wy: scanned.y - (scanned.jumpOffset || 0),
                color: isMuseum
                    ? (ds === "unseen" ? "#6e768e" : (ds === "seen" ? "#a0acc2" : "#e5c158"))
                    : (scanned.bossTitle ? "#e5c158" : "#ff4455"),
                icon: scanned.bossTitle ? "crown" : "enemy",
                title: scanTitle,
                sub: scanSub,
                ...(isMuseum ? {} : { hp: Math.max(0, scanned.hp), maxHp: scanned.maxHp }),
                preferDown: false
            });
        }
    } else {
        g._lastScannedEnemy = null;
    }

    // D. Refugio, Invernadero, Pasillo, Dungeon Exploration & Prologue: Scan hovered or nearby Station/Prop
    // Never leak scanner labels for stations inside undiscovered (shrouded) Refugio wings!
    const canScanDungeonStations = (g.mode === "COMBAT" && g.roomState.cleared && g.stations.length > 0);
    if (g.mode === "REFUGIO" || g.mode === "INVERNADERO" || g.mode === "PASILLO" || canScanDungeonStations || (g.mode === "PROLOGUE" && g.stations.length > 0)) {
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

        const rawLeft = goLeft ? ex : kx;
        const cardLeft = Math.max(12, Math.min(948, rawLeft));
        const cardBottom = 720 - ky + 4;
        let bodyHtml = "";
        if (typeof t.hp === "number" && typeof t.maxHp === "number") {
            const pct = Math.max(0, Math.min(100, (t.hp / t.maxHp) * 100));
            bodyHtml = `
                <div class="scan-tag-sub">HP ${Math.ceil(t.hp)} / ${Math.ceil(t.maxHp)}</div>
                <div class="scan-hp-track"><div class="scan-hp-fill" style="width:${pct.toFixed(0)}%"></div></div>
            `;
        } else if (t.sub) {
            bodyHtml = `<div class="scan-tag-sub">${renderRichText(t.sub, { spriteSize: 12 })}</div>`;
        }

        const tagCls = t.isHpAlert ? "hp-alert" : (t.isMiniReady ? "mini-ready" : "");
        cardsHtml += `
            <div class="scan-tag ${tagCls}" style="left:${cardLeft}px; bottom:${cardBottom}px; --scan-col:${col};">
                <div class="scan-tag-head">${iconHtml(t.icon)}<span>${t.title}</span></div>
                ${bodyHtml}
            </div>
        `;
    }

    // Crisp non-CRT DOM HUD labels, live DPS readout & dialogue bubbles for SAN-TIER 67 (ALWAYS legible!)
    if ((g.arenaMode === "bestiary" || g.inRefugioMuseum) && g.bestiary?.dummy) {
        const d = g.bestiary.dummy;
        const p = g.r2d.worldToViewport(d.x, d.y - 66);
        if (p.x >= -120 && p.x <= 1400 && p.y >= -80 && p.y <= 780) {
            const isMouse = d.mood === "mouse" || (d.mouseTimer || 0) > 0;
            const escTxt = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
            const hpTag = d.immortal ? "∞ INMORTAL" : `${Math.round(d.hp || 0)} / ${Math.round(d.maxHp || 0)} HP`;
            cardsHtml += `<div style="position:absolute;left:${Math.round(p.x)}px;top:${Math.round(p.y)}px;transform:translate(-50%,-100%);font-family:var(--font-mono);font-size:11px;font-weight:800;letter-spacing:0.6px;color:#f4f2ea;text-shadow:0 2px 6px #05060a,0 0 2px #05060a;white-space:nowrap;">${isMouse ? "SAN-TIER 67 [BIGOTES]" : "SAN-TIER 67"} · <span style="color:${d.immortal ? "#9ce6f2" : "#e5c158"};">${hpTag}</span></div>`;
            let topOffset = 18;
            if ((d.comboDmg || 0) > 0) {
                cardsHtml += `<div style="position:absolute;left:${Math.round(p.x)}px;top:${Math.round(p.y - topOffset)}px;transform:translate(-50%,-100%);padding:3px 9px;background:rgba(10,14,22,0.92);border:1px solid rgba(110,231,255,0.62);font-family:var(--font-mono);font-size:11px;font-weight:800;color:#6ee7ff;white-space:nowrap;box-shadow:0 4px 12px rgba(0,0,0,0.5);">DPS ${Math.round(d.dps || 0)} · Σ${Math.round(d.comboDmg)} · ${d.hitCount || 0} HITS</div>`;
                topOffset += 28;
            }
            if (d.quipText && (d.quipTimer || 0) > 0) {
                const qAlpha = Math.min(1, d.quipTimer * 1.35);
                cardsHtml += `<div style="position:absolute;left:${Math.round(p.x)}px;top:${Math.round(p.y - topOffset)}px;transform:translate(-50%,-100%);padding:5px 11px;background:rgba(14,17,26,0.95);border:1px solid #e5c158;font-family:var(--font-ui);font-size:12.5px;font-weight:600;color:#f4f2ea;opacity:${qAlpha.toFixed(2)};white-space:nowrap;box-shadow:0 6px 18px rgba(0,0,0,0.62);">${escTxt(d.quipText)}</div>`;
            }
        }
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

