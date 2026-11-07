# LD NESv2 — Independent QA of Vibe's NES demo (Claude Code)

**QA only.** No prototype code was changed, repaired, merged or deployed. Vibe's branch is untouched.
This QA branch (`claude/qa-nes-demo-v2`, from `main` @ `e53df87`) adds only this `qa/nes-demo-v2/` folder.

## 1. Verified source
| Item | Verified value |
|---|---|
| Repository | `moonj74-glitch/little-doctors` |
| Prototype branch | `vibe/nes-demo-c3452c` |
| Commit tested | `83beacc182859c19db12e9b44e589a17f0e5f89b` (matches the brief; checked out detached in a separate worktree) |
| Baseline | `main` @ `e53df874086af227e614b8183922b4013e311145` (matches) |
| Files added by Vibe vs main | `nes-demo.html` (618 lines incl. inlined three.js r158), `tests/nes-demo-smoke.js`, `_headers` (+1 script hash), `CURRENT_WORK.md` |
| `index.html` on Vibe's branch | byte-identical to main, MD5 `34077cf60a8c1626d8a2fc87e0fc8444` |

`CURRENT_WORK.md` and the whole demo script (lines 76–618) were read before testing.

## 2. Tests actually executed
**Required suites, run on Vibe's commit unchanged (Node 22):**

| Suite | Result |
|---|---|
| `node tests/nes-demo-smoke.js` | **15/15 passed** (structure + CSP hash + compile only; no gameplay, as its header says) |
| `node tests/backup-unit.js` | **77/77 passed** |
| `node tests/progress-unit.js` | **1055/1055 passed** |
| `node tests/browser-v151.js` | **17/17 passed** (main game in Chromium under the `_headers` CSP) |

Logs: `qa-*.log` in this folder.

**Browser QA (Playwright 1.x + Chromium, headless, SwiftShader software WebGL).** `nes-demo.html` was served with the branch's exact `_headers`
(CSP, X-Frame-Options, etc.). All gameplay was driven through real input:
- keyboard (`keyboard.down/press`)
- HUD buttons (mouse click, or touch `tap` on phone)
- mouse drag and wheel on the view
- touch joystick and one- and two-finger gestures via Chrome DevTools Protocol `Input.dispatchTouchEvent`

`window.__NES_DEMO__` was used **only to read** position and camera values, never to move, open or complete anything.
Draw calls and vertices were counted by wrapping WebGL `drawArrays` and `drawElements`.

- `harness/qa-nes.js`: **66 rows: 42 PASS, 15 FAIL, 9 measurements** (full table: `RESULTS-TABLE.md`, raw: `results.json`).
- `harness/tapcam2.js`: isolates the lost-tap problem. `harness/charview.js`: character orientation and head views. `harness/keys.js`: advertised keys and pinch.
- 42 screenshots in `screenshots/` (`28-*`/`29-*`: phone CAM CLOSE/HIGH by `harness/phoneclose.js`, taps made after a pause because of L1): real captures of the rendered WebGL canvas, not mockups.

## 3. Gameplay results
| # | Check | Result |
|---|---|---|
| WebGL | Initialises and draws real graphics (480×270 buffer, upscaled pixelated) | PASS: floors, people, desk, equipment render. Screens `01`, `08`, `09` |
| 1 | Character visible in both modes | PASS in open space. **FAIL near walls** (camera collapses into the head, see Bug H2). From behind or the side the **head is invisible** (H3) |
| 2 | Camera follows movement | PASS (keyboard and joystick) |
| 3 | 360° rotation | PASS with ◀ ▶ buttons (18 presses = 361°) and mouse or one-finger drag. **Q/E keys do nothing** (advertised) |
| 4 | Zoom | PASS with − + buttons and mouse wheel, clamped 0.55–1.70. **+/- keys and pinch do nothing** (advertised; a pinch rotates instead) |
| 5 | Switching camera keeps position | PASS (button and C key; position identical) |
| 6 | Walls don't obstruct the camera incorrectly | **FAIL**: with a wall between the player and the desired camera spot, the view fills with the shirt colour in both modes (`19-*`) |
| 7 | Keyboard movement | PASS (WASD and arrows), but the **player faces backwards** while walking (H4) |
| 8 | Touch joystick moves the character | PASS (portrait and landscape; stops when the finger lifts) |
| 9 | Cardiology and Orthopedics reachable | PASS (walked with keys). Orthopedics has **no interaction** (cart and bed only) |
| 10 | Return from both departments | PASS |
| 11 | Staff move or act | PASS: Dr. Ada patrols (minimap dot moved 34 px in 1.5 s); Nurse Kofi's head turns |
| 12 | Minimap shows the player position | PASS (arrow within 1 px of the expected spot) |

