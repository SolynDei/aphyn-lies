// Hand-crafted Animated Pixel-Art SVG Difficulty Icons (32×32 crisp integer grids)
//  - easy:   A cluster of 3 lunar flowers sprouting from a swaying pixel-art grass patch
//  - normal: A single canonical lunar flower glowing peacefully on lunar regolith
//  - hard:   The EXACT same canonical lunar flower torn by red 04:17 PEM glitch slices

function rleGrid(rows, palette, ox = 0, oy = 0, overrideFill = null) {
    const parts = [];
    for (let y = 0; y < rows.length; y++) {
        const line = rows[y];
        let x = 0;
        while (x < line.length) {
            const ch = line[x];
            if (ch === "." || ch === " ") { x++; continue; }
            const fill = overrideFill || palette[ch];
            if (!fill) { x++; continue; }
            let run = 1;
            while (x + run < line.length && line[x + run] === ch) run++;
            parts.push(`<rect x="${ox + x}" y="${oy + y}" width="${run}" height="1" fill="${fill}"/>`);
            x += run;
        }
    }
    return parts.join("");
}

// Shared canonical lunar flower palette (cyan-ivory petals, pale gold core, teal stem)
const FLOWER_PAL = {
    o: "#0a131c", // Crisp pixel outline
    s: "#4d7898", // Shadow blue-slate petal
    c: "#7ec8e2", // Mid lunar cyan petal
    b: "#b8f1fb", // Bright sky-cyan highlight
    w: "#f3feff", // Specular pearl tip
    g: "#e5c97a", // Warm muted gold halo core
    y: "#fff7cc", // Luminous cream center
    W: "#ffffff", // Pure white glint
    d: "#1d3d3c", // Dark teal stem/leaf shade
    t: "#357063", // Mid emerald-teal stem/leaf
    m: "#68b594", // Lit mint leaf edge
    l: "#98dbab"  // Specular leaf tip
};

// Canonical single lunar flower (22w × 17h head + 22w × 8h stem, exact bilateral symmetry around x=10.5)
const CANONICAL_FLOWER_HEAD = [
    ".........oooo.........", // y=3
    "........owWWwo........", // y=4
    ".......owbWWbwo.......", // y=5
    "...ooo.obccccbo.ooo...", // y=6
    "..owWbo.ocssco.obWwo..", // y=7
    ".owWcco.osggso.occWwo.", // y=8
    ".oWcccs.ogWWgo.scccWo.", // y=9
    ".obcsssogWyyWgossscbo.", // y=10
    "..occsogWWyyWWgoscco..", // y=11
    ".obcsssogWyyWgossscbo.", // y=12
    ".oWcccs.ogWWgo.scccWo.", // y=13
    ".owWcco.osggso.occWwo.", // y=14
    "..owWbo.ocssco.obWwo..", // y=15
    "...ooo.obccccbo.ooo...", // y=16
    ".......owbWWbwo.......", // y=17
    "........owccwo........", // y=18
    ".........oooo........."  // y=19
];

const CANONICAL_FLOWER_STEM = [
    "..........oo..........", // y=19
    ".........otmo..ooo....", // y=20
    "....ooo..odto.otmlo...", // y=21
    "...olmt..otmo.odto....", // y=22
    "....odto.odto..oo.....", // y=23
    ".....oo..otmo.........", // y=24
    ".........odto.........", // y=25
    ".........otdo........."  // y=26
];

// Ground regolith shadow for Normal (and Hard)
const NORMAL_GROUND = [
    "........ssssss........", // y=26 (subtle slate rim)
    "......ssMMbbMMss......", // y=27
    ".......ssMMMMss......."  // y=28
];
const GROUND_PAL = {
    s: "#1b2333",
    M: "#38445c",
    b: "#6b7994"
};

// Small lunar flower bud (for Easy meadow flanks)
const SMALL_FLOWER_LEFT = [
    "...ooo...",
    "..owWwo..",
    ".obcgcbo.",
    ".osgWgs..",
    "..ocsco..",
    "...ooo...",
    "....ot...",
    "..oo.td..",
    "..olmt..."
];
const SMALL_FLOWER_RIGHT = [
    "...ooo...",
    "..obWwo..",
    ".owcWcwo.",
    ".ocgWgc..",
    "..ocsco..",
    "...ooo...",
    "...to....",
    "...dt.oo.",
    "...tmlo.."
];

