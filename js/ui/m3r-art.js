// High-Craft Animated Pixel-Art SVGs for UNIDAD-M3R, Stall Items, Tent Discount Card & Gachapon Machine
// Every SVG uses crispEdges integer grids for razor-sharp pixel art at any resolution.
import { getPixelSpriteSpec, resolvePixelSpriteId } from "../data/pixel-sprites.js";

function rle(rows, palette, ox = 0, oy = 0, override = null) {
    const out = [];
    for (let y = 0; y < rows.length; y++) {
        const line = rows[y];
        let x = 0;
        while (x < line.length) {
            const ch = line[x];
            if (ch === "." || ch === " ") { x++; continue; }
            const fill = override || palette[ch];
            if (!fill) { x++; continue; }
            let n = 1;
            while (x + n < line.length && line[x + n] === ch) n++;
            out.push(`<rect x="${ox + x}" y="${oy + y}" width="${n}" height="1" fill="${fill}"/>`);
            x += n;
        }
    }
    return out.join("");
}

function renderOutfitOverlay(outfit) {
    if (outfit === "taquero") {
        // Iconic Mexican sombrero + charro mustache pixel-art overlay!
        const hat = [
            "..............oooo..............",
            ".............oyGGyo.............",
            "............oyGyyGyo............",
            "...........oyGyyyyGyo...........",
            "..........orGwwwwwwGro..........",
            ".........ogrrggrrgggrgo.........",
            "....oooooyyyyyyyyyyyyyyooooo....",
            "..ooyGGyyyyyyggggyyyyyyyyGGyoo..",
            ".oyrGGyyrrrrrgggggrrrrryyGGrGyo.",
            "..oooooooooooooooooooooooooooo.."
        ];
        const pal = { o: "#140c06", y: "#e5c158", G: "#c99636", g: "#3e9b56", r: "#d62d42", w: "#fff3cc" };
        // Bigote charro centered right under visor (y=17..19)
        const mustache = [
            "...oooo...oooo...",
            ".oobbbbboobbbbbo.",
            "obbbobbbbbbboobbo",
            ".ooo..oooooo..oo."
        ];
        const mPal = { o: "#0d0907", b: "#2c1e16" };
        return `<g class="m3r-outfit-hat">${rle(hat, pal, 2, -1)}</g>
            <g class="m3r-outfit-mustache">${rle(mustache, mPal, 9, 17)}</g>`;
    }
    if (outfit === "barista") {
        const cap = [
            "......oooooooooooo......",
            "....ooccccccccccccoo....",
            "...occggggggggggggcco...",
            "..occcccccccccccccccco..",
            "..ooommmmmmmmmmmmmmoooo.",
            "......oooooooooooooooooo"
        ];
        const pal = { o: "#0d0f14", c: "#2b423a", g: "#98dbab", m: "#1c2b26" };
        return `<g class="m3r-outfit-hat">${rle(cap, pal, 6, 3)}</g>
            <rect x="15" y="26" width="6" height="2" fill="#3b7a61"/>
            <rect x="17" y="26" width="2" height="2" fill="#ffe28a"/>
            <rect class="m3r-steam s1" x="28" y="24" width="1" height="2" fill="#e9fbff"/>
            <rect class="m3r-steam s2" x="30" y="22" width="1" height="2" fill="#9ce6f2"/>`;
    }
    if (outfit === "gala") {
        const topHat = [
            "........oooooooo........",
            "........obbbbbbo........",
            "........obBBBbbO........",
            "........obbbbbbo........",
            "........orrrrrro........",
            "........oggggggo........",
            ".....oooooooooooooo.....",
            ".....obbbbbbbbbbbbo.....",
            "......oooooooooooo......"
        ];
        const pal = { o: "#09070b", b: "#241d29", B: "#3a2f42", O: "#140f17", r: "#8d1f35", g: "#e5c158" };
        return `<g class="m3r-outfit-hat">${rle(topHat, pal, 6, -1)}</g>
            <rect x="19" y="12" width="5" height="1" fill="#e5c158"/>
            <rect x="19" y="16" width="5" height="1" fill="#e5c158"/>
            <rect x="19" y="13" width="1" height="3" fill="#e5c158"/>
            <rect x="23" y="13" width="1" height="3" fill="#e5c158"/>
            <rect x="24" y="16" width="1" height="5" fill="#d8b458"/>
            <rect x="14" y="26" width="8" height="2" fill="#9e1e36"/>
            <rect x="17" y="26" width="2" height="2" fill="#ffe28a"/>`;
    }
    if (outfit === "glitch0417") {
        return `<g class="m3r-outfit-pem">
            <rect x="10" y="11" width="16" height="9" fill="#3a0712" opacity="0.72"/>
            <rect x="13" y="14" width="3" height="2" fill="#ff2644"/>
            <rect x="20" y="14" width="3" height="2" fill="#ff2644"/>
            <rect x="14" y="13" width="1" height="1" fill="#ffdbe0"/>
            <rect x="21" y="13" width="1" height="1" fill="#ffdbe0"/>
            <rect x="15" y="17" width="6" height="1" fill="#ff2644"/>
            <rect class="m3r-pem-bar" x="6" y="14" width="24" height="1" fill="#ff2644" opacity="0.9"/>
            <rect class="m3r-pem-bar b2" x="9" y="18" width="18" height="1" fill="#ffdbe0" opacity="0.85"/>
            <rect x="17" y="2" width="2" height="2" fill="#ff2644"/>
            <rect x="18" y="1" width="1" height="1" fill="#ffdbe0"/>
        </g>`;
    }
    return "";
}

