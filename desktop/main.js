// APHYN LIES — Windows Native Desktop Shell (Electron)
// Features:
//  - Aphyn logo icon & clean 16:9 frameless-menu desktop window (F11 toggles native fullscreen)
//  - Persistent saves inside %LOCALAPPDATA%\AphynLies\profile (never wiped on update!)
//  - Auto-updater checking GitHub Releases (APHYN-LIES-Windows.exe swap + live Pages fallback)
//  - Zero-dependency Discord Rich Presence IPC (configured via desktop/config.json discordClientId)
//  - Beta Tester mode: loads local workspace files; exact denial message if missing!

const { app, BrowserWindow, ipcMain, shell, protocol } = require("electron");
const path = require("path");
const fs = require("fs");
const http = require("http");
const https = require("https");
const os = require("os");
const { spawn } = require("child_process");
const { DiscordRPC } = require("./discord-rpc.js");

const BETA_DENIED_MSG = "no se encontraron permisos para participar en la beta";
const APP_VERSION = require("./package.json").version || "4.4.0";
const BUNDLED_WWW_DIR = path.join(__dirname, "www");
const OFFLINE_ORIGIN = "aphyn://app";

// Register privileged fixed origin BEFORE app.whenReady() so localStorage saves persist forever & offline ES modules work!
protocol.registerSchemesAsPrivileged([
    {
        scheme: "aphyn",
        privileges: {
            standard: true,
            secure: true,
            supportFetchAPI: true,
            corsEnabled: true,
            stream: true
        }
    }
]);
const config = readJsonSafe(path.join(__dirname, "config.json"), {
    discordClientId: "",
    repo: "SolynDei/aphyn-lies",
    pagesUrl: "https://solyndei.github.io/aphyn-lies/",
    defaultBetaPaths: ["C:\\Projectos\\aphyn-lies"]
});

// Keep player saves cleanly separated & persistent across every update
const dataRoot = path.join(process.env.LOCALAPPDATA || app.getPath("appData"), "AphynLies");
fs.mkdirSync(dataRoot, { recursive: true });
app.setPath("userData", path.join(dataRoot, "profile"));
process.env.APHYN_VERSION = APP_VERSION;

const betaFlagPath = path.join(dataRoot, "betatester.json");
const betaCustomPathFile = path.join(dataRoot, "beta-path.txt");

let mainWin = null;
let betaServer = null;
let betaServerPort = 0;
let rpc = null;

function readJsonSafe(file, fallback) {
    try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch { return fallback; }
}

function getBetaEnabled() {
    if (process.argv.includes("--betatester")) return true;
    const cfg = readJsonSafe(betaFlagPath, { enabled: false });
    return Boolean(cfg.enabled);
}

function saveBetaEnabled(enabled) {
    try { fs.writeFileSync(betaFlagPath, JSON.stringify({ enabled: Boolean(enabled) }, null, 2)); } catch {}
}

function resolveValidBetaDir() {
    const candidates = [];
    if (fs.existsSync(betaCustomPathFile)) {
        const custom = fs.readFileSync(betaCustomPathFile, "utf8").trim();
        if (custom) candidates.push(custom);
    }
    const exeDir = path.dirname(process.execPath);
    candidates.push(exeDir);
    candidates.push(path.resolve(exeDir, ".."));
    for (const p of (config.defaultBetaPaths || [])) candidates.push(p);

    for (const dir of candidates) {
        if (!dir) continue;
        if (fs.existsSync(path.join(dir, "index.html")) && fs.existsSync(path.join(dir, "js", "main.js"))) {
            return dir;
        }
    }
    return null;
}

const MIME = {
    ".html": "text/html; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".mjs": "application/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".svg": "image/svg+xml",
    ".ico": "image/x-icon",
    ".mp3": "audio/mpeg",
    ".wav": "audio/wav",
    ".woff2": "font/woff2"
};

function startLocalBetaServer(rootDir) {
    return new Promise((resolve, reject) => {
        stopLocalBetaServer();
        const srv = http.createServer((req, res) => {
            const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
            const rel = urlPath === "/" ? "index.html" : urlPath.replace(/^\/+/, "");
            const full = path.resolve(rootDir, rel);
            if (!full.startsWith(path.resolve(rootDir))) {
                res.writeHead(403); res.end("Forbidden"); return;
            }
            fs.readFile(full, (err, data) => {
                if (err) { res.writeHead(404); res.end("Not found"); return; }
                const ext = path.extname(full).toLowerCase();
                res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream", "Cache-Control": "no-store" });
                res.end(data);
            });
        });
        srv.on("error", reject);
        srv.listen(0, "127.0.0.1", () => {
            betaServer = srv;
            betaServerPort = srv.address().port;
            resolve(betaServerPort);
        });
    });
}

function stopLocalBetaServer() {
    if (betaServer) { try { betaServer.close(); } catch {} betaServer = null; betaServerPort = 0; }
}

