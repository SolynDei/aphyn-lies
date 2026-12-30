// Pure DOM-free 10-Node Skill Constellations (Nivel 5B: 7 skills x 10 nodes = 70 nodes!)
// DAG Path (7 selectable picks per run):
//   T1 Inicio (root) -> T2 Rama A/B (exclusive legacy SKILL_TREES IDs)
//   -> T3 Conducto A/B (exclusive) -> T4 Núcleo procCoeff -> T5 Sello A/B (exclusive)
//   -> T6 Catalizador -> T7 Cumbre (apex)

import { SKILL_TREES } from "./builds-core-trees.js";

const SKILL_NODE_TEMPLATES = {
    dash: { name: "PASO", root: "Aceleración Inicial", cA: "Impulso Ágil", cB: "Impulso Firme", core: "Estela Reactiva", sA: "Ojo de Viento", sB: "Casco de Fase", cat: "Resonador de Paso", apex: "Vórtice de Fase" },
    railgun: { name: "RAILGUN", root: "Condensador Base", cA: "Carga Rápida", cB: "Carga Densa", core: "Núcleo Resonante", sA: "Mira Lunar", sB: "Blindaje de Riel", cat: "Acelerador Óptico", apex: "Rayo Absoluto" },
    shield: { name: "ESCUDO", root: "Malla Lunar", cA: "Malla Fluida", cB: "Malla Pesada", core: "Prisma Activo", sA: "Reflejo Crítico", sB: "Coraza de Plata", cat: "Eco de Égida", apex: "Égida Total" },
    flare: { name: "BENGALA", root: "Mecha de Plata", cA: "Ignición Ágil", cB: "Ignición Viva", core: "Pulso Fotónico", sA: "Destello Preciso", sB: "Resplandor Tibio", cat: "Lente Solar", apex: "Sol Cautivo" },
    greatsword: { name: "ESPADÓN", root: "Empuñadura Viva", cA: "Templado Ágil", cB: "Hoja Densa", core: "Filo Conductor", sA: "Corte Letal", sB: "Guardia Alta", cat: "Marca Virtuosa", apex: "Sentencia Lunar" },
    emp: { name: "EMP", root: "Bobina de Pulso", cA: "Ciclo Corto", cB: "Alto Voltaje", core: "Campo Saturado", sA: "Falla Crítica", sB: "Célula Auxiliar", cat: "Nodo de Choque", apex: "Apagón Mayor" },
    chrono: { name: "CRONÓMETRO", root: "Escape 04:17", cA: "Cuerda Corta", cB: "Engranaje Fino", core: "Aguja Fina", sA: "Visión Exacta", sB: "Péndulo Firme", cat: "Sello 04:17", apex: "Hora Detenida" }
};

