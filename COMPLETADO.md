# APHYN LIES — Registro de Trabajo Completado

> Todo lo marcado como `[x]` que antes estaba en `PENDIENTES.md`, más los hitos completados desde `v4.17` hasta los cambios locales actuales (recast de voces y arreglos de audio).
> Última release publicada en GitHub: **`v4.3` (`c96ea9f` — «El Ángel y la Chatarra»)**.

---

## Prólogo, Voz, Audio & Recast (`v4.17` – local)
- [x] **Prólogo cinemático «Escuadrón 04:17» (`v4.17`)**: módulo aislado `js/gameplay/squad-prologue/`, música sincronizada (`02:55.6`), HUD de vida/dash idéntico al juego, aim assist de ratón, búnker/Tierra mejorados, transición cinematográfica al título `APHYN LIES` con glitch de paleta del juego y guardado de checkpoint.
- [x] **Prólogo Parte 2 «El Eco» (`v4.2`)**: rework completo de Almacén `00-B` (obturador óptico, vapor, linterna y 7 inspecciones opcionales), Cuna `M-01`, Sector `1-1` (calma falsa, Protocolo de Invasión carmesí `#b80d2d`/`#ff2644`, paredes rítmicas y rescate en cámara lenta `0.25×`), Refugio vacío con 4 cámaras girando y despertar en 2 intentos (`restoration.js`).
- [x] **Doblaje completo con Fish Audio (171 MP3s verificados, `0` huérfanos, `0` desfaces)**:
  - `Saphyniel` (recast local): **100 clips** con **`Furina · Papasoaa`** (`squad/` 4, `prologue/` 5, `story/` 91).
  - `Aphyn` (recast local): **17 clips** con **`Kindred Lamb`** (ex-Saphyniel, con eco de cúpula lunar; `momo ayase` archivada; guiño canónico en el tráiler local).
  - `Deux` (`MK-02`, recast local): **17 clips** con **`Choso · Yulieth Lua`** en **voz limpia + solo eco** (sin pitch shift, sin tremolo, sin estática ni distorsión).
  - `UNIDAD-M3R`: **37 clips** (`Verity spanish` a `1.19×` con filtro robótico y `bzzz` inicial).
