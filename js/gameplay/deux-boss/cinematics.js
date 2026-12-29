// Zona 3 — «Deux / Deux Dei» High-Craft Cinematics
// 1. Multi-Shot Phase 1 Intro (04:17 Wall Pan -> Knight Bow -> Visor Ignition -> Dialogue w/ Choices)
// 2. 50% Crack Micro-Cut
// 3. Space Ascent Cinematic (Moon Surface -> Deep Orbital Space at 50% Phase 2)
// 4. 5-Act Orbit Death Farewell (Wings power off showing 3-I flowers -> Gaze at real sky ->
//    Last Words -> Aphyn Halo & Final Bow -> Refugio Anchor Pull + justDefeatedDeux flag!)
// 100% DOM-free.

import { persistSave } from "../../core/save.js";
import { unlockNewAchievements } from "../../data/achievements.js";
import { pushPickupPulse } from "../../ui/hud-and-scanner.js";
import { enterDeuxAftermath } from "../boss-aftermath.js";
import { DEUX_MP3_P1, DEUX_MP3_P2, DEUX_INTRO_BOOM_MP3, DEUX_CAM_DEFAULTS, DEUX_TIMINGS } from "./constants.js";
import { resetBeatClock, DEUX_TRACK_GRID } from "./beat-clock.js";
import { setDeuxRadioLine } from "./attacks.js";
import {
    DEUX_P1_TITLE_CARD, DEUX_RADIO_LINES,
    getDeuxIntroLines, getDeuxSpaceAscentLines,
    getDeuxDeathTime3Lines, getDeuxDeathAphynLines, getDeuxDeathSaphyPullLines
} from "../../dialogue/story/reality.js";

export function startDeuxIntro(g, d, boss) {
    d.introActive = true;
    d.introT = 0;
    d.introStage = 0;
    d.introDialogueShown = false;
    d.introMusicStarted = false;
    d.introClockTimer = 0.25;
    d.introClockAlt = false;
    boss.x = 0;
    boss.y = -152;
    boss.faceAng = -Math.PI / 2; // Facing north toward the giant frozen 04:17 monitor wall!
    boss.visorOn = false;
    boss.visorDim = 1;
    boss.bowTimer = 0;
    boss.invuln = true;
    d.cam = { x: 0, y: -222, zoom: DEUX_CAM_DEFAULTS.introWallZoom };
    d.camTarget = { x: 0, y: -222, zoom: DEUX_CAM_DEFAULTS.introWallZoom };
    d.tiltAngle = -0.045;
    d.targetTilt = -0.045;
    d.letterbox = 1.0;
    d.targetLetterbox = 1.0;
    g.ship.x = 0; g.ship.y = 228; g.ship.angle = 0;
}

export function finishDeuxIntro(g, d, boss) {
    d.introActive = false;
    d.targetTilt = 0;
    d.targetLetterbox = 0;
    d.camTarget = { x: 0, y: 0, zoom: DEUX_CAM_DEFAULTS.p1Zoom };
    if (boss) {
        boss.invuln = false;
        boss.visorOn = true;
        boss.bowTimer = 0;
        boss.faceAng = Math.PI / 2;
    }
    d.impactFrame = 0.18;
    g.r2d?.addShake?.(8);
    resetBeatClock(d, 1);
    // Seamlessly reuse DEUX_MP3_P1 if already swelling beneath Deux's final sentence, or start immediately!
    g.audio?.playSpecialTrack?.(DEUX_MP3_P1, 0.58, {
        filterHz: 20000,
        targetGainMult: 1.0,
        fadeInSec: d.introMusicStarted ? 0.42 : 0
    });
    g.events?.emit?.("boss:presentation", DEUX_P1_TITLE_CARD);
    g.audio?.playOneShot?.(DEUX_INTRO_BOOM_MP3, 1.0);
}

