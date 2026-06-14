#!/usr/bin/env python3
"""Compose 5 real stage backgrounds (960x540) from downloaded CC0 art.
Output: public/assets/stages/<id>.png  (school, classroom, mtr, church, tower)
"""
import os
from PIL import Image, ImageDraw, ImageChops, ImageEnhance

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'art-src/stages')
OUT = os.path.join(ROOT, 'public/assets/stages')
os.makedirs(OUT, exist_ok=True)
GW, GH, GROUND = 960, 540, 478

def op(p):
    return Image.open(os.path.join(SRC, p)).convert('RGBA')

def cover(im, W=GW, H=GH):
    s = max(W / im.width, H / im.height)
    nw, nh = int(im.width * s + 0.5), int(im.height * s + 0.5)
    flt = Image.NEAREST if max(im.size) < 520 else Image.LANCZOS
    rim = im.resize((nw, nh), flt)
    x, y = (nw - W) // 2, (nh - H) // 2
    return rim.crop((x, y, x + W, y + H))

def industrial():
    d = 'industrial/parallax-industrial-pack/layers'
    base = None
    for f in ['skill-desc_0003_bg.png', 'skill-desc_0002_far-buildings.png',
              'skill-desc_0001_buildings.png', 'skill-desc_0000_foreground.png']:
        im = op(os.path.join(d, f))
        if base is None:
            base = Image.new('RGBA', im.size, (0, 0, 0, 255))
        base.alpha_composite(im)
    return base

def mult(im, color):
    solid = Image.new('RGB', im.size, color)
    return Image.composite(ImageChops.multiply(im.convert('RGB'), solid).convert('RGBA'), im, im.split()[3])

def topshade(im):
    """Darken toward the top + soft vignette so fighters pop and it reads arcade."""
    ov = Image.new('L', (GW, GH), 0)
    d = ImageDraw.Draw(ov)
    for y in range(GH):
        a = int(120 * max(0, 1 - y / (GH * 0.7)))   # darker at top
        d.line([(0, y), (GW, y)], fill=a)
    dark = Image.new('RGBA', (GW, GH), (0, 0, 6, 255))
    dark.putalpha(ov)
    out = im.copy(); out.alpha_composite(dark)
    return out

FLOORS = {
    'school':    ((120, 78, 40), (86, 54, 26), 'plank'),
    'classroom': ((150, 110, 70), (110, 78, 48), 'plank'),
    'mtr':       ((70, 80, 92), (44, 52, 62), 'tile'),
    'church':    ((96, 88, 72), (64, 58, 46), 'tile'),
    'tower':     ((54, 96, 116), (30, 60, 78), 'tile'),
}

def draw_floor(im, sid):
    light, dark, style = FLOORS[sid]
    d = ImageDraw.Draw(im, 'RGBA')
    d.rectangle([0, GROUND, GW, GH], fill=light + (255,))
    d.rectangle([0, GROUND, GW, GROUND + 5], fill=tuple(min(255, c + 40) for c in light) + (255,))  # top highlight
    d.rectangle([0, GROUND + 5, GW, GH], fill=dark + (90,))  # shade under highlight
    if style == 'plank':
        for x in range(0, GW, 96):
            d.line([(x, GROUND + 8), (x - 36, GH)], fill=dark + (200,), width=2)
    else:
        for x in range(0, GW + 60, 60):
            d.line([(x, GROUND + 8), (x - 24, GH)], fill=dark + (160,), width=2)
        d.line([(0, GROUND + 30), (GW, GROUND + 30)], fill=dark + (120,), width=2)
    # contact shadow band where fighters stand
    sh = Image.new('RGBA', (GW, 26), (0, 0, 0, 0))
    ImageDraw.Draw(sh).ellipse([-40, 0, GW + 40, 40], fill=(0, 0, 0, 70))
    im.alpha_composite(sh, (0, GROUND - 14))

def build(sid, art):
    bg = topshade(cover(art))
    draw_floor(bg, sid)
    bg.convert('RGB').save(os.path.join(OUT, sid + '.png'))
    print('built', sid)

ind = industrial()
build('school',    mult(op('bg3_0.png'), (255, 226, 188)))                 # warm brick = gym/academy
build('classroom', op('classroom4.png'))
build('mtr',       ind.copy())                                             # industrial = subway
build('church',    op('church/gothicvania church files/ENVIRONMENT/backgrounds.png'))
build('tower',     mult(ImageEnhance.Brightness(ind).enhance(0.8), (150, 210, 240)))  # icy boss tower

# contact sheet
ids = ['school', 'classroom', 'mtr', 'church', 'tower']
H = 150
ims = [Image.open(os.path.join(OUT, i + '.png')).resize((int(GW * H / GH), H)) for i in ids]
W = sum(i.width + 6 for i in ims)
sheet = Image.new('RGB', (W, H), (20, 20, 28)); x = 0
for i in ims:
    sheet.paste(i, (x, 0)); x += i.width + 6
sheet.save(os.path.join(OUT, '_preview.png'))
print('preview saved')
