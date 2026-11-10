# Little Doctors v17: real iPhone playtest

**Build under test:** the v17 cartoon hospital, `cartoon-demo.html` on branch `claude/cartoon-hospital-v17`, commit `e227bc1` (SHA-256 `0f17ca090dbadfaf05e907c4c749a74250df033df2b4802a2dde7f1c4a370e31`).

This branch (`claude/cartoon-v17-iphone-playtest`) is that commit plus three files: this checklist, a small launcher in `tools/iphone-playtest/`, and an automated pre-flight check. The game file is unchanged. Your Windows computer serves the game to your iPhone over your home Wi-Fi.

## How to play it on your iPhone (one way, about 5 minutes)

You need your Windows computer and your iPhone on the **same home Wi-Fi**.

1. **Download.** On the computer, open github.com/moonj74-glitch/little-doctors. Pick the branch **claude/cartoon-v17-iphone-playtest** from the branch menu, then press **Code**, then **Download ZIP**.
2. **Unzip.** Right-click the downloaded ZIP and choose **Extract All…**, then pick any folder you like (for example Desktop).
3. **Start.** In the extracted folder, open `tools`, then `iphone-playtest`, then double-click **Start-iPhone-Playtest.cmd**.
   - If a blue "Windows protected your PC" box appears, press **More info**, then **Run anyway**.
   - If Windows Firewall asks about "Windows PowerShell", tick **Private networks** and press **Allow access**.
   - A black window opens. It should say **Build check: OK (v17, commit e227bc1)** and show an address like `http://192.168.1.23:8765/`.
4. **Play.** On the iPhone, open **Safari** in a normal tab (not Private) and type that address exactly, including `http://` and `:8765`. The Little Doctors start screen appears.
5. **Keep the black window open** while you play. Use the same address every time, so your test progress is kept. Close the window when you're finished.

Nothing is installed on the computer. Closing the window stops it completely.

**If the iPhone can't open the page:** check both are on the same Wi-Fi. Then, on the computer, open Settings → Network & internet → Wi-Fi → your network, and make sure the profile is **Private network**. Close the black window and start it again.

## Your saved games are safe

- This test runs at its own address (your computer's address on the Wi-Fi). Safari keeps each address's saves apart, so this test can't see or change your Little Doctors progress anywhere else.
- The cartoon hospital also keeps its own save (`littleDoctors.cartoonDemo.v1`). It never writes the main game's save.
- Don't clear Safari data or website data for this test. Nothing needs resetting.

## What to try

Tick what worked, and write a few words where something felt wrong. "Fine" is a useful answer too.

**A. Fresh start**
- [ ] The start screen appears, and Start opens the hospital.
- [ ] The joystick (bottom left) walks you around smoothly.
- [ ] The camera buttons and dragging to look feel right.
- [ ] Tapping the prompt that appears near people and things works.

**B. Explore**
- [ ] At reception, talk to Nurse Kofi.
- [ ] Open the **Directory**. All 12 departments are listed.
- [ ] Ride the **lift** to floor 1, floor 2 and back to the ground floor.
- [ ] Walk into at least two departments.

**C. Learn**
- [ ] Finish one lesson on the ground floor (for example Cardiology, "Listening to Zoe's heart").
- [ ] Finish one lesson upstairs (for example Optometry on floor 2, "Pupils and light").
- [ ] Everything in the lesson fits the screen: text, buttons, pictures. Nothing is cut off.
- [ ] The hands-on parts (tapping, sorting, models) work with your finger.

**D. Save and return**
- [ ] Start a different lesson, go one step in, then leave it.
- [ ] Close the Safari tab completely. Open the address again and press Start.
- [ ] The finished lessons are still marked as done.
- [ ] The unfinished lesson offers **Continue** and carries on where you left it.
- [ ] Directory → **Back to reception** takes you home.

**E. How it feels on the phone**
- [ ] Portrait works.
- [ ] Landscape works.
- [ ] Buttons are easy to hit; text is easy to read.
- [ ] Scrolling inside lessons works.
- [ ] Walking is smooth (or note any stutter, and where).
- [ ] After about 10 minutes: does the phone get warm? Does the game slow down?

**Phone details:** iPhone model ______ · iOS version ______ (Settings → General → About)

**Anything else** (confusing, boring, broken or lovely): ______

Send your notes back as they are. They'll be kept as **real-device results**, separate from the automated checks below.

## Automated pre-flight (not a real iPhone)

`node tests/iphone-playtest-preflight.js` serves the game the way the launcher does (same file, same security headers, no caching), through this container's network address over plain http, not localhost. It then plays journey A–E in Chromium's iPhone 13 emulation with touch events.

Result on 2026-11-10: **29/29 checks passed**. Covered: the build fingerprint; the launcher files; start; touch walking; camera; talking to Kofi; 12 departments listed; the lift to all three floors; walking into Cardiology; one ground-floor and one floor-2 lesson finished by tapping; panels fitting the screen; text at least 12 px; save, close, reopen and resume; back to reception; the main save untouched; landscape; 44 px top-bar buttons; five simulated minutes of patients; no security-policy violations; no page errors.

**What this does NOT show:** Safari (WebKit isn't available here); a real iPhone's touch, speed, heat or battery; your home network and Windows Firewall. The launcher itself (`serve-iphone-playtest.ps1`) could not be run here, because this cloud container has no Windows PowerShell. It was checked by reading it, and the Node pre-flight copies what it sends. Your step 3 is its first real run. Frame rates in the cloud say nothing about a phone, so none are claimed.
