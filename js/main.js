// APHYN LIES — Slim Main Game Orchestrator
// Coordinates EventBus, Audio, Modular Renderer2D, Input, Menus, HUD/Scanner & Gameplay Subsystems.

import { EventBus } from "./core/event-bus.js";
import {
    getNativeApi, isNativeApp, checkForReleaseUpdate,
    syncDiscordPresence, BETA_DENIED_MSG
} from "./core/native-bridge.js";
import { DebugController } from "./core/debug.js";
import { loadSave, persistSave } from "./core/save.js";
import {
    initFixed16x9Viewport, initDisplayGuards, bindInputs, syncMobileButtons, getMoveVector
} from "./core/input.js";
import { pickAutoAimTarget } from "./core/auto-aim.js";
import { resolveTouchComfort, triggerHaptic } from "./core/touch-comfort.js";
import { getTreeStageInfo } from "./data/flowers.js";
import { updateScarfPhysics, resetScarfRuntime, isScarfEquipped, handleScarfParryPress } from "./gameplay/royal-scarf.js";
import { isInterceptorEquipped, updateInterceptorTick, resetInterceptorRuntime, fireInterceptorM2 } from "./gameplay/interceptor.js";
import { isSaphyrosEquipped } from "./gameplay/saphyros.js";
import { throwHaloshotCoin } from "./gameplay/haloshot.js";
import { fireShotgunBash } from "./gameplay/weapons.js";
import { initAutoCacheUpdater } from "./core/cache-updater.js";
import { GameAudio } from "./engine/audio.js";
import { Renderer2D } from "./engine/renderer2d.js";
import { VoxelMap } from "./engine/voxel-map.js";
import { SKILL_COOLDOWNS, SKILLS_REGISTRY, WEAPONS_REGISTRY, getExploreSpeedMult, isWeaponTwoButton } from "./data/catalog.js";
import { getRealityMusicKey } from "./data/music-scores.js";
import { HP_PER_HEART, getZoneDamageMult } from "./data/enemies-config.js";
import { UIController } from "./ui/vn-and-panels.js";
import { ICONS, iconMarkup } from "./ui/icons.js";
import { initReactBitsJuice } from "./ui/reactbits.js";
import {
    bootStartupSequence, closeFullscreenPrompt, isFullscreenPromptOpen,
    runSceneTransition, runRoomGlitchTransition, runStageTransition,
    getPasilloCardInfo, playLampyrisIntro,
    initSaphyMenuEasterEgg, initTitleEasterEgg, refreshMenuButtons,
    openConfirmModal, closeConfirmModal, isConfirmOpen,
    syncSettingsUI, openSettingsModal, closeSettingsModal,
    returnToMainMenu, startFromMenu, triggerDeath, updateDeathCinematic, triggerVictory
} from "./ui/menus.js";
import {
    syncHUD, updateBossBarLive, renderMinimap, renderScannerOverlay, updateCombatLockOn, renderCustomCursor
} from "./ui/hud-and-scanner.js";
import {
    initPauseAndChangelog, openPauseMenu, closePauseMenu, isPauseMenuOpen,
    closeChangelogModal, isChangelogOpen, updateRefugioRecallCinematic
} from "./ui/pause-and-changelog.js";
import { openBuildCodex, closeBuildCodex, isBuildCodexOpen } from "./ui/build-codex.js";
import { initBossPresentation } from "./ui/boss-presentation.js";
import { registerDeuxClashClick } from "./gameplay/deux-boss.js";
import { updateEmoteTick, cancelDanceEmote } from "./gameplay/emotes.js";
import { initEmoteWheel, closeEmoteWheel } from "./ui/emotes-ui.js";
import {
    startRun, loadRoom, firePrimaryWeapon, fireEquippedSkill, releaseEquippedSkill, fireOffensiveSkill, fireDefensiveSkill,
    damageEnemy, damagePlayer, onRoomCleared, updateCombatTick
} from "./gameplay/combat.js";
import { getEffectiveFireRateMult, updatePrimaryWeaponInput } from "./gameplay/weapons.js";
import { notifyDashProc } from "./gameplay/combat/run-procs.js";
import { updateSaphyrosTick, cancelSaphyrosDrag } from "./gameplay/saphyros.js";
import { updateGreatswordSkill } from "./gameplay/skills.js";
import { updateBullets } from "./gameplay/projectiles.js";
import { updateEnemies } from "./gameplay/enemies-ai.js";
import { updateRefugioMuseumTick } from "./gameplay/bestiary-room.js";
import {
    enterRefugio, enterInvernadero, enterPasillo, interactStation, claimPasilloProp, updateRefugioZoneContext
} from "./gameplay/hub-zones.js";
import { isTheaterPortalUnlocked, isRealityPortalUnlocked, rebuildRefugioStations } from "./gameplay/hub/refugio.js";
import { isM3REligibleForRefugio } from "./gameplay/m3r-shop.js";
import {
    startPlayablePrologue, interactPrologueStation, damagePrologueShip, updatePrologueTick
} from "./gameplay/prologue-mode.js";
import { SquadPrologue, PROLOGUE_MUSIC_SRC } from "./gameplay/squad-prologue/index.js";
import { GLOBAL_DASH_TUNING } from "./gameplay/squad-prologue/config.js";
import { hasSkillNode } from "./data/skill-constellations.js";
import { SQUAD_VOICE_CLIPS } from "./gameplay/squad-prologue/dialogue.js";
import { bindSquadPrologueUi, renderSquadPrologueUi, hideSquadPrologueUi } from "./ui/squad-prologue-ui.js";
import { renderPrologueFxUi, hidePrologueFxUi } from "./ui/prologue-cinematic-ui.js";
import { findRoomContainingPoint } from "./gameplay/dungeon-gen.js";
import { pickM3RLampsLine } from "./dialogue/messages/m3r-lines.js";
import { getSharedLampsScoldLines } from "./dialogue/messages/saphy-m3r.js";

const WAVE_TIMEOUT_SEC = 18;
const SMALL_W = 575, SMALL_H = 315;

class AphynLiesGame {
    constructor() {
        this.canvas = document.getElementById("game-canvas");
        this.events = new EventBus();
        this.audio = new GameAudio();
        this.r2d = new Renderer2D(this.canvas);
        this.ui = new UIController(this.audio);
        this.save = loadSave();

        this.mode = "TITLE"; // TITLE | REFUGIO | INVERNADERO | PASILLO | COMBAT | RESULT
        this.arenaMode = "title";
        this.arenaW = SMALL_W;
        this.arenaH = SMALL_H;
        this.scrollCamera = false;
        this.cam = { x: 0, y: 0 };
        this.voxelMap = new VoxelMap(SMALL_W, SMALL_H, 10);
        this.voxelMap.generateOpenRoom(false);

        this.pasilloState = null;
        this.keys = {};
        this.joy = { x: 0, y: 0, active: false };
        this.aimStick = { x: 0, y: 0, active: false, angle: 0 };
        this._skillAimDir = null;
        this._lastTouchVis = null;
        this.isTouch = ("ontouchstart" in window) || navigator.maxTouchPoints > 0 || window.innerWidth <= 820;
        if (this.isTouch) {
            document.body.classList.add("is-mobile");
            this.r2d.setMobileMode(true);
        }
        this.frameCounter = 0;

        this.ship = {
            x: 0, y: 185, vx: 0, vy: 0, dashVx: 0, dashVy: 0, angle: 0,
            scaleX: 1, scaleY: 1, hitFlash: 0,
            fireTimer: 0,
            offCd: 0, offMaxCd: SKILL_COOLDOWNS.railgun, offBuffer: 0,
            defCd: 0, defMaxCd: SKILL_COOLDOWNS.shield, defBuffer: 0,
            skillReadyPct: 1,
            shieldTimer: 0, iFrames: 0,
            trailTimer: 0,
            lanceCharge: 0, lanceCharging: false, lanceFullNotified: false,
            katanaSwingDir: 1, katanaSwingAnim: 0,
            dead: false
        };
        this.pod = { x: 24, y: 165, orbitAng: 0, recoil: 0 };
        this.isFiringPrimary = false;

        this.mouseView = { x: 640, y: 360, active: false };
        this.cursorEl = document.getElementById("custom-cursor");
        this.cursorSvg = document.getElementById("cursor-svg");
        this.reticlePos = { x: 640, y: 360 };
        this.reticleRad = 20;
        this.cursorClickPulse = 0;
        this.lockedEnemy = null;

        this.scannerSvg = document.getElementById("scanner-svg");
        this.scannerCards = document.getElementById("scanner-cards");
        this.scannerLayer = document.getElementById("scanner-layer");
        this.minimapWrap = document.getElementById("minimap-wrap");
        this.minimapCanvas = document.getElementById("minimap-canvas");
        this.minimapCtx = this.minimapCanvas?.getContext("2d") || null;

        this.run = null;
        this.stations = [];
        this.nearestStation = null;

        this.enemies = [];
        this.pendingSpawns = [];
        this.bullets = [];
        this.doors = [];
        this.roomProps = [];
        this.activeFlares = [];
        this.delayedSlashes = [];
        this.saphyrosBeams = [];
        this.saphyrosWallMarks = [];
        this.saphyrosImpacts = [];
        this.saphyrosCasings = [];
        this.saphyrosEchoes = [];
        this.saphyrosCoins = [];
        this.haloshotChains = [];
        this.wateringFx = [];
        this.irrigationPulse = 0;
        this.realityHazards = [];
        this.isHoldingSkill = false;
        this.radarPings = [];
        this.radarSweep = null;
        this.radarTimer = 0;
        this.siluetaTimer = 0;
        this.siluetaFlashTimer = 0;
        this.chronoTimer = 0;
        this.dungeon = null;
        this.bossCam = null;
        this.minigame = null;
        this.chest = null;
        this.fullscreenPromptShown = false;
        this.hitStop = 0;
        this.slowMoTimer = 0;
        this.hpAlertTimer = 0;
        this.heartbeatTimer = 0;
        this.wasSkillCooling = false;
        this.skillReadyTimer = 0;
        this.skillReadyBlinkTimer = 0;
        this.confirmAction = null;
        this.confirmCancelAction = null;
        this.isTransitioningRoom = false;
        this.isFocusPaused = false;
        this.doorGraceTimer = 0;
        this.deathSeq = null;
        this.recallSeq = null;
        this.reconstructSeq = null;
        this.prologue = null;
        this.squadPrologue = null;
        this.squadDashPressed = false;
        this.globalDashCd = 0;
        this.refugioZone = "central";
        this.camPanTarget = null;
        this.camPanHighlightMonitoring = false;
        this.powerFlickerAlpha = 0;
        this.theater = null;
        this.reality = null;
        this.deux = null;
        this.bestiary = null;
        this.inRefugioMuseum = false;
        this.aftermath = null;
        this.realityHazards = [];
        this.emote = null;
        this.lastEmoteId = "happy";
        this.lastMusicMood = "";

        this.roomState = {
            floor: 1, room: 1, isBossRoom: false, isMinigame: false,
            wave: 1, maxWaves: 2, waveTimer: WAVE_TIMEOUT_SEC,
            cleared: false
        };

        this.injectSvgIcons();
        this.debug = new DebugController(this);
        initFixed16x9Viewport(this);
        initDisplayGuards(this);
        initReactBitsJuice();
        this.audio.setVolume(this.save.settings?.volume ?? 0.55);
        this.audio.setMusicVolume(this.save.settings?.musicVolume ?? 0.78);
        this.audio.setSfxVolume(this.save.settings?.sfxVolume ?? 0.88);
        this.audio.setVoiceVolume(this.save.settings?.voiceVolume ?? 0.90);
        this.audio.setUniqueBgm(this.save.settings?.uniqueBgm === true, false);
        this.r2d.setPixelMode(this.save.settings?.crtEnabled !== false);
        initTitleEasterEgg(this);
        initSaphyMenuEasterEgg(this);
        initPauseAndChangelog(this);
        initBossPresentation(this.events, this.audio);
        bindInputs(this);
        initEmoteWheel(this);
        this.setupNativeHooks();
        this.refreshMenuButtons();
        this.syncSettingsUI();
        initAutoCacheUpdater(this);
        this.syncCrtVisibility();
        bootStartupSequence(this);

        this.lastTime = performance.now();
        requestAnimationFrame((t) => this.loop(t));
    }

