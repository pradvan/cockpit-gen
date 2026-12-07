// Pure helpers shared by the engine. No state, no DOM.
export const W = 400, H = 300;

/** A small seeded random generator: same seed, same sequence. */
export const mulberry = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** 4x4 ordered dither, used everywhere the art bands and dithers. */
export const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

export const clamp01 = (v) => Math.max(0, Math.min(1, v));
