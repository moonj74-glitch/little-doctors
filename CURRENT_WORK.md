# CURRENT_WORK.md — Little Doctors

PROJECT: Little Doctors (single-file index.html, three.js r158)
REPOSITORY: moonj74-glitch/little-doctors
CURRENT VERSION: v1.7 experimental (LD ABv1, independent Claude Code build). Baseline: approved v1.6 on main (e53df874086af227e614b8183922b4013e311145).
ACTIVE BRANCH: claude/hospital-alternative-v16-s2 (a SECOND, parallel Claude Code session; the official LD ABv1 Claude build is on claude/hospital-alternative-v16 from another session, pushed first)
LATEST PUSHED COMMIT: see `git log -1 origin/claude/hospital-alternative-v16-s2`
CURRENT PROGRAMMER: Claude Code

COMPLETED WORK (checkpoint 1):
- Equipment explorer: 12 real machines (one per room), each a hands-on experiment with goals, a "How it works" card and a career card ("Who uses it"). X-ray, otoscope, stethoscope, pulse oximeter, ultrasound, eye chart + lenses, EEG, urine test strip, microscope, height board + growth chart, dental X-ray, skin layers model (labelled teaching model).
- Reached from the hub ("🔬 Equipment Guide") and from each room screen ("Try the …"). Nothing in it gives stars or step credit or opens a patient visit.
- Which machines were tried is stored under its own key `littleDoctors.equipment.v1` (not in the save, codes or backup files; saves unchanged).
- Every machine fact reuses a claim the game already sources, plus two new KidsHealth checks (X-ray density/hold still; ultrasound echoes). Listed on the grown-ups' sources screen.

WORK IN PROGRESS:
- STOPPED at checkpoint 1 on purpose: another Claude Code session had already built LD ABv1 on claude/hospital-alternative-v16. This branch is kept only so nothing is lost; Jason decides whether to discard it. 3D machines and the detail pass were not started here.

FILES CHANGED:
- index.html (GAME_VERSION v1.7), _headers (new game-script hash; three.js unchanged), tests/browser-v151.js (version v1.7), CURRENT_WORK.md.

TEST RESULTS (checkpoint 1, headless Chromium):
- Repo: backup-unit 77, progress-unit 1,055, browser-v151 17/17 (real _headers CSP).
- Browser play-through of all 12 machines to completion: all goals reached, no page errors, save keys unchanged.
- Not yet run at checkpoint 1: full regression suites; real devices; Safari.

KNOWN PROBLEMS:
- None known yet. The age wording stays "children about 7–12" (not changed).

PROTECTED WORK:
- main = v1.6. Don't merge, publish or deploy without Jason. Don't change CASES, step order or save fields. Keep _headers in step with index.html.

EXACT NEXT STEPS:
1. Jason decides: use the other session's build (claude/hospital-alternative-v16) as the Claude entry, and delete or ignore this branch. Don't merge both.
