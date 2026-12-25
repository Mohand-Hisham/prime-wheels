from env import *
from places import PLACES, place
from real import load_real, spec_of

REF = math.atan2(-6.25, 4.55)
# name: position, look-at, lens, wheel steer, extra backdrop turn (deg), wall distance
VIEWS = {
    "front": dict(pos=(4.55, -6.25, 1.2), look=(0.12, -0.1, 0.66), lens=53, steer=-0.32),
    "wheel": dict(pos=(3.3, -3.1, 0.62), look=(1.0, -1.36, 0.44), lens=62, steer=-0.1),
    "side": dict(pos=(8.6, 0.0, 1.05), look=(0, 0.0, 0.62), lens=60, steer=0),
    "rear": dict(pos=(4.4, 6.5, 1.4), look=(0.05, 0.12, 0.52), lens=59, steer=0),
    "top": dict(pos=(4.6, -5.9, 5.9), look=(0.0, -0.12, 0.2), lens=57, steer=-0.2),
    "nose": dict(pos=(0, -8.2, 1.05), look=(0, 0, 0.56), lens=74, steer=0),
    "tail": dict(pos=(0, 8.2, 1.15), look=(0, 0, 0.56), lens=74, steer=0),
    "driver": dict(pos=(0.0, -0.40, 0.97), look=(0, -1.0, 0.795), lens=15, steer=0),
    "cabin": dict(pos=(0.42, 0.05, 1.0), look=(-0.02, -1.1, 0.72), lens=19, steer=0),
    "seats": dict(pos=(2.45, -1.55, 1.36), look=(0.16, 0.0, 0.57), lens=45, steer=0),
}
INSIDE = {"driver", "cabin", "seats"}
# The exterior views were set up on the PW One. Longer and shorter cars
# move the camera to match, and tall short cars set `frame` to keep their roof in the picture.
PW_LENGTH = 4.6


def view_of(car_id, view):
    v = VIEWS[view]
    if car_id == "pw-one":
        return v
    spec = spec_of(car_id, view in INSIDE)
    if view in INSIDE:
        return {"steer": 0, **spec["inside"][view]}
    k = spec.get("frame", spec["length"]) / PW_LENGTH
    v = {**v, "pos": tuple(k * c for c in v["pos"]), "look": tuple(k * c for c in v["look"])}
    return {**v, **spec.get("views", {}).get(view, {})}


def emis(name, color, s):
    m = D.materials.new(name)
    N, L = nodes(m)
    out = [n for n in N if n.type == "OUTPUT_MATERIAL"][0]
    e = N.new("ShaderNodeEmission")
    e.inputs[0].default_value = rgba(color)
    e.inputs[1].default_value = s
    L.new(e.outputs[0], out.inputs[0])
    return m


def area(pos, look, size, power, color=(1, 1, 1), cam=False):
    l = D.lights.new("a", "AREA")
    l.shape = "RECTANGLE"
    l.size, l.size_y = size
    l.energy = power
    l.color = color
    o = D.objects.new("a", l)
    bpy.context.scene.collection.objects.link(o)
    o.location = pos
    o.rotation_euler = (Vector(look) - Vector(pos)).to_track_quat("-Z", "Y").to_euler()
    o.visible_camera = cam
    return o


def soften(light, edge=0.42):
    """Fades the light out towards its edges, so its reflection has no hard outline."""
    light.data.use_nodes = True
    tree = light.data.node_tree
    nodes, links = tree.nodes, tree.links
    emission = [n for n in nodes if n.type == "EMISSION"][0]
    geometry = nodes.new("ShaderNodeNewGeometry")
    split = nodes.new("ShaderNodeSeparateXYZ")
    links.new(geometry.outputs["Parametric"], split.inputs[0])
    product = nodes.new("ShaderNodeMath")
    product.operation = "MULTIPLY"
    for i in (0, 1):
        distance = nodes.new("ShaderNodeMath")
        distance.operation = "PINGPONG"
        distance.inputs[1].default_value = 0.5
        links.new(split.outputs[i], distance.inputs[0])
        fade = nodes.new("ShaderNodeMapRange")
        fade.interpolation_type = "SMOOTHERSTEP"
        fade.inputs["From Max"].default_value = edge
        links.new(distance.outputs[0], fade.inputs["Value"])
        links.new(fade.outputs[0], product.inputs[i])
    links.new(product.outputs[0], emission.inputs["Strength"])


