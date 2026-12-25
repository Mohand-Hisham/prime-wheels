"""Loads the real cars. Gives passes.py the same handles as car.py does for the PW One."""

import os
import re
import tempfile

from car import *
from screens import ROUND, screen

import bmesh  # only exists once car.py has loaded bpy

# Lights, mirrors and trim that look the same on every car.
FIXED = {
    "gloss": dict(color=(0.004, 0.004, 0.0045), metal=0, rough=0.06, coat=1, coatr=0.03),
    "plastic": dict(color=(0.014, 0.014, 0.0145), metal=0, rough=0.55, spec=0.4),
    "rubber": dict(color=(0.008, 0.008, 0.008), metal=0, rough=0.7, spec=0.3),
    "tyre": dict(color=(0.014, 0.014, 0.014), metal=0, rough=0.72, spec=0.35),
    "void": dict(color=(0.002, 0.002, 0.002), metal=0, rough=0.9, spec=0.1),
    "chrome": dict(color=(0.78, 0.79, 0.8), metal=1, rough=0.07),
    "satin": dict(color=(0.42, 0.43, 0.44), metal=1, rough=0.3),
    "darkmetal": dict(color=(0.07, 0.07, 0.075), metal=0.9, rough=0.42),
    "disc": dict(color=(0.5, 0.5, 0.51), metal=1, rough=0.33),
    "white": dict(color=(0.75, 0.75, 0.75), metal=0, rough=0.4),
    "carpet": dict(color=(0.012, 0.012, 0.013), metal=0, rough=0.95, spec=0.1),
    "lining": dict(color=(0.03, 0.03, 0.031), metal=0, rough=0.85, spec=0.2),
    "soft": dict(color=(0.013, 0.013, 0.0135), metal=0, rough=0.62, spec=0.35),
    "orange": dict(color=(0.5, 0.09, 0.004), metal=0, rough=0.15, coat=1, coatr=0.02),
    "red": dict(color=(0.32, 0.004, 0.006), metal=0, rough=0.12, coat=1, coatr=0.02),
}


def edge(v, lo, hi):
    return np.clip((v - lo) / (hi - lo), 0, 1)


def everything(rgb):
    return np.ones(rgb.shape[:2])


def whole(rgb):
    """Everything, without the shading, for textures that are black in places."""
    return np.ones(rgb.shape[:2])


def bright(rgb):
    return edge(rgb.max(-1), 0.03, 0.08)


def warm(rgb):
    return rgb[..., 0] / np.maximum(rgb[..., 2], 1e-4)


def wood(rgb):
    v = rgb.max(-1)
    return edge(warm(rgb), 1.5, 1.8) * edge(v, 0.006, 0.012) * (1 - edge(v, 0.2, 0.24))


def cabin_views(side=1, eye=1.1, x=0.36, back=0.2, **change):
    """Driver's seat, the whole dashboard, and the seats seen from the dashboard."""
    views = {
        "driver": dict(pos=(side * x, back, eye), look=(side * (x - 0.12), -1.0, eye - 0.32), lens=17),
        "cabin": dict(pos=(0, back + 0.42, eye + 0.03), look=(0, -1.0, eye - 0.38), lens=19),
        "seats": dict(pos=(-side * 0.1, -0.62, eye), look=(side * 0.08, 1.0, eye - 0.44), lens=17),
    }
    return {k: {**v, **change.get(k, {})} for k, v in views.items()}


DARK = (0.05, 0.058, 0.06)


def drop_mirrored_normals():
    """The mirrored parts of this file store normals that point the wrong way, which turned the right headlight black."""
    for o in D.objects:
        if o.type == "MESH" and o.matrix_world.determinant() < 0:
            stored = o.data.attributes.get("custom_normal")
            if stored:
                o.data.attributes.remove(stored)
            o.data.set_sharp_from_angle(angle=math.radians(40))


TURBO = dict(
    file="turbos.glb",
    prepare=drop_mirrored_normals,
    turn=0,
    wheels=("five", "mesh"),
    brake_discs=True,
    length=4.535,
    interior=False,
    tint=DARK,
    roles={
        "Material.024": "paint",
        "Material.025": "rim",
        "Material.035|Material.034": "darkmetal",
        "Material.031": "satin",
        "Material.032": "gloss",
        "Material.036": "tyre",
        "Material.030": "caliper",
        "Material.009|Material.006|Material.018": "plastic",
        "Material.027|Material.016|Material.021|Material.002|Material.001|Material.029|Material.008": "gloss",
        "Material.028": "gloss",
        "Material.026": "glass",
        "Material.019|Material.022": "lens",
        "Material.011": "redlens",
        "Material.015|Material.003|Material.012|Material.038|Material.010|Material.020": "chrome",
        "Material.014|Material.023": "satin",
        "Material.017|Material.005": "lamp",
        "material_0": "white",
        "Material": "tail",
        "Material.013": "lens",
        "Material.007": "red",
        "Material.004": "void",
    },
    keep=".*",
)

GT4 = dict(
    file="cay_zh.glb",
    turn=180,
    wheels=("five", "mesh"),
    length=4.456,
    interior=False,
    tint=DARK,
    roles={
        "Material.002": "paint",
        "Material.005": "rim",
        "Material.016": "tyre",
        "Material.018": "caliper",
        "Material.003": "disc",
        "Material.006|Material.010|Material.015": "gloss",
        "Material.014|Material": "plastic",
        "Material.004": "glass",
        "Frontlights|Material.008": "lens",
        "Material.001|Material.019": "satin",
        "Material.007|Material.013": "lamp",
        "Material.011": "tail",
        "Material.020": "red",
        "Mirror": "chrome",
    },
    keep=".*",
)


def in_world(o):
    """Puts an object's points where they are, so parts can be moved without their parents."""
    M = o.matrix_world.copy()
    o.data = o.data.copy()
    o.data.transform(M)
    if M.determinant() < 0:
        o.data.flip_normals()
    o.parent = None
    o.matrix_world = Matrix()


def tyres_of(pattern):
    """Middle, half width and radius of every tyre: {(right, rear): (centre, half width, radius)}."""
    v = np.concatenate([world_verts(o) for o in D.objects if o.type == "MESH" and re.fullmatch(pattern, o.name)])
    mid = (v.min(0) + v.max(0)) / 2
    out = {}
    for x in (False, True):
        for y in (False, True):
            w = v[((v[:, 0] > mid[0]) == x) & ((v[:, 1] > mid[1]) == y)]
            c = (w.min(0) + w.max(0)) / 2
            out[x, y] = (c, float(np.ptp(w[:, 0]) / 2), float(np.ptp(w[:, 2]) / 2), w)
    return out


def separate(o, faces, name):
    """Moves some faces of an object into an object of their own."""
    part = o.copy()
    part.data = o.data.copy()
    part.name = name
    bpy.context.scene.collection.objects.link(part)
    for ob, gone in ((part, ~faces), (o, faces)):
        bm = bmesh.new()
        bm.from_mesh(ob.data)
        bm.faces.ensure_lookup_table()
        bmesh.ops.delete(bm, geom=[bm.faces[i] for i in np.flatnonzero(gone)], context="FACES")
        bm.to_mesh(ob.data)
        bm.free()
    return part


