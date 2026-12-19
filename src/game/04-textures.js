// ---------- textures drawn once on canvases (signs, floor tiles, window sky, X-ray picture) ----------
function canvasTex(w, h, paint){
  var c=document.createElement("canvas"); c.width=w; c.height=h; paint(c.getContext("2d"), w, h);
  var t=new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
function rr(g, x, y, w, h, r){ g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); }
function heartPath(g, cx, cy, s){ g.beginPath(); g.moveTo(cx, cy+s*0.9); g.bezierCurveTo(cx-s*1.6, cy-s*0.1, cx-s*0.6, cy-s*1.2, cx, cy-s*0.45); g.bezierCurveTo(cx+s*0.6, cy-s*1.2, cx+s*1.6, cy-s*0.1, cx, cy+s*0.9); g.closePath(); }
function bonePath(g, cx, cy, s){ g.save(); g.translate(cx, cy); g.rotate(-0.6); g.beginPath(); g.rect(-s*0.9, -s*0.2, s*1.8, s*0.4); [-1,1].forEach(function(e){ [-1,1].forEach(function(f){ g.moveTo(e*s*0.95+s*0.3, f*s*0.28); g.arc(e*s*0.95, f*s*0.28, s*0.3, 0, 7); }); }); g.fill(); g.restore(); }
function signTex(text, col, icon){
  return canvasTex(512, 160, function(g, w, h){
    rr(g, 6, 6, w-12, h-12, 46); g.fillStyle="#ffffff"; g.fill(); g.lineWidth=10; g.strokeStyle=col; g.stroke();
    g.beginPath(); g.arc(88, h/2, 52, 0, 7); g.fillStyle=col; g.fill();
    g.fillStyle="#ffffff";
    if(icon==="heart"){ heartPath(g, 88, h/2+4, 26); g.fill(); } else if(icon==="bone") bonePath(g, 88, h/2, 30);
    else if(icon==="lungs"){ g.beginPath(); g.ellipse(72, h/2+6, 15, 24, 0, 0, 7); g.ellipse(104, h/2+6, 15, 24, 0, 0, 7); g.fill(); g.fillRect(85, h/2-34, 6, 26); }
    else if(icon==="tooth"){ g.beginPath(); g.moveTo(66, h/2-22); g.bezierCurveTo(58, h/2-4, 64, h/2+8, 72, h/2+12); g.lineTo(78, h/2+32); g.lineTo(86, h/2+14); g.lineTo(90, h/2+14); g.lineTo(98, h/2+32); g.lineTo(104, h/2+12); g.bezierCurveTo(112, h/2+8, 118, h/2-4, 110, h/2-22); g.bezierCurveTo(100, h/2-30, 76, h/2-30, 66, h/2-22); g.fill(); }
    else { g.font="800 64px Georgia, serif"; g.textAlign="center"; g.textBaseline="middle"; g.fillText(icon, 88, h/2+4); }
    g.fillStyle="#2b3440"; g.font="800 54px system-ui, 'Segoe UI', sans-serif"; g.textAlign="left"; g.textBaseline="middle";
    var s=54; while(g.measureText(text).width > w-180 && s>20){ s-=2; g.font="800 "+s+"px system-ui, sans-serif"; }
    g.fillText(text, 160, h/2+2);
  });
}
function signPlane(tex, w, h, x, y, z, ry){
  var mesh=new T.Mesh(new T.PlaneGeometry(w, h), cutPatch(new T.MeshBasicMaterial({map:tex, transparent:true})));
  mesh.position.set(x, y, z); mesh.rotation.y = ry||0; mesh.userData.cut = true; scene.add(mesh); return mesh;
}
var shadowTex;
function blob(x, z, r, a){
  var mesh = new T.Mesh(new T.PlaneGeometry(r*2, r*2), new T.MeshBasicMaterial({map:shadowTex, transparent:true, depthWrite:false, opacity:a||0.55}));
  mesh.rotation.x = -Math.PI/2; mesh.position.set(x, 0.02, z); mesh.renderOrder = 1; scene.add(mesh); return mesh;   // v14 (from A): above rug and guide lines, no flicker
}

