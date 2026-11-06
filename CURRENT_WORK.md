# CURRENT_WORK.md — Little Doctors

PROJECT: Little Doctors (educational hospital game, single-file index.html, three.js r158)
REPOSITORY: moonj74-glitch/little-doctors (private)
CURRENT VERSION: v1.6 codebase + Vibe visual/machine upgrade (GAME_VERSION string still "v1.6" — see KNOWN PROBLEMS)
ACTIVE BRANCH: vibe/hospital-improve-c3452c
LATEST PUSHED COMMIT: (set at push time; base main @ e53df874086af227e614b8183922b4013e311145)
CURRENT PROGRAMMER: Mistral Vibe Code (model mistral-large-4-0)

COMPLETED WORK:
- GitHub connection verified (Mistral App installation 179408584); HANDOFFv4 installed on branch vibe/ghc-handoffv4 (draft PR #6).
- Graphics upgrade in index.html: MeshLambertMaterial -> MeshStandardMaterial (vertex colors kept); real PCFSoft shadow map from the directional light (1024, camera widened to cover the whole map, bias set), gated off when adaptive quality drops to <=0.6; floor material standard with a richer tile texture (grout, tile insets, speckle, center seams); textured ceiling grid; emissive white ceiling light strips in the corridor; 3 distance-limited PointLights (reception + corridor); corridor handrails with supports; cast/receive shadows set on room/common/atlas meshes, floors receive, people cast; blob contact shadows kept as fallback.
- One physical interactive machine per ward room (MACHINES map in decorate()): cart + pole + screen (atlas PAINT art per specialty) + wheels + name tag + hitBox. Tapping a machine starts that room's first unfinished case at its first procedure/lab step (or the first case for practise; if none, an info line via say()).
- Disclaimer age retargeted: "children about 7–12" -> "young people about 11–15".
- _headers CSP script-src hashes recomputed for the changed inline script (three.js hash unchanged).

WORK IN PROGRESS:
- Not yet done: animated machine screens (e.g. scrolling ECG waveform on a CanvasTexture), deeper 11-15 tone pass over case wording/distractors, shift/progression mode, real-device + screen-reader playtest.

FILES CHANGED:
- index.html (renderer/materials/lights/shadows/corridor/machines/disclaimer)
- _headers (CSP hash for the game script)
- CURRENT_WORK.md (this file)
- No changes to CASES data, step order, save fields, or tests/.

TEST RESULTS:
- node tests/backup-unit.js: 77/77 passed ("36 cases and 12 rooms preserved").
- node tests/progress-unit.js: 1055/1055 passed (158 steps, 56 decisions, 36 cases, 12 rooms).
- node --check on the extracted game script: OK.
- tests/browser-v151.js NOT run: Playwright/Chromium not installed in this sandbox (script exits 2 by design). Must be run where Playwright is available before merge.
- 3D scene build() was not executed here (needs WebGL); changes are inside build()/decorate() and syntax+data tests pass, but a visual smoke test in a browser is still required.

KNOWN PROBLEMS:
- GAME_VERSION still says "v1.6"; browser-v151.js was updated by the previous build to accept v1.6. If version is bumped to v1.7, that check must be updated too. Left unchanged deliberately.
- Live public link served v1.0 at the v1.6 receipt; publishing is Jason's decision.
- Exact remaining usage is not exposed to this Vibe session (usage-limits tool errors) — stated honestly per HANDOFFv4 rule 6; checkpoints pushed at milestones.
- Shadow camera bounds are a best-effort fit; verify no shadow clipping at the far corridor end on a real device.

PROTECTED WORK:
- Saves from v1.0-v1.6 must keep loading (verified by backup-unit/progress-unit suites).
- CSP in _headers must match the inline script hashes exactly (done).
- No merge/deploy/publish/force-push without Jason's authorization. Do not work on other games' repos.

EXACT NEXT STEPS:
1. Read GHC-HANDOFF.md (on vibe/ghc-handoffv4) before continuing.
2. On a machine with Playwright: node tests/browser-v151.js — must pass with the new _headers before merge.
3. Visual smoke test: open index.html, "Walk the hospital", check shadows/handrails/machines render and machines are tappable.
4. If good: Jason merges the PR; bump GAME_VERSION + update browser-v151 version check at that time.
5. Optional next: animated machine screens, tone pass for 11-15, shift mode.
