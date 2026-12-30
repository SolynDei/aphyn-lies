// HUD Synchronization, Boss Bar, Location Whisper & Resource Pulse Feed
import { SKILLS_REGISTRY, WEAPONS_REGISTRY, isWeaponTwoButton } from "../../data/catalog.js";
import { HP_PER_HEART } from "../../data/enemies-config.js";
import { ICONS, iconHtml, iconMarkup } from "../icons.js";
import { decryptText } from "../reactbits.js";
import { computeBossBarModel } from "../boss-bar-state.js";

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

    // Equipped 1-slot skill badge (1B) OR active weapon M2 / SELLADA · 2B indicator (2B; Sobrepeso archived!)
    const wepId = g.save?.equippedWeapon || "pulse";
    const wepCfg = WEAPONS_REGISTRY[wepId] || WEAPONS_REGISTRY.pulse;
    const isTwoB = isWeaponTwoButton(wepId);
    const sk = g.getEquippedSkill();
    const skCfg = sk ? SKILLS_REGISTRY[sk] : null;
    const skChip = document.getElementById("hud-skill-chip");
    const skIco = document.getElementById("hud-skill-ico");
    const skName = document.getElementById("hud-skill-name");
    if (skChip) {
        skChip.classList.toggle("hidden", !isTwoB && !skCfg);
        skChip.classList.toggle("is-sealed-2b", isTwoB);
        if (isTwoB) {
            skChip.title = skCfg
                ? `SELLADA · 2B: ${wepCfg.name} usa M2 «${wepCfg.m2Label}». Habilidad ${skCfg.shortName} en reserva.`
                : `Arma 2B: ${wepCfg.name} usa M2 «${wepCfg.m2Label}».`;
        } else {
            skChip.title = skCfg ? `${skCfg.name} (M2)` : "";
        }
    }
    if (isTwoB) {
        if (skIco) skIco.innerHTML = ICONS[wepId === "saphyros" ? "gold" : (wepId === "scarf" ? "shield" : (wepId === "shotgun" ? "emp" : "dash"))] || ICONS.lock || "";
        if (skName) {
            const m2Lbl = wepCfg?.m2Label || "M2";
            skName.textContent = skCfg ? `${m2Lbl} · SELLADA 2B` : `${m2Lbl} · 2B`;
        }
    } else {
        if (skIco && skCfg) skIco.innerHTML = ICONS[skCfg.icon] || "";
        if (skName && skCfg) skName.textContent = skCfg.shortName;
    }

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

