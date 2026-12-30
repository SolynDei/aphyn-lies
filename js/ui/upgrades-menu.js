// APHYN LIES — La Escotilla A/B (8 Dual Combat Rows) + Field Gear (incl. Silueta) & Free Token Refund Menu
// - Fichas (save.upgradeTokens) ONLY exist here inside the Escotilla matrix (never in the HUD currency bar!).
// - Buying spends Fichas FIRST (1:1 value), then Flores, and accumulates save.upgradeSpentTotal.
// - Refunding is 100% FREE and converts all invested credits into Fichas!

import { COMBAT_PERM_TUNING } from "../data/catalog.js";
import {
    ESCOTILLA_ROWS,
    FIELD_GEAR_UPGRADES,
    ensureEscotillaState,
    getEscotillaRowState,
    setEscotillaRowSide,
    getEscotillaTotalABRanks,
    getFieldGearTotalRanks,
    computeEscotillaRunBonuses,
    computeEscotillaRefundSum
} from "../data/escotilla.js";
import { persistSave } from "../core/save.js";
import { iconHtml } from "./icons.js";

let activeGame = null;
let activeTab = "ab"; // "ab" | "field"
let selectedRowId = ESCOTILLA_ROWS[0]?.id || "esc_arsenal";
let selectedFieldKey = FIELD_GEAR_UPGRADES[0]?.key || "light";
let lastBoughtKey = "";
let lastUnlockedKey = "";
let listenersBound = false;

function getMissingRequirements(u, save) {
    if (!u?.requires) return [];
    const list = Array.isArray(u.requires) ? u.requires : [u.requires];
    return list.filter((req) => (Math.max(0, Number(save?.upgrades?.[req.key]) || 0)) < (req.level || 1));
}

function isUpgradeLocked(u, save) {
    return getMissingRequirements(u, save).length > 0;
}

function formatMissingReqLabel(u, save) {
    const missing = getMissingRequirements(u, save);
    if (!missing.length) return "";
    return missing.map((r) => r.label || `${r.key} ${r.level}`).join(" + ");
}

function getTotalActiveRanks(save) {
    return getEscotillaTotalABRanks(save) + getFieldGearTotalRanks(save);
}

export function getUpgradeNextCost(u, lvl) {
    if (!u || lvl >= u.maxLevel) return 0;
    return Math.max(1, Number(u.costs?.[lvl] ?? 3));
}

function pulseElement(el, cls, ms = 320) {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    setTimeout(() => el.classList.remove(cls), ms);
}

function playUpgradeChord(audio, newRank, maxLevel) {
    if (!audio) return;
    const root = 430 + newRank * 78;
    audio.beep(root, 0.075, "triangle", 0.05);
    setTimeout(() => audio.beep(Math.round(root * 1.25), 0.085, "triangle", 0.045), 48);
    if (newRank >= maxLevel) {
        setTimeout(() => audio.beep(Math.round(root * 1.5), 0.13, "sine", 0.055), 98);
    }
}

function playRefundArpeggio(audio) {
    if (!audio) return;
    [880, 740, 622, 523, 659].forEach((hz, idx) => {
        setTimeout(() => audio.beep(hz, 0.07, idx === 4 ? "sine" : "triangle", 0.045), idx * 42);
    });
}

function playDenyBuzz(audio) {
    if (!audio) return;
    audio.beep(165, 0.07, "sawtooth", 0.04);
    setTimeout(() => audio.beep(132, 0.09, "sawtooth", 0.04), 55);
}

export function isUpgradesMatrixOpen() {
    const modal = document.getElementById("upgrades-modal");
    return Boolean(modal && !modal.classList.contains("hidden"));
}

export function closeUpgradesMatrix() {
    const modal = document.getElementById("upgrades-modal");
    if (!modal || modal.classList.contains("hidden")) return;
    modal.classList.add("hidden");
    modal.setAttribute("aria-hidden", "true");
    if (activeGame?.audio) activeGame.audio.beep(420, 0.035, "triangle", 0.025);
}

