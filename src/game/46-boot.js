// ---------- boot ----------// ---------- boot ----------
var el = {};
function $(id){ return document.getElementById(id); }
var resScale = 1, perfT = 0, perfN = 0;
function tuneRes(dt){                 // NESv12: slow device? draw fewer pixels (down to 60%); sharpen again when quick
  if(!dt) return; perfT += dt; perfN++;
  if(perfT < 2) return;
  var avg = perfT/perfN; perfT = perfN = 0;
  if(avg > 0.03 && resScale > 0.6){ resScale = Math.max(0.6, resScale*0.8); fitBuffer(); }
  else if(avg < 0.018 && resScale < 1){ resScale = Math.min(1, resScale*1.15); fitBuffer(); }
}
function fitBuffer(){
  // NESv12: full-resolution, anti-aliased rendering (pixel ratio capped at 2 for phones, scaled by tuneRes)
  var w = window.innerWidth || 800, h = window.innerHeight || 600;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2) * resScale);
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = (w/h < 0.8) ? 70 : 55;
  camera.updateProjectionMatrix();
}
var LOOKS = {                                         // v18: make your own doctor
  skins: [["#f6c9a3", "light"], ["#e8b48f", "light tan"], ["#c98e5f", "tan"], ["#a86b45", "brown"], ["#7a4a2e", "dark brown"], ["#5a3622", "deep brown"]],
  styles: [["short", "Short"], ["curly", "Curly"], ["bun", "Bun"], ["puffs", "Puffs"], ["long", "Long"]],
  hairs: [["#1d1410", "black"], ["#4a2f1c", "dark brown"], ["#6b4226", "brown"], ["#c8913c", "blond"], ["#b5462f", "red"], ["#8a8f98", "grey"]],
  shirts: [["#2f80ed", "blue"], ["#14b8a6", "teal"], ["#ef5350", "red"], ["#2fbf4a", "green"], ["#8e6fe0", "purple"], ["#f48fb1", "pink"]]};
