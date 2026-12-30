// Zona 3 — «La Realidad» World Events & Secret Activities
// 100% DOM-free & headless-testable in Node.js!
// Includes:
//   1. Cajas Negras / Chasis Caídos (gold, flowers, or chrono shards)
//   2. Alijos de Calibración (variant "nodes": 3 floor pads | variant "signal_hold": 8s shield ring)
//   3. Almacenes ocultos tras pantallas rotas (north wall + random spots near broken screens across the map!)
//   4. Duelo de Élite Opcional (Monolito -> mini-boss duel -> big run reward)
//   5. Brújula secundaria en el Radar (subtle gold blips in darkness for nearby unclaimed loot/events)
// (Note: Temporal Anomaly slow-mo zone moved to PENDIENTES as a future Deux / Deux Dei boss mechanic!)

import { persistSave } from "../core/save.js";
import { ENEMY_REGISTRY } from "../data/enemies-config.js";
import { GIFT_CATALOG, RANDOM_GIFT_IDS, SKILLS_REGISTRY } from "../data/catalog.js";
import { pushPickupPulse } from "../ui/hud-and-scanner.js";
import { getRealityEnemyBaseHp, rollUniqueSerial } from "./reality-enemies.js";
import { pickBlackBoxLog } from "../dialogue/story/reality.js";

export const CACHE_HOLD_R = 235;
export const CACHE_HOLD_DUR = 8.0;
export const CACHE_NODE_TRIGGER_R = 40;
export const MONOLITH_ARENA_R = 390;
export const RADAR_COMPASS_BASE_R = 520;
export const RADAR_COMPASS_INTERVAL = 2.6;

// Curated anchors across the 9984×6720 halls (well away from spawn, exit, lake & 3-ring pillars!)
const PART_EVENT_BLUEPRINTS = {
    1: {
        blackBoxes: [
            { x: -4180, y: -2320, angle: 0.42, reward: { kind: "gold", amount: 36 } },
            { x: 4120, y: -2240, angle: -0.58, reward: { kind: "flower", amount: 1 } },
            { x: -4040, y: 2480, angle: 2.35, reward: { kind: "chrono", amount: 1 } }
        ],
        caches: [
            { variant: "nodes", x: 3820, y: 2240, reward: { kind: "gold", amount: 48, bonusFlower: 1 } },
            { variant: "signal_hold", x: -2420, y: -1580, reward: { kind: "gold", amount: 52, bonusFlower: 1 } }
        ],
        northSecretWall: { x: -1680, y: -3136, w: 128, h: 68, reward: { kind: "chrono", amount: 1 } },
        monolith: { x: 2560, y: -1460 }
    },
    2: {
        blackBoxes: [
            { x: -4220, y: -2380, angle: 0.85, reward: { kind: "flower", amount: 1 } },
            { x: 4160, y: -2300, angle: -2.1, reward: { kind: "gold", amount: 42 } },
            { x: 4180, y: 2420, angle: 1.72, reward: { kind: "chrono", amount: 1 } }
        ],
        caches: [
            { variant: "nodes", x: -3920, y: 2280, reward: { kind: "gold", amount: 54, bonusFlower: 1 } },
            { variant: "signal_hold", x: 2320, y: 1780, reward: { kind: "gold", amount: 58, bonusFlower: 1 } }
        ],
        northSecretWall: { x: 1620, y: -3136, w: 128, h: 68, reward: { kind: "chrono", amount: 1 } },
        monolith: { x: -2420, y: -1760 }
    },
    3: {
        blackBoxes: [
            { x: -4260, y: -2420, angle: -0.32, reward: { kind: "chrono", amount: 1 } },
            { x: 4220, y: -2360, angle: 0.72, reward: { kind: "flower", amount: 2 } },
            { x: -4180, y: 2460, angle: 2.85, reward: { kind: "gold", amount: 52 } }
        ],
        caches: [
            { variant: "nodes", x: 3920, y: 2260, reward: { kind: "gold", amount: 64, bonusFlower: 1 } },
            { variant: "signal_hold", x: -2680, y: -1980, reward: { kind: "gold", amount: 68, bonusFlower: 1 } }
        ],
        northSecretWall: { x: -1480, y: -3136, w: 128, h: 68, reward: { kind: "chrono", amount: 1 } },
        monolith: { x: 2660, y: -1880 }
    }
};

