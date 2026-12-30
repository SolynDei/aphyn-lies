// Menus, Splash Intro, Easter Eggs, Modals, Scene Transitions & Victory/Death Screens

import { persistSave, hasExistingSave, hasCompletedPrologueGlobally, getActiveSlot, getSlotLabel } from "../core/save.js";
import { getDifficultySpec } from "../data/difficulty.js";
import { getScaleModeLabel } from "../core/auto-aim.js";
import { openDifficultyModal, closeDifficultyModal, closeSlotsModal, updateMenuSlotBadge } from "./slots-and-difficulty.js";
import { closeM3RShop } from "./m3r-shop-ui.js";
import { createBaseRunStats } from "../data/catalog.js";
import { unlockNewAchievements } from "../data/achievements.js";
import { getNormalEndingResetDialogue, getEndingADialogue, getEndingBDialogue } from "../dialogue/endings.js";
import { pickEmergencyRecallLine } from "../dialogue/reactions/deaths.js";
import { decryptText } from "./reactbits.js";
import { iconHtml } from "./icons.js";
import { closeUpgradesMatrix } from "./upgrades-menu.js";
import { closeBuildCodex } from "./build-codex.js";
import { runBootLoaderAndIntroVN } from "./boot-sequence.js";
import { isNativeApp, getNativeApi, APP_VERSION } from "../core/native-bridge.js";
import { ENABLE_SQUAD_PROLOGUE } from "../gameplay/squad-prologue/config.js";

// Stage 0: Boot Asset Preloader -> "???" Startup VN (Beta Disclaimer + HW Accel Check + Fullscreen) -> Lampyris Intro
export function bootStartupSequence(g) {
    runBootLoaderAndIntroVN(g, () => playLampyrisIntro(g));
}

