# Harness results (qa-nes.js)

Copied from results.json. PASS/FAIL are automated checks; NOTE rows are measurements.

| Result | Check | Detail |
|---|---|---|
| PASS | WebGL canvas exists and has a 480x270 buffer | {"bw":480,"bh":270,"cw":1280,"ch":800} |
| FAIL | Canvas aspect matches buffer (no stretching) on desktop | CSS 1280x800 aspect 1.60 vs buffer 1.78 |
| PASS | Start screen: shirt choice saved |  |
| PASS | Starts in CAM HIGH | {"mode":"high","yaw":3.141592653589793,"zoom":1} |
| PASS | Keyboard W moves the character | {"from":{"x":0,"z":5.2,"yaw":3.141592653589793},"to":{"x":-2.8737071930072134e-16,"z":7.546560000000002,"yaw":3.141592653589793}} |
| PASS | Arrow key moves the character |  |
| PASS | ◀ button rotates the camera; 18 presses turn 361° |  |
| PASS | Mouse drag on the view rotates the camera | -2.40 rad |
| PASS | + zooms in and − zooms out | 1.00 → 0.88 → 1.14 |
| PASS | Zoom clamps (0.55–1.7) and the mouse wheel zooms | min 0.55 max 1.70 wheel 1.53 |
| PASS | CAM button switches to CLOSE and keeps the player position |  |
| PASS | C key switches back to HIGH |  |
| NOTE | perf desktop CAM CLOSE lobby | {"label":"desktop CAM CLOSE lobby","fps":60,"callsPerFrame":6.3,"vertsPerFrame":4876,"hookFps":60} |
| NOTE | perf desktop CAM HIGH lobby | {"label":"desktop CAM HIGH lobby","fps":60,"callsPerFrame":16,"vertsPerFrame":5112,"hookFps":60} |
| PASS | Minimap shows the player arrow at the player position | {"arrow":{"x":73.33333333333333,"y":103.71428571428571,"n":21},"expected":{"x":72.7992,"y":104.16195200000003}} |
| PASS | Dr. Ada (staff) moves: her minimap dot changes position over 1.5 s | {"t0":{"x":84,"y":66.5,"n":12},"t1":{"x":50,"y":66.5,"n":12}} |
| PASS | ◀/▶ buttons can align the camera behind the player facing the rooms |  |
| PASS | Cardiology reachable by walking (keyboard) | {"x":-5.139934888367293,"z":-5.619504874804497,"yaw":0.04159265358979325} |
| PASS | ECG prompt appears next to the machine | ECG machine — press E / tap to use |
| NOTE | perf desktop CAM HIGH cardiology | {"label":"desktop CAM HIGH cardiology","fps":60.3,"callsPerFrame":7,"vertsPerFrame":4878,"hookFps":60} |
| PASS | E opens the ECG activity |  |
| PASS | Step 1: "Next" is disabled before the stickers are placed |  |
| FAIL | Player does not move behind the open activity (arrow keys) | moved 1.92 m while the card was open |
| FAIL | Space on a sticker spot places it (keyboard) without restarting the activity | placed before 1, after Space 0 |
| PASS | Placing all 3 stickers enables Next |  |
| NOTE | Sticker spots are unlabeled and accept any order (no wrong placement possible) | sensor spot 1, sensor spot 2, sensor spot 3 |
| FAIL | Pressing E inside the open activity does not reset progress | done spots after E: 0 |
| PASS | Step 2: Next is disabled while the trace records |  |
| PASS | ECG waveform is drawn across the strip with a tall spike | {"minY":49,"maxY":94,"cols":350,"w":384} |
| PASS | Step 3: Finish disabled before answering |  |
| PASS | Wrong answer gives feedback and keeps Finish disabled |  |
| PASS | Right answer enables Finish |  |
| PASS | Closing returns to the hospital at the same spot | {"before":{"x":-5.139934888367293,"z":-5.619504874804497,"yaw":0.04159265358979325},"after":{"x":-5.139948194179271,"z":-5.61982459805258,"yaw":0.04159265358… |
| PASS | Demo progress saved in its own key (ecg:true) | {"shirt":"#00d800","ecg":true} |
| PASS | Main game save (littleDoctors.save.v3) unchanged by the demo |  |
| PASS | Prompt changes to "replay" after completion |  |
| PASS | Tapping the 3D view next to the machine opens the activity (tap-to-use) | note: any tap or drag-start on the view near the machine opens it |
| PASS | Return from Cardiology to the lobby | {"x":-4.780717882379586,"z":3.0120636538123606,"yaw":-3.1} |
| PASS | Orthopedics reachable by walking (keyboard) | {"x":4.320217755382187,"z":-4.0386971273032035,"yaw":0.04159265358979325} |
| FAIL | Orthopedics has an activity to use | no prompt near the X-ray cart: Orthopedics has no interaction |
| PASS | Return from Orthopedics to the lobby | {"x":4.617376454301427,"z":3.101682172233792,"yaw":-3.1} |
| NOTE | Wall-camera test position (back wall of lobby) | {"x":-0.2757027172177866,"z":0.3128481363125302,"yaw":0.04159265358979325} |
| FAIL | phone-portrait: picture aspect (buffer 1.78 is stretched to the screen) | screen aspect 0.46 → horizontal scale 0.81, vertical scale 3.13 |
| PASS | phone-portrait: touch joystick moves the character | {"from":{"x":0,"z":5.2,"yaw":3.141592653589793},"to":{"x":-3.32422856830954e-16,"z":7.914438620689653,"yaw":3.141592653589793}} |
| PASS | phone-portrait: character stops when the finger lifts |  |
| PASS | phone-portrait: one-finger drag on the view rotates the camera | -1.44 rad |
| FAIL | phone-portrait: tapping CAM switches to CLOSE |  |
| FAIL | phone-portrait: HUD buttons at least 44×44 px (Apple guideline) | bCam 102x35, bRotL 34x35, bRotR 34x35, bZoomOut 34x35, bZoomIn 34x35, bMap 51x34, bFps 51x34 |
| FAIL | phone-portrait: minimap does not overlap the top buttons | {"map":{"x":258,"y":6,"w":126,"h":126,"shown":true},"topbar":{"x":6,"y":6,"w":273,"h":75,"shown":true}} |
| FAIL | phone-portrait: hint text does not overlap the joystick | {"hint":{"x":98,"y":768,"w":195,"h":70,"shown":true},"joy":{"x":14,"y":714,"w":116,"h":116,"shown":true}} |
| PASS | phone-portrait: no HUD element off screen |  |
| NOTE | perf phone-portrait CAM CLOSE | {"label":"phone-portrait CAM CLOSE","fps":60,"callsPerFrame":11.9,"vertsPerFrame":4995,"hookFps":60} |
| NOTE | perf phone-portrait CAM HIGH | {"label":"phone-portrait CAM HIGH","fps":60,"callsPerFrame":6,"vertsPerFrame":4872,"hookFps":60} |
| FAIL | phone-landscape: picture aspect (buffer 1.78 is stretched to the screen) | screen aspect 2.16 → horizontal scale 1.76, vertical scale 1.44 |
| PASS | phone-landscape: touch joystick moves the character | {"from":{"x":0,"z":5.2,"yaw":3.141592653589793},"to":{"x":-3.324444781813391e-16,"z":7.914615172413798,"yaw":3.141592653589793}} |
| PASS | phone-landscape: character stops when the finger lifts |  |
| PASS | phone-landscape: one-finger drag on the view rotates the camera | -1.44 rad |
| FAIL | phone-landscape: tapping CAM switches to CLOSE |  |
| FAIL | phone-landscape: HUD buttons at least 44×44 px (Apple guideline) | bCam 102x35, bRotL 34x35, bRotR 34x35, bZoomOut 34x35, bZoomIn 34x35, bMap 51x35, bFps 51x35 |
| PASS | phone-landscape: minimap does not overlap the top buttons | {"map":{"x":712,"y":6,"w":126,"h":126,"shown":true},"topbar":{"x":6,"y":6,"w":378,"h":35,"shown":true}} |
| PASS | phone-landscape: hint text does not overlap the joystick | {"hint":{"x":211,"y":356,"w":422,"h":28,"shown":true},"joy":{"x":14,"y":260,"w":116,"h":116,"shown":true}} |
| PASS | phone-landscape: no HUD element off screen |  |
| NOTE | perf phone-landscape CAM CLOSE | {"label":"phone-landscape CAM CLOSE","fps":60,"callsPerFrame":11.9,"vertsPerFrame":4995,"hookFps":60} |
| NOTE | perf phone-landscape CAM HIGH | {"label":"phone-landscape CAM HIGH","fps":60,"callsPerFrame":6,"vertsPerFrame":4872,"hookFps":60} |
| FAIL | Phone: ECG sticker spots are large enough to tap (≥44 px) | {"cardW":390,"spot":"32x32"} |
| FAIL | No CSP violations or page errors in any run | desktop: THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values. Pi / desktop: THREE.Buf… |
