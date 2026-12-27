// APHYN LIES — Developer Debug Mode (js/core/debug.js)
// Secret Activation (works EVERYWHERE): ↑ ↑ ↓ ↓ ← → ← → Fire(LMB) Skill(RMB)
// Toggle Menu once unlocked: Key [T]

import { persistSave, addInstability } from "./save.js";
import { GIFT_IDS, SKILLS_REGISTRY, createBaseRunStats } from "../data/catalog.js";
import { getIntroDialogue } from "../dialogue/prologue.js";
import { startPlayablePrologue, enterPrologueDescent, beginPrologueCrushProtocol, enterPrologueEmptyRefugio } from "../gameplay/prologue-mode.js";
import { getFirstInvernaderoDialogue } from "../dialogue/refugio.js";
import { getFirstPasilloDialogue } from "../dialogue/corridors.js";
import { getFirstShopMeetingLines } from "../dialogue/shop.js";
import { getSecretRevealDialogue, getSecretFinaleChoiceDialogue } from "../dialogue/endings.js";
import { startMinigameRoom } from "../gameplay/minigame.js";
import { openBoonPicker, startSaphyPowerWakeupCinematic } from "../gameplay/hub-zones.js";
import {
    startTheaterZone, goToCamerinoWithCurtain, triggerPrincessPhase2,
    onTheaterRoomCleared, spawnTheaterPrincess, enterTheaterPrincessArena, breakPrincessArm,
    triggerTheaterChoreo, breakAllTheaterObstacles, onPrincessDefeated,
    playBrokenApplauseBurst, playRealApplause
} from "../gameplay/theater-mode.js";
import {
    startRealityZone, goToRealityIntermission, unlockAllRealityPillars, onRealityRoomCleared
} from "../gameplay/reality-mode.js";
import { startDeuxBoss, startDeuxDefeat } from "../gameplay/deux-boss.js";
import { enterBestiaryRoom, rebuildBestiaryRoom, unlockAllBestiaryEntries, resetBestiaryEntries } from "../gameplay/bestiary-room.js";
import { enterChessAftermath, enterTheaterAftermath, enterDeuxAftermath, triggerAphylMemeEnding } from "../gameplay/boss-aftermath.js";
import { resetStartupPrompts, launchStartupBriefingVN } from "../ui/boot-sequence.js";

const KONAMI_SEQ = ["U", "U", "D", "D", "L", "R", "L", "R", "FIRE", "SKILL"];
const DEBUG_UNLOCKED_KEY = "aphyn_lies_debug_unlocked_v1";

export class DebugController {
    constructor(game) {
        this.g = game;
        this.unlocked = false;
        try { this.unlocked = localStorage.getItem(DEBUG_UNLOCKED_KEY) === "1"; } catch {}
        this.selectedFloor = 1;
        this.seqBuf = [];
        this.lastInputAt = 0;

        this.flags = {
            godMode: false,
            instantCd: false,
            fullBright: false,
            oneHitKill: false,
            showHitboxes: false
        };

        this.modal = document.getElementById("debug-modal");
        this.body = document.getElementById("debug-body");
        this.statusEl = document.getElementById("debug-live-status");
        this.badgeEl = document.getElementById("debug-badge");
        if (this.unlocked) this.badgeEl?.classList.remove("hidden");

        this.bindKonamiListeners();
        this.bindModalControls();
    }

    isOpen() {
        return Boolean(this.modal && !this.modal.classList.contains("hidden"));
    }

    pushKonamiToken(token) {
        const now = performance.now();
        if (now - this.lastInputAt > 4500) this.seqBuf = [];
        this.lastInputAt = now;
        this.seqBuf.push(token);
        if (this.seqBuf.length > KONAMI_SEQ.length) this.seqBuf.shift();

        if (this.seqBuf.length === KONAMI_SEQ.length && KONAMI_SEQ.every((t, i) => this.seqBuf[i] === t)) {
            this.seqBuf = [];
            this.unlock();
        }
    }

    bindKonamiListeners() {
        window.addEventListener("keydown", (e) => {
            if (this.unlocked && e.code === "KeyT" && !e.repeat) {
                e.preventDefault();
                this.toggleModal();
                return;
            }
            if (this.isOpen() && e.code === "Escape") {
                e.preventDefault();
                this.closeModal();
                return;
            }
            if (e.repeat) return;

            if (e.code === "ArrowUp" || e.code === "KeyW") this.pushKonamiToken("U");
            else if (e.code === "ArrowDown" || e.code === "KeyS") this.pushKonamiToken("D");
            else if (e.code === "ArrowLeft" || e.code === "KeyA") this.pushKonamiToken("L");
            else if (e.code === "ArrowRight" || e.code === "KeyD") this.pushKonamiToken("R");
            else if (e.code === "Space" || e.code === "KeyZ" || e.code === "KeyJ") this.pushKonamiToken("FIRE");
            else if (e.code === "ShiftLeft" || e.code === "ShiftRight" || e.code === "KeyX" || e.code === "KeyK") this.pushKonamiToken("SKILL");
        }, true);

        // Capture mouse clicks globally (works on Title, Refugio, Combat, Modals, everywhere!)
        window.addEventListener("mousedown", (e) => {
            if (e.button === 0) this.pushKonamiToken("FIRE");
            else if (e.button === 2) this.pushKonamiToken("SKILL");
        }, true);
    }

    bindModalControls() {
        document.getElementById("debug-close-btn")?.addEventListener("click", () => this.closeModal());
        this.modal?.addEventListener("pointerdown", (e) => {
            if (e.button === 2 || e.target === this.modal) {
                e.stopPropagation();
                this.closeModal();
            }
        });
        this.badgeEl?.addEventListener("click", (e) => {
            e.stopPropagation();
            if (this.unlocked) this.toggleModal();
        });
    }

    unlock() {
        this.unlocked = true;
        try { localStorage.setItem(DEBUG_UNLOCKED_KEY, "1"); } catch {}
        this.badgeEl?.classList.remove("hidden");
        this.g.audio.unlock();
        this.g.audio.playSfx("seal");
        this.g.ui.toast("MODO DEBUG ACTIVADO Y GUARDADO // PULSA [T] PARA ABRIR");
    }

