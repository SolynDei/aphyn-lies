# APHYN LIES — Biblia Técnica de Armas, Habilidades, Mejoras y Bendiciones (`Weapons.md`)

> Documento de referencia exacta extraído directamente del código fuente actual (`v5.0` + bloque local de **16 Obsequios Comunes**).  
> Úsalo como línea base antes de diseñar e implementar el **Rework de Bendiciones de Saphy, Bendiciones de la Luna y Módulos de Arma**.
>
> **Fuentes auditadas:** [`js/data/catalog.js`](js/data/catalog.js), [`js/data/builds.js`](js/data/builds.js), [`js/data/common-gifts.js`](js/data/common-gifts.js), [`js/data/difficulty.js`](js/data/difficulty.js), [`js/data/pacts.js`](js/data/pacts.js), [`js/gameplay/weapons.js`](js/gameplay/weapons.js), [`js/gameplay/skills.js`](js/gameplay/skills.js), [`js/gameplay/saphyros.js`](js/gameplay/saphyros.js), [`js/gameplay/royal-scarf.js`](js/gameplay/royal-scarf.js), [`js/gameplay/projectiles.js`](js/gameplay/projectiles.js) y [`js/gameplay/combat/damage-and-loot.js`](js/gameplay/combat/damage-and-loot.js).

---

## 1. Estadísticas Base del Jugador y Fórmulas Globales

Valores creados por `createBaseRunStats(save)` ([`js/data/catalog.js`](js/data/catalog.js)) antes de aplicar mejoras permanentes, bendiciones, obsequios o dificultad:

| Stat | Valor base | Fórmula / notas reales |
|---|---:|---|
| `HP_PER_HEART` | `20` | `maxHp = (1 + maxHpLvl + (unlockedWing ? 1 : 0)) × 20` |
| `baseMoveSpeed` | `315 px/s` | `× (1 + moveSpeedLvl × 0.085)` |
| `exploreSpeedMult` | `1.00×` | `1 + exploreSpeedLvl × 0.06` (fuera de combate) |
| `damageMult` | `1.00×` | `1 + damageLvl × 0.06` (`×1.25` si `bribeActive`) |
| `fireRateMult` | `1.00×` | `0.95 ^ fireRateLvl` (menor = más rápido) |
| `offCdMult` / `defCdMult` | `1.00×` | `0.94 ^ skillCdLvl` (menor = menos cooldown) |
| `projSpeedMult` | `1.00×` | `1 + projSpeedLvl × 0.09` |
| `accuracyFactor` | `1.00×` | `max(0.06, 1 - accuracyLvl × 0.185)` |
| `spreadTighten` | `1.00×` | `max(0.58, 1 - accuracyLvl × 0.08)` |
| `bonusProjectiles` | `0` | `amountLvl` (`0..2`) |
| `bonusPierce` | `0` | `pierceLvl` (`0..2`) |
| `homingRate` | `0` | `[0, 0.36, 0.70, 1.08, 1.48][homingLvl]` |
| `allyDamageMult` | `1.00×` | `1 + homingLvl × 0.12` |
| `armorReduction` | `0` | `armorLvl × 2` (daño mínimo recibido: **`4`**) |
| `bonusIFrames` | `0 s` | `armorLvl × 0.18 s` (base iFrames: `1.05 s` normal / `1.20 s` heavy `>=35` dmg) |
| `startGold` / `goldGainMult` | `0` / `1.00×` | `startGoldLvl × 15` / `1 + startGoldLvl × 0.12` |
| `lightHaloR` | `140 px` | `[140, 178, 222, 270, 326][lightLvl]` |
| `lightOuterHalf` | `0.47 rad` | `[0.47, 0.56, 0.66, 0.78, 0.92][lightLvl]` |
| `lightDarkAlpha` | `0.90` | `[0.90, 0.87, 0.84, 0.80, 0.75][lightLvl]` |
| `radarRange` / `radarInterval` | `0 m` / `—` | `[0, 310, 460, 640, 860] m` / `[0, 2.2, 1.75, 1.35, 1.0] s` |
| `critChance` | `0%` | Base sin bendiciones ni `accuracy` en armas especiales |
| `voltChainRank` | `0` | Ver regla oculta de encadenado eléctrico abajo |

### Mecánicas Globales de Combate (Importantes para el Rework)
* **Reducción de Cooldown por impacto (`damageEnemy`):** **cada impacto** reduce el cooldown de la habilidad equipada en **`-0.42 s`** (normal) o **`-0.85 s`** (crítico).
* **Multiplicador Crítico estándar:** `×1.50` (`×1.45` en *Lanza* y en *Katana Contragolpe*; variable **`1.5 + critChance`** en la **Punta Crítica** de *Saphyros*).
* **Cadena Eléctrica (`voltChainRank`):** salta hasta **`min(2, voltChainRank)`** enemigos en radio `155 px` e inflige **`25%`** del daño final (`isChainHit: true`, sin recursión). **Límite actual: tope duro de 2 saltos.**
* **Hemorragia (`applyBleedBuildup` — Lanza):**
  * Umbral normal: `max(90, maxHp × 1.15)`
  * Minijefe / Élite: `max(120, min(maxHp × 0.55, 400))`
  * Jefe de campaña (`chess_boss`, `theater_princess`, `deux_boss`, `aphyl`): `max(180, min(maxHp × 0.22, 460))`
  * Detonación: `max(24, round(refDmg × 1.65))` (`isChainHit: true`).
* **Hackeo (`applyEnemyHack` — Pod 9J):**
  * Resistencia: `max(40, maxHp × 1.50)`
  * Enemigo común hackeado: se vuelve aliado `11.5 s`, restaura HP completo.
  * Jefe hackeado: sufre `round(45 × damageMult)` (crítico) e invoca un aliado aleatorio de la zona.
  * `SAN-TIER 67` (dummy): se transforma en modo ratón `3.2 s`.
* **Buffs de cadencia efectiva (`getEffectiveFireRateMult`):**
  * `shieldReflectBuff > 0` (Espejo Cuántico): `×0.78` intervalo (`~+28%` cadencia real).
  * `chronoTimer > 0` con `chrono_warp`: `×0.78` intervalo (`~+28%` cadencia real).

---

## 2. Catálogo de Armas (7)

### Resumen rápido

