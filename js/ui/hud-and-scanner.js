// HUD Synchronization, Fog-of-War Minimap, Crisp Non-Pixel Ship Scanner Overlay, Lock-On & Custom Cursor

import { CELL_EMPTY, CELL_SCORCHED_WALL, CELL_BORDER, CELL_GATE } from "../engine/voxel-map.js";
import { SKILLS_REGISTRY, WEAPONS_REGISTRY } from "../data/catalog.js";
import { SQUAD_TUNING } from "../gameplay/squad-prologue/config.js";
import { HP_PER_HEART } from "../data/enemies-config.js";
import { REALITY_WALL_TOP, FLOWER_POND } from "../gameplay/reality-mode.js";
import { ICONS, iconHtml, iconMarkup } from "./icons.js";
import { renderRichText } from "../data/rich-text.js";
import { decryptText } from "./reactbits.js";
import { computeBossBarModel } from "./boss-bar-state.js";

let prevBossBarState = null;
let lastBossTicksKey = "";

export function updateBossBarLive(g) {
    if (typeof document === "undefined") return;
    const bossWrap = document.getElementById("boss-bar-wrap");
    if (!bossWrap) return;

    const nameEl = document.getElementById("boss-bar-name");
    const subEl = document.getElementById("boss-bar-sub");
    const phaseEl = document.getElementById("boss-bar-phase");
    const statusEl = document.getElementById("boss-bar-status");
    const ghostEl = document.getElementById("boss-bar-ghost");
    const fillEl = document.getElementById("boss-bar-fill");
    const ticksEl = document.getElementById("boss-bar-ticks");

    if (g.roomState?.isMinigame && g.minigame && !g.roomState.cleared) {
        prevBossBarState = null;
        lastBossTicksKey = "";
        const pct = Math.min(100, Math.round((g.minigame.elapsed / g.minigame.duration) * 100));
        bossWrap.className = "boss-bar-wrap";
        if (nameEl) nameEl.textContent = "BRECHA DE VUELO";
        if (subEl) subEl.textContent = "";
        if (phaseEl) phaseEl.textContent = `${pct}%`;
        if (statusEl) { statusEl.textContent = ""; statusEl.className = "boss-status-chip hidden"; }
        if (ghostEl) ghostEl.style.width = `${pct}%`;
        if (fillEl) fillEl.style.width = `${pct}%`;
        if (ticksEl) ticksEl.innerHTML = "";
        return;
    }

    const boss = (g.enemies || []).find((e) => e && e.bossTitle && !e.hideBossBar && e.hp > 0);
    const model = computeBossBarModel(boss, g.enemies, prevBossBarState);
    if (!model.visible) {
        prevBossBarState = null;
        lastBossTicksKey = "";
        bossWrap.className = "boss-bar-wrap hidden";
        return;
    }

    prevBossBarState = { bossKey: model.bossKey, ghostPct: model.ghostPct };
    const themeCls = model.theme && model.theme !== "default" ? ` theme-${model.theme}` : "";
    bossWrap.className = `boss-bar-wrap${themeCls}${model.hitPulse ? " is-hit" : ""}`;
    if (nameEl) nameEl.textContent = model.name;
    if (subEl) subEl.textContent = model.sub;
    if (phaseEl) phaseEl.textContent = "";
    if (statusEl) {
        if (model.status) {
            statusEl.textContent = model.status;
            statusEl.className = `boss-status-chip tone-${model.statusTone || "guard"}`;
        } else {
            statusEl.textContent = "";
            statusEl.className = "boss-status-chip hidden";
        }
    }
    if (ghostEl) ghostEl.style.width = `${model.ghostPct.toFixed(2)}%`;
    if (fillEl) fillEl.style.width = `${model.hpPct.toFixed(2)}%`;

    const ticksKey = `${model.bossKey}:${model.ticks.join(",")}`;
    if (ticksEl && ticksKey !== lastBossTicksKey) {
        lastBossTicksKey = ticksKey;
        ticksEl.innerHTML = model.ticks
            .map((t) => `<span class="boss-bar-tick" style="left:${t}%"></span>`)
            .join("");
    }
}

let locFadeTimer = null;
let lastLocShown = "";

export function triggerLocationWhisper(el, text, animate = false) {
    if (!el) return;
    const changed = text !== lastLocShown;
    if (animate) decryptText(el, text, 280);
    else el.textContent = text;
    if (changed || animate) {
        lastLocShown = text;
        el.classList.remove("is-faded");
        el.classList.add("is-showing");
        clearTimeout(locFadeTimer);
        locFadeTimer = setTimeout(() => {
            el.classList.remove("is-showing");
            el.classList.add("is-faded");
        }, 2900);
    }
}

let _prevHudVals = null;
let _lastSeedSprite = "";

function pulseHudChip(chipId, key, val) {
    if (typeof document === "undefined") return;
    if (!_prevHudVals) return;
    const prev = _prevHudVals[key];
    if (prev === undefined || prev === val) return;
    const chip = document.getElementById(chipId);
    if (!chip) return;
    const diff = val - prev;
    const cls = diff > 0 ? "is-bump-up" : "is-bump-down";
    chip.classList.remove("is-bump-up", "is-bump-down");
    void chip.offsetWidth;
    chip.classList.add(cls);
    clearTimeout(chip._bumpTimer);
    chip._bumpTimer = setTimeout(() => chip.classList.remove("is-bump-up", "is-bump-down"), 420);

    // Floating crisp delta readout right over the changed counter
    if (chip.classList.contains("hidden")) return;
    const oldPop = chip.querySelector(".hud-delta-pop");
    oldPop?.remove();
    const pop = document.createElement("span");
    pop.className = `hud-delta-pop ${diff > 0 ? "is-up" : "is-down"}`;
    pop.textContent = `${diff > 0 ? "+" : ""}${diff}`;
    chip.appendChild(pop);
    setTimeout(() => pop.remove(), 860);
}

export function pushPickupPulse(iconKey, text, variant = "flower") {
    if (typeof document === "undefined") return;
    const feed = document.getElementById("hud-pickup-feed");
    if (!feed) return;
    const pill = document.createElement("div");
    pill.className = `hud-pickup-pill is-${variant}`;
    pill.innerHTML = `${iconHtml(iconKey)}<span>${text}</span>`;
    feed.appendChild(pill);
    while (feed.children.length > 4) feed.firstElementChild?.remove();
    requestAnimationFrame(() => pill.classList.add("show"));
    setTimeout(() => {
        pill.classList.remove("show");
        pill.classList.add("out");
        setTimeout(() => pill.remove(), 340);
    }, 2100);
}

export function computeHudResourceVisibility(g) {
    const goldVal = g?.run ? (g.run.gold || 0) : 0;
    const giftVal = g?.save?.gifts?.length || 0;
    const seedBag = g?.save?.seedBag || {};
    const seedVal = g?.save?.seeds ?? ((seedBag.luna || 0) + (seedBag.aurora || 0) + (seedBag.eclipse || 0));
    const petalVal = g?.save?.petals || 0;
    const tokenVal = g?.save?.m3rTokens || 0;

    const nearStId = String(g?.nearestStation?.id || "");
    const nearShopStation = Boolean(
        g?.mode === "PASILLO"
        || g?.roomState?.activeRoomType === "shop"
        || nearStId === "refugio_m3r"
        || nearStId === "m3r_shop"
    );
    const inRefugio = g?.mode === "REFUGIO" || g?.mode === "INVERNADERO";
    const inGreenhouse = g?.mode === "INVERNADERO" || (g?.mode === "REFUGIO" && g?.refugioZone === "greenhouse");

    return {
        showGold: goldVal > 0 && (inRefugio || (g?.mode === "COMBAT" && Boolean(g?.roomState?.cleared)) || nearShopStation),
        showFlowers: inRefugio,
        showSeeds: inGreenhouse && seedVal > 0,
        showPetals: inRefugio && petalVal > 0,
        showTokens: (inRefugio || nearShopStation) && tokenVal > 0,
        showGifts: (inRefugio || g?.mode === "PASILLO") && giftVal > 0
    };
}

