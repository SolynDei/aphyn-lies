# Contexto Completo del Prólogo Cinemático — «Escuadrón 04:17» (*APHYN LIES*)

> Documento actualizado tras rehacer el doblaje en **4 bloques continuos enlazados con comas (español LATAM)** con **`Kindred Lamb`** (`Fish Audio s3-pro-free`) y caja de diálogo **persistente estilo visual novel** (sin aparecer/desaparecer entre frases).

---

## 1. Premisa y Reglas Estrictas de Spoilers

- **Cuándo ocurre:** en el pasado (`04:15:00 AM → 04:17:00 AM`), justo antes del despertar en **Almacén `00-B`**.
- **Voz de mando:** **`ENLACE CENTRAL // RELICARIO`** — siempre en **`SOLO AUDIO`**, **silueta totalmente negra**, aviso **`SIN SEÑAL DE VIDEO`**.
- **Prohibido en `Escuadrón 04:17`:** mostrar `Saphyniel`, `Aphyn` *(excepto el título final `APHYN LIES`)* o `Deux` en texto/UI.
- **Guiño secreto de lore:** la unidad **`02`** usa el sprite real de **`Deux` (`0.72×`)** en librea azulada limpia (`squadBlue`), sin nombrarlo.
- **Regla de doblaje aplicada:** **4 tomas continuas** (una por bloque ininterrumpido, usando comas `,` en vez de clips sueltos para conservar un solo tono emocional), **1 sola frase visible por vez** dentro de la misma caja VN persistente (`voiceReplaceSegments: true`), **sin `...` ni `—`**, velocidad **`1.22×–1.28×`**, filtro de radio lunar (`320–3150 Hz`, compresor + soft-clip + `loudnorm`), mono **`96 kbps`**.
- **Copia limpia (sin filtro ni velocidad):** guardada fuera del repo en `C:\Projectos\saphy-voice-local\outputs\fish_raw_es_v2\`.

---

## 2. Escuadrón `01–04` (Sprites Reales, Librea Azul Limpia)

| Unidad | Rol | Sprite | Arma / comportamiento |
| :--- | :--- | :--- | :--- |
| **`01`** | Escudo | `pilot_bastion` (`squadBlue`) | Barrera hexagonal cian (bloquea proyectiles) + pulsos dobles. |
| **`02`** *(Jugador)* | Protagonista | `deux_boss` (`squadBlue`, `0.72×`) | Pulso + Impulso (`SHIFT`/Clic Der) + breve inclinación (`nod`). |
| **`03`** | Railgun | `pilot_sniper` (`squadBlue`) | Telégrafo láser → rayo perforante que remata últimos drones. |
| **`04`** | Artillero | `pilot_assault` (`squadBlue`) | Ráfagas rápidas de 3–5 proyectiles. |

---

## 3. Banda Sonora (`squad_prologue_theme.mp3`, `175.98 s` / `02:56`)

- **Audio activo:** `00:00.0 → 02:55.6` (`-15.5 LUFS`, ducking automático bajo voces reales).
- **Hitos clave:** piano solo (`00:00–00:32`), respiro `-41.3 dB` (`00:33–00:34`), cajita de música (`00:35`), súper velocidad (`00:52–01:00.5`), corte de silencio (`01:11.5–01:15`), pausa vítrea `04:16 AM` (`01:15–01:39`), solo violín/chelo (`01:39–02:02`), silencio `04:17:00` (`02:02.0`), *build* (`02:03–02:06`), **pico máximo `-8.6 dB` (`02:08.0`)**, sello polar `0.0 dB` (`02:30.0`), ascenso continuo al espacio (`02:35.0`), estrella fugaz (`02:39.5`), **`APHYN LIES`** (`02:41.5–02:53.8`), píxel cian de `02` (`02:53.8–02:55.6`).

---

## 4. Los 4 Bloques Continuos de Voz (Español LATAM — `Kindred Lamb`, `447 KB` total, `14` frases separadas)

| Ventana VN | Archivo (`assets/audio/voice/squad/`) | Dur. | Frases mostradas en la misma caja persistente | Tono |
| :--- | :--- | :---: | :--- | :--- |
| `00:07.8–00:31.6` | `central_s1_block.mp3` | `22.69 s` *(1.0×)* | **7 frases** consecutivas (`Escuadrón…` → `…por si algo sale mal.`) | `[calm]` |
| `01:16.2–01:20.7` | `central_t23_part1.mp3` | `3.99 s` | 2 frases (`Perdí la señal de la Tierra.` → `La antena principal…`) | `[worried]` |
| `01:20.7–01:24.4` | *(dron synth `UNIDAD 03`)* | `3.70 s` | «¿04:16 ya? Esa luz en la compuerta no es la baliza.» *(sin cerrar caja)* | `U-03` |
| `01:24.4–01:35.3` | `central_t23_part2.mp3` | `9.56 s` | 3 frases (`El núcleo rechazó…` → `…no quiero perder a nadie.`) | `[sad]` |
| `01:51.5–01:57.7` | `central_s3_abort.mp3` | `5.15 s` | 2 frases (`¡Aborten el turno…!` → `¡Repito, aborten…!`) | `[urgent]` |

- **Caja persistente estilo Visual Novel:** solo se abre **3 veces** en todo el prólogo (`00:09.0`, `01:16.2` y `01:51.5`). Durante `01:16.2 → 01:35.3` cambia **`Central → U-03 → Central`** sin cerrarse ni parpadear.
- **3 cruces críticos garantizados:**
  1. `s1_block` cierra en **`00:31.6`** (termina de hablar en `00:30.49`, aire limpio antes del respiro `00:33–00:34` y caja de música `00:35.0`).
  2. `t23_part2` cierra en **`01:35.3`** (`3.7 s` antes del solo de violín en `01:39.0`).
  3. `s3_abort` cierra en **`01:57.7`** (deja espacio al `nod` de `02` en `119.3–121.8` antes del tic `04:17:00 AM` en **`02:02.0`**).

---

## 5. Continuidad con Parte 2 (`Almacén 00-B` → Refugio)

- Corregido en [prologue.js](file:///c:/Projectos/aphyn-lies/js/dialogue/story/prologue.js#L168): **`Aphyl` → `Aphyn`** (preserva intacto el anagrama **`APHYN LIES`**).
- **`CÁPSULA U-02`** se conserva como guiño intencional hacia **`02`**.

---

## 6. Arquitectura Modular Actual (`js/gameplay/squad-prologue/`)

- [config.js](file:///c:/Projectos/aphyn-lies/js/gameplay/squad-prologue/config.js) (`197` lín.) · [dialogue.js](file:///c:/Projectos/aphyn-lies/js/gameplay/squad-prologue/dialogue.js) (4 bloques continuos / 14 frases) · [audio.js](file:///c:/Projectos/aphyn-lies/js/gameplay/squad-prologue/audio.js) (`396` lín.) · [cinematics.js](file:///c:/Projectos/aphyn-lies/js/gameplay/squad-prologue/cinematics.js) (`217` lín.)
- [index.js](file:///c:/Projectos/aphyn-lies/js/gameplay/squad-prologue/index.js) (`437` lín.) · [combat.js](file:///c:/Projectos/aphyn-lies/js/gameplay/squad-prologue/combat.js) (`486` lín.) · [pem-sequence.js](file:///c:/Projectos/aphyn-lies/js/gameplay/squad-prologue/pem-sequence.js) (`104` lín.) · [ui-snapshot.js](file:///c:/Projectos/aphyn-lies/js/gameplay/squad-prologue/ui-snapshot.js) (`90` lín.)
- [pixel-art.js](file:///c:/Projectos/aphyn-lies/js/gameplay/squad-prologue/pixel-art.js) (`312` lín.) + `art/` ([earth-and-moon.js](file:///c:/Projectos/aphyn-lies/js/gameplay/squad-prologue/art/earth-and-moon.js), [bunker.js](file:///c:/Projectos/aphyn-lies/js/gameplay/squad-prologue/art/bunker.js), [pem-fx.js](file:///c:/Projectos/aphyn-lies/js/gameplay/squad-prologue/art/pem-fx.js))
- Tests: [squad-prologue.test.mjs](file:///c:/Projectos/aphyn-lies/tests/squad-prologue.test.mjs)
