// Saphyros Signature Rifle — Complete Voiced Callout Bank (275 clips, separate from story/ & reactions/)
// Features 31 categories, multi-trigger `triggers: [...]` routing for ALL 56 references (short & iconic!),
// priority tiers (1..5), shuffle-bag anti-repeat decks & adaptive cooldowns in saphyros-director.js.
// 100% DOM-free.

export const SAPHYROS_VOICE_CATEGORIES = [
    { id: "fire",           label: "Disparo / Trazado",         priority: 1, cdSec: 15.0, chance: 0.12, desc: "Disparo estándar (frecuencia baja para no saturar)." },
    { id: "idle_shot",      label: "Disparo al aire (limpia)",  priority: 1, cdSec: 14.0, chance: 0.42, desc: "Disparar al suelo o vacío cuando ya no hay enemigos." },
    { id: "perfect",        label: "Recarga perfecta",          priority: 2, cdSec: 7.0,  chance: 0.38, desc: "Clic exacto dentro de la franja dorada." },
    { id: "streak_2",       label: "Racha ×2",                  priority: 3, cdSec: 4.5,  chance: 0.78, desc: "2 recargas perfectas seguidas." },
    { id: "streak_3",       label: "Racha ×3",                  priority: 4, cdSec: 4.0,  chance: 0.90, desc: "3 recargas perfectas seguidas." },
    { id: "streak_4",       label: "Racha ×4",                  priority: 5, cdSec: 3.0,  chance: 1.00, desc: "4 recargas perfectas seguidas." },
    { id: "streak_5",       label: "Racha ×5+",                 priority: 5, cdSec: 3.5,  chance: 1.00, desc: "5 o más recargas perfectas seguidas." },
    { id: "jam",            label: "Fallo / Atasco",            priority: 2, cdSec: 7.5,  chance: 0.52, desc: "Clic anticipado antes de la franja dorada." },
    { id: "jam_redemption", label: "Redención tras atasco",     priority: 3, cdSec: 6.5,  chance: 0.85, desc: "Recarga perfecta justo después de un atasco." },
    { id: "wallbang",       label: "A través de pared",         priority: 3, cdSec: 7.5,  chance: 0.68, desc: "Impacto o baja atravesando un muro sólido." },
    { id: "tip_crit",       label: "Punta Crítica",             priority: 4, cdSec: 5.5,  chance: 0.76, desc: "Impacto dentro del radio dorado final (x1, y1)." },
    { id: "tip_streak",     label: "Racha de Punta Crítica",    priority: 5, cdSec: 4.5,  chance: 0.92, desc: "2 o más disparos seguidos acertando la punta." },
    { id: "long_shot",      label: "Tiro lejano",               priority: 3, cdSec: 7.5,  chance: 0.68, desc: "Impacto con vector largo (>= 360 px)." },
    { id: "close_range",    label: "A quemarropa",              priority: 4, cdSec: 7.5,  chance: 0.78, desc: "Disparo sobre enemigo muy cerca de la nave (< 95 px)." },
    { id: "clutch_save",    label: "Salvada crítica",           priority: 5, cdSec: 8.5,  chance: 0.95, desc: "Baja cuando la nave tiene <= 30% de vida." },
    { id: "overkill",       label: "Exceso de daño (Overkill)", priority: 3, cdSec: 8.0,  chance: 0.66, desc: "Baja infligiendo >= 2x la vida restante." },
    { id: "boss_kill",      label: "Remate de jefe / élite",    priority: 5, cdSec: 6.0,  chance: 1.00, desc: "Golpe de gracia a un minijefe o jefe." },
    { id: "multi_2",        label: "Doble baja",                priority: 4, cdSec: 4.0,  chance: 0.92, desc: "2 enemigos abatidos en un solo corte." },
    { id: "multi_3",        label: "Triple baja",               priority: 4, cdSec: 3.0,  chance: 1.00, desc: "3 enemigos abatidos en un solo corte." },
    { id: "multi_4",        label: "Cuádruple baja",            priority: 5, cdSec: 2.5,  chance: 1.00, desc: "4 enemigos abatidos en un solo corte." },
    { id: "multi_5",        label: "5+ / Sala limpia",          priority: 5, cdSec: 2.5,  chance: 1.00, desc: "5 o más bajas en un corte o limpieza final." },
    { id: "elite",          label: "Baja élite / Escudo roto",  priority: 4, cdSec: 6.5,  chance: 0.84, desc: "Eliminación de minijefe, élite o Bastion con escudo." },
    { id: "miss",           label: "Línea vacía",               priority: 1, cdSec: 12.5, chance: 0.30, desc: "Corte lanzado sin impactar enemigos." },
    { id: "cancel",         label: "Apuntado largo / Cancelado",priority: 1, cdSec: 13.0, chance: 0.34, desc: "Mantener el vector 3.5s+ o soltar/cancelar." },
    { id: "overcharge",     label: "Sobrecarga Óptica",         priority: 3, cdSec: 8.5,  chance: 0.48, desc: "Disparo con recarga perfecta impactando." },
    { id: "evo",            label: "Evoluciones",               priority: 3, cdSec: 8.5,  chance: 0.58, desc: "Eco cruzado (Zafiro Gemelo) o Frecuencia de Relé." },
    { id: "lore",           label: "Lore Relicario y vínculo",  priority: 3, cdSec: 16.0, chance: 0.38, desc: "Mantenimiento lunar, M3R, lámparas y afinidad." },
    { id: "boss_princess",  label: "Jefe · La Princesa",        priority: 5, cdSec: 999,  chance: 1.00, desc: "Una vez por combate al golpear a La Princesa." },
    { id: "boss_deux",      label: "Jefe · Deux",               priority: 5, cdSec: 999,  chance: 1.00, desc: "Una vez por combate al golpear a Deux." },
    { id: "haloshot_coin",  label: "Haloshot · Lanzar moneda",  priority: 2, cdSec: 7.5,  chance: 0.42, desc: "Lanzar moneda dorada (M2 · 10 de Oro)." },
    { id: "haloshot_hit",   label: "Haloshot · Rebote (×1–2)",  priority: 4, cdSec: 4.5,  chance: 0.85, desc: "Impacto de Haloshot rebotando en 1–2 monedas." },
    { id: "haloshot_chain", label: "Haloshot · Cadena (×3–5)",  priority: 5, cdSec: 3.5,  chance: 1.00, desc: "Impacto encadenando 3–5 monedas doradas." },
    { id: "haloshot_broke", label: "Haloshot · Sin oro",        priority: 3, cdSec: 8.0,  chance: 0.72, desc: "Intentar lanzar moneda con menos de 10 de Oro." },
    { id: "ref",            label: "Referencias emblemáticas",  priority: 4, cdSec: 18.0, chance: 0.22, desc: "Guiños cortos y largos integrados en múltiples categorías." },
    { id: "legendary_ref",  label: "Referencias legendarias",   priority: 5, cdSec: 26.0, chance: 0.26, desc: "Guiños míticos de Valorant, LoL, anime y cultura geek." }
];

