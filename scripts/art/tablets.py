"""Draws the two stone tablets of the welcome (public/art/tablets).

The corners are square: the Talmud describes the tablets as square blocks
(Bava Batra 14a). Rounded tops come from medieval European art.

pip install playwright opencv-python-headless; npm i @fontsource/frank-ruhl-libre
python3 scripts/art/tablets.py <folder holding node_modules/@fontsource>
"""

import base64
import random
import sys
import tempfile
from pathlib import Path

import cv2
import numpy as np
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
OUT = HERE.parents[1] / "public/art/tablets"
FONT = Path(sys.argv[1]) / "node_modules/@fontsource/frank-ruhl-libre/files"
SCALE = 1.25

# The poster's own brushes: everything before its sky, then leaves and fruit.
source = (HERE / "jerusalem_poster.py").read_text()
brushes = source[: source.index("# ---------------- sky")]
fruit = source[source.index("def leaf(") : source.index("def blossom(")]
exec(brushes + fruit)

STONE, SIDE, CARVED = "#ead9b8", "#b98f5c", "#8a5a30"


def slab_path(x, y, w, h, chips, seed):
    rnd = random.Random(seed)
    corners = [(x, y), (x + w, y), (x + w, y + h), (x, y + h)]
    points = []
    for side in range(4):
        (ax, ay), (bx, by) = corners[side], corners[(side + 1) % 4]
        length = math.hypot(bx - ax, by - ay)
        ux, uy = (bx - ax) / length, (by - ay) / length
        at = 16
        while at < length - 14:
            depth = rnd.uniform(-0.7, 0.9)
            for chip_side, chip_at, chip_wide, chip_deep in chips:
                distance = abs(at - chip_at * length)
                if chip_side == side and distance < chip_wide:
                    depth += chip_deep * (1 - distance / chip_wide)
            points.append((ax + ux * at - uy * depth, ay + uy * at + ux * depth))
            at += rnd.uniform(12, 30)
    return "M" + "L".join(f"{px:.1f},{py:.1f}" for px, py in points) + "Z"


def crack(x, y, angle, length, seed):
    rnd = random.Random(seed)
    path = f"M{x},{y}"
    for _ in range(int(length / 14)):
        angle += rnd.uniform(-0.55, 0.55)
        x += 14 * math.cos(angle)
        y += 14 * math.sin(angle)
        path += f"L{x:.1f},{y:.1f}"
    L(path, "#a87c48", 2.4)
    TL(path, 2.4, -0.5)


def slab(x, y, w, h, chips, cracks, seed):
    face = slab_path(x, y, w, h, chips, seed)
    for step in range(24, 0, -2):
        open_(f'transform="translate({step},{step * 1.25})"')
        P(face, SIDE, ("l", 0, 0, 1, 1, [(0, 0.1), (0.5, -0.1), (1, -0.6)]))
        close()
    P(face, STONE, [("l", 0, 0, 1, 1, [(0, 0.34), (0.4, 0), (1, -0.3)]),
                    ("r", 0.5, 0.5, 0.75, [(0, 0), (0.72, 0), (1, -0.26)])])
    clip(face)
    L(face, "#fbf3e0", 9)
    TL(face, 7, 0.35)
    rnd = random.Random(seed + 1)
    for _ in range(int(w * h / 5200)):
        px, py = rnd.uniform(x + 12, x + w - 12), rnd.uniform(y + 12, y + h - 12)
        r = rnd.uniform(1.2, 3.6)
        P(circ(px, py, r, r * 0.7), "#c9a875")
        TP(circ(px, py, r, r * 0.7), -0.25)
    for _ in range(16):
        py = rnd.uniform(y, y + h)
        a, b = sorted(rnd.uniform(x, x + w) for _ in range(2))
        TL(f"M{a:.0f},{py:.0f}q{(b - a) / 2:.0f},{rnd.uniform(-9, 9):.0f} {b - a:.0f},{rnd.uniform(-5, 5):.0f}", 1.6, rnd.choice((-0.2, 0.3)))
    close()
    for one in cracks:
        crack(*one)


def carve(text, x, y, size, weight=700):
    style = (f'x="{x}" y="{y}" text-anchor="middle" direction="rtl" '
             f'font-family="F" font-weight="{weight}" font-size="{size}"')
    B.append(f'<text {style} fill="#fff6e2" transform="translate(2.2,2.8)">{text}</text>')
    B.append(f'<text {style} fill="{CARVED}">{text}</text>')
    T.append(f'<text {style} fill="#fff" fill-opacity=".3" transform="translate(2.2,2.8)">{text}</text>')
    T.append(f'<text {style} fill="#5c5c5c">{text}</text>')


def branch(x, y, s):
    open_(f'transform="translate({x},{y}) scale({s})"')
    L("M-190,70C-120,40 -60,20 20,-30S130,-120 170,-190", BRANCH, 11)
    for lx, ly, length, angle in ((-150, 52, 96, 160), (-110, 36, 92, -118), (-30, 2, 90, 100),
                                  (60, -52, 100, -150), (110, -100, 96, 10), (150, -160, 92, -120),
                                  (166, -186, 88, -60)):
        leaf(lx, ly, length, angle)
    pom(-58, 74, 66, -14)
    pom(66, 46, 82, 12, True)
    close()