// Lush pixel-art grass & moss mound for Easy
const MEADOW_BASE = [
    ".....m.....l.......m......", // y=21
    "...l.tm...mt...l..tm..l...", // y=22
    "..tm.tdl..td..mt..td.mt...", // y=23
    "..od..tm..od..td..tm.od...", // y=24
    ".omdtmddlmtdtmddtmddtmto..", // y=25
    ".oDDttmtmDDtttmttmDDttDo..", // y=26
    "..ooDDDDDDttttttDDDDDDoo..", // y=27
    "....oooooooooooooooooo...."  // y=28
];
const MEADOW_PAL = {
    o: "#0d1917",
    D: "#1e3830",
    d: "#274a3d",
    t: "#3b6e56",
    m: "#66ab84",
    l: "#a4dfb1"
};

// Separate swaying grass blades layered behind/around the flowers in Easy
const GRASS_SWAY_A = [
    "......l...........l.......", // y=19
    ".....mt..........mt.......", // y=20
    ".....td..........td...l...", // y=21
    "..l..td...l......td..mt...", // y=22
    ".mt..od..mt..l...od..td..."  // y=23
];
const GRASS_SWAY_B = [
    "............l.............", // y=20
    "..l........mt...l.........", // y=21
    ".mt...l....td..mt....l....", // y=22
    ".td..mt....td..td...mt...."  // y=23
];

function buildNormalFlowerMarkup(overrideFill = null) {
    return rleGrid(CANONICAL_FLOWER_STEM, FLOWER_PAL, 5, 19, overrideFill)
        + rleGrid(CANONICAL_FLOWER_HEAD, FLOWER_PAL, 5, 3, overrideFill);
}

let uidCounter = 0;

