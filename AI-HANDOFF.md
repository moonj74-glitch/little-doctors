# Shared GitHub continuity rules (for every AI working on Little Doctors)

These rules come from Jason Moon, the owner of this repository. They apply to ChatGPT/Codex, Claude Code and Mistral Vibe Code, and only to this game. They do not authorize starting development, switching projects or working on another game's repository.

Before you start: read `CURRENT_WORK.md` for the latest checkpoint, and fetch the latest `main` and branches. Continue from there; don't repeat finished work.

## GHC HANDOFFv2 — Shared GitHub Continuity

GHC HANDOFFv3 (below) extends this rule. The full text of v2 has not been received yet. Only its title and purpose are known: one shared policy, each AI applies it only to its currently assigned game, and it is saved inside each game's repository so the next coder can read it. Add the full text here, word for word, when Jason supplies it.

## GHC HANDOFFv3 — AUTOMATIC CHECKPOINTS (Jason's text, word for word)

This extends GHC HANDOFFv2.

Applies ONLY to the game or software project already
assigned to this session.

1. Monitor available usage information throughout development.

2. When remaining usage reaches 2% or less, immediately
STOP development and prioritize saving the work.

3. Commit and PUSH all relevant work to the current GitHub
development branch, including unfinished code clearly
identified as work in progress.

4. Update and push CURRENT_WORK.md with:
   - Current branch and commit
   - Completed work
   - Unfinished work
   - Tests passed, failed, or not run
   - Known problems
   - Exact instructions for the next programmer

5. Verify that GitHub actually received the checkpoint.

6. If exact remaining usage is unavailable, do not pretend
to monitor it. Push checkpoints after each meaningful
milestone and before beginning another substantial task.

7. Never wait until usage is nearly exhausted to make
the first checkpoint.

8. Never automatically merge, deploy, publish, force-push,
or overwrite approved work.

9. The next programmer must retrieve the latest checkpoint
and continue from there without duplicating completed work.

10. This instruction does NOT authorize starting development,
switching projects, or working on another game's repository.

## Game rules every change must keep (from the project brief)

- No death, danger, timers, countdowns or deterioration. No medicine doses anywhere.
- Don't add, remove or reorder steps in an existing case: saves store progress by step number.
- Every child-facing medical claim needs a reputable child-health source. The game is not clinician-reviewed; don't say it is.
- `_headers` lists a `sha256` hash of each of the two inline scripts in `index.html` (three.js first, then the game). If you change a script, recompute its hash (sha256 of the exact text between `<script>` and `</script>`, base64) and update `_headers`, or the game won't start where that file is served.
- Work on your own branch from the latest `main` (for example `vibe/<short-name>` or `claude/<short-name>`). Never push straight to `main`; Jason decides what is merged and published.
- Run the repository tests before pushing: `node tests/backup-unit.js`, `node tests/progress-unit.js`, `node tests/browser-v151.js` (Playwright with Chromium).
