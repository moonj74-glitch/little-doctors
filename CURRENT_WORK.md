# Little Doctors — current work (checkpoint)

Updated 2026-11-06 by Claude Code. Rules: see `AI-HANDOFF.md`.

## Branch and commit
- `main` = `e53df87` — Little Doctors v1.6 (accepted by Jason; merged 2026-11-06).
- This checkpoint is on branch `claude/little-doctors-handoff` (adds this file and `AI-HANDOFF.md` only; not merged).
- No game work is in progress on any branch.

## Completed
- v1.6 in `index.html`: hidden screen-reader descriptions of every result picture (lab results, compare pictures such as X-rays, hearing and reflex charts), and a "🔍 Bigger picture" view sized to the screen.
- v1.5.1 before it: security and save repairs (no outside requests, save conflict protection, save backup files, CSP in `_headers`).
- 36 patients in 12 rooms, nurse and doctor routes, 2D map plus an optional 3D walk.

## Unfinished
- Nothing in code. Waiting on Jason: real-device testing (iPhone/iPad, Safari), a child playtest, a clinician read-through, and review of new wording ("Bigger picture", "Slide the picture to see all of it.", the picture descriptions).
- Publishing: the live link (https://claude.ai/artifact/HvVeWF7oZw8DhWEJfh7u3b) still serves v1.0 on purpose. Don't publish without Jason's go-ahead.

## Tests (on v1.6, headless Chromium only)
- In this repository: `tests/backup-unit.js` 77 passed, `tests/progress-unit.js` 1,055 passed, `tests/browser-v151.js` 17/17 passed (re-run on `e53df87` before the merge).
- Outside this repository (Claude Code's workspace only, not on GitHub yet): full regression 120/120, v1.1 60/60, v1.1.1 63/63, v1.5 168/168, v1.6 41/41, data audit of all 36 cases with no problems.
- Not run: real Safari/WebKit, real devices, a real screen reader.

## Known problems
- The larger test suites, the research log (every medical claim and its source) and Claude Code's project guide are not in this repository, so other AIs can't run or read them yet. Jason has been offered adding them.
- `gh` (GitHub CLI) is not signed in in Claude Code's session, so Claude Code pushes branches but can't open pull requests itself.

## Next programmer
1. Fetch `main` and read this file and `AI-HANDOFF.md`.
2. Only start work Jason has assigned. Branch from the latest `main`.
3. Before pushing, run the three repository tests; if you changed a script in `index.html`, update its hash in `_headers` first.
4. Update this file with your branch, commit, what you did and what you tested, and push it.
