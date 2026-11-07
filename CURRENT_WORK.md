# CURRENT_WORK.md — Little Doctors

PROJECT: Little Doctors (educational hospital game, single-file index.html, three.js r158)
REPOSITORY: moonj74-glitch/little-doctors (private)
CURRENT VERSION: v1.6 codebase + Vibe visual/machine upgrade + LD REPAIRv1 fixes (GAME_VERSION string still "v1.6")
ACTIVE BRANCH: vibe/hospital-improve-c3452c
LATEST PUSHED COMMIT: (set at push time; first repair commit follows 5ad0e4a, base main @ e53df874086af227e614b8183922b4013e311145)
CURRENT PROGRAMMER: Mistral Vibe Code (model mistral-large-4-0)

COMPLETED WORK:
- LD REPAIRv1 (per claude/qa-vibe-5ad0e4a QA-REPORT.md @ a28341b, read-only):
  1. Step-bypass fixed: new top-level machineVisitTarget(key) — fresh visits start at step 0; resume only from a legitimately saved state.activeVisit. Machine action now routes through the same logic as the patient visit (hasNews -> sayHi; else startCase(c, t.step)). No CASES/save changes.
  2. Interaction overlap fixed: machine moved to side(4.5, +3.5) (away from patient-1 stand), at/ringAt now on the machine itself, range 3.0 -> 2.0.
  3. Go-to facing fixed: machine stand yaw = yawTo(stand, machine) so the player faces the machine on arrival.
  4. Performance: shadow map 1024 PCFSoft -> 512 PCF, castShadow gate raised to quality > 0.7, point lights 3 -> 1 (reception only), and materials swap to Lambert when adaptive quality <= 0.6. Visuals (textures, strips, handrails, standard material at full quality) retained.
  5. Age disclaimer restored to "children about 7–12" (11–15 adaptation is separate future work, needs content revision).
  6. Machines resp/kidney replaced: ventilator -> peak-flow meter (matches peak-flow practice/cases), dialysis machine -> urine-testing station (matches urine strip content). Unsourced child-facing info sentences removed from MACHINES (they were in a dead branch); machine labels only.
- Regression test added: tests/machine-regression.js (29 checks: 36 cases / 12 rooms / 3 per room; fresh machine target always step 0; saved activeVisit resumes; no cross-room leak; completion all-or-nothing).
- _headers CSP hash recomputed for the changed inline script.

WORK IN PROGRESS:
- None pending on this branch after this push. Possible next cycle (only with Jason's approval): animated machine screens, genuine 11-15 content adaptation.

FILES CHANGED (this repair):
- index.html (machineVisitTarget, MACHINES, decorate machine block, shadow/light/material perf, disclaimer revert)
- _headers (CSP hash)
- tests/machine-regression.js (new)
- CURRENT_WORK.md (this file)

TEST RESULTS (executed here):
- node --check on extracted game script: OK.
- tests/backup-unit.js: 77/77 passed.
- tests/progress-unit.js: 1055/1055 passed.
- tests/machine-regression.js: 29/29 passed.
- tests/browser-v151.js: NOT run — Playwright/Chromium not installed in this sandbox (exits 2 by design).
- Claude's suites (tests/v15.test.js 168 checks, v11, v16, game.test.js 120) are NOT in this repo — not executed here; the 6 v1.5 failures (10.1, 10.5, 11.2, 14.5, 2.5, 13.8) should be covered by fixes 1-4 but need Claude's rerun.
- No WebGL benchmark possible here (no browser): performance verification explicitly INCOMPLETE — Claude must re-measure fps vs v1.6 baseline on the same software-graphics setup, plus a real-phone check.

KNOWN PROBLEMS:
- Exact remaining usage not visible in this session (usage-limits tool errors; observability API is Enterprise-only, HTTP 403) — checkpoints pushed proactively per HANDOFFv4 rule 6.
- Live public link still serves v1.0; publishing is Jason's decision.
- GAME_VERSION still "v1.6" (browser-v151 expects v1.6); bump version + that check at merge time if desired.

PROTECTED WORK:
- All 36 cases, 12 departments, step order, save fields, progress codes, accessibility (Bigger picture, screen-reader descriptions), Skills Lab, CSP — preserved; suites above confirm.
- No merge/deploy/publish/force-push without Jason. Do not touch claude/qa-vibe-5ad0e4a or main.

EXACT NEXT STEPS:
1. Claude: rerun tests/v15.test.js, v11, v16, game.test.js, browser-v151.js and the 3D walk-through + fps comparison on branch vibe/hospital-improve-c3452c.
2. Real-device/phone performance check of the perf changes (shadow 512 PCF, 1 point light, quality-gated shadows/materials).
3. If green, Jason merges PR #7; optionally bump GAME_VERSION and update browser-v151's version check then.
