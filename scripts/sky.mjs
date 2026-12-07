/** What is outside the glass: the engine leaves the glass clear for the game to fill, so the pictures paint a sky of
 *  their own in the same pixel style (ordered dither, a few flat tones): deep space, a nebula, stars, a ringed planet. */
export function paintSky(createCanvas, W = 400, H = 300) {
  const cv = createCanvas(W, H), x = cv.getContext("2d"), im = x.getImageData(0, 0, W, H), d = im.data, B = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const RAMP = [[6, 7, 20], [12, 12, 36], [22, 18, 58], [40, 24, 78], [70, 34, 96], [112, 50, 112], [160, 84, 128]];
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const blobs = Array.from({ length: 9 }, () => [rnd() * W * 0.8, rnd() * H * 0.6, 40 + rnd() * 90, 0.3 + rnd() * 0.5]);
  for (let y = 0; y < H; y++) for (let px = 0; px < W; px++) {
    let v = 0.12 + 0.18 * (1 - y / H); for (const [bx, by, r, a] of blobs) { const q = Math.hypot(px - bx, (py(y) - by) * 1.4) / r; if (q < 1) v += a * (1 - q) ** 2; }
    v += (Math.sin(px * 0.05 + y * 0.03) + Math.sin(px * 0.013 - y * 0.07)) * 0.03;
    const t = Math.max(0, Math.min(0.999, v)) * (RAMP.length - 1), b = Math.floor(t), c = RAMP[Math.min(RAMP.length - 1, b + ((B[y & 3][px & 3] + 0.5) / 16 < t - b ? 1 : 0))], o = (y * W + px) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255; }
  function py(y) { return y; }
  for (let i = 0; i < 420; i++) { const sx = (rnd() * W) | 0, sy = (rnd() * H) | 0, o = (sy * W + sx) * 4, l = rnd() < 0.1 ? 255 : 120 + rnd() * 100; d[o] = l; d[o + 1] = l; d[o + 2] = Math.min(255, l + 30); }
  const P = [312, 196, 46]; // a ringed planet low on the right, lit from the top left like the cockpits
  for (let y = P[1] - P[2]; y <= P[1] + P[2]; y++) for (let px = P[0] - P[2]; px <= P[0] + P[2]; px++) { const dx = (px - P[0]) / P[2], dy = (y - P[1]) / P[2], r2 = dx * dx + dy * dy; if (r2 > 1 || px < 0 || px >= W || y < 0 || y >= H) continue;
    const lit = Math.max(0, -dx * 0.55 - dy * 0.83 + Math.sqrt(1 - r2) * 0.4), band = Math.sin(dy * 9 + dx * 2) * 0.08, PR = [[20, 22, 40], [44, 46, 74], [84, 78, 104], [140, 118, 120], [206, 170, 140]], t = Math.max(0, Math.min(0.999, lit + band)) * 4, b = Math.floor(t);
    const c = PR[Math.min(4, b + ((B[y & 3][px & 3] + 0.5) / 16 < t - b ? 1 : 0))], o = (y * W + px) * 4; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; }
  for (let a = 0; a < 6.2832; a += 0.002) { const rx = P[0] + Math.cos(a) * P[2] * 1.75, ry = P[1] + Math.sin(a) * P[2] * 0.42, behind = Math.sin(a) < 0;
    if (behind && Math.hypot((rx - P[0]) / P[2], (ry - P[1]) / P[2]) < 1) continue; const o = ((ry | 0) * W + (rx | 0)) * 4; if (rx >= 0 && rx < W && ry >= 0 && ry < H) { d[o] = 190; d[o + 1] = 168; d[o + 2] = 140; } }
  x.putImageData(im, 0, 0); return cv;
}
