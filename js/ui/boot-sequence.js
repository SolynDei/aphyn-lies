// APHYN LIES — Startup Asset Preloader (Image.decode), Reliable HW Acceleration Detector & "???" VN Briefing
// Flow: Boot Loading Screen (0%->100%) -> "???" VN (1. Beta Disclaimer -> 2. HW Acceleration Warning -> 3. Fullscreen) -> Lampyris Intro!

import { PORTRAITS } from "../data/game-data.js";
import { isNativeApp } from "../core/native-bridge.js";

const BETA_SEEN_KEY = "aphyn_lies_beta_disclaimer_v1";
const HIDE_HW_KEY = "aphyn_lies_hide_hw_prompt_v1";
const HIDE_FS_KEY = "aphyn_lies_hide_fs_prompt_v1";
const PRELOADED_CACHE = [];

function getFlag(key) {
    try { return localStorage.getItem(key) === "1"; } catch { return false; }
}
function setFlag(key) {
    try { localStorage.setItem(key, "1"); } catch {}
}

export function resetStartupPrompts() {
    try {
        localStorage.removeItem(BETA_SEEN_KEY);
        localStorage.removeItem(HIDE_HW_KEY);
        localStorage.removeItem(HIDE_FS_KEY);
    } catch {}
}

// Reliable Hardware Acceleration detector:
// 1) Official WebGL `failIfMajorPerformanceCaveat: true` returns NULL whenever Chrome/Edge/Firefox disables GPU acceleration!
// 2) Fallback regex checks UNMASKED_RENDERER_WEBGL / RENDERER for software drivers (SwiftShader, llvmpipe, Basic Render Driver, etc.).
export function detectSoftwareRenderer() {
    try {
        const c1 = document.createElement("canvas");
        c1.width = 1; c1.height = 1;
        const hwGl = c1.getContext("webgl2", { failIfMajorPerformanceCaveat: true })
            || c1.getContext("webgl", { failIfMajorPerformanceCaveat: true })
            || c1.getContext("experimental-webgl", { failIfMajorPerformanceCaveat: true });
        if (!hwGl) return true;

        let rendererStr = "";
        const ext = hwGl.getExtension("WEBGL_debug_renderer_info");
        if (ext) {
            rendererStr = String(hwGl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || "");
        } else {
            rendererStr = String(hwGl.getParameter(hwGl.RENDERER) || "");
        }
        try { hwGl.getExtension("WEBGL_lose_context")?.loseContext(); } catch {}
        return /swiftshader|llvmpipe|softpipe|software|basic render driver|mesa offscreen|subzero|angle.*warp/i.test(rendererStr);
    } catch {
        return false;
    }
}

function buildAssetList() {
    const core = [
        { src: "assets/img/lampyrislogo.png", label: "Cargando emblema de Lampyris Games..." },
        { src: "assets/img/wallpaper_no_cadena.jpeg", label: "Decodificando pantalla de título..." },
        { src: "assets/img/wallpaper.jpeg", label: "Decodificando fondo principal..." },
        { src: "assets/img/saphymainmenueasteregg.jpeg", label: "Decodificando capas del menú..." },
        { src: "assets/img/coshot.jpeg", label: "Cargando arte de Notas del Parche..." },
        { src: "assets/img/portraits/robot_merchant.png", label: "Cargando retrato de UNIDAD-M3R..." },
        { src: "assets/img/sprites/saphy_chibi.png", label: "Decodificando sprites del Refugio..." },
        { src: "assets/img/sprites/saphy_chibi_blink.png", label: "Decodificando sprites del Refugio..." }
    ];
    const portraitUrls = [...new Set(Object.values(PORTRAITS || {}))];
    for (const url of portraitUrls) {
        core.push({ src: url, label: "Precargando retratos de transmisión..." });
    }
    return core;
}

function decodeOneImage(src) {
    return new Promise((resolve) => {
        const img = new Image();
        let settled = false;
        const done = () => {
            if (settled) return;
            settled = true;
            PRELOADED_CACHE.push(img);
            resolve();
        };
        const safety = setTimeout(done, 3200);
        img.onload = () => {
            if (typeof img.decode === "function") {
                img.decode().catch(() => {}).finally(() => { clearTimeout(safety); done(); });
            } else {
                clearTimeout(safety); done();
            }
        };
        img.onerror = () => { clearTimeout(safety); done(); };
        img.src = src;
    });
}

