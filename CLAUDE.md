# Little Doctors: notes for Claude (and any AI working here)

Read these first, in this order. They are the source of truth for scope, holds and rules:
1. `HANDOFF.md`: what the game is, where everything is, Jason's standing rules, how the tests work.
2. `CURRENT_WORK.md`: the build log, newest build at the top.
3. `FINISH-INVENTORY.md`: everything planned, and whether it is built, partly built, not built or held.
4. `CURRICULUM-3D.md`: which original case each lesson uses, if you touch lessons.
5. `GPT-CLAUDE-LOG.md`: what the paired GPT conversation and Claude have each changed, and what each needs from the other.

## Who this repository is paired with

- **Claude Code** (this side) does most of the programming and runs the automated tests.
- **ChatGPT**: the conversation **"Little Doctors - Work"** in Jason's ChatGPT project **"Video Games"**, overseen by
  **"123 - Master Games & Software - Rebuild"**. GPT reviews what is pushed here, plans, and may push its own changes.
- Both sides record every change, the next step and anything needed from the other side in `GPT-CLAUDE-LOG.md`
  (newest entry at the top).

## Working together without losing work

- Before editing, `git fetch` and look for new commits or branches from GPT (or Codex). Build on them; never overwrite,
  revert or force-push work you did not make. If two changes clash, keep both and note it in `GPT-CLAUDE-LOG.md`.
- Work on a `claude/...` branch. Push it to GitHub as you go so GPT can see it.
- The newest branch is `claude/little-doctors-dec10` (2026-12-11, cloud): LD BETA v1 + touch fixes (44 px read-aloud buttons and
  drag hands, swatch tap edges), read-aloud stopping when the page is hidden, and two Node test files (`tests/touch-a11y-node.js`,
  `tests/speak-node.js`). Before it: `claude/little-doctors-beta-dec8` (2026-12-08, LD BETA v1: v25 + a save fix + the `beta/` folder and `review/`).
  Before it, the newest combined branch was `claude/cartoon-rooms-v25` (2026-12-05): v24, the truthful lesson save and the cloud session's
  `claude/little-doctors-dec5` (Lesson 4s, titles) merged together. Start new work from it unless `GPT-CLAUDE-LOG.md` names a newer one.
- Never merge into `main`, publish, deploy or open a pull request unless Jason asks.
- `index.html` (the original game, v1.6) is never changed.
- After any change inside a `<script>` block of `cartoon-demo.html`, run `node tools/update-csp.js`.
- Be exact about evidence: say which tests ran, where (cloud, Jason's PC, Codex) and which did not.
- After any change to `cartoon-demo.html`: `node tools/build-beta.js`, put the new SHA-256 in the launcher and `PLAYTEST-IPHONE-V25.md`,
  then run the Node suites (`tests/*-node.js`, `tests/*-unit.js`, both smoke tests). `tests/touch-a11y-node.js` fails if the hashes disagree.
- No lesson or case wording changes until a clinician Jason names has reviewed it (`review/CLINICIAN-CHECKLIST.md`).

## Jason's direction (Dec 4, 2026, his words)

"I want them finished. Anything we had planned to program, I want it written. I don't want to have to keep testing things
to move forward. Just get everything as far as it can go." "I want most programming done on your side." "I like it when you
push to GitHub, because then GPT can look at it, and each game should have its own repository."
