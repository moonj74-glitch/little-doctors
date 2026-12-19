// ---------- update loop ----------
var clockT = 0, lastT = 0;
function update(dt){
  clockT += dt;
  if(!overlayOpen()){
    var rot = (keys.KeyQ?1:0) - (keys.KeyE?1:0);          // v13: after a short hold, Q/E keep turning smoothly
    if(rot){ rotHold += dt; if(rotHold > 0.18) camYaw += rot*2.0*dt; } else rotHold = 0;
    var ix = (keys.KeyD?1:0)-(keys.KeyA?1:0)+(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0)+joy.x;
    var iz = (keys.KeyS?1:0)-(keys.KeyW?1:0)+(keys.ArrowDown?1:0)-(keys.ArrowUp?1:0)+joy.y;
    var len=Math.hypot(ix,iz), mx = 0, mz = 0, go = false;
    if(len>0.01){
      if(walkTo) stopWalk();                            // v18: the stick and the keys take over from a tapped walk
      if(!hintGone) hideHint();
      if(len>1){ ix/=len; iz/=len; }
      var fx=-Math.sin(camYaw), fz=-Math.cos(camYaw);   // camera forward on the ground
      var rx=-fz, rz=fx;
      mx = fx*-iz + rx*ix; mz = fz*-iz + rz*ix; go = true;
    } else if(walkTo){                                  // v18: walking to where the player tapped
      var wp = walkTo.pts[0], wdx = wp.x - playerPos.x, wdz = wp.z - playerPos.z, wd = Math.hypot(wdx, wdz), last = walkTo.pts.length === 1;
      if(wd < (last ? 0.1 : 0.3)){ walkTo.pts.shift(); if(!walkTo.pts.length){ var wthen = walkTo.then; stopWalk(); if(wthen) wthen(); } }
      else { mx = wdx; mz = wdz; go = true; len = last ? Math.min(1, 0.35 + wd/0.9) : 1; }
    }
    speedNow += ((go ? Math.min(1, len) : 0) - speedNow) * ease(REDUCED ? 60 : 12, dt);   // v13: ease in and out of walking
    if(go){
      var ml = Math.hypot(mx, mz) || 1;
      var sp=3.2*dt*Math.max(speedNow, 0.25);
      if(walkTo && walkTo.pts.length === 1) sp = Math.min(sp, Math.hypot(walkTo.pts[0].x - playerPos.x, walkTo.pts[0].z - playerPos.z));
      var moved = tryMove(mx/ml*sp, mz/ml*sp);         // speedNow already carries the joystick's tilt
      if(walkTo && moved < sp*0.25){                    // someone is in the way: step round them, keeping to one side
        var sd0 = walkTo.side || 1, ux0 = mx/ml, uz0 = mz/ml;
        [sd0*0.9, -sd0*0.9, sd0*1.5, -sd0*1.5].some(function(a){ var ca = Math.cos(a), sa = Math.sin(a), m2 = tryMove((ux0*ca - uz0*sa)*sp, (ux0*sa + uz0*ca)*sp);
          if(m2 > sp*0.5){ walkTo.side = a > 0 ? 1 : -1; moved = m2; return true; } return false; });
      }
      if(walkTo){ walkTo.stuck = moved < sp*0.25 ? walkTo.stuck + dt : 0; if(walkTo.stuck > 0.8) stopWalk(); }   // really blocked: stop politely
      targetYaw = Math.atan2(mx, mz);                   // H4: face (+z) toward travel
      var sBefore = Math.floor(stride / Math.PI);
      stride += moved * 3.1;                            // v13: legs keep step with the ground (no sliding feet)
      if(Math.floor(stride / Math.PI) !== sBefore) AUDIO.sfx("step");
    }
    playerYaw += angDiff(playerYaw, targetYaw) * (REDUCED ? 1 : ease(14, dt));   // v13: turn smoothly
    if(!REDUCED){ if(speedNow > 0.05) walkAnimPerson(player, stride, Math.min(1, speedNow*1.2)); else idleAnim(); }
  }
  if(walkTo && overlayOpen()) stopWalk();
  if(walkMark && walkMark.visible){ walkMark.userData.t += dt; var wms = 1 + (REDUCED ? 0 : Math.sin(walkMark.userData.t*7)*0.12); walkMark.scale.set(wms, wms, wms); }
  player.group.position.x = playerPos.x; player.group.position.z = playerPos.z;
  if(REDUCED) player.group.position.y = 0;
  player.group.rotation.y = playerYaw;
  if(!STAGE.isOn() && !LIFE.stepAda(dt)){   // v15: Dr. Ada patrols unless she is seeing a patient (v18: the day pauses during a staged lesson)
  // roamer patrol in the lobby (v13: walks round the counter, not through it; steps round the player and waves)
  var prevD = roamerD; roamerD += LIFE.talkingTo("ada") ? 0 : dt*1.3;   // v16: she stops to talk
  var base = patrolAt(roamerD), ahead = patrolAt(roamerD + 0.25);
  var pdx = ahead.x - base.x, pdz = ahead.z - base.z, pl = Math.hypot(pdx, pdz) || 1; pdx /= pl; pdz /= pl;
  var nxp = -pdz, nzp = pdx, opx = playerPos.x - base.x, opz = playerPos.z - base.z;
  var lat = opx*nxp + opz*nzp, lon = opx*pdx + opz*pdz, want = 0;
  if(Math.abs(lon) < 1.5 && Math.abs(lat) < 0.85){
    want = (lat > 0 ? -1 : 1) * (0.85 - Math.abs(lat));
    if(blockedStatic(base.x + nxp*want, base.z + nzp*want, 0.3)){ want = (lat > 0 ? 1 : -1) * (0.85 + Math.abs(lat)); if(blockedStatic(base.x + nxp*want, base.z + nzp*want, 0.3)) want = 0; }
  }
  if(!LIFE.talkingTo("ada")) roamerOff += (want - roamerOff) * (REDUCED ? 1 : ease(5, dt));   // v16: she stands still while you talk
  var rp = {x: base.x + nxp*roamerOff, z: base.z + nzp*roamerOff};
  var ryaw = LIFE.talkingTo("ada") ? Math.atan2(playerPos.x - base.x, playerPos.z - base.z) : Math.atan2(pdx, pdz);
  roamerStride += (roamerD - prevD) * 3.1;
  roamer.group.position.set(rp.x, 0, rp.z);
  roamerYaw += angDiff(roamerYaw, ryaw) * (REDUCED ? 1 : ease(7, dt));
  roamer.group.rotation.y = roamerYaw;
  var greet = Math.hypot(playerPos.x - rp.x, playerPos.z - rp.z) < 1.8;
  if(!REDUCED){
    walkAnimPerson(roamer, roamerStride, 1);
    roamer.armR.rotation.z += ((greet ? 0.9 + Math.max(0, Math.sin(clockT*6))*0.7 : 0) - roamer.armR.rotation.z) * ease(8, dt);   // a wave as she passes
  }
  }
  if(!STAGE.isOn()) LIFE.update(dt);
  blinkAll(dt);
  hudTick(dt);
  // receptionist idle
  receptionist.head.rotation.y = REDUCED ? 0 : Math.sin(clockT*0.8)*0.35;
  var wave = REDUCED ? 0 : Math.max(0, Math.sin(clockT*0.6) - 0.6) * 2.5;          // a friendly wave every ~10 s
  receptionist.armR.rotation.z = wave * 2.4; receptionist.armR.rotation.x = -wave * 0.3;
  receptionist.armR.children[0].rotation.y = 0;
  // monitor animation at ~8 Hz (paused with reduced motion)
  if(!REDUCED && Math.floor(clockT*8) !== Math.floor((clockT-dt)*8)) drawMonitor(clockT);
  // camera: HIGH follow / CLOSE rotated, both low enough to read as rooms (M2)
  camYawView += angDiff(camYawView, camYaw) * (camSnap || REDUCED ? 1 : ease(12, dt));   // v13: rotation glides
  var head = new T.Vector3(playerPos.x, 1.45, playerPos.z);
  var kv = camSnap || REDUCED ? 1 : ease(8, dt);
  viewP.pitch += ((camMode==="high" ? 0.6 : 0.3) - viewP.pitch) * kv;      // HIGH: elevated follow; CLOSE: over the shoulder
  viewP.dist += ((camMode==="high" ? 7.0 : 3.0) - viewP.dist) * kv;
  viewP.side += ((camMode==="high" ? -0.9 : 0.55) - viewP.side) * kv;
  viewP.zoom += (zoom - viewP.zoom) * kv;
  var pitch = viewP.pitch, dist = viewP.dist * viewP.zoom;
  // NESv12: shift the camera sideways (HIGH: to the player's left; CLOSE: over the right shoulder), only when that
  // sideways step is itself clear; then the tested line-of-sight placement (NESv10) from that anchor.
  var rx = Math.cos(camYawView), rz = -Math.sin(camYawView), side = viewP.side;
  var anchor = {x: head.x + rx*side, y: head.y, z: head.z + rz*side};
  if(!CUTAWAY && segBlock(head, anchor, CAM_CLR) !== Infinity) anchor = head;
  var ideal = camPoint(anchor, camYawView, pitch, dist);
  seeHead = anchor === head ? null : head;                        // v14: spots must see the real player too
  var cp = CUTAWAY ? ideal : placeCamera(anchor, camYawView, pitch, dist, camSnap ? null : camPos);   // v18: walls turn see-through instead
  seeHead = null;
  var free = Math.hypot(cp.x-ideal.x, cp.y-ideal.y, cp.z-ideal.z) < 1e-3;
  var fx2=-Math.sin(camYawView), fz2=-Math.cos(camYawView), ahead2 = {x: head.x + fx2*1.6 + rx*0.25, y: 1.15, z: head.z + fz2*1.6 + rz*0.25};
  // look ahead over the shoulder only when the space ahead is open; facing a wall up close, look at the player instead
  var lk = (viewP.side > 0 && free && segBlock(head, ahead2, 0.05) === Infinity) ? ahead2 : {x: head.x, y: head.y-0.25, z: head.z};
  // v13 spring arm: ease toward the placed camera, but snap whenever the eased spot would not see the player
  // (so the view never passes behind a wall), and on the first frame / after a camera change.
  if(!camPos || camSnap || REDUCED){ camPos = new T.Vector3(cp.x, cp.y, cp.z); camLook = new T.Vector3(lk.x, lk.y, lk.z); }
  else if(CUTAWAY){                                   // v18: a plain spring arm; no wall can come between
    var kc = ease(9, dt), klc = ease(7, dt);
    camPos.set(camPos.x + (cp.x-camPos.x)*kc, camPos.y + (cp.y-camPos.y)*kc, camPos.z + (cp.z-camPos.z)*kc);
    camLook.set(camLook.x + (lk.x-camLook.x)*klc, camLook.y + (lk.y-camLook.y)*klc, camLook.z + (lk.z-camLook.z)*klc);
  }
  else {
    var k = ease(9, dt), nx = camPos.x + (cp.x-camPos.x)*k, ny = camPos.y + (cp.y-camPos.y)*k, nz = camPos.z + (cp.z-camPos.z)*k;
    var tb = segBlock(head, {x:nx, y:ny, z:nz}, 0.05);
    if(tb === Infinity && pointFree(nx, ny, nz)) camPos.set(nx, ny, nz);
    else {
      // pull in along the current line of sight (no teleport) when that still leaves room; otherwise jump to the safe spot
      var f = tb === Infinity ? 0 : tb*0.85, px = head.x + (nx-head.x)*f, py = head.y + (ny-head.y)*f, pz = head.z + (nz-head.z)*f;
      if(f > 0 && Math.hypot(px-head.x, py-head.y, pz-head.z) >= 1.1 && pointFree(px, py, pz)) camPos.set(px, py, pz); else camPos.set(cp.x, cp.y, cp.z);
    }
    var kl = ease(7, dt);
    camLook.set(camLook.x + (lk.x-camLook.x)*kl, camLook.y + (lk.y-camLook.y)*kl, camLook.z + (lk.z-camLook.z)*kl);
  }
  camSnap = false;
  camera.position.copy(camPos);
  camera.lookAt(camLook.x, camLook.y, camLook.z);
  sizeTags();
  // v18: the hole in the walls follows the line from the camera to the player's chest
  CUT.a.value.copy(camera.position); CUT.b.value.set(playerPos.x, 0.95, playerPos.z);
  CUT.end.value = Math.max(0, 1 - 0.24/Math.max(0.5, camera.position.distanceTo(CUT.b.value))); CUT.r.value = CUTAWAY ? 1.45 : 0; CUT.near.value = camera.position.distanceTo(CUT.b.value)*0.55;   // stops just short of the player, so a wall behind them stays
  SPEAK.tick(dt);                                     // v19
  nextTick(dt);                                       // v19: the Next chip
  CUT.p.value = CUTAWAY && started ? 1 : 0;          // v19 (a staged lesson turns it off below)
  STAGE.update(dt);                                   // v18: a staged lesson takes the camera (and gives it back smoothly)
  if(!started) startShot(dt);
  // interaction prompt
  var tgt = STAGE.isOn() ? null : nearUse();
  var ptxt = tgt ? (tgt.person ? "\uD83D\uDCAC " + tgt.label : (tgt.task ? "\u2B50 " : tgt.id==="lift" ? "\u2195\uFE0F " : tgt.id==="dir" ? "\uD83D\uDCCD " : tgt.id==="board" ? "\uD83D\uDCCB " : "\u25B6\uFE0F ") + tgt.label) : "";
  interactables.forEach(function(it){
    if(!it.ring) return;
    var m = it.ring.material, on = it === tgt;
    m.opacity += ((on ? 0.85 : 0) - m.opacity) * (REDUCED ? 1 : ease(8, dt));
    var pul = REDUCED ? 1 : 1 + Math.sin(clockT*4)*0.06;
    it.ring.scale.set(pul, pul, pul); it.ring.visible = m.opacity > 0.02;
  });
  if(ptxt !== lastPrompt){                              // v13: only touch the live region when the text changes
    lastPrompt = ptxt; el.prompt.style.display = tgt ? "block" : "none"; el.promptT.textContent = ptxt;
  }
  if(solidsAll && floorOf(playerPos.x) !== curFloor) showFloor(floorOf(playerPos.x));   // v17
  if(mapOn) drawMap();
}
var startRect = null, startRectT = 0;
function startShot(dt){                               // v18: before Start, the camera looks at your doctor
  var W = window.innerWidth, H = window.innerHeight, d = W/H < 0.8 ? 3.9 : 2.8;
  player.group.rotation.y = REDUCED ? 0.25 : 0.25 + Math.sin(clockT*0.7)*0.55;
  if(!REDUCED){ player.body.scale.y = 1 + Math.sin(clockT*2.2)*0.012; }
  camera.position.set(playerPos.x + 0.5, 1.5, playerPos.z + d); camera.lookAt(playerPos.x, 0.98, playerPos.z);
  if(!startRect || (startRectT -= dt) < 0){ startRectT = 0.3; startRect = el.start.querySelector(".panel").getBoundingClientRect(); }
  if(startRect.width < W*0.7) camera.setViewOffset(W, H, (W - startRect.left)/2, 0, W, H); else camera.setViewOffset(W, H, 0, (H - startRect.top)/2, W, H);
  CUT.a.value.copy(camera.position); CUT.near.value = 0.5;
}
var lastPrompt = null;
// v13: Dr. Ada's loop runs in front of the reception counter (z 7.1) instead of through it; walked at a steady speed.
var PATROL = [[-6,2],[-6,5.2],[2.2,5.2],[2.2,2]], PATROL_LEN = 0;   // v15: clear of the reception queue and the entrance
(function(){ for(var i=0;i<4;i++){ var a=PATROL[i], b=PATROL[(i+1)%4]; PATROL_LEN += Math.hypot(b[0]-a[0], b[1]-a[1]); } })();
function patrolAt(d){
  d = ((d % PATROL_LEN) + PATROL_LEN) % PATROL_LEN;
  for(var i=0;i<4;i++){
    var a=PATROL[i], b=PATROL[(i+1)%4], L=Math.hypot(b[0]-a[0], b[1]-a[1]);
    if(d <= L){ var f=d/L; return {x:a[0]+(b[0]-a[0])*f, z:a[1]+(b[1]-a[1])*f}; }
    d -= L;
  }
  return {x:PATROL[0][0], z:PATROL[0][1]};
}
function patrol(t){
  var pts=[[-6,2],[-6,8.5],[6,8.5],[6,2]], per=8, seg=Math.floor((t%per)/(per/4))%4, f=((t%per)/(per/4))%1;
  var a=pts[seg], b=pts[(seg+1)%4];
  return {x:a[0]+(b[0]-a[0])*f, z:a[1]+(b[1]-a[1])*f};
}
// v13: the walk cycle follows the distance walked (phase) and fades in/out with speed (amp)
function walkAnimPerson(p, phase, amp){
  var s=Math.sin(phase), a = amp===undefined ? 1 : amp;
  p.legL.rotation.x=s*0.6*a; p.legR.rotation.x=-s*0.6*a;
  p.armL.rotation.x=-s*0.55*a; p.armR.rotation.x=s*0.55*a;
  p.group.position.y=Math.abs(Math.cos(phase))*0.04*a;
  p.head.rotation.z=Math.sin(phase*0.5)*0.04*a;
  p.body.scale.y = 1;
}
function idleAnim(){
  ["legL","legR","armL","armR"].forEach(function(k){ player[k].rotation.x*=0.8; });
  player.group.position.y*=0.8;
  player.head.rotation.z*=0.8;
  player.body.scale.y = 1 + (REDUCED ? 0 : Math.sin(clockT*2.2)*0.012);   // breathing
}
function nearTarget(){                                // v18: a patient who needs help comes before a machine or board in reach
  var hit = null;
  for(var i=0;i<interactables.length;i++){
    var t=interactables[i];
    if(Math.hypot(playerPos.x-t.x, playerPos.z-t.z) < t.range){ if(t.task) return t; if(!hit) hit = t; }
  }
  return hit;
}
function nearUse(){                                  // v16: a machine/task you stand at, else the nearest person you could talk to
  var t = nearTarget(); if(t) return t;
  if(LIFE.talking()) return null;
  var p = LIFE.nearPerson(); return p ? {person: p.n, label: "Talk to " + LIFE.whoName(p.n)} : null;
}