def loose_pieces(o):
    """Numbers the faces of an object by the piece they belong to, and gives every piece's box."""
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bm.transform(o.matrix_world)
    bm.faces.ensure_lookup_table()
    # The same corner is often in the file once per face, so corners are matched by place.
    at = {}
    parent = list(range(len(bm.faces)))

    def root(i):
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i

    size = max(o.dimensions) * 1e-6
    for f in bm.faces:
        for v in f.verts:
            key = tuple(round(c / size) for c in v.co)
            parent[root(f.index)] = root(at.setdefault(key, f.index))
    piece = np.array([root(i) for i in range(len(bm.faces))])
    boxes = {}
    for f in bm.faces:
        lo, hi = boxes.setdefault(piece[f.index], (np.full(3, np.inf), np.full(3, -np.inf)))
        for v in f.verts:
            np.minimum(lo, v.co, out=lo)
            np.maximum(hi, v.co, out=hi)
    bm.free()
    return piece, boxes


def middles(o):
    return np.array([(o.matrix_world @ f.center)[:] for f in o.data.polygons], np.float32)


def free_wheels(tyres, parts):
    """Some files draw bits of the wheels as part of the body. Gives every wheel its own bits."""
    wheels = tyres_of(tyres)
    for o in [o for o in D.objects if o.type == "MESH" and re.fullmatch(parts, o.name)]:
        for i, (c, half, radius, _) in enumerate(wheels.values()):
            m = middles(o)
            if not len(m):
                break
            near = (np.abs(m[:, 0] - c[0]) < half * 1.05) & (
                np.hypot(m[:, 1] - c[1], m[:, 2] - c[2]) < radius * 0.97
            )
            if near.any():
                separate(o, near, f"wheelbit {i} {o.name}")
    bpy.context.view_layer.update()


def straighten(tyres, parts):
    """Turns front wheels that were saved mid-corner back to straight ahead."""
    wheels = tyres_of(tyres)
    for o in [o for o in D.objects if o.type == "MESH" and re.fullmatch(parts, o.name)]:
        in_world(o)
        for (_, rear), (c, _, _, w) in wheels.items():
            if rear:
                continue
            flat = (w - w.mean(0))[:, :2]
            axle = np.linalg.eigh(flat.T @ flat)[1][:, 0]
            angle = math.atan2(axle[1], axle[0])
            angle = (angle + math.pi / 2) % math.pi - math.pi / 2
            v = np.empty(len(o.data.vertices) * 3, np.float32)
            o.data.vertices.foreach_get("co", v)
            v = v.reshape(-1, 3)
            mine = (v[:, 0] > 0) == (c[0] > 0)
            mine &= np.abs(v[:, 1] - c[1]) < np.ptp(w[:, 1])
            t = math.cos(-angle), math.sin(-angle)
            d = v[mine] - c
            v[mine, 0] = c[0] + d[:, 0] * t[0] - d[:, 1] * t[1]
            v[mine, 1] = c[1] + d[:, 0] * t[1] + d[:, 1] * t[0]
            o.data.vertices.foreach_set("co", v.ravel())
        o.data.update()
    bpy.context.view_layer.update()


def mend_normals():
    """Surfaces whose stored normals point into the car come out black. They get new ones."""
    for o in D.objects:
        if o.type != "MESH" or not o.data.polygons:
            continue
        me = o.data
        n = len(me.loops)
        corner = np.empty(n * 3, np.float32)
        me.corner_normals.foreach_get("vector", corner)
        flat = np.empty(len(me.polygons) * 3, np.float32)
        me.polygon_normals.foreach_get("vector", flat)
        first = np.empty(len(me.polygons), np.int64)
        me.polygons.foreach_get("loop_start", first)
        against = (corner.reshape(-1, 3)[first] * flat.reshape(-1, 3)).sum(1) < 0
        if against.mean() < 0.02 and o.matrix_world.determinant() > 0:
            continue
        bm = bmesh.new()
        bm.from_mesh(me)
        size = max(o.dimensions) / max(o.matrix_world.to_scale())
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=size * 1e-6)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(me)
        bm.free()
        stored = me.attributes.get("custom_normal")
        if stored:
            me.attributes.remove(stored)
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
        me.set_sharp_from_angle(angle=math.radians(35))


CARRERA = dict(
    file="c4s991.glb",
    prepare=lambda: straighten(r"Cylinder\.00[01]_2", r"Cylinder\.001_\d"),
    turn=0,
    wheels=("five", "mesh"),
    brake_discs=True,
    length=4.491,
    interior=False,
    tint=DARK,
    # A clear shell over the paint, which our paint brings itself, a shadow and the number plates.
    drop=r"boot\.011_0.*|Plane_0|Plane\.00[56]_0",
    one_piece_wheels=r"Cylinder\.00[01]_\d",
    roles={
        "paint": "paint",
        "window": "glass",
        "plastic": "plastic",
        "silver": "chrome",
        "rubber": "tyre",
        "Material.001": "caliper",
        "full_black": "void",
        "lights|glass": "lens",
    },
    objects={r"Cylinder\.00[01]_0.*": "rim", r"Cylinder\.00[01]_1.*": "darkmetal"},
    keep="tex_shiny|logo|license|Material|coat",
)

TURBO930 = dict(
    file="t930.glb",
    prepare=lambda: straighten(r"Object_(9|12|89|118)", r"Object_(11|12|88|89|120)"),
    turn=0,
    wheels=("eight", "mesh"),
    brake_discs=True,
    length=4.291,
    interior=False,
    tint=DARK,
    drop="Object_(32|140|122|4|5|6|78|79|80)",
    roles={
        "paint": "paint",
        "glass": "glass",
        "930_tire": "tyre",
        "930_rim": "rim",
        "black": "void",
        "930_lights_refraction": "lens",
    },
    objects={"Object_130": "lens", "Object_51": "chrome"},
    keep=".*",
)

def ready_gt3rs():
    free_wheels(r"Material2\.00[3-6]", "Material2")
    D.materials.new("seat centre").use_fake_user = True


def seat_centres_gt3rs():
    """The middle of each seat is saved with the body paint. It is fabric, so it gets its own colour."""
    o = D.objects["Material2"]
    piece, boxes = loose_pieces(o)
    seats = [i for i, (a, b) in boxes.items() if (np.abs((a + b) / 2)[0] > 0.2) and a[1] > -0.4 and b[1] < 0.6]
    seats = [i for i in seats if (piece == i).sum() > 400 and boxes[i][1][2] < 0.8]
    print("seat centres:", len(seats))
    part = separate(o, np.isin(piece, seats), "seat centres")
    for s in part.material_slots:
        s.material = D.materials["seat centre"]


