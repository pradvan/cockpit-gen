// Wide cockpits: the view is wider than the 4:3 box, the box keeps its coordinates, the wings are x < 0 and x >= 400.
// At 400 everything is as it was (test/picture.test.mjs holds that pixel for pixel); here: the wide views themselves.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createCanvas, ImageData, loadImage } from "canvas";
import { createCockpit, viewWidth, MAX_W } from "../src/index.js";

const env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage };
const make = async (o) => { const c = createCockpit({ env, seed: 7, ship: "cockpit6", ...o }); await c.ready; return c; };
const steps = (c, n) => { for (let k = 0; k < n; k++) c.step(); };
const shot = (c) => c.canvas.getContext("2d").getImageData(0, 0, c.width, 300).data;
const column = (d, w, cx) => Array.from({ length: 300 }, (_, y) => [...d.slice((y * w + cx) * 4, (y * w + cx) * 4 + 4)]);

test("the width: snapped to steps of 8 from 400 to 720, the canvas that wide, the box in its middle", async () => {
  for (const [ask, got] of [[undefined, 400], [300, 400], [400, 400], [480, 480], [530, 528], [534, 536], [650, 648], [700, 704], [900, MAX_W]]) {
    const c = await make({ width: ask });
    assert.equal(c.width, got, "asked " + ask); assert.equal(c.canvas.width, got); assert.equal(c.height, 300);
    assert.deepEqual(c.box, { x: (got - 400) / 2, y: 0, w: 400, h: 300 });
  }
  assert.equal(viewWidth(1024, 768), 400, "4:3"); assert.equal(viewWidth(1280, 800), 480, "16:10"); assert.equal(viewWidth(1920, 1080), 536, "16:9");
  assert.equal(viewWidth(844, 390), 648, "a phone on its side"); assert.equal(viewWidth(2560, 1080), 712, "21:9"); assert.equal(viewWidth(3840, 1080), 720, "32:9 keeps small bars");
  assert.equal(viewWidth(390, 844), 400, "upright: the box, as today");
});

test("width 400 asked for is the cockpit of old, pixel for pixel", async () => {
  const a = await make(), b = await make({ width: 400 });
  for (const c of [a, b]) { c.hit("missile", 200, 120); c.hit("bullet", 40, 200); c.moduleHit("engine"); c.fire(); steps(c, 60); }
  assert.deepEqual(shot(a), shot(b));
});

