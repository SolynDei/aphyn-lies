// CHANNEL 2 — GAMEPLAY REACTION EVENTS: SPECIFIC DEATHS
// Saphyniel's tone evolves with Affinity:
//   Affinity 0-1: Cold, clinical, strict operadora
//   Affinity 2-3: Dry sarcasm, playful nicknames, cracks in facade
//   Affinity 4+:  Disguised concern & genuine warmth ("las piezas están carísimas")

import { CHANNELS } from "../narrative-engine.js";

// Hades II-style single emergency recall line spoken by Saphyniel while the screen fades to black
export function pickEmergencyRecallLine(save, killerName = "Búnker") {
    if (!save?.metIntro) {
        return {
            speaker: "SISTEMA",
            kicker: "ENLACE DE EMERGENCIA // SIN VOZ",
            line: "Núcleo detectado. Extracción de emergencia hacia el Refugio en curso...",
            expr: "neutral",
            silent: true
        };
    }

    const k = String(killerName || "Búnker").toLowerCase();
    const aff = save?.affinity || 0;
    const idx = Math.max(0, (save?.attempts || 0) + Math.floor(Math.random() * 3));

    if (k.includes("caballo")) {
        if (aff >= 4) return { speaker: "SAPHYNIEL", kicker: "ENLACE DE EMERGENCIA // 142.85", line: "¡No—! Eso hizo temblar toda la señal... agárrate, ya te saco de ahí.", expr: "worried" };
        if (aff >= 2) return { speaker: "SAPHYNIEL", kicker: "ENLACE DE EMERGENCIA // 142.85", line: "¿Un Caballo encima? Qué golpe... espera, estoy abriendo el retorno.", expr: "surprised" };
        return { speaker: "SAPHYNIEL", kicker: "ENLACE DE EMERGENCIA // 142.85", line: "Impacto crítico detectado. Activando teletransporte de emergencia.", expr: "serious" };
    }
    if (k.includes("barril")) {
        if (aff >= 2) return { speaker: "SAPHYNIEL", kicker: "ENLACE DE EMERGENCIA // 142.85", line: "¿Tu propio barril...? Respira. Ya te traigo arriba antes de que se corte el enlace.", expr: "flustered" };
        return { speaker: "SAPHYNIEL", kicker: "ENLACE DE EMERGENCIA // 142.85", line: "Detonación cercana. Iniciando recuperación de chasis.", expr: "neutral" };
    }
    if (k.includes("torre") || k.includes("rey") || k.includes("peón")) {
        if (aff >= 4) return { speaker: "SAPHYNIEL", kicker: "ENLACE DE EMERGENCIA // 142.85", line: "Otra vez no... no te muevas, ya fijé tu núcleo. Vuelve conmigo.", expr: "sad" };
    }

    if (aff >= 4) {
        const lines = [
            "¡Espera—! Ya te tengo en la señal. Aguanta un segundo, te traigo a casa.",
            "Otra vez no... el teletransporte ya está bajando. Quédate conmigo.",
            "Corto la conexión ahí abajo. Te reconstruyo ahora mismo, ¿sí?"
        ];
        return { speaker: "SAPHYNIEL", kicker: "ENLACE DE EMERGENCIA // 142.85", line: lines[idx % lines.length], expr: "worried" };
    }
    if (aff >= 2) {
        const lines = [
            "Señal perdida... uf, qué susto. Quédate quieto, ya te subo.",
            "Hora de volver arriba, piloto. No voy a dejarte tirado ahí abajo.",
            "Enlace inestable... tirando del teletransporte. Nos vemos en un segundo."
        ];
        return { speaker: "SAPHYNIEL", kicker: "ENLACE DE EMERGENCIA // 142.85", line: lines[idx % lines.length], expr: "serious" };
    }

    const coldLines = [
        "Señal caída. Activando teletransporte de emergencia.",
        "Chasis comprometido. Retorno al Refugio iniciado.",
        "Conexión interrumpida. Recuperando núcleo ahora."
    ];
    return { speaker: "SAPHYNIEL", kicker: "ENLACE DE EMERGENCIA // 142.85", line: coldLines[idx % coldLines.length], expr: "neutral" };
}

