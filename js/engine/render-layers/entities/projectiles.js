// Projectile Renderers (Lanza Boomerang, Pulso Estándar, Escopeta, Pod 9J, Slash Waves & Enemy Bullets)

export function drawBullets(ctx, bullets, nowSec) {
    for (const b of bullets) {
        if (b.isLance) {
            const ang = Math.atan2(b.vy, b.vx);
            const sc = 1.18 + (b.charge || 0.5) * 0.42;
            ctx.save();
            ctx.translate(b.x, b.y);
            ctx.rotate(ang);
            ctx.scale(sc, sc);
            // Ornate Mohgwyn-inspired Sacred Trident + Bloodflame aura
            ctx.fillStyle = b.fullCharged ? "rgba(200, 30, 58, 0.34)" : "rgba(229, 193, 88, 0.24)";
            ctx.beginPath(); ctx.ellipse(2, 0, 36, 15, 0, 0, Math.PI * 2); ctx.fill();
            // Long obsidian ornate shaft + gold rings
            ctx.fillStyle = "#18141c"; ctx.strokeStyle = "#060508"; ctx.lineWidth = 1.3;
            ctx.fillRect(-30, -2.1, 34, 4.2); ctx.strokeRect(-30, -2.1, 34, 4.2);
            ctx.fillStyle = "#e5c158";
            ctx.fillRect(-20, -2.5, 3, 5); ctx.fillRect(-10, -2.5, 3, 5);
            ctx.fillRect(0, -3.2, 6, 6.4);
            // Silver neck collars
            ctx.fillStyle = "#dfe4ee";
            ctx.fillRect(5, -4, 3, 8); ctx.fillRect(-29, -3.2, 3, 6.4);
            // Curved golden filigree guard arch with triangular teeth
            ctx.strokeStyle = "#e5c158"; ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.arc(4, 0, 11.5, -Math.PI * 0.52, Math.PI * 0.52);
            ctx.stroke();
            ctx.fillStyle = "#ffdf85";
            ctx.fillRect(5, -13, 3, 3); ctx.fillRect(5, 10, 3, 3);
            ctx.fillRect(11, -11, 2.5, 2.5); ctx.fillRect(11, 8.5, 2.5, 2.5);
            // Three sharp jagged dark-gold prongs (center prong longer)
            const drawProng = (yOff, tipX, halfW) => {
                ctx.fillStyle = "#262028"; ctx.strokeStyle = "#060508"; ctx.lineWidth = 1.2;
                ctx.beginPath();
                ctx.moveTo(8, yOff - halfW); ctx.lineTo(tipX, yOff); ctx.lineTo(8, yOff + halfW);
                ctx.closePath(); ctx.fill(); ctx.stroke();
                ctx.fillStyle = b.fullCharged ? "#ff5c72" : "#e5c158";
                ctx.beginPath();
                ctx.moveTo(10, yOff - halfW * 0.4); ctx.lineTo(tipX - 2, yOff); ctx.lineTo(10, yOff + halfW * 0.4);
                ctx.closePath(); ctx.fill();
            };
            drawProng(-9, 27, 2.3);
            drawProng(9, 27, 2.3);
            drawProng(0, 34, 3.0);
            ctx.restore();
            continue;
        }
        if (b.friendly && b.isInterceptorShot) {
            const ang = Math.atan2(b.vy, b.vx);
            ctx.save();
            ctx.translate(b.x, b.y);
            ctx.rotate(ang);
            const isCrit = Boolean(b.isCritShot);
            const wake = ctx.createLinearGradient(-19, 0, 7, 0);
            wake.addColorStop(0, "rgba(184, 13, 45, 0)");
            wake.addColorStop(1, b.familyGlow || "rgba(255, 38, 68, 0.72)");
            ctx.fillStyle = wake;
            ctx.fillRect(-19, -2.0, 25, 4.0);
            ctx.fillStyle = "#08090d";
            ctx.fillRect(-5, -2.6, 13, 5.2);
            ctx.fillStyle = isCrit ? "#ffe88e" : (b.familyTint || "#ff2644");
            ctx.fillRect(-4, -1.6, 11, 3.2);
            ctx.fillStyle = "#ffdbe0";
            ctx.fillRect(2, -1.0, 5, 2.0);
            ctx.restore();
            continue;
        }
        if (b.friendly && b.weaponId === "pulse") {
            const ang = Math.atan2(b.vy, b.vx);
            ctx.save();
            ctx.translate(b.x, b.y);
            ctx.rotate(ang);
            const isCrit = Boolean(b.isCritShot);
            const isRic = Boolean(b.bouncesLeft > 0);
            const tint = isCrit ? "#ffe28a" : (isRic ? "#c084fc" : (b.familyTint || "#9ce6f2"));
            const wake = ctx.createLinearGradient(-18, 0, 8, 0);
            wake.addColorStop(0, "rgba(156, 230, 242, 0)");
            wake.addColorStop(1, isCrit ? "rgba(255, 226, 138, 0.72)" : (isRic ? "rgba(192, 132, 252, 0.66)" : (b.familyGlow || "rgba(156, 230, 242, 0.55)")));
            ctx.fillStyle = wake;
            ctx.fillRect(-18, -2.6, 24, 5.2);
            ctx.fillStyle = isCrit ? "#fff5d6" : "#f7f5ee";
            ctx.strokeStyle = "#08090c"; ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(10, 0); ctx.lineTo(1, -3.8); ctx.lineTo(-9, -1.6); ctx.lineTo(-6, 0); ctx.lineTo(-9, 1.6); ctx.lineTo(1, 3.8);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = tint;
            ctx.fillRect(-2, -1.2, 8, 2.4);
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(3, -0.8, 4, 1.6);
            ctx.restore();
            continue;
        }
        if (b.friendly && b.weaponId === "shotgun") {
            const ang = Math.atan2(b.vy, b.vx);
            ctx.save();
            ctx.translate(b.x, b.y);
            if (b.isSlug) {
                ctx.fillStyle = "rgba(255, 198, 92, 0.42)";
                ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill();
                ctx.save(); ctx.rotate(ang);
                ctx.fillStyle = "#ff9b42"; ctx.strokeStyle = "#08090c"; ctx.lineWidth = 1.8;
                ctx.fillRect(-12, -6.5, 22, 13); ctx.strokeRect(-12, -6.5, 22, 13);
                ctx.fillStyle = "#fff8dc"; ctx.fillRect(-4, -3.5, 11, 7);
                ctx.restore();
                ctx.restore();
                continue;
            }
            ctx.save();
            ctx.rotate(ang);
            ctx.fillStyle = b.familyGlow || "rgba(255, 146, 56, 0.34)";
            ctx.fillRect(-13, -2.5, 14, 5);
            ctx.restore();
            ctx.rotate(b.rot || (nowSec * 14));
            ctx.fillStyle = b.isCritShot ? "#ffe28a" : (b.familyTint || "#ff9b42");
            ctx.strokeStyle = "#08090c"; ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(0, -5.8); ctx.lineTo(4.8, -1); ctx.lineTo(2.4, 5.2); ctx.lineTo(-4.4, 3.2); ctx.lineTo(-5.2, -2.4);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#fff5d6";
            ctx.fillRect(-1.8, -1.8, 3.6, 3.6);
            ctx.restore();
            continue;
        }
        if (b.isSlashWave) {
            const ang = Math.atan2(b.vy, b.vx);
            ctx.save();
            ctx.translate(b.x, b.y);
            ctx.rotate(ang);
            ctx.strokeStyle = "#08090c";
            ctx.lineWidth = 5.4;
            ctx.beginPath(); ctx.arc(-4, 0, b.radius + 2, -1.05, 1.05); ctx.stroke();
            ctx.strokeStyle = b.isCritShot ? "#ffe28a" : (b.familyTint || "#ffffff");
            ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.arc(-4, 0, b.radius + 2, -1.0, 1.0); ctx.stroke();
            ctx.restore();
            continue;
        }
        if (b.isPodShot) {
            ctx.save();
            if (b.trail && b.trail.length > 1) {
                for (let t = 1; t < b.trail.length; t++) {
                    const p0 = b.trail[t - 1], p1 = b.trail[t];
                    const frac = t / b.trail.length;
                    ctx.strokeStyle = frac > 0.72
                        ? `rgba(255, 255, 255, ${(frac * 0.78).toFixed(2)})`
                        : `rgba(110, 231, 255, ${(frac * 0.58).toFixed(2)})`;
                    ctx.lineWidth = 0.7 + frac * 2.2;
                    ctx.beginPath();
                    ctx.moveTo(p0.x, p0.y);
                    ctx.lineTo(p1.x, p1.y);
                    ctx.stroke();
                }
            }
            ctx.translate(b.x, b.y);
            ctx.save();
            ctx.rotate(nowSec * 11 + b.x * 0.04);
            ctx.strokeStyle = b.familyTint || "#e5c158";
            ctx.lineWidth = 1.25;
            ctx.strokeRect(-3.6, -3.6, 7.2, 7.2);
            ctx.restore();
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            continue;
        }
        if (b.style === "petal" || b.style === "tear") {
            const ang = Math.atan2(b.vy, b.vx);
            const r = Math.max(5.5, (b.radius || 5) * 1.18);
            ctx.save();
            ctx.translate(b.x, b.y);
            ctx.rotate(ang);
            if (b.style === "tear") {
                // High-visibility sapphire-frost glass teardrop (readable like common enemy bullets!)
                ctx.fillStyle = b.heavy ? "rgba(245, 210, 110, 0.46)" : "rgba(78, 166, 238, 0.48)";
                ctx.beginPath(); ctx.ellipse(-1, 0, r * 2.55, r * 1.75, 0, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = b.heavy ? "#f5d87e" : "#4ea6ee";
                ctx.strokeStyle = "#ffffff"; ctx.lineWidth = b.heavy ? 2.2 : 1.9;
                ctx.beginPath();
                ctx.moveTo(r * 2.05, 0);
                ctx.quadraticCurveTo(0, -r * 1.38, -r * 1.6, 0);
                ctx.quadraticCurveTo(0, r * 1.38, r * 2.05, 0);
                ctx.closePath(); ctx.fill(); ctx.stroke();
                ctx.fillStyle = "#ffffff";
                ctx.beginPath(); ctx.ellipse(r * 0.25, 0, r * 0.55, r * 0.34, 0, 0, Math.PI * 2); ctx.fill();
            } else {
                // High-visibility opera crimson-rose petal with crisp white rim & glowing halo
                ctx.fillStyle = b.heavy ? "rgba(245, 200, 91, 0.48)" : "rgba(224, 60, 88, 0.48)";
                ctx.beginPath(); ctx.ellipse(0, 0, r * 2.45, r * 1.72, 0, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = b.heavy ? "#f5c85b" : "#e03c58";
                ctx.strokeStyle = "#ffffff"; ctx.lineWidth = b.heavy ? 2.2 : 1.9;
                ctx.beginPath();
                ctx.moveTo(r * 1.95, 0);
                ctx.quadraticCurveTo(0, -r * 1.36, -r * 1.65, 0);
                ctx.quadraticCurveTo(0, r * 1.36, r * 1.95, 0);
                ctx.closePath(); ctx.fill(); ctx.stroke();
                ctx.fillStyle = "#fff5f7";
                ctx.beginPath(); ctx.ellipse(0, 0, r * 0.58, r * 0.30, 0, 0, Math.PI * 2); ctx.fill();
            }
            ctx.restore();
            continue;
        }
        if (b.isAllyBullet) {
            ctx.save();
            ctx.translate(b.x, b.y);
            ctx.rotate(nowSec * 6);
            const sz = b.radius * 1.9;
            ctx.fillStyle = "rgba(110, 231, 255, 0.38)";
            ctx.beginPath(); ctx.arc(0, 0, b.radius * 2.3, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = b.heavy ? "#38bdf8" : "#6ee7ff";
            ctx.fillRect(-sz / 2, -sz / 2, sz, sz);
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 1.8;
            ctx.strokeRect(-sz / 2, -sz / 2, sz, sz);
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(-2, -2, 4, 4);
            ctx.restore();
            continue;
        }
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(nowSec * (b.heavy ? 4.5 : 6));
        const sz = b.radius * 1.85;
        if (!b.friendly) {
            ctx.fillStyle = b.heavy ? "rgba(255, 56, 76, 0.45)" : (b.big ? "rgba(229,193,88,0.3)" : "rgba(255,59,78,0.36)");
            ctx.beginPath(); ctx.arc(0, 0, b.radius * (b.heavy ? 2.4 : 2.1), 0, Math.PI * 2); ctx.fill();
        }
        if (b.heavy) {
            ctx.fillStyle = "#ff2e44"; ctx.fillRect(-sz / 2, -sz / 2, sz, sz);
            ctx.strokeStyle = "#f2cb63"; ctx.lineWidth = 2.2; ctx.strokeRect(-sz / 2, -sz / 2, sz, sz);
            ctx.fillStyle = "#ffffff"; ctx.fillRect(-2.5, -2.5, 5, 5);
        } else {
            ctx.fillStyle = b.friendly ? "#ffffff" : (b.big ? "#dcd5be" : "#ff3b4e");
            ctx.fillRect(-sz / 2, -sz / 2, sz, sz);
            ctx.strokeStyle = b.friendly ? "#08090c" : "#ffffff";
            ctx.lineWidth = 1.5; ctx.strokeRect(-sz / 2, -sz / 2, sz, sz);
        }
        ctx.restore();
    }
}