for (const width of [536, 720]) {
  const OX = (width - 400) / 2;
  test(`${width}: box coordinates mean what they meant; the wings answer at x < 0 and x >= 400`, async () => {
    const n = await make(), c = await make({ width });
    for (const [x, y] of [[200, 120], [20, 200], [380, 40], [200, 290], [60, 10]]) assert.equal(c.at(x, y), n.at(x, y), `${x},${y}`);
    assert.equal(c.at(-OX - 1, 150), "outside"); assert.equal(c.at(400 + OX, 150), "outside");
    for (const [x0, x1] of [[-OX, 0], [400, 400 + OX]]) { // each wing: canopy and frame, answered in box x
      const kinds = new Set(); for (let y = 10; y < 290; y += 4) for (let x = x0; x < x1; x += 2) kinds.add(c.at(x, y));
      assert.ok(kinds.has("glass") && kinds.has("frame"), `wing ${x0}..${x1}: ` + [...kinds]);
    }
    assert.deepEqual(c.controls(), n.controls(), "the console stays in the box, where it was");
    assert.deepEqual(c.screenRects(), n.screenRects()); assert.deepEqual(c.instruments(), n.instruments()); assert.deepEqual(c.mounts(), n.mounts());
  });

  test(`${width}: a hit at x = -30 marks the wing`, async () => {
    const a = await make({ width }), b = await make({ width }); a.setPerf({ lighting: false }); b.setPerf({ lighting: false });
    steps(a, 2); steps(b, 2); a.hit("bullet", -30, 150); steps(a, 1); steps(b, 1);
    assert.ok(a._internals.S.marks.some((m) => m.onFrame && m.x === -30), "a frame mark at -30");
    const da = shot(a), db = shot(b); let n = 0;
    for (let y = 140; y < 160; y++) for (let x = OX - 40; x < OX - 20; x++) { const o = (y * width + x) * 4; if (da[o] !== db[o] || da[o + 1] !== db[o + 1] || da[o + 2] !== db[o + 2]) n++; }
    assert.ok(n > 10, "pixels changed round canvas x " + (OX - 30) + ": " + n);
    assert.doesNotThrow(() => { a.hit("missile", -OX - 50, 100); a.hit("bullet", 400 + OX + 20, 100); steps(a, 2); }, "a hit off the view is sparks and nothing more");
  });

  test(`${width}: the hit flash and the red edge reach the true edge of the view`, async () => {
    const c = await make({ width }); c.setPerf({ lighting: false });
    c.hit("missile", -40, 150); const red = (px) => px[0] > 150 && px[0] > px[1] + 80; let most = 0;
    for (let k = 0; k < 10; k++) { c.step(); most = Math.max(most, column(shot(c), width, 2).filter(red).length); } // the hit's kick moves the picture a few pixels at first
    assert.ok(most > 60, "the flash at the left edge of the view: " + most);
    const e = await make({ width }); e.hurt(16); steps(e, 1); const d = shot(e), edge = (px) => px[0] === 255 && px[1] === 42 && px[2] === 26;
    assert.ok(column(d, width, 0).some(edge) && column(d, width, width - 1).some(edge), "the red edge runs down both sides of the view");
    for (const x of [OX, OX + 399]) assert.ok(!column(d, width, x).slice(20, 280).some(edge), "and not down the box's sides at canvas x " + x);
  });

  test(`${width}: the haze and the warning tint cover the wings with no step at the box's sides`, async () => {
    const a = await make({ width, background: "space" }), b = await make({ width, background: "space" });
    for (const c of [a, b]) { c.setPerf({ lighting: false }); steps(c, 2); }
    a._internals.S.smoke = 0.9; steps(a, 1); steps(b, 1);
    const da = shot(a), db = shot(b), changed = (x) => { let n = 0; for (let y = 0; y < 120; y++) { const o = (y * width + x) * 4; if (da[o] !== db[o] || da[o + 1] !== db[o + 1] || da[o + 2] !== db[o + 2]) n++; } return n; };
    for (const [l, r] of [[OX - 4, OX], [OX + 396, OX + 400]]) { const nl = changed(l), nr = changed(r); assert.ok(nl > 20 && nl === nr, `the same haze both sides of canvas x ${r} (columns of one dither phase): ${nl} / ${nr}`); }
    assert.ok(changed(0) > 20 && changed(width - 1) > 20, "the haze reaches the view's edges");
    const t = await make({ width }); t.setPerf({ lighting: false }); t._internals.S.hull = 0.05; steps(t, 6);
    const pad = await make({ width }); pad.setPerf({ lighting: false }); steps(pad, 6);
    const dt = shot(t), dp = shot(pad), redder = (x) => column(dt, width, x).filter((p, y) => p[0] > column(dp, width, x)[y][0]).length;
    assert.ok(redder(0) > 200 && redder(width - 1) > 200, "the low-hull tint reaches both edges");
  });

  test(`${width}: power off shades the wings with the box`, async () => {
    const on = await make({ width }), off = await make({ width }); off.set({ power: false }); steps(on, 60); steps(off, 60);
    const lum = (d, x) => column(d, width, x).slice(20, 200).reduce((a, p) => a + p[0] + p[1] + p[2], 0);
    const don = shot(on), doff = shot(off);
    assert.ok(lum(doff, 4) < lum(don, 4) * 0.9 && lum(doff, width - 5) < lum(don, width - 5) * 0.9, "the wings go dark too");
  });

  test(`${width}: the end of the ship breaks up the whole view, wings and all, and ends black`, async () => {
    const c = await make({ width, background: "space" }); let gone = false; c.on("gone", () => (gone = true));
    c.annihilate("core"); for (let k = 0; k < 600 && !gone; k++) c.step();
    assert.ok(gone, "gone"); const d = shot(c);
    for (let j = 0; j < d.length; j += 4) if (d[j] || d[j + 1] || d[j + 2] || d[j + 3] !== 255) assert.fail("not black at canvas x " + ((j / 4) % width));
  });
}

