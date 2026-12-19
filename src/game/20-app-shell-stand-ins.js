  // ---------- small stand-ins for the game's app shell (no credit ledger, no read-aloud: the cartoon demo keeps its own progress) ----------
  var canSpeak = SPEAK.can, TEST_HOOKS = null, viewGeneration = 0, currentStepView = null, activeCase = null, flowIndex = 0, evN = 0;
  var Sound = {tap: function(){ AUDIO.sfx("pop"); }, good: function(){ AUDIO.sfx("success"); }, boing: function(){ AUDIO.sfx("beep"); }, giggle: function(){ AUDIO.sfx("pop"); },
    heartbeat: function(n, bpm){ AUDIO.heart(n, bpm); }, gurgle: function(){ AUDIO.sfx("pop"); }, whoosh: function(){ AUDIO.sfx("door"); }, beep: function(){ AUDIO.sfx("beep"); }};
  function narrate(t){ SPEAK.say(t); } function stopSpeech(){ SPEAK.stop(); }      // v18: read-aloud is back
  function sayBtn(text){ return canSpeak ? '<button class="say" type="button" data-say="' + esc(text) + '" aria-label="Read this out loud">&#128266;</button>' : ""; }
  function creditShownStep(){} function finishPractice(){}
  function viewToken(){ return viewGeneration; }
  function answerEventId(){ return ++evN; }
  function deliverAnswer(ev, q){ var o = q.options[ev.option]; return {good: isGoodOption(o, ev.option)}; }
  function afterStepRender(){ var h = host.querySelector("h3"); if(h){ h.setAttribute("tabindex", "-1"); try{ h.focus({preventScroll: true}); }catch(e){} } host.scrollTop = 0; box.scrollTop = 0; var cd = box.querySelector(".lsn-card"); if(cd) cd.scrollTop = 0; }

var MENTORS = {
  Nurse:"Nurse Kofi", Doctor:"Dr. Ada", Radiographer:"Radiographer Jun", Physiotherapist:"Physio Maya",
  Audiologist:"Audiologist Ravi", "Lab scientist":"Lab scientist Bea", Surgeon:"Dr. Ada", Dietitian:"Dietitian Omari",
  Dentist:"Dr. Lena", Optometrist:"Optometrist Ines", "EEG technician":"EEG technician Sol"
};
var GIGGLES = ["Hee hee, that tickles!", "Nope, not there!", "That part feels fine!", "Boop! Try again!", "Ha! That's not it!"];
function esc(s){
  return String(s).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
}
var DEFAULT_LOOK = {skin:"#f3c9a0", shade:"#e9b88c", hair:"#6b4226", hairStyle:"short", shirt:"#9bd6c9"};
var MOUTHS = {
  worried:"M53 39 Q60 34 67 39",
  ok:"M54 38 Q60 40 66 38",
  happy:"M53 37 Q60 43 67 37"
};
var ACCESSORIES = {
  cast:'<rect x="17" y="80" width="24" height="28" rx="8" fill="#ffffff" stroke="#cfd8dc" stroke-width="1.5"/>' +
       '<path d="M21 89 q4 -5 9 0" stroke="#e85f41" stroke-width="1.6" fill="none"/>' +
       '<path d="M23 99 q5 5 11 0" stroke="#1fa38a" stroke-width="1.6" fill="none"/>',
  kneeBandage:'<rect x="42" y="154" width="16" height="11" rx="3" fill="#f6a6c1"/>' +
       '<circle cx="47" cy="159.5" r="1.2" fill="#fff"/><circle cx="53" cy="159.5" r="1.2" fill="#fff"/>',
  glasses:'<circle cx="52" cy="29" r="6.5" fill="none" stroke="#2b2b2b" stroke-width="2"/>' +
       '<circle cx="68" cy="29" r="6.5" fill="none" stroke="#2b2b2b" stroke-width="2"/>' +
       '<path d="M58.5 29 L61.5 29" stroke="#2b2b2b" stroke-width="2"/>',
  heartSticker:'<path d="M60 90 C51 83 49 75 54 73 C57 72 60 75 60 76 C60 75 63 72 66 73 C71 75 69 83 60 90 Z" fill="#e85f41"/>',
  ankleWrap:'<rect x="40" y="170" width="20" height="14" rx="4" fill="#ffffff" stroke="#cfd8dc" stroke-width="1.5"/>' +
       '<path d="M41 175 L59 179 M41 180 L59 184" stroke="#ffb347" stroke-width="1.5"/>',
  chinBandage:'<rect x="53" y="42" width="14" height="7" rx="3" fill="#fff7e8" stroke="#e8a829" stroke-width="1"/>',
  sunHat:'<ellipse cx="60" cy="12" rx="32" ry="6" fill="#ffd166" stroke="#e8a829" stroke-width="1"/>' +
       '<path d="M44 12 Q46 -6 60 -4 Q74 -6 76 12 Z" fill="#ffd166" stroke="#e8a829" stroke-width="1"/>' +
       '<rect x="44" y="8" width="32" height="4" fill="#e85f41"/>',
  headphones:'<path d="M38 30 Q38 2 60 2 Q82 2 82 30" stroke="#2e4f7a" stroke-width="4" fill="none"/>' +
       '<rect x="33" y="22" width="11" height="17" rx="5" fill="#2e4f7a"/><rect x="76" y="22" width="11" height="17" rx="5" fill="#2e4f7a"/>',
  plasterArm:'<rect x="21" y="58" width="16" height="8" rx="3" fill="#ffd166" stroke="#e8a829" stroke-width="1"/>',
  helmet:'<path d="M37 24 Q38 0 60 0 Q82 0 83 24 Z" fill="#5fb8e0" stroke="#2e4f7a" stroke-width="1.5"/>' +
       '<rect x="37" y="21" width="46" height="5" rx="2" fill="#2e4f7a"/>',
  tummyPlasters:'<rect x="52" y="92" width="7" height="5" rx="1.5" fill="#fff7e8" stroke="#e8a829" stroke-width=".8"/>' +
       '<rect x="64" y="98" width="7" height="5" rx="1.5" fill="#fff7e8" stroke="#e8a829" stroke-width=".8"/>' +
       '<rect x="58" y="84" width="7" height="5" rx="1.5" fill="#fff7e8" stroke="#e8a829" stroke-width=".8"/>',
  sunglasses:'<rect x="44" y="24" width="14" height="10" rx="4" fill="#1f2a30"/><rect x="62" y="24" width="14" height="10" rx="4" fill="#1f2a30"/>' +
       '<path d="M58 28 L62 28" stroke="#1f2a30" stroke-width="2"/>',
  cgmSensor:'<circle cx="29" cy="66" r="5" fill="#ffffff" stroke="#4a6fa5" stroke-width="1.5"/><circle cx="29" cy="66" r="1.5" fill="#4a6fa5"/>',
  waterBottle:'<rect x="94" y="96" width="10" height="22" rx="3" fill="#7fc7e8" stroke="#2e4f7a" stroke-width="1"/><rect x="96" y="92" width="6" height="5" fill="#2e4f7a"/>',
  mouthguard:'<path d="M53 36 Q60 41 67 36" stroke="#5fb8e0" stroke-width="3" fill="none" stroke-linecap="round"/>',
  bib:'<rect x="46" y="66" width="28" height="20" rx="3" fill="#ffffff" stroke="#4d6b64" stroke-width="1"/>' +
       '<text x="60" y="81" font-size="12" font-weight="800" text-anchor="middle" fill="#e85f41">7</text>'
};

