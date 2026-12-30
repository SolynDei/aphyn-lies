// APHYN LIES — Developer Debug Console 2.0 (js/core/debug.js)
// Secret Activation (works EVERYWHERE): ↑ ↑ ↓ ↓ ← → ← → Fire(LMB) Skill(RMB)
// Toggle Menu once unlocked: Key [T]

import { persistSave, addInstability } from "./save.js";
import { createVersionTapTracker, triggerHaptic } from "./touch-comfort.js";
import { GIFT_IDS, SKILLS_REGISTRY, createBaseRunStats } from "../data/catalog.js";
import { getIntroDialogue } from "../dialogue/prologue.js";
import { startPlayablePrologue, enterPrologueDescent, beginPrologueCrushProtocol, enterPrologueEmptyRefugio } from "../gameplay/prologue-mode.js";
import { getFirstInvernaderoDialogue, getFirstArmoryDialogue } from "../dialogue/refugio.js";
import { getFirstPasilloDialogue } from "../dialogue/corridors.js";
import { getFirstShopMeetingLines } from "../dialogue/shop.js";
import { getSecretRevealDialogue, getSecretFinaleChoiceDialogue } from "../dialogue/endings.js";
import { startMinigameRoom } from "../gameplay/minigame.js";
import { openBoonPicker, startSaphyPowerWakeupCinematic } from "../gameplay/hub-zones.js";
import {
    startTheaterZone, goToCamerinoWithCurtain, triggerPrincessPhase2,
    onTheaterRoomCleared, enterTheaterPrincessArena, breakPrincessArm,
    triggerTheaterChoreo, breakAllTheaterObstacles, onPrincessDefeated,
    playBrokenApplauseBurst, playRealApplause
} from "../gameplay/theater-mode.js";
import {
    startRealityZone, goToRealityIntermission, unlockAllRealityPillars, onRealityRoomCleared
} from "../gameplay/reality-mode.js";
import { startDeuxBoss, startDeuxDefeat } from "../gameplay/deux-boss.js";
import { enterBestiaryRoom, rebuildBestiaryRoom, unlockAllBestiaryEntries, resetBestiaryEntries } from "../gameplay/bestiary-room.js";
import { enterChessAftermath, enterTheaterAftermath, enterDeuxAftermath, enterAphynFinale, triggerAphylMemeEnding } from "../gameplay/boss-aftermath.js";
import { resetStartupPrompts, launchStartupBriefingVN } from "../ui/boot-sequence.js";
import { openDebugAudioTest, closeDebugAudioTest, stopDebugAudioTest } from "../ui/debug-audio-test.js";
import { renderDebugConsole } from "../ui/debug/panel.js";
import { DEBUG_PRESETS, DEBUG_FLAG_SPECS, resetAllStoryFlags, applyFullTrueRouteFlags, cloneCleanSaveJson } from "../ui/debug/presets.js";

const KONAMI_SEQ = ["U", "U", "D", "D", "L", "R", "L", "R", "FIRE", "SKILL"];
const DEBUG_UNLOCKED_KEY = "aphyn_lies_debug_unlocked_v1";
const NON_REPEATABLE_ACTS = new Set([
    "toggle_god", "toggle_cd", "toggle_light", "toggle_ohk", "toggle_hb",
    "cycle_speed", "swap_skill", "repeat_last", "sel_f1", "sel_f2", "sel_f3",
    "open_audio_test", "export_save", "import_save", "disable_debug"
]);

export class DebugController {
    constructor(game) {
        this.g = game;
        this.unlocked = false;
        try { this.unlocked = localStorage.getItem(DEBUG_UNLOCKED_KEY) === "1"; } catch {}
        this.selectedFloor = 1;
        this.activeTab = "prologues";
        this.searchQuery = "";
        this.lastAction = null;
        this.seqBuf = [];
        this.lastInputAt = 0;
        this.verTapper = createVersionTapTracker();

        this.flags = {
            godMode: false,
            instantCd: false,
            fullBright: false,
            oneHitKill: false,
            showHitboxes: false,
            timeScale: 1
        };

        this.modal = document.getElementById("debug-modal");
        this.body = document.getElementById("debug-body");
        this.statusEl = document.getElementById("debug-live-status");
        this.badgeEl = document.getElementById("debug-badge");
        if (this.unlocked) this.badgeEl?.classList.remove("hidden");

        this.bindKonamiListeners();
        this.bindVersionTapListeners();
        this.bindModalControls();
    }