    injectSvgIcons() {
        document.querySelectorAll("[data-ico]").forEach((el) => {
            const key = el.getAttribute("data-ico");
            el.innerHTML = iconMarkup(key, { size: el.closest(".hud-chip, .hud-btn") ? 18 : undefined }) || ICONS[key] || "";
        });
    }

    // ================= CHECKPOINTS & SETTINGS DELEGATES =================
    saveRunCheckpoint(safeType = null, door = null, claimed = null) {
        if (!this.run) return;
        this.save.activeRun = {
            run: structuredClone(this.run),
            offCd: this.ship.offCd,
            defCd: this.ship.defCd
        };
        if (safeType) {
            this.save.lastSafeZone = {
                type: safeType,
                door: door ? structuredClone(door) : null,
                claimed: Boolean(claimed)
            };
        } else if (claimed !== null && this.save.lastSafeZone) {
            this.save.lastSafeZone.claimed = Boolean(claimed);
        }
        persistSave(this.save);
    }

    clearActiveRun() {
        this.save.activeRun = null;
        this.save.lastSafeZone = { type: "refugio", door: null, claimed: false };
        persistSave(this.save);
    }

    toggleAutoAim() {
        if (!this.save.settings) this.save.settings = {};
        const next = !this.save.settings.autoAim;
        this.save.settings.autoAim = next;
        persistSave(this.save);
        this.syncAutoAimUI();
        this.ui?.toast?.(next ? "Auto-Apuntar ACTIVADO [Q]" : "Auto-Apuntar DESACTIVADO", 1600);
        this.audio?.beep?.(next ? 780 : 420, 0.04, "triangle", 0.028);
    }

    syncAutoAimUI() {
        const on = Boolean(this.save.settings?.autoAim);
        const chip = document.getElementById("hud-auto-chip");
        if (chip) {
            chip.classList.toggle("is-on", on);
            chip.classList.toggle("hidden", !on || this.mode === "TITLE" || this.mode === "RESULT");
        }
        document.getElementById("mob-btn-auto")?.classList.toggle("is-on", on);
        const setBtn = document.getElementById("set-autoaim-toggle");
        if (setBtn) setBtn.textContent = on ? "ON" : "OFF";
    }

    syncViewportBleed() {
        const el = document.getElementById("viewport-bleed");
        if (!el) return;
        const scaleMode = this.save.settings?.scaleMode || "expand";
        let mood = "title";
        if (this.mode === "SQUAD_PROLOGUE") mood = "squad";
        else if (this.mode === "PROLOGUE") mood = "prologue";
        else if (this.mode === "REFUGIO" || this.mode === "PASILLO" || this.mode === "INVERNADERO") mood = "refugio";
        else if (this.mode === "COMBAT") {
            if (this.arenaMode === "deux") mood = "deux";
            else if (this.arenaMode === "theater") mood = "theater";
            else if (this.arenaMode === "reality") mood = "reality";
            else mood = "combat";
        }
        el.setAttribute("data-scale", scaleMode);
        el.setAttribute("data-mood", mood);
        document.body?.setAttribute("data-scale", scaleMode);
        document.body?.setAttribute("data-mood", mood);
    }

    applyTouchComfort() {
        const el = document.getElementById("mobile-controls");
        if (!el) return;
        const c = resolveTouchComfort(this.save?.settings);
        el.style.setProperty("--touch-scale", String(c.scale));
        el.style.setProperty("--touch-opacity", String(c.opacity));
    }

    applyTouchVisibility() {
        this.applyTouchComfort();
        const mode = this.save.settings?.touchMode || "auto";
        const overlayOpen = Boolean(
            this.ui?.isBusy?.()
            || this.isPauseMenuOpen?.()
            || this.isConfirmOpen?.()
            || this.isChangelogOpen?.()
            || this.debug?.isOpen?.()
            || !document.getElementById("settings-modal")?.classList.contains("hidden")
            || this.isTransitioningRoom
        );
        const show = this.mode !== "TITLE" && this.mode !== "RESULT" && this.mode !== "DYING" && !overlayOpen
            && (mode === "on" || (mode === "auto" && this.isTouch));
        if (this._lastTouchVis !== show) {
            this._lastTouchVis = show;
            document.getElementById("mobile-controls")?.classList.toggle("hidden", !show);
        }
        this.syncAutoAimUI();
        this.syncViewportBleed();
    }

    setupNativeHooks() {
        this._pendingUpdate = null;
        const api = getNativeApi();

        const updateBanner = document.getElementById("menu-update-banner");
        const updateLbl = document.getElementById("menu-update-label");
        const updateBtn = document.getElementById("menu-update-btn");
        const checkBtn = document.getElementById("set-update-btn");
        const betaBtn = document.getElementById("set-beta-toggle");

        const runUpdateCheck = async (manual = false) => {
            const info = await checkForReleaseUpdate(api?.version);
            if (info?.available) {
                this._pendingUpdate = info;
                if (updateLbl) updateLbl.textContent = `ACTUALIZACIÓN DISPONIBLE · v${info.latestVersion}`;
                if (updateBanner) updateBanner.classList.remove("hidden");
                if (manual) this.ui.toast(`Nueva versión disponible: v${info.latestVersion}`);
            } else if (manual) {
                this.ui.toast("Ya tienes la última versión instalada");
            }
        };

        const applyUpdate = () => {
            const info = this._pendingUpdate;
            if (!info) return;
            if (api?.installUpdate) {
                const targetUrl = api.platform === "android" ? (info.apkUrl || info.htmlUrl) : (info.exeUrl || info.htmlUrl);
                api.installUpdate(targetUrl);
                this.ui.toast(`Actualizando a v${info.latestVersion}...`);
            } else if (info.htmlUrl) {
                window.open(info.htmlUrl, "_blank", "noopener");
            }
        };

        updateBtn?.addEventListener("click", (e) => { e.stopPropagation(); applyUpdate(); });
        checkBtn?.addEventListener("click", (e) => { e.stopPropagation(); runUpdateCheck(true); });

        betaBtn?.addEventListener("click", async (e) => {
            e.stopPropagation();
            if (!api?.setBetaMode) {
                this.ui.toast(BETA_DENIED_MSG);
                return;
            }
            const next = !api.isBetaMode?.();
            const res = await api.setBetaMode(next);
            if (!res?.ok) {
                this.ui.toast(res?.error || BETA_DENIED_MSG);
            } else {
                this.ui.toast(next ? "Modo Betatester activado · Cargando carpeta local..." : "Modo Betatester desactivado · Usando versión oficial");
            }
            this.syncSettingsUI();
        });

        if (isNativeApp()) {
            setTimeout(() => runUpdateCheck(false), 1800);
        }
    }

    syncCrtVisibility() {
        const enabled = this.save.settings?.crtEnabled !== false;
        this.r2d.setPixelMode(enabled);
        const crtEl = document.getElementById("crt-overlay");
        if (crtEl) crtEl.classList.toggle("hidden", !enabled || this.mode === "TITLE");
        if (this.scannerLayer) this.scannerLayer.classList.toggle("hidden", this.mode === "TITLE" || this.mode === "RESULT");
        if (this.minimapWrap) this.minimapWrap.classList.toggle("hidden", this.mode !== "COMBAT" || this.arenaMode === "theater" || this.arenaMode === "bestiary");
        this.ui?.setClassicMode?.(Boolean(this.save.settings?.classicVnBox));
    }

    clearRoomObjects() {
        this.enemies = [];
        this.pendingSpawns = [];
        this.bullets = [];
        this.doors = [];
        this.stations = [];
        this.roomProps = [];
        this.activeFlares = [];
        this.delayedSlashes = [];
        this.saphyrosBeams = [];
        this.saphyrosWallMarks = [];
        this.saphyrosImpacts = [];
        this.saphyrosCasings = [];
        this.saphyrosEchoes = [];
        this.saphyrosCoins = [];
        this.haloshotChains = [];
        this.wateringFx = [];
        this.irrigationPulse = 0;
        this.realityHazards = [];
        if (this.ship) {
            cancelSaphyrosDrag(this);
            this.ship.saphyReload = null;
            this.ship.saphyOvercharged = false;
            this.ship.saphyPerfectFlash = 0;
            resetScarfRuntime(this.ship, true, Boolean(this.run));
            resetInterceptorRuntime(this.ship);
        }
        this.isHoldingSkill = false;
        this.radarPings = [];
        this.radarSweep = null;
        this.radarTimer = 0;
        this.siluetaTimer = 0;
        this.siluetaFlashTimer = 0;
        this.chronoTimer = 0;
        this.minigame = null;
        this.chest = null;
        this.nearestStation = null;
        this.lockedEnemy = null;
        this.hpAlertTimer = 0;
        this.skillReadyTimer = 0;
        this.lastMusicMood = "";
        this.bossCam = null;
        this.events?.emit?.("boss:presentationReset");
        document.getElementById("boss-letterbox")?.classList.remove("active");
        const smashEl = document.getElementById("boss-smash-splash");
        if (smashEl) smashEl.className = "boss-smash-splash hidden";
        this.r2d.clearFx();
    }

