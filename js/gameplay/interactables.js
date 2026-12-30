// Interactive Room Elements: Explosive Chain Barrels, Floor Traps & Cracked Secret Walls + Lore Cache

import { persistSave } from "../core/save.js";
import { GIFT_CATALOG, COMMON_GIFT_IDS, MEMORY_GIFT_IDS } from "../data/catalog.js";
import { LORE_LOGS } from "../dialogue/endings.js";
import { pushPickupPulse } from "../ui/hud-and-scanner.js";

export function spawnRoomInteractables(g, floor, room) {
    const occupied = [{ x: g.ship.x, y: g.ship.y, r: 145 }];
    const isFree = (x, y, rad) => occupied.every((o) => Math.hypot(o.x - x, o.y - y) > o.r + rad);

    // 1. Floor Traps (2-3 pressure/cycle spike plates aligned cleanly to 64×64 chessboard squares!)
    const trapCount = 2 + (room >= 3 ? 1 : 0);
    for (let i = 0; i < trapCount; i++) {
        for (let t = 0; t < 28; t++) {
            const raw = g.voxelMap.findRandomClearSpot(44, g.ship.x, g.ship.y, 185);
            const sp = g.arenaMode === "chess"
                ? { x: Math.floor(raw.x / 64) * 64 + 32, y: Math.floor(raw.y / 64) * 64 + 32 }
                : raw;
            if (g.voxelMap.isClearCircle(sp.x, sp.y, 30) && isFree(sp.x, sp.y, 64)) {
                g.roomProps.push({
                    kind: "trap", x: sp.x, y: sp.y, radius: 32,
                    state: "idle", timer: 1.6 + i * 1.1, hitCooldown: 0
                });
                occupied.push({ x: sp.x, y: sp.y, r: 64 });
                break;
            }
        }
    }

    // 2. Explosive Barrels (4-5, occasionally paired for chain blasts)
    const barrelCount = 4 + (room % 2);
    for (let i = 0; i < barrelCount; i++) {
        for (let t = 0; t < 30; t++) {
            const sp = g.voxelMap.findRandomClearSpot(26, g.ship.x, g.ship.y, 170);
            if (isFree(sp.x, sp.y, 44)) {
                g.roomProps.push({
                    kind: "barrel", x: sp.x, y: sp.y, radius: 15,
                    hp: 36, maxHp: 36, fuseTimer: 0, hitFlash: 0, exploded: false
                });
                occupied.push({ x: sp.x, y: sp.y, r: 40 });
                if (i === 0 || i === 2) {
                    const partner = g.voxelMap.findNearestClearSpot(sp.x + 62, sp.y + 18, 22);
                    const dP = Math.hypot(partner.x - sp.x, partner.y - sp.y);
                    if (dP < 105 && dP > 36) {
                        g.roomProps.push({
                            kind: "barrel", x: partner.x, y: partner.y, radius: 15,
                            hp: 36, maxHp: 36, fuseTimer: 0, hitFlash: 0, exploded: false
                        });
                        occupied.push({ x: partner.x, y: partner.y, r: 36 });
                    }
                }
                break;
            }
        }
    }
}

export function explodeBarrel(g, barrel) {
    if (!barrel || barrel.exploded) return;
    barrel.exploded = true;
    const bx = barrel.x, by = barrel.y;

    g.audio.playSfx("explode");
    g.r2d.addShake(9);
    g.r2d.addChroma(4.5);
    g.r2d.addFlash(0.14, "255, 192, 110");
    g.r2d.spawnRing(bx, by, "#ff7b3b", 108);
    g.r2d.spawnParticles(bx, by, "#ff9b42", 22, 240);
    g.r2d.spawnParticles(bx, by, "#fff3cc", 10, 175);

    g.voxelMap.damageRadius(bx, by, 52, 99, 20);
    checkSecretWallBreach(g);
    g.handleBrokenLamps(g.voxelMap.checkBrokenLamps(bx, by, 56));
    g.save.stats.barrelsExploded = (g.save.stats.barrelsExploded || 0) + 1;
    g.events.emit("onBarrelExploded", { x: bx, y: by });

    for (const e of g.enemies) {
        if (e.isAlly) continue;
        const d = Math.hypot(e.x - bx, e.y - by);
        if (d <= 122 + e.radius) {
            const nx = (e.x - bx) / (d || 1), ny = (e.y - by) / (d || 1);
            g.damageEnemy(e, Math.round(136 * (g.run?.damageMult || 1)), true, nx, ny);
        }
    }
    if (Math.hypot(g.ship.x - bx, g.ship.y - by) <= 68 && g.ship.shieldTimer <= 0) {
        g.damagePlayer("Barril explosivo", 20);
    }
    for (const p of g.roomProps) {
        if (p === barrel) continue;
        if (p.kind === "barrel" && !p.exploded && p.fuseTimer <= 0 && Math.hypot(p.x - bx, p.y - by) <= 145) {
            p.fuseTimer = 0.14;
        }
    }
}

