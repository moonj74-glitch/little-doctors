// ---------- merged geometry with per-vertex colours; smooth shapes (spheres, capsules, rounded boxes, lathes) ----------
function Mesher(mat){ this.parts = []; this.mat = mat; }
Mesher.prototype.add = function(geo, color, x, y, z, rx, ry, rz, sx, sy, sz){
  var m = new T.Matrix4().compose(new T.Vector3(x||0, y||0, z||0), new T.Quaternion().setFromEuler(new T.Euler(rx||0, ry||0, rz||0)),
    new T.Vector3(sx||1, sy||sx||1, sz||sx||1));
  var g = geo.index ? geo.toNonIndexed() : geo;
  if(g.attributes.uv) g.deleteAttribute("uv");
  if(g.attributes.uv2) g.deleteAttribute("uv2");
  g.applyMatrix4(m);
  var c = new T.Color(color), n = g.attributes.position.count, col = new Float32Array(n*3);
  for(var i=0;i<n;i++){ col[i*3]=c.r; col[i*3+1]=c.g; col[i*3+2]=c.b; }
  g.setAttribute("color", new T.BufferAttribute(col,3));
  this.parts.push(g);
  return g;
};
Mesher.prototype.box = function(w,h,d,color,x,y,z,ry){ return this.add(new T.BoxGeometry(w,h,d), color, x,y,z, 0, ry||0, 0); };
Mesher.prototype.cyl = function(r,h,color,x,y,z,seg){ return this.add(new T.CylinderGeometry(r,r,h,seg||14), color, x,y,z); };
Mesher.prototype.ball = function(r,color,x,y,z,sx,sy,sz,seg){ seg = Math.min(seg||14, 18); return this.add(new T.SphereGeometry(r, seg, Math.max(6, Math.round(seg*0.65))), color, x,y,z, 0,0,0, sx,sy,sz); };
Mesher.prototype.cap = function(r,len,color,x,y,z,rx,ry,rz){ return this.add(new T.CapsuleGeometry(r, len, 4, 12), color, x,y,z, rx,ry,rz); };
function roundRectShape(w, d, r){
  var s = new T.Shape(), x = -w/2, y = -d/2; r = Math.max(0.001, Math.min(r, w/2, d/2));
  s.moveTo(x+r, y); s.lineTo(x+w-r, y); s.quadraticCurveTo(x+w, y, x+w, y+r); s.lineTo(x+w, y+d-r);
  s.quadraticCurveTo(x+w, y+d, x+w-r, y+d); s.lineTo(x+r, y+d); s.quadraticCurveTo(x, y+d, x, y+d-r); s.lineTo(x, y+r); s.quadraticCurveTo(x, y, x+r, y);
  return s;
}
// Rounded box: w (x) × h (y) × d (z), corner radius r (plan view) and bevel b (edges), centred on x,y,z.
Mesher.prototype.rbox = function(w,h,d,r,color,x,y,z,ry,b){
  b = Math.min(b===undefined ? Math.min(0.04, h/4) : b, h/2.2, w/4, d/4);
  var g = new T.ExtrudeGeometry(roundRectShape(w-2*b, d-2*b, Math.max(0.001, r-b)), {depth: Math.max(0.001, h-2*b), bevelEnabled: b>0.002, bevelThickness: b, bevelSize: b, bevelSegments: 1, curveSegments: 3});
  g.rotateX(-Math.PI/2); g.translate(0, -(h-2*b)/2, 0);
  return this.add(g, color, x, y, z, 0, ry||0, 0);
};
Mesher.prototype.lathe = function(pts, color, x, y, z, seg){ return this.add(new T.LatheGeometry(pts.map(function(p){ return new T.Vector2(p[0], p[1]); }), seg||20), color, x, y, z); };
Mesher.prototype.build = function(mat){
  if(!this.parts.length) return null;
  var total=0; this.parts.forEach(function(g){ total+=g.attributes.position.count; });
  var pos=new Float32Array(total*3), nor=new Float32Array(total*3), col=new Float32Array(total*3), o=0;
  this.parts.forEach(function(g){
    var n=g.attributes.position.count;
    pos.set(g.attributes.position.array,o*3); nor.set(g.attributes.normal.array,o*3); col.set(g.attributes.color.array,o*3);
    o+=n; g.dispose();
  });
  var geo=new T.BufferGeometry();
  geo.setAttribute("position", new T.BufferAttribute(pos,3));
  geo.setAttribute("normal", new T.BufferAttribute(nor,3));
  geo.setAttribute("color", new T.BufferAttribute(col,3));
  geo.computeBoundingSphere();
  this.parts=[];
  return new T.Mesh(geo, mat || this.mat || flatMat);
};
// A dark "inverted hull" copy pushed out along the normals: the cartoon outline (characters only).
var outlineMat;
var outlineMatMe = null;                              // v19: the player's own outline never opens up
function outlineOf(mesh, w, mat){
  var g = mesh.geometry.clone(), p = g.attributes.position.array, n = g.attributes.normal.array;
  for(var i=0;i<p.length;i++) p[i] += n[i]*w;
  g.attributes.position.needsUpdate = true; g.computeBoundingSphere();
  var o = new T.Mesh(g, mat || outlineMat); o.renderOrder = -1;
  return o;
}

