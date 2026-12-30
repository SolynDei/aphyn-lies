# APHYN LIES — Notas de Parche (`PATCHNOTES.md`)

> Historial de actualizaciones de **APHYN LIES**.
> **Regla permanente de numeración:** TODAS las versiones publicadas (pasadas y futuras) llevan prefijo **`0.`** (ej. `0.5.0`, `0.6.0`).
> **Regla permanente de notas de parche (meme):** la versión más reciente SIEMPRE cierra con estas dos líneas al final:
> - **CORRECCIÓN** Se solucionaron varios bugs.
> - **NUEVO** Se añadieron nuevos bugs para tener algo que solucionar en la próxima versión.

---

## Versión 0.6.1 *(Actual)*
- **NUEVO** **`Rifle Saphyros` `M2` — «Haloshot»:** sin cooldown, **`10` de Oro** por moneda (máx. **`5` monedas giratorias**, duración **`2.0 s`** con aro de cuenta regresiva); mientras haya monedas activas, `M1` encadena todas tras un tiro inicial remoto de **Saphyniel** desde un punto aleatorio fuera de pantalla (sin daño previo), y solo el disparo saliendo de la última moneda aplica **crítico garantizado creciente (`×(1 + 0.45n)`)**.
- **NUEVO** **VFX, SFX metálicos y `26` voces exclusivas de `Haloshot` (`275 → 301`):** monedas Relicario esculpidas con borde 3D y emblema de zafiro, cadena en 3 etapas con cono `V` supersónico y pops `×1..×5`, mira de Punta Crítica con arcos giratorios, remates de latón en la barra de Recarga Activa, `4` SFX metálicos inspirados en *Midas Prime* y **`26` líneas de voz** de Saphyniel (`haloshot_coin`, `haloshot_hit`, `haloshot_chain`, `haloshot_broke`).
- **NUEVO** **Rework de controles `4 × 1B` vs. `4 × 2B` y `Paso` global:** `dash` pasa a ser **`Paso`** (`ESPACIO` / `SHIFT` / `BOTÓN PASO`, con opción `doubleTapDpadDash` apagada por defecto) conservando la **Constelación de Paso** siempre activa; **`1B`** (`Pulso`, `Lanza`, `Contrato Virtuoso`, `Pod 9J`) dejan `M2` auxiliar libre (`6` habilidades y `6` pedestales), y **`2B`** (`Escopeta` `M2` **Culatazo**, `Bufanda Real` `M1` Barrido/Liberación + `M2` **Parry**, `Saphyros` `M2` **Haloshot**, `Interceptor` `M2` **Viraje 02-B**) usan su `M2` propio.
- **MEJORA** **Señales claras `1B / 2B`, Códice y archivo de `Sobrepeso`:** `#hud-skill-chip` marca **`SELLADA 2B`**, los pedestales de Armería indican **`EN RESERVA (2B)`**, el botón táctil `B` muestra `CULATAZO`/`PARRY`/`HALOSHOT`/`VIRAJE`, el Códice etiqueta `1B`/`2B` + **Constelación de Paso (`SIEMPRE ACTIVA`)**, `Sobrepeso` queda archivada y los adaptadores raros de 3.ª ranura alinean sus etiquetas `1B`/`2B`.
- **MEJORA** **Escalado completo de mejoras en `M2`:** `Culatazo`, `Barrido de Seda` y `getSaphyrosSpec` (`spm_optics`/`spm_flint`) ahora aplican correctamente `critChance` y bonificaciones de módulos/proyectiles; tutorial del prólogo actualizado a `ESPACIO`/`SHIFT`/`BOTÓN PASO`.
- **CORRECCIÓN** Eliminado import duplicado de `damageEnemy` en `js/main.js` que impedía abrir el juego, y conectados `saphyrosCoins`/`haloshotChains` al renderizador para mostrar monedas y cadenas correctamente.
- **CORRECCIÓN** Se solucionaron varios bugs.
- **NUEVO** Se añadieron nuevos bugs para tener algo que solucionar en la próxima versión.

---