export function updateDeuxIntro(g, d, boss, rawDt) {
    d.introT += rawDt;
    if (boss && boss.bowTimer > 0) boss.bowTimer = Math.max(0, boss.bowTimer - rawDt);

    // Subtle 04:17 horological pendulum tick locked to half-time of Fase 1 (148.6 BPM) until music enters!
    if (!d.introMusicStarted) {
        d.introClockTimer -= rawDt;
        if (d.introClockTimer <= 0) {
            d.introClockTimer += DEUX_TRACK_GRID[1].beatSec * 2;
            g.audio?.playSfx?.("deux_clock_tick", { alt: d.introClockAlt, intensity: 0.65 });
            d.introClockAlt = !d.introClockAlt;
        }
    }

    // Shot 2: Glide down onto scarred MK-02 chassis + turn + respectful knight bow!
    if (d.introStage === 0 && d.introT >= DEUX_TIMINGS.introWallPanSec) {
        d.introStage = 1;
        if (boss) {
            boss.faceAng = Math.PI / 2;
            boss.bowTimer = 0.68; // Short knight bow before visor ignites
        }
        d.camTarget = { x: 0, y: -142, zoom: DEUX_CAM_DEFAULTS.introZoom };
        d.targetTilt = -0.018;
        g.audio?.beep?.(240, 0.12, "sine", 0.022);
    }

    // Shot 3: Thruster flare + shockwave ring + visor ignition!
    if (d.introStage === 1 && d.introT >= DEUX_TIMINGS.introVisorSec && boss && !boss.visorOn) {
        d.introStage = 2;
        boss.visorOn = true;
        boss.faceAng = Math.PI / 2;
        d.targetTilt = 0.026;
        d.camTarget = { x: 0, y: -92, zoom: 1.34 };
        g.r2d?.addFlash?.(0.30, "156, 230, 242");
        g.r2d?.spawnRing?.(boss.x, boss.y, "#6ee7ff", 115);
        g.r2d?.spawnParticles?.(boss.x, boss.y, "#9ce6f2", 14, 170);
        g.r2d?.addShake?.(6);
        g.audio?.playSfx?.("enemy_sniper_lock");
    }

    // Shot 4: Grounded pre-battle dialogue w/ choices
    if (d.introT >= DEUX_TIMINGS.introDialogueSec && !d.introDialogueShown) {
        d.introDialogueShown = true;
        const lines = getDeuxIntroLines({
            save: g.save,
            onInstability: (pts) => g.notifyInstability?.(pts),
            onMusicCue: () => {
                if (d.introMusicStarted || !d.introActive) return;
                d.introMusicStarted = true;
                // Begin Fase 1 softly beneath Deux's final sentence so its 3.06s natural swell peaks right on cue!
                g.audio?.playSpecialTrack?.(DEUX_MP3_P1, 0.58, {
                    filterHz: 950,
                    fadeInSec: 3.0,
                    targetGainMult: 0.62
                });
                g.audio?.setSpecialMusicFilter?.(4200, 3.0);
                g.audio?.playSfx?.("deux_beat_pulse", { intensity: 0.72 });
            }
        });
        if (g.ui?.showVN) {
            g.ui.showVN(lines, "PLAZA 04:17 // MODELO MK-02", () => finishDeuxIntro(g, d, boss));
        } else {
            finishDeuxIntro(g, d, boss);
        }
    }
}

export function triggerDeuxCrackBeat(g, d, boss) {
    d.crackBeatTimer = DEUX_TIMINGS.crackBeatSec;
    d.camTarget = { x: boss.x * 0.45, y: boss.y * 0.45, zoom: DEUX_CAM_DEFAULTS.crackZoom };
    d.targetTilt = -0.036;
    d.targetLetterbox = 0.58;
    d.impactFrame = 0.22;
    g.r2d?.addFlash?.(0.45, "255, 196, 130");
    g.r2d?.addShake?.(16);
    g.audio?.playSfx?.("glass");
    g.audio?.playSfx?.("deux_clash_snap");
    g.audio?.setSpecialMusicFilter?.(1150, 0.22);
    g.audio?.setSpecialMusicGain?.(0.76, 0.20);
    const rl = DEUX_RADIO_LINES.p1_50;
    setDeuxRadioLine(d, rl.speaker, rl.text, rl.color, 4.2, g.audio, rl.voiceSrc);
}

