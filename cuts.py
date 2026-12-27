# The outside glass of each ship, cut from her inside: the port half of her windows as the pilot sees them (masks/<id>_wrap.png,
# drawn by wraps.cjs), stood back in line along her side, aft to nose. Writes src/cuts.js, which a ship drawing kit copies.
#   python cuts.py [dir]      (dir: where src/cuts.js goes; this folder if not given)
# A cut is a grid GW x GH of pane ids ('.' = hull; a to z = a pane, one letter per pane of the inside); the ship kit draws
# the frames where one pane meets the next. Rows are run-length coded ("12.5a" = twelve hull, five of pane a).
import os, sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); MID = 360; GW, GH, EDGE = 72, 40, 8
NAMED = ["cockpit1", "cockpit6", "cockpit4", "cockpit5", "kestrel"]  # the four cockpit ships and the carrier: COCKPIT_CUTS
NAMES = ["shuttle", "courier", "tug", "fighter", "cutter", "interceptor", "hauler", "gunship", "freighter", "corvette", "destroyer", "tanker", "bulker", "frigate", "cruiser"]
def rle(row):
    out, i = "", 0
    while i < len(row):
        j = i
        while j < len(row) and row[j] == row[i]: j += 1
        out += (str(j - i) if j - i > 1 else "") + row[i]; i = j
    return out
# One rule for every ship. From the seat a window at your elbow looks taller than the one ahead because it is nearer: near()
# is how much, by how far round it is, and dividing by it stands them all at one distance, as they are along her hull. Then
# the same frame (the highest and the lowest glass of the fleet) is laid on each. Every pane is kept.
EYE = 108
def near(dx): return 1 + 0.6 * (dx / 380) ** 2
def flat(name):
    m = np.asarray(Image.open(os.path.join(HERE, "masks", name + "_wrap.png")).convert("L"))[:, :MID] > 127
    y = np.arange(-EYE, m.shape[0] - EYE)[:, None]; x = np.arange(MID)[None, :]; Y = np.round(EYE + y * near(MID - x - 0.5)).astype(int)
    return np.where((Y >= 0) & (Y < m.shape[0]), m[np.clip(Y, 0, m.shape[0] - 1), np.broadcast_to(x, Y.shape)], False)
HALF = {n: flat(n) for n in NAMES + NAMED}
X0 = -EDGE
Y0 = min(np.nonzero(h)[0].min() for h in HALF.values()) - EDGE; Y1 = max(np.nonzero(h)[0].max() for h in HALF.values()) + EDGE
print("frame y", Y0, "to", Y1)
lines = []
for name in NAMES + NAMED:
    half = HALF[name]; lab, n = nd.label(half)
    d, (iy, ix) = nd.distance_transform_edt(~half, return_indices=True)
    order = sorted(range(1, n + 1), key=lambda l: (np.nonzero(lab == l)[1].mean(), np.nonzero(lab == l)[0].mean()))  # panes lettered aft to nose
    letter = {l: chr(97 + i) for i, l in enumerate(order)}
    rows, seen = [], set()
    for r in range(GH):
        y = max(0, min(half.shape[0] - 1, int(Y0 + (r + 0.5) / GH * (Y1 - Y0 + 1)))); row = ""
        for c in range(GW):
            x = int(X0 + (c + 0.5) / GW * (MID - X0))
            row += "." if x < 0 or d[y, x] > EDGE else letter[lab[iy[y, x], ix[y, x]]]
        seen |= set(row); rows.append(rle(row))
    assert len(seen - {"."}) == n, (name, "a pane fell through the grid")
    lines.append(f'  {name}: {{ w: {GW}, h: {GH}, sill: SILL, rows: "{"/".join(rows)}" }},')
    print(name, "panes", n)
src = ["// Generated from the cockpit kit's window masks: do not edit by hand.", "// Each ship's cockpit glass from outside, cut from the windows her pilot sees: the port half laid along her side, aft to nose.",
       "// A grid w x h of pane ids, row by row, run-length coded (\"12.5a\" = twelve cells of hull, five of pane a; \"/\" ends a row).", "// sill: how far down her side the glass runs, as GLASS has it.",
       "const SILL = 0.8;", "export const CUTS = {", *lines[:len(NAMES)], "};", "/** The same for the four cockpit ships and the carrier's bridge, by cockpit id. */", "export const COCKPIT_CUTS = {", *lines[len(NAMES):], "};", ""]
p = os.path.join(sys.argv[1] if len(sys.argv) > 1 else HERE, "src", "cuts.js"); open(p + ".tmp", "w", newline="\n").write("\n".join(src)); os.replace(p + ".tmp", p); print("wrote", p, os.path.getsize(p), "bytes")