function isSpotBlocked(pos, reality, minClear = 52) {
    if (!reality) return false;
    for (const p of (reality.pillars || [])) {
        if (Math.hypot(pos.x - p.x, pos.y - p.y) < 380) return true;
    }
    if (reality.part === 1) {
        const dx = (pos.x - 0) / (460 + minClear);
        const dy = (pos.y - 320) / (272 + minClear);
        if (dx * dx + dy * dy < 1) return true;
    }
    for (const bp of (reality.brokenPanels || [])) {
        const cx = bp.cx * 96 + 48;
        const cy = bp.cy * 96 + 48;
        if (Math.abs(pos.x - cx) < 48 + minClear && Math.abs(pos.y - cy) < 48 + minClear) return true;
    }
    for (const o of (reality.obstacles || [])) {
        if (o.hw && o.hh) {
            if (Math.abs(pos.x - o.x) < o.hw + minClear && Math.abs(pos.y - o.y) < o.hh + minClear) return true;
        } else {
            if (Math.hypot(pos.x - o.x, pos.y - o.y) < (o.r || 24) + minClear) return true;
        }
    }
    return false;
}

function nudgeToClearSpot(x, y, reality, minClear = 52) {
    const base = { x, y };
    if (!isSpotBlocked(base, reality, minClear)) return base;
    for (let ring = 1; ring <= 6; ring++) {
        const rad = ring * 88;
        for (let k = 0; k < 12; k++) {
            const a = (Math.PI * 2 * k) / 12;
            const cand = {
                x: Math.max(-4620, Math.min(4620, Math.round(x + Math.cos(a) * rad))),
                y: Math.max(-2920, Math.min(2980, Math.round(y + Math.sin(a) * rad)))
            };
            if (!isSpotBlocked(cand, reality, minClear)) return cand;
        }
    }
    return base;
}

