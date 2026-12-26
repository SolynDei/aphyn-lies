// Zona 3 — «La Realidad» Barrel (js/gameplay/reality-mode.js)
// Re-exports modular submodules under ./reality/ so all imports & tests stay stable.
// 100% DOM-free module layer.

export {
    PANEL_SZ, REALITY_W, REALITY_H, REALITY_HUB_W, REALITY_HUB_H, REALITY_WALL_TOP,
    FLOWER_POND, PILLAR_INNER_R, PILLAR_MID_R, PILLAR_OUTER_R, PILLAR_FAST_R, PILLAR_SLOW_R,
    PILLAR_START_CHARGE, PILLAR_INNER_RATE, PILLAR_MID_RATE, PILLAR_OUTER_RATE,
    PILLAR_KILL_CHARGE_BONUS, PILLAR_DRAIN_RATE, PILLAR_MAX_ENEMIES,
    REALITY_AMBIENT_CAPS, REALITY_AMBIENT_INTERVALS,
    REALITY_PART_CARDS, REALITY_BROKEN_PANELS, REALITY_PARTS
} from "./reality/config.js";

export {
    isPointInRealityCover, resolveCircleVsRect, resolvePondWaterCollision,
    resolveRealitySolidCollisions, createRealityState, buildRealityLamps,
    triggerDynamicPanelShift, shatterRandomPanelsOnPillarActivate
} from "./reality/physics.js";

export {
    ensureRealityRun, rebuildRealityStations, startRealityZone, enterRealityPart,
    enterRealityIntermission, goToRealityIntermission, getNextRealityTarget,
    activateRealityPillar, failRealityPillar, onRealityRoomCleared,
    unlockAllRealityPillars, interactRealityStation, updateRealityTick,
    onRealityPillarEnemyKilled
} from "./reality/flow.js";
