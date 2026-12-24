import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from scenes import *
from real import DARK
import time, os, json
from PIL import Image

OUT = S + "out/"
APP = Path(__file__).resolve().parent.parent.parent
P = 0.7
W, H = 1600, 900
EV = {"driver": 1.0, "cabin": 0.55, "seats": 0.3}
# Where the sun falls straight on a surface, light grey burns out and the layer loses its detail.
# Those layers use a darker grey. It goes in meta.json so the app can make up for it.
UPHOLSTERY = {"cabin": 0.25}
METALLIC = {"day": 0.2, "coast": 0.3}
EXPOSURE = {"day": 0.2, "night": 0.25, "studio": 0, **{n: p["show"] for n, p in PLACES.items()}}


def enc(a, ev):
    y = np.clip(tone(a, ev), 0, 1)
    y = np.where(y <= 0.0031308, 12.92 * y, 1.055 * np.maximum(y, 1e-9) ** (1 / 2.4) - 0.055)
    return Image.fromarray((y * 255 + 0.5).astype(np.uint8))


def border(r):
    s = bpy.context.scene.render
    if r is None:
        s.use_border = False
        s.use_crop_to_border = False
        return
    x0, y0, x1, y1 = r
    s.use_border = True
    s.use_crop_to_border = True
    s.border_min_x = x0 / W
    s.border_max_x = x1 / W
    s.border_min_y = 1 - y1 / H
    s.border_max_y = 1 - y0 / H


def bbox(m, pad):
    ys, xs = np.where(m > 0.02)
    if len(xs) < 60:
        return None

    def f(v, hi):
        return max(0, min(hi, int(round(v / 8) * 8)))

    return (
        f(xs.min() - pad, W),
        f(ys.min() - pad, H) if ys.min() - pad > 0 else 0,
        f(xs.max() + pad, W),
        min(H, f(ys.max() + pad, H)) if ys.max() + pad < H else H,
    )


def masks(car):
    sc = bpy.context.scene
    saved = {}
    rims = [o for parts in car["wheels"].values() for o in parts]
    hidden = {o: o.hide_render for o in rims}
    blk = emis("blk", (0, 0, 0), 0)
    ch = {
        "wheel": emis("mr", (1, 0, 0), 1),
        "roof": emis("mg", (0, 1, 0), 1),
        "glass": emis("mb", (0, 0, 1), 1),
    }
    for o in D.objects:
        if o.type != "MESH":
            continue
        m = blk
        if o in car["roof"]:
            m = ch["roof"]
        if o in car["glass"]:
            m = ch["glass"]
        # Every wheel design counts, so parts that stick out of the disc are covered too.
        if o in car["maskdiscs"] or o in rims:
            m = ch["wheel"]
            o.hide_render = False
        for i, s in enumerate(o.material_slots):
            saved[(o, i)] = (s.material, s.link)
            s.link = "OBJECT"
            s.material = m
        if not o.material_slots:
            o.data.materials.append(m)
    lights = [o for o in D.objects if o.type == "LIGHT"]
    hid = {o: o.hide_render for o in lights}
    for o in lights:
        o.hide_render = True
    bg = [n for n in sc.world.node_tree.nodes if n.type == "BACKGROUND"][0]
    st = bg.inputs[1].default_value
    bg.inputs[1].default_value = 0
    sc.cycles.use_denoising = False
    sc.cycles.use_adaptive_sampling = False
    n = sc.cycles.samples
    sc.cycles.samples = 24
    border(None)
    a = np.clip(render(S + f"tmpm-{os.getpid()}"), 0, 1)
    sc.cycles.use_denoising = True
    sc.cycles.use_adaptive_sampling = True
    sc.cycles.samples = n
    bg.inputs[1].default_value = st
    # everything that belongs to the car, for the paint crop
    for (o, i), (m, l) in saved.items():
        o.material_slots[i].material = m
        o.material_slots[i].link = l
    for o in car["maskdiscs"]:
        o.hide_render = True
    for o in lights:
        o.hide_render = hid[o]
    for o in rims:
        o.hide_render = hidden[o]
    return a


