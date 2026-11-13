# CURRENT_WORK.md — Little Doctors

LATEST: LD v18 "FIT FOR A CHILD ON A PHONE" (step 1 of the improvement plan; Jason: "Start step 1", 2026-11-13; Claude Code)
BRANCH: claude/cartoon-kid-phone-v18 (from the v17 claude/cartoon-hospital-v17 @ e227bc1, unchanged; v14-v17 and the v17 playtest branch
claude/cartoon-v17-iphone-playtest @ 519e849 unchanged).
STATUS: CANDIDATE for Jason's playtest (headless Chromium only). Not merged, published or deployed. Steps 2-5 of the plan NOT started.
CHANGED: cartoon-demo.html, _headers (cartoon-demo script hash only), NEW tests/cartoon-v18-kids.js, tests/cartoon-v15-life.js +
cartoon-v16-world.js + cartoon-v17-hospital.js (expectations where the design changed, listed below), tests/iphone-playtest-preflight.js
and tools/iphone-playtest/ (brought over from the playtest branch and retargeted to v18), NEW PLAYTEST-IPHONE-V18.md, NEW qa/cartoon-v18/.
index.html (the 36-case game) untouched (MD5 34077cf6...). Main save untouched. The demo save littleDoctors.cartoonDemo.v1 gains two
optional fields: "readAloud" (true/false) and "welcomed" (1); v15-v17 saves load unchanged. Medical lesson text unchanged.

WHAT'S NEW (the five items of step 1)
1. READ-ALOUD (the device's own voice, Web Speech API; off until switched on: start screen tick box or the talking-head button).
   Read by itself when on: conversations (the line, then "You can say: ..."), Nurse Kofi's guidance and hints, every card (title and
   words, then the choices; not the small print), a message that changes inside a card (role="status") or a switch whose label changes,
   every lesson screen (the original game's own narrate() calls and .say buttons work again; new narration for the Meet and Feedback
   screens), and loudspeaker announcements only when nothing else is being read and no card/chat is open. A 🔊 button on every card,
   chat and lesson heading reads its words even when the switch is off. Long text is spoken in pieces of at most 220 characters;
   the newest line wins; closing a card/chat/lesson stops the voice; the music drops to 30% while it reads; aria-live regions are
   switched off while it is on (never announced twice). No voice on the device: switch and 🔊 buttons hidden, everything else as before.
   NOT read: small speech bubbles over people's heads; the prompt bubble.
2. CHILD WORDING. Start screen: a welcome, "START", the preview note marked "For grown-ups". Prompts fit the input: "👆 Talk to
   Dr. Ada" on touch, "Talk to Dr. Ada · press Space" on a keyboard (switches when you touch or use the keys). The first hint is
   touch words on touch and key names on a keyboard. "(Esc)" removed from buttons; "CAM/FPS/MAP" gone; lesson header shows
   "Step 1 of 5" without the stray word "practice"; practice headings start with a capital. Lesson phases (Show/Practice/Apply/
   Feedback) and all medical text are unchanged.
3. SLIM CONTROLS. Top bar = three picture buttons (🏥 directory, 🗣️ read aloud, ⚙️ settings) and the helped counter. Settings holds
   music + volume, sounds + volume, view (from above / up close), turn, zoom, little map, speed meter (for grown-ups); Escape, Close
   or a tap on the hospital shuts it. Keyboard shortcuts unchanged (C, Q/E, +/-, M, F).
