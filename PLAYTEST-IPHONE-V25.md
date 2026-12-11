# Little Doctors v25: real iPhone playtest

**Build under test:** the v25 cartoon hospital, `cartoon-demo.html` on branch `claude/little-doctors-dec10` (LD BETA v1 + the Dec 11 touch fixes, SHA-256 `1801489572a0b6cc49bfc0fad88b46de5c70cc856af172a732c66ea0a92a1742`; the commit is in `CURRENT_WORK.md`). This branch is **on GitHub** (repository `little-doctors`), so the folder on your computer can be brought up to date with `git fetch` and `git checkout claude/little-doctors-dec10`.

**New in v25 (built in the cloud on 2026-12-05; no browser test has run on it yet, so run the suites first):** the **four ground-floor departments now have a Lesson 4**, the original game's last four cases: **Dev's racing heart** (Cardiology, a pulse oximeter on his fingertip), **Milo's broken arm** (Orthopaedics, with **Radiographer Jun** by the bed for the X-ray), **How Ruby breathes** (Respiratory) and **Amara brushes every spot** (Dentistry). **40 lessons** in all. The original game's **Nurse and Doctor titles** are back: each lesson's ending says the nurse and doctor steps you earned (and a new title when you reach one), the sticker wall and the directory show **My titles**, and the certificate shows your titles and the team roles you worked as. The four ground-floor badges now need Lesson 4 too.

v25 is v24 with the additions above.

**New in v24:** **the room reacts** to every step you answer, a procedure's tool appears beside the patient, and **the team members** (Physio Maya, Lab scientist Bea and others) stand by the bed for their own steps. **The finale**: after the last lesson, a thank-you from every patient and the Riverbend Hospital Team Certificate. **Badges**: finish all three lessons of a department and you earn its badge (the original game's own, like "Heart & Blood Specialist"); the lesson's ending says so, and the sticker wall in the lobby shows all 12. Also, the "cover every spot" steps are done on the patient too: Lucy's sunscreen (Dermatology Lesson 2) and Tess's washing routine (Endocrinology Lesson 3) have their spots on Lucy and Tess. (Kenji's EEG sensors keep their own head picture.)

v24 is v23 with the additions above.

**New in v23:** **every** case lesson (32 of the 36) is now played inside its own room, as Zoe's already was: the patient sits on the bed, that department's own doctor stands beside them, and the examine spots are on the patient's body (head, ears, chest, tummy, arm, knee, ankle, and so on). "Right" and "left" are the patient's own sides, so Raj's appendix spot is on his lower right. Gear → **Lessons in the room: on/off** puts every lesson back in the panel, so you can compare. (The other 4 lessons have no patient case and stay in the panel.)

v23 is v22 with lessons in the rooms (above). v22 is v21 with a Next step at the end of every lesson (below). v21 is v20 with a third lesson in every department (36 in all). v20 is v19 with Nurse Kofi's walk (below). v19 is v18 with a few more changes (listed after this paragraph). v18 itself is v17 (three floors, 12 departments, 24 lessons) with these changes: one lesson is played inside the room (Zoe, in Cardiology); the walls turn see-through instead of the camera squeezing up to your doctor; you can tap where you want to go; the top bar is short; you make your own doctor at the start; finished lessons leave stickers and drawings on the lobby walls; read-aloud and a backup file are in Settings. The original game (`index.html`) is unchanged.

**New in v19:** a **Next** chip in the top bar after your first patient (a patient who needs help, or else the next lesson; tap it for the arrow); people who stand between the camera and your doctor turn see-through like the walls; **Read to me** now also reads the pop-up cards and the conversations, in short pieces, with the music turned down while it talks, and cards and conversations have their own speaker button; the directory's buttons sit side by side on a phone; a department's lesson card highlights the lesson you haven't done.

**New in v22:** at the end of every lesson a button says what to do next: **Start Lesson 2: ...** (the next lesson in the same room) or **Visit ...** (the next department, with the yellow arrow), next to **Back to the hospital**. Each department's lesson list shows which lessons are done, which one to **try next**, and which are still to come. Kofi says hello only the very first time.

**New in v21:** every department now has **three** lessons. The new Lesson 3s are the original game's remaining cases (Ella's blood test, Kai's twisted ankle, Grace's cough and fever, Maisie's wobbly tooth, Ben's sore throat, Jada's pinkeye, Priya's scraped knee, Rosa's bumped head, Raj's tummy pain, Mateo's thirsty day, Olu's hay fever, Washing and growing with Tess), with the same words, answers and sources, played in the panel.