    disable() {
        this.unlocked = false;
        try { localStorage.removeItem(DEBUG_UNLOCKED_KEY); } catch {}
        this.flags = { godMode: false, instantCd: false, fullBright: false, oneHitKill: false, showHitboxes: false };
        this.badgeEl?.classList.add("hidden");
        this.closeModal();
        this.g.ui.toast("Modo Debug desactivado");
    }

    toggleModal() {
        if (this.isOpen()) this.closeModal();
        else this.openModal();
    }

    openModal() {
        if (!this.modal) return;
        this.g.isFiringPrimary = false;
        this.renderMenu();
        this.modal.classList.remove("hidden");
        this.modal.setAttribute("aria-hidden", "false");
        this.g.audio.beep(720, 0.045, "triangle", 0.03);
    }

    closeModal() {
        if (!this.modal) return;
        this.modal.classList.add("hidden");
        this.modal.setAttribute("aria-hidden", "true");
    }

    ensureGameVisible() {
        document.getElementById("splash-intro")?.classList.add("hidden");
        document.getElementById("press-start-screen")?.classList.add("hidden");
        document.getElementById("title-screen")?.classList.add("hidden");
        document.getElementById("result-screen")?.classList.add("hidden");
        document.getElementById("fullscreen-modal")?.classList.add("hidden");
        document.getElementById("hud-layer")?.classList.remove("hidden");
        this.g.ui.closeVN();
        this.g.ui.closePanel();
        document.getElementById("upgrades-modal")?.classList.add("hidden");
        this.g.closeBuildCodex?.();
        this.g.closePauseMenu?.();
        this.g.closeChangelogModal?.();
        this.g.closeSettingsModal();
        this.g.closeConfirmModal();
        this.g.stopSquadPrologue?.();
    }

    ensureRunExists() {
        const g = this.g;
        if (!g.run) {
            g.run = createBaseRunStats(g.save, {
                minHearts: 3,
                baseMoveSpeed: 320,
                startGold: 100
            });
        }
    }

    jumpToRoom(floor, room, isBoss = false) {
        this.ensureGameVisible();
        this.ensureRunExists();
        this.closeModal();
        this.g.loadRoom(floor, room, isBoss);
        this.g.applyTouchVisibility();
        this.g.syncCrtVisibility();
    }

    jumpToMinigame(floor) {
        this.ensureGameVisible();
        this.ensureRunExists();
        this.closeModal();
        this.g.mode = "COMBAT";
        this.g.pasilloState = null;
        this.g.ship.dead = false;
        this.g.deathSeq = null;
        this.g.clearRoomObjects();
        startMinigameRoom(this.g, floor, 2);
        this.g.applyTouchVisibility();
        this.g.syncCrtVisibility();
    }

    jumpToPasillo(rewardType, isBoss = false) {
        this.ensureGameVisible();
        this.ensureRunExists();
        this.closeModal();
        this.g.enterPasillo({
            nextFloor: this.selectedFloor,
            nextRoom: isBoss ? 6 : 2,
            isBoss,
            reward: rewardType
        }, false);
        this.g.applyTouchVisibility();
        this.g.syncCrtVisibility();
    }

