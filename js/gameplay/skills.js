// 1-Slot Right-Click Combat Skills Module (js/gameplay/skills.js)
// Includes Railgun, Escudo Fase, Bengala Sonora, Pulso EMP, Cronómetro,
// AND the new Greatsword Skill: TRATADO VIRTUOSO (Hold-to-Grow Charge -> Massive Paralyzing Slash -> Delayed Detonation!)

import { SKILL_COOLDOWNS } from "../data/catalog.js";
import { HP_PER_HEART } from "../data/enemies-config.js";
import { explodeBarrel, checkSecretWallBreach } from "./interactables.js";
import { damageEnemy } from "./combat.js";

const GS_CHARGE_TIME = 2.45; // Hold Right-Click longer to reach 100% colossal blade charge

// Unified 1-Slot Skill Dispatcher (Press Right-Click / Skill Button)
export function fireEquippedSkill(g) {
    const sk = g.getEquippedSkill();
    if (!sk) return;
    if (sk === "greatsword") { beginGreatswordCharge(g); return; }
    if (sk === "shield") { fireDefensiveSkill(g); return; }
    if (sk === "flare") { fireFlareSkill(g); return; }
    if (sk === "emp") { fireEmpSkill(g); return; }
    if (sk === "chrono") { fireChronoSkill(g); return; }
    fireOffensiveSkill(g);
}

// Called when releasing Right-Click / Mobile Skill Button (unleashes Greatsword if charging!)
export function releaseEquippedSkill(g) {
    if (g.ship?.gsCharging) {
        unleashGreatswordSlash(g);
    }
}

export function beginGreatswordCharge(g) {
    if (g.ship.gsCharging) return;
    if (g.ship.offCd > 0 && !g.debug?.flags?.instantCd) {
        g.ship.offBuffer = 0.16;
        return;
    }
    g.ship.offBuffer = 0;
    g.ship.gsCharging = true;
    g.ship.gsCharge = 0.08;
    g.ship.gsMaxHold = 0;
    g.ship.gsAudioTick = 0;
    g.audio.beep(260, 0.09, "triangle", 0.036);
    g.r2d.spawnRing(g.ship.x, g.ship.y, "#dcd6c2", 42);
}

