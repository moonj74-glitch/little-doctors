# Little Doctors: handoff to a new conversation

Written 2026-11-16 by Claude Code at the end of a cloud session, for a new Claude conversation working on Jason's own computer.
Read this first, then `CURRENT_WORK.md` (the running log of every build, newest at the top) and, if you are touching lessons,
`CURRICULUM-3D.md`. Everything below was true when written; check the branch tips with `git log` before relying on a commit id.

---

## 1. What we are building

**Little Doctors** is Jason Moon's medical-learning game for children. A child plays a young doctor at Riverbend Kids' Hospital,
meets patients, and learns how the body works and how doctors help (pulse, stethoscope, X-rays, breathing, teeth, eyes, and so on).
It is gentle: wrong answers lead to help and another try, nothing is punished, and every fact comes from cited child-health sources.

There are three playable files in the repository, all single self-contained HTML pages (no build step, no server code, no external
dependencies at run time):

| File | What it is | Status |
| --- | --- | --- |
| `index.html` | **The original game**, v1.6. 12 specialties, 36 patient cases, its own save. | **Stable release. Never change it.** MD5 must stay `34077cf60a8c1626d8a2fc87e0fc8444`. |
| `cartoon-demo.html` | **The 3D cartoon hospital** (three.js r158 inlined). The thing we are building. | Newest: v25 on branch `claude/little-doctors-dec5` (2026-12-05: 40 lessons and the Nurse/Doctor titles; browser suites not yet run on it). This table was written at v19; `CURRENT_WORK.md` has every build since. |
| `nes-demo.html` | An earlier retro-style demo. | Kept as it is; its smoke test must keep passing. |

**The 3D cartoon hospital, in short:** three floors and 12 departments (Cardiology, Orthopedics, Respiratory, Dentistry on the
ground floor; ENT, Optometry, Dermatology, Neurology on Floor 2; Gastroenterology, Nephrology & Urology, Immunology, Endocrinology on
Floor 3), joined by a lift. Patients and staff walk about on a simulated day. Each department has two lessons (24 in all), built from
the original game's own cases: same words, steps, answers and sources, played as Show, then Practice, then Apply, then Feedback. One lesson (Cardiology
Lesson 2, "Listening to Zoe's heart") is played **inside the room** with Zoe as a 3D character; the other 23 still use a panel.
There is a make-your-own-doctor start screen, a guide to the first patient (Zoe), a "Next" chip suggesting what to do, see-through walls
and see-through people so the player is never hidden, tap-to-walk, stickers and drawings on lobby walls, read-aloud, and a backup file.

The 12 third cases of each specialty (36 cases, 24 used) are deliberately unused in 3D so far; they stay in the original game.

---

## 2. Where everything is

- **Repository:** `github.com/moonj74-glitch/little-doctors`.
- **Get the current work:**
  ```
  git clone https://github.com/moonj74-glitch/little-doctors.git
  cd little-doctors
  git checkout claude/cartoon-rooms-v19
  ```

### Branches that matter

| Branch | Tip | What it is |
| --- | --- | --- |
| `claude/cartoon-rooms-v19` | `0f0e3de` + this handoff | **Latest and recommended.** v19 = v18 + Next chip, see-through people, read-aloud for cards and conversations, phone directory layout. Fully tested (see 4). |
| `claude/cartoon-rooms-v18` | `9a707bb` | v18: Zoe's lesson in the room, see-through walls, tap-to-walk, start screen, rewards, read-aloud, backup. v19 is built on it. |
| `claude/cartoon-kid-phone-v18` | `0a2f680` | **A second, parallel "v18"** made by another Claude session from the same v17. It overlaps (top bar, read-aloud, welcome). Not merged with ours. Its one feature we do not have: **Nurse Kofi walks the player to the first patient**. **Jason chose `cartoon-rooms-v19` as the base on 2026-11-16**; keep this branch, do not merge it. |
| `claude/cartoon-hospital-v17` / `claude/cartoon-v17-iphone-playtest` | `e227bc1` / `519e849` | v17 (three floors, 24 lessons) and its playtest helpers. |
| `main` | `e53df87` | The original game v1.6. **Do not merge anything into main** unless Jason says so. |
| `claude/optimistic-brown-1hwjm5` | same as v19 | Only the cloud session's own branch; ignore it. |

