"""Loads the real cars. Gives passes.py the same handles as car.py does for the PW One."""

import re

from car import *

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

RS7 = dict(
    file="rs7.glb",
    trims=True,
    turn=180,
    wheels=("five", "mesh"),
    length=5.009,
    ceiling=1.27,
    inside={
        "driver": dict(pos=(0.36, 0.2, 1.1), look=(0.24, -1.0, 0.78), lens=17),
        "cabin": dict(pos=(0.0, 0.42, 1.13), look=(0.0, -1.0, 0.72), lens=17),
        "seats": dict(pos=(-0.1, -0.62, 1.1), look=(0.08, 1.0, 0.66), lens=17),
    },
    roles={
        "carpaint": "paint",
        "glass_dark": "glass",
        "glass_clear|glass_lens": "lens",
        "glass_red": "redlens",
        "glass_red_Illum.*": "tail",
        "ledBlue|glass_blue|material": "lamp",
        "rimDark": "rim",
        "rimBright": "rimface",
        "caliper": "caliper",
        "chrome_brushed_brakedisc": "disc",
        "tire": "tyre",
        "leather|leatherB": "leather",
        "leatherC|interiorB|plasticblackD": "soft",
        "silver": "trim",
        "interiorA": "soft",
        "plastic_int": "soft",
        "plasticblack|plasticBB": "plastic",
        "plasticGlossy|reflectDark": "gloss",
        "reflect|chrome": "chrome",
        "reflectB|white|grey": "white",
        "metal_dark|metal_def": "darkmetal",
        "black": "void",
        "glass_orange": "orange",
        "material_29": "red",
        "carnon": "carbon",
        "texInt": "screen",
    },
)



def edge(v, lo, hi):
    return np.clip((v - lo) / (hi - lo), 0, 1)


def everything(rgb):
    return np.ones(rgb.shape[:2])


def bright(rgb):
    return edge(rgb.max(-1), 0.03, 0.08)


def warm(rgb):
    return rgb[..., 0] / np.maximum(rgb[..., 2], 1e-4)


def tan(rgb):
    v = rgb.max(-1)
    return edge(warm(rgb), 1.3, 1.42) * edge(v, 0.22, 0.32) * (1 - edge(v, 0.76, 0.84))


def wood(rgb):
    v = rgb.max(-1)
    return edge(warm(rgb), 1.5, 1.8) * edge(v, 0.006, 0.012) * (1 - edge(v, 0.2, 0.24))


def veneer(rgb):
    return edge(warm(rgb), 1.5, 2.2)


def cabin_views(side=1, eye=1.1, x=0.36, back=0.2, **change):
    """Driver's seat, the whole dashboard, and the seats seen from the dashboard."""
    views = {
        "driver": dict(pos=(side * x, back, eye), look=(side * (x - 0.12), -1.0, eye - 0.32), lens=17),
        "cabin": dict(pos=(0, back + 0.42, eye + 0.03), look=(0, -1.0, eye - 0.38), lens=19),
        "seats": dict(pos=(-side * 0.1, -0.62, eye), look=(side * 0.08, 1.0, eye - 0.44), lens=17),
    }
    return {k: {**v, **change.get(k, {})} for k, v in views.items()}


S90 = dict(
    file="s90.glb",
    trims=True,
    doors=dict(
        parts=r"Door Front.*|Plane\.057.*|FrontDoorGlass.*|MIrror.*|Mirror.*",
        hinge=(0.88, -0.9),
    ),
    turn=0,
    wheels=("five", "mesh"),
    length=4.969,
    ceiling=1.33,
    inside=cabin_views(eye=1.13),
    roles={
        "Car_Paint": "paint",
        "Glass": "glass",
        "Glass_headlights|heaxagon_glass|Glass_wavey": "lens",
        "Glass_Taillight": "redlens",
        "GlassRunninglight": "lamp",
        "Translucent_Glass.*|emission": "tail",
        "turnsignal|Turn_signaltaillight": "orange",
        "Rims.001": "rim",
        "caliper": "caliper",
        "disc.001": "disc",
        "Tire.001": "tyre",
        "Chrome|Metal_Rough|Metal_Turnsignal|Taillight": "chrome",
        "chrome.001|tailpipes": "satin",
        "Metal_Rough.001|metal_rough.002": "darkmetal",
        "Black_Glossy|Black_Glass": "gloss",
        "Plastic|Plastic.001": "plastic",
        "rubber|Metal_Black_Rough": "rubber",
        "null|null.002": "void",
        "Speedometer|infotainmentScreen": "screen",
    },
    keep="Front_Seat|Rear_Seats|Shell|Dashboard|DoorPanel.*|CenterConsole|Steeringwheel"
    "|Headlight_Insides|crystal",
    swap={
        "Front_Seat": {"leather": tan},
        "Rear_Seats": {"leather": tan},
        "DoorPanelFront": {"leather": tan, "trim": wood},
        "DoorPanelRear": {"leather": tan, "trim": wood},
        "Dashboard": {"leather": tan, "trim": wood},
        "CenterConsole": {"leather": tan},
        "Steeringwheel": {"leather": tan},
        "Shell": {"leather": tan},
    },
)

