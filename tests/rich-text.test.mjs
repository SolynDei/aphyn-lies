import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { renderRichText, stripRichTokens, escapeRichHtml } from "../js/data/rich-text.js";

test("rich-text parser is 100% DOM-free and blocks XSS/raw HTML completely", () => {
    const src = fs.readFileSync(path.resolve("js/data/rich-text.js"), "utf8");
    assert.equal(src.includes("document."), false);
    assert.equal(src.includes("window."), false);

    const out = renderRichText(`<script>alert("xss")</script> <img src=x onerror=alert(1)> Flores`);
    assert.equal(out.includes("<script>"), false);
    assert.equal(out.includes("<img"), false);
    assert.ok(out.includes("&lt;script&gt;"));
    assert.ok(out.includes("&lt;img"));
    assert.ok(out.includes("rt-flower"));
    assert.equal(escapeRichHtml(`a&b<c>d"e'f`), "a&amp;b&lt;c&gt;d&quot;e&#39;f");
});

test("explicit tokens and automatic keywords inject crisp micro-sprites and keycaps without false positives", () => {
    const explicit = renderRichText("Recibiste [oro] +24 Oro y [semilla_eclipse] Semilla Eclipse. Pulsa [tecla:SHIFT] o [btn:A].");
    assert.ok(explicit.includes("rt-gold") && explicit.includes("rt-eclipse"));
    assert.ok(explicit.includes('<kbd class="rt-kbd">SHIFT</kbd>'));
    assert.ok(explicit.includes('<kbd class="rt-btn-chip is-a">A</kbd>'));
    assert.ok(explicit.includes('shape-rendering="crispEdges"'));

    // Auto keyword enrichment colors keywords, deduplicates repeated sprite per key in same line, and respects word boundaries
    const door = renderRichText("Requieres 5/6 Flores para abrir la puerta; tus Flores están listas.");
    const svgMatches = door.match(/<svg /g) || [];
    assert.equal(svgMatches.length, 1, "Repeated keyword in same line should emit only 1 inline micro-sprite");
    assert.equal((door.match(/rt-flower/g) || []).length, 2, "Both occurrences should remain color-highlighted");

    // Must NOT match 'oro' inside 'tesoro'/'coro' or 'flor' inside 'florecer' or 'vida' inside 'olvidar'
    const clean = renderRichText("En el tesoro del coro olvidar puede florecer.");
    assert.equal(clean.includes("<svg"), false, `Unexpected false-positive sprite in: ${clean}`);
    assert.equal(clean.includes("rt-kw"), false);

    // Keys, Pactos, Vínculo, Divergencia, Pétalos & Fichas M3R
    const rich = renderRichText("Pétalos Lunares, Fichas M3R, Corazones, Obsequios, Pactos, Vínculo y Divergencia [E] [Q]");
    for (const cls of ["rt-petal", "rt-token", "rt-heart", "rt-gift", "rt-pact", "rt-bond", "rt-div", "rt-kbd"]) {
        assert.ok(rich.includes(cls), `Missing class ${cls} in ${rich}`);
    }

    assert.equal(stripRichTokens("[oro] +24 Oro y [tecla:SHIFT]"), "+24 Oro y [SHIFT]");

    // New Greenhouse & Touch Comfort icons/keywords
    const gh = renderRichText("Árbol de Flores: Rocío de la Fuente, Bendición Aurora, Bendición Eclipse (+6s Escudo), regadera y [DEBUG].");
    for (const cls of ["rt-tree", "rt-dew", "rt-aurora", "rt-eclipse", "rt-shield", "rt-kbd"]) {
        assert.ok(gh.includes(cls), `Missing class ${cls} in ${gh}`);
    }
    assert.ok(gh.includes('<kbd class="rt-kbd">DEBUG</kbd>'));
    const exp = renderRichText("[regadera] [rocio] [arbol] [escudo] [flor_aurora] [flor_eclipse]");
    assert.equal((exp.match(/<svg /g) || []).length, 6, `Expected 6 explicit micro-sprites in: ${exp}`);
});
