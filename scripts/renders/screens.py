"""Draws the dials and displays for cars whose 3D file leaves them blank."""

import math

from PIL import Image, ImageDraw, ImageFont

WHITE, GREY, DIM, RED = (236, 238, 240), (150, 155, 160), (46, 50, 55), (214, 30, 36)
FACE = (6, 7, 8)


def font(size):
    return ImageFont.load_default(size)


def text(d, at, words, size, fill=WHITE, anchor="mm"):
    d.text(at, words, font=font(size), fill=fill, anchor=anchor)


def dial(d, mid, r, labels, value, red=None, minor=5, size=0.17, sweep=(222, -42)):
    """A round gauge. `value` and `red` are fractions of the scale."""
    x, y = mid

    def at(f, k):
        a = math.radians(sweep[0] + (sweep[1] - sweep[0]) * f)
        return x + r * k * math.cos(a), y - r * k * math.sin(a)

    n = (len(labels) - 1) * minor
    for i in range(n + 1):
        f = i / n
        big = i % minor == 0
        colour = RED if red is not None and f >= red - 1e-6 else WHITE if big else GREY
        d.line([at(f, 0.98), at(f, 0.86 if big else 0.92)], fill=colour, width=max(2, int(r * (0.022 if big else 0.01))))
    for i, words in enumerate(labels):
        text(d, at(i / (len(labels) - 1), 0.71), words, r * size)
    d.line([at(value, -0.02), at(value, 0.84)], fill=RED, width=max(3, int(r * 0.03)))
    d.ellipse([x - r * 0.15, y - r * 0.15, x + r * 0.15, y + r * 0.15], fill=(20, 21, 23), outline=DIM, width=3)


def smooth(size, draw):
    im = Image.new("RGB", (size[0] * 2, size[1] * 2), FACE)
    draw(ImageDraw.Draw(im), size[0] * 2, size[1] * 2)
    return im.resize(size, Image.LANCZOS)


def tachometer(d, w, h):
    r = w * 0.49
    dial(d, (w / 2, h / 2), r, list("012345678"), 0.1, red=0.85)
    text(d, (w / 2, h * 0.3), "1/min x 1000", r * 0.085, GREY)
    text(d, (w / 2, h * 0.79), "0", r * 0.3)
    text(d, (w / 2, h * 0.92), "mph", r * 0.1, GREY)


def speedometer(d, w, h):
    r = h * 0.44
    dial(d, (w * 0.36, h / 2), r, [str(v) for v in range(0, 211, 30)], 0.0, minor=3, size=0.14)
    text(d, (w * 0.36, h * 0.8), "mph", r * 0.13, GREY)
    text(d, (w * 0.8, h * 0.3), "P", h * 0.17)
    text(d, (w * 0.8, h * 0.52), "18.5°C", h * 0.075, GREY)
    text(d, (w * 0.8, h * 0.66), "10:24", h * 0.075, GREY)


def streets(d, x0, y0, x1, y1):
    """A plain navigation map."""
    w, h = x1 - x0, y1 - y0

    def p(x, y):
        return x0 + w * x, y0 + h * y

    d.rectangle([x0, y0, x1, y1], fill=(22, 27, 32))
    d.polygon([p(0, 0), p(0.32, 0), p(0.24, 0.3), p(0.3, 0.6), p(0.17, 1), p(0, 1)], fill=(16, 38, 58))
    d.polygon([p(0.62, 0), p(1, 0), p(1, 0.34), p(0.8, 0.4), p(0.66, 0.22)], fill=(20, 40, 32))
    for line in (
        [(0.38, 0), (0.42, 0.3), (0.4, 0.62), (0.47, 1)],
        [(0.24, 0.3), (0.42, 0.3), (0.7, 0.5), (1, 0.52)],
        [(0.3, 0.6), (0.4, 0.62), (0.72, 0.82), (1, 0.86)],
        [(0.7, 0.5), (0.72, 0.82), (0.68, 1)],
        [(0.85, 0.36), (0.84, 0.51), (0.9, 0.85)],
    ):
        d.line([p(*q) for q in line], fill=(62, 69, 76), width=int(h * 0.018), joint="curve")
    d.line([p(*q) for q in ((0.4, 0.62), (0.42, 0.3), (0.38, 0))], fill=(74, 150, 232), width=int(h * 0.032), joint="curve")
    x, y = p(0.4, 0.62)
    s = h * 0.05
    d.polygon([(x, y - s), (x + s * 0.8, y + s), (x, y + s * 0.5), (x - s * 0.8, y + s)], fill=WHITE)