GT3RS = dict(
    file="gt3rs.glb",
    prepare=ready_gt3rs,
    placed=seat_centres_gt3rs,
    turn=0,
    wheels=("five", "mesh"),
    length=4.557,
    trims=True,
    trim=dict(metal=0, rough=0.7),
    ceiling=1.2,
    # Low enough to leave out the rear-view mirror, which has no glass in this file.
    inside=cabin_views(
        eye=1.05,
        back=0.1,
        driver=dict(look=(0.24, -1.0, 0.6)),
        seats=dict(pos=(-0.08, -0.46, 1.0), look=(0.06, 1.0, 0.42)),
    ),
    # Every painted panel is in the file twice, once in grey. The rest are drawing lines.
    displays=[
        ("tachometer rs", (0.34, -0.493, 0.808), 0.108, 0.108, (0, 0.95, 0.3)),
        ("speedometer round", (0.43, -0.489, 0.79), 0.086, 0.086, (0, 0.95, 0.3)),
        ("trip round", (0.25, -0.488, 0.788), 0.086, 0.086, (0, 0.95, 0.3)),
        ("clock", (0.005, -0.642, 0.866), 0.05, 0.05, (0, 0.93, 0.36)),
        ("centre tall", (-0.012, -0.405, 0.708), 0.15, 0.112, (0, 0.95, 0.31)),
    ],
    drop=r"Material2\.0(09|10|11|16|17|18|19|20)|Material3\.0(05|06|20|22|23)|Material4.*",
    one_piece_wheels=r"Material2\.00[1-8]|Material2\.012|Material3\.00[47]",
    roles={
        "auto_15": "paint",
        "seat centre": "leather",
        "auto_2": "carbon",
        "auto_12": "soft",
        "auto_3|auto_11": "plastic",
        "auto_9": "lining",
        "auto_13": "trim",
        "auto_1": "void",
        "auto_14": "glass",
        "auto_21": "lens",
        "auto_22": "redlens",
        "auto_17": "satin",
        "Translucent_Glass_Gray_2": "chrome",
        "material_8": "lamp",
        "material_30": "tyre",
        "Color_M07|material_5": "rim",
        "Color_003|Matte_Black1": "satin",
        "material_4": "darkmetal",
        "Calipers1": "caliper",
        "Brake_Discs1": "disc",
    },
    objects={"wheelbit.*": "rim"},
    keep=".*",
)

def glaze_taycan():
    """The windscreen, glass roof and rear window are saved as painted panels. Takes them out."""
    mend_normals()
    body = D.objects["Object_16"]
    panes = {
        "pane": [((-810, -1230, 860), (810, -290, 1310)), ((-560, 1200, 1030), (560, 1880, 1270))],
        "roof glass": [((-610, -390, 1200), (610, 1225, 1400))],
        "pillar": [((620, 150, 930), (815, 390, 1290)), ((-815, 150, 930), (-620, 390, 1290))]
        + [((640, 1000, 990), (730, 1320, 1195)), ((-730, 1000, 990), (-640, 1320, 1195))]
        + [((620, -780, 910), (820, 1320, 1295)), ((-820, -780, 910), (-620, 1320, 1295))],
    }
    for name, places in panes.items():
        for lo, hi in places:
            piece, boxes = loose_pieces(body)
            inside = [i for i, (a, b) in boxes.items() if (a >= lo).all() and (b <= hi).all()]
            chosen = np.isin(piece, inside)
            if chosen.any():
                separate(body, chosen, f"{name} {lo[1]} {lo[0]}")


TAYCAN = dict(
    file="taycan.glb",
    prepare=glaze_taycan,
    turn=0,
    wheels=("five", "mesh"),
    brake_discs=True,
    length=4.963,
    displays=[
        ("cluster", (0.366, -0.571, 0.935), 0.3, 0.085, (0.0, 0.97, 0.26)),
        ("centre", (-0.02, -0.535, 0.865), 0.232, 0.088, (0, 0.99, 0.17)),
        ("passenger", (-0.33, -0.532, 0.862), 0.25, 0.088, (0, 0.99, 0.17)),
        ("climate", (0.0, -0.356, 0.711), 0.165, 0.162, (0, 0.58, 0.81)),
        ("clock", (-0.002, -0.745, 0.999), 0.056, 0.056, (0, 0.95, 0.32)),
    ],
    ceiling=1.24,
    inside=cabin_views(eye=1.08),
    one_piece_wheels=r"Object_(47|48|49|55|56|57)",
    roles={
        "wire_027177027|wire_135110008|wire_061135006|wire_225198087|wire_087225087": "paint",
        "wire_057008136": "rim",
        "WheelTire": "tyre",
        "WheelCaliper": "caliper",
        "WheelPlasticBlackBolt|wire_000000000": "darkmetal",
        "Glass|GlassWinds": "glass",
        "PlasticBlack|IntBurmesterGrid|IntGrid": "plastic",
        "PlasticBlackGlossy|Carbon|BlueGlass|IntButtons|IntButtonsGlossy|intTexDevices|PlasticNumber": "gloss",
        "PlasticGrey": "gloss",
        "Aluminium|IntPorscheText|wire_145028177": "satin",
        "ExtAluminium": "chrome",
        "wire_135059008": "lamp",
        "wire_135006006": "redlens",
        "GlassMatRedLights": "tail",
        "GlassRedLights|PlasticRed": "red",
        "Rubber|IntSeatBelt": "rubber",
        "Black": "void",
        "intLeatherRed|intLeatherLtPerfRed|intLeatherSeatsTurbo|intSeamsRed|wire_088199225": "leather",
        "intLeatherBlack|intLeatherSteeringWheel|wire_008110135|wire_008008136|IntStitches.*": "soft",
        "IntAlcantaraBlack": "lining",
        "IntCarpet": "carpet",
    },
    objects={"pane .*": "glass", "(roof glass|pillar) .*": "gloss"},
)

CAYMAN = dict(
    file="cay987.glb",
    prepare=lambda: free_wheels("Object_51", "Object_57"),
    turn=0,
    wheels=("five", "mesh"),
    length=4.341,
    ceiling=1.2,
    inside=cabin_views(
        eye=1.05, back=0.12, seats=dict(pos=(-0.08, -0.5, 0.95), look=(0.06, 1.0, 0.33))
    ),
    one_piece_wheels=r"Object_(4[4-9]|5[0-6]|58|59|6[0-3])",
    roles={
        "Body": "paint",
        "Jante": "rim",
        "Pneu": "tyre",
        "Frein": "caliper",
        "Disk": "disc",
        "Vitre": "glass",
        "Vitre_noir|Text": "gloss",
        "Phare_vitre|Feux_blanc": "lens",
        "Feux_rouge": "redlens",
        "Feux_chrome|Chrome|Miroir": "chrome",
        "Phare|Metal_alu|Metal": "satin",
        "Clignotant|Phare_orange": "orange",
        "Plastique_orange": "red",
        "Plastique_noir": "plastic",
        "Dessous|Partie_noir": "void",
        "Interieur": "soft",
        "Interieur_sol": "carpet",
        "Siege": "leather",
        "Compteur|Clock": "screen",
    },
    keep="Logo_Porsche",
)

CAYENNE = dict(
    file="cayenne.glb",
    turn=0,
    wheels=("five", "mesh"),
    length=4.939,
    interior=False,
    tint=DARK,
    drop="Object_164",
    one_piece_wheels=r"Object_(7[0-3]|98|99|14[6-9]|15[0-8])",
    roles={
        r".*_Mahogany_Metallic": "paint",
        r".*_Windows": "glass",
        r".*_Tires": "tyre",
        r".*_Rims[12]": "rim",
        r".*_Calipers": "caliper",
        r".*_BrakeRotors1": "darkmetal",
        r".*_BrakeRotors2": "disc",
        r".*_BrakeRotorsScews|.*_HeadLightsBase|.*Logo.*|.*RimsBadges.*": "satin",
        r".*_HeadLightsGlass": "lens",
        r".*_BrakeLightsGlass|.*_Reflectors": "redlens",
        r".*_RedMain1": "red",
        r".*_DRLs": "lamp",
        r".*_(Chrome1|Mirrors|Exhausts|Default_Material)": "chrome",
        r".*_(BlackChrome|BlackBase1)": "gloss",
        r".*_(BlackTrims2|Black1|Grille1|UnderCarrier)": "plastic",
        r".*_Interior": "soft",
        r".*_Defog": "void",
    },
    keep=".*Plate.*",
)