export function buildDeathReactionLines(save) {
    if (!save?.lastDeath) return null;
    const { floor, room, killer } = save.lastDeath;
    const k = (killer || "Búnker").toLowerCase();
    const aff = save.affinity || 0;
    const sector = `${floor}-${room}`;

    // Tier 0-1: Cold & operational
    if (aff < 2) {
        let line1 = `Conexión perdida en el sector ${sector} (${killer || "Búnker"}). Teletransporte de emergencia completado.`;
        let expr1 = "neutral";
        let line2 = "Las Fichas de Turno quedaron en el sector. Refuerza tu chasis en la escotilla y retoma la purga de niveles.";

        if (k.includes("caballo")) {
            line1 = `Aplastado por un Caballo Saltador en ${sector}. Su marca de aterrizaje era visible antes del impacto.`;
            expr1 = "serious";
            line2 = "Evita la zona roja cuando salte: ese impacto elimina dos corazones de golpe.";
        } else if (k.includes("torre") || k.includes("pesado")) {
            line1 = `Impacto directo de cañón pesado en ${sector}. Tu blindaje actual no resiste eso de frente.`;
            expr1 = "neutral";
            line2 = "Usa las columnas de mármol como cobertura o activa tu habilidad defensiva antes del disparo.";
        } else if (k.includes("barril")) {
            line1 = `¿Detonaste un barril explosivo a quemarropa en ${sector}? Ineficiente.`;
            expr1 = "neutral";
            line2 = "Mantén distancia de seguridad. Los barriles sirven para eliminar enemigos, no tu propio chasis.";
        } else if (k.includes("trampa")) {
            line1 = `Daño fatal por trampas de suelo en ${sector}. Parpadean antes de activarse.`;
            expr1 = "serious";
            line2 = "Presta atención al suelo del tablero antes de desplazarte.";
        }
        return [
            { speaker: "SAPHYNIEL", portrait: expr1, text: line1 },
            { speaker: "SAPHYNIEL", portrait: "neutral", text: line2 }
        ];
    }

    // Tier 2-3: Cracks, dry humor & sarcasm
    if (aff < 4) {
        let line1 = `Intento #${save.attempts} interrumpido en ${sector}... (${killer || "Búnker"}).`;
        let expr1 = "smug";
        let line2 = "Tus Flores y Semillas volvieron a salvo. Pásate por el Invernadero antes de bajar otra vez.";
        let expr2 = "neutral";

        if (k.includes("caballo")) {
            line1 = `¿En serio te aplastó un Caballo Saltador en ${sector}? Ese golpe hizo vibrar hasta mi monitor.`;
            expr1 = "surprised"; expr2 = "smug";
            line2 = "Si sigues recibiendo pisotones así te voy a bautizar «Unidad Alfombra». Esquiva el círculo rojo.";
        } else if (k.includes("peón") || k.includes("asalto")) {
            line1 = `¿Un simple Peón de Asalto en ${sector}? ¡Si te dibuja la línea antes de embestir!`;
            expr1 = "deadpan"; expr2 = "smug";
            line2 = "Atrae a esos Peones hacia las trampas de suelo: corren tan ciegos que se eliminan solos.";
        } else if (k.includes("barril")) {
            line1 = `Volaste por los aires con tu propio barril en ${sector}... voy a guardar esa grabación.`;
            expr1 = "excited"; expr2 = "flustered";
            line2 = "Ehm— digo, qué desperdicio de recursos. Dispara a los barriles desde lejos.";
        } else if (k.includes("alfil")) {
            line1 = `Acorralado por los disparos en X de un Alfil en ${sector}. Qué ángulo tan molesto.`;
            expr1 = "confused"; expr2 = "happy";
            line2 = "Recuerda que tu Railgun abre huecos en las columnas si necesitas espacio.";
        }
        return [
            { speaker: "SAPHYNIEL", portrait: expr1, text: line1 },
            { speaker: "SAPHYNIEL", portrait: expr2, text: line2 }
        ];
    }

    // Tier 4+: Disguised concern & genuine warmth
    return [
        {
            speaker: "SAPHYNIEL",
            portrait: "worried",
            text: `Otra vez no... Cuando se cortó tu señal en el sector ${sector} (${killer || "Búnker"}) pensé que el teletransporte no llegaría a tiempo.`
        },
        {
            speaker: "SAPHYNIEL",
            portrait: "flustered",
            text: "N-no me malinterpretes: es solo que las piezas de repuesto del Relicario están carísimas. Tómate un respiro aquí antes de volver a bajar, ¿sí?"
        }
    ];
}

export const DEATH_REACTION_EVENTS = [
    {
        id: "react_last_death",
        channel: CHANNELS.REACTION,
        once: false,
        meta: ({ save }) => `REFUGIO // RETORNO #${Math.max(1, save.attempts)}`,
        when: ({ save }) => Boolean(save.lastDeath),
        onConsume: ({ save }) => { save.lastDeath = null; },
        lines: ({ save }) => buildDeathReactionLines(save)
    }
];