- [x] **Bloqueo anti-skip en voces de historia y Saphyniel (en local)**: `vn-and-panels.js` protege automáticamente cualquier línea con `voiceSrc` de `SAPHYNIEL`, `ENLACE CENTRAL`, `APHYN`, `DEUX` o `???` (con `AUDIO EN CURSO` visible y `vnVoiceSafetyTimer` como válvula de seguridad).
- [x] **Banco de reacciones vocales cortas estilo Zelda (`Saphyniel`, en local)**: 24 clips no verbales (`0.52–1.21 s`, `238.8 KB` total, `0` palabras reales) en `assets/audio/voice/reactions/` con `Furina` procesados con la misma cadena **`saphy_radio`** (EQ + compresor + eco angelical + `loudnorm`) que las voces completas, agrupados en 6 familias (`neutral`, `happy`, `surprised`, `sad`, `serious`, `blush`), módulo DOM-free `js/data/vocal-reactions.js`, reproducción separada `playVocalReaction` (`0.60×` ligado a **Voces**, blips al `25%`, cooldown `1.8 s`, anti-repetición, silencio en `CONSOLA`/`OBSERVACIÓN`/`SISTEMA`) y pestaña separada **`REACCIONES VOCALES (24)`** dentro del Test de Audios en Debug.
- [x] **Corrección de disparo/reproducción de ecos y voces (en local)**: `playEchoVoice` en `prologue-fx.js` ahora desbloquea/reanuda `AudioContext`, reutiliza `_voiceCache`, añade respaldo HTML `<audio>` antes del pulso de cristal y sube la presencia seca (`0.72 → 0.88`); `media-playback.js` reanuda contextos suspendidos; `refugio.js` precarga `attempt1_echo` / `monitoring_wakeup_calm` / `rest_wakeup_intro_a,b` y solo marca `attempt1EchoSeen` cuando el audio realmente arranca.
- [x] **Base de audio filtrado y `BeatClock` para `Deux` (en local)**: `special-music.js`, `beat-clock.js`, `DEUX_INTRO_MUSIC_CUE_SEC = 14.58` sincronizado al respiro de Choso (usando solo `boss-music-fase1.mp3` y `boss-music-fase2.mp3`; `fase3` fuera de Deux) y 5 SFX musicales nuevos.
- [x] **Tráiler cinematográfico local (`trailer/aphyn_lies_trailer.mp4`, fuera de git)**: `85.47 s`, `1280×720`, `30 fps`, sin spoilers, SFX y tarjeta final.
- [x] **Motor Musical Orquestal Adaptativo Multi-Capa (`audio.js` + `music-scores.js`)**: 17 partituras de 128 tiempos (A/B/C/D), reverb, ducking en VN, mezcla vertical en tiempo real, SFX ×2, `boom.mp3` y opción de alternar con `BGM Único (MP3)`.
- [x] **Volumen independiente en Ajustes + guía `FISH_AUDIO_GUIDE.md` + selectores locales (`switch_prologue_voice.mjs`, `switch_deux_voice.mjs`)**: respaldos completos fuera de git (`pre_recast_v44\`, `saphy_original_prologue\`, `deux_choso\`).

---

## Interfaz, Menús, Tienda M3R & Sistemas (`v4.3` y anteriores)
- [x] **Rework de la tienda diorama `UNIDAD-M3R` (`v4.3`)**: mostrador estilo *Ocarina of Time* (estanterías, madera, foquitos cálidos, letrero, iconos ampliados, etiqueta `-30% OFERTA`, gachapón con Fichas M3R, easter egg de romper todos los focos en Zona 1 y líneas exclusivas por zona).
- [x] **Interacciones compartidas `Saphyniel ↔ UNIDAD-M3R` (`saphy-m3r.js`, `v4.3`)**: 8 susurros cortos doblados al comprar regalos con Saphyniel presente, reacciones únicas (incl. Nodo C y atuendo `04:17`) y obsequios retirados de cofres estándar.
- [x] **Rework Visual Novel «NieR × Relicario» (`v4.3`)**: caja de diálogo y elecciones animadas, opción `Caja de textos original` en Ajustes, `SOLO AUDIO` sobre silueta sombreada, tonos azul/amarillo consistentes para Saphyniel, retratos no-PNG contenidos con degradado inferior, retiro de `saphy_shocked.png` y soporte para `SAN-TIER 67`.
- [x] **Selector de dificultad y ranuras de guardado (`v4.3`)**: Fácil / Normal / Difícil con iconos SVG pixel-art animados y múltiples slots de partida.
- [x] **Consola Debug 2.0 (`js/core/debug.js`)**: rediseño con iconos SVG, secciones organizadas, reproductor/catálogo de Test de Audios (`voice-test-catalog.js`, 171 entradas sincronizadas), presets de historia, God Mode, Recarga Instantánea, Iluminar Salas, One-Hit Kill, Hitboxes, teletransporte y escenas VN/finales.
- [x] **Menú de Pausa Táctico, Ajustes, Scrollbar NieR & Notas del Parche (`pause-and-changelog.js`, `changelog.js`, `PATCHNOTES.md`)**: Pausa de 3 columnas con extracción al Refugio, botón `AJUSTES` siempre accesible (`z-index: 122`) y modal de cambios sincronizado.
- [x] **Flujo cinemático de entrada, Menú Principal y Emotes (`B` / móvil)**: aviso de Pantalla Completa, logo de Lampyris Games, pantalla de título con easter egg de 7 clics sobre `APHYN LIES`, menú principal con easter egg de Saphyniel y selector de emotes.
- [x] **Controles PC y Móvil iniciales (Twin-Pad + Horizontal obligatorio)**: apuntado libre con ratón, disparo continuo + habilidad simultánea, cursor triangular con aim-assist y guardia de orientación horizontal en móvil.

---

## Arquitectura, Motor Base & Apps Nativas (`v1.0` – `v3.9.5`)
- [x] **Proyecto independiente y publicado (`v1.0`–`v4.3`)**: repo `SolynDei/aphyn-lies` con GitHub Pages activo, integración en `saphyniel-codex` y `Saphyniel Studio v3.0`.
- [x] **Motor 2D Canvas 16:9 (`1280×720`) + Game Feel & Juice**: camera punch, shake, hit-stop, slow-mo, squash-and-stretch, knockback, input buffering y filtro CRT/pixel opcional con fuentes nítidas.
- [x] **Arquitectura modular (`core/`, `data/`, `dialogue/`, `gameplay/`, `engine/render-layers/`, `ui/`)**: EventBus, registros data-driven (`catalog.js`, `enemies-config.js`), módulos de lógica 100% DOM-free y suite `npm test` (`173/173` pruebas en verde).
- [x] **Iluminación limpia + separación modular de Zona 2 y 3**: eliminado el brillo aditivo blanco en `lighting.js` y divididos `theater-mode.js` (`theater/*.js`) y `reality-mode.js` (`reality/*.js`).
- [x] **Edición Nativa Windows `.exe` y Android `.apk` (`v3.9.2`)**: GitHub Actions (`.github/workflows/build-release.yml`), iconos de Aphyn, auto-actualización desde Releases, aviso de pantalla completa desactivado en nativo, cliente Discord Rich Presence IPC (`desktop/discord-rpc.js`) y modo Betatester.

---

## Refugio Lunar, Zonas 1–3, Jefes, Bestiario & Arsenal
- [x] **Refugio Lunar Unificado & Misión de Restauración (`restoration.js`)**: Salón Central octogonal con galería norte de 3 portales (Z2/Z3 sellados por jefe), Área de Monitoreo, Zona de Descanso, Invernadero Lunar, Armería, 10 cámaras de vigilancia, niebla por sala, reparación en orden libre (3 Partes LED, Micrófono, Cable de Energía → Localizador de Pasillos) y 7 curiosidades en 3ª persona (`curiosities.js`).
- [x] **Rework visual de Zona 1 (El Tablero) y mundo semiabierto (`dungeon-gen.js`, `voxel-map.js`, `chess-entities.js`)**: 3 niveles (`1-1`, `1-2`, `1-3`) alineados a `64×64 px`, mármol/pizarra biselados, muros destructibles y secretos, faros rompibles, barriles explosivos, trampas exactas, Peón/Alfil/Torre/Caballo/3 minijefes reales y las 6 formas del `Peón del Tablero`.
- [x] **Sala de Descanso (`lore_rest`) en Zona 1 (`v4.3`)**: estación de corazón de curación y 6 notas de lore de tripulantes y Saphyniel.
- [x] **Sala de Servidores (`lore_servers`) en Zona 1**: minijuego vertical **Brecha de Vuelo** accesible desde la Terminal de Brecha (otorga una Mejora y marca la terminal como extraída).
- [x] **Zona 2 — «El Gran Teatro» completa (`v2.0`–`v3.6` + rework visual)**: 3 Actos con oleadas ampliadas, oscuridad en Actos I–III, reflectores dinámicos, Robot Narrador, Camerino con Saphyniel/M3R, telón rojo pixel-art, autómatas teatrales y jefa de 3 piezas en 2 fases **La Princesa Muy Muy Muy Malvada** (serafín de caja de música/porcelana).
- [x] **`Zona 2 Beta` (Las Cadenas) eliminada (`v3.9.5`)**: retirados el selector en Debug y los enemigos muertos `drone` / `turret` / `charger`.
- [x] **Zona 3 — «La Realidad» completa (`v3.0`–`v3.7`)**: 3 mapas `9984×6720`, defensa de pilares, 6 pilotos previos, Cajas Negras, Alijos de Calibración, Almacenes ocultos, Monolito de Élite, brújula secundaria, intermedios *Detrás de las Pantallas* y núcleo de descanso con **corazón rosa** (`v4.3`).
- [x] **Jefe `Deux → Deux Dei`**: choques de poder, `boom.mp3`, pods targeteables y **ralentización `04:17`** con lluvia de píxeles cian/violeta.
- [x] **Epílogos post-jefe explorables + final temporal de Aphyn**: arenas en calma tras vencer al Peón (Z1), La Princesa (Z2) y Deux (Z3 — Plaza `04:17` con techo abierto al cielo lunar y la Tierra visible).
- [x] **Bestiario Holográfico & `SAN-TIER 67` (`v3.8`–`v3.9.5`)**: acceso desde la Armería, 27 entradas en 3 estados (`VISTOS` / `DERROTADOS`), caché holográfica (`holo-cache.js`), ficha con rangos reales, `enemiesDefeatedCount` en guardado y `SAN-TIER 67` (`3,200 HP` base + selector Inmortal / Poca / Mediana / Jefe).
- [x] **Arsenal, Progresión, Build Codex, Pactos & Economía Botánica**: Dash (`Impulso Vectorial`) como habilidad inicial desde `00-B`, Railgun desbloqueable con minijefe, 6 pedestales de habilidades en Armería (`railgun`, `shield`, `flare`, `greatsword`, `emp`, `chrono`), sprites detallados de 5 armas, Lanza del Augurio con Hemorragia visible, Pod 9J (`150% HP` hackeo), armas exclusivas por Zona, 4 familias/6 sinergias, Build Codex, 14 logros locales, Pactos de Descenso, semillas (`Luna`/`Aurora`/`Eclipse`) y contenedores (`Simple`/`Ramo`/`Maceta`/`Saco`).
- [x] **Motor Narrativo de 3 Canales, Biblia de Lore & Cinemática de Derrota**: `chapters.js`, `restoration.js`, `deaths.js`, `world-events.js`, `gifts.js`, `affinity-saphy.js`, `ambient.js`, sistema de Inestabilidad, tarjetas de sector, explosión 9S + extracción vertical y guardado seguro con botón `CONTINUAR`.

---

## Controles Móviles, Auto-Apuntar, Consola de Saphyniel & Auto-Cache (en local `v4.4.0`)
- [x] **Cruceta pixel-art de 8 direcciones + botones `A`/`B`/`C`/`AUTO`**: semi-transparentes y anclados con `safe-area-inset-*` fuera de `#game-viewport`; `A` y `B` son palanquitas (disparo y habilidad con arrastre para apuntar, incluso `Dash`), `C` interactuar contextual y `AUTO` dedicado.
- [x] **Modo Auto-Apuntar (`Q` en PC / botón `AUTO` en teléfono)**: solo fija enemigos visibles en luz (`auto-aim.js`), override manual instantáneo al arrastrar `A`/`B` y chip `[Q] AUTO`.
- [x] **Minimapa global arriba a la derecha + escalas sin bordes negros**: reubicado bajo Pausa/Emotes en PC y móvil, `#viewport-bleed` ambiental por zona con selector `EXPANDIDO` | `CLÁSICO 16:9` | `MARCO RELICARIO` sin ventaja de visión.
- [x] **Rework de la Consola de Saphyniel (`saphy-console-ui.js`, `saphy-console.js`, `saphy-cg-art.js`)**: 5 pestañas (`CONVERSAR`, `DAR OBSEQUIO`, `RECUERDOS`, `JUGAR ALGO` con 4 mates de ajedrez de Zona 1, `ME SIENTO PERDIDO` dinámico), `+1 Pétalo Lunar` por cosecha del Invernadero (`msg_flower_secret` desbloqueable con 2 Pétalos + escudo inicial simbólico), temas persistentes `[NUEVO]`/`[LEÍDO]`, 5 CGs a pantalla completa (incl. `Atuendo en el Gancho` SFW), duplicados convertidos en `+2 Fichas M3R`, limpieza de «Olvídalo…», soborno de 3 Flores y tutoriales de `ambient.js`.
- [x] **Auto-recarga de caché sin `Ctrl+F5` (`version.json` + `cache-updater.js`)**: detecta builds nuevos al iniciar/volver a la app (ideal para teléfonos/Android), limpia `caches` y Service Workers, previene bucles de recarga y añade headers anti-caché + `?v=4.4.0` en `index.html`.