def wall_lights(car):
    # warm uplights set in the gaps of the wall
    M = Matrix.Translation((-3.1, 5.3, 0)) @ Matrix.Rotation(math.radians(28), 4, "Z")
    for i in range(-22, 22):
        p = M @ Vector(((i + 0.5) * 0.52, 0.42, 0.12))
        q = M @ Vector(((i + 0.5) * 0.52, 0.5, 3))
        area(p, q, (0.2, 0.3), 16, (1, 0.62, 0.32))
    for i in range(-11, 11):
        p = M @ Vector(((i + 0.5) * 1.04, -0.5, 0.06))
        q = M @ Vector(((i + 0.5) * 1.04, -0.05, 3))
        area(p, q, (0.12, 0.12), 14, (1, 0.66, 0.38))


def lamps(car, on):
    M = car["M"]
    if "spec" in car:
        setp(bsdf(M["Headlight"]), emit=(0.93, 0.97, 1), emits=on * 6)
        setp(bsdf(M["Brakelight"]), emit=(1, 0.02, 0.012), emits=on * 4)
        for name, (colour, power) in car["spec"].get("lamps", {}).items():
            setp(bsdf(M[name]), emit=colour, emits=on * power)
        return
    setp(bsdf(M["Headlight"]), color=(0.01, 0.01, 0.01), emit=(0.93, 0.97, 1), emits=on * 9)
    setp(bsdf(M["Brakelight"]), color=(0.03, 0.001, 0.001), emit=(1, 0.02, 0.012), emits=on * 5)
    setp(bsdf(M["Signallight"]), color=(0.03, 0.004, 0.001), emit=(1, 0.03, 0.01), emits=on * 2)


def inside_light(car, v):
    """Soft light under the roof, like a photographer's panel. The camera and mirrors skip it."""
    spec = car["spec"]
    z = spec["ceiling"]
    for y, power in ((-0.35, 13), (0.55, 13)):
        o = area((0, y, z), (0, y - 0.1, 0), (0.7, 0.5), power * spec.get("fill", 1))
        o.visible_glossy = False
    car["reflect"].default_value = (0.5, 0.5, 0.5, 1)
    car["tint"].default_value = (0.85, 0.88, 0.88, 1)


