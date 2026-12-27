// Zona 2 — El Gran Teatro: Non-Humanoid Faceless Theatrical Automata Sprites
// ZERO eyes, ZERO humanoid silhouettes — handcrafted carved wood, porcelain, origami, tin & brass constructs!

function drawGroundShadow(ctx, rx, ry, yOff = 18) {
    ctx.fillStyle = "rgba(8, 4, 8, 0.46)";
    ctx.beginPath();
    ctx.ellipse(0, yOff, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
}

export function drawTheaterEnemy(ctx, e, nowSec, flash) {
    const t = nowSec;
    const hitCol = "#ffffff";

    // === ACT I: EL BOSQUE DE LAS INVITACIONES ===
    if (e.kind === "theater_puppet") {
        // Faceless geometric marionette: wooden cross-beam on silk strings suspending a carved kite/hourglass construct!
        const sway = Math.sin(t * 6.5 + (e.x || 0) * 0.03) * 0.14;
        const paddleSwing = Math.sin(t * 7.8 + (e.x || 0) * 0.04) * 0.24;
        drawGroundShadow(ctx, 14, 5, 20);

        // Overhead control strings & notched mahogany cross-bar
        ctx.strokeStyle = "rgba(244, 236, 214, 0.44)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-11, -11); ctx.lineTo(-15, -48);
        ctx.moveTo(11, -11);  ctx.lineTo(15, -48);
        ctx.moveTo(0, -21);   ctx.lineTo(0, -52);
        ctx.stroke();
        ctx.fillStyle = "#5c3b24"; ctx.strokeStyle = "#160d08"; ctx.lineWidth = 1.5;
        ctx.fillRect(-17, -53, 34, 4.5); ctx.strokeRect(-17, -53, 34, 4.5);
        ctx.fillStyle = "#d8b458"; ctx.fillRect(-2, -55, 4, 8);

        ctx.rotate(sway);
        if (e.telegraph > 0) {
            ctx.strokeStyle = "rgba(218, 174, 84, 0.88)";
            ctx.lineWidth = 2;
            ctx.setLineDash([4, 4]);
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo((e.chargeDx || 0) * 95, (e.chargeDy || 1) * 95); ctx.stroke();
            ctx.setLineDash([]);
        }
        // Hinged wooden diamond clapper paddles (non-humanoid stabilizers)
        for (const side of [-1, 1]) {
            ctx.save();
            ctx.translate(side * 12, -2);
            ctx.rotate(side * (0.28 + paddleSwing));
            ctx.fillStyle = flash ? hitCol : "#8c5c38"; ctx.strokeStyle = "#140c08"; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(side * 8, 2); ctx.lineTo(0, 12); ctx.lineTo(side * -3, 3); ctx.closePath();
            ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#e5c158"; ctx.fillRect(-1.5, -1, 3, 3);
            ctx.restore();
        }
        // Carved mahogany kite-hourglass body with velvet diamond sash & brass pins
        ctx.fillStyle = flash ? hitCol : "#7d4f30"; ctx.strokeStyle = "#120a07"; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -21); ctx.lineTo(12, -4); ctx.lineTo(7, 13); ctx.lineTo(0, 17); ctx.lineTo(-7, 13); ctx.lineTo(-12, -4);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = flash ? hitCol : "#a87246";
        ctx.beginPath(); ctx.moveTo(0, -19); ctx.lineTo(-1, 15); ctx.lineTo(-10, -4); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#4b1826"; ctx.strokeStyle = "#d8b458"; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(7, 2); ctx.lineTo(0, 10); ctx.lineTo(-7, 2); ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Smooth blank ivory oval plaque w/ single vertical keyhole seam (NO eyes, NO mouth!)
        ctx.fillStyle = flash ? hitCol : "#efe6d4"; ctx.strokeStyle = "#140d0a"; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(0, -12, 6.8, 8.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#1b1214";
        ctx.fillRect(-1.2, -17, 2.4, 9.5);
        ctx.beginPath(); ctx.arc(0, -15, 2.2, 0, Math.PI * 2); ctx.fill();
        return true;
    }

    if (e.kind === "theater_bush") {
        // Painted cardboard cypress topiary flat on rolling brass caster wheels w/ slotted acorn hatch (NO eyes!)
        const open = Boolean(e.bushOpen);
        const wSpin = t * 6;
        drawGroundShadow(ctx, 20, 6, 18);

        for (const wx of [-11, 11]) {
            ctx.fillStyle = "#4a301d"; ctx.strokeStyle = "#120b07"; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.arc(wx, 14, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#d8b458";
            ctx.fillRect(wx + Math.cos(wSpin) * 2.5 - 1, 14 + Math.sin(wSpin) * 2.5 - 1, 2, 2);
        }
        // Wooden planter box base & diagonal cardboard easel brace
        ctx.strokeStyle = "#6e4c30"; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(14, -4); ctx.lineTo(24, 15); ctx.stroke();
        ctx.fillStyle = "#5c3d28"; ctx.strokeStyle = "#140c08"; ctx.lineWidth = 1.6;
        ctx.fillRect(-14, 6, 28, 8); ctx.strokeRect(-14, 6, 28, 8);
        ctx.fillStyle = "#d8b458"; ctx.fillRect(-12, 7, 24, 2);

        // Layered scalloped cardboard topiary foliage w/ ivory cut edge
        const popY = open ? -5 : 0;
        ctx.fillStyle = flash ? hitCol : "#204c3b"; ctx.strokeStyle = "#dcd3b8"; ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(-11, 1 + popY, 11.5, 0, Math.PI * 2);
        ctx.arc(11, 1 + popY, 11.5, 0, Math.PI * 2);
        ctx.arc(0, -9 + popY, 13.5, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = flash ? hitCol : "#326e56";
        ctx.beginPath();
        ctx.arc(-8, -3 + popY, 8, 0, Math.PI * 2);
        ctx.arc(8, -3 + popY, 8, 0, Math.PI * 2);
        ctx.arc(0, -12 + popY, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#f2c86b"; ctx.fillRect(-10, -5 + popY, 3, 3); ctx.fillRect(8, -9 + popY, 3, 3);
        ctx.fillStyle = "#d9788e"; ctx.fillRect(4, 1 + popY, 3, 3);
        // Brass mechanical shutter hatch releasing glowing embers (NO eyes!)
        ctx.fillStyle = "#161918"; ctx.strokeStyle = "#c9a658"; ctx.lineWidth = 1.4;
        ctx.fillRect(-7, -5, 14, open ? 9 : 4); ctx.strokeRect(-7, -5, 14, open ? 9 : 4);
        ctx.fillStyle = open ? "#ffe08a" : "#4a7866";
        ctx.fillRect(-4.5, -3, 9, open ? 5 : 1.5);
        return true;
    }

    if (e.kind === "theater_sprite") {
        // Delicate folded ivory origami star-moth on a gleaming stage wire (NO face!)
        const flap = Math.sin(t * 16 + (e.x || 0) * 0.05) * 0.45;
        drawGroundShadow(ctx, 10, 4, 22);
        ctx.strokeStyle = "rgba(255, 248, 220, 0.30)"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(0, -44); ctx.stroke();
        ctx.strokeStyle = "#9eb8cb"; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(0, 6); ctx.quadraticCurveTo(Math.sin(t * 8) * 10, 14, Math.cos(t * 6) * 8, 22); ctx.stroke();
        for (const side of [-1, 1]) {
            ctx.save();
            ctx.scale(side, 1);
            ctx.rotate(flap);
            ctx.fillStyle = flash ? hitCol : "#f4f0e4"; ctx.strokeStyle = "#c9a658"; ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.moveTo(2, -2); ctx.lineTo(19, -15); ctx.lineTo(14, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#dfd4b8";
            ctx.beginPath(); ctx.moveTo(2, -2); ctx.lineTo(12, -5); ctx.lineTo(14, 4); ctx.closePath(); ctx.fill();
            ctx.fillStyle = "#ffe296";
            ctx.beginPath(); ctx.moveTo(2, 2); ctx.lineTo(12, 8); ctx.lineTo(6, 12); ctx.closePath(); ctx.fill();
            ctx.restore();
        }
        const sg = ctx.createRadialGradient(0, 0, 1, 0, 0, 16);
        sg.addColorStop(0, "rgba(255, 242, 180, 0.65)"); sg.addColorStop(1, "rgba(255, 220, 140, 0)");
        ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = flash ? hitCol : "#fff6d8"; ctx.strokeStyle = "#c9a046"; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(6, 0); ctx.lineTo(0, 10); ctx.lineTo(-6, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        return true;
    }

    if (e.kind === "theater_lantern") {
        const bob = Math.sin(t * 5 + (e.x || 0) * 0.04) * 4;
        drawGroundShadow(ctx, 13, 5, 20);
        ctx.translate(0, bob);
        const lg = ctx.createRadialGradient(0, 0, 2, 0, 0, 34);
        lg.addColorStop(0, "rgba(255, 228, 150, 0.5)"); lg.addColorStop(1, "rgba(255, 190, 90, 0)");
        ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = flash ? hitCol : "#ffeaa0"; ctx.strokeStyle = "#2b1c10"; ctx.lineWidth = 1.8;
        ctx.fillRect(-10, -11, 20, 22); ctx.strokeRect(-10, -11, 20, 22);
        const fl = 1 + Math.sin(t * 14) * 0.2;
        ctx.fillStyle = "#ffaa3c"; ctx.beginPath(); ctx.ellipse(0, 2, 4.5, 6 * fl, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.ellipse(0, 3, 2.2, 3.2 * fl, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#b88c38"; ctx.fillRect(-1, -11, 2, 22);
        ctx.fillRect(-13, -15, 26, 5); ctx.strokeRect(-13, -15, 26, 5);
        ctx.fillRect(-12, 10, 24, 5); ctx.strokeRect(-12, 10, 24, 5);
        ctx.fillStyle = "#d8b458"; ctx.fillRect(-6, -19, 12, 4);
        ctx.strokeStyle = "#e5c158"; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(0, -22, 4, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = "#a82436"; ctx.fillRect(-2, 15, 4, 6);
        return true;
    }

    // === ACT II: LA CORTE DE LOS APLAUSOS ===
    if (e.kind === "theater_guard") {
        // Faceless heraldic shield-totem construct hovering over a pleated velvet banner (NO helmet/eyes!)
        const isCap = Boolean(e.bossTitle);
        const sc = isCap ? 1.38 : 1.0;
        const bob = Math.sin(t * 3.5 + (e.x || 0) * 0.04) * 2;
        drawGroundShadow(ctx, 18 * sc, 6 * sc, 21 * sc);
        ctx.scale(sc, sc);
        ctx.translate(0, bob);

        // Pleated crimson royal backing banner skirt
        ctx.fillStyle = isCap ? "#4c101d" : "#6e1826"; ctx.strokeStyle = "#d8b458"; ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-14, -10); ctx.lineTo(14, -10); ctx.lineTo(12, 20); ctx.lineTo(0, 14); ctx.lineTo(-12, 20);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Ornate brushed-tin heater shield monolith chassis
        ctx.fillStyle = flash ? hitCol : "#9ba3b2"; ctx.strokeStyle = "#101218"; ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-14, -16); ctx.lineTo(14, -16); ctx.lineTo(14, 4); ctx.lineTo(0, 16); ctx.lineTo(-14, 4);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,0.24)";
        ctx.beginPath(); ctx.moveTo(-12, -14); ctx.lineTo(-2, -14); ctx.lineTo(-2, 12); ctx.lineTo(-12, 3); ctx.closePath(); ctx.fill();
        // Gold heraldic cross & spinning brass crest dial (NO face!)
        ctx.fillStyle = isCap ? "#e5c158" : "#962433";
        ctx.fillRect(-3, -14, 6, 26); ctx.fillRect(-12, -5, 24, 5);
        ctx.fillStyle = "#141016"; ctx.strokeStyle = "#e5c158"; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(0, -3, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = isCap ? "#fff0be" : "#e5c158"; ctx.lineWidth = 1.6;
        const spin = t * (isCap ? 2.4 : 1.4);
        ctx.beginPath(); ctx.moveTo(Math.cos(spin) * -4, -3 + Math.sin(spin) * -4); ctx.lineTo(Math.cos(spin) * 4, -3 + Math.sin(spin) * 4); ctx.stroke();
        // Crowned bell finial atop shield
        ctx.fillStyle = isCap ? "#e5c158" : "#cfd4de"; ctx.strokeStyle = "#101218"; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(-8, -16); ctx.lineTo(-5, -26); ctx.lineTo(0, -21); ctx.lineTo(5, -26); ctx.lineTo(8, -16); ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Floating gilded halberd beside construct
        ctx.strokeStyle = "#5c3d28"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(19, 17); ctx.lineTo(19, -28); ctx.stroke();
        ctx.fillStyle = "#e5c158"; ctx.strokeStyle = "#16100a"; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(19, -36); ctx.lineTo(28, -21); ctx.lineTo(19, -15); ctx.closePath(); ctx.fill(); ctx.stroke();
        return true;
    }

    if (e.kind === "theater_jester") {
        // Non-humanoid brass spring-drum box w/ twin bell horns (NO head, NO eyes, NO mouth!)
        drawGroundShadow(ctx, 15, 5, 20);
        const coilStretch = (e.jumpOffset || 0) > 4 ? 1.35 : 1.0;
        ctx.strokeStyle = "#d4d6e0"; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(-7, 16); ctx.lineTo(7, 12); ctx.lineTo(-7, 8); ctx.lineTo(7, 4); ctx.lineTo(0, 0); ctx.stroke();
        ctx.save();
        ctx.scale(1, coilStretch);
        // Checkered crimson & ivory velvet ruff collar
        ctx.fillStyle = "#f4f0e4"; ctx.strokeStyle = "#140c14"; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-15, 0); ctx.lineTo(-7, -8); ctx.lineTo(0, 2); ctx.lineTo(7, -8); ctx.lineTo(15, 0); ctx.lineTo(0, 8); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#9e2436"; ctx.fillRect(-10, -2, 5, 4); ctx.fillRect(5, -2, 5, 4);
        // Ornate faceless diamond bell-drum resonator
        ctx.fillStyle = flash ? hitCol : "#4a2238"; ctx.strokeStyle = "#e5c158"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, -23); ctx.lineTo(11, -12); ctx.lineTo(0, -1); ctx.lineTo(-11, -12); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#efe6d4";
        ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(5.5, -12); ctx.lineTo(0, -6); ctx.lineTo(-5.5, -12); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#c9a658"; ctx.fillRect(-1.5, -14, 3, 4);
        // Twin drooping bell-tipped horns
        for (const side of [-1, 1]) {
            ctx.fillStyle = side < 0 ? "#8c2444" : "#3a2c5e"; ctx.strokeStyle = "#140c14"; ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(side * 2, -21); ctx.quadraticCurveTo(side * 16, -34, side * 21, -17); ctx.lineTo(side * 10, -17);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#ffe08a";
            ctx.beginPath(); ctx.arc(side * 21, -16, 3.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        ctx.restore();
        return true;
    }

    if (e.kind === "theater_cello") {
        // Ornate animated lacquered mahogany cello sweeping a glowing horsehair bow!
        const drawBack = (e.bowDraw || 0) * 14;
        drawGroundShadow(ctx, 18, 6, 22);
        ctx.strokeStyle = "#c9cdd6"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(0, 22); ctx.stroke();
        ctx.fillStyle = "#3b2316"; ctx.strokeStyle = "#120a06"; ctx.lineWidth = 1.6;
        ctx.fillRect(-3, -34, 6, 20); ctx.strokeRect(-3, -34, 6, 20);
        ctx.fillStyle = "#d8b458"; ctx.fillRect(-6, -32, 12, 2.5); ctx.fillRect(-6, -27, 12, 2.5);
        ctx.fillStyle = flash ? hitCol : "#8c4224"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, -8, 12, 0, Math.PI * 2); ctx.arc(0, 6, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#b55d34"; ctx.beginPath(); ctx.arc(-3, 5, 9, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#1e0e08"; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-8, -2); ctx.lineTo(-9, 9); ctx.moveTo(8, -2); ctx.lineTo(9, 9); ctx.stroke();
        ctx.fillStyle = "#e5c158"; ctx.fillRect(-5, 3, 10, 2.5);
        ctx.strokeStyle = "rgba(255, 245, 215, 0.72)"; ctx.lineWidth = 0.8;
        for (const sx of [-2, 0, 2]) { ctx.beginPath(); ctx.moveTo(sx, -30); ctx.lineTo(sx, 14); ctx.stroke(); }
        ctx.save();
        ctx.translate(drawBack, Math.sin(t * 4) * 2);
        ctx.rotate(-0.22);
        if (drawBack > 3) {
            ctx.strokeStyle = "rgba(255, 224, 140, 0.55)"; ctx.lineWidth = 5;
            ctx.beginPath(); ctx.moveTo(-24, 2); ctx.lineTo(24, 2); ctx.stroke();
        }
        ctx.strokeStyle = "#f4ebd4"; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-24, 2); ctx.lineTo(24, 2); ctx.stroke();
        ctx.strokeStyle = "#4d2b18"; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-24, -1); ctx.lineTo(24, -1); ctx.stroke();
        ctx.restore();
        return true;
    }

    if (e.kind === "theater_actor") {
        // Faceless hollow iron dress-form cloak crowned by a bisected clockwork porcelain disc (NO eyes, NO face!)
        const sway = Math.sin(t * 4.5 + (e.x || 0) * 0.03) * 0.08;
        drawGroundShadow(ctx, 16, 5, 20);
        ctx.rotate(sway);
        // Iron mannequin hoop cage peeking below cloak hem
        ctx.strokeStyle = "#5c6070"; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.ellipse(0, 16, 13, 4.5, 0, 0, Math.PI * 2); ctx.stroke();
        // Flowing plum velvet stage cloak w/ tattered gold-trimmed hem
        ctx.fillStyle = flash ? hitCol : "#3d2236"; ctx.strokeStyle = "#100c14"; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-14, 15); ctx.lineTo(-9, -9); ctx.lineTo(9, -9); ctx.lineTo(15, 15);
        ctx.lineTo(5, 11); ctx.lineTo(0, 17); ctx.lineTo(-6, 11);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Draped dried-crimson shawl & brass hoop finial
        ctx.fillStyle = "#8c2438"; ctx.fillRect(-13, -10, 26, 5.5);
        ctx.fillStyle = "#d8b458"; ctx.fillRect(-12, -10, 24, 1.5);
        // Bisected smooth blank porcelain mirror disc showing tiny spinning brass gear inside (NO eyes!)
        ctx.fillStyle = flash ? hitCol : "#efe6d4"; ctx.strokeStyle = "#140d14"; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.ellipse(-3, -19, 8.5, 10, 0, 0.45 * Math.PI, 1.55 * Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#222633"; ctx.strokeStyle = "#c9a658"; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.ellipse(3, -19, 8.5, 10, 0, -0.55 * Math.PI, 0.55 * Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Spinning antique brass gear inside the open half
        ctx.strokeStyle = "#e5c158"; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(5, -19, 4, 0, Math.PI * 2); ctx.stroke();
        const ga = t * 2.8;
        ctx.beginPath();
        ctx.moveTo(5 + Math.cos(ga) * -5, -19 + Math.sin(ga) * -5);
        ctx.lineTo(5 + Math.cos(ga) * 5, -19 + Math.sin(ga) * 5);
        ctx.stroke();
        return true;
    }

    // === ACT III: EL ESTRENO VACÍO ===
    if (e.kind === "theater_swan") {
        // Crisp folded origami-porcelain ballet swan (smooth neck & gilded creases, zero eyes!)
        const wingBeat = Math.sin(t * 7 + (e.x || 0) * 0.03) * 0.25;
        drawGroundShadow(ctx, 14, 5, 21);
        for (const side of [-1, 1]) {
            ctx.save();
            ctx.scale(side, 1);
            ctx.rotate(wingBeat);
            ctx.fillStyle = flash ? hitCol : "#f7f1e8"; ctx.strokeStyle = "#c9a658"; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.moveTo(2, -2); ctx.lineTo(23, -16); ctx.lineTo(24, 0); ctx.lineTo(14, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#e8cfd8";
            ctx.beginPath(); ctx.moveTo(4, 2); ctx.lineTo(17, -6); ctx.lineTo(15, 6); ctx.closePath(); ctx.fill();
            ctx.restore();
        }
        ctx.fillStyle = "#f2dfe6"; ctx.strokeStyle = "#261822"; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.ellipse(0, 6, 13, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = flash ? hitCol : "#fffaf0"; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.ellipse(0, 2, 8, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "#fffaf0"; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(0, -4); ctx.quadraticCurveTo(6, -15, 1, -22); ctx.stroke();
        ctx.fillStyle = "#fffaf0"; ctx.strokeStyle = "#261822"; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(1, -22, 4.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#e5c158";
        ctx.beginPath(); ctx.moveTo(5, -22); ctx.lineTo(11, -20); ctx.lineTo(5, -19); ctx.closePath(); ctx.fill();
        return true;
    }

    if (e.kind === "theater_chandelier") {
        // Grand fallen wrought-iron crystal chandelier dripping amber wax candles & glittering prisms
        const sway = Math.sin(t * 2.5) * 0.08;
        drawGroundShadow(ctx, 20, 7, 24);
        ctx.rotate(sway);
        ctx.strokeStyle = "#6e6862"; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(0, -34); ctx.stroke();
        const cg = ctx.createRadialGradient(0, -4, 4, 0, -4, 44);
        cg.addColorStop(0, "rgba(255, 224, 146, 0.36)"); cg.addColorStop(1, "rgba(255, 190, 90, 0)");
        ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(0, -4, 44, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#d8b458"; ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-22, -4); ctx.quadraticCurveTo(-12, 12, 0, 8); ctx.quadraticCurveTo(12, 12, 22, -4);
        ctx.moveTo(-12, -10); ctx.quadraticCurveTo(-6, 4, 0, 2); ctx.quadraticCurveTo(6, 4, 12, -10);
        ctx.stroke();
        ctx.fillStyle = flash ? hitCol : "#c99b42"; ctx.strokeStyle = "#1c1208"; ctx.lineWidth = 1.6;
        ctx.fillRect(-4, -18, 8, 28); ctx.strokeRect(-4, -18, 8, 28);
        ctx.fillStyle = "#c8e6f4";
        for (const px of [-16, -6, 6, 16]) {
            ctx.beginPath(); ctx.moveTo(px, 8); ctx.lineTo(px + 2.5, 14); ctx.lineTo(px, 19); ctx.lineTo(px - 2.5, 14); ctx.closePath(); ctx.fill();
        }
        for (const [cx, cy] of [[-22, -6], [-12, -12], [0, -20], [12, -12], [22, -6]]) {
            ctx.fillStyle = "#f5efe0"; ctx.fillRect(cx - 2, cy - 8, 4, 8);
            const fl = 1 + Math.sin(t * 14 + cx) * 0.25;
            ctx.fillStyle = "#ffbb45"; ctx.beginPath(); ctx.ellipse(cx, cy - 11, 2.5, 4 * fl, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#ffffff"; ctx.fillRect(cx - 1, cy - 12, 2, 2);
        }
        return true;
    }

    // === HOLOGRAM / COMPACT PREVIEW: «LA PRINCESA» (Non-Humanoid Music-Box Pavilion Seraph!) ===
    if (e.kind === "theater_princess") {
        const isP2 = e.phase >= 2;
        const bob = Math.sin(t * 2.4) * 3;
        drawGroundShadow(ctx, 28, 8, 34);
        ctx.translate(0, bob);

        // Counter-rotating brass astrolabe halo
        ctx.save();
        ctx.translate(0, -18);
        ctx.rotate(t * 0.5);
        ctx.strokeStyle = "#c9a658"; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();

        // Silk-ribbon moth wing plumes behind pavilion
        for (const side of [-1, 1]) {
            ctx.fillStyle = isP2 ? "#6e1c2b" : "#4a1726";
            ctx.strokeStyle = "#c9a658"; ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(side * 6, -12);
            ctx.quadraticCurveTo(side * 42, -26, side * 38, 12);
            ctx.lineTo(side * 12, 18); ctx.closePath(); ctx.fill(); ctx.stroke();
        }
        // Bell-shaped crimson-and-ivory theater pavilion skirt
        ctx.fillStyle = flash ? hitCol : "#3d1220"; ctx.strokeStyle = "#d8b458"; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(-14, -8); ctx.lineTo(14, -8); ctx.lineTo(28, 28); ctx.lineTo(-28, 28); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Open miniature stage chest revealing glowing golden music-box cylinder
        ctx.fillStyle = "#120a12"; ctx.fillRect(-9, -4, 18, 18);
        ctx.fillStyle = isP2 ? "#b8d0e0" : "#f0d898";
        ctx.fillRect(-3.5, 0, 7, 10);
        // Floating smooth crescent porcelain mirror crest (ZERO eyes, ZERO face!)
        ctx.fillStyle = flash ? hitCol : "#efe6d8"; ctx.strokeStyle = "#140f14"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, -24, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = isP2 ? "#161926" : "#c9a658";
        ctx.beginPath(); ctx.arc(isP2 ? 3 : 4, -25, 10, 0, Math.PI * 2); ctx.fill();
        return true;
    }

    return false;
}
