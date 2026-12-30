import { ICONS, iconHtml } from "../ui/icons.js";
import { persistSave, resetSaveData, getActiveSlot, getSlotLabel } from "../core/save.js";
import { getDifficultySpec } from "../data/difficulty.js";
import {
    initSlotsAndDifficultyUI,
    openSlotsModal,
    isSlotsModalOpen,
    openDifficultyModal,
    isDifficultyModalOpen,
    updateMenuSlotBadge
} from "../ui/slots-and-difficulty.js";
import { SKILLS_REGISTRY, WEAPONS_REGISTRY, isWeaponTwoButton } from "../data/catalog.js";
import { isEmoteWheelOpen, closeEmoteWheel } from "../ui/emotes-ui.js";
import { isM3RShopOpen } from "../ui/m3r-shop-ui.js";
import { isSaphyConsoleOpen, closeSaphyConsole, isMemoryCGOpen, closeMemoryCG } from "../ui/saphy-console-ui.js";
import { registerDeuxClashClick } from "../gameplay/deux-boss.js";
import {
    isSaphyrosEquipped, beginSaphyrosDrag, updateSaphyrosDrag, releaseSaphyrosDrag, cancelSaphyrosDrag
} from "../gameplay/saphyros.js";
import { isScarfEquipped, handleScarfPress, handleScarfRelease } from "../gameplay/royal-scarf.js";
import { isInterceptorEquipped, getInterceptorSpec } from "../gameplay/interceptor.js";
import { quantize8Way, nextScaleMode, computeViewportLayout } from "./auto-aim.js";
import { clampTouchScale, clampTouchOpacity, triggerHaptic } from "./touch-comfort.js";

export function initFixed16x9Viewport(g) {
    const vp = document.getElementById("game-viewport");
    const fit = () => {
        if (!vp) return;
        const vw = window.visualViewport?.width || window.innerWidth;
        const vh = window.visualViewport?.height || window.innerHeight;
        const { scale, bleedX, bleedY } = computeViewportLayout(vw, vh, 1280, 720);
        vp.style.transform = `translate(-50%, -50%) scale(${scale})`;
        window.__vpScale = scale;
        document.documentElement.style.setProperty("--vp-scale", scale.toFixed(4));
        document.documentElement.style.setProperty("--bleed-x", `${bleedX.toFixed(1)}px`);
        document.documentElement.style.setProperty("--bleed-y", `${bleedY.toFixed(1)}px`);
        g.syncViewportBleed?.();
    };
    window.__fitViewport = fit;
    fit();
    window.addEventListener("resize", fit);
    window.addEventListener("orientationchange", () => setTimeout(fit, 120));
    window.visualViewport?.addEventListener("resize", fit);

    vp?.addEventListener("pointermove", (e) => {
        if (e.pointerType === "touch") return;
        const rect = vp.getBoundingClientRect();
        const sc = window.__vpScale || 1;
        g.mouseView.x = (e.clientX - rect.left) / sc;
        g.mouseView.y = (e.clientY - rect.top) / sc;
        g.mouseView.active = true;
        if (g.ship?.saphyDrag?.active && g.r2d?.viewportToWorld) {
            const mw = g.r2d.viewportToWorld(g.mouseView.x, g.mouseView.y);
            updateSaphyrosDrag(g, mw.x, mw.y);
        }
        g.cursorEl?.classList.remove("hidden");
    }, { passive: true });
    vp?.addEventListener("pointerdown", (e) => {
        if (e.pointerType !== "touch") g.cursorClickPulse = 1;
    }, { passive: true });
    vp?.addEventListener("pointerleave", () => {
        g.mouseView.active = false;
        g.cursorEl?.classList.add("hidden");
    });
}

// Mandatory Horizontal Orientation Guard on Mobile + PC/Mobile Fullscreen Recommendation Prompt
export function initDisplayGuards(g) {
    const guard = document.getElementById("orientation-guard");
    const checkOrient = () => {
        const portraitTouch = g.isTouch && window.innerHeight > window.innerWidth;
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
        g.audio.unlock();
        requestFsLandscape();
    });
    document.getElementById("fs-enter-btn")?.addEventListener("click", async () => {
        g.audio.unlock();
        await requestFsLandscape();
        g.closeFullscreenPrompt();
        g.playLampyrisIntro();
    });
    document.getElementById("fs-continue-btn")?.addEventListener("click", () => {
        g.audio.unlock();
        g.closeFullscreenPrompt();
        g.playLampyrisIntro();
    });
}

const isCombatActive = (g) => g.mode === "COMBAT" || (g.mode === "REFUGIO" && Boolean(g.inRefugioMuseum));