export function renderDifficultySvg(diffId, { size = 112, className = "" } = {}) {
    const uid = `dfx_${++uidCounter}`;
    const cls = `df-svg df-svg-${diffId}${className ? ` ${className}` : ""}`;

    if (diffId === "easy") {
        return `<svg class="${cls}" viewBox="0 0 32 32" width="${size}" height="${size}" shape-rendering="crispEdges" aria-hidden="true">
            <rect x="6" y="7" width="20" height="19" fill="rgba(152,219,171,0.06)"/>
            <rect x="10" y="5" width="12" height="14" fill="rgba(156,230,242,0.08)" class="df-halo-pulse"/>
            <g class="df-grass-sway-a">${rleGrid(GRASS_SWAY_A, MEADOW_PAL, 3, 19)}</g>
            <g class="df-grass-sway-b">${rleGrid(GRASS_SWAY_B, MEADOW_PAL, 3, 20)}</g>
            <g class="df-flower-float-l">${rleGrid(SMALL_FLOWER_LEFT, FLOWER_PAL, 3, 14)}</g>
            <g class="df-flower-float-r">${rleGrid(SMALL_FLOWER_RIGHT, FLOWER_PAL, 20, 13)}</g>
            <g class="df-flower-float-c">${buildNormalFlowerMarkup()}</g>
            <g class="df-meadow-base">${rleGrid(MEADOW_BASE, MEADOW_PAL, 3, 21)}</g>
            <rect class="df-pollen df-p1" x="6" y="13" width="1" height="1" fill="#e9fbff"/>
            <rect class="df-pollen df-p2" x="15" y="4" width="1" height="1" fill="#fff7cc"/>
            <rect class="df-pollen df-p3" x="25" y="11" width="1" height="1" fill="#a8e0b6"/>
            <rect class="df-pollen df-p4" x="11" y="9" width="1" height="1" fill="#9ce6f2"/>
            <rect class="df-twinkle df-t1" x="22" y="6" width="1" height="1" fill="#f3feff"/>
            <rect class="df-twinkle df-t2" x="8" y="18" width="1" height="1" fill="#d4ffe2"/>
        </svg>`;
    }

    if (diffId === "hard") {
        // Exact same canonical lunar flower + red 04:17 PEM glitch clones & horizontal slice displacement!
        const baseFlower = buildNormalFlowerMarkup();
        const crimsonDark = buildNormalFlowerMarkup("#b80d2d");
        const crimsonHot = buildNormalFlowerMarkup("#ff2644");
        const whiteRose = buildNormalFlowerMarkup("#ffdbe0");
        const ground = rleGrid(NORMAL_GROUND, GROUND_PAL, 5, 26);
        const groundRed = rleGrid(NORMAL_GROUND, { s: "#2b060d", M: "#6f0b1d", b: "#ff2644" }, 5, 26);

        return `<svg class="${cls}" viewBox="0 0 32 32" width="${size}" height="${size}" shape-rendering="crispEdges" aria-hidden="true">
            <defs>
                <clipPath id="${uid}_a">
                    <rect x="0" y="3" width="32" height="5"/>
                    <rect x="0" y="13" width="32" height="3"/>
                    <rect x="0" y="21" width="32" height="3"/>
                </clipPath>
                <clipPath id="${uid}_b">
                    <rect x="0" y="8" width="32" height="4"/>
                    <rect x="0" y="16" width="32" height="4"/>
                    <rect x="0" y="24" width="32" height="4"/>
                </clipPath>
                <clipPath id="${uid}_c">
                    <rect x="0" y="10" width="32" height="3"/>
                    <rect x="0" y="18" width="32" height="2"/>
                </clipPath>
            </defs>
            <!-- Expanding red PEM pulse halo -->
            <rect x="11" y="6" width="10" height="10" fill="none" stroke="#b80d2d" stroke-width="1" class="df-pem-ring"/>
            <rect x="9" y="4" width="14" height="14" fill="none" stroke="#ff2644" stroke-width="1" class="df-pem-ring df-pem-ring-2"/>
            <rect x="8" y="4" width="16" height="16" fill="rgba(184,13,45,0.16)" class="df-pem-glow"/>
            <!-- Ground regolith (same as Normal, flickering red) -->
            <g>${ground}</g>
            <g class="df-pem-ground-flash">${groundRed}</g>
            <!-- Same canonical flower base -->
            <g class="df-pem-base">${baseFlower}</g>
            <!-- Clipped red PEM ghost slices -->
            <g class="df-pem-slice-a" clip-path="url(#${uid}_a)">${crimsonDark}</g>
            <g class="df-pem-slice-b" clip-path="url(#${uid}_b)">${crimsonHot}</g>
            <g class="df-pem-slice-c" clip-path="url(#${uid}_c)">${whiteRose}</g>
            <!-- Crisp horizontal EMP tear bars -->
            <g class="df-pem-bars">
                <rect x="2" y="9" width="28" height="1" fill="#ff2644" opacity="0.85"/>
                <rect x="5" y="14" width="22" height="1" fill="#ffdbe0" opacity="0.9"/>
                <rect x="1" y="19" width="13" height="1" fill="#ff2644" opacity="0.75"/>
                <rect x="19" y="22" width="12" height="1" fill="#b80d2d" opacity="0.85"/>
            </g>
            <!-- Erratic red EMP sparks -->
            <rect class="df-spark df-sp1" x="6" y="10" width="1" height="1" fill="#ff2644"/>
            <rect class="df-spark df-sp2" x="25" y="7" width="1" height="1" fill="#ffdbe0"/>
            <rect class="df-spark df-sp3" x="23" y="18" width="1" height="1" fill="#ff2644"/>
            <rect class="df-spark df-sp4" x="8" y="21" width="1" height="1" fill="#ff667c"/>
        </svg>`;
    }

    // Default: Normal (single canonical lunar flower, serene & crisp)
    return `<svg class="${cls}" viewBox="0 0 32 32" width="${size}" height="${size}" shape-rendering="crispEdges" aria-hidden="true">
        <rect x="9" y="4" width="14" height="14" fill="rgba(156,230,242,0.10)" class="df-halo-pulse"/>
        <rect x="12" y="7" width="8" height="8" fill="rgba(255,247,204,0.08)" class="df-halo-pulse df-halo-delay"/>
        <g>${rleGrid(NORMAL_GROUND, GROUND_PAL, 5, 26)}</g>
        <g class="df-flower-float-c">${buildNormalFlowerMarkup()}</g>
        <rect class="df-pollen df-p1" x="8" y="12" width="1" height="1" fill="#e9fbff"/>
        <rect class="df-pollen df-p2" x="23" y="9" width="1" height="1" fill="#9ce6f2"/>
        <rect class="df-pollen df-p3" x="17" y="4" width="1" height="1" fill="#fff7cc"/>
        <rect class="df-twinkle df-t1" x="10" y="7" width="1" height="1" fill="#f3feff"/>
    </svg>`;
}
