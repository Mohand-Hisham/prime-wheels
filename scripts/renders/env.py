import bpy, math, random, numpy as np
from mathutils import Matrix, Vector
from car import *


def world(hdr, rot=0, strength=1, cam=None):
    w = D.worlds.new("w")
    bpy.context.scene.world = w
    N, L = w.node_tree.nodes, w.node_tree.links
    [n for n in N if n.type == "OUTPUT_WORLD"][0]
    bg = [n for n in N if n.type == "BACKGROUND"][0]
    tc = N.new("ShaderNodeTexCoord")
    mp = N.new("ShaderNodeMapping")
    mp.inputs["Rotation"].default_value = (0, 0, rot)
    e = N.new("ShaderNodeTexEnvironment")
    e.image = D.images.load(hdr)
    L.new(tc.outputs["Generated"], mp.inputs[0])
    L.new(mp.outputs[0], e.inputs[0])
    clamp = N.new("ShaderNodeVectorMath")
    clamp.operation = "MINIMUM"
    clamp.inputs[1].default_value = (6, 6, 6)
    L.new(e.outputs[0], clamp.inputs[0])
    L.new(clamp.outputs[0], bg.inputs[0])
    bg.inputs[1].default_value = strength
    return w


def sun(direction, strength, angle=0.6, color=(1, 0.915, 0.79)):
    l = D.lights.new("sun", "SUN")
    l.energy = strength
    l.angle = math.radians(angle)
    l.color = color
    o = D.objects.new("sun", l)
    bpy.context.scene.collection.objects.link(o)
    o.rotation_euler = Vector(direction).to_track_quat("Z", "Y").to_euler()
    return o


def box(verts, faces, c, s, R=None, bev=0):
    b = len(verts)
    for x in (-1, 1):
        for y in (-1, 1):
            for z in (-1, 1):
                v = Vector((c[0] + x * s[0] / 2, c[1] + y * s[1] / 2, c[2] + z * s[2] / 2))
                verts.append(tuple(v))
    faces.extend(
        [
            tuple(b + i for i in f)
            for f in (
                (0, 1, 3, 2),
                (4, 6, 7, 5),
                (0, 4, 5, 1),
                (2, 3, 7, 6),
                (0, 2, 6, 4),
                (1, 5, 7, 3),
            )
        ]
    )


def meshobj(name, verts, faces, mat, M=None, bevel=0, segments=2):
    me = D.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.materials.append(mat)
    o = D.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    if M:
        o.matrix_world = M
    if bevel:
        m = o.modifiers.new("b", "BEVEL")
        m.width = bevel
        m.segments = segments
        m.limit_method = "NONE"
    return o


def rough_mat(name, c1, c2, scale=6, rough=0.85, bump=0.15, island=0.12):
    m = newmat(name, rough=rough)
    N, L = nodes(m)
    b = bsdf(m)
    geo = N.new("ShaderNodeNewGeometry")
    tc = N.new("ShaderNodeTexCoord")
    ns = N.new("ShaderNodeTexNoise")
    ns.inputs["Scale"].default_value = scale
    ns.inputs["Detail"].default_value = 8
    ns.inputs["Roughness"].default_value = 0.65
    L.new(tc.outputs["Object"], ns.inputs["Vector"])
    r = N.new("ShaderNodeValToRGB")
    r.color_ramp.elements[0].position = 0.3
    r.color_ramp.elements[1].position = 0.7
    r.color_ramp.elements[0].color = rgba(c1)
    r.color_ramp.elements[1].color = rgba(c2)
    L.new(ns.outputs[0], r.inputs[0])
    hv = N.new("ShaderNodeHueSaturation")
    mr = N.new("ShaderNodeMapRange")
    mr.inputs[3].default_value = 1 - island
    mr.inputs[4].default_value = 1 + island
    L.new(geo.outputs["Random Per Island"], mr.inputs[0])
    L.new(mr.outputs[0], hv.inputs["Value"])
    L.new(r.outputs[0], hv.inputs["Color"])
    L.new(hv.outputs[0], b.inputs["Base Color"])
    n2 = N.new("ShaderNodeTexNoise")
    n2.inputs["Scale"].default_value = scale * 9
    n2.inputs["Detail"].default_value = 8
    n2.inputs["Roughness"].default_value = 0.7
    L.new(tc.outputs["Object"], n2.inputs["Vector"])
    bp = N.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = bump
    bp.inputs["Distance"].default_value = 0.01
    L.new(n2.outputs[0], bp.inputs["Height"])
    L.new(bp.outputs[0], b.inputs["Normal"])
    return m


def pavers(ang, mat, joint, W=0.27, H=0.105, ext=13, gap=0.007):
    rng = random.Random(4)
    v = []
    f = []
    rows = int(2 * ext / H)
    for j in range(rows):
        y = -ext + j * H
        x = -ext - rng.random() * W
        while x < ext:
            w = W * rng.choice([0.75, 1, 1, 1.2])
            cx = x + w / 2
            if math.hypot(cx, y) < ext:
                box(v, f, (cx, y, -0.03 + rng.uniform(-0.0018, 0.0018)), (w - gap, H - gap, 0.06))
            x += w
    R = Matrix.Rotation(ang, 4, "Z")
    # There are thousands of these, so rounder edges would cost gigabytes and never show.
    meshobj("pavers", v, f, mat, R, bevel=0.004, segments=1)
    g = 50
    meshobj(
        "joint",
        [(-g, -g, -0.0035), (g, -g, -0.0035), (g, g, -0.0035), (-g, g, -0.0035)],
        [(0, 1, 2, 3)],
        joint,
    )


