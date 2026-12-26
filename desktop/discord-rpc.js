// Zero-Dependency Native Windows Discord Rich Presence IPC Client (\\.\pipe\discord-ipc-0..9)
// Automatically connects if Discord desktop is running and config.discordClientId is provided.

const net = require("net");
const crypto = require("crypto");

class DiscordRPC {
    constructor(clientId = "") {
        this.clientId = String(clientId || "").trim();
        this.socket = null;
        this.connected = false;
        this.connecting = false;
        this.startTimestamp = Math.floor(Date.now() / 1000);
        this.pendingActivity = null;
        this.retryTimer = null;
    }

    start() {
        if (!/^\d{15,22}$/.test(this.clientId)) return; // Silently skip until real Discord App ID is set
        this._connectNext(0);
    }

    _connectNext(idx) {
        if (this.connected || this.connecting || idx > 9) {
            if (!this.connected && idx > 9) this._scheduleRetry();
            return;
        }
        this.connecting = true;
        const pipePath = process.platform === "win32"
            ? `\\\\.\\pipe\\discord-ipc-${idx}`
            : `/tmp/discord-ipc-${idx}`;

        const sock = net.createConnection(pipePath);
        sock.once("connect", () => {
            this.socket = sock;
            this.connecting = false;
            this._send(0, { v: 1, client_id: this.clientId });
            sock.on("data", (buf) => this._handleData(buf));
            sock.on("close", () => this._onDisconnect());
            sock.on("error", () => {});
        });
        sock.once("error", () => {
            this.connecting = false;
            sock.destroy();
            this._connectNext(idx + 1);
        });
    }

    _handleData(buf) {
        if (buf.length < 8) return;
        const op = buf.readInt32LE(0);
        const len = buf.readInt32LE(4);
        if (op === 1 && buf.length >= 8 + len) {
            try {
                const payload = JSON.parse(buf.slice(8, 8 + len).toString("utf8"));
                if (payload.cmd === "DISPATCH" && payload.evt === "READY") {
                    this.connected = true;
                    if (this.pendingActivity) this.setActivity(this.pendingActivity);
                }
            } catch {}
        }
    }

    _onDisconnect() {
        this.connected = false;
        this.connecting = false;
        this.socket = null;
        this._scheduleRetry();
    }

    _scheduleRetry() {
        if (this.retryTimer || !/^\d{15,22}$/.test(this.clientId)) return;
        this.retryTimer = setTimeout(() => {
            this.retryTimer = null;
            this._connectNext(0);
        }, 15000);
    }

    _send(op, obj) {
        if (!this.socket || this.socket.destroyed) return;
        const data = Buffer.from(JSON.stringify(obj), "utf8");
        const header = Buffer.alloc(8);
        header.writeInt32LE(op, 0);
        header.writeInt32LE(data.length, 4);
        try { this.socket.write(Buffer.concat([header, data])); } catch {}
    }

    setActivity({ details = "En el menú principal", state = "Aphyn Lies", smallImageKey = "" } = {}) {
        this.pendingActivity = { details, state, smallImageKey };
        if (!this.connected) return;
        const activity = {
            details: String(details).slice(0, 128),
            state: String(state).slice(0, 128),
            timestamps: { start: this.startTimestamp },
            assets: {
                large_image: "aphyn_logo",
                large_text: "APHYN LIES"
            }
        };
        if (smallImageKey) {
            activity.assets.small_image = String(smallImageKey);
            activity.assets.small_text = String(details).slice(0, 64);
        }
        this._send(1, {
            cmd: "SET_ACTIVITY",
            args: { pid: process.pid, activity },
            nonce: crypto.randomUUID ? crypto.randomUUID() : String(Date.now())
        });
    }

    destroy() {
        if (this.retryTimer) { clearTimeout(this.retryTimer); this.retryTimer = null; }
        if (this.socket) { try { this.socket.destroy(); } catch {} this.socket = null; }
        this.connected = false;
    }
}

module.exports = { DiscordRPC };
