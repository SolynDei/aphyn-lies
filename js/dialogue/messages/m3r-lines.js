// Pure DOM-free UNIDAD-M3R Lines, Zone-Gated Greetings/Farewells, Lamp Easter Egg & Taquero Easter Egg
// Voice hooks (`voiceSrc`) point to assets/audio/voice/m3r/ (1.19x friendly robot speaker + bzzz lead-in).

export const M3R_GREETINGS = [
    { id: "m3r_hi_1", text: "¡Hola, piloto! Pásale, la ventanilla sigue tibia.", voiceSrc: "assets/audio/voice/m3r/hi_1.mp3", zones: [1, 2, 3], newcomerSafe: true },
    { id: "m3r_hi_2", text: "¿Qué te llevas hoy? Todo fresco del sector.", voiceSrc: "assets/audio/voice/m3r/hi_2.mp3", zones: [1, 2, 3], newcomerSafe: true },
    { id: "m3r_hi_3", text: "¡BEEP! Cliente en turno activo. Elige con calma.", voiceSrc: "assets/audio/voice/m3r/hi_3.mp3", zones: [1, 2, 3], newcomerSafe: true },
    { id: "m3r_hi_4", text: "Llegaste justo antes del corte de turno… otra vez.", voiceSrc: "assets/audio/voice/m3r/hi_4.mp3", zones: [1, 2, 3], requiresRegular: true },
    { id: "m3r_hi_5", text: "Café cargado, módulos limpios y una cápsula esperando giro.", voiceSrc: "assets/audio/voice/m3r/hi_5.mp3", zones: [1, 2, 3] },
    { id: "m3r_hi_6", text: "¡Buenas! Mira el letrero rojo: hoy algo tiene descuento.", voiceSrc: "assets/audio/voice/m3r/hi_6.mp3", zones: [1, 2, 3], newcomerSafe: true }
];

export const M3R_ZONE_GREETINGS = [
    // Zona 1 — El Tablero
    { id: "m3r_z1_hi_1", text: "Los peones del tablero no dejan propina, pero tú sí me caes bien.", voiceSrc: "assets/audio/voice/m3r/z1_hi_1.mp3", zones: [1] },
    { id: "m3r_z1_hi_2", text: "Hueco seguro entre tanto mármol y polvo. ¿Qué te sirvo?", voiceSrc: "assets/audio/voice/m3r/z1_hi_2.mp3", zones: [1] },
    // Zona 2 — El Gran Teatro
    { id: "m3r_z2_hi_1", text: "¡Shh! Que no nos oigan tras el telón. Pásale, hay ofertas frescas.", voiceSrc: "assets/audio/voice/m3r/z2_hi_1.mp3", zones: [2] },
    { id: "m3r_z2_hi_2", text: "Entre tanta marioneta tiesa, qué gusto ver un cliente con pulso propio.", voiceSrc: "assets/audio/voice/m3r/z2_hi_2.mp3", zones: [2] },
    // Zona 3 — La Realidad
    { id: "m3r_z3_hi_1", text: "Se siente raro allá afuera, ¿verdad? Toma un respiro aquí bajo los foquitos.", voiceSrc: "assets/audio/voice/m3r/z3_hi_1.mp3", zones: [3] },
    { id: "m3r_z3_hi_2", text: "Puse madera sobre el acero para que esto todavía parezca tienda. ¿Qué buscas?", voiceSrc: "assets/audio/voice/m3r/z3_hi_2.mp3", zones: [3] }
];

export const M3R_REFUGIO_GREETINGS = [
    { id: "m3r_ref_1", text: "¡Aquí en la barra sí se acepta pago en Flores! ¿Algo especial?", voiceSrc: "assets/audio/voice/m3r/ref_1.mp3" },
    { id: "m3r_ref_2", text: "Bienvenida a la Zona de Descanso. Traje recuerdos y semillas raras.", voiceSrc: "assets/audio/voice/m3r/ref_2.mp3" },
    { id: "m3r_ref_3", text: "Hoy el stock está limitado por intento para no saturar el Invernadero.", voiceSrc: "assets/audio/voice/m3r/ref_3.mp3" },
    { id: "m3r_ref_4", text: "¿Un café tranquilo antes de bajar? También puedes girar la maquinita.", voiceSrc: "assets/audio/voice/m3r/ref_4.mp3" }
];

