// Zona 3 — «Deux / Deux Dei» Shared Constants, Tuning & State Builders
// Single place to swap MP3 tracks, tune HP/damage, camera framing, covers & clash pacing.
// 100% DOM-free.

import { HP_PER_HEART } from "../../data/enemies-config.js";

// Temporary MP3s using Aphyn's Phase 1 & Phase 2 tracks — swap to deux_fase1/2.mp3 when ready!
export const DEUX_MP3_P1 = "assets/audio/bgm/boss-music-fase1.mp3";
export const DEUX_MP3_P2 = "assets/audio/bgm/boss-music-fase2.mp3";
export const DEUX_BEAT_MARKS = [12, 24, 36, 48, 60];

export const DEUX_W = 680;
export const DEUX_H = 380;
export const DEUX_WALL_PAD = 42;
export const DEUX_NORTH_WALL_Y = -288; // Panoramic 04:17 monitor wall edge (Phase 1)

// Buffed HP: 3x Phase 1 (4500 -> 13500) & 4x Phase 2 (6500 -> 26000)!
export const DEUX_P1_HP = 13500;
export const DEUX_P2_HP = 26000;

export const DEUX_CAM_DEFAULTS = {
    p1Zoom: 0.93,     // Zoomed-out framing so player reads full 1v1 arena clearly
    p2Zoom: 0.91,     // Slightly wider framing for supersonic Moon & Space choreography
    introWallZoom: 1.56,
    introZoom: 1.44,
    clashZoom: 1.26,  // Dramatic zoom onto beam collision point
    crackZoom: 1.20   // Brief punch-in when wing cracks at 50%
};

// Explicit damage values (> 4 so damagePlayer applies exact HP instead of multiplying by Zona 3 roomMult)
export const DEUX_DMG = {
    bulletLight: 22,
    bullet: 26,
    bulletHeavy: 30,
    bulletP2Heavy: 32,
    echo: 24,
    echoRing: 28,
    lance: 32,
    katanaSlash: 34,
    katanaTrail: 28,
    podShot: 20,
    mortar: 32,
    parryReflect: 26,
    clockBeam: 34,
    phantomStrike: 34,
    mirageSlash: 34,
    debris: 32,
    fallen: 32,
    laser: 38,
    clashLoss: 40
};

export const DEUX_CLASH_CFG = {
    startProgress: 0.22,
    clickGain: 0.068,
    p1MaxT: 7.8,
    p2MaxT: 7.4,
    finalMaxT: 8.4,
    p1Pushback: 0.19,
    p2Pushback: 0.23,
    finalPushback: 0.25,
    p1BonusDmg: 1150,
    p2BonusDmg: 2200,
    mirageCounterDmg: 1350,
    stunSec: 1.6
};

export const DEUX_TIMINGS = {
    introWallPanSec: 1.10,
    introVisorSec: 1.85,
    introDialogueSec: 2.35,
    crackBeatSec: 1.35,
    transformCoronateSec: 1.25,
    transformDialogueSec: 2.30,
    breakoutDurSec: 1.20,
    spaceLiftSec: 1.05,
    spaceBreachSec: 1.20,
    defeatLineSec: 1.7,
    clockActSec: 10.5,
    fallenActSec: 10.0,
    arsenalActSec: 8.5,
    clashCooldownSec: 1.3
};

export function createDeuxCovers() {
    // 4 Destructible LED simulation cover panels for genuine 1v1 PvP positioning!
    return [
        { id: "cov_nw", x: -290, y: -74, w: 86, h: 42, hp: 320, maxHp: 320, broken: false, hitFlash: 0 },
        { id: "cov_ne", x:  290, y: -74, w: 86, h: 42, hp: 320, maxHp: 320, broken: false, hitFlash: 0 },
        { id: "cov_sw", x: -250, y: 148, w: 86, h: 42, hp: 320, maxHp: 320, broken: false, hitFlash: 0 },
        { id: "cov_se", x:  250, y: 148, w: 86, h: 42, hp: 320, maxHp: 320, broken: false, hitFlash: 0 }
    ];
}

