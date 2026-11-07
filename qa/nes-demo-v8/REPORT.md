# LD NESv8 — Final independent browser QA of Vibe's NES demo (Claude Code)

**QA only.** No prototype code was changed, merged, published or deployed. Vibe's branch is untouched. Serving model, from the session tool:
`claude-opus-5-5` (configured and last served).

## Decision: READY FOR JASON'S IPHONE TEST (with known issues, below)
No remaining defect prevents a useful first iPhone playtest:
- touch movement, camera, rotation, pinch, both departments, the ECG and X-ray activities, saves and performance all work
- in every ordinary-play position tested, the player stays visible in both cameras

Two significant defects remain, and Jason will probably notice them: the camera can hide the player when rotated toward a nearby wall, and
Orthopedics has a missing outer wall that lets the player walk out of the building. Both are recoverable in play. **I recommend fixing them before
any child playtest**, but they don't block Jason's own first test.

## 1. Source verified
| Item | Verified |
|---|---|
| Tested | `vibe/nes-demo-c3452c` @ **`ce09478d8c62cebc80575708753a9dbcbbb6a1fa`** (one commit on `108f3bc`; detached checkout in a separate worktree) |
| Changed vs `108f3bc` | `nes-demo.html` (+60/−31), `tests/nes-demo-smoke.js` (+7), `_headers` (demo hash), `CURRENT_WORK.md` |
| `main` / `index.html` | `main` still `e53df87`; `index.html` and the 3 main-game tests identical to main; MD5 `34077cf60a8c1626d8a2fc87e0fc8444` |
| Previous QA | `claude/qa-nes-demo-v2` @ `29d031a`, `qa/nes-demo-v5/` (read before testing) |

## 2. Required suites (run on `ce09478`)
| Suite | Result |
|---|---|
| `tests/nes-demo-smoke.js` | **24/24 passed** |
| `tests/backup-unit.js` | **77/77 passed** |
| `tests/progress-unit.js` | **1055/1055 passed** |
| `tests/browser-v151.js` | **17/17 passed** |

## 3. Browser QA
**Setup:** headless Chromium (Playwright) with SwiftShader software WebGL, served with the branch's `_headers` CSP.
- **Input is real:** keyboard, mouse clicks, drag and wheel, HUD buttons, and touch via Chrome DevTools `Input.dispatchTouchEvent`.
- `__NES_DEMO__` is used only to *read* position, camera and fps.
- WebGL draw calls are counted per frame.

**Harness** `harness/qa-nes-v8.js` (extends `qa-nes-v5.js`): **104 rows: 76 PASS, 11 FAIL, 17 measurements/notes** (`RESULTS-TABLE.md`).
It adds:
- a no-mouse keyboard journey
- a **camera-collision sweep**: 6 places × 2 cameras × 2 zooms × 9 angles through 360° = **216 frames** (`sweep/`), scored by `harness/sweep-analyse.py` → `sweep.txt` / `sweep.json`
- a rendered head-proportion check (`harness/head-proportion.py` → `head-proportion.txt`)
- two reproduction scripts (`harness/spacefocus.js`, `harness/orthowall.js`)

**38 screenshots** plus 216 sweep frames, all real captures.

Two FAIL rows are consequences of other defects, not separate failures:
- "Card has dialog semantics and focus moves into it" failed only because the card had to be opened by a mouse click (NEW-3). Opened by keyboard, focus does move into the card (PASS in the keyboard journey).
- "Keyboard Enter on the focused Next button advances" is the same defect as NEW-1b.

### A. Camera collision (H2): improved; **not fixed** when the camera is rotated toward walls
- **Ordinary play: every position is fine.** The player is clearly visible in all normal-play screenshots, both cameras, desktop and phone:
  - start, walking, the department doors, at the ECG, at the X-ray, behind the player at the back wall
  - (`sweep-analyse` on screenshots 01–06, 13, 15, 17, 20–24)
- **Camera inside the head: gone.** 0 of 216 sweep frames.
- **Sweep at wall, corner and doorway spots:** 131 of 216 frames OK; **69 player hidden, 16 blank wall.**
  - Cause: `camClamp` now returns the *farthest point that isn't inside a wall*, but it doesn't check line of sight. When the preferred camera spot lies beyond a wall (outside the building, or in the gap between departments), that spot counts as "free", so the camera sits behind the wall and the wall hides the player.
  - Examples: `sweep/L1-lobby-backwall-close-near-a4.png` (blank white), `sweep/L1-lobby-backwall-high-far-a4.png` (camera behind the back wall), `sweep/L3-cardio-corner-close-far-a5.png` (camera outside the building), `sweep/L5-lobby-front-corner-high-far-a0.png`.
  - Failure rate by place (each over 36 frames):

    | Place | Failed angles |
    |---|---|
    | Lobby back wall | 16 |
    | Cardiology doorway | 5 |
    | Cardiology corner | 19 |
    | Cardiology inner wall | 20 |
    | Lobby front corner | 24 |

    The 6th place (Orthopedics corner) isn't meaningful: the walk there went *through* the missing wall (NEW-4).