export const M3R_TAQUERO_GREETING = {
    id: "m3r_taquero",
    text: "¿Qué onda, güero? ¿Dónde dejaste a la güera?",
    voiceSrc: "assets/audio/voice/m3r/taquero.mp3"
};

export const M3R_FAREWELLS = [
    { id: "m3r_bye_1", text: "¡Vuelve pronto, piloto!", voiceSrc: "assets/audio/voice/m3r/bye_1.mp3", zones: [1, 2, 3], refugioOk: true },
    { id: "m3r_bye_2", text: "Cuídate allá abajo, jefe.", voiceSrc: "assets/audio/voice/m3r/bye_2.mp3", zones: [1, 2, 3], refugioOk: true },
    { id: "m3r_bye_3", text: "Ahí me saludas a los peones.", voiceSrc: "assets/audio/voice/m3r/bye_3.mp3", zones: [1], refugioOk: false },
    { id: "m3r_bye_4", text: "No te me rompas, que se me acaban los clientes.", voiceSrc: "assets/audio/voice/m3r/bye_4.mp3", zones: [1, 2, 3], refugioOk: true },
    { id: "m3r_bye_5", text: "¡Buen turno! La ventanilla te espera.", voiceSrc: "assets/audio/voice/m3r/bye_5.mp3", zones: [1, 2, 3], refugioOk: true }
];

export const M3R_ZONE_FAREWELLS = [
    // Zona 2 — El Gran Teatro
    { id: "m3r_z2_bye_1", text: "¡Suerte en el escenario! No te dejes jalar los hilos.", voiceSrc: "assets/audio/voice/m3r/z2_bye_1.mp3", zones: [2] },
    { id: "m3r_z2_bye_2", text: "¡Buena función, piloto! Te guardo el café para el intermedio.", voiceSrc: "assets/audio/voice/m3r/z2_bye_2.mp3", zones: [2] },
    // Zona 3 — La Realidad
    { id: "m3r_z3_bye_1", text: "Oye… si ves al cielo parpadear, no te detengas. Cuídate mucho.", voiceSrc: "assets/audio/voice/m3r/z3_bye_1.mp3", zones: [3] },
    { id: "m3r_z3_bye_2", text: "Te espero del otro lado del ruido, piloto.", voiceSrc: "assets/audio/voice/m3r/z3_bye_2.mp3", zones: [3] },
    // Refugio — Zona de Descanso
    { id: "m3r_ref_bye_1", text: "¡Nos vemos cuando vuelvas a subir! La cafetera queda calientita.", voiceSrc: "assets/audio/voice/m3r/ref_bye_1.mp3", mode: "refugio" }
];

// Easter egg: breaking ALL lamps inside UNIDAD-M3R's Zone 1 shop room (5 distinct voiced lines)
export const M3R_LAMPS_BROKEN_LINES = [
    { id: "m3r_lamps_1", text: "¡Oye! Esos focos los pagué de mi bolsillo… bueno, de la chatarra.", voiceSrc: "assets/audio/voice/m3r/lamps_1.mp3", durSec: 3.68 },
    { id: "m3r_lamps_2", text: "¡Bip! Modo penumbra activado. Si te tropiezas, no hay reembolso.", voiceSrc: "assets/audio/voice/m3r/lamps_2.mp3", durSec: 3.77 },
    { id: "m3r_lamps_3", text: "¿Ya acabaste con el alumbrado público? Al menos déjame los navideños.", voiceSrc: "assets/audio/voice/m3r/lamps_3.mp3", durSec: 3.34 },
    { id: "m3r_lamps_4", text: "Muy romántica la vela… lástima que no tengo velas. Ahora quién barre los vidrios.", voiceSrc: "assets/audio/voice/m3r/lamps_4.mp3", durSec: 4.34 },
    { id: "m3r_lamps_5", text: "¡Qué puntería para el vandalismo! Y yo que te guardaba el descuento.", voiceSrc: "assets/audio/voice/m3r/lamps_5.mp3", durSec: 3.46 }
];

export const M3R_BUY_REACTIONS = [
    "¡Excelente elección! Aquí tienes tu Ficha M3R de cortesía.",
    "¡Enseguida! Empacado con cinta de turno.",
    "¡Marchando! Recuerda probar tu ficha en la máquina de cápsulas.",
    "¡Vendido! Servicio rápido en la Base Relicario."
];