function bodySvg(look, mood, accessory, viewBox){
  look = look || DEFAULT_LOOK;
  var skin = look.skin, shade = look.shade, hair = look.hair, shirt = look.shirt;
  var shorts = look.shorts || "#4a6fa5", shoes = look.shoes || "#e85f41";
  var s = '<svg viewBox="'+(viewBox || "0 0 120 220")+'" aria-hidden="true">';
  s += '<rect x="42" y="116" width="16" height="70" rx="8" fill="'+skin+'"/>';
  s += '<rect x="62" y="116" width="16" height="70" rx="8" fill="'+skin+'"/>';
  s += '<rect x="42" y="116" width="36" height="30" rx="6" fill="'+shorts+'"/>';
  s += '<ellipse cx="48" cy="188" rx="11" ry="6" fill="'+shoes+'"/>';
  s += '<ellipse cx="72" cy="188" rx="11" ry="6" fill="'+shoes+'"/>';
  s += '<rect x="20" y="52" width="18" height="60" rx="9" fill="'+skin+'"/>';
  s += '<rect x="82" y="52" width="18" height="60" rx="9" fill="'+skin+'"/>';
  s += '<circle cx="29" cy="113" r="8" fill="'+skin+'"/>';
  s += '<circle cx="91" cy="113" r="8" fill="'+skin+'"/>';
  s += '<rect x="38" y="48" width="44" height="70" rx="16" fill="'+shirt+'"/>';
  s += '<rect x="20" y="52" width="18" height="22" rx="9" fill="'+shirt+'"/>';
  s += '<rect x="82" y="52" width="18" height="22" rx="9" fill="'+shirt+'"/>';
  if(look.hairStyle === "long"){
    s += '<rect x="35" y="14" width="14" height="46" rx="7" fill="'+hair+'"/>';
    s += '<rect x="71" y="14" width="14" height="46" rx="7" fill="'+hair+'"/>';
  } else {
    s += '<circle cx="40" cy="30" r="6" fill="'+shade+'"/>';
    s += '<circle cx="80" cy="30" r="6" fill="'+shade+'"/>';
  }
  if(look.hairStyle === "puffs") s += '<circle cx="38" cy="11" r="10" fill="'+hair+'"/><circle cx="82" cy="11" r="10" fill="'+hair+'"/>';
  s += '<circle cx="60" cy="28" r="20" fill="'+skin+'"/>';
  if(look.hairStyle === "curly"){
    [[44,14],[52,9],[60,7],[68,9],[76,14],[48,18],[72,18]].forEach(function(p){
      s += '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="7" fill="'+hair+'"/>';
    });
  } else {
    s += '<path d="M40 27 C38 8 52 4 60 4 C70 4 83 8 80 27 C76 16 68 13 60 14 C51 13 44 16 40 27 Z" fill="'+hair+'"/>';
  }
  s += '<circle cx="52" cy="29" r="2.4" fill="#2b2b2b"/>';
  s += '<circle cx="68" cy="29" r="2.4" fill="#2b2b2b"/>';
  s += '<circle cx="47" cy="35" r="3" fill="#f2a08f" opacity=".6"/>';
  s += '<circle cx="73" cy="35" r="3" fill="#f2a08f" opacity=".6"/>';
  s += '<path class="mouth" d="'+(MOUTHS[mood] || MOUTHS.ok)+'" stroke="#8a4b3a" stroke-width="2" fill="none" stroke-linecap="round"/>';
  if(accessory && ACCESSORIES[accessory]) s += ACCESSORIES[accessory];
  s += '</svg>';
  return s;
}
function stepPrompt(step){
  if(!step) return "";
  return step.instruction || step.question || step.prompt || "";
}
function listJoin(items){
  return items.length < 2 ? items.join("") : items.slice(0, -1).join(", ") + " and " + items[items.length - 1];
}
function isGoodOption(opt, index){ return index === 0 || opt.good === true; }

