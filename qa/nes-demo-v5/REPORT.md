# LD NESv5 — Second independent QA of Vibe's repaired NES demo (Claude Code)

**QA only.** No prototype code was changed, merged or deployed. Vibe's branch is untouched. This folder is added to the QA-only branch
`claude/qa-nes-demo-v2`, beside the first pass (`qa/nes-demo-v2/`).

## 1. Verified source
| Item | Verified |
|---|---|
| Branch / commit tested | `vibe/nes-demo-c3452c` @ **`108f3bc377a53c72808abcc31cd77d5e9e6d18e7`** (one commit on top of `83beacc`; checked out detached in a separate worktree) |
| Changed vs `83beacc` | `nes-demo.html`, `tests/nes-demo-smoke.js`, `_headers` (new demo hash), `CURRENT_WORK.md` |
| `index.html` + `backup-unit` / `progress-unit` / `browser-v151` | identical to `main` @ `e53df87`; `index.html` MD5 `34077cf60a8c1626d8a2fc87e0fc8444` |
| QA branch | not modified by Vibe (`4e1ae61` was still its head before this pass) |

The repaired source (`nes-demo.html` lines 73–706) and Vibe's `CURRENT_WORK.md` repair list were read before testing.

## 2. Tests actually executed
| Suite (on `108f3bc`) | Result |
|---|---|
| `tests/nes-demo-smoke.js` | **18/18 passed** |
| `tests/backup-unit.js` | **77/77 passed** |
| `tests/progress-unit.js` | **1055/1055 passed** |
| `tests/browser-v151.js` | **17/17 passed** |

**Browser QA: `harness/qa-nes-v5.js`.** Headless Chromium with SwiftShader software WebGL, served with the branch's `_headers` CSP.
- Input is real: keyboard, mouse, HUD clicks and taps, and touch via Chrome DevTools `Input.dispatchTouchEvent`.
- Draw calls are counted by wrapping WebGL draw calls.
- `__NES_DEMO__` is used only to read position, camera and fps.

**Result: 72 rows: 55 PASS, 8 FAIL, 9 measurements/notes** (`RESULTS-TABLE.md`, `results.json`).
- `harness/visibility.py` measures how much of each camera screenshot shows the player (`visibility.txt`).
- **28 screenshots** in `screenshots/`. Every one is a real capture.
- Harness note: on the first run the H5 check falsely failed because it counted the green "♥ 75 bpm" text as part of the trace.
  The check was corrected to skip that text, and all results above come from the corrected rerun. The screenshot confirms the trace.