function ensureBound() {
    if (listenersBound) return;
    listenersBound = true;

    const modal = document.getElementById("upgrades-modal");
    document.getElementById("upg-close-btn")?.addEventListener("click", (e) => {
        e.stopPropagation();
        closeUpgradesMatrix();
    });
    modal?.addEventListener("pointerdown", (e) => {
        if (e.button === 2 || e.target === modal) {
            e.stopPropagation();
            closeUpgradesMatrix();
        }
    });
    document.getElementById("upg-refund-btn")?.addEventListener("click", (e) => {
        e.stopPropagation();
        if (activeGame) handleRefundAll(activeGame);
    });
    document.getElementById("upg-tabs")?.addEventListener("click", (e) => {
        const btn = e.target.closest(".upg-tab-btn");
        if (!btn) return;
        e.stopPropagation();
        const nextTab = btn.getAttribute("data-upg-tab") === "field" ? "field" : "ab";
        if (nextTab === activeTab) return;
        activeTab = nextTab;
        activeGame?.audio?.beep?.(580, 0.03, "triangle", 0.025);
        renderUpgradesMatrix(activeGame);
    });
    window.addEventListener("keydown", (e) => {
        if (!isUpgradesMatrixOpen()) return;
        if (e.code === "Escape" && !e.repeat) {
            e.preventDefault();
            e.stopPropagation();
            closeUpgradesMatrix();
        }
    });
}

function spendUpgradeCurrency(g, cost) {
    const save = g.save;
    const tokens = Math.max(0, Number(save.upgradeTokens) || 0);
    const flores = Math.max(0, Number(save.flores) || 0);
    if (tokens + flores < cost) {
        playDenyBuzz(g.audio);
        pulseElement(document.getElementById("upg-tokens-pill"), "deny", 280);
        pulseElement(document.getElementById("upg-flowers-pill"), "deny", 280);
        g.ui.toast(`Recursos insuficientes: necesitas ${cost} Fichas o Flores`);
        return null;
    }
    const usedTokens = Math.min(tokens, cost);
    const usedFlowers = cost - usedTokens;
    save.upgradeTokens = tokens - usedTokens;
    save.flores = flores - usedFlowers;
    save.upgradeSpentTotal = (Number(save.upgradeSpentTotal) || 0) + cost;
    if (usedFlowers > 0) save.stats.flowersGiven = (save.stats.flowersGiven || 0) + usedFlowers;
    return { usedTokens, usedFlowers };
}

function buyEscotillaABRank(g, rowId) {
    const st = getEscotillaRowState(g.save, rowId);
    if (!st || st.maxed) return;
    const paid = spendUpgradeCurrency(g, st.nextCost);
    if (!paid) return;

    g.save.escotillaAB[rowId].level = st.level + 1;
    persistSave(g.save);
    g.syncHUD(false);

    selectedRowId = rowId;
    lastBoughtKey = rowId;
    playUpgradeChord(g.audio, st.level + 1, st.maxLevel);
    if (paid.usedTokens > 0) pulseElement(document.getElementById("upg-tokens-pill"), "pop", 300);
    if (paid.usedFlowers > 0) pulseElement(document.getElementById("upg-flowers-pill"), "pop", 300);
    if (g.mode === "REFUGIO" && g.r2d) {
        g.r2d.spawnParticles(-985, -70, paid.usedTokens > 0 ? "#e5c158" : "#9ce6f2", 10, 130);
    }
    renderUpgradesMatrix(g);
    lastBoughtKey = "";
}

function buyFieldGearUpgrade(g, u) {
    const save = g.save;
    ensureEscotillaState(save);
    if (isUpgradeLocked(u, save)) {
        playDenyBuzz(g.audio);
        g.ui.toast(`Bloqueada: requiere ${formatMissingReqLabel(u, save)}`);
        return;
    }
    const lvl = Math.max(0, Number(save.upgrades[u.key]) || 0);
    if (lvl >= u.maxLevel) return;
    const paid = spendUpgradeCurrency(g, getUpgradeNextCost(u, lvl));
    if (!paid) return;

    save.upgrades[u.key] = lvl + 1;
    persistSave(save);
    g.syncHUD(false);

    selectedFieldKey = u.key;
    lastBoughtKey = u.key;
    lastUnlockedKey = "";

    const newlyUnlocked = FIELD_GEAR_UPGRADES.find((other) => {
        if (!other.requires || isUpgradeLocked(other, save)) return false;
        return other.requires.some((r) => r.key === u.key && lvl + 1 === r.level);
    });
    if (newlyUnlocked) {
        lastUnlockedKey = newlyUnlocked.key;
        g.audio.playSfx("seal");
        g.ui.toast(`¡${newlyUnlocked.title} desbloqueada en Equipo de Campo!`);
    } else {
        playUpgradeChord(g.audio, lvl + 1, u.maxLevel);
    }
    if (paid.usedTokens > 0) pulseElement(document.getElementById("upg-tokens-pill"), "pop", 300);
    if (paid.usedFlowers > 0) pulseElement(document.getElementById("upg-flowers-pill"), "pop", 300);
    if (g.mode === "REFUGIO" && g.r2d) {
        g.r2d.spawnParticles(-985, -70, paid.usedTokens > 0 ? "#e5c158" : "#9ce6f2", 10, 130);
    }
    renderUpgradesMatrix(g);
    lastBoughtKey = "";
    lastUnlockedKey = "";
}

