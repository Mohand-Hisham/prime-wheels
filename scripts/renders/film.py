"""The film on the home page: a 911 Turbo S on the coast road.

The road is the same 360° photo as in the pictures. The photo is laid out on the ground and stands
up behind it, so the car can drive through the bend while the camera follows it.

    blender-python film.py <shot> <first> <last> [width]     renders those frames to work/film
"""

import sys

import places
from places import *
from passes import FIN
from real import load_real
from scenes import lamps

FPS = 24
CAR = "porsche-911-turbo-s"
LENGTH = 4.535
WHEELBASE = 2.45
PHOTO, EV, FAR = "red_hill_curve", 0.2, 14
# Metres from the spot where the photo was taken. x is right of the middle of the photo, y is ahead.
# In South Africa cars keep left, so the white line stays on the car's right.
ROAD = [(-3.2, 23.0), (0.5, 20.6), (2.6, 18.9), (4.6, 16.0), (5.8, 12.4), (5.9, 9.2), (5.2, 6.3), (3.8, 4.2)]
ROAD += [(1.8, 2.7), (-0.6, 1.8), (-3.2, 1.4), (-5.8, 1.1), (-8.4, 1.4), (-11.2, 2.3), (-14.9, 4.4), (-19.0, 7.6), (-23, 11)]
# Metres along the road at the first and last frame, and the camera. `lens` goes from first to last.
SHOTS = {
    "arrive": dict(frames=50, road=(7.4, 19.4), eye=(0, 0, 1.65), lens=(75, 40), aim=0.6),
    "beside": dict(frames=36, road=(15.0, 24.0), beside=((2.6, -2.3, 0.55), (0.5, -0.95, 0.5)), lens=(36, 36)),
    "leave": dict(frames=56, road=(31.0, 43.0), eye=(0, 0, 1.65), lens=(32, 66), aim=0.55),
}


def path():
    """The road as a smooth line with a point every centimetre."""
    p = np.array(ROAD, float)
    q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    out = []
    for i in range(1, len(q) - 2):
        a, b, c, d = q[i - 1 : i + 3]
        t = np.linspace(0, 1, 400, endpoint=False)[:, None]
        out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t**2 + (3 * b - a - 3 * c + d) * t**3))
    line = np.concatenate(out)
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(line, axis=0), axis=1))])
    grid = np.arange(0, s[-1], 0.01)
    return np.stack([np.interp(grid, s, line[:, i]) for i in (0, 1)], 1)


LINE = path()


def at(s):
    return LINE[min(max(int(s * 100), 0), len(LINE) - 1)]


def pose(s):
    """Where the car is: both axles follow the road."""
    f, r = at(s + WHEELBASE / 2), at(s - WHEELBASE / 2)
    x, y = (f + r) / 2
    dx, dy = f - r
    ahead = at(s + WHEELBASE / 2 + 0.6) - f
    # From 0 to a full turn. The bend never passes the end of that range, so the blur can't spin the car round.
    heading = math.atan2(dy, dx) % (2 * math.pi)
    steer = math.atan2(ahead[1], ahead[0]) - heading
    # The car's nose points to -y.
    return Vector((x, y, 0)), heading + math.pi / 2, (steer + math.pi) % (2 * math.pi) - math.pi


def photo_image():
    """The whole photo as light, in the layout Blender uses."""
    name = f"{S}places/{PHOTO}_light.exr"
    if not os.path.exists(name):
        from PIL import Image

        c = picture(PHOTO)
        out = np.empty(c.shape, np.float32)
        table = np.arange(256) / 255
        table = np.where(table <= 0.04045, table / 12.92, ((table + 0.055) / 1.055) ** 2.4)
        out[:] = untone(table, EV).astype(np.float32)[c]
        im = D.images.new("light", c.shape[1], c.shape[0], float_buffer=True)
        a = np.ones((*c.shape[:2], 4), np.float32)
        a[..., :3] = out
        im.pixels.foreach_set(a[::-1].ravel())
        s = bpy.context.scene.render.image_settings
        s.file_format, s.color_depth = "OPEN_EXR", "16"
        im.filepath_raw = name
        im.file_format = "OPEN_EXR"
        im.save()
        D.images.remove(im)
    im = D.images.load(name)
    im.colorspace_settings.name = "Non-Color"
    return im


def looked_up(N, L, im):
    """The photo's colour for each point, as seen from where the photo was taken."""
    geo = N.new("ShaderNodeNewGeometry")
    off = N.new("ShaderNodeVectorMath")
    off.operation = "SUBTRACT"
    off.inputs[1].default_value = (0, 0, EYE)
    turn = N.new("ShaderNodeMapping")
    turn.inputs["Rotation"].default_value = (0, 0, math.radians(-90))
    unit_ = N.new("ShaderNodeVectorMath")
    unit_.operation = "NORMALIZE"
    en = N.new("ShaderNodeTexEnvironment")
    en.image = im
    L.new(geo.outputs["Position"], off.inputs[0])
    L.new(off.outputs[0], unit_.inputs[0])
    L.new(unit_.outputs[0], turn.inputs[0])
    L.new(turn.outputs[0], en.inputs[0])
    return en


