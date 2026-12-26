// Pure DOM-free Boss Bar State Calculator (shared by HUD & automated tests!)
// Computes name, subtitle, live theme, phase threshold ticks, status chip & delayed white drain bar.

export function computeBossBarModel(boss, allEnemies = [], prevState = null) {
    if (!boss) {
        return { visible: false, ghostPct: 0, hpPct: 0, bossKey: null };
    }
    const rawParts = String(boss.bossTitle || "").split(" //");
    const name = rawParts[0].trim() || "JEFE";
    const sub = (rawParts[1] || "").trim();
    const maxHp = Math.max(1, boss.maxHp || 1);
    const hp = Math.max(0, Math.min(maxHp, boss.hp ?? 0));
    const hpPct = (hp / maxHp) * 100;
    const bossKey = `${boss.kind || "boss"}:${boss.phase || 1}:${name}`;

    // Delayed white drain bar ("Souls / Elden Ring" trail): snaps UP on new boss/phase, lags slowly DOWN on hits!
    let ghostPct = hpPct;
    if (prevState && prevState.bossKey === bossKey) {
        if (hpPct < prevState.ghostPct) {
            const drop = prevState.ghostPct - hpPct;
            ghostPct = Math.max(hpPct, prevState.ghostPct - Math.max(0.45, drop * 0.14));
        } else {
            ghostPct = hpPct;
        }
    }

    // Phase threshold ticks showing upcoming shifts without spoiling text!
    let ticks = [];
    if (boss.kind === "deux_boss" && (boss.phase || 1) === 1) ticks = [25, 50];
    else if (boss.kind === "deux_boss" && boss.phase === 2) ticks = [50];
    else if (boss.kind === "chess_boss" && (boss.phase || 1) === 1) ticks = [50];
    else if (boss.kind === "theater_princess" && (boss.phase || 1) === 1) ticks = [52];

    // Live combat status pill
    let status = "";
    let statusTone = "";
    if (boss.stunTimer > 0 || (boss.vulnerableStun > 0 && !boss.introActive && !boss.p2CinemaActive && !boss.dying)) {
        status = "VULNERABLE";
        statusTone = "stun";
    } else if (boss.parryActive) {
        status = "GUARDIA";
        statusTone = "guard";
    } else if (boss.mirageWindow > 0) {
        status = "REAL";
        statusTone = "gold";
    } else if (boss.invuln) {
        status = "PROTEGIDO";
        statusTone = "invuln";
    } else if (boss.kind === "theater_princess") {
        const aliveArms = (allEnemies || []).filter((e) => e && (e.kind === "princess_arm_left" || e.kind === "princess_arm_right") && !e.broken && e.hp > 0).length;
        if (aliveArms > 0) {
            status = `ESCUDO ×${aliveArms}`;
            statusTone = "guard";
        }
    }

    // Cohesive theme accent matching each boss's zone aesthetic
    let theme = "default";
    if (boss.kind === "deux_boss") theme = boss.phase === 2 ? "deux_dei" : "deux";
    else if (boss.kind === "theater_princess") theme = "princess";
    else if (boss.kind === "chess_boss") theme = boss.phase === 2 ? "queen" : "default";
    else if (
        boss.bossTitle
        && (
            boss.kind === "chess_miniboss"
            || boss.kind === "chess_knight_boss"
            || boss.kind === "chess_bishop_boss"
            || boss.kind === "miniboss"
            || boss.kind === "theater_guard"
            || boss.isRealityElite
        )
    ) {
        theme = "miniboss";
    }

    const bleedPct = (boss.bleedBuild || 0) > 0 && (boss.bleedMax || 0) > 0
        ? Math.min(100, Math.round((boss.bleedBuild / boss.bleedMax) * 100))
        : 0;
    if (!status && bleedPct > 0) {
        status = `HEMORRAGIA ${bleedPct}%`;
        statusTone = "bleed";
    }

    return {
        visible: true,
        bossKey,
        name,
        sub,
        hpPct,
        ghostPct,
        ticks,
        status,
        statusTone,
        bleedPct,
        theme,
        hitPulse: Boolean(boss.hitFlash > 0)
    };
}
