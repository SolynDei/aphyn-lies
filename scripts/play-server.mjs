// APHYN LIES — Persistent Local Test Server (scripts/play-server.mjs)
// 1. Always binds to fixed port http://127.0.0.1:4173/ so browser localStorage never resets between runs.
// 2. Mirrors save keys into gitignored .local-save.json so progress survives port changes, cache clears, and updates.
// 3. Reuses an already-running instance on 4173 instead of opening random ports.

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";

const ROOT = process.cwd();
const SAVE_FILE = path.join(ROOT, ".local-save.json");
const SAVE_TMP = path.join(ROOT, ".local-save.json.tmp");
const PORT_START = Number(process.env.PORT) || 4173;
const PORT_END = PORT_START + 10;
const PING_TEXT = "aphyn-lies-local-server";

const MIME = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".mjs": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".svg": "image/svg+xml",
    ".webp": "image/webp",
    ".ico": "image/x-icon",
    ".mp3": "audio/mpeg",
    ".wav": "audio/wav",
    ".ogg": "audio/ogg",
    ".md": "text/plain; charset=utf-8"
};

const SAVE_SYNC_SNIPPET = `<script>
(() => {
    const SAVE_KEY = "aphyn_lies_save_v1";
    const PROLOGUE_KEY = "aphyn_lies_prologue_cleared_v1";
    const DEBUG_KEY = "aphyn_lies_debug_unlocked_v1";
    const TS_KEY = "aphyn_lies_local_ts";
    const rawSet = localStorage.setItem.bind(localStorage);
    const rawRemove = localStorage.removeItem.bind(localStorage);
    const pushSnapshot = (ts = Date.now()) => {
        try {
            rawSet(TS_KEY, String(ts));
            const payload = JSON.stringify({
                ts,
                save: localStorage.getItem(SAVE_KEY),
                prologue: localStorage.getItem(PROLOGUE_KEY),
                debugUnlocked: localStorage.getItem(DEBUG_KEY)
            });
            fetch("/__local_save", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: payload,
                keepalive: true
            }).catch(() => {});
        } catch {}
    };
    try {
        const xhr = new XMLHttpRequest();
        xhr.open("GET", "/__local_save", false);
        xhr.send(null);
        if (xhr.status === 200 && xhr.responseText) {
            const disk = JSON.parse(xhr.responseText);
            const localSave = localStorage.getItem(SAVE_KEY);
            const localTs = Number(localStorage.getItem(TS_KEY)) || 0;
            const diskTs = Number(disk?.ts) || 0;
            if (disk && (disk.save || disk.debugUnlocked) && (!localSave || diskTs > localTs)) {
                if (disk.save) rawSet(SAVE_KEY, disk.save);
                if (disk.prologue === "1") rawSet(PROLOGUE_KEY, "1");
                if (disk.debugUnlocked === "1") rawSet(DEBUG_KEY, "1");
                else if (disk.debugUnlocked === null) rawRemove(DEBUG_KEY);
                rawSet(TS_KEY, String(diskTs || Date.now()));
            } else if ((localSave || localStorage.getItem(DEBUG_KEY)) && (!disk?.save || localTs > diskTs)) {
                pushSnapshot(localTs || Date.now());
            }
        } else if (localStorage.getItem(SAVE_KEY) || localStorage.getItem(DEBUG_KEY)) {
            pushSnapshot(Number(localStorage.getItem(TS_KEY)) || Date.now());
        }
    } catch {}
    localStorage.setItem = (k, v) => {
        rawSet(k, v);
        if (k === SAVE_KEY || k === PROLOGUE_KEY || k === DEBUG_KEY) pushSnapshot(Date.now());
    };
    localStorage.removeItem = (k) => {
        rawRemove(k);
        if (k === SAVE_KEY || k === PROLOGUE_KEY || k === DEBUG_KEY) pushSnapshot(Date.now());
    };
})();
</script>`;

function openBrowser(url) {
    if (process.env.NO_OPEN) return;
    console.log("Abriendo navegador...");
    spawn("cmd", ["/c", "start", "", url], { detached: true, stdio: "ignore" }).unref();
}

function checkExistingServer(port) {
    return new Promise((resolve) => {
        const req = http.get({ host: "127.0.0.1", port, path: "/__aphyn_ping", timeout: 400 }, (res) => {
            let body = "";
            res.setEncoding("utf8");
            res.on("data", (chunk) => { body += chunk; });
            res.on("end", () => resolve(res.statusCode === 200 && body.trim() === PING_TEXT));
        });
        req.on("error", () => resolve(false));
        req.on("timeout", () => { req.destroy(); resolve(false); });
    });
}

