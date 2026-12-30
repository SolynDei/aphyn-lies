// Debug Console 2.0 — Fixed Telemetry Header, Quick Toggles, Search & 6 SVG-Iconed Tabs

import { dbgIcon } from "./icons.js";
import { DEBUG_PRESETS, DEBUG_FLAG_SPECS } from "./presets.js";
import { mountDebugAudioTest, stopDebugAudioTest } from "../debug-audio-test.js";
import { countSecretClues, canUnlockEndingB } from "../../dialogue/endings.js";
import { VOICE_TEST_ENTRIES } from "../../data/voice-test-catalog.js";

export const DEBUG_TABS = [
    { id: "prologues", label: "PRÓLOGOS", icon: "play" },
    { id: "zones", label: "ZONAS", icon: "map" },
    { id: "bosses", label: "JEFES", icon: "skull" },
    { id: "story", label: "HISTORIA", icon: "book" },
    { id: "audio", label: `AUDIOS (${VOICE_TEST_ENTRIES.length})`, icon: "audio" },
    { id: "save", label: "SAVE / PRESETS", icon: "save" }
];

function btn(act, label, cls = "", ico = null) {
    const ic = ico ? `${dbgIcon(ico, 12)} ` : "";
    return `<button type="button" class="dbg-btn ${cls}" data-act="${act}">${ic}<span>${label}</span></button>`;
}

function renderProloguesTab() {
    return `
        <div class="dbg-sec">
            <div class="dbg-sec-title">${dbgIcon("clock", 12)} PRÓLOGO PARTE 1 — ESCUADRÓN 04:17</div>
            <div class="dbg-grid">
                ${btn("sq_s1", "SECTOR 1 (04:15)", "", "play")}
                ${btn("sq_s2", "SECTOR 2 (04:16)", "", "play")}
                ${btn("sq_pem", "PEM 04:17", "danger", "bolt")}
                ${btn("sq_orbit", "LUNA PEM → CIELO", "", "spark")}
                ${btn("sq_sky", "ESPACIO / TÍTULO", "", "spark")}
            </div>
        </div>
        <div class="dbg-sec">
            <div class="dbg-sec-title">${dbgIcon("door", 12)} PRÓLOGO PARTE 2 — EL ECO Y DESPERTAR</div>
            <div class="dbg-grid">
                ${btn("tp_prologue", "PRÓLOGO COMPLETO", "", "play")}
                ${btn("dbg_pr_vault", "ALMACÉN 00-B (ECO)", "", "box")}
                ${btn("dbg_pr_rescue", "SECTOR 1-1 (RESCATE)", "danger", "bolt")}
                ${btn("dbg_pr_refugio", "REFUGIO CÁMARAS", "", "map")}
                ${btn("dbg_att1_echo", "1ª MUERTE (ECO OESTE)", "", "audio")}
                ${btn("test_saphy_wakeup", "DESPERTAR SAPHY (PAN)", "accent", "spark")}
            </div>
        </div>
        <div class="dbg-sec">
            <div class="dbg-sec-title">${dbgIcon("flag", 12)} AVISOS DE ARRANQUE</div>
            <div class="dbg-grid">
                ${btn("test_hw_warn", "PROBAR AVISO HW (VN)", "", "gauge")}
                ${btn("reset_startup", "RESET AVISOS INICIO", "", "repeat")}
            </div>
        </div>
    `;
}