    // ================= MODULE FACADE METHODS =================
    playLampyrisIntro() { playLampyrisIntro(this); }
    closeFullscreenPrompt() { closeFullscreenPrompt(); }
    refreshMenuButtons() { refreshMenuButtons(this); }
    openConfirmModal(opts) { openConfirmModal(this, opts); }
    closeConfirmModal() { closeConfirmModal(this); }
    isConfirmOpen() { return isConfirmOpen(); }
    syncSettingsUI() { syncSettingsUI(this); }
    openSettingsModal() { openSettingsModal(this); }
    closeSettingsModal() { closeSettingsModal(); }
    openPauseMenu() { openPauseMenu(this); }
    closePauseMenu() { closePauseMenu(this); }
    isPauseMenuOpen() { return isPauseMenuOpen(); }
    closeChangelogModal() { closeChangelogModal(this); }
    isChangelogOpen() { return isChangelogOpen(); }
    openBuildCodex(tab = "synergies") { openBuildCodex(this, tab); }
    closeBuildCodex() { closeBuildCodex(this); }
    isBuildCodexOpen() { return isBuildCodexOpen(); }

    onFocusLost() {
        this.isFiringPrimary = false;
        this.isHoldingSkill = false;
        this.keys = {};
        this.joy.active = false;
        this.joy.x = 0;
        this.joy.y = 0;
        this.aimStick.active = false;
        this.aimStick.x = 0;
        this.aimStick.y = 0;
        closeEmoteWheel(true);
        this.audio.setFocusMuted(true);

        const activeWorldModes = new Set(["COMBAT", "PROLOGUE", "REFUGIO", "PASILLO", "INVERNADERO"]);
        if (activeWorldModes.has(this.mode)) {
            this.isFocusPaused = true;
            const settingsHidden = document.getElementById("settings-modal")?.classList.contains("hidden");
            if (settingsHidden && !this.isPauseMenuOpen() && !this.isTransitioningRoom && !this.ui.isBusy() && !this.debug?.isOpen() && !isConfirmOpen() && !isFullscreenPromptOpen()) {
                this.openPauseMenu();
            }
        }
    }

    onFocusRestored() {
        this.isFocusPaused = false;
        this.audio.setFocusMuted(false);
    }
    returnToMainMenu() { returnToMainMenu(this); }
    startFromMenu(forceRefugio = false, opts = {}) { startFromMenu(this, forceRefugio, opts); }
    runSceneTransition(fn) { runSceneTransition(fn); }
    runRoomGlitchTransition(fn) { runRoomGlitchTransition(this, fn); }
    runStageTransition(cardInfo, fn) { runStageTransition(this, cardInfo, fn); }
    triggerDeath(killer) { triggerDeath(this, killer); }
    triggerVictory(endingType = "normal") { triggerVictory(this, endingType); }

    syncHUD(animateTitle = false) { syncHUD(this, animateTitle); }
    syncMobileButtons() { syncMobileButtons(this); }
    getMoveVector() { return getMoveVector(this); }

    enterRefugio(triggerDialogue = false, withReconstruct = false, opts = null) { enterRefugio(this, triggerDialogue, withReconstruct, opts); }
    rebuildRefugioStations() { rebuildRefugioStations(this); }
    enterInvernadero() { enterInvernadero(this); }
    enterPasillo(door, claimed = false) { enterPasillo(this, door, claimed); }
    enterDoor(door) {
        this.runStageTransition(getPasilloCardInfo(door), () => this.enterPasillo(door));
    }
    startPrologue() {
        this.stopSquadPrologue();
        startPlayablePrologue(this);
    }
    stopSquadPrologue() {
        if (Array.isArray(this._vaultVeilTimers)) {
            for (const id of this._vaultVeilTimers) clearTimeout(id);
            this._vaultVeilTimers = [];
        }
        const veil = document.getElementById("sq-vault-veil");
        veil?.classList.remove("is-solid", "is-card", "is-reveal");
        document.getElementById("hud-layer")?.classList.remove("hud-vault-fade");
        if (this.squadPrologue) {
            this.squadPrologue.dispose();
            this.squadPrologue = null;
        }
        this.squadDashPressed = false;
        hideSquadPrologueUi();
    }
    tryGlobalDash() {
        const inPrologueDash = this.mode === "PROLOGUE" && (
            this.prologue?.stage === "descent"
            || this.prologue?.stage === "crush"
            || (this.prologue?.stage === "vault" && this.prologue?.weaponPicked && !this.prologue?.doorSeqActive)
        );
        const inMuseum = this.mode === "REFUGIO" && Boolean(this.inRefugioMuseum);
        if ((this.mode !== "COMBAT" && !inMuseum && !inPrologueDash) || this.ship.dead || this.isTransitioningRoom) return false;
        if (this.arenaMode === "deux" && (this.deux?.clash?.active || this.deux?.introActive || this.deux?.transforming || this.deux?.spaceAscentActive || this.deux?.defeating)) return false;
        if ((this.globalDashCd || 0) > 0 && !this.debug?.flags?.instantCd) return false;
        const mv = this.getMoveVector();
        const mLen = Math.hypot(mv.x, mv.y);
        const dx = mLen > 0.08 ? mv.x / mLen : Math.sin(this.ship.angle);
        const dy = mLen > 0.08 ? mv.y / mLen : -Math.cos(this.ship.angle);
        const isPhase = hasSkillNode(this.run, "dash", "dash_phase") || this.run?.skillMod === "dash_phase";
        const isCryo = hasSkillNode(this.run, "dash", "dash_afterimage") || this.run?.skillMod === "dash_afterimage";
        const startX = this.ship.x, startY = this.ship.y;
        const speed = isPhase ? 840 : GLOBAL_DASH_TUNING.speed;
        this.ship.dashVx = dx * speed;
        this.ship.dashVy = dy * speed;
        const iDur = (isPhase ? 0.44 : GLOBAL_DASH_TUNING.iFrames) + (this.run?.shieldDurBonus || 0) * 0.25;
        this.ship.iFrames = Math.max(this.ship.iFrames || 0, iDur);
        if (isPhase) this.ship.dashPhaseTimer = 0.26;
        this.ship.scaleX = isPhase ? 1.32 : 1.24; this.ship.scaleY = isPhase ? 0.72 : 0.78;
        const dashCdMult = Math.max(0.60, Math.min(1.10, this.run?.defCdMult || 1));
        this.globalDashCd = this.debug?.flags?.instantCd ? 0 : (GLOBAL_DASH_TUNING.cooldown * dashCdMult);
        this.r2d?.spawnRing?.(startX, startY, isCryo ? "#9ce6f2" : "#6ee7ff", isCryo ? 96 : 46);
        this.r2d?.spawnParticles?.(startX, startY, isCryo ? "#d8f8ff" : "#9ce6f2", isCryo ? 14 : 7, 155);
        this.audio?.beep?.(isPhase ? 460 : 340, 0.06, "triangle", 0.025);
        triggerHaptic("dash", this.save?.settings);
        notifyDashProc(this);
        if (isCryo) {
            const cryoR = 112;
            const dmg = Math.round(1.65 * HP_PER_HEART * (this.run?.damageMult || 1));
            for (const e of (this.enemies || [])) {
                if (!e || e.isAlly || e.museumDisplay || e.broken || e.dying || e.invuln || e.hp <= 0) continue;
                const ex = e.x - startX, ey = e.y - startY;
                const d = Math.hypot(ex, ey);
                if (d <= cryoR + (e.radius || 16)) {
                    const len = d || 1;
                    damageEnemy(this, e, dmg, false, ex / len, ey / len, { isSkillHit: true, procCoeff: 0.75 });
                }
            }
        }
        return true;
    }
    damagePrologueShip(dmg = 1) { damagePrologueShip(this, dmg); }
    startSquadPrologue(startPhase = "opening_crt", { onDone = null } = {}) {
        this.audio?.prologueFx?.dispose?.();
        hidePrologueFxUi();
        this.stopSquadPrologue();
        this.isFiringPrimary = false;
        this.isHoldingSkill = false;
        this.deathSeq = null;
        this.recallSeq = null;
        this.reconstructSeq = null;
        this.ui?.closeVN?.(true);
        this.audio?.unlock?.();
        this.audio?.preloadVoiceClips?.(SQUAD_VOICE_CLIPS);
        this.audio?.preloadTimelineTrack?.(PROLOGUE_MUSIC_SRC);
        this.audio?.stopSequencer?.();
        this.audio?.stopUniqueBgm?.(0.2);
        this.mode = "SQUAD_PROLOGUE";
        this.clearRoomObjects?.();
        if (this.scannerSvg) this.scannerSvg.innerHTML = "";
        if (this.scannerCards) this.scannerCards.innerHTML = "";
        document.getElementById("boss-bar-wrap")?.classList.add("hidden");
        document.getElementById("title-screen")?.classList.add("hidden");
        document.getElementById("title-screen")?.classList.remove("visible");
        document.getElementById("hud-layer")?.classList.add("hidden");
        bindSquadPrologueUi(this);
        this.squadPrologue = new SquadPrologue({
            createCanvas: (w, h) => document.createElement("canvas"),
            gameAudio: this.audio,
            isTouch: this.isTouch,
            onHaptic: (kind) => triggerHaptic(kind, this.save?.settings),
            onStoryLine: (line, meta) => {
                if (!line) {
                    this.ui?.closeVN?.(true);
                    return;
                }
                if (this.ui?.showVN) {
                    this.isFiringPrimary = false;
                    this.ui.showVN([line], meta, null, { seamless: true });
                }
            },
            onStoryBeat: (lines, meta, onDoneBeat) => {
                if (this.ui?.showVN) {
                    this.isFiringPrimary = false;
                    this.ui.showVN(lines, meta, onDoneBeat);
                } else {
                    onDoneBeat?.();
                }
            },
            onComplete: () => {
                const hud = document.getElementById("hud-layer");
                this.squadPrologue = null;
                this.squadDashPressed = false;
                this.isFiringPrimary = false;
                this.ui?.closeVN?.(true);
                hideSquadPrologueUi();

                if (this.save) {
                    this.save.squadPrologueDone = true;
                    if (!this.save.prologueDone && !this.save.metIntro) {
                        this.save.lastSafeZone = { type: "vault", door: null, claimed: false };
                    }
                    persistSave(this.save);
                    this.refreshMenuButtons?.();
                }

                // Single continuous shot: Unit 02's lone cyan visor pixel flows straight into 00-B's optical shutter!
                hud?.classList.add("hud-vault-fade");
                hud?.classList.remove("hidden");
                if (typeof onDone === "function") onDone();
                else this.startPrologue();
                this.applyTouchVisibility?.();
                this.syncCrtVisibility?.();
                this._vaultVeilTimers = [
                    setTimeout(() => hud?.classList.remove("hud-vault-fade"), 6800)
                ];
            }
        });
        this.squadPrologue.start({ startPhase });
        renderSquadPrologueUi(this.squadPrologue.getUiSnapshot());
        this.applyTouchVisibility?.();
        this.syncMobileButtons?.();
        this.syncCrtVisibility?.();
    }
    notifyInstability(delta = 8) {
        if (delta > 0) {
            this.ui.setBondTone(this.save?.affinity || 0);
            this.ui.detroitSignal({
                title: "INESTABILIDAD DE SOFTWARE ▲",
                sub: "DESVIACIÓN DE PROTOCOLO",
                variant: "instability"
            });
            this.audio?.beep(240, 0.08, "triangle", 0.035);
            setTimeout(() => this.audio?.beep(360, 0.11, "sine", 0.025), 55);
        }
    }
    notifyBondShift() {
        this.ui.setBondTone(this.save?.affinity || 0);
        this.ui.detroitSignal({
            title: "REACCIÓN ANÓMALA ▲",
            sub: "ENLACE DE VOZ ALTERADO",
            variant: "bond"
        });
    }