export function bindInputs(g) {
    window.addEventListener("contextmenu", (e) => e.preventDefault());
    window.addEventListener("keydown", (e) => { g.keys[e.code] = true; });
    window.addEventListener("keyup", (e) => { g.keys[e.code] = false; });

    // Use mousedown/mouseup so pressing Right-Click while HOLDING Left-Click fires the skill WITHOUT stopping primary fire!
    g.canvas.addEventListener("mousedown", (e) => {
        g.audio.unlock();
        if (g.mode === "TITLE" || g.mode === "RESULT" || g.mode === "DYING" || g.mode === "RECALLING" || g.ui.isBusy() || g.debug?.isOpen() || isEmoteWheelOpen() || g.isConfirmOpen() || g.isPauseMenuOpen() || g.isChangelogOpen() || !document.getElementById("settings-modal").classList.contains("hidden")) return;
        if (g.mode === "SQUAD_PROLOGUE") {
            if (e.button === 0) {
                g.isFiringPrimary = true;
            } else if (e.button === 2) {
                g.squadDashPressed = true;
            }
            return;
        }
        if (e.button === 0) {
            const saphyOn = isSaphyrosEquipped(g) && isCombatActive(g) && !(g.mode === "COMBAT" && g.roomState?.cleared && (g.nearestStation || g.pickHoveredStation?.(240) || g.findNearestDoor?.(105))) && !(g.mode === "REFUGIO" && g.inRefugioMuseum && g.pickHoveredStation?.(180)) && !(g.mode === "COMBAT" && g.arenaMode === "deux" && g.deux?.clash?.active);
            if (saphyOn) {
                const mw = g.r2d?.viewportToWorld?.(g.mouseView.x, g.mouseView.y) || { x: g.ship.x, y: g.ship.y };
                beginSaphyrosDrag(g, mw.x, mw.y);
                return;
            }
            const scarfOn = isScarfEquipped(g) && isCombatActive(g) && !(g.mode === "COMBAT" && g.roomState?.cleared && (g.nearestStation || g.pickHoveredStation?.(240) || g.findNearestDoor?.(105))) && !(g.mode === "REFUGIO" && g.inRefugioMuseum && g.pickHoveredStation?.(180)) && !(g.mode === "COMBAT" && g.arenaMode === "deux" && g.deux?.clash?.active);
            if (scarfOn) {
                handleScarfPress(g);
                return;
            }
            if (isCombatActive(g) || (g.mode === "PROLOGUE" && g.prologue?.stage === "descent" && !g.prologue?.unarmed)) g.isFiringPrimary = true;
            g.handleLeftAction();
        } else if (e.button === 2) {
            if ((isCombatActive(g) || (g.mode === "PROLOGUE" && g.prologue?.stage === "descent")) && (e.buttons & 1)) g.isFiringPrimary = true;
            if (isCombatActive(g)) g.isHoldingSkill = true;
            g.handleRightAction();
        }
    });
    g.canvas.addEventListener("pointerdown", (e) => {
        if (e.pointerType !== "touch") return;
        g.audio.unlock();
        if (g.mode === "TITLE" || g.mode === "RESULT" || g.mode === "DYING" || g.mode === "RECALLING" || g.ui.isBusy() || g.debug?.isOpen() || isEmoteWheelOpen() || g.isConfirmOpen() || g.isPauseMenuOpen() || g.isChangelogOpen() || !document.getElementById("settings-modal").classList.contains("hidden")) return;
        if (g.mode === "SQUAD_PROLOGUE") {
            return;
        }
        g.handleLeftAction();
    });
    window.addEventListener("mouseup", (e) => {
        if (e.button === 0 || (e.buttons & 1) === 0) {
            if (g.ship?.saphyDrag?.active) releaseSaphyrosDrag(g, performance.now() / 1000);
            if (g.ship?.scarfHolding) handleScarfRelease(g);
            g.isFiringPrimary = false;
            g.squadPrologue?.handlePointerUp?.();
        }
        if (e.button === 2 || (e.buttons & 2) === 0) {
            g.isHoldingSkill = false;
            g.handleRightRelease?.();
        }
    });
    window.addEventListener("blur", () => { cancelSaphyrosDrag(g); g.onFocusLost(); });
    window.addEventListener("focus", () => {
        if (!document.hidden) g.onFocusRestored();
    });
    document.addEventListener("visibilitychange", () => {
        if (document.hidden) g.onFocusLost();
        else if (document.hasFocus()) g.onFocusRestored();
    });
    window.addEventListener("keydown", (e) => {
        if (e.repeat) return;
        const activeWorldModes = new Set(["COMBAT", "REFUGIO", "PASILLO", "INVERNADERO", "PROLOGUE"]);

        if (e.code === "ShiftLeft" || e.code === "ShiftRight") {
            if (g.mode === "SQUAD_PROLOGUE") {
                e.preventDefault();
                g.squadDashPressed = true;
                return;
            }
            const canPrologueDash = g.mode === "PROLOGUE" && (
                g.prologue?.stage === "descent"
                || g.prologue?.stage === "crush"
                || (g.prologue?.stage === "vault" && g.prologue?.weaponPicked && !g.prologue?.doorSeqActive)
            );
            if ((isCombatActive(g) || canPrologueDash) && !g.ui.isBusy() && !g.debug?.isOpen() && !g.isPauseMenuOpen()) {
                e.preventDefault();
                g.tryGlobalDash?.();
                return;
            }
        }
        if (e.code === "Escape") {
            if (isEmoteWheelOpen()) {
                e.preventDefault(); closeEmoteWheel(); return;
            }
            if (isMemoryCGOpen()) {
                e.preventDefault(); closeMemoryCG(g); return;
            }
            if (isSaphyConsoleOpen()) {
                e.preventDefault(); closeSaphyConsole(); return;
            }
            if (isDifficultyModalOpen() || isSlotsModalOpen() || isM3RShopOpen()) return;
            if (g.isConfirmOpen()) {
                e.preventDefault(); g.closeConfirmModal(); return;
            }
            if (!document.getElementById("settings-modal")?.classList.contains("hidden")) {
                e.preventDefault(); g.closeSettingsModal(); return;
            }
            if (g.isBuildCodexOpen?.()) {
                e.preventDefault(); g.closeBuildCodex?.(); return;
            }
            if (g.isChangelogOpen()) {
                e.preventDefault(); g.closeChangelogModal(); return;
            }
            if (g.isPauseMenuOpen()) {
                e.preventDefault(); g.closePauseMenu(); return;
            }
            if (activeWorldModes.has(g.mode) && !g.ui.isBusy() && !g.debug?.isOpen() && !g.isTransitioningRoom) {
                e.preventDefault(); g.openPauseMenu(); return;
            }
        }

        if (e.code === "Space") {
            if (isEmoteWheelOpen()) { e.preventDefault(); closeEmoteWheel(); return; }
            if (g.ui.isBusy() || g.debug?.isOpen() || g.isConfirmOpen() || isSlotsModalOpen() || isDifficultyModalOpen() || isM3RShopOpen() || g.isChangelogOpen() || !document.getElementById("settings-modal")?.classList.contains("hidden")) return;
            if (g.isPauseMenuOpen()) {
                e.preventDefault(); g.closePauseMenu(); return;
            }
            if (g.mode === "COMBAT" && g.arenaMode === "deux" && g.deux?.clash?.active) {
                e.preventDefault(); registerDeuxClashClick(g); return;
            }
            if (g.mode === "SQUAD_PROLOGUE") {
                e.preventDefault(); g.squadDashPressed = true; return;
            }
            const canPrologueDash = g.mode === "PROLOGUE" && (
                g.prologue?.stage === "descent"
                || g.prologue?.stage === "crush"
                || (g.prologue?.stage === "vault" && g.prologue?.weaponPicked && !g.prologue?.doorSeqActive)
            );
            if ((isCombatActive(g) || canPrologueDash) && !g.isTransitioningRoom) {
                e.preventDefault(); g.tryGlobalDash?.(); return;
            }
        }
        if (e.code === "KeyE" && !e.repeat && !e.ctrlKey && !e.metaKey) {
            if (g.ui.isBusy() || g.debug?.isOpen() || isEmoteWheelOpen() || g.isConfirmOpen() || isSlotsModalOpen() || isDifficultyModalOpen() || isM3RShopOpen() || g.isPauseMenuOpen() || g.isChangelogOpen() || !document.getElementById("settings-modal")?.classList.contains("hidden")) return;
            if (g.mode === "REFUGIO" || g.mode === "PASILLO" || g.mode === "INVERNADERO" || (g.mode === "PROLOGUE" && (g.prologue?.stage === "vault" || g.prologue?.stage === "empty_refugio")) || (g.mode === "COMBAT" && g.roomState?.cleared)) {
                if (g.nearestStation) {
                    e.preventDefault();
                    g.handleLeftAction(true);
                    return;
                }
            }
        }
        if (e.code === "KeyQ" && !e.repeat && !e.ctrlKey && !e.metaKey) {
            if (g.ui.isBusy() || g.debug?.isOpen() || isEmoteWheelOpen() || g.isConfirmOpen() || isSlotsModalOpen() || isDifficultyModalOpen() || isM3RShopOpen() || g.isPauseMenuOpen() || g.isChangelogOpen() || !document.getElementById("settings-modal")?.classList.contains("hidden")) return;
            if (g.mode === "TITLE" || g.mode === "RESULT") return;
            e.preventDefault();
            g.toggleAutoAim?.();
            return;
        }
        if (e.code === "KeyM" && !e.repeat && !e.ctrlKey && !e.metaKey) {
            const on = g.audio.toggle();
            g.ui.toast(on ? "Audio activado" : "Audio silenciado");
            g.syncSettingsUI();
        }
    });

    document.querySelectorAll(".menu-btn").forEach((b) => {
        b.addEventListener("pointerenter", () => g.audio.playSfx("ui_hover"));
        b.addEventListener("click", () => {
            g.audio.playSfx("ui_confirm");
            b.classList.remove("btn-clicked");
            void b.offsetWidth;
            b.classList.add("btn-clicked");
        });
    });

    initSlotsAndDifficultyUI(g);
    document.getElementById("btn-hud-menu").addEventListener("click", () => g.openPauseMenu());
    document.getElementById("btn-menu-continue").addEventListener("click", () => g.startFromMenu(false));
    document.getElementById("btn-menu-start").addEventListener("click", () => g.startFromMenu(true));
    document.getElementById("btn-menu-slots")?.addEventListener("click", () => openSlotsModal(g));
    document.getElementById("btn-menu-refugio").addEventListener("click", () => {
        if (g.save.activeRun) {
            const lostGold = g.save.activeRun.run?.gold || 0;
            g.openConfirmModal({
                kicker: "REGRESAR AL REFUGIO",
                title: "¿ABANDONAR EL INTENTO?",
                desc: `Estás en medio de un intento. Si regresas al Refugio ahora perderás el Oro acumulado (${lostGold} Oro), pero mantendrás todas tus Semillas, Flores y Obsequios encontrados.`,
                okLabel: "IR AL REFUGIO",
                danger: false,
                onConfirm: () => {
                    g.clearActiveRun();
                    g.run = null;
                    g.refreshMenuButtons();
                    g.startFromMenu(true);
                }
            });
        } else {
            g.startFromMenu(true);
        }
    });
    document.getElementById("btn-menu-new").addEventListener("click", () => {
        const slotIdx = getActiveSlot();
        const slotLbl = getSlotLabel(slotIdx);
        g.openConfirmModal({
            kicker: `REINICIAR ${slotLbl}`,
            title: "¿EMPEZAR NUEVA PARTIDA?",
            desc: `Se borrará el progreso actual de ${slotLbl} (Flores, Semillas, Obsequios, mejoras y afinidad). Si quieres conservarlo, usa otra casilla en RANURAS.`,
            okLabel: "CONTINUAR",
            danger: true,
            onConfirm: () => {
                openDifficultyModal(g, {
                    initial: "normal",
                    slotLabel: slotLbl,
                    kicker: `${slotLbl} // NUEVA PARTIDA`,
                    title: "ELIGE TU DIFICULTAD",
                    desc: "Selecciona la intensidad para tu nueva partida antes de continuar.",
                    onConfirm: (pickedDiff) => {
                        g.save = resetSaveData(g.save.settings, slotIdx, pickedDiff);
                        g.run = null;
                        g.refreshMenuButtons();
                        g.syncSettingsUI();
                        g.startFromMenu(true, { skipDifficultyPrompt: true });
                    }
                });
            }
        });
    });

    // In-game confirmation modal controls
    document.getElementById("confirm-cancel-btn").addEventListener("click", () => {
        const fn = g.confirmCancelAction;
        g.closeConfirmModal();
        fn?.();
    });
    document.getElementById("confirm-ok-btn").addEventListener("click", () => {
        const fn = g.confirmAction;
        g.closeConfirmModal();
        fn?.();
    });
    document.getElementById("confirm-modal").addEventListener("pointerdown", (e) => {
        if (e.button === 2 || e.target.id === "confirm-modal") g.closeConfirmModal();
    });
    document.getElementById("btn-menu-exit").addEventListener("click", () => {
        if (window.parent && window.parent !== window) {
            try { window.parent.postMessage({ type: "BOSS_SURRENDERED" }, "*"); return; } catch {}
        }
        window.close();
        window.location.href = "https://solyndei.github.io/";
    });

    document.getElementById("settings-close-btn").addEventListener("click", () => g.closeSettingsModal());
    document.getElementById("settings-modal").addEventListener("pointerdown", (e) => {
        if (e.button === 2 || e.target.id === "settings-modal") g.closeSettingsModal();
    });
    document.getElementById("set-audio-toggle").addEventListener("click", () => {
        g.audio.toggle();
        g.syncSettingsUI();
    });
    document.getElementById("set-bgm-toggle").addEventListener("click", () => {
        const next = !(g.save.settings?.uniqueBgm === true);
        g.save.settings.uniqueBgm = next;
        persistSave(g.save);
        g.audio.setUniqueBgm(next, true);
        g.syncSettingsUI();
    });
    document.getElementById("set-vol-range").addEventListener("input", (e) => {
        const v = Number(e.target.value) / 100;
        g.save.settings.volume = v;
        g.audio.setVolume(v);
        document.getElementById("set-vol-label").textContent = `${e.target.value}%`;
        persistSave(g.save);
    });
    const bindBusSlider = (id, lblId, key, setter) => {
        document.getElementById(id)?.addEventListener("input", (e) => {
            const v = Number(e.target.value) / 100;
            g.save.settings[key] = v;
            g.audio?.[setter]?.(v);
            const lbl = document.getElementById(lblId);
            if (lbl) lbl.textContent = `${e.target.value}%`;
            persistSave(g.save);
        });
    };
    bindBusSlider("set-music-vol-range", "set-music-vol-label", "musicVolume", "setMusicVolume");
    bindBusSlider("set-sfx-vol-range", "set-sfx-vol-label", "sfxVolume", "setSfxVolume");
    bindBusSlider("set-voice-vol-range", "set-voice-vol-label", "voiceVolume", "setVoiceVolume");
    document.getElementById("hud-auto-chip")?.addEventListener("click", (e) => {
        e.stopPropagation();
        g.audio.unlock();
        g.toggleAutoAim?.();
    });
    document.getElementById("set-autoaim-toggle")?.addEventListener("click", () => {
        g.toggleAutoAim?.();
        g.syncSettingsUI();
    });
    document.getElementById("set-scale-mode")?.addEventListener("click", () => {
        g.save.settings.scaleMode = nextScaleMode(g.save.settings?.scaleMode || "expand");
        persistSave(g.save);
        g.syncSettingsUI();
        g.syncViewportBleed?.();
        window.__fitViewport?.();
    });
    document.getElementById("set-touch-mode").addEventListener("click", () => {
        const order = ["auto", "on", "off"];
        const cur = g.save.settings?.touchMode || "auto";
        g.save.settings.touchMode = order[(order.indexOf(cur) + 1) % order.length];
        persistSave(g.save);
        g.syncSettingsUI();
        g.applyTouchVisibility();
    });
    document.getElementById("set-touch-scale-range")?.addEventListener("input", (e) => {
        const s = clampTouchScale(Number(e.target.value) / 100, 1);
        g.save.settings.touchScale = s;
        const lbl = document.getElementById("set-touch-scale-label");
        if (lbl) lbl.textContent = `${Math.round(s * 100)}%`;
        g.applyTouchComfort?.();
        persistSave(g.save);
    });
    document.getElementById("set-touch-opacity-range")?.addEventListener("input", (e) => {
        const o = clampTouchOpacity(Number(e.target.value) / 100, 1);
        g.save.settings.touchOpacity = o;
        const lbl = document.getElementById("set-touch-opacity-label");
        if (lbl) lbl.textContent = `${Math.round(o * 100)}%`;
        g.applyTouchComfort?.();
        persistSave(g.save);
    });
    document.getElementById("set-haptics-toggle")?.addEventListener("click", () => {
        const next = !(g.save.settings?.haptics !== false);
        g.save.settings.haptics = next;
        persistSave(g.save);
        g.syncSettingsUI();
        if (next) triggerHaptic("tap", g.save.settings);
    });
    document.getElementById("set-dpad-doubletap-toggle")?.addEventListener("click", () => {
        g.save.settings.doubleTapDpadDash = !g.save.settings?.doubleTapDpadDash;
        persistSave(g.save);
        g.syncSettingsUI();
        g.audio?.beep?.(g.save.settings.doubleTapDpadDash ? 640 : 420, 0.035, "triangle", 0.025);
    });
    document.getElementById("set-crt-toggle").addEventListener("click", () => {
        g.save.settings.crtEnabled = !(g.save.settings?.crtEnabled !== false);
        persistSave(g.save);
        g.syncSettingsUI();
        g.syncCrtVisibility();
    });
    document.getElementById("set-vn-classic-toggle")?.addEventListener("click", () => {
        g.save.settings.classicVnBox = !g.save.settings?.classicVnBox;
        persistSave(g.save);
        g.syncSettingsUI();
        g.ui?.setClassicMode?.(Boolean(g.save.settings.classicVnBox));
    });
    document.getElementById("set-difficulty-btn")?.addEventListener("click", () => {
        const slotLbl = getSlotLabel(getActiveSlot());
        openDifficultyModal(g, {
            initial: g.save?.difficulty || "normal",
            slotLabel: slotLbl,
            kicker: `${slotLbl} // AJUSTE EN CURSO`,
            title: "CAMBIAR DIFICULTAD",
            desc: "Ajusta la dificultad de la partida activa. Los nuevos valores de daño se aplican al instante y los enemigos de las próximas salas usarán la nueva escala.",
            onConfirm: (pickedDiff) => {
                g.save.difficulty = pickedDiff;
                persistSave(g.save);
                const spec = getDifficultySpec(pickedDiff);
                if (g.run) {
                    g.run.difficulty = spec.id;
                    g.run.difficultyLabel = spec.label;
                    g.run.playerDmgTakenMult = spec.playerDmgTakenMult;
                    g.run.difficultyIFramesBonus = spec.iFramesBonus;
                    g.run.difficultyHealDropBonus = spec.healDropBonus;
                }
                g.syncSettingsUI();
                updateMenuSlotBadge(g);
                g.ui.toast(`Dificultad actualizada: ${spec.label}`);
            }
        });
    });
    document.getElementById("set-return-menu-btn").addEventListener("click", () => g.returnToMainMenu());

    document.getElementById("btn-return-refugio").addEventListener("click", () => {
        document.getElementById("result-screen").classList.add("hidden");
        g.enterRefugio(true, true);
        g.applyTouchVisibility();
        g.syncCrtVisibility();
    });

    bindMobileTouch(g);
}

