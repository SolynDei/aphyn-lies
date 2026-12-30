// La Escotilla A/B (8 Dual Rows) + Separated Field Gear (incl. Silueta replacing nightVision)
// 100% DOM-free & backwards-compatible with legacy save.upgrades.

export const ESCOTILLA_ROWS = [
    {
        id: "esc_arsenal",
        title: "Arsenal",
        icon: "up_damage",
        maxLevel: 3,
        costs: [3, 6, 10],
        sideA: { id: "cadencia", label: "Cadencia", shortDesc: "+5% cadencia/nv", statFmt: (lv) => `+${lv * 5}% CAD.` },
        sideB: { id: "peso", label: "Peso", shortDesc: "+5% daño/nv", statFmt: (lv) => `+${lv * 5}% DAÑO` }
    },
    {
        id: "esc_chasis",
        title: "Chasis",
        icon: "up_maxhp",
        maxLevel: 3,
        costs: [4, 7, 12],
        sideA: { id: "casco", label: "Casco", shortDesc: "+12 HP/nv (+2 arm. nv 3)", statFmt: (lv) => `+${lv * 12} HP${lv >= 3 ? " · +2 ARM" : ""}` },
        sideB: { id: "sutura", label: "Sutura", shortDesc: "+4/+6/+8 HP al limpiar sala", statFmt: (lv) => (lv <= 0 ? "0 HP/SALA" : `+${[0, 4, 6, 8][lv]} HP/SALA`) }
    },
    {
        id: "esc_transito",
        title: "Tránsito",
        icon: "up_movespeed",
        maxLevel: 3,
        costs: [3, 6, 9],
        sideA: { id: "pulso", label: "Pulso", shortDesc: "-6% CD/nv", statFmt: (lv) => `-${lv * 6}% CD` },
        sideB: { id: "ligereza", label: "Ligereza", shortDesc: "+6% vel. · +0.08s iFrames/nv", statFmt: (lv) => `+${lv * 6}% VEL · +${(lv * 0.08).toFixed(2)}s` }
    },
    {
        id: "esc_balistica",
        title: "Balística",
        icon: "up_accuracy",
        maxLevel: 3,
        costs: [2, 4, 7],
        sideA: { id: "foco", label: "Foco", shortDesc: "-14% disp. · +3% crít./nv", statFmt: (lv) => `-${lv * 14}% DISP · +${lv * 3}% CRÍT` },
        sideB: { id: "alcance", label: "Alcance", shortDesc: "+7% vel. proy. y alcance/nv", statFmt: (lv) => `+${lv * 7}% ALC.` }
    },
    {
        id: "esc_boca",
        title: "Boca",
        icon: "up_pierce",
        maxLevel: 2,
        costs: [7, 14],
        sideA: { id: "perforacion", label: "Perforación", shortDesc: "+1 perf./nv", statFmt: (lv) => `+${lv} PERF.` },
        sideB: { id: "salva", label: "Salva", shortDesc: "+1 proy./nv (escala dupScale)", statFmt: (lv) => `+${lv} PROY.` }
    },
    {
        id: "esc_guia",
        title: "Guía",
        icon: "up_homing",
        maxLevel: 3,
        costs: [6, 11, 17],
        sideA: { id: "seguimiento", label: "Seguimiento", shortDesc: "Guiado 0.35 / 0.65 / 0.95", statFmt: (lv) => (lv <= 0 ? "OFF" : `GUIADO ${[0, 0.35, 0.65, 0.95][lv].toFixed(2)}`) },
        sideB: { id: "mando", label: "Mando", shortDesc: "+10% aliados, Ecos y ondas/nv", statFmt: (lv) => `+${lv * 10}% MANDO` }
    },
    {
        id: "esc_condicion",
        title: "Condición",
        icon: "up_cooldown",
        maxLevel: 3,
        costs: [4, 7, 11],
        sideA: { id: "marca_doble", label: "Marca Doble", shortDesc: "+6% daño vs 2+ estados/nv", statFmt: (lv) => `+${lv * 6}% (2+ EST.)` },
        sideB: { id: "primer_golpe", label: "Primer Golpe", shortDesc: "+14% daño vs HP lleno/nv", statFmt: (lv) => `+${lv * 14}% (FULL HP)` }
    },
    {
        id: "esc_margen",
        title: "Margen",
        icon: "up_greed",
        maxLevel: 3,
        costs: [4, 8, 13],
        sideA: { id: "suerte", label: "Suerte de Salida", shortDesc: "+1 reroll · +4% Raro/Épico/nv", statFmt: (lv) => `+${lv} REROLL · +${lv * 4}%` },
        sideB: { id: "respaldo", label: "Respaldo", shortDesc: "Revive 25% / 40% / 55% HP", statFmt: (lv) => (lv <= 0 ? "OFF" : `REVIVE ${[0, 25, 40, 55][lv]}%`) }
    }
];

