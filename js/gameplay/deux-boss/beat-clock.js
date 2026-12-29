// Zona 3 — «Deux / Deux Dei» Beat-Synced Choreography Clock
// Exact empirically verified tempos for boss-music-fase1.mp3 (148.6 BPM) & boss-music-fase2.mp3 (148.7 BPM).
// Reads live HTMLMediaElement currentTime when available and falls back smoothly to rawDt so
// tests, muted play, and tab hiccups never stall boss logic! 100% DOM-free.

export const DEUX_TRACK_GRID = {
    1: { bpm: 148.6, beatSec: 60 / 148.6, barSec: (60 / 148.6) * 4, dropOffset: 3.06 },
    2: { bpm: 148.7, beatSec: 60 / 148.7, barSec: (60 / 148.7) * 4, dropOffset: 2.45 }
};

export function createBeatClock(track = 1) {
    const spec = DEUX_TRACK_GRID[track === 2 ? 2 : 1];
    return {
        track: track === 2 ? 2 : 1,
        bpm: spec.bpm,
        beatSec: spec.beatSec,
        barSec: spec.barSec,
        dropOffset: spec.dropOffset,
        songTime: 0,
        fallbackTime: 0,
        beatFloat: 0,
        beatIndex: -1,
        barIndex: -1,
        beatInBar: 0,
        phraseIndex: 0,
        beatPulse: 0,
        barPulse: 0,
        onBeat: false,
        onBar: false
    };
}

export function resetBeatClock(d, track = 1) {
    if (!d) return null;
    d.beatClock = createBeatClock(track);
    d.beatPulse = 0;
    d.barPulse = 0;
    return d.beatClock;
}

export function updateBeatClock(d, audio, rawDt) {
    if (!d) return null;
    if (!d.beatClock) d.beatClock = createBeatClock(d.phase === 2 ? 2 : 1);
    const bc = d.beatClock;
    const expectedTrack = d.phase === 2 ? 2 : 1;
    if (bc.track !== expectedTrack) {
        const spec = DEUX_TRACK_GRID[expectedTrack];
        bc.track = expectedTrack;
        bc.bpm = spec.bpm;
        bc.beatSec = spec.beatSec;
        bc.barSec = spec.barSec;
        bc.dropOffset = spec.dropOffset;
        bc.beatIndex = -1;
        bc.barIndex = -1;
        bc.fallbackTime = 0;
    }

    const liveT = typeof audio?.getSpecialMusicTime === "function" ? audio.getSpecialMusicTime() : null;
    if (liveT !== null && Number.isFinite(liveT)) {
        bc.songTime = liveT;
        bc.fallbackTime = liveT;
    } else {
        bc.fallbackTime += Math.max(0, rawDt || 0);
        bc.songTime = bc.fallbackTime;
    }

    // Align beat 0 strictly to the track's verified kick downbeat offset (-1 during lead-in ramp!)
    const curBeat = bc.songTime < bc.dropOffset ? -1 : Math.floor((bc.songTime - bc.dropOffset) / bc.beatSec);
    const curBar = curBeat < 0 ? -1 : Math.floor(curBeat / 4);
    bc.beatFloat = bc.songTime < bc.dropOffset ? 0 : (bc.songTime - bc.dropOffset) / bc.beatSec;

    bc.onBeat = curBeat >= 0 && curBeat > bc.beatIndex;
    bc.onBar = curBar >= 0 && curBar > bc.barIndex;

    // Guard against huge seek jumps firing false bars repeatedly (just snap cleanly)
    if (bc.beatIndex >= 0 && curBeat - bc.beatIndex > 8) {
        bc.onBeat = false;
        bc.onBar = false;
    }

    bc.beatIndex = curBeat;
    bc.barIndex = curBar;
    bc.beatInBar = curBeat < 0 ? 0 : ((curBeat % 4) + 4) % 4;
    bc.phraseIndex = curBar < 0 ? 0 : Math.floor(curBar / 2);

    if (bc.onBeat) bc.beatPulse = 1.0;
    else bc.beatPulse = Math.max(0, bc.beatPulse - Math.max(0, rawDt || 0) * 4.8);
    if (bc.onBar) bc.barPulse = 1.0;
    else bc.barPulse = Math.max(0, bc.barPulse - Math.max(0, rawDt || 0) * 2.8);

    // Expose flat convenience values on Deux state for render layers
    d.beatPulse = bc.beatPulse;
    d.barPulse = bc.barPulse;
    return bc;
}

export function getDeuxBeatSec(d) {
    return d?.beatClock?.beatSec || DEUX_TRACK_GRID[d?.phase === 2 ? 2 : 1].beatSec;
}

export function getDeuxBarSec(d) {
    return d?.beatClock?.barSec || DEUX_TRACK_GRID[d?.phase === 2 ? 2 : 1].barSec;
}
