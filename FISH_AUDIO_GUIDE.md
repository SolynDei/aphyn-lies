# Guía Oficial de Fish Audio — *APHYN LIES*

> Referencia rápida y reproducible para generar todas las voces del juego usando la API de **Fish Audio**, manteniendo un timbre consistente, tiempos exactos y filtros unificados.

---

## 1. Configuración y Clave API (`.env` — Nunca en Git)

La clave se guarda **únicamente** en `c:\Projectos\aphyn-lies\.env` (archivo ya listado en `.gitignore`):

```env
FISH_API_KEY=tu_clave_aqui
FISH_VOICE_SAPHY_ES=04383cde44f34e1897fd98c979dfd641
FISH_VOICE_APHYN_ES=43c78b77c7684c8e844d892e3e579446
FISH_VOICE_DEUX_ES=bc567d7134b44d3fb65e640648b91fcc
FISH_VOICE_SAPHY_JP=0089dce5fefb4c6ba9b9f2f0debe1ddc
# Archivadas / respaldo:
FISH_VOICE_APHYN_ES_ARCHIVED=355b19676a8f467383cfa297b781ec57
FISH_VOICE_DEUX_ES_OLD=7bec75f9c8854170a42e37d19cfbac05
```

- **Nunca** pegues ni imprimas `FISH_API_KEY` dentro de archivos `.js`, `.md`, commits ni capturas.
- Al leer `.env` en Node.js desde Windows, quita siempre un posible BOM UTF-8: `fs.readFileSync(".env", "utf8").replace(/^\uFEFF/, "")`.

---

## 2. Endpoint, Modelo y Voces Elegidas

- **Endpoint TTS:** `POST https://api.fish.audio/v1/tts`
- **Headers:**
  - `Authorization: Bearer <FISH_API_KEY>`
  - `Content-Type: application/json`
  - `model: s3-pro-free` *(fallback automático en scripts: `s3-pro` → `s2.1-pro`)*
- **Body JSON:**
  ```json
  {
    "text": "[calm] Escuadrón, la señal de video cayó hace tres minutos.",
    "reference_id": "43c78b77c7684c8e844d892e3e579446",
    "format": "mp3",
    "mp3_bitrate": 128
  }
  ```
- **Español LATAM (activas — recast v4.4):**
  - **Saphyniel:** **`Furina · Papasoaa`** (`04383cde44f34e1897fd98c979dfd641`, `ES`, Femenina, Joven, clara y nítida — siempre serena, suave y contenida).
  - **Aphyn (Instancia 01):** **`Kindred Lamb`** (`43c78b77c7684c8e844d892e3e579446`, `ES`, Femenina, Joven — *anterior voz de Saphyniel*; guiño canónico: el tráiler conserva su voz original como narración de Aphyn).
  - **Deux (`MK-02`):** **`Choso · Yulieth Lua`** (`bc567d7134b44d3fb65e640648b91fcc`, `ES`, Masculina, grave/veterana, protectora; reemplaza a `Meliodas · Renzo` con selector local).
  - **Archivada:** `momo ayase · Gabs` (`355b19676a8f467383cfa297b781ec57`).
  - **Japonés (referencia/pruebas):** **`落ち着いた女性`** (`0089dce5fefb4c6ba9b9f2f0debe1ddc`, `JA`, Femenina, Joven).
- **Buscar nuevas voces:** `GET https://api.fish.audio/model?title=<nombre>` con `Authorization: Bearer <FISH_API_KEY>`.

---

## 3. Reglas de Guion y Etiquetas para `s3-pro-free`

