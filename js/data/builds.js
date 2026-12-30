// Pure DOM-free Boon Rarities, 5 Thematic Families (20 Boons / 4 Roles), 10 Dúos & Exclusive Weapon/Skill Trees
// Grounded v1 architecture from REWORK_BUILDS.md (extensible by data without rewriting combat.js).

import { WEAPONS_REGISTRY, SKILLS_REGISTRY } from "./catalog.js";
import { PROC_CHIPS, getChipCount, addChipToRun } from "./proc-items.js";
import { WEAPON_TREES, SKILL_TREES } from "./builds-core-trees.js";
import {
    MAX_WEAPON_MODULES, WEAPON_MODULES, getOwnedWeaponModules,
    equipWeaponAspect, equipWeaponModule, rollWeaponModuleChoices
} from "./weapon-modules.js";
import {
    getSkillUnlockedNodes, getSkillConstellationModel,
    unlockSkillNode, rollSkillConstellationChoices
} from "./skill-constellations.js";

export { WEAPON_TREES, SKILL_TREES };

export const RARITIES = {
    common:  { id: "common",  label: "COMÚN",        color: "#dad4bb", mult: 1.0,  weight: 54 },
    rare:    { id: "rare",    label: "RARO",         color: "#6ee7ff", mult: 1.38, weight: 30 },
    epic:    { id: "epic",    label: "ÉPICO",        color: "#c084fc", mult: 1.78, weight: 16 },
    synergy: { id: "synergy", label: "SINERGIA",     color: "#ffe28a", mult: 1.0,  weight: 0  },
    hammer:  { id: "hammer",  label: "RAMA ARMA",    color: "#ffb36b", mult: 1.0,  weight: 0  },
    lunar:   { id: "lunar",   label: "MEJORA LUNAR", color: "#9ce6f2", mult: 1.0,  weight: 0  },
    chip:    { id: "chip",    label: "CHIP",         color: "#8ff0c2", mult: 1.0,  weight: 0  }
};

export const BOON_ROLES = ["attack", "skill", "dash", "amp"];
export const BOON_ROLE_LABELS = {
    attack: "ATAQUE",
    skill: "HABILIDAD",
    dash: "PASO",
    amp: "AMPLIF."
};