def finwall(origin, ang, brick, mortar, dark, concrete, n=60, h=3.1, fw=0.26, fd=0.42, pitch=0.52):
    rng = random.Random(7)
    v = []
    f = []
    ch = 0.078
    for i in range(-n // 2, n // 2):
        cx = i * pitch
        for c in range(int(h / ch)):
            z = c * ch + ch / 2

            def j(s):
                return rng.uniform(-s, s)

            if c % 2:
                box(v, f, (cx + j(0.003), j(0.004), z), (fw, fd, ch - 0.007))
            else:
                box(v, f, (cx + j(0.003), -fd / 4 + j(0.004), z), (fw, fd / 2 - 0.006, ch - 0.007))
                box(v, f, (cx, fd / 4, z), (fw, fd / 2 - 0.006, ch - 0.007))
    M = Matrix.Translation(origin) @ Matrix.Rotation(ang, 4, "Z")
    meshobj("fins", v, f, brick, M, bevel=0.004)
    v = []
    f = []
    for i in range(-n // 2, n // 2):
        box(v, f, (i * pitch, 0.02, h / 2), (fw - 0.012, fd - 0.012, h - 0.02))
    meshobj("mortar", v, f, mortar, M)
    L = n * pitch
    v = []
    f = []
    box(v, f, (0, 1.0, h / 2), (L, 0.1, h))
    meshobj("back", v, f, dark, M)
    v = []
    f = []
    k = -n // 2 * pitch
    while k < L / 2:
        box(v, f, (k + 1.2, 0.12, h + 0.14), (2.392, 0.95, 0.28))
        k += 2.4
    meshobj("cap", v, f, concrete, M, bevel=0.008)


def camera(pos, look, lens, shift=(0, 0), f=None):
    c = D.cameras.new("c")
    c.lens = lens
    c.shift_x, c.shift_y = shift
    o = D.objects.new("c", c)
    bpy.context.scene.collection.objects.link(o)
    o.location = pos
    o.rotation_euler = (Vector(look) - Vector(pos)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.camera = o
    if f:
        c.dof.use_dof = True
        c.dof.aperture_fstop = f
        c.dof.focus_distance = (Vector(look) - Vector(pos)).length - 1.2
    return o


def courtyard():
    pav = rough_mat("paver", srgb("#83725e"), srgb("#b8a68e"), 7, 0.75, 0.55, 0.2)
    joint = rough_mat("joint", srgb("#85765f"), srgb("#a29179"), 20, 0.95, 0.4)
    brick = rough_mat("brick", srgb("#b9b3aa"), srgb("#dcd7cf"), 9, 0.8, 0.45, 0.09)
    mort = rough_mat("mortar", srgb("#8d877d"), srgb("#a8a298"), 20, 0.9, 0.4)
    dark = rough_mat("dark", srgb("#4a4844"), srgb("#5c5954"), 4)
    conc = rough_mat("conc", srgb("#b9b5ae"), srgb("#d6d2cb"), 3, 0.8, 0.15, 0.04)
    pavers(math.radians(24), pav, joint)
    finwall((-3.1, 5.3, 0), math.radians(28), brick, mort, dark, conc)


def setup(w=1600, h=900, spp=64, thr=0.02):
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    c = s.cycles
    c.device = "CPU"
    c.samples = spp
    c.use_adaptive_sampling = True
    c.adaptive_threshold = thr
    c.use_denoising = True
    c.denoiser = "OPENIMAGEDENOISE"
    c.denoising_input_passes = "RGB_ALBEDO_NORMAL"
    c.max_bounces = 8
    c.diffuse_bounces = 3
    c.glossy_bounces = 5
    c.transparent_max_bounces = 16
    c.sample_clamp_indirect = 8
    c.caustics_reflective = False
    c.caustics_refractive = False
    s.render.resolution_x = w
    s.render.resolution_y = h
    s.render.resolution_percentage = 100
    s.view_settings.view_transform = "Raw"
    s.render.image_settings.file_format = "OPEN_EXR"
    s.render.image_settings.color_depth = "16"
    s.render.use_persistent_data = True
    s.render.film_transparent = False


def render(path):
    s = bpy.context.scene
    s.render.filepath = path + ".exr"
    bpy.ops.render.render(write_still=True)
    return load(path + ".exr")


def load(p):
    im = D.images.load(p)
    im.colorspace_settings.name = "Non-Color"
    w, h = im.size
    a = np.empty(w * h * 4, np.float32)
    im.pixels.foreach_get(a)
    D.images.remove(im)
    return a.reshape(h, w, 4)[::-1, :, :3].copy()


def tone(x, ev=0):
    # filmic-style curve, per channel and invertible: y=x^c/(x^c+k) with toe
    x = np.maximum(x * 2**ev, 0)
    c = 1.3
    k = 0.42
    y = x**c / (x**c + k)
    return y


def save(a, p, ev=0, q=92):
    from PIL import Image

    y = tone(a, ev)
    y = np.where(y <= 0.0031308, 12.92 * y, 1.055 * np.maximum(y, 1e-9) ** (1 / 2.4) - 0.055)
    Image.fromarray((np.clip(y, 0, 1) * 255 + 0.5).astype(np.uint8)).save(p, quality=q)