// Spawn hidden broken-LED storage bays across the map:
// - 1 flush against the north panoramic wall
// - 2 tucked right next to random broken screen panels ("alrededor en pantallas rotas")
// - 1 at a random open coordinate on the map ("ubicaciones random")
function buildSecretWalls(part, bp, reality, occupied) {
    const walls = [];
    const ns = bp.northSecretWall;
    walls.push({
        id: `reality_r${part}_secwall_0`,
        x: ns.x, y: ns.y,
        w: ns.w || 128, h: ns.h || 68,
        onWall: true,
        hp: 55, maxHp: 55,
        state: "sealed",
        hitFlash: 0,
        reward: { ...ns.reward }
    });
    occupied.push({ x: ns.x, y: ns.y });

    const tooClose = (p, minD = 720) => occupied.some((q) => Math.hypot(p.x - q.x, p.y - q.y) < minD);
    const rewardsPool = [
        { kind: "chrono", amount: 1 },
        { kind: "flower", amount: 2 },
        { kind: "gift", amount: 1 }
    ];

    // 2 bays adjacent to randomly chosen broken screen clusters!
    const panels = [...(reality.brokenPanels || [])].sort(() => Math.random() - 0.5);
    let panelAdded = 0;
    for (const pan of panels) {
        if (panelAdded >= 2) break;
        const baseX = pan.cx * 96 + 48;
        const baseY = pan.cy * 96 + 48;
        // Try 4 cardinal offsets right beside the broken LED panel
        const offsets = [[126, 0], [-126, 0], [0, 112], [0, -112]];
        for (const [ox, oy] of offsets) {
            const cand = { x: baseX + ox, y: baseY + oy };
            if (Math.abs(cand.x) > 4560 || cand.y < -2860 || cand.y > 2900) continue;
            if (isSpotBlocked(cand, reality, 58) || tooClose(cand, 680)) continue;
            walls.push({
                id: `reality_r${part}_secwall_${walls.length}`,
                x: cand.x, y: cand.y,
                w: 112, h: 64,
                onWall: false,
                nearBrokenPanel: true,
                hp: 50, maxHp: 50,
                state: "sealed",
                hitFlash: 0,
                reward: { ...rewardsPool[panelAdded] }
            });
            occupied.push(cand);
            panelAdded++;
            break;
        }
    }

    // 1 additional bay at a completely randomized clear location across the hall!
    let randPos = null;
    for (let tries = 0; tries < 40; tries++) {
        const cand = {
            x: Math.round((Math.random() * 2 - 1) * 4300),
            y: Math.round((Math.random() * 2 - 1) * 2650)
        };
        if (Math.hypot(cand.x, cand.y - 2900) < 620) continue; // Keep clear of spawn
        if (Math.hypot(cand.x, cand.y + 2560) < 520) continue; // Keep clear of exit
        if (!isSpotBlocked(cand, reality, 62) && !tooClose(cand, 680)) {
            randPos = cand;
            break;
        }
    }
    if (!randPos) {
        randPos = nudgeToClearSpot(Math.round((Math.random() * 2 - 1) * 2600), 600, reality, 62);
    }
    walls.push({
        id: `reality_r${part}_secwall_${walls.length}`,
        x: randPos.x, y: randPos.y,
        w: 112, h: 64,
        onWall: false,
        hp: 50, maxHp: 50,
        state: "sealed",
        hitFlash: 0,
        reward: { ...rewardsPool[2] }
    });
    occupied.push(randPos);

    return walls;
}

export function createRealityEvents(partNum, reality) {
    const part = Math.max(1, Math.min(3, partNum || 1));
    const bp = PART_EVENT_BLUEPRINTS[part] || PART_EVENT_BLUEPRINTS[1];
    const occupied = [];

    const blackBoxes = bp.blackBoxes.map((b, idx) => {
        const p = nudgeToClearSpot(b.x, b.y, reality, 54);
        occupied.push(p);
        const ser = rollUniqueSerial(null, "pilot_assault");
        return {
            id: `reality_r${part}_bbox_${idx}`,
            x: p.x, y: p.y,
            angle: b.angle || 0,
            model: ser.model,
            serial: ser.serialCode,
            opened: false,
            reward: { ...b.reward }
        };
    });

    const caches = bp.caches.map((c, idx) => {
        const p = nudgeToClearSpot(c.x, c.y, reality, c.variant === "nodes" ? 150 : 90);
        occupied.push(p);
        const nodes = c.variant === "nodes"
            ? [0, 1, 2].map((ni) => {
                const a = -Math.PI / 2 + ni * ((Math.PI * 2) / 3);
                const np = nudgeToClearSpot(Math.round(p.x + Math.cos(a) * 145), Math.round(p.y + Math.sin(a) * 145), reality, 34);
                return { id: `n_${idx}_${ni}`, x: np.x, y: np.y, active: false };
            })
            : [];
        return {
            id: `reality_r${part}_cache_${c.variant}_${idx}`,
            variant: c.variant,
            x: p.x, y: p.y,
            state: "locked", // locked | active | opened
            nodes,
            r: CACHE_HOLD_R,
            progress: 0,
            dur: CACHE_HOLD_DUR,
            spawnTimer: 0,
            spawnedCount: 0,
            reward: { ...c.reward }
        };
    });

    const mp = nudgeToClearSpot(bp.monolith.x, bp.monolith.y, reality, 88);
    occupied.push(mp);
    const mSer = rollUniqueSerial(null, "pilot_blade");
    const monolith = {
        id: `reality_r${part}_monolith`,
        x: mp.x, y: mp.y,
        state: "idle", // idle | active | cleared
        model: `EX-${mSer.model}`,
        serial: mSer.serialCode,
        bossName: `CENTINELA EX-${mSer.model} // DUELO DE ÉLITE · #${mSer.serialCode}`,
        arenaR: MONOLITH_ARENA_R
    };

    const secretWalls = buildSecretWalls(part, bp, reality, occupied);

    return {
        blackBoxes,
        caches,
        secretWalls,
        monolith,
        radarCompassTimer: 1.0
    };
}