// 5 Families x 4 Roles = 20 Boons (preserves all 8 legacy IDs for seamless save/test compatibility!)
export const FAMILY_BOONS = [
    // ---- 1. ARCO (internal id: volt, state: tension) ----
    {
        id: "volt_rate", family: "volt", role: "attack", familyLabel: "ARCO",
        title: "Sobrevoltaje",
        basePct: 16,
        descFmt: (v) => `Disparas un ${v}% más rápido, aplicas Tensión (escala con procCoeff) y sumas +1 arco.`,
        apply(run, v) {
            run.fireRateMult *= Math.max(0.42, 1 - v / 100);
            run.voltChainRank = (run.voltChainRank || 0) + 1;
        }
    },
    {
        id: "volt_skill", family: "volt", role: "skill", familyLabel: "ARCO",
        title: "Descarga de M2",
        basePct: 18,
        descFmt: (v) => `Tu habilidad aplica +1.6 Tensión y gana +${v}% de poder.`,
        apply(run, v) {
            run.railDmgMult = (run.railDmgMult || 1) + v / 100;
        }
    },
    {
        id: "volt_dash", family: "volt", role: "dash", familyLabel: "ARCO",
        title: "Chispa de Paso",
        basePct: 24,
        descFmt: (v) => `Al hacer Paso lanzas 2 arcos eléctricos (${v} daño) que aplican Tensión.`,
        apply(run, v) {
            run.dashVoltDmg = (run.dashVoltDmg || 0) + v;
        }
    },
    {
        id: "volt_dmg", family: "volt", role: "amp", familyLabel: "ARCO",
        title: "Bobina de Arco",
        basePct: 18,
        descFmt: (v) => `Aumenta +${v}% tu daño total y encadena impactos eléctricos (+1 arco).`,
        apply(run, v) {
            run.damageMult += v / 100;
            run.voltChainRank = (run.voltChainRank || 0) + 1;
        }
    },

    // ---- 2. ESCARCHA (internal id: cryo, state: escarcha) ----
    {
        id: "cryo_atk", family: "cryo", role: "attack", familyLabel: "ESCARCHA",
        title: "Filo de Escarcha",
        basePct: 10,
        descFmt: (v) => `Tus impactos aplican Escarcha (congela a 3.0 con +25% vuln.) y +${v}% velocidad de proyectil.`,
        apply(run, v) {
            run.projSpeedMult = (run.projSpeedMult || 1) + v / 100;
        }
    },
    {
        id: "cryo_cd", family: "cryo", role: "skill", familyLabel: "ESCARCHA",
        title: "Condensador Frío",
        basePct: 16,
        descFmt: (v) => `Reduce -${v}% el tiempo de recarga de habilidad y tu M2 aplica +1.8 Escarcha.`,
        apply(run, v) {
            const f = Math.max(0.42, 1 - v / 100);
            run.offCdMult *= f; run.defCdMult *= f;
        }
    },
    {
        id: "cryo_dash", family: "cryo", role: "dash", familyLabel: "ESCARCHA",
        title: "Estela Glacial",
        basePct: 12,
        descFmt: (v) => `Al hacer Paso sueltas escarcha (120 px) y ganas +${v}% velocidad de vuelo.`,
        apply(run, v) {
            run.moveSpeed = Math.round(run.moveSpeed * (1 + v / 100));
        }
    },
    {
        id: "cryo_spd", family: "cryo", role: "amp", familyLabel: "ESCARCHA",
        title: "Deslizamiento Lunar",
        basePct: 14,
        descFmt: (v) => `+${v}% velocidad de vuelo, +${Math.round(v * 0.8)}% vel. de proyectil y +18% daño a enemigos con Escarcha.`,
        apply(run, v) {
            run.moveSpeed = Math.round(run.moveSpeed * (1 + v / 100));
            run.projSpeedMult = (run.projSpeedMult || 1) + (v * 0.8) / 100;
            run.cryoBonusActive = true;
        }
    },

    // ---- 3. FRACTURA (internal id: ruptura, state: fisura) ----
    {
        id: "rupt_atk", family: "ruptura", role: "attack", familyLabel: "FRACTURA",
        title: "Impacto Sísmico",
        basePct: 22,
        descFmt: (v) => `Tus impactos aplican Fisura y +${v}% empuje (genera Choque al chocar contra muros).`,
        apply(run, v) {
            run.knockbackMult = (run.knockbackMult || 1) + v / 100;
        }
    },
    {
        id: "rupt_skill", family: "ruptura", role: "skill", familyLabel: "FRACTURA",
        title: "Núcleo Pesado",
        basePct: 24,
        descFmt: (v) => `Aumenta +${v}% el poder de habilidad, aplica Fisura y otorga +${Math.round(v * 0.7)} Oro.`,
        apply(run, v) {
            run.railDmgMult = (run.railDmgMult || 1) + v / 100;
            run.gold = (run.gold || 0) + Math.round(v * 0.7);
        }
    },
    {
        id: "rupt_dash", family: "ruptura", role: "dash", familyLabel: "FRACTURA",
        title: "Ariete de Paso",
        basePct: 26,
        descFmt: (v) => `Al hacer Paso empujas enemigos cercanos (110 px, ${v} daño) y aplicas Fisura.`,
        apply(run, v) {
            run.dashSlamDmg = (run.dashSlamDmg || 0) + v;
        }
    },
    {
        id: "rupt_hp", family: "ruptura", role: "amp", familyLabel: "FRACTURA",
        title: "Refuerzo de Casco",
        basePct: 20,
        descFmt: (v) => `Añade +${v} Vida Máxima, repara +${v} al instante y +${Math.round(v * 1.1)}% daño de Choque.`,
        apply(run, v) {
            run.maxHp += v;
            run.hp = Math.min(run.maxHp, run.hp + v);
            run.slamDmgMult = (run.slamDmgMult || 1) + (v * 1.1) / 100;
        }
    },

    // ---- 4. VIGILIA (internal id: tiempo, state: eco) ----
    {
        id: "time_crit", family: "tiempo", role: "attack", familyLabel: "VIGILIA",
        title: "Mirada 04:17",
        basePct: 12,
        descFmt: (v) => `+${v}% probabilidad de crítico, +10% vel. de proyectil y tus impactos dejan Eco (35% tras 0.45s).`,
        apply(run, v) {
            run.critChance = (run.critChance || 0) + v / 100;
            run.projSpeedMult = (run.projSpeedMult || 1) + 0.10;
        }
    },
    {
        id: "time_skill", family: "tiempo", role: "skill", familyLabel: "VIGILIA",
        title: "Péndulo Roto",
        basePct: 12,
        descFmt: (v) => `Reduce -${v}% el cooldown y tu habilidad deja un Eco reforzado.`,
        apply(run, v) {
            const f = Math.max(0.42, 1 - v / 100);
            run.offCdMult *= f; run.defCdMult *= f;
        }
    },
    {
        id: "time_dash", family: "tiempo", role: "dash", familyLabel: "VIGILIA",
        title: "Desfase 04:17",
        basePct: 12,
        descFmt: (v) => `Al hacer Paso ganas +${v}% cadencia durante 2.5s y +${Math.round(v * 0.8)}% velocidad de vuelo.`,
        apply(run, v) {
            run.moveSpeed = Math.round(run.moveSpeed * (1 + (v * 0.8) / 100));
            run.dashHasteBonus = Math.max(run.dashHasteBonus || 0, v / 100);
        }
    },
    {
        id: "time_echo", family: "tiempo", role: "amp", familyLabel: "VIGILIA",
        title: "Eco Crono",
        basePct: 12,
        descFmt: (v) => `+${v}% velocidad de vuelo, +${Math.round(v * 1.18)}% cadencia y +${Math.round(v * 1.25)}% potencia de Eco.`,
        apply(run, v) {
            const firePct = Math.round(v * 1.18);
            run.moveSpeed = Math.round(run.moveSpeed * (1 + v / 100));
            run.fireRateMult = (run.fireRateMult || 1) * Math.max(0.42, 1 - firePct / 100);
            run.echoDmgMult = (run.echoDmgMult || 1) + (v * 1.25) / 100;
        }
    },

    // ---- 5. ÓXIDO (internal id: oxido, state: oxido) ----
    {
        id: "oxido_atk", family: "oxido", role: "attack", familyLabel: "ÓXIDO",
        title: "Astilla Ocre",
        basePct: 10,
        descFmt: (v) => `Tus impactos aplican Óxido (DoT 4s y -2% armadura/pila) y +${v}% daño de Óxido.`,
        apply(run, v) {
            run.oxidoDmgMult = (run.oxidoDmgMult || 1) + v / 100;
        }
    },
    {
        id: "oxido_skill", family: "oxido", role: "skill", familyLabel: "ÓXIDO",
        title: "Niebla de Herrumbre",
        basePct: 16,
        descFmt: (v) => `Tu habilidad propaga +2 pilas de Óxido y gana +${v}% de poder.`,
        apply(run, v) {
            run.railDmgMult = (run.railDmgMult || 1) + v / 100;
        }
    },
    {
        id: "oxido_dash", family: "oxido", role: "dash", familyLabel: "ÓXIDO",
        title: "Rastro Corrosivo",
        basePct: 10,
        descFmt: (v) => `Al hacer Paso corroe enemigos cercanos (130 px, +2 Óxido) y +${v}% vel. de vuelo.`,
        apply(run, v) {
            run.moveSpeed = Math.round(run.moveSpeed * (1 + v / 100));
        }
    },
    {
        id: "oxido_amp", family: "oxido", role: "amp", familyLabel: "ÓXIDO",
        title: "Ácido Industrial",
        basePct: 20,
        descFmt: (v) => `+${v}% daño de Óxido y +12% daño extra contra objetivos con 5+ pilas de Óxido.`,
        apply(run, v) {
            run.oxidoDmgMult = (run.oxidoDmgMult || 1) + v / 100;
            run.oxidoShredActive = true;
        }
    },

    // ---- 6. ENLACE (internal id: enlace, state: marca) ----
    {
        id: "enlace_atk", family: "enlace", role: "attack", familyLabel: "ENLACE",
        title: "Hilo de Plata",
        basePct: 12,
        descFmt: (v) => `Tus impactos enlazan enemigos (comparten 30% daño) y +${v}% daño de red.`,
        apply(run, v) { run.linkShareBonus = (run.linkShareBonus || 0) + v / 200; }
    },
    {
        id: "enlace_skill", family: "enlace", role: "skill", familyLabel: "ENLACE",
        title: "Red de M2",
        basePct: 16,
        descFmt: (v) => `Tu habilidad enlaza al objetivo y gana +${v}% de poder.`,
        apply(run, v) { run.railDmgMult = (run.railDmgMult || 1) + v / 100; }
    },
    {
        id: "enlace_dash", family: "enlace", role: "dash", familyLabel: "ENLACE",
        title: "Lazo de Paso",
        basePct: 10,
        descFmt: (v) => `Al hacer Paso enlazas hasta 3 enemigos cercanos (190 px) y +${v}% vel. de vuelo.`,
        apply(run, v) { run.moveSpeed = Math.round(run.moveSpeed * (1 + v / 100)); }
    },
    {
        id: "enlace_amp", family: "enlace", role: "amp", familyLabel: "ENLACE",
        title: "Nudo Común",
        basePct: 18,
        descFmt: (v) => `+1 objetivo enlazado y +${v}% daño compartido en la red.`,
        apply(run, v) {
            run.extraLinkTargets = (run.extraLinkTargets || 0) + 1;
            run.linkShareBonus = (run.linkShareBonus || 0) + v / 100;
        }
    },

    // ---- 7. ESTAMPIDO (internal id: estampido, state: carga) ----
    {
        id: "estamp_atk", family: "estampido", role: "attack", familyLabel: "ESTAMPIDO",
        title: "Pólvora Lunar",
        basePct: 12,
        descFmt: (v) => `Tus impactos aplican Carga (detona a 3.0 en 110 px) y +${v}% daño de explosión.`,
        apply(run, v) { run.blastDmgMult = (run.blastDmgMult || 1) + v / 100; }
    },
    {
        id: "estamp_skill", family: "estampido", role: "skill", familyLabel: "ESTAMPIDO",
        title: "Descarga Sorda",
        basePct: 18,
        descFmt: (v) => `Tu habilidad aplica +2 Carga de Estampido y gana +${v}% poder.`,
        apply(run, v) { run.railDmgMult = (run.railDmgMult || 1) + v / 100; }
    },
    {
        id: "estamp_dash", family: "estampido", role: "dash", familyLabel: "ESTAMPIDO",
        title: "Estela de Choque",
        basePct: 10,
        descFmt: (v) => `Al hacer Paso aplicas +1.8 Carga en 125 px y +${v}% empuje.`,
        apply(run, v) { run.knockbackMult = (run.knockbackMult || 1) + v / 100; }
    },
    {
        id: "estamp_amp", family: "estampido", role: "amp", familyLabel: "ESTAMPIDO",
        title: "Carga Mayor",
        basePct: 22,
        descFmt: (v) => `+25% radio y +${v}% daño en detonaciones de Estampido.`,
        apply(run, v) {
            run.blastRadiusMult = (run.blastRadiusMult || 1) + 0.25;
            run.blastDmgMult = (run.blastDmgMult || 1) + v / 100;
        }
    },

    // ---- 8. BRUMA (internal id: bruma, state: bruma) ----
    {
        id: "bruma_atk", family: "bruma", role: "attack", familyLabel: "BRUMA",
        title: "Velo Gris",
        basePct: 10,
        descFmt: (v) => `Tus impactos envuelven en Bruma (ralentiza y +20% vuln.) y +${v}% vel. de proyectil.`,
        apply(run, v) { run.projSpeedMult = (run.projSpeedMult || 1) + v / 100; }
    },
    {
        id: "bruma_skill", family: "bruma", role: "skill", familyLabel: "BRUMA",
        title: "Niebla de M2",
        basePct: 12,
        descFmt: (v) => `Tu habilidad aplica Bruma y reduce -${v}% el enfriamiento.`,
        apply(run, v) {
            const f = Math.max(0.42, 1 - v / 100);
            run.offCdMult *= f; run.defCdMult *= f;
        }
    },
    {
        id: "bruma_dash", family: "bruma", role: "dash", familyLabel: "BRUMA",
        title: "Paso Velado",
        basePct: 12,
        descFmt: (v) => `Al hacer Paso ganas +0.15s iFrames, aplicas Bruma (135 px) y +${v}% vel. de vuelo.`,
        apply(run, v) { run.moveSpeed = Math.round(run.moveSpeed * (1 + v / 100)); }
    },
    {
        id: "bruma_amp", family: "bruma", role: "amp", familyLabel: "BRUMA",
        title: "Ocaso Fino",
        basePct: 10,
        descFmt: (v) => `+20% daño contra enemigos en Bruma y +${v}% probabilidad de crítico.`,
        apply(run, v) {
            run.brumaAmpActive = true;
            run.critChance = (run.critChance || 0) + v / 100;
        }
    }
];