function roleTag(role){
  return role ? '<span class="tag role">'+role+'</span>' : "";
}

function enableToolDrag(tool, hotspotHost, isSolved){
  var dragging = false, ox = 0, oy = 0;
  function nearest(x, y){
    var best = null, bestD = Infinity;
    hotspotHost.querySelectorAll(".hotspot").forEach(function(d){
      var r = d.getBoundingClientRect();
      var dist = Math.hypot(x - (r.left + r.width/2), y - (r.top + r.height/2));
      if(dist < r.width * 0.9 && dist < bestD){ best = d; bestD = dist; }
    });
    return best;
  }
  function clearNear(){
    hotspotHost.querySelectorAll(".near").forEach(function(d){ d.classList.remove("near"); });
  }
  function reset(){
    dragging = false;
    tool.classList.remove("dragging");
    tool.style.transform = "";
    clearNear();
  }
  tool.addEventListener("pointerdown", function(e){
    if(isSolved()) return;
    e.preventDefault();
    var r = tool.getBoundingClientRect();
    ox = r.left + r.width/2;
    oy = r.top + r.height/2;
    dragging = true;
    tool.classList.add("dragging");
    try{ tool.setPointerCapture(e.pointerId); }catch(err){}
  });
  tool.addEventListener("pointermove", function(e){
    if(!dragging) return;
    tool.style.transform = "translate("+(e.clientX-ox)+"px,"+(e.clientY-oy)+"px) scale(1.15)";
    clearNear();
    var t = nearest(e.clientX, e.clientY);
    if(t) t.classList.add("near");
  });
  tool.addEventListener("pointerup", function(e){
    if(!dragging) return;
    var t = nearest(e.clientX, e.clientY);
    reset();
    if(t) t.click();
  });
  tool.addEventListener("pointercancel", reset);
}