| ID | Nombre | Zona / Coste | Daño base | Intervalo / Carga | Proyectiles | Vel. | Perforación | Radio / Alcance | Especial |
|---|---|---|---:|---:|---:|---:|---:|---:|---|
| `pulse` | **Pulso Estándar** | Z1 · Gratis (Inicial) | `20` | `0.34 s` | `1` | `520` | `0` | `3.8 px` | `jitter: 0.175`, `life: 1.65 s`, `wallCarveR: 15` |
| `shotgun` | **Escopeta de Fragmentos** | Z1 · `5` Flores | `14` ×5 (`70`) | `0.62 s` | `5` | `470` | `0` | `3.4 px` | `spread: 0.45`, `jitter: 0.095`, `life: 0.62 s`, `wallCarveR: 22` |
| `lance` | **Lanza del Augurio** | Z1 · `6` Flores | `52` (×`0.65..2.10` carga) | Carga `0.96 s` (`0.28 s` CD) | `1` fijo | `740` | `2` | `13.5 px` | Hemorragia + explosión `84..132 px`, `maxRange: 340..680 px`, `wallCarveR: 22` |
| `katana` | **Contrato Virtuoso** | Z2 · `8` Flores | `32` | `0.42 s` | Corte cono | — | — | `108 px` / `1.52 rad` | Destruye balas enemigas en cono, `wallCarveR: 18` |
| `pod` | **Pod 9J** | Z3 · `9` Flores | `14` | `0.30 s` | `1` perseguidor | `480` | `0` | `2.8 px` | `hackPerHit: 28`, `homing: 4.8`, `range: 560 px`, `life: 2.2 s` |
| `scarf` | **Bufanda Real** | Z2 · `8` Flores | Release `68` (+`42`/carga) | Parry `0.25 s` / whiff `0.54 s` | Hasta `5` cargas | — | — | `215 px` / `1.42 rad` | Parry perfecto (`0.16 s`) resetea CD y refleja balas ×`1.45` vel / ×`1.8` dmg; Release máx `×1.45` |
| `saphyros` | **Rifle Saphyros** | Z3 · `Llave Alada` (440 Oro + 12 Fl.) | `96` (Sobrecarga `×1.48` = `142`) | Recarga `1.48 s` (ciclo `0.25 s`) | `1..3` cargador | Instantáneo/vector | Infinita + atraviesa muros/escudos | Trazo `90..420 px`, ancho `20 px` | Recarga Activa (`0.50..0.72`, atasco `+0.62 s`) + **Punta Crítica 1:1** (`r=38..62 px`, `critMult = 1.5 + critChance`) |

---

### Detalle de Escalado con Mejoras Permanentes + Ramas de Arma (`WEAPON_TREES`)

#### 2.1 `pulse` — Pulso Estándar
* **Escala con mejoras:**
  * `amount`: `+1` bala en paralelo (`lat ±6.5 px`), pero `dupScale = 1 - bonusProj × 0.12` (`-12%` daño por bala extra para evitar exceso). Spread automático `0.075 × bonusProj × max(0.45, accuracyFactor)`.
  * `accuracy`, `damage`, `fireRate`, `projSpeed` (también escala `life × (1 + (mult - 1) × 0.35)`), `pierce`, `homing`: estándar.
* **Ramas actuales (`WEAPON_TREES.pulse`):**
  * **Rama A — `pulse_calib` (Ráfaga Calibrada):** `+2` proyectiles, `accuracyFactor × 0.25`, `spread` fijo a `0.08`, **`+18%` chance de crítico**.
  * **Rama B — `pulse_ricochet` (Pulso de Rebote):** **`2` rebotes** en muros, **`+22%` daño por rebote**, `life × 1.35`, `radius +0.8 px`.

#### 2.2 `shotgun` — Escopeta de Fragmentos
* **Escala con mejoras:**
  * `amount`: `+1` fragmento por nivel sin penalización `dupScale`.
  * `accuracy`: reduce `spread` (`spreadTighten`) y `jitter`.
* **Ramas actuales (`WEAPON_TREES.shotgun`):**
  * **Rama A — `shotgun_slug` (Cañón Concentrado):** `1` proyectil colosal (`radius: 9.5`), daño `×2.8 × (1 + bonusProj × 0.25)` (`+180%` base), velocidad `×1.28`, **`+2` perforación**, `spread: 0`.
  * **Rama B — `shotgun_double` (Descarga Dual):** descarga adicional trasera (`180°`) con `max(3, floor(pellets × 0.7))` fragmentos a **`78%`** de daño.

#### 2.3 `lance` — Lanza del Augurio
* **Fórmulas por carga `c ∈ [0.22, 1.0]`** (tap rápido dispara `0.55`):
  * Daño: `52 × (0.65 + 1.45c) × damageMult × (1 + bonusProj × 0.28)` (`~34..109` base).
  * Velocidad: `740 × (0.76 + 0.42c) × projSpeedMult`.
  * Alcance: `(340 + 340c) × (1 + (projSpeedMult - 1) × 0.35)`.
  * Explosión: `round((84 + 48c) × (1 + bonusProj × 0.14))` px.
  * Acumulación de Hemorragia: `dmg × (1.25 + 0.75c)` (`+48%` en explosión / `+55%` eco).
  * `pierceLeft = 2 + bonusPierce + bonusProj`.
  * Crítico propio de Lanza: **`×1.45`**.
* **Ramas actuales (`WEAPON_TREES.lance`):**
  * **Rama A — `lance_volt` (Estocada Carmesí):** carga `×0.68` (`-32%` tiempo), **`×1.28` daño** y **`×1.28` Hemorragia**.
  * **Rama B — `lance_orbit` (Tridente del Augurio):** `radius × 1.28`, **`+2` perforación**, explosión **`×1.40`**.

#### 2.4 `katana` — Contrato Virtuoso
* **Escala con mejoras:**
  * `amount`: alcance `×(1 + amt × 0.24)`, arco `min(1.35π, 1.52 × (1 + amt × 0.18))`.
  * `projSpeed`: alcance `×(1 + (spdMult - 1) × 1.15)`.
  * `accuracy`: **`+9%` crítico por nivel**.
  * `homing`: micro-estocada al atacar (`lunge = 110 + homingRank × 48`).
  * `pierce > 0`: lanza onda cortante perforante (`65%` daño, `radius = 12 + amt × 3`, `life = 0.55 s`).
