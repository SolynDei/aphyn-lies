// Modular Media Playback Helpers for GameAudio (Timeline Score Track + Synced Voiced MP3 Clips)
// Extracted cleanly from js/engine/audio.js so the core Web Audio lookahead engine stays concise.

export function syncTimelineVolume(audio) {
    if (!audio.timelineAudio || audio.timelineAudio._fadingOut) return;
    const effective = audio.enabled && !audio.focusMuted
        ? audio.volume * (audio.musicVolume ?? 0.78) * audio.timelineBaseVol * audio.timelineDuckMult
        : 0;
    try {
        audio.timelineAudio.volume = Math.max(0, Math.min(1, effective));
    } catch {}
}

export function setTimelineDuck(audio, target) {
    audio.timelineDuckTarget = Math.max(0.2, Math.min(1.0, target));
    if (!audio.timelineAudio) {
        audio.timelineDuckMult = audio.timelineDuckTarget;
        return;
    }
    if (audio._timelineDuckTimer) clearInterval(audio._timelineDuckTimer);
    audio._timelineDuckTimer = setInterval(() => {
        const diff = audio.timelineDuckTarget - audio.timelineDuckMult;
        if (Math.abs(diff) < 0.015) {
            audio.timelineDuckMult = audio.timelineDuckTarget;
            syncTimelineVolume(audio);
            clearInterval(audio._timelineDuckTimer);
            audio._timelineDuckTimer = null;
            return;
        }
        audio.timelineDuckMult += diff * 0.22;
        syncTimelineVolume(audio);
    }, 24);
}

export function preloadTimelineTrack(audio, src) {
    if (!src || typeof Audio === "undefined") return;
    if (audio._timelinePreload?.src === src) return;
    try {
        const el = new Audio(src);
        el.preload = "auto";
        el.load();
        audio._timelinePreload = { src, el };
    } catch {}
}

export function playTimelineTrack(audio, src, { startSec = 0, vol = 0.86, fadeInSec = 0.18 } = {}) {
    audio.stopSequencer();
    audio.stopUniqueBgm(0.15);
    stopTimelineTrack(audio, 0.08);
    if (audio.specialAudio) { audio.specialAudio.pause(); audio.specialAudio = null; }
    if (typeof Audio === "undefined" || !src) return;
    try {
        const reused = audio._timelinePreload?.src === src ? audio._timelinePreload.el : null;
        const el = reused || new Audio(src);
        if (reused) audio._timelinePreload = null;
        el._fadingOut = false;
        el.loop = false;
        el.preload = "auto";
        audio.timelineAudio = el;
        audio.timelineBaseVol = Math.max(0.1, Math.min(1.4, Number(vol) || 0.86));
        audio.timelineDuckMult = 1.0;
        audio.timelineDuckTarget = 1.0;

        const seekAndPlay = () => {
            if (audio.timelineAudio !== el) return;
            if (startSec > 0.05 && (!Number.isFinite(el.duration) || el.duration > startSec + 0.2)) {
                try { el.currentTime = startSec; } catch {}
            }
            const target = audio.enabled && !audio.focusMuted
                ? Math.max(0, Math.min(1, audio.volume * audio.timelineBaseVol))
                : 0;
            if (fadeInSec > 0.02 && target > 0) {
                el.volume = 0;
                if (audio.enabled && !audio.focusMuted) {
                    el.play().then(() => {
                        if (audio.timelineAudio === el && !el._fadingOut) {
                            audio.fadeAudio(el, 0, target, fadeInSec, () => syncTimelineVolume(audio));
                        }
                    }).catch(() => {});
                }
            } else {
                syncTimelineVolume(audio);
                if (audio.enabled && !audio.focusMuted) el.play().catch(() => {});
            }
        };

        if (el.readyState >= 1) seekAndPlay();
        else el.addEventListener("loadedmetadata", seekAndPlay, { once: true });
        if (audio.enabled && !audio.focusMuted && el.readyState < 1) el.play().catch(() => {});
    } catch {}
}

