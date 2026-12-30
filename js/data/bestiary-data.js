// Data-Driven Bestiary Archive Catalog, Real HP/Damage Ranges & Unlockable Field Notes
// 100% DOM-free & headless-testable in Node.js!

import {
    ENEMY_REGISTRY, HP_PER_HEART,
    getRoomHpScale, getZoneDamageMult, getTheaterEnemyBaseHp
} from "./enemies-config.js";

// Base enemy HP helpers aligned with dungeon / theater / reality spawners
const Z1_BASE_HP = 2.5 * 1.45 * HP_PER_HEART; // ~72.5 HP at 1-1
const Z3_BASE_HPS = { 1: 315, 2: 410, 3: 525 };

export function getBestiaryEntryMeta(kind) {
    return ALL_BESTIARY_BY_KIND.get(kind) || null;
}

export const BESTIARY_COMMON_ENTRIES = [
    // ── ZONA 1 · EL TABLERO ──
    {
        kind: "chess_pawn", zone: 1, category: "common", canDuel: true,
        role: "Embestida rápida",
        tags: ["CARGA", "CUERPO A CUERPO"],
        dmgHearts: 1,
        baseHpKind: "z1",
        levels: ["1-1", "1-2", "1-3", "1-4", "1-5"],
        notes: {
            n1: "Pieza de apertura. Marca su trayectoria con una línea intermitente antes de embestir.",
            n5: "Desplázate en perpendicular durante el aviso: su frenazo lo deja expuesto.",
            n10: "Siempre el primero en caer… y el único que nunca retrocede."
        }
    },
    {
        kind: "chess_bishop", zone: 1, category: "common", canDuel: true,
        role: "Disparo diagonal ×4",
        tags: ["DIAGONAL", "MEDIA DISTANCIA"],
        dmgHearts: 1,
        baseHpKind: "z1",
        levels: ["1-1", "1-2", "1-3", "1-4", "1-5"],
        notes: {
            n1: "Se desliza manteniendo distancia e imprime ráfagas en equis (45°).",
            n5: "Permanecer en eje recto (horizontal o vertical) evita la mayoría de sus disparos.",
            n10: "Vigila los pasillos estrechos: ahí sus rebotes son más molestos."
        }
    },
    {
        kind: "chess_rook", zone: 1, category: "common", canDuel: true,
        role: "Blindada · Cruz pesada",
        tags: ["TANQUE", "PESADO"],
        dmgHearts: 2,
        baseHpKind: "z1",
        levels: ["1-1", "1-2", "1-3", "1-4", "1-5"],
        notes: {
            n1: "Chasis acorazado que carga un disparo pesado en cruz de 2 corazones.",
            n5: "Alta resistencia al hackeo del Pod 9J por su vida base elevada. Flanquea en diagonal.",
            n10: "La Hemorragia de la Lanza del Augurio la derrite con paciencia."
        }
    },
    {
        kind: "chess_knight", zone: 1, category: "common", canDuel: true,
        role: "Salto y pisotón",
        tags: ["SALTO", "ÁREA"],
        dmgHearts: 2,
        baseHpKind: "z1",
        levels: ["1-2", "1-3", "1-4", "1-5"],
        notes: {
            n1: "Salta sobre muros y columnas hasta caer en un anillo rojo de impacto.",
            n5: "Guarda el dash para cuando el anillo alcance su brillo máximo antes del golpe.",
            n10: "Suelta 4 proyectiles diagonales al aterrizar: nunca te quedes pegado."
        }
    },

    // ── ZONA 2 · EL GRAN TEATRO ──
    {
        kind: "theater_puppet", zone: 2, category: "common", canDuel: true,
        role: "Acto I · Títere",
        tags: ["ENSAYO", "COREOGRAFÍA"],
        dmgHearts: 1,
        baseHpKind: "z2_a1",
        levels: ["Acto I"],
        notes: {
            n1: "Avanza a tirones desde sus hilos de tramoya y saluda antes de atacar.",
            n5: "Rompe la formación con disparos perforantes o barridos de Katana.",
            n10: "Solo está ensayando una bienvenida que nadie vino a ver."
        }
    },
    {
        kind: "theater_bush", zone: 2, category: "common", canDuel: true,
        role: "Acto I · Arbusto",
        tags: ["UTILERÍA", "RESISTENTE"],
        dmgHearts: 1,
        baseHpKind: "z2_a1",
        levels: ["Acto I"],
        notes: {
            n1: "Escenografía de cartón montada en ruedas para llenar el bosque pintado.",
            n5: "Cuidado con su choque pesado al acortar distancia entre reflectores.",
            n10: "Su pintura fresca aún huele a barniz barato."
        }
    },
    {
        kind: "theater_sprite", zone: 2, category: "common", canDuel: true,
        role: "Acto I · Hada",
        tags: ["ÁGIL", "PROYECTIL"],
        dmgHearts: 1,
        baseHpKind: "z2_a1",
        levels: ["Acto I"],
        notes: {
            n1: "Hada de papel recortado que revolotea en círculos lanzando chispas.",
            n5: "Cae muy rápido bajo el Pulso Lunar o los dardos seguidos del Pod 9J.",
            n10: "Si la pierdes en la penumbra, busca su brillo en el borde de la luz."
        }
    },
    {
        kind: "theater_lantern", zone: 2, category: "common", canDuel: true,
        role: "Acto I · Farol",
        tags: ["ORBE", "ZONA"],
        dmgHearts: 1,
        baseHpKind: "z2_a1",
        levels: ["Acto I"],
        notes: {
            n1: "Lámpara errante que ilumina brevemente su sector antes de disparar en abanico.",
            n5: "Su luz propia ayuda a orientarte durante la oscuridad del Acto I.",
            n10: "Cuando se rompe, deja el escenario un poco más solo."
        }
    },
    {
        kind: "theater_guard", zone: 2, category: "common", canDuel: true,
        role: "Acto II · Guardia",
        tags: ["HOJALATA", "PESADO"],
        dmgHearts: 2,
        baseHpKind: "z2_a2",
        levels: ["Acto II"],
        notes: {
            n1: "Soldado de hojalata que marcha en línea firme para custodiar la corte.",
            n5: "Mucha vida base: ideal para activar el sangrado del tridente.",
            n10: "Aplaude a destiempo cuando la cinta del altavoz se traba."
        }
    },
    {
        kind: "theater_actor", zone: 2, category: "common", canDuel: true,
        role: "Acto II · Actor",
        tags: ["RÁFAGA", "DESPLAZAMIENTO"],
        dmgHearts: 1,
        baseHpKind: "z2_a2",
        levels: ["Acto II"],
        notes: {
            n1: "Eco de tramoya que repite gestos teatrales mientras abre ráfagas cortas.",
            n5: "Elimínalo rápido antes de que se coordine con los Bufones.",
            n10: "Debajo de la máscara solo hay tuercas flojas y polvo."
        }
    },
    {
        kind: "theater_jester", zone: 2, category: "common", canDuel: true,
        role: "Acto II · Bufón",
        tags: ["ERRÁTICO", "SALTO"],
        dmgHearts: 1,
        baseHpKind: "z2_a2",
        levels: ["Acto II"],
        notes: {
            n1: "Rebota con resortes impredecibles y lanza destellos en espiral.",
            n5: "Mantente en movimiento circular para hacer que sus saltos queden atrás.",
            n10: "Su risa mecánica parece grabada en la misma cinta que los aplausos."
        }
    },
    {
        kind: "theater_cello", zone: 2, category: "common", canDuel: true,
        role: "Acto II · Violonchelo",
        tags: ["ONDAS", "TANQUE"],
        dmgHearts: 2,
        baseHpKind: "z2_a2",
        levels: ["Acto II"],
        notes: {
            n1: "Instrumento enorme que dispara ondas expansivas lentas pero amplias.",
            n5: "No te dejes arrinconar contra el telón: sus arcos cubren carriles enteros.",
            n10: "Aun desafinado intenta tocar una melodía de gala."
        }
    },
    {
        kind: "theater_swan", zone: 2, category: "common", canDuel: true,
        role: "Acto III · Cisne",
        tags: ["DANZA", "VELOZ"],
        dmgHearts: 2,
        baseHpKind: "z2_a3",
        levels: ["Acto III"],
        notes: {
            n1: "Danza en pares ejecutando un vals mudo frente a las butacas vacías.",
            n5: "El peligro es su coreografía doble: prioriza derribar a uno primero.",
            n10: "Elegante hasta cuando sus alas de papel se queman."
        }
    },
    {
        kind: "theater_chandelier", zone: 2, category: "common", canDuel: true,
        role: "Acto III · Candelabro",
        tags: ["ELITE", "BARRIDO"],
        dmgHearts: 2,
        baseHpKind: "z2_a3",
        levels: ["Acto III"],
        notes: {
            n1: "Luminaria descolgada de gran aguante que dispara coronas de fuego frío.",
            n5: "Su resistencia al hackeo es de las más altas del Teatro.",
            n10: "Sus velas aún arden como si alguien fuera a sentarse en fila 1."
        }
    },

    // ── ZONA 3 · LA REALIDAD (CHASIS PREVIOS) ──
    {
        kind: "pilot_assault", zone: 3, category: "common", canDuel: true,
        role: "Ráfaga · Asalto",
        tags: ["SERIE ÚNICA", "RÁFAGA"],
        dmgHearts: 1,
        baseHpKind: "z3",
        levels: ["3-1", "3-2", "3-3"],
        notes: {
            n1: "Chasis anterior muy parecido al tuyo. Dispara ráfagas frontales constantes.",
            n5: "Cada unidad lleva un número de serie propio visible en el escáner.",
            n10: "Si lo miras demasiado, resulta incómodo lo familiar que se ve."
        }
    },
    {
        kind: "pilot_bastion", zone: 3, category: "common", canDuel: true,
        role: "Escudo frontal · Flanqueo",
        tags: ["ESCUDO FRONTAL", "TANQUE"],
        dmgHearts: 2,
        baseHpKind: "z3",
        levels: ["3-1", "3-2", "3-3"],
        notes: {
            n1: "Bloquea casi todo impacto que reciba por el frente con su placa.",
            n5: "Dash diagonal o disparos traseros lo abren de inmediato.",
            n10: "Entrenado para aguantar… nunca para retroceder."
        }
    },
    {
        kind: "pilot_sniper", zone: 3, category: "common", canDuel: true,
        role: "Láser · Railgun",
        tags: ["LÁSER", "LARGA DISTANCIA"],
        dmgHearts: 2,
        baseHpKind: "z3",
        levels: ["3-2", "3-3"],
        notes: {
            n1: "Fija un haz guía muy fino antes de soltar un tiro Railgun veloz.",
            n5: "Usa paneles LED dañados como cobertura o cruza el láser con dash.",
            n10: "No dispara si no está seguro. Rara vez falla a quietos."
        }
    },
    {
        kind: "pilot_mortar", zone: 3, category: "common", canDuel: true,
        role: "Artillería · Mortero",
        tags: ["ÁREA", "ARTILLERÍA"],
        dmgHearts: 2,
        baseHpKind: "z3",
        levels: ["3-2", "3-3"],
        notes: {
            n1: "Marca zonas circulares en el suelo que detonan segundos después.",
            n5: "Te obliga a salir del anillo central de los pilares en defensa.",
            n10: "Escucha el silbido antes de que caiga la carga."
        }
    },
    {
        kind: "pilot_blade", zone: 3, category: "common", canDuel: true,
        role: "Dash · Corte retardado",
        tags: ["VELOZ", "CORTE RETARDADO"],
        dmgHearts: 2,
        baseHpKind: "z3",
        levels: ["3-3"],
        notes: {
            n1: "Realiza un dash veloz dejando una línea de corte que estalla después.",
            n5: "Nunca camines de vuelta por el carril por donde acaba de pasar.",
            n10: "Su técnica es demasiado parecida a Contrato Virtuoso."
        }
    },
    {
        kind: "pilot_pod", zone: 3, category: "common", canDuel: true,
        role: "Soporte · Escudo/Cura",
        tags: ["SOPORTE", "CURACIÓN"],
        dmgHearts: 1,
        baseHpKind: "z3",
        levels: ["3-3"],
        notes: {
            n1: "Se enlaza a otros pilotos heridos mediante un cable para repararlos.",
            n5: "Priorízalo siempre al aparecer: baja vida base y alto impacto si sobrevive.",
            n10: "Incluso aquí hay unidades intentando cuidar de las demás."
        }
    }
];