// ==================== v18: fuller rooms and a world outside (LD NESv21, Claude Code) ====================
// Nothing here can be bumped into or stands on a walking route: rugs lie flat, posters, shelves and windows hang on
// the walls, and the grass, path, trees and clouds are outside the building.
var skyTex = null;
function skyPic(){
  return skyTex || (skyTex = canvasTex(128, 128, function(g, w, h){ var gr=g.createLinearGradient(0,0,0,h); gr.addColorStop(0,"#8fd3ff"); gr.addColorStop(1,"#e6f7ff"); g.fillStyle=gr; g.fillRect(0,0,w,h);
    g.fillStyle="#ffffff"; [[30,40,16],[46,36,12],[90,70,14],[104,66,10]].forEach(function(c){ g.beginPath(); g.arc(c[0],c[1],c[2],0,7); g.fill(); });
    g.fillStyle="#9ad98c"; g.beginPath(); g.ellipse(64, h+30, 110, 60, 0, 0, 7); g.fill(); }));
}
var SKYQ = [];                                       // window pictures waiting to be merged into one mesh per floor
function skyQuad(w, h, x, y, z, ry){ SKYQ.push([w, h, x, y, z, ry]); }
function flushSky(){
  if(!SKYQ.length) return;
  var pos = [], uv = [], idx = [];
  SKYQ.forEach(function(q, i){ var hw = q[0]/2, hh = q[1]/2, cs = Math.cos(q[5]), sn = Math.sin(q[5]);
    [[-1, -1, 0, 0], [1, -1, 1, 0], [1, 1, 1, 1], [-1, 1, 0, 1]].forEach(function(c){ pos.push(q[2] + c[0]*hw*cs, q[3] + c[1]*hh, q[4] - c[0]*hw*sn); uv.push(c[2], c[3]); });
    idx.push(i*4, i*4 + 1, i*4 + 2, i*4, i*4 + 2, i*4 + 3); });
  var g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  var mesh = new T.Mesh(g, cutPatch(new T.MeshBasicMaterial({map: skyPic()}))); mesh.userData.cut = true; scene.add(mesh); SKYQ = [];
}
function windowAt(x, y, z, ry, w){                    // a window on a wall's inner face at (x, z), looking into the room along ry
  var W = wallM(), sn = Math.sin(ry), cs = Math.cos(ry), at = function(d){ return {x: x + sn*d, z: z + cs*d}; };
  var a = at(0); W.rbox(w + 0.22, 1.52, 0.03, 0.12, "#ffffff", a.x, y, a.z, ry, 0.01);
  var b = at(0.024); skyQuad(w, 1.3, b.x, y, b.z, ry);
  var c = at(0.045); W.rbox(w, 0.05, 0.1, 0.02, "#ffffff", c.x, y, c.z, ry, 0.01); W.rbox(0.05, 1.3, 0.1, 0.02, "#ffffff", c.x, y, c.z, ry, 0.01);
  var e = at(0.065); W.rbox(w + 0.3, 0.08, 0.2, 0.03, "#ffffff", e.x, y - 0.69, e.z, ry, 0.02);
}
function shelfAt(x, y, z, ry, len, cols){             // a wall shelf with a few coloured boxes on it
  var W = wallM(), sn = Math.sin(ry), cs = Math.cos(ry), px = x + sn*0.11, pz = z + cs*0.11;
  W.rbox(len, 0.05, 0.22, 0.02, "#ffffff", px, y, pz, ry, 0.01);
  cols.forEach(function(col, i){ var t = (i - (cols.length - 1)/2)*(len/(cols.length + 0.6)), hh = 0.16 + (i % 2)*0.07; W.rbox(0.15, hh, 0.14, 0.03, col, px + cs*t, y + 0.025 + hh/2, pz - sn*t, ry, 0.02); });
}
function iconPoster(d){                               // a department's wall poster: its picture, name and what it looks after (the game's own words)
  return canvasTex(256, 200, function(g, w, h){
    rr(g, 4, 4, w-8, h-8, 20); g.fillStyle = "#ffffff"; g.fill(); g.lineWidth = 7; g.strokeStyle = d.col; g.stroke();
    g.textAlign = "center"; g.textBaseline = "middle"; g.font = "86px system-ui, 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif"; g.fillStyle = d.col; g.fillText(d.icon, w/2, 84);
    g.fillStyle = "#26445a"; var fs = 22; g.font = "800 " + fs + "px system-ui, sans-serif"; while(g.measureText(d.name).width > w - 30 && fs > 12){ fs -= 1; g.font = "800 " + fs + "px system-ui, sans-serif"; } g.fillText(d.name, w/2, 150);
    fs = 14; g.font = "700 " + fs + "px system-ui, sans-serif"; g.fillStyle = "#5d7a8c"; while(g.measureText(d.sub).width > w - 26 && fs > 9){ fs -= 1; g.font = "700 " + fs + "px system-ui, sans-serif"; } g.fillText(d.sub, w/2, 175);
  });
}
function decorBackRoom(m, R, side, key){              // the two rooms behind a hall (side -1: the left one, +1: the right one)
  var d = LESSON.depts()[key], inner = side < 0 ? R.x2 : R.x1, outer = side < 0 ? R.x1 : R.x2, ix = inner + side*0.137, ry = side < 0 ? -Math.PI/2 : Math.PI/2;
  m.cyl(1.1, 0.008, shade(d.col, 0.24), inner + side*2.3, 0.004, R.z1 + 4.5, 36);
  signPlane(iconPoster(d), 1.05, 0.82, ix + side*0.012, 1.95, R.z1 + 4.5, ry);
  shelfAt(ix, 1.5, R.z1 + 2.3, ry, 1.3, [d.col, "#ffffff", shade(d.col, 0.2), "#ffd166"]);
  windowAt(outer - side*1.45, 1.85, R.z1 + 0.137, 0, 1.4);
}
function decorWing(m, R, west, key, poster){          // the two side wings
  var d = LESSON.depts()[key];
  if(west){ m.cyl(1.0, 0.008, shade(d.col, 0.24), R.x1 + 3.3, 0.004, R.z1 + 4.6, 36); windowAt(R.x1 + 0.137, 1.85, R.z1 + 1.45, Math.PI/2, 1.3);
    if(poster) signPlane(iconPoster(d), 1.05, 0.82, R.x1 + 2.0, 1.9, R.z1 + 0.15, 0); }
  else { m.cyl(1.0, 0.008, shade(d.col, 0.24), R.x1 + 2.7, 0.004, R.z1 + 4.4, 36); windowAt(R.x1 + 3.2, 1.85, R.z2 - 0.137, Math.PI, 1.4);
    if(poster) signPlane(iconPoster(d), 1.05, 0.82, R.x1 + 4.3, 1.9, R.z1 + 0.15, 0); }
}
function buildOutside(ox, floor){                     // grass, a path and trees round the ground floor; a bed of clouds round the upper floors
  var ground = new T.Mesh(new T.PlaneGeometry(96, 76), new T.MeshLambertMaterial({color: floor ? "#eaf7ff" : "#bfe6a8"}));
  ground.rotation.x = -Math.PI/2; ground.position.set(ox, -0.035, 1); ground.userData.outside = true; scene.add(ground);
  var m = new Mesher();
  if(!floor){
    m.box(2.6, 0.02, 15, "#d9d2c3", 1.2, -0.02, 19.6);                                           // the path to the entrance
    [[-11, 16.6, 1.1], [-4.6, 17.4, 0.9], [6.4, 17.0, 1.0], [12.6, 16.2, 1.15], [-20.5, 6.5, 1.2], [-20.8, -2.5, 1.0], [20.5, 9, 1.05], [20.8, -3.4, 1.2], [-6.5, -14.6, 1.1], [3.2, -15.0, 0.95], [11, -14.4, 1.15], [-13.5, -14, 0.9]].forEach(function(t){
      var x = t[0], z = t[1], s = t[2]; m.cyl(0.16*s, 1.3*s, "#9a6b4b", x, 0.65*s, z, 8);
      [[0, 1.95, 0, 0.95], [0.5, 1.55, 0.2, 0.7], [-0.5, 1.6, -0.15, 0.72], [0.05, 2.55, 0, 0.6]].forEach(function(l, i){ m.ball(l[3]*s, i % 2 ? "#6cc070" : "#58b368", x + l[0]*s, l[1]*s, z + l[2]*s, 1, 0.95, 1, 7); }); });
    [[-9, 11.2], [-2.6, 11.4], [4.6, 11.3], [9.4, 11.1]].forEach(function(b){ m.ball(0.55, "#7ccc6e", b[0], 0.3, b[1], 1.3, 0.75, 1, 8); m.ball(0.14, "#ff8a80", b[0] - 0.3, 0.62, b[1] + 0.2, 1, 1, 1, 6); m.ball(0.14, "#ffd54f", b[0] + 0.28, 0.6, b[1] - 0.1, 1, 1, 1, 6); });
  } else {
    [[-19, 12, 2.6], [-6, 14.5, 2.2], [9, 14, 2.8], [20, 9, 2.4], [-20, -1, 2.3], [20.5, -4, 2.7], [-9, -12, 2.5], [6, -12.5, 2.2], [16, -11, 2.0]].forEach(function(c){
      m.ball(c[2], "#ffffff", ox + c[0], -0.75, c[1], 1.7, 0.42, 1.1, 8); m.ball(c[2]*0.7, "#ffffff", ox + c[0] + c[2]*1.2, -0.6, c[1] + 0.6, 1.5, 0.45, 1, 8); });
  }
  var mesh = m.build(); mesh.userData.outside = true; scene.add(mesh);
}

