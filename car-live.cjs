// The space car as a cockpit for the engine, made from car.cjs's pieces (called at the end of `node car.cjs <out>`):
//   <out>/car/engine/wide_on.png, wide_off.png, wide_out.png   720x300, the car in columns 120..599 (1x)
//   <out>/car/engine/on.png, off.png, out.png                   the box: the wide view's columns 160..559 (1x)
//   <out>/car/engine/front_on.png, front_off.png                480x300, the car's own size
//   <out>/car/engine/live_on.png                                 every frame of every moving part, a row each
//   <out>/car/engine/lid_on.png, lid_off.png                    what lies in front of the moving parts
//   <out>/car/engine/data.json                                   glass maps (box and wide), the dash's housing mask, the live parts
// Three layers, as a ship has: "out" is what is seen through the glass (body, fenders, hood, side mirrors, wipers),
// drawn under the glass marks, so a crack shows over the hood and a blown windshield leaves the hood there. The art
// (on, off) is the frame alone, round the glass. "front" is everything in front of it (dash, instruments, visors,
// mirror, wheel): the engine lays it where a ship's kit goes, over the frame and its marks, and a blowout never cuts it.
// The glass map is the real glass, behind the front layer too, as a ship's is behind her kit. Past 16:10 the doors carry
// on outward (the wings, below).
// The live parts (needles, lamps, caution tiles, screens) are cut out of "front": each needle, lamp and tile is a row of
// frames, drawn by car.cjs itself at every reading, so the approved reading comes out pixel for pixel; each screen is a
// mask the engine paints its picture into; the "lid" is whatever stands in front of them (the wheel over the dial).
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

// ---------- the wings past 16:10: the door carries on ----------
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

function png(b, w, file, x0 = 0, cols = w, rows = H) {
  const c = createCanvas(cols, rows), ctx = c.getContext("2d"), img = ctx.createImageData(cols, rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const p = b[y * w + x0 + x], o = (y * cols + x) * 4; if (p) { img.data[o] = p[0]; img.data[o + 1] = p[1]; img.data[o + 2] = p[2]; img.data[o + 3] = p.length > 3 ? p[3] : 255; } }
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

/** L: car.cjs's pieces (480x300 arrays of [r, g, b(, a)] or null); glass: the car's window mask (480x300, 1 = glass);
 *  C: car.cjs's live state and drawing (see live()). */
function write(L, glass, dir, C) {
  const { glassMap } = require("./cockpits.cjs");
  fs.mkdirSync(dir, { recursive: true });
  const on = stack(L, ["frame"]), off = stack(L, ["frame"], true), out = stack(L, OUTSIDE.filter((n) => n !== "wipers")); // the wipers move: the engine lays them
  const front = new Uint8Array(W * H); for (const n of CABIN.slice(1)) L[n].forEach((p, i) => { if (solid(p)) front[i] = 1; });
  // the wings are drawn from the whole cabin (frame and front) at the car's edge: past 16:10 they are frame art
  const all = stack(L, CABIN), allOff = stack(L, CABIN, true), keep = (wb, b) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) wb[y * WIDE + CO + x] = b[y * W + x]; return wb; };
  const won = wings(all, glass, true, false), woff = wings(allOff, glass, true, true), wout = wings(out, glass, false, false);
  const m = panes(won.g, WIDE); // the real windows: windshield and two doors, carried on through the wings
  for (const [name, wb] of [["on", keep(won.o, on)], ["off", keep(woff.o, off)], ["out", wout.o]]) { png(wb, WIDE, path.join(dir, "wide_" + name + ".png")); png(wb, WIDE, path.join(dir, name + ".png"), OX, BOX); }
  const lv = live(L, C);
  png(lv.base[0], W, path.join(dir, "front_on.png")); png(lv.base[1], W, path.join(dir, "front_off.png"));
  png(lv.sheet[0], lv.sheetW, path.join(dir, "live_on.png"), 0, lv.sheetW, lv.sheetH); // (unlit, the engine darkens it as frame(false) is darkened)
  png(lv.lid[0], lv.json.lid.w, path.join(dir, "lid_on.png"), 0, lv.json.lid.w, lv.json.lid.h); png(lv.lid[1], lv.json.lid.w, path.join(dir, "lid_off.png"), 0, lv.json.lid.w, lv.json.lid.h);
  const sol = new Array(BOX * H); for (let y = 0; y < H; y++) for (let x = 0; x < BOX; x++) sol[y * BOX + x] = front[y * W + x + OX - CO] ? 1 : 0; // the dash: car x = box x + 40
  const data = { ...glassMap(m, OX, BOX), wide: glassMap(m, 0, WIDE), sol: rle(sol), live: lv.json };
  fs.writeFileSync(path.join(dir, "data.json"), JSON.stringify(data) + "\n");
  return data;
}

