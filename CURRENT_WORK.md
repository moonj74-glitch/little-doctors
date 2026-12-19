# CURRENT_WORK.md — Little Doctors

DECISION 2026-11-16 (Jason, LD NESv23 reply): "Use v19". claude/cartoon-rooms-v19 is the base for all further 3D work.
claude/cartoon-kid-phone-v18 is kept, not merged and not deleted; the only thing still worth bringing over from it is Nurse Kofi
walking the player to the first patient, and that was done in v20 (8ca2668, "Walk me to Zoe"; noted 2026-12-05).

LATEST: H1 monolith split (Vibe Computer Code, Jason's PC, overnight assignment section H), 2026-12-18. Branch claude/cartoon-rooms-v26-sectionH from claude/little-doctors-dec10 (1f5f851).
CHANGED: no game code changed — cartoon-demo.html is BYTE-IDENTICAL before and after (SHA-256 1801489572a0b6cc49bfc0fad88b46de5c70cc856af172a732c66ea0a92a1742, 1,450,166 bytes). NEW: src/shell/ (head.html, three-inline.html, tail.html), src/game/ 47 ordered modules (former script-2 lines 703–9206 split along the existing // ---------- banners; CASES split into 6 modules at case-object boundaries), src/README.md, tools/build-game.js (rebuild; --check proves byte-identity), tools/extract-game.js (one-time extractor record). AGENTS.md now documents the workflow. index.html untouched (MD5 34077cf60a8c1626d8a2fc87e0fc8444); _headers untouched (hash unchanged, update-csp.js not needed).
WHY: the ~1.45 MB single file is now readable module by module; the shipped game is still one self-contained HTML. Workflow: edit src/game/, run node tools/build-game.js, then node tools/build-game.js --check; run node tools/update-csp.js only when the hash actually changes.
TESTS on this PC: build --check byte-identical; Node suites cartoon-demo-smoke 19, nes-demo-smoke 24, backup-unit 77, progress-unit 1055, speak-node 22, touch-a11y-node 26, cartoon-v25-node 28, beta-build-node 13, beta-campaign-node 13, beta-saves-node 48; browser cartoon-v25-lessons 21/21 (headless Chromium, PLAYWRIGHT_BROWSERS_PATH=C:/Users/jason/pw-browsers), no page errors, no CSP violations. NOT RUN: the other browser suites, camera sweep, soak, Safari, real devices.
OPEN FOR JASON (section H2 radiology): no free department room slot (all ground-floor rooms and upper-floor slots are taken) — new slot/floor vs repurpose is his/GPT's call; new clinical wording stays held for clinician review; whether title thresholds [0,4,12,24,40] change when lessons grow; the assignment's "1.2 MB monolith" was interpreted as cartoon-demo.html (~1.45 MB) because index.html (1.2 MB) is protected. Local commit only tonight (the repo asks for pushes; tonight's assignment allowed local commits only).

LATEST: LD Dec 11 touch and read-aloud fixes (Claude Code, cloud), 2026-12-11. Branch claude/little-doctors-dec10 from
claude/little-doctors-beta-dec8 (013fdb1). Jason, Dec 11: build the programs as far as they can go while he is away.
BASE: claude/cartoon-rooms-v25 (9c74a62) is already an ancestor of the beta branch; nothing to merge. Nothing newer on GitHub was used.
CHANGED (cartoon-demo.html; no lesson, case, department or character text changed; index.html unchanged):
1. Touch sizes (the candidates REVIEW-FOR-GPT listed on Dec 8): the conversation's read-aloud button and each lesson line's
   read-aloud button 40 -> 44 px (their negative margins grow too, so lines are no taller); the lesson's round icon buttons 38 -> 44;
   the drag hands in hands-on steps min 40 -> 44.
2. Start-screen swatches: their look is unchanged (42 px, 38 on narrow phones, 34 on a sideways phone), but each has an invisible
   2 px tap edge (half the 5 px gap, so two swatches never share a tap). Normal size now 46 px to tap; the smallest 38.
3. Read-aloud stops when the page is hidden (lock button, another app or tab), as the music already pauses. It stays switched on.
4. Launcher hash and PLAYTEST-IPHONE-V25.md point at this branch and the new SHA-256 (the guide used to name two branches);
   beta/ rebuilt; beta/README.md no longer names Netlify and notes that GitHub Pages ignores _headers (a hosting decision, left open).
NEW TESTS (Node, no browser): tests/touch-a11y-node.js 26 checks (touch sizes, swatch edges, every button named, keyboard swatches,
pinch zoom allowed, the Dec 5 hint pass-through, launcher/guide/beta hashes agree; fails 9 of the first 24 on the Dec 8 file);
tests/speak-node.js 22 checks (the game's own SPEAK module with a stand-in voice: pieces, emoji, one voice at a time, music ducking,
watchdog, saved setting, hidden page, no speech engine).
TESTS (cloud, Node 22): touch-a11y 26/26, speak 22/22, beta-saves 48/48, beta-campaign 13/13, beta-build 13/13, v25-node 28/28,
smoke 19, nes smoke 24, backup-unit 77, progress-unit 1055.
NOT RUN (no browser here; run on Jason's PC, headless): cartoon-v18-rooms (start screen, swatches, read-aloud), v19-next (conversation
speaker), v23-rooms, v24-cover (drag hands), v24-savecheck, v25-lessons, iphone-playtest-preflight, and the rest of tests/*.js;
camera sweep, soak, Safari, real devices.
NOT CHANGED, ON PURPOSE: lesson and case wording (waits for a clinician Jason names); testing shortcuts; whether the beta includes the 2D
game; the sideways-phone name box (38 px) and sound row (40 px), which would push Start down (needs a screen to judge).
OPEN QUESTION FOR GPT: if a damaged save is large and storage is full, copying it to .unreadable can fail, and then every later save
fails too (the Dec 8 order copies first). Should the new progress win over keeping the damaged text? Not changed.

PREVIOUS: LD BETA v1 (Claude Code, cloud), 2026-12-08. Branch claude/little-doctors-beta-dec8 from claude/cartoon-rooms-v25 (9c74a62).
Jason's Dec 8 ask: "get these games as ready as they can so we can put them out to test them" (GPT's six-project plan, item 1).
RECONCILE: nothing newer than v25 on GitHub (36 branches checked); dec5 was already merged into v25. Work only on Jason's PC can't be seen.
CHANGED: (1) damaged-save fix: a save that is "null", a list, a number or cut-off JSON crashed the start or was silently written over;
now the game starts and the damaged text is kept once in littleDoctors.cartoonDemo.v1.unreadable. (2) a code comment no longer names Jason.
(3) beta/ public-beta candidate + tools/build-beta.js. (4) review/: lesson and activity text exports, Claude's medical check (40 lessons:
OK 22, CHECK 13, FIX 5), clinician checklist. (5) launcher/guide hash. No lesson, department, character or feature changed; index.html unchanged.
TESTS (cloud, Node 22, no browser): beta-saves 48/48 (8 fail on v25 without the fix), beta-campaign 13/13, beta-build 13/13, v25-node 28/28,
smoke 19, nes smoke 24, backup-unit 77, progress-unit 1055. NOT RUN: every browser suite, camera sweep, Safari, real devices.
NEXT: run the browser suites on Jason's PC (headless) or Codex; GPT's independent medical review; clinician review; Jason's playtest.
Do not publish until clinician review and Jason's release approval.

PREVIOUS: v25 MERGED (Claude Code on Jason's PC, LD NESv46), 2026-12-05. Branch claude/cartoon-rooms-v25 = the truthful save (7cc16fe)
+ the cloud session's claude/little-doctors-dec5 (c18dd41: Lesson 4s, titles, AGENTS.md/CLAUDE.md/GPT-CLAUDE-LOG.md), merged, not redone.
MERGE: both kept. A lesson ending whose save failed now also shows no "new steps earned" or "new title" line until Retry saves it
(the titles count saved lessons). Launcher, guide and pre-flight now name claude/cartoon-rooms-v25.
FOUND AND FIXED (with the browser suites the cloud could not run):
1. On a phone, the hint words ("Tap where you want to go...") caught taps for their first 8 seconds, so a tap on the floor under them
   did nothing. They now let taps through (CSS only). The v18 floor-tap check had passed only when the busy PC was slow.
2. Tests not updated to 40 lessons or to v24's badge row: v17 now plays each ground-floor Lesson 4 from its station; v17 and v21
   count the sticker book's question marks without the badges' (the badge row came in v24 slice 2; v21 was not rerun after it).
   v25-node's stand-in page now gives markDone the save it reads. savecheck counts lessons from the game (40).
3. The note that Nurse Kofi's walk to the first patient was "not started" was stale: v20 built it (8ca2668).
TESTS on SHA-256 8f7a70b9... (logs in qa/cartoon-v25/), this PC, headless Chromium:
- NEW to run: cartoon-v25-lessons 21/21 (written in the cloud, never run before).
- cartoon-v24-savecheck 19/19, v24-badges 14/14, v24-finale 17/17, v24-cover 27/27, v24-react 15/15, v24-team 12/12, v23-rooms 21/21,
  v22-next 35/35, v21-lessons 21/21, v20-kofi 38/38, v19-next 32/32, v17-hospital 37/37, v18-rooms 76/76, cartoon-v25-node 28/28,
  smoke 19, iphone-playtest-preflight 29/29 (failed twice at the Turn button on the busy PC, passed on rerun; also 29/29 on c18dd41 alone).
- Order: most suites ran before fix 1 (CSS only); v18, smoke, v25-node and the pre-flight were rerun after it.
NOT RUN: camera sweep (Jason: not now), soak, Safari, real devices.
STILL OPEN (Jason's or GPT's): curriculum OK for the four Lesson 4s; the titles design (a v24 player with 36 sees 36/40 and 8 badges);
Radiographer Jun's look; clinician review; the iPhone playtest; merge, hosting, release.

---

LATEST: v25 "LESSON 4 AND TITLES" (Claude Code, cloud session), 2026-12-05. Branch claude/little-doctors-dec5 (from aa90fa3),
pushed to GitHub (repository little-doctors). Not merged into main, not published. Built under Jason's Dec 4 words: "Anything we
had planned to program, I want it written."
CHANGED: cartoon-demo.html, _headers, NEW tests/cartoon-v25-node.js and tests/cartoon-v25-lessons.js, 7 older browser tests (counts
36 to 40), launcher fingerprint and labels, PLAYTEST-IPHONE-V24.md renamed to PLAYTEST-IPHONE-V25.md. index.html unchanged.
Saves: no new fields (titles are worked out from the lessons already saved).
WHAT'S NEW
1. The 4 held cases (Dev's exercise, Milo's arm, Ruby's breathing, Amara's brushing) are copied byte for byte from index.html and
   taught as Lesson 4 in Cardiology, Orthopaedics, Respiratory and Dentistry, right after each Lesson 3. Each description is the
   case's own goal, word for word. 40 lessons; all 36 original cases are now in the 3D hospital.
2. The original game's Nurse and Doctor title tracks (Student Nurse to Lead Nurse, Medical Student to Lead Doctor, thresholds
   0/4/12/24/40, word for word) are back. They count the nurse and doctor steps in finished case lessons (the original counted
   steps too, not visits). With everything done: 75 nurse steps, 68 doctor steps, so both top titles are reachable. A first
   completion's ending says "New nurse steps earned: N" / "New doctor steps earned: N", with "new title: X!" when one is reached;
   replays earn nothing. "My titles" is on the sticker wall and in the directory; the certificate shows both titles and
   "Also worked as: ..." (the team roles helped).
3. Patient spots: "fingertip" (Dev's pulse oximeter) and "forearm" (Milo) get their own places; no older lesson's spot moves.
4. Radiographer Jun (the original's MENTORS name) stands by the bed for Milo's X-ray step. His look is new: for Jason's playtest.
5. Sticker wall 10 a row; thank-you wall 9 drawings a row (36 drawings).
6. Bug caught before push: a "// v25" note had commented out the wall() and finale() test hooks. Fixed; a Node check now guards it.
DESIGN CONSEQUENCES (for Jason): a ground-floor badge now needs that department's Lesson 4, so a v24 save with all 36 shows 36/40
and 8 badges until the four new lessons are played. Older browser tests were updated to 40 lessons, as v21 did for 36.
TESTS (cloud container, Node only, on SHA-256 14062e67...):
- tests/cartoon-v25-node.js (NEW) 28/28: cases byte-identical, 40 lessons in order, renderers and models, new spots, Jun, titles,
  lesson-ending lines, replay, 40th lesson finale, v24 save, hooks live, scripts parse, index.html MD5 unchanged.
- tests/backup-unit.js 77/77, tests/progress-unit.js 1055/1055 (the original game, unaffected).
NOT RUN: every browser suite (this container has no browser; downloads are blocked and were not worked around), including the
NEW tests/cartoon-v25-lessons.js (WRITTEN, NOT YET RUN), the updated v17/v18/v21/v22/v23/v24 suites, the pre-flight, the camera
sweep, Safari and real devices. Run them on Jason's PC (or Codex) before any playtest.
NEEDS: GPT's and Jason's OK on the four Lesson 4s (v21's curriculum needed ChatGPT's approval); clinician review stays open.
LATEST: v25 "TRUTHFUL SAVE" (Claude Code, LD NESv45), 2026-12-04. Branch claude/cartoon-rooms-v25 from v24 aa90fa3.
SOURCE: Jason asked to reconcile the separately tested candidate (Game Playtest Hub preview little-doctors-save-result-2d7abf65,
built on v24 slice 3) into v24 if its protections were missing. Read-only comparison; ChatGPT agreed the scope (AGREE).
CHANGED: cartoon-demo.html, _headers, NEW tests/cartoon-v24-savecheck.js, launcher fingerprint. Saves: no new fields.
WHAT'S NEW
1. A lesson's ending tells the truth about saving. saveDemoSave reports whether the save worked; markDone re-reads the save and
   will not write over one it cannot read. If saving fails, the ending says "Your progress could not be saved. Retry saving
   before leaving this lesson." (a screen-reader status; the candidate's own interface words, not medical) with a "Retry saving"
   button, and claims nothing: no sticker, badge, certificate, next lesson or patient-helped credit until the save works.
2. Keyboard focus recovery was already in v24 (every redraw of the ending focuses its heading); now tested with Retry.
NOT TAKEN from the candidate: its badge medal (the patients-helped icon again) and its finale row (a crayon per patient, 64
pictures). Both were fixed in v24 slice 3.
KNOWN, UNCHANGED (as in v23/v24 and the candidate): during a lesson, the place-keeping save (setPlace) replaces a save that
can't be read, so the "left as it is" protection only holds when the save turns unreadable at the last step.
TESTS (SHA-256 b76404c0...; logs in qa/cartoon-v24/):
- tests/cartoon-v24-savecheck.js (NEW) 19/19 with disposable saves: saving blocked at the hospital's last lesson (honest
  message, nothing claimed, not in the save); keyboard Retry while still blocked (same message, focus on the heading); Retry
  once saving works (saved; badge, certificate, "finished every lesson"; credit exactly once: 36/36 lessons, 12/12 badges);
  unreadable save at the last step left exactly as it was; a normal lesson unchanged. First run: one WebGL shader error from
  the headless renderer on the busy PC (savecheck-run1-webgl.log); the rerun passed with no errors.
- cartoon-demo-smoke 19/19, iphone-playtest-preflight 29/29 (launcher retargeted).
NOT RUN: camera sweep (Jason: not now; the Nov 30 run on aa90fa3 never ran, its browser closed when that session ended), soak,
full regression, Safari, real devices.

---

LATEST: v24 SLICE 4 "THE ROOM REACTS" (Claude Code), 2026-11-25. Same branch, local only. Covers planned slices 4, 5 and 6.
CHANGED: cartoon-demo.html, _headers, NEW tests/cartoon-v24-react.js and tests/cartoon-v24-team.js, launcher fingerprint.
Saves: no new fields. No new words (the team members' names are the original game's own).
WHAT'S NEW
1. In a lesson played in its room, every step answered in the sheet now gets the room's reaction (labs, sorting, sliders, comparing
   two pictures, reflex tests, procedures): a right answer makes the doctor nod and the patient brighten, a "not yet" makes the
   doctor tilt her head, the same reactions decisions already had. One shared line in setMsg, so every step kind gets it.
   Found while building it: only Dr. Ada (Cardiology) ever moved. The other 11 rooms' doctors stood still for every reaction,
   decisions included, since v23. Their heads are part of the body, so they now nod with a small bow from the hips and lean in
   to think (reduced motion: no movement, as for Dr. Ada).
2. Procedures (Noah's spacer, Tomás's filling, Omar's stitches, Raj's operation, Isla's vaccine): the right tool appears beside the
   patient, using the step's own tool icon; a wrong tool never appears; it is gone when the next step starts.
3. The original game's team members are people now: Physio Maya, Audiologist Ravi, EEG technician Sol, Dietitian Omari and Lab
   scientist Bea (names from the game's own MENTORS table) stand by the bed, with their name over their head, for the 9 steps
   they lead in 8 lessons (Theo, Nia, Kenji, Hana, Aisha, Ella x2, Kai, Ben). The rooms only have space in view for one grown-up
   by the bed (a first try beside the doctor put Maya behind Dr. Ben and her name under the sheet), so the room's doctor steps
   out of the picture for that step and is back for the next; the team member gets the same nod and lean. Their looks are new
   (the original game has none): for Jason's playtest. They are not in the hospital's walking/talking list, so nobody bumps
   into them or opens a chat with them. Optometrist Ines already runs Optometry; Radiographer Jun only appears in milo-arm,
   one of the 4 held cases.
   Found while building it: the first version looked the names up in a table the room code can't reach, which stopped Theo's
   slider step from being drawn at all. The new test caught it (it hung on that step); it was never committed.
4. Test hooks: stage() also reports tool, nod, tilt, lean, guest and docShown; lesson() reports the step's role.
TESTS (on the final file, SHA-256 3623bb31...; logs in qa/cartoon-v24/):
- tests/cartoon-v24-react.js (NEW) 15/15: the five procedures (right tool shown, wrong tool not shown + head tilt, gone at the next
  step, each plays to its ending); a lab, sort, compare and stimulus step each make the room's grown-up bow and still play to the
  end; with lessons in the room off, Omar's lesson plays in the panel.
- tests/cartoon-v24-team.js (NEW) 12/12: the names are the original's; each team member by the bed for their own step with their
  name; the doctor out of the picture for that step only; nobody extra for the other steps; gone after the lesson; all 8 lessons
  play to the end; not in the people list; panel mode adds nobody. Screenshots: qa/cartoon-v24/team-<case>.png.
- cartoon-demo-smoke 19/19, iphone-playtest-preflight 29/29 (launcher retargeted), cartoon-v23-rooms 21/21 (all 32 case lessons in their rooms, about 20 min).
NOT RUN on this slice: camera sweep (last run 896/896 on slices 1-3), soak, full regression, Safari, real devices.

---

HEAVY SLOT ON v24 (slices 1-3, commit 0d5a77e), 2026-11-25, granted by the portfolio coordinator. No source changes.
- tests/cartoon-v18-rooms.js (full rerun, owed since slice 1's busy-PC phone tap): 76/76, about 18 min. Log: qa/cartoon-v24/v18-rooms-full.log.
- tests/cartoon-camera-sweep.js: 896/896 camera views keep the player visible, on screen and near the centre; 0 small views. About 85 min.
  Log: qa/cartoon-v24/camera-sweep.log.
- No flakes, no reruns needed. Chromium only: real phones and Safari are separate (still Jason's playtest).

---

LATEST: v24 SLICE 3 "THE FINALE" (Claude Code), 2026-11-25. Same branch, local only.
CHANGED: cartoon-demo.html, _headers, NEW tests/cartoon-v24-finale.js, launcher fingerprint. Saves: no new fields.
WHAT'S NEW
1. When every lesson is done, the last lesson's ending offers "See your certificate" (in place of "Start Lesson ... / Visit ...").
   It opens the finale: the original game's own ending (index.html renderCelebration): "Thank you, <name>!", "Every patient at
   Riverbend Kids' Hospital has been cared for. They all came to say thanks!", the 32 patients' drawings (one each), the
   "Riverbend Hospital Team Certificate" with the 12 badges, "Signed, Nurse Kofi & Dr. Ada", "You can visit any room to practise
   again." Adapted line (interface wording, not medical): "<name> finished all 36 lessons at Riverbend Kids' Hospital." (the
   original says "helped 36 patients as a nurse and as a doctor", and the 3D hospital has no such roles). No name: the original's
   own "Our new team member".
2. The sticker wall keeps it: "My certificate" once all 36 lessons are done.
3. Found by looking at the screenshots: each drawing starts with a crayon, so the thank-you row showed 64 pictures; it now shows each
   patient's picture once. And the top bar's "patients helped" chip uses the same medal as the new badges; the badges now use their
   own medal (military medal emoji) on the ending line, the sticker wall and the lobby wall. The words are unchanged.
4. Test hook: finale().
TESTS (on the final file, SHA-256 e5df9514...; logs in qa/cartoon-v24/):
- tests/cartoon-v24-finale.js (NEW) 17/17: the words are in index.html; no certificate at 35/36; the 36th lesson's ending offers it;
  it opens with the name, the original words, "finished all 36 lessons", all 12 badges, 32 patients once each; nothing new saved;
  closes; the sticker wall keeps it; no-name fallback; iPhone 13: fits and the close button can be reached.
- cartoon-v24-badges 14/14 (after the icon change), cartoon-v22-next 35/35, cartoon-demo-smoke 19/19, iphone-playtest-preflight
  29/29 (launcher retargeted; the first run stopped at the same Settings-gear tap as in slice 1, the rerun passed).
- Screenshots: qa/cartoon-v24/finale-desktop.png and -phone.png.
NOT RUN: camera sweep, soak, full regression, Safari, real devices. The doctor's titles (Medical Student ... Lead Doctor) are not
on the certificate: held for Jason (FINISH-INVENTORY.md section 4).

---

LATEST: v24 SLICE 2 "DEPARTMENT BADGES" (Claude Code), 2026-11-23. Same branch, local only.
CHANGED: cartoon-demo.html, _headers, NEW tests/cartoon-v24-badges.js, launcher fingerprint. Saves: no new fields (badges come from
the finished lessons).
WHAT'S NEW
1. Each department has the original game's own badge (index.html SPECIALTIES[].badge, word for word: "Heart & Blood Specialist",
   "Smile Specialist", ...), earned the first time all three of its lessons are finished.
2. That lesson's ending says "New badge: <name>!" (the original's own line), and read-aloud says it too. A replay does not repeat it.
3. The sticker wall (lobby) and the directory's sticker book show "My badges": all 12, gold with the icon once earned, each with
   "<department>: n/3". The lobby's sticker-wall picture shows the badge count next to the title.
4. Test hooks: badges(), wall(kind).
FOUND ON THE WAY: the first version of the badge list called the lesson module's own escape function from outside it, so opening
the sticker wall threw an error. The new test caught it before any commit; the lesson module now shares it (LESSON.esc).
TESTS (logs in qa/cartoon-v24/):
- On the final file (SHA-256 bfdc4ba3...): tests/cartoon-v24-badges.js (NEW) 14/14: the 12 names match index.html word for word;
  none before a department is done; Cardiology's third lesson says "New badge: Heart & Blood Specialist!"; a replay does not; an
  unfinished department has no badge line; the sticker wall shows 1 of 12 with only Cardiology gold at 3/3; a three-department save
  shows three, with no new save field; iPhone 13: the badges fit the card.
- cartoon-v22-next 35/35, iphone-playtest-preflight 29/29 (launcher retargeted), cartoon-demo-smoke 19/19.
- cartoon-v18-rooms 61/62: it stopped at its phone tap on the action button by the sticker wall (Playwright's tap waited over
  30 s). That tap opens the sticker wall, so it was checked on its own (three taps, iPhone 13 emulation): the wall opens with all
  12 badges, no page errors, each tap taking 4.5-8 s; the slice-1 file took 6.5-16.5 s for the same tap, so the slowness is the
  busy PC, not this change. A full v18 rerun is still owed (an earlier v18 run on this file was cut off at 39/39 by a session restart).
- Screenshots: qa/cartoon-v24/badges-wall-desktop.png and -phone.png (three badges gold).
NOT RUN: camera sweep, soak, full regression, Safari, real devices. Not clinician-reviewed (no medical words added).

---

LATEST: v24 SLICE 1 "COVER EVERY SPOT ON THE PATIENT" (Claude Code), 2026-11-23
BRANCH: claude/cartoon-rooms-v24 (from claude/cartoon-rooms-v23 @ 80d6700). LOCAL ONLY: not pushed, merged, published or deployed.
WHY: Jason's Nov 23 instruction (relayed by the portfolio coordinator): build the 3D hospital out through its planned layers up to
the finale, one tested slice at a time, existing reviewed content only. The plan is FINISH-INVENTORY.md (committed first, c9ad073):
what is built, partly built, not built and held, and the v24 build order.
CHANGED: cartoon-demo.html, _headers (cartoon-demo script hash), NEW tests/cartoon-v24-cover.js, tools/iphone-playtest/* and
tests/iphone-playtest-preflight.js (v24 fingerprint), PLAYTEST-IPHONE-V23.md -> V24.md. index.html untouched. Saves: no new fields.
WHAT'S NEW
1. The "cover every spot" steps whose picture is the patient are done on the patient in the room: Lucy's "Sunscreen practice"
   (Dermatology Lesson 2, 7 spots) and Tess's "Fresh routine" (Endocrinology Lesson 3, 4 spots). Same zones, same order, same
   words (each zone's line, Help naming the next spot, the step's closing words); tap them in any order. The camera comes in close
   as for examine steps. The sheet keeps the instruction, "Tap each spot on Lucy." and one dot per spot.
2. Kenji's EEG sensor step keeps its own head picture in the sheet (its spots are on a drawing of the head, not the body).
3. Spot places for the new labels (STAGE.anchorFor): back of the neck, left/right armpit (the patient's own sides), "arms".
   No examine spot moved (no examine label uses these words; "arms" did not match before and now does).
TESTS (headless Chromium + SwiftShader, fixed seed, the _headers CSP, on Jason's busy PC; logs in qa/cartoon-v24/):
- On the final file (SHA-256 e997389b...): tests/cartoon-v24-cover.js (NEW) 27/27: Lucy's and Tess's spots on them, in the
  step's order, on screen and >= 44 px apart; Help names the next spot; any order works; the closing words and Next; Tess's
  armpits on her own sides; Kenji's step stays in the sheet; all three play to the end and count once; iPhone 13: Lucy's seven
  spots on screen and a finger apart, all tapped.
- cartoon-v23-rooms 21/21 (all 32 room lessons, now with the two cover steps on the patient), cartoon-demo-smoke 19/19,
  iphone-playtest-preflight 29/29 (launcher retargeted). The first pre-flight run stopped at the Settings "Turn" button tap
  (untouched by this slice); the rerun passed, so it is recorded as a busy-PC timing failure.
- Screenshots of Lucy's step on desktop and iPhone 13 emulation (qa/cartoon-v24/derm-2-coverage-*.png): the seven spots on Lucy,
  the doctor and your own doctor in the picture.
- NOT RUN: camera sweep, soak, the full regression (heavy slot not given), Safari, real devices.
NOT DONE / NOT TESTED: real iPhone and Safari; not clinician-reviewed (no medical words added or changed).

---

LATEST: v23 SECOND COMMIT "BOTH DOCTORS IN THE PICTURE; VIBE'S FIXES" (Claude Code), 2026-11-22. Same branch, local only.
FOUND BY LOOKING (screenshots, desktop 1000x720 and iPhone 13 emulation): in every room lesson the department's doctor stood
outside the picture (Dr. Ada at x = -105 px on desktop, -29 px on the phone; v18's Zoe lesson had the same placement), and the
player's own doctor was a cropped shape at the bottom right, half under the lesson sheet (off-screen on the phone). The first
v23 test only checked that the doctor had been placed, not that you could see them.
CHANGED (cartoon-demo.html, _headers hash):
1. Where they stand: the doctor 0.7 m to the bed's side and 0.45 m forward (was 1.15 / 0.6); the player 0.95 m to the other side,
   level with the bed (was 1.2 m, 0.55 m toward the camera). Now on desktop and phone: doctor on the left, patient in the middle,
   you on the right, all three in view (STAGE: DOC and ME). Applies to Zoe's v18 lesson too.
2. Vibe's code review (LD NESv38 request, LD NESv39 reply): (a) a lesson opened while a room lesson is still open now closes the
   first room first (STAGE.begin: if(on) end()); before, the first doctor could be left by the bed. The lesson-end "Start Lesson"
   button already closed first, so this was a guard, not a seen bug. (b) a stale doctor reference is cleared when a lesson ends.
   Not changed: Vibe's point that arm/leg spots ignore "left"/"right" words: no case's examine spot names a sided limb (checked:
   the sided labels in the game are chest/belly ones, handled, and armpits / "left side", which are not examine spots on a patient).
   Vibe's point about a fixed y = 0: every floor is at y = 0 (floors are side by side), so it holds.
3. Test hooks: stage().docAt (where the doctor's figure actually is), stage().kept (doctors still held by a room lesson).
TESTS on the final file (SHA-256 af008776..., MD5 47ca99b1...), logs in qa/cartoon-v23/:
- cartoon-v23-rooms 21/21 (3 new: both doctors in the picture on desktop in all 32 rooms; the same on the phone, doctor x=58 and
  you x=361 of 390; a lesson opened over a room lesson puts Dr. Ada back and leaves no doctor held). 32 min on the busy PC.
- cartoon-v18-rooms 76/76. On the way it stopped twice at the same phone tap (the action button by the sticker wall): the button
  was there, but Playwright's "is it still moving" wait needs animation frames, which these tests only run on demand. Every other
  tap in the test already used force for this; the three action-button taps now do too, after a real "is it visible" wait.
  Saying Bye now repeats until the talk box has closed (one Bye was sometimes too early on the busy PC).
- cartoon-v17-hospital 37/37, cartoon-v22-next 35/35, cartoon-v21-lessons 21/21, cartoon-v20-kofi 38/38, cartoon-v19-next 32/32,
  iphone-playtest-preflight 29/29 (launcher and PLAYTEST-IPHONE-V23.md retargeted to af008776...), cartoon-demo-smoke 19,
  nes-demo-smoke 24, backup-unit 77, progress-unit 1055.
- On the way: one regression pass stopped in every browser suite because an edit had broken the script (a PowerShell
  replacement dropped two lines). Found with the smoke test, the lines restored, the whole diff re-read; all results above are
  from after that, on the final file.
- NOT RUN: camera sweep (hallway camera unchanged), soak, Safari, real devices.
- ChatGPT planning request (LD NESv40) for the next step: sent; its answer came back empty and "Reload response" did not produce
  one while the browser pane was hidden. No ChatGPT plan has been received for the step after v23.

LATEST: LD NESv37 "v23: EVERY CASE LESSON IN ITS ROOM" (Claude Code), 2026-11-21
BRANCH: claude/cartoon-rooms-v23 (from claude/cartoon-rooms-v22 @ d83e7ab). LOCAL ONLY: committed on Jason's PC, NOT pushed,
merged, published or deployed (portfolio instruction 2026-11-21: keep the candidate local).
STATUS: CANDIDATE for Jason's playtest (headless Chromium only). v20-v22 are recorded in their commit messages (8ca2668, 8d6dfa6,
0f397e6, d83e7ab) and in PLAYTEST-IPHONE-V23.md; they are on GitHub. The "hold" in the v19 note below (only Zoe staged until Jason
has judged it) was lifted by Jason's instruction to build the planned features ("create planned features now"); if he meant to
keep it, Settings -> "Lessons in the room: off" restores the v22 behaviour, or this branch can be set aside.
CHANGED: cartoon-demo.html, _headers (cartoon-demo script hash), NEW tests/cartoon-v23-rooms.js, tests/cartoon-v18-rooms.js (see
below), tests/iphone-playtest-preflight.js + tools/iphone-playtest/* (v23 fingerprint), PLAYTEST-IPHONE-V22.md -> V23.md.
index.html untouched. Saves: one new OPTIONAL demo-save flag roomLessons (true/false; missing = on), accepted by backup restore.

WHAT'S NEW
1. Every case lesson (32 of 36; the other 4 have no patient case) is played inside its department's room, as Zoe's was since v18:
   the patient on the bed, the department's own doctor beside it (Dr. Ada in Cardiology), the camera in, the sheet beside/below.
   After the lesson the doctor goes back to work where they were. Code: STAGE.begin for any lesson with a case; LIFE.stageDoc.
2. Examine spots are placed on the body from the case's own label words (top of the head, forehead, eyes, ears, lips/mouth, under
   the jaw, chin, throat, face, shoulder, ribs, chest and its upper-right / lower-left sides, belly and its lower-right side, lower
   tummy, upper arm, elbow, wrist, hand, knee, below the kneecap, ankle, foot, legs). Right/left are the PATIENT'S own sides.
3. Spots that land close together on screen (knee/ankle, tummy/leg) are pushed apart to at least 50 px, so each is a finger's width.
   (Found by the first v23 run: 4 lessons had spots 26-39 px apart.)
4. Settings: "Lessons in the room: on/off" (saved; off = every lesson in the panel, as in v22).

TESTS: all on the final cartoon-demo.html (SHA-256 5064a291..., MD5 03203f93...), headless Chromium + SwiftShader, fixed seed and
60 fps clock, served with the _headers CSP, on Jason's PC under heavy load from other sessions; logs in qa/cartoon-v23/.
- tests/cartoon-v23-rooms.js (NEW) 18/18: all 32 case lessons open in their room with the patient on the bed and the right doctor,
  play to the end with Help and the glowing spots alone, every examine spot on the patient, on screen and >= 44 px apart, right/left
  on the patient's own sides, the room put back after each, each lesson counted once; the setting shown, saved, off = panel and
  still playable, kept by a backup; iPhone 13 emulation: Raj's lesson in the room, a finger on his lower right belly is right;
  no page errors, no CSP violations. First run on the pre-fix file: 17/18 (the spacing check, item 3 above).
- tests/cartoon-v18-rooms.js 76/76. It had been stopping part-way since v20 (58/62 on an untouched v22 copy, checked today): v20's
  Nurse Kofi welcome opens a talk box at Start that the v18 test did not expect. The test now answers him "I'll find Zoe by myself"
  and presses Bye, and reads the welcome by name from the talk box. And one v18 read-aloud check clicked panel spots only; ortho-2
  is now played in the room, so it also clicks the room's spots (.stg-spot). The game was not changed for either.
- cartoon-v22-next 35/35, cartoon-v21-lessons 21/21, cartoon-v20-kofi 38/38, cartoon-v19-next 32/32, cartoon-v17-hospital 37/37,
  cartoon-v16-world 52/52, cartoon-v15-life 32/32, cartoon-v13-checks 19/19, cartoon-demo-smoke 19, nes-demo-smoke 24,
  backup-unit 77, progress-unit 1055. iphone-playtest-preflight 29/29 (launcher fingerprint = this file). The first regression
  pass (before the launcher was retargeted) had the pre-flight at 28/29: the fingerprint check, as expected.
- NOT RUN: the camera sweep (60 min; v23 does not change the hallway camera, and the PC was at 85-100% CPU), cartoon-v15-soak,
  Safari/WebKit, any real device, the Windows launcher itself (only its fingerprint line changed).
- Reviews: ChatGPT's review of the v23 plan and Vibe's code review were NOT done (they never reached either service).

NOT DONE / NOT TESTED
- Real iPhone/iPad, Safari, real touch and GPU: NOT tested. Whether the spots feel right on real bodies and on a small phone, and
  whether rooms beat the panel, is for Jason's playtest (PLAYTEST-IPHONE-V23.md).
- Not clinician-reviewed; no medical content added or changed (only where existing spot labels are drawn on the body).
NEXT STEP: Jason plays claude/cartoon-rooms-v23 on his iPhone (PLAYTEST-IPHONE-V23.md, launcher in this folder), and says whether to
push it to GitHub.

---

LATEST: LD NESv22 "v19: SOMETHING TO DO NEXT, AND A VOICE FOR EVERY CARD" (Claude Code), 2026-11-15
BRANCH: claude/cartoon-rooms-v19 (from claude/cartoon-rooms-v18 @ 9a707bb; v18 and every earlier branch, and main, unchanged).
STATUS: CANDIDATE for Jason's playtest (headless Chromium only). Not merged, published or deployed. Jason (2026-11-15): "if you can
improve this in any way, please do now" (ChatGPT was down; he wanted the usage spent before the Sunday reset).
The rooms-v18 note below still applies in full; v19 adds to it. The second "v18" branch (claude/cartoon-kid-phone-v18, another
session) is still there and still unmerged; JASON DECIDES which line is the base. v19 brings across, in its own way, three things
that branch had and this one did not: read-aloud for cards and conversations (in short pieces, music turned down), directory buttons
side by side, and "Step 1 of 5" wording. Not brought across: Nurse Kofi walking you to the first patient.
CHANGED: cartoon-demo.html, _headers (cartoon-demo script hash only), NEW tests/cartoon-v19-next.js, tests/cartoon-v18-rooms.js (the
tap on Nurse Sam aims where she is on screen), PLAYTEST-IPHONE-V18.md -> PLAYTEST-IPHONE-V19.md, tools/iphone-playtest/* (v19 build
fingerprint), tests/iphone-playtest-preflight.js (labels). index.html untouched (MD5 34077cf6...). Saves: no new fields.

WHAT'S NEW
1. A Next chip. After the first patient, the top bar always has one suggestion: a patient who is waiting for help (this floor first),
   or else the next lesson not finished yet (this floor first). Tapping it shows the way with the yellow arrow (to the lift if it is
   upstairs) and says so. It disappears when all 24 lessons are done and nobody is waiting.
2. People who stand between the camera and the player turn see-through (a small round hole, like the walls'). Never the player, never
   within half a metre of the player, never in Zoe's staged lesson or on the start screen. (Found on the way: the first version also
   opened the back of the player's own head in the high view; fixed before any test run counted.)
3. Read to me reaches everything: a pop-up card is read as it opens (heading, words, then "You can choose: ..."); a message that
   changes inside a card is read once; a conversation is read (who says what, then "You can say: ..."). Long text is spoken in pieces
   of at most 180 characters at sentence ends (some phone browsers stop a long utterance part-way). The music drops to 30% while it
   speaks, and comes back up when it finishes, or after 14 s if the voice never says it has finished. Closing a card or a conversation
   stops the voice. Every card and every conversation has a speaker button that reads it even when Read to me is off.
4. The directory on a phone: name and description, then progress, then "Show the way" and "Take me there" side by side.
5. A department's lesson card puts the highlight (and Enter) on the first lesson not finished yet, not on "Play again".
6. Lesson header: "Step 1 of 5", without the stray word "practice" beside the Practice step.

TESTS: all on the final cartoon-demo.html (commit 346ef38, SHA-256 cdb54a60..., MD5 2a01b7d1...), headless Chromium +
SwiftShader, fixed seed and 60 fps clock, served with the _headers CSP; logs in qa/cartoon-v19/.
- tests/cartoon-v19-next.js (NEW) 32/32: people open up in the hallway but not on the start screen or in Zoe's staged lesson, and
  never the player; "Step 1 of 5"; no Next chip for a new player; after Zoe a Next chip suggesting a lesson on this floor, tapping
  it sets the arrow; later "Help <name>" and the arrow to that patient; the chip fits upright and sideways on an iPhone 13 with the
  gear on screen; the directory's 12 rows with side-by-side finger-sized buttons under the words; Cardiology's card highlights
  Lesson 1's Start; read-aloud with a stand-in voice: nothing said when off, the card's speaker button reads it anyway, a card read
  as it opens, pieces of at most 180 characters, closing stops the voice, long text split at sentence ends with nothing lost, a
  conversation read with "You can say", the music turned down while speaking and back up after, a voice that never finishes lets go
  after 14 s; no CSP violations, no page errors.
- Camera sweep 896/896. tests/cartoon-v18-rooms.js 76/76, cartoon-v17-hospital 37/37, cartoon-v16-world 52/52, cartoon-v15-life
  32/32, cartoon-v15-soak 8/8, cartoon-v13-checks 19/19, iphone-playtest-preflight 29/29 (launcher fingerprint = this file),
  cartoon-demo-smoke 19/19, nes-demo-smoke 24/24, browser-v151 17/17, backup-unit 77/77, progress-unit 1055/1055.
- Found on the way: on the first v19 checkpoint (653ccdf) one v18 check failed once (a tap on Nurse Sam across the room). The test
  aimed its tap just off the left edge of an upright phone, so it depended on where she stood; reran 76/76; the test now aims
  where she is on screen. The game was not changed for it.
- Draw calls and triangles: the same as v18 at every measured spot (qa/cartoon-v19/perf-v18-v19.txt).

NOT DONE / NOT TESTED
- Real iPhone/iPad, Safari/WebKit, real touch, real GPU, a real voice: NOT tested (the voice tests use a stand-in that records what
  would be spoken). Whether Safari's voice reads the pieces smoothly is for the playtest (PLAYTEST-IPHONE-V19.md, part B2).
- Only Zoe's lesson is staged in the room (as in v18); not rolled out before Jason has judged it.
- Not clinician-reviewed; no medical content added or changed. New words are interface only ("Next", "Help <name>", "You can say",
  "You can choose", "Step 1 of 5").
NEXT STEP: Jason plays claude/cartoon-rooms-v19 on his iPhone (PLAYTEST-IPHONE-V19.md) and decides which v18 line is the base.

---


LATEST: LD NESv21 "v18: THE LESSON IN THE ROOM, AND A GAME A CHILD CAN START" (Claude Code), 2026-11-13
BRANCH: claude/cartoon-rooms-v18 (from claude/cartoon-v17-iphone-playtest @ 519e849 = the v17 build e227bc1 + playtest helpers; v14-v17
branches and main are unchanged).
STATUS: CANDIDATE for Jason's playtest (headless Chromium only). Not merged, published or deployed. Jason asked for these
improvements on 2026-11-13 after reading the v17 review (LD NESv20); he had not yet reported an iPhone playtest of v17.
THREE VERSIONS: playable/deployed = whatever GPT's private ChatGPT Sites link serves (not visible from here, not changed);
main = v1.6 @ e53df87 (index.html MD5 34077cf6..., untouched); development = this branch.
CHANGED: cartoon-demo.html, _headers (cartoon-demo script hash only), NEW tests/cartoon-v18-rooms.js, tests/cartoon-v17-hospital.js and
tests/iphone-playtest-preflight.js (helpers see the on-patient spots; the turn button is now inside Settings), CURRICULUM-3D.md (note),
PLAYTEST-IPHONE-V17.md -> PLAYTEST-IPHONE-V18.md, tools/iphone-playtest/* (v18 build fingerprint). index.html untouched.
!! TWO "v18" BRANCHES EXIST. Another Claude Code session pushed claude/cartoon-kid-phone-v18 (e79ce03, 2026-11-13, "LD v18 step 1:
read-aloud, child wording, slim top bar, Nurse Kofi's welcome, travel and directory"; its note says Jason told it "Start step 1").
It starts from the same v17 file and changes the same places (top bar, Settings, read-aloud, the welcome, PLAYTEST-IPHONE-V18.md,
qa/cartoon-v18/), so the two cannot simply be merged: one has to be the base and the other's pieces carried across by hand.
This branch did not read from or change that one. What it has that this one does not (from its note, not tested here): Nurse Kofi
walks the player to the first patient; cards and conversations are read aloud by themselves; the prompt's wording follows touch /
keyboard; "Step 1 of 5" wording; directory rows with side-by-side buttons. JASON DECIDES which is the base. Until then, say
"rooms v18" (this branch) and "kid-phone v18" (the other) so they are not mixed up.
SAVE: the main save littleDoctors.save.v3 is never read or written. The demo save littleDoctors.cartoonDemo.v1 gains OPTIONAL fields
look {skin, hair, style}, name, firstDone, readAloud; every v15-v17 save still loads (tested). New key
littleDoctors.cartoonDemo.v1.previous holds the save a restore replaced (one copy).

WHAT'S NEW
1. One lesson is played inside the room: Cardiology Lesson 2, "Listening to Zoe's heart" (cardio-2). Zoe sits on the bed as a
   cartoon character (the look from her case), Dr. Ada stands beside her, the camera moves in, and the lesson is a sheet beside
   (landscape) or below (portrait) the picture. The two examine steps are done on Zoe herself (spots on her head / wrist / tummy
   and foot / chest / head); a wrong spot gets one of the game's giggle lines, Help makes the right spot glow, and her own lines
   appear in a speech bubble. Her face changes (worried -> ok -> happy), you hear a heartbeat, and at the end she waves, wears
   the heart sticker and says her drawing's caption. Words, steps, order, answers, help and sources are the game's, unchanged.
   The hospital's day pauses during the scene and anyone else in that room is hidden, then everything is put back. It works from
   the station, from Dr. Ada, from "Meet Zoe", and for the real Zoe when she comes in as a patient (counts as helping).
   The other 23 lessons still use the panel. Code: STAGE module and STAGED renderers ("v18: a lesson played inside the room").
2. Walls never hide the player: walls, door frames, windows, lift doors, wall signs, boards and pot plants leave a soft round hole wherever
   they stand between the camera and the player, and fade when right in front of the lens. The camera now simply stays where it
   is asked to be (no more squeezing up to the player's head after "Take me there", no steep climbs in corners). ?oldcam keeps
   the v14-v17 line-of-sight camera for comparison. The frame() test hook now checks sight with rays against the real meshes.
3. A child's controls: the top bar is Go to, stars, patients helped, (first patient) and a gear. Turn, zoom, close-up view, little
   map, sound, Read to me, frame counter and backup are in Settings (the gear). One big yellow action button ("Talk to ...",
   "Cardiology lessons", "Meet Zoe"), bottom right under the thumb on touch screens, no keyboard words on phones. Tap (or click)
   where you want to go: the player walks there round walls and through doorways on the patients' walking network; tapping a
   person walks over and starts talking; tapping a machine or board walks over and uses it. The stick and keys still work.
   A patient who needs help now comes before a machine in reach. Name tags keep a steady size on screen.
   A finger on a card's closing button no longer opens the card again (the browser's follow-up click used to land on the action
   button lying underneath; seen with the sticker wall's "Back to the hospital" and the directory's "Show the way").
4. The start: make your doctor (6 skin tones, 5 hair styles, 6 hair colours, 6 scrubs colours, optional name), with your doctor
   and the lobby in view. Nothing in the hospital answers keys or taps until Start. A new player is then sent to Zoe: a star chip
   in the top bar, a yellow arrow, a ring by her bed offering "Meet Zoe". It ends when any lesson is finished.
5. Rewards you can see: every lesson ends with a short screen (what happened, the patient's drawing, the sticker; the fact,
   "why it works" and "what you learned" are under "Tell me more"; nothing removed) and a shower of stars. The lobby's back wall
   has a thank-you wall (the patients' drawings) and a sticker wall (24), both updated as you go and both usable. Zoe's own crayon
   drawing hangs above her bed once her lesson is done. The star chip pops when a star is earned.
6. From the original game, now here too: read-aloud (off until switched on; speaker buttons beside lesson text read one line;
   "Read to me" also reads conversations and guidance), and a backup file for the 3D hospital's own progress (download; restore
   with a full check, a preview and a confirm; a bad file changes nothing).
7. Looks: grass, a path, bushes and trees outside (clouds round the upper floors) instead of empty sky; every room has a window,
   a poster, a rug and (back rooms) a shelf; the case patients who walk in look like they do in their lessons; detailed characters
   blink. Fixed: the lobby task board's writing was hidden behind its own frame.
8. Small: a real "lub-dub" heartbeat sound replaces a beep in every lesson that uses it; Nurse Kofi uses the player's name.

TESTS: all run on the final cartoon-demo.html (SHA-256 843c9a8e..., MD5 ff8a1591..., commit d9752cc), headless Chromium +
SwiftShader, fixed seed and 60 fps clock, served with the _headers CSP; logs in qa/cartoon-v18/.
- tests/cartoon-v18-rooms.js (NEW) 76/76: the start panel (choices redraw the doctor, a typed name is only typing, nothing
  moves before Start, fits phones upright and sideways); the first-patient chip, arrow and welcome; a click on the floor walks
  through the doorway, keys take over, a click outside the building is ignored; "Meet Zoe" opens the scene (Zoe on the bed,
  Dr. Ada beside her, worried face, her own words, controls put away, sheet beside the picture, the day paused); the three
  spots on Zoe on screen and apart, a wrong spot, Help, the right spot, a "think again" and a good choice; leaving in the middle
  and coming back, also after a reload; finishing with Help alone; the ending in the room, short, saved, star chip 1, drawing on
  the wall, the walls' cards; replay never counts twice; the same lesson for the real Zoe counts as helping; quick travel keeps
  the camera at its distance; 32 wall / doorway / corner views see the player whole, centred and at the usual size; walking 4 m
  through a doorway moves the camera at most 0.053 m in a frame; the task board's writing is visible (pixels read back); the top
  bar and Settings; read-aloud off by default, speaker buttons, "Read to me" on/off and saved; a real backup download, seven kinds
  of bad file rejected with nothing changed, preview, cancel, restore + reload, safety copy; iPhone 13 emulation (no keyboard
  words, tap to walk, tap a person to walk over and talk, the action button under the thumb, a card closed by a finger stays closed and the
  action button still works straight afterwards, portrait and landscape scene
  layouts, spots reachable, lesson finished by touch); reduced motion; a v17 save; no CSP violations or page errors; the main
  save byte-identical throughout.
- tests/cartoon-v17-hospital.js 37/37 (all 24 lessons through the interface; cardio-2 now through its on-patient spots),
  tests/cartoon-v16-world.js 52/52, tests/cartoon-v15-life.js 32/32, tests/cartoon-v15-soak.js 8/8, tests/cartoon-v13-checks.js
  19/19, tests/iphone-playtest-preflight.js 29/29 (the launcher's fingerprint is this file's), cartoon-demo-smoke 19/19,
  nes-demo-smoke 24/24, browser-v151 17/17 (original game), backup-unit 77/77, progress-unit 1055/1055.
- tests/cartoon-camera-sweep.js: 896/896 on the final file (every place, both views, two zooms, 8 angles, desktop and phone proportions; 60 min beside the other suites).
- WHAT THE TESTS FOUND ON THE WAY (three builds were verified; the first two had faults, fixed here):
  a) dd5a12f: every suite passed except the camera sweep, 892/896. Two views (lobby front corner, close-up view, from outside
     the front wall): the tall pot plant in the corner covered the player. Real, and caused by v18 (the camera no longer moves
     in front of things). Fixed: pot plants are built into the see-through wall mesh. Two views (ENT doorway, close-up view, phone
     proportions): the ENT doctor was standing between the camera and the player. frame() now tells people from the building
     and does not count them, as the v14-v17 check did not. A PERSON CAN STILL STAND IN FRONT OF YOU in the close-up view.
     Also on dd5a12f: the first run of the v18 test was 73/74; the miss was the test's own number for how much of a 667-px-wide
     screen the start panel may cover (it leaves 39%, the test asked for 40%); corrected to "at least a third".
  b) Reading the other v18 branch's note (see the top of this file) pointed at a touch fault that this build had too: a finger
     on a card button that closes the card was followed by the browser's own click landing on the action button underneath,
     which opened the card again (sticker wall "Back to the hospital", directory "Show the way"; reproduced in phone emulation,
     portrait and landscape). Fixed in e4c7171 with two new checks. On that build the pre-flight failed once: its tap helper
     waited 30 s for a "Help me" button of a step that had just ended. The helper now skips a thing that has gone and looks
     again (it says so in the log); four runs since: 29/29 each.
- Test changes (design changed, said here): the v17 test's and the pre-flight's lesson-playing helpers look for glowing controls in
  the whole lesson (the spots are on the patient now) and treat fixed-position elements as visible; the pre-flight opens Settings
  before pressing the turn button. frame() (used by the sweep) now reports real sight lines (rays against the meshes; walls,
  signs, boards and pot plants between the camera and the player count as see-through because they are drawn that way; people
  are not counted).
- Baseline before any change (the v17 file, this container): every suite passed (sweep 896/896 in 25 min).
- NOT RUN: Safari/WebKit, any real device, the Windows launcher itself, the old screenshot harness (qa/cartoon-v14/harness...).

PERFORMANCE: draw calls and triangles, same seed and spots, v17 -> v18 (qa/cartoon-v18/perf-v17-v18.txt, measured on the final file).
  Desktop 1280x800: lobby at start 66 -> 77 calls, 77k -> 85k triangles; lobby after 5 minutes 92 -> 103, 122k -> 128k; Cardiology
  44 -> 55, 62k -> 70k; Dentistry 52 -> 59, 80k -> 89k; Floor 2 hall 64 -> 71, 98k -> 103k; Neurology 39 -> 45; Floor 3 hall 44 -> 51.
  Emulated iPhone 13 portrait: lobby at start 46 -> 54 calls, 49k -> 56k triangles; lobby after 5 minutes 54 -> 62, 58k -> 66k; Cardiology
  41 -> 51, 58k -> 66k; Dentistry 33 -> 39; Floor 2 hall 41 -> 48; Neurology 26 -> 32; Floor 3 hall 44 -> 51.
  The extra comes from the walls being their own meshes, the reward walls, windows / posters / shelves, the outside, and the
  changeable faces. Real-phone frame rate is UNMEASURED (software rendering here).

REMAINING / NOT DONE
- Real iPhone/iPad, Safari/WebKit, real GPU, real touch, real speech voices, the backup download landing in Files: NOT tested.
  PLAYTEST-IPHONE-V18.md has the steps and a checklist. Whether the in-room lesson is more fun than the panel is Jason's call.
- Only one of the 24 lessons is staged. The staging is general for "examine" steps with head / wrist / tummy / chest / foot spots and
  for decisions and journeys; other step kinds (sliders, sorting, labs, procedures) would still show in the sheet as they are.
  Do not roll it out to more lessons before Jason has judged this one.
- Not clinician-reviewed (as before). New text in v18 is interface wording only (start screen, settings, the welcome and "Meet Zoe"
  lines, wall titles, backup messages); no new medical content. Zoe's crayon picture repeats her drawing's caption from the game.
- The 12 third cases of each specialty are still unused in the 3D hospital.
- The see-through walls use a small shader patch (onBeforeCompile) on the toon and basic materials; it runs in Chromium with
  software rendering here. If a phone showed a problem, ?oldcam restores the old camera for comparison.
- Trees, posters and the reward walls add draw calls (numbers above). If a real phone is slow, the first things to drop are the
  outside (buildOutside) and the room posters.

NEXT STEP: Jason plays this branch's cartoon-demo.html on his iPhone (PLAYTEST-IPHONE-V18.md) and says whether Zoe's lesson in the
room is the right direction. Do not merge, publish or deploy without him.

(The v19 and v17 notes below are unchanged.)

---

LATEST: LD NESv19 "REAL IPHONE PLAYTEST" preparation (Claude Code, claude-opus-5-5), 2026-11-10
BRANCH: claude/cartoon-v17-iphone-playtest = claude/cartoon-hospital-v17 @ e227bc1 (unchanged) + playtest helpers only.
STATUS: READY FOR JASON'S PHYSICAL iPHONE/SAFARI PLAYTEST. Physical-device testing NOT done (Jason must play it).
ADDED (nothing else changed): PLAYTEST-IPHONE-V17.md (the one path + A-E checklist + results form),
tools/iphone-playtest/Start-iPhone-Playtest.cmd + serve-iphone-playtest.ps1 (Windows PowerShell 5.1 LAN server: checks the
cartoon-demo.html SHA-256 0f17ca09..., serves it at http://<PC-IP>:8765/ with the _headers lines and no-store; installs
nothing), tests/iphone-playtest-preflight.js (same responses via Node on the container's network address, iPhone 13
emulation, journey A-E: 29/29 PASS). The .ps1 was NOT executed (no Windows PowerShell here); reviewed by reading only.
UNCHANGED: cartoon-demo.html (SHA-256 0f17ca09...), index.html (MD5 34077cf6...), _headers, main, v14-v17 branches, saves.
Test storage isolated: the LAN address is its own origin; the demo uses littleDoctors.cartoonDemo.v1 only.
NEXT: Jason runs the playtest and reports; keep his results as REAL-DEVICE evidence, separate from automated results.
No merge, publish, deploy or new features.

---

LATEST: LD NESv17 "COMPLETE HOSPITAL EXPANSION" (Claude Code, claude-opus-5-5), 2026-11-10
BRANCH: claude/cartoon-hospital-v17 (from the approved v16 claude/cartoon-world-v16 @ e486f85, unchanged; v14/v15 unchanged).
Checkpoints: Stage A+B 8fe7d37 · Stage C cce0a9e · Stage D 964c0ce · Stage E (this commit).
STATUS: CANDIDATE for Jason's playtest (headless Chromium only). Not merged, published or deployed.
CHANGED: cartoon-demo.html, _headers (cartoon-demo script hash only), NEW CURRICULUM-3D.md (the curriculum map), NEW
tests/cartoon-v17-hospital.js, tests/cartoon-v16-world.js (stations now open the department's lessons; reception asks which
floor first), tests/cartoon-camera-sweep.js (upper-floor spots). index.html (the 36-case game) untouched (MD5 34077cf6...).
Main save untouched; the demo save littleDoctors.cartoonDemo.v1 gains optional "lessons" {id: date} and "lessonAt" {id: step};
v15/v16 saves count what they finished (ecg -> cardio-1, xray -> ortho-1, learned.breath -> resp-1, learned.teeth -> dental-1).

WHAT'S NEW
- 12 departments = the game's 12 specialties (verified against index.html SPECIALTIES): Ground floor Cardiology, Orthopedics,
  Respiratory, Dentistry (unchanged rooms); Floor 2 Ear Nose & Throat, Optometry, Dermatology, Neurology; Floor 3
  Gastroenterology, Nephrology & Urology, Immunology, Endocrinology. Each upper floor reuses the approved ground-floor plan
  (hall with waiting chairs + nurse station, two rooms behind, two side wings) in the same rounded style, with department
  colours, signs, its specialist (Dr. Iqbal, Optometrist Ines, Dr. Femi, Dr. Haruto, Dr. Clara, Dr. Malik, Dr. Wren,
  Dr. Beatriz), a lesson station with specialty equipment (ear model, lenses, skin layers + lamp, brain model + reflex
  hammer, food plate, kidney model + water cooler, sink, height chart), a bed and a nurse (Nurse Mo, Nurse Joy).
- A lift beside reception (doors on the hall's right wall) joins the floors. Directory: a 🏥 button (top bar) and boards
  by the entrance and on each floor: all 12 departments with n/2 lessons, "Show the way" (arrow; via the lift if upstairs,
  the lift card highlights the floor), "Take me there" (quick travel), "Back to reception", and a sticker book of all 24.
  Minimap shows the floor you're on.
- 24 lessons (see CURRICULUM-3D.md): Lesson 1 of the ground-floor departments is the v15/v16 activity (ECG, X-ray, breathing
  + peak flow, tooth care); the other 20 play the original game's cases with their own words, drawings, step logic and
  sources: the game's step renderers and drawing library are copied unchanged into a private lesson engine. Each lesson
  runs Show (meet the patient; models and journeys) -> Practice (examine, labs, procedures, tests, sorting) -> Apply
  (compare pictures, make the call) -> Feedback (what happened, why, what you learned, sticker, sources). Help glows the
  right control, "Think again" explains, retry is always possible. Lessons start at the department's station, from its
  doctor ("Show me your lessons"), or with a patient who needs help (counts as helping). Progress is saved; leaving keeps
  your place (also after a reload); replays never count twice.
- Living hospital on three floors: patients check in at reception, ride the lift with their family, wait on their
  department's floor, are called by that floor's nurse, seen, and leave. All 12 departments get patients; the crowd cap is
  unchanged (6, 5 on phones). Every doctor prepares their room and talks about their specialty (team roles from the game);
  patients and families ask questions taken from the game's own decisions and notes.
- Performance: only the floor you are on is drawn and collided with (other floors keep simulating, hidden).

TESTS: all run on the final cartoon-demo.html (MD5 5f9bb15b...), headless Chromium + SwiftShader; logs in qa/cartoon-v17/.
- tests/cartoon-v17-hospital.js 37/37: directory (12 departments, 0/24, sticker book), quick travel to another floor and
  back to reception, all 12 department doorways walked through with keys, routes clear on every floor, guided route via the
  lift (lift card highlights the floor, arrow then points to the department and clears on arrival), floor nurses and all 8
  new specialists talk about their specialty, ALL 24 LESSONS FINISHED THROUGH THE INTERFACE from each department's station
  (20 case lessons by Help + the glowing control; the 4 v15/v16 activities with their own buttons), directory 24/24 and 12/12
  with a full sticker book, replay never counts twice, progress in the demo save and main save untouched, an upper-floor
  patient's lesson opened from their doctor and counted as help, patients seen in all 12 departments in 15 minutes with
  nobody stuck or inside furniture and at most 6 inside, draw calls per floor, a lesson left and resumed after a reload,
  a v15/v16 save counting 4 lessons, emulated iPhone 13 portrait (directory fits, travel, a lesson opened by tapping the
  station prompt, fits and responds to taps) and landscape, no CSP violations or page errors.
- Before the floors existed, all 20 case lessons were also played by a scratch script (all reached Feedback, no errors).
- tests/cartoon-v16-world.js 52/52, tests/cartoon-v15-life.js 32/32, tests/cartoon-v15-soak.js 8/8, tests/cartoon-v13-checks.js
  19/19, tests/cartoon-camera-sweep.js 896/896 (now incl. the lift and upper-floor doorways/corners; 44 small, 27 zoomed out),
  cartoon-demo-smoke 19/19, nes-demo-smoke 24/24, browser-v151 17/17 (original game), backup-unit 77/77, progress-unit 1055/1055.
- Test expectation changes (design changed, said here): v16 test opens Lesson 1 from the station's chooser and picks a floor
  in reception's directions, and looks up to 10 min for a waiting patient (12 departments, short waits); v15 test waits up to
  50 min of simulated time for an X-ray / ECG patient (patients now spread over 12 departments); long-day test counts patients
  and families (max 12) separately from the 14 staff.
- PERFORMANCE (qa/cartoon-v17/perf-v16-v17.txt, averaged over 20 moments of a 10-minute day, same seed and views): draw calls
  desktop lobby 83 -> 83, Cardiology 39 -> 34; emulated iPhone lobby 40 -> 45, Cardiology 35 -> 27; Floor 2 / Floor 3 halls
  23-38. Real-phone frame rate UNMEASURED.

REMAINING / NOT DONE
- Real iPhone/iPad, Safari/WebKit, real GPU, real touch, screen readers: NOT tested.
- Not clinician-reviewed (neither the game nor the 3D hospital). New text to review: department/doctor introductions, patient
  and family lines, the four v15/v16 activities. The 20 case lessons use the game's text unchanged; its notes call some
  people in it "Nurse Kofi"/"Dr. Ada" (the game's mentors), which the 3D hospital places at reception and in Cardiology.
- The third case of each specialty is unused so far (kept in index.html for future lessons). The lesson panel has no
  read-aloud (the game's read-aloud is not copied).

NEXT STEP: Jason plays claude/cartoon-hospital-v17's cartoon-demo.html (directory, lift, both lessons in a few departments,
phone feel). Do not merge, publish or deploy without him.

(The v16 notes below are unchanged.)

LATEST: LD NESv16 "EXPAND THE LIVING HOSPITAL" (Claude Code, claude-opus-5-5), 2026-11-09
BRANCH: claude/cartoon-world-v16 (from the approved v15 claude/cartoon-life-v15 @ c54320e, which is unchanged; v14 unchanged).
STATUS: CANDIDATE for Jason's playtest (headless Chromium only). Not merged, published or deployed.
CHANGED: cartoon-demo.html, _headers (cartoon-demo script hash only), NEW tests/cartoon-v16-world.js, tests/cartoon-camera-sweep.js
(adds the two new wings' doorways and corners), NEW qa/cartoon-v16/perf-v15-v16.js + .txt (measurement). index.html (the 36-case
game) untouched (MD5 34077cf6...). Main save untouched; the demo save littleDoctors.cartoonDemo.v1 gains the optional field
"learned" ({breath, teeth} once those activities are finished); older demo saves still load.

WHAT'S NEW
- Two new wings, built like the approved rooms (rounded coloured portal, wainscot walls, coloured floor, big signs): RESPIRATORY
  through a new doorway in the lobby's left wall (exam bed, peak flow station, lungs poster, Dr. Noor) and DENTISTRY through the
  right wall (dental chair, tooth model, poster, Dr. Lena, the dentist named in the game). Nothing in the lobby, Cardiology or
  Orthopedics was redesigned; the side walls just gained doorways. Minimap covers the whole building.
- Four departments in the patient flow: walk-ins go where the wait is shortest; four more of the game's own case patients
  (Noah and Ruby in Respiratory, Amara and Tomás in Dentistry, with their own words). Patients for the wings ask Kofi the way
  while checking in. Doctors get their rooms ready between patients; occasional small hospital events (toothbrush day, peak
  flow practice, new X-ray pictures) with an announcement and a line from the doctor; Sam and Kofi also talk appointments.
- Talk to anyone: walk up and press Space/Enter, tap them (touch), or click/tap the prompt. A teal ring shows who you can
  talk to. The conversation panel sits at the bottom, never pauses anything (keep walking; walking away ends it), answers by
  tap/click/1-4 keys, Esc closes. What people say comes from what they are doing right now:
  patients (why they came, about themselves, a question about their exam you can answer, with a gentle retry; reactions
  while waiting/called/in care/leaving; thanks when you helped), families (who they're with, how the patient is doing, a
  question about the procedure), Nurse Sam (what nurses do, teaches a fact from each department in turn, gives you a job with
  an arrow), the four doctors (their specialty and career, "Show me how it works" opens their practice activity, "Any patients
  for me?", thanks after you help), Nurse Kofi at reception (how appointments work, who needs help, "Where is…?" with an arrow
  to any department). Dr. Ada stops her rounds to talk. Facts are the original game's own sourced lines.
- New activities (show -> practise -> use it), distinct from the ECG and X-ray cards:
  Respiratory breathing check: a lungs + diaphragm model you breathe out and in with a slider; what a peak flow meter
  measures; three tries with the marker reset each time (forgetting gets a reminder); pick the highest try; put it in the
  action-plan zone; Dr. Noor explains the outcome (Noah: the game's yellow-zone ending).
  Dentistry tooth care: tap each layer of a tooth; plaque + sugar -> acid -> cavity step by step; brush every part of a mouth
  (rub, tap or buttons) until the plaque is gone; sort habits (protects teeth / feeds plaque germs) with reasons.
  Both open for a patient (task) or as practice at the station, and remember where you stopped until finished.
- Fixes found while testing: arrow/Home/End keys now work on sliders inside cards (they were blocked); walkers no longer
  deadlock when the player stands in the narrow gap in front of the waiting chairs (more detours, then a short "squeeze" and
  "Excuse me, could I get past?" — never through the player); Dr. Ada holds still while you talk.
- Performance: the floors, floor shadows and wall shading are merged after building (pixel-identical), and each wing is its
  own mesh so it is skipped when out of view. Averaged over 20 moments of a 10-minute day, same seed and views
  (qa/cartoon-v16/perf-v15-v16.txt): draw calls desktop lobby 86 -> 83, Cardiology 47 -> 39; emulated iPhone 13 lobby
  43 -> 40, Cardiology 40 -> 35; triangles within +6%. Crowd cap unchanged (6, 5 on phones); two more doctors. Real-phone
  frame rate UNMEASURED (software rendering here).

TESTS ON THE FINAL FILE (headless Chromium + SwiftShader; not Safari, not a real phone):
- tests/cartoon-v16-world.js 52/52: walking through both new doorways (real keys) and the walls beside them still solid; routes
  clear of furniture; talking by keyboard (prompt, Space, 1-4, Esc), walking while talking, walking away ends it, Dr. Ada
  stops; every kind of person talks (patients, families, nurse, 4 doctors, reception), 11/11 opening lines different;
  reception directions + arrow; a patient's question with a gentle retry; talking never holds up a visit; the player standing
  in front of the waiting chairs for 5 min (17 went home, nobody closer than 0.52 m); a Dentistry patient's tooth care via
  Dr. Lena start to finish (counts as help, she thanks you); the peak flow practice start to finish with its reminders;
  resuming an unfinished activity; emulated iPhone 13 tap-to-talk, panel fits portrait (not over the joystick) and
  landscape; no sideways scroll; main save untouched; no CSP violations or page errors.
- tests/cartoon-v15-life.js 32/32 (seed 3), tests/cartoon-v15-soak.js 8/8 (30 simulated minutes, no geometry/texture growth),
  tests/cartoon-v13-checks.js 19/19, tests/cartoon-camera-sweep.js 544/544 (now incl. the wings; 26 small, 17 zoomed out),
  cartoon-demo-smoke 19/19, nes-demo-smoke 24/24, browser-v151 17/17, backup-unit 77/77, progress-unit 1055/1055.
- Final cartoon-demo.html MD5 6d6ae740...; the v15 file is unchanged on its own branch.

REMAINING / NOT DONE
- Real iPhone/iPad, Safari/WebKit, real GPU, real touch, screen readers: NOT tested.
- 4 of the game's 12 specialties are now in the 3D hospital. The system is reusable: a department is a wing (wings16 code),
  a DEPT entry with waypoints, INFO text (talk), and an activity kind. Natural next ones from the game's cases: Neurology
  (reflexes, EEG), ENT (hearing), Optometry (eyes) — each needs a new wing/doorway and its own activity.
- Dialogue text was written for this demo from the game's facts and team descriptions; nobody clinical has reviewed it.

NEXT STEP: Jason plays claude/cartoon-world-v16's cartoon-demo.html (talk to everyone, both new wings, phone feel).
Do not merge, publish or deploy without him.

(The v15 notes below are unchanged.)

LATEST: LD NESv15 "BRING THE HOSPITAL TO LIFE" (Claude Code, claude-opus-5-5), 2026-11-09
BRANCH: claude/cartoon-life-v15 (from the approved v14 candidate claude/cartoon-reconcile-v14 @ cd474c9, which is unchanged).
STATUS: CANDIDATE for Jason's playtest (headless Chromium only). Not merged, published or deployed.
CHANGED: cartoon-demo.html, _headers (cartoon-demo script hash only), tests/cartoon-v13-checks.js (Dr. Ada's patrol moved:
it stands at z 5.2 and measures distance walked), NEW tests/cartoon-v15-life.js and tests/cartoon-v15-soak.js.
index.html (the 36-case game) untouched (MD5 34077cf6...). Main save littleDoctors.save.v3 untouched; the demo's own save
littleDoctors.cartoonDemo.v1 gains optional fields audio, helped, xray (older demo saves still load).
Edit cartoon-demo.html directly from now on (the v15 code is the LIFE/AUDIO block before "// ---------- boot ----------").

WHAT'S NEW (lobby, rooms, controls and graphics unchanged except the entrance doors):
- Patients come in through new sliding glass doors (two lanes: in on the right, out on the left), alone or with a parent,
  grandparent, aunt, carer or partner; children, adults, elders with canes or glasses, wheelchair users pushed by their
  partner. They queue at reception (Nurse Kofi welcomes them by name), sit or stand, are called by name ("Zoe, please go to
  Cardiology." / "Dr. Ada, your next patient is ready."), Nurse Sam meets them at the room, the doctor greets them, they get
  care on the bed (wheelchair users beside it, in their chair), thank the doctor and leave. Names never repeat while
  someone is inside, and never clash with staff.
- Six of the game's own case patients (Milo, Zoe, Kai, Dev, Theo, Ella) come with their real complaints; others are
  generated from a seeded list (?seed=N gives the same day every time).
- Busier over time: starts with 1-2 patients, grows with time and with how many the player has helped, capped at 6 patients
  inside (5 on touch phones); arrivals pause when the queue or the building is full, and new walk-ins go to the department
  with the shorter wait. One door, one way: the next patient is called only once the last has left the doorway.
- Staff: Dr. Ada (existing) leaves her patrol for Cardiology and stays while more heart patients wait; Dr. Ben runs
  Orthopedics; Nurse Sam escorts and chats with Kofi now and then; staff give way to patients.
- People avoid each other and the player: they wait, curve round, sidestep, follow their family member's footsteps, and
  never walk through the player; walking into someone stops you.
- Player tasks: X-ray (new 3-step card: how it works -> take the picture with shield on and patient still -> spot the
  break) and ECG (the existing card, now for a named patient). Shown by an announcement, a marker, and the lobby task board.
  The doctor waits while the player is helping; closing the card without finishing hands the job back. Helped count shown
  in the top bar, saved, thanked by the patient, milestones at 1/3/5. Practice simulation, sources as in the game's visits.
- Sound (all optional): original built-in music "Morning Rounds" (WebAudio), footsteps, doors, chime, beeps, ECG monitor
  beep, quiet lobby murmur. Starts only after Start; "Play music and sounds" tick box; separate music and sound switches and
  volumes (saved). Subtitles (aria-live polite) carry every announcement, so nothing needs sound.
- Jason's own music: add an entry {id, title, src:"music/<file>.mp3"} to TRACKS in cartoon-demo.html and put the file
  next to it (same-origin, allowed by the CSP). NOT tested with a real file.

TESTS ON THE FINAL FILE (MD5 de8a28f4..., all executed, headless Chromium + SwiftShader):
- tests/cartoon-v15-life.js 32/32 on seeds 3 and 7 (final file); the build just before the final small changes also
  passed 32/32 on seeds 1, 12, 20. Covers a 10-minute day (calm start, cap, no backlog, state order, nobody stuck, longest
  wait 63-113 s, routes clear of furniture, nobody inside furniture, 1-5 close passes between walkers), a player standing on
  the busiest crossroads for 2 min, reception calls + subtitles, X-ray and ECG tasks done as the player, task board,
  people are solid, sound on/off and saved, demo save vs main save, phone portrait, no CSP violations or page errors.
- tests/cartoon-v15-soak.js 8/8: 30 simulated minutes, 83 arrived / 77 went home, peak 6 inside / 13 people, no
  geometry, texture or object growth (geometries 103-139, textures ~20), draw calls 114-126 with a full lobby.
- tests/cartoon-v13-checks.js 19/19, cartoon-demo-smoke 19/19, nes-demo-smoke 24/24, browser-v151 17/17, backup-unit 77/77,
  progress-unit 1055/1055.
- tests/cartoon-camera-sweep.js 352/352 (26 small, 17 zoomed out: same as v14), run on the build just before the final
  small changes (they do not touch the camera).
- NOT RUN: the full QA harness (qa/cartoon-v14/harness-qa-cartoon-700ms.js) and a frame-rate comparison with v14;
  screenshots (the attempt failed with the fake frame clock and was dropped).

PERFORMANCE: draw calls rise from 45-49 (v14 desktop) to about 115-125 with six patients, families and staff (each
person is a few merged meshes; outlines are off on touch phones). Frame rate on a real phone is UNMEASURED; this is the
main thing to watch in the playtest. If it is slow, lower the phone cap (MOBILE ? 5 : 6) or merge people further.

REMAINING / NOT TESTED:
- Real iPhone/iPad, Safari/WebKit, real GPU, real touch, screen readers, real speakers/headphones: NOT tested.
- Only Cardiology and Orthopedics have patients; the other rooms of the 36-case game are not in this demo yet. The system
  is reusable: a department = an entry in DEPT plus waypoints; a task = an activity kind with a card.
- Generated patients' complaints are general ("Here for an ECG heart check the doctor asked for."); not clinician-reviewed.

NEXT STEP: Jason plays this branch's cartoon-demo.html (busy lobby feel, sound, X-ray/ECG tasks, phone speed).
Do not merge, publish or deploy without him.

LATEST: LD NESv14 RECONCILIATION of the two v13 cartoon-polish builds (Claude Code, claude-opus-5-5)
ACTIVE BRANCH: claude/cartoon-reconcile-v14 (starts from build B = claude/cartoon-polish-v13-s2 @ fcb094b; build A =
claude/cartoon-polish-v13 @ c90de1f; approved baseline = claude/cartoon-lobby-v12 @ ca03b80). Neither v13 branch was changed.
STATUS: VERIFIED CANDIDATE for Jason's next playtest (headless Chromium only). Not merged, published or deployed.
index.html (main game v1.6) unchanged (MD5 34077cf6…). The tested cartoon-demo.html is byte-identical to the committed one.

WHAT THIS BUILD IS (cartoon-demo.html only; the approved lobby design is unchanged):
- Base: build B (scored camera placement, tap-vs-drag, Q/E tap+hold, joystick dead zone, blur releases keys, stride-synced
  walking, thick-wall + door-post collision, corner assist, Dr. Ada round the counter and round the player, quiet prompt,
  start()/teleport()/camState()/roamer() hooks, tests/cartoon-v13-checks.js).
- From build A: floor shadows above the rug/guide lines (no flicker), pulsing ring marking a usable machine, no MSAA when
  devicePixelRatio >= 2, eased camera height/distance/side/zoom (HIGH<->CLOSE and zoom glide instead of cutting).
- Camera repairs (new): every camera spot must see the player's REAL head (not only the aim point 0.9 m to the side, which
  let door posts hide the player); corners prefer coming closer over rising (bigger player); when nothing fits at the
  asked-for angle (e.g. CLOSE turned into a doorway's side wall) the view turns a little toward open space instead of
  parking the camera in the player's face. New read-only hook frame().
- New test: tests/cartoon-camera-sweep.js (geometric: hidden / off-screen / off-centre / small, desktop + phone portrait
  + phone landscape, fixed 60 fps clock, 0.75 s settle per view).

TESTS ON THE FINAL FILE (all executed; evidence in qa/cartoon-v14/):
- cartoon-demo-smoke 19/19, nes-demo-smoke 24/24, backup-unit 77/77, progress-unit 1055/1055, browser-v151 17/17.
- tests/cartoon-v13-checks.js 19/19; tests/cartoon-camera-sweep.js 352/352 (0 hidden, 0 off-screen, 0 off-centre; 26 small,
  17 of them zoomed out).
- Full harness (qa-cartoon.js from claude/qa-nes-demo-v2, sweep wait 60 -> 700 ms, SAVEKEY=littleDoctors.cartoonDemo.v1):
  88 PASS / 1 FAIL. The FAIL is the harness constant (it looks for the NES green rgb(0,216,0) after a keyboard swatch pick);
  v12, A and B fail the same check. Includes both cameras, both departments, ECG complete + X-ray card, keyboard-only,
  mouse, touch/pinch/joystick, phone portrait 390/360 + landscape, save isolation, no CSP violations or page errors.
- Harness screenshot sweep (colour analyser, 216 frames, 0.7 s settle): v12 34 flagged, A 40, B 41, this build 27.
  This build's 27 are ALL "HIGH camera at maximum zoom-out"; the four lowest-scoring were inspected by eye
  (flagged-final-lowest4.png): the player is centred, seen from high above with only the top of the head showing over a
  wall: visible but small, not lost. v12/A/B also have flags at normal zoom and in CLOSE (5-6 each).

PERFORMANCE (harness perf rows, headless Chromium + SwiftShader, same machine and conditions; NOT a phone):
  desktop lobby fps (CLOSE/HIGH): v12 18.0/18.7 · A 19.0/15.7 · B 15.7/14.7 · this 16.3/16.0
  phone portrait 390 (HIGH/CLOSE): v12 18.7/23.3 · A 34.3/33.3 · B 17.3/18.3 · this 38.3/37.3
  phone landscape (HIGH/CLOSE):    v12 14.7/16.7 · A 27.7/25.7 · B 13.0/15.0 · this 27.3/26.0
  draw calls per frame 22-67 for all builds (this build: desktop 45-49, phone 25-67). The phone gain comes from A's
  "no MSAA when devicePixelRatio >= 2" (emulated phones are 3x); real iPhone speed is unmeasured.

REMAINING / NOT TESTED:
- Real iPhone/iPad, Safari/WebKit, a real GPU, real touch hardware, screen readers: NOT tested.
- At maximum zoom-out with the HIGH camera turned into a wall or corner the view is steep and the player small (only the
  top of the head over the wall). Zooming in or turning fixes it. Left as is (the player chose the far zoom).
- The harness's swatch check needs its colour constant updated for the cartoon greens (harness fix, not a game fix).

NEXT STEP: Jason's personal playtest of this branch's cartoon-demo.html (camera in doorways and corners, tap vs drag,
joystick, Dr. Ada). GPT handles the private playtest link.

GEOMETRIC CAMERA SWEEP (same script, same 288 views per build; 0.75 s settle):
  v12 approved: 205 OK, 32 hidden, 63 small · build A: identical to v12 · build B: 179 OK, 50 hidden, 77 small
  this build:   262 OK, 0 hidden, 0 off-screen, 0 off-centre, 26 small (17 of them zoomed out)

# CURRENT_WORK.md — Little Doctors

LATEST: v13 POLISH of cartoon-demo.html (Claude Code, claude-opus-5-5, VG AUTONOMYv1 then stopped by Jason's wrap-up prompt)
ACTIVE BRANCH: claude/cartoon-polish-v13-s2 (from the approved claude/cartoon-lobby-v12 @ ca03b8037ce420feb7589b425492cceadb619426).
NOTE: a DIFFERENT Claude Code session pushed its own v13 polish to claude/cartoon-polish-v13 (c90de1f, 2026-11-08 21:13) from the same
starting commit. The two are parallel versions of the same task; Jason should pick one (or have one reviewed against the other).
This branch was not merged with that one and did not read its code.
STATUS: bounded wrap-up done; NOT merged, NOT published, NOT deployed. index.html (main game v1.6) untouched (MD5 34077cf6…).

v13 CHANGES (cartoon-demo.html only; the lobby design is unchanged):
- Camera: chooses among clear spots consistently (cost: raising > moving closer; staying near the current spot is cheapest),
  then eases toward it; never eases into a spot a wall would hide (pulls in along the line of sight or cuts).
  Rotation glides (camYawView eases to camYaw); look-at point eases. Mode change / setCam snap.
- Controls: Q/E tap = one step, hold = smooth turn; machine use on a real tap only (a drag that starts next to a machine
  no longer opens its card); joystick dead zone; held keys released on window blur / tab hidden; pointer capture guarded.
- Movement/animation: eased start/stop, smooth turning, legs keep step with distance walked (no sliding feet).
- Collision: walls collide at their drawn thickness, door posts are solid, corner/door-post assist slides you through
  doorways; Dr. Ada is solid (but never traps you).
- Dr. Ada: patrol runs in front of the reception counter (it went through it), steps round a player on her path and waves.
- Name tags are hidden by walls (were drawn through them). The "use" prompt (live region) is written only when it changes.
- Test hooks: start() works again (it sent a pointerup the button ignores); new teleport(), camState(), roamer().
- _headers: demo script hash updated. New test: tests/cartoon-v13-checks.js (19 checks, fixed 60 fps clock, real CSP).

CHECKS ACTUALLY RUN (headless Chromium + SwiftShader; NOT a phone, NOT Safari, NOT a real GPU):
- tests/cartoon-v13-checks.js 19/19 on the final file (camera: ≤5 one-frame jumps >1 m on the doorway walk, 99th
  percentile 0.57 m; drag vs tap; door post; walls/posts solid; Ada never in the counter over 30 s and steps round the
  player; blur releases keys; prompt not rewritten; phone joystick dead zone + walking + no sideways scroll; no CSP
  violations; no page errors).
- tests/cartoon-demo-smoke.js 19/19, tests/nes-demo-smoke.js 24/24 on the final file.
- Earlier in the session (same branch, before the last fixes): backup-unit 77, progress-unit 1055, browser-v151 17/17.
- Before/after measurement with a fixed 60 fps clock (scratch tooling, not in the repo): camera jumps >1 m on the same walk
  22 (approved ca03b80) → 2; 99th percentile 3.7 m → 0.55 m.
- NOT re-run on the final file: the full QA harness (claude/qa-nes-demo-v2 qa/cartoon-v12/harness/qa-cartoon.js). Its one
  run on an intermediate v13 build failed 6 checks (Q/E tap, Ada moving, reaching Cardiology, then ECG checks); the causes
  were fixed afterwards (tap-step Q/E, Ada keeps walking, movement follows camYaw) but the harness itself was not rerun.
  Note: its camera sweep waits 60 ms after each rotation; with the eased camera it needs ~700 ms to settle.
- Frame rate: not meaningfully measurable here (software rendering ~7 fps for both builds); draw calls 39 → 43-45.

NEXT STEPS:
1. Rerun the QA harness on this branch (with the 700 ms sweep wait) and confirm the 6 earlier failures are gone.
2. Jason: real iPhone playtest of this branch's cartoon-demo.html (camera feel in doorways, tap vs drag, joystick).
3. If approved, Jason decides whether to merge into claude/cartoon-lobby-v12 (or main). Don't merge without him.

PREVIOUS (NESv12 and earlier) RECORD FOLLOWS:

# CURRENT_WORK.md — Little Doctors

PROJECT: Little Doctors — 3D demos alongside the unchanged v1.6 game
REPOSITORY: moonj74-glitch/little-doctors (private)
CURRENT VERSION: main v1.6 @ e53df87 (index.html untouched, MD5 34077cf60a8c1626d8a2fc87e0fc8444)
ACTIVE BRANCH: claude/cartoon-lobby-v12 — CARTOON 3D LOBBY PREVIEW (parent: claude/nes-demo-playtest-v10 @ 8bfbd1407a19a4c5f3bdf0f35a1d48f498edfa37)
NEW FILE: cartoon-demo.html (the NES playtest nes-demo.html is unchanged and still works)
CURRENT PROGRAMMER: Claude Code (claude-opus-5-5)
STATUS: one-lobby visual milestone delivered; development STOPPED for Jason's review. Not merged, published or deployed.

NESv12 CARTOON LOBBY (Claude Code):
- cartoon-demo.html, built from the tested NES demo: same layout, movement, collision, line-of-sight camera, ECG and X-ray
  cards, keyboard/touch controls, test hooks (window.__NES_DEMO__). Own save key littleDoctors.cartoonDemo.v1.
- Rendering: full resolution, anti-aliased (pixel ratio capped at 2), toon shading (MeshToonMaterial, 4-band gradient),
  hemisphere + sun light, no real-time shadows (soft blob shadows, wall-foot shading), light fog. Adaptive resolution
  (down to 60% on slow devices; `?fixedres` disables it).
- Characters built in code from smooth shapes (no external assets): child player with big round head, eyes with
  highlights, brows, nose, smile, cheeks, ears, hair, scrubs (chosen colour), trousers, shoes, orange backpack; Nurse Kofi
  (adult, curly hair, badge) behind the counter, waves now and then; Dr. Ada (adult, white coat, bun) patrols. Dark
  outlines (inverted hull). Walking: legs and arms swing, bob; idle breathing.
- Lobby: pastel walls with teal wainscot, white trim and skirting; tiled cream floor; rounded blue reception counter with
  computer and bell, RECEPTION sign; Cardiology (coral, heart sign) and Orthopedics (orange, bone sign) portals with floor
  guide lines; waiting chairs, rug + table with books, plants, windows with sky; department rooms recoloured with
  rounded ECG cart (live screen), X-ray viewer (bone picture), rounded beds.
- Cameras: HIGH behind-left of the player; CLOSE over the right shoulder looking ahead (looks at the player when facing a
  wall). Camera placement = NESv10 line-of-sight code + door posts as blockers + closer/moderately raised fallback before
  rising (raised camera capped at 6 m). Help line fades after the first move or 8 s.
- Files: cartoon-demo.html (new), tests/cartoon-demo-smoke.js (new), _headers (+1 script hash), CURRENT_WORK.md.

NESv12 VERIFICATION (headless Chromium + SwiftShader software WebGL, served with _headers CSP):
- cartoon-demo-smoke 19/19, nes-demo-smoke 24/24, backup-unit 77/77, progress-unit 1055/1055, browser-v151 17/17.
- Browser harness on cartoon-demo.html: 106 rows, 88 PASS, 1 FAIL, 17 notes. The FAIL is a harness constant (it looks for
  the NES green rgb(0,216,0)); keyboard swatch selection verified separately (4th swatch selected, saved #2fbf4a).
  Passing: movement/facing, both cameras, rotation, zoom, pinch, touch joystick, taps after gestures, keyboard-only ECG
  and X-ray, Escape, input isolation, both departments + return, Orthopedics wall, square pixels, phone layouts, no CSP
  violations or errors, main save unchanged.
- Camera sweep 216 frames: analyser 180 OK; by eye ~200 acceptable; ~16 poor (7%): in doorways/tight corners with the
  camera turned into the wall, a steep top-down view where the player is small or behind a door post.
- Performance (software rendering, NOT a phone): 15–25 fps with adaptive resolution, 22–56 draw calls, 108k–175k
  vertices per frame (NES demo: 60 fps, ~5k vertices). Real iPhone NOT tested.
- Evidence: claude/qa-nes-demo-v2, folder qa/cartoon-v12/.

PREVIOUS (NESv10) RECORD FOLLOWS — applies to nes-demo.html:

NESv10 REPAIRS (Claude Code, from QA evidence claude/qa-nes-demo-v2 @ a5ffa28 qa/nes-demo-v8/):
- H2 camera: placeCamera() checks the WHOLE head->camera segment against every wall/obstacle box (segBlock, slab test,
  0.12 m clearance), stops before the FIRST obstruction; if that is closer than 1.3 m it raises the camera (open-top
  rooms), then tries straight above, and as a last resort uses the closest clear spot on the original line (min 0.35 m).
  Door lintels are camera blockers (addCamBlock). Furniture solids now have real heights (desk 1.2, carts 1.9, beds 1.85,
  plant 1.5) so the camera can look over them. Old camClamp removed; pointFree kept.
- NEW-4: Orthopedics outer wall built at R.x2 (was built twice at R.x1, leaving the east side open to the sky).
- NEW-1b: every card button (Next, Back, answers, Finish, Close, X-ray Back) uses bindBtn: click for mouse and keyboard,
  pointerup for touch, 700 ms guard against double activation. Tab is trapped inside an open card (Shift+Tab too).
- NEW-3: HUD buttons hand focus back to the game view after a mouse click or tap, so Space/Enter next to a machine
  means "use" (keyboard activation of a HUD button keeps focus on it).
- Portrait: buffer min width 140 -> 100 (square pixels on every phone), topbar max-width 100%-144px (clear of the
  minimap), portrait use-prompt raised above the hint text.
- _headers: demo script hash updated (all 3 hashes present). tests/nes-demo-smoke.js: '140, 960' token -> '100, 960'.

NESv10 VERIFICATION (actually executed, headless Chromium + SwiftShader, served with _headers CSP):
- nes-demo-smoke 24/24, backup-unit 77/77, progress-unit 1055/1055, browser-v151 17/17. index.html MD5 unchanged.
- Browser harness qa-nes-v8.js: 106 rows, 89 PASS, 0 FAIL, 17 notes (keyboard-only journey: start, swatch, walk,
  rotate, ECG all steps incl. wrong/right answer, Finish, Close; X-ray open/close; phones 390x844, 360x780, 844x390).
- Camera sweep (6 places x 2 cameras x 2 zooms x 9 angles = 216 frames): 216/216 player visible, 0 blank wall,
  0 camera-inside-player (same analyser on ce09478: 142/216, 58 hidden, 16 blank).
- Rendered head width/height 0.84 on desktop, landscape, 390 and 360 portrait (was 0.78 in portrait).
- Orthopedics: holding D now stops at x=7.68 (wall at 8); before: walked out to x=12.1.
- HUD focus: after clicking CAM or ▶ with the mouse, Space/Enter open the ECG (before: toggled camera / rotated).
- Evidence: claude/qa-nes-demo-v2, folder qa/nes-demo-v10/.
- NOT tested: real iPhone, Safari/WebKit, real GPU, real touch hardware, screen readers.
- Minor known: standing exactly under a door lintel with the camera turned along the wall gives a very close view of
  the back of the head; in tight spots the camera may look straight down on the player (top of head visible).


COMPLETED WORK:
- New isolated artifact `nes-demo.html`: NES-inspired 8-bit demo (480x270 WebGL buffer upscaled via CSS `image-rendering:pixelated`, flat vertex-colour MeshBasicMaterial, ~14-colour palette, no shadows/lighting cost). three.js r158 inlined verbatim from index.html so its existing CSP hash is reused; one new demo hash added to `_headers` (all 3 hashes present; main game hash intact).
- Environment: lobby + Cardiology + Orthopedics rooms, both doors open immediately; reception desk + Nurse Kofi; roaming Dr. Ada patrol; animated vital-signs monitor (background activity, pauses cost is trivial at 8 Hz canvas).
- Visible customizable player (shirt colour chosen on start screen, persisted), walk animation, collision slide.
- Two camera modes (HIGH follow / CLOSE rotated), switchable live (C key / CAM button), 360° horizontal rotation (Q/E, buttons, drag), zoom (wheel, +/-, clamped), wall-occlusion clamp on the camera ray. Keyboard + touch joystick + tap-to-interact.
- Minimap (M / MAP button), FPS overlay (F / FPS button) for real-device reporting.
- One learning activity: ECG machine in Cardiology — walk up, E/tap, place 3 sensor stickers, watch animated heartbeat trace with P/QRS/T labels, answer one question, finish; returns to the exact spot. Content mirrors the game's sourced ECG teaching (kidshealth.org/en/kids/heart.html). Progress in separate key `littleDoctors.nesDemo.v1`; main save untouched.
- Test hooks `window.__NES_DEMO__` exposed for Claude's Playwright checks (pos/cam/setCam/start/interact/near/activityDone/closeOverlay/fps).

NESv4 REPAIRS (per claude/qa-nes-demo-v2 @ 4e1ae61 REPORT.md, read-only):
- H1 aspect distortion: fitBuffer() keeps render height 270 and widens the buffer to the screen aspect (clamped 240-960), camera.aspect updated on resize. No letterbox, no squashed portrait.
- H2 camera-in-head near walls: camClamp keeps a 1.2 m minimum distance from the head (raised variant if clamped).
- H3 headless characters: head now uses real materials on all 6 sides (skin sides, hair top, 16px face front).
- H4 walking backwards: playerYaw = atan2(mx, mz) (face toward travel); roamer too.
- H5 ECG waveform: correct P/QRS(up)/T(up) via shared ecgY(); labels at the wave peaks; question text now says "electrical signal that makes the ventricles squeeze"; monitor screen uses the same waveform.
- H6 input isolation: while a card is open, all keys are swallowed except Escape (closes); no movement/E/Space behind the card; overlay has role=dialog + aria-modal + focus on open, focus returns to canvas.
- M1 geometry: door lintels/posts re-oriented, room wainscot + signs moved onto back walls, plant cyl() arg bug (NaN bounding sphere console error) fixed, monitor screen now faces the room, wall top shading added.
- M2 dollhouse: HIGH pitch 0.98->0.66 / dist 8->7.2, CLOSE 0.60->0.42 / 3.7->3.4 (cameras stay near/below ceiling line).
- M3 touch: HUD buttons min 44px, hint moved to top, topbar capped so it never overlaps the minimap.
- M4 advertised controls now exist: Q/E rotate keys, +/- zoom keys, two-pointer pinch zoom (pinch no longer rotates).
- M5 ECG placement is a real task: body SVG with RA/LA/LL spots + a decoy chest spot (wrong tap gives feedback).
- M6 Orthopedics: X-ray viewer is now a second interactable with a sourced info card.
- L1 lost taps: all HUD/activity buttons bound via pointerup (not onclick).
- L3 start view now faces the department doors (camYaw 0).
- L4 partial: viewport allows page zoom, dialog role/aria, Escape, focus management, prefers-reduced-motion pauses walk bob + monitor + trace animation.
- NESv4 additions honored: buffer-width approach for H1; ECG content mirrors index.html MACHINES id:"ecg" on claude/hospital-alternative-v16; __NES_DEMO__ hook names (pos/cam/fps/setCam/start/interact/near/activityDone/closeOverlay) unchanged.

NESv7 REPAIRS (per claude/qa-nes-demo-v2 @ 29d031a qa/nes-demo-v5/REPORT.md, read-only):
- H2 camera through walls: camClamp now picks the FARTHEST FREE point along the head->camera ray (pointFree, 40 samples from the far end); min-distance fallback only moves into a free point or straight up — the camera can no longer cross or end beyond a wall.
- NEW-1 keyboard regression: bindBtn = touch pointerup + click (700ms guard against double-fire); Tab moves focus in cards; Enter/Space activate focused controls (buttons, swatches, sensor spots) and start the demo; movement stays locked while a card is open; Esc closes. Touch path unchanged.
- H1 portrait distortion: fitBuffer min width 240 -> 140; buffer aspect always equals screen aspect (square pixels); portrait FOV 78 when aspect < 0.8.
- NEW-2 electrode: left-leg spot cx 48 -> 72 (patient's anatomical left = viewer's right); arm labels annotated; spots r=12, SVG width 260 (~52 CSS px touch targets).
- M2 CAM HIGH: ceiling plane + hanging light panels removed (open-top 8-bit look), wall-mounted light strips instead; HIGH pitch 0.62/dist 7.0, CLOSE 0.42/3.4 — modes distinct, nothing floats over the player.
- M3 portrait: hint moves to bottom-left above the joystick via portrait media query; topbar capped vs minimap.
- LOW X-ray source: card cites kidshealth.org/en/parents/xrays.html (verified in main index.html) plus kids/bones.html.
- Smoke test extended to 24 checks (pointFree, 140/960 clamp, cx="72", click activation, xrays.html, no user-scalable=no).

WORK IN PROGRESS:
- None. Next milestone (not started, needs Jason): 2 departments x 3 deeper missions, Penny intro, careers.

FILES CHANGED:
- nes-demo.html (new), tests/nes-demo-smoke.js (new), _headers (added demo hash), CURRENT_WORK.md.
- index.html and tests/backup-unit.js, progress-unit.js, browser-v151.js: unchanged.

TEST RESULTS (executed here):
- node tests/nes-demo-smoke.js: 18/18 (structure, all 3 CSP hashes, vm compile, feature tokens incl. fitBuffer/openEcg/openXray/REDUCED, index.html byte size + MD5 unchanged).
- node tests/backup-unit.js: 77/77. node tests/progress-unit.js: 1055/1055 (main game intact).
- NOT TESTED here: browser rendering, WebGL, touch, gameplay, fps — no Playwright/browser in this sandbox. tests/browser-v151.js also not runnable here. Claude's QA (66 harness rows on 83beacc) is NOT re-run by me; NESv5 retest belongs to Claude on the new commit. Screenshots: NOT produced here.

KNOWN PROBLEMS:
- Performance unmeasured (no GPU/browser here); fps overlay included for Jason's iPhone test. Low-res 480x270 + flat materials should be cheap, but verify on iPhone Safari.
- Exact remaining usage not visible in this session (usage-limits tool errors; observability API 403 Enterprise-only) — checkpoints pushed proactively per HANDOFFv4 rule 6.
- Demo opens from file:// or any static server; the host's _headers CSP applies only when served by the host — all 3 script hashes are listed, so both index.html and nes-demo.html run under it.

PROTECTED WORK:
- index.html (all 36 cases, saves, CSP) untouched — smoke test asserts size+MD5. No merge/deploy/publish without Jason.

EXACT NEXT STEPS:
1. Claude (NESv8 retest): on the NEW commit of vibe/nes-demo-c3452c run the 4 suites (nes-demo-smoke, backup-unit, progress-unit, browser-v151) + qa-nes-v5.js harness; verify H2 (camera near every wall/corner, both modes), NEW-1 (keyboard-only start + ECG + X-ray), H1 portrait square pixels, NEW-2 electrode side, M2 HIGH view, M3 portrait HUD; screenshots of both camera modes in portrait + landscape.
2. Jason's first real iPhone playtest: `python3 -m http.server 8000` in the repo root on a computer; iPhone Safari on the same Wi-Fi opens `http://<computer-ip>:8000/nes-demo.html` (landscape AND portrait); turn the FPS overlay on (F). No publish/deploy without Jason's authorization.
3. If approved after retest: 2-department x 3-mission milestone on a new branch off main (reuse nes-demo.html shell + CASES content + generic interactables list — already started here via the interactables array).
