// Zona 2 — Handcrafted Curved Pixel-Art Red Velvet Curtain (320×180 scaled crisp 4×)
// & Live Non-Blocking Robot Narrator Subtitles

let narratorTimer = null;
let narratorTypeTimer = null;
let curtainBusy = false;
let curtainRaf = 0;

export function isCurtainBusy() {
    return curtainBusy;
}

// Computes the inner curved pixel-art edge of each velvet panel as it sweeps & billows!
function computeCurtainEdgeX(y, openAmt, sway) {
    const H = 180;
    const ny = y / H; // 0 (top) -> 1 (bottom)
    const closedX = 160;
    // Open silhouette: graceful pinched hourglass / theater drape curve!
    // Pinched tight around mid-height (ny ~ 0.56) where the gold tie-back holds it,
    // billowing softly wide toward the bottom stage floor!
    const waistPull = Math.exp(-Math.pow((ny - 0.56) / 0.24, 2));
    const topFlare = Math.pow(1 - ny, 2.0) * 32;
    const botFlare = Math.pow(ny, 2.4) * 20;
    const openEdge = Math.max(-8, 18 - waistPull * 24 + topFlare + botFlare);

    // Cloth wave lag during motion so the hem trails organically behind the tie-back
    const motionCurve = Math.sin(openAmt * Math.PI);
    const hemLag = Math.sin(ny * Math.PI) * 18 * motionCurve;
    const ripple = Math.sin(ny * 10 + sway * 2.2) * (1.2 + motionCurve * 2.2);
    const scallopBot = ny > 0.88 ? Math.sin(ny * 40) * 1.4 : 0;

    return closedX - (closedX - openEdge) * openAmt + hemLag * (openAmt < 0.5 ? -0.45 : 0.45) + ripple + scallopBot;
}

