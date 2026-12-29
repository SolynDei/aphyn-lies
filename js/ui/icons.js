// Crisp geometric SVG icon registry + unified 16x16 Pixel-Art SVG delegates (zero emojis)
import { resolvePixelSpriteId, buildPixelSpriteSvg } from "../data/pixel-sprites.js";

export const ICONS = {
    gold: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="miter"><polygon points="12,2 21,12 12,22 3,12"/><polygon points="12,7 16,12 12,17 8,12" fill="currentColor"/></svg>`,
    flower: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="2.6" fill="currentColor"/><path d="M12 2.5c2 2.5 2 5.5 0 7-2-1.5-2-4.5 0-7ZM12 21.5c2-2.5 2-5.5 0-7-2 1.5-2 4.5 0 7ZM2.5 12c2.5-2 5.5-2 7 0-1.5 2-4.5 2-7 0ZM21.5 12c-2.5-2-5.5-2-7 0 1.5 2 4.5 2 7 0Z"/></svg>`,
    gift: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="8" width="18" height="4"/><rect x="5" y="12" width="14" height="9"/><line x1="12" y1="8" x2="12" y2="21"/><path d="M12 8C9.5 8 7.5 6.8 7.5 5.2A2.2 2.2 0 0 1 12 4.5 2.2 2.2 0 0 1 16.5 5.2C16.5 6.8 14.5 8 12 8Z"/></svg>`,
    heart: `<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M12 21 3.6 12.6A5.4 5.4 0 0 1 11.2 5L12 5.9l.8-.9a5.4 5.4 0 0 1 7.6 7.6Z"/></svg>`,
    heartEmpty: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20 4.2 12.2A5 5 0 0 1 11.3 5.2L12 6l.7-.8a5 5 0 0 1 7.1 7Z"/></svg>`,
    soundOn: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11,5 6,9 2,9 2,15 6,15 11,19" fill="currentColor" stroke="none"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.8 5.5a9.5 9.5 0 0 1 0 13"/></svg>`,
    soundOff: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11,5 6,9 2,9 2,15 6,15 11,19" fill="currentColor" stroke="none"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>`,
    railgun: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="7"/><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/><circle cx="12" cy="12" r="2" fill="currentColor"/></svg>`,
    dash: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="miter"><polygon points="14,5 21,12 14,19" fill="currentColor"/><line x1="3" y1="12" x2="16" y2="12"/><line x1="5" y1="7" x2="11" y2="7"/><line x1="5" y1="17" x2="11" y2="17"/></svg>`,
    shield: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2 4 5.5v6.2c0 5 3.4 8.8 8 10.3 4.6-1.5 8-5.3 8-10.3V5.5Z"/></svg>`,
    flare: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4" fill="currentColor"/><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="4.9" y1="4.9" x2="7.8" y2="7.8"/><line x1="16.2" y1="16.2" x2="19.1" y2="19.1"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/><line x1="4.9" y1="19.1" x2="7.8" y2="16.2"/><line x1="16.2" y1="7.8" x2="19.1" y2="4.9"/></svg>`,
    emp: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13,2 4,14 11,14 10,22 20,10 13,10" fill="currentColor"/></svg>`,
    greatsword: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="miter"><path d="M19.5 3.5L11 12l2 2 8.5-8.5-2-2Z" fill="currentColor"/><path d="M8.5 11.5L13.5 16.5"/><path d="M10.5 14.5L5 20"/><path d="M13 8.5L10.5 11"/></svg>`,
    chrono: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="13" r="8"/><line x1="9" y1="2" x2="15" y2="2"/><line x1="12" y1="2" x2="12" y2="5"/><polyline points="12,9 12,13 15.5,15"/></svg>`,
    boon: `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><polygon points="12,2 14.8,9.2 22,12 14.8,14.8 12,22 9.2,14.8 2,12 9.2,9.2"/></svg>`,
    shop: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="3" x2="12" y2="20"/><line x1="5" y1="7" x2="19" y2="7"/><path d="M5 7 3 13h4ZM19 7l-2 6h4Z"/><line x1="8" y1="20" x2="16" y2="20"/></svg>`,
    play: `<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><polygon points="6,4 20,12 6,20"/></svg>`,
    close: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4"><line x1="5" y1="5" x2="19" y2="19"/><line x1="19" y1="5" x2="5" y2="19"/></svg>`,
    crown: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><polygon points="3,18 5,7 10,12 12,5 14,12 19,7 21,18"/></svg>`,
    settings: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/></svg>`,
    restart: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><polyline points="3,3 3,8 8,8"/></svg>`,
    exit: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16,17 21,12 16,7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
    enemy: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12,3 21,12 12,21 3,12"/><rect x="9" y="9" width="6" height="6" fill="currentColor"/></svg>`,
    portal: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="3" width="16" height="18"/><rect x="8" y="7" width="8" height="10"/><line x1="12" y1="7" x2="12" y2="17"/></svg>`,
    saphy: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="6" rx="7" ry="2.5"/><circle cx="12" cy="14" r="5"/><circle cx="12" cy="14" r="1.6" fill="currentColor"/></svg>`,
    lock: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="10"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`,
    scan: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 8V4h4M17 4h4v4M21 16v4h-4M7 20H3v-4"/><circle cx="12" cy="12" r="3"/></svg>`,
    log: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="3" width="16" height="18"/><line x1="8" y1="8" x2="16" y2="8"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="8" y1="16" x2="13" y2="16"/></svg>`,
    skip: `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><polygon points="4,5 13,12 4,19"/><polygon points="13,5 22,12 13,19"/></svg>`,
    token: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12,2 20.5,7 20.5,17 12,22 3.5,17 3.5,7"/><circle cx="12" cy="12" r="3.5"/><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/></svg>`,
    up_damage: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12,2 16,10 22,12 16,14 12,22 8,14 2,12 8,10"/><circle cx="12" cy="12" r="2.2" fill="currentColor"/></svg>`,
    up_maxhp: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20.5 4 12.5A5.2 5.2 0 0 1 11.4 5.2L12 6l.6-.8a5.2 5.2 0 0 1 7.4 7.3Z"/><line x1="12" y1="9" x2="12" y2="15"/><line x1="9" y1="12" x2="15" y2="12"/></svg>`,
    up_firerate: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><polyline points="5,17 12,10 19,17"/><polyline points="5,11 12,4 19,11"/><line x1="12" y1="15" x2="12" y2="21"/></svg>`,
    up_movespeed: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12,3 19,19 12,15 5,19"/><line x1="8" y1="21" x2="16" y2="21"/></svg>`,
    up_explorespeed: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><polyline points="5,13 12,6 19,13"/><polyline points="5,19 12,12 19,19"/><line x1="12" y1="2" x2="12" y2="6"/></svg>`,
    smile: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="1.2" fill="currentColor" stroke="none"/><circle cx="15" cy="10" r="1.2" fill="currentColor" stroke="none"/><path d="M8 14.5c1.2 1.8 2.6 2.5 4 2.5s2.8-.7 4-2.5"/></svg>`,
    up_cooldown: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 12a8 8 0 1 1-2.3-5.7"/><polyline points="20,3 20,8 15,8"/><polygon points="12.5,7 9,12.5 12,12.5 11.5,17 15,11.5 12,11.5" fill="currentColor" stroke="none"/></svg>`,
    up_amount: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12,3 15,9 12,8 9,9" fill="currentColor"/><polygon points="6,9 9,15 6,14 3,15" fill="currentColor"/><polygon points="18,9 21,15 18,14 15,15" fill="currentColor"/><line x1="12" y1="9" x2="12" y2="21"/><line x1="6" y1="15" x2="9" y2="21"/><line x1="18" y1="15" x2="15" y2="21"/></svg>`,
    up_accuracy: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8" stroke-dasharray="3 3"/><line x1="2" y1="12" x2="8" y2="12"/><line x1="16" y1="12" x2="22" y2="12"/><line x1="12" y1="2" x2="12" y2="8"/><line x1="12" y1="16" x2="12" y2="22"/><circle cx="12" cy="12" r="2" fill="currentColor"/></svg>`,
    up_homing: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19C4 11 9 7 17 7"/><polygon points="20,7 15,4 16,7 15,10" fill="currentColor" stroke="none"/><circle cx="18" cy="17" r="3"/><line x1="18" y1="12.5" x2="18" y2="14"/><line x1="18" y1="20" x2="18" y2="21.5"/><line x1="13.5" y1="17" x2="15" y2="17"/><line x1="21" y1="17" x2="22.5" y2="17"/></svg>`,
    up_projspeed: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><polygon points="21,12 11,7 13,12 11,17" fill="currentColor"/><line x1="3" y1="9" x2="9" y2="9"/><line x1="2" y1="12" x2="11" y2="12"/><line x1="4" y1="15" x2="9" y2="15"/></svg>`,
    up_pierce: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="12" x2="20" y2="12"/><polyline points="15,7 21,12 15,17"/><line x1="10" y1="5" x2="10" y2="19" stroke-dasharray="2.5 2.5"/></svg>`,
    up_armor: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3 4 6.5v5.5c0 4.8 3.4 8.4 8 9.8 4.6-1.4 8-5 8-9.8V6.5Z"/><polyline points="8.5,12 11,14.5 15.8,9.5"/></svg>`,
    up_greed: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12,3 20,12 12,21 4,12"/><circle cx="12" cy="12" r="2.5" fill="currentColor"/></svg>`,
    up_light: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><line x1="12" y1="2" x2="12" y2="5.5"/><line x1="12" y1="18.5" x2="12" y2="22"/><line x1="2" y1="12" x2="5.5" y2="12"/><line x1="18.5" y1="12" x2="22" y2="12"/><line x1="4.9" y1="4.9" x2="7.4" y2="7.4"/><line x1="16.6" y1="16.6" x2="19.1" y2="19.1"/><line x1="19.1" y1="4.9" x2="16.6" y2="7.4"/><line x1="7.4" y1="16.6" x2="4.9" y2="19.1"/></svg>`,
    up_nightvision: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="3.4"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><line x1="12" y1="3" x2="12" y2="5.5"/><line x1="12" y1="18.5" x2="12" y2="21"/></svg>`,
    up_radar: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5" stroke-dasharray="3 2.5"/><line x1="12" y1="12" x2="18.5" y2="6.5"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="17.2" cy="15.2" r="1.5" fill="currentColor" stroke="none"/></svg>`,
    pause: `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>`,
    news: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16"/><line x1="7" y1="9" x2="17" y2="9"/><line x1="7" y1="13" x2="17" y2="13"/><line x1="7" y1="17" x2="12" y2="17"/></svg>`,
    seed: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21V11"/><path d="M12 11C12 6.5 16 4 20 4c0 4.5-3 8-8 7Z"/><path d="M12 13C12 9.5 8.5 7 5 7c0 3.8 2.5 6.5 7 6Z"/></svg>`,
    trophy: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="miter"><path d="M7 4h10v6a5 5 0 0 1-10 0V4Z"/><path d="M7 6H4v3a3 3 0 0 0 3 3"/><path d="M17 6h3v3a3 3 0 0 1-3 3"/><line x1="12" y1="15" x2="12" y2="19"/><line x1="8" y1="20" x2="16" y2="20"/></svg>`
};

export function iconMarkup(name, opts = {}) {
    const pxId = resolvePixelSpriteId(name);
    if (pxId) {
        const isUp = pxId.startsWith("up_");
        const size = opts.size || (isUp ? 28 : 17);
        return buildPixelSpriteSvg(pxId, { size, animated: opts.animated !== false });
    }
    return ICONS[name] || "";
}

export function iconHtml(name, cls = "svg-ico", opts = {}) {
    const pxId = resolvePixelSpriteId(name);
    if (pxId) {
        return `<span class="${cls} px-ico" data-px="${pxId}" aria-hidden="true">${iconMarkup(pxId, opts)}</span>`;
    }
    return `<span class="${cls}" aria-hidden="true">${ICONS[name] || ""}</span>`;
}
