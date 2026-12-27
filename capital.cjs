// The capital ships' bridges (src/capital.js): each painted from her wide window mask as the ship types' cabins are, in
// her own paint. Her glass is clear: nothing of the ship herself is painted outside it, that is for the game's own world.
//   python prep.py <outdir> && node capital.cjs <outdir>     <outdir>/capital/<id>_wide_on, _off .png, <outdir>/capital-data.json
//   node capital.cjs <outdir> <id> <field.json>              one bridge from a field of its own (python prep.py --mask)
const fs = require("fs"), path = require("path");
const K = require("./cockpits.cjs");
const { CAPITALS } = require("./src/capital.js");

const OUT = process.argv[2] || "out", ONE = process.argv[3], FIELD = process.argv[4];
if (require.main === module) {
  const masks = ONE ? { [ONE]: JSON.parse(fs.readFileSync(FIELD, "utf8")) } : JSON.parse(fs.readFileSync(path.join(OUT, "masks.json"), "utf8")), data = {};
  fs.mkdirSync(path.join(OUT, "capital"), { recursive: true });
  for (const [id, c] of Object.entries(CAPITALS)) {
    if (ONE && id !== ONE) continue;
    const m = masks[id], ship = K.cabin(id, c.paint, c.cut, c.seed), file = (s) => path.join(OUT, "capital", id + "_wide_" + s + ".png");
    K.use(ship, m);
    K.save(K.draw(ship, true), file("on"), { scale: 1 }); K.save(K.draw(ship, false), file("off"), { scale: 1 });
    data[id] = { ...K.glassMap(m, K.OX, K.BOX), wide: K.glassMap(m, 0, K.WIDE) };
    console.log("ok", id);
  }
  fs.writeFileSync(path.join(OUT, "capital-data.json"), JSON.stringify(data));
}