var DRAW = {};
// Screen-reader descriptions of the pictures a child reads information from. Each is built from the same
// arguments the drawing uses, so the words and the picture always agree. Plain text (escaped when inserted).
var DESCRIBE = {};
function zoneOf(level, names){ return level < 1/3 ? names[0] : level > 2/3 ? names[2] : names[1]; }
DESCRIBE.strepTest = function(a){ return "Picture: a rapid strep test (drawing). " + (a.positive ? "It shows two lines: one at C and one at T." : "It shows one line, at C only."); };
DESCRIBE.oximeter = function(a){ return "Picture: a pulse oximeter screen (example). Oxygen " + a.spo2 + "%, pulse " + a.pulse + "."; };
DESCRIBE.labReport = function(a){
  return "Picture: blood test results (simplified). Each row has a dot on a scale from low, through typical, to high. " +
    (a.rows || []).map(function(r){ return r.label + ": " + zoneOf(r.level, ["low", "typical", "high"]) + "."; }).join(" ");
};
DESCRIBE.peakFlow = function(a){
  var pct = Math.max(0, Math.min(100, a.pct));
  var zone = pct < 50 ? "Red" : pct < 80 ? "Yellow" : "Green";
  return "Picture: Noah’s peak flow, compared with his personal best. The scale has three zones: Red under 50%, Yellow 50 to 79%, Green 80% and over. " +
    "The arrow points to " + a.label + ": about " + pct + "%, in the " + zone + " zone.";
};
DESCRIBE.peakTries = function(a){
  var t = a.tries || [];
  if(!t.length) return "Picture: three practice tries (training meter). No tries yet.";
  var best = Math.max.apply(null, t);
  return "Picture: three practice tries (training meter), practice points only. " +
    t.map(function(r, i){ return "Try " + (i + 1) + ": " + r + (r === best && t.indexOf(r) === i ? ", the highest" : "") + "."; }).join(" ");
};
DESCRIBE.eegWave = function(a){ return "Picture: an EEG line. " + (a.burst ? "It wiggles gently, with a burst of much bigger zig-zags in the middle." : "It wiggles gently all the way across."); };
var PEE_NAMES = ["dark", "dark yellow", "light yellow", "pale yellow"];
DESCRIBE.urineCup = function(a){ return "Picture: a sample cup" + (a.label ? " (" + a.label + ")" : "") + " holding " + PEE_NAMES[a.shade] + " pee."; };
DESCRIBE.dipstick = function(a){
  var pads = a.pads || [], base = pads.length ? pads[0].color : "";
  var changed = pads.filter(function(p){ return p.color !== base; });
  return "Picture: a urine test strip with " + pads.length + " pads. " +
    (changed.length ? changed.map(function(p){ return "The " + (p.label || "unlabelled") + " pad has changed colour" + (p.color === "#9b7fc4" ? " to purple" : "") + "."; }).join(" ") + " The other pads stayed pale."
                    : "All the pads are the same pale colour.");
};
DESCRIBE.skinPrick = function(a){
  return "Picture: Olu’s forearm after about 15 to 20 minutes (drawing), with " + (a.spots || []).length + " test spots. " +
    (a.spots || []).map(function(p){ return p.label + ": " + (p.bump ? "a raised red bump" : "flat") + "."; }).join(" ");
};
DESCRIBE.growthChart = function(){ return "Picture: Eli’s growth chart (height, simplified). Three curved lines mark the 90th, 50th and 10th percentiles. Four dots, one for each yearly checkup, each higher than the one before, stay close to the 50th line."; };
DESCRIBE.glucoseMeter = function(a){ return "Picture: a blood sugar check (example only; the diabetes team sets real targets). Three zones: low, target and high. The arrow points to the " + zoneOf(a.level, ["low", "target", "high"]) + " zone."; };
DESCRIBE.armXray = function(a){ return "X-ray of a forearm with two bones, the ulna and the radius. " + (a.broken ? "The radius has a jagged break across its middle; the ulna is in one piece." : "Both bones are in one piece."); };
DESCRIBE.ankleXray = function(a){ return "X-ray of an ankle: the shin bone (tibia), the thin bone (fibula) and the ankle bones, all in one piece." + (a.swollen ? " A pale shadow around the ankle is labelled swelling." : ""); };
DESCRIBE.eardrum = function(a){ return "Drawing of an eardrum seen through the ear canal. " + (a.infected ? "The eardrum is red and bulging." : "The eardrum is pearly grey."); };
DESCRIBE.ultrasound = function(a){ return "Ultrasound picture of the appendix. " + (a.swollen ? "It looks like a swollen tube." : "It looks like a thin tube."); };
DESCRIBE.eyeRed = function(a){ return "Drawing of an eye. " + (a.pink ? "The white of the eye is pink and crusty." : "The white of the eye is clear and white."); };
DESCRIBE.chestXray = function(a){ return "Chest X-ray (drawing) of two lungs." + (a.patch ? " A white, cloudy patch shows in the lower part of the lung on the right side of the picture." : " Both lungs look clear and dark."); };
DESCRIBE.toothXray = function(a){ return "Bitewing X-ray (drawing) of two teeth." + (a.cavity ? " A dark spot shows between the two teeth, near the top." : " No dark spots."); };
DESCRIBE.audiogram = function(a){
  var heard = (a.heard || []).filter(function(s){ return s.freq; }).map(function(s){ return s.freq >= 1000 ? (s.freq / 1000) + " thousand" : String(s.freq); });
  return "Picture: Nia’s audiogram (hearing chart): pitch from low to high, loudness from quiet to loud, with a typical hearing zone near the quiet side. " +
    (heard.length ? "Circles in the typical hearing zone at " + heard.join(", ") + " hertz." : "No sounds marked yet.");
};
DESCRIBE.reflexChart = function(a){
  var tried = (a.heard || []).map(function(x){ return x.id; });
  return "Reflex check chart. " + [["knee", "Knee"], ["elbow", "Elbow"], ["ankle", "Ankle"]].map(function(r){
    return r[1] + ": " + (tried.indexOf(r[0]) !== -1 ? "quick, automatic response." : "not tested yet.");
  }).join(" ");
};
// A drawing plus its hidden description (when it has one).
function picHTML(draw, args){
  var svg = DRAW[draw](args || {});
  var d = DESCRIBE[draw] ? DESCRIBE[draw](args || {}) : "";
  return svg + (d ? '<p class="sr-only picdesc">' + esc(d) + '</p>' : '');
}
// "Bigger picture": the drawing(s) in `host` shown large in a simple dialog. Labels inside the drawings
// are small on a phone; this needs no pinch-zoom. Escape, Close or the backdrop close it; focus returns.
function zoomButton(host, title){
  var b = document.createElement("button");
  b.type = "button";
  b.className = "btn secondary zoombtn";
  b.textContent = "🔍 Bigger picture";
  b.setAttribute("aria-label", "Show the picture bigger: " + title);
  b.addEventListener("click", function(){ Sound.tap(); openZoom(host, title, b); });
  return b;
}
function openZoom(host, title, opener){
  var svgs = host.querySelectorAll("svg");
  if(!svgs.length) return;
  var ov = document.createElement("div");
  ov.className = "overlay zoomov";
  ov.setAttribute("role", "dialog");
  ov.setAttribute("aria-modal", "true");
  ov.setAttribute("aria-label", title);
  var card = document.createElement("div");
  card.className = "card";
  var pics = document.createElement("div");
  pics.className = svgs.length > 1 ? "zoompair" : "zoompic";
  var descs = host.querySelectorAll(".picdesc, .xraylabel");
  svgs.forEach(function(svg){
    var col = document.createElement("div");
    col.className = "zoompic";
    var lab = svg.parentNode.querySelector(".xraylabel") || (svg.parentNode.parentNode && svg.parentNode.parentNode.querySelector && svg.parentNode.parentNode.querySelector(".xraylabel"));
    if(svgs.length > 1 && lab){ var p = document.createElement("p"); p.className = "xraylabel"; p.textContent = lab.textContent; col.appendChild(p); }
    col.appendChild(svg.cloneNode(true));
    var d = svg.parentNode.querySelector(".picdesc");
    if(d){ var q = document.createElement("p"); q.className = "sr-only"; q.textContent = d.textContent; col.appendChild(q); }
    pics.appendChild(col);
  });
  var close = document.createElement("button");
  close.type = "button";
  close.className = "btn zoomclose";
  close.textContent = "Close";
  var scroller = document.createElement("div");
  scroller.className = "zoomscroll";
  scroller.appendChild(pics);
  var tip = document.createElement("p");
  tip.className = "zoomtip";
  tip.textContent = "Slide the picture to see all of it.";
  card.appendChild(scroller);
  card.appendChild(close);
  ov.appendChild(card);
  (document.getElementById("lesson") || document.body).appendChild(ov);   // v17: inside the lesson panel, where its styles apply
  function shut(){
    document.removeEventListener("keydown", onKey, true);
    window.removeEventListener("resize", size);
    ov.remove();
    if(opener && opener.isConnected) opener.focus();
  }
  function onKey(e){
    if(e.key === "Escape"){ e.preventDefault(); shut(); }
    else if(e.key === "Tab"){ e.preventDefault(); close.focus(); }
  }
  close.addEventListener("click", function(){ Sound.tap(); shut(); });
  ov.addEventListener("click", function(e){ if(e.target === ov) shut(); });
  document.addEventListener("keydown", onKey, true);
  // Size each picture: as big as is useful, never taller than the screen. A single picture is at least
  // 620 px wide (it slides sideways on a phone); a pair sits side by side, or one above the other on a
  // narrow screen, each as wide as its space allows.
  function size(){
    var cw = scroller.clientWidth, room = Math.max(window.innerHeight - 210, 300);
    var pair = svgs.length > 1, stack = pair && cw < 600;
    pics.classList.toggle("stack", stack);
    pics.querySelectorAll("svg").forEach(function(s){
      var vb = s.viewBox && s.viewBox.baseVal, r = vb && vb.width ? vb.height / vb.width : 0.75;
      var w = pair ? (stack ? cw : (cw - 12) / 2) : Math.max(620, cw);
      s.style.width = Math.floor(Math.min(w, room / r)) + "px";
    });
    if(scroller.scrollWidth > scroller.clientWidth + 4 || scroller.scrollHeight > scroller.clientHeight + 4){ if(!tip.isConnected) card.insertBefore(tip, close); }
    else if(tip.isConnected) tip.remove();
  }
  size();
  window.addEventListener("resize", size);
  close.focus();
}
var XR_BG = "#1d2b33", XR_BONE = "#e8f1f4";

