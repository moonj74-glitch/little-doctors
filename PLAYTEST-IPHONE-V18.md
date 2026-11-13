# Little Doctors v18: real iPhone playtest

**Build under test:** the v18 cartoon hospital, `cartoon-demo.html` on branch `claude/cartoon-kid-phone-v18` (SHA-256 `39836dce2b67659bd51260ce55689e6d7826acd19252fcbf5d9d147725e6cf04`).

v18 is the v17 hospital (12 departments, 24 lessons, three floors) made to fit a child on a phone: read-aloud, child wording, three picture buttons at the top, Nurse Kofi's welcome and walk to the first patient, "Take me there" landing inside the room, and a tidier directory. Your Windows computer serves the game to your iPhone over your home Wi-Fi.

## How to play it on your iPhone (one way, about 5 minutes)

You need your Windows computer and your iPhone on the **same home Wi-Fi**.

1. **Download.** On the computer, open github.com/moonj74-glitch/little-doctors. Pick the branch **claude/cartoon-kid-phone-v18** from the branch menu, then press **Code**, then **Download ZIP**.
2. **Unzip.** Right-click the downloaded ZIP and choose **Extract All…**, then pick any folder you like (for example Desktop).
3. **Start.** In the extracted folder, open `tools`, then `iphone-playtest`, then double-click **Start-iPhone-Playtest.cmd**.
   - If a blue "Windows protected your PC" box appears, press **More info**, then **Run anyway**.
   - If Windows Firewall asks about "Windows PowerShell", tick **Private networks** and press **Allow access**.
   - A black window opens. It should say **Build check: OK (v18, fingerprint 39836dce)** and show an address like `http://192.168.1.23:8765/`.
4. **Play.** On the iPhone, open **Safari** in a normal tab (not Private) and type that address exactly, including `http://` and `:8765`. The Little Doctors start screen appears.
5. **Keep the black window open** while you play. Use the same address every time, so your test progress is kept. Close the window when you're finished.

Nothing is installed on the computer. Closing the window stops it completely.

**If the iPhone can't open the page:** check both are on the same Wi-Fi. Then, on the computer, open Settings → Network & internet → Wi-Fi → your network, and make sure the profile is **Private network**. Close the black window and start it again.

## Your saved games are safe

- This test runs at its own address (your computer's address on the Wi-Fi). Safari keeps each address's saves apart, so this test can't see or change your Little Doctors progress anywhere else.
- The cartoon hospital also keeps its own save (`littleDoctors.cartoonDemo.v1`). It never writes the main game's save.
- Don't clear Safari data or website data for this test. Nothing needs resetting.
- If you already tried v17 at this same address, v18 picks up that progress. Nurse Kofi's welcome then shows only if you hadn't finished a lesson or helped a patient yet.

## What to try

Tick what worked, and write a few words where something felt wrong. "Fine" is a useful answer too.

**A. Fresh start**
- [ ] On the start screen, tick **Read the words out loud**. You should hear "Okay! I'll read the words out loud."
- [ ] Press START. Nurse Kofi says hello, and his words are read aloud.
- [ ] Tap **Hi, Nurse Kofi! Show me what to do**, then **OK!**
- [ ] The joystick (bottom left) walks you around smoothly.
- [ ] Sliding a finger across the screen turns the view.
- [ ] After about half a minute Kofi calls you for the first patient. Tap **Let's go!** and follow him to the door.
- [ ] Walk into the glowing ring beside Milo and tap the bubble. Finish his X-ray.

**B. Explore**
- [ ] The top of the screen has three picture buttons (hospital, talking head, cog) and the medal counter. Are they clear enough without words?
- [ ] The talking-head button switches read-aloud off and on.
- [ ] The cog opens Settings (music, sounds, view, turn, zoom, little map). Close it again.
- [ ] Open the hospital **Directory**. All 12 departments are listed, and the buttons don't sit on top of the words.
- [ ] Tap **Take me there** for a department upstairs. You should land inside the room with a clear view of it.
- [ ] Ride the **lift** to floor 2, floor 3 and back to the ground floor.

**C. Learn**
- [ ] Finish one lesson upstairs (for example Optometry on floor 2, "Pupils and light").
- [ ] Each step is read aloud, and the small 🔊 buttons repeat the words.
- [ ] Everything in the lesson fits the screen: text, buttons, pictures. Nothing is cut off.
- [ ] The hands-on parts (tapping, sorting, models) work with your finger.

**D. Save and return**
- [ ] Start a different lesson, go one step in, then leave it.
- [ ] Close the Safari tab completely. Open the address again and press START.
- [ ] Nurse Kofi's welcome does not start again.
- [ ] The finished lessons are still marked as done.
- [ ] The unfinished lesson offers **Continue** and carries on where you left it.
- [ ] Directory → **Back to reception** takes you home.

**E. How it feels on the phone**
- [ ] Portrait works.
- [ ] Landscape works.
- [ ] Buttons are easy to hit; text is easy to read.
- [ ] The voice: is it clear? Too fast or slow? Does it ever talk over itself or stop half-way?
- [ ] Does the music go quiet while the voice is reading?
- [ ] Walking is smooth (or note any stutter, and where).
- [ ] After about 10 minutes: does the phone get warm? Does the game slow down?

**Phone details:** iPhone model ______ · iOS version ______ (Settings → General → About)

**Anything else** (confusing, boring, broken or lovely): ______

Send your notes back as they are. They'll be kept as **real-device results**, separate from the automated checks below.

## Automated pre-flight (not a real iPhone)

`node tests/iphone-playtest-preflight.js` serves the game the way the launcher does (same file, same security headers, no caching), through this container's network address over plain http, not localhost. It then plays the journey above in Chromium's iPhone 13 emulation with touch events.

Result on 2026-11-13: **36/36 checks passed**. Covered: the build fingerprint; the launcher files; Nurse Kofi's welcome; touch walking and looking; Settings; Kofi's call, the walk to the door and Milo's X-ray finished by taps; the medal; talking to Kofi; 12 departments listed; the lift to all three floors; walking into Cardiology; "Take me there" landing inside a room upstairs; a floor-2 lesson finished by tapping; panels fitting the screen; text at least 11 px; save, close, reopen and resume with no second welcome; back to reception; the main save untouched; landscape; 44 px top-bar buttons; five simulated minutes of patients; no security-policy violations; no page errors.

**What this does NOT show:** Safari (WebKit isn't available here); a real iPhone's touch, speed, heat or battery; a real voice (the tests use a recorder in place of the phone's voice, so they show which words would be read, not how they sound); your home network and Windows Firewall. The launcher itself (`serve-iphone-playtest.ps1`) could not be run here, because this cloud container has no Windows PowerShell. It was checked by reading it, and the Node pre-flight copies what it sends. Your step 3 is its first real run. Frame rates in the cloud say nothing about a phone, so none are claimed.