export function bindMobileTouch(g) {
    // 1. 8-WAY PIXEL-ART D-PAD (left thumb, supports smooth continuous sliding across all 8 directions!)
    const dpadZone = document.getElementById("mob-dpad-zone");
    const dpadEl = document.getElementById("mob-dpad");
    const dpadSegs = Array.from(dpadEl?.querySelectorAll(".dpad-seg") || []);
    let dpadPtrId = null;
    let lastDpadTapMs = 0;

    const setDpadVisual = (dir) => {
        dpadSegs.forEach((el) => el.classList.toggle("is-active", el.dataset.dir === dir));
        dpadEl?.classList.toggle("is-active", Boolean(dir));
    };

    const updateDpad = (clientX, clientY) => {
        if (!dpadEl) return;
        const rect = dpadEl.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const q = quantize8Way(clientX - cx, clientY - cy, 12);
        g.joy.active = q.sector >= 0;
        g.joy.x = q.x;
        g.joy.y = q.y;
        setDpadVisual(q.dir);
    };

    dpadZone?.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        g.audio.unlock();
        if (dpadPtrId !== null) return;
        dpadPtrId = e.pointerId;
        dpadZone.setPointerCapture?.(dpadPtrId);
        updateDpad(e.clientX, e.clientY);
        if (g.save?.settings?.doubleTapDpadDash && !g.ui?.isBusy?.()) {
            const nowMs = performance.now();
            if (nowMs - lastDpadTapMs > 30 && nowMs - lastDpadTapMs <= 270) {
                lastDpadTapMs = 0;
                if (g.mode === "SQUAD_PROLOGUE") g.squadDashPressed = true;
                else g.tryGlobalDash?.();
            } else {
                lastDpadTapMs = nowMs;
            }
        }
    });
    dpadZone?.addEventListener("pointermove", (e) => {
        if (e.pointerId !== dpadPtrId) return;
        updateDpad(e.clientX, e.clientY);
    });
    const releaseDpad = (e) => {
        if (e.pointerId !== dpadPtrId) return;
        dpadPtrId = null;
        g.joy.active = false;
        g.joy.x = 0;
        g.joy.y = 0;
        setDpadVisual(null);
    };
    dpadZone?.addEventListener("pointerup", releaseDpad);
    dpadZone?.addEventListener("pointercancel", releaseDpad);

    // 2. BUTTON [A] — PRIMARY ATTACK JOYSTICK-BUTTON (hold to fire / charge Lance, drag to aim manually!)
    const btnA = document.getElementById("mob-btn-a");
    const nubA = document.getElementById("mob-a-nub");
    const stickMaxA = 24;
    const stickDeadA = 10;
    let ptrA = null;
    let originAX = 0, originAY = 0;

    const updateStickA = (clientX, clientY) => {
        const scale = clampTouchScale(g.save?.settings?.touchScale, 1);
        const dx = (clientX - originAX) / scale;
        const dy = (clientY - originAY) / scale;
        const d = Math.hypot(dx, dy);
        const cx = d > stickMaxA ? (dx / d) * stickMaxA : dx;
        const cy = d > stickMaxA ? (dy / d) * stickMaxA : dy;
        if (nubA) nubA.style.transform = `translate(${cx.toFixed(1)}px, ${cy.toFixed(1)}px)`;
        if (d > stickDeadA) {
            g.aimStick.active = true;
            g.aimStick.x = dx / d;
            g.aimStick.y = dy / d;
            g.aimStick.angle = Math.atan2(dy, dx) + Math.PI / 2;
        } else {
            g.aimStick.active = false;
            g.aimStick.x = 0;
            g.aimStick.y = 0;
        }
    };

    btnA?.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        g.audio.unlock();
        if (ptrA !== null) return;
        ptrA = e.pointerId;
        btnA.setPointerCapture?.(ptrA);
        const rect = btnA.getBoundingClientRect();
        originAX = rect.left + rect.width / 2;
        originAY = rect.top + rect.height / 2;
        btnA.classList.add("is-pressed");
        if (g.ui.isBusy()) { g.ui.advanceVN(); return; }
        if (g.mode === "COMBAT" && g.arenaMode === "deux" && g.deux?.clash?.active) {
            registerDeuxClashClick(g);
            return;
        }
        const canFire = isCombatActive(g)
            || g.mode === "SQUAD_PROLOGUE"
            || (g.mode === "PROLOGUE" && g.prologue?.stage === "descent" && !g.prologue?.unarmed);
        if (canFire && isSaphyrosEquipped(g) && isCombatActive(g)) {
            const ang = g.ship.angle - Math.PI / 2;
            const ax = g.lockedEnemy ? g.lockedEnemy.x : (g.ship.x + Math.cos(ang) * 90);
            const ay = g.lockedEnemy ? g.lockedEnemy.y : (g.ship.y + Math.sin(ang) * 90);
            beginSaphyrosDrag(g, ax, ay);
            updateStickA(e.clientX, e.clientY);
            return;
        }
        if (canFire && isScarfEquipped(g) && isCombatActive(g)) {
            handleScarfPress(g);
            updateStickA(e.clientX, e.clientY);
            return;
        }
        if (canFire) g.isFiringPrimary = true;
        updateStickA(e.clientX, e.clientY);
    });
    btnA?.addEventListener("pointermove", (e) => {
        if (e.pointerId !== ptrA) return;
        updateStickA(e.clientX, e.clientY);
        if (g.ship?.saphyDrag?.active && g.aimStick.active) {
            const d = g.ship.saphyDrag;
            updateSaphyrosDrag(g, d.x0 + g.aimStick.x * 190, d.y0 + g.aimStick.y * 190);
        }
    });
    const releaseA = (e) => {
        if (e.pointerId !== ptrA) return;
        ptrA = null;
        btnA?.classList.remove("is-pressed");
        if (g.ship?.saphyDrag?.active) releaseSaphyrosDrag(g, performance.now() / 1000);
        if (g.ship?.scarfHolding) handleScarfRelease(g);
        g.isFiringPrimary = false;
        g.aimStick.active = false;
        g.aimStick.x = 0;
        g.aimStick.y = 0;
        if (nubA) nubA.style.transform = "translate(0px, 0px)";
    };
    btnA?.addEventListener("pointerup", releaseA);
    btnA?.addEventListener("pointercancel", releaseA);

    // 3. BUTTON [B] — SKILL JOYSTICK-BUTTON (tap for instant skill, drag to aim direction for Dash/Railgun/Greatsword!)
    const btnB = document.getElementById("mob-btn-b");
    const nubB = document.getElementById("mob-b-nub");
    const stickMaxB = 22;
    const stickDeadB = 10;
    let ptrB = null;
    let originBX = 0, originBY = 0;
    let bIsChargeSkill = false;

    const updateStickB = (clientX, clientY) => {
        const scale = clampTouchScale(g.save?.settings?.touchScale, 1);
        const dx = (clientX - originBX) / scale;
        const dy = (clientY - originBY) / scale;
        const d = Math.hypot(dx, dy);
        const cx = d > stickMaxB ? (dx / d) * stickMaxB : dx;
        const cy = d > stickMaxB ? (dy / d) * stickMaxB : dy;
        if (nubB) nubB.style.transform = `translate(${cx.toFixed(1)}px, ${cy.toFixed(1)}px)`;
        if (d > stickDeadB) {
            const nx = dx / d, ny = dy / d;
            g._skillAimDir = { x: nx, y: ny };
            g.aimStick.active = true;
            g.aimStick.x = nx;
            g.aimStick.y = ny;
            g.aimStick.angle = Math.atan2(ny, nx) + Math.PI / 2;
            g.ship.angle = g.aimStick.angle;
        } else {
            g._skillAimDir = null;
            if (ptrA === null) {
                g.aimStick.active = false;
                g.aimStick.x = 0;
                g.aimStick.y = 0;
            }
        }
    };

    btnB?.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        g.audio.unlock();
        if (ptrB !== null) return;
        ptrB = e.pointerId;
        btnB.setPointerCapture?.(ptrB);
        const rect = btnB.getBoundingClientRect();
        originBX = rect.left + rect.width / 2;
        originBY = rect.top + rect.height / 2;
        btnB.classList.add("is-pressed");
        if (g.ui.isBusy()) { g.ui.advanceVN(); return; }
        if (g.mode === "SQUAD_PROLOGUE") {
            g.squadDashPressed = true;
            return;
        }
        bIsChargeSkill = !isWeaponTwoButton(g.save?.equippedWeapon || "pulse") && g.getEquippedSkill?.() === "greatsword" && isCombatActive(g);
        updateStickB(e.clientX, e.clientY);
        if (bIsChargeSkill) {
            g.isHoldingSkill = true;
            g.handleRightAction();
        }
    });
    btnB?.addEventListener("pointermove", (e) => {
        if (e.pointerId !== ptrB) return;
        updateStickB(e.clientX, e.clientY);
    });
    const releaseB = (e) => {
        if (e.pointerId !== ptrB) return;
        ptrB = null;
        btnB?.classList.remove("is-pressed");
        const canSkill = isCombatActive(g)
            || (g.mode === "PROLOGUE" && (g.prologue?.stage === "descent" || g.prologue?.stage === "crush" || (g.prologue?.stage === "vault" && g.prologue?.weaponPicked && !g.prologue?.doorSeqActive)));
        if (bIsChargeSkill) {
            bIsChargeSkill = false;
            g.isHoldingSkill = false;
            g.handleRightRelease?.();
        } else if (canSkill && !g.ui.isBusy()) {
            g.handleRightAction();
        }
        g._skillAimDir = null;
        if (ptrA === null) {
            g.aimStick.active = false;
            g.aimStick.x = 0;
            g.aimStick.y = 0;
        }
        if (nubB) nubB.style.transform = "translate(0px, 0px)";
    };
    btnB?.addEventListener("pointerup", releaseB);
    btnB?.addEventListener("pointercancel", releaseB);

    // 4. BUTTON [C] — CONTEXTUAL INTERACT (stations, doors, VN advance)
    const btnC = document.getElementById("mob-btn-c");
    btnC?.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        g.audio.unlock();
        btnC.classList.add("is-pressed");
        if (g.ui.isBusy()) { g.ui.advanceVN(); return; }
        g.handleLeftAction(true);
    });
    const releaseC = () => btnC?.classList.remove("is-pressed");
    btnC?.addEventListener("pointerup", releaseC);
    btnC?.addEventListener("pointercancel", releaseC);

    // 4.5. BUTTON [D] — DEDICATED PASO (Global Dash, never conflicts with Skill B or Saphyros drag on A!)
    const btnD = document.getElementById("mob-btn-d");
    btnD?.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        g.audio.unlock();
        btnD.classList.add("is-pressed");
        if (g.ui.isBusy()) return;
        if (g.mode === "SQUAD_PROLOGUE") { g.squadDashPressed = true; return; }
        g.tryGlobalDash?.();
    });
    const releaseD = () => btnD?.classList.remove("is-pressed");
    btnD?.addEventListener("pointerup", releaseD);
    btnD?.addEventListener("pointercancel", releaseD);

    // 5. BUTTON [AUTO] — DEDICATED AUTO-AIM TOGGLE
    const btnAuto = document.getElementById("mob-btn-auto");
    btnAuto?.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        g.audio.unlock();
        g.toggleAutoAim?.();
    });
}

