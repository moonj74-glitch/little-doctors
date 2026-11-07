# QA report — Vibe branch `vibe/hospital-improve-c3452c` @ 5ad0e4a

Tested by Claude Code on 2026-11-07 for Jason (LD QA-PREVIEWv1). Nothing in Vibe's branch was changed; this report and its screenshots are on branch `claude/qa-vibe-5ad0e4a`, which starts from Vibe's commit.

Build tested: `index.html` at 5ad0e4a3c58ceb6d0344d87ca015f3ea40f342dd (MD5 c8646d836b8c9834198d02918472e449; unchanged during every run).
Approved baseline for comparison: v1.6 on `main` (e53df87).
Environment: headless Chromium (Playwright) with software WebGL (SwiftShader). Not Safari, not a real phone, not a real GPU. "Phone" means Chromium with iPhone 14 settings.

## Verdict: NOT ready to merge

Two regressions break the visit rules for children, and the existing test suite catches them. The graphics work itself is sound.

## What was actually run

| Check | Result |
|---|---|
| Repo tests: `backup-unit.js` / `progress-unit.js` | 77 / 1,055 passed |
| Repo `browser-v151.js` (served with the real `_headers` CSP) | 17/17 passed: game and 3D hospital run, no CSP violations, no outside requests, save files round-trip, a v1.1.2 save file restores |
| `tests/v15.test.js` (168 checks: 3D hospital, 2D accessibility, saves, codes) | 162/168: the 6 failures are findings 2 and 4 below |
| `tests/v11.test.js` (real v1.0 save into this build, all 36 cases on iPhone light/dark/landscape) | 60/60 passed |
| `tests/v16.test.js` (picture descriptions, Bigger picture) | 41/41 passed |
| `tests/game.test.js` (all 36 cases, progression, keyboard, touch, layouts) | 120/120 passed |
| 3D walk-through script (all 12 departments, all 12 machines, a machine-started visit played to the end, desktop + iPhone 14) | see below |
| Visual comparison with v1.6 (same camera spots) | screenshots below |

No JavaScript errors or blocked resources were recorded in any of these runs.

## Findings

### 1. A machine starts a visit at a late step, and the child still gets the star (must fix)
- Using the X-ray machine opens Milo's visit at step 4 of 5 ("Take the X-ray"). Steps 1–3 (listen to Milo, examine his arm, look at the X-ray pictures) are skipped.
- Played to the end: reward screen "You earned a star!", Milo marked finished, room badge progress counted, follow-up queued. Saved `stepsDone` for Milo is only `[3, 4]`. (Screenshot 09.)
- This bypasses the listen → investigate → explain steps, their questions, and the nurse/doctor step credit for those steps (they stay open on replay).
- Cause: the machine's `action` (in `decorate()`, `MACHINES` block) finds the first `procedure`/`lab` step and calls `startCase(c, idx)`. `startCase`'s second argument is the "resume at saved step" path, and `completeCase()` awards the star to any first finish.
- Fix (no change to CASES, saves or gameplay): the machine must not jump into a visit. Either (a) make it scenery: `say(mk.info)` only; or (b) open the visit the same way the patient does: from step 0, or from `state.activeVisit.step` if that visit was left partway.

### 2. In every room, the machine takes over the first patient (must fix)
- Standing at the first patient in each of the 12 rooms now targets the machine ("Use X-ray machine") instead of "Visit Milo". So Go to → patient → Use also jumps into step 4.
- It also breaks "Take me to a waiting patient" and "Say hi" for that patient (the follow-up news can't be read there).
- v1.6 has none of this (all 36 patients target correctly). The existing suite flags it: v15 checks 10.1 (24/36 patients), 10.5, 11.2, 14.5.
- Cause: the machine's target point is `at: P(5.7, -3.5)`, 1.2 m behind the machine body (`side(4.5, -3.5)`) and next to where the player stands for patient 1. `pickTarget()` picks the closer thing.
- Fix: put `at` on the machine itself, give it a shorter `range`, and move the machine (or patient 1's spot) so the two don't overlap. Then rerun v15.

### 3. Go to → machine faces the wrong way (fix)
- For all 12 machines, Go to leaves you facing away with nothing selected. Turning around selects the machine. Cause: `stand` uses `yaw: r.inward` from `P(6.3, -3.5)`, but the machine is behind that direction. Fix: compute the yaw from the stand spot toward the machine.
- The machine and its screen stand in front of the room's hospital helper (Physio Maya, Lab scientist Ben). Screenshots 07 and 11.

### 4. Heavier drawing (check on a real phone)
- Drawing calls rose from 47 to 55 in the corridor and from 54 to 63 at reception on the phone, still under the 120 limit.
- Measured side by side under the same software graphics: v1.6 drew 12.7 frames a second at reception and 20.3 in the corridor; this build drew 4.3 and 5.0, about 3–4 times slower (shadows plus three extra lights and the heavier material). Below 10 frames a second the game's walking slows down. That is why v15 check 2.5 failed (holding W for 1.2 s moved 0.24 m, where the check needs more than 0.5 m). Check 13.8 failed for the same reason: the resolution tuner recovered to 91% instead of 100% while slow real frames were mixed in. Software graphics can't tell you real phone speed, but a 3–4 times higher cost matters on older phones. Shadows switch off when the game lowers its resolution, which is the right safeguard. A real-phone check is needed.

### 5. Content changes that need Jason (not code bugs)
- Grown-ups' screen: "children about 7–12" changed to "young people about 11–15". The game, its wording and its research are written for 7–12.
- Machines that don't match the room's patients and could frighten young children: a ventilator ("breathes for a patient", Respiratory) and a dialysis machine (Kidney). None of the patients needs one.
- The 12 machine sentences are new child-facing medical claims without a source. The project rule requires a child-health source for each. They are also never shown: the `if(!c) say(mk.info)` branch can't run because every room has 3 patients.

### 6. What works
- The game loads under its real CSP. Vibe's `_headers` hash is correct, and three.js is unchanged.
- All 12 departments are reachable, with all 36 patients in place.
- All 12 machines are visible and can be used (after turning around).
- Shadows, the floor and ceiling textures, ceiling light strips and corridor handrails render. The look is softer and slightly greyer than v1.6 (screenshots 03, 05).
- Saves: the v1.0 save, the v1.1.2 save file and the progress-code checks pass. No save field changed.
- Phone layout: no sideways scrolling in the walk or on the 2D map.

## Screenshots (`qa/vibe-5ad0e4a/`)
01 reception · 02 corridor · 03 corridor, v1.6 left / Vibe right · 04 Respiratory room · 05 Respiratory, v1.6 / Vibe · 06 Cardiology room · 07 X-ray machine (Orthopedics) · 08 ventilator (Respiratory) · 09 reward after a machine-started visit (star after 2 of 5 steps) · 10 phone reception · 11 phone ECG machine · 12 phone 2D map.

## Preview
A private, temporary copy of this exact build (both inline scripts byte-identical; the host adds its own page wrapper) is at https://claude.ai/artifact/CjYow1wv3TypM5i8NLFb4n. Only Jason can open it. It is separate from the live link (still v1.0) and keeps its own saves. In the viewer, "Download game save" does nothing (the host blocks downloads). The progress code works.
