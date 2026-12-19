// ---------- cartoon people: smooth body parts, faces with eyes/brows/smile, hair, outlines; limbs on pivots ----------
// o: {shirt, pants, skin, hair, style:'short'|'bun'|'curly'|'puffs'|'long', shoes, coat, backpack, child, badge, shorts, sticker}
// v18: faces can change (setMood: happy / ok / worried / wow) and blink; `sticker` adds a hidden heart sticker on the shirt.
function buildPerson(o){
  var child = o.child !== false, root = new T.Group();
  var S = child ? 1 : 1.13;                       // grown-ups are a little taller with a smaller head
  var headR = child ? 0.27 : 0.235, hipY = (child ? 0.6 : 0.72), shoulderY = hipY + (child ? 0.48 : 0.56), headY = shoulderY + headR + 0.09;
  var mat = o.me ? toonMat() : cutPatchPeople(toonMat()), parts = [];   // v19: other people open up when in the way; the player never does
  function part(builder, pivot, outline){
    var m = new Mesher(mat); builder(m);
    var mesh = m.build(), g = new T.Group();
    g.position.copy(pivot); mesh.position.sub(pivot); g.add(mesh);
    if(outline !== false){ var ol = outlineOf(mesh, 0.012, o.me ? outlineMatMe : null); ol.position.copy(mesh.position); g.add(ol); }
    root.add(g); return g;
  }
  // torso (scrub top as a smooth lathe), neck, V-neck, pocket, badge, optional coat and backpack
  var body = part(function(m){
    var w = child ? 0.21 : 0.22;
    m.lathe([[0, hipY-0.02],[w*0.95, hipY-0.02],[w*1.05, hipY+0.06],[w*1.0, hipY+0.25],[w*1.08, shoulderY-0.1],[w*0.95, shoulderY-0.02],[w*0.5, shoulderY+0.03],[0, shoulderY+0.04]], o.shirt, 0, 0, 0, 22);
    m.cyl(0.065, 0.12, o.skin, 0, shoulderY+0.05, 0, 12);
    m.ball(0.075, o.skin, 0, shoulderY-0.03, w*0.78, 1, 0.9, 0.35, 12);                            // V-neck
    m.rbox(0.1, 0.1, 0.02, 0.02, shade(o.shirt, -0.12), -w*0.45, shoulderY-0.2, w*0.98, 0, 0.005);   // chest pocket
    if(o.badge) m.rbox(0.08, 0.1, 0.015, 0.015, "#ffffff", w*0.45, shoulderY-0.18, w*1.0, 0, 0.004);
    if(o.coat){ [-1,1].forEach(function(sd){ m.rbox(0.17, shoulderY-hipY+0.25, 0.03, 0.05, "#ffffff", sd*w*0.6, hipY+(shoulderY-hipY)/2-0.1, w*0.92, 0, 0.01); }); }
    m.lathe([[0, hipY-0.15],[w*0.98, hipY-0.15],[w*1.02, hipY],[w*0.95, hipY+0.04],[0, hipY+0.05]], o.pants, 0, 0, 0, 20);   // trousers top
    if(o.backpack){
      m.rbox(0.34, 0.38, 0.16, 0.08, o.backpack, 0, shoulderY-0.2, -w-0.06, 0, 0.05);
      m.rbox(0.24, 0.12, 0.05, 0.05, shade(o.backpack, -0.15), 0, shoulderY-0.3, -w-0.15, 0, 0.02);
      [-1,1].forEach(function(sd){ m.rbox(0.045, 0.36, 0.03, 0.02, shade(o.backpack, -0.2), sd*0.11, shoulderY-0.17, w*0.9, 0, 0.01); });
    }
  }, new T.Vector3(0, 0, 0));
  // legs (trousers + rounded shoes), pivoting at the hip
  function leg(sd){ return part(function(m){
    m.cap(0.075, hipY-0.24, o.shorts ? o.skin : o.pants, sd*0.095, hipY/2+0.06, 0);
    if(o.shorts) m.cap(0.084, 0.1, o.pants, sd*0.095, hipY-0.13, 0);                               // v18: shorts over bare legs
    m.ball(0.085, o.shoes, sd*0.095, 0.06, 0.05, 1, 0.65, 1.45, 14);
  }, new T.Vector3(sd*0.095, hipY-0.05, 0)); }
  var legL = leg(-1), legR = leg(1);
  // arms (short sleeve + skin forearm + hand), pivoting at the shoulder
  function arm(sd){ return part(function(m){
    var x = sd*(child ? 0.27 : 0.29), top = shoulderY-0.08, len = (child ? 0.42 : 0.5);
    m.cap(0.068, 0.12, o.coat ? "#ffffff" : o.shirt, x, top-0.06, 0, 0, 0, sd*0.08);
    m.cap(0.052, len-0.2, o.coat ? "#ffffff" : o.skin, x+sd*0.015, top-len/2-0.05, 0, 0, 0, sd*0.05);
    m.ball(0.062, o.skin, x+sd*0.025, top-len+0.0, 0.0, 1, 1.1, 0.9, 12);
  }, new T.Vector3(sd*(child ? 0.27 : 0.29), shoulderY-0.08, 0)); }
  var armL = arm(-1), armR = arm(1);
  // head: skin ball, ears, hair (outlined), then the face (no outline)
  var head = part(function(m){
    m.ball(headR, o.skin, 0, headY, 0, 1, 0.97, 0.95, 26);
    [-1,1].forEach(function(sd){ m.ball(headR*0.22, o.skin, sd*headR*0.98, headY-0.02, 0, 0.6, 1, 1, 10); });
    var hr = headR*1.06;
    var cap = new T.SphereGeometry(hr, 20, 10, 0, Math.PI*2, 0, Math.PI*0.52);
    m.add(cap, o.hair, 0, headY+0.015, -0.015, -0.32, 0, 0, 1, 1, 1);                       // hair over the top and back
    if(o.style === "curly"){ for(var i=0;i<9;i++){ var a=i/9*Math.PI*2; m.ball(headR*0.32, o.hair, Math.cos(a)*headR*0.78, headY+headR*0.5+Math.sin(i*1.7)*0.03, Math.sin(a)*headR*0.6-0.04, 1, 1, 1, 10); } }
    [-0.55,-0.18,0.2,0.55].forEach(function(f, i){ m.ball(headR*0.36, o.hair, f*headR, headY+headR*0.62, headR*0.62, 1.15, 0.62, 0.7, 12); });   // fringe
    if(o.style === "bun"){ m.ball(headR*0.42, o.hair, 0, headY+headR*0.75, -headR*0.75, 1, 1, 1, 14); }
    if(o.style === "puffs") [-1,1].forEach(function(sd){ m.ball(headR*0.5, o.hair, sd*headR*0.8, headY+headR*0.8, -0.03, 1, 1, 1, 14); });   // v18
    if(o.style === "long") m.ball(headR*0.86, o.hair, 0, headY-headR*0.42, -headR*0.52, 1.08, 1.35, 0.6, 14);                             // v18
    if(o.style === "short") [-1,1].forEach(function(sd){ m.ball(headR*0.3, o.hair, sd*headR*0.82, headY+0.05, -headR*0.15, 0.6, 1.2, 1.1, 10); });
  }, new T.Vector3(0, headY, 0));
  var face = new Mesher(mat), fz = headR*0.93, fy = headY;
  [-1,1].forEach(function(sd){
    face.ball(headR*0.16, "#ffffff", sd*headR*0.36, fy+0.01, fz-0.04, 0.85, 1.05, 0.5, 14);                   // eye white
    face.ball(headR*0.115, "#2b2f3a", sd*headR*0.36, fy+0.0, fz-0.005, 0.85, 1.1, 0.45, 14);                 // pupil
    face.ball(headR*0.04, "#ffffff", sd*headR*0.36+0.012, fy+0.022, fz+0.012, 1, 1, 0.5, 8);                  // sparkle
    face.ball(headR*0.12, "#ff9f9f", sd*headR*0.62, fy-headR*0.28, fz-0.06, 1.1, 0.7, 0.4, 10);              // cheek
  });
  face.ball(headR*0.09, shade(o.skin, -0.08), 0, fy-headR*0.12, fz+0.01, 1, 0.85, 0.8, 10);                  // nose
  var fm = face.build(); fm.position.set(0, -headY, 0); head.add(fm);
  // v18: brows and mouth are separate little meshes, one per mood, so a face can change
  function expr(build){ var m2 = new Mesher(mat); build(m2); var e = m2.build(); e.position.set(0, -headY, 0); e.visible = false; head.add(e); return e; }
  var browCol = shade(o.hair, -0.1), mouthCol = "#a33a3a";
  function brows(m2, tilt, up){ [-1,1].forEach(function(sd){ m2.cap(0.008, headR*0.22, browCol, sd*headR*0.36, fy+headR*(0.36 + (up||0)), fz-0.02, 0, 0, Math.PI/2 + sd*tilt); }); }
  var faces = {
    happy: expr(function(m2){ brows(m2, 0.18); m2.add(new T.TorusGeometry(headR*0.2, 0.012, 6, 16, Math.PI), mouthCol, 0, fy-headR*0.36, fz-0.02, 0, 0, Math.PI); }),
    ok: expr(function(m2){ brows(m2, 0.1); m2.add(new T.TorusGeometry(headR*0.3, 0.011, 6, 12, Math.PI*0.42), mouthCol, 0, fy-headR*0.22, fz-0.035, 0, 0, Math.PI*1.29); }),
    worried: expr(function(m2){ brows(m2, -0.32, 0.05); m2.add(new T.TorusGeometry(headR*0.17, 0.012, 6, 14, Math.PI*0.8), mouthCol, 0, fy-headR*0.6, fz-0.04, 0, 0, Math.PI*0.1); }),
    wow: expr(function(m2){ brows(m2, 0.3, 0.06); m2.ball(headR*0.1, "#7a2c2c", 0, fy-headR*0.44, fz-0.035, 1, 1.25, 0.5, 10); })};
  faces.happy.visible = true;
  var lids = expr(function(m2){ [-1,1].forEach(function(sd){ m2.ball(headR*0.178, o.skin, sd*headR*0.36, fy+0.008, fz-0.03, 0.92, 1.12, 0.56, 12); m2.cap(0.006, headR*0.2, "#2b2f3a", sd*headR*0.36, fy-headR*0.03, fz+0.028, 0, 0, Math.PI/2); }); });
  var sticker = null;
  if(o.sticker){ var sm = new Mesher(mat), sy = shoulderY - 0.17, sz = (child ? 0.21 : 0.22)*1.04;                // a little heart sticker (shown at the end of a visit)
    [-1,1].forEach(function(sd){ sm.ball(0.03, "#e85f41", sd*0.022, sy+0.014, sz, 1, 1, 0.4, 10); }); sm.add(new T.ConeGeometry(0.046, 0.06, 10), "#e85f41", 0, sy-0.022, sz, Math.PI, 0, 0, 1, 1, 0.4);
    sticker = sm.build(); sticker.visible = false; body.add(sticker); }
  var P = {group: root, head: head, body: body, legL: legL, legR: legR, armL: armL, armR: armR, opts: o, faces: faces, lids: lids, sticker: sticker, mood: "happy", blinkT: 1 + Math.random()*3,
    dims: {hipY: hipY, shoulderY: shoulderY, headY: headY, headR: headR, w: child ? 0.21 : 0.22, armLen: child ? 0.42 : 0.5, armX: child ? 0.27 : 0.29}};
  P.setMood = function(m){ if(!faces[m]) return; Object.keys(faces).forEach(function(k2){ faces[k2].visible = k2 === m; }); P.mood = m; };
  root.userData.person = true;                         // v18: frame() tells people from the building
  BLINKERS.push(P);
  return P;
}
var BLINKERS = [];
function blinkAll(dt){                                // v18: everyone drawn in detail blinks now and then
  if(REDUCED) return;
  for(var i = BLINKERS.length - 1; i >= 0; i--){ var b = BLINKERS[i];
    if(!b.group.parent){ if(b.gone){ BLINKERS.splice(i, 1); } continue; }
    b.blinkT -= dt; if(b.blinkT < 0){ b.lids.visible = !b.lids.visible; b.blinkT = b.lids.visible ? 0.11 : 2.2 + Math.random()*3.4; } }
}
function sitPerson(p, on, seatY){                     // v18: a detailed person sitting on a bed or chair (legs forward, hands on the lap)
  p.group.position.y = on ? (seatY || 0.52) - p.dims.hipY + 0.04 : 0;
  p.legL.rotation.x = p.legR.rotation.x = on ? -1.4 : 0; p.armL.rotation.x = p.armR.rotation.x = on ? -0.55 : 0;
  p.armL.rotation.z = on ? -0.18 : 0; p.armR.rotation.z = on ? 0.18 : 0;
}
function shade(hex, k){ var c = new T.Color(hex); var h = {}; c.getHSL(h); c.setHSL(h.h, h.s, Math.max(0, Math.min(1, h.l + k))); return "#" + c.getHexString(); }
function nameTag(text){
  var c=document.createElement("canvas"); c.width=512; c.height=96;
  var g=c.getContext("2d");
  rr(g, 4, 8, 504, 80, 40); g.fillStyle="rgba(255,255,255,0.95)"; g.fill(); g.lineWidth=5; g.strokeStyle="#4aa3e6"; g.stroke();
  g.fillStyle="#2b3440"; g.font="800 40px system-ui, sans-serif"; g.textAlign="center"; g.textBaseline="middle";
  g.fillText(text, 256, 50);
  var t=new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
  var sp=new T.Sprite(new T.SpriteMaterial({map:t, transparent:true, depthWrite:false}));   // v13: depth-tested
  sp.scale.set(1.6, 0.3, 1); sp.renderOrder = 5; sp.userData.tagW = 1.6; TAGS.push(sp);
  return sp;
}
var TAGS = [], tagV = null;
function sizeTags(){                                  // v18: about the same size on screen from 3 m to 8 m away
  if(!tagV) tagV = new T.Vector3();
  var stg = STAGE.isOn();
  TAGS.forEach(function(sp){ if(!sp.parent) return; sp.visible = !stg; if(stg) return; sp.getWorldPosition(tagV); var k = clamp(camera.position.distanceTo(tagV)/7.5, 0.42, 1.1), w = sp.userData.tagW; sp.scale.set(w*k, w*0.1875*k, 1); });
}

