import bpy, json, math, numpy as np
from mathutils import Matrix, Vector
from pathlib import Path

# Source files go in here and renders come out of here. See README.md.
WORK = Path(__file__).parent / "work"
S = str(WORK) + "/"
TEXTURES = str(Path(__file__).parent / "textures") + "/"
D = bpy.data


def srgb(h):
    h = h.lstrip("#")
    c = [int(h[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


def rgba(c):
    return (*c, 1) if len(c) == 3 else c


def newmat(name, **kw):
    m = D.materials.new(name)
    b = m.node_tree.nodes.get("Principled BSDF")
    setp(b, **kw)
    return m


ALIAS = dict(
    color="Base Color",
    metal="Metallic",
    rough="Roughness",
    coat="Coat Weight",
    coatr="Coat Roughness",
    ior="IOR",
    spec="Specular IOR Level",
    emit="Emission Color",
    emits="Emission Strength",
    aniso="Anisotropic",
    sheen="Sheen Weight",
)


def setp(b, **kw):
    for k, v in kw.items():
        i = b.inputs[ALIAS[k]]
        for l in list(i.links):
            b.id_data.links.remove(l)
        i.default_value = rgba(v) if k in ("color", "emit") else v


def bsdf(m):
    return m.node_tree.nodes.get("Principled BSDF")


def geo_objects():
    g = json.load(open(S + "geometry.json"))
    out = {}
    for n, d in g.items():
        p = np.array(d["p"], dtype=np.float32).reshape(-1, 3)
        nrm = np.array(d["n"], dtype=np.float32).reshape(-1, 3)
        idx = np.array(d["i"], dtype=np.int32) if d["i"] else np.arange(len(p), dtype=np.int32)
        me = D.meshes.new(n)
        # three (x,y,z) -> blender (x,-z,y)
        co = np.stack([p[:, 0], -p[:, 2], p[:, 1]], 1)
        nn = np.stack([nrm[:, 0], -nrm[:, 2], nrm[:, 1]], 1)
        me.from_pydata(co.tolist(), [], idx.reshape(-1, 3).tolist())
        if d["uv"]:
            uv = np.array(d["uv"], dtype=np.float32).reshape(-1, 2)
            l = me.uv_layers.new(name="UVMap")
            vi = np.zeros(len(me.loops), dtype=np.int32)
            me.loops.foreach_get("vertex_index", vi)
            q = uv[vi].copy()
            q[:, 1] = 1 - q[:, 1]
            l.data.foreach_set("uv", q.ravel())
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
        me.normals_split_custom_set_from_vertices(nn.tolist())
        out[n] = me
    return out


def nodes(m):
    return m.node_tree.nodes, m.node_tree.links


def load_car(steer=-0.32):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=S + "car.glb")
    M = D.materials
    O = D.objects

    def swapimg(mat, sub, path, non=False):
        for n in M[mat].node_tree.nodes:
            if n.type == "TEX_IMAGE" and n.image and n.image.name.split(".")[0] == sub:
                im = D.images.load(path)
                if non:
                    im.colorspace_settings.name = "Non-Color"
                n.image = im

    swapimg("License", "Image_3", TEXTURES + "plate.png")
    swapimg("Tireside", "Image_10", TEXTURES + "tyre.png")
    swapimg("Tireside", "Image_11", TEXTURES + "tyre-normal.png", True)
    for n in ("Rim1", "Rim2"):
        setp(bsdf(M[n]), emit=(0, 0, 0), emits=0)
    bpy.context.view_layer.update()
    car = {}
    # ---- wheels
    geo = geo_objects()
    col = bpy.context.scene.collection
    car["wheels"] = {"blade": [], "aero": [], "mesh": []}
    car["calipers"] = []
    car["rimparts"] = []
    for name in ("WheelFrontL", "WheelFrontR", "WheelRearL", "WheelRearR"):
        e = O[name]
        side = 1 if name.endswith("L") else -1
        ax = e.matrix_world.to_3x3() @ Vector((1, 0, 0))
        if name.startswith("WheelFront"):
            yaw = math.atan2(ax.y, ax.x)
            if yaw > math.pi / 2:
                yaw -= math.pi
            if yaw < -math.pi / 2:
                yaw += math.pi
            mw = e.matrix_world.copy()
            loc = mw.translation.copy()
            e.matrix_world = (
                Matrix.Translation(loc)
                @ Matrix.Rotation(steer - yaw, 4, "Z")
                @ mw.to_3x3().to_4x4()
            )
            bpy.context.view_layer.update()
        for c in list(e.children):
            if c.name.startswith("Mesh_"):
                D.objects.remove(c)
        rot = Matrix.Rotation(side * math.pi / 2, 4, "Z")

        def add(mesh, mat, key=None):
            o = D.objects.new(name + "_" + mesh, geo[mesh])
            col.objects.link(o)
            if not geo[mesh].materials:
                geo[mesh].materials.append(mat)
            o.parent = e
            o.matrix_local = rot
            if key:
                car["wheels"][key].append(o)
            return o

        add("tyre_side", M["Tireside"])
        add("tyre_tread", M["Tiretread"])
        for d in ("aero", "mesh"):
            add(d + "_face", M["Rim1"], d)
            add(d + "_accent", M["Rim2"], d)
        car["wheels"]["blade"].append(O[name + "Rim"])
        dd = O[name + "BrakeDisc"]
        if (dd.location.x > 0) == (side > 0) and abs(dd.location.x) > 1e-4:
            dd.location.x *= -1
        car["calipers"].append(O[name + "BrakePad"])
        car["rimparts"] += [O[name + "BrakeDisc"], O[name + "BrakePad"]]
        # dummy disc used for the wheel mask
        me = D.meshes.new("mask")
        n = 128
        r = 0.2985
        me.from_pydata(
            [
                (0.098 * side, r * math.cos(2 * math.pi * k / n), r * math.sin(2 * math.pi * k / n))
                for k in range(n)
            ],
            [],
            [list(range(n))],
        )
        o = D.objects.new(name + "_mask", me)
        col.objects.link(o)
        o.parent = e
        o.hide_render = True
        car.setdefault("maskdiscs", []).append(o)
    car["roof"] = [O["BodyRoofPanel"], O["BodyHoodTopgrill"]]
    car["glass"] = [
        o
        for o in D.objects
        if o.type == "MESH"
        and any(s.material and s.material.name == "Glass" for s in o.material_slots)
    ]
    # ---- materials
    P = M["Paint 1 Carmine"]
    car["paint"] = P
    N, L = nodes(P)
    b = bsdf(P)
    nm = [n for n in N if n.type == "NORMAL_MAP"][0]
    nm.inputs["Strength"].default_value = 0.12
    car["flake"] = nm
    # very slight orange peel in the lacquer: reads as sprayed paint instead of CG chrome
    tc = N.new("ShaderNodeTexCoord")
    ns = N.new("ShaderNodeTexNoise")
    ns.inputs["Scale"].default_value = 260
    ns.inputs["Detail"].default_value = 1
    bp = N.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = 0.018
    bp.inputs["Distance"].default_value = 0.002
    L.new(tc.outputs["Object"], ns.inputs["Vector"])
    L.new(ns.outputs[0], bp.inputs["Height"])
    L.new(bp.outputs[0], b.inputs["Coat Normal"])
    setp(b, color=srgb("#8f0512"), spec=0, metal=0.85, rough=0.38, coat=1, coatr=0.02)
    g = M["Paint 2 Carmine"]
    for l in list(bsdf(g).inputs["Normal"].links):
        g.node_tree.links.remove(l)
    setp(bsdf(g), color=(0.0035, 0.0035, 0.004), metal=0, rough=0.3, coat=1, coatr=0.03)
    car["gloss"] = g
    setp(bsdf(M["Rim1"]), color=srgb("#c3c6c9"), metal=0.9, rough=0.25, coat=0.4, coatr=0.08)
    setp(bsdf(M["Rim2"]), color=srgb("#d5d7d9"), metal=1, rough=0.14)
    setp(bsdf(M["Brake"]), color=srgb("#0d0d0e"), metal=0, rough=0.35, coat=1, coatr=0.05)
    setp(bsdf(M["Disc"]), color=(0.55, 0.55, 0.56), metal=1, rough=0.32)
    setp(bsdf(M["Tireside"]), rough=0.62, spec=0.35)
    setp(bsdf(M["Tiretread"]), rough=0.8, color=(0.012, 0.012, 0.012))
    setp(bsdf(M["Interior 3 Carmine"]), color=srgb("#0f0f10"), rough=0.5)
    setp(bsdf(M["Interior 2"]), color=srgb("#0a0a0b"), rough=0.75)
    setp(bsdf(M["Material_2"]), color=(0.006, 0.006, 0.006), rough=0.55)
    # number plate hub uses the plate texture in the source: plain metal instead
    for o in D.objects:
        if o.type == "MESH" and not o.name.startswith("License"):
            for s in o.material_slots:
                if s.material and s.material.name == "License":
                    s.material = M["Rim2"]
    # carbon
    c = newmat("Carbon", color=(0.02, 0.02, 0.02), metal=0.3, rough=0.35, coat=1, coatr=0.03)
    N, L = nodes(c)
    tc = N.new("ShaderNodeTexCoord")
    im = N.new("ShaderNodeTexImage")
    im.image = carbon_img()
    mp = N.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (22, 22, 22)
    L.new(tc.outputs["Object"], mp.inputs[0])
    L.new(mp.outputs[0], im.inputs[0])
    im.projection = "FLAT"
    L.new(im.outputs[0], bsdf(c).inputs["Base Color"])
    car["carbon"] = c
    # glass: thin tinted sheet
    G = M["Glass"]
    N, L = nodes(G)
    out = [n for n in N if n.type == "OUTPUT_MATERIAL"][0]
    tr = N.new("ShaderNodeBsdfTransparent")
    gl = N.new("ShaderNodeBsdfGlossy")
    gl.inputs["Roughness"].default_value = 0
    fr = N.new("ShaderNodeFresnel")
    fr.inputs["IOR"].default_value = 1.62
    mx = N.new("ShaderNodeMixShader")
    tr.inputs[0].default_value = (0.42, 0.50, 0.50, 1)
    ge = N.new("ShaderNodeNewGeometry")
    mi = N.new("ShaderNodeMapRange")
    mi.inputs[3].default_value = 1.62
    mi.inputs[4].default_value = 1 / 1.62
    L.new(ge.outputs["Backfacing"], mi.inputs[0])
    L.new(mi.outputs[0], fr.inputs["IOR"])
    L.new(fr.outputs[0], mx.inputs[0])
    L.new(tr.outputs[0], mx.inputs[1])
    L.new(gl.outputs[0], mx.inputs[2])
    L.new(mx.outputs[0], out.inputs[0])
    car["tint"] = tr.inputs[0]
    car["reflect"] = gl.inputs[0]
    car["M"] = M
    car["O"] = O
    set_wheel(car, "blade")
    return car


def carbon_img():
    n = 8
    s = 512
    c = s // n
    a = np.zeros((s, s, 4), np.float32)
    a[..., 3] = 1
    t = np.linspace(0, 1, c, endpoint=False)
    prof = 1 - np.abs(2 * t - 1)
    for y in range(n):
        for x in range(n):
            w = (x + y) % 4 < 2
            v = (0.012 + 0.055 * prof) if w else (0.004 + 0.014 * prof)
            a[y * c : (y + 1) * c, x * c : (x + 1) * c, :3] = (
                np.tile(v, (c, 1)) if w else np.tile(v[:, None], (1, c))
            )[..., None]
    im = D.images.new("carbon", s, s, float_buffer=True)
    im.colorspace_settings.name = "Non-Color"
    im.pixels.foreach_set(a.ravel())
    im.update()
    return im


def set_wheel(car, d):
    for k, v in car["wheels"].items():
        for o in v:
            o.hide_render = k != d
