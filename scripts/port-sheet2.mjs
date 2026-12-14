// Contact sheet of the pop-out monitors per ship: a monitor swinging in from the left, half and fully; one folding
// down from the top. node scripts/port-sheet2.mjs out.png
import fs from "node:fs";
import path from "node:path";
import { createCanvas, ImageData, loadImage } from "canvas";
import { createCockpit, createPopout, SHIPS } from "../src/index.js";

const out = process.argv[2] || "out/port-sheet2.png", env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage };
const ships = Object.keys(SHIPS), cols = 2, sheet = createCanvas(400 * cols, 300 * ships.length), sx = sheet.getContext("2d");
for (const [r, ship] of ships.entries()) {
  const ck = createCockpit({ env, seed: 9, ship, background: "space" }); await ck.ready; for (let n = 0; n < 20; n++) ck.step();
  const cell = (c, k) => { const v = createCanvas(400, 300), x = v.getContext("2d"); x.drawImage(ck.canvas, 0, 0); return [v, x]; };
  const shot = (k, fn) => { const [v, x] = cell(); fn(x); sx.drawImage(v, 400 * k, 300 * r); };
  const po = createPopout({ env, ship }), content = createCanvas(400, 300), cx = content.getContext("2d");
  const paint = (m) => { const s = po.screen(m); cx.clearRect(0, 0, 400, 300); cx.fillStyle = "#07140e"; cx.fillRect(s.x, s.y, s.w, s.h); cx.fillStyle = "#7dffa0"; cx.fillRect(s.x + 4, s.y + 4, 40, 6); for (let k = 0; k < 5; k++) { cx.fillStyle = "#3fae6a"; cx.fillRect(s.x + 4, s.y + 16 + k * 12, s.w - 8, 8); } };
  const L = { x: 8, y: 4, w: 196, h: 150, from: "left" }, T = { x: 105, y: 70, w: 190, h: 110, from: "top" };
  paint(L); shot(0, (x) => po.draw(x, { ...L, open: 0.45, content }));
  shot(1, (x) => { po.draw(x, { ...L, open: 1, content }); paint(T); po.draw(x, { ...T, open: 1, content }); });
}
fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, sheet.toBuffer("image/png")); console.log("wrote", out);