def surroundings():
    source = (PHOTO, EV, (1, 1, 1))
    hdr = D.images.load(f"{S}places/{PHOTO}.hdr")
    w, h = hdr.size
    a = np.empty(w * h * 4, np.float32)
    hdr.pixels.foreach_get(a)
    a = a.reshape(h, w, 4)[::-1, :, :3]
    gain = float(kept(match, source, a[::8, ::8].copy())[0])
    e = (0.5 - (np.arange(h) + 0.5) / h) * np.pi
    up = e > 0
    solid = (np.pi / h) * (2 * np.pi / w) * np.cos(e[up]) * np.sin(e[up])
    light = (a[up] * solid[:, None, None]).sum((0, 1)) * gain

    world = D.worlds.new("place")
    bpy.context.scene.world = world
    N, L = world.node_tree.nodes, world.node_tree.links
    bg = [q for q in N if q.type == "BACKGROUND"][0]
    tc, mp, en = (N.new(t) for t in ("ShaderNodeTexCoord", "ShaderNodeMapping", "ShaderNodeTexEnvironment"))
    mp.inputs["Rotation"].default_value = (0, 0, math.radians(-90))
    en.image = hdr
    L.new(tc.outputs["Generated"], mp.inputs[0])
    L.new(mp.outputs[0], en.inputs[0])
    L.new(en.outputs[0], bg.inputs[0])
    bg.inputs[1].default_value = gain
    world.cycles.sampling_method = "MANUAL"
    world.cycles.sample_map_resolution = 2048

    im = photo_image()
    # Everything further away than FAR, seen by the camera only.
    m = D.materials.new("scenery")
    N, L = nodes(m)
    out = [q for q in N if q.type == "OUTPUT_MATERIAL"][0]
    glow = N.new("ShaderNodeEmission")
    L.new(looked_up(N, L, im).outputs[0], glow.inputs[0])
    L.new(glow.outputs[0], out.inputs[0])
    bpy.ops.mesh.primitive_uv_sphere_add(segments=256, ring_count=128, radius=60)
    dome = bpy.context.object
    dome.data.materials.append(m)
    for ray in ("diffuse", "glossy", "transmission", "volume_scatter", "shadow"):
        setattr(dome, f"visible_{ray}", False)

    # The road takes the car's shadow. Without a car on it, it looks exactly like the photo.
    m = D.materials.new("road")
    N, L = nodes(m)
    out = [q for q in N if q.type == "OUTPUT_MATERIAL"][0]
    share = N.new("ShaderNodeVectorMath")
    share.operation = "MULTIPLY"
    share.inputs[1].default_value = tuple(np.pi / light)
    diffuse = N.new("ShaderNodeBsdfDiffuse")
    L.new(looked_up(N, L, im).outputs[0], share.inputs[0])
    L.new(share.outputs[0], diffuse.inputs[0])
    clear, mix = N.new("ShaderNodeBsdfTransparent"), N.new("ShaderNodeMixShader")
    near = N.new("ShaderNodeVectorMath")
    near.operation = "LENGTH"
    geo = N.new("ShaderNodeTexCoord")
    L.new(geo.outputs["Object"], near.inputs[0])
    fade = N.new("ShaderNodeMapRange")
    fade.interpolation_type = "SMOOTHSTEP"
    fade.inputs["From Min"].default_value, fade.inputs["From Max"].default_value = 3.6, 5.4
    fade.inputs["To Min"].default_value, fade.inputs["To Max"].default_value = 1, 0
    L.new(near.outputs["Value"], fade.inputs["Value"])
    L.new(fade.outputs[0], mix.inputs[0])
    L.new(clear.outputs[0], mix.inputs[1])
    L.new(diffuse.outputs[0], mix.inputs[2])
    L.new(mix.outputs[0], out.inputs[0])
    r = 5.5
    road = meshobj("road", [(-r, -r, 0), (r, -r, 0), (r, r, 0), (-r, r, 0)], [(0, 1, 2, 3)], m)
    return road, dome


