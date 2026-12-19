// ---------- equipment ----------
function machineCart(m, x, z, screenCol){
  m.rbox(0.82, 0.8, 0.62, 0.12, PAL.white, x, 0.48, z, 0, 0.05); addSolid(x-0.45, z-0.35, x+0.45, z+0.35, 1.9);
  m.rbox(0.92, 0.06, 0.72, 0.14, PAL.metal, x, 0.9, z, 0, 0.02);
  m.cyl(0.035, 0.6, PAL.metal, x, 1.2, z - 0.1, 10);
  [[-0.3,-0.22],[0.3,-0.22],[-0.3,0.22],[0.3,0.22]].forEach(function(o){ m.ball(0.06, PAL.dark, x+o[0], 0.06, z+o[1], 1, 1, 1, 10); });
  m.rbox(0.7, 0.48, 0.08, 0.08, screenCol, x, 1.62, z - 0.1, 0, 0.03);
  m.rbox(0.5, 0.04, 0.3, 0.05, "#dfe8ee", x, 0.95, z + 0.12, 0, 0.01);
}
function bed(m, x, z, blanket){
  m.rbox(0.95, 0.45, 1.9, 0.18, PAL.white, x, 0.45, z, 0, 0.06);
  m.rbox(0.9, 0.12, 1.15, 0.16, blanket, x, 0.72, z + 0.3, 0, 0.05);
  m.rbox(0.7, 0.12, 0.38, 0.14, "#ffffff", x, 0.74, z - 0.65, 0, 0.05);
  m.rbox(0.95, 0.8, 0.08, 0.1, PAL.metal, x, 0.6, z - 0.95, 0, 0.03);
}
function buildEquipment(){
  var m = new Mesher();
  machineCart(m, -4.5, -6.6, PAL.screen);            // ECG machine in Cardiology
  machineCart(m, 4.5, -6.6, "#eef6ff");              // X-ray viewer in Orthopedics
  bed(m, 7.3, -1.6, PAL.blanketB); addSolid(6.85, -2.55, 7.75, -0.65, 1.85);
  bed(m, -7.3, -1.6, PAL.blanketA); addSolid(-7.75, -2.55, -6.85, -0.65, 1.85);
  plantPot(m, -1.6, -7.3, 0.9); plantPot(m, 1.6, -7.3, 0.9);   // (these two join the reward walls' mesh, which is flushed next)
  scene.add(m.build());
  var xr = canvasTex(256, 180, function(g, w, h){
    g.fillStyle="#1c2b3a"; g.fillRect(0,0,w,h); g.fillStyle="#e8f4ff";
    bonePath(g, w*0.5, h*0.5, 60); g.fill();
  });
  signPlane(xr, 0.6, 0.42, 4.5, 1.62, -6.55, 0);
  blob(-4.5, -6.6, 0.7, 0.35); blob(4.5, -6.6, 0.7, 0.35);
}

// animated vital-signs screen on the ECG cart (~8 Hz, paused with reduced motion)
var monCv, monCtx, monTex;
function buildMonitor(){
  monCv = document.createElement("canvas"); monCv.width=256; monCv.height=128;
  monCtx = monCv.getContext("2d");
  monTex = new T.CanvasTexture(monCv); monTex.colorSpace = T.SRGBColorSpace;
  var mesh = new T.Mesh(new T.PlaneGeometry(0.6,0.4), new T.MeshBasicMaterial({map:monTex}));
  mesh.position.set(-4.5, 1.62, -6.55);
  scene.add(mesh);
  drawMonitor(0);
}
function ecgY(ph){ // one heartbeat, ph in [0,1): P up, QRS tall up, T up — baseline 60
  if(ph<0.10) return 60-9*Math.sin(ph/0.10*Math.PI);
  if(ph<0.16) return 60+4*Math.sin((ph-0.10)/0.06*Math.PI);
  if(ph<0.26) return 60-40*Math.sin((ph-0.16)/0.10*Math.PI);
  if(ph<0.32) return 60+12*Math.sin((ph-0.26)/0.06*Math.PI);
  if(ph<0.55) return 60-15*Math.sin((ph-0.32)/0.23*Math.PI);
  return 60;
}
function drawMonitor(t){
  var g=monCtx; g.fillStyle="#0e1b26"; g.fillRect(0,0,256,128);
  g.strokeStyle="#4ee08a"; g.lineWidth=3; g.beginPath();
  for(var x=0;x<256;x++){ var y=ecgY(((t*1.6 + x*0.0375)%1.3)/1.3); g.lineTo(x, y*1.1+4); }
  g.stroke();
  g.fillStyle="#4ee08a"; g.font="bold 24px system-ui, sans-serif";
  g.fillText("♥ " + (72+Math.round(3*Math.sin(t*0.7))), 12, 30);
  g.fillStyle="#7fd3ff"; g.fillText("SpO2 98", 12, 118);
  monTex.needsUpdate=true;
}