MACAN = dict(
    file="macan.glb",
    turn=0,
    wheels=("five", "mesh"),
    length=4.696,
    interior=False,
    tint=DARK,
    drop="Object_59",
    one_piece_wheels=r"Object_(19|2[0-2]|49|5[0-2])",
    roles={
        r".*_Mamba_Green_Metallic": "paint",
        r".*_Windows": "glass",
        r".*_Tires": "tyre",
        r".*_Rims[12]": "rim",
        r".*_Calipers": "caliper",
        r".*_BrakeRotors1": "darkmetal",
        r".*_BrakeRotors2": "disc",
        r".*_(BrakeRotorsScrews|Icons)": "satin",
        r".*_HeadLightsGlass": "lens",
        r".*_BrakeLightsGlass|.*_Reflectors": "redlens",
        r".*_(RedMain|DarkRed)": "red",
        r".*_170_.*": "tail",
        r".*_DRLs|.*_(069|091|151|187)_1_.*": "lamp",
        r".*_(Chrome|Mirrors|Exhausts)|.*_(069|091|151|187)_0_.*": "chrome",
        r".*_(BlackChrome|WindowsTrims|Black1)": "gloss",
        r".*_(Grille[12]|UnderCarrier)|.*_077_.*": "plastic",
        r".*_Interior": "soft",
    },
    keep=".*Badges.*|.*Plate.*",
)

# What the visible parts of the Panamera are made of. Its file only has a colour per layer, so parts
# are found by the end of their layer's name and their number of faces.
PANAMERA_PARTS = {
    "paint": """087/11408 087/9846 087/1067 087/2486 087/2173 087/1515 087/1809 087/2741 087/1199 087/1882
        087/527 087/368 087/198 087/242 087/204 006/2913 006/4142 006/1925 149/1801 149/2741 149/1805
        149/368 b006/1523 b006/466 b006/854 177/1523 177/466 177/854""",
    "glass": "b006/295 b006/60 b086/484 215/406 215/141 215/47 215/134 a087/141 a087/47",
    "drop": "b006/293 b086/164 215/120 008/305 087/230 087/810",
    "lens": "b006/431",
    "redlens": "b006/982 b006/482",
    "tyre": "006/964",
    "rim": "215/7726 198/2442 215/275 215/30 a087/12",
    "disc": "b086/648 087/48",
    "caliper": "149/4829 149/806 198/4343",
    "chrome": "215/1104 215/1447 215/394 215/355 215/605 215/703 087/45354 149/45330 087/616",
    "satin": "a087/994 b006/208",
    "lamp": "b006/292",
    "gloss": "198/1115 198/1241 198/390 198/290 198/72 b086/243 a087/243 b086/93 a087/93 198/469 198/823 087/45",
    "void": "b086/109 b086/106 b006/1044",
}
# What the parts of the cabin are made of. Only pieces between the bonnet and the rear window count.
PANAMERA_CABIN = {
    "leather": """087/4202 087/3322 149/822 149/1698 087/753 087/836 087/5005 149/1202 087/699 149/581 087/240
        149/28 a087/2193 087/2193 a087/1571 a087/1046 087/1223 087/806 b086/1136""",
    "trim": "087/427 198/909 198/895 198/23",
    "lining": "198/8600 198/1484 198/1483 149/2742 149/2743 b086/197 a087/197 149/621 149/620 b086/700 087/320",
    "carpet": "198/3895 198/3812 008/1464 008/1617",
    "gloss": """b006/757 b006/175 087/1167 b006/112 198/31 087/239 087/37 087/44 087/2104 087/1455 087/772
        087/1062 a087/1074 198/1149 b006/8 006/8""",
    "satin": """087/499 198/285 198/696 198/54 198/124 198/66 198/29 087/152 087/58 215/113 006/140 177/140
        b006/950 087/1392 087/480""",
    "rubber": "198/104 087/180",
    "plastic": "215/1472 198/1782 198/2048 198/1072 149/3241 149/3242",
    "drop": "215/2 215/19",
}
# Blank dials and displays: the piece, and the picture from screens.py that goes on it.
PANAMERA_SCREENS = {"a087/2": "centre", "b006/29": "tachometer", "b006/157 left": "speedometer", "b006/157 right": "trip"}
PANAMERA_LAYERS = {
    "wire_006134006": "b006",
    "wire_134006006": "006",
    "wire_224198087": "087",
    "wire_143224087": "a087",
    "wire_087224198": "198",
    "wire_177028149": "149",
    "wire_028089177": "177",
    "wire_224086086": "b086",
    "wire_134110008": "008",
    "wire_229166215": "215",
}


def show(o, name):
    """Puts one of our drawn displays on a blank panel that faces the driver."""
    v = world_verts(o)
    lo, size = v.min(0), np.ptp(v, axis=0)
    loops = np.empty(len(o.data.loops), np.int64)
    o.data.loops.foreach_get("vertex_index", loops)
    uv = ((v - lo) / size)[loops][:, [0, 2]]
    uv[:, 0] = 1 - uv[:, 0]  # the driver looks towards -y, so +x is on the left
    layer = o.data.uv_layers.active or o.data.uv_layers.new(name="screen")
    layer.data.foreach_set("uv", uv.astype(np.float32).ravel())
    o.data.materials.clear()
    o.data.materials.append(screen_material(name))


def add_displays(spec):
    """Puts our drawn dials and screens in front of the blank ones. Sizes are in metres, on the finished car."""
    for i, (name, middle, across, up, normal) in enumerate(spec.get("displays", [])):
        n = Vector(normal).normalized()
        right = Vector((0, 0, 1)).cross(n).normalized()
        top = n.cross(right)
        c = Vector(middle) + n * 0.0015
        if name in ROUND:
            edge_of = [(math.cos(t * math.pi / 24) / 2, math.sin(t * math.pi / 24) / 2) for t in range(48)]
        else:
            edge_of = [(-0.5, -0.5), (0.5, -0.5), (0.5, 0.5), (-0.5, 0.5)]
        me = D.meshes.new(f"display {i}")
        me.from_pydata([c + right * (x * across) + top * (y * up) for x, y in edge_of], [], [list(range(len(edge_of)))])
        uv = me.uv_layers.new(name="screen")
        uv.data.foreach_set("uv", np.array([(x + 0.5, y + 0.5) for x, y in edge_of], np.float32).ravel())
        o = D.objects.new(f"display {i}", me)
        bpy.context.scene.collection.objects.link(o)
        m = screen_material(name)
        light(m, spec.get("screen", 0.7))
        me.materials.append(m)


def light(m, strength):
    """A display glows with its own picture."""
    b = bsdf(m)
    if not b.inputs["Emission Color"].links and b.inputs["Base Color"].links:
        m.node_tree.links.new(b.inputs["Base Color"].links[0].from_socket, b.inputs["Emission Color"])
    setp(b, rough=0.12, coat=1, coatr=0.02, emits=strength)