export function renderM3RPortraitSvg({ outfit = "default", mood = "idle", size = 112 } = {}) {
    const talking = mood === "talk";
    return `<svg class="m3r-svg m3r-outfit-${outfit}${talking ? " is-talking" : ""}" viewBox="0 0 36 36" width="${size}" height="${size}" shape-rendering="crispEdges" aria-hidden="true">
        <rect x="7" y="7" width="22" height="24" fill="${outfit === "glitch0417" ? "rgba(255,38,68,0.14)" : "rgba(229,201,122,0.09)"}" class="m3r-halo"/>
        <g class="m3r-body-bob">
            <!-- Antenna -->
            <rect x="17" y="2" width="2" height="2" fill="${outfit === "glitch0417" ? "#ff2644" : "#9ce6f2"}" class="m3r-ant-bulb"/>
            <rect x="16" y="3" width="1" height="1" fill="#ffffff"/>
            <rect x="17" y="4" width="2" height="3" fill="#8b7d65"/>
            <!-- Head silhouette -->
            <rect x="10" y="7" width="16" height="1" fill="#0d0e14"/>
            <rect x="8" y="8" width="20" height="1" fill="#0d0e14"/>
            <rect x="7" y="9" width="22" height="13" fill="#0d0e14"/>
            <rect x="8" y="22" width="20" height="1" fill="#0d0e14"/>
            <rect x="10" y="23" width="16" height="1" fill="#0d0e14"/>
            <!-- Side ear bolts -->
            <rect x="5" y="13" width="2" height="5" fill="#0d0e14"/>
            <rect x="6" y="14" width="1" height="3" fill="#d8b458"/>
            <rect x="29" y="13" width="2" height="5" fill="#0d0e14"/>
            <rect x="29" y="14" width="1" height="3" fill="#d8b458"/>
            <!-- Ivory-brass casing -->
            <rect x="10" y="8" width="16" height="1" fill="#f6f2e6"/>
            <rect x="8" y="9" width="20" height="2" fill="#eae2cf"/>
            <rect x="8" y="11" width="20" height="9" fill="#dfd5be"/>
            <rect x="8" y="20" width="20" height="2" fill="#b8ac94"/>
            <rect x="10" y="22" width="16" height="1" fill="#8f836e"/>
            <rect x="9" y="9" width="6" height="1" fill="#ffffff"/>
            <rect x="8" y="10" width="2" height="9" fill="#f6f2e6"/>
            <rect x="26" y="10" width="2" height="10" fill="#a89b82"/>
            <rect x="12" y="9" width="12" height="1" fill="#d8b458"/>
            <!-- Visor screen -->
            <rect x="10" y="11" width="16" height="9" fill="#0d111a"/>
            <rect x="11" y="12" width="14" height="7" fill="#131e2b"/>
            <rect x="11" y="12" width="4" height="1" fill="#23374d"/>
            <!-- Animated eyes -->
            <g class="m3r-eyes">
                <rect x="13" y="14" width="3" height="2" fill="#9ce6f2"/>
                <rect x="14" y="13" width="1" height="1" fill="#e9fbff"/>
                <rect x="20" y="14" width="3" height="2" fill="#9ce6f2"/>
                <rect x="21" y="13" width="1" height="1" fill="#e9fbff"/>
            </g>
            <!-- Cheeks -->
            <rect x="12" y="16" width="2" height="1" fill="#e89a7e"/>
            <rect x="22" y="16" width="2" height="1" fill="#e89a7e"/>
            <!-- Animated mouth -->
            <g class="m3r-mouth">
                <rect x="16" y="17" width="4" height="1" fill="#ffe28a"/>
                <rect x="15" y="16" width="1" height="1" fill="#ffe28a"/>
                <rect x="20" y="16" width="1" height="1" fill="#ffe28a"/>
            </g>
            <!-- Neck & torso -->
            <rect x="14" y="24" width="8" height="2" fill="#0d0e14"/>
            <rect x="15" y="24" width="6" height="1" fill="#8f836e"/>
            <rect x="15" y="25" width="6" height="1" fill="#d8b458"/>
            <rect x="7" y="26" width="22" height="9" fill="#0d0e14"/>
            <rect x="8" y="27" width="20" height="8" fill="#cfc4ac"/>
            <rect x="8" y="27" width="20" height="2" fill="#eae2cf"/>
            <rect x="12" y="28" width="12" height="7" fill="#3b2c25"/>
            <rect x="13" y="28" width="10" height="6" fill="#4f3b31"/>
            <rect x="15" y="26" width="2" height="2" fill="#c9364a"/>
            <rect x="19" y="26" width="2" height="2" fill="#c9364a"/>
            <rect x="17" y="26" width="2" height="2" fill="#ffe28a"/>
            <rect x="15" y="30" width="6" height="2" fill="#181c24"/>
            <rect x="16" y="30" width="2" height="1" fill="#98dbab" class="m3r-chest-led"/>
            <rect x="19" y="30" width="1" height="1" fill="#e5c97a"/>
            <rect x="10" y="27" width="2" height="8" fill="#a89b82"/>
            <rect x="24" y="27" width="2" height="8" fill="#998c74"/>
            <rect x="15" y="33" width="6" height="1" fill="#e5c97a"/>
            ${renderOutfitOverlay(outfit)}
        </g>
    </svg>`;
}