export function appendRealityEventStations(g, list) {
    const ev = g.reality?.events;
    if (!ev) return;

    // IMPORTANT: ONLY add currently interactable objects to `g.stations`!
    // Active signal-hold caches, active monoliths, sealed shootable panels, and opened boxes stay
    // rendered in drawRealityEventsOverlay so Left-Click ALWAYS fires inside combat zones!
    for (const bb of (ev.blackBoxes || [])) {
        if (bb.opened) continue;
        list.push({
            id: bb.id,
            propKind: "reality_blackbox",
            x: bb.x, y: bb.y,
            angle: bb.angle,
            opened: false,
            model: bb.model,
            serial: bb.serial,
            color: "#e5c158",
            shortLabel: `CHASIS #${bb.serial}`,
            label: "RECUPERAR CAJA NEGRA"
        });
    }

    for (const c of (ev.caches || [])) {
        if (c.state !== "locked") continue;
        const isNodes = c.variant === "nodes";
        list.push({
            id: c.id,
            propKind: "reality_cache",
            variant: c.variant,
            cacheState: c.state,
            progress: c.progress,
            dur: c.dur,
            nodes: c.nodes,
            x: c.x, y: c.y,
            color: isNodes ? "#98dbab" : "#6ee7ff",
            shortLabel: isNodes
                ? `ALIJO (${c.nodes.filter((n) => n.active).length}/3 NODOS)`
                : "ALIJO BLINDADO",
            label: isNodes
                ? "PISA LOS 3 NODOS CERCANOS"
                : "INICIAR CALIBRACIÓN (8s)"
        });
    }

    for (const sw of (ev.secretWalls || [])) {
        if (sw.state !== "broken") continue;
        list.push({
            id: sw.id,
            propKind: "reality_secret_wall",
            wallState: sw.state,
            w: sw.w, h: sw.h,
            x: sw.x, y: sw.y,
            color: "#e5c158",
            shortLabel: "ALMACÉN OCULTO",
            label: "RECLAMAR RESERVA"
        });
    }

    if (ev.monolith && ev.monolith.state === "idle") {
        const m = ev.monolith;
        list.push({
            id: m.id,
            propKind: "reality_monolith",
            monolithState: m.state,
            model: m.model,
            serial: m.serial,
            x: m.x, y: m.y,
            color: "#e5c158",
            shortLabel: "DUELO DE ÉLITE",
            label: "DESPERTAR CHASIS ANTIGUO"
        });
    }
}

function grantChronoCrystalOrFallback(g, fallbackGold = 24) {
    if (!g.save) return { gotCrystal: false, label: `+${fallbackGold} ORO` };
    if (!g.save.skillParts) g.save.skillParts = { shield: 0, flare: 0, greatsword: 0, emp: 0, chrono: 0 };
    const unlocked = Array.isArray(g.save.unlockedSkills) ? g.save.unlockedSkills : [];
    const cur = g.save.skillParts.chrono || 0;
    if (!unlocked.includes("chrono") && cur < 3) {
        g.save.skillParts.chrono = cur + 1;
        persistSave(g.save);
        const now = g.save.skillParts.chrono;
        const sk = SKILLS_REGISTRY?.chrono;
        g.audio?.playSfx?.("seal");
        pushPickupPulse("flower", `CRISTAL ${now}/3`, "flower");
        g.ui?.toast?.(`¡${sk?.partName || "Cristal Temporal 04:17"} (${now}/3)!${now >= 3 ? " Ensámblalo en la Armería." : ""}`);
        return { gotCrystal: true, count: now };
    }
    if (g.run) g.run.gold = (g.run.gold || 0) + fallbackGold;
    pushPickupPulse("gold", `+${fallbackGold}`, "gold");
    return { gotCrystal: false, gold: fallbackGold };
}