def screen_material(name):
    m = newmat(f"screen {name}", color=(0, 0, 0), rough=0.12)
    path = os.path.join(tempfile.gettempdir(), f"screen-{name}-{os.getpid()}.png")
    screen(name).save(path)
    N, L = nodes(m)
    t = N.new("ShaderNodeTexImage")
    t.image = D.images.load(path)
    t.image.pack()
    os.remove(path)
    L.new(t.outputs[0], bsdf(m).inputs["Base Color"])
    return m


def shut_door_992():
    """The driver's door stands open in this file. The other door, mirrored, shows where it belongs."""

    def mesh(name):
        return next(o for o in D.objects if o.type == "MESH" and o.name.startswith(name))

    def at_corners(o):
        loops = np.empty(len(o.data.loops), np.int64)
        o.data.loops.foreach_get("vertex_index", loops)
        return world_verts(o)[loops].reshape(-1, 3, 3).mean(1)

    shut, open_ = (at_corners(mesh(f"leather_door_{i}_leather_int")) for i in (1, 2))
    middle = world_verts(mesh("body_all_body_main"))
    middle = (middle[:, 1].min() + middle[:, 1].max()) / 2
    shut = shut * (1, -1, 1) + (0, 2 * middle, 0)
    a, b = open_ - open_.mean(0), shut - shut.mean(0)
    U, _, V = np.linalg.svd(a.T @ b)
    turn = V.T @ np.diag([1, 1, np.sign(np.linalg.det(V.T @ U.T))]) @ U.T
    print("door fits to", np.linalg.norm(a @ turn.T - b, axis=1).mean().round(4))
    M = Matrix(turn.tolist()).to_4x4()
    M.translation = Vector(shut.mean(0) - turn @ open_.mean(0))
    for o in D.objects:
        if o.type == "MESH" and "door_2" in o.name:
            in_world(o)
            o.matrix_world = M
    bpy.context.view_layer.update()


def black_wheel_992():
    """The steering wheel shares its leather with the seats, but it is always black."""
    for o in [o for o in D.objects if o.type == "MESH" and o.name.startswith("leather_all_leather_")]:
        n = len(o.data.polygons)
        c = np.empty(n * 3, np.float32)
        o.data.polygons.foreach_get("center", c)
        M = np.array(o.matrix_world)
        c = c.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]
        wheel = ((c > (0.13, -0.32, 0.58)) & (c < (0.55, -0.15, 1.05))).all(1)
        if wheel.any():
            part = separate(o, wheel, f"steering {o.name}")
            for s in part.material_slots:
                s.material = D.materials["pl_leather_int"]


# In front of the dashboard and below the mirror.
FROM_THE_DASHBOARD = dict(pos=(-0.08, -0.4, 1.0), look=(0.06, 1.0, 0.44))
CABIN_992 = dict(
    file="cabin992.glb",
    prepare=shut_door_992,
    placed=black_wheel_992,
    displays=[
        ("speedometer", (0.466, -0.448, 0.85), 0.165, 0.112, (-0.32, 0.94, 0.1)),
        ("tachometer", (0.341, -0.459, 0.846), 0.1, 0.1, (0, 0.99, 0.1)),
        ("trip", (0.2135, -0.448, 0.85), 0.165, 0.112, (0.32, 0.94, 0.1)),
        ("centre", (-0.048, -0.4385, 0.811), 0.325, 0.106, (0, 1, 0.07)),
        ("clock", (0.005, -0.643, 0.923), 0.05, 0.05, (0, 0.95, 0.3)),
    ],
    turn=-90,
    length=4.535,
    trims=True,
    trim=dict(metal=0.3, rough=0.32, coat=0.6, coatr=0.05),
    ceiling=1.2,
    inside=cabin_views(eye=1.06, back=0.12, seats=FROM_THE_DASHBOARD),
    drop="(number_plate|.*invisible_all|.*windows_dots).*",
    roles={
        "body_main": "paint",
        "windows|monitor": "glass",
        "windows_edge|bl_pl__GL_int_ext|lights|headlights_pattern|red_light_main": "gloss",
        "leather_int|leather_perforated": "leather",
        "carbon_int": "trim",
        "pl_leather_int|leather_seam": "soft",
        "bl_pl_M_int|bl_pl_M_ext|interior_grid|hedlights_grid|headlights_plastic_ring|reisin": "plastic",
        "upholstery": "lining",
        "rug_interior": "carpet",
        "belts": "rubber",
        "chrom_int": "satin",
        "Mirror|pipes_chrom": "chrome",
        "black_metal": "darkmetal",
        "brakes": "caliper",
        "Discs": "disc",
        "rim_.*": "rim",
        "tires": "tyre",
    },
    objects={"monitors_.*": "gloss"},
    keep="LOGO1|dynamics|reflectors",
)

CABIN_991 = dict(
    file="cabin991.glb",
    turn=0,
    length=4.491,
    trims=True,
    trim=dict(metal=0.3, rough=0.32, coat=0.6, coatr=0.05),
    ceiling=1.18,
    inside=cabin_views(eye=1.05, back=0.12, seats=FROM_THE_DASHBOARD),
    displays=[("centre tall", (-0.007, -0.404, 0.745), 0.158, 0.112, (0, 0.96, 0.29))],
    drop="Icosphere.*",
    swap={"zuoyi_t": {"leather": whole}},
    roles={
        "waike_t": "paint",
        "Dials_Glass_t": "glass",
        "Wheel_Ft_t|wheel_Bk_t": "tyre",
        "yibiao_t": "screen",
        "material|material_10|Spoiler_Mechanisem_t": "gloss",
    },
    objects={
        ".*_door_Body_Paint_Jet_Black_.*": "paint",
        ".*_door_Leather_Dashboard_.*": "leather",
        "Metal_Black1_.*": "plastic",
        "Aluminum1_.*": "trim",
    },
    keep=".*",
)


def sort_panamera():
    """Puts every part of the Panamera into an object named after what it is made of."""
    made_of = {part: r for r, parts in PANAMERA_PARTS.items() for part in parts.split()}
    cabin = {part: r for r, parts in PANAMERA_CABIN.items() for part in parts.split()}
    for o in [o for o in D.objects if o.type == "MESH"]:
        in_world(o)
    for name, short in PANAMERA_LAYERS.items():
        layer = [o for o in D.objects if o.type == "MESH" and uses(o, {name})]
        with bpy.context.temp_override(
            active_object=layer[0], selected_editable_objects=layer, selected_objects=layer
        ):
            bpy.ops.object.join()
        o = layer[0]
        piece, boxes = loose_pieces(o)
        ids, at, count = np.unique(piece, return_inverse=True, return_counts=True)
        role = []
        for i, n in zip(ids, count):
            lo, hi = boxes[i]
            part = f"{short}/{n}"
            r = made_of.get(part)
            if lo[1] > -1.35 and hi[1] < 1.7 and lo[2] > 0.18:
                if part == "b006/157":
                    part += " left" if lo[0] > 0.38 else " right"
                blank = part in PANAMERA_SCREENS and lo[2] > 0.8 and hi[1] < -0.55
                r = f"screen {PANAMERA_SCREENS[part]}" if blank else cabin.get(part, r)
            middle = lo[0] > -0.26 and hi[0] < 0.23
            if (middle and lo[1] > 2.34 and lo[2] > 0.6 and hi[2] < 0.76) or (
                middle and hi[1] < -2.53 and lo[2] > 0.46
            ):
                r = "drop"  # number plates
            elif lo[0] > -0.12 and hi[0] < 0.17 and lo[1] > 2.2 and lo[2] > 0.2 and hi[2] < 0.48:
                r = "drop"  # tow bar
            elif middle and lo[1] > 2.3 and lo[2] > 0.82 and hi[2] < 0.915:
                r = "satin"  # badge
            elif r is None and lo[1] > 1.8 and lo[2] > 0.84 and hi[2] < 1:
                r = "tail"
            elif r is None and hi[1] < -1.7 and lo[2] > 0.68 and hi[2] < 0.95:
                r = "satin" if n > 40 else "lamp"
            role.append(r or ("soft" if lo[1] > -1.1 and hi[1] < 2 and lo[2] > 0.3 else "plastic"))
        role = np.array(role)[at]
        for r in np.unique(role):
            part = separate(o, role == r, f"{r} {short}")
            role = role[role != r]
            if r.startswith("screen "):
                show(part, r[7:])
                continue
            part.data.materials.clear()
            part.data.materials.append(D.materials.get(f"pan {r}") or D.materials.new(f"pan {r}"))
        D.objects.remove(o)
    bpy.context.view_layer.update()


