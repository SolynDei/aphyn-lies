# APHYN LIES — Plan Maestro de Rework de Builds (`REWORK_BUILDS.md`)

> Versión aterrizada del documento `v7.0` de tu agente de diseño, **adaptada al código real** de `aphyn-lies` (`v5.0` + 16 Obsequios Comunes).  
> La línea base actual sin modificar permanece en [`Weapons.md`](Weapons.md) para comparar **Antes vs. Después**.
>
> **Principios rectores:**
> 1. **Nada de lo ya construido se tira** (se conservan los 16 obsequios comunes, sus sprites `16×16`, las 32 reacciones de Saphyniel, `Saphyros`, `Bufanda Real`, `M3R`, `Invernadero` y los controles móviles).
> 2. **Primero lo que se siente en cada partida** (`5` familias + `10` Dúos reales + `procCoeff` + `1 Aspecto + 2 Módulos`), luego se expande por datos si hace falta.
> 3. **Cero spaghetti:** lógica 100% dirigida por datos (`js/data/` y `js/gameplay/` sin DOM), extensible sin reescribir el motor de combate.
> 4. **Entrega por Niveles (`N0 → N5`):** cada nivel es jugable, testeable (`npm test`) y publicable por separado.

---

## 1. Correcciones Críticas Frente a la Biblia `v7.0`

| Tema | Qué decía `v7.0` | Realidad del código actual | Decisión aterrizada |
|---|---|---|---|
| **`getZoneDamageMult`** | Lo trató como *daño del jugador* (`EHP = HP / Mult`) | **Multiplica el daño que RECIBE el jugador** (`damage-and-loot.js:110`, `reality-enemies.js:178`) | Usar **HP crudo real** (`390–600` Z3, `1,560` Élite Pilar, `39,500` Deux) y recalcular `TTK` con DPS real del jugador |
| **HP base del jugador** | Supuso `80 HP` en ejemplos | `20 HP` inicial (`40 HP` con Armería; `100–120 HP` con `maxHp 4/4`) | Calibrar *Sifón* y costes de riesgo sobre `20–120 HP` real |
| **16 Obsequios Comunes** | *"Reemplazar"* `common-gifts.js` por 10 Chips | Ya existen `16` sprites `16×16`, `32` reacciones y economía en cofres/M3R | **NO se eliminan:** se mantienen en el Refugio/M3R; los **Chips** de run se agregan aparte (y se pueden cruzar visualmente después) |
| **Alcance de arranque** | `8` familias, `28` Dúos, `48` módulos, `100` nodos, *Interceptor* y `1B↔2B` juntos | Inabarcable en una sola iteración (~200+ mecánicas) | **Corte v1:** `5` familias, `10` Dúos, `3–4` módulos/arma, `5` nodos/habilidad, sin conversiones `1B↔2B` todavía |
| **Nombres y tono** | Nombres limpios y físicos (*Paso, Riel, Velo, Señuelo, Apagón, 04:17*) | Totalmente compatibles con el tono Relicario | **Adoptar nombres limpios**, manteniendo compatibilidad de IDs internos (`pulse`, `dash`, `chrono`, etc.) para no romper saves ni tests |
| **Controles en móvil** | `M1 + M2 + Paso` | *Saphyros* ya usa arrastre en `M1`; móvil tiene layout compacto | **`Paso`** entra como botón táctil dedicado (`Shift` / `Espacio` en PC) sin estorbar el trazo de *Saphyros* |

---

## 2. Arquitectura Escalable y Separación de Lógica

Toda nueva mejora se diseña como **registro de datos + hooks pequeños en el motor**, nunca con `if/else` gigantes dentro de `combat.js`:

