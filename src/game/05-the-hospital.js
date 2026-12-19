// ---------- the hospital ----------// ---------- the hospital ----------
function floorMesh(x1, z1, x2, z2, tint){
  var tex = canvasTex(256, 256, function(g, w, h){
    g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h);
    g.fillStyle = "rgba(120,110,95,0.10)"; g.fillRect(0, 0, w, 3); g.fillRect(0, 0, 3, h);
    g.fillStyle = "rgba(255,255,255,0.5)"; g.fillRect(10, 10, 40, 6);
  });
  tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set((x2-x1)/1.2, (z2-z1)/1.2);
  var f = new T.Mesh(new T.PlaneGeometry(x2-x1, z2-z1), new T.MeshLambertMaterial({map:tex, color:new T.Color(tint)}));
  f.rotation.x = -Math.PI/2; f.position.set((x1+x2)/2, 0, (z1+z2)/2); scene.add(f);
  f.userData.floor = true; f.userData.tint = new T.Color(tint);   // v16: merged with the other floors by batchStatic()
}
// Soft darkening along the bottom of walls (cheap contact "ambient occlusion").
function wallShade(x1, z1, x2, z2, side){
  var g = new T.PlaneGeometry(Math.hypot(x2-x1, z2-z1), 0.7);
  var mesh = new T.Mesh(g, new T.MeshBasicMaterial({map:aoTex, transparent:true, depthWrite:false}));
  mesh.rotation.x = -Math.PI/2; mesh.rotation.z = Math.atan2(z2-z1, x2-x1) * -1;
  var nx = -(z2-z1), nz = (x2-x1), l = Math.hypot(nx, nz); nx/=l; nz/=l;
  mesh.position.set((x1+x2)/2 + nx*side*0.47, 0.011, (z1+z2)/2 + nz*side*0.47);
  mesh.renderOrder = 1; scene.add(mesh);
}
var aoTex;
function chair(m, x, z, ry, col){
  var c = Math.cos(ry), s = Math.sin(ry), at = function(dx, dz){ return {x: x + dx*c + dz*s, z: z - dx*s + dz*c}; };
  m.rbox(0.62, 0.12, 0.56, 0.12, col, x, 0.46, z, ry, 0.05);
  var b = at(0, -0.26); m.rbox(0.62, 0.55, 0.12, 0.08, col, b.x, 0.78, b.z, ry, 0.05);
  [[-0.24,-0.2],[0.24,-0.2],[-0.24,0.2],[0.24,0.2]].forEach(function(p){ var q=at(p[0],p[1]); m.cyl(0.025, 0.42, PAL.metal, q.x, 0.21, q.z, 8); });
}
function plantPot(m, x, z, s){
  s = s || 1; m = wallM();                              // v18: see-through like the walls (a tall plant in a corner used to cover the player)
  m.lathe([[0,0],[0.22*s,0],[0.27*s,0.08*s],[0.25*s,0.42*s],[0.29*s,0.46*s],[0.26*s,0.5*s],[0,0.5*s]], PAL.pot, x, 0, z, 18);
  m.ball(0.21*s, "#6b4a32", x, 0.47*s, z, 1, 0.25, 1, 12);
  [[0,0.95,0,0.32],[0.18,0.78,0.08,0.24],[-0.17,0.8,-0.06,0.25],[0.05,0.72,-0.2,0.22],[-0.06,1.18,0.04,0.2]].forEach(function(l, i){
    m.ball(l[3]*s, i%2 ? PAL.plant2 : PAL.plant, x + l[0]*s, l[1]*s, z + l[2]*s, 1, 1.15, 1, 14);
  });
}
function buildShell(){
  var m = new Mesher();
  floorMesh(LOBBY.x1, LOBBY.z1, LOBBY.x2, LOBBY.z2, PAL.floor);
  floorMesh(ROOM_L.x1, ROOM_L.z1, ROOM_L.x2, ROOM_L.z2, PAL.floorCardio);
  floorMesh(ROOM_R.x1, ROOM_R.z1, ROOM_R.x2, ROOM_R.z2, PAL.floorOrtho);
  // lobby walls: front z=10, sides x=±8, back z=0 with two doorways
  // v15: the front wall has an entrance (sliding glass doors, built by LIFE) between x 0.4 and 2.0
  wallSeg(m, LOBBY.x1, LOBBY.z2, 0.4, LOBBY.z2, PAL.wall); wallSeg(m, 2.0, LOBBY.z2, LOBBY.x2, LOBBY.z2, PAL.wall);
  wallM().box(1.6, 0.62, WALL_T, PAL.wall, 1.2, 2.69, LOBBY.z2); wallM().rbox(1.7, 0.12, WALL_T+0.1, 0.05, PAL.trim, 1.2, 2.98, LOBBY.z2, 0, 0.04);
  addCamBlock(0.4, LOBBY.z2-0.13, 2.0, LOBBY.z2+0.13, 2.38, 3.0);
  addSolid(0.4, LOBBY.z2-0.13, 2.0, LOBBY.z2+0.13, 2.38);          // glass doors: the player stays inside
  sideWall(m, LOBBY.x1); sideWall(m, LOBBY.x2);       // v16: each side wall has a doorway to a new wing
  wallSeg(m, LOBBY.x1, 0, -5.4, 0, PAL.wall); wallSeg(m, -3.6, 0, 3.6, 0, PAL.wall); wallSeg(m, 5.4, 0, LOBBY.x2, 0, PAL.wall);
  // department doorways: rounded coloured portals with a lintel, coloured floor guide lines and big signs
  DOORS.forEach(function(d){
    var col = d.room==="cardio" ? PAL.cardio : PAL.ortho;
    [-0.95, 0.95].forEach(function(o){ wallM().rbox(0.26, 2.5, 0.42, 0.1, col, d.x+o, 1.25, 0, 0, 0.05); });
    wallM().rbox(2.16, 0.42, 0.42, 0.12, col, d.x, 2.62, 0, 0, 0.06);
    addCamBlock(d.x-1.08, -0.21, d.x+1.08, 0.21, 2.4, 3.0);
    [-0.95, 0.95].forEach(function(o){ addCamBlock(d.x+o-0.13, -0.21, d.x+o+0.13, 0.21, 0, 2.5); });   // the posts block the camera too
    [-0.95, 0.95].forEach(function(o){ solids.push({x1:d.x+o-0.13, z1:-0.21, x2:d.x+o+0.13, z2:0.21, h:2.5, y0:0}); });  // v13: and the player
    m.rbox(0.3, 0.012, 6.0, 0.15, col, d.x, 0.006, 3.1, 0, 0.004);     // floor guide line into the lobby
  });
  // department walls (back, outer side, inner side) with their own colours
  [ROOM_L, ROOM_R].forEach(function(R){
    var wc = R===ROOM_L ? PAL.wallCardio : PAL.wallOrtho, band = R===ROOM_L ? PAL.wainCardio : PAL.wainOrtho;
    wallSeg(m, R.x1, R.z1, R.x2, R.z1, wc, WALL_H, band);
    var outerX = R===ROOM_L ? R.x1 : R.x2, innerX = R===ROOM_L ? R.x2 : R.x1;
    wallSeg(m, outerX, R.z1, outerX, R.z2, wc, WALL_H, band);
    wallSeg(m, innerX, R.z1, innerX, R.z2, wc, WALL_H, band);
  });
  // reception: a rounded blue counter with a white top, a computer and a bell
  m.rbox(3.3, 1.05, 1.15, 0.5, PAL.counter, 4.6, 0.525, 8.2, 0, 0.06); addSolid(2.9, 7.6, 6.3, 8.8, 1.2);
  m.rbox(3.5, 0.08, 1.3, 0.55, PAL.counterTop, 4.6, 1.09, 8.2, 0, 0.03);
  m.rbox(3.1, 0.1, 0.06, 0.03, "#ffffff", 4.6, 0.75, 7.6, 0, 0.02);
  m.rbox(0.55, 0.38, 0.05, 0.05, PAL.dark, 5.2, 1.43, 8.45, 0, 0.02); m.cyl(0.03, 0.2, PAL.dark, 5.2, 1.2, 8.48, 8); m.rbox(0.3, 0.03, 0.2, 0.05, PAL.dark, 5.2, 1.14, 8.48);
  m.lathe([[0,0],[0.07,0],[0.07,0.02],[0.05,0.05],[0.02,0.08],[0,0.085]], "#f2c14e", 3.6, 1.13, 7.95, 14);
  // waiting area: two rows of chairs, a round rug, a low table with books
  [3.3, 4.1, 4.9, 5.7].forEach(function(z, i){ chair(m, -7.2, z, Math.PI/2, i%2 ? PAL.seat : PAL.seat2); });
  addSolid(-7.6, 2.9, -6.8, 6.1, 1.1);
  m.cyl(1.3, 0.008, PAL.rug, -2.2, 0.004, 6.3, 40);                                 // rug clear of the floor guide lines
  m.rbox(1.0, 0.36, 0.6, 0.25, PAL.wood, -2.2, 0.18, 6.3, 0, 0.05); addSolid(-2.7, 6.0, -1.7, 6.6, 0.4);
  [["#ff8a80",-0.25],["#82b1ff",0],["#ffd54f",0.22]].forEach(function(b){ m.rbox(0.22, 0.04, 0.3, 0.03, b[0], -2.2+b[1], 0.39, 6.3, b[1], 0.01); });
  // plants
  plantPot(m, -7.2, 9.2, 1.25); addSolid(-7.6, 8.8, -6.8, 9.6, 1.5);
  plantPot(m, 7.3, 9.3, 1.1); addSolid(6.95, 8.95, 7.65, 9.65, 1.5);
  [-6.6, -2.4, 2.4, 6.6].forEach(function(x){ plantPot(m, x, 0.55, 0.9); addSolid(x-0.3, 0.25, x+0.3, 0.85, 1.3); });
  var wm = wallM();                                   // windows on the front wall (v18: built with the lobby's walls, pictures merged per floor)
  [-5.2, -1.8].forEach(function(x){
    skyQuad(2.2, 1.3, x, 1.85, LOBBY.z2-0.16, Math.PI);                              // sky picture in front of its frame
    wm.rbox(2.42, 1.52, 0.03, 0.12, "#ffffff", x, 1.85, LOBBY.z2-0.137, 0, 0.01);
    wm.rbox(2.2, 0.05, 0.12, 0.02, "#ffffff", x, 1.85, LOBBY.z2-0.18, 0, 0.01);       // window bars
    wm.rbox(0.05, 1.3, 0.12, 0.02, "#ffffff", x, 1.85, LOBBY.z2-0.18, 0, 0.01);
    wm.rbox(2.5, 0.08, 0.22, 0.03, "#ffffff", x, 1.16, LOBBY.z2-0.2, 0, 0.02);       // sill
  });
  decorBackRoom(m, ROOM_L, -1, "cardio"); decorBackRoom(m, ROOM_R, 1, "ortho");   // v18
  buildWings(m);                                     // v16: Respiratory and Dentistry (same mesh, no extra draw call)
  scene.add(m.build());
  // windows on the front wall, signs
  flushWalls(); flushSky();
  signPlane(signTex("CARDIOLOGY", PAL.cardio, "heart"), 2.0, 0.62, -4.5, 3.28, 0.25, 0);
  signPlane(signTex("ORTHOPEDICS", PAL.ortho, "bone"), 2.0, 0.62, 4.5, 3.28, 0.25, 0);
  signPlane(signTex("RECEPTION", PAL.counter, "i"), 1.9, 0.6, 4.6, 2.62, LOBBY.z2-0.14, Math.PI);
  signPlane(signTex("Waiting area", PAL.teal, "★"), 1.6, 0.5, -7.86, 2.1, 4.5, Math.PI/2);
  signPlane(signTex("CARDIOLOGY", PAL.cardio, "heart"), 2.0, 0.62, -4.5, 2.3, -7.84, 0);
  signPlane(signTex("ORTHOPEDICS", PAL.ortho, "bone"), 2.0, 0.62, 4.5, 2.3, -7.84, 0);
  // soft contact shading at the foot of the lobby walls
  wallShade(LOBBY.x1, LOBBY.z2, LOBBY.x2, LOBBY.z2, -1);
  wallShade(LOBBY.x1, LOBBY.z1, LOBBY.x1, LOBBY.z2, -1);
  wallShade(LOBBY.x2, LOBBY.z2, LOBBY.x2, LOBBY.z1, -1);
  blob(4.6, 8.2, 2.1, 0.35); blob(-2.2, 6.3, 0.8, 0.35); blob(-7.2, 4.5, 1.2, 0.3);
  buildWingSigns();
}

