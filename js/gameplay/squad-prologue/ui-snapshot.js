// Squad Prologue — Pure UI Snapshot Builder (fed into unfiltered squad-prologue-ui.js)
// 100% DOM-free.

import {
    SONG_CUES, SECTOR_CONFIG, CLOCK_TARGETS, SQUAD_TUNING, formatLunarClock
} from "./config.js";
import { OPENING_CARD, INTERACTIVE_TUTORIALS, HUD_TEXT, FINAL_TITLE_TEXT } from "./dialogue.js";
import { easeInOutCubic } from "./cinematics.js";

export function buildSquadUiSnapshot(sq) {
    const isCombat = sq.phase === "sector_1" || sq.phase === "sector_2" || sq.phase === "sector_3";
    const isTransit = sq.phase === "trans_1_2" || sq.phase === "trans_2_3";
    const isIntro = sq.phase === "opening_crt" || sq.phase === "intro_radio";
    const showSurfaceHud = isCombat || isTransit;
    const secNum = sq.phase === "sector_1" || isIntro ? 1 : (sq.phase === "sector_2" ? 2 : 3);
    const secCfg = SECTOR_CONFIG[secNum];
    const inTraining = sq.phase === "sector_1" && sq.tutStep !== "done";

    let tutorialCard = null;
    if (inTraining && INTERACTIVE_TUTORIALS[sq.tutStep]) {
        const def = INTERACTIVE_TUTORIALS[sq.tutStep];
        const dev = sq.isTouch ? def.touch : def.pc;
        let pct = 0;
        if (sq.tutStep === "move") pct = Math.min(1, sq.tutMoveDist / 100);
        else if (sq.tutStep === "fire") pct = sq.enemies.length === 0 ? 1 : Math.max(0, 1 - (sq.enemies[0]?.hp || 36) / 36);
        else if (sq.tutStep === "dash") pct = sq.tutDoneDelay > 0 ? 1 : 0;
        tutorialCard = {
            stepLabel: def.stepLabel,
            title: def.title,
            keys: dev.keys,
            alt: dev.alt,
            desc: dev.desc,
            progressPct: pct,
            done: sq.tutDoneDelay > 0
        };
    }

    let titleAlpha = 0;
    let titleActive = false;
    let titleElapsed = 0;
    let titleFadeOut = 0;
    let titleText = FINAL_TITLE_TEXT;
    if (sq.phase === "title_fade") {
        titleActive = sq.songT >= SONG_CUES.titleStart && sq.songT < SONG_CUES.visorSparkStart;
        titleElapsed = Math.max(0, sq.songT - SONG_CUES.titleStart);
        titleFadeOut = sq.songT >= SONG_CUES.titleFadeOutStart
            ? Math.max(0, Math.min(1, (sq.songT - SONG_CUES.titleFadeOutStart) / Math.max(0.2, SONG_CUES.visorSparkStart - SONG_CUES.titleFadeOutStart)))
            : 0;
        if (sq.songT < SONG_CUES.titleHoldStart) {
            titleAlpha = easeInOutCubic((sq.songT - SONG_CUES.titleStart) / Math.max(0.2, SONG_CUES.titleHoldStart - SONG_CUES.titleStart));
        } else if (sq.songT < SONG_CUES.titleFadeOutStart) {
            titleAlpha = 1;
        } else {
            titleAlpha = 1 - easeInOutCubic(titleFadeOut);
        }
    }

    const clk = formatLunarClock(sq.clockSec);
    const clkAlert = sq.clockSec >= CLOCK_TARGETS.finalCountdown || sq.phase === "pem_flash" || sq.phase === "pem_fall";
    const showClock = showSurfaceHud || sq.phase === "intro_radio" || sq.phase === "pem_flash" || sq.phase === "pem_fall";
    const unitLabels = (showSurfaceHud || sq.phase === "intro_radio" || sq.phase === "pem_flash" || sq.phase === "pem_fall")
        ? sq.squad.filter((s) => !s.lost && !s.crashed && (s.powerFadeT || 0) < 0.85).map((s) => ({
            id: s.id, x: Math.round(s.x), y: Math.round(s.y + 34), isPlayer: s.role === "player"
        }))
        : [];

    return {
        active: sq.active,
        phase: sq.phase,
        songT: sq.songT,
        crtCollapsePct: sq.crtCollapsePct,
        openingCardAlpha: sq.openingCardAlpha,
        openingCard: OPENING_CARD,
        activeChirp: sq.activeChirp,
        showSurfaceHud,
        showClock,
        clockText: sq.phase === "sector_3" && sq.clockSec >= CLOCK_TARGETS.finalCountdown ? clk.full : clk.short,
        clockAlert: clkAlert,
        clockShuttered: sq.clockShuttered,
        sectorLabel: isTransit ? HUD_TEXT.transitLabel : HUD_TEXT.sectorLabel(secNum, secCfg?.name || ""),
        waveLabel: inTraining ? HUD_TEXT.trainingTag : (isCombat ? HUD_TEXT.waveTag(Math.min(sq.waveMax, sq.waveIdx + 1), sq.waveMax) : ""),
        hp: Math.max(0, Math.round(sq.hp)),
        maxHp: sq.maxHp,
        tookDamage: sq.hp < sq.maxHp,
        hpPct: Math.max(0, Math.min(1, sq.hp / sq.maxHp)),
        dashPct: Math.max(0, Math.min(1, 1 - sq.dashCooldown / SQUAD_TUNING.dashCd)),
        dashReadyBlink: Math.max(0, sq.dashReadyBlinkTimer || 0),
        tutorialCard,
        lostAlerts: [...sq.lostAlerts],
        unitLabels,
        skipText: sq.isTouch ? HUD_TEXT.skipTouch : HUD_TEXT.skipPc,
        skipProgress: Math.max(0, Math.min(1, sq.skipHold)),
        showSkip: sq.phase !== "title_fade" || sq.skipHold > 0.02,
        letterbox: sq.letterbox,
        titleActive,
        titleElapsed,
        titleFadeOut,
        titleAlpha: Math.max(0, Math.min(1, titleAlpha)),
        titleText
    };
}
