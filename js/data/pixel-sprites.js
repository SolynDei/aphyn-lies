// Single-Source 16x16 High-Craft Pixel-Art Sprite Atlas Facade (100% DOM-free)
// Canonical sprite matrices now live under js/data/sprites/ for clean maintenance.

import { PIXEL_PALETTE } from "./sprites/palette.js";
import { CURRENCY_SPRITES } from "./sprites/currencies.js";
import { UPGRADE_SPRITES } from "./sprites/upgrades.js";
import { UI_AND_WORLD_SPRITES } from "./sprites/ui-and-world.js";
import { MAP_ICON_SPRITES } from "./sprites/map-icons.js";
import { GIFT_SPRITES } from "./sprites/gifts.js";
import { BOON_SPRITES } from "./sprites/boons.js";

export { PIXEL_PALETTE };

export const PIXEL_SPRITES = {
    ...CURRENCY_SPRITES,
    ...UPGRADE_SPRITES,
    ...UI_AND_WORLD_SPRITES,
    ...MAP_ICON_SPRITES,
    ...GIFT_SPRITES,
    ...BOON_SPRITES
};

export const PIXEL_SPRITE_ALIASES = {
    flower: "flower_simple",
    simple: "flower_simple",
    ramo: "flower_bundle",
    maceta: "flower_pot",
    saco: "flower_sack",
    seed: "seed_luna",
    luna: "seed_luna",
    aurora: "seed_aurora",
    eclipse: "seed_eclipse",
    regadera: "watering_can",
    riego: "watering_can",
    rocio: "dew",
    arbol: "tree",
    arbol_flores: "tree",
    mapa_jugador: "map_player",
    mapa_cofre: "map_chest",
    mapa_tienda: "map_shop",
    mapa_saphy: "map_saphy",
    mapa_monolito: "map_monolith",
    mapa_minijefe: "map_miniboss",
    mapa_servidor: "map_server",
    mapa_salida: "map_exit",
    mapa_pilar: "map_pillar",
    mapa_incognita: "map_unknown",
    llave_alada: "gift_llave_alada",
    modulo_interceptor: "gift_modulo_interceptor",
    cinta_blanca: "gift_cinta_blanca",
    lentes_lab: "gift_lentes_lab",
    flor_cristal: "gift_flor_cristal",
    reloj_roto: "gift_reloj_roto",
    traje_gancho: "gift_traje_gancho"
};

export function resolvePixelSpriteId(id) {
    if (!id) return null;
    if (PIXEL_SPRITES[id]) return id;
    const aliased = PIXEL_SPRITE_ALIASES[id];
    return aliased && PIXEL_SPRITES[aliased] ? aliased : null;
}

export function getPixelSpriteSpec(id) {
    const key = resolvePixelSpriteId(id);
    if (!key) return null;
    const sp = PIXEL_SPRITES[key];
    return {
        id: key,
        size: 16,
        anim: sp.anim || "none",
        rows: sp.rows,
        glint: sp.glint || null,
        palette: sp.palette ? { ...PIXEL_PALETTE, ...sp.palette } : PIXEL_PALETTE
    };
}

function rleRects(rows, palette) {
    if (!rows) return "";
    let out = "";
    for (let y = 0; y < rows.length; y++) {
        const row = rows[y];
        let x = 0;
        while (x < row.length) {
            const ch = row[x];
            if (ch === "." || ch === " " || !palette[ch]) {
                x++;
                continue;
            }
            let w = 1;
            while (x + w < row.length && row[x + w] === ch) w++;
            out += `<rect x="${x}" y="${y}" width="${w}" height="1" fill="${palette[ch]}"/>`;
            x += w;
        }
    }
    return out;
}

const _svgCache = new Map();

export function buildPixelSpriteSvg(id, { size = 16, animated = true, cls = "" } = {}) {
    const spec = getPixelSpriteSpec(id);
    if (!spec) return "";
    const cacheKey = `${spec.id}|${animated ? 1 : 0}`;
    let inner = _svgCache.get(cacheKey);
    if (!inner) {
        const baseRects = rleRects(spec.rows, spec.palette);
        const glintRects = spec.glint && animated ? `<g class="px-glint">${rleRects(spec.glint, spec.palette)}</g>` : "";
        inner = `${baseRects}${glintRects}`;
        _svgCache.set(cacheKey, inner);
    }
    const animCls = animated && spec.anim && spec.anim !== "none" ? ` px-anim-${spec.anim}` : "";
    const extraCls = cls ? ` ${cls}` : "";
    return `<svg class="px-svg${animCls}${extraCls}" viewBox="0 0 16 16" width="${size}" height="${size}" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
}