Older branches (`cartoon-lobby-v12`, `cartoon-polish-v13`, `cartoon-reconcile-v14`, `cartoon-life-v15`, `cartoon-world-v16`, `vibe/*`,
`security/*`, `feature/*`, `integration/*`) are history. Do not delete any branch.

### Files in the repository (on the v19 branch)

| Path | What |
| --- | --- |
| `cartoon-demo.html` | The 3D hospital. Two `<script>` blocks: three.js r158 first, then the game. About 8,000 lines. |
| `_headers` | Security headers (Content-Security-Policy with a sha256 hash of every inline script). Used by the host and by every test. |
| `tools/update-csp.js` | **Run after any change inside a `<script>` block**: `node tools/update-csp.js`. Otherwise the page is blocked under the CSP and the tests fail. |
| `tools/iphone-playtest/` | Windows launcher (`Start-iPhone-Playtest.cmd` runs `serve-iphone-playtest.ps1`): serves `cartoon-demo.html` on the home Wi-Fi so Jason's iPhone can open it. It **refuses to run unless the file's SHA-256 matches `$ExpectedSha256`**, so update that line after changing the game. Keep both files plain ASCII; the `.cmd` keeps Windows line endings. |
| `PLAYTEST-IPHONE-V19.md` | Jason's step-by-step iPhone playtest and checklist for v19. |
| `CURRENT_WORK.md` | The build log: every version's changes, test results, what was not tested, next step. Prepend a new section for each build. |
| `CURRICULUM-3D.md` | Which original case each of the 24 lessons uses, what it teaches, its sources, and medical-review status. |
| `tests/` | All automated checks (see 5). `tests/fixtures/` holds test data. |
| `qa/cartoon-v14` … `qa/cartoon-v19` | Saved test logs, performance numbers and screenshots per build. |

---

## 3. Where we are in the process

- **v19 is finished, committed, pushed and fully verified in headless Chromium.** Nothing is merged, published or deployed.
- **Waiting on Jason:**
  1. **The real iPhone playtest** with `PLAYTEST-IPHONE-V19.md`. Nothing has ever been run on a real iPhone, in Safari/WebKit,
     on a real graphics chip, or with a real speech voice. The key questions: is Zoe's lesson-in-the-room better than the panel?
     Does Safari's voice read smoothly? Is it fast enough? Does it make sense to a child?
  2. ~~Which v18 line is the base~~ **Decided 2026-11-16: `cartoon-rooms-v19`.** The one thing worth bringing over from
     `cartoon-kid-phone-v18` is Nurse Kofi walking the player to the first patient (only when Jason asks).
- **Held until Jason judges Zoe's staged lesson:** do not stage the other 23 lessons in the room yet.
- **Deployment** is GPT's job (a private ChatGPT Sites link). Claude does not deploy, publish, or change the hosted version.

### Likely next jobs (only when Jason asks)
- Act on his playtest notes (fix what he found).
- If he likes the in-room lesson: stage more lessons (the STAGE system already handles examine steps with head/wrist/tummy/chest/foot
  spots, decisions and journeys; sliders, sorting, labs and procedures would need new staging).
- Bring over Kofi's walk-to-the-patient welcome from `claude/cartoon-kid-phone-v18`.
- Lessons from the 12 unused third cases (a curriculum decision for Jason/GPT first).
- Clinician review of lesson wording (never done; see `CURRICULUM-3D.md`).

---

## 4. Test results for the current build