* **Ramas actuales (`WEAPON_TREES.katana`):**
  * **Rama A — `katana_counter` (Contragolpe):** romper al menos 1 bala carga `katanaCounterCharge = 1`; el siguiente tajo es **crítico garantizado** (`×1.45`).
  * **Rama B — `katana_crescent` (Media Luna):** onda cortante garantizada en cada tajo (`78%` daño, velocidad `×1.18`, `radius +5`, mínimo `3` perforación, `life: 0.85 s`).

#### 2.5 `pod` — Pod 9J
* **Escala con mejoras:**
  * `amount`: se convierte en **cadencia secuencial**: `interval = max(0.085, base / (1 + bonusProj × 0.45))`.
  * `accuracy`: **`+14%` hackeo por golpe por nivel**.
  * `homing`: giro perseguidor `4.8 + homingRank × 1.15` (rango `560 px`).
  * `pierce`: atraviesa enemigos y acumula hackeo en todos.
* **Ramas actuales (`WEAPON_TREES.pod`):**
  * **Rama A — `pod_overclock` (Sobrecarga Rápida):** hackeo **`×1.80`**, daño de Pod **`×1.18`**, además suma **`+0.08` a `damageMult` global** al elegirse.
  * **Rama B — `pod_swarm` (Ráfaga 9J):** **`+55%` divisor de cadencia** (apilable con `bonusProj`, suelo `0.085 s`), daño de Pod **`×1.20`**.

#### 2.6 `scarf` — Bufanda Real
* **Fórmulas base:**
  * `maxCharges = 5 + min(2, bonusProj)` (`5..7`, o `9` con *Juicio Carmesí*).
  * `perfectWindow = min(0.28, 0.16 + (1 - accuracyFactor) × 0.08)` (`+mod`).
  * `parryDuration = max(perfectWindow + 0.05, 0.25)` (`+0.05` con *Bastión*).
  * `whiffCooldown = max(0.28, 0.54 × clamp(fireRateMult, 0.55, 1.2))` | `blockCooldown = 0.30 s`.
  * `holdThreshold = max(0.18, 0.26 × clamp(fireRateMult, 0.6, 1.15))`.
  * **Parry Perfecto:** `iFrames = 0.34 s`, **reseteo instantáneo de CD**, `+1` carga (`+2` ante golpe pesado `>=35`), refleja balas (`friendly = true`, `×1.45` vel, `max(28, dmg × 1.8)`), empuje `300` + `0.4 s` stun melee.
  * **Bloqueo normal:** `iFrames = 0.22 s`, `CD = 0.30 s`, `+1` carga, empuje `180`.
  * **Liberación Real (`fireRoyalRelease`):** daño `(68 + (charges - 1) × 42) × damageMult × (isMax ? 1.45 : 1)`. Borra balas enemigas en el cono. Al máximo (`isMax`): rango `×1.24`, arco `×1.25`, `0.45 s` stun, empuje `380`, crítico garantizado si `isMax || charges >= 3`.
* **Ramas actuales (`WEAPON_TREES.scarf`):**
  * **Rama A — `scarf_bastion` (Guardia Eterna):** `+0.06 s` ventana perfecta, `+0.05 s` duración de parry, los bloqueos normales otorgan **`1.8 s` de escudo (`shieldTimer`)**.
  * **Rama B — `scarf_judgment` (Juicio Carmesí):** **`+2` Cargas Reales máximas**, arco **`+16%`**, daño por carga **`×1.30`** (`42 → 54.6`/carga).

#### 2.7 `saphyros` — Rifle Saphyros
* **Fórmulas base (`getSaphyrosSpec`):**
  * `magSize = max(1, 1 + bonusProj)` (`1 / 2 / 3` tiros antes de recargar) + daño **`+10%` por `bonusProj`**.
  * `maxCutLength = round(420 × (1 + (projSpeedMult - 1) × 1.12))` (mín. `90 px`).
  * `beamWidth = 20 × (1 + homingRank × 0.15)` (`×1.52` en Sobrecarga Óptica).
  * `perfectWindow`: centro `0.61`, semiancho base `0.11` (`0.50..0.72`), **`+0.0125` por nivel de `accuracy`** (límites `0.24..0.90`).
  * `accCritBonus = accuracyRank × 0.07` (`+7%` crítico/nv, hasta `+35%`).
  * `wallbangMult = 1 + bonusPierce × 0.25` (`+25%`/nv disparando a través de muros).
  * `chainBonusPerHit = bonusPierce × 0.12` (`+12%`/nv acumulativo por cada enemigo perforado).
  * `reloadDuration = max(0.62, 1.48 × effFireRate)` | `shotCycleDur = max(0.12, 0.25 × effFireRate)` | `jamPenalty = +0.62 s`.
  * **Sobrecarga Óptica (Recarga Perfecta):** **`×1.48` daño**, ancho `×1.52`, **`+25%` chance crítico** (o `100%` con *Relé*).
  * **Punta Crítica (`x1, y1`):** radio `clamp(vecLen × 0.18, 38, 62) px`. **Crítico garantizado** + conversión **1:1 sin tope**: `critMult = 1.5 + critChance`.
* **Ramas actuales (`WEAPON_TREES.saphyros`):**
  * **Rama A — `saphyros_twin` (Lente de Zafiro Gemelo):** eco cruzado en `X` a `0.24 s` (`62%` daño, longitud `×0.84` total, ancho `×0.85`) + semiancho de Recarga Perfecta **`×1.35`**.
  * **Rama B — `saphyros_relay` (Frecuencia de Relé):** línea quemada activa `0.75 s` (`24%` daño cada `0.16 s`), Recarga Perfecta garantiza **100% crítico** y longitud **`×1.35`**.

---

## 3. Catálogo de Habilidades (7)

