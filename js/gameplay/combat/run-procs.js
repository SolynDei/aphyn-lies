// Pure DOM-free Live Proc Hook Binder for 5 Families (4 Roles), 10 Dúos & 8 Impact Chips
// Keeps damage-and-loot.js, enemies-ai.js & skills.js tiny and data-driven!

import { STATUS_EFFECTS } from "../../data/status-effects.js";
import { getChipCount } from "../../data/proc-items.js";
import { ensureProcRegistry, registerProcHook, rollProcTrigger, emitProcEvent } from "./proc-engine.js";
import { applyStatusStacks, triggerWallSlam } from "./status-runtime.js";

function hasRole(run, id) {
    return Array.isArray(run?.boonRoles) && run.boonRoles.includes(id);
}

function hasSyn(run, id) {
    return Array.isArray(run?.synergies) && run.synergies.includes(id);
}

function buildRunProcSig(run) {
    if (!run || typeof run !== "object") return "";
    const r = Array.isArray(run.boonRoles) ? run.boonRoles.join(",") : "";
    const s = Array.isArray(run.synergies) ? run.synergies.join(",") : "";
    const c = run.runChips && typeof run.runChips === "object"
        ? Object.entries(run.runChips).filter(([, v]) => v > 0).map(([k, v]) => `${k}:${v}`).sort().join(",")
        : "";
    return `${r}|${s}|${c}`;
}

export function getRunKnockbackMult(run, enemy = null) {
    let mult = Number(run?.knockbackMult) || 1.0;
    const springStacks = getChipCount(run, "chip_spring");
    if (springStacks > 0) mult *= 1 + 0.12 * springStacks;
    if (hasSyn(run, "syn_glacier") && enemy?.statuses?.frozenTimer > 0) mult *= 1.40;
    return mult;
}

export function getRunBonusDmgMult(run, enemy = null) {
    let mult = 1.0;
    const st = enemy?.statuses;
    if (!st) return mult;
    if (run?.cryoBonusActive && (st.escarcha > 0 || st.frozenTimer > 0)) {
        mult *= 1.18;
    }
    if (run?.oxidoShredActive && st.oxido >= 5) {
        mult *= 1.12;
    }
    if (run?.brumaAmpActive && st.brumaTimer > 0) {
        mult *= 1.20;
    }
    return mult;
}

export function getStatusOptsForRun(g, opts = {}) {
    const run = g?.run;
    return {
        ...opts,
        jumpRangeBonus: hasSyn(run, "syn_storm") ? 80 : 0,
        noFirstJumpLoss: hasSyn(run, "syn_storm"),
        acidSpark: hasSyn(run, "syn_acid_spark"),
        dryRust: hasSyn(run, "syn_dry_rust"),
        zeroClock: hasSyn(run, "syn_overclock"),
        rustEcho: hasSyn(run, "syn_rust_echo"),
        paradoxLoop: hasSyn(run, "syn_paradox"),
        sharedArc: hasSyn(run, "syn_volt_enlace"),
        thunder: hasSyn(run, "syn_volt_estamp"),
        stormVeil: hasSyn(run, "syn_volt_bruma"),
        frostShard: hasSyn(run, "syn_cryo_estamp"),
        blizzard: hasSyn(run, "syn_cryo_bruma"),
        aftershock: hasSyn(run, "syn_time_estamp"),
        plague: hasSyn(run, "syn_oxido_enlace"),
        ochreShrapnel: hasSyn(run, "syn_oxido_estamp"),
        acidFog: hasSyn(run, "syn_oxido_bruma"),
        smokeGrenade: hasSyn(run, "syn_estamp_bruma"),
        blastRadiusMult: Number(run?.blastRadiusMult) || 1.0,
        blastDmgMult: Number(run?.blastDmgMult) || 1.0,
        oxidoDmgMult: Number(run?.oxidoDmgMult) || 1.0,
        echoDmgMult: Number(run?.echoDmgMult) || 1.0,
        slamDmgMult: Number(run?.slamDmgMult) || 1.0
    };
}