## Versión 0.6.0 — "Bendita Bendita Bendita Armeria!"
- **NUEVO** **Rework completo de Builds y Mejoras (`N0 → N5D`):** **`8` familias × `4` roles = `32` bendiciones**, **`28` Dúos reales**, **`8` Chips de Impacto apilables** con motor `procCoeff` anti-bucles y **Tarjetas Relicario ilustradas** con cabecera por origen (*SAPHY*, *LUNA*, *MÓDULO*, *CHIP*) y sprite `48×48`.
- **NUEVO** **Nueva arma `Interceptor MK. 02-B` (+ reliquia única `Módulo Interceptor MK. 02-B`):** vendida `1/1` por `UNIDAD-M3R` en Zona 3 (`440` Oro + `12` Flores tras `Llave Alada`); **minigun rotativa** de bajo `procCoeff` (`0.24`) con pasiva **`A.PHEM`** (al `100%` rompe escudos, silencia disparos, limpia balas y detona daño EM) y **`M2` «Viraje 02-B»** dual (cerca: giro `180°` a la espalda con parálisis en cámara lenta y `+35%` vuln.; lejos: camuflaje `3.2 s` + `1.0 s` de emboscada `+55%` daño), con pedestal propio en Armería, `3` Aspectos, `6` Módulos y `4` SFX nuevos.
- **NUEVO** **`Paso` desacoplado, Aspectos `A/B/C`, `6` Módulos por arma y Constelaciones de `10` nodos:** `Paso` independiente (`Shift` / `Espacio` / botón móvil `D`), **`48` Módulos combinables** (hasta `2`, o `3` con adaptadores raros `1B↔2B`) y **`70` nodos lunares** (`7` constelaciones × `10` nodos).
- **NUEVO** **La Escotilla A/B, `Silueta`, conversiones `1B↔2B` y reliquia `Sobrepeso`:** pestaña dual de **`8` filas A vs B** con cambio gratuito y reembolso total en Fichas, **`Equipo de Campo`** separado con **`Silueta`** (pulso cada `4 s` que delata contornos sin borrar penumbra; migra desde `Omnivisión`), **`8` adaptadores raros `1B↔2B`** y la reliquia rara **`Sobrepeso`** en cofres élite.
- **NUEVO** **`Saphyros` renovado y `+162` voces nuevas:** estela `V` única + **Punta Crítica** con conversión crítica `1:1` y pixel-art Relicario, **`+140` voces nuevas de `Saphyros` (`135 → 275`)** y **`+22` voces faltantes de Saphyniel** en Zona 2 y epílogos post-jefe.
- **NUEVO** **Obsequios de 3 niveles (`16` comunes + `23` sprites `16×16`):** detalles cotidianos con buff único y reacciones de Saphyniel, escala `24×22` unificada en tienda de `UNIDAD-M3R`, coste doble de Oro + Flores en reliquias únicas/de recuerdo y extras del **Bestiario** (**`3` placas de trofeo** en Armería + duelos múltiples `×2/×3`).
- **NUEVO** **Rich Text en builds y `snowman_duet` pulido:** tokens y palabras clave coloreadas con mini-sprites en tarjetas, Códice y pausa; además de coreografía/cámara renovadas en `Vals de Nieve` y documentación completa en `Weapons.md` / `REWORK_BUILDS.md`.
- **MEJORA** **Balance integral `Nivel 5D` y migración de numeración `0.x`:** curva de jefes estrictamente creciente (**Rey+Reina `6,000 HP` → La Princesa `9,200 HP` → Deux `32,000 HP`**, `SAN-TIER 67` sincronizado a `11,500`, **Élites de Pilar `×3.4`**, **Aphyn temporal `18,000/26,000`**), ajuste de DPS base de `Interceptor`, umbrales de Hemorragia escalados, Hackeo por raíz cuadrada y prefijo `0.` en todas las versiones publicadas.
- **CORRECCIÓN** Modales móviles convertidos de `vw`/`vh` a `%`, correcciones de texto en módulos/bendiciones (`saphyros_relay`, `scarf_bastion`, `shield_reflect`, `chrono_warp`), eliminación de tope oculto en arcos eléctricos y código muerto `BOONS_CATALOG`.

---

