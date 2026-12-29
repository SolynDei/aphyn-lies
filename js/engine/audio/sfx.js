// Layered Action SFX & Formant Character Voice Library Facade (js/engine/audio/sfx.js)
// Canonical SFX banks live under js/engine/audio/sfx/ preserving exact public exports.

import { playToneAt } from "./sfx/helpers.js";
import { playSfxGroup as playWeaponsAndSkills } from "./sfx/weapons-and-skills.js";
import { playSfxGroup as playCombatAndEnemies } from "./sfx/combat-and-enemies.js";
import { playSfxGroup as playWorldAndUi } from "./sfx/world-and-ui.js";
export { playFormantVoiceBlip, playDroneSpeechBlip } from "./sfx/voice-blips.js";

export function playActionSfx(audio, name, opts = {}) {
    const ctx = audio.ctx;
    const sfx = audio.sfxBus;
    if (!ctx || !sfx) return;
    const now = ctx.currentTime;
    const v = typeof opts.intensity === "number" ? Math.max(0.2, Math.min(1.5, opts.intensity)) : 1.0;

    if (playWeaponsAndSkills(audio, ctx, sfx, name, now, v, opts)) return;
    if (playCombatAndEnemies(audio, ctx, sfx, name, now, v, opts)) return;
    if (playWorldAndUi(audio, ctx, sfx, name, now, v, opts)) return;
    playToneAt(ctx, sfx, 620, 0.045, "triangle", 0.032, now);
}
