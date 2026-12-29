// Zona 3 — «Deux Dei» Phase 2: Aphyn vs Saphy Coronation Cinematic & Full-Arena Moon/Space Bossfight!
// Mechanically a full 360° free-arena bossfight while the Lunar Surface (100%->50%) and Deep Space
// (50%->0%) streak past beneath at extreme speed!
// 100% DOM-free.

import {
    DEUX_W, DEUX_H, DEUX_WALL_PAD,
    DEUX_MP3_P2, DEUX_P2_HP, DEUX_DMG, DEUX_TIMINGS, DEUX_CAM_DEFAULTS,
    applySaphyResonanceBuff
} from "./constants.js";
import { getDeuxBeatSec, getDeuxBarSec } from "./beat-clock.js";
import {
    shootDeux, spawnDeuxAfterimage, spawnDeuxClockBeams, spawnDeuxPhantomStrikes,
    spawnDeuxMirageAmbush, spawnDeuxDebrisDrop, spawnDeuxKatanaDash,
    spawnDeuxMassLanceRing, spawnDeuxMortarRing, setDeuxRadioLine
} from "./attacks.js";
import { startDeuxClash } from "./clash.js";
import { triggerDeuxSpaceAscent } from "./cinematics.js";
import { DEUX_RADIO_LINES, getDeuxCoronationLines } from "../../dialogue/story/reality.js";

export function triggerDeuxPhase2Transition(g, boss) {
    const d = g.deux;
    if (!d || d.phase === 2 || d.transforming) return;
    d.transforming = true;
    d.transformT = 0;
    d.transformStage = 0;
    d.breakoutT = 0;
    d.clash = null;
    d.laserSweeps = [];
    d.fallenShips = [];
    d.echoShots = [];
    d.lances = [];
    d.katanaLines = [];
    d.echoPods = [];
    d.mortars = [];
    d.covers = [];
    g.bullets = [];

    boss.hp = 1;
    boss.invuln = true;
    boss.parryActive = false;
    boss.dashState = null;
    boss.x = 0; boss.y = -76;
    boss.faceAng = Math.PI / 2;
    g.ship.x = 0; g.ship.y = 176; g.ship.angle = 0;

    d.camTarget = { x: 0, y: -56, zoom: 1.32 };
    d.targetTilt = 0.032;
    d.targetLetterbox = 0.92;
    d.impactFrame = 0.28;
    d.backdropStage = 2;
    g.r2d?.addFlash?.(0.55, "255, 255, 255");
    g.r2d?.addShake?.(18);
    g.audio?.playSfx?.("glass");
    g.audio?.playSfx?.("seal");
    g.audio?.preloadSpecialTrack?.(DEUX_MP3_P2);
    // Continuous underwater tension bed throughout Coronation instead of dead silence!
    if (typeof g.audio?.setSpecialMusicFilter === "function") {
        g.audio.setSpecialMusicFilter(620, 0.95);
        g.audio.setSpecialMusicGain?.(0.26, 0.95);
    } else if (g.audio?.specialAudio) {
        try { g.audio.specialAudio.pause(); } catch {}
        g.audio.specialAudio = null;
    }
}