export function unleashGreatswordSlash(g) {
    if (!g.ship?.gsCharging) return;
    const ch = Math.max(0.2, Math.min(1, g.ship.gsCharge || 0.2));
    const full = ch >= 0.88;

    g.ship.gsCharging = false;
    g.ship.gsCharge = 0;
    g.ship.gsMaxHold = 0;
    g.ship.offCd = g.debug?.flags?.instantCd ? 0 : ((SKILL_COOLDOWNS.greatsword || 11.0) * (g.run?.offCdMult || 1));

    const baseAng = g.ship.angle - Math.PI / 2;
    const nx = Math.cos(baseAng), ny = Math.sin(baseAng);
    const range = Math.round(135 + ch * 125);        // 160px..260px colossal cleave!
    const arc = Math.PI * (0.85 + ch * 0.35);        // Up to 216° massive sweeping arc!
    const swingDir = (g.ship.gsSwingDir || 1);
    g.ship.gsSwingDir = -swingDir;
    g.ship.gsSwingAnim = 0.32;
    g.ship.gsSwingScale = 0.72 + ch * 0.75;

    // Dramatic impact juice + colossal blade sweep
    g.ship.scaleX = 1.34;
    g.ship.scaleY = 0.70;
    g.ship.dashVx = (g.ship.dashVx || 0) + nx * (160 + ch * 140);
    g.ship.dashVy = (g.ship.dashVy || 0) + ny * (160 + ch * 140);
    g.r2d.addCameraPunch(nx, ny, 7 + ch * 7);
    g.r2d.addShake(full ? 12 : 6.5);
    g.r2d.addChroma(full ? 8 : 4);
    g.r2d.addFlash(full ? 0.30 : 0.14, full ? "244, 243, 236" : "220, 214, 194");
    g.hitStop = full ? 0.085 : 0.04;

    // Giant multi-layered Virtuous Treaty slash arc!
    g.r2d.spawnSlashArc(g.ship.x, g.ship.y, baseAng, range, arc, swingDir, full ? "#ffffff" : "#dcd6c2", true);
    if (full) {
        g.r2d.spawnSlashArc(g.ship.x, g.ship.y, baseAng, Math.round(range * 0.78), arc * 0.92, -swingDir, "#e5c158", true);
        g.r2d.spawnRing(g.ship.x, g.ship.y, "#ffffff", range * 0.92);
    }

    g.audio.playSfx(full ? "thunder" : "railgun");
    g.audio.beep(full ? 980 : 620, 0.11, "triangle", 0.046);

    // 1. Shatter ALL enemy projectiles caught in the colossal cleave!
    let parried = 0;
    for (let i = g.bullets.length - 1; i >= 0; i--) {
        const b = g.bullets[i];
        if (!b || b.friendly) continue;
        const bx = b.x - g.ship.x, by = b.y - g.ship.y;
        const d = Math.hypot(bx, by);
        if (d > range + b.radius + 20) continue;
        let diff = Math.abs(Math.atan2(by, bx) - baseAng) % (Math.PI * 2);
        if (diff > Math.PI) diff = Math.PI * 2 - diff;
        if (diff <= arc * 0.56 || d < 46) {
            g.r2d.spawnParticles(b.x, b.y, "#ffffff", 7, 190);
            g.bullets.splice(i, 1);
            parried++;
        }
    }
    if (parried > 0) g.audio.playSfx("parry");

    // 2. Carve walls & explode barrels along the massive blade sweep!
    for (let k = -2; k <= 2; k++) {
        const a = baseAng + k * (arc * 0.2);
        const wx = g.ship.x + Math.cos(a) * (range * 0.72);
        const wy = g.ship.y + Math.sin(a) * (range * 0.72);
        g.voxelMap.damageRadius(wx, wy, Math.round(20 + ch * 16), 2, 16);
        g.handleBrokenLamps(g.voxelMap.checkBrokenLamps(wx, wy, 28));
    }
    checkSecretWallBreach(g);

    for (const p of [...g.roomProps]) {
        if (p.kind !== "barrel" || p.exploded) continue;
        const px = p.x - g.ship.x, py = p.y - g.ship.y;
        const d = Math.hypot(px, py);
        if (d > range + p.radius) continue;
        let diff = Math.abs(Math.atan2(py, px) - baseAng) % (Math.PI * 2);
        if (diff > Math.PI) diff = Math.PI * 2 - diff;
        if (diff <= arc * 0.55) explodeBarrel(g, p);
    }

    // 3. PARALYZE ALL STRUCK ENEMIES & PLANT DELAYED-DETONATION SLASH MARKS!
    // (At max charge: full anime-style freeze + suspended glowing X-cuts that detonate 0.52s later for massive damage!)
    if (!g.delayedSlashes) g.delayedSlashes = [];
    const totalDmg = Math.round((4.5 + ch * 8.5) * HP_PER_HEART * (g.run?.damageMult || 1)); // Up to 260 base dmg!
    const stunDur = full ? 0.85 : (0.32 + ch * 0.35);
    const delaySec = full ? 0.52 : 0.30;

    let hitCount = 0;
    for (const e of g.enemies) {
        if (!e || e.isAlly || e.hp <= 0 || (e.jumpOffset || 0) > 26) continue;
        const ex = e.x - g.ship.x, ey = e.y - g.ship.y;
        const d = Math.hypot(ex, ey);
        if (d > range + e.radius + 10) continue;
        let diff = Math.abs(Math.atan2(ey, ex) - baseAng) % (Math.PI * 2);
        if (diff > Math.PI) diff = Math.PI * 2 - diff;
        if (diff <= arc * 0.56 || d < e.radius + 42) {
            hitCount++;
            // Paralyze immediately (bosses suffer shorter paralysis so combat stays fair!)
            const effStun = e.bossTitle ? stunDur * 0.6 : stunDur;
            e.stunTimer = Math.max(e.stunTimer || 0, effStun);
            e.hitFlash = 0.14;
            e.squashX = 0.76; e.squashY = 1.32;
            g.r2d.spawnParticles(e.x, e.y, "#ffffff", 10, 180);

            // Suspended slash cut mark — detonates after delaySec!
            const len = d || 1;
            g.delayedSlashes.push({
                enemy: e,
                x: e.x, y: e.y,
                dirX: ex / len, dirY: ey / len,
                dmg: totalDmg,
                isFull: full,
                angle: baseAng + (Math.random() - 0.5) * 0.5,
                timer: delaySec,
                maxTimer: delaySec
            });
        }
    }
    if (hitCount > 0 && full) {
        g.slowMoTimer = Math.max(g.slowMoTimer || 0, 0.22);
    }
}

