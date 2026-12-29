// Pure DOM-free Boon Rarities, Thematic Families, Synergies & Exclusive Weapon Upgrade Branches
// Inspired by Hades 1/2 (Daedalus Hammer + Gods + Duos) & 20 Minutes Till Dawn (completed trees exit the pool).

import { WEAPONS_REGISTRY, SKILLS_REGISTRY } from "./catalog.js";

export const RARITIES = {
    common:  { id: "common",  label: "COMÚN",        color: "#dad4bb", mult: 1.0,  weight: 54 },
    rare:    { id: "rare",    label: "RARO",         color: "#6ee7ff", mult: 1.38, weight: 30 },
    epic:    { id: "epic",    label: "ÉPICO",        color: "#c084fc", mult: 1.78, weight: 16 },
    synergy: { id: "synergy", label: "SINERGIA",     color: "#ffe28a", mult: 1.0,  weight: 0  },
    hammer:  { id: "hammer",  label: "RAMA ARMA",    color: "#ffb36b", mult: 1.0,  weight: 0  },
    lunar:   { id: "lunar",   label: "MEJORA LUNAR", color: "#9ce6f2", mult: 1.0,  weight: 0  }
};

export const WEAPON_TREES = {
    pulse: [
        {
            id: "pulse_calib", weaponId: "pulse", branch: "A",
            title: "Ráfaga Calibrada",
            tag: "RAMA A · PULSO",
            desc: "Dispara +2 proyectiles en abanico cerrado, reduce casi toda la dispersión y da +18% chance de crítico.",
            apply(run) { run.weaponMod = "pulse_calib"; }
        },
        {
            id: "pulse_ricochet", weaponId: "pulse", branch: "B",
            title: "Pulso de Rebote",
            tag: "RAMA B · PULSO",
            desc: "Tus disparos rebotan hasta 2 veces en muros y ganan +22% de daño en cada rebote.",
            apply(run) { run.weaponMod = "pulse_ricochet"; }
        }
    ],
    shotgun: [
        {
            id: "shotgun_slug", weaponId: "shotgun", branch: "A",
            title: "Cañón Concentrado",
            tag: "RAMA A · ESCOPETA",
            desc: "Une los fragmentos en 1 proyectil colosal (+180% daño, más velocidad y +2 perforación).",
            apply(run) { run.weaponMod = "shotgun_slug"; }
        },
        {
            id: "shotgun_double", weaponId: "shotgun", branch: "B",
            title: "Descarga Dual",
            tag: "RAMA B · ESCOPETA",
            desc: "Además del abanico frontal, dispara una descarga defensiva corta hacia atrás al mismo tiempo.",
            apply(run) { run.weaponMod = "shotgun_double"; }
        }
    ],
    lance: [
        {
            id: "lance_volt", weaponId: "lance", branch: "A",
            title: "Estocada Carmesí",
            tag: "RAMA A · LANZA",
            desc: "Carga un 32% más rápido y el tridente aplica +28% más daño y acumulación de Hemorragia.",
            apply(run) { run.weaponMod = "lance_volt"; }
        },
        {
            id: "lance_orbit", weaponId: "lance", branch: "B",
            title: "Tridente del Augurio",
            tag: "RAMA B · LANZA",
            desc: "Tridente más grande con +2 perforación y explosiones de sangre un +40% más amplias.",
            apply(run) { run.weaponMod = "lance_orbit"; }
        }
    ],
    katana: [
        {
            id: "katana_counter", weaponId: "katana", branch: "A",
            title: "Contragolpe",
            tag: "RAMA A · CONTRATO",
            desc: "Cada bala enemiga que rompes carga tu filo: el siguiente tajo pega +45% de daño crítico.",
            apply(run) { run.weaponMod = "katana_counter"; }
        },
        {
            id: "katana_crescent", weaponId: "katana", branch: "B",
            title: "Media Luna",
            tag: "RAMA B · CONTRATO",
            desc: "Cada tajo lanza automáticamente una onda cortante larga que cruza la habitación y atraviesa enemigos.",
            apply(run) { run.weaponMod = "katana_crescent"; }
        }
    ],
    pod: [
        {
            id: "pod_overclock", weaponId: "pod", branch: "A",
            title: "Sobrecarga Rápida",
            tag: "RAMA A · POD 9J",
            desc: "Hackea un 80% más rápido y aumenta el daño de tus proyectiles de Pod un +18%.",
            apply(run) { run.weaponMod = "pod_overclock"; run.damageMult += 0.08; }
        },
        {
            id: "pod_swarm", weaponId: "pod", branch: "B",
            title: "Ráfaga 9J",
            tag: "RAMA B · POD 9J",
            desc: "Tu Pod dispara un +55% más seguido (uno tras otro) y cada dardo pega +20% más fuerte.",
            apply(run) { run.weaponMod = "pod_swarm"; }
        }
    ],
    saphyros: [
        {
            id: "saphyros_twin", weaponId: "saphyros", branch: "A",
            title: "Lente de Zafiro Gemelo",
            tag: "RAMA A · SAPHYROS",
            desc: "Tras cada disparo, un eco óptico cruzado en X corta 0.24s después (62% daño) y ensancha +35% la ventana perfecta de recarga.",
            apply(run) { run.weaponMod = "saphyros_twin"; }
        },
        {
            id: "saphyros_relay", weaponId: "saphyros", branch: "B",
            title: "Frecuencia de Relé",
            tag: "RAMA B · SAPHYROS",
            desc: "La línea cortada permanece sobrecalentada 0.75s dañando a quien la cruce. Recarga Perfecta garantiza crítico y +40% longitud.",
            apply(run) { run.weaponMod = "saphyros_relay"; }
        }
    ],
    scarf: [
        {
            id: "scarf_bastion", weaponId: "scarf", branch: "A",
            title: "Guardia Eterna",
            tag: "RAMA A · BUFANDA REAL",
            desc: "Amplía la ventana de Parry Perfecto (+0.06s), los bloqueos normales dan un escudo breve y devuelven ondas al atacante.",
            apply(run) { run.weaponMod = "scarf_bastion"; }
        },
        {
            id: "scarf_judgment", weaponId: "scarf", branch: "B",
            title: "Juicio Carmesí",
            tag: "RAMA B · BUFANDA REAL",
            desc: "+2 Cargas Reales máximas, la Liberación Real ensancha su arco y cada carga acumulada suma +30% de daño.",
            apply(run) { run.weaponMod = "scarf_judgment"; }
        }
    ]
};