const ITEM_GRIDS = {
    boon: {
        rows: [
            "....oooooooo....",
            "...occWWWWWco...",
            "..ocbccccccbco..",
            "..ocbggggggbco..",
            "..ocbgWWWWgbco..",
            "..ocbgWyyWgbco..",
            "..ocbggggggbco..",
            "..ocbccccccbco..",
            "..ocbbbbbbbbco..",
            "...ooodttdooo...",
            "...oodttttdoo...",
            "....oooggooo....",
            ".....oooooo....."
        ],
        pal: { o: "#090c14", c: "#4e7c9b", b: "#7ec8e2", W: "#f3feff", g: "#e5c97a", y: "#fff7cc", d: "#1f2a3d", t: "#9ce6f2" },
        oy: 2, ox: 4
    },
    coffee: {
        rows: [
            "...oooooooooo...",
            "..oWWWWWWWWWWo..",
            "..oWttttttttWo..",
            "..oWkkkkkkkkWo..",
            "..oWWWWWWWWWooo.",
            "..owwwwwwwwwo.o.",
            "..owwgWWWgwwo.o.",
            "..owwgWWWgwwooo.",
            "..ossssssssso...",
            "...ossssssso....",
            ".oooooooooooooo.",
            ".oWWWWWWWWWWWWo.",
            "..oooooooooooo.."
        ],
        pal: { o: "#120c09", W: "#f4efe2", w: "#dcd2be", s: "#a89b84", t: "#7a4e32", k: "#4a2c1a", g: "#d8b458" },
        oy: 5, ox: 4, steam: true
    },
    repair: {
        rows: [
            ".....oooooo.....",
            "....oggggggo....",
            "...oooooooooo...",
            "..owWWWWWWWWwo..",
            "..owwggWWggwwo..",
            "..owwwwmmwwwwo..",
            "..owwwmmmmwwwo..",
            "..owwwwmmwwwwo..",
            "..owwggggggwwo..",
            "..osssssssssso..",
            "..osssggggssso..",
            "...oooddddooo...",
            "....oooooooo...."
        ],
        pal: { o: "#0b1114", g: "#d8b458", W: "#f4f2ea", w: "#dbd4c4", m: "#52d18c", s: "#9a9382", d: "#5b5548" },
        oy: 3, ox: 4
    },
    seed: {
        rows: [
            "...oooooooooo...",
            "..oWWWWWWWWWWo..",
            "..owwwwwwwwwwo..",
            "..owwggggggwwo..",
            "..owwwwmmwwwwo..",
            "..owwmmMMmmwwo..",
            "..owwMMmmMMwwo..",
            "..owwwwttwwwwo..",
            "..owwggggggwwo..",
            "..owwsssssswwo..",
            "..osssssssssso..",
            "...oooooooooo..."
        ],
        oy: 4, ox: 4
    },
    flower: {
        rows: [
            "......oooo......",
            ".....owWWwo.....",
            "..oo.obccbo.oo..",
            ".owboocggcoobwo.",
            ".oWcsogWWgosWwo.",
            ".obcsogyygosbco.",
            ".oWcsogWWgosWwo.",
            "..owboocccoobwo.",
            "...oo.obbo.oo...",
            "......otmo......",
            "...oo.odto.oo...",
            "..olmtodtootlo..",
            "...oo.otdo.oo..."
        ],
        pal: { o: "#0a131c", w: "#f3feff", W: "#ffffff", b: "#b8f1fb", c: "#7ec8e2", g: "#e5c97a", y: "#fff7cc", s: "#4d7898", t: "#357063", m: "#68b594", l: "#98dbab", d: "#1d3d3c" },
        oy: 3, ox: 4
    },
    gift: {
        rows: [
            "...ooo..ooo.....",
            "..opPPooPPpo....",
            "...oPPggPPo.....",
            ".oooooooooooo...",
            ".olLLlgglLLlo...",
            ".olllLggLlllo...",
            ".oooooooooooo...",
            "..oDDdggdDDo....",
            "..oDDdggdDDo....",
            "..oDDdggdDDo....",
            "..oDDdggdDDo....",
            "...oooooooo....."
        ],
        pal: { o: "#100816", p: "#9f55b8", P: "#e8a8f5", g: "#ffe28a", l: "#6e3882", L: "#c084fc", D: "#4c275a", d: "#7a4491" },
        oy: 4, ox: 5
    },
    token: {
        rows: [
            "....oooooooo....",
            "..oogYYYYYYgoo..",
            ".ogYYggggggYYgo.",
            ".oYYgYYYYYYgYYo.",
            "ogYgYccccccYgYgo",
            "ogYgYcWWWWcYgYgo",
            "ogYgYccWWccYgYgo",
            "ogYgYccccccYgYgo",
            ".oYYgYYYYYYgYYo.",
            ".ogYYggggggYYgo.",
            "..oogYYYYYYgoo..",
            "....oooooooo...."
        ],
        pal: { o: "#141008", g: "#b5852b", Y: "#ffe28a", c: "#6ec8e2", W: "#ffffff" },
        oy: 5, ox: 4, spin: true
    },
    collectible: {
        rows: [
            ".oooooooooooooo.",
            "ogGGGGGGGGGGGGgo",
            "ogWWWWWWWWWWWWgo",
            "ogWccWWWWggWWWgo",
            "ogWcWWWWWggWWWgo",
            "ogWWWWWWWWWWWWgo",
            "ogWsssssssssWWgo",
            "ogWWWWWWWWWWWWgo",
            "ogWssssssWWWWWgo",
            "ogGGGGGGGGGGGGgo",
            ".oooooooooooooo."
        ],
        pal: { o: "#110d0a", g: "#8f6d31", G: "#e5c158", W: "#f4efe2", c: "#7ec8e2", s: "#9b9282" },
        oy: 6, ox: 4
    },
    outfit: {
        rows: [
            "......oooo......",
            ".....oyGGyo.....",
            "....oyGyyGyo....",
            "....ogrrrgGo....",
            ".ooooyyyyyyoooo.",
            "oyGGyyyyyyyyGGyo",
            ".oooooooooooooo.",
            "....oobbbboo....",
            "..oobbbobbbboo..",
            "...ooo.oo.ooo..."
        ],
        pal: { o: "#120c08", y: "#e5c158", G: "#c99636", g: "#3e9b56", r: "#d62d42", b: "#2c1e16" },
        oy: 6, ox: 4
    },
    gold: {
        rows: [
            ".....oooooo.....",
            "...oogYYYYgoo...",
            "..oYYgWWWWgYYo..",
            "..oYgYggggYgYo..",
            "..oYYggggggYYo..",
            "...oooooooooo...",
            "..oYYgYYYYgYYo..",
            "..oYgYggggYgYo..",
            "..oYYggggggYYo..",
            "...oooooooooo..."
        ],
        pal: { o: "#141008", g: "#b5852b", Y: "#ffe28a", W: "#ffffff" },
        oy: 6, ox: 4
    },
    llave_alada: {
        // Unique Relic: Winged Ivory-Gold Key with Synthetic Sapphire Lens Core!
        rows: [
            ".oo..........oo.",
            "oWWo..oooo..oWWo",
            "oWccoogYYgooocWo",
            "oWWcoYgSSgYocWWo",
            ".oWcogSBBsgocWo.",
            "..oo.ogSSgo.oo..",
            "......oYYo......",
            "......oGYo......",
            "......oGYYoo....",
            "......oGYoYYo...",
            "......oGYYoo....",
            "......oGYo......",
            ".......oo......."
        ],
        pal: {
            o: "#0a0e18", W: "#faf6ea", c: "#9ce6f2",
            Y: "#ffe28a", g: "#c9962e", G: "#8f6318",
            S: "#38bdf8", B: "#ffffff", s: "#1d4ed8"
        },
        oy: 4, ox: 4
    }
};