| ID | Nombre | Zona / Desbloqueo | CD base | Efecto base real en código |
|---|---|---|---:|---|
| `dash` | **Impulso Vectorial** | Z1 · Inicial | `1.65 s` | Vel. `710 px/s`, `iFrames = 0.24 s + shieldDurBonus × 0.25`. Respeta `defCdMult || offCdMult`. |
| `railgun` | **Railgun Perforadora** | Z1 · Minijefe N1 | `9.0 s` | Haz `1450 px`, ancho ±`20 px`, daño **`150`** (`7.5 × 20`) × `damageMult × railDmgMult` (crítico garantizado), perfora enemigos y muros (`carveR: 19`). |
| `shield` | **Escudo Fase** | Z1 · 3 Núcleos de Fase | `5.5 s` | `shieldTimer = 0.95 s + shieldDurBonus`, `iFrames` igual, empuje `540 px/s`, destruye balas. |
| `flare` | **Bengala Sonora** | Z1 · 3 Bobinas Acústicas | `8.5 s` | Baliza `7.5 s + shieldDurBonus × 2`, radio `245 px` (ilumina y atrae disparos). |
| `greatsword` | **Tratado Virtuoso** | Z1 · 3 Filos Virtuosos | `11.0 s` | Carga libre `2.45 s × offCdMult`. Alcance `135..260 px`, arco `0.85π..1.20π`, corta balas. Daño diferido **`90..260`** (`(4.5 + 8.5c) × 20 × damageMult`), stun `0.32..0.85 s`, detonación `0.30..0.52 s` (crítico garantizado). |
| `emp` | **Pulso EMP** | Z2 · 3 Condensadores | `10.0 s` | Radio `320 px`, apaga lámparas (`275 px`), borra balas, stun `2.1 s` (`1.15 s` jefes), daño **`44`** (`2.2 × 20 × damageMult × railDmgMult`). |
| `chrono` | **Cronómetro** | Z3 · 3 Cristales `04:17` | `12.0 s` | Ralentiza el tiempo `3.6 s + shieldDurBonus × 1.5`. |

### Ramas Lunares actuales (`SKILL_TREES`)

| Habilidad | Rama A | Rama B |
|---|---|---|
| `dash` | **`dash_afterimage` (Estela Criogénica):** onda `112 px` (`33 × damageMult`), **`offCdMult × 0.80`**. | **`dash_phase` (Fase Deslizante):** vel. `840`, `iFrames: 0.44 s`, `dashPhaseTimer: 0.26 s` (borra balas), `shieldDurBonus +0.15`. |
| `railgun` | **`rail_wide` (Haz Espectral):** semiancho `32 px`, `carveR: 24`, daño **`×1.35`**. | **`rail_echo` (Haz Doble):** 2 haces paralelos (±`16 px`), **`offCdMult × 0.82`**. |
| `shield` | **`shield_nova` (Estallido de Fase):** onda `195 px`, daño **`44 × damageMult × railDmgMult`**, empuje `280`. | **`shield_reflect` (Espejo Cuántico):** `+0.45 s` escudo + `2.2 s` de `fireRateMult × 0.78`. |
| `flare` | **`flare_solar` (Bengala Incandescente):** radio `×1.40` (`343 px`), marca `isSolar: true`. | **`flare_double` (Baliza Gemela):** 2 bengalas a ±`22°`, **`offCdMult × 0.85`**. |
| `greatsword` | **`gs_shockwave` (Onda Virtuosa):** onda creciente perforante (`45%` daño, `620 px/s`, `pierce: 8`, `life: 0.95 s`). | **`gs_quick` (Templado Rápido):** carga `×0.68` (`-32%` tiempo), daño diferido **`×1.25`**. |
| `emp` | **`emp_overcharge` (Sobrecarga Táctica):** radio `×1.30` (`416 px`), daño **`×1.50`**, **`-1.5 s` CD** si golpea 3+ enemigos. | **`emp_mend` (Pulso Reparador):** cura **`+10 HP`** al aturdir (1 vez por sala). |
| `chrono` | **`chrono_warp` (Dilatación 04:17):** **`+1.4 s` duración**, `fireRateMult × 0.78` mientras dura. | **`chrono_shatter` (Fractura Temporal):** al terminar, explosión `260 px` que borra balas y hace **`64 × damageMult × railDmgMult`** (crítico garantizado). |

---

## 4. Mejoras Permanentes de la Escotilla (`PERMANENT_UPGRADES` — 16)

Sistema de créditos **1:1 Flores ↔ Fichas** (reembolso 100% gratis a Fichas). Todas tienen sprite `up_*` en `js/data/sprites/upgrades.js`.

| Key | Nombre | Máx. | Costes por nivel | Efecto real por nivel |
|---|---|---:|---|---|
| `accuracy` | Precisión Óptica | `5` | `2, 3, 5, 7, 9` | `-18.5%` dispersión/nv (`-8%` spread); Katana `+9%` crit; Pod `+14%` hack; Saphyros `+7%` crit + ventana dorada |
| `damage` | Potencia de Fuego | `5` | `3, 5, 8, 11, 15` | `+6%` daño/nv (máx. `+30%`) |
| `fireRate` | Cadencia Acelerada | `5` | `3, 5, 8, 11, 15` | `×0.95`/nv (máx. `0.774×` intervalo / `~+29%` cadencia) |
| `moveSpeed` | Propulsores Vectoriales | `4` | `2, 4, 6, 9` | `+8.5%` vel. vuelo/nv (máx. `+34%`) |
| `exploreSpeed` | Propulsores de Crucero | `4` | `2, 4, 7, 11` | `+6%` vel. fuera de combate/nv (máx. `+24%`) |
| `maxHp` | Integridad de Chasis | `4` | `4, 7, 11, 16` | `+20 HP`/nv (máx. `+80 HP`) |
| `skillCd` | Condensador Táctico | `5` | `3, 5, 8, 12, 16` | `×0.94`/nv (máx. `0.734×` CD / `-26.6%`) |
| `projSpeed` | Velocidad Balística | `4` | `2, 4, 6, 9` | `+9%` vel. y alcance/nv (Katana `+10%`; Saphyros vector más largo) |
| `pierce` | Perforación Cinética | `2` | `7, 14` | `+1` perf./nv (Katana onda; Saphyros `+25%` wallbang + `+12%` rampa/hit) |
| `amount` | Duplicador Balístico | `2` | `10, 19` | `+1` proy./nv (ver traducción única en Lanza/Katana/Pod/Bufanda/Saphyros) |
| `homing` | Sistema de Guiado | `4` | `8, 13, 19, 27` | `[0, 0.36, 0.70, 1.08, 1.48]`, `+12%` daño aliado/nv (Katana lunge; Saphyros ancho `+15%`/nv) |
| `armor` | Blindaje Reactivo | `3` | `3, 6, 10` | `-2` daño recibido/nv (mín. `4`), `+0.18 s` iFrames/nv + onda empuje |
| `startGold` | Reserva & Magnetismo | `4` | `2, 4, 6, 9` | `+15 Oro` inicial y `+12%` ganancia de Oro/nv |
| `light` | Óptica de Linterna | `4` | `2, 4, 7, 10` | Amplía halo `140..326 px` y cono `0.47..0.92` |
| `radar` | Radar de Pulso | `4` | `3, 6, 10, 15` | Perímetro `310 / 460 / 640 / 860 m` |
| `nightVision` | Omnivisión Táctica | `1` | `18` | Requiere `light 4/4` + `radar 4/4`. Quita oscuridad y revela enemigos |

