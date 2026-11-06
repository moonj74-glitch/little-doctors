# CURRENT_WORK — Little Doctors (checkpoint)

- Project repo: moonj74-glitch/little-doctors
- Branch: vibe/ghc-handoff-c3452c (base: main @ e53df874086af227e614b8183922b4013e311145)
- Game file: index.html, GAME_VERSION v1.6, MD5 34077cf60a8c1626d8a2fc87e0fc8444 (matches build receipt and the uploaded zip)

## Completed
- GitHub connection verified from Vibe: Mistral GitHub App installation 179408584 on moonj74-glitch; private repo readable/writable (permissions pull/push true).
- Repo cloned; main == claude/little-doctors-v1.6 @ e53df874, so v1.6 is already merged into main. Older v1.5.1 base b38a588 lives on claude/little-doctors-v1.5.1-reconcile.
- Full read-only review of v1.6 completed (see PR description): 3D world is flat vertex-color Lambert with fake blob shadows and one directional light; machines (X-ray, ECG/EEG, ultrasound, otoscope) exist only as 2D SVG pictures and drag-tool steps; disclaimer text says ages 7-12 while the target audience is 11-15.
- GHC HANDOFFv3 saved verbatim as GHC-HANDOFF.md on this branch.

## Unfinished
- No game development has started; HANDOFFv3 rule 10 does not authorize starting it. Planned improvements when Jason approves scope, in priority order:
  1. Graphics upgrade: MeshStandardMaterial + canvas texture atlas, real (small) shadow map, emissive ceiling light panels, richer room props — keeping the merged-mesh single-draw-call perf model.
  2. Physical 3D machines per room (X-ray gantry, ECG monitor with scrolling CanvasTexture waveform, ultrasound cart, otoscope mount) wired as interactables that open the case lab/procedure steps.
  3. Retarget tone/content from 7-12 to 11-15 (disclaimer text, distractor options, career info from TEAM_ROLES).
  4. Progression: shift queue across rooms, star ratings, fact-book spaced repetition.
- GHC HANDOFFv2 full text was never delivered to this session (only its header); v3 says it extends v2. Jason may add the v2 body to GHC-HANDOFF.md.

## Tests
- Repo suites present: tests/backup-unit.js, tests/progress-unit.js, tests/browser-v151.js, tests/fixtures/legacy-save.json.
- Not run in this session. Prior build receipt claims (headless Chromium only): regression 120/120, v1.1 60/60, v1.1.1 63/63, v1.5 168/168, v1.6 new checks 41/41, backup-unit 77, progress-unit 1055, browser-v151 17/17.

## Known problems
- Live public link still served v1.0 at the time of the v1.6 receipt; main now holds v1.6, so publishing is a separate decision for Jason.
- All testing was Chromium-only; no real Safari/WebKit, device, or screen-reader pass (receipt references PLAYTEST-CHECKLIST.md, not present in the repo).
- Exact remaining usage is unavailable inside this Vibe session (the usage-limits tool errors), so per HANDOFFv3 rule 6, checkpoints are pushed at milestones rather than at a 2% threshold.

## Instructions for the next programmer
1. Read GHC-HANDOFF.md first; apply it only to this project.
2. git fetch origin and base your work on the latest accepted main (currently e53df874); use a separate feature branch.
3. Do not change CASES content, step order, or save fields: saves from v1.0-v1.6 must keep loading.
4. Run tests/backup-unit.js, tests/progress-unit.js, tests/browser-v151.js after any change; do a real-device and screen-reader pass before any publish.
5. Wait for Jason's explicit scope approval before modifying game code.
