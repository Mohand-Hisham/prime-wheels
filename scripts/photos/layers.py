# separates paint from reflections, and gives wheels another finish
import numpy as np, cv2, sys

exec(open("../spec.py").read())
CURVE, TOE = 1.3, 0.42


def s2l(s):
    return np.where(s <= 0.04045, s / 12.92, ((s + 0.055) / 1.055) ** 2.4)


def decode(b):
    y = np.minimum(s2l(b.astype(np.float32) / 255), 0.985)
    return ((TOE * y / (1 - y)) ** (1 / CURVE)).astype(np.float32)


def encode(x):
    c = np.maximum(x, 0) ** CURVE
    y = c / (c + TOE)
    return (
        (
            (np.where(y <= 0.0031308, y * 12.92, 1.055 * np.maximum(y, 1e-6) ** (1 / 2.4) - 0.055))
            * 255
            + 0.5
        )
        .clip(0, 255)
        .astype(np.uint8)
    )


def ss(a, b, x):
    t = ((x - a) / (b - a)).clip(0, 1)
    return t * t * (3 - 2 * t)


def lum(x):
    return x @ np.array([0.2126, 0.7152, 0.0722], np.float32)


def hexl(h):
    return s2l(np.array([int(h[i : i + 2], 16) for i in (1, 3, 5)], np.float32) / 255).astype(
        np.float32
    )


# albedo: how light the photographed paint is (grey and white cars). col: its colour (the others).
# lo/hi: anything darker than this is trim, not paint. gain evens out the exposure between photos.
CAR = {
    "porsche-911-gt3": dict(albedo=0.74, cut=(0.035, 0.09), clean=[(370, 790, 1330, 1330)]),
    "mclaren-720s": dict(albedo=0.66, cut=(0.03, 0.07)),
    "mercedes-amg-gt-r": dict(albedo=0.2, cut=(0.02, 0.05)),
    "bmw-m5": dict(albedo=0.86, cut=(0.02, 0.05)),
    "audi-rs7": dict(albedo=0.55, cut=(0.018, 0.045)),
    "tesla-model-3": dict(albedo=0.95, cut=(0.06, 0.13)),
    "porsche-718-spyder": dict(col="#f2a800", cut=(0.004, 0.012), D90=0.95),
    "volvo-xc60": dict(col="#0a5a96", cut=(0.012, 0.017), D90=1.9, fill=0.62),
    "chevrolet-camaro-ss": dict(col="#0077b3", cut=(0.008, 0.02), D90=1.15, fill=0.3),
}


def load(n):
    im = cv2.imread(f"src/{n}-m.png")[..., ::-1]
    x = decode(im)
    P = {k: v for k, v in np.load(f"out/{n}-parts.npz").items()}
    soft = lambda k: (
        ss(100, 156, P[k].astype(np.float32)) if k in P else np.zeros(x.shape[:2], np.float32)
    )
    car = ss(0.35, 0.75, cv2.imread(f"out/{n}-car.png", 0).astype(np.float32) / 255)
    return (
        im,
        x,
        {
            k: soft(k)
            for k in (
                "glass",
                "side",
                "light",
                "wheel",
                "trim",
                "mirror",
                "stripe",
                "bonnet",
                "rim",
                "roof",
                "under",
                "cal",
            )
        },
        car,
    )


