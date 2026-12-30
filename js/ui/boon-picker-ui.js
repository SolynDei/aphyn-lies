// Relicario Boon Picker Cards & Metadata Resolver (DOM-free helpers, XSS-safe)
// Differentiates Saphy / Sinergia / Luna / Módulo / Chip with 48x48 pixel-art sprites,
// origin ribbons, rarity indicators, compact impact chips, and Dúo synergy hints.

import { buildPixelSpriteSvg, resolvePixelSpriteId } from "../data/pixel-sprites.js";
import { FAMILY_BOONS, SYNERGY_BOONS, WEAPON_TREES, SKILL_TREES } from "../data/builds.js";
import { PROC_CHIPS } from "../data/proc-items.js";
import { escapeRichHtml, renderRichText } from "../data/rich-text.js";

const PILLAR_META = {
    saphy:   { label: "SAPHY",     cls: "is-pillar-saphy",   symbol: "◆" },
    synergy: { label: "SINERGIA",  cls: "is-pillar-synergy", symbol: "✦" },
    lunar:   { label: "LUNA",      cls: "is-pillar-lunar",   symbol: "☾" },
    module:  { label: "MÓDULO",    cls: "is-pillar-module",  symbol: "★" },
    chip:    { label: "CHIP",      cls: "is-pillar-chip",    symbol: "◈" }
};

const RARITY_STARS = {
    common:  "◆",
    rare:    "◆◆",
    epic:    "◆◆◆",
    synergy: "✦✦",
    hammer:  "★",
    lunar:   "☾",
    chip:    "◈"
};

const FAMILY_LABELS = {
    volt:      "ARCO",
    cryo:      "ESCARCHA",
    ruptura:   "FRACTURA",
    tiempo:    "VIGILIA",
    oxido:     "ÓXIDO",
    enlace:    "ENLACE",
    estampido: "ESTAMPIDO",
    bruma:     "BRUMA"
};

// Precomputed lookup maps for fast, deterministic sprite resolution
const WEAPON_BY_MOD_ID = new Map();
const WEAPON_BY_MOD_TITLE = new Map();
for (const [wId, branches] of Object.entries(WEAPON_TREES)) {
    for (const br of branches) {
        WEAPON_BY_MOD_ID.set(br.id, wId);
        WEAPON_BY_MOD_TITLE.set(br.title.toLowerCase(), wId);
    }
}

const SKILL_BY_MOD_ID = new Map();
const SKILL_BY_MOD_TITLE = new Map();
for (const [sId, mods] of Object.entries(SKILL_TREES)) {
    for (const m of mods) {
        SKILL_BY_MOD_ID.set(m.id, sId);
        SKILL_BY_MOD_TITLE.set(m.title.toLowerCase(), sId);
    }
}

const FAMILY_BY_TITLE = new Map(FAMILY_BOONS.map((b) => [b.title.toLowerCase(), b.id]));
const SYN_BY_TITLE = new Map(SYNERGY_BOONS.map((s) => [s.title.toLowerCase(), s.id]));
const CHIP_BY_TITLE = new Map(PROC_CHIPS.map((c) => [c.title.toLowerCase(), c.spriteId]));

function safeSprite(id, fallback = "boon_volt_rate") {
    return resolvePixelSpriteId(id) || fallback;
}

function findFamilyIdFromChoice(boon) {
    if (boon?._raw?.id && resolvePixelSpriteId(`boon_${boon._raw.id}`)) return boon._raw.id;
    const rawId = String(boon?.id || "");
    const stripped = rawId.replace(/_(common|rare|epic)$/i, "");
    if (stripped && resolvePixelSpriteId(`boon_${stripped}`)) return stripped;
    if (boon?.family === "oxido" || stripped.startsWith("oxido")) return "oxido";
    const byTitle = FAMILY_BY_TITLE.get(String(boon?.title || "").toLowerCase());
    if (byTitle) return byTitle;
    return null;
}