On `cartoon-demo.html` at commit `346ef38` (unchanged since; MD5 `2a01b7d1bde91c7cf2a8e8894abc7212`), all passing:
v19 checks 32/32 · camera sweep 896/896 · v18 76/76 · v17 37/37 · v16 52/52 · v15 life 32/32 · v15 soak 8/8 · v13 19/19 ·
iPhone pre-flight 29/29 (Chromium iPhone 13 emulation, not Safari) · cartoon-demo-smoke 19/19 · nes-demo-smoke 24/24 ·
browser-v151 17/17 (original game) · backup-unit 77/77 · progress-unit 1055/1055. Logs in `qa/cartoon-v19/`.

Performance (draw calls / triangles, emulated iPhone 13): lobby 54 / 56k, lobby after 5 minutes 62 / 66k, Cardiology 51 / 66k,
upper halls 48–51 / 65–70k. Same as v18. Real-phone frame rate unmeasured. Pixel ratio is capped at 2 with automatic resolution scaling.

---

## 5. How to work on it

### Requirements
- Node.js (v18 or later) and Playwright with Chromium: `npm install playwright` then `npx playwright install chromium`
  (the tests do `require('playwright')` and exit with code 2 if it is missing). There is no package.json. If you install it inside the repository, do not commit `node_modules`.

### The loop
1. Edit `cartoon-demo.html` (the game is the second `<script>` block).
2. `node tools/update-csp.js` (every time a script changes).
3. Quick check: `node tests/cartoon-demo-smoke.js` (seconds).
4. The relevant browser test, e.g. `node tests/cartoon-v19-next.js` (~5–7 min) or `node tests/cartoon-v18-rooms.js` (~10–18 min).
5. Before calling a build done, run **every** suite in `tests/` (the camera sweep takes 25–60 min; the rest about 45 min together).
6. Point the iPhone launcher at the new file: put the new SHA-256 in `$ExpectedSha256` in `tools/iphone-playtest/serve-iphone-playtest.ps1`
   (`certutil -hashfile cartoon-demo.html SHA256` on Windows, `sha256sum` elsewhere), and relabel the version if it changed.
7. Prepend a section to `CURRENT_WORK.md`; save logs to `qa/cartoon-vNN/`; update the playtest guide.
8. Commit on a **new branch** for a new version (e.g. `claude/cartoon-rooms-v20` from v19); push it. Never commit to `main`.

### How the tests work (read before trusting or changing one)
- They serve the page with the exact `_headers` CSP, in headless Chromium with software rendering
  (`--use-angle=swiftshader --enable-unsafe-swiftshader`).
- Time is fixed: `requestAnimationFrame` is replaced and the test calls `__pump(n)` to advance n frames at 60 fps. `?seed=3` fixes the
  simulated day.
- They read and steer the game through `window.__NES_DEMO__` (read-only state hooks plus `teleport`, `setCam`, `interact`, and so on).
  Real clicks, taps and keys are used for the things being judged.
- If a reload or navigation hangs, call `__NES_DEMO__.pixels(0,0,2,2)` first: pumped frames can outrun the software renderer.
- Report results exactly; never claim iPhone, Safari or real-device testing that did not happen.

### Code map of `cartoon-demo.html` (search for these names)
- `Mesher` (merged geometry), `toonMat`, `outlineOf` (character outlines).
- `CUTAWAY`, `CUT`, `cutCompile` / `cutPatch` (see-through walls, signs, boards, pot plants), `cutCompilePeople` / `cutPatchPeople`
  (see-through people; never the player, who is built with `me: true`). `?oldcam` restores the pre-v18 camera for comparison.