export const SKILL_TREES = {
    dash: [
        {
            id: "dash_afterimage", skillId: "dash", branch: "A",
            title: "Estela Criogénica",
            tag: "LUNAR · DASH",
            desc: "Al impulsarte liberas una onda criogénica que daña enemigos cercanos y reduce -20% el enfriamiento.",
            apply(run) {
                run.skillMod = "dash_afterimage";
                run.offCdMult = (run.offCdMult || 1) * 0.80;
            }
        },
        {
            id: "dash_phase", skillId: "dash", branch: "B",
            title: "Fase Deslizante",
            tag: "LUNAR · DASH",
            desc: "+0.20s de invulnerabilidad, impulso más largo y borras balas enemigas al atravesarlas.",
            apply(run) {
                run.skillMod = "dash_phase";
                run.shieldDurBonus = (run.shieldDurBonus || 0) + 0.15;
            }
        }
    ],
    railgun: [
        {
            id: "rail_wide", skillId: "railgun", branch: "A",
            title: "Haz Espectral",
            tag: "LUNAR · RAILGUN",
            desc: "El haz se ensancha a 32px de impacto y gana +35% de daño de habilidad.",
            apply(run) { run.skillMod = "rail_wide"; }
        },
        {
            id: "rail_echo", skillId: "railgun", branch: "B",
            title: "Haz Doble",
            tag: "LUNAR · RAILGUN",
            desc: "Dispara dos haces paralelos simultáneos y reduce -18% el enfriamiento.",
            apply(run) {
                run.skillMod = "rail_echo";
                run.offCdMult = (run.offCdMult || 1) * 0.82;
            }
        }
    ],
    shield: [
        {
            id: "shield_nova", skillId: "shield", branch: "A",
            title: "Estallido de Fase",
            tag: "LUNAR · ESCUDO",
            desc: "Al activarse libera una onda expansiva que daña y repele enemigos cercanos.",
            apply(run) { run.skillMod = "shield_nova"; }
        },
        {
            id: "shield_reflect", skillId: "shield", branch: "B",
            title: "Espejo Cuántico",
            tag: "LUNAR · ESCUDO",
            desc: "+0.45s de duración de escudo y otorga 2.2s de +25% cadencia al activarse.",
            apply(run) { run.skillMod = "shield_reflect"; }
        }
    ],
    flare: [
        {
            id: "flare_solar", skillId: "flare", branch: "A",
            title: "Bengala Incandescente",
            tag: "LUNAR · BENGALA",
            desc: "+40% de radio de halo luminoso y emite pulsos de daño solar a enemigos dentro.",
            apply(run) { run.skillMod = "flare_solar"; }
        },
        {
            id: "flare_double", skillId: "flare", branch: "B",
            title: "Baliza Gemela",
            tag: "LUNAR · BENGALA",
            desc: "Despliega dos bengalas en ángulo (±22°) y reduce -15% el enfriamiento.",
            apply(run) {
                run.skillMod = "flare_double";
                run.offCdMult = (run.offCdMult || 1) * 0.85;
            }
        }
    ],
    greatsword: [
        {
            id: "gs_shockwave", skillId: "greatsword", branch: "A",
            title: "Onda Virtuosa",
            tag: "LUNAR · ESPADÓN",
            desc: "Al liberar el tajo proyecta una onda creciente perforante a través de la sala.",
            apply(run) { run.skillMod = "gs_shockwave"; }
        },
        {
            id: "gs_quick", skillId: "greatsword", branch: "B",
            title: "Templado Rápido",
            tag: "LUNAR · ESPADÓN",
            desc: "Carga un 32% más rápido y la detonación diferida inflige +25% más daño.",
            apply(run) { run.skillMod = "gs_quick"; }
        }
    ],
    emp: [
        {
            id: "emp_overcharge", skillId: "emp", branch: "A",
            title: "Sobrecarga Táctica",
            tag: "LUNAR · PULSO EMP",
            desc: "+30% de radio, +50% de daño y reembolsa 1.5s de recarga si golpea 3+ enemigos.",
            apply(run) { run.skillMod = "emp_overcharge"; }
        },
        {
            id: "emp_mend", skillId: "emp", branch: "B",
            title: "Pulso Reparador",
            tag: "LUNAR · PULSO EMP",
            desc: "Al aturdir a un enemigo con EMP recuperas +10 HP (una vez por sala).",
            apply(run) { run.skillMod = "emp_mend"; }
        }
    ],
    chrono: [
        {
            id: "chrono_warp", skillId: "chrono", branch: "A",
            title: "Dilatación 04:17",
            tag: "LUNAR · CRONÓMETRO",
            desc: "+1.4s de duración temporal y +25% de cadencia primaria mientras está activo.",
            apply(run) { run.skillMod = "chrono_warp"; }
        },
        {
            id: "chrono_shatter", skillId: "chrono", branch: "B",
            title: "Fractura Temporal",
            tag: "LUNAR · CRONÓMETRO",
            desc: "Al terminar la dilatación detona una onda de choque y limpia proyectiles cercanos.",
            apply(run) { run.skillMod = "chrono_shatter"; }
        }
    ]
};

