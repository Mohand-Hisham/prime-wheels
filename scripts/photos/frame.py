# 16:9 frame around each car, from the full-size original
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
exec(open("../cars.py").read())
# crop used on the site (cx,cy,width) and car box inside it, in 1/660 units
S = {
    "porsche-911-gt3": (0.5, 0.5, 1),
    "mclaren-720s": (0.5, 0.5, 1),
    "mercedes-amg-gt-r": (0.5, 0.5, 1),
    "bmw-m5": (0.5, 0.5, 1),
    "audi-rs7": (0.5, 0.55, 1),
    "porsche-718-spyder": (0.5, 0.56, 1),
    "tesla-model-3": (0.55, 0.56, 0.86),
    "volvo-xc60": (0.5, 0.55, 0.9),
    "chevrolet-camaro-ss": (0.5, 0.52, 1),
}
B = {
    "audi-rs7": (52, 155, 600, 350),
    "bmw-m5": (145, 120, 570, 370),
    "chevrolet-camaro-ss": (100, 145, 540, 343),
    "mclaren-720s": (80, 155, 587, 365),
    "mercedes-amg-gt-r": (17, 132, 640, 365),
    "porsche-718-spyder": (60, 143, 595, 363),
    "porsche-911-gt3": (125, 218, 552, 398),
    "tesla-model-3": (195, 200, 578, 370),
    "volvo-xc60": (152, 170, 520, 355),
}
W2 = []
sheet = Image.new("RGB", (1920, 1080))
for k, n in enumerate(CARS):
    im = Image.open(f"src/{n}.jpg").convert("RGB")
    W, H = im.size
    cx, cy, w = S[n]
    cw = W * w
    ch = min(cw / 1.5, H)
    cw = ch * 1.5
    x = min(max(cx * W - cw / 2, 0), W - cw)
    y = min(max(cy * H - ch / 2, 0), H - ch)
    u = cw / 660
    x0, y0, x1, y1 = [v * u for v in B[n]]
    x0 += x
    x1 += x
    y0 += y
    y1 += y
    fw = min((x1 - x0) * 1.3, W)
    fw = max(fw, (y1 - y0) * 1.45 * 16 / 9)
    fw = min(fw, W)
    fh = fw * 9 / 16
    if fh > H:
        fh = H
        fw = fh * 16 / 9
    X = min(max((x0 + x1) / 2 - fw / 2, 0), W - fw)
    Y = min(max((y0 + y1) / 2 - fh * 0.53, 0), H - fh)
    r = im.crop((round(X), round(Y), round(X + fw), round(Y + fh)))
    o = (3200, 1800)
    print(n, "native", r.size)
    r.resize(o, Image.LANCZOS).save(f"src/{n}-m.png", compress_level=1)
    sheet.paste(r.resize((640, 360)), (k % 3 * 640, k // 3 * 360))
sheet.save("frames.png")
