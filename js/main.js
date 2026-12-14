import { GameAudio } from "./engine/audio.js";
import { Renderer2D } from "./engine/renderer2d.js";
import {
    VoxelMap, CELL_EMPTY, CELL_WALL, CELL_DAMAGED, CELL_SCORCHED_WALL, CELL_SECRET_WALL, CELL_BORDER
} from "./engine/voxel-map.js";
import { UIController } from "./ui/vn-and-panels.js";
import { ICONS, iconHtml } from "./ui/icons.js";
import { decryptText, initReactBitsJuice } from "./ui/reactbits.js";
import {
    loadSave, persistSave, hasExistingSave, resetSaveData,
    SKILL_COOLDOWNS, GIFT_CATALOG, GIFT_IDS,
    PERMANENT_UPGRADES, BOONS_CATALOG, buildPasilloShopStock,
    LORE_LOGS, hasUnlockedSecretTruth,
    getIntroDialogue, getRefugioHubGreeting, getReactiveRefugioDialogue, getCorridorDialogue,
    getSecretRevealDialogue, getSecretFinaleChoiceDialogue
} from "./data/game-data.js";

const WAVE_TIMEOUT_SEC = 18;
const SMALL_W = 575, SMALL_H = 315;
const PASILLO_W = 350, PASILLO_H = 255;
const INV_W = 460, INV_H = 265;
const LARGE_W = 800, LARGE_H = 520;

const ENEMY_NAMES = {
    drone: "DRON CÚBICO",
    turret: "TORRETA DE FASE",
    charger: "ARIETE VECTORIAL",
    miniboss: "CENTINELA DEL BÚNKER",
    chess_pawn: "PEÓN DE ASALTO",
    chess_bishop: "ALFIL DE FASE",
    chess_rook: "TORRE BLINDADA",
    chess_knight: "CABALLO SALTADOR",
    chess_miniboss: "TORRE REAL",
    chess_boss: "PIEZA DEL TABLERO",
    aphyl: "APHYL"
};

class AphynLiesGame {
    constructor() {
        this.canvas = document.getElementById("game-canvas");
        this.audio = new GameAudio();
        this.r2d = new Renderer2D(this.canvas);
        this.ui = new UIController(this.audio);
        this.save = loadSave();

        this.mode = "TITLE"; // TITLE | REFUGIO | PASILLO | COMBAT | RESULT
        this.arenaMode = "refugio";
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
        this.isTouch = ("ontouchstart" in window) || navigator.maxTouchPoints > 0 || window.innerWidth <= 820;

        this.ship = {
            x: 0, y: 185, vx: 0, vy: 0, dashVx: 0, dashVy: 0, angle: 0,
            scaleX: 1, scaleY: 1, hitFlash: 0,
            fireTimer: 0,
            offCd: 0, offMaxCd: SKILL_COOLDOWNS.railgun, offBuffer: 0,
            defCd: 0, defMaxCd: SKILL_COOLDOWNS.shield, defBuffer: 0,
            skillReadyPct: 1,
            shieldTimer: 0, iFrames: 0,
            trailTimer: 0
        };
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
        this.isTransitioningRoom = false;
        this.doorGraceTimer = 0;

        this.roomState = {
            floor: 1, room: 1, isBossRoom: false,
            wave: 1, maxWaves: 2, waveTimer: WAVE_TIMEOUT_SEC,
            cleared: false
        };

        this.injectSvgIcons();
        this.initFixed16x9Viewport();
        this.initDisplayGuards();
        initReactBitsJuice();
        this.audio.setVolume(this.save.settings?.volume ?? 0.55);
        this.audio.setUniqueBgm(this.save.settings?.uniqueBgm === true, false);
        this.r2d.setPixelMode(this.save.settings?.crtEnabled !== false);
        this.initTitleEasterEgg();
        this.initSaphyMenuEasterEgg();
        this.bindInputs();
        this.refreshMenuButtons();
        this.syncSettingsUI();
        this.syncCrtVisibility();
        this.bootStartupSequence();

        this.lastTime = performance.now();
        requestAnimationFrame((t) => this.loop(t));
    }

    initFixed16x9Viewport() {
        const vp = document.getElementById("game-viewport");
        const fit = () => {
            if (!vp) return;
            const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
            vp.style.transform = `translate(-50%, -50%) scale(${scale})`;
            window.__vpScale = scale;
        };
        fit();
        window.addEventListener("resize", fit);
        window.visualViewport?.addEventListener("resize", fit);

        vp?.addEventListener("pointermove", (e) => {
            if (e.pointerType === "touch") return;
            const rect = vp.getBoundingClientRect();
            const sc = window.__vpScale || 1;
            this.mouseView.x = (e.clientX - rect.left) / sc;
            this.mouseView.y = (e.clientY - rect.top) / sc;
            this.mouseView.active = true;
            this.cursorEl?.classList.remove("hidden");
        }, { passive: true });
        vp?.addEventListener("pointerdown", (e) => {
            if (e.pointerType !== "touch") this.cursorClickPulse = 1;
        }, { passive: true });
        vp?.addEventListener("pointerleave", () => {
            this.mouseView.active = false;
            this.cursorEl?.classList.add("hidden");
        });
    }

    // Block 9: Mandatory Horizontal Orientation Guard on Mobile + PC/Mobile Fullscreen Recommendation Prompt!
    initDisplayGuards() {
        const guard = document.getElementById("orientation-guard");
        const checkOrient = () => {
            const portraitTouch = this.isTouch && window.innerHeight > window.innerWidth;
            guard?.classList.toggle("hidden", !portraitTouch);
            guard?.setAttribute("aria-hidden", portraitTouch ? "false" : "true");
        };
        checkOrient();
        window.addEventListener("resize", checkOrient);
        window.addEventListener("orientationchange", checkOrient);

        const requestFsLandscape = async () => {
            try {
                if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
                    await document.documentElement.requestFullscreen();
                }
            } catch {}
            try {
                if (screen.orientation?.lock) await screen.orientation.lock("landscape");
            } catch {}
            checkOrient();
        };