export const SKILL_CONSTELLATIONS = Object.fromEntries(
    Object.entries(SKILL_TREES).map(([skillId, branches]) => {
        const t = SKILL_NODE_TEMPLATES[skillId] || {
            name: skillId.toUpperCase(), root: "Inicio", cA: "Conducto A", cB: "Conducto B",
            core: "Núcleo", sA: "Sello A", sB: "Sello B", cat: "Catalizador", apex: "Cumbre"
        };
        const [brA, brB] = branches;
        return [skillId, [
            {
                id: `${skillId}_root`, skillId, slot: "root", tier: 1, requires: [],
                title: t.root, tag: `LUNAR · ${t.name} · 1/7`,
                desc: "Abre la constelación: -10% enfriamiento y +12% poder de habilidad.",
                badges: ["-10% CD", "+12% PODER"],
                bonuses: { cdMult: 0.90, powerMult: 0.12 }
            },
            {
                id: brA.id, skillId, slot: "branchA", tier: 2,
                requires: [`${skillId}_root`], exclusiveWith: brB.id, isLegacySkillMod: true,
                title: brA.title, tag: `${brA.tag} · 2/7`, desc: brA.desc, applyLegacy: brA.apply
            },
            {
                id: brB.id, skillId, slot: "branchB", tier: 2,
                requires: [`${skillId}_root`], exclusiveWith: brA.id, isLegacySkillMod: true,
                title: brB.title, tag: `${brB.tag} · 2/7`, desc: brB.desc, applyLegacy: brB.apply
            },
            {
                id: `${skillId}_cond_a`, skillId, slot: "conduitA", tier: 3,
                requiresAny: [brA.id, brB.id], exclusiveWith: `${skillId}_cond_b`,
                title: t.cA, tag: `CONDUCTO A · ${t.name} · 3/7`,
                desc: "+0.20 procCoeff en la habilidad y -8% enfriamiento.",
                badges: ["+0.20 PROC", "-8% CD"],
                bonuses: { procBonus: 0.20, cdMult: 0.92 }
            },
            {
                id: `${skillId}_cond_b`, skillId, slot: "conduitB", tier: 3,
                requiresAny: [brA.id, brB.id], exclusiveWith: `${skillId}_cond_a`,
                title: t.cB, tag: `CONDUCTO B · ${t.name} · 3/7`,
                desc: "+18% poder de habilidad y +10% velocidad de vuelo.",
                badges: ["+18% PODER", "+10% VEL."],
                bonuses: { powerMult: 0.18, speedMult: 1.10 }
            },
            {
                id: `${skillId}_core`, skillId, slot: "core", tier: 4,
                requiresAny: [`${skillId}_cond_a`, `${skillId}_cond_b`],
                title: t.core, tag: `NÚCLEO · ${t.name} · 4/7`,
                desc: "+0.35 procCoeff en esta habilidad y +14% poder adicional.",
                badges: ["+0.35 PROC", "+14% PODER"],
                bonuses: { procBonus: 0.35, powerMult: 0.14 }
            },
            {
                id: `${skillId}_seal_a`, skillId, slot: "sealA", tier: 5,
                requires: [`${skillId}_core`], exclusiveWith: `${skillId}_seal_b`,
                title: t.sA, tag: `SELLO A · ${t.name} · 5/7`,
                desc: "+10% probabilidad de crítico y +0.15 procCoeff.",
                badges: ["+10% CRÍT.", "+0.15 PROC"],
                bonuses: { critChance: 0.10, procBonus: 0.15 }
            },
            {
                id: `${skillId}_seal_b`, skillId, slot: "sealB", tier: 5,
                requires: [`${skillId}_core`], exclusiveWith: `${skillId}_seal_a`,
                title: t.sB, tag: `SELLO B · ${t.name} · 5/7`,
                desc: "+18 Vida Máxima (repara +18) y -8% enfriamiento.",
                badges: ["+18 HP MÁX", "-8% CD"],
                bonuses: { maxHpBonus: 18, cdMult: 0.92 }
            },
            {
                id: `${skillId}_cat`, skillId, slot: "catalyst", tier: 6,
                requiresAny: [`${skillId}_seal_a`, `${skillId}_seal_b`],
                title: t.cat, tag: `CATALIZADOR · ${t.name} · 6/7`,
                desc: "+0.25 procCoeff y +16% poder de habilidad.",
                badges: ["+0.25 PROC", "+16% PODER"],
                bonuses: { procBonus: 0.25, powerMult: 0.16 }
            },
            {
                id: `${skillId}_apex`, skillId, slot: "apex", tier: 7,
                requires: [`${skillId}_cat`],
                title: t.apex, tag: `CUMBRE · ${t.name} · 7/7`,
                desc: "Cumbre lunar: -14% enfriamiento, +25% poder y +0.30 procCoeff.",
                badges: ["-14% CD", "+25% PODER", "+0.30 PROC"],
                bonuses: { cdMult: 0.86, powerMult: 0.25, procBonus: 0.30 }
            }
        ]];
    })
);

export const CONSTELLATION_RUN_PATH_LEN = 7;

export function getSkillUnlockedNodes(run, skillId) {
    const raw = run?.skillNodes?.[skillId];
    const set = new Set(Array.isArray(raw) ? raw : []);
    if (run?.skillMod) {
        const match = (SKILL_CONSTELLATIONS[skillId] || []).find((n) => n.id === run.skillMod);
        if (match) {
            set.add(`${skillId}_root`);
            set.add(match.id);
        }
    }
    return [...set];
}

export function hasSkillNode(run, skillId, nodeId) {
    return getSkillUnlockedNodes(run, skillId).includes(nodeId);
}