---

## 5. Bendiciones y Sinergias Actuales (`js/data/builds.js`)

### 5.1 Rarezas y Probabilidades (`RARITIES` / `rollBoonChoices`)
* **Rarezas estándar** (peso total `100`): `COMÚN` (`54%`, `×1.00`), `RARO` (`30%`, `×1.38`), `ÉPICO` (`16%`, `×1.78`).
* **Orden de prioridad en `rollBoonChoices(run, weapon, count=3, rng, skill)`:**
  1. **Sinergia / Dúo:** `65%` de probabilidad si tienes ambas familias requeridas y no posees esa sinergia.
  2. **Rama de Arma (`hammer`):** `58%` de probabilidad si `run.weaponMod` es `null`.
  3. **Mejora Lunar (`lunar`):** `56%` de probabilidad si `equippedSkill` existe y `run.skillMod` es `null`.
  4. **Slots restantes:** `FAMILY_BOONS` barajados sin repetir ID.

### 5.2 Bendiciones de Familia (`FAMILY_BOONS` — solo 8 totales)

| Familia | ID | Nombre | Base | Valores C / R / É | Efecto real |
|---|---|---|---:|---|---|
| **VOLTAJE** | `volt_rate` | Sobrevoltaje | `16` | `16% / 22% / 28%` | `fireRateMult *= (1 - v/100)` + `voltChainRank += 1` |
| **VOLTAJE** | `volt_dmg` | Bobina de Arco | `18` | `18% / 25% / 32%` | `damageMult += v/100` + `voltChainRank += 1` |
| **CRIO LUNAR** | `cryo_cd` | Condensador Frío | `16` | `16% / 22% / 28%` | `offCdMult & defCdMult *= (1 - v/100)` |
| **CRIO LUNAR** | `cryo_spd` | Deslizamiento Lunar | `14` | `14% / 19% / 25%` | `moveSpeed × (1 + v/100)` + `projSpeedMult += (v × 0.8)/100` |
| **RUPTURA** | `rupt_hp` | Refuerzo de Casco | `20` | `20 / 30 / 40` | `maxHp += v` y cura `+v` |
| **RUPTURA** | `rupt_skill` | Núcleo Pesado | `24` | `24% / 33% / 43%` | `railDmgMult += v/100` + **`shieldDurBonus += 0.25`** + `gold += round(v × 0.7)` |
| **TIEMPO 04:17** | `time_crit` | Mirada 04:17 | `12` | `12% / 17% / 21%` | `critChance += v/100` + `projSpeedMult += 0.10` |
| **TIEMPO 04:17** | `time_echo` | Eco Crono | `12` | `12% / 17% / 21%` | `moveSpeed × (1 + v/100)` + `fireRateMult *= (1 - round(v × 1.18)/100)` |

### 5.3 Sinergias / Dúos (`SYNERGY_BOONS` — 6 totales)

| ID | Requisitos | Nombre | Efecto real |
|---|---|---|---|
| `syn_storm` | `volt + cryo` | **Tormenta Lunar** | `+28%` daño global, `-18%` cooldown |
| `syn_breaker` | `volt + ruptura` | **Impacto Fractura** | `+32%` daño global, `-15%` intervalo disparo |
| `syn_glacier` | `cryo + ruptura` | **Coraza Cero** | `+40 HP` máx (y cura `+40`), `+22%` daño |
| `syn_paradox` | `volt + tiempo` | **Paradoja Eléctrica** | `+20%` crit, `+1 voltChainRank`, `+18%` daño |
| `syn_overclock` | `cryo + tiempo` | **Pulso Congelado** | `-24%` cooldown, `-22%` intervalo disparo, `+15%` crit |
| `syn_eclipse` | `ruptura + tiempo` | **Eclipse 04:17** | `+30 HP` máx (y cura `+30`), `+24%` daño, `+15%` crit |

---

## 6. Otros Modificadores Activos (Obsequios, Invernadero, Dificultad y Pactos)

### 6.1 Obsequios Comunes (`js/data/common-gifts.js` — máx. `3` buffs activos al iniciar intento)
| ID | Nombre | Buff | Coste Oro / Flores |
|---|---|---|---:|
| `cafe_lunar` | Café Lunar | `+10%` velocidad | `26` / `3` |
| `estrella_papel` | Estrella de Papel | `+8%` crit | `28` / `3` |
| `broche_luna` | Broche Lunar | `+6 s` escudo inicial | `30` / `4` |
| `bufanda_tejida` | Bufandita Tejida | `+20 HP` máx | `30` / `4` |
| `termo_tibio` | Termo del Relicario | `+25 Oro` inicial | `24` / `3` |
| `brujula_rota` | Brújula Obstinada | `+180 m` radar | `24` / `3` |
| `cinta_casette` | Casete Gastado | `-12%` intervalo disparo | `28` / `3` |
| `galleta_estrella` | Galleta Estelar | `+10%` daño | `26` / `3` |
| `dado_marfil` | Dado de Marfil | `+22%` ganancia Oro | `28` / `3` |
| `frasco_luciernaga` | Frasco de Luciérnagas | `+95 px` halo luz | `26` / `3` |
| `pluma_zafiro` | Pluma de Zafiro | `-14%` cooldown | `30` / `4` |
| `campanita_plata` | Campanita de Plata | `+0.35 s` iFrames | `28` / `3` |
| `nota_doblada` | Nota Sellada | `+15%` vel. proyectil | `24` / `3` |
| `peine_ambar` | Peine de Ámbar | `+3` armadura | `26` / `3` |
| `llavero_nave` | Llavero Mini-Nave | `+1` perforación | `32` / `4` |
| `canica_nebula` | Canica Nébulosa | `+12%` daño aliado | `30` / `4` |

### 6.2 Bendiciones de Refugio / Invernadero
* **Pétalo Lunar:** `+5.5 s` de escudo inicial (`shieldTimer`).
* **Bendición Aurora (Invernadero):** `+25 Oro` inicial.
* **Bendición Eclipse (Invernadero):** `+6.0 s` de escudo inicial.
* **Soborno (`bribeActive`):** `damageMult × 1.25`.

