from PIL import Image
import os, sys, json

F = '/root/Projects/tzk-bday28/frames'
picks = [0, 30, 60, 90, 110, 130, 160, 200, 240, 280, 320, 360, 400, 440, 480, 520, 560, 600, 640, 680, 720, 760, 790, 820, 838]
rows = []
for f in picks:
    p = os.path.join(F, f'{f:04d}.jpg')
    if not os.path.exists(p):
        rows.append((f, 'MISSING', '', ''))
        continue
    im = Image.open(p).convert('RGB').resize((270, 480))
    px = list(im.getdata())
    n = len(px)
    lum = sum(0.2126*r + 0.7152*g + 0.0722*b for r, g, b in px) / n
    bright = sum(1 for r, g, b in px if (r + g + b) / 3 > 200) / n
    # 主色带（金/粉）
    gold = sum(1 for r, g, b in px if r > 140 and g > 100 and b < 120) / n
    rows.append((f, round(lum, 1), round(bright * 100, 1), round(gold * 100, 1)))

print(f"{'frame':>6} {'lum':>6} {'bright%':>8} {'gold%':>6}")
for r in rows:
    print(f"{r[0]:>6} {str(r[1]):>6} {str(r[2]):>8} {str(r[3]):>6}")
