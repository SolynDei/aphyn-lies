// Zona 3 Parte III — «Ciudad Silenciosa (04:17)» Dense Urban Block & Street Prop Layout
// Pure data module (DOM-free). Respects spawn (0,2900), exit (0,-2560), plaza (0,-50), and all 4 pillar cores!

export function buildCityObstacles() {
    const out = [];
    let seq = 0;
    const add = (kind, x, y, extra = {}) => {
        const defaultR = {
            city_building: 64, city_bus: 44, city_metro: 36, city_busstop: 30,
            city_car: 30, city_taxi: 30, city_kiosk: 28, city_vending: 20,
            city_planter: 26, city_dumpster: 22, city_barrier: 22,
            city_bench: 20, city_lamp: 15, city_cone: 13, city_hydrant: 12,
            sim_projector: 26
        };
        out.push({ id: `c_${++seq}`, kind, x, y, r: defaultR[kind] || 24, broken: false, ...extra });
    };

    // 1. Mini Apartment / Storefront Blocks tucked cleanly inside every sidewalk block!
    const buildings = [
        // Far West blocks
        [-4280, -2520, "cyan"], [-3860, -2520, "amber"], [-4340, -1080, "pink"], [-3920, -1080, "cyan"],
        [-4300, 620, "amber"],  [-3880, 620, "pink"],   [-4260, 2320, "cyan"],  [-3820, 2320, "amber"],
        // Mid-West blocks (between x=-2900 and x=-280)
        [-2280, -2560, "pink"], [-1760, -2560, "cyan"], [-1160, -2560, "amber"],
        [-2180, -1120, "amber"], [-1440, -1120, "cyan"], [-960, -1120, "pink"],
        [-2140, 660, "cyan"],   [-1480, 660, "pink"],   [-940, 660, "amber"],
        [-2240, 2360, "pink"],  [-1680, 2360, "amber"], [-1080, 2360, "cyan"],
        // Mid-East blocks (between x=280 and x=2880)
        [1060, -2560, "cyan"],  [1680, -2560, "pink"],  [2260, -2560, "amber"],
        [980, -1120, "amber"],  [1520, -1120, "pink"],  [2180, -1120, "cyan"],
        [960, 660, "cyan"],     [1540, 660, "amber"],   [2220, 660, "pink"],
        [1060, 2360, "amber"],  [1680, 2360, "cyan"],   [2260, 2360, "pink"],
        // Far East blocks
        [3860, -2520, "pink"],  [4320, -2520, "cyan"],  [3900, -1080, "amber"], [4340, -1080, "pink"],
        [3880, 620, "cyan"],    [4320, 620, "amber"],   [3860, 2320, "pink"],   [4300, 2320, "cyan"]
    ];
    for (const [bx, by, neon] of buildings) {
        add("city_building", bx, by, { hw: 108, hh: 72, neon, broken: (seq % 5 === 0) });
    }

    // 2. Subway Entrances (Metro) & Glass Bus Shelters along main avenues
    for (const [mx, my] of [
        [-640, 1980], [640, -1980], [-2560, 1020], [2540, -960],
        [-660, -760], [660, 720]
    ]) add("city_metro", mx, my, { hw: 44, hh: 30 });

    for (const [sx, sy] of [
        [-420, 1180], [420, 1120], [-420, -1160], [420, -1180],
        [-2780, 320], [2760, 340], [-3400, 2060], [3420, -2060]
    ]) add("city_busstop", sx, sy, { hw: 42, hh: 18 });

    // 3. Abandoned Retro Transit Buses (04:17) & Parked Cars / Taxis!
    for (const [bx, by, broken] of [
        [-140, 960, false], [140, -980, true], [-3080, -340, false],
        [3060, 420, true], [-1860, -1760, false], [1860, 1600, true]
    ]) add("city_bus", bx, by, { hw: 62, hh: 22, broken });

    const cars = [
        [-1520, 1560, "city_car", false], [1520, 1560, "city_taxi", false],
        [-1420, -1760, "city_taxi", true], [1460, -1760, "city_car", false],
        [-1680, -40, "city_car", false], [1740, -40, "city_car", true],
        [-840, 1560, "city_taxi", false], [880, -1760, "city_car", true],
        [-3060, 2320, "city_car", false], [3060, 2340, "city_taxi", false],
        [-3060, -2380, "city_taxi", true], [3060, -2380, "city_car", false],
        [-4180, -140, "city_car", false], [4180, -120, "city_taxi", true],
        [-160, 2040, "city_taxi", false], [160, -1580, "city_car", true],
        [-2140, -40, "city_car", false], [2180, -40, "city_taxi", false]
    ];
    for (const [cx, cy, kind, broken] of cars) add(kind, cx, cy, { broken });

    // 4. Streetlamps lining the main boulevard & cross avenues (warm islands in the dark!)
    const lamps = [
        [-460, 2660, false], [460, 2660, true], [-460, 1980, false], [460, 1980, false],
        [-460, 920, false],  [460, 920, true],  [-460, -580, false], [460, -580, false],
        [-460, -1520, true], [460, -1520, false], [-460, -2220, false], [460, -2220, true],
        [-2040, 1860, false], [2040, 1860, false], [-2040, 1280, true], [2040, 1280, false],
        [-2040, -1440, false], [2040, -1440, true], [-2040, -2060, false], [2040, -2060, false],
        [-1180, 280, false], [1180, 280, false], [-1180, -420, true], [1180, -420, false],
        [-3520, 420, false], [3520, 420, true], [-3520, -520, false], [3520, -520, false],
        [-2660, 2420, false], [2660, 2420, true], [-2660, -2420, false], [2660, -2420, false]
    ];
    for (const [lx, ly, broken] of lamps) add("city_lamp", lx, ly, { broken });

    // 5. Storefront Props: Kiosks, Vending Machines, Brick Planter Trees, Benches, Hydrants, Dumpsters & Barricades
    for (const [kx, ky, b] of [
        [-780, 2120, false], [780, 2120, true], [-2020, -640, false], [2020, -640, false],
        [-780, -1420, true], [780, -1420, false], [-3640, 140, false], [3640, 180, true],
        [-3660, 1980, false], [3660, 1980, false]
    ]) add("city_kiosk", kx, ky, { broken: b });

    for (const [vx, vy, b] of [
        [-720, 2320, false], [720, 2320, false], [-2060, 220, false], [2060, 220, false],
        [-1280, 1920, true], [1280, 1920, false], [-1280, -2080, false], [1280, -2080, true],
        [-4040, -360, false], [4040, -340, false], [-3640, -1620, false], [3640, -1620, true]
    ]) add("city_vending", vx, vy, { broken: b });

    for (const [px, py] of [
        [-580, 220], [580, 220], [-580, -320], [580, -320],
        [-1680, 1120], [1680, 1120], [-1680, -780], [1680, -780],
        [-2580, 1960], [2580, 1960], [-2580, -2040], [2580, -2040],
        [-3720, 960], [3720, 960], [-3720, -720], [3720, -720]
    ]) add("city_planter", px, py);

    for (const [bx, by] of [
        [-520, 380], [520, 380], [-520, -480], [520, -480],
        [-4020, 420], [4020, 420], [-1820, 2040], [1820, 2040],
        [-1820, -2140], [1820, -2140], [-780, 2520], [780, 2520]
    ]) add("city_bench", bx, by);

    for (const [hx, hy] of [
        [-340, 1840], [340, 1840], [-340, -1580], [340, -1580],
        [-2860, 140], [2840, 140], [-1280, 1380], [1280, 1380]
    ]) add("city_hydrant", hx, hy);

    for (const [dx, dy] of [
        [-2520, -1180], [2520, -1180], [-1280, -1040], [1280, -1040],
        [-4080, 1120], [4080, 1120], [-2480, 740], [2480, 740]
    ]) add("city_dumpster", dx, dy);

    for (const [rx, ry] of [
        [-1120, 1360], [1120, 1320], [920, -2020], [-920, -2020],
        [-2380, -140], [2380, -140], [-640, 460], [640, 460]
    ]) add("city_barrier", rx, ry);

    for (const [cx, cy] of [
        [-1060, 1410], [1060, 1370], [860, -1970], [-860, -1970],
        [-580, 500], [580, 500], [-3300, 1820], [3300, 1820]
    ]) add("city_cone", cx, cy);

    // Simulation maintenance projectors hidden in outer city corners
    for (const [px, py] of [[-4520, -2680], [4520, -2680], [-4560, 2760], [4560, 2760]]) {
        add("sim_projector", px, py, { broken: true });
    }

    return out;
}