PANAMERA = dict(
    file="pan971.glb",
    prepare=sort_panamera,
    turn=0,
    wheels=("five", "mesh"),
    length=5.049,
    trims=True,
    trim=dict(metal=0.3, rough=0.32, coat=0.6, coatr=0.05),
    ceiling=1.3,
    tint=DARK,
    inside=cabin_views(eye=1.12, x=0.38, back=0.1),
    drop="drop .*",
    one_piece_wheels="(tyre|rim|disc|caliper) .*",
    roles={f"pan {r}": r for r in (*PANAMERA_PARTS, *PANAMERA_CABIN, "tail", "soft") if r != "drop"}
    | {"screen .*": "screen"},
)

TURBO["cabin"] = CABIN_992
CARRERA["cabin"] = CABIN_991

SPECS = {
    "porsche-panamera-4s": PANAMERA,
    "porsche-cayenne-gts-coupe": CAYENNE,
    "porsche-macan-s": MACAN,
    "porsche-911-carrera-4s": CARRERA,
    "porsche-911-turbo-930": TURBO930,
    "porsche-911-gt3-rs": GT3RS,
    "porsche-taycan-turbo-s": TAYCAN,
    "porsche-cayman-s": CAYMAN,
    "porsche-911-turbo-s": TURBO,
    "porsche-718-cayman-gt4": GT4,
}


# Size of the shapes in wheels.ts: radius of the rim, and how far its edge is from the middle.
WHEEL_RADIUS = 0.302
WHEEL_LIP = 0.114


def thin_glass(name, tint, strength=1.0):
    """A pane without thickness: tints what is behind it and mirrors like glass."""
    m = D.materials.new(name)
    N, L = nodes(m)
    out = [n for n in N if n.type == "OUTPUT_MATERIAL"][0]
    tr = N.new("ShaderNodeBsdfTransparent")
    tr.inputs[0].default_value = rgba(tint)
    gl = N.new("ShaderNodeBsdfGlossy")
    gl.inputs["Roughness"].default_value = 0
    gl.inputs[0].default_value = (strength,) * 3 + (1,)
    fr = N.new("ShaderNodeFresnel")
    ge = N.new("ShaderNodeNewGeometry")
    mi = N.new("ShaderNodeMapRange")
    mi.inputs[3].default_value = 1.55
    mi.inputs[4].default_value = 1 / 1.55
    mx = N.new("ShaderNodeMixShader")
    L.new(ge.outputs["Backfacing"], mi.inputs[0])
    L.new(mi.outputs[0], fr.inputs["IOR"])
    L.new(fr.outputs[0], mx.inputs[0])
    L.new(tr.outputs[0], mx.inputs[1])
    L.new(gl.outputs[0], mx.inputs[2])
    L.new(mx.outputs[0], out.inputs[0])
    return m, tr.inputs[0], gl.inputs[0]


def pixels(im):
    """Linear pixel values. Blender hands out 8-bit pictures the way they are stored."""
    a = np.empty(im.size[0] * im.size[1] * 4, np.float32)
    im.pixels.foreach_get(a)
    a = a.reshape(im.size[1], im.size[0], 4)
    if im.colorspace_settings.name == "sRGB" and not im.is_float:
        c = a[..., :3]
        a[..., :3] = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return a


def swap_colour(mat, choices):
    """Makes parts of a texture take any colour. `choices` picks pixels: {name: test(rgb)}.

    The shading painted into the texture stays, so seams and folds keep their depth.
    """
    N, L = nodes(mat)
    b = bsdf(mat)
    link = b.inputs["Base Color"].links[0]
    source = link.from_socket
    tex = link.from_node
    while tex.type != "TEX_IMAGE":
        tex = [i for i in tex.inputs if i.links][0].links[0].from_node
    a = pixels(tex.image)[..., :3]
    lum = a @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    out = {}
    colour = source
    for name, test in choices.items():
        w = np.clip(test(a), 0, 1).astype(np.float32)
        if not (w > 0.6).any():
            print("nothing to recolour:", mat.name, name)
            continue
        mid = np.median(lum[w > 0.6])
        data = np.ones((*w.shape, 4), np.float32)
        data[..., 0] = w
        data[..., 1] = 0.5 if test is whole else np.clip(lum / mid, 0, 2) / 2
        im = D.images.new(f"{mat.name}-{name}", w.shape[1], w.shape[0], float_buffer=True)
        im.colorspace_settings.name = "Non-Color"
        im.pixels.foreach_set(data.ravel())
        im.pack()
        t = N.new("ShaderNodeTexImage")
        t.image = im
        for i in tex.inputs["Vector"].links:
            L.new(i.from_socket, t.inputs["Vector"])
        s = N.new("ShaderNodeSeparateColor")
        L.new(t.outputs[0], s.inputs[0])
        k = N.new("ShaderNodeMath")
        k.operation = "MULTIPLY"
        k.inputs[1].default_value = 2
        L.new(s.outputs[1], k.inputs[0])
        v = N.new("ShaderNodeVectorMath")
        v.operation = "SCALE"
        L.new(k.outputs[0], v.inputs["Scale"])
        mx = N.new("ShaderNodeMix")
        mx.data_type = "RGBA"
        L.new(s.outputs[0], mx.inputs[0])
        L.new(colour, mx.inputs[6])
        L.new(v.outputs[0], mx.inputs[7])
        colour = mx.outputs[2]
        out[name] = v.inputs[0]
    L.new(colour, b.inputs["Base Color"])
    return out


def world_verts(o):
    v = np.empty(len(o.data.vertices) * 3, np.float32)
    o.data.vertices.foreach_get("co", v)
    m = np.array(o.matrix_world)
    return v.reshape(-1, 3) @ m[:3, :3].T + m[:3, 3]