def project_box(car):
    from bpy_extras.object_utils import world_to_camera_view as wc

    sc = bpy.context.scene
    xs = []
    ys = []
    for n in [o.name for o in car.get("painted", [])] or (
        "BodyHood",
        "BodyRearPanelsColor1",
        "BodyDoorLColor1",
        "BodyDoorRColor1",
        "BodyPillars",
        "BodyRoofPanel",
        "BodyDoorLMirrorColor1",
        "BodyDoorRMirrorColor1",
        "BodyPanelsColor2",
    ):
        o = D.objects[n]
        me = o.data
        for i in range(0, len(me.vertices), 3 if len(me.vertices) < 9000 else 17):
            p = wc(sc, sc.camera, o.matrix_world @ me.vertices[i].co)
            if p.z > 0:
                xs.append(p.x * W)
                ys.append((1 - p.y) * H)
    return max(0, min(xs)), max(0, min(ys)), min(W, max(xs)), min(H, max(ys))


FIN = {
    "silver": dict(color=srgb("#c3c6c9"), metal=0.9, rough=0.25, coat=0.4, coatr=0.08),
    "black": dict(color=srgb("#0b0b0c"), metal=0, rough=0.3, coat=1, coatr=0.03),
    "bronze": dict(color=srgb("#5e4a36"), metal=0.9, rough=0.4, coat=0.2, coatr=0.2),
}


def handles(car):
    """The PW One keeps leather, weave and brakes in one material each. Real cars bring their own."""
    M = car["M"]

    def grey(name):
        return lambda v: setp(bsdf(M[name]), color=(v, v, v))

    return car.get("set") or {
        "leather": grey("Interior 3 Carmine"),
        "trim": grey("Interior 2"),
        "caliper": grey("Brake"),
    }