1. **Bloques continuos en lugar de frases sueltas:** cuando un personaje habla varias líneas seguidas sin interrupción, mándalas en **una sola llamada TTS unidas con comas (`,`)** para conservar un único tono emocional y sin cortes robóticos.
2. **Evita `...` y `—` en el texto enviado al TTS:** provocan pausas irregulares. Usa comas (`,`), puntos (`.`) o signos de pregunta/exclamación (`¿?`, `¡!`). En los subtítulos dentro del juego sí puedes mostrar `«…»` o puntos.
3. **Una sola etiqueta emocional al inicio del bloque** (en inglés entre corchetes; `s3-pro-free` no las lee en voz alta):
   - `[soft]`, `[whispering]`, `[calm]`, `[sad]`, `[serious]`, `[worried]` *(evitar `[urgent]` salvo clímax extremos como `central_s3_abort`).*
4. **Dirección vocal canónica de Saphyniel (MUY IMPORTANTE):**
   - Saphyniel es **mayoritariamente tranquila, serena, suave y contenida** incluso en momentos de peligro.
   - En escenas íntimas o de rescate (ej. `capsule_wakeup_echo.mp3` y `rescue_signal.mp3`), **no** uses filtro de radio fuerte, `asoftclip`, ni subidas de ganancia en `1450 Hz`: usa el **perfil B (Voz Seca)** a **`1.0×`** y deja que el eco etéreo (`ConvolverNode` `2.4 s` + delay `0.38 s` en Web Audio) haga la atmósfera.
