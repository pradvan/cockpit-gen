// Checks every ship type's dash: each part inside the box, no two standing on each other (the console is what they stand on),
// overhead parts on the frame, and how much glass the rest hides.   node scripts/fleet-check.mjs
import { KIT, FLEET } from "../src/data.js";
import PACKS from "../src/fleet/all.js";
let bad = 0;
for (const { id, data } of PACKS) { const g = new Int8Array(400 * 300); let i = 0; for (const run of data.rle.split(",")) { const [v, n] = run.split(":").map(Number); g.fill(v, i, i + n); i += n; }
  const L = KIT[id], solid = L.filter((s) => s.kind !== "console" && s.kind !== "panel"), say = (m) => { bad++; console.log(id.padEnd(12), m); };
  for (const s of L) if (s.x < 0 || s.y < 0 || s.x + s.w > 400 || s.y + s.h > 300) say(`${s.id} out of the box: ${s.x},${s.y} ${s.w}x${s.h}`);
  for (let a = 0; a < solid.length; a++) for (let b = a + 1; b < solid.length; b++) { const p = solid[a], q = solid[b];
    if (p.x < q.x + q.w && q.x < p.x + p.w && p.y < q.y + q.h && q.y < p.y + p.h) say(`${p.id} on ${q.id}: ${p.x},${p.y} ${p.w}x${p.h} / ${q.x},${q.y} ${q.w}x${q.h}`); }
  let hid = 0, all = 0; for (let j = 0; j < g.length; j++) if (g[j] >= 0) all++;
  for (const s of L) { let n = 0; for (let y = s.y; y < s.y + s.h; y++) for (let x = s.x; x < s.x + s.w; x++) if (g[y * 400 + x] >= 0) n++;
    if (s.mount === "overhead" && n) say(`${s.id} overhead on glass: ${n} px at ${s.x},${s.y} ${s.w}x${s.h}`); else if (n > 40 && s.kind !== "console") console.log(id.padEnd(12), `  (${s.id} hides ${n} px of glass)`); hid += n; }
  const want = ["console", "target", "ownship", "radar", "range", "stick", "switches", "throttle", "cooling", "mining", "weapons", "caution", "power", "nav"].filter((k) => !L.some((s) => s.id === k)); if (want.length) say("missing " + want);
  const ids = L.map((s) => s.id); if (new Set(ids).size !== ids.length) say("a part twice");
}
console.log(bad ? bad + " to fix" : "every dash stands");