export function renderM3RItemSvg(iconKind = "boon", { size = 56 } = {}) {
    if (typeof iconKind === "string" && (iconKind.startsWith("gift_") || iconKind === "llave_alada" || iconKind === "modulo_interceptor")) {
        const pxId = resolvePixelSpriteId(iconKind);
        const pxSpec = pxId ? getPixelSpriteSpec(pxId) : null;
        if (pxSpec) {
            // Match exact 24x22 viewBox pixel scale & y=20 shelf grounding of all other M3R shop items!
            let maxY = 15;
            for (let y = pxSpec.rows.length - 1; y >= 0; y--) {
                if (/[^.\s]/.test(pxSpec.rows[y])) { maxY = y; break; }
            }
            const drawY = 20 - (maxY + 1);
            return `<svg class="m3r-item-svg m3r-px-item" viewBox="0 0 24 22" width="${size}" height="${Math.round(size * 0.92)}" shape-rendering="crispEdges" aria-hidden="true">
                <g class="m3r-item-float">
                    ${rle(pxSpec.rows, pxSpec.palette, 4, drawY)}
                </g>
            </svg>`;
        }
    }
    let key = iconKind;
    let seedPal = null;
    if (iconKind === "seed_luna" || iconKind === "seed_aurora" || iconKind === "seed_eclipse") {
        key = "seed";
        const accent = iconKind === "seed_eclipse" ? ["#c99622", "#ffe28a"] : (iconKind === "seed_aurora" ? ["#2db5d4", "#a8f7ff"] : ["#3b997a", "#98dbab"]);
        seedPal = { o: "#0c1214", W: "#f2ece0", w: "#ddd4c2", g: "#d8b458", s: "#9b9282", t: "#357063", m: accent[0], M: accent[1] };
    }
    const spec = ITEM_GRIDS[key] || ITEM_GRIDS.boon;
    const pal = seedPal || spec.pal;
    // Ground every item sprite flush to y=20 of the 24x22 box so sprites rest directly on wooden planks.
    const drawY = spec.oy + (20 - (spec.oy + spec.rows.length));
    const steamDy = drawY - spec.oy;
    const steam = spec.steam
        ? `<rect class="m3r-steam s1" x="8" y="${Math.max(0, 2 + steamDy)}" width="1" height="2" fill="#e9fbff"/><rect class="m3r-steam s2" x="12" y="${Math.max(0, 1 + steamDy)}" width="1" height="2" fill="#9ce6f2"/><rect class="m3r-steam s3" x="15" y="${Math.max(0, 2 + steamDy)}" width="1" height="2" fill="#e9fbff"/>`
        : "";
    return `<svg class="m3r-item-svg${spec.spin ? " is-spin" : ""}" viewBox="0 0 24 22" width="${size}" height="${Math.round(size * 0.92)}" shape-rendering="crispEdges" aria-hidden="true">
        <g class="m3r-item-float">
            ${rle(spec.rows, pal, spec.ox, drawY)}
            ${steam}
        </g>
    </svg>`;
}

