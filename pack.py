# Copy generated cockpit PNGs into art/ as exact indexed-palette PNGs (lossless, per-colour alpha).
#   python pack.py <outdir> [file.png ...]     default: every PNG in <outdir> whose name starts with "cockpit"
import sys, os, numpy as np
from PIL import Image, ImageChops
HERE = os.path.dirname(os.path.abspath(__file__))
DEST = os.path.join(HERE, "art")
src = sys.argv[1]
names = sys.argv[2:] or sorted(f for f in os.listdir(src) if f.startswith("cockpit") and f.endswith(".png"))
for name in names:
    im = Image.open(os.path.join(src, name)).convert("RGBA")
    a = np.asarray(im)
    cols, idx = np.unique(a.reshape(-1, 4), axis=0, return_inverse=True)
    if len(cols) > 256: raise SystemExit(f"{name}: {len(cols)} colours, too many for a palette")
    p = Image.fromarray(idx.reshape(a.shape[:2]).astype(np.uint8), "P")
    p.putpalette(cols[:, :3].ravel().tolist())
    out = os.path.join(DEST, name)
    p.save(out, optimize=True, transparency=bytes(cols[:, 3].tolist()))
    assert ImageChops.difference(Image.open(out).convert("RGBA"), im).getbbox() is None, name
    print(name, len(cols), "colours", os.path.getsize(out), "bytes")
# the lab reads the glass map the generator wrote next to the PNGs
data = os.path.join(src, "cockpit-data.js")
if os.path.exists(data) and not sys.argv[2:]:
    open(os.path.join(HERE, "cockpit-data.js"), "wb").write(open(data, "rb").read()); print("cockpit-data.js")
