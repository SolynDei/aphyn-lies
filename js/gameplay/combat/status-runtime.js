// Pure DOM-free Floating Status Runtime (v1: Tensión, Escarcha, Fisura, Eco, Óxido)
// Respects procCoeff scaling, ICDs, boss caps & anti-recursion chain masks!

import { STATUS_EFFECTS } from "../../data/status-effects.js";
import { clampProcCoeff, canTriggerProc, forkProcChainMask } from "./proc-engine.js";

function isBossEntity(e) {
    const k = e?.kind || "";
    return Boolean(
        k === "chess_boss"
        || k === "theater_princess"
        || k === "deux_boss"
        || k === "aphyl"
        || k.startsWith("princess_")
    );
}

function isEliteEntity(e) {
    const k = e?.kind || "";
    return Boolean(!isBossEntity(e) && (e?.bossTitle || e?.isRealityElite || k.includes("miniboss") || k.endsWith("_boss")));
}

function isValidTarget(e) {
    return Boolean(e && !e.isAlly && !e.museumDisplay && !e.broken && !e.dying && !e.invuln && e.hp > 0);
}

export function ensureEnemyStatuses(e) {
    if (!e || typeof e !== "object") return null;
    if (!e.statuses || typeof e.statuses !== "object") {
        e.statuses = {
            tension: 0,
            escarcha: 0,
            fisura: 0,
            oxido: 0,
            fisuraTimer: 0,
            escarchaDecayDelay: 0,
            oxidoTimer: 0,
            oxidoTickAccum: 0,
            tensionIcd: 0,
            frozenTimer: 0,
            freezeImmunity: 0,
            vulnTimer: 0,
            marcaTimer: 0,
            carga: 0,
            cargaIcd: 0,
            brumaTimer: 0,
            pendingEchoes: []
        };
    }
    return e.statuses;
}

export function getStatusSpeedMult(e) {
    const st = e?.statuses;
    if (!st) return 1.0;
    if (st.frozenTimer > 0) return 0;
    let mult = 1.0;
    if (st.escarcha > 0) {
        const cfg = STATUS_EFFECTS.escarcha;
        const cap = isBossEntity(e) ? cfg.bossMaxSlow : cfg.maxSlow;
        const slow = Math.min(cap, st.escarcha * cfg.slowPerStack);
        mult *= Math.max(0.25, 1.0 - slow);
    }
    if (st.brumaTimer > 0) {
        const bCfg = STATUS_EFFECTS.bruma;
        mult *= 1.0 - (isBossEntity(e) ? bCfg.bossSlowAmt : bCfg.slowAmt);
    }
    return mult;
}

export function getStatusDamageTakenMult(e, opts = {}) {
    const st = e?.statuses;
    if (!st) return 1.0;
    let mult = 1.0;
    if (st.vulnTimer > 0) mult += STATUS_EFFECTS.escarcha.vulnBonus;
    if (st.brumaTimer > 0) {
        mult += STATUS_EFFECTS.bruma.vulnBonus;
        if (opts?.blizzard && st.escarcha > 0) mult += 0.15; // Ventisca (Escarcha + Bruma)
    }
    if (st.oxido > 0) {
        const cfg = STATUS_EFFECTS.oxido;
        const stacks = Math.floor(st.oxido);
        const rateMult = (opts?.dryRust && (st.escarcha > 0 || st.frozenTimer > 0)) ? 2.0 : 1.0;
        mult += Math.min(cfg.maxVulnBonus, stacks * cfg.vulnPerStack * rateMult);
    }
    return mult;
}