HONDA = dict(
    file="hondae.glb",
    trims=True,
    turn=90,
    brake_discs=True,
    wheels=("five", "mesh"),
    rims="(Llanta|TaponLlanta|TornillosLlanta|HondaLogosRuedas).*",
    rim=(0.245, 0.839),
    length=3.894,
    frame=4.25,
    views={
        "tail": dict(pos=(0, 7.6, 1.1), look=(0, 0, 0.68), lens=66),
        "top": dict(pos=(4.25, -5.45, 5.45), look=(-0.02, 0.03, 0.38), lens=47),
    },
    drop="Xlay3d.*|Sombra.*",
    ceiling=1.42,
    inside=cabin_views(eye=1.2, x=0.33),
    roles={
        "CarPaintWhite": "paint",
        "CarPaintBlack|BlackPlasticShiny|CameraLens_BlackShiny|RetroGlass|RetroScreens": "gloss",
        "Cristal|CristalTintado": "glass",
        "HeadLampGlasses|RearLampGlasses|CamerasCristal|CenterBigScreen": "lens",
        "LedFrontLight|RoofLights": "lamp",
        "LedRearLight": "tail",
        "BackRedReflectors": "red",
        "FullChrome|ChromedReflectors": "chrome",
        "Chrome15|Pedales": "satin",
        "Pneumatic": "tyre",
        "WhiteClothCouches": "leather",
        "InteriorWood": "trim",
        "CameraPlasticMaterial.*|Plastic25|Plastic45|SpeakerRack": "plastic",
        "Rubber|SeatBelt": "rubber",
        "WindowsBlackSticker|BlackNoSplecular|CarUnderBlack": "void",
        "ScreenTexture": "screen",
        "Matricula": "gloss",
    },
    objects={
        "Llanta.*|Tornillos.*|Tapon.*": "rim",
        "Cristal(Faros|Luces|Plastico).*|FrontBajos.*Cristal.*": "lens",
    },
    keep=".*",
    swap={
        "WhiteClothCouches": {"leather": everything},
        "InteriorWood": {"trim": everything},
    },
)

ECLASS = dict(
    file="eclass.glb",
    trims=True,
    doors=dict(parts="mesh_DoorF[LR].*", hinge=(0.86, -0.87)),
    turn=180,
    wheels=("five", "mesh"),
    length=4.879,
    ceiling=1.33,
    inside=cabin_views(eye=1.13),
    roles={
        "mat_body": "paint",
        "mat_glass": "glass",
        "mat_lights_glass.*": "lens",
        "mat_wheels": "rim",
        "mat_tires": "tyre",
        "mat_chrome": "chrome",
        "mat_plastic": "plastic",
        "mat_rubber": "rubber",
        "mat_bottom": "void",
        "mat_inside_gauges": "screen",
        "mat_leather": "leather",
    },
    objects={"mesh_Brake[FR][LR].*": "caliper", "mesh_BrakeDisk.*": "disc"},
    keep=".*",
    swap={"mat_leather": {"leather": everything}, "mat_inside_panel": {"trim": veneer}},
)

MINI = dict(
    file="mini.glb",
    turn=0,
    brake_discs=True,
    wheels=("eight", "mesh"),
    length=3.054,
    frame=3.75,
    views={"tail": dict(pos=(0, 6.7, 1.0), look=(0, 0, 0.62), lens=68)},
    roof_choice="white",
    ceiling=1.24,
    inside=cabin_views(side=-1, eye=1.03, x=0.3, back=0.12, cabin=dict(pos=(0, 0.3, 1.1))),
    # The faces in textures/mini-dials.png, left to right: centre and width of each.
    dials=dict(
        picture="mini-dials.png",
        faces=[((-0.001, -0.597, 0.827), 0.096), ((0.097, -0.601, 0.826), 0.045), ((-0.099, -0.601, 0.826), 0.045)],
        up=(0, -0.19, 0.98),
    ),
    roof="Body_Roof_0",
    roles={
        "Body|Roof": "paint",
        "Glass(F|RS|RR|S)": "glass",
        "Tire": "tyre",
        "wheelDisk": "rim",
        "Seat|SeatRear|DoorPanels": "leather",
        "Headlight": "lampglass",
        "StopLight": "tail",
        "povorotnikR|signal": "orange",
        "RearLamps": "white",
        ".*[cC]hrome|Metalness|HeadlightEdging|BumperFr|BumperR|MirrorBody|DoorHandle"
        "|BackdoorHandle|Grid|benzin|SignalChrome|WindowUp": "chrome",
        "Mirror": "chrome",
        "SeatKarkas|pedal|KppRu4ka": "satin",
        "GridBack": "void",
        "BodyObves|KppPipka|WindowUpp|wipers": "gloss",
        "KppRuber|windowEdging": "rubber",
        "Floor": "carpet",
        "DashBoard|steeringWheel": "soft",
    },
    keep=".*",
)

