// 100% DOM-free Canonical Lore Notes & Recovery Station Texts for Zona 1 — «Habitación de Descanso» (`lore_rest`)
// Grounded in Año 2420 -> 2600, Generación 23, 04:17 AM, MK-02 (#0416), Saphyniel, U-01..U-04 & M3R.
// Zero finale spoilers.

export const REST_ROOM_LORE_ENTRIES = [
    {
        id: "bed_north",
        dx: -182, dy: -102,
        color: "#9ce6f2",
        shortLabel: "LITERA ASIGNADA · #02",
        label: "EXAMINAR LITERA AZUL",
        meta: "OBSERVACIÓN // CUARTOS DE DESCANSO",
        instability: 5,
        lines: [
            {
                speaker: "OBSERVACIÓN",
                portrait: "none",
                text: "Una litera de madera con la manta azul doblada en ángulos exactos. En el cabezal queda una placa raspada que apenas deja leer «U-02»."
            },
            {
                speaker: "OBSERVACIÓN",
                portrait: "none",
                text: "Bajo la almohada no hay pertenencias: solo una llave de casillero sin número y una tarjeta de turno doblada por la mitad."
            }
        ]
    },
    {
        id: "bed_south",
        dx: -182, dy: 92,
        color: "#f5a9c4",
        shortLabel: "LITERA · GUARDIA NOCTURNA",
        label: "EXAMINAR LITERA BURDEOS",
        meta: "OBSERVACIÓN // CUARTOS DE DESCANSO",
        instability: 6,
        lines: [
            {
                speaker: "OBSERVACIÓN",
                portrait: "none",
                text: "La colcha burdeos conserva la forma de alguien que prefería dormir mirando hacia la puerta. Sobre la cabecera hay un pequeño horquilla plateada y un cuaderno cerrado."
            },
            {
                speaker: "OBSERVACIÓN",
                portrait: "none",
                text: "La última nota del cuaderno está escrita con caligrafía firme: «Si vuelvo a despertar antes de las 04:15, revisar el enlace de la antena antes de que todos se levanten»."
            }
        ]
    },
    {
        id: "nightstand",
        dx: -158, dy: -14,
        color: "#e5c158",
        shortLabel: "LÁMPARA Y RELOJ",
        label: "EXAMINAR MESITA",
        meta: "OBSERVACIÓN // CUARTOS DE DESCANSO",
        instability: 5,
        lines: [
            {
                speaker: "OBSERVACIÓN",
                portrait: "none",
                text: "Un reloj analógico de mesa detenido en las 04:16:59, un segundo antes del apagón. Su cristal está intacto, pero el segundero vibra muy leve cuando te acercas."
            },
            {
                speaker: "OBSERVACIÓN",
                portrait: "none",
                text: "Debajo del reloj hay una foto doblada del equipo de la Generación 23. Alguien escribió al reverso: «Prometimos regresar a la Tierra en el relevo de otoño. Año 2420»."
            }
        ]
    },
    {
        id: "bookshelf",
        dx: 0, dy: -134,
        color: "#dcd6c2",
        shortLabel: "ESTANTERÍA COMÚN",
        label: "EXAMINAR LIBROS",
        meta: "OBSERVACIÓN // CUARTOS DE DESCANSO",
        instability: 5,
        lines: [
            {
                speaker: "OBSERVACIÓN",
                portrait: "none",
                text: "Manuales de vuelo, atlas celestes y novelas con los lomos gastados por muchas noches de guardia en el Búnker."
            },
            {
                speaker: "OBSERVACIÓN",
                portrait: "none",
                text: "En una novela de páginas amarillentas hay un pétalo blanco prensado como separador. En el margen se lee una frase breve: «Cuando se acabe el silencio, volveremos a sembrar afuera»."
            }
        ]
    },
    {
        id: "coffee_table",
        dx: 4, dy: 16,
        color: "#e5c158",
        shortLabel: "REGISTRO DE TURNOS",
        label: "EXAMINAR MESA DE CAFÉ",
        meta: "OBSERVACIÓN // CUARTOS DE DESCANSO",
        instability: 6,
        lines: [
            {
                speaker: "OBSERVACIÓN",
                portrait: "none",
                text: "Dos tazas de porcelana con restos secos de café descansan junto a una hoja de patrulla. Cuatro casillas aparecen firmadas: «01 · 02 · 03 · 04 — Limpieza exterior, 04:15 AM»."
            },
            {
                speaker: "OBSERVACIÓN",
                portrait: "none",
                text: "Al pie de la hoja, una sola firma de supervisión autoriza el cierre del turno: «S. — Relevo pendiente»."
            }
        ]
    },
    {
        id: "kitchen",
        dx: 138, dy: -66,
        color: "#98dbab",
        shortLabel: "CAFETERA DEL RELICARIO",
        label: "EXAMINAR BARRA",
        meta: "OBSERVACIÓN // CUARTOS DE DESCANSO",
        instability: 4,
        lines: [
            {
                speaker: "OBSERVACIÓN",
                portrait: "none",
                text: "Una pequeña cafetera metálica todavía limpia sobre la barra. Un papel pegado con cinta dice: «Dejar una taza caliente para el turno que regresa. Atte: UNIDAD-M3R»."
            },
            {
                speaker: "OBSERVACIÓN",
                portrait: "none",
                text: "Junto al filtro hay una nota distinta, más pequeña: «MK-02 volvió a tomar el café sin azúcar»."
            }
        ]
    }
];
