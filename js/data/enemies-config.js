// Data-Driven Enemy & Floor Bestiary Registry (Hades II-style Content-as-Data)
// Scaling a new floor (Floor 2 Chains / Floor 3 Glitch) is as simple as adding entries & floor pools here!

export const ENEMY_REGISTRY = {
    drone:          { name: "DRON CÚBICO",          radius: 18, hpMult: 1.0  },
    turret:         { name: "TORRETA DE FASE",       radius: 18, hpMult: 1.3  },
    charger:        { name: "ARIETE VECTORIAL",      radius: 18, hpMult: 1.0  },
    miniboss:       { name: "CENTINELA DEL BÚNKER",  radius: 28, hpMult: 1.0  },
    chess_pawn:        { name: "PEÓN DE ASALTO",        radius: 17, hpMult: 0.92 },
    chess_bishop:      { name: "ALFIL DE FASE",         radius: 19, hpMult: 1.05 },
    chess_rook:        { name: "TORRE BLINDADA",        radius: 22, hpMult: 1.80 },
    chess_knight:      { name: "CABALLO SALTADOR",      radius: 20, hpMult: 1.25 },
    chess_miniboss:    { name: "TORRE REAL",            radius: 30, hpMult: 1.0  },
    chess_knight_boss: { name: "CABALLO REAL",          radius: 29, hpMult: 1.0  },
    chess_bishop_boss: { name: "ALFIL CORONADO",        radius: 28, hpMult: 1.0  },
    chess_boss:        { name: "PEÓN DEL TABLERO",      radius: 30, hpMult: 1.0  },
    mg_drone:       { name: "INTERCEPTOR",           radius: 15, hpMult: 0.8  },
    theater_puppet:     { name: "TÍTERE DE MADERA",      radius: 18, hpMult: 1.00 },
    theater_bush:       { name: "ARBUSTO CON RUEDAS",    radius: 21, hpMult: 1.32 },
    theater_sprite:     { name: "HADA DE PAPEL",         radius: 16, hpMult: 0.85 },
    theater_lantern:    { name: "FAROL DE ESCENA",       radius: 17, hpMult: 0.95 },
    theater_guard:      { name: "GUARDIA DE HOJALATA",   radius: 22, hpMult: 1.50 },
    theater_actor:      { name: "ECO DE TRAMOYA",        radius: 20, hpMult: 1.30 },
    theater_jester:     { name: "BUFÓN DE RESORTE",      radius: 19, hpMult: 1.15 },
    theater_cello:      { name: "VIOLONCHELO VIVIENTE",  radius: 23, hpMult: 1.40 },
    theater_swan:       { name: "CISNE DE PAPEL",        radius: 19, hpMult: 1.25 },
    theater_chandelier: { name: "CANDELABRO CAÍDO",      radius: 24, hpMult: 1.65 },
    theater_princess:    { name: "LA PRINCESA MUY MUY MUY MALVADA", radius: 48, hpMult: 1.0 },
    princess_arm_left:   { name: "MANO DE MARFIL (UTILERÍA)",       radius: 32, hpMult: 1.0 },
    princess_arm_right:  { name: "MANO ESPECTRAL (REFLECTOR)",      radius: 32, hpMult: 1.0 },
    pilot_assault:       { name: "CHASIS DE ASALTO",                radius: 18, hpMult: 1.00 },
    pilot_bastion:       { name: "BASTIÓN BLINDADO",                radius: 22, hpMult: 1.55 },
    pilot_sniper:        { name: "TIRADOR RAILGUN",                 radius: 19, hpMult: 0.92 },
    pilot_mortar:        { name: "ARTILLERÍA MORTERO",              radius: 22, hpMult: 1.25 },
    pilot_blade:         { name: "INTERCEPTADOR",                   radius: 18, hpMult: 0.96 },
    pilot_pod:           { name: "ECO DE POD",                      radius: 16, hpMult: 0.78 },
    deux_boss:           { name: "DEUX",                            radius: 28, hpMult: 1.0  },
    aphyl:               { name: "APHYL",                           radius: 35, hpMult: 1.0  }
};

export function getEnemyPoolForRoom(floor, room) {
    if (floor === 1) {
        return room === 1
            ? ["chess_pawn", "chess_bishop", "chess_rook", "chess_pawn"]
            : ["chess_pawn", "chess_bishop", "chess_rook", "chess_knight"];
    }
    if (floor === 2) {
        if (room <= 1) return ["theater_puppet", "theater_bush", "theater_sprite", "theater_lantern"];
        if (room === 2) return ["theater_guard", "theater_actor", "theater_jester", "theater_cello"];
        return ["theater_swan", "theater_chandelier"];
    }
    if (floor === 3) {
        if (room <= 1) return ["pilot_assault", "pilot_bastion"];
        if (room === 2) return ["pilot_assault", "pilot_bastion", "pilot_sniper", "pilot_mortar"];
        return ["pilot_assault", "pilot_bastion", "pilot_sniper", "pilot_mortar", "pilot_blade", "pilot_pod"];
    }
    return ["drone", "turret", "charger"];
}

export const HP_PER_HEART = 20;

export function getRoomHpScale(floor, room) {
    return 1 + (room - 1) * 0.18 + (floor - 1) * 0.55;
}

export function getZoneDamageMult(floor = 1, room = 1) {
    const f = Math.max(1, floor);
    const r = Math.max(1, room);
    if (f === 3) {
        return r <= 1 ? 2.10 : (r === 2 ? 2.45 : 2.85);
    }
    return 1 + (f - 1) * 0.60 + (r - 1) * 0.10;
}

// Guaranteed strictly tougher than Zone 1 final room (1-5 base HP ~125) even on direct entry!
export function getTheaterEnemyBaseHp(act = 1, waveIdx = 0) {
    const z1FinalBase = 2.5 * 1.45 * HP_PER_HEART * (1 + 4 * 0.18); // ~124.7 HP
    const actMult = act === 1 ? 1.24 : (act === 2 ? 1.62 : 2.12);
    const waveMult = 1 + waveIdx * 0.085;
    return Math.round(z1FinalBase * actMult * waveMult);
}
