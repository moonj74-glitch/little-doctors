# Little Doctors 3D hospital: curriculum map (LD NESv17; Lesson 3s added in v21, LD NESv31; Lesson 4s added in v25)

Built from the original game (`index.html`, unchanged). The game has exactly 12 specialties (`SPECIALTIES`), 3 cases each (36). 
Every specialty is a department in the 3D hospital with three lessons (two until v20). Case-based lessons play the original case (its own words, drawings, step logic and sources) as 
SHOW (meet the patient; teaching models and journeys) -> PRACTICE (examine, labs, procedures, tests, sorting) -> APPLY (compare pictures, make the call) -> FEEDBACK 
(what happened, why, what you learned, sources). Wrong answers lead to Help, an explanation and another try; nothing is punished. 
The third case of each specialty is kept unchanged in the original game. **v21 (LD NESv31):** with ChatGPT's curriculum approval (LD NESv28), the case of each specialty that no 3D lesson used yet is now Lesson 3 of its department (36 lessons). On the ground floor that is the third case (the first case's topic is the cartoon activity); upstairs it is the one case left (Priya, Rosa and Mateo come before the third case in the original game's order). Four cases still live only in the original game: dev-exercise, milo-arm, ruby-breath and amara-brush, played in the panel, word for word; nothing new is staged in a room.

**v25 (2026-12-05):** the original game's last four cases (dev-exercise, milo-arm, ruby-breath, amara-brush) are now Lesson 4 of the four ground-floor departments (40 lessons; all 36 cases are in the 3D hospital). The original's Nurse and Doctor titles count the nurse and doctor steps of finished case lessons.

**v18 (LD NESv21):** one lesson, Cardiology Lesson 2 ("Listening to Zoe's heart"), is now played inside the room instead of in a panel: Zoe sits on the Cardiology bed as a cartoon character, Dr. Ada stands beside her, and the two examine steps are done on Zoe herself. 
Its words, steps, order, answers, help and sources are the game's own and are unchanged. The other 23 lessons still use the panel. 
Every lesson's ending is now short (what happened, the patient's drawing, the sticker), with the fact, the "why it works" and "what you learned" one tap away under "Tell me more"; nothing was removed. 
Read-aloud is available again (off until switched on), as in the original game.

## Cardiology (Ground floor) — staff in the 3D hospital: Dr. Ada

Original cases: zoe-heart (Zoe), dev-exercise (Dev), ella-blood (Ella).

- **Lesson 1: The heart's electric signals (ECG)** (cartoon activity from v15/v16). Stick on the sensors, record one heartbeat and read the QRS spike.
  - Mechanics: stick 3 ECG sensors on the right spots (one wrong spot to avoid) -> watch one heartbeat being recorded -> pick the QRS spike.
  - Sources: kidshealth.org/en/kids/heart.html (as cited in the game).
  - Needs medical review: yes (wording written for the cartoon demo from the game's sourced facts).
- **Lesson 2: Listening to Zoe's heart** — case `zoe-heart`.
  - Teaches: Take a pulse, listen with a stethoscope, and follow one drop of blood around the heart, lungs and body.
  - Mechanics: Practice: examine the patient with a tool; Apply: make the call (explained, retry); Practice: examine the patient with a tool; Apply: make the call (explained, retry); Show: follow a path through the body.
  - v18 staging: played in the Cardiology room. The pulse and stethoscope spots (head / wrist / tummy; foot / chest / head) are on the cartoon Zoe; a wrong spot gets one of the game's giggle lines, Help makes the right spot glow, and Zoe's own lines ("Is that my heartbeat? It's going so fast!", "Lub-dub! Hey… it's not cold at all!") appear in her speech bubble. The two "your call" steps and the heart model are shown in the sheet beside the scene. New in v18 and not from the game: Zoe's facial expressions, a heartbeat sound, Dr. Ada's nods, the heart sticker on Zoe's shirt (the game's `after: heartSticker`), and a crayon picture above her bed carrying her drawing's caption.
  - Sources (5, from the game): nhlbi.nih.gov/health/heart/anatomy, nhlbi.nih.gov/health/heart/blood-flow, kidshealth.org/en/kids/heart.html, kidshealth.org/en/parents/take-pulse.html, kidshealth.org/en/kids/word-stethoscope.html.
  - Needs medical review: the case content is the game's (checked as recorded in NOTES.md, not clinician-reviewed); the 3D hospital dialogue around it is new.