var flatMat; // NESv12: cartoon toon material (vertex colours, 3-band shading); name kept for the shared code
var toonGrad;
function toonMat(extra){ return new T.MeshToonMaterial(Object.assign({vertexColors:true, gradientMap: toonGrad}, extra||{})); }
// ==================== v18: walls that never hide the player (LD NESv21, Claude Code) ====================
// Walls, door frames, windows, lift doors, wall signs and boards are drawn with a material that leaves a soft round
// hole wherever they stand between the camera and the player (a cone from the camera to the player's chest). The
// camera can then simply stay where it is asked to be: it no longer has to come close or climb to see past a wall.
// ?oldcam keeps the v14-v17 line-of-sight camera (walls solid) for comparison.
var CUTAWAY = !/[?&]oldcam\b/.test(location.search);
var CUT = {a: {value: new T.Vector3()}, b: {value: new T.Vector3(0, 1, 0)}, r: {value: 0}, end: {value: 0}, near: {value: 0}, p: {value: 0}};   // v19: p = people open up too (off in staged lessons and the start screen)
function cutCompile(sh){
  sh.uniforms.uCutA = CUT.a; sh.uniforms.uCutB = CUT.b; sh.uniforms.uCutR = CUT.r; sh.uniforms.uCutEnd = CUT.end; sh.uniforms.uCutNear = CUT.near;
  sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vCutW;")
    .replace("#include <begin_vertex>", "#include <begin_vertex>\nvCutW = (modelMatrix * vec4(transformed, 1.0)).xyz;");
  sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vCutW;\nuniform vec3 uCutA;\nuniform vec3 uCutB;\nuniform float uCutR;\nuniform float uCutEnd;\nuniform float uCutNear;")
    .replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\n" +
      "if(uCutR > 0.0){ vec3 cAB = uCutB - uCutA; float cT = dot(vCutW - uCutA, cAB) / dot(cAB, cAB);\n" +
      "  float cN = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));\n" +
      "  if(length(vCutW - uCutA) < uCutNear*(0.82 + 0.18*cN)) discard;\n" +          // wall parts right in front of the lens (a door sign, a wall top)
      "  if(cT > 0.03 && cT < uCutEnd){ float cD = length(vCutW - (uCutA + cAB*cT)) / (uCutR*cT);\n" +
      "    if(cD < 0.74 + 0.26*cN) discard; } }");
}
function cutPatch(mat){ mat.onBeforeCompile = cutCompile; return mat; }
// v19: other people. Someone standing between the camera and the player gets a smaller hole (about an arm's width round the
// line to the player's chest), never within half a metre of the player, and only while the hallway camera is in use.
function cutCompilePeople(sh){
  sh.uniforms.uCutA = CUT.a; sh.uniforms.uCutB = CUT.b; sh.uniforms.uCutP = CUT.p;
  sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vCutW;")
    .replace("#include <begin_vertex>", "#include <begin_vertex>\nvCutW = (modelMatrix * vec4(transformed, 1.0)).xyz;");
  sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vCutW;\nuniform vec3 uCutA;\nuniform vec3 uCutB;\nuniform float uCutP;")
    .replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\n" +
      "if(uCutP > 0.0){ vec3 cAB = uCutB - uCutA; float cL = length(cAB); float cT = dot(vCutW - uCutA, cAB) / (cL*cL);\n" +
      "  float cN = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));\n" +
      "  if(length(vCutW - uCutA) < 0.7*(0.82 + 0.18*cN)) discard;\n" +
      "  if(cT > 0.04 && cT < 1.0 - 0.5/max(cL, 0.8)){ float cD = length(vCutW - (uCutA + cAB*cT)) / (0.5*cT + 0.12);\n" +
      "    if(cD < 0.74 + 0.26*cN) discard; } }");
}
function cutPatchPeople(mat){ mat.onBeforeCompile = cutCompilePeople; mat.customProgramCacheKey = function(){ return "cutPeople"; }; return mat; }
var wallMat = null, WM = null;                        // the wall material, and the mesher collecting the walls being built
function wallM(){ if(!WM) WM = new Mesher(wallMat); return WM; }
function flushWalls(){ if(WM && WM.parts.length){ var w = WM.build(); w.userData.cut = true; scene.add(w); } WM = null; }
var solids = [];  // {x1,z1,x2,z2} AABBs for collision (v17: the current floor's; solidsAll has every floor)
var walls = [];   // same AABBs + height, for camera occlusion
function addSolid(x1,z1,x2,z2,h){ var s={x1:Math.min(x1,x2),z1:Math.min(z1,z2),x2:Math.max(x1,x2),z2:Math.max(z1,z2),h:h||WALL_H,y0:0}; solids.push(s); walls.push(s); }
// v13: walls are drawn WALL_T thick, so they collide that thick too (the player used to sink ~10 cm into them)
function addWallSolid(x1,z1,x2,z2,h){ var e = WALL_T/2; addSolid(Math.min(x1,x2)-(x1===x2?e:0), Math.min(z1,z2)-(z1===z2?e:0), Math.max(x1,x2)+(x1===x2?e:0), Math.max(z1,z2)+(z1===z2?e:0), h); }
function addCamBlock(x1,z1,x2,z2,y0,h){ walls.push({x1:Math.min(x1,x2),z1:Math.min(z1,z2),x2:Math.max(x1,x2),z2:Math.max(z1,z2),h:h,y0:y0}); }  // camera-only (e.g. door lintels)
// Wall with a coloured wainscot band, a white skirting and a rounded white top trim on both faces.
function wallSeg(m, x1,z1,x2,z2, color, h, band){
  var w=Math.abs(x2-x1)||WALL_T, d=Math.abs(z2-z1)||WALL_T, cx=(x1+x2)/2, cz=(z1+z2)/2, H=h||WALL_H;
  m = wallM();                                        // v18: walls go into the see-through wall mesh
  m.box(w,H,d,color,cx,H/2,cz);
  m.box(w+0.04, 0.95, d+0.04, band || PAL.wainscot, cx, 0.475, cz);
  m.box(w+0.07, 0.07, d+0.07, PAL.trim, cx, 0.97, cz);
  m.box(w+0.06, 0.12, d+0.06, PAL.trim, cx, 0.06, cz);
  m.rbox(w+0.1, 0.12, d+0.1, 0.05, PAL.trim, cx, H-0.02, cz, 0, 0.04);
  addWallSolid(x1,z1,x2,z2,H);
}