**ECG activity (played through its interface)**
| Check | Result |
|---|---|
| Machine interaction opens the right activity | PASS (E, or tap the view near the machine) |
| Electrode placement | Works, but **is not a placement task**: three unlabelled "?" boxes, any order, no body picture, no wrong answer possible |
| Can't skip steps | PASS: Next disabled until 3 stickers; Next disabled while the trace records (3.2 s); Finish disabled until the right answer |
| Waveform displayed correctly | **FAIL (content)**: the QRS is drawn as a **downward dip**, the T wave dips below baseline, and the P/QRS/T labels sit at the top left away from the beat (`13`). The question then calls it "the tall spike" |
| Learning question | PASS: the wrong answer gives feedback and keeps Finish disabled; the right answer enables it |
| Returns to the same hospital spot | PASS (position unchanged after closing) |
| Keyboard robustness | **FAIL**: Space on a sticker **restarts the activity** (0 stickers after Space); pressing **E** inside the card restarts it; **arrow keys move the player behind the open card** (1.92 m) |
| Saves and cases unaffected | PASS: demo writes only `littleDoctors.nesDemo.v1` (`{"shirt","ecg":true}`); `littleDoctors.save.v3` byte-identical before and after; `index.html` unchanged; the unit suites pass |

## 4. Visual findings
I have **not seen Jason's reference artwork**, so I make no claim about matching it.

- **NES feel.** The low-resolution (480×270) nearest-neighbour upscale and the limited flat palette clearly look retro and nothing like the old first-person hospital.
  It reads more like chunky low-poly 3D seen through a pixel filter than NES 2D sprite art:
  - perspective floors and diagonal edges show stair-stepping
  - there is no outline or sprite language
- **Pixel consistency fails on most screens** (H1). The 480×270 picture is stretched to whatever the window is, and the camera aspect never updates:
  - desktop 1280×800: pixels 2.67×2.96 (mild)
  - iPhone portrait 390×844: pixels **0.81 wide × 3.13 tall**, so some columns are dropped and everything is about 4× too thin (`21`, `22`)
  - landscape 844×390: 1.76×1.44
- **Readability:**
  - walls are unlit flat white, so walls, wall tops and the outside merge into one white mass (`01`, `08`)
  - the misrotated teal wall strips run across the lobby in front of both doors (`01`, `26`)
  - room signs float mid-room as red or yellow slabs (`08`, `16`)
  - the plant has no leaves
  - the animated ECG monitor screen faces the wall and is never seen
- **Camera positioning.** Both cameras sit above the 3 m walls and ceiling: HIGH ≈ 8 m, CLOSE ≈ 3.5 m. The building reads as an open dollhouse.
  In CLOSE mode the ceiling light panels float in front of the view as big white slabs (`26`).
- **Character size.** In CAM HIGH the player is about 45×90 px on a 1280×800 desktop (~11% of screen height): too small to show off clothing.
  CAM CLOSE is about 140×275 px (~34%): good for customisation. The character is four boxes with a 16-pixel face.
  Heads exist only as a front face (H3), so customisation of hair or hats would not show from behind.
- **Navigation.** The start view faces the entrance, so W walks away from the departments; you must rotate first.
  The minimap and staff movement are clear.
- **Touch interface:**
  - HUD buttons are 34–51 × 35 px (below the 44 px Apple guideline)
  - ECG sticker spots are 32 px on the phone
  - in portrait the minimap (when on) overlaps the button rows, and the hint text overlaps the joystick (`21`, `23`)

## 5. Performance
| View | fps (headless cap 60) | Draw calls / frame | Vertices / frame |
|---|---|---|---|
| Desktop 1280×800, CAM HIGH lobby | 60 | 16 | ~5,100 |
| Desktop, CAM CLOSE lobby | 60 | 6.3 | ~4,900 |
| Desktop, CAM HIGH Cardiology | 60 | 7 | ~4,900 |
| iPhone-size portrait 390×844 @3x, HIGH / CLOSE | 60 / 60 | 6 / 11.9 | ~4,900 / ~5,000 |
| iPhone-size landscape 844×390 @3x, HIGH / CLOSE | 60 / 60 | 6 / 11.9 | ~4,900 / ~5,000 |

The demo stayed at the 60 fps cap in every view, even with software rendering (no GPU). For context, v1.6's 3D walk measured 13–26 fps in this
same environment earlier this session, with 21–52 draw calls (different counter, same machine). The demo is extremely light; that's mainly the fixed 480×270 buffer.

**Console:** one error on every load: `THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN`. Cause: the plant leaves call `cyl()` with
shifted arguments (`m.cyl(0.16, 0.05, 0.9, PAL.plant, …)`), so a colour string becomes the x coordinate. No CSP violations. No other page errors.
**No blank screens.** No HUD element is off-screen.
**Safari/WebKit: NOT tested.** WebKit isn't installed in this environment, and the environment rules forbid installing other Playwright browsers.
iPhone sizes are **Chromium device emulation**, not a real iPhone.