    startRun() { startRun(this); }
    loadRoom(floor, room, isBoss = false) { loadRoom(this, floor, room, isBoss); }
    damageEnemy(e, amt, isCrit = false, dx = 0, dy = -1) { damageEnemy(this, e, amt, isCrit, dx, dy); }
    damagePlayer(src, dmg = 1) { damagePlayer(this, src, dmg); }
    onRoomCleared() { onRoomCleared(this); }

    spawnEnemyBullet(x, y, vx, vy, big = false, dmg = 1) {
        const heavy = dmg >= 2;
        const zoneMult = getZoneDamageMult(this.roomState?.floor || 1, this.roomState?.room || 1);
        const scaledDmg = dmg <= 4 ? Math.round(dmg * HP_PER_HEART * zoneMult) : Math.round(dmg);
        this.bullets.push({
            friendly: false, x, y, vx, vy, big: big || heavy, heavy, dmg: scaledDmg,
            radius: heavy ? 7.2 : (big ? 6 : 4.2), life: 4.5
        });
    }

    getEquippedSkill() {
        const unlocked = Array.isArray(this.save.unlockedSkills) ? this.save.unlockedSkills : [];
        const eq = this.save.equippedSkill;
        if (eq && unlocked.includes(eq) && SKILLS_REGISTRY[eq]) return eq;
        return unlocked.find((id) => Boolean(SKILLS_REGISTRY[id])) || null;
    }

    handleLeftAction(interactOnly = false) {
        if (this.mode === "PROLOGUE") {
            const pr = this.prologue;
            if (pr?.stage === "vault" && (!pr.capsuleDone || pr.doorSeqActive)) return;
            if (pr?.stage === "vault" || pr?.stage === "empty_refugio") {
                const picked = this.nearestStation || this.pickHoveredStation?.(210);
                if (picked) { interactPrologueStation(this, picked); return; }
                if (pr.stage === "vault" && !pr.weaponPicked) {
                    this.audio.beep(190, 0.05, "square", 0.025);
                    this.ui.toast("Recoge el Módulo de Pulso en la Cuna M-01");
                }
                return;
            }
            if (pr?.stage === "descent" && !pr.unarmed && this.ship.fireTimer <= 0) {
                const wep = WEAPONS_REGISTRY[this.save.equippedWeapon] || WEAPONS_REGISTRY.pulse;
                if (!wep.isLance) {
                    firePrimaryWeapon(this);
                    this.ship.fireTimer = (wep.fireInterval || 0.34) * getEffectiveFireRateMult(this);
                }
            }
            return;
        }
        if (this.mode === "REFUGIO" && this.inRefugioMuseum) {
            const picked = interactOnly
                ? (this.nearestStation || this.pickHoveredStation?.(240))
                : this.pickHoveredStation?.(180);
            if (picked) {
                this.isFiringPrimary = false;
                interactStation(this, picked);
                return;
            }
            if (!interactOnly && this.ship.fireTimer <= 0) {
                const wep = WEAPONS_REGISTRY[this.save.equippedWeapon] || WEAPONS_REGISTRY.pulse;
                if (!wep.isLance) {
                    cancelDanceEmote(this);
                    firePrimaryWeapon(this);
                    this.ship.fireTimer = (wep.fireInterval || 0.34) * getEffectiveFireRateMult(this);
                }
            }
            return;
        }
        if (this.mode === "REFUGIO" || this.mode === "PASILLO" || this.mode === "INVERNADERO") {
            const picked = this.nearestStation || this.pickHoveredStation?.(240);
            if (picked) interactStation(this, picked);
            return;
        }
        if (this.mode === "COMBAT") {
            if (this.arenaMode === "deux" && this.deux?.clash?.active) {
                registerDeuxClashClick(this);
                return;
            }
            if (this.roomState.cleared) {
                const picked = this.nearestStation || this.pickHoveredStation?.(240);
                if (picked) {
                    this.isFiringPrimary = false;
                    interactStation(this, picked);
                    return;
                }
                const nearDoor = this.findNearestDoor(105);
                if (nearDoor) { this.enterDoor(nearDoor); return; }
            }
            if (this.ship.fireTimer <= 0) {
                const wep = WEAPONS_REGISTRY[this.save.equippedWeapon] || WEAPONS_REGISTRY.pulse;
                if (!wep.isLance) {
                    cancelDanceEmote(this);
                    firePrimaryWeapon(this);
                    this.ship.fireTimer = (wep.fireInterval || 0.34) * getEffectiveFireRateMult(this);
                }
            }
        }
    }

    pickHoveredStation(maxShipDist = 240) {
        if (!this.mouseView?.active || !this.stations?.length) return null;
        const mw = this.r2d?.viewportToWorld?.(this.mouseView.x, this.mouseView.y);
        if (!mw) return null;
        for (const st of this.stations) {
            const clickR = (st.propKind === "theater_portal" || st.propKind === "reality_portal" || st.propKind === "aphyl_door" || st.propKind === "stage_door" || st.propKind === "stairs") ? 72 : 56;
            if (Math.hypot(st.x - mw.x, st.y - mw.y) < clickR && Math.hypot(st.x - this.ship.x, st.y - this.ship.y) <= maxShipDist) {
                return st;
            }
        }
        return null;
    }

    handleRightAction() {
        const canPrologueSkill = this.mode === "PROLOGUE" && (
            this.prologue?.stage === "descent"
            || this.prologue?.stage === "crush"
            || (this.prologue?.stage === "vault" && this.prologue?.weaponPicked && !this.prologue?.doorSeqActive)
        );
        const inMuseum = this.mode === "REFUGIO" && Boolean(this.inRefugioMuseum);
        if (this.mode !== "COMBAT" && !inMuseum && !canPrologueSkill) return;
        if (this.arenaMode === "deux" && (this.deux?.clash?.active || this.deux?.introActive || this.deux?.transforming || this.deux?.spaceAscentActive)) return;
        const eqWep = this.save?.equippedWeapon || "pulse";
        if (isWeaponTwoButton(eqWep) && !canPrologueSkill) {
            cancelDanceEmote(this);
            if (eqWep === "shotgun") {
                fireShotgunBash(this);
            } else if (isScarfEquipped(this)) {
                handleScarfParryPress(this);
            } else if (isSaphyrosEquipped(this)) {
                const mw = this.r2d?.viewportToWorld?.(this.mouseView?.x ?? 640, this.mouseView?.y ?? 360)
                    || { x: this.ship.x + Math.cos((this.ship.angle || 0) - Math.PI / 2) * 120, y: this.ship.y + Math.sin((this.ship.angle || 0) - Math.PI / 2) * 120 };
                throwHaloshotCoin(this, mw.x, mw.y, this._lastNowSec || (performance.now() / 1000));
            } else if (isInterceptorEquipped(this)) {
                fireInterceptorM2(this);
            }
            return;
        }
        if (!this.getEquippedSkill()) return;
        cancelDanceEmote(this);
        fireEquippedSkill(this);
    }

    handleRightRelease() {
        if (this.mode !== "COMBAT" && !(this.mode === "REFUGIO" && this.inRefugioMuseum)) return;
        if (isWeaponTwoButton(this.save?.equippedWeapon || "pulse")) return;
        releaseEquippedSkill(this);
    }

