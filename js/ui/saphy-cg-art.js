// Fullscreen NieR x Relicario Illustrated SVG CG Scenes for Saphyniel's «RECUERDOS» Gallery
// Disciplined palette, high craft, crisp vector/pixel accents — 100% SFW dry-comedy/nostalgia art!

export function renderMemoryCGArtwork(memId) {
    const commonDefs = `
        <defs>
            <linearGradient id="cgBgCyan" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#0b1322"/>
                <stop offset="60%" stop-color="#142236"/>
                <stop offset="100%" stop-color="#090c14"/>
            </linearGradient>
            <linearGradient id="cgBgWarm" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#1b1512"/>
                <stop offset="65%" stop-color="#291f18"/>
                <stop offset="100%" stop-color="#0c0908"/>
            </linearGradient>
            <linearGradient id="cgBgRed" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#140c14"/>
                <stop offset="55%" stop-color="#2a1019"/>
                <stop offset="100%" stop-color="#08060a"/>
            </linearGradient>
            <radialGradient id="cgGlowGold" cx="50%" cy="42%" r="45%">
                <stop offset="0%" stop-color="rgba(229,193,88,0.34)"/>
                <stop offset="100%" stop-color="rgba(229,193,88,0)"/>
            </radialGradient>
            <radialGradient id="cgGlowCyan" cx="50%" cy="42%" r="48%">
                <stop offset="0%" stop-color="rgba(156,230,242,0.32)"/>
                <stop offset="100%" stop-color="rgba(156,230,242,0)"/>
            </radialGradient>
            <pattern id="cgScan" width="4" height="4" patternUnits="userSpaceOnUse">
                <rect width="4" height="1" fill="rgba(255,255,255,0.035)"/>
            </pattern>
        </defs>`;

    if (memId === "llave_alada") {
        // Fullscreen Memory CG: Relicario Operator Vault unlocking to reveal the porcelain-gold-sapphire Saphyros Optical Sniper Rifle!
        return `
        <svg class="cg-art-svg" viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
            ${commonDefs}
            <defs>
                <radialGradient id="cgSaphyGlow" cx="50%" cy="46%" r="52%">
                    <stop offset="0%" stop-color="rgba(56,189,248,0.42)"/>
                    <stop offset="45%" stop-color="rgba(29,78,216,0.18)"/>
                    <stop offset="100%" stop-color="rgba(5,10,22,0)"/>
                </radialGradient>
                <linearGradient id="cgSaphyBeam" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stop-color="rgba(56,189,248,0)"/>
                    <stop offset="45%" stop-color="rgba(224,242,254,0.88)"/>
                    <stop offset="55%" stop-color="rgba(56,189,248,0.95)"/>
                    <stop offset="100%" stop-color="rgba(229,193,88,0)"/>
                </linearGradient>
            </defs>
            <rect width="1280" height="720" fill="url(#cgBgCyan)"/>
            <rect width="1280" height="720" fill="url(#cgSaphyGlow)"/>
            <!-- Vault chamber bulkhead arches -->
            <rect x="64" y="48" width="1152" height="516" fill="#081020" stroke="#e5c158" stroke-width="2.5" opacity="0.92"/>
            <rect x="92" y="72" width="1096" height="468" fill="none" stroke="rgba(56,189,248,0.28)" stroke-width="1.5"/>
            <circle cx="640" cy="306" r="218" fill="none" stroke="rgba(229,193,88,0.34)" stroke-width="2" stroke-dasharray="10 12"/>
            <circle cx="640" cy="306" r="176" fill="none" stroke="rgba(56,189,248,0.32)" stroke-width="1.6"/>
            <rect x="0" y="301" width="1280" height="10" fill="url(#cgSaphyBeam)" opacity="0.65"/>
            <!-- Subtle console telemetry header -->
            <text x="116" y="102" fill="#e5c158" font-family="monospace" font-size="14" font-weight="700" letter-spacing="3">PROTOCOLO // ÚLTIMO RECURSO</text>
            <text x="1164" y="102" fill="#7dd3fc" font-family="monospace" font-size="14" font-weight="700" letter-spacing="2" text-anchor="end">SELLO: ABIERTO</text>
            <!-- Twin golden suspension cradles -->
            <rect x="350" y="370" width="20" height="118" fill="#1b2436" stroke="#e5c158" stroke-width="2"/>
            <rect x="850" y="370" width="20" height="118" fill="#1b2436" stroke="#e5c158" stroke-width="2"/>
            <rect x="290" y="484" width="640" height="18" fill="#141c2c" stroke="#e5c158" stroke-width="2"/>
            <!-- SAPHYROS Rifle Silhouette (Porcelain Ivory + Obsidian + Gold Filigree + Sapphire Core Lens) -->
            <g transform="translate(640, 310) rotate(-6) scale(1.18)">
                <!-- Long twin-rail sapphire barrel -->
                <rect x="40" y="-12" width="320" height="14" fill="#161d2e" stroke="#05080f" stroke-width="4"/>
                <rect x="44" y="-8" width="312" height="6" fill="#38bdf8"/>
                <rect x="44" y="-6" width="312" height="2" fill="#ffffff"/>
                <rect x="348" y="-18" width="20" height="26" fill="#e5c158" stroke="#05080f" stroke-width="3"/>
                <rect x="80" y="-22" width="210" height="10" fill="#f5f1e4" stroke="#05080f" stroke-width="3"/>
                <rect x="115" y="2" width="145" height="9" fill="#d8b458" stroke="#05080f" stroke-width="2.5"/>
                <!-- Receiver body & sapphire prism core -->
                <polygon points="-140,-28 70,-28 96,-8 82,28 -110,28 -140,8" fill="#f5f1e4" stroke="#05080f" stroke-width="4"/>
                <polygon points="-122,-18 62,-18 76,-6 66,18 -98,18 -122,4" fill="#1b2438"/>
                <polygon points="-24,-10 34,-10 46,0 34,10 -24,10 -36,0" fill="#38bdf8" stroke="#e5c158" stroke-width="2.5"/>
                <polygon points="-14,-4 24,-4 30,0 24,4 -14,4 -20,0" fill="#e0f2fe"/>
                <!-- Elevated optical sapphire scope -->
                <rect x="-78" y="-64" width="148" height="28" rx="6" fill="#182132" stroke="#e5c158" stroke-width="3"/>
                <rect x="-86" y="-68" width="18" height="36" fill="#e5c158" stroke="#05080f" stroke-width="2.5"/>
                <rect x="64" y="-70" width="22" height="40" fill="#38bdf8" stroke="#f5f1e4" stroke-width="3"/>
                <circle cx="-12" cy="-50" r="9" fill="#7dd3fc" opacity="0.9"/>
                <rect x="-36" y="-36" width="14" height="10" fill="#e5c158"/>
                <rect x="18" y="-36" width="14" height="10" fill="#e5c158"/>
                <!-- Angled grip & sculpted stock -->
                <polygon points="-86,28 -44,28 -68,94 -106,94" fill="#1c2333" stroke="#05080f" stroke-width="3.5"/>
                <polygon points="-140,-18 -292,-8 -318,52 -248,66 -138,26" fill="#f5f1e4" stroke="#05080f" stroke-width="4"/>
                <polygon points="-282,6 -154,0 -154,18 -254,48" fill="#1c2436"/>
                <rect x="-228" y="-12" width="18" height="62" fill="#e5c158" opacity="0.9"/>
                <!-- Lens flare burst at muzzle -->
                <g transform="translate(362, -5)">
                    <circle r="32" fill="rgba(56,189,248,0.34)"/>
                    <polygon points="0,-46 5,-5 46,0 5,5 0,46 -5,5 -46,0 -5,-5" fill="#e0f2fe"/>
                </g>
            </g>
            <!-- Floating Winged Key emblem at lower center-left -->
            <g transform="translate(220, 420) scale(1.1)">
                <polygon points="-78,-14 -28,-38 -12,-14 -58,4" fill="#faf6ea" stroke="#38bdf8" stroke-width="2.5"/>
                <polygon points="78,-14 28,-38 12,-14 58,4" fill="#faf6ea" stroke="#38bdf8" stroke-width="2.5"/>
                <circle cx="0" cy="-12" r="24" fill="#101a2e" stroke="#e5c158" stroke-width="4"/>
                <polygon points="0,-28 12,-12 0,4 -12,-12" fill="#38bdf8" stroke="#e0f2fe" stroke-width="2"/>
                <rect x="-5" y="12" width="10" height="44" fill="#e5c158"/>
                <rect x="5" y="34" width="16" height="6" fill="#ffe28a"/>
                <rect x="5" y="45" width="12" height="6" fill="#ffe28a"/>
            </g>
            <rect width="1280" height="720" fill="url(#cgScan)"/>
        </svg>`;
    }

    if (memId === "traje_gancho") {
        // SFW dry-comedy Relicario glass chamber: Saphyniel portrait framed beside a neat clothes hanger holding a teal/bone summer swimsuit!
        return `
        <svg class="cg-art-svg" viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
            ${commonDefs}
            <rect width="1280" height="720" fill="url(#cgBgCyan)"/>
            <rect width="1280" height="720" fill="url(#cgGlowCyan)"/>
            <!-- Refugio monitoring window slats -->
            <rect x="64" y="54" width="1152" height="500" fill="#0d1726" stroke="#dcd6c2" stroke-width="2" opacity="0.9"/>
            <line x1="64" y1="150" x2="1216" y2="150" stroke="rgba(156,230,242,0.14)" stroke-width="2"/>
            <line x1="64" y1="300" x2="1216" y2="300" stroke="rgba(156,230,242,0.1)" stroke-width="2"/>
            <circle cx="1140" cy="96" r="6" fill="#e84858"/>
            <text x="1090" y="100" fill="#dcd6c2" font-family="monospace" font-size="14" letter-spacing="2">CAM 02</text>
            <!-- Soft greenhouse glow through side pane -->
            <ellipse cx="940" cy="300" rx="220" ry="180" fill="rgba(110,231,255,0.09)"/>
            <!-- Spotlight on hanger -->
            <polygon points="640,40 430,520 850,520" fill="rgba(229,193,88,0.10)"/>
            <!-- Containment rail & steel hanger -->
            <rect x="460" y="110" width="360" height="10" fill="#2c374c" stroke="#dcd6c2" stroke-width="1.5"/>
            <path d="M640 120 L640 154 C640 164 624 168 624 178 C624 188 640 190 640 190" fill="none" stroke="#c9d3e6" stroke-width="5" stroke-linecap="round"/>
            <path d="M640 190 L526 266 L754 266 Z" fill="none" stroke="#dce5f2" stroke-width="6" stroke-linejoin="round"/>
            <!-- Neat summer swimsuit (two-piece teal & bone ribbon, SFW stylized!) -->
            <path d="M582 266 L596 312 M698 266 L684 312" stroke="#f4f2ea" stroke-width="5"/>
            <polygon points="558,312 630,312 622,366 566,366" fill="#3a9db3" stroke="#f4f2ea" stroke-width="3"/>
            <polygon points="650,312 722,312 714,366 658,366" fill="#3a9db3" stroke="#f4f2ea" stroke-width="3"/>
            <rect x="626" y="330" width="28" height="10" fill="#e5c158" stroke="#f4f2ea" stroke-width="2"/>
            <!-- Matching bottom neatly clipped to lower hanger bar -->
            <line x1="560" y1="398" x2="720" y2="398" stroke="#c9d3e6" stroke-width="4"/>
            <rect x="576" y="392" width="12" height="18" fill="#e5c158"/>
            <rect x="692" y="392" width="12" height="18" fill="#e5c158"/>
            <polygon points="574,408 706,408 672,468 608,468" fill="#3a9db3" stroke="#f4f2ea" stroke-width="3"/>
            <rect x="598" y="408" width="84" height="10" fill="#f4f2ea" opacity="0.85"/>
            <!-- Funny M3R price/label tag hanging from side -->
            <line x1="754" y1="266" x2="796" y2="320" stroke="#e5c158" stroke-width="2"/>
            <polygon points="782,318 854,318 866,348 854,378 782,378" fill="#f4f2ea" stroke="#08090c" stroke-width="2"/>
            <text x="820" y="343" fill="#08090c" font-family="monospace" font-size="11" font-weight="800" text-anchor="middle">PLAYA</text>
            <text x="820" y="362" fill="#b80d2d" font-family="monospace" font-size="10" font-weight="800" text-anchor="middle">-170°C</text>
            <!-- Glass reflections -->
            <polygon points="160,54 270,54 140,554 64,554" fill="rgba(255,255,255,0.04)"/>
            <polygon points="980,54 1050,54 920,554 850,554" fill="rgba(255,255,255,0.035)"/>
            <rect width="1280" height="720" fill="url(#cgScan)"/>
        </svg>`;
    }

    if (memId === "lentes_lab") {
        return `
        <svg class="cg-art-svg" viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
            ${commonDefs}
            <rect width="1280" height="720" fill="url(#cgBgWarm)"/>
            <rect width="1280" height="720" fill="url(#cgGlowGold)"/>
            <!-- Desk & warm amber lamp beam -->
            <polygon points="640,40 310,560 970,560" fill="rgba(229,193,88,0.12)"/>
            <rect x="0" y="470" width="1280" height="250" fill="#17110d" stroke="#e5c158" stroke-width="1.5" opacity="0.9"/>
            <!-- Open lab notebook -->
            <polygon points="290,468 620,468 640,520 240,520" fill="#dfd7c0" stroke="#2c241b" stroke-width="2"/>
            <polygon points="660,468 990,468 1040,520 640,520" fill="#d3cab2" stroke="#2c241b" stroke-width="2"/>
            <line x1="640" y1="468" x2="640" y2="520" stroke="#6c5840" stroke-width="3"/>
            <!-- Big iconic cracked lab glasses -->
            <g transform="translate(640, 325)">
                <rect x="-250" y="-56" width="196" height="118" rx="18" fill="rgba(156,230,242,0.14)" stroke="#f4f2ea" stroke-width="10"/>
                <rect x="54" y="-56" width="196" height="118" rx="18" fill="rgba(156,230,242,0.14)" stroke="#f4f2ea" stroke-width="10"/>
                <path d="M-54 -8 Q0 -34 54 -8" fill="none" stroke="#e5c158" stroke-width="10"/>
                <path d="M-190 -36 L-125 -36" stroke="#ffffff" stroke-width="6" opacity="0.45"/>
                <path d="M114 -36 L180 -36" stroke="#ffffff" stroke-width="6" opacity="0.45"/>
                <!-- Subtle crack on bridge -->
                <path d="M-18 -18 L-4 2 L12 -8 L16 14" fill="none" stroke="#08090c" stroke-width="3"/>
            </g>
            <!-- Dust motes -->
            <circle cx="480" cy="210" r="3" fill="#ffe6a3" opacity="0.6"/>
            <circle cx="790" cy="180" r="2.5" fill="#ffe6a3" opacity="0.5"/>
            <circle cx="610" cy="145" r="2" fill="#ffffff" opacity="0.5"/>
            <rect width="1280" height="720" fill="url(#cgScan)"/>
        </svg>`;
    }

    if (memId === "reloj_roto") {
        return `
        <svg class="cg-art-svg" viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
            ${commonDefs}
            <rect width="1280" height="720" fill="url(#cgBgRed)"/>
            <circle cx="640" cy="300" r="215" fill="rgba(184,13,45,0.16)"/>
            <circle cx="640" cy="300" r="172" fill="#100b10" stroke="#dcd6c2" stroke-width="10"/>
            <circle cx="640" cy="300" r="152" fill="none" stroke="#e5c158" stroke-width="2" stroke-dasharray="6 14"/>
            <!-- Frozen 04:17 hands -->
            <line x1="640" y1="300" x2="725" y2="352" stroke="#f4f2ea" stroke-width="12" stroke-linecap="square"/>
            <line x1="640" y1="300" x2="758" y2="278" stroke="#ff2644" stroke-width="7" stroke-linecap="square"/>
            <circle cx="640" cy="300" r="14" fill="#ff2644" stroke="#f4f2ea" stroke-width="3"/>
            <!-- Shatter cracks -->
            <path d="M640 300 L545 190 M640 300 L515 360 M640 300 L775 185 M640 300 L720 430" stroke="#dcd6c2" stroke-width="2" opacity="0.55"/>
            <text x="640" y="545" fill="#ff5c72" font-family="monospace" font-size="44" font-weight="800" text-anchor="middle" letter-spacing="10">04:17 AM</text>
            <rect width="1280" height="720" fill="url(#cgScan)"/>
        </svg>`;
    }

    if (memId === "cinta_blanca") {
        return `
        <svg class="cg-art-svg" viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
            ${commonDefs}
            <rect width="1280" height="720" fill="url(#cgBgCyan)"/>
            <!-- Tall arched window with stars -->
            <path d="M400 580 L400 260 A240 240 0 0 1 880 260 L880 580 Z" fill="#070d1a" stroke="#dcd6c2" stroke-width="6"/>
            <circle cx="520" cy="180" r="2.2" fill="#ffffff"/>
            <circle cx="710" cy="140" r="1.8" fill="#9ce6f2"/>
            <circle cx="790" cy="240" r="2.5" fill="#ffffff"/>
            <circle cx="620" cy="210" r="1.6" fill="#ffe6a3"/>
            <!-- Flowing white ribbon floating in moonlight -->
            <path d="M220 380 C420 260, 560 440, 740 310 C860 220, 960 330, 1080 250" fill="none" stroke="#f4f2ea" stroke-width="34" stroke-linecap="round"/>
            <path d="M220 380 C420 260, 560 440, 740 310 C860 220, 960 330, 1080 250" fill="none" stroke="#9ce6f2" stroke-width="4" opacity="0.55"/>
            <!-- Bow knot at center -->
            <circle cx="640" cy="348" r="22" fill="#f4f2ea" stroke="#08090c" stroke-width="3"/>
            <rect width="1280" height="720" fill="url(#cgScan)"/>
        </svg>`;
    }

    // Default: flor_cristal
    return `
    <svg class="cg-art-svg" viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
        ${commonDefs}
        <rect width="1280" height="720" fill="url(#cgBgCyan)"/>
        <rect width="1280" height="720" fill="url(#cgGlowCyan)"/>
        <!-- Earth floating faintly behind dome -->
        <circle cx="960" cy="190" r="95" fill="#1b4d7c" stroke="#9ce6f2" stroke-width="2" opacity="0.7"/>
        <ellipse cx="945" cy="175" rx="44" ry="26" fill="#46a37c" opacity="0.65"/>
        <!-- Greenhouse dome ribs -->
        <path d="M120 580 A520 420 0 0 1 1160 580" fill="none" stroke="rgba(220,214,194,0.28)" stroke-width="4"/>
        <!-- Crystal Flower pedestal -->
        <rect x="520" y="458" width="240" height="140" fill="#141a28" stroke="#dcd6c2" stroke-width="3"/>
        <g transform="translate(640, 320)">
            <line x1="0" y1="138" x2="0" y2="10" stroke="#9ce6f2" stroke-width="7"/>
            <polygon points="0,-105 34,-28 0,20 -34,-28" fill="rgba(156,230,242,0.55)" stroke="#ffffff" stroke-width="3"/>
            <polygon points="-98,-26 -24,-22 0,20 -58,28" fill="rgba(156,230,242,0.42)" stroke="#e6fbff" stroke-width="3"/>
            <polygon points="98,-26 24,-22 0,20 58,28" fill="rgba(156,230,242,0.42)" stroke="#e6fbff" stroke-width="3"/>
            <polygon points="-64,86 -18,44 0,20 -26,76" fill="rgba(229,193,88,0.42)" stroke="#fff4d1" stroke-width="2"/>
            <polygon points="64,86 18,44 0,20 26,76" fill="rgba(229,193,88,0.42)" stroke="#fff4d1" stroke-width="2"/>
            <circle cx="0" cy="-10" r="14" fill="#ffffff"/>
        </g>
        <rect width="1280" height="720" fill="url(#cgScan)"/>
    </svg>`;
}