def paintmask(n, x, m, car):
    off = np.zeros_like(car)
    for k in ("glass", "side", "light", "wheel", "trim", "mirror", "stripe", "bonnet", "under"):
        q = m[k]
        if k == "stripe":
            q = cv2.morphologyEx(
                q, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (17, 17))
            )
        if k in ("light", "trim", "glass", "side", "wheel"):  # close pinholes
            q = np.maximum(q, cv2.morphologyEx(q, cv2.MORPH_CLOSE, np.ones((15, 15))))
        off = np.maximum(off, q)
    if n in POLY:
        g = np.zeros_like(off)
        [cv2.fillPoly(g, [np.array(rounded(q), np.int32)], 1.0) for q in POLY[n]]
        off = np.maximum(off, cv2.GaussianBlur(g, (0, 0), 2))
    p = car * (1 - off)
    L = lum(x)
    t = ss(*CAR[n]["cut"], L)
    if n in SHADE:
        g = np.zeros_like(L)
        cv2.fillPoly(g, [np.array(SHADE[n], np.int32)], 1.0)
        g = cv2.GaussianBlur(g, (0, 0), 2)
        t = np.maximum(t, g * ss(0.006, 0.016, L))
        p = np.maximum(p, g * (1 - off))
    p *= t
    if n == "mercedes-amg-gt-r":
        sat = (x[..., 0] - x[..., 2]) / (x.max(-1) + 0.02)
        p *= 1 - cv2.GaussianBlur(
            cv2.dilate(ss(0.55, 0.7, sat) * (L > 0.05), np.ones((9, 9))).astype(np.float32),
            (0, 0),
            1.5,
        )
    return p.astype(np.float32)


def mblur(a, p, s):
    """blur that only looks at painted pixels (at quarter size, for speed)"""
    f = lambda q: cv2.resize(q, (800, 450), interpolation=cv2.INTER_AREA)
    w = f(p)
    g = cv2.GaussianBlur(f(a * p), (0, 0), s / 4) / (cv2.GaussianBlur(w, (0, 0), s / 4) + 1e-3)
    return cv2.resize(g, (3200, 1800), interpolation=cv2.INTER_LINEAR)


def split(n, x, p):
    """light on the paint (for an albedo of 1) and what the clear coat reflects"""
    C = CAR[n]
    L = lum(x)
    if "col" in C:
        # the lowest channel holds almost no paint colour, so it shows the reflection on its own
        m = x.min(-1)
        d = np.maximum(L - m, 0)
        d = cv2.bilateralFilter(d, 7, 0.06, 3)
        d *= C["D90"] / np.percentile(d[p > 0.9], 88)
        if "fill" in C:
            d = np.maximum(d, C["fill"] * mblur(d, p, 90))
        s_ = (0.85 * m + 0.012 * L)[..., None] * np.array([0.98, 1, 1.03], np.float32)
        return np.repeat(d[..., None], 3, -1), s_
    a = C["albedo"]
    for x0, y0, x1, y1 in C.get("clean", []):
        # winter dirt: lift it to the clean paint around it, but keep the gaps between panels
        box = np.zeros_like(L)
        box[y0:y1, x0:x1] = 1
        box = cv2.GaussianBlur(box, (0, 0), 45)
        q = cv2.resize(L * (p > 0.3), (800, 450), interpolation=cv2.INTER_AREA)
        e = cv2.morphologyEx(
            q, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (29, 29))
        )
        e = cv2.resize(cv2.GaussianBlur(e, (0, 0), 4), (3200, 1800))
        e = np.maximum(e, mblur(L, p, 60) * 1.12)
        fine = L / (cv2.GaussianBlur(L, (0, 0), 9) + 1e-3)
        gap = 1 - ss(0.45, 0.8, cv2.GaussianBlur(fine, (0, 0), 1))
        t = np.maximum(L, 0.88 * e) * np.clip(fine, 0.9, 1.1) ** 0.3
        t = t * (1 - gap) + L * gap
        w = box * (p > 0.05)
        k = (L * (1 - w) + t * w) / (L + 1e-3)
        g = x.mean(-1, keepdims=True)
        x = (x * (1 - 0.8 * w[..., None]) + g * 0.8 * w[..., None]) * k[..., None]
        L = lum(x)
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (41, 41))
    s = cv2.resize(np.where(p > 0.3, L, 9), (800, 450), interpolation=cv2.INTER_AREA).astype(
        np.float32
    )
    e = cv2.erode(s, k)
    e = cv2.dilate(np.where(s > 5, 0, np.where(e > 5, s, e)), k)
    e = cv2.GaussianBlur(np.minimum(e, s), (0, 0), 9)
    e = cv2.resize(e, (3200, 1800))
    # brighter than its surroundings = a reflection. Light paint hides most of what it reflects.
    h = np.percentile(L[p > 0.9], 90)
    g = np.minimum(L / h, 1.45)
    r = (
        np.minimum(0.016 * g + 0.03 * g**4 + np.maximum(L - e, 0) * 0.2, 0.2)
        if a > 0.3
        else (0.06 * L + 0.3 * np.maximum(L - e, 0))
    )
    r = np.minimum(r, 0.75 * L)[..., None]
    tint = x / (L[..., None] + 1e-3)
    S = r * (0.5 * tint + 0.5)
    d = np.maximum(L[..., None] - r, 0) * (0.35 * tint + 0.65)
    return d / a, S


