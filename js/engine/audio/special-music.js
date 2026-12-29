// Filtered Web Audio Bus for Boss / Special MP3 Tracks (js/engine/audio/special-music.js)
// Routes HTMLMediaElement through: MediaElementSource -> BiquadFilterNode (LPF) -> GainNode -> musicDuckGain
// so boss tracks obey musicVolume, duckBrief(), setVoiceDucking(), live filter sweeps, smooth gain ramps,
// and exact currentTime reading for beat-synced choreography — with graceful fallback when ctx is unavailable.

const mediaSourceCache = new WeakMap();

export function syncSpecialVolume(audio) {
    const el = audio.specialAudio;
    if (!el || el._fadingOut) return;
    const active = audio.enabled && !audio.focusMuted;
    const base = audio.specialBaseVol ?? 0.56;
    const mult = audio.specialGainMult ?? 1.0;
    const musVol = audio.musicVolume ?? 0.78;
    if (el._usingWebAudio && audio._specialGain && audio.ctx) {
        // Master volume, duckBrief() & setVoiceDucking() are already applied downstream on musicBus/musicDuckGain/masterGain!
        const target = active ? Math.max(0, Math.min(1.4, base * mult * 1.45)) : 0;
        try {
            el.volume = 1.0;
            audio._specialGain.gain.setTargetAtTime(target, audio.ctx.currentTime, 0.04);
        } catch {}
    } else {
        const duck = audio._musicDuckFactor ?? 1.0;
        try {
            el.volume = active ? Math.max(0, Math.min(1, audio.volume * musVol * base * mult * duck * 1.45)) : 0;
        } catch {}
    }
}

export function preloadSpecialTrack(audio, src) {
    if (!src || typeof Audio === "undefined") return;
    if (audio._specialPreload?.src === src) return;
    try {
        const el = new Audio(src);
        el.preload = "auto";
        el.load();
        audio._specialPreload = { src, el };
    } catch {}
}

function attachSpecialGraph(audio, el, initialFilterHz, initialGain) {
    if (!audio.ctx || !audio.musicBus || typeof audio.ctx.createMediaElementSource !== "function") {
        el._usingWebAudio = false;
        return false;
    }
    try {
        let srcNode = mediaSourceCache.get(el);
        if (!srcNode) {
            srcNode = audio.ctx.createMediaElementSource(el);
            mediaSourceCache.set(el, srcNode);
        }
        try { srcNode.disconnect(); } catch {}
        const filt = audio.ctx.createBiquadFilter();
        filt.type = "lowpass";
        filt.frequency.value = Math.max(120, Math.min(20000, initialFilterHz));
        filt.Q.value = 0.75;
        const g = audio.ctx.createGain();
        g.gain.value = Math.max(0, Math.min(1.4, initialGain));
        srcNode.connect(filt);
        filt.connect(g);
        g.connect(audio.musicBus);
        audio._specialFilter = filt;
        audio._specialGain = g;
        el._usingWebAudio = true;
        return true;
    } catch {
        el._usingWebAudio = false;
        return false;
    }
}

function detachSpecialGraph(audio) {
    if (audio._specialFilter) {
        try { audio._specialFilter.disconnect(); } catch {}
        audio._specialFilter = null;
    }
    if (audio._specialGain) {
        try { audio._specialGain.disconnect(); } catch {}
        audio._specialGain = null;
    }
}

export function stopSpecialTrack(audio) {
    if (audio._specialFadeTimer) {
        clearInterval(audio._specialFadeTimer);
        audio._specialFadeTimer = null;
    }
    const old = audio.specialAudio;
    audio.specialAudio = null;
    audio._specialSrc = "";
    audio._specialPausedByFocus = false;
    detachSpecialGraph(audio);
    if (old) {
        old._fadingOut = true;
        try { old.pause(); } catch {}
    }
}

export function playSpecialTrack(audio, src, vol = 0.52, opts = {}) {
    audio.stopSequencer();
    audio.stopUniqueBgm(0.28);
    if (audio._specialFadeTimer) {
        clearInterval(audio._specialFadeTimer);
        audio._specialFadeTimer = null;
    }

    const startAt = Math.max(0, Number(opts.startAt) || 0);
    const filterHz = Math.max(120, Math.min(20000, Number(opts.filterHz) || 20000));
    const fadeInSec = Math.max(0, Number(opts.fadeInSec) || 0);
    const targetGainMult = opts.targetGainMult !== undefined ? Math.max(0, Math.min(1.4, Number(opts.targetGainMult))) : 1.0;
    const loop = opts.loop !== false;

    // Seamless reuse if the same track is already playing (e.g., started quietly during intro dialogue!)
    if (audio.specialAudio && audio._specialSrc === src && !audio.specialAudio._fadingOut) {
        audio.specialBaseVol = Math.max(0.05, Math.min(1.0, Number(vol) || 0.56));
        setSpecialMusicFilter(audio, filterHz, Math.max(0.05, fadeInSec || 0.35));
        setSpecialMusicGain(audio, targetGainMult, Math.max(0.05, fadeInSec || 0.35));
        if (audio.enabled && !audio.focusMuted && audio.specialAudio.paused) {
            audio.specialAudio.play().catch(() => {});
        }
        return;
    }

    stopSpecialTrack(audio);
    if (!src || typeof Audio === "undefined") return;

    audio.specialBaseVol = Math.max(0.05, Math.min(1.0, Number(vol) || 0.56));
    audio.specialGainMult = fadeInSec > 0.04 ? 0.02 : targetGainMult;
    audio._specialSrc = src;

    if (!audio.enabled) return;
    audio.unlock?.();

    try {
        const reused = audio._specialPreload?.src === src ? audio._specialPreload.el : null;
        const el = reused || new Audio(src);
        if (reused) audio._specialPreload = null;
        el._fadingOut = false;
        el.loop = loop;
        el.preload = "auto";
        audio.specialAudio = el;

        const baseInitGain = audio.enabled && !audio.focusMuted
            ? audio.specialBaseVol * audio.specialGainMult * 1.45
            : 0;
        attachSpecialGraph(audio, el, filterHz, baseInitGain);

        const applyStart = () => {
            if (audio.specialAudio !== el || el._fadingOut) return;
            if (startAt > 0.02 && (!Number.isFinite(el.duration) || el.duration > startAt + 0.2)) {
                try { el.currentTime = startAt; } catch {}
            }
            syncSpecialVolume(audio);
            if (fadeInSec > 0.04) {
                setSpecialMusicGain(audio, targetGainMult, fadeInSec);
            }
        };

        if (el.readyState >= 1) applyStart();
        else el.addEventListener("loadedmetadata", applyStart, { once: true });

        if (!audio.focusMuted) {
            el.play().then(() => {
                if (audio.specialAudio === el && !el._fadingOut) {
                    syncSpecialVolume(audio);
                    if (fadeInSec > 0.04) setSpecialMusicGain(audio, targetGainMult, fadeInSec);
                }
            }).catch(() => {});
        }
    } catch {}
}