// All C(5,2) = 10 real Synergy Dúos from REWORK_BUILDS.md §3.3
export const SYNERGY_BOONS = [
    {
        id: "syn_storm", req: ["volt", "cryo"],
        title: "Conducto Frío",
        tag: "DÚO · ARCO + ESCARCHA",
        desc: "Objetivos con Escarcha amplían el salto eléctrico (+80 px, sin pérdida en 1.er salto) y +18% daño global.",
        apply(run) {
            run.damageMult += 0.18;
            run.offCdMult *= 0.88; run.defCdMult *= 0.88;
        }
    },
    {
        id: "syn_breaker", req: ["volt", "ruptura"],
        title: "Cortocircuito",
        tag: "DÚO · ARCO + FRACTURA",
        desc: "Choque en muro libera 3 arcos forzados con stun 0.4s y +18% daño global.",
        apply(run) {
            run.damageMult += 0.18;
        }
    },
    {
        id: "syn_paradox", req: ["volt", "tiempo"],
        title: "Bucle Vivo",
        tag: "DÚO · ARCO + VIGILIA",
        desc: "Cada Eco sobre Tensión dispara 1 salto eléctrico extra y +15% probabilidad de crítico.",
        apply(run) {
            run.critChance = (run.critChance || 0) + 0.15;
            run.voltChainRank = (run.voltChainRank || 0) + 1;
        }
    },
    {
        id: "syn_acid_spark", req: ["volt", "oxido"],
        title: "Chispa Ácida",
        tag: "DÚO · ARCO + ÓXIDO",
        desc: "Los arcos eléctricos contagian +1 pila de Óxido y +16% daño de Óxido.",
        apply(run) {
            run.oxidoDmgMult = (run.oxidoDmgMult || 1) + 0.16;
        }
    },
    {
        id: "syn_glacier", req: ["cryo", "ruptura"],
        title: "Quiebre",
        tag: "DÚO · ESCARCHA + FRACTURA",
        desc: "Congelados reciben +40% empuje y detonan Choque (90 px) al golpear pared o enemigo. +25 HP máx.",
        apply(run) {
            run.maxHp += 25;
            run.hp = Math.min(run.maxHp, run.hp + 25);
        }
    },
    {
        id: "syn_overclock", req: ["cryo", "tiempo"],
        title: "Cero Reloj",
        tag: "DÚO · ESCARCHA + VIGILIA",
        desc: "Los Ecos sobre Escarcha detonan al instante (+30% daño) y -16% cooldown de habilidad.",
        apply(run) {
            run.offCdMult *= 0.84;
            run.defCdMult *= 0.84;
        }
    },
    {
        id: "syn_dry_rust", req: ["cryo", "oxido"],
        title: "Corrosión Seca",
        tag: "DÚO · ESCARCHA + ÓXIDO",
        desc: "Bajo Escarcha, el Óxido reduce la armadura enemiga el doble de rápido.",
        apply(run) {
            run.oxidoDmgMult = (run.oxidoDmgMult || 1) + 0.12;
        }
    },
    {
        id: "syn_second_fall", req: ["ruptura", "tiempo"],
        title: "Segunda Caída",
        tag: "DÚO · FRACTURA + VIGILIA",
        desc: "Morir con Fisura deja un eco que repite Choque tras 1.0s. +20 HP máx.",
        apply(run) {
            run.maxHp += 20;
            run.hp = Math.min(run.maxHp, run.hp + 20);
        }
    },
    {
        id: "syn_ochre_shard", req: ["ruptura", "oxido"],
        title: "Esquirla Ocre",
        tag: "DÚO · FRACTURA + ÓXIDO",
        desc: "Choque en muro consume pilas de Óxido en explosión radial (85 px) y +20% daño de Choque.",
        apply(run) {
            run.slamDmgMult = (run.slamDmgMult || 1) + 0.20;
        }
    },
    {
        id: "syn_rust_echo", req: ["tiempo", "oxido"],
        title: "Herrumbre",
        tag: "DÚO · VIGILIA + ÓXIDO",
        desc: "Cada Eco refresca Óxido y añade +1 pila adicional (+10% cadencia).",
        apply(run) {
            run.fireRateMult = (run.fireRateMult || 1) * 0.90;
        }
    },
    // ---- 18 NEW DÚOS (Nivel 5A: Enlace, Estampido, Bruma -> C(8,2) = 28 total) ----
    {
        id: "syn_volt_enlace", req: ["volt", "enlace"],
        title: "Arco Compartido",
        tag: "DÚO · ARCO + ENLACE",
        desc: "Los arcos eléctricos enlazan al objetivo golpeado y +15% daño global.",
        apply(run) { run.damageMult += 0.15; }
    },
    {
        id: "syn_volt_estamp", req: ["volt", "estampido"],
        title: "Trueno",
        tag: "DÚO · ARCO + ESTAMPIDO",
        desc: "Detonar Estampido libera 2 arcos eléctricos (200 px) y +12% daño de explosión.",
        apply(run) { run.blastDmgMult = (run.blastDmgMult || 1) + 0.12; }
    },
    {
        id: "syn_volt_bruma", req: ["volt", "bruma"],
        title: "Tormenta Velada",
        tag: "DÚO · ARCO + BRUMA",
        desc: "Enemigos en Bruma reciben +35% daño de descargas de Tensión.",
        apply(run) { run.critChance = (run.critChance || 0) + 0.08; }
    },
    {
        id: "syn_cryo_enlace", req: ["cryo", "enlace"],
        title: "Hilo Glacial",
        tag: "DÚO · ESCARCHA + ENLACE",
        desc: "Congelar a un enlazado propaga +1.5 Escarcha por la red (-10% CD).",
        apply(run) { run.offCdMult *= 0.90; run.defCdMult *= 0.90; }
    },
    {
        id: "syn_cryo_estamp", req: ["cryo", "estampido"],
        title: "Astilla Helada",
        tag: "DÚO · ESCARCHA + ESTAMPIDO",
        desc: "Estampido sobre Escarcha añade +1.5 Escarcha en 110 px.",
        apply(run) { run.blastRadiusMult = (run.blastRadiusMult || 1) + 0.12; }
    },
    {
        id: "syn_cryo_bruma", req: ["cryo", "bruma"],
        title: "Ventisca",
        tag: "DÚO · ESCARCHA + BRUMA",
        desc: "Bajo Bruma y Escarcha, el enemigo sufre +15% vulnerabilidad extra.",
        apply(run) { run.moveSpeed = Math.round(run.moveSpeed * 1.10); }
    },
    {
        id: "syn_rupt_enlace", req: ["ruptura", "enlace"],
        title: "Derrumbe",
        tag: "DÚO · FRACTURA + ENLACE",
        desc: "Choque en muro comparte +45% daño a todos los enlazados.",
        apply(run) { run.slamDmgMult = (run.slamDmgMult || 1) + 0.15; }
    },
    {
        id: "syn_rupt_estamp", req: ["ruptura", "estampido"],
        title: "Demolición",
        tag: "DÚO · FRACTURA + ESTAMPIDO",
        desc: "Choque en muro suma +2 Carga de Estampido y +20% empuje.",
        apply(run) { run.knockbackMult = (run.knockbackMult || 1) + 0.20; }
    },
    {
        id: "syn_rupt_bruma", req: ["ruptura", "bruma"],
        title: "Golpe Ciego",
        tag: "DÚO · FRACTURA + BRUMA",
        desc: "Enemigos en Bruma reciben +30% empuje y +18% daño de Choque.",
        apply(run) { run.knockbackMult = (run.knockbackMult || 1) + 0.30; run.slamDmgMult = (run.slamDmgMult || 1) + 0.18; }
    },
    {
        id: "syn_time_enlace", req: ["tiempo", "enlace"],
        title: "Eco en Red",
        tag: "DÚO · VIGILIA + ENLACE",
        desc: "Los Ecos sobre enlazados comparten +25% daño a la red (+10% daño de Eco).",
        apply(run) { run.echoDmgMult = (run.echoDmgMult || 1) + 0.10; }
    },
    {
        id: "syn_time_estamp", req: ["tiempo", "estampido"],
        title: "Réplica",
        tag: "DÚO · VIGILIA + ESTAMPIDO",
        desc: "Cada Estampido deja un Eco diferido (40% tras 0.45s).",
        apply(run) { run.blastDmgMult = (run.blastDmgMult || 1) + 0.12; }
    },
    {
        id: "syn_time_bruma", req: ["tiempo", "bruma"],
        title: "Instante Oculto",
        tag: "DÚO · VIGILIA + BRUMA",
        desc: "+18% probabilidad de crítico y -10% enfriamiento.",
        apply(run) { run.critChance = (run.critChance || 0) + 0.18; run.offCdMult *= 0.90; run.defCdMult *= 0.90; }
    },
    {
        id: "syn_oxido_enlace", req: ["oxido", "enlace"],
        title: "Plaga",
        tag: "DÚO · ÓXIDO + ENLACE",
        desc: "Óxido se propaga a la red de Enlace en cada tic (+10% daño de Óxido).",
        apply(run) { run.oxidoDmgMult = (run.oxidoDmgMult || 1) + 0.10; }
    },
    {
        id: "syn_oxido_estamp", req: ["oxido", "estampido"],
        title: "Metralla Ocre",
        tag: "DÚO · ÓXIDO + ESTAMPIDO",
        desc: "Cada Estampido aplica +2 pilas de Óxido en radio 110 px.",
        apply(run) { run.oxidoDmgMult = (run.oxidoDmgMult || 1) + 0.14; }
    },
    {
        id: "syn_oxido_bruma", req: ["oxido", "bruma"],
        title: "Humo Ácido",
        tag: "DÚO · ÓXIDO + BRUMA",
        desc: "Bajo Bruma, Óxido inflige +30% daño periódico.",
        apply(run) { run.oxidoDmgMult = (run.oxidoDmgMult || 1) + 0.15; }
    },
    {
        id: "syn_enlace_estamp", req: ["enlace", "estampido"],
        title: "Cadena Bomba",
        tag: "DÚO · ENLACE + ESTAMPIDO",
        desc: "Morir con Enlace y Carga detona inmediatamente a todos los demás enlazados.",
        apply(run) { run.blastDmgMult = (run.blastDmgMult || 1) + 0.15; }
    },
    {
        id: "syn_enlace_bruma", req: ["enlace", "bruma"],
        title: "Teatro de Sombras",
        tag: "DÚO · ENLACE + BRUMA",
        desc: "Enlazados en Bruma comparten +15% daño adicional y -12% cooldown.",
        apply(run) { run.offCdMult *= 0.88; run.defCdMult *= 0.88; }
    },
    {
        id: "syn_estamp_bruma", req: ["estampido", "bruma"],
        title: "Granada de Humo",
        tag: "DÚO · ESTAMPIDO + BRUMA",
        desc: "Cada Estampido envuelve en Bruma a todos los objetivos alcanzados.",
        apply(run) { run.blastRadiusMult = (run.blastRadiusMult || 1) + 0.15; }
    }
];

