// 1-Slot Right-Click Combat Skills Module (js/gameplay/skills.js)
// Includes Railgun, Escudo Fase, Bengala Sonora, Pulso EMP, Cronómetro,
// AND the new Greatsword Skill: TRATADO VIRTUOSO (Hold-to-Grow Charge -> Massive Paralyzing Slash -> Delayed Detonation!)

import { SKILL_COOLDOWNS } from "../data/catalog.js";
import { getSkillProcCoeff } from "../data/status-effects.js";
import { getSkillConstellationBonuses } from "../data/skill-constellations.js";
import { notifyDashProc } from "./combat/run-procs.js";

function skillProc(g, skId, variant = null) {
    const base = getSkillProcCoeff(skId, variant);
    const bonus = getSkillConstellationBonuses(g?.run, skId).procBonus || 0;
    return Math.min(3.0, base + bonus);
}
import { triggerHaptic } from "../core/touch-comfort.js";
import { HP_PER_HEART } from "../data/enemies-config.js";
import { explodeBarrel, checkSecretWallBreach } from "./interactables.js";
import { damageEnemy } from "./combat.js";

const GS_CHARGE_TIME = 2.45; // Hold Right-Click longer to reach 100% colossal blade charge

function isValidSkillTarget(e) {
    return Boolean(e && !e.isAlly && !e.museumDisplay && !e.broken && !e.dying && !e.invuln && e.hp > 0);
}

export function getCurrentRoomKey(g) {
    if (g?.arenaMode === "theater") return `th:${g.theater?.act || 1}:${g.theater?.waveIndex ?? 0}`;
    if (g?.arenaMode === "reality") return `real:${g.reality?.part || 1}:${g.reality?.activePillarId || "roam"}`;
    if (g?.arenaMode === "bestiary" || g?.inRefugioMuseum) return "bestiary";
    if (g?.arenaMode === "deux" || g?.roomState?.isBossRoom) return `boss:${g?.arenaMode || "combat"}`;
    return `dng:${g?.dungeon?.zone ?? g?.roomState?.floor ?? 1}:${g?.dungeon?.level ?? g?.roomState?.room ?? 1}:${g?.dungeon?.activeRoomId ?? "start"}`;
}

// Unified 1-Slot Skill Dispatcher (Press Right-Click / Skill Button)
export function fireEquippedSkill(g) {
    const sk = g.getEquippedSkill();
    if (!sk) return;
    if (sk === "dash") { fireDashSkill(g); return; }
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
    g.audio.playSfx("greatsword_charge", { charge: 0.08 });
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

    g.audio.playSfx("greatsword_release", { full });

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
        g.voxelMap?.damageRadius?.(wx, wy, Math.round(20 + ch * 16), 2, 16);
        g.handleBrokenLamps?.(g.voxelMap?.checkBrokenLamps?.(wx, wy, 28) || []);
    }
    if (typeof g.voxelMap?.checkSecretAlcoveOpened === "function") checkSecretWallBreach(g);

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
    const sMod = g.run?.skillMod || null;
    const gsDmgMult = sMod === "gs_quick" ? 1.25 : 1;
    const totalDmg = Math.round((4.5 + ch * 8.5) * HP_PER_HEART * (g.run?.damageMult || 1) * gsDmgMult); // Up to 260 base dmg!
    const stunDur = full ? 0.85 : (0.32 + ch * 0.35);
    const delaySec = full ? 0.52 : 0.30;

    if (sMod === "gs_shockwave") {
        const wSpd = 620 * (g.run?.projSpeedMult || 1);
        g.bullets.push({
            friendly: true,
            isSlashWave: true,
            weaponId: "greatsword",
            x: g.ship.x + nx * 30,
            y: g.ship.y + ny * 30,
            vx: nx * wSpd,
            vy: ny * wSpd,
            speed: wSpd,
            homingRate: 0,
            dmg: Math.round(totalDmg * 0.45),
            radius: 18 + Math.round(ch * 8),
            wallCarveR: 20,
            pierceLeft: 8,
            procCoeff: getSkillProcCoeff("greatsword"),
            hitIds: new Set(),
            life: 0.95
        });
    }

    let hitCount = 0;
    for (const e of g.enemies) {
        if (!isValidSkillTarget(e) || (e.jumpOffset || 0) > 26) continue;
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
        const quickMult = g.run?.skillMod === "gs_quick" ? 0.68 : 1;
        const chargeSpeed = 1 / Math.max(0.35, GS_CHARGE_TIME * (g.run?.offCdMult || 1) * quickMult);
        g.ship.gsCharge = Math.min(1, prev + dt * chargeSpeed);

        // Rising harmonic tone + converging energy motes
        g.ship.gsAudioTick = (g.ship.gsAudioTick || 0) - rawDt;
        if (g.ship.gsAudioTick <= 0) {
            g.ship.gsAudioTick = g.ship.gsCharge >= 0.99 ? 0.16 : 0.11;
            g.audio.playSfx("greatsword_charge", { charge: g.ship.gsCharge });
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
                    damageEnemy(g, ds.enemy, ds.dmg, true, ds.dirX, ds.dirY, { isSkillHit: true, procCoeff: skillProc(g, "greatsword", ds.isFull ? "greatsword_full" : null) });
                }
                g.delayedSlashes.splice(i, 1);
            }
        }
        if (detonatedAny) {
            g.hitStop = Math.max(g.hitStop || 0, 0.065);
            g.r2d.addShake(11);
            g.r2d.addChroma(7);
            g.r2d.addFlash(0.24, "255, 245, 215");
            g.audio.playSfx("greatsword_detonate");
        }
    }
}