function grantRewardBundle(g, reward, x, y) {
    if (!reward) return;
    if (reward.kind === "gold") {
        const amt = Math.round((reward.amount || 30) * (g.run?.goldGainMult || 1));
        if (g.run) g.run.gold = (g.run.gold || 0) + amt;
        pushPickupPulse("gold", `+${amt}`, "gold");
        g.r2d?.spawnFloatText?.(x, y - 28, `+${amt} ORO`, "#e5c158", false);
    } else if (reward.kind === "flower") {
        const amt = reward.amount || 1;
        if (g.save) {
            g.save.flores = (g.save.flores || 0) + amt;
            persistSave(g.save);
        }
        pushPickupPulse("flower", `+${amt}`, "flower");
        g.r2d?.spawnFloatText?.(x, y - 28, `+${amt} FLOR${amt > 1 ? "ES" : ""}`, "#9ce6f2", true);
    } else if (reward.kind === "chrono") {
        const res = grantChronoCrystalOrFallback(g, 38);
        if (res.gotCrystal) g.r2d?.spawnFloatText?.(x, y - 28, "CRISTAL 04:17", "#c4a8ff", true);
        else g.r2d?.spawnFloatText?.(x, y - 28, `+${res.gold} ORO`, "#e5c158", false);
    } else if (reward.kind === "gift") {
        const giftId = RANDOM_GIFT_IDS[(Math.random() * RANDOM_GIFT_IDS.length) | 0];
        const gift = GIFT_CATALOG[giftId];
        if (g.save) {
            if (!Array.isArray(g.save.gifts)) g.save.gifts = [];
            g.save.gifts.push(giftId);
            persistSave(g.save);
        }
        pushPickupPulse(gift?.sprite || "gift", gift?.name || "OBSEQUIO", "gift");
        g.r2d?.spawnFloatText?.(x, y - 28, gift?.name || "OBSEQUIO", gift?.tier === "memory" ? "#ffe28a" : "#a4f0c4", true);
        g.ui?.toast?.(`Almacén oculto: ¡${gift?.name || "Obsequio"} encontrado!`);
    }
    if (reward.bonusFlower && g.save) {
        g.save.flores = (g.save.flores || 0) + reward.bonusFlower;
        persistSave(g.save);
        pushPickupPulse("flower", `+${reward.bonusFlower}`, "flower");
    }
}

export function checkRealitySecretWallHit(g, bx, by, br = 4, dmg = 14, friendly = true) {
    const walls = g.reality?.events?.secretWalls;
    if (!walls?.length) return false;
    for (const sw of walls) {
        if (sw.state !== "sealed") continue;
        const hw = sw.w / 2, hh = sw.h / 2;
        if (bx + br < sw.x - hw || bx - br > sw.x + hw || by + br < sw.y - hh || by - br > sw.y + hh) continue;
        if (friendly) {
            sw.hp = Math.max(0, sw.hp - Math.max(8, dmg));
            sw.hitFlash = 0.14;
            g.r2d?.spawnParticles?.(bx, by, Math.random() < 0.5 ? "#6ee7ff" : "#ff9b42", 6, 150);
            g.audio?.beep?.(260 + (1 - sw.hp / sw.maxHp) * 280, 0.04, "square", 0.025);
            if (sw.hp <= 0) {
                sw.state = "broken";
                g.r2d?.addShake?.(7);
                g.r2d?.spawnRing?.(sw.x, sw.y, "#9ce6f2", 95);
                g.r2d?.spawnParticles?.(sw.x, sw.y, "#e5c158", 16, 210);
                g.audio?.playSfx?.("glass");
                g.ui?.toast?.("¡Almacén oculto descubierto tras la pantalla!");
                g.rebuildRealityStations?.();
            }
        }
        return true;
    }
    return false;
}