def trip(d, w, h):
    streets(d, 0, 0, w, h)
    d.rectangle([0, h * 0.8, w, h], fill=FACE)
    text(d, (w * 0.5, h * 0.89), "Range 412 mi", h * 0.075, GREY)


def centre(d, w, h):
    streets(d, w * 0.08, h * 0.1, w * 0.68, h)
    d.rectangle([0, 0, w, h * 0.1], fill=(10, 11, 13))
    text(d, (w * 0.035, h * 0.05), "10:24", h * 0.045, WHITE, "lm")
    text(d, (w * 0.965, h * 0.05), "18.5°C", h * 0.045, GREY, "rm")
    for i in range(5):
        y = h * (0.2 + 0.17 * i)
        d.ellipse([w * 0.026, y - h * 0.035, w * 0.054, y + h * 0.035], outline=RED if i == 1 else GREY, width=5)
    for i, (head, line) in enumerate((("Media", "FM 98.4"), ("Phone", "Not connected"), ("Trip", "36.2 mpg"))):
        y = h * (0.13 + 0.29 * i)
        d.rounded_rectangle([w * 0.7, y, w * 0.98, y + h * 0.26], h * 0.02, fill=(21, 23, 26))
        text(d, (w * 0.72, y + h * 0.07), head, h * 0.045, GREY, "lm")
        text(d, (w * 0.72, y + h * 0.16), line, h * 0.06, WHITE, "lm")


def clock(d, w, h):
    dial(d, (w / 2, h / 2), w * 0.49, ["", "10", "20", "30", "40", "50", "60"], 0.0, sweep=(90, -270))


def tachometer_rs(d, w, h):
    r = w * 0.49
    dial(d, (w / 2, h / 2), r, [str(v) for v in range(11)], 0.08, red=0.9, size=0.15)
    text(d, (w / 2, h * 0.3), "1/min x 1000", r * 0.085, GREY)
    text(d, (w / 2, h * 0.76), "0", r * 0.26)
    text(d, (w / 2, h * 0.89), "mph", r * 0.1, GREY)


def speedometer_round(d, w, h):
    dial(d, (w / 2, h / 2), w * 0.48, [str(v) for v in range(0, 226, 25)], 0.0, size=0.14)
    text(d, (w / 2, h * 0.78), "mph", w * 0.07, GREY)


def trip_round(d, w, h):
    text(d, (w / 2, h * 0.24), "Range", w * 0.08, GREY)
    text(d, (w / 2, h * 0.38), "286 mi", w * 0.14)
    d.line([(w * 0.2, h * 0.5), (w * 0.8, h * 0.5)], fill=DIM, width=4)
    text(d, (w / 2, h * 0.62), "18.5°C", w * 0.1)
    text(d, (w / 2, h * 0.76), "10:24", w * 0.08, GREY)
    d.ellipse([w * 0.02, h * 0.02, w * 0.98, h * 0.98], outline=DIM, width=5)