// ---------- the live parts ----------
const FRONT = CABIN.slice(1), NEEDLE_N = 51, HEAD_N = 96, H0 = -0.55; // H0: the approved heading, frame 0
const TOP = ["visors", "shifter", "wheel"]; // pieces that move whole and stand in front: drawn alone, last
const WHEEL_N = 41, WHEEL_MAX = Math.PI / 3, WIPE_N = 21, WIPE_MAX = (95 * Math.PI) / 180; // the wheel turns 60 degrees each way, the wipers swing up 95
const same = (a, b) => a === b || (!!a && !!b && a.length === b.length && a.every((v, k) => v === b[k]));
function over1(q, p) { if (!p) return q; const al = p.length > 3 ? p[3] / 255 : 1; return al >= 1 || !q ? p : [0, 1, 2].map((k) => Math.round(q[k] * (1 - al) + p[k] * al)).concat(q.length > 3 ? [Math.max(q[3], p[3])] : []); }
const stackAt = (Ls, names, i, off) => names.reduce((a, n) => over1(a, off ? dark(Ls[n][i]) : Ls[n][i]), null);

/** Every live part of the car: each needle, lamp and caution tile, with how car.cjs draws it at frame k. */
function elements(C) {
  const g = [["ENG", "rpm", "rpm"], ["FUEL", "fuel", "fuel"], ["COOL", "cooling", "cooling"], ["PWR", "power", "core"]].map(([label, slot, key]) =>
    ({ id: slot, slot, key, piece: "gauges", n: NEEDLE_N, set: (S, k) => (S.gauge[label] = k / (NEEDLE_N - 1)) }));
  const nav = { id: "heading", slot: "nav", key: "heading", piece: "pod", n: HEAD_N, h0: H0, set: (S, k) => (S.heading = H0 + (k * 2 * Math.PI) / HEAD_N) };
  const lamps = [["mine", "mining", "screen"], ["pause", "switches", "controls"], ["refit", "switches", "controls"], ["repair", "switches", "controls"],
    ["gun", "weapons", "weapons"], ["beam", "weapons", "weapons"], ["msl", "weapons", "weapons"], ["arm", "weapons", "weapons"]].map(([id, slot, piece]) =>
    ({ id, slot, key: id === "mine" ? "mining" : id, piece, n: 3, set: (S, k) => (S.lamp[id] = k) }));
  const tiles = C.CAUTIONS.flat().map((t) => ({ id: "caution-" + t.toLowerCase(), slot: "caution", key: t, piece: "caution", n: 3, set: (S, k) => (S.caution[t] = k) }));
  // the controls (mechanical: they move without power); key: the control they follow
  const sw = [["POWER", "master"], ["WIPE", "wipe"], ["PAUSE", "pause"], ["REFIT", "refit"], ["REPAIR", "repair"]].map(([label, key]) =>
    ({ id: "switch-" + key, key, piece: "controls", n: 3, set: (S, k) => (S.toggle[label] = k / 2) }));
  const ctl = [
    { id: "lamp-knob", key: "lamp", piece: "controls", n: 2, set: (S, k) => (S.knob = k) },
    { id: "key", key: "masterGuard", piece: "controls", n: 3, set: (S, k) => (S.key = k / 2) },
    { id: "gear", key: "throttle", piece: "controls", n: 4, set: (S, k) => (S.gear = k) },
    { id: "selector", key: "selector", piece: "weapons", n: 4, set: (S, k) => (S.selector = k) },
    { id: "switch-arm", key: "arm", piece: "weapons", n: 3, set: (S, k) => (S.arm = k / 2) },
    { id: "arm-guard", key: "armGuard", piece: "weapons", n: 3, set: (S, k) => (S.armGuard = k / 2) },
  ];
  const top = [
    { id: "visor-left", key: "visorL", piece: "visors", n: 3, layer: "top", set: (S, k) => (S.visor[0] = k / 2) },
    { id: "visor-right", key: "visorR", piece: "visors", n: 3, layer: "top", set: (S, k) => (S.visor[1] = k / 2) },
    { id: "shifter", key: "throttle", piece: "shifter", n: 13, layer: "top", set: (S, k) => (S.shift = k / 4) },
    { id: "wheel", key: "stick", piece: "wheel", n: WHEEL_N, layer: "top", set: (S, k) => (S.wheel = ((k - (WHEEL_N - 1) / 2) / ((WHEEL_N - 1) / 2)) * WHEEL_MAX) },
    { id: "wipers", key: "wipe", piece: "wipers", n: WIPE_N, layer: "out", set: (S, k) => (S.wipe = (k / (WIPE_N - 1)) * WIPE_MAX) },
  ];
  return [...g, nav, ...lamps, ...tiles, ...sw, ...ctl, ...top];
}
/** Approved frame of each part: where car.cjs's defaults draw it. */
const APPROVED = { rpm: 31, fuel: 35, cooling: 21, power: 40, "switch-master": 2, key: 2, gear: 1, shifter: 4, wheel: (WHEEL_N - 1) / 2, "visor-left": 2, "visor-right": 2 };
const SCREENS = [["radar", "radar", "screen"], ["target", "target", "scopes"], ["ownship", "ownship", "scopes"], ["weapons", "weapons", "weapons"]]; // id, slot, piece

