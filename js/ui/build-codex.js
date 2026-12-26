// APHYN LIES — Discrete Build & Synergy Codex UI (js/ui/build-codex.js)
// Displays Build Families, 6 Synergy Recipes (active / ready / locked), 5 Weapon Trees & 6 Lunar Skill Trees.

import { getBuildCodexModel } from "../data/builds.js";
import { evaluateAchievements } from "../data/achievements.js";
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
        const boonHtml = f.boons.map((b) => `<li><strong>${esc(b.title)}:</strong> ${esc(b.desc)}</li>`).join("");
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
                <h3 class="codex-syn-title">${esc(s.title)}</h3>
                <p class="codex-syn-desc">${esc(s.desc)}</p>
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
                    <p>${esc(br.desc)}</p>
                </div>
            `;
        }).join("");

        return `
            <article class="codex-tree-card ${w.isEquipped ? "is-equipped" : ""}">
                <div class="codex-tree-head">
                    <div class="codex-tree-title">
                        ${iconHtml("railgun")}
                        <div>
                            <strong>${esc(w.name.toUpperCase())}</strong>
                            <small>ZONA ${w.unlockZone} · ${esc(w.tag)}</small>
                        </div>
                    </div>
                    ${w.isEquipped ? `<span class="codex-eq-badge">EQUIPADA</span>` : ""}
                </div>
                <div class="codex-branch-pair">${branchesHtml}</div>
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
                    <p>${esc(m.desc)}</p>
                </div>
            `;
        }).join("");

        return `
            <article class="codex-tree-card is-skill ${s.isEquipped ? "is-equipped" : ""}">
                <div class="codex-tree-head">
                    <div class="codex-tree-title">
                        ${iconHtml(s.icon || "railgun")}
                        <div>
                            <strong>${esc(s.name.toUpperCase())}</strong>
                            <small>ZONA ${s.zoneExclusive} · ${esc(s.tag)}</small>
                        </div>
                    </div>
                    ${s.isEquipped ? `<span class="codex-eq-badge is-lunar">EQUIPADA</span>` : ""}
                </div>
                <div class="codex-branch-pair">${modsHtml}</div>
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
    else body.innerHTML = renderSynergiesTab(model);

    body.scrollTop = 0;
}

export function openBuildCodex(g, initialTab = "synergies") {
    ensureBound();
    activeGame = g || activeGame;
    if (initialTab === "synergies" || initialTab === "weapons" || initialTab === "skills" || initialTab === "achievements") {
        activeTab = initialTab;
    }
    const modal = document.getElementById("codex-modal");
    if (!modal) return;

    renderCodex(activeGame);
    modal.classList.remove("hidden");
    modal.setAttribute("aria-hidden", "false");
    activeGame?.audio?.playSfx?.("codex_open");
}