export function maybeShowFullscreenPrompt(g) {
    if (isNativeApp() || g.fullscreenPromptShown || document.fullscreenElement) return;
    g.fullscreenPromptShown = true;
    const m = document.getElementById("fullscreen-modal");
    if (!m) { playLampyrisIntro(g); return; }
    if (g.isTouch) {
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

export function closeFullscreenPrompt() {
    const m = document.getElementById("fullscreen-modal");
    if (!m) return;
    m.classList.add("hidden");
    m.setAttribute("aria-hidden", "true");
}

export function isFullscreenPromptOpen() {
    const m = document.getElementById("fullscreen-modal");
    return Boolean(m && !m.classList.contains("hidden"));
}

export function runSceneTransition(midAction) {
    const cur = document.getElementById("scene-transition");
    if (!cur) { midAction?.(); return; }
    cur.classList.add("active");
    setTimeout(() => {
        try {
            midAction?.();
        } finally {
            setTimeout(() => cur.classList.remove("active"), 140);
        }
    }, 420);
}

// Full-Screen Black Stage Title Card for 3 Zonas -> 5 Niveles (1-1..3-5) & Jefes de Zona!
const FLOOR_NAMES = {
    1: "ZONA 1 // EL TABLERO",
    2: "ZONA 2 // EL GRAN TEATRO",
    3: "ZONA 3 // LA REALIDAD"
};
const ROOM_NAMES = {
    1: [
        "NIVEL 1 · APERTURA DE PEONES",
        "NIVEL 2 · GALERÍA DE MÁRMOL",
        "NIVEL 3 · SALÓN DE COLUMNAS",
        "NIVEL 4 · GAMBITO DEL BÚNKER",
        "NIVEL 5 · ANTESALA DEL JAQUE"
    ],
    2: [
        "NIVEL 1 · ESLABONES DEL ABISMO",
        "NIVEL 2 · CORREDOR DE SOMBRAS",
        "NIVEL 3 · DEPÓSITO DE ECOS",
        "NIVEL 4 · CÁMARA DE HIERRO",
        "NIVEL 5 · TELÓN DEL ESTRENO"
    ],
    3: [
        "NIVEL 1 · MEMORIA FRAGMENTADA",
        "NIVEL 2 · ARCHIVO CORRUPTO",
        "NIVEL 3 · CATEDRAL DE ANTENA",
        "NIVEL 4 · PÉTALOS EN SILENCIO",
        "NIVEL 5 · ÚLTIMO LATIDO"
    ]
};
const REWARD_SUBTITLES = {
    boon: "DESCANSO // MEJORA DE CALIBRACIÓN",
    shop: "DESCANSO // TIENDA DE UNIDAD-M3R",
    flower: "DESCANSO // FLORERO DE CRISTAL",
    gold: "DESCANSO // COFRE DEL BÚNKER"
};

export function getRoomCardInfo(floor, room, isBoss = false, isMinigame = false) {
    const kicker = FLOOR_NAMES[floor] || `ZONA ${floor} // BÚNKER`;
    if (isBoss) {
        const bossNames = { 1: "EL PEÓN DEL TABLERO", 2: "LA PRINCESA MALVADA", 3: "TRONO DE APHYN" };
        return {
            kicker,
            code: `ZONA ${floor} · JEFE`,
            name: bossNames[floor] || `JEFE DE ZONA ${floor}`,
            variant: "is-boss"
        };
    }
    if (isMinigame) {
        return {
            kicker,
            code: `${floor}-${room}`,
            name: "BRECHA DE VUELO // MINIJUEGO",
            variant: ""
        };
    }
    const list = ROOM_NAMES[floor] || ROOM_NAMES[1];
    return {
        kicker,
        code: `ZONA ${floor} · ${floor}-${room}`,
        name: list[Math.max(0, Math.min(list.length - 1, room - 1))] || `NIVEL ${room}`,
        variant: ""
    };
}

export function getPasilloCardInfo(door) {
    const nextCode = door.isBoss ? `JEFE ${door.nextFloor}` : `${door.nextFloor}-${door.nextRoom}`;
    const kicker = door.isBoss ? `ANTESALA // PISO ${door.nextFloor}` : "PASILLO INTERMEDIO";
    const sub = door.isBoss
        ? (door.reward === "shop" ? "ANTESALA DEL JEFE // TIENDA DE UNIDAD-M3R" : "ANTESALA DEL JEFE // BENDICIÓN DE SAPHYNIEL")
        : (REWARD_SUBTITLES[door.reward] || "ZONA DE DESCANSO");
    return {
        kicker,
        code: `PASILLO → ${nextCode}`,
        name: sub,
        variant: "is-pasillo"
    };
}

export function runStageTransition(g, cardInfo, midAction) {
    if (g.isTransitioningRoom) return;
    g.isTransitioningRoom = true;
    g.isFiringPrimary = false;

    const card = document.getElementById("stage-card");
    const kickerEl = document.getElementById("stage-card-kicker");
    const codeEl = document.getElementById("stage-card-code");
    const nameEl = document.getElementById("stage-card-name");
    if (!card) {
        try { midAction?.(); } finally { g.isTransitioningRoom = false; }
        return;
    }

    g.audio.playSfx("tvglitch");
    card.classList.remove("hidden", "active", "is-boss", "is-pasillo");
    if (cardInfo?.variant) card.classList.add(cardInfo.variant);
    if (kickerEl) kickerEl.textContent = cardInfo?.kicker || "BÚNKER";
    if (codeEl) codeEl.textContent = cardInfo?.code || "1-1";
    if (nameEl) nameEl.textContent = cardInfo?.name || "";
    card.setAttribute("aria-hidden", "false");

    requestAnimationFrame(() => card.classList.add("active"));

    setTimeout(() => {
        try {
            midAction?.();
        } finally {
            g.audio.playSfx("stage_card");
            if (codeEl) decryptText(codeEl, cardInfo?.code || "1-1", 260);
            if (nameEl) decryptText(nameEl, cardInfo?.name || "", 320);
        }
        setTimeout(() => {
            card.classList.remove("active");
            g.isTransitioningRoom = false;
            setTimeout(() => {
                card.classList.add("hidden");
                card.setAttribute("aria-hidden", "true");
            }, 280);
        }, 980);
    }, 220);
}

// Crisp Zoom + TV Glitch transition for Hub <-> Greenhouse switches
export function runRoomGlitchTransition(g, midAction) {
    if (g.isTransitioningRoom) return;
    g.isTransitioningRoom = true;
    g.isFiringPrimary = false;
    const fx = document.getElementById("room-glitch-fx");
    g.audio.playSfx("tvglitch");
    g.r2d.addChroma(6);

    g.canvas.classList.remove("room-zoom-in");
    g.canvas.classList.add("room-zoom-out");
    if (fx) {
        fx.classList.remove("active");
        void fx.offsetWidth;
        fx.classList.add("active");
    }

    setTimeout(() => {
        try {
            midAction?.();
        } finally {
            g.r2d.addChroma(5);
            g.canvas.classList.remove("room-zoom-out");
            g.canvas.classList.add("room-zoom-in");
            void g.canvas.offsetWidth;
            requestAnimationFrame(() => {
                g.canvas.classList.remove("room-zoom-in");
            });
            setTimeout(() => {
                fx?.classList.remove("active");
                g.isTransitioningRoom = false;
            }, 260);
        }
    }, 220);
}

export function playLampyrisIntro(g) {
    const splash = document.getElementById("splash-intro");
    const pressScreen = document.getElementById("press-start-screen");
    const loadFill = document.getElementById("press-load-fill");
    const pressCta = document.getElementById("press-cta-txt");
    if (!splash) { showMainMenu(g); return; }
    splash.classList.remove("hidden", "fade-out");

    let splashDone = false;
    const goToPressScreen = () => {
        if (splashDone) return;
        splashDone = true;
        splash.classList.add("fade-out");
        pressScreen.classList.remove("hidden");
        g.audio.playBgm("menu", { intense: false });
        requestAnimationFrame(() => {
            pressScreen.classList.add("visible");
            decryptText(document.getElementById("press-title-txt"), "APHYN LIES", 460);
            setTimeout(() => { if (loadFill) loadFill.style.width = "100%"; }, 80);
            setTimeout(() => { if (pressCta) pressCta.classList.add("ready"); }, 480);
        });
        setTimeout(() => splash.classList.add("hidden"), 560);
    };

    const timer = setTimeout(goToPressScreen, 1650);
    splash.addEventListener("pointerdown", () => {
        clearTimeout(timer);
        g.audio.unlock();
        goToPressScreen();
    }, { once: true });

    let enteredMenu = false;
    pressScreen.addEventListener("pointerdown", () => {
        if (enteredMenu) return;
        enteredMenu = true;
        g.audio.unlock();
        g.audio.playBgm("menu", { intense: false });
        g.audio.playSfx("thunder");

        const flash = document.getElementById("lightning-flash");
        if (flash) {
            flash.classList.remove("strike");
            void flash.offsetWidth;
            flash.classList.add("strike");
        }

        setTimeout(() => {
            g.audio.setMenuIntensity(true, 0.28);
            pressScreen.classList.add("fade-out");
            showMainMenu(g, true);
            setTimeout(() => pressScreen.classList.add("hidden"), 320);
        }, 75);
    });
}

export function showMainMenu(g, withThunderShake = false) {
    const menu = document.getElementById("title-screen");
    refreshMenuButtons(g);
    menu.classList.remove("hidden", "thunder-hit", "saphy-grab", "saphy-poke");
    requestAnimationFrame(() => {
        menu.classList.add("visible");
        if (withThunderShake) menu.classList.add("thunder-hit");
    });
}

// Easter Egg: clicking Saphyniel repeatedly on the Main Menu makes her grab/tilt the menus!
export function initSaphyMenuEasterEgg(g) {
    const hit = document.getElementById("saphy-menu-hitbox");
    const menu = document.getElementById("title-screen");
    if (!hit || !menu) return;
    let pokes = 0;
    let resetT = null;

    hit.addEventListener("click", (e) => {
        e.stopPropagation();
        g.audio.unlock();
        if (menu.classList.contains("saphy-grab")) {
            menu.classList.remove("saphy-poke");
            void menu.offsetWidth;
            menu.classList.add("saphy-poke");
            g.audio.playSfx("laugh");
            return;
        }
        pokes += 1;
        clearTimeout(resetT);
        resetT = setTimeout(() => { pokes = 0; }, 7000);

        menu.classList.remove("saphy-poke");
        void menu.offsetWidth;
        menu.classList.add("saphy-poke");
        g.audio.beep(280 + pokes * 70, 0.05, "sawtooth", 0.04);

        if (pokes >= 6) {
            pokes = 0;
            g.audio.playSfx("boom");
            setTimeout(() => g.audio.playSfx("laugh"), 90);
            const fx = document.getElementById("room-glitch-fx");
            if (fx) {
                fx.classList.remove("active");
                void fx.offsetWidth;
                fx.classList.add("active");
                setTimeout(() => fx.classList.remove("active"), 480);
            }
            menu.classList.add("saphy-grab");
            g.audio.setMusicStems({ a: 0.65, b: 1.0, c: 0.95, tempoMult: 1.08, rampSec: 0.35 });
            g.save.stats.saphyCameraEgg = true;
            persistSave(g.save);
        }
    });
}

// Easter Egg: 7 clicks on "APHYN LIES" rearranges letters into "SAPHYNIEL"
export function initTitleEasterEgg(g) {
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
        g.audio.unlock();
        if (animating) return;
        clicks += 1;
        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => { clicks = 0; }, 8000);

        btn.classList.remove("glitch-hit");
        void btn.offsetWidth;
        btn.classList.add("glitch-hit");
        g.audio.beep(260 + clicks * 55, 0.055, "square", 0.04);

        if (clicks >= 7) {
            clicks = 0;
            animating = true;
            g.save.titleSecretFound = true;
            persistSave(g.save);
            btn.classList.add("revealed");
            animateReorder(altOrder, true);
            [440, 415, 349, 293].forEach((f, k) => setTimeout(() => g.audio.beep(f, 0.22, "triangle", 0.06), k * 90));
            setTimeout(() => {
                btn.classList.remove("revealed");
                animateReorder([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], false);
                setTimeout(() => { animating = false; }, 650);
            }, 2600);
        }
    });
}

