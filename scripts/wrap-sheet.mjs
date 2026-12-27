// The wrapped cockpits at each shape of screen, running, over the same sky: out/wrap-sheet/<ship>-<width>.png.
//   node scripts/wrap-sheet.mjs [ship,ship|all] [off|hurt|""] [width,width]
import fs from "node:fs";
import { createCanvas, ImageData, loadImage } from "canvas";
import { createCockpit, addShip } from "../src/index.js";
import { WRAP_DASH } from "../src/wrap-dash.js";
import capitals from "../src/capitals/all.js";
import fleet from "../src/fleet/all.js";
import { paintSky } from "./sky.mjs";
const env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage }, [only, how = "", sizes] = process.argv.slice(2);
for (const p of [...fleet, ...capitals]) addShip(p);
fs.mkdirSync("out/wrap-sheet", { recursive: true });
for (const p of Object.keys(WRAP_DASH).map((id) => ({ id }))) { if (only && only !== "all" && !only.split(",").includes(p.id)) continue;
  for (const width of sizes ? sizes.split(",").map(Number) : [400, 480, 536, 704]) {
    const c = createCockpit({ env, seed: 5, ship: p.id, width, layout: "wrap" }); await c.ready;
    c.setControls({ throttle: 2, stick: 0.2, arm: 1, selector: 1, range: 1 }); for (let i = 0; i < 140; i++) c.step();
    if (how === "off") { c.set({ power: false }); for (let i = 0; i < 90; i++) c.step(); }
    if (how === "hurt") { for (const [m, l] of [["cpu", 2], ["ownship", 1], ["power_core", 1], ["navigation", 2]]) for (let k = 0; k < l; k++) c.hitInstrument(m); c.hit("missile", -40, 130); c.hit("bullet", 380, 280); c.fire({ module: "scanner" }); for (let i = 0; i < 120; i++) c.step(); }
    const o = createCanvas(width * 2, 600), g = o.getContext("2d"); g.imageSmoothingEnabled = false; g.drawImage(paintSky(createCanvas, 720, 300), (width - 720), 0, 1440, 600); g.drawImage(c.canvas, 0, 0, width * 2, 600);
    fs.writeFileSync(`out/wrap-sheet/${p.id}-${width}${how ? "-" + how : ""}.png`, o.toBuffer());
  } }