## Versión 0.5.0 — "Saphy, reworkea todo"
- **NUEVO** **Rework completo del sistema de Emotes (`B`):** rueda radial pixel-art estilo Relicario con **4 categorías** (`EXPRESIONES`, `BAILES`, `GESTOS` y nueva **`FAVORITOS`** persistida en guardado, máx. `12`) que abren un catálogo con **`34` emotes**, iconos SVG pixel-art `16×16` y FX propios — incluye el baile especial **`Vals de Nieve`** (desbloqueado al restaurar el Refugio al 100%) con holograma chibi de Saphyniel bailando la misma coreografía `3/4` a `96 BPM` junto a una pista original de 16 bits.
- **NUEVO** **Nueva arma `Bufanda Real` (referencia a Royal Guard):** reemplaza el último pedestal `?` de la Armería `7×2` (`8` Flores, Zona 2); doble cola animada con física de viento acoplada a la nave, **Parry** básico con reinicio instantáneo en **Parry Perfecto** (refleja balas y acumula cargas), **Liberación Real / Juicio Real** que rompe proyectiles en cono, 2 ramas de evolución y 5 SFX nuevos.
- **NUEVO** **Atlas pixel-art único `16×16` (`34` sprites):** 4 contenedores de Flores (`Simple`, `Ramo`, `Maceta`, `Saco`), 3 Semillas (`Luna`, `Aurora`, `Eclipse`), Oro, Pétalo Lunar, Ficha M3R, Corazones, Obsequio, las `16` mejoras coloridas de la Escotilla, regadera/rocío/árbol y los nuevos botones de **Emotes** y **Pausa/Menú**.
- **NUEVO** **Cofres Relicario rediseñados (`24×20`) y Cofre de Bendición de Saphyniel:** 4 variantes (`Normal`, `Especial`, `Élite` y `Bendición` con aureola animada, lazo con cruz y acorde celesta `Gmaj9`), rayos volumétricos, drops parabólicos con sombra/rebotes y SFX escalados por rareza.
- **NUEVO** **Rework completo y visual del Invernadero Lunar:** cúpula panorámica con la Tierra, rayos lunares, canales de latón, regadera animada, cultivos diferenciados por semilla (`Luna`, `Aurora` y `Eclipse` con bendiciones reales) y **Árbol de Flores** de 5 etapas con **Rocío de la Fuente** (riego total y rocío diario).
- **NUEVO** **Texto enriquecido seguro por tokens y HUD renovado:** micro-sprites incrustados y palabras clave coloreadas en VN, carteles, escáner, paneles y toasts; chips con pulso y deltas `+/-`, notificaciones reubicadas fuera del minimapa, **Flores y recursos secundarios visibles en todo el Refugio** y **Semillas exclusivas del Invernadero**.
- **NUEVO** **Desbloqueo Debug táctil y Confort Táctil en Ajustes:** 7 toques rápidos sobre la versión para abrir Debug sin teclado, sliders de Escala (`80–125%`) y Opacidad (`40–100%`) de controles táctiles y opción de vibración (hápticos).
- **NUEVO** **Rework completo del minimapa (HUD y Menú de Pausa):** `10` iconos pixel-art `16×16` compartidos con texto enriquecido (`[mapa_cofre]`, `[mapa_salida]`, etc.), auto-encuadre 1:1 uniforme sin deformación, niebla de guerra estricta sin spoilers (`?` en salas no visitadas y solo alas descubiertas en el Refugio), leyenda dinámica con SVG pixel-art y corrección del título `NIVEL X/5`.
- **MEJORA** **Refactor modular (prioridades ALTA y MEDIA):** `css/` dividido en `4` hojas ordenadas, `hub/interactions/`, `js/data/sprites/`, `js/engine/audio/sfx/` y `js/ui/hud/` preservando compatibilidad total de exports.
- **CORRECCIÓN** **Crash inmediato del APK en Android:** eliminado el `<provider android:name="android.content.FileProvider">` inválido de `AndroidManifest.xml` (causaba `ClassNotFoundException` antes de abrir `MainActivity.onCreate()`) y alineada la versión nativa a `0.5.0` con `noCompress` para `webp`.
- **CORRECCIÓN** **Bordes negros en teléfonos:** añadido `LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES` en Android 9+, soporte `visualViewport` + `orientationchange` + `100dvh`, y relleno ambiental Relicario visible de borde a borde en modo `EXPANDIDO` (sin sombras negras laterales).
- **CORRECCIÓN** Re-exportación faltante de `buildEmoteIconSvg` que cerraba el juego al cargar la actualización de emotes y ajustes de contraste/layout en el HUD y botones Relicario.

---

## Versión 0.4.8 — Lente de Zafiro
- **NUEVO** **Rifle de Francotirador `Saphyros`**: trazado vectorial remoto estilo Viktor-E que atraviesa muros y escudos, **Recarga Activa** dorada con **`SOBRECARGA ÓPTICA`** y cerrojo metálico de 3 fases, sinergia con **todas las mejoras de Flores** (`amount` → cargador `1/2/3`, `accuracy`, `projSpeed`, `pierce`, `homing`), proyectil supersónico con cono en V, cráteres de impacto al final del recorrido, casquillos expulsados y 9 SFX propios.
- **NUEVO** **Reliquia única `Llave Alada`** (solo `1` en M3R Zona 3, sin descuento ni drops aleatorios) con cinemática doblada de 6 líneas para desbloquear `Saphyros`, además del **director de `135` voces de Saphyros** (`22` referencias legendarias con triggers exactos de sala limpia/racha y pestaña `SAPHYROS (135)` en Debug).
- **NUEVO** **Gran Armería `7×2` y Museo del Bestiario integrado** dentro del Refugio (compuerta por 5 Flores, combate real con retícula de batalla y cursor de carga también en Almacén `00-B`).
- **CORRECCIÓN** Cámara y transformaciones de la Armería al desbloquear nuevos pedestales.

