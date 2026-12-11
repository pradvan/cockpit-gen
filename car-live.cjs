// The space car as a cockpit for the engine, made from car.cjs's pieces (called at the end of `node car.cjs <out>`):
//   <out>/car/engine/wide_on.png, wide_off.png, wide_out.png   720x300, the car in columns 120..599 (1x)
//   <out>/car/engine/on.png, off.png, out.png                   the box: the wide view's columns 160..559 (1x)
//   <out>/car/engine/front_on.png, front_off.png                480x300, the car's own size
//   <out>/car/engine/data.json                                   glass maps (box and wide) and the dash's housing mask
// Three layers, as a ship has: "out" is what is seen through the glass (body, fenders, hood, side mirrors, wipers),
// drawn under the glass marks, so a crack shows over the hood and a blown windshield leaves the hood there. The art
// (on, off) is the frame alone, round the glass. "front" is everything in front of it (dash, instruments, visors,
// mirror, wheel): the engine lays it where a ship's kit goes, over the frame and its marks, and a blowout never cuts it.
// The glass map is the real glass, behind the front layer too, as a ship's is behind her kit. Past 16:10 the doors carry
// on outward (the wings, below).
const { createCanvas } = require("canvas");
const fs = require("fs"), path = require("path");

const W = 480, H = 300, WIDE = 720, CO = (WIDE - W) / 2, BOX = 400, OX = (WIDE - BOX) / 2; // CO: the car's first column
const OUTSIDE = ["fenders", "hood", "mirrors", "wipers"];
const CABIN = ["frame", "scopes", "dash", "weapons", "controls", "pod", "gauges", "screen", "caution", "visors", "mirror", "shifter", "wheel"];
const solid = (p) => p && (p.length < 4 || p[3] > 200);
const dark = (c) => (c && c.length === 3 ? [Math.round(c[0] * 0.45 + 3), Math.round(c[1] * 0.48 + 5), Math.round(c[2] * 0.58 + 12)] : c); // car.cjs frame(false)

function over(a, b) { // b laid on a (straight alpha), as car.cjs stacks its pieces
  const o = a.slice();
  for (let i = 0; i < o.length; i++) {
    const p = b[i]; if (!p) continue;
    const al = p.length > 3 ? p[3] / 255 : 1, q = o[i];
    o[i] = al >= 1 || !q ? p : [0, 1, 2].map((k) => Math.round(q[k] * (1 - al) + p[k] * al)).concat(q.length > 3 ? [Math.max(q[3], p[3])] : []);
  }
  return o;
}
/** The pieces stacked back to front; unlit (off), the frame is car.cjs's own unlit frame and the rest are darkened as it is. */
const stack = (L, names, off = false) => names.reduce((a, n) => over(a, n === "frame" ? (off ? L.frame_off : L.frame) : off ? L[n].map(dark) : L[n]), new Array(W * H).fill(null));

/** Car columns out to the wide view, the car in the middle. */
const widen = (b) => { const o = new Array(WIDE * H).fill(null); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) o[y * WIDE + CO + x] = b[y * W + x]; return o; };

// ---------- the wings past 16:10 (owner's pick of two: "the door carries on") ----------
// Each door goes on outward in perspective from the car's own edge column: nearer us it is bigger, so the window's
// top rises and the beltline falls; its top trim keeps its rivets, the door card and its chrome spear carry on, and
// an ivory armrest runs along the card. Nothing in the car's own 480 columns changes.
const CHROME6 = [244, 246, 248], CHROME2 = [76, 83, 94], INK = [8, 10, 12];
const IVORY = [[0x2c, 0x25, 0x1c], [0x54, 0x49, 0x3a], [0x86, 0x77, 0x5e], [0xb2, 0xa2, 0x84], [0xd2, 0xc4, 0xa4], [0xe8, 0xde, 0xc4], [0xf8, 0xf2, 0xe2]];
const GROW = 0.0028, MID = 150; // how much bigger a column further out is, and the row that stays put
const srcRow = (y, t) => Math.min(H - 1, Math.max(0, Math.round(MID + (y - MID) / (1 + GROW * t))));
const wingCols = (fn) => { for (const side of [-1, 1]) for (let t = 1; t <= CO; t++) fn(side, t, side < 0 ? CO - t : CO + W - 1 + t, side < 0 ? 1 : W - 2); };
/** The wide view of a car picture with its wings; glass: the car's glass (480), stretched the same way. */
function wings(b, g480, cabin, off) {
  const o = widen(b), g = widen(Array.from(g480)).map((v) => v || 0);
  wingCols((side, t, col, src) => { for (let y = 0; y < H; y++) { const ys = srcRow(y, t), p = b[ys * W + src], gl = g480[ys * W + src];
    g[y * WIDE + col] = gl; o[y * WIDE + col] = gl && cabin && p && p.length > 3 ? null : p; } }); // no stretched gleam on the glass
  if (!cabin) return { o, g };
  const c = (v) => (off ? dark(v) : v);
  const top = (col) => { for (let y = 0; y < H; y++) if (g[y * WIDE + col]) return y; return -1; };
  wingCols((side, t, col) => {
    if ((t - 5) % 9 === 0) { const y = top(col) - 5; if (y > 0) { o[y * WIDE + col] = c(CHROME6); o[(y + 1) * WIDE + col] = c(CHROME2); } } // rivets on the top trim
    if (t >= 26 && t < 112) { const s = 1 + GROW * t, y0 = Math.round(MID + (262 - MID) * s), h = Math.round(6 * s); // the armrest
      for (let k = -1; k <= h; k++) { const y = y0 + k; if (y >= 0 && y < H) o[y * WIDE + col] = c(k === -1 || k === h ? INK : IVORY[[6, 5, 5, 4, 4, 3, 3, 2][Math.min(7, k)]]); } }
  });
  return { o, g };
}