// ==================== v16: two new wings off the lobby (LD NESv16, Claude Code) ====================
// Respiratory (through a new doorway in the lobby's left wall) and Dentistry (right wall). Built with the same parts
// as Cardiology and Orthopedics: rounded coloured portal, wainscot walls, coloured floor, big signs, one merged mesh.
var ROOM_W = {x1:-14, x2:-8, z1:3, z2:10, key:"resp", name:"RESPIRATORY", col:"#3fa7dc"};
var ROOM_E = {x1:8, x2:14, z1:0, z2:6.5, key:"dental", name:"DENTISTRY", col:"#2fbf9b"};
var SIDE_DOORS = [{x:-8, z:7.45, room:"resp"}, {x:8, z:3.0, room:"dental"}];
var WORLD = {x1:-14, x2:14, z1:-8, z2:10};
function sideWall(m, X){                              // the lobby's side wall with its new doorway (gap of 1.8 m, like the back-wall doors)
  var d = SIDE_DOORS.filter(function(s){ return s.x === X; })[0];
  wallSeg(m, X, LOBBY.z1, X, d.z - 0.9, PAL.wall); wallSeg(m, X, d.z + 0.9, X, LOBBY.z2, PAL.wall);
  var col = d.room === "resp" ? ROOM_W.col : ROOM_E.col;
  [-0.95, 0.95].forEach(function(o){ wallM().rbox(0.42, 2.5, 0.26, 0.1, col, X, 1.25, d.z+o, 0, 0.05); });
  wallM().rbox(0.42, 0.42, 2.16, 0.12, col, X, 2.62, d.z, 0, 0.06);
  wallM().box(WALL_T, 0.17, 1.8, PAL.wall, X, 2.915, d.z);
  addCamBlock(X-0.21, d.z-1.08, X+0.21, d.z+1.08, 2.4, 3.0);
  [-0.95, 0.95].forEach(function(o){ addCamBlock(X-0.21, d.z+o-0.13, X+0.21, d.z+o+0.13, 0, 2.5); solids.push({x1:X-0.21, z1:d.z+o-0.13, x2:X+0.21, z2:d.z+o+0.13, h:2.5, y0:0}); });
  var sg = X < 0 ? 1 : -1;                            // floor guide line into the lobby
  m.rbox(3.0, 0.012, 0.3, 0.15, col, X + sg*1.6, 0.006, d.z, 0, 0.004);
}
function dentalChair(m, x, z){                        // a reclined dental chair facing -x, with its lamp arm and a small tray
  var c = "#5ec8b0", d = "#3a9e88";
  m.rbox(0.7, 0.35, 0.7, 0.2, PAL.metal, x, 0.18, z, 0, 0.05);
  m.rbox(0.62, 0.16, 0.95, 0.12, c, x - 0.05, 0.52, z, 0, 0.06);
  m.rbox(0.62, 0.95, 0.16, 0.1, c, x + 0.38, 0.95, z, 0, 0.06);           // backrest (upright: simple and readable)
  m.rbox(0.36, 0.22, 0.14, 0.08, d, x + 0.38, 1.52, z, 0, 0.05);           // headrest
  m.rbox(0.18, 0.12, 0.62, 0.06, d, x - 0.55, 0.48, z, 0, 0.04);           // footrest
  m.cyl(0.04, 1.6, PAL.metal, x + 0.62, 0.8, z - 0.6, 10);                 // lamp pole and arm
  m.rbox(0.06, 0.06, 0.7, 0.03, PAL.metal, x + 0.4, 1.6, z - 0.3, 0, 0.02);
  m.rbox(0.32, 0.12, 0.22, 0.06, "#fff7c2", x + 0.08, 1.58, z - 0.02, 0, 0.04);
  m.rbox(0.5, 0.05, 0.36, 0.08, "#ffffff", x - 0.15, 0.92, z - 0.72, 0, 0.02); // tray
  m.cyl(0.03, 0.4, PAL.metal, x - 0.15, 0.7, z - 0.72, 8);
  addSolid(x - 0.65, z - 0.42, x + 0.55, z + 0.42, 1.6); addSolid(x - 0.4, z - 0.95, x + 0.1, z - 0.5, 1.0);
}
function toothModel(m, x, z){                         // a big friendly tooth model on a low cabinet (the practice station)
  m.rbox(1.2, 0.8, 0.6, 0.1, "#e8f6f1", x, 0.4, z, 0, 0.05); addSolid(x - 0.6, z - 0.3, x + 0.6, z + 0.32, 1.2);
  m.rbox(1.24, 0.06, 0.64, 0.08, "#ffffff", x, 0.83, z, 0, 0.02);
  m.ball(0.2, "#ffffff", x - 0.08, 1.12, z, 1, 1.1, 0.9, 16); m.ball(0.2, "#ffffff", x + 0.08, 1.12, z, 1, 1.1, 0.9, 16);
  m.rbox(0.13, 0.28, 0.13, 0.06, "#fff6e8", x - 0.11, 0.94, z, 0, 0.05); m.rbox(0.13, 0.28, 0.13, 0.06, "#fff6e8", x + 0.11, 0.94, z, 0, 0.05);
  m.rbox(0.12, 0.05, 0.4, 0.02, "#7cc4ff", x + 0.4, 0.89, z, 0.3, 0.02);    // a toothbrush beside it
}
function buildWings(mL){                              // v16: each wing is its own merged mesh, so it is skipped when it is out of view
  var m = new Mesher(), mW = m;
  flushWalls();                                       // v18: the lobby's walls are their own mesh; each wing's walls too
  floorMesh(ROOM_W.x1, ROOM_W.z1, ROOM_W.x2, ROOM_W.z2, "#eef7ff");
  floorMesh(ROOM_E.x1, ROOM_E.z1, ROOM_E.x2, ROOM_E.z2, "#effbf6");
  // Respiratory: outer wall, back wall, front wall (the lobby wall is shared)
  var wR = "#e4f2ff", bR = "#9ccff2", wD = "#e6faf3", bD = "#8edcc4";
  wallSeg(m, ROOM_W.x1, ROOM_W.z1, ROOM_W.x1, ROOM_W.z2, wR, WALL_H, bR);
  wallSeg(m, ROOM_W.x1, ROOM_W.z1, ROOM_W.x2, ROOM_W.z1, wR, WALL_H, bR);
  wallSeg(m, ROOM_W.x1, ROOM_W.z2, ROOM_W.x2, ROOM_W.z2, wR, WALL_H, bR);
  // Respiratory: examination bed along the outer wall, the peak-flow station (a cart) on the back wall, plants
  bed(m, -13.3, 6.4, "#9ad0f5"); addSolid(-13.75, 5.45, -12.85, 7.35, 1.85);
  machineCart(m, -10.6, 3.65, "#e8f6ff");
  m.cyl(0.05, 0.22, "#ffd166", -10.45, 1.07, 3.75, 10); m.rbox(0.09, 0.09, 0.3, 0.03, "#ffffff", -10.45, 1.12, 3.95, 0, 0.02);   // a peak flow meter on the cart
  plantPot(m, -13.4, 9.4, 1.0); addSolid(-13.75, 9.05, -13.05, 9.75, 1.4);
  plantPot(m, -8.8, 3.6, 0.85); addSolid(-9.15, 3.25, -8.45, 3.95, 1.3);
  decorWing(m, ROOM_W, true, "resp");                 // v18
  scene.add(mW.build()); flushWalls(); m = new Mesher();
  // Dentistry: dental chair along the outer wall, the tooth model (practice station) on the back wall, plants  wallSeg(m, ROOM_E.x2, ROOM_E.z1, ROOM_E.x2, ROOM_E.z2, wD, WALL_H, bD);
  wallSeg(m, ROOM_E.x2, ROOM_E.z1, ROOM_E.x1, ROOM_E.z1, wD, WALL_H, bD);
  wallSeg(m, ROOM_E.x2, ROOM_E.z2, ROOM_E.x1, ROOM_E.z2, wD, WALL_H, bD);

  dentalChair(m, 12.7, 3.0);
  toothModel(m, 10.3, 0.48);
  plantPot(m, 13.4, 5.9, 0.95); addSolid(13.05, 5.55, 13.75, 6.25, 1.4);
  plantPot(m, 8.8, 0.6, 0.85); addSolid(8.45, 0.25, 9.15, 0.95, 1.3);
  decorWing(m, ROOM_E, false, "dental");              // v18
  scene.add(m.build()); flushWalls();
}
function lungsPoster(){                               // wall picture for Respiratory: two lungs like upside-down trees, and the diaphragm
  return canvasTex(256, 200, function(g, w, h){
    rr(g, 4, 4, w-8, h-8, 20); g.fillStyle = "#ffffff"; g.fill(); g.lineWidth = 6; g.strokeStyle = ROOM_W.col; g.stroke();
    g.fillStyle = "#ff9aa2"; [[-1, 92], [1, 164]].forEach(function(s){ g.beginPath(); g.ellipse(s[1], 102, 40, 58, 0, 0, 7); g.fill(); });
    g.strokeStyle = "#c0404e"; g.lineWidth = 6; g.beginPath(); g.moveTo(128, 28); g.lineTo(128, 70); g.moveTo(128, 70); g.lineTo(100, 98); g.moveTo(128, 70); g.lineTo(156, 98); g.stroke();
    g.strokeStyle = "#7a5cff"; g.lineWidth = 7; g.beginPath(); g.moveTo(52, 172); g.quadraticCurveTo(128, 150, 204, 172); g.stroke();
    g.fillStyle = "#26445a"; g.font = "800 18px system-ui, sans-serif"; g.textAlign = "center"; g.fillText("Lungs + diaphragm", 128, 192);
  });
}
function teethPoster(){                               // wall picture for Dentistry: brush twice a day
  return canvasTex(256, 200, function(g, w, h){
    rr(g, 4, 4, w-8, h-8, 20); g.fillStyle = "#ffffff"; g.fill(); g.lineWidth = 6; g.strokeStyle = ROOM_E.col; g.stroke();
    g.fillStyle = "#f4fbff"; g.strokeStyle = "#26445a"; g.lineWidth = 4;
    g.beginPath(); g.moveTo(88, 50); g.bezierCurveTo(70, 46, 66, 90, 84, 112); g.lineTo(96, 160); g.lineTo(112, 120); g.lineTo(144, 120); g.lineTo(160, 160); g.lineTo(172, 112); g.bezierCurveTo(190, 90, 186, 46, 168, 50); g.bezierCurveTo(150, 54, 106, 54, 88, 50); g.fill(); g.stroke();
    g.fillStyle = "#26445a"; g.beginPath(); g.arc(112, 84, 6, 0, 7); g.arc(144, 84, 6, 0, 7); g.fill();
    g.beginPath(); g.arc(128, 96, 14, 0.2, Math.PI - 0.2); g.stroke();
    g.font = "800 18px system-ui, sans-serif"; g.textAlign = "center"; g.fillText("Brush 2 x a day, 2 minutes", 128, 188);
  });
}
function buildWingSigns(){                            // signs above the new doorways and on the far walls; contact shading
  signPlane(signTex("RESPIRATORY", ROOM_W.col, "lungs"), 2.0, 0.62, LOBBY.x1 + 0.16, 3.28, SIDE_DOORS[0].z, Math.PI/2);
  signPlane(signTex("DENTISTRY", ROOM_E.col, "tooth"), 2.0, 0.62, LOBBY.x2 - 0.16, 3.28, SIDE_DOORS[1].z, -Math.PI/2);
  signPlane(signTex("RESPIRATORY", ROOM_W.col, "lungs"), 2.0, 0.62, ROOM_W.x1 + 0.16, 2.3, 7.0, Math.PI/2);
  signPlane(signTex("DENTISTRY", ROOM_E.col, "tooth"), 2.0, 0.62, ROOM_E.x2 - 0.16, 2.3, 4.6, -Math.PI/2);
  signPlane(lungsPoster(), 1.3, 1.02, -12.0, 1.85, ROOM_W.z1 + 0.15, 0);
  signPlane(teethPoster(), 1.3, 1.02, 12.3, 1.85, ROOM_E.z1 + 0.15, 0);
  wallShade(ROOM_W.x1, ROOM_W.z2, ROOM_W.x1, ROOM_W.z1, 1); wallShade(ROOM_E.x2, ROOM_E.z1, ROOM_E.x2, ROOM_E.z2, 1);
  blob(-13.3, 6.4, 1.0, 0.3); blob(-10.6, 3.65, 0.7, 0.35); blob(12.7, 3.0, 0.9, 0.3); blob(10.3, 0.48, 0.7, 0.35);
}