export function applyStatusStacks(g, e, statusId, rawAmount = 1, opts = {}) {
    if (!isValidTarget(e) || !STATUS_EFFECTS[statusId]) return { applied: 0, triggered: false };
    const cfg = STATUS_EFFECTS[statusId];
    const st = ensureEnemyStatuses(e);
    const coeff = opts.scaleByProcCoeff === false ? 1.0 : clampProcCoeff(opts.procCoeff ?? 1.0);
    const amount = Math.max(0, Number(rawAmount) * coeff);
    if (amount <= 0) return { applied: 0, triggered: false };

    const zone = Math.max(1, Math.min(3, Math.floor(Number(opts.zone ?? g?.roomState?.floor) || 1)));
    const chainMask = opts.chainMask || null;
    const applyDmg = typeof opts.onDamage === "function" ? opts.onDamage : null;

    if (statusId === "tension") {
        st.tension = Math.min(cfg.maxStacks, st.tension + amount);
        if (st.tension >= cfg.triggerAt && st.tensionIcd <= 0 && canTriggerProc(chainMask, "status_tension")) {
            st.tension = Math.max(0, st.tension - cfg.consumeOnTrigger);
            st.tensionIcd = cfg.icdSec;
            const dischargeDmg = Math.max(1, Math.round((cfg.dischargeBaseByZone[zone] || 28) * (g?.run?.damageMult || 1) * (opts.stormVeil && st.brumaTimer > 0 ? 1.35 : 1.0)));
            const nextMask = forkProcChainMask(chainMask, "status_tension");
            g?.r2d?.spawnRing?.(e.x, e.y, cfg.color, 64);
            g?.audio?.playSfx?.("volt_arc");
            if (applyDmg) {
                applyDmg(e, dischargeDmg, { isChainHit: true, procCoeff: cfg.secondaryProcCoeff, procChainMask: nextMask });
            }
            const maxRange = cfg.jumpRange + Math.max(0, Number(opts.jumpRangeBonus) || 0);
            const maxJumps = cfg.baseJumps + Math.max(0, Math.floor(opts.bonusJumps || 0));
            const nearby = (g?.enemies || [])
                .filter((o) => o && o !== e && isValidTarget(o) && Math.hypot(o.x - e.x, o.y - e.y) <= maxRange)
                .sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y))
                .slice(0, maxJumps);
            if (applyDmg && nearby.length > 0) {
                for (let idx = 0; idx < nearby.length; idx++) {
                    const target = nearby[idx];
                    const keepFull = idx === 0 && opts.noFirstJumpLoss && target.statuses?.escarcha > 0;
                    const arcDmg = Math.max(1, Math.round(dischargeDmg * (keepFull ? 1.0 : cfg.jumpDmgRatio)));
                    g?.r2d?.spawnParticles?.(target.x, target.y, cfg.color, 3, 95);
                    applyDmg(target, arcDmg, { isChainHit: true, procCoeff: cfg.secondaryProcCoeff, procChainMask: nextMask });
                    if (opts.acidSpark) {
                        applyStatusStacks(g, target, "oxido", 1, { ...opts, procCoeff: 1.0, scaleByProcCoeff: false, chainMask: nextMask });
                    }
                    if (opts.sharedArc) {
                        applyStatusStacks(g, target, "marca", 1, { ...opts, procCoeff: 1.0, scaleByProcCoeff: false, chainMask: nextMask });
                    }
                }
            }
            return { applied: amount, triggered: true, dischargeDmg, jumps: nearby.length };
        }
        return { applied: amount, triggered: false };
    }

    if (statusId === "escarcha") {
        st.escarcha = Math.min(cfg.maxStacks, st.escarcha + amount);
        st.escarchaDecayDelay = cfg.decayDelaySec;
        if (st.escarcha >= cfg.triggerAt) {
            st.vulnTimer = Math.max(st.vulnTimer, cfg.vulnDurSec);
            if (!isBossEntity(e) && st.freezeImmunity <= 0) {
                st.frozenTimer = Math.max(st.frozenTimer, cfg.freezeDurSec);
                st.freezeImmunity = cfg.freezeDurSec + cfg.freezeImmunitySec;
                st.escarcha = 0;
                g?.r2d?.spawnRing?.(e.x, e.y, cfg.color, 48);
                return { applied: amount, triggered: true, frozen: true };
            }
            st.escarcha = Math.max(0, st.escarcha - 1.5);
            return { applied: amount, triggered: true, frozen: false };
        }
        return { applied: amount, triggered: false };
    }

    if (statusId === "fisura") {
        st.fisura = Math.min(cfg.maxStacks, st.fisura + amount);
        st.fisuraTimer = cfg.durationSec;
        return { applied: amount, triggered: false };
    }

    if (statusId === "eco") {
        if (!canTriggerProc(chainMask, "status_eco")) return { applied: 0, triggered: false };
        if (st.pendingEchoes.length >= cfg.maxPendingPerEnemy) return { applied: 0, triggered: false };
        const refDmg = Math.max(1, Number(opts.refDmg) || 0);
        const zeroClockHit = Boolean(opts.zeroClock && (st.escarcha > 0 || st.frozenTimer > 0));
        const echoMult = (Number(opts.echoDmgMult) || 1.0) * (zeroClockHit ? 1.30 : 1.0);
        const echoDmg = Math.max(1, Math.round(refDmg * cfg.dmgRatio * echoMult));
        const nextMask = forkProcChainMask(chainMask, "status_eco");
        if (zeroClockHit && applyDmg) {
            g?.r2d?.spawnParticles?.(e.x, e.y, STATUS_EFFECTS.escarcha.color, 5, 110);
            applyDmg(e, echoDmg, { isChainHit: true, procCoeff: cfg.secondaryProcCoeff, procChainMask: nextMask });
            if (opts.paradoxLoop && st.tension > 0) {
                applyStatusStacks(g, e, "tension", 1, { ...opts, scaleByProcCoeff: false, chainMask: nextMask });
            }
            if (opts.rustEcho) {
                applyStatusStacks(g, e, "oxido", 1, { ...opts, scaleByProcCoeff: false, chainMask: nextMask });
            }
            return { applied: 1, triggered: true, echoDmg, instant: true };
        }
        st.pendingEchoes.push({
            timer: Math.max(0.05, Number(opts.delaySec ?? cfg.delaySec)),
            dmg: echoDmg,
            procCoeff: cfg.secondaryProcCoeff,
            chainMask: nextMask,
            paradoxLoop: Boolean(opts.paradoxLoop),
            rustEcho: Boolean(opts.rustEcho)
        });
        return { applied: 1, triggered: true, echoDmg };
    }

    if (statusId === "oxido") {
        const cap = isBossEntity(e) ? cfg.maxStacksBoss : cfg.maxStacksCommon;
        st.oxido = Math.min(cap, st.oxido + amount);
        st.oxidoTimer = cfg.durationSec * Math.max(0.5, Math.min(2.0, coeff));
        return { applied: amount, triggered: false };
    }

    if (statusId === "marca") {
        st.marcaTimer = cfg.durationSec;
        return { applied: 1, triggered: true };
    }

    if (statusId === "carga") {
        st.carga = Math.min(cfg.maxStacks, st.carga + amount);
        if (st.carga >= cfg.triggerAt && st.cargaIcd <= 0 && canTriggerProc(chainMask, "status_carga")) {
            st.carga = 0;
            st.cargaIcd = cfg.icdSec;
            const radius = Math.round(cfg.blastRadius * (Number(opts.blastRadiusMult) || 1.0));
            const base = (cfg.blastBaseByZone[zone] || 36) * (g?.run?.damageMult || 1) * (Number(opts.blastDmgMult) || 1.0);
            const blastDmg = Math.max(1, Math.round(base));
            const nextMask = forkProcChainMask(chainMask, "status_carga");
            g?.r2d?.spawnRing?.(e.x, e.y, cfg.color, radius);
            g?.r2d?.spawnParticles?.(e.x, e.y, cfg.color, 10, 180);
            g?.audio?.playSfx?.("explode");
            const hits = [];
            for (const t of (g?.enemies || [])) {
                if (!t || !isValidTarget(t)) continue;
                if (Math.hypot(t.x - e.x, t.y - e.y) <= radius + (t.radius || 16)) {
                    hits.push(t);
                    if (applyDmg) {
                        applyDmg(t, blastDmg, { isChainHit: true, procCoeff: cfg.secondaryProcCoeff, procChainMask: nextMask });
                    }
                    if (opts.frostShard && t.statuses?.escarcha > 0) {
                        applyStatusStacks(g, t, "escarcha", 1.5, { ...opts, scaleByProcCoeff: false, chainMask: nextMask });
                    }
                    if (opts.ochreShrapnel) {
                        applyStatusStacks(g, t, "oxido", 2, { ...opts, scaleByProcCoeff: false, chainMask: nextMask });
                    }
                    if (opts.smokeGrenade) {
                        applyStatusStacks(g, t, "bruma", 1, { ...opts, scaleByProcCoeff: false, chainMask: nextMask });
                    }
                    if (opts.aftershock) {
                        applyStatusStacks(g, t, "eco", 1, { ...opts, refDmg: Math.round(blastDmg * 1.15), scaleByProcCoeff: false, chainMask: nextMask });
                    }
                }
            }
            if (opts.thunder && applyDmg) {
                const arcs = (g?.enemies || []).filter((o) => o && o !== e && isValidTarget(o) && Math.hypot(o.x - e.x, o.y - e.y) <= 200).slice(0, 2);
                for (const a of arcs) {
                    applyDmg(a, Math.max(8, Math.round(blastDmg * 0.45)), { isChainHit: true, procCoeff: 0, procChainMask: nextMask });
                }
            }
            return { applied: amount, triggered: true, blastDmg, hitCount: hits.length };
        }
        return { applied: amount, triggered: false };
    }

    if (statusId === "bruma") {
        st.brumaTimer = cfg.durationSec;
        return { applied: 1, triggered: true };
    }

    return { applied: 0, triggered: false };
}

