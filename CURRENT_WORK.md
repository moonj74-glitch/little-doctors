# CURRENT_WORK — Little Doctors, Claude independent build (LD ABv1)

**Branch:** `claude/hospital-alternative-v16` — built from approved v1.6 on main (`e53df874086af227e614b8183922b4013e311145`).
**Latest commit:** see `git log -1` on the branch (this file is updated in the same commit as each checkpoint).
**Status:** working milestone, tested in headless Chromium. NOT merged, NOT published, NOT deployed. `main` untouched.
**Version tag shown in game:** `v1.7-claude`.

Built independently: Vibe's branch and the earlier Claude QA branch were not opened, read, merged or used.
Prior familiarity: this session had no memory of earlier sessions. Earlier versions of the game were built by
Claude Code in other sessions (see BUILD-RECEIPT in the v1.6 zip), so the same model family wrote the code being extended.

## What this build adds (and why)

Assessment of v1.6: the learning content is strong, but the 3D walk was decoration. Machines didn't do anything,
rooms looked like boxes, and the only way to learn was the case flow. This build keeps every case untouched and adds a second way to learn:
operating real hospital machines yourself, and meeting the people who use them.

1. **Ten hands-on machine simulations** (one screen each, reachable from the hub *and* the 3D walk):
   vital signs monitor (Reception triage), pulse oximeter (Respiratory), ECG (Cardiology), X-ray (Orthopedics),
   ultrasound (Gastroenterology), MRI (new Imaging room), microscope (Immunology), centrifuge (Endocrinology),
   phoropter / eye-test lenses (Optometry), training AED (Skills Lab).
   Each has a mission with real procedure order that cannot be skipped (e.g. X-ray: line up the beam and step behind the
   screen before exposing; MRI: metal screening and ear protection before scanning; centrifuge: refuses an unbalanced load;
   AED: safety → call for help → ON → pads in the right places → stand clear → shock → CPR tempo).
   Each has *How it works*, an optional *Go deeper* section (more science, aimed at older players), a career card
   (what the professional does, how people train), a teaching-model note, and checked sources.
2. **Career Passport**: 10 careers (nurse, respiratory physiologist, cardiac physiologist, radiographer, radiologist,
   sonographer, biomedical scientist, optometrist, paramedic, biomedical engineer) plus the existing team roles.
   Stamps come from using machines, or (read-only) from roles already met on patient visits in the existing save.
3. **3D hospital**: two new rooms at the end of the corridor (Imaging with a full-size MRI scanner and MRI radiographer
   Noor; Biomedical Engineering workshop with Engineer Priya and the Career Passport board). Every machine has a model in
   its department with a name tag; press E / tap / Go to → opens the simulation; Back returns you to the same spot.
4. **Graphics pass**: detailed hospital beds (wheels, rails, raised head end, headwall with gas outlets and call light,
   bedside monitor, drip stand with pump), animated monitor screens (one shared 512×256 canvas texture, paused with
   reduced motion), tiled ceiling with lit panels, speckled sheet-vinyl floors, wipe-clean lower walls with bumper rails.
   Still merged geometry: machines are baked into room meshes, so they add no draw calls.

## Preserved (verified by tests)
- 36 cases, 12 departments, every step list unchanged (progress-unit 1055 checks).
- Save format unchanged. Machine stamps live in a **separate** key `littleDoctors.explore.v1`; the main save
  `littleDoctors.save.v3`, backup files and progress codes are byte-for-byte unaffected (browser check).
  Limitation: machine stamps are therefore NOT included in backup files / progress codes.
- Machines never award stars, steps or visits, and never touch a case flow.
- Stated age range unchanged ("children about 7–12" on the sources screen). New content was written plainly, with extra
  depth only in the optional "Go deeper" sections. That is not a verified 11–15 adaptation, and the age wording has not been changed.
- CSP kept; `_headers` hashes updated with `tools/update-csp-hashes.js`.

## Files changed
- `index.html` — machines module (data, 10 sims, machine screen, passport, hub card) inserted before the 3D walk section;
  3D additions inside `World` (search `v1.7`); CSS block `/* v1.7 (Claude build)`; two new screens in the markup.
- `_headers` — new script hash.
- `tests/machines-v17.js` — NEW, 85 browser checks.
- `tests/browser-v151.js` — version check now accepts `v1.7-claude` (one line).
- `tools/update-csp-hashes.js` — NEW.
- `docs/screenshots-v17/` — 12 screenshots of this build.
- `CURRENT_WORK.md` — this file.

