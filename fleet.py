# The window shapes of the ship types' cockpits, each cut like a working vehicle's (a minibus, a harbour tug, a cargo
# plane...), drawn by code as polygons with their wide wings.
#   python fleet.py     -> masks/<type>_wide.png (720x300); then prep.py and cockpits.cjs paint them, cuts.py lays them on a hull
# Coordinates are the box's (x 0..399); a wing is x < 0 (drawn once, mirrored). The box is columns 160..559 of the picture.
import os, math, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__)); W, H, WIDE, OX = 400, 300, 720, 160
disk = lambda r: np.hypot(*np.mgrid[-r:r + 1, -r:r + 1]) <= r
blank = lambda: np.zeros((H, WIDE), bool)

def poly(pts):
    im = Image.new("L", (WIDE, H), 0); ImageDraw.Draw(im).polygon([(round(x) + OX, round(y)) for x, y in pts], fill=255); return np.asarray(im) > 127
def ell(cx, cy, rx, ry):
    yy, xx = np.mgrid[0:H, 0:WIDE]; return ((xx + 0.5 - OX - cx) / rx) ** 2 + ((yy + 0.5 - cy) / ry) ** 2 <= 1
def bar(a, b, w):
    im = Image.new("L", (WIDE, H), 0); ImageDraw.Draw(im).line([(a[0] + OX, a[1]), (b[0] + OX, b[1])], fill=255, width=w); return np.asarray(im) > 127
mir = lambda pts: [(W - x, y) for x, y in pts]
def soft(m, r):  # round a pane's corners
    return nd.binary_opening(m, disk(r)) if r else m
def both(pts, r=0): return soft(poly(pts), r) | soft(poly(mir(pts)), r)
def above(y): m = blank(); m[:y, :] = True; return m

def shuttle():  # a minibus: split windshield, quarter lights, roof lights; wide: the sliding door's window and a longer roof light
    g = both([(60, 56), (193, 48), (193, 198), (48, 202)], 12)
    g |= both([(6, 70), (38, 62), (28, 202), (6, 206)], 7)
    g |= both([(72, 12), (193, 8), (193, 32), (66, 36)], 6)
    g |= both([(-78, 80), (-8, 70), (-8, 206), (-84, 212)], 10) | both([(-70, 24), (52, 14), (46, 40), (-76, 52)], 6)
    return g
def courier():  # a bush plane: one wide windshield crossed by a V brace, door glass, roof lights; wide: the rear cabin window
    g = soft(poly([(112, 44), (288, 44), (362, 198), (38, 198)]), 4)
    g &= ~(bar((200, 36), (116, 204), 8) | bar((200, 36), (284, 204), 8))
    g |= both([(4, 54), (98, 46), (26, 192), (4, 194)], 4)
    g |= both([(122, 8), (194, 8), (194, 30), (114, 30)], 3)
    g |= both([(-96, 70), (-10, 58), (-10, 194), (-70, 196), (-96, 150)], 4)
    return g
def tug():  # a harbour tug's wheelhouse: one big arched light ahead, smaller ones stepping down either side; wide: two more round the house
    g = blank()
    for x0, x1, top in [(140, 260, 62), (74, 128, 72), (12, 62, 86), (-48, 0, 98), (-104, -60, 108)]:
        cap = min((x1 - x0) / 2, 30); p = [(x0, top), (x1, top), (x1, 196), (x0, 196)]
        for q, cx in ((p, (x0 + x1) / 2), (mir(p), W - (x0 + x1) / 2)): g |= soft(poly(q) | ell(cx, top, (x1 - x0) / 2, cap), 5)
    return g
def fighter():  # a birdcage canopy: flat armoured windscreen and quarter lights, hoops and ribs overhead, glass on out to the corners; wide: the sliding hood's side panes
    inner = ell(200, 200, 102, 122) & above(196)
    inner &= ~(bar((166, 60), (154, 200), 8) | bar((234, 60), (246, 200), 8))
    outer = ell(200, 200, 186, 176) & ~ell(200, 200, 114, 134) & above(196)
    corner = poly([(4, 4), (396, 4), (396, 196), (4, 196)]) & ~ell(200, 200, 198, 188)
    for a in (90, 40, 140):
        rib = bar((200, 200), (200 + 320 * math.cos(math.radians(a)), 200 - 320 * math.sin(math.radians(a))), 8); outer &= ~rib; corner &= ~rib
    g = soft(inner, 3) | soft(outer, 3) | soft(corner, 4)
    g |= both([(-96, 34), (-8, 8), (-8, 96), (-96, 104)], 4) | both([(-96, 118), (-8, 110), (-8, 196), (-96, 198)], 4)
    return g