export function refreshMenuButtons(g) {
    const hasSave = hasExistingSave(g.save);
    const inVaultOnly = Boolean(g.save.squadPrologueDone && !g.save.prologueDone && !g.save.metIntro);
    const midRun = Boolean(g.save.activeRun);
    const inDungeon = midRun && g.save.lastSafeZone?.type === "dungeon_level" && g.save.lastSafeZone.door;
    const inPasillo = midRun && g.save.lastSafeZone?.type === "pasillo" && g.save.lastSafeZone.door;

    document.getElementById("btn-menu-continue").classList.toggle("hidden", !hasSave);
    document.getElementById("btn-menu-refugio").classList.toggle("hidden", !hasSave || inVaultOnly);
    document.getElementById("btn-menu-new").classList.toggle("hidden", !hasSave);
    document.getElementById("btn-menu-start").classList.toggle("hidden", hasSave);

    if (hasSave) {
        const d = g.save.lastSafeZone?.door;
        document.getElementById("menu-continue-meta").textContent = inVaultOnly
            ? "ALMACÉN 00-B"
            : (inDungeon
                ? (d.isBoss ? `ZONA ${d.zone} · JEFE` : `ZONA ${d.zone} · NIVEL ${d.level}`)
                : (inPasillo ? `ZONA ${d.nextFloor} · DESCANSO` : "REFUGIO LUNAR"));
        document.getElementById("menu-refugio-meta").textContent = midRun ? "ABANDONAR INCURSIÓN" : "BASE SEGURA";
    }
    updateMenuSlotBadge(g);
}