```text
js/
├── data/
│   ├── sprites/
│   │   └── boons.js              # [NUEVO] Sprites 16×16 únicos (Saphy, Luna, Módulos, Chips) usando PIXEL_PALETTE
│   ├── status-effects.js         # [NUEVO] Catálogo de los 5 estados v1 (+3 futuros por data) con ICD y límites en jefe
│   ├── proc-items.js             # [NUEVO] Chips de Impacto apilables v1 (8–10 chips con procCoeff y chainMask)
│   ├── weapon-modules.js         # [NUEVO] Aspectos (A/B) y Módulos combinables por arma (extensible a C + 6 módulos)
│   ├── skill-constellations.js   # [NUEVO] Árboles de 5 nodos por habilidad (extensible a 10 nodos por data)
│   ├── builds.js                 # Refactorizado a fachada limpia: familias + dúos + rollBoonChoices + codex model
│   ├── common-gifts.js           # [SE CONSERVA] 16 obsequios comunes del Refugio/M3R (buff inicial)
│   └── catalog.js                # Se limpia BOONS_CATALOG muerto; conserva armas, habilidades y Escotilla
│
├── gameplay/
│   ├── combat/
│   │   ├── proc-engine.js        # [NUEVO] Motor puro: procCoeff, procChainMask (anti-bucles), ICD y disparadores onHit/onKill/onDash
│   │   ├── status-runtime.js     # [NUEVO] Aplicación/tick de estados flotantes (Tensión, Escarcha, Fisura, Vigilia, Óxido) + topes jefe
│   │   └── damage-and-loot.js    # Adelgazado: delega procs y estados a proc-engine.js / status-runtime.js
│   ├── weapons.js                # Lee procCoeff/cdCoeff y consulta módulos activos vía weapon-modules.js
│   ├── skills.js                 # Lee nodos activos de constelación vía skill-constellations.js
│   ├── saphyros.js               # Mantiene lógica intacta + Punta Crítica con curva suave configurable
│   └── royal-scarf.js            # Mantiene lógica intacta + onda real en bloqueo con módulo
│
└── ui/
    ├── boon-picker-ui.js         # [NUEVO] Tarjetas Relicario ilustradas (Saphy / Luna / Módulo / Chip) con sprite 48×48 y etiquetas rich-text
    ├── build-codex.js            # Actualizado para leer el mismo modelo de datos (familias, dúos, módulos, constelaciones)
    └── pause-and-changelog.js    # Muestra chips, módulos y nodos activos en la pantalla de pausa
```

### Reglas de oro de escalabilidad
1. **100% DOM-free en `js/data/` y `js/gameplay/`:** todo `procCoeff`, cadena de estado, módulo y nodo se valida con tests unitarios en `node --test` en menos de `5 s`.
2. **Una sola fuente de iconos:** todo icono vive en `js/data/sprites/boons.js` y pasa por `PIXEL_SPRITES` → `buildPixelSpriteSvg` (mismo pipeline que HUD, cofres, regalos y minimapa).
3. **Añadir contenido futuro = solo agregar una entrada:** una 6.ª–8.ª familia, un Dúo extra, un módulo nuevo o el arma *Interceptor* se enchufan en `js/data/` sin modificar `damage-and-loot.js` ni `boon-picker-ui.js`.
4. **Compatibilidad de saves:** guardar `weaponAspect`, `weaponModules: []`, `skillNodes: {}`, `runChips: {}` dentro de `activeRun` (campos opcionales con fallback vacío `[]`/`{}`), así ninguna partida guardada vieja crashea.

---

## 3. Diseño del Corte `v1` (Aterrizado, Profundo y Disfrutable)

### 3.1 Mapa de Controles y Ranuras (`1B` / `2B`)
* **`M1`:** ataque principal del arma (define `cdCoeff` y `procCoeff`).
* **`M2`:** habilidad equipada (`1B`: *Riel, Velo, Señuelo, Mandoble, Apagón, 04:17*) o movimiento dedicado (`2B`: *Contrato*, *Bufanda Real*, *Saphyros* — ambos cuentan como rol **`Habilidad`** para las bendiciones).
* **`Paso` (Desacoplado):** botón propio (`Shift` / `Espacio` / botón táctil), CD base `1.55 s`, `720 px/s`, `0.24 s` iFrames. *(Nunca vuelve a competir con `Railgun`, `Escudo`, etc.)*
* **Arma en cada run:** `1 Aspecto` (`A/B`, luego `C`) + **`2 Módulos combinables`** (en lugar de 1 solo `weaponMod`).
* **Habilidad en cada run:** **Mini-Constelación de `5` nodos** (`Inicio → Rama A / B → Núcleo procCoeff → Cumbre`, ampliable a `10` nodos cuando el balance esté firme).
* **Tope duro de escudo inicial:** `3.5 s` o `2` golpes absorbidos (evita apilar `Pétalo + Eclipse + Broche` = `17.5 s`).

