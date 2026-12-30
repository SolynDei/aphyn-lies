// APHYN LIES — Patch Notes Registry (player-friendly mirror of PATCHNOTES.md)
// Minor versions use "Versión X.Y"; only major releases carry a non-descriptive title (e.g. "Arsenal Lunar", "El Refugio").
// REGLA PERMANENTE (numeración): TODAS las versiones (pasadas y futuras) llevan prefijo "0." (ej. 0.5.0, 0.6.0).
// REGLA PERMANENTE (meme): la versión más reciente SIEMPRE cierra con dos entradas al final:
//   1) { tag: "FIX", text: "Se solucionaron varios bugs." }
//   2) { tag: "NUEVO", text: "Se añadieron nuevos bugs para tener algo que solucionar en la próxima versión." }

export const PATCH_NOTES = [
    {
        version: "v0.6.1",
        date: "DIC 2026",
        title: "Versión 0.6.1",
        tagline: "Rework de controles 4×1B / 4×2B, Paso desacoplado con Constelación de Paso, Haloshot en Saphyros (26 voces + VFX pixel-art + SFX estilo Midas Prime), señales 2B claras y Sobrepeso archivada.",
        banner: "assets/img/patchnotes_banner.jpg",
        isLatest: true,
        changes: [
            { tag: "NUEVO", text: "Rifle Saphyros M2 «Haloshot» (sin CD, 10 Oro/moneda, máx. 5 monedas giratorias, duración 2.0 s): con monedas activas, M1 lanza el tiro inicial remoto de Saphyniel desde un punto aleatorio fuera de pantalla (sin daño previo); solo el disparo saliendo de la última moneda aplica crítico garantizado creciente ×(1 + 0.45n)." },
            { tag: "NUEVO", text: "VFX pixel-art mejorados de Saphyros (monedas Relicario 3D con aro de tiempo, cadena en 3 etapas con cono V único, arcos ópticos en Punta Crítica y remates de latón en Recarga Activa), 4 SFX metálicos inspirados en Midas Prime y 26 voces nuevas de Haloshot (275→301)." },
            { tag: "NUEVO", text: "Reparto real 4×1B (Pulso, Lanza, Contrato Virtuoso, Pod 9J) vs. 4×2B (Escopeta M2 Culatazo, Bufanda Real M1 Barrido/Liberación + M2 Parry, Saphyros M2 Haloshot, Interceptor M2 Viraje 02-B); dash movido a Paso global (Espacio / Shift / botón móvil PASO) con Constelación de Paso siempre activa y doble toque opcional en cruceta." },
            { tag: "MEJORA", text: "Señales claras 1B/2B: insignia SELLADA 2B en el HUD, EN RESERVA (2B) en pedestales de la Armería, botón táctil B sincronizado (CULATAZO / PARRY / HALOSHOT / VIRAJE), Códice actualizado, tutorial del prólogo alineado, Sobrepeso archivada y adaptadores raros 1B/2B corregidos." },
            { tag: "MEJORA", text: "Escalado de mejoras en M2 completado: Culatazo, Barrido de Seda y Saphyros (spm_optics/spm_flint) ahora aplican critChance y bonificaciones de módulos/proyectiles." },
            { tag: "FIX", text: "Eliminado import duplicado de damageEnemy en main.js que impedía iniciar el juego y conectadas las monedas/cadenas de Haloshot al renderizador." },
            { tag: "FIX", text: "Se solucionaron varios bugs." },
            { tag: "NUEVO", text: "Se añadieron nuevos bugs para tener algo que solucionar en la próxima versión." }
        ]
    },
    {
        version: "v0.6.0",
        date: "DIC 2026",
        title: "Versión 0.6.0 — \"Bendita Bendita Bendita Armeria!\"",
        tagline: "Rework integral de builds N0→N5D: 8 familias (32 bendiciones), 28 Dúos, 87 sprites 16×16, Interceptor MK. 02-B, Paso desacoplado, Escotilla A/B con Silueta, 16 obsequios comunes, +162 voces y balance final de jefes.",
        banner: "assets/img/patchnotes_banner.jpg",
        changes: [
            { tag: "NUEVO", text: "Rework completo de Builds (N0→N5D): 8 familias × 4 roles (32 bendiciones), 28 Dúos reales, 8 Chips apilables con motor procCoeff anti-bucles y Tarjetas Relicario ilustradas con sprite 48×48." },
            { tag: "NUEVO", text: "Nueva arma Interceptor MK. 02-B (+ reliquia única Módulo Interceptor MK. 02-B en M3R Zona 3 tras Llave Alada): minigun rotativa con A.PHEM (rompe escudos, silencia disparos, borra balas y detona daño EM) y M2 Viraje 02-B dual (180° en corto / camuflaje + emboscada en largo), pedestal propio y 4 SFX." },
            { tag: "NUEVO", text: "Paso desacoplado (Shift / Espacio / botón móvil D), 8 armas con 3 Aspectos + 6 Módulos combinables (3.ª ranura con adaptadores 1B↔2B) y 7 constelaciones lunares de 10 nodos." },
            { tag: "NUEVO", text: "La Escotilla A/B (8 filas duales con cambio de lado gratuito y reembolso gratis a Fichas), Equipo de Campo separado con Silueta (pulso cada 4 s sin borrar penumbra), 8 conversiones raras 1B↔2B y reliquia rara Sobrepeso." },
            { tag: "NUEVO", text: "Saphyros renovado (estela V única, Punta Crítica 1:1 y pixel-art Relicario), +140 voces nuevas de Saphyros (135→275) y +22 voces faltantes de Saphyniel en Zona 2 y epílogos." },
            { tag: "NUEVO", text: "Obsequios de 3 niveles (16 comunes con buff único + 23 sprites 16×16, coste doble Oro + Flores en únicos/recuerdo), extras del Bestiario (3 placas de trofeo + rondas ×2/×3) y Rich Text seguro en tarjetas, Códice y pausa." },
            { tag: "MEJORA", text: "Balance 5D: curva de jefes Rey+Reina 6,000 → La Princesa 9,200 → Deux 32,000 (SAN-TIER 67 en 11,500), Élites de Pilar ×3.4, Aphyn temporal 18,000/26,000, ajuste de DPS base de Interceptor y prefijo 0. en todas las versiones." },
            { tag: "FIX", text: "Modales móviles convertidos de vw/vh a %, coreografía de Vals de Nieve pulida, alineación de textos/valores en bendiciones y limpieza de código muerto BOONS_CATALOG." }
        ]
    },
    {
        version: "v0.5.0",
        date: "DIC 2026",
        title: "Versión 0.5.0 — \"Saphy, reworkea todo\"",
        tagline: "Gran rework visual y de sistemas: atlas pixel-art 16×16, Cofres Relicario y de Bendición, Invernadero Lunar con Árbol de Flores, Bufanda Real, Emotes de 4 categorías con Vals de Nieve, HUD renovado, texto enriquecido y confort táctil.",
        banner: "assets/img/patchnotes_banner.jpg",
        changes: [
            { tag: "NUEVO", text: "Rework completo del sistema de Emotes [B]: rueda radial pixel-art de 4 categorías (Expresiones, Bailes, Gestos y Favoritos persistentes), 34 emotes con iconos SVG 16×16 y FX propios, y el baile especial Vals de Nieve (Refugio al 100%) con holograma chibi de Saphyniel sincronizado a un vals original de 16 bits." },
            { tag: "NUEVO", text: "Nueva arma Bufanda Real (referencia a Royal Guard) en el último pedestal de la Armería 7×2 (8 Flores, Zona 2): doble cola física animada, Parry con reinicio instantáneo en Parry Perfecto, reflejo de proyectiles, Liberación Real / Juicio Real, 2 ramas y 5 SFX propios." },
            { tag: "NUEVO", text: "Atlas pixel-art único 16×16 (34 sprites) compartido entre mundo, HUD, Escotilla y VN: 4 contenedores de Flores, 3 Semillas, Oro, Pétalo Lunar, Ficha M3R, Corazones, Obsequio, 16 mejoras coloridas, iconos del Invernadero y nuevos botones pixel-art de Emotes y Pausa/Menú." },
            { tag: "NUEVO", text: "Cofres Relicario rediseñados (Normal, Especial, Élite y Cofre de Bendición de Saphyniel con aureola animada y acorde Gmaj9), apertura con rayos de luz, drops parabólicos con rebote y SFX escalados por rareza." },
            { tag: "NUEVO", text: "Rework completo y visual del Invernadero Lunar: cúpula con la Tierra, rayos lunares, canales de riego, regadera animada, diferencias y bendiciones reales para Luna/Aurora/Eclipse y Árbol de Flores de 5 etapas con Rocío de la Fuente." },
            { tag: "NUEVO", text: "Texto enriquecido seguro por tokens en VN, carteles, escáner, paneles y toasts; HUD renovado con pulso y deltas +/-, notificaciones fuera del minimapa, Flores y recursos secundarios visibles en todo el Refugio y Semillas solo en el Invernadero." },
            { tag: "NUEVO", text: "Desbloqueo Debug táctil con 7 toques rápidos sobre la versión, sliders de Escala (80–125%) y Opacidad (40–100%) para botones táctiles y vibración háptica en Ajustes." },
            { tag: "NUEVO", text: "Rework completo del minimapa (HUD y Pausa): 10 iconos pixel-art 16×16 compartidos con texto enriquecido, auto-encuadre 1:1 sin deformación, niebla de guerra estricta sin spoilers (solo salas y alas visitadas), leyenda dinámica SVG y fix del título NIVEL X/5." },
            { tag: "MEJORA", text: "Refactor modular de prioridad ALTA y MEDIA: css/ en 4 hojas, hub/interactions/, js/data/sprites/, js/engine/audio/sfx/ y js/ui/hud/ con compatibilidad total." },
            { tag: "FIX", text: "Crash inmediato del APK en Android: eliminado el proveedor inválido android.content.FileProvider de AndroidManifest.xml (cerraba la app antes de iniciar MainActivity) y versión nativa alineada a 0.5.0." },
            { tag: "FIX", text: "Bordes negros en teléfonos: soporte display cutout SHORT_EDGES en Android 9+, visualViewport/orientationchange/100dvh y relleno ambiental Relicario visible de borde a borde en modo EXPANDIDO." },
            { tag: "FIX", text: "Corrección de re-exportación faltante de buildEmoteIconSvg en emotes.js que impedía iniciar el juego tras el rework de emotes." },
        ]
    },
    {
        version: "v0.4.8",
        date: "DIC 2026",
        title: "Versión 0.4.8 — Lente de Zafiro",
        tagline: "Nueva arma insignia Rifle Saphyros (con Llave Alada única, 135 voces, VFX balísticos en V, cráteres y SFX dedicados) y Gran Armería 7×2 con Museo del Bestiario integrado.",
        banner: "assets/img/patchnotes_banner.jpg",
        changes: [
            { tag: "NUEVO", text: "Arma insignia Rifle de Francotirador Saphyros: trazado vectorial remoto (atraviesa muros y escudos), Recarga Activa dorada con Sobrecarga Óptica, sinergia con TODAS las mejoras de Flores (cargador 1/2/3 en Duplicador Balístico, crítico, alcance, daño wallbang y grosor), bala supersónica en V con cráteres y casquillos, y 9 SFX dedicados." },
            { tag: "NUEVO", text: "Reliquia única Llave Alada (1 de 1 en la tienda de M3R en Zona 3, excluida de pools aleatorios) con escena doblada de 6 líneas para desbloquear Saphyros, más director prioritario de 135 voces (incluyendo 22 referencias legendarias con triggers exactos y pestaña SAPHYROS en Debug)." },
            { tag: "NUEVO", text: "Gran Armería 7×2 y Museo del Bestiario integrado dentro del Refugio (compuerta sellada por 5 Flores, combate real con retícula y cursor táctico en museo y prólogo Almacén 00-B)." },
            { tag: "FIX", text: "Corrección de cámara y transformaciones de la Armería al desbloquear nuevos pedestales." }
        ]
    },
    {
        version: "v0.4.7",
        date: "DIC 2026",
        title: "Versión 0.4.7",
        tagline: "Consola de Saphyniel integrada al motor Visual Novel, Registros del Piloto con Vínculo y Divergencia, 24 reacciones vocales estilo Zelda y pulido del Refugio.",
        banner: "assets/img/patchnotes_banner.jpg",
        changes: [
            { tag: "NUEVO", text: "Fusión de la Consola de Saphyniel con el motor Visual Novel (paleta crema-dorada, menú separado para avisos nuevos y charlas cotidianas, botón Saltar en recuerdos repetidos) y Sala de Descanso con Registros del Piloto, Vínculo e Índice de Divergencia." },
            { tag: "NUEVO", text: "Banco separado de 24 reacciones vocales no verbales estilo Zelda con filtro de radio, respuestas únicas dobladas, escena del Monolito al derrotar a La Princesa, diálogo de entrada a la Armería y barra de cafetería de M3R." },
            { tag: "FIX", text: "Puertas de Invernadero, Armería y Museo desbloqueables desde VN mostrando Flores disponibles, coherencia de sala cuando Saphyniel no acompaña a M3R en pasillos, ajustes de divergencia/easter egg de flores y limpieza de retratos (saphy_blush.png)." }
        ]
    },
    {
        version: "v0.4.6",
        date: "DIC 2026",
        title: "Versión 0.4.6",
        tagline: "APK de Android y EXE de Windows 100% offline con todos los archivos integrados, corrección de arranque en Android y auto-recarga de caché sin Ctrl+F5.",
        banner: "assets/img/patchnotes_banner.jpg",
        changes: [
            { tag: "FIX", text: "Empaquetado offline completo del juego (419 archivos, ~103 MB) dentro del APK de Android y el EXE portable de Windows usando orígenes seguros fijos (appassets.androidplatform.net y aphyn://app/) con guardados persistentes." },
            { tag: "FIX", text: "Corrección del crash inmediato en Android 11+ (enableImmersiveFullscreen después de setContentView), retiro de REQUEST_INSTALL_PACKAGES para reducir falsos positivos de antivirus y validación de tamaño en GitHub Actions." },
            { tag: "NUEVO", text: "Auto-recarga de caché sin Ctrl+F5 (version.json + cache-updater.js): detecta nuevas versiones al abrir o volver al juego en web y teléfonos, limpia caché y recarga solo en pantallas seguras." }
        ]
    },
    {
        version: "v0.4.5",
        date: "DIC 2026",
        title: "Versión 0.4.5",
        tagline: "Controles táctiles pixel-art con botones A/B/C/AUTO y cruceta de 8 direcciones, Auto-Apuntar [Q], minimapa global arriba a la derecha y escalas sin bordes negros.",
        banner: "assets/img/patchnotes_banner.jpg",
        changes: [
            { tag: "NUEVO", text: "Cruceta pixel-art de 8 direcciones y botones semitransparentes A (palanquita ataque), B (palanquita habilidad/dash), C (interactuar contextual) y AUTO anclados al borde físico con safe-area-inset." },
            { tag: "NUEVO", text: "Modo Auto-Apuntar activable con Q en PC o botón AUTO en teléfono: fija únicamente enemigos visibles dentro de la luz y cede al instante al apuntar manualmente." },
            { tag: "MEJORA", text: "Minimapa reubicado globalmente a la esquina superior derecha (bajo Pausa/Emotes) y capa ambiental sin bordes negros (EXPANDIDO, CLÁSICO 16:9 y MARCO RELICARIO) sin ventaja de visión." }
        ]
    },
    {
        version: "v0.4.4",
        date: "DIC 2026",
        title: "Versión 0.4.4 — Ecos de la Fuente",
        tagline: "Renovación completa de voces en español LATAM, rework de la Consola de Saphyniel con Recuerdos CG y ajedrez, Pétalos Lunares y mejoras de audio/ecos.",
        banner: "assets/img/patchnotes_banner.jpg",
        changes: [
            { tag: "NUEVO", text: "Recast completo de voces (171 clips sincronizados): Saphyniel recibe una voz más clara y serena, Aphyn hereda la voz anterior de Saphyniel con eco de cúpula lunar y Deux adopta una voz veterana limpia con solo eco." },
            { tag: "NUEVO", text: "Rework de la Consola de Saphyniel en 5 pestañas: CONVERSAR (temas persistentes [NUEVO]/[LEÍDO] y líneas contextuales), DAR OBSEQUIO, RECUERDOS, JUGAR ALGO y ME SIENTO PERDIDO (brújula dinámica)." },
            { tag: "NUEVO", text: "Pétalos Lunares: cada cosecha del Invernadero otorga +1 Pétalo Lunar aparte para regalar a Saphyniel sin gastar Flores de mejora, con escudo inicial simbólico y desbloqueo ágil del secreto de las flores." },
            { tag: "NUEVO", text: "Galería RECUERDOS con 5 escenas CG a pantalla completa (incluyendo Atuendo en el Gancho); las reliquias repetidas se convierten en +2 Fichas M3R." },
            { tag: "NUEVO", text: "Minijuego de ajedrez de Zona 1 (4 mates en 1) en JUGAR ALGO con pistas, comentarios de Saphyniel y recompensa en primera victoria." },
            { tag: "MEJORA", text: "Bloqueo anti-skip en voces de historia/Saphyniel, arreglo de precarga y respaldo HTML en playEchoVoice (attempt1_echo y ecos), y base BeatClock/audio filtrado en Deux (14.58 s, solo Fases 1 y 2)." },
            { tag: "MEJORA", text: "Retiro del soborno de 3 Flores, del botón «Olvídalo…» y de los tutoriales repetitivos dentro de ambient.js." }
        ]
    },
    {
        version: "v0.4.3",
        date: "DIC 2026",
        title: "Versión 0.4.3 — El Ángel y la Chatarra",
        tagline: "Rework completo de la tienda de UNIDAD-M3R estilo diorama con Gachapon, dificultad y ranuras de guardado, historia doblada de Saphyniel y M3R (171 voces) y nueva caja de Visual Novel NieR × Relicario.",
        banner: "assets/img/patchnotes_banner.jpg",
        changes: [
            { tag: "NUEVO", text: "Tienda UNIDAD-M3R rediseñada como diorama acogedor de madera con foquitos navideños, foco colgante, artículos más grandes sobre repisa y mostrador, etiqueta -30% OFERTA plegada, máquina Gachapon animada con Fichas M3R, atuendos (incluyendo Don M3R Taquero y 04:17) y barra en el Refugio." },
            { tag: "NUEVO", text: "Interacciones compartidas y dobladas entre Saphyniel y UNIDAD-M3R: cruces únicos en Zona 1, Camerino, Nodos A y C (sin spoilers directos), bienvenida en el Refugio, reacción al traje 04:17, 8 susurros cortos al comprar regalos, cierre post-Deux y easter egg al romper los focos de la tienda en Zona 1." },
            { tag: "NUEVO", text: "Rework completo de la caja de Visual Novel NieR × Relicario: temas por personaje (Saphyniel siempre en azul y dorado, SAN-TIER 67 con retícula, M3R, Deux, Aphyn), elecciones numeradas 1–4 en lista o rejilla 2×2, barra de progreso de audio y opción «Caja de textos original» en Ajustes." },
            { tag: "NUEVO", text: "Selector de dificultad (Fácil, Normal y Difícil con iconos pixel art animados) y 4 ranuras de guardado independientes con volúmenes separados de Música, Efectos (SFX) y Voces." },
            { tag: "NUEVO", text: "Historia principal completamente doblada con 171 clips de voz (Saphyniel, Deux, Aphyn y 37 líneas de UNIDAD-M3R a 1.19× con filtro robótico y bzzz inicial), sala de descanso lore_rest en Zona 1 con corazón de curación y 6 notas, y Consola Debug 2.0 con reproductor de audios." },
            { tag: "MEJORA", text: "Aim assist clásico y retícula/HUD de vida e impulso idénticos al juego en el prólogo cinemático, corazón de curación unificado en los nodos de descanso de Zona 3 y obsequios movidos fuera de los cofres." },
            { tag: "FIX", text: "Retiro del retrato en pánico de Saphyniel, limpieza de retratos antiguos, indicador SOLO AUDIO encima de la silueta, portraits no PNG contenidos dentro del marco, sprites sin saltos y degradado inferior de opacidad." }
        ]
    },
    {
        version: "v0.4.2",
        date: "DIC 2026",
        title: "Versión 0.4.2 — El Eco",
        tagline: "Rework cinematográfico del despertar en Almacén 00-B, Sector 1-1 y Refugio Lunar con voces serenas, despertar en 2 intentos y nueva portada.",
        banner: "assets/img/patchnotes_banner.jpg",
        changes: [
            { tag: "NUEVO", text: "Despertar cinematográfico en Almacén 00-B: plano continuo con diafragma óptico, eco etéreo en tiempo real («…Otra vez… despierta.»), vapor, linterna y las 7 inspecciones opcionales." },
            { tag: "NUEVO", text: "Sector 1-1 renovado: calma falsa en silencio, baño carmesí del Protocolo de Invasión, paredes a golpes rítmicos y rescate suave en cámara lenta («No te asustes… ya te tengo.»)." },
            { tag: "NUEVO", text: "Refugio Lunar progresivo: 4 cámaras despertando en sentido horario, compuerta oeste sellada hasta el despertar de Saphyniel, chispa y eco tras la 1ª muerte y apertura completa tras el 2º intento (o al vencer al jefe de Zona 1)." },
            { tag: "MEJORA", text: "Nueva franja superior de misión (se oculta automáticamente en combate), guías LED en el suelo del Refugio y Cuna M-01 con 2 notas de piano y traba con chispas." },
            { tag: "MEJORA", text: "Nuevas voces serenas en español LATAM generadas con Fish Audio y documentación completa en FISH_AUDIO_GUIDE.md." },
            { tag: "MEJORA", text: "Nueva portada de notas de parche, unificación de Aphyn en textos visibles y nuevos botones de prueba en Debug [T]." }
        ]
    },
    {
        version: "v0.4.17",
        date: "DIC 2026",
        title: "Versión 0.4.17 — Antes de Todo",
        tagline: "Nuevo prólogo cinematográfico «Escuadrón 04:17» con doblaje continuo en español LATAM, Almacén 00-B renovado y rework visual de las Zonas 1 y 2.",
        banner: "assets/img/patchnotes_banner.jpg",
        changes: [
            { tag: "NUEVO", text: "Prólogo cinematográfico «Escuadrón 04:17» sincronizado con música real, 3 tutoriales interactivos, escape a 4x hipervelocidad, secuencia PEM orbital y título APHYN LIES monocromático." },
            { tag: "NUEVO", text: "Doblaje continuo en español LATAM con filtro de radio lunar y caja de texto persistente estilo visual novel (primera tanda a velocidad natural 1.0x)." },
            { tag: "NUEVO", text: "Almacén 00-B rediseñado: despertar desde cápsula U-02, cápsulas anteriores abiertas y selladas, transición suave desde el título y obtención de Pulso + Dash inicial." },
            { tag: "MEJORA", text: "Dash pasa a ser la habilidad principal desde el inicio; la Railgun se conserva como desbloqueo tras el minijefe." },
            { tag: "MEJORA", text: "Rework visual completo de la Zona 1 (incluyendo sala de servidores con minijuego vertical) y Zona 2 (títeres, escenarios del teatro y rediseño de la Princesa)." },
            { tag: "FIX", text: "Arquitectura modularizada en archivos más manejables, correcciones de continuidad narrativa y mejoras de audio y radio." }
        ]
    },
    {
        version: "v0.3.9.5",
        date: "DIC 2026",
        title: "Versión 0.3.9.5 — Galería del Refugio",
        tagline: "Portales simétricos en el Refugio, epílogos explorables entre zonas, selector de vida para SAN-TIER 67 y mejoras visuales.",
        banner: "assets/img/patchnotes_banner.jpg",
        changes: [
            { tag: "MEJORA", text: "Refugio renovado con pared norte plana y 3 puertas simétricas y animadas; las puertas de viaje rápido se abren al vencer al jefe de la zona anterior." },
            { tag: "NUEVO", text: "Epílogos entre zonas: tras vencer a cada jefe puedes caminar por la sala, hablar con Saphyniel y decidir cuándo avanzar." },
            { tag: "NUEVO", text: "Nuevo camerino de descanso antes del cierre de la Zona 2; el epílogo de esa zona también sucede en el camerino." },
            { tag: "NUEVO", text: "SAN-TIER 67 ahora tiene más vida y permite elegir entre Inmortal, Poca, Mediana y Mucha vida desde su diálogo." },
            { tag: "MEJORA", text: "Nuevos diseños para los 6 pedestales de habilidades en la Armería, barra visible de Hemorragia y ajuste de la Lanza." },
            { tag: "FIX", text: "Iluminación más limpia sin blanquear el escenario, puertas entre zonas arregladas (caminar, clic o tecla E) y limpieza de restos antiguos." }
        ]
    },
    {
        version: "v0.3.9.2",
        date: "DIC 2026",
        title: "Versión 0.3.9.2 — Edición Nativa",
        tagline: "Lanzamiento de las versiones .exe (Windows) y .apk (Android) con auto-actualización, Discord Rich Presence y modo Betatester.",
        banner: "assets/img/patchnotes_banner.jpg",
        changes: [
            { tag: "NUEVO", text: "Edición nativa .exe para Windows con icono de Aphyn, auto-actualización desde GitHub Releases y Rich Presence en Discord." },
            { tag: "NUEVO", text: "Edición nativa .apk para Android en horizontal a pantalla completa con auto-actualización." },
            { tag: "NUEVO", text: "Modo Betatester en Ajustes para cargar archivos locales de prueba cuando estén autorizados." },
            { tag: "MEJORA", text: "En las versiones de PC y móvil ya no aparece el aviso de pantalla completa del navegador." }
        ]
    },
    {
        version: "v0.3.9.1",
        date: "DIC 2026",
        title: "Versión 0.3.9.1",
        tagline: "Taller de práctica rediseñado, hologramas mucho más fluidos y textos siempre nítidos.",
        banner: "assets/img/patchnotes_banner.jpg",
        changes: [
            { tag: "MEJORA", text: "Rediseño mecánico de SAN-TIER 67 y modo ratón con bigotes respetando su paleta original." },
            { tag: "MEJORA", text: "El nombre, el medidor de DPS y las frases de SAN-TIER 67 ahora son nítidos fuera del filtro pixel/CRT." },
            { tag: "FIX", text: "Eliminado el lag al proyectar jefes y enemigos en el Archivo Holográfico mediante caché de sprites." },
            { tag: "MEJORA", text: "Escenario del Bestiario renovado como sala de entrenamiento y museo con nuevos detalles y guiños." }
        ]
    },
    {
        version: "v0.3.9",
        date: "DIC 2026",
        title: "Versión 0.3.9 — Archivo Holográfico",
        tagline: "Rework visual del Bestiario y llegada de SAN-TIER 67.",
        banner: "assets/img/patchnotes_banner.jpg",
        changes: [
            { tag: "NUEVO", text: "Terminal y proyector holográfico central con rangos reales de vida, daño, resistencia al hackeo y notas desbloqueables." },
            { tag: "NUEVO", text: "SAN-TIER 67: maniquí interactivo en la sala de entrenamiento con resorte físico, medidor de DPS y diálogos propios." },
            { tag: "NUEVO", text: "Ala de Clasificados para consultar los 7 minijefes y jefes registrados." },
            { tag: "FIX", text: "Los enemigos ahora solo se marcan como vistos cuando realmente entran en pantalla o en tu rango de luz/radar." }
        ]
    },
    {
        version: "v0.3.8",
        date: "DIC 2026",
        title: "Versión 0.3.8",
        tagline: "Armería renovada y sala del Bestiario integrada.",
        banner: "assets/img/patchnotes_banner.jpg",
        changes: [
            { tag: "MEJORA", text: "Nuevos sprites detallados para las 5 armas en los pedestales de la Armería." },
            { tag: "NUEVO", text: "Puerta del Bestiario ubicada dentro de la Armería con regreso directo frente a ella." },
            { tag: "NUEVO", text: "Registro persistente en 3 estados: no avistado (negro), visto (gris con estática) y derrotado (color y duelo 1 vs 1)." }
        ]
    },
    {
        version: "v0.3.7",
        date: "DIC 2026",
        title: "Versión 0.3.7",
        tagline: "Rework de la Lanza del Augurio, iluminación real con resplandor y ajustes del Pod 9J.",
        banner: "assets/img/patchnotes_banner.jpg",
        changes: [
            { tag: "NUEVO", text: "Rework completo de la Lanza del Augurio: 1 tridente más grande de carga libre que detona sobre cada enemigo afectado y acumula Hemorragia." },
            { tag: "MEJORA", text: "Iluminación real con resplandor en linterna, lámparas, cofres, bengalas y reflectores del Teatro." },
            { tag: "MEJORA", text: "Pod 9J rediseñado a juego con tu nave: dispara en secuencia más rápida al subir proyectiles y su hackeo escala con la vida del enemigo." },
            { tag: "FIX", text: "Eliminado el parpadeo blanco excesivo de los rayos en cadena y corregido el impacto contra los pods de apoyo en Zona 3." }
        ]
    },
    {
        version: "v0.3.6",
        date: "DIC 2026",
        title: "Versión 0.3.6 — Ecos y Sinergias",
        tagline: "Audio de combate más potente, nuevo fondo de registro de cambios y ajustes finos en Zona 2 y 3.",
        banner: "assets/img/patchnotes_banner.jpg",
        changes: [
            { tag: "MEJORA", text: "Efectos de sonido de enemigos más presentes y golpes más pesados en el duelo final de la Zona 3." },
            { tag: "MEJORA", text: "Nuevo fondo panorámico en el registro de versiones y ajustes en la presentación de la Zona 3." },
            { tag: "FIX", text: "Mayor consistencia en la protección durante las escenas cinemáticas de la Zona 2." }
        ]
    },
    {
        version: "v0.3.5",
        date: "DIC 2026",
        title: "Versión 0.3.5",
        tagline: "Ritmo más ágil en Zona 3 y combates más intensos en Zona 2.",
        banner: "assets/img/patchnotes_banner.jpg",
        changes: [
            { tag: "MEJORA", text: "Zona 3 con transición de monitores mucho más oscura, pilares 24% más rápidos y +1% de carga por cada enemigo derrotado." },
            { tag: "MEJORA", text: "Zona 2 con muchos más enemigos en cada acto y oleada." }
        ]
    },
    {
        version: "v0.3.4",
        date: "DIC 2026",
        title: "Versión 0.3.4",
        tagline: "Logros locales y evolución musical completa.",
        banner: "assets/img/patchnotes_banner.jpg",
        changes: [
            { tag: "NUEVO", text: "Sistema de 14 logros locales con aviso emergente y pestaña LOGROS dentro del Códice." },
            { tag: "MEJORA", text: "Música extendida y más variada en las 17 pistas del juego." }
        ]
    },
    {
        version: "v0.3.3",
        date: "DIC 2026",
        title: "Versión 0.3.3",
        tagline: "Botánica ampliada en el Invernadero y los Pasillos.",
        banner: "assets/img/patchnotes_banner.jpg",
        changes: [
            { tag: "NUEVO", text: "Nuevas semillas (Luna, Aurora, Eclipse) con selector manual en el Invernadero." },
            { tag: "NUEVO", text: "Distintos tamaños de botín de flores y semillas extra en los Pasillos." }
        ]
    },
    {
        version: "v0.3.2",
        date: "DIC 2026",
        title: "Versión 0.3.2",
        tagline: "Retos opcionales post-victoria y minijuego renovado.",
        banner: "assets/img/patchnotes_banner.jpg",
        changes: [
            { tag: "NUEVO", text: "Altar de Pactos de Descenso opcional tras completar la partida." },
            { tag: "MEJORA", text: "Minijuego de brecha de vuelo renovado con puertas destructibles, orbes y progresión por zonas." }
        ]
    },
    {
        version: "v0.3.1",
        date: "DIC 2026",
        title: "Versión 0.3.1",
        tagline: "Rarezas, sinergias, evoluciones de armas y Códice en Pausa.",
        banner: "assets/img/patchnotes_banner.jpg",
        changes: [
            { tag: "NUEVO", text: "Mejoras con rarezas, sinergias entre estilos, evoluciones exclusivas por arma y mejoras especiales para habilidades activas." },
            { tag: "NUEVO", text: "Códice integrado en el menú de Pausa y desbloqueo progresivo de armas por zona." }
        ]
    },
    {
        version: "v0.3.0",
        date: "DIC 2026",
        title: "Versión 0.3.0 — De Vuelta a la Realidad",
        tagline: "Zona 3 abierta, nuevos enemigos y música, sistema de emotes y mejoras de calidad de vida.",
        banner: "assets/img/patchnotes_banner.jpg",
        changes: [
            { tag: "NUEVO", text: "Zona 3 con tres grandes escenarios abiertos, pilares de defensa, actividades opcionales y zonas de descanso propias." },
            { tag: "NUEVO", text: "Nuevos enemigos con diseños propios y número de serie único, además del jefe final de la zona." },
            { tag: "NUEVO", text: "Sistema de emotes (tecla B en PC o botón en móvil) con emociones, bailes y gestos." },
            { tag: "NUEVO", text: "Música orquestal propia para la Zona 3 y nuevos efectos de sonido para enemigos." },
            { tag: "MEJORA", text: "Nueva mejora de velocidad fuera de combate y precios más justos en el árbol de mejoras permanentes." },
            { tag: "MEJORA", text: "Intermedios más detallados, retratos actualizados en los diálogos y guardado local más estable." }
        ]
    },
    {
        version: "v0.2.8",
        date: "DIC 2026",
        title: "Versión 0.2.8",
        tagline: "Evolución musical de Zona 2 y balance de mejoras.",
        banner: "assets/img/patchnotes_banner.jpg",
        changes: [
            { tag: "MEJORA", text: "Música evolutiva en Zona 2 y nuevos efectos de sonido para choques de poder y rupturas de guardia." },
            { tag: "MEJORA", text: "Balance moderado en mejoras permanentes de combate." }
        ]
    },
    {
        version: "v0.2.6",
        date: "DIC 2026",
        title: "Versión 0.2.6",
        tagline: "Atmósfera nocturna en Zona 2 y limpieza técnica.",
        banner: "assets/img/patchnotes_banner.jpg",
        changes: [
            { tag: "MEJORA", text: "Penumbra real en los actos previos de la Zona 2 (manteniendo iluminado el combate final)." },
            { tag: "FIX", text: "Ajustes de estabilidad y limpieza interna en el Refugio y el Prólogo." }
        ]
    },
    {
        version: "v0.2.3",
        date: "DIC 2026",
        title: "Versión 0.2.3",
        tagline: "Barras de jefe unificadas y presentaciones más claras.",
        banner: "assets/img/patchnotes_banner.jpg",
        changes: [
            { tag: "MEJORA", text: "Barras de vida unificadas para jefes y minijefes con estela de daño, marcas de fase y estados." },
            { tag: "MEJORA", text: "Presentaciones de jefe más claras y uniformes entre zonas." }
        ]
    },
    {
        version: "v0.2.1",
        date: "DIC 2026",
        title: "Versión 0.2.1",
        tagline: "Ajustes visuales, mayor claridad en combate y correcciones en la Zona 2.",
        banner: "assets/img/coshot.jpeg",
        changes: [
            { tag: "NUEVO", text: "Ajustes visuales y nuevas escenas en la Zona 2." },
            { tag: "MEJORA", text: "El combate final de la Zona 2 ahora es más variado, claro y mejor equilibrado." },
            { tag: "MEJORA", text: "Mayor visibilidad en los proyectiles durante las peleas." },
            { tag: "FIX", text: "Corregidos errores de comportamiento y elementos que seguían en pantalla tras algunos ataques." }
        ]
    },
    {
        version: "v0.2.0",
        date: "DIC 2026",
        title: "Versión 0.2.0 — El Gran Teatro",
        tagline: "Nueva Zona 2 con escenarios, enemigos y descanso propios, además de mejoras de interfaz y audio.",
        banner: "assets/img/coshot.jpeg",
        changes: [
            { tag: "NUEVO", text: "Zona 2 disponible desde el Refugio o avanzando en tu partida, con escenarios, enemigos y un descanso propios." },
            { tag: "NUEVO", text: "Transiciones animadas y acompañamiento narrativo durante la zona." },
            { tag: "MEJORA", text: "Interfaz más limpia, escena de derrota renovada y mejoras en música y sonido." },
            { tag: "FIX", text: "Eliminado el destello del Refugio en la pantalla de carga inicial y ajustes de estabilidad." }
        ]
    },
    {
        version: "v0.1.5",
        date: "DIC 2026",
        title: "Versión 0.1.5 — Corona del Tablero",
        tagline: "5 niveles por zona con nuevas salas especiales, Jefe del Tablero renovado en 2 fases y el Espadón Tratado Virtuoso.",
        banner: "assets/img/coshot.jpeg",
        changes: [
            { tag: "NUEVO", text: "Sistema ampliado de 5 niveles por zona con más habitaciones y salas especiales: la tienda acogedora de UNIDAD-M3R, el rincón de Saphyniel, el invernadero subterráneo abandonado, arenas de desafío con monolito y salas de descanso y servidores." },
            { tag: "NUEVO", text: "Jefe de la Zona 1 completamente rediseñado: escena de coronación sobre el tablero, presentación cinemática, ataques por casillas según tu posición, 2 fases intensas e invocación de piezas en la fase final." },
            { tag: "NUEVO", text: "Nueva habilidad desbloqueable en la Armería: Espadón Tratado Virtuoso. Mantén pulsada la habilidad para hacerlo crecer, desatar un tajo colosal que paraliza enemigos y detonar daño masivo instantes después." },
            { tag: "MEJORA", text: "Diseños y proyectiles renovados para Pulso Estándar, Escopeta de Fragmentos y Lanza." },
            { tag: "MEJORA", text: "Al despejar una habitación, las trampas del suelo se apagan y los barriles explosivos desaparecen automáticamente." },
            { tag: "CORRECCIÓN", text: "Corregida la detección de pantalla completa al iniciar el juego y mejoras generales de estabilidad en el combate contra el jefe." }
        ]
    },
    {
        version: "v0.1.2.2",
        date: "DIC 2026",
        title: "Versión 0.1.2.2",
        tagline: "Juego más fluido en teléfonos y mejoras visuales en el menú y notas de parche.",
        banner: "assets/img/coshot.jpeg",
        changes: [
            { tag: "MEJORA", text: "Optimización especial para teléfonos para que el juego corra mucho más suave en móvil sin cambiar nada en PC." },
            { tag: "MEJORA", text: "Controles táctiles mejorados: velocidad máxima constante al moverte, zona muerta en el joystick de disparo, 1 toque para interactuar y doble toque para lanzar tu habilidad." },
            { tag: "MEJORA", text: "Menú principal más limpio y mejor encuadre visual en el registro de versiones." }
        ]
    },
    {
        version: "v0.1.2",
        date: "DIC 2026",
        title: "Versión 0.1.2",
        tagline: "Pantalla de carga inicial y bienvenida interactiva antes de entrar al menú.",
        banner: "assets/img/coshot.jpeg",
        changes: [
            { tag: "NUEVO", text: "Pantalla de carga al abrir el juego para que los fondos y retratos aparezcan al instante." },
            { tag: "NUEVO", text: "Saludo inicial de «???» con aviso de versión Beta, opción de pantalla completa (que puedes ocultar si prefieres) y ayuda si tu navegador necesita activar la aceleración de gráficos." }
        ]
    },
    {
        version: "v0.1.1",
        date: "DIC 2026",
        title: "Versión 0.1.1 — Arsenal Lunar",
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
        version: "v0.1.0.1",
        date: "DIC 2026",
        title: "Versión 0.1.0.1",
        tagline: "Pausa automática al cambiar de pestaña y detalles en el Refugio.",
        banner: "assets/img/wallpaper.jpeg",
        changes: [
            { tag: "MEJORA", text: "El juego se pausa y silencia automáticamente cuando cambias de pestaña o ventana." },
            { tag: "MEJORA", text: "Nueva compuerta en la Zona de Descanso que Saphyniel abre durante la restauración del Refugio." }
        ]
    },
    {
        version: "v0.1.0",
        date: "DIC 2026",
        title: "Versión 0.1.0 — El Refugio",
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
