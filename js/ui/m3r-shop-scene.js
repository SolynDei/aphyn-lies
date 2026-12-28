// Full-Scene Pixel-Art Interior Diorama for UNIDAD-M3R's Cozy Scrap-Built Shop (384×216 crispEdges SVG)
// Zelda: Ocarina of Time shelf-and-counter inspiration with wood planks, salvaged junk,
// handmade sign, swinging hanging bulb, and warm twinkling yellow fairy-light garlands!

function catenaryBulbs(x0, y0, x1, y1, sag, count, prefix) {
    const wire = [];
    const bulbs = [];
    const steps = 16;
    for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = Math.round(x0 + (x1 - x0) * t);
        const y = Math.round(y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag);
        wire.push(`${i === 0 ? "M" : "L"}${x},${y}`);
    }
    for (let i = 1; i < count; i++) {
        const t = i / count;
        const bx = Math.round(x0 + (x1 - x0) * t);
        const by = Math.round(y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag) + 2;
        const alt = i % 2 === 0 ? "b-even" : "b-odd";
        const delay = (i * 0.27).toFixed(2);
        bulbs.push(`
            <g class="m3r-fairy-bulb ${alt}" style="animation-delay:${delay}s">
                <rect x="${bx - 3}" y="${by - 2}" width="7" height="7" fill="#ffb833" opacity="0.22"/>
                <rect x="${bx - 1}" y="${by - 1}" width="3" height="2" fill="#3a2f22"/>
                <rect x="${bx - 1}" y="${by + 1}" width="3" height="3" fill="#ffd966"/>
                <rect x="${bx}" y="${by + 1}" width="1" height="2" fill="#fffbe0"/>
            </g>
        `);
    }
    return `<g class="m3r-garland ${prefix}">
        <path d="${wire.join(" ")}" fill="none" stroke="#18130f" stroke-width="1.4"/>
        ${bulbs.join("")}
    </g>`;
}

function woodPlanks(x, y, w, h, base, shade, hi, seamStep = 14) {
    const rects = [`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${base}"/>`];
    for (let py = y; py < y + h; py += seamStep) {
        rects.push(`<rect x="${x}" y="${py}" width="${w}" height="1" fill="${shade}"/>`);
        rects.push(`<rect x="${x}" y="${py + 1}" width="${w}" height="1" fill="${hi}" opacity="0.22"/>`);
        // Subtle staggered vertical board joints & nails
        const off = ((py / seamStep) % 2 === 0) ? 26 : 52;
        for (let vx = x + off; vx < x + w - 8; vx += 64) {
            rects.push(`<rect x="${vx}" y="${py + 1}" width="1" height="${Math.min(seamStep - 1, y + h - py - 1)}" fill="${shade}" opacity="0.7"/>`);
            rects.push(`<rect x="${vx - 2}" y="${py + 3}" width="1" height="1" fill="#17120e" opacity="0.65"/>`);
            rects.push(`<rect x="${vx + 2}" y="${py + 3}" width="1" height="1" fill="#17120e" opacity="0.65"/>`);
        }
    }
    return rects.join("");
}