function renderZonesTab(dbg) {
    const z = dbg.selectedFloor;
    const zoneBody = z === 1 ? `
        <div class="dbg-sec">
            <div class="dbg-sec-title">${dbgIcon("map", 12)} ZONA 1 — EL TABLERO (NIVELES 1–5)</div>
            <div class="dbg-grid">
                ${btn("tp_r1", "Z1 · NIVEL 1", "", "map")}
                ${btn("tp_r2", "Z1 · NIVEL 2", "", "map")}
                ${btn("tp_r3", "Z1 · NIVEL 3", "", "map")}
                ${btn("tp_r4", "Z1 · NIVEL 4", "", "map")}
                ${btn("tp_r5", "Z1 · NIVEL 5", "", "map")}
                ${btn("tp_boss", "JEFE: EL PEÓN", "danger", "skull")}
            </div>
        </div>
        <div class="dbg-sec">
            <div class="dbg-sec-title">${dbgIcon("box", 12)} SALAS ESPECIALES (ZONA 1)</div>
            <div class="dbg-grid">
                ${btn("tp_hab_mb", "HAB. MINIJEFE")}
                ${btn("tp_hab_stairs", "HAB. ESCALERAS")}
                ${btn("tp_hab_shop", "TIENDA M3R")}
                ${btn("tp_hab_saphy", "HAB. SAPHYNIEL")}
                ${btn("tp_hab_gh", "INVERNADERO SUBT.")}
                ${btn("tp_hab_mono", "ARENA MONOLITO")}
                ${btn("tp_hab_rest", "HAB. DESCANSO")}
                ${btn("tp_hab_srv", "SALA SERVIDORES")}
                ${btn("tp_hab_chest", "HAB. COFRE")}
            </div>
        </div>
    ` : (z === 2 ? `
        <div class="dbg-sec">
            <div class="dbg-sec-title">${dbgIcon("map", 12)} ZONA 2 — EL GRAN TEATRO</div>
            <div class="dbg-grid">
                ${btn("z2_act1", "ACTO I (INVITACIONES)", "", "play")}
                ${btn("z2_cam1", "CAMERINO I (2420)", "", "book")}
                ${btn("z2_act2", "ACTO II (APLAUSOS)", "", "play")}
                ${btn("z2_cam2", "CAMERINO II (EXTRAS)", "", "book")}
                ${btn("z2_act3", "ACTO III (ESTRENO)", "", "play")}
                ${btn("z2_cam3", "CAMERINO III (PRE-JEFA)", "", "book")}
                ${btn("z2_boss_now", "PRINCESA (INTRO)", "danger", "skull")}
                ${btn("z2_clear_wave", "SALTAR OLEADA / ACTO", "", "bolt")}
                ${btn("z2_break_obs", "ROMPER OBSTÁCULOS")}
                ${btn("z2_toggle_cleared", `TEATRO LISTO: ${dbg.g.save?.theaterCleared ? "SÍ" : "NO"}`, dbg.g.save?.theaterCleared ? "on" : "")}
                ${btn("z2_test_applause", "AUDIO: APLAUSO", "", "audio")}
                ${btn("z2_give_emp", "+CONDENSADOR EMP", "", "spark")}
            </div>
        </div>
    ` : `
        <div class="dbg-sec">
            <div class="dbg-sec-title">${dbgIcon("map", 12)} ZONA 3 — LA REALIDAD (PARTES Y NODOS)</div>
            <div class="dbg-grid">
                ${btn("z3_p1", "PARTE I (FLORES)", "", "play")}
                ${btn("z3_int1", "NODO A (INTERMEDIO)", "", "book")}
                ${btn("z3_p2", "PARTE II (LUNA)", "", "play")}
                ${btn("z3_int2", "NODO B (INTERMEDIO)", "", "book")}
                ${btn("z3_p3", "PARTE III (CIUDAD)", "", "play")}
                ${btn("z3_int3", "NODO C (SAPHY)", "", "book")}
                ${btn("z3_clear_pillar", "LIMPIAR PILAR ACTIVO", "", "bolt")}
                ${btn("z3_unlock_all", "DESBLOQUEAR PILARES", "accent", "spark")}
                ${btn("tp_r1", "BÚNKER Z3 · NIVEL 1")}
                ${btn("tp_r3", "BÚNKER Z3 · NIVEL 3")}
                ${btn("tp_boss", "JEFE BÚNKER Z3", "danger", "skull")}
            </div>
        </div>
    `);

    return `
        <div class="dbg-sec">
            <div class="dbg-sec-title">${dbgIcon("map", 12)} ACCESOS RÁPIDOS & SELECTOR DE ZONA</div>
            <div class="dbg-row">
                ${btn("sel_f1", "ZONA 1 · TABLERO", z === 1 ? "on" : "")}
                ${btn("sel_f2", "ZONA 2 · TEATRO", z === 2 ? "on" : "")}
                ${btn("sel_f3", "ZONA 3 · REALIDAD", z === 3 ? "on" : "")}
                <span class="dbg-sep"></span>
                ${btn("tp_refugio", "REFUGIO")}
                ${btn("tp_inv", "INVERNADERO")}
                ${btn("tp_bestiary", "BESTIARIO")}
                ${btn("tp_menu", "MENÚ PRINCIPAL")}
            </div>
        </div>
        ${zoneBody}
        <div class="dbg-sec">
            <div class="dbg-sec-title">${dbgIcon("book", 12)} UTILIDADES DE BESTIARIO</div>
            <div class="dbg-grid">
                ${btn("bestiary_unlock_all", "BESTIARIO: DESBLOQUEAR TODO", "", "spark")}
                ${btn("bestiary_reset", "BESTIARIO: REINICIAR A 0", "danger", "trash")}
            </div>
        </div>
    `;
}