function png(b, w, file, x0 = 0, cols = w) {
  const c = createCanvas(cols, H), ctx = c.getContext("2d"), img = ctx.createImageData(cols, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < cols; x++) { const p = b[y * w + x0 + x], o = (y * cols + x) * 4; if (p) { img.data[o] = p[0]; img.data[o + 1] = p[1]; img.data[o + 2] = p[2]; img.data[o + 3] = p.length > 3 ? p[3] : 255; } }
  ctx.putImageData(img, 0, 0); fs.writeFileSync(file, c.toBuffer("image/png"));
}

/** Panes of a w-wide glass mask (4-connected, as prep.py labels): the box's panes first, numbered as a 400 build of
 *  the box numbers them (biggest first), then the wings' (biggest first, then left before right). */
function panes(g, w) {
  const label = (x0, cols) => { const lab = new Int32Array(cols * H), sizes = [], first = [];
    for (let s = 0; s < cols * H; s++) { const sx = s % cols, sy = (s / cols) | 0; if (!g[sy * w + x0 + sx] || lab[s]) continue;
      const id = sizes.length + 1, q = [s]; lab[s] = id; let n = 0;
      for (let h = 0; h < q.length; h++) { const j = q[h], x = j % cols, y = (j / cols) | 0; n++;
        for (const k of [x > 0 ? j - 1 : -1, x < cols - 1 ? j + 1 : -1, y > 0 ? j - cols : -1, y < H - 1 ? j + cols : -1]) if (k >= 0 && !lab[k] && g[((k / cols) | 0) * w + x0 + (k % cols)]) { lab[k] = id; q.push(k); } }
      sizes.push(n); first.push(s); }
    return { lab, sizes, first }; };
  const all = label(0, w), box = label(OX, BOX), order = [];
  [...box.sizes.keys()].sort((a, b) => box.sizes[b] - box.sizes[a] || box.first[a] - box.first[b]).forEach((b) => {
    const s = box.first[b], l = all.lab[((s / BOX) | 0) * w + OX + (s % BOX)]; if (!order.includes(l)) order.push(l); });
  [...all.sizes.keys()].map((i) => i + 1).filter((l) => !order.includes(l)).sort((a, b) => all.sizes[b - 1] - all.sizes[a - 1] || all.first[a - 1] - all.first[b - 1]).forEach((l) => order.push(l));
  const to = new Int32Array(all.sizes.length + 1).fill(-1); order.forEach((l, i) => (to[l] = i));
  return { d: Array.from(g, (v) => (v ? -1 : 1)), pane: Array.from(all.lab, (l) => (l ? to[l] : -1)), panes: order.length };
}

const rle = (a) => { const r = []; let v = a[0], n = 0; for (const x of a) { if (x === v) n++; else { r.push(v + ":" + n); v = x; n = 1; } } r.push(v + ":" + n); return r.join(","); };

/** L: car.cjs's pieces (480x300 arrays of [r, g, b(, a)] or null); glass: the car's window mask (480x300, 1 = glass). */
function write(L, glass, dir) {
  const { glassMap } = require("./cockpits.cjs");
  fs.mkdirSync(dir, { recursive: true });
  const on = stack(L, ["frame"]), off = stack(L, ["frame"], true), out = stack(L, OUTSIDE);
  const fon = stack(L, CABIN.slice(1)), foff = stack(L, CABIN.slice(1), true);
  const front = new Uint8Array(W * H); for (const n of CABIN.slice(1)) L[n].forEach((p, i) => { if (solid(p)) front[i] = 1; });
  // the wings are drawn from the whole cabin (frame and front) at the car's edge: past 16:10 they are frame art
  const all = stack(L, CABIN), allOff = stack(L, CABIN, true), keep = (wb, b) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) wb[y * WIDE + CO + x] = b[y * W + x]; return wb; };
  const won = wings(all, glass, true, false), woff = wings(allOff, glass, true, true), wout = wings(out, glass, false, false);
  const m = panes(won.g, WIDE); // the real windows: windshield and two doors, carried on through the wings
  for (const [name, wb] of [["on", keep(won.o, on)], ["off", keep(woff.o, off)], ["out", wout.o]]) { png(wb, WIDE, path.join(dir, "wide_" + name + ".png")); png(wb, WIDE, path.join(dir, name + ".png"), OX, BOX); }
  png(fon, W, path.join(dir, "front_on.png")); png(foff, W, path.join(dir, "front_off.png"));
  const sol = new Array(BOX * H); for (let y = 0; y < H; y++) for (let x = 0; x < BOX; x++) sol[y * BOX + x] = front[y * W + x + OX - CO] ? 1 : 0; // the dash: car x = box x + 40
  const data = { ...glassMap(m, OX, BOX), wide: glassMap(m, 0, WIDE), sol: rle(sol) };
  fs.writeFileSync(path.join(dir, "data.json"), JSON.stringify(data) + "\n");
  return data;
}

module.exports = { write, OUTSIDE, CABIN, CO };
