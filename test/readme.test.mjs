// The README is the kit's front page: a picture it names must be in the repo, and docs/ holds nothing it does not show.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const readme = fs.readFileSync("README.md", "utf8");
const named = [...readme.matchAll(/(?:\]\(|src=")(docs\/[^)\s"]+)[)"]/g)].map((m) => m[1]);

test("every picture the README names is in docs/", () => {
  assert.ok(named.length > 20);
  for (const f of named) assert.ok(fs.existsSync(f), f);
});

test("docs/ holds no picture the README does not show", () => {
  const files = [...fs.readdirSync("docs"), ...fs.readdirSync("docs/video").map((f) => `video/${f}`)].filter((f) => /\.(png|gif|jpg)$/.test(f));
  for (const f of files) assert.ok(named.includes(`docs/${f}`), f);
});

test("no picture is too heavy for a README, every one has words, and the page has no em dash", () => {
  for (const f of named) assert.ok(fs.statSync(f).size < 4_000_000, f);
  assert.ok(!/!\[\]\(/.test(readme));
  assert.ok(!readme.includes("—"));
});