export function extractBoonImpactBadges(boon) {
    if (Array.isArray(boon?.badges) && boon.badges.length > 0) {
        return boon.badges.slice(0, 3).map((b) => String(b).trim()).filter(Boolean);
    }
    const desc = String(boon?.desc || "");
    if (!desc) return [];
    const out = [];
    const patterns = [
        { re: /([+-]\d+%)\s*(?:de\s+)?(?:m[aá]s\s+)?(?:da[ñn]o|crit|cr[ií]tico)/i, fmt: (m) => `${m[1]} DAÑO` },
        { re: /(\d+%)\s*m[aá]s\s+r[aá]pido/i, fmt: (m) => `+${m[1]} CAD.` },
        { re: /([+-]\d+%)\s*(?:de\s+)?(?:probabilidad\s+de\s+)?cr[ií]tico/i, fmt: (m) => `${m[1]} CRÍT.` },
        { re: /([+-]\d+%)\s*(?:de\s+)?(?:el\s+tiempo\s+de\s+recarga|cooldown|enfriamiento)/i, fmt: (m) => `${m[1]} CD` },
        { re: /([+-]\d+%)\s*(?:de\s+)?cadencia/i, fmt: (m) => `${m[1]} CAD.` },
        { re: /([+-]\d+%)\s*(?:de\s+)?(?:tu\s+)?velocidad\s+de\s+vuelo/i, fmt: (m) => `${m[1]} VEL.` },
        { re: /(\+\d+)\s*(?:de\s+)?Vida\s+M[aá]xima/i, fmt: (m) => `${m[1]} HP MÁX` },
        { re: /(\+\d+)\s*HP/i, fmt: (m) => `${m[1]} HP` },
        { re: /(\+\d+)\s*Oro/i, fmt: (m) => `${m[1]} ORO` },
        { re: /(\+\d+\s*arcos?)/i, fmt: (m) => m[1].toUpperCase() },
        { re: /(\+\d+\s*salto)/i, fmt: () => "+1 ARCO" },
        { re: /(\+\d+\s*proyectil(?:es)?)/i, fmt: (m) => m[1].replace(/proyectiles?/i, "PROY.").toUpperCase() },
        { re: /(\+\d+\s*perforaci[oó]n)/i, fmt: (m) => m[1].replace(/perforaci[oó]n/i, "PERF.").toUpperCase() },
        { re: /rebotan\s+hasta\s+(\d+)\s*veces/i, fmt: (m) => `${m[1]} REBOTES` },
        { re: /(\d+%)\s*da[ñn]o\)/i, fmt: (m) => `${m[1]} ECO` },
        { re: /ensancha\s+([+-]\d+%)\s+la\s+ventana/i, fmt: (m) => `${m[1]} VENTANA` },
        { re: /(\+\d+%)\s*(?:de\s+)?(?:el\s+)?poder\s+de\s+habilidad/i, fmt: (m) => `${m[1]} HAB.` },
        { re: /(\+\d+%)\s*(?:de\s+)?(?:m[aá]s\s+)?longitud/i, fmt: (m) => `${m[1]} LARGO` },
        { re: /(\+\d+\.\d+s)\s*(?:de\s+)?duraci[oó]n/i, fmt: (m) => `${m[1]} DUR.` },
        { re: /(\+\d+\s*Cargas?\s+Reales?)/i, fmt: () => "+2 CARGAS" },
        { re: /(\+\d+%)\s*(?:m[aá]s\s+)?r[aá]pido\s+y\s+la\s+detonaci[oó]n/i, fmt: (m) => `${m[1]} CARGA` },
        { re: /Hackea\s+un\s+(\d+%)\s+m[aá]s\s+r[aá]pido/i, fmt: (m) => `+${m[1]} HACK` },
        { re: /(\+\d+%)\s*de\s+radio/i, fmt: (m) => `${m[1]} RADIO` }
    ];
    for (const p of patterns) {
        if (out.length >= 3) break;
        const m = desc.match(p.re);
        if (m) {
            const label = p.fmt(m);
            if (!out.includes(label)) out.push(label);
        }
    }
    return out;
}