var playerName = "";
function cleanName(v){ var s = String(v || ""); try{ s = s.replace(new RegExp("[^\\p{L}\\p{N} .'-]", "gu"), ""); }catch(e){ s = s.replace(/[<>&"`\\\/{}\[\]()=;:@#$%^*+|~_]/g, ""); } return s.replace(/\s+/g, " ").trim().slice(0, 14); }
function doc(){ return playerName ? "Dr. " + playerName : "Doctor"; }
function makePlayer(look){
  if(typeof look === "string") look = {shirt: look};
  if(player){ scene.remove(player.group); player.gone = true; }
  player = buildPerson({me: true, shirt: look.shirt || PAL.blue, pants: "#3c5a99", skin: look.skin || PAL.skin, hair: look.hair || PAL.hair, style: look.style || "short", shoes: "#ffffff", backpack: "#ff9f43", child: true});
  player.group.position.set(playerPos.x, 0, playerPos.z); player.group.rotation.y = playerYaw;
  player.group.add(playerShadow);
  scene.add(player.group);
}
var playerShadow, hintGone = false;
function hideHint(){ hintGone = true; if(el.hint){ el.hint.style.transition = "opacity .6s"; el.hint.style.opacity = "0"; setTimeout(function(){ el.hint.style.display = "none"; }, 700); } }
function boot(){
  ["next","nextT"].forEach(function(id){ el[id] = document.getElementById(id); });   // v19
  ["view","topbar","bRoom","bCam","bRotL","bRotR","bZoomIn","bZoomOut","bMap","bFps","map","fps","prompt","joy","stick","overlay","card","start","swatches","bStart","hint","subs","soundPanel","bSound","bMusic","bSfx","mVol","sVol","helped","sndOn","talk","talkWho","talkLine","talkOpts","bDir","stars","promptT","setClose","skins","hairs","hairCols","pName","goal","bRead","readRow","bBackup","bRestore","fRestore","bkMsg"].forEach(function(id){ el[id]=$(id); });
  SPEAK.load();
  if(MOBILE){ document.body.classList.add("touch"); el.hint.textContent = "Tap where you want to go, or drag the stick. Tap people to talk to them."; }
  canvas = el.view;
  canvas.tabIndex = 0;
  var gd = new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 235, 235, 235, 255, 255, 255, 255, 255]);
  toonGrad = new T.DataTexture(gd, 4, 1); toonGrad.minFilter = toonGrad.magFilter = T.NearestFilter; toonGrad.needsUpdate = true;
  flatMat = toonMat();
  wallMat = cutPatch(toonMat());                       // v18
  outlineMat = cutPatchPeople(new T.MeshBasicMaterial({color: "#2b3440", side: T.BackSide})); outlineMatMe = new T.MeshBasicMaterial({color: "#2b3440", side: T.BackSide});   // characters only; v19: opens with them
  shadowTex = canvasTex(64, 64, function(g, w, h){ var gr=g.createRadialGradient(32,32,2,32,32,31); gr.addColorStop(0,"rgba(40,70,90,0.55)"); gr.addColorStop(1,"rgba(40,70,90,0)"); g.fillStyle=gr; g.fillRect(0,0,w,h); });
  aoTex = canvasTex(8, 64, function(g, w, h){ var gr=g.createLinearGradient(0,0,0,h); gr.addColorStop(0,"rgba(40,70,90,0)"); gr.addColorStop(1,"rgba(40,70,90,0.22)"); g.fillStyle=gr; g.fillRect(0,0,w,h); });
  renderer = new T.WebGLRenderer({canvas:canvas, antialias:(window.devicePixelRatio||1) < 2, powerPreference:"high-performance"});   // v14 (from A)
  scene = new T.Scene();
  scene.background = new T.Color(PAL.sky);
  scene.fog = new T.Fog(PAL.sky, 22, 45);
  scene.add(new T.HemisphereLight("#ffffff", "#cfe3f0", 2.2));
  var sun = new T.DirectionalLight("#fff3df", 1.7); sun.position.set(-4, 10, 7); scene.add(sun);
  camera = new T.PerspectiveCamera(55, 1, 0.1, 80);
  fitBuffer();
  window.addEventListener("resize", fitBuffer);
  buildShell();
  buildEquipment();
  buildMonitor();
  buildRewardWalls();                                  // v18
  buildOutside(0, 0);                                  // v18: grass, a path and trees outside
  buildGroundLift(); FLOOR_PLAN.forEach(buildUpperFloor); WORLD.x2 = 14 + 40*FLOOR_PLAN.length;   // v17: the lift and the upper floors
  interactables.forEach(function(it){                 // v14 (from A): ring marking a usable machine
    var ring = new T.Mesh(new T.RingGeometry(0.55, 0.72, 40), new T.MeshBasicMaterial({color: it.col || ({ecg: PAL.cardio, xray: PAL.ortho, breath: ROOM_W.col, teeth: ROOM_E.col})[it.id] || PAL.teal, transparent:true, opacity:0, depthWrite:false}));
    ring.rotation.x = -Math.PI/2; ring.position.set(it.x, 0.022, it.z + 0.1); ring.renderOrder = 2; ring.visible = false; (floorGroups[floorOf(it.x)] || scene).add(ring); it.ring = ring;
  });
  // Nurse Kofi works BEHIND the rounded reception counter, facing the lobby
  receptionist = buildPerson({shirt: PAL.scrub2, pants: "#0f8f83", skin: PAL.skin2, hair: "#1d1410", style: "curly", shoes: "#ffffff", child: false, badge: true});
  receptionist.group.position.set(4.6, 0, 9.25); receptionist.group.rotation.y = Math.PI;
  var tag1 = nameTag("Nurse Kofi · Reception"); tag1.position.set(4.6, 2.12, 9.0); scene.add(tag1);
  scene.add(receptionist.group); receptionist.tag = tag1; receptionist.blob = blob(4.6, 9.25, 0.45, 0.4);   // v20: both move with him when he walks
  roamer = buildPerson({shirt: "#7cc4ff", pants: "#3c5a99", skin: "#f1c7a3", hair: "#6b4226", style: "bun", shoes: "#5d6d7e", coat: true, child: false, badge: true});
  roamer.group.position.set(-6, 0, 2);
  var tag2 = nameTag("Dr. Ada"); roamer.group.add(tag2); tag2.position.set(0, 2.2, 0);
  var adaShadow = blob(0, 0, 0.45, 0.4); scene.remove(adaShadow); adaShadow.position.set(0, 0.02, 0); roamer.group.add(adaShadow);
  scene.add(roamer.group);
  var saved = loadDemoSave();
  activityDone = !!saved.ecg;
  LIFE.init(); LIFE.setHelped(saved.helped || 0);
  buildWalkMark();
  batchStatic();                                      // v16
  partitionFloors();                                  // v17: only the floor you're on is drawn and collided with
  zoeDrawing();                                       // v18: already earned? it hangs above her bed
  if(saved.audio) el.sndOn.checked = !!(saved.audio.music || saved.audio.sfx);
  var lk0 = saved.look || {}, look = {shirt: saved.shirt || PAL.blue, skin: lk0.skin || PAL.skin, hair: lk0.hair || PAL.hair, style: lk0.style || "short"};
  playerShadow = blob(0, 0, 0.42, 0.45); scene.remove(playerShadow); playerShadow.position.set(0, 0.02, 0);
  makePlayer(look);
  // v18: make your doctor (skin, hair, hair colour, scrubs); every choice redraws the doctor standing in the lobby
  function pickRow(host, items, key, label, text){
    items.forEach(function(it){
      var s = document.createElement("span"), on = it[0] === look[key];
      s.className = "swatch" + (text ? " txt" : "") + (on ? " sel" : ""); if(text) s.textContent = it[1]; else s.style.background = it[0];
      s.setAttribute("role", "button"); s.setAttribute("aria-label", label + ": " + it[1]); s.setAttribute("aria-pressed", on); s.setAttribute("data-v", it[0]); s.tabIndex = 0;
      s.addEventListener("pointerup", function(e){ e.preventDefault(); host.querySelectorAll(".swatch").forEach(function(x){ x.classList.remove("sel"); x.setAttribute("aria-pressed", "false"); });
        s.classList.add("sel"); s.setAttribute("aria-pressed", "true"); look[key] = it[0]; makePlayer(look); AUDIO.sfx("pop"); });
      s.addEventListener("keydown", function(e){ if(e.key === "Enter" || e.key === " "){ e.preventDefault(); s.dispatchEvent(new PointerEvent("pointerup", {pointerType: "mouse"})); } });
      host.appendChild(s);
    });
  }
  pickRow(el.skins, LOOKS.skins, "skin", "Skin"); pickRow(el.hairs, LOOKS.styles, "style", "Hair", true); pickRow(el.hairCols, LOOKS.hairs, "hair", "Hair colour"); pickRow(el.swatches, LOOKS.shirts, "shirt", "Scrubs");
  if(saved.name){ playerName = cleanName(saved.name); el.pName.value = playerName; }
  document.body.classList.add("prestart");
  bindBtn(el.bStart, function(){
    if(started) return;
    var s=loadDemoSave(); s.shirt = look.shirt; s.look = {skin: look.skin, hair: look.hair, style: look.style};
    playerName = cleanName(el.pName.value); if(playerName) s.name = playerName; else delete s.name;
    saveDemoSave(s);
    makePlayer(look);
    if(el.sndOn.checked){ if(!AUDIO.settings.music && !AUDIO.settings.sfx){ AUDIO.settings.music = AUDIO.settings.sfx = true; } AUDIO.start(); }
    else { AUDIO.settings.music = AUDIO.settings.sfx = false; }
    AUDIO.save(); syncSound();
    el.start.style.display="none"; document.body.classList.remove("prestart"); started = true;
    playerYaw = targetYaw = Math.PI; camSnap = true; if(camera.view) camera.clearViewOffset();
    setTimeout(function(){ if(!hintGone) hideHint(); }, 8000);
    if(document.activeElement && document.activeElement.blur) document.activeElement.blur();
    canvas.focus();
    beginGoal();
  });
  bindBtn(el.goal, function(){ if(!overlayOpen()) goalHint(false); }, true);
  bindBtn(el.next, function(){ if(!overlayOpen()) nextGo(); }, true);   // v19
  bindInput();
  requestAnimationFrame(loop);
}
function loop(t){
  requestAnimationFrame(loop);
  var dt = lastT ? Math.min(0.1, (t-lastT)/1000) : 0.016;
  lastT = t;
  update(dt);
  renderer.render(scene, camera);
  if(!NO_TUNE) tuneRes(dt);
  frames++; fpsT+=dt;
  if(fpsT>=0.5){ fpsVal=Math.round(frames/fpsT); frames=0; fpsT=0; if(fpsOn) el.fps.textContent=fpsVal+" fps"; }
}
// test hooks for automated checks (Claude/Playwright) — names kept stable per NESv4 addition 3
window.__NES_DEMO__ = {
  pos:function(){ return {x:playerPos.x, z:playerPos.z, yaw:playerYaw}; },
  cam:function(){ return {mode:camMode, yaw:camYaw, zoom:zoom}; },
  setCam:function(mode, yaw, z){ camMode=mode; if(typeof yaw==="number") camYaw=yaw; if(typeof z==="number") zoom=z; camSnap=true; },
  teleport:function(x, z){ playerPos.x = x; playerPos.z = z; camSnap = true; },   // v13
  life:function(){ return LIFE.snapshot(); },                                  // v15 (read-only)
  lifeAdvance:function(sec){ LIFE.advance(sec); return LIFE.snapshot(); },     // v15: run the day's simulation forward (tests)
  lifeNodes:function(){ return LIFE.nodes(); },
  lifeEdges:function(r){ return LIFE.edgeReport(r); },
  lifeInSolid:function(r){ return LIFE.inSolid(r); },
  audio:function(){ return AUDIO.state(); },
  mem:function(){ var c = 0; scene.traverse(function(){ c++; }); return {objects: c, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles}; },   // v16 (read-only)
  lesson:function(){ return LESSON.state(); }, lessonsList:function(){ return LESSON.list().filter(function(l){ return !l.custom; }).map(function(l){ return l.id; }); }, closeLesson:function(){ LESSON.close(); return true; }, lessonOpen:function(id){ LESSON.open(id); return LESSON.state(); }, lessonsDone:function(){ return LESSON.doneMap(); }, lessonCount:function(){ return LESSON.countDone(); }, badges:function(){ return LESSON.badges(); }, titles:function(){ return LESSON.titles(); }, teamDone:function(){ return LESSON.teamDone(); }, wall:function(k){ openWall(k); return true; }, finale:function(){ openFinale(); return true; },
  travel:function(k){ travelTo(k); return {x: playerPos.x, z: playerPos.z}; }, dept:function(k){ return LIFE.deptSpot(k); }, interactAt:function(id){ var t = interactables.filter(function(i){ return i.id === id || i.dept === id; }); return t.map(function(i){ return {id: i.id, x: i.x, z: i.z}; }); }, floor:function(){ return floorOf(playerPos.x); },
  kofi:function(){ return LIFE.kofiState(); },                                  // v20 (read-only)
  talkState:function(){ return LIFE.talkState(); }, talkTo:function(n){ return LIFE.talkTo(n); }, talkPick:function(i){ LIFE.talkPick(i); return LIFE.talkState(); },
  whoCanTalk:function(){ return LIFE.whoCanTalk(); }, nearUse:function(){ var t = nearUse(); return t ? (t.person ? "person:" + LIFE.whoName(t.person) : t.id) : null; },
  drawn:function(){ camera.updateMatrixWorld(); var f = new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)), out = [];   // v16 (read-only): what the camera can see
    scene.traverseVisible(function(o){ if(!(o.isMesh || o.isSprite)) return; var inV = o.isSprite ? f.intersectsSprite(o) : (o.geometry.boundingSphere || o.geometry.computeBoundingSphere(), f.intersectsObject(o)); if(!inV) return;
      var q = o, tag = o.isSprite ? "sprite" : o.material.type; while(q.parent && q.parent !== scene) q = q.parent; out.push({tag: tag, top: q === o ? "static" : "group", tris: o.geometry.index ? o.geometry.index.count/3 : o.geometry.attributes.position.count/3, x: +q.position.x.toFixed(1), z: +q.position.z.toFixed(1)}); });
    return out; },
  actProgress:function(){ return JSON.parse(JSON.stringify(ACTPROG)); }, screenOf:function(x, y, z){ var v = new T.Vector3(x, y, z).project(camera), r = canvas.getBoundingClientRect(); return {x: r.left + (v.x+1)/2*r.width, y: r.top + (1-v.y)/2*r.height}; },
  mem:function(){ var c = 0; scene.traverse(function(){ c++; }); return {objects: c, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles}; },   // v15 (read-only)
  frame:function(){ camera.updateMatrixWorld(); var P=function(y){ return new T.Vector3(playerPos.x, y, playerPos.z).project(camera); };   // v14
    var hd=P(1.45), ft=P(0.02), tp=P(1.78), c={x:camera.position.x, y:camera.position.y, z:camera.position.z};
    if(!CUTAWAY) return {hx:hd.x, hy:hd.y, h:Math.abs(tp.y-ft.y)/2, behind:hd.z>1, losHead:segBlock(c,{x:playerPos.x,y:1.45,z:playerPos.z},0)===Infinity, losBody:segBlock(c,{x:playerPos.x,y:0.9,z:playerPos.z},0)===Infinity};
    // v18: rays against the real meshes. Walls, signs, boards and pot plants (userData.cut) are see-through on this line; any other part of the building or its furniture that is hit first hides the player. Other people are not counted (as in v14-v17): someone standing in the way is not the camera's doing.
    var rc = new T.Raycaster(), solid = [];
    scene.traverseVisible(function(o){ if(!o.isMesh || o.userData.cut || o.userData.floor || o.material.transparent || o.material === outlineMat) return; var q = o, mine = false; while(q){ if(q === player.group || q.userData.person){ mine = true; break; } q = q.parent; } if(!mine) solid.push(o); });
    var sees = function(y){ var to = new T.Vector3(playerPos.x, y, playerPos.z), from = camera.position.clone(), d = to.clone().sub(from), L = d.length(); rc.set(from, d.normalize()); rc.far = L - 0.05; return rc.intersectObjects(solid, false).length === 0; };
    return {hx:hd.x, hy:hd.y, h:Math.abs(tp.y-ft.y)/2, behind:hd.z>1, losHead:sees(1.45), losBody:sees(0.9)}; },
  camState:function(){ return camPos ? {x:camPos.x, y:camPos.y, z:camPos.z, yawView:camYawView} : null; },   // v13
  roamer:function(){ return {x:roamer.group.position.x, z:roamer.group.position.z, off:roamerOff}; },  // v13
  stage:function(){ return STAGE.state(); },                                   // v18 (read-only)
  rewards:function(){ return {zoeArt: !!zoeArt, walls: Object.keys(WALLS), goal: GOAL.on, name: playerName, look: player.opts ? {skin: player.opts.skin, hair: player.opts.hair, style: player.opts.style, shirt: player.opts.shirt} : null, started: started}; },
  pixels:function(x, y, w, h){                         // draws one frame and counts the pixels in a screen rectangle (CSS px): dark ones (writing) and how many different colours
    renderer.render(scene, camera); var gl = renderer.getContext(), r = canvas.getBoundingClientRect(), sx = canvas.width/r.width, sy = canvas.height/r.height;
    var bw = Math.max(1, Math.round(w*sx)), bh = Math.max(1, Math.round(h*sy)), buf = new Uint8Array(bw*bh*4), dark = 0, seen = {};
    gl.readPixels(Math.round((x - r.left)*sx), canvas.height - Math.round((y - r.top + h)*sy), bw, bh, gl.RGBA, gl.UNSIGNED_BYTE, buf);
    for(var i = 0; i < buf.length; i += 4){ if(buf[i] < 120 && buf[i+1] < 130 && buf[i+2] < 150) dark++; seen[(buf[i] >> 4) + "," + (buf[i+1] >> 4) + "," + (buf[i+2] >> 4)] = 1; }
    return {n: bw*bh, dark: dark, colours: Object.keys(seen).length}; },
  speak:function(){ return SPEAK.state(); }, speakChunks:function(t){ return SPEAK.chunks(t); },   // v19 (read-only)
  people:function(){ return {open: CUT.p.value, lite: !!liteMat && liteMat.onBeforeCompile === cutCompilePeople, outline: outlineMat.onBeforeCompile === cutCompilePeople, player: (function(){ var any = false; player.group.traverse(function(o){ if(o.isMesh && (o.material.onBeforeCompile === cutCompilePeople)) any = true; }); return any; })(), music: AUDIO.state().ducked}; },   // v19 (read-only)
  next:function(){ return {shown: el.next.style.display !== "none", text: el.nextT.textContent, kind: NEXT.cur ? NEXT.cur.kind : null, dept: NEXT.cur ? NEXT.cur.dept : null}; },   // v19 (read-only)
  backupText:function(){ return backupText(); }, backupCheck:function(t){ var r = backupCheck(t); return r.ok ? {ok: true, lessons: r.lessons, helped: r.helped, keys: Object.keys(r.save).sort()} : r; },
  walk:function(){ return walkTo ? {left: walkTo.pts.length, to: walkTo.pts[walkTo.pts.length - 1]} : null; },   // v18 (read-only)
  screenOfGround:function(x, z){ var v = new T.Vector3(x, 0, z).project(camera), r = canvas.getBoundingClientRect(); return {x: r.left + (v.x + 1)/2*r.width, y: r.top + (1 - v.y)/2*r.height}; },
  start:function(){ if(el.start.style.display!=="none") el.bStart.click(); },
  interact:function(){ tryInteract(); },
  near:function(){ var t=nearTarget(); return t?t.id:null; },
  activityDone:function(){ return activityDone; },
  closeOverlay:function(){ hideCard(); },
  fps:function(){ return fpsVal; }
};
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
