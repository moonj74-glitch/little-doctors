# Rendered proportions of the player's head (a 0.5 m cube) seen from behind in CAM CLOSE.
# Measures the bounding box of the head (skin #f8c8a0 + hair #402818) nearest the screen centre and reports width/height.
# If pixels are square and the camera is not stretched, the ratio is the same on every screen shape.
#   python3 head-proportion.py head-*.png
import sys
from PIL import Image
SKIN, HAIR = (248, 200, 160), (64, 40, 24)
for f in sys.argv[1:]:
    im = Image.open(f).convert('RGB'); w, h = im.size; px = im.load()
    xs, ys = [], []
    for y in range(int(h * 0.1), int(h * 0.9)):
        for x in range(int(w * 0.3), int(w * 0.7)):
            if px[x, y] in (SKIN, HAIR): xs.append(x); ys.append(y)
    if not xs: print('%-40s no head found' % f); continue
    bw, bh = max(xs) - min(xs) + 1, max(ys) - min(ys) + 1
    print('%-40s head box %4d x %4d px  width/height %.2f' % (f.split('/')[-1], bw, bh, bw / bh))
