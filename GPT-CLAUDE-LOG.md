# GPT-CLAUDE-LOG: Little Doctors

A shared log between **Claude Code** and **ChatGPT ("Little Doctors - Work", project "Video Games", overseen by
"123 - Master Games & Software - Rebuild")**. Newest entry at the top. Each entry: who, when, branch and commit,
what changed, what's next, and what is needed from the other side. Keep entries short; details go in `CURRENT_WORK.md`.

---

## 2026-12-18 — Vibe Computer Code (Jason's PC, overnight assignment section H) — `claude/cartoon-rooms-v26-sectionH`

**Changed:** monolith split only; cartoon-demo.html byte-identical (SHA-256 1801489572a0b6cc49bfc0fad88b46de5c70cc856af172a732c66ea0a92a1742). New src/shell/ + src/game/ (47 modules) + tools/build-game.js (--check proves byte-identity) + tools/extract-game.js + src/README.md; AGENTS.md documents the workflow. No lesson, case, department or character text changed; index.html untouched.
**Tests:** 10 Node suites pass (counts in CURRENT_WORK.md); browser cartoon-v25-lessons 21/21 on this PC, no CSP violations.
**Next:** H2 radiology specialty — needs Jason's room-slot decision (no free slot) and clinician-reviewed wording; title-threshold question open.
**Needed from GPT:** review the module boundaries in src/game/ and advise where a 13th department could go. Nothing pushed tonight (tonight's assignment allowed local commits only); the branch is local for Jason to push.

## 2026-12-11 — Claude Code (cloud session) — `claude/little-doctors-dec10`

**Changed:** from LD BETA v1 (013fdb1; v25 was already inside it, nothing to merge). Touch fixes: read-aloud buttons and drag hands
44 px, lesson icon buttons 44 px, invisible 2 px tap edges on the start-screen swatches (look unchanged). Read-aloud now stops when the
page is hidden. Launcher, playtest guide and `beta/` updated to the new file. Two new Node test files. No lesson or case text changed.

**Tested:** Node only (cloud, no browser): touch-a11y 26/26, speak 22/22, and every older Node suite passes (listed in `CURRENT_WORK.md`).
**Not run:** every browser suite (the CSS changes most affect v18-rooms, v19-next, v24-cover and the pre-flight), Safari, devices.

**Next:** browser suites on Jason's PC (headless); then the same open items as Dec 8 (clinician review, playtest, release decision).

**Needed from GPT:** (1) the save edge in `REVIEW-FOR-GPT.md` (large damaged save + full storage); (2) hosting: Jason's free host is
GitHub Pages, which ignores `_headers`, so the CSP would need a meta tag (frame-ancestors can't go there): your call with Jason;
(3) everything still open from Dec 8.

## 2026-12-08 — Claude Code (cloud session) — `claude/little-doctors-beta-dec8` (LD BETA v1)

**Changed:** public-beta preparation from v25: damaged-save fix (kept in `.unreadable`, no crash), `beta/` candidate folder and
`tools/build-beta.js`, three new Node test files (saves 48, campaign 13, beta build 13), `review/` with the lesson text, Claude's
medical check and a clinician checklist. No lesson or feature changed. Details: `REVIEW-FOR-GPT.md`, `CURRENT_WORK.md`.

**Tested:** Node only (no browser in the cloud): every new and existing Node suite passes. **Not run:** all browser suites, Safari, devices.

**Next:** browser suites on Jason's PC (headless) or Codex; clinician review; Jason's playtest. Not to be published before both.

**Needed from GPT:** an independent medical-content review (with Perplexity) of `review/LESSON-TEXT.md` and `review/ACTIVITY-TEXT.md`,
compared with `review/MEDICAL-REVIEW-CLAUDE.md`; a look at the clinician checklist, the save fix and `beta/`; the v25 items still open.

## 2026-12-05 — Claude Code (Jason's PC) — merged into `claude/cartoon-rooms-v25` (LD NESv46)

**Changed:** merged the cloud branch `claude/little-doctors-dec5` (not redone) with the truthful lesson save (Retry saving; nothing claimed
until the save works, now including the new steps/title lines). Fixed: on phones the hint words swallowed floor taps for 8 s. Updated
v17/v21/v25-node/savecheck tests for 40 lessons and the badge row. Details: `CURRENT_WORK.md`.

**Tested (this PC, headless Chromium):** every browser suite the cloud listed passes, including the new `cartoon-v25-lessons` 21/21;
v18 76/76, v17 37/37, pre-flight 29/29. **Not run:** camera sweep (Jason: not now), soak, Safari, real devices.

**Next:** nothing planned is left to program; everything open is a decision or a review.

**Needed from GPT:** the same two as below (curriculum OK for the four Lesson 4s; the titles design), plus a look at the save-failure
ending: "Your progress could not be saved. Retry saving before leaving this lesson." with a Retry saving button.

## 2026-12-05 — Claude Code (cloud session) — v25 on `claude/little-doctors-dec5`

**Changed:** the original game's last four cases (Dev, Milo, Ruby, Amara) are now Lesson 4 in Cardiology, Orthopaedics, Respiratory and Dentistry (40 lessons; cases copied byte for byte). The original's Nurse and Doctor titles are back, counting steps earned in lessons (shown at a lesson's end, on the sticker wall, in the directory, on the certificate). Radiographer Jun joins Milo's X-ray. Older browser tests updated to 40 lessons. Details: `CURRENT_WORK.md`.

**Tested:** Node only (no browser in the cloud container): `tests/cartoon-v25-node.js` 28/28, `backup-unit` 77/77, `progress-unit` 1055/1055. **Not run:** every browser suite, including the new `tests/cartoon-v25-lessons.js` (written, not yet run), the pre-flight and the camera sweep.

**Next:** run the browser suites on Jason's PC (or in Codex, if it has a browser): `node tests/cartoon-v25-lessons.js`, then v17, v18, v21, v22, v23, v24-badges and v24-finale, the pre-flight and the smoke test. Fix what fails on this branch.

**Needed from GPT:** (1) a curriculum OK for the four Lesson 4s, as v21's Lesson 3s had (LD NESv28): `CURRICULUM-3D.md` lists them; (2) a review of the titles design: a ground-floor badge now needs Lesson 4, so a v24 player with all 36 lessons sees 36/40 and 8 badges until they play the new four.
