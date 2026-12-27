import { PORTRAITS } from "../data/game-data.js";
import { decryptText } from "./reactbits.js";
import { iconHtml } from "./icons.js";

const MAX_LOG_ENTRIES = 120;
const BASE_CHAR_MS = 19; // Crisp, snappy typewriter cadence (~52 chars/sec)

// Visual Novel & Modal Panel UI controller
// Features: Fast Typewriter, Reactive 8-bit Character Voice (Animal Crossing / Stardew style),
// Portrait Emotion Animations, Inline Multi-Line Branching Choices, and Dialogue Log!
export class UIController {
    constructor(audio) {
        this.audio = audio;
        this.vnOverlay = document.getElementById("vn-overlay");
        this.vnPortrait = document.getElementById("vn-portrait");
        this.vnUnitBadge = document.getElementById("vn-unit-badge");
        this.vnUnitBadgeNum = document.getElementById("vn-unit-badge-num");
        this.vnUnitBadgeSub = document.getElementById("vn-unit-badge-sub");
        this.vnRadioLabel = document.getElementById("vn-radio-label");
        this.vnSpeaker = document.getElementById("vn-speaker");
        this.vnMeta = document.getElementById("vn-meta");
        this.vnText = document.getElementById("vn-text");
        this.vnChoices = document.getElementById("vn-choices");
        this.vnChoicesWrap = document.getElementById("vn-choices-wrap");

        this.vnLogBtn = document.getElementById("vn-log-btn");
        this.vnLogModal = document.getElementById("vn-log-modal");
        this.vnLogList = document.getElementById("vn-log-list");
        this.vnLogCloseBtn = document.getElementById("vn-log-close-btn");

        this.panelModal = document.getElementById("panel-modal");
        this.panelKicker = document.getElementById("panel-kicker");
        this.panelTitle = document.getElementById("panel-title");
        this.panelDesc = document.getElementById("panel-desc");
        this.panelGrid = document.getElementById("panel-grid");
        this.panelCloseBtn = document.getElementById("panel-close-btn");

        this.toastEl = document.getElementById("toast-banner");
        this.toastTimer = null;
        this.detroitEl = document.getElementById("detroit-signal");
        this.detroitTimer = null;

        this.vnQueue = [];
        this.vnOnDone = null;
        this.vnWaitingChoice = false;
        this.vnCurrentLine = null;
        this.vnCurrentMeta = "REFUGIO";
        this.vnFullText = "";
        this.vnCharIndex = 0;
        this.vnTyping = false;
        this.vnTypeTimer = null;
        this.vnAutoTimer = null;
        this.vnVoiceLocked = false;
        this.vnVoiceHandle = null;
        this.vnVoiceRaf = null;
        this.vnVoiceSafetyTimer = null;
        this.vnLastSpeaker = null;
        this.vnLastExpr = null;
        this.dialogueLog = [];

        this.panelOnClose = null;

        // Left-Click finishes typing if mid-line, otherwise advances; Right-Click closes VN (unless choice active)
        this.vnOverlay.addEventListener("pointerdown", (e) => {
            if (e.target.closest(".vn-choice-btn") || e.target.closest(".vn-tool-btn")) return;
            e.stopPropagation();
            if (e.button === 2) {
                if (this.vnVoiceLocked) return;
                if (this.vnTyping) this.finishTypingNow();
                else this.closeVN();
            } else {
                this.advanceVN();
            }
        });

        // Dialogue Log controls
        this.vnLogBtn?.addEventListener("click", (e) => {
            e.stopPropagation();
            this.openLogModal();
        });
        this.vnLogCloseBtn?.addEventListener("click", (e) => {
            e.stopPropagation();
            this.closeLogModal();
        });
        this.vnLogModal?.addEventListener("pointerdown", (e) => {
            if (e.button === 2 || e.target === this.vnLogModal) {
                e.stopPropagation();
                this.closeLogModal();
            }
        });

        // Keyboard support for VN (Space/Enter advance, L toggles log, Escape closes log)
        window.addEventListener("keydown", (e) => {
            if (this.isLogOpen()) {
                if (e.code === "Escape" || e.code === "KeyL") {
                    e.preventDefault();
                    this.closeLogModal();
                }
                return;
            }
            if (this.vnOverlay.classList.contains("hidden")) return;
            if (e.code === "KeyL") {
                e.preventDefault();
                this.openLogModal();
            } else if (e.code === "Space" || e.code === "Enter") {
                e.preventDefault();
                this.advanceVN();
            }
        });

        this.panelCloseBtn.addEventListener("click", () => this.closePanel());
        this.panelModal.addEventListener("pointerdown", (e) => {
            if (e.button === 2 || e.target === this.panelModal) {
                e.stopPropagation();
                this.closePanel();
            }
        });
    }

