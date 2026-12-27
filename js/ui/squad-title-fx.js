// Unfiltered 1280×720 NieR-Inspired Kinetic Title FX for «APHYN LIES»
// Pure monochrome APHYN LIES palette: crisp white, soft warm cream, ash gray & obsidian black!
// Stages over starry space (titleStart 161.5 s -> visorSparkStart 173.8 s):
//   0.00–0.70 s: Low-res cream/white/black mosaic materialization -> crisp wide-tracked sans
//   0.70–1.45 s: Monochrome glyph scramble & overlapping offset dark/cream ghosts
//   1.45–2.15 s: Double-scale horizontal-sliced kinetic slam over ghost wordmark
//   2.15–2.60 s: Dramatic silent blackout beat
//   2.60–3.45 s: Signature serif lockup slams in w/ cream/black split, baseline hairline & inverted LIES plate
//   3.45–9.00 s: Crisp architectural hold (ivory APHYN + inverted black-on-ivory LIES + living pixel voxels + 04:17 dot-rule)
//   9.00–12.10 s: Reverse monochrome pixel erosion fade to pitch black (hands off cleanly to Unit 02 visor & veil!)

const W = 1280;
const H = 720;
const BAND_H = 260;
const BAND_Y = 216;
const BASE_Y = 176; // Baseline inside word/inv buffers -> world y = 392

// Game palette: pure white, ivory, soft warm cream, warm ash gray, obsidian black
const COL_WHITE = "#ffffff";
const COL_IVORY = "#f4f2ea";
const COL_CREAM = "#dfd5bc";
const COL_ASH = "#8d877b";
const COL_DARK = "#060810";

const SCRAMBLE_POOL = "∆Ø¥Λ∑R47:X#/?=+";

function hash1(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
}

function easeOutCubic(t) {
    const u = Math.max(0, Math.min(1, t));
    return 1 - Math.pow(1 - u, 3);
}

function easeInOutCubic(t) {
    const u = Math.max(0, Math.min(1, t));
    return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}

