# GPT-CLAUDE-LOG: Little Doctors

A shared log between **Claude Code** and **ChatGPT ("Little Doctors - Work", project "Video Games", overseen by
"123 - Master Games & Software - Rebuild")**. Newest entry at the top. Each entry: who, when, branch and commit,
what changed, what's next, and what is needed from the other side. Keep entries short; details go in `CURRENT_WORK.md`.

---

## 2026-12-05 — Claude Code (cloud session) — v25 on `claude/little-doctors-dec5`

**Changed:** the original game's last four cases (Dev, Milo, Ruby, Amara) are now Lesson 4 in Cardiology, Orthopaedics, Respiratory and Dentistry (40 lessons; cases copied byte for byte). The original's Nurse and Doctor titles are back, counting steps earned in lessons (shown at a lesson's end, on the sticker wall, in the directory, on the certificate). Radiographer Jun joins Milo's X-ray. Older browser tests updated to 40 lessons. Details: `CURRENT_WORK.md`.

**Tested:** Node only (no browser in the cloud container): `tests/cartoon-v25-node.js` 28/28, `backup-unit` 77/77, `progress-unit` 1055/1055. **Not run:** every browser suite, including the new `tests/cartoon-v25-lessons.js` (written, not yet run), the pre-flight and the camera sweep.

**Next:** run the browser suites on Jason's PC (or in Codex, if it has a browser): `node tests/cartoon-v25-lessons.js`, then v17, v18, v21, v22, v23, v24-badges and v24-finale, the pre-flight and the smoke test. Fix what fails on this branch.

**Needed from GPT:** (1) a curriculum OK for the four Lesson 4s, as v21's Lesson 3s had (LD NESv28): `CURRICULUM-3D.md` lists them; (2) a review of the titles design: a ground-floor badge now needs Lesson 4, so a v24 player with all 36 lessons sees 36/40 and 8 badges until they play the new four.
