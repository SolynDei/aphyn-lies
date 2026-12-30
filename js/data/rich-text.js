// Safe Token-Based Rich Text Parser with Inline Pixel-Art Micro-Sprites & Colored Keywords
// 100% DOM-free & XSS-safe: escapes ALL HTML first, never accepts raw markup, and enforces
// strict Unicode word boundaries so keywords never match inside unrelated words.

import { buildPixelSpriteSvg } from "./pixel-sprites.js";

const MINI_CROWN_SVG = `<svg class="px-svg rt-crown-svg" viewBox="0 0 16 16" width="13" height="13" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="11" width="12" height="2" fill="#e5c158"/><rect x="2" y="6" width="2" height="5" fill="#ffe88e"/><rect x="7" y="4" width="2" height="7" fill="#ffe88e"/><rect x="12" y="6" width="2" height="5" fill="#ffe88e"/><rect x="4" y="8" width="3" height="3" fill="#e5c158"/><rect x="9" y="8" width="3" height="3" fill="#e5c158"/><rect x="7" y="7" width="2" height="2" fill="#e03256"/></svg>`;
const MINI_SHIELD_SVG = `<svg class="px-svg rt-shield-svg" viewBox="0 0 16 16" width="13" height="13" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="2" width="10" height="2" fill="#9ce6f2"/><rect x="2" y="4" width="12" height="5" fill="#38bdf8"/><rect x="3" y="9" width="10" height="2" fill="#1d6ea8"/><rect x="5" y="11" width="6" height="2" fill="#1d6ea8"/><rect x="7" y="13" width="2" height="2" fill="#0e3a66"/><rect x="4" y="4" width="8" height="4" fill="#e8fbff" opacity="0.35"/><rect x="7" y="4" width="2" height="7" fill="#ffe88e"/></svg>`;
const MINI_APHEM_SVG = `<svg class="px-svg rt-aphem-svg" viewBox="0 0 16 16" width="13" height="13" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg"><rect x="6" y="1" width="4" height="3" fill="#ff2644"/><rect x="4" y="4" width="8" height="3" fill="#ffdbe0"/><rect x="2" y="7" width="12" height="3" fill="#ff2644"/><rect x="4" y="10" width="8" height="3" fill="#b80d2d"/><rect x="6" y="13" width="4" height="2" fill="#4a0612"/><rect x="7" y="5" width="2" height="5" fill="#fcfaf2"/></svg>`;

