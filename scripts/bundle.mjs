// Builds the one-file drop-ins: bundle/cockpit.mjs (ES module) and bundle/cockpit.js (classic script, window.CockpitGen).
import { build } from "esbuild";
import fs from "node:fs";
const base = { entryPoints: ["src/index.js"], bundle: true, target: "es2020", legalComments: "none", banner: { js: "// cockpit-gen (github.com/pradvan/cockpit-gen): copy this file into a game, do not edit it there" } };
await build({ ...base, format: "esm", outfile: "bundle/cockpit.mjs" });
await build({ ...base, format: "iife", globalName: "CockpitGen", outfile: "bundle/cockpit.js" });
fs.copyFileSync("src/index.d.ts", "bundle/cockpit.d.ts");
console.log("bundle/cockpit.mjs, bundle/cockpit.js");