WH = {
    "porsche-911-gt3": ("dark", None),
    "mclaren-720s": ("dark", "yellow"),
    "mercedes-amg-gt-r": ("dark", "yellow"),
    "bmw-m5": ("light", None),
    "audi-rs7": ("light", "red"),
    "porsche-718-spyder": ("light", "red"),
    "tesla-model-3": ("dark", None),
    "volvo-xc60": ("light", None),
    "chevrolet-camaro-ss": ("dark", "red"),
}
FIN = {"silver": ("#c3c6c9", 0.9), "black": ("#0b0b0c", 1), "bronze": ("#64492f", 1)}


def calmask(n, x, q, P_CAL):
    k = WH[n][1]
    L = lum(x)
    if not k:
        return np.zeros_like(L)
    a = (
        (np.minimum(x[..., 0], x[..., 1] * 1.6) - x[..., 2]) / (x.max(-1) + 0.01)
        if k == "yellow"
        else (x[..., 0] - np.maximum(x[..., 1], x[..., 2])) / (x.max(-1) + 0.01)
    )
    m = ss(0.35, 0.6, cv2.GaussianBlur(a, (0, 0), 1.2)) * ss(0.012, 0.03, x[..., 0]) * (q > 0.5)
    if n in NOCAL:
        x0, y0, x1, y1 = NOCAL[n]
        m[y0:y1, x0:x1] = 0
    m = cv2.morphologyEx(m.astype(np.float32), cv2.MORPH_OPEN, np.ones((5, 5)))
    c = P_CAL * (q > 0.5)
    near = cv2.dilate(m, np.ones((41, 41)))
    m = np.maximum(m, c * near).astype(np.float32)
    return cv2.GaussianBlur(m, (0, 0), 1.2)


def rimcolour(n, x, q, fin, front):
    """the same wheel in another finish: its own light and shade, with new paint"""
    L = lum(x)
    kind = WH[n][0]
    sel = (q > 0.8) & front
    ref = np.percentile(L[sel], 93)
    lo = np.percentile(L[sel], 12)
    t = np.maximum(L - lo * 0.6, 0) / (ref - lo * 0.6)
    t = np.minimum(t, 1 + 0.35 * (np.maximum(t, 1) - 1))
    if kind == "dark":
        t = cv2.bilateralFilter(t.astype(np.float32), 9, 0.18, 4)
        t = t**1.15
    c, k = FIN[fin]
    c = hexl(c)
    spec = np.maximum(t - 0.75, 0) * 0.09
    lvl = (
        (1.15 if n in ("mercedes-amg-gt-r", "bmw-m5") else 0.62)
        if fin == "silver"
        else 1.1 if fin == "bronze" else 1
    )
    return (
        c * (t * lvl * k)[..., None]
        + (spec * (1.6 if fin == "black" else 1) + 0.004 + 0.022 * t * (fin == "black"))[..., None]
    )
