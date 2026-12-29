import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
    quantize8Way,
    pickAutoAimTarget,
    computeViewportLayout,
    nextScaleMode,
    getScaleModeLabel
} from "../js/core/auto-aim.js";

test("quantize8Way handles deadzone and snaps cleanly to all 8 unit directions", () => {
    assert.deepEqual(quantize8Way(0, 0, 12), { x: 0, y: 0, sector: -1, dir: null });
    assert.deepEqual(quantize8Way(8, 5, 12), { x: 0, y: 0, sector: -1, dir: null });

    const cases = [
        [30, 0, "e"],
        [30, 30, "se"],
        [0, 30, "s"],
        [-30, 30, "sw"],
        [-30, 0, "w"],
        [-30, -30, "nw"],
        [0, -30, "n"],
        [30, -30, "ne"]
    ];
    for (const [dx, dy, expected] of cases) {
        const res = quantize8Way(dx, dy, 12);
        assert.equal(res.dir, expected, `(${dx},${dy}) -> ${expected}`);
        const len = Math.hypot(res.x, res.y);
        assert.ok(Math.abs(len - 1) < 0.01, `unit vector expected for ${expected}, got ${len}`);
    }
});

test("pickAutoAimTarget selects nearest visible enemy and never leaks hidden/ally/dead units", () => {
    const ship = { x: 0, y: 0 };
    const enemies = [
        { id: "hidden_close", x: 40, y: 0, hp: 100, visibleInLight: false, isAlly: false },
        { id: "ally_close", x: 50, y: 0, hp: 100, visibleInLight: true, isAlly: true },
        { id: "dead_close", x: 30, y: 0, hp: 0, visibleInLight: true, isAlly: false },
        { id: "air_close", x: 60, y: 0, hp: 100, visibleInLight: true, jumpOffset: 45 },
        { id: "far_lit", x: 400, y: 0, hp: 100, visibleInLight: true },
        { id: "best_lit", x: 140, y: 60, hp: 100, visibleInLight: true },
        { id: "out_of_range", x: 900, y: 0, hp: 100, visibleInLight: true }
    ];
    const picked = pickAutoAimTarget(ship, enemies, { maxRange: 680 });
    assert.equal(picked?.id, "best_lit");
    assert.equal(pickAutoAimTarget(ship, [enemies[0], enemies[1]]), null);
});

test("computeViewportLayout keeps exact 16:9 scale and reports seamless bleed margins", () => {
    const exact = computeViewportLayout(1280, 720);
    assert.equal(exact.scale, 1);
    assert.equal(exact.bleedX, 0);
    assert.equal(exact.bleedY, 0);

    const phone20x9 = computeViewportLayout(2400, 1080);
    assert.equal(phone20x9.bleedY, 0);
    assert.ok(phone20x9.bleedX > 200);

    const tablet4x3 = computeViewportLayout(1024, 768);
    assert.equal(tablet4x3.bleedX, 0);
    assert.ok(tablet4x3.bleedY > 80);

    assert.equal(nextScaleMode("expand"), "classic");
    assert.equal(nextScaleMode("classic"), "frame");
    assert.equal(nextScaleMode("frame"), "expand");
    assert.equal(getScaleModeLabel("expand"), "EXPANDIDO");
});

test("auto-aim.js stays 100% DOM-free and index.html wires new mobile/minimap/bleed elements", () => {
    const src = fs.readFileSync("js/core/auto-aim.js", "utf8");
    assert.ok(!src.includes("document.") && !src.includes("window."));

    const html = fs.readFileSync("index.html", "utf8");
    for (const id of [
        "viewport-bleed",
        "mob-dpad",
        "mob-btn-a",
        "mob-btn-b",
        "mob-btn-c",
        "mob-btn-auto",
        "hud-auto-chip",
        "set-autoaim-toggle",
        "set-scale-mode",
        "minimap-wrap"
    ]) {
        assert.ok(html.includes(`id="${id}"`), `Missing #${id} in index.html`);
    }
    const mmIdx = html.indexOf('id="minimap-wrap"');
    const bottomIdx = html.indexOf('class="hud-bottom"');
    assert.ok(mmIdx > 0 && bottomIdx > mmIdx, "#minimap-wrap should live above .hud-bottom (top-right global)");
});
