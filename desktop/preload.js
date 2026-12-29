const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("APHYN_NATIVE", {
    isNative: true,
    platform: "windows",
    version: process.env.APHYN_VERSION || "4.6.0",
    isBetaMode: () => ipcRenderer.sendSync("aphyn:getBetaSync"),
    setBetaMode: (enabled) => ipcRenderer.invoke("aphyn:setBeta", Boolean(enabled)),
    checkUpdate: () => ipcRenderer.invoke("aphyn:checkUpdate"),
    installUpdate: (url) => ipcRenderer.invoke("aphyn:installUpdate", String(url || "")),
    setPresence: (data) => ipcRenderer.send("aphyn:presence", data || {})
});
