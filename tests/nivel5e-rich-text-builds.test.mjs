import test from "node:test";
import assert from "node:assert/strict";
import { renderRichText, stripRichTokens } from "../js/data/rich-text.js";
import { buildBoonPickerCard } from "../js/ui/boon-picker-ui.js";

test("Nivel 5E: rich-text colors and injects real pixel-art micro-sprites for all build keywords", () => {
    const sample = "Tensión, Escarcha, Fisura, Eco, Óxido, Enlace, Carga, Estampido, Bruma, A.PHEM, Choque, Hemorragia, Crítico, Paso, procCoeff, Dúo y Módulo.";
    const html = renderRichText(sample, { spriteSize: 13 });

    for (const cls of [
        "rt-volt", "rt-cryo", "rt-rupt", "rt-time", "rt-oxido",
        "rt-enlace", "rt-estamp", "rt-bruma", "rt-aphem",
        "rt-bleed", "rt-crit", "rt-paso", "rt-proc", "rt-duo", "rt-mod"
    ]) {
        assert.ok(html.includes(cls), `Missing rich-text class ${cls}`);
    }
    assert.ok((html.match(/<svg /g) || []).length >= 14, "Expected inline pixel micro-sprites for build keywords");
    assert.ok(html.includes('shape-rendering="crispEdges"'));

    // Explicit bracket tokens strip cleanly and render safely
    const exp = renderRichText("[tension] [escarcha] [aphem] [proccoeff]");
    assert.equal((exp.match(/<svg /g) || []).length, 4);
    assert.equal(stripRichTokens("[aphem] A.PHEM y [tension] Tensión"), "A.PHEM y Tensión");

    // Word boundaries prevent partial-word false positives!
    const clean = renderRichText("Marcos debe recoger el repaso de recarga sin abrumarse.");
    assert.equal(clean.includes("<svg"), false, `Unexpected false-positive sprite in: ${clean}`);
    assert.equal(clean.includes("rt-kw"), false, `Unexpected false-positive keyword in: ${clean}`);

    // XSS remains escaped alongside build keywords
    const xss = renderRichText('<script>alert(1)</script> A.PHEM y Escarcha');
    assert.equal(xss.includes("<script>"), false);
    assert.ok(xss.includes("&lt;script&gt;"));
    assert.ok(xss.includes("rt-aphem") && xss.includes("rt-cryo"));
});

test("Nivel 5E: boon-picker-ui cleans duplicate LUNAR tag and highlights keywords safely", () => {
    const card = buildBoonPickerCard({
        id: "chrono_warp",
        kind: "lunar",
        skillId: "chrono",
        tag: "LUNAR · CRONÓMETRO · LUNAR",
        title: "Dilatación 04:17",
        desc: "Aplica Bruma y Eco con procCoeff 1.2."
    });
    assert.ok(card.bodyHtml.includes("LUNAR · CRONÓMETRO<"), "Duplicate trailing LUNAR should be cleaned");
    assert.ok(card.bodyHtml.includes("rt-bruma") && card.bodyHtml.includes("rt-time") && card.bodyHtml.includes("rt-proc"));
});