### 6.3 Dificultad (`js/data/difficulty.js`) y Pactos (`js/data/pacts.js`)
* **Fácil:** `0.72×` HP enemigo (`0.70×` jefes), `0.88×` velocidad enemiga, `0.65×` daño recibido, `+0.35 s` iFrames, `+15%` luz, `0.90×` tienda, `+20%` drop de corazones.
* **Normal:** `1.00×` en todo.
* **Difícil:** `1.30×` HP enemigo (`1.25×` jefes), `1.14×` velocidad enemiga, `1.35×` daño recibido, `-0.08 s` iFrames, `-10%` luz, `1.15×` tienda, **`+25%` botín**, `+1` enemigo/oleada.
* **Pactos (apilables):** *Coraza* (`+25%` HP, Calor `+1`), *Protocolo* (`+16%` vel. enemiga, Calor `+1`), *Penumbra* (`-18%` luz / `+0.04` oscuridad, Calor `+1`), *Tarifa* (`+35%` tienda, Calor `+1`), *Vigilancia Élite* (`+1` enemigo / `+15%` HP jefes, Calor `+2`). Cada punto de Calor suma **`+15%` botín**.

---

## 7. Hallazgos y Discrepancias Reales para Corregir en el Rework

1. **Tope oculto de `voltChainRank`:** en [`damage-and-loot.js`](js/gameplay/combat/damage-and-loot.js), el salto eléctrico está limitado a `Math.min(2, chainRank)` — acumular 3+ de Voltaje no da saltos extra.
2. **Textos desalineados con código:**
   * `saphyros_relay` dice **`+40%` longitud**, pero el código aplica **`×1.35` (`+35%`)**.
   * `scarf_bastion` dice *"devuelven ondas al atacante"*, pero el código en bloqueo normal otorga escudo `1.8 s` y empuje (sin onda dañina).
   * `shield_reflect` y `chrono_warp` dicen **`+25%` cadencia**, pero `fireRateMult *= 0.78` equivale a **`~+28.2%` cadencia real**.
   * `rupt_skill` (Núcleo Pesado) oculta en su texto que también otorga **`+0.25 s` `shieldDurBonus`**.
   * `flare_solar` marca `isSolar: true` en `activeFlares`; verificar si conviene un pulso visual/daño más agresivo al reworkear habilidades.
3. **Código heredado sin usar:** `BOONS_CATALOG` sigue presente en [`catalog.js`](js/data/catalog.js) junto al sistema real `FAMILY_BOONS` de [`builds.js`](js/data/builds.js).
4. **Techo bajo de progresión:** hoy solo existen `8` boons de familia, `1` slot de arma (`2` ramas) y `1` slot lunar (`2` ramas). Al separar el rework en **Bendiciones de Saphy (Raíz → Amplificador → Dúo)** + **Bendiciones de la Luna (3 tiers)** + **Módulos de Arma (`1 Estilo A/B/C + 2 Módulos combinables`)**, además de sus sprites `16×16` propios, el salto en profundidad y rejugabilidad será enorme.
5. **Atención al balance de `Saphyros` y `Bufanda Real`:** al añadir módulos combinables, vigilar especialmente la **Punta Crítica 1:1 sin tope** de *Saphyros* y las **cargas máximas** de *Bufanda Real* para que no borren jefes instantáneamente.

---

## 8. Vida de Enemigos, Jefes y Escalado de Dificultad (Referencia de Balance)

> Extraído directamente de [`js/data/enemies-config.js`](js/data/enemies-config.js), [`js/gameplay/combat/spawning.js`](js/gameplay/combat/spawning.js), [`js/gameplay/chess-boss.js`](js/gameplay/chess-boss.js), [`js/gameplay/theater/princess.js`](js/gameplay/theater/princess.js), [`js/gameplay/reality-enemies.js`](js/gameplay/reality-enemies.js), [`js/gameplay/reality/flow.js`](js/gameplay/reality/flow.js) y [`js/gameplay/deux-boss/constants.js`](js/gameplay/deux-boss/constants.js).  
> Todos los valores base corresponden a **Normal (`1.00×`)** sin Pactos (`pactHpMult = 1`, `pactBossHpMult = 1`).

### 8.1 Fórmulas de Escalado por Zona / Nivel
* **Base común Zona 1:** `baseHp = round(72.5 × roomScale × cfg.hpMult × pactHpMult)` donde `roomScale = 1 + (room - 1) × 0.18 + (floor - 1) × 0.55` (`72.5 = 2.5 × 1.45 × 20`).
  * `N1`: `1.00×` (`73`) · `N2`: `1.18×` (`86`) · `N3`: `1.36×` (`99`) · `N4`: `1.54×` (`112`) · `N5`: `1.72×` (`125`).
* **Minijefes Zona 1:** `round((13 + room × 3.6) × 1.5 × 20 × pactBossHpMult)` (`~498..930 HP`).
* **Élite de Monolito:** `round((9.5 + room × 2.5) × 1.35 × 20 × pactBossHpMult)` (`~324..594 HP`).
* **Base Zona 2 (Teatro):** `getTheaterEnemyBaseHp(act, waveIdx) = round(124.7 × actMult × (1 + waveIdx × 0.085))`:
  * **Acto 1 (`1.24×`):** `155 HP` (oleada 0) → `~181 HP` (oleada 2).
  * **Acto 2 (`1.62×`):** `202 HP` (oleada 0) → `~236 HP` (oleada 2).
  * **Acto 3 (`2.12×`):** `264 HP` (oleada 0) → `~309 HP` (oleada 2).
* **Base Zona 3 (La Realidad):** `getRealityEnemyBaseHp(part)`:
  * **Parte 1:** `390 HP` · **Parte 2:** `485 HP` · **Parte 3:** `600 HP`.
  * **Élite de Pilar:** **`2.6×`** la base (`1,014` / `1,261` / `1,560 HP`).
* **Multiplicador de daño recibido del jugador (`getZoneDamageMult(floor, room)`):**
  * **Z1:** `1.00 / 1.10 / 1.20 / 1.30 / 1.40×`
  * **Z2:** `1.60 / 1.70 / 1.80×`
  * **Z3:** `2.10 / 2.45 / 2.85×`

---

### 8.2 Tabla de Enemigos Comunes (HP en Normal)

