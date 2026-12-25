"""Writes a real car as a plain glTF file for the live 3D view. slim.mjs then makes it small.

Materials keep the role names of real.py ("paint", "rim", "leather"), so the app knows which
colours it can change. Textures that hold changeable leather or wood get a second picture:
red marks the leather, blue the wood, green keeps the painted shading.
"""

import io
import json
import struct
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from real import *
from PIL import Image

NAMES = {
    "Paint": "paint",
    "Glass": "glass",
    "Lens": "lens",
    "RedLens": "redlens",
    "Rim": "rim",
    "RimFace": "rimface",
    "Caliper": "caliper",
    "Leather": "leather",
    "Trim": "trim",
    "Carbon": "carbon",
    "Headlight": "lamp",
    "LampGlass": "lampglass",
    "Brakelight": "tail",
}
SIZE = 1024


def picture_of(node_input):
    """The texture behind an input, through any nodes that only adjust it."""
    seen = [link.from_node for link in node_input.links]
    while seen:
        n = seen.pop()
        if n.type == "TEX_IMAGE" and n.image and not n.image.name.endswith(MASKS):
            return n.image
        seen += [link.from_node for i in n.inputs for link in i.links]
    return None


def tiling(m):
    """How often a texture repeats. The web version keeps this in the coordinates."""
    n = [n for n in m.node_tree.nodes if n.type == "MAPPING"]
    return np.array(n[0].inputs["Scale"].default_value[:2]) if n else 1


MASKS = ("-leather", "-trim")


def to_jpeg(rgb, quality=88):
    im = Image.fromarray((np.clip(rgb[::-1], 0, 1) * 255 + 0.5).astype(np.uint8))
    im.thumbnail((SIZE, SIZE), Image.LANCZOS)
    b = io.BytesIO()
    im.save(b, "JPEG", quality=quality)
    return b.getvalue()


def to_srgb(c):
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - 0.055)


class Writer:
    def __init__(self):
        self.bin = bytearray()
        self.j = {
            "asset": {"version": "2.0", "generator": "PrimeWheels scripts/renders/export.py"},
            "scene": 0,
            "scenes": [{"nodes": []}],
            "samplers": [{}],
        }
        for k in "nodes meshes materials accessors bufferViews images textures".split():
            self.j[k] = []

    def add(self, kind, item):
        self.j[kind].append(item)
        return len(self.j[kind]) - 1

    def view(self, data, **extra):
        self.bin += b"\0" * (-len(self.bin) % 4)
        at = len(self.bin)
        self.bin += data
        return self.add("bufferViews", dict(buffer=0, byteOffset=at, byteLength=len(data), **extra))

    def accessor(self, a, kind):
        v = self.view(a.tobytes(), target=34962)
        item = dict(bufferView=v, componentType=5126, count=len(a), type=kind)
        if kind == "VEC3":
            item |= dict(min=a.min(0).tolist(), max=a.max(0).tolist())
        return self.add("accessors", item)

    def texture(self, data):
        v = self.view(data)
        image = self.add("images", dict(bufferView=v, mimeType="image/jpeg"))
        return self.add("textures", dict(sampler=0, source=image))

    def save(self, path):
        self.bin += b"\0" * (-len(self.bin) % 4)
        self.j["buffers"] = [dict(byteLength=len(self.bin))]
        j = json.dumps({k: v for k, v in self.j.items() if v != []}).encode()
        j += b" " * (-len(j) % 4)
        with open(path, "wb") as f:
            f.write(struct.pack("<III", 0x46546C67, 2, 28 + len(j) + len(self.bin)))
            f.write(struct.pack("<II", len(j), 0x4E4F534A) + j)
            f.write(struct.pack("<II", len(self.bin), 0x004E4942) + self.bin)


def material(w, m, screens):
    name = NAMES.get(m.name, m.name.removeprefix("Fixed "))
    b = bsdf(m) if m.name not in ("Glass", "Lens", "RedLens") else None
    pbr = {"metallicFactor": 0, "roughnessFactor": 0.5}
    item = {"name": name, "pbrMetallicRoughness": pbr, "doubleSided": True}
    if not b:
        return w.add("materials", item)
    for key, n in (("metallicFactor", "Metallic"), ("roughnessFactor", "Roughness")):
        if not b.inputs[n].links:
            pbr[key] = round(b.inputs[n].default_value, 3)
        elif key == "metallicFactor":
            pbr[key] = 0
    im = picture_of(b.inputs["Base Color"]) if m.name != "Carbon" else None
    if im:
        pbr["baseColorTexture"] = {"index": w.texture(to_jpeg(to_srgb(pixels(im)[..., :3])))}
        item["name"] = ("screen " if m.name in screens else "picture ") + name
        found = {k: D.images.get(f"{m.name}{k}") for k in MASKS}
        if any(found.values()):
            l, t = (pixels(f) if f else None for f in found.values())
            shape = (l if l is not None else t).shape[:2]
            mask = np.zeros((*shape, 3), np.float32)
            mask[..., 1] = 0.5
            for a, channel in ((l, 0), (t, 2)):
                if a is not None:
                    mask[..., channel] = a[..., 0]
                    mask[..., 1] = np.where(a[..., 0] > 0.3, a[..., 1], mask[..., 1])
            item["occlusionTexture"] = {"index": w.texture(to_jpeg(mask, 92))}
            item["name"] = "dyed " + name
    else:
        pbr["baseColorFactor"] = [round(float(c), 4) for c in b.inputs["Base Color"].default_value]
    return w.add("materials", item)


