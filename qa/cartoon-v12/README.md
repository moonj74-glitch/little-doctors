# LD NESv12 — cartoon 3D lobby: browser verification

Build: `claude/cartoon-lobby-v12` @ `ca03b80` (`cartoon-demo.html`; parent `claude/nes-demo-playtest-v10` @ `8bfbd14`).
Headless Chromium with SwiftShader software WebGL, served with `_headers` CSP. **Not** a real iPhone, **not** Safari.

- Suites: cartoon-demo-smoke 19/19, nes-demo-smoke 24/24, backup-unit 77/77, progress-unit 1055/1055, browser-v151 17/17.
- Harness `harness/qa-cartoon.js` (FILE=cartoon-demo.html SAVEKEY=littleDoctors.cartoonDemo.v1): 106 rows, 88 PASS, 1 FAIL, 17 notes.
  The FAIL is a harness constant that looks for the NES green rgb(0,216,0). Keyboard swatch selection was checked separately
  (`harness/kbswatch.js`: 4th swatch selected, saved #2fbf4a).
- Camera sweep (216 frames, `sweep/`):
  - The automatic analyser (`MODE=cartoon`) scores 180 OK.
  - Judged by eye on `flagged-all.png`: about 200 acceptable. About 20 flags are a small but visible player at maximum zoom-out.
  - About 16 frames are genuinely poor: doorways and tight corners with the camera turned into the wall give a steep
    top-down view with the player small or behind a door post.
- Performance (software rendering): 15–25 fps with adaptive resolution, 22–56 draw calls, 108k–175k vertices per frame.
- Milestone screenshots in `milestone/`, at 2× desktop and 3× phone, all from the running game:
  - 01 HIGH lobby
  - 02 CLOSE behind the player
  - 03 player close-up
  - 04 receptionist and counter
  - 05 phone landscape and portrait
  - 06–08 Cardiology and the ECG card
