// Pure helpers shared by the engine. No state, no DOM.
/** The box: the 4:3 middle of every cockpit. Its coordinates never move; a wide view adds columns left (x < 0) and right (x >= W). */
export const W = 400, H = 300;
/** The widest view (2.4:1), and the step widths come in (so the wings are whole 4 px cells and Bayer tiles each side). */
export const MAX_W = 720, W_STEP = 8;

/** A view width the engine takes: a multiple of W_STEP from W to MAX_W, nearest to the number asked for. */
export const snapWidth = (w) => (w == null || !(+w > W) ? W : Math.min(MAX_W, Math.round(+w / W_STEP) * W_STEP));

/** The view width for a screen (or window) of that shape: H tall, as wide as the screen is, from W (4:3) to MAX_W. */
export const viewWidth = (screenW, screenH) => snapWidth(screenH > 0 ? (screenW / screenH) * H : W);

/** Where the box sits in a view vw wide: { OX (the wing on each side), X0 (the view's left edge in box x), X1 (its right edge) }. */
export const viewOf = (vw) => { const OX = (vw - W) / 2; return { VW: vw, OX, X0: OX ? -OX : 0, X1: W + OX }; };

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