function handleRefundAll(g) {
    const save = g.save;
    ensureEscotillaState(save);
    const totalRanks = getTotalActiveRanks(save);
    if (totalRanks <= 0) return;

    const refundAmount = computeEscotillaRefundSum(save);
    for (const row of ESCOTILLA_ROWS) {
        save.escotillaAB[row.id].level = 0;
    }
    for (const u of FIELD_GEAR_UPGRADES) {
        save.upgrades[u.key] = 0;
    }
    // Also zero legacy nightVision on full refund so nothing silently persists
    save.upgrades.nightVision = 0;
    save.upgradeTokens = (Number(save.upgradeTokens) || 0) + refundAmount;
    save.upgradeSpentTotal = 0;

    persistSave(save);
    g.syncHUD(false);
    playRefundArpeggio(g.audio);
    pulseElement(document.getElementById("upg-window"), "refund-flash", 440);
    pulseElement(document.getElementById("upg-tokens-pill"), "pop", 340);
    if (g.mode === "REFUGIO" && g.r2d) {
        g.r2d.spawnRing(-985, -70, "#e5c158", 86);
        g.r2d.spawnParticles(-985, -70, "#ffe596", 16, 165);
    }
    g.ui.toast(`Reembolso completado: +${refundAmount} Fichas listas para reasignar`);
    renderUpgradesMatrix(g);
}

function renderDoorsBar() {
    const bar = document.getElementById("upg-doors-bar");
    if (!bar) return;
    bar.classList.add("hidden");
    bar.innerHTML = "";
}

function formatPaymentLabel(cost, tokens) {
    if (tokens >= cost) return `${iconHtml("token")}<span>${cost} ${cost === 1 ? "FICHA" : "FICHAS"}</span>`;
    if (tokens > 0) return `${iconHtml("token")}<span>${tokens}</span> + ${iconHtml("flower")}<span>${cost - tokens}</span>`;
    return `${iconHtml("flower")}<span>${cost} ${cost === 1 ? "FLOR" : "FLORES"}</span>`;
}

function renderABGrid(g, tokens, budget) {
    const grid = document.getElementById("upg-ab-grid");
    if (!grid) return;
    grid.innerHTML = "";
    for (const row of ESCOTILLA_ROWS) {
        const st = getEscotillaRowState(g.save, row.id);
        const isSel = row.id === selectedRowId;
        const canBuy = !st.maxed && budget >= st.nextCost;
        let pips = "";
        for (let i = 0; i < st.maxLevel; i++) pips += `<span class="upg-pip ${i < st.level ? "filled" : ""}"></span>`;

        const el = document.createElement("div");
        el.className = [
            "upg-ab-row",
            isSel ? "is-selected" : "",
            st.level > 0 ? "is-owned" : "",
            st.maxed ? "is-maxed" : "",
            lastBoughtKey === row.id ? "just-bought" : ""
        ].filter(Boolean).join(" ");
        el.innerHTML = `
            <div class="upg-ab-head">
                <span class="upg-ab-title">${iconHtml(row.icon)}<span>${row.title.toUpperCase()}</span></span>
                <span class="upg-ab-meta">${st.maxed ? "MÁX" : `NV ${st.level}/${st.maxLevel}`} · ${st.maxed ? "★" : `<span class="upg-tile-cost ${tokens > 0 && canBuy ? "uses-tokens" : ""}">${iconHtml(tokens > 0 ? "token" : "flower")}${st.nextCost}</span>`}</span>
            </div>
            <div class="upg-ab-sides">
                <button type="button" class="upg-ab-side side-a ${st.side === "A" ? "is-active" : ""}" data-side="A">
                    <strong>A · ${row.sideA.label}</strong>
                    <small>${row.sideA.shortDesc}</small>
                </button>
                <button type="button" class="upg-ab-side side-b ${st.side === "B" ? "is-active" : ""}" data-side="B">
                    <strong>B · ${row.sideB.label}</strong>
                    <small>${row.sideB.shortDesc}</small>
                </button>
            </div>
            <div class="upg-ab-foot">
                <div class="upg-pips">${pips}</div>
                <small style="font-family:var(--font-mono);font-size:9px;color:${st.level > 0 ? "#ffe88e" : "var(--dim)"}">${(st.side === "A" ? row.sideA : row.sideB).statFmt(st.level)}</small>
            </div>
        `;
        el.addEventListener("click", (e) => {
            e.stopPropagation();
            const sideBtn = e.target.closest("[data-side]");
            if (sideBtn) {
                const pick = sideBtn.getAttribute("data-side");
                if (st.side !== pick) {
                    setEscotillaRowSide(g.save, row.id, pick);
                    persistSave(g.save);
                    g.audio?.beep?.(pick === "A" ? 560 : 620, 0.03, "triangle", 0.025);
                }
                selectedRowId = row.id;
                renderUpgradesMatrix(g);
                return;
            }
            if (selectedRowId !== row.id) {
                selectedRowId = row.id;
                g.audio?.beep?.(540, 0.025, "triangle", 0.02);
                renderUpgradesMatrix(g);
            } else if (!st.maxed) {
                buyEscotillaABRank(g, row.id);
            }
        });
        grid.appendChild(el);
    }
}