export function updateGreatswordSkill(g, dt, rawDt) {
    if (g.ship.gsSwingAnim > 0) {
        g.ship.gsSwingAnim = Math.max(0, g.ship.gsSwingAnim - rawDt);
    }

    // Active charging: grow the Virtuous Treaty blade & absorb luminous particles!
    if (g.ship.gsCharging) {
        const prev = g.ship.gsCharge || 0;
        const chargeSpeed = 1 / Math.max(0.45, GS_CHARGE_TIME * (g.run?.offCdMult || 1));
        g.ship.gsCharge = Math.min(1, prev + dt * chargeSpeed);

        // Rising harmonic tone + converging energy motes
        g.ship.gsAudioTick = (g.ship.gsAudioTick || 0) - rawDt;
        if (g.ship.gsAudioTick <= 0) {
            g.ship.gsAudioTick = g.ship.gsCharge >= 0.99 ? 0.16 : 0.11;
            g.audio.beep(260 + g.ship.gsCharge * 620, 0.045, "triangle", 0.026);
            const a = Math.random() * Math.PI * 2;
            const r = 46 + g.ship.gsCharge * 34;
            g.r2d.spawnParticles(
                g.ship.x + Math.cos(a) * r,
                g.ship.y + Math.sin(a) * r,
                g.ship.gsCharge >= 0.88 ? "#ffe596" : "#f4f2ea",
                2, 90
            );
        }

        if (prev < 1 && g.ship.gsCharge >= 1) {
            g.r2d.spawnRing(g.ship.x, g.ship.y, "#ffe596", 92);
            g.r2d.addShake(4);
            g.audio.playSfx("crystal");
        }

        // Auto-unleash cleanly if player holds max charge for > 0.95s OR stopped holding right-click!
        if (g.ship.gsCharge >= 1) {
            g.ship.gsMaxHold = (g.ship.gsMaxHold || 0) + rawDt;
            if (g.ship.gsMaxHold >= 0.95) {
                unleashGreatswordSlash(g);
            }
        } else if (!g.isHoldingSkill) {
            unleashGreatswordSlash(g);
        }
    }

    // Tick Delayed-Detonation Slash Marks -> DETONATE ALL TOGETHER WITH MASSIVE DAMAGE!
    if (g.delayedSlashes?.length) {
        let detonatedAny = false;
        for (let i = g.delayedSlashes.length - 1; i >= 0; i--) {
            const ds = g.delayedSlashes[i];
            if (ds.enemy && ds.enemy.hp > 0) {
                ds.x = ds.enemy.x;
                ds.y = ds.enemy.y - (ds.enemy.jumpOffset || 0);
            }
            ds.timer -= dt;
            if (ds.timer <= 0) {
                detonatedAny = true;
                g.r2d.spawnRing(ds.x, ds.y, ds.isFull ? "#ffe596" : "#ffffff", ds.isFull ? 112 : 74);
                g.r2d.spawnParticles(ds.x, ds.y, "#ffffff", ds.isFull ? 20 : 10, 250);
                g.r2d.spawnParticles(ds.x, ds.y, "#e5c158", ds.isFull ? 14 : 6, 210);
                if (ds.enemy && ds.enemy.hp > 0) {
                    damageEnemy(g, ds.enemy, ds.dmg, true, ds.dirX, ds.dirY);
                }
                g.delayedSlashes.splice(i, 1);
            }
        }
        if (detonatedAny) {
            g.hitStop = Math.max(g.hitStop || 0, 0.065);
            g.r2d.addShake(11);
            g.r2d.addChroma(7);
            g.r2d.addFlash(0.24, "255, 245, 215");
            g.audio.playSfx("explode");
            g.audio.playSfx("crit");
        }
    }
}

