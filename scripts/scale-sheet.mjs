// The same damage in a cockpit of every size, side by side: the bigger the room, the further off everything in it stands,
// so the smaller its holes, cracks, wires, fires and spills are drawn (COCKPIT_SIZES, damage).
//   node scripts/scale-sheet.mjs [out.png] [srcdir] [ship ...]     (default out/scale-sheet.png, ../src, one ship of each size)
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { createCanvas, ImageData, loadImage } from "canvas";
const OUT = process.argv[2] || "out/scale-sheet.png", SRC = path.resolve(process.argv[3] || path.join(import.meta.dirname, "../src")), url = (f) => pathToFileURL(path.join(SRC, f)).href;
const { createCockpit, addShip, SHIPS, cockpitSize } = await import(url("index.js"));
const PACKS = [...(await import(url("fleet/all.js"))).default, ...(await import(url("capitals/all.js"))).default];
const ships = process.argv.length > 4 ? process.argv.slice(4) : ["cockpit5", "cockpit6", "gunship", "cockpit4", "cruiser", "kestrel"];
const env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage }, WIDE = 528;
const find = (c, kind, x0, y0) => { for (let r = 0; r < 260; r += 3) for (let a = 0; a < 6.28; a += 0.2) { const x = Math.round(x0 + Math.cos(a) * r), y = Math.round(y0 + Math.sin(a) * r * 0.7); if (y > 6 && y < 290 && [[0, 0], [6, 0], [-6, 0], [0, 6], [0, -6]].every(([i, j]) => c.at(x + i, y + j) === kind)) return [x, y]; } return [x0, y0]; };
const cells = [];
for (const id of ships) {
  const ship = SHIPS[id] ? id : addShip(PACKS.find((p) => p.id === id)), row = [];
  for (const what of ["hits", "wreck"]) {
    const c = createCockpit({ env, seed: 11, ship, layout: "wrap", width: WIDE, background: "space", ownFires: false }); await c.ready; for (let k = 0; k < 5; k++) c.step();
    if (what === "hits") { for (const [w, x, y] of [["bullet", 90, 90], ["laser", 160, 120], ["missile", 270, 100], ["bullet", 330, 120]]) c.hit(w, ...find(c, "glass", x, y), 0.6);
      for (const [w, x, y] of [["bullet", 20, 200], ["laser", 200, 200], ["missile", 380, 200], ["collision", 200, 8]]) c.hit(w, ...find(c, "frame", x, y), 0.6);
    } else { c.moduleHit("engine", { variant: "gob" }); c.moduleHit("hydraulics", { variant: "spatter" }); c.set({ hull: 0.45 }); for (const i of [0, 2, 4, 6]) { const q = c.instruments[i]; if (q) c.hit("missile", q.x + q.w / 2, q.y + q.h / 2); } c.fire(120, 270, 0.8, "oil"); c.fire(290, 262, 0.7, "electrical"); }
    for (let k = 0; k < 130; k++) c.step(); row.push(c.canvas);
  }
  cells.push([`${id}  ${cockpitSize(ship)}`, row]);
}
const S = 1.5, w = WIDE * S, h = 300 * S, cv = createCanvas(w * 2 + 10, cells.length * (h + 24)), g = cv.getContext("2d"); g.fillStyle = "#101218"; g.fillRect(0, 0, cv.width, cv.height); g.imageSmoothingEnabled = false; g.font = "bold 15px sans-serif";
cells.forEach(([t, r], j) => { g.fillStyle = "#fff"; g.fillText(t, 6, j * (h + 24) + 17); r.forEach((c, i) => g.drawImage(c, i * (w + 10), j * (h + 24) + 24, w, h)); });
fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, cv.toBuffer("image/png")); console.log(OUT, cv.width, cv.height);
