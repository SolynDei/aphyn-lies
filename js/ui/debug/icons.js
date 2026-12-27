// Crisp 14x14 Monochrome SVG Icons for Debug Console 2.0 (matching APHYN LIES terminal aesthetic)

const P = {
    play: '<polygon points="4,2 12,7 4,12" fill="currentColor"/>',
    map: '<path d="M2 3l3.5-1L8.5 3 12 2v9l-3.5 1-3-1L2 12V3zm3.5-1v9m3-8v9" fill="none" stroke="currentColor" stroke-width="1.3"/>',
    skull: '<path d="M7 1.5c-3 0-5 2-5 4.6 0 1.7.8 2.9 2 3.6V12h6V9.7c1.2-.7 2-1.9 2-3.6 0-2.6-2-4.6-5-4.6z" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="5.2" cy="6" r="1" fill="currentColor"/><circle cx="8.8" cy="6" r="1" fill="currentColor"/>',
    book: '<path d="M2.5 2.5h4a1 1 0 0 1 1 1V12a1 1 0 0 0-1-1h-4zm9 0h-4a1 1 0 0 0-1 1V12a1 1 0 0 1 1-1h4z" fill="none" stroke="currentColor" stroke-width="1.3"/>',
    audio: '<path d="M2 5.5h2.4L7.5 3v8L4.4 8.5H2z" fill="currentColor"/><path d="M9.6 4.7a3 3 0 0 1 0 4.6M11.4 3a5.5 5.5 0 0 1 0 8" fill="none" stroke="currentColor" stroke-width="1.2"/>',
    save: '<path d="M2.5 2h7.5L12 4v8H2.5V2z" fill="none" stroke="currentColor" stroke-width="1.3"/><rect x="4.5" y="2" width="4.5" height="3" fill="currentColor"/><rect x="4.5" y="7.5" width="5" height="4.5" fill="none" stroke="currentColor" stroke-width="1.1"/>',
    shield: '<path d="M7 1.5L2 3.5v3.8c0 3 2.1 5 5 5.7 2.9-.7 5-2.7 5-5.7V3.5L7 1.5z" fill="none" stroke="currentColor" stroke-width="1.3"/>',
    bolt: '<polygon points="8,1.5 3,7.5 6.8,7.5 6,12.5 11,6.5 7.2,6.5" fill="currentColor"/>',
    sun: '<circle cx="7" cy="7" r="2.6" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M7 1v1.8M7 11.2V13M1 7h1.8M11.2 7H13M2.8 2.8l1.2 1.2M10 10l1.2 1.2M11.2 2.8L10 4M4 10l-1.2 1.2" stroke="currentColor" stroke-width="1.2"/>',
    crosshair: '<circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M7 1v2.5M7 10.5V13M1 7h2.5M10.5 7H13" stroke="currentColor" stroke-width="1.2"/>',
    box: '<rect x="2" y="2" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.3" stroke-dasharray="2.5 1.8"/>',
    gauge: '<path d="M2 9.5a5.2 5.2 0 1 1 10 0" fill="none" stroke="currentColor" stroke-width="1.3"/><line x1="7" y1="9" x2="10" y2="5.5" stroke="currentColor" stroke-width="1.4"/>',
    repeat: '<path d="M11.5 6.5a4.5 4.5 0 1 1-1.3-3.2L12 1.5v4h-4l1.5-1.5" fill="none" stroke="currentColor" stroke-width="1.25"/>',
    search: '<circle cx="6" cy="6" r="4" fill="none" stroke="currentColor" stroke-width="1.3"/><line x1="9" y1="9" x2="12.5" y2="12.5" stroke="currentColor" stroke-width="1.4"/>',
    download: '<path d="M7 2v7m-3-3l3 3 3-3M2 11.5h10" fill="none" stroke="currentColor" stroke-width="1.3"/>',
    upload: '<path d="M7 9.5V2.5m-3 3l3-3 3 3M2 11.5h10" fill="none" stroke="currentColor" stroke-width="1.3"/>',
    trash: '<path d="M2.5 4h9M5 4V2.5h4V4m-5.5 0l.7 8h5.6l.7-8" fill="none" stroke="currentColor" stroke-width="1.25"/>',
    flag: '<path d="M3 2v10.5M3 2.5h7.5L9 5.5l1.5 3H3" fill="none" stroke="currentColor" stroke-width="1.25"/>',
    spark: '<path d="M7 1l1.4 4.2L12.5 7 8.4 8.4 7 12.5 5.6 8.4 1.5 7l4.1-1.8z" fill="currentColor"/>',
    clock: '<circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M7 4v3.2l2.2 1.3" fill="none" stroke="currentColor" stroke-width="1.3"/>',
    x: '<path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" stroke-width="1.5"/>'
};

export function dbgIcon(name, size = 13) {
    const body = P[name] || P.bolt;
    return `<svg class="dbg-ico" width="${size}" height="${size}" viewBox="0 0 14 14" aria-hidden="true">${body}</svg>`;
}
