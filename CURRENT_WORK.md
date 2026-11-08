# CURRENT_WORK.md — Little Doctors

PROJECT: Little Doctors — 3D demos alongside the unchanged v1.6 game
REPOSITORY: moonj74-glitch/little-doctors (private)
CURRENT VERSION: main v1.6 @ e53df87 (index.html untouched, MD5 34077cf60a8c1626d8a2fc87e0fc8444)
ACTIVE BRANCH: claude/cartoon-polish-v13 — CARTOON LOBBY POLISH (VG AUTONOMYv1; parent claude/cartoon-lobby-v12 @ ca03b8037ce420feb7589b425492cceadb619426)
PREVIOUS BRANCH: claude/cartoon-lobby-v12 — CARTOON 3D LOBBY PREVIEW (parent: claude/nes-demo-playtest-v10 @ 8bfbd1407a19a4c5f3bdf0f35a1d48f498edfa37)
NEW FILE: cartoon-demo.html (the NES playtest nes-demo.html is unchanged and still works)
CURRENT PROGRAMMER: Claude Code (claude-opus-5-5)
STATUS: v13 polish checkpoint; autonomous session STOPPED on Jason's wrap-up instruction. Not merged, published or deployed.

v13 POLISH (VG AUTONOMYv1, Claude Code) — cartoon-demo.html + _headers (new CSP hash) only:
- Smoothing: camera yaw/zoom/pitch/distance/side ease toward their targets; camera position and aim are damped (snap only
  when the damped camera would be inside a wall); player accelerates/brakes (about 0.18 m) and turns smoothly; walk
  animation scales with speed. Reduced motion keeps instant behaviour.
- Dr. Ada: patrol rectangle kept clear of the counter at a walking pace (1.4 m/s, was ~4.3); stops to face and wave at the
  player for up to 2.5 s, then carries on and steps around a player standing on her route (0.8 m); greets again only
  after the player moves more than 2.6 m away. She is solid (player cannot walk through her; moving away always allowed).
- Door assist: walking into the wall or plant just beside a doorway slides the player into the doorway.
- Nametags no longer show through walls; blob shadows and rug no longer z-fight; pulsing coloured ring under the ECG
  cart and X-ray viewer when in reach; MSAA off on high-density (phone) screens.
- Test hook added (read-only): window.__NES_DEMO__.staff() returns Dr. Ada's position.
Checks run (headless Chromium + SwiftShader, not a real device): cartoon-demo-smoke 19/19, nes-demo-smoke 24/24,
backup-unit 77/77, progress-unit 1055/1055, browser-v151 17/17, index.html MD5 unchanged; browser harness 89 PASS / 0 FAIL /
17 notes; Ada tests (stand on her route, chase her) passed; Orthopedics route with a 1.7 m overshoot now enters.
Perf (software rendering): phones 22.7–28 fps (v12: 15–24.7), desktop 14.7–22 fps (v12: 17–25.3; A/B at fixed
resolution v13 ~5% slower, within noise).
OPEN / RESUME HERE:
- Camera sweep: 38 of 216 frames flagged (v13 first run 33; v12 36). Most are the zoomed-out HIGH view with a small but
  visible player just under the analyser threshold. About 10 frames truly lose the player; a visual check showed the
  camera sometimes NOT centred on the player in those sweep shots (player at the screen edge). Suspect the new camera
  damping (camPos/lookPos ease) not settling after the sweep's instant camera changes, or the fallback position
  changing between frames. Not investigated further.
- Planned but NOT started: blink/look-at animation, pause rendering when the tab is hidden, WebGL context-loss recovery,
  geometry trimming for phones.
- Real iPhone, Safari/WebKit and real GPU not tested.

NESv12 CARTOON LOBBY (Claude Code):
- cartoon-demo.html, built from the tested NES demo: same layout, movement, collision, line-of-sight camera, ECG and X-ray
  cards, keyboard/touch controls, test hooks (window.__NES_DEMO__). Own save key littleDoctors.cartoonDemo.v1.
- Rendering: full resolution, anti-aliased (pixel ratio capped at 2), toon shading (MeshToonMaterial, 4-band gradient),
  hemisphere + sun light, no real-time shadows (soft blob shadows, wall-foot shading), light fog. Adaptive resolution
  (down to 60% on slow devices; `?fixedres` disables it).
- Characters built in code from smooth shapes (no external assets): child player with big round head, eyes with
  highlights, brows, nose, smile, cheeks, ears, hair, scrubs (chosen colour), trousers, shoes, orange backpack; Nurse Kofi
  (adult, curly hair, badge) behind the counter, waves now and then; Dr. Ada (adult, white coat, bun) patrols. Dark
  outlines (inverted hull). Walking: legs and arms swing, bob; idle breathing.