export function findUnlockedSynergyHint(family, run = null) {
    if (!family) return null;
    const ownedFamilies = new Set(Array.isArray(run?.boonFamilies) ? run.boonFamilies : []);
    const ownedSynergies = new Set(Array.isArray(run?.synergies) ? run.synergies : []);
    const withPick = new Set(ownedFamilies);
    withPick.add(family);

    // Priority 1: Picking this boon immediately unlocks an unowned Synergy Dúo!
    for (const syn of SYNERGY_BOONS) {
        if (ownedSynergies.has(syn.id)) continue;
        if (!syn.req.includes(family)) continue;
        const wasReady = syn.req.every((f) => ownedFamilies.has(f));
        const nowReady = syn.req.every((f) => withPick.has(f));
        if (!wasReady && nowReady) {
            return { ready: true, text: `Desbloquea Dúo: ${syn.title}` };
        }
    }
    // Priority 2: Subtle hint showing one paired family Dúo
    for (const syn of SYNERGY_BOONS) {
        if (ownedSynergies.has(syn.id)) continue;
        if (!syn.req.includes(family)) continue;
        const other = syn.req.find((f) => f !== family);
        return { ready: false, text: `Con ${FAMILY_LABELS[other] || other.toUpperCase()}: ${syn.title}` };
    }
    return null;
}

export function resolveBoonCardMeta(boon, run = null) {
    const kind = String(boon?.kind || "family").toLowerCase();
    const rarityId = String(boon?.rarity?.id || (kind === "synergy" ? "synergy" : (kind === "hammer" || kind === "module" ? "hammer" : (kind === "lunar" ? "lunar" : (kind === "chip" ? "chip" : "common"))))).toLowerCase();
    const rarityLabel = String(boon?.rarity?.label || rarityId.toUpperCase());

    let pillar = "saphy";
    let spriteId = "boon_volt_rate";
    let synergyHint = null;

    if (kind === "synergy") {
        pillar = "synergy";
        const synId = boon?._raw?.id || boon?.id || SYN_BY_TITLE.get(String(boon?.title || "").toLowerCase());
        spriteId = safeSprite(synId ? `boon_${synId}` : "", "boon_syn_storm");
    } else if (kind === "hammer" || kind === "module") {
        pillar = "module";
        const wId = boon?._raw?.weaponId || boon?.weaponId || WEAPON_BY_MOD_ID.get(boon?.id) || WEAPON_BY_MOD_TITLE.get(String(boon?.title || "").toLowerCase());
        spriteId = safeSprite(wId ? `mod_${wId}` : "", "mod_pulse");
    } else if (kind === "lunar") {
        pillar = "lunar";
        const sId = boon?._raw?.skillId || boon?.skillId || SKILL_BY_MOD_ID.get(boon?.id) || SKILL_BY_MOD_TITLE.get(String(boon?.title || "").toLowerCase());
        spriteId = safeSprite(sId ? `lun_${sId}` : "", "lun_dash");
    } else if (kind === "chip") {
        pillar = "chip";
        spriteId = safeSprite(boon?.spriteId || "boon_chip", "boon_chip");
    } else {
        pillar = "saphy";
        const fId = findFamilyIdFromChoice(boon);
        spriteId = safeSprite(fId ? `boon_${fId}` : "", "boon_volt_rate");
        synergyHint = findUnlockedSynergyHint(boon?.family || boon?._raw?.family || null, run);
    }

    const pm = PILLAR_META[pillar] || PILLAR_META.saphy;
    return {
        spriteId,
        pillar,
        pillarLabel: pm.label,
        pillarClass: pm.cls,
        pillarSymbol: pm.symbol,
        rarityId,
        rarityLabel,
        rarityStars: RARITY_STARS[rarityId] || "◆",
        badges: extractBoonImpactBadges(boon),
        synergyHint
    };
}

