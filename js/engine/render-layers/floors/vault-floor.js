// High-Craft Pixel-Art Almacén 00-B Vault Floor, Cryo-Stasis Pods, Power Conduits, Blast Door & Crushing Walls
// Pure Canvas 2D — zero DOM access. Cohesive with APHYN LIES lunar bunker & Zona 3 steel/slate palette.

function px(ctx, x, y, w, h, color) {
    if (color) ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawCapsulePod(ctx, pod, nowSec) {
    const { x, y, state, label, isPlayer, openFrac = 0, glitchSeed = 0 } = pod;
    const isOpen = state === "open" || openFrac > 0.05;
    const isSealed = state === "closed" && !isPlayer;
    const pulse = 0.5 + 0.5 * Math.sin(nowSec * 2.4 + glitchSeed * 3.1);

    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));

    // Heavy floor contact shadow + cryo frost spill beneath pod
    px(ctx, -48, 34, 96, 20, "rgba(0, 0, 0, 0.56)");
    if (isPlayer || state === "open") {
        ctx.fillStyle = isPlayer ? "rgba(156, 230, 242, 0.14)" : "rgba(180, 205, 224, 0.07)";
        ctx.beginPath();
        ctx.ellipse(0, 44, isPlayer ? 54 : 44, isPlayer ? 18 : 13, 0, 0, Math.PI * 2);
        ctx.fill();
    } else if (isSealed) {
        ctx.fillStyle = `rgba(110, 210, 238, ${(0.07 + pulse * 0.05).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(0, 44, 48, 14, 0, 0, Math.PI * 2);
        ctx.fill();
    }

    // Thick umbilical cables feeding rear bulkhead into pod base
    px(ctx, -28, -58, 7, 16, "#171c26");
    px(ctx, -26, -58, 2, 16, "#313c4f");
    px(ctx, 21, -58, 7, 16, "#171c26");
    px(ctx, 23, -58, 2, 16, "#313c4f");
    if (state === "open") {
        // Snapped dangling side cable on abandoned prologue pods
        ctx.strokeStyle = "#262e3e";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(32, 22);
        ctx.quadraticCurveTo(46, 32, 42 + Math.sin(glitchSeed) * 6, 48);
        ctx.stroke();
        if (Math.floor(nowSec * 3.5 + glitchSeed * 4) % 9 === 0) {
            px(ctx, 41 + Math.sin(glitchSeed) * 6, 47, 3, 3, "#ff9b42");
        }
    }

    // Outer beveled cryogenic steel housing
    px(ctx, -44, -46, 88, 90, "#090b10");
    px(ctx, -42, -44, 84, 86, isPlayer ? "#2c3445" : "#222836");
    px(ctx, -42, -44, 84, 6, isPlayer ? "#5e6f8c" : "#444d61");
    px(ctx, -42, 36, 84, 6, "#141822");
    // Side hydraulic clamp pistons & brass corner rivets
    for (const sx of [-42, 34]) {
        px(ctx, sx, -34, 8, 66, "#1a1f2c");
        px(ctx, sx + 2, -26, 4, 18, "#4b556b");
        px(ctx, sx + 2, 4, 4, 18, "#4b556b");
        px(ctx, sx + 1, -41, 3, 3, isPlayer ? "#e5c158" : "#6c7487");
        px(ctx, sx + 1, 38, 3, 3, "#3b4252");
    }

    // Inner recessed stasis berth cavity
    px(ctx, -31, -35, 62, 70, "#0c1018");
    px(ctx, -27, -31, 54, 62, isPlayer ? "#132030" : "#10141f");
    // Internal padded dorsal ribs & cradle headrest
    for (let ry = -24; ry <= 22; ry += 10) {
        px(ctx, -23, ry, 46, 4, isPlayer ? "#1e3246" : "#181e2b");
    }
    px(ctx, -14, -27, 28, 12, "#242a38");
    px(ctx, -12, -25, 24, 3, "#3d465b");
    // Empty interior silhouette cues on open prologue pods
    if (state === "open") {
        px(ctx, -12, -10, 24, 34, "rgba(6, 8, 12, 0.65)");
        px(ctx, -24, 14, 10, 6, "#2c3445"); // frost smudge / knocked strap
        px(ctx, 10, -2, 12, 3, "#3a4457");
        // Subtle scratch marks inside glass wall
        ctx.strokeStyle = "rgba(180, 200, 224, 0.22)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-18, 2); ctx.lineTo(-4, 10);
        ctx.moveTo(-15, 7); ctx.lineTo(-2, 14);
        ctx.stroke();
    }

    // Sliding/Hinged Frosted Glass Canopy
    if (isPlayer) {
        const slideY = Math.round(-openFrac * 62);
        const alpha = Math.max(0, 1 - openFrac * 0.85);
        if (alpha > 0.05) {
            ctx.save();
            ctx.globalAlpha = alpha;
            px(ctx, -31, -35 + slideY, 62, 68, "rgba(110, 210, 238, 0.24)");
            ctx.strokeStyle = "#9ce6f2";
            ctx.lineWidth = 2;
            ctx.strokeRect(-30, -34 + slideY, 60, 66);
            // Diagonal pixel specular sheen
            px(ctx, -22, -28 + slideY, 6, 38, "rgba(224, 248, 255, 0.22)");
            px(ctx, -12, -28 + slideY, 3, 28, "rgba(224, 248, 255, 0.16)");
            // Frost rim crystals
            px(ctx, -28, 22 + slideY, 56, 8, "rgba(216, 240, 255, 0.28)");
            ctx.restore();
        }
        // Subtle warm-up floor guide arrow when opening
        if (openFrac > 0.65) {
            const gA = 0.45 + Math.sin(nowSec * 5) * 0.25;
            ctx.strokeStyle = `rgba(156, 230, 242, ${gA.toFixed(2)})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-8, 42); ctx.lineTo(0, 50); ctx.lineTo(8, 42);
            ctx.stroke();
        }
    } else if (state === "open") {
        // Hinged open shattered glass lid flipped upward above pod!
        px(ctx, -31, -60, 62, 22, "#1c2433");
        ctx.strokeStyle = "#526078";
        ctx.lineWidth = 1.6;
        ctx.strokeRect(-31, -60, 62, 22);
        px(ctx, -26, -57, 52, 14, "rgba(140, 175, 200, 0.16)");
        // Tiny cracked shard line
        ctx.strokeStyle = "rgba(220, 236, 250, 0.35)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-8, -57); ctx.lineTo(-2, -49); ctx.lineTo(7, -45);
        ctx.stroke();
    } else {
        // Sealed frosted pod canopy with breathing cyan mist & vague sleeping chassis silhouette
        px(ctx, -11, -18, 22, 38, "rgba(24, 34, 48, 0.72)");
        px(ctx, -6, -12, 12, 14, "rgba(130, 165, 194, 0.18)");
        px(ctx, -31, -35, 62, 68, "rgba(92, 168, 202, 0.22)");
        // Diagonal glass shine
        px(ctx, -24, -30, 7, 48, "rgba(218, 245, 255, 0.18)");
        px(ctx, -13, -30, 3, 36, "rgba(218, 245, 255, 0.12)");
        // Frost condensation bands
        px(ctx, -29, 14, 58, 17, "rgba(196, 226, 246, 0.22)");
        px(ctx, -29, -34, 58, 8, "rgba(196, 226, 246, 0.16)");
        // Horizontal magnetic seal clasp bar
        px(ctx, -34, -2, 68, 6, "#1b212e");
        px(ctx, -10, -4, 20, 10, "#2f384a");
        px(ctx, -3, -1, 6, 4, pod.goldHint ? `rgba(229, 193, 88, ${(0.5 + pulse * 0.5).toFixed(2)})` : "#6ee7ff");
        ctx.strokeStyle = pod.goldHint ? "rgba(229, 193, 88, 0.45)" : "rgba(110, 231, 255, 0.42)";
        ctx.lineWidth = 1.6;
        ctx.strokeRect(-30, -34, 60, 66);
    }

    // Status LED header plate + stenciled unit/serial tag
    px(ctx, -24, -44, 48, 8, "#0d1017");
    const ledCol = isPlayer
        ? (openFrac > 0.4 ? "#6ee7ff" : "#ffe28a")
        : (state === "open"
            ? (Math.floor(nowSec * 2 + glitchSeed * 5) % 6 === 0 ? "#ff5c72" : "#3b1c22")
            : (pod.goldHint
                ? `rgba(229, 193, 88, ${(0.45 + pulse * 0.55).toFixed(2)})`
                : `rgba(110, 231, 255, ${(0.35 + pulse * 0.45).toFixed(2)})`));
    px(ctx, -19, -42, 8, 4, ledCol);
    px(ctx, 11, -42, 8, 4, isOpen ? "#1b212d" : ledCol);

    if (label) {
        ctx.fillStyle = state === "open" ? "#7e8a9f" : (isPlayer ? "#f4f2ea" : (pod.goldHint ? "#e5c158" : "#9ce6f2"));
        ctx.font = "bold 9px monospace";
        ctx.textAlign = "center";
        ctx.fillText(label, 0, 48);
    }

    // Animated cryo steam vents on player pod while opening
    if (isPlayer && openFrac > 0.05 && openFrac < 0.98) {
        for (let k = 0; k < 6; k++) {
            const prog = (openFrac * 1.4 + k * 0.16) % 1;
            const side = k % 2 === 0 ? -1 : 1;
            const sx = side * (36 + prog * 28);
            const sy = -10 + k * 7 - prog * 12;
            const r = 6 + prog * 10;
            ctx.fillStyle = `rgba(210, 240, 255, ${((1 - prog) * 0.24).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(sx, sy, r, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    ctx.restore();
}

export function drawVaultFloor(ctx, arenaW, arenaH, state = null, nowSec = 0) {
    const pr = state?.prologue || null;
    const doorOpen = Math.max(0, Math.min(1, pr?.doorOpenFrac ?? (pr?.weaponPicked ? 1 : 0)));
    const conduitPow = Math.max(0, Math.min(1, pr?.conduitPowerFrac ?? (pr?.weaponPicked ? 1 : 0)));
    const capsuleOpen = Math.max(0, Math.min(1, pr?.capsuleOpenFrac ?? 1));
    const closedSerials = pr?.closedSerials || ["#482", "#619", "#734", "#805"];

    // 1. Deep slate metal floor deck base
    px(ctx, -arenaW, -arenaH, arenaW * 2, arenaH * 2, "#0c0f16");

    // 2. Crisp 64×64 beveled steel deck plating with rivets, scuffs & mortar seams
    const tile = 64;
    const c0 = Math.floor(-arenaW / tile);
    const c1 = Math.ceil(arenaW / tile);
    const r0 = Math.floor(-arenaH / tile);
    const r1 = Math.ceil(arenaH / tile);
    for (let r = r0; r <= r1; r++) {
        for (let c = c0; c <= c1; c++) {
            const x = c * tile;
            const y = r * tile;
            const h = Math.abs((c * 97 + r * 53 + 17) % 19);
            const inCenterLane = y >= -64 && y <= 128;
            const base = inCenterLane
                ? (h % 3 === 0 ? "#1e2432" : "#1a202d")
                : (h % 4 === 0 ? "#161b26" : "#121721");
            px(ctx, x, y, tile, tile, base);
            // Mortar groove
            px(ctx, x, y, tile, 1.5, "#07090e");
            px(ctx, x, y, 1.5, tile, "#07090e");
            // Top specular lip + bottom shadow
            px(ctx, x + 2, y + 2, tile - 4, 2, inCenterLane ? "rgba(184, 210, 232, 0.08)" : "rgba(140, 166, 198, 0.05)");
            px(ctx, x + 2, y + tile - 4, tile - 4, 2, "rgba(0, 0, 0, 0.34)");
            // Corner industrial rivets
            const riv = inCenterLane ? "rgba(156, 200, 224, 0.16)" : "rgba(120, 134, 158, 0.11)";
            px(ctx, x + 5, y + 5, 2, 2, riv);
            px(ctx, x + tile - 7, y + 5, 2, 2, riv);
            px(ctx, x + 5, y + tile - 7, 2, 2, riv);
            px(ctx, x + tile - 7, y + tile - 7, 2, 2, riv);

            // Subtle grating strips on alternate upper/lower rows
            if (r === -1 || r === 3) {
                for (let gx = x + 10; gx < x + tile - 10; gx += 8) {
                    px(ctx, gx, y + 18, 4, tile - 36, "rgba(5, 7, 12, 0.50)");
                }
            } else if (h < 4) {
                // Fine metallic scuff / frost streak
                px(ctx, x + 14, y + 26 + h * 4, 18, 2, "rgba(190, 210, 230, 0.06)");
            }
        }
    }

    // 3. Upper Bulkhead Cryo Gallery Wall + Exposed Broken Panel Wiring (echoes Zona 3!)
    px(ctx, -arenaW, -arenaH, arenaW * 2, 108, "#10141f");
    px(ctx, -arenaW, -arenaH + 98, arenaW * 2, 10, "#242c3c");
    px(ctx, -arenaW, -arenaH + 108, arenaW * 2, 4, "#06080d");
    for (let bx = -arenaW + 32; bx < arenaW; bx += 128) {
        // Wall structural pilasters & cooling pipes
        px(ctx, bx, -arenaH, 16, 104, "#1a2030");
        px(ctx, bx + 2, -arenaH, 4, 104, "#2c3549");
        px(ctx, bx + 11, -arenaH, 2, 104, "#0a0d14");
        // Vent grate between pilasters
        px(ctx, bx + 36, -arenaH + 22, 68, 28, "#090c12");
        for (let vy = -arenaH + 26; vy < -arenaH + 48; vy += 6) {
            px(ctx, bx + 40, vy, 60, 2, "#242c3d");
        }
    }
    // Two damaged bulkhead wall panels showing orange/cyan copper wires
    for (const wx of [-430, 290]) {
        px(ctx, wx - 28, -arenaH + 56, 56, 36, "#080a0f");
        ctx.strokeStyle = "#3a4254";
        ctx.lineWidth = 2;
        ctx.strokeRect(wx - 28, -arenaH + 56, 56, 36);
        px(ctx, wx - 20, -arenaH + 62, 16, 4, "#d97a3a");
        px(ctx, wx - 14, -arenaH + 72, 24, 3, "#6ee7ff");
        px(ctx, wx - 22, -arenaH + 80, 12, 3, "#c94048");
        if (Math.floor(nowSec * 6 + wx) % 13 === 0) {
            px(ctx, wx + 4, -arenaH + 70, 5, 5, "#fff2cc");
        }
    }

    // 4. Lower Maintenance Trench & Overhead Shadow Bars
    px(ctx, -arenaW, arenaH - 68, arenaW * 2, 68, "#090c12");
    px(ctx, -arenaW, arenaH - 68, arenaW * 2, 5, "#2a3345");
    for (let tx = -arenaW + 24; tx < arenaW; tx += 96) {
        px(ctx, tx, arenaH - 54, 62, 36, "#0d121c");
        px(ctx, tx + 6, arenaH - 48, 50, 6, "#1f2738");
        px(ctx, tx + 6, arenaH - 36, 50, 6, "#1b2232");
    }

    // 5. Recessed Cryo-Stasis Walkway Band + Floor Hazard Chevrons
    px(ctx, -arenaW + 24, -104, arenaW * 2 - 110, 4, "rgba(156, 230, 242, 0.14)");
    px(ctx, -arenaW + 24, 108, arenaW * 2 - 110, 4, "rgba(229, 193, 88, 0.16)");
    // Hazard stripes near East Blast Door threshold
    for (let sy = -88; sy <= 82; sy += 20) {
        px(ctx, arenaW - 102, sy, 14, 10, (Math.floor((sy + 90) / 20) % 2 === 0) ? "#c89b3c" : "#181b24");
    }

    // 6. Central Walkway Power Conduits (Calibration Cradle -> East Blast Door!)
    const drawConduit = (yOff) => {
        px(ctx, 210, yOff, arenaW - 280, 6, "#0b0e15");
        if (conduitPow > 0.01) {
            const litLen = Math.round((arenaW - 280) * conduitPow);
            px(ctx, 210, yOff + 1, litLen, 4, "#6ee7ff");
            px(ctx, 210, yOff + 2, litLen, 2, "#e8fbff");
        } else {
            px(ctx, 210, yOff + 2, arenaW - 280, 2, "#2a3142");
        }
    };
    drawConduit(28);
    drawConduit(44);
    // Faint conduit feeding cradle from player pod + diegetic breathing LED breadcrumbs toward Cuna M-01!
    px(ctx, -84, -135, 6, 175, "#0d121c");
    px(ctx, -82, -135, 2, 175, "#6ee7ff");
    px(ctx, -84, 34, 310, 6, "#0d121c");
    px(ctx, -84, 36, 310, 2, "rgba(110, 231, 255, 0.55)");
    if (!pr?.weaponPicked) {
        for (let i = 0; i < 8; i++) {
            const lx = -62 + i * 34;
            const wave = 0.25 + 0.75 * Math.pow(Math.max(0, Math.sin(nowSec * 3.1 - i * 0.55)), 2);
            px(ctx, lx, 33, 6, 8, `rgba(110, 231, 255, ${(0.18 + wave * 0.65).toFixed(3)})`);
            px(ctx, lx + 1, 35, 4, 4, `rgba(235, 254, 255, ${(wave * 0.9).toFixed(3)})`);
        }
    }

    // 7. Calibration Cradle Floor Pad under Weapon+Dash pickup (x = 225, y = 36)
    ctx.save();
    ctx.translate(225, 36);
    px(ctx, -46, -34, 92, 68, "#10141e");
    ctx.strokeStyle = conduitPow > 0.2 ? "#e5c158" : "#6ee7ff";
    ctx.lineWidth = 2;
    ctx.strokeRect(-44, -32, 88, 64);
    ctx.strokeStyle = "rgba(229, 193, 88, 0.35)";
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.stroke();
    // Stencil mark
    ctx.fillStyle = "rgba(156, 230, 242, 0.55)";
    ctx.font = "bold 8px monospace";
    ctx.textAlign = "center";
    ctx.fillText("CUNA M-01", 0, 44);
    ctx.restore();

    // 8. Painted Floor Sector Stencil ("ALMACÉN 00-B")
    ctx.save();
    ctx.fillStyle = "rgba(198, 214, 232, 0.14)";
    ctx.font = "bold 20px monospace";
    ctx.textAlign = "center";
    ctx.fillText("ALMACÉN 00-B // ESTASIS", -190, 28);
    ctx.font = "bold 10px monospace";
    ctx.fillStyle = "rgba(156, 230, 242, 0.20)";
    ctx.fillText("LÍNEA ACTIVA · REGISTRO DE ESCUADRÓN", -190, 44);
    ctx.restore();

    // 9. Stasis Pod Row:
    //    Left ("detrás de ti"): 4 open abandoned pods (ancient empty + pilots 01, 03, 04)
    //    Player ("02"): opens dynamically during capsuleSeq!
    //    Right ("después de la tuya"): 4 closed frosted pods (random serials + subtle amber pod!)
    const podY = -176;
    const pods = [
        { x: -625, y: podY, state: "open",   label: "#00",            glitchSeed: 0.4 },
        { x: -495, y: podY, state: "open",   label: "U-01",           glitchSeed: 1.3 },
        { x: -365, y: podY, state: "open",   label: "U-03",           glitchSeed: 2.1 },
        { x: -235, y: podY, state: "open",   label: "U-04",           glitchSeed: 3.7 },
        { x: -80,  y: podY, state: "player", label: "U-02", isPlayer: true, openFrac: capsuleOpen, glitchSeed: 4.5 },
        { x: 75,   y: podY, state: "closed", label: closedSerials[0], goldHint: true, glitchSeed: 5.2 },
        { x: 210,  y: podY, state: "closed", label: closedSerials[1], glitchSeed: 6.1 },
        { x: 345,  y: podY, state: "closed", label: closedSerials[2], glitchSeed: 7.4 },
        { x: 480,  y: podY, state: "closed", label: closedSerials[3], glitchSeed: 8.8 }
    ];
    for (const pod of pods) drawCapsulePod(ctx, pod, nowSec);

    // 10. Heavy East Blast Door ("ACCESO // 1-1")
    ctx.save();
    ctx.translate(arenaW - 44, 0);
    // Exterior dark corridor void behind door
    px(ctx, -30, -76, 74, 152, "#06080d");
    if (doorOpen > 0.05) {
        const spill = ctx.createLinearGradient(-46, 0, 26, 0);
        spill.addColorStop(0, "rgba(110, 231, 255, 0)");
        spill.addColorStop(1, `rgba(110, 231, 255, ${(0.28 * doorOpen).toFixed(3)})`);
        ctx.fillStyle = spill;
        ctx.fillRect(-52, -72, 92, 144);
        // Illuminated floor guide arrows inviting player forward
        const aP = 0.5 + 0.5 * Math.sin(nowSec * 5);
        ctx.strokeStyle = `rgba(156, 230, 242, ${(aP * doorOpen).toFixed(2)})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-26, -12); ctx.lineTo(-10, 0); ctx.lineTo(-26, 12);
        ctx.moveTo(-12, -12); ctx.lineTo(4, 0); ctx.lineTo(-12, 12);
        ctx.stroke();
    }
    // Twin sliding heavy armored shutter leaves
    const slide = Math.round(doorOpen * 62);
    // Top leaf
    px(ctx, -20, -76 - slide, 36, 76, "#222938");
    px(ctx, -18, -74 - slide, 8, 72, "#39445a");
    px(ctx, -20, -6 - slide, 36, 6, doorOpen > 0.1 ? "#6ee7ff" : "#ff4455");
    // Bottom leaf
    px(ctx, -20, slide, 36, 76, "#222938");
    px(ctx, -18, 2 + slide, 8, 72, "#39445a");
    px(ctx, -20, slide, 36, 6, doorOpen > 0.1 ? "#6ee7ff" : "#ff4455");

    // Heavy outer steel blast frame + lock beacons
    px(ctx, -30, -88, 56, 16, "#161b26");
    px(ctx, -30, 72, 56, 16, "#161b26");
    ctx.strokeStyle = doorOpen > 0.2 ? "#6ee7ff" : "#e5c158";
    ctx.lineWidth = 2;
    ctx.strokeRect(-30, -88, 56, 16);
    ctx.strokeRect(-30, 72, 56, 16);
    const lockCol = doorOpen > 0.2 ? "#6ee7ff" : (Math.floor(nowSec * 3) % 2 === 0 ? "#ff4455" : "#801e29");
    px(ctx, -22, -83, 12, 6, lockCol);
    px(ctx, -22, 77, 12, 6, lockCol);
    ctx.restore();

    // 11. Ambient floor scuffs, fallen frost canisters & subtle dust motes
    for (const [fx, fy] of [[-540, 145], [-210, 190], [60, 185], [385, 198], [560, -90]]) {
        px(ctx, fx - 12, fy - 4, 24, 9, "#1c2230");
        px(ctx, fx - 10, fy - 3, 20, 3, "#49556e");
        px(ctx, fx - 12, fy - 4, 3, 9, "#e5c158");
    }
    for (let m = 0; m < 18; m++) {
        const mx = -arenaW + 70 + ((m * 97 + nowSec * (8 + (m % 4) * 3)) % (arenaW * 2 - 140));
        const my = -140 + ((m * 61) % 340) + Math.sin(nowSec * 1.4 + m) * 8;
        ctx.fillStyle = m % 3 === 0 ? "rgba(156, 230, 242, 0.20)" : "rgba(220, 232, 248, 0.12)";
        px(ctx, mx, my, 2, 2);
    }
}