export function updateRoomProps(g, dt) {
    if (!g.roomProps.length) return;
    for (let i = g.roomProps.length - 1; i >= 0; i--) {
        const p = g.roomProps[i];
        if (p.kind === "barrel") {
            if (p.exploded) { g.roomProps.splice(i, 1); continue; }
            if (p.hitFlash > 0) p.hitFlash = Math.max(0, p.hitFlash - dt);
            if (p.fuseTimer > 0) {
                p.fuseTimer -= dt;
                if (p.fuseTimer <= 0) { explodeBarrel(g, p); g.roomProps.splice(i, 1); }
            }
        } else if (p.kind === "trap") {
            if (p.disabled) continue;
            if (p.hitCooldown > 0) p.hitCooldown = Math.max(0, p.hitCooldown - dt);
            const shipOn = Math.abs(g.ship.x - p.x) < p.radius + 4 && Math.abs(g.ship.y - p.y) < p.radius + 4;
            const enemyOn = g.enemies.some((e) => (e.jumpOffset || 0) < 8 && Math.abs(e.x - p.x) < p.radius + e.radius * 0.55 && Math.abs(e.y - p.y) < p.radius + e.radius * 0.55);

            if (p.state === "idle") {
                p.timer -= dt;
                if (shipOn || enemyOn || p.timer <= 0) {
                    p.state = "arming"; p.timer = 0.62;
                    g.audio.playSfx("trap_arm");
                }
            } else if (p.state === "arming") {
                p.timer -= dt;
                if (p.timer <= 0) {
                    p.state = "active"; p.timer = 0.58;
                    g.audio.playSfx("trap_snap");
                    g.r2d.spawnRing(p.x, p.y, "#e84858", 38);
                }
            } else if (p.state === "active") {
                p.timer -= dt;
                if (p.hitCooldown <= 0) {
                    let hitAny = false;
                    if (shipOn && g.ship.shieldTimer <= 0) {
                        g.damagePlayer("Trampa del tablero", 20);
                        hitAny = true;
                    }
                    for (const e of g.enemies) {
                        if (e.isAlly) continue;
                        if ((e.jumpOffset || 0) < 8 && Math.abs(e.x - p.x) < p.radius + e.radius * 0.6 && Math.abs(e.y - p.y) < p.radius + e.radius * 0.6) {
                            g.damageEnemy(e, 48, true, 0, -1);
                            hitAny = true;
                        }
                    }
                    if (hitAny) p.hitCooldown = 0.55;
                }
                if (p.timer <= 0) { p.state = "idle"; p.timer = 2.5 + Math.random() * 1.2; }
            }
        }
    }
}

export function checkSecretWallBreach(g) {
    if (g.voxelMap?.checkSecretAlcoveOpened()) {
        const alc = g.voxelMap.secretAlcove;
        g.save.stats.secretsBroken = (g.save.stats.secretsBroken || 0) + 1;
        persistSave(g.save);
        g.audio.playSfx("seal");
        g.r2d.addShake(7);
        g.r2d.spawnRing(alc.x, alc.y, "#9ce6f2", 86);
        g.r2d.spawnParticles(alc.x, alc.y, "#9ce6f2", 18, 190);
        g.events.emit("onSecretBreached", { x: alc.x, y: alc.y });
        g.ui.toast("¡MURO AGRIETADO ROTO! Cámara secreta revelada");
    }
}

export function claimSecretCache(g) {
    const alc = g.voxelMap?.secretAlcove;
    if (!alc || !alc.opened || alc.claimed) return;
    alc.claimed = true;
    g.audio.playSfx("crystal");
    g.r2d.spawnRing(alc.x, alc.y, "#d8b458", 74);
    g.r2d.spawnParticles(alc.x, alc.y, "#9ce6f2", 18, 180);

    g.save.seeds = (g.save.seeds || 0) + 1;
    pushPickupPulse("seed", "+1", "seed");
    if (Math.random() < 0.45) {
        const owned = new Set([...(g.save.gifts || []), ...Object.keys(g.save.stats?.giftsGiven || {})]);
        const unownedMem = MEMORY_GIFT_IDS.filter((id) => !owned.has(id));
        const gId = (unownedMem.length > 0 && Math.random() < 0.40)
            ? unownedMem[(Math.random() * unownedMem.length) | 0]
            : COMMON_GIFT_IDS[(Math.random() * COMMON_GIFT_IDS.length) | 0];
        const gObj = GIFT_CATALOG[gId];
        g.save.gifts.push(gId);
        pushPickupPulse(gObj?.sprite || "gift", gObj?.name || gId, "gift");
        g.ui.toast(`Cámara secreta: ${gObj?.name || gId}`);
    } else {
        g.ui.toast("Cámara secreta: Registro de Archivo");
    }

    const logIdx = Math.min(LORE_LOGS.length - 1, g.save.stats.loreFound || 0);
    const log = LORE_LOGS[logIdx];
    g.save.stats.loreFound = Math.min(LORE_LOGS.length, (g.save.stats.loreFound || 0) + 1);
    persistSave(g.save);
    g.syncHUD(false);
    if (log) g.ui.showVN(log.lines, log.title);
}
