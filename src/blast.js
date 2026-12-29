// Explosions on the pixel grid: fireballs painted at their own size (never scaled), in five flavours, in a few shapes,
// played as recipes of steps over time: a flash, the core, secondary pops, flame tongues, shock rings, sparks, smoke
// coloured by what burns, and on the big ones a patch that keeps burning a moment. No two blasts come out the same:
// each one has its own dice, picks its counts, its shapes, a flip and a quarter turn.
// Two layers: "out" (on her hull, seen through the glass) and "in" (in the cockpit, over it). The host draws each layer
// where it belongs. No DOM, no clock: step() once a 60 Hz frame, draw() as often as asked.
import { BAYER, mulberry, hyp } from "./util.js";

/** What burns: the fire ramp, hottest first, and the smoke it leaves (light, body, shadow). */
export const FLAVOURS = {
  fuel: { pal: [[255, 255, 238], [255, 238, 160], [255, 196, 74], [244, 134, 38], [204, 74, 28], [138, 40, 24]], smoke: [[46, 42, 44], [26, 24, 26], [12, 11, 12]] },
  oil: { pal: [[255, 232, 170], [252, 184, 70], [232, 112, 26], [196, 62, 14], [140, 32, 10], [84, 18, 8]], smoke: [[34, 28, 26], [18, 14, 13], [7, 5, 5]] },
  reactor: { pal: [[255, 255, 255], [224, 250, 255], [150, 222, 255], [86, 156, 255], [240, 150, 70], [170, 72, 36]], smoke: [[238, 242, 248], [198, 206, 216], [150, 158, 172]] },
  electric: { pal: [[255, 255, 255], [226, 238, 255], [164, 198, 255], [108, 138, 250], [68, 86, 208], [38, 46, 140]], smoke: [[152, 154, 162], [112, 114, 124], [76, 78, 88]] },
  chemical: { pal: [[255, 255, 228], [238, 250, 146], [186, 218, 66], [126, 176, 38], [78, 126, 30], [42, 78, 22]], smoke: [[112, 126, 102], [80, 92, 74], [50, 60, 46]] },
};
/** The radii fireballs are painted at. A blast asks for a size and gets the nearest one, drawn 1:1. */
export const RADII = [8, 12, 16, 24, 32, 48, 64];
export const snapR = (r) => RADII.reduce((b, v) => (Math.abs(v - r) < Math.abs(b - r) ? v : b), RADII[0]);
export const RECIPE_NAMES = ["pop", "burst", "fuel", "string", "reactor", "crackle", "rupture"];
const variants = (R) => (R >= 48 ? 2 : 3);
const shapeOf = (R, v) => (R >= 48 ? ["billow", "lopsided"] : R >= 24 ? ["round", "lopsided", "billow"] : ["burst", "round", "lopsided"])[v];
const framesOf = (R) => (R >= 48 ? 16 : R >= 24 ? 14 : 10);
const dz = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
const css = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;