export const M3R_BROKE_LINES = [
    "¡Ups! Te faltan monedas para eso, piloto.",
    "Aún no alcanza… limpia otra sala y regresa.",
    "La caja registradora dice que no fío sin orden de mando."
];

export const M3R_REROLL_LINES = [
    "¡Ding! Cambiando el menú de la ventanilla.",
    "Tanda recién salida del almacén trasero.",
    "Veamos qué más había guardado bajo el mostrador."
];

export const M3R_GACHA_REACTIONS = {
    common: "¡Algo útil para el camino!",
    uncommon: "¡Oh! Salió cápsula cian. Buena suerte hoy.",
    rare: "¡Mira nomás esa dorada! Qué buen pulso.",
    jackpot: "¡¡PREMIO MAYOR!! Hoy sí te luciste, piloto.",
    nut_joke: "¡Ups! Era una tuerca floja. Toma Oro de compensación."
};

export const M3R_OUTFIT_REACTIONS = {
    default: "De vuelta al uniforme oficial de cafetería.",
    barista: "El espresso lunar sale doblemente cremoso con visera.",
    taquero: "¿Con todo y copia, güero? El sombrero no se negocia.",
    gala: "Elegancia digna del palco principal del Gran Teatro.",
    glitch0417: "…Mi reloj interno dice las 04:17. Qué raro."
};

export const M3R_CHAT_POOL = [
    "Si compras 5 artículos en mis puestos te regalo una Ficha M3R extra.",
    "El papelito rojo marca -30%. Solo sale uno por tanda.",
    "En la Zona de Descanso acepto Flores a cambio de recuerdos y atuendos.",
    "Dicen que los pilotos que saludan con respeto tienen mejor suerte en la maquinita.",
    "Mi última orden fue clara: no cerrar hasta que salga el último empleado."
];

export function isM3RRegularCustomer(save = null) {
    return Boolean((save?.stats?.shopBuys || 0) >= 2 || (save?.attempts || 0) >= 2);
}

export function getM3RGreetingPool({ mode = "bunker", zone = 1, isRegular = false, isFirstShopFollowup = false } = {}) {
    if (mode === "refugio") return M3R_REFUGIO_GREETINGS;
    const z = Math.max(1, Math.min(3, Math.floor(Number(zone) || 1)));
    if (isFirstShopFollowup) {
        return M3R_GREETINGS.filter((g) => g.newcomerSafe);
    }
    const base = M3R_GREETINGS.filter((g) => (!g.requiresRegular || isRegular) && (!g.zones || g.zones.includes(z)));
    const zoned = M3R_ZONE_GREETINGS.filter((g) => g.zones.includes(z));
    return [...base, ...zoned];
}

export function getM3RFarewellPool({ mode = "bunker", zone = 1 } = {}) {
    if (mode === "refugio") {
        return [
            ...M3R_ZONE_FAREWELLS.filter((f) => f.mode === "refugio"),
            ...M3R_FAREWELLS.filter((f) => f.refugioOk)
        ];
    }
    const z = Math.max(1, Math.min(3, Math.floor(Number(zone) || 1)));
    const base = M3R_FAREWELLS.filter((f) => !f.zones || f.zones.includes(z));
    const zoned = M3R_ZONE_FAREWELLS.filter((f) => Array.isArray(f.zones) && f.zones.includes(z));
    return [...base, ...zoned];
}

export function pickRandomLine(list, rng = Math.random) {
    if (!Array.isArray(list) || !list.length) return "";
    return list[Math.floor(rng() * list.length) % list.length];
}

export function pickM3RGreetingLine(save = null, { mode = "bunker", zone = 1, isFirstShopFollowup = false } = {}, rng = Math.random) {
    const pool = getM3RGreetingPool({
        mode,
        zone,
        isRegular: isM3RRegularCustomer(save),
        isFirstShopFollowup
    });
    return pickRandomLine(pool, rng);
}

export function pickM3RFarewellLine({ mode = "bunker", zone = 1 } = {}, rng = Math.random) {
    const pool = getM3RFarewellPool({ mode, zone });
    return pickRandomLine(pool, rng);
}

export function pickM3RLampsLine(rng = Math.random) {
    return pickRandomLine(M3R_LAMPS_BROKEN_LINES, rng);
}
