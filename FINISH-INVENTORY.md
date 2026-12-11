# Little Doctors 3D hospital: finish-to-finale inventory (v24, 2026-11-23; statuses updated 2026-11-25 after slices 1–4)

Written by Claude Code on branch `claude/cartoon-rooms-v24` (from v23 at `80d6700`), for Jason's Nov 23 instruction to build the
3D hospital out top to bottom through its planned layers, up to the finale. It lists everything the plan documents plan
(`HANDOFF.md`, `CURRICULUM-3D.md`, `CURRENT_WORK.md`, the qa READMEs) plus the original game's own progression (`index.html`:
room badges, the doctor's titles, the ending), and marks each item **built**, **partly built** or **not built**, and whether it is
**held for Jason**. Nothing here is new medical content; where a step would need new clinical words, it is marked
"awaiting Jason's review" and the words are not written.

Legend: ✅ built · 🟡 partly built · ⬜ not built · ⏸ held for Jason (his decision, review or playtest).

## 1. The building: floors, departments, rooms

| Item | Status | Notes |
| --- | --- | --- |
| Lobby (reception, Nurse Kofi, thank-you wall, sticker wall, directory, lift) | ✅ | v12–v18. |
| Ground floor: Cardiology, Orthopedics, Respiratory, Dentistry | ✅ | v15–v16. |
| Floor 2: ENT, Optometry, Dermatology, Neurology | ✅ | v17. |
| Floor 3: Gastroenterology, Nephrology & Urology, Immunology, Endocrinology | ✅ | v17. |
| Each department's own doctor, walking about and coming to the bed for a lesson | ✅ | v17 / v23. |
| The original game's team members (Radiographer Jun, Physio Maya, Audiologist Ravi, Lab scientist Bea, Dietitian Omari, EEG technician Sol) | ✅ **v24 slice 4** | Each stands by the bed, with their name, for the steps they lead (the doctor steps out for that step). Radiographer Jun has no 3D step (milo-arm is held). Their looks are new: for Jason's playtest. |
| All three floors open from the start (no locks) | ✅ | As in the original game, nothing is locked. |

## 2. Lessons and patients (36 lessons, 12 departments × 3)

All 36 lessons are built and playable (v17: 24; v21: the 12 Lesson 3s). The 32 case lessons use the original game's cases
word for word; the 4 ground-floor Lesson 1s are the v15/v16 cartoon activities.

| Department | Lesson 1 | Lesson 2 | Lesson 3 | Lesson 4 (v25, ground floor only) |
| --- | --- | --- | --- | --- |
| Cardiology | ✅ ECG activity ⏸¹ | ✅ Zoe (zoe-heart) | ✅ Ella (ella-blood) | ✅ Dev (dev-exercise) ⏸² |
| Orthopedics | ✅ X-ray activity ⏸¹ | ✅ Theo (theo-muscles) | ✅ Kai (kai-ankle) | ✅ Milo (milo-arm) ⏸² |
| Respiratory | ✅ Peak flow activity ⏸¹ | ✅ Noah (noah-asthma) | ✅ Grace (grace-pneumonia) | ✅ Ruby (ruby-breath) ⏸² |
| Dentistry | ✅ Tooth care activity ⏸¹ | ✅ Tomás (tomas-cavity) | ✅ Maisie (maisie-teeth) | ✅ Amara (amara-brush) ⏸² |
| ENT | ✅ Sam (sam-ear) | ✅ Nia (nia-hearing) | ✅ Ben (ben-strep) | — |
| Optometry | ✅ Mia (mia-eyes) | ✅ Sofia (sofia-pupils) | ✅ Jada (jada-pinkeye) | — |
| Dermatology | ✅ Omar (omar-stitches) | ✅ Lucy (lucy-sun) | ✅ Priya (priya-knee) | — |
| Neurology | ✅ Finn (finn-reflex) | ✅ Kenji (kenji-eeg) | ✅ Rosa (rosa-concussion) | — |
| Gastroenterology | ✅ Leo (leo-tummy) | ✅ Hana (hana-plate) | ✅ Raj (raj-appendix) | — |
| Nephrology & Urology | ✅ Ivy (ivy-kidneys) | ✅ Aisha (aisha-uti) | ✅ Mateo (mateo-dehydration) | — |
| Immunology | ✅ Jonah (jonah-germs) | ✅ Isla (isla-vaccine) | ✅ Olu (olu-allergy) | — |
| Endocrinology | ✅ Eli (eli-growth) | ✅ Zara (zara-diabetes) | ✅ Tess (tess-growing) | — |

¹ The four cartoon activities' wording was written for the demo from the game's sourced facts: "needs medical review: yes"
(`CURRICULUM-3D.md`). ⏸ Clinician review is Jason's; their words are not changed.