export function fireOffensiveSkill(g) {
    if (!g.getEquippedSkill()) return;
    if (g.ship.offCd > 0 && !g.debug?.flags?.instantCd) { g.ship.offBuffer = 0.14; return; }
    g.ship.offBuffer = 0;
    g.ship.offCd = g.debug?.flags?.instantCd ? 0 : ((SKILL_COOLDOWNS.railgun || 9) * g.run.offCdMult);

    const dx = Math.sin(g.ship.angle), dy = -Math.cos(g.ship.angle);
    const len = 1450;
    const ex = g.ship.x + dx * len, ey = g.ship.y + dy * len;
    g.ship.scaleX = 1.28; g.ship.scaleY = 0.74;
    g.r2d.spawnBeam(g.ship.x, g.ship.y, ex, ey, "#dcd6c2");
    g.r2d.addCameraPunch(-dx, -dy, 9.5);
    g.r2d.addShake(8.5); g.r2d.addChroma(5.5);
    g.r2d.addFlash(0.18, "244, 243, 236");
    g.hitStop = 0.055;

    const carveRes = g.voxelMap.carveBeamLine(g.ship.x, g.ship.y, ex, ey, 19);
    checkSecretWallBreach(g);
    if (carveRes.destroyed > 0) {
        for (let k = 0; k < Math.min(20, carveRes.destroyed); k++) {
            const t = 40 + Math.random() * 420;
            g.r2d.spawnParticles(g.ship.x + dx * t, g.ship.y + dy * t, k % 2 ? "#ff9b42" : "#3a2a24", 2, 145);
        }
    }
    g.handleBrokenLamps(carveRes.brokenLamps);
    for (let k = 0; k < 5; k++) g.r2d.spawnShipPixelShard(g.ship.x - dx * 12, g.ship.y - dy * 12, -dx * 110, -dy * 110, true);
    g.audio.playSfx("railgun");

    const dmg = Math.round(7.5 * HP_PER_HEART * g.run.damageMult * g.run.railDmgMult);
    g.enemies.forEach((e) => {
        if (!e || e.isAlly || (e.jumpOffset || 0) > 24) return;
        const rx = e.x - g.ship.x, ry = e.y - g.ship.y;
        const proj = rx * dx + ry * dy;
        if (proj > -10 && proj < len && Math.abs(rx * (-dy) + ry * dx) < e.radius + 20) {
            damageEnemy(g, e, dmg, true, dx, dy);
        }
    });
    for (const p of [...g.roomProps]) {
        const rx = p.x - g.ship.x, ry = p.y - g.ship.y;
        const proj = rx * dx + ry * dy;
        if (proj <= -10 || proj >= len) continue;
        if (p.kind === "barrel" && !p.exploded && Math.abs(rx * (-dy) + ry * dx) < p.radius + 22) explodeBarrel(g, p);
    }
}

export function fireDefensiveSkill(g) {
    if (g.ship.offCd > 0 && !g.debug?.flags?.instantCd) { g.ship.offBuffer = 0.14; return; }
    g.ship.offBuffer = 0;
    g.ship.offCd = g.debug?.flags?.instantCd ? 0 : ((SKILL_COOLDOWNS.shield || 5.5) * g.run.defCdMult);
    g.ship.shieldTimer = 0.95 + g.run.shieldDurBonus;
    g.ship.iFrames = Math.max(g.ship.iFrames, g.ship.shieldTimer);

    const mv = g.getMoveVector();
    g.ship.dashVx = mv.x * 540; g.ship.dashVy = mv.y * 540;
    g.ship.scaleX = 0.78; g.ship.scaleY = 1.26;
    g.r2d.addCameraPunch(mv.x, mv.y, 5.5);
    g.r2d.spawnRing(g.ship.x, g.ship.y, "#dcd6c2", 74);
    for (let k = 0; k < 6; k++) g.r2d.spawnShipPixelShard(g.ship.x, g.ship.y, -mv.x * 90, -mv.y * 90, true);
    g.audio.playSfx("shield");
}

