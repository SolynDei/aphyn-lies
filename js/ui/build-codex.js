// APHYN LIES — Discrete Build & Synergy Codex UI (js/ui/build-codex.js)
// Displays 5 Build Families (20 boons / 4 roles), 10 Dúo Recipes, 8 Stackable Chips, Weapon Trees & Lunar Skill Trees.

import { getBuildCodexModel } from "../data/builds.js";
import { evaluateAchievements } from "../data/achievements.js";
import { buildPixelSpriteSvg } from "../data/pixel-sprites.js";
import { renderRichText } from "../data/rich-text.js";
import { iconHtml } from "./icons.js";

let activeGame = null;
let activeTab = "synergies";
let bound = false;

function esc(str) {
    return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

export function isBuildCodexOpen() {
    const m = document.getElementById("codex-modal");
    return Boolean(m && !m.classList.contains("hidden"));
}

export function closeBuildCodex(g = null) {
    const m = document.getElementById("codex-modal");
    if (!m || m.classList.contains("hidden")) return;
    m.classList.add("hidden");
    m.setAttribute("aria-hidden", "true");
    const game = g || activeGame;
    game?.audio?.playSfx?.("ui_back");
}

function ensureBound() {
    if (bound) return;
    bound = true;

    const modal = document.getElementById("codex-modal");
    document.getElementById("codex-close-btn")?.addEventListener("click", (e) => {
        e.stopPropagation();
        closeBuildCodex(activeGame);
    });
    modal?.addEventListener("pointerdown", (e) => {
        if (e.button === 2 || e.target === modal) {
            e.stopPropagation();
            closeBuildCodex(activeGame);
        }
    });
    document.getElementById("codex-tabs")?.addEventListener("click", (e) => {
        const btn = e.target.closest(".codex-tab-btn");
        if (!btn) return;
        e.stopPropagation();
        const nextTab = btn.getAttribute("data-tab") || "synergies";
        if (nextTab === activeTab) return;
        activeTab = nextTab;
        activeGame?.audio?.playSfx?.("ui_confirm");
        renderCodex(activeGame);
    });
}

function renderSynergiesTab(model) {
    const famMap = Object.fromEntries(model.families.map((f) => [f.id, f]));

    const famHtml = model.families.map((f) => {
        const boonHtml = f.boons.map((b) => `
            <li class="${b.owned ? "is-owned" : ""}">
                <span class="px-ico codex-mini-ico">${buildPixelSpriteSvg(b.spriteId, { size: 15, animated: false })}</span>
                <span><strong>${esc(b.title)}</strong> <em class="codex-role-tag">${esc(b.roleLabel || "")}</em>: ${renderRichText(b.desc, { spriteSize: 13 })}</span>
            </li>
        `).join("");
        return `
            <div class="codex-family-card ${f.active ? "is-active" : ""}" style="--fam-col:${esc(f.color)}">
                <div class="codex-fam-head">
                    <span class="codex-fam-dot"></span>
                    <strong>${esc(f.label)}</strong>
                    <span class="codex-fam-badge">${f.active ? `ACTIVA ×${f.count}` : "PENDIENTE"}</span>
                </div>
                <ul class="codex-fam-boons">${boonHtml}</ul>
            </div>
        `;
    }).join("");

    const synHtml = model.synergies.map((s) => {
        const statusCls = `is-${s.status}`;
        const statusTxt = s.status === "active"
            ? "✦ ACTIVA"
            : (s.status === "ready"
                ? "◆ LISTA PARA FORJAR"
                : `FALTA: ${s.missingLabels.join(" + ")}`);

        const reqPills = s.req.map((fid, idx) => {
            const fam = famMap[fid];
            const owned = Boolean(fam?.active);
            const col = fam?.color || "#dcd6c2";
            const lbl = s.reqLabels[idx] || fid.toUpperCase();
            return `<span class="codex-req-pill ${owned ? "is-owned" : ""}" style="--fam-col:${esc(col)}">${owned ? "✓ " : ""}${esc(lbl)}</span>`;
        }).join(`<span class="codex-req-plus">+</span>`);

        return `
            <article class="codex-syn-card ${statusCls}">
                <div class="codex-syn-top">
                    <div class="codex-syn-req">${reqPills}</div>
                    <span class="codex-syn-status">${esc(statusTxt)}</span>
                </div>
                <div class="codex-syn-head-row">
                    <span class="px-ico codex-syn-ico">${buildPixelSpriteSvg(s.spriteId || "boon_syn_storm", { size: 28, animated: false })}</span>
                    <h3 class="codex-syn-title">${esc(s.title)}</h3>
                </div>
                <p class="codex-syn-desc">${renderRichText(s.desc, { spriteSize: 13 })}</p>
            </article>
        `;
    }).join("");

    return `
        <section class="codex-section">
            <div class="codex-sec-head">
                <span>FAMILIAS DE CALIBRACIÓN (COMBINA 2 DISTINTAS PARA DESBLOQUEAR SU SINERGIA)</span>
            </div>
            <div class="codex-families-row">${famHtml}</div>
        </section>
        <section class="codex-section">
            <div class="codex-sec-head">
                <span>RECETAS DE SINERGIA (${model.synergies.filter((s) => s.status === "active").length}/${model.synergies.length} ACTIVAS EN INCURSIÓN)</span>
            </div>
            <div class="codex-syn-grid">${synHtml}</div>
        </section>
    `;
}

function renderWeaponsTab(model) {
    const html = model.weapons.map((w) => {
        const branchesHtml = w.branches.map((br) => {
            const cls = br.picked ? "is-picked" : (w.pickedBranchId ? "is-discarded" : "");
            const badge = br.picked ? "★ ELEGIDA" : (w.pickedBranchId ? "BLOQUEADA" : `RAMA ${br.branch}`);
            return `
                <div class="codex-branch-item ${cls}">
                    <div class="codex-branch-head">
                        <strong>${esc(br.title)}</strong>
                        <span>${esc(badge)}</span>
                    </div>
                    <p>${renderRichText(br.desc, { spriteSize: 13 })}</p>
                </div>
            `;
        }).join("");

        const modulesHtml = Array.isArray(w.modules) && w.modules.length > 0
            ? `<div class="codex-modules-row">${w.modules.map((m) => `<span class="codex-mod-pill ${m.owned ? "is-owned" : ""}" title="${esc(m.desc)}">${m.owned ? "★ " : ""}${esc(m.title)}</span>`).join("")}</div>`
            : "";

        return `
            <article class="codex-tree-card ${w.isEquipped ? "is-equipped" : ""}">
                <div class="codex-tree-head">
                    <div class="codex-tree-title">
                        <span class="px-ico codex-syn-ico">${buildPixelSpriteSvg(w.spriteId || "mod_pulse", { size: 26, animated: false })}</span>
                        <div>
                            <strong>${esc(w.name.toUpperCase())}</strong>
                            <small>ZONA ${w.unlockZone} · ${esc(w.controlMode || "1B")}${w.m2Label ? ` (M2: ${esc(w.m2Label)})` : " (M2 AUXILIAR)"} · MÓDULOS ${w.pickedModulesCount || 0}/${w.maxModules || 2}</small>
                        </div>
                    </div>
                    ${w.isEquipped ? `<span class="codex-eq-badge">EQUIPADA</span>` : ""}
                </div>
                <div class="codex-branch-pair">${branchesHtml}</div>
                ${modulesHtml}
            </article>
        `;
    }).join("");

    return `
        <section class="codex-section">
            <div class="codex-sec-head">
                <span>EVOLUCIONES DE ARMA (1 RAMA EXCLUSIVA POR ARMA EN CADA INCURSIÓN)</span>
            </div>
            <div class="codex-tree-grid">${html}</div>
        </section>
    `;
}

function renderSkillsTab(model) {
    const html = model.skills.map((s) => {
        const modsHtml = s.mods.map((m) => {
            const cls = m.picked ? "is-picked is-lunar" : (s.pickedModId ? "is-discarded" : "is-lunar");
            const badge = m.picked ? "☾ ACTIVA" : (s.pickedModId ? "BLOQUEADA" : `MOD ${m.branch}`);
            return `
                <div class="codex-branch-item ${cls}">
                    <div class="codex-branch-head">
                        <strong>${esc(m.title)}</strong>
                        <span>${esc(badge)}</span>
                    </div>
                    <p>${renderRichText(m.desc, { spriteSize: 13 })}</p>
                </div>
            `;
        }).join("");

        const constHtml = Array.isArray(s.constellation) && s.constellation.length > 0
            ? `<div class="codex-const-row">${s.constellation.map((n) => `<span class="codex-const-node is-${n.status}" title="${esc(n.desc)}">${n.status === "owned" ? "☾ " : (n.status === "ready" ? "◆ " : "")}${esc(n.title)}</span>`).join(`<span class="codex-const-sep">→</span>`)}</div>`
            : "";

        return `
            <article class="codex-tree-card is-skill ${s.isEquipped ? "is-equipped" : ""}">
                <div class="codex-tree-head">
                    <div class="codex-tree-title">
                        <span class="px-ico codex-syn-ico">${buildPixelSpriteSvg(s.spriteId || "lun_dash", { size: 26, animated: false })}</span>
                        <div>
                            <strong>${esc(s.name.toUpperCase())}</strong>
                            <small>ZONA ${s.zoneExclusive} · ${esc(s.tag)} · NODOS ${s.unlockedCount || 0}/7</small>
                        </div>
                    </div>
                    ${s.isPassivePaso
                        ? `<span class="codex-eq-badge is-lunar">SIEMPRE ACTIVA</span>`
                        : (s.isEquipped ? `<span class="codex-eq-badge is-lunar">EQUIPADA</span>` : "")}
                </div>
                <div class="codex-branch-pair">${modsHtml}</div>
                ${constHtml}
            </article>
        `;
    }).join("");

    return `
        <section class="codex-section">
            <div class="codex-sec-head">
                <span>MEJORAS LUNARES DE HABILIDAD (1 MOD EXCLUSIVO POR INCURSIÓN)</span>
            </div>
            <div class="codex-tree-grid">${html}</div>
        </section>
    `;
}

function renderChipsTab(model) {
    const chips = Array.isArray(model.chips) ? model.chips : [];
    const html = chips.map((c) => `
        <article class="codex-syn-card codex-chip-card ${c.active ? "is-active" : "is-locked"}" style="--fam-col:${esc(c.color || "#8ff0c2")}">
            <div class="codex-syn-top">
                <span class="codex-req-pill ${c.active ? "is-owned" : ""}" style="--fam-col:${esc(c.color || "#8ff0c2")}">${esc(c.shortTag)}</span>
                <span class="codex-syn-status">${c.active ? `◈ ×${c.stacks} ACTIVO` : "SIN RECOGER"}</span>
            </div>
            <div class="codex-syn-head-row">
                <span class="px-ico codex-syn-ico">${buildPixelSpriteSvg(c.spriteId || "boon_chip", { size: 28, animated: false })}</span>
                <h3 class="codex-syn-title">${esc(c.title)}</h3>
            </div>
            <p class="codex-syn-desc">${renderRichText(c.desc, { spriteSize: 13 })}</p>
        </article>
    `).join("");

    return `
        <section class="codex-section">
            <div class="codex-sec-head">
                <span>CHIPS DE IMPACTO APILABLES (${chips.filter((c) => c.active).length}/${chips.length} ACTIVOS · ESCALAN CON procCoeff)</span>
            </div>
            <div class="codex-syn-grid codex-chips-grid">${html}</div>
        </section>
    `;
}

function renderAchievementsTab(g) {
    const model = evaluateAchievements(g?.save || null, g?.run || null);
    const cardsHtml = model.items.map((item) => `
        <article class="codex-ach-card ${item.unlocked ? "is-unlocked" : "is-locked"}">
            <div class="codex-ach-top">
                <span class="codex-ach-ico">${iconHtml(item.icon || "trophy")}</span>
                <span class="codex-ach-cat">${esc(item.category)}</span>
                <span class="codex-ach-status">${item.unlocked ? "✓ DESBLOQUEADO" : "PENDIENTE"}</span>
            </div>
            <h3 class="codex-ach-title">${esc(item.title)}</h3>
            <p class="codex-ach-desc">${esc(item.desc)}</p>
        </article>
    `).join("");

    return `
        <section class="codex-section">
            <div class="codex-sec-head">
                <span>HAZAÑAS Y TROFEOS LOCALES (${model.unlockedCount} / ${model.total} DESBLOQUEADOS)</span>
            </div>
            <div class="codex-ach-grid">${cardsHtml}</div>
        </section>
    `;
}

function renderCodex(g) {
    const body = document.getElementById("codex-body");
    if (!body) return;

    document.querySelectorAll("#codex-tabs .codex-tab-btn").forEach((btn) => {
        btn.classList.toggle("is-active", btn.getAttribute("data-tab") === activeTab);
    });

    if (activeTab === "achievements") {
        body.innerHTML = renderAchievementsTab(g);
        body.scrollTop = 0;
        return;
    }

    const equippedWeapon = g?.save?.equippedWeapon || "pulse";
    const equippedSkill = g?.getEquippedSkill?.() || g?.save?.equippedSkill || null;
    const model = getBuildCodexModel(g?.run || null, equippedWeapon, equippedSkill);

    if (activeTab === "weapons") body.innerHTML = renderWeaponsTab(model);
    else if (activeTab === "skills") body.innerHTML = renderSkillsTab(model);
    else if (activeTab === "chips") body.innerHTML = renderChipsTab(model);
    else body.innerHTML = renderSynergiesTab(model);

    body.scrollTop = 0;
}

export function openBuildCodex(g, initialTab = "synergies") {
    ensureBound();
    activeGame = g || activeGame;
    if (initialTab === "synergies" || initialTab === "chips" || initialTab === "weapons" || initialTab === "skills" || initialTab === "achievements") {
        activeTab = initialTab;
    }
    const modal = document.getElementById("codex-modal");
    if (!modal) return;

    renderCodex(activeGame);
    modal.classList.remove("hidden");
    modal.setAttribute("aria-hidden", "false");
    activeGame?.audio?.playSfx?.("codex_open");
}
