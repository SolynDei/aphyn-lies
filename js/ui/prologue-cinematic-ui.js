// Unfiltered Crisp UI Presenter for Prologue Part 2 (Optical Aperture, Ethereal Echo Sub, Invasion Banner & Rescue Black)
// Mounted above #crt-overlay so text and shutter remain razor-sharp.

let pEls = null;

function getPEls() {
    if (pEls) return pEls;
    const root = document.getElementById("prologue-fx-layer");
    if (!root) return null;
    pEls = {
        root,
        shutter: document.getElementById("pr-shutter"),
        shutterSlit: document.getElementById("pr-shutter-slit"),
        echoSub: document.getElementById("pr-echo-sub"),
        invasionBanner: document.getElementById("pr-invasion-banner"),
        rescueBlack: document.getElementById("pr-rescue-black")
    };
    return pEls;
}

export function hidePrologueFxUi() {
    const e = getPEls();
    if (!e) return;
    e.root.classList.add("hidden");
    e.shutter?.classList.add("hidden");
    e.echoSub?.classList.add("hidden");
    e.invasionBanner?.classList.add("hidden");
    e.rescueBlack?.classList.add("hidden");
    if (e.echoSub) e.echoSub.textContent = "";
}

export function renderPrologueFxUi(g) {
    const e = getPEls();
    if (!e) return;
    const pr = g?.mode === "PROLOGUE" ? g.prologue : null;
    if (!pr) {
        hidePrologueFxUi();
        return;
    }

    let any = false;

    // 1. Optical Shutter Aperture opening directly from Unit 02's cyan visor pixel (00-B 0.0 -> 2.8 s)
    if (pr.stage === "vault" && !pr.capsuleDone && (pr.shutterAlpha || 0) > 0.01) {
        any = true;
        e.shutter?.classList.remove("hidden");
        const open = Math.max(0, Math.min(1, pr.shutterOpenFrac || 0));
        if (e.shutter) {
            e.shutter.style.opacity = (pr.shutterAlpha || 0).toFixed(3);
            e.shutter.style.setProperty("--pr-blur", `${((pr.shutterBlur || 0)).toFixed(1)}px`);
            e.shutter.style.setProperty("--pr-open", `${Math.round(open * 100)}%`);
        }
        if (e.shutterSlit) {
            const slitH = Math.max(2, Math.round(2 + open * 720));
            const slitW = Math.round(Math.min(100, 3 + open * 140));
            e.shutterSlit.style.height = `${slitH}px`;
            e.shutterSlit.style.width = `${slitW}%`;
            e.shutterSlit.style.opacity = open < 0.14 ? "1" : Math.max(0, 1 - (open - 0.14) / 0.55).toFixed(3);
        }
    } else {
        e.shutter?.classList.add("hidden");
    }

    // 2. Ethereal Capsule Echo Subtitle (no speaker name, no portrait, no VN box!)
    if (pr.stage === "vault" && !pr.capsuleDone && (pr.echoSubAlpha || 0) > 0.01 && pr.echoSubText) {
        any = true;
        e.echoSub?.classList.remove("hidden");
        if (e.echoSub) {
            e.echoSub.textContent = pr.echoSubText;
            e.echoSub.style.opacity = (pr.echoSubAlpha || 0).toFixed(3);
            e.echoSub.style.transform = `translateY(${((1 - (pr.echoSubAlpha || 0)) * 6).toFixed(1)}px)`;
        }
    } else {
        e.echoSub?.classList.add("hidden");
    }

    // 3. Minimal Invasion Protocol Top Strip (Sector 1-1 crimson phase, zero emojis!)
    const showInv = pr.stage === "crush" || (pr.stage === "rescue" && pr.rescueReason === "crush" && (pr.rescueSlowActive));
    e.invasionBanner?.classList.toggle("hidden", !showInv);
    if (showInv) any = true;

    // 4. Dry 1.1 s Rescue Blackout Screen after vertical cyan-white snap
    const showBlk = pr.stage === "rescue" && (pr.rescueBlackAlpha || 0) > 0.01;
    e.rescueBlack?.classList.toggle("hidden", !showBlk);
    if (showBlk && e.rescueBlack) {
        any = true;
        e.rescueBlack.style.opacity = (pr.rescueBlackAlpha || 0).toFixed(3);
    }

    e.root.classList.toggle("hidden", !any);
}
