// Debug Audio Test Modal — Visualize, filter, audition & jump into the real scene for all 123 voice MP3s!

import { VOICE_TEST_CHAPTERS, VOICE_TEST_ENTRIES } from "../data/voice-test-catalog.js";
import { PrologueAudioFx } from "../engine/audio/prologue-fx.js";
import {
    getSaphyPowerWakeupDialogue, getMonitoringBriefingDialogue,
    getCableInstalledDialogue, getTvRepairedDialogue, getMicInstalledDialogue,
    getLocatorGrantedDialogue
} from "../dialogue/story/restoration.js";
import { STORY_CHAPTERS, getNormalEndingResetDialogue } from "../dialogue/story/chapters.js";
import { getFirstInvernaderoDialogue, AFFINITY_MESSAGE_EVENTS } from "../dialogue/messages/affinity-saphy.js";
import { getCorridorDialogue } from "../dialogue/messages/corridors.js";
import { getGiftReactionScene } from "../dialogue/reactions/gifts.js";
import { WORLD_REACTION_EVENTS } from "../dialogue/reactions/world-events.js";
import { GIFT_CATALOG } from "../data/catalog.js";
import {
    getDeuxIntroLines, getDeuxCoronationLines, getDeuxSpaceAscentLines, getDeuxDeathTime3Lines
} from "../dialogue/story/reality.js";
import {
    getChessAftermathSaphyDialogue, getTheaterAftermathIntroLines, getTheaterAftermathSaphyDialogue,
    getDeuxAftermathIntroLines, getDeuxAftermathSaphyDialogue, getAphylMemeEndingDialogue
} from "../dialogue/story/boss-aftermaths.js";
import {
    getAntennaIntroDialogue, getAntennaObeyDialogue, getAphynNormalDefeatLines,
    getSaphyBetrayalDialogue, SAPHY_FINALE_PHASE_LINES,
    getReconciliationDialogue, getEndingADialogue, getEndingBDialogue
} from "../dialogue/story/aphyn-finale.js";
import { enterPrologueVault, enterPrologueDescent, enterPrologueEmptyRefugio } from "../gameplay/prologue-mode.js";
import { makeDefaultSave } from "../core/save.js";

let activeHandle = null;
let activeEchoFx = null;
let activeId = null;
let activeRaf = null;
let modalEl = null;

function stopActiveAudio() {
    if (activeRaf) { cancelAnimationFrame(activeRaf); activeRaf = null; }
    if (activeHandle?.stop) { try { activeHandle.stop(); } catch {} }
    activeHandle = null;
    if (activeEchoFx) { try { activeEchoFx.dispose(); } catch {} activeEchoFx = null; }
    activeId = null;
    modalEl?.querySelectorAll(".aud-card.is-playing").forEach((c) => {
        c.classList.remove("is-playing");
        const bar = c.querySelector(".aud-prog-fill");
        if (bar) bar.style.width = "0%";
        const btn = c.querySelector(".aud-play-btn");
        if (btn) btn.textContent = "▶ PROBAR";
    });
}

function playEntryAudio(dbg, entry, cardEl) {
    const g = dbg.g;
    if (activeId === entry.id) {
        stopActiveAudio();
        return;
    }
    stopActiveAudio();
    activeId = entry.id;
    cardEl.classList.add("is-playing");
    const btn = cardEl.querySelector(".aud-play-btn");
    const bar = cardEl.querySelector(".aud-prog-fill");
    if (btn) btn.textContent = "■ PARAR";

    const startMs = performance.now();
    const durMs = Math.max(400, (entry.durSec || 4) * 1000);

    const tick = () => {
        if (activeId !== entry.id) return;
        const pct = Math.min(100, ((performance.now() - startMs) / durMs) * 100);
        if (bar) bar.style.width = `${pct.toFixed(1)}%`;
        if (pct < 100) activeRaf = requestAnimationFrame(tick);
        else stopActiveAudio();
    };
    activeRaf = requestAnimationFrame(tick);

    if (entry.liveEcho && g.audio) {
        try {
            activeEchoFx = new PrologueAudioFx(g.audio);
            activeEchoFx.playEchoVoice(entry.src, 1.0);
            return;
        } catch {
            // Fall through to clean clip playback
        }
    }
    if (g.audio?.playVoiceClip) {
        activeHandle = g.audio.playVoiceClip(entry.src, {
            volMult: 1.0,
            fallbackDurSec: entry.durSec || 5,
            radioStatic: false,
            onEnded: () => { if (activeId === entry.id) stopActiveAudio(); }
        });
    } else if (typeof Audio !== "undefined") {
        const el = new Audio(entry.src);
        el.onended = () => { if (activeId === entry.id) stopActiveAudio(); };
        el.play().catch(() => {});
        activeHandle = { stop: () => { el.pause(); } };
    }
}