test("saves move between widths: what is off the view is dropped, the box keeps its damage", async () => {
  const w = await make({ width: 720 }); w.hit("bullet", -100, 150); w.hit("bullet", 200, 140); w.hit("laser", 450, 120); w.moduleHit("engine"); steps(w, 30);
  const s = w.save(); assert.equal(s.v, 2); assert.equal(s.width, 720);
  const n = await make(); await n.load(s); steps(n, 2);
  assert.deepEqual(n._internals.S.marks.map((m) => m.x), [200], "only the box's mark comes into 4:3");
  const back = await make({ width: 720 }); await back.load(n.save()); steps(back, 2);
  assert.deepEqual(back._internals.S.marks.map((m) => m.x), [200]);
  const same = await make({ width: 720 }); await same.load(s); assert.deepEqual(same.save().marks, s.marks, "the same width keeps everything");
  const fl = (c) => { const d = shot(c); let k = 0; for (let j = 3; j < d.length; j += 4) if (d[j]) k++; return k; };
  assert.ok(fl(n) > 0 && fl(back) > 0);
  const v1 = { ...n.save(), v: 1 }; delete v1.width; // a save from before widths: a 400 one
  const old = await make({ width: 536 }); await old.load(v1); steps(old, 1);
  assert.deepEqual(old._internals.S.marks.map((m) => m.x), [200]);
  assert.throws(() => old.load({ ...v1, v: 9 }), /unknown save version/);
});

// ---------- phase 2: the wide art and its glass map ----------
const SHIPS = ["cockpit1", "cockpit6", "cockpit4", "cockpit5"];
const { SHIP_DATA, ART } = await import("../src/assets.js");
const decode = (rle, n) => { const m = new Int8Array(n); let i = 0; for (const r of rle.split(",")) { const [v, k] = r.split(":").map(Number); m.fill(v, i, i + k); i += k; } return m; };
const maskOf = async (f) => { const im = await loadImage(f), c = createCanvas(im.width, im.height), x = c.getContext("2d"); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, im.width, im.height).data, m = new Uint8Array(im.width * im.height); for (let i = 0; i < m.length; i++) m[i] = d[i * 4] > 127 ? 1 : 0; return { w: im.width, m }; };