export const FAMILY_BOONS = [
    {
        id: "volt_rate", family: "volt", familyLabel: "VOLTAJE",
        title: "Sobrevoltaje",
        basePct: 16,
        descFmt: (v) => `Disparas un ${v}% más rápido y tus impactos saltan con arcos eléctricos (+1 arco).`,
        apply(run, v) {
            run.fireRateMult *= Math.max(0.42, 1 - v / 100);
            run.voltChainRank = (run.voltChainRank || 0) + 1;
        }
    },
    {
        id: "volt_dmg", family: "volt", familyLabel: "VOLTAJE",
        title: "Bobina de Arco",
        basePct: 18,
        descFmt: (v) => `Aumenta +${v}% tu daño total y encadena impactos eléctricos (+1 arco).`,
        apply(run, v) {
            run.damageMult += v / 100;
            run.voltChainRank = (run.voltChainRank || 0) + 1;
        }
    },
    {
        id: "cryo_cd", family: "cryo", familyLabel: "CRIO LUNAR",
        title: "Condensador Frío",
        basePct: 16,
        descFmt: (v) => `Reduce -${v}% el tiempo de recarga de cualquier habilidad equipada.`,
        apply(run, v) {
            const f = Math.max(0.42, 1 - v / 100);
            run.offCdMult *= f; run.defCdMult *= f;
        }
    },
    {
        id: "cryo_spd", family: "cryo", familyLabel: "CRIO LUNAR",
        title: "Deslizamiento Lunar",
        basePct: 14,
        descFmt: (v) => `Aumenta +${v}% tu velocidad de vuelo y +${Math.round(v * 0.8)}% velocidad de proyectiles.`,
        apply(run, v) {
            run.moveSpeed = Math.round(run.moveSpeed * (1 + v / 100));
            run.projSpeedMult = (run.projSpeedMult || 1) + (v * 0.8) / 100;
        }
    },
    {
        id: "rupt_hp", family: "ruptura", familyLabel: "RUPTURA",
        title: "Refuerzo de Casco",
        basePct: 20,
        descFmt: (v) => `Añade +${v} Vida Máxima y repara +${v} al instante.`,
        apply(run, v) { run.maxHp += v; run.hp = Math.min(run.maxHp, run.hp + v); }
    },
    {
        id: "rupt_skill", family: "ruptura", familyLabel: "RUPTURA",
        title: "Núcleo Pesado",
        basePct: 24,
        descFmt: (v) => `Aumenta +${v}% el poder de habilidad y otorga +${Math.round(v * 0.7)} Oro.`,
        apply(run, v) {
            run.railDmgMult = (run.railDmgMult || 1) + v / 100;
            run.shieldDurBonus = (run.shieldDurBonus || 0) + 0.25;
            run.gold = (run.gold || 0) + Math.round(v * 0.7);
        }
    },
    {
        id: "time_crit", family: "tiempo", familyLabel: "TIEMPO 04:17",
        title: "Mirada 04:17",
        basePct: 12,
        descFmt: (v) => `Otorga +${v}% probabilidad de crítico en disparos y +10% velocidad de proyectil.`,
        apply(run, v) {
            run.critChance = (run.critChance || 0) + v / 100;
            run.projSpeedMult = (run.projSpeedMult || 1) + 0.10;
        }
    },
    {
        id: "time_echo", family: "tiempo", familyLabel: "TIEMPO 04:17",
        title: "Eco Crono",
        basePct: 12,
        descFmt: (v) => `Aumenta +${v}% velocidad de vuelo y +${Math.round(v * 1.18)}% cadencia de disparo.`,
        apply(run, v) {
            const firePct = Math.round(v * 1.18);
            run.moveSpeed = Math.round(run.moveSpeed * (1 + v / 100));
            run.fireRateMult = (run.fireRateMult || 1) * Math.max(0.42, 1 - firePct / 100);
        }
    }
];