export function createDeuxBossEntity(phase = 1) {
    const isP2 = phase === 2;
    const maxHp = isP2 ? DEUX_P2_HP : DEUX_P1_HP;
    return {
        kind: "deux_boss",
        x: isP2 ? 240 : 0,
        y: isP2 ? -40 : -158,
        vx: 0, vy: 0,
        radius: isP2 ? 36 : 26,
        hp: maxHp,
        maxHp,
        phase,
        bossTitle: isP2 ? "DEUX DEI // ELEGIDO DEL NÚCLEO" : "DEUX // MODELO MK-00 · SIN NÚMERO VISIBLE",
        serialCode: "MK-00",
        model: isP2 ? "DEI-00" : "MK-00",
        faceAng: isP2 ? Math.PI : -Math.PI / 2,
        bowTimer: 0,
        bowScale: 1,
        visorDim: 1,
        hitFlash: 0,
        squashX: 1, squashY: 1,
        hasLOS: true,
        visibleInLight: true,
        invuln: false,
        stunTimer: 0,
        fireTimer: 1.0,
        actionTimer: 0.9,
        actionIdx: 0,
        wingCracked: isP2,
        coronated: isP2,
        parryActive: false,
        parryTimer: 0,
        mirageWindow: 0,
        dashState: null,
        visorOn: isP2
    };
}

export function createDeuxState(phase = 1, skipIntro = false) {
    const isP2 = phase === 2;
    const playIntro = !isP2 && !skipIntro;
    return {
        phase,
        p2Biome: isP2 ? "moon" : "bunker", // bunker | moon (100%->50%) | space (50%->0%)
        scrollX: 0,
        scrollY: 0,
        scrollSpeed: isP2 ? 1320 : 0, // Phase 1 = stationary 1v1 plaza | Phase 2 = supersonic illusion!
        backdropStage: isP2 ? 2 : 0,
        saphyBlessed: isP2,
        aphynBeamAlpha: 0,
        saphyBeamAlpha: 0,
        breakoutFlash: 0,
        introActive: playIntro,
        introT: 0,
        introStage: 0,
        introDialogueShown: false,
        crackBeatTimer: 0,
        spaceAscentActive: false,
        spaceAscentT: 0,
        spaceAscentStage: 0, // 0: lift-off | 1: VN dialogue | 2: orbital breach
        spaceAscentDialogueShown: false,
        spaceAscentTimer: 0,
        ascentThrusterAlpha: 0,
        p2Hit50: false,
        p2Hit20: false,
        finalClashDone: false,
        hit50: isP2,
        hit25: isP2,
        transforming: false,
        transformT: 0,
        transformStage: 0, // 0: collapse | 1: Aphyn crown | 2: dialogue | 3: roof breakout
        breakoutT: 0,
        defeating: false,
        defeatT: 0,
        deathStage: 0,
        deathStageT: 0,
        wingsOffCount: 0,
        wingFlowerTimers: [0, 0, 0, 0, 0, 0],
        deathPetals: [],
        driftingWeapon: null,
        aphynFarewellRing: 0,
        anchorPullAlpha: 0,
        finalPetal: null,
        deathBossAlpha: 1,
        deathVnBusy: false,
        defeatLineShown: false,
        vacuumHoldTimer: 0,
        act: isP2 ? "clock" : "duel", // duel | clock | fallen | arsenal | clash
        actTimer: 0,
        actStep: 0,
        cycleCount: 0,
        slowRainTimer: 0,
        radioLine: null, // { speaker, text, color, t, maxT }
        tiltAngle: playIntro ? -0.045 : 0,
        targetTilt: playIntro ? -0.045 : 0,
        letterbox: playIntro ? 1.0 : 0,
        targetLetterbox: playIntro ? 1.0 : 0,
        cam: playIntro
            ? { x: 0, y: -222, zoom: DEUX_CAM_DEFAULTS.introWallZoom }
            : { x: 0, y: 0, zoom: isP2 ? DEUX_CAM_DEFAULTS.p2Zoom : DEUX_CAM_DEFAULTS.p1Zoom },
        camTarget: playIntro
            ? { x: 0, y: -222, zoom: DEUX_CAM_DEFAULTS.introWallZoom }
            : { x: 0, y: 0, zoom: isP2 ? DEUX_CAM_DEFAULTS.p2Zoom : DEUX_CAM_DEFAULTS.p1Zoom },
        covers: isP2 ? [] : createDeuxCovers(),
        afterimages: [],
        lances: [],
        katanaLines: [],
        echoPods: [],
        mortars: [],
        echoShots: [],
        laserSweeps: [],
        fallenShips: [],
        clockBeams: [],      // Rotating golden/cyan clock-hand beams (Phase 2 Act A)
        phantomStrikes: [],  // 04:17 locked player silhouette lightning strikes (Phase 2 Act A)
        mirageClones: [],    // Triangle holographic decoys + real crown glint (Phase 2 Act B)
        debrisDrops: [],     // Streaking lunar/orbital monolith debris w/ floor shadow (Phase 2 Act B)
        clash: null,
        impactFrame: 0
    };
}