/** One frame of one fireball, painted a few rows at a time: rows(n) paints n more and is true once it is whole. */
function painter(K, flav, R, v, f) {
  const F = FLAVOURS[flav], shape = shapeOf(R, v), N = framesOf(R), seed = (R * 7919 + v * 104729 + flav.length * 31 + flav.charCodeAt(0) * 977) | 0;
  const r = mulberry(seed), n = shape === "billow" ? 48 : shape === "burst" ? 14 : 24;
  const rag = Array.from({ length: n }, (_, k) => (shape === "burst" ? (k % 2 ? 0.42 + r() * 0.2 : 0.86 + r() * 0.14) : 0.72 + r() * 0.28));
  const lumps = shape === "billow" ? Array.from({ length: 9 }, () => [r() * 6.28, 0.3 + r() * 0.45, 0.18 + r() * 0.16]) : [];
  const th = r() * 6.28, ct = Math.cos(th), st = Math.sin(th), lop = shape === "lopsided";
  const t = f / (N - 1), rad = R * (0.35 + 0.65 * Math.sqrt(t)) * (lop ? 0.74 : 1), heat = 1 - t;
  const reach = (rad * (lop ? 1.4 : 1.25)) ** 2, S = 2 * R + 1, nl = lumps.length, lx = new Float64Array(nl), ly = new Float64Array(nl), lw = new Float64Array(nl);
  lumps.forEach(([la, lr, ls], k) => { lx[k] = Math.cos(la) * lr * rad; ly[k] = Math.sin(la) * lr * rad; lw[k] = ls * rad * 1.6; });
  const ramp = [...F.pal, ...F.smoke], last = ramp.length - 1, burnt = (t - 0.55) * 1.8;
  const canvas = K.canvasOf(S, S), cx = canvas.getContext("2d"), im = cx.createImageData(S, S), px = im.data;
  let y = 0;
  return { canvas, rows(count) {
    for (const y1 = Math.min(S, y + count); y < y1; y++) for (let x = 0; x < S; x++) {
      let dx = x - R, dy = y - R; if (dx * dx + dy * dy > reach) continue;
      if (lop) { const u = dx * ct + dy * st, w = -dx * st + dy * ct; dx = u / 1.35 + rad * 0.12; dy = w / 0.78; } // stretched one way, burning out from one end
      const a = Math.atan2(dy, dx), k = ((a + Math.PI) / 6.2832) * n, k0 = Math.floor(k), uu = k - k0, e0 = rag[k0 % n], e1 = rag[(k0 + 1) % n];
      let d = hyp(dx, dy) / (rad * (e0 + (e1 - e0) * uu));
      for (let q = 0; q < nl; q++) { const ld = hyp(dx - lx[q], dy - ly[q]) / lw[q]; d = Math.min(d, 0.55 + ld * 0.5); }
      if (d > 1) continue;
      const z = dz(x, y);
      if (t > 0.55 && d < burnt && z < 0.9) continue; // burnt out from the middle
      if (t > 0.6 && z > 1.4 - t) continue; // the smoke thins
      const val = d * 0.7 + (1 - heat) * 0.9 + (z - 0.5) * 0.3, c = ramp[Math.max(0, Math.min(last, Math.floor(val * ramp.length * 0.6)))], o = (y * S + x) * 4;
      px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2]; px[o + 3] = 255;
    }
    if (y >= S && count > 0) cx.putImageData(im, 0, 0);
    return y >= S;
  } };
}

/** A dithered smoke puff: radius r, density lv 1 (wisp) to 4 (thick), lit from the top left in the flavour's smoke. */
function puffSprite(K, flav, r, lv) {
  const S = 2 * r + 1, c = K.canvasOf(S, S), x = c.getContext("2d"), im = x.createImageData(S, S), d = im.data, sm = FLAVOURS[flav].smoke;
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const dx = i - r, dy = j - r, e = hyp(dx, dy) / (r + 0.5); if (e > 1) continue;
    if (BAYER[j & 3][i & 3] >= lv * 4 - (e > 0.7 ? 3 : 0)) continue;
    const col = dx + dy < -r * 0.5 ? sm[0] : dx + dy > r * 0.6 ? sm[2] : sm[1], o = (j * S + i) * 4;
    d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
  }
  x.putImageData(im, 0, 0); return c;
}
/** The flash disc: solid, then dithered away. */
function flashSprite(K, R, lv) {
  const S = 2 * R + 1, c = K.canvasOf(S, S), x = c.getContext("2d"), im = x.createImageData(S, S), d = im.data;
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const e = hyp(i - R, j - R) / (R + 0.5); if (e > 1 || BAYER[j & 3][i & 3] >= [16, 9, 4][lv] - (e > 0.6 ? 2 : 0)) continue; const o = (j * S + i) * 4; d[o] = 255; d[o + 1] = 252; d[o + 2] = 236; d[o + 3] = 255; }
  x.putImageData(im, 0, 0); return c;
}
const PUFF_R = [2, 3, 4, 6, 8, 11];

