from PIL import Image
import sys

RAMP = ' .:-=+*#%@'
W, H = 46, 62

for f in sys.argv[1:]:
    p = f'/root/Projects/tzk-bday28/frames/{int(f):04d}.jpg'
    im = Image.open(p).convert('L').resize((W, H))
    px = list(im.getdata())
    print(f'--- frame {f}')
    for y in range(H):
        row = px[y * W:(y + 1) * W]
        print(''.join(RAMP[min(9, v * 10 // 256)] for v in row))