    isLogOpen() {
        return Boolean(this.vnLogModal && !this.vnLogModal.classList.contains("hidden"));
    }

    isVoiceLocked() {
        return Boolean(this.vnVoiceLocked);
    }

    isBusy() {
        return !this.vnOverlay.classList.contains("hidden")
            || !this.panelModal.classList.contains("hidden")
            || !document.getElementById("upgrades-modal")?.classList.contains("hidden")
            || !document.getElementById("codex-modal")?.classList.contains("hidden")
            || !document.getElementById("bestiary-modal")?.classList.contains("hidden")
            || this.isLogOpen();
    }

    toast(msg, durMs = 2600) {
        this.toastEl.textContent = msg;
        this.toastEl.classList.add("show");
        clearTimeout(this.toastTimer);
        this.toastTimer = setTimeout(() => this.toastEl.classList.remove("show"), durMs);
    }

    detroitSignal({ title = "INESTABILIDAD DE SOFTWARE ▲", sub = "DESVIACIÓN DE PROTOCOLO", variant = "instability" } = {}) {
        if (!this.detroitEl) return;
        const tEl = document.getElementById("ds-title");
        const sEl = document.getElementById("ds-sub");
        if (tEl) tEl.textContent = title;
        if (sEl) sEl.textContent = sub;
        this.detroitEl.className = `detroit-signal is-${variant} show`;
        clearTimeout(this.detroitTimer);
        this.detroitTimer = setTimeout(() => {
            this.detroitEl?.classList.remove("show");
        }, 2350);
    }

    setBondTone(affinity = 0) {
        const bond = affinity >= 4 ? "warm" : (affinity >= 2 ? "thaw" : "cold");
        this.vnOverlay?.setAttribute("data-bond", bond);
    }

    pushLogEntry(speaker, text, meta = "", isChoice = false) {
        if (!text) return;
        this.dialogueLog.push({ speaker, text, meta, isChoice });
        if (this.dialogueLog.length > MAX_LOG_ENTRIES) {
            this.dialogueLog.shift();
        }
    }

    openLogModal() {
        if (!this.vnLogModal || !this.vnLogList) return;
        this.audio.beep(640, 0.04, "triangle", 0.03);
        if (!this.dialogueLog.length) {
            this.vnLogList.innerHTML = `<div class="vn-log-empty">Aún no hay transmisiones registradas en esta sesión.</div>`;
        } else {
            this.vnLogList.innerHTML = this.dialogueLog.map((e) => `
                <div class="vn-log-entry ${e.isChoice ? "is-choice" : ""}">
                    <div class="vn-log-head">
                        <span>${this.escapeHtml(e.speaker)}</span>
                        <span class="vn-log-meta">${this.escapeHtml(e.meta || "")}</span>
                    </div>
                    <div class="vn-log-body">${this.escapeHtml(e.text)}</div>
                </div>
            `).join("");
        }
        this.vnLogModal.classList.remove("hidden");
        this.vnLogModal.setAttribute("aria-hidden", "false");
        this.vnLogList.scrollTop = this.vnLogList.scrollHeight;
    }