def split_wheels(o, v, mid):
    """Cuts an object that holds several wheels into one object per wheel."""
    me = o.data
    n = len(me.polygons)
    start = np.empty(n, np.int64)
    me.polygons.foreach_get("loop_start", start)
    loops = np.empty(len(me.loops), np.int64)
    me.loops.foreach_get("vertex_index", loops)
    at = v[loops[start]] - mid
    corner = (at[:, 0] > 0) * 2 + (at[:, 1] > 0)
    out = []
    for c in np.unique(corner):
        part = o.copy()
        part.data = me.copy()
        bpy.context.scene.collection.objects.link(part)
        bm = bmesh.new()
        bm.from_mesh(part.data)
        bm.faces.ensure_lookup_table()
        gone = [bm.faces[i] for i in np.flatnonzero(corner != c)]
        bmesh.ops.delete(bm, geom=gone, context="FACES")
        bm.to_mesh(part.data)
        bm.free()
        part.name = f"{o.name}-wheel{c}"
        out.append(part)
    D.objects.remove(o)
    return out


def uses(o, names):
    return any(s.material and s.material.name in names for s in o.material_slots)


def special_role(spec, o):
    for pattern, r in spec.get("objects", {}).items():
        if re.fullmatch(pattern, o.name):
            return r
    return None


OURS = {"Paint", "Glass", "Lens", "RedLens", "Rim", "Caliper", "Leather", "Trim", "Carbon", "Headlight", "Brakelight"}


def spec_of(car_id, inside=False):
    """Some cars were modelled without a cabin. Their inside comes from another file of the same car."""
    spec = SPECS[car_id]
    return spec.get("cabin", spec) if inside else spec


def load_real(car_id, steer=0.0, inside=False):
    spec = spec_of(car_id, inside)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=S + spec["file"])
    bpy.context.view_layer.update()
    if "prepare" in spec:
        spec["prepare"]()
    for o in list(D.objects):
        if re.fullmatch(spec.get("drop", "-"), o.name):
            D.objects.remove(o)
    role = {}
    for m in D.materials:
        for pattern, r in spec["roles"].items():
            if re.fullmatch(pattern, m.name):
                role[m.name] = r
    # Some files use names that are ours further down, and Blender would call ours "Glass.001".
    for m in D.materials:
        if m.name in OURS:
            m.name = f"file {(old := m.name)}"
            role[m.name] = role.pop(old)
    left = [m.name for m in D.materials if m.name not in role]
    left = [n for n in left if not re.fullmatch(spec.get("keep", "-"), n)]
    if left:
        print("kept as they are:", left)
    meshes = [o for o in D.objects if o.type == "MESH"]
    if spec.get("one_piece_wheels"):
        parts = {o: world_verts(o) for o in meshes}
        names = {n for n, r in role.items() if r == "tyre"}
        ty = [v for o, v in parts.items() if (special_role(spec, o) or "tyre") == "tyre" and (uses(o, names) or special_role(spec, o))]
        ty = np.concatenate(ty)
        mid = (ty.min(0) + ty.max(0)) / 2
        for o in meshes:
            if re.fullmatch(spec["one_piece_wheels"], o.name):
                split_wheels(o, parts[o], mid)
        meshes = [o for o in D.objects if o.type == "MESH"]
    special = {o.name: special_role(spec, o) for o in meshes}
    tyres = {n for n, r in role.items() if r == "tyre"}
    rims = {n for n, r in role.items() if r in ("rim", "rimface")}

    # ---- size and place: nose towards -y, tyres on the ground, wheels centred
    parts = {o: world_verts(o) for o in meshes}
    body = {n for n, r in role.items() if r == "paint"}
    b = np.concatenate([v for o, v in parts.items() if uses(o, body)])
    is_tyre = [o for o in meshes if special[o.name] == "tyre" or (not special[o.name] and uses(o, tyres))]
    ty = np.concatenate([parts[o] for o in is_tyre])
    allv = np.concatenate([v for o, v in parts.items() if uses(o, body | tyres | set(role)) or o in is_tyre])
    long = 0 if np.ptp(b[:, 0]) > np.ptp(b[:, 1]) else 1
    k = spec["length"] / np.ptp(allv[:, long])
    mid = (ty.min(0) + ty.max(0)) / 2
    move = (
        Matrix.Rotation(math.radians(spec["turn"]), 4, "Z")
        @ Matrix.Scale(float(k), 4)
        @ Matrix.Translation((-float(mid[0]), -float(mid[1]), -float(ty[:, 2].min())))
    )
    for o in D.objects:
        if o.parent is None:
            o.matrix_world = move @ o.matrix_world
    bpy.context.view_layer.update()
    if "placed" in spec:
        spec["placed"]()
        meshes = [o for o in D.objects if o.type == "MESH"]
        special = {o.name: special_role(spec, o) for o in meshes}
    parts = {o: world_verts(o) for o in meshes}
    is_tyre = [o for o in meshes if special[o.name] == "tyre" or (not special[o.name] and uses(o, tyres))]
    ty = np.concatenate([parts[o] for o in is_tyre])

    # ---- wheels
    car = {"spec": spec, "role": role, "wheels": {"std": []}, "calipers": [], "rimparts": [], "maskdiscs": []}
    car["hubs"] = {}
    fits = []
    for sy, end in ((-1, "front"), (1, "rear")):
        for sx, side in ((1, "left"), (-1, "right")):
            w = ty[(np.sign(ty[:, 0]) == sx) & (np.sign(ty[:, 1]) == sy)]
            lo, hi = w.min(0), w.max(0)
            c = (lo + hi) / 2
            inside = [
                o
                for o, v in parts.items()
                if (v.min(0) > lo - 0.06).all() and (v.max(0) < hi + 0.06).all()
            ]
            isrim = [o for o in inside if special[o.name] == "rim" or (not special[o.name] and uses(o, rims))]
            rv = [parts[o] for o in isrim]
            r = np.concatenate(rv) if rv else w
            radius = float(np.ptp(r[:, 2]) / 2)
            car["hubs"][end, side] = (c, radius, float(hi[2] - lo[2]) / 2)
            turn = None
            if end == "front" and steer and rv:
                turn = (
                    Matrix.Translation(c.tolist())
                    @ Matrix.Rotation(steer, 4, "Z")
                    @ Matrix.Translation((-c).tolist())
                )
                for o in inside:
                    # Through the points, because Blender cannot turn parts that are squashed flat.
                    M = turn @ o.matrix_world
                    o.data = o.data.copy()
                    o.data.transform(M)
                    if M.determinant() < 0:
                        o.data.flip_normals()
                    o.parent = None
                    o.matrix_world = Matrix()
            n = 128
            size, outer = spec.get("rim", (radius, float((sx * r[:, 0]).max())))
            x = sx * (outer - 0.03)
            me = D.meshes.new("mask")
            ring = [2 * math.pi * i / n for i in range(n)]
            me.from_pydata(
                [
                    (x, c[1] + size * math.cos(t), c[2] + size * math.sin(t))
                    for t in (ring if sx > 0 else ring[::-1])
                ],
                [],
                [list(range(n))],
            )
            o = D.objects.new(f"{end}-{side}-mask", me)
            bpy.context.scene.collection.objects.link(o)
            if turn:
                o.matrix_world = turn
            o.hide_render = True
            car["maskdiscs"].append(o)
            car["wheels"]["std"] += isrim
            # Caps, badges and nuts belong to the car's own wheels too.
            stays = {n for n, q in role.items() if q in ("tyre", "disc", "caliper", "white")}
            car["wheels"]["std"] += [
                o
                for o in inside
                if o not in isrim
                and not uses(o, stays)
                and special[o.name] not in ("tyre", "caliper")
                and (sx * (parts[o][:, 0] - c[0])).max() > 0.05
            ]
            fits.append((side, c, sx, turn, (size, outer)))

    # ---- materials
    P = newmat("Paint", color=(0.3, 0.3, 0.3))
    N, L = nodes(P)
    bp = N.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = 0.012
    bp.inputs["Distance"].default_value = 0.002
    ns = N.new("ShaderNodeTexNoise")
    ns.inputs["Scale"].default_value = 260
    L.new(N.new("ShaderNodeNewGeometry").outputs["Position"], ns.inputs["Vector"])
    L.new(ns.outputs[0], bp.inputs["Height"])
    L.new(bp.outputs[0], bsdf(P).inputs["Coat Normal"])
    car["paint"] = P
    # The PW One has metal flakes in a texture. These cars are drawn from too far away for them.
    car["flake"] = N.new("ShaderNodeNormalMap")
    G, car["tint"], car["reflect"] = thin_glass("Glass", spec.get("tint", (0.42, 0.5, 0.5)))
    made = {"paint": P, "glass": G}
    made["lens"] = thin_glass("Lens", (0.93, 0.94, 0.95))[0]
    made["redlens"] = thin_glass("RedLens", (0.62, 0.012, 0.016))[0]
    for n, v in FIXED.items():
        made[n] = newmat("Fixed " + n, **v)
    car["gloss"] = made["gloss"]
    car["white"] = newmat("WhitePaint", color=srgb("#dcdad0"), rough=0.45, coat=1, coatr=0.02)
    made["rim"] = newmat("Rim", color=(0.5, 0.5, 0.5))
    made["rimface"] = newmat("RimFace", color=(0.62, 0.63, 0.64), metal=1, rough=0.2)
    made["caliper"] = newmat("Caliper", color=(0, 0, 0), rough=0.35, coat=1, coatr=0.05)
    made["leather"] = newmat("Leather", color=(0, 0, 0), rough=0.48, spec=0.4)
    made["trim"] = newmat("Trim", color=(0, 0, 0), **spec.get("trim", dict(metal=0, rough=0.35)))
    made["carbon"] = car["carbon"] = carbon_mat()
    made["lamp"] = newmat("Headlight", color=(0.6, 0.62, 0.65), rough=0.2)
    made["lampglass"] = newmat("LampGlass", color=(0.62, 0.64, 0.66), metal=0.75, rough=0.22, coat=1)
    made["tail"] = newmat("Brakelight", color=(0.1, 0.002, 0.002), rough=0.2)
    slots = {n: [bsdf(made[n]).inputs["Base Color"]] for n in ("leather", "trim", "caliper")}
    for name, choices in spec.get("swap", {}).items():
        for part, socket in swap_colour(D.materials[name], choices).items():
            slots[part].append(socket)
    # Textures whose shading should stay keep their own material, with the colour made changeable.
    kept = set(spec.get("swap", {}))
    for o in meshes:
        for s in o.material_slots:
            if not s.material:
                continue
            r = special[o.name] or role.get(s.material.name)
            if r in made and s.material.name not in kept:
                s.material = made[r]
            elif r == "screen":
                light(s.material, spec.get("screen", 0.7))
    front = car["hubs"]["front", "left"][0][1] + 0.25
    for o in meshes:
        clear_headlights(o, made["lens"], front)
    for name, values in spec.get("tune", {}).items():
        setp(bsdf(D.materials[name]), **values)
    car["glass"] = [o for o in meshes if uses(o, {"Glass"})]
    car["roof"] = [o for o in meshes if re.fullmatch(spec.get("roof", "-"), o.name)]
    car["painted"] = [o for o in meshes if uses(o, {"Paint"})]
    car["calipers"] = [o for o in meshes if uses(o, {"Caliper"})]
    car["wheels"]["std"] += [o for o in meshes if re.fullmatch(spec.get("rims", "-"), o.name)]
    car["fits"] = fits
    if spec.get("wheels"):
        fit_wheels(car, fits, made["rim"], made["satin"], made["disc"])
    add_displays(spec)
    car["M"] = D.materials
    car["O"] = D.objects

    def fill(part):
        def set(v):
            for i in slots[part]:
                i.default_value = (v, v, v, 1) if i.type == "RGBA" else (v, v, v)

        return set

    car["set"] = {part: fill(part) for part in slots}
    car["rim"] = bsdf(made["rim"])
    return car