function renderBossesTab() {
    return `
        <div class="dbg-sec">
            <div class="dbg-sec-title">${dbgIcon("skull", 12)} JEFES DE CAMPAÑA</div>
            <div class="dbg-grid">
                ${btn("tp_boss_z1", "Z1 · EL PEÓN", "danger", "skull")}
                ${btn("z2_boss_now", "Z2 · PRINCESA (INTRO)", "danger", "skull")}
                ${btn("z2_break_l", "ROMPER BRAZO IZQ")}
                ${btn("z2_break_r", "ROMPER BRAZO DER")}
                ${btn("z2_p2", "PRINCESA → FASE 2")}
                ${btn("z2_curtain_call", "TELÓN FINAL (2 APLAUSOS)")}
                ${btn("z2_choreo_waltz", "COREO: VALS")}
                ${btn("z2_choreo_chorus", "COREO: CORO")}
                ${btn("z2_choreo_mirror", "COREO: ESPEJO")}
                ${btn("z3_deux_p1", "Z3 · DEUX (F1)", "danger", "skull")}
                ${btn("z3_deux_p2", "Z3 · DEUX DEI (F2)", "danger", "skull")}
                ${btn("z3_deux_death", "MUERTE ORBITAL DEUX", "danger", "spark")}
                ${btn("dbg_antenna", "LA ANTENA (#5 NORMAL)", "accent", "flag")}
                ${btn("dbg_antenna_true", "LA ANTENA (#5 RUTA REAL)", "accent", "spark")}
            </div>
        </div>
        <div class="dbg-sec">
            <div class="dbg-sec-title">${dbgIcon("bolt", 12)} UTILIDADES DE COMBATE Y VIDA</div>
            <div class="dbg-grid">
                ${btn("clear_room", "LIMPIAR SALA YA", "", "bolt")}
                ${btn("open_boon", "ELEGIR BENDICIÓN", "accent", "spark")}
                ${btn("set_low_hp", "FORZAR 10 HP", "danger", "skull")}
                ${btn("heal_full", "CURAR +60 MAX HP", "", "shield")}
                ${btn("breach_secret", "ABRIR MURO SECRETO", "", "box")}
                ${btn("test_death", "PROBAR MUERTE CINEMÁTICA", "danger", "bolt")}
            </div>
        </div>
    `;
}

function renderStoryTab(dbg) {
    const s = dbg.g.save || {};
    const flagBtns = DEBUG_FLAG_SPECS.map((sp) => {
        const on = sp.get(s);
        return `<button type="button" class="dbg-btn ${on ? "on" : ""}" data-act="flag_${sp.id}">${on ? "●" : "○"} ${sp.label}</button>`;
    }).join("");

    return `
        <div class="dbg-sec">
            <div class="dbg-sec-title">${dbgIcon("book", 12)} EPÍLOGOS POST-JEFE Y FINALES (CORREGIDOS)</div>
            <div class="dbg-grid">
                ${btn("dbg_after_z1", "POST-JEFE Z1 → Z2")}
                ${btn("dbg_after_z2", "POST-JEFE Z2 → Z3")}
                ${btn("dbg_after_z3", "POST-JEFE Z3 → CIELO")}
                ${btn("end_normal", "FINAL NORMAL", "", "flag")}
                ${btn("end_destroy", "FINAL SECRETO A (04:18)", "accent", "spark")}
                ${btn("end_save", "FINAL SECRETO B (CASA)", "accent", "spark")}
                ${btn("dbg_aphyl_meme", "FINAL MEME (:v)", "danger", "skull")}
            </div>
        </div>
        <div class="dbg-sec">
            <div class="dbg-sec-title">${dbgIcon("play", 12)} ESCENAS VN SUELTAS</div>
            <div class="dbg-grid">
                ${btn("vn_intro", "VN: PRÓLOGO CLÁSICO")}
                ${btn("vn_inv", "VN: 1ª INVERNADERO")}
                ${btn("vn_pas", "VN: 1ª PASILLO")}
                ${btn("vn_shop", "VN: 1ª TIENDA M3R")}
                ${btn("vn_reveal", "VN: REVELACIÓN P1")}
                ${btn("vn_finale", "VN: DECISIÓN FINAL")}
                ${btn("unlock_truth", "UNLOCK RUTA + FINAL B", "accent", "spark")}
                ${btn("complete_restoration", "COMPLETAR RESTAURACIÓN", "", "shield")}
            </div>
        </div>
        <div class="dbg-sec">
            <div class="dbg-sec-title">${dbgIcon("flag", 12)} INSPECTOR DE FLAGS EN VIVO (CLIC PARA TOGGLE)</div>
            <div class="dbg-grid dbg-flags-grid">${flagBtns}</div>
        </div>
    `;
}