DRAW.armXray = function(a){
  var s = '<svg viewBox="0 0 80 160" aria-hidden="true"><rect width="80" height="160" rx="8" fill="'+XR_BG+'"/>';
  s += '<rect x="18" y="10" width="14" height="140" rx="7" fill="'+XR_BONE+'"/>';
  if(a.broken){
    s += '<path d="M48 17 Q48 10 55 10 Q62 10 62 17 L62 72 L58 76 L54 71 L48 75 Z" fill="'+XR_BONE+'"/>';
    s += '<path d="M48 86 L53 82 L57 87 L62 83 L62 143 Q62 150 55 150 Q48 150 48 143 Z" fill="'+XR_BONE+'"/>';
  } else {
    s += '<rect x="48" y="10" width="14" height="140" rx="7" fill="'+XR_BONE+'"/>';
  }
  s += '<text x="25" y="156" font-size="7" fill="#9fb3bb" text-anchor="middle">ulna</text>';
  s += '<text x="55" y="156" font-size="7" fill="#9fb3bb" text-anchor="middle">radius</text>';
  return s + '</svg>';
};

DRAW.ankleXray = function(a){
  var s = '<svg viewBox="0 0 80 160" aria-hidden="true"><rect width="80" height="160" rx="8" fill="'+XR_BG+'"/>';
  if(a.swollen) s += '<ellipse cx="42" cy="118" rx="36" ry="22" fill="#ffffff" opacity=".16"/>';
  s += '<rect x="20" y="8" width="20" height="102" rx="8" fill="'+XR_BONE+'"/>';
  s += '<rect x="47" y="14" width="9" height="100" rx="4.5" fill="'+XR_BONE+'"/>';
  s += '<ellipse cx="38" cy="123" rx="17" ry="9" fill="'+XR_BONE+'"/>';
  s += '<ellipse cx="27" cy="142" rx="15" ry="8" fill="'+XR_BONE+'"/>';
  s += '<rect x="44" y="134" width="30" height="11" rx="5" fill="'+XR_BONE+'"/>';
  if(a.swollen) s += '<text x="40" y="103" font-size="6.5" fill="#ffffff" text-anchor="middle">swelling</text>';
  s += '<text x="30" y="5.5" font-size="5.5" fill="#9fb3bb" text-anchor="middle">tibia</text>';
  s += '<text x="52" y="11" font-size="5.5" fill="#9fb3bb" text-anchor="middle">fibula</text>';
  return s + '</svg>';
};