export function interactRealityEventStation(g, st, rebuildFn) {
    const ev = g.reality?.events;
    if (!ev || !st) return false;

    if (st.propKind === "reality_blackbox") {
        const bb = ev.blackBoxes.find((b) => b.id === st.id);
        if (!bb) return false;
        if (bb.opened) { g.ui?.toast?.("Caja negra ya recuperada"); return true; }
        bb.opened = true;
        grantRewardBundle(g, bb.reward, bb.x, bb.y);
        const log = pickBlackBoxLog(g.reality?.part || 1, g.run, g.save);
        bb.serial = log.id;
        persistSave(g.save);
        g.audio?.playSfx?.("crystal");
        g.r2d?.spawnRing?.(bb.x, bb.y, "#e5c158", 74);
        g.r2d?.spawnParticles?.(bb.x, bb.y, "#ffe596", 14, 150);
        const tag = log.id === "ESTÁTICA" ? "CAJA NEGRA" : `CAJA NEGRA #${log.id}`;
        g.ui?.pushLogEntry?.(tag, log.text, `ZONA 3-${g.reality?.part || 1}`, false);
        g.ui?.toast?.(`${tag} — ${log.text}`, 5800);
        rebuildFn?.(g);
        g.syncHUD?.(false);
        return true;
    }

    if (st.propKind === "reality_cache") {
        const c = ev.caches.find((it) => it.id === st.id);
        if (!c) return false;
        if (c.state === "opened") { g.ui?.toast?.("Alijo ya reclamado"); return true; }
        if (c.variant === "nodes") {
            const done = c.nodes.filter((n) => n.active).length;
            g.ui?.toast?.(`Pisa los nodos cercanos para abrir (${done}/3)`);
            g.audio?.beep?.(340, 0.05, "triangle", 0.024);
            return true;
        }
        if (c.variant === "signal_hold" && c.state === "locked") {
            c.state = "active";
            c.progress = 0.5;
            c.spawnTimer = 0.4;
            c.spawnedCount = 0;
            g.nearestStation = null;
            g.audio?.playSfx?.("seal");
            g.r2d?.spawnRing?.(c.x, c.y, "#6ee7ff", c.r);
            g.ui?.toast?.("¡Mantente dentro del círculo 8 s!");
            rebuildFn?.(g);
            return true;
        }
        return true;
    }

    if (st.propKind === "reality_secret_wall") {
        const sw = ev.secretWalls.find((it) => it.id === st.id);
        if (!sw) return false;
        if (sw.state === "broken") {
            sw.state = "claimed";
            grantRewardBundle(g, sw.reward, sw.x, sw.y);
            g.audio?.playSfx?.("crystal");
            g.r2d?.spawnRing?.(sw.x, sw.y, "#e5c158", 82);
            rebuildFn?.(g);
            g.syncHUD?.(false);
            return true;
        }
        return true;
    }

    if (st.propKind === "reality_monolith") {
        const m = ev.monolith;
        if (!m || m.id !== st.id) return false;
        if (m.state === "cleared") { g.ui?.toast?.("Monolito ya vencido"); return true; }
        if (m.state === "active") return true;
        m.state = "active";
        g.nearestStation = null;
        const baseHp = getRealityEnemyBaseHp(g.reality.part);
        const eliteHp = Math.round(baseHp * 3.4);
        g.pendingSpawns.push({
            x: m.x, y: m.y - 36,
            kind: g.reality.part === 2 ? "pilot_sniper" : "pilot_blade",
            isRealityElite: true,
            monolithId: m.id,
            hp: eliteHp,
            bossTitle: m.bossName,
            timer: 0.55,
            maxTimer: 0.55
        });
        g.r2d?.addShake?.(8);
        g.r2d?.spawnRing?.(m.x, m.y, "#e5c158", m.arenaR);
        g.audio?.playSfx?.("seal");
        const displayName = String(m.bossName || "").split(" //")[0] || "CENTINELA ÉLITE";
        g.ui?.toast?.(`¡DUELO DE ÉLITE! ${displayName}`);
        rebuildFn?.(g);
        return true;
    }

    return false;
}

