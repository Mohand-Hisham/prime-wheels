# traces windows, lights, wheels and trim: python parts.py <car>
import onnxruntime as ort, numpy as np, cv2, sys

exec(open("../spec.py").read())
n = sys.argv[1]
o = ort.SessionOptions()
o.intra_op_num_threads = 1
s = ort.InferenceSession("w/sam_vit_b_01ec64.decoder.onnx", o, providers=["CPUExecutionProvider"])
E = np.load(f"out/{n}-emb.npy")
P = {}
for kind, box, pos, neg in SPEC[n]:
    pts = [p for p in pos + neg]
    xs = [p[0] for p in pts] + ([box[0], box[2]] if box else [])
    c = (min(xs) + max(xs)) / 2
    t = min((0, 1, 2), key=lambda k: abs((0, 700, 1400)[k] + 900 - c))
    ox = (0, 700, 1400)[t]
    k = 1024 / 1800
    C = [((x - ox) * k, y * k) for x, y in pts]
    l = [1] * len(pos) + [0] * len(neg)
    if box:
        C += [((box[0] - ox) * k, box[1] * k), ((box[2] - ox) * k, box[3] * k)]
        l += [2, 3]
    else:
        C += [(0, 0)]
        l += [-1]
    f = dict(
        image_embeddings=E[t],
        point_coords=np.array(C, np.float32)[None],
        point_labels=np.array(l, np.float32)[None],
        mask_input=np.zeros((1, 1, 256, 256), np.float32),
        has_mask_input=np.zeros(1, np.float32),
        orig_im_size=np.array([1024, 1024], np.float32),
    )
    r = dict(
        zip(
            [q.name for q in s.get_outputs()],
            s.run(None, {i.name: f[i.name] for i in s.get_inputs()}),
        )
    )
    b = int(np.argmax(r["iou_predictions"][0]))
    low = r["low_res_masks"][0, b]
    # second pass with its own mask as a hint sharpens the outline
    f["mask_input"] = low[None, None]
    f["has_mask_input"] = np.ones(1, np.float32)
    r = dict(
        zip(
            [q.name for q in s.get_outputs()],
            s.run(None, {i.name: f[i.name] for i in s.get_inputs()}),
        )
    )
    b = int(np.argmax(r["iou_predictions"][0]))
    low = r["low_res_masks"][0, b]
    m = np.full((1800, 3200), -10, np.float32)
    m[:, ox : ox + 1800] = cv2.resize(low, (1800, 1800), interpolation=cv2.INTER_CUBIC)
    P[kind] = np.maximum(P.get(kind, -10), m)
np.savez_compressed(
    f"out/{n}-parts.npz",
    **{k: np.clip(v * 12 + 128, 0, 255).astype(np.uint8) for k, v in P.items()},
)
im = cv2.imread(f"src/{n}-m.png")
v = im.astype(np.float32)
col = dict(
    glass=(255, 160, 0),
    side=(255, 0, 160),
    light=(0, 255, 255),
    wheel=(0, 200, 0),
    trim=(0, 0, 255),
    mirror=(255, 0, 255),
    rim=(255, 255, 0),
    roof=(100, 255, 255),
    stripe=(0, 140, 255),
    bonnet=(120, 255, 120),
    under=(255, 255, 255),
    cal=(0, 0, 120),
)
for q, m in P.items():
    a = (m > 0)[..., None]
    v = np.where(a, v * 0.45 + np.array(col[q]) * 0.55, v)
car = cv2.imread(f"out/{n}-car.png", 0)[..., None] / 255.0
v = v * car + v * (1 - car) * 0.35
cv2.imwrite(
    f"p-{n}.jpg",
    cv2.resize(v.clip(0, 255).astype(np.uint8), (1600, 900), interpolation=cv2.INTER_AREA),
)