/** Where each control is clicked, in the car's 480 coordinates (the kit moves them into the box). */
function controls(C, els) {
  const R = (id, kind, x, y, w, h, more = {}) => ({ id, kind, x, y, w, h, ...more }), k = C.KNOB_Y, sw = Object.fromEntries(C.SWITCHES.map(([l, x]) => [l, x]));
  const ws = C.WEAPONS, kx = ws.x0 + 9, ky = ws.y0 + 25, ay = ws.y1 - 8, sh = els.find((e) => e.id === "shifter");
  const [ax, ayS] = C.SHIFT.from, R0 = Math.hypot(C.SHIFT.to[0] - ax, C.SHIFT.to[1] - ayS), a0 = Math.atan2(C.SHIFT.to[1] - ayS, C.SHIFT.to[0] - ax);
  const notch = [0, 1, 2, 3].map((n) => [Math.round(ax + Math.cos(a0 + (n - 1) * C.SHIFT.step) * R0), Math.round(ayS + Math.sin(a0 + (n - 1) * C.SHIFT.step) * R0)]);
  const vis = (v) => [Math.round(v.x - v.hw), Math.round(v.y - v.hh), Math.round(v.hw * 2), Math.round(v.hh * 2)], wh = C.WHEEL;
  const keys = C.SCREEN, kb = keys.y1 - 16;
  return [
    R("masterGuard", "guard", C.KEY.x - 5, C.KEY.y - 5, 10, 19), R("master", "toggle", sw.POWER - 5, k - 7, 10, 14), R("wipe", "toggle", sw.WIPE - 5, k - 7, 10, 14),
    R("lamp", "toggle", sw.LAMP - 5, k - 7, 10, 12), R("pause", "toggle", sw.PAUSE - 5, k - 7, 10, 14), R("refit", "toggle", sw.REFIT - 5, k - 7, 10, 14), R("repair", "toggle", sw.REPAIR - 5, k - 7, 10, 14),
    R("range", "knob", 229, kb, 47, 9, { n: 2 }), R("selector", "knob", kx - 7, ky - 7, 14, 13, { n: 4 }),
    R("armGuard", "guard", ws.x0 + 3, ay - 10, 11, 7), R("arm", "toggle", ws.x0 + 3, ay - 3, 11, 9),
    R("throttle", "lever", sh.x, sh.y, sh.w, sh.h, { n: 4, notchY: notch.map((p) => p[1]), notch }),
    R("stick", "stick", wh.x - wh.rx, wh.y - wh.ry, wh.rx * 2, wh.ry * 2, { cx: wh.x, cy: wh.y }),
    R("visorL", "toggle", ...vis(C.VISORS[0])), R("visorR", "toggle", ...vis(C.VISORS[1])),
  ].map((c) => (c.id === "range" ? { ...c, x: keys.x0 + 22, w: keys.x1 - keys.x0 - 40 } : c));
}

/** Cut the live parts out of the front layer. C: car.cjs's { STATE, MARK, CAUTIONS, render }. Returns the base front
 *  (on, off), the frame sheets, the lid and the json that places them, all in the car's 480 coordinates. */