- **Reproduce:**
  1. Walk W until you touch the lobby back wall between the two doors.
  2. Press ◀ four times (the camera turns towards the wall).
  3. CAM CLOSE shows a blank white screen; CAM HIGH shows the camera behind the wall.
- **Recovery in play:** rotate back with ◀ ▶ or step away from the wall.
- **Recommended bounded fix:** keep the camera on the player's side. Search from the head outward and stop at the first wall (the original direction), with an always-positive minimum distance. Or test the head→camera segment against each wall box, not only the endpoint. Optionally raise the camera above the 3 m wall top instead of moving it behind a wall.

### B. Keyboard (NEW-1): **mostly fixed**, with two gaps
- **PASS:**
  - Enter on the start screen starts the game.
  - Tab reaches the scrubs swatches and Space picks one.
  - Tab to START SHIFT + Enter starts.
  - Q/E rotate, WASD/arrow keys walk, Space opens ECG and X-ray.
  - Tab + Enter/Space place all 3 sensors.
  - Escape closes cards; the player doesn't move while a card is open.
  - No double activation or restarts.
- **NEW-1b (FAIL):** the card's own buttons still ignore the keyboard: Next, Back, the answers, Finish, Close and the X-ray's Back.
  They listen only for `pointerup`, which keyboards don't send. Focus reaches "Next" with Tab, but Enter does nothing, so **the ECG can't be finished by keyboard alone**.
  Escape still closes cards. Fix: use the same `bindBtn()` (click + touch pointerup) for card buttons.
- **NEW-3 (FAIL, new regression, desktop only):** after clicking any HUD button with the mouse (CAM, ◀, ▶, MAP…), focus stays on that button. Space/Enter next to a machine then *re-press that button* instead of using the machine:
  - after clicking CAM, Space toggles the camera
  - after clicking ▶, Space rotates the view

  `harness/spacefocus.js` reproduces it. Fix: blur HUD buttons after activation, or treat Space/Enter as "use" whenever the focused element is a HUD button and a machine is in range.

### C. iPhone portrait and landscape (H1): **fixed for practical purposes**
| Viewport | Buffer → screen | Pixel scale x / y | Head width/height (rendered) |
|---|---|---|---|
| Desktop 1280×800 | 432×270 | 2.963 / 2.963 (square) | 0.84 |
| Landscape 844×390 | 584×270 | 1.445 / 1.444 (square) | 0.84 |
| Portrait 390×844 | 140×270 | 2.786 / 3.126 (**1.12×** tall) | 0.78 |
| Portrait 360×780 | 140×270 | 2.571 / 2.889 (**1.12×** tall) | 0.78 |

- Portrait went from 3.9× (first pass) to 1.9× (second pass) to 1.12× now.
- The remaining 12% comes from the 140-pixel minimum buffer width. Phones narrower than 0.52:1 (every current iPhone in portrait) are still slightly stretched.
- The rendered head measures about 7% narrower in portrait than on desktop or landscape. Minor and not distracting in the screenshots.
- HUD buttons ≥ 44 px; ECG sensor spots now 52 px on the phone; nothing off-screen; the hint no longer overlaps the joystick or buttons.
- Cosmetic: in portrait, the "ECG machine — Space/Enter or tap to use" prompt covers part of the hint text when standing at the machine (`24`). With the map on, the minimap overlaps the ▶ button row by about 6 px.

### D. ECG accuracy: **fixed**
- The "left leg" spot is now on the patient's anatomical left (viewer's right, `cx=72`, the 64–80 leg), consistent with the arms.
- The decoy chest spot is refused; Next only after the 3 real spots.
- The trace is intact: P up, tall upward QRS, T up, labels aligned.
- A wrong answer is refused with feedback and Finish stays disabled; the right answer enables Finish.
- Completing returns the player to the same spot. The main save is byte-identical.

### E. CAM HIGH (M2): **fixed**
- The ceiling plane and hanging light panels are gone, with wall-mounted light strips instead. Nothing floats over the player: 0% hidden in all ordinary-play HIGH shots.
- HIGH (raised, open-top) and CLOSE (low) remain distinct. Both follow and rotate.

### F. Other checks
| Check | Result |
|---|---|
| Touch joystick (portrait and landscape) | PASS |
| One-finger drag rotates | PASS |
| Two-finger pinch zooms 1.00→1.70 without rotating | PASS |
| Taps right after a gesture register | PASS |
| Cardiology and Orthopedics reachable and returnable | PASS |
| Staff move | PASS |
| X-ray card opens; it now cites `parents/xrays.html` | PASS |
| Main save untouched | PASS |
| No CSP violations, page errors or NaN geometry | PASS |

