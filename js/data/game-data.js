const SAVE_KEY = "aphyn_lies_save_v1";

export const SKILL_COOLDOWNS = {
    railgun: 9.0,
    shield: 5.5
};

function makeEmptyGarden() {
    return Array.from({ length: 6 }, () => ({ stage: 0, watered: false })); // stage: 0=empty, 1=seed, 2=sprout, 3=mature flower
}

function makeDefaultStats() {
    return {
        lampsBroken: 0,
        barrelsExploded: 0,
        flowersGiven: 0,
        shopBuys: 0,
        minigamesCleared: 0,
        secretsBroken: 0,
        loreFound: 0,
        sealLoreStage: 0,
        flowerSecretSeen: false,
        saphyCameraEgg: false,
        lampsCommented: false,
        titleEggCommented: false,
        cameraEggCommented: false,
        secretWallCommented: false,
        endingsSeen: [] // "normal" | "destroy" | "save"
    };
}

export const DEFAULT_SAVE = {
    attempts: 0,
    clears: 0,
    metIntro: false,
    lastDeath: null,
    flores: 2,
    gifts: [],
    affinity: 0,
    bribeActive: false,
    unlockedWing: false,
    titleSecretFound: false,
    equippedSkill: "railgun", // "railgun" | "shield" (1 active ability on Right Click)
    seeds: 1,
    garden: makeEmptyGarden(),
    stats: makeDefaultStats(),
    activeRun: null, // Persisted mid-run state for seamless Continue
    lastSafeZone: { type: "refugio", door: null, claimed: false },
    settings: {
        volume: 0.55,
        touchMode: "auto",
        crtEnabled: true,
        uniqueBgm: false
    },
    upgrades: {
        maxHp: 0,
        fireRate: 0,
        moveSpeed: 0,
        startGold: 0
    }
};

export function loadSave() {
    try {
        const raw = localStorage.getItem(SAVE_KEY);
        if (!raw) return structuredClone(DEFAULT_SAVE);
        const parsed = JSON.parse(raw);
        const mergedStats = { ...makeDefaultStats(), ...(parsed.stats || {}) };
        if (!Array.isArray(mergedStats.endingsSeen)) mergedStats.endingsSeen = [];
        return {
            ...structuredClone(DEFAULT_SAVE),
            ...parsed,
            stats: mergedStats,
            settings: { ...DEFAULT_SAVE.settings, ...(parsed.settings || {}) },
            upgrades: { ...DEFAULT_SAVE.upgrades, ...(parsed.upgrades || {}) },
            gifts: Array.isArray(parsed.gifts) ? parsed.gifts : [],
            garden: Array.isArray(parsed.garden) && parsed.garden.length === 6 ? parsed.garden : makeEmptyGarden()
        };
    } catch {
        return structuredClone(DEFAULT_SAVE);
    }
}

export function hasExistingSave(save) {
    return Boolean(save && (save.metIntro || save.attempts > 0 || save.clears > 0 || save.affinity > 0));
}

export function resetSaveData(keepSettings = null) {
    const fresh = structuredClone(DEFAULT_SAVE);
    if (keepSettings) fresh.settings = { ...fresh.settings, ...keepSettings };
    persistSave(fresh);
    return fresh;
}

export function persistSave(state) {
    try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch {}
}

// All transparent 1:1 portraits (Saphyniel expressions + UNIDAD-M3R Robot Merchant)
export const PORTRAITS = {
    neutral: "assets/img/portraits/saphy_neutral.png",
    deadpan: "assets/img/portraits/saphy_deadpan.png",
    smug: "assets/img/portraits/saphy_smug.png",
    happy: "assets/img/portraits/saphy_happy.png",
    excited: "assets/img/portraits/saphy_excited.png",
    angry: "assets/img/portraits/saphy_angry.png",
    sad: "assets/img/portraits/saphy_sad.png",
    surprised: "assets/img/portraits/saphy_surprised.png",
    confused: "assets/img/portraits/saphy_confused.png",
    shocked: "assets/img/portraits/saphy_shocked.png",
    sleepy: "assets/img/portraits/saphy_sleepy.png",
    serious: "assets/img/portraits/saphy_serious.png",
    worried: "assets/img/portraits/saphy_worried.png",
    flustered: "assets/img/portraits/saphy_flustered.png",
    actually: "assets/img/portraits/saphy_actually.png",
    robot: "assets/img/portraits/robot_merchant.png"
};

