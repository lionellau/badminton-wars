#!/usr/bin/env python3
"""Compose 10 visually DISTINCT fighters from the Wulax LPC body/clothes kit
+ Universal-LPC hairstyles (overlaid). Each character gets a different
silhouette via hair/headgear + clothing + colour. Output one 64x64 sheet each.
Frame layout (36): walk(9) slash(6) thrust(8) cast(7) hurt(6).
"""
import os
from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'art-src/lpc/entry/lpc_entry/png')
ULPC = os.path.join(ROOT, 'art-src/ulpc')
OUT = os.path.join(ROOT, 'public/assets/fighters')
os.makedirs(OUT, exist_ok=True)
FRAME = 64

# (anim key, folder, cols, Wulax dir row[east=3, hurt=0])
ANIMS = [('walk', 'walkcycle', 9, 3), ('slash', 'slash', 6, 3),
         ('thrust', 'thrust', 8, 3), ('cast', 'spellcast', 7, 3), ('hurt', 'hurt', 6, 0)]
# matching east-facing row + cols in the classic ULPC full sheet (832x1344)
HAIR_ROW = {'walk': (11, 9), 'slash': (15, 6), 'thrust': (7, 8), 'cast': (3, 7), 'hurt': (20, 6)}

ZORDER = ['BEHIND', 'BODY', 'LEGS', 'FEET', 'TORSO', 'BELT', 'HANDS', 'HEAD', 'WEAPON']
def zkey(fn):
    for i, p in enumerate(ZORDER):
        if fn.startswith(p): return i
    return len(ZORDER)

def body_file(folder):
    for fn in sorted(os.listdir(os.path.join(SRC, folder))):
        if fn.startswith('BODY_') and 'skeleton' not in fn and 'combat' not in fn:
            return fn
    return None

def tint(img, color):
    if not color: return img
    r, g, b, a = img.split()
    lum = Image.merge('RGB', (r, g, b)).convert('L')
    dark = tuple(int(c * 0.25) for c in color)
    light = tuple(min(255, int(c * 0.55 + 140)) for c in color)
    col = ImageOps.colorize(lum, black=dark, white=light, mid=color)
    col.putalpha(a)
    return col

_HAIR_CACHE = {}
def hair_sheet(name):
    if name not in _HAIR_CACHE:
        _HAIR_CACHE[name] = Image.open(os.path.join(ULPC, name)).convert('RGBA')
    return _HAIR_CACHE[name]

def compose_strip(animkey, folder, cols, drow, kit):
    dirp = os.path.join(SRC, folder)
    files = []
    bf = body_file(folder)
    if bf: files.append((bf, False))
    for p in kit['parts']:
        fp = os.path.join(dirp, p)
        if os.path.exists(fp):
            files.append((p, p.startswith('TORSO') or p.startswith('LEGS')))
        else:
            print(f'  [miss] {folder}/{p}')
    w = 'WEAPON_dagger.png' if animkey == 'slash' else (kit.get('thrust_weapon', 'WEAPON_staff.png') if animkey == 'thrust' else None)
    if w and os.path.exists(os.path.join(dirp, w)): files.append((w, False))
    files.sort(key=lambda t: zkey(t[0]))

    base = Image.open(os.path.join(dirp, files[0][0])).convert('RGBA')
    W, H = base.size
    canvas = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for fn, is_outfit in files:
        im = Image.open(os.path.join(dirp, fn)).convert('RGBA')
        if im.size != (W, H):
            tmp = Image.new('RGBA', (W, H), (0, 0, 0, 0)); tmp.paste(im, (0, 0)); im = tmp
        if is_outfit: im = tint(im, kit.get('tint'))
        elif fn.startswith('WEAPON') and kit.get('tint'): im = tint(im, kit['tint'])
        canvas = Image.alpha_composite(canvas, im)
    strip = canvas.crop((0, drow * FRAME, cols * FRAME, drow * FRAME + FRAME))

    # overlay Universal-LPC hairstyle (east-facing row), tinted to the hair colour
    if kit.get('hair'):
        r, hc = HAIR_ROW[animkey]
        hs = hair_sheet(kit['hair']).crop((0, r * FRAME, hc * FRAME, r * FRAME + FRAME))
        if hs.size != strip.size:
            tmp = Image.new('RGBA', strip.size, (0, 0, 0, 0)); tmp.paste(hs, (0, 0)); hs = tmp
        if kit.get('hairColor'): hs = tint(hs, kit['hairColor'])
        strip = strip.copy(); strip.alpha_composite(hs)
    return strip