export function triggerDeuxSpaceAscent(g, d, boss) {
    d.p2Hit50 = true;
    d.p2Biome = "ascent";
    d.spaceAscentActive = true;
    d.spaceAscentT = 0;
    d.spaceAscentStage = 0;
    d.spaceAscentDialogueShown = false;
    d.ascentThrusterAlpha = 1.0;
    d.scrollSpeed = 1480;
    d.breakoutFlash = 0.65;
    d.impactFrame = 0.24;

    g.bullets = [];
    d.clockBeams = [];
    d.phantomStrikes = [];
    d.mirageClones = [];
    d.debrisDrops = [];
    d.lances = [];
    d.katanaLines = [];
    d.mortars = [];
    d.laserSweeps = [];
    d.echoShots = [];
    d.fallenShips = [];
    d.radioLine = null;

    if (boss) {
        boss.invuln = true;
        boss.parryActive = false;
        boss.mirageWindow = 0;
        boss.dashState = null;
        boss.x = 185;
        boss.y = -48;
        boss.faceAng = -Math.PI * 0.58;
        g.r2d?.spawnRing?.(boss.x, boss.y, "#ffe596", 220);
    }
    if (g.ship) {
        g.ship.x = -185;
        g.ship.y = 86;
        g.ship.angle = 0.14;
    }

    d.camTarget = { x: 0, y: -14, zoom: 1.24 };
    d.targetTilt = -0.052;
    d.targetLetterbox = 0.90;
    g.r2d?.addFlash?.(0.45, "210, 232, 255");
    g.r2d?.addShake?.(16);
    g.audio?.playSfx?.("thunder");
    // Keep Fase 2 continuous: submerge softly under LPF during the 3 ascent lines!
    g.audio?.setSpecialMusicFilter?.(680, 0.75);
    g.audio?.setSpecialMusicGain?.(0.32, 0.65);
}

function finishDeuxSpaceAscent(g, d, boss) {
    d.spaceAscentActive = false;
    d.p2Biome = "space";
    d.ascentThrusterAlpha = 0;
    d.scrollSpeed = 1680;
    d.breakoutFlash = 1.0;
    d.impactFrame = 0.28;
    d.camTarget = { x: 0, y: 0, zoom: DEUX_CAM_DEFAULTS.p2Zoom };
    d.targetTilt = 0;
    d.targetLetterbox = 0;
    if (boss) {
        boss.invuln = false;
        boss.x = 240;
        boss.y = -36;
        boss.faceAng = Math.PI;
        g.r2d?.spawnRing?.(boss.x, boss.y, "#6ee7ff", 250);
    }
    if (g.ship) {
        g.ship.x = -210;
        g.ship.y = 36;
        g.ship.angle = Math.PI / 2;
    }
    g.r2d?.addFlash?.(0.62, "205, 228, 255");
    g.r2d?.addShake?.(20);
    g.audio?.playSfx?.("thunder");
    g.audio?.playOneShot?.(DEUX_INTRO_BOOM_MP3, 0.96);
    // Slam Fase 2 wide open on orbital breach!
    g.audio?.setSpecialMusicFilter?.(20000, 0.28);
    g.audio?.setSpecialMusicGain?.(1.0, 0.26);
    g.events?.emit?.("boss:presentation", {
        kicker: "ÓRBITA PROFUNDA // SIN GRAVEDAD",
        name: "DEUX DEI",
        sub: "FASE FINAL · ECOS DEL NÚCLEO"
    });
    const rl = DEUX_RADIO_LINES.orbit_breach;
    setDeuxRadioLine(d, rl.speaker, rl.text, rl.color, 4.5, g.audio, rl.voiceSrc);
    g.ui?.toast?.("¡ÓRBITA PROFUNDA! SIN GRAVEDAD");
}