function removeManagedHooks(g) {
    const reg = ensureProcRegistry(g);
    for (const ev of ["onHit", "onKill", "onDash", "onParry"]) {
        if (Array.isArray(reg[ev])) {
            reg[ev] = reg[ev].filter((h) => !h._managedByRunProcs);
        }
    }
}

function registerManaged(g, eventName, hook) {
    registerProcHook(g, eventName, { ...hook, _managedByRunProcs: true });
}

export function syncRunProcHooks(g, { onDamage = null, rng = Math.random } = {}) {
    const run = g?.run;
    if (!g || !run) return;
    const sig = buildRunProcSig(run);
    if (g._procHooksSig === sig && g._procHooks) return;
    g._procHooksSig = sig;
    // Remove ONLY run-procs-managed hooks so externally registered hooks (tests/events) stay intact!
    removeManagedHooks(g);
    if (sig === "||") return;

    const dealDmg = (target, dmg, dOpts = {}) => {
        if (typeof onDamage === "function") onDamage(target, dmg, dOpts);
        else if (typeof g.damageEnemy === "function") g.damageEnemy(target, dmg, false, 0, -1, dOpts);
    };

    const stOpts = (extra = {}) => getStatusOptsForRun(g, { onDamage: dealDmg, ...extra });

    // ---- Attack-Role Family Status Hooks ----
    if (hasRole(run, "volt_rate")) {
        registerManaged(g, "onHit", {
            id: "boon_volt_rate",
            run: (game, payload) => {
                if (!payload.enemy) return false;
                const res = applyStatusStacks(game, payload.enemy, "tension", 1, stOpts({
                    procCoeff: payload.procCoeff,
                    chainMask: payload.chainMask,
                    bonusJumps: Math.max(0, (game.run?.voltChainRank || 1) - 1)
                }));
                return res.applied > 0;
            }
        });
    }

    if (hasRole(run, "cryo_atk")) {
        registerManaged(g, "onHit", {
            id: "boon_cryo_atk",
            run: (game, payload) => {
                if (!payload.enemy) return false;
                const res = applyStatusStacks(game, payload.enemy, "escarcha", 1, stOpts({
                    procCoeff: payload.procCoeff,
                    chainMask: payload.chainMask
                }));
                return res.applied > 0;
            }
        });
    }

    if (hasRole(run, "rupt_atk")) {
        registerManaged(g, "onHit", {
            id: "boon_rupt_atk",
            run: (game, payload) => {
                if (!payload.enemy) return false;
                const res = applyStatusStacks(game, payload.enemy, "fisura", 1, stOpts({
                    procCoeff: payload.procCoeff,
                    chainMask: payload.chainMask
                }));
                return res.applied > 0;
            }
        });
    }

    if (hasRole(run, "time_crit")) {
        registerManaged(g, "onHit", {
            id: "boon_time_crit",
            run: (game, payload) => {
                if (!payload.enemy) return false;
                const echoRatio = STATUS_EFFECTS.eco.dmgRatio * (Number(game.run?.echoDmgMult) || 1.0);
                const res = applyStatusStacks(game, payload.enemy, "eco", 1, stOpts({
                    refDmg: Math.max(1, Math.round(payload.dmg * (echoRatio / STATUS_EFFECTS.eco.dmgRatio))),
                    procCoeff: payload.procCoeff,
                    chainMask: payload.chainMask
                }));
                return res.triggered;
            }
        });
    }

    if (hasRole(run, "oxido_atk")) {
        registerManaged(g, "onHit", {
            id: "boon_oxido_atk",
            run: (game, payload) => {
                if (!payload.enemy) return false;
                const res = applyStatusStacks(game, payload.enemy, "oxido", 1, stOpts({
                    procCoeff: payload.procCoeff,
                    chainMask: payload.chainMask
                }));
                return res.applied > 0;
            }
        });
    }

    if (hasRole(run, "enlace_atk")) {
        registerManaged(g, "onHit", {
            id: "boon_enlace_atk",
            run: (game, payload) => {
                if (!payload.enemy) return false;
                return applyStatusStacks(game, payload.enemy, "marca", 1, stOpts({ scaleByProcCoeff: false })).triggered;
            }
        });
    }

    if (hasRole(run, "estamp_atk")) {
        registerManaged(g, "onHit", {
            id: "boon_estamp_atk",
            run: (game, payload) => {
                if (!payload.enemy) return false;
                return applyStatusStacks(game, payload.enemy, "carga", 1, stOpts({
                    procCoeff: payload.procCoeff,
                    chainMask: payload.chainMask
                })).applied > 0;
            }
        });
    }

    if (hasRole(run, "bruma_atk")) {
        registerManaged(g, "onHit", {
            id: "boon_bruma_atk",
            run: (game, payload) => {
                if (!payload.enemy) return false;
                return applyStatusStacks(game, payload.enemy, "bruma", 1, stOpts({ scaleByProcCoeff: false })).triggered;
            }
        });
    }

    // Shared damage link hook (active whenever enemy carries Marca / Enlace!)
    registerManaged(g, "onHit", {
        id: "status_marca_share",
        run: (game, payload) => {
            const src = payload.enemy;
            if (!src || !(src.statuses?.marcaTimer > 0)) return false;
            const cfg = STATUS_EFFECTS.marca;
            const maxLinks = cfg.maxLinks + (Number(game.run?.extraLinkTargets) || 0);
            const bonus = (Number(game.run?.linkShareBonus) || 0) + (hasSyn(game.run, "syn_enlace_bruma") && src.statuses.brumaTimer > 0 ? 0.15 : 0);
            const ratio = (src.bossTitle ? cfg.bossShareRatio : cfg.shareRatio) + bonus;
            const shareDmg = Math.max(1, Math.round((payload.dmg || 0) * ratio));
            const peers = (game.enemies || [])
                .filter((o) => o && o !== src && !o.isAlly && !o.museumDisplay && !o.broken && !o.dying && o.hp > 0 && o.statuses?.marcaTimer > 0 && Math.hypot(o.x - src.x, o.y - src.y) <= cfg.linkRange)
                .slice(0, maxLinks);
            if (!peers.length) return false;
            for (const p of peers) {
                dealDmg(p, shareDmg, { isChainHit: true, procCoeff: 0, procChainMask: payload.chainMask });
            }
            return true;
        }
    });

    // ---- On-Kill Dúo: Cadena Bomba (Enlace + Estampido) ----
    if (hasSyn(run, "syn_enlace_estamp")) {
        registerManaged(g, "onKill", {
            id: "syn_enlace_estamp",
            run: (game, payload) => {
                const e = payload.enemy;
                if (!e || !(e.statuses?.marcaTimer > 0) || !(e.statuses?.carga > 0)) return false;
                const peers = (game.enemies || []).filter((o) => o && o !== e && !o.isAlly && !o.museumDisplay && !o.broken && !o.dying && o.hp > 0 && o.statuses?.marcaTimer > 0);
                for (const p of peers) {
                    applyStatusStacks(game, p, "carga", 3, stOpts({ scaleByProcCoeff: false, chainMask: payload.chainMask }));
                }
                return peers.length > 0;
            }
        });
    }

    // ---- On-Kill Dúo: Segunda Caída (Fractura + Vigilia) ----
    if (hasSyn(run, "syn_second_fall")) {
        registerManaged(g, "onKill", {
            id: "syn_second_fall",
            run: (game, payload) => {
                const e = payload.enemy;
                if (!e || !(e.statuses?.fisura > 0)) return false;
                if (!Array.isArray(game.run.secondFallEchoes)) game.run.secondFallEchoes = [];
                game.run.secondFallEchoes.push({
                    x: e.x, y: e.y, timer: 1.0,
                    dmg: Math.max(18, Math.round((22 + (e.maxHp || 100) * 0.12) * (Number(game.run.slamDmgMult) || 1)))
                });
                return true;
            }
        });
    }

    // ---- Dash-Role Family Hooks ----
    const hasDashProc = hasRole(run, "volt_dash") || hasRole(run, "cryo_dash") || hasRole(run, "rupt_dash") || hasRole(run, "time_dash") || hasRole(run, "oxido_dash") || hasRole(run, "enlace_dash") || hasRole(run, "estamp_dash") || hasRole(run, "bruma_dash") || getChipCount(run, "chip_short_clock") > 0;
    if (hasDashProc) {
        registerManaged(g, "onDash", {
            id: "run_dash_procs",
            run: (game) => {
                const sx = game.ship?.x || 0, sy = game.ship?.y || 0;
                const foes = (game.enemies || []).filter((o) => o && !o.isAlly && !o.museumDisplay && !o.broken && !o.dying && o.hp > 0);
                if (hasRole(game.run, "volt_dash") && game.run.dashVoltDmg > 0) {
                    const near = foes
                        .filter((o) => Math.hypot(o.x - sx, o.y - sy) <= 175)
                        .sort((a, b) => Math.hypot(a.x - sx, a.y - sy) - Math.hypot(b.x - sx, b.y - sy))
                        .slice(0, 2);
                    for (const fo of near) {
                        dealDmg(fo, Math.round(game.run.dashVoltDmg * (game.run.damageMult || 1)), { isChainHit: true, procCoeff: 0.35 });
                        applyStatusStacks(game, fo, "tension", 1, stOpts({ procCoeff: 1.0, scaleByProcCoeff: false }));
                        game.r2d?.spawnParticles?.(fo.x, fo.y, "#6ee7ff", 4, 100);
                    }
                }
                if (hasRole(game.run, "cryo_dash")) {
                    for (const fo of foes) {
                        if (Math.hypot(fo.x - sx, fo.y - sy) <= 120 + (fo.radius || 16)) {
                            applyStatusStacks(game, fo, "escarcha", 1.5, stOpts({ scaleByProcCoeff: false }));
                        }
                    }
                }
                if (hasRole(game.run, "rupt_dash") && game.run.dashSlamDmg > 0) {
                    for (const fo of foes) {
                        const dx = fo.x - sx, dy = fo.y - sy;
                        const d = Math.hypot(dx, dy) || 1;
                        if (d <= 110 + (fo.radius || 16)) {
                            dealDmg(fo, Math.round(game.run.dashSlamDmg * (game.run.damageMult || 1)), { isChainHit: true, procCoeff: 0.35 });
                            applyStatusStacks(game, fo, "fisura", 1.2, stOpts({ scaleByProcCoeff: false }));
                            if (!fo.bossTitle) {
                                fo.kbX = (fo.kbX || 0) + (dx / d) * 260;
                                fo.kbY = (fo.kbY || 0) + (dy / d) * 260;
                            }
                        }
                    }
                }
                if (hasRole(game.run, "time_dash")) {
                    game.run.dashHasteTimer = 2.5;
                }
                if (hasRole(game.run, "oxido_dash")) {
                    for (const fo of foes) {
                        if (Math.hypot(fo.x - sx, fo.y - sy) <= 130 + (fo.radius || 16)) {
                            applyStatusStacks(game, fo, "oxido", 2, stOpts({ scaleByProcCoeff: false }));
                        }
                    }
                }
                if (hasRole(game.run, "enlace_dash")) {
                    const near = foes.filter((o) => Math.hypot(o.x - sx, o.y - sy) <= 190).slice(0, 3);
                    for (const fo of near) applyStatusStacks(game, fo, "marca", 1, stOpts({ scaleByProcCoeff: false }));
                }
                if (hasRole(game.run, "estamp_dash")) {
                    for (const fo of foes) {
                        if (Math.hypot(fo.x - sx, fo.y - sy) <= 125 + (fo.radius || 16)) {
                            applyStatusStacks(game, fo, "carga", 1.8, stOpts({ scaleByProcCoeff: false }));
                        }
                    }
                }
                if (hasRole(game.run, "bruma_dash")) {
                    if (game.ship) game.ship.iFrames = Math.max(game.ship.iFrames || 0, 0.39);
                    for (const fo of foes) {
                        if (Math.hypot(fo.x - sx, fo.y - sy) <= 135 + (fo.radius || 16)) {
                            applyStatusStacks(game, fo, "bruma", 1, stOpts({ scaleByProcCoeff: false }));
                        }
                    }
                }
                const shortStacks = getChipCount(game.run, "chip_short_clock");
                if (shortStacks > 0 && game.ship) {
                    game.ship.offCd = Math.max(0, (game.ship.offCd || 0) - 0.15 * shortStacks);
                }
                return true;
            }
        });
    }

    // ---- 8 Stackable Impact Chip Hooks ----
    const missileStacks = getChipCount(run, "chip_micro_missile");
    if (missileStacks > 0) {
        registerManaged(g, "onHit", {
            id: "chip_micro_missile",
            run: (game, payload) => {
                if (!rollProcTrigger(0.18, payload.procCoeff, rng)) return false;
                const target = payload.enemy;
                if (!target) return false;
                const dmg = Math.max(4, Math.round(Math.max(payload.dmg || 16, 16) * 0.40 * missileStacks * (game.run?.damageMult || 1)));
                if (Array.isArray(game.bullets) && game.ship) {
                    const ang = Math.atan2(target.y - game.ship.y, target.x - game.ship.x);
                    game.bullets.push({
                        friendly: true,
                        isMicroMissile: true,
                        x: game.ship.x, y: game.ship.y,
                        vx: Math.cos(ang) * 440, vy: Math.sin(ang) * 440,
                        speed: 480, homingRate: 9.0, homingWide: true, homingRange: 440,
                        dmg, radius: 4.5, life: 1.8, procCoeff: 0.45,
                        procChainMask: payload.chainMask
                    });
                } else {
                    dealDmg(target, dmg, { isChainHit: true, procCoeff: 0.45, procChainMask: payload.chainMask });
                }
                return true;
            }
        });
    }

    const coilStacks = getChipCount(run, "chip_brass_coil");
    if (coilStacks > 0) {
        registerManaged(g, "onHit", {
            id: "chip_brass_coil",
            run: (game, payload) => {
                const chance = Math.min(1.0, 0.22 + (coilStacks - 1) * 0.10);
                if (!rollProcTrigger(chance, payload.procCoeff, rng)) return false;
                const res = applyStatusStacks(game, payload.enemy, "tension", 1, stOpts({
                    procCoeff: payload.procCoeff,
                    chainMask: payload.chainMask,
                    bonusJumps: Math.max(0, coilStacks - 1)
                }));
                return res.applied > 0;
            }
        });
    }

    const rustStacks = getChipCount(run, "chip_rust_edge");
    if (rustStacks > 0) {
        registerManaged(g, "onHit", {
            id: "chip_rust_edge",
            run: (game, payload) => {
                const chance = Math.min(1.0, 0.28 + (rustStacks - 1) * 0.10);
                if (!rollProcTrigger(chance, payload.procCoeff, rng)) return false;
                const res = applyStatusStacks(game, payload.enemy, "oxido", 1 + (rustStacks - 1) * 0.5, stOpts({
                    procCoeff: payload.procCoeff,
                    chainMask: payload.chainMask
                }));
                return res.applied > 0;
            }
        });
    }

    const siphonStacks = getChipCount(run, "chip_siphon");
    if (siphonStacks > 0) {
        registerManaged(g, "onKill", {
            id: "chip_siphon",
            run: (game) => {
                if ((game.run.siphonIcd || 0) > 0) return false;
                game.run.siphonIcd = 0.15;
                const heal = 1 + siphonStacks;
                game.run.hp = Math.min(game.run.maxHp, game.run.hp + heal);
                game.r2d?.spawnFloatText?.(game.ship?.x || 0, (game.ship?.y || 0) - 24, `+${heal} ♥`, "#a4f0c4", false);
                return true;
            }
        });
    }

    const burstStacks = getChipCount(run, "chip_final_burst");
    if (burstStacks > 0) {
        registerManaged(g, "onKill", {
            id: "chip_final_burst",
            run: (game, payload) => {
                const src = payload.enemy;
                if (!src) return false;
                const dmg = Math.max(1, Math.round((26 + 18 * (burstStacks - 1)) * (game.run?.damageMult || 1)));
                game.r2d?.spawnRing?.(src.x, src.y, "#ff7e98", 95);
                for (const fo of (game.enemies || [])) {
                    if (!fo || fo === src || fo.isAlly || fo.museumDisplay || fo.broken || fo.dying || fo.hp <= 0) continue;
                    if (Math.hypot(fo.x - src.x, fo.y - src.y) <= 95 + (fo.radius || 16)) {
                        dealDmg(fo, dmg, { isChainHit: true, procCoeff: 0.35, procChainMask: payload.chainMask });
                    }
                }
                return true;
            }
        });
    }
}

