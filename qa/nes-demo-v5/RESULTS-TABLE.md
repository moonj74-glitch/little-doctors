# NESv5 harness results (qa-nes-v5.js on 108f3bc)

PASS/FAIL are automated checks; NOTE rows are measurements or positions for screenshot review.

| Result | Area | Check | Detail |
|---|---|---|---|
| PASS | H1 | Desktop: square pixels (same horizontal and vertical scale) | {"buf":"432x270","css":"1280x800","sx":2.963,"sy":2.963} |
| PASS | M1 | No NaN bounding-sphere console error on load | 0 NaN errors |
| PASS | L3 | Start view faces the departments (camera yaw 0) | {"mode":"high","yaw":0,"zoom":1} |
| PASS | H4 | Character faces the direction of travel (angle between facing and movement) | KeyW 0°, KeyD 0°, KeyS 0°, KeyA 0° |
| PASS | cam | ◀ button: 18 presses rotate ≥ 360° | 361° |
| PASS | M4 | Q and E keys rotate the camera | -0.00 → 0.12 → -0.12 |
| PASS | M4 | + and − keys zoom | 1.00 → 0.92 → 1.09 |
| PASS | cam | Zoom buttons and mouse wheel work |  |
| PASS | cam | Mouse drag rotates the camera |  |
| PASS | cam | CAM button switches to CLOSE and keeps the position |  |
| NOTE | perf | desktop CAM CLOSE lobby | {"label":"desktop CAM CLOSE lobby","fps":60,"callsPerFrame":12,"vertsPerFrame":4944} |
| PASS | cam | C key switches back to HIGH |  |
| NOTE | perf | desktop CAM HIGH lobby | {"label":"desktop CAM HIGH lobby","fps":60,"callsPerFrame":30.2,"vertsPerFrame":5222} |
| PASS | staff | Dr. Ada moves (minimap dot) | [{"x":104.5,"y":70,"n":12},{"x":78,"y":66.5,"n":12}] |
| PASS | nav | Cardiology reachable (keyboard) | {"x":-3.7969465135058162,"z":-5.078866106427218,"yaw":3.0547779607693815} |
| PASS | ecg | ECG prompt shown next to the machine | ECG machine — Space/Enter or tap to use |
| NOTE | perf | desktop CAM HIGH cardiology | {"label":"desktop CAM HIGH cardiology","fps":60,"callsPerFrame":12,"vertsPerFrame":4944} |
| PASS | ecg | Space opens the ECG activity |  |
| FAIL | M5 | Diagram anatomy: the "left leg" spot is on the patient's left (viewer's right, like the left arm) | left arm spot cx=106, left leg spot cx=48 (body centre 60; legs at x 40–56 and 64–80) |
| PASS | L4 | Card has dialog semantics and focus moves into it | Right arm sensor spot |
| PASS | H6 | Arrow keys do not move the player behind the open card | 0.000 m |
| PASS | H6 | Space / E / Enter do not restart or reopen the card |  |
| FAIL | L4 | Tab moves keyboard focus inside the card | focus before Tab: Right arm sensor spot, after: Right arm sensor spot |
| FAIL | L4 | Keyboard (Enter/Space) can place a sensor on a focused spot | spot 0 placed by keyboard: false |
| PASS | M5 | Decoy chest spot is refused with feedback |  |
| PASS | M5 | Next disabled before all 3 sensors |  |
| PASS | M5 | Right arm, left arm, left leg placed → Next enabled |  |
| FAIL | L4 | Keyboard Enter on the focused Next button advances |  |
| PASS | ecg | Step 2: Next disabled while the trace records |  |
| PASS | H5 | ECG trace: tallest deflection points UP from the baseline (y=60) | {"minY":19,"maxY":72,"cols":383} |
| PASS | ecg | Wrong answer: feedback, Finish stays disabled |  |
| PASS | ecg | Right answer enables Finish |  |
| PASS | ecg | Returns to the same spot after finishing | {"before":{"x":-3.7969465135058162,"z":-5.078866106427218,"yaw":3.0547779607693815},"after":{"x":-3.7969465135058162,"z":-5.078866106427218,"yaw":3.0547779607693815}} |
| PASS | saves | Demo progress in its own key; main save byte-identical | {"shirt":"#00d800","ecg":true} |
| PASS | L4 | Escape closes the card and focus returns to the 3D view |  |
| PASS | nav | Return from Cardiology |  |
| PASS | nav | Orthopedics reachable | {"x":5.299880756427537,"z":-5.0365200062930535,"yaw":3.0547779607693815} |
| PASS | M6 | X-ray viewer card opens in Orthopedics |  |
| PASS | nav | Return from Orthopedics |  |
| NOTE | H2 | Wall test position (screenshots 16/17 analysed separately) | {"x":0.027891077599993472,"z":0.32001387338732434,"yaw":3.0547779607693815} |
| NOTE | H2 | Corner test position | {"x":-7.319060775744609,"z":-7.640717323036253,"yaw":-1.6576110196153084} |
| FAIL | L4 | Keyboard-only player can start (Enter/Space on START SHIFT) | start screen hidden after Enter/Space: false; focus after 5 Tabs: bZoomOut |
| PASS | L4 | Viewport allows browser zoom | width=device-width, initial-scale=1, viewport-fit=cover |
| PASS | L4 | Reduced motion: walking still works |  |
| FAIL | H1 | phone-portrait: square pixels | {"buf":"240x270","css":"390x844","sx":1.625,"sy":3.126} |
| PASS | touch | phone-portrait: joystick moves the character | {"from":{"x":0,"z":5.2,"yaw":3.141592653589793},"to":{"x":0,"z":3.0870247619047544,"yaw":3.141592653589793}} |
| PASS | L1 | phone-portrait: CAM tap right after a joystick move registers |  |
| PASS | touch | phone-portrait: one-finger drag rotates |  |
| PASS | L1 | phone-portrait: CAM tap right after a drag registers |  |
| PASS | M4 | phone-portrait: two-finger pinch zooms (and does not rotate) | zoom 1.00→1.70, yaw change 0.00 |
| PASS | M3 | phone-portrait: HUD buttons ≥ 44×44 | min 44 px tall |
| PASS | M3 | phone-portrait: minimap clear of the buttons | {"map":{"x":258,"y":6,"w":126,"h":126,"shown":true},"topbar":{"x":6,"y":6,"w":250,"h":94,"shown":true}} |
| FAIL | M3 | phone-portrait: hint text clear of the buttons and joystick | {"hint":{"x":98,"y":54,"w":195,"h":72,"shown":true},"topbar":{"x":6,"y":6,"w":250,"h":94,"shown":true}} |
| PASS | M3 | phone-portrait: nothing off screen |  |
| NOTE | perf | phone-portrait CAM HIGH | {"label":"phone-portrait CAM HIGH","fps":60,"callsPerFrame":29.1,"vertsPerFrame":5205} |
| NOTE | perf | phone-portrait CAM CLOSE | {"label":"phone-portrait CAM CLOSE","fps":60,"callsPerFrame":12.4,"vertsPerFrame":4960} |
| PASS | H1 | phone-landscape: square pixels | {"buf":"584x270","css":"844x390","sx":1.445,"sy":1.444} |
| PASS | touch | phone-landscape: joystick moves the character | {"from":{"x":0,"z":5.2,"yaw":3.141592653589793},"to":{"x":0,"z":3.087187301587296,"yaw":3.141592653589793}} |
| PASS | L1 | phone-landscape: CAM tap right after a joystick move registers |  |
| PASS | touch | phone-landscape: one-finger drag rotates |  |
| PASS | L1 | phone-landscape: CAM tap right after a drag registers |  |
| PASS | M4 | phone-landscape: two-finger pinch zooms (and does not rotate) | zoom 1.00→1.70, yaw change 0.00 |
| PASS | M3 | phone-landscape: HUD buttons ≥ 44×44 | min 44 px tall |
| PASS | M3 | phone-landscape: minimap clear of the buttons | {"map":{"x":712,"y":6,"w":126,"h":126,"shown":true},"topbar":{"x":6,"y":6,"w":434,"h":44,"shown":true}} |
| PASS | M3 | phone-landscape: hint text clear of the buttons and joystick | {"hint":{"x":211,"y":54,"w":422,"h":36,"shown":true},"topbar":{"x":6,"y":6,"w":434,"h":44,"shown":true}} |
| PASS | M3 | phone-landscape: nothing off screen |  |
| NOTE | perf | phone-landscape CAM HIGH | {"label":"phone-landscape CAM HIGH","fps":60,"callsPerFrame":30.2,"vertsPerFrame":5213} |
| NOTE | perf | phone-landscape CAM CLOSE | {"label":"phone-landscape CAM CLOSE","fps":60,"callsPerFrame":31,"vertsPerFrame":5238} |
| PASS | touch | Phone: tapping the view next to the ECG opens it |  |
| FAIL | M3 | Phone: ECG sensor spots ≥ 44 px | spot sizes 23, 23, 23, 23 px |
| PASS | touch | Phone: tapping the 3 spots enables Next |  |
| PASS | console | No CSP violations or page errors in any run |  |