// ==================== v16: fewer draw calls, same picture ====================
// The floors, the soft floor shadows and the shading at the foot of the walls never move, so after the hospital is
// built they are merged into one mesh each (UV repeat and tint baked into the vertices). Nothing looks different.
function mergeMeshes(list, mat, bake){
  var pos = [], nor = [], uv = [], col = [], idx = [], off = 0, cs = 3;
  list.forEach(function(m){
    m.updateMatrixWorld(true);
    var g = m.geometry.clone(); g.applyMatrix4(m.matrixWorld);
    var b = bake(m), P = g.attributes.position, Nn = g.attributes.normal, U = g.attributes.uv; cs = b.alpha === undefined ? 3 : 4;
    for(var i = 0; i < P.count; i++){
      pos.push(P.getX(i), P.getY(i), P.getZ(i));
      if(Nn) nor.push(Nn.getX(i), Nn.getY(i), Nn.getZ(i));
      if(U) uv.push(U.getX(i)*b.ru, U.getY(i)*b.rv);
      col.push(b.c.r, b.c.g, b.c.b); if(cs === 4) col.push(b.alpha);
    }
    var I = g.index; for(var j = 0; j < I.count; j++) idx.push(I.getX(j) + off);
    off += P.count; g.dispose(); scene.remove(m); m.geometry.dispose();
  });
  var G = new T.BufferGeometry();
  G.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  if(nor.length) G.setAttribute("normal", new T.Float32BufferAttribute(nor, 3));
  if(uv.length) G.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  G.setAttribute("color", new T.Float32BufferAttribute(col, cs)); G.setIndex(idx);
  var M = new T.Mesh(G, mat); scene.add(M); return M;
}
function batchStatic(){
  var top = scene.children.slice(), white = new T.Color(1, 1, 1);
  var floors = top.filter(function(o){ return o.isMesh && o.userData.floor; });
  if(floors.length > 1){
    floors.forEach(function(m){ m.userData.rep = [m.material.map.repeat.x, m.material.map.repeat.y]; });
    var ft = floors[0].material.map; ft.repeat.set(1, 1);
    mergeMeshes(floors, new T.MeshLambertMaterial({map: ft, vertexColors: true}), function(m){ return {ru: m.userData.rep[0], rv: m.userData.rep[1], c: m.userData.tint}; })
      .userData.floor = true;
    floors.forEach(function(m){ if(m.material.map !== ft) m.material.map.dispose(); m.material.dispose(); });
  }
  [[shadowTex, 1], [aoTex, 1]].forEach(function(k){
    var list = top.filter(function(o){ return o.isMesh && o.parent === scene && o.material && o.material.map === k[0] && o.material.isMeshBasicMaterial; });
    if(list.length < 2) return;
    var M = mergeMeshes(list, new T.MeshBasicMaterial({map: k[0], transparent: true, depthWrite: false, vertexColors: true}), function(m){ return {ru: 1, rv: 1, c: white, alpha: m.material.opacity}; });
    M.renderOrder = k[1];
    list.forEach(function(m){ m.material.dispose(); });
  });
}