export function updateDeuxSpaceAscent(g, d, boss, rawDt) {
    d.spaceAscentT += rawDt;

    if (d.spaceAscentStage === 0) {
        if (boss) boss.y -= 28 * rawDt;
        if (g.ship) g.ship.y -= 34 * rawDt;
        if (d.spaceAscentT >= DEUX_TIMINGS.spaceLiftSec) d.spaceAscentStage = 1;
    }

    if (d.spaceAscentStage === 1 && !d.spaceAscentDialogueShown) {
        d.spaceAscentDialogueShown = true;
        const beginBreach = () => {
            d.spaceAscentStage = 2;
            d.spaceAscentTimer = DEUX_TIMINGS.spaceBreachSec;
            d.camTarget = { x: 0, y: -42, zoom: 1.36 };
            d.targetTilt = 0.042;
            g.r2d?.addFlash?.(0.45, "156, 230, 242");
            g.r2d?.addShake?.(15);
            g.audio?.playSfx?.("crystal");
            g.audio?.playSfx?.("deux_transition_riser", { dur: DEUX_TIMINGS.spaceBreachSec });
            g.audio?.setSpecialMusicFilter?.(5200, DEUX_TIMINGS.spaceBreachSec);
            g.audio?.setSpecialMusicGain?.(0.82, DEUX_TIMINGS.spaceBreachSec);
        };
        const lines = getDeuxSpaceAscentLines();
        if (g.ui?.showVN) g.ui.showVN(lines, "ASCENSO ORBITAL // 04:17", beginBreach);
        else beginBreach();
    }

    if (d.spaceAscentStage === 2) {
        d.spaceAscentTimer = Math.max(0, d.spaceAscentTimer - rawDt);
        d.ascentThrusterAlpha = Math.max(0.4, d.ascentThrusterAlpha);
        if (boss) boss.y -= 95 * rawDt;
        if (g.ship) g.ship.y -= 95 * rawDt;
        if (d.spaceAscentTimer <= 0) finishDeuxSpaceAscent(g, d, boss);
    }
}

// === 5-ACT ORBIT DEATH CINEMATIC ===
export function startDeuxDefeat(g, boss) {
    const d = g.deux;
    if (!d || d.defeating) return;
    d.defeating = true;
    d.defeatT = 0;
    d.deathStage = 0;
    d.deathStageT = 0;
    d.wingsOffCount = 0;
    d.wingFlowerTimers = [0, 0, 0, 0, 0, 0];
    d.deathPetals = [];
    d.driftingWeapon = null;
    d.aphynFarewellRing = 0;
    d.anchorPullAlpha = 0;
    d.finalPetal = null;
    d.deathBossAlpha = 1;
    d.deathVnBusy = false;
    d.defeatLineShown = false;
    d.p2Biome = "space"; // Always closes against real deep-orbit stars!

    d.clash = null;
    d.laserSweeps = [];
    d.fallenShips = [];
    d.echoShots = [];
    d.lances = [];
    d.katanaLines = [];
    d.echoPods = [];
    d.mortars = [];
    d.clockBeams = [];
    d.phantomStrikes = [];
    d.mirageClones = [];
    d.debrisDrops = [];
    d.radioLine = null;
    g.bullets = [];

    if (boss) {
        boss.hp = 0;
        boss.invuln = true;
        boss.dying = true;
        boss.parryActive = false;
        boss.mirageWindow = 0;
        boss.visorDim = 1.0;
        boss.x = 135;
        boss.y = -32;
        boss.faceAng = Math.PI;
    }
    if (g.ship) {
        g.ship.x = -195;
        g.ship.y = 32;
        g.ship.angle = Math.PI / 2;
    }
    // Emotional low-pass collapse + sub-drop instead of abrupt digital cut!
    g.audio?.playSfx?.("deux_sub_collapse");
    if (g.audio?.fadeStopSpecialTrack) {
        g.audio.fadeStopSpecialTrack(1.15, 180);
    } else if (g.audio?.specialAudio) {
        try { g.audio.specialAudio.pause(); } catch {}
        g.audio.specialAudio = null;
    }
    d.impactFrame = 0.14;
    d.targetLetterbox = 0.94;
    d.targetTilt = 0;
    d.camTarget = { x: 40, y: -12, zoom: 1.24 };
    g.r2d?.addFlash?.(0.28, "220, 240, 255");
    g.r2d?.addShake?.(6);
}