## Tests actually executed (headless Chromium 1280×800 and 360×740 via Playwright, SwiftShader software WebGL)
- `node tests/backup-unit.js` → 77 passed.
- `node tests/progress-unit.js` → 1055 passed.
- `node tests/browser-v151.js` → 17 passed (served with `_headers` CSP).
- `node tests/machines-v17.js` → 85 passed (served with `_headers` CSP). Covers: each machine played to completion through
  its real controls; 11 "can't skip this step" checks; heading focus; text descriptions on every picture; separate save;
  main save unchanged; passport; sources; damaged explore save; **a full patient visit (Leo) played step by step in the
  browser with all 4 steps credited**; 3D: 16 rooms, 36 patients present, each patient (not a machine) targeted from its
  spot, each machine targeted from its spot, use/return; phone layout (no sideways scroll, buttons ≥ 40 px); no CSP
  violations; no page errors.
- Screenshots taken by script: `docs/screenshots-v17/` (12 images, desktop and phone).
- NOT tested: Safari/WebKit, real phones or tablets, real GPUs, real screen readers, a child playtest, clinician review.
  The patient-visit check uses scripted DOM clicks, not a human.

## Performance
Same scripted walk on both builds, same machine, headless Chromium with **SwiftShader software WebGL** (no GPU), two runs each.
The resolution tuner hit its 60% floor in every segment on both builds, so pixel counts match. Real GPUs will be much faster in
absolute terms; only the *relative* difference means anything here. Script: walk 4 s from Reception, 4 s along the corridor, 3 s in Cardiology.

| Segment | v1.6 fps (desktop / phone) | v1.7-claude fps (desktop / phone) | v1.6 → v1.7 triangles (desktop) | draw calls (desktop) |
|---|---|---|---|---|
| Reception → corridor | 14.0–14.1 / 17.5 | 10.5–11.1 / 12.4–13.3 | 37–38k → 48k | 49–52 → 57–58 |
| Corridor walk | 18.4–18.5 / 24.4–25.8 | 14.5–15.0 / 19.3–19.8 | 35k → 43k | 45 → 49–50 |
| Inside Cardiology | 25.4–26.1 / 25.1–25.4 | 22.2–22.8 / 20.8–21.8 | 14k → 15k | 21 → 18 |

Desktop = 1280×800 @1x; phone = 390×844 @2x. **v1.7-claude is about 15–25% slower than v1.6 in this software-rendered test**
(more equipment, two more rooms visible down the corridor, 13 more interactive things). A low-poly pass on the new equipment
recovered part of the gap. Not measured on a real phone or GPU. The existing auto-resolution tuner and reduced-motion
behaviour are unchanged, and animated screens pause with reduced motion.

## Known problems / limitations
- Sources were checked through web-search summaries (the build machine could not open the sites) — same caveat as v1.6.
  Two claims were dropped and several reworded because no authoritative page was found (e.g. "fever raises heart rate",
  ultrasound MHz figure). Still unverified at source level: plasma ≈ 55% / mostly water, minus-lens optics wording.
- Not clinician-reviewed. The AED trainer is explicitly a practice simulation, not a CPR course.
- Machine stamps are not in backup files or progress codes (by design, to keep the save format unchanged).
- The CPR tempo activity uses tapping in time; a "play the beat" option completes it without timing for players who can't tap in rhythm.
- Characters are still the v1.6 low-poly figures (not upgraded in this milestone).
- Name tags can sit behind the speech line at the top of the 3D view when standing right at a machine.

## Exact next steps
1. Real-device pass: iPhone Safari, an Android mid-range phone, a school Chromebook. Measure fps in the corridor and in Cardiology.
2. Screen reader pass (VoiceOver, NVDA) on the machine screens, especially ECG sticker placement and the ultrasound probe pad.
3. Clinician/teacher read-through of the machine texts (`MACHINES` array in index.html) and career training routes.
4. If wanted: include `littleDoctors.explore.v1` in backup files (needs a save-format version bump and validator change).
5. Possible next machines: audiometer (ENT booth exists), dermatoscope, hand-hygiene UV box (Immunology).
6. Character model upgrade (hands, faces, clothing detail).

## How to resume / test (any programmer or AI)
```
git fetch origin claude/hospital-alternative-v16 && git checkout claude/hospital-alternative-v16
node tests/backup-unit.js && node tests/progress-unit.js
node tests/browser-v151.js && node tests/machines-v17.js        # need Playwright + Chromium
# after editing any <script> in index.html:
node tools/update-csp-hashes.js
```
Play: open `index.html` in a browser (or serve the folder). Hub → "Hospital machines & careers" → any machine; or
"Walk the hospital in 3D" → Go to → any room → walk to a machine's blue name tag → E.
Test hooks: set `window.__LD_TEST_HOOKS__ = {}` before load; `__LD_TEST_HOOKS__.world.ids()/stand(id)/info()`,
`__LD_TEST_HOOKS__.machines.list()/explore()`.