function compareVersions(a, b) {
    const pa = String(a || "0").replace(/^v/i, "").split(".").map((n) => parseInt(n, 10) || 0);
    const pb = String(b || "0").replace(/^v/i, "").split(".").map((n) => parseInt(n, 10) || 0);
    const len = Math.max(pa.length, pb.length);
    for (let i = 0; i < len; i++) {
        if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) > (pb[i] || 0) ? 1 : -1;
    }
    return 0;
}

function fetchLatestRelease() {
    return new Promise((resolve) => {
        const req = https.get({
            hostname: "api.github.com",
            path: `/repos/${config.repo}/releases/latest`,
            headers: { "User-Agent": `AphynLiesDesktop/${APP_VERSION}`, Accept: "application/vnd.github+json" }
        }, (res) => {
            let body = "";
            res.on("data", (chunk) => { body += chunk; });
            res.on("end", () => {
                try {
                    const data = JSON.parse(body);
                    const tag = String(data.tag_name || "").replace(/^v/i, "");
                    const assets = Array.isArray(data.assets) ? data.assets : [];
                    const exe = assets.find((a) => /\.exe$/i.test(a.name || ""));
                    resolve({
                        available: Boolean(tag) && compareVersions(tag, APP_VERSION) > 0,
                        currentVersion: APP_VERSION,
                        latestVersion: tag || APP_VERSION,
                        tag: data.tag_name || `v${APP_VERSION}`,
                        exeUrl: exe?.browser_download_url || "",
                        htmlUrl: data.html_url || `https://github.com/${config.repo}/releases/latest`
                    });
                } catch {
                    resolve({ available: false, currentVersion: APP_VERSION, latestVersion: APP_VERSION });
                }
            });
        });
        req.on("error", () => resolve({ available: false, currentVersion: APP_VERSION, latestVersion: APP_VERSION }));
        req.setTimeout(6000, () => { req.destroy(); resolve({ available: false, currentVersion: APP_VERSION, latestVersion: APP_VERSION }); });
    });
}

function downloadAndSwapExe(url) {
    if (!url || !/^https:\/\//i.test(url)) return false;
    const isPortable = Boolean(process.env.PORTABLE_EXECUTABLE_FILE);
    const currentExe = process.env.PORTABLE_EXECUTABLE_FILE || process.execPath;
    if (!isPortable && !app.isPackaged) {
        shell.openExternal(url);
        return true;
    }
    const tmpExe = path.join(os.tmpdir(), "APHYN-LIES-Update.exe");
    const file = fs.createWriteStream(tmpExe);
    const follow = (targetUrl, hops = 0) => {
        if (hops > 5) return;
        https.get(targetUrl, { headers: { "User-Agent": `AphynLiesDesktop/${APP_VERSION}` } }, (res) => {
            if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
                follow(res.headers.location, hops + 1);
                return;
            }
            res.pipe(file);
            file.on("finish", () => {
                file.close(() => {
                    const ps1 = path.join(os.tmpdir(), "aphyn_update_swap.ps1");
                    const script = `Start-Sleep -Seconds 2\nCopy-Item -Path "${tmpExe}" -Destination "${currentExe}" -Force\nStart-Process -FilePath "${currentExe}"\nRemove-Item -Path "${tmpExe}" -Force -ErrorAction SilentlyContinue\nRemove-Item -Path "${ps1}" -Force -ErrorAction SilentlyContinue\n`;
                    fs.writeFileSync(ps1, script, "utf8");
                    spawn("powershell.exe", ["-NoProfile", "-WindowStyle", "Hidden", "-ExecutionPolicy", "Bypass", "-File", ps1], {
                        detached: true, stdio: "ignore"
                    }).unref();
                    app.quit();
                });
            });
        }).on("error", () => shell.openExternal(url));
    };
    follow(url);
    return true;
}

function registerOfflineProtocol() {
    protocol.handle("aphyn", (request) => {
        try {
            const urlObj = new URL(request.url);
            const rawPath = decodeURIComponent(urlObj.pathname || "/");
            const rel = rawPath === "/" || rawPath === "" ? "index.html" : rawPath.replace(/^\/+/, "");
            const baseResolved = path.resolve(BUNDLED_WWW_DIR);
            const full = path.resolve(baseResolved, rel);
            if (!full.startsWith(baseResolved)) {
                return new Response("Forbidden", { status: 403 });
            }
            if (!fs.existsSync(full) || fs.statSync(full).isDirectory()) {
                return new Response("Not found", { status: 404 });
            }
            const ext = path.extname(full).toLowerCase();
            const contentType = MIME[ext] || "application/octet-stream";
            const stat = fs.statSync(full);
            const range = request.headers.get("range");
            if (range) {
                const m = /bytes=(\d+)-(\d*)/.exec(range);
                if (m) {
                    const start = Math.min(stat.size - 1, parseInt(m[1], 10) || 0);
                    const end = m[2] ? Math.min(stat.size - 1, parseInt(m[2], 10)) : stat.size - 1;
                    const len = Math.max(0, end - start + 1);
                    const buf = Buffer.alloc(len);
                    const fd = fs.openSync(full, "r");
                    try { fs.readSync(fd, buf, 0, len, start); } finally { fs.closeSync(fd); }
                    return new Response(buf, {
                        status: 206,
                        headers: {
                            "Content-Type": contentType,
                            "Content-Range": `bytes ${start}-${end}/${stat.size}`,
                            "Accept-Ranges": "bytes",
                            "Content-Length": String(len),
                            "Access-Control-Allow-Origin": "*"
                        }
                    });
                }
            }
            const data = fs.readFileSync(full);
            return new Response(data, {
                status: 200,
                headers: {
                    "Content-Type": contentType,
                    "Accept-Ranges": "bytes",
                    "Content-Length": String(stat.size),
                    "Access-Control-Allow-Origin": "*"
                }
            });
        } catch (err) {
            return new Response("Error loading asset", { status: 500 });
        }
    });
}