export function openConfirmModal(g, { kicker = "CONFIRMACIÓN", title = "¿CONTINUAR?", desc = "", okLabel = "ACEPTAR", cancelLabel = "CANCELAR", danger = false, onConfirm = null, onCancel = null }) {
    document.getElementById("confirm-kicker").textContent = kicker;
    decryptText(document.getElementById("confirm-title"), title, 220);
    document.getElementById("confirm-desc").textContent = desc;
    const okBtn = document.getElementById("confirm-ok-btn");
    const cancelBtn = document.getElementById("confirm-cancel-btn");
    okBtn.textContent = okLabel;
    okBtn.className = `confirm-btn ok ${danger ? "danger" : ""}`;
    if (cancelBtn) cancelBtn.textContent = cancelLabel;
    g.confirmAction = onConfirm;
    g.confirmCancelAction = onCancel;
    const m = document.getElementById("confirm-modal");
    m.classList.remove("hidden");
    m.setAttribute("aria-hidden", "false");
    g.audio.beep(520, 0.045, "triangle", 0.03);
}

export function closeConfirmModal(g) {
    const m = document.getElementById("confirm-modal");
    m.classList.add("hidden");
    m.setAttribute("aria-hidden", "true");
    g.confirmAction = null;
    g.confirmCancelAction = null;
}

export function isConfirmOpen() {
    const m = document.getElementById("confirm-modal");
    return Boolean(m && !m.classList.contains("hidden"));
}

export function syncSettingsUI(g) {
    const volPct = Math.round((g.save.settings?.volume ?? 0.55) * 100);
    document.getElementById("set-vol-range").value = String(volPct);
    document.getElementById("set-vol-label").textContent = `${volPct}%`;
    const mPct = Math.round((g.save.settings?.musicVolume ?? 0.78) * 100);
    const mR = document.getElementById("set-music-vol-range"), mL = document.getElementById("set-music-vol-label");
    if (mR) mR.value = String(mPct);
    if (mL) mL.textContent = `${mPct}%`;
    const sPct = Math.round((g.save.settings?.sfxVolume ?? 0.88) * 100);
    const sR = document.getElementById("set-sfx-vol-range"), sL = document.getElementById("set-sfx-vol-label");
    if (sR) sR.value = String(sPct);
    if (sL) sL.textContent = `${sPct}%`;
    const vPct = Math.round((g.save.settings?.voiceVolume ?? 0.90) * 100);
    const vR = document.getElementById("set-voice-vol-range"), vL = document.getElementById("set-voice-vol-label");
    if (vR) vR.value = String(vPct);
    if (vL) vL.textContent = `${vPct}%`;
    document.getElementById("set-audio-toggle").textContent = g.audio.enabled ? "ACTIVO" : "SILENCIADO";
    const bgmBtn = document.getElementById("set-bgm-toggle");
    if (bgmBtn) bgmBtn.textContent = (g.save.settings?.uniqueBgm === true) ? "MP3 ÚNICO" : "ORQUESTAL";
    const tm = g.save.settings?.touchMode || "auto";
    document.getElementById("set-touch-mode").textContent = tm === "on" ? "SIEMPRE" : (tm === "off" ? "OCULTO" : "AUTO");
    const tsPct = Math.round((g.save.settings?.touchScale ?? 1) * 100);
    const tsR = document.getElementById("set-touch-scale-range"), tsL = document.getElementById("set-touch-scale-label");
    if (tsR) tsR.value = String(tsPct);
    if (tsL) tsL.textContent = `${tsPct}%`;
    const toPct = Math.round((g.save.settings?.touchOpacity ?? 1) * 100);
    const toR = document.getElementById("set-touch-opacity-range"), toL = document.getElementById("set-touch-opacity-label");
    if (toR) toR.value = String(toPct);
    if (toL) toL.textContent = `${toPct}%`;
    const hapBtn = document.getElementById("set-haptics-toggle");
    if (hapBtn) hapBtn.textContent = g.save.settings?.haptics !== false ? "ACTIVO" : "APAGADO";
    const dtBtn = document.getElementById("set-dpad-doubletap-toggle");
    if (dtBtn) dtBtn.textContent = g.save.settings?.doubleTapDpadDash ? "ACTIVO" : "APAGADO";
    g.applyTouchComfort?.();
    const autoBtn = document.getElementById("set-autoaim-toggle");
    if (autoBtn) autoBtn.textContent = g.save.settings?.autoAim ? "ON" : "OFF";
    const scaleBtn = document.getElementById("set-scale-mode");
    if (scaleBtn) scaleBtn.textContent = getScaleModeLabel(g.save.settings?.scaleMode || "expand");
    const crtBtn = document.getElementById("set-crt-toggle");
    if (crtBtn) crtBtn.textContent = (g.save.settings?.crtEnabled !== false) ? "ACTIVO" : "APAGADO";
    const vnBtn = document.getElementById("set-vn-classic-toggle");
    if (vnBtn) vnBtn.textContent = g.save.settings?.classicVnBox ? "ON" : "OFF";
    const diffSpec = getDifficultySpec(g.save?.difficulty);
    const diffBtn = document.getElementById("set-difficulty-btn");
    const diffDesc = document.getElementById("set-difficulty-desc");
    if (diffBtn) {
        diffBtn.textContent = diffSpec.label;
        diffBtn.dataset.diff = diffSpec.id;
    }
    if (diffDesc) {
        diffDesc.textContent = `${diffSpec.label} — ${diffSpec.subtitle} · ${getSlotLabel(getActiveSlot())}`;
    }
    const nativeApi = getNativeApi();
    const betaRow = document.getElementById("set-beta-row");
    const betaBtn = document.getElementById("set-beta-toggle");
    if (betaRow) betaRow.classList.toggle("hidden", !nativeApi);
    if (betaBtn && nativeApi) {
        betaBtn.textContent = nativeApi.isBetaMode?.() ? "ACTIVO (LOCAL)" : "INACTIVO";
    }
    const updRow = document.getElementById("set-update-row");
    const updVer = document.getElementById("set-update-ver");
    if (updRow) updRow.classList.toggle("hidden", !nativeApi);
    if (updVer) updVer.textContent = `Versión actual: v${nativeApi?.version || APP_VERSION}`;
    document.getElementById("set-return-menu-row").classList.toggle("hidden", g.mode === "TITLE");
}