export const BESTIARY_BOSS_ENTRIES = [
    {
        kind: "chess_miniboss", zone: 1, category: "boss", canDuel: true,
        role: "Minijefe · Torre Real",
        tags: ["MINIJEFE", "ZONA 1"],
        dmgHearts: 2,
        fixedHp: [380, 560],
        levels: ["1-1", "1-5"],
        notes: {
            n1: "Custodia la sala de escaleras en Zona 1 con ráfagas en 8 direcciones.",
            n5: "Al derrotarlo la primera vez desbloqueas el Módulo Railgun.",
            n10: "Un muro real hecho para medir si mereces bajar más."
        }
    },
    {
        kind: "chess_knight_boss", zone: 1, category: "boss", canDuel: true,
        role: "Minijefe · Caballo Real",
        tags: ["MINIJEFE", "SALTO"],
        dmgHearts: 2,
        fixedHp: [390, 580],
        levels: ["1-2", "1-5"],
        notes: {
            n1: "Saltos altos con onda expansiva y salva radial de 8 proyectiles.",
            n5: "Aprovecha el instante en que cae para clavar tus ataques cargados.",
            n10: "Ni las columnas lo detienen."
        }
    },
    {
        kind: "chess_bishop_boss", zone: 1, category: "boss", canDuel: true,
        role: "Minijefe · Alfil Coronado",
        tags: ["MINIJEFE", "ROTACIÓN"],
        dmgHearts: 2,
        fixedHp: [370, 540],
        levels: ["1-2", "1-5"],
        notes: {
            n1: "Alterna estrellas de 8 puntas giradas 45° mientras orbita alrededor.",
            n5: "Mantén distancia media para ver el hueco exacto entre disparos.",
            n10: "Solo avanza en diagonal… hasta que se corona."
        }
    },
    {
        kind: "chess_boss", zone: 1, category: "boss", canDuel: false,
        role: "Jefe Final · Zona 1",
        tags: ["JEFE", "2 FASES"],
        dmgHearts: 2,
        fixedHp: [1480, 1480],
        levels: ["Jefe 1"],
        notes: {
            n1: "El Peón que atravesó todo el tablero hasta coronarse.",
            n5: "Alterna piezas del ajedrez en su primera fase y domina el centro en la segunda.",
            n10: "Al caer, se abre el descenso a El Gran Teatro."
        }
    },
    {
        kind: "theater_princess", zone: 2, category: "boss", canDuel: false,
        role: "Jefa · El Gran Teatro",
        tags: ["JEFE", "3 PIEZAS · 2 FASES"],
        dmgHearts: 2,
        fixedHp: [5200, 6800],
        levels: ["Acto III"],
        notes: {
            n1: "Muñeca de porcelana suspendida por hilos con dos brazos independientes.",
            n5: "Destruir ambos brazos reduce el escudo del núcleo. En Fase 2 los reconstruye.",
            n10: "No quería pelear: solo quería que alguien se quedara hasta el cierre."
        }
    },
    {
        kind: "deux_boss", zone: 3, category: "boss", canDuel: false,
        role: "Jefe · El Último Antes de Ti",
        tags: ["JEFE", "DUELO · 2 FASES"],
        dmgHearts: 2,
        fixedHp: [13500, 26000],
        levels: ["Fase 1", "Fase 2"],
        notes: {
            n1: "Piloto rival que domina tus mismas armas, parry y pods de apoyo.",
            n5: "Los pods que invoca pueden destruirse; supera los choques de poder para romper su guardia.",
            n10: "Defiende a alguien más incluso sabiendo el precio."
        }
    },
    {
        kind: "aphyl", zone: 3, category: "boss", canDuel: false,
        role: "Entidad Final",
        tags: ["CLASIFICADO", "FINAL"],
        dmgHearts: 2,
        fixedHp: [3760, 4960],
        levels: ["Final"],
        notes: {
            n1: "Registro bloqueado fuera de la telemetría estándar.",
            n5: "Datos corruptos a las 04:17.",
            n10: "No abras la última página si aún no estás listo."
        }
    }
];

