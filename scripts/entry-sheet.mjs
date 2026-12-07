// Contact sheet of boarding: every ship at the dock, then mid-approach, the doors, inside. node scripts/entry-sheet.mjs [out.png] [stage times...]
import fs from "node:fs";
import { createCanvas } from "canvas";
import { createEntry, ENTRY } from "../src/index.js";

const out = process.argv[2] || "out/entry-sheet.png", at = (process.argv[3] || "0").split(",").map(Number), ships = Object.keys(ENTRY);
const sheet = createCanvas(400 * at.length, 300 * ships.length), sx = sheet.getContext("2d");
for (const [r, ship] of ships.entries()) {
  const e = createEntry({ env: { createCanvas }, ship }); let t = 0;
  for (const [c, when] of at.entries()) { if (when > 0 && e.stage === "dock") e.board(); while (t < when) { e.step(1 / 60); t += 1 / 60; }
    const cv = createCanvas(400, 300), x = cv.getContext("2d"); x.fillStyle = "#f0f"; x.fillRect(0, 0, 400, 300); e.draw(x, { best: 1445 }); sx.drawImage(cv, c * 400, r * 300); }
}
fs.writeFileSync(out, sheet.toBuffer("image/png")); console.log(out);