function handShape(x0, back){
  var skin = "#f3c9a0", line = "#d9a77c";
  var s = '<rect x="'+(x0+10)+'" y="62" width="58" height="52" rx="18" fill="'+skin+'"/>';
  [0,1,2,3].forEach(function(i){
    var fx = x0 + 12 + i*14, fy = 20 + (i===0||i===3 ? 10 : 0);
    s += '<rect x="'+fx+'" y="'+fy+'" width="12" height="'+(62-fy+14)+'" rx="6" fill="'+skin+'"/>';
    if(back) s += '<rect x="'+(fx+2.5)+'" y="'+(fy+2)+'" width="7" height="7" rx="3" fill="#fbe7d8" stroke="'+line+'" stroke-width=".8"/>';
  });
  var tx = back ? x0 + 66 : x0 - 4;
  s += '<rect x="'+tx+'" y="66" width="14" height="34" rx="7" fill="'+skin+'" transform="rotate('+(back ? 30 : -30)+' '+(tx+7)+' 83)"/>';
  s += '<rect x="'+(x0+22)+'" y="110" width="34" height="22" rx="6" fill="'+skin+'"/>';
  return s;
}
DRAW.hands = function(){
  var s = '<svg viewBox="0 0 200 140" aria-hidden="true"><rect width="200" height="140" rx="12" fill="#e3f3fb"/>';
  s += handShape(12, false) + handShape(110, true);
  s += '<text x="51" y="138" font-size="8" fill="#1f3b36" text-anchor="middle" font-weight="700">palm side</text>';
  s += '<text x="149" y="138" font-size="8" fill="#1f3b36" text-anchor="middle" font-weight="700">back side</text>';
  return s + '</svg>';
};

DRAW.audiogram = function(a){
  var freqs = [250, 500, 1000, 2000, 4000, 8000];
  var s = '<svg viewBox="0 0 250 150" aria-hidden="true"><rect width="250" height="150" rx="10" fill="#f7fbfa"/>';
  s += '<text x="125" y="14" font-size="9" font-weight="800" fill="#1f3b36" text-anchor="middle">Nia’s audiogram (hearing chart)</text>';
  s += '<rect x="30" y="24" width="200" height="34" fill="#cdeee5"/>';
  s += '<text x="226" y="44" font-size="7" fill="#0d7a66" text-anchor="end">typical hearing zone</text>';
  s += '<line x1="30" y1="24" x2="30" y2="124" stroke="#9db8b0"/><line x1="30" y1="124" x2="230" y2="124" stroke="#9db8b0"/>';
  s += '<text x="10" y="30" font-size="7" fill="#4d6b64">quiet</text><text x="10" y="122" font-size="7" fill="#4d6b64">loud</text>';
  freqs.forEach(function(f, i){
    var x = 45 + i*35;
    s += '<text x="'+x+'" y="134" font-size="7" fill="#4d6b64" text-anchor="middle">'+(f >= 1000 ? (f/1000)+'k' : f)+'</text>';
  });
  s += '<text x="130" y="146" font-size="7" fill="#4d6b64" text-anchor="middle">pitch in hertz (Hz): low → high</text>';
  (a.heard || []).forEach(function(st){
    var i = freqs.indexOf(st.freq);
    if(i === -1) return;
    s += '<circle cx="'+(45 + i*35)+'" cy="40" r="5" fill="none" stroke="#e85f41" stroke-width="2.2"/>';
  });
  return s + '</svg>';
};