export function updateDeuxTransformation(g, d, boss, rawDt) {
    if (!boss) return;
    d.transformT += rawDt;

    // Stage 1: Aphyn's Crimson-Gold Signal Pillar descends from the core & crowns Deux Dei!
    if (d.transformStage === 0 && d.transformT >= DEUX_TIMINGS.transformCoronateSec) {
        d.transformStage = 1;
        d.aphynBeamAlpha = 1.0;
        boss.coronated = true;
        boss.wingCracked = true;
        d.camTarget = { x: 0, y: -72, zoom: 1.40 };
        d.targetTilt = -0.04;
        g.r2d?.addFlash?.(0.45, "255, 210, 130");
        g.r2d?.spawnRing?.(boss.x, boss.y, "#e5c158", 210);
        g.r2d?.addShake?.(14);
        g.audio?.playSfx?.("thunder");
    }

    // Stage 2: Aphyn vs Saphy Resonance Dialogue -> Saphy empowers Player!
    if (d.transformStage === 1 && d.transformT >= DEUX_TIMINGS.transformDialogueSec) {
        d.transformStage = 2;
        const beginBreakout = () => {
            d.transformStage = 3;
            d.breakoutT = 0;
            d.saphyBlessed = true;
            d.saphyBeamAlpha = 1.0;
            d.aphynBeamAlpha = 0.85;
            applySaphyResonanceBuff(g);
            d.camTarget = { x: 0, y: 20, zoom: 1.18 };
            d.targetTilt = 0.03;
            g.r2d?.addFlash?.(0.45, "156, 230, 242");
            g.r2d?.spawnRing?.(g.ship.x, g.ship.y, "#6ee7ff", 190);
            g.r2d?.addShake?.(15);
            g.audio?.playSfx?.("crystal");
            g.audio?.playSfx?.("deux_transition_riser", { dur: DEUX_TIMINGS.breakoutDurSec });
            g.audio?.fadeStopSpecialTrack?.(DEUX_TIMINGS.breakoutDurSec * 0.72, 220);
        };
        const lines = getDeuxCoronationLines();
        if (g.ui?.showVN) {
            g.ui.showVN(lines, "RESONANCIA // APHYN VS SAPHY", beginBreakout);
        } else {
            beginBreakout();
        }
    }

    // Stage 3: Both ships shatter the bunker ceiling and burst onto the Lunar Surface!
    if (d.transformStage === 3) {
        d.breakoutT += rawDt;
        d.aphynBeamAlpha = Math.max(0, d.aphynBeamAlpha - rawDt * 0.9);
        d.saphyBeamAlpha = Math.max(0, d.saphyBeamAlpha - rawDt * 0.9);
        boss.y -= 120 * rawDt;
        g.ship.y -= 120 * rawDt;
        if (d.breakoutT >= DEUX_TIMINGS.breakoutDurSec) {
            finishDeuxPhase2Transition(g, boss);
        }
    }
}

export function finishDeuxPhase2Transition(g, boss) {
    const d = g.deux;
    d.transforming = false;
    d.aphynBeamAlpha = 0;
    d.saphyBeamAlpha = 0;
    d.breakoutFlash = 1.0;
    d.phase = 2;
    d.p2Biome = "moon";
    d.saphyBlessed = true;
    applySaphyResonanceBuff(g);

    d.act = "clock";
    d.actTimer = 0;
    d.actStep = 0;
    d.scrollSpeed = 1320;
    d.targetTilt = 0;
    d.targetLetterbox = 0;
    d.camTarget = { x: 0, y: 0, zoom: DEUX_CAM_DEFAULTS.p2Zoom };

    boss.maxHp = DEUX_P2_HP;
    boss.hp = DEUX_P2_HP;
    boss.phase = 2;
    boss.radius = 36;
    boss.wingCracked = true;
    boss.coronated = true;
    boss.visorOn = true;
    boss.invuln = false;
    boss.x = 220; boss.y = -40;
    g.ship.x = -210; g.ship.y = 40;

    boss.bossTitle = "DEUX DEI // ELEGIDO DEL NÚCLEO";
    boss.model = "DEI-02";
    d.impactFrame = 0.30;
    g.r2d?.addFlash?.(0.65, "230, 248, 255");
    g.r2d?.addShake?.(22);
    g.r2d?.spawnRing?.(boss.x, boss.y, "#e5c158", 260);
    // ~0.45s tight lunar vacuum breath right after shattering bunker roof before slamming into Phase 2 drop!
    d.vacuumHoldTimer = 0.45;
    d.pendingAct = null;
    d.pendingActWait = 0;
    g.audio?.playSfx?.("thunder");
    g.events?.emit?.("boss:presentation", {
        kicker: "SUPERFICIE LUNAR // ELEGIDO DE APHYN",
        name: "DEUX DEI",
        sub: "ECOS DEL NÚCLEO · RESONANCIA ACTIVA"
    });
    const rl = DEUX_RADIO_LINES.p2_start;
    setDeuxRadioLine(d, rl.speaker, rl.text, rl.color, 4.4, g.audio, rl.voiceSrc);
    g.syncHUD?.(false);
}