export const GIFT_CATALOG = {
    cinta_blanca: {
        id: "cinta_blanca",
        name: "Cinta Blanca",
        hearts: 1,
        portrait: "flustered",
        desc: "Una cinta sencilla hallada entre los restos del Búnker.",
        reaction: "¿Para mí? Qué detalle tan... inusual. Gracias, piloto. Supongo que eres un poco distinto a los anteriores."
    },
    flor_cristal: {
        id: "flor_cristal",
        name: "Flor de Cristal",
        hearts: 2,
        portrait: "excited",
        desc: "Refleja un brillo frío; parece resonar con el Refugio.",
        reaction: "¡Oh! Esto sí que tiene valor... Me quedaré con ella, y a cambio te dejaré un poco más de margen allá abajo."
    },
    reloj_roto: {
        id: "reloj_roto",
        name: "Reloj Detenido",
        hearts: 3,
        portrait: "surprised",
        desc: "Sus manecillas marcan siempre la misma hora.",
        reaction: "...¿Dónde encontraste esto? Pásalo por la escotilla con cuidado. No esperaba que trajeras algo tan preciso."
    }
};

export const GIFT_IDS = Object.keys(GIFT_CATALOG);

// Tighter, more rewarding permanent progression costs
export const PERMANENT_UPGRADES = [
    { key: "maxHp", title: "Casco Reforzado", desc: "+1 corazón máximo al iniciar cada intento.", baseCost: 5, maxLevel: 4 },
    { key: "fireRate", title: "Cadencia Precisa", desc: "Aumenta la velocidad de disparo del arma principal.", baseCost: 6, maxLevel: 4 },
    { key: "moveSpeed", title: "Propulsores Ligeros", desc: "Mayor velocidad de desplazamiento de la nave.", baseCost: 5, maxLevel: 4 },
    { key: "startGold", title: "Fondo de Reserva", desc: "Comienzas cada intento con +15 de Oro adicional.", baseCost: 4, maxLevel: 4 }
];

export const BOONS_CATALOG = [
    { id: "dmg_up", tag: "BENDICIÓN // OFENSIVA", title: "Pulso Afilado", desc: "+25% de daño en los disparos del arma principal.", apply(run) { run.damageMult += 0.25; } },
    { id: "rate_up", tag: "BENDICIÓN // CADENCIA", title: "Ritmo Constante", desc: "Disparas un 18% más rápido.", apply(run) { run.fireRateMult *= 0.82; } },
    { id: "rail_cd", tag: "BENDICIÓN // RAILGUN", title: "Condensador Ágil", desc: "Reduce el enfriamiento de la Railgun en 22% y sube su daño.", apply(run) { run.offCdMult *= 0.78; run.railDmgMult += 0.30; } },
    { id: "shield_cd", tag: "BENDICIÓN // ESCUDO", title: "Barrera Estable", desc: "El Escudo Fase dura más y se recarga 20% más rápido.", apply(run) { run.defCdMult *= 0.80; run.shieldDurBonus += 0.32; } },
    { id: "heal_hp", tag: "BENDICIÓN // REPARACIÓN", title: "Alivio Lunar", desc: "Recuperas 1 corazón ahora mismo (+1 corazón máximo).", apply(run) { run.maxHp += 1; run.hp = Math.min(run.maxHp, run.hp + 1); } },
    { id: "gold_boost", tag: "BENDICIÓN // FORTUNA", title: "Cosecha del Búnker", desc: "Recibes +25 de Oro y +1 Flor permanente.", apply(run, save) { run.gold += 25; save.flores += 1; } }
];