function fakeSave(overrides = {}) {
    return Object.assign(makeDefaultSave(), {
        metIntro: true,
        affinity: 4,
        instability: 60,
        attempts: 3,
        highestFloor: 3,
        stats: { ...(makeDefaultSave().stats || {}), secretsBroken: 1, giftsGiven: {} }
    }, overrides);
}

function launchScene(dbg, key) {
    stopActiveAudio();
    closeDebugAudioTest();
    const g = dbg.g;
    if (!key) return;

    // Delegate existing debug actions cleanly
    const delegated = new Set([
        "sq_s1", "sq_s2", "sq_pem", "vn_intro", "vn_pas", "vn_shop",
        "dbg_after_z1", "z3_deux_p1", "z3_deux_p2", "z3_deux_death"
    ]);
    if (delegated.has(key)) {
        dbg.runAction(key);
        return;
    }

    dbg.ensureGameVisible?.();
    dbg.closeModal?.();
    const show = (lines, title, opts = {}) => g.ui?.showVN?.(lines, title, null, opts);

    switch (key) {
        case "p2_vault": dbg.ensureRunExists?.(); enterPrologueVault(g); return;
        case "p2_rescue": dbg.ensureRunExists?.(); enterPrologueDescent(g); return;
        case "p2_attempt1":
            g.save.attempts = 1; g.save.attempt1EchoSeen = false;
            g.save.metIntro = false; g.save.refugioPower = 0;
            g.enterRefugio(false, false);
            return;
        case "rest_wakeup": show(getSaphyPowerWakeupDialogue(), "DEBUG // DESPERTAR WEST", { audioOnly: true }); return;
        case "rest_briefing": show(getMonitoringBriefingDialogue({ refugioQuest: {}, unlockedLounge: true }), "DEBUG // MONITOREO", { audioOnly: true }); return;
        case "rest_briefing_vid": show(getMonitoringBriefingDialogue({ refugioQuest: { tvRepaired: true }, unlockedLounge: true }), "DEBUG // SOLO VIDEO"); return;
        case "rest_briefing_mic": show(getMonitoringBriefingDialogue({ refugioQuest: { micInstalled: true }, unlockedLounge: true }), "DEBUG // SOLO MICRÓFONO", { audioOnly: true }); return;
        case "rest_briefing_lounge": show(getMonitoringBriefingDialogue({ refugioQuest: {}, unlockedLounge: false }), "DEBUG // COMPUERTA SUR", { audioOnly: true }); return;
        case "rest_cable": show(getCableInstalledDialogue(fakeSave({ refugioQuest: { tvRepaired: true } })), "DEBUG // CABLE"); return;
        case "rest_tv": show(getTvRepairedDialogue(fakeSave({ refugioQuest: { micInstalled: true } })), "DEBUG // PANEL LED"); return;
        case "rest_tv_nomic": show(getTvRepairedDialogue(fakeSave({ refugioQuest: { micInstalled: false } })), "DEBUG // PANEL LED (SIN MIC)"); return;
        case "rest_mic": show(getMicInstalledDialogue(fakeSave({ refugioQuest: { tvRepaired: true } })), "DEBUG // MICRÓFONO"); return;
        case "rest_locator": show(getLocatorGrantedDialogue(), "DEBUG // LOCALIZADOR"); return;
        case "ch1_return": show(STORY_CHAPTERS[0].lines({ save: fakeSave({ storyChapter: 0 }) }), "CAPÍTULO 01"); return;
        case "ch2_theater": show(STORY_CHAPTERS[1].lines({ save: fakeSave({ storyChapter: 1, highestFloor: 2 }) }), "CAPÍTULO 02"); return;
        case "ch3_reality": show(STORY_CHAPTERS[2].lines({ save: fakeSave({ storyChapter: 2, highestFloor: 3 }) }), "CAPÍTULO 03"); return;
        case "ch1_boss_door": show(getCorridorDialogue(1, 5, null, true, fakeSave()), "ANTESALA // JEFE 1-5", { inPerson: true }); return;
        case "ch2_boss_door": show(getCorridorDialogue(2, 5, null, true, fakeSave()), "ANTESALA // JEFE ZONA 2", { inPerson: true }); return;
        case "ch3_boss_door_cold": show(getCorridorDialogue(3, 5, null, true, fakeSave({ affinity: 0 })), "ANTESALA // JEFE Z3 (FRÍA)", { inPerson: true }); return;
        case "ch3_boss_door_warm": show(getCorridorDialogue(3, 5, null, true, fakeSave({ affinity: 4 })), "ANTESALA // JEFE Z3 (CÁLIDA)", { inPerson: true }); return;
        case "after_z1_talk": show(getChessAftermathSaphyDialogue(fakeSave(), false), "EPÍLOGO Z1 // CHARLA", { inPerson: true }); return;
        case "after_z2_intro": show(getTheaterAftermathIntroLines(true), "EPÍLOGO Z2 // CAMERINO", { inPerson: true }); return;
        case "after_z2_talk": show(getTheaterAftermathSaphyDialogue(fakeSave(), false), "EPÍLOGO Z2 // CHARLA", { inPerson: true }); return;
        case "after_z3_intro": show(getDeuxAftermathIntroLines(), "EPÍLOGO Z3 // CIELO ABIERTO", { inPerson: true }); return;
        case "after_z3_talk": show(getDeuxAftermathSaphyDialogue(fakeSave(), false), "EPÍLOGO Z3 // CHARLA", { inPerson: true }); return;
        case "after_meme": show(getAphylMemeEndingDialogue(), "FINAL MEME // :v"); return;
        case "inv_cold": show(getFirstInvernaderoDialogue({ affinity: 0 }), "INVERNADERO // FRÍA"); return;
        case "inv_warm": show(getFirstInvernaderoDialogue({ affinity: 3 }), "INVERNADERO // CÁLIDA"); return;
        case "msg_seals_1":
        case "msg_flower_secret":
        case "msg_aff2_thaw":
        case "msg_aff3_rain":
        case "msg_aff4_flowers": {
            const evId = key === "msg_seals_1" ? "msg_seals_stage_1"
                : key === "msg_aff2_thaw" ? "msg_affinity_2_thaw"
                : key === "msg_aff3_rain" ? "msg_affinity_3_rain"
                : key === "msg_aff4_flowers" ? "msg_affinity_4_flowers_pain"
                : "msg_flower_secret";
            const ev = AFFINITY_MESSAGE_EVENTS.find((e) => e.id === evId);
            if (ev) {
                const lines = typeof ev.lines === "function" ? ev.lines({ save: fakeSave() }) : ev.lines;
                show(lines, ev.meta || evId);
            }
            return;
        }
        case "gift_lentes":
        case "gift_reloj":
        case "gift_cinta":
        case "gift_flor": {
            const gid = key === "gift_lentes" ? "lentes_lab"
                : key === "gift_reloj" ? "reloj_roto"
                : key === "gift_cinta" ? "cinta_blanca"
                : "flor_cristal";
            const scene = getGiftReactionScene(gid, GIFT_CATALOG[gid], { stats: { giftsGiven: {} } });
            show(scene.lines, scene.meta);
            return;
        }
        case "ev_secret_wall":
        case "ev_title_egg":
        case "ev_cam_egg":
        case "ev_lamps_cold":
        case "ev_lamps_warm":
        case "ev_synergy_cold":
        case "ev_synergy_warm":
        case "ev_synergy_close":
        case "ev_rare_flower_cold":
        case "ev_rare_flower_warm":
        case "ev_rare_flower_close":
        case "ev_pact_cold":
        case "ev_pact_warm":
        case "ev_pact_close":
        case "ev_breach_cold":
        case "ev_breach_warm":
        case "ev_breach_close": {
            const evMap = {
                ev_secret_wall: ["react_secret_wall_breach", 1],
                ev_title_egg: ["react_title_easter_egg", 1],
                ev_cam_egg: ["react_camera_easter_egg", 1],
                ev_lamps_cold: ["react_lamps_broken", 0],
                ev_lamps_warm: ["react_lamps_broken", 3],
                ev_synergy_cold: ["react_first_synergy_build", 0],
                ev_synergy_warm: ["react_first_synergy_build", 2],
                ev_synergy_close: ["react_first_synergy_build", 4],
                ev_rare_flower_cold: ["react_rare_flower_harvest", 0],
                ev_rare_flower_warm: ["react_rare_flower_harvest", 2],
                ev_rare_flower_close: ["react_rare_flower_harvest", 4],
                ev_pact_cold: ["react_descent_pact_active", 0],
                ev_pact_warm: ["react_descent_pact_active", 2],
                ev_pact_close: ["react_descent_pact_active", 4],
                ev_breach_cold: ["react_breach_mastery", 0],
                ev_breach_warm: ["react_breach_mastery", 2],
                ev_breach_close: ["react_breach_mastery", 4]
            };
            const [evId, aff] = evMap[key];
            const ev = WORLD_REACTION_EVENTS.find((e) => e.id === evId);
            if (ev) {
                const sv = fakeSave({
                    affinity: aff,
                    clears: 1,
                    activePacts: ["pact_armor"],
                    stats: { ...(fakeSave().stats || {}), lampsBroken: 8, synergiesForged: 1, rareHarvests: 1, minigamesCleared: 1 }
                });
                const lines = typeof ev.lines === "function" ? ev.lines({ save: sv }) : ev.lines;
                show(lines, ev.meta || evId);
            }
            return;
        }
        case "deux_intro_vn": show(getDeuxIntroLines({ save: fakeSave() }), "PLAZA 04:17 // DEUX"); return;
        case "deux_coronation_vn": show(getDeuxCoronationLines(), "CORONACIÓN // REENCUENTRO 02"); return;
        case "deux_space_vn": show(getDeuxSpaceAscentLines(), "ASCENSO ORBITAL // 04:17"); return;
        case "deux_death_vn": show(getDeuxDeathTime3Lines(), "ÓRBITA PROFUNDA // MK-02"); return;
        case "ending_normal_vn": show(getNormalEndingResetDialogue(), "FINAL NORMAL // EL MISMO MAÑANA"); return;
        case "antenna_61_vn": show(getAntennaIntroDialogue(fakeSave({ stats: { ...(fakeSave().stats || {}), deuxRelicSeen: true } })), "LA ANTENA // 6.1"); return;
        case "antenna_61_notready_vn": show(getAntennaIntroDialogue(makeDefaultSave()), "LA ANTENA // SIN PISTAS"); return;
        case "aphyn_obey_vn": show(getAntennaObeyDialogue(), "RUTA NORMAL // EL ÚLTIMO TURNO", { inPerson: true }); return;
        case "aphyn_defeat_vn": show(getAphynNormalDefeatLines(), "NÚCLEO // DESCONEXIÓN", { inPerson: true }); return;
        case "saphy_betrayal_vn": show(getSaphyBetrayalDialogue(), "SELLOS ACTIVADOS // 04:17", { inPerson: true }); return;
        case "aphyn_p1_vn": show([SAPHY_FINALE_PHASE_LINES.p1], "LA ANTENA // EL REFUGIO INVERTIDO", { inPerson: true }); return;
        case "finale_p2_vn": show([SAPHY_FINALE_PHASE_LINES.p2], "LA ANTENA // LA VOZ ROTA", { inPerson: true }); return;
        case "finale_p3_vn": show([SAPHY_FINALE_PHASE_LINES.p3], "LA ANTENA // SIN SELLOS", { inPerson: true }); return;
        case "finale_63_vn": show(getReconciliationDialogue(fakeSave({ stats: { ...(fakeSave().stats || {}), deuxRelicSeen: true, giftsGiven: { lentes_lab: true, reloj_roto: true } } })), "CÚPULA EN SILENCIO // 6.3", { inPerson: true }); return;
        case "finale_63_a_vn": show(getReconciliationDialogue(makeDefaultSave()), "CÚPULA EN SILENCIO // SOLO A", { inPerson: true }); return;
        case "ending_a_vn": show(getEndingADialogue(), "FINAL A // EL ÚLTIMO DESCANSO"); return;
        case "ending_b_vn": show(getEndingBDialogue(), "FINAL B // REGRESO A CASA", { inPerson: true }); return;
        default:
            enterPrologueEmptyRefugio(g);
    }
}

