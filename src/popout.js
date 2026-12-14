// Pop-out monitors: a screen on a casing that swings in on two arms from the side of the cockpit, or folds down on two
// arms from the frame overhead. The casing is
// painted the way the kit housings are: the ship's own ramps, a darkest-tone outline, a bevel lit from the top left,
// a gasket round the glass, that ship's bolts, a dithered cast shadow, a glare streak on the glass and a power lamp.
// The game paints what is on the screen; this draws the casing, the arms and the motion. Opaque pixels only.
import { W, H, MAX_W, BAYER } from "./util.js";
import { KIT_STYLE } from "./data.js";

const CACHE_MAX = 24; // casings kept (a host that tweens a monitor's size makes a new one each size)
const own = (t, k) => typeof k === "string" && Object.prototype.hasOwnProperty.call(t, k);
const LV = [-0.55, -0.83], INSET = 4, OUT = 4, SHADOW = 3; // the glass sits INSET inside the monitor's rect; the casing reaches OUT beyond it
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const dz = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
const pick = (r, t, x, y) => { t = Math.max(0, Math.min(1, t)) * (r.length - 1); const b = Math.floor(t); return r[Math.min(r.length - 1, b + (dz(x, y) < t - b ? 1 : 0))]; };

/** @param {object} o { env: { createCanvas }, ship, width (the canvas it draws on: cockpit.width; 400 by default), glare } */
export function createPopout(o = {}) {
  const env = o.env || { createCanvas: (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; } };
  let ship = own(KIT_STYLE, o.ship) ? o.ship : "cockpit6", n = 0;
  const VW = Math.max(W, Math.min(MAX_W, Math.round(+o.width) || W)); // a wide cockpit: the arms reach its edges, a monitor may sit in a wing
  const cache = new Map(), scratch = env.createCanvas(VW, H), sx = scratch.getContext("2d");
  const pal = () => { const K = KIT_STYLE[ship], Hh = K.H.map(hex), M = [Hh[0], Hh[2], Hh[3], Hh[4], Hh[5], Hh[6], hex(K.FR[3])]; return { K, H: Hh, B: K.body === "M" ? M : K[K.body].map(hex), S: K.S.map(hex) }; }; // the body ramp the kit housings use
  /** The casing for a monitor whose rect is iw x ih (it reaches OUT beyond it), with room for its shadow: painted once per ship and size. */
  function casing(iw, ih) {
    iw = Math.max(1, Math.min(MAX_W, Math.round(iw))); ih = Math.max(1, Math.min(H, Math.round(ih))); // whole pixels: the rows below are indexed by the width
    const w = iw + OUT * 2, h = ih + OUT * 2, key = ship + ":" + w + "x" + h; if (cache.has(key)) { const hit = cache.get(key); cache.delete(key); cache.set(key, hit); return hit; }
    if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value); // the one used longest ago
    const P = pal(), cw = w + SHADOW, ch = h + SHADOW, c = env.createCanvas(cw, ch), x = c.getContext("2d"), im = x.getImageData(0, 0, cw, ch), d = im.data;
    const set = (px, py, col) => { if (px < 0 || py < 0 || px >= cw || py >= ch) return; const k = (py * cw + px) * 4; d[k] = col[0]; d[k + 1] = col[1]; d[k + 2] = col[2]; d[k + 3] = 255; };
    const r = 4, sd = (px, py) => { const qx = Math.abs(px + 0.5 - w / 2) - w / 2 + r, qy = Math.abs(py + 0.5 - h / 2) - h / 2 + r; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r; };
    const G = OUT + INSET, scr = (px, py) => px >= G && px < w - G && py >= G && py < h - G;
    for (let py = 0; py < ch; py++) for (let px = 0; px < cw; px++) { // the cast shadow, down and right, dithered
      if (sd(px, py) <= 0) continue; if (sd(px - SHADOW + 1, py - SHADOW + 1) <= 0 && dz(px, py) < 0.6) set(px, py, P.H[0]); }
    for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
      const s = sd(px, py); if (s > 0) continue;
      const nx = sd(px + 1, py) - sd(px - 1, py), ny = sd(px, py + 1) - sd(px, py - 1), l = Math.hypot(nx, ny) || 1, lit = -((nx / l) * LV[0] + (ny / l) * LV[1]);
      if (s > -1.2) set(px, py, P.H[0]); // the outline
      else if (s > -3.2) set(px, py, P.B[lit > 0.35 ? 6 : lit > -0.35 ? 4 : 2]); // the bevel, lit toward the light
      else if (scr(px, py)) set(px, py, [4, 6, 10]); // the glass (the game paints over it)
      else if (scr(px - 1, py - 1) || scr(px + 1, py + 1) || scr(px - 1, py + 1) || scr(px + 1, py - 1)) set(px, py, px < G + 1 || py < G + 1 ? P.H[0] : P.B[5]); // the gasket: shadowed on top and left, a lit lip below
      else set(px, py, pick(P.B.slice(2, 6), 0.62 - py / (h * 3) - px / (w * 7), px, py)); // the face
    }
    const bolt = (bx, by) => { if (P.K.bolt === "rivet") { set(bx, by, P.B[6]); set(bx + 1, by + 1, P.H[0]); set(bx + 1, by, P.B[3]); set(bx, by + 1, P.B[3]); return; }
      set(bx - 1, by - 1, P.S[5]); set(bx, by - 1, P.S[4]); set(bx + 1, by - 1, P.S[3]); set(bx - 1, by, P.S[4]); set(bx, by, P.S[2]); set(bx + 1, by, P.S[2]); set(bx - 1, by + 1, P.S[3]); set(bx, by + 1, P.S[2]); set(bx + 1, by + 1, P.S[1]); set(bx + 2, by + 2, P.H[0]); };
    for (const [bx, by] of [[3, 3], [w - 5, 3], [3, h - 5], [w - 5, h - 5]]) bolt(bx, by);
    x.putImageData(im, 0, 0); const out = { c, w, h }; cache.set(key, out); return out;
  }
  const A = {
    get ship() { return ship; },
    setShip(k) { if (own(KIT_STYLE, k)) ship = k; },
    /** The glass of a monitor placed at { x, y, w, h }: where the game paints its picture. */
    screen(r) { return { x: r.x + INSET, y: r.y + INSET, w: r.w - INSET * 2, h: r.h - INSET * 2 }; },
    /**
     * Draw a monitor. m: { x, y, w, h, from: "left" | "right" | "top", open: 0..1, content, frame } where content is a
     * canvas the size of the view (400x300, or width x 300) holding the picture at the screen's own place (screen(m));
     * open 0 = stowed, 1 = facing us. x, y in the canvas's pixels. frame: the host's frame count, which paces the power lamp
     * (without it the lamp counts draw() calls, so two monitors blink twice as fast).
     */
    draw(ctx, m) {
      n++; const u = Math.max(0, Math.min(1, m.open)); if (!(u > 0) || !(m.w >= 1) || !(m.h >= 1)) return; // shut, or no size: nothing to draw
      const e = 1 - (1 - u) ** 3, P = pal(), cs = casing(m.w, m.h), s = A.screen(m), was = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
      // the monitor flat, as it will look facing us, then shown turning in
      const X0 = m.x - OUT, Y0 = m.y - OUT, MW = cs.w + SHADOW, MH = cs.h + SHADOW; // the casing's own whole size
      sx.clearRect(0, 0, VW, H); sx.drawImage(cs.c, X0, Y0);
      if (m.content) sx.drawImage(m.content, s.x, s.y, s.w, s.h, s.x, s.y, s.w, s.h);
      if (o.glare !== false) sx.fillStyle = "#cfe0f0"; if (o.glare !== false) for (let k = 0; k < s.h * 0.6; k++) for (let j = 0; j < 4; j++) { const gx = s.x + s.w - 18 - k + j, gy = s.y + k; if (gx > s.x && dz(gx, gy) < (j === 1 || j === 2 ? 0.2 : 0.08)) sx.fillRect(gx, gy, 1, 1); } // a faint glare band across the glass
      const t = Number.isFinite(m.frame) ? m.frame : n; sx.fillStyle = (t >> 4) & 1 ? "#7dffa0" : "#1f5a34"; sx.fillRect(m.x + m.w - 10, m.y + m.h + 1, 3, 1); // its power lamp, on the lower rim
      const arm = (x, y, w, h, upright) => { ctx.fillStyle = css(P.H[0]); ctx.fillRect(x, y, w, h);
        for (let j = 1; j < (upright ? w : h) - 1; j++) { ctx.fillStyle = css(P.S[j === 1 ? 6 : j === 2 ? 4 : 2]); if (upright) ctx.fillRect(x + j, y, 1, h - 1); else ctx.fillRect(x, y + j, w - 1, 1); } };
      if (m.from === "top") { const dh = Math.max(1, Math.round((MH - SHADOW) * e)); arm(m.x + 24, 0, 6, Y0 + 4, true); arm(m.x + m.w - 30, 0, 6, Y0 + 4, true);
        ctx.drawImage(scratch, X0, Y0, MW, MH, X0, Y0, MW, Math.max(1, Math.round(MH * e))); dark(ctx, X0, Y0, MW - SHADOW, dh, e); }
      else { const left = m.from !== "right", dw = Math.max(1, Math.round((MW - SHADOW) * e)), dx = left ? X0 : X0 + MW - SHADOW - dw;
        if (left) { arm(0, m.y + 16, X0 + 4, 7, false); arm(0, m.y + m.h - 24, X0 + 4, 7, false); } else { const ax = X0 + MW - SHADOW - 4; arm(ax, m.y + 16, VW - ax, 7, false); arm(ax, m.y + m.h - 24, VW - ax, 7, false); }
        ctx.drawImage(scratch, X0, Y0, MW, MH, dx, Y0, Math.max(1, Math.round(MW * e)), MH); dark(ctx, dx, Y0, dw, MH - SHADOW, e); }
      ctx.imageSmoothingEnabled = was;
    },
  };
  return A;
}
const css = (c) => "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")";
/** Edge-on it is in shadow, and lights as it turns to face us: dithered dark over it, thinning out. */
function dark(ctx, x, y, w, h, e) { if (e >= 1) return; const a = (1 - e) * 0.8; ctx.fillStyle = "#03030a"; for (let py = y; py < y + h; py++) for (let px = x; px < x + w; px++) if (dz(px, py) < a) ctx.fillRect(px, py, 1, 1); }