| Item | Status | Notes |
| --- | --- | --- |
| The original game's 4 remaining cases (dev-exercise, milo-arm, ruby-breath, amara-brush) | ✅ **v25** ⏸² | Lesson 4 in each ground-floor department, cases copied byte for byte, descriptions are the case goals. ² Built under Jason's Dec 4 "anything we had planned, I want it written"; the curriculum OK (GPT, as for v21's Lesson 3s) and Jason's playtest are still open. Browser suites not yet run on it. |
| Clinician review of all lesson wording (original game and 3D) | ⬜ ⏸ | Never done. Jason's. |

## 3. Lessons played inside the room (the v18 → v23 layer)

v23 opens every case lesson in its room: the patient on the bed, the department's doctor beside them, your doctor on the other
side. What happens *on the patient* depends on the kind of step. Counts are over the 32 case lessons (141 steps).

| Kind of step | Steps | Status | Notes |
| --- | --- | --- | --- |
| Examine with a tool (spots on the body) | 26 | ✅ | v18 (Zoe), v23 (all). |
| Make the call (decisions) | 50 | ✅ | Answered in the sheet; patient and doctor react (nod, think). |
| Follow a path through the body (journeys) | 11 | ✅ | In the sheet; the doctor points at it, the patient looks. |
| Cover every spot (sunscreen, washing) | 3 | ✅ **v24 slice 1** | Lucy and Tess: on the patient (v24). Kenji's EEG sensors keep their own head picture in the sheet. |
| Hand the right tool at each stage (procedures) | 5 | ✅ **v24 slice 4** | Noah's spacer, Tomás's filling, Omar's stitches, Raj's operation, Isla's vaccine: played in the sheet; the right tool (its own icon) appears beside the patient and the doctor reacts. |
| Run a test and read the result (labs) | 10 | ✅ **v24 slice 4** | Played in the sheet; the doctor (or Lab scientist Bea) nods and the patient brightens at the right reading. |
| Sort into groups, slider, compare two pictures, test a reflex | 23 / 5 / 6 / 2 | ✅ **v24 slice 4** | Played in the sheet; right answers get the same nod as decisions, "not yet" the head tilt. |
| "Lessons in the room: on/off" setting | ✅ | v23. Off = v22's panel. |
| Jason's judgement of lessons in the room (playtest) | ⏸ | The v19 hold ("only Zoe until Jason has judged it") was lifted by "create planned features now"; Jason has not played it yet. The off switch stays. |

## 4. Progression up to the finale (from the original game's own design)

| Item | Status | Notes |
| --- | --- | --- |
| Stars for finished lessons; sticker book (one sticker per lesson) | ✅ | v17/v18. |
| Thank-you wall, sticker wall, patients' drawings | ✅ | v18. |
| Next chip and "Start Lesson 2 / Visit …" at the end of each lesson | ✅ | v19 / v22. |
| Department badges (the game's 12 badges: "Heart & Blood Specialist", "Smile Specialist", …) for finishing a department | ✅ **v24 slice 2** | The original's own 12 badges and its "New badge: …!" line: at the department's last lesson, on the sticker wall and the lobby wall. |
| The doctor's titles (Medical Student → Junior Doctor → Doctor → Specialist Doctor → Lead Doctor), and the nurse's | ✅ **v25** | The original's thresholds 0 / 4 / 12 / 24 / 40 count nurse and doctor *steps* (as the original does), not visits: with every lesson done 75 nurse and 68 doctor steps, so both Lead titles are reachable. Shown at a lesson's end, on the sticker wall, in the directory and on the certificate. No save change. |
| The finale: when every lesson is done, a celebration and the "Riverbend Hospital Team Certificate", signed Nurse Kofi & Dr. Ada | ✅ **v24 slice 3** | The original game's ending (`renderCelebration`), its own words, from "See your certificate" after the last lesson and on the sticker wall. The doctor's titles are not on it (held, above). |

## 5. Release-side items (all Jason's)

| Item | Status |
| --- | --- |
| Real iPhone / Safari playtest of v23 and later (`PLAYTEST-IPHONE-V25.md`) | ⏸ never run |
| Push of v23/v24 branches, merge, hosting (ChatGPT Sites), release | v24 and v25 branches pushed to GitHub (Jason, Dec 4: "please use GitHub"); merge, hosting and release ⏸ not done |
| Camera sweep (60 min), soak, full regression | ⏸ only in the heavy slot. Ran 2026-11-25 on slices 1–3 (0d5a77e): camera sweep 896/896, v18-rooms 76/76. Not yet rerun after slice 4. |

## 6. Build order for v24 (one slice at a time, each tested and committed locally)

1. ✅ Cover every spot on the patient (Lucy, Tess). — section 3
2. ✅ Department badges (the game's own 12 badges): earned on a department's third lesson, shown at the lesson's end, in the
   sticker book and in the lobby. — section 4
3. ✅ The finale: the celebration and the Team Certificate after the 36th lesson. — section 4
4. ✅ Procedures in the room (the chosen tool by the patient). — section 3
5. ✅ (built with 4, one shared change) Reactions in the room for labs, sorting, sliders, comparing, reflex tests. — section 3
6. ✅ (built with 4) The team members as people in their rooms. — section 1

v25 (2026-12-05, branch claude/little-doctors-dec5, pushed): the 4 remaining cases and the titles are built. Merged with the truthful save into claude/cartoon-rooms-v25 (2026-12-05, LD NESv46): every browser suite passes there (v25-lessons 21/21, v18 76/76, pre-flight 29/29); camera sweep not rerun.

Held and not started: clinician review, the playtest, any merge or release.

## 7. Public beta (LD BETA v1, 2026-12-08, branch claude/little-doctors-beta-dec8)

| Item | Status |
| --- | --- |
| Beta candidate folder `beta/` (no personal data, no saves) | ✅ built, Node-checked; ⏸ hosting is Jason's |
| Saves: synthetic profiles, restore, rejected files, damaged save kept | ✅ Node 48/48 (fix made) |
| Whole campaign (40 lessons, badges, titles, finale) | ✅ Node 13/13; browser suites ⏸ to rerun on Jason's PC |
| AI medical check + clinician checklist (`review/`) | ✅ written; clinician review ⬜ ⏸ |
| GPT/Perplexity independent medical review | ⬜ GPT's |
| Touch sizes and read-aloud on a hidden page (Dec 11, branch claude/little-doctors-dec10) | ✅ built, Node 26/26 + 22/22; browser suites ⏸ to run on Jason's PC |