export function renderOfertaTentSvg() {
    // Crisp folded paper tent-card ("techo de casita") standing on top of the discounted item!
    return `<div class="m3r-oferta-tent" aria-label="Oferta -30%">
        <svg viewBox="0 0 44 26" width="58" height="34" shape-rendering="crispEdges" aria-hidden="true">
            <!-- Ground drop shadow -->
            <polygon points="4,24 41,24 43,26 2,26" fill="rgba(0,0,0,0.55)"/>
            <!-- Back folded flap (dark paper roof side) -->
            <polygon points="6,4 38,4 42,23 36,23" fill="#b8aa90" stroke="#18120e" stroke-width="1"/>
            <!-- Front folded paper face -->
            <polygon points="6,4 36,4 40,24 2,24" fill="#f7f1e3" stroke="#18120e" stroke-width="1.2"/>
            <!-- Top crease highlight -->
            <line x1="6" y1="5" x2="36" y2="5" stroke="#ffffff" stroke-width="1.5"/>
            <!-- Crimson double stripe -->
            <rect x="6" y="8" width="29" height="1.5" fill="#b80d2d"/>
            <rect x="4" y="20" width="33" height="1.5" fill="#b80d2d"/>
        </svg>
        <span class="m3r-oferta-txt">-30%</span>
        <span class="m3r-oferta-sub">OFERTA</span>
    </div>`;
}

