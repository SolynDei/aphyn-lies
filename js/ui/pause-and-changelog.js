// APHYN LIES — Tactical Pause Menu (Stats, Kills, Large Map, Cyan Recall Teleport) & Patch Notes Modal

import { PATCH_NOTES, LATEST_PATCH } from "../data/changelog.js";
import { WEAPONS_REGISTRY, SKILLS_REGISTRY, COMBAT_PERM_TUNING } from "../data/catalog.js";
import { WEAPON_TREES, SKILL_TREES } from "../data/builds.js";
import { getOwnedWeaponModules, MAX_WEAPON_MODULES } from "../data/weapon-modules.js";
import { getSkillUnlockedNodes } from "../data/skill-constellations.js";
import { HP_PER_HEART } from "../data/enemies-config.js";
import { getDifficultySpec } from "../data/difficulty.js";
import { getActiveSlot, getSlotLabel } from "../core/save.js";
import { renderTacticalMinimap, buildMapLegendHtml, formatPauseMapTitle } from "./hud/minimap-core.js";
import { iconHtml } from "./icons.js";
import { openBuildCodex } from "./build-codex.js";
import { buildPixelSpriteSvg } from "../data/pixel-sprites.js";
import { resolveBoonSpriteFromLabel } from "./boon-picker-ui.js";
import { renderRichText } from "../data/rich-text.js";

let bound = false;

