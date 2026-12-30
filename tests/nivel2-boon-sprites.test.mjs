import test from "node:test";
import assert from "node:assert/strict";
import { BOON_SPRITES } from "../js/data/sprites/boons.js";
import { PIXEL_PALETTE, PIXEL_SPRITES, buildPixelSpriteSvg } from "../js/data/pixel-sprites.js";
import { FAMILY_BOONS, SYNERGY_BOONS, WEAPON_TREES, SKILL_TREES, rollBoonChoices } from "../js/data/builds.js";
import {
    resolveBoonCardMeta,
    resolveBoonSpriteFromLabel,
    findUnlockedSynergyHint,
    buildBoonPickerCard
} from "../js/ui/boon-picker-ui.js";

test("Nivel 2: all 87 boon/duo/chip/module/lunar sprites are valid 16x16 matrices using PIXEL_PALETTE", () => {
    const ids = Object.keys(BOON_SPRITES);
    assert.equal(ids.length, 87, "expected 87 boon/duo/chip/module/lunar sprites");

    for (const id of ids) {
        const sp = BOON_SPRITES[id];
        assert.ok(PIXEL_SPRITES[id], `${id} must be registered in PIXEL_SPRITES`);
        assert.equal(sp.rows.length, 16, `${id} must have 16 rows`);
        sp.rows.forEach((row, y) => {
            assert.equal(row.length, 16, `${id} row ${y} must have length 16`);
            for (const ch of row) {
                assert.ok(ch === "." || ch in PIXEL_PALETTE, `${id} row ${y} invalid color key '${ch}'`);
            }
        });
        if (sp.glint) {
            assert.equal(sp.glint.length, 16, `${id} glint must have 16 rows`);
            sp.glint.forEach((row, y) => {
                assert.equal(row.length, 16, `${id} glint row ${y} must have length 16`);
                for (const ch of row) {
                    assert.ok(ch === "." || ch in PIXEL_PALETTE, `${id} glint row ${y} invalid key '${ch}'`);
                }
            });
        }
        const svg = buildPixelSpriteSvg(id, { size: 48 });
        assert.ok(svg.includes('shape-rendering="crispEdges"'), `${id} SVG must render crispEdges`);
        assert.ok(svg.includes('width="48" height="48"'), `${id} SVG must honor requested size`);
    }
});

test("Nivel 2: resolveBoonCardMeta covers every FAMILY_BOON, SYNERGY_BOON, WEAPON_TREE, and SKILL_TREE", () => {
    for (const fb of FAMILY_BOONS) {
        const meta = resolveBoonCardMeta({
            id: `${fb.id}_rare`,
            kind: "family",
            family: fb.family,
            rarity: { id: "rare", label: "RARO" },
            title: fb.title,
            desc: fb.descFmt(fb.basePct),
            _raw: fb
        });
        assert.equal(meta.spriteId, `boon_${fb.id}`, `family boon ${fb.id}`);
        assert.equal(meta.pillar, "saphy");
        assert.equal(meta.pillarClass, "is-pillar-saphy");
        assert.equal(meta.rarityStars, "◆◆");
    }

    for (const syn of SYNERGY_BOONS) {
        const meta = resolveBoonCardMeta({
            id: syn.id,
            kind: "synergy",
            rarity: { id: "synergy", label: "SINERGIA" },
            title: syn.title,
            desc: syn.desc,
            _raw: syn
        });
        assert.equal(meta.spriteId, `boon_${syn.id}`, `synergy ${syn.id}`);
        assert.equal(meta.pillar, "synergy");
        assert.equal(meta.pillarClass, "is-pillar-synergy");
    }

    for (const [wId, branches] of Object.entries(WEAPON_TREES)) {
        for (const br of branches) {
            const meta = resolveBoonCardMeta({
                id: br.id,
                kind: "hammer",
                rarity: { id: "hammer", label: "RAMA ARMA" },
                title: br.title,
                desc: br.desc,
                _raw: br
            });
            assert.equal(meta.spriteId, `mod_${wId}`, `weapon mod ${br.id}`);
            assert.equal(meta.pillar, "module");
            assert.equal(meta.pillarClass, "is-pillar-module");
        }
    }

    for (const [sId, mods] of Object.entries(SKILL_TREES)) {
        for (const m of mods) {
            const meta = resolveBoonCardMeta({
                id: m.id,
                kind: "lunar",
                rarity: { id: "lunar", label: "MEJORA LUNAR" },
                title: m.title,
                desc: m.desc,
                _raw: m
            });
            assert.equal(meta.spriteId, `lun_${sId}`, `skill mod ${m.id}`);
            assert.equal(meta.pillar, "lunar");
            assert.equal(meta.pillarClass, "is-pillar-lunar");
        }
    }

    const chipMeta = resolveBoonCardMeta({ id: "chip_test", kind: "chip", title: "Chip", desc: "+10% daño" });
    assert.equal(chipMeta.spriteId, "boon_chip");
    assert.equal(chipMeta.pillar, "chip");

    const oxidoMeta = resolveBoonCardMeta({ id: "oxido_test", kind: "family", family: "oxido", title: "Corrosión", desc: "+1 Óxido" });
    assert.equal(oxidoMeta.spriteId, "boon_oxido");
});

test("Nivel 2: buildBoonPickerCard emits XSS-safe Relicario card HTML and Dúo hints", () => {
    const readyHint = findUnlockedSynergyHint("cryo", { boonFamilies: ["volt"], synergies: [] });
    assert.ok(readyHint && readyHint.ready, "cryo with volt owned should mark Conducto Frío ready");
    assert.ok(readyHint.text.includes("Conducto Frío"));

    const picks = rollBoonChoices({ boonFamilies: ["volt"], synergies: [] }, "saphyros", 3, () => 0.1, "chrono");
    assert.equal(picks.length, 3);
    for (const p of picks) {
        const card = buildBoonPickerCard(p, { boonFamilies: ["volt"], synergies: [] });
        assert.ok(card.cardClass.includes("boon-rc-card"));
        assert.ok(card.bodyHtml.includes("boon-rc-pedestal"));
        assert.ok(card.bodyHtml.includes('width="48" height="48"'));
        assert.ok(!card.bodyHtml.includes("<script"), "card HTML must stay safe");
    }

    const xssCard = buildBoonPickerCard({
        id: "volt_rate_common",
        kind: "family",
        family: "volt",
        rarity: { id: "common", label: "COMÚN" },
        tag: "<img src=x>",
        title: "<b>Hack</b>",
        desc: "<script>alert(1)</script> +16% cadencia"
    });
    assert.ok(!xssCard.bodyHtml.includes("<script>"));
    assert.ok(!xssCard.bodyHtml.includes("<img src=x>"));
    assert.ok(xssCard.bodyHtml.includes("&lt;img src=x&gt;"));
});

test("Nivel 2: resolveBoonSpriteFromLabel maps pause pills to canonical sprites", () => {
    assert.equal(resolveBoonSpriteFromLabel("Sobrevoltaje (RARO)"), "boon_volt_rate");
    assert.equal(resolveBoonSpriteFromLabel("★ Lente de Zafiro Gemelo"), "mod_saphyros");
    assert.equal(resolveBoonSpriteFromLabel("☾ Dilatación 04:17"), "lun_chrono");
    assert.equal(resolveBoonSpriteFromLabel("✦ Conducto Frío"), "boon_syn_storm");
    assert.equal(resolveBoonSpriteFromLabel("◈ Micro-misil ×2"), "chip_micro_missile");
});
