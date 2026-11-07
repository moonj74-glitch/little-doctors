# LD NESv10 — verification of Claude's playtest repairs

Tested build: `claude/nes-demo-playtest-v10` @ `8bfbd14` (parent `vibe/nes-demo-c3452c` @ `ce09478`).
The demo code tested is identical to the commit; only CURRENT_WORK.md changed after the run.

| Check | Result |
|---|---|
| nes-demo-smoke / backup-unit / progress-unit / browser-v151 | 24/24, 77/77, 1055/1055, 17/17 |
| Browser harness (`harness/qa-nes-v8.js`) | 106 rows: **89 PASS, 0 FAIL**, 17 notes (`results.json`, `harness-run.log`) |
| Camera sweep, 216 frames (6 places × 2 cameras × 2 zooms × 9 angles) | **216/216 player visible**, 0 blank wall, 0 camera inside the player (`sweep.txt`). Same analyser on `ce09478`: 142/216 (`sweep-ce09478-same-analyser.txt`) |
| Rendered head width/height | 0.84 on desktop, landscape, 390 and 360 portrait (`head-proportion.txt`) |
| Orthopedics east wall | holding D stops at x = 7.68 (wall at 8); `harness/orthowall.js` |
| HUD focus | after a mouse click on CAM or ▶, Space/Enter open the ECG; `harness/spacefocus.js` |

The analyser was improved for this pass: it now counts the player's scrubs, hair or skin in a box at the centre of the view.
The old version counted only the green scrubs, so it missed a camera looking straight down on the head.
Headless Chromium with software WebGL only. **Not tested:** real iPhone, Safari/WebKit, real GPU or touch hardware, screen readers.
