// The capital ships' bridges (src/capital.js): each painted from her wide window mask as the ship types' cabins are, in
// her own paint, and what she sees of herself through her glass: her deck running out to the bow, her main turrets on it.
//   python prep.py <outdir> && node capital.cjs <outdir>     <outdir>/capital/<id>_wide_on, _off, _out .png, <outdir>/capital-data.json
//   node capital.cjs <outdir> <id> <field.json>              one bridge from a field of its own (python prep.py --mask)
const fs = require("fs"), path = require("path");
const K = require("./cockpits.cjs");
const { CAPITALS } = require("./src/capital.js");
const W = K.WIDE, H = K.H;
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

// ---------- the Kestrel from her own bridge ----------
// Her island stands on the starboard roof, so her middle line is at the left hand: the roof deck runs out ahead to her
// pointed bow, the two forward main turrets on it one behind the other, and past her starboard edge there is nothing
// but the drop. Ship units as Hardstep's hull has them (x along her, bow at 78; z across, starboard positive; her roof
// is 32 across to x 52, then tapers). The eye is set lower and further aft than the glass box truly is, so the deck
// and the turrets stand in the lower part of the windows and leave the sky clear: a picture, not a survey.
function kestrelDeck() {
  const buf = new Array(W * H).fill(null), N = ["#0a0f18", "#101826", "#182334", "#223044", "#2e3f56", "#3d506a", "#536884"].map(hex), A = ["#4a2c08", "#a86a14", "#f0b040"].map(hex);
  const X0 = -44, ZC = 15, EYE = 16, F = 300, VX = 360, VY = 100;
  const set = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < H) buf[y * W + x] = c; };
  const half = (X) => (X < -74 || X > 78 ? -1 : X <= 52 ? 16 : X <= 74 ? 16 - ((X - 52) / 22) * 10 : 6 - ((X - 74) / 4) * 6);
  const proj = (X, Y, Z) => { const d = X - X0; return [VX + (F * (Z - ZC)) / d, VY + (F * (EYE - Y)) / d]; };
  const hash = (a, b) => (((a * 73856093) ^ (b * 19349663)) >>> 0) % 97;
  // the roof deck: plates of different ages in flat tones, the seams between them, a lit edge and its gutter
  for (let y = VY + 1; y < H; y++) for (let x = 0; x < W; x++) {
    const d = (F * EYE) / (y + 0.5 - VY), X = X0 + d, Z = ZC + ((x + 0.5 - VX) * d) / F, hw = half(X); if (hw < 0 || Math.abs(Z) > hw) continue;
    const px = F / d, edge = (hw - Math.abs(Z)) * px, cx = Math.floor(X / 7), cz = Math.floor((Z + 16) / 5.34), age = hash(cx, cz);
    let c = N[age % 9 === 0 ? 2 : age % 7 === 0 ? 4 : 3];
    if (d > 84 && c === N[4]) c = N[3]; // far off the plates run together
    const fz = Math.abs((Z + 16) / 5.34 - Math.round((Z + 16) / 5.34)) * 5.34 * px, fx = Math.abs(X / 7 - Math.round(X / 7)) * 7 * ((F * EYE) / (d * d));
    if (fz < 0.55 || (d < 80 && fx < 0.55)) c = N[1];
    if (Math.abs(Z) * px < 0.7 && X > 45 && X < 76 && Math.floor(X / 3) % 2 === 0) c = A[1]; // her middle line, painted, forward of the guns
    if (edge < 1.2) c = N[5]; else if (edge < 2.4) c = N[1];
    buf[y * W + x] = c;
  }
  for (let X = 24; X <= 72; X += 12) { const [x, y] = proj(X, 0, half(X) - 0.9); set(x, y, A[2]); set(x, y + 1, A[0]); } // deck edge lamps down her starboard side
  // flat faces in ship space, far to near
  const inside = (q, x, y) => { let s = 0; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length], cr = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]); if (cr === 0) continue; if (s && Math.sign(cr) !== s) return false; s = Math.sign(cr); } return true; };
  const line = (a, b, c) => { const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) | 0 || 1; for (let k = 0; k <= n; k++) set(a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n, c); };
  const face = (pts, c, rim = N[0]) => { const q = pts.map((p) => proj(...p)), xs = q.map((p) => p[0]), ys = q.map((p) => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++) if (inside(q, x + 0.5, y + 0.5)) set(x, y, typeof c === "function" ? c(x, y) : c);
    if (rim) for (let i = 0; i < q.length; i++) line(q[i], q[(i + 1) % q.length], rim); };
  function turret(cx, by, th) { // a twin turret on its barbette, trained th round to starboard: by is how high the barbette stands (the after one fires over the forward one)
    const f = [Math.cos(th), Math.sin(th)], r = [-Math.sin(th), Math.cos(th)], L = 4.5, B = 4, y1 = by + 2.9, toLight = [0.4, -0.92];
    const at = (a, b, y) => [cx + f[0] * a + r[0] * b, y, f[1] * a + r[1] * b]; // a along her barrels, b across her
    face([[-L, -B], [L, -B], [L, B], [-L, B]].map(([a, b]) => { const p = at(a, b, 0); return [p[0] - 1.5, 0, p[2] + 3.4]; }), N[1], null); // her shadow on the deck, away from the light
    for (const b of [-1.4, 1.4]) { const p = proj(...at(L, b, by + 1.5)), q = proj(...at(L + 13, b, by + 1.8)); // the barrels
      line(p, q, N[6]); line([p[0], p[1] + 1], [q[0], q[1] + 1], N[2]); line([p[0], p[1] + 2], [q[0] - 1, q[1] + 2], N[0]); set(q[0], q[1], N[0]); set(q[0], q[1] + 1, N[0]); }
    { const t = proj(cx, by, 0), g = proj(cx, 0, 0), hw = (3.6 * F) / (cx - X0); // the barbette: a drum, its far side in shade
      for (let y = Math.round(t[1]); y <= Math.round(g[1]); y++) for (let x = Math.round(t[0] - hw); x <= Math.round(t[0] + hw); x++) { const u = (x - t[0]) / hw;
        set(x, y, Math.abs(u) > 0.92 || y === Math.round(g[1]) ? N[0] : u < -0.35 ? N[4] : u < 0.45 ? N[3] : N[2]); } }
    const sides = [[-L, -B, -L, B, [-f[0], -f[1]]], [L, -B, L, B, f], [-L, B, L, B, r], [-L, -B, L, -B, [-r[0], -r[1]]]].map(([a0, b0, a1, b1, n]) => {
      const m = at((a0 + a1) / 2, (b0 + b1) / 2, by), to = [X0 - m[0], ZC - m[2]], lit = n[0] * toLight[0] + n[1] * toLight[1];
      return { pts: [at(a0, b0, by), at(a1, b1, by), at(a1, b1, y1), at(a0, b0, y1)], seen: n[0] * to[0] + n[1] * to[1] > 0, far: Math.hypot(...to), c: lit > 0.3 ? N[4] : lit > -0.3 ? N[3] : N[2] }; });
    for (const q of sides.filter((q) => q.seen).sort((p, q) => q.far - p.far)) face(q.pts, q.c);
    face([at(-L, -B, y1), at(-L, B, y1), at(L, B, y1), at(L, -B, y1)], N[5]); // her roof, in the light
    const h = proj(...at(-1.5, -1.6, y1)); set(h[0], h[1], N[2]); set(h[0] + 1, h[1], N[2]); set(h[0], h[1] - 1, N[6]); set(h[0] + 1, h[1] - 1, N[6]); // a hatch
    const e = proj(...at(1.5, 0, y1)), e2 = proj(...at(1.5, 0, y1 + 1.1)); line(e, e2, N[6]); set(e2[0] + 1, e2[1], N[4]); // her sight hood
  }
  turret(37, 1.2, 0.5); turret(27, 4.8, 0.75);
  return buf;
}
const OUTSIDE = { kestrel: kestrelDeck };

const OUT = process.argv[2] || "out", ONE = process.argv[3], FIELD = process.argv[4];
if (require.main === module) {
  const masks = ONE ? { [ONE]: JSON.parse(fs.readFileSync(FIELD, "utf8")) } : JSON.parse(fs.readFileSync(path.join(OUT, "masks.json"), "utf8")), data = {};
  fs.mkdirSync(path.join(OUT, "capital"), { recursive: true });
  for (const [id, c] of Object.entries(CAPITALS)) {
    if (ONE && id !== ONE) continue;
    const m = masks[id], ship = K.cabin(id, c.paint, c.cut, c.seed), file = (s) => path.join(OUT, "capital", id + "_wide_" + s + ".png");
    K.use(ship, m);
    K.save(K.draw(ship, true), file("on"), { scale: 1 }); K.save(K.draw(ship, false), file("off"), { scale: 1 });
    if (OUTSIDE[id]) K.save(OUTSIDE[id](), file("out"), { w: W, scale: 1 });
    data[id] = { ...K.glassMap(m, K.OX, K.BOX), wide: K.glassMap(m, 0, K.WIDE) };
    console.log("ok", id);
  }
  fs.writeFileSync(path.join(OUT, "capital-data.json"), JSON.stringify(data));
}