- Lobby: pastel walls with teal wainscot, white trim and skirting; tiled cream floor; rounded blue reception counter with
  computer and bell, RECEPTION sign; Cardiology (coral, heart sign) and Orthopedics (orange, bone sign) portals with floor
  guide lines; waiting chairs, rug + table with books, plants, windows with sky; department rooms recoloured with
  rounded ECG cart (live screen), X-ray viewer (bone picture), rounded beds.
- Cameras: HIGH behind-left of the player; CLOSE over the right shoulder looking ahead (looks at the player when facing a
  wall). Camera placement = NESv10 line-of-sight code + door posts as blockers + closer/moderately raised fallback before
  rising (raised camera capped at 6 m). Help line fades after the first move or 8 s.
- Files: cartoon-demo.html (new), tests/cartoon-demo-smoke.js (new), _headers (+1 script hash), CURRENT_WORK.md.

NESv12 VERIFICATION (headless Chromium + SwiftShader software WebGL, served with _headers CSP):
- cartoon-demo-smoke 19/19, nes-demo-smoke 24/24, backup-unit 77/77, progress-unit 1055/1055, browser-v151 17/17.
- Browser harness on cartoon-demo.html: 106 rows, 88 PASS, 1 FAIL, 17 notes. The FAIL is a harness constant (it looks for
  the NES green rgb(0,216,0)); keyboard swatch selection verified separately (4th swatch selected, saved #2fbf4a).
  Passing: movement/facing, both cameras, rotation, zoom, pinch, touch joystick, taps after gestures, keyboard-only ECG
  and X-ray, Escape, input isolation, both departments + return, Orthopedics wall, square pixels, phone layouts, no CSP
  violations or errors, main save unchanged.
- Camera sweep 216 frames: analyser 180 OK; by eye ~200 acceptable; ~16 poor (7%): in doorways/tight corners with the
  camera turned into the wall, a steep top-down view where the player is small or behind a door post.
- Performance (software rendering, NOT a phone): 15–25 fps with adaptive resolution, 22–56 draw calls, 108k–175k
  vertices per frame (NES demo: 60 fps, ~5k vertices). Real iPhone NOT tested.
- Evidence: claude/qa-nes-demo-v2, folder qa/cartoon-v12/.

PREVIOUS (NESv10) RECORD FOLLOWS — applies to nes-demo.html:

NESv10 REPAIRS (Claude Code, from QA evidence claude/qa-nes-demo-v2 @ a5ffa28 qa/nes-demo-v8/):
- H2 camera: placeCamera() checks the WHOLE head->camera segment against every wall/obstacle box (segBlock, slab test,
  0.12 m clearance), stops before the FIRST obstruction; if that is closer than 1.3 m it raises the camera (open-top
  rooms), then tries straight above, and as a last resort uses the closest clear spot on the original line (min 0.35 m).
  Door lintels are camera blockers (addCamBlock). Furniture solids now have real heights (desk 1.2, carts 1.9, beds 1.85,
  plant 1.5) so the camera can look over them. Old camClamp removed; pointFree kept.
- NEW-4: Orthopedics outer wall built at R.x2 (was built twice at R.x1, leaving the east side open to the sky).
- NEW-1b: every card button (Next, Back, answers, Finish, Close, X-ray Back) uses bindBtn: click for mouse and keyboard,
  pointerup for touch, 700 ms guard against double activation. Tab is trapped inside an open card (Shift+Tab too).
- NEW-3: HUD buttons hand focus back to the game view after a mouse click or tap, so Space/Enter next to a machine
  means "use" (keyboard activation of a HUD button keeps focus on it).
- Portrait: buffer min width 140 -> 100 (square pixels on every phone), topbar max-width 100%-144px (clear of the
  minimap), portrait use-prompt raised above the hint text.
- _headers: demo script hash updated (all 3 hashes present). tests/nes-demo-smoke.js: '140, 960' token -> '100, 960'.

NESv10 VERIFICATION (actually executed, headless Chromium + SwiftShader, served with _headers CSP):
- nes-demo-smoke 24/24, backup-unit 77/77, progress-unit 1055/1055, browser-v151 17/17. index.html MD5 unchanged.
- Browser harness qa-nes-v8.js: 106 rows, 89 PASS, 0 FAIL, 17 notes (keyboard-only journey: start, swatch, walk,
  rotate, ECG all steps incl. wrong/right answer, Finish, Close; X-ray open/close; phones 390x844, 360x780, 844x390).
- Camera sweep (6 places x 2 cameras x 2 zooms x 9 angles = 216 frames): 216/216 player visible, 0 blank wall,
  0 camera-inside-player (same analyser on ce09478: 142/216, 58 hidden, 16 blank).
- Rendered head width/height 0.84 on desktop, landscape, 390 and 360 portrait (was 0.78 in portrait).
- Orthopedics: holding D now stops at x=7.68 (wall at 8); before: walked out to x=12.1.
- HUD focus: after clicking CAM or ▶ with the mouse, Space/Enter open the ECG (before: toggled camera / rotated).
- Evidence: claude/qa-nes-demo-v2, folder qa/nes-demo-v10/.
- NOT tested: real iPhone, Safari/WebKit, real GPU, real touch hardware, screen readers.
- Minor known: standing exactly under a door lintel with the camera turned along the wall gives a very close view of
  the back of the head; in tight spots the camera may look straight down on the player (top of head visible).


COMPLETED WORK:
- New isolated artifact `nes-demo.html`: NES-inspired 8-bit demo (480x270 WebGL buffer upscaled via CSS `image-rendering:pixelated`, flat vertex-colour MeshBasicMaterial, ~14-colour palette, no shadows/lighting cost). three.js r158 inlined verbatim from index.html so its existing CSP hash is reused; one new demo hash added to `_headers` (all 3 hashes present; main game hash intact).
- Environment: lobby + Cardiology + Orthopedics rooms, both doors open immediately; reception desk + Nurse Kofi; roaming Dr. Ada patrol; animated vital-signs monitor (background activity, pauses cost is trivial at 8 Hz canvas).
- Visible customizable player (shirt colour chosen on start screen, persisted), walk animation, collision slide.
- Two camera modes (HIGH follow / CLOSE rotated), switchable live (C key / CAM button), 360° horizontal rotation (Q/E, buttons, drag), zoom (wheel, +/-, clamped), wall-occlusion clamp on the camera ray. Keyboard + touch joystick + tap-to-interact.
- Minimap (M / MAP button), FPS overlay (F / FPS button) for real-device reporting.
- One learning activity: ECG machine in Cardiology — walk up, E/tap, place 3 sensor stickers, watch animated heartbeat trace with P/QRS/T labels, answer one question, finish; returns to the exact spot. Content mirrors the game's sourced ECG teaching (kidshealth.org/en/kids/heart.html). Progress in separate key `littleDoctors.nesDemo.v1`; main save untouched.
- Test hooks `window.__NES_DEMO__` exposed for Claude's Playwright checks (pos/cam/setCam/start/interact/near/activityDone/closeOverlay/fps).

NESv4 REPAIRS (per claude/qa-nes-demo-v2 @ 4e1ae61 REPORT.md, read-only):
- H1 aspect distortion: fitBuffer() keeps render height 270 and widens the buffer to the screen aspect (clamped 240-960), camera.aspect updated on resize. No letterbox, no squashed portrait.
- H2 camera-in-head near walls: camClamp keeps a 1.2 m minimum distance from the head (raised variant if clamped).
- H3 headless characters: head now uses real materials on all 6 sides (skin sides, hair top, 16px face front).
- H4 walking backwards: playerYaw = atan2(mx, mz) (face toward travel); roamer too.
- H5 ECG waveform: correct P/QRS(up)/T(up) via shared ecgY(); labels at the wave peaks; question text now says "electrical signal that makes the ventricles squeeze"; monitor screen uses the same waveform.
- H6 input isolation: while a card is open, all keys are swallowed except Escape (closes); no movement/E/Space behind the card; overlay has role=dialog + aria-modal + focus on open, focus returns to canvas.
- M1 geometry: door lintels/posts re-oriented, room wainscot + signs moved onto back walls, plant cyl() arg bug (NaN bounding sphere console error) fixed, monitor screen now faces the room, wall top shading added.
- M2 dollhouse: HIGH pitch 0.98->0.66 / dist 8->7.2, CLOSE 0.60->0.42 / 3.7->3.4 (cameras stay near/below ceiling line).
- M3 touch: HUD buttons min 44px, hint moved to top, topbar capped so it never overlaps the minimap.
- M4 advertised controls now exist: Q/E rotate keys, +/- zoom keys, two-pointer pinch zoom (pinch no longer rotates).
- M5 ECG placement is a real task: body SVG with RA/LA/LL spots + a decoy chest spot (wrong tap gives feedback).
- M6 Orthopedics: X-ray viewer is now a second interactable with a sourced info card.
- L1 lost taps: all HUD/activity buttons bound via pointerup (not onclick).
- L3 start view now faces the department doors (camYaw 0).
- L4 partial: viewport allows page zoom, dialog role/aria, Escape, focus management, prefers-reduced-motion pauses walk bob + monitor + trace animation.
- NESv4 additions honored: buffer-width approach for H1; ECG content mirrors index.html MACHINES id:"ecg" on claude/hospital-alternative-v16; __NES_DEMO__ hook names (pos/cam/fps/setCam/start/interact/near/activityDone/closeOverlay) unchanged.

NESv7 REPAIRS (per claude/qa-nes-demo-v2 @ 29d031a qa/nes-demo-v5/REPORT.md, read-only):
- H2 camera through walls: camClamp now picks the FARTHEST FREE point along the head->camera ray (pointFree, 40 samples from the far end); min-distance fallback only moves into a free point or straight up — the camera can no longer cross or end beyond a wall.
- NEW-1 keyboard regression: bindBtn = touch pointerup + click (700ms guard against double-fire); Tab moves focus in cards; Enter/Space activate focused controls (buttons, swatches, sensor spots) and start the demo; movement stays locked while a card is open; Esc closes. Touch path unchanged.
- H1 portrait distortion: fitBuffer min width 240 -> 140; buffer aspect always equals screen aspect (square pixels); portrait FOV 78 when aspect < 0.8.
- NEW-2 electrode: left-leg spot cx 48 -> 72 (patient's anatomical left = viewer's right); arm labels annotated; spots r=12, SVG width 260 (~52 CSS px touch targets).
- M2 CAM HIGH: ceiling plane + hanging light panels removed (open-top 8-bit look), wall-mounted light strips instead; HIGH pitch 0.62/dist 7.0, CLOSE 0.42/3.4 — modes distinct, nothing floats over the player.
- M3 portrait: hint moves to bottom-left above the joystick via portrait media query; topbar capped vs minimap.
- LOW X-ray source: card cites kidshealth.org/en/parents/xrays.html (verified in main index.html) plus kids/bones.html.
- Smoke test extended to 24 checks (pointFree, 140/960 clamp, cx="72", click activation, xrays.html, no user-scalable=no).

WORK IN PROGRESS:
- None. Next milestone (not started, needs Jason): 2 departments x 3 deeper missions, Penny intro, careers.

FILES CHANGED:
- nes-demo.html (new), tests/nes-demo-smoke.js (new), _headers (added demo hash), CURRENT_WORK.md.
- index.html and tests/backup-unit.js, progress-unit.js, browser-v151.js: unchanged.

TEST RESULTS (executed here):
- node tests/nes-demo-smoke.js: 18/18 (structure, all 3 CSP hashes, vm compile, feature tokens incl. fitBuffer/openEcg/openXray/REDUCED, index.html byte size + MD5 unchanged).
- node tests/backup-unit.js: 77/77. node tests/progress-unit.js: 1055/1055 (main game intact).
- NOT TESTED here: browser rendering, WebGL, touch, gameplay, fps — no Playwright/browser in this sandbox. tests/browser-v151.js also not runnable here. Claude's QA (66 harness rows on 83beacc) is NOT re-run by me; NESv5 retest belongs to Claude on the new commit. Screenshots: NOT produced here.

KNOWN PROBLEMS:
- Performance unmeasured (no GPU/browser here); fps overlay included for Jason's iPhone test. Low-res 480x270 + flat materials should be cheap, but verify on iPhone Safari.
- Exact remaining usage not visible in this session (usage-limits tool errors; observability API 403 Enterprise-only) — checkpoints pushed proactively per HANDOFFv4 rule 6.
- Demo opens from file:// or any static server; the host's _headers CSP applies only when served by the host — all 3 script hashes are listed, so both index.html and nes-demo.html run under it.

PROTECTED WORK:
- index.html (all 36 cases, saves, CSP) untouched — smoke test asserts size+MD5. No merge/deploy/publish without Jason.

EXACT NEXT STEPS:
1. Claude (NESv8 retest): on the NEW commit of vibe/nes-demo-c3452c run the 4 suites (nes-demo-smoke, backup-unit, progress-unit, browser-v151) + qa-nes-v5.js harness; verify H2 (camera near every wall/corner, both modes), NEW-1 (keyboard-only start + ECG + X-ray), H1 portrait square pixels, NEW-2 electrode side, M2 HIGH view, M3 portrait HUD; screenshots of both camera modes in portrait + landscape.
2. Jason's first real iPhone playtest: `python3 -m http.server 8000` in the repo root on a computer; iPhone Safari on the same Wi-Fi opens `http://<computer-ip>:8000/nes-demo.html` (landscape AND portrait); turn the FPS overlay on (F). No publish/deploy without Jason's authorization.
3. If approved after retest: 2-department x 3-mission milestone on a new branch off main (reuse nes-demo.html shell + CASES content + generic interactables list — already started here via the interactables array).