function wallBackdropByZone(themeId) {
    if (themeId === "z2") {
        // El Gran Teatro — warm backstage wood + burgundy velvet valance + framed poster
        return `
            <rect x="0" y="0" width="384" height="184" fill="#1d1316"/>
            ${woodPlanks(0, 14, 384, 140, "#26181c", "#150c0f", "#6a3c42", 16)}
            <!-- Velvet curtain drapes on left and right edges -->
            <rect x="0" y="0" width="22" height="152" fill="#4f1622"/>
            <rect x="4" y="0" width="6" height="152" fill="#6b1e2e"/>
            <rect x="14" y="0" width="4" height="152" fill="#360e17"/>
            <rect x="362" y="0" width="22" height="152" fill="#4f1622"/>
            <rect x="368" y="0" width="6" height="152" fill="#6b1e2e"/>
            <rect x="378" y="0" width="4" height="152" fill="#360e17"/>
            <!-- Small backstage dressing mirror frame behind M3R -->
            <rect x="218" y="54" width="48" height="44" fill="#120c0e"/>
            <rect x="220" y="56" width="44" height="40" fill="#5e4124"/>
            <rect x="222" y="58" width="40" height="36" fill="#23222e"/>
            <rect x="224" y="60" width="8" height="22" fill="#3a394d" opacity="0.5"/>
            <rect x="220" y="55" width="4" height="3" fill="#ffd966"/>
            <rect x="240" y="55" width="4" height="3" fill="#ffd966"/>
            <rect x="260" y="55" width="4" height="3" fill="#ffd966"/>
        `;
    }
    if (themeId === "z3") {
        // La Realidad — cool salvaged steel plates patched with warm plywood + glowing warm refuge contrast
        return `
            <rect x="0" y="0" width="384" height="184" fill="#121822"/>
            ${woodPlanks(0, 14, 384, 140, "#1a2230", "#0e131b", "#485d78", 18)}
            <!-- Salvaged warm plywood patches bolted onto cold metal -->
            <rect x="18" y="42" width="62" height="46" fill="#3a2b20" stroke="#120d0a" stroke-width="1"/>
            <rect x="20" y="44" width="58" height="2" fill="#5c4330"/>
            <rect x="220" y="52" width="58" height="54" fill="#33261d" stroke="#120d0a" stroke-width="1"/>
            <!-- Pinhole static crack on far wall -->
            <rect x="300" y="40" width="4" height="22" fill="#0d1118"/>
            <rect x="301" y="44" width="2" height="14" fill="#9ce6f2" opacity="0.28"/>
            <!-- Small warm taped banner -->
            <rect x="278" y="58" width="20" height="14" fill="#d9d0b4"/>
            <rect x="281" y="61" width="14" height="2" fill="#b80d2d"/>
            <rect x="281" y="65" width="10" height="1" fill="#3b2f25"/>
        `;
    }
    if (themeId === "refugio") {
        // Refugio Lounge Cafetería — cozy espresso wood panels, tiny lunar porthole, shelf jars & mugs
        return `
            <rect x="0" y="0" width="384" height="184" fill="#1b1411"/>
            ${woodPlanks(0, 14, 384, 140, "#2b2019", "#18110d", "#6e513d", 14)}
            <!-- Warm wainscot trim -->
            <rect x="0" y="122" width="384" height="4" fill="#593f2e"/>
            <rect x="0" y="126" width="384" height="26" fill="#211712"/>
            <!-- Tiny circular lunar porthole window -->
            <rect x="268" y="34" width="28" height="28" fill="#14100d"/>
            <rect x="270" y="36" width="24" height="24" fill="#5c4734"/>
            <rect x="272" y="38" width="20" height="20" fill="#09101c"/>
            <rect x="275" y="41" width="1" height="1" fill="#e9fbff"/>
            <rect x="286" y="44" width="1" height="1" fill="#fff4c4"/>
            <rect x="279" y="50" width="1" height="1" fill="#9ce6f2"/>
            <rect x="282" y="40" width="6" height="6" fill="#4f7491"/>
            <rect x="283" y="41" width="4" height="4" fill="#9ce6f2" opacity="0.65"/>
            <rect x="272" y="47" width="20" height="1" fill="#5c4734"/>
            <rect x="281" y="38" width="1" height="20" fill="#5c4734"/>
            <!-- Espresso rack shelf behind M3R -->
            <rect x="218" y="88" width="46" height="4" fill="#4d3527"/>
            <rect x="223" y="79" width="7" height="9" fill="#dfd5be"/><rect x="224" y="80" width="5" height="2" fill="#98dbab"/>
            <rect x="233" y="81" width="6" height="7" fill="#6b4b38"/><rect x="234" y="82" width="4" height="2" fill="#e5c158"/>
            <rect x="242" y="77" width="8" height="11" fill="#2e3b46"/><rect x="244" y="79" width="4" height="3" fill="#9ce6f2"/>
            <rect x="253" y="82" width="7" height="6" fill="#f2ece0"/><rect x="254" y="83" width="5" height="2" fill="#7a4e32"/>
        `;
    }
    // Zone 1 — El Tablero (marble-slate wall patched with warm salvaged timber)
    return `
        <rect x="0" y="0" width="384" height="184" fill="#17161c"/>
        ${woodPlanks(0, 14, 384, 140, "#242126", "#131116", "#5e564a", 16)}
        <!-- Salvaged cedar back-board behind shelves for cozy contrast -->
        <rect x="16" y="42" width="194" height="108" fill="#2d2219"/>
        ${woodPlanks(18, 44, 190, 104, "#34271d", "#1e1610", "#73563d", 13)}
        <!-- Small slate checker patch peek behind M3R -->
        <rect x="220" y="54" width="16" height="16" fill="#3a3d47"/>
        <rect x="236" y="54" width="16" height="16" fill="#202229"/>
        <rect x="252" y="54" width="16" height="16" fill="#3a3d47"/>
        <rect x="220" y="70" width="16" height="16" fill="#202229"/>
        <rect x="236" y="70" width="16" height="16" fill="#3a3d47"/>
        <rect x="252" y="70" width="16" height="16" fill="#202229"/>
    `;
}