- **Lesson 3: Ella's blood test** — case `ella-blood` (v21, LD NESv31).
  - Teaches: Meet the parts of blood, read a simple blood test report, and learn how iron helps red blood cells.
  - Mechanics: Apply: make the call (explained, retry); Practice: sort into groups; Practice: run a test and read the result; Practice: sort into groups; Apply: make the call (explained, retry).
  - Sources (7, from the game): kidshealth.org/en/kids/blood.html, kidshealth.org/en/parents/blood.html, kidshealth.org/en/kids/word-cbc.html, kidshealth.org/en/parents/blood-tests.html, kidshealth.org/en/parents/ida.html, kidshealth.org/en/parents/iron.html, medlineplus.gov/druginfo/meds/a682778.html.
  - Needs medical review: the case content is the game's, copied byte for byte (checked by `tests/cartoon-v21-lessons.js`; not clinician-reviewed); only the lesson title is new.
- **Lesson 4: Dev's racing heart** — case `dev-exercise` (v25, 2026-12-05; built under Jason's Dec 4 "anything we had planned, I want it written"; curriculum OK from GPT still open).
  - Teaches: Use a pulse oximeter, read a resting pulse and oxygen level, and see why the heart speeds up during exercise.
  - Mechanics: Practice: examine the patient with a tool; Practice: run a test and read the result; Show: move a teaching model; Apply: make the call (explained, retry).
  - Sources (5, from the game): medlineplus.gov/lab-tests/pulse-oximetry, kidshealth.org/en/kids/heart.html, medlineplus.gov/ency/article/003399.htm, nhlbi.nih.gov/health/heart/heart-beats, cdc.gov/physical-activity-basics/guidelines/children.html.
  - Needs medical review: the case content is the game's, copied byte for byte (checked by `tests/cartoon-v25-node.js`; not clinician-reviewed); only the lesson title is new.

## Orthopedics (Ground floor) — staff in the 3D hospital: Dr. Ben

Original cases: milo-arm (Milo), theo-muscles (Theo), kai-ankle (Kai).