DRAW.strepTest = function(a){
  var s = '<svg viewBox="0 0 160 60" aria-hidden="true"><rect width="160" height="60" rx="10" fill="#eef2f4"/>';
  s += '<rect x="8" y="12" width="144" height="36" rx="8" fill="#ffffff" stroke="#b9c7cc"/>';
  s += '<rect x="58" y="20" width="58" height="20" rx="4" fill="#fbf7f3" stroke="#d4c9be"/>';
  s += '<text x="74" y="56" font-size="8" fill="#4d6b64" text-anchor="middle">T</text>';
  s += '<text x="100" y="56" font-size="8" fill="#4d6b64" text-anchor="middle">C</text>';
  s += '<rect x="98" y="21" width="4" height="18" fill="#c2185b"/>';
  if(a.positive) s += '<rect x="72" y="21" width="4" height="18" fill="#c2185b"/>';
  s += '<circle cx="28" cy="30" r="8" fill="#f1ece6" stroke="#cbbfb3"/>';
  s += '<text x="80" y="9" font-size="6.5" fill="#4d6b64" text-anchor="middle">rapid antigen test (drawing)</text>';
  return s + '</svg>';
};

DRAW.labReport = function(a){
  var rows = a.rows || [];
  var h = 40 + rows.length * 26;
  var s = '<svg viewBox="0 0 260 '+h+'" aria-hidden="true"><rect width="260" height="'+h+'" rx="10" fill="#f7fbfa"/>';
  s += '<text x="12" y="18" font-size="9" font-weight="800" fill="#1f3b36">Blood test results (simplified)</text>';
  s += '<text x="140" y="32" font-size="7" fill="#4d6b64" text-anchor="middle">low</text><text x="180" y="32" font-size="7" fill="#4d6b64" text-anchor="middle">typical</text><text x="220" y="32" font-size="7" fill="#4d6b64" text-anchor="middle">high</text>';
  rows.forEach(function(r, i){
    var y = 38 + i*26;
    s += '<text x="12" y="'+(y+11)+'" font-size="8.5" fill="#1f3b36">'+r.label+'</text>';
    s += '<rect x="120" y="'+(y+2)+'" width="40" height="12" fill="#fde2d8"/><rect x="160" y="'+(y+2)+'" width="40" height="12" fill="#cdeee5"/><rect x="200" y="'+(y+2)+'" width="40" height="12" fill="#fde2d8"/>';
    s += '<circle cx="'+(120 + r.level*120)+'" cy="'+(y+8)+'" r="5" fill="#1f3b36"/>';
  });
  return s + '</svg>';
};

DRAW.cutStages = function(stage){
  var s = '<svg viewBox="0 0 200 130" aria-hidden="true"><rect width="200" height="130" rx="12" fill="#eef6f3"/>';
  s += '<ellipse cx="100" cy="40" rx="78" ry="70" fill="#c98e5f"/>';
  s += '<path d="M70 52 Q100 66 130 52" stroke="#8a4b3a" stroke-width="3" fill="none" stroke-linecap="round"/>';
  s += '<text x="100" y="124" font-size="9" fill="#1f3b36" text-anchor="middle" font-weight="700">Omar’s chin (close-up)</text>';
  if(stage >= 2) s += '<ellipse cx="100" cy="92" rx="34" ry="14" fill="#9fd3f0" opacity=".45" stroke="#5fb8e0" stroke-dasharray="3 3"/>';
  if(stage < 4) s += '<path d="M80 92 L120 92" stroke="#b3261e" stroke-width="'+(stage >= 3 ? 1.5 : 3.5)+'" stroke-linecap="round"/>';
  if(stage === 0) [[78,86],[92,99],[115,85],[124,97],[104,101]].forEach(function(p){ s += '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="1.6" fill="#5b4636"/>'; });
  if(stage >= 3 && stage < 4) [86,96,106,116].forEach(function(x){ s += '<path d="M'+(x-3)+' 88 L'+(x+3)+' 96 M'+(x+3)+' 88 L'+(x-3)+' 96" stroke="#1f3b36" stroke-width="1.4"/>'; });
  if(stage >= 4) s += '<rect x="76" y="84" width="48" height="16" rx="5" fill="#fff7e8" stroke="#e8a829"/><text x="100" y="95" font-size="6.5" text-anchor="middle" fill="#8a6d1d">covered</text>';
  return s + '</svg>';
};

