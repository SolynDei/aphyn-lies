import { PORTRAITS } from "../data/game-data.js";
import { decryptText } from "./reactbits.js";

// Visual Novel & Modal Panel UI controller (Left Click = Advance/Confirm, Right Click = Cancel/Close)
export class UIController {
    constructor(audio) {
        this.audio = audio;
        this.vnOverlay = document.getElementById("vn-overlay");
        this.vnPortrait = document.getElementById("vn-portrait");
        this.vnSpeaker = document.getElementById("vn-speaker");
        this.vnMeta = document.getElementById("vn-meta");
        this.vnText = document.getElementById("vn-text");
        this.vnChoices = document.getElementById("vn-choices");
        this.vnChoicesWrap = document.getElementById("vn-choices-wrap");

        this.panelModal = document.getElementById("panel-modal");
        this.panelKicker = document.getElementById("panel-kicker");
        this.panelTitle = document.getElementById("panel-title");
        this.panelDesc = document.getElementById("panel-desc");
        this.panelGrid = document.getElementById("panel-grid");
        this.panelCloseBtn = document.getElementById("panel-close-btn");

        this.toastEl = document.getElementById("toast-banner");
        this.toastTimer = null;

        this.vnQueue = [];
        this.vnOnDone = null;
        this.vnWaitingChoice = false;
        this.panelOnClose = null;

        this.vnOverlay.addEventListener("pointerdown", (e) => {
            if (e.target.closest(".vn-choice-btn")) return;
            e.stopPropagation();
            if (e.button === 2) this.closeVN();
            else this.advanceVN();
        });

        this.panelCloseBtn.addEventListener("click", () => this.closePanel());
        this.panelModal.addEventListener("pointerdown", (e) => {
            if (e.button === 2 || e.target === this.panelModal) {
                e.stopPropagation();
                this.closePanel();
            }
        });
    }

    isBusy() {
        return !this.vnOverlay.classList.contains("hidden") || !this.panelModal.classList.contains("hidden");
    }

    toast(msg) {
        this.toastEl.textContent = msg;
        this.toastEl.classList.add("show");
        clearTimeout(this.toastTimer);
        this.toastTimer = setTimeout(() => this.toastEl.classList.remove("show"), 2600);
    }

    showVN(lines, meta = "REFUGIO", onDone = null, opts = {}) {
        this.vnQueue = Array.isArray(lines) ? [...lines] : [lines];
        this.vnOnDone = onDone;
        this.vnMeta.textContent = meta;
        this.vnOverlay.classList.toggle("vn-in-person", Boolean(opts?.inPerson));
        this.vnOverlay.classList.remove("hidden");
        this.vnOverlay.setAttribute("aria-hidden", "false");
        this.renderNextVNLine();
    }

    renderNextVNLine() {
        if (!this.vnQueue.length) {
            this.closeVN();
            return;
        }
        const cur = this.vnQueue.shift();
        this.vnWaitingChoice = false;
        decryptText(this.vnSpeaker, cur.speaker || "SAPHYNIEL", 220);

        const exprKey = cur.portrait || "neutral";
        this.vnPortrait.src = PORTRAITS[exprKey] || PORTRAITS.neutral;
        this.vnPortrait.classList.remove("pop");
        void this.vnPortrait.offsetWidth;
        this.vnPortrait.classList.add("pop");

        this.vnText.textContent = cur.text || "";
        this.audio.beep(520, 0.04, "triangle", 0.03);

        if (Array.isArray(cur.choices) && cur.choices.length) {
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
                    this.vnWaitingChoice = false;
                    this.vnChoicesWrap?.classList.add("hidden");
                    if (ch.onPick) ch.onPick();
                    if (ch.reply) {
                        this.vnQueue.unshift({
                            speaker: cur.speaker || "SAPHYNIEL",
                            portrait: ch.replyPortrait || cur.portrait || "neutral",
                            text: ch.reply
                        });
                    }
                    this.renderNextVNLine();
                });
                this.vnChoices.appendChild(b);
            });
            this.vnChoicesWrap?.classList.remove("hidden");
        } else {
            this.vnChoicesWrap?.classList.add("hidden");
        }
    }

    advanceVN() {
        if (this.vnOverlay.classList.contains("hidden") || this.vnWaitingChoice) return;
        this.renderNextVNLine();
    }

    closeVN() {
        if (this.vnOverlay.classList.contains("hidden")) return;
        this.vnOverlay.classList.add("hidden");
        this.vnOverlay.setAttribute("aria-hidden", "true");
        this.vnQueue = [];
        this.vnWaitingChoice = false;
        const cb = this.vnOnDone;
        this.vnOnDone = null;
        if (cb) cb();
    }

    openPanel({ kicker, title, desc, cards, onClose = null, allowClose = true }) {
        this.panelKicker.innerHTML = kicker || "REFUGIO";
        decryptText(this.panelTitle, title || "", 260);
        this.panelDesc.textContent = desc || "";
        this.panelCloseBtn.style.display = allowClose ? "" : "none";
        this.panelOnClose = onClose;
        this.panelGrid.innerHTML = "";

        (cards || []).forEach((c) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "option-card rb-spotlight";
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
        if (this.panelModal.classList.contains("hidden")) return;
        this.panelModal.classList.add("hidden");
        this.panelModal.setAttribute("aria-hidden", "true");
        const cb = this.panelOnClose;
        this.panelOnClose = null;
        if (cb) cb();
    }
}