export function triggerWallSlam(g, e, opts = {}) {
    if (!isValidTarget(e)) return 0;
    const cfg = STATUS_EFFECTS.fisura;
    const zone = Math.max(1, Math.min(3, Math.floor(Number(opts.zone ?? g?.roomState?.floor) || 1)));
    const scale = Math.max(0.1, Number(opts.scale) || 1.0);
    let rawDmg;
    if (isBossEntity(e)) {
        rawDmg = cfg.bossFlatByZone[zone] || 90;
    } else if (isEliteEntity(e)) {
        rawDmg = Math.min(cfg.eliteDmgCap, Math.round((e.maxHp || 100) * cfg.elitePctMaxHp));
    } else {
        rawDmg = Math.round(cfg.slamBaseDmg + (e.maxHp || 100) * cfg.slamPctMaxHp);
    }
    const finalDmg = Math.max(1, Math.round(rawDmg * scale));
    g?.r2d?.spawnRing?.(e.x, e.y, cfg.color, 58);
    g?.r2d?.spawnFloatText?.(e.x, e.y - (e.radius || 16) - 12, `CHOQUE -${finalDmg}`, cfg.color, true);
    if (typeof opts.onDamage === "function") {
        opts.onDamage(e, finalDmg, { isChainHit: true, procCoeff: 0, procChainMask: forkProcChainMask(opts.chainMask, "status_fisura_slam") });
    }
    if (e.statuses) e.statuses.fisura = Math.max(0, e.statuses.fisura - 1);
    return finalDmg;
}