async function loadTargetUrl(win) {
    if (getBetaEnabled()) {
        const betaDir = resolveValidBetaDir();
        if (betaDir) {
            const port = await startLocalBetaServer(betaDir);
            win.loadURL(`http://127.0.0.1:${port}/?native=desktop&beta=1`);
            return { ok: true, mode: "beta", dir: betaDir };
        }
        saveBetaEnabled(false);
        const fallbackUrl = fs.existsSync(path.join(BUNDLED_WWW_DIR, "index.html"))
            ? `${OFFLINE_ORIGIN}/index.html?native=desktop`
            : `${config.pagesUrl}?native=desktop`;
        win.loadURL(fallbackUrl);
        win.webContents.once("did-finish-load", () => {
            win.webContents.executeJavaScript(`setTimeout(() => window.__aphynGame?.ui?.toast?.(${JSON.stringify(BETA_DENIED_MSG)}), 1200);`).catch(() => {});
        });
        return { ok: false, error: BETA_DENIED_MSG };
    }
    stopLocalBetaServer();
    if (fs.existsSync(path.join(BUNDLED_WWW_DIR, "index.html"))) {
        win.loadURL(`${OFFLINE_ORIGIN}/index.html?native=desktop`);
        return { ok: true, mode: "offline" };
    }
    win.loadURL(`${config.pagesUrl}?native=desktop`);
    return { ok: true, mode: "release" };
}

function createWindow() {
    mainWin = new BrowserWindow({
        width: 1280,
        height: 720,
        minWidth: 640,
        minHeight: 360,
        title: "APHYN LIES",
        backgroundColor: "#08090c",
        icon: path.join(__dirname, "icon.ico"),
        autoHideMenuBar: true,
        webPreferences: {
            preload: path.join(__dirname, "preload.js"),
            contextIsolation: true,
            nodeIntegration: false,
            backgroundThrottling: false
        }
    });
    mainWin.setMenuBarVisibility(false);
    mainWin.webContents.setUserAgent(`${mainWin.webContents.getUserAgent()} AphynLiesNative/${APP_VERSION} (Windows)`);

    mainWin.webContents.on("before-input-event", (event, input) => {
        if (input.type === "keyDown" && input.key === "F11") {
            mainWin.setFullScreen(!mainWin.isFullScreen());
            event.preventDefault();
        }
    });

    mainWin.webContents.setWindowOpenHandler(({ url }) => {
        if (/^https?:\/\//i.test(url)) shell.openExternal(url);
        return { action: "deny" };
    });

    loadTargetUrl(mainWin);
    mainWin.on("closed", () => { mainWin = null; });
}

ipcMain.on("aphyn:getBetaSync", (ev) => { ev.returnValue = getBetaEnabled() && Boolean(resolveValidBetaDir()); });
ipcMain.handle("aphyn:setBeta", async (_ev, enabled) => {
    if (enabled) {
        const dir = resolveValidBetaDir();
        if (!dir) return { ok: false, error: BETA_DENIED_MSG };
        saveBetaEnabled(true);
        if (mainWin) await loadTargetUrl(mainWin);
        return { ok: true, dir };
    }
    saveBetaEnabled(false);
    if (mainWin) await loadTargetUrl(mainWin);
    return { ok: true };
});
ipcMain.handle("aphyn:checkUpdate", () => fetchLatestRelease());
ipcMain.handle("aphyn:installUpdate", (_ev, url) => downloadAndSwapExe(url));
ipcMain.on("aphyn:presence", (_ev, data) => { rpc?.setActivity(data); });

app.whenReady().then(() => {
    registerOfflineProtocol();
    rpc = new DiscordRPC(config.discordClientId);
    rpc.start();
    rpc.setActivity({ details: "En el menú principal", state: "Listo para descender" });
    createWindow();
});

app.on("window-all-closed", () => {
    stopLocalBetaServer();
    rpc?.destroy();
    app.quit();
});