function rollStandardRarity(rng = Math.random, luckBonus = 0) {
    const luckPct = Math.max(0, Math.min(0.24, Number(luckBonus) || 0)) * 100;
    const commonW = Math.max(14, RARITIES.common.weight - luckPct * 2);
    const rareW = RARITIES.rare.weight + luckPct;
    const epicW = RARITIES.epic.weight + luckPct;
    const total = commonW + rareW + epicW;
    const r = rng() * total;
    if (r < commonW) return RARITIES.common;
    if (r < commonW + rareW) return RARITIES.rare;
    return RARITIES.epic;
}

export function rollBoonChoices(run, equippedWeapon = "pulse", count = 3, rng = Math.random, equippedSkill = null, source = "any") {
    const ownedFamilies = new Set(run?.boonFamilies || []);
    const ownedSynergies = new Set(run?.synergies || []);
    const picks = [];
    const usedIds = new Set();
    const pushUnique = (item) => {
        if (!item || picks.length >= count || usedIds.has(item.id)) return false;
        usedIds.add(item.id);
        picks.push(item);
        return true;
    };

    const pickSynergy = (chance = 0.65) => {
        const eligibleSyns = SYNERGY_BOONS.filter((s) =>
            !ownedSynergies.has(s.id) && s.req.every((f) => ownedFamilies.has(f))
        );
        if (eligibleSyns.length > 0 && picks.length < count && rng() < chance) {
            const syn = eligibleSyns[Math.floor(rng() * eligibleSyns.length)];
            pushUnique({
                id: syn.id, kind: "synergy", rarity: RARITIES.synergy,
                tag: syn.tag, title: syn.title, desc: syn.desc,
                cardClass: "is-rarity-synergy", _raw: syn
            });
        }
    };

    const pickAspect = (chance = 0.58) => {
        const wepTree = WEAPON_TREES[equippedWeapon] || [];
        if (!run?.weaponMod && wepTree.length > 0 && picks.length < count && rng() < chance) {
            const branch = wepTree[Math.floor(rng() * wepTree.length)];
            pushUnique({
                id: branch.id, kind: "hammer", weaponId: branch.weaponId, rarity: RARITIES.hammer,
                tag: `${branch.tag} · EVOLUCIÓN`, title: branch.title, desc: branch.desc,
                cardClass: "is-hammer", _raw: branch
            });
        }
    };

    const pickModules = (maxCount = 2) => {
        const mods = rollWeaponModuleChoices(run, equippedWeapon, maxCount, rng);
        for (const m of mods) pushUnique(m);
    };

    const pickLunarNodes = (maxCount = 2) => {
        if (!equippedSkill) return;
        const nodes = rollSkillConstellationChoices(run, equippedSkill, maxCount, rng);
        for (const n of nodes) pushUnique(n);
    };

    if (source === "module") {
        // Relicario / Treasure chests: prioritize 1 Aspect + combinable Weapon Modules!
        pickAspect(1.0);
        pickModules(count - picks.length);
    } else if (source === "lunar") {
        // Lunar Consoles / Monoliths: prioritize 5-node Skill Constellation progression!
        pickLunarNodes(count);
    } else if (source === "saphy") {
        // Saphyniel rooms / Reality nodes: prioritize Dúo Synergies & 5-Family boons!
        pickSynergy(1.0);
    } else {
        // Mixed ("any": M3R shop / Debug)
        pickSynergy(0.65);
        pickAspect(0.58);
        if (run?.weaponMod && picks.length < count && rng() < 0.45) pickModules(1);
        if (equippedSkill && picks.length < count && rng() < 0.56) pickLunarNodes(1);
    }

    // Fill remaining slots with Family boons scaled by rarity
    const shuffled = [...FAMILY_BOONS].sort(() => rng() - 0.5);
    for (const fb of shuffled) {
        if (picks.length >= count) break;
        if (usedIds.has(fb.id)) continue;
        usedIds.add(fb.id);
        const rarity = rollStandardRarity(rng, run?.rarityLuckBonus || 0);
        const val = fb.id === "rupt_hp"
            ? Math.round(fb.basePct * (rarity.id === "epic" ? 2 : (rarity.id === "rare" ? 1.5 : 1)))
            : Math.round(fb.basePct * rarity.mult);
        const roleLbl = BOON_ROLE_LABELS[fb.role] || "SAPHY";
        picks.push({
            id: `${fb.id}_${rarity.id}`,
            kind: "family",
            family: fb.family,
            role: fb.role,
            rarity,
            tag: `${fb.familyLabel} · ${roleLbl} // ${rarity.label}`,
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
    if (!Array.isArray(run.boonRoles)) run.boonRoles = [];
    if (!Array.isArray(run.synergies)) run.synergies = [];

    if (choice.kind === "hammer" && choice._raw) {
        choice._raw.apply(run, save);
        equipWeaponAspect(run, choice._raw.id);
        run.boons.push(`★ ${choice.title}`);
    } else if (choice.kind === "module") {
        const modId = choice._mod?.id || choice.id;
        equipWeaponModule(run, modId);
        run.boons.push(`★ ${choice._mod?.title || choice.title}`);
    } else if (choice.kind === "lunar" && (choice._node || choice._raw)) {
        const skId = choice.skillId || choice._node?.skillId || choice._raw?.skillId;
        const nodeId = choice._node?.id || choice._raw?.id || choice.id;
        if (skId && !unlockSkillNode(run, skId, nodeId)) {
            choice._raw?.apply?.(run, save);
            if (choice._raw?.id) run.skillMod = choice._raw.id;
        }
        run.boons.push(`☾ ${choice.title}`);
    } else if (choice.kind === "synergy" && choice._raw) {
        choice._raw.apply(run, save);
        run.synergies.push(choice.id);
        run.boons.push(`✦ ${choice.title}`);
    } else if (choice.kind === "chip") {
        const chipId = choice._chip?.id || choice.id;
        const stacks = addChipToRun(run, chipId, 1);
        const title = choice._chip?.title || choice.title || chipId;
        run.boons.push(`◈ ${title}${stacks > 1 ? ` ×${stacks}` : ""}`);
    } else if (choice.kind === "family" && choice._raw) {
        choice._raw.apply(run, choice._val);
        if (!run.boonFamilies.includes(choice.family)) run.boonFamilies.push(choice.family);
        if (!run.boonRoles.includes(choice._raw.id)) run.boonRoles.push(choice._raw.id);
        run.boons.push(`${choice.title}${choice.rarity?.id !== "common" ? ` (${choice.rarity.label})` : ""}`);
    }
}

const FAMILY_PALETTES = {
    volt:    { tint: "#6ee7ff", glow: "rgba(110, 231, 255, 0.62)", secondary: "#dffaff" },
    cryo:    { tint: "#a5c8ff", glow: "rgba(165, 200, 255, 0.58)", secondary: "#eef4ff" },
    ruptura: { tint: "#ffb36b", glow: "rgba(255, 179, 107, 0.60)", secondary: "#fff0d6" },
    tiempo:  { tint: "#ffe28a", glow: "rgba(255, 226, 138, 0.65)", secondary: "#fff8dc" },
    oxido:     { tint: "#d4845a", glow: "rgba(212, 132, 90, 0.62)",  secondary: "#ffead6" },
    enlace:    { tint: "#e879f9", glow: "rgba(232, 121, 249, 0.60)", secondary: "#fae8ff" },
    estampido: { tint: "#fb923c", glow: "rgba(251, 146, 60, 0.64)",  secondary: "#ffedd5" },
    bruma:     { tint: "#c8a0ff", glow: "rgba(200, 160, 255, 0.56)", secondary: "#eef2ff" }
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

const CODEX_FAMILY_ORDER = ["volt", "cryo", "ruptura", "tiempo", "oxido", "enlace", "estampido", "bruma"];
const CODEX_FAMILY_META = {
    volt:      { id: "volt",      label: "ARCO",      color: FAMILY_PALETTES.volt.tint },
    cryo:      { id: "cryo",      label: "ESCARCHA",  color: FAMILY_PALETTES.cryo.tint },
    ruptura:   { id: "ruptura",   label: "FRACTURA",  color: FAMILY_PALETTES.ruptura.tint },
    tiempo:    { id: "tiempo",    label: "VIGILIA",   color: FAMILY_PALETTES.tiempo.tint },
    oxido:     { id: "oxido",     label: "ÓXIDO",     color: FAMILY_PALETTES.oxido.tint },
    enlace:    { id: "enlace",    label: "ENLACE",    color: FAMILY_PALETTES.enlace.tint },
    estampido: { id: "estampido", label: "ESTAMPIDO", color: FAMILY_PALETTES.estampido.tint },
    bruma:     { id: "bruma",     label: "BRUMA",     color: FAMILY_PALETTES.bruma.tint }
};

export function getBuildCodexModel(run, equippedWeapon = "pulse", equippedSkill = null) {
    const safeRun = (run && typeof run === "object") ? run : {};
    const ownedFamilies = new Set(Array.isArray(safeRun.boonFamilies) ? safeRun.boonFamilies : []);
    const ownedSynergies = new Set(Array.isArray(safeRun.synergies) ? safeRun.synergies : []);
    const ownedRoles = new Set(Array.isArray(safeRun.boonRoles) ? safeRun.boonRoles : []);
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
                role: fb.role,
                roleLabel: BOON_ROLE_LABELS[fb.role] || "",
                spriteId: `boon_${fb.id}`,
                title: fb.title,
                basePct: fb.basePct,
                owned: ownedRoles.has(fb.id),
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
            spriteId: `boon_${syn.id}`,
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

    const chips = PROC_CHIPS.map((c) => {
        const stacks = getChipCount(safeRun, c.id);
        return {
            id: c.id,
            spriteId: c.spriteId,
            title: c.title,
            shortTag: c.shortTag,
            trigger: c.trigger,
            color: c.rarityColor,
            stacks,
            active: stacks > 0,
            desc: c.descFmt(Math.max(1, stacks))
        };
    });

    const weapons = Object.entries(WEAPON_TREES).map(([wId, branches]) => {
        const reg = WEAPONS_REGISTRY[wId];
        const isEquipped = wId === equippedWeapon;
        const pickedBranch = branches.find((br) => br.id === pickedWeaponMod) || null;
        const ownedMods = getOwnedWeaponModules(safeRun, wId);
        const modules = (WEAPON_MODULES[wId] || []).map((m) => ({
            id: m.id,
            title: m.title,
            desc: m.desc,
            owned: ownedMods.includes(m.id)
        }));
        return {
            id: wId,
            spriteId: `mod_${wId}`,
            name: reg?.name || wId.toUpperCase(),
            shortName: reg?.shortName || wId.toUpperCase(),
            controlMode: reg?.controlMode === "2B" ? "2B" : "1B",
            m2Label: reg?.m2Label || null,
            m2Tag: reg?.m2Tag || null,
            tag: reg?.tag || "",
            unlockZone: reg?.unlockZone || 1,
            isEquipped,
            pickedBranchId: pickedBranch ? pickedBranch.id : null,
            pickedModulesCount: ownedMods.length,
            maxModules: MAX_WEAPON_MODULES,
            modules,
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
        const isPassivePaso = sId === "dash";
        const reg = SKILLS_REGISTRY[sId];
        const isEquipped = isPassivePaso ? true : Boolean(equippedSkill && sId === equippedSkill);
        const pickedMod = mods.find((m) => m.id === pickedSkillMod) || null;
        const constellation = getSkillConstellationModel(safeRun, sId);
        const unlockedCount = getSkillUnlockedNodes(safeRun, sId).length;
        return {
            id: sId,
            isPassivePaso,
            spriteId: `lun_${sId}`,
            name: isPassivePaso ? "Constelación de Paso" : (reg?.name || sId.toUpperCase()),
            shortName: isPassivePaso ? "PASO" : (reg?.shortName || sId.toUpperCase()),
            tag: isPassivePaso ? "SIEMPRE ACTIVA · ESPACIO / SHIFT" : (reg?.tag || ""),
            icon: isPassivePaso ? "dash" : (reg?.icon || sId),
            zoneExclusive: isPassivePaso ? 1 : (reg?.zoneExclusive || 1),
            isEquipped,
            pickedModId: pickedMod ? pickedMod.id : null,
            constellation,
            unlockedCount,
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

    return { families, synergies, chips, weapons, skills };
}