export function notifySkillHit(g, enemy, dmg = 0, opts = {}) {
    const run = g?.run;
    if (!run || !enemy) return;
    const stOpts = getStatusOptsForRun(g, {
        onDamage: opts.onDamage || ((t, d, o) => g.damageEnemy?.(t, d, false, 0, -1, o)),
        procCoeff: opts.procCoeff ?? 1.0,
        scaleByProcCoeff: false
    });
    if (hasRole(run, "volt_skill")) applyStatusStacks(g, enemy, "tension", 1.6, stOpts);
    if (hasRole(run, "cryo_cd")) applyStatusStacks(g, enemy, "escarcha", 1.8, stOpts);
    if (hasRole(run, "rupt_skill")) applyStatusStacks(g, enemy, "fisura", 1.6, stOpts);
    if (hasRole(run, "time_skill")) applyStatusStacks(g, enemy, "eco", 1, { ...stOpts, refDmg: Math.round(dmg * 1.1) });
    if (hasRole(run, "oxido_skill")) applyStatusStacks(g, enemy, "oxido", 2, stOpts);
    if (hasRole(run, "enlace_skill")) applyStatusStacks(g, enemy, "marca", 1, stOpts);
    if (hasRole(run, "estamp_skill")) applyStatusStacks(g, enemy, "carga", 2, stOpts);
    if (hasRole(run, "bruma_skill")) applyStatusStacks(g, enemy, "bruma", 1, stOpts);
}