def build(scene, view, car_id="pw-one", size=(1600, 900)):
    v = view_of(car_id, view)
    real = car_id != "pw-one"
    car = load_real(car_id, v["steer"], view in INSIDE) if real else load_car(v["steer"])
    own = set(D.objects)
    car["scene"] = scene
    if scene in PLACES:
        place(scene, view, v, size)
        lamps(car, 0.35 if scene == "coast" else 1)
        if view in INSIDE:
            inside_light(car, v)
        sharp = view in INSIDE or view == "top"
        camera(v["pos"], v["look"], v["lens"], f=None if sharp else (8 if view == "wheel" else 11))
        return car
    if scene in ("day", "night"):
        courtyard()
    if scene == "day":
        world(S + "spruit_sunrise_1k.hdr", math.radians(40), 0.8)
        sun((0.95, -0.45, 0.62), 5.0)
        lamps(car, 0.35)
    if scene == "night":
        world(S + "moonless_golf_1k.hdr", 0, 1.0)
        wall_lights(car)
        lamps(car, 1)
        area((2.5, -3.5, 4.2), (0, 0, 0.5), (6, 1.6), 190, (0.72, 0.83, 1))
        area((-4, -1, 4.0), (0, 0, 0.4), (5, 1.2), 110, (0.8, 0.88, 1))
    if scene == "studio":
        m = newmat("cyc", color=(0.62, 0.63, 0.64), rough=0.42)
        vs = []
        fs = []
        n = 24
        prof = (
            [(-30, 0), (6, 0)]
            + [
                (6 + 4 * math.sin(t * math.pi / 2 / n), 4 - 4 * math.cos(t * math.pi / 2 / n))
                for t in range(1, n + 1)
            ]
            + [(10, 14)]
        )
        for y, z in prof:
            vs += [(-40, y, z), (40, y, z)]
        for i in range(len(prof) - 1):
            fs.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
        o = meshobj("cyc", vs, fs, m, Matrix.Rotation(REF + math.pi / 2, 4, "Z"))
        [setattr(p, "use_smooth", True) for p in o.data.polygons]
        world(S + "spruit_sunrise_1k.hdr", 0, 0)
        w = bpy.context.scene.world
        bg = [x for x in w.node_tree.nodes if x.type == "BACKGROUND"][0]
        for l in list(bg.inputs[0].links):
            w.node_tree.links.remove(l)
        bg.inputs[0].default_value = (0.8, 0.84, 0.9, 1)
        bg.inputs[1].default_value = 0.35
        if view == "top":
            # The windscreen mirrors this light, and a hard edge would look like a sheet of paper.
            soften(area((0, 0, 5.2), (0, 0, 0), (9, 5.5), 1300))
        else:
            area((0, 0, 5.2), (0, 0, 0), (7.5, 3.4), 620)
        area((6.5, -1.5, 2.6), (0, 0, 0.7), (6, 1.3), 230)
        area((-1.5, -8, 2.4), (0, 0, 0.6), (5, 1.0), 170)
        area((-6, 3, 3), (0, 0, 0.6), (5, 1.2), 170)
        lamps(car, 0.35)
    env = [o for o in D.objects if o not in own]
    az = (
        math.atan2(v["pos"][1], v["pos"][0]) - REF
        if view not in INSIDE
        else (math.radians(150) if view in ("driver", "cabin") or real else 0)
    )
    R = Matrix.Rotation(az, 4, "Z")
    for o in env:
        o.matrix_world = R @ (o.matrix_world if o.matrix_world != Matrix() else o.matrix_basis)
    w = bpy.context.scene.world
    for n in w.node_tree.nodes:
        if n.type == "MAPPING":
            n.inputs["Rotation"].default_value[2] -= az
    if real and view in INSIDE:
        inside_light(car, v)
    elif view == "seats":
        d = D.objects["BodyDoorLColor1"]
        d.matrix_world = (
            Matrix.Translation(d.matrix_world.translation)
            @ Matrix.Rotation(math.radians(66), 4, "Z")
            @ Matrix.Translation(-d.matrix_world.translation)
            @ d.matrix_world
        )
        area((1.9, -1.2, 2.0), (0.1, -0.1, 0.4), (1.6, 0.8), 38)
        area((0, -0.2, 1.03), (0, -0.2, 0), (0.8, 0.8), 5)
    elif view in ("driver", "cabin"):
        area((0, -0.35, 1.06), (0, -0.55, 0), (1.0, 0.5), 26)
        area((0.75, -0.2, 0.9), (0, -1, 0.5), (0.2, 0.5), 11)
        area((-0.75, -0.2, 0.9), (0, -1, 0.5), (0.2, 0.5), 11)
        car["reflect"].default_value = (0.5, 0.5, 0.5, 1)
        car["tint"].default_value = (0.8, 0.84, 0.84, 1)
    camera(
        v["pos"],
        v["look"],
        v["lens"],
        f=None if view in INSIDE or view == "top" else (8 if view == "wheel" else 11),
    )
    return car