export function syncHUD(g, animateTitle = false) {
    const hudLayer = document.getElementById("hud-layer");
    const inActiveCombat = g.mode === "COMBAT" && !g.roomState.cleared;
    const isSilentPrologue = g.mode === "PROLOGUE";
    if (hudLayer) {
        if (isSilentPrologue) hudLayer.classList.remove("hidden");
        hudLayer.classList.toggle("hud-combat-minimal", inActiveCombat);
        hudLayer.classList.toggle("hud-empty-prologue", isSilentPrologue);
    }

    const locEl = document.getElementById("hud-location");
    const refugioWingNames = {
        central: "REFUGIO // SALÓN CENTRAL",
        monitoring: "REFUGIO // MONITOREO",
        greenhouse: "REFUGIO // INVERNADERO LUNAR",
        armory: "REFUGIO // ARMERÍA",
        museum: "REFUGIO // MUSEO DEL BESTIARIO",
        lounge: "REFUGIO // ZONA DE DESCANSO"
    };
    const roomTypeLabels = {
        start: "HAB. INICIO",
        combat: "HAB. COMBATE",
        miniboss: "HAB. MINIJEFE",
        monolith: "ARENA MONOLITO",
        stairs: "HAB. SALIDA",
        treasure: "HAB. COFRE",
        shop: "TIENDA M3R",
        saphy_room: "RINCÓN SAPHY",
        greenhouse: "INVERNADERO SUBT.",
        lore_rest: "HAB. DESCANSO",
        lore_servers: "SALA SERVIDORES",
        channel: "CANAL"
    };
    const dngSub = g.dungeon ? (roomTypeLabels[g.roomState.activeRoomType] || "EXPLORANDO") : "";
    const nextLoc = g.mode === "PROLOGUE"
        ? (g.prologue?.stage === "vault"
            ? "ALMACÉN 00-B // ESTASIS"
            : (g.prologue?.stage === "empty_refugio"
                ? "REFUGIO LUNAR"
                : (g.prologue?.stage === "crush"
                    ? "SECTOR 1-1 // PROTOCOLO DE INVASIÓN"
                    : `SECTOR 1-1 // OLEADA ${g.prologue?.wave || 1}/2`)))
        : (g.mode === "REFUGIO"
            ? (refugioWingNames[g.refugioZone] || "REFUGIO LUNAR")
            : (g.arenaMode === "camerino"
                ? (g.pasilloState?.intermission === 4
                    ? "EL GRAN TEATRO · CAMERINO (EPÍLOGO)"
                    : `EL GRAN TEATRO · CAMERINO ${g.pasilloState?.intermission === 3 ? "III" : (g.pasilloState?.intermission === 2 ? "II" : "I")}`)
                : (g.arenaMode === "bestiary"
                    ? (g.bestiary?.duelEnemy ? `BESTIARIO · DUELO 1 vs 1` : "BESTIARIO // MUSEO DE ENEMIGOS")
                    : (g.arenaMode === "reality_hub"
                        ? `DETRÁS DE LAS PANTALLAS · NODO ${g.pasilloState?.intermission === 3 ? "C" : (g.pasilloState?.intermission === 2 ? "B" : "A")}`
                        : (g.arenaMode === "reality" && g.reality
                            ? `LA REALIDAD · PARTE ${g.reality.part === 3 ? "III" : (g.reality.part === 2 ? "II" : "I")} · PILARES ${g.reality.pillars.filter((p) => p.state === "cleared").length}/${g.reality.pillars.length}`
                            : (g.arenaMode === "theater"
                                ? (g.theater?.aftermath
                                    ? "EL GRAN TEATRO · TELÓN ABIERTO"
                                    : (g.theater?.bossSpawned
                                        ? "EL GRAN TEATRO · ACTO III · LA PRINCESA"
                                        : `EL GRAN TEATRO · ACTO ${g.theater?.act === 3 ? "III" : (g.theater?.act === 2 ? "II" : "I")} · OLEADA ${(g.theater?.waveIndex || 0) + 1}/${Math.max(1, g.theater?.waveTotal || 1)}`))
                                : (g.arenaMode === "deux" && g.deux?.aftermath
                                    ? "PLAZA 04:17 · CIELO ABIERTO"
                                    : (g.aftermath?.kind === "chess"
                                        ? "ZONA 1 · TABLERO EN CALMA"
                                        : (g.mode === "PASILLO"
                                            ? `ZONA ${g.pasilloState?.floor || g.roomState.floor} · DESCANSO`
                                            : (g.roomState.isBossRoom
                                                ? `ZONA ${g.roomState.floor} · JEFE`
                                                : `ZONA ${g.roomState.floor} · NIVEL ${g.roomState.room}/5${dngSub ? ` · ${dngSub}` : ""}`))))))))));
    triggerLocationWhisper(locEl, nextLoc, animateTitle);

    const goldVal = g.run ? g.run.gold : 0;
    const flowerVal = g.save.flores || 0;
    const giftVal = g.save.gifts?.length || 0;
    const seedBag = g.save.seedBag || {};
    const seedVal = g.save.seeds ?? ((seedBag.luna || 0) + (seedBag.aurora || 0) + (seedBag.eclipse || 0));
    const seedSprite = (seedBag.eclipse || 0) > 0
        ? "seed_eclipse"
        : ((seedBag.aurora || 0) > 0 ? "seed_aurora" : "seed_luna");
    const petalVal = g.save.petals || 0;
    const tokenVal = g.save.m3rTokens || 0;

    const goldEl = document.getElementById("hud-gold");
    const flowerEl = document.getElementById("hud-flowers");
    const seedEl = document.getElementById("hud-seeds");
    const petalEl = document.getElementById("hud-petals");
    const tokenEl = document.getElementById("hud-tokens");
    const giftEl = document.getElementById("hud-gifts");
    if (goldEl) goldEl.textContent = goldVal;
    if (flowerEl) flowerEl.textContent = flowerVal;
    if (seedEl) seedEl.textContent = seedVal;
    if (petalEl) petalEl.textContent = petalVal;
    if (tokenEl) tokenEl.textContent = tokenVal;
    if (giftEl) giftEl.textContent = giftVal;

    const seedIcoEl = document.getElementById("hud-seeds-ico");
    if (seedIcoEl && _lastSeedSprite !== seedSprite) {
        _lastSeedSprite = seedSprite;
        seedIcoEl.innerHTML = iconMarkup(seedSprite, { size: 18 });
    }

    // Refugio shows Flowers & secondary currencies across ALL wings; Seeds stay Greenhouse-only!
    const { showGold, showFlowers, showSeeds, showPetals, showTokens, showGifts } = computeHudResourceVisibility(g);

    document.getElementById("hud-gold-chip")?.classList.toggle("hidden", !showGold);
    document.getElementById("hud-flowers-chip")?.classList.toggle("hidden", !showFlowers);
    document.getElementById("hud-seeds-chip")?.classList.toggle("hidden", !showSeeds);
    document.getElementById("hud-petals-chip")?.classList.toggle("hidden", !showPetals);
    document.getElementById("hud-tokens-chip")?.classList.toggle("hidden", !showTokens);
    document.getElementById("hud-gifts-chip")?.classList.toggle("hidden", !showGifts);

    // 1 Base Heart = 20 HP; ZERO warning effects when at full HP or unharmed!
    const maxHp = g.run ? g.run.maxHp : (1 + (g.save.upgrades.maxHp || 0) + (g.save.unlockedWing ? 1 : 0)) * HP_PER_HEART;
    const hp = g.run ? Math.max(0, Math.round(g.run.hp)) : maxHp;
    const hpNum = document.getElementById("hud-hp-num");
    if (hpNum) hpNum.textContent = `${hp}/${maxHp}`;

    // Trigger spring pulse + floating +/- delta on every changed counter!
    pulseHudChip("hud-gold-chip", "gold", goldVal);
    pulseHudChip("hud-flowers-chip", "flowers", flowerVal);
    pulseHudChip("hud-seeds-chip", "seeds", seedVal);
    pulseHudChip("hud-petals-chip", "petals", petalVal);
    pulseHudChip("hud-tokens-chip", "tokens", tokenVal);
    pulseHudChip("hud-gifts-chip", "gifts", giftVal);
    pulseHudChip("hud-hp-top", "hp", hp);
    _prevHudVals = { gold: goldVal, flowers: flowerVal, seeds: seedVal, petals: petalVal, tokens: tokenVal, gifts: giftVal, hp };

    const hasDamageWarning = Boolean((g.mode === "COMBAT" || (g.mode === "PROLOGUE" && g.prologue?.stage === "descent")) && g.run && g.run.tookDamage && hp < maxHp);
    const warnClass = hasDamageWarning
        ? (hp <= HP_PER_HEART ? "hp-warn-1" : (hp <= HP_PER_HEART * 2 ? "hp-warn-2" : (hp <= HP_PER_HEART * 3 ? "hp-warn-3" : "")))
        : "";

    const hpTop = document.getElementById("hud-hp-top");
    if (hpTop) {
        hpTop.className = `hud-chip heart ${warnClass}`;
        // In peaceful Refugio/Invernadero when at full HP (and outside Museum combat), hide HP chip so sanctuary feels calm
        hpTop.classList.toggle("hidden", (g.mode === "REFUGIO" || g.mode === "INVERNADERO") && !g.inRefugioMuseum && hp >= maxHp);
    }

    const lowV = document.getElementById("low-hp-vignette");
    if (lowV) lowV.className = `low-hp-vignette ${warnClass}`;

    // Pact Heat chip: hidden unless g.run.pactHeat > 0
    const pactHeat = g.run?.pactHeat || 0;
    const pactChip = document.getElementById("hud-pact-chip");
    const pactVal = document.getElementById("hud-pact-val");
    if (pactChip) pactChip.classList.toggle("hidden", !(pactHeat > 0));
    if (pactVal && pactHeat > 0) pactVal.textContent = `PACTO ×${pactHeat}`;

    // Equipped 1-slot skill badge: HIDDEN entirely when no skill is unlocked yet!
    const sk = g.getEquippedSkill();
    const skCfg = sk ? SKILLS_REGISTRY[sk] : null;
    const skChip = document.getElementById("hud-skill-chip");
    const skIco = document.getElementById("hud-skill-ico");
    const skName = document.getElementById("hud-skill-name");
    if (skChip) skChip.classList.toggle("hidden", !skCfg);
    if (skIco && skCfg) skIco.innerHTML = ICONS[skCfg.icon] || "";
    if (skName && skCfg) skName.textContent = skCfg.shortName;

    // Compact peace-only Mission Strip (auto-hidden during combat and silent prologue!)
    const qStrip = document.getElementById("hud-quest-strip");
    const qKicker = document.getElementById("hqs-kicker");
    const qItems = document.getElementById("hqs-items");
    if (qStrip && qKicker && qItems) {
        const rq = g.save?.refugioQuest || {};
        const showStrip = g.mode !== "PROLOGUE" && g.mode !== "TITLE" && !rq.locatorGiven;
        qStrip.classList.toggle("hidden", !showStrip);
        if (showStrip) {
            if (!g.save?.metIntro) {
                const att = g.save?.attempts || 0;
                qKicker.textContent = "OBJETIVO";
                qItems.innerHTML = `<span class="hqs-pill">${att === 0 ? "DESCIENDE A ZONA 1" : "UN DESCENSO MÁS · ZONA 1"}</span>`;
            } else {
                qKicker.textContent = "RESTAURAR";
                const cCls = rq.cableInstalled ? "is-done" : (rq.cableFound ? "is-ready" : "");
                const lCount = Math.min(3, rq.ledParts || 0);
                const lCls = rq.tvRepaired ? "is-done" : (lCount >= 3 ? "is-ready" : "");
                const mCls = rq.micInstalled ? "is-done" : (rq.micFound ? "is-ready" : "");
                const cTxt = rq.cableInstalled ? "CABLE ✓" : (rq.cableFound ? "CABLE [INSTALAR]" : "CABLE");
                const lTxt = rq.tvRepaired ? "LED ✓" : (lCount >= 3 ? "LED 3/3 [INSTALAR]" : `LED ${lCount}/3`);
                const mTxt = rq.micInstalled ? "MIC ✓" : (rq.micFound ? "MIC [INSTALAR]" : "MIC");
                qItems.innerHTML = `<span class="hqs-pill ${cCls}">${cTxt}</span><span class="hqs-pill ${lCls}">${lTxt}</span><span class="hqs-pill ${mCls}">${mTxt}</span>`;
            }
        }
    }

    const boonTagClass = (b) => {
        const s = String(b || "");
        if (s.startsWith("✦")) return " is-syn";
        if (s.startsWith("★")) return " is-hammer";
        if (s.startsWith("☾")) return " is-lunar";
        return "";
    };
    const boonsRow = document.getElementById("hud-boons");
    if (boonsRow) {
        boonsRow.innerHTML = g.run
            ? g.run.boons.map((b) => `<span class="boon-tag${boonTagClass(b)}">${b}</span>`).join("")
            : "";
    }

    updateBossBarLive(g);

    const mmTag = document.getElementById("minimap-tag");
    if (mmTag) {
        if (g.arenaMode === "reality" && g.reality) {
            const done = g.reality.pillars.filter((p) => p.state === "cleared").length;
            const ap = g.reality.activePillarId ? g.reality.pillars.find((p) => p.id === g.reality.activePillarId) : null;
            if (ap) {
                mmTag.textContent = ap.state === "cleanup"
                    ? "LIMPIAR RESTANTES"
                    : (ap.zoneStatus === "drain" ? `¡REGRESA! ${Math.round(ap.charge || 0)}%` : `CARGA ${Math.round(ap.charge || 0)}%`);
            } else {
                mmTag.textContent = `PILARES ${done}/${g.reality.pillars.length}`;
            }
        } else if (g.dungeon) {
            mmTag.textContent = !g.roomState.cleared
                ? "COMBATE ACTIVO"
                : `${g.dungeon.rooms.filter((r) => r.visited).length}/${g.dungeon.rooms.length} HAB.`;
        } else {
            mmTag.textContent = g.roomState.cleared ? "DESPEJADO" : "JEFE";
        }
    }
}