export const SYNERGY_BOONS = [
    {
        id: "syn_storm", req: ["volt", "cryo"],
        title: "Tormenta Lunar",
        tag: "SINERGIA · VOLTAJE + CRIO",
        desc: "+28% de daño global y -18% cooldown de habilidad con trazas cian amplificadas.",
        apply(run) {
            run.damageMult += 0.28;
            run.offCdMult *= 0.82; run.defCdMult *= 0.82;
        }
    },
    {
        id: "syn_breaker", req: ["volt", "ruptura"],
        title: "Impacto Fractura",
        tag: "SINERGIA · VOLTAJE + RUPTURA",
        desc: "+32% de daño global y +15% de cadencia con golpes más pesados.",
        apply(run) {
            run.damageMult += 0.32;
            run.fireRateMult *= 0.85;
        }
    },
    {
        id: "syn_glacier", req: ["cryo", "ruptura"],
        title: "Coraza Cero",
        tag: "SINERGIA · CRIO + RUPTURA",
        desc: "+40 de Vida Máxima (y reparación total) +22% de daño de arma.",
        apply(run) {
            run.maxHp += 40;
            run.hp = Math.min(run.maxHp, run.hp + 40);
            run.damageMult += 0.22;
        }
    },
    {
        id: "syn_paradox", req: ["volt", "tiempo"],
        title: "Paradoja Eléctrica",
        tag: "SINERGIA · VOLTAJE + TIEMPO",
        desc: "+20% probabilidad de crítico, +1 salto de arco eléctrico y +18% de daño.",
        apply(run) {
            run.critChance = (run.critChance || 0) + 0.20;
            run.voltChainRank = (run.voltChainRank || 0) + 1;
            run.damageMult += 0.18;
        }
    },
    {
        id: "syn_overclock", req: ["cryo", "tiempo"],
        title: "Pulso Congelado",
        tag: "SINERGIA · CRIO + TIEMPO",
        desc: "-24% cooldown de habilidad, +22% cadencia de disparo y +15% crítico.",
        apply(run) {
            run.offCdMult *= 0.76;
            run.defCdMult *= 0.76;
            run.fireRateMult *= 0.78;
            run.critChance = (run.critChance || 0) + 0.15;
        }
    },
    {
        id: "syn_eclipse", req: ["ruptura", "tiempo"],
        title: "Eclipse 04:17",
        tag: "SINERGIA · RUPTURA + TIEMPO",
        desc: "+30 de Vida Máxima (y reparación al instante), +24% de daño y +15% crítico.",
        apply(run) {
            run.maxHp += 30;
            run.hp = Math.min(run.maxHp, run.hp + 30);
            run.damageMult += 0.24;
            run.critChance = (run.critChance || 0) + 0.15;
        }
    }
];

