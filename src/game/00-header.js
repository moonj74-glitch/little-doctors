/* Little Doctors — cartoon 3D lobby preview (LD NESv12, Claude Code), built on the tested NES demo (claude/nes-demo-playtest-v10 @ 8bfbd14).
   v13 polish (VG AUTONOMYv1, Claude Code): smoothed spring-arm camera that never ends up behind a wall, continuous rotation,
   tap-vs-drag on the 3D view, joystick dead zone, smooth turning and stride-synced walking, corner/door-post assist,
   Dr. Ada's patrol clear of the counter (she stops for the player), name tags hidden by walls, quieter prompt.
   v14 reconciliation (LD NESv14, Claude Code): base = v13 build B (claude/cartoon-polish-v13-s2 @ fcb094b) plus, from build A
   (claude/cartoon-polish-v13 @ c90de1f): no z-fighting of floor shadows, a ring marking a usable machine, no MSAA on
   high-density screens, eased camera height/distance/zoom/mode changes; and camera framing repairs (see CURRENT_WORK.md).
   Same movement, collision, cameras, cards and controls; new cartoon art, characters, lighting and full-resolution rendering.
   (Previous header:) Little Doctors — NES demo (Vibe build, LD NESv1 + NESv4 repairs). Isolated tech demo; index.html untouched.
   Low-res 3D buffer (height 270, width matched to screen aspect) upscaled with nearest-neighbour = 8-bit look.
   Flat colours, no shadows, no textures. */
(function(){
"use strict";
var T = window.THREE;

