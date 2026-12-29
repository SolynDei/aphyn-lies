// Pure Auto-Aim, 8-Way D-Pad Quantizer & Display Scale Helpers
// 100% DOM-free & unit-testable in Node.js.

export const SCALE_MODES = ["expand", "classic", "frame"];

export function getScaleModeLabel(mode) {
    if (mode === "classic") return "CLÁSICO 16:9";
    if (mode === "frame") return "MARCO RELICARIO";
    return "EXPANDIDO";
}

export function nextScaleMode(cur) {
    const idx = SCALE_MODES.indexOf(cur);
    return SCALE_MODES[(idx + 1) % SCALE_MODES.length];
}

// Quantizes thumb drag offset into crisp 8-way directional input (N, NE, E, SE, S, SW, W, NW).
// Always outputs unit vector length (1.0) outside deadzone so D-pad matches PC WASD responsiveness!
export function quantize8Way(dx, dy, deadzone = 14) {
    const dist = Math.hypot(dx, dy);
    if (!Number.isFinite(dist) || dist < deadzone) {
        return { x: 0, y: 0, sector: -1, dir: null };
    }
    const ang = Math.atan2(dy, dx); // -PI..PI, 0 = East, PI/2 = South
    const octant = ((Math.round(ang / (Math.PI / 4)) % 8) + 8) % 8;
    const names = ["e", "se", "s", "sw", "w", "nw", "n", "ne"];
    const snapped = octant * (Math.PI / 4);
    return {
        x: Math.round(Math.cos(snapped) * 1000) / 1000,
        y: Math.round(Math.sin(snapped) * 1000) / 1000,
        sector: octant,
        dir: names[octant]
    };
}

// Selects nearest valid VISIBLE enemy inside optional range.
// Strictly refuses hidden/unlit enemies so Auto-Aim never leaks fog-of-war info!
export function pickAutoAimTarget(ship, enemies, { maxRange = 680 } = {}) {
    if (!ship || !Array.isArray(enemies) || !enemies.length) return null;
    let best = null;
    let bestDist = Infinity;
    for (const e of enemies) {
        if (!e || e.isAlly || (e.hp || 0) <= 0) continue;
        if ((e.jumpOffset || 0) > 22) continue;
        const visible = e.visibleInLight !== undefined ? Boolean(e.visibleInLight) : Boolean(e.hasLOS);
        if (!visible) continue;
        const d = Math.hypot((e.x || 0) - (ship.x || 0), (e.y || 0) - (ship.y || 0));
        if (d > maxRange) continue;
        if (d < bestDist) {
            bestDist = d;
            best = e;
        }
    }
    return best;
}

// Computes physical viewport bleed margins in pixels + 1280x720 scaling factor.
export function computeViewportLayout(winW, winH, baseW = 1280, baseH = 720) {
    const w = Math.max(1, Number(winW) || baseW);
    const h = Math.max(1, Number(winH) || baseH);
    const scale = Math.min(w / baseW, h / baseH);
    const scaledW = baseW * scale;
    const scaledH = baseH * scale;
    return {
        scale,
        scaledW,
        scaledH,
        bleedX: Math.max(0, (w - scaledW) / 2),
        bleedY: Math.max(0, (h - scaledH) / 2)
    };
}
