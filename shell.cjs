// The wrapped cockpits' cabin (wraps.cjs), built as one structure round her windows: a beam between each two panes that
// both sit in, the posts running through and the rails butted against them, and the ceiling and the walls run on out of those same joints toward you. Every
// rib starts at a corner of a window, every hoop runs along the frames, and the bolts are spaced out evenly along what
// they hold. The shades, the dither, the light and the bolts are the painter's own (cockpits.cjs).
//
// G: { panes, bars, round, vy, top, sill, room }. Points are [dx from the middle, y, how thick the beam is there], the left
// half, mirrored. top, sill: the corners along the head and the foot of the glass, from the middle out. vy: the height of
// the eye. room: "cage" (a dash shelf under the glass) or "hall" (a wall down to the stations, which wraps.cjs paints).
const HOOP = 0.115; // how far apart the hoops overhead are, in depth

module.exports = function shell(P, G) {
  const { W, H, field, HU, FR, ST, ramp, set, get, LV, rim, ship } = P, C = W / 2, VY = G.vy, hall = G.room === "hall";
  const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const run = (L, dx) => { let i = 0; while (i < L.length - 2 && dx > L[i + 1][0]) i++; const a = L[i], b = L[i + 1], t = (dx - a[0]) / (b[0] - a[0]); return { y: lerp(a[1], b[1], t), w: lerp(a[2], b[2], t), i, t }; };
  const mid = (L) => (L[0][0] === 0 ? L : [[0, L[0][1], L[0][2]], ...L]), top = mid(G.top), sill = mid(G.sill);
  const along = (L, a, b) => L.some((p, i) => { const q = L[i + 1]; return q && ((p === a && q === b) || (p === b && q === a)); }) || (L.includes(a) && a[0] === -b[0]);
  const rankOf = (a, b) => (along(G.top, a, b) || along(G.sill, a, b) ? 2 : Math.abs(b[1] - a[1]) > Math.abs(b[0] - a[0]) ? 1 : 0); // which beam runs through where two meet: the head and the foot, then the posts, then the rails
  const bars = G.bars.map(([a, b]) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return { a, b, l, wide: Math.min(a[2], b[2]) > 23, rank: rankOf(a, b), ux: dx / l, uy: dy / l, nx: -dy / l, ny: dx / l }; });
  const gap = (n) => n[2] * 0.5 + 5; // how far from a joint the first bolt is
  const lit = (nx, ny) => -(nx * LV[0] + ny * LV[1]);
  let rs = ship.seed * 31 + 7; const rnd = () => ((rs = (rs * 16807) % 2147483647) / 2147483647), hash = (a, b) => (((a * 73856093) ^ (b * 19349663)) >>> 0) % 97;
  const line = (r, l, x, y) => { const b = Math.floor(l), f = clamp((l - b - 0.28) / 0.44, 0, 1); return ramp(r, (b + (f === 1 ? 0.999 : f)) / (r.length - 1), x, y); }; // a shade between two of a ramp's, by number: flat, with a narrow dithered edge

  // ---------- the ceiling: each length of the head of the glass drawn out toward you, from the eye ----------
  const facets = []; for (let i = 0; i + 1 < top.length; i++) { const a = top[i], b = top[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); facets.push({ a, b, l, n: Math.max(1, Math.round((l * (i ? 1 : 2)) / 46)) }); }
  const over = (dx, y) => { // where a point of the ceiling is: its facet, how far along it, how much nearer than the glass
    const vx = Math.max(0.01, dx), vy = VY - y; let best = null;
    facets.forEach((f, i) => { const ax = f.a[0], ay = VY - f.a[1], bx = f.b[0] - ax, by = VY - f.b[1] - ay, det = bx * vy - by * vx; if (Math.abs(det) < 1e-6) return;
      const t = (ay * vx - ax * vy) / det, k = (ax * vy * 0 + (vx > vy ? (ax + bx * t) / vx : (ay + by * t) / vy)); if (t >= -0.001 && (t <= 1.001 || i === facets.length - 1) && k > 0 && (!best || k > best.k)) best = { i, t, k }; });
    return best; };
  const ribs = []; facets.forEach((f, i) => { for (let j = i || f.n % 2 === 0 ? 0 : 1; j < f.n; j++) { const t = i ? j / f.n : (j * 2 - (f.n % 2)) / f.n; if (t < 0 || t >= 1) continue; ribs.push({ x: lerp(f.a[0], f.b[0], t), y: lerp(f.a[1], f.b[1], t), main: i > 0 && j === 0, i }); } });
  for (const r of ribs) { r.l = Math.hypot(r.x, VY - r.y); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (field[y * W + x].d < 0) continue;
    const px = x + 0.5 - C, dx = Math.abs(px), sg = px < 0 ? 1 : -1, head = run(top, dx); if (y > head.y) continue;
    const o = over(dx, y + 0.5); if (!o) { set(x, y, HU[1]); continue; }
    const s = 1 / o.k, e = 1 - o.k, f = facets[o.i], far = Math.hypot(dx, VY - y);
    let rd = 1e9, rib = null; for (const r of ribs) { const d = (dx * (VY - r.y) - (VY - y - 0.5) * r.x) / r.l; if (Math.abs(d) < Math.abs(rd)) { rd = d; rib = r; } }
    const hn = Math.round(e / HOOP), hs = 1 / (1 - hn * HOOP), hd = hn < 1 ? 99 : ((s - hs) / s) * far * 0.92, rw = (rib && rib.main ? 3.2 : 1.7) * Math.sqrt(s), hw = 2.2 * Math.sqrt(s);
    const tilt = (f.b[1] - f.a[1]) / f.l, shade = 2.15 + tilt * sg * 1.1 - e * 1.7 - (dx / C) * 0.35, cell = hash(Math.floor(e / HOOP + 0.5) * 5 + o.i, Math.round((rib ? rib.x : 0) + (rd > 0 ? 7 : 0)) + (px < 0 ? 31 : 0)) % 7;
    let c;
    if (Math.abs(rd) < rw) c = line(HU, (rd * sg > rw - 1.2 ? 1 : -rd * sg > rw - 1.2 ? 5 : 3.4) - e * 1.4, x, y);
    else if (Math.abs(hd) < hw) c = line(HU, (hd > hw - 1.1 ? 4.8 : hd < 1.2 - hw ? 0.6 : 3.1) - e * 1.4, x, y);
    else if (Math.abs(rd) < rw + 1.2 || Math.abs(hd) < hw + 1.2) c = HU[0];
    else { const edge = Math.min(Math.abs(rd) - rw, Math.abs(hd) - hw); // a panel between ribs and hoops, let in a little
      const flat = f.l * s * Math.abs(rib ? (VY - rib.y) / rib.l : 1) < 60; // a length seen nearly edge on has no room for the inset
      c = flat ? line(HU, shade - 0.3, x, y) : edge > 4.6 && edge < 5.6 ? HU[0] : edge >= 5.6 && edge < 6.6 ? line(HU, shade + 0.9, x, y) : line(HU, shade + (cell === 0 ? -0.6 : cell === 1 ? 0.5 : 0) - (edge > 5.6 ? 0.45 : 0), x, y); }
    set(x, y, c);
  }
  const dot = (x, y) => { x = Math.round(x); y = Math.round(y); if (y < 1 || x < 1 || x >= W - 1 || field[y * W + x].d < 0) return; set(x, y, HU[5]); set(x + 1, y, HU[2]); set(x, y + 1, HU[2]); set(x + 1, y + 1, HU[0]); };
  for (const r of ribs) for (const sg of [-1, 1]) { if (r.x === 0 && sg > 0) continue; for (let e = HOOP * 0.25; e < 0.75; e += HOOP * 0.5) { const s = 1 / (1 - e), x = r.x * s, y = VY - (VY - r.y) * s, w = (r.main ? 3.2 : 1.7) * Math.sqrt(s) + 3.2; if (y < 0 || x > C + 8) break; // a rivet each side of a rib, by halves of a panel
    for (const q of [-1, 1]) { const X = x + (q * w * (VY - r.y)) / r.l, Y = y + (q * w * r.x) / r.l; if (Y < run(top, Math.abs(X)).y - run(top, Math.abs(X)).w / 2 - 3) dot(C + sg * X, Y); } } }

  // ---------- under the glass ----------
  for (let x = 0; x < W; x++) { const px = x + 0.5 - C, dx = Math.abs(px), q = run(sill, dx), hw = q.w / 2, k = hw / 8.5, y0 = q.y + hw; // k: how near this end of it is
    for (let y = Math.max(0, Math.floor(q.y)); y < H; y++) { if (field[y * W + x].d < 0) continue; const v = y - y0;
      if (hall) { set(x, y, line(HU, 2.9 - clamp(v / (14 * k), 0, 1) * 1.3 - (v < 3 ? 1.2 : 0), x, y)); continue; }
      const T = Math.round(9 * k), u = Math.round(v); // the shelf: a lit back edge, its top, a rolled lip, and the front falling away under it
      const D = ship.dashTop ? P.dashTop : FR;
      set(x, y, u < 1 ? HU[0] : u < 2 ? D[1] : u < 3 + (k > 1.3) ? D[2] : u < T ? line(D, 3.2 + (u / T) * 1.2, x, y) : u === T ? HU[0] : u === T + 1 ? FR[6] : u === T + 2 ? FR[4] : u === T + 3 ? HU[0] : line(HU, 2.8 - (u - T) / 15, x, y)); } }
  const down = (L, fn) => { for (let i = 0; i + 1 < L.length; i++) { const a = L[i], b = L[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) * (i ? 1 : 2), n = Math.max(1, Math.round(l / (30 * Math.sqrt((a[2] + b[2]) / 34)))); for (let j = 0; j <= n * 2; j++) { const t = i ? j / (n * 2) : (j - n) / n; if (t < 0 || (i + 2 < L.length && j === n * 2)) continue; fn(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t), j % 2 === 0, i > 0 && j === 0); } } };
  if (!hall) down(sill, (nx, ny, w, joint, main) => { const k = w / 17, T = Math.round(9 * k), dir = nx / Math.max(1, ny - VY); // the shelf's plates: a joint, a bolt half way to the next
    for (const sg of [-1, 1]) if (joint) { for (let u = 2; u < T; u++) { const X = Math.round(C + sg * (nx + dir * (w / 2 + u)) - 0.5), q = run(sill, Math.abs(X + 0.5 - C)), Y = Math.round(q.y + q.w / 2) + u; if (Y < H && X >= 0 && X < W && field[Y * W + X].d >= 0) { set(X, Y, HU[0]); set(X + 1, Y, P.dashTop && ship.dashTop ? P.dashTop[6] : FR[6]); } }
        for (let u = T + 4; u < T + 60; u++) { const X = Math.round(C + sg * (nx + dir * (w / 2 + T)) - 0.5), q = run(sill, Math.abs(X + 0.5 - C)), Y = Math.round(q.y + q.w / 2) + u; if (Y < H && X > 0 && X < W - 1) { set(X, Y, HU[0]); set(X + 1, Y, HU[main ? 3 : 2]); } } }
      else { const X = Math.round(C + sg * (nx + dir * (w / 2 + T / 2)) - 0.5), q = run(sill, Math.abs(X + 0.5 - C)); P.hexBolt(X, Math.round(q.y + q.w / 2 + T / 2 + 1)); } });
  else down(sill, (nx, ny, w, joint) => { if (!joint) return; for (const sg of [-1, 1]) for (let v = 1; v < 40; v++) { const X = Math.round(C + sg * nx - 0.5), Y = Math.round(ny + w / 2 + v); if (Y < H && X > 0 && X < W - 1) { set(X, Y, HU[0]); set(X + sg, Y, HU[4]); } } });

  // ---------- the beams ----------
  const edgeOf = (dx, y) => { const t = run(top, dx), s = run(sill, dx); return { up: y < t.y, dn: y > s.y, ot: y - (t.y - t.w / 2), os: s.y + s.w / 2 - y }; };
  const near = (dx, y) => { let best = null; for (const b of bars) { const t = clamp(((dx - b.a[0]) * b.ux + (y - b.a[1]) * b.uy) / b.l, 0, 1), cx = lerp(b.a[0], b.b[0], t), cy = lerp(b.a[1], b.b[1], t), hw = lerp(b.a[2], b.b[2], t) / 2, d = Math.hypot(dx - cx, y - cy) / hw; const in1 = d <= 1, bin = best && best.d <= 1; if (!best || (in1 && bin && b.rank !== best.b.rank ? b.rank > best.b.rank : in1 !== bin ? in1 : d < best.d)) best = { d, b, t, hw, q: (dx - cx) * b.nx + (y - cy) * b.ny }; } return best; };
  const groove = G.groove;
  const steel = new Uint8Array(W * H), whose = new Array(W * H).fill(null), step = (v) => (v > 0.35 ? 2 : v > -0.35 ? 1 : 0);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const f = field[y * W + x]; if (f.d < 0) continue;
    const px = x + 0.5 - C, dx = Math.abs(px), sx = px < 0 ? -1 : 1, Y = y + 0.5, E = edgeOf(dx, Y), n = near(dx, Y);
    if ((E.up || E.dn) && n.d > 1) { const m = Math.min(E.up ? -E.ot : 99, E.dn ? -E.os : 99); if (E.up && m >= 0 && m < 3.5 && ((x + y) & 1 || m < 1.5)) set(x, y, HU[0]); continue; } // the beam's own shadow on the ceiling
    steel[y * W + x] = 1; whose[y * W + x] = n.b;
    const out = E.up ? E.ot : E.dn ? E.os : 99, d = Math.min(f.d, f.d < 4 ? 99 : out), L = lit(f.nx, f.ny), wide = n.b.wide, E1 = n.hw < 7 ? 2.1 : 3, nl = lit(n.b.nx * sx * Math.sign(n.q), n.b.ny * Math.sign(n.q));
    let c;
    if (out < 1.2) c = HU[0];
    else if (out < 2.2) c = FR[E.up ? 5 : 2];
    else if (f.d < 1) c = HU[0];
    else if (f.d < E1) { const s = step(L); c = [FR[2], FR[4], FR[6]][s]; if (s) rim[y * W + x] = s; }
    else if (groove && !wide && Math.abs(n.q) < 0.7 && n.hw > 4) c = FR[1];
    else if (!wide || d < 9.5) c = line(FR, 3.9 + nl * 1.1 * Math.min(1, Math.abs(n.q) / n.hw + 0.25), x, y);
    else if (d < 10.5) c = nl > 0 ? FR[1] : FR[6];
    else if (d < 11.5) c = nl > 0 ? HU[0] : FR[2];
    else c = line(HU, 3.1 + nl * 0.3 + (hash(x, y) % 13 === 0 ? 0.6 : 0), x, y); // a wide beam's web, let in between its flanges
    set(x, y, c);
  }
  // where a beam butts against the one that runs through: a thin seam, lit on its far lip. A smooth ship (G.cast) is one casting
  if (!G.cast) for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x, b = whose[i]; if (!b || field[i].d < 2.2) continue;
    for (const [a, c] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const o = whose[i + a + c * W]; if (!o || o === b || o.rank >= b.rank || field[i + a + c * W].d < 2.2) continue; set(x + a, y + c, HU[1]); if (whose[i + a * 2 + c * 2 * W] === o && field[i + a * 2 + c * 2 * W].d > 2.2) set(x + a * 2, y + c * 2, FR[a + c > 0 ? 5 : 4]); } }
  // bolts: along each beam from joint to joint, evenly; one row down the middle of a narrow beam, one on each flange of a wide one
  const [kind, every] = G.bolts || ["rivet", 12];
  const put = (X, Y, c) => { if (X > 0 && Y > 0 && X < W - 1 && Y < H - 1 && steel[Y * W + X] && field[Y * W + X].d > 1.4) set(X, Y, c); };
  const HEAD = { // each ship's own fastening, small enough for a thin frame: [dx, dy, shade]
    rivet: [[0, 0, FR[6]], [1, 0, FR[4]], [0, 1, FR[4]], [1, 1, FR[1]]], // a domed rivet
    hex: [[-1, -1, ST[6]], [0, -1, ST[5]], [1, -1, ST[4]], [-1, 0, ST[5]], [0, 0, ST[2]], [1, 0, ST[2]], [-1, 1, ST[3]], [0, 1, ST[2]], [1, 1, ST[1]], [2, 0, HU[0]], [2, 1, HU[0]], [0, 2, HU[0]], [1, 2, HU[0]]], // a hex head
    flush: [[0, 0, FR[1]]], // a countersunk one
    screw: [[0, 0, G.brass ? [244, 220, 144] : ST[6]], [1, 0, G.brass ? [168, 128, 48] : ST[3]], [0, 1, G.brass ? [168, 128, 48] : ST[3]], [1, 1, HU[0]]], // a bright screw
  };
  const bolt = (x, y, as) => { for (const [a, b, c] of HEAD[as]) put(Math.round(x) + a, Math.round(y) + b, c); };
  if (kind !== "none") for (const b of bars) { const r0 = gap(b.a), r1 = gap(b.b), len = b.l - r0 - r1, hw = (b.a[2] + b.b[2]) / 4; if (len < 4) continue;
    const n = Math.max(1, Math.round(len / (every * Math.max(0.8, Math.sqrt(hw / 5.5))))), ends = kind === "ends", as = kind === "pair" ? "rivet" : ends ? "hex" : kind;
    if (kind === "weld") { for (let at = r0 - 3; at < b.l - r1 + 3; at += 1) for (const sg of [-1, 1]) put(Math.round(C + sg * (b.a[0] + b.ux * at) - 0.5), Math.round(b.a[1] + b.uy * at - 0.5), at % 4 < 2 ? FR[6] : FR[2]); continue; } // a weld bead down the seam
    for (let j = 0; j <= n; j++) { if (ends && j > 0 && j < n) continue; for (const u of kind === "pair" || (ends && len > 40) ? [-2, 2] : [0]) { const at = r0 + (len * j) / n + (ends ? (j ? -4 : 4) + u * 1.6 : u), w = lerp(b.a[2], b.b[2], at / b.l) / 2, x = b.a[0] + b.ux * at, y = b.a[1] + b.uy * at;
      for (const q of b.wide ? [-(w - 5.5), w - 5.5] : [0]) for (const sg of [-1, 1]) bolt(C + sg * (x + b.nx * q) - 0.5, y + b.ny * q - 0.5, as); } } }
  for (let k = 0; k < 420; k++) { const x = (rnd() * W) | 0, y = (rnd() * H) | 0, i = y * W + x; if (steel[i] && field[i].d > 4.5 && FR.indexOf(get(x, y)) > 2) ship.wear(x, y); } // worn paint
};