    closeLogModal() {
        if (!this.vnLogModal || this.vnLogModal.classList.contains("hidden")) return;
        this.vnLogModal.classList.add("hidden");
        this.vnLogModal.setAttribute("aria-hidden", "true");
        this.audio.beep(440, 0.035, "triangle", 0.025);
    }

    escapeHtml(str) {
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    showVN(lines, meta = "REFUGIO", onDone = null, opts = {}) {
        const wasOpen = !this.vnOverlay.classList.contains("hidden");
        const seamless = Boolean(opts?.seamless && wasOpen);
        this.stopTypewriter(true);
        this.vnQueue = Array.isArray(lines) ? [...lines] : [lines];
        this.vnOnDone = onDone;
        this.vnCurrentMeta = meta;
        this.vnForceAudioOnly = Boolean(opts?.audioOnly);
        this.vnMeta.textContent = meta;
        this.vnOverlay.classList.toggle("vn-in-person", Boolean(opts?.inPerson));
        if (typeof opts?.affinity === "number") this.setBondTone(opts.affinity);
        if (!wasOpen) {
            this.vnLastSpeaker = null;
            this.vnLastExpr = null;
            this.vnOverlay.classList.remove("hidden");
            this.vnOverlay.setAttribute("aria-hidden", "false");
        }
        this.renderNextVNLine({ seamless });
    }

    stopVoiceSync(stopAudio = false) {
        if (this.vnVoiceRaf) {
            cancelAnimationFrame(this.vnVoiceRaf);
            this.vnVoiceRaf = null;
        }
        if (this.vnVoiceSafetyTimer) {
            clearTimeout(this.vnVoiceSafetyTimer);
            this.vnVoiceSafetyTimer = null;
        }
        if (stopAudio) {
            this.vnVoiceHandle?.stop?.();
            this.audio?.stopVoiceClip?.();
        }
        this.vnVoiceHandle = null;
        this.vnVoiceLocked = false;
        this.vnVoiceReplaceBuilt = null;
        this.vnOverlay?.classList.remove("vn-voice-locked");
    }

    stopTypewriter(stopAudio = false) {
        if (this.vnTypeTimer) {
            clearTimeout(this.vnTypeTimer);
            this.vnTypeTimer = null;
        }
        if (this.vnAutoTimer) {
            clearTimeout(this.vnAutoTimer);
            this.vnAutoTimer = null;
        }
        this.stopVoiceSync(stopAudio);
        this.vnTyping = false;
        this.vnOverlay.classList.remove("vn-speaking");
        this.vnText.classList.remove("typing");
        if (stopAudio || !this.vnVoiceHandle) {
            this.audio.setVoiceDucking(false);
        }
    }

    _buildVoiceSegments(fullText, segments, replaceMode = false) {
        if (!Array.isArray(segments) || !segments.length) return null;
        if (replaceMode) {
            return segments.map((seg) => ({
                t: Number(seg.t) || 0,
                end: Number(seg.end) || (Number(seg.t) || 0) + 0.1,
                text: String(seg.text || ""),
                portrait: seg.portrait || null
            }));
        }
        let cursor = 0;
        const built = [];
        for (const seg of segments) {
            const sText = String(seg.text || "");
            const idx = fullText.indexOf(sText, cursor);
            const startLen = idx >= 0 ? idx : cursor;
            const endLen = idx >= 0 ? Math.min(fullText.length, idx + sText.length) : Math.min(fullText.length, cursor + sText.length);
            cursor = endLen;
            built.push({ t: Number(seg.t) || 0, end: Number(seg.end) || (Number(seg.t) || 0) + 0.1, startLen, endLen });
        }
        return built;
    }

    _startSyncedVoiceLine(cur, speaker = "SAPHYNIEL") {
        const fullText = this.vnFullText;
        const replaceMode = Boolean(cur.voiceReplaceSegments && Array.isArray(cur.voiceSegments) && cur.voiceSegments.length);
        const built = this._buildVoiceSegments(fullText, cur.voiceSegments, replaceMode);
        this.vnVoiceReplaceBuilt = replaceMode ? built : null;
        const fallbackDur = Math.max(0.5, Number(cur.voiceDurationSec) || 5.0);
        this.vnTyping = true;
        this.vnVoiceLocked = Boolean(cur.voiceLock);
        this.vnOverlay.classList.toggle("vn-voice-locked", this.vnVoiceLocked);
        this.vnOverlay.classList.add("vn-speaking");
        this.vnText.classList.add("typing");

        let activeSegIdx = -1;
        let finished = false;
        const finishSync = () => {
            if (finished) return;
            finished = true;
            this.stopVoiceSync(false);
            this.vnTyping = false;
            const finalText = replaceMode ? (built[built.length - 1]?.text || fullText) : fullText;
            if (replaceMode && activeSegIdx < built.length - 1) {
                for (let j = activeSegIdx + 1; j < built.length; j++) {
                    this.pushLogEntry(speaker, built[j].text, this.vnCurrentMeta, false);
                }
            }
            this.vnCharIndex = finalText.length;
            this.vnText.textContent = finalText;
            this.vnOverlay.classList.remove("vn-speaking");
            this.vnText.classList.remove("typing");
            this.audio.setVoiceDucking(false);
            this.onLineTypingComplete();
        };

        const handle = this.audio?.playVoiceClip?.(cur.voiceSrc, {
            volMult: cur.voiceVol ?? 1.0,
            fallbackDurSec: fallbackDur,
            radioStatic: cur.radioStatic !== false,
            onEnded: finishSync
        });
        this.vnVoiceHandle = handle || null;

        // Hard safety valve so no browser audio quirk can ever permanently lock the VN
        const wallDurMs = Math.round(((handle?.getDuration?.() || fallbackDur) + 1.15) * 1000);
        this.vnVoiceSafetyTimer = setTimeout(finishSync, wallDurMs);

        const tick = () => {
            if (finished) return;
            const t = handle ? handle.getTime() : 0;
            const dur = Math.max(0.5, handle?.getDuration?.() || fallbackDur);

            if (replaceMode && built?.length) {
                let idx = -1;
                for (let i = 0; i < built.length; i++) {
                    if (t >= built[i].t) idx = i;
                    else break;
                }
                if (idx >= 0) {
                    const seg = built[idx];
                    if (idx !== activeSegIdx) {
                        activeSegIdx = idx;
                        this.vnCharIndex = -1;
                        this.pushLogEntry(speaker, seg.text, this.vnCurrentMeta, false);
                        if (seg.portrait && seg.portrait !== this.vnLastExpr) {
                            this.vnLastExpr = seg.portrait;
                            this.applyPortraitExpression(seg.portrait, { animate: false });
                        }
                    }
                    const span = Math.max(0.02, seg.end - seg.t);
                    const frac = t >= seg.end ? 1 : Math.max(0, Math.min(1, (t - seg.t) / span));
                    const revealLen = Math.round(frac * seg.text.length);
                    if (revealLen !== this.vnCharIndex) {
                        this.vnCharIndex = revealLen;
                        this.vnText.textContent = seg.text.slice(0, revealLen);
                    }
                    this.vnOverlay.classList.toggle("vn-speaking", t <= seg.end || !this.audio?.enabled);
                } else {
                    this.vnOverlay.classList.toggle("vn-speaking", false);
                }

                if ((handle?.isFinished?.() && t >= Math.min(dur, built[built.length - 1].end)) || (!handle && t >= fallbackDur)) {
                    finishSync();
                    return;
                }
                this.vnVoiceRaf = requestAnimationFrame(tick);
                return;
            }

            let revealLen = 0;
            let speakingNow = false;
            if (built?.length) {
                for (let i = 0; i < built.length; i++) {
                    const seg = built[i];
                    if (t < seg.t) {
                        break;
                    } else if (t <= seg.end) {
                        const span = Math.max(0.02, seg.end - seg.t);
                        const frac = Math.max(0, Math.min(1, (t - seg.t) / span));
                        revealLen = seg.startLen + Math.round(frac * (seg.endLen - seg.startLen));
                        speakingNow = true;
                        break;
                    } else {
                        revealLen = seg.endLen;
                    }
                }
                if (t > built[built.length - 1].end) revealLen = fullText.length;
            } else {
                const frac = Math.max(0, Math.min(1, t / Math.max(0.3, dur - 0.12)));
                revealLen = Math.round(frac * fullText.length);
                speakingNow = frac < 1;
            }

            if (revealLen !== this.vnCharIndex) {
                this.vnCharIndex = revealLen;
                this.vnText.textContent = fullText.slice(0, revealLen);
            }
            this.vnOverlay.classList.toggle("vn-speaking", speakingNow || !this.audio?.enabled);

            if ((handle?.isFinished?.() && t >= Math.min(dur, built?.[built.length - 1]?.end || dur)) || (!handle && t >= fallbackDur)) {
                finishSync();
                return;
            }
            this.vnVoiceRaf = requestAnimationFrame(tick);
        };
        this.vnVoiceRaf = requestAnimationFrame(tick);
    }

    applyPortraitExpression(exprKey, { animate = true } = {}) {
        const key = exprKey || "neutral";
        this.vnPortrait.src = PORTRAITS[key] || PORTRAITS.neutral;
        const isPixelPortrait = key === "robot" || key === "deux" || key === "deux_cracked" || key === "deux_dei" || key === "aphyn";
        if (!animate) {
            this.vnPortrait.className = isPixelPortrait ? "vn-portrait is-pixel-portrait" : "vn-portrait";
            return;
        }
        this.vnPortrait.className = "vn-portrait";
        if (isPixelPortrait) this.vnPortrait.classList.add("is-pixel-portrait");
        void this.vnPortrait.offsetWidth;
        const emoMap = {
            shocked: "emo-shocked",
            angry: "emo-angry",
            evil: "emo-evil",
            excited: "emo-excited",
            happy: "emo-happy",
            sleepy: "emo-sleepy",
            sad: "emo-sad",
            smug: "emo-smug",
            flirt: "emo-flirt",
            deux: "pop",
            deux_cracked: "emo-angry",
            deux_dei: "emo-shocked",
            aphyn: "emo-evil"
        };
        this.vnPortrait.classList.add(emoMap[key] || "pop");
    }

    applySpeakerTheme(speaker, exprKey) {
        const up = String(speaker || "").toUpperCase();
        let theme = "saphy";
        let radio = "RADIO // 142.85";
        if (exprKey === "aphyn" || up.includes("APHYN") || up.includes("APHYL") || up.includes("SEÑAL DEL NÚCLEO")) {
            theme = "aphyn";
            radio = "SEÑAL // NÚCLEO";
        } else if (exprKey === "deux_dei" || up.includes("DEUX DEI")) {
            theme = "deux_dei";
            radio = "NÚCLEO // 04:17";
        } else if (exprKey === "deux" || exprKey === "deux_cracked" || up.includes("DEUX")) {
            theme = "deux";
            radio = "SEÑAL // #0416";
        } else if (exprKey === "robot" || up.includes("M3R")) {
            theme = "robot";
            radio = "TIENDA // M3R";
        }
        if (this.vnRadioLabel) this.vnRadioLabel.textContent = radio;
    }

    renderNextVNLine({ seamless = false } = {}) {
        this.stopTypewriter(true);
        if (!this.vnQueue.length) {
            this.closeVN();
            return;
        }
        const cur = this.vnQueue.shift();
        this.vnCurrentLine = cur;
        this.vnWaitingChoice = false;
        this.vnChoicesWrap?.classList.add("hidden");

        const speaker = cur.speaker || "SAPHYNIEL";
        const sameSpeaker = Boolean(this.vnLastSpeaker && this.vnLastSpeaker === speaker);
        const badge = cur.portraitBadge || null;
        const isNarrative = !badge && cur.portrait === "none";
        const isAudioOnly = !badge && !isNarrative && (cur.portrait === "audio_only" || (this.vnForceAudioOnly && speaker.toUpperCase().includes("SAPH")));
        const exprKey = isNarrative ? "none" : (cur.portrait || "neutral");
        const silKey = (isAudioOnly && cur.silhouettePortrait) ? cur.silhouettePortrait : null;
        const targetPortrait = silKey || (!badge && !isNarrative && !isAudioOnly ? exprKey : null);
        this.vnOverlay.classList.toggle("vn-narrative-only", isNarrative);
        this.vnOverlay.classList.toggle("vn-audio-only", isAudioOnly);
        this.vnOverlay.classList.toggle("vn-has-silhouette", Boolean(silKey));
        this.vnOverlay.classList.toggle("vn-sil-glitch", Boolean(cur.silhouetteGlitch));
        this.vnOverlay.classList.toggle("vn-has-badge", Boolean(badge));
        if (badge && this.vnUnitBadge) {
            this.vnOverlay.style.setProperty("--vn-badge-col", badge.color || "#9ce6f2");
            this.vnUnitBadge.classList.remove("hidden");
            if (this.vnUnitBadgeNum) this.vnUnitBadgeNum.textContent = badge.text || "00";
            if (this.vnUnitBadgeSub) this.vnUnitBadgeSub.textContent = badge.sub || "UNIDAD";
        } else {
            this.vnUnitBadge?.classList.add("hidden");
        }
        this.applySpeakerTheme(speaker, exprKey);
        if (cur.radioLabel && this.vnRadioLabel) {
            this.vnRadioLabel.textContent = cur.radioLabel;
        }
        if (cur.meta) {
            this.vnCurrentMeta = cur.meta;
            this.vnMeta.textContent = cur.meta;
        }
        if (seamless && sameSpeaker) {
            this.vnSpeaker.textContent = speaker;
        } else {
            decryptText(this.vnSpeaker, speaker, 175);
        }
        if (targetPortrait) {
            const shouldAnimate = !(seamless && sameSpeaker) && targetPortrait !== this.vnLastExpr;
            this.applyPortraitExpression(targetPortrait, { animate: !(seamless && sameSpeaker) && (shouldAnimate || !sameSpeaker) });
            this.vnLastExpr = targetPortrait;
        }
        this.vnLastSpeaker = speaker;
        if (typeof cur.onShow === "function") cur.onShow();

        const replaceMode = Boolean(cur.voiceReplaceSegments && Array.isArray(cur.voiceSegments) && cur.voiceSegments.length);
        this.vnFullText = String(cur.text || "");
        this.vnCharIndex = 0;
        this.vnText.textContent = "";
        if (!replaceMode) {
            this.pushLogEntry(speaker, this.vnFullText, this.vnCurrentMeta, false);
        }

        if (!this.vnFullText.length && !replaceMode) {
            this.onLineTypingComplete();
            return;
        }

        // Frame-accurate real voiced MP3 playback + hardware-clock typewriter sync!
        if (cur.voiceSrc && typeof this.audio?.playVoiceClip === "function") {
            this._startSyncedVoiceLine(cur, speaker);
            return;
        }

        const trimmed = this.vnFullText.trim();
        const isQuestion = trimmed.endsWith("?") || trimmed.endsWith("?\"");
        const isExclaim = trimmed.endsWith("!") || trimmed.endsWith("!\"");
        const isEllipsis = trimmed.endsWith("...") || trimmed.endsWith("…");
        const charMs = cur.speedMs || BASE_CHAR_MS;

        this.vnTyping = true;
        this.vnOverlay.classList.add("vn-speaking");
        this.vnText.classList.add("typing");
        this.audio.setVoiceDucking(true);

        const step = () => {
            if (!this.vnTyping) return;
            const ch = this.vnFullText[this.vnCharIndex];
            this.vnCharIndex += 1;
            this.vnText.textContent = this.vnFullText.slice(0, this.vnCharIndex);

            if (cur.silentVoice) {
                // Voice MP3 is playing through a dedicated external FX bus (e.g. ethereal ConvolverNode echo!)
            } else if (cur.neutralRadioVoice) {
                if (speaker.toUpperCase().includes("UNIDAD") && typeof this.audio?.playDroneBlip === "function") {
                    this.audio.playDroneBlip(ch, speaker, {
                        index: this.vnCharIndex - 1,
                        progress: this.vnCharIndex / Math.max(1, this.vnFullText.length),
                        isQuestion,
                        isExclaim,
                        isEllipsis
                    });
                } else if (this.vnCharIndex % 3 === 0) {
                    const base = cur.radioPitch || 420;
                    this.audio.beep(base + (this.vnCharIndex % 4) * 32, 0.03, "triangle", 0.02);
                }
            } else {
                this.audio.playVoiceBlip(ch, speaker, exprKey, {
                    index: this.vnCharIndex - 1,
                    progress: this.vnCharIndex / Math.max(1, this.vnFullText.length),
                    isQuestion,
                    isExclaim,
                    isEllipsis
                });
            }

            if (this.vnCharIndex >= this.vnFullText.length) {
                this.stopTypewriter();
                this.onLineTypingComplete();
                return;
            }

            // Natural punctuation cadence so voice blips breathe like speech
            let delay = charMs;
            if (ch === "," || ch === ";" || ch === ":") delay = charMs + 85;
            else if (ch === "." || ch === "!" || ch === "?" || ch === "…" || ch === "—") delay = charMs + 150;
            else if (ch === " ") delay = Math.max(10, charMs - 5);

            this.vnTypeTimer = setTimeout(step, delay);
        };

        this.vnTypeTimer = setTimeout(step, 24);
    }

    finishTypingNow() {
        if (this.vnVoiceLocked || !this.vnTyping) return;
        const hadVoice = Boolean(this.vnVoiceHandle || this.vnCurrentLine?.voiceSrc);
        const joinedSegText = Array.isArray(this.vnVoiceReplaceBuilt) && this.vnVoiceReplaceBuilt.length
            ? this.vnVoiceReplaceBuilt.map((s) => s.text).filter(Boolean).join(" ")
            : null;
        this.stopTypewriter(hadVoice);
        const finalTxt = joinedSegText || this.vnFullText;
        this.vnCharIndex = finalTxt.length;
        this.vnText.textContent = finalTxt;
        this.onLineTypingComplete();
    }

    onLineTypingComplete() {
        const cur = this.vnCurrentLine;
        if (!cur || !Array.isArray(cur.choices) || !cur.choices.length) {
            this.vnWaitingChoice = false;
            this.vnChoicesWrap?.classList.add("hidden");
            if (typeof cur?.autoAdvanceMs === "number" && cur.autoAdvanceMs >= 0) {
                const expected = cur;
                this.vnAutoTimer = setTimeout(() => {
                    if (this.vnCurrentLine === expected && !this.vnOverlay.classList.contains("hidden")) {
                        this.renderNextVNLine();
                    }
                }, cur.autoAdvanceMs);
            }
            return;
        }

        this.vnWaitingChoice = true;
        this.vnChoices.innerHTML = "";
        cur.choices.forEach((ch) => {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "vn-choice-btn";
            b.textContent = ch.label;
            b.addEventListener("pointerenter", () => this.audio.beep(660, 0.025, "triangle", 0.02));
            b.addEventListener("click", (e) => {
                e.stopPropagation();
                this.audio.beep(780, 0.045, "triangle", 0.032);
                this.pushLogEntry("PILOTO", ch.label, "RESPUESTA", true);
                this.vnWaitingChoice = false;
                this.vnChoicesWrap?.classList.add("hidden");
                if (ch.onPick) ch.onPick();

                // Support multi-line inline branches (`ch.lines` or legacy `ch.next`) and single replies (`ch.reply`)
                const branchLines = (Array.isArray(ch.lines) && ch.lines.length)
                    ? ch.lines
                    : ((Array.isArray(ch.next) && ch.next.length) ? ch.next : null);
                if (branchLines) {
                    this.vnQueue.unshift(...branchLines);
                } else if (ch.reply) {
                    this.vnQueue.unshift({
                        speaker: ch.replySpeaker || cur.speaker || "SAPHYNIEL",
                        portrait: ch.replyPortrait || cur.portrait || "neutral",
                        text: ch.reply
                    });
                }
                this.renderNextVNLine();
            });
            this.vnChoices.appendChild(b);
        });
        this.vnChoicesWrap?.classList.remove("hidden");
    }

    advanceVN() {
        if (this.vnOverlay.classList.contains("hidden") || this.isLogOpen() || this.vnVoiceLocked) return;
        if (this.vnTyping) {
            this.finishTypingNow();
            return;
        }
        if (this.vnWaitingChoice) return;
        this.renderNextVNLine();
    }

    closeVN(force = false) {
        if (!force && this.vnVoiceLocked) return;
        this.stopTypewriter(true);
        this.closeLogModal();
        if (this.vnOverlay.classList.contains("hidden")) return;
        this.vnOverlay.classList.remove("vn-narrative-only", "vn-audio-only", "vn-has-silhouette", "vn-sil-glitch", "vn-startup-mode", "vn-voice-locked");
        this.vnForceAudioOnly = false;
        this.vnOverlay.classList.add("hidden");
        this.vnOverlay.setAttribute("aria-hidden", "true");
        this.vnQueue = [];
        this.vnCurrentLine = null;
        this.vnWaitingChoice = false;
        this.vnLastSpeaker = null;
        this.vnLastExpr = null;
        const cb = this.vnOnDone;
        this.vnOnDone = null;
        if (cb) cb();
    }

    openPanel({ kicker, title, desc, cards, onClose = null, allowClose = true, headerAction = null }) {
        this.panelKicker.innerHTML = kicker || "REFUGIO";
        decryptText(this.panelTitle, title || "", 260);
        this.panelDesc.textContent = desc || "";
        this.panelCloseBtn.style.display = allowClose ? "" : "none";
        this.panelOnClose = onClose;
        this.panelGrid.innerHTML = "";

        // Always remove any previously injected headerAction button before deciding whether to render one
        document.getElementById("panel-header-action-btn")?.remove();
        if (headerAction && headerAction.label) {
            const actBtn = document.createElement("button");
            actBtn.type = "button";
            actBtn.id = "panel-header-action-btn";
            actBtn.className = "hud-btn panel-header-action-btn";
            actBtn.innerHTML = `${iconHtml(headerAction.icon || "news")}<span>${this.escapeHtml(headerAction.label)}</span>`;
            actBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                headerAction.onClick?.();
            });
            this.panelCloseBtn.parentElement?.insertBefore(actBtn, this.panelCloseBtn);
        }

        (cards || []).forEach((c) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = `option-card rb-spotlight${c.cardClass ? ` ${c.cardClass}` : ""}`;
            btn.disabled = Boolean(c.disabled);
            btn.innerHTML = `
                <div class="option-card-tag">${c.tagHtml || c.tag || ""}</div>
                <div class="option-card-title">${c.title || ""}</div>
                <div class="option-card-desc">${c.desc || ""}</div>
                ${c.costHtml ? `<div class="option-card-cost">${c.costHtml}</div>` : ""}
            `;
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                this.audio.beep(660, 0.05, "triangle", 0.04);
                if (c.onSelect) c.onSelect();
            });
            this.panelGrid.appendChild(btn);
        });

        this.panelModal.classList.remove("hidden");
        this.panelModal.setAttribute("aria-hidden", "false");
    }

    closePanel() {
        document.getElementById("panel-header-action-btn")?.remove();
        if (this.panelModal.classList.contains("hidden")) return;
        this.panelModal.classList.add("hidden");
        this.panelModal.setAttribute("aria-hidden", "true");
        const cb = this.panelOnClose;
        this.panelOnClose = null;
        if (cb) cb();
    }
}