export const SAPHYROS_VOICE_CAT_MAP = Object.fromEntries(SAPHYROS_VOICE_CATEGORIES.map((c) => [c.id, c]));

const clip = (id, cat, text, tts, durSec = 1.5, extra = {}) => {
    const triggers = Array.isArray(extra.triggers) ? extra.triggers : (extra.when ? [extra.when] : null);
    return {
        id,
        cat,
        src: `assets/audio/voice/saphyros/${id}.mp3`,
        text,
        tts,
        durSec,
        priority: extra.priority ?? SAPHYROS_VOICE_CAT_MAP[cat]?.priority ?? 2,
        tag: extra.tag || null,
        when: extra.when || (triggers ? triggers[0] : null),
        triggers,
        minAff: extra.minAff ?? 0
    };
};

export const SAPHYROS_VOICE_CLIPS = [
    // 1. Disparo normal / Trazado (18)
    clip("sp_fire_1",  "fire", "Va.", "[calm] Va.", 0.71),
    clip("sp_fire_2",  "fire", "Fuego.", "[calm] Fuego.", 0.83),
    clip("sp_fire_3",  "fire", "Línea.", "[calm] Línea.", 0.83),
    clip("sp_fire_4",  "fire", "Ahí va.", "[soft] Ahí va.", 1.00),
    clip("sp_fire_5",  "fire", "Enviado.", "[calm] Enviado.", 0.86),
    clip("sp_fire_6",  "fire", "Cortando.", "[serious] Cortando.", 0.89),
    clip("sp_fire_7",  "fire", "Trazado.", "[calm] Trazado.", 0.99),
    clip("sp_fire_8",  "fire", "Tomado.", "[soft] Tomado.", 0.83),
    clip("sp_fire_9",  "fire", "Lista.", "[calm] Lista.", 0.82),
    clip("sp_fire_10", "fire", "Pasa.", "[soft] Pasa.", 0.79),
    clip("sp_fire_11", "fire", "Ahí.", "[calm] Ahí.", 0.72),
    clip("sp_fire_12", "fire", "Corte.", "[serious] Corte.", 0.72),
    clip("sp_fire_13", "fire", "Cero.", "[calm] Cero.", 0.80),
    clip("sp_fire_14", "fire", "Disparo.", "[calm] Disparo.", 0.94),
    clip("sp_fire_15", "fire", "Sale.", "[soft] Sale.", 0.81),
    clip("sp_fire_16", "fire", "Fijo.", "[calm] Fijo.", 0.80),
    clip("sp_fire_17", "fire", "Vectores.", "[calm] Vectores.", 1.09),
    clip("sp_fire_18", "fire", "Mío.", "[soft] Mío.", 0.89),

    // 2. Recarga perfecta (18)
    clip("sp_perf_1",  "perfect", "¡Clavada!", "[happy] ¡Clavada!", 1.17),
    clip("sp_perf_2",  "perfect", "Limpia.", "[soft] Limpia.", 0.92),
    clip("sp_perf_3",  "perfect", "Exacta.", "[calm] Exacta.", 1.01),
    clip("sp_perf_4",  "perfect", "Afinada.", "[soft] Afinada.", 1.16),
    clip("sp_perf_5",  "perfect", "En punto.", "[calm] En punto.", 0.99),
    clip("sp_perf_6",  "perfect", "¡Hermosa!", "[happy] ¡Hermosa!", 1.32),
    clip("sp_perf_7",  "perfect", "Impecable.", "[calm] Impecable.", 1.20),
    clip("sp_perf_8",  "perfect", "Qué ritmo.", "[soft] Qué ritmo.", 1.30),
    clip("sp_perf_9",  "perfect", "Al hilo.", "[calm] Al hilo.", 0.87),
    clip("sp_perf_10", "perfect", "Brillante.", "[happy] Brillante.", 1.20),
    clip("sp_perf_11", "perfect", "Fina.", "[soft] Fina.", 0.91),
    clip("sp_perf_12", "perfect", "Cerrada.", "[calm] Cerrada.", 0.95),
    clip("sp_perf_13", "perfect", "Seda.", "[soft] Seda.", 0.96),
    clip("sp_perf_14", "perfect", "De libro.", "[calm] De libro.", 1.00),
    clip("sp_perf_15", "perfect", "A oído.", "[happy] A oído.", 1.03),
    clip("sp_perf_16", "perfect", "¡Sí!", "[excited] ¡Sí!", 1.07),
    clip("sp_perf_17", "perfect", "Sin margen.", "[serious] Sin margen.", 1.31),
    clip("sp_perf_18", "perfect", "¡Qué limpia!", "[happy] ¡Qué limpia!", 1.35),

    // 3. Rachas de recargas perfectas (20)
    clip("sp_str2_1", "streak_2", "Dos.", "[calm] Dos.", 0.80),
    clip("sp_str2_2", "streak_2", "Otra igual.", "[soft] Otra igual.", 1.21),
    clip("sp_str2_3", "streak_2", "Vas fino.", "[happy] Vas fino.", 1.31),
    clip("sp_str2_4", "streak_2", "Doble ritmo.", "[calm] Doble ritmo.", 1.16),
    clip("sp_str2_5", "streak_2", "Otra limpia.", "[happy] Otra limpia.", 1.27),

    clip("sp_str3_1", "streak_3", "¡Tres seguidas!", "[happy] ¡Tres seguidas!", 1.47),
    clip("sp_str3_2", "streak_3", "No paras.", "[soft] No paras.", 1.38),
    clip("sp_str3_3", "streak_3", "Qué pulso.", "[happy] Qué pulso.", 1.27),
    clip("sp_str3_4", "streak_3", "Tres limpias.", "[happy] Tres limpias.", 1.37),
    clip("sp_str3_5", "streak_3", "¡Qué oído!", "[excited] ¡Qué oído!", 1.28),

    clip("sp_str4_1", "streak_4", "¡Cuatro!", "[happy] ¡Cuatro!", 0.99),
    clip("sp_str4_2", "streak_4", "Ni parpadeas.", "[soft] Ni parpadeas.", 1.52),
    clip("sp_str4_3", "streak_4", "Qué oído.", "[happy] Qué oído.", 1.14),
    clip("sp_str4_4", "streak_4", "Cuatro al hilo.", "[happy] Cuatro al hilo.", 1.40),
    clip("sp_str4_5", "streak_4", "Sigue así.", "[soft] Sigue así.", 1.10),

    clip("sp_str5_1", "streak_5", "¡Imparable!", "[excited] ¡Imparable!", 1.33),
    clip("sp_str5_2", "streak_5", "Sin margen de error.", "[serious] Sin margen de error.", 1.65),
    clip("sp_str5_3", "streak_5", "Qué precisión, piloto.", "[happy] Qué precisión, piloto.", 1.86),
    clip("sp_str5_4", "streak_5", "¡Deja respirar!", "[happy] ¡Deja respirar!", 1.58),
    clip("sp_str5_5", "streak_5", "Pulso perfecto.", "[calm] Pulso perfecto.", 1.47),

    // 4. Falla de recarga / Atasco (11)
    clip("sp_jam_1",  "jam", "Ups.", "[soft] Ups.", 0.77),
    clip("sp_jam_2",  "jam", "¡Muy pronto!", "[surprised] ¡Muy pronto!", 1.28),
    clip("sp_jam_3",  "jam", "Calma.", "[calm] Calma.", 0.98),
    clip("sp_jam_4",  "jam", "Tranquilo.", "[soft] Tranquilo.", 1.17),
    clip("sp_jam_5",  "jam", "Casi.", "[soft] Casi.", 0.81),
    clip("sp_jam_6",  "jam", "¡Mi lente!", "[surprised] ¡Mi lente!", 1.07),
    clip("sp_jam_7",  "jam", "Espera al cerrojo.", "[calm] Espera al cerrojo.", 1.39),
    clip("sp_jam_8",  "jam", "Respira.", "[soft] Respira.", 1.19),
    clip("sp_jam_9",  "jam", "¡Quieto!", "[surprised] ¡Quieto!", 0.84),
    clip("sp_jam_10", "jam", "Dedo rápido.", "[soft] Dedo rápido.", 1.19),
    clip("sp_jam_11", "jam", "Se calentó.", "[calm] Se calentó.", 1.18),

    // 4B. Redención tras atasco (6)
    clip("sp_jr_1", "jam_redemption", "Así me gusta.", "[happy] Así me gusta.", 1.41),
    clip("sp_jr_2", "jam_redemption", "Redención.", "[calm] Redención.", 1.12),
    clip("sp_jr_3", "jam_redemption", "Volvemos al ritmo.", "[soft] Volvemos al ritmo.", 1.49),
    clip("sp_jr_4", "jam_redemption", "Perdonado.", "[happy] Perdonado.", 1.09),
    clip("sp_jr_5", "jam_redemption", "Eso sí.", "[soft] Eso sí.", 1.01),
    clip("sp_jr_6", "jam_redemption", "Ahora sí escuchaste.", "[happy] Ahora sí escuchaste.", 1.81),

    // 5. Wallbang — a través de paredes (14)
    clip("sp_wb_1",  "wallbang", "¿Cuál pared?", "[happy] ¿Cuál pared?", 1.00),
    clip("sp_wb_2",  "wallbang", "Atravesado.", "[calm] Atravesado.", 1.19),
    clip("sp_wb_3",  "wallbang", "Muro ignorado. Siguiente.", "[serious] Muro ignorado. Siguiente.", 1.97),
    clip("sp_wb_4",  "wallbang", "Puro vidrio.", "[soft] Puro vidrio.", 1.21),
    clip("sp_wb_5",  "wallbang", "¿Cobertura? No aquí.", "[happy] ¿Cobertura? No aquí.", 2.01),
    clip("sp_wb_6",  "wallbang", "Derechito.", "[happy] Derechito.", 1.14),
    clip("sp_wb_7",  "wallbang", "Qué ángulo.", "[soft] Qué ángulo.", 1.31),
    clip("sp_wb_8",  "wallbang", "Ni se enteró.", "[soft] Ni se enteró.", 1.30),
    clip("sp_wb_9",  "wallbang", "Blindaje de papel.", "[happy] Blindaje de papel.", 1.70),
    clip("sp_wb_10", "wallbang", "Sin permisos.", "[calm] Sin permisos.", 1.26),
    clip("sp_wb_11", "wallbang", "Toc-toc.", "[happy] Toc-toc.", 0.99),
    clip("sp_wb_12", "wallbang", "¿Escondido?", "[soft] ¿Escondido?", 1.17),
    clip("sp_wb_13", "wallbang", "Hasta allá.", "[calm] Hasta allá.", 1.04),
    clip("sp_wb_14", "wallbang", "¿Eso era un muro?", "[happy] ¿Eso era un muro?", 1.51),

    // 5B. Punta Crítica (14)
    clip("sp_tc_1",  "tip_crit", "¡Punta!", "[excited] ¡Punta!", 1.04),
    clip("sp_tc_2",  "tip_crit", "En el píxel.", "[happy] En el píxel.", 1.25),
    clip("sp_tc_3",  "tip_crit", "Quirúrgico.", "[serious] Quirúrgico.", 1.12),
    clip("sp_tc_4",  "tip_crit", "Justo ahí.", "[soft] Justo ahí.", 1.15),
    clip("sp_tc_5",  "tip_crit", "Centro limpio.", "[calm] Centro limpio.", 1.36),
    clip("sp_tc_6",  "tip_crit", "Clavado en la mira.", "[happy] Clavado en la mira.", 1.55),
    clip("sp_tc_7",  "tip_crit", "Punto dulce.", "[soft] Punto dulce.", 1.28),
    clip("sp_tc_8",  "tip_crit", "Bisturí.", "[calm] Bisturí.", 0.93),
    clip("sp_tc_9",  "tip_crit", "Ni un milímetro.", "[serious] Ni un milímetro.", 1.65),
    clip("sp_tc_10", "tip_crit", "Máximo corte.", "[excited] Máximo corte.", 1.61),
    clip("sp_tc_11", "tip_crit", "¡Qué punta!", "[happy] ¡Qué punta!", 1.22),
    clip("sp_tc_12", "tip_crit", "Al núcleo.", "[calm] Al núcleo.", 0.99),
    clip("sp_tc_13", "tip_crit", "Milimétrico.", "[soft] Milimétrico.", 1.36),
    clip("sp_tc_14", "tip_crit", "Exacto en el borde.", "[happy] Exacto en el borde.", 1.83),

    // 5C. Racha de Punta Crítica (6)
    clip("sp_ts_1", "tip_streak", "Otra en la punta.", "[happy] Otra en la punta.", 1.39),
    clip("sp_ts_2", "tip_streak", "¿Tienes regla en la mira?", "[happy] ¿Tienes regla en la mira?", 1.69),
    clip("sp_ts_3", "tip_streak", "Tres de bisturí.", "[excited] Tres de bisturí.", 1.33),
    clip("sp_ts_4", "tip_streak", "No fallas una punta.", "[soft] No fallas una punta.", 1.75),
    clip("sp_ts_5", "tip_streak", "Qué mano tan firme.", "[happy] Qué mano tan firme.", 1.73),
    clip("sp_ts_6", "tip_streak", "Racha quirúrgica.", "[serious] Racha quirúrgica.", 1.52),

    // 5D. Tiro lejano (8)
    clip("sp_ls_1", "long_shot", "Desde otra órbita.", "[happy] Desde otra órbita.", 1.77),
    clip("sp_ls_2", "long_shot", "Qué distancia.", "[calm] Qué distancia.", 1.42),
    clip("sp_ls_3", "long_shot", "Ni te vio venir.", "[soft] Ni te vio venir.", 1.49),
    clip("sp_ls_4", "long_shot", "De punta a punta.", "[happy] De punta a punta.", 1.73),
    clip("sp_ls_5", "long_shot", "Qué postal.", "[soft] Qué postal.", 1.26),
    clip("sp_ls_6", "long_shot", "Correo exprés.", "[happy] Correo exprés.", 1.50),
    clip("sp_ls_7", "long_shot", "Lejos, pero limpio.", "[calm] Lejos, pero limpio.", 1.90),
    clip("sp_ls_8", "long_shot", "Alcance lunar.", "[serious] Alcance lunar.", 1.48),

    // 5E. A quemarropa (8)
    clip("sp_cr_1", "close_range", "¡Demasiado cerca!", "[surprised] ¡Demasiado cerca!", 1.59),
    clip("sp_cr_2", "close_range", "¡Atrás!", "[serious] ¡Atrás!", 0.95),
    clip("sp_cr_3", "close_range", "No me hagas disparar a tus pies.", "[surprised] No me hagas disparar a tus pies.", 2.17),
    clip("sp_cr_4", "close_range", "¡Qué susto!", "[surprised] ¡Qué susto!", 1.18),
    clip("sp_cr_5", "close_range", "Espacio personal.", "[calm] Espacio personal.", 1.67),
    clip("sp_cr_6", "close_range", "Eso rozó tu chasis.", "[soft] Eso rozó tu chasis.", 1.90),
    clip("sp_cr_7", "close_range", "¡Cuidado ahí!", "[surprised] ¡Cuidado ahí!", 1.14),
    clip("sp_cr_8", "close_range", "Aléjate un paso.", "[serious] Aléjate un paso.", 1.45),

    // 5F. Salvada crítica — HP <= 30% (8)
    clip("sp_cs_1", "clutch_save", "¡Por un pelo!", "[excited] ¡Por un pelo!", 1.45),
    clip("sp_cs_2", "clutch_save", "Te tengo, piloto.", "[soft] Te tengo, piloto.", 1.39),
    clip("sp_cs_3", "clutch_save", "Respira… ya cayó.", "[soft] Respira… ya cayó.", 2.16),
    clip("sp_cs_4", "clutch_save", "No te rindas ahora.", "[serious] No te rindas ahora.", 1.61),
    clip("sp_cs_5", "clutch_save", "Aquí sigo contigo.", "[soft] Aquí sigo contigo.", 1.62),
    clip("sp_cs_6", "clutch_save", "Cubierto.", "[calm] Cubierto.", 0.91),
    clip("sp_cs_7", "clutch_save", "Por poco.", "[soft] Por poco.", 1.18),
    clip("sp_cs_8", "clutch_save", "¡Aguanta!", "[excited] ¡Aguanta!", 1.17),

    // 5G. Overkill — daño >= 2x vida restante (8)
    clip("sp_ok_1", "overkill", "…Creo que me pasé.", "[soft] …Creo que me pasé.", 1.46),
    clip("sp_ok_2", "overkill", "¿Y el enemigo?", "[happy] ¿Y el enemigo?", 1.16),
    clip("sp_ok_3", "overkill", "Exageración aprobada.", "[calm] Exageración aprobada.", 1.83),
    clip("sp_ok_4", "overkill", "Vaporizado.", "[serious] Vaporizado.", 1.30),
    clip("sp_ok_5", "overkill", "Ni polvo quedó.", "[soft] Ni polvo quedó.", 1.43),
    clip("sp_ok_6", "overkill", "¿No era demasiado?", "[soft] ¿No era demasiado?", 1.55),
    clip("sp_ok_7", "overkill", "Borrado.", "[calm] Borrado.", 0.92),
    clip("sp_ok_8", "overkill", "Sobra lente.", "[happy] Sobra lente.", 1.34),

    // 5H. Remate de jefe / minijefe (6)
    clip("sp_bk_1", "boss_kill", "Función terminada.", "[calm] Función terminada.", 1.53),
    clip("sp_bk_2", "boss_kill", "Telón abajo.", "[soft] Telón abajo.", 1.23),
    clip("sp_bk_3", "boss_kill", "Uno grande menos.", "[happy] Uno grande menos.", 1.81),
    clip("sp_bk_4", "boss_kill", "Objetivo neutralizado.", "[serious] Objetivo neutralizado.", 1.75),
    clip("sp_bk_5", "boss_kill", "Lo logramos.", "[happy] Lo logramos.", 1.37),
    clip("sp_bk_6", "boss_kill", "Menos ruido en el sector.", "[soft] Menos ruido en el sector.", 1.84),

    // 5I. Disparar al aire con sala limpia (6)
    clip("sp_id_1", "idle_shot", "Ya no hay nada.", "[calm] Ya no hay nada.", 1.21),
    clip("sp_id_2", "idle_shot", "M3R cobra las baldosas.", "[soft] M3R cobra las baldosas.", 3.02),
    clip("sp_id_3", "idle_shot", "¿Practicando?", "[soft] ¿Practicando?", 1.16),
    clip("sp_id_4", "idle_shot", "Pobre suelo.", "[soft] Pobre suelo.", 1.38),
    clip("sp_id_5", "idle_shot", "Sin objetivos.", "[calm] Sin objetivos.", 1.37),
    clip("sp_id_6", "idle_shot", "Ahorra lente.", "[soft] Ahorra lente.", 1.32),

    // 6. Colaterales y múltiples bajas (22)
    clip("sp_m2_1", "multi_2", "¡Doble!", "[happy] ¡Doble!", 1.11),
    clip("sp_m2_2", "multi_2", "Colateral.", "[calm] Colateral.", 1.00),
    clip("sp_m2_3", "multi_2", "Dos por uno.", "[happy] Dos por uno.", 1.34),
    clip("sp_m2_4", "multi_2", "Alineados.", "[soft] Alineados.", 1.27),
    clip("sp_m2_5", "multi_2", "Par perfecto.", "[happy] Par perfecto.", 1.40),
    clip("sp_m2_6", "multi_2", "Juntos caen.", "[calm] Juntos caen.", 1.34),

    clip("sp_m3_1", "multi_3", "¡Triple!", "[excited] ¡Triple!", 1.16),
    clip("sp_m3_2", "multi_3", "¡Qué fila!", "[happy] ¡Qué fila!", 1.33),
    clip("sp_m3_3", "multi_3", "Tres menos.", "[calm] Tres menos.", 1.19),
    clip("sp_m3_4", "multi_3", "¡Esto es arte!", "[happy] ¡Esto es arte!", 1.78),
    clip("sp_m3_5", "multi_3", "¡Tres en fila!", "[excited] ¡Tres en fila!", 1.57),
    clip("sp_m3_6", "multi_3", "Limpio y rápido.", "[calm] Limpio y rápido.", 1.65),

    clip("sp_m4_1", "multi_4", "¡Cuádruple!", "[excited] ¡Cuádruple!", 1.26),
    clip("sp_m4_2", "multi_4", "Cuatro de un trazo.", "[happy] Cuatro de un trazo.", 1.50),
    clip("sp_m4_3", "multi_4", "Impresionante.", "[happy] Impresionante.", 1.71),
    clip("sp_m4_4", "multi_4", "¡Cuatro menos!", "[excited] ¡Cuatro menos!", 1.50),
    clip("sp_m4_5", "multi_4", "¡Brutal!", "[excited] ¡Brutal!", 1.34),

    clip("sp_m5_1", "multi_5", "¡Limpieza total!", "[excited] ¡Limpieza total!", 1.76),
    clip("sp_m5_2", "multi_5", "Con uno bastó.", "[happy] Con uno bastó.", 1.39),
    clip("sp_m5_3", "multi_5", "¿Y el resto?", "[soft] ¿Y el resto?", 1.07),
    clip("sp_m5_4", "multi_5", "Sala despejada.", "[calm] Sala despejada.", 1.37),
    clip("sp_m5_5", "multi_5", "¡Ni uno en pie!", "[excited] ¡Ni uno en pie!", 1.54),

    // 7. Baja élite / Escudo roto (6)
    clip("sp_el_1", "elite", "Apagado.", "[calm] Apagado.", 0.95),
    clip("sp_el_2", "elite", "Blindaje fuera.", "[serious] Blindaje fuera.", 1.45),
    clip("sp_el_3", "elite", "¡Roto!", "[happy] ¡Roto!", 1.04),
    clip("sp_el_4", "elite", "Desconectado.", "[calm] Desconectado.", 1.15),
    clip("sp_el_5", "elite", "Silencio.", "[soft] Silencio.", 1.11),
    clip("sp_el_6", "elite", "Pesado fuera.", "[serious] Pesado fuera.", 1.37),

    // 8. Línea vacía / Tiro fallado (9)
    clip("sp_miss_1", "miss", "…Aire.", "[soft] …Aire.", 0.97),
    clip("sp_miss_2", "miss", "¿Al polvo?", "[soft] ¿Al polvo?", 1.11),
    clip("sp_miss_3", "miss", "Pobre pared.", "[soft] Pobre pared.", 1.29),
    clip("sp_miss_4", "miss", "¿Calibrando?", "[calm] ¿Calibrando?", 1.06),
    clip("sp_miss_5", "miss", "Solo eco.", "[soft] Solo eco.", 1.21),
    clip("sp_miss_6", "miss", "No vi nada.", "[soft] No vi nada.", 1.12),
    clip("sp_miss_7", "miss", "Solo polvo lunar.", "[soft] Solo polvo lunar.", 1.65),
    clip("sp_miss_8", "miss", "Al margen.", "[calm] Al margen.", 1.02),
    clip("sp_miss_9", "miss", "Cerca… en otro plano.", "[soft] Cerca… en otro plano.", 2.30),

    // 9. Apuntado largo / Cancelado (5)
    clip("sp_can_1", "cancel", "Cancelado.", "[calm] Cancelado.", 1.03),
    clip("sp_can_2", "cancel", "Otro ángulo.", "[soft] Otro ángulo.", 1.28),
    clip("sp_can_3", "cancel", "Sin prisa.", "[soft] Sin prisa.", 1.22),
    clip("sp_can_4", "cancel", "Te espero.", "[soft] Te espero.", 0.89),
    clip("sp_can_5", "cancel", "Aquí sigo.", "[soft] Aquí sigo.", 1.15),

    // 10. Sobrecarga Óptica (12)
    clip("sp_ov_1",  "overcharge", "A plena lente.", "[serious] A plena lente.", 1.46),
    clip("sp_ov_2",  "overcharge", "Zafiro al máximo.", "[happy] Zafiro al máximo.", 1.97),
    clip("sp_ov_3",  "overcharge", "Lente abierta.", "[calm] Lente abierta.", 1.24),
    clip("sp_ov_4",  "overcharge", "Haz completo.", "[serious] Haz completo.", 1.12),
    clip("sp_ov_5",  "overcharge", "Cristal saturado.", "[serious] Cristal saturado.", 1.65),
    clip("sp_ov_6",  "overcharge", "Zafiro vivo.", "[happy] Zafiro vivo.", 1.58),
    clip("sp_ov_7",  "overcharge", "Sin filtro.", "[calm] Sin filtro.", 1.12),
    clip("sp_ov_8",  "overcharge", "Al rojo frío.", "[serious] Al rojo frío.", 1.45),
    clip("sp_ov_9",  "overcharge", "Carga máxima.", "[excited] Carga máxima.", 1.55),
    clip("sp_ov_10", "overcharge", "Potencia pura.", "[serious] Potencia pura.", 1.56),
    clip("sp_ov_11", "overcharge", "Fase total.", "[calm] Fase total.", 1.34),
    clip("sp_ov_12", "overcharge", "Sobrecargada.", "[happy] Sobrecargada.", 1.50),

    // 11. Evoluciones exclusivas de Saphyros (4)
    clip("sp_evo_twin_1",  "evo", "Eco confirmado.", "[calm] Eco confirmado.", 1.34, { when: "saphyros_twin" }),
    clip("sp_evo_twin_2",  "evo", "Segundo corte.", "[happy] Segundo corte.", 1.30, { when: "saphyros_twin" }),
    clip("sp_evo_relay_1", "evo", "Línea caliente.", "[serious] Línea caliente.", 1.36, { when: "saphyros_relay" }),
    clip("sp_evo_relay_2", "evo", "Mantén la línea.", "[calm] Mantén la línea.", 1.34, { when: "saphyros_relay" }),

    // 12. Lore del Relicario, humor seco y vínculo (6)
    clip("sp_lore_1", "lore", "Sin despresurizar.", "[calm] Sin despresurizar.", 1.55),
    clip("sp_lore_2", "lore", "Calibrado para roca lunar.", "[calm] Calibrado para roca lunar.", 1.96),
    clip("sp_lore_3", "lore", "M3R me va a cobrar esa pared.", "[soft] M3R me va a cobrar esa pared.", 2.10),
    clip("sp_lore_4", "lore", "Si rompes otra lámpara, pago yo.", "[soft] Si rompes otra lámpara, pago yo.", 2.66),
    clip("sp_lore_5", "lore", "Te cubro, piloto.", "[soft] Te cubro, piloto.", 1.30, { minAff: 3 }),
    clip("sp_lore_6", "lore", "Qué buen equipo hacemos.", "[happy] Qué buen equipo hacemos.", 1.97, { minAff: 5 }),

    // 13. Jefes específicos (4)
    clip("sp_bp_1", "boss_princess", "Ni el telón frena un haz de fase.", "[serious] Ni el telón frena un haz de fase.", 2.47),
    clip("sp_bp_2", "boss_princess", "Ilumina bien, princesa. Solo hace falta una línea.", "[calm] Ilumina bien, princesa. Solo hace falta una línea.", 3.67),
    clip("sp_bd_1", "boss_deux", "…Perdón. No quería apuntarte a ti.", "[sad] …Perdón. No quería apuntarte a ti.", 2.93),
    clip("sp_bd_2", "boss_deux", "Sigo el vector del piloto… aguanta.", "[sad] Sigo el vector del piloto… aguanta.", 3.23),

    // 14. Referencias emblemáticas (26 — cortas e icónicas, TODAS multi-trigger!)
    clip("sp_ref_jhin_4",      "ref", "Uno… dos… tres… ¡cuatro!", "[calm] Uno… dos… tres… ¡cuatro!", 3.72, { tag: "LoL · Jhin", triggers: ["streak_4", "multi_4"], priority: 5 }),
    clip("sp_ref_jhin_bloom",  "ref", "En cada línea florecen… como un final perfecto.", "[soft] En cada línea florecen… como un final perfecto.", 4.22, { tag: "LoL · Jhin", triggers: ["multi_2", "multi_3", "tip_crit", "boss_kill"] }),
    clip("sp_ref_widow_1",     "ref", "Nadie puede ocultarse de mi mirada.", "[serious] Nadie puede ocultarse de mi mirada.", 2.40, { tag: "Overwatch · Widowmaker", triggers: ["wallbang", "long_shot"] }),
    clip("sp_ref_widow_2",     "ref", "Un disparo, una muerte.", "[calm] Un disparo, una muerte.", 2.35, { tag: "Overwatch · Widowmaker", triggers: ["tip_crit", "overkill", "elite"] }),
    clip("sp_ref_chamber",     "ref", "¿Quieren jugar? Juguemos.", "[happy] ¿Quieren jugar? Juguemos.", 2.12, { tag: "Valorant · Chamber", triggers: ["overcharge", "streak_2", "multi_2"] }),
    clip("sp_ref_simo",        "ref", "Si ves nieve moverse… ya es demasiado tarde. La Muerte Blanca manda saludos.", "[serious] Si ves nieve moverse… ya es demasiado tarde. La Muerte Blanca manda saludos.", 6.47, { tag: "Simo Häyhä", triggers: ["wallbang", "long_shot"] }),
    clip("sp_ref_viktor",      "ref", "La evolución gloriosa… trazada de un punto a otro.", "[calm] La evolución gloriosa… trazada de un punto a otro.", 4.34, { tag: "LoL · Viktor", triggers: ["multi_2", "multi_3", "overcharge"] }),
    clip("sp_ref_tf2",         "ref", "Los profesionales tienen estándares: sé cortés, sé eficiente… y dispara desde otra sala.", "[calm] Los profesionales tienen estándares: sé cortés, sé eficiente… y dispara desde otra sala.", 6.63, { tag: "TF2 · Sniper", triggers: ["wallbang", "long_shot"] }),
    clip("sp_ref_sao",         "ref", "Línea de predicción fijada… inhala, exhala, dispara.", "[soft] Línea de predicción fijada… inhala, exhala, dispara.", 5.00, { tag: "SAO · Sinon", triggers: ["overcharge", "tip_crit", "long_shot"] }),
    clip("sp_ref_gears",       "ref", "¡Recarga activa perfecta! Casi escuché rugir un Lancer.", "[excited] ¡Recarga activa perfecta! Casi escuché rugir un Lancer.", 4.19, { tag: "Gears of War", triggers: ["perfect", "streak_2", "streak_3", "jam_redemption"] }),
    clip("sp_ref_ror2",        "ref", "Punto crítico confirmado. En Petrichor envidiarían esta lente.", "[happy] Punto crítico confirmado. En Petrichor envidiarían esta lente.", 4.69, { tag: "Risk of Rain 2 · Railgunner", triggers: ["overcharge", "tip_crit"] }),
    clip("sp_ref_portal",      "ref", "Ahora estás pensando con vectores.", "[happy] Ahora estás pensando con vectores.", 2.38, { tag: "Portal", triggers: ["wallbang", "long_shot", "multi_2"] }),
    clip("sp_ref_gojo",        "ref", "Técnica vacía… zafiro.", "[calm] Técnica vacía… zafiro.", 2.35, { tag: "JJK · Gojo", triggers: ["overcharge", "overkill"] }),
    clip("sp_ref_nier",        "ref", "Gloria a la humanidad… aunque hace mucho que nadie contesta.", "[sad] Gloria a la humanidad… aunque hace mucho que nadie contesta.", 4.67, { tag: "NieR:Automata", triggers: ["lore", "idle_shot", "boss_kill"] }),
    clip("sp_ref_botw",        "ref", "Flecha ancestral directa al núcleo. Ni un Guardián aguanta eso.", "[happy] Flecha ancestral directa al núcleo. Ni un Guardián aguanta eso.", 4.61, { tag: "Zelda · BotW", triggers: ["elite", "overkill", "tip_crit"] }),
    clip("sp_ref_theend",      "ref", "Un buen tirador sabe esperar… aunque tú vas volando.", "[soft] Un buen tirador sabe esperar… aunque tú vas volando.", 4.14, { tag: "MGS3 · The End", triggers: ["cancel", "long_shot"] }),
    clip("sp_ref_elden",       "ref", "Enemigo abatido. ¿Ves? No hizo falta rodar diez veces.", "[happy] Enemigo abatido. ¿Ves? No hizo falta rodar diez veces.", 4.58, { tag: "Elden Ring", triggers: ["elite", "boss_kill", "clutch_save"] }),
    clip("sp_ref_quiet",       "ref", "Mmm… mmm-mm-mmm… Perdón, se me pegó la melodía.", "[soft] Mmm… mmm-mm-mmm… Perdón, se me pegó la melodía.", 3.87, { tag: "MGS V · Quiet", triggers: ["cancel", "idle_shot"] }),
    // +8 Nuevas referencias cortas e icónicas (incluye Valorant Operator!)
    clip("sp_ref_operator",    "ref", "Operator lista. No te asomes.", "[serious] Operator lista. No te asomes.", 2.48, { tag: "Valorant · Operator", triggers: ["tip_crit", "overcharge", "long_shot", "wallbang"] }),
    clip("sp_ref_caitlyn",     "ref", "¡Boom! Directo a la cabeza.", "[happy] ¡Boom! Directo a la cabeza.", 2.34, { tag: "LoL · Caitlyn", triggers: ["tip_crit", "boss_kill"] }),
    clip("sp_ref_onetap",      "ref", "One-tap.", "[calm] One-tap.", 1.02, { tag: "CS / Valorant", triggers: ["tip_crit", "overkill", "elite"] }),
    clip("sp_ref_headshot",    "ref", "Headshot.", "[serious] Headshot.", 0.99, { tag: "FPS clásico", triggers: ["tip_crit", "tip_streak"] }),
    clip("sp_ref_riza",        "ref", "No fallo cuando te cubro.", "[soft] No fallo cuando te cubro.", 1.81, { tag: "FMA · Riza Hawkeye", triggers: ["clutch_save", "tip_crit"] }),
    clip("sp_ref_chamber_2",   "ref", "Elegante.", "[calm] Elegante.", 1.19, { tag: "Valorant · Chamber", triggers: ["tip_streak", "jam_redemption", "perfect"] }),
    clip("sp_ref_sogeking",    "ref", "Sogeking… desde la consola.", "[happy] Sogeking… desde la consola.", 2.66, { tag: "One Piece", triggers: ["long_shot", "wallbang"] }),
    clip("sp_ref_wick",        "ref", "Solo una bala.", "[serious] Solo una bala.", 1.46, { tag: "John Wick / Deadshot", triggers: ["overkill", "boss_kill", "tip_crit"] }),

    // 15. Referencias legendarias (30 — TODAS multi-trigger!)
    clip("sp_lref_pentakill",    "legendary_ref", "Pe-pe-pe-pentakill.", "[happy] Pe-pe-pe-pentakill.", 1.94, { tag: "LoL · Pentakill", triggers: ["penta"] }),
    clip("sp_lref_spree",        "legendary_ref", "¡Saphy está en una racha de asesinatos!", "[excited] ¡Saphy está en una racha de asesinatos!", 2.89, { tag: "LoL · Racha", triggers: ["spree", "multi_3", "multi_4"] }),
    clip("sp_lref_baron",        "legendary_ref", "Rápido, ¡hagamos Barón! …Aunque aquí no hay río.", "[excited] Rápido, ¡hagamos Barón! [soft] …Aunque aquí no hay río.", 4.33, { tag: "LoL · Barón", triggers: ["baron", "boss_kill"] }),
    clip("sp_lref_ace",          "legendary_ref", "Ace.", "[serious] Ace.", 0.71, { tag: "Valorant · Ace", triggers: ["ace", "multi_5"] }),
    clip("sp_lref_wallhack",     "legendary_ref", "Me van a acusar de llevar wallhack… bueno, técnicamente tengo las cámaras.", "[happy] Me van a acusar de llevar wallhack… bueno, técnicamente tengo las cámaras.", 5.34, { tag: "FPS · Wallhack", triggers: ["wallbang", "long_shot"] }),
    clip("sp_lref_ping",         "legendary_ref", "Tiré el hechizo al aire. Por favor no pingees interrogación.", "[soft] Tiré el hechizo al aire. Por favor no pingees interrogación.", 4.24, { tag: "LoL · Ping ?", triggers: ["miss"] }),
    clip("sp_lref_econ",         "legendary_ref", "Dos por una bala. Economía impecable.", "[happy] Dos por una bala. Economía impecable.", 3.48, { tag: "CS / Valorant", triggers: ["multi_2"] }),
    clip("sp_lref_feed",         "legendary_ref", "Ya voy muy feed. Que no se acerquen.", "[happy] Ya voy muy feed. Que no se acerquen.", 2.87, { tag: "LoL · Feed", triggers: ["spree", "multi_3", "tip_streak", "streak_5"] }),
    clip("sp_lref_kimetsu",      "legendary_ref", "Respiración de zafiro, primera postura… corte lineal.", "[serious] Respiración de zafiro, primera postura… corte lineal.", 4.32, { tag: "Kimetsu no Yaiba", triggers: ["overcharge", "tip_crit"] }),
    clip("sp_lref_fisto",        "legendary_ref", "Omae wa mou… bueno, ya sabes cómo sigue.", "[calm] Omae wa mou… bueno, ya sabes cómo sigue.", 3.57, { tag: "Hokuto no Ken", triggers: ["elite", "overkill"] }),
    clip("sp_lref_dbz",          "legendary_ref", "Su nivel de daño es… más de nueve mil.", "[happy] Su nivel de daño es… más de nueve mil.", 3.41, { tag: "Dragon Ball Z", triggers: ["multi_3", "overkill", "tip_crit"] }),
    clip("sp_lref_lag",          "legendary_ref", "¡Fue lag! …Estamos en la Luna, piloto, sí tengo excusa.", "[surprised] ¡Fue lag! [soft] …Estamos en la Luna, piloto, sí tengo excusa.", 4.66, { tag: "Gaming · Lag", triggers: ["jam"] }),
    clip("sp_lref_warning",      "legendary_ref", "Disparo de advertencia. Totalmente intencional.", "[calm] Disparo de advertencia. Totalmente intencional.", 3.64, { tag: "FPS · Fallo", triggers: ["miss", "idle_shot"] }),
    clip("sp_lref_ggez",         "legendary_ref", "GG, muy fácil… perdón, qué poco profesional sonó eso.", "[happy] GG, muy fácil… [soft] perdón, qué poco profesional sonó eso.", 5.25, { tag: "Gaming · GG EZ", triggers: ["room_clear", "boss_kill"] }),
    clip("sp_lref_doom",         "legendary_ref", "Destruir y desgarrar… perdón, quise decir: calibración completa.", "[serious] Destruir y desgarrar… [calm] perdón, quise decir: calibración completa.", 5.59, { tag: "DOOM", triggers: ["overcharge", "overkill"] }),
    clip("sp_lref_credits",      "legendary_ref", "Si sigues así, mándanos directo a los créditos.", "[happy] Si sigues así, mándanos directo a los créditos.", 3.39, { tag: "Meta · Créditos", triggers: ["room_clear", "boss_kill"] }),
    clip("sp_lref_bankai",       "legendary_ref", "…Bankai. Bueno, es una lente, pero suena épico.", "[serious] …Bankai. [soft] Bueno, es una lente, pero suena épico.", 4.55, { tag: "Bleach", triggers: ["overcharge", "streak_5"] }),
    clip("sp_lref_kame",         "legendary_ref", "Kame… hame… nah, con zafiro sale más rápido.", "[happy] Kame… hame… nah, con zafiro sale más rápido.", 4.29, { tag: "Dragon Ball", triggers: ["overcharge", "long_shot"] }),
    clip("sp_lref_eva",          "legendary_ref", "Sincronización al cuatrocientos por ciento… ¡a través del muro!", "[excited] Sincronización al cuatrocientos por ciento… ¡a través del muro!", 4.93, { tag: "Evangelion", triggers: ["wallbang", "streak_5"] }),
    clip("sp_lref_jojo",         "legendary_ref", "¿Me estás retando a acercarme? No hace falta desde aquí.", "[calm] ¿Me estás retando a acercarme? No hace falta desde aquí.", 4.01, { tag: "JoJo", triggers: ["streak_4", "close_range", "long_shot"] }),
    clip("sp_lref_starwars",     "legendary_ref", "Que el vector te acompañe, piloto.", "[soft] Que el vector te acompañe, piloto.", 2.11, { tag: "Star Wars", triggers: ["elite", "clutch_save"] }),
    clip("sp_lref_minecraft",    "legendary_ref", "Picar en línea recta siempre funciona… hasta en la Luna.", "[soft] Picar en línea recta siempre funciona… hasta en la Luna.", 4.09, { tag: "Minecraft", triggers: ["wallbang"] }),
    // +8 Nuevas legendarias (cortas e icónicas + segundo guiño Operator!)
    clip("sp_lref_clutch",       "legendary_ref", "¡Clutch!", "[excited] ¡Clutch!", 0.93, { tag: "CS / Valorant", triggers: ["clutch_save", "boss_kill"] }),
    clip("sp_lref_noscope",      "legendary_ref", "¡Sin mira!", "[happy] ¡Sin mira!", 1.28, { tag: "CS / CoD", triggers: ["close_range", "tip_crit"] }),
    clip("sp_lref_halo",         "legendary_ref", "¡Killtacular!", "[excited] ¡Killtacular!", 1.60, { tag: "Halo", triggers: ["multi_4", "multi_5"] }),
    clip("sp_lref_helldivers",   "legendary_ref", "Liber-té óptico.", "[happy] Liber-té óptico.", 1.69, { tag: "Helldivers 2", triggers: ["overcharge", "overkill"] }),
    clip("sp_lref_360",          "legendary_ref", "¿Un 360? Qué pereza.", "[soft] ¿Un 360? Qué pereza.", 3.67, { tag: "MLG / CoD", triggers: ["tip_streak", "long_shot"] }),
    clip("sp_lref_buttstock",    "legendary_ref", "¡Más cerca y culatazo!", "[surprised] ¡Más cerca y culatazo!", 2.45, { tag: "FPS clásico", triggers: ["close_range"] }),
    clip("sp_lref_floor",        "legendary_ref", "El suelo no te hizo nada.", "[soft] El suelo no te hizo nada.", 1.86, { tag: "Meta · Humor", triggers: ["idle_shot", "miss"] }),
    clip("sp_lref_operator_eco", "legendary_ref", "¿Cuatro mil setecientos créditos? La mía es de zafiro.", "[happy] ¿Cuatro mil setecientos créditos? La mía es de zafiro.", 4.32, { tag: "Valorant · Operator", triggers: ["overcharge", "long_shot", "wallbang", "boss_kill"] }),

    // 16. Haloshot — Moneda al aire (8)
    clip("sp_halo_coin_1",  "haloshot_coin",  "Moneda al aire.", "[happy] Moneda al aire.", 1.45, { tag: "Haloshot" }),
    clip("sp_halo_coin_2",  "haloshot_coin",  "Diez de oro… que cuente.", "[soft] Diez de oro… que cuente.", 2.22, { tag: "Haloshot" }),
    clip("sp_halo_coin_3",  "haloshot_coin",  "Toma, cambio.", "[happy] Toma, cambio.", 1.36, { tag: "Haloshot" }),
    clip("sp_halo_coin_4",  "haloshot_coin",  "Brillo en el aire.", "[calm] Brillo en el aire.", 1.44, { tag: "Haloshot" }),
    clip("sp_halo_coin_5",  "haloshot_coin",  "Arriba.", "[calm] Arriba.", 0.86, { tag: "Haloshot" }),
    clip("sp_halo_coin_6",  "haloshot_coin",  "Propina lunar.", "[happy] Propina lunar.", 1.50, { tag: "Haloshot" }),
    clip("sp_halo_coin_7",  "haloshot_coin",  "Un favor dorado.", "[soft] Un favor dorado.", 1.64, { tag: "Haloshot" }),
    clip("sp_halo_coin_8",  "haloshot_coin",  "A ver esa puntería.", "[happy] A ver esa puntería.", 1.57, { tag: "Haloshot" }),

    // 17. Haloshot — Rebote ×1–2 (7)
    clip("sp_halo_hit_1",   "haloshot_hit",   "¡Ring!", "[excited] ¡Ring!", 0.94, { tag: "Haloshot" }),
    clip("sp_halo_hit_2",   "haloshot_hit",   "¡Rebote perfecto!", "[happy] ¡Rebote perfecto!", 1.83, { tag: "Haloshot" }),
    clip("sp_halo_hit_3",   "haloshot_hit",   "Dinero bien gastado.", "[calm] Dinero bien gastado.", 1.69, { tag: "Haloshot" }),
    clip("sp_halo_hit_4",   "haloshot_hit",   "Ni lo vio venir.", "[happy] Ni lo vio venir.", 1.51, { tag: "Haloshot" }),
    clip("sp_halo_hit_5",   "haloshot_hit",   "Puro brillo.", "[soft] Puro brillo.", 1.31, { tag: "Haloshot" }),
    clip("sp_halo_hit_6",   "haloshot_hit",   "Tiro de esquina.", "[calm] Tiro de esquina.", 1.19, { tag: "Haloshot" }),
    clip("sp_halo_hit_7",   "haloshot_hit",   "Qué sonido tan fino.", "[happy] Qué sonido tan fino.", 2.04, { tag: "Haloshot" }),

    // 18. Haloshot — Cadena ×3–5 (6)
    clip("sp_halo_chain_1", "haloshot_chain", "¡Tres al hilo! Qué sonido.", "[excited] ¡Tres al hilo! Qué sonido.", 2.62, { tag: "Haloshot · ×3" }),
    clip("sp_halo_chain_2", "haloshot_chain", "¡Cuatro monedas… impecable!", "[excited] ¡Cuatro monedas… impecable!", 2.73, { tag: "Haloshot · ×4" }),
    clip("sp_halo_chain_3", "haloshot_chain", "¡Jackpot de cinco!", "[excited] ¡Jackpot de cinco!", 2.03, { tag: "Haloshot · ×5" }),
    clip("sp_halo_chain_4", "haloshot_chain", "¡Eso fue puro oro!", "[happy] ¡Eso fue puro oro!", 1.92, { tag: "Haloshot · Cadena" }),
    clip("sp_halo_chain_5", "haloshot_chain", "¡Un Haloshot de museo!", "[excited] ¡Un Haloshot de museo!", 2.09, { tag: "Haloshot · Cadena" }),
    clip("sp_halo_chain_6", "haloshot_chain", "Moneda tras moneda… me encanta.", "[happy] Moneda tras moneda… me encanta.", 3.02, { tag: "Haloshot · Cadena" }),

    // 19. Haloshot — Sin oro (5)
    clip("sp_halo_broke_1", "haloshot_broke", "Sin oro, piloto.", "[calm] Sin oro, piloto.", 1.51, { tag: "Haloshot · Sin oro" }),
    clip("sp_halo_broke_2", "haloshot_broke", "¿Ni diez monedas? Tacaño.", "[happy] ¿Ni diez monedas? Tacaño.", 2.73, { tag: "Haloshot · Sin oro" }),
    clip("sp_halo_broke_3", "haloshot_broke", "Bolsillos vacíos… toca farmear.", "[soft] Bolsillos vacíos… toca farmear.", 3.03, { tag: "Haloshot · Sin oro" }),
    clip("sp_halo_broke_4", "haloshot_broke", "M3R nos dejó secos.", "[soft] M3R nos dejó secos.", 2.74, { tag: "Haloshot · Sin oro" }),
    clip("sp_halo_broke_5", "haloshot_broke", "Sin cambio no hay truco.", "[calm] Sin cambio no hay truco.", 1.91, { tag: "Haloshot · Sin oro" })
];

export const SAPHYROS_VOICE_BY_CAT = (() => {
    const map = {};
    for (const c of SAPHYROS_VOICE_CATEGORIES) map[c.id] = [];
    for (const item of SAPHYROS_VOICE_CLIPS) {
        if (!map[item.cat]) map[item.cat] = [];
        map[item.cat].push(item);
    }
    return map;
})();
