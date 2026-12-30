// Native App Bridge (Windows Electron .exe & Android .apk WebView)
// Safely no-ops on standard web browsers while enabling:
//  - Automatic fullscreen-prompt suppression inside native apps
//  - Auto-update check & trigger against GitHub Releases
//  - Beta Tester mode (loads local workspace files; exact denial message if absent)
//  - Live understated Discord Rich Presence (PC .exe only)

export const APP_VERSION = "0.6.0";
export const BETA_DENIED_MSG = "no se encontraron permisos para participar en la beta";
const GITHUB_LATEST_URL = "https://api.github.com/repos/SolynDei/aphyn-lies/releases/latest";

let lastPresenceKey = "";
let lastPresenceAt = 0;

export function getNativeApi() {
    if (typeof window === "undefined") return null;
    if (window.APHYN_NATIVE && window.APHYN_NATIVE.isNative) return window.APHYN_NATIVE;
    if (window.AphynAndroid) {
        return {
            isNative: true,
            platform: "android",
            version: safeCall(() => window.AphynAndroid.getVersion(), APP_VERSION),
            isBetaMode: () => Boolean(safeCall(() => window.AphynAndroid.getBetaMode(), false)),
            setBetaMode: (enabled) => {
                const raw = safeCall(() => window.AphynAndroid.setBetaMode(Boolean(enabled)), "");
                try { return JSON.parse(raw); } catch { return { ok: false, error: BETA_DENIED_MSG }; }
            },
            checkUpdate: () => null,
            installUpdate: (url) => safeCall(() => window.AphynAndroid.downloadAndInstallUpdate(String(url || "")), false),
            setPresence: () => {}
        };
    }
    return null;
}

function safeCall(fn, fallback) {
    try { return fn(); } catch { return fallback; }
}

export function isNativeApp() {
    if (typeof window === "undefined") return false;
    if (getNativeApi()) return true;
    try {
        const sp = new URLSearchParams(window.location.search);
        if (sp.get("native") === "desktop" || sp.get("native") === "android") return true;
        if (/AphynLiesNative/i.test(navigator.userAgent || "")) return true;
    } catch {}
    return false;
}

export function getNativePlatform() {
    const api = getNativeApi();
    if (api?.platform) return api.platform;
    try {
        const sp = new URLSearchParams(window.location.search);
        if (sp.get("native") === "android") return "android";
        if (sp.get("native") === "desktop") return "windows";
        if (/AphynLiesNative.*Android/i.test(navigator.userAgent || "")) return "android";
        if (/AphynLiesNative.*Windows/i.test(navigator.userAgent || "")) return "windows";
    } catch {}
    return "web";
}

export function compareVersions(a, b) {
    const pa = String(a || "0").replace(/^v/i, "").split(".").map((n) => parseInt(n, 10) || 0);
    const pb = String(b || "0").replace(/^v/i, "").split(".").map((n) => parseInt(n, 10) || 0);
    const len = Math.max(pa.length, pb.length);
    for (let i = 0; i < len; i++) {
        const da = pa[i] || 0;
        const db = pb[i] || 0;
        if (da !== db) return da > db ? 1 : -1;
    }
    return 0;
}

export async function checkForReleaseUpdate(currentVer = APP_VERSION) {
    try {
        const api = getNativeApi();
        if (api?.checkUpdate) {
            const nativeRes = await api.checkUpdate();
            if (nativeRes && nativeRes.latestVersion) return nativeRes;
        }
        const res = await fetch(GITHUB_LATEST_URL, { headers: { Accept: "application/vnd.github+json" } });
        if (!res.ok) return { available: false, currentVersion: currentVer, latestVersion: currentVer };
        const data = await res.json();
        const tag = String(data.tag_name || "").replace(/^v/i, "");
        const assets = Array.isArray(data.assets) ? data.assets : [];
        const exeAsset = assets.find((a) => /\.exe$/i.test(a.name || "")) || null;
        const apkAsset = assets.find((a) => /\.apk$/i.test(a.name || "")) || null;
        const available = Boolean(tag) && compareVersions(tag, currentVer) > 0;
        return {
            available,
            currentVersion: currentVer,
            latestVersion: tag || currentVer,
            tag: data.tag_name || `v${currentVer}`,
            exeUrl: exeAsset?.browser_download_url || "",
            apkUrl: apkAsset?.browser_download_url || "",
            htmlUrl: data.html_url || "https://github.com/SolynDei/aphyn-lies/releases/latest"
        };
    } catch {
        return { available: false, currentVersion: currentVer, latestVersion: currentVer };
    }
}