**NEW-4 (found in this pass; present since `83beacc`, missed by my earlier passes): the Orthopedics room has no east (outer) wall.**
- In the source, both rooms build their "outer side" wall at `R.x1`. For Orthopedics `R.x1 = 0.9` is the *inner* wall, so that wall is built twice and the outer wall at x = 8 never is.
- **Reproduce:** walk into Orthopedics and hold D. The player walks out of the hospital onto empty sky (x = 12.1, `25-ortho-walked-out-east.png`). Walking back works.
- **Fix:** one line, build the outer wall at `R.x2` for Orthopedics (`harness/orthowall.js` reproduces it).

## 4. Performance (same software-rendering setup as the earlier passes; capped at 60 fps)
| View | fps | Draw calls / frame | Vertices / frame |
|---|---|---|---|
| Desktop CAM HIGH lobby / CAM CLOSE lobby / HIGH Cardiology | 60 / 60 / 60 | 31.1 / 12 / 12 | ~5.3k / ~5.0k / ~5.0k |
| Portrait 390×844 HIGH / CLOSE | 60 / 60 | 23.6 / 12.6 | ~5.2k / ~5.0k |
| Portrait 360×780 HIGH / CLOSE | 60 / 60 | 25.7 / 12.3 | ~5.2k / ~5.0k |
| Landscape 844×390 HIGH / CLOSE | 60 / 60 | 32 / 31 | ~5.3k |

Very light. **All of this is Chromium emulation with software rendering.** Not tested:
- a real iPhone or any real device
- Safari/WebKit (not installed in this environment)
- a real GPU or real touch hardware
- screen readers

## 5. Fixed vs remaining
**Fixed and verified in the browser:**
- H1 for practical use (landscape exact; portrait 1.12×)
- H3, H4, H5, H6
- M1; M2 (CAM HIGH)
- M3 (sizes, joystick and hint)
- M4, M5 (including the left-leg side), M6
- L1, L3
- X-ray citation, page zoom, Escape, reduced motion

**Remaining:**

| # | Defect | Severity | Blocks the iPhone test? |
|---|---|---|---|
| 1 | H2 camera hides the player when rotated toward nearby walls or corners | Significant | No: recoverable, fine in ordinary play |
| 2 | NEW-4 Orthopedics east wall missing; you can walk out of the hospital | Significant | No: recoverable, one-line fix |
| 3 | NEW-1b card buttons not keyboard-operable | Moderate | No: desktop only |
| 4 | NEW-3 Space/Enter re-press the last-clicked HUD button | Moderate | No: desktop only |
| 5 | Portrait 12% stretch | Minor | No |
| 6 | Portrait prompt covers the hint | Cosmetic | No |
| 7 | Minimap edge overlaps buttons by ~6 px | Cosmetic | No |

## 6. Jason: run this exact unmerged demo on a Windows PC and play it on an iPhone (no deployment)
1. **Get the files.**
   - While signed in to GitHub, download
     `https://github.com/moonj74-glitch/little-doctors/archive/ce09478d8c62cebc80575708753a9dbcbbb6a1fa.zip` and unzip it.
   - Or with Git: `git clone https://github.com/moonj74-glitch/little-doctors.git`, then `cd little-doctors`, then `git checkout ce09478d8c62cebc80575708753a9dbcbbb6a1fa`.
2. **Python.** If it isn't installed, get it from python.org or the Microsoft Store.
3. **Start the server.** In File Explorer open the unzipped folder (the one containing `nes-demo.html`), click the address bar, type `cmd` and press Enter. Then run:
   `py -m http.server 8000`   (or `python -m http.server 8000`)
   If Windows Firewall asks, allow **Private networks**. Make sure your Wi-Fi is set to a *Private* network in Windows settings.
4. **Find the PC's address.** In a second Command Prompt, run `ipconfig` and note the **IPv4 Address** of your Wi-Fi adapter (e.g. `192.168.1.23`).
5. **Check on the PC first:** open `http://localhost:8000/nes-demo.html`.
6. **On the iPhone** (same Wi-Fi), open Safari: `http://192.168.1.23:8000/nes-demo.html` (your own IPv4).
   - Try portrait and landscape.
   - Tap **FPS** to see the frame rate.
   - Tap a scrubs colour → START SHIFT.
   - Joystick walks; one finger on the view rotates; two-finger pinch zooms; CAM switches camera.
   - Left door = Cardiology (ECG); right door = Orthopedics (X-ray viewer). Tap the view next to a machine to use it.
7. **Known issues to expect:**
   - if the hero disappears near a wall, turn the camera back with ◀ ▶ or step away
   - in Orthopedics, don't walk through the right-hand side: the wall is missing and you can walk out
8. **Stop the server** with Ctrl+C. Nothing is published; the server runs only while that window is open.
   This simple server doesn't send the site's security headers, which is fine for a private playtest.

Publishing to any public host or an Artifact still needs Jason's authorization.

## Re-run this QA
```
node harness/qa-nes-v8.js <demo-checkout> <out>          # Playwright + Chromium
python3 harness/sweep-analyse.py <out>/sweep > sweep.txt
python3 harness/head-proportion.py <out>/head-*.png
node harness/spacefocus.js <demo-checkout>;  node harness/orthowall.js <demo-checkout> <out>
```