export const ESCOTILLA_ROW_BY_ID = Object.fromEntries(ESCOTILLA_ROWS.map((r) => [r.id, r]));

export const FIELD_GEAR_UPGRADES = [
    {
        key: "light",
        icon: "up_light",
        tier: "EQUIPO · LUZ",
        title: "Óptica de Linterna",
        shortTitle: "LINTERNA",
        desc: "Amplía el halo local y el cono de luz (140 → 326 px) en salas oscuras. Requisito de Silueta.",
        maxLevel: 4,
        costs: [2, 4, 7, 10],
        statFmt: (lvl) => (lvl === 0 ? "LUZ BASE" : `+${lvl * 30}% COBERTURA`)
    },
    {
        key: "radar",
        icon: "up_radar",
        tier: "EQUIPO · SENSOR",
        title: "Radar de Pulso",
        shortTitle: "RADAR",
        desc: "Enemigos ocultos o tras muros emiten pulsos leves. Requisito de Silueta.",
        maxLevel: 4,
        costs: [3, 6, 10, 15],
        statFmt: (lvl) => (lvl === 0 ? "DESACTIVADO" : `PERÍMETRO ${[0, 310, 460, 640, 860][lvl]}m`)
    },
    {
        key: "silueta",
        icon: "up_silueta",
        tier: "EQUIPO · TÁCTICO",
        title: "Silueta",
        shortTitle: "SILUETA",
        desc: "Reemplaza la antigua Omnivisión: cada 4 s emite un pulso que delata contornos enemigos durante 1.4 s sin borrar la penumbra.",
        maxLevel: 1,
        costs: [14],
        requires: [
            { key: "light", level: 3, label: "Linterna 3/4" },
            { key: "radar", level: 3, label: "Radar 3/4" }
        ],
        statFmt: (lvl) => (lvl > 0 ? "PULSO 4s / 1.4s" : "BLOQUEADO / OFF")
    },
    {
        key: "startGold",
        icon: "up_greed",
        tier: "EQUIPO · RESERVA",
        title: "Reserva de Oro",
        shortTitle: "FORTUNA",
        desc: "Inicias con +15 Oro por nivel y obtienes +12% más Oro en cofres.",
        maxLevel: 4,
        costs: [2, 4, 6, 9],
        statFmt: (lvl) => `+${lvl * 15} ORO / +${lvl * 12}%`
    },
    {
        key: "exploreSpeed",
        icon: "up_explorespeed",
        tier: "EQUIPO · TRÁNSITO",
        title: "Propulsores de Crucero",
        shortTitle: "CRUCERO",
        desc: "Aumenta +6% tu velocidad fuera de combate (Refugio, pasillos y salas despejadas).",
        maxLevel: 4,
        costs: [2, 4, 7, 11],
        statFmt: (lvl) => (lvl === 0 ? "VEL. BASE" : `+${lvl * 6}% EXPLORA`)
    }
];

export function ensureEscotillaState(save) {
    if (!save || typeof save !== "object") return save;
    if (!save.upgrades || typeof save.upgrades !== "object" || Array.isArray(save.upgrades)) {
        save.upgrades = {};
    }
    if (!save.escotillaAB || typeof save.escotillaAB !== "object" || Array.isArray(save.escotillaAB)) {
        save.escotillaAB = {};
    }
    // Seamless non-destructive migration: legacy nightVision -> silueta!
    if ((Number(save.upgrades.nightVision) || 0) >= 1 && !(Number(save.upgrades.silueta) >= 1)) {
        save.upgrades.silueta = 1;
    }
    for (const row of ESCOTILLA_ROWS) {
        const raw = save.escotillaAB[row.id];
        if (!raw || typeof raw !== "object") {
            save.escotillaAB[row.id] = { side: "A", level: 0 };
        } else {
            const side = raw.side === "B" ? "B" : "A";
            const lv = Math.max(0, Math.min(row.maxLevel, Math.floor(Number(raw.level) || 0)));
            save.escotillaAB[row.id] = { side, level: lv };
        }
    }
    return save;
}

export function getEscotillaRowState(save, rowId) {
    ensureEscotillaState(save);
    const row = ESCOTILLA_ROW_BY_ID[rowId];
    if (!row) return null;
    const cur = save.escotillaAB[rowId] || { side: "A", level: 0 };
    const maxed = cur.level >= row.maxLevel;
    return {
        row,
        side: cur.side,
        level: cur.level,
        maxLevel: row.maxLevel,
        maxed,
        nextCost: maxed ? 0 : (row.costs[cur.level] ?? 4)
    };
}

export function setEscotillaRowSide(save, rowId, side) {
    ensureEscotillaState(save);
    if (!ESCOTILLA_ROW_BY_ID[rowId]) return false;
    const nextSide = side === "B" ? "B" : "A";
    save.escotillaAB[rowId].side = nextSide;
    return true;
}

