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
import { SKILLS_REGISTRY } from "../data/catalog.js";
import { isEmoteWheelOpen, closeEmoteWheel } from "../ui/emotes-ui.js";
import { isM3RShopOpen } from "../ui/m3r-shop-ui.js";
import { registerDeuxClashClick } from "../gameplay/deux-boss.js";

export function initFixed16x9Viewport(g) {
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
        g.mouseView.x = (e.clientX - rect.left) / sc;
        g.mouseView.y = (e.clientY - rect.top) / sc;
        g.mouseView.active = true;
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
            if (g.mode === "COMBAT" || (g.mode === "PROLOGUE" && g.prologue?.stage === "descent" && !g.prologue?.unarmed)) g.isFiringPrimary = true;
            g.handleLeftAction();
        } else if (e.button === 2) {
            if ((g.mode === "COMBAT" || (g.mode === "PROLOGUE" && g.prologue?.stage === "descent")) && (e.buttons & 1)) g.isFiringPrimary = true;
            if (g.mode === "COMBAT") g.isHoldingSkill = true;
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
            g.isFiringPrimary = false;
            g.squadPrologue?.handlePointerUp?.();
        }
        if (e.button === 2 || (e.buttons & 2) === 0) {
            g.isHoldingSkill = false;
            g.handleRightRelease?.();
        }
    });
    window.addEventListener("blur", () => g.onFocusLost());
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
            if ((g.mode === "COMBAT" || canPrologueDash) && !g.ui.isBusy() && !g.debug?.isOpen() && !g.isPauseMenuOpen()) {
                e.preventDefault();
                g.tryGlobalDash?.();
                return;
            }
        }
        if (e.code === "Escape") {
            if (isEmoteWheelOpen()) {
                e.preventDefault(); closeEmoteWheel(); return;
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
            if (activeWorldModes.has(g.mode) && !g.isTransitioningRoom) {
                e.preventDefault(); g.openPauseMenu(); return;
            }
        }
        if (e.code === "KeyE" && !e.repeat && !e.ctrlKey && !e.metaKey) {
            if (g.ui.isBusy() || g.debug?.isOpen() || isEmoteWheelOpen() || g.isConfirmOpen() || isSlotsModalOpen() || isDifficultyModalOpen() || isM3RShopOpen() || g.isPauseMenuOpen() || g.isChangelogOpen() || !document.getElementById("settings-modal")?.classList.contains("hidden")) return;
            if (g.mode === "REFUGIO" || g.mode === "PASILLO" || g.mode === "INVERNADERO" || (g.mode === "PROLOGUE" && (g.prologue?.stage === "vault" || g.prologue?.stage === "empty_refugio")) || (g.mode === "COMBAT" && g.roomState?.cleared)) {
                if (g.nearestStation) {
                    e.preventDefault();
                    g.handleLeftAction();
                    return;
                }
            }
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
    document.getElementById("set-touch-mode").addEventListener("click", () => {
        const order = ["auto", "on", "off"];
        const cur = g.save.settings?.touchMode || "auto";
        g.save.settings.touchMode = order[(order.indexOf(cur) + 1) % order.length];
        persistSave(g.save);
        g.syncSettingsUI();
        g.applyTouchVisibility();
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
    // 1. INVISIBLE LEFT FLOATING MOVE PAD
    const moveZone = document.getElementById("touch-move-zone");
    const ghostPad = document.getElementById("ghost-pad");
    const ghostNub = document.getElementById("ghost-nub");
    const moveMaxR = 46;
    let movePtrId = null;
    let moveOriginX = 0, moveOriginY = 0;

    moveZone?.addEventListener("pointerdown", (e) => {
        if (movePtrId !== null) return;
        movePtrId = e.pointerId;
        g.joy.active = true;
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
        // Always move at 100% max speed (like PC WASD) as soon as thumb leaves small 6px deadzone!
        if (d > 6) {
            g.joy.x = dx / d;
            g.joy.y = dy / d;
        } else {
            g.joy.x = 0;
            g.joy.y = 0;
        }
        if (d > moveMaxR) { dx = (dx / d) * moveMaxR; dy = (dy / d) * moveMaxR; }
        if (ghostNub) ghostNub.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    });
    const releaseMove = (e) => {
        if (e.pointerId !== movePtrId) return;
        movePtrId = null;
        g.joy.active = false;
        g.joy.x = 0; g.joy.y = 0;
        ghostPad?.classList.remove("active");
        if (ghostNub) ghostNub.style.transform = "translate(-50%, -50%)";
    };
    moveZone?.addEventListener("pointerup", releaseMove);
    moveZone?.addEventListener("pointercancel", releaseMove);

    // 2. RIGHT AIM & FIRE TWIN-STICK PAD (Deadzone + 1-Tap Interact + 2-Tap Skill!)
    const aimZone = document.getElementById("aim-pad-zone");
    const aimRing = document.getElementById("aim-pad-ring");
    const aimNub = document.getElementById("aim-pad-nub");
    const aimMaxR = 44;
    const aimDeadzone = 15;
    let aimPtrId = null;
    let aimDownAt = 0;
    let aimMovedOut = false;
    let lastAimTapAt = 0;

    const updateAim = (clientX, clientY) => {
        if (!aimZone) return;
        const rect = aimZone.getBoundingClientRect();
        const sc = window.__vpScale || 1;
        let dx = (clientX - (rect.left + rect.width / 2)) / sc;
        let dy = (clientY - (rect.top + rect.height / 2)) / sc;
        const d = Math.hypot(dx, dy);
        const clampedDx = d > aimMaxR ? (dx / d) * aimMaxR : dx;
        const clampedDy = d > aimMaxR ? (dy / d) * aimMaxR : dy;
        if (aimNub) aimNub.style.transform = `translate(calc(-50% + ${clampedDx}px), calc(-50% + ${clampedDy}px))`;

        if (d > aimDeadzone) {
            aimMovedOut = true;
            g.aimStick.active = true;
            g.aimStick.x = dx / d;
            g.aimStick.y = dy / d;
            g.aimStick.angle = Math.atan2(dy, dx) + Math.PI / 2;
            if ((g.mode === "COMBAT" || (g.mode === "PROLOGUE" && g.prologue?.stage === "descent")) && !g.ui.isBusy()) {
                g.isFiringPrimary = true;
                aimRing?.classList.add("firing");
            } else if (g.mode === "SQUAD_PROLOGUE" && !g.ui.isBusy()) {
                g.isFiringPrimary = true;
                aimRing?.classList.add("firing");
            }
        } else {
            // Inside deadzone: do NOT aim or fire!
            g.aimStick.active = false;
            g.aimStick.x = 0;
            g.aimStick.y = 0;
            g.isFiringPrimary = false;
            aimRing?.classList.remove("firing");
        }
    };

    aimZone?.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        g.audio.unlock();
        if (aimPtrId !== null) return;
        aimPtrId = e.pointerId;
        aimZone.setPointerCapture?.(aimPtrId);
        const now = performance.now();
        aimDownAt = now;
        aimMovedOut = false;

        // Double-tap on Aim Joystick -> Fire Equipped Skill immediately!
        if (now - lastAimTapAt <= 320) {
            lastAimTapAt = 0;
            aimMovedOut = true; // Prevent single-tap interact on release
            if (g.mode === "COMBAT" && !g.ui.isBusy()) {
                g.handleRightAction();
            }
        }
        updateAim(e.clientX, e.clientY);
    });
    aimZone?.addEventListener("pointermove", (e) => {
        if (e.pointerId !== aimPtrId) return;
        updateAim(e.clientX, e.clientY);
    });
    const releaseAim = (e) => {
        if (e.pointerId !== aimPtrId) return;
        aimPtrId = null;
        const wasQuickTap = !aimMovedOut && (performance.now() - aimDownAt) < 280;
        g.aimStick.active = false;
        g.aimStick.x = 0; g.aimStick.y = 0;
        g.isFiringPrimary = false;
        aimRing?.classList.remove("firing");
        if (aimNub) aimNub.style.transform = "translate(-50%, -50%)";

        // Single-tap on Aim Joystick -> Interact (or advance VN)!
        if (wasQuickTap) {
            lastAimTapAt = performance.now();
            if (g.ui.isBusy()) {
                g.ui.advanceVN();
            } else if (g.mode !== "COMBAT" || (g.roomState?.cleared && (g.nearestStation || g.findNearestDoor(105)))) {
                g.handleLeftAction();
            }
        }
    };
    aimZone?.addEventListener("pointerup", releaseAim);
    aimZone?.addEventListener("pointercancel", releaseAim);

    // 3. SINGLE CONTEXTUAL BUTTON: SKILL (Combat · supports hold-to-charge Greatsword!) OR INTERACT
    const mobActBtn = document.getElementById("mob-btn-action");
    mobActBtn?.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        g.audio.unlock();
        if (g.ui.isBusy()) { g.ui.advanceVN(); return; }
        if (g.mode === "SQUAD_PROLOGUE") {
            g.squadDashPressed = true;
            return;
        }
        if (g.mode === "COMBAT" || (g.mode === "PROLOGUE" && (g.prologue?.stage === "descent" || g.prologue?.stage === "crush"))) {
            if (g.roomState.cleared && g.nearestStation && g.mode === "COMBAT") g.handleLeftAction();
            else {
                g.isHoldingSkill = true;
                g.handleRightAction();
            }
        } else {
            g.handleLeftAction();
        }
    });
    const releaseMobSkill = () => {
        if (!g.isHoldingSkill) return;
        g.isHoldingSkill = false;
        g.handleRightRelease?.();
    };
    mobActBtn?.addEventListener("pointerup", releaseMobSkill);
    mobActBtn?.addEventListener("pointercancel", releaseMobSkill);
}