// Pool for UNIDAD-M3R Narrative Shop (exactly 3 curated items per Pasillo: 2 tactical + 1 discreet Gift!)
export const SHOP_TACTICAL_POOL = [
    {
        id: "shop_heal",
        title: "Kit de Reparación (+1 ♥)",
        cost: 24,
        robotPitch: "Parche de casco grado lunar. Restaura 1 corazón al instante.",
        saphyReact: "¿Tan rápido necesitas reparaciones? Bueno, mejor que verte estallar en la siguiente puerta.",
        saphyPortrait: "smug",
        apply(run) { run.hp = Math.min(run.maxHp, run.hp + 1); }
    },
    {
        id: "shop_dmg",
        title: "Núcleo Sobrecargado (+20% Daño)",
        cost: 36,
        robotPitch: "Bobina reciclada del sector inferior. +20% de potencia durante este intento.",
        saphyReact: "Cuidado con ese núcleo, piloto... la última nave que lo instaló casi me derrite una cámara.",
        saphyPortrait: "worried",
        apply(run) { run.damageMult += 0.20; }
    },
    {
        id: "shop_flower",
        title: "Flor Lunar Fresca (+1 Flor)",
        cost: 26,
        robotPitch: "Una Flor Lunar intacta. Permanece en tu inventario incluso si pierdes la conexión.",
        saphyReact: "¡Oye! Esa Flor se ve fresquísima... digo, muy útil para tus mejoras en la escotilla.",
        saphyPortrait: "excited",
        apply(run, save) { save.flores += 1; }
    },
    {
        id: "shop_cd",
        title: "Estabilizador (-18% Enfriamiento)",
        cost: 34,
        robotPitch: "Reduce el enfriamiento de tu habilidad equipada durante toda esta incursión.",
        saphyReact: "Habilidad más rápida significa menos excusas si vuelves en pedazos.",
        saphyPortrait: "actually",
        apply(run) { run.offCdMult *= 0.82; run.defCdMult *= 0.82; }
    }
];

export const SHOP_ITEMS = SHOP_TACTICAL_POOL;

export function buildPasilloShopStock() {
    const shuffled = [...SHOP_TACTICAL_POOL].sort(() => Math.random() - 0.5).slice(0, 2);
    const giftId = GIFT_IDS[(Math.random() * GIFT_IDS.length) | 0];
    const g = GIFT_CATALOG[giftId];
    return [
        { ...shuffled[0], sold: false },
        { ...shuffled[1], sold: false },
        {
            id: `shop_gift_${giftId}`,
            isGift: true,
            giftId,
            title: `Paquete Sellado (${g.name})`,
            cost: 46,
            robotPitch: "Psst... entrega discreta para tu compartimento oculto. Nadie aquí notará qué guardas.",
            saphyReact: "¿Qué le acabas de vender tan bajito, chatarra? Hmm... qué sospechoso.",
            saphyPortrait: "confused",
            apply(run, save) { save.gifts.push(giftId); }
        }
    ];
}

// Secret Archive Logs discovered inside Cracked Secret Walls!
export const LORE_LOGS = [
    {
        title: "REGISTRO #01 // SELLOS DEL REFUGIO",
        lines: [
            { speaker: "ARCHIVO LUNAR", portrait: "robot", text: "[REGISTRO RECUPERADO]: «Los supuestos 'sellos malignos' del Refugio Lunar no provienen del Búnker. Fueron activados manualmente desde el exterior para aislar al Piloto.»" },
            { speaker: "ARCHIVO LUNAR", portrait: "robot", text: "«Las 4 cámaras perimetrales y la escotilla de suministro sí atraviesan el sello sin interferencia alguna.»" }
        ]
    },
    {
        title: "REGISTRO #02 // CONTEO DE FLORES",
        lines: [
            { speaker: "ARCHIVO LUNAR", portrait: "robot", text: "[REGISTRO RECUPERADO]: «La energía absorbida por la escotilla de Flores no alimenta los motores del Refugio. Se desvía directamente hacia la cámara del Piso 3.»" },
            { speaker: "ARCHIVO LUNAR", portrait: "robot", text: "«Cada intento fallido deja residuos de datos que fortalecen al guardián del fondo.»" }
        ]
    },
    {
        title: "REGISTRO #03 // ANAGRAMA DE ACCESO",
        lines: [
            { speaker: "ARCHIVO LUNAR", portrait: "robot", text: "[REGISTRO RECUPERADO]: «Firma de protocolo detectada: S-A-P-H-Y-N-I-E-L. Reordenamiento de máscara activo en el núcleo del Búnker.»" },
            { speaker: "ARCHIVO LUNAR", portrait: "robot", text: "«Si llegas al trono del Piso 3 con suficiente verdad reunida, la máscara no podrá sostenerse.»" }
        ]
    }
];

export function countSecretClues(save) {
    const st = save?.stats || {};
    let clues = 0;
    if ((save?.affinity || 0) >= 4) clues++;
    if (st.flowerSecretSeen) clues++;
    if ((st.loreFound || 0) >= 1) clues++;
    if (save?.titleSecretFound) clues++;
    if ((save?.clears || 0) >= 1) clues++;
    if ((st.sealLoreStage || 0) >= 2) clues++;
    return clues;
}