export function stopDebugAudioTest() {
    stopActiveAudio();
}

export function closeDebugAudioTest() {
    stopActiveAudio();
    if (modalEl) {
        modalEl.remove();
        modalEl = null;
    }
}

export function mountDebugAudioTest(container, dbg) {
    stopActiveAudio();
    if (!container) return;
    let charFilter = "ALL";
    let chapFilter = "ALL";
    let query = "";

    container.innerHTML = `
        <div class="aud-inline">
            <div class="aud-toolbar">
                <div class="aud-chars">
                    <button type="button" class="dbg-btn on" data-char="ALL">TODOS (${VOICE_TEST_ENTRIES.length})</button>
                    <button type="button" class="dbg-btn" data-char="SAPHYNIEL">SAPHYNIEL (${VOICE_TEST_ENTRIES.filter((e) => e.character === "SAPHYNIEL").length})</button>
                    <button type="button" class="dbg-btn" data-char="DEUX">DEUX (${VOICE_TEST_ENTRIES.filter((e) => e.character === "DEUX").length})</button>
                    <button type="button" class="dbg-btn" data-char="APHYN">APHYN (${VOICE_TEST_ENTRIES.filter((e) => e.character === "APHYN").length})</button>
                    <button type="button" class="dbg-btn" data-char="M3R">M3R (${VOICE_TEST_ENTRIES.filter((e) => e.character === "M3R").length})</button>
                </div>
                <select class="aud-select" data-role="chap">
                    <option value="ALL">TODOS LOS CAPÍTULOS</option>
                    ${VOICE_TEST_CHAPTERS.map((c) => `<option value="${c.id}">${c.title}</option>`).join("")}
                </select>
                <input class="aud-search" data-role="search" type="search" placeholder="Buscar escena, texto o .mp3..." />
                <button type="button" class="dbg-btn danger" data-role="stop">■ DETENER</button>
            </div>
            <div class="aud-list" data-role="list"></div>
        </div>
    `;
    modalEl = container;

    const listEl = container.querySelector('[data-role="list"]');
    const render = () => {
        const q = query.trim().toLowerCase();
        const filtered = VOICE_TEST_ENTRIES.filter((e) => {
            if (charFilter !== "ALL" && e.character !== charFilter) return false;
            if (chapFilter !== "ALL" && e.chapter !== chapFilter) return false;
            if (q && !(`${e.title} ${e.text} ${e.requirement} ${e.src} ${e.profile}`.toLowerCase().includes(q))) return false;
            return true;
        });

        if (!filtered.length) {
            listEl.innerHTML = `<div class="aud-empty">No hay audios que coincidan con el filtro actual.</div>`;
            return;
        }

        const sections = [];
        for (const ch of VOICE_TEST_CHAPTERS) {
            const items = filtered.filter((e) => e.chapter === ch.id);
            if (!items.length) continue;
            sections.push(`
                <div class="aud-chap">
                    <div class="aud-chap-head">
                        <span>${ch.title}</span>
                        <span class="aud-chap-sub">${ch.sub} · ${items.length}</span>
                    </div>
                    <div class="aud-grid">
                        ${items.map((e) => `
                            <div class="aud-card ${e.character === "DEUX" ? "is-deux" : (e.character === "APHYN" ? "is-aphyn" : (e.character === "M3R" ? "is-m3r" : "is-saphy"))} ${activeId === e.id ? "is-playing" : ""}" data-id="${e.id}">
                                <div class="aud-card-top">
                                    <span class="aud-badge">${e.character}</span>
                                    <span class="aud-prof">${e.profile}</span>
                                    <span class="aud-dur">${e.durSec.toFixed(2)}s</span>
                                </div>
                                <div class="aud-card-title">${e.title}</div>
                                <div class="aud-req"><strong>Requisito:</strong> ${e.requirement}</div>
                                <div class="aud-text">${e.text}</div>
                                <div class="aud-file">${e.src}</div>
                                <div class="aud-prog"><div class="aud-prog-fill"></div></div>
                                <div class="aud-card-acts">
                                    <button type="button" class="dbg-btn aud-play-btn">${activeId === e.id ? "■ PARAR" : "▶ PROBAR"}</button>
                                    <button type="button" class="dbg-btn aud-scene-btn">ESCENA</button>
                                </div>
                            </div>
                        `).join("")}
                    </div>
                </div>
            `);
        }
        listEl.innerHTML = sections.join("");

        listEl.querySelectorAll(".aud-card").forEach((cardEl) => {
            const id = cardEl.getAttribute("data-id");
            const entry = VOICE_TEST_ENTRIES.find((x) => x.id === id);
            if (!entry) return;
            cardEl.querySelector(".aud-play-btn")?.addEventListener("click", (ev) => {
                ev.stopPropagation();
                playEntryAudio(dbg, entry, cardEl);
            });
            cardEl.querySelector(".aud-scene-btn")?.addEventListener("click", (ev) => {
                ev.stopPropagation();
                launchScene(dbg, entry.sceneKey);
            });
        });
    };

    container.querySelectorAll("[data-char]").forEach((btn) => {
        btn.addEventListener("click", (ev) => {
            ev.stopPropagation();
            charFilter = btn.getAttribute("data-char");
            container.querySelectorAll("[data-char]").forEach((b) => b.classList.toggle("on", b === btn));
            render();
        });
    });
    container.querySelector('[data-role="chap"]')?.addEventListener("change", (ev) => {
        chapFilter = ev.target.value;
        render();
    });
    container.querySelector('[data-role="search"]')?.addEventListener("input", (ev) => {
        query = ev.target.value;
        render();
    });
    container.querySelector('[data-role="stop"]')?.addEventListener("click", (ev) => {
        ev.stopPropagation();
        stopActiveAudio();
    });
    render();
}

export function openDebugAudioTest(dbg) {
    closeDebugAudioTest();
    const root = document.createElement("div");
    root.id = "dbg-audio-modal";
    root.className = "aud-modal";
    root.innerHTML = `
        <div class="aud-shell" role="dialog" aria-label="Test de Audios">
            <div class="aud-head">
                <div>
                    <div class="aud-kicker">DEBUG // REPRODUCTOR DE VOCES</div>
                    <div class="aud-title">TEST DE AUDIOS · ${VOICE_TEST_ENTRIES.length} CLIPS</div>
                </div>
                <div class="aud-head-acts">
                    <button type="button" class="dbg-btn danger" id="aud-close">✕ CERRAR</button>
                </div>
            </div>
            <div id="aud-standalone-host" style="flex:1;display:flex;flex-direction:column;overflow:hidden;"></div>
        </div>
    `;
    document.body.appendChild(root);
    modalEl = root;
    mountDebugAudioTest(root.querySelector("#aud-standalone-host"), dbg);
    root.querySelector("#aud-close")?.addEventListener("click", (ev) => {
        ev.stopPropagation();
        closeDebugAudioTest();
    });
    root.addEventListener("click", (ev) => {
        if (ev.target === root) closeDebugAudioTest();
    });
}
