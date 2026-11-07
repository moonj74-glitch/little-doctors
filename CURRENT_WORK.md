# CURRENT_WORK.md — Little Doctors

PROJECT: Little Doctors — NES tech demo (LD NESv1) alongside the unchanged v1.6 game
REPOSITORY: moonj74-glitch/little-doctors (private)
CURRENT VERSION: main v1.6 @ e53df87 (index.html untouched, MD5 34077cf60a8c1626d8a2fc87e0fc8444) + nes-demo.html
ACTIVE BRANCH: vibe/nes-demo-c3452c
LATEST PUSHED COMMIT: (set at push time; base main @ e53df874086af227e614b8183922b4013e311145)
CURRENT PROGRAMMER: Mistral Vibe Code (model mistral-large-4-0)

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