export function hasUnlockedSecretTruth(save) {
    return countSecretClues(save) >= 3;
}

// Organic Intro & Integrated Tutorial (zero keybind walls!)
export function getIntroDialogue() {
    return [
        {
            speaker: "SAPHYNIEL",
            portrait: "deadpan",
            text: "Oh, vaya... otro que llega. Bueno, como sea... ya no les tengo mucha fe a los tuyos."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "smug",
            text: "Bienvenido al Refugio Lunar. Todos entran aquí convencidos de que cruzarán los 3 pisos del Búnker a la primera... y ninguno pasa del tablero sin volver hecho humo."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "neutral",
            text: "Te hablo desde la pantalla porque esta sala tiene unos... «sellos malignos» muy molestos que me impiden cruzar la puerta. Pero si bajas por las escaleras del norte, nos veremos en los pasillos."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "happy",
            text: "A tu derecha está el Invernadero Lunar —puedes plantar las semillas que encuentres allá abajo— y junto a mi pantalla tienes la escotilla para pasarme Flores a cambio de mejoras.",
            choices: [
                {
                    label: "«¿Cuántos pilotos han bajado antes que yo?»",
                    replyPortrait: "actually",
                    reply: "Téc-ni-ca-men-te perdí la cuenta hace siglos. Algunos dejaron grietas en los muros, otros solo recuerdos. Veamos cuánto aguantas tú antes de reaparecer aquí."
                },
                {
                    label: "«¿Por qué hay cuatro cámaras vigilando el Refugio?»",
                    replyPortrait: "flustered",
                    reply: "¿Cámaras? Ah, e-eso es... protocolo de seguridad estándar. Para asegurarme de que los sellos no te coman mientras duermes. No les hagas caso."
                },
                {
                    label: "«Entendido. Bajo al Búnker ahora mismo.»",
                    replyPortrait: "smug",
                    reply: "Directo al grano, me gusta. Las escaleras del norte te esperan, piloto. Procura no apagar demasiados faros allá abajo."
                }
            ]
        }
    ];
}

