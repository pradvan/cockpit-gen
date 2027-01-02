// The kit: modules in slots round the cockpit (overhead, struts, console, corners), painted with the frame art's
// own recipe (cockpits.cjs) so they belong to it: the ship's ramps, light from the top left (lit = n . LV), ordered
// dither through a ramp, a darkest-tone outline, a dithered cast shadow, hex bolts or rivets, gasket and bevel round
// every glass. Housings are painted once per ship into two pictures (lights on, lights off); per frame only the moving
// parts are drawn, from sprites painted the same way: needles, lamps, toggles, guards, knobs, the lever, the stick,
// and the screens. Opaque palette pixels only: no alpha blends anywhere in here.
import { W, H, BAYER, mulberry, clamp01, hyp } from "./util.js";
import { KIT, KIT_STYLE, CAUTIONS, LAMP, PHOS, MODULES } from "./data.js";

const LV = [-0.55, -0.83]; // towards the light: the top left
const rgb = (h) => parseInt(h.slice(1), 16);
const css = (c) => "#" + c.toString(16).padStart(6, "0");
const step3 = (v) => (v > 0.35 ? 2 : v > -0.35 ? 1 : 0);
const dz = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
/** Ordered-dither pick from a ramp (the frame's own helper). */
function pick(r, t, x, y) { t = clamp01(t) * (r.length - 1); const b = Math.floor(t); return r[Math.min(r.length - 1, b + (dz(x, y) < t - b ? 1 : 0))]; }
const mixc = (a, b, t) => (Math.round((a >> 16) + ((b >> 16) - (a >> 16)) * t) << 16) | (Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t) << 8) | Math.round((a & 255) + ((b & 255) - (a & 255)) * t);
const darker = (c) => mixc(c, 0x030309, 0.45);
/** The lights-off look, worked out exactly as the frame's _off art and the cabin shade over it: darker, cooler, lit rims catch starlight. */
function offColour(c, rim) {
  let r = (c >> 16) * 0.42 + 3, g = ((c >> 8) & 255) * 0.46 + 5, b = (c & 255) * 0.56 + 12;
  if (rim) { const [sr, sg, sb, t] = rim === 2 ? [150, 172, 212, 0.55] : [86, 100, 132, 0.35]; r += (sr - r) * t; g += (sg - g) * t; b += (sb - b) * t; }
  const a = 110 / 255; r = r * (1 - a) + 3 * a; g = g * (1 - a) + 3 * a; b = b * (1 - a) + 9 * a;
  return (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b);
}

// ---------- a 3x5 pixel font for the engraved and printed labels ----------
const GLYPHS = "A010101111101101B110101110101110C011100100100011D110101101101110E111100110100111F111100110100100G011100101101011H101101111101101I111010010010111J001001001101010K101101110101101L100100100100111M101111111101101N110101101101101O010101101101010P110101110100100Q010101101110011R110101110101101S011100010001110T111010010010010U101101101101111V101101101101010W101101111111101X101101010101101Y101101010010010Z1110010101001110111101101101111101011001001011121100010101001113110001010001110410110111100100151111001100011106011100110101010711100101001001081110101111010119010101011001110-000000111000000.000000000000010:000010000010000/001001010100100%101001010100101+000010111010000>100010001010100";
const FONT = {}; for (let i = 0; i < GLYPHS.length; i += 16) FONT[GLYPHS[i]] = GLYPHS.slice(i + 1, i + 16);
// Writing on a turned panel (build's slope): the panel steps down a pixel every few columns, which would cut the letters.
// So each letter is set against the steps inside it: it moves down whole, with the column it starts on.
let skew = null; // column -> how far down the panel has stepped there, while a turned part is painted or drawn
export const textWidth = (s) => (s.length ? s.length * 4 - 1 : 0);
/** Plot text with a callback per pixel (scale 1 or 2). */
export function glyphs(s, x, y, put, sc = 1) {
  for (let k = 0; k < s.length; k++) { const g = FONT[s[k].toUpperCase()]; if (!g) continue;
    const x0 = x + k * 4 * sc, down = skew ? skew(x0) : 0;
    for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if (g[j * 3 + i] === "1") for (let b = 0; b < sc; b++) for (let a = 0; a < sc; a++) { const X = x0 + i * sc + a; put(X, y + j * sc + b + (skew ? down - skew(X) : 0)); } }
}

// ---------- signed distance shapes (negative inside), pixel centres at +0.5 ----------
const sdBox = (x0, y0, w, h, r) => { const cx = x0 + w / 2, cy = y0 + h / 2, hx = w / 2, hy = h / 2;
  return (x, y) => { const qx = Math.abs(x - cx) - hx + r, qy = Math.abs(y - cy) - hy + r; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r; }; };
const sdCircle = (cx, cy, r) => (x, y) => Math.hypot(x - cx, y - cy) - r;
function grad(sd, x, y) { const gx = sd(x + 0.5, y) - sd(x - 0.5, y), gy = sd(x, y + 0.5) - sd(x, y - 0.5), l = Math.hypot(gx, gy) || 1; return [gx / l, gy / l]; } // outward

// ---------- the painter: a pixel buffer of colours, with the off-rim and solid marks the engine needs ----------
function painter(w, h, glassAt) {
  const n = w * h, col = new Int32Array(n).fill(-1), rim = new Uint8Array(n), sol = new Uint8Array(n);
  const ok = (x, y) => x >= 0 && y >= 0 && x < w && y < h;
  return {
    w, h, col, rim, sol,
    set(x, y, c, s = 1, rm = 0) { x = Math.floor(x); y = Math.floor(y); if (!ok(x, y)) return; const i = y * w + x; col[i] = c; sol[i] = s; rim[i] = rm; },
    get(x, y) { x = Math.floor(x); y = Math.floor(y); return ok(x, y) ? col[y * w + x] : -1; },
    /** A cast shadow pixel: every other pixel, darkening what is painted or laying the hull's dark tone on the frame (never on glass). */
    shadow(x, y, c) { x = Math.floor(x); y = Math.floor(y); if (!ok(x, y) || ((x + y) & 1)) return; const i = y * w + x;
      if (col[i] >= 0) { if (!(sol[i] & 8)) { col[i] = darker(col[i]); sol[i] |= 8; } } else if (!glassAt || !glassAt(x, y)) { col[i] = c; sol[i] = 8; } },
  };
}
/** The painter into a pair of canvases (lit, unlit). */
function toCanvases(env, P, only) {
  const out = [];
  for (const off of only === "on" ? [false] : [false, true]) {
    const c = env.createCanvas(P.w, P.h), x = c.getContext("2d"), im = env.createImageData(P.w, P.h), d = im.data;
    for (let i = 0; i < P.col.length; i++) { const v = P.col[i]; if (v < 0) continue; const q = off ? offColour(v, P.rim[i]) : v; d[i * 4] = q >> 16; d[i * 4 + 1] = (q >> 8) & 255; d[i * 4 + 2] = q & 255; d[i * 4 + 3] = 255; }
    x.putImageData(im, 0, 0); out.push(c);
  }
  return { on: out[0], off: out[1] || out[0] };
}

/** Each ship's ramps as numbers, and the ones its housings, bezels and knobs use. */
function styleOf(k) {
  const s = KIT_STYLE[k] || KIT_STYLE.cockpit1, r = (a) => a.map(rgb);
  const H_ = r(s.H), FR = r(s.FR), S = r(s.S), M = [H_[0], H_[2], H_[3], H_[4], H_[5], H_[6], FR[3]];
  const ramp = { H: H_, FR, S, M };
  return { ...s, H: H_, FR, S, body: ramp[s.body], bez: ramp[s.bez], knobR: ramp[s.knob], PH: PHOS[s.ph].map(rgb), PHc: PHOS[s.ph], paintC: rgb(s.paint) };
}