export function notifyDashProc(g) {
    if (!g?.run) return 0;
    syncRunProcHooks(g);
    return emitProcEvent(g, "onDash", { procCoeff: 1.0, exemptFromProcCoeff: true });
}

export function tickRunProcTimers(g, dt, onDamage = null) {
    const run = g?.run;
    if (!run || !dt || dt <= 0) return;
    if (run.siphonIcd > 0) run.siphonIcd = Math.max(0, run.siphonIcd - dt);
    if (run.dashHasteTimer > 0) run.dashHasteTimer = Math.max(0, run.dashHasteTimer - dt);

    if (Array.isArray(run.secondFallEchoes) && run.secondFallEchoes.length > 0) {
        for (let i = run.secondFallEchoes.length - 1; i >= 0; i--) {
            const ef = run.secondFallEchoes[i];
            ef.timer -= dt;
            if (ef.timer <= 0) {
                run.secondFallEchoes.splice(i, 1);
                g.r2d?.spawnRing?.(ef.x, ef.y, "#ffe28a", 92);
                for (const fo of (g.enemies || [])) {
                    if (!fo || fo.isAlly || fo.museumDisplay || fo.broken || fo.dying || fo.hp <= 0) continue;
                    if (Math.hypot(fo.x - ef.x, fo.y - ef.y) <= 92 + (fo.radius || 16)) {
                        if (onDamage) onDamage(fo, ef.dmg, { isChainHit: true, procCoeff: 0 });
                        else g.damageEnemy?.(fo, ef.dmg, false, 0, -1, { isChainHit: true, procCoeff: 0 });
                    }
                }
            }
        }
    }
}