// Monumental Protocolo de Invasión hydraulic steel crushing walls for Sector 1-1 finale!
export function drawCrushingWalls(ctx, arenaW, arenaH, crushProgress, nowSec) {
    if (!crushProgress || crushProgress <= 0.005) return;
    const p = Math.max(0, Math.min(1, crushProgress));
    const maxWallX = arenaW - 44;
    const maxWallY = arenaH - 44;
    const wallX = Math.round(p * maxWallX);
    const wallY = Math.round(p * maxWallY * 0.85);
    const blink = Math.floor(nowSec * 14) % 2 === 0;

    // Exact 04:17 AM PEM crimson containment warning flood (#b80d2d / #ff2644)!
    ctx.save();
    ctx.fillStyle = `rgba(184, 13, 45, ${(0.12 + p * 0.26 + (blink ? 0.06 : 0)).toFixed(3)})`;
    ctx.fillRect(-arenaW, -arenaH, arenaW * 2, arenaH * 2);

    const drawSlab = (x, y, w, h, vertical) => {
        px(ctx, x, y, w, h, "#161a24");
        px(ctx, x + 2, y + 2, Math.max(0, w - 4), Math.max(0, h - 4), "#222938");
        // Hydraulic ribbing lines
        if (vertical) {
            for (let rx = x + 16; rx < x + w - 16; rx += 28) {
                px(ctx, rx, y + 4, 6, h - 8, "#141822");
            }
        } else {
            for (let ry = y + 16; ry < y + h - 16; ry += 28) {
                px(ctx, x + 4, ry, w - 8, 6, "#141822");
            }
        }
        // Heavy yellow-black hazard strip along leading crushing edge
        const edge = 18;
        if (vertical) {
            const ex = x < 0 ? x + w - edge : x;
            for (let sy = y; sy < y + h; sy += 24) {
                px(ctx, ex, sy, edge, 12, (Math.floor((sy + 1000) / 24) % 2 === 0) ? "#e5b642" : "#12151d");
            }
            px(ctx, x < 0 ? x + w - 4 : x, y, 4, h, blink ? "#ff2644" : "#ffdbe0");
        } else {
            const ey = y < 0 ? y + h - edge : y;
            for (let sx = x; sx < x + w; sx += 24) {
                px(ctx, sx, ey, 12, edge, (Math.floor((sx + 1000) / 24) % 2 === 0) ? "#e5b642" : "#12151d");
            }
            px(ctx, x, y < 0 ? y + h - 4 : y, w, 4, blink ? "#ff2644" : "#ffdbe0");
        }
    };

    // Left & Right crushing steel slabs
    drawSlab(-arenaW, -arenaH, wallX, arenaH * 2, true);
    drawSlab(arenaW - wallX, -arenaH, wallX, arenaH * 2, true);
    // Top & Bottom clamping slabs
    drawSlab(-arenaW, -arenaH, arenaW * 2, wallY, false);
    drawSlab(-arenaW, arenaH - wallY, arenaW * 2, wallY, false);

    // Grinding spark shower right along inner crushing edges!
    for (let k = 0; k < 8; k++) {
        const sy = -arenaH + wallY + ((k * 73 + nowSec * 190) % Math.max(20, (arenaH - wallY) * 2));
        px(ctx, -arenaW + wallX - 2, sy, 6, 3, k % 2 === 0 ? "#ffe596" : "#ff5c72");
        px(ctx, arenaW - wallX - 4, sy, 6, 3, k % 2 === 0 ? "#ffe596" : "#ff5c72");
    }

    // Crisp PEM crimson laser threat frame closing around remaining space
    ctx.strokeStyle = blink ? "#ff2644" : "rgba(255, 38, 68, 0.72)";
    ctx.lineWidth = 3;
    ctx.strokeRect(-arenaW + wallX, -arenaH + wallY, (arenaW - wallX) * 2, (arenaH - wallY) * 2);
    ctx.restore();
}