def job(scene, view, car_id="pw-one", spp=26, thr=0.06, test=False):
    t0 = time.time()
    real = car_id != "pw-one"
    d = OUT + (f"cars/{car_id}/" if real else "") + scene + "/" + view + "/"
    if real:
        # There are many real cars, so they get fewer samples and leave the cleaning to the denoiser.
        spp, thr = 16, 0.1
    os.makedirs(d, exist_ok=True)
    inside = view in ("driver", "cabin") or (real and view in INSIDE)
    ev = EV.get(view, EXPOSURE[scene])
    grey = UPHOLSTERY.get(view, P)
    shiny = METALLIC.get(scene, P)
    if os.path.exists(d + "meta.json") and not test:
        return
    car = build(scene, view, car_id)
    setup(W, H, spp, thr)
    if "THREADS" in os.environ:
        bpy.context.scene.render.threads_mode = "FIXED"
        bpy.context.scene.render.threads = int(os.environ["THREADS"])
    M = car["M"]
    pb = bsdf(car["paint"])
    SOL = dict(spec=0, metal=0, rough=0.45, coat=1, coatr=0.02)
    MET = dict(spec=0, metal=0.85, rough=0.38, coat=1, coatr=0.02)
    MAT = dict(spec=0.5, metal=0.35, rough=0.55, coat=0.15, coatr=0.55)
    put = handles(car)
    rim = car.get("rim") or bsdf(M["Rim1"])

    def paint(v, f, flake=0.12):
        setp(pb, color=(v, v, v), **f)
        car["flake"].inputs["Strength"].default_value = flake

    for o in car["roof"]:
        for s in o.material_slots:
            s.material = car["paint"]
    put["leather"](0)
    put["trim"](0)
    put["caliper"](0)
    if real:
        setp(rim, **FIN["silver"])
    paint(0, SOL, 0)
    meta = {"layers": {}}
    L = {}
    m = None
    if not inside:
        m = masks(car)

    def go(name, rect=None, full=None):
        border(rect)
        a = render(S + f"tmpr-{os.getpid()}")
        L[name] = (a, rect)
        q = 88 if rect is None else 86
        enc(a, ev).save(d + name + ".webp", quality=q, method=6)
        meta["layers"][name] = list(rect) if rect else [0, 0, W, H]
        print(scene, view, name, round(time.time() - t0), flush=True)
        return a

    k = go("base")

    def feather(name):
        # fade the difference to the base image out at the crop edge so no seam can show
        a, r = L[name]
        x0, y0, x1, y1 = r
        b = k[y0:y1, x0:x1]
        h, w = b.shape[:2]
        f = 40

        def ramp(n, lo, hi):
            v = np.ones(n)
            i = np.arange(n)
            if lo > 0:
                v = np.minimum(v, np.clip((i + 0.5) / f, 0, 1))
            if hi:
                v = np.minimum(v, np.clip((n - i - 0.5) / f, 0, 1))
            return v

        w2 = ramp(h, y0, y1 < H)[:, None] * ramp(w, x0, x1 < W)[None]
        w2 = w2 * w2 * (3 - 2 * w2)
        c = b + (a - b) * w2[..., None]
        L[name] = (c, r)
        enc(c, ev).save(d + name + ".webp", quality=86, method=6)

    if not inside:
        x0, y0, x1, y1 = project_box(car)
        p = 56

        def r(v):
            return int(v // 8 * 8)

        cr = (
            r(max(0, x0 - p)),
            r(max(0, y0 - p)),
            min(W, r(x1 + p) + 8),
            H if y1 + p > H - 8 else r(y1 + p) + 4,
        )
        # The denoiser copes well with the smooth paint layers, so they need fewer samples.
        bpy.context.scene.cycles.samples = 12 if real else 18
        paint(P, SOL, 0)
        go("solid", cr)
        feather("solid")
        paint(shiny, MET)
        go("metallic", cr)
        feather("metallic")
        if test:
            c = srgb("#8f0512")
            setp(pb, color=c)
            a = go("direct", cr)
            return L, m, ev
        if not real or car["spec"].get("matte"):
            paint(P, MAT, 0.05)
            go("matte", cr)
            feather("matte")
            paint(0, MAT, 0.05)
            go("mattebase", cr)
            feather("mattebase")
        paint(0, SOL, 0)
        bpy.context.scene.cycles.samples = 10 if real else spp
        rm = bbox(m[..., 1], 6)
        gm = bbox(m[..., 2], 6)
        wm = bbox(m[..., 0], 6)
        if view == "seats":
            wm = gm = None
        if rm:
            choice = car["spec"]["roof_choice"] if real else "carbon"
            for o in car["roof"]:
                for s in o.material_slots:
                    s.material = car["carbon"] if choice == "carbon" else car["white"]
            go(choice, rm)
            for o in car["roof"]:
                for s in o.material_slots:
                    s.material = car["paint"]
        if gm and not real:
            put["leather"](P)
            go("leather", gm)
            put["leather"](0)
        if gm and not (real and car["spec"].get("tint") == DARK):
            tv = tuple(car["tint"].default_value)
            car["tint"].default_value = (0.03, 0.034, 0.036, 1)
            go("privacy", gm)
            car["tint"].default_value = tv
        if wm and real:
            for de in car["wheels"]:
                set_wheel(car, de)
                for f, look in FIN.items():
                    # The base picture already has the car's own wheels in silver.
                    if (de, f) != ("std", "silver"):
                        setp(rim, **look)
                        go(f"{de}-{f}", wm)
                setp(rim, **FIN["silver"])
                if car["calipers"]:
                    put["caliper"](P)
                    go(f"{de}-caliper", wm)
                    put["caliper"](0)
            set_wheel(car, "std")
        elif wm:
            for de in car["wheels"]:
                set_wheel(car, de)
                for f in ("black", "bronze", "silver"):
                    setp(rim, **FIN[f])
                    go(f"{de}-{f}", wm)
                put["caliper"](P)
                go(f"{de}-caliper", wm)
                put["caliper"](0)
            set_wheel(car, next(iter(car["wheels"])))
        Image.fromarray((m * 255 + 0.5).astype(np.uint8)).save(
            d + "mask.webp", lossless=True, method=6
        )
    if real and inside:
        # The bonnet through the windscreen, and bare metal around the doors of the older cars.
        bpy.context.scene.cycles.samples = 12
        paint(P, SOL, 0)
        go("solid")
        paint(0, SOL, 0)
    if view in INSIDE:
        lr = None if inside else (cr if view != "seats" else None)
        put["leather"](grey)
        go("leather", lr)
        put["leather"](0)
        if not real or car["spec"].get("trims"):
            put["trim"](grey)
            go("trim", lr)
            put["trim"](0)
    # small atlas with every layer, for the strip of previews
    names = list(meta["layers"])
    tw, th = 240, 135
    A = Image.new("RGB", (tw, th * (len(names) + 1)))
    base = enc(k, ev)
    for i, n in enumerate(names):
        a, rc = L[n]
        im = base.copy()
        im.paste(enc(a, ev), (rc[0], rc[1]) if rc else (0, 0))
        A.paste(im.resize((tw, th), Image.LANCZOS), (0, i * th))
    if m is not None:
        A.paste(
            Image.fromarray((m * 255 + 0.5).astype(np.uint8)).resize((tw, th), Image.LANCZOS),
            (0, len(names) * th),
        )
    A.save(d + "thumb.webp", quality=84, method=6)
    greys = {"metallic": shiny, "leather": grey, "trim": grey}
    greys = {n: v for n, v in greys.items() if n in L and v != P}
    if greys:
        meta["grey"] = greys
    json.dump(meta, open(d + "meta.json", "w"))
    print("DONE", scene, view, round(time.time() - t0), flush=True)


def wheel_job(scene, view, car_id):
    """Adds the other wheel shapes to a view of a real car that has been rendered before."""
    t0 = time.time()
    key = f"cars/{car_id}/{scene}/{view}"
    d = OUT + key + "/"
    done = APP / "public" / "renders" / key
    manifest = json.loads((APP / "src/lib/configurator/renders.json").read_text())
    meta = json.loads(Path(d + "meta.json").read_text()) if os.path.exists(d + "meta.json") else None
    meta = meta or manifest[key]
    rect = meta["layers"].get("std-black")
    os.makedirs(d, exist_ok=True)
    car = build(scene, view, car_id)
    # The first masks of these cars missed part of the wheels, so their own wheels are drawn again.
    again = "rim" in car["spec"]
    if not rect and not again:
        return
    designs = [w for w in car["wheels"] if w != "std"]
    layers = [f"{w}-{f}" for w in designs for f in ("silver", "black", "bronze", "caliper")]
    if all(n in meta["layers"] for n in layers if car["calipers"] or "caliper" not in n):
        return
    setup(W, H, 10, 0.1)
    put = handles(car)
    for part in ("leather", "trim", "caliper"):
        put[part](0)
    setp(bsdf(car["paint"]), color=(0, 0, 0), spec=0, metal=0, rough=0.45, coat=1, coatr=0.02)
    car["flake"].inputs["Strength"].default_value = 0
    ev = EXPOSURE[scene]
    base = Image.open(done / "base.webp").convert("RGB")
    tw, th = 240, 135
    old = Image.open(done / "thumb.webp").convert("RGB")
    names = list(meta["layers"])
    small = {n: old.crop((0, i * th, tw, (i + 1) * th)) for i, n in enumerate([*names, "mask"])}
    mask = small.pop("mask")
    if again:
        m = masks(car)
        rect = bbox(m[..., 0], 6)
        if not rect:
            return
        whole = Image.fromarray((m * 255 + 0.5).astype(np.uint8))
        whole.save(d + "mask.webp", lossless=True, method=6)
        mask = whole.resize((tw, th), Image.LANCZOS)

    border(rect)

    def go(name):
        image = enc(render(S + f"tmpw-{car_id}-{scene}-{view}"), ev)
        image.save(d + name + ".webp", quality=84, method=6)
        meta["layers"][name] = list(rect)
        whole = base.copy()
        whole.paste(image, (rect[0], rect[1]))
        small[name] = whole.resize((tw, th), Image.LANCZOS)

    for w in ["std", *designs] if again else designs:
        set_wheel(car, w)
        for f, look in FIN.items():
            if (w, f) == ("std", "silver"):
                continue
            setp(car["rim"], **look)
            go(f"{w}-{f}")
        if car["calipers"]:
            setp(car["rim"], **FIN["silver"])
            put["caliper"](P)
            go(f"{w}-caliper")
            put["caliper"](0)
    rows = [small[n] for n in meta["layers"]] + [mask]
    atlas = Image.new("RGB", (tw, th * len(rows)))
    for i, row in enumerate(rows):
        atlas.paste(row, (0, i * th))
    atlas.save(d + "thumb.webp", quality=90, method=6)
    json.dump(meta, open(d + "meta.json", "w"))
    print("DONE wheels", car_id, scene, view, round(time.time() - t0), flush=True)


if __name__ == "__main__":
    # scene:view for the PW One, scene:view:car for the others
    # wheels:scene:view:car adds the other wheel shapes to a finished view
    for j in sys.argv[1:]:
        if j.startswith("wheels:"):
            wheel_job(*j.split(":")[1:])
        else:
            job(*j.split(":"))
