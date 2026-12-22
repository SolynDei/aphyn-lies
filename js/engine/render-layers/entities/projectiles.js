// Projectile Renderers (Lanza Boomerang, Pulso Estándar, Escopeta, Pod 9J, Slash Waves & Enemy Bullets)

export function drawBullets(ctx, bullets, nowSec) {
    for (const b of bullets) {
        if (b.isLance) {
            const ang = Math.atan2(b.vy, b.vx);
            const turbo = b.phase === "return" && b.fastReturn;
            ctx.save();
            ctx.translate(b.x, b.y);
            ctx.rotate(ang);
            ctx.fillStyle = turbo ? "rgba(110, 231, 255, 0.34)" : (b.fullCharged ? "rgba(229, 193, 88, 0.30)" : "rgba(220, 214, 194, 0.22)");
            ctx.beginPath(); ctx.ellipse(-4, 0, 28, 7.5, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#181a24";
            ctx.strokeStyle = "#08090c"; ctx.lineWidth = 1.4;
            ctx.fillRect(-24, -2, 26, 4); ctx.strokeRect(-24, -2, 26, 4);
            ctx.fillStyle = turbo ? "#6ee7ff" : "#e5c158";
            ctx.fillRect(-17, -2.4, 3, 4.8); ctx.fillRect(-9, -2.4, 3, 4.8);
            ctx.beginPath();
            ctx.moveTo(1, -8); ctx.lineTo(6, -2.5); ctx.lineTo(6, 2.5); ctx.lineTo(1, 8); ctx.lineTo(-1, 2); ctx.lineTo(-1, -2);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.moveTo(26, 0); ctx.lineTo(5, -6.5); ctx.lineTo(9, 0); ctx.lineTo(5, 6.5);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = turbo ? "#6ee7ff" : "#9ce6f2";
            ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(8, -2); ctx.lineTo(8, 2); ctx.closePath(); ctx.fill();
            ctx.fillStyle = turbo ? "#ffffff" : "#e5c158";
            ctx.beginPath(); ctx.moveTo(-28, 0); ctx.lineTo(-22, -4.5); ctx.lineTo(-20, 0); ctx.lineTo(-22, 4.5); ctx.closePath(); ctx.fill();
            ctx.restore();
            continue;
        }
        if (b.friendly && b.weaponId === "pulse") {
            const ang = Math.atan2(b.vy, b.vx);
            ctx.save();
            ctx.translate(b.x, b.y);
            ctx.rotate(ang);
            const wake = ctx.createLinearGradient(-18, 0, 8, 0);
            wake.addColorStop(0, "rgba(156, 230, 242, 0)");
            wake.addColorStop(1, "rgba(156, 230, 242, 0.55)");
            ctx.fillStyle = wake;
            ctx.fillRect(-18, -2.6, 24, 5.2);
            ctx.fillStyle = "#f7f5ee";
            ctx.strokeStyle = "#08090c"; ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(10, 0); ctx.lineTo(1, -3.8); ctx.lineTo(-9, -1.6); ctx.lineTo(-6, 0); ctx.lineTo(-9, 1.6); ctx.lineTo(1, 3.8);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#9ce6f2";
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
            ctx.save();
            ctx.rotate(ang);
            ctx.fillStyle = "rgba(255, 146, 56, 0.34)";
            ctx.fillRect(-13, -2.5, 14, 5);
            ctx.restore();
            ctx.rotate(b.rot || (nowSec * 14));
            ctx.fillStyle = "#ff9b42";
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
            ctx.strokeStyle = "#ffffff";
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
                        ? `rgba(255, 255, 255, ${(frac * 0.72).toFixed(2)})`
                        : `rgba(255, 72, 92, ${(frac * 0.58).toFixed(2)})`;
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
            ctx.strokeStyle = "#ff4d5f";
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
            ctx.save();
            ctx.translate(b.x, b.y);
            ctx.rotate(ang);
            if (b.style === "tear") {
                // Soft watercolor glass teardrop (Furina / Revenant — zero neon!)
                ctx.fillStyle = "rgba(196, 214, 226, 0.28)";
                ctx.beginPath(); ctx.ellipse(-2, 0, b.radius * 2.2, b.radius * 1.35, 0, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = b.heavy ? "#d8e6f0" : "#b8cedc";
                ctx.strokeStyle = "#263042"; ctx.lineWidth = 1.4;
                ctx.beginPath();
                ctx.moveTo(b.radius * 1.8, 0);
                ctx.quadraticCurveTo(0, -b.radius * 1.25, -b.radius * 1.4, 0);
                ctx.quadraticCurveTo(0, b.radius * 1.25, b.radius * 1.8, 0);
                ctx.closePath(); ctx.fill(); ctx.stroke();
                ctx.fillStyle = "#ffffff";
                ctx.fillRect(-1, -1.2, 3.2, 2.2);
            } else {
                // Antique champagne-ivory & muted rose opera petal
                ctx.fillStyle = b.heavy ? "rgba(216, 180, 88, 0.34)" : "rgba(200, 124, 134, 0.28)";
                ctx.beginPath(); ctx.ellipse(0, 0, b.radius * 2.1, b.radius * 1.3, 0, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = b.heavy ? "#f0d898" : "#e8d8cc";
                ctx.strokeStyle = "#3e1d26"; ctx.lineWidth = 1.4;
                ctx.beginPath();
                ctx.moveTo(b.radius * 1.6, 0);
                ctx.quadraticCurveTo(0, -b.radius * 1.2, -b.radius * 1.5, 0);
                ctx.quadraticCurveTo(0, b.radius * 1.2, b.radius * 1.6, 0);
                ctx.closePath(); ctx.fill(); ctx.stroke();
                ctx.fillStyle = b.heavy ? "#fff8df" : "#c87c86";
                ctx.fillRect(-2, -1, 4, 2);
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
