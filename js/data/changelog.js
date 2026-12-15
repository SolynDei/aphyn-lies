// APHYN LIES — Patch Notes Registry (exact mirror of PATCHNOTES.md)
// Add new releases at the TOP of PATCH_NOTES; the Main Menu announcement widget automatically picks index 0!

export const PATCH_NOTES = [
    {
        version: "v1.2",
        date: "DIC 2026",
        title: "PANTALLA DE CARGA, BIENVENIDA BETA & DETECTOR HW",
        tagline: "Precarga fluida con barra de progreso, bienvenida en Visual Novel de «???», aviso Beta y detector de aceleración por hardware.",
        banner: "assets/img/coshot.jpeg",
        isLatest: true,
        changes: [
            { tag: "NUEVO", text: "Pantalla de carga al arrancar con barra de progreso y precarga real (Image.decode) de todos los wallpapers, los 15 portraits y sprites chibi sin parpadeos." },
            { tag: "NUEVO", text: "Bienvenida inicial en interfaz Visual Novel presentada por «???» con aviso único de estado Beta (y contacto al Discord personal para sugerencias y bugs)." },
            { tag: "NUEVO", text: "Recomendación de Pantalla Completa integrada como elección VN con opción de «No volver a mostrar»." },
            { tag: "NUEVO", text: "Detector automático de Aceleración por Hardware desactivada (render por software) que recomienda activarla solo cuando realmente está apagada." }
        ]
    },
    {
        version: "v1.1",
        date: "DIC 2026",
        title: "ARSENAL 9J, MATRIZ PASIVA & PAUSA TÁCTICA",
        tagline: "Contrato Virtuoso, Pod 9J de hackeo, 15 pasivas con reembolso gratis, salas ×3 y Pausa Táctica.",
        banner: "assets/img/coshot.jpeg",
        changes: [
            { tag: "NUEVO", text: "Menú de Pausa táctico (ESC / Espacio / botón PAUSA) con stats, arma, habilidad, contador de kills, tiempo, divisas, mapa ampliado y extracción por teletransporte al Refugio fuera de combate." },
            { tag: "NUEVO", text: "2 nuevas armas en la Armería: Contrato Virtuoso (katana de corte en cono que rompe proyectiles enemigos) y Pod 9J (Pod negro/rojo orbital con cometas perseguidores que hackean enemigos en aliados explosivos)." },
            { tag: "NUEVO", text: "Matriz de 15 Mejoras Pasivas con Fichas de Reembolso gratis (1:1), Precisión Óptica, Guiado leve, Óptica de Linterna, Radar de Pulso y Omnivisión Táctica (Linterna 4/4 + Radar 4/4)." },
            { tag: "NUEVO", text: "Botón de Ajustes restaurado en el Menú Principal, scrollbar personalizada NieR y anuncio scrolleable de Notas de Parche." },
            { tag: "MEJORA", text: "Zona 1 semiabierta (3 Niveles de 7 a 9 habitaciones ~3× más grandes y canales largos), compuertas herméticas sin huecos laterales y trampas de pinchos alineadas a casillas 64×64." },
            { tag: "MEJORA", text: "Sistema de vida y daño ×20 (1 ♥ = 20 HP) con reducción real de Blindaje Reactivo, escalado de daño enemigo por Zona/Nivel y rework de la Lanza con carga junto al cursor y autodisparo al 100%." },
            { tag: "FIX", text: "Descripciones largas del escáner con salto de línea automático y limpieza de portraits deadpan → neutral." }
        ]
    },
    {
        version: "v1.0.1",
        date: "DIC 2026",
        title: "PAUSA AUTOMÁTICA POR FOCO",
        tagline: "Silencio y pausa instantánea al cambiar de pestaña + compuerta magnética de Descanso.",
        banner: "assets/img/wallpaper.jpeg",
        changes: [
            { tag: "MEJORA", text: "Al cambiar de pestaña o perder el foco de la ventana, el juego silencia automáticamente el audio y pausa la partida." },
            { tag: "MEJORA", text: "Compuerta magnética en la Zona de Descanso del Refugio abierta remotamente por Saphyniel con paneo cinemático de cámara." }
        ]
    },
    {
        version: "v1.0",
        date: "DIC 2026",
        title: "REFUGIO UNIFICADO & PRÓLOGO SILENCIOSO",
        tagline: "Base Lunar continua de 5 alas en pixel-art, prólogo jugable y misión de restauración.",
        banner: "assets/img/wallpaper.jpeg",
        changes: [
            { tag: "NUEVO", text: "Refugio Lunar unificado (Salón Central, Monitoreo, Zona de Descanso, Invernadero con vista a la Tierra y Armería estilo Hades II) con 7 curiosidades descriptivas y reconstrucción al revivir." },
            { tag: "NUEVO", text: "Prólogo jugable silencioso en la Bóveda de Chasis + misión de restauración (Cable, 3 Partes LED y Micrófono) con despertar en modo Solo Audio." },
            { tag: "MEJORA", text: "Motor Narrativo de 3 Canales (Historia Lineal, Reacciones y Mensajes/Afinidad) y Menú Principal limpio." }
        ]
    },
    {
        version: "v0.9",
        date: "DIC 2026",
        title: "BANDA SONORA ORQUESTAL & MODO DEBUG",
        tagline: "Música adaptativa de 3 capas sincronizadas, muerte cinemática y consola Konami.",
        banner: "assets/img/wallpaper_no_cadena.jpeg",
        changes: [
            { tag: "NUEVO", text: "Motor musical orquestal adaptativo multi-capa (reacciona en tiempo real a diálogos, tienda, mirador y poca vida frenética)." },
            { tag: "NUEVO", text: "Cinemática de derrota con cámara lenta y haz de extracción vertical + tarjetas negras de sector." },
            { tag: "NUEVO", text: "Modo Debug secreto activable por Código Konami y menú rápido con [T]." }
        ]
    },
    {
        version: "v0.8",
        date: "DIC 2026",
        title: "BETA JUGABLE, TABLERO 2D & MÓVIL",
        tagline: "Overhaul 2D del Tablero de Ajedrez, controles Twin-Pad móviles y Visual Novel.",
        banner: "assets/img/wallpaper_no_cadena.jpeg",
        changes: [
            { tag: "NUEVO", text: "Overhaul 2D del Piso 1 (El Tablero) con bestiario de ajedrez, barriles explosivos en cadena y mapa vóxel destructible." },
            { tag: "NUEVO", text: "Controles táctiles nativos Twin-Pad para teléfonos con modo horizontal 16:9 obligatorio y aviso de Pantalla Completa." },
            { tag: "NUEVO", text: "Visual Novel estilo Persona 5 × Radio/Escáner con máquina de escribir, voces reactivas e Historial de Diálogos." }
        ]
    }
];

export const LATEST_PATCH = PATCH_NOTES[0];
