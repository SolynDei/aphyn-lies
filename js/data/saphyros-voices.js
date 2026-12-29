// Saphyros Signature Rifle — Complete Voiced Callout Bank (135 clips, separate from story/ & reactions/)
// Uses priority tiers (1..5), shuffle-bag anti-repeat decks & adaptive cooldowns in saphyros-director.js.
// 100% DOM-free.

export const SAPHYROS_VOICE_CATEGORIES = [
    { id: "fire",          label: "Disparo / Trazado",         priority: 1, cdSec: 13.0, chance: 0.20, desc: "Disparo estándar (baja frecuencia para no saturar)." },
    { id: "perfect",       label: "Recarga perfecta",          priority: 2, cdSec: 5.5,  chance: 0.52, desc: "Clic exacto dentro de la franja dorada." },
    { id: "streak_2",      label: "Racha ×2",                  priority: 3, cdSec: 3.5,  chance: 0.85, desc: "2 recargas perfectas seguidas." },
    { id: "streak_3",      label: "Racha ×3",                  priority: 4, cdSec: 3.0,  chance: 0.95, desc: "3 recargas perfectas seguidas." },
    { id: "streak_4",      label: "Racha ×4",                  priority: 5, cdSec: 2.5,  chance: 1.00, desc: "4 recargas perfectas seguidas." },
    { id: "streak_5",      label: "Racha ×5+",                 priority: 5, cdSec: 3.0,  chance: 1.00, desc: "5 o más recargas perfectas seguidas." },
    { id: "jam",           label: "Fallo / Atasco",            priority: 2, cdSec: 6.5,  chance: 0.58, desc: "Clic anticipado antes de la franja dorada." },
    { id: "wallbang",      label: "A través de pared",         priority: 3, cdSec: 6.0,  chance: 0.78, desc: "Impacto o baja atravesando un muro sólido." },
    { id: "multi_2",       label: "Doble baja",                priority: 4, cdSec: 3.0,  chance: 0.95, desc: "2 enemigos abatidos en un solo corte." },
    { id: "multi_3",       label: "Triple baja",               priority: 4, cdSec: 2.5,  chance: 1.00, desc: "3 enemigos abatidos en un solo corte." },
    { id: "multi_4",       label: "Cuádruple baja",            priority: 5, cdSec: 2.2,  chance: 1.00, desc: "4 enemigos abatidos en un solo corte." },
    { id: "multi_5",       label: "5+ / Sala limpia",          priority: 5, cdSec: 2.2,  chance: 1.00, desc: "5 o más bajas en un corte o limpieza final." },
    { id: "elite",         label: "Baja élite / Escudo roto",  priority: 4, cdSec: 5.5,  chance: 0.88, desc: "Eliminación de minijefe, élite o Bastion con escudo." },
    { id: "miss",          label: "Línea vacía",               priority: 1, cdSec: 11.0, chance: 0.36, desc: "Corte lanzado sin impactar enemigos." },
    { id: "cancel",        label: "Apuntado largo / Cancelado",priority: 1, cdSec: 12.0, chance: 0.38, desc: "Mantener el vector 3.5s+ o soltar/cancelar." },
    { id: "overcharge",    label: "Sobrecarga Óptica",         priority: 3, cdSec: 6.0,  chance: 0.72, desc: "Disparo con recarga perfecta impactando." },
    { id: "evo",           label: "Evoluciones",               priority: 3, cdSec: 7.5,  chance: 0.65, desc: "Eco cruzado (Zafiro Gemelo) o Frecuencia de Relé." },
    { id: "lore",          label: "Lore Relicario y vínculo",  priority: 3, cdSec: 14.0, chance: 0.42, desc: "Mantenimiento lunar, M3R, lámparas y afinidad." },
    { id: "boss_princess", label: "Jefe · La Princesa",        priority: 5, cdSec: 999,  chance: 1.00, desc: "Una vez por combate al golpear a La Princesa." },
    { id: "boss_deux",     label: "Jefe · Deux",               priority: 5, cdSec: 999,  chance: 1.00, desc: "Una vez por combate al golpear a Deux." },
    { id: "ref",           label: "Referencias emblemáticas",  priority: 4, cdSec: 26.0, chance: 0.18, desc: "Guiños raros disparados por contexto exacto." },
    { id: "legendary_ref", label: "Referencias legendarias",   priority: 5, cdSec: 36.0, chance: 0.24, desc: "Guiños míticos de LoL, anime y cultura geek/gaming." }
];

