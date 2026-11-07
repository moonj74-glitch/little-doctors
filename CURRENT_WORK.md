# CURRENT_WORK.md — Little Doctors

PROJECT: Little Doctors (single-file index.html, three.js r158)
REPOSITORY: moonj74-glitch/little-doctors
CURRENT VERSION: main = v1.6 (e53df87, approved). This branch = Vibe's 5ad0e4a (3D graphics + machines) plus a QA report. No game code changed here.
ACTIVE BRANCH: claude/qa-vibe-5ad0e4a (starts from Vibe's commit 5ad0e4a3c58ceb6d0344d87ca015f3ea40f342dd)
LATEST PUSHED COMMIT: see `git log -1 origin/claude/qa-vibe-5ad0e4a`
CURRENT PROGRAMMER: Claude Code (QA only, for Jason's LD QA-PREVIEWv1)

COMPLETED WORK:
- Browser QA of Vibe's 5ad0e4a: qa/vibe-5ad0e4a/QA-REPORT.md and 12 screenshots (qa/vibe-5ad0e4a/*.jpg).
- Private temporary preview of that exact build for Jason: https://claude.ai/artifact/CjYow1wv3TypM5i8NLFb4n (owner-only; live link unchanged).

WORK IN PROGRESS:
- None. The repairs below are not started (Jason asked for a report, not a new development cycle).

FILES CHANGED:
- CURRENT_WORK.md (this file, replacing Vibe's copy on this branch only), qa/vibe-5ad0e4a/ (report + screenshots). index.html, _headers and tests/ are exactly Vibe's.

TEST RESULTS (on index.html MD5 c8646d836b8c9834198d02918472e449, headless Chromium + software WebGL):
- Repo: backup-unit 77, progress-unit 1,055, browser-v151 17/17 (real _headers CSP).
- Claude Code's suites: game 120/120, v11 60/60, v16 41/41, v15 162/168 (failures 10.1, 10.5, 11.2, 14.5 = machine takes over each room's first patient; 2.5, 13.8 = slower drawing).
- Not run: real phones, Safari/WebKit, real GPU, a real screen reader.

KNOWN PROBLEMS (details and causes in the QA report):
1. A machine starts a visit at a late step (Milo: step 4 of 5) and the star is still awarded.
2. In all 12 rooms the machine's target point overlaps the first patient, so that patient can't be visited from the 3D hospital without hitting the machine.
3. Go to → machine faces away from it; machines stand in front of the room helpers.
4. About 3–4× slower drawing than v1.6 under software graphics; needs a real-phone check.
5. Needs Jason: the age text changed from 7–12 to 11–15; ventilator/dialysis machines; machine sentences have no sources.

PROTECTED WORK:
- main = v1.6 stays as approved. Don't merge PR #5, #6 or #7 without Jason. The live link stays on v1.0.
- Don't change CASES, step order or save fields. Keep the _headers hash in step with index.html.

EXACT NEXT STEPS:
1. Jason decides finding 5 (age text, which machines).
2. Whoever repairs (Vibe on its branch, or Claude on a new branch from 5ad0e4a): make the machine scenery-only or open visits from the start, move its target point onto the machine, face Go to toward it, and keep it clear of patients and helpers.
3. Rerun tests/v15.test.js (checks 10.1, 10.5, 11.2, 14.5 must pass) and the repo tests; recheck speed on a real phone.
