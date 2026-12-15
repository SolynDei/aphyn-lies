// APHYN LIES — Patch Notes Registry (player-friendly mirror of PATCHNOTES.md)
// Minor versions use "Versión X.Y"; only major releases carry a non-descriptive title (e.g. "Arsenal Lunar", "El Refugio").

export const PATCH_NOTES = [
    {
        version: "v1.2.2",
        date: "DIC 2026",
        title: "Versión 1.2.2",
        tagline: "Juego más fluido en teléfonos y mejoras visuales en el menú y notas de parche.",
        banner: "assets/img/coshot.jpeg",
        isLatest: true,
        changes: [
            { tag: "MEJORA", text: "Optimización especial para teléfonos para que el juego corra mucho más suave en móvil sin cambiar nada en PC." },
            { tag: "MEJORA", text: "Controles táctiles mejorados: velocidad máxima constante al moverte, zona muerta en el joystick de disparo, 1 toque para interactuar y doble toque para lanzar tu habilidad." },
            { tag: "MEJORA", text: "Menú principal más limpio y mejor encuadre visual en el registro de versiones." }
        ]
    },
    {
        version: "v1.2",
        date: "DIC 2026",
        title: "Versión 1.2",
        tagline: "Pantalla de carga inicial y bienvenida interactiva antes de entrar al menú.",
        banner: "assets/img/coshot.jpeg",
        changes: [
            { tag: "NUEVO", text: "Pantalla de carga al abrir el juego para que los fondos y retratos aparezcan al instante." },
            { tag: "NUEVO", text: "Saludo inicial de «???» con aviso de versión Beta, opción de pantalla completa (que puedes ocultar si prefieres) y ayuda si tu navegador necesita activar la aceleración de gráficos." }
        ]
    },
    {
        version: "v1.1",
        date: "DIC 2026",
        title: "Versión 1.1 — Arsenal Lunar",
        tagline: "Nuevas armas, menú de mejoras con reembolso gratis, salas más grandes y pausa completa.",
        banner: "assets/img/coshot.jpeg",
        changes: [
            { tag: "NUEVO", text: "Menú de Pausa (ESC, Espacio o botón PAUSA) con tus estadísticas, armas, bajas, tiempo, mapa grande y teletransporte al Refugio fuera de combate." },
            { tag: "NUEVO", text: "2 armas nuevas en la Armería: Contrato Virtuoso (katana que corta frente a ti y rompe ataques enemigos) y Pod 9J (compañero que hackea enemigos para volverlos aliados)." },
            { tag: "NUEVO", text: "Menú de 15 Mejoras Permanentes con Fichas de Reembolso gratis para probar distintas combinaciones, incluyendo precisión, guiado, linterna, radar y Omnivisión Táctica." },
            { tag: "NUEVO", text: "Botón de Ajustes disponible desde el Menú Principal y registro de cambios integrado." },
            { tag: "MEJORA", text: "Habitaciones mucho más amplias para pelear en la Zona 1, caminos más largos y trampas alineadas al tablero." },
            { tag: "MEJORA", text: "Vida ampliada (1 corazón = 20 de vida) para que el blindaje reduzca daño de verdad, y Lanza con carga automática." }
        ]
    },
    {
        version: "v1.0.1",
        date: "DIC 2026",
        title: "Versión 1.0.1",
        tagline: "Pausa automática al cambiar de pestaña y detalles en el Refugio.",
        banner: "assets/img/wallpaper.jpeg",
        changes: [
            { tag: "MEJORA", text: "El juego se pausa y silencia automáticamente cuando cambias de pestaña o ventana." },
            { tag: "MEJORA", text: "Nueva compuerta en la Zona de Descanso que Saphyniel abre durante la restauración del Refugio." }
        ]
    },
    {
        version: "v1.0",
        date: "DIC 2026",
        title: "Versión 1.0 — El Refugio",
        tagline: "Refugio Lunar unificado, prólogo jugable y misión de restauración.",
        banner: "assets/img/wallpaper.jpeg",
        changes: [
            { tag: "NUEVO", text: "Refugio Lunar conectado en una sola base: Salón Central, Monitoreo, Descanso, Invernadero con vista a la Tierra y Armería." },
            { tag: "NUEVO", text: "Prólogo jugable al comenzar y misión para devolver la energía y comunicaciones al Refugio." },
            { tag: "MEJORA", text: "Nuevas conversaciones, reacciones y curiosidades escondidas por toda la base." }
        ]
    },
    {
        version: "v0.9",
        date: "DIC 2026",
        title: "Versión 0.9",
        tagline: "Banda sonora orquestal dinámica y escenas mejoradas.",
        banner: "assets/img/wallpaper_no_cadena.jpeg",
        changes: [
            { tag: "NUEVO", text: "Nueva música orquestal que cambia suavemente según la zona, los diálogos y cuando tienes poca vida." },
            { tag: "NUEVO", text: "Animación especial al caer en combate y pantallas de transición entre zonas." }
        ]
    },
    {
        version: "v0.8",
        date: "DIC 2026",
        title: "Versión 0.8",
        tagline: "Rediseño del Tablero y soporte para jugar en teléfonos.",
        banner: "assets/img/wallpaper_no_cadena.jpeg",
        changes: [
            { tag: "NUEVO", text: "Rediseño completo de la Zona 1 (El Tablero) con piezas de ajedrez, barriles explosivos, muros destructibles y linterna." },
            { tag: "NUEVO", text: "Controles táctiles para jugar en horizontal en teléfonos y cajas de diálogo con historial." }
        ]
    }
];

export const LATEST_PATCH = PATCH_NOTES[0];
