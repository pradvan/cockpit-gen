# One-time edit to the masks: cockpit5 (pillars split off side windows). Run wings.py after it.
# (cockpit4's eyebrow windows went when wings.py redrew the Silvrado in rounded rings.)
import sys, subprocess, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
import os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "masks") + os.sep
def poly(pts):
    im = Image.new("L", (400, 300), 0); ImageDraw.Draw(im).polygon(pts, fill=255); return np.asarray(im) > 127
# cockpit5: drawn whole, not
# derived from the original. A main windshield, a side wing leaning in on each side, and a skylight above each wing.
# Every pane bottom stays above y 206 so the side monitors (tops at 216) sit on hull, not glass.
C5 = [[(96, 40), (304, 40), (320, 212), (80, 212)],
      [(6, 104), (68, 90), (64, 204), (6, 206)],
      [(10, 10), (76, 10), (70, 64), (10, 78)]]
g = np.zeros((300, 400), bool)
for P in C5:
    for Q in ((P,) if P is C5[0] else (P, [(400 - x, y) for x, y in P])): g = g | poly(Q)
g = nd.binary_opening(nd.binary_closing(g, np.hypot(*np.mgrid[-3:4, -3:4]) <= 3), np.hypot(*np.mgrid[-3:4, -3:4]) <= 3)  # soft corners
Image.fromarray((g * 255).astype("uint8")).save(R + "cockpit5_glass.png")
for ck in ("cockpit5",):
    m = np.asarray(Image.open(R + ck + "_glass.png")) > 127; lab, n = nd.label(m); print(ck, "panes", n, sorted(nd.sum(m, lab, range(1, n + 1)).astype(int)))