// ================= SOUL KNIGHT MINIMAP (HABITACIONES, CANALES ESTRECHOS & ICONOS) =================
export function renderMinimap(g, nowSec) {
    if (g.mode !== "COMBAT" || g.arenaMode === "theater" || g.arenaMode === "bestiary" || !g.minimapCtx || !g.voxelMap) return;
    const mctx = g.minimapCtx;
    const mw = g.minimapCanvas.width;
    const mh = g.minimapCanvas.height;
    const vm = g.voxelMap;
    const sx = mw / vm.cols;
    const sy = mh / vm.rows;

    mctx.fillStyle = "#040508";
    mctx.fillRect(0, 0, mw, mh);

    if (g.arenaMode === "reality" && g.reality) {
        const r = g.reality;
        const pulse = 0.65 + Math.sin(nowSec * 5.5) * 0.35;
        const wallH = (REALITY_WALL_TOP / (g.arenaH * 2)) * mh;
        const toMx = (wx) => ((wx + g.arenaW) / (g.arenaW * 2)) * mw;
        const toMy = (wy) => ((wy + g.arenaH) / (g.arenaH * 2)) * mh;

        // Open giant simulation screen hall frame + panoramic north screen wall
        mctx.fillStyle = "#121a24";
        mctx.fillRect(2, 2, mw - 4, mh - 4);
        mctx.fillStyle = r.part === 1 ? "#1e3a2d" : (r.part === 2 ? "#1e2736" : "#252630");
        mctx.fillRect(3, 3 + wallH, mw - 6, mh - 6 - wallH);
        mctx.fillStyle = "#2b374a";
        mctx.fillRect(3, 3, mw - 6, Math.max(4, wallH));

        // Subtle landmark silhouettes so the 9984x6720 world reads at a glance!
        if (r.part === 1) {
            mctx.fillStyle = "#367ba6";
            mctx.beginPath(); mctx.ellipse(toMx(FLOWER_POND.cx), toMy(FLOWER_POND.cy), 7, 5, 0, 0, Math.PI * 2); mctx.fill();
            mctx.fillStyle = "rgba(163, 135, 97, 0.55)";
            mctx.fillRect(toMx(0) - 1, toMy(-2560), 2, toMy(2900) - toMy(-2560));
        } else if (r.part === 2) {
            mctx.fillStyle = "#181c26";
            mctx.beginPath(); mctx.ellipse(toMx(-1840), toMy(120), 11, 7, 0, 0, Math.PI * 2); mctx.fill();
            mctx.fillStyle = "rgba(229, 193, 88, 0.5)";
            mctx.fillRect(toMx(1060) - 2, toMy(2260) - 2, 4, 4);
        } else {
            mctx.fillStyle = "rgba(18, 22, 30, 0.72)";
            for (const vx of [-3070, 0, 3050]) mctx.fillRect(toMx(vx) - 2, 3 + wallH, 4, mh - 6 - wallH);
            for (const hy of [-1760, -50, 1600]) mctx.fillRect(3, toMy(hy) - 2, mw - 6, 4);
        }

        mctx.strokeStyle = r.guideColor || "#9ce6f2";
        mctx.globalAlpha = 0.55;
        mctx.lineWidth = 1;
        mctx.strokeRect(2.5, 2.5, mw - 5, mh - 5);
        mctx.globalAlpha = 1;

        for (const p of r.pillars) {
            const rx = ((p.x + g.arenaW) / (g.arenaW * 2)) * mw;
            const ry = ((p.y + g.arenaH) / (g.arenaH * 2)) * mh;
            if (p.state === "active" || p.state === "cleanup") {
                mctx.strokeStyle = p.state === "cleanup" ? `rgba(255, 226, 138, ${pulse.toFixed(2)})` : `rgba(255, 92, 114, ${pulse.toFixed(2)})`;
                mctx.lineWidth = 1.2;
                mctx.beginPath(); mctx.arc(rx, ry, 7, 0, Math.PI * 2); mctx.stroke();
            }
            mctx.fillStyle = p.state === "cleared" ? "#98dbab" : (p.state === "cleanup" ? "#ffe28a" : (p.state === "active" ? "#ff5c72" : (r.guideColor || "#9ce6f2")));
            mctx.fillRect(rx - 3, ry - 3, 6, 6);
            mctx.strokeStyle = "#08090c";
            mctx.lineWidth = 1;
            mctx.strokeRect(rx - 3, ry - 3, 6, 6);
        }

        const ex = ((r.exitPos.x + g.arenaW) / (g.arenaW * 2)) * mw;
        const ey = ((r.exitPos.y + g.arenaH) / (g.arenaH * 2)) * mh;
        mctx.globalAlpha = r.exitUnlocked ? pulse : 0.75;
        mctx.fillStyle = r.exitUnlocked ? "#9ce6f2" : "#7c8496";
        mctx.fillRect(ex - 4, ey - 3.5, 8, 7);
        mctx.strokeStyle = r.exitUnlocked ? "#ffffff" : "#282e3c";
        mctx.lineWidth = 1;
        mctx.strokeRect(ex - 4, ey - 3.5, 8, 7);
        mctx.globalAlpha = 1;

        const px = ((g.ship.x + g.arenaW) / (g.arenaW * 2)) * mw;
        const py = ((g.ship.y + g.arenaH) / (g.arenaH * 2)) * mh;
        mctx.fillStyle = "#f4f2ea";
        mctx.fillRect(px - 2.5, py - 2.5, 5, 5);
        mctx.strokeStyle = "#08090c";
        mctx.lineWidth = 1;
        mctx.strokeRect(px - 2.5, py - 2.5, 5, 5);
        return;
    }

    const step = vm.cols > 320 ? 2 : 1;
    const cellW = Math.ceil(sx * step);
    const cellH = Math.ceil(sy * step);
    for (let r = 0; r < vm.rows; r += step) {
        for (let c = 0; c < vm.cols; c += step) {
            const i = vm.idx(c, r);
            if (!vm.explored[i]) continue;
            const v = vm.grid[i];
            if (v === CELL_EMPTY) mctx.fillStyle = "#1b1f2c";
            else if (v === CELL_GATE) mctx.fillStyle = "#ff384c";
            else if (v === CELL_BORDER) mctx.fillStyle = "#5c5a52";
            else mctx.fillStyle = v === CELL_SCORCHED_WALL ? "#9c562c" : "#757268";
            mctx.fillRect(Math.floor(c * sx), Math.floor(r * sy), cellW, cellH);
        }
    }

    // Soul Knight Room Type Badges on discovered/visited Habitaciones!
    if (g.dungeon?.rooms) {
        const pulse = 0.65 + Math.sin(nowSec * 6) * 0.35;
        for (const rm of g.dungeon.rooms) {
            if (!rm.discovered && !rm.visited) continue;
            const rx = ((rm.cx + g.arenaW) / (g.arenaW * 2)) * mw;
            const ry = ((rm.cy + g.arenaH) / (g.arenaH * 2)) * mh;
            const rw = (rm.halfW / g.arenaW) * mw;
            const rh = (rm.halfH / g.arenaH) * mh;

            if (!rm.visited) {
                mctx.strokeStyle = "rgba(180, 184, 198, 0.35)";
                mctx.lineWidth = 1;
                mctx.strokeRect(rx - rw * 0.65, ry - rh * 0.65, rw * 1.3, rh * 1.3);
            } else if (rm.activeLockdown) {
                mctx.strokeStyle = "#ff384c";
                mctx.lineWidth = 1.5;
                mctx.strokeRect(rx - rw * 0.85, ry - rh * 0.85, rw * 1.7, rh * 1.7);
            }

            if (rm.type === "treasure") {
                mctx.fillStyle = "#e5c158";
                mctx.fillRect(rx - 2.5, ry - 2.5, 5, 5);
            } else if (rm.type === "shop") {
                mctx.fillStyle = "#9ce6f2";
                mctx.fillRect(rx - 2.5, ry - 2.5, 5, 5);
            } else if (rm.type === "saphy_room") {
                mctx.fillStyle = "#f5a9c4";
                mctx.fillRect(rx - 2.5, ry - 2.5, 5, 5);
            } else if (rm.type === "greenhouse") {
                mctx.fillStyle = "#76d694";
                mctx.fillRect(rx - 2.5, ry - 2.5, 5, 5);
            } else if (rm.type === "lore_rest") {
                mctx.fillStyle = "#d9a973";
                mctx.fillRect(rx - 2.5, ry - 2.5, 5, 5);
            } else if (rm.type === "lore_servers") {
                mctx.fillStyle = "#7da8e0";
                mctx.fillRect(rx - 2.5, ry - 2.5, 5, 5);
            } else if (rm.type === "monolith") {
                mctx.fillStyle = rm.monolithState === "cleared" ? "#8c92a4" : "#d946ef";
                mctx.fillRect(rx - 3, ry - 3, 6, 6);
            } else if (rm.type === "miniboss") {
                mctx.fillStyle = rm.cleared ? "#8c92a4" : "#ff384c";
                mctx.fillRect(rx - 3, ry - 3, 6, 6);
            } else if (rm.type === "stairs") {
                mctx.globalAlpha = pulse;
                mctx.fillStyle = "#6ee7ff";
                mctx.fillRect(rx - 3.5, ry - 3.5, 7, 7);
                mctx.strokeStyle = "#ffffff";
                mctx.lineWidth = 1;
                mctx.strokeRect(rx - 3.5, ry - 3.5, 7, 7);
                mctx.globalAlpha = 1;
            }
        }
    }

    if (g.radarPings?.length) {
        for (const p of g.radarPings) {
            if (p.delay > 0) continue;
            const u = Math.max(0, Math.min(1, p.age / p.dur));
            const a = Math.sin(u * Math.PI) * 0.85;
            const ex = ((p.x + g.arenaW) / (g.arenaW * 2)) * mw;
            const ey = ((p.y + g.arenaH) / (g.arenaH * 2)) * mh;
            mctx.fillStyle = p.isBoss ? `rgba(229, 193, 88, ${a.toFixed(2)})` : `rgba(255, 108, 124, ${a.toFixed(2)})`;
            mctx.fillRect(ex - 2, ey - 2, 4, 4);
        }
    }

    if (g.roomState.cleared && g.chest && !g.chest.opened) {
        const cx = ((g.chest.x + g.arenaW) / (g.arenaW * 2)) * mw;
        const cy = ((g.chest.y + g.arenaH) / (g.arenaH * 2)) * mh;
        mctx.fillStyle = "#ffe596";
        mctx.fillRect(cx - 2.5, cy - 2.5, 5, 5);
    }

    const px = ((g.ship.x + g.arenaW) / (g.arenaW * 2)) * mw;
    const py = ((g.ship.y + g.arenaH) / (g.arenaH * 2)) * mh;
    mctx.fillStyle = "#f4f2ea";
    mctx.fillRect(px - 2.5, py - 2.5, 5, 5);
    mctx.strokeStyle = "#08090c";
    mctx.lineWidth = 1;
    mctx.strokeRect(px - 2.5, py - 2.5, 5, 5);
}

