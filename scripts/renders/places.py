"""Puts a car in a real place that was photographed all around, and lights it with that photo.

Each place needs two files in work/places: <name>_8k.png, the photo, and <name>.hdr, the same photo
with its full range of light. The photo fills the background and is laid out on the ground, where it
takes the car's shadow. The .hdr file lights the car and shows in the paint.
"""

import functools, hashlib, math, os

from env import *

PLACES = {
    # A bend in the road above Simon's Town in South Africa, on a clear morning.
    "coast": dict(photo="red_hill_curve", at=(3.4, 5.2), turn=145, ev=0.2, show=-0.35, far=14, grain="asphalt", sun=True,
        views={
            "side": dict(at=(4.0, 4.7)),
            "rear": dict(at=(-3.2, 2.3), turn=72),
            "tail": dict(at=(2.6, 4.6), turn=-35),
            "nose": dict(at=(3.0, 5.0), turn=172),
        }),
    # The harbour of Düsseldorf, just after sunset.
    "harbour": dict(photo="neuer_zollhof", at=(-3.0, 0.5), turn=0, ev=0.25, show=-0.3, far=30, white=(0.84, 1, 1.28)),
}
# `sun` says that the live 3D view needs a lamp for the sun (see live.py).
# `grain` is a close-up of the road (<name>.png, 2 m wide) that adds the stones the photo is too
# coarse for. `far` is where the flat ground ends and the scenery begins, `white` is a colour correction,
# and `ev` is the exposure the photo was made for.
# Height of the camera that took the photos.
EYE = 1.65
# The ground with the car's shadow fades into the plain photo between these distances.
FADE = (7.5, 11.0)


def untone(y, ev):
    """The light that `tone` in env.py turns into y."""
    y = np.clip(y, 0, 0.965)
    return (0.42 * y / (1 - y)) ** (1 / 1.3) / 2**ev


@functools.cache
def picture(name):
    from PIL import Image

    Image.MAX_IMAGE_PIXELS = None
    # Kept in 8 bits: as floats this would take gigabytes.
    return np.asarray(Image.open(f"{S}places/{name}_8k.png").convert("RGB"))


def sample(source, d):
    """Colour of the photo in direction d. North is the middle of the photo, east is right of it."""
    name, ev, white = source
    c = picture(name)
    d = d.astype(np.float32)
    h, w = c.shape[:2]
    u = (np.arctan2(d[..., 0], d[..., 1]) / (2 * np.pi) + 0.5) * w - 0.5
    v = (0.5 - np.arcsin(np.clip(d[..., 2], -1, 1)) / np.pi) * h - 0.5
    x0, y0 = np.floor(u).astype(int), np.floor(v).astype(int)
    fx, fy = (u - x0)[..., None].astype(np.float32), (v - y0)[..., None].astype(np.float32)
    y1 = np.clip(y0 + 1, 0, h - 1)
    y0 = np.clip(y0, 0, h - 1)
    p = (c[y0, x0 % w] * (1 - fx) + c[y0, (x0 + 1) % w] * fx) * (1 - fy)
    p = p + (c[y1, x0 % w] * (1 - fx) + c[y1, (x0 + 1) % w] * fx) * fy
    p = p / 255
    p = np.where(p <= 0.04045, p / 12.92, ((p + 0.055) / 1.055) ** 2.4)
    return untone(p, ev) * np.array(white, np.float32)


def unit(v):
    return v / np.linalg.norm(v, axis=-1, keepdims=True)


def image(name, a, alpha=None):
    h, w = a.shape[:2]
    im = D.images.new(name, w, h, float_buffer=True, alpha=alpha is not None)
    im.colorspace_settings.name = "Non-Color"
    out = np.ones((h, w, 4), np.float32)
    out[..., :3] = a
    if alpha is not None:
        out[..., 3] = alpha
    im.pixels.foreach_set(out[::-1].ravel())
    im.pack()
    return im


def grain(name, size):
    """How much lighter or darker each spot of the road is than the road around it."""
    from PIL import Image

    im = Image.open(f"{S}places/{name}.png").resize((size, size), Image.BOX)
    return np.asarray(im, np.float32) / 255 * 2.2