---

## Versión 0.4.7
- **NUEVO** **Consola de Saphyniel integrada al motor Visual Novel** (paleta crema-dorada, separación entre avisos nuevos y charlas cotidianas, botón `SALTAR` en recuerdos vistos) y **Registros del Piloto** con Vínculo e Índice de Divergencia en la Zona de Descanso.
- **NUEVO** **24 reacciones vocales no verbales** estilo Zelda con el mismo filtro de radio, nuevas voces en respuestas únicas, Monolito tras vencer a La Princesa, entrada a la Armería y barra de cafetería de M3R.
- **CORRECCIÓN** Puertas de Invernadero/Armería/Museo desbloqueables desde VN con conteo de Flores, separación lógica de diálogos de M3R sin Saphyniel en pasillos, ajustes de divergencia/easter egg de flores y limpieza de retratos (`saphy_blush.png`).

---

## Versión 0.4.6
- **CORRECCIÓN** **APK Android y EXE Windows 100% sin internet**: empaquetado completo del juego (`419 archivos`, ~103 MB) dentro de ambos instaladores mediante `scripts/prepare-offline-bundle.mjs` y orígenes seguros fijos (`https://appassets.androidplatform.net/` y `aphyn://app/`) con guardados persistentes y sin abrir puertos.
- **CORRECCIÓN** **Crash de arranque en Android 11+ y falsos positivos de antivirus**: `enableImmersiveFullscreen()` movido después de `setContentView()`, retiro de `REQUEST_INSTALL_PACKAGES` y verificación automática de tamaño mínimo en GitHub Actions.
- **NUEVO** **Auto-recarga de caché sin `Ctrl+F5`**: `version.json` + detector automático que limpia caché/Service Workers y recarga al abrir o volver a la app en pantallas seguras (ideal para teléfonos).

---

## Versión 0.4.5
- **NUEVO** **Controles táctiles pixel-art (`A`, `B`, `C`, `AUTO`) + cruceta de 8 direcciones**: semitransparentes y anclados con `safe-area-inset-*`; `A` y `B` funcionan como botones palanquita para apuntar ataque y habilidades (`Dash`, `Railgun`, `Bengala`, `Greatsword`), `C` interactúa de forma contextual y `AUTO` alterna el auto-apuntado.
- **NUEVO** **Modo Auto-Apuntar (`Q` en PC / botón `AUTO` en móvil)**: fija únicamente enemigos visibles dentro de la luz con override manual instantáneo al apuntar.
- **MEJORA** **Minimapa global arriba a la derecha** en PC y móvil (bajo Pausa/Emotes, sin chocar con el feed ni los controles) y **escalas sin bordes negros** (`EXPANDIDO` | `CLÁSICO 16:9` | `MARCO RELICARIO`) sin dar ventaja de visión.

---

## Versión 0.4.4 — Ecos de la Fuente
- **NUEVO** **Nuevo elenco de voces en español LATAM (`171` clips sincronizados)**: recast completo de **Saphyniel** (más clara, serena y fácil de escuchar), **Aphyn** (hereda la voz anterior de Saphyniel con eco de cúpula lunar) y **Deux** (voz veterana limpia con solo eco, sin filtro robótico ni estática).
- **NUEVO** **Rework completo de la Consola de Saphyniel (5 pestañas)**: `CONVERSAR` (hasta 3 temas persistentes `[NUEVO]`/`[LEÍDO]` + indicador dorado y líneas contextuales), `DAR OBSEQUIO`, `RECUERDOS`, `JUGAR ALGO` y `ME SIENTO PERDIDO` (brújula dinámica según tu progreso).
- **NUEVO** **Pétalos Lunares**: cada cosecha del Invernadero entrega `+1 Pétalo Lunar` aparte (sin gastar Flores de mejora) para regalar a Saphyniel, subir afinidad, activar un escudo inicial simbólico y desbloquear antes el secreto de las flores.
- **NUEVO** **Galería `RECUERDOS` con 5 escenas CG a pantalla completa**: `Lentes de Laboratorio`, `Reloj Detenido 04:17`, `Cinta Blanca`, `Flor de Cristal` y **`Atuendo en el Gancho`**; las reliquias repetidas se convierten en `+2 Fichas M3R`.
- **NUEVO** **Minijuego de ajedrez de Zona 1**: 4 puzzles de mate en 1 integrados en `JUGAR ALGO`, con pistas, comentarios de Saphyniel y recompensa de primera victoria.
- **MEJORA** **Audio de historia y `Deux`**: bloqueo anti-skip automático en voces de historia/Saphyniel, corrección de `playEchoVoice` (precarga, resume de `AudioContext` y respaldo `<audio>` para `attempt1_echo` y ecos), y base musical filtrada/`BeatClock` en `Deux` sincronizada a `14.58 s` (solo Fases 1 y 2).
- **MEJORA** Limpieza del menú anterior de la consola (fuera el soborno de 3 Flores, el botón «Olvídalo…» y los tutoriales secos de `ambient.js`).