export function tickEnemyStatuses(g, e, dt, opts = {}) {
    const st = e?.statuses;
    if (!st || !dt || dt <= 0) return;
    const safeDt = Math.min(0.1, dt);
    const applyDmg = typeof opts.onDamage === "function" ? opts.onDamage : null;
    const zone = Math.max(1, Math.min(3, Math.floor(Number(opts.zone ?? g?.roomState?.floor) || 1)));

    if (st.tensionIcd > 0) st.tensionIcd = Math.max(0, st.tensionIcd - safeDt);
    if (st.cargaIcd > 0) st.cargaIcd = Math.max(0, st.cargaIcd - safeDt);
    if (st.frozenTimer > 0) st.frozenTimer = Math.max(0, st.frozenTimer - safeDt);
    if (st.freezeImmunity > 0) st.freezeImmunity = Math.max(0, st.freezeImmunity - safeDt);
    if (st.vulnTimer > 0) st.vulnTimer = Math.max(0, st.vulnTimer - safeDt);
    if (st.marcaTimer > 0) st.marcaTimer = Math.max(0, st.marcaTimer - safeDt);
    if (st.brumaTimer > 0) st.brumaTimer = Math.max(0, st.brumaTimer - safeDt);

    if (st.fisuraTimer > 0) {
        st.fisuraTimer = Math.max(0, st.fisuraTimer - safeDt);
        if (st.fisuraTimer <= 0) st.fisura = 0;
    }

    if (st.escarcha > 0) {
        if (st.escarchaDecayDelay > 0) {
            st.escarchaDecayDelay = Math.max(0, st.escarchaDecayDelay - safeDt);
        } else {
            st.escarcha = Math.max(0, st.escarcha - STATUS_EFFECTS.escarcha.decayRatePerSec * safeDt);
        }
    }

    // Tick Óxido DoT (every 0.5s while active)
    if (st.oxido > 0 && st.oxidoTimer > 0) {
        const cfg = STATUS_EFFECTS.oxido;
        st.oxidoTimer = Math.max(0, st.oxidoTimer - safeDt);
        st.oxidoTickAccum += safeDt;
        if (st.oxidoTickAccum >= cfg.tickIntervalSec) {
            st.oxidoTickAccum -= cfg.tickIntervalSec;
            const stacks = Math.max(1, Math.floor(st.oxido));
            const acidFogMult = opts?.acidFog && st.brumaTimer > 0 ? 1.30 : 1.0;
            const dotMult = Math.max(0.5, Number(opts.oxidoDmgMult) || 1.0) * acidFogMult;
            const dotDmg = Math.max(1, Math.round(stacks * (cfg.dmgPerStackByZone[zone] || 6) * dotMult));
            if (applyDmg && isValidTarget(e)) {
                applyDmg(e, dotDmg, { isChainHit: true, procCoeff: 0 });
            }
            if (opts?.plague && st.marcaTimer > 0) {
                for (const o of (g?.enemies || [])) {
                    if (o && o !== e && isValidTarget(o) && o.statuses?.marcaTimer > 0) {
                        applyStatusStacks(g, o, "oxido", 1, { ...opts, scaleByProcCoeff: false });
                    }
                }
            }
        }
        if (st.oxidoTimer <= 0) {
            st.oxido = 0;
            st.oxidoTickAccum = 0;
        }
    }

    // Fire due Vigilia Eco marks
    if (st.pendingEchoes.length > 0) {
        for (let i = st.pendingEchoes.length - 1; i >= 0; i--) {
            const echo = st.pendingEchoes[i];
            echo.timer -= safeDt;
            if (echo.timer <= 0) {
                st.pendingEchoes.splice(i, 1);
                if (applyDmg && isValidTarget(e)) {
                    g?.r2d?.spawnParticles?.(e.x, e.y, STATUS_EFFECTS.eco.color, 4, 90);
                    applyDmg(e, echo.dmg, {
                        isChainHit: true,
                        procCoeff: echo.procCoeff,
                        procChainMask: echo.chainMask
                    });
                    if (echo.paradoxLoop && st.tension > 0) {
                        applyStatusStacks(g, e, "tension", 1, { ...opts, scaleByProcCoeff: false, chainMask: echo.chainMask });
                    }
                    if (echo.rustEcho) {
                        applyStatusStacks(g, e, "oxido", 1, { ...opts, scaleByProcCoeff: false, chainMask: echo.chainMask });
                    }
                }
            }
        }
    }
}