function renderFieldGrid(g, tokens, budget) {
    const grid = document.getElementById("upg-grid");
    if (!grid) return;
    grid.innerHTML = "";
    for (const u of FIELD_GEAR_UPGRADES) {
        const locked = isUpgradeLocked(u, g.save);
        const lvl = Math.max(0, Math.min(u.maxLevel, Number(g.save.upgrades?.[u.key]) || 0));
        const maxed = !locked && lvl >= u.maxLevel;
        const cost = locked ? (u.costs?.[0] ?? 14) : getUpgradeNextCost(u, lvl);
        const affordable = !locked && !maxed && budget >= cost;
        const usesTokens = !locked && !maxed && tokens > 0;
        const isSel = u.key === selectedFieldKey;

        const tile = document.createElement("button");
        tile.type = "button";
        tile.setAttribute("role", "option");
        tile.setAttribute("aria-selected", isSel ? "true" : "false");
        tile.className = [
            "upg-tile",
            isSel ? "is-selected" : "",
            locked ? "is-locked" : "",
            lvl > 0 ? "is-owned" : "",
            maxed ? "is-maxed" : "",
            !affordable && !maxed && !locked ? "cant-afford" : "",
            lastBoughtKey === u.key ? "just-bought" : "",
            lastUnlockedKey === u.key ? "just-unlocked" : ""
        ].filter(Boolean).join(" ");

        let pipsHtml = "";
        for (let i = 0; i < u.maxLevel; i++) pipsHtml += `<span class="upg-pip ${i < lvl ? "filled" : ""}"></span>`;
        const costBadge = locked
            ? `${iconHtml("lock")}`
            : (maxed ? `<span>MÁX</span>` : `${iconHtml(usesTokens ? "token" : "flower")}<span>${cost}</span>`);

        tile.innerHTML = `
            <div class="upg-tile-top">
                <span class="upg-tile-rank">${locked ? "BLOQ." : (maxed ? "MÁXIMO" : `NV ${lvl}/${u.maxLevel}`)}</span>
                <span class="upg-tile-cost ${usesTokens ? "uses-tokens" : ""}">${costBadge}</span>
            </div>
            <div class="upg-tile-ico">${iconHtml(u.icon)}</div>
            <div class="upg-tile-name">${u.shortTitle}</div>
            <div class="upg-pips">${pipsHtml}</div>
        `;
        tile.addEventListener("click", (e) => {
            e.stopPropagation();
            if (selectedFieldKey !== u.key) {
                selectedFieldKey = u.key;
                g.audio.beep(560, 0.03, "triangle", 0.025);
                renderUpgradesMatrix(g);
            } else if (!maxed) {
                buyFieldGearUpgrade(g, u);
            }
        });
        grid.appendChild(tile);
    }
}