export function escapeRichHtml(str) {
    return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

// Explicit bracket tokens usable anywhere in VN, door labels, shop notes & toasts
const EXPLICIT_TOKENS = {
    flor:            { kind: "sprite", sprite: "flower_simple", cls: "rt-flower",  label: "" },
    flores:          { kind: "sprite", sprite: "flower_simple", cls: "rt-flower",  label: "" },
    flor_luna:       { kind: "sprite", sprite: "flower_simple", cls: "rt-flower",  label: "" },
    flor_aurora:     { kind: "sprite", sprite: "seed_aurora",   cls: "rt-aurora",  label: "" },
    flor_eclipse:    { kind: "sprite", sprite: "seed_eclipse",  cls: "rt-eclipse", label: "" },
    ramo:            { kind: "sprite", sprite: "flower_bundle", cls: "rt-flower",  label: "" },
    maceta:          { kind: "sprite", sprite: "flower_pot",    cls: "rt-seed",    label: "" },
    saco:            { kind: "sprite", sprite: "flower_sack",   cls: "rt-gold",    label: "" },
    oro:             { kind: "sprite", sprite: "gold",          cls: "rt-gold",    label: "" },
    semilla:         { kind: "sprite", sprite: "seed_luna",     cls: "rt-seed",    label: "" },
    semilla_luna:    { kind: "sprite", sprite: "seed_luna",     cls: "rt-seed",    label: "" },
    semilla_aurora:  { kind: "sprite", sprite: "seed_aurora",   cls: "rt-aurora",  label: "" },
    semilla_eclipse: { kind: "sprite", sprite: "seed_eclipse",  cls: "rt-eclipse", label: "" },
    petalo:          { kind: "sprite", sprite: "petal",         cls: "rt-petal",   label: "" },
    petalos:         { kind: "sprite", sprite: "petal",         cls: "rt-petal",   label: "" },
    regadera:        { kind: "sprite", sprite: "watering_can",  cls: "rt-dew",     label: "" },
    riego:           { kind: "sprite", sprite: "watering_can",  cls: "rt-dew",     label: "" },
    rocio:           { kind: "sprite", sprite: "dew",           cls: "rt-dew",     label: "" },
    arbol:           { kind: "sprite", sprite: "tree",          cls: "rt-tree",    label: "" },
    arbol_flores:    { kind: "sprite", sprite: "tree",          cls: "rt-tree",    label: "" },
    escudo:          { kind: "svg",    svg: MINI_SHIELD_SVG,    cls: "rt-shield",  label: "" },
    ficha:           { kind: "sprite", sprite: "token",         cls: "rt-token",   label: "" },
    fichas:          { kind: "sprite", sprite: "token",         cls: "rt-token",   label: "" },
    corazon:         { kind: "sprite", sprite: "heart",         cls: "rt-heart",   label: "" },
    vida:            { kind: "sprite", sprite: "heart",         cls: "rt-heart",   label: "" },
    obsequio:        { kind: "sprite", sprite: "gift",          cls: "rt-gift",    label: "" },
    obsequios:       { kind: "sprite", sprite: "gift",          cls: "rt-gift",    label: "" },
    pacto:           { kind: "svg",    svg: MINI_CROWN_SVG,     cls: "rt-pact",    label: "" },
    calor:           { kind: "svg",    svg: MINI_CROWN_SVG,     cls: "rt-pact",    label: "" },
    vinculo:         { kind: "sprite", sprite: "heart",         cls: "rt-bond",    label: "" },
    divergencia:     { kind: "tag",    cls: "rt-div",           label: "" },
    mapa_cofre:      { kind: "sprite", sprite: "map_chest",     cls: "rt-gold",    label: "" },
    mapa_tienda:     { kind: "sprite", sprite: "map_shop",      cls: "rt-flower",  label: "" },
    mapa_saphy:      { kind: "sprite", sprite: "map_saphy",     cls: "rt-petal",   label: "" },
    mapa_monolito:   { kind: "sprite", sprite: "map_monolith",  cls: "rt-eclipse", label: "" },
    mapa_minijefe:   { kind: "sprite", sprite: "map_miniboss",  cls: "rt-heart",   label: "" },
    mapa_servidor:   { kind: "sprite", sprite: "map_server",    cls: "rt-dew",     label: "" },
    mapa_salida:     { kind: "sprite", sprite: "map_exit",      cls: "rt-flower",  label: "" },
    mapa_pilar:      { kind: "sprite", sprite: "map_pillar",    cls: "rt-dew",     label: "" },
    gift_cinta_blanca:     { kind: "sprite", sprite: "gift_cinta_blanca",     cls: "rt-gold",   label: "" },
    gift_lentes_lab:       { kind: "sprite", sprite: "gift_lentes_lab",       cls: "rt-gold",   label: "" },
    gift_flor_cristal:     { kind: "sprite", sprite: "gift_flor_cristal",     cls: "rt-gold",   label: "" },
    gift_reloj_roto:       { kind: "sprite", sprite: "gift_reloj_roto",       cls: "rt-gold",   label: "" },
    gift_traje_gancho:     { kind: "sprite", sprite: "gift_traje_gancho",     cls: "rt-gold",   label: "" },
    gift_llave_alada:      { kind: "sprite", sprite: "gift_llave_alada",      cls: "rt-aurora", label: "" },
    gift_modulo_interceptor:{ kind: "sprite", sprite: "gift_modulo_interceptor", cls: "rt-aphem", label: "" },
    modulo_interceptor:    { kind: "sprite", sprite: "gift_modulo_interceptor", cls: "rt-aphem", label: "" },
    gift_cafe_lunar:       { kind: "sprite", sprite: "gift_cafe_lunar",       cls: "rt-gift",   label: "" },
    gift_estrella_papel:   { kind: "sprite", sprite: "gift_estrella_papel",   cls: "rt-gift",   label: "" },
    gift_broche_luna:      { kind: "sprite", sprite: "gift_broche_luna",      cls: "rt-gift",   label: "" },
    gift_bufanda_tejida:   { kind: "sprite", sprite: "gift_bufanda_tejida",   cls: "rt-gift",   label: "" },
    gift_termo_tibio:      { kind: "sprite", sprite: "gift_termo_tibio",      cls: "rt-gift",   label: "" },
    gift_brujula_rota:     { kind: "sprite", sprite: "gift_brujula_rota",     cls: "rt-gift",   label: "" },
    gift_cinta_casette:    { kind: "sprite", sprite: "gift_cinta_casette",    cls: "rt-gift",   label: "" },
    gift_galleta_estrella: { kind: "sprite", sprite: "gift_galleta_estrella", cls: "rt-gift",   label: "" },
    gift_dado_marfil:      { kind: "sprite", sprite: "gift_dado_marfil",      cls: "rt-gift",   label: "" },
    gift_frasco_luciernaga:{ kind: "sprite", sprite: "gift_frasco_luciernaga",cls: "rt-gift",   label: "" },
    gift_pluma_zafiro:     { kind: "sprite", sprite: "gift_pluma_zafiro",     cls: "rt-gift",   label: "" },
    gift_campanita_plata:  { kind: "sprite", sprite: "gift_campanita_plata",  cls: "rt-gift",   label: "" },
    gift_nota_doblada:     { kind: "sprite", sprite: "gift_nota_doblada",     cls: "rt-gift",   label: "" },
    gift_peine_ambar:      { kind: "sprite", sprite: "gift_peine_ambar",      cls: "rt-gift",   label: "" },
    gift_llavero_nave:     { kind: "sprite", sprite: "gift_llavero_nave",     cls: "rt-gift",   label: "" },
    gift_canica_nebula:    { kind: "sprite", sprite: "gift_canica_nebula",    cls: "rt-gift",   label: "" },
    // Build families, statuses & combat keywords (Nivel 5E)
    tension:    { kind: "sprite", sprite: "boon_volt_rate",   cls: "rt-volt",   label: "" },
    arco:       { kind: "sprite", sprite: "boon_volt_rate",   cls: "rt-volt",   label: "" },
    escarcha:   { kind: "sprite", sprite: "boon_cryo_atk",    cls: "rt-cryo",   label: "" },
    fisura:     { kind: "sprite", sprite: "boon_rupt_atk",    cls: "rt-rupt",   label: "" },
    fractura:   { kind: "sprite", sprite: "boon_rupt_atk",    cls: "rt-rupt",   label: "" },
    choque:     { kind: "sprite", sprite: "boon_rupt_atk",    cls: "rt-rupt",   label: "" },
    eco:        { kind: "sprite", sprite: "boon_time_echo",   cls: "rt-time",   label: "" },
    vigilia:    { kind: "sprite", sprite: "boon_time_echo",   cls: "rt-time",   label: "" },
    oxido:      { kind: "sprite", sprite: "boon_oxido_atk",   cls: "rt-oxido",  label: "" },
    enlace:     { kind: "sprite", sprite: "boon_enlace_atk",  cls: "rt-enlace", label: "" },
    carga:      { kind: "sprite", sprite: "boon_estamp_atk",  cls: "rt-estamp", label: "" },
    estampido:  { kind: "sprite", sprite: "boon_estamp_atk",  cls: "rt-estamp", label: "" },
    bruma:      { kind: "sprite", sprite: "boon_bruma_atk",   cls: "rt-bruma",  label: "" },
    aphem:      { kind: "svg",    svg: MINI_APHEM_SVG,        cls: "rt-aphem",  label: "" },
    hemorragia: { kind: "sprite", sprite: "mod_lance",        cls: "rt-bleed",  label: "" },
    critico:    { kind: "sprite", sprite: "boon_time_crit",   cls: "rt-crit",   label: "" },
    paso:       { kind: "sprite", sprite: "lun_dash",         cls: "rt-paso",   label: "" },
    proccoeff:  { kind: "sprite", sprite: "boon_chip",        cls: "rt-proc",   label: "" },
    duo:        { kind: "sprite", sprite: "boon_syn_storm",   cls: "rt-duo",    label: "" },
    modulo:     { kind: "sprite", sprite: "mod_pulse",        cls: "rt-mod",    label: "" }
};

const KNOWN_KEYS = new Set(["E", "Q", "SHIFT", "ESC", "SPACE", "ESPACIO", "TAB", "B", "T", "R", "DEBUG"]);
const KNOWN_BTNS = new Set(["A", "B", "C", "AUTO"]);

// Ordered longest-first so "Semilla Eclipse" beats "Semilla", "Saco de Flores" beats "Flores", etc.
const AUTO_KEYWORD_RULES = [
    { key: "tree",            re: /[aá]rbol\s+de\s+flores/giu,        sprite: "tree",          cls: "rt-tree" },
    { key: "dew",             re: /roc[ií]o\s+de\s+la\s+fuente/giu,   sprite: "dew",           cls: "rt-dew" },
    { key: "seed_aurora",     re: /roc[ií]o\s+aurora/giu,             sprite: "seed_aurora",   cls: "rt-aurora" },
    { key: "dew",             re: /roc[ií]o\s+diario/giu,             sprite: "dew",           cls: "rt-dew" },
    { key: "seed_eclipse",    re: /semillas?\s+eclipse/giu,           sprite: "seed_eclipse",  cls: "rt-eclipse" },
    { key: "seed_aurora",     re: /semillas?\s+aurora/giu,            sprite: "seed_aurora",   cls: "rt-aurora" },
    { key: "seed_luna",       re: /semillas?\s+lunar(?:es)?/giu,      sprite: "seed_luna",     cls: "rt-seed" },
    { key: "seed_eclipse",    re: /bendici[oó]n\s+eclipse/giu,        sprite: "seed_eclipse",  cls: "rt-eclipse" },
    { key: "seed_eclipse",    re: /pulso\s+eclipse/giu,               sprite: "seed_eclipse",  cls: "rt-eclipse" },
    { key: "seed_eclipse",    re: /flor(?:es)?\s+eclipse/giu,         sprite: "seed_eclipse",  cls: "rt-eclipse" },
    { key: "seed_aurora",     re: /bendici[oó]n\s+aurora/giu,         sprite: "seed_aurora",   cls: "rt-aurora" },
    { key: "seed_aurora",     re: /flor(?:es)?\s+aurora/giu,          sprite: "seed_aurora",   cls: "rt-aurora" },
    { key: "petal",           re: /p[eé]talos?\s+lunar(?:es)?/giu,    sprite: "petal",         cls: "rt-petal" },
    { key: "token",           re: /fichas?\s+m3r/giu,                 sprite: "token",         cls: "rt-token" },
    { key: "flower_sack",     re: /sacos?\s+de\s+flores/giu,          sprite: "flower_sack",   cls: "rt-gold" },
    { key: "flower_pot",      re: /macetas?\s+floridas?/giu,          sprite: "flower_pot",    cls: "rt-seed" },
    { key: "flower_bundle",   re: /ramos?\s+lunar(?:es)?/giu,         sprite: "flower_bundle", cls: "rt-flower" },
    { key: "flower_simple",   re: /flor(?:es)?\s+lunar(?:es)?/giu,    sprite: "flower_simple", cls: "rt-flower" },
    { key: "gift_box",        re: /cajas?\s+de\s+obsequios/giu,       sprite: "gift",          cls: "rt-gift" },
    { key: "pact",            re: /altar\s+de\s+pactos/giu,           svg: MINI_CROWN_SVG,     cls: "rt-pact" },
    { key: "watering_can",    re: /regadera|riego/giu,                sprite: "watering_can",  cls: "rt-dew" },
    { key: "dew",             re: /roc[ií]o/giu,                      sprite: "dew",           cls: "rt-dew" },
    { key: "shield",          re: /escudos?/giu,                      svg: MINI_SHIELD_SVG,    cls: "rt-shield" },
    { key: "seed_luna",       re: /semillas?/giu,                     sprite: "seed_luna",     cls: "rt-seed" },
    { key: "petal",           re: /p[eé]talos?/giu,                   sprite: "petal",         cls: "rt-petal" },
    { key: "token",           re: /fichas?/giu,                       sprite: "token",         cls: "rt-token" },
    { key: "flower_simple",   re: /flor(?:es)?/giu,                   sprite: "flower_simple", cls: "rt-flower" },
    { key: "gold",            re: /oro/giu,                           sprite: "gold",          cls: "rt-gold" },
    { key: "heart",           re: /coraz[oó]n(?:es)?|vida(?:\s+m[aá]x\.?)?/giu, sprite: "heart", cls: "rt-heart" },
    { key: "gift",            re: /obsequios?|reliquias?/giu,         sprite: "gift",          cls: "rt-gift" },
    { key: "pact",            re: /pactos?|calor/giu,                 svg: MINI_CROWN_SVG,     cls: "rt-pact" },
    { key: "bond",            re: /v[ií]nculo|afinidad/giu,           cls: "rt-bond" },
    { key: "div",             re: /divergencia|inestabilidad/giu,     cls: "rt-div" },
    // Build families, statuses & combat triggers (Nivel 5E, longest-first!)
    { key: "crit",            re: /probabilidad\s+de\s+cr[ií]tico/giu, sprite: "boon_time_crit",  cls: "rt-crit" },
    { key: "aphem",           re: /a\.phem/giu,                        svg: MINI_APHEM_SVG,       cls: "rt-aphem" },
    { key: "bleed",           re: /hemorragias?/giu,                   sprite: "mod_lance",       cls: "rt-bleed" },
    { key: "proccoeff",       re: /proccoeff/giu,                      sprite: "boon_chip",       cls: "rt-proc" },
    { key: "estampido",       re: /estampidos?/giu,                    sprite: "boon_estamp_atk", cls: "rt-estamp" },
    { key: "escarcha",        re: /escarcha/giu,                       sprite: "boon_cryo_atk",   cls: "rt-cryo" },
    { key: "fractura",        re: /fractura/giu,                       sprite: "boon_rupt_atk",   cls: "rt-rupt" },
    { key: "tension",         re: /tensi[oó]n/giu,                     sprite: "boon_volt_rate",  cls: "rt-volt" },
    { key: "vigilia",         re: /vigilia/giu,                        sprite: "boon_time_echo",  cls: "rt-time" },
    { key: "choque",          re: /choques?/giu,                       sprite: "boon_rupt_atk",   cls: "rt-rupt" },
    { key: "fisura",          re: /fisura/giu,                         sprite: "boon_rupt_atk",   cls: "rt-rupt" },
    { key: "enlace",          re: /enlace/giu,                         sprite: "boon_enlace_atk", cls: "rt-enlace" },
    { key: "oxido",           re: /[oó]xido/giu,                       sprite: "boon_oxido_atk",  cls: "rt-oxido" },
    { key: "bruma",           re: /bruma/giu,                          sprite: "boon_bruma_atk",  cls: "rt-bruma" },
    { key: "carga",           re: /cargas?/giu,                        sprite: "boon_estamp_atk", cls: "rt-estamp" },
    { key: "crit",            re: /cr[ií]ticos?/giu,                   sprite: "boon_time_crit",  cls: "rt-crit" },
    { key: "mod",             re: /m[oó]dulos?|aspectos?/giu,          sprite: "mod_pulse",       cls: "rt-mod" },
    { key: "duo",             re: /d[uú]os?/giu,                       sprite: "boon_syn_storm",  cls: "rt-duo" },
    { key: "arco",            re: /arcos?/giu,                         sprite: "boon_volt_rate",  cls: "rt-volt" },
    { key: "paso",            re: /paso/giu,                           sprite: "lun_dash",        cls: "rt-paso" },
    { key: "eco",             re: /ecos?/giu,                          sprite: "boon_time_echo",  cls: "rt-time" }
];

// Single combined Unicode-boundary regex built safely from rules (longest patterns first)
const COMBINED_AUTO_RE = new RegExp(
    `(?<![\\p{L}\\p{N}_])(${AUTO_KEYWORD_RULES.map((r) => `(?:${r.re.source})`).join("|")})(?![\\p{L}\\p{N}_])`,
    "giu"
);

const TOKEN_RE = /\[([a-zA-Z0-9_]+(?::[a-zA-Z0-9_]+)?)\]/g;

function iconSpan(spec, spriteSize = 13) {
    if (spec.sprite) {
        return `<span class="rt-ico" aria-hidden="true">${buildPixelSpriteSvg(spec.sprite, { size: spriteSize, animated: false })}</span>`;
    }
    if (spec.svg) {
        return `<span class="rt-ico" aria-hidden="true">${spec.svg}</span>`;
    }
    return "";
}

function matchAutoRule(text) {
    for (const rule of AUTO_KEYWORD_RULES) {
        const testRe = new RegExp(`^(?:${rule.re.source})$`, "iu");
        if (testRe.test(text)) return rule;
    }
    return null;
}

// Removes explicit [token] icon markers so typewriter/voice timing & plain logs stay clean.
export function stripRichTokens(raw) {
    return String(raw ?? "").replace(TOKEN_RE, (full, inner) => {
        const low = inner.toLowerCase();
        if (EXPLICIT_TOKENS[low]) return "";
        if (low.startsWith("tecla:")) return `[${inner.slice(6).toUpperCase()}]`;
        if (low.startsWith("btn:")) return `[${inner.slice(4).toUpperCase()}]`;
        return full;
    }).replace(/\s{2,}/g, " ").trimStart();
}

function enrichPlainSegment(seg, spriteSize, iconCounts, maxIconsPerKey) {
    const out = [];
    let last = 0;
    COMBINED_AUTO_RE.lastIndex = 0;
    let m;
    while ((m = COMBINED_AUTO_RE.exec(seg)) !== null) {
        if (m.index > last) out.push(escapeRichHtml(seg.slice(last, m.index)));
        const word = m[0];
        const rule = matchAutoRule(word);
        if (!rule) {
            out.push(escapeRichHtml(word));
        } else {
            const used = iconCounts.get(rule.key) || 0;
            const showIcon = (rule.sprite || rule.svg) && used < maxIconsPerKey;
            if (showIcon) iconCounts.set(rule.key, used + 1);
            out.push(`<span class="rt-kw ${rule.cls}">${showIcon ? iconSpan(rule, spriteSize) : ""}${escapeRichHtml(word)}</span>`);
        }
        last = COMBINED_AUTO_RE.lastIndex;
    }
    if (last < seg.length) out.push(escapeRichHtml(seg.slice(last)));
    return out.join("");
}

export function renderRichText(raw, opts = {}) {
    const {
        autoKeywords = true,
        maxIconsPerKey = 1,
        spriteSize = 13
    } = opts;

    const str = String(raw ?? "");
    if (!str) return "";

    const iconCounts = new Map();
    const out = [];
    let last = 0;
    TOKEN_RE.lastIndex = 0;
    let m;

    while ((m = TOKEN_RE.exec(str)) !== null) {
        if (m.index > last) {
            const plain = str.slice(last, m.index);
            out.push(autoKeywords ? enrichPlainSegment(plain, spriteSize, iconCounts, maxIconsPerKey) : escapeRichHtml(plain));
        }
        const rawInner = m[1];
        const low = rawInner.toLowerCase();
        const up = rawInner.toUpperCase();

        if (EXPLICIT_TOKENS[low]) {
            const spec = EXPLICIT_TOKENS[low];
            const k = spec.sprite || low;
            iconCounts.set(k, (iconCounts.get(k) || 0) + 1);
            if (spec.kind === "tag") {
                out.push(`<span class="rt-kw ${spec.cls}"></span>`);
            } else {
                out.push(`<span class="rt-tok ${spec.cls}">${iconSpan(spec, spriteSize)}</span>`);
            }
        } else if (low.startsWith("tecla:")) {
            const keyLbl = rawInner.slice(6).toUpperCase();
            out.push(`<kbd class="rt-kbd">${escapeRichHtml(keyLbl)}</kbd>`);
        } else if (low.startsWith("btn:")) {
            const btnLbl = rawInner.slice(4).toUpperCase();
            const bCls = btnLbl === "A" || btnLbl === "B" || btnLbl === "C" ? ` is-${btnLbl.toLowerCase()}` : "";
            out.push(`<kbd class="rt-btn-chip${bCls}">${escapeRichHtml(btnLbl)}</kbd>`);
        } else if (KNOWN_KEYS.has(up)) {
            out.push(`<kbd class="rt-kbd">${escapeRichHtml(up)}</kbd>`);
        } else if (KNOWN_BTNS.has(up) && up === "AUTO") {
            out.push(`<kbd class="rt-btn-chip is-auto">AUTO</kbd>`);
        } else {
            out.push(escapeRichHtml(m[0]));
        }
        last = TOKEN_RE.lastIndex;
    }

    if (last < str.length) {
        const tail = str.slice(last);
        out.push(autoKeywords ? enrichPlainSegment(tail, spriteSize, iconCounts, maxIconsPerKey) : escapeRichHtml(tail));
    }

    return out.join("");
}
