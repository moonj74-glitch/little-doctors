// ---------- speech bubbles and subtitles ----------
function bubbleSprite(text){
  var c = document.createElement("canvas"); c.width = 640; c.height = 128;
  var g = c.getContext("2d"), fs = 44;
  g.font = "800 " + fs + "px system-ui, sans-serif";
  while(g.measureText(text).width > 590 && fs > 22){ fs -= 2; g.font = "800 " + fs + "px system-ui, sans-serif"; }
  var tw = Math.min(600, g.measureText(text).width + 40), x0 = (640 - tw)/2;
  rr(g, x0, 8, tw, 96, 34); g.fillStyle = "rgba(255,255,255,0.97)"; g.fill(); g.lineWidth = 5; g.strokeStyle = "#26445a"; g.stroke();
  g.beginPath(); g.moveTo(300, 103); g.lineTo(320, 124); g.lineTo(340, 103); g.closePath(); g.fillStyle = "#ffffff"; g.fill();
  g.fillStyle = "#26445a"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 320, 56);
  var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
  var sp = new T.Sprite(new T.SpriteMaterial({map: t, transparent: true, depthWrite: false}));
  sp.scale.set(2.0, 0.4, 1); sp.renderOrder = 6;
  return sp;
}

var LIFE = (function(){
  var seed = parseInt((/[?&]seed=(\d+)/.exec(location.search) || [])[1] || String(Math.floor(Math.random()*1e9)), 10);
  function rng(){ seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  function pick(a){ return a[Math.floor(rng()*a.length)]; }
  // ----- walking network (every edge checked clear of walls and furniture by the tests) -----
  var N = {OUT:[1.6,11.2], IN:[1.6,9.3], FRONT:[1.4,7.0], XOUT:[0.75,11.2], XIN:[0.75,9.3], XF:[0.55,7.3],   // two lanes through the entrance: in on the right, out on the left
    Q0:[4.6,7.05], Q1:[4.6,6.2], Q2:[4.6,5.35], Q3:[4.6,4.5],
    HUB:[0.0,4.4], W:[-5.2,4.4], SA0:[-6.35,3.3], SA1:[-6.35,4.1], SA2:[-6.35,4.9], SA3:[-6.35,5.7],
    ST0:[-5.4,7.6], ST1:[-4.5,8.2], ST2:[-0.5,8.0], SAM:[-3.4,2.6], CHAT:[2.4,6.3],
    CL_D:[-4.5,1.4], CL_IN:[-4.5,-1.3], C_CARE:[-6.1,-1.6], C_DOC:[-5.5,-0.75], C_COMP:[-5.8,-3.1],
    CL_W:[-3.3,1.7], OR_W:[3.3,1.7],
    OR_D:[4.5,1.4], OR_IN:[4.5,-1.3], O_CARE:[6.1,-1.6], O_DOC:[5.5,-0.75], O_COMP:[5.8,-3.1], O_IDLE:[5.5,-5.3],
    // v16: Respiratory (west wing) and Dentistry (east wing)
    RS_D:[-6.7,7.45], RS_W:[-6.2,6.6], RS_IN:[-9.2,7.45], RS_CARE:[-12.1,6.4], RS_DOC:[-11.5,5.5], RS_COMP:[-11.6,8.6], RS_IDLE:[-11.6,4.75],
    DN_D:[7.2,3.0], DN_W:[6.3,1.9], DN_IN:[9.2,3.0], DN_CARE:[11.5,3.0], DN_DOC:[11.9,1.6], DN_COMP:[11.3,5.0], DN_IDLE:[12.5,1.0]};
  // v17: Floors 2 and 3 (same plan as the ground floor) and the lift (EL0 on the ground floor)
  Object.assign(N, {"F1_EL": [47.15, 7.0], "F1_MID": [43.0, 6.4], "F1_HUB": [40, 4.4], "F1_W": [34.8, 4.4], "F1_SA0": [33.65, 3.3], "F1_SA1": [33.65, 4.1], "F1_SA2": [33.65, 4.9], "F1_SA3": [33.65, 5.7], "F1_ST0": [34.6, 7.6], "F1_ST1": [35.5, 8.2], "F1_ST2": [39.5, 8.0], "F1_L_D": [35.5, 1.4], "F1_L_IN": [35.5, -1.3], "F1_L_CARE": [33.9, -1.6], "F1_L_DOC": [34.5, -0.75], "F1_L_COMP": [34.2, -3.1], "F1_L_IDLE": [34.5, -5.3], "F1_L_W": [36.7, 1.7], "F1_R_D": [44.5, 1.4], "F1_R_IN": [44.5, -1.3], "F1_R_CARE": [46.1, -1.6], "F1_R_DOC": [45.5, -0.75], "F1_R_COMP": [45.8, -3.1], "F1_R_IDLE": [45.5, -5.3], "F1_R_W": [43.3, 1.7], "F1_WW_D": [33.3, 7.45], "F1_WW_W": [33.8, 6.6], "F1_WW_IN": [30.8, 7.45], "F1_WW_CARE": [27.9, 6.4], "F1_WW_DOC": [28.5, 5.5], "F1_WW_COMP": [28.4, 8.6], "F1_WW_IDLE": [28.4, 4.75], "F1_EW_D": [47.2, 3.0], "F1_EW_W": [46.3, 1.9], "F1_EW_IN": [49.2, 3.0], "F1_EW_CARE": [51.5, 3.0], "F1_EW_DOC": [51.9, 1.6], "F1_EW_COMP": [51.3, 5.0], "F1_EW_IDLE": [52.5, 1.0], "F2_EL": [87.15, 7.0], "F2_MID": [83.0, 6.4], "F2_HUB": [80, 4.4], "F2_W": [74.8, 4.4], "F2_SA0": [73.65, 3.3], "F2_SA1": [73.65, 4.1], "F2_SA2": [73.65, 4.9], "F2_SA3": [73.65, 5.7], "F2_ST0": [74.6, 7.6], "F2_ST1": [75.5, 8.2], "F2_ST2": [79.5, 8.0], "F2_L_D": [75.5, 1.4], "F2_L_IN": [75.5, -1.3], "F2_L_CARE": [73.9, -1.6], "F2_L_DOC": [74.5, -0.75], "F2_L_COMP": [74.2, -3.1], "F2_L_IDLE": [74.5, -5.3], "F2_L_W": [76.7, 1.7], "F2_R_D": [84.5, 1.4], "F2_R_IN": [84.5, -1.3], "F2_R_CARE": [86.1, -1.6], "F2_R_DOC": [85.5, -0.75], "F2_R_COMP": [85.8, -3.1], "F2_R_IDLE": [85.5, -5.3], "F2_R_W": [83.3, 1.7], "F2_WW_D": [73.3, 7.45], "F2_WW_W": [73.8, 6.6], "F2_WW_IN": [70.8, 7.45], "F2_WW_CARE": [67.9, 6.4], "F2_WW_DOC": [68.5, 5.5], "F2_WW_COMP": [68.4, 8.6], "F2_WW_IDLE": [68.4, 4.75], "F2_EW_D": [87.2, 3.0], "F2_EW_W": [86.3, 1.9], "F2_EW_IN": [89.2, 3.0], "F2_EW_CARE": [91.5, 3.0], "F2_EW_DOC": [91.9, 1.6], "F2_EW_COMP": [91.3, 5.0], "F2_EW_IDLE": [92.5, 1.0], "EL0": [7.15, 7.0]});
  var E = [["OUT","IN"],["IN","FRONT"],["XOUT","XIN"],["XIN","XF"],["XF","HUB"],["XF","ST2"],["XF","FRONT"],["FRONT","Q0"],["FRONT","Q1"],["FRONT","Q2"],["FRONT","Q3"],["FRONT","HUB"],["Q3","HUB"],
    ["HUB","W"],["W","SA0"],["W","SA1"],["W","SA2"],["W","SA3"],["W","ST0"],["W","ST1"],["HUB","ST2"],["FRONT","ST2"],["HUB","SAM"],["SAM","CL_D"],
    ["HUB","CL_D"],["W","CL_D"],["HUB","OR_D"],["CL_W","HUB"],["CL_W","CL_D"],["CL_W","SAM"],["OR_W","HUB"],["OR_W","OR_D"],["FRONT","CHAT"],["CHAT","HUB"],
    ["CL_D","CL_IN"],["CL_IN","C_CARE"],["CL_IN","C_DOC"],["C_CARE","C_DOC"],["C_CARE","C_COMP"],["CL_IN","C_COMP"],
    ["OR_D","OR_IN"],["OR_IN","O_CARE"],["OR_IN","O_DOC"],["O_CARE","O_DOC"],["O_CARE","O_COMP"],["OR_IN","O_COMP"],["OR_IN","O_IDLE"],["O_DOC","O_IDLE"],
    ["RS_D","RS_IN"],["RS_IN","RS_CARE"],["RS_IN","RS_DOC"],["RS_CARE","RS_DOC"],["RS_CARE","RS_COMP"],["RS_IN","RS_COMP"],["RS_IN","RS_IDLE"],["RS_DOC","RS_IDLE"],
    ["RS_D","W"],["RS_D","ST0"],["RS_W","RS_D"],["RS_W","W"],
    ["DN_D","DN_IN"],["DN_IN","DN_CARE"],["DN_IN","DN_DOC"],["DN_CARE","DN_DOC"],["DN_CARE","DN_COMP"],["DN_IN","DN_COMP"],["DN_IN","DN_IDLE"],["DN_DOC","DN_IDLE"],
    ["DN_D","HUB"],["DN_D","OR_W"],["DN_W","DN_D"],["DN_W","OR_W"]].concat([["F1_EL", "F1_MID"], ["F1_MID", "F1_HUB"], ["F1_MID", "F1_ST2"], ["F1_HUB", "F1_W"], ["F1_W", "F1_SA0"], ["F1_W", "F1_SA1"], ["F1_W", "F1_SA2"], ["F1_W", "F1_SA3"], ["F1_W", "F1_ST0"], ["F1_W", "F1_ST1"], ["F1_HUB", "F1_ST2"], ["F1_HUB", "F1_L_D"], ["F1_W", "F1_L_D"], ["F1_L_W", "F1_HUB"], ["F1_L_W", "F1_L_D"], ["F1_HUB", "F1_R_D"], ["F1_R_W", "F1_HUB"], ["F1_R_W", "F1_R_D"], ["F1_L_D", "F1_L_IN"], ["F1_L_IN", "F1_L_CARE"], ["F1_L_IN", "F1_L_DOC"], ["F1_L_CARE", "F1_L_DOC"], ["F1_L_CARE", "F1_L_COMP"], ["F1_L_IN", "F1_L_COMP"], ["F1_L_IN", "F1_L_IDLE"], ["F1_L_DOC", "F1_L_IDLE"], ["F1_R_D", "F1_R_IN"], ["F1_R_IN", "F1_R_CARE"], ["F1_R_IN", "F1_R_DOC"], ["F1_R_CARE", "F1_R_DOC"], ["F1_R_CARE", "F1_R_COMP"], ["F1_R_IN", "F1_R_COMP"], ["F1_R_IN", "F1_R_IDLE"], ["F1_R_DOC", "F1_R_IDLE"], ["F1_WW_D", "F1_WW_IN"], ["F1_WW_IN", "F1_WW_CARE"], ["F1_WW_IN", "F1_WW_DOC"], ["F1_WW_CARE", "F1_WW_DOC"], ["F1_WW_CARE", "F1_WW_COMP"], ["F1_WW_IN", "F1_WW_COMP"], ["F1_WW_IN", "F1_WW_IDLE"], ["F1_WW_DOC", "F1_WW_IDLE"], ["F1_WW_D", "F1_W"], ["F1_WW_D", "F1_ST0"], ["F1_WW_W", "F1_WW_D"], ["F1_WW_W", "F1_W"], ["F1_EW_D", "F1_EW_IN"], ["F1_EW_IN", "F1_EW_CARE"], ["F1_EW_IN", "F1_EW_DOC"], ["F1_EW_CARE", "F1_EW_DOC"], ["F1_EW_CARE", "F1_EW_COMP"], ["F1_EW_IN", "F1_EW_COMP"], ["F1_EW_IN", "F1_EW_IDLE"], ["F1_EW_DOC", "F1_EW_IDLE"], ["F1_EW_D", "F1_HUB"], ["F1_EW_D", "F1_R_W"], ["F1_EW_W", "F1_EW_D"], ["F1_EW_W", "F1_R_W"], ["F1_EL", "F1_EW_D"], ["EL0", "F1_EL"], ["F2_EL", "F2_MID"], ["F2_MID", "F2_HUB"], ["F2_MID", "F2_ST2"], ["F2_HUB", "F2_W"], ["F2_W", "F2_SA0"], ["F2_W", "F2_SA1"], ["F2_W", "F2_SA2"], ["F2_W", "F2_SA3"], ["F2_W", "F2_ST0"], ["F2_W", "F2_ST1"], ["F2_HUB", "F2_ST2"], ["F2_HUB", "F2_L_D"], ["F2_W", "F2_L_D"], ["F2_L_W", "F2_HUB"], ["F2_L_W", "F2_L_D"], ["F2_HUB", "F2_R_D"], ["F2_R_W", "F2_HUB"], ["F2_R_W", "F2_R_D"], ["F2_L_D", "F2_L_IN"], ["F2_L_IN", "F2_L_CARE"], ["F2_L_IN", "F2_L_DOC"], ["F2_L_CARE", "F2_L_DOC"], ["F2_L_CARE", "F2_L_COMP"], ["F2_L_IN", "F2_L_COMP"], ["F2_L_IN", "F2_L_IDLE"], ["F2_L_DOC", "F2_L_IDLE"], ["F2_R_D", "F2_R_IN"], ["F2_R_IN", "F2_R_CARE"], ["F2_R_IN", "F2_R_DOC"], ["F2_R_CARE", "F2_R_DOC"], ["F2_R_CARE", "F2_R_COMP"], ["F2_R_IN", "F2_R_COMP"], ["F2_R_IN", "F2_R_IDLE"], ["F2_R_DOC", "F2_R_IDLE"], ["F2_WW_D", "F2_WW_IN"], ["F2_WW_IN", "F2_WW_CARE"], ["F2_WW_IN", "F2_WW_DOC"], ["F2_WW_CARE", "F2_WW_DOC"], ["F2_WW_CARE", "F2_WW_COMP"], ["F2_WW_IN", "F2_WW_COMP"], ["F2_WW_IN", "F2_WW_IDLE"], ["F2_WW_DOC", "F2_WW_IDLE"], ["F2_WW_D", "F2_W"], ["F2_WW_D", "F2_ST0"], ["F2_WW_W", "F2_WW_D"], ["F2_WW_W", "F2_W"], ["F2_EW_D", "F2_EW_IN"], ["F2_EW_IN", "F2_EW_CARE"], ["F2_EW_IN", "F2_EW_DOC"], ["F2_EW_CARE", "F2_EW_DOC"], ["F2_EW_CARE", "F2_EW_COMP"], ["F2_EW_IN", "F2_EW_COMP"], ["F2_EW_IN", "F2_EW_IDLE"], ["F2_EW_DOC", "F2_EW_IDLE"], ["F2_EW_D", "F2_HUB"], ["F2_EW_D", "F2_R_W"], ["F2_EW_W", "F2_EW_D"], ["F2_EW_W", "F2_R_W"], ["F2_EL", "F2_EW_D"], ["EL0", "F2_EL"], ["EL0", "DN_D"]]);
  var LIFTEDGE = {}; E.forEach(function(e){ if(e[0] === "EL0" || e[1] === "EL0"){ if(/^F\d_EL$/.test(e[0]) || /^F\d_EL$/.test(e[1])){ LIFTEDGE[e[0] + "|" + e[1]] = LIFTEDGE[e[1] + "|" + e[0]] = true; } } });
  var ADJ = {};
  Object.keys(N).forEach(function(k){ ADJ[k] = []; });
  E.forEach(function(e){ ADJ[e[0]].push(e[1]); ADJ[e[1]].push(e[0]); });
  function d2(a, b){ return Math.hypot(N[a][0]-N[b][0], N[a][1]-N[b][1]); }
  function route(from, to){                           // Dijkstra over ~35 nodes
    var dist = {}, prev = {}, todo = Object.keys(N);
    todo.forEach(function(k){ dist[k] = Infinity; }); dist[from] = 0;
    while(todo.length){
      todo.sort(function(a, b){ return dist[a] - dist[b]; });
      var u = todo.shift(); if(u === to || dist[u] === Infinity) break;
      ADJ[u].forEach(function(v){ var nd = dist[u] + d2(u, v); if(nd < dist[v]){ dist[v] = nd; prev[v] = u; } });
    }
    var path = [to]; while(path[0] !== from && prev[path[0]]) path.unshift(prev[path[0]]);
    return path;
  }
  function nearestNode(x, z, only){ var best = null, bd = Infinity; (only || Object.keys(N)).forEach(function(k){ var d = Math.hypot(N[k][0]-x, N[k][1]-z); if(d < bd){ bd = d; best = k; } }); return best; }
  var SEATS = [{n:"SA0", x:-7.05, z:3.3}, {n:"SA1", x:-7.05, z:4.1}, {n:"SA2", x:-7.05, z:4.9}, {n:"SA3", x:-7.05, z:5.7}];
  var STANDS = ["ST0", "ST1", "ST2"], QUEUE = ["Q0", "Q1", "Q2", "Q3"];
  var FSEATS = {}, FSTANDS = {};                      // v17: each upper floor's waiting area
  [1, 2].forEach(function(f){ if(!N["F" + f + "_SA0"]) return; FSEATS[f] = [0, 1, 2, 3].map(function(i){ return {n: "F" + f + "_SA" + i, x: 40*f - 7.05, z: [3.3, 4.1, 4.9, 5.7][i]}; }); FSTANDS[f] = ["F" + f + "_ST0", "F" + f + "_ST1", "F" + f + "_ST2"]; });
  var DEPT = {
    cardio: {name: "Cardiology", door: "CL_D", wait: "CL_W", inside: "CL_IN", care: "C_CARE", bed: {x:-6.95, z:-1.6, yaw: Math.PI/2}, doc: "C_DOC", comp: "C_COMP", doctor: "ada", current: null, lastCall: -99,
      rect: ROOM_L, taskOff: [0.7, 0.2], seatY: 0.82, hello: "Let's check your heart."},
    ortho: {name: "Orthopedics", door: "OR_D", wait: "OR_W", inside: "OR_IN", care: "O_CARE", bed: {x:6.95, z:-1.6, yaw: -Math.PI/2}, doc: "O_DOC", comp: "O_COMP", doctor: "ben", current: null, lastCall: -99,
      rect: ROOM_R, taskOff: [-0.7, 0.2], seatY: 0.82, idle: "O_IDLE", idleYaw: Math.PI*0.75, hello: "Let's take a look"},
    resp: {name: "Respiratory", door: "RS_D", wait: "RS_W", inside: "RS_IN", care: "RS_CARE", bed: {x:-12.95, z:6.4, yaw: Math.PI/2}, doc: "RS_DOC", comp: "RS_COMP", doctor: "noor", current: null, lastCall: -99,
      rect: ROOM_W, taskOff: [0.7, 0.2], seatY: 0.82, idle: "RS_IDLE", idleYaw: Math.PI/2, hello: "Let's listen to your breathing."},
    dental: {name: "Dentistry", door: "DN_D", wait: "DN_W", inside: "DN_IN", care: "DN_CARE", bed: {x:12.6, z:3.0, yaw: -Math.PI/2}, doc: "DN_DOC", comp: "DN_COMP", doctor: "lena", current: null, lastCall: -99,
      rect: ROOM_E, taskOff: [-0.7, 0.25], seatY: 0.62, idle: "DN_IDLE", idleYaw: -Math.PI/2, hello: "Open wide, let's look at those teeth!"},
    ent: {name: "Ear, Nose & Throat", door: "F1_L_D", wait: "F1_L_W", inside: "F1_L_IN", care: "F1_L_CARE", bed: {x: 33.05, z: -1.6, yaw: Math.PI/2}, doc: "F1_L_DOC", comp: "F1_L_COMP", doctor: "iqbal", current: null, lastCall: -99, rect: {x1: 32, x2: 39.1, z1: -8, z2: 0}, taskOff: [0.7, 0.2], seatY: 0.82, idle: "F1_L_IDLE", idleYaw: Math.PI*0.25, hello: "Hello! Let's take a look.", floor: 1},
    optic: {name: "Optometry", door: "F1_R_D", wait: "F1_R_W", inside: "F1_R_IN", care: "F1_R_CARE", bed: {x: 46.95, z: -1.6, yaw: -Math.PI/2}, doc: "F1_R_DOC", comp: "F1_R_COMP", doctor: "ines", current: null, lastCall: -99, rect: {x1: 40.9, x2: 48, z1: -8, z2: 0}, taskOff: [-0.7, 0.2], seatY: 0.82, idle: "F1_R_IDLE", idleYaw: Math.PI*0.75, hello: "Hello! Let's take a look.", floor: 1},
    derm: {name: "Dermatology", door: "F1_WW_D", wait: "F1_WW_W", inside: "F1_WW_IN", care: "F1_WW_CARE", bed: {x: 27.05, z: 6.4, yaw: Math.PI/2}, doc: "F1_WW_DOC", comp: "F1_WW_COMP", doctor: "femi", current: null, lastCall: -99, rect: {x1: 26, x2: 32, z1: 3, z2: 10}, taskOff: [0.7, 0.2], seatY: 0.82, idle: "F1_WW_IDLE", idleYaw: Math.PI/2, hello: "Hello! Let's take a look.", floor: 1},
    neuro: {name: "Neurology", door: "F1_EW_D", wait: "F1_EW_W", inside: "F1_EW_IN", care: "F1_EW_CARE", bed: {x: 52.55, z: 3.0, yaw: -Math.PI/2}, doc: "F1_EW_DOC", comp: "F1_EW_COMP", doctor: "haruto", current: null, lastCall: -99, rect: {x1: 48, x2: 54, z1: 0, z2: 6.5}, taskOff: [-0.7, 0.25], seatY: 0.82, idle: "F1_EW_IDLE", idleYaw: -Math.PI/2, hello: "Hello! Let's take a look.", floor: 1},
    gastro: {name: "Gastroenterology", door: "F2_L_D", wait: "F2_L_W", inside: "F2_L_IN", care: "F2_L_CARE", bed: {x: 73.05, z: -1.6, yaw: Math.PI/2}, doc: "F2_L_DOC", comp: "F2_L_COMP", doctor: "clara", current: null, lastCall: -99, rect: {x1: 72, x2: 79.1, z1: -8, z2: 0}, taskOff: [0.7, 0.2], seatY: 0.82, idle: "F2_L_IDLE", idleYaw: Math.PI*0.25, hello: "Hello! Let's take a look.", floor: 2},
    kidney: {name: "Nephrology & Urology", door: "F2_R_D", wait: "F2_R_W", inside: "F2_R_IN", care: "F2_R_CARE", bed: {x: 86.95, z: -1.6, yaw: -Math.PI/2}, doc: "F2_R_DOC", comp: "F2_R_COMP", doctor: "malik", current: null, lastCall: -99, rect: {x1: 80.9, x2: 88, z1: -8, z2: 0}, taskOff: [-0.7, 0.2], seatY: 0.82, idle: "F2_R_IDLE", idleYaw: Math.PI*0.75, hello: "Hello! Let's take a look.", floor: 2},
    immune: {name: "Immunology", door: "F2_WW_D", wait: "F2_WW_W", inside: "F2_WW_IN", care: "F2_WW_CARE", bed: {x: 67.05, z: 6.4, yaw: Math.PI/2}, doc: "F2_WW_DOC", comp: "F2_WW_COMP", doctor: "wren", current: null, lastCall: -99, rect: {x1: 66, x2: 72, z1: 3, z2: 10}, taskOff: [0.7, 0.2], seatY: 0.82, idle: "F2_WW_IDLE", idleYaw: Math.PI/2, hello: "Hello! Let's take a look.", floor: 2},
    endo: {name: "Endocrinology", door: "F2_EW_D", wait: "F2_EW_W", inside: "F2_EW_IN", care: "F2_EW_CARE", bed: {x: 92.55, z: 3.0, yaw: -Math.PI/2}, doc: "F2_EW_DOC", comp: "F2_EW_COMP", doctor: "beatriz", current: null, lastCall: -99, rect: {x1: 88, x2: 94, z1: 0, z2: 6.5}, taskOff: [-0.7, 0.25], seatY: 0.82, idle: "F2_EW_IDLE", idleYaw: -Math.PI/2, hello: "Hello! Let's take a look.", floor: 2}};
  Object.keys(DEPT).forEach(function(k){ if(DEPT[k].floor === undefined) DEPT[k].floor = 0; });
  // ----- who comes in: six patients from the game's own cases (their words), then everyday visits -----
  var CASE_PATIENTS = [
    {name: "Milo", age: 7, dept: "ortho", reason: "“I fell off my bike and my arm really hurts!”", activity: "xray", part: "arm", with: "Mum"},
    {name: "Zoe", age: 8, dept: "cardio", reason: "“I'm here for my checkup… my brother said you listen to your heart with a cold metal thing.”", activity: "cardio-2", with: "Grandpa"},
    {name: "Kai", age: 11, dept: "ortho", reason: "“I landed funny at basketball and twisted my ankle. It's puffy and it hurts to walk.”", activity: "xray", part: "ankle", urgent: true, with: "Dad"},
    {name: "Dev", age: 12, dept: "cardio", reason: "“I'm training for a fun run. My heart pounds when I run — is that okay?”"},
    {name: "Theo", age: 10, dept: "ortho", reason: "“I'm joining climbing club and need a sports checkup.”", activity: "ortho-2"},
    {name: "Ella", age: 9, dept: "cardio", reason: "“I've been so tired lately, even after sleeping. My mum says I look pale.”", with: "Mum"},
    // v16: from the game's Respiratory and Dentistry cases (their own words)
    {name: "Noah", age: 9, dept: "resp", reason: "“I have asthma. Since I caught a cold, my chest feels tight and I keep coughing.”", activity: "breath", with: "Dad"},
    {name: "Amara", age: 7, dept: "dental", reason: "“My dentist says I miss some spots when I brush. Which ones?”", activity: "teeth", with: "Mum"},
    {name: "Ruby", age: 8, dept: "resp", reason: "“When I run, I can feel my chest go up and down really fast. How does breathing actually work?”"},
    {name: "Tomás", age: 9, dept: "dental", reason: "“The dentist found a dark spot on my back tooth. Is it a cavity?”", activity: "dental-2", with: "Grandma"},
    {name: "Mia", age: 8, dept: "optic", reason: "“I keep squinting at the board at school and it looks blurry.”", activity: "optic-1", with: "Mum"},
    {name: "Nia", age: 9, dept: "ent", reason: "“My school says I need a hearing test. Is it a test I can fail?”", activity: "ent-2"},
    {name: "Omar", age: 9, dept: "derm", reason: "“I slipped by the pool and bumped my chin. It's bleeding and the cut is kind of open.”", activity: "derm-1", with: "Dad"},
    {name: "Finn", age: 8, dept: "neuro", reason: "“At my checkup the doctor tapped my knee and my leg kicked all by itself! How?”", activity: "neuro-1", with: "Grandma"},
    {name: "Leo", age: 5, dept: "gastro", reason: "“My tummy hurts and I feel a bit sick after lunch.”", activity: "gastro-1", with: "Mum"},
    {name: "Ivy", age: 7, dept: "kidney", reason: "“Why is my pee sometimes dark and sometimes really pale?”", activity: "kidney-1", with: "Dad"},
    {name: "Isla", age: 9, dept: "immune", reason: "“I'm getting a vaccine today. I'm a bit scared of the needle.”", activity: "immune-2", with: "Mum"},
    {name: "Zara", age: 10, dept: "endo", reason: "“I kept feeling super thirsty and peeing loads. The doctor found out I have type 1 diabetes. What does that mean?”", activity: "endo-2", with: "Dad"}];
  var FIRST = ["Alex","Kenji","Priya","Leo","Yuki","Mateo","Hana","Omar","Lily","Ravi","Sofia","Ezra","Maya","Jun","Aisha","Ivy","Diego","Nia","Finn","Lucia","Iris","Sami"];
  var LAST = ["Morgan","Chen","Okafor","Patel","Rivera","Kim","Haddad","Novak","Silva","Brooks","Tanaka","Mensah","Lopez","Ahmed","Walsh","Singh"];
  var GENERIC = {
    cardio: [{reason: "Here for an ECG heart check the doctor asked for.", activity: "ecg"}, {reason: "Routine heart checkup."}, {reason: "Follow-up visit with the heart doctor."}],
    ortho: [{reason: "Hurt their wrist in a fall — the doctor wants an X-ray.", activity: "xray", part: "wrist"}, {reason: "Here to have a cast checked."}, {reason: "Follow-up for a sprained ankle."}],
    resp: [{reason: "A breathing check with the peak flow meter.", activity: "breath"}, {reason: "A checkup on their asthma action plan."}, {reason: "A cough that the doctor wants to listen to."}],
    dental: [{reason: "A dental checkup.", activity: "teeth"}, {reason: "A cleaning and a checkup."}, {reason: "A check on a wobbly tooth."}],
    ent: [{reason: "A hearing check.", activity: "ent-2"}, {reason: "A sore ear after a cold.", activity: "ent-1"}, {reason: "A follow-up for a sore throat."}],
    optic: [{reason: "An eye test for glasses.", activity: "optic-1"}, {reason: "A check-up on their eyes.", activity: "optic-2"}, {reason: "A follow-up on new glasses."}],
    derm: [{reason: "A cut that needs checking.", activity: "derm-1"}, {reason: "Sunburned shoulders.", activity: "derm-2"}, {reason: "A rash the doctor wants to see."}],
    neuro: [{reason: "A reflex check.", activity: "neuro-1"}, {reason: "An EEG the doctor asked for.", activity: "neuro-2"}, {reason: "A follow-up after a headache."}],
    gastro: [{reason: "A tummy ache.", activity: "gastro-1"}, {reason: "A chat about healthy eating.", activity: "gastro-2"}, {reason: "A follow-up on their tummy."}],
    kidney: [{reason: "Questions about pee colour.", activity: "kidney-1"}, {reason: "A urine test.", activity: "kidney-2"}, {reason: "A kidney check-up."}],
    immune: [{reason: "Swollen glands with a sore throat.", activity: "immune-1"}, {reason: "A vaccine visit.", activity: "immune-2"}, {reason: "An allergy check."}],
    endo: [{reason: "A growth check.", activity: "endo-1"}, {reason: "A diabetes check-up.", activity: "endo-2"}, {reason: "A follow-up on growing."}]};
  var SKINS = ["#f6c9a3", "#e8b48f", "#c98e5f", "#a86b45", "#7a4a2e", "#5a3622", "#f1d1b5"], HAIRS = ["#2a1a12", "#4a2f1c", "#6b4226", "#c8913c", "#1d1410", "#8b4a2b"];
  var SHIRTS = ["#ff8a80", "#82b1ff", "#ffd54f", "#a5d6a7", "#ce93d8", "#ffab91", "#80deea", "#f48fb1", "#b0bec5", "#fff59d"];
  var STYLES = ["short", "long", "bun", "curly", "short", "long"];
  function look(age, extra){
    var elder = age >= 65, o = {age: age, skin: pick(SKINS), hair: elder ? pick(["#d8d8d8", "#bdbdbd", "#efefef"]) : pick(HAIRS),
      hairStyle: elder && rng() < 0.4 ? "bald" : pick(STYLES), shirt: pick(SHIRTS), pants: pick(["#3c5a99", "#5d4037", "#37474f", "#6a1b9a", "#2e7d32", "#455a64"]),
      shoes: pick(["#ffffff", "#2b3440", "#ef5350", "#ffb74d"]), glasses: rng() < (elder ? 0.6 : 0.15), cane: elder && rng() < 0.5};
    return Object.assign(o, extra || {});
  }
  // ----- state -----
  var T0 = 0, now = 0, nextArrival = 4, ids = 0, people = [], announceQ = [], announceT = 0, log = [], tasks = [], helped = 0, arrivals = 0, departures = 0;
  var caseOrder = [0, 6, 1, 7, 2, 8, 3, 9, 4, 5].concat([10, 11, 12, 13, 14, 15, 16, 17]).sort(function(a, b){ return ((a*7) % 11) - ((b*7) % 11); }), caseUsed = 0, doorOpen = 0, doors = null, board = null, boardDirty = true, chatT = 25, subT = 0;
  var staff = {}, chatI = 0, eventT = 150, eventI = 0;
  var EVENTS = [["Dr. Lena is giving out new toothbrushes in Dentistry today!", "lena", "Twice a day, two minutes each time!"],
    ["The peak flow station in Respiratory is open for practice.", "noor", "Come and try three good blows!"],
    ["New X-ray pictures are up on the viewer in Orthopedics.", "ben", "See how the bones show up white?"]];
  function cap(){ return Math.min(MOBILE ? 5 : 6, 2 + Math.floor(now/60) + Math.floor(helped/2)); }
  function patients(){ return people.filter(function(p){ return p.kind === "patient"; }); }
  function insideCount(){ return patients().filter(function(p){ return p.state !== "gone"; }).length; }
  // ----- people -----
  function addNpc(kind, o, at, info){
    var p = buildLite(o), n = Object.assign({id: ++ids, kind: kind, p: p, x: at[0], z: at[1], yaw: Math.PI, path: [], speed: o.cane ? 0.8 : o.wheelchair ? 1.0 : 1.25,
      stride: 0, side: 0, wait: 0, bubble: null, bubbleT: 0, sit: null, state: "idle", t: 0, o: o, said: {}}, info || {});
    if(kind === "patient") n.speed *= 0.9 + ((n.id*37) % 17)/17*0.18;   // everyone has their own pace, so people on one route spread out
    p.group.position.set(n.x, 0, n.z); scene.add(p.group); p.group.userData.npc = true;
    var sh = blob(0, 0, 0.36, 0.38); scene.remove(sh); sh.position.set(0, 0.02, 0); p.group.add(sh);
    if(o.wheelchair) setSit(n, true);
    people.push(n); return n;
  }
  function removeNpc(n){ scene.remove(n.p.group); disposeTree(n.p.group); people.splice(people.indexOf(n), 1); }
  function setSit(n, on, seatY){                    // seated pose: hips at seat height, legs forward
    var p = n.p, off = on ? (seatY || 0.52) - p.hipY : 0;
    p.legL.rotation.x = p.legR.rotation.x = on ? -1.45 : 0;
    p.body.position.y = off; if(p.outline) p.outline.position.y = off;
    p.legL.position.y = p.legR.position.y = off + p.hipY - 0.05;
    n.seated = on; n.seatOff = off;
  }
  function say(n, text, secs){
    var tgt = n.p ? n.p.group : n.group, top = n.p ? n.p.top + (n.seated ? n.seatOff : 0) : 2.45;
    if(n.bubble){ tgt.remove(n.bubble); n.bubble.material.map.dispose(); n.bubble.material.dispose(); }
    n.bubble = bubbleSprite(text); n.bubble.position.set(0, top + 0.32, 0); tgt.add(n.bubble); n.bubbleT = secs || 3.5;
    log.push({t: +now.toFixed(1), who: n.label || n.name || "", text: text});
    if(log.length > 200) log.shift();
    AUDIO.sfx("pop");
  }
  function announce(text, who){ announceQ.push({text: text, who: who}); }
  function goTo(n, node, then){
    var from = nearestNode(n.x, n.z), r = route(from, node);
    if(Math.hypot(N[from][0]-n.x, N[from][1]-n.z) < 0.05) r.shift();
    n.path = r.map(function(k, i){ var w = {x: N[k][0], z: N[k][1]}; if(i > 0 && LIFTEDGE[r[i-1] + "|" + k]) w.lift = true; else if(i === 0 && LIFTEDGE[from + "|" + k]) w.lift = true; return w; }); n.then = then || null; n.dest = node;
    if(n.seated && !n.o.wheelchair){ setSit(n, false); n.leaving = true; }
  }
  function goXY(n, x, z, then){ n.path.push({x: x, z: z}); n.then = then || n.then; }
  // ----- staff: Nurse Sam (escorts), Dr. Ben (Orthopedics); Dr. Ada and Nurse Kofi are the existing characters -----
  function init(){
    staff.sam = addNpc("staff", {age: 30, skin: "#c98e5f", hair: "#1d1410", hairStyle: "short", shirt: "#ffb74d", pants: "#ef8f2a", shoes: "#ffffff", badge: true}, N.SAM, {name: "Nurse Sam", label: "Nurse Sam", home: "SAM"});
    staff.ben = addNpc("staff", {age: 45, skin: "#f1d1b5", hair: "#6b4226", hairStyle: "short", shirt: "#8ecae6", pants: "#3c5a99", shoes: "#2b3440", coat: true, glasses: true, badge: true}, N.O_IDLE, {name: "Dr. Ben", label: "Dr. Ben", home: "O_IDLE"});
    staff.noor = addNpc("staff", {age: 38, skin: "#a86b45", hair: "#1d1410", hairStyle: "bun", shirt: "#bde0fe", pants: "#2f6f9f", shoes: "#ffffff", coat: true, badge: true}, N.RS_IDLE, {name: "Dr. Noor", label: "Dr. Noor", home: "RS_IDLE"});
    staff.lena = addNpc("staff", {age: 41, skin: "#f6c9a3", hair: "#c8913c", hairStyle: "long", shirt: "#b8f2e6", pants: "#2e7d6b", shoes: "#2b3440", coat: true, glasses: true, badge: true}, N.DN_IDLE, {name: "Dr. Lena", label: "Dr. Lena", home: "DN_IDLE"});
    staff.noor.yaw = Math.PI/2; staff.lena.yaw = -Math.PI/2;
    if(N["F1_L_IDLE"]) staff.iqbal = addNpc("staff", {age: 44, skin: "#7a4a2e", hair: "#1d1410", hairStyle: "short", shirt: "#e1d5ff", pants: "#4b3c8f", shoes: "#2b3440", coat: true, glasses: true, badge: true}, N["F1_L_IDLE"], {name: "Dr. Iqbal", label: "Dr. Iqbal", home: "F1_L_IDLE"});
    if(N["F1_R_IDLE"]) staff.ines = addNpc("staff", {age: 36, skin: "#f1d1b5", hair: "#4a2f1c", hairStyle: "bun", shirt: "#d6e6ff", pants: "#2f5f9f", shoes: "#ffffff", coat: true, badge: true}, N["F1_R_IDLE"], {name: "Optometrist Ines", label: "Optometrist Ines", home: "F1_R_IDLE"});
    if(N["F1_WW_IDLE"]) staff.femi = addNpc("staff", {age: 39, skin: "#5a3622", hair: "#1d1410", hairStyle: "short", shirt: "#ffd9e1", pants: "#9c3d55", shoes: "#2b3440", coat: true, badge: true}, N["F1_WW_IDLE"], {name: "Dr. Femi", label: "Dr. Femi", home: "F1_WW_IDLE"});
    if(N["F1_EW_IDLE"]) staff.haruto = addNpc("staff", {age: 50, skin: "#e8b48f", hair: "#d8d8d8", hairStyle: "short", shirt: "#ead9ff", pants: "#5b3f8f", shoes: "#2b3440", coat: true, glasses: true, badge: true}, N["F1_EW_IDLE"], {name: "Dr. Haruto", label: "Dr. Haruto", home: "F1_EW_IDLE"});
    if(N["F2_L_IDLE"]) staff.clara = addNpc("staff", {age: 42, skin: "#c98e5f", hair: "#2a1a12", hairStyle: "long", shirt: "#ffe9c7", pants: "#a0651a", shoes: "#ffffff", coat: true, badge: true}, N["F2_L_IDLE"], {name: "Dr. Clara", label: "Dr. Clara", home: "F2_L_IDLE"});
    if(N["F2_R_IDLE"]) staff.malik = addNpc("staff", {age: 47, skin: "#a86b45", hair: "#1d1410", hairStyle: "bald", shirt: "#d4f4f8", pants: "#1f7f8f", shoes: "#2b3440", coat: true, glasses: true, badge: true}, N["F2_R_IDLE"], {name: "Dr. Malik", label: "Dr. Malik", home: "F2_R_IDLE"});
    if(N["F2_WW_IDLE"]) staff.wren = addNpc("staff", {age: 34, skin: "#f6c9a3", hair: "#c8913c", hairStyle: "curly", shirt: "#dcf5dc", pants: "#2e7d32", shoes: "#ffffff", coat: true, badge: true}, N["F2_WW_IDLE"], {name: "Dr. Wren", label: "Dr. Wren", home: "F2_WW_IDLE"});
    if(N["F2_EW_IDLE"]) staff.beatriz = addNpc("staff", {age: 53, skin: "#7a4a2e", hair: "#bdbdbd", hairStyle: "bun", shirt: "#ffe0e0", pants: "#b23c3c", shoes: "#2b3440", coat: true, glasses: true, badge: true}, N["F2_EW_IDLE"], {name: "Dr. Beatriz", label: "Dr. Beatriz", home: "F2_EW_IDLE"});
    if(N["F1_L_IDLE"]) staff.iqbal.yaw = Math.PI*0.25;
    if(N["F1_R_IDLE"]) staff.ines.yaw = Math.PI*0.75;
    if(N["F1_WW_IDLE"]) staff.femi.yaw = Math.PI/2;
    if(N["F1_EW_IDLE"]) staff.haruto.yaw = -Math.PI/2;
    if(N["F2_L_IDLE"]) staff.clara.yaw = Math.PI*0.25;
    if(N["F2_R_IDLE"]) staff.malik.yaw = Math.PI*0.75;
    if(N["F2_WW_IDLE"]) staff.wren.yaw = Math.PI/2;
    if(N["F2_EW_IDLE"]) staff.beatriz.yaw = -Math.PI/2;
    [1, 2].forEach(function(f){ if(!N["F" + f + "_HUB"]) return; var nn = staff["nurse" + f] = addNpc("staff", f === 1 ? {age: 29, skin: "#f6c9a3", hair: "#8b4a2b", hairStyle: "long", shirt: "#ffb74d", pants: "#ef8f2a", shoes: "#ffffff", badge: true} : {age: 33, skin: "#5a3622", hair: "#1d1410", hairStyle: "curly", shirt: "#14b8a6", pants: "#0f8f83", shoes: "#ffffff", badge: true},
      [40*f + 4.6, 9.25], {name: f === 1 ? "Nurse Mo" : "Nurse Joy", label: f === 1 ? "Nurse Mo" : "Nurse Joy", home: null, talkR: 2.6}); nn.yaw = Math.PI; nn.key = "nurse" + f; nn.floorDesk = f; });
    Object.keys(staff).filter(function(k){ return staff[k].p && k !== "noor" && k !== "lena" && k !== "sam" && k !== "ben"; }).concat(["sam", "ben", "noor", "lena"]).map(function(k){ return staff[k]; }).forEach(function(s){ var tg = nameTag(s.name); tg.userData.tagW = 1.2; tg.position.set(0, s.p.top + 0.05, 0); s.p.group.add(tg); s.tag = tg; });
    staff.ben.yaw = Math.PI*0.75; staff.ada = {name: "Dr. Ada", label: "Dr. Ada", group: roamer.group, busy: false, path: [], x: 0, z: 0, stride: 0, wait: 0, ghost: 0, side: 1, said: {}, kind: "staff"};
    staff.kofi = {name: "Nurse Kofi", label: "Nurse Kofi", group: receptionist.group, x: KHOME.x, z: KHOME.z, yaw: Math.PI, path: [], stride: 0, wait: 0, ghost: 0, side: 1, said: {}, kind: "staff", away: false};   // v20: he can walk
    staff.sam.key = "sam"; staff.ben.key = "ben"; staff.noor.key = "noor"; staff.lena.key = "lena"; staff.ada.key = "ada"; staff.kofi.key = "kofi";
    if(staff.iqbal) staff.iqbal.key = "iqbal"; if(staff.ines) staff.ines.key = "ines"; if(staff.femi) staff.femi.key = "femi"; if(staff.haruto) staff.haruto.key = "haruto"; if(staff.clara) staff.clara.key = "clara"; if(staff.malik) staff.malik.key = "malik"; if(staff.wren) staff.wren.key = "wren"; if(staff.beatriz) staff.beatriz.key = "beatriz";
    buildEntrance(); buildBoard(); buildTalkMarks(); buildDirectoryBoard(-0.1, 9.86, Math.PI);
    interactables.push({id: "board", x: 0, z: 0.95, range: 1.5, label: "Task board"});
  }
  // ----- entrance: sliding glass doors in the front wall (built in buildShell's gap) -----
  function buildEntrance(){
    var mat = new T.MeshBasicMaterial({color: "#bfe6ff", transparent: true, opacity: 0.45, depthWrite: false});
    var frame = toonMat();
    doors = [-1, 1].map(function(sd){
      var g = new T.Group(), glass = new T.Mesh(new T.BoxGeometry(0.8, 2.25, 0.04), mat);
      glass.position.set(0, 1.125, 0); g.add(glass);
      var fm = new Mesher(frame); fm.box(0.82, 0.06, 0.06, "#ffffff", 0, 2.25, 0); fm.box(0.06, 2.25, 0.06, "#ffffff", -sd*0.38, 1.125, 0); g.add(fm.build());
      g.position.set(1.2 + sd*0.4, 0, LOBBY.z2); scene.add(g); return {g: g, sd: sd};
    });
    var ent = signPlane(signTex("ENTRANCE", PAL.teal, "★"), 1.5, 0.47, 1.2, 2.72, LOBBY.z2 - 0.14, Math.PI);
    ent.renderOrder = 1;
    var path = new T.Mesh(new T.PlaneGeometry(2.6, 2.2), new T.MeshLambertMaterial({color: "#d9d2c3"}));
    path.rotation.x = -Math.PI/2; path.position.set(1.2, -0.01, LOBBY.z2 + 1.1); scene.add(path);
  }
  function buildBoard(){
    var c = document.createElement("canvas"); c.width = 512; c.height = 320;
    var tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
    var mesh = new T.Mesh(new T.PlaneGeometry(1.5, 0.94), cutPatch(new T.MeshBasicMaterial({map: tex})));
    mesh.position.set(0, 1.75, 0.166); mesh.userData.cut = true; scene.add(mesh);   // v18: in front of its frame (the frame used to cover the text)
    var fm = new Mesher(wallMat); fm.rbox(1.62, 1.06, 0.05, 0.06, "#4aa3e6", 0, 1.75, 0.13, 0, 0.02); var fr0 = fm.build(); fr0.userData.cut = true; scene.add(fr0);
    board = {c: c, g: c.getContext("2d"), tex: tex};
  }
  function drawBoard(){
    var g = board.g; g.fillStyle = "#ffffff"; g.fillRect(0, 0, 512, 320);
    g.fillStyle = "#26445a"; g.font = "800 44px system-ui, sans-serif"; g.textAlign = "left"; g.fillText("TASK BOARD", 24, 56);
    g.font = "700 30px system-ui, sans-serif";
    var open = tasks.filter(function(t){ return !t.done; });
    if(!open.length){ g.fillStyle = "#5d7a8c"; g.fillText("No tasks right now", 24, 120); g.fillText("Patients are on the way!", 24, 162); }
    open.slice(0, 3).forEach(function(t, i){ g.fillStyle = ({ecg: "#ef5350", xray: "#f29f1b", breath: "#2f8fc4", teeth: "#1f9e80"})[t.kind] || "#26445a"; g.fillText((({ecg: "♥ ", xray: "🦴 ", breath: "🫁 ", teeth: "🦷 "})[t.kind] || "★ ") + t.name + ": " + (t.kind.indexOf("-") > 0 ? DEPT[t.dept].name : taskShort(t)), 24, 120 + i*44); });
    g.fillStyle = "#2f8f5b"; g.font = "800 30px system-ui, sans-serif"; g.fillText("Patients helped: " + helped, 24, 296);
    board.tex.needsUpdate = true; boardDirty = false;
  }
  // ----- arrivals -----
  var recentFirst = [];
  function freshFirst(){                              // a first name nobody in the building has, not used in the last ten arrivals
    var inUse = people.map(function(n){ return n.first; }).concat(recentFirst, CASE_PATIENTS.map(function(c){ return c.name.split(" ")[0]; }));
    var ok = FIRST.filter(function(f){ return inUse.indexOf(f) < 0; }), f = ok.length ? pick(ok) : pick(FIRST);
    recentFirst.push(f); if(recentFirst.length > 10) recentFirst.shift();
    return f;
  }
  function spawnPatient(){
    var spec, dept;
    if(caseUsed < caseOrder.length && (caseUsed < 2 || rng() < 0.55)){ spec = CASE_PATIENTS[caseOrder[caseUsed++]]; dept = spec.dept; }
    else { var wq = function(k){ return patients().filter(function(q){ return q.dept === k && q.state !== "departing" && q.state !== "gone"; }).length; };
      var ks = Object.keys(DEPT), least = Math.min.apply(null, ks.map(wq)), shortest = ks.filter(function(k){ return wq(k) === least; });
      dept = rng() < 0.85 ? pick(shortest) : pick(ks);   // walk-ins go where the wait is shorter (v16: four departments)
      var g = pick(GENERIC[dept]); spec = Object.assign({}, g, {name: freshFirst() + " " + pick(LAST), age: 6 + Math.floor(rng()*10)});
      var r = rng(); if(r < 0.12){ spec.age = 70 + Math.floor(rng()*12); spec.with = null; spec.activity = null; spec.reason = ({cardio: "Routine heart checkup.", ortho: "Here to have a cast checked.", resp: "A checkup on their breathing.", dental: "A dental checkup."})[dept] || GENERIC[dept][2].reason; }
      else if(r < 0.2){ spec.age = 34 + Math.floor(rng()*20); spec.wheelchair = true; spec.with = "Partner"; spec.activity = null; spec.reason = ({cardio: "Follow-up visit with the heart doctor.", ortho: "Here to have a cast checked.", resp: "A follow-up with the lung doctor.", dental: "A dental checkup."})[dept] || GENERIC[dept][2].reason; }
      else if(spec.age < 13 && rng() < 0.6) spec.with = pick(["Mum", "Dad", "Grandma", "Grandpa", "Aunt", "Carer"]); }
    var o = look(spec.age, {wheelchair: !!spec.wheelchair}); if(spec.age < 65) o.cane = false;
    var cl = spec.reason && spec.reason.charAt(0) === "\u201C" ? LESSON.lookFor(spec.name) : null;   // v18
    if(cl) Object.assign(o, {skin: cl.skin, hair: cl.hair, hairStyle: cl.hairStyle || "short", shirt: cl.shirt, glasses: false}, cl.shoes ? {shoes: cl.shoes} : {});
    var pt = addNpc("patient", o, N.OUT, {name: spec.name, first: spec.name.split(" ")[0], label: spec.name, age: spec.age, dept: dept, reason: spec.reason,
      activity: spec.activity || null, part: spec.part || "", urgent: !!spec.urgent, arrived: now, state: "arriving", comps: []});
    if(spec.with){
      var cAge = /Grand/.test(spec.with) ? 68 + Math.floor(rng()*10) : 32 + Math.floor(rng()*14);
      var comp = addNpc("companion", look(cAge, spec.wheelchair ? {cane: false} : {}), [N.OUT[0] + 0.5, N.OUT[1] + 0.4], {name: pt.first + "'s " + spec.with.toLowerCase(), label: spec.with, leader: pt, state: "follow", role: spec.with});
      pt.comps.push(comp);
    }
    arrivals++;
    toQueue(pt);
  }
  function queueIndex(pt){ return patients().filter(function(p){ return p.inQueue && p.qOrder < pt.qOrder; }).length; }
  var qCounter = 0;
  function toQueue(pt){ pt.inQueue = true; pt.qOrder = ++qCounter; pt.state = "arriving"; var qi = Math.min(3, queueIndex(pt)); goTo(pt, QUEUE[qi]); pt.qSlot = qi; }
  function refreshQueue(){
    patients().filter(function(p){ return p.inQueue && p.state === "arriving"; }).forEach(function(p){
      var qi = Math.min(3, queueIndex(p));
      if(qi !== p.qSlot && !p.path.length){ p.qSlot = qi; goTo(p, QUEUE[qi]); }
    });
  }
  // ----- the day's routine, one step -----
  function step(dt){
    now += dt;
    // arrivals: calm at first, busier over time and as the player helps; never more than cap() inside
    if(now >= nextArrival){
      var queueLen = patients().filter(function(p){ return p.inQueue; }).length;
      if(insideCount() < cap() && queueLen < 4 && !people.some(function(n){ return Math.hypot(n.x - N.IN[0], n.z - N.IN[1]) < 0.8; })){
        spawnPatient(); nextArrival = now + (now < 180 ? 16 + rng()*12 : 9 + rng()*8);
      } else nextArrival = now + 3;
    }
    refreshQueue();
    people.slice().forEach(function(n){ stepNpc(n, dt); });
    // reception: register the first in line
    var first = staff.kofi.away ? null : patients().filter(function(p){ return p.inQueue && p.qSlot === 0 && !p.path.length && p.state === "arriving"; })[0];   // v20: check-ins wait while Kofi is away
    if(first){ first.state = "registering"; first.t = 0; say(staff.kofi, "Welcome, " + first.first + "! " + (first.urgent ? "We'll get you seen soon." : "Please take a seat."), 3); first.yaw = 0; }
    patients().forEach(function(p){
      if(p.state === "registering"){ p.t += dt;
        var asks = p.dept === "resp" || p.dept === "dental" || DEPT[p.dept].floor > 0;
        if(asks && p.t > 1.6 && !p.said.ask){ p.said.ask = 1; say(p, "Where is " + DEPT[p.dept].name + ", please?", 2.6); }
        if(p.said.ask === 1 && p.t > 3.4){ p.said.ask = 2; say(staff.kofi, DEPT[p.dept].floor ? "Take the lift beside me to " + FLOOR_NAMES[DEPT[p.dept].floor] + ". There's a waiting area up there!" : p.dept === "resp" ? "Through the blue door on the left. Have a seat first: we'll call you!" : "Through the green door on the right. Have a seat first: we'll call you!", 3.2); }
        if(p.t > (asks ? 4.6 : 2.4)){ p.inQueue = false; p.state = "toSeat"; seatOrStand(p); } }
      if(p.state === "waiting") p.waited = (p.waited || 0) + dt;
    });
    // calling patients: a room is free, its doctor is free -> the longest-waiting (urgent first) patient is called
    Object.keys(DEPT).forEach(function(k){
      var D = DEPT[k], doc = staff[D.doctor];
      if(D.current || doc.busy || now - D.lastCall < 6) return;
      var dx0 = N[D.door][0], dz0 = N[D.door][1];   // the last patient (and family) are out of the doorway first: one door, one way at a time
      if(people.some(function(o){ var leaving = o.state === "departing" || (o.leader && o.leader.state === "departing");
        return leaving && (Math.hypot(o.x - dx0, o.z - dz0) < 1.6 || (o.x > D.rect.x1 && o.x < D.rect.x2 && o.z > D.rect.z1 && o.z < D.rect.z2)); })) return;
      var cand = patients().filter(function(p){ return p.dept === k && p.state === "waiting"; }).sort(function(a, b){ return (b.urgent - a.urgent) || (a.arrived - b.arrived); })[0];
      if(!cand) return;
      D.current = cand; D.lastCall = now; doc.busy = true;
      cand.state = "called";
      var crier = D.floor ? staff["nurse" + D.floor] : staff.kofi, where = D.floor && floorOf(playerPos.x) !== D.floor ? " (" + FLOOR_NAMES[D.floor] + ")" : "";
      announce(cand.name + ", please go to " + D.name + "." + where, crier);
      announce(doc.name + ", your next patient is ready." + where, crier);
      if(cand.activity === "xray" && k === "ortho") announce("The X-ray room is ready for " + cand.first + ".", staff.kofi);
      if(!cand.calledBefore){ cand.calledBefore = true; }
      say(cand, cand.age < 13 ? "That's me!" : "That's me.", 2.5);
      freeSeat(cand);
      if(!D.floor && !staff.sam.busy){ staff.sam.busy = true; staff.sam.escort = cand; goTo(staff.sam, D.wait, function(){ staff.sam.waitFor = cand; staff.sam.yaw = Math.atan2(N[D.door][0] - staff.sam.x, N[D.door][1] - staff.sam.z); }); }
      goTo(cand, D.care, function(){ cand.state = "care"; cand.t = 0;
        if(cand.o.wheelchair) cand.yaw = Math.atan2(D.bed.x - cand.x, D.bed.z - cand.z);   // examined in their own chair, beside the bed
        else { cand.x = D.bed.x; cand.z = D.bed.z; cand.yaw = D.bed.yaw; setSit(cand, true, D.seatY); }
        startCare(cand, D); });
      cand.comps.forEach(function(c){ c.state = "follow"; freeSeat(c); c.path = []; c.pending = function(){ goTo(c, D.comp, function(){ c.yaw = Math.atan2(D.bed.x - c.x, D.bed.z - c.z); }); }; });
      // the doctor goes to the room
      if(D.doctor === "ada"){ var a = staff.ada; a.busy = true; a.x = roamer.group.position.x; a.z = roamer.group.position.z; a.path = []; adaGo(D.doc, function(){ a.atRoom = true; }); }
      else { var dr = staff[D.doctor]; dr.prepping = false; goTo(dr, D.doc, function(){ dr.yaw = Math.atan2(D.bed.x - dr.x, D.bed.z - dr.z); }); }   // v16: any of the doctors
    });
    // care: with the player's help (task) or by the doctor after a while
    patients().forEach(function(p){
      if(p.state !== "care") return;
      var D = DEPT[p.dept], doc = staff[D.doctor];
      var limit = p.task && !p.task.done ? 50 : 13;
      if(!(p.task && p.task.active && !p.task.done && p.t >= limit - 1)) p.t += dt;   // while the player is helping, the doctor waits for them
      if(p.t > 2 && !p.said.hello){ p.said.hello = 1; say(doc, "Hi " + p.first + "! I'm " + doc.name + ". " + (p.dept === "ortho" ? "Let's take a look" + (p.part ? " at that " + p.part : "") + "." : D.hello), 4); }
      if(p.task && p.task.done && !p.said.done){ p.said.done = 1; p.t = Math.max(p.t, limit - 3); say(doc, "Great work! " + p.first + " is all set.", 3.5); }
      if(p.t > limit && !p.said.bye){ p.said.bye = 1; finishCare(p, D, doc); }
    });
    // Sam escorts: waits at the room's door, greets the patient, walks them in, goes back
    var sam = staff.sam;
    if(sam.waitFor && Math.hypot(sam.waitFor.x - sam.x, sam.waitFor.z - sam.z) < 1.6){ say(sam, "This way, " + sam.waitFor.first + "!", 2.5); sam.waitFor = null; sam.escort = null;
      goTo(sam, "SAM", function(){ sam.busy = false; sam.yaw = Math.PI; }); }
    if(sam.waitFor && sam.waitFor.state !== "called"){ sam.waitFor = null; goTo(sam, "SAM", function(){ sam.busy = false; }); }
    // staff chat now and then (Sam pops over to reception)
    if(!sam.busy && (chatT -= dt) < 0){ chatT = 40 + rng()*30; sam.busy = true;
      goTo(sam, "CHAT", function(){ sam.yaw = Math.atan2(4.6 - sam.x, 8.4 - sam.z); var lines = [["Busy morning!", "The waiting room's filling up!"], ["Did you see the new X-ray pictures?", "So clear — the bones really show up white!"], ["Time for a quick water break?", "After this patient!"],
        ["Who's next for Dentistry?", "Dr. Lena's room is free in a minute."], ["How many appointments this afternoon?", "Plenty, and every one gets called by name!"]][chatI++ % 5];
        say(sam, lines[0], 3); sam.chat = {t: 0, line: lines[1]}; }); }
    if(sam.chat && (sam.chat.t += dt) > 2.6){ say(staff.kofi, sam.chat.line, 3); sam.chat = null; goTo(sam, "SAM", function(){ sam.busy = false; sam.yaw = Math.PI; }); }
    // v16: doctors get their rooms ready between patients; now and then something small happens in the hospital
    Object.keys(DEPT).map(function(k){ return DEPT[k].doctor; }).filter(function(x){ return x !== "ada" && staff[x]; }).forEach(function(key){ var dr = staff[key], D = DEPT[deptOfStaff(key)];
      dr.prepT = (dr.prepT === undefined ? 20 + dr.id*7 : dr.prepT) - dt;
      if(dr.prepT < 0 && !dr.busy && !dr.path.length && !D.current){ dr.prepT = 45 + rng()*30; dr.prepping = true;
        goTo(dr, D.doc, function(){ dr.yaw = Math.atan2(D.bed.x - dr.x, D.bed.z - dr.z); if(Math.hypot(playerPos.x - dr.x, playerPos.z - dr.z) < 7) say(dr, "Getting the room ready for the next patient.", 3);
          dr.prepBack = 3.5; }); }
      if(dr.prepBack !== undefined && (dr.prepBack -= dt) < 0){ dr.prepBack = undefined; if(!dr.busy && dr.prepping){ dr.prepping = false; goTo(dr, D.idle, function(){ if(!dr.busy) dr.yaw = D.idleYaw; }); } } });
    if((eventT -= dt) < 0){ eventT = 200 + rng()*120; var ev = EVENTS[eventI++ % EVENTS.length]; announce(ev[0], staff.kofi); if(ev[1]) staff[ev[1]].eventLine = {t: 4.5, text: ev[2]}; }
    ["noor", "lena", "ben"].forEach(function(key){ var s = staff[key]; if(s.eventLine && (s.eventLine.t -= dt) < 0){ say(s, s.eventLine.text, 3.5); s.eventLine = null; } });
    // waiting families talk a little
    patients().forEach(function(p){
      if(p.state === "waiting" && p.comps.length && p.waited > 6 && !p.said.wait){ p.said.wait = 1;
        var pair = p.age < 13 ? [["Will it take long?", "Not long now."], ["What will the doctor do?", "They'll explain everything first."], ["I'm a bit nervous.", "I'm right here with you."]][Math.floor(rng()*3)] : [["Good to sit down.", "They're very kind here."]][0];
        say(p, pair[0], 3); p.reply = {t: 0, text: pair[1]}; }
      if(p.reply && (p.reply.t += dt) > 2.8){ if(p.comps[0]) say(p.comps[0], p.reply.text, 3); p.reply = null; }
    });
    // greetings for the player
    Object.keys(staff).map(function(k){ return staff[k]; }).filter(function(s){ return s.p && s.key !== "nurse1" && s.key !== "nurse2"; }).forEach(function(s){ s.greetT = (s.greetT || 0) - dt;
      if(s.greetT < 0 && !s.busy && Math.hypot(playerPos.x - s.x, playerPos.z - s.z) < 2.2){ s.greetT = 30; say(s, helped >= 3 ? "Our star helper! Thank you!" : pick(["Hi there!", "Good to see you!", "Ready to help today?"]), 3); } });
    staff.kofi.greetT = (staff.kofi.greetT || 0) - dt;
    if(staff.kofi.greetT < 0 && Math.hypot(playerPos.x - 4.6, playerPos.z - 8.0) < 2.4 && !first && !staff.kofi.away && WALK.state === "off"){ staff.kofi.greetT = 40; say(staff.kofi, helped ? "Thanks for helping, " + (helped === 1 ? "that's one patient so far!" : helped + " patients so far!") : "Hello! The task board shows who needs help.", 3.5); }
    // announcements, one at a time, with subtitles
    announceT -= dt;
    if(announceQ.length && announceT <= 0){ var a = announceQ.shift(); announceT = 3.8; subtitle("📢 " + a.text); if(a.who) say(a.who, "📢 " + a.text, 3.6); AUDIO.sfx("chime"); }
    if((subT -= dt) <= 0 && el.subs.style.opacity !== "0"){ el.subs.style.opacity = "0"; }
    // bubbles fade
    people.concat([staff.kofi, staff.ada]).forEach(function(n){ if(n.bubble && (n.bubbleT -= dt) <= 0){ (n.p ? n.p.group : n.group).remove(n.bubble); n.bubble.material.map.dispose(); n.bubble.material.dispose(); n.bubble = null; } });
    // doors and sounds
    var nearDoor = people.some(function(n){ return n.z > 8.6 && Math.abs(n.x - 1.2) < 1.6; });
    var want = nearDoor ? 1 : 0;
    if(want && doorOpen < 0.05 && Math.hypot(playerPos.x - 1.2, playerPos.z - 10) < 12) AUDIO.sfx("door");
    doorOpen += (want - doorOpen) * Math.min(1, dt*4);
    if(doors) doors.forEach(function(d){ d.g.position.x = 1.2 + d.sd*(0.4 + doorOpen*0.78); });
    AUDIO.murmur(people.filter(function(n){ return n.z > 0; }).length - 2);
    if(boardDirty && board) drawBoard();
  }
  function subtitle(text){ el.subs.textContent = text; el.subs.style.opacity = "1"; subT = 5.5; }
  function seatOrStand(p){
    var group = [p].concat(p.comps), fl = DEPT[p.dept].floor, SE = fl ? FSEATS[fl] : SEATS, SN = fl ? FSTANDS[fl] : STANDS;   // v17: wait on your department's floor
    var free = SE.filter(function(s){ return !s.by; });
    function place(n){
      var s = n.o.wheelchair ? null : SE.filter(function(x){ return !x.by; })[0];
      if(s){ s.by = n; n.seatRef = s; goTo(n, s.n, function(){ n.x = s.x; n.z = s.z; n.yaw = Math.PI/2; setSit(n, true); if(n === p) p.state = "waiting"; }); }
      else { var st = SN.filter(function(k){ return !people.some(function(o){ return o.standAt === k; }); })[0] || SN[2]; n.standAt = st;
        goTo(n, st, function(){ n.yaw = Math.atan2(40*fl + 4.6 - n.x, 8.4 - n.z); if(n === p) p.state = "waiting"; }); }
    }
    place(p); p.comps.forEach(function(c){ c.pending = function(){ place(c); }; });
    if(free.length < group.length) {}
  }
  function freeSeat(n){ if(n.seatRef){ n.seatRef.by = null; n.seatRef = null; } n.standAt = null; }
  function startCare(p, D){
    if(p.activity){ var t = {id: p.id, kind: p.activity, name: p.first, full: p.name, part: p.part, dept: p.dept, done: false, patient: p};
      tasks.push(t); p.task = t; boardDirty = true;
      var spot = N[D.care]; interactables.push({id: "task" + t.id, task: t, x: spot[0] + D.taskOff[0], z: spot[1] + D.taskOff[1], range: 1.5,
        label: "Help " + p.first + ": " + taskWords(t)});
      announce(staff[D.doctor].name + " could use a hand with " + p.first + "'s " + taskShort(t) + ".", staff.kofi);
    }
  }
  function taskWords(t){ return t.kind === "ecg" ? "ECG heart check" : t.kind === "xray" ? (t.part ? t.part + " " : "") + "X-ray" : t.kind === "breath" ? "breathing check" : t.kind === "teeth" ? "tooth care" : LESSON.title(t.kind); }
  function taskShort(t){ return t.kind === "ecg" ? "ECG" : t.kind === "xray" ? "X-ray" : t.kind === "breath" ? "breathing check" : t.kind === "teeth" ? "tooth care" : "lesson (" + LESSON.title(t.kind) + ")"; }
  function finishCare(p, D, doc){
    say(p, p.task && p.task.done ? "Thank you so much!" : "Thank you, " + doc.name + "!", 3);
    if(p.task){ var ix = interactables.findIndex(function(it){ return it.task === p.task; }); if(ix >= 0) interactables.splice(ix, 1); if(!p.task.done){ p.task.done = true; p.task.byDoctor = true; } boardDirty = true; }
    D.current = null; p.state = "departing"; setSit(p, false); p.leaving = true;
    goTo(p, "XOUT", function(){ p.state = "gone"; });
    p.comps.forEach(function(c){ c.path = []; c.pending = function(){ goTo(c, "XOUT", function(){ c.state = "gone"; }); }; });
    var more = patients().some(function(q){ return q.dept === p.dept && (q.state === "waiting" || q.state === "toSeat"); });
    if(D.doctor === "ada"){ if(more){ staff.ada.busy = false; staff.ada.stay = true; } else adaGo(null, null); }
    else { var dr = staff[D.doctor]; goTo(dr, D.idle, function(){ dr.busy = false; dr.yaw = D.idleYaw; }); }
  }
  // Dr. Ada leaves her patrol for a patient and comes back to it afterwards
  function adaGo(node, then){
    var a = staff.ada;
    if(node){ var from = nearestNode(a.x, a.z, a.stay ? ["C_DOC", "CL_IN"] : ["HUB", "W", "CL_D", "OR_D", "SAM", "FRONT", "Q3"]), r = route(from, node); a.stay = false; a.path = [{x: N[from][0], z: N[from][1]}].concat(r.slice(1).map(function(k){ return {x: N[k][0], z: N[k][1]}; })); a.then = then; return; }
    var r2 = route("C_DOC", "CL_D"); a.path = r2.slice(1).map(function(k){ return {x: N[k][0], z: N[k][1]}; });
    var back = patrolAt(roamerD); a.path.push({x: back.x, z: back.z}); a.then = function(){ a.busy = false; a.atRoom = false; };
  }
  function stepAda(dt){
    var a = staff.ada;
    if(a.stay && !a.busy){                            // waiting in Cardiology for the next patient
      var more = patients().some(function(q){ return q.dept === "cardio" && (q.state === "waiting" || q.state === "toSeat" || q.state === "called"); });
      if(!more){ a.busy = true; adaGo(null, null); a.stay = false; }
      else { roamer.group.position.set(a.x, 0, a.z); return true; }
    }
    if(!a.busy) return false;
    var moved = walkPath(a, dt, 1.4);
    roamer.group.position.set(a.x, 0, a.z);
    if(a.atRoom && !a.path.length){ var D = DEPT.cardio; a.yaw = Math.atan2(D.bed.x - a.x, D.bed.z - a.z); }
    roamerYaw += angDiff(roamerYaw, a.yaw) * (REDUCED ? 1 : ease(8, dt)); roamer.group.rotation.y = roamerYaw;
    if(!REDUCED){ if(moved > 0){ a.stride += moved*3.1; walkAnimPerson(roamer, a.stride, 1); } else { roamer.legL.rotation.x *= 0.8; roamer.legR.rotation.x *= 0.8; roamer.armL.rotation.x *= 0.8; roamer.armR.rotation.x *= 0.8; roamer.group.position.y = 0; } }
    return true;
  }
  function prio(n){ return (n.kind === "staff" ? 1000 : 0) + (n.id || 999); }   // lower goes first; staff give way to patients and families
  function segFree(ax, az, bx, bz){                  // a straight walk that keeps clear of walls and furniture
    for(var i = 1; i <= 6; i++){ var f = i/6; if(blockedStatic(ax + (bx - ax)*f, az + (bz - az)*f, 0.2)) return false; }
    return true;
  }
  // follow a path; wait for (or step round) people and the player in the way
  function walkPath(n, dt, speed){
    if(!n.path.length) return 0;
    if(n.path[0].lift){                                 // v17: waiting for the lift, then out on the other floor
      n.liftT = (n.liftT || 0) + dt; if(n.liftT < 1.4) return 0;
      n.liftT = 0; var lw = n.path.shift(); n.x = lw.x; n.z = lw.z;
      (n.comps || []).forEach(function(c){ c.x = lw.x - 0.5; c.z = lw.z - 0.4; c.path = []; c.pushing = false; });
      if(!n.path.length && n.then){ var fl = n.then; n.then = null; fl(); } return 0;
    }
    var tgt = n.path[0], dx = tgt.x - n.x, dz = tgt.z - n.z, d = Math.hypot(dx, dz);
    if(d < 0.04){ n.leaving = false; n.path.shift(); if(!n.path.length && n.then){ var f = n.then; n.then = null; f(); } return 0; }
    var ux = dx/d, uz = dz/d, stepLen = Math.min(d, speed*dt), nx = n.x + ux*stepLen, nz = n.z + uz*stepLen;
    var blockedBy = null;
    if(n.ghost > 0) n.ghost -= dt;
    if(n.squeeze > 0) n.squeeze -= dt;
    var ppx = nx - playerPos.x, ppz = nz - playerPos.z, ppd = Math.hypot(ppx, ppz);   // curve round the player first (like round anyone else)
    if(ppd > 0.001 && ppd < 0.95 && Math.hypot(tgt.x - playerPos.x, tgt.z - playerPos.z) > 1.3){ var pf = (0.95 - ppd)*0.55, psx = nx + ppx/ppd*pf, psz = nz + ppz/ppd*pf; if(!blockedStatic(psx, psz, 0.2)){ nx = psx; nz = psz; } }
    if(Math.hypot(playerPos.x - nx, playerPos.z - nz) < (n.squeeze > 0 ? 0.47 : 0.56) && (playerPos.x - n.x)*ux + (playerPos.z - n.z)*uz > 0) blockedBy = "player";   // never walk through the player
    if(!(n.ghost > 0)) people.forEach(function(o){ if(o === n || o === n.leader || o.seated || (n.leader && o.leader === n.leader)) return;
      var dNext = Math.hypot(o.x - nx, o.z - nz);
      if(dNext < 0.5 && dNext < Math.hypot(o.x - n.x, o.z - n.z) && (o.path.length === 0 || (o.wait > 0 && o.yieldTo !== n) || prio(o) < prio(n))){ if(!blockedBy) n.yieldTo = o; blockedBy = blockedBy || "npc"; } });
    if(blockedBy){
      n.wait += dt; n.stuck = (n.stuck || 0) + dt;
      if(n.stuck > 6){ n.stuck = 0; n.ghost = 2.5; n.squeeze = 2.5;
        if(blockedBy === "player" && !(n.askT > now)){ n.askT = now + 15; say(n, "Excuse me, could I get past?", 3); subtitle("💬 " + (n.label || n.name) + ": Excuse me, could I get past?"); } }
      if(blockedBy === "npc" && n.path.length === 1 && d < 0.9 && n.wait > 0.4){ n.path.shift(); if(n.then){ var f2 = n.then; n.then = null; f2(); } return 0; }   // someone is already on our spot
      if(blockedBy === "player" && n.wait > 1.5 && Math.hypot(tgt.x - playerPos.x, tgt.z - playerPos.z) < 0.8){   // the player is standing on our waypoint
        n.wait = 0; n.path.shift();
        if(!n.path.length && n.then){ var f3 = n.then; n.then = null; f3(); }   // it was where we were going: this is close enough
        return 0;
      }
      if(n.wait > 3.0 && blockedBy === "player"){        // the player is still in the way: walk round them
        var qx = -uz, qz = ux, side = ((playerPos.x - n.x)*qx + (playerPos.z - n.z)*qz) > 0 ? -1 : 1, done = false;
        [[side, 0.95, 0], [-side, 0.95, 0], [side, 1.3, 0.5], [-side, 1.3, 0.5], [side, 1.0, -0.6], [-side, 1.0, -0.6]].some(function(o){   // v16: more ways round
          var wx2 = playerPos.x + qx*o[0]*o[1] + ux*o[2], wz2 = playerPos.z + qz*o[0]*o[1] + uz*o[2];
          if(!blockedStatic(wx2, wz2, 0.22) && segFree(n.x, n.z, wx2, wz2) && segFree(wx2, wz2, tgt.x, tgt.z) && Math.hypot(wx2 - playerPos.x, wz2 - playerPos.z) > 0.7){ if(tgt.detour) n.path.shift(); n.path.unshift({x: wx2, z: wz2, detour: true}); done = true; return true; } return false; });
        n.wait = done ? 0 : Math.min(n.wait, 7);
      }
      else if(n.wait > 3.0){ n.ghost = 1.2; n.wait = 0; }   // still blocked by someone: brush past rather than stall the hospital
      else if(n.wait > 0.6){                        // walk round in an arc: sideways and a little forward, on the free side
        var px = -uz, pz = ux, sd = n.side || 1;
        [sd, -sd].some(function(s){ var sx = n.x + (px*s*0.8 + ux*0.45)*speed*dt, sz = n.z + (pz*s*0.8 + uz*0.45)*speed*dt; if(!blockedStatic(sx, sz, 0.22) && Math.hypot(playerPos.x - sx, playerPos.z - sz) > (n.squeeze > 0 ? 0.47 : 0.6)){ n.x = sx; n.z = sz; n.side = s; return true; } return false; });
        if(blockedBy === "player" && !n.said.excuse && n.kind !== "staff"){ n.said.excuse = 1; say(n, "Excuse me!", 2); }
      }
      return 0;
    }
    if(!(n.ghost > 0)) people.forEach(function(o){   // curve past anyone close to our line instead of brushing through them
      if(o === n || o === n.leader || o.leader === n || o.seated || (n.leader && o.leader === n.leader)) return;
      var ox = nx - o.x, oz = nz - o.z, od = Math.hypot(ox, oz);
      if(od > 0.001 && od < 0.48){ var push = (0.48 - od)*0.6, sx = nx + ox/od*push, sz = nz + oz/od*push; if(!blockedStatic(sx, sz, 0.2)){ nx = sx; nz = sz; } }
    });
    n.wait = 0; n.yieldTo = null; n.x = nx; n.z = nz; n.yaw = Math.atan2(ux, uz); n.stuck = Math.max(0, (n.stuck || 0) - dt*0.5);
    if(n.comps && n.comps.length){ var tl = n.trail || (n.trail = []), lp = tl[tl.length - 1];   // footsteps for the family to follow
      if(!lp || Math.hypot(lp.x - nx, lp.z - nz) > 0.25){ tl.push({x: nx, z: nz}); if(tl.length > 16) tl.shift(); } }
    return stepLen;
  }
  function stepNpc(n, dt){
    if(n.kind === "companion" && n.leader && n.leader.state === "gone" && n.state !== "gone" && !n.path.length){ n.leader = null; goTo(n, "XOUT", function(){ n.state = "gone"; }); }
    if(n.state === "gone"){ if(n.kind === "patient") departures++; removeNpc(n); return; }
    var moved = 0;
    if(n.kind === "companion" && n.leader && floorOf(n.x) !== floorOf(n.leader.x)){ n.x = n.leader.x - 0.5; n.z = n.leader.z - 0.4; n.path = []; n.pushing = false; }   // v17: rode the lift together
    if(n.kind === "companion" && n.leader && !n.leader.o.wheelchair){
      var L = n.leader;
      if(L.path.length && L.state !== "gone"){       // walk a step behind and to the side
        var hx = L.path[0].x - L.x, hz = L.path[0].z - L.z, hl = Math.hypot(hx, hz) || 1; hx /= hl; hz /= hl;   // where the leader is heading next
        var rx = n.x - L.x, rz = n.z - L.z, bx, bz;
        if(rx*hx + rz*hz > 0 && Math.hypot(rx, rz) < 1.1){   // we're in front (they turned round): step aside and let them pass
          var sd = (rx*-hz + rz*hx) >= 0 ? 1 : -1; bx = L.x - hz*sd*0.7; bz = L.z + hx*sd*0.7;
          if(blockedStatic(bx, bz, 0.2)){ bx = L.x + hz*sd*0.7; bz = L.z - hx*sd*0.7; }
        } else {
          bx = L.x - hx*0.8 - hz*0.25; bz = L.z - hz*0.8 + hx*0.25;
          if(blockedStatic(bx, bz, 0.2)){ bx = L.x - hx*0.8; bz = L.z - hz*0.8; }
        }
        if(!segFree(n.x, n.z, bx, bz)){                 // the straight line would cut a corner: walk in the patient's footsteps
          var tr = L.trail || [], pick2 = null;
          for(var k = tr.length - 1; k >= 0; k--){ if(Math.hypot(tr[k].x - L.x, tr[k].z - L.z) >= 0.6 && segFree(n.x, n.z, tr[k].x, tr[k].z)){ pick2 = tr[k]; break; } }
          if(pick2){ bx = pick2.x; bz = pick2.z; } else if(tr.length){ bx = tr[0].x; bz = tr[0].z; }
        }
        n.then = null; n.path = Math.hypot(bx - n.x, bz - n.z) > 0.2 ? [{x: bx, z: bz}] : [];
        if(n.seated){ setSit(n, false); n.leaving = true; }
      } else if(n.pending){ var fn = n.pending; n.pending = null; fn(); }
    }
    if(n.kind === "companion" && n.leader && n.leader.o.wheelchair && n.leader.path.length){   // the carer walks to the chair, then pushes it
      var W = n.leader, wx = W.path[0].x - W.x, wz = W.path[0].z - W.z, wl = Math.hypot(wx, wz) || 1; wx /= wl; wz /= wl;
      var spot = function(a){ var c = Math.cos(a), sn = Math.sin(a); return {x: W.x + (-wx*c + wz*sn)*0.75, z: W.z + (-wx*sn - wz*c)*0.75}; };
      var ang = null, sp;
      if(n.pushing){ sp = spot(n.pushAng); if(!blockedStatic(sp.x, sp.z, 0.2)) ang = n.pushAng; }
      if(ang === null) [0, 0.785, -0.785, 1.571, -1.571].some(function(a){ var q = spot(a); if(!blockedStatic(q.x, q.z, 0.2)){ ang = a; return true; } return false; });   // behind if there's room, else a little to the side
      if(ang === null) ang = 1.571;
      sp = spot(ang);
      if(n.pushing || Math.hypot(sp.x - n.x, sp.z - n.z) < 0.3){ n.pushing = true; n.pushAng = ang; n.x = sp.x; n.z = sp.z; n.yaw = Math.atan2(wx, wz); moved = W.wait > 0 ? 0 : W.speed*dt; n.path = []; }
      else { n.path = [{x: sp.x, z: sp.z}]; n.then = null; moved = walkPath(n, dt, n.speed*1.15); }
    } else {
      n.pushing = false;
      if(n.pending && n.leader && n.leader.o.wheelchair && !n.leader.path.length){ var fw = n.pending; n.pending = null; fw(); }
      var waitCarer = n.o.wheelchair && n.comps && n.comps.length && n.comps[0].state !== "gone" && !n.comps[0].pushing && n.path.length;   // a wheelchair waits for its pusher
      moved = waitCarer ? 0 : walkPath(n, dt, n.speed * (n.kind === "staff" ? 1.25 : 1));
    }
    var g = n.p.group;
    g.position.x = n.x; g.position.z = n.z;
    var cur = g.rotation.y; g.rotation.y = cur + angDiff(cur, n.yaw) * (REDUCED ? 1 : ease(8, dt));
    if(!REDUCED && !n.seated){
      if(moved > 0){ n.stride += moved*3.2; var s = Math.sin(n.stride); n.p.legL.rotation.x = s*0.5; n.p.legR.rotation.x = -s*0.5; g.position.y = Math.abs(Math.cos(n.stride))*0.03; if(n.o.wheelchair) g.position.y = 0; }
      else { n.p.legL.rotation.x *= 0.8; n.p.legR.rotation.x *= 0.8; g.position.y *= 0.8; }
    }
    if(n.p.chair && n.o.wheelchair && moved > 0){ n.p.chair.children[0].rotation.x = 0; }
  }
  // the player finished an activity for a patient
  function activityDone(kind){
    var t = tasks.filter(function(x){ return !x.done && x.kind === kind && x.active; })[0];
    if(!t) return null;
    t.done = true; t.byPlayer = true; helped++; boardDirty = true;
    var s = loadDemoSave(); s.helped = helped; saveDemoSave(s);
    AUDIO.sfx("success");
    if(helped === 1) announce("Thank you for helping " + t.name + "! Check the task board for more.", staff.kofi);
    if(helped === 3) announce("Three patients helped today — Dr. Ada says you're a natural!", staff.kofi);
    if(helped === 5) announce("Five patients helped! The hospital is getting busier — more patients are on their way.", staff.kofi);
    return t;
  }
  // ==================== v16: talk to anyone (LD NESv16) ====================
  // Walk up to someone (or tap them) and press Space/Enter, tap, or click: a small conversation panel opens at the bottom.
  // It never pauses the hospital or the camera: you can keep walking (the chat ends when you walk away), patients keep
  // their place in the day's routine, and what people say comes from what they are actually doing right now.
  // Facts are the original game's own (sourced) lines; the sources are named in the activities and in NOTES.
  var INFO = {
    cardio: {name: "Cardiology", sub: "the heart, blood and circulation", col: "#ff6b6b", kind: "ecg", task: "ECG heart check",
      where: "Cardiology is through the red doorway at the back of the lobby, on the left.",
      facts: ["Your heart has four chambers. A kid's resting heart beats about 70 to 100 times a minute, and it never takes a day off!",
              "The “lub” is two valves closing between the top and bottom chambers; the “dub” is two more valves closing as blood leaves the heart.",
              "When you exercise, your heart beats faster and you breathe faster to get more oxygen to your working muscles."],
      q: {ask: "What does the doctor listen to with the stethoscope?", good: "Your heartbeat: the “lub-dub” is your heart's valves closing", bad: "Your tummy rumbling",
          yes: "Oh! So the lub-dub is my heart's valves. That's cool.", no: "Hmm, I don't think so. Isn't a stethoscope for the heart?"},
      doc: "I'm Dr. Ada, a heart doctor (a cardiologist). Cardiology looks after the heart, blood and circulation. Our ECG machine records the heart's tiny electrical signals."},
    ortho: {name: "Orthopedics", sub: "bones, joints, muscles and recovery", col: "#ffa62b", kind: "xray", task: "X-ray",
      where: "Orthopedics is through the orange doorway at the back of the lobby, on the right.",
      facts: ["Bones are alive! When a bone breaks, the body builds new bone across the break. Kids' bones usually heal faster than grown-ups' bones.",
              "You have more than 600 muscles! Muscles can pull but can't push, so they work in teams, like your biceps and triceps.",
              "A sprain hurts a ligament, a bone-to-bone strap. A strain hurts a muscle or tendon. Both usually get better with rest and the right exercises."],
      q: {ask: "Why do I need an X-ray?", good: "X-rays are quick, painless pictures that show your bones, so the doctor can check them", bad: "To make the bone heal faster",
          yes: "Quick and painless? Phew. Then I'll hold really still.", no: "Really? I thought it was just a picture…"},
      doc: "I'm Dr. Ben, a bone doctor. Orthopedics looks after bones, joints, muscles and recovery. I work with radiographers: a radiographer takes X-rays and other pictures of the inside of the body."},
    resp: {name: "Respiratory", sub: "the lungs and breathing", col: "#3fa7dc", kind: "breath", task: "breathing check",
      where: "Respiratory is through the blue doorway in the left wall, just past the waiting chairs.",
      facts: ["Your windpipe branches into smaller and smaller tubes that end in tiny air sacs called alveoli. That's where oxygen moves into your blood.",
              "The diaphragm is a big muscle under your lungs. Down to breathe in, up to breathe out, all day and all night.",
              "During an asthma flare-up, the airways swell, fill with sticky mucus and the muscles around them get tight, so breathing is harder."],
      q: {ask: "What does a peak flow meter measure?", good: "How fast air comes out when you blow out hard and fast", bad: "How big your lungs are",
          yes: "Hard and fast. Got it! And the highest of three tries counts.", no: "Hmm, I think it's more about blowing out…"},
      doc: "I'm Dr. Noor, a lung doctor. Respiratory looks after the lungs and breathing. A peak flow meter shows how fast air comes out during a hard, fast blow."},
    dental: {name: "Dentistry", sub: "teeth and gums", col: "#2fbf9b", kind: "teeth", task: "tooth care",
      where: "Dentistry is through the green doorway in the right wall, past the reception queue.",
      facts: ["Enamel, the outside layer of your teeth, is the hardest stuff in your whole body.",
              "Plaque is a sticky layer of germs on your teeth. The germs use sugar to make acid, which can make a hole called a cavity.",
              "Brush twice a day for 2 minutes with fluoride toothpaste, and floss once a day to clean between your teeth."],
      q: {ask: "Why do we brush our teeth twice a day?", good: "To clean off plaque: its germs use sugar to make acid that can make holes", bad: "To make our teeth grow faster",
          yes: "So brushing beats the plaque germs! Twice a day, two minutes.", no: "Grow faster? I don't think brushing does that…"},
      doc: "I'm Dr. Lena, a dentist. A dentist looks after teeth and gums. Brushing, flossing and checkups keep smiles healthy."}};
  Object.assign(INFO, {ent: {name: "Ear, Nose & Throat", sub: "hearing, noses & throats", col: "#9b7bea", kind: "ent-1", task: "lesson", where: "Ear, Nose & Throat is on Floor 2: take the lift beside reception.", facts: ["Your middle ear holds three tiny bones — the hammer, anvil and stirrup. The stirrup is the smallest bone in your whole body!", "Inside your cochlea are tiny hair cells that turn sound vibrations into signals for your brain. Very loud noise can damage them for good — so turn it down!", "Most sore throats are caused by viruses. Only a test can show if it's strep. Antibiotics fight strep bacteria. They do not work on viruses."], q: {ask: "Ben's tonsils are red and swollen with white patches. Can you tell if it's strep just by looking?", good: "No — we need a throat swab test, because most sore throats are caused by viruses", bad: "Yes — white patches always mean strep", yes: "Exactly. A health care provider has to do a test to diagnose strep throat.", no: "Not always. Only a test can show whether strep germs are there."}, doc: "I'm Dr. Iqbal, an ear, nose and throat doctor. Ear, Nose & Throat looks after hearing, noses and throats. I work with audiologists: an audiologist tests hearing and helps people hear their best."},
    optic: {name: "Optometry", sub: "eyes & vision", col: "#4f8ff7", kind: "optic-1", task: "lesson", where: "Optometry is on Floor 2: take the lift beside reception.", facts: ["Your cornea and lens bend light so it focuses on the retina — like a camera focusing a picture. The retina turns light into signals for your brain.", "Your pupils get bigger in dim light and smaller in bright light. The coloured iris around them has muscles that do the work.", "Pinkeye is when the conjunctiva — the thin, clear layer over the white of the eye — gets red and swollen. It can come from germs or allergies."], q: {ask: "You've just looked at Jada's eye. What do you do next?", good: "Wash your hands, and give Jada her own tissues and towel", bad: "Dry your hands on the clinic's shared towel", yes: "Perfect. Germ pinkeye spreads easily, so handwashing and not sharing towels really help.", no: "Shared towels can spread germ pinkeye. Use a clean paper towel or her own."}, doc: "I'm Optometrist Ines, an optometrist. Optometry looks after eyes and vision. An optometrist checks eyes and finds the right glasses."},
    derm: {name: "Dermatology", sub: "skin, cuts & healing", col: "#f08aa0", kind: "derm-1", task: "lesson", where: "Dermatology is on Floor 2: take the lift beside reception.", facts: ["Stitches hold the edges of a cut together so it can heal neatly. Numbing medicine comes first, so most kids feel only a tug.", "Sunburn happens when the sun's ultraviolet (UV) rays are more than your skin's melanin can block. Everyone can burn — even kids with darker skin.", "Skin is your body's biggest organ! It has three layers: the epidermis on top, the dermis in the middle, and a layer of fat underneath."], q: {ask: "Priya flinches every time the water gets close to her knee. What helps?", good: "Tell her exactly what you're about to do, right before you do it", bad: "Just rinse it quickly before she notices", yes: "Good — no surprises usually means less flinching. First you wash your own hands, then rinse the scrape with clean water.", no: "It might be quicker, but a surprise rinse usually backfires with more flinching, not less."}, doc: "I'm Dr. Femi, a skin doctor. Dermatology looks after skin, cuts and healing."},
    neuro: {name: "Neurology", sub: "brain & nerves", col: "#b46ad8", kind: "neuro-1", task: "lesson", where: "Neurology is on Floor 2: take the lift beside reception.", facts: ["A reflex is something your body does automatically, without you having to think. The message takes a shortcut through your spinal cord.", "Your brain cells talk to each other with tiny electrical signals. An EEG records those signals as wavy lines — without any shocks or pain.", "Your brain has three main parts: the cerebrum for thinking and moving, the cerebellum for balance, and the brain stem for automatic jobs like breathing."], q: {ask: "Rosa asks: “What's a concussion?” How do you explain it?", good: "A brain injury from a bump, blow or jolt to the head or body. You don't have to be knocked out to have one", bad: "It only counts if you get knocked out", yes: "Clear and true. Headache, dizziness and feeling foggy can all be signs.", no: "Most people with a concussion are NOT knocked out."}, doc: "I'm Dr. Haruto, a brain and nerve doctor. Neurology looks after brain and nerves. I work with EEG technicians: an EEG technician places small sensors on the head to record the brain's electrical signals."},
    gastro: {name: "Gastroenterology", sub: "digestion & nutrition", col: "#f0a33a", kind: "gastro-1", task: "lesson", where: "Gastroenterology is on Floor 3: take the lift beside reception.", facts: ["Food travels from your esophagus to your stomach, then through your small and large intestines. The whole trip takes hours — sometimes a day or more!", "MyPlate has five food groups: fruits, vegetables, grains, protein foods and dairy. Try to make half your plate fruits and vegetables!", "Your appendix is a small pouch attached to your large intestine, low on the right side of your belly. People live healthy lives without one."], q: {ask: "Raj's pain moved from his belly button to his lower right side, and he threw up. What do you do?", good: "Tell the doctor right away — that pattern needs checking quickly", bad: "Give him a snack to settle his tummy", yes: "Right. Pain that moves to the lower right side, with throwing up or fever, is a reason to see a doctor straight away.", no: "Better to wait until the doctor has checked him."}, doc: "I'm Dr. Clara, a digestion doctor. Gastroenterology looks after digestion and nutrition. I work with dietitians: a dietitian helps people choose food that keeps their bodies working well."},
    kidney: {name: "Nephrology & Urology", sub: "kidneys, bladder & water balance", col: "#38b6c8", kind: "kidney-1", task: "lesson", where: "Nephrology & Urology is on Floor 3: take the lift beside reception.", facts: ["You have two bean-shaped kidneys, each about the size of your fist. They filter waste and extra water out of your blood to make urine.", "A urinary tract infection (UTI) happens when bacteria get into the urinary tract. It can make peeing sting and make you need to go often.", "Dehydration means your body doesn't have as much water as it needs. Thirst is the first clue — and pee colour is another."], q: {ask: "Mateo is hot, thirsty and dizzy after playing in the heat. What do you do first?", good: "Help him sit somewhere cool and shady, and bring him water", bad: "Tell him to run one more lap to “shake it off”", yes: "Great first step. Cooling down and resting help his body recover.", no: "More running in the heat makes him lose even more water. Rest comes first."}, doc: "I'm Dr. Malik, a kidney doctor. Nephrology & Urology looks after kidneys, bladder and water balance."},
    immune: {name: "Immunology", sub: "germ defenders", col: "#5cb85c", kind: "immune-1", task: "lesson", where: "Immunology is on Floor 3: take the lift beside reception.", facts: ["Your immune system has cells that gobble up germs, cells that make antibodies, and cells that remember germs so you can fight them faster next time.", "A vaccine shows your immune system a harmless version or piece of a germ, so your body learns to recognise it and fight it quickly later.", "An allergy happens when the immune system overreacts to something that is usually harmless, like pollen."], q: {ask: "Olu asks: “Why do I sneeze every spring?” How do you explain hay fever?", good: "Your immune system overreacts to pollen, which is usually harmless. That causes the sneezing and itching", bad: "You catch a new cold every spring", yes: "Exactly. An allergy is the immune system treating something harmless as if it were a germ.", no: "Colds come from viruses. Spring sneezing every year is more likely an allergy to pollen."}, doc: "I'm Dr. Wren, a germ-defence doctor. Immunology looks after germ defenders. I work with lab scientists: a lab scientist tests samples like blood and swabs to find clues."},
    endo: {name: "Endocrinology", sub: "hormones & growing up", col: "#e57373", kind: "endo-1", task: "lesson", where: "Endocrinology is on Floor 3: take the lift beside reception.", facts: ["The pituitary gland is about the size of a pea, but it's called the master gland. It makes growth hormone, which is mostly released while you sleep.", "Insulin is a hormone made by the pancreas. It works like a key that lets sugar from food into your cells, where it's used for energy.", "Puberty is when your body starts changing from a child's body to a grown-up's body. It usually starts somewhere between 8 and 13 for girls and 9 and 15 for boys."], q: {ask: "Tess asks: “When does puberty start?” What do you tell her?", good: "Everyone has their own timing — usually somewhere between 8 and 13 for girls and 9 and 15 for boys", bad: "Everyone starts on their 12th birthday", yes: "That's right. There's a wide range, and every body has its own timing.", no: "There's no set birthday. Puberty starts at different times for different people."}, doc: "I'm Dr. Beatriz, a hormone and growth doctor. Endocrinology looks after hormones and growing up."}});   // v17: from the game's own cases (facts and decisions, with their notes)
  var TALK = {with: null, line: "", opts: [], guide: null, memo: {}, lastAsk: {}};
  var HOBBY = {kid: ["I love drawing dinosaurs.", "I'm learning to swim. I can do a whole length now!", "I play football on Saturdays.", "I'm building a robot out of boxes.",
                     "We have a dog called Biscuit. He snores.", "I collect shiny stones.", "I'm reading a book about space.", "I'm learning the recorder. It's loud!"],
               adult: ["I drive the number 12 bus.", "I teach music at the school round the corner.", "I grow tomatoes on my balcony.", "I just started a new job at the bakery.",
                       "I coach a kids' running club.", "I'm training for a long bike ride."],
               elder: ["I've lived in this town for fifty years.", "I'm teaching my grandson to play chess.", "I still go swimming every Tuesday.", "I knit hats for the new babies here."]};
  var hobbyUsed = {kid: 0, adult: 0, elder: 0};
  function hobbyFor(n){ if(!n.hobby){ var g = n.age >= 65 ? "elder" : n.age >= 18 ? "adult" : "kid", L = HOBBY[g]; n.hobby = L[hobbyUsed[g]++ % L.length]; } return n.hobby; }
  function trait(n){ return ["cheerful", "shy", "chatty", "curious"][(n.id || 0) % 4]; }
  function deptOfStaff(key){ return Object.keys(DEPT).filter(function(k){ return DEPT[k].doctor === key; })[0]; }
  function openTaskIn(k){ return tasks.filter(function(t){ return !t.done && t.dept === k; })[0]; }
  function anyOpenTask(){ return tasks.filter(function(t){ return !t.done; })[0]; }
  function firstTime(n, key){ var id = (n.id || n.name) + ":" + key; if(TALK.memo[id]) return false; TALK.memo[id] = 1; return true; }
  function doneFor(k){ return tasks.filter(function(t){ return t.done && t.byPlayer && t.dept === k; }); }
  function setGuide(x, z, label){ TALK.guide = {x: x, z: z, label: label}; }
  function guideTo(k){ var d = DEPT[k], p = N[d.inside]; setGuide(p[0], p[1], INFO[k].name); }
  function guideTask(t){ var it = interactables.filter(function(i){ return i.task === t; })[0]; if(!it) return; if(floorOf(it.x) !== floorOf(playerPos.x)){ dirGuide(t.dept); return; } setGuide(it.x, it.z, t.name + "'s " + INFO[t.dept].task); }
  function helpTaskOpt(t){ return {label: "Show me where to help " + t.name, run: function(){ guideTask(t); return {line: "Follow the arrow to " + t.name + " in " + INFO[t.dept].name + ". Stand by the glowing ring and press Space/Enter or tap.", opts: []}; }}; }
  // what each kind of person says, from what they are doing now
  function convo(n){
    var k = n.key;
    if(k === "kofi") return kofiTalk();
    if(k === "nurse1" || k === "nurse2") return nurseTalk(n);
    if(k === "sam") return samTalk();
    if(n.kind === "staff" || k === "ada") return doctorTalk(n);
    if(n.kind === "companion") return companionTalk(n);
    return patientTalk(n);
  }
  function kofiTalk(){
    var reg = patients().filter(function(p){ return p.state === "registering"; })[0];
    var open = tasks.filter(function(t){ return !t.done; });
    var line = reg ? "One moment, I'm just checking " + reg.first + " in. … There! How can I help, " + doc() + "?" : (firstTime(staff.kofi, "hi") ? "Hello, " + doc() + "! I'm Nurse Kofi. I check patients in here and help everyone find their way." : "Hello again! What can I do for you?");
    var walk = GOAL.on && floorOf(playerPos.x) === 0 ? [{label: "Walk me to Zoe", run: function(){ TALK.pending = {fn: kofiLead}; return {line: "Of course! Follow me.", opts: []}; }}] : [];   // v20
    return {line: line, opts: walk.concat([
      {label: "How do appointments work?", run: function(){ return {line: "Patients check in with me, then sit in the waiting area. When a room and its doctor are free, I call their name, and Nurse Sam walks them to the room. After their visit they head home.", opts: null}; }},
      {label: "Who needs help?", run: function(){ return open.length ? {line: open.map(function(t){ return t.name + " (" + INFO[t.dept].task + ", " + INFO[t.dept].name + ")"; }).join("; ") + ".", opts: open.slice(0, 2).map(helpTaskOpt)}
        : {line: "Nobody needs a hand right now. Every department has a practice station: the ECG machine, the X-ray viewer, the peak flow station and the tooth model.", opts: null}; }},
      {label: "Where is…?", run: function(){ return {line: "Which department are you looking for? (There are 12: the directory by the entrance lists them all.)", opts: [0, 1, 2].map(function(f){ return {label: FLOOR_NAMES[f], run: function(){ return {line: "On the " + FLOOR_NAMES[f] + ":", opts: Object.keys(INFO).filter(function(dk){ return DEPT[dk] && DEPT[dk].floor === f; }).map(function(dk){ return {label: INFO[dk].name, run: function(){ dirGuide(dk); return {line: INFO[dk].where + " Follow the arrow!", opts: []}; }}; })}; }}; })}; }}])};
  }
  function nurseTalk(n){                              // v17: the nurse at an upper floor's station
    var f = n.floorDesk, here = Object.keys(DEPT).filter(function(k){ return DEPT[k].floor === f; }), open = tasks.filter(function(t){ return !t.done && DEPT[t.dept].floor === f; });
    return {line: firstTime(n, "hi") ? "Welcome to " + FLOOR_NAMES[f] + "! I'm " + n.name + ". I look after this floor's patients and call them when their doctor is ready." : "Hello again! How can I help?", opts: [
      {label: "What's on this floor?", run: function(){ return {line: here.map(function(k){ return INFO[k].name + " (" + INFO[k].sub + ")"; }).join("; ") + ". Each one has three lessons.", opts: here.map(function(k){ return {label: "Show me " + INFO[k].name, run: function(){ dirGuide(k); return {line: "Follow the arrow!", opts: []}; }}; })}; }},
      {label: "Who needs help up here?", run: function(){ return open.length ? {line: open.map(function(t){ return t.name + " (" + INFO[t.dept].name + ")"; }).join("; ") + ".", opts: open.slice(0, 2).map(helpTaskOpt)} : {line: "Nobody right now. Every room has a lesson station you can practise at.", opts: null}; }},
      {label: "How do I get around?", run: function(){ return {line: "The lift is just behind me, on the right wall. The directory board and the hospital button at the top of the screen show all 12 departments.", opts: null}; }}]};
  }
  function samTalk(){
    var s = staff.sam, done = tasks.filter(function(t){ return t.done && t.byPlayer; }), last = done[done.length - 1];
    var line = s.escort ? "I'm off to meet " + s.escort.first + " at " + INFO[s.escort.dept].name + ". Walk with me!" : s.chat ? "Just catching up with Kofi about the appointments!"
      : last && firstTime(s, "praise" + last.id) ? "I saw you help " + last.name + ". That was great work!" : "Hi! I'm Nurse Sam.";
    var factI = (TALK.memo.samFact = ((TALK.memo.samFact || 0) + 1)) - 1, keys = Object.keys(INFO), fk = keys[factI % 4];
    return {line: line, opts: [
      {label: "What does a nurse do?", run: function(){ return {line: "Nurses look after patients: we check how they're feeling, explain what will happen next and help the doctors. Today I'm walking patients from the waiting area to their rooms.", opts: null}; }},
      {label: "Teach me something", run: function(){ return {line: INFO[fk].facts[Math.floor(factI / 4) % 3] + " (That's from " + INFO[fk].name + ".)", opts: null}; }},
      {label: "Give me a job", run: function(){ var t = anyOpenTask(); if(t){ guideTask(t); return {line: t.name + " needs a hand with their " + INFO[t.dept].task + " in " + INFO[t.dept].name + ". Follow the arrow!", opts: []}; }
        return {line: "No patient needs help this minute. Why not try a practice station? The peak flow station in Respiratory is fun.", opts: [{label: "Show me the way to Respiratory", run: function(){ guideTo("resp"); return {line: "Follow the arrow! The peak flow station is on the back wall.", opts: []}; }}]}; }}]};
  }
  function doctorTalk(n){
    var key = n.key, k = deptOfStaff(key), I = INFO[k], D = DEPT[k], cur = D.current, t = openTaskIn(k), praise = doneFor(k);
    var thanks = praise.length && firstTime(n, "praise" + praise[praise.length - 1].id) ? "Thank you for helping " + praise[praise.length - 1].name + "! You followed every step. " : "", line;
    if(cur && cur.state === "care") line = t ? "I'm with " + cur.first + ". Could you help with " + (cur.age < 13 ? "their" : "the") + " " + taskWords(t) + "?" : "I'm looking after " + cur.first + " right now. Come and watch!";
    else if(cur) line = cur.first + " is on the way to me, so I'm getting the room ready.";
    else line = thanks ? "" : firstTime(n, "hi") ? "Welcome to " + I.name + "!" : "Hello again! Ready for some more " + I.name + "?";
    line = (thanks + line).trim();
    var opts = [
      {label: "What do you do?", run: function(){ return {line: I.doc, opts: null}; }},
      {label: "Show me your lessons", run: function(){ TALK.pending = {chooser: k}; return {line: "We have three lessons here. Pick one!", opts: []}; }},
      {label: "Any patients for me?", run: function(){ return t ? {line: "Yes! " + t.name + " needs a hand with their " + I.task + ".", opts: [helpTaskOpt(t)]} : {line: "Not right now. The practice station is a great way to get ready for the next one.", opts: null}; }}];
    if(t && cur && cur.state === "care") opts.unshift({label: "Help " + t.name + " now", run: function(){ TALK.pending = {task: t}; return {line: "Wonderful. Let's begin!", opts: []}; }});
    return {line: line, opts: opts};
  }
  function patientQ(n){
    var I = INFO[n.dept], good = (n.id % 2) === 0;
    var a = {label: good ? I.q.good : I.q.bad, ok: good}, b = {label: good ? I.q.bad : I.q.good, ok: !good};
    function answer(o){ return function(){ if(o.ok){ n.calm = true; return {line: I.q.yes, opts: null}; } return {line: I.q.no + " Try another answer?", opts: [a, b].map(function(x){ return {label: x.label, run: answer(x)}; })}; }; }
    return {line: (trait(n) === "shy" ? "Um… can I ask you something? " : "Can I ask you something? ") + I.q.ask, opts: [a, b].map(function(x){ return {label: x.label, run: answer(x)}; })};
  }
  function patientTalk(n){
    var I = INFO[n.dept], tr = trait(n), doc = staff[DEPT[n.dept].doctor];
    var line, opts = [];
    var why = {label: "Why are you here today?", run: function(){ return {line: n.reason.charAt(0) === "“" ? n.reason : (n.age >= 18 ? "I'm here for " + n.reason.charAt(0).toLowerCase() + n.reason.slice(1) : n.reason), opts: null}; }};
    var me = {label: "Tell me about you", run: function(){ return {line: hobbyFor(n), opts: null}; }};
    var ask = {label: "Any questions about your visit?", run: function(){ return patientQ(n); }};
    if(n.state === "arriving" || n.state === "registering"){ line = n.inQueue && n.state === "arriving" ? "Hi! I'm waiting to check in with Nurse Kofi." : "I'm just checking in!"; opts = [why]; }
    else if(n.state === "toSeat"){ line = "Hello! I'm finding somewhere to wait."; opts = [why, me]; }
    else if(n.state === "waiting"){
      line = n.calm ? "Thanks again. I feel much better about it now!" : tr === "shy" ? "Oh, hello. I'm a little nervous…" : tr === "chatty" ? "Hello! I'm waiting for " + I.name + ". Do you work here? You look like a doctor!" : tr === "curious" ? "Hi! Is " + doc.name + " nice? I'm seeing them soon." : "Hello! I'm waiting to see " + doc.name + ".";
      opts = [why, me, ask]; }
    else if(n.state === "called") { line = n.age < 13 ? "That's me! I'm off to " + I.name + "!" : "That's my name! Off to " + I.name + "."; opts = [why]; }
    else if(n.state === "care"){
      line = n.task && !n.task.done ? doc.name + " is looking after me. Can you help with my " + I.task + "?" : doc.name + " is looking after me. " + (tr === "shy" ? "It's going okay." : "Everyone's so friendly!");
      if(n.task && !n.task.done) opts.push({label: "Help with the " + I.task, run: function(){ TALK.pending = {task: n.task}; return {line: "Yes please!", opts: []}; }});
      opts.push({label: "How are you feeling?", run: function(){ return {line: n.calm ? "Much calmer, thanks to you." : tr === "shy" ? "A bit nervous, but okay." : "Good! It's interesting in here.", opts: null}; }}); }
    else if(n.state === "departing"){
      line = n.task && n.task.byPlayer ? "Thank you for helping me today!" : "All done! " + doc.name + " was really kind.";
      opts = [{label: "What did you learn?", run: function(){ return {line: I.facts[(n.id || 0) % 3], opts: null}; }}, me]; }
    else { line = "Hello!"; opts = [why]; }
    return {line: line, opts: opts};
  }
  function companionTalk(n){
    var L = n.leader, rel = (n.role || "family").toLowerCase(), I = L ? INFO[L.dept] : null;
    if(!L) return {line: "We're all done, thank you! Heading home now.", opts: [{label: "How did it go?", run: function(){ return {line: "Really well. Everyone was so kind!", opts: []}; }}]};
    var line = rel === "partner" ? "I'm here with " + L.first + ", my partner." : rel === "carer" ? "I'm " + L.first + "'s carer. I came along today." : "I'm " + L.first + "'s " + rel + ".";
    var how = {label: "How is " + L.first + " doing?", run: function(){ var s = L.state;
      return {line: s === "care" ? L.first + " is with " + staff[DEPT[L.dept].doctor].name + " right now. I'm staying close." : s === "departing" ? "All done! " + L.first + " did really well." : s === "called" ? "That was " + L.first + "'s name! Off we go." : L.calm ? L.first + " feels much better since you talked." : L.first + " is a little nervous, but we're fine waiting.", opts: null}; }};
    var q = {label: "Do you have a question?", run: function(){
      var Q = {cardio: ["Is an ECG safe for children?", "Yes: the stickers only feel the heart's tiny electrical signals. No shocks!", "It gives the heart a little exercise", "Ah, the stickers just listen. That's reassuring!", "Hmm, I thought the stickers just listened…"],
               ortho: ["Will the X-ray hurt?", "No: X-rays are quick and painless. You just hold still.", "A little, like a pinch", "Quick and painless. I'll tell " + L.first + "!", "Are you sure? I heard they're painless…"],
               resp: ["Why does the meter need three tries?", "The highest of three good tries is the reading for today", "So the lungs get tired", "The best of three. That makes sense!", "Tired? I don't think that's it…"],
               dental: ["Should my child floss too?", "Yes: floss once a day to clean between the teeth, where a brush can't reach", "No, brushing reaches everywhere", "Once a day. We'll start tonight!", "Hmm, can a brush really reach between the teeth?"],
               ent: ["Sam keeps tilting his head, saying everything sounds “far away.” How do you help him feel at ease while he waits?", "Talk a little louder and face him so he can see your mouth", "Tell him it's probably nothing", "Practical and kind — it makes talking easier for him right now.", "He really is hearing less well right now. Saying so is more reassuring than brushing it off."],
               optic: ["Mia seems a little embarrassed about needing an eye test. How do you help her feel okay about it?", "Tell her that lots of kids need glasses — it's really common", "Don't mention glasses until the eye doctor confirms it", "True and reassuring. Nearsightedness is common, especially in school-age kids and teens.", "Fair, but a heads-up can help her feel less caught off guard."],
               derm: ["You're about to help clean Omar's cut. What do you do first?", "Clean your hands, then put on gloves", "Start straight away — it's only a small cut", "Exactly. Health workers clean their hands and wear gloves to keep germs away from wounds — and clean their hands again after taking gloves off.", "Even small cuts deserve clean hands. Germs from hands can get into a wound."],
               neuro: ["Kenji asks: “Will the EEG hurt? Will it shock me?” What do you say?", "No — the sensors just listen to your brain's signals. There are no shocks and it doesn't hurt. You'll need to keep still", "It might zap you a little", "Honest and calming. The sticky paste can feel a bit odd, but it doesn't hurt.", "Not true! An EEG only records signals. It never sends shocks."],
               gastro: ["Leo says his tummy hurts, but he's still cracking jokes. How do you work out how worried to be?", "Ask him to point to exactly where it hurts", "Assume it's nothing because he's still joking", "Smart — where it hurts matters. A pain that moves to the lower right side would need the doctor right away.", "Kids in real pain don't always act like it — it's worth checking a bit more."],
               kidney: ["Aisha asks what's wrong. How do you explain?", "Germs called bacteria got into your urinary tract. Medicine called antibiotics can treat it", "It happened because you did something wrong", "Clear and true. Aisha will keep taking it for the full course Dr. Ada prescribed, even after she feels better.", "A UTI isn't anyone's fault. Bacteria cause it."],
               immune: ["Jonah has a fever too. His mum asks: “Is a fever bad?” What do you say?", "A fever usually means the body is fighting an infection. It's one way the immune system works", "A fever means something is very wrong", "That's right. Rest and drinks help, and a grown-up keeps an eye on how he's doing.", "Usually a fever is a sign the body is fighting an infection — the immune system at work."],
               endo: ["Eli asks: “Will I always be the shortest?” What do you tell him?", "Kids grow at their own pace. What matters is steady growth along your own line — and we'll keep checking", "Yes, forever", "Honest and reassuring. Eli's chart shows healthy, steady growth.", "Nobody can promise that. Kids grow at different times and speeds."]}[L.dept];
      var flip = (n.id % 2) === 1, A = {label: flip ? Q[2] : Q[1], ok: !flip}, B = {label: flip ? Q[1] : Q[2], ok: flip};
      function ans(o){ return function(){ return o.ok ? {line: Q[3], opts: null} : {line: Q[4] + " Try again?", opts: [A, B].map(function(x){ return {label: x.label, run: ans(x)}; })}; }; }
      return {line: Q[0], opts: [A, B].map(function(x){ return {label: x.label, run: ans(x)}; })}; }};
    return {line: line, opts: L.state === "departing" ? [how] : [how, q]};
  }
  // which person is close enough to talk to (the nearest one in front of you wins)
  function talkables(){
    var list = people.filter(function(n){ return n.state !== "gone"; }).map(function(n){ return {n: n, x: n.x, z: n.z, r: n.talkR || 1.9}; });
    if(!staff.kofi.away) list.push({n: staff.kofi, x: 4.6, z: 9.25, r: 2.6});   // v20: not while he is out walking
    list.push({n: staff.ada, x: roamer.group.position.x, z: roamer.group.position.z, r: 1.9});
    return list;
  }
  function nearPerson(){
    var best = null, bd = Infinity;
    talkables().forEach(function(c){ var d = Math.hypot(playerPos.x - c.x, playerPos.z - c.z); if(d < c.r && d < bd){ bd = d; best = c; } });
    return best ? {n: best.n, d: bd, x: best.x, z: best.z} : null;
  }
  function personAt(sx, sy, w, h){                    // a tap on the screen: who is under it (nearest to the camera wins)
    var best = null, bd = Infinity, v = new T.Vector3();
    talkables().forEach(function(c){ var top = c.n.p ? c.n.p.top : 1.8; v.set(c.x, top*0.65, c.z).project(camera);
      if(v.z > 1) return; var px = (v.x + 1)/2*w, py = (1 - v.y)/2*h, dist = Math.hypot(camera.position.x - c.x, camera.position.z - c.z);
      var rad = Math.max(28, 150/Math.max(1, dist)); if(Math.hypot(px - sx, py - sy) < rad && dist < bd){ bd = dist; best = c; } });
    return best;
  }
  function who(n){ return n.label === "Mum" || n.label === "Dad" || n.kind === "companion" ? n.name.charAt(0).toUpperCase() + n.name.slice(1) : n.name; }
  function roleOf(n){ return n.key === "kofi" ? "Reception" : n.key === "sam" || n.key === "nurse1" || n.key === "nurse2" ? "Nurse" : n.kind === "staff" || n.key === "ada" ? "Doctor · " + INFO[deptOfStaff(n.key)].name : n.kind === "companion" ? "Family" : "Patient · " + INFO[n.dept].name; }
  function talkOpen(n, c0, anchor){                   // v20: c0 = a set conversation (Kofi's welcome); anchor = it ends when you walk 6 m from there
    var c = c0 || convo(n); TALK.with = n; TALK.line = c.line; TALK.opts = c.opts || []; TALK.base = c; TALK.hist = 0; TALK.anchor = anchor || null;
    if(n.p && !n.path.length && n.state !== "care" && !n.seated){ n.yaw = Math.atan2(playerPos.x - n.x, playerPos.z - n.z); }
    say(n, c.line.length > 44 ? "💬" : c.line, 3);
    AUDIO.sfx("pop"); renderTalk();
  }
  function talkPick(i){
    var o = TALK.opts[i]; if(!o) return;
    var r = o.run(); TALK.line = r.line; TALK.opts = r.opts === null ? (TALK.base.opts || []).filter(function(x){ return x !== o; }) : r.opts; TALK.hist++;
    log.push({t: +now.toFixed(1), who: TALK.with.label || TALK.with.name, text: r.line});
    renderTalk();
    if(TALK.pending){ var pend = TALK.pending; TALK.pending = null; setTimeout(function(){ talkClose(); if(pend.fn) pend.fn(); else if(pend.task) openTask(pend.task); else if(pend.chooser) LESSON.chooser(pend.chooser); else openPractice(pend.practice); }, 450); }
  }
  function talkClose(){ if(TALK.with) SPEAK.stop(); TALK.with = null; TALK.opts = []; TALK.anchor = null; el.talk.style.display = "none"; }
  function renderTalk(){
    var n = TALK.with; if(!n){ el.talk.style.display = "none"; return; }
    el.talk.style.display = "block";
    el.talkWho.innerHTML = "";
    var b = document.createElement("b"); b.textContent = who(n); el.talkWho.appendChild(b);
    var r = document.createElement("span"); r.className = "talkrole"; r.textContent = roleOf(n); el.talkWho.appendChild(r);
    var sayIt = who(n) + " says: " + TALK.line + (TALK.opts.length ? " You can say: " + TALK.opts.slice(0, 4).map(function(o){ return o.label; }).join("; ").replace(/([^.?!\u2026])$/, "$1.") : "");   // v19
    if(SPEAK.can){ var sp = document.createElement("button"); sp.className = "talksay"; sp.type = "button"; sp.setAttribute("aria-label", "Read this out loud"); sp.innerHTML = "&#128266;"; bindBtn(sp, function(){ SPEAK.say(sayIt, true); }); el.talkWho.appendChild(sp); }
    el.talkLine.textContent = TALK.line; SPEAK.say(sayIt);
    el.talkOpts.innerHTML = "";
    TALK.opts.slice(0, 4).forEach(function(o, i){ var btn = document.createElement("button"); btn.className = "btn talkopt"; btn.textContent = (i + 1) + ". " + o.label; btn.setAttribute("data-i", i); bindBtn(btn, function(){ talkPick(i); }); el.talkOpts.appendChild(btn); });
    var bye = document.createElement("button"); bye.className = "btn talkopt bye"; bye.textContent = "Bye!"; bindBtn(bye, talkClose); el.talkOpts.appendChild(bye);
  }
  function talkStep(dt){
    var n = TALK.with;
    if(n){ var p = n.key === "ada" ? roamer.group.position : n.key === "kofi" ? {x: 4.6, z: 9.25} : n;
      if(TALK.anchor){ if(Math.hypot(playerPos.x - TALK.anchor.x, playerPos.z - TALK.anchor.z) > 6 || floorOf(playerPos.x) !== 0){ talkClose(); subtitle("💬 Off you go! Follow the yellow arrow to Zoe."); } }   // v20: walking off = "by myself"
      else if(Math.hypot(playerPos.x - p.x, playerPos.z - p.z) > (n.key === "kofi" ? 3.4 : 3.2) || n.state === "gone"){ talkClose(); subtitle("💬 Chat ended — you walked away."); }
      else if(n.p && !n.path.length && n.state !== "care" && !n.seated) n.yaw = Math.atan2(playerPos.x - n.x, playerPos.z - n.z); }
    if(TALK.guide && Math.hypot(playerPos.x - TALK.guide.x, playerPos.z - TALK.guide.z) < 1.6){ subtitle("📍 You found " + TALK.guide.label + "!"); TALK.guide = null; }
    // the ring under whoever you could talk to
    var np = TALK.with ? null : nearPerson(), tgt = TALK.with ? TALK.with : np && np.n, m = talkRing.material;
    var pos = tgt ? (tgt.key === "ada" ? roamer.group.position : tgt.key === "kofi" ? {x: 4.6, z: 9.25} : tgt) : null;
    if(pos){ talkRing.position.set(pos.x, 0.025, pos.z); }
    m.opacity += ((pos && !nearTarget() ? 0.8 : 0) - m.opacity) * Math.min(1, dt*8); talkRing.visible = m.opacity > 0.03;
    guideMark.visible = !!TALK.guide; if(TALK.guide){ guideMark.position.set(TALK.guide.x, 1.6 + (REDUCED ? 0 : Math.sin(now*4)*0.12), TALK.guide.z); guideMark.rotation.y += REDUCED ? 0 : dt*2; }
    if(WALK.state === "lead"){ guideMark.visible = true; guideMark.position.set(staff.kofi.x, 2.5 + (REDUCED ? 0 : Math.sin(now*4)*0.1), staff.kofi.z); }   // v20: follow Kofi
  }
  var talkRing = null, guideMark = null;
  function buildTalkMarks(){
    talkRing = new T.Mesh(new T.RingGeometry(0.42, 0.56, 32), new T.MeshBasicMaterial({color: "#14b8a6", transparent: true, opacity: 0, depthWrite: false}));
    talkRing.rotation.x = -Math.PI/2; talkRing.renderOrder = 2; talkRing.visible = false; scene.add(talkRing); talkRing.userData.keep = true;
    guideMark = new T.Mesh(new T.ConeGeometry(0.22, 0.5, 4), new T.MeshBasicMaterial({color: "#ffc94a"}));
    guideMark.rotation.x = Math.PI; guideMark.visible = false; scene.add(guideMark); guideMark.userData.keep = true;
  }

  // v18: a walking path for the player (tap to walk). A straight line if nothing is in the way; otherwise along the
  // walking network on this floor (never the lift, never out of the entrance), with needless corners left out.
  function clearLine(ax, az, bx, bz, r){
    var L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L/0.15));
    for(var i = 0; i <= n; i++){ var f = i/n; if(blockedStatic(ax + (bx - ax)*f, az + (bz - az)*f, r)) return false; }
    return true;
  }
  function pathFor(ax, az, bx, bz){
    var R = 0.29;
    if(clearLine(ax, az, bx, bz, R)) return [{x: bx, z: bz}];
    var f = floorOf(ax), keys = Object.keys(N).filter(function(k){ return floorOf(N[k][0]) === f && N[k][1] < 9.6; });
    var near = function(x, z){ return keys.filter(function(k){ return clearLine(x, z, N[k][0], N[k][1], R) || clearLine(x, z, N[k][0], N[k][1], 0.22); })
      .sort(function(a, b){ return Math.hypot(N[a][0] - x, N[a][1] - z) - Math.hypot(N[b][0] - x, N[b][1] - z); }).slice(0, 4); };
    var S = near(ax, az), G = near(bx, bz), best = null, bc = Infinity;
    S.forEach(function(s){ G.forEach(function(g){
      var r = route(s, g); if(r[0] !== s) return;
      var c = Math.hypot(N[s][0] - ax, N[s][1] - az) + Math.hypot(N[g][0] - bx, N[g][1] - bz), bad = false;
      for(var i = 1; i < r.length; i++){ if(LIFTEDGE[r[i-1] + "|" + r[i]] || floorOf(N[r[i]][0]) !== f || N[r[i]][1] >= 9.6) bad = true; c += d2(r[i-1], r[i]); }
      if(!bad && c < bc){ bc = c; best = r; } }); });
    if(!best) return null;
    var pts = [{x: ax, z: az}].concat(best.map(function(k){ return {x: N[k][0], z: N[k][1]}; }), [{x: bx, z: bz}]), out = [], i = 0;
    while(i < pts.length - 1){ var j = pts.length - 1; while(j > i + 1 && !clearLine(pts[i].x, pts[i].z, pts[j].x, pts[j].z, R)) j--; out.push(pts[j]); i = j; }
    return out;
  }
  // ==================== v20: Nurse Kofi walks a new player to Zoe (LD NESv27) ====================
  // Brought over from claude/cartoon-kid-phone-v18 (there he walked you to the day's first X-ray patient) and fitted to this
  // line's first patient, Zoe. A brand-new player is greeted when they press START and offered a walk. "Yes" = Kofi leaves
  // the desk with a yellow marker over him, waits ("This way!") when you are more than 4.5 m behind, stops by Cardiology's
  // door, says what to do, and walks back. "By myself", Bye, Escape or walking 6 m away = the yellow arrow as before. It never
  // comes back by itself; while you still haven't met Zoe, Kofi's chat offers "Walk me to Zoe". Check-ins wait while he is out.
  var KHOME = {x: 4.6, z: 9.25}, WALK = {state: "off", t: 0, nag: 0, pts: null};
  function welcome(name){                             // from the first-patient goal: true if Kofi took over the greeting
    var k = staff.kofi, s0 = loadDemoSave(); if(k.away || WALK.state !== "off" || TALK.with || s0.welcomed) return false;
    s0.welcomed = true; saveDemoSave(s0);              // v22 (GPT, LD NESv28): only on a genuinely new game, not after every reload
    talkOpen(k, {line: "Hello" + (name ? ", Dr. " + name : "") + "! I'm Nurse Kofi. Welcome to Riverbend Kids' Hospital! Your first patient, Zoe, is waiting for you in Cardiology. Shall I walk you there?",
      opts: [{label: "Yes please, walk with me!", run: function(){ TALK.pending = {fn: kofiLead}; return {line: "Great! Follow me.", opts: []}; }},
             {label: "I'll find Zoe by myself", run: function(){ return {line: "Okay! Follow the yellow arrow through the red door. Come and see me if you need help.", opts: []}; }}]},
      {x: playerPos.x, z: playerPos.z});
    return true;
  }
  function kofiLead(){
    var k = staff.kofi; if(k.away || WALK.state !== "off" || typeof GOAL === "undefined" || !GOAL.on) return;
    if(floorOf(playerPos.x) !== 0){ subtitle("💬 Nurse Kofi: Zoe is on the ground floor. Follow the yellow arrow!"); return; }
    var w = N[DEPT.cardio.wait], via = pathFor(2.45, 7.35, w[0], w[1]) || route("FRONT", DEPT.cardio.wait).map(function(q){ return {x: N[q][0], z: N[q][1]}; });
    var pts = [{x: 2.45, z: 9.25}, {x: 2.45, z: 7.35}].concat(via);   // out from behind the counter, then the way to Cardiology's door
    var gs = goalSpot(); TALK.guide = {x: gs.x, z: gs.z, label: "Zoe"};   // the arrow at Zoe again (it may point elsewhere by now)
    WALK.state = "lead"; WALK.t = 0; WALK.nag = 0; WALK.pts = pts; WALK.met = false;
    k.away = true; k.path = pts.slice(); k.then = kofiArrive; k.wait = 0; k.stuck = 0;
    say(k, "❤️ To Cardiology!", 3); subtitle("💬 Nurse Kofi: Follow me to Cardiology, the heart room!"); SPEAK.say("Follow me to Cardiology, the heart room!");
  }
  function kofiArrive(){
    var k = staff.kofi; WALK.state = "arrive"; WALK.t = 0;
    k.yaw = Math.atan2(playerPos.x - k.x, playerPos.z - k.z);
    var line = "Here we are! See the yellow circle by Zoe? Go stand there! Then " + (MOBILE ? "tap the circle" : "press Space") + " to meet her.";   // GPT (LD NESv28): simpler words
    say(k, "In you go!", 3.5); subtitle("💬 Nurse Kofi: " + line); SPEAK.say(line);
  }
  function kofiHomeward(line, bubble){                // back to the desk the way he came; bubble = a few words over his head (Vibe, LD NESv30)
    var k = staff.kofi, pts = WALK.pts || [], passed = Math.max(0, pts.length - k.path.length - (WALK.state === "lead" ? 0 : 1));
    WALK.state = "return";
    k.path = pts.slice(0, Math.min(pts.length - 1, passed)).reverse().concat([{x: KHOME.x, z: KHOME.z}]);
    k.then = function(){ k.away = false; k.yaw = Math.PI; k.x = KHOME.x; k.z = KHOME.z; WALK.state = "off"; WALK.pts = null; };
    if(line){ say(k, bubble || line, 3.5); subtitle("💬 Nurse Kofi: " + line); SPEAK.say(line); }
  }
  function kofiStep(dt){
    var k = staff.kofi, g = WALK; if(!k.away) return;
    var lead = g.state === "lead", pd = Math.hypot(playerPos.x - k.x, playerPos.z - k.z), moved = 0;
    if(pd < 3.5) g.met = true;                         // you start ~6 m from his desk: he comes your way first, then keeps you within 4.5 m
    var far = lead && (pd > (g.met ? 4.5 : 7.5) || floorOf(playerPos.x) !== 0);
    if(lead && !GOAL.on) kofiHomeward(null);
    else if(far){ k.yaw = Math.atan2(playerPos.x - k.x, playerPos.z - k.z);   // he turns to you and waits; said once each time he has to wait
      if(!g.nag){ g.nag = 1; say(k, "I'm right here! Come on over!", 3); subtitle("💬 Nurse Kofi: I'm right here! Come on over!"); }
      g.t += dt;
      if(g.t > 15 && g.nag === 1){ g.nag = 2; var ck = "I'm waiting for you! Come back to me, or follow the yellow arrow to Zoe."; subtitle("💬 Nurse Kofi: " + ck); SPEAK.say(ck); }   // one gentle check-in
      if(g.t > 45) kofiHomeward("I must get back to my desk. Follow the yellow arrow to Zoe!", "Back to my desk!"); }
    else { if(lead){ g.t = 0; if(pd < 3) g.nag = 0; } moved = walkPath(k, dt, lead ? 1.9 : 1.6); if(moved > 0 && k.path.length) k.yaw = Math.atan2(k.path[0].x - k.x, k.path[0].z - k.z); }
    if(g.state === "arrive"){ g.t += dt;
      if(!GOAL.on || !TALK.guide || TALK.guide.label !== "Zoe") kofiHomeward("You found Zoe! Great job, " + (playerName ? "Dr. " + playerName : "Doctor") + "! I'll be at the front desk if you need me.", "Great job!");   // you found Zoe (or the goal is over)
      else if(g.t > 25 || pd > 9) kofiHomeward("I must get back to my desk. You can do it!", "You can do it!"); }
    var grp = k.group; grp.position.x = k.x; grp.position.z = k.z; grp.rotation.y += angDiff(grp.rotation.y, k.yaw) * (REDUCED ? 1 : ease(8, dt));
    if(!REDUCED){ if(moved > 0){ k.stride += moved*3.1; walkAnimPerson(receptionist, k.stride, 1); }
      else { ["legL", "legR", "armL", "armR"].forEach(function(q){ receptionist[q].rotation.x *= 0.8; }); grp.position.y *= 0.8; } }
    if(!k.away){ grp.position.set(KHOME.x, 0, KHOME.z); grp.rotation.y = Math.PI; ["legL", "legR", "armL", "armR"].forEach(function(q){ receptionist[q].rotation.x = 0; }); }
    receptionist.tag.position.set(grp.position.x, 2.12, grp.position.z - 0.25); receptionist.blob.position.set(grp.position.x, 0.02, grp.position.z);
  }

  var api = {
    init: init, pathFor: pathFor,
    welcome: welcome, kofiLead: kofiLead,              // v20
    kofiState: function(){ var k = staff.kofi; return {state: WALK.state, away: !!k.away, x: +k.x.toFixed(2), z: +k.z.toFixed(2), path: k.path.length, solid: !!k.away && blockedStatic(k.x, k.z, 0.12),
      said: log.filter(function(e){ return e.who === "Nurse Kofi"; }).map(function(e){ return e.text; }).slice(-12),
      wait: N[DEPT.cardio.wait], registering: patients().filter(function(p){ return p.state === "registering"; }).length, marker: guideMark.visible ? {x: +guideMark.position.x.toFixed(2), z: +guideMark.position.z.toFixed(2)} : null}; },
    update: function(dt){ if(!dt) return; step(Math.min(dt, 0.1)); talkStep(Math.min(dt, 0.1)); kofiStep(Math.min(dt, 0.1)); var cf = floorOf(playerPos.x); people.forEach(function(n){ n.p.group.visible = floorOf(n.x) === cf && !n.stageHidden && !n.stageOut; }); },
    // v18: a lesson staged in a room: where the bed is, and hiding (not removing) whoever is in that room meanwhile
    staffSay: function(key, text, secs){ var s2 = staff[key]; if(s2) say(s2, text, secs || 3.5); },
    stageSpot: function(k){ var D = DEPT[k]; if(!D || !D.bed) return null; return {bed: D.bed, seatY: D.seatY, rect: D.rect, floor: D.floor || 0, busy: !!(D.current && (D.current.state === "care" || D.current.state === "called"))}; },
    stageDoc: function(k, x, z, ry){                   // v23: the department's doctor stands by the bed for a lesson in the room; returns "put back"
      var dr = DEPT[k] && staff[DEPT[k].doctor]; if(!dr || !dr.p) return null;
      var g = dr.p.group, was = {x: g.position.x, y: g.position.y, z: g.position.z, ry: g.rotation.y};
      dr.stageKeep = true; g.position.set(x, 0, z); g.rotation.y = ry; g.visible = true;
      var p = dr.p, lean = function(rx, rz){ back.rx = rx; back.rz = rz; leanBody(p, rx, rz); };
      var back = function(){ lean(0, 0); dr.stageOut = false; dr.stageKeep = false; g.position.set(was.x, was.y, was.z); g.rotation.y = was.ry; }; back.g = g; back.lean = lean; back.rx = back.rz = 0; back.out = function(o){ dr.stageOut = !!o; g.visible = !o; }; return back;
    },
    stageKept: function(){ return people.filter(function(n){ return n.stageKeep; }).length; },   // v23 test hook: doctors still held by a lesson in the room
    stageHide: function(rect, on){ var cf = floorOf(playerPos.x);
      people.forEach(function(n){ n.stageHidden = !!(on && rect && !n.stageKeep && n.x > rect.x1 - 0.3 && n.x < rect.x2 + 0.3 && n.z > rect.z1 - 0.3 && n.z < rect.z2 + 0.3); n.p.group.visible = (floorOf(n.x) === cf || n.stageKeep) && !n.stageHidden && !n.stageOut; });
      if(on){ talkRing.visible = false; guideMark.visible = false; } },
    talking: function(){ return !!TALK.with; }, talkingTo: function(key){ return !!(TALK.with && TALK.with.key === key); },
    talkOpen: talkOpen, talkPick: talkPick, talkClose: talkClose, nearPerson: nearPerson, personAt: personAt,
    whoName: who, roleName: roleOf, guide: function(){ return TALK.guide; },
    setGuide: function(x, z, label){ TALK.guide = x === null ? null : {x: x, z: z, label: label}; },   // v17
    deptSpot: function(k){ var D = DEPT[k]; if(!D) return null; var a = N[D.door], b = N[D.inside]; return {x: b[0], z: b[1], yaw: Math.atan2(b[0] - a[0], b[1] - a[1]), door: {x: a[0], z: a[1]}, rect: D.rect, floor: D.floor || 0}; }, hint: function(t){ subtitle("💬 " + t); SPEAK.say(t); },
    talkState: function(){ return {with: TALK.with ? who(TALK.with) : null, role: TALK.with ? roleOf(TALK.with) : null, line: TALK.line, opts: TALK.opts.map(function(o){ return o.label; }), guide: TALK.guide}; },
    talkTo: function(name){ var c = talkables().filter(function(x){ return who(x.n) === name || x.n.name === name; })[0]; if(c) talkOpen(c.n); return !!c; },
    whoCanTalk: function(){ return talkables().map(function(c){ return {name: who(c.n), role: roleOf(c.n), x: +c.x.toFixed(2), z: +c.z.toFixed(2), state: c.n.state || null}; }); },
    adaBusy: function(){ return stepAda; },
    stepAda: stepAda,
    activityDone: activityDone,
    beginTask: function(t){ tasks.forEach(function(x){ x.active = false; }); if(t) t.active = true; },
    tasks: function(){ return tasks; },
    guideTask: guideTask,                             // v19 (the Next chip)
    helped: function(){ return helped; },
    setHelped: function(h){ helped = h || 0; boardDirty = true; },
    edgeReport: function(r){                          // tests: every walking route clear of walls and furniture
      var bad = [];
      E.forEach(function(e){ if(e[0] === "OUT" || e[1] === "OUT" || e[0] === "XOUT" || e[1] === "XOUT" || LIFTEDGE[e[0] + "|" + e[1]]) return;   // (v17: the lift is a ride)
        var a = N[e[0]], b = N[e[1]], L = Math.hypot(b[0]-a[0], b[1]-a[1]);
        for(var k = 0; k <= Math.ceil(L/0.1); k++){ var t = k/Math.ceil(L/0.1), x = a[0] + (b[0]-a[0])*t, z = a[1] + (b[1]-a[1])*t;
          if((solidsAll || solids).some(function(q){ return x > q.x1 - r && x < q.x2 + r && z > q.z1 - r && z < q.z2 + r; })){ bad.push(e.join("-") + " at " + x.toFixed(2) + "," + z.toFixed(2)); break; } } });
      return bad;
    },
    inSolid: function(r){ return people.filter(function(n){ return !n.seated && !n.leaving && n.z < 9.8 && !(n.z > 9.55 && n.x > 0.3 && n.x < 2.1) && n.state !== "care" && (solidsAll || solids).some(function(q){ return n.x > q.x1 - r && n.x < q.x2 + r && n.z > q.z1 - r && n.z < q.z2 + r; }); }).map(function(n){ return n.name + "@" + n.x.toFixed(2) + "," + n.z.toFixed(2); }); },
    blocks: function(x, z, r){ return people.some(function(n){ var dn = Math.hypot(x - n.x, z - n.z); return dn < r + 0.24 && dn < Math.hypot(playerPos.x - n.x, playerPos.z - n.z) - 1e-6; }); },
    advance: function(sec){ var n = Math.round(sec*30); for(var i=0;i<n;i++){ stepAda(1/30); step(1/30); kofiStep(1/30); } },
    snapshot: function(){ return {t: +now.toFixed(1), seed: seed, cap: cap(), inside: insideCount(), arrivals: arrivals, departures: departures, helped: helped,
      queue: patients().filter(function(p){ return p.inQueue; }).length,
      people: people.map(function(n){ return {id: n.id, kind: n.kind, name: n.name, dept: n.dept || null, state: n.state, x: +n.x.toFixed(2), z: +n.z.toFixed(2), seated: !!n.seated, walking: n.path.length > 0, wheelchair: !!n.o.wheelchair, wait: +(n.wait || 0).toFixed(1), plen: n.path.length, next: n.path[0] ? [+n.path[0].x.toFixed(2), +n.path[0].z.toFixed(2)] : null, ghost: +(n.ghost || 0).toFixed(1)}; }),
      staff: {sam: {x: staff.sam.x, z: staff.sam.z, busy: !!staff.sam.busy}, ben: {x: staff.ben.x, z: staff.ben.z, busy: !!staff.ben.busy}, noor: {x: staff.noor.x, z: staff.noor.z, busy: !!staff.noor.busy}, lena: {x: staff.lena.x, z: staff.lena.z, busy: !!staff.lena.busy}, ada: {busy: !!staff.ada.busy, stay: !!staff.ada.stay, atRoom: !!staff.ada.atRoom, path: staff.ada.path.length, x: +staff.ada.x.toFixed(2), z: +staff.ada.z.toFixed(2), wait: +(staff.ada.wait||0).toFixed(1), ghost: +(staff.ada.ghost||0).toFixed(1)}},
      tasks: tasks.map(function(t){ return {name: t.name, full: t.full, kind: t.kind, done: t.done, byPlayer: !!t.byPlayer}; }),
      log: log.slice(-40), subtitle: el.subs.textContent, door: +doorOpen.toFixed(2)}; },
    nodes: function(){ return {N: N, E: E}; }
  };
  return api;
})();
var lifeTask = null;
// ==================== v16: Respiratory and Dentistry activities (show -> practise -> use it) ====================
// Content is the original game's own (Ruby and Noah in Respiratory; Amara and Tomás in Dentistry), with its sources.
// Each activity remembers where you left off (per patient, or per practice station) until it is finished.
var ACTPROG = {};
function actKey(kind){ return lifeTask ? "t" + lifeTask.id : "p-" + kind; }
function openPractice(kind){ lifeTask = null; LIFE.beginTask(null); ({ecg: openEcg, xray: openXray, breath: openBreath, teeth: openTeeth})[kind](); }
function actHead(kind, title, stepN, of){
  var who = lifeTask ? lifeTask.name : null;
  return '<h2>' + (who ? who + "'s " + title : title + " practice") + '</h2><p style="font:700 12px system-ui;color:#5d7a8c;margin:-4px 0 8px">Step ' + stepN + ' of ' + of +
    (ACTPROG[actKey(kind)] && stepN > 1 ? ' · you can stop and come back: it remembers where you were' : '') + '</p>';
}
function actFoot(src){ return '<p style="font-size:11px;color:#585858">Practice simulation, not medical advice. Sources: ' + src + ' (as in the game\'s visits).</p>'; }
function backBtn(id){ return '<button class="btn stepbtn" id="' + id + '">Back to the hospital (Esc)</button>'; }
function actDone(kind, html){
  delete ACTPROG[actKey(kind)];
  var s = loadDemoSave(); s.learned = s.learned || {}; s.learned[kind] = true; saveDemoSave(s);
  var t = lifeActivityDone(kind);
  showCard(html + (t ? '<p><b>' + t.name + ' says thank you!</b></p>' : '') + '<p style="color:#585858">You are exactly where you left off in the hospital.</p><button class="btn stepbtn" id="aClose">Back to the hospital &#9654;</button>');
  bindBtn(el.card.querySelector("#aClose"), hideCard);
}
