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
    aphyl:          { name: "APHYL",                 radius: 35, hpMult: 1.0  }
};

export function getEnemyPoolForRoom(floor, room) {
    if (floor === 1) {
        return room === 1
            ? ["chess_pawn", "chess_bishop", "chess_rook", "chess_pawn"]
            : ["chess_pawn", "chess_bishop", "chess_rook", "chess_knight"];
    }
    return ["drone", "turret", "charger"];
}

export const HP_PER_HEART = 20;

export function getRoomHpScale(floor, room) {
    return 1 + (room - 1) * 0.18 + (floor - 1) * 0.45;
}

export function getZoneDamageMult(floor = 1, room = 1) {
    return 1 + (Math.max(1, floor) - 1) * 0.35 + (Math.max(1, room) - 1) * 0.10;
}
