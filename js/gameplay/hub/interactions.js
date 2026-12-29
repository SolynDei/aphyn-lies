// Station Interactions Router (Refugio, Armory Pedestals, Monitoring Console & Dungeon Stations)
// Public facade preserving exact dispatch order across modular submodules (100% DOM-free).

import {
    tryInteractRefugioCore,
    tryInteractRefugioStations,
    tryInteractCuriosity,
    handleMonitoringConsoleInteract
} from "./interactions/refugio-and-m3r.js";
import { tryInteractTheaterOrReality } from "./interactions/theater-and-reality.js";
import { tryInteractArmoryPedestal } from "./interactions/armory-pedestals.js";
import { tryInteractDungeonStation, tryInteractPasilloStation } from "./interactions/dungeon-and-pasillo.js";

export { handleMonitoringConsoleInteract };

export function interactStation(g, st) {
    if (tryInteractRefugioCore(g, st)) return;
    if (tryInteractTheaterOrReality(g, st)) return;
    if (tryInteractRefugioStations(g, st)) return;
    if (tryInteractArmoryPedestal(g, st)) return;
    if (tryInteractDungeonStation(g, st)) return;
    if (tryInteractCuriosity(g, st)) return;
    tryInteractPasilloStation(g, st);
}