// ==================== v17: Floors 2 and 3 (same rounded cartoon template as the ground floor) ====================
// Each upper floor copies the approved ground-floor plan: a hall with waiting chairs and a nurse station, two rooms
// behind it and two side wings. A lift beside reception (doors on the hall's right wall) joins the floors. Only the floor
// you are on is drawn and checked for collisions; the others keep living (patients and staff move) but are hidden.
var FLOOR_PLAN = [{"floor": 1, "ox": 40, "slots": {"backL": {"key": "ent", "name": "Ear, Nose & Throat", "col": "#9b7bea", "icon": "👂"}, "backR": {"key": "optic", "name": "Optometry", "col": "#4f8ff7", "icon": "👁️"}, "wingW": {"key": "derm", "name": "Dermatology", "col": "#f08aa0", "icon": "🩹"}, "wingE": {"key": "neuro", "name": "Neurology", "col": "#b46ad8", "icon": "🧠"}}}, {"floor": 2, "ox": 80, "slots": {"backL": {"key": "gastro", "name": "Gastroenterology", "col": "#f0a33a", "icon": "🍽️"}, "backR": {"key": "kidney", "name": "Nephrology & Urology", "col": "#38b6c8", "icon": "💧"}, "wingW": {"key": "immune", "name": "Immunology", "col": "#5cb85c", "icon": "🛡️"}, "wingE": {"key": "endo", "name": "Endocrinology", "col": "#e57373", "icon": "📏"}}}];                        // [{floor, ox, slots: {backL, backR, wingW, wingE}: {key, name, col, icon}}]
var LIFTS = [{x: 7.15, z: 7.0}, {x: 47.15, z: 7.0}, {x: 87.15, z: 7.0}];
var floorGroups = [null, null, null], curFloor = 0, solidsAll = null, wallsAll = null;
var DEPT_ROOMS = {};                                   // key -> room rectangle (for the minimap)
function sideWallAt(m, X, doorZ, col, z1, z2){         // a hall side wall with a doorway (1.8 m gap) and a rounded portal
  wallSeg(m, X, z1, X, doorZ - 0.9, PAL.wall); wallSeg(m, X, doorZ + 0.9, X, z2, PAL.wall);
  [-0.95, 0.95].forEach(function(o){ wallM().rbox(0.42, 2.5, 0.26, 0.1, col, X, 1.25, doorZ+o, 0, 0.05); solids.push({x1:X-0.21, z1:doorZ+o-0.13, x2:X+0.21, z2:doorZ+o+0.13, h:2.5, y0:0}); addCamBlock(X-0.21, doorZ+o-0.13, X+0.21, doorZ+o+0.13, 0, 2.5); });
  wallM().rbox(0.42, 0.42, 2.16, 0.12, col, X, 2.62, doorZ, 0, 0.06); wallM().box(WALL_T, 0.17, 1.8, PAL.wall, X, 2.915, doorZ);
  addCamBlock(X-0.21, doorZ-1.08, X+0.21, doorZ+1.08, 2.4, 3.0);
  m.rbox(3.0, 0.012, 0.3, 0.15, col, X + (doorZ > 5 ? 1.6 : -1.6), 0.006, doorZ, 0, 0.004);   // guide line into the hall
}
function liftDoors(m, X, Z){                           // lift doors drawn on a wall (inner face at X - 0.13), with a frame, buttons and a sign
  var x = X - 0.16;
  m = wallM();                                        // v18: part of the wall
  m.rbox(0.08, 2.5, 1.7, 0.08, "#9fb3c8", x, 1.25, Z, 0, 0.03);
  m.rbox(0.06, 2.25, 0.66, 0.04, "#dfe8f1", x - 0.04, 1.14, Z - 0.34, 0, 0.02); m.rbox(0.06, 2.25, 0.66, 0.04, "#dfe8f1", x - 0.04, 1.14, Z + 0.34, 0, 0.02);
  m.rbox(0.05, 2.2, 0.03, 0.01, "#7d93a8", x - 0.07, 1.14, Z, 0, 0.01);
  m.rbox(0.06, 0.34, 0.16, 0.04, "#26445a", x - 0.03, 1.2, Z - 1.05, 0, 0.02); m.ball(0.035, "#ffd166", x - 0.07, 1.27, Z - 1.05, 1, 1, 1, 10); m.ball(0.035, "#ffd166", x - 0.07, 1.13, Z - 1.05, 1, 1, 1, 10);
}
function liftSign(X, Z, text){ signPlane(signTex(text, "#26445a", "⇅"), 1.6, 0.5, X - 0.2, 2.75, Z, -Math.PI/2); }
// department equipment (the lesson station) for each new specialty: simple, readable shapes
var STATION_PROPS = {
  ent: function(m, x, z){ machineCart(m, x, z, "#efe7ff"); m.ball(0.16, "#f6b7b7", x + 0.18, 1.12, z + 0.05, 0.6, 1, 0.9, 14); m.ball(0.07, "#c98a8a", x + 0.13, 1.12, z + 0.09, 1, 1, 1, 10); },
  optic: function(m, x, z){ machineCart(m, x, z, "#e6f0ff"); [-0.14, 0.14].forEach(function(o){ m.cyl(0.1, 0.06, "#26445a", x + o, 1.12, z + 0.1, 18); m.cyl(0.07, 0.07, "#9fd3ff", x + o, 1.12, z + 0.13, 18); }); },
  derm: function(m, x, z){ machineCart(m, x, z, "#fff0f3"); m.rbox(0.5, 0.06, 0.3, 0.04, "#f7c6a5", x, 1.0, z + 0.05, 0, 0.02); m.rbox(0.5, 0.06, 0.3, 0.04, "#f29a8a", x, 1.06, z + 0.05, 0, 0.02); m.rbox(0.5, 0.06, 0.3, 0.04, "#ffe7a3", x, 1.12, z + 0.05, 0, 0.02);
    m.cyl(0.03, 1.6, PAL.metal, x + 0.7, 0.8, z, 10); m.ball(0.14, "#fff7c2", x + 0.6, 1.62, z + 0.12, 1, 0.6, 1, 12); addSolid(x + 0.6, z - 0.1, x + 0.8, z + 0.1, 1.7); },
  neuro: function(m, x, z){ machineCart(m, x, z, "#f4e8ff"); [[-0.1, 0], [0.1, 0], [0, 0.06]].forEach(function(o){ m.ball(0.13, "#f3a6c8", x + o[0], 1.13 + o[1], z + 0.06, 1, 0.8, 1, 14); }); m.rbox(0.05, 0.05, 0.3, 0.02, "#c0392b", x + 0.32, 0.98, z + 0.1, 0.4, 0.02); },
  gastro: function(m, x, z){ machineCart(m, x, z, "#fff4e0"); m.cyl(0.24, 0.03, "#ffffff", x, 0.99, z + 0.05, 24); [["#58b368", -0.08, -0.06], ["#ff8a65", 0.08, -0.06], ["#ffd166", -0.08, 0.08], ["#b388ff", 0.08, 0.08]].forEach(function(f){ m.ball(0.07, f[0], x + f[1], 1.03, z + 0.05 + f[2], 1, 0.6, 1, 10); }); },
  kidney: function(m, x, z){ machineCart(m, x, z, "#e3f8fb"); [-0.12, 0.12].forEach(function(o){ m.ball(0.12, "#a5503d", x + o, 1.06, z + 0.05, 0.7, 1.1, 0.6, 14); }); m.cyl(0.13, 0.5, "#9fdcff", x + 0.75, 1.05, z, 16); m.rbox(0.36, 0.8, 0.36, 0.06, "#ffffff", x + 0.75, 0.4, z, 0, 0.04); addSolid(x + 0.55, z - 0.2, x + 0.95, z + 0.2, 1.3); },
  immune: function(m, x, z){ machineCart(m, x, z, "#e8f8e8"); m.rbox(0.7, 0.12, 0.45, 0.06, "#ffffff", x + 0.95, 0.85, z, 0, 0.03); m.cyl(0.03, 0.3, PAL.metal, x + 0.95, 1.05, z - 0.12, 8); m.ball(0.05, "#7cc4ff", x + 1.1, 0.95, z + 0.05, 1, 1, 1, 8); m.rbox(0.62, 0.8, 0.45, 0.06, "#cfd8dc", x + 0.95, 0.4, z, 0, 0.04); addSolid(x + 0.62, z - 0.25, x + 1.28, z + 0.25, 1.0); },
  endo: function(m, x, z){ machineCart(m, x, z, "#ffecec"); m.rbox(0.25, 2.1, 0.06, 0.04, "#ffffff", x + 0.8, 1.05, z - 0.25, 0, 0.02); for(var i = 0; i < 8; i++) m.rbox(0.12, 0.012, 0.07, 0.004, "#e57373", x + 0.75, 0.35 + i*0.22, z - 0.21, 0, 0.004); m.rbox(0.4, 0.06, 0.4, 0.05, "#455a64", x + 0.8, 0.03, z + 0.1, 0, 0.02); addSolid(x + 0.62, z - 0.32, x + 1.0, z + 0.32, 2.1); }};