BRANCH = "#4a3140"


def press(flat, tone, alpha):
    """Same hand-printed grain as the hero poster."""
    h, w = tone.shape
    rng = np.random.default_rng(3)

    def noise(sigma):
        n = cv2.GaussianBlur(rng.standard_normal((h, w)).astype(np.float32), (0, 0), sigma)
        return n / n.std()

    gx, gy = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))
    mx, my = gx + noise(9) * 0.6, gy + noise(9) * 0.6
    flat, tone, alpha = (cv2.remap(i, mx, my, cv2.INTER_LINEAR) for i in (flat, tone, alpha))
    g = noise(0.75) * 0.8 + noise(1.5) * 0.6
    g /= g.std()
    speck = 0.5 + 0.5 * np.tanh(g * 0.62)
    stipple = lambda a: np.clip((a * 1.18 - speck * 0.86) / 0.2 + a * 0.55, 0, 1) * np.clip(a * 4, 0, 1)
    b = flat.astype(np.float32)
    t = (tone.astype(np.float32) - 128) / 127
    dark, light = np.clip(-t, 0, 1), np.clip(t, 0, 1)
    b += (b * np.array([0.6, 0.68, 0.76], np.float32) - b) * (stipple(dark) * 0.72 + dark * 0.28)[..., None]
    b += (b * 0.42 + np.array([228, 244, 253], np.float32) * 0.58 - b) * (stipple(light) * 0.6 + light * 0.3)[..., None]
    b += (g * 2.6 + noise(34) * 2.4)[..., None]
    return np.dstack([np.clip(b, 0, 255), alpha]).astype(np.uint8)


def render(name, w, h, draw):
    B.clear(), T.clear(), D.clear()
    draw()
    faces = "".join(
        f"@font-face{{font-family:F;font-weight:{weight};src:url(data:font/woff2;base64,"
        + base64.b64encode((FONT / f"frank-ruhl-libre-hebrew-{weight}-normal.woff2").read_bytes()).decode()
        + ")}" for weight in (500, 700))
    head = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}"><defs>{"".join(D)}</defs>'
    layers = {}
    with tempfile.TemporaryDirectory() as folder, sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": w, "height": h}, device_scale_factor=SCALE)
        for key, body in (("flat", "".join(B)),
                          ("tone", f'<rect width="{w}" height="{h}" fill="#808080"/>' + "".join(T))):
            page.set_content(f"<style>{faces}html,body{{margin:0;background:transparent}}</style>{head}{body}</svg>")
            page.evaluate("document.fonts.ready")
            page.wait_for_timeout(300)
            page.screenshot(path=f"{folder}/{key}.png", omit_background=key == "flat")
            layers[key] = cv2.imread(f"{folder}/{key}.png", cv2.IMREAD_UNCHANGED)
        browser.close()
    alpha = layers["flat"][..., 3]
    # Carry colour out to the soft edge so it never fringes dark.
    solid = layers["flat"][..., :3].copy()
    solid[alpha < 250] = cv2.dilate(np.where(alpha[..., None] >= 250, solid, 0), np.ones((7, 7)))[alpha < 250]
    tone = cv2.cvtColor(layers["tone"][..., :3], cv2.COLOR_BGR2GRAY)
    OUT.mkdir(parents=True, exist_ok=True)
    cv2.imwrite(str(OUT / f"{name}.webp"), press(solid, tone, alpha), [cv2.IMWRITE_WEBP_QUALITY, 82])


def hebrew():
    slab(24, 20, 590, 880, [(0, 0.12, 60, 26), (1, 0.3, 46, 15), (2, 0.95, 70, 24), (3, 0.72, 50, 14)],
         [(596, 296, 2.7, 120, 5), (120, 34, 1.3, 90, 8)], 4)
    carve("שלום", 319, 215, 186)
    carve("ברוכים", 319, 345, 98, 500)
    carve("הבאים", 319, 442, 98, 500)
    carve("עם ישראל חי", 319, 572, 88)
    branch(286, 812, 0.86)


def english():
    slab(24, 20, 720, 880, [(0, 0.9, 64, 26), (1, 0.62, 40, 12), (2, 0.1, 60, 20), (3, 0.2, 44, 14)],
         [(40, 700, -0.4, 90, 12)], 9)


def wide():
    slab(18, 16, 760, 268, [(0, 0.08, 50, 18), (1, 0.4, 30, 10), (2, 0.9, 60, 16)],
         [(700, 30, 1.8, 70, 5)], 6)
    carve("שלום", 548, 146, 132)
    carve("ברוכים הבאים", 548, 236, 66, 500)
    branch(176, 190, 0.66)


render("hebrew", 660, 950, hebrew)
render("english", 780, 950, english)
render("wide", 815, 322, wide)