def backdrop(source, at, turn, far, stones, pos, look, lens, size):
    """What a camera standing on the ground of the photo would see behind the car."""
    w, h = size
    k = 3
    x, y = np.meshgrid((np.arange(w * k) + 0.5) / k - w / 2, h / 2 - (np.arange(h * k) + 0.5) / k)
    R = np.array(Matrix.Rotation(math.radians(turn), 3, "Z"))
    pos = R @ np.array(pos, float) + (*at, 0)
    fwd = unit(R @ np.array(look, float) + (*at, 0) - pos)
    right = unit(np.cross(fwd, (0, 0, 1)))
    up = np.cross(right, fwd)
    d = unit(fwd * lens / 36 * w + x[..., None] * right + y[..., None] * up)
    ground = np.where(d[..., 2] < -1e-6, -pos[2] / np.minimum(d[..., 2], -1e-6), 1e9)
    b = (d * pos).sum(-1)
    dome = -b + np.sqrt(b * b - pos @ pos + far * far)
    p = pos + d * np.minimum(ground, dome)[..., None] - (0, 0, EYE)
    a = sample(source, unit(p)).astype(np.float32)
    if stones:
        g = grain(stones, 400)
        i, j = (np.floor(p[..., n] * 200).astype(int) % 400 for n in (0, 1))
        a *= np.where(ground < dome, g[j, i], 1)[..., None]
    return a.reshape(h, k, w, k, 3).mean((1, 3))


def kept(make, *args):
    """Keeps results on disk, because all cars use the same places."""
    key = hashlib.sha1(repr((make.__name__, args[1:], args[0])).encode()).hexdigest()[:16]
    path = Path(S) / "places" / "cache" / f"{key}.npy"
    if not path.exists():
        path.parent.mkdir(exist_ok=True)
        part = path.with_suffix(f".{os.getpid()}.npy")
        np.save(part, make(*args).astype(np.float16))
        part.rename(path)
    return np.load(path).astype(np.float32)


def ground(source, at, turn, n, r):
    """The ground around the car, seen from above."""
    x, y = np.meshgrid(np.linspace(-r, r, n), np.linspace(r, -r, n))
    R = np.array(Matrix.Rotation(math.radians(turn), 3, "Z"))
    p = np.stack([x, y, np.zeros_like(x)], -1) @ R.T + (at[0], at[1], -EYE)
    return sample(source, unit(p))


def match(source, lit):
    """How much brighter the photo is than the measured light."""
    h, w = lit.shape[:2]
    e = (0.5 - (np.arange(h) + 0.5) / h) * np.pi
    az = ((np.arange(w) + 0.5) / w - 0.5) * 2 * np.pi
    ee, aa = np.meshgrid(e, az, indexing="ij")
    d = np.stack([np.sin(aa) * np.cos(ee), np.cos(aa) * np.cos(ee), np.sin(ee)], -1)
    seen = sample(source, d)
    ok = (ee < -0.15) & (ee > -1.2) & (seen.max(-1) < 1.2)
    return np.array([np.median(seen[ok].sum(-1) / np.maximum(lit[ok].sum(-1), 1e-6))])