export const SAPHYROS_VOICE_CAT_MAP = Object.fromEntries(SAPHYROS_VOICE_CATEGORIES.map((c) => [c.id, c]));

const clip = (id, cat, text, tts, durSec = 1.5, extra = {}) => ({
    id,
    cat,
    src: `assets/audio/voice/saphyros/${id}.mp3`,
    text,
    tts,
    durSec,
    priority: extra.priority ?? SAPHYROS_VOICE_CAT_MAP[cat]?.priority ?? 2,
    tag: extra.tag || null,
    when: extra.when || null,
    minAff: extra.minAff ?? 0
});

export const SAPHYROS_VOICE_CLIPS = [
    // 1. Disparo normal / Trazado (8)
    clip("sp_fire_1", "fire", "Va.", "[calm] Va.", 0.71),
    clip("sp_fire_2", "fire", "Fuego.", "[calm] Fuego.", 0.83),
    clip("sp_fire_3", "fire", "Línea.", "[calm] Línea.", 0.83),
    clip("sp_fire_4", "fire", "Ahí va.", "[soft] Ahí va.", 1.00),
    clip("sp_fire_5", "fire", "Enviado.", "[calm] Enviado.", 0.86),
    clip("sp_fire_6", "fire", "Cortando.", "[serious] Cortando.", 0.89),
    clip("sp_fire_7", "fire", "Trazado.", "[calm] Trazado.", 0.99),
    clip("sp_fire_8", "fire", "Tomado.", "[soft] Tomado.", 0.83),

    // 2. Recarga perfecta (10)
    clip("sp_perf_1", "perfect", "¡Clavada!", "[happy] ¡Clavada!", 1.17),
    clip("sp_perf_2", "perfect", "Limpia.", "[soft] Limpia.", 0.92),
    clip("sp_perf_3", "perfect", "Exacta.", "[calm] Exacta.", 1.01),
    clip("sp_perf_4", "perfect", "Afinada.", "[soft] Afinada.", 1.16),
    clip("sp_perf_5", "perfect", "En punto.", "[calm] En punto.", 0.99),
    clip("sp_perf_6", "perfect", "¡Hermosa!", "[happy] ¡Hermosa!", 1.32),
    clip("sp_perf_7", "perfect", "Impecable.", "[calm] Impecable.", 1.20),
    clip("sp_perf_8", "perfect", "Qué ritmo.", "[soft] Qué ritmo.", 1.30),
    clip("sp_perf_9", "perfect", "Al hilo.", "[calm] Al hilo.", 0.87),
    clip("sp_perf_10", "perfect", "Brillante.", "[happy] Brillante.", 1.20),

    // 3. Rachas de recargas perfectas (12)
    clip("sp_str2_1", "streak_2", "Dos.", "[calm] Dos.", 0.80),
    clip("sp_str2_2", "streak_2", "Otra igual.", "[soft] Otra igual.", 1.21),
    clip("sp_str2_3", "streak_2", "Vas fino.", "[happy] Vas fino.", 1.31),

    clip("sp_str3_1", "streak_3", "¡Tres seguidas!", "[happy] ¡Tres seguidas!", 1.47),
    clip("sp_str3_2", "streak_3", "No paras.", "[soft] No paras.", 1.38),
    clip("sp_str3_3", "streak_3", "Qué pulso.", "[happy] Qué pulso.", 1.27),

    clip("sp_str4_1", "streak_4", "¡Cuatro!", "[happy] ¡Cuatro!", 0.99),
    clip("sp_str4_2", "streak_4", "Ni parpadeas.", "[soft] Ni parpadeas.", 1.52),
    clip("sp_str4_3", "streak_4", "Qué oído.", "[happy] Qué oído.", 1.14),

    clip("sp_str5_1", "streak_5", "¡Imparable!", "[excited] ¡Imparable!", 1.33),
    clip("sp_str5_2", "streak_5", "Sin margen de error.", "[serious] Sin margen de error.", 1.65),
    clip("sp_str5_3", "streak_5", "Qué precisión, piloto.", "[happy] Qué precisión, piloto.", 1.86),

    // 4. Falla de recarga / Atasco (8)
    clip("sp_jam_1", "jam", "Ups.", "[soft] Ups.", 0.77),
    clip("sp_jam_2", "jam", "¡Muy pronto!", "[surprised] ¡Muy pronto!", 1.28),
    clip("sp_jam_3", "jam", "Calma.", "[calm] Calma.", 0.98),
    clip("sp_jam_4", "jam", "Tranquilo.", "[soft] Tranquilo.", 1.17),
    clip("sp_jam_5", "jam", "Casi.", "[soft] Casi.", 0.81),
    clip("sp_jam_6", "jam", "¡Mi lente!", "[surprised] ¡Mi lente!", 1.07),
    clip("sp_jam_7", "jam", "Espera al cerrojo.", "[calm] Espera al cerrojo.", 1.39),
    clip("sp_jam_8", "jam", "Respira.", "[soft] Respira.", 1.19),

    // 5. Wallbang — a través de paredes (8)
    clip("sp_wb_1", "wallbang", "¿Cuál pared?", "[happy] ¿Cuál pared?", 1.00),
    clip("sp_wb_2", "wallbang", "Atravesado.", "[calm] Atravesado.", 1.19),
    clip("sp_wb_3", "wallbang", "Muro ignorado. Siguiente.", "[serious] Muro ignorado. Siguiente.", 1.97),
    clip("sp_wb_4", "wallbang", "Puro vidrio.", "[soft] Puro vidrio.", 1.21),
    clip("sp_wb_5", "wallbang", "¿Cobertura? No aquí.", "[happy] ¿Cobertura? No aquí.", 2.01),
    clip("sp_wb_6", "wallbang", "Derechito.", "[happy] Derechito.", 1.14),
    clip("sp_wb_7", "wallbang", "Qué ángulo.", "[soft] Qué ángulo.", 1.31),
    clip("sp_wb_8", "wallbang", "Ni se enteró.", "[soft] Ni se enteró.", 1.30),

    // 6. Colaterales y múltiples bajas (14)
    clip("sp_m2_1", "multi_2", "¡Doble!", "[happy] ¡Doble!", 1.11),
    clip("sp_m2_2", "multi_2", "Colateral.", "[calm] Colateral.", 1.00),
    clip("sp_m2_3", "multi_2", "Dos por uno.", "[happy] Dos por uno.", 1.34),
    clip("sp_m2_4", "multi_2", "Alineados.", "[soft] Alineados.", 1.27),

    clip("sp_m3_1", "multi_3", "¡Triple!", "[excited] ¡Triple!", 1.16),
    clip("sp_m3_2", "multi_3", "¡Qué fila!", "[happy] ¡Qué fila!", 1.33),
    clip("sp_m3_3", "multi_3", "Tres menos.", "[calm] Tres menos.", 1.19),
    clip("sp_m3_4", "multi_3", "¡Esto es arte!", "[happy] ¡Esto es arte!", 1.78),

    clip("sp_m4_1", "multi_4", "¡Cuádruple!", "[excited] ¡Cuádruple!", 1.26),
    clip("sp_m4_2", "multi_4", "Cuatro de un trazo.", "[happy] Cuatro de un trazo.", 1.50),
    clip("sp_m4_3", "multi_4", "Impresionante.", "[happy] Impresionante.", 1.71),

    clip("sp_m5_1", "multi_5", "¡Limpieza total!", "[excited] ¡Limpieza total!", 1.76),
    clip("sp_m5_2", "multi_5", "Con uno bastó.", "[happy] Con uno bastó.", 1.39),
    clip("sp_m5_3", "multi_5", "¿Y el resto?", "[soft] ¿Y el resto?", 1.07),

    // 7. Baja élite / Escudo roto (6)
    clip("sp_el_1", "elite", "Apagado.", "[calm] Apagado.", 0.95),
    clip("sp_el_2", "elite", "Blindaje fuera.", "[serious] Blindaje fuera.", 1.45),
    clip("sp_el_3", "elite", "¡Roto!", "[happy] ¡Roto!", 1.04),
    clip("sp_el_4", "elite", "Desconectado.", "[calm] Desconectado.", 1.15),
    clip("sp_el_5", "elite", "Silencio.", "[soft] Silencio.", 1.11),
    clip("sp_el_6", "elite", "Pesado fuera.", "[serious] Pesado fuera.", 1.37),

    // 8. Línea vacía / Tiro fallado (6)
    clip("sp_miss_1", "miss", "…Aire.", "[soft] …Aire.", 0.97),
    clip("sp_miss_2", "miss", "¿Al polvo?", "[soft] ¿Al polvo?", 1.11),
    clip("sp_miss_3", "miss", "Pobre pared.", "[soft] Pobre pared.", 1.29),
    clip("sp_miss_4", "miss", "¿Calibrando?", "[calm] ¿Calibrando?", 1.06),
    clip("sp_miss_5", "miss", "Solo eco.", "[soft] Solo eco.", 1.21),
    clip("sp_miss_6", "miss", "No vi nada.", "[soft] No vi nada.", 1.12),

    // 9. Apuntado largo / Cancelado (5)
    clip("sp_can_1", "cancel", "Cancelado.", "[calm] Cancelado.", 1.03),
    clip("sp_can_2", "cancel", "Otro ángulo.", "[soft] Otro ángulo.", 1.28),
    clip("sp_can_3", "cancel", "Sin prisa.", "[soft] Sin prisa.", 1.22),
    clip("sp_can_4", "cancel", "Te espero.", "[soft] Te espero.", 0.89),
    clip("sp_can_5", "cancel", "Aquí sigo.", "[soft] Aquí sigo.", 1.15),

    // 10. Sobrecarga Óptica (4)
    clip("sp_ov_1", "overcharge", "A plena lente.", "[serious] A plena lente.", 1.46),
    clip("sp_ov_2", "overcharge", "Zafiro al máximo.", "[happy] Zafiro al máximo.", 1.97),
    clip("sp_ov_3", "overcharge", "Lente abierta.", "[calm] Lente abierta.", 1.24),
    clip("sp_ov_4", "overcharge", "Haz completo.", "[serious] Haz completo.", 1.12),

    // 11. Evoluciones exclusivas de Saphyros (4)
    clip("sp_evo_twin_1", "evo", "Eco confirmado.", "[calm] Eco confirmado.", 1.34, { when: "saphyros_twin" }),
    clip("sp_evo_twin_2", "evo", "Segundo corte.", "[happy] Segundo corte.", 1.30, { when: "saphyros_twin" }),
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

    // 14. Referencias emblemáticas (18) — pulidas, fieles y muy divertidas!
    clip("sp_ref_jhin_4", "ref", "Uno… dos… tres… ¡cuatro!", "[calm] Uno… dos… tres… ¡cuatro!", 3.72, { tag: "LoL · Jhin", when: "four", priority: 5 }),
    clip("sp_ref_jhin_bloom", "ref", "En cada línea florecen… como un final perfecto.", "[soft] En cada línea florecen… como un final perfecto.", 4.22, { tag: "LoL · Jhin", when: "multi" }),
    clip("sp_ref_widow_1", "ref", "Nadie puede ocultarse de mi mirada.", "[serious] Nadie puede ocultarse de mi mirada.", 2.40, { tag: "Overwatch · Widowmaker", when: "wallbang" }),
    clip("sp_ref_widow_2", "ref", "Un disparo, una muerte.", "[calm] Un disparo, una muerte.", 2.35, { tag: "Overwatch · Widowmaker", when: "kill" }),
    clip("sp_ref_chamber", "ref", "¿Quieren jugar? Juguemos.", "[happy] ¿Quieren jugar? Juguemos.", 2.12, { tag: "Valorant · Chamber", when: "overcharge" }),
    clip("sp_ref_simo", "ref", "Si ves nieve moverse… ya es demasiado tarde. La Muerte Blanca manda saludos.", "[serious] Si ves nieve moverse… ya es demasiado tarde. La Muerte Blanca manda saludos.", 6.47, { tag: "Simo Häyhä", when: "wallbang" }),
    clip("sp_ref_viktor", "ref", "La evolución gloriosa… trazada de un punto a otro.", "[calm] La evolución gloriosa… trazada de un punto a otro.", 4.34, { tag: "LoL · Viktor", when: "multi" }),
    clip("sp_ref_tf2", "ref", "Los profesionales tienen estándares: sé cortés, sé eficiente… y dispara desde otra sala.", "[calm] Los profesionales tienen estándares: sé cortés, sé eficiente… y dispara desde otra sala.", 6.63, { tag: "TF2 · Sniper", when: "wallbang" }),
    clip("sp_ref_sao", "ref", "Línea de predicción fijada… inhala, exhala, dispara.", "[soft] Línea de predicción fijada… inhala, exhala, dispara.", 5.00, { tag: "SAO · Sinon", when: "overcharge" }),
    clip("sp_ref_gears", "ref", "¡Recarga activa perfecta! Casi escuché rugir un Lancer.", "[excited] ¡Recarga activa perfecta! Casi escuché rugir un Lancer.", 4.19, { tag: "Gears of War", when: "perfect" }),
    clip("sp_ref_ror2", "ref", "Punto crítico confirmado. En Petrichor envidiarían esta lente.", "[happy] Punto crítico confirmado. En Petrichor envidiarían esta lente.", 4.69, { tag: "Risk of Rain 2 · Railgunner", when: "overcharge" }),
    clip("sp_ref_portal", "ref", "Ahora estás pensando con vectores.", "[happy] Ahora estás pensando con vectores.", 2.38, { tag: "Portal", when: "wallbang" }),
    clip("sp_ref_gojo", "ref", "Técnica vacía… zafiro.", "[calm] Técnica vacía… zafiro.", 2.35, { tag: "JJK · Gojo", when: "overcharge" }),
    clip("sp_ref_nier", "ref", "Gloria a la humanidad… aunque hace mucho que nadie contesta.", "[sad] Gloria a la humanidad… aunque hace mucho que nadie contesta.", 4.67, { tag: "NieR:Automata", when: "z3" }),
    clip("sp_ref_botw", "ref", "Flecha ancestral directa al núcleo. Ni un Guardián aguanta eso.", "[happy] Flecha ancestral directa al núcleo. Ni un Guardián aguanta eso.", 4.61, { tag: "Zelda · BotW", when: "elite" }),
    clip("sp_ref_theend", "ref", "Un buen tirador sabe esperar… aunque tú vas volando.", "[soft] Un buen tirador sabe esperar… aunque tú vas volando.", 4.14, { tag: "MGS3 · The End", when: "cancel" }),
    clip("sp_ref_elden", "ref", "Enemigo abatido. ¿Ves? No hizo falta rodar diez veces.", "[happy] Enemigo abatido. ¿Ves? No hizo falta rodar diez veces.", 4.58, { tag: "Elden Ring", when: "elite" }),
    clip("sp_ref_quiet", "ref", "Mmm… mmm-mm-mmm… Perdón, se me pegó la melodía.", "[soft] Mmm… mmm-mm-mmm… Perdón, se me pegó la melodía.", 3.87, { tag: "MGS V · Quiet", when: "cancel" }),

    // 15. Referencias legendarias (22) — LoL, anime y cultura geek/gaming (P5, contraste sereno/divertido!)
    clip("sp_lref_pentakill",  "legendary_ref", "Pe-pe-pe-pentakill.", "[happy] Pe-pe-pe-pentakill.", 1.94, { tag: "LoL · Pentakill", when: "penta" }),
    clip("sp_lref_spree",      "legendary_ref", "¡Saphy está en una racha de asesinatos!", "[excited] ¡Saphy está en una racha de asesinatos!", 2.89, { tag: "LoL · Racha", when: "spree" }),
    clip("sp_lref_baron",      "legendary_ref", "Rápido, ¡hagamos Barón! …Aunque aquí no hay río.", "[excited] Rápido, ¡hagamos Barón! [soft] …Aunque aquí no hay río.", 4.33, { tag: "LoL · Barón", when: "baron" }),
    clip("sp_lref_ace",        "legendary_ref", "Ace.", "[serious] Ace.", 0.71, { tag: "Valorant · Ace", when: "ace" }),
    clip("sp_lref_wallhack",   "legendary_ref", "Me van a acusar de llevar wallhack… bueno, técnicamente tengo las cámaras.", "[happy] Me van a acusar de llevar wallhack… bueno, técnicamente tengo las cámaras.", 5.34, { tag: "FPS · Wallhack", when: "wallbang" }),
    clip("sp_lref_ping",       "legendary_ref", "Tiré el hechizo al aire. Por favor no pingees interrogación.", "[soft] Tiré el hechizo al aire. Por favor no pingees interrogación.", 4.24, { tag: "LoL · Ping ?", when: "miss" }),
    clip("sp_lref_econ",       "legendary_ref", "Dos por una bala. Economía impecable.", "[happy] Dos por una bala. Economía impecable.", 3.48, { tag: "CS / Valorant", when: "multi_2" }),
    clip("sp_lref_feed",       "legendary_ref", "Ya voy muy feed. Que no se acerquen.", "[happy] Ya voy muy feed. Que no se acerquen.", 2.87, { tag: "LoL · Feed", when: "spree" }),
    clip("sp_lref_kimetsu",    "legendary_ref", "Respiración de zafiro, primera postura… corte lineal.", "[serious] Respiración de zafiro, primera postura… corte lineal.", 4.32, { tag: "Kimetsu no Yaiba", when: "overcharge" }),
    clip("sp_lref_fisto",      "legendary_ref", "Omae wa mou… bueno, ya sabes cómo sigue.", "[calm] Omae wa mou… bueno, ya sabes cómo sigue.", 3.57, { tag: "Hokuto no Ken", when: "elite" }),
    clip("sp_lref_dbz",        "legendary_ref", "Su nivel de daño es… más de nueve mil.", "[happy] Su nivel de daño es… más de nueve mil.", 3.41, { tag: "Dragon Ball Z", when: "multi_3" }),
    clip("sp_lref_lag",        "legendary_ref", "¡Fue lag! …Estamos en la Luna, piloto, sí tengo excusa.", "[surprised] ¡Fue lag! [soft] …Estamos en la Luna, piloto, sí tengo excusa.", 4.66, { tag: "Gaming · Lag", when: "jam" }),
    clip("sp_lref_warning",    "legendary_ref", "Disparo de advertencia. Totalmente intencional.", "[calm] Disparo de advertencia. Totalmente intencional.", 3.64, { tag: "FPS · Fallo", when: "miss" }),
    clip("sp_lref_ggez",       "legendary_ref", "GG, muy fácil… perdón, qué poco profesional sonó eso.", "[happy] GG, muy fácil… [soft] perdón, qué poco profesional sonó eso.", 5.25, { tag: "Gaming · GG EZ", when: "room_clear" }),
    clip("sp_lref_doom",       "legendary_ref", "Destruir y desgarrar… perdón, quise decir: calibración completa.", "[serious] Destruir y desgarrar… [calm] perdón, quise decir: calibración completa.", 5.59, { tag: "DOOM", when: "overcharge" }),
    clip("sp_lref_credits",    "legendary_ref", "Si sigues así, mándanos directo a los créditos.", "[happy] Si sigues así, mándanos directo a los créditos.", 3.39, { tag: "Meta · Créditos", when: "room_clear" }),
    clip("sp_lref_bankai",     "legendary_ref", "…Bankai. Bueno, es una lente, pero suena épico.", "[serious] …Bankai. [soft] Bueno, es una lente, pero suena épico.", 4.55, { tag: "Bleach", when: "overcharge" }),
    clip("sp_lref_kame",       "legendary_ref", "Kame… hame… nah, con zafiro sale más rápido.", "[happy] Kame… hame… nah, con zafiro sale más rápido.", 4.29, { tag: "Dragon Ball", when: "overcharge" }),
    clip("sp_lref_eva",        "legendary_ref", "Sincronización al cuatrocientos por ciento… ¡a través del muro!", "[excited] Sincronización al cuatrocientos por ciento… ¡a través del muro!", 4.93, { tag: "Evangelion", when: "wallbang" }),
    clip("sp_lref_jojo",       "legendary_ref", "¿Me estás retando a acercarme? No hace falta desde aquí.", "[calm] ¿Me estás retando a acercarme? No hace falta desde aquí.", 4.01, { tag: "JoJo", when: "streak_4" }),
    clip("sp_lref_starwars",   "legendary_ref", "Que el vector te acompañe, piloto.", "[soft] Que el vector te acompañe, piloto.", 2.11, { tag: "Star Wars", when: "elite" }),
    clip("sp_lref_minecraft",  "legendary_ref", "Picar en línea recta siempre funciona… hasta en la Luna.", "[soft] Picar en línea recta siempre funciona… hasta en la Luna.", 4.09, { tag: "Minecraft", when: "wallbang" })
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
