// Zona 2 — El Gran Teatro: High-Detail Handcrafted Pixel-Art Bestiary & Boss Sprites

function drawGroundShadow(ctx, rx, ry, yOff = 18) {
    ctx.fillStyle = "rgba(8, 4, 8, 0.44)";
    ctx.beginPath();
    ctx.ellipse(0, yOff, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
}

export function drawTheaterEnemy(ctx, e, nowSec, flash) {
    const t = nowSec;
    const hitCol = "#ffffff";

    // === ACT I: EL BOSQUE DE CARTÓN ===
    if (e.kind === "theater_puppet") {
        const sway = Math.sin(t * 7 + (e.x || 0) * 0.03) * 0.14;
        const armSwing = Math.sin(t * 8 + (e.x || 0) * 0.04) * 4;
        drawGroundShadow(ctx, 14, 5, 20);

        // Overhead control strings & wooden cross-bar
        ctx.strokeStyle = "rgba(244, 236, 214, 0.42)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-10, -10); ctx.lineTo(-14, -48);
        ctx.moveTo(10, -10); ctx.lineTo(14, -48);
        ctx.moveTo(0, -18); ctx.lineTo(0, -50);
        ctx.stroke();
        ctx.fillStyle = "#6e472c"; ctx.strokeStyle = "#160d08"; ctx.lineWidth = 1.4;
        ctx.fillRect(-16, -52, 32, 4.5); ctx.strokeRect(-16, -52, 32, 4.5);

        ctx.rotate(sway);
        if (e.telegraph > 0) {
            ctx.strokeStyle = "rgba(255, 86, 98, 0.88)";
            ctx.lineWidth = 2;
            ctx.setLineDash([4, 4]);
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo((e.chargeDx || 0) * 95, (e.chargeDy || 1) * 95); ctx.stroke();
            ctx.setLineDash([]);
        }
        // Dangling jointed legs
        ctx.fillStyle = flash ? hitCol : "#8c5c38"; ctx.strokeStyle = "#140c08"; ctx.lineWidth = 1.6;
        ctx.fillRect(-7, 10, 5, 9); ctx.strokeRect(-7, 10, 5, 9);
        ctx.fillRect(2, 10, 5, 9); ctx.strokeRect(2, 10, 5, 9);
        // Swinging wooden arms
        ctx.fillRect(-15, -4 + armSwing * 0.4, 5, 11); ctx.strokeRect(-15, -4 + armSwing * 0.4, 5, 11);
        ctx.fillRect(10, -4 - armSwing * 0.4, 5, 11); ctx.strokeRect(10, -4 - armSwing * 0.4, 5, 11);
        // Carved vest torso with two-tone woodgrain & stitched buttons
        ctx.fillStyle = flash ? hitCol : "#a87349"; ctx.lineWidth = 2;
        ctx.fillRect(-10, -7, 20, 18); ctx.strokeRect(-10, -7, 20, 18);
        ctx.fillStyle = flash ? hitCol : "#3d4859";
        ctx.fillRect(-9, -6, 18, 12);
        ctx.fillStyle = "#e5c158";
        ctx.fillRect(-1.5, -1, 3, 2.5); ctx.fillRect(-1.5, 3, 3, 2.5);
        // Crisp red bow tie
        ctx.fillStyle = "#c93848";
        ctx.fillRect(-6, -6, 12, 4.5);
        ctx.fillStyle = "#f27885"; ctx.fillRect(-1.5, -5.5, 3, 3.5);
        // Round carved wooden head + shiny button eyes + rosy blush
        ctx.fillStyle = flash ? hitCol : "#deb98f";
        ctx.beginPath(); ctx.arc(0, -16, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "rgba(255, 240, 210, 0.4)";
        ctx.fillRect(-6, -23, 5, 2.5);
        ctx.fillStyle = "#161014";
        ctx.fillRect(-4.5, -18, 2.8, 3.2); ctx.fillRect(2, -18, 2.8, 3.2);
        ctx.fillStyle = "#fff8ee";
        ctx.fillRect(-4, -18, 1.1, 1.1); ctx.fillRect(2.5, -18, 1.1, 1.1);
        ctx.fillStyle = "#e06d7a";
        ctx.fillRect(-7, -14, 3, 2); ctx.fillRect(4.5, -14, 3, 2);
        // Cute tiny top hat cap
        ctx.fillStyle = "#261d24"; ctx.fillRect(-7, -27, 14, 4); ctx.fillRect(-5, -31, 10, 5);
        return true;
    }

    if (e.kind === "theater_bush") {
        // Cardboard hedge prop on rolling wooden caster wheels!
        const open = Boolean(e.bushOpen);
        const wSpin = t * 6;
        drawGroundShadow(ctx, 20, 6, 18);

        // Two wooden caster wheels peaking beneath
        for (const wx of [-11, 11]) {
            ctx.fillStyle = "#593b24"; ctx.strokeStyle = "#120b07"; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.arc(wx, 14, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#c99b58";
            ctx.fillRect(wx + Math.cos(wSpin) * 2.5 - 1, 14 + Math.sin(wSpin) * 2.5 - 1, 2, 2);
        }
        // Wooden easel strut behind right edge
        ctx.strokeStyle = "#6e4c30"; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(14, -4); ctx.lineTo(24, 15); ctx.stroke();

        // Layered scalloped cardboard foliage
        const popY = open ? -6 : 0;
        ctx.fillStyle = flash ? hitCol : "#255744"; ctx.strokeStyle = "#dcd3b8"; ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(-11, 2 + popY, 12, 0, Math.PI * 2);
        ctx.arc(11, 2 + popY, 12, 0, Math.PI * 2);
        ctx.arc(0, -7 + popY, 14, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();

        ctx.fillStyle = flash ? hitCol : "#38785e";
        ctx.beginPath();
        ctx.arc(-8, -2 + popY, 8, 0, Math.PI * 2);
        ctx.arc(8, -2 + popY, 8, 0, Math.PI * 2);
        ctx.arc(0, -10 + popY, 9, 0, Math.PI * 2);
        ctx.fill();
        // Little painted flowers / berries
        ctx.fillStyle = "#f2c86b";
        ctx.fillRect(-10, -4 + popY, 3, 3);
        ctx.fillRect(8, -8 + popY, 3, 3);
        ctx.fillStyle = "#f598aa";
        ctx.fillRect(4, 2 + popY, 3, 3);

        // Dark peeking eye slot (opens wide right before acorn burst!)
        ctx.fillStyle = "#0e1210";
        ctx.fillRect(-9, -4, 18, open ? 9 : 4.5);
        ctx.fillStyle = open ? "#ffda6b" : "#9ce6b8";
        ctx.fillRect(-6, -3, 3.5, open ? 5 : 2.5);
        ctx.fillRect(2.5, -3, 3.5, open ? 5 : 2.5);
        return true;
    }

    if (e.kind === "theater_sprite") {
        // Delicate origami paper fairy on an invisible stage wire!
        const flap = Math.sin(t * 16 + (e.x || 0) * 0.05) * 0.45;
        drawGroundShadow(ctx, 10, 4, 22);

        // Invisible wire glint rising upward
        ctx.strokeStyle = "rgba(255, 248, 220, 0.28)";
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(0, -44); ctx.stroke();

        // Trailing fluttering silk ribbon
        ctx.strokeStyle = "#9ce6f2"; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, 6);
        ctx.quadraticCurveTo(Math.sin(t * 8) * 10, 14, Math.cos(t * 6) * 8, 22);
        ctx.stroke();

        // Folded triangular origami wings
        for (const side of [-1, 1]) {
            ctx.save();
            ctx.scale(side, 1);
            ctx.rotate(flap);
            ctx.fillStyle = flash ? hitCol : "#f4f0e4";
            ctx.strokeStyle = "#c9b998"; ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(2, -2); ctx.lineTo(18, -14); ctx.lineTo(14, 4); ctx.closePath();
            ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#ffe296";
            ctx.beginPath();
            ctx.moveTo(2, 2); ctx.lineTo(12, 8); ctx.lineTo(6, 12); ctx.closePath();
            ctx.fill();
            ctx.restore();
        }
        // Star-glow core body
        const sg = ctx.createRadialGradient(0, 0, 1, 0, 0, 16);
        sg.addColorStop(0, "rgba(255, 242, 180, 0.7)");
        sg.addColorStop(1, "rgba(255, 220, 140, 0)");
        ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = flash ? hitCol : "#fff6d8"; ctx.strokeStyle = "#c9a046"; ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, -10); ctx.lineTo(6, 0); ctx.lineTo(0, 10); ctx.lineTo(-6, 0); ctx.closePath();
        ctx.fill(); ctx.stroke();
        return true;
    }

    if (e.kind === "theater_lantern") {
        const bob = Math.sin(t * 5 + (e.x || 0) * 0.04) * 4;
        drawGroundShadow(ctx, 13, 5, 20);
        ctx.translate(0, bob);
        const lg = ctx.createRadialGradient(0, 0, 2, 0, 0, 34);
        lg.addColorStop(0, "rgba(255, 228, 150, 0.5)");
        lg.addColorStop(1, "rgba(255, 190, 90, 0)");
        ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill();
        // Ornate brass frame & glass panes
        ctx.fillStyle = flash ? hitCol : "#ffeaa0"; ctx.strokeStyle = "#2b1c10"; ctx.lineWidth = 1.8;
        ctx.fillRect(-10, -11, 20, 22); ctx.strokeRect(-10, -11, 20, 22);
        // Inner flame core
        const fl = 1 + Math.sin(t * 14) * 0.2;
        ctx.fillStyle = "#ffaa3c";
        ctx.beginPath(); ctx.ellipse(0, 2, 4.5, 6 * fl, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.ellipse(0, 3, 2.2, 3.2 * fl, 0, 0, Math.PI * 2); ctx.fill();
        // Brass crossbars
        ctx.fillStyle = "#b88c38";
        ctx.fillRect(-1, -11, 2, 22);
        ctx.fillRect(-13, -15, 26, 5); ctx.strokeRect(-13, -15, 26, 5);
        ctx.fillRect(-12, 10, 24, 5); ctx.strokeRect(-12, 10, 24, 5);
        // Dome & hanging ring + bottom tassel
        ctx.fillStyle = "#d8b458"; ctx.fillRect(-6, -19, 12, 4);
        ctx.strokeStyle = "#e5c158"; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(0, -22, 4, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = "#c93848"; ctx.fillRect(-2, 15, 4, 6);
        return true;
    }

    // === ACT II: LA CORTE DE LOS ENGAÑOS ===
    if (e.kind === "theater_guard") {
        const isCap = Boolean(e.bossTitle);
        const sc = isCap ? 1.38 : 1.0;
        drawGroundShadow(ctx, 18 * sc, 6 * sc, 21 * sc);
        ctx.scale(sc, sc);
        // Flowing royal crimson backing cape
        ctx.fillStyle = isCap ? "#5e1526" : "#781d2c";
        ctx.fillRect(-14, -10, 28, 30);
        // Brushed tin armor plate body + rivets
        ctx.fillStyle = flash ? hitCol : "#9ba3b2";
        ctx.strokeStyle = "#101218"; ctx.lineWidth = 2;
        ctx.fillRect(-13, -10, 26, 26); ctx.strokeRect(-13, -10, 26, 26);
        // Specular vertical sheen stripe
        ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
        ctx.fillRect(-10, -8, 4, 22);
        // Painted heart crest tabard
        ctx.fillStyle = isCap ? "#3d1220" : "#962433";
        ctx.fillRect(-8, -4, 16, 17);
        ctx.fillStyle = "#e5c158";
        ctx.fillRect(-3.5, -1, 7, 9);
        ctx.fillStyle = "#181014";
        ctx.fillRect(-10, -8, 2, 2); ctx.fillRect(8, -8, 2, 2);
        // Tall cardboard-tin helmet & visor gleam
        ctx.fillStyle = flash ? hitCol : "#cfd4de";
        ctx.fillRect(-10, -25, 20, 16); ctx.strokeRect(-10, -25, 20, 16);
        ctx.fillStyle = "#181a24"; ctx.fillRect(-7, -18, 14, 4);
        ctx.fillStyle = isCap ? "#ffe08a" : "#ff4d5f";
        ctx.fillRect(-5, -17, 3, 2); ctx.fillRect(2, -17, 3, 2);
        // Plume / Royal captain crest
        ctx.fillStyle = isCap ? "#e5c158" : "#d94658";
        ctx.fillRect(-4, -34, 8, 9);
        if (isCap) {
            ctx.fillStyle = "#ffeaa8";
            ctx.fillRect(-8, -31, 4, 6); ctx.fillRect(4, -31, 4, 6);
        }
        // Tall gilded halberd
        ctx.strokeStyle = "#5c3d28"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(17, 19); ctx.lineTo(17, -28); ctx.stroke();
        ctx.fillStyle = "#e5c158"; ctx.strokeStyle = "#16100a"; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(17, -36); ctx.lineTo(26, -21); ctx.lineTo(17, -15); ctx.closePath(); ctx.fill(); ctx.stroke();
        return true;
    }

    if (e.kind === "theater_jester") {
        // Spring-loaded coiled jester with twin bell-tipped horns!
        drawGroundShadow(ctx, 15, 5, 20);
        const coilStretch = (e.jumpOffset || 0) > 4 ? 1.35 : 1.0;
        // Bouncing metal coil spring
        ctx.strokeStyle = "#d4d6e0"; ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-6, 16); ctx.lineTo(6, 12); ctx.lineTo(-6, 8); ctx.lineTo(6, 4); ctx.lineTo(0, 0);
        ctx.stroke();
        ctx.save();
        ctx.scale(1, coilStretch);
        // Checkered crimson & ivory ruff collar
        ctx.fillStyle = "#f4f0e4"; ctx.strokeStyle = "#140c14"; ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-14, 0); ctx.lineTo(-7, -8); ctx.lineTo(0, 2); ctx.lineTo(7, -8); ctx.lineTo(14, 0); ctx.lineTo(0, 8);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#c93848";
        ctx.fillRect(-10, -2, 5, 4); ctx.fillRect(5, -2, 5, 4);
        // Painted mischievous mask head
        ctx.fillStyle = flash ? hitCol : "#f4ede0";
        ctx.beginPath(); ctx.arc(0, -14, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#261626";
        ctx.beginPath(); ctx.moveTo(-5, -17); ctx.lineTo(-2, -14); ctx.moveTo(5, -17); ctx.lineTo(2, -14); ctx.stroke();
        ctx.fillStyle = "#d94658"; ctx.fillRect(-3, -10, 6, 2.5);
        // Twin drooping jester hat horns + golden jingle bells!
        for (const side of [-1, 1]) {
            ctx.fillStyle = side < 0 ? "#8c2444" : "#3a2c5e";
            ctx.beginPath();
            ctx.moveTo(side * 2, -23);
            ctx.quadraticCurveTo(side * 16, -34, side * 20, -18);
            ctx.lineTo(side * 10, -18);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#ffe08a";
            ctx.beginPath(); ctx.arc(side * 20, -17, 3.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        ctx.restore();
        return true;
    }

    if (e.kind === "theater_cello") {
        // Ornate animated wooden cello sweeping a glowing horsehair bow!
        const drawBack = (e.bowDraw || 0) * 14;
        drawGroundShadow(ctx, 18, 6, 22);
        // Endpin spike touching floor
        ctx.strokeStyle = "#c9cdd6"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(0, 22); ctx.stroke();
        // Neck & scroll headstock
        ctx.fillStyle = "#3b2316"; ctx.strokeStyle = "#120a06"; ctx.lineWidth = 1.6;
        ctx.fillRect(-3, -34, 6, 20); ctx.strokeRect(-3, -34, 6, 20);
        ctx.fillStyle = "#d8b458";
        ctx.fillRect(-6, -32, 12, 2.5); ctx.fillRect(-6, -27, 12, 2.5);
        // Sculpted mahogany figure-8 body
        ctx.fillStyle = flash ? hitCol : "#8c4224"; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, -8, 12, 0, Math.PI * 2);
        ctx.arc(0, 6, 15, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        // Golden warm body highlight & f-holes
        ctx.fillStyle = "#b55d34";
        ctx.beginPath(); ctx.arc(-3, 5, 9, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#1e0e08"; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-8, -2); ctx.lineTo(-9, 9); ctx.moveTo(8, -2); ctx.lineTo(9, 9); ctx.stroke();
        // Strings & bridge
        ctx.fillStyle = "#e5c158"; ctx.fillRect(-5, 3, 10, 2.5);
        ctx.strokeStyle = "rgba(255, 245, 215, 0.72)"; ctx.lineWidth = 0.8;
        for (const sx of [-2, 0, 2]) { ctx.beginPath(); ctx.moveTo(sx, -30); ctx.lineTo(sx, 14); ctx.stroke(); }
        // Gliding bow (pulls back with golden glow before sweeping!)
        ctx.save();
        ctx.translate(drawBack, Math.sin(t * 4) * 2);
        ctx.rotate(-0.22);
        if (drawBack > 3) {
            ctx.strokeStyle = "rgba(255, 224, 140, 0.55)"; ctx.lineWidth = 5;
            ctx.beginPath(); ctx.moveTo(-24, 2); ctx.lineTo(24, 2); ctx.stroke();
        }
        ctx.strokeStyle = "#f4ebd4"; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(-24, 2); ctx.lineTo(24, 2); ctx.stroke();
        ctx.strokeStyle = "#4d2b18"; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(-24, -1); ctx.lineTo(24, -1); ctx.stroke();
        ctx.restore();
        return true;
    }

    if (e.kind === "theater_actor") {
        drawGroundShadow(ctx, 16, 5, 20);
        // Flowing plum stage cloak with tattered hem
        ctx.fillStyle = flash ? hitCol : "#3d2638"; ctx.strokeStyle = "#100c14"; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-14, 18); ctx.lineTo(-10, -7); ctx.lineTo(10, -7); ctx.lineTo(15, 18);
        ctx.lineTo(5, 14); ctx.lineTo(0, 19); ctx.lineTo(-6, 14);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Faded crimson scarf fluttering
        ctx.fillStyle = "#a83246"; ctx.fillRect(-13, -9, 26, 6);
        ctx.fillStyle = "#d9566c"; ctx.fillRect(-12, -8, 12, 2);
        // Porcelain mask split open exposing bolted steel & glowing eye!
        ctx.fillStyle = flash ? hitCol : "#f4ede0";
        ctx.beginPath(); ctx.arc(0, -17, 11.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#262936";
        ctx.beginPath(); ctx.arc(0, -17, 11.5, -0.65, Math.PI * 0.58); ctx.lineTo(0, -17); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "#100c14"; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(4, -27); ctx.lineTo(-1, -17); ctx.lineTo(3, -6); ctx.stroke();
        ctx.fillStyle = "#ff4d5f"; ctx.fillRect(3, -19, 4.2, 3.6);
        ctx.fillStyle = "#1a141c"; ctx.fillRect(-6, -19, 3, 3.6);
        return true;
    }

    // === ACT III: EL ÚLTIMO ACTO ===
    if (e.kind === "theater_swan") {
        // Graceful origami-porcelain ballet swan!
        const wingBeat = Math.sin(t * 7 + (e.x || 0) * 0.03) * 0.25;
        drawGroundShadow(ctx, 14, 5, 21);

        // Layered fanned paper wings
        for (const side of [-1, 1]) {
            ctx.save();
            ctx.scale(side, 1);
            ctx.rotate(wingBeat);
            ctx.fillStyle = flash ? hitCol : "#f7f1e8"; ctx.strokeStyle = "#bfa8b0"; ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(2, -2); ctx.lineTo(22, -16); ctx.lineTo(24, 0); ctx.lineTo(14, 10); ctx.closePath();
            ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#f2c6d6";
            ctx.beginPath();
            ctx.moveTo(4, 2); ctx.lineTo(17, -6); ctx.lineTo(15, 6); ctx.closePath();
            ctx.fill();
            ctx.restore();
        }
        // Tutu collar ruffle
        ctx.fillStyle = "#f5d7e6"; ctx.strokeStyle = "#261822"; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.ellipse(0, 6, 13, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Graceful swan body & arched neck + golden beak
        ctx.fillStyle = flash ? hitCol : "#fffaf0"; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.ellipse(0, 2, 8, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "#fffaf0"; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(0, -4); ctx.quadraticCurveTo(6, -15, 1, -22); ctx.stroke();
        ctx.fillStyle = "#fffaf0"; ctx.strokeStyle = "#261822"; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(1, -22, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#e5c158";
        ctx.beginPath(); ctx.moveTo(5, -22); ctx.lineTo(10, -20); ctx.lineTo(5, -19); ctx.closePath(); ctx.fill();
        return true;
    }

    if (e.kind === "theater_chandelier") {
        // Grand fallen gilded candelabra with 5 flickering wax candles & prism crystals!
        const sway = Math.sin(t * 2.5) * 0.08;
        drawGroundShadow(ctx, 20, 7, 24);
        ctx.rotate(sway);
        // Broken ceiling chain stump
        ctx.strokeStyle = "#6e6862"; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(0, -34); ctx.stroke();
        // Warm glow halo
        const cg = ctx.createRadialGradient(0, -4, 4, 0, -4, 44);
        cg.addColorStop(0, "rgba(255, 224, 146, 0.36)");
        cg.addColorStop(1, "rgba(255, 190, 90, 0)");
        ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(0, -4, 44, 0, Math.PI * 2); ctx.fill();
        // Ornate brass arms
        ctx.strokeStyle = "#d8b458"; ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-22, -4); ctx.quadraticCurveTo(-12, 12, 0, 8);
        ctx.quadraticCurveTo(12, 12, 22, -4);
        ctx.moveTo(-12, -10); ctx.quadraticCurveTo(-6, 4, 0, 2);
        ctx.quadraticCurveTo(6, 4, 12, -10);
        ctx.stroke();
        // Central brass pillar
        ctx.fillStyle = flash ? hitCol : "#c99b42"; ctx.strokeStyle = "#1c1208"; ctx.lineWidth = 1.6;
        ctx.fillRect(-4, -18, 8, 28); ctx.strokeRect(-4, -18, 8, 28);
        // Dangling crystal prism drops
        ctx.fillStyle = "#c8f2ff";
        for (const px of [-16, -6, 6, 16]) {
            ctx.beginPath(); ctx.moveTo(px, 8); ctx.lineTo(px + 2.5, 14); ctx.lineTo(px, 19); ctx.lineTo(px - 2.5, 14); ctx.closePath(); ctx.fill();
        }
        // 5 individually flickering wax candles
        for (const [cx, cy] of [[-22, -6], [-12, -12], [0, -20], [12, -12], [22, -6]]) {
            ctx.fillStyle = "#f5efe0"; ctx.fillRect(cx - 2, cy - 8, 4, 8);
            const fl = 1 + Math.sin(t * 14 + cx) * 0.25;
            ctx.fillStyle = "#ffbb45"; ctx.beginPath(); ctx.ellipse(cx, cy - 11, 2.5, 4 * fl, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#ffffff"; ctx.fillRect(cx - 1, cy - 12, 2, 2);
        }
        return true;
    }

    // === JEFA: LA PRINCESA MUY MUY MUY MALVADA ===
    if (e.kind === "theater_princess") {
        const isP2 = e.phase >= 2;
        const bob = Math.sin(e.bobPhase || t * 2.8) * 5;
        const ripple = Math.sin(t * 6) * 3;
        drawGroundShadow(ctx, 26, 8, 34);
        ctx.translate(0, bob);

        // Soft glowing spotlight aura around her
        const aura = ctx.createRadialGradient(0, -4, 10, 0, -4, 68);
        aura.addColorStop(0, isP2 ? "rgba(245, 169, 196, 0.36)" : "rgba(229, 193, 88, 0.32)");
        aura.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(0, -4, 68, 0, Math.PI * 2); ctx.fill();

        // Orbiting gilded footlight gems
        for (let k = 0; k < 4; k++) {
            const a = t * (isP2 ? 2.5 : 1.55) + (Math.PI * 2 * k) / 4;
            const ox = Math.cos(a) * 46;
            const oy = Math.sin(a) * 19 - 6;
            ctx.fillStyle = isP2 ? "#f5a9c4" : "#ffe296";
            ctx.beginPath(); ctx.moveTo(ox, oy - 5); ctx.lineTo(ox + 4, oy); ctx.lineTo(ox, oy + 5); ctx.lineTo(ox - 4, oy); ctx.closePath(); ctx.fill();
        }

        // Dramatic billowing velvet cloak with animated scalloped gold hem
        ctx.fillStyle = flash ? hitCol : (isP2 ? "#3b1c2e" : "#611528");
        ctx.strokeStyle = "#0e080c"; ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(0, -14);
        ctx.lineTo(-32, 30 + ripple * 0.5);
        ctx.lineTo(-14, 24 - ripple * 0.3);
        ctx.lineTo(0, 33 + ripple * 0.4);
        ctx.lineTo(14, 24 - ripple * 0.3);
        ctx.lineTo(32, 30 + ripple * 0.5);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Layered inner silk gown & gold laced bodice
        ctx.fillStyle = flash ? hitCol : (isP2 ? "#241628" : "#2c1122");
        ctx.beginPath(); ctx.moveTo(-11, -6); ctx.lineTo(11, -6); ctx.lineTo(16, 26); ctx.lineTo(-16, 26); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "#e5c158"; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-6, -2); ctx.lineTo(6, 5); ctx.moveTo(6, -2); ctx.lineTo(-6, 5); ctx.stroke();

        // Ornate high Elizabethan collar & jeweled clasp
        ctx.fillStyle = "#e5c158";
        ctx.fillRect(-18, -12, 36, 7); ctx.strokeRect(-18, -12, 36, 7);
        ctx.fillStyle = isP2 ? "#9ce6f2" : "#ff384c";
        ctx.fillRect(-3.5, -10.5, 7, 4);

        // Star-tipped royal scepter with gentle trailing sparkle
        ctx.save();
        ctx.translate(25, -2);
        ctx.rotate(isP2 ? 0.32 : 0.14 + Math.sin(t * 2) * 0.05);
        ctx.strokeStyle = "#d8b458"; ctx.lineWidth = 3.6;
        ctx.beginPath(); ctx.moveTo(0, 28); ctx.lineTo(0, -30); ctx.stroke();
        ctx.fillStyle = isP2 ? "#f5a9c4" : "#fff1b8";
        ctx.beginPath();
        ctx.moveTo(0, -42); ctx.lineTo(8, -30); ctx.lineTo(0, -20); ctx.lineTo(-8, -30); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();

        // Luminous Porcelain Mask (cracks dramatically in Phase 2!)
        ctx.fillStyle = flash ? hitCol : "#f5f0e6";
        ctx.strokeStyle = "#100c14"; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(0, -22, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        if (!isP2) {
            // Exaggerated smug villain eyes & blush
            ctx.strokeStyle = "#181018"; ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(-9, -25); ctx.lineTo(-2.5, -22.5);
            ctx.moveTo(9, -25); ctx.lineTo(2.5, -22.5);
            ctx.stroke();
            ctx.fillStyle = "#e06d7a";
            ctx.fillRect(-9, -19, 3.5, 2.2); ctx.fillRect(5.5, -19, 3.5, 2.2);
            ctx.fillStyle = "#c93848";
            ctx.fillRect(-4.5, -16, 9, 2.5);
        } else {
            // Cracked porcelain revealing quiet glowing cyan eyes beneath
            ctx.strokeStyle = "#1a121c"; ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(6, -36); ctx.lineTo(1, -25); ctx.lineTo(8, -19); ctx.lineTo(2, -8);
            ctx.moveTo(1, -25); ctx.lineTo(-5, -20);
            ctx.stroke();
            ctx.fillStyle = "#9ce6f2";
            ctx.fillRect(-7.5, -23.5, 4, 4.5);
            ctx.fillRect(3.5, -23.5, 4, 4.5);
            ctx.fillStyle = "rgba(156, 230, 242, 0.55)";
            ctx.fillRect(-6.5, -19, 2, 4);
        }

        // Oversized crooked gilded crown (tilts lower when mask cracks!)
        ctx.save();
        ctx.translate(isP2 ? -8 : 0, isP2 ? -35 : -34);
        ctx.rotate(isP2 ? -0.36 : -0.10);
        ctx.fillStyle = "#e5c158";
        ctx.strokeStyle = "#16100a"; ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-16, 5);
        ctx.lineTo(-18, -13); ctx.lineTo(-7, -4);
        ctx.lineTo(0, -18);
        ctx.lineTo(7, -4); ctx.lineTo(18, -13);
        ctx.lineTo(16, 5);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = isP2 ? "#9ce6f2" : "#ff384c";
        ctx.fillRect(-3, -5, 6, 6);
        ctx.fillStyle = "#fff8dc";
        ctx.fillRect(-10, -2, 3, 3); ctx.fillRect(7, -2, 3, 3);
        ctx.restore();
        return true;
    }

    return false;
}