**New in v20:** when you start a new game, **Nurse Kofi says hello and offers to walk you to Zoe**. Say yes and he leaves his desk (a yellow marker floats over him), waits for you if you fall behind, stops at Cardiology's door, tells you what to do, then walks back to his desk. Say no (or walk off) and the yellow arrow shows the way as before. Until you have met Zoe, talking to Kofi offers "Walk me to Zoe".

Your Windows computer serves the game to your iPhone over your home Wi-Fi. This has never been run on a real iPhone; your playtest is the first.

## How to play it on your iPhone (one way, about 5 minutes)

You need your Windows computer and your iPhone on the **same home Wi-Fi**.

1. **Find the folder.** On the computer, open File Explorer at `C:\Users\jason\Claude-Plugin-Test\little-doctors`. (The folder must be on the `claude/little-doctors-dec10` branch; the black window in step 2 checks that it is the right file.)
2. **Start.** Open `tools`, then `iphone-playtest`, then double-click **Start-iPhone-Playtest.cmd**.
   - If a blue "Windows protected your PC" box appears, press **More info**, then **Run anyway**.
   - If Windows Firewall asks about "Windows PowerShell", tick **Private networks** and press **Allow access**.
   - A black window opens. It should say **Build check: OK (v25)** and show an address like `http://192.168.1.23:8765/`.
3. **Play.** On the iPhone, open **Safari** in a normal tab (not Private) and type that address exactly, including `http://` and `:8765`. The Little Doctors start screen appears.
4. **Keep the black window open** while you play. Use the same address every time, so your test progress is kept. Close the window when you're finished.

Nothing is installed on the computer. Closing the window stops it completely.

**If the iPhone can't open the page:** check both are on the same Wi-Fi. Then, on the computer, open Settings → Network & internet → Wi-Fi → your network, and make sure the profile is **Private network**. Close the black window and start it again.

## Your saved games are safe