---

## Versión 0.4.3 — El Ángel y la Chatarra
- **NUEVO** **Tienda UNIDAD-M3R (Diorama pixel art)**: mostrador y estantería de madera con foquitos navideños, foco colgante, sprites ampliados al ras, etiqueta `-30% OFERTA` plegada, máquina Gachapon animada con **Fichas M3R**, atuendos desbloqueables (incluyendo **Don M3R Taquero** y **`04:17`**) y barra de cafetería en el Refugio.
- **NUEVO** **Interacciones compartidas Saphyniel y M3R**: cruces únicos en Zona 1, Camerino, Nodos A y C (sin nombrar directamente a Deux/MK-02), bienvenida en el Refugio, reacción al traje `04:17`, 8 susurros cortos doblados al comprar regalos, cierre post-Deux y easter egg al romper todos los focos de la tienda de Zona 1 (5 voces distintas).
- **NUEVO** **Rework Visual Novel NieR × Relicario**: temas reales por personaje (Saphyniel siempre en azul y dorado, **SAN-TIER 67** con retícula, M3R, Deux, Aphyn), elecciones numeradas `1–4` en lista o rejilla `2×2`, barra de progreso de audio y opción **«Caja de textos original»** en Ajustes.
- **NUEVO** **Dificultad y ranuras de guardado**: selector Fácil / Normal / Difícil con iconos pixel art animados, 4 ranuras independientes y volúmenes separados de Música, Efectos (SFX) y Voces.
- **NUEVO** **171 voces registradas**: historia principal doblada (Saphyniel, Deux, Aphyn y 37 clips de M3R a `1.19×` con filtro robótico y `bzzz` inicial), sala `lore_rest` en Zona 1 con corazón de curación y 6 notas, y Consola Debug 2.0.
- **MEJORA** **Prólogo cinemático y Zona 3**: aim assist clásico, retícula y HUD de vida/impulso idénticos al juego en el prólogo cinemático, corazón de curación en los nodos de descanso de Zona 3 y obsequios fuera de los cofres.
- **CORRECCIÓN** Retiro del retrato en pánico de Saphyniel, limpieza de expresiones antiguas, `SOLO AUDIO` sobre la silueta, portraits no PNG contenidos en su marco, sprites sin saltos y degradado inferior de opacidad.

---

## Versión 0.4.2 — El Eco
- **NUEVO** **Almacén 00-B cinematográfico**: plano continuo desde el título con diafragma óptico, eco etéreo (`«…Otra vez… despierta.»`), vapor, linterna y 7 inspecciones opcionales.
- **NUEVO** **Cuna M-01 y Sector 1-1 renovados**: 2 notas de piano/cristal, traba con chispas, calma falsa en silencio, baño carmesí `#b80d2d / #ff2644`, paredes por golpes rítmicos y rescate sereno en cámara lenta (`«No te asustes… ya te tengo.»`).
- **NUEVO** **Despertar progresivo en el Refugio**: 4 cámaras girando en sentido horario, **compuerta oeste sellada** en Intento 0–1, chispa + eco suave tras la 1ª muerte y apertura completa tras la 2ª muerte (o al vencer al jefe de Zona 1).
- **MEJORA** **Panel superior de misión** (auto-oculto en combate), guías LED en el suelo del Refugio y nueva portada de notas de parche.
- **MEJORA** **Nuevas voces serenas en español LATAM**, guía oficial `FISH_AUDIO_GUIDE.md`, unificación de **Aphyn** en textos visibles y botones rápidos de prueba en Debug `[T]`.

---