export function openSettingsModal(g) {
    syncSettingsUI(g);
    const m = document.getElementById("settings-modal");
    m.classList.remove("hidden");
    m.setAttribute("aria-hidden", "false");
}

export function closeSettingsModal() {
    const m = document.getElementById("settings-modal");
    m.classList.add("hidden");
    m.setAttribute("aria-hidden", "true");
}

export function returnToMainMenu(g) {
    if (g.run) g.saveRunCheckpoint();
    closeSettingsModal();
    closeConfirmModal(g);
    closeDifficultyModal(g, false);
    closeSlotsModal(g);
    closeM3RShop(g);
    closeUpgradesMatrix();
    closeBuildCodex(g);
    g.closePauseMenu?.();
    g.closeChangelogModal?.();
    g.stopSquadPrologue?.();
    g.ui.closeVN(true);
    g.ui.closePanel();
    g.events?.emit("boss:presentationReset");
    runSceneTransition(() => {
        g.mode = "TITLE";
        g.audio.playBgm("menu", { intense: true });
        document.getElementById("hud-layer").classList.add("hidden");
        document.getElementById("result-screen").classList.add("hidden");
        document.getElementById("mobile-controls").classList.add("hidden");
        g.syncCrtVisibility();
        showMainMenu(g, false);
    });
}

export function startFromMenu(g, forceRefugio = false, opts = {}) {
    g.audio.unlock();
    g.audio.playSfx("seal");

    const needsPrologue = !g.save.metIntro && !g.save.prologueDone;
    const launch = (playPrologue) => {
        const menu = document.getElementById("title-screen");
        // Direct CRT Video-Loss handoff into Squad Prologue so piano 00:00 hits with ZERO delay!
        if (playPrologue && ENABLE_SQUAD_PROLOGUE && !g.save.squadPrologueDone && typeof g.startSquadPrologue === "function") {
            menu.classList.remove("visible");
            menu.classList.add("hidden");
            g.startSquadPrologue("opening_crt");
            return;
        }
        runSceneTransition(() => {
            menu.classList.remove("visible");
            menu.classList.add("hidden");
            document.getElementById("hud-layer").classList.remove("hidden");

            const canResumeDungeon = !forceRefugio && !playPrologue
                && g.save.activeRun?.run
                && g.save.lastSafeZone?.type === "dungeon_level"
                && g.save.lastSafeZone.door;
            const canResumePasillo = !forceRefugio && !playPrologue
                && g.save.activeRun?.run
                && g.save.lastSafeZone?.type === "pasillo"
                && g.save.lastSafeZone.door;

            if (playPrologue) {
                if (ENABLE_SQUAD_PROLOGUE && !g.save.squadPrologueDone && typeof g.startSquadPrologue === "function") {
                    g.startSquadPrologue("opening_crt");
                } else {
                    g.startPrologue();
                }
            } else if (canResumeDungeon) {
                const d = g.save.lastSafeZone.door;
                g.run = createBaseRunStats(g.save, { preserve: structuredClone(g.save.activeRun.run) });
                g.ship.offCd = g.save.activeRun.offCd || 0;
                g.ship.defCd = g.save.activeRun.defCd || 0;
                g.loadRoom(d.zone || 1, d.level || 1, Boolean(d.isBoss));
            } else if (canResumePasillo) {
                g.run = createBaseRunStats(g.save, { preserve: structuredClone(g.save.activeRun.run) });
                g.ship.offCd = g.save.activeRun.offCd || 0;
                g.ship.defCd = g.save.activeRun.defCd || 0;
                g.enterPasillo(g.save.lastSafeZone.door, Boolean(g.save.lastSafeZone.claimed));
            } else {
                g.enterRefugio(true);
            }
            g.applyTouchVisibility();
            g.syncCrtVisibility();
        });
    };

    // Reaching Almacén 00-B is a saved checkpoint:
    //  - CONTINUAR goes straight to 00-B (skipping Escuadrón 04:17)
    //  - NUEVA PARTIDA resets save and ALWAYS plays Escuadrón 04:17 when choosing "JUGAR PRÓLOGO"
    if (needsPrologue && !forceRefugio && g.save.squadPrologueDone) {
        launch(true);
        return;
    }

    // Difficulty selector ALWAYS appears BEFORE the prologue question (and before starting prologue when never cleared!)
    if (needsPrologue && !opts?.skipDifficultyPrompt) {
        openDifficultyModal(g, {
            initial: g.save?.difficulty || "normal",
            slotLabel: getSlotLabel(getActiveSlot()),
            kicker: `${getSlotLabel(getActiveSlot())} // NUEVA PARTIDA`,
            title: "ELIGE TU DIFICULTAD",
            desc: hasCompletedPrologueGlobally()
                ? "Elige tu dificultad antes de decidir si revivir el prólogo o saltar al Refugio."
                : "Elige tu dificultad antes de iniciar la secuencia de prólogo.",
            onConfirm: (pickedDiff) => {
                g.save.difficulty = pickedDiff;
                persistSave(g.save);
                updateMenuSlotBadge(g);
                syncSettingsUI(g);
                startFromMenu(g, forceRefugio, { skipDifficultyPrompt: true });
            }
        });
        return;
    }

    // Swap buttons so JUGAR PRÓLOGO is the primary action!
    if (needsPrologue && hasCompletedPrologueGlobally()) {
        openConfirmModal(g, {
            kicker: "PRÓLOGO COMPLETADO ANTERIORMENTE",
            title: "¿VOLVER A VIVIR EL PRÓLOGO?",
            desc: "Ya superaste la Bóveda de Chasis antes. Puedes jugar el prólogo cinematográfico completo o saltar directo al Refugio.",
            okLabel: "JUGAR PRÓLOGO",
            cancelLabel: "SALTAR AL REFUGIO",
            danger: false,
            onConfirm: () => {
                g.save.squadPrologueDone = false;
                persistSave(g.save);
                launch(true);
            },
            onCancel: () => {
                g.save.squadPrologueDone = true;
                g.save.prologueDone = true;
                persistSave(g.save);
                launch(false);
            }
        });
        return;
    }

    launch(needsPrologue);
}

