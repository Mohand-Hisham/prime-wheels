# final picture layers for one car: python build.py <id> <output folder>
import sys, os, json

sys.path.insert(0, "..")
from layers import *
from PIL import Image

n, dst = sys.argv[1:3]
im, x, m, car = load(n)
p = paintmask(n, x, m, car)
D, S = split(n, x, p)
P = p[..., None]
GREY = 0.7
base = x * (1 - P) + P * S
g = lum(D)
avg = np.median(g[p > 0.9])
metal = D * np.clip(g / avg, 0.25, 1.7)[..., None] ** 0.4
soft = cv2.GaussianBlur(S * P, (0, 0), 16) / (cv2.GaussianBlur(p, (0, 0), 16)[..., None] + 1e-3)
mb = x * (1 - P) + P * (0.45 * soft + 0.004)
A = {
    "base": base,
    "solid": base + P * GREY * D,
    "metallic": base + P * GREY * metal,
    "mattebase": mb,
    "matte": mb + P * GREY * D * 0.94,
}
side = m["side"]
dark = base * (1 - side[..., None] * 0.84)
A["privacy"] = dark
q = m["rim"]
cal = calmask(n, x, q, m["cal"])
rim = (q * (1 - cal))[..., None]
lab, cc = cv2.connectedComponents((q > 0.5).astype(np.uint8))
sz = sorted(range(1, lab), key=lambda i: -(cc == i).sum())[:2]
main = [cc == i for i in sz]
near = [cv2.distanceTransform((~c).astype(np.uint8), cv2.DIST_L2, 5) for c in main]
pick = np.argmin(near, 0)
L = lum(x)
hasc = WH[n][1] is not None and cal.max() > 0.5
C = cal[..., None]
if hasc:
    ref = np.percentile(L[cal > 0.8], 85)
    t = np.minimum(L / ref, 1.5)
    cb = (0.006 + 0.05 * np.maximum(t - 0.9, 0))[..., None]
    cd = (0.85 * t)[..., None]


def withcal(y):
    return y * (1 - C) + C * cb if hasc else y


A["std-standard"] = withcal(x)
for f in FIN:
    y = x.copy()
    for i, c in enumerate(main):
        y = np.where((pick == i)[..., None], rimcolour(n, x, q, f, c), y)
    A["std-" + f] = withcal(x * (1 - rim) + y * rim)
if hasc:
    A["std-caliper"] = withcal(x) + C * GREY * cd
roof = m["roof"] * p
mask = np.stack([q, roof, side], -1)
KEEP = {"dark": ("standard", "silver", "bronze"), "light": ("standard", "silver", "black")}
if n == "audi-rs7" or n == "volvo-xc60":
    keep = ("standard", "black", "bronze")
elif n == "mclaren-720s":
    keep = ("standard", "black", "bronze")
else:
    keep = KEEP[WH[n][0]]
for f in FIN:
    if f not in keep:
        A.pop("std-" + f)
WIN = json.load(open("../windows.json"))[n]
bounds = {"solid": p, "metallic": p, "mattebase": p, "matte": p, "privacy": side}
for k in A:
    if k.startswith("std-"):
        bounds[k] = q
man = {}
for view, (x0, y0, w) in {"front": (0, 0, 3200), **WIN}.items():
    h = round(w * 9 / 16)
    sl = (slice(y0, y0 + h), slice(x0, x0 + w))
    o = f"{dst}/{n}/{view}"
    os.makedirs(o, exist_ok=True)
    f = lambda a: cv2.resize(
        a[sl], (1600, 900), interpolation=cv2.INTER_AREA if w >= 1600 else cv2.INTER_CUBIC
    )
    lay = {}
    th = []
    for k, a in A.items():
        # shrink in display space, like a photo editor would; it keeps small highlights calm
        e = f(encode(a))
        box = [0, 0, 1600, 900]
        if k in bounds:
            b = f((bounds[k] > 0.004).astype(np.uint8) * 255)
            ys, xs = np.where(b > 0)
            if len(ys) < 400:
                continue
            box = [
                int(max(xs.min() // 16 * 16 - 16, 0)),
                int(max(ys.min() // 16 * 16 - 16, 0)),
                int(min(-(-xs.max() // 16) * 16 + 16, 1600)),
                int(min(-(-ys.max() // 16) * 16 + 16, 900)),
            ]
        Image.fromarray(e[box[1] : box[3], box[0] : box[2]]).save(
            f"{o}/{k}.webp", quality=86 if k == "base" else 82, method=5
        )
        lay[k] = box
        th.append(cv2.resize(e, (320, 180), interpolation=cv2.INTER_AREA))
    e = f((mask * 255).astype(np.uint8))
    Image.fromarray(e).save(f"{o}/mask.webp", quality=80, method=5)
    th.append(cv2.resize(e, (320, 180), interpolation=cv2.INTER_AREA))
    Image.fromarray(np.vstack(th)).save(f"{o}/thumb.webp", quality=80, method=5)
    man[view] = {"layers": lay}
json.dump(
    {
        "views": man,
        "roof": bool((roof > 0.5).sum() > 4000),
        "side": bool((side > 0.5).sum() > 4000),
        "caliper": bool(hasc),
    },
    open(f"out/{n}.json", "w"),
)
print(n, list(lay), flush=True)