## 3. Status of every item from the first QA
| Item | Status on `108f3bc` | Evidence |
|---|---|---|
| **H1** distorted image | **PARTLY FIXED.** Desktop (432×270 buffer, scale 2.963×2.963) and phone landscape (584×270, 1.445×1.444) now have square pixels. **Phone portrait is still distorted**: buffer 240×270 shown at 390×844, so pixels are 1.625 wide × 3.126 tall (**1.9× too tall**; v1 was 3.9×). Cause: `fitBuffer()` clamps the width to at least 240 | `21-phone-portrait-camclose`, `20-phone-portrait-camhigh` |
| **H2** camera near walls | **NOT FIXED. The failure has changed.** The camera no longer enters the head; the 1.2 m minimum distance now pushes it **through the wall**. Lobby back wall, camera on the far side: CAM CLOSE is 99.6% blank white; CAM HIGH shows the lobby over the wall with the player hidden. Room corner: **player not visible in either mode** (87% white). Only the normal behind-the-player position works | `16-*`, `18-*`, `visibility.txt` |
| **H3** heads | **FIXED.** All six sides drawn; hair on top and back | `17-wall-test-camera-behind-close`, `02` |
| **H4** walking backwards | **FIXED.** Facing matches travel within 0° for W, D, S and A | results |
| **H5** ECG waveform | **FIXED.** P up, tall upward QRS (with small Q/S dips), T up; P/QRS/T labels over their waves; question wording now "electrical signal that makes the ventricles squeeze" | `10-ecg-trace-done` |
| **H6** input behind activity | **FIXED for movement and restarts.** Arrow keys move 0.000 m; Space, E and Enter don't restart or reopen; Escape closes and returns focus to the view. **But see NEW-1:** keyboard input is now blocked so completely that the card can't be operated by keyboard | results |
| **M1** geometry, NaN, monitor | **FIXED.** Lintels and posts across the doorways, signs on the back walls, plant leaves present, no NaN console error, the monitor faces the room | `05`, `13`, `16-*-high` |
| **M2** camera vs ceiling | **PARTLY FIXED.** CAM CLOSE is now below the ceiling. **CAM HIGH is still about 5.9 m up**, above the 3 m ceiling: ceiling-light slabs float in view and **hide the player** when walking under one (`02`: 0% of the shirt visible) | `02`, `05` |
| **M3** touch targets/overlaps | **PARTLY FIXED.** HUD buttons now ≥ 44×44; minimap clear of the buttons; landscape clean. **Portrait: hint text overlaps the second button row. ECG sensor spots are 23 px on the phone** | `21`, `22-phone-portrait-hud-map`, `23` |
| **M4** Q/E, +/−, pinch | **FIXED.** Q/E rotate; +/− zoom; a two-finger pinch zooms (1.00→1.70) without rotating | results |
| **M5** ECG placement | **MOSTLY FIXED.** Body diagram, decoy chest spot refused with feedback, Next only after the 3 real spots. **NEW-2:** the "Left leg" spot is on the patient's *right* leg | `07`, `08`, `23` |
| **M6** Orthopedics | **FIXED (small).** X-ray viewer card opens. Minor: it cites kidshealth `kids/bones.html` for the lead-shield step, which the main game sources to `parents/xrays.html` | `14-xray-card` |
| **L1** lost taps | **FIXED.** CAM taps register immediately after a joystick move and after a drag (portrait and landscape) | results |
| **L3** start view | **FIXED.** Starts facing the department doors | results |
| **L4** accessibility | **PARTLY FIXED.** Page zoom allowed; dialog role, aria-modal, focus into the card, Escape; reduced motion keeps walking working. **NEW-1** below | results |
| Console/CSP | **Clean.** No errors, no CSP violations in any run | results |

## 4. New defects found in this pass
- **NEW-1 (HIGH, regression): keyboard-only players are locked out.**
  - All buttons, swatches and sensor spots now react only to `pointerup`. The keyboard sends `click`, so Enter/Space do nothing.
  - While a card is open, the window keydown handler calls `preventDefault()` on **every** key except Escape, so **Tab can't move focus**.
  - Verified: Enter/Space on START SHIFT doesn't start the game. Tab inside the card doesn't move. Enter/Space on a focused sensor spot or on Next does nothing.
  - Same test on both commits (`harness/keyboard-regression.js`): on `83beacc`, Enter on START starts the game and Enter on Next advances (`enterStarts: true, enterOnNextAdvances: true`). On `108f3bc`, both are `false`.
  - Mouse and touch players are unaffected.
- **NEW-2 (MEDIUM, teaching content):** the diagram uses the mirror convention for the arms (patient's right arm on the viewer's left, `cx=14`; left arm `cx=106`),
  but puts the **"Left leg" spot on the viewer's left leg** (`cx=48`, leg 40–56), which is the patient's *right* leg. The patient's left leg is the 64–80 one.

## 5. Visual findings
- **Desktop and landscape now look consistent.** The retro pixel look holds: chunky pixels, limited palette, readable rooms, doors and signs. The repaired geometry removed the stray teal slabs and floating signs.
  I still have **not seen Jason's reference art**.