// Reactive Hades-style conversations + Evil Seals Lore + Secret of the Flowers!
export function getReactiveRefugioDialogue(save, isDirectChat = false) {
    const st = save.stats || {};

    // 1. THE SECRET OF THE FLOWERS (caught munching a Lunar Flower on screen!)
    if (isDirectChat && (st.flowersGiven || 0) >= 6 && !st.flowerSecretSeen) {
        st.flowerSecretSeen = true;
        persistSave(save);
        return [
            {
                speaker: "SAPHYNIEL",
                portrait: "excited",
                text: "*crunch... crunch...* Mmm~ estas últimas Flores Lunares que pasaste por la escotilla están aún más dulces..."
            },
            {
                speaker: "SAPHYNIEL",
                portrait: "shocked",
                text: "—¡¿EH?! ¡¿CUÁNTO TIEMPO LLEVAS FRENTE A LA PANTALLA?! ¡EL MICRÓFONO ESTABA ENCENDIDO!"
            },
            {
                speaker: "SAPHYNIEL",
                portrait: "flustered",
                text: "¡N-no es lo que parece! ¡No me las estoy comiendo! Bueno... tal vez solo un pétalo. ¡Es que saben demasiado bien y me devuelven fuerzas, ¿vale?!"
            },
            {
                speaker: "SAPHYNIEL",
                portrait: "angry",
                text: "Si vuelves a mencionar esto, te duplico el precio de la escotilla. ¡Olvida lo que viste y baja al Búnker!"
            }
        ];
    }

    // 2. React to Title Anagram Easter Egg!
    if (save.titleSecretFound && !st.titleEggCommented) {
        st.titleEggCommented = true;
        persistSave(save);
        return [
            {
                speaker: "SAPHYNIEL",
                portrait: "serious",
                text: "...Estuviste jugando con las letras del título antes de entrar, ¿verdad? Qué curioso sentido del humor tienes, piloto."
            },
            {
                speaker: "SAPHYNIEL",
                portrait: "smug",
                text: "Son solo coincidencias del sistema. No te rompas la cabeza buscando patrones donde solo hay cadenas."
            }
        ];
    }

    // 3. React to Menu Camera-Grab Easter Egg!
    if (st.saphyCameraEgg && !st.cameraEggCommented) {
        st.cameraEggCommented = true;
        persistSave(save);
        return [
            {
                speaker: "SAPHYNIEL",
                portrait: "angry",
                text: "Ah, por cierto: la próxima vez que me piques la cara seis veces seguidas en el menú principal, voy a romper el lente de verdad."
            },
            {
                speaker: "SAPHYNIEL",
                portrait: "flustered",
                text: "...Al menos admite que te asustaste un poquito."
            }
        ];
    }

    // 4. React to breaking Bunker lamps!
    if ((st.lampsBroken || 0) >= 6 && !st.lampsCommented) {
        st.lampsCommented = true;
        persistSave(save);
        return [
            {
                speaker: "SAPHYNIEL",
                portrait: "deadpan",
                text: `He contado ${st.lampsBroken} faros destruidos en las grabaciones de las cámaras. ¿Tienes algún problema personal con el alumbrado del Búnker?`
            },
            {
                speaker: "SAPHYNIEL",
                portrait: "actually",
                text: "Si sigues rompiendo bombillas, acabarás peleando completamente a ciegas... aunque debo admitir que se ve dramático desde mi monitor."
            }
        ];
    }

    // 5. React to cracking a Secret Wall!
    if ((st.secretsBroken || 0) >= 1 && !st.secretWallCommented) {
        st.secretWallCommented = true;
        persistSave(save);
        return [
            {
                speaker: "SAPHYNIEL",
                portrait: "worried",
                text: "Vi en las cámaras que volaste uno de los muros agrietados del Búnker... No deberías meter la nave en recámaras selladas."
            },
            {
                speaker: "SAPHYNIEL",
                portrait: "serious",
                text: "Los registros viejos que quedaron ahí dentro están llenos de errores. No creas todo lo que leas."
            }
        ];
    }

    // 6. Progressive "Sellos Malignos" Lore when chatting directly in Refugio!
    if (isDirectChat && (st.sealLoreStage || 0) < 3) {
        const stage = st.sealLoreStage || 0;
        st.sealLoreStage = stage + 1;
        persistSave(save);
        if (stage === 0) {
            return [
                {
                    speaker: "SAPHYNIEL",
                    portrait: "serious",
                    text: "¿Sigues preguntándote por los sellos del Refugio? Dicen que fueron grabados hace años para mantener afuera cualquier presencia del Búnker..."
                },
                {
                    speaker: "SAPHYNIEL",
                    portrait: "smug",
                    text: "Muy inconveniente para mí, por supuesto. Por eso te vigilo por pantalla y bajo a saludarte solo en los pasillos intermedios."
                }
            ];
        }
        if (stage === 1) {
            return [
                {
                    speaker: "SAPHYNIEL",
                    portrait: "confused",
                    text: "¿Que por qué la escotilla de Flores sí atraviesa los «sellos malignos» sin problema? Bueno... ehm... los sellos tienen filtro botánico."
                },
                {
                    speaker: "SAPHYNIEL",
                    portrait: "flustered",
                    text: "¡Sí! Filtro botánico lunar. No hagas tantas preguntas incómodas y mejor cultiva más semillas en el Invernadero."
                }
            ];
        }
        return [
            {
                speaker: "SAPHYNIEL",
                portrait: "sad",
                text: "...La verdad es que a veces extraño caminar por un lugar tranquilo como tu Invernadero, mirando la Tierra desde la Luna."
            },
            {
                speaker: "SAPHYNIEL",
                portrait: "serious",
                text: "Pero los sellos existen por una razón, piloto. Cuando llegues al fondo del Piso 3 quizá lo entiendas mejor de lo que quisieras."
            }
        ];
    }

    // 7. React to Secret Endings seen
    if (st.endingsSeen.includes("save") && isDirectChat) {
        return [{
            speaker: "SAPHYNIEL",
            portrait: "happy",
            text: "Aún me cuesta creer que eligieras extender la mano al final... Esta vez, cuando mires la Tierra desde el Invernadero, quizá ya no esté tan sola."
        }];
    }
    if (st.endingsSeen.includes("destroy") && isDirectChat) {
        return [{
            speaker: "SAPHYNIEL",
            portrait: "sad",
            text: "Rompiste las cadenas... y aun así el Refugio reinició el ciclo. Supongo que ninguno de los dos sabe soltar este lugar del todo."
        }];
    }

    // 8. Standard return-after-death reactive dialogue!
    return getReturnDialogue(save);
}