export const ALL_BESTIARY_ENTRIES = [...BESTIARY_COMMON_ENTRIES, ...BESTIARY_BOSS_ENTRIES];
const ALL_BESTIARY_BY_KIND = new Map(ALL_BESTIARY_ENTRIES.map((e) => [e.kind, e]));

export function computeBestiaryStats(kind, levelIndex = 0) {
    const meta = getBestiaryEntryMeta(kind);
    const cfg = ENEMY_REGISTRY[kind] || { name: kind, radius: 18, hpMult: 1 };
    const hpMult = cfg.hpMult || 1;
    let hpMin = 100;
    let hpMax = 100;
    let hpAtLevel = 100;
    let dmgMin = 10;
    let dmgMax = 10;
    let dmgAtLevel = 10;

    if (meta?.fixedHp) {
        hpMin = meta.fixedHp[0];
        hpMax = meta.fixedHp[1];
        const idx = Math.max(0, Math.min(1, levelIndex));
        hpAtLevel = meta.fixedHp.length > 1 && idx > 0 ? meta.fixedHp[1] : meta.fixedHp[0];
        const dScale = getZoneDamageMult(meta.zone, meta.zone === 3 ? (idx + 2) : 4);
        dmgMin = Math.round(meta.dmgHearts * HP_PER_HEART * getZoneDamageMult(meta.zone, 1) * 0.55);
        dmgMax = Math.round(meta.dmgHearts * HP_PER_HEART * dScale * 0.65);
        dmgAtLevel = dmgMax;
    } else if (meta?.baseHpKind === "z1") {
        hpMin = Math.round(Z1_BASE_HP * hpMult * getRoomHpScale(1, 1));
        hpMax = Math.round(Z1_BASE_HP * hpMult * getRoomHpScale(1, 5));
        const rIdx = Math.max(1, Math.min(5, levelIndex + 1));
        hpAtLevel = Math.round(Z1_BASE_HP * hpMult * getRoomHpScale(1, rIdx));
        dmgMin = Math.round(meta.dmgHearts * HP_PER_HEART * getZoneDamageMult(1, 1) * 0.5);
        dmgMax = Math.round(meta.dmgHearts * HP_PER_HEART * getZoneDamageMult(1, 5) * 0.5);
        dmgAtLevel = Math.round(meta.dmgHearts * HP_PER_HEART * getZoneDamageMult(1, rIdx) * 0.5);
    } else if (meta?.baseHpKind?.startsWith("z2_")) {
        const act = meta.baseHpKind === "z2_a1" ? 1 : (meta.baseHpKind === "z2_a2" ? 2 : 3);
        hpMin = Math.round(getTheaterEnemyBaseHp(act, 0) * hpMult);
        hpMax = Math.round(getTheaterEnemyBaseHp(act, 2) * hpMult);
        hpAtLevel = Math.round((hpMin + hpMax) * 0.5);
        const zMult = getZoneDamageMult(2, act);
        dmgMin = Math.round(meta.dmgHearts * HP_PER_HEART * zMult * 0.5);
        dmgMax = Math.round(meta.dmgHearts * HP_PER_HEART * zMult * 0.58);
        dmgAtLevel = dmgMin;
    } else if (meta?.baseHpKind === "z3") {
        const rooms = meta.levels.map((lbl) => (lbl === "3-1" ? 1 : (lbl === "3-2" ? 2 : 3)));
        const firstR = rooms[0] || 1;
        const lastR = rooms[rooms.length - 1] || 3;
        const selR = rooms[Math.max(0, Math.min(rooms.length - 1, levelIndex))] || lastR;
        hpMin = Math.round(Z3_BASE_HPS[firstR] * hpMult);
        hpMax = Math.round(Z3_BASE_HPS[lastR] * hpMult);
        hpAtLevel = Math.round(Z3_BASE_HPS[selR] * hpMult);
        dmgMin = Math.round(meta.dmgHearts * HP_PER_HEART * getZoneDamageMult(3, firstR) * 0.5);
        dmgMax = Math.round(meta.dmgHearts * HP_PER_HEART * getZoneDamageMult(3, lastR) * 0.5);
        dmgAtLevel = Math.round(meta.dmgHearts * HP_PER_HEART * getZoneDamageMult(3, selR) * 0.5);
    }

    const hackResistance = Math.max(40, Math.round(10 + 9.5 * Math.sqrt(Math.max(1, hpAtLevel))));
    return {
        name: cfg.name,
        radius: cfg.radius || 18,
        hpMin, hpMax, hpAtLevel,
        dmgMin, dmgMax, dmgAtLevel,
        hackResistance,
        hackLabel: meta?.category === "boss"
            ? "RESISTENTE (INVOCA ALIADO)"
            : `${hackResistance} PTS (ESCALA √HP)`
    };
}
