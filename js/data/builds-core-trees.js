// Extracted pure Weapon/Skill branch trees (breaks circular import between builds.js, weapon-modules.js & skill-constellations.js)
// 100% DOM-free.

export const WEAPON_TREES = {
    pulse: [
        {
            id: "pulse_calib", weaponId: "pulse", branch: "A",
            title: "Ráfaga Calibrada",
            tag: "ASPECTO A · PULSO",
            desc: "Dispara +2 proyectiles en abanico cerrado, reduce casi toda la dispersión y da +18% chance de crítico.",
            apply(run) { run.weaponMod = "pulse_calib"; run.weaponAspect = "pulse_calib"; }
        },
        {
            id: "pulse_ricochet", weaponId: "pulse", branch: "B",
            title: "Pulso de Rebote",
            tag: "ASPECTO B · PULSO",
            desc: "Tus disparos rebotan hasta 2 veces en muros y ganan +22% de daño en cada rebote.",
            apply(run) { run.weaponMod = "pulse_ricochet"; run.weaponAspect = "pulse_ricochet"; }
        },
        {
            id: "pulse_burst", weaponId: "pulse", branch: "C",
            title: "Tridente de Pulso",
            tag: "ASPECTO C · PULSO",
            desc: "+1 proyectil, +28% cadencia y +1 perforación base.",
            apply(run) {
                run.weaponMod = "pulse_burst"; run.weaponAspect = "pulse_burst";
                run.bonusProjectiles = (run.bonusProjectiles || 0) + 1;
                run.fireRateMult = (run.fireRateMult || 1) * 0.72;
                run.bonusPierce = (run.bonusPierce || 0) + 1;
            }
        }
    ],
    shotgun: [
        {
            id: "shotgun_slug", weaponId: "shotgun", branch: "A",
            title: "Cañón Concentrado",
            tag: "ASPECTO A · ESCOPETA",
            desc: "Une los fragmentos en 1 proyectil colosal (+180% daño, más velocidad y +2 perforación).",
            apply(run) { run.weaponMod = "shotgun_slug"; run.weaponAspect = "shotgun_slug"; }
        },
        {
            id: "shotgun_double", weaponId: "shotgun", branch: "B",
            title: "Descarga Dual",
            tag: "ASPECTO B · ESCOPETA",
            desc: "Además del abanico frontal, dispara una descarga defensiva corta hacia atrás al mismo tiempo.",
            apply(run) { run.weaponMod = "shotgun_double"; run.weaponAspect = "shotgun_double"; }
        },
        {
            id: "shotgun_flame", weaponId: "shotgun", branch: "C",
            title: "Metralla Ígnea",
            tag: "ASPECTO C · ESCOPETA",
            desc: "+30% velocidad de perdigón, +15% daño y mayor alcance.",
            apply(run) {
                run.weaponMod = "shotgun_flame"; run.weaponAspect = "shotgun_flame";
                run.projSpeedMult = (run.projSpeedMult || 1) + 0.30;
                run.damageMult = (run.damageMult || 1) + 0.15;
            }
        }
    ],
    lance: [
        {
            id: "lance_volt", weaponId: "lance", branch: "A",
            title: "Estocada Carmesí",
            tag: "ASPECTO A · LANZA",
            desc: "Carga un 32% más rápido y el tridente aplica +28% más daño y acumulación de Hemorragia.",
            apply(run) { run.weaponMod = "lance_volt"; run.weaponAspect = "lance_volt"; }
        },
        {
            id: "lance_orbit", weaponId: "lance", branch: "B",
            title: "Tridente del Augurio",
            tag: "ASPECTO B · LANZA",
            desc: "Tridente más grande con +2 perforación y explosiones de sangre un +40% más amplias.",
            apply(run) { run.weaponMod = "lance_orbit"; run.weaponAspect = "lance_orbit"; }
        },
        {
            id: "lance_tempest", weaponId: "lance", branch: "C",
            title: "Aguja del Eclipse",
            tag: "ASPECTO C · LANZA",
            desc: "+22% daño directo, +2 perforación y +20% velocidad de proyectil.",
            apply(run) {
                run.weaponMod = "lance_tempest"; run.weaponAspect = "lance_tempest";
                run.damageMult = (run.damageMult || 1) + 0.22;
                run.bonusPierce = (run.bonusPierce || 0) + 2;
                run.projSpeedMult = (run.projSpeedMult || 1) + 0.20;
            }
        }
    ],
    katana: [
        {
            id: "katana_counter", weaponId: "katana", branch: "A",
            title: "Contragolpe",
            tag: "ASPECTO A · CONTRATO",
            desc: "Cada bala enemiga que rompes carga tu filo: el siguiente tajo pega +45% de daño crítico.",
            apply(run) { run.weaponMod = "katana_counter"; run.weaponAspect = "katana_counter"; }
        },
        {
            id: "katana_crescent", weaponId: "katana", branch: "B",
            title: "Media Luna",
            tag: "ASPECTO B · CONTRATO",
            desc: "Cada tajo lanza automáticamente una onda cortante larga que cruza la habitación y atraviesa enemigos.",
            apply(run) { run.weaponMod = "katana_crescent"; run.weaponAspect = "katana_crescent"; }
        },
        {
            id: "katana_phantom", weaponId: "katana", branch: "C",
            title: "Sombra de Filo",
            tag: "ASPECTO C · CONTRATO",
            desc: "+24% velocidad de proyección, +14% cadencia y +18% velocidad de vuelo.",
            apply(run) {
                run.weaponMod = "katana_phantom"; run.weaponAspect = "katana_phantom";
                run.projSpeedMult = (run.projSpeedMult || 1) + 0.24;
                run.fireRateMult = (run.fireRateMult || 1) * 0.86;
                run.moveSpeed = Math.round((run.moveSpeed || 315) * 1.18);
            }
        }
    ],
    pod: [
        {
            id: "pod_overclock", weaponId: "pod", branch: "A",
            title: "Sobrecarga Rápida",
            tag: "ASPECTO A · POD 9J",
            desc: "Hackea un 80% más rápido y aumenta el daño de tus proyectiles de Pod un +18%.",
            apply(run) { run.weaponMod = "pod_overclock"; run.weaponAspect = "pod_overclock"; }
        },
        {
            id: "pod_swarm", weaponId: "pod", branch: "B",
            title: "Ráfaga 9J",
            tag: "ASPECTO B · POD 9J",
            desc: "Tu Pod dispara un +55% más seguido (uno tras otro) y cada dardo pega +20% más fuerte.",
            apply(run) { run.weaponMod = "pod_swarm"; run.weaponAspect = "pod_swarm"; }
        },
        {
            id: "pod_link", weaponId: "pod", branch: "C",
            title: "Nodo Enjambre",
            tag: "ASPECTO C · POD 9J",
            desc: "+1 perforación, +20% daño de aliados hackeados y +25% guiado.",
            apply(run) {
                run.weaponMod = "pod_link"; run.weaponAspect = "pod_link";
                run.bonusPierce = (run.bonusPierce || 0) + 1;
                run.allyDamageMult = (run.allyDamageMult || 1) + 0.20;
                run.homingRank = (run.homingRank || 0) + 1;
            }
        }
    ],
    saphyros: [
        {
            id: "saphyros_twin", weaponId: "saphyros", branch: "A",
            title: "Lente de Zafiro Gemelo",
            tag: "ASPECTO A · SAPHYROS",
            desc: "Tras cada disparo, un eco óptico cruzado en X corta 0.24s después (62% daño) y ensancha +35% la ventana perfecta de recarga.",
            apply(run) { run.weaponMod = "saphyros_twin"; run.weaponAspect = "saphyros_twin"; }
        },
        {
            id: "saphyros_relay", weaponId: "saphyros", branch: "B",
            title: "Frecuencia de Relé",
            tag: "ASPECTO B · SAPHYROS",
            desc: "La línea cortada permanece sobrecalentada 0.75s dañando a quien la cruce. Recarga Perfecta garantiza crítico y +35% longitud.",
            apply(run) { run.weaponMod = "saphyros_relay"; run.weaponAspect = "saphyros_relay"; }
        },
        {
            id: "saphyros_prism", weaponId: "saphyros", branch: "C",
            title: "Prisma Dividido",
            tag: "ASPECTO C · SAPHYROS",
            desc: "+15% anchura de haz, +15% longitud y +10% crítico base.",
            apply(run) {
                run.weaponMod = "saphyros_prism"; run.weaponAspect = "saphyros_prism";
                run.homingRank = (run.homingRank || 0) + 1;
                run.projSpeedMult = (run.projSpeedMult || 1) + 0.14;
                run.critChance = (run.critChance || 0) + 0.10;
            }
        }
    ],
    scarf: [
        {
            id: "scarf_bastion", weaponId: "scarf", branch: "A",
            title: "Guardia Eterna",
            tag: "ASPECTO A · BUFANDA REAL",
            desc: "Amplía la ventana de Parry Perfecto (+0.06s); los bloqueos normales dan 1.8s de escudo y lanzan una onda de retorno (32 daño + empuje).",
            apply(run) { run.weaponMod = "scarf_bastion"; run.weaponAspect = "scarf_bastion"; }
        },
        {
            id: "scarf_judgment", weaponId: "scarf", branch: "B",
            title: "Juicio Carmesí",
            tag: "ASPECTO B · BUFANDA REAL",
            desc: "+2 Cargas Reales máximas, la Liberación Real ensancha su arco y cada carga acumulada suma +30% de daño.",
            apply(run) { run.weaponMod = "scarf_judgment"; run.weaponAspect = "scarf_judgment"; }
        },
        {
            id: "scarf_tempest", weaponId: "scarf", branch: "C",
            title: "Velo de Céfiro",
            tag: "ASPECTO C · BUFANDA REAL",
            desc: "+1 Carga Real máx., +25% alcance de liberación y +12% velocidad de vuelo.",
            apply(run) {
                run.weaponMod = "scarf_tempest"; run.weaponAspect = "scarf_tempest";
                run.bonusProjectiles = (run.bonusProjectiles || 0) + 1;
                run.projSpeedMult = (run.projSpeedMult || 1) + 0.20;
                run.moveSpeed = Math.round((run.moveSpeed || 315) * 1.12);
            }
        }
    ],
    interceptor: [
        {
            id: "int_overdrive", weaponId: "interceptor", branch: "A",
            title: "Tambor Carmesí",
            tag: "ASPECTO A · INTERCEPTOR",
            desc: "+25% cadencia de minigun, +20% acumulación de A.PHEM y al expirar sigilo activa +1s de daño extra.",
            apply(run) { run.weaponMod = "int_overdrive"; run.weaponAspect = "int_overdrive"; }
        },
        {
            id: "int_phantom", weaponId: "interceptor", branch: "B",
            title: "Protocolo 02-B",
            tag: "ASPECTO B · INTERCEPTOR",
            desc: "-22% cooldown de Viraje, +0.8s sigilo y +25% daño extra durante el segundo de emboscada.",
            apply(run) { run.weaponMod = "int_phantom"; run.weaponAspect = "int_phantom"; }
        },
        {
            id: "int_blackout", weaponId: "interceptor", branch: "C",
            title: "Pulso Apagón",
            tag: "ASPECTO C · INTERCEPTOR",
            desc: "+45% radio de explosión A.PHEM, +30% daño contra escudos y +1 perforación base.",
            apply(run) { run.weaponMod = "int_blackout"; run.weaponAspect = "int_blackout"; }
        }
    ]
};