## Versión 0.4.17 — Antes de Todo
- **NUEVO** **Prólogo cinematográfico «Escuadrón 04:17»**: sincronizado con música real (`02:55.6`), 3 tutoriales interactivos, huida a `4×` hipervelocidad, onda PEM que alcanza al escuadrón uno por uno, vista orbital lunar y título **`APHYN LIES`** monocromático.
- **NUEVO** **Doblaje continuo en español LATAM** con filtro de radio lunar y caja de diálogo persistente estilo visual novel (primera tanda a `1.0×`).
- **NUEVO** **Almacén 00-B rediseñado**: despertar en cápsula `U-02`, cápsulas anteriores abiertas y selladas aleatorias, transición pausada desde el título, obtención de **Pulso + Dash** y emboscada de 2 oleadas con muros que se cierran.
- **MEJORA** **Dash inicial**: ahora el **Dash** es la habilidad equipada desde el arranque; la Railgun sigue desbloqueándose con el minijefe.
- **MEJORA** **Rework visual de Zona 1 y Zona 2**: sala de servidores con minijuego vertical, títeres y escenarios del teatro renovados, y rediseño completo de la Princesa.
- **CORRECCIÓN** Modularización de archivos grandes, continuidad narrativa unificada y mejoras de audio/radio.

---

## Versión 0.3.9.5 — Galería del Refugio
- **MEJORA** **Refugio renovado**: pared norte plana con las 3 puertas simétricas y animadas; las puertas de viaje rápido se abren al vencer al jefe de la zona anterior.
- **NUEVO** **Epílogos entre zonas**: tras vencer a cada jefe puedes recorrer la sala en calma, hablar con Saphyniel y decidir cuándo cruzar a la siguiente zona.
- **NUEVO** **Camerino de descanso** añadido antes del duelo final de la Zona 2, y el epílogo de esa zona ahora ocurre dentro del camerino.
- **NUEVO** **SAN-TIER 67** con más vida por defecto y selector desde su diálogo (**Inmortal**, **Poca**, **Mediana** y **Mucha vida**).
- **MEJORA** **Armería y combate**: nuevos diseños detallados para los 6 pedestales de habilidades, barra visible de **Hemorragia** en enemigos y ajuste de la Lanza.
- **CORRECCIÓN** Iluminación más limpia (sin blanquear colores), puertas entre zonas interactuables al caminar, hacer clic o pulsar `E`, y limpieza de contenido antiguo en desuso.

---

## Versión 0.3.9.2 — Edición Nativa
- **NUEVO** Edición nativa **`.exe` para Windows** con icono de Aphyn, auto-actualización desde GitHub Releases y **Rich Presence en Discord**.
- **NUEVO** Edición nativa **`.apk` para Android** en horizontal a pantalla completa con auto-actualización.
- **NUEVO** **Modo Betatester** en Ajustes para cargar archivos locales de prueba cuando estén autorizados.
- **MEJORA** En PC y móvil nativos ya no aparece el aviso de pantalla completa del navegador.

---

## Versión 0.3.9.1
- **MEJORA** Rediseño mecánico de **SAN-TIER 67** y modo ratón con bigotes manteniendo su paleta original.
- **MEJORA** Nombre, medidor de DPS y frases de **SAN-TIER 67** siempre nítidos (fuera del filtro pixel/CRT).
- **CORRECCIÓN** Eliminado el lag al proyectar jefes y enemigos en el Archivo Holográfico.
- **MEJORA** Sala del Bestiario renovada como zona de entrenamiento y museo con nuevos detalles y referencias.

---

## Versión 0.3.9 — Archivo Holográfico
- **NUEVO** Terminal y proyector holográfico central con rangos de vida, daño, resistencia al hackeo y notas desbloqueables.
- **NUEVO** **SAN-TIER 67**: maniquí interactivo de entrenamiento con resorte físico, medidor de DPS y diálogos.
- **NUEVO** Ala de **Clasificados** con los 7 minijefes y jefes registrados.
- **CORRECCIÓN** Los enemigos ahora solo se registran como vistos cuando entran realmente en pantalla o en tu rango de luz/radar.

---

## Versión 0.3.8
- **MEJORA** Sprites detallados para las 5 armas en los pedestales de la Armería.
- **NUEVO** Puerta del Bestiario integrada dentro de la Armería con regreso directo frente a ella.
- **NUEVO** Sistema de registro en 3 estados: no avistado (negro), visto (gris con estática) y derrotado (color y duelo 1 vs 1).

---

## Versión 0.3.7
- **NUEVO** Rework completo de la **Lanza del Augurio**: 1 tridente más grande de carga libre que atraviesa enemigos, detona sobre cada objetivo alcanzado y acumula **Hemorragia** según el daño hecho y la vida del enemigo.
- **MEJORA** Iluminación real con resplandor direccional en linterna, lámparas, cofres, bengalas y reflectores del Teatro.
- **MEJORA** **Pod 9J** rediseñado a juego con tu nave: dispara dardos seguidos (más proyectiles aumentan su cadencia) y el hackeo ahora escala con la vida base de cada enemigo.
- **CORRECCIÓN** Eliminado el destello blanco excesivo de los ataques en cadena y mejorado el impacto contra los pods de apoyo en el duelo final de Zona 3.