function live(L, C) {
  const S = C.STATE, keep = JSON.parse(JSON.stringify(S)), reset = () => Object.assign(S, JSON.parse(JSON.stringify(keep)));
  const render = (piece, fn) => { reset(); fn(S); const b = C.render(piece).slice(); reset(); return b; };
  const owner = new Int16Array(W * H).fill(-1); // which piece's live part a pixel is (index into FRONT)
  // the frames: car.cjs draws the piece at every frame; where any frame differs from the first is the part's ground
  // (a piece drawn whole, the wheel, takes every pixel any of its frames has, and is drawn alone)
  const els = elements(C).map((e) => {
    const R = Array.from({ length: e.n }, (_, k) => render(e.piece, (St) => e.set(St, k)));
    if (e.layer) { // the visors, the wheel and the lever stand in front of the rest; the wipers are outside: each the whole piece
      const other = e.piece === "visors" ? render("visors", (St) => e.set(St, 2)) : null; // a visor: only the side that moves
      const mine = (i) => R.some((b) => b[i]) && (!other || R.some((b) => !same(b[i], other[i])) || (e.id === "visor-left" ? i % W < W / 2 : i % W >= W / 2));
      const keepPx = Array.from({ length: W * H }, (_, i) => mine(i)); // decided before any frame is cleared
      R.forEach((b) => { for (let i = 0; i < W * H; i++) if (!keepPx[i]) b[i] = null; });
    }
    let x0 = W, y0 = H, x1 = -1, y1 = -1; const vary = [];
    for (let i = 0; i < W * H; i++) if (e.layer ? R.some((b) => b[i]) : R.some((b) => !same(b[i], R[0][i]))) { vary.push(i); const x = i % W, y = (i / W) | 0; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    if (!vary.length) throw new Error("car-live: " + e.id + " never changes");
    if (!e.layer) { const pi = FRONT.indexOf(e.piece); for (const i of vary) { if (owner[i] >= 0 && owner[i] !== pi) throw new Error("car-live: " + e.id + " overlaps another live part"); owner[i] = pi; } }
    return { ...e, R, vary, x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  });
  // the screens: car.cjs marks where each picture goes
  const unlit = { screen: render("screen", (St) => (St.screens = false)), scopes: render("scopes", (St) => (St.screens = false)), weapons: L.weapons };
  const marked = { screen: render("screen", (St) => (St.screens = "mask")), scopes: render("scopes", (St) => (St.screens = "mask")), weapons: render("weapons", (St) => (St.screens = "mask")) };
  const scr = SCREENS.map(([id, slot, piece]) => {
    const b = marked[piece], pix = []; for (let i = 0; i < W * H; i++) if (same(b[i], C.MARK) && (piece !== "scopes" || (i % W < W / 2) === (id === "target"))) pix.push(i);
    const xs = pix.map((i) => i % W), ys = pix.map((i) => (i / W) | 0), x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x + 1, h = Math.max(...ys) - y + 1;
    const m = new Array(w * h).fill(0); for (const i of pix) m[(((i / W) | 0) - y) * w + (i % W) - x] = 1;
    const pi = FRONT.indexOf(piece); for (const i of pix) owner[i] = pi;
    return { id, slot, piece, pix, x, y, w, h, mask: rle(m) };
  });
  // the base: every piece as approved, the screens dark; a frame's ground left empty; under a screen, what lies behind it
  const Lu = { ...L, screen: unlit.screen, scopes: unlit.scopes, weapons: unlit.weapons };
  const STILL = FRONT.filter((n) => !TOP.includes(n)); // the front layer the engine lays whole; the top pieces come after
  for (const e of els) if (e.layer === "top") { const later = STILL.slice(FRONT.indexOf(e.piece)); // nothing laid whole may stand in front of a top piece
    for (const i of e.vary) if (later.some((n) => FRONT.indexOf(n) > FRONT.indexOf(e.piece) && solid(L[n][i]))) throw new Error("car-live: " + e.id + " is under " + later.find((n) => FRONT.indexOf(n) > FRONT.indexOf(e.piece) && solid(L[n][i]))); }
  const isFrame = new Uint8Array(W * H); for (const e of els) if (!e.layer) for (const i of e.vary) isFrame[i] = 1;
  const upTo = (pi) => STILL.filter((n) => FRONT.indexOf(n) <= pi), after = (pi) => STILL.filter((n) => FRONT.indexOf(n) > pi);
  const baseOf = (off) => { const o = new Array(W * H).fill(null);
    for (let i = 0; i < W * H; i++) { const pi = owner[i]; if (pi < 0) o[i] = stackAt(Lu, STILL, i, off); else if (!isFrame[i]) o[i] = stackAt(Lu, upTo(pi), i, off); }
    return o; };
  // a frame: what lies behind the part, then the part at that frame
  const sheetW = Math.max(...els.map((e) => e.n * e.w)), sheetH = els.reduce((a, e) => ((e.sy = a), a + e.h), 0); // each part a row
  const sheet = (off) => { const o = new Array(sheetW * sheetH).fill(null);
    for (const e of els) { const pi = FRONT.indexOf(e.piece), under = e.layer ? [] : upTo(pi - 1), sy = e.sy;
      for (let k = 0; k < e.n; k++) for (const i of e.vary) { const x = i % W, y = (i / W) | 0; o[(sy + y - e.y) * sheetW + k * e.w + x - e.x] = over1(stackAt(L, under, i, off), off ? dark(e.R[k][i]) : e.R[k][i]); }
    }
    return o; };
  // the lid: what stands in front of each live part (the wheel, the lever and the visors come after, on their own)
  const lidAt = (i, off) => (owner[i] >= 0 ? stackAt(L, after(owner[i]), i, off) : null);
  let lx0 = W, ly0 = H, lx1 = -1, ly1 = -1; const lidPix = [];
  for (let i = 0; i < W * H; i++) if (lidAt(i, false)) { lidPix.push(i); const x = i % W, y = (i / W) | 0; lx0 = Math.min(lx0, x); ly0 = Math.min(ly0, y); lx1 = Math.max(lx1, x); ly1 = Math.max(ly1, y); }
  const lid = lidPix.length ? { x: lx0, y: ly0, w: lx1 - lx0 + 1, h: ly1 - ly0 + 1 } : { x: 0, y: 0, w: 1, h: 1 }; // (nothing over them: one clear pixel)
  const lidOf = (off) => { const o = new Array(lid.w * lid.h).fill(null); for (const i of lidPix) o[(((i / W) | 0) - lid.y) * lid.w + (i % W) - lid.x] = lidAt(i, off); return o; };
  const json = { frames: els.map((e) => ({ id: e.id, ...(e.slot ? { slot: e.slot } : {}), key: e.key, x: e.x, y: e.y, w: e.w, h: e.h, n: e.n, sy: e.sy, ...(e.h0 != null ? { h0: e.h0 } : {}), ...(e.layer ? { layer: e.layer } : {}) })),
    screens: scr.map(({ id, slot, x, y, w, h, mask }) => ({ id, slot, x, y, w, h, mask })), lid, controls: controls(C, els), defaults: { masterGuard: 1, selector: 0, throttle: 1, visorL: 1, visorR: 1 },
    wipers: { pivots: C.WIPERS.map((w) => [w.x - (OX - CO), w.y]), max: WIPE_MAX, reach: [18, 110], drop: 14 } }; // pivots in the box; a blade runs reach[0]..reach[1] out from its pivot, drop above it parked
  const out = { base: [baseOf(false), baseOf(true)], sheet: [sheet(false), sheet(true)], sheetW, sheetH, lid: [lidOf(false), lidOf(true)], json, els, scr };
  // the proof: the base, the frames at the approved readings, the approved pictures in the screens and the lid make the approved front
  const want = stack(L, FRONT), got = out.base[0].slice(), frameAt = (e, i) => out.sheet[0][(e.sy + ((i / W) | 0) - e.y) * sheetW + (APPROVED[e.id] ?? 0) * e.w + (i % W) - e.x];
  for (const e of els) if (!e.layer) for (const i of e.vary) got[i] = over1(got[i], frameAt(e, i));
  for (const sc of scr) for (const i of sc.pix) got[i] = over1(got[i], L[sc.piece][i]);
  for (const i of lidPix) got[i] = over1(got[i], out.lid[0][(((i / W) | 0) - lid.y) * lid.w + (i % W) - lid.x]);
  for (const e of els) if (e.layer === "top") for (const i of e.vary) got[i] = over1(got[i], frameAt(e, i));
  let bad = 0; for (let i = 0; i < W * H; i++) if (!same(got[i], want[i])) bad++;
  if (bad) throw new Error("car-live: the live parts at the approved readings miss the approved front by " + bad + " pixels");
  const wipers = els.find((e) => e.id === "wipers"), outside = stack(L, OUTSIDE.filter((n) => n !== "wipers")), full = stack(L, OUTSIDE); let badOut = 0;
  for (let i = 0; i < W * H; i++) if (!same(wipers.vary.includes(i) ? over1(outside[i], frameAt(wipers, i)) : outside[i], full[i])) badOut++;
  if (badOut) throw new Error("car-live: the parked wipers miss the approved outside by " + badOut + " pixels");
  return out;
}

module.exports = { write, OUTSIDE, CABIN, CO };