export function renderGachaponSvg({ spinning = false, capsuleColor = "#ffe28a", showDrop = false, size = 166 } = {}) {
    return `<svg class="m3r-gacha-svg${spinning ? " is-spinning" : ""}${showDrop ? " is-dropping" : ""}" viewBox="0 0 44 62" width="${size}" height="${Math.round(size * 1.41)}" shape-rendering="crispEdges" aria-hidden="true">
        <!-- Base shadow -->
        <rect x="6" y="59" width="32" height="3" fill="rgba(0,0,0,0.48)"/>
        <!-- Top cap roof -->
        <rect x="10" y="2" width="24" height="2" fill="#0d0d14"/>
        <rect x="8" y="4" width="28" height="4" fill="#0d0d14"/>
        <rect x="10" y="3" width="24" height="1" fill="#e5c158"/>
        <rect x="9" y="4" width="26" height="3" fill="#8f2438"/>
        <rect x="10" y="4" width="12" height="1" fill="#c9364a"/>
        <rect x="18" y="5" width="8" height="1" fill="#ffe28a"/>
        <!-- Glass dome silhouette -->
        <rect x="6" y="8" width="32" height="24" fill="#0d0d14"/>
        <rect x="7" y="9" width="30" height="22" fill="#182230"/>
        <rect x="8" y="10" width="28" height="20" fill="#203042"/>
        <!-- Colorful bouncing capsules inside dome -->
        <g class="gacha-capsules">
            <rect x="10" y="23" width="6" height="6" fill="#9ce6f2"/><rect x="11" y="23" width="4" height="2" fill="#e9fbff"/><rect x="10" y="26" width="6" height="3" fill="#dcd6c2"/>
            <rect x="17" y="24" width="6" height="5" fill="#ffe28a"/><rect x="18" y="24" width="4" height="2" fill="#fff7cc"/><rect x="17" y="27" width="6" height="2" fill="#c99636"/>
            <rect x="24" y="23" width="6" height="6" fill="#e879f9"/><rect x="25" y="23" width="4" height="2" fill="#fae8ff"/><rect x="24" y="26" width="6" height="3" fill="#b456c4"/>
            <rect x="13" y="18" width="6" height="5" fill="#ff556d"/><rect x="14" y="18" width="4" height="2" fill="#ffdbe0"/><rect x="13" y="21" width="6" height="2" fill="#b80d2d"/>
            <rect x="21" y="17" width="6" height="6" fill="#98dbab"/><rect x="22" y="17" width="4" height="2" fill="#e0ffe8"/><rect x="21" y="20" width="6" height="3" fill="#4f9968"/>
            <rect x="28" y="19" width="6" height="5" fill="#dcd6c2"/><rect x="29" y="19" width="4" height="2" fill="#ffffff"/><rect x="28" y="22" width="6" height="2" fill="#9ce6f2"/>
            <rect x="9" y="15" width="5" height="5" fill="#ffe28a"/><rect x="10" y="15" width="3" height="2" fill="#ffffff"/>
            <rect x="17" y="12" width="5" height="5" fill="#9ce6f2"/><rect x="18" y="12" width="3" height="2" fill="#ffffff"/>
            <rect x="25" y="13" width="5" height="5" fill="#ffb36b"/><rect x="26" y="13" width="3" height="2" fill="#fff0d6"/>
        </g>
        <!-- Crisp dome glass highlights -->
        <rect x="9" y="10" width="3" height="10" fill="rgba(233,251,255,0.28)"/>
        <rect x="12" y="10" width="2" height="4" fill="rgba(255,255,255,0.34)"/>
        <!-- Mid brass collar -->
        <rect x="5" y="31" width="34" height="3" fill="#0d0d14"/>
        <rect x="6" y="32" width="32" height="1" fill="#e5c158"/>
        <!-- Machine body -->
        <rect x="6" y="34" width="32" height="25" fill="#0d0d14"/>
        <rect x="7" y="35" width="30" height="23" fill="#dfd5be"/>
        <rect x="7" y="35" width="4" height="23" fill="#f6f2e6"/>
        <rect x="33" y="35" width="4" height="23" fill="#b8ac94"/>
        <!-- Red banner trim & blinking coin LED -->
        <rect x="7" y="35" width="30" height="4" fill="#7d1f30"/>
        <rect x="10" y="36" width="16" height="2" fill="#181214"/>
        <rect x="11" y="36" width="3" height="2" fill="#ffe28a" class="gacha-led"/>
        <rect x="15" y="36" width="3" height="2" fill="#9ce6f2" class="gacha-led l2"/>
        <rect x="19" y="36" width="3" height="2" fill="#98dbab" class="gacha-led l3"/>
        <rect x="29" y="36" width="5" height="2" fill="#d8b458"/>
        <!-- Coin slot -->
        <rect x="28" y="42" width="5" height="6" fill="#23222a"/>
        <rect x="30" y="43" width="1" height="4" fill="#ffe28a"/>
        <!-- Rotating crank knob -->
        <g class="gacha-crank">
            <rect x="11" y="40" width="10" height="10" fill="#18151d"/>
            <rect x="12" y="41" width="8" height="8" fill="#d8b458"/>
            <rect x="13" y="42" width="6" height="6" fill="#ffe28a"/>
            <rect x="12" y="44" width="8" height="2" fill="#7d1f30"/>
        </g>
        <!-- Chute door -->
        <rect x="12" y="51" width="20" height="7" fill="#131620"/>
        <rect x="13" y="52" width="18" height="5" fill="#202533" class="gacha-flap"/>
        <rect x="14" y="52" width="16" height="1" fill="#4f5870"/>
        <!-- Dropped winning capsule -->
        <g class="gacha-dropped-cap">
            <rect x="18" y="52" width="8" height="7" fill="#0d0d14"/>
            <rect x="19" y="53" width="6" height="3" fill="${capsuleColor}"/>
            <rect x="20" y="53" width="4" height="1" fill="#ffffff"/>
            <rect x="19" y="56" width="6" height="2" fill="#f4f2ea"/>
        </g>
        <!-- Bottom legs -->
        <rect x="7" y="58" width="6" height="2" fill="#0d0d14"/>
        <rect x="31" y="58" width="6" height="2" fill="#0d0d14"/>
    </svg>`;
}