async function runPreloadScreen(onBeforeFadeOut = null) {
    const scr = document.getElementById("boot-loader-screen");
    const fill = document.getElementById("boot-load-fill");
    const pctEl = document.getElementById("boot-load-pct");
    const stEl = document.getElementById("boot-load-status");
    const assets = buildAssetList();
    const total = assets.length;
    let loaded = 0;

    if (scr) scr.classList.remove("hidden", "fade-out");
    const startAt = performance.now();

    const updateUI = (label) => {
        const pct = Math.min(100, Math.round((loaded / Math.max(1, total)) * 100));
        if (fill) fill.style.width = `${pct}%`;
        if (pctEl) pctEl.textContent = `${pct}%`;
        if (stEl) stEl.textContent = `${label} (${loaded}/${total})`;
    };

    updateUI("Iniciando precarga de archivos...");

    await Promise.all(assets.map(async (item) => {
        await decodeOneImage(item.src);
        loaded += 1;
        updateUI(item.label);
    }));

    if (stEl) stEl.textContent = "SISTEMA LISTO // RECURSOS DECODIFICADOS";
    if (fill) fill.style.width = "100%";
    if (pctEl) pctEl.textContent = "100%";

    const elapsed = performance.now() - startAt;
    if (elapsed < 480) {
        await new Promise((r) => setTimeout(r, 480 - elapsed));
    }

    // Mount the next opaque screen (??? VN or Lampyris Splash) UNDERNEATH the loader BEFORE fading out!
    // Prevents any transparent frame from ever revealing the game canvas during boot.
    onBeforeFadeOut?.();
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

    if (scr) {
        scr.classList.add("fade-out");
        await new Promise((r) => setTimeout(r, 340));
        scr.classList.add("hidden");
    }
}

export function isBrowserFullscreen() {
    try {
        if (document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement || document.msFullscreenElement) {
            return true;
        }
        if (window.matchMedia && window.matchMedia("(display-mode: fullscreen)").matches) {
            return true;
        }
        // Catch desktop F11 fullscreen (where document.fullscreenElement remains null!)
        const sw = window.screen?.width || 0;
        const sh = window.screen?.height || 0;
        if (sw > 0 && sh > 0) {
            const fullInner = Math.abs(window.innerWidth - sw) <= 12 && Math.abs(window.innerHeight - sh) <= 12;
            const fullOuter = window.outerWidth >= sw - 8 && window.outerHeight >= sh - 8 && (window.outerHeight - window.innerHeight) <= 12;
            if (fullInner || fullOuter) return true;
        }
    } catch {}
    return false;
}