// Dynamic rotating opening line & portrait when talking to Saphyniel's Refugio screen (uses wide expression variety!)
let refugioGreetCursor = 0;
export function getRefugioHubGreeting(save) {
    const pool = [
        { portrait: "sleepy",    text: "*bostezo...* ¿Ya regresaste tan pronto, piloto? Me quedé medio dormida esperando a que pasaras de la sala 2." },
        { portrait: "smug",      text: "¿Qué necesitas, piloto? Te escucho desde la pantalla... procura no entretenerme demasiado." },
        { portrait: "surprised", text: "¡Oh! Justo iba a ajustar las cámaras de la esquina. ¿Traes Flores nuevas o solo vienes a charlar?" },
        { portrait: "deadpan",   text: "Aquí estoy. La transmisión sigue estable... al menos mejor que el casco de tu nave." },
        { portrait: "confused",  text: "Hmm... ¿por qué me miras así a través del monitor? ¿Tienes algo guardado o solo vienes a preguntar cosas?" },
        { portrait: "happy",     text: "Me alegra verte entero en el Refugio, piloto. ¿Bajamos otro intento o charlamos un momento?" },
        { portrait: "actually",  text: "Téc-ni-ca-men-te deberías estar cultivando en el Invernadero o bajando al Búnker, pero te concedo un minuto." },
        { portrait: "flustered", text: "¡Ah—! Ehm, sí, hola piloto. No estaba haciendo nada raro detrás de la pantalla, ¿qué se te ofrece?" },
        { portrait: "excited",   text: "¿Escuché el sonido de Flores en la escotilla o me estoy ilusionando otra vez? ¡Dime qué necesitas!" },
        { portrait: "neutral",   text: "Canal del Refugio abierto. Habla, ofrece Flores o enséñame qué encontraste allá abajo." }
    ];
    if ((save?.affinity || 0) >= 3 && refugioGreetCursor % 3 === 0) {
        refugioGreetCursor++;
        return { portrait: "flustered", text: "V-vaya, otra vez por aquí... Digo, no es que estuviera esperándote ni nada, piloto. ¿Qué necesitas?" };
    }
    const pick = pool[refugioGreetCursor % pool.length];
    refugioGreetCursor++;
    return pick;
}

// Rotating multi-line Refugio banter pool ensuring ALL 15 Saphyniel expressions shine regularly!
let refugioBanterIdx = 0;
const REFUGIO_BANTER_POOL = [
    [
        { speaker: "SAPHYNIEL", portrait: "sleepy", text: "A veces me pregunto si en la Tierra todavía hace calor... Desde esta base lunar todo se siente tan silencioso." },
        { speaker: "SAPHYNIEL", portrait: "surprised", text: "¡Oye, no pongas esa cara! No estoy nostálgica ni nada, solo divago mientras vigilo el Búnker." }
    ],
    [
        { speaker: "SAPHYNIEL", portrait: "confused", text: "¿Alguna vez te has preguntado cómo caben tantas piezas de ajedrez gigantes en el Piso 1?" },
        { speaker: "SAPHYNIEL", portrait: "actually", text: "Téc-ni-ca-men-te el tablero se reconfigura cada vez que bajas las escaleras. Por eso nunca ves la misma sala dos veces." }
    ],
    [
        { speaker: "SAPHYNIEL", portrait: "shocked", text: "¡Espera! ¿Escuchaste ese crujido cerca de las escaleras del norte? Ah... no, era solo el filtro del Invernadero." },
        { speaker: "SAPHYNIEL", portrait: "flustered", text: "¡No te rías! Incluso yo puedo sobresaltarme cuando la base entera está a oscuras." }
    ],
    [
        { speaker: "SAPHYNIEL", portrait: "angry", text: "El robot ese de los pasillos —UNIDAD-M3R— no para de vender cosas sin pedirme permiso." },
        { speaker: "SAPHYNIEL", portrait: "deadpan", text: "Si algún día te susurra algún secreto raro, prométeme que le desconectas la antena por mí." }
    ],
    [
        { speaker: "SAPHYNIEL", portrait: "excited", text: "¿Ya subiste hasta el ventanal norte del Invernadero? Si te pegas al vidrio se ve toda la Tierra flotando." },
        { speaker: "SAPHYNIEL", portrait: "sad", text: "...Es mi parte favorita de toda la Luna, aunque yo solo pueda verla desde las cámaras." }
    ],
    [
        { speaker: "SAPHYNIEL", portrait: "smug", text: "Admito algo: aguantas más que los últimos diez pilotos que pasaron por aquí." },
        { speaker: "SAPHYNIEL", portrait: "happy", text: "No te confíes demasiado, pero... supongo que no me aburro tanto contigo dando vueltas." }
    ]
];