export function seekTimelineTrack(audio, sec) {
    const el = audio.timelineAudio;
    if (!el || !Number.isFinite(sec)) return;
    try {
        const safe = Math.max(0, Number.isFinite(el.duration) ? Math.min(el.duration - 0.05, sec) : sec);
        el.currentTime = safe;
    } catch {}
}

export function getTimelineTime(audio) {
    const el = audio.timelineAudio;
    if (!el || el._fadingOut || el.paused || el.ended) return null;
    const t = Number(el.currentTime);
    return Number.isFinite(t) && t >= 0 ? t : null;
}

export function stopTimelineTrack(audio, fadeSec = 0.25) {
    if (audio._timelineDuckTimer) {
        clearInterval(audio._timelineDuckTimer);
        audio._timelineDuckTimer = null;
    }
    if (!audio.timelineAudio) return;
    const old = audio.timelineAudio;
    old._fadingOut = true;
    audio.timelineAudio = null;
    if (fadeSec > 0.04 && old.volume > 0.01 && !old.paused) {
        audio.fadeAudio(old, old.volume, 0, fadeSec, () => {
            try { old.pause(); old.src = ""; } catch {}
        });
    } else {
        try { old.pause(); old.src = ""; } catch {}
    }
}

export function preloadVoiceClips(audio, srcs = []) {
    if (typeof fetch !== "function" || !Array.isArray(srcs)) return;
    for (const src of srcs) {
        if (!src || audio._voiceCache.has(src)) continue;
        audio._voiceCache.set(src, null);
        fetch(src)
            .then((r) => (r.ok ? r.arrayBuffer() : null))
            .then((ab) => {
                if (!ab) { audio._voiceCache.delete(src); return null; }
                if (audio.ctx && typeof audio.ctx.decodeAudioData === "function") {
                    return audio.ctx.decodeAudioData(ab.slice(0))
                        .then((buf) => { audio._voiceCache.set(src, { buffer: buf, raw: null }); })
                        .catch(() => { audio._voiceCache.set(src, { buffer: null, raw: ab }); });
                }
                audio._voiceCache.set(src, { buffer: null, raw: ab });
                return null;
            })
            .catch(() => { audio._voiceCache.delete(src); });
    }
}

export function stopVoiceClip(audio) {
    const cur = audio._activeVoice;
    audio._activeVoice = null;
    if (!cur) return;
    try { cur.stop(); } catch {}
}

export function stopVocalReaction(audio) {
    const cur = audio._activeReaction;
    audio._activeReaction = null;
    if (!cur) return;
    try { cur.stop(); } catch {}
}