function rollStandardRarity(rng = Math.random) {
    const total = RARITIES.common.weight + RARITIES.rare.weight + RARITIES.epic.weight;
    const r = rng() * total;
    if (r < RARITIES.common.weight) return RARITIES.common;
    if (r < RARITIES.common.weight + RARITIES.rare.weight) return RARITIES.rare;
    return RARITIES.epic;
}

export function rollBoonChoices(run, equippedWeapon = "pulse", count = 3, rng = Math.random, equippedSkill = null) {
    const ownedFamilies = new Set(run?.boonFamilies || []);
    const ownedSynergies = new Set(run?.synergies || []);
    const picks = [];
    const usedIds = new Set();

    // 1. Check eligible Synergy (Dúo) boons first when player owns both paired families!
    const eligibleSyns = SYNERGY_BOONS.filter((s) =>
        !ownedSynergies.has(s.id) && s.req.every((f) => ownedFamilies.has(f))
    );
    if (eligibleSyns.length > 0 && picks.length < count && rng() < 0.65) {
        const syn = eligibleSyns[Math.floor(rng() * eligibleSyns.length)];
        usedIds.add(syn.id);
        picks.push({
            id: syn.id,
            kind: "synergy",
            rarity: RARITIES.synergy,
            tag: syn.tag,
            title: syn.title,
            desc: syn.desc,
            cardClass: "is-rarity-synergy",
            _raw: syn
        });
    }

    // 2. Offer an exclusive Weapon Upgrade Branch (Martillo) ONLY if the player hasn't evolved this weapon yet!
    const wepTree = WEAPON_TREES[equippedWeapon] || [];
    if (!run?.weaponMod && wepTree.length > 0 && picks.length < count && rng() < 0.58) {
        const branch = wepTree[Math.floor(rng() * wepTree.length)];
        usedIds.add(branch.id);
        picks.push({
            id: branch.id,
            kind: "hammer",
            rarity: RARITIES.hammer,
            tag: `${branch.tag} · EVOLUCIÓN`,
            title: branch.title,
            desc: branch.desc,
            cardClass: "is-hammer",
            _raw: branch
        });
    }

    // 3. Offer a Selene-style Lunar Skill Upgrade when equippedSkill is provided and skillMod is still null
    const skTree = (equippedSkill && SKILL_TREES[equippedSkill]) ? SKILL_TREES[equippedSkill] : [];
    if (equippedSkill && !run?.skillMod && skTree.length > 0 && picks.length < count && rng() < 0.56) {
        const mod = skTree[Math.floor(rng() * skTree.length)];
        usedIds.add(mod.id);
        picks.push({
            id: mod.id,
            kind: "lunar",
            rarity: RARITIES.lunar,
            tag: `${mod.tag} · LUNAR`,
            title: mod.title,
            desc: mod.desc,
            cardClass: "is-lunar",
            _raw: mod
        });
    }

    // 4. Fill remaining slots with Family boons scaled by rolled rarity (Common / Rare / Epic)
    const shuffled = [...FAMILY_BOONS].sort(() => rng() - 0.5);
    for (const fb of shuffled) {
        if (picks.length >= count) break;
        if (usedIds.has(fb.id)) continue;
        usedIds.add(fb.id);
        const rarity = rollStandardRarity(rng);
        const val = fb.id === "rupt_hp"
            ? Math.round(fb.basePct * (rarity.id === "epic" ? 2 : (rarity.id === "rare" ? 1.5 : 1)))
            : Math.round(fb.basePct * rarity.mult);
        picks.push({
            id: `${fb.id}_${rarity.id}`,
            kind: "family",
            family: fb.family,
            rarity,
            tag: `${fb.familyLabel} // ${rarity.label}`,
            title: fb.title,
            desc: fb.descFmt(val),
            cardClass: `is-rarity-${rarity.id}`,
            _raw: fb,
            _val: val
        });
    }

    return picks;
}