#### Zona 1 — El Tablero (`N1 → N5`)
| ID | Nombre | `hpMult` | N1 | N3 | N5 | Fácil N5 (`×0.72`) | Difícil N5 (`×1.30`) |
|---|---|---:|---:|---:|---:|---:|---:|
| `mg_drone` | Interceptor (Brecha) | `0.80` | `58` | `79` | `100` | `72` | `130` |
| `chess_pawn` | Peón de Asalto | `0.92` | `67` | `91` | `115` | `83` | `149` |
| `chess_bishop` | Alfil de Fase | `1.05` | `76` | `104` | `131` | `94` | `170` |
| `chess_knight` | Caballo Saltador | `1.25` | `91` | `123` | `156` | `112` | `203` |
| `chess_rook` | Torre Blindada | `1.80` | `131` | `177` | `224` | `162` | `292` |

#### Zona 2 — El Gran Teatro (oleada 0 de cada Acto)
| ID | Nombre | `hpMult` | Acto 1 | Acto 2 | Acto 3 | Fácil máx (`×0.72`) | Difícil máx (`×1.30`) |
|---|---|---:|---:|---:|---:|---:|---:|
| `theater_sprite` | Hada de Papel | `0.85` | `132` | — | — | `95` | `171` |
| `theater_lantern` | Farol de Escena | `0.95` | `147` | — | — | `106` | `191` |
| `theater_puppet` | Títere de Madera | `1.00` | `155` | — | — | `111` | `201` |
| `theater_bush` | Arbusto con Ruedas | `1.32` | `204` | — | — | `147` | `265` |
| `theater_jester` | Bufón de Resorte | `1.15` | — | `232` | — | `167` | `302` |
| `theater_actor` | Eco de Tramoya | `1.30` | — | `263` | — | `189` | `341` |
| `theater_cello` | Violonchelo Viviente | `1.40` | — | `283` | — | `204` | `368` |
| `theater_guard` | Guardia de Hojalata | `1.50` | — | `303` | — | `218` | `394` |
| `theater_swan` | Cisne de Papel | `1.25` | — | — | `330` | `238` | `429` |
| `theater_chandelier` | Candelabro Caído | `1.65` | — | — | `436` | `314` | `567` |

#### Zona 3 — La Realidad (`P1 / P2 / P3`)
| ID | Nombre | `hpMult` | P1 | P2 | P3 | Fácil P3 (`×0.72`) | Difícil P3 (`×1.30`) |
|---|---|---:|---:|---:|---:|---:|---:|
| `pilot_pod` | Eco de Pod | `0.78` | `304` | `378` | `468` | `337` | `608` |
| `pilot_sniper` | Tirador Railgun | `0.92` | `359` | `446` | `552` | `397` | `718` |
| `pilot_blade` | Interceptador | `0.96` | `374` | `466` | `576` | `415` | `749` |
| `pilot_assault` | Chasis de Asalto | `1.00` | `390` | `485` | `600` | `432` | `780` |
| `pilot_mortar` | Artillería Mortero | `1.25` | `488` | `606` | `750` | `540` | `975` |
| `pilot_bastion` | Bastión Blindado | `1.55` | `605` | `752` | `930` | `670` | `1,209` |

---

### 8.3 Minijefes, Élites y Jefes de Campaña (HP por Dificultad)

> **Nota:** en `theater_princess`, `deux_boss` y `chess_boss` el multiplicador de dificultad (`bossHpMult`) y `pactBossHpMult` se aplican sobre la vida base. La Princesa además sube `×1.15` en revanchas (`theaterCleared = true`).

| Zona | Jefe / Minijefe | Normal (`1.00×`) | Fácil (`0.70×`) | Difícil (`1.25×`) | Difícil + Vigilancia Élite (`×1.4375`) | Notas mecánicas |
|---|---|---:|---:|---:|---:|---|
| Z1 | Minijefe (`N1` → `N5`) | `498` → `930` | `349` → `651` | `623` → `1,163` | `716` → `1,337` | Torre/Caballo/Alfil Real según nivel |
| Z1 | Élite Monolito (`N1` → `N5`) | `324` → `594` | `227` → `416` | `405` → `743` | `466` → `854` | `1` en oleada 1, `2` en oleada 2 |
| Z1 | **El Rey del Tablero (F1)** | **`3,300`** | `2,310` | `4,125` | `4,744` | `165 × 20` (Z2+ fallback: `4,300`) |
| Z1 | **La Reina del Tablero (F2)** | **`4,200`** | `2,940` | `5,250` | `6,038` | `210 × 20` — Total Z1: **`7,500 HP`** |
| Z2 | **La Princesa (Núcleo)** | **`2,350`** | `1,645` | `2,938` | `3,378` | `×1.15` (`2,703`) tras 1.ª derrota; reducción si ambos brazos viven |
| Z2 | **Brazos de Princesa (c/u ×2)** | **`820`** (×2) | `574` | `1,025` | `1,179` | Total Z2 inicial: **`3,990 HP`** (`+` regeneración/cisnes) |
| Z3 | **Élite de Pilar (`P1 / P2 / P3`)** | `1,014` / `1,261` / `1,560` | `710` / `883` / `1,092` | `1,268` / `1,576` / `1,950` | `1,458` / `1,813` / `2,243` | `2.6×` vida base de la Parte |
| Z3 | **DEUX — Fase 1** | **`13,500`** | `9,450` | `16,875` | `19,406` | `DEUX_P1_HP` (buffado ×3 desde `4,500`) |
| Z3 | **DEUX — Fase 2** | **`26,000`** | `18,200` | `32,500` | `37,375` | `DEUX_P2_HP` — Total Deux: **`39,500 HP`** |
| Final | **APHYN (Normal / Verdad)** *(temp.)* | `3,760` / `4,960` | `2,632` / `3,472` | `4,700` / `6,200` | `5,405` / `7,130` | `188` / `248 × 20` (pendiente batalla final real) |

---

### 8.4 Escalado Combinado de Dificultad y Pactos (Resumen Rápido)

| Escenario | HP Común | HP Jefe | Vel. enemiga | Daño recibido | iFrames | Luz | Tienda | Botín | Extra/oleada |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **Fácil** | `0.72×` | `0.70×` | `0.88×` | `0.65×` | `+0.35 s` | `1.15×` | `0.90×` | `1.00×` | `+0` |
| **Normal** | `1.00×` | `1.00×` | `1.00×` | `1.00×` | `+0.00 s` | `1.00×` | `1.00×` | `1.00×` | `+0` |
| **Difícil** | `1.30×` | `1.25×` | `1.14×` | `1.35×` | `-0.08 s` | `0.90×` | `1.15×` | `1.25×` | `+1` |
| **Normal + Todos los Pactos (Calor 6)** | `1.25×` | `1.15×` | `1.16×` | `1.00×` | `+0.00 s` | `0.82×` | `1.35×` | `1.90×` | `+1` |
| **Difícil + Todos los Pactos (Calor 6)** | **`1.625×`** | **`1.438×`** | **`1.322×`** | `1.35×` | `-0.08 s` | `0.738×` | **`1.553×`** | **`2.375×`** | **`+2`** |