- `buildPerson` (detailed characters: player, Nurse Kofi = `receptionist`, Dr. Ada = `roamer`), `buildLite` (the crowd).
- `LIFE` (the simulated day: patients, staff, walking network, tasks, conversations, guide arrow).
- `LESSON` (24 lessons, step renderers copied from the original game), `STAGE` and `STAGED` (Zoe's in-room lesson, `"stage": true` on `cardio-2`).
- `GOAL` (first patient), `NEXT` / `nextPick` (the Next chip), `buildRewardWalls`, `zoeDrawing`.
- `SPEAK` (read-aloud: pieces of at most 180 characters, music ducking), `cardText` / `cardVoiceInit` (cards read aloud), `AUDIO`.
- `showCard` / `hideCard` (pop-up cards), `openDirectory`, `dirGuide`, `travelTo`, `walkTo` / `planWalk` (tap to walk).
- `backupText` / `backupCheck` / `backupApply` (validated backup file), `BACKUP_VERSION = 1`.
- Floors sit at x offsets 0 / 40 / 80; only the current floor is drawn (`floorGroups`, `showFloor`).

### Saves
- `littleDoctors.save.v3` is **the original game's save. The 3D hospital never reads or writes it.** Tests check it stays byte-identical.
- `littleDoctors.cartoonDemo.v1` is the 3D hospital's save. Fields may only be **added, optional, with old saves still loading**
  (every v15–v19 save loads today). Current optional fields include `shirt`, `look {skin, hair, style}`, `name`, `firstDone`,
  `readAloud`, `audio`, `lessons {id: date}`, `lessonAt {id: step}`, `helped`. `…v1.previous` keeps one copy replaced by a restore.

---

## 6. Jason's standing rules (keep every one)

- Work in this repository on an isolated development branch. **No merging into main, no publishing, no deploying, no pull requests** unless Jason asks.
- **Preserve the original game** (`index.html`, its 36 cases, its saves, its stable release) and all established content and features.
- No save-format change without a verified migration; additive optional fields only.
- **No unsupported medical claims.** Lesson content comes from the original game's cases and cited sources; new text should be interface wording only.
- No paid services, no new external dependencies, never expose credentials.
- Commit and push finished pieces as you go so nothing is lost.
- Be exact about evidence. Say what was and was not tested.
- Ask Jason only about genuine blockers or decisions that are his (like which branch is the base); otherwise proceed.
- Do not stage more lessons in the room until Jason has judged Zoe's.

### How Jason likes replies
- Start with `Received by: Claude Code` (or whatever you actually are).
- Plain, conversational English; no jargon; lead with the outcome. Say what works, where it is, what was checked, what remains.
- End with two lines: the project code and revision, then `This goes to Jason.` This project's reports are numbered
  **LD NESvN**; the last one was **LD NESv22** (v19), so the next build report is **LD NESv23**.
- If there is nothing to copy or download, say "Nothing to copy or download" and the next action.

### Who does what
- **Jason** decides, playtests on his iPhone, and passes work between AIs.
- **ChatGPT (GPT)** writes prompts, reviews, and hosts the private playtest link (ChatGPT Sites).
- **Claude** builds and tests the game.

---

## 7. Version history (3D hospital)

| Version | Report | What it added |
| --- | --- | --- |
| v12 | — | The cartoon lobby. |
| v13 | — | Cartoon polish (two parallel builds). |
| v14 | LD NESv14 | Reconciled the two v13 builds; camera that avoids walls. |
| v15 | LD NESv15 | A living hospital: patients and staff on a simulated day, tasks, ECG and X-ray activities. |
| v16 | LD NESv16 | Respiratory and Dentistry wings, talk to anyone, more activities. |
| v17 | LD NESv17 | Three floors, 12 departments, 24 lessons from the original cases, lift, directory, sticker book. |
| — | LD NESv19 | iPhone playtest preparation (launcher, pre-flight test, guide). |
| v18 | LD NESv21 | Zoe's lesson in the room; see-through walls; tap to walk; child's top bar; make your doctor; rewards walls; read-aloud; backup. |
| v19 | LD NESv22 | Next chip; see-through people; read-aloud for cards and conversations; phone directory layout; lesson-card highlight. |

Full details of each, including what was found and fixed along the way, are in `CURRENT_WORK.md`.