    registerVersionTap() {
        const res = this.verTapper.tap(performance.now());
        triggerHaptic("tap", this.g.save?.settings);
        if (res.triggered) {
            triggerHaptic("unlock", this.g.save?.settings);
            if (!this.unlocked) this.unlock();
            else this.openModal();
            return;
        }
        if (!this.unlocked && res.count >= 4) {
            this.g.ui?.toast?.(`Faltan ${res.remaining} toque${res.remaining === 1 ? "" : "s"}...`, 1050);
        }
    }

    bindVersionTapListeners() {
        const ids = ["menu-version-btn", "set-version-btn", "set-update-ver", "changelog-hero-ver"];
        for (const id of ids) {
            const el = document.getElementById(id);
            if (!el) continue;
            el.addEventListener("click", (e) => {
                e.stopPropagation();
                this.registerVersionTap();
            });
        }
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
        this.g.ui.toast("MODO DEBUG 2.0 ACTIVADO // TOCA [DEBUG] O PULSA [T]");
    }

    disable() {
        this.unlocked = false;
        try { localStorage.removeItem(DEBUG_UNLOCKED_KEY); } catch {}
        this.flags = { godMode: false, instantCd: false, fullBright: false, oneHitKill: false, showHitboxes: false, timeScale: 1 };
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
        stopDebugAudioTest();
        closeDebugAudioTest();
        if (!this.modal) return;
        this.modal.classList.add("hidden");
        this.modal.setAttribute("aria-hidden", "true");
    }

    ensureGameVisible() {
        ["splash-intro", "press-start-screen", "title-screen", "result-screen", "fullscreen-modal", "upgrades-modal"]
            .forEach((id) => document.getElementById(id)?.classList.add("hidden"));
        document.getElementById("hud-layer")?.classList.remove("hidden");
        this.g.ui.closeVN();
        this.g.ui.closePanel();
        this.g.closeBuildCodex?.();
        this.g.closePauseMenu?.();
        this.g.closeChangelogModal?.();
        this.g.closeSettingsModal();
        this.g.closeConfirmModal();
        this.g.stopSquadPrologue?.();
    }