def corners(o):
    """Triangle corners in world space: position, normal, texture coordinate, material."""
    me = o.data
    me.calc_loop_triangles()
    n = len(me.loop_triangles)
    tri = np.empty(n * 3, np.int64)
    me.loop_triangles.foreach_get("loops", tri)
    mat = np.empty(n, np.int64)
    me.loop_triangles.foreach_get("material_index", mat)
    vert = np.empty(len(me.loops), np.int64)
    me.loops.foreach_get("vertex_index", vert)
    normal = np.empty(len(me.loops) * 3, np.float32)
    me.corner_normals.foreach_get("vector", normal)
    normal = normal.reshape(-1, 3)[tri]
    M = np.array(o.matrix_world)[:3, :3]
    normal = normal @ np.linalg.inv(M)
    normal /= np.maximum(np.linalg.norm(normal, axis=1, keepdims=True), 1e-9)
    uv = np.zeros((len(me.loops), 2), np.float32)
    if me.uv_layers.active:
        flat = np.empty(len(me.loops) * 2, np.float32)
        me.uv_layers.active.data.foreach_get("uv", flat)
        uv = flat.reshape(-1, 2)
    p = world_verts(o)[vert[tri]]
    if np.linalg.det(M) < 0:
        order = np.arange(n * 3).reshape(-1, 3)[:, ::-1].ravel()
        p, normal, tri = p[order], normal[order], tri[order]
    return p, normal, uv[tri], np.repeat(mat, 3)


def door_of(car, o, p):
    """Splits off the front doors: 1 for the left one, 2 for the right one, 0 for the rest."""
    d = car["spec"].get("doors")
    n = len(p) // 3
    if not d:
        return np.zeros(n, int)
    c = p.reshape(-1, 3, 3).mean(1)
    side = np.where(c[:, 0] > 0, 1, 2)
    if re.fullmatch(d["parts"], o.name):
        return side
    return np.zeros(n, int)


def export(car_id, inside=False):
    car = load_real(car_id, 0.0, inside)
    spec = car["spec"]
    w = Writer()
    screens = {n for n, r in car["role"].items() if r == "screen"}
    groups = {}
    own_wheels = set(car["wheels"].pop("std"))
    other_wheels = {o for parts in car["wheels"].values() for o in parts}
    for o in D.objects:
        if o.type != "MESH" or o.name.endswith("-mask") or o in other_wheels:
            continue
        p, n, uv, mat = corners(o)
        door = np.repeat(door_of(car, o, p), 3)
        for i, s in enumerate(o.material_slots):
            for d in (0, 1, 2):
                pick = (np.minimum(mat, len(o.material_slots) - 1) == i) & (door == d)
                if not pick.any() or not s.material:
                    continue
                whole = "roof" if o in car["roof"] else "wheels" if o in own_wheels else "body"
                place = (whole, "doorL", "doorR")[d]
                groups.setdefault((place, s.material.name), []).append(
                    (p[pick], n[pick], uv[pick] * tiling(s.material))
                )
    ids = {}
    nodes = {}
    for (place, name), parts in groups.items():
        if name not in ids:
            ids[name] = material(w, D.materials[name], screens)
        p, n, uv = (np.concatenate(x).astype(np.float32) for x in zip(*parts))
        # Blender is z-up with the nose towards -y. The app is y-up with the nose towards +z.
        turn = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]], np.float32)
        p, n = p @ turn, n @ turn
        hinge = np.zeros(3, np.float32)
        if place.startswith("door"):
            x, y = spec["doors"]["hinge"]
            hinge = np.array([x if place == "doorL" else -x, 0, -y], np.float32)
        prim = dict(
            attributes=dict(POSITION=w.accessor(p - hinge, "VEC3"), NORMAL=w.accessor(n, "VEC3")),
            material=ids[name],
        )
        if "Texture" in json.dumps(w.j["materials"][ids[name]]):
            uv[:, 1] = 1 - uv[:, 1]
            prim["attributes"]["TEXCOORD_0"] = w.accessor(uv, "VEC2")
        mesh = w.add("meshes", dict(name=f"{place} {w.j['materials'][ids[name]]['name']}", primitives=[prim]))
        child = w.add("nodes", dict(name=f"{place} {w.j['materials'][ids[name]]['name']}", mesh=mesh))
        nodes.setdefault(place, (hinge, []))[1].append(child)
        print(place, name, len(p) // 3)
    for place, (hinge, children) in nodes.items():
        w.j["scenes"][0]["nodes"].append(
            w.add("nodes", dict(name=place, children=children, translation=hinge.tolist()))
        )
    # Empty nodes where the app puts its other wheel shapes, sized for this car.
    for side, c, sx, _, (radius, outer) in car["fits"]:
        k = radius / WHEEL_RADIUS
        x = sx * (outer - k * WHEEL_LIP)
        turned = [0, sx * math.sqrt(0.5), 0, math.sqrt(0.5)]
        node = dict(
            name=f"hub {'front' if c[1] < 0 else 'rear'} {side}",
            translation=[float(x), float(c[2]), float(-c[1])],
            rotation=turned,
            scale=[k, k, k],
        )
        w.j["scenes"][0]["nodes"].append(w.add("nodes", node))
    w.save(S + f"{car_id}{'-cabin' if inside else ''}-full.glb")


if __name__ == "__main__":
    # "porsche-911-turbo-s:cabin" writes the file for sitting inside.
    for name in sys.argv[1:]:
        car_id, _, part = name.partition(":")
        export(car_id, part == "cabin")