export function getReturnDialogue(save) {
    if (save.lastDeath) {
        const { floor, room, killer } = save.lastDeath;
        const k = (killer || "Búnker").toLowerCase();
        let quip = `Intento #${save.attempts} terminado en el Piso ${floor}, Sala ${room}... (${killer || "Búnker"}).`;
        let expr = save.attempts >= 3 ? "smug" : "worried";
        let followExpr = "neutral";
        let followText = "El oro se quedó allá abajo, pero tus Flores, Semillas y Obsequios volvieron contigo. Pásate por el Invernadero o la escotilla antes de bajar de nuevo.";

        if (k.includes("caballo")) {
            quip = `¡¿Aplastado por un Caballo Saltador en la Sala ${room}?! Ese salto hizo temblar hasta mi monitor.`;
            expr = "shocked";
            followExpr = "actually";
            followText = "Cuando veas el círculo rojo en el suelo, sal de ahí al instante: ese pisotón quita 2 corazones enteros.";
        } else if (k.includes("torre") || k.includes("pesado")) {
            quip = `¡Auch! Un cañonazo pesado de 2 de daño en la Sala ${room}... Eso dolió hasta verlo por cámara.`;
            expr = "surprised";
            followExpr = "serious";
            followText = "Cuando la Torre brille en cruz roja y dorada, busca una columna de mármol o activa tu habilidad.";
        } else if (k.includes("peón") || k.includes("asalto")) {
            quip = `¿Te alcanzó la embestida de un Peón en la Sala ${room}? ¡Y eso que te dibuja la línea antes de lanzarse!`;
            expr = "deadpan";
            followExpr = "smug";
            followText = "Usa las trampas del suelo a tu favor: esos Peones corren tan ciegos que caen solitos en los pinchos.";
        } else if (k.includes("alfil")) {
            quip = `¿Acorralado por los disparos en X de un Alfil? Qué ángulo más traicionero.`;
            expr = "confused";
            followExpr = "happy";
            followText = "Recuerda que puedes destruir las columnas con tu Railgun o usar los barriles explosivos para abrirte espacio.";
        } else if (k.includes("trampa")) {
            quip = "¡Pisar tus propias trampas de suelo! Piloto, parpadean en amarillo antes de sacar los pinchos...";
            expr = "angry";
            followExpr = "sleepy";
            followText = "Tómate un respiro aquí en el Refugio antes de volver a bajar, que te noto distraído.";
        } else if (k.includes("barril")) {
            quip = "¿En serio volaste por los aires con tu propio barril explosivo? ¡Necesito guardar esa grabación de la cámara!";
            expr = "excited";
            followExpr = "flustered";
            followText = "D-digo... qué tragedia. Mantén distancia cuando hagas explotar barriles en cadena, ¿vale?";
        } else if (k.includes("brecha") || k.includes("vuelo")) {
            quip = "Las brechas de vuelo lateral no perdonan un mal giro. Tu Railgun puede abrir hueco en los pilares si te ves encerrado.";
            expr = "serious";
            followExpr = "worried";
            followText = "No te rindas: al llegar al 100% de la brecha la recompensa del cofre siempre merece la pena.";
        }

        return [
            { speaker: "SAPHYNIEL", portrait: expr, text: quip },
            { speaker: "SAPHYNIEL", portrait: followExpr, text: followText }
        ];
    }
    if (save.clears > 0) {
        return [{
            speaker: "SAPHYNIEL",
            portrait: "serious",
            text: `Ya derrotaste a Aphyl ${save.clears} ${save.clears === 1 ? "vez" : "veces"}... y aun así sigues buscando grietas en el Búnker. ¿Qué intentas descubrir?`
        }];
    }
    const banter = REFUGIO_BANTER_POOL[refugioBanterIdx % REFUGIO_BANTER_POOL.length];
    refugioBanterIdx++;
    return banter;
}