const CACHE = new WeakMap();
/**
 * K: { envKey, canvasOf, emit, calm() }. onBlast(x, y, strength, reach, flav, layer, blast) is told when each blast's core
 * goes up (the host pushes its debris with it).
 */
export function createBlasts(K, onBlast) {
  const C = (K.envKey && CACHE.get(K.envKey)) || { sets: new Map(), puffs: new Map(), flashes: new Map(), queue: [], job: null }; if (K.envKey) CACHE.set(K.envKey, C);
  let list = [], puffs = [], frame = 0, lastPop = -99, lastRing = -99;
  const setOf = (flav, R, v) => { const k = flav + ":" + R + ":" + v; let s = C.sets.get(k); if (!s) C.sets.set(k, (s = { flav, R, v, N: framesOf(R), frames: [] })); return s; };
  const frameOf = (s, f) => { if (!s.frames[f]) { const p = painter(K, s.flav, s.R, s.v, f); p.rows(2 * s.R + 1); s.frames[f] = p.canvas; } return s.frames[f]; };
  const puffOf = (flav, si, lv) => { const k = flav + si + ":" + lv; let c = C.puffs.get(k); if (!c) C.puffs.set(k, (c = puffSprite(K, flav, PUFF_R[si], lv))); return c; };
  const flashOf = (R, lv) => { const k = R + ":" + lv; let c = C.flashes.get(k); if (!c) C.flashes.set(k, (c = flashSprite(K, R, lv))); return c; };

  /** Queue every variant of these fireballs to be painted ahead, a budget of pixels a tick (warm). */
  function want(flav, R) { for (let v = 0; v < variants(R); v++) { const s = setOf(flav, R, v); if (!s.queued) { s.queued = true; C.queue.push(s); } } }
  function warm(budget) {
    while (budget > 0) {
      if (!C.job) {
        let q = null, f = -1;
        while (C.queue.length) { q = C.queue[0]; f = -1; for (let i = 0; i < q.N; i++) if (!q.frames[i]) { f = i; break; } if (f >= 0) break; C.queue.shift(); q = null; }
        if (!q) return; C.job = { q, f, p: painter(K, q.flav, q.R, q.v, f) };
      }
      const j = C.job, S = 2 * j.q.R + 1, n = Math.max(1, Math.min(S, Math.ceil(budget / S)));
      budget -= n * S;
      if (j.p.rows(n)) { if (!j.q.frames[j.f]) j.q.frames[j.f] = j.p.canvas; C.job = null; }
    }
  }

  // ---------- recipes: what a blast is made of ----------
  function ball(B, R, dx, dy, delay, rate, flav) { const v = (B.r() * variants(R)) | 0; B.balls.push({ s: setOf(flav || B.flav, R, v), dx: Math.round(dx), dy: Math.round(dy), delay: delay | 0, rate: rate || (R >= 48 ? 3 : 2), fl: B.r() < 0.5, tn: (B.r() * 4) | 0, main: !B.balls.length }); }
  function ring(B, kind, delay, sp, life) { const r = B.r(); B.rings.push({ kind, delay: delay | 0, sp, life, ratio: kind === "ellipse" ? 0.35 + r * 0.25 : 1, rot: B.r() * 3.14, size: kind === "dust" ? 3 : B.R >= 32 ? 2 : 1 }); }
  function tongues(B, n, delay, len) { for (let k = 0; k < n; k++) { const a = B.dir != null ? B.dir + (B.r() - 0.5) * 1.6 : B.r() * 6.28, v = len * (0.12 + B.r() * 0.1); B.tongues.push({ delay: (delay + B.r() * 4) | 0, a, v, x: 0, y: 0, life: 0, max: 14 + ((B.r() * 12) | 0), trail: [] }); } }
  function sparks(B, n, sp) { for (let k = 0; k < n; k++) { const a = B.r() * 6.28, v = sp * (0.4 + B.r()); B.sparks.push({ x: 0, y: 0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: 12 + B.r() * 24 }); } }
  const R_ = (B, f, lo = 8) => snapR(Math.max(lo, B.R * f));
  const RECIPES = {
    pop(B) { ball(B, B.R, 0, 0, 0); if (B.r() < 0.5) ball(B, R_(B, 0.6), (B.r() - 0.5) * B.R, (B.r() - 0.5) * B.R, 3 + B.r() * 6); if (B.r() < 0.2) ring(B, "thin", 1, 3 + B.R * 0.1, 10); sparks(B, 6, 2); B.smoke = 1 + ((B.r() * 2) | 0); B.flash = B.R >= 16 ? 1 : 0; },
    burst(B) { ball(B, B.R, 0, 0, 0); const n = 2 + ((B.r() * 2) | 0); for (let k = 0; k < n; k++) { const a = B.r() * 6.28, d = B.R * (0.5 + B.r() * 0.7); ball(B, R_(B, 0.4 + B.r() * 0.3), Math.cos(a) * d, Math.sin(a) * d, 3 + B.r() * 18); }
      tongues(B, (B.r() * 4) | 0, 0, B.R * 2); if (B.r() < 0.7) ring(B, "thin", 1, 3 + B.R * 0.12, 14); sparks(B, 12, 2.6); B.smoke = 3 + ((B.r() * 3) | 0); B.flash = 2; },
    fuel(B) { ball(B, B.R, 0, 0, 0, 0, B.r() < 0.5 ? "oil" : "fuel"); const n = 3 + ((B.r() * 3) | 0); for (let k = 0; k < n; k++) { const a = B.r() * 6.28, d = B.R * (0.4 + B.r() * 0.9); ball(B, R_(B, 0.35 + B.r() * 0.35), Math.cos(a) * d, Math.sin(a) * d, 4 + B.r() * 26, 0, B.r() < 0.4 ? "oil" : "fuel"); }
      tongues(B, 3 + ((B.r() * 4) | 0), 0, B.R * 2.2); if (B.r() < 0.5) ring(B, B.r() < 0.5 ? "dust" : "thin", 2, 2 + B.R * 0.08, 24); sparks(B, 16, 3); B.smoke = 6 + ((B.r() * 5) | 0); B.flash = 2; B.patch = 30 + ((B.r() * 30) | 0); },
    string(B) { const n = 4 + ((B.r() * 5) | 0), a = B.dir != null ? B.dir : B.r() * 6.28, step = B.R * 0.8; for (let k = 0; k < n; k++) ball(B, R_(B, k === 0 ? 1 : 0.5 + B.r() * 0.4), Math.cos(a) * step * k + (B.r() - 0.5) * 6, Math.sin(a) * step * k + (B.r() - 0.5) * 6, k * (3 + B.r() * 3));
      sparks(B, 10, 2.4); B.smoke = n; B.flash = 1; },
    reactor(B) { ball(B, B.R, 0, 0, 0, 0, "reactor"); for (let k = 0; k < 2; k++) { const a = B.r() * 6.28, d = B.R * 0.7; ball(B, R_(B, 0.35), Math.cos(a) * d, Math.sin(a) * d, 6 + B.r() * 14, 0, "electric"); }
      ring(B, "double", 0, 5 + B.R * 0.14, 18); tongues(B, 6 + ((B.r() * 5) | 0), 0, B.R * 2.4); sparks(B, 20, 3.4); B.smoke = 6 + ((B.r() * 3) | 0); B.smokeFlav = "reactor"; B.flash = 3; },
    crackle(B) { const n = 2 + ((B.r() * 3) | 0); for (let k = 0; k < n; k++) ball(B, B.r() < 0.6 ? 8 : 12, (B.r() - 0.5) * B.R * 1.6, (B.r() - 0.5) * B.R * 1.6, k * (2 + B.r() * 8), 2, "electric"); sparks(B, 18, 2.2); B.smoke = 2; B.smokeFlav = "electric"; },
    rupture(B) { tongues(B, 5 + ((B.r() * 5) | 0), 0, B.R * 2.6); ball(B, B.R, 0, 0, 4); for (let k = 0; k < 2; k++) { const a = (B.dir ?? B.r() * 6.28) + (B.r() - 0.5) * 1.2, d = B.R * (0.6 + B.r() * 0.6); ball(B, R_(B, 0.45), Math.cos(a) * d, Math.sin(a) * d, 8 + B.r() * 12); }
      ring(B, "ellipse", 4, 4 + B.R * 0.12, 18); sparks(B, 14, 3); B.smoke = 4 + ((B.r() * 3) | 0); B.flash = 2; },
  };
  const STRENGTH = { pop: 0.5, burst: 1, fuel: 1.6, string: 1.1, reactor: 2, crackle: 0.35, rupture: 1.4 };

  /** A blast at screen (x, y). o: { R (wanted radius), flav, delay (ticks), dir (radians, which way it throws), layer, seed, quiet (no pop/ring events) }. */
  function add(recipe, x, y, o = {}) {
    const R = snapR(o.R || 24), r = mulberry(o.seed ?? ((x * 73856093) ^ (y * 19349663) ^ (frame * 83492791) ^ list.length)), flav = FLAVOURS[o.flav] ? o.flav : "fuel";
    const B = { recipe, x: Math.round(x), y: Math.round(y), R, flav, smokeFlav: null, r, t: -(o.delay | 0), layer: o.layer || "in", dir: o.dir, balls: [], rings: [], tongues: [], sparks: [], smoke: 0, flash: 0, patch: 0, fired: false, quiet: !!o.quiet };
    (RECIPES[recipe] || RECIPES.burst)(B);
    B.smokeFlav = B.smokeFlav || flav;
    B.strength = (STRENGTH[recipe] || 1) * (R / 24);
    B.end = Math.max(...B.balls.map((b) => b.delay + b.rate * b.s.N), ...B.rings.map((g) => g.delay + g.life), ...B.tongues.map((g) => g.delay + g.max), 40, B.patch);
    list.push(B); return B;
  }
  function puff(x, y, flav, vx = 0, vy = 0, si = 1, max = 50, layer = "in") { if (puffs.length > 160) return; puffs.push({ x, y, vx, vy, flav: FLAVOURS[flav] ? flav : "fuel", si, s0: si, life: 0, max, layer }); }

  function step() {
    frame++;
    for (const B of list) {
      B.t++; if (B.t < 1) continue;
      if (!B.fired) { B.fired = true; if (onBlast) onBlast(B.x, B.y, B.strength, B.R * 3.2, B.flav, B.layer, B); }
      for (const b of B.balls) if (!b.main && B.t === Math.max(1, b.delay) && !B.quiet && frame - lastPop >= 5) { lastPop = frame; K.emit("pop", { x: B.x + b.dx, y: B.y + b.dy, size: +(b.s.R / 24).toFixed(2), flavour: b.s.flav, outside: B.layer === "out" }); }
      for (const g of B.rings) if (B.t === Math.max(1, g.delay) && !B.quiet && frame - lastRing >= 6) { lastRing = frame; K.emit("ring", { x: B.x, y: B.y, outside: B.layer === "out" }); }
      for (const tg of B.tongues) { if (B.t < tg.delay) continue; tg.life++; tg.x += Math.cos(tg.a) * tg.v; tg.y += Math.sin(tg.a) * tg.v; tg.v *= 0.9; tg.trail.unshift([tg.x, tg.y]); if (tg.trail.length > 8) tg.trail.pop();
        if (tg.life === tg.max) puff(B.x + tg.x, B.y + tg.y, B.smokeFlav, Math.cos(tg.a) * 0.3, Math.sin(tg.a) * 0.3 - 0.1, 1, 36 + B.r() * 24, B.layer); }
      for (const s of B.sparks) { s.life++; s.x += s.vx; s.y += s.vy; s.vx *= 0.95; s.vy *= 0.95; }
      // smoke as each fireball cools: out of it, drifting outward and up a little, thinning away
      for (const b of B.balls) { const age = B.t - b.delay, at = Math.round(b.rate * b.s.N * 0.55); if (age !== at) continue;
        const n = Math.max(2, Math.round((B.smoke * 1.6 * b.s.R) / (B.R * (B.balls.length > 1 ? 1.4 : 1))));
        for (let k = 0; k < n; k++) { const a = B.r() * 6.28, d = b.s.R * (0.2 + B.r() * 0.5), si = Math.min(5, Math.max(1, Math.round(Math.log2(b.s.R / 4)) + ((B.r() * 2) | 0)));
          puff(B.x + b.dx + Math.cos(a) * d, B.y + b.dy + Math.sin(a) * d, B.smokeFlav, Math.cos(a) * (0.2 + B.r() * 0.5), Math.sin(a) * (0.2 + B.r() * 0.5) - 0.12, si, 36 + B.r() * 36, B.layer); } }
    }
    list = list.filter((B) => B.t < B.end);
    // paint ahead: the frames each fireball shows in the next few ticks, at most two a tick, so a frame is never drawn the
    // tick it was painted (the browser is slow to draw a picture just written)
    let ahead = 2;
    for (const B of list) { if (B.t < -8) continue; for (const b of B.balls) { const age = B.t + 2 - b.delay; if (age < 0) continue; const f = (age / b.rate) | 0; if (f >= b.s.N || b.s.frames[f]) continue; frameOf(b.s, f); if (--ahead <= 0) break; } if (ahead <= 0) break; }
    for (const p of puffs) { p.life++; p.x += p.vx; p.y += p.vy; p.vx *= 0.985; p.vy *= 0.985; p.si = Math.min(5, p.s0 + (((p.life / p.max) * 2.2) | 0)); }
    puffs = puffs.filter((p) => p.life < p.max);
  }

  function blit(vx, c, x, y, fl, tn) {
    const h = c.width >> 1;
    if (!fl && !tn) { vx.drawImage(c, x - h, y - h); return; }
    vx.save(); vx.translate(x, y); if (tn) vx.rotate(tn * 1.5707963267948966); if (fl) vx.scale(-1, 1); vx.drawImage(c, -h, -h); vx.restore();
  }
  function drawRing(vx, B, g) {
    const t = B.t - g.delay; if (t < 0 || t >= g.life) return;
    const pal = FLAVOURS[B.flav].pal, sm = FLAVOURS[B.smokeFlav].smoke, u = t / g.life;
    const parts = g.kind === "double" ? [[g.sp * 1.6, pal[0], 1, 0], [g.sp, pal[2], 2, 3]] : [[g.sp, null, g.size, 0]];
    for (const [sp, col0, size, lag] of parts) {
      const tt = t - lag; if (tt < 0) continue; const R = 4 + tt * sp; if (R > 260) continue;
      const c = col0 || (g.kind === "dust" ? sm[(tt >> 2) % 2] : u < 0.25 ? pal[0] : u < 0.55 ? pal[2] : pal[4]), keep = (g.kind === "dust" ? 0.55 : 1) - u;
      vx.fillStyle = css(c); const ca = Math.cos(g.rot), sa = Math.sin(g.rot), stp = Math.max(0.012, 1.6 / R);
      for (let a = 0; a < 6.283; a += stp) { const ex = Math.cos(a) * R, ey = Math.sin(a) * R * g.ratio, x = Math.round(B.x + ex * ca - ey * sa), y = Math.round(B.y + ex * sa + ey * ca); if (dz(x, y) < keep) vx.fillRect(x, y, size, size); }
    }
  }
  /** Draw a layer. which: "all", "young" (blasts under 30 ticks old: over the flying wreckage) or "old" (them and the smoke: under it). */
  function draw(vx, layer, which = "all") {
    const calm = K.calm && K.calm();
    if (which !== "young") for (const p of puffs) { if (p.layer !== layer) continue; const lv = 4 - Math.floor((p.life / p.max) * 4); if (lv < 1) continue; blit(vx, puffOf(p.flav, p.si, lv), Math.round(p.x), Math.round(p.y), false, 0); }
    for (const B of list) {
      if (B.layer !== layer || B.t < 1) continue; if (which === "young" && B.t >= 30) continue; if (which === "old" && B.t < 30) continue;
      const pal = FLAVOURS[B.flav].pal;
      if (!calm) for (const g of B.rings) drawRing(vx, B, g);
      for (const b of B.balls) { const age = B.t - b.delay; if (age < 0) continue; const f = (age / b.rate) | 0; if (f >= b.s.N) continue; blit(vx, frameOf(b.s, f), B.x + b.dx, B.y + b.dy, b.fl, b.tn); }
      if (B.patch && B.t > 10 && B.t < B.patch) for (let k = 0; k < 3; k++) { const s = setOf("fuel", 8, k % 3), f = 2 + (((B.t + k * 3) >> 2) % 5), a = k * 2.1 + B.t * 0.05; blit(vx, frameOf(s, f), Math.round(B.x + Math.cos(a) * B.R * 0.4), Math.round(B.y + Math.sin(a) * B.R * 0.3 - (B.t & 3)), k & 1, 0); } // it keeps burning a moment
      for (const tg of B.tongues) { if (B.t < tg.delay || tg.life >= tg.max) continue; const u = tg.life / tg.max; // flame tongues: a continuous streak, thick and white at the head
        for (let k = 0; k < tg.trail.length - 1; k++) { const [x0, y0] = tg.trail[k], [x1, y1] = tg.trail[k + 1], n = Math.max(1, Math.ceil(hyp(x1 - x0, y1 - y0))), ci = Math.min(pal.length - 1, k + ((u * 3) | 0)), w = k < 2 && u < 0.6 ? 2 : 1;
          vx.fillStyle = css(pal[ci]); for (let q = 0; q < n; q++) { const px = Math.round(B.x + x0 + ((x1 - x0) * q) / n), py = Math.round(B.y + y0 + ((y1 - y0) * q) / n); if (u > 0.5 && dz(px, py) > 1.5 - u) continue; vx.fillRect(px, py, w, w); } } }
      for (const s of B.sparks) { if (s.life >= s.max) continue; const u = s.life / s.max; vx.fillStyle = css(u < 0.3 ? pal[0] : u < 0.6 ? pal[2] : pal[4]); const x = Math.round(B.x + s.x), y = Math.round(B.y + s.y); vx.fillRect(x, y, 1, 1);
        if (u < 0.5) { const sp = hyp(s.vx, s.vy) || 1; vx.fillRect(Math.round(x - (s.vx / sp) * 2), Math.round(y - (s.vy / sp) * 2), 1, 1); } }
      if (B.flash && B.t <= B.flash + 2) blit(vx, flashOf(snapR(B.R * (0.45 + 0.1 * B.flash)), Math.max(0, Math.min(2, B.t - B.flash))), B.x, B.y, false, 0); // solid white, then dithered away
    }
  }

  return {
    add, puff, want, warm, step, draw,
    get count() { return list.length; }, get smoke() { return puffs.length; },
    /** Live blasts (tests and the host's own checks). */
    get list() { return list; },
    clear() { list = []; puffs = []; },
    /** As when it was made: nothing burning, its own frame count from the start (the painted frames are kept). */
    fresh() { list = []; puffs = []; frame = 0; lastPop = lastRing = -99; },
  };
}
