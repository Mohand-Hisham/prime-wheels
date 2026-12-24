"""Draws the gauge faces of the Mini. The 3D model came with blank ones."""

import math
import os

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
WHITE = (226, 224, 212)
N = 1024


def at(angle, r, c=N / 2):
    """Clockwise from the top, in degrees."""
    a = math.radians(angle)
    return (c + r * N / 2 * math.sin(a), c - r * N / 2 * math.cos(a))


def face(ticks, labels, words, needle, size):
    im = Image.new("RGB", (N, N), (13, 13, 14))
    d = ImageDraw.Draw(im)
    for angle, long in ticks:
        d.line([at(angle, 0.94), at(angle, 0.8 if long else 0.87)], WHITE, 13 if long else 6)
    for angle, text in labels:
        d.text(at(angle, 0.64), text, WHITE, ImageFont.truetype(FONT, size), anchor="mm")
    for y, text, s in words:
        d.text((N / 2, N * y), text, WHITE, ImageFont.truetype(FONT, s), anchor="mm")
    d.polygon([at(needle - 90, 0.035), at(needle, 0.82), at(needle + 90, 0.035)], (232, 226, 206))
    d.ellipse([N * 0.44, N * 0.44, N * 0.56, N * 0.56], (34, 34, 36))
    return im.resize((512, 512), Image.LANCZOS)


speed = face(
    [(-130 + 260 * i / 24, i % 2 == 0) for i in range(25)],
    [(-130 + 260 * i / 12, str(i * 10)) for i in range(0, 13, 2)],
    [(0.34, "MPH", 58)],
    -130,
    96,
)
d = ImageDraw.Draw(speed)
d.rectangle([196, 392, 316, 428], (4, 4, 4), (120, 118, 110), 2)
d.text((256, 410), "04 127", WHITE, ImageFont.truetype(FONT, 25), anchor="mm")
quarters = [(-60 + 30 * i, i % 2 == 0) for i in range(5)]
fuel = face(quarters, [(-60, "E"), (60, "F")], [(0.72, "FUEL", 110)], -5, 170)
water = face(quarters, [(-60, "C"), (60, "H")], [(0.72, "WATER", 110)], -8, 170)

sheet = Image.new("RGB", (1536, 512))
for i, im in enumerate((speed, fuel, water)):
    sheet.paste(im, (i * 512, 0))
sheet.save(os.path.join(HERE, "textures", "mini-dials.png"))
