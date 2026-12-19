// ---------- input ----------
var lastTouchUp = 0;
function bindBtn(b, fn, hud){
  // L1: touch uses pointerup (taps right after a gesture still register);
  // NEW-1: mouse and keyboard (Enter/Space on a focused button) use click — guarded so touch never double-fires.
  b.addEventListener("pointerup", function(e){
    if(e.pointerType==="touch"){ lastTouchUp = Date.now(); e.preventDefault(); if(!b.disabled) fn(); if(hud && canvas) canvas.focus(); }
  });
  b.addEventListener("click", function(e){
    if(Date.now()-lastTouchUp < 700) return;
    if(!b.disabled) fn();
    // NESv10 NEW-3: after a mouse click on a HUD button, give focus back to the game view so a later Space/Enter
    // means "use" instead of pressing that button again. Keyboard activation (detail 0) keeps focus on the button.
    if(hud && e.detail > 0 && canvas) canvas.focus();
  });
}
var started = false;                                 // v18: nothing in the hospital answers the keys or taps until Start
function overlayOpen(){ return !started || el.overlay.style.display==="flex" || (typeof LESSON !== "undefined" && LESSON.isOpen()); }
function bindInput(){
  window.addEventListener("keydown", function(e){
    if(e.target && e.target.tagName === "INPUT" && e.target.type === "text"){ if(e.code === "Enter" && !started){ el.bStart.click(); e.preventDefault(); } return; }   // v18: typing a name is just typing
    if(el.start.style.display!=="none" && (e.code==="Enter"||e.code==="Space") && document.activeElement===document.body){ el.bStart.click(); e.preventDefault(); return; }
    if(overlayOpen()){                                   // H6: input isolated while a card is open
      if(e.code==="Escape"){ if(LESSON.isOpen()) LESSON.close(); else hideCard(); e.preventDefault(); return; }
      if(e.code==="Tab"){                                // NESv10: Tab cycles inside the open card (focus trap)
        var f=[].filter.call((!started ? el.start : LESSON.isOpen() ? LESSON.box() : el.card).querySelectorAll("button, [tabindex], input, summary"), function(n){ return !n.disabled && n.getAttribute("tabindex")!=="-1" && n.getClientRects().length > 0; });
        if(f.length){ var i=f.indexOf(document.activeElement), nx = e.shiftKey ? (i<=0 ? f.length-1 : i-1) : (i<0 || i===f.length-1 ? 0 : i+1); f[nx].focus(); }
        e.preventDefault(); return;
      }
      var ae0=document.activeElement;
      if((e.code==="Enter"||e.code==="Space") && ae0 && ae0!==document.body && ae0!==canvas) return; // let the focused control activate
      if(ae0 && ae0.tagName==="INPUT") return;           // v16: a slider in a card keeps its arrow/Home/End keys
      e.preventDefault();
      return;
    }
    keys[e.code]=true;
    var ae=document.activeElement;
    var onControl = ae && ae!==document.body && ae!==canvas && (ae.tagName==="BUTTON" || ae.getAttribute("role")==="button");
    if((e.code==="Enter"||e.code==="Space") && onControl) return;   // NEW-1: focused control activates itself
    if(e.code==="KeyC") toggleCam();
    if(e.code==="KeyQ" && !e.repeat) camYaw += 0.12;    // M4: a tap turns one step; v13: holding glides (update)
    if(e.code==="KeyE" && !e.repeat) camYaw -= 0.12;
    if(e.code==="Equal"||e.code==="NumpadAdd") zoom=clamp(zoom*0.92,0.55,1.7);   // M4: +/- zoom keys
    if(e.code==="Minus"||e.code==="NumpadSubtract") zoom=clamp(zoom*1.09,0.55,1.7);
    if(e.code==="KeyM") toggleMap();
    if(e.code==="KeyF") toggleFps();
    if((e.code==="Space"||e.code==="Enter") && nearUse()) tryInteract();      // use (v16: or talk)
    if(LIFE.talking() && /^Digit[1-4]$/.test(e.code)){ LIFE.talkPick(+e.code.slice(5) - 1); e.preventDefault(); }
    if(e.code==="Escape" && LIFE.talking()){ LIFE.talkClose(); e.preventDefault(); }
    if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].indexOf(e.code)>=0) e.preventDefault();
    if(e.code==="Space") e.preventDefault();
  });
  window.addEventListener("keyup", function(e){ if(e.target && e.target.tagName === "INPUT" && e.target.type === "text") return; keys[e.code]=false; });
  // v13: a key released while the page is in the background never reaches us, so forget held keys on blur
  function releaseAll(){ keys = {}; joy.x = joy.y = 0; joy.id = null; if(el.stick){ el.stick.style.left = "50%"; el.stick.style.top = "50%"; } }
  window.addEventListener("blur", releaseAll);
  document.addEventListener("visibilitychange", function(){ if(document.hidden) releaseAll(); });
  // drag rotate (single pointer) + pinch zoom (two pointers) on the 3D canvas
  var pts = {};
  var tap = null;   // v13: a tap = one finger/mouse, little movement, short press
  canvas.addEventListener("pointerdown", function(e){
    pts[e.pointerId] = {x:e.clientX, y:e.clientY};
    try{ canvas.setPointerCapture(e.pointerId); }catch(er){}
    tap = Object.keys(pts).length===1 ? {id:e.pointerId, x:e.clientX, y:e.clientY, t:performance.now()} : null;
  });
  canvas.addEventListener("pointermove", function(e){
    if(!pts[e.pointerId]) return;
    var ids = Object.keys(pts);
    if(ids.length===2){                                  // M4: pinch zoom instead of rotating
      tap = null;
      var a=pts[ids[0]], b=pts[ids[1]];
      var d0=Math.hypot(a.x-b.x, a.y-b.y);
      pts[e.pointerId]={x:e.clientX,y:e.clientY};
      var d1=Math.hypot(pts[ids[0]].x-pts[ids[1]].x, pts[ids[0]].y-pts[ids[1]].y);
      if(d0>0) zoom=clamp(zoom*d1/d0, 0.55, 1.7);
    } else {
      if(tap && Math.hypot(e.clientX-tap.x, e.clientY-tap.y) >= 12) tap = null;
      camYaw -= (e.clientX - pts[e.pointerId].x)*0.012;
      pts[e.pointerId]={x:e.clientX,y:e.clientY};
    }
  });
  function pEnd(e){ delete pts[e.pointerId]; if(e.type==="pointercancel") tap = null; }
  canvas.addEventListener("pointerup", function(e){
    var t = tap; tap = null;
    if(t && t.id===e.pointerId && Math.hypot(e.clientX-t.x, e.clientY-t.y) < 12 && performance.now()-t.t < 450 && !overlayOpen()){
      var r = canvas.getBoundingClientRect(), sx = e.clientX - r.left, sy = e.clientY - r.top, hit = LIFE.personAt(sx, sy, r.width, r.height);   // v16
      if(hit && !nearTarget()){ var dd = Math.hypot(playerPos.x - hit.x, playerPos.z - hit.z); if(dd < hit.r + 0.4) LIFE.talkOpen(hit.n); else walkToPerson(hit); }   // v18: walk over and say hello
      else { var thing = thingAt(sx, sy, r.width, r.height), nt = nearTarget();
        if(nt && (!thing || thing === nt)) tryInteract();
        else if(thing) walkToThing(thing);
        else { var gp = tapGround(sx, sy, r.width, r.height); if(gp && planWalk(gp.x, gp.z)){} else if(nearUse()) tryInteract(); } }
    }
    pEnd(e);
  });
  canvas.addEventListener("pointercancel", pEnd);
  canvas.addEventListener("wheel", function(e){ e.preventDefault(); zoom=clamp(zoom*(e.deltaY>0?1.1:0.9), 0.55, 1.7); }, {passive:false});
  // joystick
  var joyEl=el.joy, stick=el.stick;
  function joyMove(e){
    var r=joyEl.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2;
    var dx=e.clientX-cx, dy=e.clientY-cy, max=r.width/2;
    var d=Math.hypot(dx,dy)||1, k=Math.min(1, d/max);
    var kk = k < 0.14 ? 0 : (k - 0.14) / 0.86;          // v13: dead zone, then the full range
    joy.x=(dx/d)*kk; joy.y=(dy/d)*kk;
    stick.style.left=(50+(dx/d)*k*38)+"%"; stick.style.top=(50+(dy/d)*k*38)+"%";
  }
  joyEl.addEventListener("pointerdown", function(e){ joy.id=e.pointerId; try{ joyEl.setPointerCapture(e.pointerId); }catch(er){} joyMove(e); });
  joyEl.addEventListener("pointermove", function(e){ if(e.pointerId===joy.id) joyMove(e); });
  function joyEnd(e){ if(e.pointerId===joy.id){ joy.id=null; joy.x=joy.y=0; stick.style.left="50%"; stick.style.top="50%"; } }
  joyEl.addEventListener("pointerup", joyEnd); joyEl.addEventListener("pointercancel", joyEnd);
  // HUD buttons
  bindBtn(el.bCam, function(){ toggleCam(); }, true);
  bindBtn(el.bDir, function(){ if(!overlayOpen()) openDirectory(); }, true);   // v17
  // v16: the prompt itself is a button on touch screens.
  // v18: a touch that ends on another button (one that closes a card, say) is followed by the browser's own click at the
  // same spot; if the action button is under the finger by then, that click would open the card straight back up.
  // So a click on the action button is ignored when a touch has just ended on something else at that very spot.
  var touchEnd = {t: 0, x: 0, y: 0};
  document.addEventListener("pointerup", function(e){
    if(e.pointerType !== "touch") return;
    if(el.prompt.contains(e.target)) touchEnd.t = 0;      // a real tap on the action button itself always counts
    else { touchEnd.t = Date.now(); touchEnd.x = e.clientX; touchEnd.y = e.clientY; }
  }, true);
  el.prompt.addEventListener("click", function(e){
    if(Date.now() - touchEnd.t < 700 && Math.abs(e.clientX - touchEnd.x) < 24 && Math.abs(e.clientY - touchEnd.y) < 24) return;
    if(!overlayOpen() && nearUse()) tryInteract(); });
  bindBtn(el.bRotL, function(){ camYaw += 0.35; }, true);
  bindBtn(el.bRotR, function(){ camYaw -= 0.35; }, true);
  bindBtn(el.bZoomIn, function(){ zoom=clamp(zoom*0.88,0.55,1.7); }, true);
  bindBtn(el.bZoomOut, function(){ zoom=clamp(zoom*1.14,0.55,1.7); }, true);
  bindBtn(el.bMap, toggleMap, true);
  bindBtn(el.bFps, toggleFps, true);
  bindBtn(el.bSound, function(){ var open = el.soundPanel.style.display !== "flex"; el.soundPanel.style.display = open ? "flex" : "none"; el.bSound.setAttribute("aria-expanded", open); if(open) AUDIO.start(); syncSound(); });
  bindBtn(el.bRoom, function(){ var s = loadDemoSave(); s.roomLessons = s.roomLessons === false; saveDemoSave(s); syncSound(); });   // v23: off = every lesson in the panel
  bindBtn(el.bRead, function(){ SPEAK.set(!SPEAK.isOn()); syncSound(); LESSON.syncRead(); if(SPEAK.isOn()) SPEAK.say("I will read the words out loud."); });
  bindBtn(el.bBackup, function(){ backupDownload(); });
  bindBtn(el.bRestore, function(){ el.fRestore.value = ""; el.fRestore.click(); });
  el.fRestore.addEventListener("change", function(){ var f = el.fRestore.files && el.fRestore.files[0]; if(!f) return;
    if(f.size > 200000){ el.bkMsg.textContent = "That file is too big to be a backup. Your progress has not been changed."; return; }
    var rd = new FileReader(); rd.onerror = function(){ el.bkMsg.textContent = "That file could not be read. Your progress has not been changed."; };
    rd.onload = function(){ backupOffer(String(rd.result || "")); }; rd.readAsText(f); });
  bindBtn(el.setClose, function(){ el.soundPanel.style.display = "none"; el.bSound.setAttribute("aria-expanded", "false"); }, true);
  bindBtn(el.bMusic, function(){ AUDIO.settings.music = !AUDIO.settings.music; AUDIO.start(); AUDIO.apply(); AUDIO.save(); syncSound(); });
  bindBtn(el.bSfx, function(){ AUDIO.settings.sfx = !AUDIO.settings.sfx; AUDIO.start(); AUDIO.apply(); AUDIO.save(); syncSound(); });
  el.mVol.addEventListener("input", function(){ AUDIO.settings.mv = el.mVol.value/100; AUDIO.apply(); AUDIO.save(); });
  el.sVol.addEventListener("input", function(){ AUDIO.settings.sv = el.sVol.value/100; AUDIO.apply(); AUDIO.save(); });
}
function syncSound(){
  var a = AUDIO.settings;
  el.bMusic.textContent = "\uD83C\uDFB5 Music: " + (a.music ? "on" : "off"); el.bMusic.setAttribute("aria-pressed", a.music);
  el.bSfx.textContent = "\uD83D\uDD14 Sounds: " + (a.sfx ? "on" : "off"); el.bSfx.setAttribute("aria-pressed", a.sfx);
  el.mVol.value = Math.round(a.mv*100); el.sVol.value = Math.round(a.sv*100);
  var rl = loadDemoSave().roomLessons !== false; el.bRoom.textContent = "🛏️ Lessons in the room: " + (rl ? "on" : "off"); el.bRoom.setAttribute("aria-pressed", rl); el.bRoom.classList.toggle("on", rl);   // v23
  if(el.bRead){ el.bRead.textContent = "\uD83D\uDDE3\uFE0F Read to me: " + (SPEAK.isOn() ? "on" : "off"); el.bRead.setAttribute("aria-pressed", SPEAK.isOn()); el.bRead.classList.toggle("on", SPEAK.isOn()); el.readRow.style.display = SPEAK.can ? "" : "none"; }
}
var lastHelped = -1, lastStars = -1, starT = 0, beepT = 0;
var boardT = 0;
function hudTick(dt){
  if((boardT -= dt) < 0){ boardT = 1; refreshBoards(); }   // v17: directory boards show lesson progress
  var h = LIFE.helped();
  if(h !== lastHelped){ lastHelped = h; el.helped.textContent = "\uD83C\uDFC5 " + h; el.helped.setAttribute("aria-label", h + " patients helped"); }
  if((starT -= dt) < 0){ starT = 1;
    var st = LESSON.countDone();
    if(st !== lastStars){ if(lastStars >= 0 && st > lastStars){ el.stars.classList.remove("pop"); void el.stars.offsetWidth; el.stars.classList.add("pop"); drawRewardWalls(); endGoal(); }
      lastStars = st; el.stars.textContent = "\u2B50 " + st; el.stars.setAttribute("aria-label", st + " of " + LESSON.list().length + " lessons finished"); } }
  if(playerPos.x < -0.9 && playerPos.z < 0 && (beepT -= dt) < 0){ beepT = 0.85; AUDIO.sfx("beep"); }   // the heart monitor in Cardiology
}
function toggleCam(){
  camMode = camMode==="high" ? "close" : "high";   // v14: the change glides (viewP)
  el.bCam.textContent = "Close-up view: " + (camMode==="high" ? "off" : "on");
  el.bCam.classList.toggle("on", camMode==="close"); el.bCam.setAttribute("aria-pressed", camMode==="close");
}
function toggleMap(){ mapOn = !mapOn; el.map.style.display = mapOn ? "block" : "none"; el.bMap.textContent = "Little map: " + (mapOn ? "on" : "off"); el.bMap.classList.toggle("on", mapOn); el.bMap.setAttribute("aria-pressed", mapOn); }
function toggleFps(){ fpsOn = !fpsOn; el.fps.style.display = fpsOn ? "block" : "none"; el.bFps.textContent = "Show speed (frames per second): " + (fpsOn ? "on" : "off"); el.bFps.setAttribute("aria-pressed", fpsOn); }