function switchPhase2Act(d, nextAct, audio = null) {
    d.act = nextAct;
    d.actTimer = 0;
    d.actStep = 0;
    d.pendingAct = null;
    d.pendingActWait = 0;
    const key = nextAct === "clock" ? "act_clock" : (nextAct === "fallen" ? "act_fallen" : "act_arsenal");
    const rl = DEUX_RADIO_LINES[key];
    if (rl) setDeuxRadioLine(d, rl.speaker, rl.text, rl.color, 4.0, audio, rl.voiceSrc);
}

function requestPhase2Act(d, nextAct, rawDt, audio = null) {
    if (nextAct === "clash") {
        d.act = "clash"; d.actTimer = 0; d.actStep = 0;
        d.pendingAct = null; d.pendingActWait = 0;
        return;
    }
    const bc = d.beatClock;
    if (!bc || bc.onBar || d.pendingActWait >= getDeuxBarSec(d)) {
        switchPhase2Act(d, nextAct, audio);
        return;
    }
    d.pendingAct = nextAct;
    d.pendingActWait += rawDt;
}

export function updatePhase2Choreography(g, boss, d, dt, nowSec) {
    const pct = boss.hp / Math.max(1, boss.maxHp);

    // 50% Phase 2 Shift: Launch full Moon -> Space Ascent Cinematic & Dialogue!
    if (pct <= 0.5 && !d.p2Hit50) {
        triggerDeuxSpaceAscent(g, d, boss);
        return;
    }
    if (pct <= 0.2 && !d.p2Hit20) {
        d.p2Hit20 = true;
        const rl = DEUX_RADIO_LINES.p2_low;
        setDeuxRadioLine(d, rl.speaker, rl.text, rl.color, 4.5, g.audio, rl.voiceSrc);
    }

    d.actTimer += dt;
    const inSpace = d.p2Biome === "space";
    const speedUp = (inSpace ? 1.14 : 1.0) + Math.min(0.28, d.cycleCount * 0.07);

    // Always face player smoothly across the full 360° arena
    const aim = Math.atan2(g.ship.y - boss.y, g.ship.x - boss.x);
    boss.faceAng = aim;

    // Leave subtle seraphic golden afterimage ribbons during fast flight
    if (Math.floor((nowSec + dt) * 9) !== Math.floor(nowSec * 9)) {
        spawnDeuxAfterimage(d, boss, inSpace ? "#b892ff" : "#e5c158");
    }

    if (d.act === "clock") {
        // Act A — Carril del Reloj (04:17): Anchor near center -> Clockwork Light Hands + Phantom 04:17 Strikes!
        const tx = Math.cos(nowSec * 1.1) * 95;
        const ty = Math.sin(nowSec * 1.4) * 75;
        boss.x += (tx - boss.x) * Math.min(1, dt * 3.8);
        boss.y += (ty - boss.y) * Math.min(1, dt * 3.8);
        if (!d.spaceAscentTimer) d.targetTilt = Math.sin(nowSec * 1.8) * 0.024;

        if (d.actStep === 0) {
            const bar = getDeuxBarSec(d);
            spawnDeuxClockBeams(g, d, boss.x, boss.y, inSpace ? 3 : 2, (Math.PI / (bar * 2)) * (inSpace ? 1.25 : 1.0));
            boss.fireTimer = getDeuxBeatSec(d) * 3;
            d.actStep = 1;
        }
        // Subtle 04:17 horological downbeat tick each bar during the Clock Act!
        if (d.beatClock?.onBar && d.clockBeams.length > 0) {
            g.audio?.playSfx?.("deux_clock_tick", { alt: (d.beatClock.barIndex % 2) === 1, intensity: 0.42 });
        }
        boss.fireTimer -= dt;
        if (boss.fireTimer <= 0) {
            boss.fireTimer = (getDeuxBeatSec(d) * 3) / speedUp;
            if (d.actStep % 3 === 0) {
                spawnDeuxPhantomStrikes(g, d, inSpace ? 5 : 4);
            } else {
                // Counter-rotating star-pulse ring
                const count = inSpace ? 10 : 8;
                for (let k = 0; k < count; k++) {
                    const a = (Math.PI * 2 * k) / count + d.actStep * 0.35;
                    shootDeux(g, boss.x, boss.y, Math.cos(a) * 360, Math.sin(a) * 360, k % 2 === 0, DEUX_DMG.echoRing, k % 2 === 1);
                }
                g.audio?.playSfx?.("enemy_bastion");
            }
            d.actStep += 1;
        }
        if (d.actTimer >= DEUX_TIMINGS.clockActSec) {
            d.clockBeams = [];
            // Snap cleanly onto the next bar downbeat when running continuously (instant if dt jumped past actSec!)
            if (dt >= 0.5) switchPhase2Act(d, "fallen", g.audio);
            else requestPhase2Act(d, "fallen", dt, g.audio);
        }
    } else if (d.act === "fallen") {
        // Act B — Coro de los Caídos: 360° seraphic sweep + Squadron Waves + Mirage Triangle + Orbital Debris!
        if (boss.mirageWindow <= 0) {
            const orbitA = nowSec * 1.25;
            const tx = Math.cos(orbitA) * 260;
            const ty = Math.sin(orbitA * 1.5) * 165;
            boss.x += (tx - boss.x) * Math.min(1, dt * 3.6);
            boss.y += (ty - boss.y) * Math.min(1, dt * 3.6);
        }
        if (!d.spaceAscentTimer) d.targetTilt = -0.022;

        boss.fireTimer -= dt;
        if (boss.fireTimer <= 0) {
            boss.fireTimer = getDeuxBarSec(d) / speedUp; // Exact 1-bar cadence (1.614s) @ 148.7 BPM!
            if (d.actStep === 1) {
                spawnDeuxMirageAmbush(g, d, boss);
            } else {
                // Zero right-side waves! Overhead monolith drops + radial star burst + Space cross-slash!
                spawnDeuxDebrisDrop(g, d, inSpace ? 4 : 3);
                const burstCount = inSpace ? 8 : 5;
                for (let b = 0; b < burstCount; b++) {
                    const a = aim + (b - (burstCount - 1) / 2) * 0.22;
                    shootDeux(g, boss.x, boss.y, Math.cos(a) * 465, Math.sin(a) * 465, b === Math.floor(burstCount / 2), DEUX_DMG.bulletP2Heavy);
                }
                if (inSpace && d.actStep % 2 === 0 && g.ship) {
                    spawnDeuxKatanaDash(g, d, boss, g.ship.x, g.ship.y, false);
                }
                g.audio?.playSfx?.("enemy_blade_dash");
            }
            d.actStep += 1;
        }
        if (d.actTimer >= DEUX_TIMINGS.fallenActSec) {
            if (dt >= 0.5) switchPhase2Act(d, "arsenal", g.audio);
            else requestPhase2Act(d, "arsenal", dt, g.audio);
        }
    } else if (d.act === "arsenal") {
        // Act C1 — Arsenal Sobrecargado: 6-Lance Mass Perimeter Return + Spiral Orbital Bombardment!
        const tx = Math.cos(nowSec * 1.7) * 220;
        const ty = Math.sin(nowSec * 1.2) * 150;
        boss.x += (tx - boss.x) * Math.min(1, dt * 4.0);
        boss.y += (ty - boss.y) * Math.min(1, dt * 4.0);

        boss.fireTimer -= dt;
        if (boss.fireTimer <= 0) {
            boss.fireTimer = getDeuxBarSec(d) / speedUp; // Exact 1-bar cadence for 6-Lance / Mortar alternating!
            if (d.actStep % 2 === 0) {
                spawnDeuxMassLanceRing(g, d, boss, inSpace ? 7 : 6);
            } else {
                spawnDeuxMortarRing(g, d, g.ship.x, g.ship.y, inSpace ? 7 : 6, 145);
            }
            d.actStep += 1;
        }
        if (d.actTimer >= DEUX_TIMINGS.arsenalActSec) {
            d.act = "clash";
            d.actTimer = 0;
            d.actStep = 0;
        }
    } else if (d.act === "clash") {
        // Act C2 — El Gran Choque!
        if (!d.clash && d.actStep === 0) {
            d.actStep = 1;
            startDeuxClash(g, boss, { isFinal: false });
        } else if (!d.clash && d.actTimer > DEUX_TIMINGS.clashCooldownSec) {
            d.cycleCount += 1;
            switchPhase2Act(d, "clock", g.audio);
        }
    }
}
