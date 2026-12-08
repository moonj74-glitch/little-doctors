# Little Doctors: independent medical-content check (Claude, 2026-12-08)

An AI accuracy check against public child-health sources (MedlinePlus, NIH, CDC, AAP/HealthyChildren, NHS, KidsHealth, AAPM/NCRP and others), done by four Claude reviewers working in parallel, one per group of departments. **This is not a clinical review.** No clinician has reviewed Little Doctors yet. Nothing in the game was changed because of it: every suggested wording waits for a clinician and Jason. Link checks were made by reading each page through a web-fetch tool, so redirects were not seen directly.

The text reviewed is in `review/LESSON-TEXT.md` (the 36 cases) and `review/ACTIVITY-TEXT.md` (the four cartoon activities and the hospital conversations). The short checklist for the clinician is `review/CLINICIAN-CHECKLIST.md`.

Verdict counts (40 lessons): OK 22 · CHECK 13 · FIX 5 (cardio-1 ECG activity, ortho-1 X-ray activity, ortho-4 Milo, resp-1 peak flow activity, endo-3 Tess).


---

## Little Doctors medical content review: Cardiology and Orthopedics (reviewer A)

Scope: `/home/claude/work/A.md` (cardio-2 to cardio-4, ortho-2 to ortho-4) and the two cartoon activities in
`/home/claude/little-doctors/review/ACTIVITY-TEXT.md` ("Cardiology Lesson 1: ECG activity", "Orthopedics Lesson 1: X-ray activity"),
checked against the activity code in `cartoon-demo.html` (lines 2159-2338).
This is an independent accuracy check by an AI reviewer. It is not clinical authority, and every suggested wording is only a suggestion for the clinician and Jason to approve.
Note on link checks: direct HTTP checks (curl) were refused by this environment's proxy, so links were checked by fetching the pages. "ok" means the page loaded and was read. Redirect status codes could not be seen directly.

Summary: 8 lessons. **OK 3, CHECK 2, FIX 3.**

| Lesson | Case | Verdict |
|---|---|---|
| cardio-1 | ECG cartoon activity | **FIX** |
| cardio-2 | `zoe-heart` | CHECK |
| cardio-3 | `ella-blood` | OK |
| cardio-4 | `dev-exercise` | CHECK |
| ortho-1 | X-ray cartoon activity | **FIX** |
| ortho-2 | `theo-muscles` | OK (citations need replacing) |
| ortho-3 | `kai-ankle` | OK |
| ortho-4 | `milo-arm` | **FIX** |

---

## cardio-1: ECG activity (cartoon, no case). Verdict: FIX