function formatTimer(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const mm = String(Math.floor(s / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    return `${mm}:${ss}`;
}

export function isChangelogOpen() {
    const m = document.getElementById("changelog-modal");
    return Boolean(m && !m.classList.contains("hidden"));
}

export function openChangelogModal(g) {
    const m = document.getElementById("changelog-modal");
    const scrollEl = document.getElementById("changelog-scroll");
    if (!m || !scrollEl) return;

    const latest = LATEST_PATCH;
    const heroImg = document.getElementById("changelog-hero-img");
    if (heroImg && latest.banner) heroImg.src = latest.banner;
    const heroVer = document.getElementById("changelog-hero-ver");
    if (heroVer) heroVer.textContent = `${latest.version} · ACTUAL`;
    const heroTitle = document.getElementById("changelog-hero-title");
    if (heroTitle) heroTitle.textContent = latest.title;
    const heroSub = document.getElementById("changelog-hero-sub");
    if (heroSub) heroSub.textContent = latest.tagline;

    scrollEl.innerHTML = PATCH_NOTES.map((rel, idx) => {
        const itemsHtml = (rel.changes || []).map((ch) => {
            const cls = ch.tag === "NUEVO" ? "t-nuevo" : (ch.tag === "FIX" ? "t-fix" : "t-mejora");
            return `<li><span class="cl-tag ${cls}">${ch.tag}</span><span>${ch.text}</span></li>`;
        }).join("");
        return `
            <article class="cl-release ${idx === 0 ? "is-latest" : ""}">
                <div class="cl-release-head">
                    <div class="cl-release-title">
                        <span class="cl-ver-tag">${rel.version}</span>
                        <span>${rel.title}</span>
                    </div>
                    <span class="cl-date">${rel.date}</span>
                </div>
                <ul class="cl-list">${itemsHtml}</ul>
            </article>
        `;
    }).join("");

    scrollEl.scrollTop = 0;
    m.classList.remove("hidden");
    m.setAttribute("aria-hidden", "false");
    g?.audio?.beep(560, 0.045, "triangle", 0.035);
}

export function closeChangelogModal(g) {
    const m = document.getElementById("changelog-modal");
    if (!m || m.classList.contains("hidden")) return;
    m.classList.add("hidden");
    m.setAttribute("aria-hidden", "true");
    g?.audio?.beep(420, 0.035, "triangle", 0.025);
}

export function isPauseMenuOpen() {
    const m = document.getElementById("pause-modal");
    return Boolean(m && !m.classList.contains("hidden"));
}

export function closePauseMenu(g) {
    const m = document.getElementById("pause-modal");
    if (!m || m.classList.contains("hidden")) return;
    m.classList.add("hidden");
    m.setAttribute("aria-hidden", "true");
    g?.audio?.beep(460, 0.035, "triangle", 0.025);
}

function renderPauseTacticalMap(g) {
    const canvas = document.getElementById("pause-map-canvas");
    const titleEl = document.getElementById("pause-map-title");
    const legEl = document.getElementById("pause-map-legend");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const mw = canvas.width, mh = canvas.height;
    ctx.clearRect(0, 0, mw, mh);

    if (titleEl) titleEl.textContent = formatPauseMapTitle(g);
    const info = renderTacticalMinimap(ctx, mw, mh, g, performance.now() / 1000, { isPause: true });
    if (legEl) legEl.innerHTML = buildMapLegendHtml(info, g);
}

export function openPauseMenu(g) {
    const m = document.getElementById("pause-modal");
    if (!m) return;

    g.isFiringPrimary = false;

    const inActiveCombat = g.mode === "COMBAT" && !g.roomState?.cleared;
    const inRefugio = g.mode === "REFUGIO";
    const inPrologue = g.mode === "PROLOGUE";

    // Header: Location, Combat State & Run Timer
    const locEl = document.getElementById("pause-location");
    const hudLoc = document.getElementById("hud-location")?.textContent || g.mode;
    if (locEl) locEl.textContent = hudLoc;

    const stateBadge = document.getElementById("pause-state-badge");
    if (stateBadge) {
        stateBadge.textContent = inActiveCombat ? "EN COMBATE" : (inRefugio ? "BASE SEGURA" : "ZONA SEGURA");
        stateBadge.classList.toggle("in-combat", inActiveCombat);
    }
    const timerEl = document.getElementById("pause-timer");
    if (timerEl) timerEl.textContent = formatTimer(g.run?.elapsedSec || 0);

    // Return to Refugio button (ONLY available outside active combat and outside Refugio/Prologue!)
    const refBtn = document.getElementById("btn-pause-refugio");
    const refSub = document.getElementById("pause-refugio-sub");
    if (refBtn && refSub) {
        if (inRefugio) {
            refBtn.disabled = true;
            refSub.textContent = "Ya te encuentras en el Refugio";
        } else if (inPrologue) {
            refBtn.disabled = true;
            refSub.textContent = "No disponible durante el prólogo";
        } else if (inActiveCombat) {
            refBtn.disabled = true;
            refSub.textContent = "Bloqueado en combate (limpia la sala)";
        } else {
            refBtn.disabled = false;
            refSub.textContent = "Teletransporte seguro (conserva Flores y Piezas)";
        }
    }

    // Loadout cards (Weapon + Skill + active Evolution / Lunar Mod badges)
    const wep = WEAPONS_REGISTRY[g.save?.equippedWeapon] || WEAPONS_REGISTRY.pulse;
    const skId = g.getEquippedSkill();
    const sk = skId ? SKILLS_REGISTRY[skId] : null;
    const wepMod = g.run?.weaponMod
        ? Object.values(WEAPON_TREES).flat().find((m) => m.id === g.run.weaponMod) || null
        : null;
    const skMod = g.run?.skillMod
        ? Object.values(SKILL_TREES).flat().find((m) => m.id === g.run.skillMod) || null
        : null;
    const loadoutEl = document.getElementById("pause-loadout");
    const curWepId = g.save?.equippedWeapon || "pulse";
    const ownedWepMods = getOwnedWeaponModules(g.run, curWepId);
    const skNodesCount = skId ? getSkillUnlockedNodes(g.run, skId).length : 0;
    const wepSprite = buildPixelSpriteSvg(`mod_${curWepId}`, { size: 18, animated: false });
    const skSprite = sk ? buildPixelSpriteSvg(`lun_${skId}`, { size: 18, animated: false }) : iconHtml("lock");
    if (loadoutEl) {
        loadoutEl.innerHTML = `
            <div class="pause-load-card">
                <small>ARMA PRINCIPAL · MÓD. ${ownedWepMods.length}/${MAX_WEAPON_MODULES}</small>
                <strong><span class="px-ico pause-load-ico">${wepSprite}</span><span>${wep.name.toUpperCase()}</span></strong>
                <span>${wep.tag}</span>
                ${wepMod ? `<div class="pause-load-badge is-hammer"><span class="px-ico">${buildPixelSpriteSvg(`mod_${wepMod.weaponId}`, { size: 13, animated: false })}</span> ${wepMod.title}</div>` : ""}
            </div>
            <div class="pause-load-card">
                <small>HABILIDAD · NODOS ${skNodesCount}/7</small>
                <strong><span class="px-ico pause-load-ico">${skSprite}</span><span>${sk ? sk.name.toUpperCase() : "SIN HABILIDAD"}</span></strong>
                <span>${sk ? `${sk.tag} · ${sk.cooldown}s` : "Desbloquéala en el Búnker"}</span>
                ${skMod ? `<div class="pause-load-badge is-lunar"><span class="px-ico">${buildPixelSpriteSvg(`lun_${skMod.skillId}`, { size: 13, animated: false })}</span> ${skMod.title}</div>` : ""}
            </div>
        `;
    }

    // Live Chassis Stats + Kills + Dungeon Room Progress + Pact Heat
    const up = g.save?.upgrades || {};
    const maxHp = g.run ? g.run.maxHp : (1 + (up.maxHp || 0) + (g.save?.unlockedWing ? 1 : 0)) * HP_PER_HEART;
    const curHp = g.run ? Math.max(0, Math.round(g.run.hp)) : maxHp;
    const runKills = g.run?.kills || 0;
    const totalKills = g.save?.stats?.totalKills || 0;
    const clearedRooms = g.dungeon ? `${g.dungeon.clearedCombatCount}/${g.dungeon.totalCombatCount}` : "—";
    const dmgPct = g.run ? Math.round((g.run.damageMult - 1) * 100) : (up.damage || 0) * COMBAT_PERM_TUNING.damageLabelPct;
    const ratePct = g.run ? Math.round((1 / Math.max(0.2, g.run.fireRateMult) - 1) * 100) : (up.fireRate || 0) * COMBAT_PERM_TUNING.fireRateLabelPct;
    const armorRed = g.run ? (g.run.armorReduction || 0) : (up.armor || 0) * COMBAT_PERM_TUNING.armorPerLvl;
    const stabPct = Math.min(99, 55 + (up.accuracy || 0) * 9);
    const nvOn = (up.light || 0) >= 4 && (up.radar || 0) >= 4 && (up.nightVision || 0) >= 1;
    const radarRange = [0, 310, 460, 640, 860][Math.min(4, up.radar || 0)];
    const pactHeat = g.run?.pactHeat || 0;
    const pactBonusPct = Math.round(((g.run?.pactRewardMult || 1) - 1) * 100);
    const diffSpec = getDifficultySpec(g.save?.difficulty);
    const slotLbl = getSlotLabel(getActiveSlot());

    const statsEl = document.getElementById("pause-stats");
    if (statsEl) {
        const sRow = (lbl, val, cls = "") => `<div class="pause-stat-row"><span>${lbl}</span><b class="${cls}">${val}</b></div>`;
        statsEl.innerHTML = `
            ${sRow("DIFICULTAD", `${diffSpec.label} · ${slotLbl.replace("RANURA ", "")}`, diffSpec.id === "hard" ? "pact" : (diffSpec.id === "easy" ? "cyan" : "hl"))}
            ${sRow("VIDA CHASIS", `${curHp} / ${maxHp} ♥`, curHp <= HP_PER_HEART ? "hl" : "")}
            ${sRow("BAJAS (KILLS)", `${runKills} (TOTAL ${totalKills})`, "hl")}
            ${sRow("SALAS LIMPIAS", clearedRooms, "cyan")}
            ${sRow("INTENTO ACTUAL", `#${Math.max(1, g.save?.attempts || 1)}`)}
            ${sRow("DAÑO GLOBAL", `+${Math.max(0, dmgPct)}%`, dmgPct > 0 ? "hl" : "")}
            ${sRow("CADENCIA", `+${Math.max(0, ratePct)}%`, ratePct > 0 ? "hl" : "")}
            ${sRow("BLINDAJE", armorRed > 0 ? `-${armorRed} DAÑO` : "BASE", armorRed > 0 ? "cyan" : "")}
            ${sRow("PRECISIÓN", `${stabPct}%`)}
            ${sRow("ÓPTICA", nvOn ? "OMNIVISIÓN" : `NV.${up.light || 0}`, nvOn ? "cyan" : "")}
            ${sRow("RADAR", radarRange > 0 ? `${radarRange}m` : "OFF", radarRange > 0 ? "cyan" : "")}
            ${sRow("PACTOS", pactHeat > 0 ? `CALOR ×${pactHeat} (+${pactBonusPct}%)` : "INACTIVO", pactHeat > 0 ? "pact" : "")}
        `;
    }

    // Currencies Strip
    const curEl = document.getElementById("pause-currencies");
    if (curEl) {
        curEl.innerHTML = `
            <div class="pause-cur-chip"><small>ORO</small><strong>${iconHtml("gold")}<span>${g.run?.gold || 0}</span></strong></div>
            <div class="pause-cur-chip"><small>FLORES</small><strong>${iconHtml("flower")}<span>${g.save?.flores || 0}</span></strong></div>
            <div class="pause-cur-chip"><small>SEMILLAS</small><strong>${iconHtml("seed")}<span>${g.save?.seeds || 0}</span></strong></div>
            <div class="pause-cur-chip"><small>OBSEQUIOS</small><strong>${iconHtml("gift")}<span>${g.save?.gifts?.length || 0}</span></strong></div>
        `;
    }

    // Active Run Boons + Synergy Count
    const boonsEl = document.getElementById("pause-boons");
    const boonsLbl = document.getElementById("pause-boons-lbl");
    const list = g.run?.boons || [];
    const synCount = g.run?.synergies?.length ?? list.filter((b) => String(b).startsWith("✦")).length;
    if (boonsLbl) {
        boonsLbl.textContent = synCount > 0
            ? `MEJORAS ACTIVAS EN ESTA INCURSIÓN · SINERGIAS ${synCount}`
            : "MEJORAS ACTIVAS EN ESTA INCURSIÓN";
    }
    if (boonsEl) {
        const boonPillCls = (b) => {
            const s = String(b || "");
            if (s.startsWith("✦")) return " is-syn";
            if (s.startsWith("★")) return " is-hammer";
            if (s.startsWith("☾")) return " is-lunar";
            return "";
        };
        boonsEl.innerHTML = list.length
            ? list.map((b) => {
                const spId = resolveBoonSpriteFromLabel(b, { weaponId: curWepId, skillId: skId });
                const spHtml = `<span class="px-ico pause-boon-ico">${buildPixelSpriteSvg(spId, { size: 14, animated: false })}</span>`;
                return `<span class="pause-boon-pill${boonPillCls(b)}">${spHtml}<span>${renderRichText(b, { autoKeywords: true, maxIconsPerKey: 0 })}</span></span>`;
            }).join("")
            : `<span style="font-family:var(--font-ui);font-size:12.5px;color:var(--dim);">Aún no hay mejoras temporales en esta incursión.</span>`;
    }

    renderPauseTacticalMap(g);

    m.classList.remove("hidden");
    m.setAttribute("aria-hidden", "false");
    g.audio.beep(580, 0.045, "triangle", 0.032);
}

export function startRefugioRecallTeleport(g) {
    closePauseMenu(g);
    g.isFiringPrimary = false;
    g.mode = "RECALLING";
    g.recallSeq = { t: 0, x: g.ship.x, y: g.ship.y, beamPhase: 0, done: false };
    g.audio.playSfx("teleport_recall");
    g.r2d.addFlash(0.24, "156, 230, 242");
    g.r2d.spawnRing(g.ship.x, g.ship.y, "#9ce6f2", 95);
    g.r2d.spawnParticles(g.ship.x, g.ship.y, "#9ce6f2", 20, 185);
}

export function updateRefugioRecallCinematic(g, rawDt) {
    if (!g.recallSeq) return;
    g.recallSeq.t += rawDt;
    g.recallSeq.beamPhase = Math.min(1, g.recallSeq.t / 1.05);
    if (g.recallSeq.t >= 1.08 && !g.recallSeq.done) {
        g.recallSeq.done = true;
        g.recallSeq = null;
        g.clearActiveRun();
        g.run = null;
        g.runRoomGlitchTransition(() => g.enterRefugio(false, true));
    }
}

export function initPauseAndChangelog(g) {
    if (bound) return;
    bound = true;

    // Populate Main Menu News Card from LATEST_PATCH
    const img = document.getElementById("menu-news-img");
    const ver = document.getElementById("menu-news-ver");
    const ttl = document.getElementById("menu-news-title");
    if (img && LATEST_PATCH.banner) img.src = LATEST_PATCH.banner;
    if (ver) ver.textContent = LATEST_PATCH.version;
    if (ttl) ttl.textContent = LATEST_PATCH.title;
    const menuVerBtn = document.getElementById("menu-version-btn");
    if (menuVerBtn) menuVerBtn.textContent = LATEST_PATCH.version;
    const setVerBtn = document.getElementById("set-version-btn");
    if (setVerBtn) setVerBtn.textContent = `APHYN LIES · ${LATEST_PATCH.version}`;

    document.getElementById("menu-news-card")?.addEventListener("click", (e) => {
        e.stopPropagation();
        g.audio.unlock();
        openChangelogModal(g);
    });
    document.getElementById("changelog-close-btn")?.addEventListener("click", (e) => {
        e.stopPropagation();
        closeChangelogModal(g);
    });
    document.getElementById("changelog-modal")?.addEventListener("pointerdown", (e) => {
        if (e.button === 2 || e.target.id === "changelog-modal") {
            e.stopPropagation();
            closeChangelogModal(g);
        }
    });

    // Main Menu Settings button (ALWAYS renders cleanly ON TOP of Main Menu!)
    document.getElementById("btn-menu-settings")?.addEventListener("click", (e) => {
        e.stopPropagation();
        g.audio.unlock();
        g.openSettingsModal();
    });

    // Pause Menu buttons
    document.getElementById("btn-pause-resume")?.addEventListener("click", (e) => {
        e.stopPropagation();
        closePauseMenu(g);
    });
    document.getElementById("btn-pause-settings")?.addEventListener("click", (e) => {
        e.stopPropagation();
        g.openSettingsModal();
    });
    document.getElementById("btn-pause-codex")?.addEventListener("click", (e) => {
        e.stopPropagation();
        openBuildCodex(g, "synergies");
    });
    document.getElementById("btn-pause-refugio")?.addEventListener("click", (e) => {
        e.stopPropagation();
        if (g.mode === "REFUGIO" || g.mode === "PROLOGUE" || (g.mode === "COMBAT" && !g.roomState?.cleared)) return;
        const lostGold = g.run?.gold || 0;
        g.openConfirmModal({
            kicker: "EXTRACCIÓN AL REFUGIO",
            title: "¿TELETRANSPORTAR AL REFUGIO?",
            desc: `Iniciarás extracción inmediata al Refugio Lunar. Perderás el Oro temporal de esta incursión (${lostGold} Oro), pero conservarás todas tus Flores, Semillas, Piezas de Habilidad y Obsequios.`,
            okLabel: "TELETRANSPORTAR",
            danger: false,
            onConfirm: () => startRefugioRecallTeleport(g)
        });
    });
    document.getElementById("btn-pause-menu")?.addEventListener("click", (e) => {
        e.stopPropagation();
        closePauseMenu(g);
        g.returnToMainMenu();
    });
    document.getElementById("pause-modal")?.addEventListener("pointerdown", (e) => {
        if (e.button === 2 || e.target.id === "pause-modal") {
            e.stopPropagation();
            closePauseMenu(g);
        }
    });
}