export function launchStartupBriefingVN(g, onProceedToSplash, { forceHwWarn = false, forceAll = false } = {}) {
    const needsBeta = forceAll || !getFlag(BETA_SEEN_KEY);
    const swRenderer = forceHwWarn || forceAll || detectSoftwareRenderer();
    const needsHwWarn = swRenderer && (forceHwWarn || forceAll || !getFlag(HIDE_HW_KEY));
    const needsFullscreen = !isNativeApp() && !isBrowserFullscreen() && (forceAll || !getFlag(HIDE_FS_KEY));

    // All checks clear -> go straight to Lampyris Games intro!
    if (!needsBeta && !needsHwWarn && !needsFullscreen) {
        onProceedToSplash();
        return;
    }

    let proceeded = false;
    let spokeEarlier = false;
    const vnEl = document.getElementById("vn-overlay");

    const finishToSplash = () => {
        if (proceeded) return;
        proceeded = true;
        // Show Lampyris splash BEFORE removing the opaque startup VN backdrop (zero gap frame!)
        onProceedToSplash();
        requestAnimationFrame(() => {
            vnEl?.classList.remove("vn-startup-mode");
        });
    };

    const showStartupVN = (lines, meta, onDone) => {
        if (vnEl) vnEl.classList.add("vn-startup-mode");
        g.ui.showVN(lines, meta, onDone);
    };

    // STEP 3: Fullscreen Recommendation (only if not already fullscreen & not hidden — re-checks live!)
    const runFullscreenStep = () => {
        if (!needsFullscreen || isBrowserFullscreen()) {
            finishToSplash();
            return;
        }
        const lead = spokeEarlier
            ? (g.isTouch
                ? "Un último detalle: este juego está pensado para jugarse en horizontal 16:9 y pantalla completa. ¿Quieres activarla ahora?"
                : "Un último detalle antes de empezar: para disfrutar la escala 16:9 exacta sin distracciones, te recomiendo jugar en pantalla completa. ¿Cómo prefieres entrar?")
            : (g.isTouch
                ? "Hola de nuevo. Recuerda que en horizontal y pantalla completa se juega mucho mejor. ¿Activamos pantalla completa?"
                : "Hola de nuevo. Para disfrutar la escala 16:9 exacta sin distracciones, te recomiendo jugar en pantalla completa. ¿Cómo prefieres entrar?");

        let handled = false;
        showStartupVN([{
            speaker: "???",
            portrait: spokeEarlier ? "excited" : "neutral",
            text: lead,
            choices: [
                {
                    label: "Activar pantalla completa",
                    onPick: () => {
                        handled = true;
                        g.audio.unlock();
                        try {
                            if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
                                document.documentElement.requestFullscreen().catch(() => {});
                            }
                            if (g.isTouch && screen.orientation?.lock) {
                                screen.orientation.lock("landscape").catch(() => {});
                            }
                        } catch {}
                        setTimeout(finishToSplash, 60);
                    }
                },
                {
                    label: "Continuar así",
                    onPick: () => {
                        handled = true;
                        g.audio.unlock();
                        setTimeout(finishToSplash, 20);
                    }
                },
                {
                    label: "Continuar así (no volver a mostrar)",
                    onPick: () => {
                        handled = true;
                        g.audio.unlock();
                        setFlag(HIDE_FS_KEY);
                        setTimeout(finishToSplash, 20);
                    }
                }
            ]
        }], "PANTALLA // ???", () => {
            if (!handled) finishToSplash();
        });
    };

    // STEP 2: Hardware Acceleration Warning (HIGH PRIORITY — includes "¿Cómo la activo?" guide!)
    const runHwStep = () => {
        if (!needsHwWarn) {
            runFullscreenStep();
            return;
        }
        const intro = spokeEarlier
            ? "Espera... esto es importante. Detecto que tienes la Aceleración por Hardware desactivada en tu navegador, así que el juego está corriendo por software y puede irte lento."
            : "Espera un segundo... antes de entrar, detecto que tienes la Aceleración por Hardware desactivada en tu navegador. Sin ella el juego corre por software y puede ir con tirones.";
        spokeEarlier = true;

        const showHowToEnable = () => {
            let subHandled = false;
            showStartupVN([
                {
                    speaker: "???",
                    portrait: "neutral",
                    text: "Es muy fácil: abre los Ajustes de tu navegador y escribe en el buscador «Aceleración por hardware» o «Aceleración de gráficos»."
                },
                {
                    speaker: "???",
                    portrait: "happy",
                    text: "Activa esa opción y reinicia el navegador para que el juego use tu tarjeta gráfica y vaya completamente fluido.",
                    choices: [
                        {
                            label: "Entendido, continuar así",
                            onPick: () => {
                                subHandled = true;
                                g.audio.unlock();
                                setTimeout(runFullscreenStep, 20);
                            }
                        },
                        {
                            label: "No volver a mostrar este aviso",
                            onPick: () => {
                                subHandled = true;
                                g.audio.unlock();
                                setFlag(HIDE_HW_KEY);
                                setTimeout(runFullscreenStep, 20);
                            }
                        }
                    ]
                }
            ], "RENDIMIENTO // ???", () => {
                if (!subHandled) runFullscreenStep();
            });
        };

        let handled = false;
        showStartupVN([{
            speaker: "???",
            portrait: "worried",
            text: `${intro} Te recomiendo activarla para tener una experiencia mucho más fluida.`,
            choices: [
                {
                    label: "¿Cómo la activo?",
                    onPick: () => {
                        handled = true;
                        g.audio.unlock();
                        setTimeout(showHowToEnable, 20);
                    }
                },
                {
                    label: "Continuar así",
                    onPick: () => {
                        handled = true;
                        g.audio.unlock();
                        setTimeout(runFullscreenStep, 20);
                    }
                },
                {
                    label: "Continuar así (no volver a mostrar)",
                    onPick: () => {
                        handled = true;
                        g.audio.unlock();
                        setFlag(HIDE_HW_KEY);
                        setTimeout(runFullscreenStep, 20);
                    }
                }
            ]
        }], "ACELERACIÓN POR HARDWARE // ???", () => {
            if (!handled) runFullscreenStep();
        });
    };

    // STEP 1: First-Time Mysterious Greeting + Beta Disclaimer from "???"
    if (needsBeta) {
        spokeEarlier = true;
        setFlag(BETA_SEEN_KEY);
        const hasFollowUp = needsHwWarn || needsFullscreen;
        const betaLines = [
            {
                speaker: "???",
                portrait: "smug",
                text: "Hola... todavía no me conoces, pero yo a ti sí. Y créeme: nos veremos muy pronto."
            },
            {
                speaker: "???",
                portrait: "neutral",
                text: "Antes de abrir las compuertas, un aviso importante: APHYN LIES se encuentra actualmente en estado Beta. Tu progreso, la historia, el balance y varias mecánicas aún podrían cambiar."
            },
            {
                speaker: "???",
                portrait: "happy",
                text: "Si encuentras algún bug o se te ocurre alguna sugerencia, puedes escribirlo directo a mi Discord personal — ¡toda petición es escuchada!",
                choices: hasFollowUp ? undefined : [
                    {
                        label: "Entendido, iniciar",
                        onPick: () => {
                            g.audio.unlock();
                            setTimeout(finishToSplash, 20);
                        }
                    }
                ]
            }
        ];
        showStartupVN(betaLines, "TRANSMISIÓN PREVIA // ???", () => {
            if (hasFollowUp) setTimeout(runHwStep, 20);
            else finishToSplash();
        });
    } else {
        runHwStep();
    }
}

export async function runBootLoaderAndIntroVN(g, onProceedToSplash) {
    await runPreloadScreen(() => launchStartupBriefingVN(g, onProceedToSplash));
}