function awardAndReturnRefugio(g, d) {
    if (d.defeatLineShown) return;
    d.defeatLineShown = true;
    if (g.save) {
        g.save.deuxCleared = true;
        g.save.justDefeatedDeux = true;
        g.save.flores = (g.save.flores || 0) + 3;
        if (!g.save.skillParts) g.save.skillParts = { shield: 0, flare: 0, greatsword: 0, emp: 0, chrono: 0 };
        if (!g.save.unlockedSkills?.includes("chrono") && (g.save.skillParts.chrono || 0) < 3) {
            g.save.skillParts.chrono = (g.save.skillParts.chrono || 0) + 1;
        }
        persistSave(g.save);
    }
    if (unlockNewAchievements(g.save, g.run, g.events).length > 0) persistSave(g.save);
    pushPickupPulse("flower", "+3", "flower");
    if (typeof g.runStageTransition === "function") {
        g.runStageTransition(
            { kicker: "ZONA 3 COMPLETADA", code: "04:17", name: "BAJO EL CIELO REAL", variant: "is-pasillo" },
            () => enterDeuxAftermath(g, { playIntro: true })
        );
    } else {
        enterDeuxAftermath(g, { playIntro: true });
    }
}

export function updateDeuxDefeat(g, d, rawDt) {
    const boss = g.enemies?.find((e) => e?.kind === "deux_boss");
    d.scrollSpeed = Math.max(18, d.scrollSpeed - 680 * rawDt);
    d.defeatT += rawDt;
    d.deathStageT += rawDt;
    d.targetTilt = 0;

    if (boss && boss.bowTimer > 0) boss.bowTimer = Math.max(0, boss.bowTimer - rawDt);
    if (d.aphynFarewellRing > 0) d.aphynFarewellRing = Math.max(0, d.aphynFarewellRing - rawDt * 0.55);

    // Animate drifting luminous petals & detached weapon in zero-G
    for (let i = d.deathPetals.length - 1; i >= 0; i--) {
        const pt = d.deathPetals[i];
        pt.x += pt.vx * rawDt;
        pt.y += pt.vy * rawDt;
        pt.rot += pt.spin * rawDt;
        pt.life -= rawDt;
        if (pt.life <= 0) d.deathPetals.splice(i, 1);
    }
    if (d.driftingWeapon) {
        d.driftingWeapon.x += d.driftingWeapon.vx * rawDt;
        d.driftingWeapon.y += d.driftingWeapon.vy * rawDt;
        d.driftingWeapon.ang += d.driftingWeapon.spin * rawDt;
    }
    if (d.finalPetal) {
        d.finalPetal.x += d.finalPetal.vx * rawDt;
        d.finalPetal.y += d.finalPetal.vy * rawDt;
        d.finalPetal.rot += 1.1 * rawDt;
    }
    for (let i = 0; i < 6; i++) {
        if (d.wingFlowerTimers[i] > 0) d.wingFlowerTimers[i] = Math.max(0, d.wingFlowerTimers[i] - rawDt);
    }

    // Keep renderer visual snapshot attached cleanly to boss for headless/modular draw calls
    if (boss) {
        boss._deathFx = {
            wingsOffCount: d.wingsOffCount,
            wingFlowerTimers: d.wingFlowerTimers,
            deathBossAlpha: d.deathBossAlpha,
            aphynFarewellRing: d.aphynFarewellRing
        };
    }

    // === TIME 1: Silent Shutdown — 6 monitor wings flash 3-I flowers & shut down one by one ===
    if (d.deathStage === 0) {
        const targetOff = Math.min(6, Math.floor(d.deathStageT / 0.36));
        while (d.wingsOffCount < targetOff) {
            const idx = d.wingsOffCount;
            d.wingFlowerTimers[idx] = 0.85;
            d.wingsOffCount += 1;
            g.audio?.beep?.(340 - idx * 32, 0.08, "sine", 0.024);
            // Release glowing petals drifting into real stars!
            const side = idx < 3 ? -1 : 1;
            const bx = (boss?.x ?? 135) + 28;
            const by = (boss?.y ?? -32) + side * (32 + (idx % 3) * 20);
            for (let k = 0; k < 3; k++) {
                d.deathPetals.push({
                    x: bx + (Math.random() - 0.5) * 16,
                    y: by + (Math.random() - 0.5) * 16,
                    vx: -18 - Math.random() * 24,
                    vy: -12 + Math.random() * 24,
                    rot: Math.random() * Math.PI * 2,
                    spin: (Math.random() - 0.5) * 2.2,
                    life: 5.5,
                    color: k === 0 ? "#98dbab" : (k === 1 ? "#ffe596" : "#f6f3ea")
                });
            }
        }
        if (d.deathStageT >= 2.6) {
            d.deathStage = 1;
            d.deathStageT = 0;
            if (boss) boss.coronated = false; // Reverts to scarred MK-02!
            d.driftingWeapon = {
                x: (boss?.x ?? 135) - 24,
                y: (boss?.y ?? -32) + 12,
                vx: -28, vy: 22, ang: 0.4, spin: 0.55
            };
            d.camTarget = { x: 85, y: -24, zoom: 1.32 };
        }
        return;
    }

    // === TIME 2: Surrender & Gaze at the Real Sky ===
    if (d.deathStage === 1) {
        if (boss) {
            // Turn slowly past player toward the distant Earth & real stars!
            boss.faceAng += ((-Math.PI * 0.22) - boss.faceAng) * Math.min(1, rawDt * 1.9);
        }
        if (d.deathStageT >= 1.55) {
            d.deathStage = 2;
            d.deathStageT = 0;
        }
        return;
    }

    // === TIME 3: Last Words (deux_cracked) w/ gradually dimming visor ===
    if (d.deathStage === 2 && !d.deathVnBusy) {
        d.deathVnBusy = true;
        const onFinishT3 = () => {
            d.deathStage = 3;
            d.deathStageT = 0;
            d.deathVnBusy = false;
            d.aphynFarewellRing = 1.0;
            g.audio?.beep?.(196, 0.26, "sine", 0.032);
        };
        const lines = getDeuxDeathTime3Lines((dimVal) => {
            if (boss) boss.visorDim = dimVal;
        });
        if (g.ui?.showVN) g.ui.showVN(lines, "ÓRBITA PROFUNDA // MK-02", onFinishT3);
        else onFinishT3();
        return;
    }

    // === TIME 4: Aphyn's Farewell Halo + Final Incomplete Knight Bow + Single Pale Petal ===
    if (d.deathStage === 3 && !d.deathVnBusy) {
        if (d.deathStageT >= 0.45 && !d._aphynLineFired) {
            d._aphynLineFired = true;
            d.deathVnBusy = true;
            const afterAphyn = () => {
                d.deathVnBusy = false;
                d.deathStageT = 0.5;
                if (boss) {
                    boss.faceAng = Math.PI;
                    boss.bowTimer = 1.1;
                    boss.visorOn = false;
                    boss.visorDim = 0;
                }
                d.finalPetal = { x: (boss?.x ?? 135) - 6, y: (boss?.y ?? -32) - 18, vx: -62, vy: 20, rot: 0.2 };
                g.audio?.beep?.(140, 0.22, "triangle", 0.02);
            };
            if (g.ui?.showVN) g.ui.showVN(getDeuxDeathAphynLines(), "SEÑAL // APHYN", afterAphyn);
            else afterAphyn();
            return;
        }
        if (d._aphynLineFired) {
            d.deathBossAlpha = Math.max(0, 1 - Math.max(0, d.deathStageT - 0.5) / 1.9);
            if (d.deathStageT >= 2.45) {
                d.deathStage = 4;
                d.deathStageT = 0;
                d._aphynLineFired = false;
                d.anchorPullAlpha = 1.0;
                g.audio?.playSfx?.("teleport_recall");
                d.camTarget = { x: -180, y: 24, zoom: 1.30 };
            }
        }
        return;
    }

    // === TIME 5: Refugio Anchor Pull + Saphyniel Static Pull Line -> Return to Refugio! ===
    if (d.deathStage === 4 && !d.deathVnBusy) {
        d.deathVnBusy = true;
        const done = () => {
            d.deathVnBusy = false;
            awardAndReturnRefugio(g, d);
        };
        if (g.ui?.showVN) g.ui.showVN(getDeuxDeathSaphyPullLines(), "ANCLA // ENLACE ENTRECORTADO", done);
        else done();
    }
}