export function checkEnemyWallSlam(g, e, prevX, prevY, onDamage = null) {
    const st = e?.statuses;
    if (!g?.run || !st) return 0;
    const hasQuiebre = hasSyn(g.run, "syn_glacier") && st.frozenTimer > 0;
    if (st.fisura <= 0 && !hasQuiebre) return 0;
    if ((e.wallSlamIcd || 0) > 0) return 0;
    const kbSpeed = Math.hypot(e.kbX || 0, e.kbY || 0);
    if (kbSpeed < 120) return 0;
    const moved = Math.hypot(e.x - prevX, e.y - prevY);
    if (moved > 0.45 && kbSpeed > 180) return 0; // did not actually get stopped by a wall

    e.wallSlamIcd = 0.45;
    const deal = onDamage || ((t, d, o) => g.damageEnemy?.(t, d, false, 0, -1, o));
    const slamDmg = triggerWallSlam(g, e, getStatusOptsForRun(g, {
        scale: Number(g.run.slamDmgMult) || 1.0,
        onDamage: deal
    }));
    if (slamDmg <= 0) return 0;

    // Dúo: Cortocircuito (Arco + Fractura) -> 3 forced arcs + 0.4s stun
    if (hasSyn(g.run, "syn_breaker")) {
        const arcs = (g.enemies || [])
            .filter((o) => o && o !== e && !o.isAlly && !o.museumDisplay && !o.broken && !o.dying && o.hp > 0 && Math.hypot(o.x - e.x, o.y - e.y) <= 210)
            .slice(0, 3);
        const arcDmg = Math.max(12, Math.round(slamDmg * 0.45));
        for (const t of arcs) {
            t.stunTimer = Math.max(t.stunTimer || 0, 0.4);
            deal(t, arcDmg, { isChainHit: true, procCoeff: 0.25 });
            g.r2d?.spawnParticles?.(t.x, t.y, "#6ee7ff", 4, 110);
        }
    }

    // Dúo: Esquirla Ocre (Fractura + Óxido) -> consume Óxido in 85 px blast!
    if (hasSyn(g.run, "syn_ochre_shard") && st.oxido >= 1) {
        const consumed = Math.floor(st.oxido);
        st.oxido = 0;
        const burst = Math.max(16, Math.round(consumed * 14 * (Number(g.run.oxidoDmgMult) || 1)));
        g.r2d?.spawnRing?.(e.x, e.y, "#d4845a", 85);
        for (const t of (g.enemies || [])) {
            if (!t || t.isAlly || t.museumDisplay || t.broken || t.dying || t.hp <= 0) continue;
            if (Math.hypot(t.x - e.x, t.y - e.y) <= 85 + (t.radius || 16)) {
                deal(t, burst, { isChainHit: true, procCoeff: 0 });
            }
        }
    }

    // Dúo: Demolición (Fractura + Estampido) -> +2 Carga on wall slam!
    if (hasSyn(g.run, "syn_rupt_estamp")) {
        applyStatusStacks(g, e, "carga", 2, getStatusOptsForRun(g, { scaleByProcCoeff: false, onDamage: deal }));
    }

    // Dúo: Derrumbe (Fractura + Enlace) -> share 45% wall-slam dmg to linked enemies!
    if (hasSyn(g.run, "syn_rupt_enlace") && st.marcaTimer > 0) {
        const share = Math.max(12, Math.round(slamDmg * 0.45));
        for (const t of (g.enemies || [])) {
            if (!t || t === e || t.isAlly || t.museumDisplay || t.broken || t.dying || t.hp <= 0 || !(t.statuses?.marcaTimer > 0)) continue;
            deal(t, share, { isChainHit: true, procCoeff: 0 });
        }
    }

    // Dúo: Quiebre (Escarcha + Fractura) -> radial 90 px shock on frozen slam
    if (hasQuiebre) {
        g.r2d?.spawnRing?.(e.x, e.y, "#a5c8ff", 90);
        const shock = Math.max(14, Math.round(slamDmg * 0.6));
        for (const t of (g.enemies || [])) {
            if (!t || t === e || t.isAlly || t.museumDisplay || t.broken || t.dying || t.hp <= 0) continue;
            if (Math.hypot(t.x - e.x, t.y - e.y) <= 90 + (t.radius || 16)) {
                deal(t, shock, { isChainHit: true, procCoeff: 0 });
            }
        }
    }
    return slamDmg;
}
