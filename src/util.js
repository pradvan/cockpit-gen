// Pure helpers shared by the engine. No state, no DOM.
export const W = 400, H = 300;

/** A small seeded random generator: same seed, same sequence. */
export const mulberry = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** 4x4 ordered dither, used everywhere the art bands and dithers. */
export const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

export const clamp01 = (v) => Math.max(0, Math.min(1, v));

/** Math.hypot for two numbers, to the last bit, without the garbage the built-in makes on every call
 *  (the same scaled sum the engines use; test/picture.test.mjs holds the two equal). */
export const hyp = (x, y) => {
  if (x < 0) x = -x; if (y < 0) y = -y;
  const max = x > y ? x : y; if (max === 0) return 0;
  let n = x / max, sum = n * n, comp = (sum - 0) - sum; // a compensated sum, as the built-in does it
  n = y / max; const add = n * n - comp, pre = sum + add;
  return Math.sqrt(pre) * max;
};
