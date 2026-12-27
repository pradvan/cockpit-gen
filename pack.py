# Copy generated cockpit PNGs into art/ as exact indexed-palette PNGs (lossless, per-colour alpha).
#   python pack.py <outdir> [file.png ...]     default: every PNG in <outdir> whose name starts with "cockpit"
import sys, os, json, numpy as np
from PIL import Image, ImageChops
HERE = os.path.dirname(os.path.abspath(__file__))
DEST = os.path.join(HERE, "art")
src = sys.argv[1]
FLEET = os.path.join(src, "fleet-data.json")  # the ship types: their wide pictures (cockpits.cjs), kept in art/fleet
fleet = sorted(json.load(open(FLEET))) if os.path.exists(FLEET) else []
CAPITAL = os.path.join(src, "capital-data.json")  # the capital ships' bridges (capital.cjs): their wide pictures and what each sees through her glass, kept in art/capital
capital = sorted(json.load(open(CAPITAL))) if os.path.exists(CAPITAL) else []
names = sys.argv[2:] or sorted(f for f in os.listdir(src) if f.startswith("cockpit") and f.endswith(".png")) + [t + "_wide_" + s + ".png" for t in fleet for s in ("on", "off")] \
    + (["wrap/" + f for f in sorted(os.listdir(os.path.join(src, "wrap"))) if f.endswith(".png")] if os.path.isdir(os.path.join(src, "wrap")) else []) \
    + ["capital/" + t + "_wide_" + s + ".png" for t in capital for s in ("on", "off", "out") if os.path.exists(os.path.join(src, "capital", t + "_wide_" + s + ".png"))]
for name in names:
    im = Image.open(os.path.join(src, name)).convert("RGBA")
    a = np.asarray(im)
    cols, idx = np.unique(a.reshape(-1, 4), axis=0, return_inverse=True)
    if len(cols) > 256: raise SystemExit(f"{name}: {len(cols)} colours, too many for a palette")
    p = Image.fromarray(idx.reshape(a.shape[:2]).astype(np.uint8), "P")
    p.putpalette(cols[:, :3].ravel().tolist())
    out = os.path.join(DEST, "fleet", name) if name.split("_wide_")[0] in fleet else os.path.join(DEST, name)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    p.save(out, optimize=True, transparency=bytes(cols[:, 3].tolist()))
    assert ImageChops.difference(Image.open(out).convert("RGBA"), im).getbbox() is None, name
    print(name, len(cols), "colours", os.path.getsize(out), "bytes")
# the lab reads the glass map the generator wrote next to the PNGs
data = os.path.join(src, "cockpit-data.js")
if os.path.exists(data) and not sys.argv[2:]:
    open(os.path.join(HERE, "cockpit-data.js"), "wb").write(open(data, "rb").read()); print("cockpit-data.js")
if fleet and not sys.argv[2:]:
    open(os.path.join(HERE, "fleet-data.json"), "wb").write(open(FLEET, "rb").read()); print("fleet-data.json")
WRAP = os.path.join(src, "wrap-data.json")  # the wrapped cockpits (wraps.cjs): their pictures are in art/wrap
if os.path.exists(WRAP) and (not sys.argv[2:] or any(n.startswith("wrap/") for n in names)):
    open(os.path.join(HERE, "wrap-data.json"), "wb").write(open(WRAP, "rb").read()); print("wrap-data.json")
if capital and not sys.argv[2:]:
    open(os.path.join(HERE, "capital-data.json"), "wb").write(open(CAPITAL, "rb").read()); print("capital-data.json")
# the space car (car.cjs writes into <outdir>/car): the pieces and the engine's art kept in art/car, refreshed as they are
# (only the files art/car already holds; the 4x copies, the stage sheets and sky.png are not the build's to replace)
if not sys.argv[2:]:
    for sub in ("", "engine"):
        have, made = os.path.join(DEST, "car", sub), os.path.join(src, "car", sub)
        if not (os.path.isdir(have) and os.path.isdir(made)): continue
        for f in sorted(os.listdir(have)):
            if f == "sky.png" or not os.path.isfile(os.path.join(have, f)) or not os.path.isfile(os.path.join(made, f)): continue
            open(os.path.join(have, f), "wb").write(open(os.path.join(made, f), "rb").read())
        print("art/car/" + sub, "refreshed")
