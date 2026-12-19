// ---------- light cartoon people for the crowd (body + head + arms merged; legs swing; one outline) ----------// ---------- light cartoon people for the crowd (body + head + arms merged; legs swing; one outline) ----------
var liteMat = null, MOBILE = !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
function buildLite(o){
  if(!liteMat) liteMat = cutPatchPeople(toonMat());   // v19
  var root = new T.Group(), child = o.age < 13, teen = o.age >= 13 && o.age < 18;
  var headR = child ? 0.25 : teen ? 0.235 : 0.22, hipY = child ? 0.55 : teen ? 0.7 : 0.78;
  var shY = hipY + (child ? 0.45 : teen ? 0.52 : 0.58), headY = shY + headR + 0.08, w = child ? 0.19 : 0.22;
  var m = new Mesher(liteMat);
  m.lathe([[0,hipY-0.02],[w*0.95,hipY-0.02],[w*1.05,hipY+0.06],[w,hipY+0.25],[w*1.08,shY-0.1],[w*0.95,shY-0.02],[w*0.5,shY+0.03],[0,shY+0.04]], o.shirt, 0,0,0, 16);
  m.lathe([[0,hipY-0.15],[w*0.98,hipY-0.15],[w*1.02,hipY],[w*0.95,hipY+0.04],[0,hipY+0.05]], o.pants, 0,0,0, 14);
  if(o.coat){ [-1,1].forEach(function(sd){ m.rbox(0.16, shY-hipY+0.25, 0.03, 0.04, "#ffffff", sd*w*0.6, hipY+(shY-hipY)/2-0.1, w*0.92, 0, 0.01); }); }
  m.cyl(0.06, 0.1, o.skin, 0, shY+0.05, 0, 10);
  var len = child ? 0.4 : 0.5;
  [-1,1].forEach(function(sd){
    var x = sd*(w+0.06);
    m.cap(0.06, len-0.12, o.coat ? "#ffffff" : o.shirt, x, shY-0.02-len/2+0.06, 0, 0, 0, sd*0.12);
    m.ball(0.058, o.skin, x+sd*0.05, shY-len-0.0, 0.02, 1, 1.1, 0.9, 10);
  });
  if(o.cane){ m.cyl(0.018, shY-len+0.02, "#8a5a3b", w+0.13, (shY-len)/2, 0.06, 8); m.cap(0.02, 0.08, "#8a5a3b", w+0.09, shY-len+0.02, 0.06, 0, 0, Math.PI/2); }
  if(o.badge) m.rbox(0.08, 0.1, 0.015, 0.015, "#ffffff", w*0.45, shY-0.18, w*1.0, 0, 0.004);
  m.ball(headR, o.skin, 0, headY, 0, 1, 0.97, 0.95, 18);
  [-1,1].forEach(function(sd){ m.ball(headR*0.2, o.skin, sd*headR*0.97, headY-0.02, 0, 0.6, 1, 1, 8); });
  var hr = headR*1.06, hs = o.hairStyle;
  if(hs !== "bald") m.add(new T.SphereGeometry(hr, 16, 8, 0, Math.PI*2, 0, Math.PI*(hs === "long" ? 0.62 : 0.5)), o.hair, 0, headY+0.015, -0.02, -0.32, 0, 0);
  else [-1,1].forEach(function(sd){ m.ball(headR*0.3, o.hair, sd*headR*0.8, headY+0.02, -headR*0.3, 0.6, 1, 1.1, 8); });
  if(hs === "long") m.ball(headR*0.8, o.hair, 0, headY-headR*0.45, -headR*0.55, 1.05, 1.3, 0.6, 12);
  if(hs === "bun") m.ball(headR*0.42, o.hair, 0, headY+headR*0.75, -headR*0.72, 1, 1, 1, 10);
  if(hs === "puffs") [-1,1].forEach(function(sd){ m.ball(headR*0.5, o.hair, sd*headR*0.8, headY+headR*0.8, -0.03, 1, 1, 1, 10); });   // v18
  if(hs === "curly") for(var i=0;i<8;i++){ var a=i/8*Math.PI*2; m.ball(headR*0.3, o.hair, Math.cos(a)*headR*0.78, headY+headR*0.5, Math.sin(a)*headR*0.6-0.03, 1,1,1, 8); }
  if(hs !== "bald") [-0.5,-0.15,0.2,0.52].forEach(function(fx){ m.ball(headR*0.34, o.hair, fx*headR, headY+headR*0.62, headR*0.6, 1.15, 0.6, 0.7, 10); });
  var fz = headR*0.93;
  [-1,1].forEach(function(sd){
    m.ball(headR*0.15, "#ffffff", sd*headR*0.36, headY+0.01, fz-0.04, 0.85, 1.05, 0.5, 10);
    m.ball(headR*0.11, "#2b2f3a", sd*headR*0.36, headY, fz-0.005, 0.85, 1.1, 0.45, 10);
    m.ball(headR*0.11, "#ff9f9f", sd*headR*0.62, headY-headR*0.28, fz-0.06, 1.1, 0.7, 0.4, 8);
    if(o.glasses) m.add(new T.TorusGeometry(headR*0.2, 0.01, 6, 14), "#2b3440", sd*headR*0.36, headY+0.01, fz+0.01);
  });
  m.add(new T.TorusGeometry(headR*0.19, 0.011, 6, 12, Math.PI), "#a33a3a", 0, headY-headR*0.36, fz-0.02, 0, 0, Math.PI);
  var body = m.build(); root.add(body);
  var ol = null; if(!MOBILE){ ol = outlineOf(body, 0.011); root.add(ol); }
  function leg(sd){
    var lm = new Mesher(liteMat), g = new T.Group();
    lm.cap(0.07, hipY-0.24, o.pants, sd*0.09, hipY/2+0.06, 0);
    lm.ball(0.08, o.shoes || "#ffffff", sd*0.09, 0.06, 0.05, 1, 0.65, 1.45, 10);
    var mesh = lm.build(); g.position.set(sd*0.09, hipY-0.05, 0); mesh.position.set(-sd*0.09, -(hipY-0.05), 0); g.add(mesh); root.add(g); return g;
  }
  var p = {group: root, body: body, outline: ol, legL: leg(-1), legR: leg(1), hipY: hipY, headY: headY, top: headY + headR + 0.12};
  if(o.wheelchair){
    var cm = new Mesher(liteMat), cg = new T.Group();
    cm.rbox(0.5, 0.06, 0.48, 0.05, "#4d6b80", 0, 0.5, 0, 0, 0.02); cm.rbox(0.5, 0.5, 0.06, 0.05, "#4d6b80", 0, 0.78, -0.24, 0, 0.02);
    [-1,1].forEach(function(sd){ cm.add(new T.TorusGeometry(0.28, 0.025, 6, 20), "#2b3440", sd*0.29, 0.3, -0.05, 0, Math.PI/2, 0);
      cm.ball(0.05, "#2b3440", sd*0.2, 0.05, 0.28, 1, 1, 1, 8); cm.cyl(0.015, 0.4, "#c9d6df", sd*0.25, 0.75, -0.3, 6); });
    var chair = cm.build(); cg.add(chair); root.add(cg); p.chair = cg;
  }
  root.userData.person = true;                         // v18: frame() tells people from the building
  return p;
}
function leanBody(p, rx, rz){                      // v24: a simple figure's head is part of its body, so a nod is a little bow from the hips
  [p.body, p.outline].forEach(function(m){ if(m){ m.rotation.x = rx; m.rotation.z = rz; m.position.set(p.hipY*Math.sin(rz), p.hipY*(2 - Math.cos(rx) - Math.cos(rz)), -p.hipY*Math.sin(rx)); } });
}
function disposeTree(o){ o.traverse(function(n){ if(n.geometry) n.geometry.dispose(); if(n.material && n.material.map) n.material.map.dispose(); if(n.material && n.material !== liteMat && n.material !== outlineMat && n.material.dispose) n.material.dispose(); }); }