export function createKit(env, labels = {}, opts = {}) {
  let st = styleOf("cockpit1");
  const L = (k, d) => (labels[k] ? String(labels[k]).toUpperCase().slice(0, 6) : d); // a game may rename the printed labels
  let arms = null; // what the weapons panel's first three places are called, where a game said so
  const armNames = () => ["GUN", "BEAM", "MSL", "ALL"].map((d, i) => (arms && arms[i]) || d);
  /** Name the three places of the weapons panel ([a, b, c], null for its own word). True when that changed anything: then the kit is to be painted again. */
  function setArms(list) { const was = armNames().join(); arms = list && list.some(Boolean) ? list.slice(0, 3) : null; return armNames().join() !== was; }
  const sprite = (w, h, fn, only) => { const P = painter(w, h, null); fn(P); return toCanvases(env, P, only); };

  // ---------- recipe pieces ----------
  /** A raised housing: outline, a two-pixel chamfer lit by its normal, a dark seam, a dithered face lighter at the top, a cast shadow. */
  function slab(P, x0, y0, w, h, R, o = {}) {
    const r = Math.max(0, (o.r ?? 3) + (o.r === 0 ? 0 : st.soft || 0)), bev = o.bev ?? 2, sd = o.sd || sdBox(x0, y0, w, h, r), sh = o.shadow ?? 3, fa = o.fa ?? 2, fb = o.fb ?? 4, t0 = o.t0 ?? 0.8, t1 = o.t1 ?? 0.25;
    const face = R.slice(fa, fb + 1);
    for (let y = y0 - 1; y < y0 + h + sh + 1; y++) for (let x = x0 - 1; x < x0 + w + sh + 1; x++) {
      const cx = x + 0.5, cy = y + 0.5, s = sd(cx, cy);
      if (s > 0) { if (sh) for (let k = 1; k <= sh; k++) if (sd(cx - k * 0.66, cy - k) <= 0) { P.shadow(x, y, st.H[1]); break; } continue; }
      const d = -s;
      if (d < 1) P.set(x, y, R[0]);
      else if (d < 1 + bev) { const g = grad(sd, cx, cy), k = step3(g[0] * LV[0] + g[1] * LV[1]); P.set(x, y, R[[2, 4, 6][k]], 1, k); }
      else if (d < 2 + bev && o.seam !== false) P.set(x, y, R[1]);
      else { const u = (y - y0) / h; // a flat plate: one tone, a dithered lit band along the top and a darker one at the foot
        P.set(x, y, o.fill ? o.fill(x, y) : pick(face, u < 0.16 ? 0.5 + (0.16 - u) * 2.6 * (t0 - 0.5) / 0.4 : u > 0.78 ? 0.5 - (u - 0.78) * 2.2 * (0.5 - t1) / 0.5 : 0.5, x, y)); }
    }
    if (o.wear !== false) { const r2 = mulberry(x0 * 131 + y0 * 7 + 1); for (let k = 0; k < (w * h) / 160; k++) { const x = x0 + 4 + ((r2() * (w - 8)) | 0), y = y0 + 4 + ((r2() * (h - 8)) | 0); if (sd(x + 0.5, y + 0.5) < -4 && P.get(x, y) >= 0) { P.set(x, y, R[r2() < 0.4 ? 4 : 1]); if (r2() < 0.4) P.set(x + 1, y, R[1]); } } } // scuffs, as on the frame
  }
  /** A recess round a glass (sd <= 0 inside): dark gasket, a bevel lit along its lower edge, then the glass itself. */
  function well(P, sd, x0, y0, w, h, R, glass, o = {}) {
    const ring = o.ring ?? 3;
    for (let y = y0 - ring; y < y0 + h + ring; y++) for (let x = x0 - ring; x < x0 + w + ring; x++) {
      const cx = x + 0.5, cy = y + 0.5, s = sd(cx, cy);
      if (s <= 0) { P.set(x, y, glass(x, y, -s), 2); continue; }
      if (s < 1) P.set(x, y, R[0]);
      else if (s < ring) { const g = grad(sd, cx, cy), k = step3(-(g[0] * LV[0] + g[1] * LV[1])); P.set(x, y, [R[1], R[3], R[5]][k], 1, k); }
    }
  }
  /** A domed bezel ring (r0..r1): the inner slope faces the middle, the outer slope faces out; outline and cast shadow. */
  function ring(P, cx, cy, r0, r1, R, o = {}) {
    const sh = o.shadow ?? 2;
    for (let y = Math.floor(cy - r1 - 1); y <= cy + r1 + sh + 1; y++) for (let x = Math.floor(cx - r1 - 1); x <= cx + r1 + sh + 1; x++) {
      const px = x + 0.5 - cx, py = y + 0.5 - cy, d = Math.hypot(px, py);
      if (d > r1) { if (sh) for (let k = 1; k <= sh; k++) if (Math.hypot(px - k * 0.66, py - k) <= r1) { P.shadow(x, y, st.H[1]); break; } continue; }
      if (d < r0) continue;
      if (d > r1 - 1) { P.set(x, y, R[0]); continue; }
      if (d < r0 + 0.7) { P.set(x, y, R[1]); continue; }
      const u = (d - r0) / (r1 - r0), nx = (px / d) * -Math.cos(Math.PI * u), ny = (py / d) * -Math.cos(Math.PI * u), lit = nx * LV[0] + ny * LV[1];
      P.set(x, y, pick(R.slice(1), 0.5 + 0.62 * lit, x, y), 1, step3(lit * 1.4));
    }
  }
  /** A domed cap (knob hubs, nuts): lit at the top left, darkest tone round its edge. */
  function dome(P, cx, cy, r, R, o = {}) {
    for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
      const px = x + 0.5 - cx, py = y + 0.5 - cy, d = Math.hypot(px, py); if (d > r) continue;
      if (d > r - 0.9 && o.outline !== false) { P.set(x, y, R[0]); continue; }
      const lit = (px * LV[0] + py * LV[1]) / r; P.set(x, y, pick(R.slice(1), 0.45 + 0.7 * lit, x, y), 1, step3(lit * 1.5));
    }
  }
  function hexBolt(P, x, y) { const S = st.bolt === "hex" ? (st.bez === st.S ? st.S : st.S) : st.S;
    P.set(x - 1, y - 1, S[5]); P.set(x, y - 1, S[4]); P.set(x + 1, y - 1, S[3]); P.set(x - 1, y, S[4]); P.set(x, y, S[2]); P.set(x + 1, y, S[2]);
    P.set(x - 1, y + 1, S[3]); P.set(x, y + 1, S[2]); P.set(x + 1, y + 1, S[1]); P.shadow(x + 2, y + 1, st.H[0]); P.shadow(x + 1, y + 2, st.H[0]); P.shadow(x + 2, y + 2, st.H[0]); }
  function rivet(P, x, y) { const F = st.FR;
    P.set(x + 1, y, F[0]); P.set(x + 1, y + 1, F[0]); P.set(x, y + 1, F[0]); P.set(x, y, F[2]); P.set(x - 1, y, F[4]); P.set(x, y - 1, F[4]); P.set(x - 1, y - 1, F[6]); }
  const bolt = (P, x, y) => (st.bolt === "rivet" ? rivet(P, x, y) : hexBolt(P, x, y));
  /** Painted label: paint colour with a one-pixel shadow below right. */
  function label(P, s, x, y, c = st.paintC, sh = st.body[0]) {
    glyphs(s, x + 1, y + 1, (a, b) => { if (P.get(a, b) !== c) P.set(a, b, sh); });
    glyphs(s, x, y, (a, b) => P.set(a, b, c));
  }
  const labelC = (P, s, cx, y, c, sh) => label(P, s, Math.round(cx - textWidth(s) / 2), y, c, sh);
  /** A lamp: a chrome bezel round a dark lens (corners cut). x, y = the lens's top left. */
  function lampSocket(P, x, y, key, n = 4) {
    const S = st.bez;
    for (let j = -1; j <= n; j++) for (let i = -1; i <= n; i++) {
      const edge = i < 0 || j < 0 || i >= n || j >= n, corner = (i === -1 || i === n) && (j === -1 || j === n);
      if (corner) continue;
      if (edge) P.set(x + i, y + j, j < 0 || i < 0 ? S[5] : S[1], 1, j < 0 || i < 0 ? 2 : 0);
      else if ((i === 0 || i === n - 1) && (j === 0 || j === n - 1)) P.set(x + i, y + j, S[0]);
      else P.set(x + i, y + j, i === 1 && j === 1 ? mixc(rgb(LAMP[key][0]), 0xffffff, 0.18) : rgb(LAMP[key][0]), 2);
    }
    P.shadow(x + n + 1, y + n, st.H[0]); P.shadow(x + n, y + n + 1, st.H[0]);
  }
  /** The lit lamp sprite for that lens. */
  const lampLit = {};
  function litLamp(key, n = 4) { const id = key + n; return (lampLit[id] ||= sprite(n, n, (P) => {
    const L = LAMP[key].map(rgb);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { if ((i === 0 || i === n - 1) && (j === 0 || j === n - 1)) continue; P.set(i, j, (i === 1 && j === 1) || (n > 4 && i <= 2 && j <= 2 && i + j < 4) ? L[2] : i === n - 1 || j === n - 1 ? mixc(L[1], L[0], 0.35) : L[1]); }
  }, "on").on); }
  /** A dark glass: faintly lighter at the top left, the screen's own darkest phosphor. */
  const deadGlass = (x0, y0, w, h) => (x, y) => { const t = 1 - ((x - x0) / w + (y - y0) / h) / 2; return pick([0x040506, rgbMix(st.PH[0], 0x040506, 0.4), st.PH[0], st.PH[1]], t * 0.55, x, y); };
  const rgbMix = mixc;
  /** Glare streaks across a glass: sparse light pixels in two diagonal bands at its top left (opaque, like the canopy's). */
  function glare(P, x0, y0, w, h, inside, c = 0x6a7484) {
    const L = Math.min(w, h), k0 = Math.round(L * 0.3);
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      if (!inside(x, y)) continue; const k = (x - x0) + (y - y0), u = (x - x0) - (y - y0);
      if ((k === k0 || k === k0 + 1 || k === k0 + 4) && Math.abs(u) < k0 * 0.55 && !((x + y) & 1)) P.set(x, y, k === k0 + 4 ? mixc(c, 0x000000, 0.4) : c, 2);
    }
  }
  const glareSprite = (w, h, inside) => sprite(w, h, (P) => glare(P, 0, 0, w, h, inside), "on").on;

  // ---------- sprites for the moving parts ----------
  /** A bat toggle: frames 0 (down) .. 4 (up), drawn round its nut at (c, c+?). Returns { img, w, h, ox, oy, n }. */
  function toggleSprites(big) {
    if (st.toggle === "rocker") { // a rocker: the half that is out catches the light, a lamp dot shows on the half pressed in when it is on
      const w = 7, h = big ? 14 : 10, ox = 3, oy = h >> 1, n = 5, S = st.S, half = (h - 2) >> 1, lit = rgb(LAMP[st.lamp][1]);
      const strip = sprite(w * n, h, (P) => { for (let f = 0; f < n; f++) { const t = f / (n - 1), x0 = f * w + 1;
        for (let j = 0; j < h - 2; j++) for (let i = 0; i < 5; i++) { const top = j < half, edge = i === 0 || i === 4 || j === 0 || j === h - 3, out = t === 0.5 ? null : top !== t > 0.5;
          P.set(x0 + i, 1 + j, edge ? S[0] : out === null ? S[4] : out ? (j === 1 || j === half ? S[6] : S[5]) : S[2]); }
        if (t > 0.5) { P.set(x0 + 2, 1 + (half >> 1), lit); P.set(x0 + 2, 2 + (half >> 1), lit); }
        for (let j = 2; j < h; j++) P.set(x0 + 5, j, 0x050406); } });
      return { ...strip, w, h, ox, oy, n };
    }
    if (st.toggle === "push") { // a push button: out and grey, or in and lit
      const w = 7, h = big ? 10 : 8, ox = 3, oy = h >> 1, n = 5, S = st.S, L2 = LAMP[st.lamp].map(rgb);
      const strip = sprite(w * n, h, (P) => { for (let f = 0; f < n; f++) { const t = f / (n - 1), x0 = f * w + 1, dy = t > 0.5 ? 1 : 0, ch = h - 4;
        for (let j = 0; j < ch; j++) for (let i = 0; i < 5; i++) { const edge = i === 0 || i === 4 || j === 0 || j === ch - 1;
          P.set(x0 + i, 1 + dy + j, edge ? S[0] : t > 0.5 ? (j === 1 && i === 1 ? L2[2] : L2[1]) : j === 1 ? S[6] : i === 3 ? S[3] : S[5]); }
        if (!dy) for (let i = 0; i < 5; i++) { P.set(x0 + i, 1 + ch, S[1]); P.set(x0 + i + 1, 2 + ch, 0x050406); } } });
      return { ...strip, w, h, ox, oy, n };
    }
    const up = big ? 9 : 5, dn = big ? 6 : 3, bw = big ? 3 : 2, w = 7, h = up + dn + 5, ox = 3, oy = up + 2, n = 5, S = st.S;
    const strip = sprite(w * n, h, (P) => { for (let f = 0; f < n; f++) {
      const a = (f / (n - 1)) * 2 - 1, len = a > 0 ? a * up : a * dn, x0 = f * w + ox - (bw >> 1), tip = Math.round(oy - len);
      const y0 = Math.min(oy, tip), y1 = Math.max(oy, tip);
      for (let y = y0; y <= y1; y++) for (let i = 0; i < bw; i++) P.set(x0 + i, y, i === 0 ? S[6] : i === bw - 1 ? S[2] : S[4]);
      for (let y = y0; y <= y1; y++) P.set(x0 + bw, y + 1, S[0]); // its shadow
      const bx = f * w + ox, by = tip; // the ball tip
      for (let j = -1; j <= 1; j++) for (let i = -1 - (big ? 1 : 0) + (bw === 2 ? 0 : 0); i <= 1; i++) P.set(bx + i, by + j, j < 0 || i < 0 ? S[6] : j > 0 && i > 0 ? S[2] : S[4]);
      P.set(bx - 1, by - 1, S[5]); P.set(bx + 2, by + 1, S[0]); P.set(bx + 1, by + 2, S[0]);
    } });
    return { ...strip, w, h, ox, oy, n };
  }
  /** A hinged guard over a toggle: frames 0 (shut) .. 5 (lifted past upright); w x h cover, hinge along its top edge. */
  function guardSprites(gw, gh, colours, striped) {
    const n = 6, up = Math.ceil(gh * 0.45) + 2, w = gw + 2, h = gh + up + 3, hy = up; // hinge row inside the sprite
    const [dk, md, lt] = colours.map(rgb), S = st.S;
    const strip = sprite(w * n, h, (P) => { for (let f = 0; f < n; f++) {
      const th = (f / (n - 1)) * 1.95, hp = Math.round(gh * Math.cos(th)), x0 = f * w + 1;
      if (hp > 0) { // the cover, shutting over the toggle: lid face, its lit top lip and the side walls
        for (let j = 0; j < hp; j++) for (let i = 0; i < gw; i++) {
          const side = i === 0 || i === gw - 1, bot = j === hp - 1;
          let c = striped ? ((((i + j + f) >> 2) & 1) ? dk : (j < 2 ? lt : md)) : (j === 0 ? lt : bot ? dk : md);
          if (side) c = i === 0 ? (striped ? mixc(md, 0xffffff, 0.15) : lt) : dk;
          if (bot) c = mixc(c, 0x000000, 0.45);
          if (th > 0.7 && !side && !bot && !striped) c = mixc(c, lt, 0.4); // tilting up into the light
          P.set(x0 + i, hy + 2 + j, c);
        }
        for (let i = 1; i <= gw; i++) P.set(x0 + i, hy + 2 + hp, st.H[0]); // the shadow under its lip
      } else if (hp < 0) { // past upright: the dark inside of the lid shows above the hinge
        for (let j = hp; j < 0; j++) for (let i = 0; i < gw; i++) { // its inside, in shade (stripes too), the far lip catching the light
          let c = striped ? ((((i - j) >> 2) & 1) ? mixc(dk, 0, 0.3) : mixc(md, 0, 0.5)) : mixc(md, 0, 0.5);
          if (j === hp) c = lt; else if (i === 0) c = mixc(md, 0, 0.25); else if (i === gw - 1 || j === hp + 1) c = mixc(dk, 0, 0.5);
          P.set(x0 + i, hy + 1 + j, c); }
      }
      for (let i = -1; i <= gw; i++) { P.set(x0 + i, hy, S[i < gw / 2 ? 6 : 4]); P.set(x0 + i, hy + 1, S[2]); } // the hinge barrel
    } });
    return { ...strip, w, h, ox: 1, oy: hy, n };
  }
  /** A chicken-head selector knob at 32 angles: a domed hub and a pointed bar with a white line down it. */
  function knobSprites(r) {
    const n = 32, sz = r * 2 + 3, c = r + 1, R = st.knobR, white = 0xf0f0e8;
    const strip = sprite(sz * n, sz, (P) => { for (let f = 0; f < n; f++) {
      const a = (f / n) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), ox = f * sz;
      for (let y = 0; y < sz; y++) for (let x = 0; x < sz; x++) {
        const px = x + 0.5 - c, py = y + 0.5 - c, along = px * ca + py * sa, across = -px * sa + py * ca, d = Math.hypot(px, py);
        const hw = 1.9 - Math.max(0, along) / r * 0.9, inBar = Math.abs(across) <= hw && along >= -r * 0.75 && along <= r, inHub = d <= r * 0.62;
        if (!inBar && !inHub) continue;
        const lit = inBar && !inHub ? (across / hw) * (-sa * LV[0] + ca * LV[1]) * 0.9 : (px * LV[0] + py * LV[1]) / r;
        let col = pick(R.slice(1, 6), 0.45 + 0.6 * lit, x, y);
        if ((inBar && Math.abs(across) > hw - 0.8) || (!inBar && d > r * 0.62 - 0.8)) col = R[0];
        if (Math.abs(across) < 0.55 && along > r * 0.15 && along < r - 0.5) col = white; // the pointer line
        P.set(ox + x, y, col);
      }
    } });
    return { ...strip, w: sz, h: sz, ox: c, oy: c, n };
  }
  /** A needle at 48 angles round a pivot: a light needle, its dark shadow one pixel down right, a hub. */
  function needleSprites(len, col, hubR) {
    const n = 48, c = len + 2, sz = c * 2 + 1, nc = rgb(col), S = st.S;
    const strip = sprite(sz * n, sz, (P) => { for (let f = 0; f < n; f++) {
      const a = (f / n) * Math.PI * 2, ox = f * sz, pts = [];
      for (let s = 0; s <= len * 2; s++) { const t = s / 2; pts.push([Math.round(c + Math.cos(a) * t), Math.round(c + Math.sin(a) * t)]); }
      for (const [x, y] of pts) if (P.get(ox + x + 1, y + 1) < 0) P.set(ox + x + 1, y + 1, 0x0a0806);
      for (const [x, y] of pts) P.set(ox + x, y, nc);
      if (hubR) { P.set(ox + c, c, S[5]); P.set(ox + c + 1, c, S[3]); P.set(ox + c, c + 1, S[3]); P.set(ox + c + 1, c + 1, S[1]); } else P.set(ox + c, c, S[5]);
    } });
    return { ...strip, w: sz, h: sz, ox: c, oy: c, n };
  }
  /** The yaw stick at nine leans: shaft out of the boot, a rubber grip with a red button and a hat on top. */
  function stickSprites(w, h, base, curve) {
    const n = 9, S = st.S, R = st.knobR;
    const strip = sprite(w * n, h, (P) => { for (let f = 0; f < n; f++) {
      const lean = (f / (n - 1)) * 2 - 1, ox = f * w, bx = w / 2, tx = w / 2 + lean * 6, ty = 15;
      for (let y = ty; y <= base; y++) { const t = (y - ty) / (base - ty), x = Math.round(tx + (bx - tx) * t + (curve ? Math.sin(t * Math.PI) * 4 : 0));
        P.set(ox + x - 1, y, S[6]); P.set(ox + x, y, S[4]); P.set(ox + x + 1, y, S[2]); P.set(ox + x + 2, y, S[0]); }
      const gx = Math.round(tx) - 4, gy = 1; // the grip: a rounded rubber column, ridged for the fingers
      for (let j = 0; j < 16; j++) for (let i = 0; i < 9; i++) {
        if ((j === 0 || j === 15) && (i === 0 || i === 8)) continue;
        const e = i === 0 || i === 8 || j === 0 || j === 15, lit = (4 - i) / 4 * 0.7 - j / 30;
        let c = e ? R[0] : pick(R.slice(1, 6), 0.35 + lit * 0.5, i, j);
        if (!e && j > 6 && (j % 3) === 0) c = R[1];
        P.set(ox + gx + i, gy + j, c);
      }
      P.set(ox + gx + 2, gy + 1, 0xff4030); P.set(ox + gx + 3, gy + 1, 0xc02010); P.set(ox + gx + 2, gy + 2, 0x901008); // fire button
      P.set(ox + gx + 6, gy + 1, S[6]); P.set(ox + gx + 6, gy + 2, S[3]); // hat switch
      for (let j = 1; j <= 16; j++) if (P.get(ox + gx + 9, gy + j) < 0) P.set(ox + gx + 9, gy + j, 0x050406); // its shadow
    } });
    return { ...strip, w, h, n };
  }
  /** The throttle's T handle. */
  function handleSprite(hw) {
    const R = st.knobR, S = st.S;
    return sprite(hw + 1, 9, (P) => {
      for (let j = 0; j < 6; j++) for (let i = 0; i < hw; i++) { if ((j === 0 || j === 5) && (i === 0 || i === hw - 1)) continue;
        const e = i === 0 || i === hw - 1 || j === 0 || j === 5; P.set(i, j, e ? R[0] : j === 1 ? R[6] : j === 2 ? R[5] : j === 4 ? R[2] : pick(R.slice(2, 5), 0.6 - i / hw * 0.4, i, j)); }
      P.set(1, 1, S[6]); for (let i = 1; i <= hw; i++) P.set(i, 6, 0x050406);
      const m = hw >> 1; for (let j = 6; j < 9; j++) { P.set(m - 1, j, S[5]); P.set(m, j, S[2]); }
    });
  }
  /**
   * A wheel on its column at nine turns: "wheel" (a road wheel: a rubber rim, three spokes), "helm" (a ship's wheel: a
   * rim and eight spokes that run out past it into handles) or "yoke" (a bar with two grips). The hub is at w / 2, hubY.
   */
  function wheelSprites(kind, w, h) {
    const n = 9, S = st.S, R = st.knobR, F = st.FR, cx = w / 2, hubY = Math.round(h * (kind === "yoke" ? 0.4 : 0.47)), RM = Math.min(cx - 1.5, hubY - 1.5), turn = kind === "wheel" ? 1.1 : kind === "helm" ? 0.8 : 0.55;
    const seg = (px, py, ax, ay, bx, by) => { const vx = bx - ax, vy = by - ay, t = clamp01(((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy || 1)); return Math.hypot(px - ax - vx * t, py - ay - vy * t); };
    const strip = sprite(w * n, h, (P) => { for (let f = 0; f < n; f++) { const a = ((f / (n - 1)) * 2 - 1) * turn, ca = Math.cos(a), sa = Math.sin(a), ox = f * w;
      for (let y = hubY; y < h; y++) [S[6], S[4], S[2], S[0]].forEach((c, i) => P.set(ox + cx - 2 + i, y, c)); // the column
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const px = x + 0.5 - cx, py = y + 0.5 - hubY, d = Math.hypot(px, py), lit = (px * LV[0] + py * LV[1]) / RM;
        const rx = px * ca + py * sa, ry = -px * sa + py * ca; let c = -1; // the pixel in the wheel's own turn
        if (kind === "wheel") { const rim = Math.abs(d - (RM - 2.2));
          for (const k of [Math.PI / 2, Math.PI / 2 + 2.2, Math.PI / 2 - 2.2]) { const e = seg(px, py, 0, 0, Math.cos(a + k) * (RM - 3), Math.sin(a + k) * (RM - 3)); if (e < 1.7) c = e > 1 ? S[1] : pick(S.slice(3, 7), 0.5 + lit, x, y); }
          if (rim <= 2.2) c = rim > 1.4 ? R[0] : pick(R.slice(1, 6), 0.45 + 0.8 * lit, x, y);
        } else if (kind === "helm") { const Rr = RM * 0.66, rim = Math.abs(d - Rr), th = Math.atan2(ry, rx), near = Math.abs(((th / (Math.PI / 4)) % 1 + 1.5) % 1 - 0.5) * (Math.PI / 4) * d; // how far from the nearest of eight spokes
          if (d > 3 && d < RM && near < (d > Rr + 2 ? 1.6 : 1.0)) c = d > RM - 1 || near > (d > Rr + 2 ? 0.9 : 0.6) ? F[1] : pick(F.slice(3, 7), 0.5 + lit, x, y);
          if (rim <= 1.9) c = rim > 1.1 ? F[0] : pick(F.slice(2, 7), 0.5 + 0.8 * lit, x, y);
        } else { const Rw = RM - 2, bar = seg(rx, ry, -Rw, 0, Rw, 0), grip = Math.min(seg(rx, ry, -Rw, 1, -Rw, -Rw * 0.75), seg(rx, ry, Rw, 1, Rw, -Rw * 0.75));
          if (bar < 1.8) c = bar > 1 ? S[1] : pick(S.slice(3, 7), 0.5 + lit, x, y);
          if (grip < 2.6) c = grip > 1.7 ? R[0] : pick(R.slice(1, 6), 0.45 + 0.8 * lit, x, y); }
        if (d < 4.6) c = d > 3.7 ? S[0] : pick(S.slice(2, 7), 0.5 + 0.9 * ((px * LV[0] + py * LV[1]) / 4.6), x, y); // the hub
        if (c >= 0) P.set(ox + x, y, c); }
    } });
    return { ...strip, w, h, n, hubY };
  }
  /** A thrust quadrant's handle: two round knobs on their stems, a bar joining them. */
  function quadHandle() {
    const S = st.S, R = st.knobR;
    return sprite(19, 10, (P) => {
      for (const x0 of [0, 12]) { for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { if ((i === 0 || i === 5) && (j === 0 || j === 5)) continue; const e = i === 0 || i === 5 || j === 0 || j === 5;
          P.set(x0 + i, j, e ? R[0] : j === 1 ? R[6] : i < 3 ? R[5] : R[3]); }
        for (let j = 6; j < 10; j++) { P.set(x0 + 2, j, S[5]); P.set(x0 + 3, j, S[2]); } }
      for (let i = 6; i < 12; i++) { P.set(i, 2, S[5]); P.set(i, 3, S[2]); }
      for (let i = 1; i < 18; i++) if (P.get(i, 6) < 0) P.set(i + 1, 6, 0x050406);
    });
  }
  /** An annunciator tile lit amber (1) or red (2), its legend dark on the glow. */
  function annSprite(text, tw, th, lvl) {
    const ramp = (lvl === 2 ? ["#7a140c", "#c42618", "#ff3a2a", "#ff7a60"] : ["#8a4a08", "#d08010", "#ffb030", "#ffd880"]).map(rgb), ink = lvl === 2 ? 0x2a0604 : 0x3a1a04;
    return sprite(tw, th, (P) => {
      for (let j = 0; j < th; j++) for (let i = 0; i < tw; i++) { const t = 1 - Math.hypot((i - tw / 2) / (tw / 2), (j - th / 2) / (th / 2)) * 0.75; P.set(i, j, j === 0 ? ramp[3] : pick(ramp, t, i, j)); }
      glyphs(text, Math.round((tw - textWidth(text)) / 2), 2, (a, b) => P.set(a, b, ink));
    }, "on").on;
  }

  // ---------- slot builders: housing into P, parts for the frame loop, controls, screens, the instrument entry ----------
  const B = {};
  const at = (s, dx, dy) => [s.x + dx, s.y + dy];
  function blank(P, s) { // a cover plate where a module is not fitted
    const R = st.body;
    slab(P, s.x, s.y, s.w, s.h, R, { r: 3, fa: 1, fb: 3, t0: 0.6, t1: 0.2 });
    for (let y = s.y + 6; y < s.y + s.h - 6; y += 4) for (let x = s.x + 6; x < s.x + s.w - 6; x++) if (((x + y) >> 1) % 7 === 0) P.set(x, y, R[1]);
    if (s.w > 14 && s.h > 14) { bolt(P, s.x + 4, s.y + 4); bolt(P, s.x + s.w - 5, s.y + 4); bolt(P, s.x + 4, s.y + s.h - 5); bolt(P, s.x + s.w - 5, s.y + s.h - 5); }
  }
  B.console = (P, s) => {
    const R = st.body;
    slab(P, s.x, s.y, s.w, s.h + 6, R, { r: 4, fa: 1, fb: 4, t0: 0.85, t1: 0.15 });
    for (let x = s.x + 4; x < s.x + s.w - 4; x++) P.set(x, s.y + 5, st.FR[4]); // trim stripe in the frame's colour
    for (let x = s.x + 4; x < s.x + s.w - 4; x++) P.set(x, s.y + 6, st.FR[1]);
    if (st.rivets) for (let x = s.x + 10; x < s.x + s.w - 8; x += 10) rivet(P, x, s.y + 10);
    const foot = st.name === "luxury" ? [0xf6dc90, 0xb08838, 0x5a4018] : st.name === "civilian" ? [0xeef2f6, 0x9aa2ae, 0x3a3f48] : null;
    if (opts.foot !== false && !s.slope) for (let x = s.x + 6; x < s.x + s.w - 6; x++) for (let k = 0; k < 3; k++) { const y = 296 + k; // the foot strip (foot: false leaves it off for a game's own keys)
      P.set(x, y, foot ? foot[k] : ((x + y) >> 1) % 2 ? (st.name === "military" ? 0xa02018 : 0xe8b020) : st.H[0]); }
    return null;
  };
  B.grille = (P, s) => { const R = st.body;
    slab(P, s.x, s.y, s.w, s.h, R, { r: 3 });
    for (let y = s.y + 8; y < s.y + s.h - 6; y += 4) for (let x = s.x + 6; x < s.x + s.w - 6; x++) { P.set(x, y, R[0]); P.set(x, y + 1, R[5]); }
    bolt(P, s.x + 4, s.y + 4); bolt(P, s.x + s.w - 5, s.y + 4);
    return null;
  };
  B.breakers = (P, s) => { // a breaker panel: rows of small throws, one or two of them tripped
    const R = st.body, K = st.knobR; slab(P, s.x, s.y, s.w, s.h, R, { r: 3 });
    for (let j = 0, y = s.y + 6; y + 8 < s.y + s.h - 3; y += 11, j++) { for (let x = s.x + 5; x < s.x + s.w - 5; x++) P.set(x, y + 8, R[1]);
      for (let i = 0, x = s.x + 6; x + 4 < s.x + s.w - 4; x += 7, i++) { const trip = (i * 5 + j * 3) % 11 === 7;
        for (let b = 0; b < 7; b++) for (let a = 0; a < 4; a++) P.set(x + a, y + b, a === 0 || b === 0 ? R[0] : 0x08090b);
        for (let b = 0; b < 3; b++) for (let a = 1; a < 4; a++) P.set(x + a, y + (trip ? 4 : 1) + b, trip ? (b === 0 ? 0xff7058 : 0xa02818) : K[b === 0 ? 6 : b === 1 ? 4 : 2]); } }
    return null;
  };
  B.mfd = (P, s, o) => { // look: the keys in a row under the screen (the first), "tab" small ones in the bezel, "side" a column beside it (flip: on the left)
    const R = st.body, { x, y, w, h } = s, look = s.look || "keys", sx = x + (look === "side" && s.flip ? 18 : 7), sy = y + 6, sw = 68, sh = 46;
    slab(P, x, y, w, h, R, { r: 4 });
    const sd = sdBox(sx, sy, sw, sh, 2);
    well(P, sd, sx, sy, sw, sh, R, deadGlass(sx, sy, sw, sh));
    glare(P, sx, sy, sw, sh, (a, b) => sd(a + 0.5, b + 0.5) <= 0);
    for (const [bx, by] of [[x + 3, y + 3], [x + w - 4, y + 3], [x + 3, y + h - 4], [x + w - 4, y + h - 4]]) bolt(P, bx, by);
    const pre = s.id === "target" ? "targetBtn" : "ownBtn";
    for (let k = 0; k < 5; k++) { const [bx, by, bw, bh] = look === "tab" ? [x + 9 + k * 13, y + 55, 11, 5] : look === "side" ? [s.flip ? x + 5 : x + 80, y + 5 + k * 10, 9, 8] : [x + 10 + k * 13, y + 57, 10, 8];
      slab(P, bx, by, bw, bh, st.bez, { r: look === "tab" ? 1 : 2, bev: 1, shadow: look === "tab" ? 1 : 2, seam: false, wear: false, fa: 3, fb: 5 });
      if (look !== "tab") for (let i = 3; i < bw - 3; i++) P.set(bx + i, by + 4, st.bez[1]);
      o.ctl.push({ id: pre + k, kind: "button", x: bx, y: by, w: bw, h: bh }); }
    if (st.hood) slab(P, x - 1, y - 5, w + 2, 9, R, { r: 2, t0: 0.7, t1: 0.4 }); // a sun hood over the screen
    const id = s.id === "target" ? "target" : "ownship";
    o.scr.push({ id, x: sx, y: sy, w: sw, h: sh });
    o.glass.push({ id, x: sx, y: sy, w: sw, h: sh, round: false });
    return { t: "mfd", cx: sx + sw / 2, cy: sy + sh / 2, rad: 30, kg: (a, b) => sd(a + 0.5, b + 0.5) <= 0, scr: id };
  };
  B.radar = (P, s, o) => { // as big as its slot; look "hood": a visor over it, "port": no housing, a heavy ring bolted to the desk
    const R = st.body, { x, y, w, h } = s, r = (Math.min(w, h) >> 1) - 8, cx = x + (w >> 1), cy = y + (h >> 1);
    if (s.look === "port") { ring(P, cx, cy, r, r + 7.5, st.FR); for (let q = 0; q < 8; q++) bolt(P, Math.round(cx + Math.cos(q * Math.PI / 4 + 0.39) * (r + 4)), Math.round(cy + Math.sin(q * Math.PI / 4 + 0.39) * (r + 4))); }
    else { slab(P, x, y, w, h, R, { r: 7 });
      for (const [bx, by] of [[x + 5, y + 5], [x + w - 6, y + 5], [x + 5, y + h - 6], [x + w - 6, y + h - 6]]) bolt(P, bx, by);
      ring(P, cx, cy, r, r + 5.5, st.bez); }
    const sd = sdCircle(cx, cy, r);
    for (let j = -r; j < r; j++) for (let i = -r; i < r; i++) { const X = cx + i, Y = cy + j; if (sd(X + 0.5, Y + 0.5) <= 0) P.set(X, Y, deadGlass(cx - r, cy - r, r * 2, r * 2)(X, Y), 2); }
    glare(P, cx - r, cy - r, r * 2, r * 2, (a, b) => sd(a + 0.5, b + 0.5) <= -1);
    if (s.look === "hood") slab(P, cx - r - 6, cy - r - 8, r * 2 + 12, 9, R, { r: 3, t0: 0.7, t1: 0.4 });
    o.scr.push({ id: "radar", x: cx - r, y: cy - r, w: r * 2, h: r * 2, round: true });
    o.glass.push({ id: "radar", x: cx - r, y: cy - r, w: r * 2, h: r * 2, round: true });
    return { t: "radar", cx, cy, rad: r + 2, kg: (a, b) => sd(a + 0.5, b + 0.5) <= 0, scr: "radar" };
  };
  B.panel = (P, s) => { slab(P, s.x, s.y, s.w, s.h, st.body, { r: 3, fa: 1, fb: 3, t0: 0.7, t1: 0.2 }); // a desk or a shelf the instruments stand on
    if (s.w > 20 && s.h > 12) { bolt(P, s.x + 4, s.y + 4); bolt(P, s.x + s.w - 5, s.y + 4); }
    return null; };
  B.range = (P, s, o) => {
    const R = st.body, { x, y, w, h } = s, kx = x + 13, ky = y + 17;
    slab(P, x, y, w, h, R, { r: 3 });
    labelC(P, L("long", "LONG"), kx, y + 3); labelC(P, L("short", "SHORT"), kx, y + 27);
    ring(P, kx, ky, 4, 7.5, st.bez, { shadow: 1 });
    P.set(kx, ky - 9, st.paintC); P.set(kx, ky + 8, st.paintC);
    o.ctl.push({ id: "range", kind: "knob", n: 2, x: x + 2, y: y + 2, w: w - 4, h: h - 4 });
    o.parts.push({ k: "knob", key: "range", x: kx, y: ky, spr: "knob6", ang: [90, -90] });
    return null;
  };
  B.stick = (P, s, o) => { // what she is steered with (the style's steer): a stick in a boot, a cyclic, a short side stick, or a wheel, a helm or a yoke on a column
    const R = st.body, { x, y, w, h } = s, kind = st.steer || "stick", bx = x + (w >> 1);
    if (kind === "wheel" || kind === "helm" || kind === "yoke") {
      SPR.stick = wheelSprites(kind, w, h); const hy = y + SPR.stick.hubY;
      slab(P, bx - 9, y + h - 8, 18, 8, R, { r: 2 });
      o.ctl.push({ id: "stick", kind: "stick", x: x + 2, y: y + 2, w: w - 4, h: h - 4, cx: bx, cy: hy });
      o.parts.push({ k: "stick", x, y });
      return { t: "stick", cx: bx, cy: hy, rad: 14, kg: () => false };
    }
    const by = y + h - 16; SPR.stick = stickSprites(w, h - 14, h - 16, kind === "cyclic");
    slab(P, x, y + h - 30, w, 30, R, { r: 3 });
    for (let j = -7; j <= 7; j++) for (let i = -11; i <= 11; i++) { const d = Math.hypot(i / 11, j / 7); if (d > 1) continue; // the rubber boot, in rings
      P.set(bx + i, by + j, d > 0.88 ? st.H[0] : ((Math.round(d * 6) & 1) ? st.H[2] : st.H[4]) ); }
    bolt(P, x + 3, y + h - 4); bolt(P, x + w - 4, y + h - 4);
    o.ctl.push({ id: "stick", kind: "stick", x: x + 2, y: y + 6, w: w - 4, h: h - 8, cx: bx, cy: by });
    o.parts.push({ k: "stick", x, y, base: by - y });
    return { t: "stick", cx: bx, cy: y + h - 26, rad: 14, kg: () => false };
  };
  B.switchbank = (P, s, o) => { // v: the three one over the other, each with its name beside it
    const R = st.body, { x, y, w, h } = s;
    slab(P, x, y, w, h, R, { r: 3 });
    ["PAUSE", "REFIT", "REPAIR"].forEach((t, i) => {
      const id = t.toLowerCase(), col = id === "pause" ? "a" : id === "refit" ? "b" : "g", cx = s.v ? x + 11 : x + 14 + i * 26, ty = s.v ? y + i * 17 : y;
      if (s.v) label(P, L(id, t), x + 20, ty + 7); else labelC(P, L(id, t), cx, y + 10);
      for (let j = -1; j <= 1; j++) for (let k = -2; k <= 2; k++) P.set(cx - 3 + k, ty + 6 + j, j < 0 ? st.S[5] : j > 0 ? st.S[1] : st.S[3]); // the nut
      lampSocket(P, cx + 3, ty + 4, col);
      o.ctl.push(s.v ? { id, kind: "toggle", x: x + 3, y: ty + 2, w: w - 6, h: 15 } : { id, kind: "toggle", x: x + 3 + i * 26, y: y + 2, w: 24, h: h - 4 });
      o.parts.push({ k: "toggle", key: id, x: cx - 3, y: ty + 6, spr: "tog" });
      o.parts.push({ k: "lamp", key: id, x: cx + 3, y: ty + 4, col });
    });
    return { t: "switchbank", cx: x + w / 2, cy: y + h / 2, rad: 12, kg: () => false };
  };
  /** A round dial: face, ticks over a0..a1, a red zone, bezel ring; returns its needle part. */
  function dial(P, cx, cy, r, a0, a1, o) {
    const face = rgb(st.face), tick = rgb(st.tick), red = rgb(st.red);
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i + 0.5, j + 0.5); if (d <= r) P.set(cx + i, cy + j, st.printed ? pick([mixc(face, 0, 0.25), face, mixc(face, 0xffffff, 0.3)], 0.6 - (i + j) / (4 * r), cx + i, cy + j) : face, 2); }
    const n = 8;
    for (let k = 0; k <= n; k++) { const a = (a0 + ((a1 - a0) * k) / n) * Math.PI / 180, c = k >= n - 1 ? red : tick;
      P.set(cx + Math.cos(a) * (r - 1.2), cy + Math.sin(a) * (r - 1.2), c, 2); if (k % 4 === 0) P.set(cx + Math.cos(a) * (r - 2.4), cy + Math.sin(a) * (r - 2.4), c, 2); }
    ring(P, cx, cy, r + 0.3, r + 2.6, st.bez, { shadow: 1 });
    return { cx, cy, r };
  }
  B.power = (P, s, o) => {
    const R = st.body, { x, y, w, h } = s, v = s.v;
    slab(P, x, y, w, h, R, { r: 3 });
    const gx = v ? x + 8 : x + 4, gy = v ? y + 5 : y + 4, gw = 14, gh = 15, nx = gx + 7, ny = gy + 8;
    label(P, "PWR", v ? x + 11 : x + 5, v ? y + 25 : y + 21);
    for (let j = -2; j <= 2; j++) for (let k = -2; k <= 2; k++) if (Math.abs(j) + Math.abs(k) < 4) P.set(nx + k, ny + j, j < 0 || k < 0 ? st.S[5] : st.S[2]); // the big nut
    const lx = v ? x + 5 : x + 21, ly = v ? y + 25 : y + 4, dc = v ? [x + 15, y + 40] : [x + 30, y + 16], dr = v ? 6 : 7;
    lampSocket(P, lx, ly, "g");
    const d = dial(P, dc[0], dc[1], dr, -225, 45);
    bolt(P, x + 3, y + 3); bolt(P, x + w - 4, y + h - 4);
    o.ctl.push({ id: "masterGuard", kind: "guard", x: gx, y: gy, w: gw, h: 7 }, { id: "master", kind: "toggle", x: gx, y: gy + 7, w: gw, h: gh - 7 });
    o.parts.push({ k: "toggle", key: "master", x: nx, y: ny, spr: "togBig" }, { k: "guard", key: "masterGuard", x: gx, y: gy, spr: "guardPwr" },
      { k: "lamp", key: "core", x: lx, y: ly, col: "g" }, { k: "needle", key: "core", x: d.cx, y: d.cy, spr: dr === 6 ? "ndl5" : "ndl6", a0: -225, a1: 45, r: d.r });
    return { t: "power", cx: d.cx, cy: d.cy, rad: 12, kg: (a, b) => Math.hypot(a + 0.5 - d.cx, b + 0.5 - d.cy) <= dr };
  };
  B.nav = (P, s, o) => {
    const R = st.body, { x, y, w, h } = s, v = s.v, br = v ? 9 : 10, bx = v ? x + 15 : x + 14, by = v ? y + 14 : y + 14;
    slab(P, x, y, w, h, R, { r: 3 });
    ring(P, bx, by, br, br + 2.6, st.bez, { shadow: 1 });
    for (let j = -br; j < br; j++) for (let i = -br; i < br; i++) if (Math.hypot(i + 0.5, j + 0.5) <= br) P.set(bx + i, by + j, 0x0a0c10, 2);
    const tp = v ? [x + 5, y + 28, 20, 6] : [x + 28, y + 6, w - 32, 7];
    const tsd = sdBox(tp[0], tp[1], tp[2], tp[3], 1); well(P, tsd, tp[0], tp[1], tp[2], tp[3], R, deadGlass(tp[0], tp[1], tp[2], tp[3]), { ring: 2 });
    const lamps = v ? [] : [[x + 28, y + 18, "g"], [x + 36, y + 18, "a"]];
    for (const [lx, ly, c] of lamps) lampSocket(P, lx, ly, c);
    if (!v) bolt(P, x + w - 5, y + h - 5);
    o.parts.push({ k: "ball", x: bx, y: by, r: br, tape: tp, lamps });
    return { t: "nav", cx: bx, cy: by, rad: 12, kg: (a, b) => Math.hypot(a + 0.5 - bx, b + 0.5 - by) <= br || tsd(a + 0.5, b + 0.5) <= 0 };
  };
  B.caution = (P, s, o) => {
    const R = st.body, { x, y, w, h } = s, tiles = [];
    slab(P, x, y, w, h, R, { r: 3 });
    const cols = s.cols || 4; // 4: two rows (121 x 25), 2: four rows (63 x 45), 8: one strip (237 x 15)
    const decks = s.look === "decks", x0 = decks ? x + 40 : x; // look "decks": a damage control board, the ship cut into her four decks at the left of the tiles (103 x 45)
    if (decks) deckBoard(P, x + 3, y + 3, o);
    for (let j = 0; j < 8 / cols; j++) for (let i = 0; i < cols; i++) {
      const tx = x0 + 3 + i * 29, ty = y + 3 + j * 10, t = CAUTIONS[j * cols + i];
      for (let b = -1; b <= 9; b++) for (let a = -1; a <= 28; a++) P.set(tx + a, ty + b, R[0]); // the grid between tiles
      for (let b = 0; b < 9; b++) for (let a = 0; a < 28; a++) P.set(tx + a, ty + b, b === 0 ? 0x2a2622 : pick([0x0e0c0b, 0x16130f, 0x1e1a15], 0.55 - b / 18, tx + a, ty + b), 2);
      glyphs(t, tx + Math.round((28 - textWidth(t)) / 2), ty + 2, (a, b) => P.set(a, b, 0x6a6052, 2));
      tiles.push({ t, x: tx, y: ty });
    }
    o.parts.push({ k: "caution", tiles });
    return { t: "caution", cx: x + w / 2, cy: y + h / 2, rad: 30, kg: (a, b) => a >= x + 3 && a < x + w - 3 && b >= y + 3 && b < y + h - 3 };
  };
  /** The damage control board's own half: her four decks one over another as she is cut from the side (bow to the right), each with its name and a lamp (lamps deck0 .. deck3: green, 2 amber, 0 dark). */
  const DECKS = [["BRG", 9, 12], ["CRW", 2, 18], ["HGR", 0, 14], ["SUP", 2, 14]]; // name, where the deck starts and ends along her (of 18)
  function deckBoard(P, x, y, o) {
    const R = st.body, ink = st.PH;
    DECKS.forEach(([name, a, b], j) => { const ty = y + j * 10;
      for (let q = -1; q <= 9; q++) for (let i = -1; i <= 37; i++) P.set(x + i, ty + q, R[0]);
      for (let q = 0; q < 9; q++) for (let i = 0; i < 37; i++) P.set(x + i, ty + q, q === 0 ? 0x2a2622 : pick([0x0e0c0b, 0x16130f, 0x1e1a15], 0.55 - q / 18, x + i, ty + q), 2);
      glyphs(name, x + 1, ty + 2, (u, v) => P.set(u, v, st.paintC, 2));
      for (let q = 2; q < 7; q++) for (let i = a; i < b; i++) { if (j === 1 && i >= 16 && (q < 3 + (i - 16) || q > 5 - (i - 16))) continue; // deck 1 runs out to her pointed bow
        P.set(x + 13 + i, ty + q, q === 2 ? ink[3] : j === 2 && i < 2 ? ink[3] : ink[2], 2); } // deck 2 ends in her drives
      lampSocket(P, x + 32, ty + 2, "g"); o.parts.push({ k: "lamp", key: "deck" + j, x: x + 32, y: ty + 2, col: "w" }); });
  }
  B.comms = (P, s, o) => { // the comms set: a round speaker, a handset in its cradle, a lamp (lamps.comms)
    const R = st.body, K = st.knobR, { x, y, w, h } = s, cx = x + 13, cy = y + 15;
    slab(P, x, y, w, h, R, { r: 3 });
    ring(P, cx, cy, 7, 9.5, st.bez, { shadow: 1 });
    for (let j = -7; j < 7; j++) for (let i = -7; i < 7; i++) if (Math.hypot(i + 0.5, j + 0.5) <= 7) P.set(cx + i, cy + j, (i + j) & 1 || j % 2 ? 0x08090b : R[2], 2);
    const hx = x + 27, hy = y + 5; // the handset: two cups joined by a grip, lying in its cradle
    for (let j = 0; j < 9; j++) for (let i = 0; i < 23; i++) { const cup = i < 6 || i > 16, top = cup ? 0 : 2, bot = cup ? 8 : 6; if (j < top || j > bot) continue;
      if (cup && (j === 0 || j === 8) && (i === 0 || i === 5 || i === 17 || i === 22)) continue;
      const e = j === top || j === bot || i === 0 || i === 22 || (cup && (i === 5 || i === 17) && (j < 2 || j > 6));
      P.set(hx + i, hy + j, e ? K[0] : j === top + 1 ? K[5] : j === bot - 1 ? K[2] : K[3]); }
    for (let i = 1; i < 24; i++) P.shadow(hx + i, hy + 9, st.H[0]);
    for (const i of [8, 14]) { P.set(hx + i, hy + 7, st.S[5]); P.set(hx + i, hy + 8, st.S[2]); } // the cradle's two prongs
    label(P, "COMMS", x + 24, y + h - 9);
    lampSocket(P, x + w - 8, y + h - 10, "g"); o.parts.push({ k: "lamp", key: "comms", x: x + w - 8, y: y + h - 10, col: "w" });
    bolt(P, x + w - 4, y + 3);
    return null;
  };
  B.plot = (P, s) => { // the edge of a plot table: a dark top ruled in squares, a course laid across it, a lit rail along its near edge
    const R = st.body, ink = st.PH, { x, y, w, h } = s, gx = x + 4, gy = y + 4, gw = w - 8, gh = h - 8, sd = sdBox(gx, gy, gw, gh, 1);
    slab(P, x, y, w, h, R, { r: 2 });
    well(P, sd, gx, gy, gw, gh, R, (a, b) => ((a - gx) % 8 === 4 || (b - gy) % 8 === 4 ? ink[1] : pick([0x040506, mixc(ink[0], 0x040506, 0.4), ink[0]], 0.5 - (b - gy) / (gh * 2), a, b)), { ring: 2 });
    for (let i = 3; i < gw - 3; i++) { const b = gy + 3 + Math.round((i / gw) * 5 + Math.sin(i * 0.21) * 1.5); if (i % 3) P.set(gx + i, b, ink[2], 2); }
    for (const [a, b] of [[gx + 1, gy + 1], [gx + gw - 2, gy + 1]]) P.set(a, b, ink[3], 2);
    bolt(P, x + 3, y + h - 4); bolt(P, x + w - 4, y + h - 4);
    return null;
  };
  B.throttle = (P, s, o) => { // the style's throttle: a lever in a slot, "quad" two levers side by side, "telegraph" a ship's engine order dial, "drives" that dial with a board of her four drives beside it
    const R = st.body, { x, y, w, h } = s, kind = st.throttle || "slot";
    slab(P, x, y, w, h, R, { r: 3 });
    if (kind === "telegraph" || kind === "drives") { const board = kind === "drives", cx = board ? x + 22 : x + (w >> 1), cy = y + 22, face = rgb(st.face), ink = rgb(st.tick), ang = [135, 180, 225, 270];
      for (let j = -17; j <= 17; j++) for (let i = -17; i <= 17; i++) { const dd = Math.hypot(i + 0.5, j + 0.5); if (dd > 17) continue; const th = Math.atan2(j + 0.5, i + 0.5) * 180 / Math.PI;
        P.set(cx + i, cy + j, dd > 14 && ang.some((q) => Math.abs(((th + 360) % 360) - q) < 4) ? ink : face, 2); }
      ["0", "S", "C", "F"].forEach((t, q) => { const a = ang[q] * Math.PI / 180; glyphs(t, Math.round(cx + Math.cos(a) * 10 - 1.5), Math.round(cy + Math.sin(a) * 10 - 2.5), (a2, b2) => P.set(a2, b2, ink, 2)); });
      ring(P, cx, cy, 17.3, 20, st.bez, { shadow: 1 });
      const d = dial(P, cx, y + h - 11, 6, -200, 20), notchY = ang.map((q) => Math.round(cy + Math.sin(q * Math.PI / 180) * 12));
      if (board) { const bx = x + 45, by = y + 5, bh = h - 20, sdb = sdBox(bx, by, 13, bh, 1); // four drives, a bar each: how hard each is run (readings.drives, or the engine's)
        well(P, sdb, bx, by, 13, bh, R, (a, b) => ((a - bx) % 3 === 0 || b === by || b === by + bh - 1 ? 0x040506 : (b - by) % 4 === 0 ? st.PH[1] : st.PH[0]), { ring: 2 });
        label(P, "DRV", bx + 1, y + h - 10);
        o.parts.push({ k: "bars", x: bx + 1, y: by + 1, h: bh - 2, n: 4 }); }
      o.ctl.push({ id: "throttle", kind: "lever", n: 4, x: x + 2, y: y + 2, w: w - 4, h: 42, notchY });
      o.parts.push({ k: "knob", key: "throttle", x: cx, y: cy, spr: "tele", ang }, { k: "needle", key: "rpm", x: d.cx, y: d.cy, spr: "ndl5", a0: -200, a1: 20, r: 6 });
      return { t: "throttle", cx: d.cx, cy: d.cy, rad: 10, kg: (a, b) => Math.hypot(a + 0.5 - d.cx, b + 0.5 - d.cy) <= 6 };
    }
    const quad = kind === "quad", mid = x + (w >> 1), d = dial(P, quad ? mid : x + 11, y + 11, 6, -200, 20);
    const sy = y + 24, sl = h - 28, slots = quad ? [mid - 6, mid + 6] : [x + 12];
    for (const sx of slots) well(P, sdBox(sx, sy, 2, sl, 0), sx, sy, 2, sl, R, () => 0x040405, { ring: 2 });
    const notchY = [0, 1, 2, 3].map((i) => Math.round(y + h - 8 - (i * (h - 34)) / 3));
    ["0", "S", "C", "F"].forEach((t, i) => { if (quad) label(P, t, mid - 2, notchY[i] - 2); else { label(P, t, x + 3, notchY[i] - 2); for (let k = 7; k <= 9; k++) P.set(x + k, notchY[i], st.paintC); } });
    if (quad) SPR.handle = quadHandle();
    o.ctl.push({ id: "throttle", kind: "lever", n: 4, x: x + 2, y: y + 20, w: w - 4, h: h - 22, notchY });
    o.parts.push(quad ? { k: "lever", key: "throttle", x: mid, dx: 8, notchY } : { k: "lever", key: "throttle", x: slots[0] + 1, notchY }, { k: "needle", key: "rpm", x: d.cx, y: d.cy, spr: "ndl5", a0: -200, a1: 20, r: 6 });
    return { t: "throttle", cx: d.cx, cy: d.cy + 6, rad: 10, kg: (a, b) => Math.hypot(a + 0.5 - d.cx, b + 0.5 - d.cy) <= 6 };
  };
  B.cooling = (P, s, o) => {
    const R = st.body, { x, y, w, h } = s, tx = x + 4, ty = y + 5, th = h - 14;
    slab(P, x, y, w, h, R, { r: 3 });
    const sd = sdBox(tx, ty, 4, th, 1); well(P, sd, tx, ty, 4, th, R, (a, b) => (a === tx ? 0x10161c : 0x0a0e12), { ring: 2 });
    label(P, "C", x + 4, y + h - 8);
    o.parts.push({ k: "tube", x: tx, y: ty, h: th });
    return { t: "cooling", cx: tx + 2, cy: ty + th / 2, rad: 8, x: tx, y: ty, h: th, kg: (a, b) => sd(a + 0.5, b + 0.5) <= 0 };
  };
  B.mining = (P, s, o) => {
    const R = st.body, { x, y, w, h } = s, lx = x + 9, ly = y + 5;
    slab(P, x, y, w, h, R, { r: 3 });
    lampSocket(P, lx, ly, "a", 6);
    for (let j = 0; j < 6; j += 2) for (let i = 0; i < 6; i++) if ((i + j) % 4 === 1) P.set(lx + i, ly + j, st.S[4]); // a cage over the lens
    labelC(P, L("mine", "MINE"), x + w / 2, y + 15);
    o.parts.push({ k: "lamp", key: "mining", x: lx, y: ly, col: "a", n: 6 });
    return { t: "mining", cx: lx + 3, cy: ly + 3, rad: 8, kg: (a, b) => a >= lx && a < lx + 6 && b >= ly && b < ly + 6 };
  };
  B.weapons = (P, s, o) => {
    const R = st.body, { x, y, w, h } = s, v = s.v;
    slab(P, x, y, w, h, R, { r: 3 });
    const gx = x + 3, gy = y + 6, nx = x + 9, ny = y + 13;
    label(P, "ARM", x + 4, y + 30);
    for (let j = -1; j <= 1; j++) for (let k = -2; k <= 2; k++) P.set(nx + k, ny + j, j < 0 ? st.S[5] : j > 0 ? st.S[1] : st.S[3]);
    lampSocket(P, x + 7, y + 24, "r");
    const kx = v ? x + 22 : x + 23, ky = y + 20, lx = v ? x + 30 : x + 31;
    ring(P, kx, ky, 4, 7.5, st.bez, { shadow: 1 });
    const names = armNames(), ang = [];
    names.forEach((t, i) => { const ly = y + 5 + i * 8; label(P, t, lx, ly); ang.push(Math.atan2(ly + 2 - ky, lx - 1 - kx) * 180 / Math.PI); });
    const gl = v ? [x + 6, y + 38, 36, 22] : [x + 50, y + 6, 36, 22];
    const sd = sdBox(gl[0], gl[1], gl[2], gl[3], 2);
    well(P, sd, gl[0], gl[1], gl[2], gl[3], R, deadGlass(...gl));
    glare(P, gl[0], gl[1], gl[2], gl[3], (a, b) => sd(a + 0.5, b + 0.5) <= 0);
    const lamps = [0, 1, 2].map((i) => [gl[0] + 3 + i * 12, v ? y + 64 : y + 32, ["gun", "beam", "msl"][i]]);
    for (const [i, [ax, ay]] of lamps.entries()) { lampSocket(P, ax, ay, "g"); label(P, names[i][0], ax + 6, ay - 1); }
    if (names[0].length < 4) bolt(P, x + w - 5, y + 4); if (!v) bolt(P, x + 45, y + h - 5); // a long first word runs to where the bolt is
    o.ctl.push({ id: "armGuard", kind: "guard", x: gx, y: gy, w: 12, h: 6 }, { id: "arm", kind: "toggle", x: gx, y: gy + 6, w: 12, h: 9 },
      { id: "selector", kind: "knob", n: 4, x: kx - 7, y: y + 3, w: lx + 16 - (kx - 7), h: 31 });
    o.parts.push({ k: "toggle", key: "arm", x: nx, y: ny, spr: "tog" }, { k: "guard", key: "armGuard", x: gx, y: gy, spr: "guardArm" },
      { k: "lamp", key: "arm", x: x + 7, y: y + 24, col: "r" }, { k: "knob", key: "selector", x: kx, y: ky, spr: "knob6", ang },
      ...lamps.map(([ax, ay, t]) => ({ k: "lamp", key: t, x: ax, y: ay, col: "w" })));
    o.scr.push({ id: "weapons", x: gl[0], y: gl[1], w: gl[2], h: gl[3] });
    o.glass.push({ id: "weapons", x: gl[0], y: gl[1], w: gl[2], h: gl[3], round: false });
    return { t: "weapons", cx: gl[0] + gl[2] / 2, cy: gl[1] + gl[3] / 2, rad: 18, kg: (a, b) => sd(a + 0.5, b + 0.5) <= 0, scr: "weapons" };
  };

  // ---------- build one ship's kit ----------
  let SPR = null, built = null;
  function sprites() { // painted once per ship (their colours follow the ship)
    return { tog: toggleSprites(false), togBig: toggleSprites(true), knob6: knobSprites(6), ndl5: needleSprites(5, st.needle, false), ndl6: needleSprites(6, st.needle, true),
      guardPwr: guardSprites(14, 15, st.guard.length === 2 ? [st.guard[1], st.guard[0], st.guard[0]] : st.guard, true), guardArm: guardSprites(13, 13, st.arm, false),
      stick: null, handle: handleSprite(10), tele: st.throttle === "telegraph" || st.throttle === "drives" ? knobSprites(9) : null,
      ann: Object.fromEntries(CAUTIONS.map((t) => [t, [annSprite(t, 28, 9, 1), annSprite(t, 28, 9, 2)]])) };
  }
  // ---------- the space car: its instruments are drawn into its own art (car.cjs); here they are found and their faces marked ----------
  const CAR_T = { "car-caution": "caution", "car-scope": "mfd", "car-dial": "nav", "car-scanner": "radar", "car-lamp": "mining", "car-weapons": "weapons", "car-wheel": "stick", "car-lever": "throttle", "car-switches": "switchbank" };
  const CAR_RAD = { "car-caution": 30, "car-scope": 14, "car-dial": 22, "car-scanner": 32, "car-lamp": 4, "car-gauge": 9, "car-weapons": 20, "car-wheel": 30, "car-lever": 12, "car-switches": 14 };
  function carSlot(P, s) {
    if (s.kind === "car-keys") return null; // the range keys belong to the scanner's instrument, as the ships' range knob does
    const face = s.r != null ? (a, b) => Math.hypot(a + 0.5 - s.c[0] - 0.5, b + 0.5 - s.c[1] - 0.5) <= s.r
      : s.f ? (a, b) => a >= s.f[0] && a < s.f[0] + s.f[2] && b >= s.f[1] && b < s.f[1] + s.f[3] : () => false;
    for (let y = s.y; y < s.y + s.h; y++) for (let x = s.x; x < s.x + s.w; x++) if (face(x, y) && P.sol[y * W + x]) P.sol[y * W + x] = 2;
    const [cx, cy] = s.c || (s.f ? [s.f[0] + s.f[2] / 2, s.f[1] + s.f[3] / 2] : [s.x + s.w / 2, s.y + s.h / 2]);
    return { t: s.kind === "car-gauge" ? s.id : CAR_T[s.kind], cx, cy, rad: CAR_RAD[s.kind], kg: (a, b) => face(Math.floor(a), Math.floor(b)) };
  }
  // The car's live parts come cut out of its art (car-live.cjs): a row of frames for each needle, lamp and caution tile, a
  // mask for each screen, and a lid of what stands in front of them. Places are the car's own (480 wide): box x + CAR_DX.
  const CAR_DX = 40;
  function carLive(L, o, screens) {
    const inst = (slot) => o.inst.find((i) => i.slot === slot) || null;
    const frames = L.frames.map((f) => { const i = inst(f.slot); return { ...f, x: f.x - CAR_DX, inst: i, ord: i ? i.ord : 0, v: 0 }; });
    for (const s of L.screens) {
      const i = inst(s.slot); if (!i) continue; // not fitted: the tube stays dark
      i.scr = s.id; const x = s.x - CAR_DX, m = unrle(s.mask, s.w * s.h);
      const c = env.createCanvas(s.w, s.h), cx = c.getContext("2d"); cx.imageSmoothingEnabled = false;
      const mask = sprite(s.w, s.h, (M) => { for (let b = 0; b < s.h; b++) for (let a = 0; a < s.w; a++) if (m[b * s.w + a]) M.set(a, b, 0xffffff); }, "on").on;
      o.scr.push({ id: s.id, x, y: s.y, w: s.w, h: s.h });
      screens.push({ id: s.id, x, y: s.y, w: s.w, h: s.h, c, ctx: cx, mask, glare: null, inst: i, car: { x0: s.x, y0: s.y, m }, pers: null, img: null });
    }
    for (const c of L.controls || []) o.ctl.push({ ...c, x: Math.max(0, c.x - CAR_DX), w: Math.min(W, c.x - CAR_DX + c.w) - Math.max(0, c.x - CAR_DX), y: Math.max(0, c.y), h: Math.min(H, c.y + c.h) - Math.max(0, c.y), // kept in the box
      ...(c.notch ? { notch: c.notch.map(([a, b]) => [a - CAR_DX, b]) } : {}), ...(c.cx != null ? { cx: c.cx - CAR_DX } : {}) });
    return { frames: frames.filter((f) => !f.layer), top: frames.filter((f) => f.layer === "top"), out: frames.filter((f) => f.layer === "out"), lid: { ...L.lid, x: L.lid.x - CAR_DX } };
  }
  const unrle = (r, n) => { const a = new Uint8Array(n); let i = 0; for (const run of r.split(",")) { const [v, c] = run.split(":").map(Number); a.fill(v, i, i + c); i += c; } return a; };

  /** Build the kit for ship k with the fitted modules. glassAt keeps cast shadows off the glass. data: the ship's
   *  SHIP_DATA entry (a ship that draws its own instruments, the car, brings its housing mask there as .sol). */
  function build(k, fitted, glassAt, data) {
    st = styleOf(k); SPR = sprites();
    const P = painter(W, H, glassAt), o = { inst: [], parts: [], ctl: [], scr: [], glass: [] };
    if (data && data.sol) P.sol.set(unrle(data.sol, W * H));
    (KIT[k] || KIT.cockpit1).forEach((s, ord) => {
      if (s.mod && !fitted.has(s.mod)) { if (s.kind !== "range" && !s.kind.startsWith("car-")) blank(P, s); return; }
      if (s.kind.startsWith("car-")) { const I = carSlot(P, s); if (I) { I.slot = s.id; I.mod = s.mod; I.kit = true; I.ord = ord; I.kind = s.kind; o.inst.push(I); } return; }
      const before = o.parts.length, I = B[s.kind](P, s, o);
      if (I) { I.slot = s.id; I.mod = s.mod; I.kit = true; I.ord = ord; I.kind = s.kind; o.inst.push(I); }
      for (let p = before; p < o.parts.length; p++) { o.parts[p].ord = ord; o.parts[p].slot = s.id; }
    });
    // the parts of a slot find their instrument (the range knob belongs to the radar's)
    for (const p of o.parts) p.inst = o.inst.find((i) => i.slot === p.slot) || (p.slot === "range" ? o.inst.find((i) => i.slot === "radar") : null);
    const pics = toCanvases(env, P), screens = makeScreens(o);
    const car = data && data.live ? carLive(data.live, o, screens) : null;
    built = { k, P, pics, parts: o.parts, ctl: o.ctl, scr: o.scr, screens, n: KIT[k].length, car };
    return { inst: o.inst, on: pics.on, off: pics.off, sol: P.sol, col: P.col, ctl: o.ctl, scr: o.scr };
  }
  /** Screens: their own canvases at native size, a round mask for the radar, the glare on top. */
  function makeScreens(o) {
    return o.glass.map((g) => {
      const c = env.createCanvas(g.w, g.h), x = c.getContext("2d"); x.imageSmoothingEnabled = false;
      const inside = g.round ? (a, b) => Math.hypot(a + 0.5 - g.w / 2, b + 0.5 - g.h / 2) <= g.w / 2 : () => true;
      let mask = null; if (g.round) mask = sprite(g.w, g.h, (M) => { for (let b = 0; b < g.h; b++) for (let a = 0; a < g.w; a++) if (inside(a, b)) M.set(a, b, 0xffffff); }, "on").on;
      return { ...g, c, ctx: x, mask, glare: glareSprite(g.w, g.h, g.round ? (a, b) => Math.hypot(a + 0.5 - g.w / 2, b + 0.5 - g.h / 2) <= g.w / 2 - 1 : () => true), inst: o.inst.find((i) => i.scr === g.id), pers: null, img: null };
    });
  }
  /** Build a wrapped cockpit's kit (wrap.js): list, her dash for this view; vw, ox: the view's width and where the box starts in
   *  it. Every part is painted upright on a sheet of its own (PAD in from its edge), then laid on the view, stepped down column by
   *  column where it is turned. The pictures and maps cover the whole view; places are given in box x, as everywhere. */
  const PAD = 8;
  function buildWrap(k, fitted, glassAt, list, vw, ox) {
    st = styleOf(k); SPR = sprites();
    const V = painter(vw, H, null), o = { inst: [], parts: [], ctl: [], scr: [], glass: [] }, groups = [];
    list.forEach((s, ord) => {
      const m = s.slope || 0, dx = s.x - PAD, w = s.w + PAD * 2, off = m ? (u) => Math.round(m * (u - PAD - (m < 0 ? s.w - 1 : 0))) : null;
      const P = painter(w, H + 40, null), q = { ...s, x: PAD }, from = Object.fromEntries(["parts", "ctl", "scr", "glass"].map((a) => [a, o[a].length]));
      skew = off; let I = null;
      try { if (s.mod && !fitted.has(s.mod)) { if (s.kind !== "range") blank(P, q); } else I = B[s.kind](P, q, o); } finally { skew = null; }
      for (let y = 0; y < P.h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (P.col[i] < 0) continue; // onto the view
        const X = x + dx + ox, Y = y + (off ? off(x) : 0); if (X < 0 || X >= vw || Y < 0 || Y >= H) continue; const j = Y * vw + X;
        if (P.sol[i] === 8) { if (V.col[j] >= 0) { if (!(V.sol[j] & 8)) { V.col[j] = darker(V.col[j]); V.sol[j] |= 8; } } else if (!glassAt(X - ox, Y)) { V.col[j] = P.col[i]; V.sol[j] = 8; } }
        else { V.col[j] = P.col[i]; V.sol[j] = P.sol[i]; V.rim[j] = P.rim[i]; } }
      const down = off || (() => 0), end = (c) => [down(c.x), down(c.x + c.w - 1)];
      if (I) { const kg = I.kg, cx = I.cx; Object.assign(I, { slot: s.id, mod: s.mod, kit: true, ord, kind: s.kind, cx: cx + dx, cy: I.cy + down(cx), kg: (a, b) => kg(a - dx, b - down(Math.floor(a - dx))) });
        if (I.x != null) { I.y += down(I.x); I.x += dx; } o.inst.push(I); }
      for (let p = from.parts; p < o.parts.length; p++) { o.parts[p].ord = ord; o.parts[p].slot = s.id; }
      for (let p = from.ctl; p < o.ctl.length; p++) { const c = o.ctl[p], [a, b] = end(c), mid = down(Math.round(c.x + c.w / 2)); // a turned control's box holds all of it
        o.ctl[p] = { ...c, x: c.x + dx, y: c.y + Math.min(a, b), h: Math.min(H - c.y - Math.min(a, b), c.h + Math.abs(a - b)), ...(c.notchY && { notchY: c.notchY.map((y) => y + mid) }), ...(c.cx != null && { cx: c.cx + dx, cy: c.cy + down(Math.round(c.cx)) }) }; }
      for (let p = from.scr; p < o.scr.length; p++) { const c = o.scr[p]; o.scr[p] = { ...c, x: c.x + dx, y: c.y + down(c.x), ...(m && { slope: m }) }; }
      groups.push({ dx, off, w, m, y0: Math.max(0, s.y - 16), y1: Math.min(H, s.y + s.h + 8), parts: [from.parts, o.parts.length], glass: [from.glass, o.glass.length] });
    });
    for (const p of o.parts) p.inst = o.inst.find((i) => i.slot === p.slot) || (p.slot === "range" ? o.inst.find((i) => i.slot === "radar") : null);
    const pics = toCanvases(env, V), screens = makeScreens(o);
    for (const g of groups) { g.parts = o.parts.slice(...g.parts); g.screens = screens.slice(...g.glass); if (!g.off || !(g.parts.length + g.screens.length)) continue;
      g.flat = env.createCanvas(g.w, H); g.fx = g.flat.getContext("2d"); g.fx.imageSmoothingEnabled = false; // a turned part's moving pieces are drawn upright here, then laid on in strips
      g.strips = []; for (let x = 0; x < g.w;) { const d = g.off(x); let n = 1; while (x + n < g.w && g.off(x + n) === d) n++; g.strips.push([x, n, d]); x += n; }
      for (const sc of g.screens) { sc.skew = (u) => g.off(u + sc.x); sc.skewKey = g.m + "/" + g.w + "/" + sc.x + "|"; } }
    built = { k, P: V, pics, parts: o.parts, ctl: o.ctl, scr: o.scr, screens, n: list.length, car: null, groups };
    return { inst: o.inst, on: pics.on, off: pics.off, sol: V.sol, col: V.col, ctl: o.ctl, scr: o.scr, view: true };
  }

  // ---------- the frame loop: moving parts ----------
  function blit(vx, spr, f, x, y, dark) { const img = dark ? spr.off : spr.on; vx.drawImage(img, f * spr.w, 0, spr.w, spr.h, x, y, spr.w, spr.h); }
  const fill = (vx, c, x, y, w = 1, h = 1) => { vx.fillStyle = c; vx.fillRect(x, y, w, h); };
  /** Boot and shut-down phase for a slot: { boot: frames into its window (negative = not yet) } or { off: true } or null. */
  function phase(C, ord) {
    if (C.boot) { const s = (ord / built.n) * C.boot.len * 0.45; return { boot: C.boot.t - s, len: C.boot.len }; }
    if (C.shut) return { shut: C.shut.t, len: C.shut.len, gone: C.shut.t > ((built.n - 1 - ord) / built.n) * C.shut.len * 0.5 };
    return null;
  }
  /** What a lamp shows after power, boot, damage: v unchanged, 0 dark, or the test flash (1). */
  function gate(C, p, v) {
    if (!C.pw) return 0; const i = p.inst, s = i ? C.st(i) : 0; if (s >= 2) return 0;
    const ph = phase(C, p.ord);
    if (ph && ph.boot != null) { if (ph.boot < 0) return 0; if (ph.boot < ph.len * 0.2) return Math.max(1, v === 2 ? 2 : 1) ; }
    if (ph && ph.gone) return 0;
    if (s === 1 && (((C.f >> 2) * 7 + p.ord * 3) % 5) === 0) return 0;
    return v;
  }
  const needleVal = (C, p, v) => { const ph = phase(C, p.ord); if (ph && ph.boot != null) { if (ph.boot < 0) return 0; const t = ph.boot / (ph.len * 0.4); if (t < 1) return t < 0.5 ? t * 2 : 2 - t * 2; } return v; };

  // the built-in pictures, used when the game gives no painter for a screen
  function radarPic(sc, C) {
    const w = sc.w, h = sc.h, PH = C.PH; if (!sc.img) { sc.img = env.createImageData(w, h); sc.pers = new Uint8Array(w * h); sc.blips = []; const r = mulberry(77); for (let k = 0; k < 7; k++) sc.blips.push({ a: r() * 6.28, d: 0.25 + r() * 0.65, foe: k < 2, v: 0 }); }
    const d = sc.img.data, pers = sc.pers, cx = w / 2, cy = h / 2, R = w / 2 - 1, f = C.f, sw = ((f / 120) % 1) * Math.PI * 2 - Math.PI / 2, longR = C.A.range > 0.5;
    if ((f >> 1) % 3 === 0) for (let i = 0; i < pers.length; i++) if (pers[i]) pers[i]--;
    for (let da = 0; da <= 0.11; da += 0.012) { const a = sw - da; for (let s = 0; s <= R; s += 0.7) { const x = Math.round(cx - 0.5 + Math.cos(a) * s), y = Math.round(cy - 0.5 + Math.sin(a) * s); if (x >= 0 && y >= 0 && x < w && y < h) pers[y * w + x] = 4; } }
    const put = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= w || y >= h) return; const o = (y * w + x) * 4; d[o] = c >> 16; d[o + 1] = (c >> 8) & 255; d[o + 2] = c & 255; d[o + 3] = 255; };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = pers[y * w + x]; put(x, y, PH[p]); }
    const rings = longR ? [0.33, 0.66, 0.98] : [0.5, 0.98];
    for (const q of rings) for (let t = 0; t < 6.28; t += 0.9 / (R * q)) put(cx - 0.5 + Math.cos(t) * R * q, cy - 0.5 + Math.sin(t) * R * q, PH[1]);
    for (let s = -R; s <= R; s += 2) { put(cx - 0.5 + s, cy - 0.5, PH[1]); put(cx - 0.5, cy - 0.5 + s, PH[1]); }
    for (const b of sc.blips) { const a = b.a + f * 0.0015 * (b.foe ? 3 : 1), dist = b.d * (longR ? 0.5 : 1) * R, x = cx - 0.5 + Math.cos(a) * dist, y = cy - 0.5 + Math.sin(a) * dist;
      let diff = ((a + Math.PI / 2 - (sw + Math.PI / 2)) % 6.283 + 6.283) % 6.283; if (diff > 6.1 || diff < 0.12) b.v = 60; else if (b.v) b.v--;
      if (b.v) { const c = b.foe ? (b.v > 30 ? 0xff5a48 : 0x9a2a1e) : (b.v > 30 ? PH[4] : PH[3]); put(x, y, c); put(x + 1, y, c); put(x, y + 1, c); put(x + 1, y + 1, c); } }
    put(cx - 1, cy - 2, PH[4]); put(cx - 2, cy, PH[4]); put(cx, cy, PH[4]); put(cx - 1, cy - 1, PH[4]); // you, heading up
    sc.ctx.putImageData(sc.img, 0, 0);
  }
  // A line of writing on a screen is the same pixels every time it is drawn: each (words, colour, size) is kept as a small
  // picture and laid on with one call. Whole-pixel writing only; anything else is drawn the plain way.
  const words = new Map(); let keepWords = true, skewKey = "";
  function wordPic(s, c, sc, at = 0) { // at: the column it starts on, which only matters on a turned screen
    const pts = []; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, whole = true;
    glyphs(s, at, 0, (a, b) => { if (a !== (a | 0) || b !== (b | 0)) whole = false; pts.push(a, b); if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b; }, sc);
    if (!whole || !pts.length) return null;
    const cv = env.createCanvas(x1 - x0 + 1, y1 - y0 + 1), x = cv.getContext("2d"); x.fillStyle = c; for (let k = 0; k < pts.length; k += 2) x.fillRect(pts[k] - x0, pts[k + 1] - y0, 1, 1);
    return { cv, x0: x0 - at, y0 };
  }
  const txt = (x2, s, x, y, c, sc = 1) => {
    if (keepWords && x === (x | 0) && y === (y | 0)) {
      const key = (skew ? skewKey + x + "|" : "") + sc + "|" + c + "|" + s; let w = words.get(key);
      if (w === undefined) { if (words.size > 400) words.clear(); w = wordPic(s, c, sc, skew ? x : 0); words.set(key, w); }
      if (w) { x2.drawImage(w.cv, x + w.x0, y + w.y0); return; }
    }
    x2.fillStyle = c; glyphs(s, x, y, (a, b) => x2.fillRect(a, b, 1, 1), sc);
  };
  function linePic(x2, x0, y0, x1, y1, c) { x2.fillStyle = c; const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0 || 1; for (let k = 0; k <= n; k++) x2.fillRect(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), 1, 1); }
  function targetPic(sc, C) {
    const x2 = sc.ctx, w = sc.w, h = sc.h, P = C.PHc; x2.fillStyle = P[0]; x2.fillRect(0, 0, w, h);
    txt(x2, "TARGET", 2, 2, P[3]); txt(x2, "RNG 1.4", w - 30, h - 7, P[3]);
    const a = C.f * 0.02, cx = w / 2, cy = h / 2 + 2, pts = [[0, -12, 0], [-14, 8, 0], [14, 8, 0], [0, 4, 4], [-5, 10, 0], [5, 10, 0]], E = [[0, 1], [0, 2], [1, 4], [2, 5], [4, 5], [0, 3], [1, 3], [2, 3]];
    const pr = pts.map(([x, y, z]) => [cx + x * Math.cos(a) - z * Math.sin(a), cy + y * 0.9 + (x * Math.sin(a) + z * Math.cos(a)) * 0.3]);
    for (const [i, j] of E) linePic(x2, pr[i][0], pr[i][1], pr[j][0], pr[j][1], P[3]);
    x2.fillStyle = P[4]; for (const [x, y] of [[cx - 18, cy - 15], [cx + 15, cy - 15], [cx - 18, cy + 12], [cx + 15, cy + 12]]) x2.fillRect(x, y, 4, 1);
  }
  const SHORT = { scanner: "SCAN", cpu: "CPU", power_core: "PWR", engine: "ENG", weapon: "WPN", cooling: "COOL", mining_laser: "MINE", navigation: "NAV", cargo: "CARGO", beam_weapon: "BEAM" };
  function ownPic(sc, C) {
    const x2 = sc.ctx, w = sc.w, h = sc.h, P = C.PHc; x2.fillStyle = P[0]; x2.fillRect(0, 0, w, h);
    txt(x2, "SYSTEMS", 2, 2, P[3]);
    MODULES.filter((m) => m !== "ownship").forEach((m, k) => { const x = 2 + (k % 2) * 34, y = 9 + ((k / 2) | 0) * 7, s = C.modLevel(m);
      txt(x2, SHORT[m], x, y, s < 0 ? P[1] : P[3]); x2.fillStyle = s < 0 ? P[1] : s === 0 ? "#3cdc64" : s === 1 ? ((C.f >> 4) & 1 ? "#ffb030" : P[1]) : "#ff3a2a"; if (!skew) x2.fillRect(x + 22, y, 8, 5); else for (let k = 0; k < 8; k++) x2.fillRect(x + 22 + k, y + skew(x + 22) - skew(x + 22 + k), 1, 5); }); // on a turned screen a lamp moves down whole, as a letter does
  }
  function weaponsPic(sc, C) {
    const x2 = sc.ctx, w = sc.w, h = sc.h, P = C.PHc; x2.fillStyle = P[0]; x2.fillRect(0, 0, w, h);
    const sel = armNames()[Math.round(C.A.selector) & 3], armed = C.A.arm > 0.5;
    txt(x2, sel, 2, 2, P[4]); txt(x2, armed ? "ARM" : "SAFE", w - (armed ? 13 : 17), 2, armed ? "#ff5a48" : P[2]);
    const v = C.R.weapon ?? ((C.f % 240) / 240); for (let b = 0; b < 8; b++) { x2.fillStyle = b / 8 < v ? P[3] : P[1]; x2.fillRect(2 + b * 4, 10, 3, 5); }
    txt(x2, "RDY", 2, 16, v > 0.95 ? P[4] : P[1]);
  }
  const PICS = { radar: radarPic, target: targetPic, ownship: ownPic, weapons: weaponsPic };

  // ---------- the car's screens: its approved pictures, alive (car.cjs draws them still; these are the same pixels) ----------
  const CP = [0x061006, 0x0e2612, 0x1b4d24, 0x35a85a, 0x9cf5ae], CP_BG = 0x050c06; // the car's phosphor
  /** Paint a car screen pixel by pixel in the car's own coordinates: col(x, y) gives a colour or null. */
  function carPaint(sc, col) {
    if (!sc.img) sc.img = env.createImageData(sc.w, sc.h);
    const d = sc.img.data, { x0, y0, m } = sc.car;
    for (let b = 0; b < sc.h; b++) for (let a = 0; a < sc.w; a++) { const o = (b * sc.w + a) * 4; if (!m[b * sc.w + a]) { d[o + 3] = 0; continue; }
      const c = col(x0 + a, y0 + b); d[o] = c >> 16; d[o + 1] = (c >> 8) & 255; d[o + 2] = c & 255; d[o + 3] = 255; }
    sc.ctx.putImageData(sc.img, 0, 0);
  }
  const tubeCentre = (sc) => [Math.round(sc.car.x0 + sc.w / 2), Math.round(sc.car.y0 + sc.h / 2)];
  function carRadar(sc, C) { // range rings, a sweep that fades behind itself, three contacts; LONG range draws them closer
    const [cx, cy] = tubeCentre(sc), longR = C.A.range > 0.5, rings = longR ? [6, 12, 18] : [9, 18], turn = (((C.f / 120) % 1) * Math.PI * 2);
    const dots = new Map(), dot = (x, y, c) => dots.set(x + "," + y, c);
    for (const [bx, by] of [[10, -8], [-13, 5], [4, 14]]) { const x = cx + (longR ? Math.round(bx / 2) : bx), y = cy + (longR ? Math.round(by / 2) : by); dot(x, y, CP[4]); dot(x + 1, y, CP[3]); dot(x, y + 1, CP[3]); }
    dot(cx, cy, CP[4]);
    carPaint(sc, (x, y) => {
      const k = dots.get(x + "," + y); if (k != null) return k;
      const d = hyp(x + 0.5 - cx, y + 0.5 - cy), a = Math.atan2(y + 0.5 - cy, x + 0.5 - cx), sweep = (a + Math.PI * 4 - 0.6 + turn) % (Math.PI * 2);
      if (rings.some((q) => Math.abs(d - q) < 0.5)) return CP[2];
      if (Math.abs(x + 0.5 - cx) < 0.5 || Math.abs(y + 0.5 - cy) < 0.5) return d < 20 ? CP[1] : CP[0];
      if (sweep < 0.7 && d < 20) return sweep < 0.1 ? CP[4] : sweep < 0.3 ? CP[3] : sweep < 0.5 || (x + y) & 1 ? CP[2] : CP[1];
      return d < 20 ? CP[1] : CP[0];
    });
  }
  /** A pillar scope: the tube's grain, then marks at offsets from its centre (a Map "dx,dy" -> colour). */
  function carScope(sc, marks) {
    const [cx, cy] = tubeCentre(sc), r = 14;
    carPaint(sc, (x, y) => { const k = marks.get((x - cx) + "," + (y - cy)); if (k != null) return k; return hyp(x + 0.5 - cx, y + 0.5 - cy) > r - 4.5 ? CP[0] : (x + y) % 9 === 0 ? CP[1] : CP_BG; });
  }
  function carTarget(sc) { // a wire ship in the brackets, a range bar under it
    if (sc.marks) return carScope(sc, sc.marks);
    const m = new Map(), P = (x, y, c = CP[3]) => m.set(x + "," + y, c);
    for (const [bx, by] of [[-7, -6], [7, -6], [-7, 5], [7, 5]]) { P(bx, by, CP[2]); P(bx - Math.sign(bx), by, CP[2]); P(bx, by - Math.sign(by), CP[2]); }
    for (let k = 0; k <= 4; k++) { P(-k, -3 + k); P(k, -3 + k); } for (let k = -4; k <= 4; k++) P(k, 2, CP[2]); P(0, -4, CP[4]);
    for (let k = -5; k <= 1; k++) P(k, 7, CP[2]);
    sc.marks = m; carScope(sc, m);
  }
  const OWN_SPOTS = [[-6, -5, "weapon"], [6, -5, "scanner"], [-6, 5, "engine"], [6, 5, "power_core"]];
  function carOwn(sc, C) { // the car from above; each corner lights by the state of a module: green, amber blinking, red, dim when not fitted
    const m = new Map(), P = (x, y, c = CP[3]) => m.set(x + "," + y, c);
    for (let y = -8; y <= 8; y++) for (let x = -4; x <= 4; x++) { const edge = Math.abs(x) === 4 || Math.abs(y) === 8; if (edge && !(Math.abs(x) === 4 && Math.abs(y) === 8)) P(x, y, CP[2]); }
    for (let x = -3; x <= 3; x++) { P(x, -2, CP[2]); P(x, 4, CP[2]); } P(0, -5, CP[3]); P(0, -6, CP[3]);
    for (const [x, y, mod] of OWN_SPOTS) { const s = C.modLevel(mod), c = s < 0 ? CP[1] : s === 0 ? CP[3] : s === 1 ? ((C.f >> 4) & 1 ? 0xffb030 : CP[1]) : 0xff3a2a; P(x, y, c); P(x, y + 1, c); }
    carScope(sc, m);
  }
  function carWeapons(sc, C) { // the slot: a charge bar filling as the weapon readies
    const v = clamp01(C.R.weapon ?? ((C.f % 240) / 240)), n = Math.round(v * sc.w);
    carPaint(sc, (x) => (x - sc.car.x0 < n ? (x % 6 === 0 ? CP[4] : CP[3]) : CP[x % 6 === 0 ? 1 : 0]));
  }
  const CAR_PICS = { radar: carRadar, target: carTarget, ownship: carOwn, weapons: carWeapons };

  // ---------- the car's needles, lamps and caution tiles: a frame from each row, then the lid ----------
  const LAMP_KEY = { mine: "mining" };
  /** The frame a control's part shows: where the control is (mechanical, with or without power). */
  function ctlFrame(C, f) {
    const A = C.A, n = f.n - 1, r = (v, top = n) => Math.max(0, Math.min(top, Math.round(v)));
    if (f.id === "wheel") return r(((A.stick ?? 0) + 1) * n / 2);
    if (f.id === "shifter") return r((A.throttle ?? 0) * 4);
    if (f.id === "gear" || f.id === "selector") return r(A[f.key] ?? 0);
    if (f.id === "wipers") return r(C.wipe * n);
    return r(clamp01(A[f.key] ?? 0) * n);
  }
  function carValue(C, f) {
    if (!f.slot) return ctlFrame(C, f);
    const i = f.inst, s = i ? C.st(i) : 2, live = C.pw && s < 2;
    if (f.n === 3) { // a lamp or a caution tile: dark, lit, amber (red for a caution)
      if (!i) return 0;
      if (f.slot === "caution") { const v = gate(C, f, C.caution(f.key)); return v === 2 && C.boot == null && (C.f >> 4) & 1 ? 0 : v; }
      return Math.min(2, gate(C, f, C.lamp(LAMP_KEY[f.id] || f.key)) | 0);
    }
    if (f.h0 != null) { // the compass: it turns to the heading, and holds where it was when the dial dies
      const want = (C.R.heading ?? 58.5 + 25 * Math.sin(C.f * 0.003)) + (s === 1 && live ? (C.rnd() - 0.5) * 24 : 0);
      if (live) { f.hd ??= want; f.hd += ((((want - f.hd) % 360) + 540) % 360 - 180) * 0.1; }
      const a = ((f.hd ?? 58.5) * Math.PI) / 180 - Math.PI / 2 - f.h0, t = (((a / (Math.PI * 2)) % 1) + 1) % 1;
      return Math.round(t * f.n) % f.n;
    }
    const base = live ? needleVal(C, f, C.value(f.key, i)) : 0; // a needle: it rests at zero without power
    f.v += ((i && i.stuck != null ? i.stuck : base) - f.v) * 0.12;
    return Math.round(clamp01(f.v + (s === 1 && live ? (C.rnd() - 0.5) * 0.08 : 0)) * (f.n - 1));
  }
  /** The unlit sheet, made from the lit one as car.cjs darkens the unlit cabin (opaque pixels only). */
  function darkSheet(img) {
    const c = env.createCanvas(img.width, img.height), x = c.getContext("2d"); x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, img.width, img.height), p = d.data;
    for (let o = 0; o < p.length; o += 4) if (p[o + 3] === 255) { p[o] = Math.round(p[o] * 0.45 + 3); p[o + 1] = Math.round(p[o + 1] * 0.48 + 5); p[o + 2] = Math.round(p[o + 2] * 0.58 + 12); }
    x.putImageData(d, 0, 0); return c;
  }
  function carFrames(vx, C, list, lit) { // lit: outside the cabin, so the cabin's lights going out leave it as it is
    const art = C.art; if (!art || !art.live) return;
    const dark = C.dark && !lit; if (dark && !art.live.off) art.live.off = darkSheet(art.live.on);
    const sheet = dark ? art.live.off : art.live.on;
    for (const f of list) { const k = carValue(C, f); vx.drawImage(sheet, k * f.w, f.sy, f.w, f.h, f.x, f.y, f.w, f.h); }
  }
  const drawCar = (vx, C) => carFrames(vx, C, built.car.frames);
  /** What stands in front of the car's live parts, then the visors, the gear lever and the wheel: laid after the
   *  instruments' damage, so soot and cracks stay on the dash behind them. */
  function drawTop(vx, C) {
    if (!built || !built.car || !C.art) return;
    const lid = C.art.lid, L = built.car.lid;
    if (lid && lid.on) { if (C.dark && !lid.off) lid.off = darkSheet(lid.on); vx.drawImage(C.dark ? lid.off : lid.on, L.x, L.y); }
    carFrames(vx, C, built.car.top);
  }
  /** The car's wipers, outside the glass: lit as the hood under them is. */
  function drawOut(vx, C) { if (built && built.car && C.art) carFrames(vx, C, built.car.out, true); }

  /** Draw every moving part. C: frame context from the engine. */
  function draw(vx, C) {
    if (!built) return;
    keepWords = C.keep !== false;
    if (!built.groups) { drawParts(vx, C, built.screens, built.parts); return; }
    for (const g of built.groups) { // a wrapped dash: part by part, the turned ones in strips
      if (!(g.parts.length + g.screens.length)) continue;
      if (!g.off) { vx.save(); vx.translate(g.dx, 0); drawParts(vx, C, g.screens, g.parts); vx.restore(); continue; }
      const h = g.y1 - g.y0; g.fx.clearRect(0, 0, g.w, H); drawParts(g.fx, C, g.screens, g.parts);
      for (const [x, n, d] of g.strips) vx.drawImage(g.flat, x, g.y0, n, h, x + g.dx, g.y0 + d, n, h);
    }
  }
  function drawParts(vx, C, screens, parts) {
    const dark = C.dark, A = C.A;
    // screens (repainted at 30 Hz, laid on 1:1)
    for (const sc of screens) {
      const i = sc.inst, s = i ? C.st(i) : 0; if (!C.pw || s >= 2) continue;
      const ph = phase(C, i ? i.ord : 0); let band = 1, wide = 1;
      if (ph && ph.boot != null) { if (ph.boot < 0) continue; band = clamp01(ph.boot / (ph.len * 0.15)); }
      if (ph && ph.shut != null) { const t = ph.shut / (ph.len * 0.5); band = t < 1 ? 1 - t : 0; wide = t < 1 ? 1 : Math.max(0, 1 - (t - 1) * 2); if (wide <= 0) continue; }
      if (C.f % 2 === 0 || !sc.drawn) { sc.drawn = true;
        const x2 = sc.ctx, custom = C.screens[sc.id];
        x2.globalCompositeOperation = "source-over";
        if (custom) { x2.clearRect(0, 0, sc.w, sc.h); x2.save(); custom(x2, sc.w, sc.h, C.info(sc.id)); x2.restore(); } else { skew = sc.skew || null; if (skew) skewKey = sc.skewKey; try { (sc.car ? CAR_PICS : PICS)[sc.id](sc, C); } finally { skew = null; } }
        if (s === 1) { // malfunctioning: torn lines and snow, now and then a dropout
          if (C.rnd() < 0.08) { x2.fillStyle = C.PHc[0]; x2.fillRect(0, 0, sc.w, sc.h); }
          const ty = (C.rnd() * sc.h) | 0; x2.fillStyle = C.PHc[4]; x2.fillRect(0, ty, sc.w, 1);
          x2.fillStyle = "#e8f0e8"; for (let k = 0; k < 14; k++) x2.fillRect((C.rnd() * sc.w) | 0, (C.rnd() * sc.h) | 0, 1, 1);
        }
        if (sc.mask) { x2.globalCompositeOperation = "destination-in"; x2.drawImage(sc.mask, 0, 0); x2.globalCompositeOperation = "source-over"; }
      }
      if (band >= 1) vx.drawImage(sc.c, sc.x, sc.y);
      else { // rolling in (or out): a bright line opening from the middle
        const hh = Math.max(1, Math.round(sc.h * band)), y0 = Math.round((sc.h - hh) / 2), ww = Math.max(2, Math.round(sc.w * wide)), x0 = Math.round((sc.w - ww) / 2);
        if (hh > 2) vx.drawImage(sc.c, x0, y0, ww, hh, sc.x + x0, sc.y + y0, ww, hh);
        vx.fillStyle = C.PHc[4]; vx.fillRect(sc.x + x0, sc.y + y0, ww, 1); if (hh > 1) vx.fillRect(sc.x + x0, sc.y + y0 + hh - 1, ww, 1);
      }
      if (sc.glare) vx.drawImage(sc.glare, sc.x, sc.y);
    }
    if (built.car) drawCar(vx, C);
    for (const p of parts) {
      const i = p.inst, s = i ? C.st(i) : 0, live = C.pw && s < 2;
      if (p.k === "toggle") { const v = A[p.key] ?? 0, spr = SPR[p.spr], f = Math.round(clamp01(v) * (spr.n - 1)); blit(vx, spr, f, p.x - spr.ox, p.y - spr.oy, dark); }
      else if (p.k === "guard") { const v = A[p.key] ?? 0, spr = SPR[p.spr], f = Math.round(clamp01(v) * (spr.n - 1)); blit(vx, spr, f, p.x - spr.ox, p.y - spr.oy, dark); }
      else if (p.k === "knob") { const v = A[p.key] ?? 0, k0 = Math.floor(v), k1 = Math.min(p.ang.length - 1, k0 + 1), a = p.ang[Math.max(0, k0)] + (p.ang[k1] - p.ang[Math.max(0, k0)]) * (v - k0), spr = SPR[p.spr];
        const f = ((Math.round(((a % 360) + 360) % 360 / 360 * spr.n)) % spr.n); blit(vx, spr, f, p.x - spr.ox, p.y - spr.oy, dark); }
      else if (p.k === "lever") { const v = clamp01((A.throttle ?? 0) / 3) * 3, k0 = Math.min(2, Math.floor(v)), y = p.notchY[k0] + (p.notchY[k0 + 1] - p.notchY[k0]) * (v - k0);
        const img = dark ? SPR.handle.off : SPR.handle.on; vx.drawImage(img, p.x - (p.dx ?? 5), Math.round(y) - 3); }
      else if (p.k === "stick") { const spr = SPR.stick, f = Math.round((clamp01(((A.stick ?? 0) + 1) / 2)) * (spr.n - 1)); blit(vx, spr, f, p.x, p.y, dark); }
      else if (p.k === "needle") { const spr = SPR[p.spr], base = live ? C.value(p.key, i) : 0, v = live ? needleVal(C, p, base) : 0;
        if (i) { i.v ??= 0; i.v += ((i.stuck ?? v) - i.v) * 0.12; } const vv = clamp01((i ? i.v : v) + (s === 1 && live ? (C.rnd() - 0.5) * 0.08 : 0));
        if (s >= 2) { fill(vx, css(st.S[4]), p.x - 1, p.y + 2, 3, 1); continue; }
        const a = (p.a0 + (p.a1 - p.a0) * vv), f = Math.round((((a % 360) + 360) % 360) / 360 * spr.n) % spr.n; blit(vx, spr, f, p.x - spr.ox, p.y - spr.oy, dark); }
      else if (p.k === "lamp") { const v = gate(C, p, C.lamp(p.key)); if (!v) continue;
        const col = p.col === "w" ? (v === 2 ? "a" : "g") : p.col; vx.drawImage(litLamp(col, p.n || 4), p.x, p.y); }
      else if (p.k === "caution") { for (const t of p.tiles) { const v = gate(C, p, C.caution(t.t)); if (!v) continue; if (v === 2 && C.boot == null && (C.f >> 4) & 1) continue; vx.drawImage(SPR.ann[t.t][v === 2 ? 1 : 0], t.x, t.y); } }
      else if (p.k === "tube") { if (!live) continue; const ph = phase(C, p.ord); let v = C.value("cooling", i); if (ph && ph.boot != null) v = needleVal(C, p, v); if (ph && ph.gone) continue;
        for (let k = 0; k < p.h; k++) { const t = k / p.h; if (t < 1 - v) continue; fill(vx, t < 0.3 ? "#ff3a2a" : t < 0.5 ? "#ffb030" : "#4ab0ff", p.x + 1, p.y + k, 2, 1); fill(vx, t < 0.3 ? "#ff8070" : "#8fd0ff", p.x + 1, p.y + k, 1, 1); }
        if (s === 1 && C.rnd() < 0.3) fill(vx, "#ffffff", p.x + 1, p.y + ((C.rnd() * p.h) | 0)); }
      else if (p.k === "ball") drawBall(vx, C, p, i, s, live);
      else if (p.k === "bars") { if (!live) continue; const ph = phase(C, p.ord); if (ph && ph.gone) continue; const rpm = needleVal(C, p, C.value("rpm", i)), dv = C.R.drives;
        for (let k = 0; k < p.n; k++) { const v = clamp01(Array.isArray(dv) && dv[k] != null ? dv[k] : rpm * DRIVE_SHARE[k]), n = Math.round(v * p.h) + (s === 1 && C.rnd() < 0.3 ? 1 : 0);
          for (let q = 0; q < n && q < p.h; q++) fill(vx, q === n - 1 ? C.PHc[4] : (p.h - 1 - q) % 4 === 3 ? C.PHc[2] : C.PHc[3], p.x + k * 3, p.y + p.h - 1 - q, 2, 1); } }
    }
  }
  const DRIVE_SHARE = [1, 0.84, 0.84, 0.92]; // her one big drive, the two small ones, the one on the outrigger
  const BALL_SKY = [0x2a5ca8, 0x3c74c4, 0x5a8ed8], BALL_GND = [0x6a4422, 0x80542a, 0x4a2e16], BALL_GND_UP = BALL_GND.slice().reverse();
  function drawBall(vx, C, p, i, s, live) {
    if (!p.c) { p.c = env.createCanvas(p.r * 2, p.r * 2); p.cx = p.c.getContext("2d"); p.img = env.createImageData(p.r * 2, p.r * 2); p.a = 0; p.pp = 0; }
    const ph = phase(C, p.ord), on = live && !(ph && ph.boot != null && ph.boot < 0) && !(ph && ph.gone);
    if (on) { p.a += ((C.R.roll ?? 0.28 * Math.sin(C.f * 0.004)) - p.a) * 0.05; p.pp += ((C.R.pitch ?? 3 * Math.sin(C.f * 0.0031)) - p.pp) * 0.05; }
    if (C.f % 2 === 0 || !p.drawn || p.wasDark !== C.dark) { p.drawn = true; p.wasDark = C.dark;
      const a = p.a + (s === 1 && on ? (C.rnd() - 0.5) * 0.25 : 0), ca = Math.cos(a), sa = Math.sin(a), d = p.img.data, r = p.r, off = C.dark;
      const SKY = BALL_SKY, GND = BALL_GND, LINE = 0xe8f0ff;
      for (let y = 0; y < r * 2; y++) for (let x = 0; x < r * 2; x++) {
        const px = x + 0.5 - r, py = y + 0.5 - r, dd = hyp(px, py), o = (y * r * 2 + x) * 4; if (dd > r) { d[o + 3] = 0; continue; }
        const sv = (py - p.pp) * ca - px * sa, lit = (px * LV[0] + py * LV[1]) / r; // a sphere: lit at its top left
        let c = Math.abs(sv) < 0.6 ? LINE : sv > 0 ? pick(BALL_GND_UP, 0.5 + lit * 0.5, x, y) : pick(SKY, 0.5 + lit * 0.5, x, y);
        if (sv < 0 && Math.abs(sv) % 4 < 0.6) c = SKY[2]; if (sv > 0 && Math.abs(sv) % 4 < 0.6) c = GND[1];
        if (dd > r - 1) c = mixc(c, 0, 0.5);
        if (off || !on) c = off ? offColour(c, 0) : mixc(c, 0x101420, 0.55);
        d[o] = c >> 16; d[o + 1] = (c >> 8) & 255; d[o + 2] = c & 255; d[o + 3] = 255;
      }
      p.cx.putImageData(p.img, 0, 0);
    }
    vx.drawImage(p.c, p.x - p.r, p.y - p.r);
    if (on) { const k = "#ffb030"; for (const dx of [-5, -4, -3, 3, 4, 5]) fill(vx, k, p.x + dx, p.y); fill(vx, k, p.x, p.y + 1); fill(vx, k, p.x - 1, p.y); // the little aircraft
      const [tx, ty, tw, th] = p.tape, hd = C.R.heading != null ? (C.R.heading / 360) * 48 : C.f * 0.15, ink = C.PHc[3];
      for (let x = 0; x < tw; x++) { const q = ((x + hd) | 0); if (q % 4 === 0) { fill(vx, ink, tx + x, ty + th - 2); if (q % 12 === 0) fill(vx, ink, tx + x, ty + th - 3); } }
      fill(vx, C.PHc[4], tx + (tw >> 1), ty + 1); fill(vx, C.PHc[4], tx + (tw >> 1), ty + 2); }
    for (const [lx, ly, c] of p.lamps) { const v = gate(C, p, c === "g" ? 1 : (s === 1 ? 1 : 0)); if (v) vx.drawImage(litLamp(c), lx, ly); }
  }

  /** Paint the housings again (make builds them) and keep every moving part and screen of the kit that is up. */
  function repaint(make) { const was = built, kb = make(); if (was) built = { ...was, P: built.P, pics: built.pics }; return kb; }
  return { build, buildWrap, draw, drawTop, drawOut, setArms, repaint, get built() { return built; }, get style() { return st; } };
}
