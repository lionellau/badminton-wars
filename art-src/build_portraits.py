#!/usr/bin/env python3
"""Character-select portraits from the real fighter sprites.
Bigger, more imposing busts (Mike Ho = boss, fills the frame). Jack & Mike get
the special dramatic treatment; Mike owns a bold red boss frame.
Output: public/assets/portraits/<id>.png  (160x160)
"""
import os, math
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FIG = os.path.join(ROOT, 'public/assets/fighters')
OUT = os.path.join(ROOT, 'public/assets/portraits')
os.makedirs(OUT, exist_ok=True)
P = 160

ACCENT = {
 'jack': (255, 150, 40), 'sun': (235, 60, 50), 'mei': (240, 200, 60), 'tat': (210, 140, 50), 'coco': (245, 130, 165),
 'mike': (110, 210, 240), 'pk': (150, 90, 235), 'wong': (60, 160, 90), 'ada': (200, 225, 240), 'victor': (80, 120, 210),
}
# select-screen frame colour: Mike = boss red, Sun = orange (not red); others = accent
FRAME = dict(ACCENT); FRAME['mike'] = (255, 48, 48); FRAME['sun'] = (255, 154, 43)
HEROES = {'jack', 'sun', 'mei', 'tat', 'coco'}
SPECIAL = {'jack', 'mike'}

def build(cid):
    sheet = Image.open(os.path.join(FIG, cid + '.png')).convert('RGBA')
    idle = sheet.crop((0, 0, 64, 64))
    bbox = idle.getbbox() or (16, 8, 48, 60)
    x0, y0, x1, y1 = bbox
    special = cid in SPECIAL
    # how much of the body to show + how large to render (Mike fills the frame = imposing)
    if cid == 'mike':
        frac, mul = 0.86, 1.18
    elif special:
        frac, mul = 0.78, 1.04
    else:
        frac, mul = 0.74, 0.96
    bh = int((y1 - y0) * frac)
    cx0 = (x0 + x1) // 2
    half = max(15, (x1 - x0) // 2 + 3)
    bust = idle.crop((max(0, cx0 - half), y0, min(64, cx0 + half), y0 + bh))
    scale = max(1, int((P * mul) / bust.height))
    bust = bust.resize((bust.width * scale, bust.height * scale), Image.NEAREST)

    fc = FRAME[cid]
    bg = Image.new('RGBA', (P, P), (44, 24, 8, 255) if cid in HEROES else (8, 22, 44, 255))
    d = ImageDraw.Draw(bg, 'RGBA')

    if special:
        for i in range(24):
            a = i * math.pi / 12
            d.line([(P / 2, P / 2 - 4), (P / 2 + math.cos(a) * 130, P / 2 - 4 + math.sin(a) * 130)], fill=fc + (26,), width=3)

    glow = [(86, 50), (62, 64), (44, 82)] if special else [(80, 32), (60, 42), (42, 52)]
    for r, alpha in glow:
        d.ellipse([P // 2 - r, P // 2 - r - 6, P // 2 + r, P // 2 + r - 6], fill=fc + (alpha,))

    # bust (clamped to frame; bottom-aligned so big busts fill upward)
    bx = (P - bust.width) // 2
    by = P - bust.height + 6
    bg.alpha_composite(bust, (bx, by))

    d.rectangle([2, 2, P - 3, P - 3], outline=fc + (235,), width=4)
    d.rectangle([6, 6, P - 7, P - 7], outline=(0, 0, 0, 90), width=2)

    if special:
        d.rectangle([0, 0, P - 1, P - 1], outline=fc + (255,), width=2)
        L = 22
        for (cxp, cyp, dx, dy) in [(6, 6, 1, 1), (P - 7, 6, -1, 1), (6, P - 7, 1, -1), (P - 7, P - 7, -1, -1)]:
            d.line([(cxp, cyp), (cxp + dx * L, cyp)], fill=(255, 255, 255, 230), width=3)
            d.line([(cxp, cyp), (cxp, cyp + dy * L)], fill=(255, 255, 255, 230), width=3)
        ex, ey = P // 2, P - 14
        d.polygon([(ex, ey - 9), (ex + 9, ey), (ex, ey + 9), (ex - 9, ey)], fill=fc + (255,), outline=(255, 255, 255, 230))
        d.polygon([(ex, ey - 4), (ex + 4, ey), (ex, ey + 4), (ex - 4, ey)], fill=(255, 255, 255, 230))

    bg.save(os.path.join(OUT, cid + '.png'))
    print('portrait', cid, '(special)' if special else '')

ids = ['jack', 'sun', 'mei', 'tat', 'coco', 'mike', 'pk', 'wong', 'ada', 'victor']
for cid in ids:
    build(cid)

H = 150
ims = [Image.open(os.path.join(OUT, i + '.png')).resize((H, H)) for i in ids]
W = sum(i.width + 6 for i in ims)
s = Image.new('RGB', (W, H), (20, 20, 28)); x = 0
for i in ims:
    s.paste(i.convert('RGB'), (x, 0)); x += i.width + 6
s.save(os.path.join(OUT, '_preview.png'))
print('preview saved')