def build(cid, kit):
    strips = [compose_strip(a, f, c, d, kit) for (a, f, c, d) in ANIMS]
    total = sum(s.width for s in strips)
    sheet = Image.new('RGBA', (total, FRAME), (0, 0, 0, 0))
    x = 0
    for s in strips:
        sheet.paste(s, (x, 0)); x += s.width
    sheet.save(os.path.join(OUT, cid + '.png'))
    return [s.width // FRAME for s in strips]

# distinct designs: hair/headgear + clothing + colour all differ per character
KITS = {
 # heroes (warm) — each a different hairstyle
 'jack':  {'tint': (255, 140, 40),  'hair': 'hair_high_and_tight.png', 'hairColor': (66, 46, 30),
           'parts': ['LEGS_pants_greenish.png', 'FEET_shoes_brown.png', 'BELT_leather.png', 'TORSO_leather_armor_torso.png', 'TORSO_leather_armor_bracers.png']},
 'sun':   {'tint': (235, 60, 50),   'hair': 'afro_male.png', 'hairColor': (24, 20, 24),
           'parts': ['LEGS_pants_greenish.png', 'FEET_shoes_brown.png', 'BELT_leather.png', 'TORSO_leather_armor_shirt_white.png', 'TORSO_leather_armor_shoulders.png']},
 'mei':   {'tint': (240, 200, 60),  'hair': 'hair_high_ponytail.png', 'hairColor': (30, 24, 34),
           'parts': ['LEGS_robe_skirt.png', 'FEET_shoes_brown.png', 'BELT_rope.png', 'TORSO_robe_shirt_brown.png']},
 'tat':   {'tint': (210, 140, 50),  'thrust_weapon': 'WEAPON_spear.png',
           'parts': ['LEGS_plate_armor_pants.png', 'FEET_plate_armor_shoes.png', 'TORSO_plate_armor_torso.png', 'TORSO_plate_armor_arms_shoulders.png', 'HANDS_plate_armor_gloves.png', 'HEAD_leather_armor_hat.png']},
 'coco':  {'tint': (245, 130, 165), 'hair': 'hair_bunches.png', 'hairColor': (150, 90, 60),
           'parts': ['LEGS_robe_skirt.png', 'FEET_shoes_brown.png', 'BELT_rope.png', 'TORSO_leather_armor_shirt_white.png']},
 # villains (cold) — helmets/hoods + one long-haired assassin + a slick tech head
 'mike':  {'tint': (70, 150, 185),  'thrust_weapon': 'WEAPON_spear.png', 'hair': 'helm_horned.png', 'hairColor': (90, 135, 165),
           'parts': ['LEGS_plate_armor_pants.png', 'FEET_plate_armor_shoes.png', 'TORSO_plate_armor_torso.png', 'TORSO_plate_armor_arms_shoulders.png', 'HANDS_plate_armor_gloves.png']},
 'pk':    {'tint': (150, 90, 235),
           'parts': ['LEGS_pants_greenish.png', 'FEET_shoes_brown.png', 'BELT_leather.png', 'TORSO_chain_armor_jacket_purple.png', 'HEAD_chain_armor_hood.png']},
 'wong':  {'tint': (60, 160, 90),   'thrust_weapon': 'WEAPON_spear.png',
           'parts': ['LEGS_plate_armor_pants.png', 'FEET_plate_armor_shoes.png', 'TORSO_chain_armor_torso.png', 'TORSO_leather_armor_shoulders.png', 'HEAD_chain_armor_helmet.png']},
 'ada':   {'tint': (200, 225, 240), 'hair': 'hair_long.png', 'hairColor': (228, 238, 246),
           'parts': ['LEGS_pants_greenish.png', 'FEET_shoes_brown.png', 'BELT_leather.png', 'TORSO_leather_armor_shirt_white.png', 'TORSO_leather_armor_bracers.png']},
 'victor':{'tint': (80, 120, 210),  'hair': 'hair_high_and_tight.png', 'hairColor': (42, 52, 82),
           'parts': ['LEGS_plate_armor_pants.png', 'FEET_plate_armor_shoes.png', 'TORSO_plate_armor_torso.png', 'TORSO_plate_armor_arms_shoulders.png', 'HANDS_plate_armor_gloves.png']},
}

counts = None
for cid, kit in KITS.items():
    counts = build(cid, kit)
    print('built', cid, counts)

import json
order = [a for a, _, _, _ in ANIMS]
layout = {}; idx = 0
for (a, _, c, _), n in zip(ANIMS, counts):
    layout[a] = [idx, n]; idx += n
json.dump({'frame': FRAME, 'total': idx, 'layout': layout}, open(os.path.join(OUT, 'manifest.json'), 'w'), indent=2)
print('manifest', layout)

# montage of idle frames at 4x
ids = list(KITS.keys())
mont = Image.new('RGBA', (len(ids) * FRAME * 4, FRAME * 4), (30, 30, 40, 255))
for i, cid in enumerate(ids):
    sh = Image.open(os.path.join(OUT, cid + '.png'))
    idle = sh.crop((0, 0, FRAME, FRAME)).resize((FRAME * 4, FRAME * 4), Image.NEAREST)
    mont.alpha_composite(idle, (i * FRAME * 4, 0))
mont.convert('RGB').save(os.path.join(OUT, '_preview.png'))
print('preview saved')