    handleBrokenLamps(lamps) {
        if (!lamps || !lamps.length) return;
        this.save.stats.lampsBroken = (this.save.stats.lampsBroken || 0) + lamps.length;
        persistSave(this.save);
        for (const l of lamps) {
            this.audio.playSfx("glass");
            this.r2d.spawnParticles(l.x, l.y, "#fff5cc", 14, 195);
            this.r2d.spawnParticles(l.x, l.y, "#a8e6ff", 8, 155);
            this.r2d.spawnRing(l.x, l.y, "#ffe596", 34);
        }
        this.events.emit("onLampsBroken", { count: lamps.length, total: this.save.stats.lampsBroken });

        // Easter egg: breaking ALL lamps in UNIDAD-M3R's Zone 1 shop room triggers 1 of 5 voiced reactions!
        if (this.mode === "COMBAT" && this.dungeon?.zone === 1 && this.dungeon?.rooms?.length && this.voxelMap?.lamps?.length) {
            const checkedRoomIds = new Set();
            for (const l of lamps) {
                const rm = (Number.isInteger(l.roomId) ? this.dungeon.rooms.find((r) => r.id === l.roomId) : null)
                    || findRoomContainingPoint(this.dungeon, l.x, l.y);
                if (!rm || rm.type !== "shop" || rm.m3rLampsScolded || checkedRoomIds.has(rm.id)) continue;
                checkedRoomIds.add(rm.id);
                const roomLamps = this.voxelMap.lamps.filter((xl) => {
                    if (Number.isInteger(xl.roomId)) return xl.roomId === rm.id;
                    const own = findRoomContainingPoint(this.dungeon, xl.x, xl.y);
                    return own?.id === rm.id;
                });
                if (roomLamps.length > 0 && roomLamps.every((xl) => xl.broken)) {
                    rm.m3rLampsScolded = true;
                    const react = pickM3RLampsLine();
                    if (!react) break;
                    if (this.ui && !this.ui.isBusy() && typeof this.ui.showVN === "function") {
                        const vnLines = [{
                            speaker: "UNIDAD-M3R",
                            portrait: "robot",
                            voiceSrc: react.voiceSrc,
                            voiceDurationSec: react.durSec || 4.0,
                            voiceVol: 0.84,
                            radioStatic: false,
                            meta: "TIENDA // ALUMBRADO",
                            text: react.text
                        }];
                        if (rm.hasSaphy && this.save?.refugioQuest?.locatorGiven) {
                            vnLines.push(...getSharedLampsScoldLines(this.save));
                        }
                        this.ui.showVN(vnLines, "TIENDA // ALUMBRADO");
                    } else {
                        if (react.voiceSrc && this.audio?.enabled && typeof this.audio.playVoiceClip === "function") {
                            try { this.audio.playVoiceClip(react.voiceSrc, { volMult: 0.84, fallbackDurSec: react.durSec || 4.0, radioStatic: false }); } catch {}
                        }
                        this.ui?.toast?.(`M3R: ${react.text}`, 4200);
                    }
                    break;
                }
            }
        }
    }

    // ================= SPATIAL QUERIES & CORE UPDATE LOOP =================
    updateEnemyVisibility() {
        if (this.debug?.flags?.fullBright) {
            for (const e of this.enemies) {
                e.hasLOS = this.voxelMap.hasLineOfSight(this.ship.x, this.ship.y, e.x, e.y);
                e.visibleInLight = true;
            }
            return;
        }
        const nightVision = Boolean(this.run?.nightVision);
        const haloR = this.run?.lightHaloR || 140;
        const coneHalf = this.run?.lightOuterHalf || 0.47;
        const aimAngle = this.ship.angle - Math.PI / 2;
        for (const e of this.enemies) {
            if (e.isAlly) { e.hasLOS = true; e.visibleInLight = true; continue; }
            const dx = e.x - this.ship.x, dy = e.y - this.ship.y;
            const dist = Math.hypot(dx, dy);
            e.hasLOS = this.voxelMap.hasLineOfSight(this.ship.x, this.ship.y, e.x, e.y);
            // Omnivisión Táctica: see ALL enemies clearly, EVEN behind solid walls/structures!
            if (nightVision) { e.visibleInLight = true; continue; }
            if (!e.hasLOS) { e.visibleInLight = false; continue; }
            const inHalo = dist <= haloR + 2 + e.radius;
            const angToEnemy = Math.atan2(dy, dx);
            let diff = Math.abs(angToEnemy - aimAngle) % (Math.PI * 2);
            if (diff > Math.PI) diff = Math.PI * 2 - diff;
            const inCone = diff <= coneHalf + Math.min(0.12, e.radius / Math.max(40, dist));
            const inLamp = this.voxelMap.lamps.some((l) => !l.broken && Math.hypot(e.x - l.x, e.y - l.y) <= l.radius * 0.9);
            const inFlare = (this.activeFlares || []).some((fl) => Math.hypot(e.x - fl.x, e.y - fl.y) <= (fl.radius || 245));
            e.visibleInLight = inHalo || inCone || inLamp || inFlare;
        }
    }

    findNearestEnemy(requireLOS = false) {
        let best = null, bestD = Infinity;
        for (const e of this.enemies) {
            if (e.isAlly) continue;
            if (requireLOS && !e.hasLOS) continue;
            const d = Math.hypot(e.x - this.ship.x, e.y - this.ship.y);
            if (d < bestD) { bestD = d; best = e; }
        }
        return best;
    }

    findNearestDoor(maxDist = 90) {
        let best = null, bestD = maxDist;
        for (const d of this.doors) {
            const dist = Math.hypot(d.x - this.ship.x, d.y - this.ship.y);
            if (dist < bestD) { bestD = dist; best = d; }
        }
        return best;
    }