### 3.2 Motor `procCoeff` (núcleo reutilizable)
* `P_real = min(1.0, P_base × procCoeff_origen)` (en estados/curación también escala carga/valor).
* Valores permitidos: `0.20` a `3.00` (ataques lentos como *Saphyros Punta Crítica* = `3.0`, *Lanza* cargada = `1.0–2.2`, *Pod 9J* = `0.35`, *Escopeta* = `0.28/perdigón`).
* **`procChainMask`:** los efectos secundarios **sí** pueden encadenar a otros efectos distintos (`Arco → Micro-misil → Óxido`), pero ningún efecto puede dispararse a sí mismo dentro de la misma cadena.
* **Exentos de `procCoeff`:** Críticos (`critChance`), Defensas (*Parry*, *Velo*, esquiva) y efectos **Al Matar (*On-Kill*)**.

### 3.3 Las 5 Familias de Saphy (`v1`) + 10 Dúos Reales
Se eligen **5 familias con identidades opuestas** (más adelante se suman *Enlace*, *Estampido* y *Bruma* solo añadiendo entradas en `status-effects.js` y `builds.js`):

| # | Familia | Estado | Rol en combate | Límite en jefes |
|---:|---|---|---|---|
| 1 | **Arco** | **Tensión** | Saltos eléctricos (`2 + rango`, `170 px`, `30%` dmg, sin tope oculto de `2`) + descarga a `3.0` | ICD `0.25 s` |
| 2 | **Escarcha** | **Escarcha** | Ralentiza hasta `-45%`; a `3.0` congela `0.65 s` (`+25%` vuln.) | Solo `-30%` vel. + vuln. (`2.0 s` inmunidad) |
| 3 | **Fractura** | **Fisura** | Empuje + **Choque** contra muros (`22 + 12% HP máx.`) | Topes planos por zona: `90 / 150 / 260` |
| 4 | **Vigilia** | **Eco** | Repite `35%` del golpe tras `0.45 s` (`procCoeff 0.30`) | Máx. `2` ecos/golpe pesado (sin eco de eco) |
| 5 | **Óxido** | **Óxido** | DoT acumulable (`4 s`) + reduce armadura `-2%`/pila (máx. `-30%`) | Tope `20` pilas; escala por zona |

**Roles por familia (`4 × 5 = 20` Bendiciones de Saphy):** `Ataque`, `Habilidad/M2`, `Paso` y `Amplificador`.

**Los 10 Dúos (`C(5,2)` — todos salen con frecuencia real en 3 zonas):**
1. *Arco + Escarcha* — **Conducto Frío:** objetivos con Escarcha amplían el salto eléctrico (`+80 px`, sin pérdida en 1.er salto).
2. *Arco + Fractura* — **Cortocircuito:** *Choque* en muro libera `3` arcos forzados con stun `0.4 s`.
3. *Arco + Vigilia* — **Bucle Vivo:** cada *Eco* sobre *Tensión* dispara `1` salto extra.
4. *Arco + Óxido* — **Chispa Ácida:** los arcos contagian `1` pila de *Óxido*.
5. *Escarcha + Fractura* — **Quiebre:** enemigos congelados reciben `+40%` empuje y detonan *Choque* (`90 px`) al golpear pared/otro enemigo.
6. *Escarcha + Vigilia* — **Cero Reloj:** los *Ecos* sobre *Escarcha* detonan al instante (`+30%` dmg).
7. *Escarcha + Óxido* — **Corrosión Seca:** bajo *Escarcha*, *Óxido* reduce armadura el doble de rápido.
8. *Fractura + Vigilia* — **Segunda Caída:** morir con *Fisura* deja un eco que repite *Choque* tras `1.0 s`.
9. *Fractura + Óxido* — **Esquirla Ocre:** *Choque* consume pilas de *Óxido* en explosión radial (`85 px`).
10. *Vigilia + Óxido* — **Herrumbre:** cada *Eco* refresca *Óxido* y añade `+1` pila.

### 3.4 Balance Base de Enemigos y Jefes (Corregido con `getZoneDamageMult` Real)