export function fireDashSkill(g) {
    if (g.ship.offCd > 0 && !g.debug?.flags?.instantCd) {
        g.ship.offBuffer = 0.14;
        return;
    }
    g.ship.offBuffer = 0;
    const sMod = g.run?.skillMod || null;
    const isCryo = sMod === "dash_afterimage";
    const isPhase = sMod === "dash_phase";
    const cdBase = SKILL_COOLDOWNS.dash || 1.65;
    g.ship.offCd = g.debug?.flags?.instantCd ? 0 : (cdBase * (g.run?.defCdMult || g.run?.offCdMult || 1));

    const mv = g.getMoveVector();
    const mLen = Math.hypot(mv.x, mv.y);
    const dirOverride = g._skillAimDir && Math.hypot(g._skillAimDir.x, g._skillAimDir.y) > 0.1
        ? g._skillAimDir
        : null;
    const dx = dirOverride ? dirOverride.x : (mLen > 0.08 ? mv.x / mLen : Math.sin(g.ship.angle));
    const dy = dirOverride ? dirOverride.y : (mLen > 0.08 ? mv.y / mLen : -Math.cos(g.ship.angle));
    const startX = g.ship.x, startY = g.ship.y;

    const speed = isPhase ? 840 : 710;
    g.ship.dashVx = dx * speed;
    g.ship.dashVy = dy * speed;
    const iDur = (isPhase ? 0.44 : 0.24) + (g.run?.shieldDurBonus || 0) * 0.25;
    g.ship.iFrames = Math.max(g.ship.iFrames || 0, iDur);
    if (isPhase) g.ship.dashPhaseTimer = 0.26;
    g.ship.scaleX = 1.32;
    g.ship.scaleY = 0.72;
    g.r2d?.addCameraPunch?.(dx, dy, 4.2);
    g.r2d?.spawnRing?.(startX, startY, isCryo ? "#9ce6f2" : "#6ee7ff", isCryo ? 96 : 52);
    g.r2d?.spawnParticles?.(startX, startY, isCryo ? "#d8f8ff" : "#9ce6f2", isCryo ? 14 : 9, 185);
    for (let k = 0; k < 4; k++) {
        g.r2d?.spawnShipPixelShard?.(startX, startY, -dx * 120, -dy * 120, true);
    }
    g.audio?.beep?.(isPhase ? 460 : 340, 0.075, "triangle", 0.032);
    triggerHaptic("dash", g.save?.settings);
    notifyDashProc(g);

    if (isCryo) {
        const cryoR = 112;
        const dmg = Math.round(1.65 * HP_PER_HEART * (g.run?.damageMult || 1));
        for (const e of (g.enemies || [])) {
            if (!isValidSkillTarget(e)) continue;
            const ex = e.x - startX, ey = e.y - startY;
            const d = Math.hypot(ex, ey);
            if (d <= cryoR + (e.radius || 16)) {
                const len = d || 1;
                damageEnemy(g, e, dmg, false, ex / len, ey / len, { isSkillHit: true, procCoeff: skillProc(g, "dash") });
            }
        }
    }
}