function renderSaveTab() {
    const presetCards = DEBUG_PRESETS.map((p) => `
        <button type="button" class="dbg-preset-card" data-act="${p.id}">
            <div class="dbg-preset-title">${dbgIcon("spark", 12)} ${p.title}</div>
            <div class="dbg-preset-desc">${p.desc}</div>
        </button>
    `).join("");

    return `
        <div class="dbg-sec">
            <div class="dbg-sec-title">${dbgIcon("save", 12)} PRESETS DE PARTIDA (1 CLIC)</div>
            <div class="dbg-presets-grid">${presetCards}</div>
        </div>
        <div class="dbg-sec">
            <div class="dbg-sec-title">${dbgIcon("spark", 12)} RECURSOS Y DESBLOQUEOS</div>
            <div class="dbg-grid">
                ${btn("add_gold", "+500 ORO")}
                ${btn("add_flowers", "+25 FLORES")}
                ${btn("add_tokens", "+25 FICHAS MEJORA")}
                ${btn("add_seeds", "+10 SEMILLAS")}
                ${btn("add_gifts", "+3 OBSEQUIOS")}
                ${btn("give_glasses", "+LENTES LAB")}
                ${btn("give_llave_alada", "+LLAVE ALADA", "accent")}
                ${btn("give_modulo_interceptor", "+MÓD. INTERCEPTOR", "accent")}
                ${btn("add_aff", "+5 AFINIDAD")}
                ${btn("add_inst", "+20 INESTABILIDAD")}
                ${btn("unlock_armory", "ABRIR TODO (ARMAS/SKILLS)", "accent")}
                ${btn("add_skill_parts", "+3 PIEZAS HABILIDADES")}
                ${btn("bloom_garden", "MADURAR INVERNADERO")}
                ${btn("unlock_pacts", "ALTAR DE PACTOS")}
            </div>
        </div>
        <div class="dbg-sec">
            <div class="dbg-sec-title">${dbgIcon("download", 12)} RESPALDO Y LIMPIEZA REAL</div>
            <div class="dbg-grid">
                ${btn("export_save", "EXPORTAR SAVE .JSON", "", "download")}
                ${btn("import_save", "IMPORTAR SAVE .JSON", "", "upload")}
                ${btn("reset_seen", "RESET COMPLETO HISTORIA", "danger", "trash")}
                ${btn("disable_debug", "DESACTIVAR MODO DEBUG", "danger", "x")}
            </div>
        </div>
    `;
}

