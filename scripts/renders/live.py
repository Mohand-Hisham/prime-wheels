"""Makes the small files the live 3D view uses to put a car in the same places as the pictures.

For each place in places.py this writes the photo (public/places/<name>.jpg, and
<name>-8k.jpg for big screens), its light without the
sun (<name>.hdr), and where the sun is, to src/lib/configurator/places.json. Runs in plain Python with
numpy, Pillow and opencv.
"""

import json, math, re, sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

HERE = Path(__file__).parent
APP = HERE.parent.parent
# places.py needs Blender, so only its table is read.
PLACES = eval(re.search(r"^PLACES = (\{.*?^\})", (HERE / "places.py").read_text(), re.S | re.M)[1])
EYE = 1.65
# Everything brighter than this is taken out of the light and becomes a lamp that casts a shadow.
SUN = 24.0

Image.MAX_IMAGE_PIXELS = None


def tone(x):
    x = np.maximum(x, 0) ** 1.3
    return x / (x + 0.42)


def untone(y):
    y = np.clip(y, 0, 0.965)
    return (0.42 * y / (1 - y)) ** (1 / 1.3)


def to_linear(p):
    return np.where(p <= 0.04045, p / 12.92, ((p + 0.055) / 1.055) ** 2.4)


def to_srgb(p):
    return np.where(p <= 0.0031308, p * 12.92, 1.055 * p ** (1 / 2.4) - 0.055)


def directions(h, w):
    e = (0.5 - (np.arange(h) + 0.5) / h) * np.pi
    az = ((np.arange(w) + 0.5) / w - 0.5) * 2 * np.pi
    ee, aa = np.meshgrid(e, az, indexing="ij")
    return ee, np.stack([np.sin(aa) * np.cos(ee), np.cos(aa) * np.cos(ee), np.sin(ee)], -1)


out = {}
(APP / "public/places").mkdir(exist_ok=True)
for name, p in PLACES.items():
    white = np.array(p.get("white", (1, 1, 1)))
    folder = HERE / "work/places"
    photo = Image.open(folder / f"{p['photo']}_8k.png").convert("RGB")
    seen = untone(to_linear(np.asarray(photo, np.float32) / 255)) / 2 ** p["ev"] * white
    shown = to_srgb(tone(seen * 2 ** p["show"]))
    big = Image.fromarray((shown * 255 + 0.5).clip(0, 255).astype(np.uint8))
    for file, width in ((f"{name}-8k", 8192), (name, 4096)):
        img = big if width == big.width else big.resize((width, width // 2), Image.LANCZOS)
        img.save(APP / f"public/places/{file}.jpg", quality=80, optimize=True, progressive=True)

    lit = cv2.imread(str(folder / f"{p['photo']}.hdr"), cv2.IMREAD_UNCHANGED)[..., ::-1] * white
    ee, d = directions(*lit.shape[:2])
    small = cv2.resize(seen, (lit.shape[1], lit.shape[0]), interpolation=cv2.INTER_AREA)
    ok = (ee < -0.15) & (ee > -1.2) & (small.max(-1) < 1.2)
    gain = float(np.median(small[ok].sum(-1) / np.maximum(lit[ok].sum(-1), 1e-6)))
    lit = lit * gain
    solid = (np.pi / lit.shape[0]) * (2 * np.pi / lit.shape[1]) * np.cos(ee)
    top = lit.max(-1, keepdims=True)
    rest = lit * np.minimum(1, SUN / np.maximum(top, 1e-6)) if p.get("sun") else lit
    sun = ((lit - rest) * solid[..., None]).sum((0, 1))
    where = (d * (lit - rest).sum(-1, keepdims=True) * solid[..., None]).sum((0, 1))
    where /= max(np.linalg.norm(where), 1e-9)
    # The photo has north in the middle. The app has the nose of the car at +z and up at +y.
    t = math.radians(p["turn"])
    x = math.cos(t) * where[0] + math.sin(t) * where[1]
    y = -math.sin(t) * where[0] + math.cos(t) * where[1]
    rest = cv2.resize(rest.astype(np.float32), (1024, 512), interpolation=cv2.INTER_AREA)
    cv2.imwrite(str(APP / f"public/places/{name}.hdr"), rest[..., ::-1])
    a, b = p["at"]
    out[name] = {
        "eye": EYE,
        "turn": round(math.pi / 2 - t, 4),
        "centre": [round(-(math.cos(t) * a + math.sin(t) * b), 3), round(-(math.sin(t) * a - math.cos(t) * b), 3)],
        "exposure": round(2 ** p["show"], 4),
        "sun": p.get("sun")
        and {"from": [round(float(v), 3) for v in (x, where[2], -y)], "light": [round(float(v), 3) for v in sun]},
    }
    print(name, "gain", round(gain, 3), out[name])

(APP / "src/lib/configurator/places.json").write_text(json.dumps(out, indent=2) + "\n")