5. **Una sola frase visible por vez en pantalla:** en `dialogue.js`, usa `voiceReplaceSegments: true` + `voiceSegments: [{ t, end, text, portrait }]` medidos sobre las pausas RMS reales del MP3 final.
6. **Respaldo de crudos sin filtro:** guarda siempre los MP3 recién bajados fuera del repo en `C:\Projectos\saphy-voice-local\outputs\` para poder reajustar velocidad (`atempo`) o EQ sin volver a gastar créditos.

---

## 4. Perfiles de Post-Procesado con `ffmpeg`

### A) Radio Lunar (Enlace Central, rescate `1-1`, comunicaciones)
Velocidad típica: **`1.0×`** para aperturas tranquilas (`central_s1_block`), **`1.08×–1.28×`** para tensión/urgencia.

```text
silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.03,
areverse,
silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.05,
areverse,
atempo=1.08,
highpass=f=320,
lowpass=f=3150,
equalizer=f=1450:t=q:w=1.2:g=3.6,
acompressor=threshold=-20dB:ratio=3.5:attack=4:release=70,
asoftclip=type=tanh,
loudnorm=I=-13.2:TP=-1.5:LRA=10,
alimiter=limit=0.92
```
Salida recomendada: **`-ac 1 -ar 44100 -b:a 96k`** (mono `96 kbps`, ultra ligero).
- **Regla global de mezcla (v4.3):** **todas** las voces (`squad/`, `prologue/`, `story/`, `deux/`) llevan **`volume=0.90` (-10%)** y una **entrada suave progresiva** al inicio (`volume='min(1,0.22+0.78*(t/0.65))':eval=frame`, o `0.55 s` en Deux/eco seco) para evitar ataques bruscos.
- **Saphyniel por pantalla / radio:** filtro de radio del prólogo (`highpass=280`, `lowpass=3600`, `1450 Hz +2.6 dB`) + **aire angelical** (`3150 Hz +2.3 dB`) + **eco leve** (`aecho=0.86:0.74:125|265:0.18|0.10`, sin `asoftclip` áspero).
- **Saphyniel en persona (`first_pasillo`, `chess_aftermath_intro`):** ancho completo cálido (`120–8800 Hz`) + aire angelical (`5200 Hz +2.1 dB`) + eco leve (`aecho=0.88:0.76:130|280:0.16|0.09`).
- **Deux (`Choso · Yulieth Lua`):** **voz limpia + solo eco** — sin cambio de pitch, sin `tremolo`, sin distorsión, sin estática y sin peine metálico; solo `highpass 90 Hz`, `lowpass 9000 Hz`, compresión suave (`2.4:1`), eco amplio (`aecho=0.86:0.74:155|320:0.22|0.11`), `loudnorm -14.0`, entrada suave (`0.40 s`) y `-10%` (`volume=0.90`).
- **Aphyn (`Kindred Lamb`):** **núcleo lunar etéreo** — pitch sutil `0.955×` (compensado con `atempo=1.0471`), cuerpo cálido (`240 Hz +2.4 dB`), aire cristalino (`4200 Hz +1.6 dB`), eco de cúpula (`165|360 ms`, `0.22|0.12`), sin estática de radio, `-10%` (`volume=0.90`) y entrada suave (`0.60 s`).
- *Variante urgente (`s3_abort`, `rescue_signal`):* mantener suavidad serena (sin saturación agresiva).

### B) Voz Seca para Eco Etéreo (`capsule_wakeup_echo.mp3`)
**NO** quemes eco ni reverb en el MP3: la reverb (`ConvolverNode` de `2.4 s`) y el delay suave (`0.38 s`) se aplican en tiempo real con **Web Audio API** para mantener las sílabas limpias.

```text
silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.04,
areverse,
silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.08,
areverse,
highpass=f=140,
lowpass=f=7600,
acompressor=threshold=-22dB:ratio=2.4:attack=8:release=110,
loudnorm=I=-14.5:TP=-2.0:LRA=11,
alimiter=limit=0.90
```

### C) Medir pausas exactas por RMS (para `voiceSegments`)
```powershell
python -c "import subprocess,array,math
p='assets/audio/voice/squad/central_s1_block.mp3'
raw=subprocess.check_output(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','1','-ar','10000','-'])
a=array.array('f'); a.frombytes(raw); w=300; dips=[]; in_d=False; st=0
for i in range(0,len(a)-w,w):
 r=math.sqrt(sum(x*x for x in a[i:i+w])/w)
 if r<0.04 and not in_d: in_d=True; st=i
 elif r>=0.04 and in_d:
  in_d=False; d=(i-st)/10000
  if d>=0.08: dips.append(f'{st/10000:.2f}-{i/10000:.2f}({d:.2f}s)')
print('dur=', f'{len(a)/10000:.2f}s', 'dips:', ', '.join(dips))"
```

---

## 5. Estructura de Carpetas de Voz

- **`assets/audio/voice/squad/`** *(Parte 1 — `Escuadrón 04:17`, 4 bloques continuos):*
  - `central_s1_block.mp3` (`21.54 s`, `1.0×`)
  - `central_t23_part1.mp3` (`4.29 s`, `1.24×`)
  - `central_t23_part2.mp3` (`9.12 s`, `1.22×`)
  - `central_s3_abort.mp3` (`5.52 s`, `1.28×`)
- **`assets/audio/voice/prologue/`** *(Parte 2 — `00-B`, `1-1` y `Refugio`):*
  - `capsule_wakeup_echo.mp3` *(seca `1.0×`; eco etéreo aplicado en Web Audio)*
  - `rescue_signal.mp3` *(seca `1.0×`, suave y serena — «No te asustes, ya te tengo.»; eco etéreo aplicado en Web Audio)*
  - `attempt1_echo.mp3` *(seca `1.0×`, susurro suave tras 1ª muerte — «Un descenso más, ya casi abro el canal.»; eco etéreo en Web Audio)*
  - `monitoring_wakeup_calm.mp3` *(consola suave `1.0×` al abrirse la compuerta oeste — «Ya logré abrir la compuerta oeste…»)*
  - `refugio_first_line.mp3` *(respaldo de consola suave `1.0×`)*

---

## 6. Checklist Antes de Subir Nuevos Audios

- [ ] Escuchar cada MP3 generado para confirmar que **no** leyó etiquetas entre corchetes y que la emoción coincide.
- [ ] Verificar que `ffprobe` reporte la duración exacta y reflejarla en `voiceDurationSec`.
- [ ] Mantener **fallback limpio** en código: si un MP3 falta, la escena continúa con blip/subtítulo sin bloquearse ni lanzar errores.
- [ ] Confirmar con `git status` que `.env` y cualquier carpeta temporal `outputs/` no entren al commit.