* **`getZoneDamageMult` se queda claro como daño ENTRANTE al jugador** (`Z1: 1.0–1.4×`, `Z2: 1.6–1.8×`, `Z3: 2.1–2.85×`). *Evaluar suavizar Z3 si `2.85×` resulta injusto contra `20–100 HP`.*
* **HP de Jefes (Normal, sin Pactos) para eliminar el valle de Z2:**
  * Z1 **Rey + Reina:** `3,300 + 4,200` → probar **`2,600 + 3,400` (`6,000 HP`)**.
  * Z2 **La Princesa + Brazos:** `2,350 + 2×820 (3,990)` → subir a **`4,800 + 2×1,600` (`8,000 HP`)** (ya no es casi la mitad de Z1!).
  * Z3 **Deux (F1 + F2):** `13,500 + 26,000 (39,500)` → ajustar tras probar con builds `v1` (rango objetivo **`24,000–34,000 HP`**, no fijarlo a ciegas sin medir DPS real!).
* **Hemorragia (`Lanza`) en jefes:** umbral `min(maxHp × 0.14, 480 + zone × 240)` (`Z1: 720 / Z2: 960 / Z3: 1,200`), en vez del tope rígido `460`.
* **Hackeo (`Pod 9J`):** resistencia `round(10 + 9.5 × sqrt(maxHp))` (`58 HP → 82`, `224 → 152`, `600 → 243`, `1,560 → 385`). En jefes: `round(45 + 0.015 × bossMaxHp)` (tope `650`).
* **Curva de seguridad de `Saphyros` (Punta Crítica):** `1.5 + min(0.50, crit) + 0.40 × max(0, crit - 0.50)`; tope combinado `wallbang + chain` en `+60%`. *(Ajustar tras pruebas reales para que siga sintiéndose como la mejor arma del juego.)*
* **Curva de seguridad de `Bufanda Real`:** cargas `6+` salen como tajos eco independientes (`45%`) en vez de multiplicar el total `×1.45`.

### 3.5 Obsequios Comunes + Chips de Impacto (Sin Tirar Nada)
* **Refugio / M3R (`common-gifts.js`):** se quedan intactos los **16 obsequios comunes** con sus sprites `16×16` y reacciones de voz corta de Saphyniel.
* **Dentro de la run (`proc-items.js`):** se introducen **`8` Chips apilables** (*Micro-misil, Bobina de Latón, Filo Oxidado, Sifón, Estallido Final, Lente Roja, Resorte Sordo hiperbólico, Reloj Corto*) en cofres/M3R durante el descenso — **reutilizando el mismo sistema de renderizado de `PIXEL_SPRITES`**, y con un ajuste opcional futuro para que cada obsequio común también pueda otorgar `1` carga inicial de Chip si lo deseas.

---

## 4. Roadmap por Niveles (`N0 → N5`) — Seguro, Modular y Testeable

> Cada Nivel termina con `npm test` verde, auditoría de imports `TOTAL_BAD=0` y una prueba rápida en el navegador (o Bestiario con `SAN-TIER 67`).

### Nivel 0 — Cimientos y Bugfixes *(corto, alto impacto, cero riesgo visual)*
* **Objetivo:** limpiar los bugs confirmados de [`Weapons.md`](Weapons.md) antes de construir encima.
* **Cambios:**
  * Eliminar tope oculto `Math.min(2, voltChainRank)`.
  * Alinear textos y código: `saphyros_relay` (`+35%`), `scarf_bastion` (onda real `32` dmg en bloqueo normal), `shield_reflect`/`chrono_warp` (`0.80×` = `+25%`), quitar efectos ocultos de `rupt_skill` y `pod_overclock`, borrar `BOONS_CATALOG` muerto.
  * Rebalancear **Hemorragia** (umbral escalado), **Hackeo** (`sqrt(maxHp)`), **La Princesa** (`~8,000 HP`) y tope duro de escudo inicial (`3.5 s` o `2` golpes).
* **Entregable:** tests unitarios de fórmulas en `tests/` + juego actual más justo sin cambiar aún la UI.

### Nivel 1 — Motor `procCoeff` + `status-runtime.js` *(infraestructura pura)*
* **Objetivo:** crear el motor desacoplado de procs y estados flotantes sin tocar todavía pantallas ni menús.
* **Cambios:**
  * Crear `js/gameplay/combat/proc-engine.js` (`procCoeff`, `procChainMask`, ICDs, hooks `onHit`, `onKill`, `onDash`, `onParry`).
  * Crear `js/data/status-effects.js` y `js/gameplay/combat/status-runtime.js` con los **5 estados `v1`** (`tension`, `escarcha`, `fisura`, `eco`, `oxido`).
  * Asignar `procCoeff` y `cdCoeff` reales a las 7 armas y 7 habilidades existentes.
  * Adelgazar `damage-and-loot.js` para delegar al nuevo motor.