// ==================== v18: tap (or click) where you want to go ====================
// A tap on the floor walks the player there, round walls and through doorways (the patients' walking network finds the
// way). A tap on a person walks over and starts talking; a tap on a machine or board walks over and uses it. The stick
// and the keys take over at once. Only on the floor you are on.
var walkTo = null, walkMark = null;
function tapGround(sx, sy, w, h){
  var v = new T.Vector3(sx/w*2 - 1, -(sy/h*2 - 1), 0.5).unproject(camera), d = v.sub(camera.position).normalize();
  if(d.y > -0.03) return null;
  var t = -camera.position.y/d.y; return {x: camera.position.x + d.x*t, z: camera.position.z + d.z*t};
}
function thingAt(sx, sy, w, h){                        // a machine, board, lift or patient's task under the tap
  var best = null, bd = Infinity, v = new T.Vector3(), cf = floorOf(playerPos.x), g = tapGround(sx, sy, w, h);
  interactables.forEach(function(it){
    if(floorOf(it.x) !== cf) return;
    v.set(it.x, 0.9, it.z - (it.task ? 0 : 0.3)).project(camera); if(v.z > 1) return;
    var px = (v.x + 1)/2*w, py = (1 - v.y)/2*h, dist = camera.position.distanceTo(new T.Vector3(it.x, 0.9, it.z)), rad = Math.max(30, Math.min(80, 260/Math.max(1, dist)));
    var near = Math.hypot(px - sx, py - sy) < rad || (g && Math.hypot(g.x - it.x, g.z - it.z) < 0.8);
    if(near && dist < bd){ bd = dist; best = it; } });
  return best;
}
function freeNear(x, z){                              // the nearest spot to (x, z) the player can stand on, looking back toward the player
  if(!blockedStatic(x, z, 0.3)) return {x: x, z: z};
  var dx = playerPos.x - x, dz = playerPos.z - z, L = Math.hypot(dx, dz); if(L < 0.01) return null;
  for(var s = 0.15; s <= Math.min(L, 3); s += 0.15){ var qx = x + dx/L*s, qz = z + dz/L*s; if(!blockedStatic(qx, qz, 0.3)) return {x: qx, z: qz}; }
  return null;
}
function planWalk(x, z, then, quiet){
  if(floorOf(x) !== floorOf(playerPos.x)) return false;
  var q = freeNear(x, z); if(!q) return false;
  var path = LIFE.pathFor(playerPos.x, playerPos.z, q.x, q.z); if(!path) return false;
  walkTo = {pts: path, then: then || null, stuck: 0};
  if(walkMark && !quiet){ walkMark.position.set(q.x, 0.03, q.z); walkMark.visible = true; walkMark.userData.t = 0; }
  if(!hintGone) hideHint();
  return true;
}
function stopWalk(){ walkTo = null; if(walkMark) walkMark.visible = false; }
function walkToPerson(hit){
  var n = hit.n, dx = playerPos.x - hit.x, dz = playerPos.z - hit.z, L = Math.hypot(dx, dz) || 1;
  var ok = planWalk(hit.x + dx/L*1.15, hit.z + dz/L*1.15, function(){ var c = LIFE.nearPerson(); if(c && c.n === n && !overlayOpen() && !LIFE.talking()) LIFE.talkOpen(n); }, true);
  if(!ok) LIFE.hint("Walk up to " + LIFE.whoName(n) + " to talk.");
}
function walkToThing(it){
  planWalk(it.x, it.z, function(){ if(nearTarget() === it && !overlayOpen()) tryInteract(); }, true);
}
function buildWalkMark(){
  walkMark = new T.Mesh(new T.RingGeometry(0.2, 0.3, 28), new T.MeshBasicMaterial({color: "#ffc94a", transparent: true, opacity: 0.9, depthWrite: false}));
  walkMark.rotation.x = -Math.PI/2; walkMark.renderOrder = 3; walkMark.visible = false; walkMark.userData.keep = true; scene.add(walkMark);
}

