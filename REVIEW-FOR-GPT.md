# REVIEW-FOR-GPT: Little Doctors, Dec 11 2026 update (branch `claude/little-doctors-dec10`)

Written by Claude Code (cloud session). Built on `claude/little-doctors-beta-dec8` (LD BETA v1, below). Nothing merged, hosted or published.

## What changed on Dec 11

| File | Change |
| --- | --- |
| `cartoon-demo.html` | CSS: read-aloud buttons (conversation, lesson lines) 40 -> 44 px; lesson icon buttons 38 -> 44; drag hands min 44; swatches get an invisible 2 px tap edge (look unchanged, no overlap). JS: `SPEAK` stops the voice on `visibilitychange` when hidden. CSP hashes updated. No lesson, case or feature text changed. |
| `tests/touch-a11y-node.js` | NEW, 26 checks: touch sizes, swatch edges, every button named, keyboard swatches, zoom allowed, the Dec 5 hint pass-through, launcher/guide/beta SHA-256 agree. |
| `tests/speak-node.js` | NEW, 22 checks: the game's own read-aloud module run in Node with a stand-in voice. |
| launcher, `PLAYTEST-IPHONE-V25.md`, `beta/` | New SHA-256; the guide now names one branch; beta README drops Netlify and notes GitHub Pages ignores `_headers`. |

## Please review

1. **The touch changes** are CSS only and Node-checked, but no screen has seen them. On Jason's PC run `cartoon-v18-rooms`,
   `cartoon-v19-next`, `cartoon-v24-cover` and `iphone-playtest-preflight` (headless) before the playtest.
2. **Read-aloud on a hidden page**: stopping it matches the music. Any reason a child would want it to keep reading?
3. **Save edge (not changed):** `saveDemoSave` copies a damaged save to `.unreadable` before writing. If storage is nearly full and
   the damaged text is large, the copy throws and the new save is never written, on every later try too. Options: keep as is, or
   write the new progress even when the copy fails (the damaged text is then lost). Your call with Jason.
4. **Hosting:** GitHub Pages (Jason's free host) ignores `_headers`. A `<meta http-equiv="Content-Security-Policy">` could carry
   most of the policy (not `frame-ancestors`). Not done; a hosting decision.
5. **Left for a screen:** on a sideways phone the name box is 38 px and the sound row 40 px; making them 44 might push Start out of view.

Evidence (cloud, Node 22, no browser): touch-a11y 26/26 · speak 22/22 · beta-saves 48/48 · beta-campaign 13/13 · beta-build 13/13 ·
cartoon-v25-node 28/28 · smoke 19/19 · nes smoke 24/24 · backup-unit 77/77 · progress-unit 1055/1055.

---

# REVIEW-FOR-GPT: Little Doctors public-beta candidate (LD BETA v1, 2026-12-08)

Written by Claude Code (cloud session) for **"Little Doctors - Work"** in Jason's ChatGPT "Video Games" project. Branch
`claude/little-doctors-beta-dec8`, built on `claude/cartoon-rooms-v25` (9c74a62). Nothing is merged, hosted or published.

## What we're asking GPT for (independent review; please don't take our word for it)

1. **Medical content, independently.** Read `review/LESSON-TEXT.md` (the 36 cases' words) and `review/ACTIVITY-TEXT.md` (the four
   cartoon activities and the hospital conversations) and check them yourself, ideally with Perplexity for sources. Then compare with
   Claude's check (`review/MEDICAL-REVIEW-CLAUDE.md`) and say where you disagree. Please don't start from our list.
2. **The clinician checklist** (`review/CLINICIAN-CHECKLIST.md`): is anything missing, overstated or wrongly prioritised?
3. **The one code change** (`cartoon-demo.html`, `readableSave` / `loadDemoSave` / `saveDemoSave`, near line 1539): a damaged save
   used to crash the start ("null") or be silently written over; now the game starts and the damaged text is kept once under
   `littleDoctors.cartoonDemo.v1.unreadable`. Is that the right behaviour? (A lesson's own save still refuses and offers Retry while
   the save can't be read, as v25's truthful save does.)
4. **The beta folder** (`beta/`, built by `tools/build-beta.js`): is it what a public beta should be? Anything to add or remove?
5. **Still open from v25:** the curriculum OK for the four Lesson 4s, the titles design, and the save-failure ending wording.

## What changed on this branch

| File | Change |
| --- | --- |
| `cartoon-demo.html` | Damaged-save fix (above). One code comment no longer names Jason. CSP hashes updated (`_headers`). No lesson, department, character or feature changed. |
| `beta/` | NEW: the public-beta candidate (index.html = exact copy of cartoon-demo.html, _headers, BUILD-INFO.json, README.md). |
| `tools/build-beta.js` | NEW: builds `beta/`. |
| `tools/export-lesson-text.js`, `tools/export-activity-text.js` | NEW: write the review text files from the game (read-only). |
| `tests/beta-saves-node.js` | NEW, 48 checks: synthetic profiles shaped like v15–v25 saves, backup and restore into a fresh profile, 9 kinds of bad file rejected with progress unchanged, full/failing storage, damaged saves kept. It fails 8 of 48 on v25 without the fix. |
| `tests/beta-campaign-node.js` | NEW, 13 checks: all 40 lessons played in order, in reverse and department by department through the game's own LESSON module; count, 12 badges, finale, Lead Nurse/Lead Doctor, all 9 team roles; a returning v24 player and an early v16 player. |
| `tests/beta-build-node.js` | NEW, 13 checks: the beta folder is exact, CSP hashes match, no outside connections, no personal details or emails, no built-in saves. |
| `review/` | NEW: the text exports, Claude's medical check, the clinician checklist. |
| launcher + `PLAYTEST-IPHONE-V25.md` | Point at this branch and the new SHA-256. |

## Evidence (exact)

Cloud container, Node 22, **no browser** (Playwright browser downloads are disabled in this container):
beta-saves 48/48 · beta-campaign 13/13 · beta-build 13/13 · cartoon-v25-node 28/28 · cartoon-demo-smoke 19/19 · nes-demo-smoke 24/24 ·
backup-unit 77/77 · progress-unit 1055/1055 · `index.html` MD5 34077cf6… unchanged.

**Not run here:** every browser suite (v17–v25 lessons, savecheck, badges, finale, pre-flight, camera sweep), Safari, real phones.
They need to run on Jason's PC (headless, in the background) or in Codex if it has a browser, before the playtest. The code change is
small and Node-tested, but it is in the save path every suite uses, so please run at least: `cartoon-v24-savecheck`, `cartoon-v25-lessons`,
`cartoon-v18-rooms`, `iphone-playtest-preflight`.

## Accessibility, touch, mobile and audio

A read-through found the game already has: 44 px buttons and chips, focus rings, a focus trap in cards and lessons, reduced-motion
support, tap-to-walk and pinch zoom, read-aloud, sound off until the player chooses, ARIA dialogs and pressed states. No UI was changed in
the cloud because nothing can be checked on screen here. Candidates for after the browser run: the conversation's read-aloud button is
40 px (others 44), and the start screen's colour swatches shrink to 34 px on small phones.