* **Entregable:** pruebas headless de *Proc Chains* sin bucles infinitos, ICDs y topes en jefe.

### Nivel 2 — Sprites `16×16` + Tarjetas Relicario (`boon-picker-ui.js`) *(salto visual inmediato)*
* **Objetivo:** matar por completo el diseño "solo texto y color" diferenciando **Saphy / Luna / Módulo / Chip**.
* **Cambios:**
  * Crear `js/data/sprites/boons.js` (registrado en `pixel-sprites.js`, hoja de preview validada en PNG con Pillow).
  * Crear `js/ui/boon-picker-ui.js` (tarjetas con cabecera de origen: crema-oro **SAPHY**, plata-zafiro **LUNA**, bronce-ámbar **MÓDULO**, menta-cobre **CHIP**; sprite `48×48` nítido; etiquetas `rich-text`; aviso de Dúo desbloqueable).
  * Actualizar `pause-and-changelog.js` para mostrar los iconos reales en la pausa.
* **Entregable:** cambio visual brutal compatible con todo el sistema existente.

### Nivel 3 — 5 Familias (`20` Bendiciones) + `10` Dúos + `8` Chips Apilables
* **Objetivo:** profundidad real en cada run y rejugabilidad inmediata.
* **Cambios:**
  * Reescribir `js/data/builds.js` con las `5` familias × `4` roles (`Ataque / Habilidad / Paso / Amplificador`) + `10` Dúos reales.
  * Crear `js/data/proc-items.js` con los `8` Chips apilables e integrarlos en cofres especiales / M3R (sin borrar los 16 obsequios comunes del Refugio!).
  * Actualizar `build-codex.js` para explorar familias, Dúos y Chips.
* **Entregable:** partidas donde *Arco + Escarcha*, *Óxido + Vigilia* o *Micro-misil + Saphyros* se sienten completamente distintos.

### Nivel 4 — `Paso` Desacoplado + Módulos de Arma (`1 Aspecto + 2 Módulos`) + Mini-Constelaciones (`5` nodos)
* **Objetivo:** eliminar definitivamente el *"con 2 mejoras ya estás al máximo"*.
* **Cambios:**
  * Separar **`Paso`** a su propio botón (`Shift`/`Espacio` + botón táctil limpio en `mobile.css` que no interfiera con el arrastre de *Saphyros*).
  * Crear `js/data/weapon-modules.js` (empezar con **2 Aspectos A/B + 3–4 Módulos combinables** por cada una de las 7 armas).
  * Crear `js/data/skill-constellations.js` (`5` nodos por habilidad en vez de `1` pick único).
  * Aplicar curvas de seguridad de `Saphyros` y `Bufanda Real` y separar puertas/cofres (`Saphy` vs `Luna` vs `Módulo`).
* **Entregable:** curva de poder satisfactoria de Zona 1 a Zona 3.

### Nivel 5 — Expansión Opcional *(solo después de jugar y balancear N0–N4)*
* **Objetivo:** escalar sobre la arquitectura limpia ya probada, añadiendo datos sin tocar el motor:
  * Sumar las **3 familias restantes** (`Enlace`, `Estampido`, `Bruma`) y sus Dúos hasta llegar a `28`.
  * Ampliar constelaciones de `5 → 10` nodos y armas a `3` Aspectos + `6` Módulos.
  * Evaluar **La Escotilla A/B** + `Silueta` (sustituyendo `nightVision`).
  * Crear el **arma nueva `Interceptor` (`2B` con `Viraje`)** y, si convence en playtest, conversiones raras `1B ↔ 2B` y reliquia `Sobrepeso`.
  * Recalibrar HP de **Deux** y diseñar **Aphyn** real con el DPS medido de partidas reales.

---

## 5. Siguiente Paso Inmediato Recomendado
Si te gusta este enfoque, arrancamos por **Nivel 0** (fixes numéricos y de fórmulas, ~1 turno limpio y 100% verificado con tests) — o si prefieres ver primero el salto visual, puedes decidir si **Nivel 2** entra justo después de **Nivel 1**.