function drawCurvedVelvetCurtain(ctx, openAmt, swaySec, valanceDrop) {
    const W = 320, H = 180;
    ctx.clearRect(0, 0, W, H);
    ctx.imageSmoothingEnabled = false;

    const palette = ["#2e0710", "#4d0d1a", "#6e1526", "#8c1e34", "#a82b42"];
    const folds = 6;

    // Helper: span-batched pixel row drawer (true pixel-art look at buttery 60fps even on mobile!)
    const drawVelvetRowSpan = (xStart, xEnd, y, shadeRow, mirror) => {
        const w = xEnd - xStart;
        if (w <= 0) return;
        let runStart = xStart;
        let runCol = "";
        const ny = y / H;
        const nyWave = Math.sin(ny * 3.14) * 0.5;
        for (let x = xStart; x < xEnd; x++) {
            const u = (mirror ? (W - 1 - x) : x) / Math.max(1, mirror ? (W - xStart) : xEnd);
            const lit = Math.sin(u * folds * Math.PI * 2 + nyWave);
            let pi = lit > 0.6 ? 4 : (lit > 0.15 ? 3 : (lit > -0.35 ? 2 : (lit > -0.75 ? 1 : 0)));
            if (((x + y) & 1) === 0 && lit > 0.0 && lit < 0.25) pi = Math.min(4, pi + 1);
            if (((x + y) & 1) === 0 && lit < -0.6 && lit > -0.82) pi = Math.max(0, pi - 1);
            const col = palette[Math.max(0, Math.min(4, pi + shadeRow))];
            if (col !== runCol) {
                if (runCol) { ctx.fillStyle = runCol; ctx.fillRect(runStart, y, x - runStart, 1); }
                runStart = x;
                runCol = col;
            }
        }
        if (runCol) { ctx.fillStyle = runCol; ctx.fillRect(runStart, y, xEnd - runStart, 1); }
    };

    // 1. Draw both curved left & right velvet panels row by row for crisp pixel steps!
    for (let y = 0; y < H; y++) {
        const edgeL = Math.round(computeCurtainEdgeX(y, openAmt, swaySec));
        const edgeR = W - edgeL;
        const ny = y / H;
        const shadeRow = (ny < 0.18 || ny > 0.86) ? -1 : 0;

        if (edgeL > 0) {
            drawVelvetRowSpan(0, Math.min(W, edgeL), y, shadeRow, false);
            // Gold stitched trim along the curved inner border
            if (edgeL >= 3 && edgeL <= W) {
                ctx.fillStyle = "#3a1014";
                ctx.fillRect(edgeL - 4, y, 1, 1);
                ctx.fillStyle = "#c99b42";
                ctx.fillRect(edgeL - 3, y, 2, 1);
                ctx.fillStyle = ((y >> 2) & 1) === 0 ? "#ffeaa8" : "#e5c158";
                ctx.fillRect(edgeL - 1, y, 1, 1);
                if (openAmt > 0.03 && edgeL < W) {
                    ctx.fillStyle = "rgba(8, 2, 6, 0.5)";
                    ctx.fillRect(edgeL, y, 2, 1);
                }
            }
        }

        if (edgeR < W) {
            drawVelvetRowSpan(Math.max(0, edgeR), W, y, shadeRow, true);
            if (edgeR <= W - 3 && edgeR >= 0) {
                ctx.fillStyle = "#3a1014";
                ctx.fillRect(edgeR + 3, y, 1, 1);
                ctx.fillStyle = "#c99b42";
                ctx.fillRect(edgeR + 1, y, 2, 1);
                ctx.fillStyle = ((y >> 2) & 1) === 0 ? "#ffeaa8" : "#e5c158";
                ctx.fillRect(edgeR, y, 1, 1);
                if (openAmt > 0.03 && edgeR > 1) {
                    ctx.fillStyle = "rgba(8, 2, 6, 0.5)";
                    ctx.fillRect(edgeR - 2, y, 2, 1);
                }
            }
        }
    }

    // 2. Braided Golden Pixel-Art Tie-Back Cords & Tassels (sway outward as curtains part!)
    if (openAmt > 0.12) {
        const tieY = 100;
        const edgeL = Math.round(computeCurtainEdgeX(tieY, openAmt, swaySec));
        const drawTie = (side) => {
            const xEdge = side < 0 ? edgeL : (W - edgeL);
            const xOuter = side < 0 ? Math.max(0, xEdge - 28) : Math.min(W, xEdge + 28);
            const xMid = Math.round((xEdge + xOuter) * 0.5);
            // Cord arc
            ctx.strokeStyle = "#e5c158";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(xOuter, tieY - 6);
            ctx.quadraticCurveTo(xMid, tieY + 5, xEdge, tieY);
            ctx.stroke();
            ctx.fillStyle = "#fff1b8";
            ctx.fillRect(xEdge - 2, tieY - 2, 4, 4);
            // Little swinging gold tassel
            const swayPx = Math.round(Math.sin(swaySec * 3.5) * 1.2);
            ctx.fillStyle = "#b5852e";
            ctx.fillRect(xEdge - 2 + swayPx, tieY + 2, 4, 3);
            ctx.fillStyle = "#f2d272";
            ctx.fillRect(xEdge - 3 + swayPx, tieY + 5, 6, 8);
            ctx.fillStyle = "#d8b458";
            ctx.fillRect(xEdge - 2 + swayPx, tieY + 13, 4, 2);
        };
        drawTie(-1);
        drawTie(1);
    }

    // 3. Cute center gold-stitched shadow seam when curtains are fully closed
    if (openAmt <= 0.05) {
        ctx.fillStyle = "#22040a";
        ctx.fillRect(159, 0, 2, H);
    }

    // 4. Curved Scalloped Top Valance (Cenefa) with gold fringe & hanging tassels!
    if (valanceDrop > 0.01) {
        const dropOffset = Math.round((1 - valanceDrop) * -38);
        const swags = 5;
        const swagW = W / swags;

        for (let x = 0; x < W; x++) {
            const localU = (x % swagW) / swagW;
            const arch = Math.sin(localU * Math.PI); // 0 at sides -> 1 deepest in swag center
            const valH = Math.round(14 + arch * 18) + dropOffset;
            if (valH <= 0) continue;

            // Shadow under valance onto curtain folds
            ctx.fillStyle = "rgba(10, 2, 6, 0.42)";
            ctx.fillRect(x, valH, 1, 3);

            for (let y = Math.max(0, dropOffset); y < valH; y++) {
                const fold = Math.sin(localU * Math.PI * 5);
                let col = fold > 0.4 ? "#8f1f35" : (fold > -0.25 ? "#691424" : "#420a14");
                if (y > valH - 4) col = "#d8b458";
                if (y === valH - 2 && ((x + y) & 1) === 0) col = "#fff0b5";
                if (y === valH - 1) col = "#7a5318";
                ctx.fillStyle = col;
                ctx.fillRect(x, y, 1, 1);
            }
        }
        // Small hanging golden pixel tassels at every swag junction
        for (let i = 1; i < swags; i++) {
            const tx = Math.round(i * swagW);
            const ty = 14 + dropOffset;
            if (ty < -8) continue;
            ctx.fillStyle = "#e5c158";
            ctx.fillRect(tx - 2, ty - 2, 4, 5);
            ctx.fillStyle = "#fff1b8";
            ctx.fillRect(tx - 1, ty + 3, 2, 5);
        }
    }
}

