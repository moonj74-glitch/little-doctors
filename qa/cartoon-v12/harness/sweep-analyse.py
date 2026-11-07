# Scores every camera-sweep screenshot: is the player visible, is the screen blank wall, is the camera inside the player?
# Player = green scrubs #00d800 (chosen on the start screen), hair #402818 or skin #f8c8a0, counted only in a small box at
# the centre of the view: the camera always aims at the player's head, so the player is there whenever it is visible.
# (v2 of this script: v1 counted only the green scrubs, which misses a camera that looks straight down on the head.)
#   python3 sweep-analyse.py <sweep-folder> > sweep.txt
import sys, glob, os, json, colorsys
from PIL import Image
MODE = os.environ.get('MODE', 'nes')
def is_player(p):
    if MODE == 'nes': return p in ((0, 216, 0), (64, 40, 24), (248, 200, 160))
    # cartoon build (toon-shaded): saturated scrub green, or the player's dark-brown hair
    h, s, v = colorsys.rgb_to_hsv(p[0]/255, p[1]/255, p[2]/255); h *= 360
    return (95 <= h <= 150 and s > 0.62 and v > 0.25) or (12 <= h <= 40 and s > 0.45 and 0.12 < v < 0.42)
rows = []
for f in sorted(glob.glob(os.path.join(sys.argv[1], '*.png'))):
    im = Image.open(f).convert('RGB'); w, h = im.size; px = im.load()
    x0, x1, y0, y1 = int(w * 0.25), int(w * 0.75), int(h * 0.15), int(h * 0.9)
    green = white = n = 0
    for y in range(y0, y1, 2):
        for x in range(x0, x1, 2):
            r, g, b = px[x, y]; n += 1
            green += (r, g, b) == (0, 216, 0)
            white += r > 240 and g > 240 and b > 240
    cx0, cx1, cy0, cy1 = (int(w * 0.4), int(w * 0.6), int(h * 0.3), int(h * 0.75)) if MODE == 'nes' else (int(w * 0.3), int(w * 0.7), int(h * 0.25), int(h * 0.88))
    pl = c = 0
    for y in range(cy0, cy1, 2):
        for x in range(cx0, cx1, 2):
            c += 1; pl += is_player(px[x, y])
    allwhite = 0; m = 0
    for y in range(60, h, 4):
        for x in range(0, w, 4):
            r, g, b = px[x, y]; m += 1; allwhite += r > 240 and g > 240 and b > 240
    gp, wp, aw, pp = 100 * green / n, 100 * white / n, 100 * allwhite / m, 100 * pl / c
    verdict = 'OK'
    if pp < 0.5: verdict = 'PLAYER-HIDDEN'
    if aw > 85: verdict = 'BLANK-WALL'
    if gp > 35: verdict = 'INSIDE-PLAYER'
    rows.append((os.path.basename(f), round(pp, 2), round(aw, 1), verdict))
bad = [r for r in rows if r[3] != 'OK']
for r in rows: print('%-40s player(centre box) %6.2f%%  white(screen) %5.1f%%  %s' % r)
print('\nTOTAL %d frames, OK %d, PROBLEM %d' % (len(rows), len(rows) - len(bad), len(bad)))
by = {}
for r in bad: k = r[0].split('-a')[0]; by[k] = by.get(k, 0) + 1
for k in sorted(by): print('  %-36s %d of 9 angles' % (k, by[k]))
json.dump({'frames': rows, 'problems': bad}, open(os.path.join(os.path.dirname(sys.argv[1].rstrip('/')), 'sweep.json'), 'w'), indent=1)