export function applyBoonChoice(run, save, choice) {
    if (!run || !choice) return;
    if (!Array.isArray(run.boons)) run.boons = [];
    if (!Array.isArray(run.boonFamilies)) run.boonFamilies = [];
    if (!Array.isArray(run.synergies)) run.synergies = [];

    if (choice.kind === "hammer" && choice._raw) {
        choice._raw.apply(run, save);
        run.boons.push(`★ ${choice.title}`);
    } else if (choice.kind === "lunar" && choice._raw) {
        choice._raw.apply(run, save);
        run.skillMod = choice._raw.id;
        run.boons.push(`☾ ${choice.title}`);
    } else if (choice.kind === "synergy" && choice._raw) {
        choice._raw.apply(run, save);
        run.synergies.push(choice.id);
        run.boons.push(`✦ ${choice.title}`);
    } else if (choice.kind === "family" && choice._raw) {
        choice._raw.apply(run, choice._val);
        if (!run.boonFamilies.includes(choice.family)) run.boonFamilies.push(choice.family);
        run.boons.push(`${choice.title}${choice.rarity?.id !== "common" ? ` (${choice.rarity.label})` : ""}`);
    }
}

const FAMILY_PALETTES = {
    volt:    { tint: "#6ee7ff", glow: "rgba(110, 231, 255, 0.62)", secondary: "#dffaff" },
    cryo:    { tint: "#a5c8ff", glow: "rgba(165, 200, 255, 0.58)", secondary: "#eef4ff" },
    ruptura: { tint: "#ffb36b", glow: "rgba(255, 179, 107, 0.60)", secondary: "#fff0d6" },
    tiempo:  { tint: "#ffe28a", glow: "rgba(255, 226, 138, 0.65)", secondary: "#fff8dc" }
};

export function getBuildVisualTheme(run) {
    if (!run || typeof run !== "object") {
        return {
            family: null,
            tint: "#9ce6f2",
            glow: "rgba(156, 230, 242, 0.55)",
            secondary: "#f7f5ee",
            hasSynergy: false,
            weaponMod: null,
            skillMod: null
        };
    }
    const families = Array.isArray(run.boonFamilies) ? run.boonFamilies : [];
    const synergies = Array.isArray(run.synergies) ? run.synergies : [];
    const leadFamily = families[families.length - 1] || null;
    const pal = FAMILY_PALETTES[leadFamily] || null;
    const hasSynergy = synergies.length > 0;

    return {
        family: leadFamily,
        tint: hasSynergy ? "#ffe28a" : (pal?.tint || "#9ce6f2"),
        glow: hasSynergy ? "rgba(255, 226, 138, 0.68)" : (pal?.glow || "rgba(156, 230, 242, 0.55)"),
        secondary: pal?.secondary || "#f7f5ee",
        hasSynergy,
        weaponMod: run.weaponMod || null,
        skillMod: run.skillMod || null
    };
}