export function runCurtainTransition(g, cardInfo, midAction) {
    if (typeof document === "undefined") { midAction?.(); return; }
    if (curtainBusy || g?.isTransitioningRoom) return;
    const el = document.getElementById("curtain-transition");
    const canvas = document.getElementById("curtain-canvas");
    if (!el || !canvas) {
        midAction?.();
        return;
    }

    const ctx = canvas.getContext("2d");
    curtainBusy = true;
    g.isTransitioningRoom = true;
    g.isFiringPrimary = false;
    cancelAnimationFrame(curtainRaf);

    const kEl = document.getElementById("curtain-kicker");
    const cEl = document.getElementById("curtain-code");
    const nEl = document.getElementById("curtain-name");
    if (kEl) kEl.textContent = cardInfo?.kicker || "EL GRAN TEATRO";
    if (cEl) cEl.textContent = cardInfo?.code || "ACTO";
    if (nEl) nEl.textContent = cardInfo?.name || "";

    el.classList.remove("hidden", "show-card");
    el.setAttribute("aria-hidden", "false");
    g.audio?.playSfx?.("door_lock");

    // Phases: closing (0 -> 0.62s) -> hold closed + swap scene (0.62 -> 1.72s) -> opening (1.72 -> 2.48s)
    const startAt = performance.now();
    let swapped = false;
    let openSound = false;
    const easeInOut = (u) => u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;

    const tick = (now) => {
        const t = (now - startAt) / 1000;
        let openAmt = 1;
        let valanceDrop = 0;

        if (t < 0.62) {
            const u = easeInOut(t / 0.62);
            openAmt = 1 - u;
            valanceDrop = Math.min(1, t / 0.42);
        } else if (t < 1.72) {
            openAmt = 0;
            valanceDrop = 1;
            if (!swapped) {
                swapped = true;
                el.classList.add("show-card");
                try { midAction?.(); } catch (err) { console.error("[CurtainTransition]", err); }
            }
            if (t >= 1.56) {
                el.classList.remove("show-card");
            }
        } else if (t < 2.48) {
            if (!openSound) {
                openSound = true;
                g.audio?.playSfx?.("door_open");
            }
            const u = easeInOut((t - 1.72) / 0.76);
            openAmt = u;
            valanceDrop = Math.max(0, 1 - Math.max(0, (t - 2.04) / 0.44));
        } else {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            el.classList.add("hidden");
            el.classList.remove("show-card");
            el.setAttribute("aria-hidden", "true");
            curtainBusy = false;
            g.isTransitioningRoom = false;
            return;
        }

        drawCurvedVelvetCurtain(ctx, openAmt, t, valanceDrop);
        curtainRaf = requestAnimationFrame(tick);
    };

    drawCurvedVelvetCurtain(ctx, 1, 0, 0);
    curtainRaf = requestAnimationFrame(tick);
}

export function sayNarrator(g, text, durationMs = 3600, speaker = "EL NARRADOR") {
    if (typeof document === "undefined" || !text) return;
    const bar = document.getElementById("narrator-bar");
    const txtEl = document.getElementById("narrator-text");
    const spkEl = document.getElementById("narrator-speaker");
    if (!bar || !txtEl) return;

    clearTimeout(narratorTimer);
    clearTimeout(narratorTypeTimer);

    const isPrincess = speaker === "LA PRINCESA";
    if (spkEl) spkEl.textContent = speaker;
    bar.classList.toggle("princess-voice", isPrincess);

    txtEl.textContent = "";
    bar.classList.remove("hidden");
    bar.setAttribute("aria-hidden", "false");
    requestAnimationFrame(() => bar.classList.add("show", "speaking"));

    let idx = 0;
    const full = String(text);
    const step = () => {
        idx += 1;
        txtEl.textContent = full.slice(0, idx);
        if (idx % 3 === 0) {
            if (isPrincess) {
                g?.audio?.beep?.(480 + (idx % 4) * 32, 0.04, "sine", 0.012);
            } else {
                g?.audio?.beep?.(260 + (idx % 5) * 28, 0.025, "triangle", 0.015);
            }
        }
        if (idx >= full.length) {
            bar.classList.remove("speaking");
            narratorTimer = setTimeout(() => {
                bar.classList.remove("show");
                setTimeout(() => {
                    if (!bar.classList.contains("show")) {
                        bar.classList.add("hidden");
                        bar.setAttribute("aria-hidden", "true");
                    }
                }, 380);
            }, durationMs);
            return;
        }
        const ch = full[idx - 1];
        const delay = (ch === "." || ch === "?" || ch === "!" || ch === "…") ? 130 : (ch === "," ? 80 : 20);
        narratorTypeTimer = setTimeout(step, delay);
    };
    narratorTypeTimer = setTimeout(step, 40);
}

export function hideNarrator() {
    if (typeof document === "undefined") return;
    clearTimeout(narratorTimer);
    clearTimeout(narratorTypeTimer);
    const bar = document.getElementById("narrator-bar");
    if (!bar) return;
    bar.classList.remove("show", "speaking");
    bar.classList.add("hidden");
    bar.setAttribute("aria-hidden", "true");
}