export const SKILL_TREES = {
    dash: [
        {
            id: "dash_afterimage", skillId: "dash", branch: "A",
            title: "Estela Criogénica",
            tag: "LUNAR · DASH",
            desc: "Al impulsarte liberas una onda criogénica que daña enemigos cercanos y reduce -20% el enfriamiento.",
            apply(run) { run.skillMod = "dash_afterimage"; run.offCdMult = (run.offCdMult || 1) * 0.80; }
        },
        {
            id: "dash_phase", skillId: "dash", branch: "B",
            title: "Fase Deslizante",
            tag: "LUNAR · DASH",
            desc: "+0.20s de invulnerabilidad, impulso más largo y borras balas enemigas al atravesarlas.",
            apply(run) { run.skillMod = "dash_phase"; run.shieldDurBonus = (run.shieldDurBonus || 0) + 0.15; }
        }
    ],
    railgun: [
        {
            id: "rail_wide", skillId: "railgun", branch: "A",
            title: "Haz Espectral",
            tag: "LUNAR · RAILGUN",
            desc: "El haz se ensancha a 32px de impacto y gana +35% de daño de habilidad.",
            apply(run) { run.skillMod = "rail_wide"; }
        },
        {
            id: "rail_echo", skillId: "railgun", branch: "B",
            title: "Haz Doble",
            tag: "LUNAR · RAILGUN",
            desc: "Dispara dos haces paralelos simultáneos y reduce -18% el enfriamiento.",
            apply(run) { run.skillMod = "rail_echo"; run.offCdMult = (run.offCdMult || 1) * 0.82; }
        }
    ],
    shield: [
        {
            id: "shield_nova", skillId: "shield", branch: "A",
            title: "Estallido de Fase",
            tag: "LUNAR · ESCUDO",
            desc: "Al activarse libera una onda expansiva que daña y repele enemigos cercanos.",
            apply(run) { run.skillMod = "shield_nova"; }
        },
        {
            id: "shield_reflect", skillId: "shield", branch: "B",
            title: "Espejo Cuántico",
            tag: "LUNAR · ESCUDO",
            desc: "+0.45s de duración de escudo y otorga 2.2s de +25% cadencia al activarse.",
            apply(run) { run.skillMod = "shield_reflect"; }
        }
    ],
    flare: [
        {
            id: "flare_solar", skillId: "flare", branch: "A",
            title: "Bengala Incandescente",
            tag: "LUNAR · BENGALA",
            desc: "+40% de radio de halo luminoso y emite pulsos de daño solar a enemigos dentro.",
            apply(run) { run.skillMod = "flare_solar"; }
        },
        {
            id: "flare_double", skillId: "flare", branch: "B",
            title: "Baliza Gemela",
            tag: "LUNAR · BENGALA",
            desc: "Despliega dos bengalas en ángulo (±22°) y reduce -15% el enfriamiento.",
            apply(run) { run.skillMod = "flare_double"; run.offCdMult = (run.offCdMult || 1) * 0.85; }
        }
    ],
    greatsword: [
        {
            id: "gs_shockwave", skillId: "greatsword", branch: "A",
            title: "Onda Virtuosa",
            tag: "LUNAR · ESPADÓN",
            desc: "Al liberar el tajo proyecta una onda creciente perforante a través de la sala.",
            apply(run) { run.skillMod = "gs_shockwave"; }
        },
        {
            id: "gs_quick", skillId: "greatsword", branch: "B",
            title: "Templado Rápido",
            tag: "LUNAR · ESPADÓN",
            desc: "Carga un 32% más rápido y la detonación diferida inflige +25% más daño.",
            apply(run) { run.skillMod = "gs_quick"; }
        }
    ],
    emp: [
        {
            id: "emp_overcharge", skillId: "emp", branch: "A",
            title: "Sobrecarga Táctica",
            tag: "LUNAR · PULSO EMP",
            desc: "+30% de radio, +50% de daño y reembolsa 1.5s de recarga si golpea 3+ enemigos.",
            apply(run) { run.skillMod = "emp_overcharge"; }
        },
        {
            id: "emp_mend", skillId: "emp", branch: "B",
            title: "Pulso Reparador",
            tag: "LUNAR · PULSO EMP",
            desc: "Al aturdir a un enemigo con EMP recuperas +10 HP (una vez por sala).",
            apply(run) { run.skillMod = "emp_mend"; }
        }
    ],
    chrono: [
        {
            id: "chrono_warp", skillId: "chrono", branch: "A",
            title: "Dilatación 04:17",
            tag: "LUNAR · CRONÓMETRO",
            desc: "+1.4s de duración temporal y +25% de cadencia primaria mientras está activo.",
            apply(run) { run.skillMod = "chrono_warp"; }
        },
        {
            id: "chrono_shatter", skillId: "chrono", branch: "B",
            title: "Fractura Temporal",
            tag: "LUNAR · CRONÓMETRO",
            desc: "Al terminar la dilatación detona una onda de choque y limpia proyectiles cercanos.",
            apply(run) { run.skillMod = "chrono_shatter"; }
        }
    ]
};
