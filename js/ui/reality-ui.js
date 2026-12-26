// Zona 3 — Handcrafted Pixel-Art LED Panel Shutter Transition (320×180 crisp 4×)
// Mirrors Theater's red velvet curtain with modular tiles that power down, display a card,
// swap the scene seamlessly behind closed monitors, then reboot open in a phosphor wave!

let ledBusy = false;
let ledRaf = 0;

export function isLedShutterBusy() {
    return ledBusy;
}

function drawLedShutter(ctx, coverAmt, mode, sec) {
    const W = 320, H = 180;
    const cols = 16, rows = 9;
    const tw = W / cols, th = H / rows;
    ctx.clearRect(0, 0, W, H);
    ctx.imageSmoothingEnabled = false;

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            // Diagonal cascade during shutdown, clean horizontal sweep during reboot
            const order = mode === "open"
                ? (c / cols) * 0.7 + (r / rows) * 0.25
                : ((c + r) / (cols + rows)) * 0.78 + (((c * 13 + r * 7) % 5) * 0.03);
            const local = Math.max(0, Math.min(1, (coverAmt - order * 0.62) / 0.38));
            if (local <= 0.02) continue;

            const x = c * tw;
            const y = r * th;
            const inset = Math.round((1 - local) * 3);
            const isEdgeGlitch = local < 0.78;
            const seed = (c * 31 + r * 17 + Math.floor(sec * 18)) & 15;

            ctx.fillStyle = isEdgeGlitch
                ? (seed < 4 ? "#15171d" : (seed < 8 ? "#0b0c10" : "#050608"))
                : "#020204";
            ctx.fillRect(x, y, tw, th);

            // Inner dead-obsidian bezel & faint matte hairline
            ctx.fillStyle = isEdgeGlitch ? "#3d4652" : "#0a0b10";
            ctx.fillRect(x + inset, y + inset, tw - inset * 2, 1);
            ctx.fillStyle = "#030305";
            ctx.fillRect(x + 1, y + 1, tw - 2, th - 2);

            // Tiny corner mounting rivets (dark graphite, zero neon blue)
            ctx.fillStyle = isEdgeGlitch ? "#56606d" : "#111319";
            ctx.fillRect(x + 2, y + 2, 1, 1);
            ctx.fillRect(x + tw - 3, y + 2, 1, 1);
            ctx.fillRect(x + 2, y + th - 3, 1, 1);
            ctx.fillRect(x + tw - 3, y + th - 3, 1, 1);

            if (isEdgeGlitch) {
                ctx.fillStyle = seed % 2 === 0 ? "rgba(182, 192, 204, 0.24)" : "rgba(218, 212, 187, 0.16)";
                ctx.fillRect(x + 2, y + Math.floor(th * 0.5), tw - 4, 2);
            } else if (((c * 5 + r * 11) % 9) === 0 && Math.sin(sec * 7 + c) > 0.55) {
                // Rare faint graphite-silver standby dot on blackened tiles
                ctx.fillStyle = "#3a404a";
                ctx.fillRect(x + tw - 4, y + th - 4, 2, 2);
            }

            // Pitch-black cable seam between neighboring monitor panels
            ctx.fillStyle = "#000000";
            ctx.fillRect(x + tw - 1, y, 1, th);
            ctx.fillRect(x, y + th - 1, tw, 1);
        }
    }
}

export function runLedShutterTransition(g, cardInfo, midAction) {
    if (typeof document === "undefined") { midAction?.(); return; }
    if (ledBusy || g?.isTransitioningRoom) { midAction?.(); return; }
    const el = document.getElementById("led-transition");
    const canvas = document.getElementById("led-canvas");
    if (!el || !canvas) {
        midAction?.();
        return;
    }

    const ctx = canvas.getContext("2d");
    ledBusy = true;
    g.isTransitioningRoom = true;
    g.isFiringPrimary = false;
    cancelAnimationFrame(ledRaf);

    const kEl = document.getElementById("led-kicker");
    const cEl = document.getElementById("led-code");
    const nEl = document.getElementById("led-name");
    if (kEl) kEl.textContent = cardInfo?.kicker || "ZONA 3 // LA REALIDAD";
    if (cEl) cEl.textContent = cardInfo?.code || "NODO";
    if (nEl) nEl.textContent = cardInfo?.name || "";

    el.classList.remove("hidden", "show-card");
    el.setAttribute("aria-hidden", "false");
    g.audio?.playSfx?.("tvglitch");

    // Phases: shutdown (0 -> 0.46s) -> hold closed + swap scene (0.46 -> 1.38s) -> reboot open (1.38 -> 1.98s)
    const startAt = performance.now();
    let swapped = false;
    let openSound = false;
    const easeOut = (u) => 1 - Math.pow(1 - u, 2.2);

    const tick = (now) => {
        const t = (now - startAt) / 1000;
        let coverAmt = 1;
        let mode = "close";

        if (t < 0.46) {
            coverAmt = easeOut(t / 0.46);
        } else if (t < 1.38) {
            coverAmt = 1;
            if (!swapped) {
                swapped = true;
                el.classList.add("show-card");
                g.audio?.playSfx?.("stage_card");
                try { midAction?.(); } catch (err) { console.error("LED transition swap error:", err); }
            }
        } else if (t < 1.98) {
            if (!openSound) {
                openSound = true;
                el.classList.remove("show-card");
                g.audio?.playSfx?.("door_open");
            }
            mode = "open";
            coverAmt = 1 - easeOut((t - 1.38) / 0.60);
        } else {
            ctx.clearRect(0, 0, 320, 180);
            el.classList.add("hidden");
            el.classList.remove("show-card");
            el.setAttribute("aria-hidden", "true");
            ledBusy = false;
            g.isTransitioningRoom = false;
            return;
        }

        drawLedShutter(ctx, coverAmt, mode, t);
        ledRaf = requestAnimationFrame(tick);
    };

    drawLedShutter(ctx, 0.05, "close", 0);
    ledRaf = requestAnimationFrame(tick);
}