## 6. Bugs ranked by severity
**High (fix before showing it on an iPhone)**
1. **H1 Stretched picture / inconsistent pixels.** `renderer.setSize(480,270,false)` plus `#view` at 100%×100%, with a fixed `camera.aspect`. Portrait iPhone is about 4× distorted.
2. **H2 Camera collapses into the player's head near walls.** `camClamp()` returns the head position when the first 10% step already touches a wall. The screen fills with shirt colour (both modes).
3. **H3 Heads have only a face side.** The material array holds colour strings (`[PAL.dark, …]`), which three.js skips, so heads are invisible from behind and the sides (player, Kofi, Ada).
4. **H4 Player walks backwards.** `playerYaw = atan2(-dx, -dz)` points the face (+z) opposite to the direction of travel.
5. **H5 ECG trace wrong for teaching.** The QRS dips downward, the T wave is inverted, and the labels are misaligned, yet the question says "tall spike". There is a content-precision note too: QRS is the electrical signal that makes the ventricles squeeze.
6. **H6 Activity input not isolated.**
   - Space on a focused sticker restarts the activity (keyboard users can't use Space).
   - E inside the card restarts it.
   - Arrow keys walk the player behind the open card.

**Medium**
7. **M1 Misrotated or broken geometry:**
   - the teal wainscot strips cross the lobby and doors (and can be walked through)
   - the room-sign panels and door lintels sit perpendicular to their walls
   - the plant leaves have NaN positions
   - the animated monitor faces the wall
8. **M2 Cameras above the ceiling.** In CLOSE mode, ceiling-light slabs block the view and the building reads as a dollhouse.
9. **M3 Touch targets and layout:**
   - HUD buttons are 35 px tall; ECG spots are 32 px
   - the portrait minimap overlaps the buttons
   - the hint text overlaps the joystick
10. **M4 Advertised controls missing.** The hint and `CURRENT_WORK.md` promise Q/E rotation, +/- keys and pinch zoom. None exist, and a pinch rotates the camera.
11. **M5 ECG "electrode placement" isn't a placement task.** Unlabelled boxes, any order, no body picture.
12. **M6 Orthopedics has nothing to do.**

**Low**
13. **L1 Lost taps after a gesture.** In Chromium touch emulation, a HUD tap within about 1 s of a joystick or drag gesture gets `pointerdown` but no `click`, so the button does nothing. After a 1.5 s wait it works. Confirm on a real iPhone; the HUD uses `onclick`.
14. **L2 Drags near the machine open the activity.** Any tap or drag-start on the view within range opens it, so you can't drag-rotate there.
15. **L3 Start view faces away from the departments.**
16. **L4 Accessibility:**
    - `user-scalable=no` blocks page zoom
    - the overlay has no dialog role, focus move or Escape
    - no reduced-motion handling
    - no text alternative for the 3D world beyond an `aria-label`
17. **L5 Unshaded white walls** have no edges (readability).

## 7. Not tested
- Real iPhone or any real phone or tablet
- Safari/WebKit
- Real GPUs: fps above was software rendering, capped at 60
- Real touch hardware: touch was CDP-emulated
- Screen readers
- Long play sessions or memory use
- The ECG card in phone landscape
- Audio: the demo has none

## 8. Can Jason begin real iPhone testing?
**Technically yes**: it loads, runs and moves with touch in emulation. **But the first impression on an iPhone in portrait will be dominated by H1:**
everything about 4× squashed. Add H2, H3 and H4 (camera-in-head near walls, headless characters, walking backwards).
I recommend a short repair pass on **H1–H6** before Jason's iPhone session. If he tests now, use **landscape** (distortion is milder), and note
that taps right after a joystick move may need a second tap.

A real-phone preview needs the page served from somewhere the phone can reach (see 9). **Publishing to a public host or an Artifact needs Jason's
authorization. Nothing was deployed.**

## 9. How Jason can open and play it now (no deployment)
On a computer with the repository:
```
git fetch origin vibe/nes-demo-c3452c
git checkout 83beacc182859c19db12e9b44e589a17f0e5f89b      # or: git checkout vibe/nes-demo-c3452c
python3 -m http.server 8000
```
Then open `http://localhost:8000/nes-demo.html` on that computer. On an iPhone on the **same Wi-Fi**, open
`http://<the computer's local IP>:8000/nes-demo.html`.
This simple server does **not** send the `_headers` security headers. That's fine for play-testing, but it's not the production setup.

**Controls:**
- pick a scrubs colour, then START SHIFT
- walk: WASD or arrows, or the joystick
- rotate: ◀ ▶ buttons, or drag the view (Q/E don't work)
- zoom: − + buttons, or the mouse wheel
- switch camera: CAM or C
- use the ECG: walk up to the machine in Cardiology (left door), then E or tap
- MAP or M shows the minimap; FPS or F shows the frame counter

**Tip:** rotate the camera with ▶ until the doors are ahead before walking.

## 10. Ready for the two-department × three-mission milestone?
**Not yet.** Fix H1–H6 and M1–M2 first: they affect every future mission (camera, characters, input isolation, geometry orientation).
Structurally, the demo has one hard-coded interactable: `nearTarget()` checks only the ECG coordinates, and `openActivity` is ECG-only.
Six missions will need:
- a generic list of interactable objects (position, range, prompt, activity)
- a mission framework with input locked while a card is open
- Orthopedics content

The low-resolution approach performs extremely well and is a sound base for that milestone once these are fixed.
