// Pure DOM-free Stackable Impact Chips (v1: 8 Run Chips)
// Separate from the 16 permanent Common Gifts in common-gifts.js (Refugio/M3R),
// so ZERO existing gifts/sprites/reactions are removed!

export const PROC_CHIPS = [
    {
        id: "chip_micro_missile",
        title: "Micro-misil",
        shortTag: "ON-HIT",
        spriteId: "chip_micro_missile",
        trigger: "onHit",
        baseChance: 0.18,
        procCoeff: 0.45,
        rarityColor: "#ffb36b",
        badges: ["18% ON-HIT", "TELED."],
        descFmt: (n) => `${Math.min(100, 18 * n)}% × procCoeff de lanzar un micro-misil guiado (${40 * n}% daño).`
    },
    {
        id: "chip_brass_coil",
        title: "Bobina de Latón",
        shortTag: "ON-HIT",
        spriteId: "chip_brass_coil",
        trigger: "onHit",
        baseChance: 0.22,
        procCoeff: 0.25,
        rarityColor: "#6ee7ff",
        badges: ["+TENSIÓN", "+ARCO"],
        descFmt: (n) => `${Math.min(100, 22 + (n - 1) * 10)}% × procCoeff de aplicar +1 Tensión (+${n - 1} salto extra).`
    },
    {
        id: "chip_rust_edge",
        title: "Filo Oxidado",
        shortTag: "ON-HIT",
        spriteId: "chip_rust_edge",
        trigger: "onHit",
        baseChance: 0.28,
        procCoeff: 0.25,
        rarityColor: "#d4845a",
        badges: ["+ÓXIDO", "CORROSIÓN"],
        descFmt: (n) => `${Math.min(100, 28 + (n - 1) * 10)}% × procCoeff de aplicar +${(1 + (n - 1) * 0.5).toFixed(n > 1 ? 1 : 0)} Óxido.`
    },
    {
        id: "chip_siphon",
        title: "Sifón",
        shortTag: "ON-KILL",
        spriteId: "chip_siphon",
        trigger: "onKill",
        baseChance: 1.0,
        procCoeff: 0,
        rarityColor: "#a4f0c4",
        badges: ["AL MATAR", "CURACIÓN"],
        descFmt: (n) => `Al matar recuperas +${1 + n} HP (exento de procCoeff, ICD 0.15 s).`
    },
    {
        id: "chip_final_burst",
        title: "Estallido Final",
        shortTag: "ON-KILL",
        spriteId: "chip_final_burst",
        trigger: "onKill",
        baseChance: 1.0,
        procCoeff: 0.35,
        rarityColor: "#ff7e98",
        badges: ["AL MATAR", "95px AOE"],
        descFmt: (n) => `Al matar detona una onda (95 px) de ${26 + 18 * (n - 1)} daño escalado.`
    },
    {
        id: "chip_red_lens",
        title: "Lente Roja",
        shortTag: "PASIVO",
        spriteId: "chip_red_lens",
        trigger: "passive",
        baseChance: 1.0,
        procCoeff: 0,
        rarityColor: "#ffe28a",
        badges: ["+10% CRÍT.", "+15% DMG CRÍT."],
        descFmt: (n) => `Acumulado ×${n}: +${10 * n}% crítico y +${15 * n}% daño crítico.`
    },
    {
        id: "chip_spring",
        title: "Resorte Sordo",
        shortTag: "PASIVO",
        spriteId: "chip_spring",
        trigger: "passive",
        baseChance: 1.0,
        procCoeff: 0,
        rarityColor: "#c4cde0",
        badges: ["DR HIPERB.", "+12% EMPUJE"],
        descFmt: (n) => `Reduce daño recibido en -${Math.round(computeHyperbolicDR(n) * 100)}% (hiperbólico) y +${12 * n}% empuje.`
    },
    {
        id: "chip_short_clock",
        title: "Reloj Corto",
        shortTag: "PASIVO",
        spriteId: "chip_short_clock",
        trigger: "passive",
        baseChance: 1.0,
        procCoeff: 0,
        rarityColor: "#9ce6f2",
        badges: ["CD HIPERB.", "PASO→CD"],
        descFmt: (n) => `Enfriamientos al ${Math.round(computeHyperbolicCdMult(n) * 100)}% (hiperbólico) y Paso reduce ${0.15 * n}s el CD.`
    }
];

export const PROC_CHIPS_BY_ID = Object.fromEntries(PROC_CHIPS.map((c) => [c.id, c]));

export function computeHyperbolicDR(stacks = 0) {
    const n = Math.max(0, Math.floor(Number(stacks) || 0));
    if (n <= 0) return 0;
    return 1 - 1 / (1 + 0.12 * n);
}

export function computeHyperbolicCdMult(stacks = 0) {
    const n = Math.max(0, Math.floor(Number(stacks) || 0));
    if (n <= 0) return 1.0;
    return 1 / (1 + 0.10 * n);
}

export function getChipCount(run, chipId) {
    return Math.max(0, Math.floor(Number(run?.runChips?.[chipId]) || 0));
}

export function addChipToRun(run, chipId, count = 1) {
    const chip = PROC_CHIPS_BY_ID[chipId];
    if (!run || !chip) return 0;
    if (!run.runChips || typeof run.runChips !== "object") run.runChips = {};
    const prev = getChipCount(run, chipId);
    const add = Math.max(1, Math.floor(Number(count) || 1));
    const next = prev + add;
    run.runChips[chipId] = next;

    // Apply incremental passive stat deltas cleanly without double-counting prior stacks
    if (chipId === "chip_red_lens") {
        run.critChance = (run.critChance || 0) + 0.10 * add;
        run.critDmgBonus = (run.critDmgBonus || 0) + 0.15 * add;
    } else if (chipId === "chip_short_clock") {
        const ratio = computeHyperbolicCdMult(next) / computeHyperbolicCdMult(prev);
        run.offCdMult = (run.offCdMult || 1) * ratio;
        run.defCdMult = (run.defCdMult || 1) * ratio;
    }
    return next;
}

export function rollProcChipChoices(run = null, count = 1, rng = Math.random) {
    const pool = [...PROC_CHIPS].sort(() => rng() - 0.5);
    return pool.slice(0, Math.max(1, Math.min(pool.length, count))).map((c) => buildChipBoonChoice(c.id, run));
}

export function buildChipBoonChoice(chipId, run = null) {
    const c = PROC_CHIPS_BY_ID[chipId] || PROC_CHIPS[0];
    const cur = getChipCount(run, c.id);
    const next = cur + 1;
    return {
        id: c.id,
        kind: "chip",
        spriteId: c.spriteId,
        rarity: { id: "chip", label: cur > 0 ? `CHIP ×${next}` : "CHIP APILABLE", color: c.rarityColor },
        tag: `CHIP // ${c.shortTag}${cur > 0 ? ` · ×${cur}→×${next}` : ""}`,
        title: c.title,
        desc: c.descFmt(next),
        badges: [...c.badges],
        cardClass: "is-pillar-chip",
        _chip: c
    };
}
