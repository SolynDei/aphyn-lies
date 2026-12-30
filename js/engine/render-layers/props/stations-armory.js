// Armory Shrine Pedestals (Weapons & Skills), Subterranean Greenhouse Patches & Monolith Altar

export function drawArmoryPedestalProp(ctx, st, nowSec, bob) {
    const equipped = Boolean(st.equipped);
    const unlocked = st.unlocked !== false;
    const glowCol = equipped ? "#e5c158" : (unlocked ? "#9ce6f2" : "#6e7285");
    const pulse = 0.35 + Math.sin(nowSec * 3.8 + st.x * 0.02) * 0.2;

    const drawOctBase = (rx, ry, b) => {
        ctx.beginPath();
        ctx.moveTo(-rx + b, -ry); ctx.lineTo(rx - b, -ry); ctx.lineTo(rx, -ry + b);
        ctx.lineTo(rx, ry - b);   ctx.lineTo(rx - b, ry);  ctx.lineTo(-rx + b, ry);
        ctx.lineTo(-rx, ry - b);  ctx.lineTo(-rx, -ry + b);
        ctx.closePath();
    };
    ctx.fillStyle = "rgba(0,0,0,0.48)";
    ctx.save(); ctx.translate(2, 5); drawOctBase(33, 27, 9); ctx.fill(); ctx.restore();

    drawOctBase(33, 27, 9);
    ctx.fillStyle = "#181b25"; ctx.fill();
    ctx.strokeStyle = glowCol; ctx.lineWidth = equipped ? 2.8 : 2; ctx.stroke();

    // Recessed velvet inner tray + corner brass rivets
    drawOctBase(27, 21, 7);
    ctx.fillStyle = equipped ? "#261f1a" : "#11141c"; ctx.fill();
    ctx.strokeStyle = equipped ? "rgba(229, 193, 88, 0.35)" : "rgba(156, 230, 242, 0.18)";
    ctx.lineWidth = 1.1; ctx.stroke();
    ctx.fillStyle = equipped ? "#ffe296" : (unlocked ? "#9ce6f2" : "#55596b");
    for (const [rx, ry] of [[-24, -18], [24, -18], [-24, 18], [24, 18]]) {
        ctx.fillRect(rx - 1, ry - 1, 2, 2);
    }

    ctx.strokeStyle = equipped ? "rgba(229, 193, 88, 0.42)" : "rgba(156, 230, 242, 0.22)";
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(0, -1, 17, 0, Math.PI * 2); ctx.stroke();

    if (equipped || unlocked) {
        const halo = ctx.createRadialGradient(0, -3, 2, 0, -3, 25);
        halo.addColorStop(0, equipped ? `rgba(229, 193, 88, ${(pulse * 0.58).toFixed(2)})` : `rgba(156, 230, 242, ${(pulse * 0.36).toFixed(2)})`);
        halo.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = halo;
        ctx.beginPath(); ctx.arc(0, -3, 25, 0, Math.PI * 2); ctx.fill();
    }

    ctx.save();
    ctx.translate(0, -3 + bob * 0.55);
    ctx.fillStyle = unlocked ? "#f4f2ea" : "#4b4e5e";
    ctx.strokeStyle = "#08090c";
    ctx.lineWidth = 1.6;
    if (st.mysterySlot) {
        // Simple crisp black silhouette + golden '?' for upcoming prototype weapons!
        ctx.fillStyle = "#06070a";
        ctx.strokeStyle = "rgba(229, 193, 88, 0.42)";
        ctx.lineWidth = 1.4;
        if (st.mysteryKind === "scarf") {
            ctx.beginPath();
            ctx.moveTo(-18, -4); ctx.quadraticCurveTo(-4, -11, 12, -5);
            ctx.quadraticCurveTo(21, -2, 20, 7);
            ctx.quadraticCurveTo(8, 12, 0, 5);
            ctx.quadraticCurveTo(-10, 12, -20, 6);
            ctx.closePath();
            ctx.fill(); ctx.stroke();
        } else {
            // Elongated rifle/sniper silhouette
            ctx.beginPath();
            ctx.moveTo(-22, 3); ctx.lineTo(-10, -2); ctx.lineTo(2, -2);
            ctx.lineTo(2, -7); ctx.lineTo(9, -7); ctx.lineTo(9, -2);
            ctx.lineTo(24, -2); ctx.lineTo(24, 1.5); ctx.lineTo(6, 1.5);
            ctx.lineTo(4, 7); ctx.lineTo(-1, 7); ctx.lineTo(-2, 1.5);
            ctx.lineTo(-12, 2.5); ctx.lineTo(-22, 7);
            ctx.closePath();
            ctx.fill(); ctx.stroke();
        }
        ctx.fillStyle = "#e5c158";
        ctx.font = "900 18px monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("?", 0, 1);
        ctx.restore();
        return;
    }
    if (st.weaponId === "scarf") {
        // Bufanda Real — Flowing Crimson-Gold Royal Guard Scarf gently billowing in the Armory breeze!
        const wave1 = Math.sin(nowSec * 3.4) * 2.8;
        const wave2 = Math.cos(nowSec * 4.1) * 3.2;
        ctx.save();
        if (unlocked) {
            const sp = 0.24 + Math.sin(nowSec * 4.2) * 0.12;
            const sg = ctx.createRadialGradient(0, -1, 2, 0, -1, 20);
            sg.addColorStop(0, `rgba(255, 69, 104, ${sp.toFixed(2)})`);
            sg.addColorStop(1, "rgba(255, 69, 104, 0)");
            ctx.fillStyle = sg;
            ctx.beginPath(); ctx.arc(0, -1, 20, 0, Math.PI * 2); ctx.fill();
        }
        // Flowing back tail
        ctx.fillStyle = unlocked ? "#801327" : "#3a3d4d";
        ctx.strokeStyle = "#08090c";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-8, -3);
        ctx.quadraticCurveTo(2, -10 + wave1 * 0.6, 16, -4 + wave2 * 0.7);
        ctx.lineTo(13, 1 + wave2 * 0.6);
        ctx.lineTo(19, 6 + wave2);
        ctx.quadraticCurveTo(4, 1 + wave1 * 0.5, -10, 4);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Main sweeping billowing sash with swallowtail notch
        ctx.fillStyle = unlocked ? "#d11f40" : "#56596a";
        ctx.beginPath();
        ctx.moveTo(-16, -6);
        ctx.quadraticCurveTo(-2, -11 - wave1, 14, -1 + wave1);
        ctx.lineTo(22, -6 + wave2);
        ctx.lineTo(18, 2 + wave2 * 0.5);
        ctx.lineTo(24, 9 + wave2);
        ctx.quadraticCurveTo(6, 10 + wave1 * 0.6, -8, 4);
        ctx.quadraticCurveTo(-16, 8, -20, 2);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Woven gold embroidery border trim & bright highlight stripe
        ctx.strokeStyle = unlocked ? "#e5c158" : "#6b6f80";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-15, -5);
        ctx.quadraticCurveTo(-2, -9.5 - wave1, 14, 0 + wave1);
        ctx.stroke();
        ctx.strokeStyle = unlocked ? "#ff6680" : "#787c8f";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-14, -1);
        ctx.quadraticCurveTo(0, -3 - wave1 * 0.5, 13, 3 + wave1 * 0.7);
        ctx.stroke();

        // Knotted Relicario collar brooch with ruby-gold Royal Guard crest
        ctx.fillStyle = unlocked ? "#b81a36" : "#444758";
        ctx.fillRect(-16, -6, 12, 9);
        ctx.strokeStyle = "#08090c";
        ctx.strokeRect(-16, -6, 12, 9);
        ctx.fillStyle = unlocked ? "#e5c158" : "#6f7384";
        ctx.fillRect(-12, -4.5, 5, 6);
        ctx.fillStyle = unlocked ? "#ffe88e" : "#808aa0";
        ctx.fillRect(-10.5, -3, 2, 3);
        ctx.restore();
    } else if (st.weaponId === "interceptor") {
        // Interceptor MK. 02-B — Rotary crimson A.PHEM minigun!
        ctx.save();
        ctx.rotate(-0.22);
        ctx.scale(1.12, 1.12);
        if (unlocked) {
            const sp = 0.25 + Math.sin(nowSec * 5.2) * 0.14;
            const sg = ctx.createRadialGradient(4, -1, 2, 4, -1, 18);
            sg.addColorStop(0, `rgba(255, 38, 68, ${sp.toFixed(2)})`);
            sg.addColorStop(1, "rgba(255, 38, 68, 0)");
            ctx.fillStyle = sg;
            ctx.beginPath(); ctx.arc(4, -1, 18, 0, Math.PI * 2); ctx.fill();
        }
        // Drum magazine / A.PHEM crimson core housing
        ctx.fillStyle = unlocked ? "#1d1a26" : "#383c4c";
        ctx.fillRect(-16, -6, 13, 12); ctx.strokeRect(-16, -6, 13, 12);
        ctx.fillStyle = unlocked ? "#b80d2d" : "#56596a";
        ctx.fillRect(-13, -3, 7, 6);
        ctx.fillStyle = unlocked ? "#ff2644" : "#6c7082";
        ctx.fillRect(-11.5, -1.5, 4, 3);
        // Gold stabilizing collar + top handle
        ctx.fillStyle = unlocked ? "#e5c158" : "#6f7384";
        ctx.fillRect(-3.5, -6.5, 3, 13); ctx.strokeRect(-3.5, -6.5, 3, 13);
        ctx.fillRect(-13, -9.5, 10, 3); ctx.strokeRect(-13, -9.5, 10, 3);
        // Triple rotary steel barrels
        const spinShift = unlocked ? Math.sin(nowSec * 6.5) * 0.8 : 0;
        ctx.fillStyle = unlocked ? "#747f99" : "#4b4e5e";
        ctx.fillRect(-0.5, -4.8 + spinShift * 0.4, 23, 2.5); ctx.strokeRect(-0.5, -4.8 + spinShift * 0.4, 23, 2.5);
        ctx.fillRect(-0.5, 2.2 - spinShift * 0.4, 23, 2.5); ctx.strokeRect(-0.5, 2.2 - spinShift * 0.4, 23, 2.5);
        ctx.fillStyle = unlocked ? "#c4cde0" : "#5c6072";
        ctx.fillRect(-0.5, -1.3, 24, 2.6); ctx.strokeRect(-0.5, -1.3, 24, 2.6);
        // Crimson heat-clamp muzzle ring
        ctx.fillStyle = unlocked ? "#ff2644" : "#686c7e";
        ctx.fillRect(19, -5.5, 3, 11); ctx.strokeRect(19, -5.5, 3, 11);
        if (unlocked) {
            ctx.fillStyle = "#ffdbe0";
            ctx.fillRect(20, -1, 1.4, 2);
        }
        ctx.restore();
    } else if (st.weaponId === "saphyros") {
        // Rifle de Francotirador «Saphyros» — Porcelain Ivory, Obsidian, Gold Filigree & Synthetic Sapphire Lens!
        ctx.save();
        ctx.rotate(-0.18);
        ctx.scale(1.12, 1.12);
        if (unlocked) {
            const sp = 0.25 + Math.sin(nowSec * 4.5) * 0.14;
            const sg = ctx.createRadialGradient(8, -1, 2, 8, -1, 18);
            sg.addColorStop(0, `rgba(56, 189, 248, ${sp.toFixed(2)})`);
            sg.addColorStop(1, "rgba(56, 189, 248, 0)");
            ctx.fillStyle = sg;
            ctx.beginPath(); ctx.arc(8, -1, 18, 0, Math.PI * 2); ctx.fill();
        }
        // Sculpted stock
        ctx.fillStyle = unlocked ? "#f5f1e4" : "#56596a";
        ctx.beginPath();
        ctx.moveTo(-25, -2); ctx.lineTo(-10, -3); ctx.lineTo(-10, 4); ctx.lineTo(-24, 8); ctx.lineTo(-26, 3);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = unlocked ? "#e5c158" : "#6b6f80";
        ctx.fillRect(-19, -2, 2.5, 8);
        // Long twin-rail optical barrel + glowing sapphire core
        ctx.fillStyle = unlocked ? "#161d2e" : "#383c4c";
        ctx.fillRect(-10, -3.5, 34, 6); ctx.strokeRect(-10, -3.5, 34, 6);
        ctx.fillStyle = unlocked ? "#38bdf8" : "#667085";
        ctx.fillRect(4, -2, 19, 2.8);
        ctx.fillStyle = unlocked ? "#e0f2fe" : "#808aa0";
        ctx.fillRect(5, -1.2, 17, 1.2);
        ctx.fillStyle = unlocked ? "#f5f1e4" : "#5c6072";
        ctx.fillRect(-10, -5, 16, 2.5);
        // Gold muzzle brake
        ctx.fillStyle = unlocked ? "#e5c158" : "#6f7384";
        ctx.fillRect(23, -4.5, 3.5, 8); ctx.strokeRect(23, -4.5, 3.5, 8);
        // Elevated optical sapphire scope
        ctx.fillStyle = unlocked ? "#1b2438" : "#3b3f50";
        ctx.fillRect(-7, -10.5, 14, 4.5); ctx.strokeRect(-7, -10.5, 14, 4.5);
        ctx.fillStyle = unlocked ? "#38bdf8" : "#6d768a";
        ctx.fillRect(6, -11, 2.8, 5.5);
        ctx.fillStyle = unlocked ? "#e5c158" : "#707486";
        ctx.fillRect(-8, -11, 2.5, 5.5);
        // Grip
        ctx.fillStyle = unlocked ? "#1b2232" : "#353848";
        ctx.beginPath();
        ctx.moveTo(-10, 2.5); ctx.lineTo(-5.5, 2.5); ctx.lineTo(-8, 9.5); ctx.lineTo(-12, 9.5);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
    } else if (st.weaponId === "pulse") {
        // Carabina de Pulso Lunar — High-detail porcelain-ivory, obsidian & glowing cyan cell
        ctx.save();
        ctx.rotate(-0.14);
        ctx.scale(1.16, 1.16);
        // Stock & angled grip
        ctx.fillStyle = unlocked ? "#191c26" : "#343746";
        ctx.beginPath();
        ctx.moveTo(-22, -3); ctx.lineTo(-14, -4); ctx.lineTo(-14, 5); ctx.lineTo(-22, 7);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = unlocked ? "#262b38" : "#3e4252";
        ctx.fillRect(-19, -2, 5, 2); // stock cheek groove
        // Pistol grip + trigger guard
        ctx.fillStyle = unlocked ? "#171a24" : "#353848";
        ctx.beginPath();
        ctx.moveTo(-11, 2); ctx.lineTo(-6, 2); ctx.lineTo(-9, 11); ctx.lineTo(-14, 11);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = unlocked ? "#3d4254" : "#4a4e5e"; ctx.lineWidth = 1.2;
        ctx.strokeRect(-6.5, 2.5, 4.5, 4);
        ctx.strokeStyle = "#08090c"; ctx.lineWidth = 1.5;
        // Lower obsidian chassis rail
        ctx.fillStyle = unlocked ? "#1f2330" : "#3a3d4c";
        ctx.fillRect(-14, -2, 27, 5.5); ctx.strokeRect(-14, -2, 27, 5.5);
        // Magazine clip
        ctx.fillStyle = unlocked ? "#2c3142" : "#434758";
        ctx.fillRect(0, 3, 5.5, 6); ctx.strokeRect(0, 3, 5.5, 6);
        ctx.fillStyle = unlocked ? "#6ee7ff" : "#64697b";
        ctx.fillRect(1.5, 5, 2.5, 2.5);
        // Upper porcelain-ivory stepped shroud
        ctx.fillStyle = unlocked ? "#f5f1e4" : "#56596a";
        ctx.beginPath();
        ctx.moveTo(-16, -7.5); ctx.lineTo(13, -7.5); ctx.lineTo(17, -4); ctx.lineTo(17, 1);
        ctx.lineTo(-14, 1); ctx.lineTo(-16, -2);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Top highlight ridge & lower facet shade
        ctx.fillStyle = unlocked ? "#ffffff" : "#6d7184";
        ctx.fillRect(-14, -6.5, 26, 1.8);
        ctx.fillStyle = unlocked ? "#cfc6ae" : "#46495a";
        ctx.fillRect(-13, -1.2, 26, 1.8);
        // Glowing recessed lunar-cyan capacitor chamber
        ctx.fillStyle = "#101e2b";
        ctx.fillRect(-7.5, -5.2, 16.5, 3.8);
        const pGlow = 0.72 + Math.sin(nowSec * 5.4) * 0.28;
        ctx.fillStyle = unlocked ? `rgba(110, 231, 255, ${pGlow.toFixed(2)})` : "#6c7082";
        ctx.fillRect(-6.5, -4.4, 14.5, 2.2);
        if (unlocked) {
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(-5, -4.4, 4, 1);
        }
        // Cooling vent notches
        ctx.fillStyle = "#191c26";
        for (const vx of [10.5, 12.8]) ctx.fillRect(vx, -5.2, 1.3, 4.2);
        // Extended muzzle brake + glowing tip
        ctx.fillStyle = unlocked ? "#262b38" : "#3a3d4c";
        ctx.fillRect(16.5, -4.2, 5.5, 4.6); ctx.strokeRect(16.5, -4.2, 5.5, 4.6);
        ctx.fillStyle = unlocked ? "#e5c158" : "#6e7285";
        ctx.fillRect(15.2, -5.2, 2, 6.6); // gold collar
        ctx.fillRect(-12, -10, 5.5, 3); // gold rear iron sight
        ctx.fillRect(9.5, -9.2, 2.5, 2); // gold front post
        ctx.fillStyle = unlocked ? "#ccf6ff" : "#7e8396";
        ctx.fillRect(21.2, -3, 2, 2.2);
        ctx.restore();
    } else if (st.weaponId === "shotgun") {
        // Escopeta de Brecha Solar — Heavy twin over/under breacher with brass shells & amber chamber
        ctx.save();
        ctx.rotate(-0.10);
        ctx.scale(1.14, 1.14);
        // Contoured stock + brass buttplate
        ctx.fillStyle = unlocked ? "#4b3326" : "#3a3d4c";
        ctx.beginPath();
        ctx.moveTo(-24, -1); ctx.lineTo(-14, -4); ctx.lineTo(-14, 5.5); ctx.lineTo(-24, 9);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = unlocked ? "#e5c158" : "#646878";
        ctx.fillRect(-25, -1, 2.2, 10);
        // Heavy gunmetal receiver
        ctx.fillStyle = unlocked ? "#1d202b" : "#383b4a";
        ctx.fillRect(-14.5, -6.5, 20, 12.5); ctx.strokeRect(-14.5, -6.5, 20, 12.5);
        // Porcelain-ivory upper armor shroud & ventilation slots
        ctx.fillStyle = unlocked ? "#f5f1e4" : "#555868";
        ctx.fillRect(-13.5, -8, 26, 4.8); ctx.strokeRect(-13.5, -8, 26, 4.8);
        ctx.fillStyle = unlocked ? "#ffffff" : "#6e7284";
        ctx.fillRect(-12.5, -7.2, 24, 1.4);
        ctx.fillStyle = "#191c26";
        for (const vx of [1, 4, 7, 10]) ctx.fillRect(vx, -6.5, 1.6, 2.6);
        // Side-saddle brass & crimson shells
        for (let i = 0; i < 3; i++) {
            const sx = -12 + i * 4.6;
            ctx.fillStyle = unlocked ? "#c94048" : "#4b4e5e";
            ctx.fillRect(sx, -2.5, 3.4, 5.2);
            ctx.fillStyle = unlocked ? "#e5c158" : "#6c7082";
            ctx.fillRect(sx, -2.5, 3.4, 1.6);
        }
        // Twin stacked heavy barrels + muzzle ribs
        ctx.fillStyle = unlocked ? "#d8d2c0" : "#4d5060";
        ctx.fillRect(5.5, -7.6, 15.5, 5.4); ctx.strokeRect(5.5, -7.6, 15.5, 5.4);
        ctx.fillStyle = unlocked ? "#b6b0a0" : "#424554";
        ctx.fillRect(5.5, 1.4, 15.5, 5.4); ctx.strokeRect(5.5, 1.4, 15.5, 5.4);
        ctx.fillStyle = unlocked ? "#3a3e4d" : "#2f3240";
        ctx.fillRect(14, -2.2, 3, 3.6); // barrel brace
        ctx.fillStyle = "#0e1017";
        ctx.fillRect(20, -7, 2.6, 4.2); ctx.fillRect(20, 2, 2.6, 4.2);
        // Glowing amber breach core / plasma gauge
        const aGlow = 0.72 + Math.sin(nowSec * 6.2) * 0.28;
        ctx.fillStyle = "#2b160c";
        ctx.fillRect(1.5, -2.2, 10.5, 4);
        ctx.fillStyle = unlocked ? `rgba(255, 148, 56, ${aGlow.toFixed(2)})` : "#606474";
        ctx.fillRect(2.5, -1.3, 8.5, 2.2);
        if (unlocked) {
            ctx.fillStyle = "#ffe596";
            ctx.fillRect(3.5, -1.3, 4.5, 1);
        }
        // Chunky ribbed pump foregrip
        ctx.fillStyle = unlocked ? "#2c3040" : "#3a3d4c";
        ctx.fillRect(4, 6.2, 9.5, 4.4); ctx.strokeRect(4, 6.2, 9.5, 4.4);
        ctx.fillStyle = unlocked ? "#e5c158" : "#646878";
        for (const px of [5.5, 8.2, 10.9]) ctx.fillRect(px, 6.8, 1.1, 3.2);
        ctx.restore();
    } else if (st.weaponId === "lance") {
        // Lanza del Augurio — Ornate Mohgwyn Sacred Trident (obsidian shaft, gold filigree arch, silver collars, 3 ornate prongs)
        ctx.save();
        ctx.rotate(-0.56);
        ctx.scale(1.06, 1.06);
        const cGold = unlocked ? "#d8ac44" : "#646878";
        const cGoldHi = unlocked ? "#ffe08a" : "#7a7e90";
        const cSilver = unlocked ? "#dce4f0" : "#747888";
        const cDark = unlocked ? "#221b20" : "#3a3d4c";
        const cDarkHi = unlocked ? "#5a4648" : "#4f5364";
        const cBlood = unlocked ? "#ff4a5e" : "#686c7c";

        // Bloodflame subtle ambient glint behind prongs
        if (unlocked) {
            const bg = 0.24 + Math.sin(nowSec * 4.8) * 0.14;
            const fg = ctx.createRadialGradient(14, 0, 2, 14, 0, 14);
            fg.addColorStop(0, `rgba(255, 72, 96, ${bg.toFixed(2)})`);
            fg.addColorStop(1, "rgba(255, 48, 72, 0)");
            ctx.fillStyle = fg;
            ctx.beginPath(); ctx.arc(14, 0, 14, 0, Math.PI * 2); ctx.fill();
        }

        // Fluted dark obsidian lower shaft + butt finial
        ctx.fillStyle = cDark;
        ctx.fillRect(-26, -1.9, 17, 3.8); ctx.strokeRect(-26, -1.9, 17, 3.8);
        ctx.fillStyle = cDarkHi;
        ctx.fillRect(-24, -1.1, 14, 1.1);
        ctx.fillStyle = cGold;
        ctx.fillRect(-22, -2.5, 2.2, 5); ctx.fillRect(-15, -2.7, 2.4, 5.4);
        ctx.beginPath(); ctx.moveTo(-29, 0); ctx.lineTo(-26, -3); ctx.lineTo(-25, 0); ctx.lineTo(-26, 3); ctx.closePath(); ctx.fill();

        // Sculpted golden upper grip section
        ctx.fillStyle = cGold;
        ctx.fillRect(-9.5, -2.4, 11, 4.8); ctx.strokeRect(-9.5, -2.4, 11, 4.8);
        ctx.fillStyle = cGoldHi;
        ctx.fillRect(-8.5, -1.6, 9, 1.4);

        // Bright silver transition collar before trident head
        ctx.fillStyle = cSilver;
        ctx.fillRect(-11, -3.2, 2.8, 6.4); ctx.strokeRect(-11, -3.2, 2.8, 6.4);
        ctx.fillRect(0.2, -4.4, 3.4, 8.8); ctx.strokeRect(0.2, -4.4, 3.4, 8.8);

        // Wide semicircular golden filigree crescent arch connecting side prongs
        ctx.strokeStyle = "#08090c"; ctx.lineWidth = 4.2;
        ctx.beginPath(); ctx.arc(3.5, 0, 11.2, Math.PI * 0.52, Math.PI * 1.48); ctx.stroke();
        ctx.strokeStyle = cGold; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.arc(3.5, 0, 11.2, Math.PI * 0.52, Math.PI * 1.48); ctx.stroke();
        ctx.strokeStyle = cGoldHi; ctx.lineWidth = 1.0;
        ctx.beginPath(); ctx.arc(3.5, 0, 11.8, Math.PI * 0.58, Math.PI * 1.42); ctx.stroke();

        // Gold crossbar bridge + 4 tiny ornate crown finials fanning from arch
        ctx.strokeStyle = "#08090c"; ctx.lineWidth = 1.4;
        ctx.fillStyle = cGold;
        ctx.fillRect(2.2, -12, 3, 24); ctx.strokeRect(2.2, -12, 3, 24);
        ctx.fillStyle = cGoldHi;
        ctx.fillRect(3, -11, 1.2, 22);
        for (const [fx, fy] of [[-5.5, -8.5], [-8.8, -3.6], [-8.8, 3.6], [-5.5, 8.5]]) {
            ctx.fillStyle = cGold;
            ctx.beginPath();
            ctx.moveTo(fx, fy - 1.5); ctx.lineTo(fx - 3.2, fy); ctx.lineTo(fx, fy + 1.5); ctx.closePath();
            ctx.fill();
        }

        // Outer silver socket collars for side prongs
        ctx.fillStyle = cSilver;
        ctx.fillRect(2.8, -13.2, 3.2, 4.4); ctx.strokeRect(2.8, -13.2, 3.2, 4.4);
        ctx.fillRect(2.8, 8.8, 3.2, 4.4);   ctx.strokeRect(2.8, 8.8, 3.2, 4.4);

        // 3 Ornate dark-and-gold serrated prongs (center longest!)
        const drawProng = (yMid, len, wHalf) => {
            ctx.fillStyle = cDark;
            ctx.beginPath();
            ctx.moveTo(5.6, yMid - wHalf);
            ctx.lineTo(5.6 + len * 0.36, yMid - wHalf * 0.92);
            ctx.lineTo(5.6 + len * 0.42, yMid - wHalf * 1.25);
            ctx.lineTo(5.6 + len * 0.56, yMid - wHalf * 0.65);
            ctx.lineTo(5.6 + len, yMid);
            ctx.lineTo(5.6 + len * 0.56, yMid + wHalf * 0.65);
            ctx.lineTo(5.6 + len * 0.42, yMid + wHalf * 1.25);
            ctx.lineTo(5.6 + len * 0.36, yMid + wHalf * 0.92);
            ctx.lineTo(5.6, yMid + wHalf);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = cGold;
            ctx.fillRect(6.8, yMid - 0.8, len * 0.72, 1.5);
            ctx.fillStyle = cGoldHi;
            ctx.fillRect(5.6 + len * 0.42, yMid - 0.7, 2.8, 1.4);
        };
        drawProng(-11, 17, 2.1);
        drawProng(11, 17, 2.1);
        drawProng(0, 22.5, 2.7);
        // Crimson-gold Bloodflame tip glint on center prong
        ctx.fillStyle = cBlood;
        ctx.fillRect(25, -1, 3.2, 2);
        ctx.fillStyle = unlocked ? "#fff2c6" : "#888c9e";
        ctx.fillRect(26.2, -0.5, 1.8, 1);
        ctx.restore();
    } else if (st.weaponId === "katana") {
        // Katana Tratado Virtuoso — Graceful curved mirror-silver odachi with diamond-wrapped ivory tsuka & tassel
        ctx.save();
        ctx.rotate(-0.48);
        ctx.scale(1.12, 1.12);
        // Swaying cord tassel from pommel
        const sway = Math.sin(nowSec * 3.4) * 1.6;
        ctx.strokeStyle = unlocked ? "#ff4c64" : "#5a5e70"; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-24, 1); ctx.quadraticCurveTo(-27, 4 + sway, -29, 8 + sway); ctx.stroke();
        ctx.fillStyle = unlocked ? "#e5c158" : "#6a6e80";
        ctx.fillRect(-25.2, -2.5, 2.8, 5); // kashira pommel cap
        // Ivory-wrapped tsuka handle with crisp black diamond ito weave
        ctx.fillStyle = unlocked ? "#f5f1e4" : "#565a6b";
        ctx.fillRect(-23, -2.2, 12.5, 4.4); ctx.strokeRect(-23, -2.2, 12.5, 4.4);
        ctx.fillStyle = "#161822";
        for (let wx = -21; wx <= -13; wx += 3.6) {
            ctx.beginPath();
            ctx.moveTo(wx, -1.6); ctx.lineTo(wx + 1.8, 0); ctx.lineTo(wx, 1.6); ctx.lineTo(wx - 1.8, 0);
            ctx.closePath(); ctx.fill();
        }
        // Ornate tsuba guard + gold habaki collar
        ctx.fillStyle = unlocked ? "#1d212e" : "#3a3d4c";
        ctx.fillRect(-10.8, -6.2, 3.2, 12.4); ctx.strokeRect(-10.8, -6.2, 3.2, 12.4);
        ctx.fillStyle = unlocked ? "#e5c158" : "#6c7082";
        ctx.fillRect(-10.2, -5.2, 2, 10.4);
        ctx.fillRect(-7.6, -2.7, 3.2, 5.4); ctx.strokeRect(-7.6, -2.7, 3.2, 5.4);
        // Long gently curved odachi blade (silver spine + bright razor edge + fuller line)
        ctx.fillStyle = unlocked ? "#eef3fa" : "#54586a";
        ctx.beginPath();
        ctx.moveTo(-4.4, -2.2);
        ctx.quadraticCurveTo(9, -3.8, 22, -5.8);
        ctx.lineTo(26.5, -4.4);
        ctx.quadraticCurveTo(19, 0.2, -4.4, 2.1);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Brushed steel mune spine shade
        ctx.fillStyle = unlocked ? "#aab4c8" : "#444858";
        ctx.beginPath();
        ctx.moveTo(-4.4, -2.2);
        ctx.quadraticCurveTo(9, -3.8, 22, -5.8);
        ctx.lineTo(24.2, -5.1);
        ctx.quadraticCurveTo(9, -2.2, -4.4, -0.5);
        ctx.closePath(); ctx.fill();
        // Crisp white edge + animated traveling gleam glint
        ctx.strokeStyle = unlocked ? "#ffffff" : "#707488"; ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-3.5, 1.4); ctx.quadraticCurveTo(17, -0.3, 25.5, -4.3); ctx.stroke();
        if (unlocked) {
            const gU = (nowSec * 0.55) % 1;
            const gx = -2 + gU * 24;
            const gy = 0.2 - gU * 3.8;
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(gx - 1.5, gy - 1.5, 3, 3);
        }
        ctx.restore();
    } else if (st.weaponId === "pod") {
        // Pod 9J — Pilot-matched Porcelain Ivory, Obsidian, Gold Filigree & Lunar Cyan Optic
        ctx.save();
        ctx.scale(1.18, 1.18);
        // Gold dorsal antenna + blinking lunar cyan beacon
        ctx.strokeStyle = unlocked ? "#e5c158" : "#5e6270";
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(4, -9.5); ctx.lineTo(7, -17.5); ctx.stroke();
        const beaconOn = Math.floor(nowSec * 4.5) % 2 === 0;
        ctx.fillStyle = unlocked ? (beaconOn ? "#6ee7ff" : "#ffffff") : "#6e7285";
        ctx.fillRect(5.6, -19.2, 2.8, 2.8);
        // Articulated obsidian grab arms + silver claw tips
        const armSway = Math.sin(nowSec * 4.2) * 1.4;
        ctx.strokeStyle = unlocked ? "#262b38" : "#4a4e5e"; ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.moveTo(-6, 5.5); ctx.lineTo(-10, 10.5 + armSway); ctx.lineTo(-6.5, 13.5 + armSway);
        ctx.moveTo(6, 5.5);  ctx.lineTo(10, 10.5 - armSway);  ctx.lineTo(6.5, 13.5 - armSway);
        ctx.stroke();
        ctx.fillStyle = unlocked ? "#dce4f0" : "#6c7082";
        ctx.fillRect(-7.5, 12.6 + armSway, 2.4, 2);
        ctx.fillRect(5.1, 12.6 - armSway, 2.4, 2);
        // Gold side winglet fins (matches player chassis!)
        ctx.strokeStyle = "#08090c"; ctx.lineWidth = 1.5;
        ctx.fillStyle = unlocked ? "#e5c158" : "#5e6270";
        ctx.fillRect(-12, -4, 3, 6.5); ctx.strokeRect(-12, -4, 3, 6.5);
        ctx.fillRect(9, -4, 3, 6.5);   ctx.strokeRect(9, -4, 3, 6.5);
        // Chamfered porcelain-ivory chassis shell
        ctx.fillStyle = unlocked ? "#f5f1e4" : "#4e5262";
        ctx.beginPath();
        ctx.moveTo(-6.5, -10); ctx.lineTo(6.5, -10); ctx.lineTo(9.5, -7); ctx.lineTo(9.5, 4);
        ctx.lineTo(6.5, 7); ctx.lineTo(-6.5, 7); ctx.lineTo(-9.5, 4); ctx.lineTo(-9.5, -7);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Right shadow facet + top white highlight + gold crown/seal
        ctx.fillStyle = unlocked ? "#dad2bc" : "#3f4352";
        ctx.fillRect(0.5, -9, 7.6, 15);
        ctx.fillStyle = unlocked ? "#ffffff" : "#666b7d";
        ctx.fillRect(-6, -9.2, 12, 1.8);
        ctx.fillStyle = unlocked ? "#e5c158" : "#646878";
        ctx.fillRect(-8, -7.8, 16, 2.2);
        ctx.fillRect(-6.5, 3.2, 13, 1.8);
        // Obsidian visor + gliding lunar cyan optic scan bar
        ctx.fillStyle = "#161a24";
        ctx.fillRect(-6.8, -4.2, 13.6, 6);
        ctx.fillStyle = unlocked ? "#6ee7ff" : "#5e6270";
        ctx.fillRect(-5.2, -2.5, 10.4, 2.4);
        if (unlocked) {
            const scanX = Math.sin(nowSec * 3.1) * 3.2;
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(scanX - 1.8, -2.3, 3.6, 1.8);
        }
        ctx.restore();
    } else if (st.skillId === "greatsword") {
        // Mandoble Tratado Virtuoso — Monumental ceremonial odachi with ivory tassel, gold habaki & traveling gleam
        ctx.save();
        ctx.rotate(-0.52);
        ctx.scale(1.12, 1.12);
        const sway = Math.sin(nowSec * 3.1) * 1.6;
        // Flowing pommel cord tassel
        ctx.strokeStyle = unlocked ? "#e5c158" : "#5e6272"; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-24, 0.5); ctx.quadraticCurveTo(-27, 4 + sway, -29, 8 + sway); ctx.stroke();
        // Ornate pommel cap + diamond-wrapped ivory grip
        ctx.fillStyle = unlocked ? "#161822" : "#3a3d4c";
        ctx.fillRect(-24, -2.8, 4.5, 5.6); ctx.strokeRect(-24, -2.8, 4.5, 5.6);
        ctx.fillStyle = unlocked ? "#e5c158" : "#6c7082";
        ctx.fillRect(-23, -1.6, 2.2, 3.2);
        ctx.fillStyle = unlocked ? "#f5f1e4" : "#555868";
        ctx.fillRect(-19.5, -2.2, 10.5, 4.4); ctx.strokeRect(-19.5, -2.2, 10.5, 4.4);
        ctx.fillStyle = "#161822";
        for (let wx = -17.5; wx <= -11.5; wx += 3) {
            ctx.beginPath();
            ctx.moveTo(wx, -1.6); ctx.lineTo(wx + 1.4, 0); ctx.lineTo(wx, 1.6); ctx.lineTo(wx - 1.4, 0);
            ctx.closePath(); ctx.fill();
        }
        // Sculpted flared crossguard & gilded habaki
        ctx.fillStyle = unlocked ? "#dce2ee" : "#5c6070";
        ctx.beginPath();
        ctx.moveTo(-9, -7.2); ctx.lineTo(-4.8, -2.8); ctx.lineTo(-4.8, 2.8); ctx.lineTo(-9, 7.2); ctx.lineTo(-10.8, 0);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = unlocked ? "#e5c158" : "#686c7c";
        ctx.fillRect(-5.2, -3.2, 3, 6.4);
        // Split twin-profile blade (dark obsidian spine + gleaming porcelain-silver cutting edge)
        ctx.fillStyle = unlocked ? "#181c26" : "#3a3d4c";
        ctx.beginPath();
        ctx.moveTo(-2.5, -3); ctx.lineTo(10, -3.6); ctx.lineTo(13, -1.2); ctx.lineTo(-2.5, 1.4);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = unlocked ? "#eef2f8" : "#686c7c"; ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(1.5, -1.4); ctx.lineTo(3.5, 3);
        ctx.moveTo(7.5, -1.6); ctx.lineTo(9.5, 3);
        ctx.stroke();
        ctx.strokeStyle = "#08090c"; ctx.lineWidth = 1.5;
        ctx.fillStyle = unlocked ? "#f2f6fc" : "#5a5e70";
        ctx.beginPath();
        ctx.moveTo(-1, 2.2); ctx.lineTo(22.5, 1.2); ctx.lineTo(27.5, 3.8); ctx.lineTo(21, 6.8); ctx.lineTo(-1, 6.8);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = unlocked ? "#ffffff" : "#74788c";
        ctx.fillRect(0.5, 5.1, 19, 1.1);
        ctx.fillStyle = "#161822"; ctx.fillRect(2.5, 3.1, 5, 2.1);
        ctx.fillStyle = unlocked ? "#e5c158" : "#686c7c"; ctx.fillRect(3.2, 3.6, 2, 1.1);
        if (unlocked) {
            const gU = (nowSec * 0.58) % 1;
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(1 + gU * 22, 3.4 - gU * 0.6, 2.6, 2.6);
        }
        ctx.restore();
    } else if (st.skillId === "dash") {
        // Impulso Vectorial (Dash) — Winged porcelain-ivory & lunar-cyan thruster chevron emblem
        ctx.save();
        ctx.scale(1.14, 1.14);
        // Trailing cyan thrust streaks
        const dp = 0.65 + Math.sin(nowSec * 9) * 0.35;
        if (unlocked) {
            ctx.fillStyle = `rgba(110, 231, 255, ${(0.55 * dp).toFixed(2)})`;
            ctx.fillRect(-19, -2.2, 11, 4.4);
            ctx.fillRect(-16, -7.2, 7, 2.4);
            ctx.fillRect(-16, 4.8, 7, 2.4);
        }
        // Main swept delta thruster wing housing
        ctx.fillStyle = unlocked ? "#f5f1e4" : "#525566";
        ctx.beginPath();
        ctx.moveTo(15, 0); ctx.lineTo(-4, -12); ctx.lineTo(-9, -8); ctx.lineTo(-2, 0);
        ctx.lineTo(-9, 8); ctx.lineTo(-4, 12); ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Gold center keel & nozzle collar
        ctx.fillStyle = unlocked ? "#e5c158" : "#686c7c";
        ctx.fillRect(-7, -2.5, 13, 5);
        // Lunar-cyan forward tip energy lance
        ctx.fillStyle = unlocked ? "#6ee7ff" : "#5e6270";
        ctx.beginPath(); ctx.moveTo(17, 0); ctx.lineTo(6, -4.5); ctx.lineTo(8, 0); ctx.lineTo(6, 4.5); ctx.closePath();
        ctx.fill();
        ctx.restore();
    } else if (st.skillId === "railgun") {
        // Cañón Railgun Perforador — Twin magnetic rails, copper induction coils & pulsing cyan plasma channel
        ctx.save();
        ctx.rotate(-0.14);
        ctx.scale(1.16, 1.16);
        // Rear capacitor stock & gold buttplate
        ctx.fillStyle = unlocked ? "#191c26" : "#363948";
        ctx.fillRect(-23, -4.5, 11, 10.5); ctx.strokeRect(-23, -4.5, 11, 10.5);
        ctx.fillStyle = unlocked ? "#e5c158" : "#646878";
        ctx.fillRect(-24, -4.5, 2.2, 10.5);
        ctx.fillStyle = unlocked ? "#6ee7ff" : "#5d6172";
        ctx.fillRect(-20, -1.8, 5, 3.6);
        // Heavy porcelain-ivory mid receiver
        ctx.fillStyle = unlocked ? "#f5f1e4" : "#525566";
        ctx.fillRect(-12, -6.5, 13, 13); ctx.strokeRect(-12, -6.5, 13, 13);
        ctx.fillStyle = unlocked ? "#ffffff" : "#6a6e82";
        ctx.fillRect(-11, -5.5, 11, 2);
        ctx.fillStyle = "#191c26";
        ctx.fillRect(-9, -2.5, 7, 5);
        // Twin extended magnetic accelerator rails
        ctx.fillStyle = unlocked ? "#dce4f0" : "#505464";
        ctx.fillRect(1, -6.2, 20.5, 4.2); ctx.strokeRect(1, -6.2, 20.5, 4.2);
        ctx.fillStyle = unlocked ? "#a9b3c4" : "#434756";
        ctx.fillRect(1, 2, 20.5, 4.2); ctx.strokeRect(1, 2, 20.5, 4.2);
        // Copper-gold induction coil wraps
        ctx.fillStyle = unlocked ? "#d8a244" : "#646878";
        for (const cx of [4, 9.5, 15]) {
            ctx.fillRect(cx, -7.2, 2.6, 5.8);
            ctx.fillRect(cx, 1.4, 2.6, 5.8);
        }
        // Pulsing cyan plasma core beam between rails
        const rPulse = 0.65 + Math.sin(nowSec * 6.4) * 0.35;
        ctx.fillStyle = "#0e1d2c";
        ctx.fillRect(1, -2.1, 20.5, 4.2);
        ctx.fillStyle = unlocked ? `rgba(110, 231, 255, ${rPulse.toFixed(2)})` : "#5e6270";
        ctx.fillRect(1.5, -1.2, 19.5, 2.4);
        if (unlocked) {
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(17 + Math.sin(nowSec * 9) * 2, -1.4, 3.6, 2.8);
            ctx.fillRect(-10, -8.8, 5, 2.5); // upper iron sight
        }
        ctx.restore();
    } else if (st.skillId === "shield") {
        // Escudo de Fase Lunar — Chamfered ivory & gold Aegis buckler with pulsing cyan phase lattice
        ctx.save();
        ctx.scale(1.12, 1.12);
        const drawHex = (rx, ry) => {
            ctx.beginPath();
            ctx.moveTo(0, -ry); ctx.lineTo(rx, -ry * 0.48); ctx.lineTo(rx * 0.84, ry * 0.56);
            ctx.lineTo(0, ry); ctx.lineTo(-rx * 0.84, ry * 0.56); ctx.lineTo(-rx, -ry * 0.48);
            ctx.closePath();
        };
        // Outer porcelain-ivory armored shield frame
        drawHex(15, 16);
        ctx.fillStyle = unlocked ? "#f5f1e4" : "#4b4e5e"; ctx.fill(); ctx.stroke();
        // Antique gold inner trim bezel
        drawHex(11.8, 12.6);
        ctx.fillStyle = unlocked ? "#d8ab44" : "#626678"; ctx.fill(); ctx.stroke();
        // Recessed obsidian energy core + translucent pulsing cyan phase field
        drawHex(9, 9.6);
        ctx.fillStyle = unlocked ? "#102030" : "#252936"; ctx.fill();
        if (unlocked) {
            const sGlow = 0.42 + Math.sin(nowSec * 4.2) * 0.24;
            ctx.fillStyle = `rgba(110, 231, 255, ${sGlow.toFixed(2)})`;
            ctx.fill();
            ctx.strokeStyle = "rgba(216, 250, 255, 0.72)"; ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.moveTo(-7, -2); ctx.lineTo(7, -2);
            ctx.moveTo(-5, 3);  ctx.lineTo(5, 3);
            ctx.moveTo(0, -8);  ctx.lineTo(0, 8);
            ctx.stroke();
        }
        // Center diamond crest + corner boss rivets
        ctx.fillStyle = unlocked ? "#ffffff" : "#787d90";
        ctx.beginPath(); ctx.moveTo(0, -4.2); ctx.lineTo(3.6, 0); ctx.lineTo(0, 4.2); ctx.lineTo(-3.6, 0); ctx.closePath(); ctx.fill();
        ctx.fillStyle = unlocked ? "#ffe596" : "#6c7082";
        ctx.fillRect(-1.5, -13.5, 3, 2.4);
        ctx.fillRect(-1.5, 11.2, 3, 2.4);
        ctx.restore();
    } else if (st.skillId === "flare") {
        // Bengala Sonora — Acoustic beacon canister with brass fins, crimson band & pulsing sonar waves
        ctx.save();
        ctx.scale(1.12, 1.12);
        const fPulse = (nowSec * 1.45) % 1;
        // Expanding subtle sonar rings when unlocked
        if (unlocked) {
            ctx.strokeStyle = `rgba(255, 224, 132, ${(0.55 * (1 - fPulse)).toFixed(2)})`;
            ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.arc(0, -5, 7 + fPulse * 14, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
        }
        // Heavy ribbed brass lower canister
        ctx.fillStyle = unlocked ? "#262b38" : "#3a3d4c";
        ctx.fillRect(-8, 1, 16, 11); ctx.strokeRect(-8, 1, 16, 11);
        ctx.fillStyle = unlocked ? "#d8ab44" : "#646878";
        ctx.fillRect(-9.5, 9.5, 19, 3.2); ctx.strokeRect(-9.5, 9.5, 19, 3.2);
        ctx.fillRect(-9.5, 1.2, 19, 2.4);
        // Ivory acoustic body + crimson hazard collar
        ctx.fillStyle = unlocked ? "#f5f1e4" : "#525566";
        ctx.fillRect(-7, -4.5, 14, 6); ctx.strokeRect(-7, -4.5, 14, 6);
        ctx.fillStyle = unlocked ? "#c94048" : "#4b4e5e";
        ctx.fillRect(-6, -2.5, 12, 2.4);
        // Twin side sonic dish horns
        ctx.fillStyle = unlocked ? "#c8cdd8" : "#565a6b";
        ctx.fillRect(-12, -5.5, 4.5, 6); ctx.strokeRect(-12, -5.5, 4.5, 6);
        ctx.fillRect(7.5, -5.5, 4.5, 6); ctx.strokeRect(7.5, -5.5, 4.5, 6);
        // Domed glowing strobe cap
        ctx.fillStyle = unlocked ? "#ffe28a" : "#6e7285";
        ctx.beginPath(); ctx.arc(0, -5.5, 6.2, Math.PI, Math.PI * 2); ctx.closePath();
        ctx.fill(); ctx.stroke();
        if (unlocked) {
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(-2.5, -9.8, 5, 3);
        }
        ctx.restore();
    } else if (st.skillId === "emp") {
        // Pulso EMP — Tesla capacitor spire with copper prongs, insulator rings & live electric arc
        ctx.save();
        ctx.scale(1.12, 1.12);
        // Armored base deck + ceramic insulator rings
        ctx.fillStyle = unlocked ? "#1d212e" : "#3a3d4c";
        ctx.fillRect(-13, 8, 26, 6); ctx.strokeRect(-13, 8, 26, 6);
        ctx.fillStyle = unlocked ? "#e5c158" : "#646878";
        ctx.fillRect(-10, 4.5, 20, 3.8); ctx.strokeRect(-10, 4.5, 20, 3.8);
        // Twin vertical copper discharge prongs
        ctx.fillStyle = unlocked ? "#d8a244" : "#5e6272";
        ctx.fillRect(-11, -11, 4, 16); ctx.strokeRect(-11, -11, 4, 16);
        ctx.fillRect(7, -11, 4, 16); ctx.strokeRect(7, -11, 4, 16);
        ctx.fillStyle = unlocked ? "#dce4f0" : "#6e7285";
        ctx.fillRect(-12, -13, 6, 3); ctx.fillRect(6, -13, 6, 3);
        // Central glowing capacitor core orb
        ctx.fillStyle = unlocked ? "#102032" : "#252936";
        ctx.beginPath(); ctx.arc(0, -2, 6.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        const eGlow = 0.72 + Math.sin(nowSec * 9.5) * 0.28;
        ctx.fillStyle = unlocked ? `rgba(110, 231, 255, ${eGlow.toFixed(2)})` : "#5e6270";
        ctx.beginPath(); ctx.arc(0, -2, 4.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = unlocked ? "#ffffff" : "#787d90";
        ctx.fillRect(-1.5, -3.5, 3, 3);
        // Animated crisp lightning crackle arc between prongs
        if (unlocked) {
            const j = Math.sin(nowSec * 28) * 2.2;
            ctx.strokeStyle = "#b8f4ff"; ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(-7, -11.5); ctx.lineTo(-2, -14 + j); ctx.lineTo(2, -9.5 - j); ctx.lineTo(7, -11.5);
            ctx.stroke();
        }
        ctx.restore();
    } else if (st.skillId === "chrono") {
        // Cronómetro 04:17 — Ornate antique brass Lunar pocket-watch with stem, gears & cyan hands
        ctx.save();
        ctx.scale(1.14, 1.14);
        // Top hanging ring & fluted crown stem
        ctx.strokeStyle = unlocked ? "#e5c158" : "#646878"; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(0, -14.5, 3.6, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = unlocked ? "#d8ab44" : "#646878";
        ctx.fillRect(-3.2, -11.8, 6.4, 3.4); ctx.strokeRect(-3.2, -11.8, 6.4, 3.4);
        // Side pusher nib
        ctx.fillRect(9.2, -8.5, 3, 3.2);
        // Outer tarnished-gold bevel case + porcelain inner bezel
        ctx.fillStyle = unlocked ? "#d8ab44" : "#5e6272";
        ctx.beginPath(); ctx.arc(0, 1.5, 13.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = unlocked ? "#f5f1e4" : "#4b4e5e";
        ctx.beginPath(); ctx.arc(0, 1.5, 10.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Deep obsidian watch dial
        ctx.fillStyle = unlocked ? "#0e1522" : "#252936";
        ctx.beginPath(); ctx.arc(0, 1.5, 8.8, 0, Math.PI * 2); ctx.fill();
        // Cardinal cyan/gold ticks (12 / 3 / 6 / 9)
        ctx.fillStyle = unlocked ? "#6ee7ff" : "#6e7285";
        ctx.fillRect(-0.8, -6.4, 1.6, 2.2); ctx.fillRect(-0.8, 7.2, 1.6, 2.2);
        ctx.fillRect(-7.8, 0.7, 2.2, 1.6); ctx.fillRect(5.6, 0.7, 2.2, 1.6);
        // Hands pointing to iconic 04:17 (with subtle tremor tick!)
        const tick = unlocked ? Math.sin(nowSec * 6.28) * 0.04 : 0;
        ctx.strokeStyle = unlocked ? "#ffe596" : "#8c92a4"; ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, 1.5); ctx.lineTo(Math.cos(0.55) * 4.8, 1.5 + Math.sin(0.55) * 4.8);
        ctx.stroke();
        ctx.strokeStyle = unlocked ? "#6ee7ff" : "#787e92"; ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(0, 1.5); ctx.lineTo(Math.cos(0.18 + tick) * 7.2, 1.5 + Math.sin(0.18 + tick) * 7.2);
        ctx.stroke();
        ctx.fillStyle = unlocked ? "#ffffff" : "#8c92a4";
        ctx.fillRect(-1.2, 0.3, 2.4, 2.4);
        ctx.restore();
    } else {
        ctx.fillRect(-12, -5, 24, 10); ctx.strokeRect(-12, -5, 24, 10);
        ctx.fillStyle = "#9ce6f2"; ctx.fillRect(4, -2, 6, 4);
    }
    ctx.restore();

    if (equipped) {
        ctx.fillStyle = "#e5c158";
        ctx.fillRect(-14, 16, 28, 3);
    }
}

export function drawWildForageProp(ctx, st, nowSec, bob) {
    const isFlower = st.propKind === "wild_bloom";
    const claimed = Boolean(st.claimed);
    ctx.fillStyle = "rgba(0,0,0,0.42)";
    ctx.beginPath(); ctx.ellipse(2, 5, 28, 18, 0, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = "#4b3426"; ctx.strokeStyle = "#120e0b"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 2, 26, 17, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#1d261e";
    ctx.beginPath(); ctx.ellipse(0, 2, 20, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#0a0c0e"; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-22, 6); ctx.lineTo(-10, -2); ctx.moveTo(16, 12); ctx.lineTo(24, 3); ctx.stroke();

    if (!claimed) {
        const glow = 0.25 + Math.sin(nowSec * 3.8 + st.x) * 0.12;
        ctx.fillStyle = isFlower ? `rgba(110, 231, 255, ${glow.toFixed(2)})` : `rgba(152, 219, 171, ${glow.toFixed(2)})`;
        ctx.beginPath(); ctx.arc(0, -5, 22, 0, Math.PI * 2); ctx.fill();

        if (isFlower) {
            for (const [ox, oy] of [[-9, -2], [8, 0], [0, 5]]) {
                const sw = bob * 0.5;
                ctx.fillStyle = "#458860"; ctx.fillRect(ox - 1.5, oy - 10, 3, 12);
                ctx.fillStyle = "#6ee7ff";
                for (const [px, py] of [[0, -4.5], [4.5, 0], [0, 4.5], [-4.5, 0]]) {
                    ctx.beginPath(); ctx.arc(ox + px, oy - 11 + sw + py, 3.3, 0, Math.PI * 2); ctx.fill();
                }
                ctx.fillStyle = "#fff8dc";
                ctx.beginPath(); ctx.arc(ox, oy - 11 + sw, 2.5, 0, Math.PI * 2); ctx.fill();
            }
        } else {
            for (const [ox, oy] of [[-10, -2], [9, -1], [0, 5]]) {
                ctx.fillStyle = "#4c9468"; ctx.fillRect(ox - 1.5, oy - 8, 3, 10);
                ctx.fillStyle = "#8ce0a8";
                ctx.beginPath(); ctx.ellipse(ox - 4.5, oy - 6, 4.5, 2.4, -0.45, 0, Math.PI * 2); ctx.fill();
                ctx.beginPath(); ctx.ellipse(ox + 4.5, oy - 6, 4.5, 2.4, 0.45, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = "#f4ebd4"; ctx.strokeStyle = "#18241c"; ctx.lineWidth = 1.2;
                ctx.beginPath(); ctx.arc(ox, oy - 10 + bob * 0.35, 3.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            }
        }
    }
}

export function drawMonolithAltarProp(ctx, st, nowSec, bob) {
    const claimed = Boolean(st.claimed);
    const active = Boolean(st.monolithActive);
    const accent = active ? "#ff384c" : (claimed ? "#6ee7ff" : "#d946ef");
    const gold = active ? "#ff8090" : "#e5c158";
    const pulse = 0.55 + Math.sin(nowSec * (active ? 8 : 3.4)) * 0.35;

    const aura = ctx.createRadialGradient(0, -10, 6, 0, -10, 56);
    aura.addColorStop(0, active ? "rgba(255, 56, 76, 0.38)" : (claimed ? "rgba(110, 231, 255, 0.22)" : "rgba(217, 70, 239, 0.32)"));
    aura.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath(); ctx.arc(0, -10, 56, 0, Math.PI * 2); ctx.fill();

    for (let k = 0; k < 3; k++) {
        const ang = nowSec * (active ? 3.2 : 1.4) + (k * Math.PI * 2) / 3;
        const ox = Math.cos(ang) * 30;
        const oy = Math.sin(ang) * 14 - 12 + bob * 0.6;
        ctx.fillStyle = "#262938"; ctx.strokeStyle = accent; ctx.lineWidth = 1.4;
        ctx.fillRect(ox - 4, oy - 5, 8, 10); ctx.strokeRect(ox - 4, oy - 5, 8, 10);
    }

    ctx.save();
    ctx.translate(0, (claimed && !active) ? 0 : bob * 1.1);
    ctx.fillStyle = "#161824";
    ctx.strokeStyle = gold;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, -44); ctx.lineTo(18, -22); ctx.lineTo(14, 16);
    ctx.lineTo(0, 24); ctx.lineTo(-14, 16); ctx.lineTo(-18, -22);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = "#222536";
    ctx.beginPath();
    ctx.moveTo(0, -38); ctx.lineTo(10, -20); ctx.lineTo(7, 12); ctx.lineTo(0, 18); ctx.lineTo(-7, 12); ctx.lineTo(-10, -20);
    ctx.closePath(); ctx.fill();

    ctx.globalAlpha = pulse;
    ctx.fillStyle = accent;
    ctx.fillRect(-2.5, -26, 5, 34);
    ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(7, -6); ctx.lineTo(0, 2); ctx.lineTo(-7, -6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-1.5, -9, 3, 6);
    ctx.globalAlpha = 1;
    ctx.restore();
}

export function drawPactAltarProp(ctx, st, nowSec, bob) {
    const heat = st.heat || 0;
    const hot = heat > 0;
    const crimson = hot ? "#ff4d64" : "#c8465a";
    const gold = hot ? "#ffe28a" : "#e5c158";
    const pulse = 0.55 + Math.sin(nowSec * (hot ? 5.2 : 2.8)) * 0.32;

    const aura = ctx.createRadialGradient(0, -10, 6, 0, -10, 52);
    aura.addColorStop(0, hot ? "rgba(255, 77, 100, 0.38)" : "rgba(229, 193, 88, 0.20)");
    aura.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath(); ctx.arc(0, -10, 52, 0, Math.PI * 2); ctx.fill();

    // Octagonal crimson-gold plinth base
    ctx.fillStyle = "#16141d";
    ctx.strokeStyle = gold;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-18, 10); ctx.lineTo(18, 10); ctx.lineTo(24, 18); ctx.lineTo(-24, 18);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Floating orbiting heat shards (up to 5)
    const shardCount = Math.min(5, Math.max(2, heat || 2));
    for (let k = 0; k < shardCount; k++) {
        const ang = nowSec * (hot ? 2.4 : 1.0) + (k * Math.PI * 2) / shardCount;
        const ox = Math.cos(ang) * 26;
        const oy = Math.sin(ang) * 11 - 12 + bob * 0.5;
        ctx.fillStyle = hot ? crimson : "#3c3442";
        ctx.strokeStyle = gold;
        ctx.lineWidth = 1.2;
        ctx.fillRect(ox - 3, oy - 4, 6, 8);
        ctx.strokeRect(ox - 3, oy - 4, 6, 8);
    }

    // Central Crimson-Gold Pact Obelisk
    ctx.save();
    ctx.translate(0, bob * 0.75);
    ctx.fillStyle = "#1d1620";
    ctx.strokeStyle = gold;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, -40); ctx.lineTo(13, -18); ctx.lineTo(10, 12);
    ctx.lineTo(-10, 12); ctx.lineTo(-13, -18);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.globalAlpha = pulse;
    ctx.fillStyle = crimson;
    ctx.beginPath();
    ctx.moveTo(0, -28); ctx.lineTo(6, -12); ctx.lineTo(0, 4); ctx.lineTo(-6, -12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = gold;
    ctx.fillRect(-1.5, -18, 3, 12);
    ctx.globalAlpha = 1;
    ctx.restore();
}

// High-Craft Pixel-Art Wall-Mounted Zone Trophy Plaques in Armory (100% Bestiary Completion per Zone!)
export function drawArmoryTrophyPlaqueProp(ctx, st, nowSec, bob) {
    const complete = Boolean(st.complete);
    const zone = st.zone || 1;
    const total = Math.max(1, st.total || 1);
    const defeated = Math.max(0, Math.min(total, st.defeated || 0));
    const accent = complete ? (st.accent || "#ffe88e") : "#646c84";
    const velvet = complete ? (st.velvet || "#1b2440") : "#121520";
    const frameHi = complete ? "#ffe88e" : "#565e74";
    const frameMid = complete ? "#e5c158" : "#3a4052";
    const frameLo = complete ? "#a87828" : "#252936";
    const p = (x, y, w, h, col) => {
        ctx.fillStyle = col;
        ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };

    ctx.save();
    // Subtle radiant wall halo when plaque is consecrated at 100%!
    if (complete) {
        const pulse = 0.24 + Math.sin(nowSec * 3.2 + zone * 1.4) * 0.12;
        const g = ctx.createRadialGradient(0, -4, 4, 0, -4, 42);
        g.addColorStop(0, zone === 2 ? `rgba(255,126,152,${pulse.toFixed(2)})` : (zone === 3 ? `rgba(156,230,242,${pulse.toFixed(2)})` : `rgba(255,232,142,${pulse.toFixed(2)})`));
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, -4, 42, 0, Math.PI * 2); ctx.fill();
    }

    // Drop shadow + beveled Relicario brass-obsidian plaque frame (56x46)
    p(-25, -23, 54, 46, "rgba(0,0,0,0.48)");
    p(-28, -28, 56, 48, "#090b12");
    p(-26, -26, 52, 44, frameMid);
    p(-26, -26, 52, 2, frameHi);
    p(-26, 16, 52, 2, frameLo);
    p(-26, -26, 2, 44, frameHi);
    p(24, -26, 2, 44, frameLo);

    // Recessed velvet showcase bay
    p(-22, -22, 44, 36, "#090b12");
    p(-21, -21, 42, 34, velvet);
    p(-21, -21, 42, 2, complete ? "rgba(252,250,242,0.14)" : "rgba(255,255,255,0.04)");

    // 4 Corner brass rivets
    for (const [rx, ry] of [[-25, -25], [23, -25], [-25, 15], [23, 15]]) {
        p(rx, ry, 2, 2, complete ? "#fcfaf2" : "#6c748c");
    }

    // Distinct high-craft pixel-art Zone Emblem hovering cleanly above progress bar!
    ctx.save();
    ctx.translate(0, -8 + (complete ? bob * 0.25 : 0));
    if (zone === 1) {
        // Z1 EL TABLERO — Crowned Golden Chess King/Pawn
        const hi = complete ? "#fcfaf2" : "#444c62";
        const body = complete ? "#e5c158" : "#2c3244";
        const sh = complete ? "#a87828" : "#1e2230";
        p(-2, -13, 4, 2, "#090b12"); p(-1, -12, 2, 5, hi); p(-3, -10, 6, 2, hi); // cross finial
        p(-7, -7, 14, 10, "#090b12");
        p(-6, -6, 12, 6, body); p(-6, -6, 10, 2, complete ? "#ffe88e" : hi);
        p(-4, -2, 8, 4, sh);
        p(-5, 2, 10, 6, "#090b12"); p(-4, 3, 8, 4, body); p(-3, 3, 4, 3, complete ? "#ffe88e" : hi);
        p(-9, 7, 18, 5, "#090b12"); p(-8, 8, 16, 3, body); p(-8, 8, 14, 1, complete ? "#fcfaf2" : hi);
    } else if (zone === 2) {
        // Z2 EL GRAN TEATRO — Porcelain & Crimson Theater Mask
        const mask = complete ? "#fcfaf2" : "#3a4052";
        const trim = complete ? "#ff7e98" : "#2a3040";
        const gold = complete ? "#ffe88e" : "#4a5268";
        p(-10, -10, 20, 18, "#090b12");
        p(-8, 7, 16, 3, "#090b12");
        p(-9, -9, 18, 16, mask);
        p(-7, 6, 14, 3, mask);
        // Crimson crown & tear stripe
        p(-9, -9, 18, 3, trim);
        p(-2, -11, 4, 3, gold);
        p(5, -1, 2, 6, trim);
        // Hollow smiling mask eyes & mouth
        p(-6, -3, 4, 3, "#090b12");
        p(2, -3, 4, 3, "#090b12");
        p(-4, 3, 8, 2, "#090b12");
        p(-5, 2, 2, 2, "#090b12");
        p(3, 2, 2, 2, "#090b12");
    } else {
        // Z3 LA REALIDAD — Chamfered Lunar Pocket Clock (04:17)
        const rim = complete ? "#9ce6f2" : "#3c4458";
        const face = complete ? "#0b1826" : "#181d2c";
        const gold = complete ? "#ffe88e" : "#4a5268";
        p(-3, -13, 6, 3, "#090b12"); p(-2, -12, 4, 2, gold); // crown stem
        p(-8, -10, 16, 20, "#090b12");
        p(-10, -8, 20, 16, "#090b12");
        p(-7, -9, 14, 18, rim);
        p(-9, -7, 18, 14, rim);
        p(-6, -7, 12, 14, face);
        p(-7, -6, 14, 12, face);
        // Cardinal ticks
        p(-1, -6, 2, 2, complete ? "#fcfaf2" : "#4a5268");
        p(-1, 4, 2, 2, complete ? "#38bdf8" : "#4a5268");
        p(-6, -1, 2, 2, complete ? "#38bdf8" : "#4a5268");
        p(4, -1, 2, 2, complete ? "#38bdf8" : "#4a5268");
        // Clock hands fixed on 04:17
        p(0, -1, 5, 2, gold);
        p(0, 0, 3, 4, complete ? "#fcfaf2" : "#565e74");
    }
    ctx.restore();

    // Bottom progress bar / gleaming 100% strip (clean gap beneath emblem!)
    p(-18, 7, 36, 4, "#090b12");
    const frac = Math.max(0, Math.min(1, defeated / total));
    if (complete) {
        p(-17, 8, 34, 2, accent);
        p(-15, 8, 30, 1, "#fcfaf2");
        const tw = Math.sin(nowSec * 5 + zone) > 0;
        p(tw ? 15 : -17, tw ? -18 : -16, 2, 2, "#fcfaf2");
    } else if (frac > 0) {
        p(-17, 8, Math.round(34 * frac), 2, "#7dd3fc");
    }

    // Engraved nameplate tab mounted cleanly at the lower brass rim
    p(-15, 16, 30, 10, "#090b12");
    p(-14, 17, 28, 8, complete ? "#e5c158" : "#2d3345");
    p(-14, 17, 28, 1, complete ? "#ffe88e" : "#4c556e");
    ctx.font = "900 8px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = complete ? "#090b12" : "#d0d8ec";
    ctx.fillText(st.zone === 1 ? "Z-I" : (st.zone === 2 ? "Z-II" : "Z-III"), 0, 23);
    ctx.restore();
}