function createServer() {
    return http.createServer((req, res) => {
        let u = (req.url || "/").split("?")[0];
        try { u = decodeURIComponent(u); } catch {}

        if (u === "/__aphyn_ping") {
            res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" });
            res.end(PING_TEXT);
            return;
        }

        if (u === "/__local_save") {
            if (req.method === "GET") {
                fs.readFile(SAVE_FILE, "utf8", (err, data) => {
                    if (err || !data) {
                        res.writeHead(204, { "Cache-Control": "no-store" });
                        res.end();
                        return;
                    }
                    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
                    res.end(data);
                });
                return;
            }
            if (req.method === "POST") {
                let raw = "";
                let tooBig = false;
                req.setEncoding("utf8");
                req.on("data", (chunk) => {
                    raw += chunk;
                    if (raw.length > 2 * 1024 * 1024) {
                        tooBig = true;
                        req.destroy();
                    }
                });
                req.on("end", () => {
                    if (tooBig) {
                        res.writeHead(413);
                        res.end("Payload too large");
                        return;
                    }
                    try {
                        const parsed = JSON.parse(raw);
                        if (!parsed || typeof parsed !== "object") throw new Error("Invalid JSON");
                        fs.writeFileSync(SAVE_TMP, JSON.stringify(parsed, null, 2), "utf8");
                        fs.renameSync(SAVE_TMP, SAVE_FILE);
                        res.writeHead(200, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
                        res.end('{"ok":true}');
                    } catch {
                        res.writeHead(400);
                        res.end("Invalid save payload");
                    }
                });
                return;
            }
            res.writeHead(405);
            res.end("Method Not Allowed");
            return;
        }

        if (u === "/") u = "/index.html";
        const fp = path.resolve(ROOT, "." + u);
        if (!fp.startsWith(ROOT + path.sep) && fp !== ROOT) {
            res.writeHead(403);
            res.end("Forbidden");
            return;
        }

        fs.readFile(fp, (err, data) => {
            if (err) {
                res.writeHead(404);
                res.end("Not Found");
                return;
            }
            const ext = path.extname(fp).toLowerCase();
            if (ext === ".html" && u === "/index.html") {
                const html = data.toString("utf8");
                const injected = html.includes("</head>")
                    ? html.replace("</head>", `${SAVE_SYNC_SNIPPET}\n</head>`)
                    : `${SAVE_SYNC_SNIPPET}\n${html}`;
                res.writeHead(200, { "Content-Type": MIME[ext], "Cache-Control": "no-store" });
                res.end(injected);
                return;
            }
            res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream", "Cache-Control": "no-store" });
            res.end(data);
        });
    });
}

function tryListen(srv, port) {
    return new Promise((resolve) => {
        const onErr = (err) => {
            srv.off("listening", onOk);
            resolve({ ok: false, err });
        };
        const onOk = () => {
            srv.off("error", onErr);
            resolve({ ok: true });
        };
        srv.once("error", onErr);
        srv.once("listening", onOk);
        srv.listen(port, "127.0.0.1");
    });
}

async function main() {
    for (let port = PORT_START; port <= PORT_END; port++) {
        if (await checkExistingServer(port)) {
            const url = `http://127.0.0.1:${port}/`;
            console.log(`APHYN LIES ya estaba corriendo en: ${url}`);
            console.log("Tu progreso local sigue protegido en .local-save.json.");
            openBrowser(url);
            return;
        }
        const srv = createServer();
        const res = await tryListen(srv, port);
        if (res.ok) {
            const url = `http://127.0.0.1:${port}/`;
            console.log(`Servidor fijo activo en: ${url}`);
            console.log("Guardado local protegido en: .local-save.json (no se borra al actualizar ni al reiniciar).");
            if (port !== PORT_START) {
                console.log(`[Nota] El puerto ${PORT_START} estaba ocupado por otro programa; se uso ${port} y se sincroniza el mismo guardado.`);
            }
            openBrowser(url);
            return;
        }
    }
    console.error(`[ERROR] No se encontro un puerto libre entre ${PORT_START} y ${PORT_END}.`);
    process.exit(1);
}

main();
