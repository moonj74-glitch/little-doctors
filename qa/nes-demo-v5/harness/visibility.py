# Measures how much of a screenshot shows the player's green scrubs (#00d800) and how much is near-white (blank wall).
#   python3 visibility.py screenshots/1[678]-*.png
import sys
from PIL import Image
for f in sys.argv[1:]:
    im = Image.open(f).convert('RGB'); w, h = im.size; px = im.load(); n = g = wh = 0
    for y in range(110, h - 150, 4):
        for x in range(160, w, 4):
            r, gg, b = px[x, y]; n += 1
            g += (r, gg, b) == (0, 216, 0); wh += r > 240 and gg > 240 and b > 240
    print(f"{f:50s} player-shirt {100*g/n:5.1f}%  near-white {100*wh/n:5.1f}%")