        document.getElementById("orient-fs-btn")?.addEventListener("click", () => {
            this.audio.unlock();
            requestFsLandscape();
        });
        document.getElementById("fs-enter-btn")?.addEventListener("click", async () => {
            this.audio.unlock();
            await requestFsLandscape();
            this.closeFullscreenPrompt();
            this.playLampyrisIntro();
        });
        document.getElementById("fs-continue-btn")?.addEventListener("click", () => {
            this.audio.unlock();
            this.closeFullscreenPrompt();
            this.playLampyrisIntro();
        });
    }

    // Show Fullscreen Recommendation Prompt BEFORE the Lampyris Games splash logo!
    bootStartupSequence() {
        if (!document.fullscreenElement) {
            this.maybeShowFullscreenPrompt();
        } else {
            this.playLampyrisIntro();
        }
    }

    maybeShowFullscreenPrompt() {
        if (this.fullscreenPromptShown || document.fullscreenElement) return;
        this.fullscreenPromptShown = true;
        const m = document.getElementById("fullscreen-modal");
        if (!m) { this.playLampyrisIntro(); return; }
        if (this.isTouch) {
            document.getElementById("fs-kicker").textContent = "MÓVIL // HORIZONTAL 16:9";
            document.getElementById("fs-title").textContent = "MODO HORIZONTAL Y PANTALLA COMPLETA";
            document.getElementById("fs-desc").textContent = "Este juego se juega en horizontal con cruceta izquierda invisible (mover), cruceta derecha (apuntar y disparar) y botón de habilidad/interactuar.";
        } else {
            document.getElementById("fs-kicker").textContent = "PANTALLA // 16:9 NATIVO";
            document.getElementById("fs-title").textContent = "PANTALLA COMPLETA RECOMENDADA";
            document.getElementById("fs-desc").textContent = "Para disfrutar APHYN LIES con su escala 16:9 exacta y sin distracciones del navegador, se recomienda jugar en pantalla completa.";
        }
        m.classList.remove("hidden");
        m.setAttribute("aria-hidden", "false");
    }

    closeFullscreenPrompt() {
        const m = document.getElementById("fullscreen-modal");
        if (!m) return;
        m.classList.add("hidden");
        m.setAttribute("aria-hidden", "true");
    }

    isFullscreenPromptOpen() {
        const m = document.getElementById("fullscreen-modal");
        return Boolean(m && !m.classList.contains("hidden"));
    }

    runSceneTransition(midAction) {
        const cur = document.getElementById("scene-transition");
        if (!cur) { midAction?.(); return; }
        cur.classList.add("active");
        setTimeout(() => {
            midAction?.();
            setTimeout(() => cur.classList.remove("active"), 140);
        }, 420);
    }

    // Crisp Zoom + TV Glitch transition on BOTH exit & entry when crossing doors/rooms!
    runRoomGlitchTransition(midAction) {
        if (this.isTransitioningRoom) return;
        this.isTransitioningRoom = true;
        this.isFiringPrimary = false;
        const fx = document.getElementById("room-glitch-fx");
        this.audio.playSfx("tvglitch");
        this.r2d.addChroma(6);

        // Exit phase: zoom in + TV glitch bars
        this.canvas.classList.remove("room-zoom-in");
        this.canvas.classList.add("room-zoom-out");
        if (fx) {
            fx.classList.remove("active");
            void fx.offsetWidth;
            fx.classList.add("active");
        }

        // Mid-point: swap room cleanly while static peaks
        setTimeout(() => {
            midAction?.();
            this.r2d.addChroma(5);
            // Entry phase: start slightly zoomed in, then smoothly zoom out to 1.0!
            this.canvas.classList.remove("room-zoom-out");
            this.canvas.classList.add("room-zoom-in");
            void this.canvas.offsetWidth;
            requestAnimationFrame(() => {
                this.canvas.classList.remove("room-zoom-in");
            });
            setTimeout(() => {
                fx?.classList.remove("active");
                this.isTransitioningRoom = false;
            }, 260);
        }, 220);
    }

    playLampyrisIntro() {
        const splash = document.getElementById("splash-intro");
        const pressScreen = document.getElementById("press-start-screen");
        const loadFill = document.getElementById("press-load-fill");
        const pressCta = document.getElementById("press-cta-txt");
        if (!splash) { this.showMainMenu(); return; }
        splash.classList.remove("hidden", "fade-out");

        let splashDone = false;
        const goToPressScreen = () => {
            if (splashDone) return;
            splashDone = true;
            splash.classList.add("fade-out");
            pressScreen.classList.remove("hidden");
            this.audio.playBgm("menu", { intense: false });
            requestAnimationFrame(() => {
                pressScreen.classList.add("visible");
                decryptText(document.getElementById("press-title-txt"), "APHYN LIES", 460);
                setTimeout(() => { if (loadFill) loadFill.style.width = "100%"; }, 80);
                setTimeout(() => { if (pressCta) pressCta.classList.add("ready"); }, 820);
            });
            setTimeout(() => splash.classList.add("hidden"), 680);
        };

        const timer = setTimeout(goToPressScreen, 2100);
        splash.addEventListener("pointerdown", () => {
            clearTimeout(timer);
            this.audio.unlock();
            goToPressScreen();
        }, { once: true });

        let enteredMenu = false;
        pressScreen.addEventListener("pointerdown", () => {
            if (enteredMenu) return;
            enteredMenu = true;
            this.audio.unlock();
            this.audio.playBgm("menu", { intense: false });
            this.audio.playSfx("thunder");

            const flash = document.getElementById("lightning-flash");
            if (flash) {
                flash.classList.remove("strike");
                void flash.offsetWidth;
                flash.classList.add("strike");
            }

            setTimeout(() => {
                this.audio.setMenuIntensity(true, 0.28);
                pressScreen.classList.add("fade-out");
                this.showMainMenu(true);
                setTimeout(() => pressScreen.classList.add("hidden"), 320);
            }, 75);
        });
    }

    showMainMenu(withThunderShake = false) {
        const menu = document.getElementById("title-screen");
        this.refreshMenuButtons();
        menu.classList.remove("hidden", "thunder-hit", "saphy-grab", "saphy-poke");
        requestAnimationFrame(() => {
            menu.classList.add("visible");
            if (withThunderShake) menu.classList.add("thunder-hit");
        });
    }

    // Easter Egg: clicking Saphyniel repeatedly on the Main Menu makes her snap & grab/tilt the camera!
    initSaphyMenuEasterEgg() {
        const hit = document.getElementById("saphy-menu-hitbox");
        const menu = document.getElementById("title-screen");
        if (!hit || !menu) return;
        let pokes = 0;
        let resetT = null;

        hit.addEventListener("click", (e) => {
            e.stopPropagation();
            this.audio.unlock();
            if (menu.classList.contains("saphy-grab")) {
                menu.classList.remove("saphy-poke");
                void menu.offsetWidth;
                menu.classList.add("saphy-poke");
                this.audio.playSfx("laugh");
                return;
            }
            pokes += 1;
            clearTimeout(resetT);
            resetT = setTimeout(() => { pokes = 0; }, 7000);

            menu.classList.remove("saphy-poke");
            void menu.offsetWidth;
            menu.classList.add("saphy-poke");
            this.audio.beep(280 + pokes * 70, 0.05, "sawtooth", 0.04);

            if (pokes >= 6) {
                pokes = 0;
                this.audio.playSfx("boom");
                setTimeout(() => this.audio.playSfx("laugh"), 90);
                const fx = document.getElementById("room-glitch-fx");
                if (fx) {
                    fx.classList.remove("active");
                    void fx.offsetWidth;
                    fx.classList.add("active");
                    setTimeout(() => fx.classList.remove("active"), 480);
                }
                menu.classList.add("saphy-grab");
                this.save.stats.saphyCameraEgg = true;
                persistSave(this.save);
            }
        });
    }

    initTitleEasterEgg() {
        const btn = document.getElementById("title-easter-btn");
        const wrap = document.getElementById("title-letters");
        if (!btn || !wrap) return;

        const baseChars = ["A", "P", "H", "Y", "N", " ", "L", "I", "E", "S"];
        const altOrder = [9, 0, 1, 2, 3, 4, 7, 8, 6];
        const spans = baseChars.map((ch, idx) => {
            const s = document.createElement("span");
            s.className = ch === " " ? "title-char space" : "title-char";
            s.textContent = ch === " " ? "\u00A0" : ch;
            s.dataset.idx = String(idx);
            wrap.appendChild(s);
            return s;
        });

        let clicks = 0;
        let resetTimer = null;
        let animating = false;

        const animateReorder = (orderedIndices, hideSpace) => {
            const before = new Map();
            spans.forEach((s) => before.set(s, s.getBoundingClientRect().left));
            spans[5].style.display = hideSpace ? "none" : "inline-block";
            orderedIndices.forEach((i) => wrap.appendChild(spans[i]));
            const sc = window.__vpScale || 1;
            spans.forEach((s) => {
                if (s.style.display === "none") return;
                const afterLeft = s.getBoundingClientRect().left;
                const dx = ((before.get(s) ?? afterLeft) - afterLeft) / sc;
                s.style.transition = "none";
                s.style.transform = `translateX(${dx}px)`;
            });
            void wrap.offsetWidth;
            spans.forEach((s) => {
                if (s.style.display === "none") return;
                s.style.transition = "";
                s.style.transform = "translateX(0)";
            });
        };

        btn.addEventListener("click", () => {
            this.audio.unlock();
            if (animating) return;
            clicks += 1;
            clearTimeout(resetTimer);
            resetTimer = setTimeout(() => { clicks = 0; }, 8000);

            btn.classList.remove("glitch-hit");
            void btn.offsetWidth;
            btn.classList.add("glitch-hit");
            this.audio.beep(260 + clicks * 55, 0.055, "square", 0.04);

            if (clicks >= 7) {
                clicks = 0;
                animating = true;
                this.save.titleSecretFound = true;
                persistSave(this.save);
                btn.classList.add("revealed");
                animateReorder(altOrder, true);
                [440, 415, 349, 293].forEach((f, k) => setTimeout(() => this.audio.beep(f, 0.22, "triangle", 0.06), k * 90));
                setTimeout(() => {
                    btn.classList.remove("revealed");
                    animateReorder([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], false);
                    setTimeout(() => { animating = false; }, 650);
                }, 2600);
            }
        });
    }

    refreshMenuButtons() {
        const hasSave = hasExistingSave(this.save);
        const midRun = Boolean(this.save.activeRun);
        const inPasillo = midRun && this.save.lastSafeZone?.type === "pasillo" && this.save.lastSafeZone.door;

        document.getElementById("btn-menu-continue").classList.toggle("hidden", !hasSave);
        document.getElementById("btn-menu-refugio").classList.toggle("hidden", !hasSave);
        document.getElementById("btn-menu-new").classList.toggle("hidden", !hasSave);
        document.getElementById("btn-menu-start").classList.toggle("hidden", hasSave);

        const statusTxt = document.getElementById("menu-status-text");
        if (hasSave) {
            document.getElementById("menu-continue-meta").textContent = inPasillo
                ? `PISO ${this.save.lastSafeZone.door.nextFloor} · PASILLO`
                : `INTENTO #${Math.max(1, this.save.attempts)}`;
            document.getElementById("menu-refugio-meta").textContent = midRun ? "ABANDONAR INTENTO" : "BASE SEGURA";
            if (statusTxt) statusTxt.textContent = `INTENTO #${Math.max(1, this.save.attempts)} // FLORES: ${this.save.flores} // AFINIDAD: ${this.save.affinity}`;
        } else {
            if (statusTxt) statusTxt.textContent = "REFUGIO // EN ESPERA";
        }
    }

    openConfirmModal({ kicker = "CONFIRMACIÓN", title = "¿CONTINUAR?", desc = "", okLabel = "ACEPTAR", danger = false, onConfirm = null }) {
        document.getElementById("confirm-kicker").textContent = kicker;
        decryptText(document.getElementById("confirm-title"), title, 220);
        document.getElementById("confirm-desc").textContent = desc;
        const okBtn = document.getElementById("confirm-ok-btn");
        okBtn.textContent = okLabel;
        okBtn.className = `confirm-btn ok ${danger ? "danger" : ""}`;
        this.confirmAction = onConfirm;
        const m = document.getElementById("confirm-modal");
        m.classList.remove("hidden");
        m.setAttribute("aria-hidden", "false");
        this.audio.beep(520, 0.045, "triangle", 0.03);
    }

    closeConfirmModal() {
        const m = document.getElementById("confirm-modal");
        m.classList.add("hidden");
        m.setAttribute("aria-hidden", "true");
        this.confirmAction = null;
    }

    isConfirmOpen() {
        const m = document.getElementById("confirm-modal");
        return Boolean(m && !m.classList.contains("hidden"));
    }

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

    applyTouchVisibility() {
        const mode = this.save.settings?.touchMode || "auto";
        const show = this.mode !== "TITLE" && this.mode !== "RESULT" && (mode === "on" || (mode === "auto" && this.isTouch));
        document.getElementById("mobile-controls").classList.toggle("hidden", !show);
    }

    syncCrtVisibility() {
        const enabled = this.save.settings?.crtEnabled !== false;
        this.r2d.setPixelMode(enabled);
        const crtEl = document.getElementById("crt-overlay");
        if (crtEl) crtEl.classList.toggle("hidden", !enabled || this.mode === "TITLE");
        if (this.scannerLayer) this.scannerLayer.classList.toggle("hidden", this.mode === "TITLE" || this.mode === "RESULT");
        if (this.minimapWrap) this.minimapWrap.classList.toggle("hidden", this.mode !== "COMBAT");
    }

    syncSettingsUI() {
        const volPct = Math.round((this.save.settings?.volume ?? 0.55) * 100);
        document.getElementById("set-vol-range").value = String(volPct);
        document.getElementById("set-vol-label").textContent = `${volPct}%`;
        document.getElementById("set-audio-toggle").textContent = this.audio.enabled ? "ACTIVO" : "SILENCIADO";
        const bgmBtn = document.getElementById("set-bgm-toggle");
        if (bgmBtn) bgmBtn.textContent = (this.save.settings?.uniqueBgm === true) ? "ACTIVO" : "8-BIT";
        const tm = this.save.settings?.touchMode || "auto";
        document.getElementById("set-touch-mode").textContent = tm === "on" ? "SIEMPRE" : (tm === "off" ? "OCULTO" : "AUTO");
        const crtBtn = document.getElementById("set-crt-toggle");
        if (crtBtn) crtBtn.textContent = (this.save.settings?.crtEnabled !== false) ? "ACTIVO" : "APAGADO";
        document.getElementById("set-return-menu-row").classList.toggle("hidden", this.mode === "TITLE");
    }

    openSettingsModal() {
        this.syncSettingsUI();
        const m = document.getElementById("settings-modal");
        m.classList.remove("hidden");
        m.setAttribute("aria-hidden", "false");
    }

    closeSettingsModal() {
        const m = document.getElementById("settings-modal");
        m.classList.add("hidden");
        m.setAttribute("aria-hidden", "true");
    }

    returnToMainMenu() {
        if (this.run) this.saveRunCheckpoint();
        this.closeSettingsModal();
        this.closeConfirmModal();
        this.ui.closeVN();
        this.ui.closePanel();
        this.runSceneTransition(() => {
            this.mode = "TITLE";
            this.audio.playBgm("menu", { intense: true });
            document.getElementById("hud-layer").classList.add("hidden");
            document.getElementById("result-screen").classList.add("hidden");
            document.getElementById("mobile-controls").classList.add("hidden");
            this.syncCrtVisibility();
            this.showMainMenu(false);
        });
    }

    startFromMenu(forceRefugio = false) {
        this.audio.unlock();
        this.audio.playSfx("seal");
        const menu = document.getElementById("title-screen");
        this.runSceneTransition(() => {
            menu.classList.remove("visible");
            menu.classList.add("hidden");
            document.getElementById("hud-layer").classList.remove("hidden");

            const canResumePasillo = !forceRefugio
                && this.save.activeRun?.run
                && this.save.lastSafeZone?.type === "pasillo"
                && this.save.lastSafeZone.door;

            if (canResumePasillo) {
                this.run = structuredClone(this.save.activeRun.run);
                this.ship.offCd = this.save.activeRun.offCd || 0;
                this.ship.defCd = this.save.activeRun.defCd || 0;
                this.enterPasillo(this.save.lastSafeZone.door, Boolean(this.save.lastSafeZone.claimed));
            } else {
                this.enterRefugio(true);
            }
            this.applyTouchVisibility();
            this.syncCrtVisibility();
        });
    }

    injectSvgIcons() {
        document.querySelectorAll("[data-ico]").forEach((el) => {
            const name = el.getAttribute("data-ico");
            el.innerHTML = ICONS[name] || "";
        });
    }

    bindInputs() {
        window.addEventListener("contextmenu", (e) => e.preventDefault());
        window.addEventListener("keydown", (e) => { this.keys[e.code] = true; });
        window.addEventListener("keyup", (e) => { this.keys[e.code] = false; });

        // Use mousedown/mouseup so pressing Right-Click while HOLDING Left-Click fires the skill WITHOUT stopping primary fire!
        this.canvas.addEventListener("mousedown", (e) => {
            this.audio.unlock();
            if (this.mode === "TITLE" || this.mode === "RESULT" || this.ui.isBusy() || this.isConfirmOpen() || !document.getElementById("settings-modal").classList.contains("hidden")) return;
            if (e.button === 0) {
                if (this.mode === "COMBAT") this.isFiringPrimary = true;
                this.handleLeftAction();
            } else if (e.button === 2) {
                if (this.mode === "COMBAT" && (e.buttons & 1)) this.isFiringPrimary = true;
                this.handleRightAction();
            }
        });
        this.canvas.addEventListener("pointerdown", (e) => {
            if (e.pointerType !== "touch") return;
            this.audio.unlock();
            if (this.mode === "TITLE" || this.mode === "RESULT" || this.ui.isBusy() || this.isConfirmOpen() || !document.getElementById("settings-modal").classList.contains("hidden")) return;
            this.handleLeftAction();
        });
        window.addEventListener("mouseup", (e) => {
            if (e.button === 0 || (e.buttons & 1) === 0) this.isFiringPrimary = false;
        });
        window.addEventListener("blur", () => { this.isFiringPrimary = false; });

        document.getElementById("btn-mute").addEventListener("click", (e) => {
            const on = this.audio.toggle();
            e.currentTarget.innerHTML = `${iconHtml(on ? "soundOn" : "soundOff")}<span>${on ? "ON" : "OFF"}</span>`;
            this.syncSettingsUI();
        });

        document.querySelectorAll(".menu-btn").forEach((b) => {
            b.addEventListener("pointerenter", () => this.audio.beep(680, 0.03, "triangle", 0.025));
            b.addEventListener("click", () => {
                b.classList.remove("btn-clicked");
                void b.offsetWidth;
                b.classList.add("btn-clicked");
            });
        });

        document.getElementById("btn-hud-menu").addEventListener("click", () => this.openSettingsModal());
        document.getElementById("btn-menu-continue").addEventListener("click", () => this.startFromMenu(false));
        document.getElementById("btn-menu-start").addEventListener("click", () => this.startFromMenu(true));
        document.getElementById("btn-menu-refugio").addEventListener("click", () => {
            if (this.save.activeRun) {
                const lostGold = this.save.activeRun.run?.gold || 0;
                this.openConfirmModal({
                    kicker: "REGRESAR AL REFUGIO",
                    title: "¿ABANDONAR EL INTENTO?",
                    desc: `Estás en medio de un intento. Si regresas al Refugio ahora perderás el Oro acumulado (${lostGold} Oro), pero mantendrás todas tus Semillas, Flores y Obsequios encontrados.`,
                    okLabel: "IR AL REFUGIO",
                    danger: false,
                    onConfirm: () => {
                        this.clearActiveRun();
                        this.run = null;
                        this.refreshMenuButtons();
                        this.startFromMenu(true);
                    }
                });
            } else {
                this.startFromMenu(true);
            }
        });
        document.getElementById("btn-menu-new").addEventListener("click", () => {
            this.openConfirmModal({
                kicker: "REINICIAR ARCHIVO",
                title: "¿EMPEZAR NUEVA PARTIDA?",
                desc: "Se borrará tu progreso actual (Flores, Semillas, Obsequios, mejoras y afinidad) para iniciar desde cero.",
                okLabel: "NUEVA PARTIDA",
                danger: true,
                onConfirm: () => {
                    this.save = resetSaveData(this.save.settings);
                    this.run = null;
                    this.refreshMenuButtons();
                    this.startFromMenu(true);
                }
            });
        });

        // In-game confirmation modal controls
        document.getElementById("confirm-cancel-btn").addEventListener("click", () => this.closeConfirmModal());
        document.getElementById("confirm-ok-btn").addEventListener("click", () => {
            const fn = this.confirmAction;
            this.closeConfirmModal();
            fn?.();
        });
        document.getElementById("confirm-modal").addEventListener("pointerdown", (e) => {
            if (e.button === 2 || e.target.id === "confirm-modal") this.closeConfirmModal();
        });
        document.getElementById("btn-menu-exit").addEventListener("click", () => {
            if (window.parent && window.parent !== window) {
                try { window.parent.postMessage({ type: "BOSS_SURRENDERED" }, "*"); return; } catch {}
            }
            window.close();
            window.location.href = "https://solyndei.github.io/";
        });

        document.getElementById("settings-close-btn").addEventListener("click", () => this.closeSettingsModal());
        document.getElementById("settings-modal").addEventListener("pointerdown", (e) => {
            if (e.button === 2 || e.target.id === "settings-modal") this.closeSettingsModal();
        });
        document.getElementById("set-audio-toggle").addEventListener("click", () => {
            const on = this.audio.toggle();
            document.getElementById("btn-mute").innerHTML = `${iconHtml(on ? "soundOn" : "soundOff")}<span>${on ? "ON" : "OFF"}</span>`;
            this.syncSettingsUI();
        });
        document.getElementById("set-bgm-toggle").addEventListener("click", () => {
            const next = !(this.save.settings?.uniqueBgm === true);
            this.save.settings.uniqueBgm = next;
            persistSave(this.save);
            this.audio.setUniqueBgm(next, true);
            this.syncSettingsUI();
        });
        document.getElementById("set-vol-range").addEventListener("input", (e) => {
            const v = Number(e.target.value) / 100;
            this.save.settings.volume = v;
            this.audio.setVolume(v);
            document.getElementById("set-vol-label").textContent = `${e.target.value}%`;
            persistSave(this.save);
        });
        document.getElementById("set-touch-mode").addEventListener("click", () => {
            const order = ["auto", "on", "off"];
            const cur = this.save.settings?.touchMode || "auto";
            this.save.settings.touchMode = order[(order.indexOf(cur) + 1) % order.length];
            persistSave(this.save);
            this.syncSettingsUI();
            this.applyTouchVisibility();
        });
        document.getElementById("set-crt-toggle").addEventListener("click", () => {
            this.save.settings.crtEnabled = !(this.save.settings?.crtEnabled !== false);
            persistSave(this.save);
            this.syncSettingsUI();
            this.syncCrtVisibility();
        });
        document.getElementById("set-return-menu-btn").addEventListener("click", () => this.returnToMainMenu());

        document.getElementById("btn-return-refugio").addEventListener("click", () => {
            document.getElementById("result-screen").classList.add("hidden");
            this.enterRefugio(true);
            this.applyTouchVisibility();
            this.syncCrtVisibility();
        });

        this.bindMobileTouch();
    }

    bindMobileTouch() {
        // 1. INVISIBLE LEFT FLOATING MOVE PAD (touch anywhere on bottom-left to move smoothly!)
        const moveZone = document.getElementById("touch-move-zone");
        const ghostPad = document.getElementById("ghost-pad");
        const ghostNub = document.getElementById("ghost-nub");
        const moveMaxR = 46;
        let movePtrId = null;
        let moveOriginX = 0, moveOriginY = 0;

        moveZone?.addEventListener("pointerdown", (e) => {
            if (movePtrId !== null) return;
            movePtrId = e.pointerId;
            this.joy.active = true;
            moveZone.setPointerCapture?.(movePtrId);
            const rect = moveZone.getBoundingClientRect();
            const sc = window.__vpScale || 1;
            moveOriginX = e.clientX;
            moveOriginY = e.clientY;
            if (ghostPad) {
                ghostPad.style.left = `${(e.clientX - rect.left) / sc}px`;
                ghostPad.style.top = `${(e.clientY - rect.top) / sc}px`;
                ghostPad.classList.add("active");
            }
            if (ghostNub) ghostNub.style.transform = "translate(-50%, -50%)";
        });
        moveZone?.addEventListener("pointermove", (e) => {
            if (e.pointerId !== movePtrId) return;
            const sc = window.__vpScale || 1;
            let dx = (e.clientX - moveOriginX) / sc;
            let dy = (e.clientY - moveOriginY) / sc;
            const d = Math.hypot(dx, dy);
            if (d > moveMaxR) { dx = (dx / d) * moveMaxR; dy = (dy / d) * moveMaxR; }
            this.joy.x = d > 6 ? dx / moveMaxR : 0;
            this.joy.y = d > 6 ? dy / moveMaxR : 0;
            if (ghostNub) ghostNub.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
        });
        const releaseMove = (e) => {
            if (e.pointerId !== movePtrId) return;
            movePtrId = null;
            this.joy.active = false;
            this.joy.x = 0; this.joy.y = 0;
            ghostPad?.classList.remove("active");
            if (ghostNub) ghostNub.style.transform = "translate(-50%, -50%)";
        };
        moveZone?.addEventListener("pointerup", releaseMove);
        moveZone?.addEventListener("pointercancel", releaseMove);

        // 2. RIGHT AIM & FIRE TWIN-STICK PAD (tilt to aim flashlight + ship AND shoot continuously!)
        const aimZone = document.getElementById("aim-pad-zone");
        const aimRing = document.getElementById("aim-pad-ring");
        const aimNub = document.getElementById("aim-pad-nub");
        const aimMaxR = 44;
        let aimPtrId = null;

        const updateAim = (clientX, clientY) => {
            if (!aimZone) return;
            const rect = aimZone.getBoundingClientRect();
            const sc = window.__vpScale || 1;
            let dx = (clientX - (rect.left + rect.width / 2)) / sc;
            let dy = (clientY - (rect.top + rect.height / 2)) / sc;
            const d = Math.hypot(dx, dy);
            if (d > aimMaxR) { dx = (dx / d) * aimMaxR; dy = (dy / d) * aimMaxR; }
            if (aimNub) aimNub.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
            if (d > 8) {
                this.aimStick.x = dx / aimMaxR;
                this.aimStick.y = dy / aimMaxR;
                this.aimStick.angle = Math.atan2(dy, dx) + Math.PI / 2;
            }
            if (this.mode === "COMBAT" && !this.ui.isBusy()) {
                this.isFiringPrimary = true;
                aimRing?.classList.add("firing");
            }
        };

        aimZone?.addEventListener("pointerdown", (e) => {
            e.stopPropagation();
            this.audio.unlock();
            if (aimPtrId !== null) return;
            aimPtrId = e.pointerId;
            this.aimStick.active = true;
            aimZone.setPointerCapture?.(aimPtrId);
            updateAim(e.clientX, e.clientY);
        });
        aimZone?.addEventListener("pointermove", (e) => {
            if (e.pointerId !== aimPtrId) return;
            updateAim(e.clientX, e.clientY);
        });
        const releaseAim = (e) => {
            if (e.pointerId !== aimPtrId) return;
            aimPtrId = null;
            this.aimStick.active = false;
            this.aimStick.x = 0; this.aimStick.y = 0;
            this.isFiringPrimary = false;
            aimRing?.classList.remove("firing");
            if (aimNub) aimNub.style.transform = "translate(-50%, -50%)";
        };
        aimZone?.addEventListener("pointerup", releaseAim);
        aimZone?.addEventListener("pointercancel", releaseAim);

        // 3. SINGLE CONTEXTUAL BUTTON: SKILL (in Combat/Minigame) OR INTERACT (in Refugio/Invernadero/Pasillo/VN)!
        document.getElementById("mob-btn-action")?.addEventListener("pointerdown", (e) => {
            e.stopPropagation();
            this.audio.unlock();
            if (this.ui.isBusy()) { this.ui.advanceVN(); return; }
            if (this.mode === "COMBAT") this.handleRightAction();
            else this.handleLeftAction();
        });
    }

    syncMobileButtons() {
        const isCombat = this.mode === "COMBAT";
        const sk = this.getEquippedSkill();
        const actLbl = document.getElementById("mob-action-lbl");
        const actIco = document.getElementById("mob-action-ico");
        const aimZone = document.getElementById("aim-pad-zone");
        if (aimZone) aimZone.classList.toggle("hidden", !isCombat);
        if (isCombat) {
            if (actLbl) actLbl.textContent = sk === "shield" ? "ESCUDO" : "RAILGUN";
            if (actIco) actIco.innerHTML = ICONS[sk === "shield" ? "shield" : "railgun"] || "";
        } else {
            if (actLbl) actLbl.textContent = "INTERACTUAR";
            if (actIco) actIco.innerHTML = ICONS.play || "";
        }
    }

    clearRoomObjects() {
        this.enemies = [];
        this.pendingSpawns = [];
        this.bullets = [];
        this.doors = [];
        this.stations = [];
        this.roomProps = [];
        this.minigame = null;
        this.chest = null;
        this.nearestStation = null;
        this.lockedEnemy = null;
        this.hpAlertTimer = 0;
        this.skillReadyTimer = 0;
        this.r2d.clearFx();
    }

    // ================= REFUGIO VIVO (BASE LUNAR) =================
    enterRefugio(triggerDialogue = false, spawnAtGreenhouse = false) {
        this.mode = "REFUGIO";
        this.arenaMode = "refugio";
        this.clearActiveRun();
        this.run = null;
        this.arenaW = SMALL_W;
        this.arenaH = SMALL_H;
        this.scrollCamera = false;
        this.cam.x = 0; this.cam.y = 0;
        this.voxelMap = new VoxelMap(SMALL_W, SMALL_H, 10);
        this.voxelMap.generateRefugioRoom();
        this.clearRoomObjects();
        this.audio.playBgm("refugio");

        this.ship.x = spawnAtGreenhouse ? 420 : 0;
        this.ship.y = spawnAtGreenhouse ? -110 : 145;
        this.ship.vx = 0; this.ship.vy = 0;
        this.ship.dashVx = 0; this.ship.dashVy = 0;
        this.ship.angle = spawnAtGreenhouse ? -Math.PI / 2 : 0;
        this.ship.shieldTimer = 0;
        this.ship.offCd = 0; this.ship.defCd = 0;
        this.doorGraceTimer = 0.65;

        this.stations = [
            { id: "portal", propKind: "stairs", icon: "portal", x: 0, y: -258, color: "#f4f2ea", shortLabel: "ESCALERAS AL BÚNKER", label: "DESCENDER AL BÚNKER" },
            { id: "saphyniel", propKind: "saphy", icon: "saphy", x: -335, y: -206, color: "#dcd6c2", shortLabel: "PANTALLA · SAPHYNIEL", label: "TRANSMISIÓN · OBSEQUIOS · SOBORNO" },
            { id: "flowers", propKind: "flower_chute", icon: "flower", x: -546, y: -92, color: "#9ce6f2", shortLabel: "ESCOTILLA DE FLORES", label: "ENTREGAR FLORES A SAPHY · MEJORAS" },
            { id: "greenhouse_door", propKind: "greenhouse_door", icon: "flower", x: 548, y: -110, color: "#9ce6f2", shortLabel: "PUERTA AL INVERNADERO", label: `SEMILLAS: ${this.save.seeds || 0} · CULTIVAR FLORES` },
            { id: "armory", propKind: "armory_door", unlocked: this.save.unlockedWing, icon: this.save.unlockedWing ? "railgun" : "lock", x: 548, y: 110, color: this.save.unlockedWing ? "#f4f2ea" : "#8b8d9e", shortLabel: this.save.unlockedWing ? "PUERTA A LA ARMERÍA" : "ARMERÍA SELLADA", label: this.save.unlockedWing ? "ARMAS Y HABILIDAD EQUIPADA" : "REQ: 6 FLORES O 2 AFINIDAD" }
        ];

        document.getElementById("boss-bar-wrap").classList.add("hidden");
        this.syncMobileButtons();
        this.syncHUD(true);
        this.syncCrtVisibility();

        if (triggerDialogue) {
            if (!this.save.metIntro) {
                this.save.metIntro = true;
                persistSave(this.save);
                this.ui.showVN(getIntroDialogue(), "REFUGIO // PRIMER ENCUENTRO");
            } else if (this.save.lastDeath || this.save.titleSecretFound || this.save.stats?.saphyCameraEgg || (this.save.stats?.lampsBroken || 0) >= 6) {
                const lines = getReactiveRefugioDialogue(this.save, false);
                this.ui.showVN(lines, `REFUGIO // INTENTO #${Math.max(1, this.save.attempts)}`);
                this.save.lastDeath = null;
                persistSave(this.save);
            }
        }
    }

    // ================= INVERNADERO LUNAR (CÚPULA CIRCULAR + TÚNEL IZQUIERDO + VISTA AL ESPACIO) =================
    enterInvernadero() {
        this.mode = "INVERNADERO";
        this.arenaMode = "invernadero";
        this.arenaW = INV_W;
        this.arenaH = INV_H;
        this.scrollCamera = false;
        this.cam.x = 0; this.cam.y = 0;
        this.voxelMap = new VoxelMap(INV_W, INV_H, 10);
        this.voxelMap.generateInvernaderoRoom();
        this.clearRoomObjects();
        this.audio.playBgm("invernadero");

        // Emerge cleanly from the left airlock tunnel into the circular dome!
        this.ship.x = -235;
        this.ship.y = 0;
        this.ship.vx = 0; this.ship.vy = 0;
        this.ship.dashVx = 0; this.ship.dashVy = 0;
        this.ship.angle = Math.PI / 2;
        this.doorGraceTimer = 0.65;

        this.rebuildInvernaderoStations();
        document.getElementById("boss-bar-wrap").classList.add("hidden");
        this.syncMobileButtons();
        this.syncHUD(true);
        this.syncCrtVisibility();
    }

    rebuildInvernaderoStations() {
        // 6 compact planters nestled cleanly inside the circular dome (center 70, 0)
        const coords = [
            [-40, -68], [180, -68],
            [-40, 68],  [180, 68],
            [18, 148],  [124, 148]
        ];
        this.stations = [
            { id: "inv_exit", propKind: "greenhouse_door", icon: "portal", x: -432, y: 0, color: "#f4f2ea", shortLabel: "VOLVER AL REFUGIO", label: "TÚNEL DE REGRESO" }
        ];
        const garden = this.save.garden || [];
        coords.forEach(([px, py], idx) => {
            const p = garden[idx] || { stage: 0, watered: false };
            let title = `MACETA #${idx + 1}`;
            let sub = `VACÍA · SEMILLAS: ${this.save.seeds || 0}`;
            let col = "#dcd6c2";
            if (p.stage === 1) { sub = p.watered ? "SEMILLA REGADA (CRECE AL BAJAR)" : "SEMILLA PLANTADA · REGAR"; col = "#dcd6c2"; }
            else if (p.stage === 2) { sub = p.watered ? "BROTE REGADO (CASI LISTO)" : "BROTE LUNAR · REGAR"; col = "#98dbab"; }
            else if (p.stage >= 3) { sub = "FLOR LUNAR MADURA · COSECHAR (+2 FLORES)"; col = "#9ce6f2"; }
            this.stations.push({
                id: `inv_plot_${idx}`,
                plotIdx: idx,
                propKind: "planter",
                stage: p.stage,
                watered: p.watered,
                icon: "flower",
                x: px, y: py,
                color: col,
                shortLabel: title,
                label: sub
            });
        });
    }

    interactGardenPlot(idx) {
        const p = this.save.garden[idx];
        if (!p) return;
        if (p.stage === 0) {
            if ((this.save.seeds || 0) <= 0) {
                this.ui.toast("No tienes Semillas. Encuentra más en los cofres del Búnker.");
                return;
            }
            this.save.seeds -= 1;
            p.stage = 1;
            p.watered = false;
            persistSave(this.save);
            this.audio.playSfx("pickup");
            this.r2d.spawnParticles(this.nearestStation.x, this.nearestStation.y, "#dcd6c2", 8, 110);
            this.ui.toast("Semilla plantada. Crecerá con tu próximo intento.");
        } else if (p.stage < 3) {
            if (p.watered) {
                this.ui.toast("Ya está regada. Crecerá más rápido tras tu próximo intento.");
                return;
            }
            p.watered = true;
            persistSave(this.save);
            this.audio.playSfx("crystal");
            this.r2d.spawnParticles(this.nearestStation.x, this.nearestStation.y, "#9ce6f2", 10, 120);
            this.ui.toast("Maceta regada (+crecimiento extra en tu próximo intento)");
        } else {
            const yieldFlores = p.wasWatered ? 2 : 1;
            p.stage = 0;
            p.watered = false;
            p.wasWatered = false;
            this.save.flores += yieldFlores;
            persistSave(this.save);
            this.audio.playSfx("seal");
            this.r2d.spawnRing(this.nearestStation.x, this.nearestStation.y, "#9ce6f2", 68);
            this.r2d.spawnParticles(this.nearestStation.x, this.nearestStation.y, "#9ce6f2", 16, 175);
            this.ui.toast(`¡Cosecha lunar: +${yieldFlores} ${yieldFlores === 1 ? "Flor permanente" : "Flores permanentes"}!`);
        }
        this.rebuildInvernaderoStations();
        this.syncHUD(false);
    }

    handleLeftAction() {
        if (this.mode === "REFUGIO" || this.mode === "PASILLO" || this.mode === "INVERNADERO") {
            if (this.nearestStation) this.interactStation(this.nearestStation);
            return;
        }
        if (this.mode === "COMBAT") {
            if (this.roomState.cleared) {
                const nearDoor = this.findNearestDoor(105);
                if (nearDoor) { this.enterDoor(nearDoor); return; }
            }
            if (this.ship.fireTimer <= 0) {
                this.firePrimaryWeapon();
                this.ship.fireTimer = 0.22 * this.run.fireRateMult;
            }
        }
    }

    handleRightAction() {
        if (this.mode === "COMBAT") this.fireEquippedSkill();
    }

    getEquippedSkill() {
        return this.save.equippedSkill === "shield" ? "shield" : "railgun";
    }

    fireEquippedSkill() {
        if (this.getEquippedSkill() === "shield") this.fireDefensiveSkill();
        else this.fireOffensiveSkill();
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
    }

    interactStation(st) {
        if (st.id === "portal") { this.runRoomGlitchTransition(() => this.startRun()); return; }
        if (st.id === "saphyniel") { this.openSaphynielPanel(); return; }
        if (st.id === "flowers") { this.openFlowersPanel(); return; }
        if (st.id === "greenhouse_door") { this.runRoomGlitchTransition(() => this.enterInvernadero()); return; }
        if (st.id === "inv_exit") { this.runRoomGlitchTransition(() => this.enterRefugio(false, true)); return; }
        if (typeof st.plotIdx === "number") { this.interactGardenPlot(st.plotIdx); return; }
        if (st.id === "armory") { this.openArmoryPanel(); return; }
        if (st.id === "pasillo_saphy") {
            const ps = this.pasilloState;
            const grantBoonAfter = (ps.rewardType === "boon" && !ps.boonClaimed);
            this.ui.showVN(
                getCorridorDialogue(ps.floor, ps.nextRoom, ps.rewardType, ps.nextIsBoss, this.save),
                `PASILLO // PISO ${ps.floor}`,
                grantBoonAfter ? () => {
                    this.openBoonPicker(() => {
                        ps.boonClaimed = true;
                        st.label = "HABLAR CON SAPHYNIEL";
                        this.saveRunCheckpoint(null, null, true);
                    });
                } : null,
                { inPerson: true }
            );
            return;
        }
        if (st.id === "pasillo_shop") { this.openShopPanel(); return; }
        if (st.id === "pasillo_boon") {
            if (st.claimed) { this.ui.toast("Ya recibiste la bendición de esta fuente"); return; }
            this.openBoonPicker(() => {
                st.claimed = true;
                st.label = "FUENTE AGOTADA";
                this.saveRunCheckpoint(null, null, true);
            });
            return;
        }
        if (st.id === "pasillo_reward") {
            if (st.claimed) { this.ui.toast("Ya reclamaste esta recompensa"); return; }
            this.claimPasilloProp(st);
            return;
        }
        if (st.id === "pasillo_next") {
            const ps = this.pasilloState;
            this.runRoomGlitchTransition(() => this.loadRoom(ps.nextFloor, ps.nextRoom, ps.nextIsBoss));
            return;
        }
        if (st.id === "wing") {
            if (this.save.unlockedWing) {
                this.ui.showVN([{ speaker: "SAPHYNIEL", portrait: "happy", text: "Esta sección del Búnker ya está abierta. Pronto guardaremos aquí nuevas armas principales y reliquias." }], "ALA DEL BÚNKER");
            } else if (this.save.flores >= 6 || this.save.affinity >= 2) {
                this.ui.openPanel({
                    kicker: "SECCIÓN DEL BÚNKER",
                    title: "DESBLOQUEAR ALA LATERAL",
                    desc: "Abre esta puerta del Refugio usando 6 Flores (o gratis si ya tienes 2 de afinidad con Saphyniel).",
                    cards: [{
                        tagHtml: `${iconHtml("flower")} DESBLOQUEO PERMANENTE`,
                        title: "Abrir Ala del Búnker",
                        desc: "Recibes +1 corazón máximo permanente y habilitas el archivo del Refugio.",
                        costHtml: this.save.affinity >= 2 ? `${iconHtml("heart")} GRATIS (2 AFINIDAD)` : `${iconHtml("flower")} 6 FLORES`,
                        onSelect: () => {
                            if (this.save.affinity < 2) this.save.flores -= 6;
                            this.save.unlockedWing = true;
                            persistSave(this.save);
                            this.ui.closePanel();
                            this.audio.playSfx("seal");
                            this.enterRefugio(false);
                            this.ui.toast("Ala del Búnker desbloqueada");
                        }
                    }]
                });
            } else {
                this.ui.toast("Necesitas 6 Flores o 2 de afinidad para abrirla");
            }
        }
    }

    claimPasilloProp(st) {
        st.claimed = true;
        st.label = "RECLAMADO";
        this.saveRunCheckpoint(null, null, true);
        this.audio.playSfx("crystal");
        this.r2d.spawnRing(st.x, st.y, st.color, 72);
        this.r2d.spawnParticles(st.x, st.y, st.color, 14, 175);

        if (st.rewardKind === "gold") {
            for (let k = 0; k < 5; k++) {
                this.r2d.spawnTeleportOrb(st.x, st.y, "gold", "#e5c158", () => {
                    this.run.gold += 5;
                    this.audio.playSfx("pickup");
                    this.syncHUD(false);
                });
            }
            this.ui.toast("Cofre abierto: +25 Oro");
        } else if (st.rewardKind === "flower") {
            for (let k = 0; k < 2; k++) {
                this.r2d.spawnTeleportOrb(st.x, st.y, "flower", "#6ee7ff", () => {
                    this.save.flores += 1;
                    persistSave(this.save);
                    this.audio.playSfx("pickup");
                    this.syncHUD(false);
                });
            }
            this.ui.toast("Florero recogido: +2 Flores");
        } else if (st.rewardKind === "gift") {
            const gId = GIFT_IDS[(Math.random() * GIFT_IDS.length) | 0];
            this.r2d.spawnTeleportOrb(st.x, st.y, "gift", "#e879f9", () => {
                this.save.gifts.push(gId);
                persistSave(this.save);
                this.audio.playSfx("seal");
                this.ui.toast(`Obsequio obtenido: ${GIFT_CATALOG[gId].name}`);
                this.syncHUD(false);
            });
            for (let k = 0; k < 2; k++) {
                this.r2d.spawnTeleportOrb(st.x, st.y, "gold", "#e5c158", () => {
                    this.run.gold += 10;
                    this.syncHUD(false);
                });
            }
        }
    }

    // Visual Novel 3-choice hub for Saphyniel (NO square menu, NO equipment swap here!)
    openSaphynielPanel() {
        const giftCount = this.save.gifts.length;
        const bribeText = this.save.bribeActive
            ? "Ofrecer 3 Flores (Soborno activo)"
            : `Ofrecer 3 Flores (${this.save.flores}/3)`;

        const greet = getRefugioHubGreeting(this.save);
        this.ui.showVN([{
            speaker: "SAPHYNIEL",
            portrait: greet.portrait,
            text: greet.text,
            choices: [
                {
                    label: "Hablar con Saphyniel",
                    onPick: () => {
                        setTimeout(() => {
                            this.ui.showVN(getReactiveRefugioDialogue(this.save, true), `SAPHYNIEL // AFINIDAD ${this.save.affinity}`);
                        }, 10);
                    }
                },
                {
                    label: bribeText,
                    onPick: () => {
                        if (this.save.bribeActive) {
                            setTimeout(() => this.ui.showVN([{
                                speaker: "SAPHYNIEL", portrait: "smug",
                                text: "Ya tenemos un trato activo para tu próximo descenso. No seas impaciente."
                            }], "SOBORNO ACTIVO"), 10);
                            return;
                        }
                        if (this.save.flores < 3) {
                            setTimeout(() => this.ui.showVN([{
                                speaker: "SAPHYNIEL", portrait: "deadpan",
                                text: "¿Sin 3 Flores? Qué decepción... cultiva algunas en el Invernadero o tráemelas del Búnker primero."
                            }], "FLORES INSUFICIENTES"), 10);
                            return;
                        }
                        this.save.flores -= 3;
                        this.save.bribeActive = true;
                        this.save.stats.flowersGiven = (this.save.stats.flowersGiven || 0) + 3;
                        persistSave(this.save);
                        this.syncHUD();
                        this.audio.playSfx("crystal");
                        setTimeout(() => this.ui.showVN([{
                            speaker: "SAPHYNIEL", portrait: "excited",
                            text: "Hmm... qué aroma tan dulce tienen estas Flores. Trato hecho: en tu siguiente descenso empezarás con +25% de daño."
                        }], "SOBORNO ACEPTADO"), 10);
                    }
                },
                {
                    label: `Regalar un Obsequio (${giftCount})`,
                    onPick: () => {
                        if (giftCount <= 0) {
                            setTimeout(() => this.ui.showVN([{
                                speaker: "SAPHYNIEL", portrait: "confused",
                                text: "¿Con las manos vacías? Si encuentras algún Obsequio en el Búnker, vuelve a llamarme."
                            }], "SIN OBSEQUIOS"), 10);
                        } else {
                            setTimeout(() => this.openGiftPickerPanel(), 10);
                        }
                    }
                },
                {
                    label: "Olvídalo...",
                    onPick: () => {}
                }
            ]
        }], `REFUGIO // AFINIDAD ${this.save.affinity}`);
    }

    openGiftPickerPanel() {
        const giftCounts = {};
        this.save.gifts.forEach((id) => { giftCounts[id] = (giftCounts[id] || 0) + 1; });
        const cards = [];
        Object.entries(giftCounts).forEach(([id, count]) => {
            const g = GIFT_CATALOG[id];
            if (!g) return;
            cards.push({
                tagHtml: `${iconHtml("gift")} OBSEQUIO (x${count}) · +${g.hearts} AFINIDAD`,
                title: `Regalar ${g.name}`,
                desc: g.desc,
                costHtml: `${iconHtml("heart")} +${g.hearts} AFINIDAD`,
                onSelect: () => {
                    const idx = this.save.gifts.indexOf(id);
                    if (idx >= 0) this.save.gifts.splice(idx, 1);
                    this.save.affinity += g.hearts;
                    persistSave(this.save);
                    this.syncHUD();
                    this.ui.closePanel();
                    this.audio.playSfx("seal");
                    this.ui.showVN([{ speaker: "SAPHYNIEL", portrait: g.portrait || "happy", text: g.reaction }], `AFINIDAD +${g.hearts}`);
                }
            });
        });
        this.ui.openPanel({
            kicker: `${iconHtml("gift")} ELEGIR OBSEQUIO · AFINIDAD ${this.save.affinity}`,
            title: "ENTREGAR OBSEQUIO",
            desc: "Selecciona qué Obsequio quieres enviarle a Saphyniel.",
            cards
        });
    }

    openFlowersPanel() {
        const cards = PERMANENT_UPGRADES.map((u) => {
            const lvl = this.save.upgrades[u.key] || 0;
            const maxed = lvl >= u.maxLevel;
            const cost = u.baseCost + lvl * 3;
            return {
                tagHtml: `${iconHtml("flower")} NIVEL ${lvl}/${u.maxLevel}`,
                title: u.title,
                desc: u.desc,
                costHtml: maxed ? "NIVEL MÁXIMO" : `${iconHtml("flower")} ${cost} FLORES`,
                disabled: maxed || this.save.flores < cost,
                onSelect: () => {
                    this.save.flores -= cost;
                    this.save.upgrades[u.key] = lvl + 1;
                    this.save.stats.flowersGiven = (this.save.stats.flowersGiven || 0) + cost;
                    persistSave(this.save);
                    this.syncHUD();
                    this.audio.playSfx("crystal");
                    this.ui.toast(`${u.title} mejorado (Nv. ${lvl + 1})`);
                    this.openFlowersPanel();
                }
            };
        });

        this.ui.openPanel({
            kicker: `${iconHtml("flower")} ESCOTILLA DE FLORES · ${this.save.flores} FLORES`,
            title: "ESCOTILLA DE MEJORAS",
            desc: "Envía tus Flores por la rendija hacia el otro lado. Saphyniel enviará mejoras permanentes para tu nave.",
            cards
        });
    }

    openArmoryPanel() {
        if (!this.save.unlockedWing) {
            if (this.save.flores >= 6 || this.save.affinity >= 2) {
                this.ui.openPanel({
                    kicker: "ARMERÍA // ALA DEL REFUGIO",
                    title: "DESBLOQUEAR ARMERÍA",
                    desc: "Abre la Armería usando 6 Flores (o gratis si ya tienes 2 de afinidad con Saphyniel).",
                    cards: [{
                        tagHtml: `${iconHtml("flower")} DESBLOQUEO PERMANENTE`,
                        title: "Abrir Armería del Refugio",
                        desc: "Recibes +1 corazón máximo permanente y acceso rápido para equipar armas y habilidades.",
                        costHtml: this.save.affinity >= 2 ? `${iconHtml("heart")} GRATIS (2 AFINIDAD)` : `${iconHtml("flower")} 6 FLORES`,
                        onSelect: () => {
                            if (this.save.affinity < 2) this.save.flores -= 6;
                            this.save.unlockedWing = true;
                            persistSave(this.save);
                            this.ui.closePanel();
                            this.audio.playSfx("seal");
                            this.enterRefugio(false);
                            this.ui.toast("Armería del Refugio desbloqueada");
                        }
                    }]
                });
            } else {
                this.ui.toast("Armería sellada · Necesitas 6 Flores o 2 de afinidad");
            }
            return;
        }

        const curSk = this.getEquippedSkill();
        this.ui.openPanel({
            kicker: `${iconHtml("railgun")} ARMERÍA DEL REFUGIO`,
            title: "EQUIPAMIENTO DE NAVE",
            desc: "Selecciona tu habilidad activa (Clic Derecho). Cada habilidad tiene su propio tiempo de recarga y se acelera al infligir daño.",
            cards: [
                {
                    tagHtml: `${iconHtml("railgun")} OFENSIVA · ${SKILL_COOLDOWNS.railgun}s`,
                    title: "Railgun Perforadora",
                    desc: "Dispara un haz en línea recta que atraviesa enemigos y calcina muros de píxeles.",
                    costHtml: curSk === "railgun" ? "EQUIPADA" : "EQUIPAR",
                    disabled: curSk === "railgun",
                    onSelect: () => {
                        this.save.equippedSkill = "railgun";
                        persistSave(this.save);
                        this.audio.playSfx("crystal");
                        this.syncHUD(false);
                        this.openArmoryPanel();
                    }
                },
                {
                    tagHtml: `${iconHtml("shield")} DEFENSIVA · ${SKILL_COOLDOWNS.shield}s`,
                    title: "Escudo Fase",
                    desc: "Barrera invulnerable temporal que destruye balas enemigas + impulso direccional.",
                    costHtml: curSk === "shield" ? "EQUIPADA" : "EQUIPAR",
                    disabled: curSk === "shield",
                    onSelect: () => {
                        this.save.equippedSkill = "shield";
                        persistSave(this.save);
                        this.audio.playSfx("crystal");
                        this.syncHUD(false);
                        this.openArmoryPanel();
                    }
                }
            ]
        });
    }

    // ================= RUN & COMBAT =================
    startRun() {
        this.save.attempts += 1;
        const hasBribe = this.save.bribeActive;
        this.save.bribeActive = false;

        // Grow planted Lunar Greenhouse seeds on every run!
        if (Array.isArray(this.save.garden)) {
            for (const p of this.save.garden) {
                if (p.stage >= 1 && p.stage < 3) {
                    if (p.watered) p.wasWatered = true;
                    p.stage = Math.min(3, p.stage + (p.watered ? 2 : 1));
                    p.watered = false;
                }
            }
        }
        persistSave(this.save);

        // 1 Base Heart (+ permanent upgrades / unlocked wing)
        const maxHp = 1 + (this.save.upgrades.maxHp || 0) + (this.save.unlockedWing ? 1 : 0);
        this.run = {
            hp: maxHp,
            maxHp,
            tookDamage: false,
            gold: (this.save.upgrades.startGold || 0) * 15,
            minigameDoneThisRun: false,
            damageMult: 1 + (hasBribe ? 0.25 : 0),
            fireRateMult: Math.pow(0.9, this.save.upgrades.fireRate || 0),
            moveSpeed: 310 + (this.save.upgrades.moveSpeed || 0) * 28,
            offCdMult: 1,
            defCdMult: 1,
            railDmgMult: 1,
            shieldDurBonus: 0,
            boons: hasBribe ? ["Soborno +25%"] : []
        };
        this.ship.offCd = 0;
        this.ship.defCd = 0;
        this.wasSkillCooling = false;
        this.saveRunCheckpoint("refugio", null, false);

        this.loadRoom(1, 1, false);
    }

    loadRoom(floor, room, isBossRoom = false) {
        this.mode = "COMBAT";
        this.pasilloState = null;
        this.clearRoomObjects();

        // Block 4: Random Side-Scroll Flight Minigame Room (NieR:Automata / Flappy-Dash style) on rooms 2 or 4!
        const rollMinigame = !isBossRoom && (room === 2 || room === 4)
            && ((!this.run?.minigameDoneThisRun && room === 4 && floor === 1) || Math.random() < 0.28);
        if (rollMinigame) {
            this.startMinigameRoom(floor, room);
            return;
        }

        // Normal combat rooms are LARGE explorable chambers with scrolling camera; Boss rooms fit cleanly on screen!
        this.scrollCamera = !isBossRoom;
        this.arenaW = isBossRoom ? SMALL_W : LARGE_W;
        this.arenaH = isBossRoom ? SMALL_H : LARGE_H;
        // Floor 1 uses the flat-2D Marble & Gold Chessboard overhaul across ALL its rooms!
        this.arenaMode = (floor === 1 || (isBossRoom && floor === 2)) ? "chess" : "combat";

        this.voxelMap = new VoxelMap(this.arenaW, this.arenaH, 10);
        if (isBossRoom) this.voxelMap.generateOpenRoom(false, floor === 1 ? "chess" : "bunker");
        else {
            this.voxelMap.generateCombatRoom(floor, room);
            this.voxelMap.revealLamps();
        }

        this.roomState = {
            floor, room, isBossRoom, isMinigame: false,
            wave: 1, maxWaves: isBossRoom ? 1 : 2,
            waveTimer: WAVE_TIMEOUT_SEC,
            cleared: false
        };

        // Guaranteed wall-free player spawn
        const startSpot = this.voxelMap.findNearestClearSpot(0, this.arenaH - 115, 42);
        this.ship.x = startSpot.x;
        this.ship.y = startSpot.y;
        this.ship.vx = 0; this.ship.vy = 0;
        this.ship.dashVx = 0; this.ship.dashVy = 0;
        this.ship.angle = 0;
        this.ship.iFrames = 0.85;
        this.cam.x = this.ship.x;
        this.cam.y = this.ship.y;

        // Interactive room elements: chain-exploding barrels & floor traps!
        if (!isBossRoom) this.spawnRoomInteractables(floor, room);

        // Start equipped skill charging immediately upon entering a combat room!
        const sk = this.getEquippedSkill();
        const maxCd = SKILL_COOLDOWNS[sk] * (sk === "shield" ? (this.run?.defCdMult || 1) : (this.run?.offCdMult || 1));
        if (sk === "shield") {
            if (this.ship.defCd <= 0) this.ship.defCd = maxCd * 0.72;
        } else {
            if (this.ship.offCd <= 0) this.ship.offCd = maxCd * 0.72;
        }
        this.wasSkillCooling = true;

        this.syncMobileButtons();

        if (isBossRoom) {
            this.audio.playBgm("boss");
            this.spawnFloorBoss(floor);
        } else {
            this.audio.playBgm(floor === 1 ? "combat1" : "combat2");
            this.queueWaveTelegraphs(1);
        }

        this.syncHUD(true);
        this.syncCrtVisibility();
    }

    // Block 4: Side-Scroll Flight Minigame Room (NieR:Automata / Flappy-Dash style!)
    startMinigameRoom(floor, room) {
        if (this.run) this.run.minigameDoneThisRun = true;
        this.scrollCamera = false;
        this.arenaW = SMALL_W;
        this.arenaH = SMALL_H;
        this.arenaMode = "minigame";
        this.voxelMap = new VoxelMap(SMALL_W, SMALL_H, 10);
        this.voxelMap.generateOpenRoom(false, "bunker");

        this.roomState = {
            floor, room, isBossRoom: false, isMinigame: true,
            wave: 1, maxWaves: 1, waveTimer: 99, cleared: false
        };
        this.minigame = {
            elapsed: 0,
            duration: 21,
            scrollSpeed: 230 + floor * 26,
            scrollOffset: 0,
            obstacles: [],
            spawnObsTimer: 1.0,
            spawnEnemyTimer: 1.35
        };

        this.ship.x = -360;
        this.ship.y = 0;
        this.ship.vx = 0; this.ship.vy = 0;
        this.ship.dashVx = 0; this.ship.dashVy = 0;
        this.ship.angle = Math.PI / 2; // Facing RIGHT!
        this.ship.iFrames = 1.0;
        this.cam.x = 0; this.cam.y = 0;

        const sk = this.getEquippedSkill();
        const maxCd = SKILL_COOLDOWNS[sk] * (sk === "shield" ? (this.run?.defCdMult || 1) : (this.run?.offCdMult || 1));
        if (sk === "shield") this.ship.defCd = Math.min(this.ship.defCd, maxCd * 0.5);
        else this.ship.offCd = Math.min(this.ship.offCd, maxCd * 0.5);
        this.wasSkillCooling = true;

        this.syncMobileButtons();
        this.audio.playBgm("combat2");
        this.ui.toast("BRECHA DE VUELO // ESQUIVA PILARES Y DERROTA OLEADAS");
        this.syncHUD(true);
        this.syncCrtVisibility();
    }

    updateMinigame(dt, nowSec) {
        const mg = this.minigame;
        if (!mg || this.roomState.cleared) return;

        mg.elapsed += dt;
        mg.scrollOffset += mg.scrollSpeed * dt;
        // Keep ship locked to horizontal side-scroll flight facing right!
        this.ship.angle = Math.PI / 2;
        this.ship.x = Math.max(-this.arenaW + 38, Math.min(-60, this.ship.x));
        this.ship.y = Math.max(-this.arenaH + 34, Math.min(this.arenaH - 34, this.ship.y));

        // Spawn scrolling Flappy-Dash obstacle pillars with a clear flyable gap!
        mg.spawnObsTimer -= dt;
        if (mg.spawnObsTimer <= 0 && mg.elapsed < mg.duration - 2.2) {
            mg.spawnObsTimer = Math.max(1.25, 1.85 - this.roomState.floor * 0.14);
            const gapH = Math.max(138, 166 - this.roomState.floor * 8);
            const gapY = (Math.random() - 0.5) * (this.arenaH * 2 - gapH - 120);
            mg.obstacles.push({
                x: this.arenaW + 64,
                w: 44,
                gapY,
                gapH,
                brokenTop: false,
                brokenBottom: false
            });
        }

        // Spawn incoming side-scroll enemies from the right edge!
        mg.spawnEnemyTimer -= dt;
        if (mg.spawnEnemyTimer <= 0 && mg.elapsed < mg.duration - 1.8) {
            mg.spawnEnemyTimer = Math.max(1.05, 1.55 - this.roomState.floor * 0.12);
            const ey = (Math.random() - 0.5) * (this.arenaH * 1.55);
            const eHp = 1.8 + this.roomState.floor * 0.6;
            this.enemies.push({
                kind: "mg_drone", x: this.arenaW + 34, y: ey,
                vx: -(185 + this.roomState.floor * 24), vy: Math.sin(nowSec * 3) * 55,
                kbX: 0, kbY: 0, aimX: -1, aimY: 0,
                squashX: 1, squashY: 1, hp: eHp, maxHp: eHp, hitFlash: 0,
                radius: 15, fireTimer: 0.9 + Math.random() * 0.6,
                hasLOS: true, visibleInLight: true,
                displayName: "INTERCEPTOR", bossTitle: null
            });
        }

        // Update obstacle pillars & ship collision
        for (let i = mg.obstacles.length - 1; i >= 0; i--) {
            const ob = mg.obstacles[i];
            ob.x -= mg.scrollSpeed * dt;
            if (ob.x < -this.arenaW - 90) { mg.obstacles.splice(i, 1); continue; }

            const halfW = ob.w / 2;
            const topEnd = ob.gapY - ob.gapH / 2;
            const botStart = ob.gapY + ob.gapH / 2;
            if (Math.abs(this.ship.x - ob.x) < halfW + 12) {
                const hitTop = !ob.brokenTop && (this.ship.y - 11 < topEnd);
                const hitBot = !ob.brokenBottom && (this.ship.y + 11 > botStart);
                if ((hitTop || hitBot) && this.ship.shieldTimer <= 0) {
                    this.damagePlayer("Pilar de Brecha de Vuelo", 1);
                }
            }
        }

        // Move incoming side-scroll enemies
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const e = this.enemies[i];
            e.visibleInLight = true;
            e.hasLOS = true;
            if (e.hitFlash > 0) e.hitFlash -= dt;
            e.x += (e.vx || -190) * dt;
            e.y += Math.sin(nowSec * 3.5 + i) * 65 * dt;
            e.y = Math.max(-this.arenaH + 34, Math.min(this.arenaH - 34, e.y));
            e.fireTimer -= dt;
            if (e.fireTimer <= 0 && e.x > this.ship.x + 80) {
                e.fireTimer = 1.45;
                this.spawnEnemyBullet(e.x - 12, e.y, -340, 0, false, 1);
            }
            if (Math.hypot(e.x - this.ship.x, e.y - this.ship.y) < e.radius + 11) {
                this.damagePlayer("Interceptor de Vuelo", 1);
                e.hp = 0;
            }
            if (e.x < -this.arenaW - 50) this.enemies.splice(i, 1);
        }

        // Complete flight breach when duration finishes!
        if (mg.elapsed >= mg.duration) {
            for (const ob of mg.obstacles) {
                this.r2d.spawnParticles(ob.x, ob.gapY - ob.gapH / 2 - 40, "#d8b458", 8, 180);
                this.r2d.spawnParticles(ob.x, ob.gapY + ob.gapH / 2 + 40, "#d8b458", 8, 180);
            }
            mg.obstacles = [];
            this.enemies = [];
            this.save.stats.minigamesCleared = (this.save.stats.minigamesCleared || 0) + 1;
            persistSave(this.save);
            this.slowMoTimer = 0.25;
            this.onRoomCleared();
        }
    }

    // Block 5: Detect when a Cracked Secret Wall is shattered & allow claiming the hidden Lore/Seed cache!
    checkSecretWallBreach() {
        if (this.voxelMap?.checkSecretAlcoveOpened()) {
            const alc = this.voxelMap.secretAlcove;
            this.save.stats.secretsBroken = (this.save.stats.secretsBroken || 0) + 1;
            persistSave(this.save);
            this.audio.playSfx("seal");
            this.r2d.addShake(7);
            this.r2d.spawnRing(alc.x, alc.y, "#9ce6f2", 86);
            this.r2d.spawnParticles(alc.x, alc.y, "#9ce6f2", 18, 190);
            this.ui.toast("¡MURO AGRIETADO ROTO! Cámara secreta revelada");
        }
    }

    claimSecretCache() {
        const alc = this.voxelMap?.secretAlcove;
        if (!alc || !alc.opened || alc.claimed) return;
        alc.claimed = true;
        this.audio.playSfx("crystal");
        this.r2d.spawnRing(alc.x, alc.y, "#d8b458", 74);
        this.r2d.spawnParticles(alc.x, alc.y, "#9ce6f2", 18, 180);

        this.save.seeds = (this.save.seeds || 0) + 1;
        if (Math.random() < 0.45) {
            const gId = GIFT_IDS[(Math.random() * GIFT_IDS.length) | 0];
            this.save.gifts.push(gId);
            this.ui.toast(`Cámara secreta: +1 Semilla y ${GIFT_CATALOG[gId].name}`);
        } else {
            this.ui.toast("Cámara secreta: +1 Semilla Lunar y Registro de Archivo");
        }

        const logIdx = Math.min(LORE_LOGS.length - 1, this.save.stats.loreFound || 0);
        const log = LORE_LOGS[logIdx];
        this.save.stats.loreFound = Math.min(LORE_LOGS.length, (this.save.stats.loreFound || 0) + 1);
        persistSave(this.save);
        this.syncHUD(false);
        if (log) this.ui.showVN(log.lines, log.title);
    }

    // Interactive Room Elements: Explosive Chain Barrels & Floor Traps (puddles removed!)
    spawnRoomInteractables(floor, room) {
        const occupied = [{ x: this.ship.x, y: this.ship.y, r: 145 }];
        const isFree = (x, y, rad) => occupied.every((o) => Math.hypot(o.x - x, o.y - y) > o.r + rad);

        // 1. Floor Traps (2-3 pressure/cycle spike tiles)
        const trapCount = 2 + (room >= 3 ? 1 : 0);
        for (let i = 0; i < trapCount; i++) {
            for (let t = 0; t < 24; t++) {
                const sp = this.voxelMap.findRandomClearSpot(44, this.ship.x, this.ship.y, 185);
                if (isFree(sp.x, sp.y, 58)) {
                    this.roomProps.push({
                        kind: "trap", x: sp.x, y: sp.y, radius: 26,
                        state: "idle", timer: 1.6 + i * 1.1, hitCooldown: 0
                    });
                    occupied.push({ x: sp.x, y: sp.y, r: 52 });
                    break;
                }
            }
        }

        // 2. Explosive Barrels (4-5, placed near cover & occasionally in chain pairs!)
        const barrelCount = 4 + (room % 2);
        for (let i = 0; i < barrelCount; i++) {
            for (let t = 0; t < 30; t++) {
                const sp = this.voxelMap.findRandomClearSpot(26, this.ship.x, this.ship.y, 170);
                if (isFree(sp.x, sp.y, 44)) {
                    this.roomProps.push({
                        kind: "barrel", x: sp.x, y: sp.y, radius: 15,
                        hp: 2, maxHp: 2, fuseTimer: 0, hitFlash: 0, exploded: false
                    });
                    occupied.push({ x: sp.x, y: sp.y, r: 40 });
                    // Occasionally spawn a chain-reaction partner barrel nearby!
                    if (i === 0 || i === 2) {
                        const partner = this.voxelMap.findNearestClearSpot(sp.x + 62, sp.y + 18, 22);
                        if (Math.hypot(partner.x - sp.x, partner.y - sp.y) < 105 && Math.hypot(partner.x - sp.x, partner.y - sp.y) > 36) {
                            this.roomProps.push({
                                kind: "barrel", x: partner.x, y: partner.y, radius: 15,
                                hp: 2, maxHp: 2, fuseTimer: 0, hitFlash: 0, exploded: false
                            });
                            occupied.push({ x: partner.x, y: partner.y, r: 36 });
                        }
                    }
                    break;
                }
            }
        }
    }

    explodeBarrel(barrel) {
        if (!barrel || barrel.exploded) return;
        barrel.exploded = true;
        const bx = barrel.x, by = barrel.y;

        this.audio.playSfx("explode");
        this.r2d.addShake(9);
        this.r2d.addChroma(4.5);
        this.r2d.addFlash(0.14, "255, 192, 110");
        this.r2d.spawnRing(bx, by, "#ff7b3b", 108);
        this.r2d.spawnParticles(bx, by, "#ff9b42", 22, 240);
        this.r2d.spawnParticles(bx, by, "#fff3cc", 10, 175);

        // Destroys nearby voxel pixel walls, cracked secret walls & checks broken wall lamps!
        this.voxelMap.damageRadius(bx, by, 52, 99, 20);
        this.checkSecretWallBreach();
        this.handleBrokenLamps(this.voxelMap.checkBrokenLamps(bx, by, 56));
        this.save.stats.barrelsExploded = (this.save.stats.barrelsExploded || 0) + 1;

        // Heavy AoE damage to enemies in blast radius
        for (const e of this.enemies) {
            const d = Math.hypot(e.x - bx, e.y - by);
            if (d <= 122 + e.radius) {
                const nx = (e.x - bx) / (d || 1), ny = (e.y - by) / (d || 1);
                this.damageEnemy(e, 6.8 * (this.run?.damageMult || 1), true, nx, ny);
            }
        }
        // Damage player if standing right next to exploding barrel (unless shielded)
        if (Math.hypot(this.ship.x - bx, this.ship.y - by) <= 68 && this.ship.shieldTimer <= 0) {
            this.damagePlayer("Barril explosivo", 1);
        }
        // Chain-detonate nearby barrels & electrify nearby puddles!
        for (const p of this.roomProps) {
            if (p === barrel) continue;
            if (p.kind === "barrel" && !p.exploded && p.fuseTimer <= 0 && Math.hypot(p.x - bx, p.y - by) <= 145) {
                p.fuseTimer = 0.14;
            } else if (p.kind === "puddle" && Math.hypot(p.x - bx, p.y - by) <= Math.max(p.rx, p.ry) + 95) {
                p.electrifiedTimer = Math.max(p.electrifiedTimer, 2.5);
            }
        }
    }

    updateRoomProps(dt) {
        if (!this.roomProps.length) return;
        for (let i = this.roomProps.length - 1; i >= 0; i--) {
            const p = this.roomProps[i];
            if (p.kind === "barrel") {
                if (p.exploded) { this.roomProps.splice(i, 1); continue; }
                if (p.hitFlash > 0) p.hitFlash = Math.max(0, p.hitFlash - dt);
                if (p.fuseTimer > 0) {
                    p.fuseTimer -= dt;
                    if (p.fuseTimer <= 0) { this.explodeBarrel(p); this.roomProps.splice(i, 1); }
                }
            } else if (p.kind === "puddle") {
                if (p.electrifiedTimer > 0) {
                    p.electrifiedTimer = Math.max(0, p.electrifiedTimer - dt);
                    p.zapTick -= dt;
                    if (p.zapTick <= 0) {
                        p.zapTick = 0.24;
                        this.r2d.spawnParticles(p.x + (Math.random() - 0.5) * p.rx * 1.3, p.y + (Math.random() - 0.5) * p.ry * 1.3, "#7ef0ff", 4, 110);
                        for (const e of this.enemies) {
                            if ((e.jumpOffset || 0) > 10) continue;
                            const nx = (e.x - p.x) / p.rx, ny = (e.y - p.y) / p.ry;
                            if (nx * nx + ny * ny <= 1.08) {
                                this.damageEnemy(e, 1.15 * (this.run?.damageMult || 1), false, 0, -1);
                            }
                        }
                    }
                }
            } else if (p.kind === "trap") {
                if (p.hitCooldown > 0) p.hitCooldown = Math.max(0, p.hitCooldown - dt);
                const shipOn = Math.hypot(this.ship.x - p.x, this.ship.y - p.y) < p.radius + 8;
                const enemyOn = this.enemies.some((e) => (e.jumpOffset || 0) < 8 && Math.hypot(e.x - p.x, e.y - p.y) < p.radius + e.radius * 0.7);

                if (p.state === "idle") {
                    p.timer -= dt;
                    if (shipOn || enemyOn || p.timer <= 0) {
                        p.state = "arming";
                        p.timer = 0.62;
                        this.audio.beep(520, 0.04, "square", 0.02);
                    }
                } else if (p.state === "arming") {
                    p.timer -= dt;
                    if (p.timer <= 0) {
                        p.state = "active";
                        p.timer = 0.58;
                        this.audio.beep(220, 0.07, "sawtooth", 0.032);
                        this.r2d.spawnRing(p.x, p.y, "#e84858", 34);
                    }
                } else if (p.state === "active") {
                    p.timer -= dt;
                    if (p.hitCooldown <= 0) {
                        let hitAny = false;
                        if (shipOn && this.ship.shieldTimer <= 0) {
                            this.damagePlayer("Trampa del tablero", 1);
                            hitAny = true;
                        }
                        for (const e of this.enemies) {
                            if ((e.jumpOffset || 0) < 8 && Math.hypot(e.x - p.x, e.y - p.y) < p.radius + e.radius * 0.75) {
                                this.damageEnemy(e, 2.4, true, 0, -1);
                                hitAny = true;
                            }
                        }
                        if (hitAny) p.hitCooldown = 0.55;
                    }
                    if (p.timer <= 0) {
                        p.state = "idle";
                        p.timer = 2.5 + Math.random() * 1.2;
                    }
                }
            }
        }
    }

    // Queue blinking warning telegraphs BEFORE enemies spawn! (Floor 1 = Thematic Chess Bestiary + Room HP Scaling)
    queueWaveTelegraphs(waveNum) {
        const { floor, room } = this.roomState;
        const isMinibossRoom = (room === 1 || room === 3);
        const count = 2 + floor + waveNum + (room >= 4 ? 1 : 0);
        const roomScale = 1 + (room - 1) * 0.18 + (floor - 1) * 0.45;

        const kinds = floor === 1
            ? (room === 1
                ? ["chess_pawn", "chess_bishop", "chess_rook", "chess_pawn"]
                : ["chess_pawn", "chess_bishop", "chess_rook", "chess_knight"])
            : ["drone", "turret", "charger"];

        const hpMultByKind = {
            chess_pawn: 0.92,
            chess_bishop: 1.05,
            chess_rook: 1.85,
            chess_knight: 1.25,
            turret: 1.3
        };

        this.audio.beep(480, 0.08, "square", 0.03);
        for (let i = 0; i < count; i++) {
            const kind = kinds[(i + room + waveNum) % kinds.length];
            const spot = this.voxelMap.findRandomClearSpot(46, this.ship.x, this.ship.y, 215);
            const baseHp = 2.6 * roomScale * (hpMultByKind[kind] || 1);
            this.pendingSpawns.push({
                kind, x: spot.x, y: spot.y,
                hp: Math.round(baseHp * 10) / 10,
                bossTitle: null,
                timer: 1.05 + i * 0.08,
                maxTimer: 1.05 + i * 0.08
            });
        }

        if (isMinibossRoom && waveNum === this.roomState.maxWaves) {
            this.audio.playSfx("alarm");
            const mbSpot = this.voxelMap.findRandomClearSpot(56, this.ship.x, this.ship.y, 260);
            const isF1 = floor === 1;
            const mbHp = Math.round((19 + floor * 9) * (1 + (room - 1) * 0.14));
            this.pendingSpawns.push({
                kind: isF1 ? "chess_miniboss" : "miniboss",
                x: mbSpot.x, y: mbSpot.y,
                hp: mbHp,
                bossTitle: isF1 ? `TORRE REAL // PISO 1 · SALA ${room}` : `MINIJEFE // PISO ${floor}`,
                timer: 1.35,
                maxTimer: 1.35
            });
            this.ui.toast(isF1 ? `Torre Real en camino — Sala ${room}` : `Minijefe en camino — Sala ${room}`);
        }
    }

    addEnemy(kind, x, y, hp, bossTitle = null) {
        const radiusMap = {
            miniboss: 28, chess_miniboss: 30, aphyl: 35,
            chess_rook: 22, chess_knight: 20, chess_bishop: 19, chess_pawn: 17
        };
        this.enemies.push({
            kind, x, y, vx: 0, vy: 0, kbX: 0, kbY: 0, aimX: 0, aimY: 1,
            squashX: 1, squashY: 1,
            hp, maxHp: hp, hitFlash: 0,
            radius: radiusMap[kind] || 18,
            fireTimer: 0.9 + Math.random() * 0.85,
            actionTimer: 1.1 + Math.random() * 0.8,
            telegraph: 0,
            heavyWindup: 0,
            dashTimer: 0,
            chargeDx: 0, chargeDy: 1,
            jumpTimer: 0, jumpDuration: 0.65, jumpOffset: 0,
            startX: x, startY: y, landX: x, landY: y,
            hasLOS: false, visibleInLight: false,
            displayName: bossTitle || ENEMY_NAMES[kind] || "ENTIDAD HOSTIL",
            bossTitle
        });
    }

    spawnFloorBoss(floor) {
        if (floor === 1 || floor === 2) {
            const hp = floor === 1 ? 56 : 86;
            const title = floor === 1 ? "PEÓN DEL TABLERO // PISO 1" : "PEÓN REAL // PISO 2";
            this.enemies.push({
                kind: "chess_boss",
                piece: "pawn",
                promoted: false,
                x: 0, y: -this.arenaH + 70, vx: 0, vy: 0, kbX: 0, kbY: 0,
                squashX: 1, squashY: 1,
                hp, maxHp: hp, hitFlash: 0,
                radius: 29,
                stateTimer: 1.35,
                morphTimer: 7.0,
                jumpOffset: 0,
                hasLOS: true, visibleInLight: true,
                displayName: title,
                bossTitle: title
            });
            this.ui.toast("El Peón avanza hacia el otro extremo para coronarse");
        } else {
            const truth = hasUnlockedSecretTruth(this.save);
            this.addEnemy("aphyl", 0, -this.arenaH + 95, truth ? 165 : 125, "APHYL // SOBERANA DEL BÚNKER");
            const boss = this.enemies[this.enemies.length - 1];
            if (boss) {
                boss.secretTruth = truth;
                boss.secretPhase = 0; // 0 = facade, 1..3 = revealed phases with special MP3s!
            }
            this.ui.toast("Encuentro final: APHYL");
        }
    }

    promoteChessBoss(b) {
        const forms = ["rook", "knight", "bishop", "queen"];
        const names = { rook: "TORRE", knight: "CABALLO", bishop: "ALFIL", queen: "REINA" };
        const next = forms[(Math.random() * forms.length) | 0];
        b.piece = next;
        b.promoted = true;
        b.jumpOffset = 0;
        b.bossTitle = `${names[next]} CORONADA // PISO ${this.roomState.floor}`;
        b.displayName = b.bossTitle;

        this.audio.playSfx("seal");
        this.r2d.addShake(10);
        this.r2d.addFlash(0.24);
        this.r2d.spawnRing(b.x, b.y, "#e5c158", 120);
        this.r2d.spawnParticles(b.x, b.y, "#e5c158", 18, 250);
        this.ui.toast(`CORONACIÓN: ${names[next]}`);
    }

    firePrimaryWeapon() {
        // Manual aim: fires straight where the ship (mouse cursor) is pointing!
        const nx = Math.sin(this.ship.angle);
        const ny = -Math.cos(this.ship.angle);

        this.ship.scaleX = 1.13;
        this.ship.scaleY = 0.88;
        this.r2d.addCameraPunch(-nx, -ny, 1.15);

        this.bullets.push({
            friendly: true, x: this.ship.x + nx * 20, y: this.ship.y + ny * 20,
            vx: nx * 690, vy: ny * 690, dmg: 1.0 * this.run.damageMult,
            radius: 3.8, life: 1.65
        });
        this.audio.playSfx("shot");
    }

    fireOffensiveSkill() {
        if (this.ship.offCd > 0) {
            this.ship.offBuffer = 0.14;
            return;
        }
        this.ship.offBuffer = 0;
        this.ship.offCd = this.ship.offMaxCd * this.run.offCdMult;

        // Fires strictly along the player's current mouse aim vector!
        const dx = Math.sin(this.ship.angle);
        const dy = -Math.cos(this.ship.angle);

        const len = 1450;
        const ex = this.ship.x + dx * len, ey = this.ship.y + dy * len;
        this.ship.scaleX = 1.28;
        this.ship.scaleY = 0.74;
        this.r2d.spawnBeam(this.ship.x, this.ship.y, ex, ey, "#dcd6c2");
        this.r2d.addCameraPunch(-dx, -dy, 9.5);
        this.r2d.addShake(8.5);
        this.r2d.addChroma(5.5);
        this.r2d.addFlash(0.18, "244, 243, 236");
        this.hitStop = 0.055;

        // Railgun carves straight through EVERY destructible pixel wall, cracked secret wall + shatters lamps!
        const carveRes = this.voxelMap.carveBeamLine(this.ship.x, this.ship.y, ex, ey, 19);
        this.checkSecretWallBreach();
        // In side-scroll Minigame: Railgun also shatters obstacle pillars in its path!
        if (this.minigame?.obstacles?.length) {
            for (const ob of this.minigame.obstacles) {
                if (ob.x > this.ship.x) {
                    if (this.ship.y < ob.gapY) ob.brokenTop = true;
                    else ob.brokenBottom = true;
                    this.r2d.spawnParticles(ob.x, this.ship.y, "#d8b458", 12, 180);
                }
            }
        }
        if (carveRes.destroyed > 0) {
            for (let k = 0; k < Math.min(20, carveRes.destroyed); k++) {
                const t = 40 + Math.random() * 520;
                this.r2d.spawnParticles(this.ship.x + dx * t, this.ship.y + dy * t, k % 2 ? "#ff9b42" : "#3a2a24", 2, 145);
            }
        }
        this.handleBrokenLamps(carveRes.brokenLamps);
        for (let k = 0; k < 5; k++) {
            this.r2d.spawnShipPixelShard(this.ship.x - dx * 12, this.ship.y - dy * 12, -dx * 110, -dy * 110, true);
        }
        this.audio.playSfx("railgun");

        const dmg = 7.5 * this.run.damageMult * this.run.railDmgMult;
        this.enemies.forEach((e) => {
            if ((e.jumpOffset || 0) > 24) return;
            const rx = e.x - this.ship.x, ry = e.y - this.ship.y;
            const proj = rx * dx + ry * dy;
            if (proj > -10 && proj < len && Math.abs(rx * (-dy) + ry * dx) < e.radius + 20) {
                this.damageEnemy(e, dmg, true, dx, dy);
            }
        });

        // Railgun detonates Explosive Barrels & electrifies Conductive Puddles along its beam!
        for (const p of [...this.roomProps]) {
            const rx = p.x - this.ship.x, ry = p.y - this.ship.y;
            const proj = rx * dx + ry * dy;
            if (proj <= -10 || proj >= len) continue;
            const perp = Math.abs(rx * (-dy) + ry * dx);
            if (p.kind === "barrel" && !p.exploded && perp < p.radius + 22) {
                this.explodeBarrel(p);
            } else if (p.kind === "puddle" && perp < Math.max(p.rx, p.ry) + 18) {
                p.electrifiedTimer = Math.max(p.electrifiedTimer, 3.0);
                this.audio.playSfx("crystal");
            }
        }
    }

    fireDefensiveSkill() {
        if (this.ship.defCd > 0) {
            this.ship.defBuffer = 0.14;
            return;
        }
        this.ship.defBuffer = 0;
        this.ship.defCd = this.ship.defMaxCd * this.run.defCdMult;
        this.ship.shieldTimer = 0.95 + this.run.shieldDurBonus;
        this.ship.iFrames = Math.max(this.ship.iFrames, this.ship.shieldTimer);

        const mv = this.getMoveVector();
        this.ship.dashVx = mv.x * 540;
        this.ship.dashVy = mv.y * 540;
        this.ship.scaleX = 0.78;
        this.ship.scaleY = 1.26;

        this.r2d.addCameraPunch(mv.x, mv.y, 5.5);
        this.r2d.spawnRing(this.ship.x, this.ship.y, "#dcd6c2", 74);
        for (let k = 0; k < 6; k++) {
            this.r2d.spawnShipPixelShard(this.ship.x, this.ship.y, -mv.x * 90, -mv.y * 90, true);
        }
        this.audio.playSfx("shield");
    }

    damageEnemy(e, amount, isCrit = false, dirX = 0, dirY = -1) {
        e.hp -= amount;
        e.hitFlash = isCrit ? 0.11 : 0.06;
        e.squashX = isCrit ? 1.32 : 1.18;
        e.squashY = isCrit ? 0.72 : 0.84;

        const kbMag = e.bossTitle ? (isCrit ? 60 : 20) : (isCrit ? 210 : 100);
        e.kbX = (e.kbX || 0) + dirX * kbMag;
        e.kbY = (e.kbY || 0) + dirY * kbMag;

        this.r2d.spawnFloatText(
            e.x + (Math.random() - 0.5) * 14,
            e.y - e.radius - 4,
            isCrit ? `★-${amount.toFixed(0)}` : `-${amount.toFixed(1)}`,
            isCrit ? "#e5c158" : "#f4f3ec",
            isCrit
        );
        this.r2d.spawnDirectionalBurst(e.x, e.y, dirX, dirY, isCrit ? "#e5c158" : "#f4f3ec", isCrit ? 14 : 6, isCrit ? 245 : 155);
        this.r2d.addShake(isCrit ? 5.5 : 1.5);

        // Dealing damage accelerates equipped skill recharge!
        const chargeBonus = isCrit ? 0.85 : 0.42;
        if (this.getEquippedSkill() === "shield") {
            this.ship.defCd = Math.max(0, this.ship.defCd - chargeBonus);
        } else {
            this.ship.offCd = Math.max(0, this.ship.offCd - chargeBonus);
        }

        if (isCrit) {
            this.r2d.addChroma(3.5);
            this.audio.playSfx("crit");
        } else {
            this.audio.playSfx("hit");
        }
    }

    onRoomCleared() {
        this.roomState.cleared = true;
        this.audio.playSfx("crystal");

        // 1. Explode & clear ALL remaining enemy projectiles so player can NEVER die after clearing!
        let clearedBullets = 0;
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const b = this.bullets[i];
            if (!b.friendly) {
                this.r2d.spawnParticles(b.x, b.y, b.big ? "#e5c158" : "#ff4455", 6, 130);
                this.r2d.spawnRing(b.x, b.y, "#ff4455", 22);
                this.bullets.splice(i, 1);
                clearedBullets++;
            }
        }
        if (clearedBullets > 0) this.audio.playSfx("parry");

        if (this.roomState.isBossRoom && this.roomState.floor >= 3) {
            this.triggerVictory();
            return;
        }

        // 2. Spawn Reward Chest near the player (guaranteed clear tile!)
        const desiredX = this.ship.x + (this.ship.x > 0 ? -95 : 95);
        const desiredY = this.ship.y + (this.ship.y > 0 ? -55 : 55);
        const cSpot = this.voxelMap.findNearestClearSpot(desiredX, desiredY, 40);
        this.chest = {
            x: cSpot.x, y: cSpot.y,
            opened: false,
            isSpecial: this.roomState.isBossRoom || this.roomState.room === 1 || this.roomState.room === 3
        };
        this.r2d.spawnRing(cSpot.x, cSpot.y, "#e5c158", 85);
        this.r2d.spawnParticles(cSpot.x, cSpot.y, "#e5c158", 16, 175);

        // 3. Spawn Doors (stay unlit; Scanner reveals them when close; Minimap shows locations!)
        // Gifts NEVER spawn openly as Pasillo doors/statues — only from Shop purchases & Combat Chests!
        if (this.roomState.isBossRoom) {
            this.spawnDoors([{
                nextFloor: this.roomState.floor + 1,
                nextRoom: 1,
                isBoss: false,
                reward: "boon",
                icon: "boon",
                shortLabel: `PASILLO · PISO ${this.roomState.floor + 1}`,
                label: "BENDICIÓN DE SAPHYNIEL",
                color: "#e5c158"
            }]);
            return;
        }

        if (this.roomState.room >= 5) {
            this.spawnDoors([
                {
                    nextFloor: this.roomState.floor,
                    nextRoom: 6,
                    isBoss: true,
                    reward: "shop",
                    icon: "shop",
                    shortLabel: "PASILLO · TIENDA",
                    label: "ANTESALA DEL JEFE",
                    color: "#dad4bb"
                },
                {
                    nextFloor: this.roomState.floor,
                    nextRoom: 6,
                    isBoss: true,
                    reward: "boon",
                    icon: "boon",
                    shortLabel: "PASILLO · BENDICIÓN",
                    label: "ANTESALA DEL JEFE",
                    color: "#e5c158"
                }
            ]);
            return;
        }

        const pool = [
            { reward: "gold", icon: "gold", shortLabel: "PASILLO · COFRE", label: "COFRE DE ORO", color: "#e5c158" },
            { reward: "flower", icon: "flower", shortLabel: "PASILLO · FLORERO", label: "FLORES PERMANENTES", color: "#6ee7ff" },
            { reward: "boon", icon: "boon", shortLabel: "PASILLO · SAPHYNIEL", label: "BENDICIÓN DE SAPHYNIEL", color: "#dad4bb" },
            { reward: "shop", icon: "shop", shortLabel: "PASILLO · TIENDA", label: "INTERCAMBIO DE ORO", color: "#f4f3ec" }
        ];
        const twoDoors = pool.sort(() => Math.random() - 0.5).slice(0, 2);
        this.spawnDoors(twoDoors.map((d) => ({
            nextFloor: this.roomState.floor,
            nextRoom: this.roomState.room + 1,
            isBoss: false,
            ...d
        })));
    }

    openRewardChest() {
        if (!this.chest || this.chest.opened) return;
        this.chest.opened = true;
        this.audio.playSfx("seal");
        this.r2d.addShake(5);
        this.r2d.spawnRing(this.chest.x, this.chest.y, "#e5c158", 92);
        this.r2d.spawnParticles(this.chest.x, this.chest.y, "#ffe596", 20, 210);

        const goldCount = this.chest.isSpecial ? 4 : 2;
        for (let k = 0; k < goldCount; k++) {
            this.r2d.spawnTeleportOrb(this.chest.x, this.chest.y, "gold", "#e5c158", () => {
                this.run.gold += 6;
                this.audio.playSfx("pickup");
                this.syncHUD(false);
            });
        }

        const flowerCount = this.chest.isSpecial ? 1 : (Math.random() < 0.36 ? 1 : 0);
        for (let k = 0; k < flowerCount; k++) {
            this.r2d.spawnTeleportOrb(this.chest.x, this.chest.y, "flower", "#6ee7ff", () => {
                this.save.flores += 1;
                persistSave(this.save);
                this.audio.playSfx("pickup");
                this.syncHUD(false);
            });
        }

        // Lucky Seed drop for the Lunar Invernadero!
        if (this.chest.isSpecial ? Math.random() < 0.65 : Math.random() < 0.32) {
            this.r2d.spawnTeleportOrb(this.chest.x, this.chest.y, "seed", "#98dbab", () => {
                this.save.seeds = (this.save.seeds || 0) + 1;
                persistSave(this.save);
                this.audio.playSfx("pickup");
                this.ui.toast("Semilla Lunar obtenida (+1)");
            });
        }

        // Lucky Gift roll!
        const giftChance = this.chest.isSpecial ? 0.38 : 0.16;
        if (Math.random() < giftChance) {
            const gId = GIFT_IDS[(Math.random() * GIFT_IDS.length) | 0];
            this.r2d.spawnTeleportOrb(this.chest.x, this.chest.y, "gift", "#e879f9", () => {
                this.save.gifts.push(gId);
                persistSave(this.save);
                this.audio.playSfx("crystal");
                this.ui.toast(`Obsequio del cofre: ${GIFT_CATALOG[gId].name}`);
                this.syncHUD(false);
            });
        }
    }

    spawnDoors(doorList) {
        const spacing = this.scrollCamera ? 420 : 300;
        const startX = -((doorList.length - 1) * spacing) / 2;
        doorList.forEach((d, idx) => {
            this.doors.push({ ...d, x: startX + idx * spacing, y: -this.arenaH + 22 });
        });
    }

    enterDoor(door) {
        this.runRoomGlitchTransition(() => this.enterPasillo(door));
    }

    // ================= PASILLO INTERMEDIO (MÁS ESTRECHO, ILUMINADO Y ACOGEDOR + SAPHYNIEL PRESENCIAL) =================
    enterPasillo(door, alreadyClaimed = false) {
        this.mode = "PASILLO";
        this.arenaMode = "pasillo";
        this.arenaW = PASILLO_W;
        this.arenaH = PASILLO_H;
        this.scrollCamera = false;
        this.cam.x = 0; this.cam.y = 0;
        this.voxelMap = new VoxelMap(PASILLO_W, PASILLO_H, 10);
        this.voxelMap.generateOpenRoom(true);
        this.clearRoomObjects();
        this.audio.playBgm("pasillo");

        const rw = (door.reward === "gift") ? "shop" : (door.reward || "gold");
        this.pasilloState = {
            floor: door.nextFloor,
            nextFloor: door.nextFloor,
            nextRoom: door.nextRoom,
            nextIsBoss: Boolean(door.isBoss),
            rewardType: rw,
            boonClaimed: Boolean(alreadyClaimed),
            shopStock: buildPasilloShopStock()
        };
        this.saveRunCheckpoint("pasillo", { ...door, reward: rw }, alreadyClaimed);

        this.ship.x = 0;
        this.ship.y = this.arenaH - 58;
        this.ship.vx = 0; this.ship.vy = 0;
        this.ship.dashVx = 0; this.ship.dashVy = 0;
        this.ship.angle = 0;
        this.ship.shieldTimer = 0;

        const nextShort = door.isBoss
            ? (door.nextFloor < 3 ? "TABLERO DEL JEFE" : "TRONO DE APHYL")
            : `PISO ${door.nextFloor} · SALA ${door.nextRoom}/5`;
        const nextSub = door.isBoss ? "ENCUENTRO DE JEFE" : "SIGUIENTE FASE";

        this.stations = [
            { id: "pasillo_next", propKind: "portal", icon: door.isBoss ? "crown" : "portal", x: 0, y: -this.arenaH + 50, color: door.isBoss ? "#ff3b4e" : "#f4f3ec", shortLabel: nextShort, label: nextSub }
        ];

        // If reward is a Blessing (boon), Saphyniel herself grants it directly when you speak with her!
        if (rw === "boon") {
            this.stations.push({
                id: "pasillo_saphy", propKind: "saphy", icon: "saphy",
                x: 0, y: 12, color: "#e5c158",
                shortLabel: "SAPHYNIEL",
                label: alreadyClaimed ? "HABLAR CON SAPHYNIEL" : "HABLAR · RECIBIR BENDICIÓN"
            });
        } else {
            this.stations.push({
                id: "pasillo_saphy", propKind: "saphy", icon: "saphy",
                x: -162, y: 12, color: "#e5c158",
                shortLabel: "SAPHYNIEL", label: "HABLAR EN EL PASILLO"
            });
            if (rw === "shop") {
                this.stations.push({ id: "pasillo_shop", propKind: "shop", icon: "shop", x: 162, y: 12, color: "#dad4bb", shortLabel: "UNIDAD-M3R · TIENDA", label: "HABLAR CON EL ROBOT VENDEDOR" });
            } else if (rw === "flower") {
                this.stations.push({ id: "pasillo_reward", rewardKind: "flower", propKind: "vase", icon: "flower", x: 162, y: 12, color: "#6ee7ff", shortLabel: "FLORERO DE CRISTAL", label: alreadyClaimed ? "RECLAMADO" : "RECOGER +2 FLORES", claimed: alreadyClaimed });
            } else {
                this.stations.push({ id: "pasillo_reward", rewardKind: "gold", propKind: "chest", icon: "gold", x: 162, y: 12, color: "#e5c158", shortLabel: "COFRE DE ORO", label: alreadyClaimed ? "RECLAMADO" : "ABRIR (+25 ORO)", claimed: alreadyClaimed });
            }
        }

        document.getElementById("boss-bar-wrap").classList.add("hidden");
        this.syncMobileButtons();
        this.syncHUD(true);
        this.syncCrtVisibility();
    }

    openBoonPicker(onDone = null) {
        const picks = [...BOONS_CATALOG].sort(() => Math.random() - 0.5).slice(0, 3);
        this.ui.openPanel({
            kicker: `${iconHtml("boon")} BENDICIÓN DE SAPHYNIEL`,
            title: "ELIGE UNA BENDICIÓN",
            desc: "«Toma una y procura no desperdiciarla en la siguiente sala.»",
            allowClose: false,
            cards: picks.map((b) => ({
                tagHtml: `${iconHtml("boon")} ${b.tag}`,
                title: b.title,
                desc: b.desc,
                onSelect: () => {
                    b.apply(this.run, this.save);
                    this.run.boons.push(b.title);
                    persistSave(this.save);
                    this.syncHUD();
                    this.ui.closePanel();
                    onDone?.();
                    this.ui.toast(`Bendición: ${b.title}`);
                }
            }))
        });
    }

    // Block 7: Narrative Interactive Shop with UNIDAD-M3R (Robot Merchant) + Saphyniel Banter (never repeats intro after buying!)
    openShopPanel(skipIntro = false) {
        const ps = this.pasilloState;
        if (!ps.shopStock) ps.shopStock = buildPasilloShopStock();
        const stock = ps.shopStock;
        const goldNow = this.run?.gold || 0;
        const hasRemaining = stock.some((it) => !it.sold);

        const choices = stock.map((item) => {
            const label = item.sold
                ? `${item.title} — [AGOTADO]`
                : `${item.title} (${item.cost} Oro)`;
            return {
                label,
                onPick: () => {
                    if (item.sold) {
                        setTimeout(() => this.openShopPanel(true), 10);
                        return;
                    }
                    if (this.run.gold < item.cost) {
                        const brokeLines = ps.shopBrokeCommented
                            ? [{ speaker: "UNIDAD-M3R", portrait: "robot", text: `Saldo insuficiente (${this.run.gold}/${item.cost} Oro).` }]
                            : [
                                { speaker: "UNIDAD-M3R", portrait: "robot", text: `Fondos insuficientes, piloto. Necesitas ${item.cost} de Oro (tienes ${this.run.gold}).` },
                                { speaker: "SAPHYNIEL", portrait: "smug", text: "¿Sin oro suficiente? Qué pena... mejor regresa a saquear cofres." }
                            ];
                        ps.shopBrokeCommented = true;
                        setTimeout(() => this.ui.showVN(brokeLines, `TIENDA // ${this.run.gold} ORO`, () => this.openShopPanel(true), { inPerson: true }), 10);
                        return;
                    }
                    this.run.gold -= item.cost;
                    item.sold = true;
                    item.apply(this.run, this.save);
                    this.save.stats.shopBuys = (this.save.stats.shopBuys || 0) + 1;
                    this.saveRunCheckpoint();
                    persistSave(this.save);
                    this.audio.playSfx(item.isGift ? "seal" : "crystal");
                    this.syncHUD(false);
                    this.ui.toast(`Comprado: ${item.title}`);

                    const anyLeft = stock.some((it) => !it.sold);
                    setTimeout(() => this.ui.showVN([
                        { speaker: "UNIDAD-M3R", portrait: "robot", text: item.robotPitch },
                        { speaker: "SAPHYNIEL", portrait: item.saphyPortrait || "neutral", text: item.saphyReact }
                    ], `COMPRA // ${this.run.gold} ORO`, anyLeft ? () => this.openShopPanel(true) : null, { inPerson: true }), 10);
                }
            };
        });
        choices.push({ label: hasRemaining ? "Solo miraba, gracias..." : "Salir de la tienda", onPick: () => {} });

        if (skipIntro || ps.shopGreeted) {
            this.ui.showVN([{
                speaker: "UNIDAD-M3R",
                portrait: "robot",
                text: hasRemaining
                    ? `¿Algo más del inventario, piloto? Saldo actual: ${goldNow} de Oro.`
                    : "Inventario agotado por este pasillo. ¡Buena suerte en la siguiente sala, cliente!",
                choices
            }], `UNIDAD-M3R // ${goldNow} ORO`, null, { inPerson: true });
            return;
        }

        ps.shopGreeted = true;
        this.ui.showVN([
            {
                speaker: "UNIDAD-M3R",
                portrait: "robot",
                text: `¡Saludos, piloto! Tengo 3 ofertas exactas para este pasillo. Saldo actual: ${goldNow} de Oro.`
            },
            {
                speaker: "SAPHYNIEL",
                portrait: "smug",
                text: "No dejes que esta chatarra te time... aunque admito que sus módulos sirven para aguantar un poco más allá abajo.",
                choices
            }
        ], `UNIDAD-M3R // ${goldNow} ORO`, null, { inPerson: true });
    }

    triggerDeath(killerName) {
        this.mode = "RESULT";
        this.audio.playSfx("laugh");
        this.save.lastDeath = { floor: this.roomState.floor, room: this.roomState.room, killer: killerName };
        this.clearActiveRun();
        this.syncCrtVisibility();

        document.getElementById("result-kicker").textContent = `INTENTO #${this.save.attempts} TERMINADO`;
        decryptText(document.getElementById("result-title"), "CONEXIÓN PERDIDA", 360);
        document.getElementById("result-desc").textContent = `Caíste en el Piso ${this.roomState.floor}, Sala ${this.roomState.room}. Perdiste el Oro acumulado, pero tus Flores y Obsequios regresan contigo al Refugio.`;
        document.getElementById("result-stats").innerHTML = `
            <span class="hud-chip gold">${iconHtml("gold")} Oro perdido: ${this.run.gold}</span>
            <span class="hud-chip flower">${iconHtml("flower")} Flores guardadas: ${this.save.flores}</span>
            <span class="hud-chip gift">${iconHtml("gift")} Obsequios: ${this.save.gifts.length}</span>
        `;
        document.getElementById("result-screen").classList.remove("hidden");
    }

    triggerVictory(endingType = "normal") {
        this.mode = "RESULT";
        this.save.clears += 1;
        this.save.lastDeath = null;
        if (!this.save.stats.endingsSeen.includes(endingType)) {
            this.save.stats.endingsSeen.push(endingType);
        }

        let kicker = `FINAL NORMAL // INTENTO #${this.save.attempts}`;
        let title = "APHYL DERROTADA";
        let desc = "Has completado los 3 pisos del Búnker y derrotado a Aphyl... pero el Refugio aún guarda silencios, muros agrietados y secretos por descubrir.";
        let flowerReward = 5;

        if (endingType === "destroy") {
            this.audio.playSpecialTrack("assets/audio/bgm/ending.mp3", 0.55);
            kicker = `FINAL SECRETO A // INTENTO #${this.save.attempts}`;
            title = "SILENCIO ROTO";
            desc = "Rompiste las cadenas de Saphyniel y pusiste fin al ciclo del Búnker. Las cámaras se apagaron para siempre... pero en el Refugio vacío, una última flor sigue brillando.";
            flowerReward = 10;
        } else if (endingType === "save") {
            this.audio.playSpecialTrack("assets/audio/bgm/ending.mp3", 0.55);
            kicker = `FINAL SECRETO B // INTENTO #${this.save.attempts}`;
            title = "ALBA SOBRE LA LUNA";
            desc = "Elegiste extender la mano en lugar de destruirla. Los sellos del Refugio se desvanecen por fin, y por primera vez miran juntos la Tierra desde la cúpula del Invernadero.";
            flowerReward = 12;
        } else {
            this.audio.playBgm("victory");
        }

        this.save.flores += flowerReward;
        this.clearActiveRun();
        this.syncCrtVisibility();

        document.getElementById("result-kicker").textContent = kicker;
        decryptText(document.getElementById("result-title"), title, 360);
        document.getElementById("result-desc").textContent = desc;
        document.getElementById("result-stats").innerHTML = `
            <span class="hud-chip flower">${iconHtml("flower")} +${flowerReward} FLORES</span>
            <span class="hud-chip strong">FINALES: ${this.save.stats.endingsSeen.length}/3</span>
        `;
        document.getElementById("result-screen").classList.remove("hidden");
    }

    // ================= UPDATE LOOP =================
    getMoveVector() {
        let x = this.joy.x, y = this.joy.y;
        if (this.keys["KeyW"] || this.keys["ArrowUp"]) y -= 1;
        if (this.keys["KeyS"] || this.keys["ArrowDown"]) y += 1;
        if (this.keys["KeyA"] || this.keys["ArrowLeft"]) x -= 1;
        if (this.keys["KeyD"] || this.keys["ArrowRight"]) x += 1;
        const len = Math.hypot(x, y);
        if (len > 1) { x /= len; y /= len; }
        return { x, y };
    }

    updateEnemyVisibility() {
        const aimAngle = this.ship.angle - Math.PI / 2;
        for (const e of this.enemies) {
            const dx = e.x - this.ship.x;
            const dy = e.y - this.ship.y;
            const dist = Math.hypot(dx, dy);
            e.hasLOS = this.voxelMap.hasLineOfSight(this.ship.x, this.ship.y, e.x, e.y);

            if (!e.hasLOS) {
                e.visibleInLight = false;
                continue;
            }
            const inHalo = dist <= 142 + e.radius;
            const angToEnemy = Math.atan2(dy, dx);
            let diff = Math.abs(angToEnemy - aimAngle) % (Math.PI * 2);
            if (diff > Math.PI) diff = Math.PI * 2 - diff;
            // Wider soft-edge infinite flashlight visibility (stopped only by walls via hasLOS!)
            const inCone = diff <= 0.44 + Math.min(0.12, e.radius / Math.max(40, dist));
            const inLamp = this.voxelMap.lamps.some((l) => !l.broken && Math.hypot(e.x - l.x, e.y - l.y) <= l.radius * 0.9);
            e.visibleInLight = inHalo || inCone || inLamp;
        }
    }

    findNearestEnemy(requireLOS = false) {
        let best = null, bestD = Infinity;
        for (const e of this.enemies) {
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
        this.r2d.updateFx(rawDt, this.ship);
        if (this.hitStop > 0) { this.hitStop -= rawDt; return; }
        if (this.isTransitioningRoom || this.mode === "TITLE" || this.mode === "RESULT" || this.ui.isBusy() || this.isConfirmOpen() || this.isFullscreenPromptOpen() || !document.getElementById("settings-modal").classList.contains("hidden")) return;

        let dt = rawDt;
        if (this.slowMoTimer > 0) {
            this.slowMoTimer = Math.max(0, this.slowMoTimer - rawDt);
            dt = rawDt * 0.28;
        }
        if (this.hpAlertTimer > 0) this.hpAlertTimer = Math.max(0, this.hpAlertTimer - rawDt);
        if (this.skillReadyTimer > 0) this.skillReadyTimer = Math.max(0, this.skillReadyTimer - rawDt);
        if (this.skillReadyBlinkTimer > 0) this.skillReadyBlinkTimer = Math.max(0, this.skillReadyBlinkTimer - rawDt);
        if (this.doorGraceTimer > 0) this.doorGraceTimer = Math.max(0, this.doorGraceTimer - rawDt);
        if (this.cursorClickPulse > 0) this.cursorClickPulse = Math.max(0, this.cursorClickPulse - rawDt * 6);

        // Soft heartbeat audio ONLY if player has actually taken damage & is down to 1 heart (never when maxHp is 1!)
        const isDamagedLow = Boolean(this.mode === "COMBAT" && this.run && this.run.tookDamage && this.run.hp < this.run.maxHp);
        if (isDamagedLow && this.run.hp === 1) {
            this.heartbeatTimer -= rawDt;
            if (this.heartbeatTimer <= 0) {
                this.heartbeatTimer = 0.85;
                this.audio.beep(68, 0.08, "sine", 0.045);
                setTimeout(() => this.audio.beep(58, 0.1, "sine", 0.035), 140);
            }
        }

        // Spring-back squash & stretch
        const spr = Math.exp(-15 * rawDt);
        this.ship.scaleX = 1 + (this.ship.scaleX - 1) * spr;
        this.ship.scaleY = 1 + (this.ship.scaleY - 1) * spr;
        if (this.ship.hitFlash > 0) this.ship.hitFlash = Math.max(0, this.ship.hitFlash - rawDt);

        // Snappy zero-skating movement
        const mv = this.getMoveVector();
        const speed = this.mode === "COMBAT" ? this.run.moveSpeed : 340;
        const moving = Math.hypot(mv.x, mv.y) > 0.05;
        const accel = moving ? 26 : 42;
        const blend = 1 - Math.exp(-accel * dt);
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

        // Smooth scrolling camera follow on large normal combat rooms!
        if (this.scrollCamera) {
            const viewHalfW = (1280 / 1.12) * 0.5;
            const viewHalfH = (720 / 1.12) * 0.5;
            const maxCamX = Math.max(0, this.arenaW - viewHalfW + 34);
            const maxCamY = Math.max(0, this.arenaH - viewHalfH + 46);
            const targetX = Math.max(-maxCamX, Math.min(maxCamX, this.ship.x));
            const targetY = Math.max(-maxCamY, Math.min(maxCamY, this.ship.y));
            const cBlend = 1 - Math.exp(-8.5 * dt);
            this.cam.x += (targetX - this.cam.x) * cBlend;
            this.cam.y += (targetY - this.cam.y) * cBlend;
        }

        // 9S tumbling pixel trail
        const spdNow = Math.hypot(this.ship.vx + this.ship.dashVx, this.ship.vy + this.ship.dashVy);
        this.ship.trailTimer -= dt;
        if (this.ship.trailTimer <= 0 && (spdNow > 28 || this.ship.shieldTimer > 0)) {
            this.ship.trailTimer = this.ship.shieldTimer > 0 ? 0.024 : 0.04;
            const tailX = this.ship.x - Math.sin(this.ship.angle) * 16;
            const tailY = this.ship.y + Math.cos(this.ship.angle) * 16;
            this.r2d.spawnShipPixelShard(tailX, tailY, -(this.ship.vx + this.ship.dashVx) * 0.25, -(this.ship.vy + this.ship.dashVy) * 0.25, this.ship.shieldTimer > 0);
        }

        // Orientation + Light Aim-Assist Lock-On (or Touch Auto-Aim when playing on Mobile!)
        if (this.mode === "COMBAT") {
            if (this.roomState.isMinigame && !this.roomState.cleared) {
                this.lockedEnemy = null;
                this.ship.angle = Math.PI / 2;
            } else {
                if (this.enemies.length > 0) this.updateEnemyVisibility();
                this.updateCombatLockOn();
                if (this.aimStick.active) {
                    // Mobile flashlight cone aim-assist: magnetizes cleanly toward enemies inside where your flashlight points!
                    const stickAim = this.aimStick.angle - Math.PI / 2;
                    let bestTarget = null, bestScore = Infinity;
                    for (const e of this.enemies) {
                        if (!e.hasLOS || e.hp <= 0 || (e.jumpOffset || 0) > 22) continue;
                        const ex = e.x - this.ship.x, ey = e.y - this.ship.y;
                        const angE = Math.atan2(ey, ex);
                        let diff = Math.abs(angE - stickAim) % (Math.PI * 2);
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
                    const targetAng = Math.atan2(mv.y, mv.x) + Math.PI / 2;
                    let diff = targetAng - this.ship.angle;
                    while (diff > Math.PI) diff -= Math.PI * 2;
                    while (diff < -Math.PI) diff += Math.PI * 2;
                    this.ship.angle += diff * Math.min(1, dt * 18);
                }
                if (this.enemies.length > 0) this.updateEnemyVisibility();
            }
        } else {
            this.lockedEnemy = null;
            if (moving) {
                const targetAng = Math.atan2(mv.y, mv.x) + Math.PI / 2;
                let diff = targetAng - this.ship.angle;
                while (diff > Math.PI) diff -= Math.PI * 2;
                while (diff < -Math.PI) diff += Math.PI * 2;
                this.ship.angle += diff * Math.min(1, dt * 18);
            }
        }

        // REFUGIO, INVERNADERO & PASILLO
        if (this.mode === "REFUGIO" || this.mode === "INVERNADERO" || this.mode === "PASILLO") {
            // In Invernadero: approaching the north glass window pans camera smoothly up to the Moon & Earth!
            if (this.mode === "INVERNADERO") {
                const targetCamY = (this.ship.y < -118 && this.ship.x > -90) ? -225 : 0;
                this.cam.x = 0;
                this.cam.y += (targetCamY - this.cam.y) * (1 - Math.exp(-5.5 * dt));
            }
            this.nearestStation = null;
            let bestD = Infinity;
            for (const st of this.stations) {
                const maxReach = st.id === "saphyniel" ? 148 : 96;
                const d = Math.hypot(st.x - this.ship.x, st.y - this.ship.y);
                if (d < maxReach && d < bestD) { bestD = d; this.nearestStation = st; }
            }
            if (this.nearestStation) {
                if (this.doorGraceTimer <= 0 && (this.nearestStation.id === "pasillo_next" || this.nearestStation.id === "inv_exit" || this.nearestStation.id === "greenhouse_door") && bestD < 44) {
                    this.interactStation(this.nearestStation);
                    return;
                }
                if (this.nearestStation.id === "pasillo_reward" && !this.nearestStation.claimed && bestD < 52) {
                    this.claimPasilloProp(this.nearestStation);
                }
            }
            return;
        }

        // COMBAT: reveal fog-of-war on minimap under ship's light
        this.voxelMap.revealLight(this.ship.x, this.ship.y, this.ship.angle - Math.PI / 2);

        // Passive slow recharge right from entering combat room (faster when dealing damage!)
        const inCombatRoom = !this.roomState.cleared;
        const passiveRate = 0.65;
        if (inCombatRoom) {
            this.ship.offCd = Math.max(0, this.ship.offCd - dt * passiveRate);
            this.ship.defCd = Math.max(0, this.ship.defCd - dt * passiveRate);
        }
        this.ship.shieldTimer = Math.max(0, this.ship.shieldTimer - dt);
        this.ship.iFrames = Math.max(0, this.ship.iFrames - dt);

        if (this.ship.offBuffer > 0) {
            this.ship.offBuffer = Math.max(0, this.ship.offBuffer - rawDt);
            if (this.ship.offCd <= 0) this.fireOffensiveSkill();
        }
        if (this.ship.defBuffer > 0) {
            this.ship.defBuffer = Math.max(0, this.ship.defBuffer - rawDt);
            if (this.ship.defCd <= 0) this.fireDefensiveSkill();
        }

        // Materialize pending spawn telegraphs
        for (let i = this.pendingSpawns.length - 1; i >= 0; i--) {
            const sp = this.pendingSpawns[i];
            sp.timer -= dt;
            if (sp.timer <= 0) {
                this.addEnemy(sp.kind, sp.x, sp.y, sp.hp, sp.bossTitle);
                this.r2d.spawnRing(sp.x, sp.y, "#ff3b4e", 42);
                this.r2d.spawnParticles(sp.x, sp.y, "#ff3b4e", 8, 130);
                this.audio.beep(310, 0.05, "square", 0.025);
                this.pendingSpawns.splice(i, 1);
            }
        }

        // Update single equipped skill cooldown percentage (distinct cooldown per skill!)
        const curSk = this.getEquippedSkill();
        const curSkillCd = curSk === "shield" ? this.ship.defCd : this.ship.offCd;
        const curSkillMax = SKILL_COOLDOWNS[curSk] * (curSk === "shield" ? (this.run?.defCdMult || 1) : (this.run?.offCdMult || 1));
        this.ship.skillReadyPct = 1 - Math.min(1, curSkillCd / Math.max(0.1, curSkillMax));
        if (curSkillCd > 0) {
            this.wasSkillCooling = true;
        } else if (this.wasSkillCooling) {
            this.wasSkillCooling = false;
            this.skillReadyTimer = 2.4;
            this.skillReadyBlinkTimer = 0.56;
            this.audio.beep(940, 0.045, "triangle", 0.024);
        }

        // Manual Left-Click firing (hold or click to fire toward mouse!)
        this.ship.fireTimer = Math.max(0, this.ship.fireTimer - dt);
        if (this.isFiringPrimary && this.ship.fireTimer <= 0) {
            this.firePrimaryWeapon();
            this.ship.fireTimer = 0.22 * this.run.fireRateMult;
        }

        // Side-Scroll Flight Minigame Room OR Standard Wave Combat!
        if (this.roomState.isMinigame && !this.roomState.cleared) {
            this.updateMinigame(dt, nowSec);
        } else {
            // Wave progression
            if (!this.roomState.cleared && this.roomState.wave < this.roomState.maxWaves) {
                this.roomState.waveTimer -= dt;
                if ((this.enemies.length === 0 && this.pendingSpawns.length === 0) || this.roomState.waveTimer <= 0) {
                    this.roomState.wave += 1;
                    this.roomState.waveTimer = WAVE_TIMEOUT_SEC;
                    this.queueWaveTelegraphs(this.roomState.wave);
                }
            }
            this.updateRoomProps(dt);
            this.updateEnemies(dt, nowSec);
        }

        // Bullets vs Enemies, Barrels, Minigame Pillars, Ship & Destructible Voxel Walls!
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const b = this.bullets[i];
            b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
            let dead = b.life <= 0 || Math.abs(b.x) > this.arenaW + 20 || Math.abs(b.y) > this.arenaH + 20;

            if (!dead && this.minigame?.obstacles?.length) {
                for (const ob of this.minigame.obstacles) {
                    if (Math.abs(b.x - ob.x) < ob.w / 2 + b.radius) {
                        const hitTop = !ob.brokenTop && b.y < ob.gapY - ob.gapH / 2;
                        const hitBot = !ob.brokenBottom && b.y > ob.gapY + ob.gapH / 2;
                        if (hitTop || hitBot) {
                            this.r2d.spawnParticles(b.x, b.y, "#d8b458", 4, 110);
                            dead = true;
                            break;
                        }
                    }
                }
            }

            if (!dead) {
                // Direct hit on a wall-mounted lamp shatters it immediately with glass SFX!
                const directBroken = this.voxelMap.checkBrokenLamps(b.x, b.y, b.radius + 4);
                if (directBroken.length) {
                    this.handleBrokenLamps(directBroken);
                    dead = true;
                }
            }

            if (!dead) {
                // Bullets hitting Explosive Barrels!
                for (const p of this.roomProps) {
                    if (p.kind === "barrel" && !p.exploded && Math.hypot(p.x - b.x, p.y - b.y) < p.radius + b.radius + 2) {
                        p.hp -= b.friendly ? (b.dmg || 1) : 1;
                        p.hitFlash = 0.08;
                        this.r2d.spawnParticles(b.x, b.y, "#ff9b42", 5, 130);
                        this.audio.playSfx("hit");
                        if (p.hp <= 0) this.explodeBarrel(p);
                        dead = true;
                        break;
                    }
                }
            }

            if (!dead && this.voxelMap.isSolidWorld(b.x, b.y)) {
                // Chip away destructible pixels + check cracked secret wall breach + check anchored lamps!
                const chipped = this.voxelMap.damageRadius(b.x, b.y, b.friendly ? 15 : 13, 1, 13);
                this.checkSecretWallBreach();
                const wallBrokenLamps = this.voxelMap.checkBrokenLamps();
                this.handleBrokenLamps(wallBrokenLamps);
                this.r2d.spawnParticles(b.x, b.y, chipped > 0 ? "#ff9b42" : "#dad4bb", chipped > 0 ? 6 : 3, 110);
                dead = true;
            }

            if (!dead && b.friendly) {
                for (const e of this.enemies) {
                    if ((e.jumpOffset || 0) > 22) continue; // Airborne leaping Knights dodge ground shots!
                    if (Math.hypot(e.x - b.x, e.y - b.y) < e.radius + b.radius) {
                        const bl = Math.hypot(b.vx, b.vy) || 1;
                        this.damageEnemy(e, b.dmg, false, b.vx / bl, b.vy / bl);
                        dead = true;
                        break;
                    }
                }
            } else if (!dead && !b.friendly) {
                const dShip = Math.hypot(this.ship.x - b.x, this.ship.y - b.y);
                if (this.ship.shieldTimer > 0 && dShip < 32) {
                    dead = true;
                    this.r2d.spawnParticles(b.x, b.y, "#e5c158", 5, 130);
                    this.audio.playSfx("parry");
                } else if (dShip < 11 + b.radius) {
                    dead = true;
                    this.damagePlayer(b.heavy ? "Ataque pesado enemigo" : "Proyectil enemigo", b.dmg || 1);
                }
            }
            if (dead) this.bullets.splice(i, 1);
        }

        // Dead enemies + Secret Route Final Choice!
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const e = this.enemies[i];
            if (e.hp <= 0) {
                // Secret Route Climax: instead of instant death, confront the Pilot with the 2 Secret Endings!
                if (e.kind === "aphyl" && e.secretTruth && !e.secretFinaleTriggered) {
                    e.secretFinaleTriggered = true;
                    e.hp = 0;
                    this.enemies.splice(i, 1);
                    this.bullets = [];
                    this.roomState.cleared = true;
                    this.audio.playSpecialTrack("assets/audio/bgm/ending.mp3", 0.5);
                    this.r2d.addFlash(0.45, "255, 255, 255");
                    this.r2d.addShake(12);
                    this.ui.showVN(
                        getSecretFinaleChoiceDialogue(
                            () => setTimeout(() => this.triggerVictory("destroy"), 40),
                            () => setTimeout(() => this.triggerVictory("save"), 40)
                        ),
                        "DECISIÓN FINAL // PISO 3",
                        null,
                        { inPerson: true }
                    );
                    return;
                }
                const isBig = Boolean(e.bossTitle);
                this.r2d.spawnRing(e.x, e.y, isBig ? "#e5c158" : "#ff3b4e", isBig ? 125 : 58);
                this.r2d.spawnParticles(e.x, e.y, isBig ? "#e5c158" : "#ff3b4e", isBig ? 28 : 14, isBig ? 260 : 195);
                this.r2d.spawnParticles(e.x, e.y, "#f4f3ec", isBig ? 12 : 5, 160);
                this.r2d.addShake(isBig ? 11 : 4.2);
                if (isBig) {
                    this.r2d.addChroma(8);
                    this.r2d.addFlash(0.25, "244, 243, 236");
                    this.hitStop = 0.075;
                    this.slowMoTimer = 0.24;
                } else {
                    this.hitStop = Math.max(this.hitStop, 0.025);
                }
                this.audio.playSfx(isBig ? "explode" : "boom");
                this.enemies.splice(i, 1);
            }
        }

        // Trigger room clear ONLY when all waves & pending telegraphs & enemies are finished!
        if (!this.roomState.isMinigame && !this.roomState.cleared && this.roomState.wave >= this.roomState.maxWaves && this.enemies.length === 0 && this.pendingSpawns.length === 0) {
            this.onRoomCleared();
        }

        // Claim Secret Alcove Cache when ship flies into a breached secret room!
        const alc = this.voxelMap?.secretAlcove;
        if (alc && alc.opened && !alc.claimed && Math.hypot(alc.x - this.ship.x, alc.y - this.ship.y) < 46) {
            this.claimSecretCache();
        }

        // Reward Chest auto-opens when ship approaches!
        if (this.chest && !this.chest.opened) {
            if (Math.hypot(this.chest.x - this.ship.x, this.chest.y - this.ship.y) < 58) {
                this.openRewardChest();
            }
        }

        // Enter unlocked doors
        if (this.roomState.cleared && this.doors.length) {
            const nearDoor = this.findNearestDoor(46);
            if (nearDoor) {
                this.enterDoor(nearDoor);
                return;
            }
        }

        this.syncHUD(false);
    }

    updateEnemies(dt, nowSec) {
        const espr = Math.exp(-14 * dt);
        const kbdamp = Math.exp(-11 * dt);
        for (const e of this.enemies) {
            if (e.hitFlash > 0) e.hitFlash -= dt;
            e.squashX = 1 + ((e.squashX || 1) - 1) * espr;
            e.squashY = 1 + ((e.squashY || 1) - 1) * espr;
            if (e.kbX || e.kbY) {
                e.x += (e.kbX || 0) * dt;
                e.y += (e.kbY || 0) * dt;
                e.kbX = (e.kbX || 0) * kbdamp;
                e.kbY = (e.kbY || 0) * kbdamp;
            }
            const dx = this.ship.x - e.x, dy = this.ship.y - e.y;
            const dist = Math.hypot(dx, dy) || 1;
            const nx = dx / dist, ny = dy / dist;
            e.aimX = nx; e.aimY = ny;

            // Conductive puddles slow grounded enemies slightly!
            const inPuddle = (e.jumpOffset || 0) < 6 && this.roomProps.some((p) => {
                if (p.kind !== "puddle") return false;
                const px = (e.x - p.x) / p.rx, py = (e.y - p.y) / p.ry;
                return px * px + py * py <= 1;
            });
            const spdMult = inPuddle ? 0.72 : 1;

            if (e.kind === "chess_boss") {
                this.updateChessBoss(e, dt, nx, ny);
            } else if (e.kind === "chess_pawn") {
                // PEÓN DE ASALTO: fast melee charger! Telegraphs then lunges aggressively (never shoots)
                if (e.dashTimer > 0) {
                    e.dashTimer -= dt;
                    e.x += e.chargeDx * 475 * spdMult * dt;
                    e.y += e.chargeDy * 475 * spdMult * dt;
                } else if (e.telegraph > 0) {
                    e.telegraph -= dt;
                    if (e.telegraph <= 0) {
                        e.dashTimer = 0.36;
                        e.squashX = 0.78; e.squashY = 1.32;
                        this.audio.beep(420, 0.06, "sawtooth", 0.028);
                    }
                } else {
                    e.x += nx * 116 * spdMult * dt;
                    e.y += ny * 116 * spdMult * dt;
                    e.actionTimer -= dt;
                    if (e.hasLOS && dist < 325 && e.actionTimer <= 0) {
                        e.telegraph = 0.42;
                        e.actionTimer = 1.9 + Math.random() * 0.6;
                        e.chargeDx = nx; e.chargeDy = ny;
                    }
                }
            } else if (e.kind === "chess_bishop") {
                // ALFIL DE FASE: glides diagonally & fires crisp X-diagonal volleys
                const diagX = Math.sign(dx) || 1;
                const diagY = Math.sign(dy) || 1;
                const keepDist = dist < 175 ? -0.45 : (dist > 290 ? 0.75 : 0.2);
                e.x += (diagX * keepDist - diagY * 0.55) * 94 * spdMult * dt;
                e.y += (diagY * keepDist + diagX * 0.55) * 94 * spdMult * dt;
                if (e.hasLOS) {
                    e.fireTimer -= dt;
                    if (e.fireTimer <= 0) {
                        e.fireTimer = 1.75;
                        [0.785, 2.356, 3.927, 5.498].forEach((a) => {
                            this.spawnEnemyBullet(e.x, e.y, Math.cos(a) * 255, Math.sin(a) * 255, false, 1);
                        });
                    }
                }
            } else if (e.kind === "chess_rook") {
                // TORRE BLINDADA: moves orthogonally (+) & fires telegraphed HEAVY 2-DMG cannonballs!
                if (e.heavyWindup > 0) {
                    e.heavyWindup -= dt;
                    if (e.heavyWindup <= 0) {
                        e.fireTimer = 2.45;
                        this.r2d.spawnRing(e.x, e.y, "#e84858", 44);
                        this.audio.beep(190, 0.09, "sawtooth", 0.035);
                        [0, Math.PI / 2, Math.PI, Math.PI * 1.5].forEach((a) => {
                            this.spawnEnemyBullet(e.x, e.y, Math.cos(a) * 250, Math.sin(a) * 250, true, 2);
                        });
                    }
                } else {
                    if (Math.abs(dx) > Math.abs(dy)) e.x += Math.sign(dx) * 66 * spdMult * dt;
                    else e.y += Math.sign(dy) * 66 * spdMult * dt;
                    if (e.hasLOS) {
                        e.fireTimer -= dt;
                        if (e.fireTimer <= 0) e.heavyWindup = 0.55;
                    }
                }
            } else if (e.kind === "chess_knight") {
                // CABALLO SALTADOR: leaps in an L-arc (airborne immune) & lands with a HEAVY 2-DMG slam!
                if (e.jumpTimer > 0) {
                    e.jumpTimer -= dt;
                    const u = 1 - Math.max(0, e.jumpTimer) / e.jumpDuration;
                    e.x = e.startX + (e.landX - e.startX) * u;
                    e.y = e.startY + (e.landY - e.startY) * u;
                    e.jumpOffset = Math.sin(u * Math.PI) * 66;
                    if (e.jumpTimer <= 0) {
                        e.jumpOffset = 0;
                        e.squashX = 1.38; e.squashY = 0.68;
                        this.r2d.addShake(6);
                        this.r2d.spawnRing(e.x, e.y, "#ff3b4e", 64);
                        this.r2d.spawnParticles(e.x, e.y, "#d8b458", 12, 180);
                        this.audio.playSfx("boom");
                        if (Math.hypot(this.ship.x - e.x, this.ship.y - e.y) < 56 && this.ship.shieldTimer <= 0) {
                            this.damagePlayer("Pisotón de Caballo", 2);
                        }
                        [0.785, 2.356, 3.927, 5.498].forEach((a) => {
                            this.spawnEnemyBullet(e.x, e.y, Math.cos(a) * 195, Math.sin(a) * 195, false, 1);
                        });
                    }
                } else if (e.telegraph > 0) {
                    e.telegraph -= dt;
                    if (e.telegraph <= 0) {
                        e.startX = e.x; e.startY = e.y;
                        const leapD = Math.min(230, dist + 28);
                        const targetSpot = this.voxelMap.findNearestClearSpot(e.x + nx * leapD, e.y + ny * leapD, 22);
                        e.landX = targetSpot.x; e.landY = targetSpot.y;
                        e.jumpDuration = 0.62;
                        e.jumpTimer = e.jumpDuration;
                        this.audio.beep(520, 0.06, "triangle", 0.03);
                    }
                } else {
                    e.x += nx * 74 * spdMult * dt;
                    e.y += ny * 74 * spdMult * dt;
                    e.actionTimer -= dt;
                    if (e.hasLOS && dist < 390 && e.actionTimer <= 0) {
                        e.telegraph = 0.38;
                        e.actionTimer = 2.35 + Math.random() * 0.6;
                    }
                }
            } else if (e.kind === "chess_miniboss") {
                // TORRE REAL (Floor 1 Rooms 1 & 3 Miniboss): alternates diagonal bursts + telegraphed 2-DMG heavy cross!
                if (e.heavyWindup > 0) {
                    e.heavyWindup -= dt;
                    if (e.heavyWindup <= 0) {
                        e.fireTimer = 1.85;
                        this.r2d.addShake(5);
                        this.r2d.spawnRing(e.x, e.y, "#ff3b4e", 68);
                        this.audio.beep(175, 0.11, "sawtooth", 0.04);
                        for (let k = 0; k < 8; k++) {
                            const a = (Math.PI * 2 * k) / 8;
                            const isHeavy = (k % 2 === 0);
                            this.spawnEnemyBullet(e.x, e.y, Math.cos(a) * (isHeavy ? 255 : 225), Math.sin(a) * (isHeavy ? 255 : 225), isHeavy, isHeavy ? 2 : 1);
                        }
                    }
                } else {
                    e.x += nx * 64 * spdMult * dt;
                    e.y += ny * 64 * spdMult * dt;
                    if (e.hasLOS) {
                        e.fireTimer -= dt;
                        if (e.fireTimer <= 0) {
                            e.actionTimer = (e.actionTimer || 0) + 1;
                            if (Math.floor(e.actionTimer) % 2 === 0) {
                                e.heavyWindup = 0.58;
                            } else {
                                e.fireTimer = 1.4;
                                for (let k = -1; k <= 1; k++) {
                                    const a = Math.atan2(ny, nx) + k * 0.25;
                                    this.spawnEnemyBullet(e.x, e.y, Math.cos(a) * 245, Math.sin(a) * 245, false, 1);
                                }
                            }
                        }
                    }
                }
            } else if (e.kind === "aphyl") {
                const hpPct = e.hp / Math.max(1, e.maxHp);
                // Secret Route Boss Phases with the saved special MP3s (boss-music-fase1/2/3.mp3)!
                if (e.secretTruth) {
                    if (e.secretPhase === 0 && hpPct <= 0.78) {
                        e.secretPhase = 1;
                        e.bossTitle = "SAPHYNIEL // CADENAS ROTAS";
                        e.displayName = e.bossTitle;
                        this.bullets = [];
                        this.r2d.addFlash(0.35, "255, 255, 255");
                        this.r2d.addChroma(9);
                        this.audio.playSfx("seal");
                        this.audio.playSpecialTrack("assets/audio/bgm/boss-music-fase1.mp3", 0.52);
                        this.ui.showVN(getSecretRevealDialogue(), "VERDAD REVELADA // FASE 1", null, { inPerson: true });
                        return;
                    }
                    if (e.secretPhase === 1 && hpPct <= 0.45) {
                        e.secretPhase = 2;
                        e.bossTitle = "SAPHYNIEL // TORMENTA LUNAR";
                        e.displayName = e.bossTitle;
                        this.r2d.addShake(11);
                        this.r2d.addChroma(8);
                        this.audio.playSfx("alarm");
                        this.audio.playSpecialTrack("assets/audio/bgm/boss-music-fase2.mp3", 0.55);
                        this.ui.toast("FASE 2 // CADENAS DESATADAS");
                    } else if (e.secretPhase === 2 && hpPct <= 0.20) {
                        e.secretPhase = 3;
                        e.bossTitle = "SAPHYNIEL // ÚLTIMO LATIDO";
                        e.displayName = e.bossTitle;
                        this.r2d.addShake(13);
                        this.r2d.addFlash(0.28, "255, 52, 68");
                        this.audio.playSfx("thunder");
                        this.audio.playSpecialTrack("assets/audio/bgm/boss-music-fase3.mp3", 0.58);
                        this.ui.toast("FASE FINAL // ÚLTIMO LATIDO");
                    }
                }
                const ph = e.secretPhase || 0;
                e.x = Math.sin(nowSec * (0.9 + ph * 0.22)) * 235;
                e.y = -105 + Math.cos(nowSec * (0.7 + ph * 0.2)) * 68;
                e.fireTimer -= dt;
                if (e.fireTimer <= 0) {
                    e.fireTimer = Math.max(0.68, 1.15 - ph * 0.14);
                    const count = 10 + ph * 2;
                    for (let k = 0; k < count; k++) {
                        const a = (Math.PI * 2 * k) / count + nowSec * (1 + ph * 0.35);
                        const spd = 235 + ph * 22;
                        this.spawnEnemyBullet(e.x, e.y, Math.cos(a) * spd, Math.sin(a) * spd, k % 2 === 0, (ph >= 2 && k % 3 === 0) ? 2 : 1);
                    }
                }
            } else {
                const spd = (e.kind === "charger" ? 132 : (e.kind === "miniboss" ? 72 : 84)) * spdMult;
                if (e.kind !== "turret") { e.x += nx * spd * dt; e.y += ny * spd * dt; }
                // Enemies NEVER fire without direct Line of Sight!
                if (e.hasLOS) {
                    e.fireTimer -= dt;
                    if (e.fireTimer <= 0) {
                        if (e.kind === "miniboss") {
                            e.fireTimer = 1.45;
                            for (let k = -2; k <= 2; k++) {
                                const a = Math.atan2(ny, nx) + k * 0.24;
                                this.spawnEnemyBullet(e.x, e.y, Math.cos(a) * 240, Math.sin(a) * 240, true, k === 0 ? 2 : 1);
                            }
                        } else if (e.kind === "turret") {
                            e.fireTimer = 1.8;
                            for (let k = 0; k < 4; k++) {
                                const a = (Math.PI / 2) * k + nowSec * 0.5;
                                this.spawnEnemyBullet(e.x, e.y, Math.cos(a) * 210, Math.sin(a) * 210, false, 1);
                            }
                        } else {
                            e.fireTimer = 2.05;
                            this.spawnEnemyBullet(e.x, e.y, nx * 228, ny * 228, false, 1);
                        }
                    }
                }
            }

            if (e.kind !== "aphyl" && (e.jumpOffset || 0) < 12) this.voxelMap.resolveCircleCollision(e, e.radius);

            if ((e.jumpOffset || 0) < 14 && Math.hypot(e.x - this.ship.x, e.y - this.ship.y) < e.radius + 11) {
                this.damagePlayer(e.bossTitle || e.displayName || "Enemigo", e.dashTimer > 0 ? 1 : 1);
            }
        }
    }

    updateChessBoss(b, dt, nx, ny) {
        if (!b.promoted) {
            b.y += 66 * dt;
            b.x += nx * 36 * dt;
            b.stateTimer -= dt;
            if (b.stateTimer <= 0) {
                b.stateTimer = 1.4;
                this.spawnEnemyBullet(b.x, b.y, nx * 230, ny * 230, false);
                this.spawnEnemyBullet(b.x, b.y, (nx - 0.32) * 215, ny * 215, false);
                this.spawnEnemyBullet(b.x, b.y, (nx + 0.32) * 215, ny * 215, false);
            }
            if (b.y >= this.arenaH - 65 || b.hp < b.maxHp * 0.82) this.promoteChessBoss(b);
        } else {
            b.morphTimer -= dt;
            if (b.morphTimer <= 0) { b.morphTimer = 7.5; this.promoteChessBoss(b); }
            b.stateTimer -= dt;
            if (b.piece === "rook") {
                if (b.stateTimer <= 0) {
                    b.stateTimer = 1.85;
                    if (Math.abs(this.ship.x - b.x) > Math.abs(this.ship.y - b.y)) { b.vx = Math.sign(this.ship.x - b.x) * 440; b.vy = 0; }
                    else { b.vy = Math.sign(this.ship.y - b.y) * 440; b.vx = 0; }
                    [0, Math.PI / 2, Math.PI, Math.PI * 1.5].forEach((a) => this.spawnEnemyBullet(b.x, b.y, Math.cos(a) * 235, Math.sin(a) * 235, true));
                }
                b.x += b.vx * dt; b.y += b.vy * dt;
                b.vx *= Math.pow(0.18, dt); b.vy *= Math.pow(0.18, dt);
            } else if (b.piece === "knight") {
                b.jumpOffset = Math.max(0, Math.sin(Math.max(0, b.stateTimer) * Math.PI) * 56);
                b.x += nx * 125 * dt; b.y += ny * 125 * dt;
                if (b.stateTimer <= 0) {
                    b.stateTimer = 1.95;
                    this.r2d.addShake(7);
                    this.r2d.spawnRing(b.x, b.y, "#ff3b4e", 105);
                    for (let k = 0; k < 8; k++) {
                        const a = (Math.PI * 2 * k) / 8;
                        this.spawnEnemyBullet(b.x, b.y, Math.cos(a) * 230, Math.sin(a) * 230, false);
                    }
                }
            } else if (b.piece === "bishop") {
                b.x += nx * 68 * dt; b.y += ny * 68 * dt;
                if (b.stateTimer <= 0) {
                    b.stateTimer = 1.3;
                    [0.785, 2.356, 3.927, 5.498].forEach((a) => this.spawnEnemyBullet(b.x, b.y, Math.cos(a) * 265, Math.sin(a) * 265, true));
                }
            } else {
                b.x += nx * 92 * dt; b.y += ny * 92 * dt;
                if (b.stateTimer <= 0) {
                    b.stateTimer = 1.2;
                    for (let k = 0; k < 8; k++) {
                        const a = (Math.PI * 2 * k) / 8 + b.morphTimer;
                        this.spawnEnemyBullet(b.x, b.y, Math.cos(a) * 255, Math.sin(a) * 255, k % 2 === 0);
                    }
                }
            }
        }
    }

    spawnEnemyBullet(x, y, vx, vy, big = false, dmg = 1) {
        const heavy = dmg >= 2;
        this.bullets.push({
            friendly: false, x, y, vx, vy, big: big || heavy, heavy, dmg,
            radius: heavy ? 7.2 : (big ? 6 : 4.2), life: 4.5
        });
    }

    damagePlayer(sourceName, dmg = 1) {
        if (this.ship.iFrames > 0 || this.mode !== "COMBAT") return;
        const amount = Math.max(1, dmg);
        this.run.hp -= amount;
        this.run.tookDamage = true;
        this.ship.iFrames = amount >= 2 ? 1.2 : 1.05;
        this.ship.hitFlash = 0.2;
        this.ship.scaleX = 1.32;
        this.ship.scaleY = 0.7;
        this.hpAlertTimer = 2.6; // Triggers Scanner Heart Alert (♥ × N) from ship!
        this.hitStop = amount >= 2 ? 0.08 : 0.065;
        this.slowMoTimer = amount >= 2 ? 0.34 : 0.28; // Cinematic slow-motion on taking damage!
        this.r2d.addShake(amount >= 2 ? 14 : 10);
        this.r2d.addChroma(amount >= 2 ? 9 : 7);
        this.r2d.addFlash(amount >= 2 ? 0.30 : 0.24, "255, 52, 68");
        this.r2d.spawnParticles(this.ship.x, this.ship.y, "#ff3b4e", amount >= 2 ? 20 : 14, 220);
        if (amount >= 2) {
            this.r2d.spawnFloatText(this.ship.x, this.ship.y - 26, `-${amount} ♥`, "#ff384c", true);
        }
        this.audio.playSfx("boom");
        this.syncHUD(false);
        if (this.run.hp <= 0) this.triggerDeath(sourceName);
    }

    syncHUD(animateTitle = false) {
        const hudLayer = document.getElementById("hud-layer");
        const inActiveCombat = this.mode === "COMBAT" && !this.roomState.cleared;
        if (hudLayer) hudLayer.classList.toggle("hud-combat-minimal", inActiveCombat);

        const locEl = document.getElementById("hud-location");
        const nextLoc = this.mode === "REFUGIO"
            ? "REFUGIO LUNAR"
            : (this.mode === "INVERNADERO"
                ? "INVERNADERO · CÚPULA"
                : (this.mode === "PASILLO"
                    ? `PISO ${this.pasilloState?.floor || this.roomState.floor} · PASILLO`
                    : (this.roomState.isBossRoom ? `PISO ${this.roomState.floor} · JEFE` : `PISO ${this.roomState.floor} · SALA ${this.roomState.room}/5`)));
        if (animateTitle) decryptText(locEl, nextLoc, 280);
        else locEl.textContent = nextLoc;

        document.getElementById("hud-attempt").textContent = `INTENTO #${Math.max(1, this.save.attempts)}`;
        document.getElementById("hud-gold").textContent = this.run ? this.run.gold : 0;
        document.getElementById("hud-flowers").textContent = this.save.flores;
        document.getElementById("hud-gifts").textContent = this.save.gifts.length;
        document.getElementById("hud-affinity").textContent = this.save.affinity;

        // 1 Base Heart; ZERO warning effects when at full HP (e.g. 1/1) or unharmed!
        const maxHp = this.run ? this.run.maxHp : (1 + (this.save.upgrades.maxHp || 0) + (this.save.unlockedWing ? 1 : 0));
        const hp = this.run ? Math.max(0, this.run.hp) : maxHp;
        const hpNum = document.getElementById("hud-hp-num");
        if (hpNum) hpNum.textContent = String(hp);

        const hasDamageWarning = Boolean(this.mode === "COMBAT" && this.run && this.run.tookDamage && hp < maxHp);
        const warnClass = hasDamageWarning
            ? (hp === 1 ? "hp-warn-1" : (hp === 2 ? "hp-warn-2" : (hp === 3 ? "hp-warn-3" : "")))
            : "";

        const hpTop = document.getElementById("hud-hp-top");
        if (hpTop) hpTop.className = `hud-chip heart ${warnClass}`;

        const lowV = document.getElementById("low-hp-vignette");
        if (lowV) lowV.className = `low-hp-vignette ${warnClass}`;

        // Equipped 1-slot skill badge in post-combat/Refugio HUD
        const sk = this.getEquippedSkill();
        const skIco = document.getElementById("hud-skill-ico");
        const skName = document.getElementById("hud-skill-name");
        if (skIco) skIco.innerHTML = ICONS[sk === "shield" ? "shield" : "railgun"] || "";
        if (skName) skName.textContent = sk === "shield" ? "ESCUDO FASE" : "RAILGUN";

        const boonsRow = document.getElementById("hud-boons");
        boonsRow.innerHTML = this.run ? this.run.boons.map((b) => `<span class="boon-tag">${b}</span>`).join("") : "";

        const boss = this.enemies.find((e) => e.bossTitle);
        const bossWrap = document.getElementById("boss-bar-wrap");
        if (this.roomState.isMinigame && this.minigame && !this.roomState.cleared) {
            const pct = Math.min(100, Math.round((this.minigame.elapsed / this.minigame.duration) * 100));
            bossWrap.classList.remove("hidden");
            document.getElementById("boss-bar-name").textContent = `BRECHA DE VUELO // PISO ${this.roomState.floor}`;
            document.getElementById("boss-bar-phase").textContent = `${pct}%`;
            document.getElementById("boss-bar-fill").style.width = `${pct}%`;
        } else if (boss) {
            bossWrap.classList.remove("hidden");
            document.getElementById("boss-bar-name").textContent = boss.bossTitle;
            document.getElementById("boss-bar-phase").textContent = `${Math.max(0, Math.ceil((boss.hp / boss.maxHp) * 100))}%`;
            document.getElementById("boss-bar-fill").style.width = `${Math.max(0, (boss.hp / boss.maxHp) * 100)}%`;
        } else {
            bossWrap.classList.add("hidden");
        }

        const mmTag = document.getElementById("minimap-tag");
        if (mmTag) mmTag.textContent = this.roomState.cleared ? "PUERTAS / COFRE" : "EXPLORANDO";
    }

    // ================= MINIMAP (ILLUMINATED AREAS + POST-CLEAR DOORS & CHEST) =================
    renderMinimap(nowSec) {
        if (this.mode !== "COMBAT" || !this.minimapCtx || !this.voxelMap) return;
        const mctx = this.minimapCtx;
        const mw = this.minimapCanvas.width;
        const mh = this.minimapCanvas.height;
        const vm = this.voxelMap;
        const sx = mw / vm.cols;
        const sy = mh / vm.rows;

        mctx.fillStyle = "#040508";
        mctx.fillRect(0, 0, mw, mh);

        // Draw illuminated/explored terrain & destructible walls
        for (let r = 0; r < vm.rows; r++) {
            for (let c = 0; c < vm.cols; c++) {
                const i = vm.idx(c, r);
                if (!vm.explored[i]) continue;
                const v = vm.grid[i];
                if (v === CELL_EMPTY) {
                    mctx.fillStyle = "#151822";
                } else if (v === CELL_BORDER) {
                    mctx.fillStyle = "#5c5a52";
                } else {
                    mctx.fillStyle = v === CELL_SCORCHED_WALL ? "#9c562c" : "#757268";
                }
                mctx.fillRect(Math.floor(c * sx), Math.floor(r * sy), Math.ceil(sx), Math.ceil(sy));
            }
        }

        // Draw ONLY intact Lamps
        for (const l of vm.lamps) {
            if (l.broken) continue;
            const lx = ((l.x + this.arenaW) / (this.arenaW * 2)) * mw;
            const ly = ((l.y + this.arenaH) / (this.arenaH * 2)) * mh;
            mctx.fillStyle = "rgba(255, 229, 150, 0.75)";
            mctx.fillRect(lx - 1.5, ly - 1.5, 3, 3);
        }

        // Once room is cleared: clearly display DOORS and REWARD CHEST on the minimap!
        if (this.roomState.cleared) {
            const pulse = 0.65 + Math.sin(nowSec * 7) * 0.35;
            for (const d of this.doors) {
                const dx = ((d.x + this.arenaW) / (this.arenaW * 2)) * mw;
                const dy = ((d.y + this.arenaH) / (this.arenaH * 2)) * mh;
                mctx.fillStyle = d.color || "#f4f3ec";
                mctx.globalAlpha = pulse;
                mctx.fillRect(dx - 5, dy - 2.5, 10, 5);
                mctx.globalAlpha = 1;
            }
            if (this.chest && !this.chest.opened) {
                const cx = ((this.chest.x + this.arenaW) / (this.arenaW * 2)) * mw;
                const cy = ((this.chest.y + this.arenaH) / (this.arenaH * 2)) * mh;
                mctx.fillStyle = "#ffe596";
                mctx.fillRect(cx - 3.5, cy - 3.5, 7, 7);
                mctx.strokeStyle = "#08090c";
                mctx.lineWidth = 1;
                mctx.strokeRect(cx - 3.5, cy - 3.5, 7, 7);
            }
        }

        // Player dot
        const px = ((this.ship.x + this.arenaW) / (this.arenaW * 2)) * mw;
        const py = ((this.ship.y + this.arenaH) / (this.arenaH * 2)) * mh;
        mctx.fillStyle = "#e5c158";
        mctx.fillRect(px - 2.5, py - 2.5, 5, 5);
        mctx.strokeStyle = "#ffffff";
        mctx.lineWidth = 1;
        mctx.strokeRect(px - 2.5, py - 2.5, 5, 5);
    }

    // ================= SHIP SCANNER OVERLAY (ABOVE CRT, CRISP NON-PIXEL FONTS + SVG) =================
    renderScannerOverlay() {
        if (!this.scannerSvg || !this.scannerCards || !this.scannerLayer) return;
        const hide = this.mode === "TITLE" || this.mode === "RESULT" || this.ui.isBusy() || !document.getElementById("settings-modal").classList.contains("hidden");
        this.scannerLayer.classList.toggle("hidden", hide);
        if (hide) return;

        const targets = [];

        // A. Damage Scanner Callout directly from Player Ship: [Heart SVG] × N (ONLY if damaged & below max!)
        const damagedLow = Boolean(this.mode === "COMBAT" && this.run && this.run.tookDamage && this.run.hp < this.run.maxHp);
        const showHpAlert = damagedLow && (this.hpAlertTimer > 0 || this.run.hp === 1);
        if (showHpAlert) {
            const hp = Math.max(0, this.run.hp);
            const col = hp <= 1 ? "#ff384c" : (hp === 2 ? "#ff7b3b" : "#dcd6c2");
            const warnTxt = hp <= 1 ? "ESTADO CRÍTICO" : (hp === 2 ? "PELIGRO" : (hp === 3 ? "PRECAUCIÓN" : "DAÑO RECIBIDO"));
            targets.push({
                wx: this.ship.x, wy: this.ship.y - 6,
                color: col,
                icon: "heart",
                title: `× ${hp}`,
                sub: warnTxt,
                isHpAlert: true,
                preferDown: false
            });
        } else if (this.mode === "COMBAT" && this.skillReadyTimer > 0) {
            // Subtle, compact mini scanner line from ship when equipped ability finishes recharging!
            const sk = this.getEquippedSkill();
            targets.push({
                wx: this.ship.x + 4, wy: this.ship.y + 4,
                color: "#dcd6c2",
                icon: sk === "shield" ? "shield" : "railgun",
                title: sk === "shield" ? "ESCUDO LISTO" : "RAILGUN LISTO",
                isMiniReady: true,
                preferDown: true
            });
        }

        // B. Cleared room: Door scanner texts ONLY appear when close (<= 175px) + Chest scanner when close!
        if (this.mode === "COMBAT" && this.roomState.cleared) {
            for (const d of this.doors) {
                const dist = Math.hypot(d.x - this.ship.x, d.y - this.ship.y);
                if (dist <= 175) {
                    targets.push({
                        wx: d.x, wy: d.y + 8,
                        color: d.color || "#e5c158",
                        icon: d.icon || d.reward || "portal",
                        title: d.shortLabel,
                        sub: d.label,
                        preferDown: true
                    });
                }
            }
            if (this.chest && !this.chest.opened && Math.hypot(this.chest.x - this.ship.x, this.chest.y - this.ship.y) <= 210) {
                targets.push({
                    wx: this.chest.x, wy: this.chest.y - 4,
                    color: "#e5c158",
                    icon: "gold",
                    title: "COFRE DE RECOMPENSA",
                    sub: "ACÉRCATE PARA ABRIR",
                    preferDown: this.chest.y < -200
                });
            }
        }

        // C. Active Combat: Scan hovered visible enemy OR targeted visible enemy (Name + HP!)
        if (this.mode === "COMBAT" && this.enemies.length) {
            let scanned = null;
            if (this.mouseView.active) {
                const mw = this.r2d.viewportToWorld(this.mouseView.x, this.mouseView.y);
                for (const e of this.enemies) {
                    if (!e.visibleInLight) continue;
                    if (Math.hypot(e.x - mw.x, e.y - mw.y) < e.radius + 36) { scanned = e; break; }
                }
            }
            if (!scanned) {
                const t = this.findNearestEnemy(true);
                if (t && t.visibleInLight) scanned = t;
            }
            if (scanned) {
                targets.push({
                    wx: scanned.x, wy: scanned.y - (scanned.jumpOffset || 0),
                    color: scanned.bossTitle ? "#e5c158" : "#ff4455",
                    icon: scanned.bossTitle ? "crown" : "enemy",
                    title: scanned.displayName || "ENTIDAD HOSTIL",
                    hp: Math.max(0, scanned.hp),
                    maxHp: scanned.maxHp,
                    preferDown: false
                });
            }
        }

        // D. Refugio, Invernadero & Pasillo: Scan hovered or nearby Station/Prop
        if (this.mode === "REFUGIO" || this.mode === "INVERNADERO" || this.mode === "PASILLO") {
            let picked = null;
            if (this.mouseView.active) {
                const mw = this.r2d.viewportToWorld(this.mouseView.x, this.mouseView.y);
                for (const st of this.stations) {
                    if (Math.hypot(st.x - mw.x, st.y - mw.y) < 58) { picked = st; break; }
                }
            }
            if (!picked) {
                let bestD = 220;
                for (const st of this.stations) {
                    const maxD = (st.id === "pasillo_next" || st.id === "portal") ? 175 : 220;
                    const d = Math.hypot(st.x - this.ship.x, st.y - this.ship.y);
                    if (d < Math.min(bestD, maxD)) { bestD = d; picked = st; }
                }
            }
            if (picked) {
                targets.push({
                    wx: picked.x, wy: picked.y,
                    color: picked.color || "#dad4bb",
                    icon: picked.icon || "scan",
                    title: picked.shortLabel,
                    sub: picked.label,
                    preferDown: picked.y < -150
                });
            }
        }

        let svgHtml = "";
        let cardsHtml = "";

        for (const t of targets) {
            const pt = this.r2d.worldToViewport(t.wx, t.wy);
            if (pt.x < -30 || pt.x > 1310 || pt.y < -30 || pt.y > 750) continue;

            const goLeft = t.isHpAlert ? (pt.x > 420) : (t.isMiniReady ? (pt.x > 1050) : (pt.x > 900));
            const goDown = t.preferDown || pt.y < 140;
            const diagX = (goLeft ? -1 : 1) * (t.isMiniReady ? 18 : 34);
            const diagY = (goDown ? 1 : -1) * (t.isMiniReady ? 16 : 30);
            const shelfLen = t.isMiniReady ? 104 : (t.isHpAlert ? 135 : 196);

            const kx = Math.round(pt.x + diagX);
            const ky = Math.round(pt.y + diagY);
            const ex = Math.round(kx + (goLeft ? -shelfLen : shelfLen));
            const col = t.color;

            svgHtml += `
                <circle cx="${Math.round(pt.x)}" cy="${Math.round(pt.y)}" r="${t.isMiniReady ? 2.2 : 3.5}" fill="${col}" />
                ${t.isMiniReady ? "" : `<circle cx="${Math.round(pt.x)}" cy="${Math.round(pt.y)}" r="7" fill="none" stroke="${col}" stroke-width="1.2" opacity="0.65" />`}
                <polyline points="${Math.round(pt.x)},${Math.round(pt.y)} ${kx},${ky} ${ex},${ky}" fill="none" stroke="${col}" stroke-width="${t.isMiniReady ? 1.2 : 1.8}" opacity="${t.isMiniReady ? 0.78 : 1}" />
                <rect x="${ex - 2}" y="${ky - 2}" width="${t.isMiniReady ? 3 : 4}" height="${t.isMiniReady ? 3 : 4}" fill="${col}" />
            `;

            const cardLeft = goLeft ? ex : kx;
            const cardBottom = 720 - ky + 4;
            let bodyHtml = "";
            if (typeof t.hp === "number" && typeof t.maxHp === "number") {
                const pct = Math.max(0, Math.min(100, (t.hp / t.maxHp) * 100));
                bodyHtml = `
                    <div class="scan-tag-sub">HP ${Math.ceil(t.hp)} / ${Math.ceil(t.maxHp)}</div>
                    <div class="scan-hp-track"><div class="scan-hp-fill" style="width:${pct.toFixed(0)}%"></div></div>
                `;
            } else if (t.sub) {
                bodyHtml = `<div class="scan-tag-sub">${t.sub}</div>`;
            }

            const tagCls = t.isHpAlert ? "hp-alert" : (t.isMiniReady ? "mini-ready" : "");
            cardsHtml += `
                <div class="scan-tag ${tagCls}" style="left:${cardLeft}px; bottom:${cardBottom}px; --scan-col:${col};">
                    <div class="scan-tag-head">${iconHtml(t.icon)}<span>${t.title}</span></div>
                    ${bodyHtml}
                </div>
            `;
        }

        // Crisp non-pixel damage numbers rendered ABOVE CRT!
        for (const ft of this.r2d.floatingTexts) {
            const p = this.r2d.worldToViewport(ft.x, ft.y);
            const alpha = Math.min(1, (ft.life / ft.maxLife) * 1.4);
            const sz = ft.isCrit ? 16 : 12;
            cardsHtml += `<div style="position:absolute;left:${Math.round(p.x)}px;top:${Math.round(p.y)}px;transform:translate(-50%,-50%);font-family:var(--font-mono);font-size:${sz}px;font-weight:800;color:${ft.color};opacity:${alpha.toFixed(2)};text-shadow:0 2px 4px #08090c;white-space:nowrap;">${ft.text}</div>`;
        }

        this.scannerSvg.innerHTML = svgHtml;
        this.scannerCards.innerHTML = cardsHtml;
    }

    // Light Aim-Assist Lock-On: snaps ONLY when mouse is very close to a visible illuminated enemy!
    updateCombatLockOn() {
        const uiOpen = this.ui.isBusy() || !document.getElementById("settings-modal").classList.contains("hidden");
        if (!this.mouseView.active || uiOpen || this.mode !== "COMBAT" || this.enemies.length === 0) {
            this.lockedEnemy = null;
            return;
        }
        const mw = this.r2d.viewportToWorld(this.mouseView.x, this.mouseView.y);

        // Keep existing lock only if enemy is alive, still illuminated, and mouse hasn't pulled away
        if (this.lockedEnemy) {
            const alive = this.enemies.includes(this.lockedEnemy) && this.lockedEnemy.hp > 0 && this.lockedEnemy.visibleInLight;
            const d = alive ? Math.hypot(this.lockedEnemy.x - mw.x, this.lockedEnemy.y - mw.y) : Infinity;
            if (!alive || d > 76 + this.lockedEnemy.radius * 0.4) {
                this.lockedEnemy = null;
            }
        }

        // Acquire new lock only when mouse is VERY close (<= 50px) to an illuminated enemy
        if (!this.lockedEnemy) {
            let best = null, bestD = Infinity;
            for (const e of this.enemies) {
                if (!e.visibleInLight || e.hp <= 0) continue;
                const d = Math.hypot(e.x - mw.x, e.y - mw.y);
                const acquireRange = 50 + e.radius * 0.4;
                if (d <= acquireRange && d < bestD) { bestD = d; best = e; }
            }
            if (best) {
                this.lockedEnemy = best;
                this.audio.beep(880, 0.025, "triangle", 0.02);
            }
        }
    }

    renderCustomCursor(dt, nowSec) {
        if (!this.cursorEl || !this.cursorSvg || !this.mouseView.active) return;
        const uiOpen = this.ui.isBusy() || this.isConfirmOpen() || !document.getElementById("settings-modal").classList.contains("hidden");
        const combatReticle = this.mode === "COMBAT" && !uiOpen;

        if (!combatReticle) {
            this.reticlePos.x = this.mouseView.x;
            this.reticlePos.y = this.mouseView.y;
            const s = 1 + this.cursorClickPulse * 0.16;
            this.cursorEl.style.transform = `translate3d(${this.reticlePos.x}px, ${this.reticlePos.y}px, 0)`;
            this.cursorSvg.innerHTML = `
                <g transform="scale(${s.toFixed(3)})">
                    <polygon points="0,0 19,9 10,11 7,20" fill="#f4f2ea" stroke="#08090c" stroke-width="2" stroke-linejoin="miter"/>
                    <polygon points="0,0 13,6 8,8" fill="#dcd6c2"/>
                    <circle cx="0" cy="0" r="2.2" fill="#08090c"/>
                </g>
            `;
            return;
        }

        // Combat mode: 3-Vector Triangular Reticle + Hollow White Skill Cooldown Ring!
        let targetX = this.mouseView.x;
        let targetY = this.mouseView.y;
        let targetRad = 18 + Math.sin(nowSec * 3.8) * 5;
        let locked = false;

        if (this.lockedEnemy && this.lockedEnemy.visibleInLight && this.lockedEnemy.hp > 0) {
            const ep = this.r2d.worldToViewport(this.lockedEnemy.x, this.lockedEnemy.y - (this.lockedEnemy.jumpOffset || 0));
            targetX = ep.x;
            targetY = ep.y;
            targetRad = 10.5;
            locked = true;
        }

        const follow = 1 - Math.exp(-(locked ? 24 : 35) * dt);
        this.reticlePos.x += (targetX - this.reticlePos.x) * follow;
        this.reticlePos.y += (targetY - this.reticlePos.y) * follow;
        this.reticleRad += (targetRad - this.reticleRad) * (1 - Math.exp(-18 * dt));

        this.cursorEl.style.transform = `translate3d(${this.reticlePos.x.toFixed(1)}px, ${this.reticlePos.y.toFixed(1)}px, 0)`;

        const rotDeg = ((nowSec * (locked ? 165 : 95)) % 360).toFixed(1);
        const r = this.reticleRad.toFixed(1);
        const col = locked ? "#ff4858" : "#f4f2ea";
        const subCol = locked ? "#f4f2ea" : "#dcd6c2";

        // Small hollow circular skill-cooldown indicator right BESIDE the 3-vector triangle:
        // - Charging: muted grey / lower-opacity white arc
        // - Just finished charging: blinks cleanly 2 times
        // - Ready: stays permanently visible as a crisp solid white hollow circle!
        const pct = Math.max(0, Math.min(1, this.ship.skillReadyPct ?? 1));
        const ringR = 7.5;
        const circ = 2 * Math.PI * ringR;
        const dashOff = circ * (1 - pct);
        const cxOff = 26, cyOff = -18;
        let ringSvg = "";
        if (pct < 0.999) {
            ringSvg = `
                <g transform="translate(${cxOff}, ${cyOff})">
                    <circle cx="0" cy="0" r="${ringR}" fill="none" stroke="rgba(185,180,168,0.16)" stroke-width="1.8"/>
                    <circle cx="0" cy="0" r="${ringR}" fill="none" stroke="rgba(210,206,196,0.52)" stroke-width="2"
                        stroke-dasharray="${circ.toFixed(2)}" stroke-dashoffset="${dashOff.toFixed(2)}"
                        transform="rotate(-90)"/>
                </g>
            `;
        } else if (this.skillReadyBlinkTimer > 0) {
            const blinkOn = Math.floor(this.skillReadyBlinkTimer / 0.14) % 2 === 1;
            ringSvg = `
                <g transform="translate(${cxOff}, ${cyOff})">
                    <circle cx="0" cy="0" r="${ringR}" fill="none" stroke="#ffffff" stroke-width="${blinkOn ? 2.6 : 1.6}" opacity="${blinkOn ? 1 : 0.28}"/>
                    ${blinkOn ? `<circle cx="0" cy="0" r="${ringR + 2.8}" fill="none" stroke="#ffffff" stroke-width="1" opacity="0.6"/>` : ""}
                </g>
            `;
        } else {
            ringSvg = `
                <g transform="translate(${cxOff}, ${cyOff})">
                    <circle cx="0" cy="0" r="${ringR}" fill="none" stroke="#ffffff" stroke-width="2.1" opacity="0.94"/>
                </g>
            `;
        }

        let vecs = "";
        for (let k = 0; k < 3; k++) {
            const deg = k * 120;
            vecs += `
                <g transform="rotate(${deg}) translate(0, -${r})">
                    <polygon points="0,-5.5 5.5,3 0,0 -5.5,3" fill="${col}" stroke="#08090c" stroke-width="1.3"/>
                </g>
            `;
        }

        this.cursorSvg.innerHTML = `
            ${ringSvg}
            <g transform="rotate(${rotDeg})">
                ${vecs}
                <circle cx="0" cy="0" r="${(this.reticleRad * 0.62).toFixed(1)}" fill="none" stroke="${subCol}" stroke-width="1" stroke-dasharray="3 4" opacity="0.55"/>
            </g>
            <circle cx="0" cy="0" r="${locked ? 2.6 : 1.8}" fill="${col}" stroke="#08090c" stroke-width="0.9"/>
        `;
    }

    loop(now) {
        const dt = Math.min(0.05, (now - this.lastTime) / 1000);
        this.lastTime = now;
        const nowSec = now / 1000;
        this.update(dt, nowSec);
        this.r2d.render({
            arenaW: this.arenaW, arenaH: this.arenaH, arenaMode: this.arenaMode,
            scrollCamera: this.scrollCamera, cam: this.cam, voxelMap: this.voxelMap,
            ship: this.ship, stations: this.stations, doors: this.doors,
            roomProps: this.roomProps, minigame: this.minigame,
            chest: this.chest, pendingSpawns: this.pendingSpawns,
            enemies: this.enemies, bullets: this.bullets,
            targetEnemy: null
        }, nowSec);
        this.renderScannerOverlay();
        this.renderMinimap(nowSec);
        this.renderCustomCursor(dt, nowSec);
        requestAnimationFrame((t) => this.loop(t));
    }
}

window.addEventListener("DOMContentLoaded", () => {
    window.__aphynGame = new AphynLiesGame();
});