export function syncMobileButtons(g) {
    const isCombat = isCombatActive(g);
    const sk = g.getEquippedSkill();
    const skCfg = sk ? SKILLS_REGISTRY[sk] : null;
    const btnA = document.getElementById("mob-btn-a");
    const lblA = document.getElementById("mob-a-lbl");
    const btnB = document.getElementById("mob-btn-b");
    const lblB = document.getElementById("mob-b-lbl");
    const icoB = document.getElementById("mob-b-ico");
    const cdB = document.getElementById("mob-b-cd");
    const btnC = document.getElementById("mob-btn-c");
    const lblC = document.getElementById("mob-c-lbl");
    const icoC = document.getElementById("mob-c-ico");
    const btnAuto = document.getElementById("mob-btn-auto");

    const canFire = isCombat || g.mode === "SQUAD_PROLOGUE" || (g.mode === "PROLOGUE" && g.prologue?.stage === "descent" && !g.prologue?.unarmed);
    btnA?.classList.toggle("is-dim", !canFire);
    if (lblA) lblA.textContent = g.mode === "SQUAD_PROLOGUE" ? "FUEGO" : "ATACAR";

    if (g.mode === "SQUAD_PROLOGUE") {
        btnB?.classList.remove("hidden", "is-dim");
        if (lblB) lblB.textContent = "PASO";
        if (icoB) icoB.innerHTML = ICONS.dash || ICONS.shield || "";
        if (cdB) cdB.style.height = "0%";
    } else if (g.mode === "PROLOGUE" && (g.prologue?.stage === "descent" || g.prologue?.stage === "crush")) {
        btnB?.classList.remove("hidden", "is-dim");
        if (lblB) lblB.textContent = "PASO";
        if (icoB) icoB.innerHTML = ICONS.dash || ICONS.shield || "";
    } else if (isCombat && isWeaponTwoButton(g.save?.equippedWeapon || "pulse")) {
        const wId = g.save?.equippedWeapon || "pulse";
        const wCfg = WEAPONS_REGISTRY[wId] || {};
        btnB?.classList.remove("hidden", "is-dim");
        if (lblB) lblB.textContent = wCfg.m2Label || "M2";
        if (wId === "shotgun") {
            if (icoB) icoB.innerHTML = ICONS.emp || ICONS.shield || "";
            const maxCd = Math.max(0.1, wCfg.bashCooldown || 2.4);
            const rem = Math.max(0, g.ship?.shotgunBashCd || 0);
            const pct = Math.max(0, Math.min(1, 1 - rem / maxCd));
            if (cdB) cdB.style.height = `${Math.round((1 - pct) * 100)}%`;
            btnB?.classList.toggle("is-cooling", pct < 0.99);
        } else if (wId === "scarf") {
            if (icoB) icoB.innerHTML = ICONS.shield || "";
            const maxCd = Math.max(0.1, wCfg.whiffCooldown || 0.54);
            const rem = Math.max(0, g.ship?.scarfParryCd || 0);
            const pct = Math.max(0, Math.min(1, 1 - rem / maxCd));
            if (cdB) cdB.style.height = `${Math.round((1 - pct) * 100)}%`;
            btnB?.classList.toggle("is-cooling", pct < 0.99);
        } else if (wId === "saphyros") {
            if (icoB) icoB.innerHTML = ICONS.gold || ICONS.boon || "";
            if (cdB) cdB.style.height = "0%";
            const noGold = (g.run?.gold || 0) < (wCfg.haloshotCost || 10) && !(g.saphyrosCoins?.length > 0);
            btnB?.classList.toggle("is-dim", noGold);
            btnB?.classList.remove("is-cooling");
        } else {
            if (icoB) icoB.innerHTML = ICONS.dash || ICONS.shield || "";
            const maxCd = Math.max(0.1, getInterceptorSpec(g).m2Cooldown || 3.2);
            const rem = Math.max(0, g.ship?.interceptorM2Cd || 0);
            const pct = Math.max(0, Math.min(1, 1 - rem / maxCd));
            if (cdB) cdB.style.height = `${Math.round((1 - pct) * 100)}%`;
            btnB?.classList.toggle("is-cooling", pct < 0.99);
        }
    } else if (skCfg && (isCombat || (g.mode === "PROLOGUE" && g.prologue?.weaponPicked))) {
        btnB?.classList.remove("hidden", "is-dim");
        if (lblB) lblB.textContent = skCfg.shortName;
        if (icoB) icoB.innerHTML = ICONS[skCfg.icon] || "";
        const pct = Math.max(0, Math.min(1, g.ship?.skillReadyPct ?? 1));
        if (cdB) cdB.style.height = `${Math.round((1 - pct) * 100)}%`;
        btnB?.classList.toggle("is-cooling", pct < 0.99);
    } else {
        btnB?.classList.add("is-dim");
        if (lblB) lblB.textContent = "—";
        if (cdB) cdB.style.height = "0%";
    }

    const canInteract = Boolean(
        g.nearestStation
        || (isCombat && g.roomState?.cleared && g.findNearestDoor?.(110))
        || g.mode === "REFUGIO" || g.mode === "PASILLO" || g.mode === "INVERNADERO"
    );
    btnC?.classList.toggle("is-ready", Boolean(g.nearestStation || (isCombat && g.roomState?.cleared && g.findNearestDoor?.(110))));
    btnC?.classList.toggle("is-dim", !canInteract && isCombat);
    if (lblC) lblC.textContent = g.nearestStation ? "USAR" : (isCombat && g.roomState?.cleared && g.findNearestDoor?.(110) ? "SALIR" : "USAR");
    if (icoC && !icoC.innerHTML) icoC.innerHTML = ICONS.play || "";

    const autoOn = Boolean(g.save?.settings?.autoAim);
    btnAuto?.classList.toggle("is-on", autoOn);

    // Dedicated PASO button state (visible alongside combat & prologue dash; live cooldown fill)
    const btnD = document.getElementById("mob-btn-d");
    const cdD = document.getElementById("mob-d-cd");
    const canDash = isCombat
        || g.mode === "SQUAD_PROLOGUE"
        || (g.mode === "PROLOGUE" && (g.prologue?.stage === "descent" || g.prologue?.stage === "crush" || g.prologue?.weaponPicked));
    btnD?.classList.toggle("is-dim", !canDash);
    const dCd = Math.max(0, Number(g.globalDashCd) || 0);
    const dPct = canDash ? Math.max(0, Math.min(1, dCd / 1.55)) : 0;
    if (cdD) cdD.style.height = `${Math.round(dPct * 100)}%`;
    btnD?.classList.toggle("is-cooling", dCd > 0.05);
}

export function getMoveVector(g) {
    let x = g.joy.x, y = g.joy.y;
    if (g.keys["KeyW"] || g.keys["ArrowUp"]) y -= 1;
    if (g.keys["KeyS"] || g.keys["ArrowDown"]) y += 1;
    if (g.keys["KeyA"] || g.keys["ArrowLeft"]) x -= 1;
    if (g.keys["KeyD"] || g.keys["ArrowRight"]) x += 1;
    const len = Math.hypot(x, y);
    if (len > 1) { x /= len; y /= len; }
    return { x, y };
}