---

## Versión 0.3.6 — Ecos y Sinergias
- **MEJORA** Efectos de sonido de enemigos más presentes y golpes más pesados en el duelo final de la Zona 3.
- **MEJORA** Nuevo fondo panorámico en el registro de versiones y ajustes en la presentación de la Zona 3.
- **CORRECCIÓN** Mayor consistencia en la protección durante las escenas cinemáticas de la Zona 2.

---

## Versión 0.3.5
- **MEJORA** **Zona 3**: transición de monitores mucho más oscura, pilares que cargan un **24% más rápido** y suman **+1%** por cada enemigo derrotado.
- **MEJORA** **Zona 2**: aumento considerable de enemigos en cada acto y oleada.

---

## Versión 0.3.4
- **NUEVO** Sistema de **14 logros locales** con aviso emergente y pestaña **LOGROS** dentro del Códice.
- **MEJORA** Música extendida y variada en las 17 pistas del juego (incluyendo Refugio, Invernadero, Minijuego y Victoria).

---

## Versión 0.3.3
- **NUEVO** Nuevas variedades de semillas (**Luna, Aurora, Eclipse**) con selector manual en el Invernadero.
- **NUEVO** Distintos tamaños de botín de flores y mayor probabilidad de encontrar semillas en los Pasillos.

---

## Versión 0.3.2
- **NUEVO** **Altar de Pactos de Descenso** opcional tras completar la partida para ajustar dificultad y recompensas.
- **MEJORA** **Minijuego de brecha de vuelo** renovado con puertas destructibles, orbes y progresión por zonas.

---

## Versión 0.3.1
- **NUEVO** Mejoras con **rarezas**, **sinergias entre estilos**, **evoluciones exclusivas para cada arma** y mejoras especiales para habilidades activas.
- **NUEVO** **Códice** integrado en el menú de Pausa y desbloqueo progresivo de armas por zona.

---

## Versión 0.3.0 — De Vuelta a la Realidad
- **NUEVO** Zona 3 con tres grandes escenarios abiertos, pilares de defensa, actividades opcionales y zonas de descanso propias.
- **NUEVO** Nuevos enemigos con diseños propios y número de serie único, además del jefe final de la zona.
- **NUEVO** Sistema de emotes (tecla `B` en PC o botón en móvil) con emociones, bailes y gestos.
- **NUEVO** Música orquestal propia para los distintos tramos de la Zona 3 y nuevos efectos de sonido para enemigos.
- **MEJORA** Nueva mejora permanente de velocidad fuera de combate y precios más justos (solo sube la mejora que compras).
- **MEJORA** Intermedios más compactos y detallados, retratos nuevos en los diálogos y guardado local más estable en `play.bat`.

---

## Versión 0.2.8
- **MEJORA** Música evolutiva en Zona 2 y nuevos efectos de sonido para choques de poder y rupturas de guardia.
- **MEJORA** Balance moderado en las mejoras permanentes de combate para que cada partida se sienta más variada.

---

## Versión 0.2.6
- **MEJORA** Penumbra atmosférica en los actos previos de la Zona 2 (manteniendo iluminado el combate final), devolviendo protagonismo a la linterna y el radar.
- **MEJORA** Ajustes de estabilidad y limpieza interna en el Refugio y el Prólogo.

---

## Versión 0.2.3
- **MEJORA** Barras de vida unificadas para jefes y minijefes con estela de daño, marcas de fase y estados en pantalla.
- **MEJORA** Presentaciones de jefe más claras y uniformes entre zonas.

---

## Versión 0.2.1
- **NUEVO** Ajustes visuales y nuevas escenas en la Zona 2.
- **MEJORA** El combate final de la Zona 2 ahora es más variado, claro y mejor equilibrado.
- **MEJORA** Mayor visibilidad en los proyectiles durante las peleas.
- **CORRECCIÓN** Corregidos errores de comportamiento y elementos visuales que quedaban en pantalla durante el cierre de ciertos ataques.

---

## Versión 0.2.0 — El Gran Teatro
- **NUEVO** Zona 2 disponible desde el Refugio o avanzando en tu partida, con escenarios, enemigos y un descanso propios.
- **NUEVO** Transiciones animadas y acompañamiento narrativo durante la zona.
- **MEJORA** Interfaz más limpia, escena de derrota renovada y mejoras en música y sonido.
- **CORRECCIÓN** Eliminado el destello del Refugio en la pantalla de carga inicial y ajustes de estabilidad.

---