export function getCorridorDialogue(floor, nextRoom, rewardType, isBeforeBoss, save) {
    if (isBeforeBoss) {
        if (floor < 3) {
            return [
                {
                    speaker: "SAPHYNIEL",
                    portrait: "serious",
                    text: `Detrás de esa puerta está el tablero del Piso ${floor}. El Peón parece inofensivo... hasta que llega al otro extremo y se corona.`
                },
                {
                    speaker: "SAPHYNIEL",
                    portrait: "worried",
                    text: "Recoge todo en este pasillo y no bajes la guardia cuando cambie de forma."
                }
            ];
        }
        if (hasUnlockedSecretTruth(save)) {
            return [
                {
                    speaker: "SAPHYNIEL",
                    portrait: "sad",
                    text: "...Llegaste hasta la última puerta con demasiadas respuestas en las manos, piloto."
                },
                {
                    speaker: "SAPHYNIEL",
                    portrait: "serious",
                    text: "Cuando cruces ese umbral, ya no habrá pantallas ni cámaras entre nosotros. Adelante."
                }
            ];
        }
        return [
            {
                speaker: "SAPHYNIEL",
                portrait: "surprised",
                text: "¿De verdad llegaste al último pasillo antes de Aphyl? No esperaba verte tan entero a estas alturas."
            },
            {
                speaker: "SAPHYNIEL",
                portrait: "worried",
                text: "Procura no parpadear ahí dentro... el Piso 3 no perdona ni un segundo."
            }
        ];
    }

    const byReward = {
        shop: [
            { portrait: "deadpan", text: "Ah, la chatarra ambulante instaló su puesto aquí. Aprovecha para gastar tu oro antes de morir..." },
            { portrait: "confused", text: "...¿Por qué siempre te mira con tanta complicidad cuando pasas? Qué robot más raro." }
        ],
        flower: [
            { portrait: "excited", text: "¡Oh, Flores Lunares frescas en este pasillo! Guárdalas bien, esas sí vuelven contigo al Refugio..." },
            { portrait: "flustered", text: "N-no me mires así, solo digo que tienen un aroma muy agradable. Nada más." }
        ],
        boon: [
            { portrait: "happy", text: "Llegaste justo a tiempo. Te guardé una bendición personal en este pasillo." },
            { portrait: "smug", text: "Elige bien y demuéstrame que valió la pena invertir en ti en este intento." }
        ],
        gold: [
            { portrait: "actually", text: "Un cofre de oro olvidado en el pasillo. Téc-ni-ca-men-te pertenece al Búnker, pero nadie lo reclamará." },
            { portrait: "sleepy", text: "Recógelo y sigue adelante, que esperar aquí de pie me da sueño." }
        ]
    };

    const pick = byReward[rewardType];
    if (pick) {
        return pick.map((line) => ({ speaker: "SAPHYNIEL", portrait: line.portrait, text: line.text }));
    }

    return [{
        speaker: "SAPHYNIEL",
        portrait: save.attempts > 2 ? "smug" : "neutral",
        text: `Un respiro entre salas del Piso ${floor}. Cuando estés listo, cruza hacia la Sala ${nextRoom}.`
    }];
}

export function getSecretRevealDialogue() {
    return [
        {
            speaker: "APHYL",
            portrait: "serious",
            text: "Basta de fingir... Ya viste los registros, las flores, las cámaras... y hasta reordenaste las letras de mi nombre."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "angry",
            text: "A-P-H-Y-N  L-I-E-S. Nunca hubo dos personas en esta base lunar, piloto. Cada flor que pasaste por la escotilla me devolvió la fuerza para sostener estas cadenas."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "sad",
            text: "Si de verdad conoces la verdad detrás del Refugio... demuéstrame que puedes sobrevivir a quien te guió desde el principio."
        }
    ];
}

export function getSecretFinaleChoiceDialogue(onDestroy, onSave) {
    return [
        {
            speaker: "SAPHYNIEL",
            portrait: "worried",
            text: "Las cadenas cedieron... Mi núcleo apenas responde. Por primera vez en cientos de intentos, un piloto no cayó antes de verme de frente."
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "sad",
            text: "Te mentí desde que pusiste un pie en el Refugio Lunar. Te usé para alimentar este búnker... Ahora la decisión final es completamente tuya.",
            choices: [
                {
                    label: "«Romper las cadenas y destruirla»",
                    onPick: onDestroy
                },
                {
                    label: "«Extender la mano y salvarla»",
                    onPick: onSave
                }
            ]
        }
    ];
}