export function fireOffensiveSkill(g) {
    if (!g.getEquippedSkill()) return;
    if (g.ship.offCd > 0 && !g.debug?.flags?.instantCd) { g.ship.offBuffer = 0.14; return; }
    g.ship.offBuffer = 0;
    g.ship.offCd = g.debug?.flags?.instantCd ? 0 : ((SKILL_COOLDOWNS.railgun || 9) * (g.run?.offCdMult || 1));

    const sMod = g.run?.skillMod || null;
    const isWide = sMod === "rail_wide";
    const isEcho = sMod === "rail_echo";
    const dx = Math.sin(g.ship.angle), dy = -Math.cos(g.ship.angle);
    const px = -dy, py = dx;
    const len = 1450;
    const hitHalfW = isWide ? 32 : 20;
    const offsets = isEcho ? [-16, 16] : [0];

    g.ship.scaleX = 1.28; g.ship.scaleY = 0.74;
    g.r2d.addCameraPunch(-dx, -dy, 9.5);
    g.r2d.addShake(8.5); g.r2d.addChroma(5.5);
    g.r2d.addFlash(0.18, "244, 243, 236");
    g.hitStop = 0.055;

    for (const off of offsets) {
        const sx = g.ship.x + px * off;
        const sy = g.ship.y + py * off;
        const ex = sx + dx * len;
        const ey = sy + dy * len;
        g.r2d.spawnBeam(sx, sy, ex, ey, isWide ? "#9ce6f2" : "#dcd6c2");
        const carveRes = g.voxelMap?.carveBeamLine?.(sx, sy, ex, ey, isWide ? 24 : 19) || { destroyed: 0, brokenLamps: [] };
        if (carveRes.destroyed > 0) {
            for (let k = 0; k < Math.min(20, carveRes.destroyed); k++) {
                const t = 40 + Math.random() * 420;
                g.r2d.spawnParticles(sx + dx * t, sy + dy * t, k % 2 ? "#ff9b42" : "#3a2a24", 2, 145);
            }
        }
        g.handleBrokenLamps?.(carveRes.brokenLamps || []);
    }
    if (typeof g.voxelMap?.checkSecretAlcoveOpened === "function") checkSecretWallBreach(g);
    for (let k = 0; k < 5; k++) g.r2d.spawnShipPixelShard(g.ship.x - dx * 12, g.ship.y - dy * 12, -dx * 110, -dy * 110, true);
    g.audio.playSfx("railgun");

    const dmg = Math.round(7.5 * HP_PER_HEART * (g.run?.damageMult || 1) * (g.run?.railDmgMult || 1) * (isWide ? 1.35 : 1));
    const hitEnemies = new Set();
    for (const off of offsets) {
        const sx = g.ship.x + px * off;
        const sy = g.ship.y + py * off;
        g.enemies.forEach((e) => {
            if (!isValidSkillTarget(e) || hitEnemies.has(e) || (e.jumpOffset || 0) > 24) return;
            const rx = e.x - sx, ry = e.y - sy;
            const proj = rx * dx + ry * dy;
            if (proj > -10 && proj < len && Math.abs(rx * (-dy) + ry * dx) < e.radius + hitHalfW) {
                hitEnemies.add(e);
                damageEnemy(g, e, dmg, true, dx, dy, { isSkillHit: true, procCoeff: skillProc(g, "railgun") });
            }
        });
    }
    for (const p of [...g.roomProps]) {
        const rx = p.x - g.ship.x, ry = p.y - g.ship.y;
        const proj = rx * dx + ry * dy;
        if (proj <= -10 || proj >= len) continue;
        if (p.kind === "barrel" && !p.exploded && Math.abs(rx * (-dy) + ry * dx) < p.radius + hitHalfW + 2) explodeBarrel(g, p);
    }
}