**FIX 1: the game says the chest is not used for an ECG.**
- Path: `cartoon-demo.html` L2169 (chest spot `data-ok="0"`, aria-label "Chest spot (not a sensor spot)") and L2188: "That spot isn't used for ECG — try the arms or the leg." Also L2177: "Tap the 3 real sensor spots (right arm, left arm, left leg)".
- Problem: this is wrong for a standard ECG. A routine (12-lead) ECG puts several stickers across the chest as well as on the limbs. Only a simple 3-lead monitor uses just the right arm, left arm and left leg, and even monitors usually put those stickers on the chest wall. A child who later has a real ECG will see chest stickers, which the game told them are "not used".
- Sources: MedlinePlus: electrodes are put on "several areas on your arms, legs, and chest" (https://medlineplus.gov/ency/article/003868.htm). KidsHealth (parents, ECG): electrodes "are placed in a standard pattern on the shoulders, the chest, the wrists, and the ankles" (https://kidshealth.org/en/parents/ekg.html, reviewed Jan 2023).
- Suggested wording: keep the 3-tap game but reframe it. L2177: "Step 1 — stick on the sensors. For this simple heart check, tap the 3 sensor spots on the arms and leg:". L2188 (chest tap): "Good thinking — a full ECG puts more stickers across the chest too! For this quick 3-sticker check, try the arms or the leg." Or make the chest spot a correct fourth tap.

**CHECK 2 (minor): electrical signal and squeeze are mixed up in the wrong-answer feedback.**
- Path: `cartoon-demo.html` L2248 (the wrong-answer branch, not in ACTIVITY-TEXT.md): "Not quite — the spike is the ventricles squeezing; a rest is the flat bit between beats."
- Problem: the correct-answer text (L2237, L2248) rightly says QRS is the *signal* that makes the ventricles squeeze. The wrong-answer text says the spike *is* the squeeze, which contradicts it. QRS is the ventricles' electrical activation, and the squeeze follows it (MSD Manuals: QRS = "depolarization of ventricles", https://www.msdmanuals.com/professional/multimedia/image/electrocardiography-ecg-waves).
- Suggested wording: "Not quite — the spike is the signal that makes the ventricles squeeze. The flat bit between beats is when the heart rests and refills."

**Source note:** the activity footer cites kidshealth.org/en/kids/heart.html, which does not mention ECGs (read Dec 2026). Suggest citing https://kidshealth.org/en/parents/ekg.html and https://medlineplus.gov/ency/article/003868.htm instead. "No shocks!" (L2179) is supported: MedlinePlus says "No electricity is sent through the body." P/QRS/T labels and the 75 bpm display are fine.

Source-link status: kids/heart.html ok (but does not cover ECG).

---

## cardio-2: Listening to Zoe's heart (`zoe-heart`). Verdict: CHECK

**CHECK 1: the resting heart-rate range, and its source.**
- Paths: `fact.text`: "A kid's resting heart beats about 70–100 times a minute". The same figure appears in `flow[1].options[0].say`, `flow[2].stops[0].text` and `sources[1]` of `dev-exercise`.
- Problem: this is close but not quite right across the game's age range (6-11). MedlinePlus gives 75-115 for ages 5-6, 70-110 for ages 7-9, and 60-100 for age 10 and older. A healthy 10-11-year-old at 60-69, or a 6-year-old at 105, would fall "outside" the game's range. The cited KidsHealth kids page no longer gives a kids' range: it now says "about 60 to 100 times per minute" (page reviewed Nov 2025).
- Source: https://medlineplus.gov/ency/article/003399.htm
- Suggested wording: "A kid's resting heart usually beats about 60 to 110 times a minute — younger kids' a bit faster." Or keep "about 70–100" but cite MedlinePlus and add "for many kids". Dev's reading of 84 is fine either way.

**CHECK 2: "blood to every cell in less than a minute" is no longer supported by the cited source.**
- Path: `flow[4].loopMessage`: "Your heart pumps blood to every cell in your body in less than a minute!"; `sources[2].supports`.
- Problem: this is broadly reasonable physiology (a full trip round the body takes about a minute at rest). But the cited page (kids/heart.html, read Dec 2026) no longer says it, and "less than a minute" is a little more exact than the evidence supports.
- Suggested wording: "Blood can travel all the way round your body in about a minute!" Ask the clinician to confirm, and find a current citation.

Everything else checks out. Wrist pulse, two fingers and no thumb match KidsHealth: "The best spot to feel the pulse in a child is the wrist… (don't use your thumb)" (https://kidshealth.org/en/parents/take-pulse.html). The blood path matches NHLBI. The lub-dub valve explanation matches KidsHealth (AV valves = lub; aortic and pulmonary = dub). "Shown in blue" avoids the blue-blood myth. The comfort-choice options are well judged.

Source-link status: nhlbi anatomy not checked; nhlbi blood-flow ok; kids/heart.html ok but content changed (no 70-100 kids' range, no "less than a minute"); parents/take-pulse ok (reviewed Jun 2023); kids/word-stethoscope not checked.

---

## cardio-3: Ella's blood test (`ella-blood`). Verdict: OK

All checked claims match the sources: the four blood parts; marrow; a vein or finger-prick draw that feels like "a quick pinprick"; iron-deficiency anemia (pale, tired) treated with iron "for at least 3 months"; vitamin C helping iron absorption; and iron overdose "a leading cause of fatal poisoning in children under the age of 6", so it is kept out of reach. The medicine-safety framing (doctor chooses the dose, a grown-up gives it, never take extra) is good.
Source-link status: kids/blood ok; parents/blood not checked; kids/word-cbc not checked; parents/blood-tests ok (reviewed Mar 2026); parents/ida ok (reviewed May 2024); parents/iron not checked; MedlinePlus a682778 ok.

---

## cardio-4: Dev's racing heart (`dev-exercise`). Verdict: CHECK

- CHECK: the same "70–100" resting-rate item as cardio-2 CHECK 1 (`flow[1].options[0].say`, `flow[2].stops[0].text`). The cited MedlinePlus 003399 page gives 70-110 (ages 7-9) and 60-100 (10+), not 70-100.
- Everything else is OK. The fingertip clip is painless, and 95-100% is normal (https://medlineplus.gov/lab-tests/pulse-oximetry/). Heart rate rises in exercise to bring oxygen to muscles (NHLBI). CDC recommends 60+ minutes of moderate-to-vigorous activity a day for ages 6-17, with vigorous activity at least 3 days a week (https://www.cdc.gov/physical-activity-basics/guidelines/children.html). "Huff and puff" is a fair simplification.
- Optional, not required: MedlinePlus notes that readings can be off by 2-4% and can be affected by cold fingers, dark nail polish and darker skin. This could go in `more` if the clinician wants it.

Source-link status: medlineplus pulse-oximetry ok; kids/heart ok but no longer supports 70-100; medlineplus 003399 ok (ranges differ, see above); nhlbi heart-beats ok; CDC ok.

---

## ortho-1: X-ray activity (cartoon, no case). Verdict: FIX

**FIX 1: a lead shield on the patient is required, which no longer matches professional guidance.**
- Paths in `cartoon-demo.html`:
  - L2291/2295: the "Lead shield: off/on" toggle.
  - L2300: "Remember the lead shield: it protects the parts of the body that aren't being X-rayed."
  - L2302: the code only enables "Next" when `still && shield`, so a child *cannot finish* without putting the shield on.
  - L2331: "You explained how X-rays work, took a sharp picture with the shield on, and spotted the break."
  - L8385 lesson goal: "take a sharp X-ray with the shield on".
  - Also `nes-demo.html` L663: "lead shield on first".
- Problem: the main U.S. imaging-physics and radiation-protection bodies now recommend *against* routine patient shielding in X-ray imaging, for children too:
  - AAPM Position Statement PS 8-A (April 2019, active until 2030): "Patient gonadal and fetal shielding during X-ray based diagnostic imaging should be discontinued as routine practice." The reasons: the doses involved are "not associated with measurable harm", shields "can obscure anatomy, resulting in a repeated exam", and a shield in the field of view "can drastically increase X-ray output, increasing patient radiation dose" (https://www.aapm.org/org/policies/details.asp?id=2552).
  - NCRP Statement No. 13 (Jan 2021) recommends ending routine gonadal shielding "at any age", and the ACR endorsed it (https://acr.org/Media-Center/ACR-News-Releases/2021/NCRP-Recommends-Against-Routine-Gonadal-Shielding).
  - The AAPM-led CARES committee adds that "if a patient wants to be shielded, it's okay" (https://acr.org/Practice-Management-Quality-Informatics/Quality-Care-News/Newsletter/Quality-and-Safety-eNews-September-2021/Spotlight-on-Patient-Gonadal-and-Fetal-Shielding).
  - For a forearm X-ray, the modern protection is aiming and narrowing the beam (collimation) to just the arm.

  Teaching that a shield *must* be on, and that the picture is "wrong" without it, is outdated. It may also lead a child or parent to worry, or to insist on a shield, when a radiographer correctly does not use one.
- Uncertainty for the clinician: local practice and some state regulations lag behind this guidance (NCRP urged regulatory change), so some children will still see shields. Lead aprons for *staff or parents who stay in the room* are still standard (KidsHealth get-xray page). That part is fine to keep.
- Suggested change (a suggestion only): replace the shield toggle with "X-ray beam: whole body / just the arm".
  - Feedback: "Aim the X-ray at just the part we need — that keeps the rest of the body out of the beam."
  - Remove the shield requirement from the L2302 gate.
  - L2331: "…took a sharp picture aimed at just the arm…".
  - Optional extra line: "Some hospitals still use a shield, and that's okay too — the important thing is a well-aimed beam."
- Source note: the activity cites kidshealth.org/en/parents/get-xray.html, which still says a child's "reproductive organs" are protected with "a lead shield" (reviewed March 2022). That source is itself behind AAPM/NCRP/ACR on this point. kidshealth.org/en/parents/xrays.html does not mention shields at all.

The rest of the activity is OK. "Bones block more X-rays so they look white, soft parts darker" matches KidsHealth get-xray. Holding still to avoid blur is fine (KidsHealth: kids "stay still for 2–3 seconds").

Source-link status: parents/xrays ok (reviewed Mar 2022, no shield content); parents/get-xray ok (reviewed Mar 2022, shield content outdated).

---

## ortho-2: Muscles and joints with Theo (`theo-muscles`). Verdict: OK (citations need replacing)

The content is standard and accurate for this age: muscles pull and don't push; biceps and triceps; tendons, ligaments and cartilage; elbow and knee as hinge joints, shoulder as ball-and-socket (KidsHealth "Bones, Muscles & Joints"); 600+ muscles; 206 adult bones and about 300 at birth. Calling the elbow a pure hinge leaves out forearm twisting. That is a harmless standard simplification.
Source issue (not a content error): `sources[0]` kids/muscles.html, `sources[3]` kids/how-joints-work.html and `sources[4]` kids/bones.html now appear to serve the parents' "Bones, Muscles & Joints" page (reviewed Sept 2023). That page supports the pairs, hinge and ball-and-socket claims, but no longer states "more than 600 muscles" or "about 300 at birth / 206 in adults". Suggest finding current citations for those two numbers.
Source-link status: kids/muscles redirected (to parents page; 600 not stated); teens/bones-muscles-joints not checked; kids/ligament not checked; kids/how-joints-work redirected (supports joints); kids/bones redirected (bone counts not stated).

---

## ortho-3: Kai's twisted ankle (`kai-ankle`). Verdict: OK

All claims match the sources:
- Rest, ice wrapped in a towel for 15-20 minutes, compression and elevation (KidsHealth sprains sheet: "15–20 minutes at a time… Do not put ice directly on the skin", https://kidshealth.org/en/parents/strains-sprains-sheet.html; NHS "up to 20 minutes every 2 to 3 hours", https://www.nhs.uk/conditions/sprains-and-strains/).
- A sprain is a ligament injury and a strain is a muscle or tendon injury.
- An X-ray checks for a fracture, and ligaments need MRI or ultrasound.
- A brace, and returning to sport with the doctor's OK.

The "wrong" answer "walk it off" is correctly marked wrong: NHS says early on "try not to put any weight on the injury". The staged plan sensibly defers gentle movement until "as it heals", which matches NHS "keep moving it" once pain allows.
Source-link status: parents/strains-sprains not checked; teens/ankle-sprains ok (reviewed Nov 2019, old but consistent); medlineplus 000574 not checked; parents/strains-sprains-sheet ok (reviewed Nov 2024); kids/physical-therapy and parents/phys-therapy not checked.

---

## ortho-4: Milo's broken arm (`milo-arm`). Verdict: FIX

**FIX 1: the radiographer puts a lead shield on Milo first.**
- Paths: `flow[3].stages[0].say`: "First, let's protect the parts of Milo we're not photographing."; `flow[3].stages[0].tools[0].label`: "Lead shield"; `flow[3].stages[0].done`: "The shield goes on. Radiographers use shields to protect the rest of the body."; `flow[3].stages[0].wrong.cast` / `wrong.cookie`: "…First, the shield."; `sources[1].supports`: "…shields protect other body parts."
- Problem: the same as ortho-1 FIX 1. Routine patient shielding is no longer recommended by AAPM (2019), NCRP (2021) or the ACR (endorsed). In addition, the cited source (kidshealth.org/en/parents/xrays.html, reviewed Mar 2022) does not mention shields, so `sources[1].supports` overstates it.
- Suggested wording: `say`: "First, let's aim the X-ray at just Milo's arm." Tools: "Aim at the arm" / "Cast" / "Cookie". `done`: "The radiographer narrows the beam to just the arm, so the rest of Milo stays out of it." `wrong.cookie`: "Ha! Maybe after. First, aim the X-ray." Remove "shields protect other body parts" from `sources[1].supports`.

The rest is OK:
- Radius and ulna (KidsHealth forearm X-ray, reviewed Jun 2025).
- Quick and painless, holding still.
- Healing stages: clot, then callus, then remodeling. New hard bone in about 3-6 weeks, then the cast usually comes off, and reshaping continues for months (https://kidshealth.org/en/parents/fractures-heal.html, reviewed Jan 2023).
- Fingers that wiggle, feel normal and are a good colour as "good signs".
- Keeping a possibly broken arm still.

Source-link status: parents/xray-forearm ok; parents/xrays ok (does not support the shield claim); parents/broken-arm not checked; parents/fractures-heal ok; parents/casts not checked; kids/bones redirected (see ortho-2).

---

## Top items for the clinician

1. **X-ray shielding (ortho-1 activity and ortho-4 Milo; also `nes-demo.html` L663 and the lesson goal at `cartoon-demo.html` L8385).** The game requires and praises a patient lead shield. AAPM PS 8-A (2019) and NCRP Statement 13 (2021, endorsed by the ACR) recommend ending routine patient shielding at any age. The activity can't be finished without the shield. Please confirm, and replace the step with "aim the beam at just the arm". Staff and parent aprons are still fine.
2. **ECG "chest isn't used" (cardio-1, `cartoon-demo.html` L2169/L2188).** This is factually wrong for a standard ECG, which uses chest stickers (MedlinePlus; KidsHealth). Reframe it as a simple 3-sticker check, or accept the chest tap.
3. **Resting heart-rate range "70–100" (cardio-2 `fact.text`; cardio-4 `flow[1]`, `flow[2]`).** MedlinePlus gives 70-110 for ages 7-9 and 60-100 for 10+. The cited KidsHealth page no longer gives a kids' range. Confirm the range for ages 6-11.
4. **"Blood reaches every cell in less than a minute" (cardio-2 `flow[4].loopMessage`).** This is plausible, but the cited source no longer says it. Confirm it, or soften to "about a minute".
5. **ECG wrong-answer text (cardio-1, `cartoon-demo.html` L2248)** says the spike "is the ventricles squeezing", which contradicts the correct answer ("signal that makes the ventricles squeeze"). A small wording fix.
6. **Outdated or changed citations.** KidsHealth get-xray still recommends a shield for reproductive organs (reviewed 2022). The kids/heart, kids/muscles, kids/bones and kids/how-joints-work pages no longer contain the facts the game cites (600 muscles, 300/206 bones, kids' heart rate, circulation time). The ECG activity cites a page with no ECG content.
7. **Possibly elsewhere in the game (not in my lessons, not verified):** any dental X-ray content that teaches a thyroid collar or lead apron for the patient should be checked against current ADA guidance by the dentistry reviewer.

---

## Little Doctors: medical content review, batch B (Respiratory and Dentistry)

Reviewer: Claude (AI), independent accuracy check against public child-health sources. This is not a clinical review and carries no clinical authority; every suggestion below is for the clinician and Jason to approve or reject.

Scope: `/home/claude/work/B.md` (cases noah-asthma, grace-pneumonia, ruby-breath, tomas-cavity, maisie-teeth, amara-brush) and, in `/home/claude/little-doctors/review/ACTIVITY-TEXT.md`, "Respiratory Lesson 1: breathing and peak flow activity" and "Dentistry Lesson 1: tooth care activity" (cross-checked against `cartoon-demo.html` lines 3544-3753 for context, read only).

Note on link checks: direct HTTP checks from this machine were refused by the network proxy, so each "ok" below means the page's content was retrieved through the web-fetch tool (sometimes a recently stored copy) and says what the game claims. Live HTTP status and redirects could not be confirmed independently.

Summary: OK 3, CHECK 4, FIX 1.

| Lesson | Case | Verdict |
|---|---|---|
| resp-1 | cartoon activity | FIX (one item) |
| resp-2 | noah-asthma | OK |
| resp-3 | grace-pneumonia | CHECK (low) |
| resp-4 | ruby-breath | OK (one citation note) |
| dental-1 | cartoon activity | CHECK |
| dental-2 | tomas-cavity | OK |
| dental-3 | maisie-teeth | CHECK |
| dental-4 | amara-brush | CHECK |

---

## resp-1: Breathing and peak flow (cartoon activity, `cartoon-demo.html` L3544-3648)

**Verdict: FIX** (one item). The diaphragm model, peak flow steps (marker to zero, stand up, three tries, highest counts) and the 80 / 50-79 / under 50% zones all match MedlinePlus and NHLBI.

**FIX 1: the meter's own readings are shown as percentages.**
- Path: `breath3()` / `breath4()` (L3603-3629); ACTIVITY-TEXT L3629, L3638. The meter scale runs 0-100 and the tries show as "Try 1: 58%", "Try 2: 65%"... The child then puts "today's reading (65%)" into a zone.
- Problem: a real peak flow meter reads airflow in litres per minute, not percent. The percentage only comes from comparing the reading with the child's personal best. Step 2 of the same activity explains this correctly ("The reading is compared with the person's personal best..."), but step 3 then shows the meter itself reading in percent. A child could come away thinking the meter shows a percentage, or that 100 is the goal for everyone. (The noah-asthma case avoids this: its picture is a zone scale labelled "compared with his personal best".)
- Source: MedlinePlus, peak flow how-to: you record the number and compare it with your personal best, found over 2-3 weeks of good control, then check your zone (https://medlineplus.gov/ency/patientinstructions/000043.htm). NHLBI zones are defined as percent of personal best (https://internet-prod.nhlbi.nih.gov/sites/default/files/publications/20-HL-8119MonitoringYourAsthma.pdf).
- Suggested wording (pick one): (a) label each try "Try 1: 58% of personal best" and title the scale "Compared with personal best"; or (b) show numbers on the meter (e.g. personal best 300; tries 175, 195, 185) and add a step: "195 out of a personal best of 300 is about 65%."

**Minor consistency note (not medical):** Noah's ending in the activity (L3548, `breathCase()`) names "Dr. Noor"; the noah-asthma case ending names "Dr. Ada" for the same follow-up. Pick one name.

Source links (activity footer): kidshealth.org/en/kids/lungs.html: ok; medlineplus.gov/ency/patientinstructions/000043.htm: ok; kidshealth.org/en/kids/word-peak-flow-meter.html: not checked.

---

## resp-2: Asthma flare-up and the spacer (`noah-asthma`)

**Verdict: OK.** Flare-up mechanism, wheeze, triggers ("respiratory infections are the most common trigger of asthma flare-ups in kids", KidsHealth), peak flow steps, zones, personal-best definition, rescue vs controller medicine, and the spacer steps all match the cited sources. The spacer sequence (cap off, attach and shake, breathe out to the side, seal lips, press once, slow deep breath right away, whistle means too fast, hold about 10 seconds) matches Nationwide Children's and Denver Health. The grown-up note that priming, shaking, puffs and wait times are device- and prescription-specific is good.

Optional notes for the clinician, not errors:
- Many children's plans also teach a "5-6 normal breaths through the spacer" method instead of one deep breath plus a breath-hold. The game's method is correct; the `simplified[2]` note already defers to the child's own instructions.
- The green answer (`flow[4].options[0]`) "kids can do the same things as other kids" is a little stronger than KidsHealth, which says kids can play sports "as long as their asthma is managed and under control" and notes that some cold-weather or non-stop sports can be harder. This is acceptable for the age group.

Source links: asthma-triggers: ok (says what is claimed); medlineplus 000043: ok; nationwidechildrens.org spacer page: ok; denverhealth.org spacer blog: ok (revised Nov 2025); kidshealth kids/spacer: ok; kidshealth kids/asthma-sports: ok (see note above). kids/asthma, parents/flare-up, word-peak-flow-meter, parents/rescue-controller: not checked.

---

## resp-3: Grace's cough and fever (`grace-pneumonia`)

**Verdict: CHECK (low).** Crackles, chest X-ray, oximetry, "viruses cause most pneumonia in kids", antibiotics only for bacteria, rest and liquids, hospital if oxygen is needed, and vaccines all match KidsHealth and MedlinePlus. 96% oxygen as healthy is right: MedlinePlus gives 95-100% as normal. The X-ray left/right note is correct radiograph convention.

**CHECK 1: recovery time.**
- Path: `ending`: "Getting better can take a week or two — sometimes longer".
- Issue: KidsHealth says most bacterial pneumonia is cured in 1-2 weeks, but "walking pneumonia and viral pneumonia may take 4-6 weeks to go away completely." Since the game itself says most childhood pneumonia is viral, "a week or two" understates the usual time for full recovery. "Sometimes longer" partly covers this.
- Source: https://kidshealth.org/en/parents/pneumonia.html
- Suggested wording: "Getting better can take a few weeks, and the tiredness and cough can hang on for a while — Dr. Ada will check on her."

Optional: `flow[4].doneText` "If her breathing gets harder, her family will get help from a doctor straight away" is good. The clinician may want to add the other KidsHealth emergency sign for grown-ups: lips or fingers that look blue.

Source links: kidshealth.org/en/parents/pneumonia.html: ok; medlineplus.gov/ency/article/007690.htm: ok (crackles, chest X-ray, oximetry, "Many children can be treated at home").

---

## resp-4: How Ruby breathes (`ruby-breath`)

**Verdict: OK.** Diaphragm down to breathe in and up to breathe out, the trachea → bronchi → bronchioles → alveoli path, and gas exchange in the air sacs all match KidsHealth. "Your brain speeds up breathing when your body needs more oxygen" is a standard simplification (CO2 is the main driver), which is fine for this age.

Citation note (content is fine; the sources don't back the claim): `sources[0].supports` says the lungs page covers "during exercise lungs and brain bring in more air faster", and `sources[1].supports` says work-it-out covers "breathe faster to take in more air". In the fetched text, the lungs page doesn't mention exercise or the brain, and work-it-out only says a person "breathes harder" during aerobic exercise. Suggest finding a different citation for the exercise/brain line, or rewording the `supports` text.

Source links: kidshealth.org/en/kids/lungs.html: ok (anatomy); exercise claim not found there. kidshealth.org/en/kids/work-it-out.html: ok (live), only partly supports the claim.

---

## dental-1: Inside a tooth and brushing (cartoon activity, `cartoon-demo.html` L3649-3753)

**Verdict: CHECK.** The tooth layers, plaque + sugar → acid → cavity, the surfaces to brush, and the habit sort are accurate.

**CHECK 1: fluoride toothpaste amount and "spit, don't rinse" are never given.** (The same gap is in dental-4; see there for detail.)
- Path: L3691, L3716 ("Brush twice a day for 2 minutes"), L3654 end line, habit "Brushing twice a day with fluoride toothpaste".
- Suggested addition (one line on the brushing-done card): "Use a pea-sized blob of fluoride toothpaste. Spit it out after brushing, and don't rinse."

**Minor wording (harmless; OK if left):** "Tap each layer" / "Four layers to find" counts the root as a layer. The root is a part of the tooth, not a layer, and KidsHealth notes that cementum covers the root and holds the tooth in place. Possible wording: "Tap each part" / "Four parts to find."

Source links (footer): kidshealth.org/en/kids/teeth.html: ok; kidshealth.org/en/kids/teeth-care.html: ok; kidshealth.org/en/kids/cavity.html: not checked; nidcr.nih.gov/health-info/fluoride: not checked.

---

## dental-2: Finding and filling a cavity (`tomas-cavity`)

**Verdict: OK.** Plaque, sugar, acid and cavity; X-rays finding cavities between teeth; numb, remove decay, fill; white-spot early decay reversible with fluoride and minerals; once there is a cavity a dentist fills it; sealants as thin coatings painted on the chewing surfaces of back teeth. All match NIDCR and KidsHealth. "In real life, only trained dentists fill cavities" is a good safety line. (Small fillings are sometimes done without numbing, but showing numbing as a step is a fair simplification.)

Source links: nidcr tooth-decay-process: ok ("A white spot... sign of early decay"; "can be stopped or reversed"; a cavity is "permanent damage that a dentist has to repair with a filling"); nidcr dental-sealants: ok ("thin plastic coatings that protect the chewing surfaces of children's back teeth"). kidshealth kids/cavity, kids/go-dentist, nidcr fluoride: not checked.

---

## dental-3: Maisie's wobbly tooth (`maisie-teeth`)

**Verdict: CHECK.** Tooth counts (20 baby teeth, 32 adult teeth including wisdom teeth), the timeline, not putting baby teeth back in, and mouthguards are all correct. The knocked-out adult tooth advice is right as far as it goes, but it leaves out the steps that matter most.

**CHECK 1: knocked-out adult tooth.**
- Path: `flow[3].options[0].text`: "Pick it up by the top (the crown), keep it in milk, and get to a dentist right away"; `more`: "a grown-up holds it by the crown, keeps it in milk, and gets to a dentist right away."
- Issue: current first aid says that if a grown-up can, they should put the tooth back in its socket straight away, since teeth replanted within about 15 minutes do best. If it can't go back in, keep it in milk, saline or the child's saliva. Don't scrub it, and never rinse it or store it in tap water. If no dentist can be reached, go to an emergency room. Milk on its own is acceptable but is the second-best choice, and "right away" doesn't convey how short the window is. The question is framed for a grown-up to act on, so a parent may remember this exact wording.
- Sources: KidsHealth "replaced within 15 minutes"; older kids: try to place it back in the socket; milk or saliva; "Don't store it in tap water" (https://kidshealth.org/en/parents/tooth-sheet.html). AAP HealthyChildren: rinse gently with milk or saline, don't scrub, no tap water, reinsert if you can, best within 15 minutes, dentist or ER (https://www.healthychildren.org/English/health-issues/injuries-emergencies/Pages/First-Aid-for-a-Knocked-Out-Permanent-Tooth.aspx).
- Suggested wording: option text "Hold it by the crown, put it back in its socket if a grown-up can — or keep it in milk — and get to a dentist fast". `more`: "If an adult tooth is knocked out, a grown-up holds it by the crown (never the root), doesn't scrub it, and gently puts it back in its socket if they can, or keeps it in milk. Then go to a dentist or emergency room fast: the first 15 minutes matter most."
- Optional (clinician's call): a hockey hit hard enough to knock out a tooth can also cause a head injury. Consider adding "and get checked for other injuries."

Timeline: "start falling out around 5 or 6" (KidsHealth says around 6) and "most gone by 12 or 13" are reasonable approximations, and the game says every mouth has its own timing. OK.

Source links: kidshealth.org/en/parents/tooth-sheet.html: ok (supports the CHECK above more fully than the game uses it); kidshealth.org/en/kids/teeth.html: ok (20 and 32; it says falling out starts "around 6 years old" and gives no "gone by 12-13" age, so that part of `sources[0].supports` isn't on this page); kidshealth.org/en/teens/sport-safety.html: ok ("Mouthguards are recommended for all contact sports").

---

## dental-4: Amara brushes every spot (`amara-brush`)

**Verdict: CHECK.** Twice a day for 2 minutes, floss once a day, checkups, the tooth layers, and enamel as the hardest tissue all match KidsHealth. The main gap is advice a child is likely to act on alone.

**CHECK 1: no toothpaste amount, spitting or supervision guidance.**
- Path: `flow[2].options[0].text`: "Twice a day for 2 minutes, with fluoride toothpaste"; `more`: "Brush twice a day for 2 minutes with fluoride toothpaste..."
- Issue: the youngest players (6-7) brush on their own and may copy the game. Both AAP and NHS pair "fluoride toothpaste" with an amount (pea-sized for ages 3-6), spitting out without rinsing, and a grown-up helping or checking. AAP says children usually need help brushing until about 8.
- Sources: AAP HealthyChildren: pea-sized for 3-6; spit, don't rinse; help until about 8 (https://www.healthychildren.org/english/healthy-living/oral-health/pages/toothbrushing-tips-for-young-children.aspx). NHS: pea-sized for 3-6; "Spit out after brushing and don't rinse"; age 7+ can brush alone but "still a good idea to watch them" (https://www.nhs.uk/live-well/healthy-teeth-and-gums/taking-care-of-childrens-teeth/).
- Suggested wording: `flow[2].options[0].note`: "Perfect. Use a pea-sized blob of fluoride toothpaste, then spit it out — no rinsing, so the fluoride keeps working." `more`: add "A grown-up can check you've brushed everywhere."

**CHECK 2 (low): flossing.**
- Path: `flow[3].options[0].text`: "Yes — floss once a day..."
- Issue: correct per KidsHealth ("Floss the teeth once a day"). Younger children usually need a grown-up to floss for them, and floss picks or other between-teeth cleaners also count. Consider "Yes — clean between your teeth once a day with floss. A grown-up can help."

Source links: kidshealth.org/en/kids/teeth.html: ok (enamel "the hardest tissue in the body", dentin, pulp, root and cementum); kidshealth.org/en/kids/teeth-care.html: ok (twice a day, 2 minutes, floss once a day, checkups). The page does not list surfaces, the tongue or fluoride toothpaste, so those parts of `sources[1].supports` aren't on it. nidcr fluoride: not checked.

---

## Top items for the clinician

1. **dental-3, knocked-out adult tooth:** add "put it back in the socket if you can (else milk or saliva), don't scrub, no tap water, the first 15 minutes matter, dentist or ER." This is the one emergency instruction in these lessons, and it's addressed to grown-ups.
2. **dental-4 and dental-1, fluoride toothpaste:** add "pea-sized amount, spit don't rinse, a grown-up helps or checks (help usually needed until about 8)." The game recommends fluoride toothpaste but never says how much.
3. **resp-1 activity, peak flow meter shows percent:** the meter's tries appear as "58%"; real meters read L/min and percent is calculated against personal best. Relabel as "% of personal best" or show L/min.
4. **resp-3, pneumonia recovery time:** "a week or two" vs KidsHealth's 4-6 weeks for full recovery from viral or walking pneumonia. Suggest "a few weeks."
5. **resp-2, spacer method (confirm only):** single deep breath plus a 10-second hold is correct. The clinician may want to note the 5-6 tidal-breath alternative many children's plans use. The grown-up note already defers to the child's own plan.
6. **Citation housekeeping:** resp-4's exercise/brain claim isn't on the cited KidsHealth pages, and some `supports` lines (dental-3 "gone by 12-13", dental-4 surfaces and tongue) claim more than the cited page says. Also, "Dr. Noor" vs "Dr. Ada" for Noah's follow-up.

---

## Little Doctors: independent accuracy check, Reviewer C

Scope: ENT, Optometry, Dermatology and Neurology lessons (`/home/claude/work/C.md`), plus the section "Hospital conversations: what each department doctor says and asks" in `review/ACTIVITY-TEXT.md`.
Method: I checked the claims against MedlinePlus, NIH (NEI, NIDCD), CDC (Group A Strep, HEADS UP, Epilepsy, Conjunctivitis, Sun Safety), KidsHealth/Nemours, HealthyChildren.org/AAP and AAO, and spot-checked the case's own cited links (pages read on 2026-12-08, some from a cached copy).
This is a lay accuracy check, not clinical authority. Every suggested wording below is only a suggestion for the clinician and Jason to approve.

**Totals: OK 9 lessons · CHECK 3 lessons + the hospital-conversations section · FIX 0 content items (1 source link should be replaced).**

---

## ENT

**ent-1 (`sam-ear`): OK.** The story matches NIDCD and KidsHealth: an otoscope, a red bulging eardrum, a blocked eustachian tube after a cold, the fact that many infections clear "within 2 or 3 days," and a grown-up giving any medicine. An optional small addition: the fluid can stay for weeks after an infection (KidsHealth: more treatment is considered "if it's there for longer than 3 months"), so the ending could say "should come back over the next few weeks."
Sources: kidshealth kids/ear-infection ok; nidcd ear-infections-children ok (says "A red, bulging eardrum indicates an infection"); kidshealth parents/otitis-media ok ("often go away on their own within 2 or 3 days"); others not checked.

**ent-2 (`nia-hearing`): OK.** The content is accurate (20–20,000 Hz, Hz and dB, hearing protection).
Source note: `kidshealth.org/en/kids/hearing-test.html` now appears to serve the parent-facing article. That article uses pass/fail language for screenings and does not say "the test isn't graded." The game's framing is still reasonable, but this link no longer supports the "isn't graded" claim. Other sources not checked.

**ent-3 (`ben-strep`): OK.** The game says testing comes before antibiotics, that a negative rapid test in a child of 3 or older is backed up with a culture, that the child takes the full course "unless she changes the instructions," and that medicine is never shared. All of this matches CDC. Staying home "until he has no fever and his care team says enough time has passed" is consistent with CDC, which currently says "at least 12 to 24 hours" on antibiotics and to ask the provider. Optionally the game could add "(usually at least 12 to 24 hours)" to the grown-up text.
Sources: cdc group-a-strep/testing ok (updated Aug 2025); others not checked.

## Optometry

**optic-1 (`mia-eyes`): OK.** NEI confirms that nearsightedness "usually starts between ages 6 and 14" and that the eyeball grows too long or the cornea or lens has a different shape. KidsHealth confirms light focusing in front of the retina.
Sources: NEI myopia ok; kidshealth parents/nearsightedness ok.

**optic-2 (`sofia-pupils`): OK.** NEI for Kids confirms "Eyebrows help shield your eyes from bright light," so the eyebrows sort item is right. AAO confirms 100% UV or UV400, and that darker lenses are not necessarily safer. MedlinePlus confirms the penlight pupil check.
Sources: NEI natural defenses ok; AAO sunglasses ok; medlineplus 003434 ok ("Standard eye exam"); kidshealth kids/eyes loads, but the text served looks parent-facing and does not mention eyebrows (eyebrows are cited to NEI, which is fine).

**optic-3 (`jada-pinkeye`): OK.** Causes, contagion, no antibiotics for viral pinkeye, and cool or warm compresses all match KidsHealth ("cool or warm compresses... may make your child more comfortable") and CDC. CDC's treatment page names only cold compresses, but the KidsHealth citation covers "warm."
Sources: kidshealth parents/conjunctivitis ok; cdc conjunctivitis/treatment ok.

## Dermatology

**derm-1 (`omar-stitches`): CHECK.**
1. `flow[2].options[1]` "With skin glue" / note "Skin glue works well for shallow cuts on flat areas. Omar's gaping cut will hold together better with stitches."
   - Issue: this "wrong" answer is defensible. Tissue adhesive is widely used for children's face and chin cuts when the edges come together easily (Valley Children's: glue is "used on cuts that have smooth edges"; CMAJ 2013 trial of pediatric face lacerations closed with adhesive: https://www.cmaj.ca/content/185/13/E629). "Flat areas" is not the usual criterion.
   - Suggested note: "Skin glue works well for many small cuts, even on the face, when the edges come together easily. Dr. Ada chose stitches because Omar's cut gapes open."
2. `flow[3].stages[0–1]`: the order is clean first, then numb.
   - Issue: in practice the numbing (often a gel such as LET, left on about 45 minutes) usually goes on before the thorough cleaning or irrigation, which would otherwise hurt. A gentle first rinse before numbing is fine.
   - Suggested wording: swap the stages, or make stage 0 "a quick gentle rinse" and add after numbing: "Now that it's numb, Dr. Ada cleans it really well."
3. Source support: the KidsHealth stitches pages (kids/stitches, parents/stitches) load and support "which cuts need stitches" and "how long they stay in depends on the cut." The text served does not mention numbing, skin glue or dissolving stitches, which the game attributes to them. A different source is needed for those claims, or the claims should be rechecked against the current pages.
4. Minor consistency point: Dr. Ada is introduced in the hospital as a cardiologist (L3153) but stitches a chin here. This is not a safety issue.

**derm-2 (`lucy-sun`): OK.** The game matches the sources: SPF 30 or higher, 15–30 minutes before going out, reapplying about every 2 hours and after swimming (KidsHealth sunscreen); no petroleum products (KidsHealth sun-safety: "Do not use petroleum-based products"); cool, not cold, compresses, aloe, extra fluids, and calling the doctor for blisters, large areas, or fever or chills (KidsHealth sunburn sheet); and everyone can burn.
Source notes: the petroleum advice is on sun-safety, not the cited sunburn-sheet. CDC sun-safety names ears and the back of the neck only in its hat advice, does not mention feet, and recommends SPF 15 or higher (the game's SPF 30 is backed by KidsHealth/AAP, so that is fine). All links ok.

**derm-3 (`priya-knee`): OK.** HealthyChildren confirms "Small cuts and scrapes heal up in less than a week." KidsHealth confirms the three layers and what the dermis contains. Optional: HealthyChildren also suggests antibiotic ointment, and seeing a doctor if the scrape looks infected or dirt won't wash out.
Sources: kidshealth kids/skin ok; HealthyChildren Scrape ok.

## Neurology

**neuro-1 (`finn-reflex`): OK.** The content matches standard KidsHealth teaching. "Your hand moves before the 'hot!' message even reaches your brain" is the usual simplification.
Source link: `kidshealth.org/en/kids/reflexes.html` now lands on the KidsHealth homepage, so it is effectively dead. The article still exists under partner paths (for example kidshealth.org/<partner>/en/kids/reflexes.html), so the link should be replaced. kids/brain ok.
Optional: the follow-up ("I showed everyone where to tap") could add "gently, with the side of my hand" so children don't copy it with hard objects.

**neuro-2 (`kenji-eeg`): CHECK.**
1. `flow[4].items[0]` "Stay calm and get a grown-up" / "Getting a grown-up is the most important job for a friend."
   - Issue: CDC's first step is "Stay with the person... until the seizure ends and they are alert." Read literally, a child might run off and leave Kenji alone.
   - Source: https://www.cdc.gov/epilepsy/first-aid-for-seizures/index.html
   - Suggested wording: "Stay with him and shout for a grown-up (or send a friend to get one)."
2. `flow[4].doneText` "...calls for emergency help if it lasts longer than 5 minutes."
   - Issue: this is accurate but incomplete. CDC also says to call 911 if another seizure follows soon after, the person has trouble breathing or doesn't wake up, is injured, the seizure happens in water, or it is their first seizure.
   - Suggested wording: "...calls for emergency help if it lasts longer than 5 minutes, or if he is hurt, has trouble breathing or doesn't wake up afterwards."
3. "Medicine helps most kids control their seizures" (flow[3] and `more`)
   - Issue: this is widely stated (about 7 in 10), but the cited KidsHealth kids/epilepsy page, reviewed in 2021, now only says doctors "usually treat epilepsy with medicines," with other options if those don't work. The claim needs a supporting source, such as the CDC or Epilepsy Foundation pages; I did not verify it.
4. Optional: real EEGs often include flashing lights and deep breathing (MedlinePlus). The game's "no shocks, doesn't hurt" is accurate.
Sources: medlineplus 003931 ok ("cannot be used to measure intelligence"; "A normal EEG does not mean that a seizure did not occur"); CDC first aid ok; kidshealth kids/epilepsy loads but no longer supports the "medicine helps most" and "school and sports" points.

**neuro-3 (`rosa-concussion`): CHECK (highest priority in this set).**
1. Missing danger signs. The `ending` says "Rosa's going home to rest, with her family watching over her," and the rest plan and `more` never say what to watch for.
   - CDC HEADS UP danger signs (call 911 or go to the emergency department): a headache that gets worse and does not go away; repeated nausea or vomiting; seizures; increasing confusion, unusual behaviour or agitation; drowsiness or not being able to wake up; slurred speech, weakness, numbness or decreased coordination; one pupil larger than the other or double vision; not recognising people or places.
   - Source: https://www.cdc.gov/heads-up/signs-symptoms/index.html
   - Suggested addition (to `more` or `flow[3].doneText`): "Grown-ups watch for warning signs. If Rosa's headache gets worse, she throws up again and again, gets very sleepy or hard to wake, or seems confused, a grown-up gets emergency help right away." A child-facing line could also say: "Always tell a grown-up if you bump your head."
2. Rest timing: "Good for the first day or two" and "cut back on activities and screens for the first day or two" match CDC's pediatric guideline ("After 1 to 2 days of rest, begin light activity"; https://www.cdc.gov/traumaticbraininjury/PediatricmTBIGuidelineChklst.html) and KidsHealth teens. No same-day return and "only when the doctor says OK" match CDC HEADS UP ("out of sports participation the same day... until cleared by a healthcare provider"). These are OK and current, and they don't describe outdated strict "dark room" rest.
3. Return to learn: OK. Optional: CDC notes that return-to-school and return-to-sport can run at the same time, and that school support may be needed. "Step by step" covers this adequately.
4. Helmet item: OK. KidsHealth: "No helmet can prevent concussions"; helmets protect against skull fractures and serious injury.
Sources: cdc heads-up/about ok (definition only; no symptom or danger list, so the cited "headache, dizziness, foggy" claim lives on the signs-symptoms page); cdc heads-up/response ok; kidshealth teens/concussions ok; kidshealth teens/helmets-concussion ok; kids/brain ok.

## Hospital conversations (ACTIVITY-TEXT.md, L2592–3522): CHECK (minor)

Most doctor facts and quiz answers are correct. I checked the facts for all 12 departments. The ENT, Optometry, Dermatology and Neurology quizzes are copied from the lessons above, so the notes there apply. Items to note:
1. L3153 vs. lessons: Dr. Ada is "a heart doctor (a cardiologist)," but across the lessons she stitches a chin, prescribes strep antibiotics and treats a UTI. Suggestion: present Dr. Ada as a children's doctor (pediatrician), or say she is helping out in other departments. This is a consistency point only.
2. L3180 "Dermatology looks after skin, cuts and healing." Cuts are usually closed in emergency or pediatric care, not dermatology. This is an acceptable game simplification and low priority. Possible wording: "skin, rashes and healing."
3. L3182 "The whole trip takes hours — sometimes a day or more!" This likely understates the time: total gut transit in healthy people is typically about 1 to 3 days. I did not verify this against a cited source. Suggestion: "The whole trip usually takes a day or more!"
4. L3183 Mateo heat quiz: the correct answer (shade, water, rest) is fine. Because a child might act on it alone, consider adding "and tell a grown-up," especially if he feels dizzy.
5. OK as written: 70–100 beats a minute at rest (a reasonable school-age simplification); lub-dub is the valves closing; more than 600 muscles; sprain vs. strain; the diaphragm moves down on breathing in; peak flow is the best of 3; enamel is the hardest substance; brush 2×2 with fluoride and floss daily; kidneys are fist-sized; vaccines and allergies; growth hormone is mostly released during sleep; puberty ranges of 8–13 and 9–15 (I recall these from KidsHealth but did not re-read the page); the appendicitis red flag; the UTI and fever answers.

---

## Top items for the clinician

1. **neuro-3 concussion:** add the CDC HEADS UP danger signs (worsening headache, repeated vomiting, hard to wake, confusion, seizure, unequal pupils, slurred speech or weakness) and the rule to get emergency help. Right now the family is "watching over her" with no list of what to watch for.
2. **neuro-2 seizure first aid:** "get a grown-up" should not imply leaving the person. Use CDC's "stay with him," and shout or send someone. Also list the other reasons to call 911 besides lasting more than 5 minutes.
3. **derm-1 stitches:** the skin-glue "wrong" answer is defensible for children's face cuts. Numbing usually comes before the thorough cleaning. The cited KidsHealth pages don't support the numbing, glue or dissolving claims.
4. **neuro-2:** "Medicine helps most kids control seizures" needs a current supporting source; the cited KidsHealth page no longer states it.
5. **Dr. Ada's role** (hospital L3153): a cardiologist doing stitches and prescribing antibiotics. Consider calling her a pediatrician.
6. **GI transit** (hospital L3182): "hours — sometimes a day or more" likely understates the usual 1 to 3 days.
7. **Links:** kidshealth `kids/reflexes.html` lands on the homepage and should be replaced. Several kidshealth `/kids/` URLs (hearing-test, eyes, epilepsy, stitches) now seem to serve parent-facing text that no longer contains the exact claims cited.

---

## Little Doctors: medical content review, set D (Gastroenterology, Nephrology & Urology, Immunology, Endocrinology)

The reviewer is an AI, not a clinician. These are accuracy flags for a qualified clinician to confirm. Nothing in the game was changed.
Sources were read between 2026-12-02 and 2026-12-08 with a web-fetch tool. Many fetches were cached copies a few days old. Plain HTTP checks (curl) were refused by this environment's proxy, so redirects could not be seen directly. Where a cited "kids" page now serves a Parents or Teens article, this report says so.

Summary: 7 OK, 4 CHECK, 1 FIX.

---

## gastro-1: Leo's tummy ache (`leo-tummy`)
**Verdict: OK.** The digestion path, villi, water absorption in the large intestine and transit time are standard simplifications. The red flags it teaches (pain moving to the lower right side, fever, vomiting, getting worse) match KidsHealth.
Sources: kids/digestive-system: ok (loads; "It takes hours for our bodies to fully digest food"; large intestine removes water). parents/appendicitis: ok. The others were not checked.

## gastro-2: A healthy plate with Hana (`hana-plate`)
**Verdict: OK.** The MyPlate groups, beans counting in two groups, the organ jobs and the gentle approach to picky eating are all accurate.
Sources: parents/fiber: ok, but the wording has moved. The page now says fiber "helps prevent or relieve constipation" and that water "helps move fiber through the intestines". It no longer literally says "keeps poop soft", which is still a fine paraphrase. myplate.gov: not checked, because the site refused automated fetching. The others were not checked.

## gastro-3: Raj's tummy pain (`raj-appendix`)
**Verdict: CHECK (minor).** The appendicitis pattern, "tell the doctor right away", holding food until a doctor has seen him, ultrasound before CT, antibiotics alone for some mild cases and the three-port laparoscopy with dissolvable stitches all match the sources.

1. **`flow[2].instruction`**: "An ultrasound uses sound waves and a little cool gel — it doesn't hurt."
   - The issue: KidsHealth does say ultrasound is "safe and painless". But for suspected appendicitis the probe presses on the sore spot, and a child may feel that. The game rewards honesty elsewhere ("it's a quick pinch" in immune-2), so a child told "it doesn't hurt" may lose trust if it does.
   - Source: https://kidshealth.org/en/parents/ultrasounds.html ("Ultrasound scans are safe and painless"; pressure on a tender belly is not mentioned).
   - Suggestion: "An ultrasound uses sound waves and a little cool gel. The scan itself doesn't hurt, but pressing on a sore tummy might feel uncomfortable for a moment."
2. **`more`** and **`flow[4].options[0].note`**: "Most kids stay in hospital less than a day after a simple operation" / "Most kids go home soon".
   - The issue: the cited post-appendectomy page no longer gives a length of stay. The appendicitis page says kids "might go home the same day, though some might stay longer". Antibiotics-only treatment starts with IV antibiotics in hospital. This is close but stated more firmly than the source.
   - Source: https://kidshealth.org/en/parents/appendicitis.html
   - Suggestion: "Many kids go home the same day or the next day after a simple operation, and feel normal again in a few weeks."

Sources: parents/appendicitis: ok. parents/post-appendectomy: ok, but it no longer supports the length-of-stay claim (it only says "a few weeks to feel back to normal"). parents/ultrasounds: ok. parents/emmi-appendectomy: ok (belly-button camera, two more small cuts, dissolvable stitches). The NIDDK diagnosis page: ok ("In children ... a CT scan is recommended only after ultrasound and MRI"). The others were not checked.

## kidney-1: How kidneys work, with Ivy (`ivy-kidneys`)
**Verdict: OK.** The kidney location and size match NIDDK, as do the urine path and "tell a grown-up if pee is red or brown". There is one optional softening: `more` says "dark pee means your body needs more water". "Often means" would be more exact, since food, vitamins and first-morning pee can also make it darker.
Sources: the NIDDK kidneys page: ok ("each about the size of a fist ... just below the rib cage"). kids/pee: it loads, but the URL now serves a Parents article ("Urinary System & Kidneys"). That article says pale yellow when drinking a lot. It does not say dark pee means you need water, and it does not mention red or brown pee (it says to tell the doctor about blood in the urine). The others were not checked.

## kidney-2: Aisha's urine test (`aisha-uti`)
**Verdict: OK.** The leukocyte pad, urine culture, antibiotics for the full prescribed course, "not your fault", drinking fluids, not holding it in, and wiping front to back all match KidsHealth. KidsHealth gives wiping advice specifically for girls, and Aisha is a girl.
Sources: parents/urinary: ok (finish all prescribed doses; don't "hold it"; wipe front to rear; call right away for fever with chills or back pain). The others were not checked.

## kidney-3: Mateo's thirsty day (`mateo-dehydration`)
**Verdict: CHECK.** This is the most safety-relevant scenario in the gastro and kidney set.

1. **The scenario as a whole** (`complaint`, `flow[0]`, `flow[4].doneText`): Mateo played "all afternoon in the heat" and is "dizzy, my head hurts". That is how heat exhaustion presents, not only dehydration.
   - The issue: the lesson never has him stop and tell an adult or coach. It also never names the warning signs that mean emergency help, which are confusion, fainting, vomiting, a very bad headache, and hot dry skin with no sweating. A child playing sport might act on this lesson alone.
   - Sources: AAP: https://www.healthychildren.org/English/health-issues/injuries-emergencies/sports-injuries/Pages/Exercise-Related-Heat-Illness.aspx ("it's time to stop playing and ask an adult for help"; dizziness and headache "may point to heat exhaustion"; "Heat stroke is a medical emergency"). KidsHealth: https://kidshealth.org/en/parents/heat.html (move the child to shade, give cool fluids, cool the skin, call the doctor; "Heatstroke is a life-threatening medical emergency" with confusion, fainting, or flushed hot dry skin).
   - Suggestions:
     - `flow[0].options[0].text`: "Stop playing, tell a grown-up, and sit somewhere cool and shady with some water".
     - `flow[4].doneText`: "If Mateo felt confused, fainted, kept throwing up, or got worse instead of better, a grown-up would get emergency help straight away."
2. **`flow[0].options[2].note`, `flow[3]`**: "small sips work better than gulping".
   - The issue: KidsHealth's small-frequent-sips advice is for children who are vomiting (oral rehydration solution by the spoonful). For a child who is hot after exercise and not vomiting, sources say to drink water or cool fluids, and sports drinks are acceptable. Steady sipping is harmless advice, but the source is about a different situation. The clinician should confirm the wording.
   - Source: https://kidshealth.org/en/parents/dehydration.html (ORS sips during illness; avoid soda and sports drinks during vomiting or diarrhea). https://kidshealth.org/en/parents/heat.html ("drink water or cool liquids with salt and sugar, such as sports drinks").
   - Suggestion: keep the sips answer, but change the note to "Steady drinks while he rests are easiest on his tummy." Leave "fizzy drink" as a wrong answer for the reason given ("water is best").
3. **`fact.text`**: "Thirst is the first clue".
   - The issue: the cited kids page now serves the parents dehydration article, which does not list thirst at all. The game itself also says (flow[3]) to sip before you get really thirsty.
   - Suggestion: "Thirst is one early clue — and pee colour is another."

Sources: kids/dehydration: it loads, but it now serves the same Parents article as parents/dehydration ("Dehydration in Kids & Teens"), which no longer states "thirst is the first sign". parents/dehydration: ok. kids/pee: see kidney-1.

## immune-1: Germ defenders, with Jonah (`jonah-germs`)
**Verdict: CHECK (minor).** The barriers, phagocytes, lymphocytes, B cells and antibodies, memory, and lymph nodes swelling with a throat infection are all accurate.

1. **`flow[3].options[0].note`** and **`more`**: fever "usually a sign that your body is fighting an infection".
   - The issue: this is accurate, but there is no line on when a fever needs a doctor. The "wrong" answer ("A fever means something is very wrong") is partly defensible when the fever is very high or long-lasting. KidsHealth lists a fever with a sore throat as a reason to call the doctor, since it can be strep.
   - Source: https://kidshealth.org/en/parents/fever.html (call the doctor if the fever keeps rising above 104°F/40°C, lasts more than 2–3 days, comes with a sore throat, or the child seems very sick).
   - Suggestion: add to the note: "If a fever is very high, lasts more than a couple of days, or he seems very unwell, a grown-up calls the doctor."

Sources: kids/immune: it loads, but it now serves a Parents article ("Immune System") that still supports the claims. parents/fever: ok. The others were not checked.

## immune-2: Isla's vaccine (`isla-vaccine`)
**Verdict: OK.** The comfort plan, "honest: a quick pinch", the side effects (sore arm, low fever, gone within a few days) and "only trained health workers give vaccines" all match CDC and KidsHealth. There are two optional notes for the clinician.
- "A vaccine has weakened or killed germs, or just tiny pieces of them" leaves out mRNA vaccines. KidsHealth says "Most vaccines ...", so "Most vaccines have..." would be exact.
- CDC notes that people sometimes faint after vaccination.

Sources: the CDC side-effects page: ok (minor effects that "go away within a few days"). parents/fact-myth-immunizations: ok. It is now titled "Vaccines Explained: Common Questions" and says "Most vaccines are made from a dead or weakened germ — or parts of it". The others were not checked.

## immune-3: Olu's hay fever (`olu-allergy`)
**Verdict: OK.** The immune overreaction, the symptoms, the skin prick method, the 15–20 minute wait ("about 15 minutes" in the source), "a bump alone doesn't prove an allergy", and the pollen habits are accurate. This lesson has no anaphylaxis or epinephrine content, so there is nothing there to correct. As an optional addition, KidsHealth says skin testing is done in an allergist's office because it can rarely trigger a serious reaction. A short line on that would show children why the test isn't done at home.
Sources: parents/seasonal-allergies: ok. parents/skin-test: ok ("must always be done in an allergist's office where the doctor is prepared to handle a reaction"). The others were not checked.

## endo-1: Growth charts, with Eli (`eli-growth`)
**Verdict: OK.** The percentiles, "any line can be healthy", steady growth along his own line, the pea-sized pituitary at the base of the brain, and growth hormone released during sleep are all accurate.
Two notes on how well the sources support the claims:
- The sleep-growth page says growth hormone is "normally released during sleep". It does not say "most", although "most" is physiologically reasonable.
- The same page no longer covers genes or habits.
Sources: parents/growth-charts: ok. kids/endocrine: it loads, but it now serves a Parents article ("Endocrine System & Glands") that still supports the pituitary claims. teens/sleep-growth: ok, with the partial support noted above.

## endo-2: Blood sugar with Zara (`zara-diabetes`)
**Verdict: CHECK.** Insulin as a key, the autoimmune cause, "not from eating sweets / not her fault", shots or a pump, meter or CGM, washing hands first, and the low-sugar signs are all accurate.

1. **`flow[3]`** (at school Zara feels shaky, sweaty and hungry), **`options[0].text`**: "Tell a grown-up right away — those can be signs of low blood sugar, and the grown-up follows her plan".
   - The issue: this is safe and correct as far as it goes. But a child with type 1 diabetes playing this may take it as the whole plan. ADA guidance is that a student who feels low must never be sent anywhere alone, for example walking to the office by themselves. KidsHealth says to give fast-acting sugar without delay, even if a check isn't possible right away. The clinician should decide whether to name both points.
   - Sources: ADA Safe at School: https://diabetes.org/advocacy/safe-at-school-state-laws/tips-for-school-nurses ("a student with diabetes should never be sent anywhere alone if feeling hypoglycemic"; "immediate access to a quick-acting form of glucose"). KidsHealth (cited URL): https://kidshealth.org/en/kids/low-blood-sugar.html (give a sugary food or drink that raises blood sugar quickly, as the care plan says; don't delay treatment).
   - Suggestion: "Tell a grown-up right away and stay where she is. The grown-up follows her plan, which usually means a fast sugar snack or drink straight away."
   - The note for `options[1]` could read: "Low blood sugar needs help quickly — tell a grown-up and don't go off alone."
2. **`flow[1]`** (finger prick): optional addition, "Zara uses only her own lancet and meter", so children don't copy finger pricks on friends. This is low priority.

Sources: kids/type1: ok (key analogy; "the body's immune system attacks and destroys the cells in the pancreas that make insulin"). kids/treating-type1: ok. kids/low-blood-sugar: it loads, but it now serves a parent-facing article, "Hypoglycemia (Low Blood Sugar)", which still supports the listed signs. MedlinePlus 000964: ok, but it says "Eating sugar does not cause diabetes" in general terms and does not mention type 1 specifically. The CDC type 1 page: ok (autoimmune).

## endo-3: Washing and growing with Tess (`tess-growing`)
**Verdict: FIX (a small number update).** The hygiene routine, puberty-related sweat and body odour, the reassurance and "ask a trusted grown-up" are all fine.

1. **`flow[0].options[0].text`** and **`fact.text`**: "usually somewhere between 8 and 13 for girls and 9 and 15 for boys".
   - The issue: the cited KidsHealth URL now serves the Teens "Puberty Basics" article, which says "between the ages of 8 and 14 for girls, and between 9 and 14 for guys". NHS gives 8 to 14 for everyone, and says puberty not started by 15 "could be delayed puberty". The game's upper limit of 15 for boys reaches the age at which NHS suggests a check. The game's figures appear to come from an older version of the page.
   - Sources: https://kidshealth.org/en/kids/puberty.html (now the Teens article). https://www.nhs.uk/conditions/puberty/ and https://www.nhs.uk/conditions/early-or-delayed-puberty/ (before 8 could be early puberty; not started by 15 could be delayed puberty; see a GP, usually nothing to worry about).
   - Suggestion: "Everyone has their own timing — usually somewhere between about 8 and 14." Optionally add to the flow[3] note: "If you ever wonder whether your timing is OK, a doctor can check."
2. **`flow[1].doneText`**: "Puberty starts when the pituitary gland ... sends out hormones". This is a standard simplification, since the hypothalamus actually signals the pituitary first. It is fine for this age group. Note the small inconsistency with endo-1, which places the pituitary "at the base of the brain" while this lesson says "in your brain".

Sources: kids/puberty: it loads, but it now serves the Teens article with the different age range. parents/deodorant and kids/endocrine: kids/endocrine was checked under endo-1 (now a Parents article); parents/deodorant was not checked.

---

## Source-link pattern across this set
None of the cited URLs was found dead. Several KidsHealth `/en/kids/...` URLs now serve Parents or Teens articles: dehydration, pee, immune, endocrine, low-blood-sugar and puberty. Some claims the game attributes to them are no longer on those pages:
- thirst as the first sign
- dark pee meaning you need water
- puberty ages of 8–13 and 9–15

The sources list should be re-pointed or re-worded where it matters.

## Top items for the clinician
1. **endo-2 `flow[3]`, low blood sugar at school:** confirm whether to add "stay where you are, don't go alone" and "fast sugar per the plan" (ADA, KidsHealth). Children with type 1 diabetes may act on this.
2. **kidney-3, Mateo:** the scenario reads as heat exhaustion. Add "stop and tell a grown-up/coach", plus emergency red flags (confusion, fainting, repeated vomiting, hot dry skin). Confirm the "small sips" wording, which comes from advice for vomiting children.
3. **endo-3, puberty age range:** update from 8–13 / 9–15 to about 8–14, to match current KidsHealth and NHS. NHS treats puberty not started by 15 as possibly delayed.
4. **gastro-3:** "an ultrasound doesn't hurt" may be untrue when pressing on an inflamed appendix; suggest honest wording. Also soften "less than a day in hospital".
5. **immune-1, fever:** add one line on when a fever needs a doctor (very high, more than 2–3 days, seems very unwell).
6. **Citations:** six KidsHealth kids URLs now serve Parents or Teens pages, and several game claims are no longer on the cited page (see above). MedlinePlus 000964 says sugar doesn't cause diabetes in general, not type 1 specifically.
7. **immune-2 (optional):** "Most vaccines have..." covers mRNA vaccines. CDC notes fainting after shots can happen.