// Lightweight dry Zelda-style vocal reaction playback:
// Routed through voiceBus (respects Voces slider), NO radio static/click, NO voiceLock,
// and strictly separate from _activeVoice so story voice lines never collide.
export function playVocalReaction(audio, src, { volMult = 0.60, onEnded = null } = {}) {
    stopVocalReaction(audio);
    if (!audio.enabled || !src) { onEnded?.(); return null; }
    audio.unlock();
    let stopped = false;
    let finished = false;
    let srcNode = null;
    let gainNode = null;
    let el = null;

    const finishOnce = () => {
        if (finished || stopped) return;
        finished = true;
        if (audio._activeReaction === handle) audio._activeReaction = null;
        onEnded?.();
    };
    const handle = {
        stop: () => {
            if (stopped) return;
            stopped = true;
            try { srcNode?.stop(); srcNode?.disconnect(); } catch {}
            try { gainNode?.disconnect(); } catch {}
            try { el?.pause(); } catch {}
            if (audio._activeReaction === handle) audio._activeReaction = null;
        }
    };
    audio._activeReaction = handle;

    const playDecoded = (buf) => {
        if (stopped || !audio.ctx || !audio.voiceBus) { finishOnce(); return; }
        if (audio.ctx.state === "suspended") {
            try { audio.ctx.resume?.().catch?.(() => {}); } catch {}
        }
        srcNode = audio.ctx.createBufferSource();
        srcNode.buffer = buf;
        gainNode = audio.ctx.createGain();
        gainNode.gain.value = Math.max(0, Math.min(1.2, volMult));
        srcNode.connect(gainNode);
        gainNode.connect(audio.voiceBus);
        srcNode.onended = () => finishOnce();
        srcNode.start(audio.ctx.currentTime + 0.01);
    };

    const playHtmlFallback = () => {
        if (stopped || typeof Audio === "undefined") { finishOnce(); return; }
        try {
            el = new Audio(src);
            el.preload = "auto";
            el.volume = Math.max(0, Math.min(1, audio.volume * (audio.voiceVolume ?? 0.90) * Math.min(1.0, volMult)));
            el.addEventListener("ended", finishOnce, { once: true });
            el.addEventListener("error", finishOnce, { once: true });
            el.play().catch(finishOnce);
        } catch {
            finishOnce();
        }
    };

    const cached = audio._voiceCache.get(src);
    if (cached?.buffer && audio.ctx) {
        playDecoded(cached.buffer);
    } else if (cached?.raw && audio.ctx && typeof audio.ctx.decodeAudioData === "function") {
        audio.ctx.decodeAudioData(cached.raw.slice(0))
            .then((buf) => { audio._voiceCache.set(src, { buffer: buf, raw: null }); playDecoded(buf); })
            .catch(playHtmlFallback);
    } else if (typeof fetch === "function" && audio.ctx && typeof audio.ctx.decodeAudioData === "function") {
        fetch(src)
            .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error("fetch"))))
            .then((ab) => audio.ctx.decodeAudioData(ab))
            .then((buf) => { audio._voiceCache.set(src, { buffer: buf, raw: null }); playDecoded(buf); })
            .catch(playHtmlFallback);
    } else {
        playHtmlFallback();
    }
    return handle;
}