- **Lesson 1: X-ray of a broken arm** (cartoon activity from v15/v16). Learn why bones look white, take a sharp X-ray with the shield on, and spot the break.
  - Mechanics: see why bones look white -> take the picture (shield on, patient still; blurred if they move) -> pick the X-ray with the break.
  - Sources: kidshealth.org/en/parents/xrays.html, kidshealth.org/en/parents/get-xray.html (as cited in the game).
  - Needs medical review: yes (wording written for the cartoon demo from the game's sourced facts).
- **Lesson 2: Muscles and joints with Theo** — case `theo-muscles`.
  - Teaches: Learn how muscles pull on bones in pairs, what tendons, ligaments and cartilage do, and two kinds of joints.
  - Mechanics: Practice: examine the patient with a tool; Apply: make the call (explained, retry); Show: move a teaching model; Apply: sort into groups.
  - Sources (5, from the game): kidshealth.org/en/kids/muscles.html, kidshealth.org/en/teens/bones-muscles-joints.html, kidshealth.org/en/kids/ligament.html, kidshealth.org/en/kids/how-joints-work.html, kidshealth.org/en/kids/bones.html.
  - Needs medical review: the case content is the game's (checked as recorded in NOTES.md, not clinician-reviewed); the 3D hospital dialogue around it is new.
- **Lesson 3: Kai's twisted ankle** — case `kai-ankle` (v21, LD NESv31).
  - Teaches: Use an X-ray to check for a broken bone, learn what a sprain is, and plan recovery with a physiotherapist.
  - Mechanics: Practice: examine the patient with a tool; Apply: make the call (explained, retry); Apply: compare two pictures, tap the difference; Apply: make the call (explained, retry); Apply: sort into groups.
  - Sources (6, from the game): kidshealth.org/en/parents/strains-sprains.html, kidshealth.org/en/teens/ankle-sprains.html, medlineplus.gov/ency/patientinstructions/000574.htm, kidshealth.org/en/parents/strains-sprains-sheet.html, kidshealth.org/en/kids/physical-therapy.html, kidshealth.org/en/parents/phys-therapy.html.
  - Needs medical review: the case content is the game's, copied byte for byte (checked by `tests/cartoon-v21-lessons.js`; not clinician-reviewed); only the lesson title is new.
- **Lesson 4: Milo's broken arm** — case `milo-arm` (v25, 2026-12-05; built under Jason's Dec 4 "anything we had planned, I want it written"; curriculum OK from GPT still open).
  - Teaches: Recognise signs of a broken forearm, meet the radius and ulna, and see how an X-ray and a cast help a bone heal.
  - Mechanics: Practice: examine the patient with a tool; Apply: make the call (explained, retry); Apply: make the call (explained, retry); Practice: hand the right tool at each stage (supervised simulation); Apply: compare two pictures, tap the difference.
  - Sources (6, from the game): kidshealth.org/en/parents/xray-forearm.html, kidshealth.org/en/parents/xrays.html, kidshealth.org/en/parents/broken-arm.html, kidshealth.org/en/parents/fractures-heal.html, kidshealth.org/en/parents/casts.html, kidshealth.org/en/kids/bones.html.
  - Needs medical review: the case content is the game's, copied byte for byte (checked by `tests/cartoon-v25-node.js`; not clinician-reviewed); only the lesson title is new.
  - Team member by the bed: Radiographer Jun, for the X-ray step (the original game's MENTORS name; his look is new).

## Respiratory (Ground floor) — staff in the 3D hospital: Dr. Noor

Original cases: ruby-breath (Ruby), noah-asthma (Noah), grace-pneumonia (Grace).

- **Lesson 1: Breathing and peak flow** (cartoon activity from v15/v16). Move the lungs model, do three peak flow tries, pick the highest and read the zone.
  - Mechanics: move the lungs + diaphragm model -> what a peak flow meter measures -> 3 tries with the marker reset each time -> pick the highest -> put it in the action-plan zone.
  - Sources: kidshealth.org/en/kids/lungs.html, kidshealth.org/en/kids/word-peak-flow-meter.html, medlineplus.gov/ency/patientinstructions/000043.htm (as cited in the game).
  - Needs medical review: yes (wording written for the cartoon demo from the game's sourced facts).
- **Lesson 2: Asthma flare-up and the spacer** — case `noah-asthma` (steps 1, 2, 4, 5).
  - Teaches: Hear wheezing, see what happens inside an airway during a flare-up, read Noah's peak flow zone, and practise using a spacer.
  - Mechanics: Practice: examine the patient with a tool; Show: move a teaching model; Practice: hand the right tool at each stage (supervised simulation); Apply: make the call (explained, retry).
  - Sources (10, from the game): kidshealth.org/en/kids/asthma.html, kidshealth.org/en/parents/flare-up.html, kidshealth.org/en/parents/asthma-triggers.html, kidshealth.org/en/kids/word-peak-flow-meter.html, kidshealth.org/en/parents/rescue-controller.html, kidshealth.org/en/kids/spacer.html, denverhealth.org/blog/2020/01/how-to-use-an-inhaler-with-spacer-and-mouthpiece, nationwidechildrens.org/family-resources-education/health-wellness-and-safety-resources/resources-for-parents-and-kids/how-to-use-an-epipen/epinephrine-myths-and-facts/how-to-use-an-inhaler-with-a-spacer-and-mouthpiece, medlineplus.gov/ency/patientinstructions/000043.htm, kidshealth.org/en/kids/asthma-sports.html.
  - Needs medical review: the case content is the game's (checked as recorded in NOTES.md, not clinician-reviewed); the 3D hospital dialogue around it is new.
- **Lesson 3: Grace's cough and fever** — case `grace-pneumonia` (v21, LD NESv31).
  - Teaches: Listen for crackles, check oxygen, find pneumonia on a chest X-ray, and make a recovery plan.
  - Mechanics: Practice: examine the patient with a tool; Practice: run a test and read the result; Apply: compare two pictures, tap the difference; Apply: make the call (explained, retry); Apply: sort into groups.
  - Sources (2, from the game): kidshealth.org/en/parents/pneumonia.html, medlineplus.gov/ency/article/007690.htm.
  - Needs medical review: the case content is the game's, copied byte for byte (checked by `tests/cartoon-v21-lessons.js`; not clinician-reviewed); only the lesson title is new.
- **Lesson 4: How Ruby breathes** — case `ruby-breath` (v25, 2026-12-05; built under Jason's Dec 4 "anything we had planned, I want it written"; curriculum OK from GPT still open).
  - Teaches: Listen to healthy lungs, see how the diaphragm moves air in and out, and follow air all the way to the air sacs.
  - Mechanics: Practice: examine the patient with a tool; Show: move a teaching model; Show: follow a path through the body; Apply: make the call (explained, retry).
  - Sources (2, from the game): kidshealth.org/en/kids/lungs.html, kidshealth.org/en/kids/work-it-out.html.
  - Needs medical review: the case content is the game's, copied byte for byte (checked by `tests/cartoon-v25-node.js`; not clinician-reviewed); only the lesson title is new.

## Dentistry (Ground floor) — staff in the 3D hospital: Dr. Lena

Original cases: amara-brush (Amara), tomas-cavity (Tomás), maisie-teeth (Maisie).

- **Lesson 1: Inside a tooth and brushing** (cartoon activity from v15/v16). Find the layers of a tooth, see how cavities happen, brush every surface and sort healthy habits.
  - Mechanics: tap each layer of a tooth -> plaque + sugar -> acid -> cavity, step by step -> brush every part of a mouth -> sort habits (protects / feeds plaque germs).
  - Sources: kidshealth.org/en/kids/teeth.html, teeth-care.html, cavity.html; nidcr.nih.gov/health-info/fluoride (as cited in the game).
  - Needs medical review: yes (wording written for the cartoon demo from the game's sourced facts).
- **Lesson 2: Finding and filling a cavity** — case `tomas-cavity` (steps 1, 2, 3, 5).
  - Teaches: Spot a cavity, find it on an X-ray, help Dr. Lena with a filling, and learn which habits protect teeth.
  - Mechanics: Practice: examine the patient with a tool; Apply: compare two pictures, tap the difference; Practice: hand the right tool at each stage (supervised simulation); Apply: make the call (explained, retry).
  - Sources (5, from the game): kidshealth.org/en/kids/cavity.html, kidshealth.org/en/kids/go-dentist.html, nidcr.nih.gov/health-info/dental-sealants, nidcr.nih.gov/health-info/tooth-decay/more-info/tooth-decay-process, nidcr.nih.gov/health-info/fluoride.
  - Needs medical review: the case content is the game's (checked as recorded in NOTES.md, not clinician-reviewed); the 3D hospital dialogue around it is new.
- **Lesson 3: Maisie's wobbly tooth** — case `maisie-teeth` (v21, LD NESv31).
  - Teaches: Look at Maisie's gap, explore the baby-teeth to adult-teeth timeline, and learn what to do if an adult tooth is knocked out.
  - Mechanics: Practice: examine the patient with a tool; Show: move a teaching model; Practice: sort into groups; Apply: make the call (explained, retry).
  - Sources (3, from the game): kidshealth.org/en/kids/teeth.html, kidshealth.org/en/parents/tooth-sheet.html, kidshealth.org/en/teens/sport-safety.html.
  - Needs medical review: the case content is the game's, copied byte for byte (checked by `tests/cartoon-v21-lessons.js`; not clinician-reviewed); only the lesson title is new.
- **Lesson 4: Amara brushes every spot** — case `amara-brush` (v25, 2026-12-05; built under Jason's Dec 4 "anything we had planned, I want it written"; curriculum OK from GPT still open).
  - Teaches: Practise brushing every surface, learn the layers of a tooth, and make a daily tooth-care plan.
  - Mechanics: Practice: cover every spot; Practice: sort into groups; Apply: make the call (explained, retry); Apply: make the call (explained, retry).
  - Sources (3, from the game): kidshealth.org/en/kids/teeth.html, kidshealth.org/en/kids/teeth-care.html, nidcr.nih.gov/health-info/fluoride.
  - Needs medical review: the case content is the game's, copied byte for byte (checked by `tests/cartoon-v25-node.js`; not clinician-reviewed); only the lesson title is new.

## Ear, Nose & Throat (Floor 2) — staff in the 3D hospital: Dr. Iqbal

Original cases: sam-ear (Sam), nia-hearing (Nia), ben-strep (Ben).

- **Lesson 1: Sam's sore ear** — case `sam-ear`.
  - Teaches: Use an otoscope finding to recognise a middle ear infection, and follow how sound travels through the ear.
  - Mechanics: Practice: examine the patient with a tool; Apply: make the call (explained, retry); Apply: make the call (explained, retry); Apply: compare two pictures, tap the difference; Show: follow a path through the body.
  - Sources (6, from the game): kidshealth.org/en/kids/ear-infection.html, kidshealth.org/en/parents/otitis-media.html, nidcd.nih.gov/health/ear-infections-children, kidshealth.org/en/kids/ears.html, kidshealth.org/en/kids/word-stapes.html, nidcd.nih.gov/health/how-do-we-hear.
  - Needs medical review: the case content is the game's (checked as recorded in NOTES.md, not clinician-reviewed); the 3D hospital dialogue around it is new.
- **Lesson 2: Nia's hearing test** — case `nia-hearing`.
  - Teaches: See how an audiologist tests hearing by pitch, read an audiogram, and learn how to protect hearing from loud noise.
  - Mechanics: Apply: make the call (explained, retry); Practice: test the patient and read the chart; Apply: make the call (explained, retry); Apply: sort into groups.
  - Sources (4, from the game): kidshealth.org/en/kids/hearing-test.html, medlineplus.gov/lab-tests/hearing-tests-for-children/, medlineplus.gov/ency/article/003341.htm, noisyplanet.nidcd.nih.gov/parents/what-is-noise-induced-hearing-loss.
  - Needs medical review: the case content is the game's (checked as recorded in NOTES.md, not clinician-reviewed); the 3D hospital dialogue around it is new.
- **Lesson 3: Ben's sore throat** — case `ben-strep` (v21, LD NESv31).
  - Teaches: Learn why a sore throat needs a test before anyone can say it's strep, read a rapid antigen test for strep, and learn why following the whole prescription matters.
  - Mechanics: Practice: examine the patient with a tool; Apply: make the call (explained, retry); Practice: run a test and read the result; Apply: make the call (explained, retry).
  - Sources (8, from the game): kidshealth.org/en/kids/strep.html, kidshealth.org/en/parents/strep-throat.html, cdc.gov/group-a-strep/testing/index.html, cdc.gov/group-a-strep/hcp/clinical-guidance/strep-throat.html, cdc.gov/antibiotic-use/about/index.html, medlineplus.gov/lab-tests/strep-a-test/, kidshealth.org/en/parents/test-rapid-strep.html, kidshealth.org/en/kids/tonsillitis.html.
  - Needs medical review: the case content is the game's, copied byte for byte (checked by `tests/cartoon-v21-lessons.js`; not clinician-reviewed); only the lesson title is new.

## Optometry (Floor 2) — staff in the 3D hospital: Optometrist Ines

Original cases: mia-eyes (Mia), sofia-pupils (Sofia), jada-pinkeye (Jada).

- **Lesson 1: How eyes see (Mia)** — case `mia-eyes`.
  - Teaches: Learn how the cornea, lens and retina focus light, what nearsightedness is, and how glasses help.
  - Mechanics: Practice: examine the patient with a tool; Apply: make the call (explained, retry); Apply: make the call (explained, retry); Show: follow a path through the body.
  - Sources (5, from the game): kidshealth.org/en/parents/nearsightedness.html, nei.nih.gov/eye-health-information/eye-conditions-and-diseases/nearsightedness-myopia, kidshealth.org/en/kids/eyes.html, kidshealth.org/en/parents/vision.html, kidshealth.org/en/parents/hcp-optometry.html.
  - Needs medical review: the case content is the game's (checked as recorded in NOTES.md, not clinician-reviewed); the 3D hospital dialogue around it is new.
- **Lesson 2: Pupils and light (Sofia)** — case `sofia-pupils`.
  - Teaches: See how the pupil changes size with light, learn how eyes protect themselves, and choose sunglasses that block UV.
  - Mechanics: Practice: examine the patient with a tool; Show: move a teaching model; Practice: sort into groups; Apply: make the call (explained, retry).
  - Sources (4, from the game): kidshealth.org/en/kids/eyes.html, medlineplus.gov/ency/article/003434.htm, nei.nih.gov/eye-health-information/healthy-vision/nei-for-kids/your-eyes-natural-defenses, aao.org/eye-health/glasses-contacts/sunglasses-3.
  - Needs medical review: the case content is the game's (checked as recorded in NOTES.md, not clinician-reviewed); the 3D hospital dialogue around it is new.
- **Lesson 3: Jada's pinkeye** — case `jada-pinkeye` (v21, LD NESv31).
  - Teaches: Recognise pinkeye, learn the difference between germ and allergy pinkeye, and practise ways to stop germs spreading.
  - Mechanics: Practice: examine the patient with a tool; Apply: make the call (explained, retry); Apply: compare two pictures, tap the difference; Apply: make the call (explained, retry); Apply: sort into groups.
  - Sources (5, from the game): kidshealth.org/en/parents/conjunctivitis.html, medlineplus.gov/ency/article/002326.htm, cdc.gov/conjunctivitis/prevention/index.html, cdc.gov/conjunctivitis/treatment/index.html, kidshealth.org/en/parents/pinkeye-sheet.html.
  - Needs medical review: the case content is the game's, copied byte for byte (checked by `tests/cartoon-v21-lessons.js`; not clinician-reviewed); only the lesson title is new.

## Dermatology (Floor 2) — staff in the 3D hospital: Dr. Femi

Original cases: priya-knee (Priya), omar-stitches (Omar), lucy-sun (Lucy).

- **Lesson 1: Stitches for Omar's cut** — case `omar-stitches`.
  - Teaches: Practise clean hands and gloves, learn when cuts need stitches, and follow a supervised stitching visit.
  - Mechanics: Practice: examine the patient with a tool; Apply: make the call (explained, retry); Apply: make the call (explained, retry); Practice: hand the right tool at each stage (supervised simulation).
  - Sources (4, from the game): kidshealth.org/en/kids/stitches.html, kidshealth.org/en/parents/stitches.html, medlineplus.gov/ency/imagepages/19630.htm, cdc.gov/clean-hands/hcp/clinical-safety/index.html.
  - Needs medical review: the case content is the game's (checked as recorded in NOTES.md, not clinician-reviewed); the 3D hospital dialogue around it is new.
- **Lesson 2: Sun safety with Lucy** — case `lucy-sun`.
  - Teaches: Learn what causes sunburn, how melanin helps, how to soothe a mild burn, and how to cover every spot with sunscreen.
  - Mechanics: Practice: examine the patient with a tool; Apply: make the call (explained, retry); Apply: make the call (explained, retry); Practice: cover every spot.
  - Sources (4, from the game): kidshealth.org/en/parents/sun-safety.html, kidshealth.org/en/parents/sunburn-sheet.html, kidshealth.org/en/parents/sunscreen.html, cdc.gov/skin-cancer/sun-safety/index.html.
  - Needs medical review: the case content is the game's (checked as recorded in NOTES.md, not clinician-reviewed); the 3D hospital dialogue around it is new.
- **Lesson 3: Priya's scraped knee** — case `priya-knee` (v21, LD NESv31).
  - Teaches: Explore the three layers of skin, and learn simple care for a scrape.
  - Mechanics: Practice: examine the patient with a tool; Apply: make the call (explained, retry); Apply: make the call (explained, retry); Show: follow a path through the body.
  - Sources (3, from the game): kidshealth.org/en/kids/skin.html, kidshealth.org/en/parents/cuts-sheet.html, healthychildren.org/English/tips-tools/symptom-checker/Pages/symptomviewer.aspx?symptom=Scrape.
  - Needs medical review: the case content is the game's, copied byte for byte (checked by `tests/cartoon-v21-lessons.js`; not clinician-reviewed); only the lesson title is new.

## Neurology (Floor 2) — staff in the 3D hospital: Dr. Haruto

Original cases: finn-reflex (Finn), rosa-concussion (Rosa), kenji-eeg (Kenji).

- **Lesson 1: Reflexes with Finn** — case `finn-reflex`.
  - Teaches: Test reflexes, follow the message from the tap to the spinal cord and back, and tell reflexes apart from choices.
  - Mechanics: Practice: examine the patient with a tool; Show: follow a path through the body; Practice: test the patient and read the chart; Apply: sort into groups.
  - Sources (2, from the game): kidshealth.org/en/kids/reflexes.html, kidshealth.org/en/kids/brain.html.
  - Needs medical review: the case content is the game's (checked as recorded in NOTES.md, not clinician-reviewed); the 3D hospital dialogue around it is new.
- **Lesson 2: Kenji's EEG** — case `kenji-eeg`.
  - Teaches: Help with an EEG, learn what a seizure is, and teach seizure first aid to Kenji's friends.
  - Mechanics: Apply: make the call (explained, retry); Practice: cover every spot; Practice: run a test and read the result; Apply: make the call (explained, retry); Apply: sort into groups.
  - Sources (5, from the game): kidshealth.org/en/parents/eeg.html, medlineplus.gov/ency/article/003931.htm, kidshealth.org/en/kids/epilepsy.html, cdc.gov/epilepsy/first-aid-for-seizures/index.html, kidshealth.org/en/parents/seizures-sheet.html.
  - Needs medical review: the case content is the game's (checked as recorded in NOTES.md, not clinician-reviewed); the 3D hospital dialogue around it is new.
- **Lesson 3: Rosa's bumped head** — case `rosa-concussion` (v21, LD NESv31).
  - Teaches: Check a head bump, learn what different parts of the brain do, and make a safe rest-and-return plan for a concussion.
  - Mechanics: Practice: examine the patient with a tool; Apply: make the call (explained, retry); Practice: sort into groups; Practice: sort into groups; Apply: make the call (explained, retry).
  - Sources (7, from the game): kidshealth.org/en/kids/brain.html, kidshealth.org/en/teens/brain-nervous-system.html, cdc.gov/heads-up/about/index.html, kidshealth.org/en/parents/concussions.html, kidshealth.org/en/teens/concussions.html, cdc.gov/heads-up/response/index.html, kidshealth.org/en/teens/helmets-concussion.html.
  - Needs medical review: the case content is the game's, copied byte for byte (checked by `tests/cartoon-v21-lessons.js`; not clinician-reviewed); only the lesson title is new.

## Gastroenterology (Floor 3) — staff in the 3D hospital: Dr. Clara

Original cases: leo-tummy (Leo), hana-plate (Hana), raj-appendix (Raj).

- **Lesson 1: Leo's tummy ache** — case `leo-tummy`.
  - Teaches: Follow food through the digestive system, and learn when a tummy ache is mild and when to get help.
  - Mechanics: Practice: examine the patient with a tool; Apply: make the call (explained, retry); Apply: make the call (explained, retry); Show: follow a path through the body.
  - Sources (6, from the game): kidshealth.org/en/kids/digestive-system.html, kidshealth.org/en/parents/digestive-system.html, medlineplus.gov/ency/article/003887.htm, niddk.nih.gov/health-information/digestive-diseases/gas-digestive-tract/symptoms-causes, kidshealth.org/en/parents/appendicitis.html, niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works.
  - Needs medical review: the case content is the game's (checked as recorded in NOTES.md, not clinician-reviewed); the 3D hospital dialogue around it is new.
- **Lesson 2: A healthy plate with Hana** — case `hana-plate`.
  - Teaches: Sort foods into the MyPlate groups, learn what nutrients do, and meet the liver, gallbladder and pancreas.
  - Mechanics: Apply: make the call (explained, retry); Practice: sort into groups; Practice: sort into groups; Apply: make the call (explained, retry).
  - Sources (7, from the game): myplate.gov/eat-healthy/what-is-myplate, kidshealth.org/en/parents/sugar.html, kidshealth.org/en/parents/feed-child-athlete.html, kidshealth.org/en/kids/minerals.html, kidshealth.org/en/parents/fiber.html, niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works, kidshealth.org/en/parents/digestive-system.html.
  - Needs medical review: the case content is the game's (checked as recorded in NOTES.md, not clinician-reviewed); the 3D hospital dialogue around it is new.
- **Lesson 3: Raj's tummy pain** — case `raj-appendix` (v21, LD NESv31).
  - Teaches: Recognise warning signs of appendicitis, see how an ultrasound helps, and follow a supervised operation and recovery.
  - Mechanics: Practice: examine the patient with a tool; Apply: make the call (explained, retry); Apply: compare two pictures, tap the difference; Practice: hand the right tool at each stage (supervised simulation); Apply: make the call (explained, retry).
  - Sources (10, from the game): kidshealth.org/en/kids/word-appendix.html, kidshealth.org/en/parents/appendicitis.html, niddk.nih.gov/health-information/digestive-diseases/appendicitis/diagnosis, kidshealth.org/en/parents/ultrasounds.html, niddk.nih.gov/health-information/digestive-diseases/appendicitis/treatment, kidshealth.org/en/parents/emmi-appendectomy.html, kidshealth.org/en/parents/anesthesia-basics.html, kidshealth.org/en/parents/post-appendectomy.html, medlineplus.gov/ency/presentations/100001_5.htm, kidshealth.org/en/teens/having-sugery.html.
  - Needs medical review: the case content is the game's, copied byte for byte (checked by `tests/cartoon-v21-lessons.js`; not clinician-reviewed); only the lesson title is new.

## Nephrology & Urology (Floor 3) — staff in the 3D hospital: Dr. Malik

Original cases: ivy-kidneys (Ivy), mateo-dehydration (Mateo), aisha-uti (Aisha).

- **Lesson 1: How kidneys work (Ivy)** — case `ivy-kidneys`.
  - Teaches: Find the kidneys, follow how they clean the blood and make urine, and see how water changes pee colour.
  - Mechanics: Practice: examine the patient with a tool; Show: follow a path through the body; Show: move a teaching model; Apply: sort into groups.
  - Sources (3, from the game): niddk.nih.gov/health-information/kidney-disease/kidneys-how-they-work, kidshealth.org/en/kids/pee.html, kidshealth.org/en/kids/dehydration.html.
  - Needs medical review: the case content is the game's (checked as recorded in NOTES.md, not clinician-reviewed); the 3D hospital dialogue around it is new.
- **Lesson 2: Aisha's urine test** — case `aisha-uti`.
  - Teaches: Check Aisha's sore tummy, run a urine dipstick test, explain a urinary tract infection, and learn habits that help prevent one.
  - Mechanics: Practice: examine the patient with a tool; Practice: run a test and read the result; Apply: make the call (explained, retry); Apply: sort into groups.
  - Sources (3, from the game): kidshealth.org/en/parents/urinary.html, medlineplus.gov/ency/article/003584.htm, medlineplus.gov/ency/article/000505.htm.
  - Needs medical review: the case content is the game's (checked as recorded in NOTES.md, not clinician-reviewed); the 3D hospital dialogue around it is new.
- **Lesson 3: Mateo's thirsty day** — case `mateo-dehydration` (v21, LD NESv31).
  - Teaches: Spot the signs of dehydration, read a pee colour clue, and help Mateo top up his water safely.
  - Mechanics: Apply: make the call (explained, retry); Practice: examine the patient with a tool; Practice: run a test and read the result; Apply: make the call (explained, retry); Apply: sort into groups.
  - Sources (3, from the game): kidshealth.org/en/kids/dehydration.html, kidshealth.org/en/parents/dehydration.html, kidshealth.org/en/kids/pee.html.
  - Needs medical review: the case content is the game's, copied byte for byte (checked by `tests/cartoon-v21-lessons.js`; not clinician-reviewed); only the lesson title is new.

## Immunology (Floor 3) — staff in the 3D hospital: Dr. Wren

Original cases: jonah-germs (Jonah), isla-vaccine (Isla), olu-allergy (Olu).

- **Lesson 1: Germ defenders (Jonah)** — case `jonah-germs`.
  - Teaches: Find Jonah's lymph nodes, meet the body's germ defenders, and follow how the immune system fights germs and remembers them.
  - Mechanics: Practice: examine the patient with a tool; Practice: sort into groups; Show: follow a path through the body; Apply: make the call (explained, retry).
  - Sources (5, from the game): kidshealth.org/en/kids/nose.html, medlineplus.gov/ency/article/000821.htm, kidshealth.org/en/kids/immune.html, kidshealth.org/en/parents/spleen-lymphatic.html, kidshealth.org/en/parents/fever.html.
  - Needs medical review: the case content is the game's (checked as recorded in NOTES.md, not clinician-reviewed); the 3D hospital dialogue around it is new.
- **Lesson 2: Isla's vaccine** — case `isla-vaccine`.
  - Teaches: Make a comfort plan, learn how a vaccine teaches the immune system, and help Nurse Kofi with a safe vaccine visit.
  - Mechanics: Apply: make the call (explained, retry); Show: follow a path through the body; Practice: hand the right tool at each stage (supervised simulation); Apply: make the call (explained, retry).
  - Sources (5, from the game): kidshealth.org/en/parents/fact-myth-immunizations.html, kidshealth.org/en/kids/immune.html, cdc.gov/vaccines/basics/possible-side-effects.html, kidshealth.org/en/parents/scared-shots.html, kidshealth.org/en/teens/tips-shots.html.
  - Needs medical review: the case content is the game's (checked as recorded in NOTES.md, not clinician-reviewed); the 3D hospital dialogue around it is new.
- **Lesson 3: Olu's hay fever** — case `olu-allergy` (v21, LD NESv31).
  - Teaches: Recognise hay fever, run a skin prick test, and make a plan for pollen season.
  - Mechanics: Practice: examine the patient with a tool; Apply: make the call (explained, retry); Practice: run a test and read the result; Apply: sort into groups.
  - Sources (4, from the game): kidshealth.org/en/parents/seasonal-allergies.html, kidshealth.org/en/parents/skin-test.html, medlineplus.gov/lab-tests/allergy-skin-test/, kidshealth.org/en/parents/triggers-pollen.html.
  - Needs medical review: the case content is the game's, copied byte for byte (checked by `tests/cartoon-v21-lessons.js`; not clinician-reviewed); only the lesson title is new.

## Endocrinology (Floor 3) — staff in the 3D hospital: Dr. Beatriz

Original cases: eli-growth (Eli), zara-diabetes (Zara), tess-growing (Tess).

- **Lesson 1: Growth charts (Eli)** — case `eli-growth`.
  - Teaches: Measure Eli's height, read his growth chart, and learn how growth hormone and sleep help kids grow.
  - Mechanics: Practice: examine the patient with a tool; Practice: run a test and read the result; Show: follow a path through the body; Practice: sort into groups; Apply: make the call (explained, retry).
  - Sources (3, from the game): kidshealth.org/en/kids/endocrine.html, kidshealth.org/en/parents/growth-charts.html, kidshealth.org/en/teens/sleep-growth.html.
  - Needs medical review: the case content is the game's (checked as recorded in NOTES.md, not clinician-reviewed); the 3D hospital dialogue around it is new.
- **Lesson 2: Blood sugar with Zara** — case `zara-diabetes`.
  - Teaches: Learn how insulin works like a key, help check Zara's blood sugar, and know what to do if her sugar gets low.
  - Mechanics: Show: follow a path through the body; Practice: run a test and read the result; Apply: make the call (explained, retry); Apply: make the call (explained, retry).
  - Sources (6, from the game): kidshealth.org/en/kids/type1.html, kidshealth.org/en/parents/type1.html, kidshealth.org/en/kids/treating-type1.html, kidshealth.org/en/kids/low-blood-sugar.html, medlineplus.gov/ency/patientinstructions/000964.htm, cdc.gov/diabetes/about/about-type-1-diabetes.html.
  - Needs medical review: the case content is the game's (checked as recorded in NOTES.md, not clinician-reviewed); the 3D hospital dialogue around it is new.
- **Lesson 3: Washing and growing with Tess** — case `tess-growing` (v21, LD NESv31).
  - Teaches: Learn what puberty is, why it happens, and how to build a fresh, everyday washing routine.
  - Mechanics: Apply: make the call (explained, retry); Practice: sort into groups; Practice: cover every spot; Apply: make the call (explained, retry).
  - Sources (3, from the game): kidshealth.org/en/kids/puberty.html, kidshealth.org/en/parents/deodorant.html, kidshealth.org/en/kids/endocrine.html.
  - Needs medical review: the case content is the game's, copied byte for byte (checked by `tests/cartoon-v21-lessons.js`; not clinician-reviewed); only the lesson title is new.

## Not reviewed by a clinician

Neither the original game nor the 3D hospital has been reviewed by a clinician. The new text in the 3D hospital (dialogue, the four v15/v16 activities, department 
introductions, patient questions) was written from the game's sourced facts and should be read by a medical reviewer before release.