    renderMenu() {
        if (!this.body) return;
        const g = this.g;
        const f = this.flags;
        const audio = g.audio;
        const stems = audio?.stemTargets || { a: 0, b: 0, c: 0 };

        if (this.statusEl) {
            const hpTxt = g.run ? `${g.run.hp}/${g.run.maxHp}` : "—";
            const sec = g.mode === "COMBAT" ? `${g.roomState.floor}-${g.roomState.isBossRoom ? "JEFE" : g.roomState.room}` : g.mode;
            this.statusEl.textContent = `MODO: ${sec} | HP: ${hpTxt} | CAP: ${g.save.storyChapter || 0} | AFIN: ${g.save.affinity || 0} | INEST: ${g.save.instability || 0}% | BGM: ${audio.currentKey || "—"} (A:${stems.a.toFixed(1)} B:${stems.b.toFixed(1)} C:${stems.c.toFixed(1)})`;
        }

        this.body.innerHTML = `
            <div class="dbg-sec">
                <div class="dbg-sec-title">1. TOGGLES EN VIVO</div>
                <div class="dbg-grid">
                    <button class="dbg-btn ${f.godMode ? "on" : ""}" data-act="toggle_god">GOD MODE: ${f.godMode ? "ON" : "OFF"}</button>
                    <button class="dbg-btn ${f.instantCd ? "on" : ""}" data-act="toggle_cd">RECARGA INSTANTÁNEA: ${f.instantCd ? "ON" : "OFF"}</button>
                    <button class="dbg-btn ${f.fullBright ? "on" : ""}" data-act="toggle_light">ILUMINAR SALAS: ${f.fullBright ? "ON" : "OFF"}</button>
                    <button class="dbg-btn ${f.oneHitKill ? "on" : ""}" data-act="toggle_ohk">ONE-HIT KILL: ${f.oneHitKill ? "ON" : "OFF"}</button>
                    <button class="dbg-btn ${f.showHitboxes ? "on" : ""}" data-act="toggle_hb">VER HITBOXES: ${f.showHitboxes ? "ON" : "OFF"}</button>
                    <button class="dbg-btn" data-act="swap_skill">HABILIDAD: ${(g.getEquippedSkill() || "NINGUNA").toUpperCase()}</button>
                </div>
            </div>

            <div class="dbg-sec">
                <div class="dbg-sec-title">2. TELETRANSPORTE — ZONAS, TEATRO Y LA REALIDAD</div>
                <div class="dbg-row">
                    <button class="dbg-btn ${this.selectedFloor === 1 ? "on" : ""}" data-act="sel_f1">ZONA 1</button>
                    <button class="dbg-btn ${this.selectedFloor === 3 ? "on" : ""}" data-act="sel_f3">ZONA 3</button>
                    <button class="dbg-btn" data-act="tp_prologue">PRÓLOGO</button>
                    <button class="dbg-btn" data-act="dbg_pr_vault">00-B ECO</button>
                    <button class="dbg-btn" data-act="dbg_pr_rescue">1-1 RESCATE</button>
                    <button class="dbg-btn" data-act="dbg_pr_refugio">REFUGIO CÁMARAS</button>
                    <button class="dbg-btn" data-act="dbg_att1_echo">1ª MUERTE (ECO)</button>
                    <button class="dbg-btn" data-act="tp_refugio">REFUGIO</button>
                    <button class="dbg-btn" data-act="tp_bestiary">BESTIARIO</button>
                    <button class="dbg-btn" data-act="bestiary_unlock_all">BESTIARIO: TODO</button>
                    <button class="dbg-btn" data-act="bestiary_reset">BESTIARIO: 0</button>
                    <button class="dbg-btn" data-act="tp_menu">MENÚ</button>
                </div>
                <div class="dbg-grid" style="margin-top:6px;">
                    <button class="dbg-btn" data-act="tp_r1">Z${this.selectedFloor} · NIVEL 1</button>
                    <button class="dbg-btn" data-act="tp_r2">Z${this.selectedFloor} · NIVEL 2</button>
                    <button class="dbg-btn" data-act="tp_r3">Z${this.selectedFloor} · NIVEL 3</button>
                    <button class="dbg-btn" data-act="tp_r4">Z${this.selectedFloor} · NIVEL 4</button>
                    <button class="dbg-btn" data-act="tp_r5">Z${this.selectedFloor} · NIVEL 5</button>
                    <button class="dbg-btn danger" data-act="tp_boss">JEFE ZONA ${this.selectedFloor}</button>
                    <button class="dbg-btn" data-act="tp_hab_mb">HAB. MINIJEFE</button>
                    <button class="dbg-btn" data-act="tp_hab_stairs">HAB. ESCALERAS</button>
                    <button class="dbg-btn" data-act="tp_hab_shop">HAB. TIENDA M3R</button>
                    <button class="dbg-btn" data-act="tp_hab_saphy">HAB. SAPHYNIEL</button>
                    <button class="dbg-btn" data-act="tp_hab_gh">INVERNADERO SUBT.</button>
                    <button class="dbg-btn" data-act="tp_hab_mono">ARENA MONOLITO</button>
                    <button class="dbg-btn" data-act="tp_hab_rest">HAB. DESCANSO</button>
                    <button class="dbg-btn" data-act="tp_hab_srv">SALA SERVIDORES</button>
                    <button class="dbg-btn" data-act="tp_hab_chest">HAB. COFRE</button>
                </div>
                <div class="dbg-sec-title" style="margin-top:10px; opacity:0.85;">ZONA 2 — EL GRAN TEATRO</div>
                <div class="dbg-grid">
                    <button class="dbg-btn" data-act="z2_act1">ACTO I (INVITACIONES)</button>
                    <button class="dbg-btn" data-act="z2_cam1">CAMERINO I (2420)</button>
                    <button class="dbg-btn" data-act="z2_act2">ACTO II (APLAUSOS)</button>
                    <button class="dbg-btn" data-act="z2_cam2">CAMERINO II (EXTRAS)</button>
                    <button class="dbg-btn" data-act="z2_act3">ACTO III (ESTRENO)</button>
                    <button class="dbg-btn" data-act="z2_cam3">CAMERINO III (PRE-JEFA)</button>
                    <button class="dbg-btn" data-act="z2_boss_now">PRINCESA (INTRO)</button>
                    <button class="dbg-btn" data-act="z2_break_l">ROMPER BRAZO IZQ</button>
                    <button class="dbg-btn" data-act="z2_break_r">ROMPER BRAZO DER</button>
                    <button class="dbg-btn" data-act="z2_p2">PRINCESA FASE 2</button>
                    <button class="dbg-btn" data-act="z2_curtain_call">TELÓN FINAL (2 APLAUSOS)</button>
                    <button class="dbg-btn" data-act="z2_choreo_waltz">COREO: VALS</button>
                    <button class="dbg-btn" data-act="z2_choreo_chorus">COREO: CORO</button>
                    <button class="dbg-btn" data-act="z2_choreo_mirror">COREO: ESPEJO</button>
                    <button class="dbg-btn" data-act="z2_break_obs">ROMPER OBSTÁCULOS</button>
                    <button class="dbg-btn" data-act="z2_clear_wave">SALTAR OLEADA / ACTO</button>
                    <button class="dbg-btn" data-act="z2_toggle_cleared">TOGGLE TEATRO COMPLETADO</button>
                    <button class="dbg-btn" data-act="z2_test_applause">AUDIO: APLAUSO ROTO/REAL</button>
                    <button class="dbg-btn" data-act="z2_give_emp">+CONDENSADOR EMP</button>
                </div>
                <div class="dbg-sec-title" style="margin-top:10px; opacity:0.85;">ZONA 3 — LA REALIDAD (PRUEBA MAPA)</div>
                <div class="dbg-grid">
                    <button class="dbg-btn" data-act="z3_p1">PARTE I (FLORES)</button>
                    <button class="dbg-btn" data-act="z3_int1">INTERMEDIO I</button>
                    <button class="dbg-btn" data-act="z3_p2">PARTE II (LUNA)</button>
                    <button class="dbg-btn" data-act="z3_int2">INTERMEDIO II</button>
                    <button class="dbg-btn" data-act="z3_p3">PARTE III (CIUDAD)</button>
                    <button class="dbg-btn" data-act="z3_int3">INTERMEDIO III (SAPHY)</button>
                    <button class="dbg-btn" data-act="z3_clear_pillar">LIMPIAR PILAR ACTIVO</button>
                    <button class="dbg-btn" data-act="z3_unlock_all">DESBLOQUEAR PILARES</button>
                    <button class="dbg-btn" data-act="z3_deux_p1">JEFE: DEUX (F1)</button>
                    <button class="dbg-btn" data-act="z3_deux_p2">JEFE: DEUX DEI (F2)</button>
                    <button class="dbg-btn danger" data-act="z3_deux_death">MUERTE CINEMÁTICA DEUX</button>
                </div>
                <div class="dbg-sec-title" style="margin-top:10px; opacity:0.85;">PRÓLOGO ESCUADRÓN 04:17</div>
                <div class="dbg-grid">
                    <button class="dbg-btn" data-act="sq_s1">PRÓLOGO: SECTOR 1</button>
                    <button class="dbg-btn" data-act="sq_s2">PRÓLOGO: SECTOR 2</button>
                    <button class="dbg-btn danger" data-act="sq_pem">PRÓLOGO: PEM 04:17</button>
                    <button class="dbg-btn" data-act="sq_orbit">PRÓLOGO: LUNA PEM → CIELO</button>
                    <button class="dbg-btn" data-act="sq_sky">PRÓLOGO: ESPACIO / TÍTULO</button>
                </div>
                <div class="dbg-sec-title" style="margin-top:10px; opacity:0.85;">EPÍLOGOS POST-JEFE Y TRANSICIONES</div>
                <div class="dbg-grid">
                    <button class="dbg-btn" data-act="dbg_after_z1">POST-JEFE Z1 (PEÓN → Z2)</button>
                    <button class="dbg-btn" data-act="dbg_after_z2">POST-JEFE Z2 (PRINCESA → Z3)</button>
                    <button class="dbg-btn" data-act="dbg_after_z3">POST-JEFE Z3 (DEUX → CIELO)</button>
                    <button class="dbg-btn danger" data-act="dbg_aphyl_meme">FINAL MEME APHYN (:v)</button>
                </div>
            </div>

            <div class="dbg-sec">
                <div class="dbg-sec-title">3. ACCIONES DE COMBATE Y VIDA</div>
                <div class="dbg-grid">
                    <button class="dbg-btn" data-act="clear_room">LIMPIAR SALA YA</button>
                    <button class="dbg-btn" data-act="open_boon">ELEGIR BENDICIÓN</button>
                    <button class="dbg-btn" data-act="set_low_hp">FORZAR POCA VIDA (10 ♥)</button>
                    <button class="dbg-btn" data-act="heal_full">CURAR + MAX HP (+60)</button>
                    <button class="dbg-btn" data-act="breach_secret">ABRIR MURO SECRETO</button>
                    <button class="dbg-btn danger" data-act="test_death">PROBAR MUERTE CINEMÁTICA</button>
                </div>
            </div>

            <div class="dbg-sec">
                <div class="dbg-sec-title">4. RECURSOS, PROGRESO Y DESBLOQUEOS</div>
                <div class="dbg-grid">
                    <button class="dbg-btn" data-act="add_gold">+500 ORO</button>
                    <button class="dbg-btn" data-act="add_flowers">+25 FLORES</button>
                    <button class="dbg-btn" data-act="add_tokens">+25 FICHAS DE MEJORA</button>
                    <button class="dbg-btn" data-act="add_seeds">+10 SEMILLAS</button>
                    <button class="dbg-btn" data-act="add_gifts">+3 OBSEQUIOS</button>
                    <button class="dbg-btn" data-act="add_aff">+5 AFINIDAD</button>
                    <button class="dbg-btn" data-act="add_inst">+20 INESTABILIDAD</button>
                    <button class="dbg-btn" data-act="give_glasses">+LENTES LAB</button>
                    <button class="dbg-btn" data-act="unlock_armory">ABRIR PUERTAS + ARMAS + HABILIDADES</button>
                    <button class="dbg-btn" data-act="add_skill_parts">+3 PIEZAS DE HABILIDADES</button>
                    <button class="dbg-btn" data-act="test_saphy_wakeup">DESPERTAR SAPHY (PAN)</button>
                    <button class="dbg-btn" data-act="complete_restoration">COMPLETAR RESTAURACIÓN</button>
                    <button class="dbg-btn" data-act="bloom_garden">MADURAR INVERNADERO</button>
                    <button class="dbg-btn" data-act="unlock_truth">DESBLOQUEAR RUTA SECRETA</button>
                    <button class="dbg-btn" data-act="unlock_pacts">DESBLOQUEAR ALTAR DE PACTOS</button>
                </div>
            </div>

            <div class="dbg-sec">
                <div class="dbg-sec-title">5. ESCENAS VN, FINALES Y LIMPIEZA</div>
                <div class="dbg-grid">
                    <button class="dbg-btn" data-act="vn_intro">VN: PRÓLOGO</button>
                    <button class="dbg-btn" data-act="vn_inv">VN: 1ª INVERNADERO</button>
                    <button class="dbg-btn" data-act="vn_pas">VN: 1ª PASILLO</button>
                    <button class="dbg-btn" data-act="vn_shop">VN: 1ª TIENDA</button>
                    <button class="dbg-btn" data-act="vn_reveal">VN: REVELACIÓN</button>
                    <button class="dbg-btn" data-act="vn_finale">VN: DECISIÓN FINAL</button>
                    <button class="dbg-btn" data-act="end_normal">FINAL NORMAL</button>
                    <button class="dbg-btn" data-act="end_destroy">FINAL SECRETO A</button>
                    <button class="dbg-btn" data-act="end_save">FINAL SECRETO B</button>
                    <button class="dbg-btn" data-act="reset_seen">RESET DIÁLOGOS VISTOS</button>
                    <button class="dbg-btn" data-act="reset_startup">RESET AVISOS INICIO (BETA/HW/FS)</button>
                    <button class="dbg-btn" data-act="test_hw_warn">PROBAR AVISO HW (VN)</button>
                    <button class="dbg-btn danger" data-act="disable_debug">DESACTIVAR MODO DEBUG</button>
                </div>
            </div>
        `;

        this.body.querySelectorAll("[data-act]").forEach((btn) => {
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                this.runAction(btn.getAttribute("data-act"));
            });
        });
    }

    runAction(act) {
        const g = this.g;
        g.audio.beep(640, 0.04, "triangle", 0.03);

        switch (act) {
            // Toggles
            case "toggle_god": this.flags.godMode = !this.flags.godMode; break;
            case "toggle_cd":
                this.flags.instantCd = !this.flags.instantCd;
                if (this.flags.instantCd) { g.ship.offCd = 0; g.ship.defCd = 0; g.ship.skillReadyPct = 1; }
                break;
            case "toggle_light": this.flags.fullBright = !this.flags.fullBright; break;
            case "toggle_ohk": this.flags.oneHitKill = !this.flags.oneHitKill; break;
            case "toggle_hb": this.flags.showHitboxes = !this.flags.showHitboxes; break;
            case "swap_skill": {
                const allIds = Object.keys(SKILLS_REGISTRY);
                if (!Array.isArray(g.save.unlockedSkills) || !g.save.unlockedSkills.length) {
                    g.save.unlockedSkills = ["railgun"];
                }
                const list = g.save.unlockedSkills;
                const cur = g.getEquippedSkill();
                const next = list[(list.indexOf(cur) + 1) % list.length] || allIds[0];
                g.save.equippedSkill = next;
                persistSave(g.save); g.syncHUD(false); g.syncMobileButtons();
                break;
            }

            // Teleportation
            case "sel_f1": this.selectedFloor = 1; break;
            case "sel_f3": this.selectedFloor = 3; break;
            case "tp_prologue": this.ensureGameVisible(); this.closeModal(); g.startPrologue(); g.applyTouchVisibility(); g.syncCrtVisibility(); return;
            case "dbg_pr_vault": this.ensureGameVisible(); this.closeModal(); startPlayablePrologue(g); g.applyTouchVisibility(); g.syncCrtVisibility(); return;
            case "dbg_pr_rescue":
                this.ensureGameVisible(); this.closeModal();
                startPlayablePrologue(g); enterPrologueDescent(g); beginPrologueCrushProtocol(g);
                g.prologue.calmTimer = 1.55; g.applyTouchVisibility(); g.syncCrtVisibility(); return;
            case "dbg_pr_refugio":
                this.ensureGameVisible(); this.closeModal();
                startPlayablePrologue(g); enterPrologueEmptyRefugio(g);
                g.applyTouchVisibility(); g.syncCrtVisibility(); return;
            case "dbg_att1_echo":
                this.ensureGameVisible(); this.closeModal();
                g.save.metIntro = false; g.save.attempt1EchoSeen = false;
                g.save.attempts = 1; g.save.refugioPower = 0;
                g.save.refugioQuest = { cableFound: false, cableInstalled: false, ledParts: 0, tvRepaired: false, micFound: false, micInstalled: false, locatorGiven: false };
                persistSave(g.save); g.enterRefugio(true, false); return;
            case "tp_refugio": this.ensureGameVisible(); this.closeModal(); g.enterRefugio(false); g.applyTouchVisibility(); g.syncCrtVisibility(); return;
            case "tp_inv": this.ensureGameVisible(); this.closeModal(); g.enterInvernadero(); g.applyTouchVisibility(); g.syncCrtVisibility(); return;
            case "tp_menu": this.closeModal(); g.returnToMainMenu(); return;
            case "tp_r1": this.jumpToRoom(this.selectedFloor, 1, false); return;
            case "tp_r2": this.jumpToRoom(this.selectedFloor, 2, false); return;
            case "tp_r3": this.jumpToRoom(this.selectedFloor, 3, false); return;
            case "tp_r4": this.jumpToRoom(this.selectedFloor, 4, false); return;
            case "tp_r5": this.jumpToRoom(this.selectedFloor, 5, false); return;
            case "tp_boss": this.jumpToRoom(this.selectedFloor, 5, true); return;
            case "tp_hab_mb":
            case "tp_hab_stairs":
            case "tp_hab_shop":
            case "tp_hab_saphy":
            case "tp_hab_gh":
            case "tp_hab_mono":
            case "tp_hab_rest":
            case "tp_hab_srv":
            case "tp_hab_chest": {
                const mapType = {
                    tp_hab_mb: "miniboss", tp_hab_stairs: "stairs", tp_hab_shop: "shop",
                    tp_hab_saphy: "saphy_room", tp_hab_gh: "greenhouse", tp_hab_mono: "monolith",
                    tp_hab_rest: "lore_rest", tp_hab_srv: "lore_servers", tp_hab_chest: "treasure"
                };
                const wantType = mapType[act];
                if (wantType === "saphy_room" && g.save.refugioQuest) {
                    g.save.refugioQuest.locatorGiven = true;
                }
                if (g.mode !== "COMBAT" || !g.dungeon) this.jumpToRoom(this.selectedFloor, 1, false);
                let rm = g.dungeon?.rooms.find((r) => r.type === wantType);
                // Because peaceful rooms & monoliths are randomized, reroll level up to 24x if needed to jump straight there!
                for (let tries = 0; !rm && tries < 24; tries++) {
                    g.loadRoom(this.selectedFloor, g.roomState?.room || 1, false);
                    rm = g.dungeon?.rooms.find((r) => r.type === wantType);
                }
                if (rm) {
                    this.closeModal();
                    g.ship.x = rm.cx; g.ship.y = rm.cy + 58;
                    g.cam.x = rm.cx; g.cam.y = rm.cy;
                    rm.visited = true; rm.discovered = true;
                    g.ui.toast(`DEBUG: Teletransportado a ${wantType.toUpperCase()}`);
                } else {
                    g.ui.toast(`DEBUG: No se encontró ${wantType} tras 24 intentos`);
                }
                return;
            }

            // Combat Actions
            case "clear_room":
                if (g.mode === "COMBAT") {
                    g.enemies = []; g.pendingSpawns = [];
                    g.roomState.wave = g.roomState.maxWaves;
                    if (!g.roomState.cleared) g.onRoomCleared();
                    g.ui.toast("DEBUG: Sala limpiada");
                } else g.ui.toast("Solo funciona dentro de una sala de combate");
                this.closeModal();
                return;
            case "open_boon":
                this.ensureRunExists();
                this.closeModal();
                openBoonPicker(g);
                return;
            case "set_low_hp":
                this.ensureRunExists();
                if (g.run.maxHp < 40) g.run.maxHp = 40;
                g.run.hp = 10; g.run.tookDamage = true;
                g.hpAlertTimer = 3.0;
                g.syncHUD(false);
                g.ui.toast("DEBUG: 10 de vida (música frenética activa en combate)");
                break;
            case "heal_full":
                this.ensureRunExists();
                g.run.maxHp += 60; g.run.hp = g.run.maxHp; g.run.tookDamage = false;
                g.syncHUD(false);
                g.ui.toast(`DEBUG: HP ${g.run.hp}/${g.run.maxHp}`);
                break;
            case "breach_secret":
                if (g.voxelMap?.secretAlcove) {
                    g.voxelMap.openSecretAlcoveNow();
                    g.voxelMap.secretAlcove.claimed = false;
                    g.r2d.spawnRing(g.voxelMap.secretAlcove.x, g.voxelMap.secretAlcove.y, "#9ce6f2", 90);
                    g.ui.toast("DEBUG: Cámara secreta abierta en esta sala");
                } else g.ui.toast("Esta sala no tiene muro secreto");
                break;
            case "test_death":
                this.ensureGameVisible();
                this.ensureRunExists();
                this.closeModal();
                g.triggerDeath("Prueba Debug");
                return;

            // Resources & Unlocks
            case "add_gold": this.ensureRunExists(); g.run.gold += 500; g.syncHUD(false); g.ui.toast("+500 Oro"); break;
            // Zona 2 — El Gran Teatro
            case "z2_act1": this.ensureGameVisible(); this.closeModal(); startTheaterZone(g, { directEntry: true, actNum: 1 }); return;
            case "z2_act2": this.ensureGameVisible(); this.closeModal(); startTheaterZone(g, { directEntry: true, actNum: 2 }); return;
            case "z2_act3": this.ensureGameVisible(); this.closeModal(); startTheaterZone(g, { directEntry: true, actNum: 3 }); return;
            case "z2_boss_now":
                this.ensureGameVisible();
                this.closeModal();
                enterTheaterPrincessArena(g);
                return;
            case "z2_cam1": this.ensureGameVisible(); this.ensureRunExists(); this.closeModal(); goToCamerinoWithCurtain(g, 1); return;
            case "z2_cam2": this.ensureGameVisible(); this.ensureRunExists(); this.closeModal(); goToCamerinoWithCurtain(g, 2); return;
            case "z2_cam3": this.ensureGameVisible(); this.ensureRunExists(); this.closeModal(); goToCamerinoWithCurtain(g, 3); return;
            case "z2_break_l": {
                const arm = g.enemies.find((e) => e?.kind === "princess_arm_left" && !e.broken);
                if (arm) { breakPrincessArm(g, arm); g.ui.toast("Brazo izquierdo (Marfil) destruido"); }
                else g.ui.toast("Invoca primero a la Princesa");
                break;
            }
            case "z2_break_r": {
                const arm = g.enemies.find((e) => e?.kind === "princess_arm_right" && !e.broken);
                if (arm) { breakPrincessArm(g, arm); g.ui.toast("Brazo derecho (Espectral) destruido"); }
                else g.ui.toast("Invoca primero a la Princesa");
                break;
            }
            case "z2_p2": {
                const pr = g.enemies.find((e) => e.kind === "theater_princess");
                if (pr) { pr.hp = Math.min(pr.hp, Math.round(pr.maxHp * 0.45)); triggerPrincessPhase2(g, pr); g.ui.toast("Princesa → Fase 2"); }
                else g.ui.toast("Entra primero al Acto III para probar la Fase 2");
                break;
            }
            case "z2_curtain_call":
                this.ensureGameVisible();
                this.ensureRunExists();
                this.closeModal();
                g.mode = "COMBAT";
                g.arenaMode = "theater";
                g.roomState = { floor: 2, room: 3, isBossRoom: true, cleared: false };
                if (!g.theater) g.theater = { act: 3, hazardSpots: [] };
                onPrincessDefeated(g);
                return;
            case "z2_choreo_waltz":
                g.ui.toast(triggerTheaterChoreo(g, "waltz") ? "Coreografía: Vals" : "Necesitas ≥2 enemigos en el Teatro");
                break;
            case "z2_choreo_chorus":
                g.ui.toast(triggerTheaterChoreo(g, "chorus_line") ? "Coreografía: Línea de Coro" : "Necesitas ≥2 enemigos en el Teatro");
                break;
            case "z2_choreo_mirror":
                g.ui.toast(triggerTheaterChoreo(g, "mirror") ? "Coreografía: Espejo Real" : "Necesitas ≥2 enemigos en el Teatro");
                break;
            case "z2_break_obs": {
                const n = breakAllTheaterObstacles(g);
                g.ui.toast(n > 0 ? `${n} obstáculos teatrales rotos` : "No hay obstáculos intactos");
                break;
            }
            case "z2_toggle_cleared":
                g.save.theaterCleared = !g.save.theaterCleared;
                persistSave(g.save);
                g.ui.toast(`Teatro completado: ${g.save.theaterCleared ? "SÍ (sin altavoz, libreto escrito)" : "NO (altavoz roto, hoja en blanco)"}`);
                break;
            case "z2_test_applause":
                playBrokenApplauseBurst(g);
                setTimeout(() => playRealApplause(g), 1000);
                g.ui.toast("Reproduciendo: aplauso roto → 2 aplausos reales");
                break;
            case "z2_clear_wave":
                if (g.arenaMode === "theater") {
                    g.enemies = []; g.pendingSpawns = [];
                    onTheaterRoomCleared(g);
                    g.ui.toast("Oleada / Acto saltado");
                } else g.ui.toast("No estás en El Gran Teatro");
                break;
            case "z2_give_emp":
                if (!g.save.skillParts) g.save.skillParts = {};
                g.save.skillParts.emp = Math.min(3, (g.save.skillParts.emp || 0) + 1);
                persistSave(g.save);
                g.ui.toast(`Condensador de Eslabón (${g.save.skillParts.emp}/3)`);
                break;
            // Zona 3 — La Realidad (Prueba Mapa & Pilares)
            case "z3_p1": this.ensureGameVisible(); this.closeModal(); startRealityZone(g, { directEntry: true, partNum: 1 }); return;
            case "z3_p2": this.ensureGameVisible(); this.closeModal(); startRealityZone(g, { directEntry: true, partNum: 2 }); return;
            case "z3_p3": this.ensureGameVisible(); this.closeModal(); startRealityZone(g, { directEntry: true, partNum: 3 }); return;
            case "z3_int1": this.ensureGameVisible(); this.ensureRunExists(); this.closeModal(); goToRealityIntermission(g, 1); return;
            case "z3_int2": this.ensureGameVisible(); this.ensureRunExists(); this.closeModal(); goToRealityIntermission(g, 2); return;
            case "z3_int3": this.ensureGameVisible(); this.ensureRunExists(); this.closeModal(); goToRealityIntermission(g, 3); return;
            case "z3_deux_p1": this.ensureGameVisible(); this.closeModal(); startDeuxBoss(g, { startPhase: 1 }); return;
            case "z3_deux_p2": this.ensureGameVisible(); this.closeModal(); startDeuxBoss(g, { startPhase: 2 }); return;
            case "z3_deux_death":
                this.ensureGameVisible();
                this.closeModal();
                startDeuxBoss(g, { startPhase: 2, skipIntro: true });
                if (g.enemies?.[0]) startDeuxDefeat(g, g.enemies[0]);
                return;
            case "sq_s1": this.ensureGameVisible(); this.closeModal(); g.startSquadPrologue?.("sector_1"); return;
            case "sq_s2": this.ensureGameVisible(); this.closeModal(); g.startSquadPrologue?.("sector_2"); return;
            case "sq_pem": this.ensureGameVisible(); this.closeModal(); g.startSquadPrologue?.("pem_flash"); return;
            case "sq_orbit": this.ensureGameVisible(); this.closeModal(); g.startSquadPrologue?.("pem_orbit"); return;
            case "sq_sky": this.ensureGameVisible(); this.closeModal(); g.startSquadPrologue?.("space_pan"); return;
            case "dbg_after_z1":
                this.ensureGameVisible();
                this.ensureRunExists();
                this.closeModal();
                enterChessAftermath(g, { playIntro: true });
                return;
            case "dbg_after_z2":
                this.ensureGameVisible();
                this.ensureRunExists();
                this.closeModal();
                enterTheaterAftermath(g, { firstClear: true, playIntro: true });
                return;
            case "dbg_after_z3":
                this.ensureGameVisible();
                this.ensureRunExists();
                this.closeModal();
                enterDeuxAftermath(g, { playIntro: true });
                return;
            case "dbg_aphyl_meme":
                this.ensureGameVisible();
                this.ensureRunExists();
                this.closeModal();
                triggerAphylMemeEnding(g);
                return;
            case "z3_clear_pillar":
                if (g.arenaMode === "reality" && g.reality?.activePillarId) {
                    g.enemies = []; g.pendingSpawns = [];
                    onRealityRoomCleared(g);
                } else g.ui.toast("Activa primero un pilar en La Realidad");
                break;
            case "z3_unlock_all":
                if (g.arenaMode === "reality" && unlockAllRealityPillars(g)) {
                    g.ui.toast("Todos los pilares desbloqueados · Salida abierta");
                } else g.ui.toast("Entra primero a una parte de La Realidad");
                break;
            case "tp_bestiary": this.ensureGameVisible(); this.closeModal(); enterBestiaryRoom(g); return;
            case "bestiary_unlock_all":
                unlockAllBestiaryEntries(g.save);
                persistSave(g.save);
                if (g.arenaMode === "bestiary") rebuildBestiaryRoom(g);
                g.ui.toast("Bestiario: todos los enemigos marcados como derrotados");
                break;
            case "bestiary_reset":
                resetBestiaryEntries(g.save);
                persistSave(g.save);
                if (g.arenaMode === "bestiary") rebuildBestiaryRoom(g);
                g.ui.toast("Bestiario reiniciado (no avistados)");
                break;
            case "add_flowers": g.save.flores += 25; persistSave(g.save); g.syncHUD(false); g.ui.toast("+25 Flores"); break;
            case "add_tokens":
                g.save.upgradeTokens = (g.save.upgradeTokens || 0) + 25;
                persistSave(g.save);
                g.ui.toast("+25 Fichas de Reembolso (visibles solo en Escotilla)");
                break;
            case "add_seeds": g.save.seeds = (g.save.seeds || 0) + 10; persistSave(g.save); g.syncHUD(false); g.ui.toast("+10 Semillas"); break;
            case "add_gifts":
                for (let i = 0; i < 3; i++) g.save.gifts.push(GIFT_IDS[i % GIFT_IDS.length]);
                persistSave(g.save); g.syncHUD(false); g.ui.toast("+3 Obsequios");
                break;
            case "add_aff": g.save.affinity += 5; persistSave(g.save); g.syncHUD(false); g.ui.toast(`Afinidad: ${g.save.affinity}`); break;
            case "add_inst": addInstability(g.save, 20); persistSave(g.save); g.notifyInstability(20); break;
            case "give_glasses": g.save.gifts.push("lentes_lab"); persistSave(g.save); g.syncHUD(false); g.ui.toast("Recibido: Lentes de Laboratorio"); break;
            case "unlock_armory":
                g.save.unlockedGreenhouse = true;
                g.save.unlockedWing = true;
                g.save.unlockedLounge = true;
                g.save.highestFloor = Math.max(g.save.highestFloor || 1, 3);
                g.save.unlockedWeapons = ["pulse", "shotgun", "lance", "katana", "pod"];
                g.save.unlockedSkills = Object.keys(SKILLS_REGISTRY);
                if (!g.save.equippedSkill) g.save.equippedSkill = "railgun";
                g.save.skillParts = { shield: 3, flare: 3, greatsword: 3, emp: 3, chrono: 3 };
                g.save.metIntro = true;
                g.save.refugioPower = 2;
                g.save.refugioRoomsSeen = { central: true, monitoring: true, lounge: true, greenhouse: true, armory: true };
                persistSave(g.save);
                if (g.mode === "REFUGIO") g.enterRefugio(false, false);
                g.syncHUD(false); g.syncMobileButtons();
                g.ui.toast("Puertas, Zonas 1-3, 5 Armas y las 6 Habilidades desbloqueadas");
                break;
            case "add_skill_parts":
                g.save.skillParts = { shield: 3, flare: 3, greatsword: 3, emp: 3, chrono: 3 };
                persistSave(g.save);
                if (g.mode === "REFUGIO") g.enterRefugio(false, false);
                g.ui.toast("+3/3 Piezas de todas las Habilidades (ensámblalas en Armería)");
                break;
            case "test_saphy_wakeup":
                this.ensureGameVisible();
                this.closeModal();
                g.save.metIntro = false;
                g.save.attempt1EchoSeen = true;
                g.save.attempts = 2;
                g.save.unlockedLounge = false;
                g.save.refugioPower = 0;
                g.save.refugioRoomsSeen = { central: true, monitoring: false, lounge: false, greenhouse: false, armory: false };
                g.save.refugioQuest = { cableFound: false, cableInstalled: false, ledParts: 0, tvRepaired: false, micFound: false, micInstalled: false, locatorGiven: false };
                persistSave(g.save);
                g.enterRefugio(false, false);
                setTimeout(() => startSaphyPowerWakeupCinematic(g), 120);
                return;
            case "complete_restoration":
                g.save.metIntro = true;
                g.save.prologueDone = true;
                g.save.unlockedLounge = true;
                g.save.refugioPower = 2;
                g.save.refugioRoomsSeen = { central: true, monitoring: true, lounge: true, greenhouse: true, armory: true };
                g.save.refugioQuest = { cableFound: true, cableInstalled: true, ledParts: 3, tvRepaired: true, micFound: true, micInstalled: true, locatorGiven: true };
                persistSave(g.save);
                if (g.mode === "REFUGIO") g.enterRefugio(false, false);
                g.ui.toast("Restauración completa: Cable + TV LED + Micrófono + Localizador");
                break;
            case "bloom_garden":
                if (Array.isArray(g.save.garden)) {
                    g.save.garden.forEach((p) => { p.stage = 3; p.wasWatered = true; p.watered = false; });
                }
                persistSave(g.save);
                if (g.mode === "INVERNADERO") g.enterInvernadero();
                g.ui.toast("Todas las macetas maduras (Etapa 3)");
                break;
            case "unlock_truth":
                g.save.affinity = Math.max(g.save.affinity, 6);
                g.save.titleSecretFound = true;
                g.save.stats.loreFound = 3;
                g.save.stats.secretsBroken = Math.max(2, g.save.stats.secretsBroken || 0);
                g.save.stats.flowerSecretSeen = true;
                persistSave(g.save); g.syncHUD(false);
                g.ui.toast("Ruta Secreta desbloqueada (entra al Jefe Piso 3)");
                break;
            case "unlock_pacts":
                g.save.clears = Math.max(1, g.save.clears || 0);
                persistSave(g.save);
                if (g.mode === "REFUGIO") g.enterRefugio(false, false);
                g.ui.toast("Altar de Pactos desbloqueado en Salón Central");
                break;

            // VN Scenes & Endings
            case "vn_intro": this.closeModal(); g.ui.showVN(getIntroDialogue(), "DEBUG // PRÓLOGO"); return;
            case "vn_inv": this.closeModal(); g.ui.showVN(getFirstInvernaderoDialogue(), "DEBUG // INVERNADERO"); return;
            case "vn_pas": this.closeModal(); g.ui.showVN(getFirstPasilloDialogue(), "DEBUG // PASILLO", null, { inPerson: true }); return;
            case "vn_shop": this.closeModal(); g.ui.showVN(getFirstShopMeetingLines(), "DEBUG // TIENDA", null, { inPerson: true }); return;
            case "vn_reveal": this.closeModal(); g.ui.showVN(getSecretRevealDialogue(), "DEBUG // VERDAD REVELADA", null, { inPerson: true }); return;
            case "vn_finale":
                this.closeModal();
                g.ui.showVN(
                    getSecretFinaleChoiceDialogue(() => g.triggerVictory("destroy"), () => g.triggerVictory("save")),
                    "DEBUG // DECISIÓN FINAL", null, { inPerson: true }
                );
                return;
            case "end_normal": this.ensureGameVisible(); this.closeModal(); g.triggerVictory("normal"); return;
            case "end_destroy": this.ensureGameVisible(); this.closeModal(); g.triggerVictory("destroy"); return;
            case "end_save": this.ensureGameVisible(); this.closeModal(); g.triggerVictory("save"); return;
            case "reset_seen":
                g.save.seenDialogues = {};
                g.save.metIntro = false;
                g.save.squadPrologueDone = false;
                g.save.prologueDone = false;
                g.save.unlockedLounge = false;
                g.save.refugioPower = 0;
                g.save.refugioRoomsSeen = { central: true, monitoring: false, lounge: false, greenhouse: false, armory: false };
                g.save.refugioQuest = { cableFound: false, cableInstalled: false, ledParts: 0, tvRepaired: false, micFound: false, micInstalled: false, locatorGiven: false };
                g.save.storyChapter = 0;
                g.save.stats.sealLoreStage = 0;
                g.save.stats.flowerSecretSeen = false;
                g.save.stats.titleEggCommented = false;
                g.save.stats.cameraEggCommented = false;
                g.save.stats.lampsCommented = false;
                g.save.stats.secretWallCommented = false;
                g.save.stats.giftsGiven = {};
                persistSave(g.save);
                g.ui.toast("Historia, capítulos y diálogos de 1ª vez reiniciados");
                break;
            case "reset_startup":
                resetStartupPrompts();
                g.ui.toast("Avisos de inicio (Beta, HW y Pantalla Completa) reiniciados");
                break;
            case "test_hw_warn":
                this.closeModal();
                launchStartupBriefingVN(g, () => g.ui.toast("Fin de prueba de aviso HW"), { forceHwWarn: true });
                return;
            case "disable_debug": this.disable(); return;
        }
        this.renderMenu();
    }
}
