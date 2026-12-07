// Pure helpers shared by the engine. No state, no DOM.
export const W = 400, H = 300;

/** A small seeded random generator: same seed, same sequence. */
export const mulberry = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** 4x4 ordered dither, used everywhere the art bands and dithers. */
export const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp01 = (v) => Math.max(0, Math.min(1, v));

/** Is (x, y) inside the convex quad q (4 corners in order)? */
export function inQuad(q, x, y) { let s = 0; for (let k = 0; k < 4; k++) { const [ax, ay] = q[k], [bx, by] = q[(k + 1) & 3], c = (bx - ax) * (y - ay) - (by - ay) * (x - ax); if (c !== 0) { if (s && Math.sign(c) !== s) return false; s = Math.sign(c); } } return true; }

/** The projective map from the unit square onto quad q, returned inverted: point -> [u, v]. */
export function quadMap(q) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q, dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  let g = 0, h = 0; if (Math.abs(dx3) > 1e-9 || Math.abs(dy3) > 1e-9) { const den = dx1 * dy2 - dx2 * dy1; g = (dx3 * dy2 - dx2 * dy3) / den; h = (dx1 * dy3 - dx3 * dy1) / den; }
  const A = x1 - x0 + g * x1, B = x3 - x0 + h * x3, C = x0, D = y1 - y0 + g * y1, E = y3 - y0 + h * y3, F = y0;
  const i11 = E - F * h, i12 = C * h - B, i13 = B * F - C * E, i21 = F * g - D, i22 = A - C * g, i23 = C * D - A * F, i31 = D * h - E * g, i32 = B * g - A * h, i33 = A * E - B * D;
  return (x, y) => { const w = i31 * x + i32 * y + i33; return [(i11 * x + i12 * y + i13) / w, (i21 * x + i22 * y + i23) / w]; };
}

export const bbox = (q) => [Math.floor(Math.min(...q.map((p) => p[0]))), Math.floor(Math.min(...q.map((p) => p[1]))), Math.ceil(Math.max(...q.map((p) => p[0]))), Math.ceil(Math.max(...q.map((p) => p[1])))];

/** A little grain for flat metal. */
export const tex = (x, y, a, b) => ((BAYER[y & 3][x & 3] + (x * 7 + y * 13) % 5) % 9 === 0 ? b : a);
