# Window masks for the cockpit art (see README.md).
#   python prep.py --extract <dir with old cockpitN_on.png>   one-time: original art -> masks/<ck>_glass.png
#   python prep.py <outdir>                                    masks/*.png -> <outdir>/masks.json (field for cockpits.cjs)
#   python prep.py --wraps <outdir>                            masks/*_wrap.png -> <outdir>/wrap/<id>_field.json (wraps.cjs)
#   python prep.py --mask <wide mask.png> <out.json>           one mask of your own -> its field
# The masks keep the exact window shapes of the original cockpit PNGs, cropped
# (cover, centred) at the 400x300 art resolution. White = glass. wings.py grows them to 720x300 (masks/<ship>_wide.png):
# the ships' field is the wide one, and the 400 art is its middle.
import sys, os, json, numpy as np
from PIL import Image
from scipy import ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); W, H = 400, 300
SHIPS = ["cockpit1", "cockpit6", "cockpit4", "cockpit5"]
FLEET = ["shuttle", "courier", "tug", "fighter", "cutter", "interceptor", "hauler", "gunship", "freighter", "corvette", "destroyer", "tanker", "bulker", "frigate", "cruiser"]  # the ship types: drawn wide by fleet.py
CAPITALS = ["kestrel"]  # the capital ships' bridges: drawn wide by fleet.py, painted by capital.cjs
FIELD = SHIPS + ["car"] + FLEET + CAPITALS  # the car (480x300) has its mask drawn by code (node car.cjs --mask), not traced
WIDE, OX = 720, 160  # the wide masks: the box is columns OX..OX+399

def extract(src):
    for ck in SHIPS:
        im = Image.open(os.path.join(src, f"{ck}_on.png")).convert("RGBA")
        s = max(W / im.width, H / im.height)
        a = im.getchannel("A").resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
        l, t = (a.width - W) // 2, (a.height - H) // 2
        a = nd.gaussian_filter(np.asarray(a.crop((l, t, l + W, t + H)), float) / 255, 0.8)
        glass = a < 0.5
        for mask in (glass, ~glass):  # drop specks: tiny islands of either kind
            lab, n = nd.label(mask)
            for i, sz in enumerate(nd.sum(mask, lab, range(1, n + 1)), 1):
                if sz < 60: glass[lab == i] = not glass[lab == i][0]
        if ck == "cockpit5":  # square the bottom at the monitor tops (monitors return in the overlay), keep one window
            glass[222:, :] = False
            lab, n = nd.label(glass)
            glass = lab == (np.argmax(nd.sum(glass, lab, range(1, n + 1))) + 1)
            disk = np.hypot(*np.mgrid[-4:5, -4:5]) <= 4  # smooth the pillar nubs out of the edges
            glass = nd.binary_opening(nd.binary_closing(glass, disk), disk)
        os.makedirs(os.path.join(HERE, "masks"), exist_ok=True)
        Image.fromarray((glass * 255).astype("uint8")).save(os.path.join(HERE, "masks", f"{ck}_glass.png"))
        print(ck, "glass %", round(glass.mean() * 100, 1))

def one(glass, wide):  # a mask's field: distance to the glass, the frame's normal, and each pixel's pane
    lab, n = nd.label(glass)
    sizes = nd.sum(glass, lab, range(1, n + 1))
    remap = np.zeros(n + 1, int) - 1
    if wide:  # the panes the box shows first, numbered exactly as a 400 build of the box numbers them, then the wing panes
        # (biggest first, then left before right): so a pane keeps its number at every width
        bl, bn = nd.label(glass[:, OX:OX + W]); wl = lab[:, OX:OX + W]
        order = []
        for b in np.argsort(-nd.sum(glass[:, OX:OX + W], bl, range(1, bn + 1))) + 1:
            l = int(wl[bl == b][0])
            if l not in order: order.append(l)
        whole = {int(l): i for i, l in reversed(list(enumerate(lab.ravel()))) if l}
        order += sorted((l for l in range(1, n + 1) if l not in order), key=lambda l: (-sizes[l - 1], whole[l]))
    else: order = np.argsort(-sizes) + 1
    for k, lbl in enumerate(order): remap[lbl] = k  # pane 0 = the main window
    pid = remap[lab]
    d, (iy, ix) = nd.distance_transform_edt(~glass, return_indices=True)
    yy, xx = np.mgrid[0:glass.shape[0], 0:glass.shape[1]]  # the car is 480x300
    nx, ny = nd.gaussian_filter((xx - ix).astype(float), 1.2), nd.gaussian_filter((yy - iy).astype(float), 1.2)
    ln = np.hypot(nx, ny) + 1e-6
    return {"d": np.round(np.where(glass, -1.0, d - 0.5), 2).ravel().tolist(),
               "nx": np.round(nx / ln, 3).ravel().tolist(), "ny": np.round(ny / ln, 3).ravel().tolist(),
               "pane": np.where(glass, pid, pid[iy, ix]).ravel().tolist(), "panes": int(n)}

def field(out):
    res = {}
    for ck in FIELD:
        wide = ck != "car"
        res[ck] = one(np.asarray(Image.open(os.path.join(HERE, "masks", f"{ck}_wide.png" if wide else f"{ck}_glass.png")).convert("L")) > 127, wide)
    os.makedirs(out, exist_ok=True)
    json.dump(res, open(os.path.join(out, "masks.json"), "w"))
    print("wrote", os.path.join(out, "masks.json"))

if __name__ == "__main__":
    if sys.argv[1] == "--extract": extract(sys.argv[2])
    elif sys.argv[1] == "--mask":  # any wide mask (720x300, white = glass) -> its field, for cockpits.cjs's use()
        json.dump(one(np.asarray(Image.open(sys.argv[2]).convert("L")) > 127, True), open(sys.argv[3], "w")); print("wrote", sys.argv[3])
    elif sys.argv[1] == "--wraps":  # the wrapped cockpits' masks (node wraps.cjs --masks) -> their fields
        found = sorted(f for f in os.listdir(os.path.join(HERE, "masks")) if f.endswith("_wrap.png")); os.makedirs(os.path.join(sys.argv[2], "wrap"), exist_ok=True)
        for f in found: json.dump(one(np.asarray(Image.open(os.path.join(HERE, "masks", f)).convert("L")) > 127, True), open(os.path.join(sys.argv[2], "wrap", f[:-9] + "_field.json"), "w"))
        print("wrote", len(found), "wrapped fields")
    else: field(sys.argv[1])