export function fireDefensiveSkill(g) {
    if (g.ship.offCd > 0 && !g.debug?.flags?.instantCd) { g.ship.offBuffer = 0.14; return; }
    g.ship.offBuffer = 0;
    g.ship.offCd = g.debug?.flags?.instantCd ? 0 : ((SKILL_COOLDOWNS.shield || 5.5) * (g.run?.defCdMult || 1));
    const sMod = g.run?.skillMod || null;
    const isNova = sMod === "shield_nova";
    const isReflect = sMod === "shield_reflect";

    g.ship.shieldTimer = 0.95 + (g.run?.shieldDurBonus || 0) + (isReflect ? 0.45 : 0);
    g.ship.iFrames = Math.max(g.ship.iFrames, g.ship.shieldTimer);
    if (isReflect && g.run) {
        g.run.shieldReflectBuff = 2.2;
    }

    const mv = g.getMoveVector();
    g.ship.dashVx = mv.x * 540; g.ship.dashVy = mv.y * 540;
    g.ship.scaleX = 0.78; g.ship.scaleY = 1.26;
    g.r2d.addCameraPunch(mv.x, mv.y, 5.5);
    g.r2d.spawnRing(g.ship.x, g.ship.y, isNova ? "#9ce6f2" : "#dcd6c2", isNova ? 185 : 74);
    for (let k = 0; k < 6; k++) g.r2d.spawnShipPixelShard(g.ship.x, g.ship.y, -mv.x * 90, -mv.y * 90, true);
    g.audio.playSfx("shield");

    if (isNova) {
        const novaR = 195;
        const novaDmg = Math.round(2.2 * HP_PER_HEART * (g.run?.damageMult || 1) * (g.run?.railDmgMult || 1));
        g.r2d.spawnParticles(g.ship.x, g.ship.y, "#9ce6f2", 18, 220);
        g.r2d.addShake(5);
        for (const e of g.enemies) {
            if (!isValidSkillTarget(e) || (e.jumpOffset || 0) > 24) continue;
            const dx = e.x - g.ship.x, dy = e.y - g.ship.y;
            const d = Math.hypot(dx, dy);
            if (d <= novaR + (e.radius || 16)) {
                const len = d || 1;
                const nx = dx / len, ny = dy / len;
                damageEnemy(g, e, novaDmg, false, nx, ny, { isSkillHit: true, procCoeff: skillProc(g, "shield") });
                e.kbX = (e.kbX || 0) + nx * 280;
                e.kbY = (e.kbY || 0) + ny * 280;
            }
        }
    }
}

function fireFlareSkill(g) {
    if (g.ship.offCd > 0 && !g.debug?.flags?.instantCd) { g.ship.offBuffer = 0.14; return; }
    g.ship.offBuffer = 0;
    g.ship.offCd = g.debug?.flags?.instantCd ? 0 : ((SKILL_COOLDOWNS.flare || 8.5) * (g.run?.offCdMult || 1));

    const sMod = g.run?.skillMod || null;
    const isSolar = sMod === "flare_solar";
    const isDouble = sMod === "flare_double";
    const baseAng = g.ship.angle - Math.PI / 2;
    const angles = isDouble ? [baseAng - (22 * Math.PI) / 180, baseAng + (22 * Math.PI) / 180] : [baseAng];
    if (!g.activeFlares) g.activeFlares = [];
    const dur = 7.5 + (g.run?.shieldDurBonus || 0) * 2;
    const rad = isSolar ? Math.round(245 * 1.4) : 245;

    for (const a of angles) {
        const dx = Math.cos(a), dy = Math.sin(a);
        const spot = g.voxelMap.findNearestClearSpot(g.ship.x + dx * 155, g.ship.y + dy * 155, 22);
        g.activeFlares.push({ x: spot.x, y: spot.y, life: dur, maxLife: dur, radius: rad, pulseT: 0, isSolar });
        g.r2d.spawnBeam(g.ship.x, g.ship.y, spot.x, spot.y, "#ffe29a");
        g.r2d.spawnRing(spot.x, spot.y, "#ffe29a", isSolar ? 165 : 125);
        g.r2d.spawnParticles(spot.x, spot.y, "#ffe29a", 16, 175);
    }
    g.audio.playSfx("flare");
}

