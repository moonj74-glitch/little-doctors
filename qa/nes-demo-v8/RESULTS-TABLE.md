# NESv8 harness results (qa-nes-v8.js on ce09478)

PASS/FAIL are automated checks; NOTE rows are measurements or positions. See REPORT.md for interpretation (two FAIL rows are consequences of other defects, noted there).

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
| NOTE | perf | desktop CAM CLOSE lobby | {"label":"desktop CAM CLOSE lobby","fps":60,"callsPerFrame":12,"vertsPerFrame":4974} |
| PASS | cam | C key switches back to HIGH |  |
| NOTE | perf | desktop CAM HIGH lobby | {"label":"desktop CAM HIGH lobby","fps":60,"callsPerFrame":31.1,"vertsPerFrame":5265} |
| PASS | staff | Dr. Ada moves (minimap dot) | [{"x":102,"y":66.5,"n":12},{"x":69,"y":66.5,"n":12}] |
| PASS | nav | Cardiology reachable (keyboard) | {"x":-3.7967452569033155,"z":-5.030379658137959,"yaw":3.0547779607693815} |
| PASS | ecg | ECG prompt shown next to the machine | ECG machine — Space/Enter or tap to use |
| NOTE | perf | desktop CAM HIGH cardiology | {"label":"desktop CAM HIGH cardiology","fps":60,"callsPerFrame":12,"vertsPerFrame":4974} |
| FAIL | NEW-3 | After clicking HUD buttons with the mouse, Space next to the ECG still opens it (instead of re-pressing the focused HUD button) | focus was on bMap; camera high → high; card opened: false |
| PASS | ecg | ECG activity opens (Space, or a click on the view) |  |
| PASS | M5 | Diagram anatomy: the "left leg" spot is on the patient's left (viewer's right, like the left arm) | left arm spot cx=106, left leg spot cx=72 (body centre 60; legs at x 40–56 and 64–80) |
| FAIL | L4 | Card has dialog semantics and focus moves into it | view |
| PASS | H6 | Arrow keys do not move the player behind the open card | 0.000 m |
| PASS | H6 | Space / E / Enter do not restart or reopen the card |  |
| PASS | L4 | Tab moves keyboard focus inside the card | focus before Tab: Little Doctors NES demo 3D view, after: bCam |
| PASS | L4 | Keyboard (Enter/Space) can place a sensor on a focused spot | spot 0 placed by keyboard: true |
| PASS | M5 | Decoy chest spot is refused with feedback |  |
| PASS | M5 | Next disabled before all 3 sensors |  |
| PASS | M5 | Right arm, left arm, left leg placed → Next enabled |  |
| FAIL | L4 | Keyboard Enter on the focused Next button advances |  |
| PASS | ecg | Step 2: Next disabled while the trace records |  |
| PASS | H5 | ECG trace: tallest deflection points UP from the baseline (y=60) | {"minY":19,"maxY":72,"cols":383} |
| PASS | ecg | Wrong answer: feedback, Finish stays disabled |  |
| PASS | ecg | Right answer enables Finish |  |
| PASS | ecg | Returns to the same spot after finishing | {"before":{"x":-3.7967452569033155,"z":-5.030379658137959,"yaw":3.0547779607693815},"after":{"x":-3.7967452569033155,"z":-5.030379658137959,"yaw":3.0547779607693815}} |
| PASS | saves | Demo progress in its own key; main save byte-identical | {"shirt":"#00d800","ecg":true} |
| PASS | L4 | Escape closes the card and focus returns to the 3D view |  |
| PASS | nav | Return from Cardiology |  |
| PASS | nav | Orthopedics reachable | {"x":5.30932137063291,"z":-5.094192249928156,"yaw":3.0547779607693815} |
| PASS | M6 | X-ray viewer card opens in Orthopedics |  |
| PASS | nav | Return from Orthopedics |  |
| NOTE | H2 | Wall test position (screenshots 16/17 analysed separately) | {"x":0.023777577362408285,"z":0.31528932409769217,"yaw":3.0547779607693815} |
| NOTE | H2 | Corner test position | {"x":-7.371807213487539,"z":-7.64512307745522,"yaw":-1.6576110196153084} |
| PASS | NEW-1 | Keyboard: Enter on the start screen starts the demo |  |
| PASS | NEW-1 | Keyboard: Tab reaches the scrubs swatches and Space picks one | reached: true, green selected: true |
| PASS | NEW-1 | Keyboard: Tab to START SHIFT + Enter starts | focus reached START: true, started: true, focus now: view |
| PASS | NEW-1 | Keyboard: Q/E rotate after a keyboard start |  |
| PASS | NEW-1 | Keyboard: walked into Cardiology to the ECG | {"x":-4.5865599999999995,"z":-5.0393599999999985,"yaw":3.141592653589793} |
| PASS | NEW-1 | Keyboard: Space opens the ECG card | focus in card: Right arm sensor spot (patient's right, viewer's left) |
| PASS | NEW-1 | Keyboard: Tab + Enter/Space place the 3 sensors | spot0:true, spot1:true, spot2:true |
| FAIL | NEW-1 | Keyboard: Tab to "Next" + Enter goes to step 2 | focus reached Next: true, card now: Step 1 |
| FAIL | NEW-1 | Keyboard: ECG completed and closed with keys only |  |
| PASS | H6 | Keyboard run: player did not move while the card was open |  |
| PASS | NEW-1 | Keyboard: Space opens the X-ray card | focus in card: xBack |
| FAIL | NEW-1 | Keyboard: Enter on the X-ray card's "Back to the hospital" closes it |  |
| PASS | NEW-1 | Keyboard: Escape closes the X-ray card |  |
| PASS | L4 | Viewport allows browser zoom | width=device-width, initial-scale=1, viewport-fit=cover |
| NOTE | H2 | sweep place L1-lobby-backwall | {"x":0,"z":0.29} |
| NOTE | H2 | sweep place L2-cardio-doorway | {"x":-4.57,"z":-0.04} |
| NOTE | H2 | sweep place L3-cardio-corner | {"x":-7.68,"z":-5.11} |
| NOTE | H2 | sweep place L4-cardio-inner-wall | {"x":-1.19,"z":-2.25} |
| NOTE | H2 | sweep place L5-lobby-front-corner | {"x":-7.72,"z":8.51} |
| NOTE | H2 | sweep place L6-ortho-corner | {"x":25.42,"z":-7.41} |
| PASS | L4 | Reduced motion: walking still works |  |
| FAIL | H1 | phone-portrait: square pixels | {"buf":"140x270","css":"390x844","sx":2.786,"sy":3.126} |
| PASS | touch | phone-portrait: joystick moves the character | {"from":{"x":0,"z":5.2,"yaw":3.141592653589793},"to":{"x":0,"z":2.944843174603173,"yaw":3.141592653589793}} |
| PASS | L1 | phone-portrait: CAM tap right after a joystick move registers |  |
| PASS | touch | phone-portrait: one-finger drag rotates |  |
| PASS | L1 | phone-portrait: CAM tap right after a drag registers |  |
| PASS | M4 | phone-portrait: two-finger pinch zooms (and does not rotate) | zoom 1.00→1.70, yaw change 0.00 |
| PASS | M3 | phone-portrait: HUD buttons ≥ 44×44 | min 44 px tall |
| FAIL | M3 | phone-portrait: minimap clear of the buttons | {"map":{"x":258,"y":6,"w":126,"h":126,"shown":true},"topbar":{"x":6,"y":6,"w":258,"h":94,"shown":true}} |
| PASS | M3 | phone-portrait: hint text clear of the buttons and joystick | {"hint":{"x":8,"y":658,"w":242,"h":44,"shown":true},"topbar":{"x":6,"y":6,"w":258,"h":94,"shown":true}} |
| PASS | M3 | phone-portrait: nothing off screen |  |
| NOTE | perf | phone-portrait CAM HIGH | {"label":"phone-portrait CAM HIGH","fps":60,"callsPerFrame":23.6,"vertsPerFrame":5161} |
| NOTE | perf | phone-portrait CAM CLOSE | {"label":"phone-portrait CAM CLOSE","fps":60,"callsPerFrame":12.6,"vertsPerFrame":4992} |
| FAIL | H1 | phone-portrait-360: square pixels | {"buf":"140x270","css":"360x780","sx":2.571,"sy":2.889} |
| PASS | touch | phone-portrait-360: joystick moves the character | {"from":{"x":0,"z":5.2,"yaw":3.141592653589793},"to":{"x":0,"z":3.087106031746029,"yaw":3.141592653589793}} |
| PASS | L1 | phone-portrait-360: CAM tap right after a joystick move registers |  |
| PASS | touch | phone-portrait-360: one-finger drag rotates |  |
| PASS | L1 | phone-portrait-360: CAM tap right after a drag registers |  |
| PASS | M4 | phone-portrait-360: two-finger pinch zooms (and does not rotate) | zoom 1.00→1.70, yaw change 0.00 |
| PASS | M3 | phone-portrait-360: HUD buttons ≥ 44×44 | min 44 px tall |
| FAIL | M3 | phone-portrait-360: minimap clear of the buttons | {"map":{"x":228,"y":6,"w":126,"h":126,"shown":true},"topbar":{"x":6,"y":6,"w":228,"h":94,"shown":true}} |
| PASS | M3 | phone-portrait-360: hint text clear of the buttons and joystick | {"hint":{"x":8,"y":594,"w":223,"h":44,"shown":true},"topbar":{"x":6,"y":6,"w":228,"h":94,"shown":true}} |
| PASS | M3 | phone-portrait-360: nothing off screen |  |
| NOTE | perf | phone-portrait-360 CAM HIGH | {"label":"phone-portrait-360 CAM HIGH","fps":60,"callsPerFrame":25.7,"vertsPerFrame":5196} |
| NOTE | perf | phone-portrait-360 CAM CLOSE | {"label":"phone-portrait-360 CAM CLOSE","fps":60,"callsPerFrame":12.3,"vertsPerFrame":4987} |
| PASS | H1 | phone-landscape: square pixels | {"buf":"584x270","css":"844x390","sx":1.445,"sy":1.444} |
| PASS | touch | phone-landscape: joystick moves the character | {"from":{"x":0,"z":5.2,"yaw":3.141592653589793},"to":{"x":0,"z":3.08710603174603,"yaw":3.141592653589793}} |
| PASS | L1 | phone-landscape: CAM tap right after a joystick move registers |  |
| PASS | touch | phone-landscape: one-finger drag rotates |  |
| PASS | L1 | phone-landscape: CAM tap right after a drag registers |  |
| PASS | M4 | phone-landscape: two-finger pinch zooms (and does not rotate) | zoom 1.00→1.70, yaw change 0.00 |
| PASS | M3 | phone-landscape: HUD buttons ≥ 44×44 | min 44 px tall |
| PASS | M3 | phone-landscape: minimap clear of the buttons | {"map":{"x":712,"y":6,"w":126,"h":126,"shown":true},"topbar":{"x":6,"y":6,"w":434,"h":44,"shown":true}} |
| PASS | M3 | phone-landscape: hint text clear of the buttons and joystick | {"hint":{"x":211,"y":54,"w":422,"h":36,"shown":true},"topbar":{"x":6,"y":6,"w":434,"h":44,"shown":true}} |
| PASS | M3 | phone-landscape: nothing off screen |  |
| NOTE | perf | phone-landscape CAM HIGH | {"label":"phone-landscape CAM HIGH","fps":60,"callsPerFrame":32,"vertsPerFrame":5273} |
| NOTE | perf | phone-landscape CAM CLOSE | {"label":"phone-landscape CAM CLOSE","fps":60,"callsPerFrame":31,"vertsPerFrame":5268} |
| FAIL | M3 | Phone portrait: the use-prompt next to the ECG does not cover the hint text | {"overlap":true,"hint":[8,658,242,44],"prompt":[98,643,195,73],"shown":true} |
| PASS | touch | Phone: tapping the view next to the ECG opens it |  |
| PASS | M3 | Phone: ECG sensor spots ≥ 44 px | spot sizes 52, 52, 52, 52 px |
| PASS | touch | Phone: tapping the 3 spots enables Next |  |
| PASS | console | No CSP violations or page errors in any run |  |