- **Portrait still stretches everything**, including the character: about 1.9× too tall.
- **Character:** CAM CLOSE shows a clear, front/back-correct figure suitable for future clothing work. CAM HIGH keeps the character small, and ceiling lights can cover it.
- **Hospital atmosphere:** unchanged apart from the repairs: two small rooms with a cart each. The walls are still flat white; a top edge was added in the lobby only.

## 6. Performance (headless, software WebGL, capped at 60 fps)
| View | fps | Draw calls / frame | Vertices / frame |
|---|---|---|---|
| Desktop CAM HIGH lobby / CLOSE lobby / HIGH Cardiology | 60 / 60 / 60 | 30.3 / 12 / 12 | ~5.2k / ~4.9k / ~4.9k |
| iPhone-size portrait HIGH / CLOSE | 60 / 60 | 29.1 / 12.4 | ~5.2k / ~5.0k |
| iPhone-size landscape HIGH / CLOSE | 60.3 / 60 | 30.1 / 31 | ~5.2k |

Still very light. Draw calls in CAM HIGH rose from about 16 to about 30 (the six-material heads add calls), which is not a concern at this size.
**Not measured:** real iPhone, real GPU, Safari/WebKit (not installed here).

## 7. Remaining defects, ranked
1. **HIGH: H2** camera hidden behind walls in corners and on the far side of walls (both modes).
2. **HIGH: NEW-1** keyboard-only players can't start or use the cards.
3. **HIGH for an iPhone test: H1 portrait** still about 1.9× stretched.
4. **MEDIUM: NEW-2** "left leg" spot on the patient's right leg.
5. **MEDIUM: M2** CAM HIGH above the ceiling; light panels can hide the player.
6. **MEDIUM: M3 leftovers** portrait hint overlaps the buttons; ECG spots 23 px on phone.
7. **LOW:** X-ray card citation mismatch; any tap or drag-start next to a machine opens its card (L2 from the first pass, not in this repair scope).

## 8. Not tested
- Real iPhone or any real device
- Safari/WebKit
- Real GPU
- Real touch hardware (touch was emulated through Chrome DevTools)
- Screen readers
- Long sessions/memory
- Dark-mode or OS text-size settings

## 9. Readiness
- **Real iPhone testing:** possible now **for touch play in landscape**: joystick, drag, pinch, taps after gestures and the ECG activity all work in emulation.
  Portrait will still look stretched, and the camera can hide the player near walls. A short targeted pass on **H2, H1 portrait, NEW-1, NEW-2 and the CAM HIGH height** would make the iPhone session far more representative.
- **Two-department × three-mission milestone:** **not yet.** H2 and NEW-1 affect every future mission. The new `interactables` array is a good start toward the generic mission system.

## 10. How Jason can open and play it (no deployment)
```
git fetch origin vibe/nes-demo-c3452c
git checkout 108f3bc377a53c72808abcc31cd77d5e9e6d18e7
python3 -m http.server 8000
```
Open `http://localhost:8000/nes-demo.html`, or from an iPhone on the same Wi-Fi `http://<computer-IP>:8000/nes-demo.html` (hold it in landscape).
This simple server does not send the `_headers` security headers, which is fine for play-testing.

**Controls:**
- pick scrubs → START SHIFT (click or tap; the keyboard can't start it, see NEW-1)
- walk with WASD, arrows or the joystick
- rotate with ◀ ▶, Q/E or a one-finger drag
- zoom with − +, the mouse wheel or a pinch
- CAM or C switches camera
- use the ECG (left door) or the X-ray viewer (right door): walk up, then Space/Enter or tap
- Esc closes a card; M map; F fps

Publishing to any public host or an Artifact needs Jason's authorization. **Nothing was deployed.**

## Re-run this QA
```
node harness/qa-nes-v5.js <checkout-of-the-demo> <output-folder>      # Playwright + Chromium
python3 harness/visibility.py <output-folder>/1[678]-*.png
```