export function getEscotillaTotalABRanks(save) {
    if (!save?.escotillaAB || typeof save.escotillaAB !== "object") return 0;
    let total = 0;
    for (const row of ESCOTILLA_ROWS) {
        total += Math.max(0, Math.min(row.maxLevel, Math.floor(Number(save.escotillaAB[row.id]?.level) || 0)));
    }
    return total;
}

export function getFieldGearTotalRanks(save) {
    const up = save?.upgrades || {};
    let total = 0;
    for (const g of FIELD_GEAR_UPGRADES) {
        total += Math.max(0, Math.min(g.maxLevel, Math.floor(Number(up[g.key]) || 0)));
    }
    return total;
}

export function computeEscotillaRunBonuses(save) {
    const ab = save?.escotillaAB && typeof save.escotillaAB === "object" ? save.escotillaAB : {};
    const read = (id) => {
        const entry = ab[id];
        if (!entry || typeof entry !== "object") return { side: "A", lv: 0 };
        const maxLv = ESCOTILLA_ROW_BY_ID[id]?.maxLevel || 3;
        return {
            side: entry.side === "B" ? "B" : "A",
            lv: Math.max(0, Math.min(maxLv, Math.floor(Number(entry.level) || 0)))
        };
    };

    const out = {
        fireRateFactor: 1,
        damageBonus: 0,
        bonusMaxHp: 0,
        bonusArmor: 0,
        roomClearHeal: 0,
        cdFactor: 1,
        moveSpeedPct: 0,
        bonusIFrames: 0,
        spreadMult: 1,
        critBonus: 0,
        projSpeedBonus: 0,
        bonusPierce: 0,
        bonusProjectiles: 0,
        homingRate: 0,
        allyEchoBonus: 0,
        multiStatusDmgBonus: 0,
        firstHitDmgBonus: 0,
        rerolls: 0,
        rarityLuckBonus: 0,
        revivePct: 0,
        siluetaEnabled: (Number(save?.upgrades?.silueta) || 0) >= 1
    };

    const r1 = read("esc_arsenal");
    if (r1.lv > 0) {
        if (r1.side === "A") out.fireRateFactor = Math.pow(0.95, r1.lv);
        else out.damageBonus += r1.lv * 0.05;
    }
    const r2 = read("esc_chasis");
    if (r2.lv > 0) {
        if (r2.side === "A") {
            out.bonusMaxHp += r2.lv * 12;
            if (r2.lv >= 3) out.bonusArmor += 2;
        } else {
            out.roomClearHeal += [0, 4, 6, 8][r2.lv] || 0;
        }
    }
    const r3 = read("esc_transito");
    if (r3.lv > 0) {
        if (r3.side === "A") out.cdFactor = Math.pow(0.94, r3.lv);
        else {
            out.moveSpeedPct += r3.lv * 0.06;
            out.bonusIFrames += r3.lv * 0.08;
        }
    }
    const r4 = read("esc_balistica");
    if (r4.lv > 0) {
        if (r4.side === "A") {
            out.spreadMult = Math.max(0.45, 1 - r4.lv * 0.14);
            out.critBonus += r4.lv * 0.03;
        } else {
            out.projSpeedBonus += r4.lv * 0.07;
        }
    }
    const r5 = read("esc_boca");
    if (r5.lv > 0) {
        if (r5.side === "A") out.bonusPierce += r5.lv;
        else out.bonusProjectiles += r5.lv;
    }
    const r6 = read("esc_guia");
    if (r6.lv > 0) {
        if (r6.side === "A") out.homingRate = [0, 0.35, 0.65, 0.95][r6.lv] || 0;
        else out.allyEchoBonus += r6.lv * 0.10;
    }
    const r7 = read("esc_condicion");
    if (r7.lv > 0) {
        if (r7.side === "A") out.multiStatusDmgBonus += r7.lv * 0.06;
        else out.firstHitDmgBonus += r7.lv * 0.14;
    }
    const r8 = read("esc_margen");
    if (r8.lv > 0) {
        if (r8.side === "A") {
            out.rerolls += r8.lv;
            out.rarityLuckBonus += r8.lv * 0.04;
        } else {
            out.revivePct = [0, 0.25, 0.40, 0.55][r8.lv] || 0;
        }
    }
    return out;
}

export function computeEscotillaRefundSum(save) {
    ensureEscotillaState(save);
    let sum = 0;
    for (const row of ESCOTILLA_ROWS) {
        const lv = save.escotillaAB[row.id]?.level || 0;
        for (let i = 0; i < lv; i++) sum += (row.costs[i] ?? 4);
    }
    for (const g of FIELD_GEAR_UPGRADES) {
        const lv = Math.max(0, Math.min(g.maxLevel, Math.floor(Number(save.upgrades?.[g.key]) || 0)));
        for (let i = 0; i < lv; i++) sum += (g.costs[i] ?? 2);
    }
    return Math.max(sum, Number(save.upgradeSpentTotal) || 0);
}