function spawnCacheSignalWave(g, cache, count) {
    const r = g.reality;
    if (!r) return;
    const pool = r.part === 1 ? ["pilot_assault", "pilot_bastion"] : ["pilot_assault", "pilot_sniper", "pilot_blade"];
    const baseHp = Math.round(getRealityEnemyBaseHp(r.part) * 0.85);
    for (let i = 0; i < count; i++) {
        const kind = pool[Math.floor(Math.random() * pool.length)];
        const ang = Math.random() * Math.PI * 2;
        const dist = cache.r + 75;
        const cfg = ENEMY_REGISTRY[kind] || { hpMult: 1 };
        g.pendingSpawns.push({
            x: cache.x + Math.cos(ang) * dist,
            y: cache.y + Math.sin(ang) * dist,
            kind,
            cacheId: cache.id,
            hp: Math.round(baseHp * (cfg.hpMult || 1)),
            timer: 0.4 + i * 0.25,
            maxTimer: 0.75
        });
    }
}

export function onRealityEnemyKilled(g, enemy) {
    const ev = g.reality?.events;
    if (!ev || !enemy) return;

    // Optional Elite Duel victory -> huge run reward!
    if (enemy.isRealityElite && ev.monolith && ev.monolith.state === "active") {
        const m = ev.monolith;
        m.state = "cleared";
        if (g.run) {
            g.run.damageMult = Number((g.run.damageMult + 0.18).toFixed(2));
            g.run.offCdMult = Number((g.run.offCdMult * 0.88).toFixed(2));
            g.run.defCdMult = Number((g.run.defCdMult * 0.88).toFixed(2));
            g.run.gold = (g.run.gold || 0) + 65;
            if (!Array.isArray(g.run.boons)) g.run.boons = [];
            g.run.boons.push("Sello de Élite (+18% Daño / -12% CD)");
        }
        if (g.save) {
            g.save.flores = (g.save.flores || 0) + 1;
            persistSave(g.save);
        }
        grantChronoCrystalOrFallback(g, 35);
        pushPickupPulse("gold", "+65", "gold");
        pushPickupPulse("flower", "+1", "flower");
        g.r2d?.addFlash?.(0.32, "255, 229, 150");
        g.r2d?.spawnRing?.(m.x, m.y, "#e5c158", 160);
        g.audio?.playSfx?.("seal");
        g.ui?.toast?.("¡Duelo de Élite ganado! +18% Daño · -12% CD · +65 Oro · +1 Flor");
        g.syncHUD?.(false);
    }
}

