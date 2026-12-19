// ---------- state ----------
var scene, camera, renderer, canvas;
var player, playerPos = new T.Vector3(0, 0, 5.2), playerYaw = Math.PI;
var receptionist, roamer, roamerT = 0, roamerPrev = {x:-6, z:2};
var keys = {}, joy = {x:0, y:0, id:null};
var camMode = "high", camYaw = 0, zoom = 1;   // camYaw 0 = camera behind player (+z), looking toward the rooms (-z)
// v13: what the camera actually shows eases toward the targets above (no popping), and snaps whenever easing would
// put a wall between the player and the camera.
var camYawView = 0, camPos = null, camLook = null, camSnap = true;
var viewP = {pitch: 0.6, dist: 7.0, side: -0.9, zoom: 1};   // v14 (from A): what the camera shows eases toward the mode/zoom asked for
var rotHold = 0, roamerOff = 0, speedNow = 0, stride = 0, targetYaw = Math.PI, roamerYaw = 0, roamerStride = 0, roamerD = 0;
function angDiff(a, b){ var d = (b - a) % (Math.PI*2); if(d > Math.PI) d -= Math.PI*2; if(d < -Math.PI) d += Math.PI*2; return d; }
function ease(rate, dt){ return 1 - Math.exp(-rate*dt); }
var interactables = [
  {id:"ecg", x:-4.5, z:-6.2, range:1.7, label:"Cardiology lessons (ECG machine)", replayLabel:"Cardiology lessons (ECG machine)"},
  {id:"xray", x:4.5, z:-6.2, range:1.7, label:"Orthopedics lessons (X-ray viewer)", replayLabel:"Orthopedics lessons (X-ray viewer)"},
  {id:"breath", x:-10.6, z:4.45, range:1.6, label:"Respiratory lessons (peak flow station)"},   // v16
  {id:"teeth", x:10.3, z:1.3, range:1.6, label:"Dentistry lessons (tooth model)"},            // v16
  {id:"dir", x:-0.1, z:9.0, range:1.3, label:"Hospital directory"}                            // v17
];
var activityDone = false;
var fpsOn = false, mapOn = false, frames=0, fpsT=0, fpsVal=0;

var SAVE_KEY = "littleDoctors.cartoonDemo.v1";   // separate from the NES demo and from the main game
var NO_TUNE = /[?&]fixedres\b/.test(location.search);   // ?fixedres keeps full resolution (screenshots)
var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Beta (LD BETA v1): a save that can't be read (damaged, or not an object) no longer stops the game from starting, and it is
// copied once to littleDoctors.cartoonDemo.v1.unreadable before anything new is written over it, so it can still be recovered.
function readableSave(raw){ try{ var o = JSON.parse(raw); return !!o && typeof o === "object" && !Array.isArray(o) ? o : null; }catch(e){ return null; } }
function loadDemoSave(){ try{ var raw = localStorage.getItem(SAVE_KEY); return raw === null ? {} : (readableSave(raw) || {}); }catch(e){ return {}; } }
function saveDemoSave(s){ try{ var old = localStorage.getItem(SAVE_KEY);
  if(old !== null && !readableSave(old) && localStorage.getItem(SAVE_KEY + ".unreadable") === null) localStorage.setItem(SAVE_KEY + ".unreadable", old);
  localStorage.setItem(SAVE_KEY, JSON.stringify(s)); return true; }catch(e){ return false; } }
function clamp(v,a,b){ return Math.max(a, Math.min(b, v)); }

