# prepares a photo for tracing parts: python enc.py <car>
import onnxruntime as ort, numpy as np, cv2, sys

n = sys.argv[1]
o = ort.SessionOptions()
o.intra_op_num_threads = 4
o.enable_cpu_mem_arena = False
s = ort.InferenceSession("w/sam_vit_b_01ec64.encoder.onnx", o, providers=["CPUExecutionProvider"])
i = s.get_inputs()[0]
if n == list(__import__("ast").literal_eval(open("../cars.py").read().split("=", 1)[1]))[0]:
    print(i.name, i.shape, i.type)
im = cv2.imread(f"src/{n}-m.png")[..., ::-1]
E = []
for x in (0, 700, 1400):
    t = cv2.resize(im[:, x : x + 1800], (1024, 1024), interpolation=cv2.INTER_AREA).astype(
        np.float32
    )
    E.append(s.run(None, {i.name: t if len(i.shape) == 3 else t.transpose(2, 0, 1)[None]})[0])
np.save(f"out/{n}-emb.npy", np.stack(E))
print(n, E[0].shape, flush=True)