export function buildDiscordPresenceState(g) {
    if (!g) return { details: "En el menú principal", state: "Aphyn Lies", smallImageKey: "" };
    if (g.mode === "MENU" || g.mode === "SPLASH" || g.mode === "TITLE") {
        return { details: "En el menú principal", state: "Listo para descender", smallImageKey: "" };
    }
    if (g.mode === "PROLOGUE") {
        return { details: "Prólogo", state: "Bóveda de Chasis", smallImageKey: "" };
    }
    if (g.mode === "REFUGIO") {
        const zoneMap = {
            monitoring: "Área de Monitoreo",
            greenhouse: "Invernadero Lunar",
            armory: "Armería",
            lounge: "Zona de Descanso",
            central: "Salón Principal"
        };
        return { details: "Refugio Lunar", state: zoneMap[g.refugioZone] || "En la base", smallImageKey: "refugio" };
    }
    if (g.mode === "INVERNADERO") {
        return { details: "Invernadero Lunar", state: "Cuidando flores", smallImageKey: "refugio" };
    }
    if (g.arenaMode === "bestiary") {
        if (g.bestiary?.duelEnemy) {
            return { details: "Archivo Holográfico", state: `Duelo: ${g.bestiary.duelEnemy.displayName || "Entidad"}`, smallImageKey: "combat" };
        }
        if ((g.bestiary?.dummy?.comboDmg || 0) > 0) {
            return { details: "Archivo Holográfico", state: "Entrenando · San-Tier 67", smallImageKey: "combat" };
        }
        return { details: "Archivo Holográfico", state: "Consultando registros", smallImageKey: "refugio" };
    }
    if (g.arenaMode === "theater") {
        if (g.theater?.bossSpawned) {
            return { details: "Zona 2 · El Gran Teatro", state: "Contra La Princesa", smallImageKey: "boss" };
        }
        const act = g.theater?.act || 1;
        return { details: "Zona 2 · El Gran Teatro", state: `Acto ${act === 1 ? "I" : (act === 2 ? "II" : "III")}`, smallImageKey: "combat" };
    }
    if (g.arenaMode === "reality") {
        const p = g.reality?.part || 1;
        const pName = p === 1 ? "Campo de Flores" : (p === 2 ? "Superficie Lunar" : "Ciudad Silenciosa");
        return { details: `Zona 3 · La Realidad`, state: `3-${p} · ${pName}`, smallImageKey: "combat" };
    }
    if (g.arenaMode === "deux") {
        return {
            details: "Zona 3 · Duelo Final",
            state: g.deux?.phase === 2 ? "Contra Deux Dei" : "Contra Deux",
            smallImageKey: "boss"
        };
    }
    if (g.mode === "PASILLO") {
        return { details: "Entre sectores", state: "Pausa en el pasillo", smallImageKey: "refugio" };
    }
    if (g.mode === "COMBAT" && g.roomState) {
        const fl = g.roomState.floor || 1;
        const rm = g.roomState.room || 1;
        if (g.roomState.isBossRoom) {
            const bNames = { 1: "Contra el Peón del Tablero", 2: "Contra la Princesa del Teatro", 3: "Contra Aphyn" };
            return { details: `Zona ${fl}`, state: bNames[fl] || "Combate de Jefe", smallImageKey: "boss" };
        }
        return { details: fl === 1 ? "Zona 1 · El Tablero" : `Zona ${fl}`, state: `Sector ${fl}-${rm}`, smallImageKey: "combat" };
    }
    return { details: "En partida", state: "Aphyn Lies", smallImageKey: "" };
}

export function syncDiscordPresence(g, force = false) {
    const api = getNativeApi();
    if (!api?.setPresence || api.platform !== "windows") return;
    const now = Date.now();
    const next = buildDiscordPresenceState(g);
    const key = `${next.details}|${next.state}`;
    if (!force && (key === lastPresenceKey || now - lastPresenceAt < 3500)) return;
    lastPresenceKey = key;
    lastPresenceAt = now;
    try { api.setPresence(next); } catch {}
}
