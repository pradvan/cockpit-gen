// ---------- a small animated GIF writer: one shared palette of the most used colours, LZW, no dependency ----------
export function gif(frames, w, h, delay) {
  const count = new Map(); for (const d of frames) for (let i = 0; i < d.length; i += 16) { const k = (d[i] >> 2 << 12) | (d[i + 1] >> 2 << 6) | (d[i + 2] >> 2); count.set(k, (count.get(k) || 0) + 1); }
  const pal = [...count.entries()].sort((a, b) => b[1] - a[1]).slice(0, 256).map(([k]) => [((k >> 12) & 63) << 2, ((k >> 6) & 63) << 2, (k & 63) << 2]);
  while (pal.length < 256) pal.push([0, 0, 0]);
  const near = new Map(), nearest = (r, g, b) => { const k = (r >> 2 << 12) | (g >> 2 << 6) | (b >> 2); let v = near.get(k); if (v != null) return v; let best = 1e9;
    for (let j = 0; j < 256; j++) { const p = pal[j], d = (p[0] - r) ** 2 + (p[1] - g) ** 2 + (p[2] - b) ** 2; if (d < best) { best = d; v = j; } } near.set(k, v); return v; };
  const out = [], u8 = (...b) => out.push(...b), u16 = (v) => u8(v & 255, v >> 8);
  u8(...Buffer.from("GIF89a")); u16(w); u16(h); u8(0xf7, 0, 0); for (const p of pal) u8(...p);
  u8(0x21, 0xff, 11, ...Buffer.from("NETSCAPE2.0"), 3, 1, 0, 0, 0); // loop forever
  for (const d of frames) {
    const idx = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) idx[i] = nearest(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]);
    u8(0x21, 0xf9, 4, 0, delay & 255, delay >> 8, 0, 0); u8(0x2c); u16(0); u16(0); u16(w); u16(h); u8(0);
    u8(8); const data = lzw(idx); for (let i = 0; i < data.length; i += 255) { const n = Math.min(255, data.length - i); u8(n); for (let j = 0; j < n; j++) out.push(data[i + j]); } u8(0);
  }
  u8(0x3b); return Buffer.from(out);
}
function lzw(idx) {
  const CLEAR = 256, END = 257, bytes = []; let size = 9, next = 258, dict = new Map(), acc = 0, bits = 0;
  const emit = (code) => { acc |= code << bits; bits += size; while (bits >= 8) { bytes.push(acc & 255); acc >>>= 8; bits -= 8; } };
  emit(CLEAR); let cur = idx[0];
  for (let i = 1; i < idx.length; i++) { const k = idx[i], key = cur * 256 + k, hit = dict.get(key);
    if (hit != null) { cur = hit; continue; }
    emit(cur); if (next < 4096) { dict.set(key, next++); if (next > (1 << size) && size < 12) size++; } else { emit(CLEAR); dict = new Map(); size = 9; next = 258; }
    cur = k; }
  emit(cur); emit(END); if (bits > 0) bytes.push(acc & 255); return bytes;
}