DRAW.xrayRoom = function(stage){
  var s = '<svg viewBox="0 0 220 130" aria-hidden="true"><rect width="220" height="130" rx="12" fill="#eef3f6"/>';
  s += '<rect x="20" y="94" width="180" height="16" rx="4" fill="#b9c7cc"/>';
  s += '<rect x="96" y="8" width="28" height="20" rx="4" fill="#7d8f96"/><rect x="104" y="28" width="12" height="16" fill="#7d8f96"/>';
  if(stage >= 3) s += '<path d="M110 44 L96 88 L124 88 Z" fill="#fff4b8" opacity=".75"/>';
  s += '<rect x="70" y="86" width="80" height="10" rx="3" fill="#dfe8eb" stroke="#9fb3bb"/>';
  s += '<text x="110" y="124" font-size="8" fill="#1f3b36" text-anchor="middle" font-weight="700">X-ray room</text>';
  if(stage >= 2) s += '<rect x="78" y="78" width="64" height="10" rx="5" fill="#f3c9a0"/><circle cx="146" cy="83" r="6" fill="#f3c9a0"/>';
  if(stage >= 1) s += '<rect x="22" y="40" width="34" height="46" rx="8" fill="#4a6fa5"/><text x="39" y="66" font-size="7" fill="#fff" text-anchor="middle">shield</text>';
  if(stage >= 3) s += '<text x="180" y="30" font-size="16" text-anchor="middle">📸</text>';
  return s + '</svg>';
};

DRAW.eardrum = function(a){
  var s = '<svg viewBox="0 0 80 100" aria-hidden="true"><rect width="80" height="100" rx="8" fill="#2a1d1a"/>';
  s += '<circle cx="40" cy="50" r="34" fill="#e9b5a0"/>';
  if(a.infected){
    s += '<ellipse cx="40" cy="50" rx="24" ry="26" fill="#d9534f"/>';
    s += '<ellipse cx="34" cy="44" rx="9" ry="7" fill="#f08a7a" opacity=".8"/>';
    s += '<text x="40" y="94" font-size="7" fill="#f4d9d0" text-anchor="middle">red, bulging</text>';
  } else {
    s += '<ellipse cx="40" cy="50" rx="24" ry="26" fill="#cfd6d8"/>';
    s += '<path d="M40 34 L44 58" stroke="#a9b3b6" stroke-width="2.5" stroke-linecap="round"/>';
    s += '<path d="M44 58 L56 70" stroke="#ffffff" stroke-width="3" opacity=".7"/>';
    s += '<text x="40" y="94" font-size="7" fill="#f4d9d0" text-anchor="middle">pearly grey</text>';
  }
  return s + '</svg>';
};

DRAW.oximeter = function(a){
  var s = '<svg viewBox="0 0 200 90" aria-hidden="true"><rect width="200" height="90" rx="12" fill="#eef3f6"/>';
  s += '<rect x="20" y="16" width="160" height="58" rx="10" fill="#1d2b33"/>';
  s += '<text x="60" y="38" font-size="9" fill="#9fb3bb" text-anchor="middle">oxygen</text>';
  s += '<text x="60" y="62" font-size="20" font-weight="800" fill="#7ee0c3" text-anchor="middle">'+a.spo2+'%</text>';
  s += '<text x="140" y="38" font-size="9" fill="#9fb3bb" text-anchor="middle">pulse</text>';
  s += '<text x="140" y="62" font-size="20" font-weight="800" fill="#ffb4a2" text-anchor="middle">'+a.pulse+'</text>';
  s += '<text x="100" y="86" font-size="7.5" fill="#4d6b64" text-anchor="middle">pulse oximeter screen (example)</text>';
  return s + '</svg>';
};

DRAW.bloodSmear = function(){
  var s = '<svg viewBox="0 0 200 140" aria-hidden="true"><rect width="200" height="140" rx="12" fill="#1d2b33"/>';
  s += '<circle cx="100" cy="68" r="62" fill="#f7efe1"/>';
  [[62,40],[90,30],[124,38],[146,62],[136,94],[104,108],[70,98],[52,70],[84,64],[118,70],[96,88],[74,50]].forEach(function(p){
    s += '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="9" fill="#e06666"/><circle cx="'+p[0]+'" cy="'+p[1]+'" r="3.5" fill="#f2a3a3"/>';
  });
  s += '<circle cx="110" cy="52" r="12" fill="#c9b6f2"/><circle cx="110" cy="52" r="6" fill="#7b5fc7"/>';
  [[58,112],[140,40],[150,84]].forEach(function(p){ s += '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="2.4" fill="#8a6dd6"/>'; });
  s += '<text x="100" y="136" font-size="8" fill="#cfdde3" text-anchor="middle">blood under a microscope (drawing)</text>';
  return s + '</svg>';
};