- This test runs at its own address (your computer's address on the Wi-Fi). Safari keeps each address's saves apart, so this test can't see or change your Little Doctors progress anywhere else.
- The cartoon hospital also keeps its own save (`littleDoctors.cartoonDemo.v1`). It never writes the main game's save.
- Don't clear Safari data or website data for this test. Nothing needs resetting.

## What to try

Tick what worked, and write a few words where something felt wrong. "Fine" is a useful answer too.

**A. Start**
- [ ] The start screen shows your doctor above the choices, and Start is in reach without scrolling.
- [ ] Changing skin, hair, hair colour and scrubs changes the doctor straight away.
- [ ] Typing a name works (and the keyboard doesn't break the layout).

**B. Your first patient (the part I most need your eyes on)**
- [ ] After Start, Nurse Kofi says hello and offers to walk you to Zoe (new in v20). Say **Yes please** and follow him: does he wait for you, and is it clear where to go when he stops?
- [ ] Getting there: try the joystick, and try tapping the floor where you want to go.
- [ ] By Zoe's bed the big yellow button says **Meet Zoe**.
- [ ] The lesson happens in the room: Zoe on the bed, Dr. Ada beside her, the words in a sheet below (portrait) or beside (landscape).
- [ ] The spots on Zoe are easy to hit with a finger. A wrong spot makes her giggle; the right one moves on.
- [ ] The ending: Zoe waves, stars fall, and "Back to the hospital" is visible without scrolling.
- [ ] Try one of the new **Lesson 3**s (new in v21), for example Dermatology on Floor 2: does it make sense, and is it too long?
- [ ] Try two more lessons in other rooms (new in v23), for example Raj's tummy pain (Gastroenterology) and Kai's twisted ankle (Orthopedics): is the patient on the bed, the right doctor beside them (on one side) and your own doctor on the other side, and are the spots where you'd expect on the body?
- [ ] Sun safety with Lucy (Dermatology, Floor 2, Lesson 2; new in v24): at "Sunscreen practice", tap every spot on Lucy herself. Are the seven spots easy to hit with a finger, and is it clear which ones are done?
- [ ] **Does a lesson in the room feel better than in a panel?** Gear → **Lessons in the room: off**, play one, then switch it back on.

**B2. After Zoe**
- [ ] At the end of Zoe's lesson there is a **Start Lesson 1** button (new in v22). Tap it: does the next activity start? Is it clear that **Back to the hospital** is the other choice?
- [ ] Open a department's lesson list: can you tell which lessons are done and which one is suggested next?
- [ ] A **Next** chip appears in the top bar. Tap it: a yellow arrow shows the way. Later in the day it should say **Help** and a patient's name.
- [ ] Gear → **Read to me** on, then open the directory or the sticker wall: the card is read out, and the music goes quieter while it talks. Talk to Nurse Kofi: you hear what he says, then what you can say back.
- [ ] Does the voice ever stop halfway through? (Tell me which card or conversation.)
- [ ] Walk behind a group of people: anyone between the camera and your doctor should turn see-through.

**C. Moving around**
- [ ] Walls: stand against a wall or in a doorway and turn the view (drag). You should always see your doctor through a soft hole in the wall (pot plants open up the same way), and the camera should never jump up close.
- [ ] "Go to" (top left): "Take me there" to a department, and the lift to Floors 2 and 3.
- [ ] Tap a person across the room: your doctor should walk over and start talking.
- [ ] The gear (top right): turn, zoom, close-up view and the little map are in there.
- [ ] Closing things: open the sticker wall in the lobby and press **Back to the hospital**. It should close and stay closed. (Tell me about any button that seems to do nothing, or anything that pops back open.)

**D. Rewards, save and return**
- [ ] The star count in the top bar goes up when a lesson is finished.
- [ ] The room reacts (new in v24): in a lesson played in its room, a right answer in the sheet makes the doctor nod; in a procedure (Noah, Tomás, Omar, Raj, Isla) the right tool appears beside the patient.
- [ ] The team members (new in v24): in Theo's lesson, Physio Maya stands by the bed (with her name) for her step. Do the five team members look right?
- [ ] The finale (new in v24): after the very last lesson, **See your certificate** shows a thank-you from every patient and the Riverbend Hospital Team Certificate. (Once all 40 lessons are done it is also on the sticker wall.)
- [ ] Lesson 4 (new in v25): play Dev's, Milo's, Ruby's and Amara's lessons in their rooms. Is Dev's fingertip spot on his fingertip, and Milo's forearm spot between his elbow and wrist? Does Radiographer Jun look right by Milo's bed?
- [ ] Titles (new in v25): a lesson's ending says **New nurse steps earned** / **New doctor steps earned**, and **new title** when you reach one. The sticker wall and the directory show **My titles**.
- [ ] Finish a whole department (all of its lessons: four on the ground floor, three upstairs): the ending says **New badge: ...!**, and the sticker wall shows it in gold (new in v24).
- [ ] In the lobby, the back wall has a thank-you wall and a sticker wall; Zoe's crayon drawing hangs above her bed.
- [ ] Close the Safari tab completely, open the address again and press Start: your doctor, stars and drawings are still there.
- [ ] Gear → For grown-ups → **Save a backup file**: Safari offers to download it. (Restoring is the button beside it.)
- [ ] Gear → **Read to me**: the lesson's words are spoken. The little speaker buttons read one line.

**E. How it feels on the phone**
- [ ] Portrait and landscape both work.
- [ ] Walking is smooth (or note any stutter, and where).
- [ ] The music and sounds, and the heartbeat when you find Zoe's pulse.
- [ ] After about 10 minutes: does the phone get warm? Does the game slow down?

**Phone details:** iPhone model ______ · iOS version ______ (Settings → General → About)

**Anything else** (confusing, boring, broken or lovely): ______

Send your notes back as they are. They'll be kept as **real-device results**, separate from the automated checks below.

## Automated pre-flight (not a real iPhone)

`node tests/iphone-playtest-preflight.js` serves the game the way the launcher does (same file, same security headers, no caching), through this container's network address over plain http, not localhost. It then plays the v17 journey (start, touch walking, the directory, the lift, lessons by tapping, save and return) in Chromium's iPhone 13 emulation. `node tests/cartoon-v18-rooms.js` and `node tests/cartoon-v19-next.js` cover everything new in v18 and v19, including the phone layouts.

`node tests/cartoon-v23-rooms.js` covers the lessons in the rooms; `node tests/cartoon-v24-cover.js` covers the v24 "cover every spot" steps.

**v25 results: none yet.** v25 was built in a cloud container with no browser, so only its Node checks ran there (see `CURRENT_WORK.md`). Run the pre-flight, `node tests/cartoon-v25-lessons.js` and the older suites on your PC before the playtest. Earlier, for v24: on 2026-11-23 the pre-flight passed **29/29**, the v24 cover checks **27/27**, the v24 badge checks **14/14**, the v24 finale checks **17/17**, the v24 reaction checks **15/15**, the v24 team checks **12/12**, the v22 checks **35/35** and the v23 checks **21/21** on the v24 file, on Jason's PC (details and every other suite in `CURRENT_WORK.md`).

**What this does NOT show:** Safari (WebKit isn't available here); a real iPhone's touch, speed, heat or battery; whether Safari's voice reads well; whether the backup download lands in Files; your home network and Windows Firewall. The launcher itself (`serve-iphone-playtest.ps1`) could not be run here, because this cloud container has no Windows PowerShell. It was checked by reading it, and the Node pre-flight copies what it sends. Frame rates in the cloud say nothing about a phone, so none are claimed.