// ================= SHIP SCANNER OVERLAY (ABOVE CRT, CRISP NON-PIXEL FONTS + SVG) =================
export function renderScannerOverlay(g) {
    if (!g.scannerSvg || !g.scannerCards || !g.scannerLayer) return;
    const hide = g.mode === "TITLE" || g.mode === "RESULT" || g.mode === "DYING" || g.mode === "RECALLING" || g.ui.isBusy() || g.debug?.isOpen() || g.isPauseMenuOpen?.() || g.isChangelogOpen?.() || !document.getElementById("settings-modal").classList.contains("hidden");
    g.scannerLayer.classList.toggle("hidden", hide);
    if (hide) return;

    const targets = [];

    // A. Damage Scanner Callout directly from Player Ship: [Heart SVG] × N (ONLY if damaged & below max!)
    const damagedLow = Boolean(g.mode === "COMBAT" && g.run && g.run.tookDamage && g.run.hp < g.run.maxHp);
    const showHpAlert = damagedLow && (g.hpAlertTimer > 0 || g.run.hp <= HP_PER_HEART);
    if (showHpAlert) {
        const hp = Math.max(0, Math.round(g.run.hp));
        const col = hp <= HP_PER_HEART ? "#ff384c" : (hp <= HP_PER_HEART * 2 ? "#ff7b3b" : "#dcd6c2");
        const warnTxt = hp <= HP_PER_HEART ? "ESTADO CRÍTICO" : (hp <= HP_PER_HEART * 2 ? "PELIGRO" : (hp <= HP_PER_HEART * 3 ? "PRECAUCIÓN" : "DAÑO RECIBIDO"));
        targets.push({
            wx: g.ship.x, wy: g.ship.y - 6,
            color: col, icon: "heart", title: `${hp}/${g.run.maxHp}`, sub: warnTxt,
            isHpAlert: true, preferDown: false
        });
    } else if (g.mode === "COMBAT" && g.skillReadyTimer > 0 && g.getEquippedSkill()) {
        const sk = g.getEquippedSkill();
        const skCfg = SKILLS_REGISTRY[sk];
        if (skCfg) {
            targets.push({
                wx: g.ship.x + 4, wy: g.ship.y + 4,
                color: "#dcd6c2",
                icon: skCfg.icon,
                title: `${skCfg.shortName} LISTA`,
                isMiniReady: true, preferDown: true
            });
        }
    }

    // B. Cleared room: Door scanner texts ONLY when close (<= 175px) + Chest scanner when close
    if (g.mode === "COMBAT" && g.roomState.cleared) {
        for (const d of g.doors) {
            if (Math.hypot(d.x - g.ship.x, d.y - g.ship.y) <= 175) {
                targets.push({
                    wx: d.x, wy: d.y + 8,
                    color: d.color || "#e5c158", icon: d.icon || d.reward || "portal",
                    title: d.shortLabel, sub: d.label, preferDown: true
                });
            }
        }
        if (g.chest && !g.chest.opened && Math.hypot(g.chest.x - g.ship.x, g.chest.y - g.ship.y) <= 210) {
            targets.push({
                wx: g.chest.x, wy: g.chest.y - 4,
                color: "#e5c158", icon: "gold",
                title: "COFRE DE RECOMPENSA", sub: "ACÉRCATE PARA ABRIR",
                preferDown: g.chest.y < -200
            });
        }
    }

    // C. Active Combat: Scan hovered visible enemy OR sticky target (with hysteresis to avoid jitter in swarms!)
    // NEVER show scanner name/HP on Zone Bosses (they have their own dedicated HUD boss bar)!
    if (g.mode === "COMBAT" && g.enemies.length) {
        const isZoneBoss = (e) => e.kind === "chess_boss" || e.kind === "aphyl" || Boolean(g.roomState?.isBossRoom && e.bossTitle);
        const isValid = (e) => e && !e.isAlly && !e.isDummy && !e.broken && e.visibleInLight && e.hp > 0 && !isZoneBoss(e) && g.enemies.includes(e);
        let scanned = null;
        if (g.mouseView.active) {
            const mw = g.r2d.viewportToWorld(g.mouseView.x, g.mouseView.y);
            for (const e of g.enemies) {
                if (!isValid(e)) continue;
                if (Math.hypot(e.x - mw.x, e.y - mw.y) < e.radius + 36) { scanned = e; break; }
            }
        }
        if (!scanned) {
            // Prefer miniboss if visible in light
            const mini = g.enemies.find((e) => isValid(e) && e.bossTitle);
            if (mini) {
                scanned = mini;
            } else {
                const prev = isValid(g._lastScannedEnemy) ? g._lastScannedEnemy : null;
                const prevD = prev ? Math.hypot(prev.x - g.ship.x, prev.y - g.ship.y) : Infinity;
                let best = prev, bestD = prevD;
                for (const e of g.enemies) {
                    if (!isValid(e)) continue;
                    const d = Math.hypot(e.x - g.ship.x, e.y - g.ship.y);
                    // Require a challenger to be noticeably closer (75px) before switching targets
                    if (!prev || d < bestD - 75) { best = e; bestD = d; }
                }
                scanned = best;
            }
        }
        g._lastScannedEnemy = scanned;
        if (scanned) {
            const isMuseum = Boolean(scanned.museumDisplay);
            const ds = scanned.discoveryState || "defeated";
            const scanTitle = (isMuseum && ds === "unseen") ? "???" : (scanned.displayName || "ENTIDAD HOSTIL");
            const bleedPct = (scanned.bleedBuild || 0) > 0 && (scanned.bleedMax || 0) > 0
                ? Math.min(100, Math.round((scanned.bleedBuild / scanned.bleedMax) * 100))
                : 0;
            const subParts = [];
            if ((scanned.hackPct || 0) > 0) subParts.push(`HACKEO ${Math.round(scanned.hackPct)}%`);
            if (bleedPct > 0) subParts.push(`HEMORRAGIA ${bleedPct}%`);
            const hackSub = subParts.length ? subParts.join(" · ") : undefined;
            const scanSub = isMuseum
                ? (ds === "unseen"
                    ? "NO AVISTADO · BLOQUEADO"
                    : (ds === "seen" ? "VISTO · DERROTALO EN COMBATE" : "DERROTADO · CLIC PARA DUELO"))
                : hackSub;
            targets.push({
                wx: scanned.x, wy: scanned.y - (scanned.jumpOffset || 0),
                color: isMuseum
                    ? (ds === "unseen" ? "#6e768e" : (ds === "seen" ? "#a0acc2" : "#e5c158"))
                    : (scanned.bossTitle ? "#e5c158" : "#ff4455"),
                icon: scanned.bossTitle ? "crown" : "enemy",
                title: scanTitle,
                sub: scanSub,
                ...(isMuseum ? {} : { hp: Math.max(0, scanned.hp), maxHp: scanned.maxHp }),
                preferDown: false
            });
        }
    } else {
        g._lastScannedEnemy = null;
    }

    // D. Refugio, Invernadero, Pasillo, Dungeon Exploration & Prologue: Scan hovered or nearby Station/Prop
    // Never leak scanner labels for stations inside undiscovered (shrouded) Refugio wings!
    const canScanDungeonStations = (g.mode === "COMBAT" && g.roomState.cleared && g.stations.length > 0);
    if (g.mode === "REFUGIO" || g.mode === "INVERNADERO" || g.mode === "PASILLO" || canScanDungeonStations || (g.mode === "PROLOGUE" && g.stations.length > 0)) {
        const isStationShrouded = (st) => {
            if (g.arenaMode !== "refugio" || g.debug?.flags?.fullBright) return false;
            const seen = g.save?.refugioRoomsSeen;
            if (!seen) return false;
            if (st.x < -410 && !seen.monitoring) return true;
            if (st.x > 410 && st.y < -20 && !seen.greenhouse) return true;
            if (st.x > 410 && st.y >= 20 && !seen.armory) return true;
            if (st.y > 290 && !seen.lounge) return true;
            return false;
        };
        let picked = null;
        if (g.mouseView.active) {
            const mw = g.r2d.viewportToWorld(g.mouseView.x, g.mouseView.y);
            for (const st of g.stations) {
                if (isStationShrouded(st)) continue;
                if (Math.hypot(st.x - mw.x, st.y - mw.y) < 58) { picked = st; break; }
            }
        }
        if (!picked) {
            let bestD = 220;
            for (const st of g.stations) {
                if (isStationShrouded(st)) continue;
                const maxD = (st.id === "pasillo_next" || st.id === "portal") ? 175 : 220;
                const d = Math.hypot(st.x - g.ship.x, st.y - g.ship.y);
                if (d < Math.min(bestD, maxD)) { bestD = d; picked = st; }
            }
        }
        if (picked) {
            targets.push({
                wx: picked.x, wy: picked.y,
                color: picked.color || "#dad4bb", icon: picked.icon || "scan",
                title: picked.shortLabel, sub: picked.label,
                preferDown: picked.y < -150
            });
        }
    }

    let svgHtml = "";
    let cardsHtml = "";

    for (const t of targets) {
        const pt = g.r2d.worldToViewport(t.wx, t.wy);
        if (pt.x < -30 || pt.x > 1310 || pt.y < -30 || pt.y > 750) continue;

        const goLeft = t.isHpAlert ? (pt.x > 420) : (t.isMiniReady ? (pt.x > 1050) : (pt.x > 900));
        const goDown = t.preferDown || pt.y < 140;
        const diagX = (goLeft ? -1 : 1) * (t.isMiniReady ? 18 : 34);
        const diagY = (goDown ? 1 : -1) * (t.isMiniReady ? 16 : 30);
        const shelfLen = t.isMiniReady ? 104 : (t.isHpAlert ? 135 : 196);

        const kx = Math.round(pt.x + diagX);
        const ky = Math.round(pt.y + diagY);
        const ex = Math.round(kx + (goLeft ? -shelfLen : shelfLen));
        const col = t.color;

        svgHtml += `
            <circle cx="${Math.round(pt.x)}" cy="${Math.round(pt.y)}" r="${t.isMiniReady ? 2.2 : 3.5}" fill="${col}" />
            ${t.isMiniReady ? "" : `<circle cx="${Math.round(pt.x)}" cy="${Math.round(pt.y)}" r="7" fill="none" stroke="${col}" stroke-width="1.2" opacity="0.65" />`}
            <polyline points="${Math.round(pt.x)},${Math.round(pt.y)} ${kx},${ky} ${ex},${ky}" fill="none" stroke="${col}" stroke-width="${t.isMiniReady ? 1.2 : 1.8}" opacity="${t.isMiniReady ? 0.78 : 1}" />
            <rect x="${ex - 2}" y="${ky - 2}" width="${t.isMiniReady ? 3 : 4}" height="${t.isMiniReady ? 3 : 4}" fill="${col}" />
        `;

        const rawLeft = goLeft ? ex : kx;
        const cardLeft = Math.max(12, Math.min(948, rawLeft));
        const cardBottom = 720 - ky + 4;
        let bodyHtml = "";
        if (typeof t.hp === "number" && typeof t.maxHp === "number") {
            const pct = Math.max(0, Math.min(100, (t.hp / t.maxHp) * 100));
            bodyHtml = `
                <div class="scan-tag-sub">HP ${Math.ceil(t.hp)} / ${Math.ceil(t.maxHp)}</div>
                <div class="scan-hp-track"><div class="scan-hp-fill" style="width:${pct.toFixed(0)}%"></div></div>
            `;
        } else if (t.sub) {
            bodyHtml = `<div class="scan-tag-sub">${renderRichText(t.sub, { spriteSize: 12 })}</div>`;
        }

        const tagCls = t.isHpAlert ? "hp-alert" : (t.isMiniReady ? "mini-ready" : "");
        cardsHtml += `
            <div class="scan-tag ${tagCls}" style="left:${cardLeft}px; bottom:${cardBottom}px; --scan-col:${col};">
                <div class="scan-tag-head">${iconHtml(t.icon)}<span>${t.title}</span></div>
                ${bodyHtml}
            </div>
        `;
    }

    // Crisp non-CRT DOM HUD labels, live DPS readout & dialogue bubbles for SAN-TIER 67 (ALWAYS legible!)
    if ((g.arenaMode === "bestiary" || g.inRefugioMuseum) && g.bestiary?.dummy) {
        const d = g.bestiary.dummy;
        const p = g.r2d.worldToViewport(d.x, d.y - 66);
        if (p.x >= -120 && p.x <= 1400 && p.y >= -80 && p.y <= 780) {
            const isMouse = d.mood === "mouse" || (d.mouseTimer || 0) > 0;
            const escTxt = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
            const hpTag = d.immortal ? "∞ INMORTAL" : `${Math.round(d.hp || 0)} / ${Math.round(d.maxHp || 0)} HP`;
            cardsHtml += `<div style="position:absolute;left:${Math.round(p.x)}px;top:${Math.round(p.y)}px;transform:translate(-50%,-100%);font-family:var(--font-mono);font-size:11px;font-weight:800;letter-spacing:0.6px;color:#f4f2ea;text-shadow:0 2px 6px #05060a,0 0 2px #05060a;white-space:nowrap;">${isMouse ? "SAN-TIER 67 [BIGOTES]" : "SAN-TIER 67"} · <span style="color:${d.immortal ? "#9ce6f2" : "#e5c158"};">${hpTag}</span></div>`;
            let topOffset = 18;
            if ((d.comboDmg || 0) > 0) {
                cardsHtml += `<div style="position:absolute;left:${Math.round(p.x)}px;top:${Math.round(p.y - topOffset)}px;transform:translate(-50%,-100%);padding:3px 9px;background:rgba(10,14,22,0.92);border:1px solid rgba(110,231,255,0.62);font-family:var(--font-mono);font-size:11px;font-weight:800;color:#6ee7ff;white-space:nowrap;box-shadow:0 4px 12px rgba(0,0,0,0.5);">DPS ${Math.round(d.dps || 0)} · Σ${Math.round(d.comboDmg)} · ${d.hitCount || 0} HITS</div>`;
                topOffset += 28;
            }
            if (d.quipText && (d.quipTimer || 0) > 0) {
                const qAlpha = Math.min(1, d.quipTimer * 1.35);
                cardsHtml += `<div style="position:absolute;left:${Math.round(p.x)}px;top:${Math.round(p.y - topOffset)}px;transform:translate(-50%,-100%);padding:5px 11px;background:rgba(14,17,26,0.95);border:1px solid #e5c158;font-family:var(--font-ui);font-size:12.5px;font-weight:600;color:#f4f2ea;opacity:${qAlpha.toFixed(2)};white-space:nowrap;box-shadow:0 6px 18px rgba(0,0,0,0.62);">${escTxt(d.quipText)}</div>`;
            }
        }
    }

    // Crisp non-pixel damage numbers rendered ABOVE CRT
    for (const ft of g.r2d.floatingTexts) {
        const p = g.r2d.worldToViewport(ft.x, ft.y);
        const alpha = Math.min(1, (ft.life / ft.maxLife) * 1.4);
        const sz = ft.isCrit ? 16 : 12;
        cardsHtml += `<div style="position:absolute;left:${Math.round(p.x)}px;top:${Math.round(p.y)}px;transform:translate(-50%,-50%);font-family:var(--font-mono);font-size:${sz}px;font-weight:800;color:${ft.color};opacity:${alpha.toFixed(2)};text-shadow:0 2px 4px #08090c;white-space:nowrap;">${ft.text}</div>`;
    }

    g.scannerSvg.innerHTML = svgHtml;
    g.scannerCards.innerHTML = cardsHtml;
}

