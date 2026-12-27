// Zona 2 — El Gran Teatro: Per-Act Common Enemy AI (DOM-free)
import { THEATER_W, THEATER_H, THEATER_STAGE_TOP, THEATER_STAGE_BOT, THEATER_STAGE_X } from "./config.js";
import { updateTheaterPrincess, updatePrincessLeftArm, updatePrincessRightArm, styledShoot } from "./princess.js";

export function updateTheaterEnemy(g, e, edt, nx, ny, shoot, nowSec) {
    if (e.kind === "theater_princess") {
        updateTheaterPrincess(g, e, edt, nx, ny, shoot, nowSec);
        return true;
    }
    if (e.kind === "princess_arm_left") {
        updatePrincessLeftArm(g, e, edt, nx, ny, shoot, nowSec);
        return true;
    }
    if (e.kind === "princess_arm_right") {
        updatePrincessRightArm(g, e, edt, nx, ny, shoot, nowSec);
        return true;
    }

    // Active Group Choreography Override (Waltz, Chorus Line, Mirrored Cross!)
    const ch = g.theater?.choreo;
    if (ch && e.choreoRole && !e.bossTitle) {
        const { idx, total } = e.choreoRole;
        const u = Math.max(0, Math.min(1, ch.t / ch.dur));

        if (ch.kind === "waltz") {
            // Smooth rotating waltz ring around center stage + pulsing ribbon shots on beat!
            const targetAng = (Math.PI * 2 * idx) / total + ch.t * 1.45;
            const tx = ch.cx + Math.cos(targetAng) * ch.r;
            const ty = ch.cy + Math.sin(targetAng) * (ch.r * 0.64);
            e.x += (tx - e.x) * Math.min(1, edt * 4.5);
            e.y += (ty - e.y) * Math.min(1, edt * 4.5);
            e.jumpOffset = Math.abs(Math.sin(ch.t * 3.8 + idx * 0.8)) * 9;
            e.fireTimer -= edt;
            if (e.fireTimer <= 0 && ch.t > 0.7) {
                e.fireTimer = 1.15;
                shoot(e.x, e.y, Math.cos(targetAng) * 210, Math.sin(targetAng) * 210, false, 1);
                shoot(e.x, e.y, nx * 240, ny * 240, false, 1);
            }
            return true;
        }

        if (ch.kind === "chorus_line") {
            // Snap into horizontal Broadway chorus line, hop left->right & fire wave curtain!
            const spacing = Math.min(165, 580 / Math.max(1, total));
            const tx = (idx - (total - 1) * 0.5) * spacing;
            const ty = -62;
            e.x += (tx - e.x) * Math.min(1, edt * 5.2);
            e.y += (ty - e.y) * Math.min(1, edt * 5.2);
            const hopBeat = Math.max(0, Math.sin((ch.t * 5.2 - idx * 0.55)));
            e.jumpOffset = hopBeat * 18;
            const cueAt = 0.95 + idx * 0.34;
            if (!e.choreoRole.fired && ch.t >= cueAt) {
                e.choreoRole.fired = true;
                for (const off of [-0.22, 0, 0.22]) {
                    const a = Math.PI / 2 + off;
                    shoot(e.x, e.y, Math.cos(a) * 265, Math.sin(a) * 265, off === 0, off === 0 ? 2 : 1);
                }
                g.audio?.beep?.(360 + idx * 55, 0.055, "triangle", 0.028);
            }
            return true;
        }

        if (ch.kind === "mirror") {
            // Symmetric mirror duel across x=0, then crisp X-cross dash!
            const side = idx % 2 === 0 ? -1 : 1;
            const row = Math.floor(idx / 2);
            if (u < 0.52) {
                const tx = side * (220 - row * 45);
                const ty = -105 + row * 115;
                e.x += (tx - e.x) * Math.min(1, edt * 4.8);
                e.y += (ty - e.y) * Math.min(1, edt * 4.8);
                e.chargeDx = -side;
                e.chargeDy = row === 0 ? 0.45 : -0.45;
            } else {
                if (!e.choreoRole.dashed) {
                    e.choreoRole.dashed = true;
                    shoot(e.x, e.y, nx * 270, ny * 270, true, 2);
                    g.audio?.beep?.(440, 0.06, "sawtooth", 0.026);
                }
                const len = Math.hypot(e.chargeDx, e.chargeDy) || 1;
                e.x += (e.chargeDx / len) * 290 * edt;
                e.y += (e.chargeDy / len) * 290 * edt;
            }
            return true;
        }
    }
    e.jumpOffset = Math.max(0, (e.jumpOffset || 0) - edt * 60);

    // === ACT I: EL BOSQUE DE CARTÓN ===
    if (e.kind === "theater_puppet") {
        if (e.dashTimer > 0) {
            e.dashTimer -= edt;
            e.x += e.chargeDx * 340 * edt;
            e.y += e.chargeDy * 340 * edt;
        } else if (e.telegraph > 0) {
            e.telegraph -= edt;
            if (e.telegraph <= 0) {
                e.dashTimer = 0.34;
                e.squashX = 0.78; e.squashY = 1.28;
                g.audio?.beep?.(390, 0.05, "triangle", 0.025);
            }
        } else {
            e.x += (nx * 96 - ny * 42 * e.orbitDir) * edt;
            e.y += (ny * 96 + nx * 42 * e.orbitDir) * edt;
            e.actionTimer -= edt;
            if (e.actionTimer <= 0) {
                e.telegraph = 0.46;
                e.actionTimer = 1.9 + Math.random() * 0.7;
                e.chargeDx = nx; e.chargeDy = ny;
            }
        }
        return true;
    }

    if (e.kind === "theater_bush") {
        // Cardboard hedge on wheels: hides crouching (armored), then POPS open firing acorn scatter!
        e.actionTimer -= edt;
        e.bushOpen = Boolean(e.bushTimer > 0);
        if (e.bushTimer > 0) {
            e.bushTimer -= edt;
            e.invuln = false;
            if (e.bushTimer <= 0) {
                const base = Math.atan2(ny, nx);
                for (let k = -2; k <= 2; k++) {
                    shoot(e.x, e.y, Math.cos(base + k * 0.24) * 235, Math.sin(base + k * 0.24) * 235, k === 0, k === 0 ? 2 : 1);
                }
                g.r2d?.spawnParticles?.(e.x, e.y, "#65a373", 8, 130);
                g.audio?.beep?.(260, 0.06, "triangle", 0.026);
                e.actionTimer = 2.0 + Math.random() * 0.6;
            }
        } else {
            e.x += nx * 54 * edt;
            e.y += ny * 54 * edt;
            if (e.actionTimer <= 0) {
                e.bushTimer = 0.62;
                e.squashX = 1.24; e.squashY = 0.80;
            }
        }
        return true;
    }

    if (e.kind === "theater_sprite") {
        // Origami paper fairy fluttering in graceful figure-8 ribbons!
        e.spritePhase = (e.spritePhase || Math.random() * 6) + edt * 2.1;
        const figX = Math.sin(e.spritePhase) * 105 * e.orbitDir;
        const figY = Math.sin(e.spritePhase * 2) * 48;
        e.x += (nx * 46 + figX) * edt;
        e.y += (ny * 46 + figY) * edt;
        e.jumpOffset = 10 + Math.sin(nowSec * 6 + e.spritePhase) * 5;
        e.fireTimer -= edt;
        if (e.fireTimer <= 0) {
            e.fireTimer = 1.65;
            const base = Math.atan2(ny, nx);
            shoot(e.x, e.y, Math.cos(base - 0.18) * 260, Math.sin(base - 0.18) * 260, false, 1);
            shoot(e.x, e.y, Math.cos(base + 0.18) * 260, Math.sin(base + 0.18) * 260, false, 1);
        }
        return true;
    }

    if (e.kind === "theater_lantern") {
        e.x += (nx * 44 - ny * 72 * e.orbitDir) * edt;
        e.y += (ny * 44 + nx * 72 * e.orbitDir) * edt;
        e.fireTimer -= edt;
        if (e.fireTimer <= 0) {
            e.fireTimer = 2.45;
            for (let k = 0; k < 6; k++) {
                const a = (Math.PI * 2 * k) / 6 + nowSec * 0.5;
                shoot(e.x, e.y, Math.cos(a) * 200, Math.sin(a) * 200, false, 1);
            }
            g.r2d?.spawnRing?.(e.x, e.y, "#f5d796", 46);
        }
        return true;
    }

    // === ACT II: LA CORTE DE LOS ENGAÑOS ===
    if (e.kind === "theater_guard") {
        const isCaptain = Boolean(e.bossTitle);
        e.x += nx * (isCaptain ? 66 : 58) * edt;
        e.y += ny * (isCaptain ? 66 : 58) * edt;
        if (e.heavyWindup > 0) {
            if (!e.windupTelegraphed) {
                e.windupTelegraphed = true;
                g.r2d?.spawnRing?.(e.x, e.y, isCaptain ? "#ffe09e" : "#ff8a5c", isCaptain ? 68 : 48);
                g.audio?.beep?.(isCaptain ? 240 : 280, 0.08, "triangle", 0.025);
            }
            e.heavyWindup -= edt;
            if (e.heavyWindup <= 0) {
                e.windupTelegraphed = false;
                e.fireTimer = isCaptain ? 1.5 : 1.95;
                const base = Math.atan2(ny, nx);
                const fan = isCaptain ? [-0.42, -0.21, 0, 0.21, 0.42] : [-0.26, 0, 0.26];
                for (const off of fan) {
                    shoot(e.x, e.y, Math.cos(base + off) * (isCaptain ? 265 : 245), Math.sin(base + off) * (isCaptain ? 265 : 245), off === 0, off === 0 ? 2 : 1);
                }
                g.r2d?.spawnRing?.(e.x, e.y, isCaptain ? "#ff5d78" : "#e5c158", isCaptain ? 54 : 38);
                g.audio?.beep?.(isCaptain ? 185 : 220, 0.06, "sawtooth", 0.026);
            }
        } else {
            e.fireTimer -= edt;
            if (e.fireTimer <= 0) {
                e.heavyWindup = isCaptain ? 0.44 : 0.34;
                e.windupTelegraphed = true;
                g.r2d?.spawnRing?.(e.x, e.y, isCaptain ? "#ffe09e" : "#ff8a5c", isCaptain ? 68 : 48);
                g.audio?.beep?.(isCaptain ? 240 : 280, 0.08, "triangle", 0.025);
            }
        }
        return true;
    }

    if (e.kind === "theater_jester") {
        // Spring-loaded jester: hops in high parabolic arcs & lands with a confetti ring!
        if ((e.hopT || 0) > 0) {
            e.hopT = Math.max(0, e.hopT - edt);
            const p = 1 - e.hopT / 0.58;
            e.jumpOffset = Math.sin(p * Math.PI) * 58;
            e.x += (e.hopVx || 0) * edt;
            e.y += (e.hopVy || 0) * edt;
            if (e.hopT === 0) {
                e.jumpOffset = 0;
                e.squashX = 1.34; e.squashY = 0.68;
                g.r2d?.spawnRing?.(e.x, e.y, "#f5a9c4", 66);
                g.audio?.beep?.(290, 0.07, "triangle", 0.032);
                for (let k = 0; k < 6; k++) {
                    const a = (Math.PI * 2 * k) / 6;
                    shoot(e.x, e.y, Math.cos(a) * 235, Math.sin(a) * 235, k % 2 === 0, k % 2 === 0 ? 2 : 1);
                }
            }
        } else {
            e.actionTimer -= edt;
            if (e.actionTimer <= 0) {
                e.actionTimer = 1.75 + Math.random() * 0.5;
                e.hopT = 0.58;
                const d = Math.hypot(g.ship.x - e.x, g.ship.y - e.y) || 1;
                e.hopVx = ((g.ship.x - e.x) / d) * Math.min(240, d * 1.15);
                e.hopVy = ((g.ship.y - e.y) / d) * Math.min(240, d * 1.15);
            }
        }
        return true;
    }

    if (e.kind === "theater_cello") {
        // Living ornate cello: tilts bow back, then sweeps a wide golden harmonic wave!
        e.x += (-ny * 42 * e.orbitDir + nx * 18) * edt;
        e.y += (nx * 42 * e.orbitDir + ny * 18) * edt;
        e.fireTimer -= edt;
        e.bowDraw = e.fireTimer < 0.55 ? (1 - e.fireTimer / 0.55) : 0;
        if (e.fireTimer <= 0) {
            e.fireTimer = 2.25;
            const base = Math.atan2(ny, nx);
            for (let k = -3; k <= 3; k++) {
                const a = base + k * 0.14;
                const spd = 250 - Math.abs(k) * 14;
                shoot(e.x, e.y, Math.cos(a) * spd, Math.sin(a) * spd, k === 0, k === 0 ? 2 : 1);
            }
            g.r2d?.spawnRing?.(e.x, e.y, "#e5c158", 54);
            g.audio?.beep?.(196, 0.14, "triangle", 0.032);
        }
        return true;
    }

    if (e.kind === "theater_actor") {
        if (e.dashTimer > 0) {
            e.dashTimer -= edt;
            e.x += e.chargeDx * 375 * edt;
            e.y += e.chargeDy * 375 * edt;
        } else {
            e.x += (nx * 86 + ny * 54 * e.orbitDir) * edt;
            e.y += (ny * 86 - nx * 54 * e.orbitDir) * edt;
            e.fireTimer -= edt;
            if (e.fireTimer <= 0) {
                e.fireTimer = 1.78;
                for (let k = 0; k < 4; k++) {
                    const a = (Math.PI / 2) * k + Math.PI / 4;
                    shoot(e.x, e.y, Math.cos(a) * 255, Math.sin(a) * 255, true, 2);
                }
                e.dashTimer = 0.25;
                e.chargeDx = -ny * e.orbitDir;
                e.chargeDy = nx * e.orbitDir;
            }
        }
        return true;
    }

    // === ACT III: EL ÚLTIMO ACTO ===
    if (e.kind === "theater_swan") {
        // Ballet paper swan: graceful sweeping arcs firing paired ivory petal bolts!
        e.swanPhase = (e.swanPhase || Math.random() * 6.28) + edt * 1.9;
        const orbX = Math.cos(e.swanPhase) * 145 * e.orbitDir;
        const orbY = Math.sin(e.swanPhase) * 90 - 40;
        e.x += (orbX - e.x + g.ship.x * 0.25) * Math.min(1, edt * 1.8);
        e.y += (orbY - e.y) * Math.min(1, edt * 1.8);
        e.jumpOffset = 8 + Math.sin(nowSec * 4.5 + e.swanPhase) * 4;
        e.fireTimer -= edt;
        if (e.fireTimer <= 0) {
            e.fireTimer = 1.45;
            const base = Math.atan2(ny, nx);
            for (const off of [-0.28, 0, 0.28]) {
                styledShoot(g, shoot, e.x, e.y, Math.cos(base + off) * 270, Math.sin(base + off) * 270, off === 0, off === 0 ? 2 : 1, "petal");
            }
            g.r2d?.spawnRing?.(e.x, e.y, "#e8d5d2", 38);
        }
        return true;
    }

    if (e.kind === "theater_chandelier") {
        // Fallen gilded candelabra: hovers slowly, telegraphs with golden ring, then drops wax rings + 8-way radial burst!
        e.x += (nx * 36 - ny * 46 * e.orbitDir) * edt;
        e.y += (ny * 36 + nx * 46 * e.orbitDir) * edt;
        e.jumpOffset = 14 + Math.sin(nowSec * 3.2) * 5;
        if (e.heavyWindup > 0) {
            if (!e.windupTelegraphed) {
                e.windupTelegraphed = true;
                g.r2d?.spawnRing?.(e.x, e.y, "#ffe08a", 72);
                g.audio?.beep?.(340, 0.07, "triangle", 0.024);
            }
            e.heavyWindup -= edt;
            if (e.heavyWindup <= 0) {
                e.windupTelegraphed = false;
                e.fireTimer = 2.3;
                for (let k = 0; k < 8; k++) {
                    const a = (Math.PI * 2 * k) / 8 + nowSec * 0.35;
                    shoot(e.x, e.y, Math.cos(a) * 225, Math.sin(a) * 225, k % 2 === 0, k % 2 === 0 ? 2 : 1);
                }
                if (g.theater) {
                    g.theater.hazardSpots.push({
                        x: Math.max(-THEATER_STAGE_X + 26, Math.min(THEATER_STAGE_X - 26, g.ship.x)),
                        y: Math.max(THEATER_STAGE_TOP + 28, Math.min(THEATER_STAGE_BOT - 24, g.ship.y)),
                        r: 52, age: 0, dur: 1.25, triggered: false
                    });
                }
                g.r2d?.spawnRing?.(e.x, e.y, "#ffe08a", 62);
                g.audio?.beep?.(260, 0.08, "triangle", 0.03);
            }
        } else {
            e.fireTimer -= edt;
            if (e.fireTimer <= 0) {
                e.heavyWindup = 0.45;
                e.windupTelegraphed = true;
                g.r2d?.spawnRing?.(e.x, e.y, "#ffe08a", 72);
                g.audio?.beep?.(340, 0.07, "triangle", 0.024);
            }
        }
        return true;
    }

    if (e.x < -THEATER_STAGE_X + 14) e.x = -THEATER_STAGE_X + 14;
    if (e.x > THEATER_STAGE_X - 14) e.x = THEATER_STAGE_X - 14;
    if (e.y < THEATER_STAGE_TOP + 8) e.y = THEATER_STAGE_TOP + 8;
    if (e.y > THEATER_STAGE_BOT - 8) e.y = THEATER_STAGE_BOT - 8;
    return false;
}

