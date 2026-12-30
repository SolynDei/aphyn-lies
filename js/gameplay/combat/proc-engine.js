// Pure DOM-free Proc Engine (Risk of Rain 2-inspired procCoeff, procChainMask & Event Hooks)
// Supports controlled multi-hop proc chains (e.g. Hit -> Arco -> Micro-misil -> Óxido)
// while mathematically guaranteeing ZERO infinite self-recursion!

export const MIN_PROC_COEFF = 0.20;
export const MAX_PROC_COEFF = 3.00;
export const PROC_EVENTS = ["onHit", "onKill", "onDash", "onParry"];

export function clampProcCoeff(val, { allowZero = true } = {}) {
    const num = Number(val);
    if (!Number.isFinite(num)) return 1.0;
    if (allowZero && num <= 0) return 0;
    return Math.max(MIN_PROC_COEFF, Math.min(MAX_PROC_COEFF, num));
}

export function computeEffectiveProcChance(baseChance, procCoeff = 1.0) {
    const b = Math.max(0, Number(baseChance) || 0);
    const c = clampProcCoeff(procCoeff);
    if (b <= 0 || c <= 0) return 0;
    return Math.min(1.0, b * c);
}

export function rollProcTrigger(baseChance, procCoeff = 1.0, rng = Math.random) {
    const p = computeEffectiveProcChance(baseChance, procCoeff);
    if (p <= 0) return false;
    if (p >= 1) return true;
    return rng() < p;
}

// Allows high procCoeff attacks (>1.0, e.g. Saphyros tip 3.0) to guarantee extra stacks cleanly!
export function computeProcCount(baseChance, procCoeff = 1.0, rng = Math.random) {
    const b = Math.max(0, Number(baseChance) || 0);
    const c = clampProcCoeff(procCoeff);
    if (b <= 0 || c <= 0) return 0;
    const expected = b * c;
    const guaranteed = Math.floor(expected);
    const rem = expected - guaranteed;
    return guaranteed + (rem > 0 && rng() < rem ? 1 : 0);
}

// Immutable-style chain mask so sibling hops share ancestry safely without cross-polluting!
export function createProcChainMask(initialIds = null) {
    const mask = new Set();
    if (initialIds) {
        for (const id of initialIds) {
            if (typeof id === "string" && id) mask.add(id);
        }
    }
    return mask;
}

export function canTriggerProc(chainMask, procId) {
    if (!procId || typeof procId !== "string") return false;
    if (!chainMask) return true;
    return !chainMask.has(procId);
}

export function forkProcChainMask(chainMask, procId) {
    const next = new Set(chainMask || undefined);
    if (procId) next.add(procId);
    return next;
}

// Per-game hook registry (keeps unit tests isolated and avoids module-level leaks!)
export function ensureProcRegistry(g) {
    if (!g || typeof g !== "object") return { onHit: [], onKill: [], onDash: [], onParry: [] };
    if (!g._procHooks || typeof g._procHooks !== "object") {
        g._procHooks = { onHit: [], onKill: [], onDash: [], onParry: [] };
    }
    return g._procHooks;
}

export function registerProcHook(g, eventName, hook) {
    if (!PROC_EVENTS.includes(eventName) || !hook?.id || typeof hook.run !== "function") return false;
    const reg = ensureProcRegistry(g);
    const list = reg[eventName];
    const existingIdx = list.findIndex((h) => h.id === hook.id);
    if (existingIdx >= 0) list[existingIdx] = hook;
    else list.push(hook);
    return true;
}

export function clearProcHooks(g) {
    if (!g) return;
    g._procHooks = { onHit: [], onKill: [], onDash: [], onParry: [] };
}

export function emitProcEvent(g, eventName, payload = {}) {
    if (!g?._procHooks || !PROC_EVENTS.includes(eventName)) return 0;
    const hooks = g._procHooks[eventName];
    if (!Array.isArray(hooks) || hooks.length === 0) return 0;

    const procCoeff = clampProcCoeff(payload.procCoeff ?? 1.0);
    const exempt = eventName === "onKill" || eventName === "onParry" || Boolean(payload.exemptFromProcCoeff);
    if (!exempt && procCoeff <= 0) return 0;

    const chainMask = payload.chainMask || createProcChainMask();
    let fired = 0;

    for (const h of hooks) {
        if (!canTriggerProc(chainMask, h.id)) continue;
        const nextMask = forkProcChainMask(chainMask, h.id);
        const didFire = h.run(g, {
            ...payload,
            procCoeff: exempt ? 1.0 : procCoeff,
            chainMask: nextMask
        });
        if (didFire) fired++;
    }
    return fired;
}