export class SquadTitleFx {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas ? canvas.getContext("2d") : null;
        this.wordBuf = null;
        this.invBuf = null;
        this.tintBuf = null;
        this.mosaicBuf = null;
        this.metrics = null;
        this._initBuffers();
    }

    _makeBuf(w, h) {
        if (typeof document === "undefined") return null;
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        return c;
    }

    _initBuffers() {
        this.wordBuf = this._makeBuf(W, BAND_H);
        this.invBuf = this._makeBuf(W, BAND_H);
        this.tintBuf = this._makeBuf(W, BAND_H);
        this.mosaicBuf = this._makeBuf(200, 40);
    }

    _measureWordmark(ctx, text = "APHYN LIES") {
        const fontMain = `700 108px "Cinzel", Georgia, serif`;
        ctx.font = fontMain;
        const spaceIdx = text.indexOf(" ");
        const leftPart = spaceIdx >= 0 ? text.slice(0, spaceIdx) : text;
        const rightPart = spaceIdx >= 0 ? text.slice(spaceIdx + 1) : "";
        const tracking = 13;

        const measureTracked = (str) => {
            if (!str.length) return 0;
            let sum = 0;
            for (let i = 0; i < str.length; i++) {
                sum += ctx.measureText(str[i]).width + (i < str.length - 1 ? tracking : 0);
            }
            return sum;
        };

        const leftW = measureTracked(leftPart);
        const gapW = rightPart ? 58 : 0;
        const rightW = measureTracked(rightPart);
        const totalW = leftW + gapW + rightW;
        const startX = (W - totalW) * 0.5;
        const plateX = Math.floor(startX + leftW + gapW * 0.42);
        const plateEndX = Math.ceil(startX + totalW + 24);

        return { fontMain, tracking, leftPart, rightPart, leftW, gapW, rightW, totalW, startX, plateX, plateEndX };
    }

    _drawTrackedText(ctx, str, x, y, tracking, jitterFn = null) {
        let cx = x;
        for (let i = 0; i < str.length; i++) {
            const ch = str[i];
            const cw = ctx.measureText(ch).width;
            if (jitterFn) {
                const j = jitterFn(i, ch);
                ctx.fillText(j.ch ?? ch, cx + (j.dx || 0), y + (j.dy || 0));
            } else {
                ctx.fillText(ch, cx, y);
            }
            cx += cw + tracking;
        }
    }

    _drawEchoChannel(dest, srcCanvas, color, dx, dy, alpha = 1, { blend = "source-over", sliceFn = null } = {}) {
        if (!this.tintBuf || alpha <= 0.01) return;
        const tctx = this.tintBuf.getContext("2d");
        tctx.clearRect(0, 0, W, BAND_H);
        tctx.globalCompositeOperation = "source-over";
        tctx.drawImage(srcCanvas, 0, 0);
        tctx.globalCompositeOperation = "source-in";
        tctx.fillStyle = color;
        tctx.fillRect(0, 0, W, BAND_H);
        tctx.globalCompositeOperation = "source-over";

        dest.save();
        dest.globalCompositeOperation = blend;
        dest.globalAlpha = alpha;
        if (!sliceFn) {
            dest.drawImage(this.tintBuf, dx, BAND_Y + dy);
        } else {
            const sliceH = 12;
            for (let sy = 0; sy < BAND_H; sy += sliceH) {
                const sxOff = sliceFn(sy);
                dest.drawImage(this.tintBuf, 0, sy, W, sliceH, dx + sxOff, BAND_Y + dy + sy, W, sliceH);
            }
        }
        dest.restore();
    }

    _drawMonoSplit(dest, srcCanvas, sep, alpha, sliceFn = null) {
        // Obsidian shadow tear + warm soft cream echo + crisp pure white highlight echo!
        this._drawEchoChannel(dest, srcCanvas, COL_DARK, -sep * 0.85, 1, Math.min(0.88, alpha * 0.92), { blend: "source-over", sliceFn });
        this._drawEchoChannel(dest, srcCanvas, COL_CREAM, -sep, 0, alpha * 0.72, { blend: "screen", sliceFn });
        this._drawEchoChannel(dest, srcCanvas, COL_ASH, 0, 1, alpha * 0.38, { blend: "source-over", sliceFn });
        this._drawEchoChannel(dest, srcCanvas, COL_WHITE, sep, -1, alpha * 0.68, { blend: "screen", sliceFn });
    }

    _renderInvertedLockup(stepSeed, pulsePlateAmt, plateReveal) {
        if (!this.invBuf) return null;
        const ctx = this.invBuf.getContext("2d");
        ctx.clearRect(0, 0, W, BAND_H);
        const m = this._measureWordmark(ctx, "APHYN LIES");
        this.metrics = m;

        const plateTop = BASE_Y - 94;
        const plateH = 95;
        const plateLeft = Math.round(m.plateX - (1 - plateReveal) * 26);
        const plateWidth = Math.round((m.plateEndX - plateLeft) * plateReveal);

        // Optional momentary rectangular ash ghost pulse behind APHYN (like reference d_13!)
        if (pulsePlateAmt > 0.01) {
            ctx.save();
            ctx.globalAlpha = pulsePlateAmt * 0.42;
            ctx.fillStyle = "#8a867e";
            ctx.fillRect(Math.round(m.startX + 128), BASE_Y - 20, 260, 48);
            ctx.restore();
        }

        // 1. Crisp ivory APHYN on left side
        ctx.font = m.fontMain;
        ctx.textBaseline = "alphabetic";
        ctx.textAlign = "left";
        ctx.fillStyle = COL_IVORY;
        this._drawTrackedText(ctx, m.leftPart, m.startX, BASE_Y, m.tracking);

        // 2. Signature NieR inverted bone-ivory plate behind LIES
        if (plateWidth > 4) {
            ctx.fillStyle = COL_IVORY;
            ctx.fillRect(plateLeft, plateTop, plateWidth, plateH);

            // Stepped digital pixel voxels sitting flush on top edge & left seam!
            const cell = 10;
            const cols = Math.ceil((plateWidth + 140) / cell);
            for (let i = 0; i < cols; i++) {
                const vx = plateLeft - 110 + i * cell;
                const hRnd = hash1(i * 13.7 + stepSeed * 3.1);
                const onRightZone = vx >= plateLeft - 10;
                if (onRightZone && hRnd > 0.34) {
                    const col = hRnd > 0.72 ? COL_IVORY : (hRnd > 0.50 ? "#a5a096" : "#565558");
                    const lift = hRnd > 0.68 ? 14 : 7;
                    ctx.fillStyle = col;
                    ctx.fillRect(vx, plateTop - lift, cell + 1, lift + 2);
                } else if (!onRightZone && hRnd > 0.78) {
                    ctx.fillStyle = hRnd > 0.88 ? "#8f8b82" : "#44444a";
                    ctx.fillRect(vx, plateTop + (hash1(i + stepSeed) > 0.5 ? 6 : 16), cell, cell);
                }
            }

            // Cut crisp notched holes on the upper-left seam of the ivory plate for authentic erosion
            const notches = [
                { dx: 0, dy: 0, w: 18, h: 12 },
                { dx: 18, dy: 0, w: 12, h: 24 },
                { dx: 40, dy: 0, w: 16, h: 10 },
                { dx: -10, dy: plateH - 18, w: 22, h: 18 },
                { dx: 12, dy: plateH - 10, w: 18, h: 10 }
            ];
            for (let k = 0; k < notches.length; k++) {
                const n = notches[k];
                const jitter = Math.floor((hash1(k * 7 + stepSeed) - 0.5) * 6);
                ctx.clearRect(plateLeft + n.dx + jitter, plateTop + n.dy, n.w, n.h);
            }

            // Dark-eroded pixel flecks biting inside the top margin right of L
            for (let k = 0; k < 10; k++) {
                const bx = plateLeft + 14 + Math.floor(hash1(k * 19 + stepSeed * 0.5) * Math.max(10, plateWidth - 36));
                const by = plateTop + (k % 3 === 0 ? 0 : (k % 3 === 1 ? plateH - 12 : 18 + Math.floor(hash1(k * 3) * 32)));
                ctx.clearRect(bx, by, k % 2 === 0 ? 10 : 6, k % 3 === 0 ? 8 : 6);
            }

            // 3. Draw LIES cleanly punched to deep void black INSIDE the plate!
            ctx.save();
            ctx.beginPath();
            ctx.rect(plateLeft, plateTop - 4, plateWidth, plateH + 6);
            ctx.clip();
            ctx.fillStyle = COL_DARK;
            this._drawTrackedText(ctx, m.rightPart, m.startX + m.leftW + m.gapW, BASE_Y, m.tracking);
            ctx.restore();
        }

        // 4. Extra crisp ivory glyph overlay over LIES wherever plate hasn't reached yet (mid-reveal!)
        if (plateReveal < 0.99 && m.rightPart) {
            ctx.save();
            ctx.beginPath();
            ctx.rect(0, 0, Math.max(0, plateLeft), BAND_H);
            ctx.clip();
            ctx.fillStyle = COL_IVORY;
            this._drawTrackedText(ctx, m.rightPart, m.startX + m.leftW + m.gapW, BASE_Y, m.tracking);
            ctx.restore();
        }

        // 5. Crisp micro-inverted square flash sweeping briefly inside APHYN on beat d_13
        if (pulsePlateAmt > 0.25) {
            ctx.save();
            ctx.globalAlpha = pulsePlateAmt * 0.72;
            ctx.fillStyle = COL_IVORY;
            ctx.fillRect(Math.round(m.startX + 46), BASE_Y - 76, 108, 12);
            ctx.fillRect(Math.round(m.startX + 206), BASE_Y - 22, 68, 22);
            ctx.restore();
        }

        return m;
    }

    _drawSubtleBaseline(ctx, y, alpha, spreadU, showSubRule, subAlpha) {
        if (alpha <= 0.01) return;
        const half = Math.round(W * 0.52 * easeOutCubic(spreadU));
        if (half > 8) {
            ctx.save();
            const g = ctx.createLinearGradient(W * 0.5 - half, y, W * 0.5 + half, y);
            g.addColorStop(0, "rgba(242, 239, 228, 0)");
            g.addColorStop(0.18, `rgba(223, 213, 188, ${(alpha * 0.72).toFixed(3)})`);
            g.addColorStop(0.5, `rgba(255, 253, 246, ${(alpha * 0.96).toFixed(3)})`);
            g.addColorStop(0.82, `rgba(223, 213, 188, ${(alpha * 0.72).toFixed(3)})`);
            g.addColorStop(1, "rgba(242, 239, 228, 0)");
            ctx.fillStyle = g;
            ctx.fillRect(Math.round(W * 0.5 - half), y, half * 2, 1.5);
            ctx.restore();
        }

        if (showSubRule && subAlpha > 0.01) {
            ctx.save();
            ctx.globalAlpha = subAlpha;
            ctx.font = `600 18px "Cinzel", Georgia, serif`;
            ctx.fillStyle = COL_CREAM;
            ctx.textAlign = "center";
            ctx.textBaseline = "top";
            ctx.fillText("0  4  :  1  7", W * 0.5, y + 36);

            const ry = y + 72;
            const rw = 210 * easeOutCubic(spreadU);
            ctx.fillStyle = "rgba(244, 242, 234, 0.78)";
            ctx.fillRect(W * 0.5 - rw, ry, rw * 2, 1);
            ctx.fillStyle = "rgba(223, 213, 188, 0.28)";
            ctx.fillRect(W * 0.5 - rw - 44, ry, 36, 1);
            ctx.fillRect(W * 0.5 + rw + 8, ry, 36, 1);
            ctx.fillStyle = COL_IVORY;
            ctx.beginPath();
            ctx.arc(W * 0.5 - rw, ry + 0.5, 2.8, 0, Math.PI * 2);
            ctx.arc(W * 0.5 + rw, ry + 0.5, 2.8, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    render(snap) {
        if (!this.ctx || !this.canvas) return;
        const ctx = this.ctx;
        ctx.clearRect(0, 0, W, H);
        if (!snap || !snap.titleActive) return;

        const e = Math.max(0, Number(snap.titleElapsed) || 0);
        const fadeOutU = Math.max(0, Math.min(1, Number(snap.titleFadeOut) || 0));
        const globalAlpha = fadeOutU > 0 ? (1 - easeInOutCubic(fadeOutU)) : 1;
        if (globalAlpha <= 0.005) return;

        ctx.save();
        ctx.globalAlpha = globalAlpha;

        // STAGE 1 (0.00 -> 0.70 s): Low-res cream/white/black mosaic -> crisp wide-tracked sans APHYN LIES
        if (e < 0.70) {
            const u = e / 0.70;
            const sharp = easeOutCubic(Math.min(1, u * 1.15));
            const label = "A   P   H   Y   N     L   I   E   S";
            if (u < 0.58 && this.mosaicBuf && this.wordBuf) {
                const mctx = this.mosaicBuf.getContext("2d");
                mctx.clearRect(0, 0, this.mosaicBuf.width, this.mosaicBuf.height);
                mctx.font = `700 13px "JetBrains Mono", monospace`;
                mctx.textAlign = "center";
                mctx.textBaseline = "middle";
                mctx.fillStyle = COL_IVORY;
                mctx.fillText(label, 100, 20);

                const wctx = this.wordBuf.getContext("2d");
                wctx.clearRect(0, 0, W, BAND_H);
                wctx.imageSmoothingEnabled = false;
                wctx.drawImage(this.mosaicBuf, 0, 0, 200, 40, Math.round((W - 860) * 0.5), 50, 860, 160);
                const sep = Math.round((1 - sharp) * 9 + 2);
                const baseA = Math.min(0.95, 0.30 + u * 1.1) * globalAlpha;
                this._drawMonoSplit(ctx, this.wordBuf, sep, baseA);
                ctx.save();
                ctx.globalAlpha = baseA * 0.85;
                ctx.drawImage(this.wordBuf, 0, BAND_Y);
                ctx.restore();
            } else if (this.wordBuf) {
                const wctx = this.wordBuf.getContext("2d");
                wctx.clearRect(0, 0, W, BAND_H);
                wctx.font = `600 46px "Space Grotesk", sans-serif`;
                wctx.textAlign = "center";
                wctx.textBaseline = "middle";
                wctx.fillStyle = COL_IVORY;
                wctx.fillText(label, W * 0.5, BAND_H * 0.5 + 14);
                this._drawMonoSplit(ctx, this.wordBuf, 3.2, 0.78 * globalAlpha);
                ctx.drawImage(this.wordBuf, 0, BAND_Y);
            }
            ctx.restore();
            return;
        }

        // STAGE 2 (0.70 -> 1.45 s): Monochrome Glyph Scramble & Overlapping Ghost Collision
        if (e < 1.45 && this.wordBuf) {
            const tick = Math.floor(e * 20);
            const wctx = this.wordBuf.getContext("2d");
            wctx.clearRect(0, 0, W, BAND_H);
            const base = "A P H Y N  L I E S";
            wctx.font = `700 54px "Space Grotesk", sans-serif`;
            wctx.textAlign = "center";
            wctx.textBaseline = "middle";
            for (let g = 0; g < 3; g++) {
                let out = "";
                for (let i = 0; i < base.length; i++) {
                    if (base[i] === " ") { out += " "; continue; }
                    const r = hash1(i * 11 + g * 31 + tick * 7);
                    out += r > 0.56 ? SCRAMBLE_POOL[Math.floor(r * SCRAMBLE_POOL.length) % SCRAMBLE_POOL.length] : base[i];
                }
                const ox = Math.round((hash1(tick * 5 + g * 19) - 0.5) * 34);
                const oy = Math.round((hash1(tick * 3 + g * 41) - 0.5) * 16);
                wctx.fillStyle = g === 0 ? COL_WHITE : (g === 1 ? COL_CREAM : COL_ASH);
                wctx.globalAlpha = g === 0 ? 0.94 : 0.46;
                wctx.fillText(out, W * 0.5 + ox, BAND_H * 0.5 + 14 + oy);
            }
            wctx.globalAlpha = 1;
            const sep = 5 + Math.floor(hash1(tick * 9) * 5);
            this._drawMonoSplit(ctx, this.wordBuf, sep, 0.88 * globalAlpha);
            ctx.drawImage(this.wordBuf, 0, BAND_Y);
            ctx.restore();
            return;
        }

        // STAGE 3 (1.45 -> 2.15 s): Double-Scale Horizontal-Sliced Kinetic Slam (pure white / cream / black)
        if (e < 2.15 && this.wordBuf) {
            const tick = Math.floor(e * 24);
            const wctx = this.wordBuf.getContext("2d");
            wctx.clearRect(0, 0, W, BAND_H);
            wctx.font = `700 132px "Cinzel", Georgia, serif`;
            wctx.textAlign = "center";
            wctx.textBaseline = "middle";
            wctx.fillStyle = COL_WHITE;
            wctx.fillText("APHYN  LIES", W * 0.5 + (hash1(tick) - 0.5) * 28, BAND_H * 0.5 - 6);
            wctx.fillStyle = COL_CREAM;
            wctx.globalAlpha = 0.65;
            wctx.fillText("APHYN LIES", W * 0.5 - (hash1(tick + 4) - 0.5) * 44, BAND_H * 0.5 + 2);
            wctx.globalAlpha = 1;
            // Side smear bars in soft cream / ash
            for (let b = 0; b < 5; b++) {
                const by = 40 + Math.floor(hash1(tick * 7 + b * 17) * 160);
                const bw = 60 + Math.floor(hash1(tick * 3 + b * 23) * 190);
                ctx.fillStyle = b % 2 === 0 ? "rgba(223, 213, 188, 0.16)" : "rgba(10, 12, 18, 0.55)";
                ctx.fillRect(b % 2 === 0 ? 0 : W - bw, BAND_Y + by, bw, 4 + (b % 3) * 3);
            }
            const sliceFn = (sy) => (hash1(Math.floor(sy / 12) * 13 + tick * 7) - 0.5) * 42;
            this._drawEchoChannel(ctx, this.wordBuf, COL_DARK, -7, 2, 0.85 * globalAlpha, { blend: "source-over", sliceFn });
            this._drawEchoChannel(ctx, this.wordBuf, COL_CREAM, -9, 0, 0.72 * globalAlpha, { blend: "screen", sliceFn });
            this._drawEchoChannel(ctx, this.wordBuf, COL_WHITE, 8, -1, 0.78 * globalAlpha, { blend: "screen", sliceFn: (sy) => -sliceFn(sy) * 0.8 });
            ctx.drawImage(this.wordBuf, 0, BAND_Y);

            // Clean small wide-tracked cream ghost underneath
            ctx.font = `600 40px "Space Grotesk", sans-serif`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillStyle = "rgba(223, 213, 188, 0.86)";
            ctx.fillText("A   P   H   Y   N     L   I   E   S", W * 0.5, BAND_Y + BAND_H * 0.5 + 68);
            ctx.restore();
            return;
        }

        // STAGE 4 (2.15 -> 2.60 s): Dramatic Dark Breath
        if (e < 2.60) {
            ctx.restore();
            return;
        }

        // STAGE 5 & 6 (2.60 -> 12.10 s): Signature Inverted-Plate Serif Lockup (pure cream / white / black!)
        const lockU = Math.min(1, (e - 2.60) / 0.85);
        const plateReveal = easeOutCubic(Math.min(1, (e - 2.60) / 0.52));
        const splitSettle = lockU < 1 ? Math.pow(1 - lockU, 1.9) * 11 : 0;
        const exitSplit = fadeOutU > 0.12 ? Math.pow((fadeOutU - 0.12) / 0.88, 1.4) * 5.5 : 0;
        const splitOff = splitSettle + exitSplit;

        const pulseAmt = e >= 3.55 && e <= 3.95 ? Math.sin(((e - 3.55) / 0.40) * Math.PI) : 0;
        const stepSeed = lockU < 1 ? Math.floor(e * 18) : Math.floor((e - 3.45) * 1.4);

        this._renderInvertedLockup(stepSeed, pulseAmt, plateReveal);
        if (this.invBuf) {
            const sliceFn = fadeOutU > 0.45
                ? (sy) => (hash1(Math.floor(sy / 12) + Math.floor(e * 22)) - 0.5) * 26 * fadeOutU
                : (lockU < 0.25 ? (sy) => (hash1(Math.floor(sy / 12) + stepSeed) - 0.5) * 18 * (1 - lockU / 0.25) : null);

            if (splitOff > 0.25) {
                this._drawEchoChannel(ctx, this.invBuf, COL_DARK, -splitOff * 0.9, 1, Math.min(0.86, splitOff / 6) * globalAlpha, { blend: "source-over", sliceFn });
                this._drawEchoChannel(ctx, this.invBuf, COL_CREAM, -splitOff, 0, Math.min(0.75, splitOff / 8) * globalAlpha, { blend: "screen", sliceFn });
                this._drawEchoChannel(ctx, this.invBuf, COL_WHITE, splitOff, 0, Math.min(0.72, splitOff / 8) * globalAlpha, { blend: "screen", sliceFn });
            }
            if (sliceFn) {
                const sliceH = 12;
                for (let sy = 0; sy < BAND_H; sy += sliceH) {
                    ctx.drawImage(this.invBuf, 0, sy, W, sliceH, sliceFn(sy) * 0.4, BAND_Y + sy, W, sliceH);
                }
            } else {
                ctx.drawImage(this.invBuf, 0, BAND_Y);
            }
        }

        const lineSpread = Math.min(1, (e - 2.60) / 0.72);
        const subAlpha = e >= 3.25 ? easeOutCubic(Math.min(1, (e - 3.25) / 0.75)) * 0.85 : 0;
        this._drawSubtleBaseline(ctx, BAND_Y + BASE_Y + 1, 0.94, lineSpread, true, subAlpha);

        ctx.restore();
    }
}