def cutter():  # a police helicopter: two big windshields, roof lights, door glass, chin windows by the feet; wide: the doors' own glass, high and low
    g = both([(40, 48), (193, 42), (193, 204), (98, 204), (34, 152)], 9)
    g |= both([(62, 8), (193, 8), (193, 28), (54, 30)], 5)
    g |= both([(4, 62), (24, 56), (20, 168), (4, 190)], 4)
    g |= both([(6, 228), (80, 218), (88, 294), (6, 294)], 9)
    g |= both([(-94, 64), (-10, 52), (-10, 200), (-80, 204), (-98, 150)], 9) | both([(-80, 230), (-8, 226), (-8, 294), (-66, 294)], 9)
    return g
def interceptor():  # a jet: one blown bubble and a single bow frame, glass on out to the corners; wide: the canopy carries on back, one long pane a side
    dome = ell(200, 200, 186, 178) & above(198)
    corner = poly([(4, 4), (396, 4), (396, 198), (4, 198)]) & ~ell(200, 200, 198, 190) & ~bar((200, 0), (200, 40), 10)
    g = soft(ell(200, 200, 112, 120) & above(198), 3) | soft(dome & ~ell(200, 200, 124, 133), 3) | soft(corner, 4)
    g |= both([(-104, 40), (-8, 6), (-8, 198), (-104, 198)], 12)
    return g
def hauler():  # a cab-over truck: two flat windshields, roof lights over them, door glass, the low peep window in the far door; wide: the door's main window and its top light
    g = both([(52, 70), (193, 70), (193, 190), (46, 190)], 9)
    g |= both([(4, 84), (32, 78), (32, 188), (4, 192)], 6)
    g |= both([(58, 14), (120, 12), (120, 46), (54, 48)], 7) | both([(132, 12), (193, 12), (193, 46), (132, 46)], 7)
    g |= both([(4, 30), (40, 18), (36, 62), (4, 68)], 6)
    g |= soft(poly([(366, 216), (396, 216), (396, 264), (366, 260)]), 5)
    g |= both([(-84, 92), (-8, 86), (-8, 194), (-84, 198)], 8) | both([(-76, 42), (-8, 34), (-8, 70), (-80, 78)], 6)
    return g
def gunship():  # an attack helicopter: flat armour glass in heavy frames; wide: two more plates down each side
    g = soft(poly([(150, 64), (250, 64), (256, 192), (144, 192)]), 2)
    g |= both([(60, 84), (138, 64), (132, 192), (36, 196)], 2)
    g |= both([(4, 110), (48, 90), (24, 198), (4, 200)], 2)
    g |= soft(poly([(150, 14), (250, 14), (250, 52), (150, 52)]), 2)
    g |= both([(66, 34), (138, 16), (138, 52), (62, 72)], 2)
    g |= both([(-84, 124), (-8, 114), (-8, 200), (-84, 204)], 2) | both([(-76, 84), (-8, 66), (-8, 100), (-80, 110)], 2)
    return g
def freighter():  # a cargo plane's flight deck: a fan of five windshields, eyebrows over them, knee windows low at the sides; wide: the fan goes on one pane, and its knee window
    g = blank(); xb = [-62, 14, 92, 162, 238]
    ty = lambda x: 62 + abs(x - 200) * 0.16; by = lambda x: 158 + abs(x - 200) * 0.04; xt = lambda x: 200 + (x - 200) * 0.86
    for i in range(4):
        a, b = xb[i] + 5, xb[i + 1] - 5; g |= both([(xt(a), ty(a)), (xt(b), ty(b)), (b, by(b)), (a, by(a))], 4)
    g |= both([(96, 22), (192, 14), (192, 40), (104, 50)], 4)
    g |= both([(10, 178), (84, 176), (96, 204), (10, 208)], 4) | both([(98, 176), (150, 174), (156, 202), (110, 204)], 4)
    g |= both([(-58, 182), (-2, 180), (-2, 208), (-58, 212)], 4)
    return g
def corvette():  # a patrol boat's bridge: a wrapped row of seven lights, raked forward; wide: two more lights round each bridge wing
    g = blank(); xb = [-86, -34, 18, 70, 122, 174, 226]
    xt = lambda x: 200 + (x - 200) * 1.07; ty = lambda x: 86 - abs(x - 200) * 0.14; by = lambda x: 176 + abs(x - 200) * 0.1
    for i in range(6):
        a, b = xb[i] + 4, xb[i + 1] - 4; g |= both([(xt(a), ty(a)), (xt(b), ty(b)), (b, by(b)), (a, by(a))], 3)
    return g