export function playRadioClick(audio, isOpen = true) {
    if (!audio.enabled || !audio.ctx || !audio.sfxBus) return;
    const now = audio.ctx.currentTime;
    const osc = audio.ctx.createOscillator();
    const g = audio.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(isOpen ? 1280 : 940, now);
    osc.frequency.exponentialRampToValueAtTime(isOpen ? 860 : 620, now + 0.04);
    g.gain.setValueAtTime(0.028, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    osc.connect(g);
    g.connect(audio.sfxBus);
    osc.start(now);
    osc.stop(now + 0.055);
    audio.noise(isOpen ? 0.085 : 0.06, isOpen ? 0.042 : 0.028, isOpen ? 1900 : 1400, audio.sfxBus, "bandpass");
}

export function playVoiceClip(audio, src, { volMult = 1.0, fallbackDurSec = 5.0, radioStatic = true, onEnded = null } = {}) {
    stopVoiceClip(audio);
    let stopped = false;
    let finished = false;
    let startClock = null;
    let totalDur = Math.max(0.5, Number(fallbackDurSec) || 5.0);
    let srcNode = null;
    let gainNode = null;
    let hissNode = null;
    let hissGain = null;
    let el = null;
    let wallStartMs = performance.now();

    const finishOnce = (playCloseClick = true) => {
        if (finished || stopped) return;
        finished = true;
        if (hissNode) { try { hissNode.stop(); hissNode.disconnect(); } catch {} hissNode = null; }
        if (playCloseClick && radioStatic) playRadioClick(audio, false);
        if (audio._activeVoice === handle) audio._activeVoice = null;
        audio.setVoiceDucking(false);
        onEnded?.();
    };

    const handle = {
        getTime: () => {
            if (srcNode && audio.ctx && startClock !== null) return Math.max(0, audio.ctx.currentTime - startClock);
            if (el && Number.isFinite(el.currentTime) && !el.paused) return Math.max(0, el.currentTime);
            return Math.max(0, (performance.now() - wallStartMs) / 1000);
        },
        getDuration: () => totalDur,
        isFinished: () => finished || stopped,
        stop: () => {
            if (stopped) return;
            stopped = true;
            try { srcNode?.stop(); srcNode?.disconnect(); } catch {}
            try { gainNode?.disconnect(); } catch {}
            try { hissNode?.stop(); hissNode?.disconnect(); } catch {}
            try { hissGain?.disconnect(); } catch {}
            try { el?.pause(); } catch {}
            if (audio._activeVoice === handle) audio._activeVoice = null;
            audio.setVoiceDucking(false);
        }
    };

    if (!audio.enabled || !src) {
        return {
            getTime: () => Math.max(0, (performance.now() - wallStartMs) / 1000),
            getDuration: () => totalDur,
            isFinished: () => (performance.now() - wallStartMs) / 1000 >= totalDur,
            stop: () => { stopped = true; }
        };
    }

    audio.unlock();
    audio._activeVoice = handle;
    audio.setVoiceDucking(true, true);
    if (radioStatic) playRadioClick(audio, true);

    const startHiss = () => {
        if (!radioStatic || !audio.ctx || !audio.voiceBus) return;
        const len = Math.floor(audio.ctx.sampleRate * 1.0);
        const buf = audio.ctx.createBuffer(1, len, audio.ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        const ns = audio.ctx.createBufferSource();
        ns.buffer = buf; ns.loop = true;
        const bp = audio.ctx.createBiquadFilter();
        bp.type = "bandpass"; bp.frequency.value = 1850; bp.Q.value = 1.6;
        const ng = audio.ctx.createGain(); ng.gain.value = 0.014 * volMult;
        ns.connect(bp); bp.connect(ng); ng.connect(audio.voiceBus);
        ns.start(); hissNode = ns; hissGain = ng;
    };

    const playDecoded = (buf) => {
        if (stopped || !audio.ctx || !audio.voiceBus) return;
        if (audio.ctx.state === "suspended") {
            try { audio.ctx.resume?.().catch?.(() => {}); } catch {}
        }
        totalDur = buf.duration || totalDur;
        srcNode = audio.ctx.createBufferSource();
        srcNode.buffer = buf;
        gainNode = audio.ctx.createGain();
        gainNode.gain.value = Math.max(0, Math.min(1.5, volMult));
        srcNode.connect(gainNode); gainNode.connect(audio.voiceBus);
        srcNode.onended = () => finishOnce(true);
        startClock = audio.ctx.currentTime + 0.015;
        wallStartMs = performance.now() + 15;
        srcNode.start(startClock);
        startHiss();
    };

    const playHtmlFallback = () => {
        if (stopped || typeof Audio === "undefined") { finishOnce(false); return; }
        try {
            el = new Audio(src); el.preload = "auto";
            el.volume = Math.max(0, Math.min(1, audio.volume * Math.min(1.0, volMult)));
            el.addEventListener("loadedmetadata", () => {
                if (Number.isFinite(el.duration) && el.duration > 0.2) totalDur = el.duration;
            }, { once: true });
            el.addEventListener("ended", () => finishOnce(true), { once: true });
            el.addEventListener("error", () => finishOnce(false), { once: true });
            wallStartMs = performance.now();
            el.play().catch(() => finishOnce(false));
        } catch {
            finishOnce(false);
        }
    };

    const cached = audio._voiceCache.get(src);
    if (cached?.buffer && audio.ctx) {
        playDecoded(cached.buffer);
    } else if (cached?.raw && audio.ctx && typeof audio.ctx.decodeAudioData === "function") {
        audio.ctx.decodeAudioData(cached.raw.slice(0))
            .then((buf) => { audio._voiceCache.set(src, { buffer: buf, raw: null }); playDecoded(buf); })
            .catch(playHtmlFallback);
    } else if (typeof fetch === "function" && audio.ctx && typeof audio.ctx.decodeAudioData === "function") {
        fetch(src)
            .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error("fetch"))))
            .then((ab) => audio.ctx.decodeAudioData(ab))
            .then((buf) => { audio._voiceCache.set(src, { buffer: buf, raw: null }); playDecoded(buf); })
            .catch(playHtmlFallback);
    } else {
        playHtmlFallback();
    }
    return handle;
}
