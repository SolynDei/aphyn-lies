// CHANNEL 2 — GAMEPLAY REACTION EVENTS: SPECIFIC DEATHS
// Saphyniel's tone evolves with Affinity:
//   Affinity 0-1: Cold, clinical, strict operadora
//   Affinity 2-3: Dry sarcasm, playful nicknames, cracks in facade
//   Affinity 4+:  Disguised concern & genuine warmth ("las piezas están carísimas")

import { CHANNELS } from "../narrative-engine.js";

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