function renderUpgradesMatrix(g) {
    const save = g.save;
    ensureEscotillaState(save);
    const tokens = Math.max(0, Number(save.upgradeTokens) || 0);
    const flores = Math.max(0, Number(save.flores) || 0);
    const budget = tokens + flores;
    const totalRanks = getTotalActiveRanks(save);

    const tokVal = document.getElementById("upg-tokens-val");
    const flwVal = document.getElementById("upg-flowers-val");
    const tokPill = document.getElementById("upg-tokens-pill");
    if (tokVal) tokVal.textContent = String(tokens);
    if (flwVal) flwVal.textContent = String(flores);
    tokPill?.classList.toggle("hidden", tokens <= 0);
    tokPill?.classList.toggle("has-tokens", tokens > 0);

    document.querySelectorAll("#upg-tabs .upg-tab-btn").forEach((b) => {
        const isOn = b.getAttribute("data-upg-tab") === activeTab;
        b.classList.toggle("is-active", isOn);
        b.setAttribute("aria-selected", isOn ? "true" : "false");
    });

    const abEl = document.getElementById("upg-ab-grid");
    const fgEl = document.getElementById("upg-grid");
    abEl?.classList.toggle("hidden", activeTab !== "ab");
    fgEl?.classList.toggle("hidden", activeTab !== "field");

    renderDoorsBar();
    if (activeTab === "ab") renderABGrid(g, tokens, budget);
    else renderFieldGrid(g, tokens, budget);

    const insp = document.getElementById("upg-inspector");
    if (insp) {
        if (activeTab === "ab") {
            const st = getEscotillaRowState(save, selectedRowId) || getEscotillaRowState(save, ESCOTILLA_ROWS[0].id);
            const sideCfg = st.side === "A" ? st.row.sideA : st.row.sideB;
            const otherCfg = st.side === "A" ? st.row.sideB : st.row.sideA;
            const canBuy = !st.maxed && budget >= st.nextCost;
            insp.innerHTML = `
                <div class="upg-insp-head">
                    <div class="upg-insp-ico">${iconHtml(st.row.icon)}</div>
                    <div>
                        <div class="upg-insp-tier">ESCOTILLA A/B · LADO ${st.side} · NV ${st.level}/${st.maxLevel}</div>
                        <div class="upg-insp-title">${st.row.title} — ${sideCfg.label}</div>
                    </div>
                </div>
                <p class="upg-insp-desc">${sideCfg.shortDesc}. Puedes cambiar gratis al lado ${st.side === "A" ? "B" : "A"} (${otherCfg.label}) en cualquier momento conservando tus rangos.</p>
                <div class="upg-insp-compare">
                    <span>${sideCfg.statFmt(st.level)}</span>
                    <strong>${st.maxed ? "★ MÁX" : `→ ${sideCfg.statFmt(st.level + 1)}`}</strong>
                </div>
                <button type="button" class="upg-buy-btn" id="upg-buy-selected-btn" ${canBuy ? "" : "disabled"}>
                    ${st.maxed ? "NIVEL MÁXIMO ALCANZADO" : `MEJORAR (${st.side}) · ${formatPaymentLabel(st.nextCost, tokens)}`}
                </button>
            `;
            document.getElementById("upg-buy-selected-btn")?.addEventListener("click", (e) => {
                e.stopPropagation();
                buyEscotillaABRank(g, st.row.id);
            });
        } else {
            const selectedUpg = FIELD_GEAR_UPGRADES.find((u) => u.key === selectedFieldKey) || FIELD_GEAR_UPGRADES[0];
            const locked = isUpgradeLocked(selectedUpg, save);
            const lvl = Math.max(0, Math.min(selectedUpg.maxLevel, Number(save.upgrades?.[selectedUpg.key]) || 0));
            const maxed = !locked && lvl >= selectedUpg.maxLevel;
            const cost = getUpgradeNextCost(selectedUpg, lvl);
            const canBuy = !locked && !maxed && budget >= cost;
            const reqText = locked ? formatMissingReqLabel(selectedUpg, save) : "";
            insp.innerHTML = `
                <div class="upg-insp-head">
                    <div class="upg-insp-ico">${iconHtml(selectedUpg.icon)}</div>
                    <div>
                        <div class="upg-insp-tier">${selectedUpg.tier} · ${locked ? "BLOQUEADA" : `NIVEL ${lvl}/${selectedUpg.maxLevel}`}</div>
                        <div class="upg-insp-title">${selectedUpg.title}</div>
                    </div>
                </div>
                <p class="upg-insp-desc">${selectedUpg.desc}</p>
                <div class="upg-insp-compare">
                    <span>${locked ? "REQUISITO" : selectedUpg.statFmt(lvl)}</span>
                    <strong class="${locked ? "locked-req" : ""}">${locked ? reqText : (maxed ? "★ MÁX" : `→ ${selectedUpg.statFmt(lvl + 1)}`)}</strong>
                </div>
                <button type="button" class="upg-buy-btn" id="upg-buy-selected-btn" ${canBuy ? "" : "disabled"}>
                    ${locked ? `${iconHtml("lock")}<span>REQ: ${reqText}</span>` : (maxed ? "NIVEL MÁXIMO ALCANZADO" : `ADQUIRIR · ${formatPaymentLabel(cost, tokens)}`)}
                </button>
            `;
            document.getElementById("upg-buy-selected-btn")?.addEventListener("click", (e) => {
                e.stopPropagation();
                buyFieldGearUpgrade(g, selectedUpg);
            });
        }
    }

    const tel = document.getElementById("upg-telemetry");
    if (tel) {
        const up = save.upgrades || {};
        const esc = computeEscotillaRunBonuses(save);
        const hpBase = (1 + (up.maxHp || 0) + (save.unlockedWing ? 1 : 0)) * 20 + esc.bonusMaxHp;
        const row = (lbl, val, active) => `<div class="upg-tel-row"><span>${lbl}</span><b class="${active ? "active" : ""}">${val}</b></div>`;
        tel.innerHTML = `
            <div class="upg-tel-head">RESUMEN ESCOTILLA A/B · RANGOS: ${totalRanks}</div>
            ${row("VIDA BASE", `${hpBase} ♥`, esc.bonusMaxHp > 0 || (up.maxHp || 0) > 0)}
            ${row("DAÑO / CAD.", `+${Math.round(esc.damageBonus * 100 + (up.damage || 0) * COMBAT_PERM_TUNING.damageLabelPct)}% / +${Math.round((1 - esc.fireRateFactor) * 100)}%`, esc.damageBonus > 0 || esc.fireRateFactor < 1)}
            ${row("SUTURA SALA", esc.roomClearHeal > 0 ? `+${esc.roomClearHeal} HP` : "OFF", esc.roomClearHeal > 0)}
            ${row("CRÍT. / PERF.", `+${Math.round(esc.critBonus * 100)}% / +${esc.bonusPierce}`, esc.critBonus > 0 || esc.bonusPierce > 0)}
            ${row("SALVA / MANDO", `+${esc.bonusProjectiles} / +${Math.round(esc.allyEchoBonus * 100)}%`, esc.bonusProjectiles > 0 || esc.allyEchoBonus > 0)}
            ${row("SUERTE / REV.", `+${Math.round(esc.rarityLuckBonus * 100)}% / ${esc.revivePct > 0 ? `${Math.round(esc.revivePct * 100)}%` : "OFF"}`, esc.rarityLuckBonus > 0 || esc.revivePct > 0)}
            ${row("ÓPTICA", esc.siluetaEnabled ? "SILUETA (4s)" : ((up.light || 0) > 0 ? `LUZ NV.${up.light}` : "BASE"), esc.siluetaEnabled || (up.light || 0) > 0)}
            ${row("RADAR PULSO", (up.radar || 0) > 0 ? `${[0, 310, 460, 640, 860][up.radar]}m` : "OFF", (up.radar || 0) > 0)}
        `;
    }

    const refundBtn = document.getElementById("upg-refund-btn");
    const refundLbl = document.getElementById("upg-refund-lbl");
    const refundSub = document.getElementById("upg-refund-sub");
    const refundable = computeEscotillaRefundSum(save);
    if (refundBtn) refundBtn.disabled = totalRanks <= 0;
    if (refundLbl) refundLbl.textContent = totalRanks > 0 ? `REEMBOLSAR GRATIS (+${refundable} ${refundable === 1 ? "FICHA" : "FICHAS"})` : "SIN MEJORAS ACTIVAS";
    if (refundSub) refundSub.textContent = tokens > 0
        ? `Tienes ${tokens} ${tokens === 1 ? "Ficha lista" : "Fichas listas"} (se usan antes que tus Flores, solo aquí)`
        : "Reembolsa gratis cuando quieras: tus Flores invertidas vuelven como Fichas (1:1)";
}

export function openUpgradesMatrix(g) {
    activeGame = g;
    ensureBound();
    const modal = document.getElementById("upgrades-modal");
    if (!modal) return;
    renderUpgradesMatrix(g);
    modal.classList.remove("hidden");
    modal.setAttribute("aria-hidden", "false");
    g.audio.beep(540, 0.045, "triangle", 0.035);
}
