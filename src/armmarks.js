// The marks of the newer hits, on glass and on the frame: plasma (molten, magenta), arc (electricity branching over it), flame
// (soot, and fire licking at it) and flak (a peppering). An EMP leaves none. Each is drawn from its own seed (r), through the
// engine's own pens: G paints glass, M the frame, and both keep to it.
import { MARK_VARIANTS, STEEL } from "./data.js";

const PLASMA = ["#ffe1ff", "#eb78ff", "#7a28b4"], ARC = ["#f0f8ff", "#78beff", "#2c5cc0"], FIRE = ["#fff2b0", "#ff9632", "#b03414"];
const SOOT = [14, 11, 11], TAU = Math.PI * 2;
/** How long fire licks at a flame's mark, in frames. */
const LICK_FRAMES = 110;

/** bare(x, y): the frame, with nothing of the console in front of it. */
export function createArmMarks({ G, M, dots, line, BAYER, choose, markA, crack, heatChecks, hole, frameHole, onGlass, bare, CR, CS, CHIP, DARK }) {
  const dith = (x, y, v) => (BAYER[y & 3][x & 3] + 0.5) / 16 < v;
  /** A pool of molten stuff R wide: w paints it, c its colours [core, melt, rim, stain]; what glows goes on m.glow. */
  function pool(m, r, w, cx, cy, R, c) {
    const e = Math.ceil(R * 1.8), s = m.seed % 97;
    for (let j = -e; j <= e; j++) for (let i = -e; i <= e; i++) { const a = Math.atan2(j, i), d = Math.hypot(i, j) / (R * (0.88 + 0.13 * Math.sin(a * 3 + s) + 0.08 * Math.sin(a * 7 - s))), X = Math.round(cx + i), Y = Math.round(cy + j);
      if (d < 0.5) { w(X, Y, r() < 0.16 ? c[2] : c[0]); m.glow.push([X, Y, d * 0.5]); }
      else if (d < 0.82) { w(X, Y, r() < 0.15 ? c[2] : c[1]); m.glow.push([X, Y, d * 0.7]); }
      else if (d < 1.02) { w(X, Y, i + j < 0 ? c[2] : c[0]); m.glow.push([X, Y, 0.62]); }
      else if (d < 1.75 && dith(X, Y, 0.75 * (1.75 - d))) w(X, Y, c[3]); }
  }
  /** It runs: a bead of it L long down from (x, y). */
  function run(m, r, w, x, y, L, c) {
    let X = Math.round(x); for (let k = 0; k < L; k++) { const Y = Math.round(y) + k; if (r() < 0.1) X += r() < 0.5 ? -1 : 1; w(X, Y, c[1]); w(X + 1, Y, c[0]); if (r() < 0.3) w(X - 1, Y, c[2]); m.glow.push([X, Y, 0.15 + 0.4 * (k / L)]); }
    const Y = Math.round(y) + Math.round(L); for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 0], [2, 0], [0, 2]]) { w(X + i, Y + j, i + j < 1 ? c[2] : c[0]); m.glow.push([X + i, Y + j, 0.3]); }
  }
  function plasma(m, r, w, c, v) {
    m.glow = []; const a = markA(m);
    if (v === "splash") { // it burst: a pool, and gobs thrown out of it with a tail each
      const R = 6 + r() * 2.5, n = 8 + (r() * 5 | 0); pool(m, r, w, m.x, m.y, R, c);
      for (let k = 0; k < n; k++) { const t = (k / n) * TAU + r() * 0.6, d = R + 4 + r() * 13, ct = Math.cos(t), st = Math.sin(t); for (let q = R + 1; q < d; q += 1) if (r() < 0.55) { const X = Math.round(m.x + ct * q), Y = Math.round(m.y + st * q); w(X, Y, c[1]); m.glow.push([X, Y, 0.5]); } pool(m, r, w, m.x + ct * d, m.y + st * d, 1.3 + r() * 1.5, c); }
      for (let k = 0; k < 2; k++) run(m, r, w, m.x + (r() - 0.5) * R * 1.4, m.y + R * 0.7, 5 + r() * 8, c);
    } else if (v === "run") { // it stuck and ran: long drips out of it
      const R = 5 + r() * 2; pool(m, r, w, m.x, m.y, R, c); const n = 4 + (r() * 2 | 0); for (let k = 0; k < n; k++) run(m, r, w, m.x - R + ((k + 0.5) / n) * R * 2, m.y + R * 0.6, 8 + r() * 26, c);
    } else { // trench: it ploughed along the way it came
      const L = 9 + r() * 9; for (let k = -2; k <= 2; k++) pool(m, r, w, m.x + Math.cos(a) * L * k * 0.5, m.y + Math.sin(a) * L * k * 0.5, 5.2 - Math.abs(k) * 1.2 + r(), c); for (let k = 0; k < 3; k++) run(m, r, w, m.x + (r() - 0.5) * L * 1.6, m.y + 3, 4 + r() * 12, c);
    }
  }
  /** Lightning's figure: a path that wanders and splits, thinner each time. ink(x, y, depth). */
  function tree(r, x, y, a, len, depth, ink, stop) {
    for (let k = 0; k < len; k++) { if (k % 3 === 0) a += (r() - 0.5) * 1.3; x += Math.cos(a); y += Math.sin(a); if (!stop(Math.round(x), Math.round(y))) return; ink(Math.round(x), Math.round(y), depth);
      if (depth < 3 && k > 2 && r() < 0.13) tree(r, x, y, a + (r() < 0.5 ? -1 : 1) * (0.45 + r() * 0.6), len * (0.3 + r() * 0.35), depth + 1, ink, stop); }
  }
  function arc(m, r, v, ink, stop) {
    m.glow = []; const a = markA(m), had = new Set(), put = (x, y, d) => { ink(x, y, d); const k = y * 4096 + x; if (!had.has(k)) { had.add(k); m.glow.push([x, y, 0.08 + d * 0.16]); } };
    if (v === "star") { const n = 6 + (r() * 3 | 0); for (let k = 0; k < n; k++) tree(r, m.x, m.y, (k / n) * TAU + r() * 0.5, 14 + r() * 16, 1, put, stop); }
    else if (v === "tree") for (let k = 0; k < 4; k++) tree(r, m.x, m.y, a + (k - 1.5) * 0.45 + (r() - 0.5) * 0.3, 26 + r() * 24, 0, put, stop);
    else for (const s of [0, Math.PI]) { tree(r, m.x, m.y, a + s, 34 + r() * 22, 0, put, stop); tree(r, m.x, m.y, a + s + (r() - 0.5) * 1.6, 12 + r() * 12, 1, put, stop); } // crawl: along the glass both ways
  }
  /** Soot fanning up from (x, y): half w wide at its foot, h tall, blown sideways a little; w paints it. Flames lick along its foot. */
  function plume(m, r, pen, x, y, w, h, f = 1) {
    const s = r() * 6, lean = (r() - 0.5) * 0.3; x = Math.round(x); y = Math.round(y);
    for (let j = -Math.ceil(h); j <= w * 0.4; j++) { const u = j < 0 ? -j / h : 0, half = j < 0 ? w * (1 - u ** 2.2) * (0.85 + 0.25 * Math.sin(j * 0.32 + s)) : w * Math.sqrt(Math.max(0, 1 - (j / (w * 0.4)) ** 2));
      for (let i = -Math.ceil(half); i <= half; i++) { const X = x + i + Math.round(lean * -j), Y = y + j, dn = (1 - Math.abs(i) / (half + 0.5)) * 1.5, v = Math.min(1, dn) * (1 - u * 0.85) * 1.1 * f; if (dith(X, Y, v)) pen(X, Y, v > 0.42 ? [...SOOT, v > 0.75 ? 232 : 190] : [78, 70, 66, 120]); } } // black at its heart, ash at its edge: it shows on a dark sky too
    m.lick.push(...Array.from({ length: Math.max(1, Math.round(w / 3.5)) }, (_, k, n = Math.max(1, Math.round(w / 3.5))) => [x - w * 0.75 + ((k + 0.5) / n) * w * 1.5, y + 1 + r() * 2, h * (0.3 + r() * 0.3), 1.6 + r() * 1.6, r() * 6]));
  }
  function flame(m, r, pen, v) {
    m.glow = []; m.lick = [];
    if (v === "plume") plume(m, r, pen, m.x, m.y, 8 + r() * 4, 30 + r() * 14);
    else if (v === "licks") { const n = 3 + (r() * 2 | 0); for (let k = 0; k < n; k++) plume(m, r, pen, m.x + (k - (n - 1) / 2) * (8 + r() * 3), m.y + r() * 5, 3.5 + r() * 2, 16 + r() * 24); }
    else { plume(m, r, pen, m.x, m.y, 19 + r() * 7, 13 + r() * 6); plume(m, r, pen, m.x + (r() - 0.5) * 14, m.y, 7, 24 + r() * 8, 0.8); } // wash: it rolled over it, wide and low
  }
  /** Where a burst's n pits fall: round it, in a swath along the way it came, or close in. */
  const spread = (m, r, v, n, R) => Array.from({ length: n }, () => { const t = r() * TAU, d = Math.sqrt(r()) * R, a = markA(m); let x = Math.cos(t) * d, y = Math.sin(t) * d; if (v === "swath") { x *= 1.6; y *= 0.42; } else if (v === "close") { x *= 0.55; y *= 0.55; } return v === "swath" ? [m.x + x * Math.cos(a) - y * Math.sin(a), m.y + x * Math.sin(a) + y * Math.cos(a)] : [m.x + x, m.y + y]; });

  const GP = [[72, 26, 84, 238], [186, 112, 204, 222], [248, 214, 255, 235], [150, 50, 178, 120]], MP = [[22, 10, 26, 255], [112, 62, 126, 255], [206, 160, 214, 255], [104, 44, 122, 190]];
  const pick = (r, where, type, m) => choose(r, MARK_VARIANTS[where][type], m.v);
  const glass = {
    plasma(m, r) { const v = pick(r, "glass", "plasma", m); plasma(m, r, G, GP, v); heatChecks(m.x, m.y, 8, 6, r); },
    arc(m, r) { const v = pick(r, "glass", "arc", m); // frosted veins in the glass, white where they started, a burnt pit in the middle
      arc(m, r, v, (x, y, d) => { G(x, y, [[255, 255, 255, 250], [226, 240, 255, 225], [170, 206, 250, 180], [140, 180, 236, 130]][d]); if (d < 2) G(x + 1, y + 1, [70, 110, 190, 90]); }, onGlass);
      for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const d = Math.hypot(i, j), X = m.x + i | 0, Y = m.y + j | 0; if (d < 1.5) G(X, Y, [18, 20, 34, 235]); else if (d < 2.6) G(X, Y, CHIP); else if (d < 4.4 && dith(X, Y, 0.5)) G(X, Y, [200, 220, 250, 150]); } },
    flame(m, r) { flame(m, r, G, pick(r, "glass", "flame", m)); heatChecks(m.x, m.y, 4, 4, r); },
    flak(m, r) { const v = pick(r, "glass", "flak", m), pts = spread(m, r, v, 26 + (r() * 11 | 0), 24 + r() * 8);
      pts.forEach(([x, y], k) => { x = Math.round(x); y = Math.round(y); const big = k % 9 === 0;
        for (let q = 0; q < (big ? 3 : 0); q++) crack(x, y, r() * TAU, 3 + r() * 5, false, r);
        if (big) hole(x, y, 0.6, r); else { G(x, y, [10, 10, 16, 235]); G(x + 1, y, r() < 0.5 ? CHIP : CR); G(x, y - 1, CHIP); G(x - 1, y, CR); G(x + 1, y + 1, [24, 24, 32, 170]); if (r() < 0.5) G(x, y + 1, CS); }
        if (r() < 0.5) G(x + (r() - 0.5) * 8, y + (r() - 0.5) * 8, [...SOOT, 150]); }); },
  };
  const keep = (m) => { m.glow = m.glow.filter(([x, y]) => bare(x, y)); }; // what glows on the frame is the frame, not the pane beside it
  const frame = {
    plasma(m, r) { plasma(m, r, M, MP, pick(r, "frame", "plasma", m)); keep(m); },
    arc(m, r) { arc(m, r, pick(r, "frame", "arc", m), (x, y, d) => { M(x, y, d < 2 ? [12, 12, 20, 255] : [30, 32, 48, 230]); if (d < 3) { M(x - 1, y - 1, [86, 116, 186, 200]); M(x + 1, y + 1, [48, 62, 112, 170]); } }, () => true); keep(m); frameHole(m.x, m.y, 0.6, r); },
    flame(m, r) { const v = pick(r, "frame", "flame", m); flame(m, r, M, v); for (let k = 0; k < 9; k++) { const x = m.x + (r() - 0.5) * 16, y = m.y - r() * 10; M(x, y, STEEL[3]); M(x + 1, y + 1, STEEL[0]); } }, // the paint blistered under it
    flak(m, r) { spread(m, r, pick(r, "frame", "flak", m), 10 + (r() * 6 | 0), 19 + r() * 6).forEach(([x, y], k) => { if (k % 3 === 0) frameHole(x, y, 0.55, r); else { M(x, y, [10, 10, 14, 255]); M(x + 1, y, STEEL[0]); M(x - 1, y - 1, STEEL[4]); M(x, y - 1, STEEL[4]); M(x + 1, y + 1, STEEL[3]); } }); },
  };
  /** What still shines of a mark t (0 to 1) of its glow on: plasma cools through magenta, an arc's veins crackle out, flames lick. f: the frame; age: frames since it struck. */
  function glow(m, t, f, age, z = 1) {
    if (m.type === "plasma") dots(m.glow, PLASMA, (x, y, d) => (d >= 0.75 - t * 0.7 ? -1 : d < 0.3 - t * 0.35 ? 0 : t < 0.6 && d < 0.6 - t * 0.4 ? 1 : 2));
    else if (m.type === "arc") { const u = t * 2.2; if (u < 1) dots(m.glow, ARC, (x, y, d) => { const n = (x * 31 + y * 57 + (f >> 2) * 101) & 15; return n >= 15 * (1.15 - u) ? -1 : (u < 0.25 && d < 0.5) || n < 5 ? 0 : d < 0.3 || u < 0.5 ? 1 : 2; }); }
    else if (m.type === "flame") { if (age > LICK_FRAMES) return; const k = 1 - age / LICK_FRAMES;
      for (const [x, y, h0, w0, ph] of m.lick) { const h = h0 * Math.min(1, k * 1.6) * (0.75 + 0.25 * Math.sin(f * 0.31 + ph * 3)) * z, w = w0 * (0.6 + 0.4 * k) * z;
        for (let q = 0; q < h; q++) { const u = q / h, hw = w * Math.sqrt(1 - u) * (1 - u * 0.35), cx = x + Math.sin(f * 0.19 + ph + q * 0.3) * u * 3.2 * z; line(cx - hw, y - q, cx + hw, y - q, u > 0.72 ? FIRE[2] : FIRE[1]); if (u < 0.55 && hw > 0.8) line(cx - hw * 0.45, y - q, cx + hw * 0.45, y - q, FIRE[0]); } } }
    else return false;
    return true;
  }
  return { glass, frame, glow };
}
