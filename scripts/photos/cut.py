# cuts the whole car out of its photo: python cut.py <car>
import onnxruntime as ort, numpy as np, cv2, sys

n = sys.argv[1]
o = ort.SessionOptions()
o.intra_op_num_threads = 4
o.enable_cpu_mem_arena = False
s = ort.InferenceSession("w/BiRefNet-general-epoch_244.onnx", o, providers=["CPUExecutionProvider"])
im = cv2.imread(f"src/{n}-m.png")[..., ::-1]
h, w = im.shape[:2]
x = cv2.resize(im, (1024, 1024), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
x = (
    ((x - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225])
    .transpose(2, 0, 1)[None]
    .astype(np.float32)
)
y = s.run(None, {s.get_inputs()[0].name: x})[-1][0, 0]
y = 1 / (1 + np.exp(-y))
cv2.imwrite(
    f"out/{n}-car.png",
    (cv2.resize(y, (w, h), interpolation=cv2.INTER_CUBIC).clip(0, 1) * 255).astype(np.uint8),
)
print(n, "ok", flush=True)