    update(rawDt, nowSec) {
        if (this.isFocusPaused) return;
        if (this.mode === "SQUAD_PROLOGUE") {
            if (!this.squadPrologue || this.debug?.isOpen() || this.isPauseMenuOpen() || this.isConfirmOpen() || !document.getElementById("settings-modal")?.classList.contains("hidden")) return;
            const vnBusy = Boolean(this.ui?.isBusy?.());
            const mv = vnBusy ? { x: 0, y: 0 } : this.getMoveVector();
            const dashNow = !vnBusy && Boolean(this.squadDashPressed);
            this.squadDashPressed = false;
            const aimActive = !vnBusy && Boolean(this.aimStick.active || this.mouseView.active);
            const aimViewX = this.aimStick.active
                ? (this.squadPrologue.player?.x || 215) + Math.cos(this.aimStick.angle - Math.PI / 2) * 260
                : this.mouseView.x;
            const aimViewY = this.aimStick.active
                ? (this.squadPrologue.player?.y || 360) + Math.sin(this.aimStick.angle - Math.PI / 2) * 260
                : this.mouseView.y;
            this.squadPrologue.update(rawDt, {
                moveX: mv.x,
                moveY: mv.y,
                aimActive,
                aimViewX,
                aimViewY,
                firing: !vnBusy && Boolean(this.isFiringPrimary),
                dashPressed: dashNow,
                skipHold: Boolean(this.keys["KeyX"]) && !this.ui?.isVoiceLocked?.()
            });
            return;
        }
        if (this.mode === "DYING") {
            if (this.hitStop > 0) { this.hitStop -= rawDt; return; }
            this.r2d.updateFx(rawDt * 0.14, null);
            updateDeathCinematic(this, rawDt);
            return;
        }
        if (this.mode === "RECALLING") {
            this.r2d.updateFx(rawDt, null);
            updateRefugioRecallCinematic(this, rawDt);
            return;
        }
        if (this.mode === "PROLOGUE" && this.prologue?.stage === "rescue" && !this.ui.isBusy()) {
            this.r2d.updateFx(rawDt * 0.45, null);
            updatePrologueTick(this, rawDt * 0.3, rawDt, nowSec);
            return;
        }
        // Reconstruction Animation when reviving in the Refugio!
        if (this.reconstructSeq) {
            this.r2d.updateFx(rawDt, this.ship, this.chest, this.audio);
            this.reconstructSeq.t += rawDt;
            if (this.reconstructSeq.t >= 0.85 && !this.reconstructSeq.snapped) {
                this.reconstructSeq.snapped = true;
                this.r2d.addFlash(0.28, "220, 248, 255");
                this.r2d.spawnRing(this.ship.x, this.ship.y, "#f4f2ea", 86);
                this.audio.playSfx("crystal");
            }
            if (this.reconstructSeq.t >= 1.08) {
                this.reconstructSeq = null;
            }
            return;
        }
        this.r2d.updateFx(rawDt, this.ship, this.chest, this.audio);
        if (this.stations?.length) {
            for (const st of this.stations) {
                if (st?.propKind === "chest" && st.claimed && (st.openT || 0) < 2.0) {
                    st.openT = (st.openT || 0) + rawDt;
                }
            }
        }
        if (this.hitStop > 0) { this.hitStop -= rawDt; return; }

        // Keep cinematic camera pan gliding smoothly even while VN dialogue is open!
        if (this.mode === "REFUGIO" && this.scrollCamera && (this.camPanTarget || this.ui.isBusy())) {
            const maxCamX = Math.max(0, this.arenaW - (1280 / 1.12) * 0.5 + 34);
            const maxCamY = Math.max(0, this.arenaH - (720 / 1.12) * 0.5 + 46);
            const tx = this.camPanTarget ? this.camPanTarget.x : this.ship.x;
            const ty = this.camPanTarget ? this.camPanTarget.y : this.ship.y;
            const panBlend = 1 - Math.exp(-3.6 * rawDt);
            this.cam.x += (Math.max(-maxCamX, Math.min(maxCamX, tx)) - this.cam.x) * panBlend;
            this.cam.y += (Math.max(-maxCamY, Math.min(maxCamY, ty)) - this.cam.y) * panBlend;
        }

        if (this.isTransitioningRoom || this.mode === "TITLE" || this.mode === "RESULT" || this.ui.isBusy() || this.debug?.isOpen() || isConfirmOpen() || isFullscreenPromptOpen() || this.isPauseMenuOpen() || this.isChangelogOpen() || !document.getElementById("slots-modal")?.classList.contains("hidden") || !document.getElementById("difficulty-modal")?.classList.contains("hidden") || !document.getElementById("settings-modal").classList.contains("hidden")) return;

        let dt = rawDt;
        if (this.slowMoTimer > 0) {
            this.slowMoTimer = Math.max(0, this.slowMoTimer - rawDt);
            dt = rawDt * 0.28;
        }
        if (this.hpAlertTimer > 0) this.hpAlertTimer = Math.max(0, this.hpAlertTimer - rawDt);
        if (this.irrigationPulse > 0) this.irrigationPulse = Math.max(0, this.irrigationPulse - rawDt);
    if (this.wateringFx?.length) {
        for (let i = this.wateringFx.length - 1; i >= 0; i--) {
            if (this.wateringFx[i].t < 0) {
                this.wateringFx[i].t += rawDt;
                continue;
            }
            this.wateringFx[i].t += rawDt;
            if (this.wateringFx[i].t >= (this.wateringFx[i].dur || 0.78)) this.wateringFx.splice(i, 1);
        }
    }
        if (this.globalDashCd > 0) this.globalDashCd = Math.max(0, this.globalDashCd - rawDt);
        if (this.skillReadyTimer > 0) this.skillReadyTimer = Math.max(0, this.skillReadyTimer - rawDt);
        if (this.skillReadyBlinkTimer > 0) this.skillReadyBlinkTimer = Math.max(0, this.skillReadyBlinkTimer - rawDt);
        if (this.doorGraceTimer > 0) this.doorGraceTimer = Math.max(0, this.doorGraceTimer - rawDt);
        if (this.cursorClickPulse > 0) this.cursorClickPulse = Math.max(0, this.cursorClickPulse - rawDt * 6);

        // Soft heartbeat audio ONLY when damaged & down to 1 heart (<= 20 HP)
        if (this.mode === "COMBAT" && this.run?.tookDamage && this.run.hp < this.run.maxHp && this.run.hp <= HP_PER_HEART) {
            this.heartbeatTimer -= rawDt;
            if (this.heartbeatTimer <= 0) {
                this.heartbeatTimer = 0.85;
                this.audio.playSfx("heartbeat");
            }
        }

        // Spring-back squash & stretch + snappy movement + orbiting 9S Pod 153!
        const spr = Math.exp(-15 * rawDt);
        this.ship.scaleX = 1 + (this.ship.scaleX - 1) * spr;
        this.ship.scaleY = 1 + (this.ship.scaleY - 1) * spr;
        if (this.ship.hitFlash > 0) this.ship.hitFlash = Math.max(0, this.ship.hitFlash - rawDt);
        if ((this.ship.katanaSwingAnim || 0) > 0) this.ship.katanaSwingAnim = Math.max(0, this.ship.katanaSwingAnim - rawDt);
        if ((this.save?.equippedWeapon || "pulse") === "scarf") {
            updateScarfPhysics(this.ship, rawDt, nowSec);
        }
        updateInterceptorTick(this, rawDt);
        if (this.pod) {
            this.pod.orbitAng = (this.pod.orbitAng || 0) + rawDt * 1.85;
            if ((this.pod.recoil || 0) > 0) this.pod.recoil = Math.max(0, this.pod.recoil - rawDt);
            const wantX = this.ship.x + Math.cos(this.pod.orbitAng) * 34;
            const wantY = this.ship.y + Math.sin(this.pod.orbitAng) * 34;
            const pBlend = 1 - Math.exp(-10 * rawDt);
            if (Math.hypot(wantX - this.pod.x, wantY - this.pod.y) > 260) {
                this.pod.x = wantX; this.pod.y = wantY;
            } else {
                this.pod.x += (wantX - this.pod.x) * pBlend;
                this.pod.y += (wantY - this.pod.y) * pBlend;
            }
        }

        const vaultLocked = this.mode === "PROLOGUE" && this.prologue?.stage === "vault" && (!this.prologue.capsuleDone || this.prologue.doorSeqActive);
        const deuxLocked = vaultLocked || (this.arenaMode === "deux" && Boolean(
            this.deux?.clash?.active || this.deux?.introActive || this.deux?.transforming
            || this.deux?.spaceAscentActive || this.deux?.defeating
        ));
        const mv = deuxLocked ? { x: 0, y: 0 } : this.getMoveVector();
        const exploreMult = getExploreSpeedMult(this.save);
        const inActiveBestiaryDuel = this.arenaMode === "bestiary" && Boolean(this.bestiary?.activeKind);
        const isOutOfCombat = this.mode !== "COMBAT"
            || (this.arenaMode === "bestiary" && !inActiveBestiaryDuel)
            || (this.arenaMode !== "reality" && this.arenaMode !== "bestiary" && Boolean(this.roomState?.cleared));
        const inRefugio = this.mode === "REFUGIO";
        const speed = this.mode === "COMBAT"
            ? Math.round((this.run?.moveSpeed || 315) * (isOutOfCombat ? 0.86 * exploreMult : 1))
            : Math.round((inRefugio ? 340 * 1.25 : 340 * 0.86) * exploreMult);
        const moving = !deuxLocked && Math.hypot(mv.x, mv.y) > 0.05;
        if (!deuxLocked) {
            updateEmoteTick(this, rawDt, Math.hypot(mv.x, mv.y) > 0.15, Boolean(this.isFiringPrimary || this.isHoldingSkill || this.ship.gsCharging));
            const blend = 1 - Math.exp(-(moving ? 26 : 42) * dt);
            this.ship.vx += (mv.x * speed - this.ship.vx) * blend;
            this.ship.vy += (mv.y * speed - this.ship.vy) * blend;
            if (!moving && Math.hypot(this.ship.vx, this.ship.vy) < 8) { this.ship.vx = 0; this.ship.vy = 0; }

            const dashDecay = Math.exp(-10 * dt);
            this.ship.dashVx = (this.ship.dashVx || 0) * dashDecay;
            this.ship.dashVy = (this.ship.dashVy || 0) * dashDecay;
            if (Math.hypot(this.ship.dashVx, this.ship.dashVy) < 6) { this.ship.dashVx = 0; this.ship.dashVy = 0; }

            this.ship.x += (this.ship.vx + this.ship.dashVx) * dt;
            this.ship.y += (this.ship.vy + this.ship.dashVy) * dt;
            this.voxelMap.resolveCircleCollision(this.ship, 12);
        } else {
            this.ship.vx = 0; this.ship.vy = 0;
            this.ship.dashVx = 0; this.ship.dashVy = 0;
            this.isFiringPrimary = false;
        }

        if (this.scrollCamera) {
            const camZoom = this.dungeon ? 1.04 : 1.12;
            const maxCamX = Math.max(0, this.arenaW - (1280 / camZoom) * 0.5 + 34);
            const maxCamY = Math.max(0, this.arenaH - (720 / camZoom) * 0.5 + 46);
            const cBlend = 1 - Math.exp(-8.5 * dt);
            this.cam.x += (Math.max(-maxCamX, Math.min(maxCamX, this.ship.x)) - this.cam.x) * cBlend;
            this.cam.y += (Math.max(-maxCamY, Math.min(maxCamY, this.ship.y)) - this.cam.y) * cBlend;
        }

        // 9S tumbling pixel trail
        const spdNow = Math.hypot(this.ship.vx + this.ship.dashVx, this.ship.vy + this.ship.dashVy);
        this.ship.trailTimer -= dt;
        if (!deuxLocked && this.ship.trailTimer <= 0 && (spdNow > 28 || this.ship.shieldTimer > 0)) {
            this.ship.trailTimer = this.ship.shieldTimer > 0 ? 0.024 : 0.04;
            this.r2d.spawnShipPixelShard(
                this.ship.x - Math.sin(this.ship.angle) * 16,
                this.ship.y + Math.cos(this.ship.angle) * 16,
                -(this.ship.vx + this.ship.dashVx) * 0.25,
                -(this.ship.vy + this.ship.dashVy) * 0.25,
                this.ship.shieldTimer > 0
            );
        }

        // Orientation + PC Light Lock-On / Mobile Flashlight Aim-Assist
        const darkUnpoweredHub = (this.mode === "REFUGIO" && (this.save.refugioPower || 0) === 0)
            || (this.mode === "PROLOGUE" && this.prologue?.stage === "empty_refugio");
        const prologueBattleAim = this.mode === "PROLOGUE" && Boolean(
            this.prologue && ((this.prologue.stage === "vault" && this.prologue.capsuleDone) || this.prologue.stage === "descent" || this.prologue.stage === "crush")
        );
        if (darkUnpoweredHub || (this.mode === "PROLOGUE" && this.prologue?.stage === "vault" && !this.prologue.capsuleDone)) {
            if (this.enemies.length > 0) this.updateEnemyVisibility();
            if (this.mouseView.active) {
                const mw = this.r2d.viewportToWorld(this.mouseView.x, this.mouseView.y);
                this.ship.angle = Math.atan2(mw.y - this.ship.y, mw.x - this.ship.x) + Math.PI / 2;
            } else if (moving) {
                let diff = (Math.atan2(mv.y, mv.x) + Math.PI / 2) - this.ship.angle;
                while (diff > Math.PI) diff -= Math.PI * 2;
                while (diff < -Math.PI) diff += Math.PI * 2;
                this.ship.angle += diff * Math.min(1, dt * 18);
            }
            if (this.enemies.length > 0) this.updateEnemyVisibility();
        } else if (this.mode === "COMBAT" || (this.mode === "REFUGIO" && this.inRefugioMuseum) || prologueBattleAim) {
            if (deuxLocked) {
                this.lockedEnemy = null;
            } else if (this.roomState?.isMinigame && !this.roomState?.cleared) {
                this.lockedEnemy = null;
                this.ship.angle = Math.PI / 2;
            } else {
                if (this.enemies.length > 0) this.updateEnemyVisibility();
                const autoOn = Boolean(this.save.settings?.autoAim);
                updateCombatLockOn(this);
                if (this.aimStick.active) {
                    const stickAim = this.aimStick.angle - Math.PI / 2;
                    let bestTarget = null, bestScore = Infinity;
                    for (const e of this.enemies) {
                        if (!e.hasLOS || e.hp <= 0 || (e.jumpOffset || 0) > 22) continue;
                        const ex = e.x - this.ship.x, ey = e.y - this.ship.y;
                        let diff = Math.abs(Math.atan2(ey, ex) - stickAim) % (Math.PI * 2);
                        if (diff > Math.PI) diff = Math.PI * 2 - diff;
                        if (diff <= 0.42) {
                            const score = diff * 260 + Math.hypot(ex, ey) * 0.15;
                            if (score < bestScore) { bestScore = score; bestTarget = e; }
                        }
                    }
                    if (bestTarget) {
                        this.lockedEnemy = bestTarget;
                        this.ship.angle = Math.atan2(bestTarget.y - this.ship.y, bestTarget.x - this.ship.x) + Math.PI / 2;
                    } else {
                        this.lockedEnemy = null;
                        this.ship.angle = this.aimStick.angle;
                    }
                } else if (autoOn) {
                    const autoTarget = pickAutoAimTarget(this.ship, this.enemies);
                    if (autoTarget) {
                        this.lockedEnemy = autoTarget;
                        this.ship.angle = Math.atan2(autoTarget.y - this.ship.y, autoTarget.x - this.ship.x) + Math.PI / 2;
                    } else if (this.lockedEnemy) {
                        this.ship.angle = Math.atan2(this.lockedEnemy.y - this.ship.y, this.lockedEnemy.x - this.ship.x) + Math.PI / 2;
                    } else if (this.mouseView.active) {
                        const mw = this.r2d.viewportToWorld(this.mouseView.x, this.mouseView.y);
                        this.ship.angle = Math.atan2(mw.y - this.ship.y, mw.x - this.ship.x) + Math.PI / 2;
                    } else if (moving) {
                        let diff = (Math.atan2(mv.y, mv.x) + Math.PI / 2) - this.ship.angle;
                        while (diff > Math.PI) diff -= Math.PI * 2;
                        while (diff < -Math.PI) diff += Math.PI * 2;
                        this.ship.angle += diff * Math.min(1, dt * 18);
                    }
                } else if (this.lockedEnemy) {
                    this.ship.angle = Math.atan2(this.lockedEnemy.y - this.ship.y, this.lockedEnemy.x - this.ship.x) + Math.PI / 2;
                } else if (this.mouseView.active) {
                    const mw = this.r2d.viewportToWorld(this.mouseView.x, this.mouseView.y);
                    this.ship.angle = Math.atan2(mw.y - this.ship.y, mw.x - this.ship.x) + Math.PI / 2;
                } else if (this.isTouch) {
                    const near = this.findNearestEnemy(true) || this.findNearestEnemy(false);
                    if (near) this.ship.angle = Math.atan2(near.y - this.ship.y, near.x - this.ship.x) + Math.PI / 2;
                    else if (moving) this.ship.angle = Math.atan2(mv.y, mv.x) + Math.PI / 2;
                } else if (moving) {
                    let diff = (Math.atan2(mv.y, mv.x) + Math.PI / 2) - this.ship.angle;
                    while (diff > Math.PI) diff -= Math.PI * 2;
                    while (diff < -Math.PI) diff += Math.PI * 2;
                    this.ship.angle += diff * Math.min(1, dt * 18);
                }
                if (this.enemies.length > 0) this.updateEnemyVisibility();
            }
        } else {
            this.lockedEnemy = null;
            if (moving) {
                let diff = (Math.atan2(mv.y, mv.x) + Math.PI / 2) - this.ship.angle;
                while (diff > Math.PI) diff -= Math.PI * 2;
                while (diff < -Math.PI) diff += Math.PI * 2;
                this.ship.angle += diff * Math.min(1, dt * 18);
            }
        }

        // Playable Prologue Mode
        if (this.mode === "PROLOGUE") {
            updatePrologueTick(this, dt, rawDt, nowSec);
            return;
        }

        // Safe Hub Zones (Unified Refugio Base, Integrated Museum & Pasillo)
        if (this.mode === "REFUGIO" || this.mode === "INVERNADERO" || this.mode === "PASILLO") {
            if (this.mode === "REFUGIO") {
                updateRefugioZoneContext(this);
            }
            if (this.mode === "REFUGIO" && this.inRefugioMuseum) {
                const curSk = this.getEquippedSkill();
                if (!curSk) {
                    this.ship.offCd = 0; this.ship.defCd = 0; this.ship.skillReadyPct = 1;
                } else {
                    if (this.debug?.flags?.instantCd) { this.ship.offCd = 0; this.ship.defCd = 0; }
                    else this.ship.offCd = Math.max(0, this.ship.offCd - dt);
                    if (this.ship.offBuffer > 0) {
                        this.ship.offBuffer = Math.max(0, this.ship.offBuffer - rawDt);
                        if (this.ship.offCd <= 0) fireEquippedSkill(this);
                    }
                    const cdMult = curSk === "shield" ? (this.run?.defCdMult || 1) : (this.run?.offCdMult || 1);
                    this.ship.skillReadyPct = 1 - Math.min(1, this.ship.offCd / Math.max(0.1, (SKILL_COOLDOWNS[curSk] || 8) * cdMult));
                    if (this.ship.offCd > 0) this.wasSkillCooling = true;
                    else if (this.wasSkillCooling) {
                        this.wasSkillCooling = false;
                        this.skillReadyTimer = 2.4;
                        this.skillReadyBlinkTimer = 0.56;
                        this.audio?.playSfx?.("skill_ready");
                    }
                }
                if ((this.chronoTimer || 0) > 0) this.chronoTimer = Math.max(0, this.chronoTimer - rawDt);
                if (this.activeFlares?.length) {
                    for (let i = this.activeFlares.length - 1; i >= 0; i--) {
                        const fl = this.activeFlares[i];
                        fl.life -= dt; fl.pulseT += dt;
                        if (fl.pulseT >= 0.85) { fl.pulseT = 0; this.r2d.spawnRing(fl.x, fl.y, "#ffe29a", fl.isSolar ? 150 : 110); }
                        if (fl.life <= 0) this.activeFlares.splice(i, 1);
                    }
                }
                updateGreatswordSkill(this, dt, rawDt);
                this.ship.shieldTimer = Math.max(0, this.ship.shieldTimer - dt);
                this.ship.iFrames = Math.max(0, this.ship.iFrames - dt);
                updatePrimaryWeaponInput(this, dt);
                updateSaphyrosTick(this, dt, nowSec);
                if (this.bestiary?.duelEnemy) updateEnemies(this, dt, nowSec);
                updateBullets(this, dt);
                updateRefugioMuseumTick(this, dt);
            }
            const prevNearestId = this.nearestStation?.id || null;
            this.nearestStation = null;
            let bestD = Infinity;
            for (const st of this.stations) {
                const isWideDoor = st.id === "cam_stage_door" || st.id?.startsWith("aftermath_door_") || st.id === "aftermath_refugio" || st.id === "portal" || st.id === "theater_portal" || st.id === "reality_portal";
                const maxReach = st.id === "saphyniel" ? 165 : (isWideDoor ? 132 : 96);
                const d = Math.hypot(st.x - this.ship.x, st.y - this.ship.y);
                if (d < maxReach && d < bestD) { bestD = d; this.nearestStation = st; }
            }
            if ((this.nearestStation?.id || null) !== prevNearestId) {
                this.syncHUD(false);
        this.applyTouchVisibility();
        if (this.frameCounter % 4 === 0 && (this.isTouch || this.save.settings?.touchMode === "on")) {
            this.syncMobileButtons();
        }
            }
            if (this.nearestStation) {
                const nId = this.nearestStation.id;
                const isAutoDoor = nId === "pasillo_next"
                    || nId === "cam_stage_door"
                    || nId === "aftermath_door_z3"
                    || nId === "aftermath_refugio";
                if (!this.isTransitioningRoom && this.doorGraceTimer <= 0 && isAutoDoor && bestD < 52) {
                    interactStation(this, this.nearestStation);
                    return;
                }
                if (this.nearestStation.id === "pasillo_reward" && !this.nearestStation.claimed && bestD < 52) {
                    claimPasilloProp(this, this.nearestStation);
                }
                if ((this.nearestStation.id === "quest_cable" || this.nearestStation.id === "quest_mic") && bestD < 48) {
                    interactStation(this, this.nearestStation);
                }
            }
            return;
        }

        // Combat Tick
        updateSaphyrosTick(this, dt, nowSec);
        updateCombatTick(this, dt, rawDt, nowSec);
    }