export function getAvailableSkillNodes(run, skillId) {
    const nodes = SKILL_CONSTELLATIONS[skillId] || [];
    if (!nodes.length) return [];
    const owned = new Set(getSkillUnlockedNodes(run, skillId));
    return nodes.filter((n) => {
        if (owned.has(n.id)) return false;
        if (n.exclusiveWith && owned.has(n.exclusiveWith)) return false;
        if (Array.isArray(n.requires) && !n.requires.every((r) => owned.has(r))) return false;
        if (Array.isArray(n.requiresAny) && !n.requiresAny.some((r) => owned.has(r))) return false;
        return true;
    });
}

export function unlockSkillNode(run, skillId, nodeId) {
    const node = (SKILL_CONSTELLATIONS[skillId] || []).find((n) => n.id === nodeId);
    if (!run || !node) return false;
    if (!run.skillNodes || typeof run.skillNodes !== "object") run.skillNodes = {};
    const cur = new Set(getSkillUnlockedNodes(run, skillId));
    if (cur.has(nodeId)) return false;
    cur.add(nodeId);
    run.skillNodes[skillId] = [...cur];

    if (node.isLegacySkillMod) {
        run.skillMod = node.id;
        node.applyLegacy?.(run);
    } else if (node.bonuses) {
        if (node.bonuses.cdMult) {
            run.offCdMult = (run.offCdMult || 1) * node.bonuses.cdMult;
            run.defCdMult = (run.defCdMult || 1) * node.bonuses.cdMult;
        }
        if (node.bonuses.powerMult) {
            run.railDmgMult = (run.railDmgMult || 1) + node.bonuses.powerMult;
        }
        if (node.bonuses.speedMult) {
            run.moveSpeed = Math.round((run.moveSpeed || 315) * node.bonuses.speedMult);
        }
        if (node.bonuses.critChance) {
            run.critChance = (run.critChance || 0) + node.bonuses.critChance;
        }
        if (node.bonuses.maxHpBonus) {
            run.maxHp = (run.maxHp || 60) + node.bonuses.maxHpBonus;
            run.hp = Math.min(run.maxHp, (run.hp || run.maxHp) + node.bonuses.maxHpBonus);
        }
    }
    return true;
}

export function getSkillConstellationBonuses(run, skillId) {
    const owned = new Set(getSkillUnlockedNodes(run, skillId));
    let procBonus = 0;
    for (const n of (SKILL_CONSTELLATIONS[skillId] || [])) {
        if (owned.has(n.id) && n.bonuses?.procBonus) procBonus += n.bonuses.procBonus;
    }
    return {
        nodeCount: owned.size,
        totalNodes: CONSTELLATION_RUN_PATH_LEN,
        procBonus
    };
}

export function rollSkillConstellationChoices(run, skillId, count = 1, rng = Math.random) {
    if (!skillId || !SKILL_CONSTELLATIONS[skillId]) return [];
    const avail = getAvailableSkillNodes(run, skillId);
    if (!avail.length) return [];
    const shuffled = [...avail].sort(() => rng() - 0.5);
    return shuffled.slice(0, Math.max(1, Math.min(avail.length, count))).map((n) => ({
        id: n.id,
        kind: "lunar",
        skillId,
        rarity: { id: "lunar", label: n.slot === "apex" ? "CUMBRE LUNAR" : "CONSTELACIÓN", color: "#9ce6f2" },
        tag: n.tag,
        title: n.title,
        desc: n.desc,
        badges: n.badges ? [...n.badges] : undefined,
        cardClass: "is-lunar",
        _node: n,
        _raw: n
    }));
}

export function getSkillConstellationModel(run, skillId) {
    const nodes = SKILL_CONSTELLATIONS[skillId] || [];
    const owned = new Set(getSkillUnlockedNodes(run, skillId));
    const avail = new Set(getAvailableSkillNodes(run, skillId).map((n) => n.id));
    return nodes.map((n) => {
        const status = owned.has(n.id)
            ? "owned"
            : (n.exclusiveWith && owned.has(n.exclusiveWith)
                ? "blocked"
                : (avail.has(n.id) ? "ready" : "locked"));
        return {
            id: n.id,
            slot: n.slot,
            tier: n.tier,
            title: n.title,
            desc: n.desc,
            status
        };
    });
}