export function applySaphyResonanceBuff(g) {
    if (!g.run) return;
    if (g.run._saphyDeuxBuffApplied) {
        g.run.hp = Math.min(g.run.maxHp, g.run.hp + Math.round(g.run.maxHp * 0.4));
        return;
    }
    g.run._saphyDeuxBuffApplied = true;
    g.run.maxHp = (g.run.maxHp || 120) + HP_PER_HEART * 2;
    g.run.hp = Math.min(g.run.maxHp, (g.run.hp || g.run.maxHp) + Math.round(g.run.maxHp * 0.55));
    g.run.damageMult = (g.run.damageMult || 1) * 1.48;
    g.run.fireRateMult = (g.run.fireRateMult || 1) * 0.84;
    g.run.offCdMult = (g.run.offCdMult || 1) * 0.76;
    g.run.defCdMult = (g.run.defCdMult || 1) * 0.76;
    g.run.moveSpeed = Math.max(395, Math.round((g.run.moveSpeed || 355) * 1.12));
    if (Array.isArray(g.run.boons) && !g.run.boons.includes("Resonancia de Saphy")) {
        g.run.boons.push("Resonancia de Saphy");
    }
}

export function ensureDeuxRun(g, isPhase2 = false) {
    const up = g.save?.upgrades || {};
    if (!g.run) {
        const baseMaxHp = (1 + (up.maxHp || 0) + (g.save?.unlockedWing ? 1 : 0)) * HP_PER_HEART;
        const cd = Math.pow(0.91, up.skillCd || 0);
        g.run = {
            hp: Math.max(HP_PER_HEART * 6, baseMaxHp),
            maxHp: Math.max(HP_PER_HEART * 6, baseMaxHp),
            gold: 0, goldGainMult: 1 + (up.startGold || 0) * 0.12,
            kills: 0, elapsedSec: 0, tookDamage: false,
            damageMult: 1 + (up.damage || 0) * 0.12,
            fireRateMult: Math.pow(0.91, up.fireRate || 0),
            moveSpeed: Math.round(355 * (1 + (up.moveSpeed || 0) * 0.085)),
            offCdMult: cd, defCdMult: cd, railDmgMult: 1, shieldDurBonus: 0,
            accuracyFactor: Math.max(0.06, 1 - (up.accuracy || 0) * 0.185),
            spreadTighten: Math.max(0.58, 1 - (up.accuracy || 0) * 0.08),
            projSpeedMult: 1 + (up.projSpeed || 0) * 0.13,
            bonusPierce: up.pierce || 0,
            bonusProjectiles: up.amount || 0,
            homingRate: [0, 0.48, 0.92, 1.42, 1.98][Math.min(4, up.homing || 0)] || 0,
            armorRank: up.armor || 0,
            armorReduction: (up.armor || 0) * 3,
            bonusIFrames: (up.armor || 0) * 0.25,
            lightRank: 4, lightHaloR: 420, lightOuterHalf: 1.0, lightDarkAlpha: 0, lightBoostAlpha: 0, nightVision: true,
            boons: []
        };
    }
    g.run.nightVision = true;
    g.run.moveSpeed = Math.max(355, g.run.moveSpeed || 355);
    if (isPhase2) applySaphyResonanceBuff(g);
}