const CODEX_FAMILY_ORDER = ["volt", "cryo", "ruptura", "tiempo"];
const CODEX_FAMILY_META = {
    volt:    { id: "volt",    label: "VOLTAJE",      color: FAMILY_PALETTES.volt.tint },
    cryo:    { id: "cryo",    label: "CRIO LUNAR",   color: FAMILY_PALETTES.cryo.tint },
    ruptura: { id: "ruptura", label: "RUPTURA",      color: FAMILY_PALETTES.ruptura.tint },
    tiempo:  { id: "tiempo",  label: "TIEMPO 04:17", color: FAMILY_PALETTES.tiempo.tint }
};

export function getBuildCodexModel(run, equippedWeapon = "pulse", equippedSkill = null) {
    const safeRun = (run && typeof run === "object") ? run : {};
    const ownedFamilies = new Set(Array.isArray(safeRun.boonFamilies) ? safeRun.boonFamilies : []);
    const ownedSynergies = new Set(Array.isArray(safeRun.synergies) ? safeRun.synergies : []);
    const boonList = Array.isArray(safeRun.boons) ? safeRun.boons.map((b) => String(b)) : [];
    const pickedWeaponMod = safeRun.weaponMod || null;
    const pickedSkillMod = safeRun.skillMod || null;

    const families = CODEX_FAMILY_ORDER.map((fid) => {
        const meta = CODEX_FAMILY_META[fid];
        const fBoons = FAMILY_BOONS.filter((fb) => fb.family === fid);
        const matched = boonList.filter((bStr) => fBoons.some((fb) => bStr.startsWith(fb.title))).length;
        const active = ownedFamilies.has(fid);
        return {
            id: meta.id,
            label: meta.label,
            color: meta.color,
            active,
            count: active ? Math.max(1, matched) : matched,
            boons: fBoons.map((fb) => ({
                id: fb.id,
                title: fb.title,
                basePct: fb.basePct,
                desc: fb.descFmt(fb.basePct)
            }))
        };
    });

    const synergies = SYNERGY_BOONS.map((syn) => {
        const isOwned = ownedSynergies.has(syn.id);
        const missing = syn.req.filter((fid) => !ownedFamilies.has(fid));
        const status = isOwned ? "active" : (missing.length === 0 ? "ready" : "locked");
        return {
            id: syn.id,
            title: syn.title,
            tag: syn.tag,
            desc: syn.desc,
            req: [...syn.req],
            reqLabels: syn.req.map((fid) => CODEX_FAMILY_META[fid]?.label || fid.toUpperCase()),
            missing,
            missingLabels: missing.map((fid) => CODEX_FAMILY_META[fid]?.label || fid.toUpperCase()),
            status
        };
    });

    const weapons = Object.entries(WEAPON_TREES).map(([wId, branches]) => {
        const reg = WEAPONS_REGISTRY[wId];
        const isEquipped = wId === equippedWeapon;
        const pickedBranch = branches.find((br) => br.id === pickedWeaponMod) || null;
        return {
            id: wId,
            name: reg?.name || wId.toUpperCase(),
            shortName: reg?.shortName || wId.toUpperCase(),
            tag: reg?.tag || "",
            unlockZone: reg?.unlockZone || 1,
            isEquipped,
            pickedBranchId: pickedBranch ? pickedBranch.id : null,
            branches: branches.map((br) => ({
                id: br.id,
                branch: br.branch,
                title: br.title,
                tag: br.tag,
                desc: br.desc,
                picked: br.id === pickedWeaponMod
            }))
        };
    });

    const skills = Object.entries(SKILL_TREES).map(([sId, mods]) => {
        const reg = SKILLS_REGISTRY[sId];
        const isEquipped = Boolean(equippedSkill && sId === equippedSkill);
        const pickedMod = mods.find((m) => m.id === pickedSkillMod) || null;
        return {
            id: sId,
            name: reg?.name || sId.toUpperCase(),
            shortName: reg?.shortName || sId.toUpperCase(),
            tag: reg?.tag || "",
            icon: reg?.icon || sId,
            zoneExclusive: reg?.zoneExclusive || 1,
            isEquipped,
            pickedModId: pickedMod ? pickedMod.id : null,
            mods: mods.map((m) => ({
                id: m.id,
                branch: m.branch,
                title: m.title,
                tag: m.tag,
                desc: m.desc,
                picked: m.id === pickedSkillMod
            }))
        };
    });

    return { families, synergies, weapons, skills };
}