export function isBattleReticleMode(g) {
    if (!g) return false;
    if (g.mode === "COMBAT") return true;
    if (g.mode === "REFUGIO" && Boolean(g.inRefugioMuseum)) return true;
    if (g.mode === "PROLOGUE" && g.prologue) {
        const st = g.prologue.stage;
        return (st === "vault" && Boolean(g.prologue.capsuleDone)) || st === "descent" || st === "crush";
    }
    return false;
}

// Light Aim-Assist Lock-On: snaps ONLY when mouse is very close to a visible illuminated enemy
export function updateCombatLockOn(g) {
    const uiOpen = g.ui.isBusy() || !document.getElementById("settings-modal").classList.contains("hidden");
    const combatNow = isBattleReticleMode(g);
    if (!g.mouseView.active || uiOpen || !combatNow || g.enemies.length === 0) {
        if (!g.save?.settings?.autoAim) g.lockedEnemy = null;
        return;
    }
    const mw = g.r2d.viewportToWorld(g.mouseView.x, g.mouseView.y);

    if (g.lockedEnemy) {
        const alive = g.enemies.includes(g.lockedEnemy) && !g.lockedEnemy.isAlly && g.lockedEnemy.hp > 0 && g.lockedEnemy.visibleInLight;
        const d = alive ? Math.hypot(g.lockedEnemy.x - mw.x, g.lockedEnemy.y - mw.y) : Infinity;
        if (!alive || d > 76 + g.lockedEnemy.radius * 0.4) {
            g.lockedEnemy = null;
        }
    }

    if (!g.lockedEnemy) {
        let best = null, bestD = Infinity;
        for (const e of g.enemies) {
            if (e.isAlly || !e.visibleInLight || e.hp <= 0) continue;
            const d = Math.hypot(e.x - mw.x, e.y - mw.y);
            const acquireRange = 50 + e.radius * 0.4;
            if (d <= acquireRange && d < bestD) { bestD = d; best = e; }
        }
        if (best) {
            g.lockedEnemy = best;
            g.audio.beep(880, 0.025, "triangle", 0.02);
        }
    }
}

