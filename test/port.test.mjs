// The pop-out monitors (src/popout.js).
import { test } from "node:test";
import assert from "node:assert/strict";
import { createCanvas, ImageData, loadImage } from "canvas";
import { createPopout, SHIPS } from "../src/index.js";

const env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage };
const shot = (draw) => { const c = createCanvas(400, 300), x = c.getContext("2d"); draw(x); return c.getContext("2d").getImageData(0, 0, 400, 300).data; };
const covered = (d) => { let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n / (d.length / 4); };

test("a pop-out monitor: casing round the rect, the game's picture on its glass, nothing when stowed", async () => {
  for (const ship of Object.keys(SHIPS)) for (const from of ["left", "right", "top"]) {
    const p = createPopout({ env, ship }), m = { x: 100, y: 60, w: 160, h: 100, from }, s = p.screen(m);
    const content = createCanvas(400, 300), cx = content.getContext("2d"); cx.fillStyle = "#ff00ff"; cx.fillRect(0, 0, 400, 300);
    assert.equal(covered(shot((x) => p.draw(x, { ...m, open: 0, content }))), 0, `${ship} ${from}: stowed draws nothing`);
    const d = shot((x) => p.draw(x, { ...m, open: 1, content })), at = (x, y) => [...d.slice((y * 400 + x) * 4, (y * 400 + x) * 4 + 3)];
    assert.deepEqual(at(s.x + 10, s.y + s.h - 4), [255, 0, 255], `${ship} ${from}: the picture shows on the glass`);
    for (const [x, y] of [[m.x - 2, m.y + 50], [m.x + 80, m.y - 2], [s.x - 1, s.y + 20]]) { const c = at(x, y); assert.ok(!(c[0] === 255 && c[2] === 255) && d[(y * 400 + x) * 4 + 3] === 255, `${ship} ${from}: casing at ${x},${y}`); }
    const half = shot((x) => p.draw(x, { ...m, open: 0.4, content })); assert.ok(covered(half) > 0 && covered(half) < covered(d), `${ship} ${from}: half open is smaller`);
  }
});

test("glare: false leaves the monitor's glass clean", () => {
  const m = { x: 40, y: 6, w: 320, h: 204, from: "top" }, content = createCanvas(400, 300), cx = content.getContext("2d"); cx.fillStyle = "#000010"; cx.fillRect(0, 0, 400, 300);
  const bright = (d, s) => { let n = 0; for (let y = s.y; y < s.y + s.h; y++) for (let x = s.x; x < s.x + s.w; x++) if (d[(y * 400 + x) * 4] > 100) n++; return n; };
  const a = createPopout({ env, ship: "cockpit1" }), b = createPopout({ env, ship: "cockpit1", glare: false }), s = a.screen(m);
  assert.ok(bright(shot((x) => a.draw(x, { ...m, open: 1, content })), s) > 10, "the streak is there by default");
  assert.equal(bright(shot((x) => b.draw(x, { ...m, open: 1, content })), s), 0, "and gone with glare: false");
});
