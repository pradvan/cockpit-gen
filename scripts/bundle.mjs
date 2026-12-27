// Builds the one-file drop-ins: bundle/cockpit.mjs (ES module) and bundle/cockpit.js (plain script, window.CockpitGen).
import { build } from "esbuild";
import fs from "node:fs";
const base = { entryPoints: ["src/index.js"], bundle: true, target: "es2020", legalComments: "none", banner: { js: "// cockpit-gen (github.com/pradvan/cockpit-gen): copy this file into a game, do not edit it there" } };
await build({ ...base, format: "esm", outfile: "bundle/cockpit.mjs" });
await build({ ...base, format: "iife", globalName: "CockpitGen", outfile: "bundle/cockpit.js" });
fs.copyFileSync("src/index.d.ts", "bundle/cockpit.d.ts");
// The ship types' cockpits are not in the engine's file: a game copies the packs of the ships it flies (bundle/ships/<type>.mjs,
// about 65 KB each) or all of them (bundle/fleet.mjs, or bundle/fleet.js for a plain script: window.CockpitGenFleet), and adds each with addShip().
const pack = { bundle: true, target: "es2020", legalComments: "none", banner: { js: "// cockpit-gen (github.com/pradvan/cockpit-gen): a ship's cockpit pack for addShip(); copy this file into a game, do not edit it there" } };
fs.mkdirSync("bundle/ships", { recursive: true });
const types = fs.readdirSync("src/fleet").filter((f) => f.endsWith(".js") && f !== "all.js").map((f) => f.slice(0, -3));
for (const t of types) await build({ ...pack, entryPoints: [`src/fleet/${t}.js`], format: "esm", outfile: `bundle/ships/${t}.mjs` });
// The capital ships' bridges are packs too (bundle/ships/<id>.mjs), each saying what she is: not ship types, so not in
// bundle/fleet. bundle/capitals.js has them for a plain script: window.CockpitGenCapitals.
const caps = fs.existsSync("src/capitals") ? fs.readdirSync("src/capitals").filter((f) => f.endsWith(".js") && f !== "all.js").map((f) => f.slice(0, -3)) : [];
for (const t of caps) await build({ ...pack, entryPoints: [`src/capitals/${t}.js`], format: "esm", outfile: `bundle/ships/${t}.mjs` });
if (caps.length) await build({ ...pack, entryPoints: ["src/capitals/all.js"], format: "iife", globalName: "CockpitGenCapitals", footer: { js: "CockpitGenCapitals = CockpitGenCapitals.default;" }, outfile: "bundle/capitals.js" });
// The wrapped cockpits (layout "wrap"): bundle/wraps/<ship>.mjs, a pack each for addWrap(); bundle/wraps.js has them all for a
// plain script: window.CockpitGenWraps.
const wraps = fs.existsSync("src/wraps") ? fs.readdirSync("src/wraps").filter((f) => f.endsWith(".js") && f !== "all.js").map((f) => f.slice(0, -3)) : [];
fs.mkdirSync("bundle/wraps", { recursive: true });
for (const t of wraps) { await build({ ...pack, entryPoints: [`src/wraps/${t}.js`], format: "esm", outfile: `bundle/wraps/${t}.mjs` });
  fs.writeFileSync(`bundle/wraps/${t}.d.mts`, 'import type { WrapPack } from "../cockpit.js";\ndeclare const pack: WrapPack;\nexport default pack;\n'); }
if (wraps.length) await build({ ...pack, entryPoints: ["src/wraps/all.js"], format: "iife", globalName: "CockpitGenWraps", footer: { js: "CockpitGenWraps = CockpitGenWraps.default;" }, outfile: "bundle/wraps.js" });
for (const f of fs.readdirSync("bundle/ships")) if (![...types, ...caps].includes(f.replace(/\.(mjs|d\.mts)$/, ""))) fs.unlinkSync("bundle/ships/" + f);
await build({ ...pack, entryPoints: ["src/fleet/all.js"], format: "esm", outfile: "bundle/fleet.mjs" });
await build({ ...pack, entryPoints: ["src/fleet/all.js"], format: "iife", globalName: "CockpitGenFleet", footer: { js: "CockpitGenFleet = CockpitGenFleet.default;" }, outfile: "bundle/fleet.js" });
const dts = 'import type { ShipPack } from "PATH";\n';
for (const t of types) fs.writeFileSync(`bundle/ships/${t}.d.mts`, dts.replace("PATH", "../cockpit.js") + "declare const pack: ShipPack;\nexport default pack;\n");
for (const t of caps) fs.writeFileSync(`bundle/ships/${t}.d.mts`, 'import type { CustomShipPack } from "../cockpit.js";\ndeclare const pack: CustomShipPack;\nexport default pack;\n');
fs.writeFileSync("bundle/fleet.d.mts", dts.replace("PATH", "./cockpit.js") + "/** Every ship type's cockpit pack, in the list's order. */\ndeclare const packs: ShipPack[];\nexport default packs;\n");
console.log("bundle/cockpit.mjs, bundle/cockpit.js, bundle/fleet.mjs, bundle/fleet.js, bundle/ships/ (" + types.length + " types, " + caps.length + " bridges), bundle/wraps/ (" + wraps.length + ")");
