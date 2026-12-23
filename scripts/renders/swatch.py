import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from passes import *

N = 256
car = load_car()
M = car["M"]
for o in D.objects:
    if o.type == "MESH":
        o.hide_render = True
n = 220
vs = []
fs = []


def hz(x, y):
    u = (x + y) / 1.414
    v = (x - y) / 1.414
    s = v + 0.10 * u  # a body crease running corner to corner that slowly opens up
    return 0.16 * math.sqrt(s * s + 0.0011) * -1 - 0.10 * s * s + 0.05 * u * u


for j in range(n + 1):
    for i in range(n + 1):
        x = (i / n - 0.5) * 2.4
        y = (j / n - 0.5) * 2.4
        vs.append((x * 0.5, y * 0.5, hz(x, y) * 0.8))
for j in range(n):
    for i in range(n):
        a = j * (n + 1) + i
        fs.append((a, a + 1, a + n + 2, a + n + 1))
o = meshobj("sw", vs, fs, car["paint"])
[setattr(p, "use_smooth", True) for p in o.data.polygons]
uv = o.data.uv_layers.new(name="UVMap")
for l in o.data.loops:
    v = o.data.vertices[l.vertex_index].co
    uv.data[l.index].uv = (v.x * 1.6, v.y * 1.6)
world(S + "spruit_sunrise_1k.hdr", 0, 0)
w = bpy.context.scene.world
bg = [x for x in w.node_tree.nodes if x.type == "BACKGROUND"][0]
for l in list(bg.inputs[0].links):
    w.node_tree.links.remove(l)
bg.inputs[0].default_value = (0.8, 0.84, 0.9, 1)
bg.inputs[1].default_value = 0.28
area((1.6, -1.6, 1.9), (0, 0, 0), (2.6, 0.55), 70)
area((-2.2, 2.0, 2.0), (0, 0, 0), (2.4, 0.8), 26)
area((0, 0, 3), (0, 0, 0), (1, 1), 16)
camera((0, -0.02, 2.6), (0, 0, 0), 110)
setup(N, N, 96, 0.02)
pb = bsdf(car["paint"])
SOL = dict(spec=0, metal=0, rough=0.45, coat=1, coatr=0.2)
MET = dict(spec=0, metal=0.85, rough=0.38, coat=1, coatr=0.2)
MAT = dict(spec=0.5, metal=0.35, rough=0.55, coat=0.15, coatr=0.55)


def paint(v, f, fl=0.12):
    setp(pb, color=(v, v, v), **f)
    car["flake"].inputs["Strength"].default_value = fl


R = {}
paint(0, SOL, 0)
R["base"] = render(S + "sw")
paint(P, SOL, 0)
R["solid"] = render(S + "sw")
paint(P, MET)
R["metallic"] = render(S + "sw")
paint(P, MAT, 0.05)
R["matte"] = render(S + "sw")
paint(0, MAT, 0.05)
R["mattebase"] = render(S + "sw")


def atlas(names, p):
    A = Image.new("RGB", (N, N * len(names)))
    for i, k in enumerate(names):
        A.paste(enc(R[k], 0.2), (0, i * N))
    A.save(p, quality=90, method=6)


os.makedirs(S + "out/swatch", exist_ok=True)
atlas(["base", "solid", "metallic", "matte", "mattebase"], S + "out/swatch/paint.webp")
for f, m in (("leather", "Interior 3 Carmine"), ("trim", "Interior 2")):
    o.data.materials[0] = M[m]
    for l in o.data.loops:
        v = o.data.vertices[l.vertex_index].co
        uv.data[l.index].uv = (
            v.x * (1.3 if f == "leather" else 0.8),
            v.y * (1.3 if f == "leather" else 0.8),
        )
    setp(bsdf(M[m]), color=(0, 0, 0))
    R["base"] = render(S + "sw")
    setp(bsdf(M[m]), color=(P, P, P))
    R[f] = render(S + "sw")
    atlas(["base", f], S + f"out/swatch/{f}.webp")
prev = Image.new("RGB", (N * 6, N))
pa = np.asarray(Image.open(S + "out/swatch/paint.webp").convert("RGB"))
for i, k in enumerate(["base", "solid", "metallic", "matte", "mattebase"]):
    prev.paste(Image.fromarray(pa[i * N : (i + 1) * N]), (i * N, 0))
prev.paste(Image.open(S + "out/swatch/leather.webp").crop((0, N, N, 2 * N)), (5 * N, 0))
prev.save(S + "swp.png")
print("OK")
