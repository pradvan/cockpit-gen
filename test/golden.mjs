// Every cockpit as it was before the panel could name other weapons and the glass could take other hits: a hash of each
// one's pictures, of the same hits on it and of its save. `node test/golden.mjs` prints them, `--write` keeps them in
// golden.json. Only an intended change of a picture or a roll is a reason to write them again. (picture.test.mjs holds the
// long scenes; this holds every ship, boxed and wrapped.)
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createCanvas, ImageData, loadImage } from "canvas";

const env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage };
export const SIX = ["bullet", "laser", "missile", "collision", "chip", "scrape"];

export async function goldens(K, packs) {
  for (const p of packs) K.addShip(p);
  const out = {}, all = Object.keys(K.SHIPS).filter((k) => !k.includes("@"));
  for (const ship of all) for (const [layout, width] of [["box", 400], ["wrap", 536]]) {
    const c = K.createCockpit({ env, ship, layout, width, seed: 11, background: "space", ownHull: true }), x = c.canvas.getContext("2d"), h = createHash("sha256"); await c.ready;
    const run = (n) => { for (let k = 0; k < n; k++) c.step(); h.update(x.getImageData(0, 0, c.width, 300).data); };
    run(3); c.setControls({ selector: 0, arm: 1 }); c.setReadings({ weapon: 0.97, lamps: { gun: 2, beam: 0 } }); run(8);
    SIX.forEach((t, k) => { c.hit(t, 60 + k * 55, 60 + (k % 3) * 45, k * 1.1); run(4); }); SIX.forEach((t, k) => c.hitFrom(t, k)); c.hit("missile", 210, 285); c.hitInstrument("weapon"); run(12);
    c.set({ power: false }); run(10); c.set({ power: true, quick: true }); run(25); c.setReadings({ weapon: 0.2 }); c.setModules({ weapon: null }); run(5); c.setModules({ weapon: "new" }); c.repair(); run(6);
    h.update(JSON.stringify(c.save())); h.update(JSON.stringify([c.controls(), c.state])); out[ship + " " + layout] = h.digest("hex").slice(0, 16);
  }
  return out;
}

const HERE = fileURLToPath(import.meta.url), FILE = path.join(path.dirname(HERE), "golden.json");
export const kept = () => JSON.parse(fs.readFileSync(FILE, "utf8"));
if (process.argv[1] && path.resolve(process.argv[1]) === HERE) {
  const now = await goldens(await import("../src/index.js"), [...(await import("../src/fleet/all.js")).default, ...(await import("../src/capitals/all.js")).default]);
  if (process.argv.includes("--write")) fs.writeFileSync(FILE, JSON.stringify(now, null, 1) + "\n"); console.log(JSON.stringify(now, null, 1));
}