function fireEmpSkill(g) {
    if (g.ship.offCd > 0 && !g.debug?.flags?.instantCd) { g.ship.offBuffer = 0.14; return; }
    g.ship.offBuffer = 0;
    g.ship.offCd = g.debug?.flags?.instantCd ? 0 : ((SKILL_COOLDOWNS.emp || 10.0) * (g.run?.offCdMult || 1));

    const sMod = g.run?.skillMod || null;
    const isOvercharge = sMod === "emp_overcharge";
    const isMend = sMod === "emp_mend";
    const empR = isOvercharge ? Math.round(320 * 1.3) : 320;
    const dmgMult = isOvercharge ? 1.5 : 1.0;

    g.r2d.addShake(9);
    g.r2d.addChroma(7);
    g.r2d.addFlash(0.24, "156, 230, 242");
    g.r2d.spawnRing(g.ship.x, g.ship.y, "#9ce6f2", empR);
    g.audio.playSfx("emp");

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

    let hitCount = 0;
    const empDmg = Math.round(2.2 * HP_PER_HEART * (g.run?.damageMult || 1) * (g.run?.railDmgMult || 1) * dmgMult);
    for (const e of g.enemies) {
        if (!isValidSkillTarget(e)) continue;
        if (Math.hypot(e.x - g.ship.x, e.y - g.ship.y) <= empR) {
            hitCount++;
            e.stunTimer = e.bossTitle ? 1.15 : 2.1;
            damageEnemy(g, e, empDmg, false, 0, -1, { isSkillHit: true, procCoeff: skillProc(g, "emp") });
        }
    }

    if (isOvercharge && hitCount >= 3) {
        g.ship.offCd = Math.max(0, g.ship.offCd - 1.5);
        g.r2d.spawnFloatText(g.ship.x, g.ship.y - 26, "-1.5s RECARGA", "#9ce6f2", true);
    }
    if (isMend && hitCount > 0 && g.run) {
        const roomKey = getCurrentRoomKey(g);
        if (g.run.empMendUsedRoom !== roomKey) {
            g.run.empMendUsedRoom = roomKey;
            g.run.hp = Math.min(g.run.maxHp, g.run.hp + 10);
            g.r2d.spawnFloatText(g.ship.x, g.ship.y - 26, "+10 ♥", "#98dbab", true);
            g.r2d.spawnRing(g.ship.x, g.ship.y, "#98dbab", 64);
            g.syncHUD?.(false);
        }
    }
}

function fireChronoSkill(g) {
    if (g.ship.offCd > 0 && !g.debug?.flags?.instantCd) { g.ship.offBuffer = 0.14; return; }
    g.ship.offBuffer = 0;
    g.ship.offCd = g.debug?.flags?.instantCd ? 0 : ((SKILL_COOLDOWNS.chrono || 12.0) * (g.run?.offCdMult || 1));

    const isWarp = g.run?.skillMod === "chrono_warp";
    g.chronoTimer = 3.6 + (g.run?.shieldDurBonus || 0) * 1.5 + (isWarp ? 1.4 : 0);
    g.r2d.addChroma(6);
    g.r2d.addFlash(0.2, "180, 235, 255");
    g.r2d.spawnRing(g.ship.x, g.ship.y, "#9ce6f2", 180);
    g.audio.playSfx("chrono");
}

export function triggerChronoShatter(g) {
    const shatterR = 260;
    const dmg = Math.round(3.2 * HP_PER_HEART * (g.run?.damageMult || 1) * (g.run?.railDmgMult || 1));
    g.r2d.addShake(7.5);
    g.r2d.addChroma(5);
    g.r2d.spawnRing(g.ship.x, g.ship.y, "#9ce6f2", shatterR);
    g.r2d.spawnParticles(g.ship.x, g.ship.y, "#9ce6f2", 18, 220);
    g.audio.playSfx("explode");

    for (let i = g.bullets.length - 1; i >= 0; i--) {
        const b = g.bullets[i];
        if (b && !b.friendly && Math.hypot(b.x - g.ship.x, b.y - g.ship.y) <= shatterR) {
            g.r2d.spawnParticles(b.x, b.y, "#9ce6f2", 4, 120);
            g.bullets.splice(i, 1);
        }
    }
    for (const e of g.enemies) {
        if (!isValidSkillTarget(e) || (e.jumpOffset || 0) > 24) continue;
        const dx = e.x - g.ship.x, dy = e.y - g.ship.y;
        const d = Math.hypot(dx, dy);
        if (d <= shatterR + (e.radius || 16)) {
            const len = d || 1;
            damageEnemy(g, e, dmg, true, dx / len, dy / len, { isSkillHit: true, procCoeff: skillProc(g, "chrono") });
        }
    }
}
