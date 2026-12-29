// Automatic Cache-Busting & Fresh-Build Reloader (no Ctrl+F5 needed on PC or Android!)
// Safely skips file://, offline failures, and active combat loops; strictly guards against reload loops.

const BUILD_KEY = "aphyn_lies_build_ver_v1";
const RELOAD_GUARD_KEY = "aphyn_lies_reloaded_for_v1";

export function isNewBuildAvailable(localBuild, remoteBuild) {
    if (!remoteBuild || typeof remoteBuild !== "string") return false;
    if (!localBuild || typeof localBuild !== "string") return false;
    return localBuild.trim() !== remoteBuild.trim();
}

export function buildCacheBustedUrl(href, buildId) {
    try {
        const u = new URL(href);
        u.searchParams.set("v", String(buildId || Date.now()));
        return u.toString();
    } catch {
        const sep = String(href || "").includes("?") ? "&" : "?";
        return `${href}${sep}v=${encodeURIComponent(String(buildId || Date.now()))}`;
    }
}

async function clearBrowserCaches() {
    try {
        if (typeof caches !== "undefined" && typeof caches.keys === "function") {
            const keys = await caches.keys();
            await Promise.all(keys.map((k) => caches.delete(k)));
        }
    } catch {}
    try {
        if (typeof navigator !== "undefined" && navigator.serviceWorker?.getRegistrations) {
            const regs = await navigator.serviceWorker.getRegistrations();
            await Promise.all(regs.map((r) => r.unregister()));
        }
    } catch {}
}

export function initAutoCacheUpdater(g) {
    if (typeof window === "undefined" || typeof fetch !== "function") return;
    const proto = window.location?.protocol || "";
    const host = window.location?.hostname || "";
    const search = window.location?.search || "";
    // Never run web cache-reloader inside offline native shells (Android APK / Windows EXE / file://)
    if (proto === "file:" || proto === "aphyn:" || host === "appassets.androidplatform.net" || /[?&]native=(android|desktop)/.test(search)) {
        return;
    }

    let checking = false;
    let lastCheckMs = 0;

    const check = async (allowAutoReload = false) => {
        if (checking) return;
        const now = Date.now();
        if (now - lastCheckMs < 30000) return;
        lastCheckMs = now;
        checking = true;
        try {
            const res = await fetch(`version.json?ts=${now}`, { cache: "no-store" });
            if (!res.ok) return;
            const data = await res.json();
            const remoteBuild = String(data?.build || data?.version || "").trim();
            if (!remoteBuild) return;

            let localBuild = "";
            try { localBuild = localStorage.getItem(BUILD_KEY) || ""; } catch {}
            if (!localBuild) {
                try { localStorage.setItem(BUILD_KEY, remoteBuild); } catch {}
                return;
            }
            if (!isNewBuildAvailable(localBuild, remoteBuild)) return;

            let alreadyReloadedFor = "";
            try { alreadyReloadedFor = sessionStorage.getItem(RELOAD_GUARD_KEY) || ""; } catch {}
            if (alreadyReloadedFor === remoteBuild) {
                try { localStorage.setItem(BUILD_KEY, remoteBuild); } catch {}
                return;
            }

            const inSafeScreen = allowAutoReload || g?.mode === "TITLE" || g?.mode === "REFUGIO" || g?.mode === "RESULT";
            if (!inSafeScreen) {
                g?.ui?.toast?.(`Nueva versión (${data?.version || remoteBuild}) lista · Recarga en el menú`, 5000);
                return;
            }

            try {
                localStorage.setItem(BUILD_KEY, remoteBuild);
                sessionStorage.setItem(RELOAD_GUARD_KEY, remoteBuild);
            } catch {}
            g?.ui?.toast?.("Actualizando a la última versión…", 2000);
            await clearBrowserCaches();
            window.location.replace(buildCacheBustedUrl(window.location.href, remoteBuild));
        } catch {
            // Silent when offline or static host blocks version.json
        } finally {
            checking = false;
        }
    };

    check(true);
    document.addEventListener("visibilitychange", () => {
        if (!document.hidden) check(false);
    });
}