// Unified Single-Scene Death & Emergency Teleport Sequence:
// Fatal Hit -> Everything Turns Pitch Black (Ship Isolated) -> Animated Teleport Circle Below
// -> Saphyniel Speaks Simultaneously -> Extended Teleport Beam Dematerializes Ship -> Transition to Refugio!
export function triggerDeath(g, killerName) {
    if (g.mode === "DYING" || g.mode === "RESULT") return;
    g.mode = "DYING";
    g.isFiringPrimary = false;
    g.events?.emit("boss:presentationReset");
    g.ship.dead = true;
    g.ship.vx = 0; g.ship.vy = 0; g.ship.dashVx = 0; g.ship.dashVy = 0;

    // Heavy Impact + Hit-Stop + Subtle Shockwave (no chaotic screen-covering debris!)
    g.hitStop = 0.085;
    g.r2d.addShake(16);
    g.r2d.addChroma(10);
    g.r2d.addFlash(0.48, "255, 240, 238");
    g.r2d.spawnRing(g.ship.x, g.ship.y, "#ffffff", 135);
    g.r2d.spawnRing(g.ship.x, g.ship.y, "#ff384c", 92);
    g.r2d.spawnParticles(g.ship.x, g.ship.y, "#9ce6f2", 18, 170);

    g.audio.playSfx("death_explode");
    g.audio.setMusicStems({ a: 0.14, b: 0.0001, c: 0.0001, tempoMult: 0.72, rampSec: 0.7 });

    const lostGold = g.run?.gold || 0;
    const sectorCode = g.roomState.isBossRoom ? `${g.roomState.floor}-JEFE` : `${g.roomState.floor}-${g.roomState.room}`;
    g.deathSeq = {
        t: 0,
        x: g.ship.x,
        y: g.ship.y,
        killerName: killerName || "Búnker",
        sectorCode,
        lostGold,
        darkness: 0,
        circlePhase: 0,
        circleFade: 1,
        beamPhase: 0,
        shipLift: 0,
        shipAlpha: 1,
        shipStretchY: 1,
        shipGone: false,
        teleportStarted: false,
        teleportDone: false,
        dialogueStarted: false,
        dialogueDone: false,
        finishDelay: 0,
        transitioning: false
    };

    if (!g.save.stats) g.save.stats = {};
    g.save.stats.totalDeaths = (g.save.stats.totalDeaths || 0) + 1;
    g.save.lastDeath = { floor: g.roomState.floor, room: g.roomState.room, killer: killerName || "Búnker" };
    g.events.emit("onPlayerDeath", { floor: g.roomState.floor, room: g.roomState.room, killer: killerName || "Búnker" });
    g.clearActiveRun();
    document.getElementById("hud-layer")?.classList.add("hud-combat-minimal");
    if (g.minimapWrap) g.minimapWrap.classList.add("hidden");
    if (g.scannerLayer) g.scannerLayer.classList.add("hidden");
}

let deathCinemaCleanup = null;

function beginDeathTransitionToRefugio(g, ds) {
    if (!ds || ds.transitioning) return;
    ds.transitioning = true;

    const overlay = document.getElementById("death-cinema-overlay");
    if (deathCinemaCleanup) {
        deathCinemaCleanup();
        deathCinemaCleanup = null;
    }

    runSceneTransition(() => {
        if (overlay) {
            overlay.classList.remove("show", "speaking");
            overlay.classList.add("hidden");
            overlay.setAttribute("aria-hidden", "true");
        }
        g.deathSeq = null;
        g.enterRefugio(true, true);
        if (ds.lostGold > 0) {
            setTimeout(() => {
                g.ui.toast(`Oro perdido en ${ds.sectorCode} · Flores y obsequios a salvo`);
            }, 950);
        }
    });
}