    ensureRunExists() {
        if (!this.g.run) {
            this.g.run = createBaseRunStats(this.g.save, { minHearts: 3, baseMoveSpeed: 320, startGold: 100 });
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
        this.g.enterPasillo({ nextFloor: this.selectedFloor, nextRoom: isBoss ? 6 : 2, isBoss, reward: rewardType }, false);
        this.g.applyTouchVisibility();
        this.g.syncCrtVisibility();
    }

    renderMenu() {
        renderDebugConsole(this);
    }

    exportSaveJson() {
        const data = cloneCleanSaveJson(this.g.save);
        const blob = new Blob([data], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `aphyn-lies-save-backup.json`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        this.g.ui.toast("Save exportado en JSON");
    }

    importSaveJson() {
        const inp = document.createElement("input");
        inp.type = "file";
        inp.accept = "application/json,.json";
        inp.addEventListener("change", async () => {
            const file = inp.files?.[0];
            if (!file) return;
            try {
                const parsed = JSON.parse(await file.text());
                if (parsed && typeof parsed === "object") {
                    Object.assign(this.g.save, parsed);
                    persistSave(this.g.save);
                    this.g.syncHUD?.(false);
                    this.renderMenu();
                    this.g.ui.toast("Save importado correctamente");
                }
            } catch {
                this.g.ui.toast("JSON inválido al importar save");
            }
        });
        inp.click();
    }

    runAction(act) {
        if (!act) return;
        const g = this.g;
        if (act === "repeat_last") {
            if (this.lastAction) this.runAction(this.lastAction);
            return;
        }
        if (!NON_REPEATABLE_ACTS.has(act) && !act.startsWith("flag_")) this.lastAction = act;
        g.audio.beep(640, 0.04, "triangle", 0.03);

        // Live Flag Inspector toggles
        if (act.startsWith("flag_")) {
            const spec = DEBUG_FLAG_SPECS.find((s) => `flag_${s.id}` === act);
            if (spec) {
                spec.set(g.save, !spec.get(g.save));
                persistSave(g.save);
                g.syncHUD?.(false);
            }
            this.renderMenu();
            return;
        }

        // 1-Click Save Presets
        if (act.startsWith("preset_")) {
            const preset = DEBUG_PRESETS.find((p) => p.id === act);
            if (preset) {
                preset.apply(g.save);
                persistSave(g.save);
                g.syncHUD?.(false);
                g.ui.toast(`Preset: ${preset.title}`);
                this.runAction(preset.route);
            }
            return;
        }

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
            case "cycle_speed": {
                const steps = [0.5, 1, 2];
                const idx = steps.indexOf(this.flags.timeScale || 1);
                this.flags.timeScale = steps[(idx + 1) % steps.length];
                g.ui.toast(`Velocidad del juego: ${this.flags.timeScale}×`);
                break;
            }
            case "swap_skill": {
                const allIds = Object.keys(SKILLS_REGISTRY);
                if (!Array.isArray(g.save.unlockedSkills) || !g.save.unlockedSkills.length) g.save.unlockedSkills = ["railgun"];
                const list = g.save.unlockedSkills;
                const next = list[(list.indexOf(g.getEquippedSkill()) + 1) % list.length] || allIds[0];
                g.save.equippedSkill = next;
                persistSave(g.save); g.syncHUD(false); g.syncMobileButtons();
                break;
            }

            // Zone selector & core teleports
            case "sel_f1": this.selectedFloor = 1; break;
            case "sel_f2": this.selectedFloor = 2; break;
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
            case "tp_boss_z1": this.jumpToRoom(1, 5, true); return;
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
                if (wantType === "saphy_room" && g.save.refugioQuest) g.save.refugioQuest.locatorGiven = true;
                if (g.mode !== "COMBAT" || !g.dungeon) this.jumpToRoom(1, 1, false);
                let rm = g.dungeon?.rooms.find((r) => r.type === wantType);
                for (let tries = 0; !rm && tries < 24; tries++) {
                    g.loadRoom(1, g.roomState?.room || 1, false);
                    rm = g.dungeon?.rooms.find((r) => r.type === wantType);
                }
                if (rm) {
                    this.closeModal();
                    g.ship.x = rm.cx; g.ship.y = rm.cy + 58;
                    g.cam.x = rm.cx; g.cam.y = rm.cy;
                    rm.visited = true; rm.discovered = true;
                    g.ui.toast(`DEBUG: Teletransportado a ${wantType.toUpperCase()}`);
                } else g.ui.toast(`DEBUG: No se encontró ${wantType} tras 24 intentos`);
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
                this.closeModal(); return;
            case "open_boon": this.ensureRunExists(); this.closeModal(); openBoonPicker(g); return;
            case "set_low_hp":
                this.ensureRunExists();
                if (g.run.maxHp < 40) g.run.maxHp = 40;
                g.run.hp = 10; g.run.tookDamage = true; g.hpAlertTimer = 3.0;
                g.syncHUD(false); g.ui.toast("DEBUG: 10 HP"); break;
            case "heal_full":
                this.ensureRunExists();
                g.run.maxHp += 60; g.run.hp = g.run.maxHp; g.run.tookDamage = false;
                g.syncHUD(false); g.ui.toast(`DEBUG: HP ${g.run.hp}/${g.run.maxHp}`); break;
            case "breach_secret":
                if (g.voxelMap?.secretAlcove) {
                    g.voxelMap.openSecretAlcoveNow(); g.voxelMap.secretAlcove.claimed = false;
                    g.r2d.spawnRing(g.voxelMap.secretAlcove.x, g.voxelMap.secretAlcove.y, "#9ce6f2", 90);
                    g.ui.toast("DEBUG: Cámara secreta abierta");
                } else g.ui.toast("Esta sala no tiene muro secreto");
                break;
            case "test_death": this.ensureGameVisible(); this.ensureRunExists(); this.closeModal(); g.triggerDeath("Prueba Debug"); return;

            // Zona 2 — El Gran Teatro
            case "z2_act1": this.ensureGameVisible(); this.closeModal(); startTheaterZone(g, { directEntry: true, actNum: 1 }); return;
            case "z2_act2": this.ensureGameVisible(); this.closeModal(); startTheaterZone(g, { directEntry: true, actNum: 2 }); return;
            case "z2_act3": this.ensureGameVisible(); this.closeModal(); startTheaterZone(g, { directEntry: true, actNum: 3 }); return;
            case "z2_boss_now": this.ensureGameVisible(); this.closeModal(); enterTheaterPrincessArena(g); return;
            case "z2_cam1": this.ensureGameVisible(); this.ensureRunExists(); this.closeModal(); goToCamerinoWithCurtain(g, 1); return;
            case "z2_cam2": this.ensureGameVisible(); this.ensureRunExists(); this.closeModal(); goToCamerinoWithCurtain(g, 2); return;
            case "z2_cam3": this.ensureGameVisible(); this.ensureRunExists(); this.closeModal(); goToCamerinoWithCurtain(g, 3); return;
            case "z2_break_l": {
                const arm = g.enemies.find((e) => e?.kind === "princess_arm_left" && !e.broken);
                if (arm) { breakPrincessArm(g, arm); g.ui.toast("Brazo izquierdo destruido"); }
                else g.ui.toast("Invoca primero a la Princesa");
                break;
            }
            case "z2_break_r": {
                const arm = g.enemies.find((e) => e?.kind === "princess_arm_right" && !e.broken);
                if (arm) { breakPrincessArm(g, arm); g.ui.toast("Brazo derecho destruido"); }
                else g.ui.toast("Invoca primero a la Princesa");
                break;
            }
            case "z2_p2": {
                const pr = g.enemies.find((e) => e.kind === "theater_princess");
                if (pr) { pr.hp = Math.min(pr.hp, Math.round(pr.maxHp * 0.45)); triggerPrincessPhase2(g, pr); g.ui.toast("Princesa → Fase 2"); }
                else g.ui.toast("Entra primero a la Princesa");
                break;
            }
            case "z2_curtain_call":
                this.ensureGameVisible(); this.ensureRunExists(); this.closeModal();
                g.mode = "COMBAT"; g.arenaMode = "theater";
                g.roomState = { floor: 2, room: 3, isBossRoom: true, cleared: false };
                if (!g.theater) g.theater = { act: 3, hazardSpots: [] };
                onPrincessDefeated(g); return;
            case "z2_choreo_waltz": g.ui.toast(triggerTheaterChoreo(g, "waltz") ? "Coreo: Vals" : "Necesitas ≥2 enemigos"); break;
            case "z2_choreo_chorus": g.ui.toast(triggerTheaterChoreo(g, "chorus_line") ? "Coreo: Coro" : "Necesitas ≥2 enemigos"); break;
            case "z2_choreo_mirror": g.ui.toast(triggerTheaterChoreo(g, "mirror") ? "Coreo: Espejo" : "Necesitas ≥2 enemigos"); break;
            case "z2_break_obs": { const n = breakAllTheaterObstacles(g); g.ui.toast(`${n} obstáculos rotos`); break; }
            case "z2_toggle_cleared":
                g.save.theaterCleared = !g.save.theaterCleared; persistSave(g.save);
                g.ui.toast(`Teatro completado: ${g.save.theaterCleared ? "SÍ" : "NO"}`); break;
            case "z2_test_applause":
                playBrokenApplauseBurst(g); setTimeout(() => playRealApplause(g), 1000);
                g.ui.toast("Aplauso roto → real"); break;
            case "z2_clear_wave":
                if (g.arenaMode === "theater") { g.enemies = []; g.pendingSpawns = []; onTheaterRoomCleared(g); g.ui.toast("Oleada / Acto saltado"); }
                else g.ui.toast("No estás en El Gran Teatro");
                break;
            case "z2_give_emp":
                if (!g.save.skillParts) g.save.skillParts = {};
                g.save.skillParts.emp = Math.min(3, (g.save.skillParts.emp || 0) + 1);
                persistSave(g.save); g.ui.toast(`Condensador EMP (${g.save.skillParts.emp}/3)`); break;

            // Zona 3 & Squad Prologue
            case "z3_p1": this.ensureGameVisible(); this.closeModal(); startRealityZone(g, { directEntry: true, partNum: 1 }); return;
            case "z3_p2": this.ensureGameVisible(); this.closeModal(); startRealityZone(g, { directEntry: true, partNum: 2 }); return;
            case "z3_p3": this.ensureGameVisible(); this.closeModal(); startRealityZone(g, { directEntry: true, partNum: 3 }); return;
            case "z3_int1": this.ensureGameVisible(); this.ensureRunExists(); this.closeModal(); goToRealityIntermission(g, 1); return;
            case "z3_int2": this.ensureGameVisible(); this.ensureRunExists(); this.closeModal(); goToRealityIntermission(g, 2); return;
            case "z3_int3": this.ensureGameVisible(); this.ensureRunExists(); this.closeModal(); goToRealityIntermission(g, 3); return;
            case "z3_deux_p1": this.ensureGameVisible(); this.closeModal(); startDeuxBoss(g, { startPhase: 1 }); return;
            case "z3_deux_p2": this.ensureGameVisible(); this.closeModal(); startDeuxBoss(g, { startPhase: 2 }); return;
            case "z3_deux_death":
                this.ensureGameVisible(); this.closeModal();
                startDeuxBoss(g, { startPhase: 2, skipIntro: true });
                if (g.enemies?.[0]) startDeuxDefeat(g, g.enemies[0]);
                return;
            case "sq_s1": this.ensureGameVisible(); this.closeModal(); g.startSquadPrologue?.("sector_1"); return;
            case "sq_s2": this.ensureGameVisible(); this.closeModal(); g.startSquadPrologue?.("sector_2"); return;
            case "sq_pem": this.ensureGameVisible(); this.closeModal(); g.startSquadPrologue?.("pem_flash"); return;
            case "sq_orbit": this.ensureGameVisible(); this.closeModal(); g.startSquadPrologue?.("pem_orbit"); return;
            case "sq_sky": this.ensureGameVisible(); this.closeModal(); g.startSquadPrologue?.("space_pan"); return;
            case "dbg_after_z1": this.ensureGameVisible(); this.ensureRunExists(); this.closeModal(); enterChessAftermath(g, { playIntro: true }); return;
            case "dbg_after_z2": this.ensureGameVisible(); this.ensureRunExists(); this.closeModal(); enterTheaterAftermath(g, { firstClear: true, playIntro: true }); return;
            case "dbg_after_z3": this.ensureGameVisible(); this.ensureRunExists(); this.closeModal(); enterDeuxAftermath(g, { playIntro: true }); return;
            case "dbg_antenna": this.ensureGameVisible(); this.ensureRunExists(); this.closeModal(); enterDeuxAftermath(g, { playIntro: false }); enterAphynFinale(g); return;
            case "dbg_antenna_true":
                this.ensureGameVisible(); this.ensureRunExists(); this.closeModal();
                applyFullTrueRouteFlags(g.save); persistSave(g.save);
                enterDeuxAftermath(g, { playIntro: false }); enterAphynFinale(g); return;
            case "dbg_aphyl_meme": this.ensureGameVisible(); this.ensureRunExists(); this.closeModal(); triggerAphylMemeEnding(g); return;
            case "z3_clear_pillar":
                if (g.arenaMode === "reality" && g.reality?.activePillarId) { g.enemies = []; g.pendingSpawns = []; onRealityRoomCleared(g); }
                else g.ui.toast("Activa primero un pilar en La Realidad");
                break;
            case "z3_unlock_all":
                if (g.arenaMode === "reality" && unlockAllRealityPillars(g)) g.ui.toast("Pilares desbloqueados");
                else g.ui.toast("Entra primero a La Realidad");
                break;
            case "tp_bestiary": this.ensureGameVisible(); this.closeModal(); enterBestiaryRoom(g); return;
            case "bestiary_unlock_all": unlockAllBestiaryEntries(g.save); persistSave(g.save); if (g.arenaMode === "bestiary") rebuildBestiaryRoom(g); else if (g.arenaMode === "refugio" && g.save.unlockedBestiary) g.rebuildRefugioStations?.(); g.ui.toast("Bestiario al 100%"); break;
            case "bestiary_reset": resetBestiaryEntries(g.save); persistSave(g.save); if (g.arenaMode === "bestiary") rebuildBestiaryRoom(g); else if (g.arenaMode === "refugio" && g.save.unlockedBestiary) g.rebuildRefugioStations?.(); g.ui.toast("Bestiario reiniciado"); break;

            // Resources & Save tools
            case "add_gold": this.ensureRunExists(); g.run.gold += 500; g.syncHUD(false); g.ui.toast("+500 Oro"); break;
            case "add_flowers": g.save.flores += 25; persistSave(g.save); g.syncHUD(false); g.ui.toast("+25 Flores"); break;
            case "add_tokens": g.save.upgradeTokens = (g.save.upgradeTokens || 0) + 25; persistSave(g.save); g.ui.toast("+25 Fichas Mejora"); break;
            case "add_seeds": g.save.seeds = (g.save.seeds || 0) + 10; persistSave(g.save); g.syncHUD(false); g.ui.toast("+10 Semillas"); break;
            case "add_gifts": for (let i = 0; i < 3; i++) g.save.gifts.push(GIFT_IDS[i % GIFT_IDS.length]); persistSave(g.save); g.syncHUD(false); g.ui.toast("+3 Obsequios"); break;
            case "add_aff": g.save.affinity += 5; persistSave(g.save); g.syncHUD(false); g.ui.toast(`Afinidad: ${g.save.affinity}`); break;
            case "add_inst": addInstability(g.save, 20); persistSave(g.save); g.notifyInstability(20); break;
            case "give_glasses": g.save.gifts.push("lentes_lab"); persistSave(g.save); g.syncHUD(false); g.ui.toast("+Lentes de Laboratorio"); break;
            case "give_llave_alada":
                if (!Array.isArray(g.save.gifts)) g.save.gifts = [];
                if (!g.save.gifts.includes("llave_alada")) g.save.gifts.push("llave_alada");
                g.save.llaveAladaBought = true;
                persistSave(g.save); g.syncHUD(false);
                g.ui.toast("+Llave Alada (entrégasela a Saphyniel en Obsequios)"); break;
            case "give_modulo_interceptor":
                if (!Array.isArray(g.save.gifts)) g.save.gifts = [];
                if (!g.save.gifts.includes("modulo_interceptor")) g.save.gifts.push("modulo_interceptor");
                g.save.moduloInterceptorBought = true;
                persistSave(g.save); g.syncHUD(false);
                g.ui.toast("+Módulo Interceptor MK. 02-B (entrégaselo a Saphyniel en Obsequios)"); break;
            case "unlock_armory":
                g.save.unlockedGreenhouse = true; g.save.unlockedWing = true; g.save.unlockedLounge = true;
                g.save.highestFloor = Math.max(g.save.highestFloor || 1, 3);
                g.save.unlockedWeapons = ["pulse", "shotgun", "lance", "katana", "pod", "saphyros", "scarf", "interceptor"];
                g.save.unlockedSkills = Object.keys(SKILLS_REGISTRY);
                if (!g.save.equippedSkill) g.save.equippedSkill = "railgun";
                g.save.skillParts = { shield: 3, flare: 3, greatsword: 3, emp: 3, chrono: 3 };
                g.save.metIntro = true; g.save.refugioPower = 2;
                g.save.refugioRoomsSeen = { central: true, monitoring: true, lounge: true, greenhouse: true, armory: true };
                persistSave(g.save);
                if (g.mode === "REFUGIO") g.enterRefugio(false, false);
                g.syncHUD(false); g.syncMobileButtons();
                g.ui.toast("Armería, puertas, armas y habilidades desbloqueadas"); break;
            case "add_skill_parts":
                g.save.skillParts = { shield: 3, flare: 3, greatsword: 3, emp: 3, chrono: 3 };
                persistSave(g.save);
                if (g.mode === "REFUGIO") g.enterRefugio(false, false);
                g.ui.toast("+3/3 Piezas de todas las habilidades"); break;
            case "test_saphy_wakeup":
                this.ensureGameVisible(); this.closeModal();
                g.save.metIntro = false; g.save.attempt1EchoSeen = true; g.save.attempts = 2;
                g.save.unlockedLounge = false; g.save.refugioPower = 0;
                g.save.refugioRoomsSeen = { central: true, monitoring: false, lounge: false, greenhouse: false, armory: false };
                g.save.refugioQuest = { cableFound: false, cableInstalled: false, ledParts: 0, tvRepaired: false, micFound: false, micInstalled: false, locatorGiven: false };
                persistSave(g.save); g.enterRefugio(false, false);
                setTimeout(() => startSaphyPowerWakeupCinematic(g), 120); return;
            case "complete_restoration":
                g.save.metIntro = true; g.save.prologueDone = true; g.save.unlockedLounge = true; g.save.refugioPower = 2;
                g.save.refugioRoomsSeen = { central: true, monitoring: true, lounge: true, greenhouse: true, armory: true };
                g.save.refugioQuest = { cableFound: true, cableInstalled: true, ledParts: 3, tvRepaired: true, micFound: true, micInstalled: true, locatorGiven: true };
                persistSave(g.save);
                if (g.mode === "REFUGIO") g.enterRefugio(false, false);
                g.ui.toast("Restauración completa"); break;
            case "bloom_garden":
                if (Array.isArray(g.save.garden)) g.save.garden.forEach((p) => { p.stage = 3; p.wasWatered = true; p.watered = false; });
                persistSave(g.save); if (g.mode === "INVERNADERO") g.enterInvernadero();
                g.ui.toast("Macetas maduras (Etapa 3)"); break;
            case "unlock_truth":
                applyFullTrueRouteFlags(g.save); persistSave(g.save); g.syncHUD(false);
                g.ui.toast("Ruta Verdadera + Final B desbloqueados"); break;
            case "unlock_pacts":
                g.save.clears = Math.max(1, g.save.clears || 0); persistSave(g.save);
                if (g.mode === "REFUGIO") g.enterRefugio(false, false);
                g.ui.toast("Altar de Pactos desbloqueado"); break;
            case "export_save": this.exportSaveJson(); return;
            case "import_save": this.importSaveJson(); return;

            // VN Scenes, Fixed Endings & Complete Reset
            case "open_audio_test": openDebugAudioTest(this); return;
            case "vn_intro": this.closeModal(); g.ui.showVN(getIntroDialogue(), "DEBUG // PRÓLOGO"); return;
            case "vn_inv": this.closeModal(); g.ui.showVN(getFirstInvernaderoDialogue(g.save), "DEBUG // INVERNADERO"); return;
            case "vn_armory": this.closeModal(); g.ui.showVN(getFirstArmoryDialogue(g.save), "DEBUG // ARMERÍA"); return;
            case "vn_pas": this.closeModal(); g.ui.showVN(getFirstPasilloDialogue(g.save), "DEBUG // PASILLO", null, { inPerson: true }); return;
            case "vn_shop": this.closeModal(); g.ui.showVN(getFirstShopMeetingLines(g.save, { saphyPresent: true }), "DEBUG // TIENDA", null, { inPerson: true }); return;
            case "vn_reveal": this.closeModal(); g.ui.showVN(getSecretRevealDialogue(), "DEBUG // VERDAD REVELADA", null, { inPerson: true }); return;
            case "vn_finale":
                this.closeModal();
                g.ui.showVN(
                    getSecretFinaleChoiceDialogue(() => g.triggerVictory("ending_a_rest"), () => g.triggerVictory("ending_b_home"), g.save),
                    "DEBUG // DECISIÓN FINAL", null, { inPerson: true }
                );
                return;
            case "end_normal": this.ensureGameVisible(); this.closeModal(); g.triggerVictory("normal"); return;
            case "end_destroy": this.ensureGameVisible(); this.closeModal(); g.triggerVictory("ending_a_rest"); return;
            case "end_save": this.ensureGameVisible(); this.closeModal(); g.triggerVictory("ending_b_home"); return;
            case "reset_seen":
                resetAllStoryFlags(g.save); persistSave(g.save); g.syncHUD?.(false);
                g.ui.toast("Todos los flags de historia, ecos y finales reiniciados"); break;
            case "reset_startup": resetStartupPrompts(); g.ui.toast("Avisos de inicio reiniciados"); break;
            case "test_hw_warn": this.closeModal(); launchStartupBriefingVN(g, () => g.ui.toast("Fin aviso HW"), { forceHwWarn: true }); return;
            case "disable_debug": this.disable(); return;
        }
        this.renderMenu();
    }
}