GTR = dict(
    file="gtr08.glb",
    turn=0,
    wheels=("five", "mesh"),
    length=4.65,
    ceiling=1.24,
    inside=cabin_views(eye=1.07, seats=dict(pos=(-0.05, -0.28, 1.06))),
    fill=1.8,
    one_piece_wheels=r"defaultMaterial\.0(72|74|75|76|84|67|77)",
    roles={
        "lambert1": "paint",
        "Glass|dark_glassw": "glass",
        "WhiteLightGlass": "lens",
        "RedightGlass": "redlens",
        "RedLights": "tail",
        "chrome_light|chrome": "chrome",
        "wheel": "rim",
        "tire": "tyre",
        "stop_red": "caliper",
        "leather": "leather",
        "carbon": "trim",
        "bottomBumpers": "plastic",
        "mirror": "chrome",
        "aluminium": "satin",
        "black_aluminium": "darkmetal",
        "Default_Material": "disc",
        "side_light": "orange",
    },
    keep=".*",
)

ZONDA = dict(
    file="zonda.glb",
    turn=0,
    wheels=("five", "mesh"),
    length=4.395,
    ceiling=1.06,
    inside=cabin_views(eye=0.93, back=0.15, cabin=dict(pos=(0, 0.2, 0.97))),
    one_piece_wheels="(tyre|steel_wheel|steel|red_metal).*",
    roles={
        "car_paint": "paint",
        "glass": "glass",
        "white_headlight_glass": "lampglass",
        "yellow_glass": "orange",
        "glass_red": "tail",
        "black_glass": "gloss",
        "steel": "satin",
        "red_metal": "caliper",
        "rubber": "rubber",
        "chrome": "chrome",
        "grill|black": "void",
        "wood": "trim",
        "white": "white",
        "leather": "leather",
        "plastic": "soft",
        "cloth": "carpet",
        "carbon_fibre": "carbon",
    },
    objects={"tyre.*": "tyre", "steel_wheel.*": "rim"},
)

SPECS = {
    "nissan-gt-r": GTR,
    "pagani-zonda": ZONDA,
    "audi-rs7": RS7,
    "volvo-s90": S90,
    "honda-e": HONDA,
    "mercedes-e-class": ECLASS,
    "mini-cooper-s": MINI,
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
        data[..., 1] = np.clip(lum / mid, 0, 2) / 2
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


def load_real(car_id, steer=0.0):
    spec = SPECS[car_id]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=S + spec["file"])
    bpy.context.view_layer.update()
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
        ty = [v for o, v in parts.items() if uses(o, names) or special_role(spec, o) == "tyre"]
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
    is_tyre = [o for o in meshes if uses(o, tyres) or special[o.name] == "tyre"]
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
    parts = {o: world_verts(o) for o in meshes}
    is_tyre = [o for o in meshes if uses(o, tyres) or special[o.name] == "tyre"]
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
            isrim = [o for o in inside if uses(o, rims) or special[o.name] == "rim"]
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
                    o.matrix_world = turn @ o.matrix_world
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
                b = bsdf(s.material)
                if not b.inputs["Emission Color"].links and b.inputs["Base Color"].links:
                    lit = b.inputs["Base Color"].links[0].from_socket
                    s.material.node_tree.links.new(lit, b.inputs["Emission Color"])
                setp(b, rough=0.12, coat=1, coatr=0.02, emits=spec.get("screen", 0.7))
    front = car["hubs"]["front", "left"][0][1] + 0.25
    for o in meshes:
        clear_headlights(o, made["lens"], front)
    if "dials" in spec:
        add_dials(**spec["dials"])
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


def add_dials(picture, faces, up):
    """Round pictures on the dashboard, facing the seats."""
    m = newmat("Dials", rough=0.25)
    N, L = nodes(m)
    im = N.new("ShaderNodeTexImage")
    im.image = D.images.load(TEXTURES + picture)
    L.new(im.outputs[0], bsdf(m).inputs["Base Color"])
    up = Vector(up).normalized()
    across = Vector((1, 0, 0))
    out = up.cross(across)
    ring = [(math.sin(t), math.cos(t)) for t in (2 * math.pi * i / 48 for i in range(48))]
    for i, (centre, width) in enumerate(faces):
        c = Vector(centre) + out * 0.0015
        me = D.meshes.new("dial")
        # Seen from the seats, the picture's right-hand side is towards -x.
        me.from_pydata([c + (up * v - across * u) * (width / 2) for u, v in ring], [], [range(48)])
        uv = me.uv_layers.new().data
        for k, (u, v) in enumerate(ring):
            uv[k].uv = ((i + 0.5 + u / 2) / len(faces), 0.5 + v / 2)
        me.materials.append(m)
        bpy.context.scene.collection.objects.link(D.objects.new("dial", me))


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
