// Made by the effects kit my games share (0.1.0, ff65e54): do not edit it here.
// Explosions on the screen, on the pixel grid: fireballs painted at their own size in five flavours and a few shapes, played as recipes of
// steps over time (a flash, the core, secondary pops, tongues of flame, shock rings, sparks, smoke coloured by what burns).
// createBlasts(K, onBlast). K: { envKey, canvasOf(w, h), emit(what, e), calm() }; onBlast(x, y, strength, reach, flav, layer, blast) is told when
// each blast goes up. It returns add(recipe, x, y, { R, flav, delay, dir, layer, seed, quiet }), puff, step() 60 times a second,
// draw(ctx, layer "in" or "out", which "all", "young" or "old"), want(flav, R) and warm(budget) to paint ahead, count, smoke, list, clear, fresh.
var BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5]
];
var FLAVOURS = {
  fuel: {
    pal: [16777198, 16772768, 16761930, 16025126, 13388316, 9054232],
    smoke: [3025452, 1710106, 789260]
  },
  oil: {
    pal: [16771242, 16562246, 15233050, 12860942, 9183242, 5509640],
    smoke: [2235418, 1183245, 460037]
  },
  reactor: {
    pal: [16777215, 14744319, 9887487, 5676287, 15767110, 11159588],
    smoke: [15659768, 13029080, 9871020]
  },
  electric: {
    pal: [16777215, 14872319, 10798847, 7113466, 4478672, 2502284],
    smoke: [10001058, 7369340, 5000792]
  },
  chemical: {
    pal: [16777188, 15661714, 12245570, 8302630, 5144094, 2772502],
    smoke: [7372390, 5266506, 3292206]
  }
}, FLAVOUR_NAMES = Object.keys(FLAVOURS);
var FLASH = 16776428;
function bayerAt(x, y) {
  return (BAYER[y & 3][x & 3] + 0.5) / 16;
}
var nextSprite = 1;
function newSprite(w, h) {
  return { w, h, data: new Uint8ClampedArray(w * h * 4), id: nextSprite++ };
}
function put(s, x, y, c) {
  let o = (y * s.w + x) * 4;
  s.data[o] = c >> 16 & 255, s.data[o + 1] = c >> 8 & 255, s.data[o + 2] = c & 255, s.data[o + 3] = 255;
}
function mulberry(a) {
  return () => {
    a |= 0, a = a + 1831565813 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    return t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t, ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
var hyp = (x, y) => Math.sqrt(x * x + y * y);
var PLAIN = /* @__PURE__ */ new Map();
function plainPuff(flav, r, density) {
  let k = flav + ":" + r + ":" + density, s = PLAIN.get(k);
  if (s) return s;
  s = newSprite(2 * r + 1, 2 * r + 1);
  let [lit, body, shadow] = FLAVOURS[flav].smoke;
  for (let j = 0; j < s.h; j++)
    for (let i = 0; i < s.w; i++) {
      let dx = i - r, dy = j - r, e = hyp(dx, dy) / (r + 0.5);
      e > 1 || BAYER[j & 3][i & 3] >= density * 4 - (e > 0.7 ? 3 : 0) || put(s, i, j, dx + dy < -r * 0.5 ? lit : dx + dy > r * 0.6 ? shadow : body);
    }
  return PLAIN.set(k, s), s;
}
var RADII = [8, 12, 16, 24, 32, 48, 64];
function snapR(r) {
  return RADII.reduce((b, v) => Math.abs(v - r) < Math.abs(b - r) ? v : b, RADII[0]);
}
var variants = (R) => R >= 48 ? 2 : 3, framesOf = (R) => R >= 48 ? 16 : R >= 24 ? 14 : 10, shapeOf = (R, v) => (R >= 48 ? ["billow", "lopsided"] : R >= 24 ? ["round", "lopsided", "billow"] : ["burst", "round", "lopsided"])[v];
function fireballPainter(flav, R, v, f) {
  let F = FLAVOURS[flav], shape = shapeOf(R, v), N = framesOf(R), seed = R * 7919 + v * 104729 + flav.length * 31 + flav.charCodeAt(0) * 977 | 0, r = mulberry(seed), n = shape === "billow" ? 48 : shape === "burst" ? 14 : 24, rag = Array.from({ length: n }, (_, k) => shape === "burst" ? k % 2 ? 0.42 + r() * 0.2 : 0.86 + r() * 0.14 : 0.72 + r() * 0.28), lumps = shape === "billow" ? Array.from({ length: 9 }, () => [r() * 6.28, 0.3 + r() * 0.45, 0.18 + r() * 0.16]) : [], th = r() * 6.28, ct = Math.cos(th), st = Math.sin(th), lop = shape === "lopsided", t = f / (N - 1), rad = R * (0.35 + 0.65 * Math.sqrt(t)) * (lop ? 0.74 : 1), heat = 1 - t, reach = (rad * (lop ? 1.4 : 1.25)) ** 2, S = 2 * R + 1, nl = lumps.length, lx = new Float64Array(nl), ly = new Float64Array(nl), lw = new Float64Array(nl);
  lumps.forEach(([la, lr, ls], k) => {
    lx[k] = Math.cos(la) * lr * rad, ly[k] = Math.sin(la) * lr * rad, lw[k] = ls * rad * 1.6;
  });
  let ramp = [...F.pal, ...F.smoke], last = ramp.length - 1, burnt = (t - 0.55) * 1.8, sprite = newSprite(S, S), y = 0;
  return {
    sprite,
    rows(count) {
      for (let y1 = Math.min(S, y + count); y < y1; y++)
        for (let x = 0; x < S; x++) {
          let dx = x - R, dy = y - R;
          if (dx * dx + dy * dy > reach) continue;
          if (lop) {
            let u = dx * ct + dy * st, w = -dx * st + dy * ct;
            dx = u / 1.35 + rad * 0.12, dy = w / 0.78;
          }
          let k = (Math.atan2(dy, dx) + Math.PI) / 6.2832 * n, k0 = Math.floor(k), uu = k - k0, e0 = rag[k0 % n], e1 = rag[(k0 + 1) % n], d = hyp(dx, dy) / (rad * (e0 + (e1 - e0) * uu));
          for (let q = 0; q < nl; q++) {
            let ld = hyp(dx - lx[q], dy - ly[q]) / lw[q];
            d = Math.min(d, 0.55 + ld * 0.5);
          }
          if (d > 1) continue;
          let z = bayerAt(x, y);
          if (t > 0.55 && d < burnt && z < 0.9 || t > 0.6 && z > 1.4 - t) continue;
          let val = d * 0.7 + (1 - heat) * 0.9 + (z - 0.5) * 0.3;
          put(sprite, x, y, ramp[Math.max(0, Math.min(last, Math.floor(val * ramp.length * 0.6)))]);
        }
      return y >= S;
    }
  };
}
var FLASHES = /* @__PURE__ */ new Map();
function flashSprite(R, lv, c) {
  let k = R + ":" + lv + ":" + c, s = FLASHES.get(k);
  if (s) return s;
  let S = 2 * R + 1;
  s = newSprite(S, S);
  for (let j = 0; j < S; j++)
    for (let i = 0; i < S; i++) {
      let e = hyp(i - R, j - R) / (R + 0.5);
      e > 1 || BAYER[j & 3][i & 3] >= [16, 9, 4][lv] - (e > 0.6 ? 2 : 0) || put(s, i, j, c);
    }
  return FLASHES.set(k, s), s;
}
var RECIPE_NAMES = ["pop", "burst", "fuel", "string", "reactor", "crackle", "rupture"], STRENGTH = {
  pop: 0.5,
  burst: 1,
  fuel: 1.6,
  string: 1.1,
  reactor: 2,
  crackle: 0.35,
  rupture: 1.4
}, PUFF_R = [2, 3, 4, 6, 8, 11], SETS = /* @__PURE__ */ new Map();
function setOf(flav, R, v) {
  let k = flav + ":" + R + ":" + v, s = SETS.get(k);
  return s || SETS.set(k, s = { flav, R, v, N: framesOf(R), frames: [] }), s;
}
function frameOf(s, f) {
  let fr = s.frames[f];
  if (!fr) {
    let p = fireballPainter(s.flav, s.R, s.v, f);
    p.rows(2 * s.R + 1), fr = s.frames[f] = p.sprite;
  }
  return fr;
}
var PaintAhead = class {
  constructor(keep) {
    this.keep = keep;
    this.queue = [];
    this.queued = /* @__PURE__ */ new Set();
    this.job = null;
  }
  /** Queue every variant of these fireballs. */
  want(flav, R) {
    for (let v = 0; v < variants(R); v++) {
      let s = setOf(flav, R, v);
      this.queued.has(s) || (this.queued.add(s), this.queue.push(s));
    }
  }
  /** Paint what is queued, `budget` pixels of it. */
  warm(budget) {
    for (; budget > 0; ) {
      if (!this.job) {
        let q = this.queue[0];
        if (!q) return;
        let f = 0;
        for (; f < q.N && q.frames[f] && (!this.keep || this.keep.has(q.frames[f])); ) f++;
        if (f >= q.N) {
          this.queue.shift();
          continue;
        }
        let S2 = 2 * q.R + 1;
        if (q.frames[f]) {
          this.keep.of(q.frames[f]), budget -= S2 * S2;
          continue;
        }
        this.job = { q, f, p: fireballPainter(q.flav, q.R, q.v, f) };
      }
      let j = this.job, S = 2 * j.q.R + 1, n = Math.max(1, Math.min(S, Math.ceil(budget / S)));
      if (budget -= n * S, !j.p.rows(n)) continue;
      let s = j.q.frames[j.f] || (j.q.frames[j.f] = j.p.sprite);
      this.keep && !this.keep.has(s) && this.keep.of(s), this.job = null;
    }
  }
}, AHEAD = new PaintAhead();
function ball(B, R, dx, dy, delay, rate = 0, flav) {
  let v = B.r() * variants(R) | 0;
  B.balls.push({
    s: setOf(flav || B.flav, R, v),
    dx: Math.round(dx),
    dy: Math.round(dy),
    delay: delay | 0,
    rate: rate || (R >= 48 ? 3 : 2),
    fl: B.r() < 0.5,
    tn: B.r() * 4 | 0,
    main: !B.balls.length
  });
}
function ring(B, kind, delay, sp, life) {
  let r = B.r();
  B.rings.push({
    kind,
    delay: delay | 0,
    sp,
    life,
    ratio: kind === "ellipse" ? 0.35 + r * 0.25 : 1,
    rot: B.r() * 3.14,
    size: kind === "dust" ? 3 : B.R >= 32 ? 2 : 1
  });
}
function tongues(B, n, delay, len) {
  for (let k = 0; k < n; k++) {
    let a = B.dir != null ? B.dir + (B.r() - 0.5) * 1.6 : B.r() * 6.28, v = len * (0.12 + B.r() * 0.1);
    B.tongues.push({
      delay: delay + B.r() * 4 | 0,
      a,
      v,
      x: 0,
      y: 0,
      life: 0,
      max: 14 + (B.r() * 12 | 0),
      trail: []
    });
  }
}
function sparks(B, n, sp) {
  for (let k = 0; k < n; k++) {
    let a = B.r() * 6.28, v = sp * (0.4 + B.r());
    B.sparks.push({
      x: 0,
      y: 0,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      life: 0,
      max: 12 + B.r() * 24
    });
  }
}
var R_ = (B, f, lo = 8) => snapR(Math.max(lo, B.R * f)), RECIPES = {
  pop(B) {
    ball(B, B.R, 0, 0, 0), B.r() < 0.5 && ball(B, R_(B, 0.6), (B.r() - 0.5) * B.R, (B.r() - 0.5) * B.R, 3 + B.r() * 6), B.r() < 0.2 && ring(B, "thin", 1, 3 + B.R * 0.1, 10), sparks(B, 6, 2), B.smoke = 1 + (B.r() * 2 | 0), B.flash = B.R >= 16 ? 1 : 0;
  },
  burst(B) {
    ball(B, B.R, 0, 0, 0);
    let n = 2 + (B.r() * 2 | 0);
    for (let k = 0; k < n; k++) {
      let a = B.r() * 6.28, d = B.R * (0.5 + B.r() * 0.7);
      ball(B, R_(B, 0.4 + B.r() * 0.3), Math.cos(a) * d, Math.sin(a) * d, 3 + B.r() * 18);
    }
    tongues(B, B.r() * 4 | 0, 0, B.R * 2), B.r() < 0.7 && ring(B, "thin", 1, 3 + B.R * 0.12, 14), sparks(B, 12, 2.6), B.smoke = 3 + (B.r() * 3 | 0), B.flash = 2;
  },
  fuel(B) {
    ball(B, B.R, 0, 0, 0, 0, B.r() < 0.5 ? "oil" : "fuel");
    let n = 3 + (B.r() * 3 | 0);
    for (let k = 0; k < n; k++) {
      let a = B.r() * 6.28, d = B.R * (0.4 + B.r() * 0.9);
      ball(B, R_(B, 0.35 + B.r() * 0.35), Math.cos(a) * d, Math.sin(a) * d, 4 + B.r() * 26, 0, B.r() < 0.4 ? "oil" : "fuel");
    }
    tongues(B, 3 + (B.r() * 4 | 0), 0, B.R * 2.2), B.r() < 0.5 && ring(B, B.r() < 0.5 ? "dust" : "thin", 2, 2 + B.R * 0.08, 24), sparks(B, 16, 3), B.smoke = 6 + (B.r() * 5 | 0), B.flash = 2, B.patch = 30 + (B.r() * 30 | 0);
  },
  string(B) {
    let n = 4 + (B.r() * 5 | 0), a = B.dir != null ? B.dir : B.r() * 6.28, step = B.R * 0.8;
    for (let k = 0; k < n; k++)
      ball(
        B,
        R_(B, k === 0 ? 1 : 0.5 + B.r() * 0.4),
        Math.cos(a) * step * k + (B.r() - 0.5) * 6,
        Math.sin(a) * step * k + (B.r() - 0.5) * 6,
        k * (3 + B.r() * 3)
      );
    sparks(B, 10, 2.4), B.smoke = n, B.flash = 1;
  },
  reactor(B) {
    ball(B, B.R, 0, 0, 0, 0, "reactor");
    for (let k = 0; k < 2; k++) {
      let a = B.r() * 6.28, d = B.R * 0.7;
      ball(B, R_(B, 0.35), Math.cos(a) * d, Math.sin(a) * d, 6 + B.r() * 14, 0, "electric");
    }
    ring(B, "double", 0, 5 + B.R * 0.14, 18), tongues(B, 6 + (B.r() * 5 | 0), 0, B.R * 2.4), sparks(B, 20, 3.4), B.smoke = 6 + (B.r() * 3 | 0), B.smokeFlav = "reactor", B.flash = 3;
  },
  crackle(B) {
    let n = 2 + (B.r() * 3 | 0);
    for (let k = 0; k < n; k++)
      ball(B, B.r() < 0.6 ? 8 : 12, (B.r() - 0.5) * B.R * 1.6, (B.r() - 0.5) * B.R * 1.6, k * (2 + B.r() * 8), 2, "electric");
    sparks(B, 18, 2.2), B.smoke = 2, B.smokeFlav = "electric";
  },
  rupture(B) {
    tongues(B, 5 + (B.r() * 5 | 0), 0, B.R * 2.6), ball(B, B.R, 0, 0, 4);
    for (let k = 0; k < 2; k++) {
      let a = (B.dir ?? B.r() * 6.28) + (B.r() - 0.5) * 1.2, d = B.R * (0.6 + B.r() * 0.6);
      ball(B, R_(B, 0.45), Math.cos(a) * d, Math.sin(a) * d, 8 + B.r() * 12);
    }
    ring(B, "ellipse", 4, 4 + B.R * 0.12, 18), sparks(B, 14, 3), B.smoke = 4 + (B.r() * 3 | 0), B.flash = 2;
  }
};
function makeBlast(recipe, wx, wy, u, frame, o = {}) {
  let R = snapR(o.R || 24), r = mulberry(o.seed ?? Math.round(wx * 16) * 73856093 ^ Math.round(wy * 16) * 19349663 ^ frame * 83492791), flav = o.flav && FLAVOURS[o.flav] ? o.flav : "fuel", B = {
    recipe,
    wx,
    wy,
    u: Math.max(0.25, u),
    R,
    flav,
    smokeFlav: null,
    r,
    t: -((o.delay ?? 0) | 0),
    dir: o.dir,
    balls: [],
    rings: [],
    tongues: [],
    sparks: [],
    smoke: 0,
    flash: 0,
    patch: 0,
    fired: !1,
    strength: 1,
    end: 40
  };
  return (RECIPES[recipe] || RECIPES.burst)(B), B.smokeFlav = B.smokeFlav || flav, B.strength = (STRENGTH[recipe] || 1) * (R / 24), B.end = Math.max(
    ...B.balls.map((b) => b.delay + b.rate * b.s.N),
    ...B.rings.map((g) => g.delay + g.life),
    ...B.tongues.map((g) => g.delay + g.max),
    40,
    B.patch
  ), B;
}
function stepParts(B, puff) {
  B.fired = !0;
  for (let tg of B.tongues)
    B.t < tg.delay || (tg.life++, tg.x += Math.cos(tg.a) * tg.v, tg.y += Math.sin(tg.a) * tg.v, tg.v *= 0.9, tg.trail.unshift([tg.x, tg.y]), tg.trail.length > 8 && tg.trail.pop(), tg.life === tg.max && puff(tg.x, tg.y, Math.cos(tg.a) * 0.3, Math.sin(tg.a) * 0.3 - 0.1, 1, 36 + B.r() * 24));
  for (let s of B.sparks)
    s.life++, s.x += s.vx, s.y += s.vy, s.vx *= 0.95, s.vy *= 0.95;
  for (let b of B.balls) {
    let age = B.t - b.delay, at = Math.round(b.rate * b.s.N * 0.55);
    if (age !== at) continue;
    let n = Math.max(2, Math.round(B.smoke * 1.6 * b.s.R / (B.R * (B.balls.length > 1 ? 1.4 : 1))));
    for (let k = 0; k < n; k++) {
      let a = B.r() * 6.28, d = b.s.R * (0.2 + B.r() * 0.5), si = Math.min(5, Math.max(1, Math.round(Math.log2(b.s.R / 4)) + (B.r() * 2 | 0)));
      puff(
        b.dx + Math.cos(a) * d,
        b.dy + Math.sin(a) * d,
        Math.cos(a) * (0.2 + B.r() * 0.5),
        Math.sin(a) * (0.2 + B.r() * 0.5) - 0.12,
        si,
        36 + B.r() * 36
      );
    }
  }
}
function paintAhead(list, budget = 2, ready) {
  for (let B of list)
    if (!(B.t < -8))
      for (let b of B.balls) {
        let age = B.t + 2 - b.delay;
        if (age < 0) continue;
        let f = age / b.rate | 0;
        if (f >= b.s.N) continue;
        let had = b.s.frames[f];
        if (had) {
          if (!ready || !ready(had)) continue;
        } else {
          let s = frameOf(b.s, f);
          ready && ready(s);
        }
        if (--budget <= 0) return;
      }
}
function drawRing(vx, B, g, cx, cy, ps, gx, gy) {
  let t = B.t - g.delay;
  if (t < 0 || t >= g.life) return;
  let pal = FLAVOURS[B.flav].pal, sm = FLAVOURS[B.smokeFlav || B.flav].smoke, u = t / g.life, parts = g.kind === "double" ? [
    [g.sp * 1.6, pal[0], 1, 0],
    [g.sp, pal[2], 2, 3]
  ] : [[g.sp, null, g.size, 0]];
  for (let [sp, col0, size, lag] of parts) {
    let tt = t - lag;
    if (tt < 0) continue;
    let R = 4 + tt * sp;
    if (R > 260) continue;
    let c = col0 ?? (g.kind === "dust" ? sm[(tt >> 2) % 2] : u < 0.25 ? pal[0] : u < 0.55 ? pal[2] : pal[4]), keep = (g.kind === "dust" ? 0.55 : 1) - u, ca = Math.cos(g.rot), sa = Math.sin(g.rot), stp = Math.max(0.012, 1.6 / R), lx = 1e9, ly = 1e9;
    for (let a = 0; a < 6.283; a += stp) {
      let ex = Math.cos(a) * R, ey = Math.sin(a) * R * g.ratio, x = Math.round(ex * ca - ey * sa), y = Math.round(ex * sa + ey * ca);
      x === lx && y === ly || (lx = x, ly = y, bayerAt(x + gx, y + gy) < keep && vx.rect(cx + x * ps, cy + y * ps, size * ps, size * ps, c));
    }
  }
}
function drawBlast(vx, B, cx, cy, ps, calm, gx = 0, gy = 0, flash = !calm) {
  if (B.t < 1) return;
  let pal = FLAVOURS[B.flav].pal, blit = (s, ax, ay, fl, tn) => vx.sprite(s, cx + (ax - (s.w >> 1)) * ps, cy + (ay - (s.h >> 1)) * ps, ps, fl, tn);
  if (!calm) for (let g of B.rings) drawRing(vx, B, g, cx, cy, ps, gx, gy);
  for (let b of B.balls) {
    let age = B.t - b.delay;
    if (age < 0) continue;
    let f = age / b.rate | 0;
    f >= b.s.N || blit(frameOf(b.s, f), b.dx, b.dy, b.fl, b.tn);
  }
  if (B.patch && B.t > 10 && B.t < B.patch)
    for (let k = 0; k < 3; k++) {
      let s = setOf("fuel", 8, k % 3), f = 2 + (B.t + k * 3 >> 2) % 5, a = k * 2.1 + B.t * 0.05;
      blit(frameOf(s, f), Math.round(Math.cos(a) * B.R * 0.4), Math.round(Math.sin(a) * B.R * 0.3 - (B.t & 3)), (k & 1) === 1, 0);
    }
  for (let tg of B.tongues) {
    if (B.t < tg.delay || tg.life >= tg.max) continue;
    let u = tg.life / tg.max;
    for (let k = 0; k < tg.trail.length - 1; k++) {
      let [x0, y0] = tg.trail[k], [x1, y1] = tg.trail[k + 1], n = Math.max(1, Math.ceil(hyp(x1 - x0, y1 - y0))), ci = Math.min(pal.length - 1, k + (u * 3 | 0)), w = k < 2 && u < 0.6 ? 2 : 1;
      for (let q = 0; q < n; q++) {
        let px = Math.round(x0 + (x1 - x0) * q / n), py = Math.round(y0 + (y1 - y0) * q / n);
        u > 0.5 && bayerAt(px + gx, py + gy) > 1.5 - u || vx.rect(cx + px * ps, cy + py * ps, w * ps, w * ps, pal[ci]);
      }
    }
  }
  for (let s of B.sparks) {
    if (s.life >= s.max) continue;
    let u = s.life / s.max, c = u < 0.3 ? pal[0] : u < 0.6 ? pal[2] : pal[4], x = Math.round(s.x), y = Math.round(s.y);
    if (vx.rect(cx + x * ps, cy + y * ps, ps, ps, c), u < 0.5) {
      let sp = hyp(s.vx, s.vy) || 1;
      vx.rect(cx + Math.round(x - s.vx / sp * 2) * ps, cy + Math.round(y - s.vy / sp * 2) * ps, ps, ps, c);
    }
  }
  if (flash && B.flash && B.t <= B.flash + 2) {
    let s = flashSprite(snapR(B.R * (0.45 + 0.1 * B.flash)), Math.max(0, Math.min(2, B.t - B.flash)), FLASH);
    blit(s, 0, 0, !1, 0);
  }
}
var makeCanvas = (w, h) => {
  if (typeof document > "u") return new OffscreenCanvas(w, h);
  let c = document.createElement("canvas");
  return c.width = w, c.height = h, c;
}, SpriteCanvases = class {
  constructor(make = makeCanvas) {
    this.make = make;
    this.kept = /* @__PURE__ */ new Map();
  }
  has(s) {
    return this.kept.has(s.id);
  }
  of(s) {
    let c = this.kept.get(s.id);
    if (!c) {
      c = this.make(s.w, s.h);
      let x = c.getContext("2d"), im = x.createImageData(s.w, s.h);
      im.data.set(s.data), x.putImageData(im, 0, 0), this.kept.set(s.id, c);
    }
    return c;
  }
};
var MAX_PUFFS = 160, KEPT = /* @__PURE__ */ new WeakMap(), css = (c) => "#" + c.toString(16).padStart(6, "0");
function createBlasts(K, onBlast) {
  let shared = K.envKey && KEPT.get(K.envKey);
  if (!shared) {
    let kept = new SpriteCanvases((w, h) => K.canvasOf(w, h));
    shared = { pics: kept, ahead: new PaintAhead(kept) }, K.envKey && KEPT.set(K.envKey, shared);
  }
  let { pics, ahead } = shared, ready = (s) => !pics.has(s) && !!pics.of(s), list = [], puffs = [], frame = 0, lastPop = -99, lastRing = -99, emit = (what, e) => K.emit && K.emit(what, e);
  function add(recipe, x, y, o = {}) {
    let seed = o.seed ?? x * 73856093 ^ y * 19349663 ^ frame * 83492791 ^ list.length, B = makeBlast(recipe, x, y, 1, frame, { ...o, seed });
    return B.x = Math.round(x), B.y = Math.round(y), B.layer = o.layer || "in", B.quiet = !!o.quiet, list.push(B), B;
  }
  function puff(x, y, flav, vx = 0, vy = 0, si = 1, max = 50, layer = "in") {
    puffs.length > MAX_PUFFS || puffs.push({ x, y, vx, vy, flav: FLAVOURS[flav] ? flav : "fuel", si, s0: si, life: 0, max, layer });
  }
  function step() {
    frame++;
    for (let B of list) {
      if (B.t++, B.t < 1) continue;
      let outside = B.layer === "out";
      if (B.fired || (B.fired = !0, onBlast && onBlast(B.x, B.y, B.strength, B.R * 3.2, B.flav, B.layer, B)), !B.quiet) {
        for (let b of B.balls)
          !b.main && B.t === Math.max(1, b.delay) && frame - lastPop >= 5 && (lastPop = frame, emit("pop", { x: B.x + b.dx, y: B.y + b.dy, size: +(b.s.R / 24).toFixed(2), flavour: b.s.flav, outside }));
        for (let g of B.rings)
          B.t === Math.max(1, g.delay) && frame - lastRing >= 6 && (lastRing = frame, emit("ring", { x: B.x, y: B.y, outside }));
      }
      stepParts(B, (ax, ay, vx, vy, si, max) => puff(B.x + ax, B.y + ay, B.smokeFlav || B.flav, vx, vy, si, max, B.layer));
    }
    list = list.filter((B) => B.t < B.end), paintAhead(list, 2, ready);
    for (let p of puffs)
      p.life++, p.x += p.vx, p.y += p.vy, p.vx *= 0.985, p.vy *= 0.985, p.si = Math.min(5, p.s0 + (p.life / p.max * 2.2 | 0));
    puffs = puffs.filter((p) => p.life < p.max);
  }
  function draw(ctx, layer, which = "all") {
    let calm = !!(K.calm && K.calm()), surface = {
      rect(x, y, w, h, c) {
        ctx.fillStyle = css(c), ctx.fillRect(x, y, w, h);
      },
      sprite(s, x, y, ps, flip = !1, turn = 0) {
        let c = pics.of(s);
        if (!flip && !turn) {
          ctx.drawImage(c, x, y);
          return;
        }
        let h = s.w >> 1;
        ctx.save(), ctx.translate(x + h, y + h), turn && ctx.rotate(turn * 1.5707963267948966), flip && ctx.scale(-1, 1), ctx.drawImage(c, -h, -h), ctx.restore();
      }
    };
    if (which !== "young")
      for (let p of puffs) {
        if (p.layer !== layer) continue;
        let density = 4 - Math.floor(p.life / p.max * 4);
        if (density < 1) continue;
        let r = PUFF_R[p.si];
        surface.sprite(plainPuff(p.flav, r, density), Math.round(p.x) - r, Math.round(p.y) - r, 1);
      }
    for (let B of list)
      B.layer !== layer || B.t < 1 || (which === "young" ? B.t >= 30 : which === "old" && B.t < 30) || drawBlast(surface, B, B.x, B.y, 1, calm, B.x, B.y, !0);
  }
  return {
    add,
    puff,
    step,
    draw,
    /** Queue these fireballs to be painted ahead; warm(budget) then paints that many pixels of them. */
    want: (flav, R) => ahead.want(flav, R),
    warm: (budget) => ahead.warm(budget),
    get count() {
      return list.length;
    },
    get smoke() {
      return puffs.length;
    },
    /** The blasts going off now. */
    get list() {
      return list;
    },
    clear() {
      list = [], puffs = [];
    },
    /** As when it was made: nothing burning, and its own count of frames from the start. */
    fresh() {
      list = [], puffs = [], frame = 0, lastPop = lastRing = -99;
    }
  };
}
var rgb = (c) => [c >> 16, c >> 8 & 255, c & 255], FLAVOURS2 = Object.fromEntries(Object.entries(FLAVOURS).map(([k, v]) => [k, { pal: v.pal.map(rgb), smoke: v.smoke.map(rgb) }]));
export {
  FLAVOURS2 as FLAVOURS,
  RADII,
  RECIPE_NAMES,
  createBlasts,
  snapR
};