function fireFlareSkill(g) {
    if (g.ship.offCd > 0 && !g.debug?.flags?.instantCd) { g.ship.offBuffer = 0.14; return; }
    g.ship.offBuffer = 0;
    g.ship.offCd = g.debug?.flags?.instantCd ? 0 : ((SKILL_COOLDOWNS.flare || 8.5) * g.run.offCdMult);

    const dx = Math.sin(g.ship.angle), dy = -Math.cos(g.ship.angle);
    const spot = g.voxelMap.findNearestClearSpot(g.ship.x + dx * 155, g.ship.y + dy * 155, 22);
    if (!g.activeFlares) g.activeFlares = [];
    const dur = 7.5 + (g.run.shieldDurBonus || 0) * 2;
    g.activeFlares.push({ x: spot.x, y: spot.y, life: dur, maxLife: dur, radius: 245, pulseT: 0 });
    g.r2d.spawnBeam(g.ship.x, g.ship.y, spot.x, spot.y, "#ffe29a");
    g.r2d.spawnRing(spot.x, spot.y, "#ffe29a", 125);
    g.r2d.spawnParticles(spot.x, spot.y, "#ffe29a", 16, 175);
    g.audio.playSfx("crystal");
}

function fireEmpSkill(g) {
    if (g.ship.offCd > 0 && !g.debug?.flags?.instantCd) { g.ship.offBuffer = 0.14; return; }
    g.ship.offBuffer = 0;
    g.ship.offCd = g.debug?.flags?.instantCd ? 0 : ((SKILL_COOLDOWNS.emp || 10.0) * g.run.offCdMult);

    const empR = 320;
    g.r2d.addShake(9);
    g.r2d.addChroma(7);
    g.r2d.addFlash(0.24, "156, 230, 242");
    g.r2d.spawnRing(g.ship.x, g.ship.y, "#9ce6f2", empR);
    g.audio.playSfx("tvglitch");

    const broken = [];
    for (const l of g.voxelMap.lamps) {
        if (!l.broken && Math.hypot(l.x - g.ship.x, l.y - g.ship.y) <= 275) {
            l.broken = true;
            broken.push(l);
        }
    }
    if (broken.length) g.handleBrokenLamps(broken);
    for (let i = g.bullets.length - 1; i >= 0; i--) {
        const b = g.bullets[i];
        if (b && !b.friendly && Math.hypot(b.x - g.ship.x, b.y - g.ship.y) <= empR) {
            g.r2d.spawnParticles(b.x, b.y, "#9ce6f2", 5, 120);
            g.bullets.splice(i, 1);
        }
    }
    for (const e of g.enemies) {
        if (!e || e.isAlly) continue;
        if (Math.hypot(e.x - g.ship.x, e.y - g.ship.y) <= empR) {
            e.stunTimer = e.bossTitle ? 1.15 : 2.1;
            damageEnemy(g, e, Math.round(2.2 * HP_PER_HEART * g.run.damageMult), false, 0, -1);
        }
    }
}

function fireChronoSkill(g) {
    if (g.ship.offCd > 0 && !g.debug?.flags?.instantCd) { g.ship.offBuffer = 0.14; return; }
    g.ship.offBuffer = 0;
    g.ship.offCd = g.debug?.flags?.instantCd ? 0 : ((SKILL_COOLDOWNS.chrono || 12.0) * g.run.offCdMult);

    g.chronoTimer = 3.6 + (g.run.shieldDurBonus || 0) * 1.5;
    g.r2d.addChroma(6);
    g.r2d.addFlash(0.2, "180, 235, 255");
    g.r2d.spawnRing(g.ship.x, g.ship.y, "#9ce6f2", 180);
    g.audio.playSfx("seal");
}