def rolling(car):
    """Gives every wheel two handles: one to steer and one to spin."""
    hubs = {}
    still = {"Caliper"}
    for (end, side), (c, _, radius) in car["hubs"].items():
        steer = D.objects.new(f"steer {end} {side}", None)
        spin = D.objects.new(f"spin {end} {side}", None)
        for o in (steer, spin):
            bpy.context.scene.collection.objects.link(o)
        steer.location = c.tolist()
        spin.parent = steer
        hubs[end, side] = (steer, spin, radius)
    bpy.context.view_layer.update()
    turning = 0
    for o in [o for o in D.objects if o.type == "MESH"]:
        v = world_box(o)
        for (end, side), (c, _, radius) in car["hubs"].items():
            steer, spin, _ = hubs[end, side]
            lo, hi = v
            if (abs((lo + hi) / 2 - c)[1:] < 0.2).all() and abs((lo + hi) / 2 - c)[0] < 0.35 and (hi - lo)[1:].max() < 2.12 * radius:
                M = o.matrix_world.copy()
                names = {s.material.name for s in o.material_slots if s.material}
                o.parent = steer if names & still else spin
                o.matrix_parent_inverse = o.parent.matrix_world.inverted()
                o.matrix_world = M
                turning += 1
    print("parts on the wheels:", turning, flush=True)
    return hubs


def world_box(o):
    v = np.array([(o.matrix_world @ Vector(c))[:] for c in o.bound_box])
    return v.min(0), v.max(0)


def ease(a, b, t):
    return a + (b - a) * t


def main(shot, first, last, width):
    spec = SHOTS[shot]
    car = load_real(CAR, 0)
    hubs = rolling(car)
    root = D.objects.new("car", None)
    bpy.context.scene.collection.objects.link(root)
    for o in list(D.objects):
        if o.parent is None and o is not root:
            M = o.matrix_world.copy()
            o.parent = root
            o.matrix_world = M
    road, dome = surroundings()
    # GT Silver, the paint the car has in the shop.
    setp(bsdf(car["paint"]), color=srgb("#a6a9aa"), metal=0.82, rough=0.33, coat=1, coatr=0.02, spec=0.5)
    setp(car["rim"], **FIN["silver"])
    car["set"]["caliper"](0.0)
    for i in [bsdf(D.materials["Caliper"]).inputs["Base Color"]]:
        i.default_value = rgba(srgb("#e2a900"))
    lamps(car, 1.2)
    cam = camera((0, 0, EYE), (0, 5, 1), spec["lens"][0])

    frames = spec["frames"]
    start, end = spec["road"]
    for f in range(frames + 1):
        t = f / (frames - 1)
        s = ease(start, end, t)
        p, yaw, steer = pose(s)
        root.location, root.rotation_euler = p, (0, 0, yaw)
        root.keyframe_insert("location", frame=f)
        root.keyframe_insert("rotation_euler", frame=f)
        road.location = (p.x, p.y, 0.001)
        road.keyframe_insert("location", frame=f)
        for (axle, _), (st, spin, radius) in hubs.items():
            if axle == "front":
                st.rotation_euler = (0, 0, steer * 0.9)
                st.keyframe_insert("rotation_euler", frame=f)
            spin.rotation_euler = (s / radius, 0, 0)
            spin.keyframe_insert("rotation_euler", frame=f)
        if "beside" in spec:
            M = Matrix.Translation(p) @ Matrix.Rotation(yaw, 4, "Z")
            pos, look = (M @ Vector(v) for v in spec["beside"])
        else:
            pos, look = Vector(spec["eye"]), p + Vector((0, 0, spec["aim"]))
        cam.location = pos
        cam.rotation_mode = "QUATERNION"
        q = (look - pos).to_track_quat("-Z", "Y")
        if f:
            q.make_compatible(before)
        cam.rotation_quaternion = before = q
        cam.data.lens = ease(*spec["lens"], t)
        cam.keyframe_insert("location", frame=f)
        cam.keyframe_insert("rotation_quaternion", frame=f)
        cam.data.keyframe_insert("lens", frame=f)

    setup(width, width * 9 // 16, 24, 0.07)
    sc = bpy.context.scene
    sc.render.fps = FPS
    sc.render.use_motion_blur = True
    sc.render.motion_blur_shutter = 0.5
    sc.render.threads_mode, sc.render.threads = "FIXED", int(os.environ.get("THREADS", 2))
    out = f"{S}film/"
    os.makedirs(out, exist_ok=True)
    for f in range(first, min(last, frames)):
        name = f"{out}{shot}-{f:03d}"
        if os.path.exists(f"{name}.jpg"):
            continue
        sc.frame_set(f)
        save(render(f"{out}tmp-{os.getpid()}"), f"{name}.part.jpg", places.PLACES["coast"]["show"], 95)
        os.rename(f"{name}.part.jpg", f"{name}.jpg")
        print("frame", shot, f, flush=True)


if __name__ == "__main__":
    shot, first, last, *more = sys.argv[1:]
    main(shot, int(first), int(last), int(more[0]) if more else 1280)