### 8.5 Diagnóstico Rápido de Curva para el Rework de Builds
* **Zona 1 (`7,500 HP` jefe) vs Zona 2 (`3,990 HP` jefe):** La Princesa tiene casi **la mitad de vida bruta** que el Rey+Reina de Z1, compensado parcialmente por el escudo de sus brazos (pero un arma penetrante o `Saphyros` / `Katana` / `Bufanda Real` puede derretirla rápido en el rework).
* **Zona 3 (`39,500 HP` Deux):** Salto de **`5.3×`** respecto a Z1 y **`9.9×`** respecto a Z2 — aquí es donde los **3 pilares del rework** (Saphy + Luna + Módulos) brillan, pero conviene cuidar que el DPS en Zona 1–2 no se dispare demasiado y que *Aphyn* reciba una curva acorde cuando se haga su batalla final.
* **Umbrales de Hemorragia vs Jefes:** en `Deux` (`13,500–26,000 HP`), el tope de **`460`** hace que *Lanza* detone Hemorragia rapidísimo en Z3 comparado con Z1 (`460` vs `3,300 HP`).
* **Hackeo de `Pod 9J`:** en Zona 3 (`390–930 HP` → resistencia `585–1,395`), el Pod necesita `21–50` dardos sin mejoras de `accuracy` o `pod_overclock` — conviene revisar esa escalabilidad en el rework.

---

## 9. Actualización vigente — Niveles `5D` y `6` (`v0.6.0+`)

> Las secciones `1–8` conservan la línea base histórica de `v5.0`. Esta sección resume el estado **real actual** en código tras completar `N5F`, `N5C`, `N5D` y **`Nivel 6` (`6A–6D`)**.

### 9.1 Reparto final `4 × 1B` vs. `4 × 2B`

| Control | Arma | `M1` | `M2` (clic derecho / botón táctil `B`) | Notas |
|---|---|---|---|---|
| **`1B`** | `Pulso Estándar` | Ráfaga equilibrada | Habilidad auxiliar (`6` módulos `M2`) | Base inicial |
| **`1B`** | `Lanza del Augurio` | Tridente de carga + Hemorragia | Habilidad auxiliar | `procCoeff` escalado por carga |
| **`1B`** | `Contrato Virtuoso` | Tajo rompe-balas en cono | Habilidad auxiliar | Reclasificada a `1B` en `6B` |
| **`1B`** | `Pod 9J` | Dardos perseguidores + Hackeo | Habilidad auxiliar | Resistencia `sqrt` escalada |
| **`2B`** | `Escopeta de Fragmentos` | Abanico de `5` fragmentos | **«Culatazo»** (`2.4 s` CD, `28` daño base, empuje `360`, rompe balas) | Bloquea `M2` auxiliar |
| **`2B`** | `Bufanda Real` | **Barrido de Seda** (`0` cargas) / **Liberación Real** (`> 0` cargas) | **Parry Real** (reseteo CD en Parry Perfecto, refleja balas) | `M1`/`M2` separados en `6B` |
| **`2B`** | `Rifle Saphyros` | Vector óptico / **Haloshot** (si hay monedas) | **«Haloshot»** (sin CD, `10` Oro/moneda, máx. `5`, vida **`2.0 s`**) | Tiro inicial remoto de Saphyniel sin daño; solo daña la salida de la última moneda, crítico garantizado `×(1 + 0.45n)`, **`301` clips de voz** (`26` propios `sp_halo_*`) |
| **`2B`** | `Interceptor MK. 02-B` | Minigun rotativa (`6` dmg, `0.072 s`, `procCoeff: 0.24`, `A.PHEM`) | **«Viraje 02-B»** (`3.2 s` CD; cerca = giro `180°` + cámara lenta; lejos = camuflaje `3.2 s` + `+55%` emboscada) | Única `1/1` (`Módulo Interceptor MK. 02-B` en M3R Z3) |

### 9.2 `Paso` global y `Sobrepeso` archivada
* **`Paso` (`ESPACIO` / `SHIFT` en PC · `BOTÓN PASO` en móvil · `doubleTapDpadDash` opcional apagado por defecto):** desacoplado por completo de `SKILLS_REGISTRY` (quedan `6` habilidades auxiliares `M2` y `6` pedestales en la Armería). `SKILL_CONSTELLATIONS.dash` sigue activa como **«Constelación de Paso»** (`dash_phase` y `dash_afterimage` dentro de `tryGlobalDash()`).
* **`Sobrepeso` archivada (`6B`):** ya no cae en cofres élite ni dispara habilidades ocultas; el sprite `chip_sobrepeso` permanece conservado para referencia futura. Los `8` adaptadores raros (`RARE_CONVERSION_MODULES`) solo desbloquean la `3.ª` ranura de taller y tienen sus etiquetas `1B`/`2B` alineadas.
* **Señales UI (`6C–6D`):** `#hud-skill-chip` marca `SELLADA 2B` en armas `2B`, los pedestales de habilidades muestran `EN RESERVA (2B)`, el botón móvil `B` refleja `CULATAZO` / `PARRY` / `HALOSHOT` / `VIRAJE`, y el Códice muestra `1B`/`2B` + **Constelación de Paso (`SIEMPRE ACTIVA`)**.

### 9.3 Curva final de jefes (`N5D`)
* **Zona 1 — Rey + Reina:** **`6,000 HP`** (`2,600 + 3,400`; `floor > 1`: `3,400 + 4,400`).
* **Zona 2 — La Princesa:** **`9,200 HP`** (`5,600` núcleo + `2 × 1,800` brazos).
* **Zona 3 — Élites de Pilar (`×3.4`):** `1,326 / 1,649 / 2,040 HP`.
* **Zona 3 — Deux:** **`32,000 HP`** (`11,500` F1 + `20,500` F2; `SAN-TIER 67` calibrado a `11,500`).
* **Aphyn (temporal):** **`18,000 HP`** (Normal) / **`26,000 HP`** (Verdad).