function deptSign(d){ return signTex(d.name.toUpperCase(), d.col, d.icon); }
function buildUpperFloor(F){
  var ox = F.ox, g = new T.Group(), keep = scene;
  g.userData.floor = F.floor; scene.add(g); floorGroups[F.floor] = g;
  scene = g;                                           // everything built below goes into this floor's group
  var m = new Mesher(), S = F.slots;
  var H = {x1: ox - 8, x2: ox + 8, z1: 0, z2: 10};
  var RL = {x1: ox - 8, x2: ox - 0.9, z1: -8, z2: 0}, RR = {x1: ox + 0.9, x2: ox + 8, z1: -8, z2: 0}, RW = {x1: ox - 14, x2: ox - 8, z1: 3, z2: 10}, RE = {x1: ox + 8, x2: ox + 14, z1: 0, z2: 6.5};
  DEPT_ROOMS[S.backL.key] = RL; DEPT_ROOMS[S.backR.key] = RR; DEPT_ROOMS[S.wingW.key] = RW; DEPT_ROOMS[S.wingE.key] = RE;
  floorMesh(H.x1, H.z1, H.x2, H.z2, PAL.floor);
  [[RL, S.backL], [RR, S.backR], [RW, S.wingW], [RE, S.wingE]].forEach(function(r){ floorMesh(r[0].x1, r[0].z1, r[0].x2, r[0].z2, shade(r[1].col, 0.33)); });
  // hall: front wall (windows, no entrance), side walls with doorways, back wall with two doorways
  wallSeg(m, H.x1, H.z2, H.x2, H.z2, PAL.wall);
  sideWallAt(m, H.x1, 7.45, S.wingW.col, H.z1, H.z2); sideWallAt(m, H.x2, 3.0, S.wingE.col, H.z1, H.z2);
  wallSeg(m, H.x1, 0, ox - 5.4, 0, PAL.wall); wallSeg(m, ox - 3.6, 0, ox + 3.6, 0, PAL.wall); wallSeg(m, ox + 5.4, 0, H.x2, 0, PAL.wall);
  [[ox - 4.5, S.backL], [ox + 4.5, S.backR]].forEach(function(dd){ var x = dd[0], col = dd[1].col;
    [-0.95, 0.95].forEach(function(o){ wallM().rbox(0.26, 2.5, 0.42, 0.1, col, x+o, 1.25, 0, 0, 0.05); solids.push({x1:x+o-0.13, z1:-0.21, x2:x+o+0.13, z2:0.21, h:2.5, y0:0}); addCamBlock(x+o-0.13, -0.21, x+o+0.13, 0.21, 0, 2.5); });
    wallM().rbox(2.16, 0.42, 0.42, 0.12, col, x, 2.62, 0, 0, 0.06); addCamBlock(x-1.08, -0.21, x+1.08, 0.21, 2.4, 3.0);
    m.rbox(0.3, 0.012, 6.0, 0.15, col, x, 0.006, 3.1, 0, 0.004); });
  // the four rooms: walls in their own colours, a bed (or chair), the department's lesson station
  [[RL, S.backL, "back", -1], [RR, S.backR, "back", 1]].forEach(function(r){ var R = r[0], d = r[1], wc = shade(d.col, 0.36), band = shade(d.col, 0.12);
    wallSeg(m, R.x1, R.z1, R.x2, R.z1, wc, WALL_H, band);
    var outerX = r[3] < 0 ? R.x1 : R.x2, innerX = r[3] < 0 ? R.x2 : R.x1;
    wallSeg(m, outerX, R.z1, outerX, R.z2, wc, WALL_H, band); wallSeg(m, innerX, R.z1, innerX, R.z2, wc, WALL_H, band);
    var bx = ox + r[3]*7.3; bed(m, bx, -1.6, shade(d.col, 0.2)); addSolid(bx - 0.45, -2.55, bx + 0.45, -0.65, 1.85);
    STATION_PROPS[d.key](m, ox + r[3]*4.5, -6.6); plantPot(m, ox + r[3]*1.6, -7.3, 0.9); decorBackRoom(m, R, r[3], d.key); });
  var wW = shade(S.wingW.col, 0.36), bW = shade(S.wingW.col, 0.12), wE = shade(S.wingE.col, 0.36), bE = shade(S.wingE.col, 0.12);
  wallSeg(m, RW.x1, RW.z1, RW.x1, RW.z2, wW, WALL_H, bW); wallSeg(m, RW.x1, RW.z1, RW.x2, RW.z1, wW, WALL_H, bW); wallSeg(m, RW.x1, RW.z2, RW.x2, RW.z2, wW, WALL_H, bW);
  wallSeg(m, RE.x2, RE.z1, RE.x2, RE.z2, wE, WALL_H, bE); wallSeg(m, RE.x2, RE.z1, RE.x1, RE.z1, wE, WALL_H, bE); wallSeg(m, RE.x2, RE.z2, RE.x1, RE.z2, wE, WALL_H, bE);
  bed(m, ox - 13.3, 6.4, shade(S.wingW.col, 0.2)); addSolid(ox - 13.75, 5.45, ox - 12.85, 7.35, 1.85);
  STATION_PROPS[S.wingW.key](m, ox - 10.6, 3.65); plantPot(m, ox - 13.4, 9.4, 1.0); addSolid(ox - 13.75, 9.05, ox - 13.05, 9.75, 1.4);
  bed(m, ox + 12.9, 3.0, shade(S.wingE.col, 0.2)); addSolid(ox + 12.45, 2.05, ox + 13.35, 3.95, 1.85);
  STATION_PROPS[S.wingE.key](m, ox + 10.3, 0.6); plantPot(m, ox + 13.4, 5.9, 0.95); addSolid(ox + 13.05, 5.55, ox + 13.75, 6.25, 1.4);
  decorWing(m, RW, true, S.wingW.key, true); decorWing(m, RE, false, S.wingE.key, true);   // v18
  buildOutside(ox, F.floor); flushSky();
  // hall furniture: nurse station, waiting chairs, rug and table, plants
  m.rbox(3.3, 1.05, 1.15, 0.5, PAL.counter, ox + 4.6, 0.525, 8.2, 0, 0.06); addSolid(ox + 2.9, 7.6, ox + 6.3, 8.8, 1.2);
  m.rbox(3.5, 0.08, 1.3, 0.55, PAL.counterTop, ox + 4.6, 1.09, 8.2, 0, 0.03);
  [3.3, 4.1, 4.9, 5.7].forEach(function(z, i){ chair(m, ox - 7.2, z, Math.PI/2, i%2 ? PAL.seat : PAL.seat2); }); addSolid(ox - 7.6, 2.9, ox - 6.8, 6.1, 1.1);
  m.cyl(1.3, 0.008, PAL.rug, ox - 2.2, 0.004, 6.3, 40); m.rbox(1.0, 0.36, 0.6, 0.25, PAL.wood, ox - 2.2, 0.18, 6.3, 0, 0.05); addSolid(ox - 2.7, 6.0, ox - 1.7, 6.6, 0.4);
  plantPot(m, ox - 7.2, 9.2, 1.25); addSolid(ox - 7.6, 8.8, ox - 6.8, 9.6, 1.5);
  [-6.6, -2.4, 2.4, 6.6].forEach(function(x){ plantPot(m, ox + x, 0.55, 0.9); addSolid(ox + x - 0.3, 0.25, ox + x + 0.3, 0.85, 1.3); });
  liftDoors(m, H.x2, 7.7);
  scene.add(m.build()); flushWalls();
  // signs, windows, directory, lift sign, floor name
  [[ox - 4.5, 3.28, 0.25, 0, S.backL], [ox + 4.5, 3.28, 0.25, 0, S.backR], [H.x1 + 0.16, 3.28, 7.45, Math.PI/2, S.wingW], [H.x2 - 0.16, 3.28, 3.0, -Math.PI/2, S.wingE]].forEach(function(sg){ signPlane(deptSign(sg[4]), 2.0, 0.62, sg[0], sg[1], sg[2], sg[3]); });
  signPlane(deptSign(S.backL), 2.0, 0.62, ox - 4.5, 2.3, -7.84, 0); signPlane(deptSign(S.backR), 2.0, 0.62, ox + 4.5, 2.3, -7.84, 0);
  signPlane(deptSign(S.wingW), 2.0, 0.62, RW.x1 + 0.16, 2.3, 7.0, Math.PI/2); signPlane(deptSign(S.wingE), 2.0, 0.62, RE.x2 - 0.16, 2.3, 4.6, -Math.PI/2);
  signPlane(signTex("NURSE STATION", PAL.counter, "+"), 1.9, 0.6, ox + 4.6, 2.62, H.z2 - 0.14, Math.PI);
  signPlane(signTex(FLOOR_NAMES[F.floor].toUpperCase(), "#26445a", String(F.floor + 1)), 1.8, 0.56, ox - 1.8, 2.55, H.z2 - 0.14, Math.PI);
  liftSign(H.x2, 7.7, "LIFT");
  buildDirectoryBoard(ox + 0.9, H.z2 - 0.14, Math.PI);
  wallShade(H.x1, H.z2, H.x2, H.z2, -1);
  blob(ox + 4.6, 8.2, 2.1, 0.35); blob(ox - 2.2, 6.3, 0.8, 0.35); blob(ox - 7.2, 4.5, 1.2, 0.3);
  // the lesson stations and the lift as things you can use (rings like the ground floor's)
  [[S.backL, ox - 4.5, -6.2], [S.backR, ox + 4.5, -6.2], [S.wingW, ox - 10.6, 4.45], [S.wingE, ox + 10.3, 1.4]].forEach(function(st){
    interactables.push({id: "st-" + st[0].key, dept: st[0].key, x: st[1], z: st[2], range: 1.6, label: st[0].name + " lessons", col: st[0].col}); });
  interactables.push({id: "lift", x: LIFTS[F.floor].x, z: LIFTS[F.floor].z, range: 1.3, label: "Lift (Ground floor, Floor 2, Floor 3)", col: "#26445a"});
  interactables.push({id: "dir", x: ox + 0.9, z: 9.0, range: 1.3, label: "Hospital directory", col: "#14b8a6"});
  scene = keep;
}
function buildGroundLift(){                            // the ground floor's lift beside reception
  liftDoors(null, LOBBY.x2, 7.7); flushWalls();
  liftSign(LOBBY.x2, 7.7, "LIFT · Floors 2 & 3");
  interactables.push({id: "lift", x: LIFTS[0].x, z: LIFTS[0].z, range: 1.3, label: "Lift to Floors 2 and 3", col: "#26445a"});
}
function partitionFloors(){                            // after building: the ground floor's objects into their own group; collision lists per floor
  var g = new T.Group(); g.userData.floor = 0;
  scene.children.slice().forEach(function(o){
    if(o.isLight || o.isCamera || (typeof player !== "undefined" && player && o === player.group) || o.userData.floor !== undefined || o.userData.npc || o.userData.keep) return;
    g.add(o);
  });
  scene.add(g); floorGroups[0] = g;
  solidsAll = solids.slice(); wallsAll = walls.slice();
  showFloor(floorOf(playerPos.x));
}
function inFloor(b, f){ return floorOf((b.x1 + b.x2)/2) === f; }
function showFloor(f){
  curFloor = f;
  floorGroups.forEach(function(g, i){ if(g) g.visible = i === f; });
  if(solidsAll){ solids = solidsAll.filter(function(b){ return inFloor(b, f); }); walls = wallsAll.filter(function(b){ return inFloor(b, f); }); }
}

