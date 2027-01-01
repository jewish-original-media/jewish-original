"""Draws the share cards (public/og) and app icons from the site's own art.

pip install pillow fonttools; npm i @fontsource/jost @fontsource/libre-baskerville
python3 scripts/art/share_images.py <folder holding node_modules/@fontsource>
"""

import io
import sys
from pathlib import Path

from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
PUBLIC = ROOT / "public"
FONTS = Path(sys.argv[1]) / "node_modules/@fontsource"
W, H = 1200, 630
INK, NAVY, GOLD, SAND = "#1b2047", "#2e3460", "#d59146", "#f6eddd"


def font(path, size):
    data = io.BytesIO()
    ttf = TTFont(FONTS / path)
    ttf.flavor = None
    ttf.save(data)
    data.seek(0)
    return ImageFont.truetype(data, size)


def jost(size):
    return font("jost/files/jost-latin-500-normal.woff", size)


def italic(size):
    return font("libre-baskerville/files/libre-baskerville-latin-400-italic.woff", size)


def fit(path, height):
    image = Image.open(PUBLIC / path).convert("RGBA")
    return image.resize((round(image.width * height / image.height), height), Image.LANCZOS)


def art_card(name, lines, line):
    art = Image.open(PUBLIC / "art/poster-road.jpg").convert("RGB")
    height = round(art.width * H / W)
    art = art.crop((0, art.height - height, art.width, art.height)).resize((W, H), Image.LANCZOS)
    draw = ImageDraw.Draw(art)
    for index, text in enumerate(lines):
        draw.text((56, 44 + index * 76), text, font=jost(80), fill=INK)
    draw.text((60, 76 + len(lines) * 78), line, font=italic(25), fill=INK, spacing=12)
    art.save(PUBLIC / "og" / name, quality=84, progressive=True)


def mark_card(name, mark, mark_height, lines, line, background, pattern=None):
    card = Image.new("RGB", (W, H), background)
    if pattern:
        tile = fit(pattern, 560)
        tile.putalpha(tile.getchannel("A").point(lambda a: a * 3 // 4))
        for x in range(0, W, tile.width):
            for y in range(0, H, tile.height):
                card.paste(tile, (x, y), tile)
    image = fit(mark, mark_height)
    card.paste(image, (290 - image.width // 2, (H - image.height) // 2), image)
    draw = ImageDraw.Draw(card)
    top = (H - (len(lines) * 74 + 100)) // 2
    for index, text in enumerate(lines):
        draw.text((560, top + index * 74), text, font=jost(76), fill=INK)
    draw.text((564, top + len(lines) * 76 + 24), line, font=italic(26), fill=INK, spacing=14)
    card.save(PUBLIC / "og" / name, quality=88, progressive=True)


def icon(size):
    """The J from the logo's gold panel, hanging from its left edge."""
    s = 1024
    image = Image.new("RGB", (s, s), GOLD)
    draw = ImageDraw.Draw(image)
    t = 128
    right, top, turn, radius = 736, 190, 640, 214
    draw.rectangle((0, top, right, top + t), fill=NAVY)
    draw.rectangle((right - t, top, right, turn), fill=NAVY)
    box = (right - 2 * radius, turn - radius, right, turn + radius)
    draw.arc(box, 0, 180, fill=NAVY, width=t)
    return image.resize((size, size), Image.LANCZOS)


(PUBLIC / "og").mkdir(exist_ok=True)
art_card("home.jpg", ["JEWISH", "ORIGINAL", "MEDIA"], "The story of our people,\none day at a time.")
mark_card("history.jpg", "brand/otd-seal.png", 430, ["ON THIS DAY", "IN JEWISH", "HISTORY"],
          "A daily story from\nJewish Original", SAND, "brand/otd-pattern.png")
mark_card("podcasts.jpg", "brand/ttjs-logo.png", 380, ["THE TWO", "TALL JEWS", "SHOW"],
          "With Meyer Grunberg\nand Isaac Simon", "#e6ebf2")
icon(192).save(PUBLIC / "brand/icon-192.png")
icon(512).save(PUBLIC / "brand/icon-512.png")
icon(180).save(ROOT / "src/app/apple-icon.png")
icon(96).save(ROOT / "src/app/icon.png")
icon(256).convert("RGBA").save(ROOT / "src/app/favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