export function setSpecialMusicFilter(audio, hz, rampSec = 0.35) {
    const clamped = Math.max(140, Math.min(20000, Number(hz) || 20000));
    const filt = audio._specialFilter;
    if (!filt || !audio.ctx) return;
    const now = audio.ctx.currentTime;
    const tau = Math.max(0.025, rampSec * 0.32);
    try {
        filt.frequency.cancelScheduledValues(now);
        filt.frequency.setTargetAtTime(clamped, now, tau);
    } catch {}
}

export function setSpecialMusicGain(audio, mult, rampSec = 0.35) {
    const clamped = Math.max(0, Math.min(1.4, Number(mult)));
    if (!Number.isFinite(clamped)) return;
    audio.specialGainMult = clamped;
    const el = audio.specialAudio;
    if (!el || el._fadingOut) return;
    if (el._usingWebAudio && audio._specialGain && audio.ctx) {
        const active = audio.enabled && !audio.focusMuted;
        const target = active ? Math.max(0, Math.min(1.4, (audio.specialBaseVol ?? 0.56) * clamped * 1.45)) : 0;
        const now = audio.ctx.currentTime;
        const tau = Math.max(0.025, rampSec * 0.32);
        try {
            audio._specialGain.gain.cancelScheduledValues(now);
            audio._specialGain.gain.setTargetAtTime(target, now, tau);
        } catch {}
        return;
    }
    if (audio._specialFadeTimer) clearInterval(audio._specialFadeTimer);
    const startVol = el.volume;
    const endVol = audio.enabled && !audio.focusMuted
        ? Math.max(0, Math.min(1, audio.volume * (audio.musicVolume ?? 0.78) * (audio.specialBaseVol ?? 0.56) * clamped * (audio._musicDuckFactor ?? 1) * 1.45))
        : 0;
    const steps = Math.max(3, Math.round(Math.max(0.06, rampSec) * 30));
    let cur = 0;
    audio._specialFadeTimer = setInterval(() => {
        if (audio.specialAudio !== el || el._fadingOut) {
            clearInterval(audio._specialFadeTimer);
            audio._specialFadeTimer = null;
            return;
        }
        cur++;
        const u = Math.min(1, cur / steps);
        try { el.volume = Math.max(0, Math.min(1, startVol + (endVol - startVol) * u)); } catch {}
        if (u >= 1) {
            clearInterval(audio._specialFadeTimer);
            audio._specialFadeTimer = null;
        }
    }, Math.max(16, Math.round((Math.max(0.06, rampSec) * 1000) / steps)));
}

export function fadeStopSpecialTrack(audio, fadeSec = 0.9, endFilterHz = 220) {
    const old = audio.specialAudio;
    if (!old) return;
    old._fadingOut = true;
    const dur = Math.max(0.12, Number(fadeSec) || 0.9);
    setSpecialMusicFilter(audio, endFilterHz, dur * 0.85);
    if (old._usingWebAudio && audio._specialGain && audio.ctx) {
        const now = audio.ctx.currentTime;
        try {
            audio._specialGain.gain.cancelScheduledValues(now);
            audio._specialGain.gain.setTargetAtTime(0.0001, now, dur * 0.28);
        } catch {}
        setTimeout(() => {
            if (audio.specialAudio === old) {
                stopSpecialTrack(audio);
            } else {
                try { old.pause(); } catch {}
            }
        }, Math.round(dur * 1050));
    } else {
        audio.fadeAudio?.(old, old.volume, 0, dur, () => {
            try { old.pause(); } catch {}
            if (audio.specialAudio === old) {
                audio.specialAudio = null;
                audio._specialSrc = "";
            }
        });
    }
}

export function getSpecialMusicTime(audio) {
    const el = audio?.specialAudio;
    if (!el || el._fadingOut || el.paused || el.ended) return null;
    const t = Number(el.currentTime);
    return Number.isFinite(t) && t >= 0 ? t : null;
}