export function resolveBoonSpriteFromLabel(label, { weaponId = null, skillId = null } = {}) {
    const raw = String(label || "").trim();
    if (!raw) return "boon_volt_rate";
    const clean = raw
        .replace(/^[★☾✦◈◆]\s*/, "")
        .replace(/\s*\((?:COMÚN|RARO|ÉPICO|SINERGIA|LUNAR|MÓDULO|CHIP)\)\s*$/i, "")
        .trim()
        .toLowerCase();

    if (raw.startsWith("★")) {
        const w = WEAPON_BY_MOD_TITLE.get(clean) || weaponId;
        return safeSprite(w ? `mod_${w}` : "", "mod_pulse");
    }
    if (raw.startsWith("☾")) {
        const s = SKILL_BY_MOD_TITLE.get(clean) || skillId;
        return safeSprite(s ? `lun_${s}` : "", "lun_dash");
    }
    if (raw.startsWith("✦")) {
        const syn = SYN_BY_TITLE.get(clean);
        return safeSprite(syn ? `boon_${syn}` : "", "boon_syn_storm");
    }
    if (raw.startsWith("◈")) {
        const cleanChip = clean.replace(/\s*×\d+$/i, "").trim();
        return safeSprite(CHIP_BY_TITLE.get(cleanChip) || "", "boon_chip");
    }
    const fam = FAMILY_BY_TITLE.get(clean);
    if (fam) return safeSprite(`boon_${fam}`, "boon_volt_rate");
    if (clean.includes("óxido") || clean.includes("oxido")) return "boon_oxido";
    return "boon_volt_rate";
}

export function buildBoonPickerCard(boon, run = null) {
    const meta = resolveBoonCardMeta(boon, run);
    const spriteSvg = buildPixelSpriteSvg(meta.spriteId, { size: 48, animated: true, cls: "boon-rc-sprite" });
    const chipsHtml = meta.badges.length > 0
        ? `<div class="boon-rc-chips">${meta.badges.map((b) => `<span class="boon-rc-chip">${escapeRichHtml(b)}</span>`).join("")}</div>`
        : "";
    const hintHtml = meta.synergyHint
        ? `<div class="boon-rc-hint${meta.synergyHint.ready ? " is-ready" : ""}">${meta.synergyHint.ready ? "✦ " : ""}${renderRichText(meta.synergyHint.text, { autoKeywords: true, maxIconsPerKey: 0 })}</div>`
        : "";
    const cleanTag = String(boon?.tag || meta.rarityLabel)
        .replace(/^LUNAR\s*·\s*(.+?)\s*·\s*LUNAR$/i, "LUNAR · $1");

    const bodyHtml = `
        <span class="boon-rc-corner is-tl" aria-hidden="true"></span>
        <span class="boon-rc-corner is-tr" aria-hidden="true"></span>
        <span class="boon-rc-corner is-bl" aria-hidden="true"></span>
        <span class="boon-rc-corner is-br" aria-hidden="true"></span>
        <div class="boon-rc-ribbon">
            <span class="boon-rc-pillar">${meta.pillarSymbol} ${escapeRichHtml(meta.pillarLabel)}</span>
            <span class="boon-rc-stars" aria-label="${escapeRichHtml(meta.rarityLabel)}">${escapeRichHtml(meta.rarityStars)}</span>
        </div>
        <div class="boon-rc-pedestal" aria-hidden="true">
            <span class="boon-rc-aura"></span>
            ${spriteSvg}
        </div>
        <div class="option-card-tag boon-rc-tag">${escapeRichHtml(cleanTag)}</div>
        <div class="option-card-title boon-rc-title">${renderRichText(boon?.title || "", { spriteSize: 13 })}</div>
        ${chipsHtml}
        <div class="option-card-desc boon-rc-desc">${renderRichText(boon?.desc || "", { spriteSize: 13 })}</div>
        ${hintHtml}
    `;

    const cardClass = [
        boon?.cardClass || "",
        "boon-rc-card",
        meta.pillarClass,
        `is-rarity-${meta.rarityId}`
    ].filter(Boolean).join(" ");

    return {
        cardClass,
        bodyHtml,
        tagHtml: `${meta.pillarSymbol} ${escapeRichHtml(boon?.tag || meta.pillarLabel)}`,
        title: boon?.title || "",
        desc: boon?.desc || "",
        meta
    };
}