export function updateRealityEventsTick(g, dt, rawDt, rebuildFn) {
    const ev = g.reality?.events;
    if (!ev || !g.ship) return;

    // 1. Secret wall hit-flash decay
    for (const sw of (ev.secretWalls || [])) {
        if (sw.hitFlash > 0) sw.hitFlash = Math.max(0, sw.hitFlash - rawDt);
    }

    // 2. Calibration Caches (nodes stepping + 8s signal hold!)
    for (const c of (ev.caches || [])) {
        if (c.state === "opened") continue;
        if (c.variant === "nodes") {
            let changed = false;
            for (const n of c.nodes) {
                if (n.active) continue;
                if (Math.hypot(g.ship.x - n.x, g.ship.y - n.y) <= CACHE_NODE_TRIGGER_R) {
                    n.active = true;
                    changed = true;
                    g.audio?.beep?.(587 + c.nodes.filter((x) => x.active).length * 110, 0.08, "triangle", 0.04);
                    g.r2d?.spawnRing?.(n.x, n.y, "#98dbab", 56);
                    g.r2d?.spawnParticles?.(n.x, n.y, "#98dbab", 10, 130);
                }
            }
            if (changed) {
                if (c.nodes.every((n) => n.active)) {
                    c.state = "opened";
                    grantRewardBundle(g, c.reward, c.x, c.y);
                    g.audio?.playSfx?.("seal");
                    g.r2d?.spawnRing?.(c.x, c.y, "#98dbab", 110);
                    g.ui?.toast?.("¡Alijo de Calibración desbloqueado!");
                    g.syncHUD?.(false);
                }
                rebuildFn?.(g);
            }
        } else if (c.variant === "signal_hold" && c.state === "active") {
            const inside = Math.hypot(g.ship.x - c.x, g.ship.y - c.y) <= c.r;
            if (inside) c.progress = Math.min(c.dur, c.progress + dt);
            else c.progress = Math.max(0, c.progress - dt * 0.6);

            if (c.spawnedCount < 3) {
                c.spawnTimer -= dt;
                if (c.spawnTimer <= 0) {
                    c.spawnTimer = 2.4;
                    const batch = c.spawnedCount === 0 ? 2 : 1;
                    spawnCacheSignalWave(g, c, batch);
                    c.spawnedCount += batch;
                }
            }
            if (c.progress >= c.dur) {
                c.state = "opened";
                grantRewardBundle(g, c.reward, c.x, c.y);
                grantChronoCrystalOrFallback(g, 24);
                g.audio?.playSfx?.("seal");
                g.r2d?.spawnRing?.(c.x, c.y, "#6ee7ff", c.r + 30);
                g.ui?.toast?.("¡Escudo de señal completado!");
                rebuildFn?.(g);
                g.syncHUD?.(false);
            }
        }
    }

    // 3. Secondary Radar Compass (subtle gold blips for nearby hidden loot/events in darkness!)
    ev.radarCompassTimer = (ev.radarCompassTimer ?? 1.2) - rawDt;
    if (ev.radarCompassTimer <= 0 && Array.isArray(g.radarPings)) {
        ev.radarCompassTimer = RADAR_COMPASS_INTERVAL;
        const range = Math.max(RADAR_COMPASS_BASE_R, g.run?.radarRange || 0);
        const candidates = [];

        for (const bb of (ev.blackBoxes || [])) {
            if (!bb.opened) candidates.push({ x: bb.x, y: bb.y, kind: "loot" });
        }
        for (const c of (ev.caches || [])) {
            if (c.state !== "opened") candidates.push({ x: c.x, y: c.y, kind: "loot" });
        }
        for (const sw of (ev.secretWalls || [])) {
            if (sw.state !== "claimed") candidates.push({ x: sw.x, y: sw.y, kind: "loot" });
        }
        if (ev.monolith && ev.monolith.state === "idle") {
            candidates.push({ x: ev.monolith.x, y: ev.monolith.y, kind: "loot" });
        }

        let pinged = false;
        for (const item of candidates) {
            const d = Math.hypot(item.x - g.ship.x, item.y - g.ship.y);
            if (d <= range && d > 110) {
                pinged = true;
                g.radarPings.push({
                    x: item.x, y: item.y, enemy: null,
                    delay: Math.min(0.45, (d / range) * 0.4),
                    age: 0, dur: 1.35,
                    kind: item.kind,
                    isBoss: true
                });
            }
        }
        if (pinged) {
            g.audio?.beep?.(1047, 0.032, "sine", 0.012);
        }
    }
}