## Versión 0.1.5 — Corona del Tablero
- **NUEVO** Sistema ampliado de **5 niveles por zona** con muchas más habitaciones y nuevas salas especiales: la tienda acogedora de **UNIDAD-M3R**, el rincón de **Saphyniel**, el **Invernadero Subterráneo** abandonado con semillas y flores, **Arenas de Monolito** de desafío y zonas de descanso y servidores.
- **NUEVO** **Jefe de la Zona 1** completamente renovado: escena de coronación sobre el tablero, presentación cinemática, ataques por casillas de ajedrez según tu posición, **2 fases** completas e invocación de piezas en su segunda fase.
- **NUEVO** Nueva habilidad desbloqueable en la Armería: **Espadón Tratado Virtuoso** (mantén pulsada la habilidad para cargar su hoja colosal, paralizar a los enemigos y detonar daño masivo retardado).
- **MEJORA** Nuevos diseños de armas y proyectiles mejorados para **Pulso Estándar**, **Escopeta de Fragmentos** y **Lanza**.
- **MEJORA** Al despejar una habitación de enemigos, las trampas del suelo se desactivan y los barriles explosivos desaparecen de forma segura.
- **CORRECCIÓN** Detección inteligente de pantalla completa al abrir el juego y correcciones de estabilidad durante el combate contra el jefe.

---

## Versión 0.1.2.2
- **MEJORA** Rendimiento mucho más fluido en teléfonos (optimización dedicada para dispositivos móviles sin cambiar nada en PC).
- **MEJORA** Controles táctiles mejorados: la nave siempre se mueve a velocidad máxima, el joystick derecho tiene zona muerta, 1 toque sirve para interactuar y doble toque activa tu habilidad.
- **MEJORA** Menú principal más limpio y mejor presentación visual del registro de cambios.

---

## Versión 0.1.2
- **NUEVO** Pantalla de carga al abrir el juego para que los fondos y personajes carguen al instante sin parpadeos.
- **NUEVO** Saludo inicial de `???` con aviso de versión Beta, recomendación de pantalla completa (con opción de no volver a mostrar) y aviso automático si tu navegador necesita activar la aceleración de gráficos.

---

## Versión 0.1.1 — Arsenal Lunar
- **NUEVO** Menú de Pausa completo (`ESC`, `Espacio` o botón `PAUSA`) con tus estadísticas, armas, bajas, tiempo de partida, mapa ampliado y teletransporte de regreso al Refugio fuera de combate.
- **NUEVO** 2 armas nuevas en la Armería: **Contrato Virtuoso** (katana que corta frente a ti y destruye proyectiles enemigos) y **Pod 9J** (compañero orbital que hackea enemigos para que luchen contigo y exploten).
- **NUEVO** Nuevo menú de **15 Mejoras Permanentes** con **Fichas de Reembolso gratis** para cambiar tu estilo de juego cuando quieras, incluyendo mejoras de precisión, guiado, linterna, radar y **Omnivisión Táctica**.
- **NUEVO** Botón de Ajustes disponible directamente desde el Menú Principal y registro de cambios integrado.
- **MEJORA** Salas mucho más amplias para combatir en la Zona 1, caminos más largos entre habitaciones y trampas alineadas al tablero.
- **MEJORA** Sistema de vida ampliado (`1 corazón = 20 de vida`) para que el blindaje reduzca el daño de forma real, y nueva mecánica de carga automática para la **Lanza**.

---

## Versión 0.1.0.1
- **MEJORA** El juego ahora se pausa y silencia automáticamente cuando cambias de pestaña o ventana.
- **MEJORA** Nueva compuerta en la Zona de Descanso que Saphyniel abre durante la restauración del Refugio.

---

## Versión 0.1.0 — El Refugio
- **NUEVO** Refugio Lunar completo y conectado en una sola base: Salón Central, Monitoreo, Zona de Descanso, Invernadero con vista a la Tierra y Armería.
- **NUEVO** Prólogo jugable al iniciar tu aventura y misión para restaurar la energía y comunicaciones del Refugio.
- **MEJORA** Nuevas conversaciones, reacciones y curiosidades ocultas por toda la base.

---

## Versión 0.9
- **NUEVO** Nueva banda sonora orquestal dinámica que cambia según el lugar, los diálogos y cuando te queda poca vida.
- **NUEVO** Animación cinemática al caer en combate y tarjetas de transición entre zonas.

---

## Versión 0.8
- **NUEVO** Rediseño completo de la Zona 1 (El Tablero) con piezas de ajedrez, barriles explosivos, muros destructibles y linterna.
- **NUEVO** Controles táctiles para jugar en teléfonos en modo horizontal y cajas de diálogo mejoradas con historial.