export function syncMobileButtons(g) {
    const isCombat = g.mode === "COMBAT";
    const sk = g.getEquippedSkill();
    const skCfg = sk ? SKILLS_REGISTRY[sk] : null;
    const actBtn = document.getElementById("mob-btn-action");
    const actLbl = document.getElementById("mob-action-lbl");
    const actIco = document.getElementById("mob-action-ico");
    const aimZone = document.getElementById("aim-pad-zone");
    if (aimZone) aimZone.classList.toggle("hidden", g.mode === "TITLE" || g.mode === "RESULT");
    if (g.mode === "SQUAD_PROLOGUE") {
        actBtn?.classList.remove("hidden");
        if (actLbl) actLbl.textContent = "IMPULSO";
        if (actIco) actIco.innerHTML = ICONS.shield || ICONS.play || "";
    } else if (g.mode === "PROLOGUE" && (g.prologue?.stage === "descent" || g.prologue?.stage === "crush")) {
        actBtn?.classList.remove("hidden");
        if (actLbl) actLbl.textContent = "DASH";
        if (actIco) actIco.innerHTML = ICONS.dash || ICONS.shield || "";
    } else if (isCombat) {
        if (g.roomState?.cleared && g.nearestStation) {
            actBtn?.classList.remove("hidden");
            if (actLbl) actLbl.textContent = "INTERACTUAR";
            if (actIco) actIco.innerHTML = ICONS.play || "";
        } else if (skCfg) {
            actBtn?.classList.remove("hidden");
            if (actLbl) actLbl.textContent = skCfg.shortName;
            if (actIco) actIco.innerHTML = ICONS[skCfg.icon] || "";
        } else {
            actBtn?.classList.add("hidden");
        }
    } else {
        actBtn?.classList.remove("hidden");
        if (actLbl) actLbl.textContent = "INTERACTUAR";
        if (actIco) actIco.innerHTML = ICONS.play || "";
    }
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