export function renderDebugConsole(dbg) {
    if (!dbg.body) return;
    const g = dbg.g;
    const f = dbg.flags;
    const audio = g.audio;
    const stems = audio?.stemTargets || { a: 0, b: 0, c: 0 };
    const clues = countSecretClues(g.save);
    const canB = canUnlockEndingB(g.save);
    const fps = g.fpsSmoothed ? Math.round(g.fpsSmoothed) : 60;
    const hpTxt = g.run ? `${g.run.hp}/${g.run.maxHp}` : "—";
    const sec = g.mode === "COMBAT" ? `${g.roomState.floor}-${g.roomState.isBossRoom ? "JEFE" : g.roomState.room}` : g.mode;
    const q = (dbg.searchQuery || "").trim().toLowerCase();

    if (dbg.statusEl) {
        dbg.statusEl.innerHTML = `
            <span class="dbg-pill"><b>${fps}</b> FPS</span>
            <span class="dbg-pill">MODO <b>${sec}</b></span>
            <span class="dbg-pill">HP <b>${hpTxt}</b></span>
            <span class="dbg-pill">CAP <b>${g.save.storyChapter || 0}</b></span>
            <span class="dbg-pill">AFIN <b>${g.save.affinity || 0}</b></span>
            <span class="dbg-pill">INEST <b>${g.save.instability || 0}%</b></span>
            <span class="dbg-pill ${clues >= 4 ? "ok" : ""}">CLUES <b>${clues}/6</b></span>
            <span class="dbg-pill ${canB ? "gold" : ""}">FINAL B <b>${canB ? "SÍ" : "NO"}</b></span>
            <span class="dbg-pill muted">BGM ${audio?.currentKey || "—"} (${stems.a.toFixed(1)}/${stems.b.toFixed(1)}/${stems.c.toFixed(1)})</span>
        `;
    }

    if (dbg.activeTab !== "audio") stopDebugAudioTest();

    const tabsHtml = DEBUG_TABS.map((t) => `
        <button type="button" class="dbg-tab ${dbg.activeTab === t.id ? "active" : ""}" data-tab="${t.id}">
            ${dbgIcon(t.icon, 13)} <span>${t.label}</span>
        </button>
    `).join("");

    const quickHtml = `
        <div class="dbg-quickbar">
            ${btn("toggle_god", "GOD", f.godMode ? "on" : "", "shield")}
            ${btn("toggle_cd", "CD 0", f.instantCd ? "on" : "", "bolt")}
            ${btn("toggle_light", "LUZ", f.fullBright ? "on" : "", "sun")}
            ${btn("toggle_ohk", "OHK", f.oneHitKill ? "on" : "", "crosshair")}
            ${btn("toggle_hb", "HITBOX", f.showHitboxes ? "on" : "", "box")}
            ${btn("cycle_speed", `VEL ${f.timeScale || 1}×`, (f.timeScale || 1) !== 1 ? "on" : "", "gauge")}
            ${btn("swap_skill", (g.getEquippedSkill() || "SKILL").toUpperCase(), "", "spark")}
            ${dbg.lastAction ? btn("repeat_last", `REPETIR: ${dbg.lastAction.toUpperCase()}`, "accent", "repeat") : ""}
            <label class="dbg-search-wrap">
                ${dbgIcon("search", 12)}
                <input id="dbg-global-search" type="search" value="${(dbg.searchQuery || "").replace(/"/g, "&quot;")}" placeholder="Buscar botón o acción..." />
            </label>
        </div>
        <div class="dbg-tabs">${tabsHtml}</div>
    `;

    let contentHtml = "";
    if (dbg.activeTab === "audio") {
        contentHtml = `<div class="dbg-audio-host" id="dbg-audio-host"></div>`;
    } else if (dbg.activeTab === "prologues") contentHtml = renderProloguesTab();
    else if (dbg.activeTab === "zones") contentHtml = renderZonesTab(dbg);
    else if (dbg.activeTab === "bosses") contentHtml = renderBossesTab();
    else if (dbg.activeTab === "story") contentHtml = renderStoryTab(dbg);
    else contentHtml = renderSaveTab();

    // Global instant search across all non-audio tabs!
    const searchingNonAudio = q && dbg.activeTab !== "audio";
    if (searchingNonAudio) {
        contentHtml = renderProloguesTab() + renderZonesTab(dbg) + renderBossesTab() + renderStoryTab(dbg) + renderSaveTab();
    }

    dbg.body.innerHTML = `${quickHtml}<div class="dbg-tab-body ${dbg.activeTab === "audio" ? "is-audio" : ""}" id="dbg-tab-body">${contentHtml}</div>`;

    if (searchingNonAudio) {
        const body = dbg.body.querySelector("#dbg-tab-body");
        body?.querySelectorAll(".dbg-btn, .dbg-preset-card").forEach((el) => {
            const match = el.textContent.toLowerCase().includes(q) || (el.getAttribute("data-act") || "").toLowerCase().includes(q);
            el.style.display = match ? "" : "none";
        });
        body?.querySelectorAll(".dbg-sec").forEach((secEl) => {
            const anyVisible = [...secEl.querySelectorAll(".dbg-btn, .dbg-preset-card")].some((el) => el.style.display !== "none");
            secEl.style.display = anyVisible ? "" : "none";
        });
    }

    if (dbg.activeTab === "audio") {
        mountDebugAudioTest(dbg.body.querySelector("#dbg-audio-host"), dbg);
    }

    dbg.body.querySelectorAll("[data-tab]").forEach((tBtn) => {
        tBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            dbg.activeTab = tBtn.getAttribute("data-tab");
            dbg.renderMenu();
        });
    });
    dbg.body.querySelectorAll("[data-act]").forEach((el) => {
        el.addEventListener("click", (e) => {
            e.stopPropagation();
            dbg.runAction(el.getAttribute("data-act"));
        });
    });
    const searchEl = dbg.body.querySelector("#dbg-global-search");
    if (searchEl) {
        searchEl.addEventListener("input", (e) => {
            dbg.searchQuery = e.target.value;
            const pos = searchEl.selectionStart;
            dbg.renderMenu();
            const again = dbg.body.querySelector("#dbg-global-search");
            if (again) {
                again.focus();
                try { again.setSelectionRange(pos, pos); } catch {}
            }
        });
    }
}
