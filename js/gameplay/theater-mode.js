// Zona 2 — «El Gran Teatro» Barrel (js/gameplay/theater-mode.js)
// Re-exports modular submodules under ./theater/ so all imports & tests stay stable.
// 100% DOM-free module layer.

export {
    THEATER_W, THEATER_H, CAMERINO_W, CAMERINO_H, PRINCESS_CORE_Y,
    THEATER_ACTS, buildTheaterObstacles, damageTheaterObstacle,
    createTheaterState, playRealApplause, playBrokenApplauseBurst,
    triggerTheaterChoreo, breakAllTheaterObstacles, spawnTheaterEnemy
} from "./theater/config.js";

export {
    createPrincessParts, createTheaterPrincess, getAlivePrincessArms,
    getPrincessDamageMult, breakPrincessArm, triggerPrincessPhase2,
    startPrincessDeathCinematic, onPrincessDefeated, updateTheaterPrincess
} from "./theater/princess.js";

export { updateTheaterEnemy } from "./theater/enemies-ai.js";

export {
    ensureTheaterRun, startTheaterZone, enterTheaterAct, spawnTheaterWave,
    spawnTheaterPrincess, enterTheaterPrincessArena, goToTheaterPrincessWithCurtain,
    enterCamerino, goToCamerinoWithCurtain,
    goToTheaterActWithCurtain, onTheaterRoomCleared, updateTheaterTick,
    getCamerinoDialogues
} from "./theater/flow.js";