def place(scene, view, v, size):
    spec = {**PLACES[scene], **PLACES[scene].get("views", {}).get(view, {})}
    at, turn = spec["at"], spec["turn"]
    white = spec.get("white", (1, 1, 1))
    source = (spec["photo"], spec["ev"], white)

    # ---- the light
    hdr = D.images.load(f"{S}places/{spec['photo']}.hdr")
    w, h = hdr.size
    a = np.empty(w * h * 4, np.float32)
    hdr.pixels.foreach_get(a)
    a = a.reshape(h, w, 4)[::-1, :, :3] * np.array(white, np.float32)
    e = (0.5 - (np.arange(h) + 0.5) / h) * np.pi
    # One gain makes the measured light as bright as the photo.
    gain = float(kept(match, source, a[::8, ::8].copy())[0]) * spec.get("gain", 1)
    up = e > 0
    solid = (np.pi / h) * (2 * np.pi / w) * np.cos(e[up]) * np.sin(e[up])
    light = (a[up] * solid[:, None, None]).sum((0, 1)) * gain
    print(scene, view, "gain", round(gain, 3), "light on the ground", light.round(2), flush=True)

    # ---- the ground, as bright as in the photo wherever the car takes no light away
    n, r = 2560, FADE[1]
    colour = kept(ground, source, at, turn, n, r) * np.pi / light
    x, y = np.meshgrid(np.linspace(-r, r, n), np.linspace(r, -r, n))
    dist = np.hypot(x, y)
    fade = np.clip((r - 0.05 - dist) / (FADE[1] - FADE[0]), 0, 1)
    fade = fade * fade * (3 - 2 * fade)
    tex = image("ground", np.clip(colour, 0, 0.98), fade)
    m = D.materials.new("ground")
    N, L = nodes(m)
    out = [q for q in N if q.type == "OUTPUT_MATERIAL"][0]
    t = N.new("ShaderNodeTexImage")
    t.image = tex
    t.extension = "EXTEND"
    diffuse = N.new("ShaderNodeBsdfDiffuse")
    clear = N.new("ShaderNodeBsdfTransparent")
    mix = N.new("ShaderNodeMixShader")
    L.new(t.outputs[0], diffuse.inputs[0])
    if spec.get("grain"):
        g = N.new("ShaderNodeTexImage")
        g.image = image("grain", np.repeat(grain(spec["grain"], 1024)[..., None], 3, -1))
        where = N.new("ShaderNodeTexCoord")
        place_in_photo = N.new("ShaderNodeMapping")
        place_in_photo.inputs["Location"].default_value = (at[0] / 2, at[1] / 2, 0)
        place_in_photo.inputs["Rotation"].default_value = (0, 0, math.radians(turn))
        place_in_photo.inputs["Scale"].default_value = (0.5, 0.5, 1)
        times = N.new("ShaderNodeVectorMath")
        times.operation = "MULTIPLY"
        L.new(where.outputs["Object"], place_in_photo.inputs[0])
        L.new(place_in_photo.outputs[0], g.inputs[0])
        L.new(t.outputs[0], times.inputs[0])
        L.new(g.outputs[0], times.inputs[1])
        L.new(times.outputs[0], diffuse.inputs[0])
    L.new(t.outputs[1], mix.inputs[0])
    L.new(clear.outputs[0], mix.inputs[1])
    L.new(diffuse.outputs[0], mix.inputs[2])
    L.new(mix.outputs[0], out.inputs[0])
    o = meshobj("ground", [(-r, -r, 0), (r, -r, 0), (r, r, 0), (-r, r, 0)], [(0, 1, 2, 3)], m)
    uv = o.data.uv_layers.new(name="uv")
    for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))):
        uv.data[i].uv = c

    # ---- the world: the camera sees the photo, everything else sees the light
    world = D.worlds.new("place")
    bpy.context.scene.world = world
    N, L = world.node_tree.nodes, world.node_tree.links
    bg = [q for q in N if q.type == "BACKGROUND"][0]
    tc = N.new("ShaderNodeTexCoord")
    mp = N.new("ShaderNodeMapping")
    # Blender has the middle of the picture at +x.
    mp.inputs["Rotation"].default_value = (0, 0, math.radians(turn - 90))
    en = N.new("ShaderNodeTexEnvironment")
    en.image = hdr
    L.new(tc.outputs["Generated"], mp.inputs[0])
    L.new(mp.outputs[0], en.inputs[0])
    up = N.new("ShaderNodeVectorMath")
    up.operation = "MULTIPLY"
    up.inputs[1].default_value = tuple(gain * c for c in white)
    L.new(en.outputs[0], up.inputs[0])
    pl = N.new("ShaderNodeTexImage")
    pl.image = image("backdrop", kept(backdrop, source, at, turn, spec["far"], spec.get("grain"), v["pos"], v["look"], v["lens"], size))
    pl.extension = "EXTEND"
    L.new(tc.outputs["Window"], pl.inputs[0])
    lp = N.new("ShaderNodeLightPath")
    mx = N.new("ShaderNodeMix")
    mx.data_type = "RGBA"
    L.new(lp.outputs["Is Camera Ray"], mx.inputs[0])
    L.new(up.outputs[0], mx.inputs[6])
    L.new(pl.outputs[0], mx.inputs[7])
    L.new(mx.outputs[2], bg.inputs[0])
    bg.inputs[1].default_value = 1
    world.cycles.sampling_method = "MANUAL"
    world.cycles.sample_map_resolution = 2048
