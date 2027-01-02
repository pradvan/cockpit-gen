# Contributing to cockpit-gen

Thank you for wanting to help. Bug reports, ideas, new ships, new damage and pull requests are all welcome.

## Getting set up

```
npm install                       # node-canvas for the tests, esbuild for the bundle
pip install -r requirements.txt   # Pillow, NumPy, SciPy: npm test rebuilds the art to check it
npm run bundle                    # then open playground.html straight from disk
npm test                          # art, engine, kit, crew and perf tests
```

## How the code is laid out

- `src/engine.js` is the cockpit (`createCockpit`): one closure per cockpit, no DOM, no clock, no `Math.random`.
- `src/kit.js` draws the instruments, `src/extras.js` the guns, crew and repair rig,
  `src/annihilate.js` and `src/palette.js` the ship's end, `src/blast.js` the explosion kit (made elsewhere: open an issue to change it), `src/popout.js` the
  monitors. Docks and boarding are each game's own. `src/data.js` holds every table.
- `src/universe.mjs` is a copy of the MultiPirates universe list, kept in a private repo: do not edit it here. Open an
  issue if a ship's facts are wrong.
- `cockpits.cjs`, `car.cjs`, `capital.cjs` (a capital ship's bridge, from `src/capital.js`), `prep.py` and `pack.py` build the frame art into `art/`; `npm run embed` packs it into
  `src/assets.js` (generated: do not edit by hand) and `npm run bundle` writes `bundle/`.
- `playground.html` is only controls over `bundle/cockpit.js`, so run `npm run bundle` after changing `src/`.

## The rules that keep it working

- **Determinism.** The host owns time and the seed owns chance. Use the engine's own random source, never
  `Math.random`, `Date` or `requestAnimationFrame` inside `src/`. The same seed and calls must give the same pixels.
- **The pixel style.** Fixed palettes per ship, ordered dither, light from the top left, outlines and cast shadows,
  whole pixels only (no smoothing, no `globalAlpha` on parts). Look at a part from the kit or the frame and match it.
- **Art changes are deliberate.** `npm test` rebuilds the art and checks `art/` pixel for pixel. If you change how the
  frames are drawn, run `npm run build` and commit the new `art/` with your change.
- **The picture is held.** `test/picture.test.mjs` plays scenes and compares a fingerprint of their pixels with the
  one on record. If your change moves pixels on purpose, `GOLDEN=write node --test test/picture.test.mjs` prints the
  new fingerprints: update only the scenes you meant to change, and say why in the pull request.
- **Performance.** `test/perf.test.mjs` holds the cockpit to a frame budget. Draw still parts once and cache them.
- **Tests with every feature.** Add a test in `test/` that fails without your change, and add its file to
  `test:unit` in `package.json`.
- **Say what changed.** Add a line to [CHANGELOG.md](CHANGELOG.md) for anything a game would notice.
- **Show it.** For anything visual, include a screenshot or a sheet in the pull request
  (`node scripts/showcase.mjs out/` or `node scripts/kit-sheet.mjs out/` render one; `node scripts/film.mjs out/` plays the moving scenes).

## Reporting a bug

Say which ship, what you did (the calls, or the playground buttons), what you expected and what you saw.
A seed and a short list of calls that reproduce it is the best bug report there is.
