# Scores every camera-sweep screenshot: is the player visible, is the screen blank wall, is the camera inside the player?
# Player = green scrubs #00d800 (chosen on the start screen). Counted only in the middle of the view, where the camera
# always aims (this keeps the small green ECG monitor trace at the edges from counting).
#   python3 sweep-analyse.py <sweep-folder> > sweep.txt
import sys, glob, os, json
from PIL import Image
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
    allwhite = 0; m = 0
    for y in range(60, h, 4):
        for x in range(0, w, 4):
            r, g, b = px[x, y]; m += 1; allwhite += r > 240 and g > 240 and b > 240
    gp, wp, aw = 100 * green / n, 100 * white / n, 100 * allwhite / m
    verdict = 'OK'
    if gp < 0.15: verdict = 'PLAYER-HIDDEN'
    if aw > 85: verdict = 'BLANK-WALL'
    if gp > 35: verdict = 'INSIDE-PLAYER'
    rows.append((os.path.basename(f), round(gp, 2), round(aw, 1), verdict))
bad = [r for r in rows if r[3] != 'OK']
for r in rows: print('%-40s player %6.2f%%  white(screen) %5.1f%%  %s' % r)
print('\nTOTAL %d frames, OK %d, PROBLEM %d' % (len(rows), len(rows) - len(bad), len(bad)))
by = {}
for r in bad: k = r[0].split('-a')[0]; by[k] = by.get(k, 0) + 1
for k in sorted(by): print('  %-36s %d of 9 angles' % (k, by[k]))
json.dump({'frames': rows, 'problems': bad}, open(os.path.join(os.path.dirname(sys.argv[1].rstrip('/')), 'sweep.json'), 'w'), indent=1)