4. NURSE KOFI'S WELCOME. A brand-new player (no "welcomed", no lesson, nobody helped) is greeted when they press START (the view
   turns to him). "Show me what to do" -> how to move (touch or keyboard words) -> he waits. When the day's first ground-floor
   patient with a task is in their room (Milo's X-ray, about 40 s into the day), Kofi calls: "Let's go!" -> he leaves the desk, a
   yellow marker floats over him, the view turns towards the door, he waits ("This way!") whenever you are more than 4.5 m behind,
   stops beside the department door, tells you what to do, a yellow arrow marks the spot beside the patient, and he walks back.
   Check-ins wait while he is away; the patient's doctor waits for you while the welcome is active (at most 180 s). Every panel
   has a "by myself" answer; walking 6 m away, another chat or Escape end it kindly; it never comes back by itself. Kofi's chat
   offers "Show me what to do" until you have helped someone. Kofi is still the same figure; his name tag and shadow now move with him.
5. TRAVEL AND DIRECTORY. "Take me there" puts you up to 2.4 m further into the room (clear of furniture and people), so the view
   is of the room, not of the door frame. Directory rows: name, description, progress, then two side-by-side buttons (Take me
   there / Show the way) that never sit on the words.
ALSO FIXED (found by the phone pre-flight): a touch on a card button that closes the card was followed by the browser's own click
landing on the prompt bubble underneath, which opened the card again. The prompt now ignores a click for 0.5 s after a button touch.

TEST EXPECTATIONS CHANGED (the design changed; said here)
- v17-hospital: directory text "Lessons done: N of 24" / "Departments finished: N of 12" (was "Lessons: N/24", "Departments complete").
- v16-world, v15-life: start as a returning player ({"welcomed":1}), because the welcome panel covers people on a phone and the
  doctor waits for a new player; the welcome itself is tested in cartoon-v18-kids.js. v15-life opens sound through #bMenu (was #bSound).
  v16-world expects the heading "Breathing check practice" (practice headings now start with a capital).

TESTS: all run one at a time on the final cartoon-demo.html (SHA-256 39836dce2b67659b..., unchanged before and after the run),
headless Chromium + SwiftShader, 2026-11-13; logs in qa/cartoon-v18/.
- tests/cartoon-v18-kids.js 94/94 (fixed seed and 60 fps clock, _headers CSP, a recorder in place of the device voice):
  start screen and top bar wording; Settings (every control, 44 px, Escape / tap outside closes, keyboard shortcuts);
  prompts and hints per input; read-aloud off by default, 🔊 works anyway, switch remembered, live regions off while on,
  conversations / guidance / chooser / activity card / changing messages (once) / lesson intro, steps, decisions and feedback read,
  pieces of at most 220 characters, the voice stops on bye / close / leaving, announcements only when idle, no-voice device;
  Kofi's welcome (hello, view turned to him, tapping him keeps the welcome, touch wording, number keys, the call at about 40 s,
  the doctor waits, "Let's go!", he waits when you stay behind, both reach the door, never inside a wall or furniture, arrow at
  the patient, "Good luck", the X-ray opens with Milo, he walks home, no check-ins while away and they resume, no welcome next
  time); Escape / by myself / find it myself / walking away / wandering off / an unanswered welcome (doctor finishes after about
  3 min) / a v17 save with progress is not interrupted; phone (emulated iPhone 13): one-row top bar, directory rows clear of
  each other with 44 px buttons side by side, "Take me there" 3 m or more inside each of the 12 rooms in clear view, station on
  screen, finger prompt, the follow-up click of a closing touch does not reopen the card, Settings fits portrait and landscape;
  main save untouched on every page; no CSP violations or page errors.
- tests/iphone-playtest-preflight.js 36/36 (served like the Windows launcher, plain http on the container's network address,
  emulated iPhone 13 with touch events): launcher fingerprint and file format; the welcome; joystick; finger-drag look; Settings;
  Kofi's call, walk and Milo's X-ray finished by taps (medal 1); talk to Kofi; directory 12; lift to all floors; joystick walk into
  Cardiology; "Take me there" upstairs; a floor-2 lesson by taps; panels fit; smallest text 11 px or more; close, reopen and resume
  with no second welcome; back to reception; main save untouched; landscape; 44 px top bar; 5 simulated minutes; no CSP/page errors.
- Regressions: cartoon-v17-hospital 37/37, cartoon-v16-world 52/52, cartoon-v15-life 32/32, cartoon-v15-soak 8/8,
  cartoon-v13-checks 19/19, cartoon-camera-sweep 896/896 (44 small, 27 zoomed out: same as v17), cartoon-demo-smoke 19,
  nes-demo-smoke 24, browser-v151 17 (original game), backup-unit 77, progress-unit 1055.
- Drawing cost v17 vs v18 (qa/cartoon-v18/perf-v17-v18.txt): at most +1 draw call on the ground floor (Kofi's own shadow),
  triangles unchanged. Counts only; real-phone frame rate UNMEASURED.
- Found and fixed during testing: the first card after the overlay was hidden was not read; picture buttons were read twice;
  a redrawn step re-read the whole card (now only its new message); the ghost click through the prompt (above).

NOT DONE / NOT TESTED
- Real iPhone/iPad, Safari/WebKit, a real voice (how it sounds, iOS speech quirks), real GPU, real touch, screen readers: NOT tested.
  The Windows launcher (tools/iphone-playtest/*.ps1) was NOT run (no Windows PowerShell here); only read.
- Not clinician-reviewed. New child-facing text in v18 is interface and guidance only (Kofi's welcome, prompts, settings, spoken
  joining words such as "You can say:"); no medical claim was added or changed.
- Known and left for later steps: the blue task board on the lobby's back wall still reads as a plain blue rectangle from a distance;
  upstairs rooms are bare; lessons are still flat cards over the 3D room (step 2 of the plan); thin rewards (step 3).
NEXT (one action, Jason): play v18 on the iPhone with PLAYTEST-IPHONE-V18.md and send the notes back. Then decide on step 2
(one lesson moved into the 3D room as a trial). No merge, publish or deploy without Jason.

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
