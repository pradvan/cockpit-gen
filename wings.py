# Wide window masks: masks/<ship>_wide.png, 720x300, the cockpit grown left and right of the 400x300 box
# (columns 160..559 are the box; masks/<ship>_glass.png is always exactly that middle). Idempotent: run it again
# and nothing changes.
#   python wings.py
# Civix and Aurum keep their box as it is and grow wings beside it. The Takoma (a radial web, like a B-17 nose)
# and the Silvrado (rounded rings round her windshield) are drawn whole, so their box is redrawn too: this
# script writes their _glass.png from the wide mask. Every ship is a true mirror left to right, its glass stops
# about 100 px past the box edge and the rest of each wing is cabin wall.
import os, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "masks")
W0, H, OX = 400, 300, 160
VW = W0 + 2 * OX
disk = lambda r: np.hypot(*np.mgrid[-r:r + 1, -r:r + 1]) <= r

def load(ck): return np.asarray(Image.open(os.path.join(R, ck + "_glass.png")).convert("L")) > 127

def runs(col, least=5):  # the glass runs down one column: [(top, bottom)]
    out, y = [], 0
    while y < H:
        if col[y]:
            y0 = y
            while y < H and col[y]: y += 1
            if y - y0 >= least: out.append((y0, y - 1))
        else: y += 1
    return out

# The overhead modules the kit mounts on the roof (src/data.js KIT, box x, y, w, h): the redrawn ships keep glass a
# frame's width clear of them, mirrored so the ship stays symmetrical.
ROOF = {"cockpit6": [(30, 4, 40, 28), (74, 4, 44, 28), (139, 4, 121, 25), (265, 3, 92, 40)],
        "cockpit4": [(96, 3, 40, 28), (139, 3, 121, 25), (263, 3, 42, 28)]}
def roof_clear(ck, w, x0, margin=7):
    """Where glass may not go under ship ck's roof modules, on a picture w wide whose box starts at column x0."""
    m = np.zeros((H, w), bool)
    for x, y, rw, rh in ROOF[ck]:
        for bx in (x, W0 - x - rw):
            a, b = max(0, x0 + bx - margin), min(w, x0 + bx + rw + margin)
            m[max(0, y - margin):y + rh + margin, a:b] = True
    return m

def drop_small(g, least):
    lab, n = nd.label(g)
    for i, sz in enumerate(nd.sum(g, lab, range(1, n + 1)), 1):
        if sz < least: g[lab == i] = False
    return g

# ---------- Civix and Aurum: wings beside the box ----------
def wing(box, cfg):
    """The left wing (OX x H, x = -OX..-1) beside a box mask whose left edge is column 0."""
    g = np.zeros((H, OX), bool)
    def poly(pts):
        im = Image.new("L", (OX, H), 0); ImageDraw.Draw(im).polygon([(x + OX, y) for x, y in pts], fill=255); return np.asarray(im) > 127
    web = cfg.get("web")
    if web:  # each pane the box edge cuts carries on at the slope it has at the cut; then rings that echo the main window
        sh = cfg["shared"]  # both sides' edges averaged, so the two wings are one shape mirrored
        for i, (ya, yb) in enumerate(runs(box[:, 0])):
            sa, sb2, st, sb = sh[i]
            T = lambda x: max(3, sa + st * -x); B = lambda x: min(cfg["sill"], sb2 + sb * -x)
            if i == 0 and web["top"] == "close":  # a corner pane that runs to a point just past the box: let it, at its own slopes
                d = (sb2 - sa) / max(0.05, st - sb); g |= poly([(1, ya), (1, yb), (-d, sa + st * d)]); continue
            (a_t, a_b), (b_t, b_b), (c_t, c_b) = web["bands"][i - 1]
            g |= poly([(1, ya), (1, yb), (a_b, B(a_b)), (a_t, T(a_t))])
            g |= poly([(b_t, T(b_t)), (b_b, B(b_b)), (c_b, B(c_b)), (c_t, T(c_t))])
            if web.get("sky") and i == 1:  # a row of skylights over the band, on the same cross struts
                gap = web["sky"]
                g |= poly([(-24, 6), (-24, T(-24) - gap), (a_t, T(a_t) - gap), (a_t + 4, 6)])
                g |= poly([(b_t + 4, 6), (b_t, T(b_t) - gap), (c_t, T(c_t) - gap), (c_t + 6, 6)])
    for P in cfg.get("add", []): g |= poly(P)
    return g

def beside(ck, cfg):
    box = load(ck)
    if cfg.get("web"):
        def edges(b):
            out = []
            for (ya, yb) in runs(b[:, 0]):
                f = [r for r in runs(b[:, 16]) if r[0] <= yb and r[1] >= ya][0]
                out.append((ya, yb, (ya - f[0]) / 16.0, (yb - f[1]) / 16.0))
            return np.array(out)
        cfg["shared"] = ((edges(box) + edges(box[:, ::-1])) / 2).tolist()
    wide = np.zeros((H, VW), bool)
    wide[:, :OX] = wing(box, cfg)
    wide[:, OX + W0:] = wing(box[:, ::-1], cfg)[:, ::-1]
    wide[:, OX:OX + W0] = box
    soft = nd.binary_opening(nd.binary_closing(wide, disk(3)), disk(cfg.get("round", 4)))  # round the new corners like the old ones
    soft[:, OX:OX + W0] = box  # the box keeps its exact shapes
    soft[:, :3] = soft[:, 3:4]; soft[:, -3:] = soft[:, -4:-3]
    return drop_small(soft, 80)

