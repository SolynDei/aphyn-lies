// APHYN LIES — Startup Asset Preloader (Image.decode), HW Acceleration Detector & First-Time "???" VN Briefing
// Flow: Boot Loading Screen (0%->100%) -> "???" VN (Beta Disclaimer + HW Warning if needed + Fullscreen Choice) -> Lampyris Intro!

import { PORTRAITS } from "../data/game-data.js";

const BETA_SEEN_KEY = "aphyn_lies_beta_disclaimer_v1";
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
        localStorage.removeItem(HIDE_FS_KEY);
    } catch {}
}

// Detect if browser is rendering via software fallback (Hardware Acceleration disabled!)
export function detectSoftwareRenderer() {
    try {
        const c = document.createElement("canvas");
        c.width = 1; c.height = 1;
        const gl = c.getContext("webgl2") || c.getContext("webgl") || c.getContext("experimental-webgl");
        if (!gl) return true;
        let rendererStr = "";
        const ext = gl.getExtension("WEBGL_debug_renderer_info");
        if (ext) {
            rendererStr = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || "");
        } else {
            rendererStr = String(gl.getParameter(gl.RENDERER) || "");
        }
        try { gl.getExtension("WEBGL_lose_context")?.loseContext(); } catch {}
        return /swiftshader|llvmpipe|softpipe|software|basic render driver|mesa offscreen|angle.*warp/i.test(rendererStr);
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

async function runPreloadScreen() {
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

    // Ensure a crisp minimum 480ms display so the loader feels intentional and smooth
    const elapsed = performance.now() - startAt;
    if (elapsed < 480) {
        await new Promise((r) => setTimeout(r, 480 - elapsed));
    }

    if (scr) {
        scr.classList.add("fade-out");
        await new Promise((r) => setTimeout(r, 340));
        scr.classList.add("hidden");
    }
}

export async function runBootLoaderAndIntroVN(g, onProceedToSplash) {
    await runPreloadScreen();

    const betaSeen = getFlag(BETA_SEEN_KEY);
    const hideFsPrompt = getFlag(HIDE_FS_KEY);
    const needsFullscreen = !document.fullscreenElement && !hideFsPrompt;
    const swRenderer = detectSoftwareRenderer();

    // If returning player already saw Beta disclaimer, has HW accel, and chose fullscreen or "no volver a mostrar":
    if (betaSeen && !needsFullscreen && !swRenderer) {
        onProceedToSplash();
        return;
    }

    let proceeded = false;
    const finishToSplash = () => {
        if (proceeded) return;
        proceeded = true;
        document.getElementById("vn-overlay")?.classList.remove("vn-startup-mode");
        onProceedToSplash();
    };

    const lines = [];

    // 1. First-time Mysterious Greeting + Beta Disclaimer from "???"
    if (!betaSeen) {
        lines.push(
            {
                speaker: "???",
                portrait: "smug",
                text: "Hola... todavía no me conoces, pero yo a ti sí. Y créeme: nos veremos muy pronto."
            },
            {
                speaker: "???",
                portrait: "neutral",
                text: "Antes de abrir las compuertas, un aviso importante: APHYN LIES se encuentra actualmente en estado Beta. Tu progreso, la historia, el balance y varias mecánicas aún podrían cambiar en futuras versiones."
            },
            {
                speaker: "???",
                portrait: "happy",
                text: "Si encuentras algún bug o tienes alguna idea genial, puedes escribirlo directo a mi Discord personal — ¡toda petición y sugerencia es escuchada!"
            }
        );
        setFlag(BETA_SEEN_KEY);
    }

    // 2. Conditional Hardware Acceleration Warning (ONLY appears if browser software rendering is detected!)
    if (swRenderer) {
        lines.push({
            speaker: "???",
            portrait: "worried",
            text: "Mmm... detecto que tienes la Aceleración por Hardware desactivada en tu navegador (renderizado por software). Te recomiendo activarla en los ajustes de tu navegador para disfrutar una experiencia mucho más fluida."
        });
    }

    // 3. Fullscreen Recommendation (with "No volver a mostrar" choice!)
    if (needsFullscreen) {
        const fsText = g.isTouch
            ? "Un último consejo: este juego está diseñado para jugarse en modo horizontal 16:9 y pantalla completa. ¿Quieres activarla ahora?"
            : "Un último detalle antes de empezar: para disfrutar la escala 16:9 exacta y sin distracciones, te recomiendo jugar en pantalla completa. ¿Cómo prefieres entrar?";
        lines.push({
            speaker: "???",
            portrait: betaSeen ? "neutral" : "excited",
            text: fsText,
            choices: [
                {
                    label: "Activar pantalla completa",
                    onPick: () => {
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
                        g.audio.unlock();
                        setTimeout(finishToSplash, 20);
                    }
                },
                {
                    label: "Continuar así (no volver a mostrar)",
                    onPick: () => {
                        g.audio.unlock();
                        setFlag(HIDE_FS_KEY);
                        setTimeout(finishToSplash, 20);
                    }
                }
            ]
        });
    } else if (lines.length > 0) {
        // Attach a clean confirmation choice on the final line when fullscreen prompt isn't needed
        const last = lines[lines.length - 1];
        last.choices = [
            {
                label: "Entendido, iniciar",
                onPick: () => {
                    g.audio.unlock();
                    setTimeout(finishToSplash, 20);
                }
            }
        ];
    }

    const vnEl = document.getElementById("vn-overlay");
    if (vnEl) vnEl.classList.add("vn-startup-mode");

    g.ui.showVN(lines, "TRANSMISIÓN PREVIA // ???", finishToSplash);
}
