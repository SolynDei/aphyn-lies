// Pure Data-Driven Status Effects Registry & Weapon/Skill Proc Coefficients (100% DOM-free)
// v2 (Nivel 5A) expands to all 8 distinct states: Tensión, Escarcha, Fisura, Eco, Óxido, Marca (Enlace), Carga (Estampido), Bruma.

export const STATUS_EFFECT_IDS = ["tension", "escarcha", "fisura", "eco", "oxido", "marca", "carga", "bruma"];

export const STATUS_EFFECTS = {
    tension: {
        id: "tension",
        family: "volt",
        label: "TENSIÓN",
        color: "#6ee7ff",
        maxStacks: 3.0,
        triggerAt: 3.0,
        consumeOnTrigger: 2.0,
        icdSec: 0.25,
        jumpRange: 170,
        baseJumps: 2,
        jumpDmgRatio: 0.30,
        dischargeBaseByZone: [0, 28, 42, 62],
        secondaryProcCoeff: 0.25
    },
    escarcha: {
        id: "escarcha",
        family: "cryo",
        label: "ESCARCHA",
        color: "#a5c8ff",
        maxStacks: 3.0,
        triggerAt: 3.0,
        slowPerStack: 0.18,
        maxSlow: 0.45,
        bossMaxSlow: 0.30,
        freezeDurSec: 0.65,
        freezeImmunitySec: 2.0,
        vulnDurSec: 1.6,
        vulnBonus: 0.25,
        decayDelaySec: 3.2,
        decayRatePerSec: 0.75
    },
    fisura: {
        id: "fisura",
        family: "ruptura",
        label: "FISURA",
        color: "#ffb36b",
        maxStacks: 3.0,
        durationSec: 4.5,
        slamBaseDmg: 22,
        slamPctMaxHp: 0.12,
        elitePctMaxHp: 0.06,
        eliteDmgCap: 220,
        bossFlatByZone: [0, 90, 150, 260]
    },
    eco: {
        id: "eco",
        family: "tiempo",
        label: "ECO",
        color: "#ffe28a",
        delaySec: 0.45,
        dmgRatio: 0.35,
        maxPendingPerEnemy: 2,
        secondaryProcCoeff: 0.30
    },
    oxido: {
        id: "oxido",
        family: "oxido",
        label: "ÓXIDO",
        color: "#d4845a",
        maxStacksCommon: 30,
        maxStacksBoss: 20,
        durationSec: 4.0,
        tickIntervalSec: 0.50,
        dmgPerStackByZone: [0, 6, 10, 15],
        vulnPerStack: 0.02,
        maxVulnBonus: 0.30
    },
    marca: {
        id: "marca",
        family: "enlace",
        label: "ENLACE",
        color: "#e879f9",
        durationSec: 6.0,
        linkRange: 210,
        maxLinks: 3,
        shareRatio: 0.30,
        bossShareRatio: 0.15
    },
    carga: {
        id: "carga",
        family: "estampido",
        label: "CARGA",
        color: "#fb923c",
        maxStacks: 3.0,
        triggerAt: 3.0,
        icdSec: 0.35,
        blastRadius: 110,
        blastBaseByZone: [0, 36, 58, 86],
        secondaryProcCoeff: 0.30
    },
    bruma: {
        id: "bruma",
        family: "bruma",
        label: "BRUMA",
        color: "#c8a0ff",
        durationSec: 5.0,
        slowAmt: 0.22,
        bossSlowAmt: 0.12,
        vulnBonus: 0.20
    }
};

// Proc Coefficients (Risk of Rain 2 model, clamped to [0.20, 3.00] for player attacks; 0.0 for non-proc damage).
export const WEAPON_PROC_COEFFS = {
    pulse: 0.75,
    shotgun: 0.28, // per pellet (5 * 0.28 = 1.40 point-blank!)
    shotgun_slug: 1.60,
    lance_min: 1.00,
    lance_max: 2.20,
    pod: 0.35,
    katana: 0.85,
    katana_wave: 0.65,
    scarf: 1.00,
    scarf_max: 2.40,
    scarf_reflect: 1.50,
    saphyros: 1.40,
    saphyros_tip: 3.00,
    saphyros_relay: 0.25,
    interceptor: 0.24,
    interceptor_aphem: 0.45,
    interceptor_m2: 1.50
};

export const WEAPON_CD_COEFFS = {
    pulse: 0.80,
    shotgun: 0.35,
    lance: 1.45,
    pod: 0.42,
    katana: 1.15,
    scarf: 1.25,
    saphyros: 2.20,
    interceptor: 0.30
};

export const SKILL_PROC_COEFFS = {
    dash: 0.60,
    railgun: 1.60,
    shield: 1.00,
    flare: 0.50,
    greatsword: 2.00,
    greatsword_full: 2.60,
    emp: 1.40,
    chrono: 0.80
};

export function getWeaponProcCoeff(weaponId, variant = null) {
    if (variant && Object.prototype.hasOwnProperty.call(WEAPON_PROC_COEFFS, variant)) {
        return WEAPON_PROC_COEFFS[variant];
    }
    return WEAPON_PROC_COEFFS[weaponId] ?? 1.0;
}

export function getSkillProcCoeff(skillId, variant = null) {
    if (variant && Object.prototype.hasOwnProperty.call(SKILL_PROC_COEFFS, variant)) {
        return SKILL_PROC_COEFFS[variant];
    }
    return SKILL_PROC_COEFFS[skillId] ?? 1.0;
}

export function getLanceProcCoeff(charge = 0.5) {
    const c = Math.max(0, Math.min(1, Number(charge) || 0));
    return WEAPON_PROC_COEFFS.lance_min + (WEAPON_PROC_COEFFS.lance_max - WEAPON_PROC_COEFFS.lance_min) * c;
}