# Civix: an octagon in a web of copper struts; her box corner panes close just past the box, a skylight row, ring 2 ends at -106
# Aurum: nothing is cut by the box edge (her side windows end inside it): one more leaning window and a skylight, then wall
CFG = {
    "cockpit1": dict(sill=238, round=8, web=dict(top="close", sky=18, bands=[((-50, -56), (-68, -74), (-100, -106))])),
    "cockpit5": dict(add=[[(-14, 106), (-14, 206), (-72, 208), (-66, 118)], [(-14, 10), (-14, 80), (-70, 92), (-74, 10)]]),
}

# ---------- Takoma: a radial web round her hex windshield ----------
def takoma():
    box = load("cockpit6")
    lab, _ = nd.label(box); main = lab == lab[150, 200]
    main = np.hstack([main[:, :200], main[:, :200][:, ::-1]])  # the windshield, a true mirror
    TL, L, BL = (103, 37), (62, 159), (116, 272)  # strut centre lines at the hex's left corners (box x)
    SILL, STRUT = 282, 15
    top = lambda x: max(3, TL[1] - 0.225 * (TL[0] - x))     # the upper spoke, up and out
    bot = lambda x: min(SILL, BL[1] + 0.105 * (BL[0] - x))  # the lower spoke, down and out
    half = Image.new("L", (OX + 200, H), 0); d = ImageDraw.Draw(half); P = lambda x, y: (x + OX, y)
    xs = list(range(-OX, TL[0] + 1, 4))
    d.polygon([P(x, top(x)) for x in xs] + [P(*TL), P(*L), P(*BL)] + [P(x, bot(x)) for x in reversed(range(-OX, BL[0] + 1, 4))], fill=255)
    line = lambda a, b: d.line([P(*a), P(*b)], fill=0, width=STRUT)
    line(L, (-OX - 10, L[1]))  # the middle spoke, level
    line(TL, (-OX - 10, top(-OX - 10) if top(-OX - 10) > 3 else TL[1] - 0.225 * (TL[0] + OX + 10))); line(BL, (-OX - 10, BL[1] + 0.105 * (BL[0] + OX + 10)))
    for dx in (96, 172):  # rings: the hex's two left sides, moved out
        m = (L[0] - dx, L[1])
        a = (m[0] + (TL[0] - L[0]) * 1.5, m[1] + (TL[1] - L[1]) * 1.5); b = (m[0] + (BL[0] - L[0]) * 1.4, m[1] + (BL[1] - L[1]) * 1.4)
        line(a, m); line(m, b)
    g = np.asarray(half) > 127
    yy, xx = np.mgrid[0:H, 0:OX + 200]; g &= (xx - OX) > (L[0] - 172) + np.where(yy < L[1], 0.336 * (L[1] - yy), 0.478 * (yy - L[1]))  # nothing past the outer ring: wall
    g &= ~nd.binary_dilation(np.pad(main[:, :200], ((0, 0), (OX, 0))), iterations=17)  # her windshield's own frame
    lab, _ = nd.label(g); inner = lab == lab[80, OX + 40]  # the upper pane of the inner ring, under the roof modules:
    g &= ~(inner & (yy < 51))  # its top cut flat below them (an overhead console bar), so they sit on frame
    g = nd.binary_opening(g, disk(4)); g[:3] = False
    g = drop_small(g, 250)
    g |= np.pad(main[:, :200], ((0, 0), (OX, 0)))
    return np.hstack([g, g[:, ::-1]])

# ---------- Silvrado: rounded rings that follow her windshield ----------
def silvrado():
    box = load("cockpit4")
    lab, _ = nd.label(box); main = lab == lab[140, 200]
    main = np.hstack([main[:, :200], main[:, :200][:, ::-1]])
    wide = np.zeros((H, VW), bool); wide[:, OX:OX + W0] = main
    dist = nd.distance_transform_edt(~wide)
    yy, xx = np.mgrid[0:H, 0:VW]; bx = xx - OX
    FRAME, BAND, STRUT, SILL = 20, 40, 15, 224
    g = np.zeros_like(wide); d0 = FRAME
    for k in range(2):  # two bands round her window's outline
        g |= (dist >= d0) & (dist < d0 + BAND); d0 += BAND + STRUT
    g &= (yy >= 5) & (yy <= SILL) & ~((bx > 96) & (bx < 304) & (yy < 70))  # not over the roof panel, not below the dash
    im = Image.fromarray((g * 255).astype("uint8")); d = ImageDraw.Draw(im)
    C = (200 + OX, 138)
    for ang in (0, 27, -27, 180, 153, 207):  # spokes from the middle of the window
        a = np.radians(ang); d.line([C, (C[0] + np.cos(a) * 600, C[1] - np.sin(a) * 600)], fill=0, width=STRUT)
    g = np.asarray(im) > 127
    g &= ~roof_clear("cockpit4", VW, OX)  # the roof modules sit on frame
    g = nd.binary_opening(g, disk(7))  # round every corner
    g = drop_small(g, 300)
    g[:, :OX + 200] = g[:, ::-1][:, :OX + 200] | g[:, :OX + 200]; g[:, OX + 200:] = g[:, :OX + 200][:, ::-1]
    return g | wide

if __name__ == "__main__":
    out = {"cockpit1": beside("cockpit1", CFG["cockpit1"]), "cockpit6": takoma(), "cockpit4": silvrado(), "cockpit5": beside("cockpit5", CFG["cockpit5"])}
    for ck, g in out.items():
        Image.fromarray((g * 255).astype("uint8")).save(os.path.join(R, ck + "_wide.png"))
        Image.fromarray((g[:, OX:OX + W0] * 255).astype("uint8")).save(os.path.join(R, ck + "_glass.png"))
        print(ck, "panes", nd.label(g)[1], "glass %", round(g.mean() * 100, 1), "mirror mismatch", int((g != g[:, ::-1]).sum()))