function startInlineDeathDialogue(g, ds) {
    const overlay = document.getElementById("death-cinema-overlay");
    const kickerEl = document.getElementById("dc-kicker");
    const lineEl = document.getElementById("dc-line");
    const subEl = document.getElementById("dc-sub");
    const recall = pickEmergencyRecallLine(g.save, ds.killerName);

    g.audio.stopSequencer?.();

    if (!overlay || !lineEl) {
        ds.dialogueDone = true;
        return;
    }

    if (kickerEl) kickerEl.textContent = recall.kicker;
    if (subEl) {
        subEl.textContent = ds.lostGold > 0
            ? `SECTOR ${ds.sectorCode}  ·  -${ds.lostGold} ORO`
            : `SECTOR ${ds.sectorCode}`;
    }
    lineEl.textContent = "";
    overlay.classList.remove("hidden", "fade-out", "speaking");
    overlay.setAttribute("aria-hidden", "false");
    requestAnimationFrame(() => overlay.classList.add("show"));

    const fullText = recall.line;
    let charIdx = 0;
    let typingTimer = null;
    let canSkip = false;

    const onSkip = (e) => {
        if (!canSkip || ds.transitioning) return;
        if (e.type === "keydown" && !["Space", "Enter", "Escape"].includes(e.code)) return;
        e.preventDefault?.();
        // Skip straight to transition once player taps after seeing the scene
        ds.dialogueDone = true;
        ds.teleportDone = true;
        beginDeathTransitionToRefugio(g, ds);
    };

    overlay.addEventListener("pointerdown", onSkip);
    window.addEventListener("keydown", onSkip);
    deathCinemaCleanup = () => {
        clearTimeout(typingTimer);
        overlay.removeEventListener("pointerdown", onSkip);
        window.removeEventListener("keydown", onSkip);
    };

    setTimeout(() => { canSkip = true; }, 650);

    overlay.classList.add("speaking");
    const step = () => {
        if (ds.transitioning) return;
        const ch = fullText[charIdx];
        charIdx += 1;
        lineEl.textContent = fullText.slice(0, charIdx);
        if (!recall.silent) {
            g.audio.playVoiceBlip(ch, recall.speaker, recall.expr, {
                index: charIdx - 1,
                progress: charIdx / Math.max(1, fullText.length)
            });
        }
        if (charIdx >= fullText.length) {
            overlay.classList.remove("speaking");
            ds.dialogueDone = true;
            return;
        }
        let delay = 28;
        if (ch === "," || ch === ";" || ch === ":") delay = 110;
        else if (ch === "." || ch === "!" || ch === "?" || ch === "…" || ch === "—") delay = 175;
        typingTimer = setTimeout(step, delay);
    };
    typingTimer = setTimeout(step, 80);
}

export function updateDeathCinematic(g, rawDt) {
    const ds = g.deathSeq;
    if (!ds || ds.transitioning) return;
    ds.t += rawDt;

    // 1. Surround fades rapidly to 100% PURE BLACK, leaving ONLY the ship! (0.00s -> 0.30s)
    ds.darkness = Math.min(1, ds.t / 0.30);

    // 2. Teleportation Circle unfolds & spins beneath the ship (0.16s -> 1.15s)
    if (ds.t >= 0.16) {
        ds.circlePhase = Math.min(1, (ds.t - 0.16) / 0.90);
    }

    // 3. Simultaneously start Saphyniel's voice line over the scene (0.28s)
    if (ds.t >= 0.28 && !ds.dialogueStarted) {
        ds.dialogueStarted = true;
        startInlineDeathDialogue(g, ds);
    }

    // 4. Extended Teleport Beam & Ship Dematerialization (1.15s -> 3.05s = 1.90s!)
    if (ds.t >= 1.15) {
        if (!ds.teleportStarted) {
            ds.teleportStarted = true;
            g.audio.playSfx("teleport_recall");
            g.r2d.addShake(5);
        }
        const u = Math.min(1, (ds.t - 1.15) / 1.90);
        ds.beamPhase = u;

        // Ship gently lifts & stretches vertically before vanishing into cyan light
        if (u > 0.25) {
            const liftU = (u - 0.25) / 0.75;
            ds.shipLift = liftU * liftU * 145;
            ds.shipStretchY = 1 + liftU * 1.15;
            ds.shipAlpha = Math.max(0, 1 - Math.pow(liftU, 1.8));
        }

        if (u >= 0.94 && !ds.shipGone) {
            ds.shipGone = true;
            ds.shipAlpha = 0;
            g.r2d.addFlash(0.38, "215, 245, 255");
            g.r2d.spawnRing(ds.x, ds.y, "#9ce6f2", 110);
        }
    }

    // 5. Teleport circle gently contracts & fades away (2.95s -> 3.40s)
    if (ds.t >= 2.95) {
        ds.circleFade = Math.max(0, 1 - (ds.t - 2.95) / 0.45);
    }
    if (ds.t >= 3.40) {
        ds.teleportDone = true;
    }

    // 6. Wait until BOTH the full teleport animation AND Saphyniel's full dialogue finish!
    if (ds.teleportDone && ds.dialogueDone) {
        ds.finishDelay += rawDt;
        if (ds.finishDelay >= 0.45) {
            beginDeathTransitionToRefugio(g, ds);
        }
    }
}