export function renderM3RShopSceneSvg({ themeId = "z1", signTitle = "TIENDA M3R", signSub = "HALLAZGOS & CAFÉ" } = {}) {
    return `<svg class="m3r-scene-svg" viewBox="0 0 384 216" preserveAspectRatio="none" shape-rendering="crispEdges" aria-hidden="true">
        <defs>
            <linearGradient id="m3rBulbCone" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#ffe794" stop-opacity="0.34"/>
                <stop offset="55%" stop-color="#ffca58" stop-opacity="0.14"/>
                <stop offset="100%" stop-color="#ffb833" stop-opacity="0"/>
            </linearGradient>
            <linearGradient id="m3rShelfGlow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#090706" stop-opacity="0.52"/>
                <stop offset="100%" stop-color="#090706" stop-opacity="0"/>
            </linearGradient>
            <radialGradient id="m3rCornerWarm" cx="50%" cy="40%" r="60%">
                <stop offset="0%" stop-color="#ffcf66" stop-opacity="0.22"/>
                <stop offset="100%" stop-color="#080605" stop-opacity="0.48"/>
            </radialGradient>
        </defs>

        <!-- 1. Zone Back Wall -->
        ${wallBackdropByZone(themeId)}

        <!-- Exposed copper/rust salvaged pipes & cables running across upper wall -->
        <rect x="0" y="34" width="384" height="4" fill="#18120e"/>
        <rect x="0" y="35" width="384" height="2" fill="#6b4a33"/>
        <rect x="0" y="35" width="384" height="1" fill="#9c7050" opacity="0.6"/>
        <rect x="76" y="32" width="4" height="8" fill="#8f6d31"/>
        <rect x="206" y="32" width="4" height="8" fill="#8f6d31"/>
        <rect x="330" y="32" width="4" height="8" fill="#8f6d31"/>
        <!-- Dangling taped electrical wire -->
        <path d="M196,38 Q208,58 219,44 Q226,38 232,52" fill="none" stroke="#181412" stroke-width="1.3"/>
        <rect x="205" y="47" width="3" height="2" fill="#9ce6f2"/>

        <!-- Tiny wall storytelling props: 04:17 stopped clock, wrench, corkboard notes, potted sprout -->
        <!-- Stopped Clock 04:17 -->
        <g transform="translate(274,70)">
            <rect x="0" y="0" width="18" height="18" fill="#110e0d"/>
            <rect x="1" y="1" width="16" height="16" fill="#6e5436"/>
            <rect x="2" y="2" width="14" height="14" fill="#ebe3cf"/>
            <rect x="8" y="3" width="2" height="1" fill="#2b241d"/>
            <rect x="8" y="14" width="2" height="1" fill="#2b241d"/>
            <rect x="3" y="8" width="1" height="2" fill="#2b241d"/>
            <rect x="14" y="8" width="1" height="2" fill="#2b241d"/>
            <!-- Hands frozen at 04:17 -->
            <rect x="8" y="8" width="2" height="2" fill="#b80d2d"/>
            <rect x="10" y="9" width="3" height="1" fill="#1d1815"/>
            <rect x="9" y="10" width="1" height="3" fill="#1d1815"/>
            <rect x="11" y="11" width="1" height="2" fill="#b80d2d"/>
        </g>

        <!-- Small crooked corkboard / pinned polaroids & receipts -->
        <g transform="translate(200,98)">
            <rect x="0" y="0" width="16" height="20" fill="#140f0c"/>
            <rect x="1" y="1" width="14" height="18" fill="#704f32"/>
            <rect x="3" y="3" width="6" height="7" fill="#f0ead8"/>
            <rect x="4" y="4" width="4" height="1" fill="#b80d2d"/>
            <rect x="8" y="10" width="6" height="7" fill="#e5c97a"/>
            <rect x="5" y="2" width="2" height="2" fill="#ff556d"/>
        </g>

        <!-- Hanging salvaged wrench & screwdriver on left wall -->
        <g transform="translate(6,62)">
            <rect x="2" y="0" width="2" height="2" fill="#141110"/>
            <rect x="2" y="2" width="2" height="14" fill="#8b919c"/>
            <rect x="1" y="2" width="4" height="3" fill="#8b919c"/>
            <rect x="2" y="2" width="2" height="2" fill="#242126"/>
            <rect x="1" y="14" width="4" height="3" fill="#6f7580"/>
            <rect x="8" y="4" width="2" height="10" fill="#c9364a"/>
            <rect x="8" y="14" width="2" height="8" fill="#aeb5c2"/>
        </g>

        <!-- 2. Overhead Wooden Rafters & Ceiling -->
        <rect x="0" y="0" width="384" height="14" fill="#120c09"/>
        <rect x="0" y="0" width="384" height="11" fill="#3a281d"/>
        <rect x="0" y="10" width="384" height="2" fill="#593f2e"/>
        <!-- Vertical support posts -->
        <rect x="0" y="0" width="10" height="184" fill="#160f0b"/>
        <rect x="1" y="0" width="7" height="184" fill="#3b291e"/>
        <rect x="6" y="0" width="2" height="184" fill="#5a3f2f"/>
        <rect x="374" y="0" width="10" height="184" fill="#160f0b"/>
        <rect x="375" y="0" width="7" height="184" fill="#3b291e"/>
        <rect x="375" y="0" width="2" height="184" fill="#5a3f2f"/>

        <!-- 3. Swinging Bare Hanging Bulb + Warm Amber Cone of Light! -->
        <g class="m3r-hanging-lamp">
            <polygon points="184,30 100,152 276,152" fill="url(#m3rBulbCone)"/>
            <rect x="183" y="12" width="2" height="16" fill="#15110f"/>
            <rect x="180" y="25" width="8" height="4" fill="#2e261f"/>
            <rect x="181" y="26" width="6" height="2" fill="#8f7545"/>
            <!-- Bare glowing bulb -->
            <rect x="178" y="29" width="12" height="8" fill="#ffb833" opacity="0.26"/>
            <rect x="181" y="29" width="6" height="5" fill="#ffe78a"/>
            <rect x="182" y="30" width="4" height="3" fill="#fffbe6"/>
        </g>

        <!-- 4. Handmade Crooked Wooden Hanging Sign (top left-center) -->
        <g class="m3r-wood-sign" transform="translate(22,12)">
            <rect x="12" y="0" width="2" height="6" fill="#6b5c48"/>
            <rect x="78" y="0" width="2" height="6" fill="#6b5c48"/>
            <rect x="0" y="5" width="94" height="20" fill="#120c08"/>
            <rect x="1" y="6" width="92" height="18" fill="#4f3624"/>
            <rect x="2" y="7" width="90" height="2" fill="#78563a"/>
            <rect x="2" y="21" width="90" height="2" fill="#2b1c12"/>
            <!-- Brass corner rivets -->
            <rect x="3" y="8" width="2" height="2" fill="#e5c158"/>
            <rect x="89" y="8" width="2" height="2" fill="#e5c158"/>
            <rect x="3" y="20" width="2" height="2" fill="#e5c158"/>
            <rect x="89" y="20" width="2" height="2" fill="#e5c158"/>
        </g>

        <!-- 5. Upper Physical Wooden Display Shelf (Slots 0, 1, 2 rest on y=92!) -->
        <g class="m3r-upper-shelf">
            <!-- Contact shadow on wall below shelf -->
            <rect x="20" y="99" width="194" height="12" fill="url(#m3rShelfGlow)"/>
            <!-- Iron L-brackets -->
            <rect x="36" y="100" width="6" height="14" fill="#18171c"/>
            <rect x="37" y="101" width="4" height="11" fill="#464b57"/>
            <rect x="114" y="100" width="6" height="14" fill="#18171c"/>
            <rect x="115" y="101" width="4" height="11" fill="#464b57"/>
            <rect x="190" y="100" width="6" height="14" fill="#18171c"/>
            <rect x="191" y="101" width="4" height="11" fill="#464b57"/>
            <!-- Shelf wooden plank -->
            <rect x="20" y="91" width="194" height="10" fill="#140d09"/>
            <rect x="21" y="92" width="192" height="4" fill="#825a3c"/>
            <rect x="21" y="92" width="192" height="1" fill="#a87b56"/>
            <rect x="21" y="96" width="192" height="4" fill="#523724"/>
            <!-- Tiny shelf divider pegs so items read like OoT slots -->
            <rect x="88" y="92" width="2" height="4" fill="#2e1e13"/>
            <rect x="148" y="92" width="2" height="4" fill="#2e1e13"/>
            <!-- Cute dusty jars / junk on far left edge of upper shelf -->
            <rect x="23" y="82" width="6" height="10" fill="#2a3d47"/>
            <rect x="24" y="83" width="4" height="6" fill="#9ce6f2" opacity="0.45"/>
            <rect x="24" y="81" width="4" height="2" fill="#8f6d31"/>
            <rect x="204" y="84" width="6" height="8" fill="#593c28"/>
            <rect x="205" y="83" width="4" height="2" fill="#d8b458"/>
        </g>

        <!-- 6. Front Counter Shadow & Salvaged Junk on far left floor -->
        <!-- Stacked crates & scrap next to counter left edge -->
        <rect x="12" y="116" width="22" height="32" fill="#140d09"/>
        <rect x="13" y="117" width="20" height="30" fill="#543b28"/>
        <rect x="13" y="117" width="20" height="2" fill="#7d593d"/>
        <line x1="14" y1="118" x2="32" y2="146" stroke="#2c1d13" stroke-width="1.5"/>
        <!-- Tiny tin can with glowing lunar sprout on top of crate -->
        <rect x="18" y="109" width="8" height="8" fill="#545b68"/>
        <rect x="19" y="110" width="6" height="2" fill="#8c96a8"/>
        <rect x="21" y="105" width="2" height="5" fill="#4f9968"/>
        <rect x="19" y="104" width="2" height="2" fill="#98dbab"/>
        <rect x="23" y="103" width="2" height="2" fill="#a8f7ff"/>
        <!-- Small steaming mug resting beside Slot 4 on counter -->
        <rect x="184" y="140" width="7" height="8" fill="#dfd6c3"/>
        <rect x="185" y="141" width="5" height="2" fill="#6b442a"/>
        <rect x="191" y="142" width="2" height="4" fill="#dfd6c3"/>
        <rect class="m3r-steam s1" x="186" y="136" width="1" height="2" fill="#fffbe0"/>
        <rect class="m3r-steam s2" x="189" y="134" width="1" height="2" fill="#ffe794"/>

        <!-- 7. Warm Ambient Backlight Behind M3R (drawn behind M3R HTML overlay!) -->
        <rect x="214" y="96" width="62" height="52" fill="#ffcf66" opacity="0.08"/>

        <!-- 8. Far-Right Wooden Crate Pedestal holding the Gachapon Machine (x=302..374, top y=148!) -->
        <g class="m3r-gacha-crate">
            <rect x="302" y="147" width="72" height="36" fill="#120c08"/>
            <rect x="303" y="148" width="70" height="34" fill="#4a3322"/>
            <rect x="303" y="148" width="70" height="4" fill="#755237"/>
            <rect x="303" y="152" width="70" height="2" fill="#291b11"/>
            <line x1="305" y1="154" x2="371" y2="180" stroke="#2c1d13" stroke-width="2"/>
            <line x1="371" y1="154" x2="305" y2="180" stroke="#2c1d13" stroke-width="2"/>
            <rect x="305" y="154" width="66" height="24" fill="#3a2719" opacity="0.45"/>
        </g>

        <!-- 9. Main Front Wooden Counter (Items 3 & 4 rest on top surface y=148!) -->
        <g class="m3r-front-counter">
            <!-- Tabletop overhang (dark outline + warm oak top + thick front lip) -->
            <rect x="8" y="147" width="296" height="12" fill="#120c08"/>
            <rect x="10" y="148" width="292" height="4" fill="#9c6f48"/>
            <rect x="10" y="148" width="292" height="1" fill="#c79668"/>
            <rect x="10" y="152" width="292" height="6" fill="#634229"/>
            <!-- Counter front apron boards (y=158..184) -->
            ${woodPlanks(10, 158, 292, 26, "#3b2719", "#1c120b", "#6e4b30", 13)}
            <!-- Salvaged metal corner patch & brass nails -->
            <rect x="14" y="160" width="24" height="18" fill="#424954" opacity="0.8"/>
            <rect x="16" y="162" width="1" height="1" fill="#e5c158"/>
            <rect x="35" y="162" width="1" height="1" fill="#e5c158"/>
            <rect x="16" y="175" width="1" height="1" fill="#e5c158"/>
            <rect x="35" y="175" width="1" height="1" fill="#e5c158"/>
            <!-- Little napkin dispenser / stray coins on front right edge -->
            <rect x="278" y="139" width="12" height="9" fill="#aeb5c2"/>
            <rect x="280" y="136" width="8" height="4" fill="#f7f1e3"/>
            <rect x="292" y="145" width="4" height="2" fill="#ffe28a"/>
            <rect x="295" y="146" width="3" height="2" fill="#c99636"/>
        </g>

        <!-- 10. Two Draped Yellow Christmas Fairy-Light Strings ("foquitos navideños amarillos")! -->
        ${catenaryBulbs(8, 12, 192, 20, 14, 9, "g-left")}
        ${catenaryBulbs(192, 20, 376, 12, 15, 9, "g-right")}
        <!-- Extra small cozy swag framing the front shelf edge -->
        ${catenaryBulbs(18, 97, 214, 97, 7, 7, "g-shelf")}

        <!-- 11. Warm bottom floor ledge / parchment bar backing (y=183..216) -->
        <rect x="0" y="182" width="384" height="34" fill="#0f0b09"/>
        <rect x="0" y="182" width="384" height="2" fill="#8f6a3c"/>
        <rect x="0" y="184" width="384" height="32" fill="#17120f"/>
        <rect x="0" y="184" width="384" height="1" fill="#d9c69e" opacity="0.22"/>

        <!-- Soft overall cozy vignette -->
        <rect x="0" y="0" width="384" height="184" fill="url(#m3rCornerWarm)" pointer-events="none"/>
    </svg>`;
}
