// APHYN LIES — Vampire Survivors × NieR Passive Upgrade Matrix & Free Token Refund Menu
// - Fichas (save.upgradeTokens) ONLY exist here inside the Escotilla matrix (never in the HUD currency bar!).
// - Buying upgrades spends Fichas FIRST (1:1 value), then Flores, and accumulates save.upgradeSpentTotal.
// - Refunding is 100% FREE and converts all invested credits (save.upgradeSpentTotal) into Fichas!
// - Sealed Refugio doors (Invernadero & Armería) remain Flores-only.

import { PERMANENT_UPGRADES, COMBAT_PERM_TUNING } from "../data/catalog.js";
import { persistSave } from "../core/save.js";
import { iconHtml } from "./icons.js";

const GREENHOUSE_FLOWER_COST = 4;
const ARMORY_FLOWER_COST = 6;

let activeGame = null;
let selectedKey = PERMANENT_UPGRADES[0]?.key || "accuracy";
let lastBoughtKey = "";
let lastUnlockedKey = "";
let listenersBound = false;
let onDoorUnlockedCb = null;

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
    const up = save?.upgrades || {};
    let sum = 0;
    for (const u of PERMANENT_UPGRADES) {
        sum += Math.max(0, Math.min(u.maxLevel, Number(up[u.key]) || 0));
    }
    return sum;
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
    const notes = [880, 740, 622, 523, 659];
    notes.forEach((hz, idx) => {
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
    const closeBtn = document.getElementById("upg-close-btn");
    const refundBtn = document.getElementById("upg-refund-btn");

    closeBtn?.addEventListener("click", (e) => {
        e.stopPropagation();
        closeUpgradesMatrix();
    });

    modal?.addEventListener("pointerdown", (e) => {
        if (e.button === 2 || e.target === modal) {
            e.stopPropagation();
            closeUpgradesMatrix();
        }
    });

    refundBtn?.addEventListener("click", (e) => {
        e.stopPropagation();
        if (activeGame) handleRefundAll(activeGame);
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

function buyPassiveUpgrade(g, u) {
    const save = g.save;
    if (!save.upgrades) save.upgrades = {};
    if (isUpgradeLocked(u, save)) {
        playDenyBuzz(g.audio);
        g.ui.toast(`Bloqueada: requiere ${formatMissingReqLabel(u, save)}`);
        return;
    }
    const lvl = Math.max(0, Number(save.upgrades[u.key]) || 0);
    if (lvl >= u.maxLevel) return;

    const cost = getUpgradeNextCost(u, lvl);
    const tokens = Math.max(0, Number(save.upgradeTokens) || 0);
    const flores = Math.max(0, Number(save.flores) || 0);

    if (tokens + flores < cost) {
        playDenyBuzz(g.audio);
        pulseElement(document.getElementById("upg-tokens-pill"), "deny", 280);
        pulseElement(document.getElementById("upg-flowers-pill"), "deny", 280);
        g.ui.toast(`Recursos insuficientes: necesitas ${cost} Fichas o Flores`);
        return;
    }

    // Spend Fichas FIRST (1:1 value), then Flores!
    const usedTokens = Math.min(tokens, cost);
    const usedFlowers = cost - usedTokens;

    save.upgradeTokens = tokens - usedTokens;
    save.flores = flores - usedFlowers;
    save.upgrades[u.key] = lvl + 1;
    save.upgradeSpentTotal = (Number(save.upgradeSpentTotal) || 0) + cost;
    if (usedFlowers > 0) {
        save.stats.flowersGiven = (save.stats.flowersGiven || 0) + usedFlowers;
    }

    persistSave(save);
    g.syncHUD(false);

    selectedKey = u.key;
    lastBoughtKey = u.key;
    lastUnlockedKey = "";

    // Check if maxing this passive just unlocked a mastery upgrade (e.g. Light 4/4 + Radar 4/4 -> Omnivisión!)
    const newlyUnlocked = PERMANENT_UPGRADES.find((other) => {
        if (!other.requires || isUpgradeLocked(other, save)) return false;
        const reqs = Array.isArray(other.requires) ? other.requires : [other.requires];
        return reqs.some((r) => r.key === u.key && lvl + 1 === r.level);
    });
    if (newlyUnlocked) {
        lastUnlockedKey = newlyUnlocked.key;
        g.audio.playSfx("seal");
        g.ui.toast(`¡${newlyUnlocked.title} desbloqueada para compra en la Matriz!`);
    } else {
        playUpgradeChord(g.audio, lvl + 1, u.maxLevel);
    }

    if (usedTokens > 0) pulseElement(document.getElementById("upg-tokens-pill"), "pop", 300);
    if (usedFlowers > 0) pulseElement(document.getElementById("upg-flowers-pill"), "pop", 300);

    // Subtle world feedback on the Escotilla station while in Refugio
    if (g.mode === "REFUGIO" && g.r2d) {
        g.r2d.spawnParticles(-985, -70, usedTokens > 0 ? "#e5c158" : "#9ce6f2", 10, 130);
    }

    renderUpgradesMatrix(g);
    lastBoughtKey = "";
    lastUnlockedKey = "";
}

function handleRefundAll(g) {
    const save = g.save;
    const totalRanks = getTotalActiveRanks(save);
    if (totalRanks <= 0) return;

    // Guarantee at least the base sum if upgradeSpentTotal was ever under-counted
    let fallbackSum = 0;
    for (const u of PERMANENT_UPGRADES) {
        const lv = Math.max(0, Math.min(u.maxLevel, Number(save.upgrades?.[u.key]) || 0));
        for (let i = 0; i < lv; i++) fallbackSum += (u.costs?.[i] ?? 2);
    }
    const refundAmount = Math.max(fallbackSum, Number(save.upgradeSpentTotal) || 0);

    for (const u of PERMANENT_UPGRADES) {
        save.upgrades[u.key] = 0;
    }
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

function renderDoorsBar(g) {
    const bar = document.getElementById("upg-doors-bar");
    if (!bar) return;
    const save = g.save;

    if (save.unlockedGreenhouse && save.unlockedWing) {
        bar.classList.add("hidden");
        bar.innerHTML = "";
        return;
    }

    bar.classList.remove("hidden");
    bar.innerHTML = "";

    if (!save.unlockedGreenhouse) {
        const can = (save.flores || 0) >= GREENHOUSE_FLOWER_COST;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "upg-door-btn";
        btn.disabled = !can;
        btn.innerHTML = `
            <div class="upg-door-left">
                <strong>${iconHtml("portal")}<span>ABRIR COMPUERTA DEL INVERNADERO</span></strong>
                <small>Pasillo Noreste · Cultiva Semillas Lunares (solo Flores, no acepta Fichas)</small>
            </div>
            <span class="upg-door-cost">${iconHtml("flower")}<span>${GREENHOUSE_FLOWER_COST} FLORES</span></span>
        `;
        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            if ((save.flores || 0) < GREENHOUSE_FLOWER_COST) return;
            save.flores -= GREENHOUSE_FLOWER_COST;
            save.unlockedGreenhouse = true;
            save.stats.flowersGiven = (save.stats.flowersGiven || 0) + GREENHOUSE_FLOWER_COST;
            persistSave(save);
            g.voxelMap.generateRefugioRoom(true, Boolean(save.unlockedWing), Boolean(save.unlockedLounge));
            onDoorUnlockedCb?.(g);
            g.syncHUD(false);
            g.audio.playSfx("seal");
            g.r2d.addFlash(0.28, "156, 230, 242");
            g.r2d.spawnRing(382, -170, "#9ce6f2", 95);
            pulseElement(document.getElementById("upg-flowers-pill"), "pop", 300);
            g.ui.toast("¡Compuerta del Invernadero abierta! Pasillo noreste desbloqueado.");
            renderUpgradesMatrix(g);
        });
        bar.appendChild(btn);
    }

    if (!save.unlockedWing) {
        const can = (save.flores || 0) >= ARMORY_FLOWER_COST;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "upg-door-btn";
        btn.disabled = !can;
        btn.innerHTML = `
            <div class="upg-door-left">
                <strong>${iconHtml("portal")}<span>ABRIR COMPUERTA DE LA ARMERÍA</span></strong>
                <small>Pasillo Sureste · Módulos de armas y habilidades +1 ♥ máx. (solo Flores)</small>
            </div>
            <span class="upg-door-cost">${iconHtml("flower")}<span>${ARMORY_FLOWER_COST} FLORES</span></span>
        `;
        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            if ((save.flores || 0) < ARMORY_FLOWER_COST) return;
            save.flores -= ARMORY_FLOWER_COST;
            save.unlockedWing = true;
            save.stats.flowersGiven = (save.stats.flowersGiven || 0) + ARMORY_FLOWER_COST;
            persistSave(save);
            g.voxelMap.generateRefugioRoom(Boolean(save.unlockedGreenhouse), true, Boolean(save.unlockedLounge));
            onDoorUnlockedCb?.(g);
            g.syncHUD(false);
            g.audio.playSfx("seal");
            g.r2d.addFlash(0.28, "229, 193, 88");
            g.r2d.spawnRing(382, 170, "#e5c158", 95);
            pulseElement(document.getElementById("upg-flowers-pill"), "pop", 300);
            g.ui.toast("¡Compuerta de la Armería abierta! Acércate a los módulos del sureste.");
            renderUpgradesMatrix(g);
        });
        bar.appendChild(btn);
    }
}

function formatPaymentLabel(cost, tokens) {
    if (tokens >= cost) {
        return `${iconHtml("token")}<span>${cost} ${cost === 1 ? "FICHA" : "FICHAS"}</span>`;
    }
    if (tokens > 0) {
        const rem = cost - tokens;
        return `${iconHtml("token")}<span>${tokens}</span> + ${iconHtml("flower")}<span>${rem}</span>`;
    }
    return `${iconHtml("flower")}<span>${cost} ${cost === 1 ? "FLOR" : "FLORES"}</span>`;
}

function renderUpgradesMatrix(g) {
    const save = g.save;
    const tokens = Math.max(0, Number(save.upgradeTokens) || 0);
    const flores = Math.max(0, Number(save.flores) || 0);
    const budget = tokens + flores;
    const totalRanks = getTotalActiveRanks(save);

    // 1. Header Currency Pills (Fichas ONLY live inside this menu!)
    const tokVal = document.getElementById("upg-tokens-val");
    const flwVal = document.getElementById("upg-flowers-val");
    const tokPill = document.getElementById("upg-tokens-pill");
    if (tokVal) tokVal.textContent = String(tokens);
    if (flwVal) flwVal.textContent = String(flores);
    tokPill?.classList.toggle("hidden", tokens <= 0);
    tokPill?.classList.toggle("has-tokens", tokens > 0);

    // 2. Sealed Refugio Doors strip (Flores-only)
    renderDoorsBar(g);

    // 3. 4x4 Passive Upgrade Matrix
    const grid = document.getElementById("upg-grid");
    if (!grid) return;
    grid.innerHTML = "";

    let selectedUpg = PERMANENT_UPGRADES.find((u) => u.key === selectedKey) || PERMANENT_UPGRADES[0];

    PERMANENT_UPGRADES.forEach((u) => {
        const locked = isUpgradeLocked(u, save);
        const lvl = Math.max(0, Math.min(u.maxLevel, Number(save.upgrades?.[u.key]) || 0));
        const maxed = !locked && lvl >= u.maxLevel;
        const cost = locked ? (u.costs?.[0] ?? 18) : getUpgradeNextCost(u, lvl);
        const affordable = !locked && !maxed && budget >= cost;
        const usesTokens = !locked && !maxed && tokens > 0;
        const isSel = u.key === selectedUpg.key;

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
        for (let i = 0; i < u.maxLevel; i++) {
            pipsHtml += `<span class="upg-pip ${i < lvl ? "filled" : ""}"></span>`;
        }

        const costBadge = locked
            ? `${iconHtml("lock")}`
            : (maxed
                ? `<span>MÁX</span>`
                : `${iconHtml(usesTokens ? "token" : "flower")}<span>${cost}</span>`);

        tile.innerHTML = `
            <div class="upg-tile-top">
                <span class="upg-tile-rank">${locked ? "BLOQ." : (maxed ? "MÁXIMO" : `NV ${lvl}/${u.maxLevel}`)}</span>
                <span class="upg-tile-cost ${usesTokens ? "uses-tokens" : ""}">${costBadge}</span>
            </div>
            <div class="upg-tile-ico">${iconHtml(u.icon)}</div>
            <div class="upg-tile-name">${u.shortTitle}</div>
            <div class="upg-pips">${pipsHtml}</div>
        `;

        tile.addEventListener("pointerenter", () => {
            if (selectedKey !== u.key) {
                g.audio.beep(610, 0.02, "triangle", 0.016);
            }
        });

        tile.addEventListener("click", (e) => {
            e.stopPropagation();
            if (selectedKey !== u.key) {
                selectedKey = u.key;
                g.audio.beep(560, 0.03, "triangle", 0.025);
                renderUpgradesMatrix(g);
            } else if (!maxed) {
                buyPassiveUpgrade(g, u);
            }
        });

        grid.appendChild(tile);
    });

    // 4. Right-Side Inspector for Selected Passive (strict fixed height -> zero layout shift!)
    const insp = document.getElementById("upg-inspector");
    if (insp && selectedUpg) {
        const locked = isUpgradeLocked(selectedUpg, save);
        const lvl = Math.max(0, Math.min(selectedUpg.maxLevel, Number(save.upgrades?.[selectedUpg.key]) || 0));
        const maxed = !locked && lvl >= selectedUpg.maxLevel;
        const cost = getUpgradeNextCost(selectedUpg, lvl);
        const canBuy = !locked && !maxed && budget >= cost;

        const curStat = selectedUpg.statFmt ? selectedUpg.statFmt(lvl) : `NV. ${lvl}`;
        const nextStat = maxed
            ? "CALIBRACIÓN COMPLETA"
            : (selectedUpg.statFmt ? selectedUpg.statFmt(lvl + 1) : `NV. ${lvl + 1}`);

        const reqText = locked ? formatMissingReqLabel(selectedUpg, save) : "";
        const buyHtml = locked
            ? `${iconHtml("lock")}<span>REQ: ${reqText}</span>`
            : (maxed
                ? `NIVEL MÁXIMO ALCANZADO`
                : `ADQUIRIR · ${formatPaymentLabel(cost, tokens)}`);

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
                <span>${locked ? "REQUISITO" : curStat}</span>
                <strong class="${locked ? "locked-req" : ""}">${locked ? reqText : (maxed ? "★ MÁX" : `→ ${nextStat}`)}</strong>
            </div>
            <button type="button" class="upg-buy-btn" id="upg-buy-selected-btn" ${canBuy ? "" : "disabled"}>
                ${buyHtml}
            </button>
        `;

        document.getElementById("upg-buy-selected-btn")?.addEventListener("click", (e) => {
            e.stopPropagation();
            buyPassiveUpgrade(g, selectedUpg);
        });
    }

    // 5. Live Universal Chassis Telemetry
    const tel = document.getElementById("upg-telemetry");
    if (tel) {
        const up = save.upgrades || {};
        const hpBase = 1 + (up.maxHp || 0) + (save.unlockedWing ? 1 : 0);
        const stabPct = Math.min(99, 55 + (up.accuracy || 0) * 9);
        const dmgPct = (up.damage || 0) * COMBAT_PERM_TUNING.damageLabelPct;
        const ratePct = (up.fireRate || 0) * COMBAT_PERM_TUNING.fireRateLabelPct;
        const cdPct = (up.skillCd || 0) * COMBAT_PERM_TUNING.skillCdLabelPct;
        const amt = up.amount || 0;
        const hom = up.homing || 0;
        const lightLv = up.light || 0;
        const radarLv = up.radar || 0;
        const nvOn = lightLv >= 4 && radarLv >= 4 && (up.nightVision || 0) >= 1;

        const row = (lbl, val, active) =>
            `<div class="upg-tel-row"><span>${lbl}</span><b class="${active ? "active" : ""}">${val}</b></div>`;

        tel.innerHTML = `
            <div class="upg-tel-head">TELEMETRÍA GLOBAL (TODAS LAS ARMAS) · RANGOS: ${totalRanks}</div>
            ${row("PRECISIÓN", `${stabPct}%`, (up.accuracy || 0) > 0)}
            ${row("DAÑO GLOBAL", `+${dmgPct}%`, dmgPct > 0)}
            ${row("CADENCIA", `+${ratePct}%`, ratePct > 0)}
            ${row("PROYECTILES", `+${amt}`, amt > 0)}
            ${row("CHASIS INICIAL", `${hpBase * 20} ♥`, (up.maxHp || 0) > 0)}
            ${row("COOLDOWN HAB.", `-${cdPct}%`, cdPct > 0)}
            ${row("GUIADO MISIL", hom > 0 ? `NV.${hom}` : "OFF", hom > 0)}
            ${row("ÓPTICA LUZ", nvOn ? "OMNIVISIÓN" : (lightLv > 0 ? `+${lightLv * 30}%` : "BASE"), lightLv > 0)}
            ${row("RADAR PULSO", radarLv > 0 ? `${[0, 310, 460, 640, 860][radarLv]}m` : "OFF", radarLv > 0)}
            ${row("VEL. MOTOR", `+${Math.round((up.moveSpeed || 0) * 8.5)}%`, (up.moveSpeed || 0) > 0)}
            ${row("VEL. EXPLORA", `+${(up.exploreSpeed || 0) * 12}%`, (up.exploreSpeed || 0) > 0)}
            ${row("BLINDAJE", `-${(up.armor || 0) * COMBAT_PERM_TUNING.armorPerLvl} DAÑO`, (up.armor || 0) > 0)}
        `;
    }

    // 6. Free Refund Box
    const refundBtn = document.getElementById("upg-refund-btn");
    const refundLbl = document.getElementById("upg-refund-lbl");
    const refundSub = document.getElementById("upg-refund-sub");
    const refundable = Math.max(0, Number(save.upgradeSpentTotal) || 0);
    if (refundBtn) refundBtn.disabled = totalRanks <= 0;
    if (refundLbl) {
        refundLbl.textContent = totalRanks > 0
            ? `REEMBOLSAR GRATIS (+${refundable} ${refundable === 1 ? "FICHA" : "FICHAS"})`
            : "SIN MEJORAS ACTIVAS";
    }
    if (refundSub) {
        refundSub.textContent = tokens > 0
            ? `Tienes ${tokens} ${tokens === 1 ? "Ficha lista" : "Fichas listas"} (se usan antes que tus Flores, solo aquí)`
            : "Reembolsa gratis cuando quieras: tus Flores invertidas vuelven como Fichas (1:1)";
    }
}

export function openUpgradesMatrix(g, { onDoorUnlocked = null } = {}) {
    activeGame = g;
    onDoorUnlockedCb = onDoorUnlocked;
    ensureBound();

    const modal = document.getElementById("upgrades-modal");
    if (!modal) return;

    renderUpgradesMatrix(g);
    modal.classList.remove("hidden");
    modal.setAttribute("aria-hidden", "false");
    g.audio.beep(540, 0.045, "triangle", 0.035);
}