def fit_wheels(car, fits, rim, accent, disc):
    """Other wheel shapes, drawn by the app, at the size of the car's own rims. Hidden at first."""
    geo = geo_objects()
    for design in car["spec"]["wheels"]:
        car["wheels"][design] = []
        for part, mat in (("face", rim), ("accent", accent)):
            geo[f"{design}_{part}"].materials.append(mat)
        for side, c, sx, turn, (radius, outer) in fits:
            k = radius / WHEEL_RADIUS
            place = (
                (turn or Matrix())
                @ Matrix.Translation((sx * (outer - k * WHEEL_LIP), float(c[1]), float(c[2])))
                @ Matrix.Rotation(sx * math.pi / 2, 4, "Z")
                @ Matrix.Scale(k, 4)
            )
            for part in ("face", "accent"):
                o = D.objects.new(f"{design} {side} {part}", geo[f"{design}_{part}"])
                bpy.context.scene.collection.objects.link(o)
                o.matrix_world = place
                o.hide_render = True
                car["wheels"][design].append(o)
            if car["spec"].get("brake_discs"):
                # These cars have nothing behind their own closed wheels.
                bpy.ops.mesh.primitive_cylinder_add(
                    radius=radius * 0.72, depth=0.022, vertices=128, rotation=(0, math.pi / 2, 0)
                )
                o = bpy.context.object
                o.matrix_world = (
                    (turn or Matrix())
                    @ Matrix.Translation((sx * (outer - 0.62 * radius), float(c[1]), float(c[2])))
                    @ o.matrix_basis
                )
                o.data.materials.append(disc)
                o.hide_render = True
                car["wheels"][design].append(o)


def clear_headlights(o, lens, front):
    """Some files use window glass on the headlights. Dark windows must not turn those black."""
    names = [s.material.name if s.material else "" for s in o.material_slots]
    if "Glass" not in names:
        return
    glass = names.index("Glass")
    M = o.matrix_world
    ahead = [f for f in o.data.polygons if f.material_index == glass and (M @ f.center).y < front]
    if ahead:
        o.data.materials.append(lens)
        for f in ahead:
            f.material_index = len(o.data.materials) - 1


def carbon_mat():
    c = newmat("Carbon", color=(0.02, 0.02, 0.02), metal=0.3, rough=0.35, coat=1, coatr=0.03)
    N, L = nodes(c)
    im = N.new("ShaderNodeTexImage")
    im.image = carbon_img()
    im.projection = "BOX"
    im.projection_blend = 0.15
    mp = N.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (22,) * 3
    # World space, because every car file has its own units.
    L.new(N.new("ShaderNodeNewGeometry").outputs["Position"], mp.inputs[0])
    L.new(mp.outputs[0], im.inputs[0])
    L.new(im.outputs[0], bsdf(c).inputs["Base Color"])
    return c