test("every ship has a wide mask whose middle is its 400 mask, and wide art 720 x 300", async () => {
  for (const k of SHIPS) {
    const wide = await maskOf(new URL(`../masks/${k}_wide.png`, import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), box = await maskOf(new URL(`../masks/${k}_glass.png`, import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
    assert.equal(wide.w, 720, k); assert.equal(box.w, 400, k);
    for (let y = 0; y < 300; y++) for (let x = 0; x < 400; x++) if (wide.m[y * 720 + 160 + x] !== box.m[y * 400 + x]) assert.fail(`${k}: the wide mask's middle differs from the 400 mask at ${x},${y}`);
    for (const f of ["on", "off"]) { const im = await loadImage(ART[k].wide[f]); assert.deepEqual([im.width, im.height], [720, 300], k + " " + f); }
  }
});

test("the wide glass map: the box's panes first, numbered as at 400; glass in each wing, hull at the edges", () => {
  for (const k of SHIPS) {
    const d = SHIP_DATA[k], m = decode(d.wide.rle, 720 * 300), b = decode(d.rle, 400 * 300);
    for (let y = 0; y < 300; y++) for (let x = 0; x < 400; x++) if (m[y * 720 + 160 + x] !== b[y * 400 + x]) assert.fail(`${k}: pane numbers differ in the box at ${x},${y}`);
    const share = (a, z) => { let g = 0; for (let y = 0; y < 300; y++) for (let x = a; x < z; x++) if (m[y * 720 + x] >= 0) g++; return g / ((z - a) * 300); };
    for (const [a, z] of [[0, 160], [560, 720]]) { const s = share(a, z); assert.ok(s > 0.15 && s < 0.5, `${k} wing ${a}..${z}: ${s.toFixed(2)} glass`); } // a mask edit cannot quietly wall a wing in, or glaze it over
    assert.ok(share(92, 160) > 0.3 && share(560, 628) > 0.3, k + ": at 16:9 the wings are canopy");
    assert.ok(share(0, 40) < 0.02 && share(680, 720) < 0.02, k + ": hull shows at the far edges (phones, 21:9)");
    assert.equal(d.wide.panes.length, m.reduce((a, q) => Math.max(a, q), -1) + 1, k);
  }
});

test("a pane the box edge cuts is one pane: it blows out as one, both sides of the seam", async () => {
  const c = await make({ width: 720, ship: "cockpit1", background: "space" }), pane = c._internals.pane, W2 = 720;
  const cut = [...new Set(Array.from({ length: 300 }, (_, y) => pane[y * W2 + 159]))].filter((q) => q >= 0 && Array.from({ length: 300 }, (_, y) => pane[y * W2 + 160]).includes(q));
  assert.ok(cut.length >= 1, "the Civix has panes across the seam");
  const p = cut[0], before = shot(c); c.blowout(p, { now: true }); steps(c, 3); const after = shot(c);
  let l = 0, r = 0; for (let j = 0; j < pane.length; j++) if (pane[j] === p) { const o = j * 4; if (before[o + 3] !== after[o + 3] || before[o] !== after[o]) (j % W2 < 160 ? l++ : r++); }
  assert.ok(c._internals.S.blown.has(p) && l > 50 && r > 50, `the hole runs both sides of the seam: ${l} / ${r} px changed`);
});

test("every ship at every width: the box's panes keep their numbers; wing panes come after", async () => {
  for (const k of SHIPS) {
    const n = await make({ ship: k });
    const boxPanes = SHIP_DATA[k].panes.length;
    for (const width of [480, 536, 648, 704]) {
      const c = await make({ ship: k, width }), pane = c._internals.pane, OX = (width - 400) / 2;
      for (let y = 0; y < 300; y += 3) for (let x = 0; x < 400; x += 3) { const q = pane[y * width + OX + x], b = n._internals.pane[y * 400 + x]; if (q !== b) assert.fail(`${k} at ${width}: pane at ${x},${y} is ${q}, at 400 ${b}`); }
      let top = -1; for (const q of pane) if (q > top) top = q; assert.ok(top >= boxPanes - 1, k);
      const seen = new Set(pane); for (let q = 0; q <= top; q++) assert.ok(seen.has(q), `${k} at ${width}: pane ${q} has no glass in view`);
    }
  }
});

test("a save with wing panes blown moves between widths: the same panes, by where they are", async () => {
  const a = await make({ width: 720, ship: "cockpit4" }), pa = a._internals.pane, boxN = SHIP_DATA.cockpit4.panes.length;
  const span = (q) => { let lo = 1e9, hi = -1e9; for (let j = 0; j < pa.length; j++) if (pa[j] === q) { const x = (j % 720) - 160; lo = Math.min(lo, x); hi = Math.max(hi, x); } return [lo, hi]; };
  let top = 0; for (const q of pa) top = Math.max(top, q);
  const wing = Array.from({ length: top + 1 - boxN }, (_, i) => boxN + i);
  const near = wing.find((q) => span(q)[0] >= -68 && span(q)[1] < 0), gone = wing.find((q) => span(q)[1] < -68); // all in the 536 view / none of it
  assert.ok(near != null && gone != null, "a wing pane inside the 536 view and one wholly outside it");
  a.blowout(near, { now: true }); a.blowout(gone, { now: true }); steps(a, 2);
  const b = await make({ width: 536, ship: "cockpit4" }); await b.load(a.save()); steps(b, 1);
  const pb = b._internals.pane, here = new Set(); for (let j = 0; j < pa.length; j++) if (pa[j] === near) { const x = (j % 720) - 92; if (x >= 0 && x < 536) here.add(pb[((j / 720) | 0) * 536 + x]); }
  assert.equal(here.size, 1, "the near pane is one pane at 536 too"); const q536 = [...here][0];
  assert.deepEqual([...b._internals.S.blown], [q536], "at 536: the near pane out, the one off the view gone from the save");
  const back = await make({ width: 720, ship: "cockpit4" }); await back.load(b.save());
  assert.deepEqual([...back._internals.S.blown], [near], "back at 720: the near one still out, the far one whole");
});

test('wings: "shut": shutters over all the glass outside the box; the box as it is; saves keep it', async () => {
  for (const k of SHIPS) {
    const c = await make({ ship: k, width: 704, wings: "shut", background: "transparent" }), o = await make({ ship: k, width: 704, background: "transparent" }); steps(c, 2); steps(o, 2);
    let wingGlass = 0, boxDiff = 0; const pc = c._internals.pane, po = o._internals.pane, d = shot(c);
    for (let y = 0; y < 300; y++) for (let x = 0; x < 704; x++) { const j = y * 704 + x, inBox = x >= 152 && x < 552;
      if (!inBox && (pc[j] >= 0 || d[j * 4 + 3] < 255)) wingGlass++; if (inBox && pc[j] !== po[j]) boxDiff++; }
    assert.equal(wingGlass, 0, k + ": nothing to see through outside the box"); assert.equal(boxDiff, 0, k + ": the box's glass as it was");
    const s = c.save(); assert.equal(s.shut, true);
    const n = await make({ ship: k }); await n.load(s); const back = await make({ ship: k, width: 704, wings: "shut" }); await back.load(n.save()); assert.ok(back);
  }
});