def destroyer():  # a high speed train: one long raked windshield over the nose, quarter lights, roof lights over it; wide: the cab's long side window
    g = soft(poly([(86, 84), (314, 84), (372, 166), (354, 196), (46, 196), (28, 166)]), 12)
    g |= both([(4, 98), (58, 86), (12, 160), (4, 164)], 4)
    g |= both([(104, 34), (194, 34), (194, 66), (92, 66)], 6)
    g |= both([(36, 40), (86, 34), (74, 66), (20, 78)], 5)
    g |= both([(-100, 110), (-10, 100), (-10, 168), (-100, 172)], 8)
    return g
def tanker():  # a supertanker's bridge: five big lights ahead with fanlights over them, narrower lights stepping down each wing; wide: two more steps
    g = blank()
    for i in range(5): x0 = 78 + i * 50; g |= soft(poly([(x0, 78), (x0 + 44, 78), (x0 + 44, 188), (x0, 188)]), 4) | soft(poly([(x0, 46), (x0 + 44, 46), (x0 + 44, 70), (x0, 70)]), 3)
    for k, x0 in enumerate((42, 6, -30, -66)): g |= both([(x0, 70 + k * 12 + 6), (x0 + 28, 70 + k * 12 - 2), (x0 + 28, 190 + k * 5), (x0, 194 + k * 5)], 4)
    return g
def bulker():  # a combine harvester's cab: one tall curved glass to the floor, door glass; wide: the full height door
    g = soft(poly([(54, 28), (346, 28), (356, 214), (44, 214)]), 24)
    g |= both([(4, 36), (34, 30), (26, 214), (4, 218)], 8)
    g |= both([(-84, 42), (-8, 34), (-8, 220), (-74, 226)], 14)
    return g
def frigate():  # an airliner's flight deck: two windshields, sliding side lights, four eyebrows; wide: the aft side window
    g = both([(70, 96), (192, 84), (192, 188), (52, 188)], 5)
    g |= both([(8, 112), (56, 98), (40, 188), (8, 192)], 5)
    g |= both([(60, 52), (150, 36), (156, 62), (66, 80)], 4)
    g |= both([(8, 70), (48, 56), (52, 84), (8, 100)], 4)
    g |= both([(-74, 126), (-6, 114), (-6, 192), (-68, 198)], 5)
    return g
def cruiser():  # a battleship's armoured bridge: three long slits of glass one over another, bowed round her, the frames staggered; wide: the slits run on round
    g = blank(); e = lambda x: 18 * (min(abs(x - 200), 290) / 190) ** 2
    def band(y0, y1, cuts):
        m = blank()
        for x in range(-98, 498): m[int(round(y0 + e(x))):int(round(y1 + e(x))), x + OX] = True
        for c in cuts + [W - c for c in cuts if c != 200]: m &= ~bar((c, 0), (c + (c - 200) * 0.12, 300), 9)
        return m
    for part in (band(32, 68, [140, 2]), band(82, 138, [200, 80, -44]), band(152, 188, [140, 2])):
        lab, n = nd.label(part)
        for i in range(1, n + 1): g |= soft(lab == i, 4)
    return g

def kestrel():  # a carrier's island bridge, a glass box out over her starboard side: a long band of seven tall lights between heavy posts; wide: inboard two more look back over her roof, outboard two run on down to look over the side
    g = blank()
    for i in range(7): x0 = 12 + i * 55; g |= soft(poly([(x0, 58), (x0 + 46, 58), (x0 + 46, 196), (x0, 196)]), 3)
    g |= soft(poly([(-56, 54), (-10, 58), (-10, 196), (-56, 200)]), 3) | soft(poly([(-104, 48), (-66, 53), (-66, 201), (-104, 206)]), 3)
    g |= soft(poly([(410, 58), (456, 54), (456, 236), (410, 226)]), 3) | soft(poly([(466, 53), (504, 48), (504, 252), (466, 240)]), 3)
    return g

SHIPS = dict(shuttle=shuttle, courier=courier, tug=tug, fighter=fighter, cutter=cutter, interceptor=interceptor, hauler=hauler, gunship=gunship,
             freighter=freighter, corvette=corvette, destroyer=destroyer, tanker=tanker, bulker=bulker, frigate=frigate, cruiser=cruiser)

CAPITALS = dict(kestrel=kestrel)  # the capital ships' bridges: not ship types, each a cockpit pack of her own (capital.cjs)

if __name__ == "__main__":
    for name, fn in {**SHIPS, **CAPITALS}.items():
        g = fn(); lab, n = nd.label(g)
        for i, sz in enumerate(nd.sum(g, lab, range(1, n + 1)), 1):
            if sz < 60: g[lab == i] = False
        Image.fromarray((g * 255).astype("uint8")).save(os.path.join(HERE, "masks", name + "_wide.png"))
        print(name, "panes", nd.label(g)[1], "box glass %", round(g[:, OX:OX + W].mean() * 100, 1), "wide glass %", round(g.mean() * 100, 1))
