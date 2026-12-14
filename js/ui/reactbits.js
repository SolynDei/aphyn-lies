// ReactBits-inspired UI gamejuice: DecryptedText, SpotlightCards, ClickSparks (16:9 viewport-aware)
const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/[]_#<>";

export function decryptText(el, targetText, duration = 320) {
    if (!el) return;
    const text = targetText ?? el.dataset.text ?? el.textContent;
    el.dataset.text = text;
    const start = performance.now();
    const tick = (now) => {
        const p = Math.min(1, (now - start) / duration);
        const done = Math.floor(p * text.length);
        let out = "";
        for (let i = 0; i < text.length; i++) {
            out += (i < done || text[i] === " ") ? text[i] : CHARS[(Math.random() * CHARS.length) | 0];
        }
        el.textContent = out;
        if (p < 1) requestAnimationFrame(tick);
        else el.textContent = text;
    };
    requestAnimationFrame(tick);
}

export function initReactBitsJuice() {
    // Spotlight glow tracking on UI cards (adjusted for 16:9 viewport scale)
    document.addEventListener("pointermove", (e) => {
        const card = e.target.closest?.(".rb-spotlight");
        if (!card) return;
        const r = card.getBoundingClientRect();
        const sc = window.__vpScale || 1;
        card.style.setProperty("--mx", `${(e.clientX - r.left) / sc}px`);
        card.style.setProperty("--my", `${(e.clientY - r.top) / sc}px`);
    }, { passive: true });

    // Click sparks on interactive UI elements
    document.addEventListener("pointerdown", (e) => {
        if (!e.target.closest?.("button, .option-card, .vn-choice-btn")) return;
        for (let i = 0; i < 6; i++) {
            const dot = document.createElement("span");
            dot.className = "rb-spark";
            dot.style.left = `${e.clientX - 3}px`;
            dot.style.top = `${e.clientY - 3}px`;
            document.body.appendChild(dot);
            const ang = (Math.PI * 2 * i) / 6 + Math.random() * 0.35;
            const dist = 16 + Math.random() * 18;
            dot.animate([
                { transform: "translate(0,0) scale(1)", opacity: 0.95 },
                { transform: `translate(${Math.cos(ang) * dist}px, ${Math.sin(ang) * dist}px) scale(0.1)`, opacity: 0 }
            ], { duration: 280, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }).onfinish = () => dot.remove();
        }
    });
}
