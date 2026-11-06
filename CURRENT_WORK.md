# CURRENT_WORK.md — Little Doctors

PROJECT: Little Doctors (educational hospital game, single-file index.html, three.js r158)
REPOSITORY: moonj74-glitch/little-doctors (private)
CURRENT VERSION: v1.6 (GAME_VERSION "v1.6", index.html MD5 34077cf60a8c1626d8a2fc87e0fc8444)
ACTIVE BRANCH: vibe/ghc-handoffv4
LATEST PUSHED COMMIT: (set at push time; base main @ e53df874086af227e614b8183922b4013e311145)
CURRENT PROGRAMMER: Mistral Vibe Code (model mistral-large-4-0)

COMPLETED WORK:
- GitHub connection verified: Mistral GitHub App installation 179408584 on moonj74-glitch; repo permissions pull/push/admin true. Read verified via gh CLI and github_app tools.
- Confirmed main @ e53df874 == branch claude/little-doctors-v1.6 (v1.6 already merged); older v1.5.1 base b38a588 is on claude/little-doctors-v1.5.1-reconcile.
- Confirmed repo index.html MD5 matches the uploaded v1.6 zip and its build receipt.
- Installed GHC HANDOFFv4 as GHC-HANDOFF.md (complete policy, verbatim).
- Read-only review of v1.6 completed: flat vertex-color Lambert 3D world, fake blob shadows only, machines exist only as 2D SVG/drag-tool steps, in-game disclaimer says ages 7-12 vs stated target 11-15.

WORK IN PROGRESS:
- None on this branch. Game improvement is authorized by Jason in conversation but NOT started here (this task was docs-only). Planned order: (1) 3D graphics upgrade keeping the merged-mesh perf model, (2) physical interactive machines per room wired to case steps, (3) retarget tone/disclaimer to 11-15.

FILES CHANGED:
- GHC-HANDOFF.md (new, policy)
- CURRENT_WORK.md (this file)
- No gameplay code, tests, _headers, or save-format changes on this branch.

TEST RESULTS:
- Not run in this session. Repo suites: tests/backup-unit.js, tests/progress-unit.js (node), tests/browser-v151.js (needs Playwright/Chromium). Prior v1.6 receipt claims (headless Chromium only): 120/120, 60/60, 63/63, 168/168, 41/41, backup 77, progress 1055, browser 17/17.

KNOWN PROBLEMS:
- Live public link served v1.0 at receipt time; publishing v1.6 is Jason's decision.
- All prior testing was Chromium-only; no real Safari/device/screen-reader pass. PLAYTEST-CHECKLIST.md referenced by the receipt is not in the repo.
- Exact remaining usage is not exposed to this Vibe session (usage-limits tool errors), so per rule 6 the limitation is stated honestly and checkpoints are pushed at milestones.
- Branch vibe/ghc-handoff-c3452c + draft PR #5 hold an older GHC HANDOFFv3 text; superseded by v4 on this branch. Jason may close PR #5.

PROTECTED WORK:
- Saves from v1.0-v1.6 must keep loading (do not change save fields/steps/wording that saves depend on).
- _headers CSP lists sha256 hashes of the inline scripts; any index.html script change requires recomputing and updating _headers.
- Do not merge, deploy, publish, or force-push without Jason's authorization.

EXACT NEXT STEPS:
1. Read GHC-HANDOFF.md (this repo root) before any work.
2. For game improvements, create a separate branch off latest main (currently e53df874), e.g. vibe/hospital-improve-c3452c.
3. Keep CASES data, step order, and save format unchanged; run tests/backup-unit.js and tests/progress-unit.js (node) after changes; browser-v151.js needs Playwright.
4. Checkpoint (update this file, commit, push, verify) after each milestone.