export function renderCustomCursor(g, dt, nowSec) {
    if (!g.cursorEl || !g.cursorSvg || !g.mouseView.active) return;
    const uiOpen = g.ui.isBusy() || g.debug?.isOpen() || g.isConfirmOpen() || g.isPauseMenuOpen?.() || g.isChangelogOpen?.() || !document.getElementById("settings-modal").classList.contains("hidden");
    const sqPh = g.squadPrologue?.phase || "";
    const squadCombat = Boolean(g.mode === "SQUAD_PROLOGUE" && g.squadPrologue && (sqPh === "sector_1" || sqPh === "sector_2" || sqPh === "sector_3" || sqPh === "trans_1_2" || sqPh === "trans_2_3"));
    const combatReticle = (isBattleReticleMode(g) || squadCombat) && !uiOpen;

    if (!combatReticle) {
        g.reticlePos.x = g.mouseView.x;
        g.reticlePos.y = g.mouseView.y;
        const s = 1 + g.cursorClickPulse * 0.16;
        g.cursorEl.style.transform = `translate3d(${g.reticlePos.x}px, ${g.reticlePos.y}px, 0)`;
        g.cursorSvg.innerHTML = `
            <g transform="scale(${s.toFixed(3)})">
                <polygon points="0,0 19,9 10,11 7,20" fill="#f4f2ea" stroke="#08090c" stroke-width="2" stroke-linejoin="miter"/>
                <polygon points="0,0 13,6 8,8" fill="#dcd6c2"/>
                <circle cx="0" cy="0" r="2.2" fill="#08090c"/>
            </g>
        `;
        return;
    }

    let targetX = g.mouseView.x;
    let targetY = g.mouseView.y;
    let targetRad = 18 + Math.sin(nowSec * 3.8) * 5;
    let locked = false;

    if (squadCombat) {
        const sqLocked = g.squadPrologue?.lockedEnemy;
        if (sqLocked && sqLocked.hp > 0 && g.squadPrologue.enemies?.includes(sqLocked)) {
            targetX = sqLocked.x;
            targetY = sqLocked.y;
            targetRad = 10.5;
            locked = true;
        }
    } else if (g.lockedEnemy && g.lockedEnemy.visibleInLight && g.lockedEnemy.hp > 0) {
        const ep = g.r2d.worldToViewport(g.lockedEnemy.x, g.lockedEnemy.y - (g.lockedEnemy.jumpOffset || 0));
        targetX = ep.x;
        targetY = ep.y;
        targetRad = 10.5;
        locked = true;
    }

    const follow = 1 - Math.exp(-(locked ? 24 : 35) * dt);
    g.reticlePos.x += (targetX - g.reticlePos.x) * follow;
    g.reticlePos.y += (targetY - g.reticlePos.y) * follow;
    g.reticleRad += (targetRad - g.reticleRad) * (1 - Math.exp(-18 * dt));

    g.cursorEl.style.transform = `translate3d(${g.reticlePos.x.toFixed(1)}px, ${g.reticlePos.y.toFixed(1)}px, 0)`;

    const rotDeg = ((nowSec * (locked ? 165 : 95)) % 360).toFixed(1);
    const r = g.reticleRad.toFixed(1);
    const col = locked ? (g.save?.settings?.autoAim ? "#6ee7ff" : "#ff4858") : "#f4f2ea";
    const subCol = locked ? "#f4f2ea" : "#dcd6c2";

    // Persistent hollow white cooldown circle beside the 3-vector triangle (matches real game & Squad Prologue Dash!)
    const hasEquippedSkill = squadCombat || Boolean(g.getEquippedSkill());
    const pct = squadCombat
        ? Math.max(0, Math.min(1, 1 - (g.squadPrologue.dashCooldown || 0) / SQUAD_TUNING.dashCd))
        : Math.max(0, Math.min(1, g.ship.skillReadyPct ?? 1));
    const readyBlink = squadCombat ? (g.squadPrologue.dashReadyBlinkTimer || 0) : (g.skillReadyBlinkTimer || 0);
    const ringR = 7.5;
    const circ = 2 * Math.PI * ringR;
    const dashOff = circ * (1 - pct);
    const cxOff = 26, cyOff = -18;
    let ringSvg = "";
    if (!hasEquippedSkill) {
        ringSvg = "";
    } else if (pct < 0.999) {
        ringSvg = `
            <g transform="translate(${cxOff}, ${cyOff})">
                <circle cx="0" cy="0" r="${ringR}" fill="none" stroke="rgba(185,180,168,0.16)" stroke-width="1.8"/>
                <circle cx="0" cy="0" r="${ringR}" fill="none" stroke="rgba(210,206,196,0.52)" stroke-width="2"
                    stroke-dasharray="${circ.toFixed(2)}" stroke-dashoffset="${dashOff.toFixed(2)}"
                    transform="rotate(-90)"/>
            </g>
        `;
    } else if (readyBlink > 0) {
        const blinkOn = Math.floor(readyBlink / 0.14) % 2 === 1;
        ringSvg = `
            <g transform="translate(${cxOff}, ${cyOff})">
                <circle cx="0" cy="0" r="${ringR}" fill="none" stroke="#ffffff" stroke-width="${blinkOn ? 2.6 : 1.6}" opacity="${blinkOn ? 1 : 0.28}"/>
                ${blinkOn ? `<circle cx="0" cy="0" r="${ringR + 2.8}" fill="none" stroke="#ffffff" stroke-width="1" opacity="0.6"/>` : ""}
            </g>
        `;
    } else {
        ringSvg = `
            <g transform="translate(${cxOff}, ${cyOff})">
                <circle cx="0" cy="0" r="${ringR}" fill="none" stroke="#ffffff" stroke-width="2.1" opacity="0.94"/>
            </g>
        `;
    }

    let vecs = "";
    for (let k = 0; k < 3; k++) {
        const deg = k * 120;
        vecs += `
            <g transform="rotate(${deg}) translate(0, -${r})">
                <polygon points="0,-5.5 5.5,3 0,0 -5.5,3" fill="${col}" stroke="#08090c" stroke-width="1.3"/>
            </g>
        `;
    }

    // Lanza Charge Meter Bar + Ammo Pips right beside the mouse cursor when Lanza is equipped!
    const eqWep = WEAPONS_REGISTRY[g.save?.equippedWeapon];
    let lanceSvg = "";
    if (eqWep?.isLance) {
        const ch = Math.max(0, Math.min(1, g.ship.lanceCharge || 0));
        const maxL = g.ship.lanceMax || (1 + (g.run?.bonusProjectiles || 0));
        const availL = g.ship.lanceAvail ?? maxL;
        const bx = 26, by = 6;
        const barH = 26, fillH = Math.round(barH * ch);
        const full = ch >= 0.99;
        const barCol = full ? "#9ce6f2" : "#e5c158";
        let pips = "";
        for (let k = 0; k < maxL; k++) {
            const on = k < availL;
            pips += `<rect x="${bx - 1}" y="${by + barH + 3 + k * 5}" width="6" height="3" fill="${on ? "#f4f2ea" : "rgba(180,176,168,0.22)"}" stroke="#08090c" stroke-width="0.6"/>`;
        }
        lanceSvg = `
            <g>
                <rect x="${bx}" y="${by}" width="4.5" height="${barH}" fill="rgba(10,12,18,0.82)" stroke="${full ? "#9ce6f2" : "rgba(220,214,194,0.45)"}" stroke-width="1"/>
                ${fillH > 0 ? `<rect x="${bx + 0.7}" y="${by + barH - fillH}" width="3.1" height="${fillH}" fill="${barCol}"/>` : ""}
                ${pips}
            </g>
        `;
    }

    g.cursorSvg.innerHTML = `
        ${ringSvg}
        ${lanceSvg}
        <g transform="rotate(${rotDeg})">
            ${vecs}
            <circle cx="0" cy="0" r="${(g.reticleRad * 0.62).toFixed(1)}" fill="none" stroke="${subCol}" stroke-width="1" stroke-dasharray="3 4" opacity="0.55"/>
        </g>
        <circle cx="0" cy="0" r="${locked ? 2.6 : 1.8}" fill="${col}" stroke="#08090c" stroke-width="0.9"/>
    `;
}