    // Real-time 3-stem vertical music reactivity (NieR:Automata × Limbus Company)
    // Smoothly crossfades synchronized stems based on zone, dialogue speaker, shop, Earth vista & Low HP!
    syncAdaptiveMusic() {
        if (!this.audio || this.audio.uniqueBgmEnabled || this.audio.specialAudio) return;
        const vnOpen = !document.getElementById("vn-overlay")?.classList.contains("hidden");
        const panelOpen = !document.getElementById("panel-modal")?.classList.contains("hidden")
            || !document.getElementById("upgrades-modal")?.classList.contains("hidden")
            || !document.getElementById("codex-modal")?.classList.contains("hidden");
        const sp = String(this.ui?.vnCurrentLine?.speaker || "").toUpperCase();
        const meta = String(this.ui?.vnCurrentMeta || "").toUpperCase();

        let key = `${this.mode}:base`;
        let mix = { a: 1.0, b: 0.0001, c: 0.0001, tempoMult: 1.0, rampSec: 0.45 };

        if (this.mode === "TITLE" || this.mode === "RESULT" || this.mode === "DYING" || this.mode === "PROLOGUE") return;

        if (this.mode === "PASILLO") {
            const isShopTalk = vnOpen && (sp.includes("UNIDAD") || sp.includes("M3R") || meta.includes("TIENDA") || meta.includes("UNIDAD-M3R") || meta.includes("COMPRA"));
            if (isShopTalk) {
                key = "PASILLO:shop";
                mix = { a: 0.34, b: 0.0001, c: 1.0, tempoMult: 1.02, rampSec: 0.38 };
            } else if (vnOpen) {
                key = "PASILLO:saphy_peace";
                mix = { a: 0.28, b: 1.0, c: 0.0001, tempoMult: 0.96, rampSec: 0.45 };
            } else {
                key = "PASILLO:walk";
                mix = { a: 1.0, b: 0.0001, c: 0.0001, tempoMult: 1.0, rampSec: 0.45 };
            }
        } else if (this.mode === "REFUGIO") {
            if (this.refugioZone === "greenhouse") {
                if (vnOpen) {
                    key = "REFUGIO:gh_vn";
                    mix = { a: 0.45, b: 0.35, c: 1.0, tempoMult: 0.96, rampSec: 0.5 };
                } else if (this.ship.y < -390) {
                    key = "REFUGIO:gh_earth_vista";
                    mix = { a: 0.62, b: 1.0, c: 0.0001, tempoMult: 0.95, rampSec: 0.65 };
                } else {
                    key = "REFUGIO:gh_walk";
                    mix = { a: 1.0, b: 0.0001, c: 0.0001, tempoMult: 1.0, rampSec: 0.5 };
                }
            } else if (vnOpen) {
                key = "REFUGIO:saphy_peace";
                mix = { a: 0.45, b: 1.0, c: 0.0001, tempoMult: 0.97, rampSec: 0.45 };
            } else if (panelOpen || this.refugioZone === "armory") {
                key = "REFUGIO:armory_focus";
                mix = { a: 0.68, b: 0.0001, c: 0.95, tempoMult: 1.02, rampSec: 0.38 };
            } else {
                key = "REFUGIO:walk";
                mix = { a: 1.0, b: 0.0001, c: 0.0001, tempoMult: 1.0, rampSec: 0.5 };
            }
        } else if (this.mode === "INVERNADERO") {
            if (vnOpen) {
                key = "INVERNADERO:vn";
                mix = { a: 0.45, b: 0.35, c: 1.0, tempoMult: 0.96, rampSec: 0.5 };
            } else if (this.cam.y < -60) {
                // Looking up at the Moon horizon & Earth!
                key = "INVERNADERO:earth_vista";
                mix = { a: 0.62, b: 1.0, c: 0.0001, tempoMult: 0.95, rampSec: 0.65 };
            } else {
                key = "INVERNADERO:walk";
                mix = { a: 1.0, b: 0.0001, c: 0.0001, tempoMult: 1.0, rampSec: 0.5 };
            }
        } else if (this.mode === "COMBAT" && this.arenaMode === "reality" && this.reality) {
            const r = this.reality;
            const ev = r.events;
            const inPillarOrEvent = Boolean(
                r.activePillarId
                || ev?.monolith?.state === "active"
                || ev?.caches?.some((c) => c.state === "active")
            );
            const enemyClose = (this.enemies || []).some((e) => e && !e.isAlly && e.hp > 0 && Math.hypot(e.x - this.ship.x, e.y - this.ship.y) <= 480);
            const inCombat = inPillarOrEvent || enemyClose;
            const isLowHp = Boolean(this.run && this.run.tookDamage && this.run.hp <= HP_PER_HEART && this.run.hp < this.run.maxHp);
            const wantTrack = getRealityMusicKey(r.part, inCombat);
            if (this.audio.currentKey !== wantTrack) {
                this.audio.playBgm(wantTrack, { keepPhase: true });
            }
            if (vnOpen) {
                key = `REALITY:${r.part}:vn`;
                mix = { a: 0.45, b: 0.42, c: 0.0001, tempoMult: 0.96, rampSec: 0.55 };
            } else if (inCombat && isLowHp) {
                key = `REALITY:${r.part}:combat_lowhp`;
                mix = { a: 0.86, b: 1.0, c: 1.0, tempoMult: 1.08, rampSec: 0.35 };
            } else if (inPillarOrEvent) {
                key = `REALITY:${r.part}:combat_climax`;
                mix = { a: 0.90, b: 1.0, c: 0.78, tempoMult: 1.02, rampSec: 0.4 };
            } else if (inCombat) {
                key = `REALITY:${r.part}:combat_skirmish`;
                mix = { a: 0.88, b: 1.0, c: 0.25, tempoMult: 1.0, rampSec: 0.45 };
            } else {
                const nearLandmark = (r.pillars || []).some((p) => p.state !== "cleared" && Math.hypot(p.x - this.ship.x, p.y - this.ship.y) <= 520);
                key = `REALITY:${r.part}:${nearLandmark ? "explore_near" : "explore"}`;
                mix = { a: 1.0, b: nearLandmark ? 0.85 : 0.42, c: nearLandmark ? 0.45 : 0.0001, tempoMult: 1.0, rampSec: 0.65 };
            }
        } else if (this.mode === "COMBAT" || (this.mode === "REFUGIO" && this.inRefugioMuseum)) {
            const isShopTalk = vnOpen && (sp.includes("UNIDAD") || sp.includes("M3R") || meta.includes("TIENDA") || meta.includes("COMPRA"));
            const isLowHp = Boolean(this.run && this.run.tookDamage && this.run.hp <= HP_PER_HEART && this.run.hp < this.run.maxHp);
            if (isShopTalk) {
                key = "COMBAT:shop_room";
                mix = { a: 0.45, b: 0.0001, c: 0.95, tempoMult: 0.98, rampSec: 0.4 };
            } else if (vnOpen) {
                key = "COMBAT:saphy_room";
                mix = { a: 0.45, b: 0.85, c: 0.0001, tempoMult: 0.96, rampSec: 0.45 };
            } else if (this.roomState.cleared) {
                key = "COMBAT:cleared";
                mix = { a: 0.95, b: 0.08, c: 0.0001, tempoMult: 0.95, rampSec: 0.55 };
            } else if (isLowHp) {
                key = "COMBAT:low_hp_frenetic";
                mix = { a: 0.85, b: 1.0, c: 1.0, tempoMult: 1.16, rampSec: 0.32 };
            } else {
                key = "COMBAT:active";
                mix = { a: 0.85, b: 1.0, c: 0.0001, tempoMult: 1.0, rampSec: 0.4 };
            }
        }

        if (key !== this.lastMusicMood) {
            this.lastMusicMood = key;
            this.audio.setMusicStems(mix);
        }
    }