// Legacy fallback wrapper kept for compatibility
export function showDefeatScreen(g, killerName) {
    triggerDeath(g, killerName);
}

export function triggerVictory(g, endingType = "normal") {
    g.mode = "RESULT";
    g.save.clears += 1;
    g.save.lastDeath = null;
    if (!g.save.stats.endingsSeen.includes(endingType)) {
        g.save.stats.endingsSeen.push(endingType);
    }

    let kicker = "FINAL NORMAL // 04:17 AM";
    let title = "EL MISMO MAÑANA";
    let cause = "LA ANTENA DEL NÚCLEO · CICLO REINICIADO";
    let desc = "Seguiste la directiva y apagaste a Aphyn sin conocer la historia completa. La estación se fundió en blanco y volviste a abrir los ojos en U-02 sin recuerdos. Conservas tus mejoras y registros para buscar la verdad.";
    let quote = "«…¡Oh, vaya! Al fin llega un piloto nuevo desde la Tierra. Bienvenido a la Base Relicario. Me alegra tanto volver a verte.» — SAPHYNIEL";
    let flowerReward = 5;
    let sectorTag = "04:17";
    let vnLines = getNormalEndingResetDialogue();
    let vnTitle = "FINAL // EL MISMO MAÑANA";

    if (endingType === "ending_a_rest") {
        kicker = "FINAL SECRETO A // 04:18 AM";
        title = "EL ÚLTIMO DESCANSO";
        cause = "PROTOCOLO A.P.H.Y.N. COMPLETADO EN PAZ";
        desc = "Ambas mitades se reconciliaron y cerraron la Base Relicario juntas. Las cuatro cámaras se apagaron una por una, M3R bajó su persiana tras 180 años y el reloj avanzó por fin a las 04:18 AM.";
        quote = "«Gracias por quedarte hasta el último crédito. Por primera vez… no tengo miedo de apagar la luz. Buenas noches, #418.» — SAPHYNIEL + APHYN";
        flowerReward = 10;
        sectorTag = "04:18";
        vnLines = getEndingADialogue();
        vnTitle = "FINAL A // EL ÚLTIMO DESCANSO";
    } else if (endingType === "ending_b_home") {
        kicker = "FINAL SECRETO B // 04:18 AM";
        title = "REGRESO A CASA";
        cause = "RECONCILIACIÓN COMPLETA · SEÑAL TERRESTRE DETECTADA";
        desc = "Saphyniel y Aphyn cancelaron A.P.H.Y.N. y se unieron para abordar U-02 contigo rumbo a la Tierra. Al cruzar las nubes reales a las 04:18 AM, por primera vez en 180 años, la radio respondió.";
        quote = "«…¿Hola? Repetidor lunar… ¿hay alguien todavía allá arriba?» — FRECUENCIA TERRESTRE";
        flowerReward = 12;
        sectorTag = "04:18";
        vnLines = getEndingBDialogue();
        vnTitle = "FINAL B // REGRESO A CASA";
    }

    g.audio.playBgm("victory");
    g.save.flores += flowerReward;
    unlockNewAchievements(g.save, g.run, g.events);
    persistSave(g.save);
    g.events.emit("onRunVictory", { endingType, flowerReward });
    g.clearActiveRun();
    g.syncCrtVisibility();

    const showCard = () => {
        const panel = document.getElementById("result-panel");
        if (panel) {
            panel.classList.remove("is-defeat");
            panel.classList.add("is-victory");
        }
        document.getElementById("result-kicker").textContent = kicker;
        const sectorEl = document.getElementById("result-sector");
        if (sectorEl) sectorEl.textContent = sectorTag;
        decryptText(document.getElementById("result-title"), title, 360);
        const causeEl = document.getElementById("result-cause");
        if (causeEl) causeEl.textContent = cause;
        document.getElementById("result-desc").textContent = desc;
        document.getElementById("result-stats").innerHTML = `
            <div class="result-tel-card saved">
                <div class="result-tel-head">RECOMPENSA PERMANENTE</div>
                <div class="result-tel-chips">
                    <span class="hud-chip flower">${iconHtml("flower")} +${flowerReward} FLORES</span>
                </div>
            </div>
            <div class="result-tel-card">
                <div class="result-tel-head">FINALES VISTOS</div>
                <div class="result-tel-chips">
                    <span class="hud-chip strong">CLEARS: ${g.save.clears} · ${g.save.stats.endingsSeen.length}/3</span>
                </div>
            </div>
        `;
        const quoteEl = document.getElementById("result-quote");
        if (quoteEl) quoteEl.textContent = quote;
        const ctaLbl = document.getElementById("result-cta-lbl");
        if (ctaLbl) ctaLbl.textContent = "DESPERTAR EN EL REFUGIO";
        document.getElementById("result-screen").classList.remove("hidden");
    };

    g.ui.showVN(vnLines, vnTitle, showCard);
}