def centre_tall(d, w, h):
    streets(d, 0, h * 0.13, w, h * 0.84)
    text(d, (w * 0.04, h * 0.065), "10:24", h * 0.06, WHITE, "lm")
    text(d, (w * 0.96, h * 0.065), "18.5°C", h * 0.06, GREY, "rm")
    for i, words in enumerate(("Map", "Media", "Phone", "Car")):
        text(d, (w * (0.125 + 0.25 * i), h * 0.92), words, h * 0.055, WHITE if i == 0 else GREY)


def cluster(d, w, h):
    """The Taycan's curved display: power on the left, speed in the middle, a map on the right."""
    r = h * 0.44
    dial(d, (w * 0.18, h / 2), r, ["0", "25", "50", "75", "100"], 0.0, minor=5, size=0.16)
    text(d, (w * 0.18, h * 0.8), "Power %", r * 0.15, GREY)
    d.ellipse([w * 0.5 - r, h * 0.06, w * 0.5 + r, h * 0.94], outline=DIM, width=6)
    text(d, (w * 0.5, h * 0.44), "0", h * 0.34)
    text(d, (w * 0.5, h * 0.68), "mph", h * 0.09, GREY)
    text(d, (w * 0.5, h * 0.82), "P", h * 0.12)
    streets(d, w * 0.67, h * 0.1, w * 0.97, h * 0.74)
    text(d, (w * 0.82, h * 0.86), "Range 243 mi", h * 0.085, GREY)


def passenger(d, w, h):
    text(d, (w * 0.06, h * 0.2), "Media", h * 0.085, GREY, "lm")
    text(d, (w * 0.06, h * 0.36), "FM 98.4", h * 0.13, WHITE, "lm")
    d.rounded_rectangle([w * 0.06, h * 0.56, w * 0.5, h * 0.575], 4, fill=DIM)
    d.rounded_rectangle([w * 0.06, h * 0.56, w * 0.24, h * 0.575], 4, fill=RED)
    streets(d, w * 0.58, h * 0.1, w * 0.96, h * 0.9)


def climate(d, w, h):
    for i, words in enumerate(("20.5", "20.5")):
        x = w * (0.24 + 0.52 * i)
        d.rounded_rectangle([x - w * 0.19, h * 0.07, x + w * 0.19, h * 0.4], w * 0.03, fill=(18, 20, 23))
        text(d, (x, h * 0.2), words, h * 0.1)
        text(d, (x, h * 0.32), "°C", h * 0.05, GREY)
    for i, words in enumerate(("Seats", "Air", "Vents")):
        text(d, (w * (0.2 + 0.3 * i), h * 0.51), words, h * 0.05, WHITE if i == 1 else GREY)
    d.line([(w * 0.43, h * 0.56), (w * 0.57, h * 0.56)], fill=RED, width=6)
    d.rounded_rectangle([w * 0.05, h * 0.64, w * 0.95, h * 0.94], w * 0.03, fill=(18, 20, 23))
    text(d, (w * 0.5, h * 0.74), "Battery 87%", h * 0.06)
    d.rounded_rectangle([w * 0.12, h * 0.83, w * 0.88, h * 0.86], 8, fill=DIM)
    d.rounded_rectangle([w * 0.12, h * 0.83, w * 0.78, h * 0.86], 8, fill=(74, 178, 110))


# Displays with a round edge.
ROUND = {"tachometer", "tachometer rs", "speedometer round", "trip round", "clock"}
SCREENS = {
    "tachometer rs": ((768, 768), tachometer_rs),
    "speedometer round": ((640, 640), speedometer_round),
    "trip round": ((640, 640), trip_round),
    "centre tall": ((1024, 768), centre_tall),
    "cluster": ((1600, 456), cluster),
    "passenger": ((1200, 424), passenger),
    "climate": ((800, 784), climate),
    "tachometer": ((768, 768), tachometer),
    "speedometer": ((1024, 768), speedometer),
    "trip": ((1024, 768), trip),
    "centre": ((1600, 540), centre),
    "clock": ((384, 384), clock),
}


def screen(name):
    return smooth(*SCREENS[name])