    loop(now) {
        const rawFrameDt = Math.min(0.05, (now - this.lastTime) / 1000);
        this.lastTime = now;
        if (rawFrameDt > 0.001) {
            const instFps = 1 / rawFrameDt;
            this.fpsSmoothed = this.fpsSmoothed ? (this.fpsSmoothed * 0.9 + instFps * 0.1) : instFps;
        }
        const timeScale = Math.max(0.25, Math.min(3, Number(this.debug?.flags?.timeScale) || 1));
        const dt = rawFrameDt * timeScale;
        const nowSec = now / 1000;
        this.update(dt, nowSec);
        this.syncAdaptiveMusic();
        if (this.mode === "SQUAD_PROLOGUE") {
            if (this.squadPrologue && this.r2d.ctx) {
                this.squadPrologue.render(this.r2d.ctx);
                renderSquadPrologueUi(this.squadPrologue.getUiSnapshot());
            }
            const ph = this.squadPrologue?.phase || "";
            const showAimCursor = !this.isTouch && (ph === "sector_1" || ph === "sector_2" || ph === "sector_3" || ph === "trans_1_2" || ph === "trans_2_3");
            if (showAimCursor) {
                this.cursorEl?.classList.remove("hidden");
                renderCustomCursor(this, dt, nowSec);
            } else this.cursorEl?.classList.add("hidden");
            requestAnimationFrame((t) => this.loop(t));
            return;
        }
        if (this.mode === "TITLE") {
            const ctx = this.r2d.ctx;
            if (ctx) {
                ctx.fillStyle = "#050608";
                ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            }
            if (!this.isTouch) renderCustomCursor(this, dt, nowSec);
            requestAnimationFrame((t) => this.loop(t));
            return;
        }
        this.r2d.render({
            arenaW: this.arenaW, arenaH: this.arenaH, arenaMode: this.arenaMode,
            scrollCamera: this.scrollCamera, cam: this.cam, voxelMap: this.voxelMap,
            ship: this.ship, pod: this.pod, equippedWeapon: this.save.equippedWeapon || "pulse",
            stations: this.stations, doors: this.doors,
            roomProps: this.roomProps, minigame: this.minigame,
            dungeon: this.dungeon,
            bossCam: this.bossCam,
            activeFlares: this.activeFlares,
            delayedSlashes: this.delayedSlashes,
            saphyrosBeams: this.saphyrosBeams,
            saphyrosWallMarks: this.saphyrosWallMarks,
            saphyrosImpacts: this.saphyrosImpacts,
            saphyrosCasings: this.saphyrosCasings,
            saphyrosCoins: this.saphyrosCoins,
            haloshotChains: this.haloshotChains,
            wateringFx: this.wateringFx,
            irrigationPulse: this.irrigationPulse,
            greenhouseTreeLevel: getTreeStageInfo(this.save?.greenhouseTree?.xp || 0).level,
            radarSweep: this.radarSweep,
            radarPings: this.radarPings,
            siluetaFlashTimer: this.siluetaFlashTimer || 0,
            lightOptics: this.run ? {
                haloR: this.run.lightHaloR || 140,
                outerHalf: this.run.lightOuterHalf || 0.47,
                darkAlpha: this.run.lightDarkAlpha ?? 0.90,
                boostAlpha: this.run.lightBoostAlpha || 0.16,
                nightVision: Boolean(this.run.nightVision)
            } : null,
            chronoTimer: this.chronoTimer,
            chest: this.chest, pendingSpawns: this.pendingSpawns,
            enemies: this.enemies, bullets: this.bullets,
            deathSeq: this.deathSeq,
            theater: this.theater,
            reality: this.reality,
            deux: this.deux,
            bestiary: this.bestiary,
            aftermath: this.aftermath,
            realityHazards: this.realityHazards,
            emote: this.emote,
            theaterCleared: Boolean(this.save?.theaterCleared),
            theaterPortalUnlocked: Boolean(this.save?.metIntro && isTheaterPortalUnlocked(this.save)),
            realityPortalUnlocked: Boolean(this.save?.metIntro && isRealityPortalUnlocked(this.save)),
            pasilloState: this.pasilloState,
            recallSeq: this.recallSeq,
            reconstructSeq: this.reconstructSeq,
            prologue: this.prologue,
            refugioPower: this.prologue ? 0 : (this.save.refugioPower || 0),
            refugioAttempts: this.save?.attempts || 0,
            refugioLocatorGiven: Boolean(this.save?.refugioQuest?.locatorGiven),
            m3rUnlockedInRefugio: Boolean(this.save?.unlockedM3RRefugio),
            m3rEligibleInRefugio: isM3REligibleForRefugio(this.save),
            roomsSeen: this.save.refugioRoomsSeen || null,
            camPanHighlightMonitoring: Boolean(this.camPanHighlightMonitoring),
            powerFlickerAlpha: this.powerFlickerAlpha || 0,
            camerasAwake: this.prologue ? Boolean(this.prologue.camerasAwake) : Boolean(this.save.refugioQuest?.cableInstalled),
            debugFlags: this.debug?.flags,
            targetEnemy: null
        }, nowSec);
        this.frameCounter = (this.frameCounter || 0) + 1;
        if (!this.isTouch || (this.frameCounter & 1) === 0) {
            updateBossBarLive(this);
            renderScannerOverlay(this);
            renderMinimap(this, nowSec);
            syncDiscordPresence(this);
        }
        renderPrologueFxUi(this);
        if (!this.isTouch) renderCustomCursor(this, dt, nowSec);
        requestAnimationFrame((t) => this.loop(t));
    }
}

window.addEventListener("DOMContentLoaded", () => {
    window.__aphynGame = new AphynLiesGame();
});
