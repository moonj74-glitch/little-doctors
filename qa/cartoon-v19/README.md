# v19 test evidence (LD NESv22)

Build tested: `cartoon-demo.html` at commit `346ef38` on `claude/cartoon-rooms-v19` (MD5 `2a01b7d1...`; the SHA-256 is in
`PLAYTEST-IPHONE-V19.md`). Headless Chromium with software rendering, a fixed 60 fps clock, served with the `_headers`
content-security policy. Nothing here is a real iPhone, Safari, a real graphics chip or a real voice (the read-aloud checks use a
stand-in that records what would be spoken).

All suites passed on that file: v19 checks 32/32, camera sweep 896/896, v18 76/76, v17 37/37, v16 52/52, v15 life 32/32,
v15 soak 8/8, v13 19/19, iPhone pre-flight 29/29 (emulated), and the original game's and earlier demos' checks.

`earlier-653ccdf-v18-rooms-75-of-76.log`: on the first v19 checkpoint one v18 check failed once. Its tap on Nurse Sam landed just
off the left edge of an upright phone; the rerun passed and the test now aims where she is on screen. The game was not changed.

`perf-v18-v19.txt`: draw calls and triangles, v18 beside v19 (the same at every spot).

`shots/`: the Next chip, a conversation with its speaker button, the directory on a phone, a lesson card highlighting the lesson
not done yet, and a camera-sweep view (taken at the sweep's tiny test size) where a doctor in the way is see-through.
